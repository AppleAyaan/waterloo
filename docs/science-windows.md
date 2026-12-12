# Windows on the public campus routes

The [Facilities drawing index](https://uwaterloo.ca/facilities/floor-plans) requires a Waterloo account. Publicly released drawings and photographs inform the work here. The project does not include copies of the reference photos or map tiles. Compass labels refer to the campus grid used in the game.

## Science Teaching Complex

The [2019 conference programme, page 6](https://www.csbbcs.org/fileadmin/csbbcs/storage/DRAFT_Final_Program_version_6_May_28th.pdf#page=6) shows the completed Ring Road elevation. The older [Street View panorama](https://www.google.com/maps/@?api=1&map_action=pano&pano=F8zwlmnQigtnffZbECzLVg&heading=73) shows this site during construction. The conference photo and the later [oblique view from the west](https://earth.google.com/web/@43.4704824,-80.5439627,340a,57d,35y,63h,76t,0r) show the vertical stair light running to grade, the service door beyond the vestibule, the irregular banks of four small windows and the pale band over the lower glazing. There are now actual openings through both layers of the west wall beside the second and third floor corridors. The stair tower itself remains enclosed.

[ZAS Architects’ south and atrium photographs](https://www.zasa.com/science-teaching-uwaterloo) show the stepped laboratories, striped spandrel panels, brick stair tower above the service court and the high light over the Dana Porter entrance. Inside, the individual window frames in the blue wall now surround openings to the gallery. Both roof lights, the café edge, the second-floor band, the third-floor return, the bridge elbow and the two sides of the link to Needles Hall have single panes. The [Waterloo reunion guide, page 4](https://uwaterloo.ca/alumni/sites/default/files/uploads/documents/fp3523-reunion-2025-brochure_lr-singles-final-ua.pdf#page=4) shows the student tables along the glass. The [Science tour](https://www.youtube.com/watch?v=eO-3u-PlwLo&t=115s) places the coffee bar beside the glazed exit.

The [campus access guide](https://uwaterloo.ca/accessibility/getting-around/building-accessibility/science-teaching-complex-stc) identifies the two accessible exterior entrances at Ring Road and Dana Porter, the three links to Biology 2 and the upper bridge to Needles Hall. Both exterior vestibules and the separate café exit beside the service court are usable. The far end of the bridge is represented by closed doors. There is no playable Needles Hall interior. Sill heights, inner stairs and the appearance of the closed doors are visual estimates.

## Biology 2

The [campus guide](https://uwaterloo.ca/accessibility/getting-around/building-accessibility/biology-2-b2) identifies the Ring Road and Mathematics approaches and the second-floor connection to QNC. The [university’s photograph](https://x.com/UWaterloo/status/1227997136664637440) shows the pale window frames, inset transoms and brick returns. Compare the approach from [the study spots tour](https://www.youtube.com/watch?v=aZipmI2ut48&t=28s) with the preserved brick wall seen inside STC in the [ZAS photographs](https://www.zasa.com/science-teaching-uwaterloo).

The two upper corridors now look through paired sashes over Ring Road. The north light looks over the roof of the QNC link, with views from both sides of the bridge below. The older windows facing STC have a recessed inner layer and shades. Their exact positions and shade lengths are estimates. The laboratories behind them remain closed.

## Checks

Run `node --test test/science-windows.test.js test/science.test.js` from the project root. The window checks trace through the shipped meshes, including frame depth and backing walls. They verify a single transparent surface facing outward at each selected sightline. The movement checks exercise the entrances and connections in both directions.
