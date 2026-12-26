(() => {
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  if (motion.matches || location.hash) return;

  const reloading = performance.getEntriesByType('navigation')[0]?.type === 'reload';
  const key = 'portfolio-welcomed';
  try {
    if (!reloading && localStorage.getItem(key)) return;
    localStorage.setItem(key, '1');
  } catch {
    return;
  }

  const panel = document.querySelector('#welcome');
  const greeting = panel.querySelector('[data-greeting]');
  const greetings = [
    ['en', 'Hello'], ['hi', 'नमस्ते'], ['es', 'Hola'],
    ['fr', 'Bonjour'], ['ar', 'مرحبًا'], ['ja', 'こんにちは'], ['it', 'Ciao'],
  ];
  const listeners = new AbortController();
  const { signal } = listeners;
  let timer;

  function close() {
    clearTimeout(timer);
    listeners.abort();
    panel.remove();
  }

  function show(index) {
    if (index === greetings.length) {
      panel.classList.add('welcome-exit');
      timer = setTimeout(close, 280);
      return;
    }
    [greeting.lang, greeting.textContent] = greetings[index];
    timer = setTimeout(() => show(index + 1), 330);
  }

  panel.querySelector('button').addEventListener('click', close, { signal });
  addEventListener('keydown', event => {
    if (event.key === 'Escape' || event.key === 'Tab') close();
  }, { signal });
  addEventListener('wheel', close, { once: true, passive: true, signal });
  addEventListener('touchmove', close, { once: true, passive: true, signal });
  addEventListener('pagehide', close, { once: true, signal });
  motion.addEventListener('change', close, { once: true, signal });
  panel.hidden = false;
  show(0);
})();
