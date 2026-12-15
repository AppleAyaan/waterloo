# Basketball motion

Run `npm run basketball` and open [the PAC practice court](http://127.0.0.1:5191). Practice is local. You control the player with the ball, and a pass transfers control to the person catching it. A shot starts a new possession after the first rebound. Use **Moves** for repeat playback, slow motion, mirroring and scrubbing. Drag to orbit and scroll to zoom.

| Action | Keys |
| --- | --- |
| Chest, bounce or overhead pass | F, B, O |
| Jump shot | Hold Space and release at the gold mark |
| Pull-up, layup or dunk | I, L, K |
| Crossover, between the legs, behind the back | C, X, V |
| Front to back or inside crossover | Z, H |
| Attack, cut left or cut right | W, A, D |
| Spin left or right | Q, E |
| Hesitate, fake or pivot | S, G, T |
| Pause or reset | P, R |

`src/basketball.js` runs the possession in court-local metres. Supply two starting points, the rim centre and the unit vector pointing from the court to the backboard. Bind the two poses to the actors with `library.bind`. The controller works without the viewer or a WebGL renderer. Only the practice page currently calls `loadBasketball`.

The committed motion pack runs on the game's student skeleton. Source video, the CMU archive and the detector stay out of the client. The pack starts with the little-endian byte offset of the sample data and a padded JSON index. Each frame stores the hip and ball centres in millimetres and local joint quaternions as signed 16-bit components in XYZW order. Forward is +Z. Mirror playback swaps the limbs, reflects the whole path and preserves the clock.

## Rebuilding the pack

Use the repository root. Keep local source files under `.refs`. See [the asset credits](../../public/credits.md) for the authors, source links and licences.

1. Put the [CMU ASF/AMC archive](https://mocap.cs.cmu.edu/allasfamc.zip) at `.refs/cmu/allasfamc.zip`, or put the two ASF skeletons and the AMC files named by `runs` in that directory. The loader checks for individual files first. The archive reader needs `unzip`.
2. Put the five Creative Commons drill videos in `.refs/film` at 720p with their original frame rates. Use the YouTube ID as the filename. Obtain the shooting examples from the paper's supplementary materials.

```sh
mkdir -p .refs/film
for id in IPZ92KCs-6E 15ppuGJR4pM now1shR3YWg XyedloCdzoE I63mA-CDbVY; do
  yt-dlp --no-playlist --match-filter 'license*="Creative Commons"' \
    -f 'bv[height<=720][ext=mp4]/b[height<=720][ext=mp4]' \
    -o '.refs/film/%(id)s.%(ext)s' "https://www.youtube.com/watch?v=$id"
done
for i in 1 3 5 9; do
  curl -fsSL "https://journals.plos.org/plosone/article/file?type=supplementary&id=10.1371/journal.pone.0128885.s00$i" -o ".refs/film/s$i.mp4"
done
```

3. Run the pose detector and bake the tracked poses. MediaPipe downloads its heavy landmark model on first use.

```sh
uv venv .refs/bball --python 3.12
uv pip install --python .refs/bball/bin/python mediapipe==0.10.21 'numpy<2' scipy opencv-contrib-python==4.11.0.86
.refs/bball/bin/python scripts/basketball/capture.py
.refs/bball/bin/python scripts/basketball/filter.py
node scripts/basketball/bake.mjs
```

Pass individual take names to `capture.py` to retrack only those recordings. Rerun the filter after changing a recording. Changes to `takes.mjs`, grip constraints or foot planting only require a rebake.

## Timing and contact

`takes.mjs` records zero-based frame numbers on each source clock. Positive dribble contacts are right-handed and negative contacts are left-handed. Extra beats outside the cut carry the bounce through a clip boundary. The pack uses seconds for playback events. Ball flight after a pass or shot is computed from the destination, so the same motion can serve different court positions.

Single-view poses have ambiguous depth, especially on the far side of a pass. The pass uses the measured upper body over the first step of CMU 102_30. The stationary dribble uses the right side of a two-ball drill with the unused arm drawn from that same drive. Travel is estimated in metres and adjusted to fit the game rig. The dunk stretches the airborne section to reach the rim at the game's scale.
