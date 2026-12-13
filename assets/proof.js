'use strict';

const ledgerUsd = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });
const ledgerMoney = cents => ledgerUsd.format(cents / 100);

for (const panel of document.querySelectorAll('[data-ledger-proof]')) {
  const { source, examples } = demonstration();
  const controls = [...panel.querySelectorAll('[data-example]')];
  const report = panel.querySelector('[data-proof-result]');
  const descriptions = {
    offset: 'Two amounts changed in opposite directions. The total still matches. Record-level reconciliation catches what a total-only check misses.',
    duplicate: 'The first charge appears twice, increasing the ingested total.',
    match: 'Each charge ID and amount matches its source record.',
  };

  function paint(key) {
    const observed = examples[key];
    const result = reconcileLedger(source, observed);
    controls.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.example === key)));
    panel.querySelector('[data-proof-description]').textContent = descriptions[key];

    observed.slice(0, 2).forEach((row, i) => {
      const value = panel.querySelector('[data-observed="' + i + '"]');
      value.textContent = ledgerMoney(row.cents);
      value.dataset.changed = String(result.changedIds.includes(row.id));
    });
    panel.querySelector('[data-duplicate-row]').hidden = observed.length < 3;
    panel.querySelector('[data-observed-total]').textContent = ledgerMoney(result.ingestedCents);
    panel.querySelector('[data-variance]').textContent = ledgerMoney(result.varianceCents);

    report.dataset.matched = String(result.matched);
    const detail = key === 'offset'
      ? '2 amounts changed'
      : key === 'duplicate' ? '1 duplicate record' : 'All records match';
    report.textContent = result.matched ? 'MATCHED · ' + detail : 'FAILED · ' + detail;
  }

  controls.forEach(button => {
    button.hidden = false;
    button.addEventListener('click', () => paint(button.dataset.example));
  });
}
