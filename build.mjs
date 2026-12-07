// Сборка лендинга Stellas Deutsch: node build.mjs
// Берёт gh/content.json и пишет готовую страницу gh/index.html (статичный HTML, JS только для интерактива).
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
const root = fileURLToPath(new URL('./gh/', import.meta.url));
const C = JSON.parse(readFileSync(root + 'content.json', 'utf8'));
const IMG = 'assets/img/';

// ---------- текст ----------
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
// неразрывный пробел после коротких слов и перед тире-дефисом, чтобы не висели одна-две буквы
const nb = s => s.replace(/(^|[\s(“|])([А-Яа-яЁёA-Za-zÄÖÜäöü]{1,2})\s/g, '$1$2\u00a0').replace(/(^|[\s(“|])([А-Яа-яЁёA-Za-zÄÖÜäöü]{1,2})\s/g, '$1$2\u00a0').replace(/\s-\s/g, '\u00a0- ').replace(/(\d)\s(€|недел|месяц|тем|гайд|сценари|професси|пар|ступен|страниц|интерактив|ситуац)/g, '$1\u00a0$2');
// **жирный**, | перенос строки (только на широких экранах)
const t = s => nb(esc(s)).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/\|/g, '<br class="br-d"> ').replace(/\b([ABC][0-2]-[ABC][0-2])\b/g, '<span class="nw">$1</span>');
const plain = s => String(s).replace(/\*\*/g, '').replace(/\|/g, ' ');

// ---------- иконки (свои, контурные) ----------
const ICONS = {
  cart: '<path d="M3 4h2.2l2.1 10.2a1.6 1.6 0 0 0 1.6 1.3h7.6a1.6 1.6 0 0 0 1.6-1.2L20 8H6.2"/><circle cx="9.5" cy="19.5" r="1.3"/><circle cx="16.5" cy="19.5" r="1.3"/>',
  down: '<path d="M6 9.5l6 6 6-6"/>',
  up: '<path d="M6 14.5l6-6 6 6"/>',
  left: '<path d="M14.5 6l-6 6 6 6"/>',
  right: '<path d="M9.5 6l6 6-6 6"/>',
  check: '<path d="M5.5 12.5l4.2 4.2L18.5 8"/>',
  x: '<path d="M7 7l10 10M17 7L7 17"/>',
  close: '<path d="M6 6l12 12M18 6L6 18"/>',
  menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
  arrow: '<path d="M5 12h13M13 6l6 6-6 6"/>',
  tg: '<path d="M20.5 4.5L3.8 11c-.9.4-.9 1.6.1 1.9l4.1 1.3 1.6 5c.3.8 1.3 1 1.9.4l2.3-2.2 4.2 3.1c.7.5 1.7.1 1.9-.7l2.7-13.3c.2-1-.8-1.8-1.7-1.5z"/><path d="M8 14.2l9-6.4"/>',
  eye: '<path d="M2.5 12s3.5-6.5 9.5-6.5S21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3"/>',
  q: '<path d="M9.2 9.2a2.9 2.9 0 1 1 3.9 2.7c-.7.3-1.1.9-1.1 1.6v.6"/><circle cx="12" cy="17.6" r=".6"/>',
  copy: '<rect x="8.5" y="8.5" width="11" height="11" rx="2"/><path d="M15.5 8.5V6a1.5 1.5 0 0 0-1.5-1.5H6A1.5 1.5 0 0 0 4.5 6v8A1.5 1.5 0 0 0 6 15.5h2.5"/>',
  // иконки блока “Что внутри в цифрах”
  book: '<path d="M12 6.5c-2-1.6-5-2-8-1.5v13c3-.5 6-.1 8 1.5 2-1.6 5-2 8-1.5V5c-3-.5-6-.1-8 1.5z"/><path d="M12 6.5v13"/><path d="M6.5 9h3M6.5 12h3M14.5 9h3M14.5 12h3"/>',
  cursor: '<rect x="3" y="4" width="18" height="12.5" rx="2"/><path d="M12.5 11.5l6 2.2-2.6 1 2.3 2.8-1.4 1.1-2.3-2.8-1.3 2.4z"/><path d="M6.5 8l1.7 1.7L11 7"/>',
  words: '<path d="M4 5.5h10.5a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2H9l-3.5 3v-3H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2z"/><path d="M6 9h6.5M6 11.5h4"/><path d="M18.5 9.5H20a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2h-1v2.5l-3-2.5h-3"/>',
  chat: '<rect x="4.5" y="3.5" width="15" height="11" rx="3"/><circle cx="9.5" cy="9" r="1"/><circle cx="14.5" cy="9" r="1"/><path d="M12 14.5v2.5M8 21c.5-2.3 2-3.5 4-3.5s3.5 1.2 4 3.5"/><path d="M12 1.5v2"/>',
  work: '<rect x="3" y="7.5" width="18" height="12" rx="2"/><path d="M8.5 7.5V6a2 2 0 0 1 2-2h3a2 2 0 0 1 2 2v1.5"/><path d="M3 12.5h18M10.5 12.5v2h3v-2"/>',
  swap: '<path d="M5 6.5l3.5 3.5M8.5 6.5L5 10"/><path d="M4 14.5l2 2 3.5-3.5"/><path d="M12 8.2h8M12 15h8"/><path d="M17.5 5.8l2.5 2.4-2.5 2.4M17.5 12.6l2.5 2.4-2.5 2.4"/>',
  doc: '<path d="M7 3.5h7l4 4V20a.5.5 0 0 1-.5.5h-10A.5.5 0 0 1 7 20z"/><path d="M14 3.5v4h4M9.5 12h6M9.5 15h6"/>'
};
const ic = (n, cls = '') => `<svg class="ic ${cls}" viewBox="0 0 24 24" aria-hidden="true" focusable="false">${ICONS[n]}</svg>`;

// ---------- картинки ----------
const sizes = {};
for (const line of readFileSync(fileURLToPath(new URL('./qa/img-sizes.txt', import.meta.url)), 'utf8').trim().split('\n')) { const [n, w, h] = line.split(' '); sizes[n] = [w, h]; }
// размер webp, которого нет в qa/img-sizes.txt (отзывы, мокапы): читаем заголовок файла
const webpSize = name => {
  try {
    const b = readFileSync(root + IMG + name + '.webp'), k = b.toString('ascii', 12, 16);
    if (k === 'VP8X') return [1 + b.readUIntLE(24, 3), 1 + b.readUIntLE(27, 3)];
    if (k === 'VP8L') { const n = b.readUInt32LE(21); return [1 + (n & 0x3fff), 1 + ((n >> 14) & 0x3fff)]; }
    if (k === 'VP8 ') return [b.readUInt16LE(26) & 0x3fff, b.readUInt16LE(28) & 0x3fff];
  } catch {}
  return [1, 1];
};
const img = (name, alt = '', cls = '', lazy = true, extra = '') => { const [w, h] = sizes[name] || (sizes[name] = webpSize(name)); return `<img class="${cls}" src="${IMG}${name}.webp" width="${w}" height="${h}" alt="${esc(alt)}"${lazy ? ' loading="lazy" decoding="async"' : ' fetchpriority="high"'}${extra}>`; };
const deco = (name, cls) => img(name, '', 'deco ' + cls, true, ' aria-hidden="true"');

const btn = (text, place, cls = '') => `<a class="btn ${cls}" href="${esc(C.links.buy)}" data-buy="${place}" target="_blank" rel="noopener">${t(text)}</a>`;
const title = (s, cls = '') => `<h2 class="stitle ${cls}"><span>${t(s)}</span></h2>`;
// мокапы платформы: целиком, по клику крупно
const mshots = (list, cls = '') => list && list.length ? `<div class="wrap mshots ${cls}">${list.map(s => `<figure class="mshot"><button class="mshot__img" type="button" data-lb="${s.src}" data-cap="${esc(s.cap)}" aria-label="Открыть крупно: ${esc(s.cap)}">${img(s.src, s.cap)}</button><figcaption>${t(s.cap)}</figcaption></figure>`).join('')}</div>` : '';

// ---------- блоки ----------
const H = C.header, HE = C.hero;
const header = `
<div class="inapp" id="inapp" hidden>
  <p>${t(C.inappBanner.text)}</p>
  <div class="inapp__btns"><button class="inapp__btn" type="button" data-copy>${ic('copy')}<span>${esc(C.inappBanner.copy)}</span></button><a class="inapp__btn" id="inapp-chrome" href="#">${esc(C.inappBanner.chrome)}</a></div>
  <button class="inapp__close" type="button" aria-label="Закрыть">${ic('close')}</button>
</div>
<header class="hdr" id="top">
  <div class="wrap hdr__in">
    <a class="logo" href="#top" aria-label="Stellas Deutsch, наверх"><span>${H.logo[0]}</span><span class="logo__box">${H.logo[1]}</span></a>
    <nav class="nav" id="nav" aria-label="Разделы">${H.menu.map(m => `<a href="${m.href}">${esc(m.text)}</a>`).join('')}</nav>
    <div class="hdr__right">
      <a class="cart" href="${esc(C.links.buy)}" data-buy="header-cart" target="_blank" rel="noopener" aria-label="Купить доступ">${ic('cart')}</a>
      <a class="pill" href="#price" title="${esc(H.pillHint)}">${esc(H.pill)}<span class="pill__q" aria-hidden="true">?</span></a>
      <button class="burger" type="button" aria-label="Меню" aria-expanded="false" aria-controls="nav">${ic('menu')}</button>
    </div>
  </div>
</header>`;

const hero = `
<section class="hero" aria-labelledby="hero-title">
  <picture class="hero__bg"><source media="(max-width: 767px)" srcset="${IMG}bg-hero-m.webp"><img src="${IMG}bg-hero.webp" width="1920" height="1080" alt="" fetchpriority="high"></picture>
  ${deco('deco-vase', 'hero__vase')}${deco('deco-feather', 'hero__feather')}${deco('deco-feathers', 'hero__feathers')}
  <div class="wrap hero__in">
    <div class="hero__text">
      <h1 id="hero-title" class="hero__title">${t(HE.title)} <span class="badge">${esc(HE.badge)}</span></h1>
      <p class="hero__sub"><span class="dots" aria-hidden="true"><i></i><i></i><i></i></span>${t(HE.text)}</p>
      ${btn(HE.button, 'hero', 'hero__btn')}
      <p class="hero__trust">${t(HE.trust)}</p>
    </div>
    <div class="hero__media">
      <p class="script hero__script" lang="de">${esc(HE.script)}<small lang="ru">${esc(HE.scriptTr)}</small><svg class="swoosh" viewBox="0 0 60 50" aria-hidden="true"><path d="M58 4C40 2 18 10 8 40M8 40l-2-10M8 40l9-6"/></svg></p>
      <button class="hmock" type="button" data-lb="${HE.mockup.src}" data-cap="${esc(HE.mockup.alt)}" aria-label="Открыть крупно: ${esc(HE.mockup.alt)}">${img(HE.mockup.src, HE.mockup.alt, '', false)}</button>
    </div>
  </div>
  <div class="hero__curve" aria-hidden="true"></div>
  <a class="chev" href="#words" aria-label="Листать дальше">${ic('down')}</a>
</section>`;

const W = C.words;
const words = `
<section class="words" id="words">
  ${title(W.title)}
  <ul class="wrap words__list">${W.items.map((w, i) => `<li class="word word--${i}"><span class="word__de" lang="de">${esc(w.de)}</span><span class="word__ru">${esc(w.ru)}</span></li>`).join('')}</ul>
</section>`;

const card = (c, kind) => `<article class="fcard fcard--${kind}"><span class="fcard__mark" aria-hidden="true">${ic(kind === 'good' ? 'check' : 'x')}</span><h3>${t(c.title)}</h3><p>${t(c.text)}</p>${c.link ? `<a class="fcard__link" href="${c.link.href}">${esc(c.link.text)}${ic('arrow')}</a>` : ''}</article>`;
const P = C.pains, S = C.solution;
const compare = `
<section class="cmp" aria-label="Как обычно учат и чем отличается Stellas">
  ${deco('deco-feathers', 'cmp__feathers')}${deco('deco-petals', 'cmp__petals')}${deco('deco-sprig', 'cmp__sprig')}
  <div class="cmp__box">
    <div class="cmp__half cmp__half--bad">
      <h2 class="cmp__title">${t(P.title)}</h2>
      <p class="cmp__sub cmp__sub--bad">${t(P.subtitle)}</p>
      <div class="cmp__grid">
        <div class="cmp__person">${img(P.person.src, P.person.alt, 'cmp__img')}<p class="script cmp__script" lang="de">${esc(P.script)}<small lang="ru">${esc(P.scriptTr)}</small></p></div>
        <div class="cmp__cards">${P.cards.map(c => card(c, 'bad')).join('')}</div>
      </div>
    </div>
    <div class="cmp__half cmp__half--good">
      <h2 class="cmp__title">${t(S.title)}</h2>
      <p class="cmp__sub cmp__sub--good">${t(S.subtitle)}</p>
      <div class="cmp__grid">
        <div class="cmp__cards">${S.cards.map(c => card(c, 'good')).join('')}</div>
        <div class="cmp__person">${img(S.person.src, S.person.alt, 'cmp__img')}<p class="script cmp__script">${esc(S.script)}</p></div>
      </div>
    </div>
  </div>
</section>`;

const I = C.inside;
const inside = `
<section class="inside" id="${I.id}">
  ${deco('deco-feather', 'inside__f1')}${deco('deco-feather', 'inside__f2')}
  ${title(I.title)}
  <div class="wrap pgrid">${I.cards.map(c => `
    <article class="pcard">
      <button class="pcard__img" type="button" data-lb="${c.src}" data-cap="${esc(c.caption)}" aria-label="Открыть снимок: ${esc(c.title)}">${img(c.src, c.caption)}</button>
      <span class="pcard__badge">${esc(c.badge)}</span>
      <h3 class="pcard__title">${t(c.title)}</h3>
      <p class="pcard__meta">${esc(c.metaLabel)} <b>${esc(c.meta)}</b></p>
      <p class="pcard__num">${t(c.num)}</p>
      <p class="pcard__sub">${t(c.numSub)}</p>
      <button class="btn btn--sm" type="button" data-lb="${c.src}" data-cap="${esc(c.caption)}">${ic('eye')}${esc(I.button)}</button>
    </article>`).join('')}
  </div>
  ${I.shots ? `<h3 class="mshots__title">${t(I.shotsTitle)}</h3>${mshots(I.shots, 'mshots--4')}` : ''}
</section>`;

const R = C.route;
const route = `
<section class="route" id="${R.id}">
  <div class="route__bg" aria-hidden="true"></div>
  ${deco('deco-palm', 'route__palm route__palm--l')}${deco('deco-palm', 'route__palm route__palm--r')}
  ${title(R.title, 'stitle--plain')}
  <div class="wrap route__in">
    <div class="route__circle">${img(R.photo.src, R.photo.alt, 'route__photo')}${deco('deco-feather', 'route__f1')}${deco('deco-feather', 'route__f2')}</div>
    ${R.items.map((it, i) => `
    <div class="ritem ritem--${i}">
      <span class="ritem__dot" aria-hidden="true"></span>
      <h3><span class="ritem__num">${esc(it.num)}</span> ${esc(it.title)}</h3>
      <p>${t(it.text)}</p>
      <button class="ritem__more" type="button" data-lb="${it.shot}" data-cap="${esc(it.title)}: ${esc(plain(it.text))}">${esc(R.more)} →</button>
    </div>`).join('')}
  </div>
  <p class="wrap route__note">${t(R.note)}</p>
  ${mshots(R.shots, 'mshots--2')}
  <div class="route__cta">${btn(R.button, 'route')}<a class="bubble" href="${esc(C.links.buy)}" data-buy="route-bubble" target="_blank" rel="noopener"><b>${esc(R.bubble[0])}</b><span>${t(R.bubble[1])}</span></a><svg class="route__arrow" viewBox="0 0 90 40" aria-hidden="true"><path d="M2 8c30-10 62-6 84 22M86 30l-2-11M86 30l-11-1"/></svg></div>
</section>`;

const N = C.numbers;
const numbers = `
<section class="nums">
  ${deco('deco-sprig', 'nums__sprig nums__sprig--l')}${deco('deco-sprig', 'nums__sprig nums__sprig--r')}
  ${title(N.title)}
  <ul class="wrap nums__grid">${N.items.map((n, i) => `<li class="num num--${i}"><span class="num__circle">${ic(n.icon, 'num__ic')}</span><p><b>${t(n.big)}</b><span>${t(n.small)}</span></p></li>`).join('')}</ul>
  <span class="nums__chev" aria-hidden="true">${ic('down')}${ic('down')}</span>
</section>`;

const WH = C.who, EX = WH.exams;
const who = `
<section class="who" id="${WH.id}">
  ${title(WH.title, 'stitle--plain')}
  <div class="wrap who__grid">
    ${WH.cards.map((c, i) => `<article class="gcard gcard--${i}"><span class="gcard__photo">${img(c.photo, c.alt)}</span><span class="gcard__tag">0${i + 1}</span><h3>${t(c.title)}</h3><p>${t(c.text)}</p></article>`).join('')}
    <div class="exams" id="${EX.id}">
      ${deco('deco-gerberas', 'exams__flowers')}${deco('deco-petals', 'exams__petals')}
      <div class="exams__fan" aria-hidden="true">${EX.cards.map((n, i) => `<div class="cert cert--${i}"><span class="cert__top">Prüfung · A1-C2</span><span class="cert__name" lang="de">${esc(n)}</span><span class="cert__lines"><i></i><i></i><i></i></span></div>`).join('')}</div>
      <p class="exams__cap">${t(EX.caption)}<svg class="exams__arrow" viewBox="0 0 150 50" aria-hidden="true"><path d="M148 8C120 44 60 52 4 40M4 40l10-8M4 40l11 6"/></svg></p>
    </div>
  </div>
  ${EX.shot ? mshots([EX.shot], 'mshots--1') : ''}
</section>`;

const RV = C.reviews;
const bubbles = list => `<div class="rchat">${list.map(x => `<p class="rchat__b">${esc(x)}</p>`).join('')}</div>`;
const reviews = `
<section class="reviews" id="${RV.id}" aria-labelledby="rv-title">
  ${deco('deco-rose', 'quotes__rose quotes__rose--l')}${deco('deco-rose', 'quotes__rose quotes__rose--r')}
  <h2 class="stitle stitle--plain" id="rv-title"><span>${t(RV.title)}</span></h2>
  <p class="wrap rvw__sub">${t(RV.subtitle)}</p>
  <ul class="wrap rvws">${RV.items.map((r, i) => `<li class="rvw${r.chat ? ' rvw--chat' : ''}"${i >= RV.visible ? ' hidden' : ''}>${r.img ? `<button class="rvw__img" type="button" data-lb="${r.img}" data-cap="${esc(r.alt)}" aria-label="Открыть крупно: ${esc(r.alt)}">${img(r.img, r.alt)}</button>` : bubbles(r.chat)}</li>`).join('')}</ul>
  ${RV.items.length > RV.visible ? `<div class="rvw__more"><button class="btn btn--sm rvw__btn" type="button" data-rv-more>${esc(RV.more)}</button></div>` : ''}
</section>`;

const PR = C.price, PC = PR.card, L = C.levers;
const price = `
<section class="price" id="${PR.id}">
  ${deco('deco-feather', 'price__f')}
  ${title(PR.title)}
  <div class="wrap price__in">
    <article class="pcard pcard--big">
      <button class="pcard__img" type="button" data-lb="${PC.src}" data-cap="${esc(PC.title)}" aria-label="Открыть снимок: ${esc(PC.title)}">${img(PC.src, 'Главная страница B1-C1 в Notion')}</button>
      <span class="pcard__badge">${esc(PC.badge)}</span>
      <h3 class="pcard__title">${t(PC.title)}</h3>
      <p class="pcard__meta">${esc(PC.metaLabel)} <b>${esc(PC.meta)}</b></p>
      <p class="pcard__num pcard__num--price">${t(PC.price)}</p>
      <p class="pcard__sub">${t(PC.priceSub)}</p>
      <p class="deadline" id="deadline" hidden></p>
      ${btn(PC.button, 'price')}
    </article>
    <div class="price__side">
      <div class="incl">
        <h3>${t(PR.includesTitle)}</h3>
        <ul>${PR.includes.map(x => `<li><span class="incl__mark" aria-hidden="true">${ic('check')}</span><span>${t(x)}</span></li>`).join('')}</ul>
      </div>
      ${L.payhints.enabled ? `<div class="pay" data-lever="payhints">
        <h3>${t(PR.payTitle)}</h3>
        <div class="acc">${PR.pay.map(p => `<details class="acc__item" data-pay="${p.id}"><summary>${esc(p.title)}${ic('down', 'acc__ic')}</summary><div class="acc__body"><p>${t(p.text)}</p></div></details>`).join('')}</div>
      </div>` : ''}
    </div>
  </div>
</section>`;

const F = C.faq;
const faq = `
<section class="faq" id="${F.id}">
  ${deco('deco-feather', 'faq__f')}
  ${title(F.title, 'stitle--plain')}
  <div class="wrap faq__in">
    <div class="acc acc--faq">${F.items.filter(f => !f.lever || L[f.lever].enabled).map(f => `<details class="acc__item"><summary>${t(f.q)}${ic('down', 'acc__ic')}</summary><div class="acc__body"><p>${t(f.a)}</p></div></details>`).join('')}</div>
    <div class="ask">
      <h3>${t(F.contact.title)}</h3>
      <p>${t(F.contact.text)}</p>
      <a class="btn btn--tg" href="${esc(C.links.telegram)}" data-tg="faq" target="_blank" rel="noopener">${ic('tg')}${esc(F.contact.button)}</a>
    </div>
  </div>
</section>`;

const FI = C.final;
const final = `
<section class="final">
  ${deco('deco-gerberas', 'final__flowers')}${deco('deco-rose', 'final__rose')}${deco('deco-petals', 'final__petals')}
  <h2 class="final__title">${t(FI.title)}</h2>
  <p class="script final__script">${esc(FI.script)}</p>
  ${btn(FI.button, 'final')}
</section>`;
const footer = `<footer class="foot"><div class="wrap foot__in"><span>${esc(FI.footer)}</span><a href="${esc(C.links.telegram)}" data-tg="footer" target="_blank" rel="noopener">${ic('tg')}Telegram</a></div></footer>
<dialog class="lb" id="lb" aria-label="Снимок платформы"><button class="lb__close" type="button" aria-label="Закрыть">${ic('close')}</button><img class="lb__img" alt=""><p class="lb__cap"></p></dialog>`;

const fontFace = (fam, file, weight, range) => `@font-face{font-family:'${fam}';font-style:normal;font-weight:${weight};font-display:swap;src:url(assets/fonts/${file}.woff2) format('woff2');unicode-range:${range}}`;
const CYR = 'U+0301,U+0400-045F,U+0490-0491,U+04B0-04B1,U+2116', LATX = 'U+0100-02BA,U+02BD-02C5,U+02C7-02CC,U+02CE-02D7,U+02DD-02FF,U+0304,U+0308,U+0329,U+1D00-1DBF,U+1E00-1E9F,U+1EF2-1EFF,U+2020,U+20A0-20AB,U+20AD-20C4,U+2113,U+2C60-2C7F,U+A720-A7FF', LAT = 'U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD';
const fonts = [
  fontFace('Forum', 'forum-cyrillic', 400, CYR), fontFace('Forum', 'forum-latin-ext', 400, LATX), fontFace('Forum', 'forum-latin', 400, LAT),
  fontFace('Inter', 'inter-cyrillic', '400 800', CYR), fontFace('Inter', 'inter-latin-ext', '400 800', LATX), fontFace('Inter', 'inter-latin', '400 800', LAT),
  fontFace('Marck Script', 'MarckScript-400-cyrillic', 400, CYR), fontFace('Marck Script', 'MarckScript-400-latin', 400, LAT)
].join('\n');

const cfg = { links: C.links, levers: C.levers, inapp: C.inappBanner };
const html = `<!doctype html>
<html lang="ru">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(C.meta.title)}</title>
<meta name="description" content="${esc(C.meta.description)}">
<meta property="og:title" content="${esc(C.meta.title)}">
<meta property="og:description" content="${esc(C.meta.description)}">
<meta property="og:image" content="${IMG}shot-a0-main.webp">
<meta name="theme-color" content="#ffffff">
<link rel="icon" href="assets/favicon.svg" type="image/svg+xml">
<link rel="preload" href="assets/fonts/forum-cyrillic.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="assets/fonts/inter-cyrillic.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="${IMG}bg-hero-m.webp" as="image" media="(max-width: 767px)">
<link rel="preload" href="${IMG}bg-hero.webp" as="image" media="(min-width: 768px)">
<style>${fonts}</style>
<link rel="stylesheet" href="assets/style.css">
<script>window.LANDING = ${JSON.stringify(cfg).replace(/</g, '\\u003c')};</script>
<script src="assets/app.js" defer></script>
</head>
<body>
<a class="skip" href="#main">К содержанию</a>
${header}
<main id="main">
${hero}
${words}
${compare}
${inside}
${route}
${numbers}
${who}
${reviews}
${price}
${faq}
${final}
</main>
${footer}
</body>
</html>
`;
writeFileSync(root + 'index.html', html);
const bad = html.match(/[\u2014\u00ab\u00bb]/g);
console.log('built gh/index.html', (html.length / 1024).toFixed(1) + ' KB', bad ? 'ОШИБКА: найдены знаки ' + bad.join('') : 'без длинного тире и ёлочек');
