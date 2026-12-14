# East Campus 5

Choose **EC5** on the map or walk from the ION terminal to the curved front of the building. Go through both sets of glass doors. Turn left for Enterprise Theatre or right for the lifts. The next passage on the left leads to the Tim Hortons counter. Continue beyond the lifts along the diagonal corridor for training rooms 1026 and 1027. The second public entrance opens onto the outdoor path toward EC1.

| Terminal approach | Enterprise Theatre |
| --- | --- |
| ![EC5 from the terminal path](views/EC5.jpg) | ![View down the aisle to the screen](views/EC5-theatre.jpg) |

## Room references

The four [Waterloo Facilities floor plans](https://uwaterloo.ca/facilities/floor-plans) establish the perimeter, door positions, stairs and furniture layouts. They are working references held outside the game assets. Heights below are metres above the campus datum of 333.68 m.

| Sheet | Floor height | Rooms and uses |
| --- | ---: | --- |
| `066EC5_01FLR` | 3.962 | Waterloo lists [Enterprise Theatre as 1101/1111](https://uwaterloo.ca/engineering/events/cpi-talk-somebody-elses-problem-verifiability-and), [studio space in 1121](https://uwaterloo.ca/it-professional-development-advisory-group/it-seminar-space-odyssey-waterloo-studio) and [events in 1026 and 1027](https://uwaterloo.ca/daily-bulletin/2026-03-25). |
| `066EC5_02FLR` | 8.522 | Workshops in [2301](https://uwaterloo.ca/events/events/beyond-grades-workshop) and meetings in [2303](https://uwaterloo.ca/equity-diversity-inclusion-anti-racism/events/guided-journal-focus-group). |
| `066EC5_03FLR` | 13.082 | [Multipurpose room 3167](https://uwaterloo.ca/rogers-5g-partnership/events/rogers-5g-sports-analytics-ideation-workshop) and open offices. |
| `066EC5_04FLR` | 17.642 | Offices and meeting rooms including the [Office of Indigenous Relations](https://uwaterloo.ca/indigenous/smudging/approved-rooms). |

[Waterloo Food Services](https://uwaterloo.ca/food-services/locations-and-hours) lists Tim Hortons in EC5. The game places it at the curved counter in 1023, beside prep room 1022 and the seating area in 1024. The display case, signs and prices follow the game's café design. The theatre has 96 chairs across eight curved rows. Its stage is 1.68 m below the lobby. The riser heights, interior finishes, studio equipment and office furnishings are estimates. Many office and service doors are fixed.

## Alignment and editing

[City of Waterloo aerial imagery](https://maps.waterloo.ca/arcgis/rest/services/Public/Public_Imagery_Current/MapServer/44) locates the entrance paths, accessible stalls and east service yard. Oblique views from the [southwest](https://earth.google.com/web/@43.47552377,-80.54060398,340a,110d,35y,31h,60t,0r/data=CgRCAggBQgIIAA), [southeast](https://earth.google.com/web/@43.47552377,-80.54060398,340a,110d,35y,303h,60t,0r/data=CgRCAggBQgIIAA), [northeast](https://earth.google.com/web/@43.47552377,-80.54060398,340a,110d,35y,211h,60t,0r/data=CgRCAggBQgIIAA) and [northwest](https://earth.google.com/web/@43.47552377,-80.54060398,340a,110d,35y,123h,60t,0r/data=CgRCAggBQgIIAA) show the curtain wall, setbacks, precast bays, high studio windows and plant screens.

[NRCan LiDAR](https://open.canada.ca/data/en/dataset/7069387e-9986-4297-9f55-0288e9676947), Lake Erie 2018, supplied ground samples and the roof and window profiles. The model uses a roof deck at 22.972 m and 4.56 m between floors. Enable the hidden Survey collection in [EC5.blend](../models/EC5.blend) to compare its plan, front and side against the derived point plots. Its origin is X 471, Z −327. The [walkable plan](../src/ec5-frame.js) starts at the northwest parapet, X 442.06, Z −355.47.

The [exterior aprons](../src/ec5-approaches.js) and their collision heights use the same triangles. The [theatre floor](../src/ec5-floor.js) uses the seat arc to keep the aisle at the height of each row. After geometry edits, rebuild the light volume with `node scripts/lighting/capture.mjs ec5`. Run `node --test test/ec5.test.js` for the six exterior doors, classroom and stage routes, three stairwells, two elevator cars and 73 usable aisle seats.
