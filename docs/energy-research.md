# Energy Research Centre

The map arrival is on the south walk from Mathematics 3. Go through both glazed door pairs to the lift and the west stair. The hall continues to Lot L. On the east side the stair has its own ground entrance at 1808 and joins the halls on levels 2 and 3. The shutter beside 1011 stays closed. The adjacent personnel door works, as do the two pairs of service doors facing north and south.

## Registration and sources

The [Waterloo Facilities floor plans](https://uwaterloo.ca/facilities/floor-plans) for building 048 are `048ERC_01FLR`, `048ERC_02FLR` and `048ERC_03FLR`. The three layouts share the lift, return stairs and column lines. The 40 ft scale bar spans 206.7 units in a 1,250-unit-wide sheet. The different sheet dates mean that some room uses may have changed.

The origin of [ERC.blend](../models/ERC.blend) is at campus X 102, Z −276. Blender X points east, Y north and Z up. Enable the survey collection for the plan, south and east projections of the [NRCan elevation returns](https://open.canada.ca/data/en/dataset/7069387e-9986-4297-9f55-0288e9676947). These are the only images in the source file. The geometry follows the stepped outline, the southwest overrun and the low northern lobby. The [spring 2024 Waterloo aerial](https://maps.waterloo.ca/arcgis/rest/services/Public/Public_Imagery_Current/MapServer/44) also shows the later solar array, bicycle pad, west dirt path and east service apron.

The existing M3 stair foot, Lot L walk, west lawn and east lane meet at local zero. The model uses a common 1.94 m downward shift from the airborne survey to keep these four joins. This compresses the rise across the forecourt. The three floors are at 0.050, 4.862 and 9.589 m, the roof membrane at 14.211 m and the tower coping at 18.536 m in the game.

- The [Lot L approach](https://www.google.com/maps/@?api=1&map_action=pano&pano=YTJn-opzDbK0pMa-FbGpSQ&heading=113.26&pitch=-7&fov=89) and [north return](https://www.google.com/maps/@?api=1&map_action=pano&pano=isuLHejfsl0KbjzmBxgFHw&heading=228.31&pitch=-19&fov=96) show the louvres, folded canopies and glazing.
- The [east loading apron](https://www.google.com/maps/@?api=1&map_action=pano&pano=ff6rkd5_Xg5nDr8pENFxFA&heading=174.79&pitch=22&fov=92) and [southeast corner](https://www.google.com/maps/@?api=1&map_action=pano&pano=kvOayWa2OzQylbo1_h7DeQ&heading=267.54&pitch=30&fov=102) establish the paired fans, shutter, office sash pattern and lower return of the white panels.
- The [south entrance](https://www.google.com/maps/@?api=1&map_action=pano&pano=iZp1xaTATFUeDmr2vAPMQw&heading=2.33&pitch=40&fov=95), [service doors](https://www.google.com/maps/@?api=1&map_action=pano&pano=IY_rvHvLOAy7hkiP0eHaeA&heading=333.01&pitch=-5&fov=80), [west tower](https://www.google.com/maps/@?api=1&map_action=pano&pano=tu1jJ_b4b3swyiSTTXhGzw&heading=111.36&pitch=14&fov=42) and [bike terrace](https://www.google.com/maps/@?api=1&map_action=pano&pano=iZp1xaTATFUeDmr2vAPMQw&heading=197.52&pitch=-8&fov=89) informed the stair screen, vestibule, ground-level ventilation, handrails and racks.

## Laboratories

The [opening bulletin](https://bulletin.uwaterloo.ca/2010/oct/04mo.html) places photovoltaics on the first floor. The [solar thermal lab guide](https://uwaterloo.ca/waterloo-institute-sustainable-energy/sites/default/files/uploads/documents/solar-thermal-research-lab.pdf#page=1) identifies 3009, the surface optics lab in 3004 and the roof test platform. The [fuel cell lab](https://uwaterloo.ca/fuel-cell-green-energy-lab/contact-us) identifies 3003 and 3023. Its [equipment photographs](https://uwaterloo.ca/fuel-cell-green-energy-lab/research/laboratory-equipment) and the [institute's course notes](https://uwaterloo.ca/waterloo-institute-sustainable-energy/sites/default/files/uploads/documents/lab-for-fuel-cell-and-green-energy.pdf#page=1) informed the instrument benches and teaching stations.

The bench fittings, equipment placement, signs, office furniture and seating are interpretations. The computer and seminar layouts in 2001 and 2006 are inferred from the rooms. The game allows access to research rooms for exploration irrespective of real access restrictions. The rooftop equipment is exterior detail.

## Checks

Run `node --test test/erc.test.js` for the six exterior entries, all 110 doorways in both directions, the M3 walk, both stair cores, the three lift stops, lab circulation, washroom approaches and 33 usable aisle seats. Rebuild the light volume with `node scripts/lighting/capture.mjs erc` after changes to the shell or the 335 lamps.
