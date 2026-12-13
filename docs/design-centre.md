# Engineering 5

## MME teaching rooms

From the top of the first black stair flight, cross the glass landing and follow corridor 3809. One direction reaches the recessed pair into 3052. The other leads to the single doors of 3102 and 3101. Each of the larger rooms also has a pair of doors from 3812 on the E3 side. The gallery has three study tables at 3812A.

The [Facilities level 3 drawing](../references/facilities/E5/053E5_03FLR.pdf) places the five thresholds, partition pocket, piers, counter, storage rooms and three study tables. The long and short dimensions have separate scale factors registered against the existing Blender shell. The 3052 slab reaches past the old atrium railing. A new return closes that corner, keeping glass clear of the display wall.

The [MME teaching inventory](https://uwaterloo.ca/mechanical-mechatronics-engineering-information-technology/teaching-tools-and-facilities) lists 114 places in 3101, 118 in 3102 and 20 in 3052. The [MMEGA symposium report](https://uwaterloo.ca/mechanical-and-mechatronics-engineering-graduate-association/sites/default/files/uploads/files/2018_mmega_symposium_report_revised.pdf#page=6) identifies the venue and shows both rooms with the partition open. The front and reverse views informed the long dark boards, twin screens, exposed concrete beam, suspended monitors, grey teaching cabinet, coat hooks, pale tops on casters and black stacking chairs. The [EngCon programme](https://uwaterloo.ca/engineering-ideas-clinic/about/engcon-2017-schedule) and [RoboHub event listing](https://uwaterloo.ca/robohub/events/global-engagement-seminar-speaker-series) corroborate the teaching use. The game shows two separate classes with the partition closed.

The [shared equipment guide](https://uwaterloo.ca/mechanical-mechatronics-engineering-information-technology/engineering-building-5-e5-3101-3102-and-3052) and [3052 guide](https://uwaterloo.ca/mechanical-mechatronics-engineering-information-technology/engineering-5-e5-3052) support the camera, displays, lectern and hybrid setup. The position of the teaching wall and furniture in 3052 is an interpretation. The desk arrangement can change in all three rooms. The row positions, beam depth, materials, light output and small hardware are estimates. The [walk from E3](https://www.youtube.com/watch?v=UUZJFy3gET4&t=73s) shows the red corridor finish at 3812.

## West gallery and E3 overpass

The [level 3 plan](../references/facilities/E5/053E5_03FLR.pdf) labels the bridge 3818. Its two edges follow twelve unequal chords around the bend and four short straight bays at E5. The glass on the outside of the turn has longer panels. Corresponding points on the two edges line up at each post. The [E3 drawing](../references/facilities/E3/003E3_04FLR.pdf) fixes the tower end.

The [student walk into 3812](https://www.youtube.com/watch?v=UUZJFy3gET4&t=72s) shows both leaves open towards the bridge, a fixed central post, a wider sidelight beside the west windows and an uninterrupted clear panel above the doors. Each leaf opens independently. The footage continues past the window benches and red sofa. The positions of the individual bench ends, the cabinet and the seats on the continuous surfaces are estimates.

The [2018 laser profiles and exterior photographs](engineering-views.md) support the roof height of roughly 15.1 m above the campus datum. Comparing them with the measured turn still gives local horizontal differences of roughly one to two metres at the roofs. The span meets both existing building faces and follows the Facilities drawing at E5. The support centres under the straight and the last pier on the curve are estimates.

## Build and checks

The E5 Blender shell has separate collections for the 3101 and 3102 perimeter and the 3052 return. The packed shell goes through [the coplanar face cleanup](../scripts/clean-faces.py) before 16-bit position packing. Instanced room furnishings have their own storey and distance limits. The lecterns and desk runs use the same placements for the meshes and the collision edges. The 293 seat positions include twelve at the 3812A tables, 27 on the west benches and two on the sofa. All 99 selectable positions have a tested return to the floor.

Run `node --test test/design-teach.test.js test/engineering*.test.js test/campus-seat.test.js test/approach-surfaces.test.js` for passage, interaction and sightline checks. The tests use the packed model, sweep both directions through each opening, compare seat centres against the visible chair pans and check a line from each teaching seat and projector to its screen. A separate ray check in 3052 catches the former glazing behind the screen.
