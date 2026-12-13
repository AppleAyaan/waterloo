# Tim Hortons in DC 1602

The 037 DC 01 drawing locates the stall beside the library. The public [department directory](https://lineone.uwaterloo.ca/phone/dept_dir_detail.html) identifies the room. The older [Davis Centre queue study, figure 9](https://student.cs.uwaterloo.ca/~se463/F2017/Slides/BhatiaGoel.pdf#page=4) shows an earlier configuration. The [July 2019 bulletin](https://uwaterloo.ca/daily-bulletin/2019-07-02) dates the conversion of the library-side counter to full service.

## Reading the counter from the clock

- In the Faculty of Mathematics film [Discovering Food on Campus, 1m26s](https://www.youtube.com/watch?v=8a31Gu-YqBQ&t=86s), follow the black return on the red letters down to the tiled wall. Look from the glass doors at the left towards the coffee urns at the right. The angled cup wells and hand-off ledge are on the left of the tall pastry display. The till is on the right. Four menus hang from one rail behind the case.
- At [1m31s](https://www.youtube.com/watch?v=8a31Gu-YqBQ&t=91s), the small black WatCard reader and the silver Interac keypad have separate leads. The hand target is the centre of the smaller pad. [Food Services](https://uwaterloo.ca/food-services/locations-and-hours/tim-hortons-dc) lists the outlet and payment methods.
- The bay follows the supplied drawing. The counter heights, equipment spacing, sleeve angles, tray counts, staff movement, cap, finishes and display contents are visual approximations. Menu lettering, artwork and the contents of the four screens were made for this game. Only the counter and adjacent customer area are playable.

The editable fittings are in [DC-Coffee.blend](../models/DC-Coffee.blend). The small fittings load by proximity to the counter. The uniform cap attaches to the clerk's head. Four remaining material groups cover the fixed fittings. The two ledges, action targets and blocking surfaces stay in the hall. Close-ups use the same continuous nested paper surfaces as the other outlets.

## One transaction per player

Press **E** or tap **Order** from the concourse. The wallet changes once when the card meets the pad. Travelling away before contact cancels the payment. A paid order waits through a trip elsewhere on the map. Return to the front of the counter and press **E** or tap **Pick up** once the order is ready. The game walks the character to the hand-off shelf. Drinks rise to the mouth and baked goods go into a bag or carton. The boost is applied once when the hand reaches the package. It preserves longer boosts.

All five prices, the preparation intervals of 3.62, 3.92 and 4.22 seconds, the starting wallet and the 60-second boost are game values. The queue and wallet are local to the session. Reloading clears them. No real payment or transit validation takes place.

The [order tests](../test/davis-service.test.js) walk from both ends of the counter and the map arrival, check the reader and shelf against the exported geometry and exercise interruptions. The [rig tests](../test/actor-contacts.test.js) check the right hand, sip and recovery against each of the four bodies.
