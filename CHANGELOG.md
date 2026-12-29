# Changelog

## 2.0.0

### Added
- Scale dial that follows the typed weight and shows tare and net separately
- Day progress line and a two-column desktop layout
- 17 automated tests, run by GitHub Actions

### Changed
- New dark interface for desktop and phone
- Domain classes no longer depend on helpers defined in `app.js`

### Fixed
- Products that ran out on an earlier day stay out of the next list, as the app promises
- Undo removes a newly added product completely
- Invalid text and a missing tare can no longer be recorded as a weight
- Returning to the app no longer clears a weight that was being typed
- A second tap cannot send the same report twice

## 1.0.0
- First version: catalog, tare rules, daily report, Telegram delivery and optional sync
