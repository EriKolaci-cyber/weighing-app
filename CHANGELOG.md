# Changelog

## 2.0.1

### Security
- Removed the revoked demo Telegram token; sending is turned off in the public demo

## 2.0.0

### Added
- Scale dial that follows the typed weight and shows tare and net separately
- Day progress line
- 17 automated tests, run by GitHub Actions

### Changed
- New dark interface for desktop and phone
- The scale is the main thing on the screen; fruit, extra products and the day so far are small options beside it
- Domain classes no longer depend on helpers defined in `app.js`

### Fixed
- Products that ran out on an earlier day stay out of the next list, as the app promises
- Undo removes a newly added product completely, and also works after the last product
- Invalid text and a missing tare can no longer be recorded as a weight
- Returning to the app no longer clears a weight that was being typed
- A second tap cannot send the same report twice

## 1.0.0
- First version: catalog, tare rules, daily report, Telegram delivery and optional sync
