'use strict';

// Independent demonstration. Amounts are safe integers in USD cents.
function indexLedger(records, label, allowDuplicates) {
  const byId = new Map();
  const duplicateIds = new Set();
  let totalCents = 0;

  for (const { id, cents } of records) {
    if (typeof id !== 'string' || !id.trim() || !Number.isSafeInteger(cents)) {
      throw new TypeError(label + ' contains a missing ID or an invalid amount.');
    }
    const amounts = byId.get(id);
    if (amounts) {
      if (!allowDuplicates) throw new Error(label + ' repeats ID ' + id + '.');
      duplicateIds.add(id);
      amounts.add(cents);
    } else {
      byId.set(id, new Set([cents]));
    }
    totalCents += cents;
    if (!Number.isSafeInteger(totalCents)) throw new RangeError(label + ' total exceeds safe integer range.');
  }

  return { byId, duplicateIds: [...duplicateIds].sort(), totalCents };
}

function reconcileLedger(source, ingested) {
  const expected = indexLedger(source, 'Source', false);
  const observed = indexLedger(ingested, 'Ingested ledger', true);
  const missingIds = [];
  const changedIds = [];

  for (const [id, amounts] of expected.byId) {
    const received = observed.byId.get(id);
    if (!received) missingIds.push(id);
    else if (received.size !== 1 || !received.has(amounts.values().next().value)) changedIds.push(id);
  }

  const unexpectedIds = [...observed.byId.keys()].filter(id => !expected.byId.has(id));
  const varianceCents = observed.totalCents - expected.totalCents;
  if (!Number.isSafeInteger(varianceCents)) throw new RangeError('Variance exceeds safe integer range.');

  return {
    sourceCents: expected.totalCents,
    ingestedCents: observed.totalCents,
    varianceCents,
    matched: varianceCents === 0 && !observed.duplicateIds.length &&
      !missingIds.length && !changedIds.length && !unexpectedIds.length,
    duplicateIds: observed.duplicateIds,
    missingIds: missingIds.sort(),
    changedIds: changedIds.sort(),
    unexpectedIds: unexpectedIds.sort(),
  };
}

function demonstration() {
  const source = [
    { id: 'AZ-101', cents: 12500 },
    { id: 'AZ-102', cents: 7500 },
  ];
  return {
    source,
    examples: {
      offset: [{ id: 'AZ-101', cents: 15000 }, { id: 'AZ-102', cents: 5000 }],
      duplicate: [...source, { ...source[0] }],
      match: source.map(record => ({ ...record })),
    },
  };
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = { reconcileLedger, demonstration };
  if (require.main === module) {
    const { source, examples } = demonstration();
    for (const [name, ingested] of Object.entries(examples)) {
      console.log(name, reconcileLedger(source, ingested));
    }
  }
}
