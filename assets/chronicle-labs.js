(() => {
  'use strict';
  const $ = selector => document.querySelector(selector);
  const all = selector => [...document.querySelectorAll(selector)];
  const money = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });
  const priced = value => value === undefined ? '—' : money.format(value / 100);
  const models = globalThis.ChronicleModels;

  function setResult(panel, verdict, detail, tone, notify = true) {
    $(panel + '-verdict').textContent = verdict;
    $(panel + '-detail').textContent = detail;
    const result = $(panel + '-verdict').closest('.result');
    result.dataset.tone = tone;
    result.closest('.chapter').dataset.experiment = tone;
    if (notify) document.dispatchEvent(new CustomEvent('experiment-change', { detail: tone }));
  }

  function bindLedger() {
    const { source, examples } = demonstration();
    const samples = {
      offset: [examples.offset, 'Two record amounts changed. Their differences cancel exactly.'],
      duplicate: [examples.duplicate, 'AZ-101 was ingested twice. The duplicate increases the total.'],
      missing: [[source[0]], 'AZ-102 is missing from the ingested export.'],
      replace: [[source[0], { id: 'AZ-991', cents: source[1].cents }], 'AZ-102 is missing and AZ-991 is unexpected. The replacement has the same value.'],
      clean: [examples.match, 'The keys, record counts, and amounts agree.'],
    };
    function addRow(id, expected, observed, finding) {
      const row = document.createElement('tr');
      for (const [i, value] of [id, priced(expected), priced(observed), finding].entries()) {
        const cell = document.createElement(i === 0 ? 'th' : 'td');
        if (i === 0) cell.scope = 'row';
        cell.textContent = value;
        row.append(cell);
      }
      return row;
    }
    const controls = all('[data-ledger]');
    for (const button of controls) {
      button.disabled = false;
      button.onclick = () => {
        const [ingested, description] = samples[button.dataset.ledger];
        const result = reconcileLedger(source, ingested);
        const ids = new Set([...source, ...ingested].map(record => record.id));
        const rows = [];
        for (const id of ids) {
          const expected = source.find(record => record.id === id);
          const observed = ingested.filter(record => record.id === id);
          if (!observed.length) rows.push(addRow(id, expected.cents, undefined, 'Missing'));
          observed.forEach((record, i) => {
            const finding = i ? 'Duplicate' : !expected ? 'Unexpected' : expected.cents !== record.cents ? 'Changed' : 'Match';
            rows.push(addRow(id, i ? undefined : expected?.cents, record.cents, finding));
          });
        }
        $('#ledger-rows').replaceChildren(...rows);
        $('#ledger-variance').textContent = priced(result.varianceCents);
        for (const control of controls) control.setAttribute('aria-pressed', String(button === control));
        setResult('#ledger', result.matched ? 'Verified' : 'Failed', description, result.matched ? 'pass' : 'fail');
      };
    }
  }

  function setProtocol(id, states) {
    all(id + ' li').forEach((item, i) => {
      if (states[i]) item.dataset.state = states[i];
      else delete item.dataset.state;
    });
  }

  function bindIdentity() {
    const form = $('#identity-form');
    const scope = form.elements.scope;
    const role = form.elements.role;
    const planButton = $('[data-access="plan"]');
    const approveButton = $('[data-access="approve"]');
    const executeButton = $('[data-access="execute"]');
    let plan = null;
    let approval = null;
    const current = () => ({ scope: scope.value, role: role.value });
    const description = snapshot => snapshot.role + ' on the ' + snapshot.scope + ' subscription';
    form.addEventListener('submit', event => event.preventDefault());
    planButton.disabled = false;
    planButton.onclick = () => {
      plan = models.planAccess(scope.value, role.value);
      approval = null;
      approveButton.disabled = !plan;
      executeButton.disabled = true;
      if (!plan) {
        setProtocol('#identity-steps', ['fail']);
        setResult('#identity', 'Blocked', 'The policy does not allow the Owner role in this experiment.', 'fail');
        return;
      }
      setProtocol('#identity-steps', ['done', 'next']);
      setResult('#identity', 'Review required', 'Plan: ' + description(plan) + '.', 'neutral');
    };
    approveButton.onclick = () => {
      approval = plan;
      approveButton.disabled = true;
      executeButton.disabled = false;
      setProtocol('#identity-steps', ['done', 'done', 'next']);
      setResult('#identity', 'Approved', 'Approval applies to ' + description(plan) + '.', 'pass');
    };
    form.addEventListener('change', () => {
      if (!plan) return;
      approveButton.disabled = true;
      setProtocol('#identity-steps', ['done', approval && 'done', approval && 'next']);
      if (approval) setResult('#identity', 'Revalidation required', 'The executor will compare the current request with the reviewed plan.', 'neutral');
      else setResult('#identity', 'Generate a new plan', 'The draft changed before review.', 'neutral');
    });
    executeButton.onclick = () => {
      const result = models.executeAccess(plan, approval, current());
      executeButton.disabled = true;
      approval = null;
      if (result === 'executed') {
        setProtocol('#identity-steps', ['done', 'done', 'done']);
        setResult('#identity', 'Executed', 'The reviewed plan and current request match. The lab recorded a simulated execution.', 'pass');
        return;
      }
      setProtocol('#identity-steps', ['done', 'done', 'fail']);
      const detail = result === 'stale' ? 'Approved: ' + description(plan) + '. Current: ' + description(current()) + '.' : 'The current scope or role is forbidden by policy.';
      setResult('#identity', 'Denied', detail, 'fail');
    };
  }

  function bindRouting() {
    const form = $('#routing-form');
    const { intent, confidence, complete } = form.elements;
    form.addEventListener('submit', event => event.preventDefault());
    function evaluate(notify = true) {
      const n = Number(confidence.value);
      const result = models.routeTicket(intent.value, n, complete.value === 'yes');
      $('#confidence-value').value = n + '%';
      const captions = {
        triage: ['Human triage', intent.value === 'unknown' ? 'There is no known catalog category.' : 'The confidence score is below the review threshold.', 'neutral'],
        clarify: ['Clarify', complete.value === 'no' ? 'Required fields are missing.' : 'The request has enough signal for clarification, but not automatic routing.', 'neutral'],
        route: ['Route', 'Catalog destination: ' + result.queue + '.', 'pass'],
      };
      setProtocol('#routing-steps', ['triage', 'clarify', 'route'].map(action => action === result.action ? 'done' : ''));
      setResult('#route', ...captions[result.action], notify);
    }
    confidence.addEventListener('input', () => evaluate());
    intent.addEventListener('change', () => evaluate());
    complete.addEventListener('change', () => evaluate());
    for (const button of all('[data-confidence]')) {
      button.disabled = false;
      button.onclick = () => { confidence.value = button.dataset.confidence; evaluate(); };
    }
    evaluate(false);
  }

  bindLedger();
  bindIdentity();
  bindRouting();
})();
