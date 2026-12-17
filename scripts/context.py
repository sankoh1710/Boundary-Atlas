"""Prepare neighbouring coastlines with GeoPandas and Natural Earth 1:10m land."""
import json
import sys
from pathlib import Path
import geopandas as gpd
import shapely as geo
from build_map import encode

land = gpd.read_file(sys.argv[1], bbox=(-15, 47, 10, 62))
parts = geo.get_parts(land.geometry)
# Keep the island of Ireland, Isle of Man and the nearby continental coast.
outlines = geo.union_all([
    geo.box(-13, 50, -5.23, 55.43),
    geo.box(-5, 54, -4.2, 54.5),
    geo.box(-6, 47, 10, 49.7),
    geo.box(2, 49.7, 10, 54),
])
pieces = [p.intersection(geo.box(-14, 44, 12, 60)) for p in parts
          if p.area > .0005 and p.intersects(outlines) and not p.contains(geo.Point(0, 52))]
projected = gpd.GeoSeries(pieces, crs=4326).to_crs(27700)
land = geo.union_all(projected).simplify(850)
Path('src/data/coasts.json').write_text(json.dumps(encode(land)['d']) + '\n')
