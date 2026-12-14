# Streets by the handcrafted buildings

The street pass covers whole OpenStreetMap road segments within 270 m of a model anchor or 160 m of a replacement footprint. All of King Street North from Columbia to the Uptown model is included to maintain continuous cycling routes. The current export covers 34.8 km. Roads outside that area retain the lightweight tile renderer. The map and vehicle routes still use the original centre lines.

The export matches nearby parallel sections of the [city road inventory](https://services.arcgis.com/ZpeBVw5o1kjit7LT/ArcGIS/rest/services/Roads/FeatureServer/0) to infer lanes and directions. It uses [cycling infrastructure](https://services.arcgis.com/ZpeBVw5o1kjit7LT/ArcGIS/rest/services/CyclingInfrastructure/FeatureServer/0) for bike lane treatments and [active sidewalks](https://services.arcgis.com/ZpeBVw5o1kjit7LT/ArcGIS/rest/services/Sidewalks/FeatureServer/0) to fill gaps. Widths, corner radii and paint are estimates. The [King and University model](laurier.md) supplies its own curbs, crossing decals, signal heads and median. Its four approaches meet the generated roads at measured end sections.

## Regenerate

Use Node with the project dependencies installed, Python 3.10 or later, NumPy and Shapely 2.1 or later. From the repository root run

```sh
python3 scripts/city-streets.py
node --test test/city-streets.test.js
```

The script reads the same building and road cuts as the game through `scripts/street-source.mjs`. The first run fetches the three city inventories into `.refs/street-data/`. Move that cache aside to refresh them. The inputs in `scripts/street-controls.json` come from [OpenStreetMap contributors](https://www.openstreetmap.org/copyright) under ODbL. Each row records campus x and z in metres and a flag. For marked crossings the flag denotes ladder or zebra markings. For stops it gives the direction along the way, with zero for an unspecified direction. Review these points after changing the base map.

Commit `src/street-tiles.json` and `public/city/streets/` together. Polygons use local two-centimetre units. A geometry hash identifies the replaced ways even when tile row order changes. Path segments cut at a crossing keep their off-road ends. If a street file fails to load the game renders the original ways. Paint, cycle tracks and curb strips share one extra draw per visible street tile. Tiles with bike stencils use one more batch that shares the junction atlas. King uses separated asphalt lanes to the north and raised tracks south of University. The generated track heights are visual details. The surveyed junction and its tracks through King Street Residence have walkable raised decks.

## Inspect

Walk all four crossings at King and University, then head south to the median at King Street Residence. Check the street joins at Sunview, Hazel and Albert, the slope north of University on Sunview, the median at Westmount and Columbia and the rail crossing in Uptown. Check at eye height and from a distance. A sloped depth bias on the city paths can obscure paint even when the geometry is lower than the street.

## Generated buildings

Each tile uses one indexed mesh with bay and floor coordinates. The entrance is part of the same wall surface as the masonry and windows. It is a visual entrance on the existing collision outline. Generated buildings have no interiors.

For the mix of siding, brick, mullions and service doors, compare the [Northdale houses](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=43.4770929%2C-80.5279885&heading=342.15&pitch=3&fov=75&pano=c5E0aH5aCXTlJhetvniMuA), [Hazel apartments](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=43.4756875%2C-80.5285112&heading=260.81&pitch=2&fov=75&pano=JHxLOu_zLyfcD5F_23n6Xw), [King storefronts](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=43.4767213%2C-80.5250799&heading=35.52&pitch=4&fov=75&pano=ms-VLrB2YPv0UMRpphqPig) and [taller residences](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=43.4778737%2C-80.5253413&heading=33.77&pitch=17&fov=75&pano=3l7dH-LQw8ot4_KNlXmleQ). The atlas reuses the game's Columbia and Caroline textures and material scans. Run `node scripts/city-facades.mjs` with Chrome and cwebp to build both sizes.

The sparse profiles match OpenStreetMap uses, levels, materials and entrances to footprints. Where a reliable roof section could be fitted, the [CanElevation point clouds](https://canelevation-lidar-point-clouds.s3.ca-central-1.amazonaws.com/pointclouds_nuagespoints/ON/Lake_Erie_2018/1km175380481302018LLAKEERIE.copc.laz) supply ridge and eave heights. Elsewhere the renderer estimates the roof from height and span and chooses a street-facing door. Short inferred walks connect unobstructed entrances to nearby sidewalks.

Run `python3 scripts/city-profiles.py --points <cells> <extract.osm> ...` with the same local extracts and survey cells, then regenerate the street layer. Full coverage of the reference files matters because the profile script replaces the JSON. Check the joins and packed roof coordinates with `node --test test/city-buildings.test.js test/city-streets.test.js`.
