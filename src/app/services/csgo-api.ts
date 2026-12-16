import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map, shareReplay } from 'rxjs';

export interface CsgoCrateItem {
  id: string;
  name: string;
  image: string;
  paint_index?: string | null;
  phase?: string | null;
  rarity?: { id?: string; name?: string; color?: string };
}

export interface CsgoCrate {
  id: string;
  name: string;
  image: string;
  description?: string;
  type?: string;
  market_hash_name?: string | null;
  contains?: CsgoCrateItem[];
  contains_rare?: CsgoCrateItem[];
}

export interface CsgoSkin {
  id: string;
  name: string;
  image: string;
  weapon?: { name?: string; image?: string };
  rarity?: { name?: string; color?: string };
  crates?: Array<{ id: string; name?: string }>;
}

@Injectable({ providedIn: 'root' })
export class CsgoApiService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = 'https://raw.githubusercontent.com/ByMykel/CSGO-API/main/public/api/en';

  readonly crates$: Observable<CsgoCrate[]> = this.http.get<CsgoCrate[]>(`${this.baseUrl}/crates.json`).pipe(
    map((items) => items.filter((item) => Boolean(item.id && item.name && item.image))),
    shareReplay({ bufferSize: 1, refCount: true })
  );

  readonly skins$: Observable<CsgoSkin[]> = this.http.get<CsgoSkin[]>(`${this.baseUrl}/skins.json`).pipe(
    map((items) => items.filter((item) => Boolean(item.id && item.name && item.image))),
    shareReplay({ bufferSize: 1, refCount: true })
  );
}
