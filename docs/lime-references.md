# Lime scooter

The [University of Waterloo’s October 9, 2026 cycling update](https://uwaterloo.ca/sustainable-transportation/getting-to-campus/cycling) confirms that the Region and cities approved Lime after the Neuron acquisition. The University was still reviewing campus arrangements. [CityNews’ launch report and Region photograph](https://kitchener.citynews.ca/2026/09/29/lime-canada-e-bikes-e-scooters-roll-into-tri-cities/) and [Imprint’s campus reporting](https://uwimprint.ca/lime-e-scooters-and-e-bikes-begin-rollout-in-waterloo-region/) document the fall rollout. In-game scooter locations are gameplay choices. They do not establish actual parking permissions or current availability.

## Reference choices

- [Lime’s Seattle permit submission, page 8](https://www.seattle.gov/documents/Departments/SDOT/NewMobilityProgram/22.05.10%20Lime%20Seattle%20Permit%20Application_Redacted2.pdf#page=8) supplies Gen4 proportions. The wheelbase measures 39.9 inches, the tyres are 12 and 10 inches in diameter, and the footboard is 6.3 inches wide. The nominal envelope is 132 × 59 × 115 cm.
- The [Salford launch presentation, slide 5](https://blogs.salford.ac.uk/healthyactivecities/wp-content/uploads/sites/48/2022/10/E-scooters-in-Salford-Launch-2022-10-11-Lime.pdf#page=5) illustrates the swept bars, front suspension, twin hand brakes, enclosed brake routing and centre stand. The short visible housing runs down one fork leg into the hub.
- The [front-end designer’s project](https://www.dlentzportfolio.com/fullportfolio/lime-scooter-4th-generation-front-end-update) and the regional launch photo informed the green crossbar, forward lamp, brake levers, dark grips and green thumb control. The display uses original status artwork and a fictional inventory marking.
- [ITmedia’s side photographs](https://www.itmedia.co.jp/mobile/spv/2408/19/news154.html) and [Elscooterkarta’s fleet photograph](https://elscooterkarta.se/lime-elscootrar/) informed the removable battery on the down tube, white fork, narrow swingarms and enclosed rear mudguard. The model represents this Gen4 family. The exact Waterloo production revision, rake, panel offsets and local hardware options have not been measured.

## Asset and contacts

[Editable Blender scene](../models/Lime.blend) contains the Rider and Distance collections. The latter is hidden in the viewport. Scale is metres. The two packed images contain the original livery and the roughness and metallic channels. The [packed model](../public/art/lime-v1.glb) stores both scenes, Meshopt geometry and two 512 × 256 KTX2 atlases with mipmaps. The rider has 6,276 triangles in eight meshes. Distant parked scooters use a single 940-triangle mesh.

Load the GLB once with the shared Meshopt and KTX2 loader. Use [createLime](../src/lime-model.js) with the parsed GLTF result. Add its returned `root` to the rider or parking transform and call `dispose()` when removing that instance. The caller retains ownership of shared geometry, materials and textures.

- `update({ travel, steer, brake, ride })` takes cumulative signed travel in metres, steering radians positive left, and normalized brake and ride values. Ride zero deploys the stand. The two wheels use their individual radii. The steering assembly carries the front wheel, fork, controls and levers about one inclined axis.
- `createLime(gltf, { parked: true })` starts on its stand. Call `detail(distance, mobile)` with camera distance in metres. The parked mesh switches around 16 m on desktop or 10 m on mobile, with a metre of hysteresis on either side. Beyond 80 m or 50 m respectively, both meshes hide. The root remains available for external visibility controls.
- [Contact definitions](../src/lime-layout.js) use local +Y up, +Z ahead and +X left. The grip centre is at `limeGrip(side, steer, target)` where side is +1 left or −1 right. Add any palm or wrist offset in the rotated frame. The standing mat spans Z from −0.322 m to +0.120 m at Y = 0.145 m.
- Run `node --test test/lime-model.test.js` to decode the shipped GLB and check triangle budgets, face winding, duplicate faces, wheel contact, steering, stand travel, lamp independence and detail switching.
