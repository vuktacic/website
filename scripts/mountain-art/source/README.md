# Sources

## Tantalus (`tantalus.png`)

A 16-bit height map of the Tantalus Range near Squamish, BC. It covers 12 km by 12 km at 4 m per pixel, and each unit is 0.2 m. `../fetch-source.py` rebuilds it.

The heights come from Natural Resources Canada's High Resolution Digital Elevation Model (2 m lidar mosaic). The 30 m Medium Resolution model fills the area east of the crest that the lidar does not cover.

Contains information licensed under the Open Government Licence - Canada: https://open.canada.ca/en/open-government-licence-canada

The artwork is not a survey. `../views.mjs` steepens the terrain and raises one of the two summit horns above the other.

## Black Tusk (`black-tusk.png`, not in the repository)

A 2000 x 1207 photo of Black Tusk from Panorama Ridge. **The photographer and licence are not known**, so the file is ignored by Git and `../generate.mjs black-tusk black-tusk-small` needs a local copy. Find the photographer and get permission, or swap in a cleared photo from the same spot, before publishing the artwork.

`../black-tusk.mjs` holds the edit: the traced skyline, the parts whose rock is brought out, and the painted light.
