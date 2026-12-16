import { Component, inject } from '@angular/core';
import { AsyncPipe, DecimalPipe } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { combineLatest, map, of, catchError, switchMap } from 'rxjs';
import { CsgoApiService, CsgoCrate, CsgoCrateItem } from '../../services/csgo-api';
import { DemoEconomyService } from '../../services/demo-economy';
import { Cs2PricesService, MarketPriceQuote } from '../../services/cs2-prices';

@Component({
  selector: 'app-case-details',
  standalone: true,
  imports: [AsyncPipe, DecimalPipe, RouterLink],
  templateUrl: './case-details.html',
  styleUrl: './case-details.css'
})
export class CaseDetailsComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly api = inject(CsgoApiService);
  private readonly prices = inject(Cs2PricesService);
  readonly marketSnapshot$ = this.prices.snapshot$;
  readonly economy = inject(DemoEconomyService);
  readonly balance$ = this.economy.balance$;
  isOpening = false;
  reelItems: CsgoCrateItem[] = [];
  wonItem: CsgoCrateItem | null = null;
  openingError = '';

  readonly case$ = this.route.paramMap.pipe(
    map((params) => params.get('id')),
    switchMap((id) => combineLatest([this.api.crates$, of(id)])),
    map(([crates, id]) => crates.find((crate) => crate.id === id && crate.type?.toLowerCase() === 'case') ?? null),
    catchError(() => of(null))
  );

  private readonly rarityOrder = ['mil-spec grade','industrial grade','high grade','restricted','remarkable','classified','exotic','covert','extraordinary','contraband'];

  getItems(crate: CsgoCrate): CsgoCrateItem[] {
    return [...(crate.contains ?? [])].sort((a, b) => {
      const aIndex = this.rarityOrder.indexOf((a.rarity?.name ?? '').toLowerCase());
      const bIndex = this.rarityOrder.indexOf((b.rarity?.name ?? '').toLowerCase());
      return (aIndex < 0 ? this.rarityOrder.length : aIndex) - (bIndex < 0 ? this.rarityOrder.length : bIndex) || a.name.localeCompare(b.name);
    });
  }

  getRareItem(crate: CsgoCrate): CsgoCrateItem | null { return crate.contains_rare?.[0] ?? null; }
  getRareItemCount(crate: CsgoCrate): number { return crate.contains_rare?.length ?? 0; }
  caseQuote(crate: CsgoCrate): MarketPriceQuote | null { return this.prices.priceForCrate(crate); }
  itemQuote(item: CsgoCrateItem): MarketPriceQuote | null { return this.prices.priceForItem(item); }
  casePrice(crate: CsgoCrate): number { return this.caseQuote(crate)?.price ?? 0; }
  trackItem(_index: number, item: CsgoCrateItem): string { return item.id; }

  openCase(crate: CsgoCrate): void {
    if (this.isOpening) return;
    this.openingError = '';
    this.wonItem = null;
    const quote = this.caseQuote(crate);
    if (!quote) {
      this.openingError = 'A live market price for this case is not available, so it cannot be opened.';
      return;
    }
    const cost = quote.price;
    if (this.economy.balance < cost) {
      this.openingError = 'Not enough demo balance. Add funds in the top bar to open this case.';
      return;
    }
    const winner = this.economy.chooseDrop(crate);
    const pool = [...(crate.contains ?? []), ...(crate.contains_rare ?? [])];
    if (!winner || !pool.length) {
      this.openingError = 'This case has no drop data available, so it cannot be opened.';
      return;
    }
    this.isOpening = true;
    this.reelItems = Array.from({ length: 15 }, () => this.economy.chooseDrop(crate) ?? winner);
    this.reelItems[14] = winner;
    setTimeout(() => {
      try {
        this.economy.completeOpening(crate, winner, cost);
        this.wonItem = winner;
      } catch {
        this.openingError = 'The opening could not be saved. Please try again.';
      }
      this.isOpening = false;
    }, 4800);
  }
}
