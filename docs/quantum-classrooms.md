# Quantum Nano Centre teaching wing

The [first-floor plan](../references/facilities/QNC/050QNC_01FLR.pdf) and [second-floor plan](../references/facilities/QNC/050QNC_02FLR.pdf) set the openings, wall returns and the curved desks. The [conference map](https://uwaterloo.ca/astrophysics-centre/sites/default/files/uploads/documents/qnc_floor_plan_0.pdf) corroborates the atrium entrances. See also the [campus room inventory](https://wolczuk.com/room-capacities.pdf) for the different types of furniture. The models use metres on the campus survey grid.

| Room | Places | Approach | Aisle seats with standing room |
| --- | ---: | --- | ---: |
| 1502 | 123 | Two leaves from 1843, board at the front | 24 |
| 1506 | 48 | South door from 1853, faces east | 32 |
| 1507 | 48 | South door from 1853, faces west | 32 |
| 2501 | 42 | Rear door from the upper atrium, faces south | 28 |
| 2502 | 123 | Two leaves from the upper atrium | 24 |

The upper theatre centreline sits 3.347 m west of the lower one. Corridor 2856 passes behind the offices along the east wall and connects to 2853. Both theatres have straight outer aisles and six curving paired banks. Each has a shorter, asymmetric front row. The pan and floor of each chair use the same row elevation. The walkable slope interpolates through the risers.

The shared AV room lies between 1506 and 1507. Each teaching wall has a small storage door beside the board and a separate door to the equipment room. The projecting columns reduce the south aisle to about 70 cm at its narrowest points. The [GEOG 481 course outline](https://uwaterloo.ca/geography-environmental-management/sites/default/files/uploads/documents/geog_481_plan_481_outline_winter_2023.pdf) independently confirms teaching in 1506.

The Facilities sheets do not specify a permanent table configuration in the three flat classrooms. The two banks of movable tables are a playable arrangement at the listed capacity. Equipment positions, colours, acoustic treatments, the exact heights of the risers, the luminaires and door joinery are estimates. The [campus classroom standards](https://uwaterloo.ca/teaching-learning-spaces/university-waterloo-classroom-standards) inform the fittings. Closed equipment and office leaves have reveals and levers but no interior interaction.

## Checks

Run `node --test test/quantum*.test.js test/science-entrances.test.js test/science-windows.test.js test/render-budget.test.js`. Tests walk the seven teaching entrances, return to the atrium, traverse the south and east passages and exercise the 140 sit and stand positions. They cast rays to all 384 chair pans and from seated eye height to the middle of the teaching walls.

Near each room only furniture visible from that storey and approach is admitted. The checks keep both sides of the doors populated. At the centre of 1502 the five furniture groups total 88,970 triangles at full detail before visibility limits. Only 21,696 of those triangles belong to the visible theatre group. This is a mesh count, independent of the renderer's later distance and frustum decisions.
