# Sapulpa • Route 66

[Open the scene](https://alien-servant.github.io/sap/)

![In-engine view down Dewey Avenue](preview.jpg)

Explore downtown Sapulpa at sunset. Drag to look in any direction. Walk with WASD, arrow keys or the touch stick. Shift increases speed. Fly follows the direction you look, including up and down. Map lets you tap a destination. Tour alternates between a street tracking shot and an aerial pass. The top-right button hides the controls.

Run locally with `python -m http.server 8000` and open http://localhost:8000. Requires WebGL. All runtime assets are bundled. The renderer is Three.js r160 under the included MIT license.

## Scope

This is a game environment prototype. East Dewey has the most detail. Buildings outside downtown use simplified extrusions and estimated heights. Ground is flat. Storefronts, vegetation, vehicles, materials, sky and signs are artistic approximations. Shops may be fictional. Collision covers major downtown blocks and parked cars only. No interiors, traffic simulation or surveyed elevations.

## Geographic database

The five map scripts contain the adapted database under the [Open Database License 1.0](https://opendatacommons.org/licenses/odbl/1-0/). Coordinates are local meters centered near Main and Dewey at 35.9985777, -96.1142553 with a small rotation to align the street grid. Positive X follows Dewey east and positive Z runs south. The area spans roughly 9.8 km on each side, independent of municipal boundaries.

- [© OpenStreetMap contributors](https://www.openstreetmap.org/copyright), [Oklahoma extract via Geofabrik](https://download.geofabrik.de/north-america/us/oklahoma.html). Selected road centerlines, water and buildings. Road widths are visual estimates.
- [Microsoft US Building Footprints](https://github.com/microsoft/USBuildingFootprints), Oklahoma. Non-intersecting polygons supplement OSM. Simplification and rounding can affect outlines.
- map0 through map2 contain 11,128 building records as name and polygon. map3 contains 3,251 road records as name, width and line. map4 contains water outlines. Detailed blocks replace selected polygons in world.js.
- [National Register documentation for the Berryhill Building](https://npgallery.nps.gov/GetAsset/086a6717-dd6c-4e82-a083-479a2afab094) informed the five bays, floor count and dimensions. The model simplifies the upper-floor plan.
