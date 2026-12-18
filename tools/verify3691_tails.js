// Проверки сборки 369.1 (хвосты сверки №21): пол питомца по кличке и кличка по полу; причина отмены свадьбы пары одного
// пола; «Итоги года» — гражданский союз и отменённая свадьба; «Как стать · Учитель начальных классов» видит засчитанную
// стажировку; одна причина «в лагере» у поездки. Заготовка страницы — из verify369_world.js. BASE=1 — без fixes3691.js (падает).
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const det = require('./det27567.js');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml' };
const INDEX0 = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const BASE = process.env.BASE === '1';
const INDEX = BASE ? INDEX0.replace(/<script src="fixes3691\.js[^"]*"><\/script>/g, '') : INDEX0;
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 1200) : '')); };
const note = t => console.log('     ' + t);
const ev = (pg, fn, arg) => pg.evaluate(fn, arg).catch(e => ({ error: String(e.message || e).slice(0, 800) }));

async function page(browser, { country = 'es', seed = 27580, age = '18', gender = 'f', inf = process.env.INF || '' } = {}) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1 });
  await ctx.addInitScript(() => { let d = 1764000000000; Date.now = () => d++; });
  await ctx.addInitScript(inf => { if (inf === 'off') window.__inf294Off = true; }, inf);
  await ctx.route('**/*', r => {
    const u = new URL(r.request().url());
    if (u.hostname !== 'game.local') return r.abort();
    const rel = decodeURIComponent(u.pathname).replace(/^\/+/, '') || 'index.html';
    if (rel === 'index.html') return r.fulfill({ status: 200, body: INDEX, headers: { 'content-type': 'text/html' } });
    const f = path.join(ROOT, rel);
    if (!f.startsWith(ROOT) || !fs.existsSync(f)) return r.fulfill({ status: 404, body: '' });
    r.fulfill({ status: 200, body: rel === 'offline-game.js' ? '' : fs.readFileSync(f), headers: { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' } });
  });
  await det.install(ctx);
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




(async () => {
  const browser = await chromium.launch();
  // 1. Питомцы: кличка по полу, пол по кличке.
  {
    const { pg, errors } = await page(browser, { country: 'ru', seed: 36911 });
    const r = await ev(pg, () => {
      __adult({ age: 40 });
      const out = {};
      const bad = (n, sx) => { const m = typeof petNameSex3691 === 'function' ? petNameSex3691(n) : ({ 'Фрида': 'f', 'Луна': 'f', 'Нора': 'f', 'Кнопка': 'f', 'Буся': 'f', 'Ириска': 'f', 'Булка': 'f', 'Плюшка': 'f', 'Клякса': 'f', 'Марс': 'm', 'Бруно': 'm', 'Арчи': 'm', 'Бублик': 'm', 'Шпрот': 'm', 'Ватсон': 'm', 'Пончик': 'm' })[n]; return m && m !== sx; };
      // a) подсказка клички: много бросков, в т. ч. пул без своих кличек (кролик, Казахстан), — ни одной клички другого пола
      const wrong = [];
      for (const [kind, cc] of [['cat', 'ru'], ['dog', 'ru'], ['rabbit', 'ru'], ['cat', 'kz'], ['cat', 'de']])
        for (const sx of ['m', 'f']) for (let i = 0; i < 120; i++) { const n = suggestPetName182(kind, sx, cc); if (bad(n, sx)) wrong.push(kind + ':' + cc + ':' + sx + ':' + n); }
      out.wrong = [...new Set(wrong)].slice(0, 12);
      // b) один бросок на подсказку
      const stop = __rand(); suggestPetName182('cat', 'm', 'ru'); out.draws = stop();
      // c) новый питомец без пола: пол по кличке; существующий — хранимый пол не меняется
      const P = (name, sex) => { const p = { id: 'pet-t' + name + (sex || ''), kind: 'cat', name, alive: true, months: 12, notes: [], life: 200, bond: 30, lastCare: -1 }; if (sex) p.sex38 = sex; s.pets.push(p); return p; };
      const a = P('Фрида'), b = P('Бруно'), c0 = P('Фрида', 'm'), d = P('Мотя');
      ensurePets38();
      out.sex = [a.sex38, b.sex38, c0.sex38, ['f', 'm'].includes(d.sex38)];
      s.pets = s.pets.filter(p => !/^pet-t/.test(p.id));
      // d) adoptPet по команде (engine05): кличка «Нора», пол бросался отдельно — по кличке
      const t = { id: 'cmd-t3691', country: s.country, payload: { kind: 'cat', name: 'Нора' } };
      s.cash = c().cost * 5; const ok = completePet38(t); const np = s.pets.find(p => p.command38 === 'cmd-t3691');
      out.cmd = { ok, sex: np?.sex38 };
      // e) питомец близкого (estates58): все клички с явным родом — того же пола
      const mis = [];
      for (let i = 0; i < 60; i++) { const M = __person('Мать', 60, 50, 'f'); M.privateCash = 1e9; M.country = s.country; const pet = chooseNPCPet58(M); if (pet && bad(pet.name, pet.sex38)) mis.push(pet.name + ':' + pet.sex38); }
      out.npc = mis;
      return out;
    });
    if (r.error) check(false, 'питомцы: ошибка', r.error);
    else {
      check(!r.wrong.length, 'питомцы: подсказка клички — без кличек другого пола', r.wrong);
      check(r.draws === 1, 'питомцы: подсказка — один бросок Math.random', r.draws);
      check(r.sex[0] === 'f' && r.sex[1] === 'm' && r.sex[2] === 'm' && r.sex[3], 'питомцы: новый без пола — по кличке (Фрида — самка, Бруно — самец), хранимый пол не меняется', r.sex);
      check(r.cmd.ok && r.cmd.sex === 'f', 'питомцы: «Нора» по команде — самка', r.cmd);
      check(!r.npc.length, 'питомцы: питомец близкого — пол по кличке', r.npc);
    }
    check(!errors.length, 'питомцы: ошибок страницы нет', errors.slice(0, 3));
    await pg.context().close();
  }
  // 2. Отмена свадьбы пары одного пола — с причиной; 3. «Итоги года»: союз и отменённая свадьба.
  {
    const { pg, errors } = await page(browser, { country: 'ru', seed: 36912 });
    const r = await ev(pg, () => {
      __adult({ age: 40 });
      const mk = (role, g) => { const p = __person(role, 70, 34, g); p.country = s.country; p.city18 = residenceCity(); return p; };
      const A = mk('Сестра', 'f'), B = mk('Партнёр близкого', 'f');
      adultState55(A).partner = B.id; adultState55(B).partner = A.id;
      const z = socialFix270(); const w = { id: 'w3691', host: A.id, partner: B.id, planned: s.clock.ticks - 4, due: s.clock.ticks, status: 'planned', invite: 'q3691', delays: 0 };
      z.weddings.push(w);
      const q = { id: 'q3691', title: 'Свадьба · ' + A.name, status: 'offered', kind: 'wedding' };
      marrySoc270(A, B, w, q);
      const rec = s.log.find(e => e.title === 'Свадьба · ' + A.name);
      const out = { status: w.status, rec: rec?.text || '' };
      // итоги года: запись за прошлый год жизни
      const C = mk('Подруга', 'f'), D = mk('Друг', 'm');
      s.log.unshift({ age: s.age - 1, year: s.year, title: 'Свадьба · ' + C.name, text: C.name + ' и Ольга заключили гражданский союз.', tag: 'Жизнь близких', major: false });
      s.log.unshift({ age: s.age - 1, year: s.year, title: 'Свадьба · ' + D.name, text: D.name + ' и Анна поженились.', tag: 'Жизнь близких', major: false });
      out.union = phrase277({ t: 'Свадьба · ' + C.name, x: 'f', w: C.id })?.text || null;
      out.off = phrase277({ t: 'Свадьба · ' + A.name, x: 'f', w: A.id });
      out.wed = phrase277({ t: 'Свадьба · ' + D.name, x: 'm', w: D.id })?.text || null;
      out.names = [A.name, C.name, D.name];
      return out;
    });
    if (r.error) check(false, 'свадьбы: ошибка', r.error);
    else {
      check(r.status === 'cancelled' && /^Свадьбы не будет: в России брак для пары одного пола не заключают\.$/.test(r.rec), 'отмена свадьбы пары одного пола — с причиной по закону', r);
      check(r.union === r.names[1] + ' заключила гражданский союз', 'итоги года: гражданский союз — «заключила гражданский союз»', r.union);
      check(r.off === null, 'итоги года: отменённая свадьба — не «вышла замуж»', r.off);
      check(r.wed === r.names[2] + ' женился', 'итоги года: обычная свадьба — как была', r.wed);
    }
    check(!errors.length, 'свадьбы: ошибок страницы нет', errors.slice(0, 3));
    await pg.context().close();
  }
  // 4. «Как стать · Учитель начальных классов» (Германия): стажировка засчитана need305 — шаг пройден. 5. Лагерь — одна причина.
  {
    const { pg, errors } = await page(browser, { country: 'de', seed: 36913 });
    const r = await ev(pg, () => {
      s.age = 36; s.cash = 1e7; s.job = null; s.illness = null; const out = {};
      const kid = __kid(10, 'm'); familyState27();
      const draft = { country: s.country, city: cities[s.country].find(c => c !== residenceCity()), days: 7, comfort: 'standard', party53: [kid.id], pay53: 'all' };
      out.camp = bookCamp54(kid.id, 'domestic', s.country);
      out.all = travelWhy52(draft); out.why = out.all.filter(w => /лагер/.test(w));
      __adult({ age: 36 });
      const st = () => { const S = steps321('primaryteacher', 'de'); return S && S.list.filter(q => q.k === 'resid').map(q => q.state + ':' + (q.note || '')); };
      out.before = st();
      const x = path16(); (x.resid305done ??= {}).teacher = { de: s.clock.ticks - 1 };
      out.done = teacherDone369('de'); out.need = need305(profession16('primaryteacher'), 'de');
      out.after = st();
      return out;
    });
    if (r.error) check(false, 'путь и лагерь: ошибка', r.error);
    else {
      check(r.done && r.need == null && r.after && r.after.length && r.after.every(t => t.startsWith('done')), 'Как стать: засчитанная стажировка — пройдена', r);
      check(r.camp && r.why.length === 1, 'поездка в месяц лагеря — одна причина', r);
    }
    check(!errors.length, 'путь и лагерь: ошибок страницы нет', errors.slice(0, 3));
    await pg.context().close();
  }
  await browser.close();
  console.log(`\n${pass} ok, ${fail} FAIL`);
  process.exit(fail ? 1 : 0);
})();
