# Cars

[Vehicles.blend](../models/Vehicles.blend) has a sedan and a crossover. Each model has an editable exterior, a distance collection, a cabin and a locked CC0 wireframe lined up in metres. Toggle the collection visibility in Blender’s Outliner to compare the contours. The six inspection cameras include the roof and underside. The Text Editor contains `trim.svg` for the lamp optics and fictional MATH 135 and STAT 230 plates, plus `fascia.svg` for the dashboard.

## Sources and decisions

- [Tevy Family Sedan v1](https://tevy.dev/models/family-sedan) and [Mid-Size SUV v1](https://tevy.dev/models/suv) supply the base shapes and texture maps under CC0. The full-size and reduced source models established axle positions, wheel profiles and body dimensions. The full-detail SUV also shows the missing bonnet breaks, door pulls and rear hatch contour. Both in-game vehicles are generic designs.
- [Ontario front bumper photograph](https://i.epochtimes.com/assets/uploads/2019/04/shutterstock_1357528013.jpg) and [a sedan on a Toronto street](https://images.turo.com/media/vehicle/images/9_dZg1XGSR27GTI8f9oK0w.jpg) informed the proportions, placement and contrast of the plates. The [crossover front detail](https://www.lombardihonda.com/storage/app/media/uploaded-files/HONDA-CR-V-2024-BLEU-1.png) and [projector close-up](https://www.hondaofnewrochelle.com/static/brand-honda/vehicle/2024/Honda/CR-V/MRP/09.jpg) informed the thin light guide, inset reflectors and amber corners. No photographic textures from these references are shipped.
- The original side glass on the sedan had a second surface behind it. Hardware, headrests and interior trim broke through the glazing, and some panel seams folded back onto themselves. The new shells retain one exterior glass surface, refitted A-pillars, revised seals, tire shoulders and a separate exterior light treatment. The underlying AO, sedan body finish and tire normal map remain. Each vehicle uses an additional 512 × 512 mipmapped KTX2 atlas.
- The first two glTF scenes, `exterior` and `distance`, contain matching sets of nine exterior materials. They share image storage and wheel pivots. The four wheels reuse one mesh per level. Parking batches merge the four copies with the same material across their transforms. The windshield, seals, body and all four wheels change detail as a unit. Occupied bays are omitted in the camera and directional light lists.

## Driver fit

The [Honda owner’s guide cabin view](https://techinfo.honda.com/rjanisis/pubs/om/ah/a3a02424iom/enu/images/data/slider/yoko_in.jpg), [crossover photograph](https://platform.cstatic-images.com/xlarge/in/v2/stock_photos/67399961-8f74-4d54-8b21-174db6b77332/8ae92ede-400a-4b30-adfc-301053d49a73.png) and [sedan photograph](https://platform.cstatic-images.com/in/v2/stock_photos/e82774af-2ac9-42a4-be6f-2e5c160872d1/9b5a5cdb-c083-48c6-b32d-252eea8b3e54.png) informed the slim air registers, three-spoke wheel, climate controls, mirror and gear selector. The seats, bolsters and steering grip were refitted from the Tevy full-detail assets. The dials and small navigation display are original illustrations and remain static.

Only nearby moving vehicles display the third scene, `cabin`, behind single-pass tinted glass. It adds three materials and one 512 × 256 mipmapped KTX2 image per model. Far and parked shells keep opaque glass. Each car shares geometry with other cars of its type and has its own steering pivot, paint and lamp settings.

[car-layout.js](../src/car-layout.js) gives the contact points in glTF metres, facing +Z with the driver on +X. The character root uses the cushion point in the local frame of `car.cabin`. The steering rim has a 175 mm grip radius and a 17 mm cross section radius. The visible steering arc keeps both hands on the rim. The four characters were checked in Blender against both packed shells, at centre steering and with the wheel turned.

## Offline checks

| Packed model | Near triangles before | Near now | Distance before | Distance now |
| --- | ---: | ---: | ---: | ---: |
| Sedan | 60,300 | 17,855 | 7,164 | 3,847 |
| Crossover | 10,902 | 9,354 | 1,923 | 2,892 |

The old distance counts came from running the previous part-by-part simplification on the two original GLBs. The new distance shell spends additional triangles around the crossover roof, pillars and tires. One near pair uses 27,209 triangles and one distance pair uses 6,739. These counts include every wheel. The visible cabin adds 4,376 triangles in the sedan and 4,148 in the crossover. The two GLBs total 1,100,464 bytes including interiors and both detail levels. Totals exclude occupants, the light-only shadow proxy and repeated parking instances.

`node --test test/car-model.test.js test/car-batches.test.js` decodes both final GLBs and checks for coincident faces, zero-area triangles, winding against authored normals, level selection, light state, wheel travel and the parking handoff. The visual review used separate Blender renders of each collection and a 30-direction offline surface inspection. Device-specific aliasing and frame times have not been measured.

## Lot B and driving

[University of Waterloo visitor parking](https://uwaterloo.ca/sustainable-transportation/visitors) identifies the marked bays at Engineering 6 as Lot B. The [City of Waterloo spring 2024 orthophoto](https://maps.waterloo.ca/arcgis/rest/services/Public/Public_Imagery_Current/MapServer/44) and [overhead view](https://www.google.com/maps/@43.4731,-80.53825,160m/data=!3m1!1e3) show the two interior spines, the east return, the south bank, the service-road entrance and the crosswalk. The two islands have different end stations. The north-west corner has a pair of accessible bays beside the striped aisle. The electrical markings and bollard locations come from the parking-side elevation. The exact parked cars, paint finishes and occupancy are illustrative. The lighting and parking-space geometry are hand-fitted to the scene.

The four tyre contacts determine pitch and roll. Steering advances the rear axle and then transforms the vehicle centre around it. The simulation uses a speed-dependent steering limit and brakes through zero before reversing. Parked bodies, window glass, shadow silhouettes, contact shading and collision volumes all move with their car. Only an occupied car renders its full dashboard and seating.

The offline check in `test/driving.test.js` loads the game world and both car files. It attempts entry and exit at each outdoor bay and checks that there is room to pull away. When bay transforms change, run `node scripts/parking-bays.mjs` to refresh the compact list of centres.
