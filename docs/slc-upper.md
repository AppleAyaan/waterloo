# Student Life Centre 02 and 03

## Plan registration

The May 2023 Plant Operations floor plans for 019SLC 01, 02 and 03 fix the stair returns, door positions, swing hands and the two voids on either side of the Multipurpose Room. The original Campus Centre grid connects to PAC through 1518 and 2509. The expansion turns towards Ring Road. I used the four shared skylights to check registration with the PAC plans. The drawings stay private.

The gallery and the study lounge curve separately. Fitting the inside and outside jamb marks gives radii of 16.27 m on 02 and 21.00 m on 03. The Blender shell and the floor plates share the measured panel stations. SLC 3221 opens visually onto the PAC roof through three lights. Each bay contains a single pane.

The plan shows 1520 terminating on 02 at the railing overlooking the Lower Atrium. To reach 03, cross to the stair tower at 2508 beside the Red South link. The stair starts in 1519 behind the lower vestibule and arrives in 3505. On the east side of 03 the three steps or parallel ramp at 3808 lead to the Nest, then the longer stair and ramp at 3812 climb to the service offices and study rooms.

## Visual checks and evidence

| Location | Reference and decisions |
| --- | --- |
| Gallery above the Multipurpose Room | The two floor openings marked open to below cut through the shell, ceiling grids and upper carpet. The [WUSA handbook, page 19](https://wusa.ca/wp-content/uploads/2024/09/Student-Handbook_2025_Digital.pdf#page=19) and [operating agreement, page 23](https://wusa.ca/wp-content/uploads/2022/08/Student-Life-Centre-Operation-Agreement-1.pdf#page=23) locate the study groups. The 2133 and 2136 entrances face into the returns. The divider between 2134 and 2135 is parked clear of the passage. |
| West side of 02 | [WUSA Clubs](https://clubs.wusa.ca/) identifies the Clubs Community Centre in 2139. The older schedule differs from current uses, so the neighbouring doors carry room numbers where the tenant could not be established. [Campus Accessibility](https://uwaterloo.ca/accessibility/getting-around/building-accessibility/student-life-centre-slc) confirms a second-floor link to PAC. |
| 3106 | Compare UW's [window row](https://uwaterloo.ca/student-life-centre/sites/default/files/uploads/images/image_9_0.jpg), [booths](https://uwaterloo.ca/student-life-centre/sites/default/files/uploads/images/image_10_0.jpg) and [return](https://uwaterloo.ca/student-life-centre/sites/default/files/uploads/images/image_11_0.jpg). The maple backs, red booths, green-roof view, bucket chairs and alternating suspended lights follow these photographs. The two neighbouring rooms are the [Ombudsperson's offices](https://uwaterloo.ca/ombudsperson/connect-us). |
| 3202 and 3204 | A [UW close-up](https://uwaterloo.ca/student-life-centre/sites/default/files/uploads/images/image_23.jpg) identifies 3202 as a study room with a glazed entrance, reader, glazed corridor wall and maple end panels. Enter the Nest from 3808, around that side wall. Compare the [counter](https://uwaterloo.ca/student-life-centre/sites/default/files/uploads/images/image_16_0.jpg) and [reverse view](https://uwaterloo.ca/student-life-centre/sites/default/files/uploads/images/image_17_0.jpg) for column locations, carpet and stool placement. |
| 3203 and the 3812 passage | [WUSA's service directory](https://wusa.ca/wusa-101-student-services/) confirms ICSN in 3203, RAISE in 3207 and CAPS in 3211. The [UW grad social listing](https://uwaterloo.ca/welcome-warriors/events/grad-social) confirms the 3218 board room. Service and staff doors stay closed. |
| 3906 and 3907 | The handbook locates the upper study cluster. [A 3221 meeting](https://uwaterloo.wat2do.io/events/24398) and [a 3223 event](https://www.uwaterloo.wat2do.io/clubs/6864) corroborate use of the large rooms. The direction of opening and width of the smaller rooms come from 03. The [WUSA booking guide](https://wusa.ca/wusa-101-study-rooms/) supplies another view of the chairs and glazing. |
| Expansion and MC approach | [Michael Van Leur's architectural photographs](https://www.michaelvanleur.com/waterloo-slc) show the distinct stair and glazed ramp, long lights and concrete columns. [Campus walk footage](https://www.youtube.com/watch?v=KYdsh_6TfaU&t=327s) helps with the atrium. The public UW galleries give closer views of the upper furniture. |

Riser heights and ceiling offsets are estimates constrained by the existing curtain wall and the plan runs. The upper room furniture, individual light outputs, and finishes outside photographic coverage are reconstructions. The library behind 2139, office suites, lift interiors, utility spaces and unverified side rooms remain closed. The game models the public study spaces without simulating the real Turnkey key checkout.

## Regression checks

Run `node --test test/student-upper.test.js test/student.test.js test/student-basement.test.js test/science-windows.test.js test/campus-routes.test.js`. The checks walk the two stairs and two ramps in both directions, trace the new openings against the packed building and interior furniture, sample headroom on both stacked flights, and verify uninterrupted vertical sightlines through both gallery wells.
