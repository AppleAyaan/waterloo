# North Ring Road

## Federation Hall to Health

The west approach starts at the end of the Federation Hall ramp, rounds the hill to a four-way meeting of Ring Road and the M and R drives, and meets the existing Health Expansion entrance. The street, sidewalk, campus drive and lot interiors use separate boundaries. The same graded surfaces carry the moving player, parked vehicle tyres, drain grates and paint.

### Plan and ground checks

- The existing sections in the [UW Campus Plan, pages 67–72](https://uwaterloo.ca/campus-plan/sites/default/files/uploads/documents/2026-03-06-uw-campus-plan-final-aoda_compressed_revised.pdf#page=67) distinguish the two sides of the street. Near the lots, the 2024 curb traces give a carriageway around 8.6 m wide and a roughly 2.9 m south walk. The wider road diets in the proposed sections were excluded.
- [City of Waterloo spring 2024 imagery, layer 44](https://maps.waterloo.ca/arcgis/rest/services/Public/Public_Imagery_Current/MapServer/44) was registered in NAD83 UTM zone 17N and checked against the [oblique M view](https://earth.google.com/web/@43.47347915,-80.54733214,340a,195d,35y,333.43h,18t,0r) and [Columbia Street approach](https://earth.google.com/web/@43.47405467,-80.54594513,340a,205d,35y,333.43h,0t,0r). This fixes the unequal driveway corners, east and west rows of side-facing stalls, western double row in M, exposed service apron, loop and planting islands. Rows obscured by cars use the pitch of adjacent visible lines. Stall counts are visual estimates.
- The [university map](https://uwaterloo.ca/about/sites/default/files/uploads/documents/fp3574-2025-campusmap-padded-tearoff_lr-final-ua.pdf#page=1), [Health visitor directions](https://uwaterloo.ca/health/visit-faculty-health) and [transportation lot list](https://uwaterloo.ca/sustainable-transportation/lots-and-rates) corroborate the visitor and permit entrances and separate University Club parking.
- Street-level checks covered the [two Fed walks](https://www.google.com/maps/@?api=1&map_action=pano&pano=eTFp5ewfs4LHxi41KhEwTg&heading=45&pitch=-8&fov=75), [hydrant and block pavers](https://www.google.com/maps/@?api=1&map_action=pano&pano=DvcXomwzzHj58asnnH5O9g&heading=196.71&pitch=-10&fov=75), [M pylon and swing gates](https://www.google.com/maps/@?api=1&map_action=pano&pano=a0NwiRLze-nZM4DLwFH_LQ&heading=149.36&pitch=-8&fov=75), [R reader and rough stone blocks](https://www.google.com/maps/@?api=1&map_action=pano&pano=a0NwiRLze-nZM4DLwFH_LQ&heading=340.19&pitch=-6&fov=75), [Ring Road direction board](https://www.google.com/maps/@?api=1&map_action=pano&pano=a0NwiRLze-nZM4DLwFH_LQ&heading=78.76&pitch=1&fov=11) and [lamp brackets](https://www.google.com/maps/@?api=1&map_action=pano&pano=av_kyAl9gAh0_yjK8ffo1Q&heading=73.87&pitch=-9&fov=75). These were local visual references. Geometry, lettering and markings are authored separately. The photographed R gate shows a full lot. In game the arms stay raised and there is no permit or payment simulation.

### Vertical registration

[NRCan 2018 Lake Erie lidar](https://open.canada.ca/data/en/dataset/7069387e-9986-4297-9f55-0288e9676947) was sampled around the pavement, verges and car parks. The first two rows below are readings and approximate offsets in metres above the game's Davis datum of 333.68 m. The last row is the resulting game height at the pavement, before the 14 mm asphalt finish. Local offsets preserve the existing building thresholds.

| Station in campus metres  | Fed ramp | West of M | R bend | M drive | Health walk | Eastern tie |
| ------------------------- | -------: | --------: | -----: | ------: | ----------: | ----------: |
| Survey near centre line   |     8.05 |      7.58 |   6.81 |    6.06 |        5.69 |        5.17 |
| Local offset subtracted   |     8.05 |      7.50 |   6.67 |    5.97 |        5.67 |        5.17 |
| Approximate centre height |     0.00 |      0.08 |   0.14 |    0.09 |        0.02 |        0.00 |

Use the individual cross sections in `src/north-grade.js` when extending the terrain. For a later campus-wide datum conversion, taper out the offset over M and R together with the Fed and Health thresholds. The current terrain preserves the surveyed hollows and bank directions with reduced relief at the transitions. The Columbia berm returns to the existing flat street. The PAC lawn previously protruded above the southern row of M. Its outer two stations now end at z −292.798.

### Offline checks

`test/north-ring.test.js` probes both traffic lanes and the outside bus wheel tracks, drives through the reader and around the club island, checks the southern stalls and walks the Fed–Health connection in both directions. Supplementary local geometry comparisons used the packed Fed, Health and Hallman shells. The flat-shaded inspection views omit legible sign textures, foliage and the gameplay lighting.

The first sector's isolated geometry check counted 10,239 triangles, excluding existing tree assets and the five sign planes. It found no collapsed faces and no same-facing coplanar overlap above 0.00003 square metres at four-decimal plane precision. Using the grade breaks along each stripe instead of independently splitting both paint triangles, and omitting the road gutter from parking edges, saved 3,256 triangles on the pre-fixture geometry. Lighting, grates and signs reuse the campus materials and one 96 × 96 drain tile. No browser timing data was taken.

### Parked vehicles

The 2024 orthoimage shows the heaviest use on the east side of R and towards the Health buildings in M. The game uses a lighter spread of 17 cars in R, 14 in M and the one pictured beside the Club island. Models and colours are illustrative. Each uses the existing instanced sedan or SUV and its distance mesh. The earlier 167 network IDs remain unchanged.

Each parked car follows the plane of its four tyre contacts. The maximum residual from this fit is 3.2 mm. The north Ring test casts down onto the actual pavement at each wheel and verifies that the four corners clear the paint. The shared driving test exercises entering, departing and leaving each bay.

## Hallman bus shoulder, Ring Road and the Columbia entrance

The two arms meet one through street. A single continuous pavement now runs under all five approach lanes. The north curb turns into each arm, with the rounded median pulled back from the through lanes. Ring Road's centre stripe ends at the two outside stop bars. The older third inbound lane is hatched out. The west crossing is about two metres west of the walk it serves.

- The same 2024 city orthophoto and the [satellite view](https://earth.google.com/web/@43.474260,-80.546105,340a,177d,35y,333.43h,0t,0r) give the curb traces and median widths. The [approach from Columbia](https://www.google.com/maps/@?api=1&map_action=pano&pano=YpYiyDg3nKQyLjA5veiorw&heading=152.28&pitch=-7&fov=75), [median nose](https://www.google.com/maps/@?api=1&map_action=pano&pano=ou17fyiGY7O5hWeQ-FDhYw&heading=308.69&pitch=-7&fov=75), [crossing paint](https://www.google.com/maps/@?api=1&map_action=pano&pano=J4Qm8gcQtgyoEWHCqTBzUw&heading=221.83&pitch=2&fov=11) and [direction board](https://www.google.com/maps/@?api=1&map_action=pano&pano=ou17fyiGY7O5hWeQ-FDhYw&heading=188.77&pitch=2&fov=11) resolve the shoulders, sign faces, staggered benches and planters. Apparent sizes, paint weathering and tree species are estimates.
- [Kinesiology directions](https://uwaterloo.ca/kinesiology-health-sciences/events/kinesiology-lab-days/directions) identify the unloading zone. [Hallman access information](https://uwaterloo.ca/accessibility/catalogs/building-accessibility/lhi-lyle-s-hallman-institute-health-promotion) and the two building thresholds constrain the south edge. The grade now flattens at the bus pocket while preserving the stairs up to 1816.
- [West approach](https://www.google.com/maps/@?api=1&map_action=pano&pano=DyS7u1JwUIS1DIRKotC-8w&heading=85.46&pitch=-4&fov=75) and [north approach](https://www.google.com/maps/@?api=1&map_action=pano&pano=phqcdWhk78OLRDNfdcLpog&heading=150.34&pitch=-5&fov=75) views show separate green bicycle markings, pedestrian lines and left turn lanes at Columbia. The geometry predates the [planned regional work](https://www.regionofwaterloo.ca/programs-and-services/roads-and-transportation/road-construction/construction-projects/columbia-street/). The rest of Columbia still has incomplete through roads beyond the adjacent median openings.
- The LiDAR centreline across Ring falls from roughly 5.18 m west of the entrance to 5.00 m and 4.75 m under its two arms, then 4.58 m at the east walk, all relative to Davis. The arms rise to about 6.27 m and 5.92 m at Columbia. Local offsets retain the existing Health landings and converge to flat at Columbia and at the east edge of this pass. This compresses the rise near Columbia. The profile retains both planting ridges and the median crown.

The north Ring tests follow the Ring lane centres and outside bus tyres, cast at 20 cm intervals across both former curb lines, check wheel clearance through each branch, and walk both Columbia sidewalks through the two Health doors in each direction.
