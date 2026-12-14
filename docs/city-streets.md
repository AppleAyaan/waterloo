# Streets by the handcrafted buildings

The street pass covers whole OpenStreetMap road segments within 270 m of a model anchor or 160 m of a replacement footprint. The current export covers 34.6 km. Roads outside that area retain the lightweight tile renderer. The map and vehicle routes still use the original centre lines.

The export matches nearby parallel sections of the [city road inventory](https://services.arcgis.com/ZpeBVw5o1kjit7LT/ArcGIS/rest/services/Roads/FeatureServer/0) to infer lanes and directions. It uses [cycling infrastructure](https://services.arcgis.com/ZpeBVw5o1kjit7LT/ArcGIS/rest/services/CyclingInfrastructure/FeatureServer/0) for bike lane treatments and [active sidewalks](https://services.arcgis.com/ZpeBVw5o1kjit7LT/ArcGIS/rest/services/Sidewalks/FeatureServer/0) to fill gaps. Widths, corner radii and paint are estimates. The [King and University model](laurier.md) supplies its own curbs, crossing decals, signal heads and median. Its four approaches meet the generated roads at measured end sections.

## Regenerate

Use Node with the project dependencies installed, Python 3.10 or later, NumPy and Shapely 2.1 or later. From the repository root run

```sh
python3 scripts/city-streets.py
node --test test/city-streets.test.js
```

The script reads the same building and road cuts as the game through `scripts/street-source.mjs`. The first run fetches the three city inventories into `.refs/street-data/`. Move that cache aside to refresh them. The inputs in `scripts/street-controls.json` come from [OpenStreetMap contributors](https://www.openstreetmap.org/copyright) under ODbL. Each row records campus x and z in metres and a flag. For marked crossings the flag denotes ladder or zebra markings. For stops it gives the direction along the way, with zero for an unspecified direction. Review these points after changing the base map.

Commit `src/street-tiles.json` and `public/city/streets/` together. Polygons use local two-centimetre units. A geometry hash identifies the replaced ways even when tile row order changes. Path segments cut at a crossing keep their off-road ends. If a street file fails to load the game renders the original ways. Paint and curb strips share one extra draw per visible street tile.

## Inspect

Walk all four crossings at King and University, then head south to the median at King Street Residence. Check the street joins at Sunview, Hazel and Albert, the slope north of University on Sunview, the median at Westmount and Columbia and the rail crossing in Uptown. Check at eye height and from a distance. A sloped depth bias on the city paths can obscure paint even when the geometry is lower than the street.
