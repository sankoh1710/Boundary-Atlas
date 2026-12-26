import { cities } from './cities.js'
import itRegions from './data/it-Reg.json' with { type: 'json' }
import itAreas from './data/it-ProvCM.json' with { type: 'json' }
import comuni from './data/it-Com.json' with { type: 'json' }
export const italian = (n) => countryId(n) === 'it'
import { states, aliases } from './data/germany.js'
import kreise from './data/kreise.json' with { type: 'json' }
import frRegions from './data/fr-regions.json' with { type: 'json' }
import departments from './data/fr-departements.json' with { type: 'json' }
export const countryId = (n) => n.paths[0][0]
export const french = (n) => countryId(n) === 'fr'
export const german = (n) => n.paths[0][0] === 'de'
export const mapLevels = (n) => levelsFor(n).slice(0, italian(n) ? 3 : 4)
export const mapFocus = (n) => (italian(n) && n.level === 3 ? n.parents[0] : n)
export const levelsFor = (n) =>
  italian(n)
    ? ['Country', 'Regions', 'Provincial areas', 'Municipalities']
    : french(n)
      ? ['Country', 'Regions', 'Departments']
      : german(n)
        ? ['Country', 'States', 'Districts']
        : levels
import { regions, counties } from './data/england.js'
// Paths describe intersections. A node can be reached by multiple paths.
const nodes = {},
  paths = [],
  byLevel = [[], [], [], [], []]
const uniq = (a) => [...new Set(a)]
const order = (a, b) => a.name.localeCompare(b.name, 'en')
function add(id, name, type, level) {
  if (!nodes[id]) {
    nodes[id] = { id, name, type, level, paths: [] }
    byLevel[level].push(nodes[id])
  }
  return nodes[id]
}
function slug(s) {
  return s.toLowerCase().replace(/[^a-z0-9]+/g, '-')
}
buildEngland()
add('de', 'Germany', 'Country', 0).alias = 'Deutschland'
for (const [code, name, alias, fill] of states) {
  const state = add(
    'de-' + code,
    name,
    ['02', '04', '11'].includes(code) ? 'City-state' : 'Federal state',
    1,
  )
  Object.assign(state, { alias, fill })
}
for (const [id, { name, kind }] of Object.entries(kreise)) {
  const city = ['Kreisfreie Stadt', 'Stadtkreis'].includes(kind)
  const district = add(id, name, city ? 'Independent city' : 'District', 2)
  Object.assign(district, { alias: aliases[name], kind })
  const path = ['de', id.slice(0, 5), id]
  paths.push(path)
  for (const key of path) nodes[key].paths.push(path)
}
const frenchRegions = {
  '01': ['#88c9bb', null, 'the Caribbean'],
  '02': ['#ed8975', null, 'the Caribbean'],
  '03': [
    '#a7cd86',
    'French Guiana',
    'South America, bordering Brazil and Suriname',
  ],
  '04': ['#95bae7', 'Reunion', 'the Indian Ocean'],
  '06': ['#eac073', null, 'the Indian Ocean'],
  11: ['#ed8975'],
  24: ['#a8cc84'],
  27: ['#b6a4de'],
  28: ['#eac073', 'Normandy'],
  32: ['#88c9bb'],
  44: ['#95bae7'],
  52: ['#95bae7'],
  53: ['#88c9bb', 'Brittany'],
  75: ['#eaa3a1'],
  76: ['#88c9bb', 'Occitania'],
  84: ['#eac073'],
  93: ['#95bae7'],
  94: ['#b6a4de', 'Corsica'],
}
add('fr', 'France', 'Country', 0)
for (const [id, { name, region }] of Object.entries(frRegions)) {
  const [fill, alias, location] = frenchRegions[region]
  Object.assign(add(id, name, location ? 'Overseas region' : 'Region', 1), {
    fill,
    alias,
    location,
  })
}
for (const [id, { name, region }] of Object.entries(departments)) {
  const parent = nodes['fr-r' + region]
  const department = add(
    id,
    name,
    parent.location ? 'Overseas department' : 'Department',
    2,
  )
  if (parent.location) department.alias = parent.alias
  const path = ['fr', parent.id, id]
  paths.push(path)
  for (const key of path) nodes[key].paths.push(path)
}
add('it', 'Italy', 'Country', 0).alias = 'Italia'
const italianNames = {
  Piemonte: 'Piedmont',
  "Valle d'Aosta/Vallée d'Aoste": 'Aosta Valley',
  Lombardia: 'Lombardy',
  'Trentino-Alto Adige/Südtirol': 'Trentino-South Tyrol',
  Toscana: 'Tuscany',
  Lazio: 'Latium',
  Puglia: 'Apulia',
  Sicilia: 'Sicily',
  Sardegna: 'Sardinia',
  Roma: 'Rome',
  Firenze: 'Florence',
  Torino: 'Turin',
  Venezia: 'Venice',
  Milano: 'Milan',
  Napoli: 'Naples',
  Genova: 'Genoa',
  Padova: 'Padua',
  Siracusa: 'Syracuse',
}
const palette = [
  '#88c9bb',
  '#ed8975',
  '#eac073',
  '#b6a4de',
  '#95bae7',
  '#ed8975',
  '#95bae7',
  '#ed8975',
  '#a8cc84',
  '#b6a4de',
  '#eac073',
  '#95bae7',
  '#88c9bb',
  '#b6a4de',
  '#eac073',
  '#ed8975',
  '#88c9bb',
  '#95bae7',
  '#eac073',
  '#b6a4de',
]
for (const [id, name] of Object.entries(itRegions)) {
  const type = ['02', '04', '06', '19', '20'].includes(id.slice(-2))
    ? 'Autonomous region'
    : 'Region'
  Object.assign(add(id, name, type, 1), {
    fill: palette[Number(id.slice(-2)) - 1],
    alias: italianNames[name],
  })
}
for (const [id, [name, , type]] of Object.entries(itAreas))
  add(id, name, type, 2).alias = italianNames[name]
for (const [id, [name, area]] of Object.entries(comuni)) {
  add(id, name, 'Municipality', 3).alias = italianNames[name]
  const path = ['it', itAreas[area][1], area, id]
  paths.push(path)
  for (const key of path) nodes[key].paths.push(path)
}
function linkPaths() {
  for (const n of Object.values(nodes)) {
    const cache = []
    n.at = (i) =>
      (cache[i] ??= uniq(n.paths.map((p) => p[i]).filter(Boolean))
        .map((id) => nodes[id])
        .sort(order))
    n.parents = n.level ? n.at(n.level - 1) : []
    n.children = n.level < 4 ? n.at(n.level + 1) : []
    n.region = n.paths[0][1]
  }
}
linkPaths()

function buildEngland() {
  add('eng', 'England', 'Country', 0)
  for (const [r, [name]] of Object.entries(regions)) add(r, name, 'Region', 1)
  for (const row of counties.trim().split('\n')) {
    const [reg, c, name, entries] = row.split('|')
    add(c, name, 'Ceremonial county', 2)
    for (const e of entries.split(';')) {
      const [record, examples] = e.split(':')
      const region = record.startsWith('@') ? record.slice(1, 3) : reg
      const d = record.replace(/^@../, '')
      const dn = d.replace(/^\*/, '')
      const type =
        c === 'lnd'
          ? 'Special authority'
          : c === 'lon'
            ? 'London borough'
            : dn === 'Isles of Scilly'
              ? 'Special authority'
              : d.startsWith('*')
                ? 'Unitary authority'
                : ['wyr', 'syo', 'wmd', 'mer', 'gmn', 'taw'].includes(c)
                  ? 'Metropolitan borough'
                  : 'Non-metropolitan district'
      const district = add('d-' + slug(dn), dn, type, 3)
      for (const s of examples.split(',')) {
        const sn = s.replace(/^[!~]/, '')
        const town = add(
          district.id + '-' + slug(sn),
          sn,
          s.startsWith('!') ? 'City' : s.startsWith('~') ? 'Locality' : 'Town',
          4,
        )
        const path = ['eng', region, c, district.id, town.id]
        paths.push(path)
        for (const id of path) nodes[id].paths.push(path)
      }
    }
  }
}
const partial = {
  nyo: 'North Yorkshire crosses two regions. Middlesbrough, Redcar and Cleveland and the part of Stockton-on-Tees south of the Tees lie in the North East. The rest belongs to Yorkshire and the Humber.',
  lin: 'North Lincolnshire and North East Lincolnshire belong to Yorkshire and the Humber. The rest of this county is in the East Midlands.',
  'd-stockton-on-tees':
    'The River Tees splits this district. Its northern part is in County Durham and its southern part is in North Yorkshire.',
}
const special = {
  eng: 'England is one of the four countries of the United Kingdom.',
  lo: 'The London region includes two ceremonial counties. The City of London is separate from Greater London for ceremonial purposes.',
  lon: 'The ceremonial county of Greater London covers the 32 London boroughs. The wider administrative area also includes the City of London.',
  lnd: 'The historic Square Mile forms its own ceremonial county, separate from the 32 London boroughs.',
  'd-city-of-london':
    'The City of London Corporation governs the Square Mile. It is separate from London’s 32 borough councils.',
  brs: 'Bristol is a city, a unitary authority and a ceremonial county. Explore each role separately.',
  cum: 'Cumbria remains a ceremonial county. Two unitary authorities replaced the county council and six districts in 2023.',
  wmd: 'This metropolitan county shares its name with the larger West Midlands region.',
  ...partial,
}
function describe(n) {
  if (italian(n)) {
    if (!n.level)
      return 'Explore Italy’s 20 regions, their provincial areas and the municipalities known as comuni.'
    const name = n.alias ? n.name + ' (' + n.alias + ')' : n.name
    if (n.level === 1)
      return name + ' contains ' + n.at(3).length + ' municipalities.'
    if (n.level === 2)
      return (
        n.type +
        ' in ' +
        n.parents[0].name +
        ' with ' +
        n.children.length +
        ' municipalities.' +
        (n.type === 'Statistical area'
          ? ' This grouping has no separate provincial government.'
          : '')
      )
    return (
      name +
      ' is a municipality in ' +
      n.parents[0].name +
      ', ' +
      nodes[n.region].name +
      '.'
    )
  }
  if (french(n)) {
    if (!n.level)
      return 'Explore 18 regions and 101 departments. The five overseas regions are shown below metropolitan France at separate scales.'
    const region = nodes[n.region]
    const name = region.alias
      ? region.name + ' (' + region.alias + ')'
      : region.name
    if (region.location)
      return (
        name +
        ' lies in ' +
        region.location +
        '. The region and department cover the same area.'
      )
    if (n.level === 1)
      return name + ' contains ' + n.children.length + ' departments.'
    return (
      n.name + ' is department ' + n.id.slice(4) + ' in ' + region.name + '.'
    )
  }
  if (german(n)) {
    if (!n.level)
      return 'Explore Germany’s 16 federal states and their districts and independent cities.'
    if (n.level === 1) {
      if (n.id === 'de-04')
        return 'The city-state of Bremen consists of two cities, Bremen and Bremerhaven.'
      if (n.type === 'City-state')
        return (
          n.name +
          ' is both a federal state and a city. Both levels cover the same area.'
        )
      return (
        (n.alias === n.name ? n.name : n.name + ' (' + n.alias + ')') +
        ' is one of Germany’s 16 federal states.'
      )
    }
    if (n.id === 'de-09184')
      return 'Munich district surrounds part of Munich. The city has its own administration and lies outside the district.'
    return (
      (n.alias && n.alias !== n.name ? n.alias + ' · ' : '') +
      n.kind +
      ' in ' +
      n.parents[0].name +
      '. ' +
      (n.type === 'Independent city'
        ? 'This city also handles district responsibilities.'
        : 'This district groups several municipalities.')
    )
  }
  if (special[n.id]) return special[n.id]
  if (n.level === 1) {
    let shared = n.children.filter((x) => partial[x.id])
    if (shared.length)
      return (
        'This region includes part of ' +
        shared.map((x) => x.name).join(' and part of ') +
        '. Open a shared county to explore both sides.'
      )
    return 'One of England’s nine regions, used to group areas for statistics and comparison.'
  }
  if (n.level === 2)
    return (
      'A ceremonial county in ' +
      n.parents[0].name +
      '. Its boundaries group the local government areas below.'
    )
  if (n.level === 3)
    return {
      'London borough':
        'One of the 32 boroughs governed by a local council alongside the Greater London Authority.',
      'Metropolitan borough':
        'A district in a metropolitan county. Its council manages most local services.',
      'Unitary authority':
        'One council provides both county and district services here.',
      'Special authority':
        'This area has a distinctive system of local government.',
      'Non-metropolitan district':
        'Local services are split between a district council and a county council.',
    }[n.type]
  return {
    City: 'City status is a formal honour. Its legal extent can differ from the built-up area.',
    Town: 'A settlement within a local government district. A town can share its name with the district.',
    Locality:
      'A named area within London. It is shown here as a place, without a separate administrative tier.',
  }[n.type]
}

export { nodes, paths, byLevel, order, describe }

export const levels = ['Country', 'Regions', 'Counties', 'Districts', 'Places']
export const color = (n, shade = 1) =>
  n.level ? (nodes[n.region].fill ?? regions[n.region][shade]) : '#204964'
export function isPartial(parent, child) {
  return child.paths.some((p) => p[parent.level] !== parent.id)
}
const normalize = (s) =>
  s
    .toLowerCase()
    .normalize('NFD')
    .replace(/ß/g, 'ss')
    .replace(/[^a-z0-9]/g, '')
for (const city of Object.values(cities).flat()) {
  nodes[city.id].featuredName = city.name
}
const entries = Object.values(nodes)
  .sort(order)
  .map((node) => ({
    node,
    name: normalize(node.name),
    alias: normalize(node.alias || ''),
    city: normalize(node.featuredName || ''),
  }))
export function search(query) {
  const q = normalize(query)
  if (!q) return []
  const score = (name) => (name === q ? 0 : name.startsWith(q) ? 1 : 2)
  const rank = (e) => Math.min(score(e.name), score(e.alias), score(e.city))
  return entries
    .filter(
      (e) => e.name.includes(q) || e.alias.includes(q) || e.city.includes(q),
    )
    .sort((a, b) => rank(a) - rank(b) || a.node.level - b.node.level)
    .map((e) => e.node)
}
export function relation(a, b) {
  if (countryId(a) !== countryId(b))
    return 'These places are in different countries.'
  if (a.id === b.id) return 'These are the same entry.'
  const [outer, inner] = a.level <= b.level ? [a, b] : [b, a]
  if (inner.at(outer.level).includes(outer)) {
    return isPartial(outer, inner)
      ? 'Part of ' + inner.name + ' lies in ' + outer.name + '.'
      : inner.name + ' falls within ' + outer.name + ' in the atlas.'
  }
  for (let i = Math.max(a.level, b.level) + 1; i < 5; i++) {
    const shared = a.at(i).filter((n) => b.at(i).includes(n))
    if (shared.length)
      return (
        'Both include part of ' + shared.map((n) => n.name).join(' and ') + '.'
      )
  }
  for (let i = Math.min(a.level, b.level) - 1; i >= 0; i--) {
    const shared = a.at(i).filter((n) => b.at(i).includes(n))
    if (shared.length)
      return (
        'Their closest shared ' +
        shared[0].type.toLowerCase() +
        ' is ' +
        shared[0].name +
        '.'
      )
  }
}
