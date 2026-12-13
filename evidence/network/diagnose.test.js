'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { diagnosePath } = require('./diagnose.js');
const keys = ['dns', 'transport', 'authorization'];
const states = ['pass', 'fail', 'unknown'];
for (const dns of states) for (const transport of states) for (const authorization of states) {
  const probes = { dns, transport, authorization };
  test([dns, transport, authorization].join(' / '), () => {
    const actual = diagnosePath(probes);
    const first = [dns, transport, authorization].findIndex(state => state !== 'pass');
    assert.equal(actual.boundary, first === -1 ? null : keys[first]);
    assert.equal(actual.verdict, first === -1 ? 'Verified in model' : probes[keys[first]] === 'fail' ? 'Blocked' : 'Insufficient evidence');
    for (let i = 0; i < keys.length; i++) assert.deepEqual(actual.stages[i], {layer: keys[i], state: first !== -1 && i > first ? 'not evaluated' : probes[keys[i]]});
  });
}
test('rejects malformed or missing evidence', () => {
  for (const value of [null, {}, {dns:'pass',transport:'pass',authorization:'maybe'}]) assert.throws(() => diagnosePath(value), TypeError);
});
