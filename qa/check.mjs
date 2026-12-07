// QA лендинга: node qa/check.mjs [baseUrl]
// 390/834/1440: scrollWidth = ширине, все картинки загрузились, нет ошибок консоли, кнопки покупки ведут на Stellas,
// Telegram только t.me/stellasdeutsch, нет DerDieDas, нет длинного тире и ёлочек, цены только 30 €. Полностраничные скриншоты в qa/shots/.
import { chromium } from '/Users/shyngysnarseyit/Downloads/alterna/pdf-guides/node_modules/playwright/index.mjs';
import { mkdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
const base = process.argv[2] || 'http://localhost:4720/';
const out = fileURLToPath(new URL('./shots/', import.meta.url)); mkdirSync(out, { recursive: true });
const BUY = 'https://app.lava.top/801303618';
const b = await chromium.launch({ channel: 'chrome', args: ['--mute-audio'] });
const results = [];
for (const w of [390, 834, 1440]) {
  const ctx = await b.newContext({ viewport: { width: w, height: w < 800 ? 844 : 900 }, deviceScaleFactor: 1 });
  const p = await ctx.newPage();
  const errors = [];
  p.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  p.on('pageerror', e => errors.push(e.message));
  p.on('requestfailed', r => errors.push('failed: ' + r.url()));
  await p.goto(base + '?utm_source=qa&utm_campaign=check', { waitUntil: 'networkidle' });
  await p.evaluate(() => document.querySelectorAll('img[loading=lazy]').forEach(i => { i.loading = 'eager'; }));
  await p.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 500) { scrollTo(0, y); await new Promise(r => setTimeout(r, 90)); } scrollTo(0, 0); });
  await p.evaluate(() => document.querySelectorAll('.rv').forEach(e => e.classList.add('is-in')));
  await p.waitForLoadState('networkidle'); await p.waitForTimeout(900);
  const r = await p.evaluate(BUY => {
    const imgs = [...document.images].filter(i => !i.classList.contains('lb__img'));
    const broken = imgs.filter(i => !(i.complete && i.naturalWidth > 0)).map(i => i.getAttribute('src'));
    const buy = [...document.querySelectorAll('a[data-buy]')];
    const buyBad = buy.filter(a => !a.href.startsWith(BUY) || !a.href.includes('utm_source=qa')).map(a => a.href);
    const ext = [...document.querySelectorAll('a[href^="http"]')].map(a => a.href).filter(h => !h.startsWith(BUY) && !h.startsWith('https://t.me/stellasdeutsch'));
    const html = document.documentElement.outerHTML;
    const text = document.body.innerText;
    const wide = [...document.querySelectorAll('body *')].filter(e => { const q = e.getBoundingClientRect(); return q.width && q.right > document.documentElement.clientWidth + 1 && !e.closest('.deco') && !e.matches('.hero__curve, .route__bg') && !e.classList.contains('deco') && getComputedStyle(e).position !== 'fixed'; }).slice(0, 6).map(e => e.className || e.tagName);
    const money = (text.match(/.{0,15}(\$|USD|₸|₽|руб\.|в месяц|\/ ?мес).{0,15}/gi) || []).concat((text.match(/\d+[\s ]*€/g) || []).filter(x => !/^30[\s ]*€$/.test(x)));
    return { scrollWidth: document.documentElement.scrollWidth, imgs: imgs.length, broken, buyLinks: buy.length, buyBad, ext, dashes: (html.match(/[\u2014\u00ab\u00bb]/g) || []).length, derdiedas: /derdiedas/i.test(html), money, wide, h: document.body.scrollHeight };
  }, BUY);
  await p.evaluate(() => Promise.all([...document.images].filter(i => i.src && !i.classList.contains('lb__img')).map(i => i.decode().catch(() => {}))));
  await p.screenshot({ path: out + `full_${w}.png`, fullPage: true });
  writeFileSync(out + `sections_${w}.json`, JSON.stringify(await p.evaluate(() => Object.fromEntries([...document.querySelectorAll('main > section')].map(s => [s.className.split(' ')[0], Math.round(s.getBoundingClientRect().top + scrollY)])))));
  await p.screenshot({ path: out + `first_${w}.png` });
  const ok = r.scrollWidth === w && !r.broken.length && !errors.length && r.buyLinks > 0 && !r.buyBad.length && !r.ext.length && !r.dashes && !r.derdiedas && !r.money.length;
  results.push({ w, ok, ...r, errors });
  await ctx.close();
}
await b.close();
for (const r of results) console.log(JSON.stringify(r));
console.log(results.every(r => r.ok) ? 'ALL OK' : 'FAIL');
