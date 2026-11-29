// Главная страница: герой, возможности, галерея, отзывы, заказ.
(function () {
  const lang = window.LANG = getLang();
  const C = window.CONFIG;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const mono = t('inv.mono');

  document.documentElement.lang = lang;
  applyI18n();
  document.title = `${C.brand} · ${t('meta.title')}`;
  $('meta[name=description]').content = t('meta.desc');
  $$('[data-brand]').forEach(el => { el.textContent = C.brand; });

  // ---- язык и соцсети ----
  const langHtml = ['uk', 'en'].map(l => `<a href="?lang=${l}" class="${l === lang ? 'on' : ''}">${l === 'uk' ? 'UA' : 'EN'}</a>`).join('<span>/</span>');
  $$('[data-lang-switch]').forEach(el => { el.innerHTML = langHtml; });
  const icTg = '<svg class="ic" viewBox="0 0 24 24"><path d="M21.5 4.2 2.9 11.4c-1 .4-1 1.1-.2 1.4l4.8 1.5 1.8 5.6c.2.6.4.8.9.8.4 0 .6-.2.9-.5l2.3-2.2 4.7 3.5c.9.5 1.5.2 1.7-.8l3.1-14.6c.3-1.3-.5-1.9-1.4-1.4ZM9.1 14l9.3-5.9c.4-.3.8-.1.5.2l-7.6 6.9-.3 3.2L9.1 14Z" fill="currentColor"/></svg>';
  const icIg = '<svg class="ic" viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="5" fill="none" stroke="currentColor" stroke-width="1.8"/><circle cx="12" cy="12" r="4.2" fill="none" stroke="currentColor" stroke-width="1.8"/><circle cx="17.3" cy="6.7" r="1.2" fill="currentColor"/></svg>';
  const tgUrl = `https://t.me/${C.telegram}`, igUrl = `https://instagram.com/${C.instagram}`;
  $$('[data-socials]').forEach(el => { el.innerHTML = `<a href="${tgUrl}" target="_blank" rel="noopener" aria-label="Telegram">${icTg}</a><a href="${igUrl}" target="_blank" rel="noopener" aria-label="Instagram">${icIg}</a>`; });
  $$('[data-socials-big]').forEach(el => { el.innerHTML = `<a class="cbtn" href="${tgUrl}" target="_blank" rel="noopener">${icTg}<span>Telegram<small>@${C.telegram}</small></span></a><a class="cbtn" href="${igUrl}" target="_blank" rel="noopener">${icIg}<span>Instagram<small>@${C.instagram}</small></span></a>`; });

  // ---- мобильное меню ----
  const hdr = $('.hdr');
  $('#burger').addEventListener('click', () => hdr.classList.toggle('menu-open'));
  $$('#mnav a').forEach(a => a.addEventListener('click', () => hdr.classList.remove('menu-open')));
  addEventListener('scroll', () => hdr.classList.toggle('scrolled', scrollY > 10), { passive: true });

  // ---- iframe в телефоне: масштаб под размер экрана ----
  // iframe всегда 390px шириной (как iPhone), высота подгоняется под экран телефона
  function fit(screen) {
    const f = screen.querySelector('iframe'); if (!f || !screen.clientWidth) return;
    const k = screen.clientWidth / 390;
    f.style.transform = `scale(${k})`;
    f.style.height = (screen.clientHeight / k) + 'px';
  }
  const ro = new ResizeObserver(es => es.forEach(e => fit(e.target)));
  function phoneFrame(screen, id) {
    screen.innerHTML = `<iframe src="invite.html?t=${id}&lang=${lang}&embed=1" title="${themeById(id).name[lang]}"></iframe>`;
    fit(screen);
    ro.observe(screen);
  }

  // ---- герой ----
  const featured = ['white-roses', 'velvet', 'vyshyvanka', 'starry-night', 'peony', 'toile', 'riviera', 'art-deco', 'winter', 'golden-hour', 'retro', 'sakura'];
  const thumbs = $('#thumbs');
  thumbs.innerHTML = featured.map(id => { const th = themeById(id); return `<button class="thumb" data-id="${id}"><div class="thumb-img">${renderCover(th, lang)}</div><span>${th.name[lang]}</span></button>`; }).join('');
  function setHero(id) {
    const th = themeById(id);
    phoneFrame($('#heroScreen'), id);
    $('#heroEnv').innerHTML = introHTML(introCtx(th, lang), true);
    $$('.thumb', thumbs).forEach(b => b.classList.toggle('on', b.dataset.id === id));
  }
  thumbs.addEventListener('click', e => { const b = e.target.closest('.thumb'); if (b) setHero(b.dataset.id); });
  $$('.thumbs-wrap .arr').forEach(b => b.addEventListener('click', () => thumbs.scrollBy({ left: b.dataset.dir * 240, behavior: 'smooth' })));
  setHero(featured[0]);

  // ---- возможности ----
  const ic = {
    brush: '<path d="M14 4l6 6-8.5 8.5a3 3 0 0 1-2 .9L5 20l.6-4.5a3 3 0 0 1 .9-2Z"/><path d="M12 6l6 6"/>',
    env: '<rect x="3" y="6" width="18" height="13" rx="1.5"/><path d="M3 7.5l9 6.5 9-6.5"/>',
    list: '<path d="M9 6h11M9 12h11M9 18h11"/><path d="M4 6l1 1 2-2M4 12l1 1 2-2M4 18l1 1 2-2"/>',
    clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
    pin: '<path d="M12 21s-6.5-6-6.5-11a6.5 6.5 0 0 1 13 0c0 5-6.5 11-6.5 11Z"/><circle cx="12" cy="10" r="2.3"/>',
    palette: '<path d="M12 3.5a8.5 8.5 0 1 0 0 17c1.2 0 1.8-.8 1.5-1.8-.4-1.2.3-2.2 1.6-2.2H17a3.5 3.5 0 0 0 3.5-3.5C20.5 7.3 16.7 3.5 12 3.5Z"/><circle cx="8" cy="11" r="1"/><circle cx="11" cy="7.5" r="1"/><circle cx="15.5" cy="8.5" r="1"/>',
    music: '<path d="M9 18V6l11-2v12"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="17.5" cy="16" r="2.5"/>',
    heart: '<path d="M12 20s-7.5-4.6-7.5-10A4.3 4.3 0 0 1 12 7.4 4.3 4.3 0 0 1 19.5 10c0 5.4-7.5 10-7.5 10Z"/>',
    globe: '<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c2.5 2.6 3.5 5.4 3.5 8.5s-1 5.9-3.5 8.5c-2.5-2.6-3.5-5.4-3.5-8.5s1-5.9 3.5-8.5Z"/>',
    print: '<path d="M7 9V3.5h10V9"/><rect x="3.5" y="9" width="17" height="8" rx="1.5"/><path d="M7 14h10v6.5H7Z"/>'
  };
  const feats = [['brush', 'f1'], ['env', 'f2'], ['list', 'f3'], ['clock', 'f4'], ['pin', 'f5'], ['palette', 'f6'], ['music', 'f7'], ['globe', 'f9']];
  $('#feats').innerHTML = feats.map(([i, k]) => `<div class="feat"><svg viewBox="0 0 24 24">${ic[i]}</svg><h3>${t(k + '.t')}</h3><p>${t(k + '.d')}</p></div>`).join('');

  // ---- галерея ----
  const cats = ['all', 'flowers', 'ukr', 'classic', 'minimal', 'evening', 'nature'];
  let cat = 'all', shown = THEMES;
  $('#filters').innerHTML = cats.map(c => `<button data-cat="${c}" class="${c === 'all' ? 'on' : ''}">${t('cat.' + c)}</button>`).join('');
  $('#grid').innerHTML = THEMES.map(th => `
    <article class="dcard${INTROS[th.intro].scene ? ' dscene' : ''}" data-id="${th.id}" tabindex="0" role="button" aria-label="${th.name[lang]}">
      <div class="dstage" style="--stage:${th.introbg || th.bg}">
        <span class="dop">${t('op.' + th.intro)}</span>
        <div class="denv">${introHTML(introCtx(th, lang), true)}</div>
        <div class="phone dphone"><div class="phone-screen">${renderCover(th, lang)}</div></div>
        <span class="dopen">${t('gal.open')}</span>
      </div>
      <h3>${th.name[lang]}</h3>
      <p>${th.desc[lang]}</p>
    </article>`).join('');
  $('#filters').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    cat = b.dataset.cat;
    $$('#filters button').forEach(x => x.classList.toggle('on', x === b));
    shown = THEMES.filter(th => cat === 'all' || th.cat.includes(cat));
    $$('.dcard').forEach(c => { c.hidden = !shown.some(th => th.id === c.dataset.id); });
  });
  const openCard = el => { const i = shown.findIndex(th => th.id === el.dataset.id); if (i >= 0) openModal(i); };
  $('#grid').addEventListener('click', e => { const c = e.target.closest('.dcard'); if (c) openCard(c); });
  $('#grid').addEventListener('keydown', e => { const c = e.target.closest('.dcard'); if (c && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); openCard(c); } });

  // ---- окно просмотра ----
  const modal = $('#modal');
  let mi = 0;
  function showModal() {
    const th = shown[mi];
    phoneFrame($('#modalScreen'), th.id);
    $('#modalName').textContent = th.name[lang];
    $('#modalDesc').textContent = th.desc[lang];
    $('#modalWant').href = wantUrl(th.id);
  }
  function openModal(i) { mi = i; modal.hidden = false; document.body.classList.add('noscroll'); showModal(); }
  function closeModal() { modal.hidden = true; document.body.classList.remove('noscroll'); $('#modalScreen').innerHTML = ''; }
  modal.addEventListener('click', e => {
    if (e.target.closest('[data-close]')) closeModal();
    const s = e.target.closest('[data-step]'); if (s) { mi = (mi + +s.dataset.step + shown.length) % shown.length; showModal(); }
  });
  addEventListener('keydown', e => {
    if (modal.hidden) return;
    if (e.key === 'Escape') closeModal();
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { mi = (mi + (e.key === 'ArrowRight' ? 1 : -1) + shown.length) % shown.length; showModal(); }
  });

  // ---- заказ: Telegram с готовым текстом ----
  function wantUrl(id) {
    const text = id === 'own' ? t('ord.msg.own') : t('ord.msg.design').replace('{d}', themeById(id).name[lang]);
    return `${tgUrl}?text=${encodeURIComponent(text)}`;
  }
  $$('[data-want]').forEach(a => { a.href = wantUrl(a.dataset.want); });
})();
