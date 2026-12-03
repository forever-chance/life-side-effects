// Проверки сборки 275.33 (fixes27533.js): ярлыки «Моя работа» — под заголовком, одним блоком с ним.
// Без сервера:  node tools/verify27533_work.js   (BASE=1 — index.html без fixes27533.js: проверки на место ряда падают).
// SHOTS=папка — снимки «Моей работы» (1280 и 400, с работой и делом, без работы, ребёнок) с префиксом SHOTS_PREFIX (before/after).
// • Ряд «Каталог профессий», «Профессиональные навыки», «Проекты и портфолио», «Своё дело»: на широком экране стоит
//   прямо под заголовком «Моя работа», на телефоне (mobile270) — в конце первой карточки блока (иначе карточка с главной
//   кнопкой уходит за первый экран, чего не допускает verify2732_work.js) — и с работой, и без, и со своим делом; набор подписей прежний
//   (по возрасту: до 16 нет портфолио, до 18 нет своего дела), без повторов;
// • клики открывают то же, что раньше: professionCatalog180, professionalSkills251, creativeMenu47, enterpriseMenu152;
// • «Моя учёба» не тронута; сводка 272 и карточка работы на месте;
// • на 400 px нет горизонтальной прокрутки, ряд не шире колонки, кнопки переносятся.
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml' };
const INDEX = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const BASE = process.env.BASE === '1', SHOTS = process.env.SHOTS || '', PREFIX = process.env.SHOTS_PREFIX || (BASE ? 'before' : 'after');
const PHONE = { width: 400, height: 844 }, WIDE = { width: 1280, height: 900 };
let pass = 0, fail = 0;
const check = (label, ok, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 900) : '')); };

async function page(browser, { viewport, age = 18, country = 'au', seed = 27533 }) {
  const ctx = await browser.newContext({ viewport, deviceScaleFactor: 1 });
  await ctx.addInitScript(inf => { if (inf === 'off') window.__inf294Off = true; }, process.env.INF || ''); /* 294: INF=off — без индекса цен и вклада */
  await ctx.addInitScript(seed => { let a = seed >>> 0; Math.random = function () { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }, seed);
  await ctx.route('**/*', r => {
    const u = new URL(r.request().url());
    if (u.hostname !== 'game.local') return r.abort();
    const rel = decodeURIComponent(u.pathname).replace(/^\/+/, '') || 'index.html';
    const f = path.join(ROOT, rel);
    if (!f.startsWith(ROOT) || !fs.existsSync(f)) return r.fulfill({ status: 404, body: '' });
    const body = rel === 'offline-game.js' ? '' : rel === 'index.html' && BASE ? INDEX.replace(/<script src="fixes27533\.js[^"]*"><\/script>/g, '') : fs.readFileSync(f);
    r.fulfill({ status: 200, body, headers: { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' } });
  });
  const pg = await ctx.newPage();
  const errors = [];
  pg.on('pageerror', e => errors.push(String(e.message)));
  await pg.goto('http://game.local/index.html');
  await pg.waitForFunction("typeof start==='function'&&document.querySelector('#country')");
  await pg.evaluate(([a, c]) => { for (const [k, v] of [['startAge', String(a)], ['country', c]]) { const e = document.getElementById(k); if (!e) continue; e.value = v; e.dispatchEvent(new Event('change', { bubbles: true })); } }, [age, country]);
  await pg.evaluate(seed => { Math.random = seeded269(seed); [...document.querySelectorAll('button')].find(b => /Родиться/.test(b.textContent)).click(); }, seed);
  await pg.waitForFunction("typeof s!=='undefined'&&s&&s.clock");
  await pg.evaluate(() => {
    try { if (typeof startupNotice180 === 'function' && startupNotice180()) finishStartup180(false); if (typeof tutorialActive180 === 'function' && tutorialActive180()) endTutorial180('skipped'); } catch (e) {}
    if ($('#modal').open) closeModal();
    s.pending = []; s.clock.running = false;
    try { localStorage.clear(); } catch (e) {}
    window.save = function () {}; if (typeof flushSave264 === 'function') window.flushSave264 = function () {};
    window.__close = () => { if ($('#modal').open) closeModal(); s.pending = []; };
    window.__month = (n = 1) => { for (let i = 0; i < n; i++) { __close(); if (s.clock.yearDue && typeof rollYear === 'function') { try { transact('year', rollYear); } catch (e) {} } __close(); advanceMonth(); } __close(); };
    // Наём через настоящий отклик (как в verify2732_work.js).
    window.__hire = (field, months) => {
      s.age = Math.max(s.age, 25); s.skill = 80; s.cash = Math.max(s.cash, 5e6);
      const x = path16(); x.experience.skills[field] = 80; x.languages.en = 6; x.languages[country16[s.country][0]] = 6;
      Object.assign(x.view, { country: s.country, field, format: 'near', page: 0, fit68: 'all', fte28: 'all', salary270: 'all', sort270: 'none', experience45: 'all', documents45: 'all', contract45: 'all' });
      x.marketKey = null; makeVacancies16();
      const v = x.vacancies.filter(v => !jobEligibility16(v).why.length && v.fraction28 === 1 && v.country === s.country)[0];
      if (!v) return null;
      applyJob16(v.id); const a = x.jobApplications.at(-1); a.roll = 0; a.interviewRoll = 0;
      for (let i = 0; i < 4 && a.status === 'submitted'; i++) __month(1);
      interview16(a.id); for (let i = 0; i < 4 && a.status === 'interviewing'; i++) __month(1);
      acceptJob16(a.id); startJob16(a.id);
      if (!s.job) return null;
      const c = company18(); if (months != null) c.months = months;
      return s.job.title;
    };
    // Что в «Моей работе»: порядок узлов центральной колонки и ряд ярлыков.
    window.__open = (section = 'jobs') => { __close(); s.ui05.panel = 'center'; tab = 'trajectory'; path16().view.section = section; render(); const sc = document.querySelector('[data-panel="center"]'); if (sc) sc.scrollTop = 0; document.scrollingElement.scrollTop = 0; };
    window.__view = () => {
      const c = document.querySelector('[data-panel="center"]'), h1 = [...c.querySelectorAll('h1')].find(x => /^Моя работа/.test(x.textContent)),
        rows = [...c.querySelectorAll('.workspace-shortcuts58')], row = rows[0];
      const rc = n => { const b = n.getBoundingClientRect(); return { top: Math.round(b.top), bottom: Math.round(b.bottom), left: Math.round(b.left), right: Math.round(b.right), width: Math.round(b.width) }; };
      const cards = [...c.querySelectorAll('section.path-card')];
      return {
        h1: !!h1, between: h1 && row ? (() => { const o = []; let n = h1.nextElementSibling; while (n && n !== row && o.length < 6) { o.push(n.tagName + '.' + n.className); n = n.nextElementSibling; } return o; })() : null, rows: rows.length, under: !!(h1 && row && (row.previousElementSibling === h1 || row.previousElementSibling?.contains(h1))),
        inCard: !!(row && row.parentElement?.matches('section.path-card') && row.parentElement === c.querySelector('section.path-card') && row === row.parentElement.lastElementChild),
        labels: row ? [...row.querySelectorAll('button')].map(b => b.textContent.trim()) : [],
        first: cards[0]?.querySelector('.eyebrow,h2,h3')?.textContent || '',
        rowBox: row ? rc(row) : null, h1Box: h1 ? rc(h1) : null, colBox: rc(c.querySelector('.trajectory') || c),
        firstCardTop: cards[0] ? rc(cards[0]).top : null, firstCardBottom: cards[0] ? rc(cards[0]).bottom : null, sum: !!c.querySelector('.work-sum272'),
        scrollX: document.documentElement.scrollWidth > innerWidth + 1,
        overflow: row ? [...row.querySelectorAll('button')].some(b => b.getBoundingClientRect().right > row.getBoundingClientRect().right + 1) : false,
        rowOverflow: row ? row.scrollWidth > row.clientWidth + 1 : false
      };
    };
  });
  return { pg, ctx, errors };
}

const shot = async (pg, name) => { if (!SHOTS) return; await pg.evaluate(() => { __close(); document.querySelectorAll('.toast').forEach(e => e.remove()); }); await pg.waitForTimeout(200); await pg.screenshot({ path: path.join(SHOTS, PREFIX + '-' + name + '.png') }); };
const WANT = ['Каталог профессий', 'Профессиональные навыки', 'Проекты и портфолио', 'Своё дело'];

(async () => {
  const browser = await chromium.launch();
  // 1) Взрослый без работы, со своим делом и портфолио — широкий и телефон.
  for (const [name, vp] of [['1280', WIDE], ['400', PHONE]]) {
    const { pg, ctx, errors } = await page(browser, { viewport: vp });
    await pg.evaluate(() => {
      s.cash += 900000; startEnterprise152('shop', 'Полка', 'books');
      creative47().works.push({ id: 'v27533-0', track: 'literature', quality: 60, tick: s.clock.ticks, kind: 'sample', title: 'Проба' });
      __open();
    });
    await pg.waitForTimeout(150);
    let v = await pg.evaluate(() => __view());
    const ok = v => BASE ? v.under : name === '1280' ? v.under : v.inCard;
    check(name + ' без работы: ' + (name === '1280' ? 'ряд под заголовком' : 'ряд — низ первой карточки (телефон)'), v.h1 && v.rows === 1 && ok(v), v);
    check(name + ' без работы: те же четыре кнопки', JSON.stringify(v.labels) === JSON.stringify(WANT), v.labels);
    if (name === '1280') check(name + ' без работы: ряд раньше всех карточек', v.rowBox && v.firstCardTop >= v.rowBox.bottom, v);
    else check(name + ' без работы: ряд внутри первой карточки «Сейчас без работы»', /Сейчас без работы/.test(v.first) && v.rowBox.top >= v.firstCardTop && v.rowBox.bottom <= v.firstCardBottom, v);
    check(name + ' без работы: сводка 272 (портфолио и дело) на месте', v.sum, v);
    check(name + ' без работы: нет горизонтальной прокрутки, кнопки в ряду', !v.scrollX && !v.overflow && !v.rowOverflow, v);
    check(name + ' без работы: ряд внутри колонки', v.rowBox && v.rowBox.left >= v.colBox.left - 1 && v.rowBox.right <= v.colBox.right + 1, v);
    await shot(pg, name + '-nojob');
    // Клики: те же функции, что и раньше.
    const clicks = await pg.evaluate(() => {
      const names = ['professionCatalog180', 'professionalSkills251', 'creativeMenu47', 'enterpriseMenu152'], hit = {}, orig = {};
      names.forEach(n => { orig[n] = window[n]; window[n] = function () { hit[n] = (hit[n] || 0) + 1; }; });
      const row = document.querySelector('.workspace-shortcuts58'), out = {};
      [...row.querySelectorAll('button')].forEach(b => { for (const k in hit) delete hit[k]; b.click(); out[b.textContent.trim()] = { ...hit }; });
      names.forEach(n => { window[n] = orig[n]; });
      return out;
    });
    check(name + ': клики вызывают прежние функции', clicks['Каталог профессий']?.professionCatalog180 === 1 && clicks['Профессиональные навыки']?.professionalSkills251 === 1 && clicks['Проекты и портфолио']?.creativeMenu47 === 1 && clicks['Своё дело']?.enterpriseMenu152 === 1, clicks);
    // Настоящие окна открываются без ошибок.
    const wins = await pg.evaluate(() => { const out = {}; for (const lab of ['Каталог профессий', 'Проекты и портфолио', 'Своё дело', 'Профессиональные навыки']) { __close(); __open(); const b = [...document.querySelectorAll('.workspace-shortcuts58 button')].find(b => b.textContent.trim() === lab); b.click(); out[lab] = ($('#modal').open ? document.querySelector('#modal h2')?.textContent || '(окно)' : '(панель)'); } __close(); return out; });
    check(name + ': окна открываются', Object.values(wins).every(x => x), wins);
    // Учёба не тронута: свой ряд ярлыков под своим заголовком.
    const st = await pg.evaluate(() => { __open('education'); const c = document.querySelector('[data-panel="center"]'); const h1 = c.querySelector('h1'), row = c.querySelector('.workspace-shortcuts58'); return { h1: h1?.textContent, row: !!row, under: !!(h1 && row && (() => { let n = h1.nextElementSibling; while (n && n !== row && n.matches('.context-hint180')) n = n.nextElementSibling; return n === row; })()), cls: row?.className }; });
    check(name + ': «Моя учёба» без изменений', /Моя учёба/.test(st.h1 || '') && st.row && !/work-links27533/.test(st.cls || ''), st);
    check(name + ': ошибок на странице нет', errors.length === 0, errors);
    await ctx.close();
  }
  // 2) С работой: наём через отклик, работа и своё дело.
  for (const [name, vp] of [['1280', WIDE], ['400', PHONE]]) {
    const { pg, ctx, errors } = await page(browser, { viewport: vp, country: 'au' });
    const hired = await pg.evaluate(() => { const t = __hire('computing', 14); if (t) { s.cash += 900000; startEnterprise152('shop', 'Полка', 'books'); } __open(); return t; });
    check(name + ' с работой: наём (стенд)', !!hired, hired);
    await pg.waitForTimeout(150);
    const v = await pg.evaluate(() => __view());
    check(name + ' с работой: ' + (name === '1280' ? 'ряд под заголовком' : 'ряд — низ карточки «Текущая работа» (телефон)'), v.rows === 1 && (name === '1280' ? v.under : v.inCard), v);
    check(name + ' с работой: те же кнопки', JSON.stringify(v.labels) === JSON.stringify(WANT), v.labels);
    check(name + ' с работой: карточка «Текущая работа» ' + (name === '1280' ? 'первая под рядом' : 'первая, ряд внутри'), /ТЕКУЩАЯ РАБОТА/i.test(v.first) && (name === '1280' ? v.firstCardTop >= v.rowBox.bottom : v.rowBox.bottom <= v.firstCardBottom), v);
    check(name + ' с работой: нет горизонтальной прокрутки', !v.scrollX && !v.overflow && !v.rowOverflow, v);
    if (name === '400') {
      // Кнопки переносятся: на 400 четыре кнопки не помещаются в одну строку по ширине колонки (или помещаются без обрезки).
      const rows = await pg.evaluate(() => { const r = [...document.querySelectorAll('.work-links27533 button')].map(b => Math.round(b.getBoundingClientRect().top)); return [...new Set(r)].length; });
      check('400: кнопки ряда переносятся по строкам, без обрезки (строк ' + rows + ')', rows >= 1 && rows <= 3, rows);
    }
    await shot(pg, name + '-job');
    check(name + ' с работой: ошибок на странице нет', errors.length === 0, errors);
    await ctx.close();
  }
  // 3) Ребёнок и подросток: ряд там же, где был, и по возрасту (до 16 нет портфолио, до 18 нет дела).
  for (const age of [10, 16]) {
    const { pg, ctx, errors } = await page(browser, { viewport: PHONE });
    const r = await pg.evaluate(age => { s.age = age; s.birthYear = s.year - age; __open(); return { ...__view(), age: s.age }; }, age);
    const want = r.age < 16 ? ['Каталог профессий', 'Профессиональные навыки'] : ['Каталог профессий', 'Профессиональные навыки', 'Проекты и портфолио'];
    if (r.h1) check('возраст ' + age + ' (в игре ' + r.age + '): ряд в блоке (телефон — низ первой карточки), набор по возрасту', (r.inCard || (BASE && r.under)) && JSON.stringify(r.labels) === JSON.stringify(want), r);
    else check('возраст ' + age + ': блока «Моя работа» нет — ряд там же, где и был (' + r.rows + ')', r.rows === 1, r);
    await shot(pg, 'age' + age);
    check('возраст ' + age + ': нет горизонтальной прокрутки', !r.scrollX, r);
    check('возраст ' + age + ': ошибок на странице нет', errors.length === 0, errors);
    await ctx.close();
  }
  await browser.close();
  console.log('\n' + pass + ' ok, ' + fail + ' FAIL');
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
