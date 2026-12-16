# crate.gg

A fan-made, frontend-first CS-style collection browser and case opening simulator built with Angular.

> **Virtual items only.** This project is for educational and entertainment purposes. It does not use real money, deposits, withdrawals, or real-money gambling.

## Tech stack

- Angular 20+ and TypeScript
- Angular Router for page navigation
- Angular HttpClient and RxJS for API data
- Plain CSS, responsive dark UI
- [ByMykel CSGO-API](https://github.com/ByMykel/CSGO-API) for CS2 container and skin metadata

## Getting started

```bash
npm install
ng build
ng serve
```

Open [http://localhost:4200](http://localhost:4200).

## Current features

- **Cases:** live catalogue loaded from ByMykel's `crates.json`, with search and category filters.
- **Inventory:** collection overview and empty state, ready for future item persistence.
- **Profile:** demo player profile, collection stats and activity placeholder.
- Responsive navigation and shared crate.gg visual theme.

Case opening, inventory population, account authentication and real item valuation are intentionally not implemented yet. ByMykel provides static game metadata and artwork, not market prices.

note to self
```
ng build --base-href /crate.gg/
npx angular-cli-ghpages --dir=dist/crate-gg/browser
```

## Data source

The app requests public JSON directly from:

- `https://raw.githubusercontent.com/ByMykel/CSGO-API/main/public/api/en/crates.json`
- `https://raw.githubusercontent.com/ByMykel/CSGO-API/main/public/api/en/skins.json`

The project is not affiliated with Valve or Counter-Strike.

## License

The source code is available under the MIT License. See [LICENSE](LICENSE).
