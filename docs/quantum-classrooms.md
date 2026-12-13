# Quantum Nano Centre teaching wing

The [first-floor plan](../references/facilities/QNC/050QNC_01FLR.pdf) and [second-floor plan](../references/facilities/QNC/050QNC_02FLR.pdf) set the openings, wall returns and the curved desks. The [conference map](https://uwaterloo.ca/astrophysics-centre/sites/default/files/uploads/documents/qnc_floor_plan_0.pdf) corroborates the atrium entrances. See also the [campus room inventory](https://wolczuk.com/room-capacities.pdf) for the different types of furniture. The models use metres on the campus survey grid.

| Room | Places | Approach | Aisle seats with standing room |
| --- | ---: | --- | ---: |
| 1501 | 40 modelled | Single door by the atrium stair, faces south | 20 |
| 1502 | 123 | Two leaves from 1843, board at the front | 24 |
| 1506 | 48 | South door from 1853, faces east | 32 |
| 1507 | 48 | South door from 1853, faces west | 32 |
| 2501 | 42 | Rear door from the upper atrium, faces south | 28 |
| 2502 | 123 | Two leaves from the upper atrium | 24 |

The upper theatre centreline sits 3.347 m west of the lower one. Corridor 2856 passes behind the offices along the east wall and connects to 2853. Both theatres have straight outer aisles and six curving paired banks. Each has a shorter, asymmetric front row. The pan and floor of each chair use the same row elevation. The walkable slope interpolates through the risers.

The shared AV room lies between 1506 and 1507. Each teaching wall has a small storage door beside the board and a separate door to the equipment room. The projecting columns reduce the south aisle to about 70 cm at its narrowest points. The [GEOG 481 course outline](https://uwaterloo.ca/geography-environmental-management/sites/default/files/uploads/documents/geog_481_plan_481_outline_winter_2023.pdf) independently confirms teaching in 1506.

The [WIN directions](https://uwaterloo.ca/institute-nanotechnology/contact-us) place 1501 beside the stairs. The [QIC 710 lecture schedule](https://www.math.uwaterloo.ca/~jyard/qic710/F17/Qic710Lec4-2017.pdf#page=2) and a [WIN seminar notice](https://uwaterloo.ca/institute-nanotechnology/sites/default/files/uploads/documents/doug_dykaar-industry_seminar_notice.pdf) confirm teaching and seminar use. The plans show a wide, flat space with two small storage areas at the east end. Its five rows of wheeled two-person desks, south teaching wall and forty seats are estimates. No capacity for 1501 appears in the cited campus inventory.

The Facilities sheets do not specify permanent table arrangements in the four flat classrooms. Rooms 1506, 1507 and 2501 have two movable banks at the published capacities. Equipment positions, colours, acoustic treatments, the exact heights of the risers, the luminaires and door joinery are estimates. The [campus classroom standards](https://uwaterloo.ca/teaching-learning-spaces/university-waterloo-classroom-standards) inform the fittings. Closed equipment and office leaves have reveals and levers but no interior interaction.

## Checks

Run `node --test test/quantum*.test.js test/science-entrances.test.js test/science-windows.test.js test/render-budget.test.js`. Tests walk the eight teaching entrances, return to the atrium, traverse the south and east passages and exercise the 160 sit and stand positions. They cast rays to all 424 chair pans and from seated eye height to the middle of the teaching walls.

Near each room only furniture visible from that storey and approach is admitted. The checks keep both sides of the doors populated. At the centre of each classroom, the other rooms’ furniture groups remain hidden. The chair checks also verify that the backrest is behind the student in both the full and distant meshes.

## South teaching laboratories

The second-floor drawing shows three doors set back between columns on the north side of 2853. The doors between 2506, 2507 and 2509 make a second route across the rooms. On the opposite side of the hall, the doors at the backs of 2614, 2613 and 2612 meet beside the south windows. Enter 2611 beside the lifts. The first-floor return from the B2 lobby now reaches the vending alcove in 1868 and the length of 1866.

| Rooms | Evidence and interpretation |
| --- | --- |
| 2506, 2507 | [NE 455C](https://uwaterloo.ca/nanotechnology-engineering/sites/default/files/uploads/documents/ne-455c.pdf#page=1) lists both rooms and 2614. The western room has two teaching tables, side cupboards and space at the front. |
| 2509 | The second-floor plan labels the room, the alcove and both door swings. The computer tables are an estimate. I could not verify the current course assignment. |
| 2611 | The [NE 454A outline](https://uwaterloo.ca/nanotechnology-engineering/sites/default/files/uploads/documents/ne-454a.pdf#page=2) identifies this room. The computer stations are arranged in two parallel rows. |
| 2612, 2613, 2614 | [NE 330L](https://uwaterloo.ca/nanotechnology-engineering/sites/default/files/uploads/documents/ne-330l.pdf#page=1) lists all three. Each room has its own long centre table with a clear aisle on either side. |

The [Nanotechnology Engineering gallery](https://uwaterloo.ca/nanotechnology-engineering/labs) shows the white cabinets and pulls, black worktops, equipment shelves, rail lighting, steel stools, wheeled chairs and the narrow windows with roller blinds. The photographs do not identify every room. Worktop dimensions, equipment distribution, blind heights and the 74 seating positions are estimates. The [main-floor facility listing](https://uwaterloo.ca/quantum-nano-fabrication-and-characterization-facility/access-fees) and [WIN facilities list](https://uwaterloo.ca/institute-nanotechnology/facilities-and-equipment) identify research spaces on the other side of the 1853 doors. These are closed in the game. The [lab tests](../test/quantum-labs.test.js) check all eleven openings, routes in both directions, support, seat clearances and outward views through all twelve upper openings.
