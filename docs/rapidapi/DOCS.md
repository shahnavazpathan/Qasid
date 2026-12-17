# Indian IPO Data API

Live data on every Indian IPO, Mainboard (NSE, BSE) and SME (NSE Emerge, BSE SME): dates, price band, lot size,
live category-wise subscription, listing gains and SEBI DRHP / RHP filings. Clean JSON, refreshed about every
90 seconds during market hours.

## Quick start

```bash
curl --request GET \
  --url 'https://indian-ipo-data.p.rapidapi.com/ipos?status=open' \
  --header 'x-rapidapi-host: indian-ipo-data.p.rapidapi.com' \
  --header 'x-rapidapi-key: YOUR_KEY'
```

```js
const res = await fetch("https://indian-ipo-data.p.rapidapi.com/ipos?status=open", {
  headers: { "x-rapidapi-host": "indian-ipo-data.p.rapidapi.com", "x-rapidapi-key": process.env.RAPIDAPI_KEY }
});
const { data } = await res.json();
for (const ipo of data) console.log(ipo.name, ipo.subscription?.total + "x", "closes", ipo.closeDate);
```

```python
import requests
r = requests.get("https://indian-ipo-data.p.rapidapi.com/ipos",
                 params={"status": "upcoming", "type": "sme"},
                 headers={"x-rapidapi-host": "indian-ipo-data.p.rapidapi.com", "x-rapidapi-key": "YOUR_KEY"})
for ipo in r.json()["data"]:
    print(ipo["name"], ipo["openDate"], ipo["priceMin"], "-", ipo["priceMax"])
```

## Endpoints

| Endpoint | What it returns | Parameters |
|---|---|---|
| `GET /ipos` | All current IPOs | `status`: `open`, `upcoming`, `closed`, `listed` · `type`: `mainboard`, `sme` · `q`: part of the company name |
| `GET /ipos/{id}` | One IPO | `id` from `/ipos` (usually the NSE symbol, e.g. `SILLVERTON`) |
| `GET /calendar` | Dated events: opens, closes, allotment, listing | `from`, `to`: `YYYY-MM-DD` (default: the coming weeks) |
| `GET /filings` | Latest SEBI DRHP / RHP filings | `kind`: `drhp` or `rhp` · `limit`: 1–200 |

## Example: one IPO

```json
{
  "id": "SILLVERTON",
  "name": "Sillverton Industries Limited",
  "type": "Mainboard",
  "exchange": "NSE, BSE",
  "status": "open",
  "priceMin": 68,
  "priceMax": 72,
  "lotSize": 208,
  "minInvestment": 14976,
  "issueSizeCr": 425,
  "openDate": "2026-12-16",
  "closeDate": "2026-12-18",
  "allotmentDate": "2026-12-21",
  "listingDate": "2026-12-23",
  "subscription": {
    "total": 1.92,
    "categories": [
      { "category": "QIB", "times": 0.93 },
      { "category": "NII", "times": 3.58 },
      { "category": "bNII (> ₹10L)", "times": 4.21 },
      { "category": "sNII (₹2–10L)", "times": 2.33 },
      { "category": "Retail", "times": 1.78 }
    ],
    "updatedAt": "17th Dec 15:49"
  },
  "subscriptionHistory": [
    { "date": "2026-12-17", "total": 1.92, "QIB": 0.93, "NII": 3.58, "Retail": 1.78 }
  ],
  "applications": 154357,
  "listingPrice": null,
  "listingGainPct": null,
  "rhpUrl": "https://www.sebi.gov.in/filings/public-issues/dec-2026/sillverton-industries-limited-rhp_106247.html"
}
```

Once an IPO lists, `listingPrice` and `listingGainPct` are filled in. Dates are ISO (`YYYY-MM-DD`, IST), money is
in rupees, `issueSizeCr` is in crore and subscription figures are "times subscribed".

## Example: calendar

```json
{
  "success": true,
  "data": [
    { "date": "2026-12-17", "event": "opens", "id": "CARLINDIA", "name": "Carlsberg India Limited", "type": "Mainboard" },
    { "date": "2026-12-18", "event": "closes", "id": "SILLVERTON", "name": "Sillverton Industries Limited", "type": "Mainboard" }
  ]
}
```

`event` is one of `opens`, `closes`, `allotment`, `listing`.

## Ideas

- **Telegram / Discord bot:** each morning call `/calendar?from=TODAY&to=TODAY` and post what opens, closes and lists.
- **Subscription tracker:** poll `/ipos?status=open` every few minutes and chart `subscriptionHistory`.
- **Listing-gain research:** `/ipos?status=listed` gives the listing price and gain of recent IPOs.
- **New IPO pipeline:** `/filings?kind=drhp` shows companies that have just filed with SEBI.

## Good to know

- Every response is served from a cache refreshed about every 90 seconds (SEBI filings every 3 hours), so polling
  faster than once a minute gives no fresher data.
- The first request after a quiet period can take a few seconds. Retry once on a timeout.
- Not included, on purpose: grey market premium (GMP) and PAN / allotment status checks.
- Data is compiled from public exchange, registrar and SEBI pages and provided as is. Not investment advice.

Questions or a field you need? Use **Contact Provider** on this page.
