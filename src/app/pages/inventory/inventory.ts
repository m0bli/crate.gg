import { Component, inject } from '@angular/core';
import { AsyncPipe, DatePipe, DecimalPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { DemoEconomyService, InventoryEntry } from '../../services/demo-economy';
import { Cs2PricesService, MarketPriceQuote } from '../../services/cs2-prices';

@Component({
  selector: 'app-inventory',
  standalone: true,
  imports: [AsyncPipe, DatePipe, DecimalPipe, RouterLink],
  templateUrl: './inventory.html',
  styleUrl: './inventory.css'
})
export class InventoryComponent {
  private readonly economy = inject(DemoEconomyService);
  private readonly prices = inject(Cs2PricesService);
  readonly inventory$ = this.economy.inventory$;
  readonly marketSnapshot$ = this.prices.snapshot$;
  readonly filters = ['All items', 'Knives', 'Rifles', 'Pistols', 'Other'];
  activeFilter = 'All items';

  filtered(items: InventoryEntry[]): InventoryEntry[] {
    if (this.activeFilter === 'All items') return items;
    const name = (item: InventoryEntry) => item.item.name.toLowerCase();
    if (this.activeFilter === 'Knives') return items.filter((item) => /knife|bayonet|karambit|daggers|kukri|talon|ursus|navaja|stiletto|skeleton|survival|paracord|nomad|falchion|bowie|classic knife/.test(name(item)));
    if (this.activeFilter === 'Rifles') return items.filter((item) => /ak-47|m4a|awp|aug|sg 553|famas|galil|ssg 08|scar-20|g3sg1/.test(name(item)));
    if (this.activeFilter === 'Pistols') return items.filter((item) => /glock|usp-s|p2000|p250|five-seven|tec-9|cz75|dual berettas|desert eagle|r8 revolver/.test(name(item)));
    return items.filter((item) => !/knife|bayonet|karambit|daggers|kukri|talon|ursus|navaja|stiletto|skeleton|survival|paracord|nomad|falchion|bowie|classic knife|ak-47|m4a|awp|aug|sg 553|famas|galil|ssg 08|scar-20|g3sg1|glock|usp-s|p2000|p250|five-seven|tec-9|cz75|dual berettas|desert eagle|r8 revolver/.test(name(item)));
  }

  rareCount(items: InventoryEntry[]): number {
    return items.filter((entry) => /covert|extraordinary|contraband/.test((entry.item.rarity?.name ?? '').toLowerCase())).length;
  }

  itemQuote(entry: InventoryEntry): MarketPriceQuote | null {
    return this.prices.priceForItem(entry.item);
  }

  collectionValue(items: InventoryEntry[]): number {
    return items.reduce((total, entry) => total + (this.itemQuote(entry)?.price ?? 0), 0);
  }

  trackEntry(_index: number, entry: InventoryEntry): string { return entry.uid; }
}
