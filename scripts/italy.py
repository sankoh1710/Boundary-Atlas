"""Run from repo root with shapely >=2.1 and pyshp >=3. ISTAT 2026, CC BY 4.0."""
import json
from pathlib import Path
from tempfile import TemporaryDirectory
from urllib.request import urlretrieve
from zipfile import ZipFile

import shapefile
from shapely import coverage_simplify
from shapely.geometry import shape
from shapely.ops import polylabel

SOURCE = 'https://www.istat.it/storage/cartografia/confini_amministrativi/generalizzati/2026/Limiti01012026_g.zip'
TYPES = {
    'Provincia': 'Province',
    'Provincia autonoma': 'Autonomous province',
    'Libero consorzio di comuni': 'Free municipal consortium',
    'Unità non amministrativa': 'Statistical area',
    'Città metropolitana': 'Metropolitan city',
}


def save(name, data):
    Path(f'src/data/it-{name}.json').write_text(
        json.dumps(data, ensure_ascii=False, separators=(',', ':')), encoding='utf8')


def point(x, y):
    # ISTAT UTM coordinates in metres, 100 m per SVG unit.
    return round((x - 300000) / 100), round((5230000 - y) / 100)


def svg(area):
    polygons = list(getattr(area, 'geoms', [area]))
    label = polylabel(max(polygons, key=lambda p: p.area), tolerance=40)
    path = ''
    for polygon in polygons:
        for ring in [polygon.exterior, *polygon.interiors]:
            pts = dict.fromkeys(point(x, y) for x, y in list(ring.coords)[:-1])
            if len(pts) >= 3:
                path += 'M' + ' '.join(f'{x},{y}' for x, y in pts) + 'Z'
    assert path
    x, y, u, v = area.bounds
    return dict(d=path, box=point(x, v) + point(u, y), label=point(label.x, label.y))


def build(root):
    for layer, count, tolerance in [('Reg', 20, 850), ('ProvCM', 110, 450), ('Com', 7894, 125)]:
        records, areas = {}, {}
        with shapefile.Reader(str(next(root.glob(layer + '*/*.shp')))) as reader:
            for item in reader.iterShapeRecords():
                r = item.record
                region = f'it-r{r.COD_REG:02}'
                if layer == 'Reg':
                    key = region
                    records[key] = r.DEN_REG
                elif layer == 'ProvCM':
                    key = f'it-p{r.COD_PROV:03}'
                    records[key] = [r.DEN_UTS, region, TYPES[r.TIPO_UTS]]
                else:
                    key = 'it-c' + r.PRO_COM_T
                    records[key] = [r.COMUNE, f'it-p{r.COD_PROV:03}']
                areas[key] = shape(item.shape.__geo_interface__)
        if layer == 'Com':
            # ISTAT changes on 31 January and 21 February 2026.
            ids = {v[0]: k for k, v in records.items()}
            for a, b, key, name in [
                ('Lirio', 'Montalto Pavese', ids['Montalto Pavese'], 'Montalto Pavese'),
                ('Castegnero', 'Nanto', 'it-c-castegnero-nanto', 'Castegnero Nanto'),
            ]:
                parent = records.pop(ids[a])[1]
                assert records.pop(ids[b])[1] == parent
                areas[key] = areas.pop(ids[a]).union(areas.pop(ids[b]))
                records[key] = [name, parent]
        assert len(records) == count
        save(layer, records)
        simplified = coverage_simplify(list(areas.values()), tolerance)
        save(layer + '-map', {k: svg(g) for k, g in zip(areas, simplified)})


if __name__ == '__main__':
    with TemporaryDirectory() as tmp:
        archive, _ = urlretrieve(SOURCE, Path(tmp) / 'italy.zip')
        with ZipFile(archive) as source:
            source.extractall(tmp)
        build(Path(tmp))
