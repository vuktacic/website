# Sources

## Tantalus (`tantalus.png`)

A 16-bit height map of the Tantalus Range near Squamish, BC. It covers 12 km by 12 km at 4 m per pixel, and each unit is 0.2 m. `../fetch-source.py tantalus` rebuilds it.

The heights come from Natural Resources Canada's High Resolution Digital Elevation Model (2 m lidar mosaic). The 30 m Medium Resolution model fills the area east of the crest that the lidar does not cover.

Contains information licensed under the Open Government Licence - Canada: https://open.canada.ca/en/open-government-licence-canada

The artwork is not a survey. `../views.mjs` steepens the terrain and raises one of the two summit horns above the other.

## Black Tusk (`black-tusk.png`)

A 16-bit height map around the Black Tusk in Garibaldi Park, BC. It covers 8 km by 8 km at 16 m per pixel, and each unit is 0.1 m. `../fetch-source.py black-tusk` rebuilds it.

The heights come from Natural Resources Canada's Canadian Digital Elevation Model, under the same licence as above. No open lidar covers the summit.

At 16 m the tower is only a few pixels wide, so `../black-tusk.mjs` adds what the data cannot show: the slanted summit, the upright rock columns and the smaller gullies. The overall shape is real and that detail is invented.
