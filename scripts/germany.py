"""Run from repo root with the extracted VG250_KRS.shp path (pyshp 3, shapely 2.2).
© BKG (2026) dl-de/by-2-0, Datenquellen:
https://sgx.geodatenzentrum.de/web_public/gdz/datenquellen/datenquellen_vg_nuts.pdf
Land only, simplified and scaled from ETRS89 / UTM zone 32N to 100 m SVG units.
"""
import json
import sys
import shapefile
import shapely as geo
from shapely.ops import polylabel

reader = shapefile.Reader(sys.argv[1])
rows = [s for s in reader.iterShapeRecords() if s.record.GF == 4]
areas = [geo.geometry.shape(s.shape.__geo_interface__) for s in rows]
assert geo.coverage_is_valid(areas)
areas = geo.coverage_simplify(areas, 660)

def svg(area):
    def point(x, y):
        return [round(x / 100) - 2400, 52400 - round(y / 100)]
    polygons = list(geo.get_parts(area))
    label = polylabel(max(polygons, key=lambda p: p.area), tolerance=100)
    x, y, u, v = area.bounds
    path = ''
    for polygon in polygons:
        for ring in [polygon.exterior, *polygon.interiors]:
            coords = [point(*p[:2]) for p in list(ring.coords)[:-1]]
            if len(set(map(tuple, coords))) >= 3:
                path += 'M' + ' '.join(f'{a},{b}' for a, b in coords) + 'Z'
    return dict(d=path, box=point(x, v)+point(u, y), label=point(label.x, label.y))

states, districts = {}, {}
for row, area in zip(rows, areas):
    r = row.record
    states.setdefault('de-'+r.SN_L, []).append(area)
    districts['de-'+r.AGS] = dict(name=r.GEN, kind=r.BEZ, **svg(area))
assert len(states) == 16 and len(districts) == 400
states = {k: svg(geo.coverage_union_all(v)) for k, v in states.items()}
for name, data in [('states', states), ('kreise', districts)]:
    with open(f'src/data/{name}.json', 'w') as f:
        json.dump(data, f, ensure_ascii=False, separators=(',', ':'))
