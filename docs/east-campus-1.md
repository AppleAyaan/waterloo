# East Campus 1

The two lobby entrances off Columbia Street and the rear doors from the East Campus 5 walk open into one continuous interior. A central elevator, the atrium stair and the two end stairs connect both levels.

## Registration and evidence

The [Facilities floor plan directory](https://uwaterloo.ca/facilities/floor-plans) lists sheets `062EC1_01FLR` and `062EC1_02FLR`. They informed the building perimeter, vestibules, stair cores and room layout. The second storey is registered to the same lobby pivot as the first. Both wings turn 45 degrees at the central block. The Blender file contains only the model meshes. No plan sheets or photographs are packed into the assets.

The [City of Waterloo orthophoto](https://maps.waterloo.ca/arcgis/rest/services/Public/Public_Imagery_Current/MapServer/44) and [NRCan elevation data](https://open.canada.ca/data/en/dataset/7069387e-9986-4297-9f55-0288e9676947) constrain the outer walls, roof, two mechanical yards, paved approaches and parking. The [Columbia view](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=43.4767245%2C-80.5407309&heading=189.48&pitch=2&fov=57&pano=bnIMPFy00__YNOU8hHKGPw), [front entrance](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=43.476842%2C-80.5398577&heading=206.98&pitch=2&fov=19&pano=sDGWiQPbFycOaJUTsnFVAQ), [east corner](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=43.4763635%2C-80.5394985&heading=220.26&pitch=2&fov=54&pano=aQz1wMuut-8D_hIg9vGAAw) and [south end](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=43.4759566%2C-80.5391985&heading=268.13&pitch=2&fov=46&pano=ZOq459_Me8AKgaQwy0yzYg) show the bronze fluting, deep window ribbons, concrete piers and planting. The centre of the atrium is at campus X 527.12 and Z −383.37. The chosen floor heights are 4.29 m and 8.415 m relative to Davis, with the main roof at 12.68 m. Floor heights and stair counts are estimates.

## Uses

- The [Human Resources contact page](https://uwaterloo.ca/human-resources/contact-us) places HR on the first floor. The [workshop guide](https://uwaterloo.ca/human-resources/learning-and-development/registration-information/you-attend) identifies OHD training in 1004 and HR training in 1023. The smaller room has 18 seats and the larger one has 30, based on the two capacities listed.
- [Games Institute directions](https://uwaterloo.ca/games-institute/contact-us) describe the two approaches at 175 Columbia Street West. The [facility tour](https://uwaterloo.ca/games-institute/our-facility) shows the U-shaped presentation setup, research stations, recording and immersion rooms, and Living Room Lab. The [Games and Narrative conference](https://uwaterloo.ca/events/events/2025-international-conference-games-and-narrative) identifies EC1 1237 as an event space. The model interprets it as the 30-seat presentation room. The adjoining research area has 50 workstation places.
- The [department directory](https://lineone.uwaterloo.ca/phone/dept_dir_detail.html) locates HR reception in 1007 and gives upper-floor anchors for WatCACE in 2041, the Centre for Work-Integrated Learning in 2131, Alumni Relations in 2233 and Development in 2243.

The office partitions, furniture, lab assignments outside those anchors, signage and lights are interpretations. Small storage and service areas are simplified. The four marked parking spaces leave the central walkway clear. The flags use the existing campus flag set. Their placement and the trees are approximate.

## Working on the model

`models/EC1.blend` is the editable source. Use the campus anchor in `src/model-list.js` and the local frame in `src/ec1-frame.js`. Door centres, wall capsules, room labels and seat positions share the same coordinates in `src/ec1-plan.js`. The terrain connections in `src/ec1-approaches.js` use the existing grade at the parking edges. The west walk meets the EC5 route at X 509.55 and Z −365.31.

Run `node --test test/ec1.test.js` to check the doors, seat approaches, both lobby paths, end exits, stairs, elevator and selected room routes.
