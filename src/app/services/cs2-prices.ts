import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, catchError, of, shareReplay, tap } from 'rxjs';
import { CsgoCrate, CsgoCrateItem } from './csgo-api';

type PriceSource = { ask?: number | null; bid?: number | null };
interface MarketPriceVariant {
  market_hash_name?: string;
  name?: string;
  steam?: PriceSource | null;
  csfloat?: PriceSource | null;
  skinport?: PriceSource | null;
  buff?: PriceSource | null;
  youpin?: PriceSource | null;
  c5game?: PriceSource | null;
}
interface MarketItem extends MarketPriceVariant {
  variants?: Record<string, MarketPriceVariant>;
}
export interface MarketPriceSnapshot {
  response_time?: string;
  currency?: string;
  items: Record<string, MarketItem>;
}
export interface MarketPriceQuote {
  price: number;
  currency: string;
  source: string;
  marketHashName: string;
  isStartingAt?: boolean;
}

@Injectable({ providedIn: 'root' })
export class Cs2PricesService {
  private readonly http = inject(HttpClient);
  private readonly snapshotSubject = new BehaviorSubject<MarketPriceSnapshot | null>(null);
  readonly snapshot$: Observable<MarketPriceSnapshot | null> = this.http
    .get<MarketPriceSnapshot>('/data/market-prices.json')
    .pipe(
      tap((snapshot) => this.snapshotSubject.next(snapshot)),
      catchError(() => of(null)),
      shareReplay({ bufferSize: 1, refCount: true })
    );

  get currency(): string {
    return this.snapshotSubject.value?.currency ?? 'EUR';
  }

  priceForCrate(crate: CsgoCrate): MarketPriceQuote | null {
    return this.findExact(crate.market_hash_name ?? crate.name);
  }

  priceForItem(item: CsgoCrateItem): MarketPriceQuote | null {
    const snapshot = this.snapshotSubject.value;
    if (!snapshot) return null;

    const exactKey = Object.keys(snapshot.items).find((key) => this.normalize(key) === this.normalize(item.name));
    if (exactKey) {
      const exactItem = snapshot.items[exactKey];
      if (item.phase && exactItem.variants) {
        const phaseKey = Object.keys(exactItem.variants).find((key) =>
          this.normalize(key) === this.normalize(item.phase ?? '')
          || this.normalize(exactItem.variants?.[key].name ?? '') === this.normalize(item.phase ?? '')
        );
        const phase = phaseKey ? exactItem.variants[phaseKey] : undefined;
        if (phase) {
          const phaseQuote = this.quoteFor(phase.market_hash_name ?? phase.name ?? `${exactKey} | ${item.phase}`, phase);
          if (phaseQuote) return phaseQuote;
        }
      }
      const exactQuote = this.quoteFor(exactKey, exactItem);
      if (exactQuote) return exactQuote;
    }

    // Drop metadata omits randomized wear. Match supported wear variants and
    // label the result as a starting price instead of implying exact wear.
    const normalized = this.normalize(item.name);
    const matches = Object.keys(snapshot.items)
      .filter((name) => {
        const candidate = this.normalize(name);
        return candidate.startsWith(`${normalized} (`) || candidate === normalized;
      })
      .map((name) => {
        const marketItem = snapshot.items[name];
        if (item.phase && marketItem.variants) {
          const phaseKey = Object.keys(marketItem.variants).find((key) =>
            this.normalize(key) === this.normalize(item.phase ?? '')
            || this.normalize(marketItem.variants?.[key].name ?? '') === this.normalize(item.phase ?? '')
          );
          const phase = phaseKey ? marketItem.variants[phaseKey] : undefined;
          if (phase) {
            return this.quoteFor(phase.market_hash_name ?? phase.name ?? `${name} | ${item.phase}`, phase);
          }
        }
        return this.quoteFor(name, marketItem);
      })
      .filter((quote): quote is MarketPriceQuote => quote !== null)
      .sort((a, b) => a.price - b.price);

    return matches[0] ? { ...matches[0], isStartingAt: true } : null;
  }

  private findExact(name: string): MarketPriceQuote | null {
    const snapshot = this.snapshotSubject.value;
    if (!snapshot) return null;
    const exactKey = Object.keys(snapshot.items).find((key) => this.normalize(key) === this.normalize(name));
    return exactKey ? this.quoteFor(exactKey, snapshot.items[exactKey]) : null;
  }

  private quoteFor(name: string, item: MarketPriceVariant): MarketPriceQuote | null {
    const sources: Array<[string, PriceSource | null | undefined]> = [
      ['Steam', item.steam],
      ['CSFloat', item.csfloat],
      ['Skinport', item.skinport],
      ['BUFF', item.buff],
      ['Youpin', item.youpin],
      ['C5Game', item.c5game]
    ];
    const available = sources
      .map(([source, data]) => ({ source, price: data?.ask }))
      .filter((entry): entry is { source: string; price: number } =>
        typeof entry.price === 'number' && Number.isFinite(entry.price) && entry.price > 0
      )
      .sort((a, b) => a.price - b.price);

    const best = available[0];
    return best ? {
      price: best.price,
      currency: this.currency,
      source: best.source,
      marketHashName: name
    } : null;
  }

  private normalize(value: string): string {
    return value.trim().toLocaleLowerCase().replace(/’/g, "'").replace(/\s+/g, ' ');
  }
}
