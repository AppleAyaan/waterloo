# Village 1 and Ron Eydt Village

## Walk through the community centres

Choose **Village 1** on the map. Go in through the west doors by the front desk. Keep right for Mudie’s dining room and the doors to the south walk. Cross to the east side of the building for the games lounge, study lounge and east lobby. Outside, look for the house numbers on the brick ends and stair towers. You can walk under the elevated links between houses.

Choose **Ron Eydt Village** for the main entrance. Inside, follow the counter to the dining hall and REVelation, or take the south passage above the creek. The two doors beside the crossing lead out to the paths. The other exits face the north courtyard and east court.

Choose Mudie’s or REVelation directly on the map to arrive at the serving counter and order food.

The game models the common rooms and exterior approaches. Bedroom wings, service rooms and the private end of the enclosed link stay closed. Room furnishings and the arrangement behind the food counters are estimates.

## Editing and checking the models

* [Village 1 centre](../models/V1.blend) shares campus axes with its [north](../models/V1North.blend), [west](../models/V1West.blend), [south](../models/V1South.blend), [east](../models/V1East.blend) and [Orchard](../models/V1Orchard.blend) groups. Their 26 house footprints, stair enclosures and raised walks have separate collision boundaries.
* [REV](../models/REV.blend), [REV North](../models/REVNorth.blend) and [REV South](../models/REVSouth.blend) use one local grid rotated 14.6° to campus for the floor plans and doors. The exported geometry already incorporates the rotation.
* In Blender, enable **00 • Survey** in the Outliner. Use the orthographic top, front and right views to compare the mesh with the roof and ground returns. Gold marks building returns and green marks terrain. Heights have been shifted into the game’s local floor levels. The survey overlays stay out of both sets of runtime meshes.
* Public windows have clear panes with mullions inside the openings. The closed house bays use an atlas on the wall surface. For glazing, door hardware and house numbers, check both sides at walking height in the game. The game adds these materials, moving parts and signs at runtime.

## Reference material

The [Village 1 guide](https://uwaterloo.ca/campus-housing/residences/v1), [residence tour](https://www.youtube.com/watch?v=Xujr5fZSXPg) and [Ron Eydt Village guide](https://uwaterloo.ca/campus-housing/residences/rev) show the entrances, resident spaces and finishes. The model uses original geometry and artwork.

Building outlines, roof breaks and the grade between entrances use returns from the 2018 Lake Erie survey in Natural Resources Canada’s [CanElevation airborne point clouds](https://open.canada.ca/data/en/dataset/7069387e-9986-4297-9f55-0288e9676947). Contains information licensed under the [Open Government Licence – Canada](https://open.canada.ca/en/open-government-licence-canada).
