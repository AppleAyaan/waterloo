# Westmount Road North

The divided approach runs for roughly 1.1 km between the Village and the
north approach to [University Avenue West](https://geocoder.ca/?locate=Westmount+RD+N+and+University+AVE+W%2C+Waterloo%2C+ON). It includes Old Post, the college entrance, The
Lions Gate and the Longfellow crossing. See also [Resurrection College](resurrection.md).

## Survey and views

The [2024 spring air photo](https://maps.waterloo.ca/arcgis/rest/services/Public/Public_Imagery_Current/MapServer/44)
supplied kerb lines, widths, laybacks, median ends and paint positions. The
[2018 NRCan LiDAR](https://open.canada.ca/data/en/dataset/7069387e-9986-4297-9f55-0288e9676947)
gave the ground profile, heights of hydro lines and positions of tree crowns.
The hill climbs a little over 7 m above the game's 333.68 m datum. The outer
edges ease into the neighbouring flat streets. Some trees are shifted away
from walls or omitted where the canopies merge.

- Compare the [Old Post bend](https://earth.google.com/web/@43.46863756,-80.55087426,332a,221d,35y,245h,55t,0r/data=CgRCAggBQgIIAA),
  [townhouse courts](https://earth.google.com/web/@43.46862549,-80.55110082,332a,254d,35y,143h,63t,0r/data=CgRCAggBQgIIAA)
  and [Village approach](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=43.4689189%2C-80.5531983&heading=78.13&pitch=3&fov=76&pano=eWDDYhfsFv1e5QepcVyCvA).
  The [twin street lights](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=43.4690616%2C-80.5518348&heading=81.94&pitch=0&fov=64&pano=FuGyyWS0DqJrByvfoTf9mg)
  and [turn lane islands](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=43.4691368%2C-80.5512016&heading=87.49&pitch=0&fov=80&pano=3Rs-o7iIoHz8HY_HVPLDag)
  follow the successive poles along the divider.
- The [college entrance](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=43.4687363%2C-80.549252&heading=309.14&pitch=8&fov=74&pano=In4t-bOgX4JwouLe7KEbQA)
  shows the street furniture and blue banners. The [climb from The Lions Gate](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=43.4683732%2C-80.5486239&heading=141.75&pitch=0&fov=74&pano=qjhOQ6dnfwjAlE14bBkjjg)
  and [aerial view of the crest](https://earth.google.com/web/@43.46660916,-80.54765817,332a,307d,35y,225h,61t,0r/data=CgRCAggBQgIIAA)
  show the banks of scrub and mature trees on the west.
- At [Longfellow](https://earth.google.com/web/@43.46605377,-80.54592302,332a,210d,35y,150h,54t,0r/data=CgRCAggBQgIIAA)
  the [side street](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=43.4655395%2C-80.5457282&heading=61.01&pitch=2&fov=20&pano=nou77lXMi93Y_WuXSYx7pQ)
  has a stop sign. The [signal heads](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=43.4658459%2C-80.5452366&heading=168.47&pitch=12&fov=67&pano=LjNhFHab64c8eYsQx3JNMA)
  face Westmount with [a marked pedestrian crossing](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=43.4655395%2C-80.5457282&heading=49.08&pitch=5&fov=65&pano=nou77lXMi93Y_WuXSYx7pQ)
  on the south leg. The 95-second animation illustrates one complete
  crossing cycle. It runs independently of the buttons and traffic.

Neighbourhood films by [TrilliumWest](https://www.youtube.com/watch?v=QbJMADAJa58),
[Andrew Shackleton](https://www.youtube.com/watch?v=ajNWBb5U7so) and
[Jonathan Knight](https://www.youtube.com/watch?v=x2QHzmzQvBs) provided
further driving and aerial context. All video and image references remain
outside the game.

## Connections in campus metres

The road stations in `src/westmount-survey.js` run south from the Village,
with positive offsets towards campus. They define the paint, the surface
and the islands. The west bank and Resurrection lawn share a continuous
outline with the college ground. The elevations of their shared edges are
identical. Paving splits at the edges to follow the different survey grids.

- The Village tile joins at (−788, −129.5) southbound and (−812.7, −154.5)
  northbound. The walk picks up at (−808, −158.2). Old Post continues
  past (−780.5, −39.9) to the city join at (−890, −11.6). See also
  [The Lions Gate and Old Post Road](lions-gate.md).
- The entrance at (−502.87, 13.86) serves both the university colleges
  and the courts to the west. The east approach of path 92 stays at datum
  to X −425. The Lions Gate meets the road at (−473.29, 73.73).
- The Grebel approach of path 48 joins near (−343.64, 463.14).
  The east crossing pole stands at (−338.48, 471.21) on a landing
  0.81 m below datum. The walks pick up the southern tile at Z 500.
  The divided segment ends near (−215.64, 701.3) southbound and
  (−206.84, 693.98) northbound on the approach to University Avenue West.
