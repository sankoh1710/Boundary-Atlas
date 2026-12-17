"""Rebuild the offline SVG paths with Python 3, Shapely 2.1+ and Node.js."""
import json
from pathlib import Path
import subprocess
from urllib.request import urlopen

import shapely as geo
from shapely.geometry import shape
from shapely.ops import polylabel

BASE = 'https://services1.arcgis.com/ESMARspQHYMw9BZ9/arcgis/rest/services/'
QUERY = '/FeatureServer/0/query?where=1%3D1&'
FIELDS = 'outFields=*&outSR=27700&f=geojson'
DISTRICTS = BASE + 'Local_Authority_Districts_May_2026_Boundaries_UK_BSC' + QUERY + FIELDS
WARDS = (BASE + 'WD_MAY_2026_UK_BSC' + QUERY
         + 'geometry=435000,507000,455000,529000&geometryType=esriGeometryEnvelope&inSR=27700&' + FIELDS)
# Approximate the ceremonial split along the River Tees using wards on its south bank.
SOUTH = {'Southern Villages', 'Mandale & Victoria', 'Village', 'Ingleby Barwick South',
         'Ingleby Barwick North', 'Yarm', 'Stainsby Hill'}


def fetch(url):
    with urlopen(url, timeout=90) as source:
        data = json.load(source)
    assert not data.get('exceededTransferLimit')
    return data['features']


def normal(name):
    return name.split(', City of')[0].split(', County of')[0].replace('.', '').replace("'", '’')


def load():
    query = """import {byLevel} from './src/model.js'
    console.log(JSON.stringify(byLevel[3].map(n=>[n.name,n.id,n.region,n.parents[0].id])))"""
    rows = json.loads(subprocess.check_output(['node', '--input-type=module', '-e', query]))
    records = {name: (key, region, county) for name, key, region, county in rows}
    wards = {f['properties']['WD26NM']: shape(f['geometry']) for f in fetch(WARDS)
             if f['properties']['LAD26NM'] == 'Stockton-on-Tees'}
    parts = {}
    for f in fetch(DISTRICTS):
        code = f['properties']['LAD26CD']
        if not code.startswith(('E', 'S', 'W')):
            continue
        area = shape(f['geometry'])
        if not code.startswith('E'):
            parts[code, code[0], code[0]] = area
            continue
        key, region, county = records.pop(normal(f['properties']['LAD26NM']))
        if key == 'd-stockton-on-tees':
            assert geo.union_all(list(wards.values())).equals(area)
            parts[key, region, 'nyo'] = geo.union_all([wards[n] for n in SOUTH])
            county = 'dur'
            area = geo.union_all([w for n, w in wards.items() if n not in SOUTH])
        parts[key, region, county] = area
    assert not records
    return parts


def point(x, y):
    return [round(x / 100), -round(y / 100)]


def encode(area):
    polygons = sorted(geo.get_parts(area), key=lambda a: a.area, reverse=True)
    centre = polylabel(polygons[0], tolerance=100)
    left, bottom, right, top = area.bounds
    path = []
    for polygon in polygons:
        if polygon.area < 300000 and polygon != polygons[0]:
            continue
        for ring in geo.get_rings(polygon):
            pairs = [point(x, y) for x, y in list(ring.coords)[:-1]]
            path.append('M' + ' '.join(f'{x},{y}' for x, y in pairs) + 'Z')
    return dict(d=''.join(path), box=point(left, top)+point(right, bottom),
                label=point(centre.x, centre.y))


def build():
    parts = load()
    shapes = list(parts.values())
    assert geo.coverage_is_valid(shapes)
    simple = geo.coverage_simplify(shapes, 350)
    layers = {'regions': {}, 'counties': {}, 'districts': {}, 'context': {}}
    for (district, region, county), area in zip(parts, simple):
        keys = [('context', region)] if region in ('S', 'W') else [
            ('districts', district), ('counties', county), ('regions', region)]
        for name, key in keys:
            layers[name].setdefault(key, []).append(area)
    for name, groups in layers.items():
        output = {}
        for key, areas in sorted(groups.items()):
            area = geo.coverage_union_all(areas)
            if name == 'context':
                area = geo.clip_by_rect(area, 0, 0, 700000, 850000)
            output[key] = encode(area)
        Path('src/data', name+'.json').write_text(json.dumps(output, separators=(',', ':'))+'\n')


if __name__ == '__main__':
    build()
