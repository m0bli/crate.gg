import { Routes } from '@angular/router';
import { CasesComponent } from './pages/cases/cases';
import { InventoryComponent } from './pages/inventory/inventory';
import { ProfileComponent } from './pages/profile/profile';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'cases' },
  { path: 'cases', component: CasesComponent, title: 'Cases · crate.gg' },
  { path: 'inventory', component: InventoryComponent, title: 'Inventory · crate.gg' },
  { path: 'profile', component: ProfileComponent, title: 'Profile · crate.gg' },
  { path: '**', redirectTo: 'cases' }
];
