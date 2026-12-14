# University Avenue pedestrian bridge

The game shows the completed walk from Carl A. Pollock Hall (CPH) to the New Residence Building (NRB) in Lot A. Waterloo [describes how the old Lot A bridge connects to the residence](https://uwaterloo.ca/daily-bulletin/2024-12-20). [Campus Housing](https://uwaterloo.ca/campus-housing/traditional-style/new-residence-building) lists a planned opening in 2027. In-game access does not establish that the real crossing has reopened. The separate future connection across the railway is outside this span.

## Finding the entrance

From the Douglas Wright corridor, take the east stair doors in CPH 2810 or 3876. Go up one flight from the second floor or down one from the third. Turn onto the glazed walk at the curved brick landing. Both leaves at NRB 2814A open into the vestibule. The doors at 2814B lead to the upper lobby. At street level there is a separate entrance at the foot of CPH 1810.

## Registration

- [Waterloo Facilities floor plans](https://uwaterloo.ca/facilities/floor-plans) locate CPH stairs 1810, 2810, 3876 and 4373 on sheets `029CPH_01FLR` through `029CPH_04FLR`. Sheet `001DWE_02FLR` also shows the curved return beside the link. The short flight to grade belongs to the court beside DWE.
- Diamond Schmitt's [site plan A010](https://hdp-ca-prod-app-wr-engage-files.s3.ca-central-1.amazonaws.com/8217/3751/8660/a6086166e9cd79e42c8718e2b771a660_Site_Plan_Survey_Elevations.pdf#page=1) places the existing bridge at 337.744 m. [Floor plan A101](https://hdp-ca-prod-app-wr-engage-files.s3.ca-central-1.amazonaws.com/8217/3751/8660/a6086166e9cd79e42c8718e2b771a660_Site_Plan_Survey_Elevations.pdf#page=3) identifies the second-floor vestibule and the door pair. [The building section](https://hdp-ca-prod-app-wr-engage-files.s3.ca-central-1.amazonaws.com/8217/3751/8660/a6086166e9cd79e42c8718e2b771a660_Site_Plan_Survey_Elevations.pdf#page=8) sets the residence level at 337.750 m. The model uses the existing NRB floor, 4.07 m above the campus datum of 333.68 m, across the six-millimetre difference.
- [NRCan lidar point clouds](https://open.canada.ca/data/en/dataset/7069387e-9986-4297-9f55-0288e9676947), Lake Erie 2018, supplied roof, sill and grade samples. The Blender files contain derived plan, front and side plots in the hidden Survey collection. Enable the collection and switch to the matching orthographic view. The original plans and photographs stay outside the game assets.
- [City of Waterloo aerial imagery](https://maps.waterloo.ca/arcgis/rest/services/Public/Public_Imagery_Current/MapServer/44) and the [overhead view](https://earth.google.com/web/@43.47039631,-80.53825303,332a,187d,35y,-26.56h,0t,0r/data=CgRCAggBQgIIAA) register the carriageways, sidewalks and verge lines. The [University photograph](https://uwaterloo.ca/daily-bulletin/sites/default/files/uploads/images/1220universitybridge2.png) and [Jesse Hoey's view of CPH](https://cs.uwaterloo.ca/~jhoey/pictures/brutalist/CarlPollockHall.jpg) informed the concrete panels, three fin supports, glazing rhythm and street lights. The interior rail, light fittings and signs are visual approximations.

## Editing the crossing

[UniversityBridge.blend](../models/UniversityBridge.blend) has its origin at campus X 376, Z 259. [CPH.blend](../models/CPH.blend) contains the brick stair and its landing. The span follows the NRB frame from 2814A to X 354.50, Z 235.06. Its centre shifts 1.534 m across the 65.196 m run. Both sides terminate on the same brick face, so the two window ribbons have different lengths.

The walking surface in [university-bridge.js](../src/university-bridge.js) uses the following stations in metres. The shallow crown follows the roof and sill profile. Its walking heights are interpolated between the two known landings.

| Distance from 2814A | Floor height | Feature |
| ---: | ---: | --- |
| 0.356 | 4.070 | End of the NRB slab |
| 2.000 | 4.070 | Residence collar |
| 32.800 | 4.153 | High point |
| 63.650 | 3.885 | Level approach |
| 65.196 | 3.885 | CPH centreline |

Keep grade changes in the shared road survey. The rotated NRB sidewalk picks up the same triangles at its west and north edges. Vehicles sample the street below at first appearance, even when the observer is upstairs. The [focused walk and clearance tests](../test/cph.test.js) cover the fire stair, both vestibule doors, both carriageways, three pedestrian routes and the traffic response above and below.
