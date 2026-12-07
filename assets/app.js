// Интерактив лендинга Stellas Deutsch. Разметка готова в index.html, здесь только поведение.
(() => {
  const cfg = window.LANDING || {};
  const L = cfg.levers || {};
  const qs = new URLSearchParams(location.search);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.documentElement.classList.add('js');

  // ---------- события для аналитики (гипотезы A/B и воронка) ----------
  window.dataLayer = window.dataLayer || [];
  const track = (event, data = {}) => {
    const payload = { event, ...data, ab: qs.get('ab') || 'base' };
    window.dataLayer.push(payload);
    if (typeof window.ym === 'function' && window.YM_ID) window.ym(window.YM_ID, 'reachGoal', event, payload);
    if (typeof window.gtag === 'function') window.gtag('event', event, payload);
  };
  track('page_view_landing', { inapp: isInApp() });

  // ---------- UTM: метки из адреса страницы переходят в ссылку оплаты ----------
  const utm = [...qs].filter(([k]) => /^utm_|^(fbclid|gclid|yclid)$/.test(k));
  document.querySelectorAll('a[data-buy]').forEach(a => {
    if (utm.length) { const u = new URL(a.href); utm.forEach(([k, v]) => u.searchParams.set(k, v)); a.href = u.toString(); }
    a.addEventListener('click', () => track('buy_click', { place: a.dataset.buy }));
  });
  document.querySelectorAll('a[data-tg]').forEach(a => a.addEventListener('click', () => track('telegram_click', { place: a.dataset.tg })));

  // ---------- шапка: тень после прокрутки, меню на телефоне ----------
  const hdr = document.querySelector('.hdr');
  const onScroll = () => hdr.classList.toggle('is-stuck', scrollY > 10);
  addEventListener('scroll', onScroll, { passive: true }); onScroll();
  const burger = document.querySelector('.burger'), nav = document.getElementById('nav');
  burger.addEventListener('click', () => { const open = nav.classList.toggle('is-open'); burger.setAttribute('aria-expanded', open); });
  nav.addEventListener('click', e => { if (e.target.closest('a')) { nav.classList.remove('is-open'); burger.setAttribute('aria-expanded', 'false'); } });

  // ---------- встроенный браузер Instagram / Facebook ----------
  function isInApp() { return /Instagram|FBAN|FBAV|FB_IAB/i.test(navigator.userAgent) || qs.get('inapp') === '1'; }
  const bar = document.getElementById('inapp');
  if (L.inapp && L.inapp.enabled && isInApp() && bar && sessionStorage.getItem('inapp-closed') !== '1') {
    bar.hidden = false; track('inapp_banner_shown');
    const clean = location.href.replace(/[?&]inapp=1/, '');
    const chrome = document.getElementById('inapp-chrome');
    chrome.href = /Android/i.test(navigator.userAgent)
      ? 'intent://' + clean.replace(/^https?:\/\//, '') + '#Intent;scheme=https;package=com.android.chrome;end'
      : clean.replace(/^https:/, 'googlechromes:').replace(/^http:/, 'googlechrome:');
    chrome.addEventListener('click', () => track('inapp_open_chrome'));
    bar.querySelector('[data-copy]').addEventListener('click', async e => {
      const b = e.currentTarget;
      try { await navigator.clipboard.writeText(clean); } catch { const i = document.createElement('input'); i.value = clean; document.body.append(i); i.select(); document.execCommand('copy'); i.remove(); }
      b.querySelector('span').textContent = cfg.inapp.copied; track('inapp_copy_link');
    });
    bar.querySelector('.inapp__close').addEventListener('click', () => { bar.hidden = true; sessionStorage.setItem('inapp-closed', '1'); });
  }

  // ---------- подсказки по оплате: своя страна первой (по часовому поясу) ----------
  if (L.payhints && L.payhints.enabled) {
    const tz = (Intl.DateTimeFormat().resolvedOptions().timeZone || '');
    const lang = (navigator.language || '').toLowerCase();
    const RU = /^(Europe\/(Moscow|Kaliningrad|Samara|Volgograd|Kirov|Astrakhan|Saratov|Ulyanovsk)|Asia\/(Yekaterinburg|Omsk|Novosibirsk|Barnaul|Tomsk|Novokuznetsk|Krasnoyarsk|Irkutsk|Chita|Yakutsk|Khandyga|Vladivostok|Ust-Nera|Magadan|Sakhalin|Srednekolymsk|Kamchatka|Anadyr))$/;
    const KZ = /^Asia\/(Almaty|Qostanay|Aqtobe|Aqtau|Atyrau|Oral|Qyzylorda)$/;
    const id = KZ.test(tz) || lang.endsWith('-kz') || lang.startsWith('kk') ? 'kz' : RU.test(tz) ? 'ru' : tz.startsWith('Europe/') ? 'eu' : null;
    const item = id && document.querySelector(`[data-pay="${id}"]`);
    if (item) { item.parentNode.prepend(item); item.open = true; item.classList.add('is-first'); }
    document.querySelectorAll('[data-pay]').forEach(d => d.addEventListener('toggle', () => d.open && track('pay_hint_open', { country: d.dataset.pay })));
  }

  // ---------- личный дедлайн (гипотеза, по умолчанию выключен) ----------
  const dl = L.deadline || {};
  const dlEl = document.getElementById('deadline');
  if (dlEl && (dl.enabled || qs.get('ab') === 'deadline')) {
    let end = +localStorage.getItem('stellas-deadline');
    if (!end) { end = Date.now() + (dl.hours || 48) * 3600e3; localStorage.setItem('stellas-deadline', end); }
    if (end > Date.now()) {
      const d = new Date(end);
      const date = d.toLocaleDateString('ru-RU', { day: 'numeric', month: 'long' }) + ', ' + d.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' });
      dlEl.textContent = dl.text.replace('{date}', date); dlEl.hidden = false; track('deadline_shown');
    }
  }

  // ---------- FAQ ----------
  document.querySelectorAll('.acc--faq details').forEach(d => d.addEventListener('toggle', () => d.open && track('faq_open', { q: d.querySelector('summary').textContent.trim().slice(0, 60) })));

  // ---------- окно со снимком ----------
  const lb = document.getElementById('lb'), lbImg = lb.querySelector('.lb__img'), lbCap = lb.querySelector('.lb__cap');
  document.addEventListener('click', e => {
    const t = e.target.closest('[data-lb]'); if (!t) return;
    lbImg.src = 'assets/img/' + t.dataset.lb + '.webp'; lbImg.alt = t.dataset.cap || ''; lbCap.textContent = t.dataset.cap || '';
    lb.showModal(); track('shot_open', { shot: t.dataset.lb });
  });
  lb.addEventListener('click', e => { if (e.target === lb || e.target.closest('.lb__close')) lb.close(); });

  // ---------- цитаты ----------
  const slides = [...document.querySelectorAll('.qslide')], cnt = document.querySelector('[data-q-i]');
  let qi = 0;
  const show = n => { slides[qi].hidden = true; slides[qi].classList.remove('is-on'); qi = (n + slides.length) % slides.length; slides[qi].hidden = false; slides[qi].classList.add('is-on'); cnt.textContent = qi + 1; };
  document.querySelector('.qnav--prev').addEventListener('click', () => show(qi - 1));
  document.querySelector('.qnav--next').addEventListener('click', () => show(qi + 1));
  let sx = null; const qc = document.querySelector('.qcard');
  qc.addEventListener('touchstart', e => { sx = e.touches[0].clientX; }, { passive: true });
  qc.addEventListener('touchend', e => { if (sx === null) return; const dx = e.changedTouches[0].clientX - sx; if (Math.abs(dx) > 40) show(qi + (dx < 0 ? 1 : -1)); sx = null; });

  // ---------- просмотр блоков и появление ----------
  const seen = new Set();
  const io = new IntersectionObserver(es => es.forEach(en => {
    if (!en.isIntersecting) return;
    en.target.classList.add('is-in');
    const id = en.target.id || en.target.className.split(' ')[0];
    if (en.target.tagName === 'SECTION' && !seen.has(id)) { seen.add(id); track('block_view', { block: id }); }
    io.unobserve(en.target);
  }), { rootMargin: '0px 0px -10% 0px', threshold: .12 });
  document.querySelectorAll('main > section').forEach(s => io.observe(s));
  if (!reduce) {
    document.querySelectorAll('.fcard, .pcard, .num, .gcard, .ritem, .word, .incl, .acc--faq, .ask, .qbox, .exams__fan').forEach(el => { el.classList.add('rv'); io.observe(el); });
  }
})();
