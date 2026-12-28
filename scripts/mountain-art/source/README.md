# Sources

## Tantalus (`tantalus.png`)

A 16-bit height map of the Tantalus Range near Squamish, BC. It covers 12 km by 12 km at 4 m per pixel, and each unit is 0.2 m. `../fetch-source.py` rebuilds it.

The heights come from Natural Resources Canada's High Resolution Digital Elevation Model (2 m lidar mosaic). The 30 m Medium Resolution model fills the area east of the crest that the lidar does not cover.

Contains information licensed under the Open Government Licence - Canada: https://open.canada.ca/en/open-government-licence-canada

The artwork is not a survey. `../views.mjs` steepens the terrain and raises one of the two summit horns above the other.

## Black Tusk

There is no separate source. No open lidar covers the Black Tusk, and the 16 m elevation model is too smooth to draw from. `../reshape.mjs` stretches the Tantalus rock so its skyline follows a profile of the Black Tusk, drawn by hand from that model and photos. The outline is the Black Tusk's. The ribs, gullies and snow are Tantalus.
