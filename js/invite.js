// Живое демо-приглашение: invite.html?t=<id темы>&lang=uk|en&embed=1
(function () {
  const q = new URLSearchParams(location.search);
  const th = themeById(q.get('t'));
  const lang = window.LANG = getLang();
  const embed = q.get('embed') === '1';
  const L = k => t(k);
  const ctx = introCtx(th, lang);
  const { a, b } = ctx;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ---- стиль страницы из темы ----
  const dark = !!th.dark;
  const modern = th.layout === 'bold';
  const card = th.card || (dark ? '#f6efe4' : '#fffdf8');
  document.documentElement.lang = lang;
  document.title = `${a} & ${b}`;
  document.body.setAttribute('style', themeVars(th) + `;--pbg:${th.paper};--card:${card};--cardink:${dark ? '#3a2a22' : th.ink};--line:${dark ? 'rgba(255,255,255,.16)' : 'rgba(0,0,0,.1)'};--liner:${shadeColor(th.env.c, -22)}`);
  document.body.className = [dark ? 'dark' : 'light', modern ? 'modern' : '', embed ? 'embed' : '', 'skin-' + (th.cat[0] || 'flowers')].join(' ');
  if (th.intro !== 'none') document.body.classList.add('locked');

  // ---- иконки ----
  const ICONS = {
    glasses: '<g transform="translate(29 13) rotate(-15)"><path d="M-6 0h12l-1.2 23c-.4 5-9.2 5-9.6 0z"/><path d="M-5.6 8h11.2"/><path d="M0 27.5V48M-7 49c4-2 10-2 14 0"/></g><g transform="translate(51 13) rotate(15)"><path d="M-6 0h12l-1.2 23c-.4 5-9.2 5-9.6 0z"/><path d="M-5.6 8h11.2"/><path d="M0 27.5V48M-7 49c4-2 10-2 14 0"/></g><path d="M40 3v5M33 5l2.4 4M47 5l-2.4 4"/>',
    rings: '<circle cx="31" cy="47" r="15"/><circle cx="31" cy="47" r="12.5"/><circle cx="49" cy="47" r="15"/><circle cx="49" cy="47" r="12.5"/><path d="M26 25.5l5-5.5 5 5.5-5 6.5z"/><path d="M26 25.5h10M31 20l-2 5.5 2 6.5 2-6.5z"/><path d="M58 18v5M55.5 20.5h5M18 20v4M16 22h4"/>',
    dinner: '<circle cx="40" cy="44" r="18"/><circle cx="40" cy="44" r="12.5"/><path d="M13 22v10c0 2.5 1.5 4 3.5 4s3.5-1.5 3.5-4V22M16.5 22v10M16.5 36v30"/><path d="M63.5 22c4 3 5 11 1.5 15.5V66M63.5 22v15.5"/>',
    cake: '<path d="M14 66h52"/><rect x="20" y="50" width="40" height="16" rx="1.5"/><rect x="26" y="37" width="28" height="13" rx="1.5"/><rect x="32" y="26" width="16" height="11" rx="1.5"/><path d="M20 55c3.3 3 6.7 3 10 0s6.7-3 10 0 6.7 3 10 0 6.7-3 10 0M26 41.5c2.3 2.5 4.7 2.5 7 0s4.7-2.5 7 0 4.7 2.5 7 0 4.7-2.5 7 0"/><path d="M40 26v-5"/><path d="M40 13c-2.4-2.6-6-1-4.6 1.6.9 1.6 4.6 3.4 4.6 3.4s3.7-1.8 4.6-3.4c1.4-2.6-2.2-4.2-4.6-1.6z"/>',
    moon: '<path d="M47 14a22 22 0 1 0 19 33A18 18 0 1 1 47 14z"/><path d="M22 18l1.4 3.6 3.6 1.4-3.6 1.4L22 28l-1.4-3.6-3.6-1.4 3.6-1.4zM62 60l1 2.6 2.6 1-2.6 1-1 2.6-1-2.6-2.6-1 2.6-1z"/>'
  };
  const icon = k => `<svg viewBox="0 0 80 80" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round">${ICONS[k] || ICONS.rings}</svg>`;

  // ---- разделители по теме ----
  const divs = {
    leaf: '<path d="M4 10H44M76 10h40"/><path d="M60 3c-6 3-8 10 0 14 8-4 6-11 0-14z"/><path d="M44 10c-4-4-9-5-13-3M44 10c-4 4-9 5-13 3M76 10c4-4 9-5 13-3M76 10c4 4 9 5 13 3"/>',
    diamond: '<path d="M4 10H48M72 10h44"/><path d="M60 4l4 6-4 6-4-6z"/><path d="M48 10c-4-4-9-5-13-3M48 10c-4 4-9 5-13 3M72 10c4-4 9-5 13-3M72 10c4 4 9 5 13 3"/>',
    star: '<path d="M4 10H46M74 10h42"/><path d="M60 2l2 6 6 2-6 2-2 6-2-6-6-2 6-2z"/><circle cx="36" cy="10" r="1"/><circle cx="84" cy="10" r="1"/>',
    deco: '<path d="M4 10H40M80 10h36M40 6h40M40 14h40"/><path d="M60 2l8 8-8 8-8-8z"/>',
    folk: '<path d="M4 10H40M80 10h36"/><path d="M60 3l7 7-7 7-7-7zM46 10l4-4 4 4-4 4zM66 10l4-4 4 4-4 4z"/>',
    wave: '<path d="M4 10c8-6 16 6 24 0s16 6 24 0 16 6 24 0 16 6 24 0 16 6 24 0"/>'
  };
  const divKind = ({ 'art-deco': 'deco', 'emerald': 'deco', 'velvet': 'deco', 'marble': 'deco', 'starry-night': 'star', 'golden-hour': 'star', 'vyshyvanka': 'folk', 'petrykivka': 'folk', 'kalyna': 'folk', 'riviera': 'wave', 'amalfi': 'wave', 'modern': 'deco', 'monogram': 'diamond', 'toile': 'diamond', 'lace': 'diamond', 'white-roses': 'diamond' })[th.id] || 'leaf';
  const orn = `<svg class="orn" viewBox="0 0 120 20" fill="none" stroke="currentColor" stroke-width=".9" stroke-linecap="round">${divs[divKind]}</svg>`;

  // ---- рисунки локации ----
  function venueArt(kind) {
    const P = [];
    const win = (x, y, w, h) => { const r = w / 2; P.push(`M${x} ${y + h}V${y + r}A${r} ${r} 0 0 1 ${x + w} ${y + r}V${y + h}Z`, `M${x + r} ${y + 1}V${y + h}M${x} ${y + h * .55}H${x + w}`); };
    P.push('M6 196H354');
    if (kind === 'manor') {
      P.push('M130 196V86H230V196', 'M122 86H238', 'M122 86L180 52L238 86', 'M140 82L180 59L220 82Z', 'M175 72a5 5 0 1 0 10 0a5 5 0 1 0 -10 0', 'M168 52V41H192V52', 'M165 41L180 30L195 41', 'M180 30V23');
      [146, 166, 194, 214].forEach(x => P.push(`M${x - 3} 94V168M${x + 3} 94V168`, `M${x - 6} 94H${x + 6}M${x - 6} 168H${x + 6}`));
      P.push('M171 168V138A9 9 0 0 1 189 138V168', 'M134 168H226', 'M128 176H232', 'M122 184H238', 'M116 192H244');
      P.push('M130 106H40V196', 'M230 106H320V196', 'M40 106L50 92H130', 'M320 106L310 92H230', 'M40 150H130', 'M230 150H320');
      [52, 79, 106].forEach(x => { win(x, 114, 12, 26); win(x, 158, 12, 30); win(348 - x, 114, 12, 26); win(348 - x, 158, 12, 30); });
      P.push('M20 196V186C9 168 11 132 20 104C29 132 31 168 20 186', 'M340 196V186C329 168 331 132 340 104C349 132 351 168 340 186');
    } else if (kind === 'chapel') {
      P.push('M120 196V100L180 60L240 100V196', 'M112 104L180 54L248 104', 'M165 60V30H195V60', 'M160 32L180 14L200 32', 'M180 14V4M175 8H185');
      P.push('M164 196V150A16 16 0 0 1 196 150V196', 'M180 134V196', 'M150 110a30 30 0 0 1 60 0', 'M180 80a12 12 0 1 0 .1 0', 'M180 80V104M168 92H192');
      win(136, 120, 14, 34); win(210, 120, 14, 34);
      P.push('M60 196V150L90 130L120 150', 'M300 196V150L270 130L240 150', 'M80 196V170H100V196M260 196V170H280V196');
      P.push('M30 196c0-30 10-50 18-60 8 10 18 30 18 60', 'M330 196c0-30-10-50-18-60-8 10-18 30-18 60');
    } else if (kind === 'chalet') {
      P.push('M100 196V110H260V196', 'M80 114L180 40L280 114', 'M92 112L180 48L268 112', 'M180 48V196', 'M120 130H160V160H120ZM200 130H240V160H200Z', 'M140 130V160M120 145H160M220 130V160M200 145H240');
      P.push('M160 196V172H200V196', 'M150 86H210V104H150Z', 'M160 86L180 70L200 86');
      P.push('M220 72V44H236V84');
      for (const x of [30, 58, 302, 330]) P.push(`M${x} 196V176M${x - 16} 176L${x} 120L${x + 16} 176ZM${x - 12} 150L${x} 110L${x + 12} 150`);
      P.push('M20 60L60 30L90 52L120 36', 'M240 36L280 24L320 44L350 32');
    } else {
      P.push('M80 196V110H280V196', 'M70 110H290', 'M84 110V96H276V110', 'M120 96L180 70L240 96');
      for (let i = 0; i < 6; i++) { const x = 96 + i * 30; P.push(`M${x} 196V128A9 9 0 0 1 ${x + 18} 128V196`); }
      P.push('M60 196V160H80M280 160H300V196', 'M40 196C40 170 30 150 40 130C50 150 50 170 48 196', 'M320 196C320 170 330 150 320 130C310 150 310 170 312 196');
      P.push('M150 60c0-10 14-14 18-6 6-10 22-4 18 8', 'M250 40q4-4 8 0q4-4 8 0', 'M100 44q3-3 6 0q3-3 6 0');
    }
    return `<svg class="venue ink" viewBox="0 0 360 210" aria-hidden="true">${P.map(d => `<path d="${d}"/>`).join('')}</svg>`;
  }

  // ---- календарь ----
  function calendar() {
    const Y = 2027, M = 6, D = 14;
    const lead = (new Date(Date.UTC(Y, M - 1, 1)).getUTCDay() + 6) % 7, days = new Date(Date.UTC(Y, M, 0)).getUTCDate();
    let h = `<div class="cal-head"><b>${L('inv.month')}</b><span>${Y}</span></div><div class="cal-grid">` + L('inv.wd').map(w => `<div class="wd">${w}</div>`).join('');
    for (let i = 0; i < lead; i++) h += '<div></div>';
    for (let d = 1; d <= days; d++) {
      const dow = (lead + d - 1) % 7;
      h += d === D ? `<div class="d day">${d}<svg class="ink" viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"><path d="M45 9C33 2 12 6 7 24c-4 16 8 32 26 31 18-1 28-16 23-31-3-9-12-15-26-14"/></svg><svg class="heart" viewBox="0 0 16 16" fill="currentColor"><path d="M8 14S1.5 9.6 1.5 5.6C1.5 3.4 3.2 2 5 2c1.3 0 2.4.7 3 1.8C8.6 2.7 9.7 2 11 2c1.8 0 3.5 1.4 3.5 3.6C14.5 9.6 8 14 8 14z"/></svg></div>` : `<div class="d${dow > 4 ? ' we' : ''}">${d}</div>`;
    }
    return h + '</div>';
  }

  // ---- таймлайн ----
  const prog = L('inv.prog5');
  function timeline() {
    if (th.tl === 'cards') return `<div class="tl-cards">${prog.map(([tm, ti, tx, ic], i) => `<div class="tlc rv" style="--d:${i * .08}s"><div class="ic">${icon(ic)}</div><time>${tm}</time><h3>${ti}</h3><p>${tx}</p></div>`).join('')}</div>`;
    if (th.tl === 'list') return `<ol class="tl-list">${prog.map(([tm, ti, tx], i) => `<li class="rv" style="--d:${i * .08}s"><time>${tm}</time><div><h3>${ti}</h3><p>${tx}</p></div></li>`).join('')}</ol>`;
    return `<div class="tl" id="tl"><svg class="tl-svg" aria-hidden="true"><path class="track"/><path class="draw"/></svg>${prog.map(([tm, ti, tx, ic]) => `<div class="tl-item"><div class="ic">${icon(ic)}</div><div class="tx rv"><time>${tm}</time><h3>${ti}</h3><p>${tx}</p></div></div>`).join('')}</div>`;
  }

  // ---- таймер ----
  const countHTML = `<div class="count count-${th.count || 'circles'}" id="count">${['d', 'h', 'm', 's'].map(k => `<div><b data-k="${k}">0</b><small>${L('inv.' + k)}</small></div>`).join('')}</div>`;

  // ---- палитра ----
  const swatches = th.palette.map(c => `<div class="sw"><i style="--c:${c};--c2:${shadeColor(c, -30)};--c3:${shadeColor(c, 30)}"></i></div>`).join('');

  const H = (eye, h) => `<p class="eyebrow rv">${eye}</p><h2 class="h rv" style="--d:.1s">${h}</h2>`;
  const mapUrl = 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(L('inv.addr'));
  const gcal = 'https://calendar.google.com/calendar/render?action=TEMPLATE&text=' + encodeURIComponent(`${a} & ${b}`) + '&dates=20270614T120000Z/20270614T200000Z&location=' + encodeURIComponent(L('inv.addr'));
  const drinks = L('inv.drinkList');

  document.getElementById('inv').innerHTML = `
    <section class="hero">${renderCover(th, lang)}<div class="scroll-cue"><span>${L('inv.scroll')}</span><i></i></div></section>

    <section class="sec">
      <article class="paper letter rv">
        <p class="eyebrow">${L('inv.eye1')}</p>
        <h2 class="h">${L('inv.hello')}</h2>
        <p class="lead">${L('inv.text')}</p>
        <p class="lead">${L('inv.text2')}</p>
        ${orn}
        <div class="sign">${L('inv.love')}<b>${a} &amp; ${b}</b></div>
      </article>
    </section>

    <section class="sec center">
      ${H(L('inv.dateEye'), L('inv.save'))}
      <p class="lead rv">${L('inv.dateLong')}</p>
      <div class="cal rv">${calendar()}</div>
      <p class="eyebrow rv" style="margin-top:54px">${L('inv.left')}</p>
      <div class="rv">${countHTML}</div>
      <p class="rv"><a class="btn" href="${gcal}" target="_blank" rel="noopener"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.3"><rect x="3.5" y="5" width="17" height="15" rx="1.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/></svg>${L('inv.gcal')}</a></p>
    </section>

    <section class="sec center band">
      ${H(L('inv.progEye'), L('inv.progH'))}
      ${timeline()}
    </section>

    <section class="sec center">
      ${H(L('inv.placeEye'), L('inv.place'))}
      ${venueArt(th.venue)}
      <p class="venue-name rv">${L('inv.venue')}</p>
      <p class="venue-addr rv">${L('inv.addr')}</p>
      <p class="rv"><a class="btn" href="${mapUrl}" target="_blank" rel="noopener"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.3"><path d="M12 21s-6.5-6-6.5-11a6.5 6.5 0 0 1 13 0c0 5-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.3"/></svg>${L('inv.map')}</a></p>
    </section>

    <section class="sec center band">
      ${H(L('inv.dressEye'), L('inv.dress'))}
      <p class="lead rv">${L('inv.dressText')}</p>
      <div class="swatches rv">${swatches}</div>
      <p class="rv"><span class="no-white">${L('inv.noWhite')}</span></p>
    </section>

    <section class="sec">
      <div class="paper rsvp rv">
        <div class="center"><p class="eyebrow">${L('inv.rsvpEye')}</p><h2 class="h">${L('inv.rsvpH')}</h2><p class="lead">${L('inv.rsvpText')}</p></div>
        <form id="rsvp" novalidate>
          <div class="f"><label class="t" for="f-name">${L('inv.yourName')}</label><input type="text" id="f-name" name="name" autocomplete="name"></div>
          <fieldset class="f"><legend>${L('inv.attend')}</legend><div class="opts">
            ${['a1', 'a2', 'a3'].map((k, i) => `<label class="opt"><input type="radio" name="attend" value="${k}"${i === 0 ? ' checked' : ''}><span class="mk"></span>${L('inv.' + k)}</label>`).join('')}
          </div></fieldset>
          <fieldset class="f"><legend>${L('inv.drinks')}</legend><div class="opts two">
            ${drinks.map(d => `<label class="opt"><input type="checkbox" name="drinks" value="${d}"><span class="mk"></span>${d}</label>`).join('')}
          </div></fieldset>
          <div class="f"><label class="t" for="f-food">${L('inv.food')}</label><input type="text" id="f-food" name="food" placeholder="${L('inv.foodPh')}"></div>
          <div class="f"><label class="t" for="f-wish">${L('inv.wish')}</label><textarea id="f-wish" name="wish" rows="3" placeholder="${L('inv.wishPh')}"></textarea></div>
          <p class="form-err" id="ferr"></p>
          <button class="submit" type="submit">${L('inv.send')}</button>
        </form>
        <div class="thanks" id="thanks" hidden><h3 class="h">${L('inv.thanks')}</h3><p>${L('inv.demo')}</p></div>
      </div>
    </section>

    <section class="sec center finale">
      <h2 class="h big rv">${L('inv.endH')}</h2>
      <p class="lead rv">${L('inv.endText')}</p>
      <div class="fin-seal rv">${th.sealc && th.sealc !== 'gold' ? `<i class="sp seal-tint-bg" style="--sc:${th.sealc}"></i>` : '<i class="sp"></i>'}</div>
      <p class="sig rv">${a} &amp; ${b} · ${L('inv.date').replace(/ /g, '')}</p>
      ${embed ? '' : `<p class="rv"><a class="btn solid" href="index.html?lang=${lang}&design=${th.id}#order">${L('inv.order')}</a></p>`}
    </section>`;

  // ---- таймер ----
  const target = Date.parse('2027-06-14T15:00:00+03:00');
  const cells = {}; $$('#count b').forEach(el => { cells[el.dataset.k] = el; });
  const pad = n => String(n).padStart(2, '0');
  function tick() {
    let s = Math.max(0, Math.floor((target - Date.now()) / 1000));
    cells.d.textContent = Math.floor(s / 86400); s %= 86400;
    cells.h.textContent = pad(Math.floor(s / 3600)); s %= 3600;
    cells.m.textContent = pad(Math.floor(s / 60)); cells.s.textContent = pad(s % 60);
  }
  tick(); setInterval(tick, 1000);

  // ---- анкета (демо) ----
  $('#rsvp').addEventListener('submit', e => {
    e.preventDefault();
    if (!e.target.name.value.trim()) { $('#ferr').textContent = L('inv.nameErr'); e.target.name.focus(); return; }
    e.target.hidden = true; $('#thanks').hidden = false;
  });

  // ---- рисование линиями ----
  function prepInk(svg) { $$('path,circle,rect', svg).forEach(el => { const n = el.getTotalLength ? el.getTotalLength() : 0; el.style.strokeDasharray = n; el.style.strokeDashoffset = n; el.dataset.len = n; }); }
  function runInk(svg, dur = 2600) {
    const els = $$('path,circle,rect', svg);
    els.forEach((el, i) => { el.style.transition = `stroke-dashoffset ${reduce ? 0 : dur * (.5 + Math.min(1, el.dataset.len / 300) * .5)}ms cubic-bezier(.45,.05,.3,1) ${reduce ? 0 : i * (dur / els.length / 2.2)}ms`; el.style.strokeDashoffset = 0; });
  }
  $$('svg.ink').forEach(prepInk);

  // ---- таймлайн с линией ----
  const tl = $('#tl');
  let tlLen = 0, anchors = [];
  function layoutTl() {
    if (!tl) return;
    const W = tl.clientWidth, Hh = tl.clientHeight, svg = $('.tl-svg', tl), tr = $('.track', svg), dr = $('.draw', svg);
    svg.setAttribute('viewBox', `0 0 ${W} ${Hh}`);
    const items = $$('.tl-item', tl), pts = [[W / 2, 0]];
    items.forEach(el => { const ic = $('.ic', el); pts.push([ic.offsetLeft + ic.offsetWidth / 2, el.offsetTop + el.offsetHeight / 2]); });
    pts.push([W / 2, Hh]);
    let d = `M${pts[0][0]} ${pts[0][1]}`;
    for (let i = 1; i < pts.length; i++) { const [x0, y0] = pts[i - 1], [x1, y1] = pts[i], dy = (y1 - y0) * .62; d += ` C${x0} ${y0 + dy} ${x1} ${y1 - dy} ${x1} ${y1}`; }
    tr.setAttribute('d', d); dr.setAttribute('d', d);
    tlLen = dr.getTotalLength(); dr.style.strokeDasharray = tlLen;
    anchors = items.map((el, i) => pts[i + 1][1] / Hh);
    onScroll();
  }
  function onScroll() {
    if (!tlLen) return;
    const r = tl.getBoundingClientRect(), p = Math.min(1, Math.max(0, (innerHeight * .62 - r.top) / r.height));
    $('.draw', tl).style.strokeDashoffset = tlLen * (1 - p);
    $$('.tl-item', tl).forEach((el, i) => el.classList.toggle('lit', p >= anchors[i] - .02));
  }
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', () => layoutTl());

  // ---- появление блоков ----
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    e.target.classList.add('in');
    if (e.target.matches('svg.ink')) runInk(e.target, 3600);
    $$('svg.ink', e.target).forEach(s => setTimeout(() => runInk(s, 1400), 500));
    io.unobserve(e.target);
  }), { rootMargin: '0px 0px -10% 0px', threshold: .08 });

  function revealSite() {
    document.body.classList.remove('locked');
    scrollTo(0, 0);
    $('#inv').classList.add('enter');
    [...$$('.rv'), ...$$('svg.venue')].forEach(el => io.observe(el));
    layoutTl();
    if (document.fonts) document.fonts.ready.then(layoutTl);
    startFx(th.fx, th.fxc);
  }

  // ---- открытие ----
  const it = INTROS[th.intro] || INTROS.none;
  if (!it.hint || th.intro === 'none') { revealSite(); return; }
  const hint = L('hint.' + it.hint);
  const intro = document.createElement('div');
  intro.className = 'intro' + (th.hintDark ? ' is-dark' : '');
  intro.innerHTML = introHTML(ctx, false) + `<div class="intro-hint"><b>${hint[0]}</b><span>${hint[1]}</span></div>`;
  document.body.appendChild(intro);
  const scene = $('.scene', intro);
  it.play(scene).then(async focus => {
    intro.classList.add('opening');
    revealSite();
    const r = (focus || scene).getBoundingClientRect();
    intro.style.transformOrigin = `${r.left + r.width / 2}px ${r.top + r.height * .35}px`;
    const an = intro.animate([{ opacity: 1, transform: 'scale(1)' }, { opacity: 1, transform: 'scale(1.25)', offset: .35 }, { opacity: 0, transform: 'scale(1.9)' }], { duration: reduce ? 300 : 1300, easing: 'cubic-bezier(.55,0,.35,1)', fill: 'forwards' });
    an.onfinish = () => intro.remove();
  });
  // клик по сцене тоже прячет подсказку
  scene.addEventListener('pointerdown', () => intro.classList.add('opening'), { once: true });
})();
