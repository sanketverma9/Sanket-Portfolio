'use strict';

const { test } = require('node:test');
const assert = require('node:assert/strict');
const { planAccess, executeAccess, routeTicket } = require('./models.js');

test('Owner and unknown scopes cannot be planned or executed', () => {
  assert.equal(planAccess('research', 'Owner'), null);
  assert.equal(planAccess('external', 'Reader'), null);
  const plan = planAccess('research', 'Reader');
  assert.equal(executeAccess(plan, plan, { scope: 'research', role: 'Owner' }), 'blocked');
});

test('execution requires approval of the exact immutable plan', () => {
  const plan = planAccess('research', 'Reader');
  assert.equal(executeAccess(plan, null, plan), 'review');
  assert.equal(executeAccess(plan, { ...plan }, plan), 'review');
  assert.equal(executeAccess(plan, plan, plan), 'executed');
  assert.ok(Object.isFrozen(plan));
});

test('changing either scope or role invalidates approval', () => {
  const plan = planAccess('research', 'Reader');
  assert.equal(executeAccess(plan, plan, { scope: 'operations', role: 'Reader' }), 'stale');
  assert.equal(executeAccess(plan, plan, { scope: 'research', role: 'Contributor' }), 'stale');
});

test('routing is explicit at both confidence boundaries', () => {
  const expected = { 59: 'triage', 60: 'clarify', 84: 'clarify', 85: 'route' };
  for (const [confidence, action] of Object.entries(expected)) {
    assert.equal(routeTicket('access', Number(confidence), true).action, action);
  }
});

test('unknown intents and missing fields block automatic routing', () => {
  assert.equal(routeTicket('unknown', 99, true).action, 'triage');
  assert.equal(routeTicket('constructor', 99, true).action, 'triage');
  assert.equal(routeTicket('spend', 99, false).action, 'clarify');
  assert.deepEqual(routeTicket('spend', 99, true), { action: 'route', queue: 'Cloud finance' });
});
