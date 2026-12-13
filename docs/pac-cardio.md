# PAC cardio equipment

[Blender study](../models/PAC-Cardio.blend) · [Packed fittings](../public/art/PAC-Cardio.glb)

## Evidence

The [PAC Fitness Centre photograph](https://athletics.uwaterloo.ca/sports/2021/9/8/pac-fitness-centre.aspx) shows the powered treadmills facing the exterior windows. A second row includes slide-seat rowers and two standing ski machines. Across the skylight aisle, cyan edging, a round rear housing and a high arched mast distinguish one elliptical from the next group of silver suspension frames.

- In the [Faculty of Mathematics tour at 36 seconds](https://www.youtube.com/watch?v=JWuwKJICQkI&t=36s), three fan bikes face across the atrium. Across the aisle the black and gold frames have a saddle and separate pedals on an arc. Beside them the nonmotorized runners have a continuous inclined belt and tall side rails.
- The [stair landing view at 20 seconds](https://www.youtube.com/watch?v=AQD267NsRdY&t=20s) shows the three tall stair machines with both upper and lower handrails. The [reverse view across the mezzanine](https://www.youtube.com/watch?v=jsWxXSr0IV0&t=364s) locates the elliptical consoles and the separate dumbbell area.
- Waterloo’s [2021 equipment notice](https://athletics.uwaterloo.ca/news/2021/7/19/warrior-recreation-brand-new-fitness-equipment-ready-for-use-within-athletics-facilities.aspx) covers PAC and CIF together. The [student guide](https://uwimprint.ca/getting-active-in-waterloo-community-resources-to-get-moving/) describes the cardio and weights upstairs at PAC.

The [Matrix Endurance Touch sheet](https://images.jhtassets.com/897abeb6caa285a15b74240ea5afdc610503c9c3/original/named/EnduranceTreadmill%2BTouch%2B75530%2B75537%2Beng%2Bus%2BProductSellSheet.pdf) gives the 230 mm step and 560 × 1,520 mm belt. The [Matrix guide](https://images.jhtassets.com/e52089d09076a4c83abad33da2d326bcd21c3fbb/original/named/cardio-brochure.pdf#page=20) supplies the Ascent Trainer suspension on PDF page 20, the Endurance ClimbMill dimensions on pages 26–27 and S-Drive and S-Force profiles and dimensions on pages 40–43. The [2021 EFX 885 sheet](https://static.precor.com/precor-at-home/legacy/SS_EFX_885_NA_8.5x11_061021.pdf) matches the cyan-edged foot plates and rear drive. Compare the [RowErg](https://www.concept2.com/ergs/rowerg), [SkiErg](https://www.concept2.com/ergs/skierg) and [floor stand](https://www.concept2.com/product/295) for the fan enclosures, monitor arms and feet. [AirDyne dimensions](https://orders.schwinnfitness.com/schwinn-airdynes) inform the fan bike scale.

Machine variants are visual matches. Exact serial models, pedal phase, handle positions and upholstery are estimates. The game uses original illustrations for the consoles, tread, grille and markings. The harnesses hang from the return rails to leave the rear of the runner accessible.

## Placement and animation targets

All measurements are metres in local game axes, with +Y up. The exerciser faces −Z. Place each origin at floor level with +Z toward the boarding aisle. Sizes are nominal width × depth × height. Paired contacts list the left side first.

| Mesh | Size | Seat, deck or foot contacts (x, y, z) | Grips (x, y, z) |
| --- | --- | --- | --- |
| Treadmill | 0.87 × 2.13 × 1.63 | Run at (0, 0.23, 0.197) | Rails (±0.359, 1.065, −0.22) |
| RowErg | 0.61 × 2.44 × 1.12 | Seat (0, 0.36, 0.252), feet (±0.121, 0.214, −0.188) | (±0.164, 0.593, −0.303) |
| SkiErg | 0.60 × 1.27 × 2.16 | Stand at (0, 0.0315, 0.247) | (±0.125, 1.097, −0.333) |
| Elliptical | 0.71 × 2.03 × 1.83 | (−0.127, 0.207, 0.188), (0.127, 0.332, −0.09) | (−0.281, 1.49, −0.298), (0.281, 1.49, −0.42) |
| AscentTrainer | 0.74 × 1.78 × 1.81 | (−0.119, 0.355, 0.143), (0.119, 0.241, 0.476) | (−0.279, 1.49, −0.067), (0.279, 1.49, −0.357) |
| AirBike | 0.68 × 1.36 × 1.33 | Saddle (0, 0.884, 0.269), feet (−0.185, 0.438, 0.094), (0.185, 0.196, 0.342) | (−0.183, 1.214, −0.413), (0.183, 1.214, −0.253) |
| ClimbMill | 1.024 × 1.612 × 2.18 | First tread (0, 0.356, 0.5). Four steps, each rising 0.203 and moving −0.254 along Z. | (±0.36, 1.146, 0.002) |
| SDrive | 0.883 × 1.95 × 1.50 | Run at (0, 0.2706, 0.04) on a 7° incline | (±0.236, 1.179, −0.694) |
| SForce | 0.69 × 1.82 × 1.66 | Saddle (0, 1.066, 0.329), feet (−0.148, 0.48, −0.295), (0.148, 0.321, 0.07) | (±0.29, 1.52, −0.679) |

The powered treadmill runs from z −0.480 to +1.040. The touchscreen is 0.363 × 0.218, centred at (0, 1.456, −0.691). A live overlay can sit 1.6 mm along its normal (0, 0.325568, 0.945519), rotated −19° around X. The start and stop keys sit just below at x ±0.061, y 1.181, z −0.405. The S-Drive belt is 0.51 × 1.52. Its surface height is 0.2706 − (z − 0.04) × tan(7°).

The packed set contains 14,776 triangles across nine single-primitive meshes and one shared PBR material. Two embedded KTX2 maps hold 512-pixel colour and 128-pixel roughness and metalness. Each direct child retains its own position dequantization matrix. To instance a machine, multiply the placement by the mesh’s world matrix. Belts, displays and cranks in the library are static. The Blender scene arranges the objects for inspection. Enable collection 00 to see the treadmill dimension drawings in front, left or top orthographic view.
