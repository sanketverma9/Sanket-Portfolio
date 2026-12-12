'use strict';

// Old shared links used fragments instead of case pages.
function followExistingLink() {
  const hash = location.hash;
  if (/^#case-[a-z0-9-]+$/.test(hash)) {
    const link = document.getElementById(hash.slice(1))?.querySelector('[data-legacy-case]');
    if (link) location.replace(link.href);
    return;
  }

  const oldSection = {
    '#arrival': 'chronicle/index.html#arrival',
    '#impact': '#work',
    '#systems': 'chronicle/index.html#systems',
    '#finops-chapter': 'chronicle/index.html#finops-chapter',
    '#identity-chapter': 'chronicle/index.html#identity-chapter',
    '#ai-chapter': 'chronicle/index.html#ai-chapter',
    '#evidence': '#work',
    '#library': '#archive',
    '#lab-fin': 'chronicle/index.html#lab-fin',
    '#lab-id': 'chronicle/index.html#lab-id',
    '#lab-ai': 'chronicle/index.html#lab-ai',
  }[hash];
  if (oldSection) location.replace(oldSection);
}

followExistingLink();
window.addEventListener('hashchange', followExistingLink);
