'use strict';

const assert = require('node:assert/strict');
const { test } = require('node:test');
const { reconcileLedger, demonstration } = require('./reconcile.js');
const { source, examples } = demonstration();

test('equal totals with two changed records fail', () => {
  const result = reconcileLedger(source, examples.offset);
  assert.equal(result.varianceCents, 0);
  assert.equal(result.matched, false);
  assert.deepEqual(result.changedIds, ['AZ-101', 'AZ-102']);
});

test('identical records can arrive in a different order', () => {
  assert.equal(reconcileLedger(source, [...examples.match].reverse()).matched, true);
});

test('duplicate IDs and their effect on totals both survive comparison', () => {
  const result = reconcileLedger(source, examples.duplicate);
  assert.deepEqual(result.duplicateIds, ['AZ-101']);
  assert.equal(result.varianceCents, 12500);
  assert.equal(result.matched, false);
  const changedCopy = [...source, { id: 'AZ-101', cents: 15000 }];
  assert.deepEqual(reconcileLedger(source, changedCopy).changedIds, ['AZ-101']);
});

test('a missing charge replaced by an equal unexpected charge fails', () => {
  const result = reconcileLedger(source, [{ ...source[0] }, { ...source[1], id: 'AZ-999' }]);
  assert.equal(result.varianceCents, 0);
  assert.deepEqual(result.missingIds, ['AZ-102']);
  assert.deepEqual(result.unexpectedIds, ['AZ-999']);
  assert.equal(result.matched, false);
});

test('signed amount corrections use exact integer cents', () => {
  const records = [{ id: 'charge', cents: 31 }, { id: 'credit', cents: -21 }];
  assert.equal(reconcileLedger(records, records).ingestedCents, 10);
});

test('invalid amounts or ambiguous source IDs fail closed', () => {
  assert.throws(() => reconcileLedger(source, [{ id: 'bad', cents: 3.5 }]), TypeError);
  assert.throws(() => reconcileLedger([source[0], source[0]], source), /repeats ID/);
  assert.throws(() => reconcileLedger([{ id: 'a', cents: Number.MAX_SAFE_INTEGER }], [
    { id: 'b', cents: -Number.MAX_SAFE_INTEGER },
  ]), RangeError);
});
