# Downtown Sapulpa — 3D Street Explorer

Live site: https://alien-servant.github.io/sap/

The first development area is the **Sapulpa Downtown Historic District**, roughly bounded by Hobson Avenue, Elm Street, Lee Avenue, and Main Street. The experience is intended to grow outward from downtown.

## Current build

- Browser-based first-person 3D explorer using Three.js.
- Loads mapped street geometry, building footprints, and named places from OpenStreetMap's Overpass API.
- Displays available mapped business and landmark names.
- WASD movement, mouse-look, Shift to move faster, plus touch movement buttons.
- Day/night toggle and reset-view control.

## Accuracy notes

This is the geographic foundation, not yet a finished photorealistic Street View replica. OpenStreetMap coverage varies: a building footprint does not guarantee its exact height, façade, sign, tenant, or current business status. The first pass uses approximate building heights and materials where detailed tags are unavailable. The next accuracy pass should verify each downtown storefront and landmark against current street-level photographs, official business directories, city GIS/parcel data, and historic documentation. Do not treat unmapped or unverified storefront labels as confirmed.

## Downtown references

- [City of Sapulpa — Historic Downtown](https://www.sapulpaok.gov/vnews/display.v/SEC/Departments%7CEconomic%20Development%3E%3EHistoric%20Downtown%20Sapulpa)
- [Sapulpa Main Street merchant directory](https://www.sapulpamainstreet.com/MainstreetMerchants.html)
- [Sapulpa Main Street](https://sapulpamainstreet.com/)
- [Sapulpa Historical Society & Museum](https://www.sapulpahistory.org/)
- [National Register — Sapulpa Downtown Historic District](https://npgallery.nps.gov/AssetDetail/NRIS/02000975)
- [OpenStreetMap](https://www.openstreetmap.org/)

## Run locally

Open `index.html` through a local web server (not a `file://` URL), because the page loads ES modules and map data over the network.

GitHub Pages: Settings → Pages → Deploy from a branch → `main` → `/(root)`.
