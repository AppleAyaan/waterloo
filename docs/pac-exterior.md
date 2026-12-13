# Physical Activities Complex exterior

## Reading the site

The [City of Waterloo 2024 orthophoto](https://maps.waterloo.ca/arcgis/rest/services/Public/Public_Imagery_Current/MapServer/44) fixes the edges of the pool, main gym, cardio addition and two links to SLC. The [2018 Lake Erie laser returns](https://open.canada.ca/data/en/dataset/7069387e-9986-4297-9f55-0288e9676947) give sections through the earlier roofs and courts. The survey predates completion of the expansion. Contains information licensed under the [Open Government Licence – Canada](https://open.canada.ca/en/open-government-licence-canada).

The drawings use metres with the same rotated axes as `src/pac.js`. Positive u points towards SLC and positive v towards the south parking court. Ground level for the exterior is the parking pavement at about 331.30 m in the survey. The model holds the centre roof at 17.12 m, lantern caps near 19.75 m and the pool roof at 8.19 m. The opposed gallery and end slopes have different runs and eave heights. The public thresholds, stair landings and tree crowns between samples are fitted estimates.

## Which door is which

The [Daily Bulletin photograph and caption](https://uwaterloo.ca/daily-bulletin/2018-04-27) record removal of the Red North lintel during the expansion and identify the new corner names. [Campus Accessibility](https://uwaterloo.ca/accessibility/getting-around/building-accessibility/physical-activities-complex-pac) puts everyday entry through the East turnstiles, with event access at the outdoor box office and the other exterior doors reserved for exits. [Convocation wayfinding](https://uwaterloo.ca/convocation/ceremonies/venue) shows the event approach. The photo and film references below span several years.

| Current name | Earlier name | Evidence used in the model |
| --- | --- | --- |
| East | Red North | The [early expansion drawings](https://uwaterloo.ca/materials-nanosciences-society/news/construction-begins-slcpac-expansion), [completed SLC photographs](https://www.michaelvanleur.com/waterloo-slc) and [walk through the entrance](https://www.youtube.com/watch?v=T4kjtG_P8wU&t=44s) distinguish the indoor opening beside the climbing hall from the [older outdoor approach along the pool](https://www.google.com/maps/@?api=1&map_action=pano&pano=37jnqLzORPC1V_aSnPczLQ&heading=197.39&pitch=-3&fov=41). The contemporary aerial shows the projecting box office roof. Its doors, exact lettering and recess depth are estimates. |
| North | Blue North | [The older view from the drive](https://www.google.com/maps/@?api=1&map_action=pano&pano=5dS5cA0f5__pjfruEbln_g&heading=142.26&pitch=0&fov=78) shows the recessed bank, brick cheek, overhead ribbing and square bin. [The reopening film](https://www.youtube.com/watch?v=FLnwz2xg8w4&t=6s) shows the later pale rails and sign. The [view along the path](https://www.google.com/maps/@?api=1&map_action=pano&pano=MQJsxIoQ3xrX3XF4jiXDig&heading=196.20&pitch=3&fov=33) and [opposite view](https://www.google.com/maps/@?api=1&map_action=pano&pano=SBRs6jV7rMLkmZizaULp5g&heading=92.84&pitch=0&fov=67) locate the bench, trees, sloping lane, lower service doors, stairs and retaining wall. |
| South | Red South | [From the parking court](https://www.google.com/maps/@?api=1&map_action=pano&pano=B-k9NMyeIiXmxLu3UYlLKg&heading=358.08&pitch=3&fov=37), [stair return](https://www.google.com/maps/@?api=1&map_action=pano&pano=B-k9NMyeIiXmxLu3UYlLKg&heading=14.21&pitch=3&fov=22) and [older glazed link](https://www.google.com/maps/@?api=1&map_action=pano&pano=B-k9NMyeIiXmxLu3UYlLKg&heading=40.80&pitch=-10&fov=18) show the right-angle turn, split stairs around a raised bed, rail returns, red crash panels and bridge over the east landing. |
| West | Blue South | The height sections show two separate flights around a middle landing and a high walk behind the side lawn. The number of panels and finish of the west hoods are less certain than those at North and South. |

[Pool end detail](https://www.google.com/maps/@?api=1&map_action=pano&pano=tBEtXBgPBX70N0yxUt2j-A&heading=113.07&pitch=1&fov=24) and the [reverse view](https://www.google.com/maps/@?api=1&map_action=pano&pano=OasPmHbypXZowRrdMhEGTQ&heading=283.65&pitch=0&fov=41) show the narrow footpath and the louvres above a solid service pair. The pool and service areas remain closed at the perimeter.

## Openings and levels

The [completed fitness centre](https://athletics.uwaterloo.ca/images/2021/9/8/uwaterloo_slcpac_083121_26.jpg) and [upper gym photograph](https://uwaterloo.ca/alumni/sites/default/files/uploads/images/gym.jpg) informed the aperture depths. The overhead image resolves four distinct raised lights over the central strip. The five upper bays facing SLC, the two returns and the four rooflights each have one outward-facing glass surface.

The split South stairs meet at 1.702 m and the high door landings at 3.527 m. The 2018 survey and the game's existing SLC service court differ in elevation. The model eases the right-hand paving into the existing SLC baseline and stops the stair at the dock parapet. The upper link meets the existing bridge at 4.131 m. The northern path, western service drive and outer grass banks also blend back to adjacent campus grades. These transitions and the inferred tread counts are approximations.

The exterior checks in `test/pac-exterior.test.js` trace the openings through both detailed shells, verify the glass normals and walk the main approaches in both directions. Source photography, video frames and point clouds remain outside the distributed assets.
