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
const keys = o => Object.keys(o || {});
// ошибка внутри страницы — это FAIL строкой (с BASE=1 часть функций 275.37 нет), а не исключение
const ev = async (pg, fn, arg) => { try { return await pg.evaluate(fn, arg); } catch (e) { return { error: String(e.message || e).slice(0, 300) }; } };
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 900) : '')); };

(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
  await ctx.addInitScript(inf => { if (inf === 'off') window.__inf294Off = true; }, process.env.INF || ''); /* 294: INF=off — без индекса цен и вклада */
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

  const startLife = (c) => ev(pg, (c) => {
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
  r = await ev(pg, () => {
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

  r = await ev(pg, () => {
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
  r = await ev(pg, () => {
    const id = window.__P, t = path16().study;
    t.progress = 47.9; s.pending = []; advanceMonth(); s.pending = []; if ($('#modal').open) closeModal();
    advanceMonth(); s.pending = []; if ($('#modal').open) closeModal();
    return { studyAlive: !!path16().study, diplomas: path16().diplomas.length, months: prog16(id).months, pins: s.pins27537 };
  });
  check(!r.studyAlive && r.diplomas === 1, 'учёба дошла до 48 и закончилась дипломом', r);
  check(r.months === 36 && r.pins && keys(r.pins).length === 0, 'после окончания привязка ушла: программа снова по новому сроку (36)', r);

  // заявка и предложение до 275.37: привязаны; новая заявка — по новому сроку
  r = await startLife('it');
  r = await ev(pg, () => {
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
  r = await ev(pg, () => {
    const B = programs16.find(p => p.country === 'tr' && p.level === 'bachelor' && p.field !== 'medicine'), x = path16();
    x.applications.push({ id: 'ap2', program: B.id, status: 'submitted', funding17: {}, created: s.clock.ticks });
    const old = JSON.parse(JSON.stringify(s)); delete old.pins27537;
    const life = parseLife(JSON.stringify(old));
    return { pins: life.pins27537, m: B.months };
  });
  check(r.m === 48 && keys(r.pins).length === 0, 'tr: срок не менялся — привязки нет', r);

  // профучилище в Норвегии: прежние 24 при новых 36; без привязки — новая учёба по 36
  await startLife('no');
  r = await ev(pg, () => {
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
  check(r.held === 24 && r.released === 36 && keys(r.pinsAfter).length === 0, 'профучилище no: пока заявка жива — 24, после отзыва привязка ушла и срок 36', r);


  // сертификат (учительская квалификация, 12 мес. по предмету): срок не из country16 — привязки нет, учёба 10/12 не заканчивается раньше срока
  await startLife('it');
  r = await ev(pg, () => {
    try {
      const C = programs16.find(p => p.country === 'it' && p.level === 'certificate' && p.subject26 && p.city === residenceCity()) || programs16.find(p => p.country === 'it' && p.level === 'certificate' && p.subject26);
      const x = path16(); s.cash = c().cost * 40;
      if (C.city !== residenceCity()) { s.housing.city = C.city; }
      x.applications.push({ id: 'cert1', program: C.id, status: 'enrolled', funding17: {}, created: s.clock.ticks });
      x.study = { id: 'st3', application: 'cert1', program: C.id, progress: 10, payer: 'self', status: 'active', research: 0, grades: 70, badTerms: 0 };
      const old = JSON.parse(JSON.stringify(s)); delete old.pins27537;
      const life = parseLife(JSON.stringify(old)); s = life;
      const months = prog16(C.id).months;
      s.pending = []; advanceMonth(); s.pending = []; if ($('#modal').open) closeModal();
      return { id: C.id, months, pins: life.pins27537, alive: !!path16().study, progress: path16().study && path16().study.progress };
    } catch (e) { return { error: String(e.message || e).slice(0, 200) }; }
  });
  check(!r.error && r.months === 12 && keys(r.pins).length === 0, 'сертификат (it): срок 12 не менялся — пина 9 мес. нет', r);
  check(!r.error && r.alive && r.progress > 10 && r.progress <= 12, 'сертификат 10/12 за месяц не заканчивается досрочно', r);

  // близкий, который учится (bio27.study, family27.js): с 40/48 до 275.37 — не получает диплом сразу; начатое после — по новому сроку
  await startLife('it');
  r = await ev(pg, () => {
    try {
      const P = programs16.find(p => p.country === 'it' && p.level === 'bachelor' && p.field !== 'medicine');
      const mk = (progress) => { const m = s.people.find(p => p.bio27 && kin27(p)); m.age = 40; m.alive = true; m.country = 'it'; m.privateCash = 1e9; m.bio27.study = { program: P.id, progress }; m.bio27.education = []; return m.id; };
      const id = mk(40);
      const old = JSON.parse(JSON.stringify(s)); delete old.pins27537;
      const life = parseLife(JSON.stringify(old)); s = life;
      const m = s.people.find(p => p.id === id);
      const pinned = m.bio27.study.months27537;
      familyState27().last = -1; familyMonth27();
      const afterOld = { alive: !!m.bio27.study, progress: m.bio27.study && m.bio27.study.progress, edu: m.bio27.education.length };
      // начатая после 275.37: пина нет, по новому сроку 36 заканчивается
      m.bio27.study = { program: P.id, progress: 36 }; m.bio27.education = [];
      familyState27().last = -1; s.clock.ticks++; familyMonth27();
      return { pinned, afterOld, fresh: { alive: !!m.bio27.study, edu: m.bio27.education.length }, P: P.id };
    } catch (e) { return { error: String(e.message || e).slice(0, 300) }; }
  });
  check(!r.error && r.pinned === 48, 'близкий: прежний срок 48 записан в его учёбу при чтении старого сохранения', r);
  check(!r.error && r.afterOld.alive && r.afterOld.edu === 0 && r.afterOld.progress === 41, 'близкий 40/48: за месяц диплома нет, учёба идёт', r);
  check(!r.error && !r.fresh.alive && r.fresh.edu === 1, 'близкий, начавший после 275.37: 36/36 — диплом по новому сроку', r);

  // продолжение за близкого, учившегося по прежнему сроку: пройденное и срок — 40 из 48, а не 35 из 36
  await startLife('it');
  r = await ev(pg, () => {
    try {
      const P = programs16.find(p => p.country === 'it' && p.level === 'bachelor' && p.field !== 'medicine' && p.city === residenceCity());
      s.cash = c().cost * 40; s.age = 22; s.birthYear = s.year - 22;
      const run = (tr) => { const x = path16(); x.study = null; x.applications = []; x.transfer = null; s.pins27537 = {}; const ok = startContinueStudy274(tr, false); return { ok, progress: x.study && x.study.progress, months: x.study && prog16(x.study.program).months, pins: Object.assign({}, s.pins27537) }; };
      return { P: P.id, pinned: run({ program: P.id, progress: 40, months27537: 48 }), fresh: run({ program: P.id, progress: 40 }) };
    } catch (e) { return { error: String(e.message || e).slice(0, 300) }; }
  });
  check(!r.error && r.pinned.ok && r.pinned.progress === 40 && r.pinned.months === 48, 'продолжение за близкого с 40/48: пройдено 40, срок 48', r);
  check(!r.error && r.fresh.ok && r.fresh.months === 36 && r.fresh.progress === 35 && keys(r.fresh.pins).length === 0, 'продолжение без прежнего срока: по новому 36 (пройдено не больше 35), привязки нет', r);

  // список каталога и карточка: срок программы с живой учёбой — прежний
  await startLife('it');
  r = await ev(pg, () => {
    try {
      const P = programs16.find(p => p.country === 'it' && p.level === 'bachelor' && p.field !== 'medicine' && p.city === residenceCity());
      const x = path16(); s.cash = c().cost * 40;
      x.applications.push({ id: 'old9', program: P.id, status: 'enrolled', funding17: {}, created: s.clock.ticks });
      x.study = { id: 'st9', application: 'old9', program: P.id, progress: 10, payer: 'self', status: 'active', research: 0, grades: 70, badTerms: 0 };
      const old = JSON.parse(JSON.stringify(s)); delete old.pins27537;
      s = parseLife(JSON.stringify(old));
      const v = path16().view; v.country = 'it'; v.field = P.field; v.level = 'bachelor'; v.city2791 = '';
      const g = catalogGroups2791().find(g => g.u.id === P.university);
      const html = g ? uniCard2791(g) : '';
      return { has48: html.includes(span2791(48)), has36: html.includes(span2791(36)), n: g && g.ps.length };
    } catch (e) { return { error: String(e.message || e).slice(0, 300) }; }
  });
  check(!r.error && r.has48 && !r.has36, 'карточка каталога: у программы с живой учёбой срок 48, как в деталях', r);

  check(errors.length === 0, 'ошибок страницы нет', errors.slice(0, 3));
  await browser.close();
  console.log('\n' + pass + ' ok, ' + fail + ' FAIL');
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
