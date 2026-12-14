# West of Caroline Street South

The [Caroline West street model](../models/CarolineWest.blend) meets the west walk of [the ION corridor](ion-uptown.md) at Willis Way. It includes the neighbourhood approaches along Father David Bauer Drive, Alexandra Avenue and Roslin Avenue South. The crossing to the south joins William Street.

## Plans and survey

- The [city aerial layer](https://maps.waterloo.ca/arcgis/rest/services/Public/Public_Imagery_Current/MapServer/44) and [Google Earth oblique](https://earth.google.com/web/@43.46253224,-80.52415086,332a,292d,35y,267h,46t,0r/data=CgRCAggBQgIIAA) locate the curbs, planting beds, access lanes and parking aisles. The [city parking utilization study](https://www.waterloo.ca/media/nrqlxcs1/uptown-waterloo-parking-utilization-study-report.pdf#page=43) identifies the two municipal lots.
- [Natural Resources Canada’s CanElevation point clouds](https://open.canada.ca/data/en/dataset/7069387e-9986-4297-9f55-0288e9676947) contain information licensed under the [Open Government Licence – Canada](https://open.canada.ca/en/open-government-licence-canada). Ground and canopy returns from the 2018 Lake Erie survey informed the grades and tree heights. The model compresses the rise from the platform to the lofts to about 1.15 m to meet the surrounding game terrain.
- Street View along [Father David Bauer](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=43.4630742%2C-80.5241342&heading=218.11&pitch=-2&fov=75&pano=Yelk-ZUbHNRHH6M7iGXIAA), [the park walk](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=43.4627461%2C-80.5237871&heading=253.40&pitch=-5&fov=75&pano=x8TC03SNgXZ2OPwUr0A_cQ) and [the south lot](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=43.4617265%2C-80.5229559&heading=270.18&pitch=1&fov=75&pano=3JSr8rU8omqa_RiZpyI_DQ) helped check the rows of lamps, the parking office and the sightlines from the train. The [City of Waterloo Museum](https://www.waterloo.ca/museum/explore-our-virtual-exhibits/seagram-cultural-heritage-landscape/) provided views of the stills, concrete, stone benches and grates at Barrel Warehouse Park.

## In the game

[The planting and parking survey](../src/caroline-street.js) uses a local grid turned 4.3 degrees from the game grid. The lots and walks share their outlines and grade breaks with [the player and vehicle surfaces](../src/ion-uptown-city.js). Each parked vehicle fits a plane through four tyre samples. To update the room registry after moving bays, run `node scripts/parking-bays.mjs`.

The survey and photographs span several years. Tree species, occupied bays, street furniture and small signs are approximate. Parking machine displays are decorative. All signs and textures are original artwork. No reference imagery is included in the assets.

## Seagram Lofts

Barrel Warehouse Park is a public map destination. Arrival faces west from the east path, looking across the lawn toward the painted gable. The two former warehouses and six service buildings in [the lofts model](../models/SeagramLofts.blend) are private exteriors.

The two warehouses have separate footprints, rotations, roof heights and terrace profiles. The brick walls have cut arch openings and recessed sashes. Teal metal shutters swing out from individual jambs. The lettering occupies the brick gable, and the garage doors sit inside the eaves. The shared frame atlas includes several blind positions, window patterns and metal finishes.

[The museum’s Seagram exhibition](https://www.waterloo.ca/museum/explore-our-virtual-exhibits/seagram-cultural-heritage-landscape/) documents the shuttered windows, surviving stills and masonry. [The path and both gables](https://www.youtube.com/watch?v=qPvEiVS8Yf8&t=14s) and [an entrance close-up](https://www.youtube.com/watch?v=6slnGEHEdlw) helped establish the number and spacing of the arches. Street View at [number 3](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=43.4628433%2C-80.5250852&heading=165.96&pitch=18&fov=75&pano=Wkc9OX-235fRDV6prFBgVQ) and [number 5](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=43.4626572%2C-80.5256437&heading=124.75&pitch=21&fov=75&pano=Sj90lZbRTfEYovlfCxC6wA) shows the front pergolas, aluminum grids and terraces. Google Earth views from [the rear lane](https://earth.google.com/web/@43.46233504,-80.52507921,332a,173d,35y,358h,57t,0r) and [above the garage yards](https://earth.google.com/web/@43.46237126,-80.52533893,332a,160d,35y,96h,48t,0r) helped check the service buildings and roof setbacks.
