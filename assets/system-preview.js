(() => {
  'use strict';
  const panel = document.querySelector('.system-preview');
  const buttons = [...panel.querySelectorAll('[data-system]')];
  const picker = panel.querySelector('select');
  const points = [...panel.querySelectorAll('.system-trace li')];
  const verdict = panel.querySelector('.system-verdict');
  const link = panel.querySelector('.system-link');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const { source, examples } = demonstration();
  const currency = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });

  const networks = {
    denied: ['pass', 'pass', 'fail'],
    dns: ['unknown', 'pass', 'pass'],
    reachable: ['pass', 'pass', 'pass'],
  };
  const networkLabels = [
    ['Private DNS', 'Resolved', 'Failed'],
    ['Transport', 'Reachable', 'Unreachable'],
    ['Data access', 'Allowed', 'Denied'],
  ];
  const networkVerdicts = {
    denied: ['Blocked at data access', 'The private endpoint is reachable. The workload still needs data permissions.'],
    dns: ['DNS evidence missing', 'Measure DNS from the workload before drawing conclusions about later checks.'],
    reachable: ['Path verified in the model', 'Private DNS, transport and data permissions all pass.'],
  };
  const plan = globalThis.ChronicleModels.planAccess('research', 'Reader');
  const accessRequests = {
    scope: { scope: 'operations', role: 'Reader' },
    role: { scope: 'research', role: 'Contributor' },
    approved: plan,
  };
  const costDescriptions = {
    offset: 'Two charge amounts changed by equal and opposite values.',
    duplicate: 'The first charge appears twice in the ingested records.',
    match: 'Every charge ID and amount agrees with its source record.',
  };

  const systems = {
    network: {
      options: [['denied', 'Endpoint reachable, access denied'], ['dns', 'DNS probe unmeasured'], ['reachable', 'All probes pass']],
      link: ['lab-network', 'Open the network experiment'],
      trace(scenario) {
        const [dns, transport, authorization] = networks[scenario];
        const report = diagnosePath({ dns, transport, authorization });
        return {
          tone: report.boundary ? report.stages.find(stage => stage.layer === report.boundary).state : 'pass',
          summary: networkVerdicts[scenario],
          stages: report.stages.map(({ state }, index) => {
            const [label, passed, failed] = networkLabels[index];
            const values = { pass: passed, fail: failed, unknown: 'Unmeasured', 'not evaluated': 'Not evaluated' };
            return [label, values[state], state === 'not evaluated' ? 'held' : state];
          }),
        };
      },
    },
    access: {
      options: [['scope', 'Scope changed after approval'], ['role', 'Role changed after approval'], ['approved', 'Reviewed request unchanged']],
      link: ['lab-id', 'Open the access approval lab'],
      trace(scenario) {
        const applied = globalThis.ChronicleModels.executeAccess(plan, plan, accessRequests[scenario]) === 'executed';
        const reason = scenario === 'scope'
          ? 'The approved plan covered Research. The current request targets Operations.'
          : 'The approved plan covered Reader access. The current request asks for Contributor.';
        return {
          tone: applied ? 'pass' : 'fail',
          summary: applied
            ? ['Authorized in the model', 'The current role and scope still match the approved plan.']
            : ['Execution denied', reason],
          stages: [
            ['Plan', 'Reader · Research', 'pass'],
            ['Review', 'Original plan approved', 'pass'],
            ['Executor', applied ? 'Plan matches' : 'Approval is stale', applied ? 'pass' : 'fail'],
          ],
        };
      },
    },
    cost: {
      options: [['offset', 'Two charges offset each other'], ['duplicate', 'Duplicate charge'], ['match', 'All records match']],
      link: ['lab-fin', 'Open the reconciliation lab'],
      trace(scenario) {
        const report = reconcileLedger(source, examples[scenario]);
        const tone = report.matched ? 'pass' : 'fail';
        return {
          tone,
          summary: [report.matched ? 'Ready to publish in the model' : 'Publication held', costDescriptions[scenario]],
          stages: [
            ['Variance', currency.format(report.varianceCents / 100), report.varianceCents === 0 ? 'pass' : 'fail'],
            ['Record check', report.matched ? 'Records match' : 'Mismatch found', tone],
            ['Serving cache', report.matched ? 'Eligible to publish' : 'Held for review', report.matched ? 'pass' : 'held'],
          ],
        };
      },
    },
  };

  function render(system, animate) {
    const report = system.trace(picker.value);
    points.forEach((point, index) => {
      const [label, value, tone] = report.stages[index];
      point.querySelector('span').textContent = label;
      point.querySelector('strong').textContent = value;
      point.dataset.tone = tone;
      if (animate && !reduced.matches && point.animate && tone !== 'held') {
        point.getAnimations().forEach(animation => animation.cancel());
        point.animate([{ opacity: .55, translate: '0 4px' }, { opacity: 1, translate: '0' }],
          { duration: 260, delay: 85 * index, easing: 'ease-out', fill: 'backwards' });
      }
    });
    verdict.dataset.tone = report.tone;
    verdict.querySelector('strong').textContent = report.summary[0];
    verdict.querySelector('p').textContent = report.summary[1];
  }

  function selectSystem(key, animate = true) {
    const system = systems[key];
    buttons.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.system === key)));
    picker.replaceChildren(...system.options.map(([value, label]) => new Option(label, value)));
    picker.onchange = () => render(system, true);
    link.href = 'chronicle/index.html#' + system.link[0];
    link.firstChild.textContent = system.link[1] + ' ';
    render(system, animate);
  }

  buttons.forEach(button => button.addEventListener('click', () => selectSystem(button.dataset.system)));
  selectSystem('network', false);
  panel.querySelector('.system-modes').hidden = false;
  picker.closest('label').hidden = false;
})();
