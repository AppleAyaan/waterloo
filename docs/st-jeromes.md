# St. Jerome’s University

The three map destinations lead to Sweeney Hall (STJ), The Funcken in the Classrooms & Library Building (SJ1) and the atrium of the Academic Centre (SJ2). From Sweeney, the upper corridor slopes down to SJ2 and the Douglas R. Letson Community Centre. An arcade and steps lead from the dining hall terrace to the lower court, The Funcken and Notre Dame Chapel. The library stairs continue up to the stacks. The residence entrance gives access to the Ryan and Siegfried lounges and the gym.

## Site and elevations

The Blender origin is at campus (−228, 97). The walk plan is drawn from (−247, 34) with a yaw of −0.594 radians. The vertical datum is 333.68 m. The halls follow the slope towards Laurel Creek, with these reconstructed floor levels relative to the datum.

| Area | Height in metres |
| --- | ---: |
| Residence and gym | −0.468 |
| Sweeney Hall | −1.074 |
| Letson and SJ2 | −2.031 |
| SJ2 upper gallery | 2.177 |
| The Funcken and chapel | −3.278 |
| Library and upper stacks | 0.204 and 3.637 |

- The [City of Waterloo orthophoto](https://maps.waterloo.ca/arcgis/rest/services/Public/Public_Imagery_Current/MapServer/44) and the [St. Jerome’s campus map](https://uwaterloo.ca/st-jeromes/location-and-maps) establish the building outlines, car parks, path junctions and gardens. The roof breaks and slopes also follow Google Earth views of [the campus](https://earth.google.com/web/@43.46931772,-80.54582908,332a,213d,35y,31h,60t,0r), [the chapel](https://earth.google.com/web/@43.46878647,-80.54551963,332a,102d,35y,325h,67t,0r) and [the service court](https://earth.google.com/web/@43.46882672,-80.54568541,332a,121d,35y,98h,66t,0r).
- The plan, south and east registration views in `models/STJ.blend` derive from Natural Resources Canada’s [LiDAR Point Clouds, CanElevation Series](https://open.canada.ca/data/en/dataset/7069387e-9986-4297-9f55-0288e9676947), Lake Erie 2018 survey. Enable the hidden survey collection and use Blender’s top, front or right orthographic view to compare the returns against the model. The registration views are excluded from game exports.
- Contains information licensed under the [Open Government Licence – Canada](https://open.canada.ca/en/open-government-licence-canada).

## Architectural references

- The [residence entrance photograph](https://uwaterloo.ca/st-jeromes/sites/default/files/uploads/images/accomodationsgallery_campus_40_0.png) was rectified to recover the spacing of the bedroom windows and metal panels. [RJC’s renewal photographs](https://www.rjc.ca/project-details/st-jerome-s-university-campus-renewal-project.html) and [Graham’s exterior view](https://www.grahambuilds.com/wp-content/uploads/2022/06/171007-StJeromes-107-r-scaled.jpg) show the curtain walls, masonry and covered walks. The [older Street View panorama](https://www.google.com/maps/@?api=1&map_action=pano&pano=CIHM0ogKEICAgIDc9Y-zLA&heading=260&pitch=6) shows a residence room and offers limited evidence for the current exterior.
- Selected frames from the [campus tour](https://www.youtube.com/watch?v=1hU1-bsZ3rM) show the sculpture, Choate Common, the concrete arcade, the entrance steps, the dining hall and the sanctuary. The [Ryan and Siegfried tour](https://www.youtube.com/watch?v=bMbGWqxLcQM) and [J.R. Finn tour](https://www.youtube.com/watch?v=Z0E56xq6szA) show the lounges and the texture of the glass blocks at Finn. A [further walkthrough](https://www.youtube.com/watch?v=_UoaAXjEpZo) shows the library shelving.
- The university’s [venue photographs](https://uwaterloo.ca/st-jeromes/about-st-jeromes/conference-services/venues) guide the double-height atrium, bridge, classroom seating and Vanstone Lecture Theatre. The model places 285 seats in fifteen rows in Vanstone. The [dining gallery](https://uwaterloo.ca/st-jeromes/about-st-jeromes/conference-services/dining-and-catering), [library](https://uwaterloo.ca/st-jeromes/academics/library), [residence information](https://uwaterloo.ca/st-jeromes/facts-and-figures) and [chapel photographs](https://www.bookreviewsandmore.ca/2017/04/notre-dame-chapel-st-jeromes-university.html) inform the public interiors and furnishings.

## Interpretation

The [university accessibility guide](https://uwaterloo.ca/accessibility/getting-around/building-accessibility/st-jeromes-university) helped identify entrances. The walking routes, door swings, internal partitions, furniture, planting, sculpture and leaded windows are interpretations of public views from different years. Private bedrooms, most offices, service spaces and the interior of Louis Hall remain closed. Only the public entrance area of J.R. Finn is open. The reconstruction is intended for exploration in the game.

The survey-based wall openings hold glass, recessed fixed lights or doors. Entrance lettering follows the masonry surface. `src/stj-finish.js` draws the joinery, signs, curtains and chapel glass. The source photographs and video frames are reference material only.
