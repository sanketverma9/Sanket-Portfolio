'use strict';

const assert = require('node:assert/strict');
const { performance } = require('node:perf_hooks');
const { reconcileLedger } = require('./reconcile.js');

const warmups = 5;
const repetitions = 31;
const sizes = [1000, 10000, 50000];

function makePair(size) {
  const source = Array.from({ length: size }, (_, i) => ({
    id: 'AZ-' + i,
    cents: 100 + (i * 7919 % 20000),
  }));
  const observed = source.map(record => ({ ...record }));
  observed[Math.floor(size / 4)].cents += 37;
  observed[Math.floor(size * 3 / 4)].cents -= 37;
  return [source, observed];
}

function sum(records) {
  let total = 0;
  for (const record of records) total += record.cents;
  return total;
}

function timing(operation, values) {
  const start = performance.now();
  const result = operation();
  values.push(performance.now() - start);
  return result;
}

function summary(samples) {
  const sorted = [...samples].sort((a, b) => a - b);
  const rank = p => Number(sorted[Math.ceil(p * sorted.length) - 1].toFixed(3));
  return { medianMs: rank(.5), p95Ms: rank(.95) };
}

const results = sizes.map(size => {
  const [source, observed] = makePair(size);
  const aggregate = () => sum(observed) - sum(source);
  const integrity = () => reconcileLedger(source, observed);
  const aggregateSamples = [];
  const recordSamples = [];

  for (let i = 0; i < warmups; i++) {
    aggregate();
    integrity();
  }
  for (let i = 0; i < repetitions; i++) {
    const aggregateCheck = () => assert.equal(timing(aggregate, aggregateSamples), 0);
    const recordCheck = () => {
      const result = timing(integrity, recordSamples);
      assert.equal(result.varianceCents, 0);
      assert.equal(result.changedIds.length, 2);
      assert.equal(result.matched, false);
    };
    // Reverse the order on alternate rounds to reduce measurement-order effects.
    if (i % 2) { recordCheck(); aggregateCheck(); }
    else { aggregateCheck(); recordCheck(); }
  }

  return { recordsPerLedger: size, aggregate: summary(aggregateSamples), record: summary(recordSamples) };
});

console.log(JSON.stringify({
  runtime: 'Node ' + process.versions.node,
  platform: process.platform + ' ' + process.arch,
  warmups,
  repetitions,
  results,
}, null, 2));
