import assert from 'node:assert/strict'
import test from 'node:test'
import { byLevel, nodes, paths } from '../src/model.js'
import faces from '../src/data/counties.json' with { type: 'json' }
import labels from '../src/data/regions.json' with { type: 'json' }
import districts from '../src/data/districts.json' with { type: 'json' }
test('All 742 entries connect to a valid path and all mapped areas exist', () => {
  assert.equal(byLevel.map((l) => l.length).join(','), '1,9,48,296,388')
  for (const n of Object.values(nodes)) {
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
