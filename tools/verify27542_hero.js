// Проверки сборки 275.42 (fixes27542.js): характер героя в профиле — свёрнутый раздел «Характер и предпочтения».
// Без сервера:  node tools/verify27542_hero.js   (BASE=1 — index.html без fixes27542.js: проверки на раздел падают).
// SHOTS=папка — снимки профиля (360×740, deviceScaleFactor 2, свёрнуто и развёрнуто; широкий экран) с префиксом SHOTS_PREFIX.
// • раздел есть под чипами и цитатой, перед «Отношения»; по умолчанию свёрнут;
// • внутри — строки dt/dd (как «Образование», «Профессия»): все черты героя с текстом traitCard2772, ценности и 4 предпочтения;
//   текст предпочтений тот же, что отдаёт prefsHTML2772; нет <ul>/<li> и жирных «подпись:»;
// • «Только подписи» — тот же раздел, у черт строка offCard;
// • раскрытие помнит браузер (localStorage), в сохранение не пишется; перерисовка его держит;
// • на 360 px нет горизонтальной прокрутки, раздел не шире колонки.
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml' };
const INDEX = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const BASE = process.env.BASE === '1', SHOTS = process.env.SHOTS || '', PREFIX = process.env.SHOTS_PREFIX || (BASE ? 'before' : 'after');
let pass = 0, fail = 0;
const check = (label, ok, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)) : '')); };

async function page(browser, { viewport, seed = 27542 }) {
  const ctx = await browser.newContext({ viewport, deviceScaleFactor: 2 });
  await ctx.addInitScript(inf => { if (inf === 'off') window.__inf294Off = true; }, process.env.INF || ''); /* 294: INF=off — без индекса цен и вклада */
  await ctx.addInitScript(seed => { let a = seed >>> 0; Math.random = function () { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }, seed);
  await ctx.route('**/*', r => {
    const u = new URL(r.request().url());
    if (u.hostname !== 'game.local') return r.abort();
    const rel = decodeURIComponent(u.pathname).replace(/^\/+/, '') || 'index.html';
    const f = path.join(ROOT, rel);
    if (!f.startsWith(ROOT) || !fs.existsSync(f)) return r.fulfill({ status: 404, body: '' });
    const body = rel === 'offline-game.js' ? '' : rel === 'index.html' && BASE ? INDEX.replace(/<script src="fixes27542\.js[^"]*"><\/script>/g, '') : fs.readFileSync(f);
    r.fulfill({ status: 200, body, headers: { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' } });
  });
  const pg = await ctx.newPage();
  const errors = [];
  pg.on('pageerror', e => errors.push(String(e.message)));
  await pg.goto('http://game.local/index.html');
  await pg.waitForFunction("typeof start==='function'&&document.querySelector('#country')");
  await pg.evaluate(() => { for (const [k, v] of [['startAge', '30'], ['country', 'ru']]) { const e = document.getElementById(k); if (!e) continue; e.value = v; e.dispatchEvent(new Event('change', { bubbles: true })); } [...document.querySelectorAll('button')].find(b => /Родиться/.test(b.textContent)).click(); });
  await pg.waitForFunction("typeof s!=='undefined'&&s&&s.clock");
  await pg.evaluate(() => {
    try { if (typeof startupNotice180 === 'function' && startupNotice180()) finishStartup180(false); if (typeof tutorialActive180 === 'function' && tutorialActive180()) endTutorial180('skipped'); } catch (e) { }
    if ($('#modal').open) closeModal();
    s.pending = []; s.clock.running = false;
    try { localStorage.clear(); } catch (e) { }
    s.age = 30; window.save = function () { }; if (typeof flushSave264 === 'function') window.flushSave264 = function () { };
    s.ui05.panel = 'left'; render();
  });
  return { pg, ctx, errors };
}
const shot = async (pg, tag) => {
  if (!SHOTS) return;
  fs.mkdirSync(SHOTS, { recursive: true });
  await pg.evaluate(() => { const t = document.querySelector('.traits27542') || document.querySelector('.character43'); if (t) t.scrollIntoView({ block: 'center' }); });
  await pg.waitForTimeout(250);
  await pg.screenshot({ path: path.join(SHOTS, PREFIX + '-' + tag + '.png') });
};

(async () => {
  const browser = await chromium.launch();
  for (const [name, viewport] of [['phone360', { width: 360, height: 740 }], ['wide', { width: 1280, height: 900 }]]) {
    const { pg, ctx, errors } = await page(browser, { viewport });
    const info = await pg.evaluate(() => {
      const left = document.querySelector('[data-panel="left"]'), box = left.querySelector('details.traits27542-box');
      const html = left.innerHTML, q = html.indexOf('class="character43"'), b = html.indexOf('traits27542'), rel = html.indexOf('<h3 class="section-title">Отношения');
      const rows = box ? [...box.querySelectorAll('dl.biography > div')].map(d => [d.querySelector('dt')?.textContent, d.querySelector('dd')?.textContent]) : [];
      const labels = characterLabels43(s), ids = s.character43.ids;
      const prefs = prefsHTML2772(s), pm = [...prefs.matchAll(/<p><b>([\s\S]*?)<\/b>: ([\s\S]*?)<\/p>/g)].map(m => [m[1], m[2]]);
      const unesc = t => { const e = document.createElement('div'); e.innerHTML = t; return e.textContent; };
      const root = document.querySelector('.traits27542');
      return {
        has: !!box, open: box ? box.open : null, summary: box?.querySelector('summary')?.textContent, rows, labels, ids,
        traitTexts: ids.map(id => traitCard2772[id]), vals: valuesText2772(s), prefs: pm.map(([a, b]) => [unesc(a), unesc(b)]),
        order: q >= 0 && b > q && rel > b, markers: root ? root.querySelectorAll('ul,li,b,p').length : -1,
        vis: box ? [...box.querySelectorAll('dt,dd')].some(e => e.offsetParent !== null && e.getBoundingClientRect().height > 0) : null,
        sumH: Math.round(box?.querySelector('summary')?.getBoundingClientRect().height || 0),
        sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth, lsw: left.scrollWidth, lcw: left.clientWidth,
        boxW: Math.round(root?.getBoundingClientRect().width || 0), leftW: Math.round(left.getBoundingClientRect().width),
        dtStyle: box ? getComputedStyle(box.querySelector('dt')).fontSize + '/' + getComputedStyle(box.querySelector('dt')).color : '', bioStyle: getComputedStyle(document.querySelector('dl.biography dt')).fontSize + '/' + getComputedStyle(document.querySelector('dl.biography dt')).color,
      };
    });
    check(name + ': раздел «Характер и предпочтения» есть, <details>', info.has && info.summary === 'Характер и предпочтения', info.summary);
    if (!BASE) {
      check(name + ': свёрнут по умолчанию', info.open === false, info.open);
      check(name + ': раздел под цитатой и перед «Отношения»', info.order);
      check(name + ': нет списка с маркерами и жирных «подпись:» (ul/li/b/p)', info.markers === 0, info.markers);
      info.ids.forEach((id, i) => {
        const r = info.rows[i];
        check(name + ': черта «' + info.labels[i] + '» — строка «подпись → текст traitCard2772»', !!r && r[0] === info.labels[i] && r[1] === info.traitTexts[i] && !!info.traitTexts[i], r);
      });
      const n = info.ids.length;
      check(name + ': ценности — строка «Ценности» (' + info.vals + ')', info.rows[n] && info.rows[n][0] === 'Ценности' && info.rows[n][1].toLowerCase() === info.vals.toLowerCase(), info.rows[n]);
      check(name + ': предпочтения (' + info.prefs.length + ') — те же строки, что prefsHTML2772, первая буква заглавная', info.prefs.length === 4 && info.prefs.every(([a, b], i) => { const r = info.rows[n + 1 + i]; return r && r[0] === a && r[1].toLowerCase() === b.toLowerCase() && r[1][0] === r[1][0].toUpperCase(); }), info.rows);
      check(name + ': всего строк = черты + ценности + 4 предпочтения', info.rows.length === n + 1 + 4, info.rows.length);
      check(name + ': подпись и значение — тот же стиль, что у «Образование»/«Профессия»', info.dtStyle === info.bioStyle, [info.dtStyle, info.bioStyle]);
      check(name + ': заголовок раздела нажимается (высота ≥ 20 px, как у «Родители»)', info.sumH >= 20, info.sumH);
      check(name + ': нет горизонтальной прокрутки (страница и колонка)', info.sw <= info.cw && info.lsw <= info.lcw, info);
      check(name + ': раздел не шире колонки', info.boxW <= info.leftW, [info.boxW, info.leftW]);
      await shot(pg, name + '-closed');
      // Раскрыть: видны строки; запоминается в браузере, не в сохранении; перерисовка держит.
      const op = await pg.evaluate(async () => {
        const d = document.querySelector('details.traits27542-box'); d.open = true;
        await new Promise(r => setTimeout(r, 60));
        const ls = localStorage.getItem('life27542-open');
        render();
        const d2 = document.querySelector('details.traits27542-box');
        const rowsVisible = [...d2.querySelectorAll('dd')].every(e => e.getBoundingClientRect().height > 0);
        const inSave = JSON.stringify(s).includes('27542');
        return { ls, again: d2.open, rowsVisible, inSave, w: [document.documentElement.scrollWidth, document.documentElement.clientWidth] };
      });
      check(name + ': раскрытие запомнено в браузере (localStorage) и держится после перерисовки', op.ls === '1' && op.again === true, op);
      check(name + ': раскрыт — строки видны, прокрутки нет, в сохранение не пишется', op.rowsVisible && op.w[0] <= op.w[1] && !op.inSave, op);
      await shot(pg, name + '-open');
      const cl = await pg.evaluate(async () => { document.querySelector('details.traits27542-box').open = false; await new Promise(r => setTimeout(r, 60)); render(); return [localStorage.getItem('life27542-open'), document.querySelector('details.traits27542-box').open]; });
      check(name + ': свернули — помнится свёрнутым', cl[0] === '0' && cl[1] === false, cl);
      // «Только подписи»: тот же раздел, у черт offCard.
      const off = await pg.evaluate(() => {
        s.traits2772 = s.traits2772 || {}; const was = s.traits2772.on; s.traits2772.on = false; render();
        const box = document.querySelector('details.traits27542-box');
        const rows = box ? [...box.querySelectorAll('dl.biography > div')].map(d => [d.querySelector('dt').textContent, d.querySelector('dd').textContent]) : [];
        const out = { has: !!box, traits: rows.slice(0, s.character43.ids.length), off: traitLines2772.offCard, n: s.character43.ids.length };
        s.traits2772.on = was === undefined ? true : was; render(); return out;
      });
      check(name + ': «Только подписи» — раздел есть, у каждой черты строка offCard', off.has && off.traits.length === off.n && off.traits.every(r => r[1] === off.off), off);
    }
    check(name + ': ошибок на странице нет', errors.length === 0, errors);
    await ctx.close();
  }
  // Показ по возрасту героя (данные те же): до 6 лет — только черты; 6–15 — черты, «Животные», «Климат»; с 16 — ценности; с 18 (275.44) — всё.
  if (!BASE) for (const [age, want] of [[0, []], [5, []], [6, ['Животные', 'Климат']], [10, ['Животные', 'Климат']], [15, ['Животные', 'Климат']], [16, ['Ценности', 'Животные', 'Климат']] /* 275.44: «Хочется» и «Дети» — с 18 */, [18, ['Ценности', 'Животные', 'Хочется', 'Дети', 'Климат']]]) {
    const { pg, ctx, errors } = await page(browser, { viewport: { width: 360, height: 740 } });
    const r = await pg.evaluate(age => {
      s.age = age; render();
      const box = document.querySelector('details.traits27542-box');
      const rows = box ? [...box.querySelectorAll('dl.biography > div > dt')].map(e => e.textContent) : [];
      return { rows, n: s.character43.ids.length, labels: characterLabels43(s), sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth };
    }, age);
    const exp = [...r.labels, ...want];
    check('возраст ' + age + ': черты + ' + (want.join(', ') || 'ничего больше'), JSON.stringify(r.rows) === JSON.stringify(exp), r.rows);
    check('возраст ' + age + ': нет горизонтальной прокрутки, ошибок нет', r.sw <= r.cw && errors.length === 0, [r.sw, r.cw, errors]);
    if (age === 10 && SHOTS) { await pg.evaluate(() => { document.querySelector('details.traits27542-box').open = true; }); await shot(pg, 'phone360-age10-open'); }
    await ctx.close();
  }
  // Нет ни черт, ни предпочтений (ребёнок, прежние сохранения): раздела нет и ошибок нет.
  {
    const { pg, ctx, errors } = await page(browser, { viewport: { width: 360, height: 740 } });
    const r = await pg.evaluate(() => { s.character43 = { ids: [] }; const a = prefs2772(s); const html = heroTraitsHTML2772(); return { html: html.length, hasPrefs: !!a }; });
    check('без черт: раздел собирается без ошибок (' + JSON.stringify(r) + ')', errors.length === 0, errors);
    await ctx.close();
  }
  await browser.close();
  console.log('\n' + pass + ' ok, ' + fail + ' FAIL');
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
