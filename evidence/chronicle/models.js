(function exposeModels(root) {
  'use strict';
  const scopes = Object.freeze(['research', 'operations']);
  const roles = Object.freeze(['Reader', 'Contributor']);
  const authorized = (scope, role) => scopes.includes(scope) && roles.includes(role);

  function planAccess(scope, role) {
    return authorized(scope, role) ? Object.freeze({ scope, role }) : null;
  }

  function executeAccess(plan, approval, current) {
    if (!plan || !authorized(current.scope, current.role)) return 'blocked';
    if (approval !== plan) return 'review';
    return plan.scope === current.scope && plan.role === current.role ? 'executed' : 'stale';
  }

  const catalog = Object.freeze({ access: 'Identity operations', spend: 'Cloud finance', outage: 'Platform operations' });

  function routeTicket(intent, confidence, complete) {
    if (!Number.isInteger(confidence) || confidence < 0 || confidence > 100) {
      throw new RangeError('Confidence must be an integer between 0 and 100.');
    }
    if (!Object.hasOwn(catalog, intent) || confidence < 60) return { action: 'triage', queue: 'Human review' };
    if (!complete || confidence < 85) return { action: 'clarify', queue: 'Request more detail' };
    return { action: 'route', queue: catalog[intent] };
  }

  const models = Object.freeze({ planAccess, executeAccess, routeTicket });
  if (typeof module === 'object' && module.exports) module.exports = models;
  else root.ChronicleModels = models;
})(typeof globalThis === 'object' ? globalThis : this);
