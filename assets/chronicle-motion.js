(() => {
  'use strict';
  const root = document.documentElement;
  const caseIds = new Set(document.body.dataset.caseIds.split(' '));
  function followCaseReference() {
    const id = location.hash.slice(6);
    if (!location.hash.startsWith('#case-') || !caseIds.has(id)) return false;
    location.replace('../work/' + id + '/index.html');
    return true;
  }
  if (followCaseReference()) return;
  addEventListener('hashchange', followCaseReference);
  const canvas = document.querySelector('#observatory');
  const ctx = canvas.getContext('2d', { alpha: false });
  const toggle = document.querySelector('#motion-control');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const scenes = [...document.querySelectorAll('[data-scene]')];
  const studiesLink = document.querySelector('.mast-inner a[href="#systems"]');
  const labLink = document.querySelector('.mast-inner a[href="#lab-fin"]');
  const palettes = [[255, 161, 127], [254, 179, 128], [110, 194, 255], [173, 134, 255], [118, 227, 191], [234, 160, 199]];
  const form = [0.33, 0.64, 1.04, 1.36, 0.83, 0.62];
  const TAU = Math.PI * 2;
  const clamp = (x, min = 0, max = 1) => Math.min(max, Math.max(min, x));
  const lerp = (a, b, p) => a + (b - a) * p;
  const ease = t => t * t * (3 - 2 * t);
  const rgba = (rgb, a) => 'rgba(' + rgb.join(',') + ',' + a + ')';
  let seed = 8191;
  const random = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  const stars = Array.from({ length: 260 }, () => [random(), random(), random(), random() * TAU]);
  const motes = Array.from({ length: 236 }, () => [random(), random() * TAU, random(), random(), random()]);
  let preferred = null;
  try { preferred = localStorage.getItem('chronicle-motion'); } catch {}
  let motion = !reduced.matches && preferred !== 'off';
  let width, height, ratio, top = [], maxScroll, aim = 0, position = 0;
  let lastFrame = 0, request = 0, clock = 0, scrollFrame = 0;
  let light = null;

  function measure() {
    width = innerWidth;
    height = innerHeight;
    ratio = Math.min(devicePixelRatio || 1, width < 700 ? 1.25 : 1.6);
    canvas.width = Math.max(1, Math.round(width * ratio));
    canvas.height = Math.max(1, Math.round(height * ratio));
    top = scenes.map((scene, i) => ({
      y: i ? scene.getBoundingClientRect().top + scrollY - height * .24 : 0,
      phase: Number(scene.dataset.scene),
    }));
    maxScroll = Math.max(1, root.scrollHeight - height);
    updateScroll();
    draw();
  }

  function updateScroll() {
    const readingLine = scrollY;
    let i = 0;
    while (i + 1 < top.length && readingLine > top[i + 1].y) i++;
    const current = top[i];
    const next = top[i + 1];
    const blend = next ? ease(clamp((readingLine - current.y) / (next.y - current.y))) : 0;
    aim = next ? lerp(current.phase, next.phase, blend) : current.phase;
    root.style.setProperty('--read', (scrollY / maxScroll).toFixed(4));
    if (i === 1) studiesLink.setAttribute('aria-current', 'location');
    else studiesLink.removeAttribute('aria-current');
    if (scenes[i].classList.contains('chapter')) labLink.setAttribute('aria-current', 'location');
    else labLink.removeAttribute('aria-current');
  }

  function glow(cx, cy, radius, color, alpha) {
    const gradient = ctx.createRadialGradient(cx, cy, 0, cx, cy, radius);
    gradient.addColorStop(0, rgba(color, alpha));
    gradient.addColorStop(.33, rgba(color, alpha * .41));
    gradient.addColorStop(1, rgba(color, 0));
    ctx.fillStyle = gradient;
    ctx.fillRect(cx - radius, cy - radius, radius * 2, radius * 2);
  }

  function project(theta, band, radius, cx, cy, morph, turn) {
    const particle = theta + turn * .22;
    const wave = Math.sin(particle * 3 + band * 5 + turn * .55);
    const tube = radius * (.52 + band * .36 + .045 * wave);
    const x = Math.cos(particle) * tube;
    const y = Math.sin(particle) * tube;
    const depth = Math.sin(particle * 2 + band * 4 + turn * .4) * radius * .17 * morph;
    const yaw = -.28 + Math.sin(turn * .32) * .15 + morph * .21;
    const tilt = -.53 + morph * .26;
    const tiltedY = y * Math.cos(tilt) + depth * Math.sin(tilt);
    const z = y * -Math.sin(tilt) + depth * Math.cos(tilt);
    const px = x * Math.cos(yaw) - tiltedY * Math.sin(yaw);
    const py = x * Math.sin(yaw) + tiltedY * Math.cos(yaw);
    const perspective = 1 + z / (radius * 3.5);
    return [cx + px * perspective, cy + py * perspective, perspective];
  }

  function draw() {
    if (!ctx || !width || !height) return;
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    const mobile = width < 740;
    const i = Math.min(Math.floor(position), palettes.length - 2);
    const f = position - i;
    const color = palettes[i].map((value, channel) => Math.round(lerp(value, palettes[i + 1][channel], f)));
    const morph = lerp(form[i], form[i + 1], f);
    const cx = width * (mobile ? .64 : .73) + Math.sin(clock * .11) * width * .015;
    const cy = height * (mobile ? .42 : .46);
    const radius = Math.min(width * (mobile ? .75 : .46), height * .73);
    const turn = clock * .36 + position * 2.2;
    ctx.fillStyle = '#090a13';
    ctx.fillRect(0, 0, width, height);
    glow(cx, cy, radius * 1.35, color, .23);
    glow(width * .34, height * .85, radius * 1.9, [86, 59, 162], .29);
    if (light) glow(cx, cy, radius * 1.2, light.color, light.strength * .19);

    for (let j = 0; j < (mobile ? 128 : stars.length); j++) {
      const [x, y, size, phase] = stars[j];
      const qx = (x * width + Math.sin(phase) * position * 31 + width) % width;
      const qy = (y * height - (size * 14 + 4) * position + height) % height;
      ctx.fillStyle = rgba(j % 4 ? [205, 214, 243] : color, (.08 + size * .35) * (.8 + .2 * Math.sin(clock + phase)));
      ctx.fillRect(qx, qy, .5 + size * 1.5, .5 + size * 1.5);
    }

    const bands = mobile ? 22 : 33;
    const segments = mobile ? 56 : 82;
    const gradient = ctx.createLinearGradient(cx - radius, cy - radius * .6, cx + radius, cy + radius * .6);
    gradient.addColorStop(0, rgba([120, 145, 245], .025));
    gradient.addColorStop(.27, rgba([126, 152, 245], .21));
    gradient.addColorStop(.58, rgba(color, .68));
    gradient.addColorStop(.79, rgba(color, .26));
    gradient.addColorStop(1, rgba(color, .035));
    ctx.strokeStyle = gradient;
    ctx.lineWidth = .68;
    for (let j = 0; j < bands; j++) {
      const band = j / (bands - 1);
      const gap = (j % 3 === 0 ? .42 : .15) + morph * .1;
      const start = turn * .11 + j * .164;
      ctx.beginPath();
      for (let k = 0; k <= segments; k++) {
        const point = project(start + (TAU - gap) * k / segments, band, radius, cx, cy, morph, turn);
        if (k === 0) ctx.moveTo(point[0], point[1]);
        else ctx.lineTo(point[0], point[1]);
      }
      ctx.stroke();
    }

    ctx.globalCompositeOperation = 'lighter';
    const filament = ctx.createLinearGradient(cx - radius * .54, cy + radius * .42, cx + radius * .53, cy - radius * .44);
    filament.addColorStop(0, rgba([111, 130, 242], 0));
    filament.addColorStop(.24, rgba([126, 152, 245], .17));
    filament.addColorStop(.58, rgba(color, .63));
    filament.addColorStop(1, rgba(color, 0));
    ctx.strokeStyle = filament;
    ctx.lineWidth = .8;
    for (let strand = 0; strand < (mobile ? 7 : 11); strand++) {
      ctx.beginPath();
      for (let step = 0; step <= 64; step++) {
        const t = step / 64;
        const angle = t * TAU * 1.27 + turn * .19 + strand * .243;
        const spread = radius * (.13 + t * .53 + strand * .008);
        const x = cx + Math.cos(angle) * spread * (1 + .17 * Math.sin(angle * 2 + morph));
        const y = cy + Math.sin(angle) * spread * .62 - (x - cx) * (.31 + morph * .06);
        if (!step) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
    for (let j = 0; j < (mobile ? 100 : motes.length); j++) {
      const [band, angle, size, phase, velocity] = motes[j];
      const theta = angle + clock * (.08 + velocity * .32);
      const [x, y, z] = project(theta, band, radius, cx, cy, morph, turn);
      const alpha = (.12 + phase * .46) * (.55 + .45 * Math.sin(theta * .47 + band * 2) ** 2);
      const diameter = (.85 + size * 1.5) * z;
      ctx.fillStyle = rgba(j % 5 ? color : [185, 212, 255], alpha);
      ctx.fillRect(x, y, diameter, diameter);
    }
    ctx.globalCompositeOperation = 'source-over';
  }

  function tick(now) {
    request = 0;
    if (!motion || document.hidden) return;
    const frameInterval = width < 740 ? 1000 / 30 : 1000 / 60;
    if (!lastFrame || now - lastFrame >= frameInterval - 1) {
      const delta = lastFrame ? Math.min((now - lastFrame) / 1000, .08) : 0;
      lastFrame = now;
      clock += delta;
      position = lerp(position, aim, 1 - Math.exp(-delta * 4.8));
      if (light) { light.strength *= Math.exp(-delta * 2.8); if (light.strength < .005) light = null; }
      draw();
    }
    request = requestAnimationFrame(tick);
  }

  function syncMotion() {
    root.dataset.motion = motion ? 'on' : 'off';
    toggle.textContent = motion ? 'Motion on' : 'Motion off';
    toggle.setAttribute('aria-pressed', String(motion));
    if (request) cancelAnimationFrame(request);
    request = 0;
    lastFrame = 0;
    if (motion && !document.hidden) request = requestAnimationFrame(tick);
    else { position = 0; light = null; draw(); }
  }

  toggle.hidden = false;
  toggle.addEventListener('click', () => {
    motion = !motion;
    preferred = motion ? 'on' : 'off';
    try { localStorage.setItem('chronicle-motion', preferred); } catch {}
    syncMotion();
  });
  reduced.addEventListener('change', event => {
    motion = !event.matches && preferred !== 'off';
    syncMotion();
  });
  addEventListener('resize', measure);
  addEventListener('scroll', () => {
    if (!scrollFrame) scrollFrame = requestAnimationFrame(() => { scrollFrame = 0; updateScroll(); });
  }, { passive: true });
  document.addEventListener('visibilitychange', syncMotion);
  document.addEventListener('experiment-change', event => {
    if (motion) light = { color: event.detail === 'pass' ? [123, 247, 188] : [255, 144, 119], strength: 1 };
  });
  if ('ResizeObserver' in window) new ResizeObserver(measure).observe(document.querySelector('main'));
  measure();
  position = aim;
  syncMotion();
})();
