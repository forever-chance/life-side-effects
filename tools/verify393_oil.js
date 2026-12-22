// Проверки сборки 393 «Масло» (oil393.css, oil393.js — новое оформление по прототипу владелицы).
//   node tools/verify393_oil.js         — с индексом цен 294
//   INF=off node tools/verify393_oil.js — без индекса
//   BASE=1 — index.html без oil393.*: проверки оформления падают.
// Игра раздаётся с диска, сервер не нужен; детерминизм — tools/det27567.js с зерном. ONLY=0,1… — разделы.
//  0. Подключение: порядок, офлайн-список, шрифты, кэш, без Math.random и верхних let/var; значки вместо ▶ ↗ ♥.
//  1. s побайтово одинаков с файлами 393 и без после 24 мес. жизни (отрисовки, окна, тема туда-обратно).
//  2. Тема: класс oil393, солнце/луна в шапке, выбор — только window.localStorage 'life393-theme', в сохранение не идёт.
//  3. Отрисовка и разбор окон не тратят Math.random.
//  4. Раскладки: шапка и часы на телефоне в одну строку, без горизонтальной прокрутки; плитки фактов сеткой,
//     главные варианты в одну строку, «Найти действие» по разделам, карточка человека — портрет слева,
//     «Личное дело» — папки сеткой, наклейка у прежних портретов и без неё у перерисовок 392.
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const det = require('./det27567.js');
const ORD = require('./order_check');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
const INDEX0 = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const BASE = process.env.BASE === '1';
const NO393 = INDEX0.replace(/<link rel="stylesheet" href="oil393\.css[^"]*">/g, '').replace(/<script src="oil393\.js[^"]*"><\/script>/g, '');
const INDEX = BASE ? NO393 : INDEX0;
const D = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 1200) : '')); };
const ev = (pg, fn, arg) => pg.evaluate(fn, arg).catch(e => ({ error: String(e.message || e).slice(0, 800) }));
const ONLY = process.env.ONLY ? new Set(process.env.ONLY.split(',')) : null;
const want = n => !ONLY || ONLY.has(String(n));

async function page(browser, { seed = 393, index = INDEX, vp = { width: 1440, height: 900 }, startAge = '18', country = 'ru', mobile = false } = {}) {
  const ctx = await browser.newContext({ viewport: vp, deviceScaleFactor: 1, isMobile: mobile, hasTouch: mobile });
  await ctx.addInitScript(inf => { if (inf === 'off') window.__inf294Off = true; }, process.env.INF || '');
  await ctx.route('**/*', r => {
    const u = new URL(r.request().url());
    if (u.hostname !== 'game.local') return r.abort();
    const rel = decodeURIComponent(u.pathname).replace(/^\/+/, '') || 'index.html';
    if (rel === 'index.html') return r.fulfill({ status: 200, body: index, headers: { 'content-type': 'text/html' } });
    const f = path.join(ROOT, rel);
    if (!f.startsWith(ROOT) || !fs.existsSync(f)) return r.fulfill({ status: 404, body: '' });
    r.fulfill({ status: 200, body: rel === 'offline-game.js' ? '' : fs.readFileSync(f), headers: { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' } });
  });
  await det.install(ctx, { seed });
  const pg = await ctx.newPage(); const errors = [];
  pg.on('pageerror', e => errors.push(String(e.message)));
  await pg.goto('http://game.local/index.html');
  await pg.waitForFunction("typeof start==='function'&&document.querySelector('#country')");
  await pg.evaluate(([seed, startAge, country]) => {
    try { window.localStorage.clear(); } catch (e) {}
    s = null; intro();
    const set = (id, v) => { const e = document.getElementById(id); if (e) e.value = v; };
    set('country', country); set('startAge', startAge); set('gender', 'f'); set('name', '');
    if (window.__detBirth) __detBirth(seed);
    start(); if (window.__detAfter) __detAfter();
    try { if (typeof startupNotice180 === 'function' && startupNotice180()) finishStartup180(false); if (typeof tutorialActive180 === 'function' && tutorialActive180()) endTutorial180('skipped'); } catch (e) {}
    if ($('#modal').open) closeModal();
    s.pending = []; s.clock.running = false;
    for (let i = 1; i < 20000; i++) { clearInterval(i); clearTimeout(i); }
    window.__close = () => { if ($('#modal').open) closeModal(); s.pending = []; };
    window.__month = () => { __close(); s.clock.running = false; advanceMonth(); s.pending = []; if ($('#modal').open) closeModal(); if (s.clock.yearDue && !s.dead) { try { transact('year', rollYear); } catch (e) { s.clock.yearDue = false; } s.pending = []; if ($('#modal').open) closeModal(); } };
    window.SNAP = () => JSON.stringify(s, (k, v) => k === 'choiceActive' || k === 'savedAt' ? undefined : (typeof v === 'number' && !Number.isFinite(v) ? 'N:' + v : v));
  }, [seed, startAge, country]);
  return { pg, ctx, errors };
}

(async () => {
  console.log(BASE ? 'BASE: без oil393.*' : 'код: oil393.css, oil393.js');
  if (want(0)) {
    const order = ORD.scripts(INDEX0);
    const j = order.indexOf('oil393.js'), f = order.indexOf('forks306.js');
    check(BASE || (j > 0 && j < f && order.slice(j + 1, f).every(x => /^oil393\d+\.js$/.test(x))), '0. oil393.js — сразу перед forks306.js (с 393.1 — через oil3931.js)', order.slice(Math.max(0, j - 2), j + 2));
    check(BASE || /href="dossier87\.css[^"]*"><link rel="stylesheet" href="oil393\.css\?v=393(\.2)?">/.test(INDEX0), '0. oil393.css — после dossier87.css');
    const off = JSON.parse(D('offline-assets.json'));
    const fonts = fs.readdirSync(path.join(ROOT, 'fonts')).filter(x => x.endsWith('.woff2'));
    check(BASE || (['oil393.css', 'oil393.js', 'brand/logo-eye-restored.webp'].every(x => off.includes(x)) && fonts.length >= 8 && fonts.every(x => off.includes('fonts/' + x))), '0. offline-assets: oil393.*, эмблема и шрифты', fonts);
    check(BASE || fonts.every(x => /url\(fonts\/[^)]+\)/.test(D('oil393.css')) && D('oil393.css').includes('fonts/' + x)), '0. шрифты Oswald, Lora, PT Mono — локально, без Google Fonts в oil393.css');
    check(BASE || /life-offline-317\.(16[3-9]|1[7-9]\d|[2-9]\d\d)/.test(D('offline-worker.js')), '0. имя кэша поднято (317.163 или новее)');
    const src = BASE ? '' : D('oil393.js').replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
    check(BASE || (src && !/Math\.random/.test(src) && !/\(\?<[!=]/.test(src) && !/^(let|var) /m.test(src) && !/\bs\.[a-zA-Z_$]+\s*=[^=]/.test(src)), '0. oil393.js: без Math.random, lookbehind, верхних let/var и записи в s');
    const css = BASE ? '' : D('oil393.css');
    const bad = (css.match(/polygon\([^;]*?\)(?=[;}!])/g) || []).filter(p => [...p.matchAll(/(^|[(,])\s*-?[\d.]+%\s+([\d.]+)%/g)].some(m => +m[2] !== 0 && +m[2] !== 100));
    check(BASE || (/--torn0:polygon\(/.test(css) && !bad.length), '0. рваные края — глубина в пикселях', bad.slice(0, 2));
    check(BASE || (!D('clock.js').includes('▶ Продолжить') && /ico393/.test(D('clock.js')) && !/↗(?!\uFE0E)/.test(D('game.js') + D('ux05.js')) && !/♥(?!\uFE0E)/.test(D('home-panel59.js'))), '0. значки: ▶ — SVG, ↗ и ♥ — текстовый вариант (U+FE0E)');
    check(BASE || (/oil393/.test(D('CLAUDE.md')) && fs.existsSync(path.join(ROOT, 'CHANGES-393.txt'))), '0. CLAUDE.md и CHANGES-393.txt');
  }
  const browser = await chromium.launch();
  try {
    if (want(1)) {
      const run = async index => {
        const { pg, ctx, errors } = await page(browser, { index, seed: 3931 });
        const r = await ev(pg, async () => {
          for (let i = 0; i < 24; i++) { __month(); render(); }
          try { financeMenu(); await new Promise(r => setTimeout(r, 30)); __close(); } catch (e) {}
          try { const P = s.people.find(p => p.alive && p.id !== 'player'); if (P) { personDetail(P.id); await new Promise(r => setTimeout(r, 30)); __close(); } } catch (e) {}
          try { setTab('world'); render(); setTab('people'); render(); setTab('story'); render(); } catch (e) {}
          if (typeof oilSetTheme393 === 'function') { oilSetTheme393('day'); render(); oilSetTheme393('night'); render(); }
          return SNAP();
        });
        await ctx.close(); return { r, errors };
      };
      const a = await run(INDEX0), b = await run(NO393);
      check(!BASE && typeof a.r === 'string' && a.r === b.r, '1. 24 мес. жизни, окна, вкладки, тема: s побайтово как без файлов 393', typeof a.r === 'string' ? a.r.length + ' / ' + (b.r || '').length : a.r);
      check(a.errors.length === 0 && b.errors.length === 0, '1. ошибок страницы нет', [...a.errors, ...b.errors].slice(0, 3));
    }
    if (want(2) || want(3) || want(4)) {
      const { pg, ctx, errors } = await page(browser, { seed: 3932, startAge: '18' });
      const r = await ev(pg, async () => {
        const o = {};
        for (let i = 0; i < 6; i++) __month();
        render();
        o.cls = document.documentElement.classList.contains('oil393');
        o.btns = [...document.querySelectorAll('#app header .thm393 button')].map(b => b.dataset.th);
        const first = document.querySelector('#app header .toplinks')?.firstElementChild?.className || '';
        o.before = first;
        flushSave264?.(); const snap0 = SNAP(); const keys0 = Object.keys(window.localStorage).sort().join('|');
        const ls0 = {}; for (const k of Object.keys(localStorage)) if (/^life-character/.test(k)) ls0[k] = localStorage.getItem(k);
        document.querySelector('#app header .thm393 button[data-th="day"]')?.click();
        o.day = document.documentElement.classList.contains('day');
        o.pref = window.localStorage.getItem('life393-theme');
        render();
        o.dayKept = document.documentElement.classList.contains('day') && document.querySelector('#app header .thm393 button[data-th="day"]')?.getAttribute('aria-pressed') === 'true';
        flushSave264?.();
        o.snapSame = SNAP() === snap0; if (!o.snapSame) { const a = JSON.parse(snap0), b = JSON.parse(SNAP()); o.diff = Object.keys(b).filter(k => JSON.stringify(a[k]) !== JSON.stringify(b[k])); }
        o.saveSame = Object.keys(ls0).every(k => localStorage.getItem(k) === ls0[k]);
        o.keysNew = Object.keys(window.localStorage).sort().filter(k => !keys0.split('|').includes(k));
        document.querySelector('#app header .thm393 button[data-th="night"]')?.click();
        o.night = !document.documentElement.classList.contains('day') && window.localStorage.getItem('life393-theme') === 'night';
        o.inSave = /life393/.test(SNAP());
        // 3. Math.random в отрисовке и разборе окон
        let n = 0; const R = Math.random; Math.random = function () { n++; return R(); };
        try { render(); render(); if (typeof oilModal393 === 'function') oilModal393(); setTab('world'); setTab('story'); render(); } finally { Math.random = R; }
        o.rand = n;
        return o;
      });
      if (want(2)) {
        check(!BASE && r.cls, '2. html.oil393 стоит', r);
        check(!BASE && r.btns && r.btns.join() === 'day,night' && /thm393|help-icon181/.test(r.before) /* 400: с 393.36 «?» — в шапке слева от солнца и луны */, '2. солнце и луна — первыми в шапке (с 393.36 — после «?»), слева от «Персонажи»', r);
        check(!BASE && r.day && r.pref === 'day' && r.dayKept, '2. «Светлая тема» ставит html.day и window.localStorage life393-theme; после отрисовки держится', r);
        check(!BASE && r.snapSame && r.saveSame && !r.inSave && r.keysNew && r.keysNew.every(k => k === 'life393-theme'), '2. выбор темы не пишет ни в s, ни в сохранение', r);
        check(!BASE && r.night, '2. «Тёмная тема» возвращает ночь', r);
      }
      if (want(3)) check(r.rand === 0, '3. отрисовка, вкладки и разбор окна не тратят Math.random', r.rand);
      if (want(4)) {
        const L = await ev(pg, async () => {
          const o = {}; const wait = () => new Promise(r => setTimeout(r, 60));
          s.cash = Math.max(s.cash, c().cost * 3);
          financeMenu(); await wait();
          const M = $('#modal');
          o.top = getComputedStyle(M.querySelector('dl.top273') || M).display;
          __close();
          document.querySelector('.clock-search61').click(); await wait();
          o.grp = $('#modal').querySelectorAll('.grp393').length;
          o.res = $('#modal').querySelectorAll('.action-result24').length;
          const offs = [...$('#modal').querySelectorAll('.action-result24')].map(b => b.disabled);
          o.offLast = true; { let seenOff = false; for (const el of $('#modal').querySelectorAll('#action-results24>*')) { if (el.classList.contains('grp393')) { seenOff = false; continue; } if (el.disabled) seenOff = true; else if (seenOff) o.offLast = false; } }
          o.offs = offs.filter(Boolean).length;
          __close();
          const P = s.people.find(p => p.alive && p.id !== 'player' && /Мать|Отец/.test(p.role)) || s.people.find(p => p.alive && p.id !== 'player');
          personDetail(P.id); await wait();
          const M2 = $('#modal'); o.pdisp = getComputedStyle(M2).display; o.pcols = getComputedStyle(M2).gridTemplateColumns;
          const pic = M2.querySelector('.pic2731'), dl = M2.querySelector('dl.top273');
          o.picLeft = !!(pic && dl && pic.getBoundingClientRect().right <= dl.getBoundingClientRect().left + 1);
          const main = [...M2.querySelectorAll('.options.main273>button')];
          o.mainDisp = getComputedStyle(M2.querySelector('.options.main273') || M2).display;
          __close();
          // окно с двумя главными вариантами — «День рождения» 361 или любое из «Ожидают ответа»: проверяем сетку
          setTab('world'); render(); await wait();
          o.doss = getComputedStyle(document.querySelector('.dossier87') || document.body).display;
          setTab('story'); render();
          const add = (src) => { const i = document.createElement('img'); i.src = src; document.querySelector('#app').appendChild(i); const f = getComputedStyle(i).filter; i.remove(); return f; };
          o.fOld = add('portraits34/portrait-1-03/adult.webp?v=166');
          o.fNew = add('portraits34/portrait-5-01/adult.webp?v=392');
          o.hs = document.documentElement.scrollWidth - innerWidth;
          return o;
        });
        check(!BASE && L.top === 'grid', '4. «Финансы»: плитки фактов — сеткой', L);
        check(!BASE && L.grp >= 2 && L.offLast, '4. «Найти действие»: по разделам, недоступные — в конце раздела', L);
        check(!BASE && L.pdisp === 'grid' && L.picLeft && L.mainDisp === 'grid', '4. карточка человека на компьютере: портрет слева, факты справа, главные варианты — сеткой в строку', L);
        check(!BASE && L.doss === 'grid', '4. «Личное дело»: папки сеткой', L);
        check(!BASE && /stick393/.test(L.fOld) && L.fNew === 'none', '4. наклейка у прежних портретов, у перерисовок 392 — нет', L);
        check(L.hs <= 0, '4. 1440: без горизонтальной прокрутки', L.hs);
      }
      check(errors.length === 0, '2–4. ошибок страницы нет', errors.slice(0, 3));
      await ctx.close();
    }
    if (want(4)) {
      const { pg, ctx, errors } = await page(browser, { seed: 3933, vp: { width: 390, height: 844 }, mobile: true });
      const r = await ev(pg, async () => {
        for (let i = 0; i < 3; i++) __month(); render(); scrollTo(0, 0);
        const o = {};
        const hd = document.querySelector('#app>header'); o.hdH = Math.round(hd.getBoundingClientRect().height);
        const items = [hd.querySelector('.brand-logo37'), ...hd.querySelectorAll('.toplinks>*')].filter(e => e.getBoundingClientRect().width > 0);
        const mids = items.map(e => { const b = e.getBoundingClientRect(); return Math.round(b.top + b.height / 2); });
        o.hdRow = Math.max(...mids) - Math.min(...mids);
        o.more = !!hd.querySelector('.more393') && getComputedStyle(hd.querySelector('.more393')).display !== 'none';
        o.hidden = [...hd.querySelectorAll('.save-box275' /* 400: с 393.36 «?» — в шапке, в «…» не дублируется */)].every(e => e.getBoundingClientRect().width === 0);
        hd.querySelector('.more393')?.click();
        o.opened = [...hd.querySelectorAll('.save-box275,.help-icon181,.menu393 button') /* 393.3: в «…» — список .menu393 */].some(e => e.getBoundingClientRect().width > 0);
        document.body.click();
        const d = document.querySelector('.clock-bar>div:first-child strong'), f = document.querySelector('.clock-search61');
        o.clockRow = Math.abs(d.getBoundingClientRect().top - f.getBoundingClientRect().top);
        o.hs = document.documentElement.scrollWidth - innerWidth;
        document.querySelector('.clock-search61').click(); await new Promise(r => setTimeout(r, 60));
        const M = $('#modal'); o.mhs = M.scrollWidth - M.clientWidth; __close();
        return o;
      });
      check(!BASE && r.hdH <= 70 && r.hdRow <= 14 && r.more && r.hidden && r.opened, '4. телефон 390: шапка в одну строку (логотип, «?», тема, «Персонажи», «…»), «Сохранить» — в «…»', r);
      check(!BASE && r.clockRow <= 24, '4. телефон 390: дата и «Найти действие» в одной строке', r);
      check(r.hs <= 0 && r.mhs <= 0, '4. телефон 390: без горизонтальной прокрутки на экране и в окне', r);
      check(errors.length === 0, '4. ошибок страницы нет', errors.slice(0, 3));
      await ctx.close();
    }
  } finally { await browser.close(); }
  console.log(`\n${pass} ok, ${fail} FAIL`);
  process.exit(fail ? 1 : 0);
})();
