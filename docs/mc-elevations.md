# Mathematics and Computer

The [Blender scene](../models/MC.blend) is in campus metres. Keep the maths landings, the cut through the ground under the bike stair and the hinged entrance pairs on the same coordinates when adjusting the lower floors.

## Survey and photographs

The [satellite plan](https://www.google.com/maps/@43.4720,-80.5439,19z/data=!3m1!1e3) and [oblique view from SLC](https://earth.google.com/web/@43.4720303,-80.54404421,339a,144d,35y,63.435h,67t,0r/) locate the stair shoulders and the roof plant. The 2018 Lake Erie LiDAR gives a typical main roof height of about 21.6 m and a plant roof near 25.9 m above the west walk after registration to the campus model. The parapet hides the roof membrane from the path.

| View | Details |
| --- | --- |
| [SLC walk](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=43.4719318%2C-80.5445811&heading=66.59&pitch=21&fov=75&pano=lNDViJZ-K1wVYWZOaLAN-Q) and [north face](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=43.4724156%2C-80.5443769&heading=85.15&pitch=36&fov=75&pano=_YZBpTLNfMQ_Xneqf9TV6w) | Folded white sunshades, bronze sills, dark frame recesses and the flutes on the core |
| [Math link](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=43.4716793%2C-80.5442234&heading=29.23&pitch=9&fov=75&pano=5rkxwnwG5cTmHvrA7uPmsg) and [eastern entrance](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=43.4719566%2C-80.5433757&heading=225.64&pitch=8&fov=75&pano=4gDA2lkKNtYAkJ_PZt0apg) | Brick base, cast soffits, door heights and the contrasting stair finishes |
| [Faculty image](https://uwaterloo.ca/math/sites/default/files/uploads/images/math_and_computer_building_1_0.jpg) and [pink tie](https://commons.wikimedia.org/wiki/File:UW-MathFaculty-PinkTie.jpg) | Knot, folded edges and hang against the core |
| [Daily Bulletin](https://bulletin.uwaterloo.ca/2007/may/14mo.html) | Graduating classes and the Alumni Lane marker |
| [Heritage Minute](https://www.youtube.com/watch?v=LPqVhtGga0w&t=7s), [Faculty tour](https://www.youtube.com/watch?v=MdxYAg8QEA8&t=66s) and [M4 walk](https://www.youtube.com/watch?v=LYgn4ss_a7Y&t=24s) | West brickwork, scale of the roof and sightlines along the neighbouring construction |

The service door at the bottom of the bike stair is closed. Its jambs and opening belong to [the stair assembly](../src/rock-steps.js). Moving the tower wall down through this opening would cover the door. The sign's smaller lettering, individual blinds, changes in the concrete finish and folds in the tie are reconstructions.

## Material coordinates

The [concrete finish](../src/mc-envelope.js) reads a 2.4 m UV grid. Each surface type has its own U offset in multiples of 64. Use 1 for a cast face, 2 for a ribbed face, 3 for a soffit and 4 for a porch. Preserve the full UV range during export. Each office light uses the fractional part of its UV pair for the glass and the integral part to select a blind. Each opening has a separate reveal and a folded metal shade section. The entire fabric of the tie uses a single UV square.
