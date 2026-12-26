// Проверки сборки 556 (клички по странам): животные людей мира, найдёныши, передержка, вязка и собачий парк получают
// клички страны хозяина; таблица «страна → примеры»; без флага — всё побайтово. BASE=1 — без pet556.js (падает).
// Заготовка страницы — из verify3691_tails.js.
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const det = require('./det27567.js');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml' };
const INDEX0 = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const BASE = process.env.BASE === '1';
const NOFILE = INDEX0.replace(/<script src="pet556\.js[^"]*"><\/script>/g, '');
let INDEX = BASE ? NOFILE : INDEX0;
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 1200) : '')); };
const note = t => console.log('     ' + t);
const ev = (pg, fn, arg) => pg.evaluate(fn, arg).catch(e => ({ error: String(e.message || e).slice(0, 800) }));

async function page(browser, { country = 'es', seed = 55601, age = '18', gender = 'f', inf = process.env.INF || '', flag = true, index = null } = {}) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1 });
  await ctx.addInitScript(() => { let d = 1764000000000; Date.now = () => d++; });
  await ctx.addInitScript(inf => { if (inf === 'off') window.__inf294Off = true; }, inf);
  await ctx.route('**/*', r => {
    const u = new URL(r.request().url());
    if (u.hostname !== 'game.local') return r.abort();
    const rel = decodeURIComponent(u.pathname).replace(/^\/+/, '') || 'index.html';
    if (rel === 'index.html') return r.fulfill({ status: 200, body: index || INDEX, headers: { 'content-type': 'text/html' } });
    const f = path.join(ROOT, rel);
    if (!f.startsWith(ROOT) || !fs.existsSync(f)) return r.fulfill({ status: 404, body: '' });
    r.fulfill({ status: 200, body: rel === 'offline-game.js' ? '' : fs.readFileSync(f), headers: { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' } });
  });
  await det.install(ctx);
  if (flag) await ctx.addInitScript(() => { window.__pet556On = true; });
  const pg = await ctx.newPage(); const errors = [], warns = [];
  pg.on('pageerror', e => errors.push(String(e.message)));
  pg.on('console', m => { if (m.type() === 'warning') warns.push(m.text()); });
  await pg.goto('http://game.local/index.html');
  await pg.waitForFunction("typeof start==='function'&&document.querySelector('#country')");
  await pg.evaluate(([seed, country, age, gender]) => {
    try { localStorage.clear(); } catch (e) {}
    s = null; intro();
    const set = (id, v) => { const e = document.getElementById(id); if (e) e.value = v; };
    set('country', country); set('startAge', age); set('gender', gender); set('name', '');
    Math.random = seeded269(seed); if (window.__detBirth) __detBirth();
    start(); if (window.__detAfter) __detAfter();
    try { if (typeof startupNotice180 === 'function' && startupNotice180()) finishStartup180(false); if (typeof tutorialActive180 === 'function' && tutorialActive180()) endTutorial180('skipped'); } catch (e) {}
    if ($('#modal').open) closeModal();
    s.pending = []; s.clock.running = false;
    for (let i = 1; i < 20000; i++) { clearInterval(i); clearTimeout(i); }
    window.save = function () { return true; }; if (typeof flushSave264 === 'function') window.flushSave264 = function () {};
    window.__close = () => { if ($('#modal').open) closeModal(); s.pending = []; };
    window.__room = () => { const g = s.director277?.g; if (g) { g.w = 9; g.mi = 0; g.imp = []; g.calm = -1; } if (s.director277) s.director277.y = null; };
    window.__month = () => {
      __close(); s.clock.running = false; s.illness = null; __room(); advanceMonth(); s.pending = []; if ($('#modal').open) closeModal();
      if (s.clock.yearDue && !s.dead) { try { transact('year', rollYear); } catch (e) { s.clock.yearDue = false; } s.pending = []; if ($('#modal').open) closeModal(); }
    };
    window.__grow = (to = 34) => { const d = to - s.age; s.age = to; s.birthYear = s.year - to; s.health = 90; s.clock.fatigue = 10; for (const p of s.people) p.age += d; ensureRelations(); };
    window.__person = (role, bond = 60, age = s.age, gender) => { const p = person(role, age, gender, s.country); p.city18 = residenceCity(); s.people.push(p); try { enrichPerson(p); } catch (e) {} p.role = role; p.bond = bond; p.age = age; p.alive = true; if (gender) p.gender = gender; if (p.inner) { p.inner.trust = 60; p.inner.strain = 5; } return p; };
    window.__kid = (age = 0, gender = 'f', P = null) => {
      const k = person('Ребенок', age, gender, s.country); k.city18 = residenceCity(); k.country = s.country; k.birth49 = { method: 'birth', parents: ['player', P?.id].filter(Boolean) };
      k.bio27 = k.bio27 || {}; k.bio27.parents = ['player', P?.id].filter(Boolean);
      if (P) k.parentId = P.id; k.bond = 75; s.people.push(k); enrichPerson(k); k.role = 'Ребенок'; k.age = age; k.inner.trust = 70; return k;
    };
    window.__adult = (o = {}) => {
      __grow(o.age || 34);
      s.job = generateJob(); s.job.salary = Math.round(c().wage * (o.salary ?? 1.5));
      s.cash = c().cost * 6;
      try { activateHome(); moveHome('rent', residenceCity(), 'center'); } catch (e) {}
      __close();
      s.cash = c().cost * (o.cashK ?? 3);
      s.pending = []; s.clock.running = false; s.illness = null;
      s.workHours = 40; s.hoursJob = s.job.title;
      const co = company18(); co.months = 24; co.performance = 65; co.finance = 70; co.size = 'medium';
      if (s.character43) s.character43.ids = [];
      return s.job;
    };
    window.__labels = () => [...document.querySelectorAll('#modal button')].filter(b => !b.closest('.modal-closebar38')).map(b => ((typeof optLabel273 === 'function' ? optLabel273(b) : '') || b.childNodes[0]?.textContent?.trim() || b.textContent.trim()));
    window.__click = re => { const b = [...document.querySelectorAll('#modal button')].find(b => re.test((typeof optLabel273 === 'function' ? optLabel273(b) : '') || b.childNodes[0]?.textContent?.trim() || b.textContent.trim())); if (!b) return false; b.click(); return true; };
    window.__modal = () => document.querySelector('#modal')?.innerText || '';
    window.SNAP = () => JSON.stringify(s, (k, v) => k === 'choiceActive' ? undefined : (typeof v === 'number' && !Number.isFinite(v) ? 'N:' + v : v));
    window.__diff = (A, B) => { const a = JSON.parse(A), b = JSON.parse(B), out = []; const walk = (x, y, p) => { if (out.length > 8) return; if (x === y) return; if (typeof x !== 'object' || typeof y !== 'object' || !x || !y) { out.push(p + ': ' + JSON.stringify(x)?.slice(0, 80) + ' → ' + JSON.stringify(y)?.slice(0, 80)); return; } for (const k of new Set([...Object.keys(x), ...Object.keys(y)])) walk(x[k], y[k], p + '.' + k); }; walk(a, b, 's'); return out; };
    window.__rand = () => { let n = 0; const R = Math.random; Math.random = () => { n++; return R(); }; return () => { Math.random = R; return n; }; };
    window.__calm = rand => () => .1 + .89 * rand();
    window.__bad = () => { const bad = []; const seen = new WeakSet(); const walk = (o, p, d) => { if (!o || typeof o !== 'object' || seen.has(o) || d > 60) return; seen.add(o); for (const k of Object.keys(o)) { if (d === 0 && ['log', 'eventAudit05', 'taskArchive05'].includes(k)) continue; const v = o[k]; if (typeof v === 'number' && !Number.isFinite(v)) bad.push(p + '.' + k); else if (v && typeof v === 'object') walk(v, p + '.' + k, d + 1); } }; walk(s, 's', 0); return bad; };
  }, [seed, country, age, gender]);
  return { pg, ctx, errors, warns };
}





const lib = require('./lib/countries.js');
const ver = require('./lib/ver454.js');
(async () => {
  // 0. Файлы.
  const idx = INDEX0, assets = JSON.parse(fs.readFileSync(path.join(ROOT, 'offline-assets.json'), 'utf8'));
  check(/pet556\.js\?v=556/.test(idx) && idx.indexOf('pet556.js') < idx.indexOf('fixes27590-data.js'), 'файлы: pet556.js подключён до fixes27590');
  check(assets.includes('pet556.js'), 'файлы: в офлайн-списке');
  check(ver.cache(fs.readFileSync(path.join(ROOT, 'offline-worker.js'), 'utf8'), 421), 'файлы: кэш не меньше 317.421');
  const browser = await chromium.launch();

  // 1. Без флага — побайтово как без файла.
  {
    const run = async index => {
      const { pg, errors } = await page(browser, { country: 'mx', seed: 55611, flag: false, index });
      const r = await ev(pg, () => {
        __adult({ age: 40 });
        const M = __person('Мать', 60, 62, 'f'); M.privateCash = 1e9;
        for (let i = 0; i < 6; i++) chooseNPCPet58(M);
        makeSittingOffer38(__person('Друг', 70, 30, 'm'));
        suggestPetName182('cat', 'm');
        completePet38({ id: 'cmd-556', country: s.country, payload: { kind: 'dog' } });
        for (let i = 0; i < 24 && !s.dead; i++) __month();
        return SNAP().replace(/"savedAt":"[^"]*"/g, '');
      });
      await pg.context().close();
      return { r, errors };
    };
    const a = await run(INDEX0), b = await run(NOFILE);
    if (a.r !== b.r && typeof a.r === 'string') { const i = [...a.r].findIndex((ch, k) => ch !== b.r[k]); note('первое расхождение: ' + a.r.slice(Math.max(0, i - 200), i + 100) + ' ||| ' + b.r.slice(Math.max(0, i - 200), i + 100)); }
    check(typeof a.r === 'string' && a.r === b.r, 'без флага: s побайтово как без pet556.js', a.r?.error || b.r?.error || (typeof a.r === 'string' && a.r.length + ' / ' + b.r.length));
    check(!a.errors.length, 'без флага: ошибок страницы нет', a.errors.slice(0, 3));
  }

  // 2. Таблица по всем странам реестра и пути.
  {
    const { pg, errors } = await page(browser, { country: 'mx', seed: 55621 });
    const t = await ev(pg, () => {
      if (typeof petName556 !== 'function') return { error: 'нет petName556' };
      const rows = [], bad = [], generic = new Set(Object.values(petKinds).flatMap(k => k.names));
      for (const cc of countriesOf()) {
        const ex = [];
        for (const kind of ['cat', 'dog']) for (const sx of ['m', 'f']) {
          const list = [];
          for (let i = 0; i < 60; i++) {
            const n = petName556(kind, sx, cc, 't|' + i);
            const own = (petNamePools182[cc + ':' + kind + ':' + sx] || []).some(([x]) => x === n);
            const other = petNameSex3691(n) === (sx === 'f' ? 'm' : 'f');
            if (!own || other || /^Негр(о|ита|ито)$/.test(n)) bad.push(cc + ':' + kind + ':' + sx + ':' + n);
            if (i < 5) list.push(n);
          }
          ex.push((kind === 'cat' ? 'кошка ' : 'собака ') + sx + ': ' + list.join(', '));
        }
        for (const sx of ['m', 'f']) if (!(petNamePools182[cc + ':rabbit:' + sx] || []).length) bad.push(cc + ':rabbit пуст');
        rows.push(cc + ' | ' + ex.join(' | '));
      }
      // русская семья в Мексике — часть кличек из русского пула, без происхождения — ни одной
      const ru = new Set((petNamePools182['ru:dog:m'] || []).map(x => x[0])), mx = new Set((petNamePools182['mx:dog:m'] || []).map(x => x[0]));
      let fam = 0, plain = 0;
      for (let i = 0; i < 300; i++) {
        const a = petName556('dog', 'm', 'mx', 'r|' + i, { origins: ['русское'] }), b = petName556('dog', 'm', 'mx', 'r|' + i);
        if (!mx.has(a) && ru.has(a)) fam++; if (!mx.has(b)) plain++;
      }
      return { rows, bad: bad.slice(0, 15), n: rows.length, fam, plain };
    });
    if (t.error) check(false, 'таблица: ошибка', t.error);
    else {
      t.rows.forEach(note);
      check(t.n === lib.ALL.length, 'таблица: все страны реестра', t.n);
      check(!t.bad.length, 'таблица: клички из пула своей страны, по полу, без «Негро»', t.bad);
      check(t.fam > 30 && t.plain === 0, 'русская семья в Мексике — часть русских кличек, остальные — никогда', [t.fam, t.plain]);
    }
    const r = await ev(pg, () => {
      __adult({ age: 40 });
      const out = {};
      const pool = (cc, kind) => new Set(['m', 'f'].flatMap(x => (petNamePools182[cc + ':' + kind + ':' + x] || []).map(q => q[0])));
      const okName = (n, cc, kind, sx) => pool(cc, kind).has(n) && petNameSex3691(n) !== (sx === 'f' ? 'm' : 'f');
      // питомец родни — по стране, где живёт родня
      const npc = [];
      for (const cc of ['mx', 'de', 'jp', 'eg']) for (let i = 0; i < 15; i++) {
        const M = __person('Мать', 60, 62, 'f'); M.privateCash = 1e12; M.country = cc; M.origins = [];
        const pet = chooseNPCPet58(M);
        if (!pet || !okName(pet.name, cc, pet.kind, pet.sex38) || !(M.history || []).concat(M.notes || []).every(Boolean)) npc.push(cc + ':' + (pet ? pet.kind + ':' + pet.name + ':' + pet.sex38 : 'нет'));
      }
      out.npc = npc;
      // расход случайных чисел тот же
      const count = on => { window.__pet556On = on; const M = __person('Мать', 60, 62, 'f'); M.privateCash = 1e12; M.country = 'mx'; const stop = __rand(); chooseNPCPet58(M); const n = stop(); window.__pet556On = true; return n; };
      out.draws = [count(false), count(true)];
      // найдёныш без клички
      const take = [];
      for (let i = 0; i < 12; i++) {
        s.pets = []; s.cash = c().cost * 8;
        const kind = i % 2 ? 'cat' : 'dog', id = 'cmd-take' + i;
        completePet38({ id, country: s.country, payload: { kind, source38: 'street' } });
        const p = s.pets.find(p => p.command38 === id);
        if (!p || !okName(p.name, 'mx', kind, p.sex38)) take.push(p ? p.name + ':' + p.sex38 : 'нет');
      }
      out.take = take; s.pets = [];
      // передержка
      const sit = [];
      for (let i = 0; i < 10; i++) {
        petState38().sitting = [];
        const F = __person('Сестра', 70, 30, 'f'); F.country = s.country; F.city18 = residenceCity(); F.privateCash = 1e12;
        const own = chooseNPCPet58(F), q = own && makeSittingOffer38(F);
        if (!q) { sit.push('нет'); continue; }
        if (!okName(q.pet.name, 'mx', q.pet.kind, q.pet.sex38)) sit.push(q.pet.name + ':' + q.pet.sex38);
      }
      out.sit = sit;
      // вязка
      const mate = [];
      for (let i = 0; i < 8; i++) {
        s.cash = c().cost * 8;
        s.pets = [{ id: 'pet-mate' + i, kind: 'dog', name: 'Луна', sex38: 'f', breed38: petBreeds38.find(b => b.kind === 'dog').id, alive: true, months: 30, withYou: 20, bond: 60, life: 180, notes: [], lastCare: -1, breed2738: true, breeding80: { enabled: true, next: 0 } }];
        breedingOffersMonth80();
        const q = s.pets[0].breeding80.offer;
        if (!q || !okName(q.name, 'mx', 'dog', q.sex38)) mate.push(q ? q.name + ':' + q.sex38 : 'нет');
      }
      out.mate = mate; s.pets = [];
      // собачий парк
      const park = [];
      for (let i = 0; i < 10; i++) {
        const P = newOwner499('park|556|' + i, { id: 'd', name: 'Рекс', kind: 'dog' });
        const n = P.dog499?.dog; if (!pool('mx', 'dog').has(n)) park.push(n);
        const e = s.log.find(e => String(e.text).includes(P.name) && /Знакомство/.test(e.title));
        if (e && !String(e.text).includes(n) && /собак/.test(e.text) && T499.dogNames.some(x => String(e.text).includes(x))) park.push('запись: ' + e.text);
      }
      out.park = park; out.restored = T499.dogNames.includes('Шарик');
      // подсказка: пул исчерпан — всё равно клички страны, не общий русский список
      s.pets = [];
      const all = [...pool('ae', 'rabbit')], generic = [];
      for (let i = 0; i < 60; i++) { const n = suggestPetName182('rabbit', 'm', 'ae', all); if (!pool('ae', 'rabbit').has(n)) generic.push(n); }
      out.full = [...new Set(generic)];
      out.kinds = JSON.stringify(petKinds).includes('Мотя');
      return out;
    });
    if (r.error) check(false, 'пути: ошибка', r.error);
    else {
      check(!r.npc.length, 'питомец родни — кличка страны хозяина и по полу (mx, de, jp, eg)', r.npc);
      check(r.draws[0] === r.draws[1], 'питомец родни — расход Math.random тот же', r.draws);
      check(!r.take.length, 'найдёныш без клички — кличка страны', r.take);
      check(!r.sit.length, 'передержка — кличка страны', r.sit);
      check(!r.mate.length, 'вязка — кличка страны', r.mate);
      check(!r.park.length && r.restored, 'собачий парк — собака знакомого с кличкой страны, список восстановлен', r.park);
      check(!r.full.length, 'подсказка при занятом пуле — без общего русского списка', r.full);
      check(r.kinds, 'общие списки petKinds не изменены');
    }
    check(!errors.length, 'пути: ошибок страницы нет', errors.slice(0, 3));
    await pg.context().close();
  }
  await browser.close();
  console.log(`\n${pass} ok, ${fail} FAIL`);
  process.exit(fail ? 1 : 0);
})();
