import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { CsgoCrate, CsgoCrateItem } from './csgo-api';

export interface InventoryEntry {
  uid: string;
  item: CsgoCrateItem;
  crateId: string;
  crateName: string;
  acquiredAt: string;
  estimatedValue: number;
}
export interface OpeningRecord {
  id: string;
  crateName: string;
  itemName: string;
  itemImage: string;
  rarity: string;
  cost: number;
  openedAt: string;
}

@Injectable({ providedIn: 'root' })
export class DemoEconomyService {
  private readonly balanceKey = 'crategg.demo.balance.v1';
  private readonly inventoryKey = 'crategg.demo.inventory.v1';
  private readonly historyKey = 'crategg.demo.history.v1';
  private readonly balanceSubject = new BehaviorSubject<number>(this.readNumber(this.balanceKey, 0));
  private readonly inventorySubject = new BehaviorSubject<InventoryEntry[]>(this.readArray<InventoryEntry>(this.inventoryKey));
  private readonly historySubject = new BehaviorSubject<OpeningRecord[]>(this.readArray<OpeningRecord>(this.historyKey));

  readonly balance$ = this.balanceSubject.asObservable();
  readonly inventory$ = this.inventorySubject.asObservable();
  readonly history$ = this.historySubject.asObservable();

  get balance(): number { return this.balanceSubject.value; }
  get inventory(): InventoryEntry[] { return this.inventorySubject.value; }
  get history(): OpeningRecord[] { return this.historySubject.value; }

  casePrice(crate: CsgoCrate): number {
    // ByMykel supplies case metadata, not market prices. This stable local demo price is not a market quote.
    let hash = 0;
    for (let i = 0; i < crate.id.length; i++) hash = (hash * 31 + crate.id.charCodeAt(i)) | 0;
    return Number((2.49 + (Math.abs(hash) % 850) / 100).toFixed(2));
  }

  addDemoBalance(amount: number): boolean {
    if (!Number.isFinite(amount) || amount <= 0 || amount > 100000) return false;
    this.setBalance(Number((this.balance + amount).toFixed(2)));
    return true;
  }

  chooseDrop(crate: CsgoCrate): CsgoCrateItem | null {
    const regular = crate.contains ?? [];
    const rare = crate.contains_rare ?? [];
    const pool = [...regular, ...rare];
    if (!pool.length) return null;

    const groups = new Map<string, { items: CsgoCrateItem[]; weight: number }>();
    for (const item of pool) {
      const isRareSpecial = rare.some((entry) => entry.id === item.id);
      const rarity = (item.rarity?.name ?? 'unknown').toLowerCase();
      const key = isRareSpecial ? 'rare-special' : rarity;
      const weight = isRareSpecial ? 26
        : rarity.includes('mil-spec') ? 7992
        : rarity.includes('restricted') ? 1598
        : rarity.includes('classified') ? 320
        : rarity.includes('covert') ? 64
        : rarity.includes('extraordinary') || rarity.includes('contraband') ? 1 : 100;
      const group = groups.get(key) ?? { items: [], weight };
      group.items.push(item);
      groups.set(key, group);
    }
    const weighted = [...groups.values()];
    const total = weighted.reduce((sum, group) => sum + group.weight, 0);
    let roll = Math.random() * total;
    for (const group of weighted) {
      roll -= group.weight;
      if (roll <= 0) return group.items[Math.floor(Math.random() * group.items.length)];
    }
    const lastGroup = weighted[weighted.length - 1];
    return lastGroup.items[Math.floor(Math.random() * lastGroup.items.length)];
  }

  completeOpening(crate: CsgoCrate, item: CsgoCrateItem, cost: number): void {
    if (this.balance < cost) throw new Error('Insufficient demo balance.');
    this.setBalance(Number((this.balance - cost).toFixed(2)));
    const entry: InventoryEntry = {
      uid: this.createId(), item, crateId: crate.id, crateName: crate.name,
      acquiredAt: new Date().toISOString(), estimatedValue: 0
    };
    const inventory = [entry, ...this.inventory];
    this.inventorySubject.next(inventory);
    this.write(this.inventoryKey, inventory);

    const history: OpeningRecord[] = [{
      id: entry.uid, crateName: crate.name, itemName: item.name, itemImage: item.image,
      rarity: item.rarity?.name ?? 'Unknown rarity', cost, openedAt: entry.acquiredAt
    }, ...this.history].slice(0, 100);
    this.historySubject.next(history);
    this.write(this.historyKey, history);
  }

  private setBalance(value: number): void {
    this.balanceSubject.next(value);
    this.write(this.balanceKey, value);
  }

  private createId(): string {
    return typeof crypto !== 'undefined' && 'randomUUID' in crypto
      ? crypto.randomUUID() : Date.now().toString(36) + Math.random().toString(36).slice(2);
  }

  private readNumber(key: string, fallback: number): number {
    try { const value = Number(localStorage.getItem(key)); return Number.isFinite(value) && value >= 0 ? value : fallback; }
    catch { return fallback; }
  }

  private readArray<T>(key: string): T[] {
    try { const value = JSON.parse(localStorage.getItem(key) ?? '[]'); return Array.isArray(value) ? value : []; }
    catch { return []; }
  }

  private write(key: string, value: unknown): void {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* Storage may be disabled or full. */ }
  }
}
