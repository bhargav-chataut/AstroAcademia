# AstroAcademia

A browser-based library for comparing Lahiri sidereal positions. Search by name, occupation or city. Select a person, then Compare and a second person. Switch between D1, D9 and D10, or change between North and South Indian layouts. Bookmarks and notes are saved on this device. Export a JSON copy before clearing browser data.

## Run locally

Use Node 24, Python 3.12 and your existing Birth_Atlas.zip. The source repository intentionally omits the data. Run from the repository root.

```sh
npm ci
npm test
npm run build
python prepare.py ~/Downloads/Birth_Atlas.zip --private
python -m http.server 8000 --directory dist --bind 127.0.0.1
```

Open http://127.0.0.1:8000. The private build adds 27 research records with ascendants. For optional local SQL search run `python -m pip install fastapi uvicorn` and `python -m uvicorn server:app --host 127.0.0.1` instead of the last command. Try /docs or /api/search?q=Curry. Keep that service local.

## Static release

Run `python prepare.py ~/Downloads/Birth_Atlas.zip` without the private flag after building. Check with `python verify.py`. Only deploy dist to a static host such as Cloudflare Pages Direct Upload. Never publish the private build, raw archive or SQLite file. The main interface needs no server functions, paid APIs or external fonts. Search loads a compact index and fetches 250-row groups on demand. All client assets are downloadable. Paid access would require a separate trusted entitlement service.

## Provenance

Historical data from [Open Gauquelin Database](https://opengauquelin.org/downloads) under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). Changes include normalized labels, a sports filter, grouping and derived planetary positions. OGDB adaptations share the same license. The featured Astro-Databank notes are for private study only. Consult the source terms before redistribution.

The input atlas contains Lahiri positions calculated with Swiss Ephemeris using Moshier and the mean node. D9 uses ninefold longitude. D10 counts from the sign itself for odd signs and from the ninth for even signs. Timing uncertainties propagate into the results. The historical data has no reliable ascendants here, so these diagrams show signs only. Records may overlap across sources. Ratings describe source quality. Charts do not establish predictive validity.
