// Открытия приглашений. Каждое: html(ctx) — сцена, play(root, ctx) — анимация после касания.
// Одна и та же разметка используется полноэкранно (invite.html) и мини-превью (галерея, класс .mini).
(function () {
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const A = (el, kf, o) => el.animate(kf, Object.assign({ fill: 'forwards', easing: 'cubic-bezier(.45,.05,.3,1)' }, o));
  const tap = el => new Promise(r => el.addEventListener('click', r, { once: true }));
  const $ = (s, r) => r.querySelector(s);
  const $$ = (s, r) => [...r.querySelectorAll(s)];
  const enc = s => `url('data:image/svg+xml,${encodeURIComponent(s).replace(/'/g, '%27')}')`;

  const linerSvg = c => enc(`<svg xmlns='http://www.w3.org/2000/svg' width='28' height='28'><g fill='none' stroke='${c}' stroke-width='.7' stroke-opacity='.6'><path d='M14 8.5l3 5.5-3 5.5-3-5.5z'/><path d='M0 0h2.4M0 0v2.4M28 28h-2.4M28 28v-2.4M28 0h-2.4M28 0v2.4M0 28h2.4M0 28v-2.4'/></g><circle cx='14' cy='14' r='.9' fill='${c}' fill-opacity='.7'/></svg>`);

  function seal(th, cls = '') {
    const s = th.sealc || 'gold';
    const kind = s === 'gold' ? 'seal-gold' : s === 'silver' ? 'seal-silver' : 'seal-tint';
    return `<button class="seal ${kind} ${cls}" type="button" aria-label="open"${kind === 'seal-tint' ? ` style="--sc:${s}"` : ''}><i class="sp whole"></i><i class="sp half h-l"></i><i class="sp half h-r"></i></button>`;
  }
  async function crackSeal(sl) {
    A(sl, [{ transform: 'translate(-50%,-50%) scale(1)' }, { transform: 'translate(-50%,-50%) scale(.94) rotate(-1.5deg)' }, { transform: 'translate(-50%,-50%) scale(1.02)' }], { duration: 260, fill: 'none', easing: 'ease-out' });
    await wait(230);
    $('.whole', sl).style.visibility = 'hidden';
    $$('.half', sl).forEach(h => { h.style.visibility = 'visible'; });
    A($('.h-l', sl), [{ transform: 'none', opacity: 1 }, { transform: 'translate(-6%,2%) rotate(-5deg)', opacity: 1, offset: .25 }, { transform: 'translate(-34%,150%) rotate(-32deg)', opacity: 0 }], { duration: 1150, easing: 'cubic-bezier(.45,0,.8,.4)' });
    A($('.h-r', sl), [{ transform: 'none', opacity: 1 }, { transform: 'translate(6%,1%) rotate(5deg)', opacity: 1, offset: .25 }, { transform: 'translate(30%,165%) rotate(26deg)', opacity: 0 }], { duration: 1250, easing: 'cubic-bezier(.45,0,.8,.4)' });
  }
  function bowSVG(c, id) {
    const d = shadeColor(c, -22), l = shadeColor(c, 30);
    return `<svg class="bow" viewBox="-62 -40 124 104" aria-hidden="true"><defs>
<linearGradient id="bw${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${l}"/><stop offset=".45" stop-color="${c}"/><stop offset="1" stop-color="${d}"/></linearGradient>
<linearGradient id="bt${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${d}"/><stop offset=".5" stop-color="${c}"/><stop offset="1" stop-color="${l}"/></linearGradient></defs>
<path d="M-4 4C-14 22-22 40-30 58L-20 54L-14 63L-2 8Z" fill="url(#bt${id})"/><path d="M4 4C14 22 22 40 30 58L20 54L14 63L2 8Z" fill="url(#bt${id})"/>
<path d="M0 0C-12-26-52-32-56-8C-59 10-30 14 0 0Z" fill="url(#bw${id})"/><path d="M0 0C12-26 52-32 56-8C59 10 30 14 0 0Z" fill="url(#bw${id})"/>
<path d="M-2-2C-14-20-40-24-46-10" stroke="${d}" stroke-width="2.4" fill="none" opacity=".45"/><path d="M2-2C14-20 40-24 46-10" stroke="${d}" stroke-width="2.4" fill="none" opacity=".45"/>
<path d="M-4 0C-20 4-36 6-48 2" stroke="${l}" stroke-width="1.6" fill="none" opacity=".6"/><path d="M4 0C20 4 36 6 48 2" stroke="${l}" stroke-width="1.6" fill="none" opacity=".6"/>
<rect x="-9" y="-10" width="18" height="20" rx="6" fill="url(#bw${id})" stroke="${d}" stroke-opacity=".4"/></svg>`;
  }
  const names = (ctx, sep = '&amp;') => `${ctx.a}<i>${sep}</i>${ctx.b}`;

  const I = {};

  // ---------- 1. Конверт с сургучной печатью: печать трескается, письмо выезжает ----------
  function envelope(ctx, opt) {
    const th = ctx.th;
    return `<div class="obj env2" style="--envc:${th.env.c};--liner:${linerSvg(th.env.liner || th.acc)};--linerbg:${th.env.linerbg || shadeColor(th.env.c, -30)}">
      <div class="e-in"></div>
      ${opt.letter ? `<div class="e-letter"><div class="l-eye">${ctx.t('inv.pre')}</div><div class="l-names">${names(ctx)}</div><div class="l-rule"></div><div class="l-date">${ctx.date}</div></div>` : ''}
      <div class="e-pocket-w"><div class="e-pocket"></div></div>
      <div class="e-flap"><div class="ff ff-front"><div class="ff-shade"></div>${opt.emboss ? `<span class="e-emb">${ctx.mono}</span>` : ''}</div><div class="ff ff-back"></div></div>
      ${opt.seal ? seal(th, 'e-seal') : ''}
    </div>`;
  }
  async function openEnvelope(root, letter) {
    const obj = $('.env2', root), flap = $('.e-flap', obj), sl = $('.seal', obj);
    await tap(root);
    root.classList.add('opening');
    if (sl) { await crackSeal(sl); await wait(480); }
    A(obj, [{ transform: 'none' }, { transform: 'translateY(16%) scale(.78)' }], { duration: 1500, easing: 'cubic-bezier(.65,0,.35,1)' });
    await wait(300);
    A(flap, [{ transform: 'rotateX(0deg)' }, { transform: 'rotateX(180deg)' }], { duration: 1400, easing: 'cubic-bezier(.55,.06,.32,1)' });
    A($('.ff-shade', flap), [{ opacity: 0 }, { opacity: 1 }], { duration: 700, easing: 'ease-in' });
    setTimeout(() => { flap.style.zIndex = 2; }, 650);
    await wait(1250);
    if (letter) {
      const l = $('.e-letter', obj);
      A(l, [{ transform: 'translateY(0)' }, { transform: 'translateY(-48%)' }], { duration: 1400, easing: 'cubic-bezier(.3,.7,.2,1)' });
      await wait(1600);
      return l;
    }
    return $('.e-in', obj);
  }
  I.seal = { hint: 'seal', html: ctx => envelope(ctx, { letter: true, seal: true }), play: root => openEnvelope(root, true) };
  // ---------- 2. Конверт просто открывается, без письма, камера ныряет внутрь ----------
  I.flap = { hint: 'flap', html: ctx => envelope(ctx, { letter: false, seal: false, emboss: true }), play: root => openEnvelope(root, false) };

  // ---------- 3. Атласная лента с бантом ----------
  I.ribbon = {
    hint: 'ribbon',
    html: ctx => {
      const th = ctx.th;
      return `<div class="obj rb" style="--rib:${th.env.rib};--rib2:${shadeColor(th.env.rib, -20)};--rib3:${shadeColor(th.env.rib, 25)};--cardc:${th.env.card || th.paper}">
        <div class="rb-card"><div class="rb-frame"></div>
          <div class="rb-top"><small>${ctx.t('inv.pre')}</small><b>${names(ctx)}</b></div>
          <div class="rb-bot">${ctx.date}<small>${ctx.t('inv.city')}</small></div>
        </div>
        <div class="rb-band"><i class="l"></i><i class="r"></i></div>
        <div class="rb-bow">${bowSVG(th.env.rib, th.id)}</div>
      </div>`;
    },
    async play(root) {
      const o = $('.rb', root);
      await tap(root); root.classList.add('opening');
      A($('.rb-bow', o), [{ transform: 'translate(-50%,-50%) scale(1)' }, { transform: 'translate(-50%,-50%) scale(1.12) rotate(-4deg)', offset: .3 }, { transform: 'translate(-50%,-50%) scale(.2) rotate(40deg)', opacity: 0 }], { duration: 800 });
      await wait(350);
      A($('.rb-band .l', o), [{ transform: 'none' }, { transform: 'translateX(-130%) rotate(-10deg)', opacity: 0 }], { duration: 1200, easing: 'cubic-bezier(.6,0,.4,1)' });
      A($('.rb-band .r', o), [{ transform: 'none' }, { transform: 'translateX(130%) rotate(10deg)', opacity: 0 }], { duration: 1200, easing: 'cubic-bezier(.6,0,.4,1)' });
      await wait(900);
      A($('.rb-card', o), [{ transform: 'none' }, { transform: 'translateY(-3%) scale(1.04)' }], { duration: 900 });
      await wait(700);
      return $('.rb-card', o);
    }
  };

  // ---------- 4. Створки (gatefold) ----------
  function doorArt(th) {
    const g = th.door || 'deco';
    if (g === 'folk') return `<svg class="gf-art" viewBox="0 0 200 300" preserveAspectRatio="none"><rect x="8" y="8" width="184" height="284" fill="none" stroke="#c8231e" stroke-width="2"/><rect x="14" y="14" width="172" height="272" fill="none" stroke="#3f7a3a" stroke-width=".8"/></svg>`;
    if (g === 'arch') return `<svg class="gf-art" viewBox="0 0 200 300" preserveAspectRatio="none"><path d="M24 286V110A76 76 0 0 1 176 110V286Z" fill="none" stroke="#d4b26a" stroke-width="1.4"/><path d="M32 286V112A68 68 0 0 1 168 112V286Z" fill="none" stroke="#d4b26a" stroke-width=".6"/></svg>`;
    return `<svg class="gf-art" viewBox="0 0 200 300" preserveAspectRatio="none"><rect x="10" y="10" width="180" height="280" fill="none" stroke="#c9a55a" stroke-width="1.4"/><rect x="16" y="16" width="168" height="268" fill="none" stroke="#c9a55a" stroke-width=".6"/><path d="M100 16V60M100 240V284M16 150H40M160 150H184" stroke="#c9a55a" stroke-width=".8"/><path d="M60 40L100 16L140 40M60 260L100 284L140 260" fill="none" stroke="#c9a55a" stroke-width=".8"/></svg>`;
  }
  I.gatefold = {
    hint: 'gatefold',
    html: ctx => {
      const th = ctx.th, face = `<div class="gf-face">${doorArt(th)}${th.door === 'folk' ? `<div class="gf-folk">${ctx.folk || ''}</div>` : ''}<span class="gf-emb"><b>${ctx.mono}</b></span></div>`;
      return `<div class="obj gf" style="--doorc:${th.env.c};--gold:${th.env.gold || '#c9a55a'}">
        <div class="gf-in"><small>${ctx.t('inv.pre')}</small><b>${names(ctx)}</b><span>${ctx.date}</span></div>
        <div class="gf-d l">${face}</div><div class="gf-d r">${face}</div>
      </div>`;
    },
    async play(root) {
      const o = $('.gf', root);
      await tap(root); root.classList.add('opening');
      $$('.gf-emb', o).forEach(e => A(e, [{ transform: 'translate(-50%,-50%) scale(1)' }, { transform: 'translate(-50%,-50%) scale(1.15)', opacity: 0 }], { duration: 500 }));
      await wait(300);
      A($('.gf-d.l', o), [{ transform: 'rotateY(0)' }, { transform: 'rotateY(-118deg)' }], { duration: 1700, easing: 'cubic-bezier(.55,.05,.3,1)' });
      A($('.gf-d.r', o), [{ transform: 'rotateY(0)' }, { transform: 'rotateY(118deg)' }], { duration: 1700, easing: 'cubic-bezier(.55,.05,.3,1)' });
      await wait(1500);
      return $('.gf-in', o);
    }
  };

  // ---------- 5. Бархатный занавес ----------
  I.curtain = {
    hint: 'curtain', scene: true,
    html: ctx => `<div class="ct" style="--cc:${ctx.th.env.c}">
      <div class="ct-stage"><div class="ct-light"></div><div class="ct-txt"><small>${ctx.t('inv.pre')}</small><b>${names(ctx)}</b><span>${ctx.date}</span></div></div>
      <div class="ct-c l"></div><div class="ct-c r"></div><div class="ct-val"></div>
    </div>`,
    async play(root) {
      const o = $('.ct', root);
      await tap(root); root.classList.add('opening');
      A($('.ct-c.l', o), [{ transform: 'scaleX(1)' }, { transform: 'scaleX(.14)' }], { duration: 2200, easing: 'cubic-bezier(.6,0,.25,1)' });
      A($('.ct-c.r', o), [{ transform: 'scaleX(1)' }, { transform: 'scaleX(.14)' }], { duration: 2200, easing: 'cubic-bezier(.6,0,.25,1)' });
      A($('.ct-light', o), [{ opacity: .2 }, { opacity: 1 }], { duration: 1800, delay: 400 });
      await wait(1300);
      A($('.ct-val', o), [{ transform: 'none' }, { transform: 'translateY(-110%)' }], { duration: 1200 });
      await wait(1000);
      return $('.ct-txt', o);
    }
  };

  // ---------- 6. Книга ----------
  I.book = {
    hint: 'book',
    html: ctx => {
      const th = ctx.th;
      return `<div class="obj bk" style="--bkc:${th.env.c};--foil:${th.env.gold || '#d8b46a'};--liner:${linerSvg(th.env.gold || '#d8b46a')}">
        <div class="bk-page"><small>${ctx.t('inv.pre')}</small><b>${names(ctx)}</b><div class="l-rule"></div><span>${ctx.date}</span><em>${ctx.t('inv.city')}</em></div>
        <div class="bk-cover"><div class="bk-front"><div class="bk-frame"></div><span class="bk-mono">${ctx.mono}</span><span class="bk-title">${ctx.a} · ${ctx.b}</span><span class="bk-year">2027</span></div><div class="bk-back"></div></div>
      </div>`;
    },
    async play(root) {
      const o = $('.bk', root);
      await tap(root); root.classList.add('opening');
      A(o, [{ transform: 'none' }, { transform: 'translateX(18%) scale(.86)' }], { duration: 1600, easing: 'cubic-bezier(.65,0,.35,1)' });
      A($('.bk-cover', o), [{ transform: 'rotateY(0)' }, { transform: 'rotateY(-172deg)' }], { duration: 1900, easing: 'cubic-bezier(.55,.05,.3,1)', delay: 200 });
      await wait(2100);
      return $('.bk-page', o);
    }
  };

  // ---------- 7. Стереть фольгу ----------
  I.scratch = {
    hint: 'scratch',
    html: ctx => {
      const [d, m, y] = ['14', '06', '2027'];
      return `<div class="obj sc"><div class="sc-card">
        <small>${ctx.t('inv.save')}</small><b>${names(ctx)}</b>
        <div class="sc-row">${[d, m, y].map(v => `<div class="sc-c"><span>${v}</span><i class="foil"></i></div>`).join('')}</div>
        <p class="sc-note">${ctx.t('hint.scratch2')}</p></div></div>`;
    },
    play(root) {
      return new Promise(res => {
        const cells = $$('.sc-c', root);
        let done = 0, started = false;
        const finish = async () => {
          const card = $('.sc-card', root);
          for (let i = 0; i < 26; i++) {
            const s = document.createElement('i'); s.className = 'confetti';
            s.style.cssText = `--x:${(Math.random() - .5) * 260}px;--y:${-80 - Math.random() * 220}px;--r:${Math.random() * 720}deg;background:${['#d8b46a', '#f3e2b3', '#e08a3c', '#fff'][i % 4]}`;
            card.appendChild(s);
          }
          await wait(1500); res(card);
        };
        cells.forEach(c => {
          const cv = document.createElement('canvas'), foil = $('.foil', c);
          const r = c.getBoundingClientRect(), dpr = Math.min(2, devicePixelRatio || 1);
          cv.width = r.width * dpr; cv.height = r.height * dpr;
          const x = cv.getContext('2d', { willReadFrequently: true }); x.scale(dpr, dpr);
          const g = x.createLinearGradient(0, 0, r.width, r.height);
          g.addColorStop(0, '#b8893a'); g.addColorStop(.35, '#f4dc9a'); g.addColorStop(.55, '#c99b48'); g.addColorStop(.8, '#f1d48a'); g.addColorStop(1, '#a87a2e');
          x.fillStyle = g; x.beginPath(); x.arc(r.width / 2, r.height / 2, r.width / 2, 0, 7); x.fill();
          for (let i = 0; i < 260; i++) { x.fillStyle = `rgba(255,255,255,${Math.random() * .25})`; x.fillRect(Math.random() * r.width, Math.random() * r.height, 1, 1); }
          x.globalCompositeOperation = 'destination-out';
          foil.replaceWith(cv);
          let cleared = false, moves = 0;
          const clear = () => { if (cleared) return; cleared = true; cv.style.transition = 'opacity .6s'; cv.style.opacity = 0; c.classList.add('done'); if (++done === cells.length) finish(); };
          const check = () => {
            if (cleared) return;
            const d = x.getImageData(0, 0, cv.width, cv.height).data; let on = 0;
            for (let i = 3; i < d.length; i += 64) if (d[i] > 0) on++;
            if (on / (d.length / 64) < .42) clear();
          };
          const pt = e => { const b = cv.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; };
          const erase = (px, py) => { x.beginPath(); x.arc(px, py, r.width * .16, 0, 7); x.fill(); if (++moves % 6 === 0) check(); };
          const auto = () => { let a = 0; const id = setInterval(() => { a += .55; const rr = (a / 30) * r.width * .5; erase(r.width / 2 + Math.cos(a) * rr, r.height / 2 + Math.sin(a) * rr); if (a > 30 || cleared) { clearInterval(id); clear(); } }, 16); };
          let down = false, dragged = false;
          cv.addEventListener('pointerdown', e => { down = true; dragged = false; try { cv.setPointerCapture(e.pointerId); } catch (_) {} if (!started) { started = true; root.classList.add('opening'); } erase(...pt(e)); });
          cv.addEventListener('pointermove', e => { if (!down) return; dragged = true; erase(...pt(e)); });
          cv.addEventListener('pointerup', () => { down = false; if (!dragged && !cleared) auto(); });
        });
      });
    }
  };

  // ---------- 8. Распускается цветок ----------
  function petals(kind) {
    let s = '';
    if (kind === 'sunflower') {
      for (let L = 0; L < 2; L++) for (let k = 0; k < 18; k++) s += `<i class="pt sun" style="--a:${k * 20 + L * 10}deg;--s:${L ? .86 : 1};--d:${L * 120 + k * 12}ms;--c1:${L ? '#f6c437' : '#e39a1c'};--c2:${L ? '#ffe07a' : '#f5b83a'}"></i>`;
      return s + '<i class="bl-core sun"></i>';
    }
    const rings = [[9, 1, 0, '#f3c6cc', '#fbe3e6'], [8, .8, 20, '#eba8b3', '#f7cdd4'], [7, .62, 8, '#df8e9c', '#f0b3bd'], [6, .44, 30, '#cf7284', '#e79aa8']];
    rings.forEach(([n, sc, off, c1, c2], ri) => { for (let k = 0; k < n; k++) s += `<i class="pt" style="--a:${k * 360 / n + off}deg;--s:${sc};--d:${ri * 160 + k * 25}ms;--c1:${c1};--c2:${c2}"></i>`; });
    return s + '<i class="bl-core"></i>';
  }
  I.bloom = {
    hint: 'bloom',
    html: ctx => `<div class="obj bl"><div class="bl-leaves"><i></i><i></i><i></i></div><div class="bl-f">${petals(ctx.th.bloom)}</div><div class="bl-txt"><b>${names(ctx)}</b><span>${ctx.date}</span></div></div>`,
    async play(root) {
      const o = $('.bl', root);
      await tap(root); root.classList.add('opening');
      o.classList.add('open');
      await wait(2300);
      o.classList.add('fly');
      await wait(900);
      return $('.bl-txt', o);
    }
  };

  // ---------- 9. Звёздная ночь: тап по луне — прыжок сквозь звёзды ----------
  I.night = {
    hint: 'night', scene: true,
    html: ctx => `<div class="nt"><canvas class="nt-cv"></canvas><div class="nt-moon"><i></i></div><div class="nt-txt"><small>${ctx.t('inv.pre')}</small><b>${names(ctx)}</b></div><div class="nt-flash"></div></div>`,
    play(root) {
      const cv = $('.nt-cv', root), x = cv.getContext('2d');
      let W, H, warp = 0, run = true;
      const stars = Array.from({ length: 260 }, () => ({ x: Math.random() * 2 - 1, y: Math.random() * 2 - 1, z: Math.random(), t: Math.random() * 6 }));
      const size = () => { const k = Math.min(2, devicePixelRatio || 1); W = cv.width = cv.clientWidth * k; H = cv.height = cv.clientHeight * k; };
      size(); addEventListener('resize', size);
      const loop = ts => {
        if (!run) return;
        x.fillStyle = warp ? 'rgba(10,14,35,.28)' : '#0b1027'; x.fillRect(0, 0, W, H);
        for (const s of stars) {
          if (warp) { s.z -= .006 + warp * .03; if (s.z <= .02) { s.z = 1; s.x = Math.random() * 2 - 1; s.y = Math.random() * 2 - 1; } }
          const k = .5 / s.z, px = W / 2 + s.x * W * k * .5, py = H / 2 + s.y * H * k * .5;
          const tw = .55 + .45 * Math.sin(ts / 600 + s.t), r = (1 - s.z) * 2.2 + .3;
          if (warp) { const k2 = .5 / (s.z + .03 + warp * .05), qx = W / 2 + s.x * W * k2 * .5, qy = H / 2 + s.y * H * k2 * .5; x.strokeStyle = 'rgba(255,245,220,.9)'; x.lineWidth = r; x.beginPath(); x.moveTo(qx, qy); x.lineTo(px, py); x.stroke(); }
          else { x.fillStyle = `rgba(255,248,225,${tw})`; x.beginPath(); x.arc(px, py, r, 0, 7); x.fill(); }
        }
        requestAnimationFrame(loop);
      };
      requestAnimationFrame(loop);
      return tap(root).then(async () => {
        root.classList.add('opening');
        const t0 = performance.now(); const ramp = () => { warp = Math.min(1, (performance.now() - t0) / 1600); if (warp < 1) requestAnimationFrame(ramp); }; ramp();
        A($('.nt-moon', root), [{ transform: 'translate(-50%,-50%) scale(1)' }, { transform: 'translate(-50%,-50%) scale(1.1)', offset: .4 }, { transform: 'translate(-50%,-50%) scale(9)', opacity: .9 }], { duration: 2200, easing: 'cubic-bezier(.7,0,.3,1)' });
        A($('.nt-txt', root), [{ opacity: 1 }, { opacity: 0, transform: 'translateY(-20px)' }], { duration: 600 });
        await wait(1700);
        A($('.nt-flash', root), [{ opacity: 0 }, { opacity: 1 }], { duration: 600 });
        await wait(500); run = false;
        return null;
      });
    }
  };

  // ---------- 10. Рассвет ----------
  function land(kind) {
    if (kind === 'mountains') return `<svg class="sn-land" viewBox="0 0 390 300" preserveAspectRatio="none"><path d="M0 150L40 110L80 135L130 70L175 120L215 85L260 130L300 60L350 115L390 90V300H0Z" fill="#6f8a8f"/><path d="M0 200L50 160L95 185L150 140L200 180L250 150L300 190L350 150L390 175V300H0Z" fill="#46645f"/><path d="M0 250L30 230L60 245L100 215L140 240L190 220L240 245L290 225L340 245L390 230V300H0Z" fill="#26382f"/></svg>`;
    return `<svg class="sn-land" viewBox="0 0 390 300" preserveAspectRatio="none"><path d="M0 170C70 140 130 160 200 175S330 150 390 165V300H0Z" fill="#6b3b4a"/><path d="M0 220C90 195 160 225 240 210S350 205 390 218V300H0Z" fill="#3b1f2a"/></svg>`;
  }
  I.sun = {
    hint: 'sun', scene: true,
    html: ctx => `<div class="sn"><div class="sn-sky night"></div><div class="sn-sky dawn"></div><div class="sn-sun"></div>${land(ctx.th.land)}<div class="sn-txt"><small>${ctx.t('inv.pre')}</small><b>${names(ctx)}</b><span>${ctx.date}</span></div></div>`,
    async play(root) {
      await tap(root); root.classList.add('opening');
      A($('.sn-sun', root), [{ transform: 'translate(-50%,0)' }, { transform: 'translate(-50%,-62cqh)' }], { duration: 2600, easing: 'cubic-bezier(.3,.1,.2,1)' });
      A($('.sn-sky.dawn', root), [{ opacity: 0 }, { opacity: 1 }], { duration: 2400 });
      A($('.sn-land', root), [{ filter: 'brightness(.35)' }, { filter: 'brightness(1)' }], { duration: 2400 });
      A($('.sn-txt', root), [{ opacity: 0, transform: 'translateY(16px)' }, { opacity: 1, transform: 'none' }], { duration: 1200, delay: 1400 });
      await wait(3300);
      return $('.sn-txt', root);
    }
  };

  // ---------- 11. Вышивка вышивается сама ----------
  function rosette() {
    let s = '';
    const N = 12, c = 4.2;
    for (let y = -N; y <= N; y++) for (let x = -N; x <= N; x++) {
      const ax = Math.abs(x), ay = Math.abs(y), d = ax + ay, m = Math.max(ax, ay);
      let col = null;
      if (d <= 1) col = '#1d1a1a';
      else if (d >= 3 && d <= 4 && (x === 0 || y === 0 || ax === ay)) col = '#b3121b';
      else if (d === 6 || (d === 7 && (ax + 1) % 2)) col = '#b3121b';
      else if ((ax === ay || x === 0 || y === 0) && d >= 9 && d <= 12) col = '#1d1a1a';
      else if (d >= 13 && d <= 15 && (ax === ay || x === 0 || y === 0)) col = '#b3121b';
      else if (m === 11 && (ax + ay) % 3 === 0) col = '#b3121b';
      else if (d === 10 && ax % 2 === 0) col = '#b3121b';
      if (!col) continue;
      const px = 120 + x * c, py = 120 + y * c;
      s += `<path d="M${(px - c / 2 + .4).toFixed(1)} ${(py - c / 2 + .4).toFixed(1)}l${(c - .8).toFixed(1)} ${(c - .8).toFixed(1)}M${(px + c / 2 - .4).toFixed(1)} ${(py - c / 2 + .4).toFixed(1)}l${(-(c - .8)).toFixed(1)} ${(c - .8).toFixed(1)}" stroke="${col}" style="--d:${d * 70 + (x + N) * 3}ms"/>`;
    }
    return `<svg class="st-ros" viewBox="66 66 108 108">${s}</svg>`;
  }
  I.stitch = {
    hint: 'stitch', scene: true,
    html: ctx => {
      const inner = `<div class="st-cloth"><div class="st-band t"></div>${rosette()}<div class="st-txt"><b>${names(ctx)}</b><span>${ctx.date}</span></div><div class="st-band b"></div></div>`;
      return `<div class="st"><div class="st-half top">${inner}</div><div class="st-half bot">${inner}</div></div>`;
    },
    async play(root) {
      await tap(root); root.classList.add('opening');
      A($('.st-half.top', root), [{ transform: 'none' }, { transform: 'translateY(-102%)' }], { duration: 1600, easing: 'cubic-bezier(.65,0,.35,1)' });
      A($('.st-half.bot', root), [{ transform: 'none' }, { transform: 'translateY(102%)' }], { duration: 1600, easing: 'cubic-bezier(.65,0,.35,1)' });
      await wait(1300);
      return null;
    }
  };

  // ---------- 12. Чернила: ветка рисуется, имена пишутся от руки ----------
  I.ink = {
    hint: 'ink',
    html: ctx => {
      const c = ctx.th.inkc || ctx.th.acc;
      const bl = [[62, 58], [96, 40], [128, 52], [150, 30], [176, 46], [42, 84]].map(([x, y], i) => `<g transform="translate(${x} ${y})"><g class="ink-fl" style="--d:${1200 + i * 140}ms">${[0, 72, 144, 216, 288].map(a => `<ellipse cx="0" cy="-5" rx="3.6" ry="5.4" transform="rotate(${a})" fill="${c}" fill-opacity=".85"/>`).join('')}<circle r="1.8" fill="#fff8"/></g></g>`).join('');
      return `<div class="obj ink"><div class="ink-paper">
        <svg class="ink-br" viewBox="0 0 240 110"><path class="ink-p" pathLength="1" d="M4 104C40 90 60 70 90 60S150 34 236 12" stroke="#3b2a24" stroke-width="2.2" fill="none" stroke-linecap="round"/><path class="ink-p" pathLength="1" d="M90 60C96 46 110 40 128 52M150 30C160 36 168 42 176 46M60 72C50 78 44 82 42 84" stroke="#3b2a24" stroke-width="1.3" fill="none" stroke-linecap="round"/>${bl}</svg>
        <small>${ctx.t('inv.pre')}</small><b class="ink-names">${names(ctx)}</b><span class="ink-date">${ctx.date}</span></div></div>`;
    },
    async play(root) {
      await tap(root); root.classList.add('opening');
      const p = $('.ink-paper', root);
      A(p, [{ transform: 'none' }, { transform: 'translateY(-4%) rotate(-1.5deg)', offset: .3 }, { transform: 'translateY(-6%) scale(1.04) rotate(0)' }], { duration: 1100 });
      await wait(900);
      return p;
    }
  };

  // ---------- 13. Посадочный талон: оторвать корешок ----------
  I.ticket = {
    hint: 'ticket',
    html: ctx => {
      const L = ctx.t;
      const bars = Array.from({ length: 34 }, (_, i) => `<i style="width:${[.5, 1, 1.6, .5, 1][i % 5]}cqw"></i>`).join('');
      return `<div class="obj tk"><div class="tk-main">
        <div class="tk-head"><span>${L('tk.pass')}</span><b>✦</b></div>
        <div class="tk-route"><div><small>${L('tk.from')}</small><b>KYIV</b></div><svg viewBox="0 0 40 20"><path d="M2 10H34M28 5l6 5-6 5" fill="none" stroke="currentColor" stroke-width="1.4"/></svg><div><small>${L('tk.to')}</small><b>LOVE</b></div></div>
        <div class="tk-names">${names(ctx)}</div>
        <div class="tk-grid"><div><small>${L('tk.date')}</small><b>14.06.27</b></div><div><small>${L('tk.time')}</small><b>15:00</b></div><div><small>${L('tk.gate')}</small><b>${L('tk.gateV')}</b></div><div><small>${L('tk.seat')}</small><b>${L('tk.seatV')}</b></div></div>
      </div><div class="tk-stub"><div class="tk-bar">${bars}</div><small>${L('hint.ticket2')}</small></div></div>`;
    },
    async play(root) {
      const o = $('.tk', root);
      await tap(root); root.classList.add('opening');
      A($('.tk-stub', o), [{ transform: 'none' }, { transform: 'rotate(-4deg) translateY(4%)', offset: .25 }, { transform: 'rotate(14deg) translateY(160%) translateX(20%)', opacity: 0 }], { duration: 1300, easing: 'cubic-bezier(.5,0,.75,.4)' });
      await wait(700);
      A($('.tk-main', o), [{ transform: 'none' }, { transform: 'translateY(10%) scale(1.04)' }], { duration: 900 });
      await wait(800);
      return $('.tk-main', o);
    }
  };

  // ---------- 14. Подарочная коробка ----------
  I.box = {
    hint: 'box',
    html: ctx => {
      const th = ctx.th;
      return `<div class="obj bx" style="--boxc:${th.env.c};--rib:${th.env.rib};--rib2:${shadeColor(th.env.rib, -20)}">
        <div class="bx-glow"></div><div class="bx-sparks"></div>
        <div class="bx-body"><i class="bx-rv"></i><span class="bx-tag">${ctx.mono}</span></div>
        <div class="bx-lid"><i class="bx-rv"></i></div>
        <div class="bx-bow">${bowSVG(th.env.rib, th.id + 'x')}</div>
        <div class="bx-txt"><b>${names(ctx)}</b><span>${ctx.date}</span></div>
      </div>`;
    },
    async play(root) {
      const o = $('.bx', root);
      await tap(root); root.classList.add('opening');
      A($('.bx-bow', o), [{ transform: 'translate(-50%,-55%) scale(1)' }, { transform: 'translate(-50%,-55%) scale(.1) rotate(60deg)', opacity: 0 }], { duration: 600 });
      await wait(350);
      A($('.bx-lid', o), [{ transform: 'none' }, { transform: 'translateY(-60%) rotate(-6deg)', offset: .4 }, { transform: 'translate(-40%,-260%) rotate(-28deg)', opacity: 0 }], { duration: 1400, easing: 'cubic-bezier(.4,0,.3,1)' });
      A($('.bx-glow', o), [{ opacity: 0, transform: 'translateX(-50%) scale(.4)' }, { opacity: 1, transform: 'translateX(-50%) scale(1.3)' }], { duration: 1400, delay: 300 });
      const sp = $('.bx-sparks', o);
      for (let i = 0; i < 22; i++) { const s = document.createElement('i'); s.style.cssText = `--x:${(Math.random() - .5) * 70}cqw;--y:${-30 - Math.random() * 60}cqw;--d:${300 + Math.random() * 500}ms`; sp.appendChild(s); }
      o.classList.add('popped');
      A($('.bx-txt', o), [{ opacity: 0, transform: 'translate(-50%,10%) scale(.8)' }, { opacity: 1, transform: 'translate(-50%,-90%) scale(1)' }], { duration: 1200, delay: 700, easing: 'cubic-bezier(.2,.8,.2,1)' });
      await wait(2200);
      return $('.bx-txt', o);
    }
  };

  // ---------- 15. Письмо, сложенное втрое ----------
  I.fold = {
    hint: 'fold',
    html: ctx => {
      const th = ctx.th;
      const content = `<div class="fd-c"><small>${ctx.t('inv.pre')}</small><b>${names(ctx)}</b><div class="l-rule"></div><span>${ctx.date}</span><p>${ctx.t('inv.text')}</p><em>${ctx.t('inv.city')}</em></div>`;
      const panel = (i, back) => `<div class="fd-p p${i}"><div class="fd-f">${content}</div><div class="fd-b">${back || ''}</div></div>`;
      return `<div class="obj fd" style="--fpaper:${th.env.card || '#f7f1e6'}">${panel(2)}${panel(3)}${panel(1, seal(th, 'fd-seal'))}</div>`;
    },
    async play(root) {
      const o = $('.fd', root);
      await tap(root); root.classList.add('opening');
      const sl = $('.seal', o);
      if (sl) { await crackSeal(sl); await wait(450); }
      A($('.p1', o), [{ transform: 'rotateX(-180deg)' }, { transform: 'rotateX(0deg)' }], { duration: 1200, easing: 'cubic-bezier(.55,.05,.3,1)' });
      await wait(900);
      A($('.p3', o), [{ transform: 'rotateX(180deg)' }, { transform: 'rotateX(0deg)' }], { duration: 1200, easing: 'cubic-bezier(.55,.05,.3,1)' });
      await wait(1500);
      return o;
    }
  };

  // ---------- без интро: просто карточка-визитка для галереи ----------
  I.none = {
    hint: null,
    html: ctx => `<div class="obj nn"><div class="nn-card"><span class="nn-mono">${ctx.mono}</span><div class="l-rule"></div><b>${ctx.a}<i>&amp;</i>${ctx.b}</b><span class="nn-date">${ctx.date}</span></div></div>`,
    play: () => Promise.resolve(null)
  };

  window.INTROS = I;
  window.introHTML = (ctx, mini) => {
    const it = I[ctx.th.intro] || I.seal;
    return `<div class="scene in-${ctx.th.intro}${mini ? ' mini' : ''}${it.scene ? ' is-scene' : ''}" style="${themeVars(ctx.th)}">${it.html(ctx)}</div>`;
  };
  window.introCtx = (th, lang) => {
    const L = k => (I18N[lang] && I18N[lang][k] !== undefined ? I18N[lang][k] : I18N.uk[k]);
    const [a, b] = L('inv.names');
    return { th, t: L, a, b, mono: L('inv.mono'), date: L('inv.date') };
  };
})();
