<div align="center">

<img src="docs/brand/banner.svg" alt="Qasid: your messenger for Indian IPOs" width="100%" />

<br />
<br />

**Unlisted prices, live subscription, a smart IPO planner and instant allotment results across 10 registrars, on one screen.**

<a href="https://qasid.thevellora.co.in"><img alt="Open Qasid" src="https://img.shields.io/badge/Open%20Qasid-DC2626?style=for-the-badge&logoColor=white" /></a>
&nbsp;
<a href="https://github.com/shahnavazpathan/Qasid/releases/latest"><img alt="Download the Android app" src="https://img.shields.io/badge/Android-Download%20APK-3DDC84?style=for-the-badge&logo=android&logoColor=white" /></a>
&nbsp;
<a href="https://github.com/shahnavazpathan/Qasid/releases/latest"><img alt="Download for Windows, macOS and Linux" src="https://img.shields.io/badge/Desktop-Windows%20%C2%B7%20macOS%20%C2%B7%20Linux-0F1638?style=for-the-badge" /></a>
&nbsp;
<img alt="Installable PWA" src="https://img.shields.io/badge/Installable-PWA-111111?style=for-the-badge" />

<img alt="Node.js" src="https://img.shields.io/badge/Node.js-Express%205-339933?logo=nodedotjs&logoColor=white" />
<img alt="React" src="https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black" />
<img alt="Vite" src="https://img.shields.io/badge/Vite-6-646CFF?logo=vite&logoColor=white" />
<img alt="Tailwind CSS" src="https://img.shields.io/badge/Tailwind-4-06B6D4?logo=tailwindcss&logoColor=white" />
<img alt="MongoDB" src="https://img.shields.io/badge/MongoDB-Atlas-47A248?logo=mongodb&logoColor=white" />
<img alt="Private API" src="https://img.shields.io/badge/API-private-111111" />
<a href="https://github.com/shahnavazpathan/Qasid/releases/latest"><img alt="Latest release" src="https://img.shields.io/github/v/release/shahnavazpathan/Qasid?color=DC2626" /></a>
<a href="LICENSE"><img alt="MIT license" src="https://img.shields.io/badge/license-MIT-blue" /></a>

[Features](#features) · [Screenshots](#screenshots) · [How it works](#how-it-works) · [Download](#download) · [Android app](#android-app) · [Running locally](#running-locally) · [Deployment](#deployment) · [License](#license)

</div>

<br />

> *Qasid* (قاصد) means **messenger**. The logo is a **Q** shaped like a message bubble with a tick inside: the message every IPO applicant is waiting for, *"you got the allotment."*

<img src="docs/screenshots/home-dark.png" alt="Qasid home screen: Market Pulse" width="100%" />

## Features

<table>
<tr>
<td width="50%" valign="top">

#### Allotment checker
- **10 registrars in one place:** KFintech, MUFG (Link Intime), Bigshare, Skyline, Purva, Maashitla, Integrated, Satellite, Accurate and MAS.
- **Bulk checks:** up to 50 PANs at once, run in parallel.
- **Bigshare failover** across all three mirrors, with a cooldown per server.
- Multiple applications per PAN are added together. Results come with CSV export and WhatsApp sharing.

</td>
<td width="50%" valign="top">

#### IPO dashboard
- **Open, Upcoming, Closed, Listed, Watchlist and DRHP** tabs, with Mainboard and SME filters.
- **Unlisted price\*** (the unofficial pre-listing price) with the premium over the issue price and profit per lot, plus a **trend chart**.
- **Live subscription by category** (QIB, NII, bNII, sNII, Retail) with day-wise history.
- Lot calculator, timeline, RHP and anchor documents, and shareable links such as `#/ipo/SYMBOL`.

</td>
</tr>
<tr>
<td width="50%" valign="top">

#### IPO planner
- **Overlap calendar:** bidding windows, blocked money, allotment and listing dates, day by day.
- **Priority score (0–100)** with a verdict (*Strong apply* to *Avoid*) and the reasons behind it.
- **Budget optimiser:** picks the IPOs and the number of applications that fit your budget, reusing money as it is unblocked.

</td>
<td width="50%" valign="top">

#### Accounts and alerts
- **Google sign-in:** saved PANs, nicknames and holder names follow you to every device. Without signing in, they stay in your browser.
- **Push notifications** on phone and desktop the moment an allotment is out, even with the app closed.
- **Auto-check** of your saved PANs as soon as a result is published, and ★ watchlist alerts when an IPO opens, closes or lists.
- **Daily briefs** at 9:30 AM (what opens, closes, allots and lists today) and 3:30 PM (subscription and unlisted prices at market close), weekdays only, plus **listing-day results** and **price alerts** when an IPO's GMP or subscription crosses your level.
- **Installable** to the home screen, with a dark and a light theme, in **English or Hindi**.

</td>
</tr>
<tr>
<td width="50%" valign="top">

#### IPO tracker
- Every application with its allotment and **profit or loss** at listing (or your selling price), filled in automatically by allotment checks.
- Totals by year and by **family member**, win rate, money invested and blocked.
- **CSV export** and a **share image** of your results. Kept only on your device.

</td>
<td width="50%" valign="top">

#### Listing record
- [`/ipo-listing-gains`](https://qasid.thevellora.co.in/ipo-listing-gains): how every recent IPO listed, by year.
- **Unlisted price accuracy score:** how close the last unlisted price was to the real listing gain, and how often it got the direction right.

</td>
</tr>
</table>

## Screenshots

<table>
<tr>
<td width="50%"><img src="docs/screenshots/ipos.png" alt="IPO dashboard" /><p align="center"><sub><b>IPO dashboard</b> · GMP, subscription and countdowns</sub></p></td>
<td width="50%"><img src="docs/screenshots/ipo-detail.png" alt="IPO detail" /><p align="center"><sub><b>IPO detail</b> · price, GMP, subscription and timeline</sub></p></td>
</tr>
<tr>
<td width="50%"><img src="docs/screenshots/planner.png" alt="IPO planner" /><p align="center"><sub><b>IPO planner</b> · every bidding window on one calendar</sub></p></td>
<td width="50%"><img src="docs/screenshots/allotment.png" alt="Allotment checker" /><p align="center"><sub><b>Allotment checker</b> · 10 registrars, live status (light theme)</sub></p></td>
</tr>
</table>

<div align="center">
  <img src="docs/screenshots/mobile-home.png" alt="Home on a phone" width="28%" />
  &nbsp;&nbsp;
  <img src="docs/screenshots/mobile-ipos-light.png" alt="IPO list on a phone, light theme" width="28%" />
  &nbsp;&nbsp;
  <img src="docs/screenshots/mobile-ipo-light.png" alt="IPO detail on a phone, light theme" width="28%" />
  <p><sub>Built for phones first: bottom navigation, installable, dark and light themes</sub></p>
</div>

## How it works

```mermaid
flowchart LR
  subgraph Sources
    R["10 registrar sites"]
    M["NSE · BSE · SEBI<br/>Investorgain · Chittorgarh"]
  end
  subgraph Server["Node.js server"]
    MON["Allotment monitor<br/>(every minute, 7 PM–4 AM IST)"]
    API["Private API<br/>session cookie + origin check"]
  end
  DB[("MongoDB<br/>accounts · PANs · subscribers · history")]
  APP["Qasid web app<br/>React PWA"]
  PUSH["Web Push"]

  R --> MON
  M --> API
  MON -- "new allotment" --> PUSH --> APP
  MON <--> DB
  API <--> DB
  APP <--> API
```

- **Allotment monitor.** The server checks every registrar's list once a minute in the evening (when results usually come out) and every five minutes the rest of the day. It records when each allotment was first seen, so only genuinely new results are announced, never old ones that reappear after a restart or a registrar outage.
- **Alerts.** A new allotment goes out as a Web Push notification to every subscribed device. If the server's push key ever changes, the app quietly registers again the next time it opens.
- **Accounts.** Google sign-in issues a signed, `HttpOnly` session cookie. Before anything is saved to the account, the user ticks a box agreeing to the [Terms](https://qasid.thevellora.co.in/terms.html) and [Privacy Policy](https://qasid.thevellora.co.in/privacy.html); the server logs the version, time, IP address and browser. PANs saved before signing in are then merged into the account. Signing out clears them from that device, and *Delete account* erases the account permanently.
- **Legal versions.** `LEGAL_VERSION` in `config/index.js` is the date of the current Terms and Privacy Policy. Change it whenever either page changes in substance, and every signed-in user is asked to agree again.

## Private API

The Qasid API serves only the Qasid website and installed app. It isn't open for public or third-party use, and there are no API keys.

- Browser requests need a signed session cookie that is issued when the site loads, **and** must come from Qasid's own address. A spoofed `Origin` header from a script is rejected.
- Every endpoint is rate limited per IP and per session. PAN checks have their own tighter budget, because each PAN is a live lookup on a registrar.

### Public data API

A separate, read-only `/v1` API with IPO calendar, subscription, listing and SEBI filing data is offered through RapidAPI: **[Indian IPO Data on RapidAPI](https://rapidapi.com/Eternity2305/api/indian-ipo-data)**, with a free plan. It never includes PAN or allotment checks or GMP, and it reads only from the website's cache. Developer docs with examples: [docs/rapidapi/DOCS.md](docs/rapidapi/DOCS.md). Setup, plans and terms: [docs/rapidapi/LISTING.md](docs/rapidapi/LISTING.md).

## Data sources

| Data | Source | Fallback |
|---|---|---|
| Allotment results | Each registrar's public allotment page | — |
| Unlisted price (grey market premium) | IPOWatch | — |
| IPO calendar, SME subscription, allotment and listing dates | Investorgain | Chittorgarh |
| Logos, application count, fresh issue / OFS split | Chittorgarh | — |
| Symbols, price band, lot, RHP, live mainboard subscription | NSE India | BSE, then Chittorgarh / Investorgain |
| DRHP / RHP filings | SEBI | — |
| Unlisted premium trend, day-wise subscription | Recorded by Qasid from the sources above | — |

## Tech stack

| Layer | Stack |
|---|---|
| Backend | Node.js 24, Express 5, Axios, web-push, google-auth-library |
| Storage | MongoDB Atlas: accounts, saved PANs, the Terms/Privacy agreement log, push subscribers, keys, GMP history, encrypted result archive |
| Frontend | React 19, Vite 6, Tailwind CSS 4, a service worker for offline use and push |
| Hosting | Render, serving the built app from `client/dist` |

```
server.js                 Startup: storage, keys, then the app and the allotment monitor
app.js                    Express app: redirect to the main address, API gate, routes
config/, middleware/      Settings (including LEGAL_VERSION); CORS, API gate and rate limits
routes/, controllers/     API routes: account (sign-in, PANs, agreement, delete), market, allotment, push
services/                 Registrar list refresh and the allotment monitor
lib/registrars/*.js       One module per registrar: listIpos() + checkPan()
lib/market.js             IPO calendar, subscription, unlisted price, SEBI filings
lib/unlisted.js           Unlisted price from IPO trackers, with a sanity check
lib/allotments.js         First-seen registry that decides what is a new allotment
lib/auth.js               Session cookie, origin checks, rate limits
lib/store.js              MongoDB store (local JSON file in development)
lib/push.js, history.js   Web push; daily GMP and subscription snapshots
client/src/modules/       home, market, planner, allotment, pans, alerts
client/public/            Logo, icons, manifest, service worker, policy pages
```

## Download

All apps are on the [latest release](https://github.com/shahnavazpathan/Qasid/releases/latest). They are small, open the live site, and update themselves with it.

| Platform | File | How to install |
|---|---|---|
| Android | `Qasid-<version>.apk` | Open it on your phone and allow installing from your browser or file manager |
| Windows 10 / 11 | `Qasid-<version>-windows.exe` | Double-click to open; no installer. If SmartScreen warns, choose *More info → Run anyway* |
| Ubuntu / Debian / Mint | `qasid_<version>_all.deb` | `sudo apt install ./qasid_<version>_all.deb`, then open Qasid from the app menu |
| Any Linux | `Qasid-<version>-linux.tar.gz` | Extract it and run `sh install.sh` (no root needed) |
| macOS | `Qasid-<version>-macos.zip` | Unzip, drag **Qasid** to Applications, then right-click → *Open* the first time |

The desktop apps open Qasid in its own window, without tabs or an address bar, using the Chrome, Edge, Brave or Chromium on the computer (otherwise the default browser). Google sign-in only works in a real browser, not in an embedded one, so this keeps sign-in, saved PANs and alerts working. You can also install Qasid straight from the browser: open the site and choose *Install app*.

Build the desktop apps with `python desktop/build.py` (Python 3 with Pillow; the Windows `.exe` needs a Windows PC, as it is compiled with the C# compiler that comes with Windows).

## Android app

Download **`Qasid-<version>.apk`** from the [latest release](https://github.com/shahnavazpathan/Qasid/releases/latest) and open it on your phone (allow "Install unknown apps" for your browser or file manager when asked).

The app is a [Trusted Web Activity](https://developer.chrome.com/docs/android/trusted-web-activity): it opens the site full screen in Chrome, so Google sign-in, saved PANs, push alerts and updates are the same as on the website, and the APK is only about 0.5 MB. Chrome hides its address bar after checking [`/.well-known/assetlinks.json`](https://qasid.thevellora.co.in/.well-known/assetlinks.json), which names the app and its signing key.

Build it yourself (JDK 17, Android build-tools 34 and platform 34; no Gradle needed):

```bash
TOOLS=/path/to/tools KEYSTORE=/path/to/qasid.jks bash android/build-apk.sh   # writes android/dist/Qasid-<version>.apk
```

The version is in `android/version.properties`. Every update must be signed with the same key, or it won't install over the old one. If you sign with your own key, put its SHA-256 fingerprint in the `ANDROID_CERT_SHA256` environment variable on the server.

## Running locally

Requires **Node.js 20 or newer**.

```bash
git clone https://github.com/shahnavazpathan/Qasid.git
cd Qasid
npm install
npm start            # http://localhost:3000
npm test             # smoke test: starts the server and checks the key endpoints
```

The server serves the built app in `client/dist`. Locally it needs no keys: without `MONGODB_URI` it keeps its data in `data/store.json`, and Google sign-in is simply unavailable.

To work on the frontend, run the server as above and, in a second terminal:

```bash
cd client
npm install
npm run dev          # http://localhost:5173, forwards /api to :3000
```

To rebuild `client/dist` with Google sign-in enabled, pass the OAuth client ID at build time:

```bash
cd client
VITE_GOOGLE_CLIENT_ID=<your-client-id>.apps.googleusercontent.com npx vite build
```

## Deployment

Qasid runs on Render as a Node web service: build command `npm install`, start command `node server.js`. The built frontend is committed in `client/dist`, so Render doesn't build it.

| Variable | Purpose |
|---|---|
| `MONGODB_URI` | **Required in production.** Keeps accounts, saved PANs, push subscribers and keys across deploys. Without it, everything is lost on each restart. |
| `MONGODB_DB` | Database name (default `qasid`) |
| `SESSION_SECRET` | **Recommended.** Signs session cookies; if unset, one is generated once and kept in MongoDB |
| `GOOGLE_CLIENT_ID` | OAuth client ID that Google sign-in tokens are checked against |
| `VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY`, `VAPID_SUBJECT` | Optional web push keys; generated once and kept in MongoDB if unset |
| `RAPIDAPI_PROXY_SECRET` | Turns on the public `/v1` API; the secret from RapidAPI's Gateway settings |
| `ALERT_NTFY_TOPIC` | Optional. Sends you a phone alert (ntfy app) when a registrar or data source keeps failing, recovers, or the server crashes. Use a long random name: anyone who knows it can read the alerts |
| `TELEGRAM_BOT_TOKEN`, `TELEGRAM_CHAT_ID` | Optional. Posts to a Telegram channel: every new allotment, a morning IPO digest (9 AM IST) and an evening listing recap (4 PM IST). Token from @BotFather; chat id like `@your_channel`. Preview with `node scripts/test-telegram.js` |
| `EXTRA_ORIGINS` | More allowed site addresses, separated by commas |
| `NSE_DISABLED` | Set to `1` to skip NSE, which blocks most cloud servers; details then come from BSE, then Chittorgarh |
| `TRUST_PROXY` | Proxy hops to trust for client IPs (default `1` for Render; `0` when exposed directly) |
| `ANDROID_CERT_SHA256` | Optional. SHA-256 fingerprint(s) of the Android app's signing key, comma separated, for `/.well-known/assetlinks.json` (default: the key the released APK is signed with) |

The site lives at **qasid.thevellora.co.in**. Visits to the other addresses (`thevellora.co.in`, `www.thevellora.co.in`, `ipo.thevellora.co.in`, the `onrender.com` one) are redirected there, because Google sign-in only accepts that address.

<details>
<summary><b>Adding a registrar</b></summary>

<br />

Create `lib/registrars/<name>.js` exporting `{ id, tag, label, website, concurrency, listIpos, checkPan }`, then register it in `lib/registrars/index.js`.
`checkPan(ipo, pan)` returns `{ status: "found" | "not_applied" | "error", name, applied, allotted, applications }`.

</details>


## License

[MIT](LICENSE) © 2026 shahnavazpathan. Version history is in the [changelog](CHANGELOG.md).

---

<div align="center">
<sub>Data is fetched live from public registrar, exchange and SEBI pages and may change without notice. The unlisted price is unofficial and only indicative. <b>Qasid is not investment advice.</b></sub>
<br />
<sub><a href="https://qasid.thevellora.co.in/privacy.html">Privacy policy</a> · <a href="https://qasid.thevellora.co.in/terms.html">Terms of service</a></sub>
</div>
