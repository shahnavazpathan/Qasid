# Changelog

All notable changes to Qasid are listed here. Versions follow [Semantic Versioning](https://semver.org/).

## [1.2.0] - 2026-12-09

### Added
- **Desktop apps** (`desktop/`) for Windows (`.exe`), Linux (`.deb` and `.tar.gz`) and macOS (`.app`). Each opens
  Qasid in its own app window, without tabs or an address bar, using the Chrome, Edge, Brave or Chromium already
  installed, so Google sign-in and alerts work as on the website. Built by `desktop/build.py`.

## [1.1.0] - 2026-12-09

### Added
- **Android app** (`android/`): a small app that opens Qasid full screen in Chrome (a Trusted Web Activity).
  Google sign-in, push alerts and offline support work exactly as on the website. The APK is attached to the
  [GitHub release](https://github.com/shahnavazpathan/Qasid/releases/latest).
- `/.well-known/assetlinks.json`, which links the Android app to the site so it opens without an address bar.
- MIT license.

## [1.0.1] - 2026-12-09

### Fixed
- Google sign-in is kept when the installed app is closed and opened again. The session cookie was
  `SameSite=Strict`, so the browser held it back when the app was opened from the home screen (or from a link in
  another app), and the server replaced it with a signed-out one. It is now `SameSite=Lax`, and the app refreshes
  the signed-in cookie on every start.

## [1.0.0]

- First version: IPO dashboard with GMP and live subscription, IPO planner, allotment checker across 10
  registrars, Google sign-in with saved PANs, push alerts, installable web app.

[1.2.0]: https://github.com/shahnavazpathan/Qasid/compare/v1.1.0...v1.2.0
[1.1.0]: https://github.com/shahnavazpathan/Qasid/compare/v1.0.1...v1.1.0
[1.0.1]: https://github.com/shahnavazpathan/Qasid/releases/tag/v1.0.1
