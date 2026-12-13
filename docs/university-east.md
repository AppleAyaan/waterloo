# University Avenue West from the ION crossing through Lester

The road continues east from the rail crossing at local station 32, passing the south plaza entrance, Phillip, the paired UW Place stops and Lester. The curbs change radius independently on each side. Concrete flares join the driveways to the sidewalks, and the cycle lanes pass through the intersections on the asphalt. The eastern tie to the streamed road narrows past Sunview.

## Measurements and dates

- The [spring 2024 City of Waterloo orthophoto](https://maps.waterloo.ca/arcgis/rest/services/Public/Public_Imagery_Current/MapServer/44) supplies the plan coordinates. The August 2025 Google Earth views of the [approach](https://earth.google.com/web/@43.47160369,-80.53734125,332a,195d,35y,-26.56h,0t,0r), [Phillip](https://earth.google.com/web/@43.47207457,-80.53624159,332a,137d,35y,-26.56h,0t,0r) and [Lester](https://earth.google.com/web/@43.47285937,-80.53405885,332a,146d,35y,-26.56h,0t,0r) help distinguish paint and sidewalks from shadows.
- The [drive along University](https://youtu.be/64rdTLeTF4g?t=945) and Street View captures of [the turn into the shops](https://www.google.com/maps/@?api=1&map_action=pano&pano=ycKLwuCyntcO2DICzdXONw&heading=43.57&pitch=-5&fov=75), [the Phillip lights](https://www.google.com/maps/@?api=1&map_action=pano&pano=N_1c4SM30q-qW8IShsSSyA&heading=50.33&pitch=-4&fov=75) and [Lester](https://www.google.com/maps/@?api=1&map_action=pano&pano=xO_4dgIGPDfeaEHTB44dHA&heading=341.65&pitch=-4&fov=75) inform the masts, signal count, shelter profiles and utility poles. Lester follows the pedestrian signal visible before the [Region's proposed changes](https://www.regionofwaterloo.ca/programs-and-services/roads-and-transportation/road-construction/construction-projects/roads-infrastructure-maintenance/).
- Ground heights come from [NRCan elevation data](https://open.canada.ca/data/en/dataset/7069387e-9986-4297-9f55-0288e9676947). They blend into the existing rail bed and zero-height city edges. Curb drops, crossfall, overhead mounting heights and the short transitions to neighbouring driveways are estimates.
- The [GRT feed](https://webapps.regionofwaterloo.ca/api/grt-routes/api/staticfeeds/1) identifies stops 2675, 3943 and 2674. Their flags follow the photographed pole positions. The signal phases follow game time. The bus clearance check uses measured outside lane centres and both pull-ins, independently of the simulated routes.

## Connections

`universityStations` in `src/university-grade.js` gives the grade at the neighbouring retail aprons. The southern edge of both plaza driveways meets the avenue work at z = 160.38. Phillip meets the corner at z = 147.624. The small returns to existing streets are in `northDriveways` and the first two strips in `avenueWalks`. The map retains the original centrelines. The rendered road and the two city tiles omit only replaced segments.

The two Blender files are centred at (554, 186) and (785, 182) to preserve precision. They contain the shelter frames, mast arms, service boxes and fittings. The shared signal renderer supplies the lit faces. The pavement, markings and lowered kerbs follow the ground mesh at runtime.
