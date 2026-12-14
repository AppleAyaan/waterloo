# Engineering 2

Choose **E2** on the map and cross between the two pools. Press **F** or tap **Open door**. Straight ahead is the Pollock court exit. Turn left for the exhibition cases and stair to levels 2 and 3, or right for the Civil computer rooms. The main corridor runs from the west stair to Carl Pollock Hall. A ramp from level 2 and a flight of stairs beside the Lever lab both lead to the [E3 workshop corridor](engineering-three.md). Another route leaves WEEF by 1844, climbs stair 1846 and crosses the loading court above the path to E3. At the west end, descend the short flight to the covered passage into [Coutts](coutts.md).

For a desk, move beside an aisle chair and choose **Sit down**. Moving or using **Stand up** returns you to that spot. The 420 interactive places are the end chairs of accessible runs in 48 rooms. There are also fixed chairs at the inner desks, reception and meeting tables.

## Coverage

The 72 labels below include study rooms, suites, offices and labs. Each has an operable door or an open connection. 4403 is the open room between the two top landings.

| Floor | Public areas in the game |
| --- | --- |
| 1 | 1711, 1713, 1717, 1719, 1721, 1723, 1727, 1728, 1729, 1731, 1732, 1733, 1736, 1737, 1762, 1772, 1773, 1774, 1776, 1778, 1779, 1782, 1783, 1784, 1786, 1792, 1792A, 1792B, 1792C, 1794 |
| 2 | 2318, 2323, 2336, 2340, 2342, 2342A, 2343, 2345, 2345A, 2345B, 2347, 2350, 2351, 2352, 2356, 2356A, 2357, 2360, 2363, 2364 |
| 3 | 3314, 3321, 3324, 3338, 3339, 3341, 3342, 3344, 3346, 3347, 3348, 3349, 3350, 3352, 3353, 3356, 3357, 3361, 3364 |
| 4 | 4402, 4403, 4404 |

The west exit opens at the first half landing. The high bridge meets the Physics side at X 191.35, Z 145.165, elevation 7.51 m. The E2 end of the bridge is on floor 3. Walk across to Physics 3005 and through the double doors into 3802. The Pollock and Douglas Wright ends are closed pending the adjoining interiors. The lift, service spaces and many individual office fronts stay closed. Access in the game does not describe real-world access or opening hours.

## Reference and fit

- The four [Facilities sheets](https://uwaterloo.ca/facilities/floor-plans) locate each wing, the jogs in the offices, the stair landings and the WEEF room opening above the first floor. The first sheet is rotated to match the other three. At 144 dpi, the 80 ft bar is 288 pixels. Interior elevations of −1.68, 2.03, 5.74 and 9.45 m relative to Davis are estimates tied to the exterior grades and the E3 ramp. The [accessibility guide](https://uwaterloo.ca/accessibility/getting-around/building-accessibility/engineering-2-e2) and a [student account of the indoor routes](https://iwarrior.uwaterloo.ca/2024/02/02/51154/a-guide-to-the-uw-engineering-tunnels/) distinguish the different levels.
- The [Frosh Media tour](https://www.youtube.com/watch?v=KYdsh_6TfaU&t=107s) shows the pools, repeated folds of the soffit, vertical fins, stair rail, display cases, suspended clocks, coloured door leaves and ceiling reflections. The [Civil lab photographs](https://uwaterloo.ca/civil-environmental-engineering-information-technology/undergraduate-students/computer-labs) show side monitors, tall blue seats at the window and green chairs in 1717, and the brickwork and red worktops in 1713.
- The [Engineering Computing lab list](https://uwaterloo.ca/engineering-computing/computer-labs) informed the 140 workstations in WEEF, 42 in Lever, 16 in Wheel and 12 in Fulcrum. The [CEE room list](https://uwaterloo.ca/civil-environmental-engineering/resources-facilities/booking-rooms) gives 50 places in 2350, 52 in 2340 and 30 in 3356. Compare [study spaces](https://uwaterloo.ca/engineering/studyspaces) for 1719 and 1784. Seating layouts, notices, equipment and finishes outside the photographed views are interpretations. The Civil displays share an original truss diagram.
- The [City orthophoto](https://maps.waterloo.ca/arcgis/rest/services/Public/Public_Imagery_Current/MapServer) locates the curved walks and landscape edges. Oblique Google Earth views show the high-bay roofs, the glazed wings and the narrow strips behind the parapets. [CanElevation](https://open.canada.ca/data/en/dataset/7069387e-9986-4297-9f55-0288e9676947) returns constrain roof heights and the fall from Physics into the courtyards. Contains information licensed under the [Open Government Licence – Canada](https://open.canada.ca/en/open-government-licence-canada).

## Model and checks

[The Blender file](../models/E2.blend) uses metres with local X east, Y north, Z up and a world origin of X 258, Z 160. Enable **00 • Survey** for plan, south and east reference views. The drawings and survey are excluded from the public mesh. The full model has 174,696 triangles and 41 finishes. The distant mesh is approximately 180 KiB. Three room-number atlases serve the building. The 882 light sources are baked offline. Floor reflections use the positions of the diffusers.

Run `node --test test/e2.test.js` to walk the door approaches and both directions of the links. The checks cast rays at the rendered floors, overhead surfaces, stair routes and cushions. Use `node scripts/mobile-campus.mjs` for the distant mesh and `node scripts/lighting/capture.mjs engtwo` for the light volume.
