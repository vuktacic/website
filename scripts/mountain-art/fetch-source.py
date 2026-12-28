"""Rebuilds the height maps in source from Natural Resources Canada's open elevation data.

Only needed to change the area or detail. Run it with:
    uv run --with rasterio --with numpy scripts/mountain-art/fetch-source.py [tantalus | black-tusk]
"""

import json
import pathlib
import sys
import urllib.request

import numpy as np
import rasterio
from rasterio.enums import Resampling
from rasterio.warp import transform
from rasterio.windows import Window

SOURCE = pathlib.Path(__file__).parent / "source"

# Tantalus
LONGITUDE, LATITUDE = -123.318, 49.812
SPAN = 12_000  # metres
STEP = 4  # metres
SCALE = 0.2  # metres per stored unit
SEARCH = "https://datacube.services.geo.ca/stac/api/search"


def read(collection: str) -> np.ndarray:
    box = f"{LONGITUDE - 0.001},{LATITUDE - 0.001},{LONGITUDE + 0.001},{LATITUDE + 0.001}"
    with urllib.request.urlopen(f"{SEARCH}?collections={collection}&bbox={box}", timeout=30) as response:
        url = json.load(response)["features"][0]["assets"]["dsm"]["href"]
    print(f"reading {collection}", flush=True)
    with rasterio.Env(GDAL_DISABLE_READDIR_ON_OPEN="EMPTY_DIR"), rasterio.open(f"/vsicurl/{url}") as data:
        x, y = transform("EPSG:4326", data.crs, [LONGITUDE], [LATITUDE])
        row, column = data.index(x[0], y[0])
        half = int(SPAN / 2 / data.res[0])
        size = SPAN // STEP
        window = Window(column - half, row - half, 2 * half, 2 * half)
        heights = data.read(1, window=window, out_shape=(size, size), boundless=True, masked=True,
                            fill_value=data.nodata, resampling=Resampling.bilinear)
        return heights.filled(np.nan).astype("f4")


def save(name: str, heights: np.ndarray, scale: float) -> None:
    out = SOURCE / f"{name}.png"
    with rasterio.open(out, "w", driver="PNG", width=heights.shape[1], height=heights.shape[0], count=1, dtype="uint16", ZLEVEL=9) as png:
        png.write(np.round(heights / scale).astype("u2"), 1)
    print(f"wrote {out}, {out.stat().st_size / 1e6:.2f} MB")


def tantalus() -> None:
    # The lidar stops just east of the crest. The 30 m model fills in the rest, which the view never shows up close.
    lidar = read("hrdem-mosaic-2m")
    heights = np.where(np.isnan(lidar), read("mrdem-30"), lidar)
    # Below the light there is only shadow, so whole steps of 4 m are plenty and keep the file small.
    save("tantalus", np.where(heights < 1100, np.round(heights / 4) * 4, heights), SCALE)


def black_tusk() -> None:
    url = "https://datacube-prod-data-public.s3.ca-central-1.amazonaws.com/store/elevation/cdem-cdsm/cdem/cdem-canada-dem.tif"
    print("reading cdem", flush=True)
    with rasterio.Env(GDAL_DISABLE_READDIR_ON_OPEN="EMPTY_DIR"), rasterio.open(f"/vsicurl/{url}") as data:
        x, y = transform("EPSG:4326", data.crs, [-123.0453], [49.9747])
        row, column = data.index(x[0], y[0])
        save("black-tusk", data.read(1, window=Window(column - 249, row - 249, 500, 500)).astype("f4"), 0.1)


wanted = sys.argv[1:] or ["tantalus", "black-tusk"]
if "tantalus" in wanted:
    tantalus()
if "black-tusk" in wanted:
    black_tusk()
