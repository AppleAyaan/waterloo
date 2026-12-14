# Health Services

The HS map stop faces the automatic doors in the courtyard. From the Strauss Lake bridge, turn west at the fork and follow the path past the black and gold marker. The concrete V supports the upper storey beside the entrance.

The two entrances have separate sliding doors on each side of their mats. Reception connects them to the stair, the glazed south corridor and the waiting room overlooking the lake. The stair ends at the upper landing. Private clinics, treatment rooms, service areas and the lift remain closed. The kiosk is scenery.

## Survey and fit

- The [City of Waterloo orthophoto](https://maps.waterloo.ca/arcgis/rest/services/Public/Public_Imagery_Current/MapServer/44) establishes the circular service drive, the paths and their connections to the surrounding campus. Google Earth views from the [east](https://earth.google.com/web/@43.47056937,-80.54590092,332a,95d,35y,275h,62t,0r), [north](https://earth.google.com/web/@43.4705412,-80.54617169,332a,115d,35y,160h,61t,0r), [south](https://earth.google.com/web/@43.47041241,-80.54605565,332a,104d,35y,345h,66t,0r) and [west](https://earth.google.com/web/@43.47039631,-80.54629326,332a,103d,35y,85h,68t,0r) informed the roof outlines and the shoreline planting. Street View returned no usable panoramas at the five locations checked.
- The university’s May 2023 facilities drawings for levels 1 and 2 guided the perimeter and the public circulation. The older wing meets the addition at 30 degrees. The local plan in `src/hs-plan.js` starts at campus (−180.793, −17.587) with yaw −0.282206 radians. The Blender origin is at (−169, −25).
- The roof heights and three hidden registration views in `models/HS.blend` use Natural Resources Canada’s [LiDAR Point Clouds, CanElevation Series](https://open.canada.ca/data/en/dataset/7069387e-9986-4297-9f55-0288e9676947), Lake Erie 2018 survey. The survey views use the campus datum of 333.68 m with a local +3.932 m offset to fit the game’s existing shoreline. The lobby floor is 0.068 m and the upper landing is 4.247 m on that local grade. The survey collection is excluded from game exports.
- Contains information licensed under the [Open Government Licence – Canada](https://open.canada.ca/en/open-government-licence-canada).

## Architecture and details

The [Kearns Mancini Architects gallery](https://kmai.com/projects/university-of-waterloo-health-services-building/) shows both entrance elevations, the stair, the formwork, the small punched windows, the bronze overhang and the sloping roof lights above the lake. The [MTE project record](https://mte85.com/case-studies/uw-health-services-building-addition/) and the university’s [2013 opening notice](https://bulletin.uwaterloo.ca/2013/feb/11mo.html) and [2014 photographs](https://bulletin.uwaterloo.ca/2014/sep/12fr.html) document the addition.

The university’s [clinic entrance photograph](https://uwaterloo.ca/students/health-and-well-being/primary-care-appointments) and [Campus Wellness page](https://uwaterloo.ca/students/health-and-well-being/campus-wellness-contacts-and-hours) show the vertical HS sign. The [May 2023 kiosk photograph](https://uwaterloo.ca/daily-bulletin/2023-05-15) guided the banner, tablet, stand and nearby column. Frames from the [Health Services overview](https://www.youtube.com/watch?v=pclvzMuBym8) show the counter at 0:38 and the older lake elevation at 1:03.

The model combines evidence from different years. Furnishings, sign placement, private window shades, rooftop equipment and vegetation are estimates. The photographs, plans and video frames are used only as reference. The game draws its own glazing, lettering and fittings. Closed bays use recessed inserts with cut returns, and the automatic leaves slide past the fixed sidelights.
