import assert from 'node:assert/strict'
import fs from 'node:fs'
import { seed, paths } from './src/data.js'
import { officeMap } from './src/office.js'
const exists = (records, id) => records.some((item) => item.id === id)
for (const items of Object.values(seed).filter(Array.isArray)) {
  assert.equal(new Set(items.map((i) => i.id)).size, items.length)
  for (const item of items) if (item.img) assert.ok(exists(seed.media, item.img), item.img)
}
for (const arr of [seed.products, seed.blogs]) assert.equal(new Set(arr.map((p) => p.slug)).size, arr.length)
for (const p of seed.products) {
  assert.ok(paths[p.category] && exists(seed.categories, p.category))
  assert.ok(p.alt && p.features.length && Object.keys(p.specs).length)
  for (const kind of ['industries', 'applications']) for (const i of p[kind]) assert.ok(exists(seed[kind], i))
}
for (const c of seed.categories) assert.ok(seed.products.some((p) => p.category === c.id))
for (const m of seed.media) assert.ok(fs.statSync('public' + m.url).size > 1024)
for (const doc of seed.catalogue) {
  assert.ok(exists(seed.products, doc.product))
  assert.equal(
    fs
      .readFileSync('public' + doc.url)
      .subarray(0, 4)
      .toString(),
    '%PDF',
  )
}
console.log(
  'Validated',
  seed.products.length,
  'products,',
  seed.categories.length,
  'categories,',
  seed.media.length,
  'images and',
  seed.catalogue.length,
  'PDFs.',
)

assert.equal(new Set(seed.clients.map((c) => c.name.toLowerCase())).size, seed.clients.length)
for (const client of seed.clients) {
  assert.ok(client.name && client.order > 0)
  assert.ok(client.url.startsWith('/clients/'))
  assert.ok(fs.statSync('public' + client.url).size > 1024, client.name)
}
console.log('Verified', seed.clients.length, 'unique client names and logo files.')

const office = officeMap(seed.settings.address)
assert.equal(new URL(office.embed).pathname, '/maps/embed')
assert.match(new URL(office.directions).searchParams.get('destination'), /Bhosari/)
const changed = 'Unit 2, Plot 1 & 3, Nashik'
const custom = officeMap(changed)
for (const [url, param] of [[custom.embed, 'q'], [custom.directions, 'destination'], [custom.map, 'query']]) {
  assert.equal(new URL(url).searchParams.get(param), changed)
}
assert.equal(fs.readFileSync('public/images/spray-preview.webp').subarray(8, 12).toString(), 'WEBP')
console.log('Verified office map, address changes, directions and video preview.')
