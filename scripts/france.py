"""Generate France with Python, shapely 2 and pyproj. Run from repository root.
Source: IGN / Etalab, Contours administratifs 2026, Licence Ouverte 2.0.
"""
import json
from urllib.request import urlopen
from pyproj import Transformer
from shapely import affinity
from shapely.geometry import shape
from shapely.ops import polylabel, transform

BASE = 'https://etalab-datasets.geo.data.gouv.fr/contours-administratifs/2026/geojson/'
lambert = Transformer.from_crs(4326, 2154, always_xy=True)
insets = ['01', '02', '03', '04', '06']


def project(area, region):
    if region not in insets:
        # Lambert-93, 100 m per SVG unit, north at the top.
        return affinity.affine_transform(transform(lambert.transform, area),
                                         [.01, 0, 0, -.01, 0, 72000])
    lon, lat = area.centroid.coords[0]
    local = Transformer.from_crs(4326, f'+proj=aeqd +lat_0={lat} +lon_0={lon}', always_xy=True)
    area = transform(local.transform, area)
    x, y, u, v = area.bounds
    scale = 1340 / max(u-x, v-y)
    cx = 1760 + 2520 * insets.index(region)
    return affinity.affine_transform(area, [scale, 0, 0, -scale,
        cx - scale*(u+x)/2, 12800 + scale*(v+y)/2])


def svg(area):
    polygons = list(getattr(area, 'geoms', [area]))
    label = polylabel(max(polygons, key=lambda p: p.area), tolerance=2)
    path = ''
    for polygon in polygons:
        for ring in [polygon.exterior, *polygon.interiors]:
            points = [f'{round(x)},{round(y)}' for x, y in list(ring.coords)[:-1]]
            if len(set(points)) >= 3:
                path += 'M' + ' '.join(points) + 'Z'
    return dict(d=path, box=list(map(round, area.bounds)), label=[round(label.x), round(label.y)])


for layer, prefix, count in [('regions', 'fr-r', 18), ('departements', 'fr-d', 101)]:
    features = json.load(urlopen(BASE + layer + '-1000m.geojson'))['features']
    data = {}
    for item in features:
        props = item['properties']
        region = props.get('region', props['code'])
        if len(region) != 2:  # Skip collectivities outside the regional system.
            continue
        area = project(shape(item['geometry']), region)
        data[prefix + props['code']] = dict(name=props['nom'], region=region, **svg(area))
    assert len(data) == count
    with open(f'src/data/fr-{layer}.json', 'w') as f:
        json.dump(data, f, ensure_ascii=False, separators=(',', ':'))
