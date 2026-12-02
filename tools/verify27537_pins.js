// Проверки сборки 275.37: прежний срок у учёбы, заявки и предложения, начатых до 275.37 (fixes27537.js, s.pins27537).
//   node tools/verify27537_pins.js   — без сервера, игра раздаётся с диска
//   BASE=1 — index.html без fixes27537.js: учёба 40/48 в Италии заканчивается сразу (срок 36), проверки падают.
// Что проверяется: сохранение без поля pins27537 (собрано до 275.37) при чтении запоминает прежний срок; учёба с 40 мес. из
// прежних 48 не завершается досрочно и идёт по 48; заявка и предложение держат прежний срок; программа, где срок не менялся
// (tr), не привязывается; новая учёба и заявка — по новому сроку (36); после окончания учёбы привязка уходит.
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png' };
const BASE = process.env.BASE === '1';
const INDEX_RAW = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const INDEX = BASE ? INDEX_RAW.replace(/<script src="fixes27537\.js[^"]*"><\/script>/, '') : INDEX_RAW;
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 900) : '')); };

(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
  await ctx.addInitScript(() => { let d = 1764000000000; Date.now = () => d++; });
  await ctx.route('**/*', r => {
    const u = new URL(r.request().url());
    if (u.hostname !== 'game.local') return r.abort();
    const rel = decodeURIComponent(u.pathname).replace(/^\/+/, '') || 'index.html';
    if (rel === 'index.html') return r.fulfill({ status: 200, body: INDEX, headers: { 'content-type': 'text/html' } });
    const f = path.join(ROOT, rel);
    if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) return r.fulfill({ status: 404, body: '' });
    r.fulfill({ status: 200, body: rel === 'offline-game.js' ? '' : fs.readFileSync(f), headers: { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' } });
  });
  const pg = await ctx.newPage(); const errors = [];
  pg.on('pageerror', e => errors.push(String(e.message)));
  await pg.goto('http://game.local/index.html');
  await pg.waitForFunction("typeof start==='function'&&document.querySelector('#country')");

  const startLife = (c) => pg.evaluate((c) => {
    try { localStorage.clear(); } catch (e) {}
    s = null; intro();
    const set = (id, v) => { const e = document.getElementById(id); if (e) e.value = v; };
    set('country', c); set('startAge', '22'); set('gender', 'f'); set('name', '');
    start();
    try { if (typeof startupNotice180 === 'function' && startupNotice180()) finishStartup180(false); if (typeof tutorialActive180 === 'function' && tutorialActive180()) endTutorial180('skipped'); } catch (e) {}
    if ($('#modal').open) closeModal();
    s.pending = []; s.clock.running = false;
    return { pins: typeof s.pins27537 };
  }, c);

  // новая жизнь — пустой список
  let r = await startLife('it');
  check(BASE || r.pins === 'object', 'новая жизнь: s.pins27537 — пустой список', r);

  // старая учёба: it, бакалавриат (не медицина), 40 мес. из прежних 48
  r = await pg.evaluate(() => {
    const P = programs16.find(p => p.country === 'it' && p.level === 'bachelor' && p.field !== 'medicine' && p.city === residenceCity());
    s.cash = c().cost * 40;
    const x = path16();
    s.age = 22; s.birthYear = s.year - 22;
    x.applications.push({ id: 'old1', program: P.id, status: 'enrolled', funding17: {}, created: s.clock.ticks });
    x.study = { id: 'st1', application: 'old1', program: P.id, progress: 40, payer: 'self', status: 'active', research: 0, grades: 70, badTerms: 0 };
    const old = JSON.parse(JSON.stringify(s)); delete old.pins27537; // как сохранение до 275.37
    const life = parseLife(JSON.stringify(old));
    window.__P = P.id; window.__life = life;
    return { id: P.id, newMonths: P.months, pins: life && life.pins27537 };
  });
  check(r.newMonths === 36, 'таблица: бакалавриат в Италии — 36 мес. для новой учёбы', r);
  check(r.pins && r.pins[r.id] === 48, 'старое сохранение: при чтении запомнился прежний срок 48', r);

  r = await pg.evaluate(() => {
    s = window.__life; const id = window.__P;
    const before = prog16(id).months;
    s.pending = []; s.clock.running = false; advanceMonth(); s.pending = [];
    if ($('#modal').open) closeModal();
    const t = path16().study;
    return { before, studyAlive: !!t, progress: t && t.progress, after: prog16(id).months, diplomas: path16().diplomas.length, pins: s.pins27537 };
  });
  check(r.before === 48, 'учёба 40/48: срок программы для неё — 48', r);
  check(r.studyAlive && r.diplomas === 0, 'учёба 40/48: за месяц не завершилась досрочно (по новым 36 завершилась бы сразу)', r);
  check(r.studyAlive && r.progress > 40 && r.progress <= 48, 'учёба 40/48: прогресс идёт по прежнему сроку', r);

  // учёба доходит до прежнего конца: 47,5 из 48 → диплом, привязка уходит
  r = await pg.evaluate(() => {
    const id = window.__P, t = path16().study;
    t.progress = 47.9; s.pending = []; advanceMonth(); s.pending = []; if ($('#modal').open) closeModal();
    advanceMonth(); s.pending = []; if ($('#modal').open) closeModal();
    return { studyAlive: !!path16().study, diplomas: path16().diplomas.length, months: prog16(id).months, pins: s.pins27537 };
  });
  check(!r.studyAlive && r.diplomas === 1, 'учёба дошла до 48 и закончилась дипломом', r);
  check(r.months === 36 && r.pins && Object.keys(r.pins).length === 0, 'после окончания привязка ушла: программа снова по новому сроку (36)', r);

  // заявка и предложение до 275.37: привязаны; новая заявка — по новому сроку
  r = await startLife('it');
  r = await pg.evaluate(() => {
    const P = programs16.find(p => p.country === 'it' && p.level === 'master' && p.field !== 'medicine'), B = programs16.find(p => p.country === 'it' && p.level === 'bachelor' && p.field === 'law');
    const x = path16();
    x.applications.push({ id: 'ap1', program: B.id, status: 'offered', funding17: {}, created: s.clock.ticks });
    const old = JSON.parse(JSON.stringify(s)); delete old.pins27537;
    const life = parseLife(JSON.stringify(old)); s = life;
    const pinnedBefore = prog16(B.id).months;
    const other = programs16.find(p => p.country === 'it' && p.level === 'bachelor' && p.field !== 'medicine' && p.id !== B.id);
    return { pins: life.pins27537, pinnedBefore, newMonths: B.months, otherMonths: prog16(other.id).months, B: B.id };
  });
  check(r.pins && r.pins[r.B] === 48 && r.pinnedBefore === 48, 'предложение до 275.37: срок 48 держится', r);
  check(r.otherMonths === 36 && r.newMonths === 36, 'другая программа, куда ничего не подано, — 36', r);

  // страна, где срок не менялся (tr бакалавриат 48): привязки нет
  await startLife('tr');
  r = await pg.evaluate(() => {
    const B = programs16.find(p => p.country === 'tr' && p.level === 'bachelor' && p.field !== 'medicine'), x = path16();
    x.applications.push({ id: 'ap2', program: B.id, status: 'submitted', funding17: {}, created: s.clock.ticks });
    const old = JSON.parse(JSON.stringify(s)); delete old.pins27537;
    const life = parseLife(JSON.stringify(old));
    return { pins: life.pins27537, m: B.months };
  });
  check(r.m === 48 && Object.keys(r.pins).length === 0, 'tr: срок не менялся — привязки нет', r);

  // профучилище в Норвегии: прежние 24 при новых 36; без привязки — новая учёба по 36
  await startLife('no');
  r = await pg.evaluate(() => {
    const V = programs16.find(p => p.country === 'no' && p.level === 'vocational'), x = path16();
    x.applications.push({ id: 'ap3', program: V.id, status: 'accepted', funding17: {}, created: s.clock.ticks });
    const old = JSON.parse(JSON.stringify(s)); delete old.pins27537;
    const life = parseLife(JSON.stringify(old)); s = life;
    const held = prog16(V.id).months;
    x.applications = path16().applications; // списки той же жизни
    s.path16.applications.find(a => a.id === 'ap3').status = 'withdrawn';
    s.pending = []; advanceMonth(); s.pending = []; if ($('#modal').open) closeModal();
    return { pins: life.pins27537 && Object.assign({}, life.pins27537), held, released: prog16(V.id).months, pinsAfter: s.pins27537, id: V.id };
  });
  check(r.held === 24 && r.released === 36 && Object.keys(r.pinsAfter).length === 0, 'профучилище no: пока заявка жива — 24, после отзыва привязка ушла и срок 36', r);

  check(errors.length === 0, 'ошибок страницы нет', errors.slice(0, 3));
  await browser.close();
  console.log('\n' + pass + ' ok, ' + fail + ' FAIL');
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
