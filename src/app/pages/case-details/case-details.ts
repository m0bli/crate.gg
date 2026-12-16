import { Component, inject } from '@angular/core';
import { AsyncPipe } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { combineLatest, map, of, catchError, switchMap } from 'rxjs';
import { CsgoApiService, CsgoCrate, CsgoCrateItem } from '../../services/csgo-api';

@Component({
  selector: 'app-case-details',
  standalone: true,
  imports: [AsyncPipe, RouterLink],
  templateUrl: './case-details.html',
  styleUrl: './case-details.css'
})
export class CaseDetailsComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly api = inject(CsgoApiService);

  readonly case$ = this.route.paramMap.pipe(
    map((params) => params.get('id')),
    switchMap((id) => combineLatest([
      this.api.crates$,
      of(id)
    ])),
    map(([crates, id]) => crates.find((crate) => crate.id === id && crate.type?.toLowerCase() === 'case') ?? null),
    catchError(() => of(null))
  );

  private readonly rarityOrder = [
    'mil-spec grade',
    'industrial grade',
    'high grade',
    'restricted',
    'remarkable',
    'classified',
    'exotic',
    'covert',
    'extraordinary',
    'contraband'
  ];

  getItems(crate: CsgoCrate): CsgoCrateItem[] {
    return [...(crate.contains ?? [])].sort((a, b) => {
      const aRarity = (a.rarity?.name ?? '').toLowerCase();
      const bRarity = (b.rarity?.name ?? '').toLowerCase();
      const aIndex = this.rarityOrder.indexOf(aRarity);
      const bIndex = this.rarityOrder.indexOf(bRarity);
      const aRank = aIndex < 0 ? this.rarityOrder.length : aIndex;
      const bRank = bIndex < 0 ? this.rarityOrder.length : bIndex;
      return aRank - bRank || a.name.localeCompare(b.name);
    });
  }

  getRareItem(crate: CsgoCrate): CsgoCrateItem | null {
    return crate.contains_rare?.[0] ?? null;
  }

  getAdditionalRareCount(crate: CsgoCrate): number {
    return Math.max((crate.contains_rare?.length ?? 0) - 1, 0);
  }

  trackItem(_index: number, item: CsgoCrateItem): string {
    return item.id;
  }
}
