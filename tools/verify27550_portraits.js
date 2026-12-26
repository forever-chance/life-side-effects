// Проверки сборки 275.50 (fixes27550-data.js, fixes27550.js): девять новых портретов серии 300 (листы владелицы 03.12).
//   node tools/verify27550_portraits.js        BASE=1 — без fixes27550*.js (видно, что ловит прежнее поведение: портретов нет)
// Что проверяется:
// • файлы: 9 × 7 стадий в portraits34/<id>/, fixes27550-data.js и fixes27550.js, строки в offline-assets.json (одна строка, по алфавиту), кэш offline-worker.js;
// • каталог: девять записей полные (portraitComplete34), пол/тон/стиль/волосы допустимые, все 63 картинки грузится, прозрачный фон,
//   по краям кадра полностью прозрачные пиксели (ни верх головы, ни соседняя ячейка не обрезаны), id не повторяются;
// • стадии по возрасту: у каждого из трёх ровно своя стадия на 0, 2, 3, 5, 6, 9, 10, 15, 16, 39, 40, 59, 60, 90; ребёнку до 16 никогда не отдаётся «16–39» и старше;
//   новые портреты не доноры подмены 'o' (portraitDonorSkip27538, portraitTeenSkip27540): у прежних портретов серий 162–164 картинки детства те же;
// • старое сохранение: люди, у которых портрет уже есть (набор из прежней жизни, записанный без новых файлов), после ensurePortraits33 остаются с теми же портретами;
//   новые люди (без портрета) получают портрет из пула, и среди них встречаются все три новых (по полу: braids и blonde — женщины, curly — мужчины);
// • случайные числа игры не тратятся (Math.random на время проверки бросает ошибку); ошибок на странице нет.
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png' };
const INDEX = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const BASE = process.env.BASE === '1';
const IDS = ['portrait-za-300-1-1', 'portrait-eg-300-1-2', 'portrait-nl-300-1-3', 'portrait-no-300-1-4', 'portrait-fr-300-1-5', 'portrait-tr-300-1-6', 'portrait-es-300-1-7', 'portrait-it-300-1-8', 'portrait-rs-300-1-9'];
// 275.58: седьмой–девятый — перерисовки старых portrait-1-01, 1-08, 1-03: картинки в их папках, записи — псевдонимы (portraitAliases114), новым людям не выдаются
const ALIAS = { 'portrait-es-300-1-7': 'portrait-1-01', 'portrait-it-300-1-8': 'portrait-1-08', 'portrait-rs-300-1-9': 'portrait-1-03' };
const DIR = id => ALIAS[id] || id;
const NEW = IDS.filter(id => !ALIAS[id]);
const STAGES = ['baby', 'toddler', 'child', 'teen', 'adult', 'mature', 'senior'];
let pass = 0, fail = 0;
const check = (label, ok, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 700) : '')); };
const ver = v => String(v).split('.').map(Number).reduce((a, n, i) => a + (n || 0) / Math.pow(1000, i), 0);

async function openPage(browser, noNew) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1 });
  await ctx.addInitScript(inf => { if (inf === 'off') window.__inf294Off = true; }, process.env.INF || ''); /* 294: INF=off — без индекса цен и вклада */
  await ctx.route('**/*', r => {
    const u = new URL(r.request().url());
    if (u.hostname !== 'game.local') return r.abort();
    const rel = decodeURIComponent(u.pathname).replace(/^\/+/, '') || 'index.html';
    const f = path.join(ROOT, rel);
    if (!f.startsWith(ROOT) || !fs.existsSync(f)) return r.fulfill({ status: 404, body: '' });
    const body = rel === 'offline-game.js' ? '' : rel === 'index.html' && noNew ? INDEX.replace(/<script src="fixes27550(-data)?\.js[^"]*"><\/script>/g, '') : fs.readFileSync(f);
    r.fulfill({ status: 200, body, headers: { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' } });
  });
  const pg = await ctx.newPage();
  const errors = [];
  pg.on('pageerror', e => errors.push(String(e.message) + ' @ ' + String(e.stack || '').split('\n').slice(1, 3).join(' | ')));
  await pg.goto('http://game.local/index.html');
  await pg.waitForFunction("typeof start==='function'&&document.querySelector('#country')");
  await pg.evaluate(() => {
    for (const [k, v] of [['startAge', '30'], ['country', 'nl']]) { const e = document.getElementById(k); if (!e) continue; e.value = v; e.dispatchEvent(new Event('change', { bubbles: true })); }
    [...document.querySelectorAll('button')].find(b => /Родиться/.test(b.textContent)).click();
  });
  await pg.waitForFunction("typeof s!=='undefined'&&s&&s.clock");
  await pg.evaluate(() => {
    try { if (typeof startupNotice180 === 'function' && startupNotice180()) finishStartup180(false); if (typeof tutorialActive180 === 'function' && tutorialActive180()) endTutorial180('skipped'); } catch (e) {}
    if ($('#modal').open) closeModal();
    s.pending = []; s.clock.running = false;
    window.save = function () {}; if (typeof flushSave264 === 'function') window.flushSave264 = function () {};
  });
  return { pg, errors };
}

(async () => {
  const browser = await chromium.launch();

  // файлы
  const files = IDS.flatMap(id => STAGES.map(st => `portraits34/${DIR(id)}/${st}.webp`));
  if (!BASE) {
    check('63 файла портретов на месте', files.every(f => fs.existsSync(path.join(ROOT, f)) && fs.statSync(path.join(ROOT, f)).size > 5000), files.filter(f => !fs.existsSync(path.join(ROOT, f))));
    const assets = fs.readFileSync(path.join(ROOT, 'offline-assets.json'), 'utf8'), list = JSON.parse(assets);
    check('offline-assets.json: 63 картинки и оба скрипта, одна строка, по алфавиту, без пробелов',
      files.every(f => list.includes(f)) && !Object.keys(ALIAS).some(id => list.some(f => f.includes(id + '/'))) && list.includes('fixes27550.js') && list.includes('fixes27550-data.js') && !/\s/.test(assets) && JSON.stringify(list) === JSON.stringify([...list].sort()));
    const m = /'life-offline-(3\d\d|[\d.]+)'/.exec(fs.readFileSync(path.join(ROOT, 'offline-worker.js'), 'utf8'));
    check('кэш life-offline не ниже 287.4', !!m && ver(m[1]) >= ver('287.4'), m && m[1]);
    for (const f of ['fixes27550.js', 'fixes27550-data.js']) check('без lookbehind: ' + f, !/\(\?<[!=]/.test(fs.readFileSync(path.join(ROOT, f), 'utf8')));
    const idx = INDEX;
    check('index.html: data после portrait-art237.js и до portraits33.js, fixes27550.js после fixes27540.js',
      idx.indexOf('portrait-art237.js') < idx.indexOf('fixes27550-data.js') && idx.indexOf('fixes27550-data.js') < idx.indexOf('portraits33.js') && idx.indexOf('fixes27540.js') < idx.indexOf('fixes27550.js'));
    check('CLAUDE.md и CHANGES-275.txt: 275.50, 275.51, 275.55–275.58', /275\.58/.test(fs.readFileSync(path.join(ROOT, 'docs/CLAUDE-full.md'), 'utf8')) && /^СБОРКА 275\.58/m.test(fs.readFileSync(path.join(ROOT, 'CHANGES-275.txt'), 'utf8')));
  }

  // «старое сохранение»: жизнь без новых файлов, у людей портреты назначены
  const old = await openPage(browser, true);
  const saved = await old.pg.evaluate(() => {
    const people = [];
    for (let i = 0; i < 60; i++) people.push({ id: 'old' + i, name: 'Старый ' + i, gender: i % 2 ? 'f' : 'm', role: 'Друг', age: 20 + (i % 50), country: 'nl', city: 'Амстердам', origins: [] });
    s.people = (s.people || []).concat(people);
    ensurePortraits33();
    return JSON.parse(JSON.stringify({ people: s.people, me: s.portrait33, seed: s.visualSeed33 }));
  });
  check('прежняя жизнь собрана без новых портретов', saved.people.length >= 60 && saved.people.every(p => p.portrait33 && p.portrait33.id) && !saved.people.some(p => IDS.includes(p.portrait33.id)));
  await old.pg.context().close();

  const cur = await openPage(browser, BASE);
  const t = await cur.pg.evaluate(({ IDS, STAGES, saved, ALIAS }) => {
    const DIR = id => ALIAS[id] || id;
    const rnd = Math.random; Math.random = () => { throw new Error('random'); };
    const out = { present: IDS.map(id => !!portraitCatalog33.find(a => a.id === id)) };
    try {
      const byId = Object.fromEntries(portraitCatalog33.map(a => [a.id, a]));
      out.dupes = portraitCatalog33.length - new Set(portraitCatalog33.map(a => a.id)).size;
      if (!IDS.every(id => byId[id])) return out;
      out.bad = [];
      for (const id of IDS) {
        const a = byId[id];
        if (!portraitComplete34(a)) out.bad.push([id, 'incomplete']);
        if (!['f', 'm'].includes(a.presentation) || !['light', 'medium', 'deep'].includes(a.tone) || a.style !== 'varied' || !['dark', 'blond', 'brown', 'red'].includes(a.naturalHair) || a.minAge !== 0) out.bad.push([id, 'fields']);
        for (const st of STAGES) if (a.ages[st] !== `portraits34/${DIR(id)}/${st}.webp` || (st === 'adult' && a.file !== a.ages[st])) out.bad.push([id, st, 'path']);
        if (!a.origins100 || !Object.keys(a.origins100).length) out.bad.push([id, 'origins']);
        if (!!ALIAS[id] !== portraitAliases114.has(id)) out.bad.push([id, 'alias']);
      }
      // стадии по возрасту
      out.stage = [];
      const stageOf = age => age >= 60 ? 'senior' : age >= 40 ? 'mature' : age >= 16 ? 'adult' : age >= 10 ? 'teen' : age >= 6 ? 'child' : age >= 3 ? 'toddler' : 'baby';
      for (const id of IDS) for (const age of [0, 2, 3, 5, 6, 9, 10, 12, 15, 16, 39, 40, 59, 60, 90]) {
        const e = { id: 'p' + age, name: 'Ч' + age, age, portrait33: { id } };
        const got = portraitImage34(e);
        // 275.54: у za-300-1-1 «6–9» и «10–15» на вид 14 и 17 — таблица 275.49 отдаёт ей свою младшую стадию (в IDS других строк нет)
        const row = typeof portraitAges27549 !== 'undefined' && portraitAges27549[DIR(id)], st = stageOf(age), mode = row && row[st];
        if (mode !== 'o' && got !== `portraits34/${DIR(id)}/${mode ? mode : st}.webp`) out.stage.push([id, age, got]);
      }
      // 275.55: седьмой портрет (южная Европа) виден в галерее создания жизни во всех подходящих странах
      // 275.58: псевдонимы не в галерее создания жизни и не в пуле новых людей; старые 1-01, 1-08, 1-03 — в обоих
      out.aliasPool = Object.keys(ALIAS).filter(id => creationPool36 && portraitCatalog33.filter(portraitAssignable114).some(a => a.id === id));
      out.oldPool = Object.values(ALIAS).filter(id => !portraitCatalog33.filter(portraitAssignable114).some(a => a.id === id));
      out.skipTables = IDS.every(id => portraitDonorSkip27538.includes(id) && portraitTeenSkip27540.includes(id));
      // у уже существующих портретов списки доноров подмены не выросли: новых среди них нет
      out.newDonors = portraitCatalog33.filter(a => !IDS.includes(a.id) && !Object.values(ALIAS).includes(a.id)).filter(a => [...portraitDonors27538(a), ...portraitTeenDonors27540(a)].some(d => IDS.includes(d.id))).map(a => a.id);
      // ребёнку до 16 никогда не «16–39» и старше — у каждого портрета каталога
      const adultFiles = new Set(); for (const a of portraitCatalog33) for (const st of ['adult', 'mature', 'senior']) adultFiles.add(a.ages[st]);
      out.kidAdult = 0;
      for (const a of portraitCatalog33) for (let age = 0; age < 16; age++) { if (adultFiles.has(portraitImage34({ id: 'x' + age, name: 'Н' + age, age, portrait33: { id: a.id } }))) out.kidAdult++; }
      // старое сохранение
      s.people = JSON.parse(JSON.stringify(saved.people)); s.portrait33 = saved.me; s.visualSeed33 = saved.seed;
      const before = Object.fromEntries(saved.people.map(p => [p.id, p.portrait33.id]));
      ensurePortraits33(); ensurePortraits33();
      out.changed = s.people.filter(p => before[p.id] && p.portrait33.id !== before[p.id]).map(p => p.id);
      out.meSame = JSON.stringify(s.portrait33) === JSON.stringify(saved.me);
      // новые люди без портрета
      const got = {};
      for (let i = 0; i < 1500; i++) {
        const p = { id: 'new' + i, name: 'Новый ' + i, gender: i % 2 ? 'f' : 'm', role: 'Знакомый', age: 25, country: 'nl', city: 'Амстердам', origins: [] };
        s.people.push(p); assignPortrait33(p);
        const id = p.portrait33 && p.portrait33.id; got[id] = (got[id] || 0) + 1;
        if (IDS.includes(id) && byId[id].presentation !== p.gender) out.genderBad = (out.genderBad || []).concat(id);
      }
      out.got = IDS.map(id => got[id] || 0);
      out.gotOld = Object.values(ALIAS).map(id => got[id] || 0);
      out.oldKept = s.people.filter(p => before[p.id]).every(p => p.portrait33.id === before[p.id]);
    } catch (e) { out.err = String(e && e.message || e); }
    Math.random = rnd;
    return out;
  }, { IDS, STAGES, saved, ALIAS });
  if (BASE) {
    check('BASE: новых портретов в каталоге нет', t.present.every(x => !x), t.present);
  } else {
    check('девять записей в каталоге', t.present.every(Boolean), t.present);
    check('id каталога не повторяются', t.dupes === 0, t.dupes);
    check('записи полные: поля, пути стадий, происхождение', !(t.bad || []).length, t.bad);
    check('картинка по возрасту — своя стадия (9 портретов × 15 возрастов)', !(t.stage || []).length, t.stage);
    check('новые портреты в portraitDonorSkip27538 и portraitTeenSkip27540, ни у одного прежнего портрета они не доноры (картинки детства старых людей прежние)', t.skipTables === true && !t.newDonors.length, [t.skipTables, t.newDonors]);
    check('275.58: псевдонимы es-300-1-7, it-300-1-8, rs-300-1-9 не выдаются; 1-01, 1-08, 1-03 выдаются', Array.isArray(t.aliasPool) && !t.aliasPool.length && !t.oldPool.length, [t.aliasPool, t.oldPool]);
    check('ребёнку до 16 никогда «16–39» и старше (весь каталог)', t.kidAdult === 0, t.kidAdult);
    check('старое сохранение: портреты людей не изменились', Array.isArray(t.changed) && !t.changed.length && t.oldKept === true && t.meSame === true, [t.changed, t.oldKept, t.meSame]);
    check('новые люди получают шесть новых портретов и 1-01, 1-08, 1-03, псевдонимов — нет, по полу', Array.isArray(t.got) && t.got.every((n, i) => ALIAS[IDS[i]] ? n === 0 : n > 0) && t.gotOld.every(n => n > 0) && !t.genderBad, [t.got, t.gotOld, t.genderBad]);
    check('без ошибок в проверке (и без случайных чисел игры)', !t.err, t.err);

    // картинки грузятся, фон прозрачный, края кадра чистые
    const img = await cur.pg.evaluate(async files => {
      const out = [];
      for (const f of files) {
        const r = await new Promise(res => { const i = new Image(); i.onload = () => res(i); i.onerror = () => res(null); i.src = f; });
        if (!r) { out.push([f, 'не загрузилась']); continue; }
        const c = document.createElement('canvas'); c.width = r.naturalWidth; c.height = r.naturalHeight;
        const x = c.getContext('2d'); x.drawImage(r, 0, 0);
        const d = x.getImageData(0, 0, c.width, c.height).data, w = c.width, h = c.height;
        let edge = 0, transp = 0;
        for (let i = 0; i < w * h; i++) { const a = d[i * 4 + 3]; if (a === 0) transp++; const xx = i % w, yy = (i / w) | 0; if ((xx === 0 || yy === 0 || xx === w - 1 || yy === h - 1) && a > 24) edge++; }
        out.push([f, w, h, edge, Math.round(100 * transp / (w * h))]);
      }
      return out;
    }, files);
    check('63 картинки грузится, размеры 200–500 пикселей', img.every(r => r.length === 5 && r[1] >= 200 && r[1] <= 500 && r[2] >= 280 && r[2] <= 500), img.filter(r => r.length !== 5 || r[1] < 200 || r[1] > 500 || r[2] < 280 || r[2] > 500));
    check('края кадра прозрачные (верх головы и соседняя ячейка не обрезаны)', img.every(r => r[3] === 0), img.filter(r => r[3] !== 0));
    check('фон прозрачный (не меньше 12% кадра)', img.every(r => r[4] >= 12), img.filter(r => r[4] < 12));
  }
  check('ошибок на странице нет', !cur.errors.length, cur.errors);
  console.log(`\n${pass} ok, ${fail} FAIL`);
  await browser.close();
  process.exit(fail ? 1 : 0);
})();
