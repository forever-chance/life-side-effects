// Проверки сборки 515 «Частые окна: 8–12 вариантов» (fixes515-data.js, fixes515.js).
//   node tools/verify515_windows.js           — с индексом цен 294
//   INF=off node tools/verify515_windows.js   — без индекса
//   BASE=1 — index.html без файлов 515: проверки нового поведения падают.
//   ONLY=0,1,… — разделы.
//  0. Подключение, кэш, LATE, «Что нового», без Math.random и верхних let/var; у каждого события 8 новых рамок, метки — только из прежней.
//  1. Рамка каждого события (прежний текст, собранный по его таблице) в окне — 9 разных вариантов по номеру случая, подряд разные,
//     метки и «по полу» на месте, кнопки и заголовок прежние, s окном не пишется; чужой текст не трогается.
//  2. Настоящий путь: друг просит помочь с переездом (E0091, каталог 245, 273.9) — окно разными словами случай за случаем.
//  3. Без window.__fix515On — s и окно побайтово как без файлов 515 (24 мес. и окно E0091); с флагом 36 мес. без NaN и ошибок.
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..');
const D = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const { chromium } = require('playwright');
const det = require('./det27567.js');
const V454 = require('./lib/ver454');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
const INDEX0 = D('index.html');
const INDEXB = INDEX0.replace(/<script src="fixes515(-data)?\.js[^"]*"><\/script>/g, '');
const BASE = process.env.BASE === '1';
const INDEX = BASE ? INDEXB : INDEX0;
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 1400) : '')); };
const ev = (pg, fn, arg) => pg.evaluate(fn, arg).catch(e => ({ error: String(e.message || e).slice(0, 900) }));
const ONLY = process.env.ONLY ? new Set(process.env.ONLY.split(',')) : null;
const want = n => !ONLY || ONLY.has(String(n));

async function page(browser, { country = 'ru', seed = 515, gender = 'f', on = true, base = false, age = '18' } = {}) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1 });
  await ctx.addInitScript(inf => { if (inf === 'off') window.__inf294Off = true; }, process.env.INF || '');
  await ctx.addInitScript(on => { if (on) window.__fix515On = 1; }, on);
  await ctx.route('**/*', r => {
    const u = new URL(r.request().url());
    if (u.hostname !== 'game.local') return r.abort();
    const rel = decodeURIComponent(u.pathname).replace(/^\/+/, '') || 'index.html';
    if (rel === 'index.html') return r.fulfill({ status: 200, body: base ? INDEXB : INDEX, headers: { 'content-type': 'text/html' } });
    const f = path.join(ROOT, rel);
    if (!f.startsWith(ROOT) || !fs.existsSync(f)) return r.fulfill({ status: 404, body: '' });
    r.fulfill({ status: 200, body: rel === 'offline-game.js' ? '' : fs.readFileSync(f), headers: { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' } });
  });
  await det.install(ctx, { seed });
  const pg = await ctx.newPage(); const errors = [];
  pg.on('pageerror', e => errors.push(String(e.message)));
  await pg.goto('http://game.local/index.html');
  await pg.waitForFunction("typeof start==='function'&&document.querySelector('#country')");
  await pg.evaluate(() => { try { localStorage.clear(); } catch (e) {} s = null; intro(); });
  await pg.evaluate(([country, gender, age]) => {
    const set = (id, v) => { const e = document.getElementById(id); if (e) e.value = v; };
    set('country', country); set('startAge', age); set('gender', gender); set('name', ''); set('familyOrigin17', 'local');
  }, [country, gender, age]);
  await det.beforeBirth(pg, { seed, at: det.T0 + (seed % 1000) * 86400000 });
  await pg.evaluate(() => {
    start();
    try { if (typeof startupNotice180 === 'function' && startupNotice180()) finishStartup180(false); if (typeof tutorialActive180 === 'function' && tutorialActive180()) endTutorial180('skipped'); } catch (e) {}
    if ($('#modal').open) closeModal();
  });
  await det.afterBirth(pg);
  await pg.evaluate(() => {
    s.pending = []; s.clock.running = false;
    window.save = function () { return true; }; if (typeof flushSave264 === 'function') window.flushSave264 = function () {};
    window.__close = () => { if ($('#modal').open) closeModal(); s.pending = []; };
    window.__room = () => { const g = s.director277?.g; if (g) { g.w = 9; g.mi = 0; g.imp = []; g.calm = -1; g.held = []; } if (s.director277) { s.director277.y = null; s.director277.sk = []; } };
    window.__month = () => { __close(); s.clock.running = false; __room(); advanceMonth(); if ($('#modal').open) closeModal(); s.pending = []; if (s.clock.yearDue && !s.dead) { try { transact('year', rollYear); } catch (e) { s.clock.yearDue = false; } if ($('#modal').open) closeModal(); s.pending = []; } };
    window.SNAP = () => JSON.stringify(s, (k, v) => k === 'choiceActive' || k === 'savedAt' ? undefined : (typeof v === 'number' && !Number.isFinite(v) ? 'N:' + v : v));
    window.__bad = () => { const bad = []; const seen = new WeakSet(); const walk = (o, p, d) => { if (!o || typeof o !== 'object' || seen.has(o) || d > 60) return; seen.add(o); for (const k of Object.keys(o)) { if (d === 0 && ['log', 'eventAudit05', 'taskArchive05'].includes(k)) continue; const v = o[k]; if (typeof v === 'number' && !Number.isFinite(v)) bad.push(p + '.' + k); else if (v && typeof v === 'object') walk(v, p + '.' + k, d + 1); } }; walk(s, 's', 0); return bad; };
    // Человек «как настоящий»: заводит игра (socialPerson115, enrichPerson), правим только нужные поля.
    window.__mk = (role, age, gender, extra) => { const p = socialPerson115(role, age, s.country, residenceCity(), 'family'); p.role = role; p.gender = gender; p.age = age; p.city18 = residenceCity(); s.people.push(p); enrichPerson(p); Object.assign(p, extra || {}); return p; };
    // Бросок 0 на время вызова (все шансы «выпали»): так видно, что условие сходится и окно встаёт в очередь.
    window.__zero = (names, fn) => { const keep = names.map(n => window[n]); names.forEach(n => { window[n] = () => 0; }); try { return fn(); } finally { names.forEach((n, i) => { window[n] = keep[i]; }); } };
  });
  return { pg, ctx, errors };
}

(async () => {
  if (want(0)) {
    const ORD = require('./order_check');
    const order = ORD.scripts(INDEX0), g = order.indexOf('fixes514.js'), d = order.indexOf('fixes515-data.js'), j = order.indexOf('fixes515.js'), f90 = order.indexOf('fixes27590-data.js');
    check(BASE || g > 0 && d === g + 1 && j === d + 1 && f90 > j && ORD.tail(order, j, f90), '0. fixes515-data.js и fixes515.js — сразу после fixes514.js, перед fixes27590*.js', order.slice(g, j + 2));
    check(/fixes515: *(5[2-9]\d|[6-9]\d\d)\b/.test(D('tools/order_check.js')), '0. LATE.fixes515 не меньше 526');
    const raw = D('offline-assets.json'), off = JSON.parse(raw);
    check(off.includes('fixes515.js') && off.includes('fixes515-data.js') && !raw.endsWith('\n') && JSON.stringify(off) === JSON.stringify([...off].sort()), '0. offline-assets');
    check(V454.cache(D('offline-worker.js'), 395), '0. кэш не меньше 317.395');
    check(V454.dv(INDEX0, 395), '0. ?v у director277-data.js не меньше 317.395');
    check(D('ui453-data.js').includes("['515',") && /^\s*\['526',/m.test(D('ui453-data.js').split('whatsNew453=[')[1]), '0. «Что нового»: строка 515, первой — 526');
    check(/'fixes515-data\.js'/.test(D('tools/text_audit.py').split('LIVE_DATA')[1] || '') && /MARKUP_FILES = \{[^}]*'fixes515-data\.js'/.test(D('tools/text_audit.py')), '0. fixes515-data.js в LIVE_DATA и MARKUP_FILES');
    const code = D('fixes515.js') + D('fixes515-data.js');
    check(!/Math\.random/.test(code) && !/^(let|var) /m.test(code), '0. без Math.random и верхних let/var');
  }
  const browser = await chromium.launch();
  try {
    if (want(1)) {
      const { pg, ctx, errors } = await page(browser);
      const r = await ev(pg, () => {
        const out = [];
        const SAMPLE = { what: 'черенкование и прививка', who: 'приезжий мастер — в городе всего на месяц', n: 'восемь', N: 'Нина Орлова', tail: 'Она уже купила всё нужное и ждёт только вашего «да».', name: 'Свет и тень', place: 'для фойе местного театра', where: 'в дом за городом', problem: 'грузчиков найти так и не удалось', gap: '4 года', why: 'телефон сел, а зарядки под рукой не было', work: 'Книга о море', club: 'Хор «Голоса»', hobby: 'Фотография', co: 'ООО «Ромашка»', pet: 'Рекс', topic: 'менять работу' };
        const TOK = /\{([A-Za-z]+)\}|\{([^{}|]*)\|([^{}]*)\}|\[([^\[\]|]*)\|([^\[\]]*)\]|<([^<>|]*)\|([^<>]*)>/g;
        const fillF = (t, f) => t.replace(TOK, (all, n, a1, b1, a2, b2, a3, b3) => n ? (SAMPLE[n] ?? all) : (f ? (b1 ?? b2 ?? b3) : (a1 ?? a2 ?? a3)));
        const opts = [{ label: 'Согласиться', fn() {} }, { label: 'Отказаться', fn() {} }];
        for (const id of Object.keys(SRC515)) {
          const tpl = frame515(id); if (!tpl) { out.push({ id, none: 1 }); continue; }
          const f = true, base = fillF(tpl, f), prefix = 'Нина Орлова · подруга\n';
          const keep = [...tpl.matchAll(/\{([A-Za-z]+)\}/g)].map(m => SAMPLE[m[1]]);
          s.catalog245 = s.catalog245 || { events: [], cooldowns: {}, serial: 0 }; s.catalog245.events = s.catalog245.events.filter(q => q.event !== id);
          const got = [], snap0 = JSON.stringify(s); let btn = true, title = true, sexOk = true;
          for (let k = 0; k < 9; k++) {
            s.catalog245.events.push({ id: 't515-' + id + '-' + k, event: id, status: 'resolved' });
            const before = SNAP();
            show('Окно ' + id, prefix + base, opts);
            const d = $('#modal'), txt = d.innerText;
            if (SNAP() !== before) out.push({ id, wrote: 1 });
            btn = btn && [...d.querySelectorAll('.options button')].map(b => b.textContent.trim().toLowerCase()).join('|').includes('согласиться');
            title = title && d.innerHTML.includes('Окно ' + id);
            const body = (d.querySelector('p, .text, .sub273') ? txt : txt);
            got.push(txt);
            if (/(^|[^а-яё])(Он|он|пришёл|написал|Нашёл|прав|заговорил|начал)([^а-яё]|$)/.test(txt.replace(/Он[а-яё]/g, '')) && /\{Он\||\{пришёл\||\{\|а\}|\{Нашёл\|/.test(tpl)) sexOk = false;
            closeModal();
          }
          const set = new Set(got.map(x => x.replace(/\s+/g, ' ')));
          out.push({ id, n: set.size, rep: got.some((x, i) => i && x === got[i - 1]), keep: got.every(x => keep.every(v => !v || x.includes(v)) && x.includes('Нина Орлова · подруга')), bad: got.some(x => /[{}\[\]]|undefined/.test(x)), btn, title, sexOk, total: 1 + T515[id].length, ex: got[1].slice(0, 200) });
        }
        // чужой текст
        show('Чужое', 'Совсем другой текст про коробки.', opts); const other = $('#modal').innerText.includes('Совсем другой текст про коробки.'); closeModal();
        return { out, other };
      });
      check(r && Array.isArray(r.out), '1. прогон', r);
      for (const x of (r && r.out) || []) check(!x.none && !x.wrote && x.n === x.total && x.n >= 9 && !x.rep && x.keep && !x.bad && x.btn && x.title && x.sexOk, '1. ' + x.id + ': ' + x.n + ' разных рамок, подряд разные, метки и «по полу» на месте, кнопки прежние', x);
      check(r && r.other, '1. чужой текст не трогается');
      check(!errors.length, '1. без ошибок', errors);
      await ctx.close();
    }
    const real = async (on, base) => {
      const { pg, ctx, errors } = await page(browser, { on, base, seed: 77 });
      const r = await ev(pg, () => { try {
        const p = __mk('Друг', s.age + 1, 'f', { bond: 75 }); if (p.social17) p.social17.last = s.clock.ticks;
        p.inner = Object.assign(p.inner || {}, { trust: 70, affection: 70 });
        const out = [];
        for (let i = 0; i < 6; i++) {
          s.clock.ticks += 30; __close();
          const f = catalogState245(); f.events.forEach(q => { if (q.status === 'offered') q.status = 'resolved'; }); f.cooldowns = {};
          const q = catalogOffer245('E0091', { person: p.id });
          if (!q) { out.push('NO'); continue; }
          openDecision24('catalog245', q.id);
          out.push($('#modal').open ? $('#modal').innerText + ' ##' + [...$('#modal').querySelectorAll('.options button')].map(b => b.textContent.trim()).join('|') : 'CLOSED');
          if ($('#modal').open) closeModal();
        }
        return { out, s: SNAP() };
      } catch (e) { return { error: String(e.stack).slice(0, 900) }; } });
      await ctx.close(); return { ...r, errors };
    };
    if (want(2)) {
      const a = await real(true, false);
      check(a.out && a.out.every(x => x !== 'NO' && x !== 'CLOSED' && /переезж|переезд/i.test(x)), '2. событие E0091 приходит и открывается окном', a.out || a.error);
      const texts = (a.out || []).map(x => x.split(' ##')[0]);
      check(new Set(texts).size >= 5 && !texts.some((x, i) => i && x === texts[i - 1]), '2. окно E0091 — разными словами случай за случаем (' + new Set(texts).size + ' из ' + texts.length + ')', texts);
      const b = await real(false, false);
      const btnA = (a.out || []).map(x => x.split(' ##')[1]), btnB = (b.out || []).map(x => x.split(' ##')[1]);
      check(JSON.stringify(btnA) === JSON.stringify(btnB) && a.s === b.s, '2. кнопки и s — как без флага (меняются только слова)', { btnA, btnB });
      check(!a.errors.length && !b.errors.length, '2. без ошибок', a.errors.concat(b.errors));
    }
    if (want(3)) {
      const run = async base => {
        const { pg, ctx, errors } = await page(browser, { on: false, base, seed: 31, country: 'jp' });
        const r = await ev(pg, () => { for (let i = 0; i < 24; i++) __month(); return { s: SNAP(), bad: __bad() }; });
        await ctx.close(); return { ...r, errors };
      };
      const a = await run(false), b = await run(true);
      check(a.s && a.s === b.s && !a.errors.length, '3. без флага s побайтово как без файлов (24 мес.)', a.error || b.error || a.errors);
      const ra = await real(false, false), rb = await real(false, true);
      check(ra.out && JSON.stringify(ra.out) === JSON.stringify(rb.out) && ra.s === rb.s, '3. без флага окно E0091 и s как без файлов', { a: (ra.out || [])[0], b: (rb.out || [])[0] });
      const { pg, ctx, errors } = await page(browser, { seed: 31, country: 'jp' });
      const r = await ev(pg, () => { for (let i = 0; i < 36; i++) __month(); return { bad: __bad() }; });
      check(r.bad && !r.bad.length && !errors.length, '3. с флагом 36 мес. без NaN и ошибок', r.error || r.bad || errors);
      await ctx.close();
    }
  } finally { await browser.close(); }
  console.log(`\n${pass} ok, ${fail} fail`);
  process.exit(fail ? 1 : 0);
})();
