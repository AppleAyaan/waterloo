# Student animation and art references

## Motion capture

The data used in this project was obtained from mocap.cs.cmu.edu. The database was created with funding from NSF EIA-0196217.

The [CMU Graphics Lab Motion Capture Database](https://mocap.cs.cmu.edu/) permits inclusion in commercial products and prohibits direct resale of the motion data, including conversions. The source was Bruce Hahne’s [2010 MotionBuilder BVH conversion](https://github.com/una-dinosauria/cmu-mocap/blob/master/READMEFIRST.txt) of [subject 16](https://github.com/una-dinosauria/cmu-mocap/tree/master/data/016). Only the retargeted performance is embedded in the student and pedestrian models.

| Performance | Trial | Frame interval at 120 Hz | First foot in take | In-game stride |
| --- | --- | --- | --- | --- |
| Easy walk | [16_58](https://github.com/una-dinosauria/cmu-mocap/blob/master/data/016/16_58.bvh) | 96–231 | Left | 1.41 m |
| Brisk walk | [16_21](https://github.com/una-dinosauria/cmu-mocap/blob/master/data/016/16_21.bvh) | 152–266 | Left | 1.58 m |
| Jog | [16_35](https://github.com/una-dinosauria/cmu-mocap/blob/master/data/016/16_35.bvh) | 50–146 | Right | 2.16 m |
| Run | [16_46](https://github.com/una-dinosauria/cmu-mocap/blob/master/data/016/16_46.bvh) | 19–101 | Right | 2.82 m |

The conversion adds a calibration T-pose at frame zero. It is excluded from the clips. Each extraction blends adjacent capture samples on both sides of the cut and closes on the same pose. The jogging and running takes are shifted half a cycle to match the left heel strike of both walks. Root travel drives distance measurements only. The actual player displacement after collision advances the phase, so the clip slows when pushing against a wall.

I checked steering and deceleration against [16_51](https://github.com/una-dinosauria/cmu-mocap/blob/master/data/016/16_51.bvh) and [16_57](https://github.com/una-dinosauria/cmu-mocap/blob/master/data/016/16_57.bvh) and compared stride and torso motion with the [KinemIQ and Quaternius CC0 library](https://github.com/Kinemiq/free-game-animations). Their reference clips are not shipped. Braking, banking, pivot steps and the timing of the transition into an idle are tuned in game. The scooter uses independent wrist, finger and leg contacts.

## Rig and mesh

The original [Tevy Casual Walker](https://tevy.dev/models/casual-walker) v1 LOD0 and LOD2 models are CC0. They supply the student’s 55-joint rig, pedestrian mesh and source idle, glance and wave performances. The stance, shoulders, hands and leg skin weights were adjusted. The original inner thigh had vertices reaching across the opposite leg. The corrected meshes separate the two legs below the crotch and smooth the damaged area. The crowd uses one 1,799-triangle skin with shared texture maps and coat-specific vertex colours.

## Verification

Run `node --test test/student-rig.test.js test/pose.test.js test/motion.test.js test/campus-routes.test.js`. These offline checks load the actual meshopt-compressed skins, verify joint coverage and loop closure, sample the soles after skinning, check hand and deck contacts, exercise braking and pivots, and follow routes in both directions. The Blender contact sheets were reviewed from the front, side and rear. Small errors remain possible during blends and on steps. Ground adaptation samples the walking surface at each ball of the foot and ignores level changes over 19 cm.
