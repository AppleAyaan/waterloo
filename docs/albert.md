# Waterloo Public Library and Dupont Street

Choose **Waterloo Public Library** on the map for the Albert Street walk. The landing just inside the doors leads up four steps to the children's area. Follow the cross-aisle west to the information desk, glass balustrades and adult collection. The central stair leads down to the book sale and self-checkout. Continue through the two vestibule doors to the covered part of the Dupont Street lot. The route also works in reverse.

The entry off the south terrace leads to a reading area and the lower hall. The public collection, reading areas, study room and history room can be explored on foot. The books are scenery. The lift, meeting space, washrooms, staff areas and plant rooms are closed.

## Building evidence

- The [Main Library page](https://www.wpl.ca/your-library/locations-hours/main-library/) and [study spaces guide](https://www.wpl.ca/services/study-spaces/) describe the collections, book returns, carrels and study room. The library's [south entrance photograph](https://www.wpl.ca/wp-content/uploads/2023/12/wpl-front.jpg) and [history room photograph](https://www.wpl.ca/wp-content/uploads/2024/01/PXL_20231016_141342831-1-scaled.jpg) show the concrete seats, coloured chairs, signage, wood partitions and tables.
- Rafaela's [walkthrough from the Dupont lot](https://www.youtube.com/watch?v=8K1PUmN-oEc&t=13s) shows the overhead fins, frosted glass, book sale and open stair. The [return to the reading area](https://www.youtube.com/watch?v=8K1PUmN-oEc&t=109s) shows the dark shelving, computer tables and window seating. The hall carries a short excerpt from the 1876–1926 library jubilee inscription visible in the tour.
- September 2022 Google Maps panoramas from Mapply Measures cover the [Albert approach](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=43.4662082,-80.524205&heading=222&pitch=5&fov=88&pano=CIHM0ogKEICAgIDeyLi5ugE), [vestibule](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=43.4661292,-80.5243619&heading=232&pitch=-4&fov=88&pano=CIHM0ogKEICAgIDeyOSIzQE), [south seating](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=43.4658772,-80.5244139&heading=56&pitch=-4&fov=88&pano=CIHM0ogKEICAgIDeyMTdtQE), [lower lobby](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=43.4658992,-80.5247411&heading=63&pitch=-4&fov=88&pano=CIHM0ogKEICAgIDeyPiYSQ), [stair](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=43.4659486,-80.5246825&heading=146&pitch=-4&fov=88&pano=CIHM0ogKEICAgIDeyPiJdQ), [upper bridge](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=43.4659139,-80.5246359&heading=236&pitch=-4&fov=88&pano=CIHM0ogKEICAgIDeyMTDyAE), [shelving](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=43.4657377,-80.5247347&heading=323&pitch=-4&fov=88&pano=CIHM0ogKEICAgIDeyOSfVA) and [children's area](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=43.4661319,-80.5245149&heading=111&pitch=-4&fov=88&pano=CIHM0ogKEICAgIDeyMS6pAE). The [west](https://earth.google.com/web/@43.46590083,-80.5247366,323a,157d,35y,69h,56t,0r/), [south](https://earth.google.com/web/@43.46586059,-80.52470897,323a,153d,35y,340h,54t,0r/) and [east](https://earth.google.com/web/@43.46588071,-80.52448794,323a,156d,35y,245h,57t,0r/) obliques from Google Earth show the folded roof, raised monitor, terrace and open parking underneath.
- The [city footprints](https://gis.waterloo.ca/maps/rest/services/Public/Public_Base/MapServer/3), including building 1343, give the plan in metres. The [spring 2024 aerial](https://maps.waterloo.ca/arcgis/rest/services/Public/Public_Imagery_Current/MapServer/44) locates the parking aisles, driveways, streets and garden edges. The [2018 NRCan LiDAR survey](https://canelevation-lidar-point-clouds.s3.ca-central-1.amazonaws.com/pointclouds_nuagespoints/ON/Lake_Erie_2018/1km175380481202018LLAKEERIE.copc.laz) gives a west-to-east rise of about 3.6 metres between the lots and the heights of the raised roof sections.

The floor divisions and furnishings are interpretations of visible rooms and sightlines. The model uses a straight stair with a landing, an open route between the upper reading areas and two working connections to the study rooms. The exits and bookcases reflect evidence from several dates. Street slopes are compressed where the park terrain meets the Uptown road grid. These approximations are intended for the game and should not be used for real-world navigation.

## Editing

`WPL.blend` contains the building, two public levels and covered parking structure. `Dupont.blend` contains the streets, both car parks, approaches, railings and garden furniture. Keep the original `WPL-details.webp` sheet beside the GLB under `public/art` for the relative Blender material paths. The shelf labels, signs, stone, glazing film, screens and book spines are authored artwork. No source photos, footage, facility drawings or point clouds are included.

The library plan starts at (1112.47, 1193.411) with a 0.12336 radian rotation. The lobby, Albert landing and upper collection are at +0.16, +3.82 and +4.544 metres. The door thresholds are in `src/uptown-plan.js`. `src/uptown-library.js` combines player height with plan containment to distinguish the two levels over the same position. `src/uptown-survey.js` indexes the actual triangulation of the streets, terraces and ramps. After changing a surface, update the corresponding survey data and rebuild the phone distance meshes.

## Knox Presbyterian Church · 50 Erb Street West

The two porches, narthex, sanctuary and parish hall are open to exploration.
Two aisles lead up five ash treads to the chancel. The upper community room,
stair lanterns and offices are scenery. The building uses its own east-west
axes at [1046.52, 1319.678] and the same survey grid as Dupont for the
sloping north parking lot.

The [architect’s section on page 5](https://presbyterian.ca/wp-content/uploads/COCA-Guidelines-for-Successful-Construction-Projects.pdf#page=5),
[BSN photographs](https://www.bsnarchitects.com/knox-presbyterian-church-waterloo)
and [Knox facilities gallery](https://knoxwaterloo.ca/facilities) informed
the folded edge, west glazing, pale ash finishes and timber screen.
[Public interior panoramas](https://knoxwaterloo.ca/virtual-tour), the
[east porch](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=43.465015,-80.5248703&heading=249.15&pitch=8&fov=80&pano=CIHM0ogKEICAgID45LCBmQE)
and the opening view in [Knox's 10 May 2020 video](https://www.youtube.com/watch?v=drRflx_jp9s)
helped establish the proportions of the rooms. The municipal footprint,
aerial, Google Earth obliques and lidar supplied the roof, lots and street
ties. Interior partitions, seating and door hardware are approximations.
The movable hall divider is shown open. The signs and window graphics
are original work.
