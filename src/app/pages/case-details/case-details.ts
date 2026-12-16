import { Component, inject } from '@angular/core';
import { AsyncPipe } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { combineLatest, map, of, catchError, switchMap } from 'rxjs';
import { CsgoApiService, CsgoCrate, CsgoCrateItem } from '../../services/csgo-api';

interface DropGroup {
  name: string;
  color: string;
  items: CsgoCrateItem[];
}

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

  readonly rarityOrder = ['Mil-Spec Grade', 'Industrial Grade', 'Restricted', 'Classified', 'Covert'];

  getDropGroups(crate: CsgoCrate): DropGroup[] {
    const groups = new Map<string, DropGroup>();
    for (const item of crate.contains ?? []) {
      const name = item.rarity?.name ?? 'Other';
      const color = item.rarity?.color ?? '#9aa397';
      if (!groups.has(name)) groups.set(name, { name, color, items: [] });
      groups.get(name)!.items.push(item);
    }
    return [...groups.values()].sort((a, b) => {
      const aIndex = this.rarityOrder.indexOf(a.name);
      const bIndex = this.rarityOrder.indexOf(b.name);
      return (aIndex < 0 ? 99 : aIndex) - (bIndex < 0 ? 99 : bIndex);
    });
  }

  trackItem(_index: number, item: CsgoCrateItem): string {
    return item.id;
  }
}
