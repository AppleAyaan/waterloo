# Player animation and art references

## Motion capture

The data used in this project was obtained from mocap.cs.cmu.edu. The database was created with funding from NSF EIA-0196217.

The [CMU Graphics Lab Motion Capture Database](https://mocap.cs.cmu.edu/) permits inclusion in commercial products and prohibits direct resale of the motion data, including conversions. The source was Bruce Hahne’s [2010 MotionBuilder BVH conversion](https://github.com/una-dinosauria/cmu-mocap/blob/master/READMEFIRST.txt) of subjects [7](https://github.com/una-dinosauria/cmu-mocap/tree/master/data/007), [8](https://github.com/una-dinosauria/cmu-mocap/tree/master/data/008) and [16](https://github.com/una-dinosauria/cmu-mocap/tree/master/data/016). Only the retargeted performance is embedded in the student and pedestrian models.

| Performance | Trial | Frame interval at 120 Hz | First foot in take | In-game stride |
| --- | --- | --- | --- | --- |
| Easy walk | [07_01](https://github.com/una-dinosauria/cmu-mocap/blob/master/data/007/07_01.bvh) | 55–185 | Left | 1.47 m |
| Brisk walk | [08_06](https://github.com/una-dinosauria/cmu-mocap/blob/master/data/008/08_06.bvh) | 71–179 | Left | 1.64 m |
| Jog | [16_35](https://github.com/una-dinosauria/cmu-mocap/blob/master/data/016/16_35.bvh) | 50–146 | Right | 2.16 m |
| Run | [16_46](https://github.com/una-dinosauria/cmu-mocap/blob/master/data/016/16_46.bvh) | 19–101 | Right | 2.82 m |

The conversion adds a calibration T-pose at frame zero. It is excluded from the clips. Each extraction blends adjacent capture samples on both sides of the cut and closes on the same pose. The jogging and running takes are shifted half a cycle to match the left heel strike of both walks. Root travel drives distance measurements only. The actual player displacement after collision advances the phase, so the clip slows when pushing against a wall.

I checked steering and deceleration against [16_51](https://github.com/una-dinosauria/cmu-mocap/blob/master/data/016/16_51.bvh) and [16_57](https://github.com/una-dinosauria/cmu-mocap/blob/master/data/016/16_57.bvh) and compared stride and torso motion with the [KinemIQ and Quaternius CC0 library](https://github.com/Kinemiq/free-game-animations). Their reference clips are not shipped. Braking, banking, pivot steps and the timing of the transition into an idle are tuned in game. The scooter uses independent wrist, finger and leg contacts.

## Rig and mesh

Four original clothed adults were shaped and fitted in Blender 5 with [MPFB 2.0.18](https://extensions.blender.org/add-ons/mpfb/). The [MakeHuman core assets are CC0](https://static.makehumancommunity.org/about/license.html). The [MakeHuman System Assets pack](https://static.makehumancommunity.org/assets/assetpacks/makehuman_system_assets.html) supplied the following source pieces. All four use the `low-poly` eyes.

| Editable source | Base skin | Hair, brows and eyes | Garment base and footwear |
| --- | --- | --- | --- |
| [Student.blend](../models/Student.blend) | `young_caucasian_male` | `short01`, `eyebrow002`, `brown` | `male_casualsuit05`, `shoes05` |
| [Player-2.blend](../models/Player-2.blend) | `young_asian_female` | `ponytail01`, `eyebrow004`, `brownlight` | `female_casualsuit01`, `shoes06` |
| [Player-3.blend](../models/Player-3.blend) | `young_african_male` | `afro01`, `eyebrow008`, `brown` | `male_casualsuit01`, `shoes01` |
| [Player-4.blend](../models/Player-4.blend) | `young_asian_male` | `short02`, `eyebrow003`, `brown` | `male_casualsuit06`, `shoes04` |

Each Blender scene contains four packed texture maps, separate pieces for editing and seven actions. Select the armature to switch actions. The [Tevy Casual Walker](https://tevy.dev/models/casual-walker) v1 CC0 asset supplies the shared 55-joint rig and the source idle, glance and wave performances. Players, peers and pedestrians all wear the fitted MakeHuman meshes.

The field coat, ringer tee, button-down shirt and sage tee were tailored to the common shoulder and elbow pivots. The hands were refitted to the wrist and finger pivots, the pants and cuffs adjusted for stance, and the ponytail weighted to follow the head with some restraint at the shoulder. The jackets and jeans use a woven detail layer from [Poly Haven Denim Fabric 06](https://polyhaven.com/a/denim_fabric_06). The inner shirt and tees use [Poly Haven Knitted Fleece](https://polyhaven.com/a/knitted_fleece). Both material sets are [CC0](https://polyhaven.com/license).

| Close asset | Triangles | Size, KiB | Distant asset | Triangles | Size, KiB |
| --- | ---: | ---: | --- | ---: | ---: |
| `student.glb` | 18,516 | 1,147 | `walker.glb` | 3,040 | 145 |
| `player-2.glb` | 17,498 | 1,040 | `walker-2.glb` | 3,040 | 140 |
| `player-3.glb` | 18,816 | 1,151 | `walker-3.glb` | 3,040 | 141 |
| `player-4.glb` | 19,532 | 1,087 | `walker-4.glb` | 3,037 | 133 |

Sizes are rounded up. Each glTF has one opaque and one cutout material. The close mesh uses a 2,048² albedo atlas, 512 × 768 hair and brows, a 1,024² normal map and a 512² packed occlusion, roughness and metalness map. The distant skin retains a 512² colour atlas and 128 × 192 hair and brows. Colour textures use sRGB KTX2. The surface maps use linear KTX2. The meshes use meshopt compression.

All eight exports share the same position quantization bounds, joint order and inverse bind matrices. A normalized unsigned byte `_CLOTH` mask marks outerwear on the opaque geometry. It leaves skin, eyes, pants, shoes and the field jacket's inner layer untouched. The button-down shirt and trousers share a continuous mesh, so their mask splits at the UV seam. The cutout atlas places the hair in the top two thirds and the brows below. The hair shader keeps the brow colour and alpha mask intact. It uses the median brightness of each source texture to preserve light and dark strands across the six shades.

## Gestures and seats

[Actor contacts](../src/actor-contacts.js) contains the key poses for two mirrored reaches and a recoil. I compared wrist paths and the posture at extension against `Punch_cross_right_2`, `Punch_jab_left_2` and `Hit_to_the_chest` in [KinemIQ’s free animation pack](https://github.com/Kinemiq/free-game-animations), based on the Quaternius Universal Animation Library under CC0. The original references start in guard or already reacting. The game starts each gesture in the active locomotion pose and blends back into it. The two feet retain the underlying animation's contacts during a shift in weight. The shared contact time is 270 ms. When an action is interrupted, the next pose blends from the last animated frame over 137 ms.

The seated postures use `Idle_sitting`, `Action_sit_down` and `Action_stand_up_from_sitting` from the same pack for the hip drop, forward lean and hand placement. The seat origin is the cushion surface directly beneath the hips. The train cushion is 445 mm above its floor. The driver uses the live [vehicle layout](../src/car-layout.js), including pedal, wheel centre, grip radius and axis. Both palm frames turn with the rim. The reference steering torus has a 175 mm centre radius and a 17 mm section radius. A contact sheet in Blender checked the hand silhouettes at centre, left and right lock. The solver constrains the palm and wrist. Small intersections between individual fingertips and the rim are still possible.

## Outfit fitting

![The character creator showing the third character wearing the first character’s field jacket](views/character-creator.jpg)

The creator uses the same rig for preview and play. The first 24 appearance IDs preserve each original character and its six fabric choices. Three more blocks of 24 select the other outfits in cyclic order. These 96 combinations keep the original hair colour. Each of the five additional hair colours repeats those 96 combinations. The room transmits one integer from 0 to 575.

Only full models carry all seven animation clips. If the selected character’s full model fails to load, the game borrows another full rig and can display the selected character’s distant mesh while it retries. It saves the selection only when the player presses Play.

For a mixed outfit, the head, eyes, hair and skin texture come from the chosen character. The outfit supplies the sleeve length, exposed arms, jeans and shoes. The opaque atlas reserves the upper left for skin. The neck is closed on both sides of the join at normalized mesh heights 0.589 and 0.613. The fitter interpolates joint weights there and stitches the two rings in angular order. Keep those planes, atlas regions and the shared skeleton aligned when re-exporting the close and distant models. The library reuses each fitted mesh across colours and players.

## Verification

Run `npm run creator` against a running dev server for outfit and hair controls, saved profiles, interrupted downloads and private invites. Run `node --test test/actor-contacts.test.js test/appearance.test.js test/student-rig.test.js test/pose.test.js test/motion.test.js test/campus-routes.test.js`. The offline tests use the compressed assets to check pose preservation across detail changes, joint coverage, loop closure, sole placement after skinning, scooter contacts, braking, pivots and campus routes.

Blender contact sheets were checked from the front, side and rear after decoding the packed game meshes. A separate check sampled twelve phases of the walk on all eight skins. The lowest vertex was between −4 and +14 mm from the floor before inverse kinematics. This sample covers the flat walk cycle. Small errors remain possible during blends or on steps. Ground adaptation samples the walking surface at each ball of the foot and ignores level changes over 19 cm.
