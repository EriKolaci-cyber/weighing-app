# Architecture Notes

## Application layers

- **Presentation:** the `View` hierarchy renders the weighing, final-report, settings and PIN screens.
- **Domain:** `Catalog`, `Format`, `Report`, `WeighingStore` and the tare strategies own product and weighing rules.
- **Infrastructure:** `LocalStorageRepository`, `FirebaseSync` and `TelegramClient` isolate browser and network integrations.
- **Composition:** `WeighingApp` coordinates screen navigation and startup.

## Main flows

### Record a weight

1. `WeighView` obtains the next pending item from `Catalog`.
2. `TarePolicy` selects the Blond or Dark tare strategy.
3. `Format` parses the gross input into tenths of a gram.
4. The view records the net value in the application state and calls the persistence boundary.

### Prepare and deliver a report

1. `Report` reads recorded products and checklist data.
2. `FinalView` displays the report and supports clipboard copying.
3. `TelegramClient` sends report parts through the configured transport (proxy, direct demo mode or disabled mode).

### Persist state

`WeighingStore` owns the current state and delegates serialization to `LocalStorageRepository`. Optional Firebase synchronization remains a separate service and is disabled when no database URL is configured.

## Extension points

- Add a new tare rule by implementing `TareStrategy` and registering it in `TarePolicy.strategies`.
- Replace browser persistence by implementing the same `load` / `save` repository contract.
- Replace Telegram delivery without changing report generation or view rendering by adapting `TelegramClient`'s service boundary.
