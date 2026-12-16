import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({ selector: 'app-inventory', standalone: true, imports: [RouterLink], templateUrl: './inventory.html', styleUrl: './inventory.css' })
export class InventoryComponent {
  readonly filters = ['All items', 'Knives', 'Rifles', 'Pistols', 'Other'];
  activeFilter = 'All items';
}
