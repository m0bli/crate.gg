import { Component, inject } from '@angular/core';
import { AsyncPipe, DecimalPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { map } from 'rxjs';
import { CsgoApiService, CsgoCrate } from '../../services/csgo-api';

@Component({
  selector: 'app-cases',
  standalone: true,
  imports: [AsyncPipe, DecimalPipe, FormsModule],
  templateUrl: './cases.html',
  styleUrl: './cases.css'
})
export class CasesComponent {
  private readonly api = inject(CsgoApiService);
  searchTerm = '';
  selectedType = 'all';

  readonly filteredCrates$ = this.api.crates$.pipe(map((crates) => crates.filter((crate) => {
    const term = this.searchTerm.trim().toLowerCase();
    const matchesSearch = !term || crate.name.toLowerCase().includes(term);
    const name = crate.name.toLowerCase();
    const matchesType = this.selectedType === 'all'
      || (this.selectedType === 'cases' && name.includes('case'))
      || (this.selectedType === 'capsules' && name.includes('capsule'))
      || (this.selectedType === 'collections' && (name.includes('collection') || name.includes('package')));
    return matchesSearch && matchesType;
  })));

  trackCrate(_index: number, crate: CsgoCrate): string { return crate.id; }
}
