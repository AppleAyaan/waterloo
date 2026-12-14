# PAC East changing rooms

Take the East elevator to 01. Turn left when leaving the car, then left again at the column. The short passage past 1906 leads to 1048. Go through both doors and follow the numbered yellow lockers to the tiled return and the pool passage. Room 1058 has a separate pair of doors just beyond the lift lobby toward the main gym. Its two aisles run around the short island.

## Layout and references

- [PAC 01 in the Facilities plan directory](https://uwaterloo.ca/facilities/floor-plans) locates the two entrances, their offsets, sections of angled wall, locker blocks, benches and the link through 1048B. Both rooms sit at the court datum. The stairs beside the diagonal wall remain overhead. The ceiling drops where the outer passage runs beneath the SLC.
- The [Athletics locker photograph](https://dxbhsrqyrr690.cloudfront.net/sidearm.nextgen.sites/uwaterloo.sidearmsports.com/images/2024/4/17/uwaterloo_Warriors_PAC_013020-3.jpg) shows full-height yellow lockers around dark triples, slotted vents, recessed locks, metal identification plates, a notice on the end bank, a floor drain, linear lights and exposed pipe supports.
- The [pool walkthrough](https://www.youtube.com/watch?v=wRGc42mz4oM&t=32s) gives an earlier view of the route and the wall finishes. The [campus access guide](https://uwaterloo.ca/accessibility/getting-around/building-accessibility/physical-activities-complex-pac) covers the East entrance, stairs and lift. The [washroom directory](https://uwaterloo.ca/equity-diversity-inclusion-anti-racism/initiatives/all-gender-washrooms-project/washrooms-list) identifies nearby room 1906.
- [Warrior Recreation](https://webapp.innosoftfusiongo.com/warriorrec/) posts temporary room assignments. The signs in the game use room numbers. The pool remains accessible in the game during the [November 2026 mechanical closure](https://athletics.uwaterloo.ca/sports/2026/11/16/pac-pool-closed-due-to-mechanical-issues.aspx).

## Scope

The shared aisles are playable. Each vestibule has two opaque swinging doors. Private cubicles, service doors, washrooms and individual locker doors stay closed. The model interprets the 22 banks as 425 columns with a nominal width of 305 mm. The mix of tall and short doors, numbering, notice artwork, plumbing, colours and light positions are estimates.

The lower groups of `models/PAC-East.blend` hold the locker banks, benches, drains, overhead service runs and fixtures. A single 1024 px game-drawn texture provides the vents, latches, dials and 865 numbered plates. Both floors share a compressed download. The player height controls which set is visible. The walking tests in `test/pac-zone.test.js` cover both routes in both directions. No plan images or photographs are bundled.
