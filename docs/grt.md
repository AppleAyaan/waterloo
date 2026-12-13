# Ring Road shuttle

[GRT-LFS.blend](../models/GRT-LFS.blend) is the editable Nova LFS hybrid. The [game asset](../public/art/GRT-LFS.glb) contains one set of bodywork, two fleet numbers and a separate distant shell. All surface graphics were drawn for the model. Photos and video frames are reference material only.

## References and limits

* The [Nova Bus HEV sheet, page 2](https://us.novabus.com/wp-content/uploads/sites/2/2017/09/LFS_HEV_brochure_march2021_EN_US.pdf#page=2) sets the 12.19 × 2.59 m envelope, 3.33 m height, 244 in wheelbase and nominal 47 in wide doors. The mirrors and folded bike carrier project outside that envelope. The steering and drive axle centres sit at +3.4826 and −2.715 m in the local forward direction.
* [GRT's fleet photo](https://x.com/GRT_ROW/status/1629139839307370496) and [local footage](https://www.youtube.com/watch?v=h2F_-cP8yNo&t=11s) show the route display, hybrid pack, mirror arms, shoulder line, grille, marker lamps and rear cooling fins. The two buses carry numbers 22226 and 22210.
* [On board 22226](https://www.youtube.com/watch?v=6_QHrmWXEew&t=8s) shows the rear saloon, seat pairs and light strip. [Boarding and exiting](https://www.youtube.com/watch?v=wE_csKVV4K4&t=43s) informed the two door swings and fare reader. The exact arrangement of the 34 seats, the driver's controls and the door timings are estimates.
* [Route 30](https://www.grt.ca/media/rnyoapv3/ptt_rt_030_20260427-web.pdf) informs the destination and direction. The in-game loop serves Davis (1123), South Campus Hall (2515), Environment (2516), [Quantum Nano Centre (2530)](quad-ring.md), the University Club (2518) and Hallman (2519) on a compressed timetable. This release adds traffic and door operation. The passenger ride and fare controls remain specific to ION.

## Runtime checks

The curb side is −X and forward is +Z. Body centres are distinct from the flag points. The stop geometry in [traffic.js](../src/traffic.js) uses separate approach and departure lengths. At a stop the doors stay shut until the vehicle comes to rest and close before it can rejoin traffic. The front pair swings in and the rear pair swings out. Seating, wheels and leaves use instancing, with separate brake and steering state per vehicle.

| Visible model | Triangles | Mesh draws |
| --- | ---: | ---: |
| Close, excluding operator | 20,772 | 12 |
| Distant | 1,876 | 1 |

The phone switches to the close model at 36 m, the desktop at 58 m. Each retains the detailed shell for 5 m on the way out. The library is loaded once for both buses. Run `node --test test/bus-model.test.js test/traffic.test.js` for the model, door openings, stop cycles, customer clearance, warm start, traffic spacing and route tests.
