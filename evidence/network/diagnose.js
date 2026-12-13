'use strict';
// Synthetic, ordered evidence model. No network requests or Azure credentials.
function diagnosePath(probes) {
  const layers = ['dns', 'transport', 'authorization'];
  const valid = ['pass', 'fail', 'unknown'];
  if (!probes || typeof probes !== 'object' || layers.some(layer => !valid.includes(probes[layer]))) {
    throw new TypeError('Each layer requires pass, fail, or unknown evidence');
  }
  const index = layers.findIndex(layer => probes[layer] !== 'pass');
  if (index === -1) return { verdict: 'Verified in model', boundary: null, stages: layers.map(layer => ({ layer, state: 'pass' })) };
  const boundary = layers[index];
  return {
    verdict: probes[boundary] === 'fail' ? 'Blocked' : 'Insufficient evidence',
    boundary,
    stages: layers.map((layer, i) => ({ layer, state: i > index ? 'not evaluated' : probes[layer] }))
  };
}
if (typeof module !== 'undefined' && module.exports) module.exports = { diagnosePath };
