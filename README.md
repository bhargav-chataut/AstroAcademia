# AstroAcademia

A browser-based workspace for Vedic chart study and blind prediction practice. The workspace opens on one D1 chart. Select a planet for details, switch divisions in place, or open **Tools** for timing, analysis, notes and practice. Use **Find chart** to search the atlas or **Tools** then **Library** to return to the original comparison interface.

[Workspace guide, all 46 selections, calculation conventions and release plan](docs/WORKSPACE.md)

## Working on one module

Start with [the module registry](src/modules/index.tsx). Each study tool has a file in `src/modules/`. To add a tool, create its component, add its ID to `PanelId` and register its label, icon and render function. Pass only the props the tool needs. The menu and content panel follow the registry order.

- [Desk](src/desk.tsx) renders the menu and keeps visited panels mounted for one profile.
- [Workspace state](src/workspace/useWorkspace.ts) owns the active record, date, planet and layers. [Chart controls](src/workspace/Charts.tsx), [planet lens](src/workspace/PlanetLens.tsx) and [date controls](src/workspace/StudyDate.tsx) are independent views.
- [Chart math](src/chart.ts), [period calculations](src/model.ts) and [ephemeris](src/sky.ts) remain separate from React.
- [Practice](src/practice.tsx) handles search, record selection and browser storage. [Notebook](src/modules/Notebook.tsx) handles entries and scoring.

After an edit, run `npm run check`. To check navigation, select Saturn and D10, change the day, type a Notebook draft, visit Dashas and return. Check the draft and chart settings. Start a new practice round and confirm that the prior draft and identity are hidden.

## Updating an existing checkout

The data format has changed. Rebuild both the app and its data. Run this in a new terminal in the repo. If the original server is still running on port 8001, reload it after rebuilding.

```sh
git pull --ff-only
npm ci
npm run build
python3 prepare.py ~/Downloads/Birth_Atlas.zip --private
```

## Run locally

Use Node 24, Python 3.12 and your existing Birth_Atlas.zip. The source repository intentionally omits the data. Run from the repository root.

```sh
npm ci
npm run check
python3 prepare.py ~/Downloads/Birth_Atlas.zip --private
python3 -m http.server 8001 --directory dist --bind 127.0.0.1
```

Open http://127.0.0.1:8001. The private build adds 27 research records with ascendants. For optional local SQL search run `python -m pip install fastapi uvicorn` and `python -m uvicorn server:app --host 127.0.0.1` instead of the last command. Try /docs or /api/search?q=Curry. Keep that service local.

## Verification

Run `npm run check` for type checking, unit tests and the static bundle. Run `npm run audit:atlas` after preparing the atlas to check the search index and recompute timed records in the browser engine. This compares calculations, without authenticating source birth times. The engine uses browser WebAssembly. A static HTTP server must serve the .wasm asset. Avoid opening index.html directly from disk.

## Static release

Run `python3 prepare.py ~/Downloads/Birth_Atlas.zip` without the private flag after building. Check with `python verify.py`. Only deploy dist to a static host such as Cloudflare Pages Direct Upload. Never publish the private build, raw archive or SQLite file. The main interface needs no server functions, paid APIs or external fonts. Search loads a compact index and fetches 250-row groups on demand. All client assets are downloadable. Paid access would require a separate trusted entitlement service.

## Provenance

Historical data from [Open Gauquelin Database](https://opengauquelin.org/downloads) under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). Changes include normalized labels, a sports filter, grouping and derived planetary positions. OGDB adaptations share the same license. The featured Astro-Databank notes are for private study only. Consult the source terms before redistribution.

The input atlas contains Lahiri positions calculated with Swiss Ephemeris using Moshier and the mean node. D9 uses ninefold longitude. D10 counts from the sign itself for odd signs and from the ninth for even signs. Timing uncertainties propagate into the results. The historical data has no reliable ascendants here, so these diagrams show signs only. Records may overlap across sources. Ratings describe source quality. Charts do not establish predictive validity.


## Engine terms

Live calculations use [Vedaksha WASM](https://www.npmjs.com/package/vedaksha-wasm) 11.2.1, by ArthIQ Labs LLC. The package includes BUSL-1.1 with a noncommercial use grant. This build is for free, noncommercial research use. Review its terms before any revenue-generating use. The build copies that license and the font licenses into dist. No paid API or remote chart service is used.
