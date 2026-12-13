# Laurel Trail and the south Plaza crossing

Two separate routes reach the east side of the ION right of way here. The short route leaves the Ring Road zebra beside Carl Pollock Hall and crosses both tracks into the service drive at the south end of University Shops Plaza. The second follows Laurel Trail to the divided crossing on University Avenue West. The west end of that crossing includes a pedestrian refuge and a parallel cycling lane. The fence turns in at each gate.

## Survey and photographs

- The kerbs, refuge, painted edges, bends and access paths follow [Waterloo's spring 2024 orthophotography, layer 44](https://maps.waterloo.ca/arcgis/rest/services/Public/Public_Imagery_Current/MapServer/44). The painted lanes and gate corners were compared against the August 2025 Google Earth views of the [trail](https://earth.google.com/web/@43.47164313,-80.53916978,332a,180d,35y,-26.56h,0t,0r), [south access](https://earth.google.com/web/@43.47122578,-80.53854204,332a,100d,35y,-26.56h,0t,0r) and [University Avenue](https://earth.google.com/web/@43.47094156,-80.5379438,332a,122d,35y,-26.56h,0t,0r).
- Street-level references include the [footpath beside the plaza](https://www.google.com/maps/@?api=1&map_action=pano&pano=X6wLFZ2zbmTI-9z2Tqgb2w&heading=70&pitch=-2&fov=75), [outer railings and hydrant](https://www.google.com/maps/@?api=1&map_action=pano&pano=u2OygBiZzSOK1rHRDQ2uIg&heading=303&pitch=-3&fov=75), [traffic signals](https://www.google.com/maps/@?api=1&map_action=pano&pano=1SFqIEW_oIHS0R9p_A4_bw&heading=32&pitch=-4&fov=75), and [view along the tracks](https://www.google.com/maps/@?api=1&map_action=pano&pano=f0MG_MP2PCw_aGkqdZRxbg&heading=295.48&pitch=-6&fov=75). The dry trench, chain mesh, streetlights and sign graphics use game geometry and materials.
- [NRCan elevation data](https://open.canada.ca/data/en/dataset/7069387e-9986-4297-9f55-0288e9676947) guided the shoulder, bank and tree heights. The east terrace keeps the store thresholds. The grade returns to the existing level crossing datum on University Avenue. Curb heights, mast lengths and individual tree positions are estimates.

## Integration

The origin in `src/university-rail.js` is at game coordinates (408.5, 175.36). The local r axis points towards the shops and s increases along the tracks towards Waterloo Park. The plaza walk is nearly perpendicular to the tracks. University sits on a skew, so its rail slots follow the actual train curves while the ends of the slab follow the two sidewalks.

The gate animations use the game's ION schedule. The service clock wraps during the University crossing. Each gate uses the closest occurrence of the train passage, so the boom stays down across the clock change. Signal phases approximate the road sequence around the simulated trains. The corridor connects to the previous streets at the pedestrian bridge and east of the median. The other University Avenue blocks and the approach beyond the southern fence tails are separate sections.

Run `node --test test/university-rail.test.js test/track-crossings.test.js test/traffic.test.js` to check crossings in both directions, a complete train cycle, lane clearance, pedestrian routes, the Ring Road bus turning envelope and vehicle spacing at startup.
