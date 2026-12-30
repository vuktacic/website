# Sources

## Tantalus (`tantalus.png`)

A 16-bit height map of the Tantalus Range near Squamish, BC. It covers 12 km by 12 km at 4 m per pixel, and each unit is 0.2 m. `../fetch-source.py` rebuilds it.

The heights come from Natural Resources Canada's High Resolution Digital Elevation Model (2 m lidar mosaic). The 30 m Medium Resolution model fills the area east of the crest that the lidar does not cover.

Contains information licensed under the Open Government Licence - Canada: https://open.canada.ca/en/open-government-licence-canada

The artwork is not a survey. `../views.mjs` steepens the terrain and raises one of the two summit horns above the other.

## Black Tusk (`black-tusk.png`, not in the repository)

A 2000 x 1207 photo of Black Tusk from Panorama Ridge. **The photographer and licence are not known**, so the file is ignored by Git and `../generate.mjs black-tusk black-tusk-small` needs a local copy. Find the photographer and get permission, or swap in a cleared photo from the same spot, before publishing the artwork.

`../black-tusk.mjs` holds the edit: the traced skyline, the parts whose rock is brought out, and the painted light.

Run `node scripts/mountain-art/generate.mjs share` to rebuild the 1200 × 630 link preview from the committed desktop artwork. With no arguments, the generator skips photo processing if the local source is missing.

### Black Tusk lighting studies

With the local photo in place, run this from the repository root to regenerate the three studies and their two shared hover maps.

```sh
node scripts/mountain-art/generate.mjs planes planes-small relief relief-small engraving engraving-small
```

The previews are available in development or with `INTERNAL_PAGES=1`. Compare the landing artwork at `/` with `/art/tantalus` and the three studies below.

- `/art/planes` groups sunlit faces with soft masks and multiscale contrast.
- `/art/relief` treats smoothed luminance as a shallow height field and lights its estimated normals from the upper left.
- `/art/engraving` samples along cliff columns and diagonal gullies to isolate the light-facing edges and join the snow patches below.

The masks in `../illuminate.mjs` follow the rock in the original photo. Their lighting and snow are artistic interpretations. The studies increase magnification by 15% without warping the skyline. They all use the original 3 px grid, five colours and Bayer thresholds. The hover maps follow the new crop and use the original photo-based estimate of surface direction.
