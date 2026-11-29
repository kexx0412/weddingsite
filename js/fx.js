// Фоновые эффекты страницы приглашения: лепестки, листья, снег, золотая пыль, звёзды, светлячки, туман.
window.startFx = function (kind, colors) {
  if (!kind || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const cv = document.createElement('canvas');
  cv.className = 'fx fx-' + kind;
  document.body.appendChild(cv);
  const x = cv.getContext('2d');
  const dpr = Math.min(2, devicePixelRatio || 1);
  let W = 0, H = 0;
  const size = () => { W = innerWidth; H = innerHeight; cv.width = W * dpr; cv.height = H * dpr; x.setTransform(dpr, 0, 0, dpr, 0, 0); };
  size(); addEventListener('resize', size);
  const R = (a, b) => a + Math.random() * (b - a);
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const N = { petals: 22, leaves: 14, snow: 70, gold: 40, stars: 70, fireflies: 22, mist: 6 }[kind] || 20;
  const cols = colors || { petals: ['#f6dfe3', '#f2c6cf'], leaves: ['#c4572b', '#e0a63a'], snow: ['#fff'], gold: ['#f1d48a', '#d8b46a'], stars: ['#fff8e1'], fireflies: ['#ffe9a0'], mist: ['#fff'] }[kind];
  const ps = Array.from({ length: N }, () => spawn(true));
  function spawn(first) {
    const p = { x: R(0, W), y: first ? R(0, H) : -20, c: pick(cols), r: R(0, 6.28), vr: R(-.02, .02), t: R(0, 100) };
    if (kind === 'petals') Object.assign(p, { s: R(5, 10), vy: R(.35, .8), vx: R(-.3, .3), sw: R(.6, 1.4) });
    if (kind === 'leaves') Object.assign(p, { s: R(7, 12), vy: R(.4, .9), vx: R(-.4, .2), sw: R(.8, 1.8) });
    if (kind === 'snow') Object.assign(p, { s: R(1, 3.2), vy: R(.3, 1), vx: R(-.2, .2), sw: R(.3, .8) });
    if (kind === 'gold') Object.assign(p, { s: R(.6, 1.8), vy: R(-.25, -.08), vx: R(-.08, .08), y: first ? R(0, H) : H + 10 });
    if (kind === 'stars') Object.assign(p, { s: R(.4, 1.4), vy: 0, vx: 0 });
    if (kind === 'fireflies') Object.assign(p, { s: R(1.2, 2.4), vy: R(-.2, .2), vx: R(-.2, .2) });
    if (kind === 'mist') Object.assign(p, { s: R(160, 280), vy: 0, vx: R(.08, .22), y: R(H * .2, H * .9), x: first ? R(-200, W) : -300 });
    return p;
  }
  let run = true;
  document.addEventListener('visibilitychange', () => { run = !document.hidden; if (run) requestAnimationFrame(loop); });
  function loop(ts) {
    if (!run) return;
    x.clearRect(0, 0, W, H);
    for (let i = 0; i < ps.length; i++) {
      const p = ps[i];
      p.t += .016; p.r += p.vr;
      p.x += p.vx + Math.sin(p.t * (p.sw || 1)) * (kind === 'fireflies' ? .3 : .35);
      p.y += p.vy + (kind === 'fireflies' ? Math.cos(p.t * .7) * .25 : 0);
      if (p.y > H + 30 || p.y < -40 || p.x < -320 || p.x > W + 320) ps[i] = spawn(false);
      x.save(); x.translate(p.x, p.y); x.rotate(p.r);
      if (kind === 'petals') { x.globalAlpha = .75; x.fillStyle = p.c; x.beginPath(); x.ellipse(0, 0, p.s, p.s * .62 * Math.abs(Math.sin(p.t * 1.4)) + p.s * .2, 0, 0, 6.28); x.fill(); }
      else if (kind === 'leaves') { x.globalAlpha = .7; x.fillStyle = p.c; x.scale(1, Math.abs(Math.sin(p.t)) * .7 + .3); x.beginPath(); x.moveTo(0, -p.s); x.quadraticCurveTo(p.s * .8, 0, 0, p.s); x.quadraticCurveTo(-p.s * .8, 0, 0, -p.s); x.fill(); }
      else if (kind === 'snow') { x.globalAlpha = .85; x.fillStyle = p.c; x.beginPath(); x.arc(0, 0, p.s, 0, 6.28); x.fill(); }
      else if (kind === 'gold' || kind === 'stars') { x.globalAlpha = .35 + .65 * Math.abs(Math.sin(p.t * 1.3)); x.fillStyle = p.c; x.beginPath(); x.arc(0, 0, p.s, 0, 6.28); x.fill(); }
      else if (kind === 'fireflies') { const a = .4 + .6 * Math.abs(Math.sin(p.t)); const g = x.createRadialGradient(0, 0, 0, 0, 0, p.s * 6); g.addColorStop(0, `rgba(255,236,160,${a})`); g.addColorStop(1, 'rgba(255,236,160,0)'); x.fillStyle = g; x.beginPath(); x.arc(0, 0, p.s * 6, 0, 6.28); x.fill(); }
      else if (kind === 'mist') { const g = x.createRadialGradient(0, 0, 0, 0, 0, p.s); g.addColorStop(0, 'rgba(255,255,255,.22)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.beginPath(); x.ellipse(0, 0, p.s * 1.8, p.s * .5, 0, 0, 6.28); x.fill(); }
      x.restore();
    }
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
};
