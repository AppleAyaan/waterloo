# PAC strength equipment

[Blender study](../models/PAC-Strength.blend) · [Packed fittings](../public/art/PAC-Strength.glb)

## What the references show

The [PAC Fitness Centre](https://athletics.uwaterloo.ca/sports/2021/9/8/pac-fitness-centre.aspx) opened in 2021. Waterloo’s [equipment announcement](https://athletics.uwaterloo.ca/news/2021/7/19/warrior-recreation-brand-new-fitness-equipment-ready-for-use-within-athletics-facilities.aspx) names Matrix as supplier for both PAC and CIF. Its counts cover both gyms and its lead image depicts CIF. For PAC specifically, [Imprint’s floor guide](https://uwimprint.ca/getting-active-in-waterloo-community-resources-to-get-moving/) places the platforms downstairs and additional weights upstairs.

- The [walk through the strength room at 21 seconds](https://www.youtube.com/watch?v=AQD267NsRdY&t=21s) shows the crossovers on the open floor. The [side view at 24 seconds](https://www.youtube.com/watch?v=AQD267NsRdY&t=24s) shows curved gold plate trees, black front columns, black rubber flanks, a pale wood centre, short bevel, inset benches and a Warriors mark. The catches carry Hammer Strength lettering in this shot.
- The [Faculty of Mathematics tour](https://www.youtube.com/watch?v=JWuwKJICQkI&t=34s) ties the silver and gold equipment to the PAC entrance and mezzanine. The [side view of a pulldown](https://www.youtube.com/watch?v=z2jzX_9r9lg&t=244s) shows two cables and a knee bolster. The [view up to the pull-up grips](https://www.youtube.com/watch?v=z2jzX_9r9lg&t=262s) shows the opposing towers, Matrix lettering, silver pulleys and orange pins.
- The [Warrior Zone cutaway](https://www.youtube.com/watch?v=z2jzX_9r9lg&t=239s) shows paired round weights with gold numerals and two-tier silver cradles. The [upper gallery](https://www.youtube.com/watch?v=jsWxXSr0IV0&t=364s) shows another dumbbell run against yellow masonry. The turf lane belongs to the separate Warrior Zone.
- The [HD Elite half rack](https://www.lifefitness.com/en-us/catalog/strength-training/racks-rigs-platforms/hd-elite-half-rack) gives the platform and bench options. The [Matrix Aura plan](https://images.jhtassets.com/522ef4b58d7f780634bcd062ab46486c6a6e0047/original/named/Multi-Station%20Configurator.pdf#page=2) shows four cable stations per column. Compare the [eight-stack dimensions](https://images.jhtassets.com/86b691447c7dafcc52033c37a38248c9bbf983db/original/named/Aura8StackMultiStation%2B387%2Beng%2Bus%2BProductSellSheet.pdf), [chest press](https://images.jhtassets.com/88962fa593abeb55c2e2724233b1c7ee50044945/original/named/AuraChestPress%2B401%2Bita%2Bit%2BFoglioillustrativodelprodotto.pdf) and [leg extension](https://images.jhtassets.com/bf07db03b707c12cc0a048076a5464548b22c586/).

The plate loads, weight ranges, exact models of the freestanding machines, deck length, seat settings and count of stations are estimates. The crest, typography, exercise cards, wood grain and scuffs were drawn for the game. The side supports read Warriors in this interpretation.

## Placement

Metres in game axes, with +Y up and +Z toward the aisle. Coordinates in the table are local x, y, z. All names are direct mesh children. For instancing, multiply the placement matrix by the mesh’s world matrix to preserve position quantization. The Blender file opens in an example arrangement. Collection 03 uses linked copies to demonstrate the crossover. Toggle collection 00 for dimension guides in front, left and top orthographic views.

| Mesh | Contact and placement |
| --- | --- |
| WarriorRack | 2.44 m across, 2.91 m deep, 2.44 m tall. The deck is 0.076 m above the floor. |
| WarriorBar or WarriorLoaded | Two alternatives pivot about the centre of a 2.20 m shaft along X. The resting centre is (0, 1.385, −0.516). |
| FlatBench or InclineBench | Set on the floor or at (0, 0.076, −0.135) on a platform. Seat (0, 0.46, 0.147), head toward −Z. The raised pad angles up 38° behind z 0.107. |
| DumbbellsLight and DumbbellsHeavy | Each stand is 2.444 × 0.748 m. Pairs progress from 5 to 50 and 55 to 100 lb. One 95 lb slot is vacant. |
| HandWeight | A single 30 lb weight centred on the grip along X. |
| PullBridge | Neutral grips (±0.215, 2.26, 0.105). Wide grips (±0.438, 2.26, 0.168). |
| CableTower | Handle (0, 1.245, 0.631). |
| LatPulldown | Seat (0, 0.47, 0.486) facing −Z. Hands (±0.402, 1.77, 0.269). |
| LowRow | Seat (0, 0.444, 0.571) facing −Z. Hands (±0.108, 0.723, −0.092). |
| TricepPress | Stand at (0, 0, 0.12) facing +Z. Hands (±0.122, 1.535, 0.303). |
| ChestPress | Seat (0.218, 0.462, 0.041) facing +Z. Grips are 0.345 m either side of the seat centre at y 0.977, z 0.211. |
| LegExtension | Seat (0.164, 0.518, −0.077) facing +Z. Roller (0.164, 0.208, 0.355). |

With the PullBridge at the origin, use both signs of s in this layout. The full assembly measures approximately 5.59 × 3.54 m with a maximum height of 2.513 m.

| Mesh | X | Z | Yaw |
| --- | ---: | ---: | ---: |
| CableTower | 1.80s | 0 | −sπ/2 |
| LatPulldown | 1.80s | 1.00 | 0 |
| LowRow | 1.80s | −1.00 | π |
| TricepPress | 2.43s | 0 | sπ/2 |

The packed library has 15 meshes, each a single primitive, with 16,588 triangles across the unique parts. A shared material uses one 512-pixel colour map and one 128-pixel roughness and metalness map. Both are embedded KTX2 textures. The seating and handle coordinates describe animation targets. Individual internal pulleys, selectors and cams are static.
