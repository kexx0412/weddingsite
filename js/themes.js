// 30 дизайнов приглашений. Каждый = фон, шрифты, орнамент (SVG), конверт.
(function () {
  const W = 390, H = 844;
  const r1 = n => Math.round(n * 10) / 10;
  const P = p => r1(p[0]) + ' ' + r1(p[1]);
  function RNG(seed) { let s = seed >>> 0 || 7; return () => ((s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296); }
  function hash(str) { let h = 2166136261; for (const c of str) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; }
  const pick = (R, a) => a[Math.floor(R() * a.length)];
  const T = (x, y, a = 0, s = 1) => `transform="translate(${r1(x)} ${r1(y)})${a ? ` rotate(${r1(a)})` : ''}${s !== 1 ? ` scale(${Math.round(s * 1000) / 1000})` : ''}"`;

  function shade(hex, p) {
    const n = parseInt(hex.slice(1), 16);
    const f = c => Math.max(0, Math.min(255, Math.round(c + (p < 0 ? c : 255 - c) * p / 100)));
    return '#' + [f(n >> 16), f((n >> 8) & 255), f(n & 255)].map(v => v.toString(16).padStart(2, '0')).join('');
  }

  // ---------- геометрия ----------
  function bez(p0, p1, p2, t) { const u = 1 - t; return [u * u * p0[0] + 2 * u * t * p1[0] + t * t * p2[0], u * u * p0[1] + 2 * u * t * p1[1] + t * t * p2[1]]; }
  function bezAng(p0, p1, p2, t) { const u = 1 - t; const dx = 2 * u * (p1[0] - p0[0]) + 2 * t * (p2[0] - p1[0]); const dy = 2 * u * (p1[1] - p0[1]) + 2 * t * (p2[1] - p1[1]); return Math.atan2(dx, -dy) * 180 / Math.PI; }
  const leafD = (l, w) => `M0 0C${r1(w * .65)} ${r1(-l * .2)} ${r1(w * .55)} ${r1(-l * .75)} 0 ${r1(-l)}C${r1(-w * .55)} ${r1(-l * .75)} ${r1(-w * .65)} ${r1(-l * .2)} 0 0Z`;
  const dropD = (l, w) => `M0 0C${r1(w)} ${r1(-l * .35)} ${r1(w * .55)} ${r1(-l * .85)} 0 ${r1(-l)}C${r1(-w * .15)} ${r1(-l * .6)} ${r1(-w * .35)} ${r1(-l * .3)} 0 0Z`;
  const stem = (p0, p1, p2, c, w = 1.3) => `<path d="M${P(p0)}Q${P(p1)} ${P(p2)}" stroke="${c}" stroke-width="${w}" fill="none" stroke-linecap="round"/>`;

  function leaf(x, y, a, l, w, fill, vein, op = 1) {
    return `<g ${T(x, y, a)} opacity="${r1(op)}"><path d="${leafD(l, w)}" fill="${fill}"/>${vein ? `<path d="M0 -1L0 ${r1(-l * .85)}" stroke="${vein}" stroke-width="${r1(Math.max(.5, w * .06))}" fill="none" opacity=".45"/>` : ''}</g>`;
  }
  function branch(R, p0, p1, p2, o) {
    let s = stem(p0, p1, p2, o.stem, o.sw || 1.3);
    const n = o.n || 8, st = o.start ?? .12, tp = o.taper ?? .5, sp = o.spread || [40, 20];
    for (let i = 0; i < n; i++) {
      const t = st + (1 - st) * (i / n);
      const [x, y] = bez(p0, p1, p2, t), a = bezAng(p0, p1, p2, t), side = i % 2 ? 1 : -1;
      s += o.leaf(x, y, a + side * (sp[0] + R() * sp[1]), 1 - tp * t, i, side);
    }
    if (o.tip !== false) { const [x, y] = p2; s += o.leaf(x, y, bezAng(p0, p1, p2, 1), 1 - tp * .95, n, 0); }
    return s;
  }
  function spray(R, o, ends, opt) {
    let s = '';
    for (const e of ends) {
      const mx = (o[0] + e[0]) / 2, my = (o[1] + e[1]) / 2, dx = e[0] - o[0], dy = e[1] - o[1], k = (R() - .5) * .45;
      s += branch(R, o, [mx - dy * k, my + dx * k], e, opt);
    }
    return s;
  }
  const CORN = { tl: '', tr: `transform="translate(${W} 0) scale(-1 1)"`, bl: `transform="translate(0 ${H}) scale(1 -1)"`, br: `transform="translate(${W} ${H}) scale(-1 -1)"` };
  const corners = (g, which, sc = 1) => which.map(k => `<g ${CORN[k]}>${sc !== 1 ? `<g transform="scale(${sc})">${g}</g>` : g}</g>`).join('');
  const wc = (u, g) => `<g filter="url(#wc${u})">${g}</g>`;

  // ---------- цветы ----------
  function rose(x, y, r, c, R) {
    let s = `<g ${T(x, y, R() * 360)}>`;
    for (let k = 0; k < 6; k++) s += `<ellipse cx="0" cy="${r1(-r * .42)}" rx="${r1(r * .5)}" ry="${r1(r * .56)}" transform="rotate(${k * 60})" fill="${c[0]}" stroke="${c[3]}" stroke-width=".7" stroke-opacity=".35"/>`;
    s += `<circle r="${r1(r * .6)}" fill="${c[1]}"/>`;
    for (let k = 0; k < 5; k++) s += `<path d="M${r1(-r * .42)} 0A${r1(r * .42)} ${r1(r * .42)} 0 0 1 ${r1(r * .42)} 0" transform="rotate(${k * 72}) translate(0 ${r1(r * .12)})" fill="${c[1]}" stroke="${c[3]}" stroke-width=".7" stroke-opacity=".4"/>`;
    s += `<circle r="${r1(r * .3)}" fill="${c[2]}"/>`;
    s += `<path d="M${r1(-r * .12)} ${r1(r * .05)}a${r1(r * .13)} ${r1(r * .13)} 0 1 1 ${r1(r * .2)} ${r1(r * .08)}a${r1(r * .22)} ${r1(r * .22)} 0 0 1 ${r1(-r * .36)} ${r1(-r * .06)}" fill="none" stroke="${c[3]}" stroke-width="1" stroke-opacity=".55"/>`;
    return s + '</g>';
  }
  function peony(x, y, r, c, R) {
    let s = `<g ${T(x, y, R() * 360)}>`;
    const rings = [[9, 1, .45, .5, c[0]], [8, .78, .38, .42, c[1]], [6, .55, .3, .32, c[1]], [5, .35, .22, .22, c[2]]];
    for (const [n, rr, rx, ry, col] of rings) { const off = R() * 40; for (let k = 0; k < n; k++) s += `<ellipse cx="0" cy="${r1(-r * rr * .55)}" rx="${r1(r * rx)}" ry="${r1(r * ry)}" transform="rotate(${r1(k * 360 / n + off)})" fill="${col}" stroke="${c[3]}" stroke-width=".6" stroke-opacity=".3"/>`; }
    return s + `<circle r="${r1(r * .1)}" fill="${c[3]}" opacity=".4"/></g>`;
  }
  function flower(x, y, r, n, petal, center, R, rot) {
    let s = `<g ${T(x, y, rot ?? R() * 360)}>`;
    const rx = r * Math.min(.5, 1.76 / n);
    for (let k = 0; k < n; k++) s += `<ellipse cx="0" cy="${r1(-r * .5)}" rx="${r1(rx)}" ry="${r1(r * .5)}" transform="rotate(${r1(k * 360 / n)})" fill="${petal}"/>`;
    if (center) s += `<circle r="${r1(r * .22)}" fill="${center}"/>`;
    return s + '</g>';
  }
  function cornflower(x, y, r, col, R) {
    let s = `<g ${T(x, y, R() * 360)}>`;
    for (let k = 0; k < 9; k++) s += `<path d="M0 0L${r1(-r * .28)} ${r1(-r * .9)}L${r1(-r * .1)} ${r1(-r * .78)}L0 ${r1(-r)}L${r1(r * .1)} ${r1(-r * .78)}L${r1(r * .28)} ${r1(-r * .9)}Z" transform="rotate(${k * 40})" fill="${col}" opacity=".9"/>`;
    return s + `<circle r="${r1(r * .2)}" fill="#2f3b78"/></g>`;
  }
  function sunflower(x, y, r, R) {
    let s = `<g ${T(x, y, R() * 30)}>`;
    for (let L = 0; L < 2; L++) for (let k = 0; k < 18; k++) s += `<path d="${leafD(r * (L ? .85 : 1), r * .34)}" transform="rotate(${r1(k * 20 + L * 10)})" fill="${L ? '#f6c437' : '#e39a1c'}"/>`;
    s += `<circle r="${r1(r * .42)}" fill="#5a3a1c"/><circle r="${r1(r * .3)}" fill="#3e2712"/>`;
    for (let k = 0; k < 26; k++) { const a = R() * 6.28, d = Math.sqrt(R()) * r * .38; s += `<circle cx="${r1(Math.cos(a) * d)}" cy="${r1(Math.sin(a) * d)}" r="${r1(r * .03 + .4)}" fill="#7a5530"/>`; }
    return s + '</g>';
  }
  function poppy(x, y, r, R) {
    let s = `<g ${T(x, y, R() * 360)}>`;
    const cs = ['#c8261d', '#d93a2b', '#b51f18', '#e0472f'];
    for (let k = 0; k < 4; k++) s += `<circle cx="0" cy="${r1(-r * .42)}" r="${r1(r * .58)}" transform="rotate(${r1(k * 90 + R() * 20)})" fill="${cs[k]}" opacity=".93"/>`;
    s += `<circle r="${r1(r * .28)}" fill="#1d1a14"/>`;
    for (let k = 0; k < 12; k++) s += `<path d="M0 0L0 ${r1(-r * .42)}" transform="rotate(${k * 30})" stroke="#1d1a14" stroke-width=".9"/>`;
    return s + `<circle r="${r1(r * .13)}" fill="#556b2f"/></g>`;
  }
  function berries(x, y, R, n = 9, cols = ['#c4161c', '#d62a22', '#a8121a']) {
    const pts = []; for (let i = 0; i < n; i++) { const a = R() * 6.28, d = Math.sqrt(R()) * 20; pts.push([x + Math.cos(a) * d, y + Math.sin(a) * d * .9, 5.5 + R() * 2.5]); }
    let s = pts.map(p => `<path d="M${r1(x)} ${r1(y - 26)}L${r1(p[0])} ${r1(p[1])}" stroke="#7a4a2a" stroke-width=".7"/>`).join('');
    s += pts.map(p => `<circle cx="${r1(p[0])}" cy="${r1(p[1])}" r="${r1(p[2])}" fill="${pick(R, cols)}"/><circle cx="${r1(p[0] - p[2] * .35)}" cy="${r1(p[1] - p[2] * .35)}" r="${r1(p[2] * .25)}" fill="#fff" opacity=".55"/>`).join('');
    return s;
  }
  function wheat(p0, p1, p2, col = '#d4a64a', dark = '#b58630') {
    let s = stem(p0, p1, p2, dark, 1.2);
    for (let i = 0; i < 9; i++) {
      const t = .55 + .45 * i / 9, [x, y] = bez(p0, p1, p2, t), a = bezAng(p0, p1, p2, t);
      for (const sd of [-1, 1]) s += `<g ${T(x, y, a + sd * 26)}><path d="${leafD(11, 6)}" fill="${sd > 0 ? col : dark}"/><path d="M0 -10L0 -24" stroke="${dark}" stroke-width=".5"/></g>`;
    }
    return s + `<g ${T(p2[0], p2[1], bezAng(p0, p1, p2, 1))}><path d="${leafD(12, 6)}" fill="${col}"/></g>`;
  }
  function lavender(p0, p1, p2, R) {
    let s = stem(p0, p1, p2, '#7d8f6a', 1.1);
    for (let i = 0; i < 15; i++) {
      const t = .5 + .5 * i / 15, [x, y] = bez(p0, p1, p2, t), a = bezAng(p0, p1, p2, t), sd = i % 2 ? 1 : -1, sc = 1 - .4 * t;
      s += `<g ${T(x, y, a + sd * 22)}><ellipse cx="0" cy="-3.5" rx="${r1(2.8 * sc + .4)}" ry="${r1(4.4 * sc + .5)}" fill="${pick(R, ['#8e7cc3', '#7b68b0', '#a493d1', '#6c5aa0'])}"/></g>`;
    }
    return s;
  }
  function lemon(x, y, r, R) {
    return `<g ${T(x, y, R() * 360)}><path d="M${-r} 0C${-r} ${r1(-r * .78)} ${r} ${r1(-r * .78)} ${r} 0C${r} ${r1(r * .78)} ${-r} ${r1(r * .78)} ${-r} 0Z" fill="#f2cc35"/><path d="M${-r} 0h${r1(-r * .16)}M${r} 0h${r1(r * .16)}" stroke="#e3b524" stroke-width="${r1(r * .24)}" stroke-linecap="round"/><ellipse cx="${r1(-r * .3)}" cy="${r1(-r * .25)}" rx="${r1(r * .35)}" ry="${r1(r * .14)}" fill="#fff7c9" opacity=".6"/></g>`;
  }
  function pFlower(x, y, r, rot, c1, c2, c3) {
    let s = `<g ${T(x, y, rot)}>`;
    for (let k = 0; k < 9; k++) s += `<path d="${dropD(r, r * .38)}" transform="rotate(${r1(-80 + k * 20)})" fill="${c1}"/>`;
    for (let k = 0; k < 7; k++) s += `<path d="${dropD(r * .62, r * .26)}" transform="rotate(${r1(-70 + k * 23.3)})" fill="${c2}"/>`;
    s += `<ellipse cx="0" cy="${r1(r * .05)}" rx="${r1(r * .36)}" ry="${r1(r * .22)}" fill="${c3}"/>`;
    for (let k = 0; k < 5; k++) s += `<circle cx="${r1(-r * .24 + k * r * .12)}" cy="${r1(r * .04)}" r="${r1(r * .045)}" fill="${c2}"/>`;
    return s + '</g>';
  }
  function kucheryk(p0, p1, p2, col, n = 8) {
    let s = stem(p0, p1, p2, col, 1.6);
    for (let i = 0; i < n; i++) {
      const t = .15 + .8 * i / n, [x, y] = bez(p0, p1, p2, t), a = bezAng(p0, p1, p2, t), sd = i % 2 ? 1 : -1, sc = 1 - .55 * t;
      s += `<g ${T(x, y, a + sd * 55, sd < 0 ? -1 : 1)}><path d="${dropD(20 * sc, 8 * sc)}" fill="${col}"/></g>`;
    }
    const [x, y] = p2; return s + `<circle cx="${r1(x)}" cy="${r1(y)}" r="3" fill="${col}"/>`;
  }
  function flake(x, y, s, col, op) {
    let g = `<g ${T(x, y, 0)} stroke="${col}" stroke-width="${r1(Math.max(.6, s * .08))}" stroke-linecap="round" opacity="${r1(op)}">`;
    for (let k = 0; k < 6; k++) g += `<g transform="rotate(${k * 60})"><path d="M0 0V${r1(-s)}M0 ${r1(-s * .55)}l${r1(-s * .25)} ${r1(-s * .22)}M0 ${r1(-s * .55)}l${r1(s * .25)} ${r1(-s * .22)}"/></g>`;
    return g + '</g>';
  }
  function bow(x, y, s, c) {
    const d = shade(c, -18);
    return `<g ${T(x, y, 0, s)}><path d="M0 0C-14 -22 -44 -20 -42 -2C-40 12 -16 8 0 0Z" fill="${c}"/><path d="M0 0C14 -22 44 -20 42 -2C40 12 16 8 0 0Z" fill="${c}"/><path d="M0 0C-12 -12 -30 -13 -34 -4" stroke="${d}" stroke-width="2" fill="none" opacity=".5"/><path d="M0 0C12 -12 30 -13 34 -4" stroke="${d}" stroke-width="2" fill="none" opacity=".5"/><path d="M-3 2L-22 40L-14 38L-9 45L1 4Z" fill="${d}"/><path d="M3 2L22 40L14 38L9 45L-1 4Z" fill="${c}"/><ellipse cx="0" cy="0" rx="7" ry="8" fill="${d}"/></g>`;
  }

  // ---------- рамки ----------
  function cartouche(cx, cy, w, h, fill, line, u) {
    const x0 = cx - w / 2, x1 = cx + w / 2, y0 = cy - h / 2, y1 = cy + h / 2, c = 26;
    const d = `M${x0} ${y0 + c}A${c} ${c} 0 0 0 ${x0 + c} ${y0}L${cx - 34} ${y0}C${cx - 14} ${y0} ${cx - 12} ${y0 - 26} ${cx} ${y0 - 30}C${cx + 12} ${y0 - 26} ${cx + 14} ${y0} ${cx + 34} ${y0}L${x1 - c} ${y0}A${c} ${c} 0 0 0 ${x1} ${y0 + c}L${x1} ${y1 - c}A${c} ${c} 0 0 0 ${x1 - c} ${y1}L${cx + 34} ${y1}C${cx + 14} ${y1} ${cx + 12} ${y1 + 26} ${cx} ${y1 + 30}C${cx - 12} ${y1 + 26} ${cx - 14} ${y1} ${cx - 34} ${y1}L${x0 + c} ${y1}A${c} ${c} 0 0 0 ${x0} ${y1 - c}Z`;
    const inner = `transform="translate(${cx} ${cy}) scale(.94 .955) translate(${-cx} ${-cy})"`;
    let s = `<path d="${d}" fill="${fill}" filter="url(#sh${u})"/><path d="${d}" fill="none" stroke="${line}" stroke-width="2.2"/><path d="${d}" ${inner} fill="none" stroke="${line}" stroke-width=".9"/>`;
    for (const [px, py] of [[x0, y0], [x1, y0], [x0, y1], [x1, y1]]) s += `<circle cx="${px}" cy="${py}" r="4.5" fill="none" stroke="${line}" stroke-width="1.4"/><circle cx="${px}" cy="${py}" r="1.6" fill="${line}"/>`;
    s += `<circle cx="${cx}" cy="${y0 - 40}" r="4" fill="${line}"/><circle cx="${cx}" cy="${y1 + 40}" r="4" fill="${line}"/>`;
    return s;
  }
  const archD = (cx, top, w, bottom) => { const r = w / 2; return `M${cx - r} ${bottom}L${cx - r} ${top + r}A${r} ${r} 0 0 1 ${cx + r} ${top + r}L${cx + r} ${bottom}Z`; };

  // ---------- орнаменты тем ----------
  const O = {};
  O.eucalyptus = (R, u) => {
    const cols = ['#8aa596', '#7a978a', '#a7bdb0', '#6b8a7d', '#b9cabf', '#93ab9f'];
    const lf = (x, y, a, sc) => { const r = 10.5 * sc * (.85 + R() * .3); return `<g ${T(x, y, a)}><ellipse cx="0" cy="${r1(-r)}" rx="${r1(r * .92)}" ry="${r1(r)}" fill="${pick(R, cols)}" opacity="${r1(.72 + R() * .28)}"/><path d="M0 0L0 ${r1(-r * 1.6)}" stroke="#5f7d70" stroke-width=".5" opacity=".35"/></g>`; };
    const top = wc(u, spray(R, [-8, -8], [[175, 28], [150, 118], [62, 200], [14, 252], [235, 6]], { stem: '#7b8f73', sw: 1.2, n: 10, leaf: lf }));
    const bot = wc(u, spray(R, [-8, -8], [[130, 30], [70, 95], [20, 150]], { stem: '#7b8f73', sw: 1.1, n: 7, leaf: lf }));
    return corners(top, ['tl', 'tr'], 1.2) + corners(bot, ['br'], 1.2);
  };
  function floralCorners(R, u, flowerFn, pal, sizes) {
    const lf = (x, y, a, sc) => leaf(x, y, a, 32 * sc * (.8 + R() * .4), 14 * sc, pick(R, pal.leaf), pal.vein, .92);
    let g = spray(R, [0, 0], [[205, 22], [170, 110], [92, 172], [18, 232]], { stem: pal.stem, sw: 1.2, n: 7, leaf: lf });
    for (const [x, y, r] of sizes) g += flowerFn(x, y, r, pal.petal, R);
    g += `<circle cx="160" cy="36" r="6" fill="${pal.petal[1]}"/><circle cx="54" cy="150" r="5" fill="${pal.petal[1]}"/>`;
    const top = wc(u, g);
    return corners(top, ['tl', 'tr'], 1.2) + corners(`<g transform="scale(.7)">${top}</g>`, ['bl', 'br']);
  }
  O.roses = (R, u) => floralCorners(R, u, rose, { petal: ['#f6efe6', '#efe3d3', '#e2cdb5', '#a88a6a'], leaf: ['#7f9b7a', '#94ad8c', '#6b8766', '#a9bd9f'], stem: '#6d8564', vein: '#3d5a40' }, [[70, 50, 36], [24, 114, 26], [130, 22, 24]]);
  O.peony = (R, u) => floralCorners(R, u, peony, { petal: ['#f3c6cc', '#eba8b3', '#d9808f', '#a2505e'], leaf: ['#7f9b7a', '#94ad8c', '#6b8766'], stem: '#6d8564', vein: '#3d5a40' }, [[72, 54, 42], [22, 122, 28], [138, 24, 28]]);
  O.lavender = (R, u) => {
    let g = '';
    for (const e of [[150, 60], [120, 120], [70, 170], [30, 200], [190, 30]]) { const k = (R() - .5) * .3; g += lavender([-4, -4], [e[0] / 2 - e[1] * k, e[1] / 2 + e[0] * k], e, R); }
    g += spray(R, [-4, -4], [[110, 150], [160, 90]], { stem: '#8a9b78', sw: 1, n: 5, leaf: (x, y, a, sc) => leaf(x, y, a, 26 * sc, 5, '#9aab8a', 0, .8) });
    const t = wc(u, g);
    return corners(t, ['tl', 'tr'], 1.2) + corners(`<g transform="scale(.8)">${t}</g>`, ['bl', 'br']);
  };
  O.sakura = (R, u) => {
    let g = `<path d="M-10 70C60 60 110 30 220 40S330 20 410 10" stroke="#5b3b32" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M90 52C110 80 140 92 170 95" stroke="#5b3b32" stroke-width="3" fill="none"/><path d="M230 38C250 60 270 70 300 72" stroke="#5b3b32" stroke-width="2.5" fill="none"/><path d="M40 64C50 40 70 30 90 22" stroke="#5b3b32" stroke-width="2.2" fill="none"/>`;
    const spots = [[30, 66], [62, 50], [92, 22], [120, 48], [150, 90], [172, 96], [200, 42], [236, 34], [270, 70], [300, 72], [330, 22], [360, 16], [110, 70], [250, 50]];
    for (const [x, y] of spots) for (let k = 0; k < 2; k++) g += flower(x + (R() - .5) * 18, y + (R() - .5) * 14, 11 + R() * 6, 5, pick(R, ['#f7c6d0', '#f2b3c2', '#fbd9e0', '#eea3b5']), '#d4677f', R);
    let petals = '';
    for (let i = 0; i < 10; i++) { const x = R() * W, y = 150 + R() * 600; petals += `<ellipse cx="${r1(x)}" cy="${r1(y)}" rx="4" ry="2.5" transform="rotate(${r1(R() * 180)} ${r1(x)} ${r1(y)})" fill="#f2b3c2" opacity=".7"/>`; }
    return wc(u, g) + `<g transform="translate(${W} ${H}) scale(-.6 -.6)">${wc(u, g)}</g>` + petals;
  };
  O.wildflowers = (R, u) => {
    let g = '';
    for (let i = 0; i < 30; i++) {
      const x = R() * (W + 20) - 10, h = 70 + R() * 170, dx = (R() - .5) * 40, top = [x + dx, H - h];
      const type = i % 5;
      if (type === 4) { g += wheat([x, H + 5], [x + dx * .3, H - h * .5], top); continue; }
      g += stem([x, H + 5], [x + dx * .2, H - h * .5], top, '#7f9467', 1);
      g += leaf(x + dx * .1, H - h * .35, -30 + R() * 60, 22, 6, '#8ea374', 0, .9);
      if (type === 0) g += cornflower(top[0], top[1], 11 + R() * 4, pick(R, ['#4f6ad1', '#3f5bc4', '#6a83e0']), R);
      else if (type === 1) g += flower(top[0], top[1], 15 + R() * 5, 14, '#fffdf7', '#f0c43a', R);
      else if (type === 2) g += poppy(top[0], top[1], 10 + R() * 4, R);
      else g += flower(top[0], top[1], 9, 5, '#c9a6dd', '#f3e08a', R);
    }
    const tl = spray(R, [-4, -4], [[120, 40], [60, 110]], { stem: '#7f9467', sw: 1, n: 6, leaf: (x, y, a, sc) => leaf(x, y, a, 20 * sc, 6, '#9fb487', 0, .85) }) + cornflower(40, 40, 14, '#4f6ad1', R) + flower(90, 24, 16, 14, '#fffdf7', '#f0c43a', R);
    return wc(u, g) + wc(u, tl);
  };
  O.kalyna = (R, u) => {
    const kl = (x, y, a, sc) => `<g ${T(x, y, a)}>${[-34, 0, 34].map(b => leaf(0, 0, b, (b ? 20 : 26) * sc, 14 * sc, pick(R, ['#5f8a4e', '#4d7a40', '#6e9a5a']), '#2f4f27')).join('')}</g>`;
    let g = spray(R, [-6, -6], [[190, 24], [140, 110], [60, 180]], { stem: '#6b4a32', sw: 1.6, n: 5, leaf: kl, taper: .4 });
    g += berries(118, 58, R, 12) + berries(48, 112, R, 10) + berries(190, 40, R, 7);
    const t = wc(u, g);
    return corners(t, ['tl', 'tr'], 1.15) + corners(`<g transform="scale(.6)">${t}</g>`, ['bl', 'br']);
  };
  O.vyshyvanka = () => {
    const m = ['......r......', '.....rrr.....', '....r.r.r....', '...rr.b.rr...', '..r..bbb..r..', '.rrr.b.b.rrr.', 'rr.bbb.bbb.rr', '.rrr.b.b.rrr.', '..r..bbb..r..', '...rr.b.rr...', '....r.r.r....', '.....rrr.....', '......r......'];
    const col = { r: '#b3121b', b: '#1d1a1a' }, cell = 3.3, mw = 13, tile = (mw + 2) * cell, n = Math.ceil(W / tile) + 1, off = (W - n * tile) / 2;
    const band = y => {
      let s = '';
      for (let k = 0; k < n; k++) for (let r = 0; r < 13; r++) for (let c = 0; c < mw; c++) { const ch = m[r][c]; if (ch !== '.') s += `<rect x="${r1(off + k * tile + c * cell)}" y="${r1(y + r * cell)}" width="${cell - .5}" height="${cell - .5}" fill="${col[ch]}"/>`; }
      let z = `M0 ${y - 10}`; for (let x = 0; x <= W; x += 8) z += `L${x + 4} ${y - 14}L${x + 8} ${y - 10}`;
      let z2 = `M0 ${y + 13 * cell + 10}`; for (let x = 0; x <= W; x += 8) z2 += `L${x + 4} ${y + 13 * cell + 14}L${x + 8} ${y + 13 * cell + 10}`;
      return s + `<path d="${z}" stroke="#b3121b" stroke-width="1.4" fill="none"/><path d="${z2}" stroke="#b3121b" stroke-width="1.4" fill="none"/>`;
    };
    return band(46) + band(H - 46 - 13 * cell);
  };
  O.petrykivka = (R, u) => {
    const red = '#c8231e', org = '#f09a1a', dk = '#7a1410', gr = '#3f7a3a', gr2 = '#6aa04c';
    let g = kucheryk([195, 250], [140, 230], [80, 130], gr) + kucheryk([195, 250], [250, 230], [310, 130], gr) + kucheryk([195, 255], [120, 270], [50, 230], gr2, 6) + kucheryk([195, 255], [270, 270], [340, 230], gr2, 6);
    g += pFlower(195, 210, 70, 0, red, org, dk) + pFlower(82, 128, 34, -45, org, '#f7d046', red) + pFlower(308, 128, 34, 45, org, '#f7d046', red);
    g += berries(130, 120, R, 6, [red, '#e04a24']) + berries(262, 120, R, 6, [red, '#e04a24']);
    return `<g>${g}</g><g transform="translate(195 ${H - 150}) scale(.55 -.55) translate(-195 -250)">${g}</g>`;
  };
  O.sunflowers = (R, u) => {
    let g = '';
    for (const [x, y, a] of [[40, 700, -20], [120, 760, 10], [10, 800, -40], [170, 830, 30]]) g += leaf(x, y, a, 70, 46, pick(R, ['#5c8a3a', '#6e9c44', '#4f7a32']), '#2f4f1f');
    g += sunflower(64, 742, 58, R) + sunflower(150, 812, 40, R) + sunflower(18, 640, 30, R);
    const b = wc(u, g);
    return b + `<g transform="translate(${W} 0) scale(-1 1)">${b}</g>` + `<g transform="translate(330 30) scale(.5)">${wc(u, sunflower(0, 60, 50, R))}</g>`;
  };
  O.poppies = (R, u) => {
    let g = wheat([-6, -6], [60, 70], [150, 150]) + wheat([-6, -6], [100, 20], [200, 70]) + wheat([-6, -6], [30, 110], [70, 210]);
    g += spray(R, [-6, -6], [[160, 110], [90, 160]], { stem: '#6d8a4d', sw: 1, n: 6, leaf: (x, y, a, sc) => leaf(x, y, a, 24 * sc, 5, '#86a063', 0, .85) });
    g += poppy(62, 56, 34, R) + poppy(132, 30, 24, R) + poppy(26, 132, 22, R) + `<ellipse cx="170" cy="70" rx="6" ry="9" fill="#6d8a4d"/>`;
    const t = wc(u, g);
    return corners(t, ['tl'], 1.15) + corners(`<g transform="scale(.8)">${t}</g>`, ['br']);
  };
  O.carpathians = (R, u) => {
    const ridge = (base, amp, n, col) => { let d = `M-10 ${H + 10}L-10 ${base}`; for (let i = 0; i <= n; i++) d += `L${r1(i * W / n)} ${r1(base - (i % 2 ? amp * (.6 + R() * .4) : amp * R() * .3))}`; return `<path d="${d}L${W + 10} ${base}L${W + 10} ${H + 10}Z" fill="${col}"/>`; };
    const pine = (x, y, h, c) => `<path d="M${r1(x)} ${r1(y - h)}L${r1(x - h * .22)} ${r1(y - h * .55)}L${r1(x - h * .12)} ${r1(y - h * .55)}L${r1(x - h * .3)} ${r1(y - h * .2)}L${r1(x - h * .15)} ${r1(y - h * .2)}L${r1(x - h * .36)} ${r1(y)}L${r1(x + h * .36)} ${r1(y)}L${r1(x + h * .15)} ${r1(y - h * .2)}L${r1(x + h * .3)} ${r1(y - h * .2)}L${r1(x + h * .12)} ${r1(y - h * .55)}L${r1(x + h * .22)} ${r1(y - h * .55)}Z" fill="${c}"/>`;
    let g = `<circle cx="290" cy="96" r="30" fill="#f6e7c8" opacity=".9"/>`;
    g += ridge(640, 130, 6, '#c7d3d3') + `<rect y="560" width="${W}" height="120" fill="url(#fog${u})"/>` + ridge(700, 110, 8, '#9cb2ad') + ridge(760, 80, 10, '#6c8b80');
    for (let i = 0; i < 16; i++) { const x = R() * W; g += pine(x, 790 + R() * 20, 40 + R() * 40, '#3c5a4f'); }
    g += ridge(820, 30, 12, '#2c4339');
    for (let i = 0; i < 12; i++) { const x = i * 34 + R() * 10; g += pine(x, H + 4, 60 + R() * 50, '#22362e'); }
    for (let i = 0; i < 3; i++) { const x = 70 + i * 26, y = 210 + i * 8; g += `<path d="M${x} ${y}q5 -5 10 0q5 -5 10 0" stroke="#55665f" stroke-width="1.3" fill="none"/>`; }
    return g;
  };
  O.wheatfield = (R, u) => {
    let g = '';
    for (let i = 0; i < 14; i++) { const a = -70 + i * 10 + (R() - .5) * 6, len = 200 + R() * 160, rad = a * Math.PI / 180; const e = [Math.sin(rad) * len, -Math.cos(rad) * len]; g += wheat([0, 0], [e[0] * .4 + (R() - .5) * 30, e[1] * .5], e, pick(R, ['#d9ad55', '#e2b964', '#c99a40']), '#a97f30'); }
    const b = wc(u, g);
    return `<g transform="translate(30 ${H + 10}) rotate(18)">${b}</g><g transform="translate(${W - 30} ${H + 10}) scale(-1 1) rotate(18)">${b}</g>`;
  };
  O.velvet = (R, u) => {
    let s = cartouche(195, 432, 292, 470, '#f3ead7', '#b8954f', u);
    s += `<path d="M195 140c-20 -8 -40 0 -56 14M195 140c20 -8 40 0 56 14" stroke="#c9a85e" stroke-width="1.2" fill="none" opacity=".6"/>`;
    return s;
  };
  O.lace = (R, u) => {
    const lace = y0 => {
      let s = `<rect x="0" y="${y0 - 40}" width="${W}" height="62" fill="#fff"/>`;
      for (let x = -13; x < W + 26; x += 26) s += `<circle cx="${x}" cy="${y0 + 22}" r="13" fill="#fff"/><circle cx="${x}" cy="${y0 + 24}" r="3" fill="#e6e4e0"/>`;
      for (let x = 0; x < W + 26; x += 26) s += flower(x, y0 - 6, 9, 6, 'none', '#e6e4e0', R, 0).replace(/fill="none"/g, 'fill="none" stroke="#dedbd5" stroke-width="1"');
      for (let x = 6; x < W; x += 12) s += `<circle cx="${x}" cy="${y0 + 8}" r="1.6" fill="#e2dfd9"/>`;
      return s;
    };
    return `<g filter="url(#sh${u})">${lace(40)}<g transform="translate(0 ${H}) scale(1 -1)">${lace(40)}</g></g><rect x="26" y="96" width="${W - 52}" height="${H - 192}" fill="none" stroke="#fff" stroke-width="1.2"/>`;
  };
  O.artdeco = () => {
    const g = '#c9a55a';
    let s = `<rect x="18" y="18" width="${W - 36}" height="${H - 36}" fill="none" stroke="${g}" stroke-width="1.5"/><rect x="26" y="26" width="${W - 52}" height="${H - 52}" fill="none" stroke="${g}" stroke-width=".7"/>`;
    for (const [sx, sy] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) {
      const cx = sx > 0 ? 26 : W - 26, cy = sy > 0 ? 26 : H - 26;
      s += `<path d="M${cx} ${cy + sy * 60}h${sx * 14}v${-sy * 14}h${sx * 14}v${-sy * 14}h${sx * 14}v${-sy * 14}h${sx * 18}" fill="none" stroke="${g}" stroke-width="1.2"/>`;
    }
    const fan = (cy, dir) => { let f = `<path d="M135 ${cy}A60 60 0 0 1 255 ${cy}" transform="${dir < 0 ? `rotate(180 195 ${cy})` : ''}" fill="none" stroke="${g}" stroke-width="1.4"/>`; for (let k = 0; k <= 12; k++) { const a = Math.PI * k / 12; f += `<path d="M195 ${cy}L${r1(195 - Math.cos(a) * 60)} ${r1(cy - dir * Math.sin(a) * 60)}" stroke="${g}" stroke-width=".8"/>`; } return f + `<path d="M95 ${cy}H295" stroke="${g}" stroke-width="1.2"/>`; };
    return s + fan(150, 1) + fan(H - 150, -1) + `<path d="M60 110V734M330 110V734" stroke="${g}" stroke-width=".6" stroke-dasharray="2 6"/>`;
  };
  O.goldenhour = (R, u) => {
    let g = `<circle cx="195" cy="640" r="120" fill="url(#sun${u})"/><circle cx="195" cy="640" r="34" fill="#ffd8a0" opacity=".9"/>`;
    g += `<path d="M-10 660C60 620 120 640 190 660S320 630 400 650V${H + 10}H-10Z" fill="#5a2f3a" opacity=".75"/><path d="M-10 720C80 690 150 720 230 700S350 690 400 710V${H + 10}H-10Z" fill="#3b1f2a"/>`;
    for (let i = 0; i < 4; i++) { const x = 90 + i * 22 + R() * 10, y = 470 + R() * 30; g += `<path d="M${r1(x)} ${r1(y)}q4 -4 8 0q4 -4 8 0" stroke="#3b1f2a" stroke-width="1.2" fill="none" opacity=".7"/>`; }
    return g;
  };
  O.stars = (R, u) => {
    let g = `<circle cx="300" cy="110" r="46" fill="#f3e9c6" opacity=".12"/><circle cx="300" cy="110" r="26" fill="#f3e9c6" mask="url(#moon${u})"/>`;
    for (let i = 0; i < 110; i++) g += `<circle cx="${r1(R() * W)}" cy="${r1(R() * H)}" r="${r1(.4 + R() * 1.1)}" fill="#fff" opacity="${r1(.25 + R() * .75)}"/>`;
    for (let i = 0; i < 8; i++) { const x = R() * W, y = R() * H, s = 4 + R() * 5; g += `<path d="M${r1(x)} ${r1(y - s)}L${r1(x + s * .22)} ${r1(y - s * .22)}L${r1(x + s)} ${r1(y)}L${r1(x + s * .22)} ${r1(y + s * .22)}L${r1(x)} ${r1(y + s)}L${r1(x - s * .22)} ${r1(y + s * .22)}L${r1(x - s)} ${r1(y)}L${r1(x - s * .22)} ${r1(y - s * .22)}Z" fill="#f6e7b0"/>`; }
    return g;
  };
  O.riviera = (R, u) => {
    let g = `<circle cx="195" cy="150" r="48" fill="#f4b45e"/>`;
    for (let k = 0; k < 16; k++) g += `<path d="M195 82V62" transform="rotate(${k * 22.5} 195 150)" stroke="#f4b45e" stroke-width="3" stroke-linecap="round"/>`;
    g += `<rect y="640" width="${W}" height="${H - 640}" fill="url(#sea${u})"/>`;
    for (let k = 0; k < 9; k++) { const y = 662 + k * 22; let d = `M0 ${y}`; for (let x = 0; x <= W; x += 24) d += `q6 -${4 + k * .4} 12 0t12 0`; g += `<path d="${d}" stroke="#fff" stroke-width="1.4" fill="none" opacity="${r1(.6 - k * .04)}"/>`; }
    return g + `<path d="M260 630l18 -46l18 46z" fill="#fff" opacity=".9"/><path d="M252 632h50l-8 8h-36z" fill="#2c4f7a"/>`;
  };
  O.amalfi = (R, u) => {
    let g = spray(R, [-6, -6], [[190, 30], [140, 110], [50, 170]], { stem: '#4e6b37', sw: 1.4, n: 6, leaf: (x, y, a, sc) => leaf(x, y, a, 38 * sc, 15 * sc, pick(R, ['#3f6b35', '#4f7d3f', '#2f5a2c']), '#1f3a1c') });
    g += lemon(70, 50, 24, R) + lemon(120, 86, 20, R) + lemon(30, 118, 18, R);
    const t = wc(u, g);
    let tiles = '';
    for (let r = 0; r < 2; r++) for (let c = 0; c < 10; c++) {
      const x = c * 39, y = H - 78 + r * 39;
      tiles += `<rect x="${x}" y="${y}" width="39" height="39" fill="#fbfaf6" stroke="#2b5ea8" stroke-width=".8"/><g ${T(x + 19.5, y + 19.5)}>${[0, 90, 180, 270].map(a => `<ellipse cx="0" cy="-8" rx="4.5" ry="8" transform="rotate(${a + 45})" fill="#2b5ea8"/>`).join('')}<circle r="3" fill="#f2cc35"/></g>`;
      for (const [qx, qy] of [[x, y], [x + 39, y], [x, y + 39], [x + 39, y + 39]]) tiles += `<circle cx="${qx}" cy="${qy}" r="6" fill="#2b5ea8" opacity=".85"/>`;
    }
    return corners(t, ['tl', 'tr'], 1.15) + `<g>${tiles}</g>`;
  };
  O.olive = (R, u) => {
    const lf = (x, y, a, sc) => leaf(x, y, a, 34 * sc, 7.5 * sc, pick(R, ['#8d9b6a', '#a3ad85', '#7a8a5c', '#b5bb98']), '#55613d', .95);
    let g = spray(R, [-6, -6], [[200, 30], [150, 120], [60, 190]], { stem: '#6e6a4a', sw: 1.3, n: 10, leaf: lf });
    for (const [x, y] of [[100, 44], [112, 52], [70, 100], [40, 70], [150, 70]]) g += `<ellipse cx="${x}" cy="${y}" rx="5.5" ry="7.5" transform="rotate(${r1(R() * 60 - 30)} ${x} ${y})" fill="${pick(R, ['#3d3a2a', '#4f4d30', '#5d6a35'])}"/>`;
    const t = wc(u, g);
    return corners(t, ['tl'], 1.35) + corners(`<g transform="scale(1.05)">${t}</g>`, ['br']);
  };
  O.toile = (R, u) => {
    return `<rect width="${W}" height="${H}" fill="url(#tp${u})"/>` + cartouche(195, 432, 276, 440, '#fbfaf6', '#3f5f9a', u);
  };
  O.monogram = () => `<rect x="20" y="20" width="${W - 40}" height="${H - 40}" fill="none" stroke="#b9ab94" stroke-width=".8"/><circle cx="195" cy="250" r="64" fill="none" stroke="#b9ab94" stroke-width=".8"/><circle cx="195" cy="250" r="70" fill="none" stroke="#b9ab94" stroke-width=".4"/>`;
  O.modern = () => `<path d="M40 70H350M40 ${H - 70}H350" stroke="#111" stroke-width="1.5"/>`;
  O.boho = (R, u) => {
    let g = `<path d="${archD(195, 130, 270, 740)}" fill="#e5b59c"/><path d="${archD(195, 146, 246, 724)}" fill="none" stroke="#fbf1e6" stroke-width="1.2"/>`;
    const plume = (x, y, a, len) => { let s = `<g ${T(x, y, a)}><path d="M0 0Q6 ${-len * .5} 0 ${-len}" stroke="#a88b6a" stroke-width="1.2" fill="none"/>`; for (let i = 0; i < 46; i++) { const t = .3 + .7 * i / 46, yy = -len * t, sd = i % 2 ? 1 : -1, l = 18 * (1 - Math.abs(t - .7)); s += `<path d="M0 ${r1(yy)}l${r1(sd * l)} ${r1(-l * .8)}" stroke="${pick(R, ['#e8d7bf', '#d9c3a3', '#f0e4d0'])}" stroke-width="2.2" stroke-linecap="round" opacity=".9"/>`; } return s + '</g>'; };
    const palm = (x, y, a) => { let s = `<g ${T(x, y, a)}><path d="M0 0V-60" stroke="#9c6b4a" stroke-width="1.5"/>`; for (let k = 0; k < 15; k++) s += `<path d="M0 -60L${r1(Math.sin((k - 7) * .17) * 60)} ${r1(-60 - Math.cos((k - 7) * .17) * 60)}" stroke="#c98a5e" stroke-width="3" stroke-linecap="round"/>`; return s + '</g>'; };
    g += plume(40, H, -14, 300) + plume(70, H, 4, 240) + plume(350, H, 14, 300) + palm(320, H - 20, 20) + palm(30, H - 40, -25);
    g += `<circle cx="195" cy="90" r="16" fill="#c97a52"/>`;
    return g;
  };
  O.marble = (R, u) => `<rect width="${W}" height="${H}" filter="url(#mb${u})" opacity=".55"/><rect x="34" y="60" width="${W - 68}" height="${H - 120}" fill="none" stroke="#c4a15a" stroke-width="1.6"/><rect x="42" y="68" width="${W - 84}" height="${H - 136}" fill="none" stroke="#c4a15a" stroke-width=".6"/>`;
  O.winter = (R, u) => {
    const needles = (x, y, a, sc) => { let s = `<g ${T(x, y, a)}>`; for (let k = 0; k < 6; k++) s += `<path d="M0 0L${r1((k - 2.5) * 3)} ${r1(-16 * sc)}" stroke="${pick(R, ['#2f5a4a', '#3d6b58', '#4b7a64'])}" stroke-width="1.4" stroke-linecap="round"/>`; return s + '</g>'; };
    let g = spray(R, [-6, -6], [[200, 40], [150, 120], [60, 190]], { stem: '#5a4636', sw: 1.6, n: 16, leaf: needles, taper: .3, spread: [10, 20] });
    g += `<ellipse cx="96" cy="66" rx="9" ry="14" transform="rotate(30 96 66)" fill="#7a5a3e"/><circle cx="140" cy="40" r="5" fill="#b31b2c"/><circle cx="148" cy="46" r="5" fill="#c4232f"/>`;
    let s = corners(wc(u, g), ['tl', 'br'], 1.25);
    for (let i = 0; i < 26; i++) s += flake(R() * W, R() * H, 4 + R() * 9, '#ffffff', .5 + R() * .5);
    return s;
  };
  O.autumn = (R, u) => {
    const cols = ['#c4572b', '#d9822b', '#e0a63a', '#a63d22', '#b8692e'];
    const lf = (x, y, a, sc) => leaf(x, y, a, 34 * sc, 22 * sc, pick(R, cols), '#6b2f17', .95);
    const t = wc(u, spray(R, [-6, -6], [[190, 30], [140, 110], [50, 180]], { stem: '#6b4a32', sw: 1.4, n: 7, leaf: lf }));
    let s = corners(t, ['tl', 'br'], 1.25);
    for (let i = 0; i < 9; i++) s += leaf(30 + R() * 330, 220 + R() * 420, R() * 360, 14 + R() * 8, 10, pick(R, cols), 0, .55);
    return s;
  };
  O.retro = () => {
    const cols = ['#7a3b1f', '#b4532a', '#e08a3c', '#eab54d', '#f3e6cf'];
    let s = cols.map((c, i) => `<circle cx="195" cy="${H + 30}" r="${270 - i * 44}" fill="${c}"/>`).join('');
    s += `<circle cx="300" cy="120" r="30" fill="#e08a3c"/>`;
    for (let k = 0; k < 12; k++) s += `<path d="M300 76V60" transform="rotate(${k * 30} 300 120)" stroke="#e08a3c" stroke-width="4" stroke-linecap="round"/>`;
    return s;
  };
  O.emerald = (R, u) => {
    const g = '#d4b26a';
    let s = `<path d="${archD(195, 120, 300, 760)}" fill="none" stroke="${g}" stroke-width="1.6"/><path d="${archD(195, 132, 276, 748)}" fill="none" stroke="${g}" stroke-width=".7"/>`;
    const lf = (x, y, a, sc) => `<g ${T(x, y, a)}><path d="${leafD(26 * sc, 11 * sc)}" fill="none" stroke="${g}" stroke-width=".9"/><path d="M0 0V${r1(-22 * sc)}" stroke="${g}" stroke-width=".5"/></g>`;
    const vine = branch(R, [45, 770], [20, 500], [70, 250], { stem: g, sw: 1, n: 14, leaf: lf, taper: .4 });
    return s + vine + `<g transform="translate(${W} 0) scale(-1 1)">${vine}</g>`;
  };

  function defs(u, th) {
    return `<defs>
<filter id="wc${u}" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency=".045" numOctaves="2" seed="4" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="4" xChannelSelector="R" yChannelSelector="G"/></filter>
<filter id="sh${u}" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="0" dy="6" stdDeviation="8" flood-color="#000" flood-opacity=".22"/></filter>
${th.orn === 'marble' ? `<filter id="mb${u}" x="0" y="0" width="100%" height="100%"><feTurbulence type="turbulence" baseFrequency=".006 .016" numOctaves="5" seed="11"/><feColorMatrix type="matrix" values="0 0 0 0 .62  0 0 0 0 .6  0 0 0 0 .58  -2.6 0 0 0 1.1"/></filter>` : ''}
${th.orn === 'carpathians' ? `<linearGradient id="fog${u}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".6" stop-color="#fff" stop-opacity=".7"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>` : ''}
${th.orn === 'goldenhour' ? `<radialGradient id="sun${u}"><stop offset="0" stop-color="#ffcf8a" stop-opacity=".9"/><stop offset="1" stop-color="#ffcf8a" stop-opacity="0"/></radialGradient>` : ''}
${th.orn === 'riviera' ? `<linearGradient id="sea${u}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a8fb8"/><stop offset="1" stop-color="#1d5b85"/></linearGradient>` : ''}
${th.orn === 'stars' ? `<mask id="moon${u}"><rect width="${W}" height="${H}" fill="#fff"/><circle cx="312" cy="102" r="22" fill="#000"/></mask>` : ''}
${th.orn === 'toile' ? (() => { const R = RNG(9); let p = ''; for (const [x, y] of [[30, 30], [95, 90]]) { p += flower(x, y, 16, 6, 'none', null, R, 0).replace(/fill="none"/g, 'fill="#3f5f9a" fill-opacity=".12" stroke="#3f5f9a" stroke-width=".8"'); p += `<path d="M${x} ${y + 8}q-6 18 -20 24M${x} ${y + 8}q8 14 22 16" stroke="#3f5f9a" stroke-width=".8" fill="none"/>`; p += leaf(x - 20, y + 32, -60, 14, 6, '#3f5f9a', 0, .5) + leaf(x + 22, y + 24, 70, 14, 6, '#3f5f9a', 0, .5); } p += `<circle cx="95" cy="25" r="2" fill="#3f5f9a"/><circle cx="25" cy="100" r="2" fill="#3f5f9a"/>`; return `<pattern id="tp${u}" width="130" height="130" patternUnits="userSpaceOnUse">${p}</pattern>`; })() : ''}
</defs>`;
  }

  // ---------- темы ----------
  // env.close: seal | bow | emboss | string
  const paperTex = 'url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' width=\'160\' height=\'160\'%3E%3Cfilter id=\'n\'%3E%3CfeTurbulence type=\'fractalNoise\' baseFrequency=\'.9\' numOctaves=\'2\'/%3E%3CfeColorMatrix values=\'0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 .05 0\'/%3E%3C/filter%3E%3Crect width=\'160\' height=\'160\' filter=\'url(%23n)\'/%3E%3C/svg%3E")';
  const THEMES = [
    { id: 'eucalyptus', cat: ['flowers'], name: { uk: 'Евкаліпт', en: 'Eucalyptus' }, desc: { uk: 'Акварельний евкаліпт на кремовому папері.', en: 'Watercolour eucalyptus on ivory paper.' },
      orn: 'eucalyptus', bg: '#f7f3ea', paper: '#f7f3ea', ink: '#4a5a50', acc: '#5d7a6b', script: 'Great Vibes', serif: 'Cormorant Garamond', palette: ['#a7bdb0', '#6b8a7d', '#e9e2d0', '#d8c7a6'],
      env: { c: '#a9b99a', close: 'emboss' } },
    { id: 'white-roses', cat: ['flowers', 'classic'], name: { uk: 'Білі троянди', en: 'White Roses' }, desc: { uk: 'Кремові троянди й зелень, класика назавжди.', en: 'Cream roses and greenery, a forever classic.' },
      orn: 'roses', bg: '#fbf8f2', paper: '#fbf8f2', ink: '#4f4a43', acc: '#7b6a55', script: 'Great Vibes', serif: 'Cormorant Garamond', palette: ['#f6efe6', '#e2cdb5', '#94ad8c', '#6d8564'],
      env: { c: '#ece6da', close: 'bow', rib: '#6f7f55' } },
    { id: 'peony', cat: ['flowers'], name: { uk: 'Півонії', en: 'Peonies' }, desc: { uk: 'Ніжно-рожеві півонії, романтично й легко.', en: 'Blush peonies, romantic and light.' },
      orn: 'peony', bg: '#fdf6f4', paper: '#fdf6f4', ink: '#5b4448', acc: '#b0596a', script: 'Great Vibes', serif: 'Cormorant Garamond', palette: ['#f3c6cc', '#d9808f', '#f6efe6', '#94ad8c'],
      env: { c: '#f1d3d3', close: 'seal', seal: '#c9a45c' } },
    { id: 'lavender', cat: ['flowers', 'nature'], name: { uk: 'Прованс', en: 'Provence' }, desc: { uk: 'Лаванда, тиша і літо на півдні Франції.', en: 'Lavender, calm and a southern French summer.' },
      orn: 'lavender', bg: '#f8f6f9', paper: '#f8f6f9', ink: '#4b4560', acc: '#6c5aa0', script: 'Great Vibes', serif: 'Cormorant Garamond', palette: ['#a493d1', '#6c5aa0', '#9aab8a', '#efe9f3'],
      env: { c: '#cfc6dc', close: 'string', seal: '#6c5aa0' } },
    { id: 'sakura', cat: ['flowers', 'minimal'], name: { uk: 'Сакура', en: 'Sakura' }, desc: { uk: 'Гілка вишні у квітах, багато повітря.', en: 'A blossoming cherry branch and lots of air.' },
      orn: 'sakura', bg: '#fffaf8', paper: '#fffaf8', ink: '#4e3d3d', acc: '#c45d76', script: 'Marck Script', serif: 'Cormorant Garamond', palette: ['#f7c6d0', '#eea3b5', '#5b3b32', '#fffaf8'],
      env: { c: '#f6dde2', close: 'seal', seal: '#b7475f' } },
    { id: 'wildflowers', cat: ['flowers', 'ukr', 'nature'], name: { uk: 'Польові квіти', en: 'Wildflowers' }, desc: { uk: 'Волошки, ромашки, маки і колоски.', en: 'Cornflowers, daisies, poppies and wheat.' },
      orn: 'wildflowers', bg: '#fbf8ee', paper: '#fbf8ee', ink: '#3d4a3a', acc: '#3f5bc4', script: 'Marck Script', serif: 'Cormorant Garamond', palette: ['#4f6ad1', '#f0c43a', '#c8261d', '#8ea374'],
      env: { c: '#efe6cf', close: 'string', seal: '#3f5bc4' } },
    { id: 'kalyna', cat: ['ukr', 'flowers'], name: { uk: 'Калина', en: 'Kalyna' }, desc: { uk: 'Червона калина і зелене листя, по-українськи тепло.', en: 'Red viburnum and green leaves, warmly Ukrainian.' },
      orn: 'kalyna', bg: '#fffdf9', paper: '#fffdf9', ink: '#3b2b2b', acc: '#b3121b', script: 'Marck Script', serif: 'Cormorant Garamond', palette: ['#c4161c', '#5f8a4e', '#fffdf9', '#6b4a32'],
      env: { c: '#f4efe6', close: 'seal', seal: '#a8121a' } },
    { id: 'vyshyvanka', cat: ['ukr', 'classic'], name: { uk: 'Вишиванка', en: 'Vyshyvanka' }, desc: { uk: 'Червоно-чорна вишивка хрестиком на льоні.', en: 'Red and black cross-stitch on linen.' },
      orn: 'vyshyvanka', bg: '#f8f4ec', paper: '#f8f4ec', ink: '#1d1a1a', acc: '#b3121b', script: 'Marck Script', serif: 'Cormorant Garamond', palette: ['#b3121b', '#1d1a1a', '#f8f4ec', '#d9cdb8'],
      env: { c: '#eee6d6', close: 'string', seal: '#b3121b' } },
    { id: 'petrykivka', cat: ['ukr'], name: { uk: 'Петриківка', en: 'Petrykivka' }, desc: { uk: 'Петриківський розпис: соковиті квіти й кучерики.', en: 'Petrykivka folk painting: bold flowers and curls.' },
      orn: 'petrykivka', bg: '#fbf4e6', paper: '#fbf4e6', ink: '#3b2516', acc: '#c8231e', script: 'Marck Script', serif: 'Cormorant Garamond', palette: ['#c8231e', '#f09a1a', '#3f7a3a', '#f7d046'],
      env: { c: '#f2e3c7', close: 'seal', seal: '#c8231e' } },
    { id: 'sunflowers', cat: ['ukr', 'flowers'], name: { uk: 'Соняшники', en: 'Sunflowers' }, desc: { uk: 'Соняшники і блакитне небо, світло і радість.', en: 'Sunflowers and blue sky, light and joy.' },
      orn: 'sunflowers', bg: 'linear-gradient(#dcebf5, #f8f3e3 55%)', paper: '#f8f3e3', ink: '#2f3b4f', acc: '#2d5a9a', script: 'Marck Script', serif: 'Cormorant Garamond', palette: ['#f6c437', '#2d5a9a', '#5c8a3a', '#f8f3e3'],
      env: { c: '#bcd3e8', close: 'seal', seal: '#e3a51c' } },
    { id: 'poppies', cat: ['ukr', 'flowers'], name: { uk: 'Маки', en: 'Poppies' }, desc: { uk: 'Червоні маки й золоті колоски.', en: 'Red poppies and golden wheat.' },
      orn: 'poppies', bg: '#fbf6ec', paper: '#fbf6ec', ink: '#3a2a22', acc: '#b51f18', script: 'Great Vibes', serif: 'Cormorant Garamond', palette: ['#c8261d', '#d4a64a', '#86a063', '#1d1a14'],
      env: { c: '#efe3cc', close: 'seal', seal: '#9e1b14' } },
    { id: 'carpathians', cat: ['ukr', 'nature'], name: { uk: 'Карпати', en: 'Carpathians' }, desc: { uk: 'Гори в тумані, смереки і свіже повітря.', en: 'Misty mountains, spruce trees and fresh air.' },
      orn: 'carpathians', bg: 'linear-gradient(#e9eef0, #f6f3ec 60%)', paper: '#f3f1ea', ink: '#26382f', acc: '#3c5a4f', script: 'Great Vibes', serif: 'Cormorant Garamond', layout: 'top', palette: ['#3c5a4f', '#9cb2ad', '#c7d3d3', '#f6e7c8'],
      env: { c: '#4d6b5f', close: 'seal', seal: '#c9a45c' } },
    { id: 'wheat-field', cat: ['ukr', 'nature'], name: { uk: 'Пшеничне поле', en: 'Wheat Field' }, desc: { uk: 'Золоті колоски, тепло серпня.', en: 'Golden wheat and the warmth of August.' },
      orn: 'wheatfield', bg: '#f8f1e2', paper: '#f8f1e2', ink: '#4a3a22', acc: '#a97f30', script: 'Great Vibes', serif: 'Cormorant Garamond', layout: 'top', palette: ['#e2b964', '#a97f30', '#f8f1e2', '#6e7f4a'],
      env: { c: '#e8d8b6', close: 'string', seal: '#a97f30' } },
    { id: 'velvet', cat: ['classic', 'evening'], name: { uk: 'Оксамит', en: 'Velvet' }, desc: { uk: 'Бароковий картуш на темно-оливковому оксамиті.', en: 'A baroque cartouche on dark olive velvet.' },
      orn: 'velvet', bg: 'radial-gradient(ellipse at 30% 15%, #5d6d45, #3a4629 55%, #222b17)', paper: '#f3ead7', ink: '#3a3422', acc: '#6e5a2a', script: 'Great Vibes', serif: 'Cormorant Garamond', layout: 'frame', palette: ['#3a4629', '#b8954f', '#f3ead7', '#6e5a2a'],
      env: { c: '#3e4a2c', close: 'bow', rib: '#efe6d2' } },
    { id: 'lace', cat: ['classic', 'minimal'], name: { uk: 'Мереживо', en: 'Lace' }, desc: { uk: 'Біле мереживо, як на весільній сукні.', en: 'White lace, like on a wedding dress.' },
      orn: 'lace', bg: '#e2dfd9', paper: '#f4f3f0', ink: '#55524c', acc: '#7c776d', script: 'Great Vibes', serif: 'Cormorant Garamond', palette: ['#ffffff', '#e9e7e3', '#c9c4ba', '#8d877b'],
      env: { c: '#dcdad6', close: 'bow', rib: '#ffffff' } },
    { id: 'art-deco', cat: ['classic', 'evening'], name: { uk: 'Ар-деко', en: 'Art Deco' }, desc: { uk: 'Чорне з золотом, Гетсбі і шампанське.', en: 'Black and gold, Gatsby and champagne.' },
      orn: 'artdeco', bg: '#121212', paper: '#151515', ink: '#e9dcc0', acc: '#c9a55a', script: 'Great Vibes', serif: 'Playfair Display', dark: true, palette: ['#121212', '#c9a55a', '#e9dcc0', '#6b5a35'],
      env: { c: '#1c1c1c', close: 'seal', seal: '#c9a55a' } },
    { id: 'golden-hour', cat: ['evening', 'nature'], name: { uk: 'Золота година', en: 'Golden Hour' }, desc: { uk: 'Теплий захід сонця, романтично і затишно.', en: 'A warm sunset, romantic and cosy.' },
      orn: 'goldenhour', bg: 'linear-gradient(#2a1d33, #6a3a48 38%, #d98a5c 70%, #f2c48c)', paper: '#2e2028', ink: '#fbe9d6', acc: '#ffd8a0', script: 'Great Vibes', serif: 'Cormorant Garamond', dark: true, layout: 'top', palette: ['#6a3a48', '#d98a5c', '#f2c48c', '#2a1d33'],
      env: { c: '#efe2cf', close: 'seal', seal: '#b8863b' } },
    { id: 'starry-night', cat: ['evening'], name: { uk: 'Зоряна ніч', en: 'Starry Night' }, desc: { uk: 'Темно-синє небо, місяць і зорі.', en: 'Navy sky, moon and stars.' },
      orn: 'stars', bg: 'radial-gradient(ellipse at 70% 10%, #2d3d72, #141c3d 55%, #0b1027)', paper: '#111833', ink: '#e8e6f2', acc: '#f3e3a6', script: 'Great Vibes', serif: 'Cormorant Garamond', dark: true, palette: ['#141c3d', '#2d3d72', '#f3e3a6', '#c0c6dd'],
      env: { c: '#1e2a55', close: 'seal', seal: '#c0c6dd' } },
    { id: 'riviera', cat: ['nature'], name: { uk: 'Рив’єра', en: 'Riviera' }, desc: { uk: 'Море, сонце і настрій 70-х.', en: 'Sea, sun and a 70s mood.' },
      orn: 'riviera', bg: 'linear-gradient(#f6e6c8, #fbf3e3 60%)', paper: '#fbf3e3', ink: '#1f3b5a', acc: '#d0703a', script: 'Lobster', serif: 'Cormorant Garamond', palette: ['#3a8fb8', '#f4b45e', '#fbf3e3', '#d0703a'],
      env: { c: '#e9d8b8', close: 'seal', seal: '#2c6a96' } },
    { id: 'amalfi', cat: ['flowers', 'nature'], name: { uk: 'Амальфі', en: 'Amalfi' }, desc: { uk: 'Лимони і синя майоліка, італійське літо.', en: 'Lemons and blue majolica, an Italian summer.' },
      orn: 'amalfi', bg: '#fdfbf4', paper: '#fdfbf4', ink: '#1f3d6e', acc: '#2b5ea8', script: 'Great Vibes', serif: 'Cormorant Garamond', palette: ['#f2cc35', '#2b5ea8', '#3f6b35', '#fdfbf4'],
      env: { c: '#f6f1e2', close: 'bow', rib: '#2b5ea8' } },
    { id: 'tuscany', cat: ['nature', 'classic'], name: { uk: 'Тоскана', en: 'Tuscany' }, desc: { uk: 'Оливкові гілки, теплий кремовий папір.', en: 'Olive branches on warm cream paper.' },
      orn: 'olive', bg: '#f6f0e3', paper: '#f6f0e3', ink: '#4a4532', acc: '#6e7a4a', script: 'Great Vibes', serif: 'Cormorant Garamond', palette: ['#8d9b6a', '#4f4d30', '#f6f0e3', '#c9a777'],
      env: { c: '#8d9b6a', close: 'string', seal: '#e9dfc8' } },
    { id: 'toile', cat: ['classic'], name: { uk: 'Туаль', en: 'Toile de Jouy' }, desc: { uk: 'Синій французький візерунок і білий картуш.', en: 'Blue French pattern and a white cartouche.' },
      orn: 'toile', bg: '#f4f1e8', paper: '#f7f5ee', ink: '#2c406b', acc: '#3f5f9a', script: 'Great Vibes', serif: 'Cormorant Garamond', layout: 'frame', palette: ['#3f5f9a', '#c9d5e8', '#fbfaf6', '#2c406b'],
      env: { c: '#c9d5e8', close: 'bow', rib: '#ffffff' } },
    { id: 'monogram', cat: ['minimal', 'classic'], name: { uk: 'Монограма', en: 'Monogram' }, desc: { uk: 'Тонкі лінії, ваші ініціали і нічого зайвого.', en: 'Thin lines, your initials, nothing extra.' },
      orn: 'monogram', bg: '#fbfaf7', paper: '#fbfaf7', ink: '#3c3833', acc: '#8a7a62', script: 'Great Vibes', serif: 'Cormorant Garamond', layout: 'mono', palette: ['#fbfaf7', '#d8cfc0', '#8a7a62', '#3c3833'],
      env: { c: '#f1eee8', close: 'emboss' } },
    { id: 'modern', cat: ['minimal'], name: { uk: 'Модерн', en: 'Modern' }, desc: { uk: 'Велика типографіка, чорне на білому.', en: 'Big typography, black on white.' },
      orn: 'modern', bg: '#f5f4f0', paper: '#f5f4f0', ink: '#111111', acc: '#111111', script: 'Playfair Display', serif: 'Playfair Display', layout: 'bold', palette: ['#111111', '#f5f4f0', '#9a9a95', '#d6d3cc'],
      env: { c: '#ffffff', close: 'seal', seal: '#111111' } },
    { id: 'boho', cat: ['nature', 'minimal'], name: { uk: 'Бохо', en: 'Boho' }, desc: { uk: 'Теракота, пампас і сухоцвіти.', en: 'Terracotta, pampas grass and dried flowers.' },
      orn: 'boho', bg: '#f6ece1', paper: '#f6ece1', ink: '#5a3624', acc: '#9c5233', script: 'Great Vibes', serif: 'Cormorant Garamond', layout: 'arch', palette: ['#c97a52', '#e5b59c', '#d9c3a3', '#5a3624'],
      env: { c: '#d9a07f', close: 'string', seal: '#8f4a2c' } },
    { id: 'marble', cat: ['classic', 'minimal'], name: { uk: 'Мармур', en: 'Marble' }, desc: { uk: 'Білий мармур і тонке золото.', en: 'White marble and fine gold.' },
      orn: 'marble', bg: '#f7f6f3', paper: '#f7f6f3', ink: '#3d3a36', acc: '#a8853f', script: 'Great Vibes', serif: 'Cormorant Garamond', palette: ['#f7f6f3', '#c4a15a', '#bdbab3', '#3d3a36'],
      env: { c: '#ebe8e2', close: 'seal', seal: '#c4a15a' } },
    { id: 'winter', cat: ['nature'], name: { uk: 'Зимова казка', en: 'Winter Tale' }, desc: { uk: 'Ялинові гілки, сніжинки і горобина.', en: 'Fir branches, snowflakes and rowan berries.' },
      orn: 'winter', bg: 'linear-gradient(#cfdfe8, #eef3f5 60%)', paper: '#eef3f5', ink: '#223a48', acc: '#2f5a4a', script: 'Great Vibes', serif: 'Cormorant Garamond', palette: ['#2f5a4a', '#cfdfe8', '#b31b2c', '#ffffff'],
      env: { c: '#bed2de', close: 'bow', rib: '#ffffff' } },
    { id: 'autumn', cat: ['nature'], name: { uk: 'Осінь', en: 'Autumn' }, desc: { uk: 'Теракотове листя і золото жовтня.', en: 'Terracotta leaves and October gold.' },
      orn: 'autumn', bg: '#fbf3e6', paper: '#fbf3e6', ink: '#4a2c1c', acc: '#a63d22', script: 'Great Vibes', serif: 'Cormorant Garamond', palette: ['#c4572b', '#e0a63a', '#a63d22', '#6b4a32'],
      env: { c: '#c98a5e', close: 'seal', seal: '#7a2c16' } },
    { id: 'retro', cat: ['minimal'], name: { uk: 'Ретро 70-х', en: 'Retro 70s' }, desc: { uk: 'Веселка, сонце і вінтажні кольори.', en: 'Rainbow, sun and vintage colours.' },
      orn: 'retro', bg: '#f3e6cf', paper: '#f3e6cf', ink: '#5a2a14', acc: '#b4532a', script: 'Lobster', serif: 'Yeseva One', layout: 'top', palette: ['#7a3b1f', '#b4532a', '#e08a3c', '#eab54d'],
      env: { c: '#eab54d', close: 'seal', seal: '#7a3b1f' } },
    { id: 'emerald', cat: ['evening', 'classic'], name: { uk: 'Смарагд', en: 'Emerald' }, desc: { uk: 'Глибокий смарагд і золота арка.', en: 'Deep emerald and a golden arch.' },
      orn: 'emerald', bg: 'radial-gradient(ellipse at 50% 20%, #1f5a48, #0f3a2e 60%, #082820)', paper: '#0f3a2e', ink: '#efe3c4', acc: '#d4b26a', script: 'Great Vibes', serif: 'Cormorant Garamond', dark: true, layout: 'arch', palette: ['#0f3a2e', '#1f5a48', '#d4b26a', '#efe3c4'],
      env: { c: '#14473a', close: 'seal', seal: '#d4b26a' } }
  ];

  // ---------- открытие, эффекты и стиль страницы для каждой темы ----------
  const rg = (a, b) => `radial-gradient(120% 85% at 50% 38%, ${a}, ${b})`;
  const EXTRA = {
    'eucalyptus':  { intro: 'flap', fx: 'leaves', fxc: ['#9fb5a8', '#7a978a', '#b9cabf'], env: { c: '#a9b99a', liner: '#eef0e4', linerbg: '#5d7a6b' }, introbg: rg('#f3f2ea', '#c9d2bf'), count: 'circles', tl: 'path', venue: 'manor' },
    'white-roses': { intro: 'seal', fx: 'petals', fxc: ['#f6efe6', '#efe3d3', '#e9dccb'], sealc: 'gold', env: { c: '#f1ebe0', liner: '#b8a079', linerbg: '#e7dccb' }, introbg: rg('#fbf8f2', '#dcd0bc'), count: 'boxes', tl: 'path', venue: 'chapel' },
    'peony':       { intro: 'bloom', bloom: 'peony', fx: 'petals', fxc: ['#f3c6cc', '#eba8b3', '#f7d9dd'], introbg: rg('#fff6f5', '#efcdd2'), count: 'circles', tl: 'list', venue: 'manor' },
    'lavender':    { intro: 'fold', sealc: '#9a86cc', env: { c: '#cfc6dc', card: '#f7f4f9' }, introbg: rg('#f4f0f8', '#c9bedc'), count: 'line', tl: 'list', venue: 'villa' },
    'sakura':      { intro: 'ink', inkc: '#e58aa0', fx: 'petals', fxc: ['#f7c6d0', '#f2b3c2', '#fbd9e0'], introbg: rg('#fffaf8', '#efd5d8'), count: 'line', tl: 'list', venue: 'chapel' },
    'wildflowers': { intro: 'box', env: { c: '#cdb48c', rib: '#4f6ad1' }, introbg: rg('#fbf8ee', '#d9dfc3'), count: 'boxes', tl: 'cards', venue: 'villa' },
    'kalyna':      { intro: 'seal', sealc: '#d23a36', env: { c: '#f4efe6', liner: '#f2c9c2', linerbg: '#8a1c1c' }, introbg: rg('#fffdf9', '#ead6cc'), count: 'boxes', tl: 'path', venue: 'chalet' },
    'vyshyvanka':  { intro: 'stitch', count: 'boxes', tl: 'cards', venue: 'chalet' },
    'petrykivka':  { intro: 'gatefold', door: 'folk', env: { c: '#fbf0dc', gold: '#c8231e' }, introbg: rg('#fbf4e6', '#e6c49a'), count: 'circles', tl: 'path', venue: 'chalet' },
    'sunflowers':  { intro: 'bloom', bloom: 'sunflower', introbg: 'linear-gradient(#cfe3f3, #f8f3e3 70%)', count: 'boxes', tl: 'cards', venue: 'villa' },
    'poppies':     { intro: 'ink', inkc: '#c8261d', introbg: rg('#fbf6ec', '#e6d6b8'), count: 'line', tl: 'list', venue: 'chapel' },
    'carpathians': { intro: 'sun', land: 'mountains', dawn: 'linear-gradient(#a9c4d8, #f3d9b8 62%, #ffe3bd)', hintDark: true, fx: 'mist', count: 'line', tl: 'path', venue: 'chalet' },
    'wheat-field': { intro: 'ribbon', env: { c: '#e8d8b6', rib: '#d2a95a', card: '#f8f1e2' }, introbg: rg('#f8f1e2', '#d8c191'), count: 'boxes', tl: 'list', venue: 'villa' },
    'velvet':      { intro: 'curtain', env: { c: '#56683a', rib: '#efe6d2' }, hintDark: true, fx: 'gold', count: 'circles', tl: 'path', venue: 'manor' },
    'lace':        { intro: 'ribbon', env: { c: '#dcdad6', rib: '#fbfaf8', card: '#f6f5f2' }, introbg: rg('#efeeea', '#c7c3bb'), count: 'line', tl: 'list', venue: 'chapel' },
    'art-deco':    { intro: 'gatefold', door: 'deco', env: { c: '#1b1b1b', gold: '#c9a55a' }, introbg: rg('#2b2b2b', '#080808'), hintDark: true, fx: 'gold', count: 'boxes', tl: 'cards', venue: 'manor' },
    'golden-hour': { intro: 'sun', land: 'hills', dawn: 'linear-gradient(#3b2a4a, #b8616a 45%, #f2a86c 70%, #f8d39a)', hintDark: true, fx: 'fireflies', count: 'line', tl: 'path', venue: 'villa' },
    'starry-night':{ intro: 'night', hintDark: true, fx: 'stars', count: 'circles', tl: 'path', venue: 'chapel' },
    'riviera':     { intro: 'ticket', introbg: 'linear-gradient(#f6e6c8 0 55%, #3a8fb8 55%, #1d5b85)', count: 'boxes', tl: 'cards', venue: 'villa' },
    'amalfi':      { intro: 'scratch', introbg: rg('#fdfbf4', '#e6dcb8'), count: 'boxes', tl: 'list', venue: 'villa' },
    'tuscany':     { intro: 'flap', env: { c: '#9aa577', liner: '#efe6cf', linerbg: '#5b6440' }, introbg: rg('#f6f0e3', '#d6c9a8'), count: 'line', tl: 'list', venue: 'villa' },
    'toile':       { intro: 'book', env: { c: '#36558f', gold: '#e3d3a4' }, introbg: rg('#f4f1e8', '#c4d0e4'), count: 'circles', tl: 'list', venue: 'chapel' },
    'monogram':    { intro: 'none', count: 'line', tl: 'list', venue: 'manor' },
    'modern':      { intro: 'none', count: 'line', tl: 'cards', venue: 'villa' },
    'boho':        { intro: 'fold', sealc: '#c2734a', env: { c: '#d9a07f', card: '#f8efe4' }, introbg: rg('#f6ece1', '#d9b393'), count: 'circles', tl: 'list', venue: 'villa' },
    'marble':      { intro: 'seal', sealc: 'gold', env: { c: '#f2f0ec', liner: '#c4a15a', linerbg: '#ebe6dd' }, introbg: rg('#faf9f6', '#d6d1c8'), fx: 'gold', count: 'boxes', tl: 'path', venue: 'manor' },
    'winter':      { intro: 'box', env: { c: '#2f5a4a', rib: '#c4232f' }, introbg: 'linear-gradient(#e3edf2, #a9c2d0)', fx: 'snow', count: 'circles', tl: 'list', venue: 'chalet' },
    'autumn':      { intro: 'book', env: { c: '#7a3418', gold: '#e0b25a' }, introbg: rg('#fbf3e6', '#d6ae84'), fx: 'leaves', fxc: ['#c4572b', '#d9822b', '#e0a63a', '#a63d22'], count: 'boxes', tl: 'path', venue: 'chalet' },
    'retro':       { intro: 'scratch', introbg: 'repeating-radial-gradient(circle at 50% 120%, #f3e6cf 0 40px, #eab54d 40px 70px, #e08a3c 70px 100px, #b4532a 100px 130px, #7a3b1f 130px 160px)', count: 'boxes', tl: 'cards', venue: 'villa' },
    'emerald':     { intro: 'gatefold', door: 'arch', env: { c: '#14473a', gold: '#d4b26a' }, introbg: rg('#1f5a48', '#062018'), hintDark: true, fx: 'gold', count: 'circles', tl: 'path', venue: 'manor' }
  };
  THEMES.forEach(t => { const x = EXTRA[t.id] || {}; Object.assign(t, x, { env: Object.assign({}, t.env, x.env || {}) }); });

  let uidN = 0;
  function vars(th) {
    const ns = { 'Great Vibes': 1.1, 'Marck Script': .92, 'Lobster': .82, 'Playfair Display': .8 }[th.script] || 1;
    return `--bg:${th.bg};--paper:${th.paper};--ink:${th.ink};--acc:${th.acc};--script:'${th.script}';--serif:'${th.serif}';--ns:${ns}` + (th.introbg ? `;--introbg:${th.introbg}` : '') + (th.dawn ? `;--dawn:${th.dawn}` : '');
  }
  function renderCover(th, lang) {
    const u = 'u' + (++uidN);
    const L = I18N[lang] || I18N.uk;
    const R = RNG(hash(th.id));
    const svg = `<svg class="cv-orn" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${defs(u, th)}${O[th.orn](R, u, th)}</svg>`;
    const [a, b] = L['inv.names'];
    return `<div class="cover cv-${th.layout || 'center'}${th.dark ? ' cv-dark' : ''}" style="${vars(th)}">${svg}<div class="cv-text">` +
      (th.layout === 'mono' ? `<div class="cv-mono">${L['inv.mono']}</div>` : '') +
      `<div class="cv-pre">${L['inv.pre']}</div><div class="cv-names"><span>${a}</span><em>&amp;</em><span>${b}</span></div><div class="cv-date">${L['inv.date']}</div><div class="cv-city">${L['inv.city']}</div></div></div>`;
  }
  window.THEMES = THEMES;
  window.themeById = id => THEMES.find(x => x.id === id) || THEMES[0];
  window.renderCover = renderCover;
  window.themeVars = vars;
  window.shadeColor = shade;
})();
