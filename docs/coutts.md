# J.R. Coutts Engineering Lecture Hall

Map travel to **RCH** puts the player on the concrete apron facing the south doors. Press **F** at the doors or tap **Open door**. The straight corridor passes the circular opening and continues to the Physics side. The two stairs at the west end have a shared half landing on each turn. On level 2, follow either passage east to the back of 101 or go outside under the white overhangs. On level 1, the doors at the sides of the screen lead to the stage. The stepped centre aisle connects those two levels.

In 101, 301 and 302 approach the edge of an aisle and stop. **Sit down** selects the adjacent chair. Moving or pressing **Stand up** returns the player to the same tread. The 116 interactive seats are the ends of the rows facing the internal aisles.

| Level | Rooms with operable doors | Detail |
| --- | --- | --- |
| 1 | 101, 103, 105, 108, 110, 112 | Two-storey bowl, paired lower doors and four smaller stepped classrooms |
| 2 | 204, 205, 206, 207, 208, 209, 211, 212 | West drum, seminar rooms, two curved benches and two court exits |
| 3 | 301, 302, 305, 306, 307, 308, 309 | Divided upper fan, stepped east classrooms, centre aisle in 307 and the lantern |

## Evidence and working dimensions

- The [Facilities sheets](https://uwaterloo.ca/facilities/floor-plans) establish the three floors, openings and relative positions of the rows. At a 1400-pixel sheet width the 60-foot scale spans 255 pixels. The registration changes between sheets. The centre of the roof light is at campus X 197.39, Z 189.97. Floors are at −6.60, −2.60 and +1.34 metres relative to Davis. The two grade-level approaches and the courtyard constrain the upper two heights. The first is an estimate from the storey above.
- In the [Frosh Media walkthrough](https://www.youtube.com/watch?v=KYdsh_6TfaU&t=90s) the transom, the fan of burgundy seating, the circular seats under the opening and the entry steps are visible in succession. Compare the [second walkthrough](https://www.youtube.com/watch?v=aZplMJMOfNg&t=77s) for the dark posts, terracotta floor, railing, side walls, lighting tracks and the view of the screen from the last rows. The desk fittings in rooms without footage, individual chairs, step counts, signs and finishes are interpretations. Room labels follow the drawings. The model makes no claim about enrolment capacity.
- The [Waterloo orthophoto](https://maps.waterloo.ca/arcgis/rest/services/Public/Public_Imagery_Current/MapServer) shows the three segments of lawn and the links around the curved wall. Google Earth oblique views distinguish the high auditorium roof, the two cheek walls under its eaves and the three half-round caps. The [2018 CanElevation point cloud](https://open.canada.ca/data/en/dataset/7069387e-9986-4297-9f55-0288e9676947) gives roof heights of approximately 5.94, 6.62, 7.89 and 12.48 metres. Contains information licensed under the [Open Government Licence – Canada](https://open.canada.ca/en/open-government-licence-canada).
- The two west stairs carry traffic between all three levels. The east stair enclosures, equipment rooms, lifts and service rooms are closed. Follow the north passage from level 2 beneath the Physics walk into [E2](engineering-two.md). The south connection to Douglas Wright is capped.

## Art and checks

In [RCH.blend](../models/RCH.blend) one Blender unit is one metre. Local X points east, Y north and Z up. The world origin is X 201, Z 190. Enable **00 • Survey** and use the top, front or right orthographic view to compare the registered returns. The separate room collections retain their material names. The renderer applies the campus material scans to the UVs. The public mesh excludes the survey and drawings.

The detailed asset has 127,376 triangles and 29 shared finishes. The distance mesh is about 74 KiB. The 385 emitters are baked into a streamed volume. Door rails use the campus instance batches and the two-sided room numbers use a single atlas. Rebuild the two derived assets with `node scripts/mobile-campus.mjs` and `node scripts/lighting/capture.mjs coutts`. Run `node --test test/coutts.test.js` for the door approaches, stairs, headroom, floor continuity and seats.
