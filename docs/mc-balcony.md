# MC 03 · Comfy, Math C&D and the Rock Garden balcony

## Geometry

The supplied 017 MC 03 sheet (May 2023) puts the garden on the right. The 3080 landing, the west stair, 3084B and the ends of the 3003 and 3018 labs register the drawing to campus coordinates. MC 02 places 2084 under the rectangular opening in front of 3001. The game cuts the overhead slab, the floor finish and the fixtures separately. Walk into 2084 and look up through the opening, or look down through the glass from Comfy.

The four doors to 3084 have a wide leaf and a narrow one. The two porch sets swing out. You can take the exterior route from one room to the other. The desk and chair layouts leave the door swings and an aisle behind the concrete piers clear. The sheet shows the plan positions of the classroom and office doors, including several pairs of exits serving a single lab. Most of the classroom and office interiors are still closed, as is 3096.

## Visual checks

- The [Faculty tour from the hall](https://www.youtube.com/watch?v=MdxYAg8QEA8&t=123s) shows the dark shopfronts, pale walls, round lights in Comfy, the glass line and the display case. [The reverse shot](https://www.youtube.com/watch?v=MdxYAg8QEA8&t=132s) shows the timber rail and loose chairs in three fabrics. The model shares a single upholstered shell and foot assembly between the eighteen instances.
- The [balcony sequence](https://www.youtube.com/watch?v=MdxYAg8QEA8&t=140s) and [long view](https://www.youtube.com/watch?v=MdxYAg8QEA8&t=155s) show slatted patio chairs and a small table, tiled paving and the solid parapet with piers between the seating area and the long walk. The [exterior view](https://www.google.com/maps/@?api=1&map_action=pano&pano=MngQ2TRrsALCgP59rAAeKw&heading=348.91&pitch=0&fov=75) shows the recessed band and concrete returns.
- [Math Faculty Computing Facility maps](https://uwaterloo.ca/math-faculty-computing-facility/about/location-and-maps) and the [hall by MathSoc](https://www.youtube.com/watch?v=MdxYAg8QEA8&t=164s) help distinguish the public gallery and office doors.

The locations and room numbers follow the plans. Door thickness, hardware, heights above the floor, fabric colours and movable furniture are visual estimates. The shop counter and table groups still simplify the C&D interior.

## Checks

Run `node --test test/{mc-first,window-views,campus-routes}.test.js` to check the downstairs corridors, sightlines across the porch, the height of 2084 below the opening and the round trip from 3084. The route tests include the door leaves and moving collision edges. The lighting bake includes the updated partitions and seats.
