# Cars

[Vehicles.blend](../models/Vehicles.blend) has a sedan and a crossover. Each model has an editable exterior, a distance collection and a locked CC0 wireframe lined up in metres. Toggle the collection visibility in Blender’s Outliner to compare the contours. The six inspection cameras include the roof and underside. The original artwork for the lamp optics and fictional MATH 135 and STAT 230 plates is embedded as `trim.svg` in the Text Editor.

## Sources and decisions

- [Tevy Family Sedan v1](https://tevy.dev/models/family-sedan) and [Mid-Size SUV v1](https://tevy.dev/models/suv) supply the base shapes and texture maps under CC0. The full-size and reduced source models established axle positions, wheel profiles and body dimensions. The full-detail SUV also shows the missing bonnet breaks, door pulls and rear hatch contour. Both in-game vehicles are generic designs.
- [Ontario front bumper photograph](https://i.epochtimes.com/assets/uploads/2019/04/shutterstock_1357528013.jpg) and [a sedan on a Toronto street](https://images.turo.com/media/vehicle/images/9_dZg1XGSR27GTI8f9oK0w.jpg) informed the proportions, placement and contrast of the plates. The [crossover front detail](https://www.lombardihonda.com/storage/app/media/uploaded-files/HONDA-CR-V-2024-BLEU-1.png) and [projector close-up](https://www.hondaofnewrochelle.com/static/brand-honda/vehicle/2024/Honda/CR-V/MRP/09.jpg) informed the thin light guide, inset reflectors and amber corners. No photographic textures from these references are shipped.
- The original side glass on the sedan had a second surface behind it. Hardware, headrests and interior trim broke through the glazing, and some panel seams folded back onto themselves. The new shells retain one exterior glass surface, refitted A-pillars, revised seals, tire shoulders and a separate exterior light treatment. The underlying AO, sedan body finish and tire normal map remain. Each vehicle uses an additional 512 × 512 mipmapped KTX2 atlas.
- The two glTF scenes, `exterior` and `distance`, contain matching sets of nine exterior materials. They share image storage and wheel pivots. The four wheels reuse one mesh per level. Parking batches merge the four copies with the same material across their transforms. The windshield, seals, body and all four wheels change detail as a unit. Occupied bays are omitted in the camera and directional light lists.

## Offline checks

| Packed model | Near triangles before | Near now | Distance before | Distance now |
| --- | ---: | ---: | ---: | ---: |
| Sedan | 60,300 | 17,835 | 7,164 | 3,827 |
| Crossover | 10,902 | 9,354 | 1,923 | 2,892 |

The old distance counts came from running the previous part-by-part simplification on the two original GLBs. The new distance shell spends additional triangles around the crossover roof, pillars and tires. One near pair uses 27,189 triangles and one distance pair uses 6,719. These counts include every wheel. They exclude any dynamic cabin, the light-only shadow proxy and repeated parking instances.

`node --test test/car-model.test.js test/car-batches.test.js` decodes both final GLBs and checks for coincident faces, zero-area triangles, winding against authored normals, level selection, light state, wheel travel and the parking handoff. The visual review used separate Blender renders of each collection and a 30-direction offline surface inspection. Device-specific aliasing and frame times have not been measured.
