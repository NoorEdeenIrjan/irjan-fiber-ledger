import test from 'node:test'
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { budget } from '../src/budget.mjs'
import link from '../examples/link.json' with { type: 'json' }

test('hand calculation', () => assert.deepEqual(budget(link), {
  lossDb: 23, componentsDb: [4.2, 2, 0.8, 16], weakestDbm: -22,
  strongestDbm: -13, marginDb: 2, overloadHeadroomDb: 5, warnings: []
}))
for (const [name, changes, warnings] of [
  ['inclusive limits', { reserve: 5, minLoss: 12 }, []],
  ['weak', { reserve: 5.001 }, ['LOW_MARGIN']],
  ['hot', { minLoss: 11.999 }, ['OVERLOAD']],
  ['both', { reserve: 6, minLoss: 10 }, ['LOW_MARGIN', 'OVERLOAD']]
]) test(name, () => assert.deepEqual(budget({ ...link, ...changes }).warnings, warnings))

for (const bad of [{ km: -1 }, { km: '3' }, { km: Infinity }, { splices: 0.1 },
  { minLoss: 24 }, { txMax: 0 }, { sensitivity: 0 }, { extra: 1 }, { attenuation: 0.0001 }]) {
  test('reject ' + JSON.stringify(bad), () => assert.throws(() => budget({ ...link, ...bad })))
}
test('adding distance never increases margin', () => {
  for (let km = 1; km <= 1000; km++) {
    assert.ok(budget({ ...link, km }).marginDb < budget({ ...link, km: km - 1 }).marginDb)
  }
})
test('CLI', () => {
  const run = file => spawnSync(process.execPath, ['cli.mjs', file], { encoding: 'utf8' })
  assert.deepEqual(JSON.parse(run('examples/link.json').stdout), budget(link))
  assert.equal(run('cli.mjs').status, 2)
  assert.equal(run('examples/hot.json').status, 1)
})
