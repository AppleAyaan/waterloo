# Cars

[Vehicles.blend](../models/Vehicles.blend) contains the sedan and crossover in metres. Each has separate exterior, distance and cabin collections. The distance collections start hidden. Rotate the driver hinge around its local Z axis to inspect the aperture. Its children include the mirror, glazing, exterior pressing and inner door card. The Text Editor holds the two original illustrations for the instrument panel and the light lenses, including fictional Ontario plates.

## Bodywork

The [Civic specifications](https://www.honda.ca/-/media/Brands/Honda/Models/CIVIC-SEDAN/2023/PDF/2023-Honda-Civic-Sedan-Specifications-EN.pdf?rev=57f4452fe15c4a36b719d6959834886b#page=3) and [CR-V specifications](https://www.honda.ca/-/media/Brands/Honda/Models/CR-V/2023/PDF-Files/2023-Honda-CR-V-Specifications---EN_v2.pdf?rev=7142bf687124498db57625f525c64bdd#page=4) provide the body lengths, axle spacing and tyre sizes. The sedan has a 2.735 m wheelbase, and the crossover has a 2.700 m wheelbase. The game scales each complete model to the length assigned to its parking space or traffic lane.

The [sedan side view](https://www.autotrader.ca/editorial/20210616/2022-honda-civic-first-drive-review) and [rear three-quarter and front views](https://www.kbb.com/honda/civic/2023/touring-sedan-4d/) informed the rising beltline, swept rear glass, nose, tail pockets and arch openings. The [crossover front](https://www.lombardihonda.com/storage/app/media/uploaded-files/HONDA-CR-V-2024-BLEU-1.png), [projector detail](https://www.hondaofnewrochelle.com/static/brand-honda/vehicle/2024/Honda/CR-V/MRP/09.jpg) and [rear view](https://www.autofun.co.id/berita/all-new-honda-crv-2023-sudah-terlihat-di-indonesia-ada-varian-hybrid-juga-70933) informed the set-back grille, narrow lenses and light guides up the hatch pillars. The badges and details are original. Photographs are visual references only.

Eight exterior finishes cover paint, trim, glass, alloy, tyres, front optics, brake lights and reverse lights. The two levels share the tyre normal map and a 1024 × 1024 mipmapped KTX2 texture for the plates, grille, reflectors, mirror inserts and lamps. The four wheels share a mesh at each level. The parking batches combine pieces by material. The entire shell changes detail at once.

## Driver fit

The [Tevy Family Sedan](https://tevy.dev/models/family-sedan) and [Mid-Size SUV](https://tevy.dev/models/suv) CC0 assets supply the tyre normal maps and parts of the refitted seats, console and steering assembly.

The [Honda owner’s guide cabin view](https://techinfo.honda.com/rjanisis/pubs/om/ah/a3a02424iom/enu/images/data/slider/yoko_in.jpg), [crossover photograph](https://platform.cstatic-images.com/xlarge/in/v2/stock_photos/67399961-8f74-4d54-8b21-174db6b77332/8ae92ede-400a-4b30-adfc-301053d49a73.png) and [sedan photograph](https://platform.cstatic-images.com/in/v2/stock_photos/e82774af-2ac9-42a4-be6f-2e5c160872d1/9b5a5cdb-c083-48c6-b32d-252eea8b3e54.png) informed the slim air registers, three-spoke wheel, climate controls, mirror and gear selector. The seats, bolsters and steering grip were refitted from the Tevy full-detail assets. The dials and small navigation display are original illustrations and remain static.

Only nearby moving vehicles display the third scene, `cabin`, behind single-pass tinted glass. It adds three materials and one 512 × 256 mipmapped KTX2 image per model. Far and parked shells keep opaque glass. Each car shares geometry with other cars of its type and has its own steering pivot, paint and lamp settings.

[car-layout.js](../src/car-layout.js) gives the contact points in glTF metres, facing +Z with the driver on +X. The character root uses the cushion point in the local frame of `car.cabin`. The steering rim has a 175 mm grip radius and a 17 mm cross section radius. The visible steering arc keeps both hands on the rim.

The glTF driver hinge carries its own rear edge, belt height and handle coordinates. Both the outside skin and the inner liner start in that local frame. The game attaches the liner to the moving leaf when a vehicle becomes active. This preserves shared mesh buffers while each driver turns the steering wheel and moves the door independently.

## Geometry and checks

| Model | Previous exterior | New exterior | Previous distance | New distance | Cabin |
| --- | ---: | ---: | ---: | ---: | ---: |
| Sedan | 17,855 | 10,610 | 3,847 | 2,418 | 4,324 |
| Crossover | 9,354 | 9,416 | 2,892 | 2,462 | 4,348 |

Triangle counts include all four wheels. The two exterior models together use 20,026 triangles nearby and 4,880 at distance. Both glTF files total 729,056 bytes, including cabins and textures. The totals exclude characters, shadows and repeated parking instances.

`node --test test/car-model.test.js test/car-entry.test.js test/car-batches.test.js` checks the packed triangles, normals, light states, wheel travel, steering contacts, door swing, hand target and parking visibility. The visual review included Blender renders and in-game views of both cars with the driver seated and the door open.

## Lot B and driving

[University of Waterloo visitor parking](https://uwaterloo.ca/sustainable-transportation/visitors) identifies the marked bays at Engineering 6 as Lot B. The [City of Waterloo spring 2024 orthophoto](https://maps.waterloo.ca/arcgis/rest/services/Public/Public_Imagery_Current/MapServer/44) and [overhead view](https://www.google.com/maps/@43.4731,-80.53825,160m/data=!3m1!1e3) show the two interior spines, the east return, the south bank, the service-road entrance and the crosswalk. The two islands have different end stations. The north-west corner has a pair of accessible bays beside the striped aisle. The electrical markings and bollard locations come from the parking-side elevation. The exact parked cars, paint finishes and occupancy are illustrative. The lighting and parking-space geometry are hand-fitted to the scene.

The four tyre contacts determine pitch and roll. Steering advances the rear axle and then transforms the vehicle centre around it. The simulation uses a speed-dependent steering limit and brakes through zero before reversing. Parked bodies, window glass, shadow silhouettes, contact shading and collision volumes all move with their car. Only an occupied car renders its full dashboard and seating.

The offline check in `test/driving.test.js` loads the game world and both car files. It attempts entry and exit at each outdoor bay and checks that there is room to pull away. When bay transforms change, run `node scripts/parking-bays.mjs` to refresh the compact list of centres.
