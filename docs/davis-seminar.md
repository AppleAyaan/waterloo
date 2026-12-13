# Davis Centre Library classroom 1568

The university’s October 2023 ground-floor plan (037DC, floor 01) places two short passages on opposite sides of the 1569 and 1570 washrooms. Enter through either 1826B by the board or 1826C at the other end of the room. A separate pair of leaves inside leads only to a shallow recess marked 1568D, beside the stair enclosure. The washrooms and adjoining 1568A have closed fronts.

The [library floor map](https://lib.uwaterloo.ca/web/clickable-floor-plans/davis-center-main-floor), [KWLUG directions](https://kwlug.org/node/1455) and [photograph from the corridor](https://kwlug.org/sites/default/files/2025-09/dc-corridor.jpg) locate the route from the library entrance. The three-line hanging sign, dark glazed door frames and intervening row of carrels help distinguish it from the study rooms.

The [university photograph of 1568](https://uwaterloo.ca/lib/sites/default/files/uploads/images/dc1568.png) shows light worktops in groups and a longer bank, dark task chairs, lowered shades, exposed services, a suspended projector, an AV cart and an adjustable chalkboard. The [library inventory](https://uwaterloo.ca/lib/about/policies-and-guidelines/bookable-spaces-libraries) gives a capacity of 45. The model uses a movable meeting arrangement with 30 chairs including the instructor. Fourteen have accessible stand points on the two long aisles. The precise furniture spacing, equipment heights and poster details are estimates. Lowered shades cover the solid facade behind them.

## Verification

Run `node --test test/davis-seminar.test.js`. The checks trace the route from 1512, the two approaches past the washrooms, the room aisles and the door into the recess in both directions. They check the actual meshes at each door, all 30 chair pans, every sit and return point and the projector sightline. The chairs share instanced geometry with a separate upholstery material. The room detail has a 52 m visibility limit. Run `node scripts/lighting/capture.mjs davis` after changing the room or lighting.
