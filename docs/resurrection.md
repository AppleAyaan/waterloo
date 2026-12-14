# Resurrection College and The Lions Gate

The site is **265 Westmount Road North**. The [Congregation of the
Resurrection](https://resurrectionists.ca/our-story-resurrection-society/ministries/)
identifies both Resurrection College and Resurrection Manor here. The model
shows the east gallery banners, entrance and reception arrangement seen in
the [SJK boarding residence tour and photographs](https://www.sjkschool.org/student-life/boarding).
The boarding tour was reviewed locally with yt-dlp, including its aerial
approach over the turnaround, the split-level lobby and lounge. This is a
snapshot of the site as filmed. The name of the college also appears on
the [roadside marker](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=43.4682336%2C-80.5484696&heading=291.90&pitch=0&fov=47&pano=r9DEuJPkLF5S4_RG4JKfww).

## Survey and photographs

- The [NRCan Lake Erie 2018 point cloud](https://open.canada.ca/data/en/dataset/7069387e-9986-4297-9f55-0288e9676947)
  gave the roof breaks, tapered chapel profile, working heights and crown
  peaks. Ground elevations use the campus datum of 333.68 m. The source
  drawing in Blender uses metres with its origin at (−574.7, 119.9) on the
  campus grid. The main wings turn 20° in opposite directions. The chapel
  eave, high roof and split cap rise to approximately 6.1, 13.3 and 20.2 m
  above datum.
- The [City of Waterloo spring 2024 orthophoto](https://maps.waterloo.ca/arcgis/rest/services/Public/Public_Imagery_Current/MapServer/44)
  supplied the curb outlines, turning island, stall angles, two west
  courtyards and garden layout. Compare the [satellite plan](https://www.google.com/maps/@43.4677401,-80.5497746,195m/data=!3m1!1e3),
  [north oblique](https://earth.google.com/web/@43.4677602,-80.54974697,332a,165d,35y,151h,67t,0r/data=CgRCAggBQgIIAA)
  and [west oblique](https://earth.google.com/web/@43.46765556,-80.55003432,332a,130d,35y,56h,67t,0r/data=CgRCAggBQgIIAA).
- Street-level checks included the [Manor frontage and alternating piers](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=43.4680452%2C-80.5504347&heading=172.25&pitch=1&fov=52&pano=soXl1V6V3eWX-RhGzJ55Gg),
  [chapel and cut-through cross](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=43.4682124%2C-80.5501189&heading=139.67&pitch=16&fov=54&pano=tAPx-KyJIZADEsfchc110Q),
  [balcony banners](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=43.4682663%2C-80.5496219&heading=173.94&pitch=1&fov=18&pano=iCIaazEHd-lZF2QX3CweDA)
  and [east return and recessed corner](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=43.4682651%2C-80.5493673&heading=192.56&pitch=5&fov=56&pano=TJBaOGsPO2V2pC7PRjjO7g).
- The Congregation's September 2023 views of the Tiny Home Takeout
  garden show the [tomato stakes and low wire fence](https://resurrectionists.ca/wp-content/uploads/20230901_121359-scaled.jpg)
  and [vegetable rows](https://resurrectionists.ca/wp-content/uploads/20230901_121504-scaled.jpg).
  The garden shed, growing frames, distribution of plants, reflected
  glazing and the less visible service bays are approximations.

## Routes and model

The lawn is sampled in `src/resurrection-survey.js`. Its two triangles per
cell also determine the private drive, parking and walkway elevations.
The outer rows ease back to the neighbouring grade. At The Lions Gate the
driveways enter from the south and meet the shared street. The western
carriageway of Westmount runs through (−502.87, 13.86), (−486.04, 43.58),
(−473.29, 73.73) and (−465.05, 94.84) on its way toward Grebel. The route
north follows the curve toward (−619, −94) on the village side. The cross
street reaches the east carriageway at (−457.44, 68.1).

The map destination faces the upper stair from the garden walk. From the
turnaround, climb three concrete steps and eight dark stone treads. The
entrance lands at 3.38 m. A short ramp or three more steps reach the
reception area at 3.84 m. The public rooms are fitted from photographs,
with estimated interior dimensions and simplified circulation. The
residential wings, manor and chapel remain closed.

The entrance has working leaves with glazing in the opening. Fixed lights,
doors and signs occupy cut faces in the source mesh. A shared UV sheet
provides the frames, shades, hardware, lettering and leaded lights.
`src/resurrection-finish.js` generates the sheet and the fieldstone, roof
courses, vegetable leaves and rug. The clipped hedges and red euonymus
share the instanced hazel geometry and leaf textures with the rest of
campus. The views, survey tiles and footage used
for comparison stay outside the published assets.
