# Envision OSU Energy

A 3D digital twin of The Ohio State University campus that visualizes building-level energy inefficiency as color-coded volumes — turning spreadsheets of utility data into a flyable city.

**Live demo:** https://envision-osu-energy.vercel.app

---

## Inspiration

OSU's main campus has hundreds of buildings, each consuming electricity, steam, heat, natural gas, and chilled water in different proportions. That data exists, but it lives in CSVs and dashboards that no one outside the facilities office ever sees. Inefficiency stays invisible.

We wanted to make that invisible thing physical. Instead of another bar chart, we built **the Fog of Waste**: a 3D map where every building on campus is colored by how much of a given utility it burns. Zoom out and the worst offenders glow brighter than the rest of the city. Click one, and the camera swoops down for a hero shot of the building, with its consumption profile pulled up alongside.

## What It Does

- **3D campus map** centered on OSU, rendered on Mapbox's dark style with extruded buildings.
- **Five utility modes** — Electricity, Steam, Heat, Gas, Cooling — plus a Total Energy view, each with its own color ramp.
- **Live recoloring**: switching utilities rebuilds the building paint expression in place, no map reload.
- **Cinematic camera**: clicking a known building triggers a `flyTo` swoop (pitch 80°, bearing +45°) into a hero angle.
- **Building info card** showing per-utility consumption for the selected building.
- **Discovery mode**: clicking an unknown building logs its OSM ID and properties to the console so it can be added to the catalog — the dataset grew this way.

## Tech Stack

| Layer | Stack |
|---|---|
| Frontend | React 19 + TypeScript |
| Build | Vite 7 |
| Map | Mapbox GL JS (direct, no wrapper) |
| Styling | Tailwind CSS 4 |
| Data prep | Node.js scripts + OSM Overpass API + Mapbox Tilequery |
| Hosting | Vercel |

## Project Structure

```
.
├── SPEC.md                       # Original product spec / design brief
├── Animation/                    # The Vite app (Vercel root directory)
│   ├── src/
│   │   ├── App.tsx               # HUD overlay + utility tab state
│   │   └── components/
│   │       ├── Map.tsx           # Map init, color expressions, fly-to logic
│   │       ├── building_metadata.csv
│   │       ├── building_windowsum.json
│   │       └── utility_maps.json
│   ├── public/
│   │   └── buildings.geojson
│   └── scripts/                  # Data pipeline (see below)
└── README.md
```

## Data Pipeline

The hardest part of the project wasn't the map — it was matching OSU's utility CSVs to the right physical buildings. The scripts in `Animation/scripts/` document that journey:

1. `fetch-osm-buildings.js` — pull every campus building footprint from OpenStreetMap.
2. `enrich-from-osm.js`, `enrich-building-names.js` — recover formal building names from OSM tags.
3. `find-buildings-via-tilequery.js`, `grid-scan-campus.js` — fall back to Mapbox Tilequery when OSM IDs don't match Mapbox's composite source.
4. `integrate-utility-data.js`, `integrate-real-energy-data.js` — join utility readings against the recovered building catalog.
5. `merge-building-data.js` → `building-data-generated.ts` — emit the typed catalog the React app consumes.

Most buildings on Mapbox's `composite/building` source are keyed by OSM `building_id`, but a chunk of campus buildings show up only as `building:part` features — so the runtime color expression coalesces both: `["coalesce", ["get", "building_id"], ["id"]]`.

## Getting Started

```powershell
# 1. Get a Mapbox public token (account.mapbox.com)
#    Recommended: lock it to your domain via URL restrictions.

# 2. Install
cd Animation
npm install

# 3. Configure
Copy-Item .env.example .env
# then put your token in .env:
#   VITE_MAPBOX_TOKEN=pk.xxxxx

# 4. Run
npm run dev
```

The dev server starts at `http://localhost:5173`. Click any building — known buildings fly the camera in and populate the info card; unknown ones log their ID to the console for adding to the catalog.

## Deploying to Vercel

This repo's app lives in a subdirectory, so the project's **Root Directory** must be set to `Animation/` in Vercel's project settings. The framework preset auto-detects as Vite. Add `VITE_MAPBOX_TOKEN` under Environment Variables (and re-deploy after any token rotation).

## Roadmap

- [ ] Retrofit toggle — current vs. modeled-future utility values, side by side
- [ ] Time scrubber — replay consumption across a day / week / season
- [ ] Per-utility legend with the color ramp and units
- [ ] Building search / autocomplete
- [ ] Aggregate stats panel (campus totals, top N offenders)

## Acknowledgments

- Building footprints from [OpenStreetMap](https://www.openstreetmap.org) contributors
- Map rendering by [Mapbox GL JS](https://docs.mapbox.com/mapbox-gl-js/)
- Utility data sourced from OSU Facilities Operations & Development records
