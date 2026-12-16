# crate.gg

A fan-made, frontend-first CS-style collection browser and case opening simulator built with Angular.

> **Virtual items only.** This project is for educational and entertainment purposes. It does not use real money, deposits, withdrawals, or real-money gambling.

## Tech stack

- Angular 20+ and TypeScript
- Angular Router, HttpClient and RxJS
- Plain CSS, responsive dark UI
- [ByMykel CSGO-API](https://github.com/ByMykel/CSGO-API) for CS2 container and skin metadata
- [cs2.sh API](https://cs2.sh/docs/prices-latest) for current marketplace ask prices

## Getting started

```bash
npm install
ng serve
```

Open [http://localhost:4200](http://localhost:4200).

## Features

- **Cases:** live catalogue loaded from ByMykel, with current market prices where a matching listing exists.
- **Case details:** market price for the case, live price labels for possible drops, and case opening charged against the local demo balance.
- **Inventory:** locally persisted drops with estimated market values.
- **Demo economy:** virtual balance, openings, inventory and history saved in browser localStorage.
- **Profile:** local demo profile, collection stats and activity.

## Market price setup

Market prices are refreshed by the GitHub Actions workflow at `.github/workflows/update-market-prices.yml`.

1. Create an API key in your [cs2.sh dashboard](https://cs2.sh/).
2. In the GitHub repository, open **Settings → Secrets and variables → Actions**.
3. Add a repository secret named `CS2SH_API_KEY` with that key.
4. Open **Actions → Update CS2 market prices → Run workflow** to perform the first sync. After that, the workflow refreshes prices every 15 minutes.

The workflow reads cs2.sh's item schema, selects market names for weapon cases and their possible drops, requests prices in batches of up to 100 items, and commits the compact snapshot to `public/data/market-prices.json`. The Angular app only reads that public snapshot; the API key is never sent to or exposed in the browser.

Prices are the lowest available marketplace **ask** among Steam, CSFloat, Skinport, BUFF, Youpin and C5Game, displayed in EUR. If ByMykel provides a skin without its wear condition, the UI shows the lowest matching wear listing as a **from** price. A missing match is shown as unavailable rather than replaced with a made-up value. Market availability and marketplace updates can vary.

The case opening demo charges the displayed market price numerically from the local virtual balance. It does not buy or sell real items.

## Data sources

- [ByMykel crates JSON](https://raw.githubusercontent.com/ByMykel/CSGO-API/main/public/api/en/crates.json)
- [ByMykel skins JSON](https://raw.githubusercontent.com/ByMykel/CSGO-API/main/public/api/en/skins.json)
- [cs2.sh latest prices documentation](https://cs2.sh/docs/prices-latest)
- [cs2.sh API authentication and item naming](https://cs2.sh/docs/using-the-api)

The project is not affiliated with Valve or Counter-Strike.

## License

The source code is available under the MIT License. See [LICENSE](LICENSE).
