'use strict';
const panel = document.querySelector('[data-path-lab]');
if (panel) {
  const inputs = [...panel.querySelectorAll('select')];
  const names = {dns:'Private DNS',transport:'Transport',authorization:'Data authorization'};
  const chapter = panel.closest('.chapter');
  const labels = {pass:'Pass',fail:'Fail',unknown:'Unmeasured','not evaluated':'Not evaluated'};
  function render(notify = false) {
    const result = diagnosePath(Object.fromEntries(inputs.map(input => [input.name, input.value])));
    result.stages.forEach(({layer,state}) => {
      const node = panel.querySelector('[data-stage="' + layer + '"]');
      node.dataset.state = state;
      node.querySelector('strong').textContent = labels[state];
    });
    panel.querySelector('[data-path-verdict]').textContent = result.verdict + (result.boundary ? ' · ' + names[result.boundary] : ' · all three boundaries pass');
    if (chapter) {
      const tone = result.boundary ? result.stages.find(stage => stage.layer === result.boundary).state : 'pass';
      chapter.dataset.experiment = tone === 'unknown' ? 'neutral' : tone;
      if (notify) document.dispatchEvent(new CustomEvent('experiment-change', { detail: chapter.dataset.experiment }));
    }
  }
  inputs.forEach(input => { input.disabled = false; input.addEventListener('change', () => render(true)); });
  render();
}
