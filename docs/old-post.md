# Old Post townhouse courts

Eighteen dwellings form three terraces around a shared wooded green on
the west side of [Westmount](westmount.md). The two smaller courts open
off Old Post. The east court opens across from the college entrance.
The site includes the forecourts, screened gardens, pool and cabana.
The houses and pool are private. The closed gates and doors are solid.

## Exterior references

- The [2018 NRCan point cloud](https://open.canada.ca/data/en/dataset/7069387e-9986-4297-9f55-0288e9676947)
  resolves the short garage roofs, staggered front walls, alternating
  chimneys, separate pool house and the two slopes of the cabana.
  The [2024 City photo](https://maps.waterloo.ca/arcgis/rest/services/Public/Public_Imagery_Current/MapServer/44)
  shows the extent of the courtyards and the individual garage widths.
- [Elyse Bouwmeester's winter video](https://www.youtube.com/watch?v=JIB6doHd-dQ)
  shows the main entrance from the court. At 3 min 59 s the camera passes
  above the pergolas, then looks across the green to the pool. These
  exterior views were reviewed locally with yt-dlp.
- The [west terrace](https://earth.google.com/web/@43.46832767,-80.55144895,332a,79d,35y,343h,54t,0r/data=CgRCAggBQgIIAA),
  [north terrace](https://earth.google.com/web/@43.4687744,-80.55121687,332a,82d,35y,151h,49t,0r/data=CgRCAggBQgIIAA),
  [east garage row](https://earth.google.com/web/@43.4687422,-80.55050402,332a,92d,35y,177h,46t,0r/data=CgRCAggBQgIIAA)
  and [patio side](https://earth.google.com/web/@43.4687583,-80.55043218,332a,106d,35y,53h,57t,0r/data=CgRCAggBQgIIAA)
  give complementary views of the eaves and repeated setbacks.
- Compare the [Old Post visitor plate and pale brick](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=43.4684922%2C-80.5519423&heading=110.19&pitch=5&fov=32&pano=WtipEmjgtObuszkspS-UMw),
  [Westmount garage doors and sidelights](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=43.46914%2C-80.5506457&heading=146.82&pitch=6&fov=24&pano=S-xW_G2SmuMEIJttqreU8g)
  and [east entry](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=43.4687363%2C-80.549252&heading=285.27&pitch=3&fov=37&pano=In4t-bOgX4JwouLe7KEbQA).
  Reference media stay out of the game assets.

## Model and checks

The shared datum in `models/OldPost.blend` is (−620, −18) on the campus grid.
The three rows turn 8°, 49° and −25° from the X axis. The flat membranes
sit at roughly 2.75 and 6.25 m, with short roof slopes and projecting
rafters below them. Small changes in ground elevation around the visitor
bays are levelled to the adjacent game streets. The edge of the swimming
pool follows the mapped rectangle. Plantings, fence details, sign copy,
the screened sides of the houses and the patio furniture are estimates.

The wall faces have 332 cut inserts in all, including narrow side lights
and bands of contrasting trim. A single UV sheet supplies the opening
details for both façades. Garage leaves sit 119 mm inside the masonry
returns. All three entrances have been checked in both directions with
the visitor spaces occupied. The walking route past the two entrances
continues toward the Village.
