# J. G. Hagey Hall of the Humanities

The [Blender scene](../models/HH.blend) uses campus metres. Its origin is at X 24, Z 378 on the campus grid. The [plan](../src/hagey-plan.js) and [walkable surfaces](../src/hagey-floor.js) use the same coordinate system. The three main levels are at 2.135, 5.981 and 9.827 m. The west basement passage and the Arts Lecture Hall link both start at −1.711 m. They serve separate parts of the building.

## Plan and survey

The [Facilities drawings](https://uwaterloo.ca/facilities/floor-plans) for building 024, sheets B1 and 01 through 04, align at the west wall jog. The [public second-floor plan](https://uwaterloo.ca/school-of-accounting-and-finance/sites/default/files/uploads/documents/hagey-hall-second-floor-plan.pdf) helps locate the accounting classrooms. The [campus access guide](https://uwaterloo.ca/accessibility/getting-around/building-accessibility/hagey-hall-humanities-hh) shows the entrance approaches. The drawings stay outside the game.

The [satellite view](https://www.google.com/maps/@43.468,-80.5418,19z/data=!3m1!1e3) and [oblique view](https://earth.google.com/web/@43.46773605,-80.54108231,332a,166d,35y,-18.1h,44t,0r/data=CgRCAggBQgIIAA) locate the courts and rooftop enclosures. The 2018 NRCan Lake Erie LiDAR survey puts the terrace at about 9.8 m, the main parapet near 14.4 m, the high roof around the Hub near 18 m and the fly tower roof near 24.4 m in the campus frame. The Blender survey collection has plan and elevation projections of the point cloud.

Street-level views show the [west ribbon windows](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=43.4679207%2C-80.542341&heading=46.70&pitch=18&fov=75&pano=HjYpMdzn6NvRLN85EikZ9g), [recessed accounting wing](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=43.4682231%2C-80.5410035&heading=312.29&pitch=19&fov=75&pano=9QOwZHwvQes0LuWa5Lsc2Q) and [theatre entrance](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=43.4675496%2C-80.5415049&heading=23.50&pitch=18&fov=75&pano=jCHQrLkvK9QupEVX82WtqA). The steps and thresholds meet the existing campus terrain.

## Routes and rooms

| Area | References and features |
| --- | --- |
| School of Accounting and Finance | The [school walkthrough](https://www.youtube.com/watch?v=KDV8ZKt2CLc&t=10s) shows the Don Craig Atrium, open return stairs, slatted walls and Liquid Assets. The [lecture theatre sequence](https://www.youtube.com/watch?v=KDV8ZKt2CLc&t=32s) shows the front doors of HH 1101, curved desks and both aisles rising to the upper doors. The [lounge sequence](https://www.youtube.com/watch?v=KDV8ZKt2CLc&t=70s) shows the CPA glass entrance and window counter in HH 2102. |
| Finance and Data Analytics Lab | [HH 280](https://uwaterloo.ca/school-of-accounting-and-finance/finance-and-data-analytics-lab) has 55 dual-display stations, nine larger displays and ten suspended microphones. It opens onto the diagonal gallery. [SAF's lab guide](https://uwaterloo.ca/school-of-accounting-and-finance/saf-finance-and-bloomberg-labs) locates the single faculty terminal in HH 177B and the student Bloomberg lab in PAS 1080. |
| Hub | [Masri O Architects](https://masrioarchitects.ca/portfolio-item/hagey-hall-atrium/), the [Arts guide](https://uwaterloo.ca/arts/news/guide-hub-mainly-students), the [study-space tour](https://www.youtube.com/watch?v=-V939W33q2g&t=144s) and the [common areas directory](https://uwaterloo.ca/arts-computing/facilities-and-labs/common-areas) show the glass stairs, Founders Hall, H³ Café, Project Cube and suspended Study Deck. The Hub lift opens west at ground level and east at the upper landings. A separate lift serves the theatre corridor beside Stair D. |
| Humanities Theatre and Studio 180 | The [seating plans](https://uwaterloo.ca/theatres/box-officeticket-information/theatre-seating-plans) locate 403 orchestra and 314 balcony seats in the full configuration. Studio 180 uses the 60-seat arrangement around three sides of the acting area. [Theatre photographs](https://uwaterloo.ca/theatres/about-us) show the curved teal upholstery, shared wood arms and stepped ceiling lights. The [2025 renovation](https://uwaterloo.ca/daily-bulletin/2025-12-12) added the clear balcony guard. |

Individual ceiling heights, the exact placement of loose furniture, the top landing of Stair D and backstage spaces are approximations. Many offices and service rooms have closed fronts. Café menus and financial charts are illustrative.

## Editing the model

Each door leaf sits inside a wall opening. The room plates follow the frame depths. The lift openings share their coordinates with [the lift assemblies](../src/sch-lift.js). Keep the gallery returns, four doors of HH 1101, both atrium stair runs and the two Hub landings aligned with [the collision data](../src/hagey-walls.js).

The [surface finishes](../src/hagey-finish.js) use face UVs. The graphics atlas has four columns and seven rows. The ARTS and CPA marks use separate UVs on the glass itself. Preserve those coordinates and the local UVs of the perforated chair backs.

Blender keeps individual finishes editable. In the shipped GLB, groups of similar solid finishes share five materials for fabric, moulded shells, brushed steel, ironmongery and paint. Each vertex stores the original linear base colour. The distant mesh uses the group average. The lighting [emitter list](../scripts/lighting/hagey.py) follows the ceiling fixtures. Refresh the light volume with `node scripts/lighting/capture.mjs hagey` and the distance mesh with `node scripts/mobile-campus.mjs` after geometry changes.
