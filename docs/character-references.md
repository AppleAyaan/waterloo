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

## Character creator

![The Body tab with a female character and two rows of unlabelled skin swatches](views/character-creator.jpg)

The preview and the character on campus share a skeleton and the same renderer. The editor borrows the player while the world is paused. Pressing **Play** puts that rig back in the scene, saves the profile in the browser and joins the room. A private invite follows the same sequence.

| Tab | Options |
| --- | --- |
| Body | Male or Female, six builds, six face presets per sex, five face shapes, twenty skin swatches and six complexions |
| Body → Edit | Five settings each for shoulders, chest, arms, waist, hips and legs |
| Face | Five eye shapes, ten eye colours, an optional right-eye override, six noses, five jaws and four lip shapes |
| Hair | Seventeen styles including shaved, twenty colours, five dye styles, ten secondary colours, twelve brows and eight facial hair options |
| Details | Five eyeliner styles, ten eye shadow options, five blush options, ten lip colours, seven face art options and five scar options |
| Gear | Six headwear options, ten headwear colours, nine eyewear options, six earring styles, six piercings and ten accessory finishes |
| Outfit | Four MakeHuman outfits, twenty top colours, nine fabric patterns and ten choices each for pattern colour, trousers and shoes |

**Edit** beside Build opens the proportion controls. Each adjustment starts at **Default**, relative to that build. **Reset build** or switching builds clears all six adjustments together. Changing sex or clothing keeps the selected build and its adjustments. Hold the split-screen button to see the character you started with at the same camera angle and zoom. Release it to return to the current selections. The circular arrow restores the complete starting appearance.

![Full-body view of the build adjustments](views/character-build.jpg)

The secondary colour appears when a dye style or fabric pattern uses it. Headwear and accessory colours appear after you choose a matching item. The skin palette uses numbered screen-reader labels with no visible names or tooltips.

![A close view of the Hair tab and two-colour hairstyle](views/character-hair.jpg)

![Headwear, glasses and jewellery in the Gear tab](views/character-gear.jpg)

### Saved profiles and rooms

The first 576 appearance IDs remain readable. The creator converts those original actor, clothing and hair combinations into editable settings. [The trait table](../src/traits.js) preserves the original numeric encoding for all looks that fit the first editor. New options use `v2.` followed by 42 lowercase base-36 digits, one per control in a fixed order. The room checks the version, length and every selection against its allowed range before relaying the profile. The code selects local assets. Keep existing indices and the numeric radices stable when adding options.

### Mesh fitting

[The portrait builder](../scripts/characters/build.mjs) uses the MPFB HM08 adult mesh and MakeHuman targets for the six head bases and 20 feature variations. It fits the System Assets hair, high-poly eyes and eyebrows to each base using their MakeClothes vertex weights. It packs the cutouts into one KTX2 atlas. The first three faces for each sex use those original bases. The remaining three blend pairs of bases with matching weights on the hair, eyes and brows. MakeHuman asset sources and licences are listed under [Rig and mesh](#rig-and-mesh).

[Gear](../src/gear.js) shapes six additional cuts from the existing hair meshes, tucks hair under hats and places jewellery on the sculpted head using HM08 UV coordinates. [Eyewear](../src/eyewear.js) generates rims, bridges, temples and tinted lenses. These pieces need no additional model downloads. The most detailed combination of headwear, eyewear, earrings and a piercing adds 4,632 triangles up close or 1,268 at a distance.

The resulting [portrait.glb](../public/portrait.glb) is 1,964,972 bytes. The library contains 59,961 triangles across all choices and both detail levels. A single character uses one head with 8,660 triangles up close or 1,310 at a distance. The game selects just the active parts, applies the sculpt offsets and binds them to the head, neck and chest. It draws three skinned surfaces for a custom character. Those surfaces cover the skin, the clothes and the head details. Changing colours updates uniforms. Changing hair or eyewear keeps the fitted body and clothes.

The outfit supplies the sleeve length, exposed arms, trousers and shoes. The opaque atlas reserves its upper left for skin. [The fitter](../src/wardrobe.js) cuts the neck at normalized mesh heights 0.589 and 0.613, interpolates joint weights and stitches the rings in angular order. Keep these planes, atlas regions and the shared skeleton aligned when re-exporting the close and distant models. The two resolutions use the same live pose, including when a full model finishes downloading during play.

[Body fitting](../src/physique.js) starts from the source meshes on every change to proportions. Skin and fabric share a continuous fit, with the cuffs, ankles and neck seam held in place. The preview moves the arms slightly away from the sides to keep the waist visible. While the selected body or outfit is unavailable the preview hides the previous model and disables Play.

Only full models carry all seven animation clips. If a full model is missing, the player can borrow a compatible rig and use the distant surfaces. If the portrait library fails to load, the creator still supports sex, outfit and top colour. **Retry** restores all controls after the library loads.

### Rebuilding the portrait library

The checked-in asset works with the ordinary game install. To regenerate it, use MPFB 2.0.18, the MakeHuman System Assets pack and Basis Universal 1.16.3. Set `MPFB_DATA` to the extension directory containing `3dobjs/base.obj` and `targets`. Set `MH_ASSETS` to the unpacked directory containing `hair`, `eyebrows` and `eyes`. Set `BASISU` to the compressor executable if it is not on the path. Run the following from the repository root.

```sh
npm install --no-save --no-package-lock --prefix scripts/characters \
  @gltf-transform/core@4.5.1 @gltf-transform/extensions@4.5.1 \
  meshoptimizer@1.3.0 sharp@0.35.6
node scripts/characters/build.mjs
node --test test/appearance.test.js
```

## Verification

Run `npm run creator` against the dev server for the editor, build resets, comparison, profile, private invite and delayed or interrupted downloads. Run `npm run friends` to check a customized player from a second browser. The offline tests in `npm test` compare restored builds against fresh rigs at both detail levels and exercise every head and garment pairing in motion. They also check feature targets, colour uniforms, accessory geometry, independent player materials, older IDs, pose preservation, joint coverage, foot placement, scooter contacts and campus routes.

Blender contact sheets were checked from the front, side and rear after decoding the packed game meshes. A separate check sampled twelve phases of the walk on all eight skins. The lowest vertex was between −4 and +14 mm from the floor before inverse kinematics. This sample covers the flat walk cycle. Small errors remain possible during blends or on steps. Ground adaptation samples the walking surface at each ball of the foot and ignores level changes over 19 cm.
