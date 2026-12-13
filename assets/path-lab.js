'use strict';
const panel = document.querySelector('[data-path-lab]');
if (panel) {
  const inputs = [...panel.querySelectorAll('select')];
  const names = {dns:'Private DNS',transport:'Transport',authorization:'Data authorization'};
  function render() {
    const result = diagnosePath(Object.fromEntries(inputs.map(input => [input.name, input.value])));
    result.stages.forEach(({layer,state}) => {
      const node = panel.querySelector('[data-stage="' + layer + '"]');
      node.dataset.state = state;
      node.querySelector('strong').textContent = state;
    });
    panel.querySelector('[data-path-verdict]').textContent = result.verdict + (result.boundary ? ' · ' + names[result.boundary] : ' · all three boundaries pass');
  }
  inputs.forEach(input => { input.disabled = false; input.addEventListener('change', render); });
  render();
}
