# Boundary Atlas

[Explore England](https://boundary-atlas.vercel.app) · [Explore Germany](https://boundary-atlas.vercel.app/#de) · [Explore France](https://boundary-atlas.vercel.app/#fr) · [Explore Italy](https://boundary-atlas.vercel.app/#it) · [Try Stockton-on-Tees](https://boundary-atlas.vercel.app/#d-stockton-on-tees)

Built with React, Vite and SVG.

**How is a country divided within itself?**

Boundary Atlas is a small interactive atlas for exploring that question, starting with England. Pick a place and switch between a **map**, a **tree graph** and **nested sets** to see where it is, what it belongs to and what lies inside it.

## How I got here

I was watching a video about England’s 48 ceremonial counties. The lines between them caught my attention. I could trace the outline of one country and, without leaving it, keep finding more borders. I started calling this **boundaries within boundaries**.

One of my first questions was, *Are counties like cities?*

I wanted to stay with that observation for a while. A tree graph gave me another way to look at it. I could start with England and follow a branch down to a particular town. Or I could start with a town and work my way back up. That was when I started thinking about building a minimal site where I could do both. England would be the first map in the atlas. The boundaries inside it would be the subject.

Then I turned the question around. **If 48 counties make up one country, what does it mean to divide a whole into parts?** That took me back to set theory and a concept I’d studied in discrete mathematics called a *partition*. Every member of a set belongs to exactly one part, and the parts together cover the whole set.

The interesting bit came when I put two ways of dividing England side by side. The nine regions give me one partition. The 48 ceremonial counties give me another. Do the lines always fit neatly inside one another?

## Try it with North Yorkshire

1. Open **Map** and switch from **Regions** to **Counties**. Look for North Yorkshire.

2. Return to England. Open **Tree graph** and explore **North East**, then **Yorkshire and the Humber**. Both branches include North Yorkshire, marked **Part only**.

3. Search for **Stockton-on-Tees** and choose the **Unitary authority**. Use **Compare** to check it against County Durham, then North Yorkshire. The district straddles the River Tees, with a part in each county.

The same district appears along two paths. These are the links you can follow in the atlas.

```mermaid
flowchart TD
    D["County Durham"] -->|includes part of| S["Stockton-on-Tees district"]
    N["North Yorkshire"] -->|includes part of| S
    S --> B["Billingham"]
    S --> Y["Yarm"]
```

Billingham is on the County Durham side. Yarm is on the North Yorkshire side. Follow either town back up and you’ll pass through the same district, then reach a different county. That’s why the atlas stores paths and lets a place have more than one parent. It still counts the district once.

I built this to explore a question of my own. Once I could use it, I started thinking about travellers and anyone who enjoys learning about countries. You can start with a town you plan to visit and see how much geography you can discover just by working out where it fits.

## Exploring the atlas

| View | What you can explore |
| --- | --- |
| Map | Switch between regions and ceremonial counties. Pan, zoom or select an area. |
| Tree graph | Follow direct links from one area to the next. Look for **Part only** where boundaries cross. |
| Nested sets | See several groups side by side and inspect the places inside each one. |

Press `/` to search. **Compare** shows how two entries relate. **Notes** saves observations about a place in your browser’s local storage. **Guide** explains the geography and the mathematics.

The December 2026 dataset contains **9 regions, 48 ceremonial counties, 296 district-level areas and 388 selected places**.

## Run locally

Use Node.js 22.12+ or 24 LTS and npm. No API keys or database are required.

```sh
git clone https://github.com/sankoh1710/Boundary-Atlas.git
cd Boundary-Atlas
npm ci
npm run dev
```

Open the local URL Vite prints. Use `npm test` for the data and relationship tests. Run `npm run build` followed by `npm run preview` to check the production build. Vercel builds the main branch with Vite and serves `dist/`.

## How it works

- [England data](src/data/england.js) records the region, ceremonial county, district and selected settlements in each row.
- [The model](src/model.js) builds one path per example settlement. Stable IDs keep a single record for shared areas. Filtering the full paths preserves the distinction between the two sides of Stockton-on-Tees.
- [The interface](src/main.jsx) uses those paths for search, comparison, tree navigation, nested sets and shareable place links. The URL carries the place ID. Notes are browser-local and remain on the device and site where they were written.
- [The SVG map](src/Map.jsx) draws three layers in British National Grid coordinates. Each area has a label point, a bounding box and an SVG path. The build bundles all geometry, so interacting with the map needs no tile server. The production build includes Vercel Web Analytics.
- [Tests](test/atlas.test.js) check counts, paths, region and county intersections, search and coverage of all 353 mapped areas.

## Map sources and limitations

The boundaries are simplified for exploration. Small islands may be omitted. A place opens its containing district. This atlas does not draw town boundaries or claim to cover every settlement.

The [map preparation script](scripts/build_map.py) joins the 296 district names to [ONS May 2026 local authority districts](https://www.arcgis.com/home/item.html?id=2765f2f9aeee413eac318d40a3afff73). It groups districts into regions and approximates ceremonial counties. For Stockton-on-Tees it uses [May 2026 wards](https://www.arcgis.com/home/item.html?id=f642baf54ffc40f99f8030d120e507fa) to approximate the split at the River Tees. Simplification preserves shared edges. [Nearby coastlines](scripts/context.py) use [Natural Earth land at 1:10m](https://www.naturalearthdata.com/downloads/10m-physical-vectors/10m-land/).

The generated geometry is checked in. To regenerate it, install Shapely 2.1+ and GeoPandas in a Python environment, then run these commands from the repository root.

```sh
python scripts/build_map.py
curl -fL https://naturalearth.s3.amazonaws.com/10m_physical/ne_10m_land.zip -o /tmp/ne_10m_land.zip
python scripts/context.py /tmp/ne_10m_land.zip
npm test
```

Contains OS data © Crown copyright and database right 2026. Contains National Statistics data © Crown copyright and database right 2026. See [ONS licences](https://www.ons.gov.uk/methodology/geography/licences) and the [Open Government Licence v3.0](https://www.nationalarchives.gov.uk/doc/open-government-licence/version/3/).

## Geography references

- [Office for National Statistics · Geography of England](https://www.ons.gov.uk/methodology/geography/ukgeographies/administrativegeography/england)
- [Ordnance Survey · Ceremonial county boundaries creation process (PDF)](https://www.ordnancesurvey.co.uk/documents/product-support/ceremonial-county-boundaries-creation-process.pdf)
- [GOV.UK · Local government structure and elections](https://www.gov.uk/guidance/local-government-structure-and-elections)
- [Cabinet Office · List of cities](https://www.gov.uk/government/publications/list-of-cities/list-of-cities-html)

## [Explore modern Germany](https://boundary-atlas.vercel.app/#de)

Use the country selector to switch between England, Germany, France and Italy. The German view goes directly from 16 federal states to 400 district-level areas, including independent cities. It skips intermediate regions and stops before municipalities. Search for Bayern or Bavaria and compare the two München entries.

The map uses [VG250, 31 December 2025](https://daten.gdz.bkg.bund.de/produkte/vg/vg250_ebenen_1231/aktuell/vg250_12-31.utm32s.shape.ebenen.zip). To regenerate the SVG paths, install pyshp 3 and Shapely 2.2, extract the archive and run `python scripts/germany.py path/to/VG250_KRS.shp`. The current release link may change over time.

© [BKG](https://www.bkg.bund.de) (2026) [dl-de/by-2-0](https://www.govdata.de/dl-de/by-2-0), [Datenquellen](https://sgx.geodatenzentrum.de/web_public/gdz/datenquellen/datenquellen_vg_nuts.pdf). Land boundaries simplified, aggregated and converted to SVG.

## [Explore France](https://boundary-atlas.vercel.app/#fr)

Explore 18 regions and 101 departments, including [French Guiana](https://boundary-atlas.vercel.app/#fr-r03). The five overseas regions appear in separate insets at different scales. This geographic hierarchy stops at departments and excludes territories outside the regional system.

Run `python scripts/france.py` with Shapely and pyproj to rebuild the projected SVG paths from [IGN / Etalab, Contours administratifs 2026](https://www.data.gouv.fr/datasets/contours-administratifs), generalized to 1 km under [Licence Ouverte 2.0](https://www.etalab.gouv.fr/licence-ouverte-open-licence/).

## [Explore Italy](https://boundary-atlas.vercel.app/#it)

Italy covers 20 regions, 110 provincial areas and 7,894 municipalities. Try [Lazio](https://boundary-atlas.vercel.app/#it-r12) → [Roma](https://boundary-atlas.vercel.app/#it-p058) → Tivoli. The provincial layer includes statistical areas as well as local authorities.

Run `python scripts/italy.py` with Shapely 2.1+ and pyshp 3 to regenerate the simplified [ISTAT boundaries](https://www.istat.it/notizia/confini-delle-unita-amministrative-a-fini-statistici-al-1-gennaio-2018-2/) (1 January 2026, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)). The generator combines polygons for the [two changes through 21 February](https://www.istat.it/wp-content/uploads/2026/02/Novita-2026-2017-26febbraio2026.pdf). Small islands may be omitted.

### Featured cities

Country maps start with four curated destinations each. These are editorial picks, not a ranking by visitor count. The pins locate city centres. Selecting one opens the corresponding atlas entry. In France this is the department, in London the region, and for other English settlements the map outlines the containing district. Choose **All areas** or a layer to browse the existing administrative coverage. Tree and nested views keep the full hierarchy.

Vite splits the Italian municipality geometry into generated province files during development and builds. A city or province requests one file, a region requests its provinces, and the national municipality layer requests the full file. Other provinces remain clickable for context.
