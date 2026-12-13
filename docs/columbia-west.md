# Columbia Street West, Phillip to Lester

The [City of Waterloo orthophoto](https://maps.waterloo.ca/arcgis/rest/services/Public/Public_Imagery_Current/MapServer/44)
gives the four return radii at Phillip, the taper in the westbound turn lane,
the two driveway mouths at Lester and the green cycle boxes. Local x points
toward Lester. The centre of the Phillip crossing is about (592, −448) and
the centre at Lester is about (798, −445). Both were checked against
NRCan's Lake Erie ground returns for tiles 537 4812 and 537 4813.
The crown rises from about 3.78 m to 6.16 m relative to Davis.

The original scan predates the Society podium. Its public frontage and
the drain at the garage therefore keep their built control elevations.
The sidewalk across that entrance ends at the rolled curb. The backs
of the two corner approaches, the pavement below the utility spans and
the taper back to unsurveyed city terrain are interpolated.

## Junctions

* The [2025 study for 143 Columbia, Figure 2.1](https://hdp-ca-prod-app-wr-engage-files.s3.ca-central-1.amazonaws.com/1017/7989/5772/h_Transportation_Impact_Study_Update_143_Columbia.pdf#page=12)
  and [388 Phillip transportation report, page 2](https://hdp-ca-prod-app-wr-engage-files.s3.ca-central-1.amazonaws.com/6517/6407/8010/Transportation_Impact_Brief_388_Phillip.pdf#page=2)
  corroborate the lanes, sidewalks, cycle markings and pedestrian heads.
  Compare [the west arm](https://www.google.com/maps/@?api=1&map_action=pano&pano=my2iih2pKBn6BGEChC-J0A&heading=69.44&pitch=-5&fov=85), [north approach](https://www.google.com/maps/@?api=1&map_action=pano&pano=ZK50iHHr47GMSVJ05dw5LQ&heading=154.00&pitch=-8&fov=85),
  [bike box on the south approach](https://www.google.com/maps/@?api=1&map_action=pano&pano=sDGWiQPbFycOaJUTsnFVAQ&heading=339.51&pitch=3&fov=85) and [east arm](https://www.google.com/maps/@?api=1&map_action=pano&pano=XVujZ9tRdkTzSMP-4gbvJA&heading=238.60&pitch=-7&fov=85).
* The [Region timing sheet for intersection 20, pattern 1](https://hdp-ca-prod-app-wr-engage-files.s3.ca-central-1.amazonaws.com/1017/7989/5772/h_Transportation_Impact_Study_Update_143_Columbia.pdf#page=70)
  specifies a 100-second weekday morning cycle. The simulation repeats
  that program with all calls present, 30% offset and two 13-second
  pedestrian clearances. The adjacent Hagey junction keeps its own clock.
* The [Lester approach from the west](https://www.google.com/maps/@?api=1&map_action=pano&pano=k1NfYgoAZA4h5yAIwAHVYw&heading=66.61&pitch=-5&fov=85) and [return from the east](https://www.google.com/maps/@?api=1&map_action=pano&pano=m2ekNPeQ3tO-AS-nvqgxfw&heading=242.65&pitch=-3&fov=85)
  show the stagger between the side street and the plaza drive. Only
  Lester stops on the south side. There is a short zebra inside
  the [apartment drive](https://www.google.com/maps/@?api=1&map_action=pano&pano=k1NfYgoAZA4h5yAIwAHVYw&heading=1.41&pitch=-6&fov=85). At the [southeast corner](https://www.google.com/maps/@?api=1&map_action=pano&pano=m2ekNPeQ3tO-AS-nvqgxfw&heading=186.94&pitch=-6&fov=85)
  the sidewalk wraps into the forecourt.
* The [Petro-Canada drives](https://www.google.com/maps/@?api=1&map_action=pano&pano=XVujZ9tRdkTzSMP-4gbvJA&heading=150.09&pitch=-5&fov=85), [garage frontage](https://www.google.com/maps/@?api=1&map_action=pano&pano=lGvJvP4pHcYtwQepobctVw&heading=68.12&pitch=-3&fov=85),
  [Society frontage and utility poles](https://www.google.com/maps/@?api=1&map_action=pano&pano=MQwwkrtjwTtEveXap5goYA&heading=236.80&pitch=-8&fov=85) and [west corner identification sign](https://www.google.com/maps/@?api=1&map_action=pano&pano=sDGWiQPbFycOaJUTsnFVAQ&heading=237.01&pitch=0&fov=85)
  were checked separately. Pole heights, cable sag and sign dimensions
  are visual estimates. The junction model does not include the interiors
  of the surrounding roadside businesses.

## Transit

The [GRT schedule feed](https://www.grt.ca/about-grt/open-data/) dated
4 December 2026 lists 1093 on route 9 and 2514 and 2522 on route 31.
The [north-side shelter](https://www.google.com/maps/@?api=1&map_action=pano&pano=wUO9Jfw0iGjfxg5sDJgb6A&heading=17.89&pitch=-3&fov=85) and [its placement relative to the trees](https://www.google.com/maps/@?api=1&map_action=pano&pano=my2iih2pKBn6BGEChC-J0A&heading=299.05&pitch=-4&fov=85)
are visibly east of the schedule's stop point. They are modelled separately.
The [eastbound Lester stop](https://www.google.com/maps/@?api=1&map_action=pano&pano=kZVkqP4IHZo6FXJtJp-8Pw&heading=149.57&pitch=-4&fov=85) is mounted on a service pole.
The two westbound flags are inferred from the schedule positions and
nearby pole alignment. The game uses the normal configuration, including
the stops affected by the [temporary November closure](https://www.grt.ca/alerts-and-detours/posts/detour-columbia-st-at-phillip-st-lane-closures/).

## Checks

The focused Columbia tests walk the crosswalks, cafe frontage, shelter
and both Lester sidewalks, check passenger-car clearance and cast ground
rays through the pavement. They also exercise the two independent signal
phases and match every shared terrain point. The surface authoring check
compares projected triangles on the same plane for duplicate coverage.
The source imagery and survey tiles stay outside the distributed game.
