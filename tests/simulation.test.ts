import { test } from 'node:test'
import assert from 'node:assert/strict'
import { defaults, initialReading, step } from '../shared/simulation.ts'
import { predict } from '../server/utils/prediction.ts'

test('normal operation remains healthy and accumulates wear', () => {
  let r = initialReading()
  for (let i = 0; i < 60; i++) r = step(defaults, r)
  assert.equal(predict(r, defaults).status, 'Healthy')
  assert.ok(r.wear > 0)
  assert.equal(r.elapsed, 60)
})
test('high load and failed cooling create a critical fault', () => {
  const p = { speed: 4000, load: 100, ambient: 50, cooling: 0 }
  let r = initialReading()
  for (let i = 0; i < 60; i++) r = step(p, r)
  assert.equal(predict(r, p).status, 'Critical')
  assert.equal(predict(r, p).seconds, 0)
})
test('cooling reduces temperature and wear stays bounded', () => {
  const r = { ...initialReading(), wear: 99.99, process: 90 }
  assert.ok(step(defaults, r).process < step({ ...defaults, cooling: 0 }, r).process)
  assert.ok(step(defaults, r).wear <= 100)
})
