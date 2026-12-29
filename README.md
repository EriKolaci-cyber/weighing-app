# Product Weighing Management App

A responsive browser application for recording product weights, subtracting container tare, tracking daily progress and preparing a final report for copying or Telegram delivery.

[![Tests](https://github.com/EriKolaci-cyber/weighing-app/actions/workflows/tests.yml/badge.svg)](https://github.com/EriKolaci-cyber/weighing-app/actions/workflows/tests.yml)

<p>
<img src="docs/images/desktop.jpg" alt="Weighing screen on a desktop screen" width="74%">
<img src="docs/images/mobile.jpg" alt="Weighing screen on a phone" width="21.4%">
</p>

## Live demo

https://erikolaci-cyber.github.io/weighing-app/

The published demo uses fictional products and a demo-only PIN (`1234`). Do not enter real business, customer or personal data. Telegram sending is turned off in the demo, because a token in a public front end is visible to everyone. For a private deployment, send through the optional Cloudflare Worker and keep credentials in Worker secrets.

## Features

- Ordered product catalogs for Blond and Dark categories
- Live scale dial that separates tare from net weight while the value is typed
- Gross-to-net weight calculation using category-specific tare rules
- Fixed-weight products, additional products and special-container tare rules
- Daily progress, undo history, finished-product tracking and previous-weight comparisons
- Fruit-bowl checklist included in the final report
- Copyable final report and optional Telegram delivery
- Browser persistence with optional Firebase Realtime Database synchronization
- PIN-protected demo settings screen

## Technology

HTML, CSS and vanilla JavaScript. Integrations use the Telegram Bot API, optional Cloudflare Workers and optional Firebase Realtime Database REST API.

## Project structure

```text
weighing-app/
├── index.html
├── css/
│   └── style.css
├── js/
│   ├── app.js                         # application composition and UI lifecycle
│   ├── config.js                      # local demo configuration
│   ├── config.example.js              # configuration template
│   ├── domain/
│   │   ├── catalog.js                 # ordered product catalog and selection
│   │   ├── format.js                  # numeric and text formatting
│   │   ├── report.js                  # final report generation
│   │   ├── tare-policy.js             # tare strategies by product category
│   │   └── weighing-store.js          # application state and migration
│   ├── services/
│   │   ├── firebase-sync.js           # optional remote synchronization
│   │   ├── local-storage-repository.js# browser persistence adapter
│   │   └── telegram-client.js         # Telegram transport
│   └── views/
│       ├── view.js                    # abstract screen contract
│       ├── weigh-view.js              # weighing workflow
│       ├── scale-dial.js              # live dial of the weighing screen
│       ├── final-view.js              # final report and delivery
│       ├── settings-view.js           # settings editor
│       └── pin-view.js                # settings access screen
├── worker/
│   └── worker.js                      # optional Cloudflare Worker proxy
├── docs/
│   ├── images/
│   ├── ARCHITECTURE.md
│   └── TEST_CASES.md
├── tests/                             # test harness, runner and domain tests
├── CHANGELOG.md
├── LICENSE
└── README.md
```

## Architecture and design decisions

Screens and tare rules are two separate class hierarchies, each with an abstract base class:

```mermaid
classDiagram
  class View {
    <<abstract>>
    render()*
  }
  class TareStrategy {
    <<abstract>>
    calculate()*
  }
  View <|-- WeighView
  View <|-- FinalView
  View <|-- SettingsView
  View <|-- PinView
  WeighView --> ScaleDial : updates
  TareStrategy <|-- BlondTareStrategy
  TareStrategy <|-- DarkTareStrategy
  TarePolicy --> TareStrategy : selects
```

| Abstraction / pattern | Implementation | Responsibility |
|---|---|---|
| Abstract base class + inheritance | `View` → `WeighView`, `FinalView`, `SettingsView`, `PinView` | Defines a common rendering contract for screens |
| Repository | `LocalStorageRepository` | Isolates browser storage reads and writes from application logic |
| Store | `WeighingStore` | Owns defaults, persisted state and legacy-ID normalization |
| Strategy | `TareStrategy` → `BlondTareStrategy`, `DarkTareStrategy` | Encapsulates category-specific tare calculations |
| Strategy selection | `TarePolicy` | Selects the tare calculation strategy for a product group |
| Service layer | `TelegramClient`, `FirebaseSync` | Keeps external integrations separate from UI components |
| Composition root | `WeighingApp` in `app.js` | Connects views, services and application lifecycle |
| Domain services | `Catalog`, `Format`, `Report` | Encapsulates product selection, formatting and report generation |

The design uses inheritance where screens share a real rendering contract and Strategy where tare rules vary by product category. It avoids adding inheritance solely for appearance.

## Run locally

1. Download or clone the repository.
2. Open `index.html` in a modern browser.
3. The app stores its working state in that browser's `localStorage`.

## Configuration

`js/config.example.js` documents the supported configuration keys. `js/config.js` contains the demo configuration used by the published demo.

- `TG_PROXY`: optional URL of the Cloudflare Worker proxy.
- `TG_TOKEN` and `TG_CHAT`: direct Telegram credentials for local tests only; empty in the published demo.
- `DB_URL`: optional Firebase Realtime Database URL. Leave empty to keep data in browser storage only.

For a private deployment, do not commit real credentials. Configure the Telegram bot token and chat ID as Cloudflare Worker secrets and set `TG_PROXY` in the frontend configuration.

## Testing
- **Automated:** 17 tests cover number input, the product queue, tare rules, the report and saved-data migration. Run them with `node tests/run.mjs` (Node 22, no packages to install) or open `tests/index.html` through a local web server. GitHub Actions runs them on every push.
- **Manual:** [`docs/TEST_CASES.md`](docs/TEST_CASES.md) lists the browser checks with their latest results, including the ones that have not been run.

## Project note

This is a portfolio project. Product names and sample values are fictional.

I built this project with the help of AI-assisted development tools. I set the requirements, chose the design direction and reviewed the result.

## License
[MIT](LICENSE)
