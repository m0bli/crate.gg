import { Component, inject } from '@angular/core';
import { AsyncPipe, DecimalPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { BehaviorSubject, combineLatest, map, of, catchError, startWith } from 'rxjs';
import { CsgoApiService, CsgoCrate } from '../../services/csgo-api';
import { DemoEconomyService } from '../../services/demo-economy';

@Component({
  selector: 'app-cases',
  standalone: true,
  imports: [AsyncPipe, DecimalPipe, RouterLink],
  templateUrl: './cases.html',
  styleUrl: './cases.css'
})
export class CasesComponent {
  private readonly api = inject(CsgoApiService);
  private readonly economy = inject(DemoEconomyService);
  private readonly searchSubject = new BehaviorSubject('');

  get searchTerm(): string {
    return this.searchSubject.value;
  }

  onSearchInput(value: string): void {
    this.searchSubject.next(value);
  }

  readonly filteredCrates$ = combineLatest([
    this.api.crates$.pipe(
      map((crates) => crates.filter((crate) => crate.type?.toLowerCase() === 'case')),
      catchError(() => of([] as CsgoCrate[]))
    ),
    this.searchSubject.pipe(startWith(''))
  ]).pipe(
    map(([crates, termValue]) => {
      const term = termValue.trim().toLowerCase();
      return crates.filter((crate) => !term || crate.name.toLowerCase().includes(term));
    })
  );

  casePrice(crate: CsgoCrate): number { return this.economy.casePrice(crate); }

  trackCrate(_index: number, crate: CsgoCrate): string {
    return crate.id;
  }
}
