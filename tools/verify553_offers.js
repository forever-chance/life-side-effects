// Проверки сборки 553 «Объявления жилья: картинки и серые подложки» (fixes553*.js, fixes553.css):
// в «Масле» картинка дома в объявлении — во всю ширину карточки, видна только непрозрачная часть рисунка;
// у карточки объявления нет серой подложки и после касания (залипший :hover на iPhone);
// у карточек людей нет серой плитки, «Открыть карточку» — плашка своей строкой под именем.
//   node tools/verify553_offers.js         — с индексом цен 294
//   INF=off node tools/verify553_offers.js — без индекса
//   BASE=1 — index.html без fixes553*: проверки падают.  SHOTS=папка — снимки.
const fs = require('fs'), path = require('path'), cp = require('child_process');
const { chromium, devices } = require('playwright');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
const INDEX0 = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const BASE = process.env.BASE === '1', SHOTS = process.env.SHOTS || '';
const INDEX = BASE ? INDEX0.replace(/<script src="fixes553(-data)?\.js[^"]*"><\/script>/g, '').replace(/<link rel="stylesheet" href="fixes553\.css[^"]*">/g, '') : INDEX0;
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 1500) : '')); };

async function page(browser, { theme = 'day', phone = true, w = 1440, h = 900 } = {}) {
  const opts = phone ? { ...devices['iPhone 13'] } : { viewport: { width: w, height: h }, deviceScaleFactor: 1 };
  const ctx = await browser.newContext(opts);
  await ctx.addInitScript(t => { try { window.localStorage.setItem('life393-theme', t); } catch (e) {} }, theme);
  await ctx.addInitScript(inf => { if (inf === 'off') window.__inf294Off = true; }, process.env.INF || '');
  await ctx.route('**/*', r => {
    const u = new URL(r.request().url());
    if (u.hostname !== 'game.local') return r.abort();
    const rel = decodeURIComponent(u.pathname).replace(/^\/+/, '') || 'index.html';
    if (rel === 'index.html') return r.fulfill({ status: 200, body: INDEX, headers: { 'content-type': 'text/html' } });
    const f = path.join(ROOT, rel);
    if (!f.startsWith(ROOT) || !fs.existsSync(f)) return r.fulfill({ status: 404, body: '' });
    r.fulfill({ status: 200, body: rel === 'offline-game.js' ? '' : fs.readFileSync(f), headers: { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' } });
  });
  const pg = await ctx.newPage(); const errors = [];
  pg.on('pageerror', e => errors.push(String(e.message)));
  await pg.goto('http://game.local/index.html');
  await pg.waitForFunction("typeof start==='function'&&document.querySelector('#country')");
  await pg.evaluate(() => {
    try { localStorage.clear(); } catch (e) {}
    s = null; intro();
    document.getElementById('country').value = 'ru'; document.getElementById('startAge').value = '18';
    Math.random = seeded269(553); start();
    try { if (startupNotice180()) finishStartup180(false); if (tutorialActive180()) endTutorial180('skipped'); } catch (e) {}
    if ($('#modal').open) closeModal();
    s.pending = []; s.clock.running = false;
    for (let i = 1; i < 20000; i++) { clearInterval(i); clearTimeout(i); }
    window.save = function () { return true; };
    s.age = 24; s.cash = c().cost * 4; render();
  });
  return { pg, ctx, errors };
}
// Карточки объявлений: размеры и вычисленные стили.
const OFFERS = () => {
  const m = $('#modal'), out = [];
  for (const b of [...m.querySelectorAll('button.offer27525')].slice(0, 4)) {
    const img = b.querySelector('img.thumb27525'), ph = img && img.parentElement;
    const B = b.getBoundingClientRect(), I = img ? img.getBoundingClientRect() : null, P = ph ? ph.getBoundingClientRect() : null;
    const cs = getComputedStyle(b), name = img && (/([a-z]{2}_\d+)\.webp/.exec(img.getAttribute('src')) || [])[1];
    const r = name && typeof houseCrop553 === 'object' ? houseCrop553[name] : null;
    let cover = null;
    if (r && I && img.naturalWidth) {
      const rh = img.naturalWidth / (r[3] * img.naturalHeight);
      const L = I.left + (r[0] - r[2] / 2) * I.width, R = I.left + (r[0] + r[2] / 2) * I.width, T = I.top + (r[1] - rh / 2) * I.height, Bo = I.top + (r[1] + rh / 2) * I.height;
      cover = { ok: L <= P.left + 1 && R >= P.right - 1 && T <= P.top + 1 && Bo >= P.bottom - 1, L: Math.round(L - P.left), R: Math.round(R - P.right), T: Math.round(T - P.top), B: Math.round(Bo - P.bottom) };
    }
    out.push({ name, wrap: !!ph && ph.classList.contains('ph553'), btnW: Math.round(B.width), phW: P && Math.round(P.width), phH: P && Math.round(P.height), bg: cs.backgroundColor, bgi: cs.backgroundImage, shadow: cs.boxShadow, loaded: !!(img && img.complete && img.naturalWidth), cover });
  }
  return out;
};
const clean = o => o.length > 0 && o.every(x => /rgba\(0, 0, 0, 0\)|transparent/.test(x.bg) && x.bgi === 'none' && x.shadow === 'none');
const full = o => o.length > 0 && o.every(x => x.wrap && Math.abs(x.phW - x.btnW) <= 2 && x.phH >= 120 && x.loaded && x.cover && x.cover.ok);

(async () => {
  try {
    const ord = [...INDEX0.matchAll(/<script src="([^"?]+)/g)].map(m => m[1]);
    const j = ord.indexOf('fixes553.js'), d = ord.indexOf('fixes553-data.js');
    check(BASE || d >= 0 && j === d + 1 && j > ord.indexOf('people543.js') && j < ord.indexOf('fixes27590-data.js'), '0. fixes553*.js — после people543.js, перед fixes27590*.js', ord.slice(j - 2, j + 2));
    const css = [...INDEX0.matchAll(/<link rel="stylesheet" href="([^"?]+)/g)].map(m => m[1]);
    check(BASE || css[css.length - 1] === 'fixes553.css', '0. fixes553.css — последний стиль', css.slice(-3));
    let fresh = true; try { cp.execFileSync('python3', [path.join(ROOT, 'tools/houses553_crop.py'), '--check'], { stdio: 'pipe' }); } catch (e) { fresh = false; }
    check(fresh, '0. fixes553-data.js совпадает с tools/houses553_crop.py');
    const assets = fs.readFileSync(path.join(ROOT, 'offline-assets.json'), 'utf8');
    const off = JSON.parse(assets);
    check(BASE || ['fixes553.js', 'fixes553-data.js', 'fixes553.css'].every(f => off.includes(f)) && JSON.stringify([...off].sort()) === JSON.stringify(off), '0. файлы — в offline-assets.json, по алфавиту');
  } catch (e) { check(false, '0. исключение', String(e)); }

  const browser = await chromium.launch();
  try {
    for (const theme of ['day', 'night']) {
      for (const phone of [true, false]) {
        const tag = (phone ? 'iPhone 390' : '1440') + ', ' + theme;
        const P = await page(browser, { theme, phone });
        for (const op of ['rent', 'buy']) {
          await P.pg.evaluate(op => { op === 'rent' ? rentalMenu() : purchaseMenu(); }, op);
          await P.pg.waitForFunction(() => [...document.querySelectorAll('#modal button.offer27525 img.thumb27525')].slice(0, 4).every(i => i.complete && i.naturalWidth), null, { timeout: 8000 }).catch(() => {});
          await P.pg.waitForTimeout(200);
          const o = await P.pg.evaluate(OFFERS);
          check(full(o), `1. ${op}, ${tag}: картинка во всю ширину карточки, видна только непрозрачная часть`, o);
          check(clean(o), `2. ${op}, ${tag}: у карточки нет подложки`, o.map(x => [x.bg, x.bgi.slice(0, 30), x.shadow]));
          // Касание (на iPhone :hover залипает на карточке) и наведение мышью.
          const el = await P.pg.$('#modal button.offer27525');
          if (el) { await el.scrollIntoViewIfNeeded(); const bx = await el.boundingBox(); await P.pg.mouse.move(bx.x + bx.width / 2, bx.y + 40); await P.pg.mouse.down(); }
          await P.pg.waitForTimeout(100);
          const oh = await P.pg.evaluate(() => { const b = document.querySelector('#modal button.offer27525'); return b ? { hover: b.matches(':hover'), bg: getComputedStyle(b).backgroundColor, bgi: getComputedStyle(b).backgroundImage, shadow: getComputedStyle(b).boxShadow } : null; });
          if (SHOTS && op === 'rent') await P.pg.screenshot({ path: path.join(SHOTS, `offers-${phone ? 390 : 1440}-${theme}.png`) });
          await P.pg.mouse.up().catch(() => {});
          check(oh && oh.hover && /rgba\(0, 0, 0, 0\)|transparent/.test(oh.bg) && oh.bgi === 'none' && oh.shadow === 'none', `3. ${op}, ${tag}: под пальцем (:hover, :active) — без серой подложки`, oh);
          await P.pg.evaluate(() => { if ($('#modal').open) closeModal(); render(); });
        }
        // Карточки людей: «Отношения» (левая панель) и «Люди».
        for (const where of ['left', 'center']) {
          const g = await P.pg.evaluate(where => {
            if (where === 'center') setTab('people'); else setTab('story');
            if (typeof panelSelect === 'function' && typeof mobile270 === 'function' && mobile270()) panelSelect(where); else render();
            const cards = [...document.querySelectorAll('.' + where + ' article.person-card')].slice(0, 4);
            return cards.map(a => {
              a.scrollIntoView(); const h3 = a.querySelector('.contact-name64 h3'), b = a.querySelector('.contact-name64>button'); if (!b) return { nobtn: true };
              const H = h3.getBoundingClientRect(), Bt = b.getBoundingClientRect(), cs = getComputedStyle(a), bs = getComputedStyle(b);
              return { bg: cs.backgroundColor, bgi: cs.backgroundImage, btnBg: bs.backgroundColor, td: bs.textDecorationLine, below: Bt.top >= H.bottom - 1, btnW: Math.round(Bt.width), h3W: Math.round(H.width), name: h3.textContent };
            });
          }, where);
          const ok = g.length > 0 && g.every(x => !x.nobtn && /rgba\(0, 0, 0, 0\)|transparent/.test(x.bg) && x.bgi === 'none');
          check(ok, `4. карточки людей (${where}), ${tag}: без серой плитки`, g);
          const okb = g.length > 0 && g.every(x => !/rgba\(0, 0, 0, 0\)|transparent/.test(x.btnBg) && x.td === 'none' && x.below && x.btnW < 220);
          check(okb, `5. «Открыть карточку» (${where}), ${tag}: плашка без подчёркивания, своей строкой под именем`, g);
          if (SHOTS) { const a = await P.pg.$('.' + where + ' article.person-card'); const bx = a && await a.evaluate(e => { e.scrollIntoView({ block: 'center' }); const r = e.getBoundingClientRect(); return { x: Math.max(0, r.x), y: Math.max(0, r.y), width: r.width, height: Math.min(r.height, innerHeight - Math.max(0, r.y)) }; }); if (bx && bx.width > 0 && bx.height > 0) await P.pg.screenshot({ clip: bx, path: path.join(SHOTS, `people-${where}-${phone ? 390 : 1440}-${theme}.png`) }).catch(e => console.log('     снимок: ' + e.message)); }
        }
        check(!P.errors.length, `6. ${tag}: без ошибок страницы`, P.errors.join(' | '));
        await P.ctx.close();
      }
    }
  } catch (e) { check(false, 'исключение', String(e.stack || e)); }
  await browser.close();
  console.log(`\n${pass} ok, ${fail} FAIL`);
  process.exit(fail ? 1 : 0);
})();
