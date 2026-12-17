# Changelog

All notable changes to Qasid are listed here. Versions follow [Semantic Versioning](https://semver.org/).

## [1.4.0] - 2026-12-17

### Changed
- GMP is now shown as the **unlisted price\*** (the expected trading price before listing, like ₹515) with the
  premium over the issue price (+₹90, +21.2%), and a footnote saying it is unofficial pre-listing data from IPO
  trackers. Page titles, notifications, the Telegram post, Hindi text, the terms and the SEO pages use the new name.
- After SEBI's GMP advisory (16 Dec 2026) Investorgain stopped publishing GMP. The unlisted price now comes from
  IPOWatch's public home page (`lib/unlisted.js`). Figures far outside the price band are thrown away, and with
  more than one source the board shows their average and warns when they disagree. The IPO page names the source
  and the time of the last update.
- The site footer, the SEO pages, `llms.txt` and the README link to the Indian IPO Data API on RapidAPI.
- Android app 1.4.0 (build 3): same app, version number in step with the site.

## [1.3.2] - 2026-12-09

### Changed
- `thevellora.co.in` and `www.thevellora.co.in` redirect to Qasid, and `/ads.txt` is answered on every address
  without a redirect, so AdSense finds it on the root domain.

## [1.3.1] - 2026-12-09

### Changed
- Notifications are short: a title that says what matters and one short line under it, with at most two IPO
  names. The morning brief leads with the most urgent event (IPOs closing today, then listings at 10 AM,
  allotments, openings); the 3:30 PM brief shows the top IPO closing today with its subscription and GMP.
- Android app 1.3.1 (build 2): same app, version number in step with the site.

## [1.3.0] - 2026-12-09

### Added
- **IPO tracker** (new Tracker tab): every application with its allotment and profit or loss at listing, or at
  the price you sold. Allotment checks add applications automatically; you can also add or edit them by hand.
  Totals by year and by family member, CSV export and a share image. Kept only on the device.
- **Family members:** set who each saved PAN belongs to; allotment results and the tracker group by member.
- **Daily push briefs**, weekdays: 9:30 AM (what opens, closes, allots and lists today) and 3:30 PM (subscription
  and GMP at market close, and what opens or allots tomorrow). Watched IPOs come first. Can be turned off.
- **Listing-day results** push: how each IPO listed against its GMP.
- **Price alerts:** a push when an IPO's GMP (₹ or %) or subscription goes above a level you set.
- **GMP accuracy** card on the home screen, and `/ipo-listing-gains` pages by year with the full listing record.
- **Share images** for allotment results.
- **Hindi** language option (अ/En in the header).
- A count on the app icon for new results, cleared when Qasid is opened (where the device supports it).

### Changed
- The privacy policy describes the alert choices (watchlist and price alerts) now stored with the push address.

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
