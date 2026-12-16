import { Component, inject } from '@angular/core';
import { AsyncPipe, DecimalPipe } from '@angular/common';
import { BehaviorSubject, combineLatest, map, of, catchError, startWith } from 'rxjs';
import { CsgoApiService, CsgoCrate } from '../../services/csgo-api';

@Component({
  selector: 'app-cases',
  standalone: true,
  imports: [AsyncPipe, DecimalPipe],
  templateUrl: './cases.html',
  styleUrl: './cases.css'
})
export class CasesComponent {
  private readonly api = inject(CsgoApiService);
  private readonly searchSubject = new BehaviorSubject('');
  private readonly typeSubject = new BehaviorSubject('all');

  get searchTerm(): string { return this.searchSubject.value; }
  set searchTerm(value: string) { this.searchSubject.next(value); }
  get selectedType(): string { return this.typeSubject.value; }
  set selectedType(value: string) { this.typeSubject.next(value); }

  onSearchInput(value: string): void {
    this.searchSubject.next(value);
  }

  readonly filteredCrates$ = combineLatest([
    this.api.crates$.pipe(catchError(() => of([] as CsgoCrate[]))),
    this.searchSubject.pipe(startWith('')),
    this.typeSubject.pipe(startWith('all'))
  ]).pipe(map(([crates, termValue, type]) => {
    const term = termValue.trim().toLowerCase();
    return crates.filter((crate) => {
      const name = crate.name.toLowerCase();
      const kind = (crate.type ?? '').toLowerCase();
      const matchesSearch = !term || name.includes(term);
      const matchesType = type === 'all'
        || (type === 'cases' && (kind === 'case' || name.includes('case')))
        || (type === 'capsules' && (kind.includes('capsule') || name.includes('capsule')))
        || (type === 'collections' && (kind.includes('package') || name.includes('package') || name.includes('collection')));
      return matchesSearch && matchesType;
    });
  }));

  trackCrate(_index: number, crate: CsgoCrate): string { return crate.id; }
}
