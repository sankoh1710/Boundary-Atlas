import assert from 'node:assert/strict'
import test from 'node:test'
import {
  byLevel as all,
  nodes,
  paths as allPaths,
  countryId,
  mapLevels,
  mapFocus,
} from '../src/model.js'
const byLevel = all.map((layer) => layer.filter((n) => countryId(n) === 'eng')),
  paths = allPaths.filter((p) => p[0] === 'eng')
import faces from '../src/data/counties.json' with { type: 'json' }
import labels from '../src/data/regions.json' with { type: 'json' }
import districts from '../src/data/districts.json' with { type: 'json' }
test('All 742 entries connect to a valid path and all mapped areas exist', () => {
  assert.equal(byLevel.map((l) => l.length).join(','), '1,9,48,296,388')
  for (const n of byLevel.flat()) {
    if (n.level < 4) assert(n.children.length, n.name)
    if (n.level) assert(n.parents.length, n.name)
    if (n.level === 2) assert(faces[n.id], n.id)
    if (n.level === 1) assert(labels[n.id], n.id)
    for (const p of n.paths) assert(p[n.level] === n.id)
  }
  for (const key in faces) assert(nodes[key.slice(0, 3)])
})
test('Split areas and council types', () => {
  assert.equal(nodes['d-stockton-on-tees'].at(2).length, 2)
  assert.equal(nodes['d-stockton-on-tees-yarm'].at(2)[0].id, 'nyo')
  assert.equal(nodes.lin.at(1).length, 2)
  assert.equal(nodes.nyo.at(1).length, 2)
  assert.equal(
    byLevel[3].filter((d) => d.type === 'Unitary authority').length,
    62,
  )
  assert.equal(
    byLevel[3].filter((d) => d.type === 'Non-metropolitan district').length,
    164,
  )
})
import { search, relation, isPartial } from '../src/model.js'
test('Each layer maps exactly the corresponding entries', () => {
  for (const [i, data] of [labels, faces, districts].entries()) {
    assert.deepEqual(
      Object.keys(data).sort(),
      byLevel[i + 1].map((x) => x.id).sort(),
    )
    for (const { box, d, label } of Object.values(data)) {
      assert.match(d, /^M[-0-9 ,MZ]+Z$/)
      assert.ok(box[0] < box[2] && box[1] < box[3])
      assert.ok(
        label[0] >= box[0] &&
          label[0] <= box[2] &&
          label[1] >= box[1] &&
          label[1] <= box[3],
      )
    }
  }
})
test('Names with punctuation, overlapping areas and unique IDs', () => {
  assert.equal(search("king's lynn")[0].name, 'King’s Lynn')
  assert.equal(search('stockton on tees')[0].id, 'd-stockton-on-tees')
  assert.equal(isPartial(nodes.ne, nodes.nyo), true)
  assert.match(relation(nodes.dur, nodes.nyo), /Stockton/)
  assert.match(relation(nodes.nyo, nodes['d-stockton-on-tees']), /Part/)
  assert.equal(new Set(paths.map((p) => p.join('/'))).size, 388)
})
import states from '../src/data/states.json' with { type: 'json' }
import kreise from '../src/data/kreise.json' with { type: 'json' }
test('Germany has 16 states and 400 district-level areas', () => {
  assert.equal(nodes.de.children.length, 16)
  assert.equal(nodes.de.at(2).length, 400)
  assert.equal(nodes['de-09'].children.length, 96)
  assert.equal(nodes['de-04'].children.length, 2)
  for (const [i, map] of [states, kreise].entries()) {
    assert.deepEqual(
      Object.keys(map).sort(),
      nodes.de
        .at(i + 1)
        .map((n) => n.id)
        .sort(),
    )
    for (const [id, { d, box, label }] of Object.entries(map)) {
      assert.match(d, /^M[-0-9 ,MZ]+Z$/)
      assert.equal(nodes[id].parents.length, 1)
      assert.equal(nodes[id].at(0)[0], nodes.de)
      assert.ok(label.every((v, j) => v >= box[j] && v <= box[j + 2]))
    }
  }
})
test('German place aliases and comparisons', () => {
  assert.equal(search('Bayern')[0].name, 'Bavaria')
  assert.equal(search('munchen').length, 2)
  assert.deepEqual(
    search('Munich')
      .map((n) => n.type)
      .sort(),
    ['District', 'Independent city'],
  )
  assert.match(relation(nodes.de, nodes.eng), /different countries/)
  assert.match(relation(nodes['de-09184'], nodes['de-09162']), /Bavaria/)
})
import frRegions from '../src/data/fr-regions.json' with { type: 'json' }
import departments from '../src/data/fr-departements.json' with { type: 'json' }
test('French maps match the hierarchy, including all overseas regions', () => {
  assert.equal(nodes.fr.children.length, 18)
  assert.equal(nodes.fr.at(2).length, 101)
  for (const [i, map] of [frRegions, departments].entries()) {
    assert.deepEqual(
      Object.keys(map).sort(),
      nodes.fr
        .at(i + 1)
        .map((n) => n.id)
        .sort(),
    )
    for (const [id, { d, label, box }] of Object.entries(map)) {
      assert.match(d, /^M[-0-9 ,MZ]+Z$/)
      assert.ok(label.every((v, j) => v >= box[j] && v <= box[j + 2]))
      assert.equal(nodes[id].parents.length, 1)
    }
  }
  const overseas = nodes.fr.children.filter((n) => n.location)
  assert.equal(overseas.length, 5)
  for (const region of overseas) assert.equal(region.children.length, 1)
  assert.equal(search('French Guiana')[0].id, 'fr-r03')
  assert.equal(nodes['fr-d973'].parents[0], nodes['fr-r03'])
  assert.equal(search('Finistere')[0].parents[0], search('Brittany')[0])
  assert.match(relation(nodes.fr, nodes.eng), /different countries/)
})

import itRegions from '../src/data/it-Reg-map.json' with { type: 'json' }
import itAreas from '../src/data/it-ProvCM-map.json' with { type: 'json' }

test('Italy maps regions and provincial areas and retains municipal membership', () => {
  for (const [index, map] of [itRegions, itAreas].entries()) {
    const layer = nodes.it.at(index + 1)
    assert.equal(layer.length, [20, 110][index])
    assert.equal(Object.keys(map).length, layer.length)
    for (const node of layer) {
      assert.equal(node.parents.length, 1)
      assert.ok(map[node.id].d.startsWith('M'))
    }
  }
  assert.deepEqual(mapLevels(nodes.it), [
    'Country',
    'Regions',
    'Provincial areas',
  ])
  assert.equal(nodes.it.at(3).length, 7894)
  for (const town of nodes.it.at(3)) {
    const area = mapFocus(town)
    assert.ok(itAreas[area.id])
    assert.ok(area.children.includes(town))
  }
  assert.equal(nodes['it-p058'].children.length, 121)
  assert.equal(nodes['it-r20'].children.length, 8)
  assert.equal(search('Rome')[0].id, 'it-p058')
  assert.equal(search('Tivoli')[0].region, 'it-r12')
  assert.equal(search('Castegnero Nanto')[0].level, 3)
})

import { cities } from '../src/cities.js'
test('Every featured destination is searchable and opens in its own country', () => {
  for (const [country, group] of Object.entries(cities)) {
    assert.equal(new Set(group.map((c) => c.id)).size, group.length)
    for (const { id, name } of group) {
      assert.equal(countryId(nodes[id]), country)
      assert.ok(search(name).includes(nodes[id]), name)
    }
  }
})
