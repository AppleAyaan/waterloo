# Health Expansion and the Hallman connections

Use the Health Expansion pin on Columbia Street, enter either bank of doors and keep the two-storey glass wall on your left as you head south. The stair beside the window climbs to the two back entrances to 1689. The shorter stair and ramp at the other end lead down toward the café and B.C. Matthews Hall. The site uses AHS as the map key and EXP on the room signs.

## How the drawing fits the building

The [Facilities sheets](../references/facilities/BMH/) include the Expansion, B.C. Matthews Hall and both Hallman wings. The title blocks, margins and sheet scales vary. I aligned each storey separately using the north face, corners of the auditorium, stair cores and the café return. The lecture hall spans two sheets. The middle of the upper sheet stays open over the seating.

The [Faculty's construction photos](https://uwaterloo.ca/health/about/expansion-building-construction) show the stepped floor of 1689, three banks of fixed desks, the open stair, white fascia, gallery posts and courtyard steps. The [north frontage](https://uwaterloo.ca/health/visit-faculty-health) has a dark projecting frame around the glazing with a brick pier beside the entrance. Compare the [finished façade](https://www.google.com/maps/@?api=1&map_action=pano&pano=8w6O2cMcU7Zqp3NVEhOXaA&heading=179.89) and [garden](https://www.google.com/maps/@?api=1&map_action=pano&pano=odx1Ei-1_QlIluTdX3I_JA&heading=24.43). The public rooms have openings in the brick and concrete, with a single outward-facing pane inside the frame.

## Classrooms and seminar rooms

| Room | Layout in the game | Evidence and limits |
| --- | --- | --- |
| 1689 | Fifteen staggered rows with angled side banks. Two front doors, two lower passages beneath the seating and two upper entrances. | The [room inventory](https://wolczuk.com/room-capacities.pdf#page=1) gives 344 fixed-table places with swivel chairs. The drawing sets out the banks. Four places are clear of fixed chairs. Exact slopes and chair spacing are estimates. |
| 1686 | Two door recesses, six rows of folding tables, 50 mobile chairs and presentation equipment. | [Faculty room photographs](https://uwaterloo.ca/health/faculty-health-bookable-meeting-room-pictures) and [room equipment](https://uwaterloo.ca/health-computing/computing-labs-and-teachingseminarmeeting-rooms). |
| 2677 | An 18-seat conference table and display on the lower portion of the gallery. | [Faculty booking inventory](https://uwaterloo.ca/health/faculty-staff/room-booking-procedures) and room photographs. |
| 3683, 3686, 3688 | Covered demonstration tables behind the locker hall, a teaching room with mobile screens and a separate exercise room. | [Kinesiology programme](https://uwaterloo.ca/kinesiology-health-sciences/events/kin-50-looking-back-moving-forward), [School of Anatomy](https://uwaterloo.ca/kinesiology-health-sciences/resources-services/school-anatomy) and [KIN 202L schedule](https://uwloo.ca/kin202l/). The movable fittings represent plausible teaching arrangements. |
| 3687 | Small-group computer stations in the room off the inner side of the lab corridor. | [KIN 255L schedule](https://uwloo.ca/kin255l/). The workstation count and arrangement are approximate. |
| 3689 | An additional furnished teaching space on the north side. | The room and doors follow sheet 03. Its use as a movable-table room is an estimate. |

There are 60 usable aisle seats in 1689, six at the row ends in 1686 and 18 around the table in 2677. Each has its own clear return point when you stand. Movable study chairs and seats deep in a row are decorative. The [Faculty accessibility guide](https://uwaterloo.ca/accessibility/getting-around/building-accessibility/hlth-expansion-building-exp) describes the public study areas. Use stairs A or C for the upper teaching corridors. Stair B connects the first two floors. The fourth floor has tables beside the glass and closed research suites. The elevators, offices, 1682 and the [private research room 2692](https://uwaterloo.ca/neurocognition-mobility-lab/contact-us) are scenery.

## Slopes and thresholds

Local heights are relative to the pavement at Lot M. Survey samples, the plan stairs and the [underpass view](https://www.google.com/maps/@?api=1&map_action=pano&pano=2E7Lac8bpxBx0rhgee2Arg&heading=307.63) place the Columbia doors near +1.30 m, the main foyer at +0.67 m, the café at +0.05 m, the south threshold near −0.90 m and the base of the walk under 1653 near −2.92 m. The indoor heights are estimates. At the south end the game brings the walk back up to the existing path to PAC over a shorter distance than the measured slope. This keeps the PAC and Gathering Place routes connected. The ground mesh and the walking surface share triangle edges at each change of grade.

The main floor currently reaches Matthews Hall. The upper Matthews door and the internal entrances to Hallman at 1816 and 1601 remain closed in this stage. The real [Hallman connections](https://uwaterloo.ca/accessibility/getting-around/building-accessibility/lyle-s-hallman-institute-health-promotion-lhi) extend farther.

The offline tests in [health.test.js](../test/health.test.js) walk the routes in both directions, cast rays above and below each approach, verify the four-storey glazing, check the chair return points and cross the outdoor grade seams.
