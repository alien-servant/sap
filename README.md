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


## [Downtown walk](https://alien-servant.github.io/sap/downtown/)

![Street-level view along Dewey](downtown/preview.jpg)

This separately loaded scene uses a compact, approximate street grid and an 80-second camera tour. Open Places for six viewpoints and a link back to the city map. Walk using the touch stick or WASD. Drag to rotate through 360°. Press H to hide controls.

The storefronts and tree are generated artwork. Shop placements, landmark geometry, scale and spacing are artistic estimates. Location references include [Sapulpa Historical Museum](https://www.sapulpahistory.org/historical-museum.html), [Waite Phillips Station](https://www.greencountryok.com/listing/waite-phillips-filling-station-museum/364/), [Creek County](https://www.creekcountyonline.com/contact-info) and [Sapulpa Main Street](https://www.sapulpamainstreet.com/). The sky, asphalt, concrete and brick textures are compressed versions of Poly Haven CC0 assets [Qwantani Sunset](https://polyhaven.com/a/qwantani_sunset_puresky), [Asphalt 02](https://polyhaven.com/a/asphalt_02), [Concrete Floor 02](https://polyhaven.com/a/concrete_floor_02) and [Red Brick](https://polyhaven.com/a/red_brick).


## Vehicles on East Dewey

Use Places in Downtown or the location selector in the main scene to walk around three parked vehicles. The cars are visual models with closed doors and fixed wheels. They are separate from the simplified background sedans. The three downloads total about 3 MB and start independently of the streets.

- [Ferrari F40](https://alien-servant.github.io/sap/downtown/#f40) · [Ferrari f40](https://skfb.ly/oRnMV) by Black Snow
- [McLaren GT](https://alien-servant.github.io/sap/downtown/#gt-2020) · [2020 McLaren GT](https://skfb.ly/psILo) by Ddiaz Design
- [Lamborghini Urus](https://alien-servant.github.io/sap/downtown/#urus-2019) · [2019 Lamborghini Urus](https://skfb.ly/pqVNU) by Ddiaz Design

All three models are licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), via [supercar3d's modified GLBs](https://github.com/supercar3d/supercar_3D_asssets/tree/main/basic). Further changes include scaling, combining meshes, simplifying geometry, compressing textures, adjusting paint and glass, and Meshopt compression. These are artistic models without manufacturer endorsement.

The bundled loader uses [Three.js GLTFLoader r160](THREE-LICENSE.txt) and [Meshoptimizer](cars/MESHOPT-LICENSE.md).

## Historic facades

[Berryhill](https://alien-servant.github.io/sap/downtown/#berryhill) · [King and Bell](https://alien-servant.github.io/sap/downtown/#bell) · [Courthouse](https://alien-servant.github.io/sap/downtown/#court)

Photographs are resized, projected onto 3D walls with perspective correction and tinted for the scene. Some wires, plants and street furniture are part of the photographs. The adaptations of each photograph retain the license listed for it. The photos represent different years. The building depths, spacing, facade relief and fountain are estimates.

- [BerryhillBuildingSapulpaOk.JPG](https://commons.wikimedia.org/wiki/File:BerryhillBuildingSapulpaOk.JPG) by Melodibit via Wikimedia Commons. Image and adapted Berryhill facade under [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/).
- [Bell and King buildings](https://commons.wikimedia.org/wiki/File:Bell_and_King_buildings_Sapulpa_OK_2026-09-15_14-51-48.jpg) by G. Edward Johnson via Wikimedia Commons, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
- [Creek County Courthouse and fountain](https://commons.wikimedia.org/wiki/File:Creek_County_Courthouse_and_fountain_Sapulpa_OK_2026-09-15_10-16-33.jpg) by G. Edward Johnson via Wikimedia Commons, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
