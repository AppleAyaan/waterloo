# East Campus 2

The 185 Columbia Street West entrance faces the turning loop at the northeast corner of EC2. The blue curtain wall encloses a three-storey void above the lobby. The southwest corner projects over a separate stair entrance. A west delivery door serves 1028. The loading shutter on the south face stays shut.

## Registration and references

The four [Facilities drawings](https://uwaterloo.ca/facilities/floor-plans) are 063EC2_01FLR through 063EC2_04FLR. The 2015 and 2019 sheets supply the corridor turns, switchbacks, washrooms, individual doors, elevator shafts, structural grid and room numbering. Dashed boundaries in the open offices remain passable. The public Blender file contains only three derived point-cloud guides. The source drawings and photographic references stay outside the model.

The [City of Waterloo spring 2024 orthophoto](https://maps.waterloo.ca/arcgis/rest/services/Public/Public_Imagery_Current/MapServer/44) and [NRCan elevation point clouds](https://open.canada.ca/data/en/dataset/7069387e-9986-4297-9f55-0288e9676947) register the roof, setbacks, mechanical runs and changes of grade. The model origin is (370.485, −260.372) in campus X/Z, with a rotation of −0.0047 radians baked into the mesh. In the walk plan the coordinates remain local to this frame. The four finished floor elevations are 3.156, 7.208, 11.259 and 15.302 m. The floor heights, window recess depths and stair rises are fits to the point returns, photographs and adjacent ground.

- The [front view](https://www.google.com/maps/@?api=1&map_action=pano&pano=JRraV12bKNzkUmOQRDsjEw&heading=223.42&pitch=15&fov=66) and [closer door view](https://www.google.com/maps/@?api=1&map_action=pano&pano=5LbIZlcNv21dDh2da01g9g&heading=227.18&pitch=1&fov=51) show the curved blue panels, address, inset lights, approach railings, planted edges and bin pair.
- The [east wall](https://www.google.com/maps/@?api=1&map_action=pano&pano=_VWNYv1p4YHklX8SvuYKvg&heading=317.72&pitch=32&fov=96) and [bike rack view](https://www.google.com/maps/@?api=1&map_action=pano&pano=jkLDuqOQiaYPUshGG6uDrg&heading=235.75&pitch=-13&fov=87) establish the ribbon windows, corner returns and two four-hoop frames.
- The [southwest view](https://www.google.com/maps/@?api=1&map_action=pano&pano=-SgpX0pdoK5JMw4UfoUyWQ&heading=276.29&pitch=8&fov=43) and [view from Laurel Trail](https://www.google.com/maps/@?api=1&map_action=pano&pano=npJVDsZVkWdJn0FBQoI3Aw&heading=65.81&pitch=8&fov=39) give the service bays, shutter, vents and west window pattern. The west ramp, exact north ramp toe and charger positions are approximate. [Sustainable Transportation](https://uwaterloo.ca/sustainable-transportation/getting-to-campus/ev-charging) lists three EC2 chargers. Existing terminal paving and parking IDs are unchanged.

## Use and interpretation

The first floor includes [Procurement](https://uwaterloo.ca/daily-bulletin/2016-03-04), [IST in 1001](https://uwaterloo.ca/central-stores/sites/default/files/uploads/documents/dept-mailroom-locations-sept-2025.pdf#page=2) and [Millennium in 1021](https://uwaterloo.ca/watitis/sites/default/files/uploads/files/watitis_2016_-_wcms_development_101.pdf#page=31), a meeting room used for web development sessions. The glazed counter is retained. [The former IST service desk closed in 2018](https://uwaterloo.ca/daily-bulletin/2018-07-13). The other names follow the [Teaching and Learning Spaces contacts](https://uwaterloo.ca/teaching-learning-spaces/contact-us) and [Institutional Analysis and Planning contacts](https://uwaterloo.ca/institutional-analysis-planning/contacts). The [2024 relocation notice](https://uwaterloo.ca/daily-bulletin/2024-06-19) calls the fourth-floor GSPA move temporary. Department assignments can change.

Furniture, finishes, light fittings, equipment, signs and planting are interpretations. The rows in Millennium and open workstations support gameplay. The 319 interactive seats span all four floors and represent usable approaches, without claiming a surveyed capacity. The simulation opens staff and service spaces for exploration.

## Verification

Run `node --test test/ec2.test.js` for the three entrances, north ramp, both stair cores, the route to Millennium, two independent lifts, door sweeps and seat approaches. Rebuild the light probes with `node scripts/lighting/capture.mjs ec2` after changing the mesh. Keep the two lift installers registered together so both diagonal landings have operating doors.
