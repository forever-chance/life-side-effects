// Проверки сборки 373 «Сверка №22» (fixes373-data.js, fixes373.js; точечно — elder311-data.js, finale309-data.js,
// fertility335.js; тесты прежних сборок).
//   node tools/verify373_sverka.js            — с индексом цен 294
//   INF=off node tools/verify373_sverka.js    — без индекса
//   BASE=1 — index.html без fixes373*.js и данные сборки 372 (git show REF, по умолчанию cff6a45d): проверки падают.
//   ONLY=0,2 — только эти разделы.
// Игра раздаётся с диска, сервер не нужен; детерминизм — tools/det27567.js с зерном.
//  0. Подключение: порядок (после prof371.js, перед fixes27590-data.js), офлайн-список, кэш 317.139, ?v, text_audit
//     LIVE_DATA, order_check, без Math.random и lookbehind, CLAUDE.md.
//  1. Данные: уверенность у kz и ke — той же азбукой, что у 25 стран (elder311, finale309 и все таблицы с c:'…');
//     yo_fix — замен нет.
//  2. Проекты у коллег: у всех профессий игры — три названия в projectCatalog32 (заглушки нет), у профессий шага 4 —
//     итог проекта; приглашение коллеги школьного психолога — проект из таблицы.
//  3. Мастер-класс: круг направления пуст, наставник по этому делу живёт в вашем городе — приглашает он, новых людей нет.
//  4. Детская студия: пьеса прерванной постановки другой студии второй раз не выбирается.
//  5. «Живут одной семьёй»: пара одного пола в России — не брак (npcMarried54 не ставится), в Нидерландах — брак;
//     пара мужчины и женщины — как раньше.
//  6. Отрисовка не пишет, ход месяца без NaN и ошибок (ke, ru).
const fs = require('fs'), path = require('path');
const { execSync } = require('child_process');
const { chromium } = require('playwright');
const det = require('./det27567.js');
const ROOT = path.resolve(__dirname, '..');
const BASE = process.env.BASE === '1', REF = process.env.REF || 'cff6a45d';
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml' };
const D = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const git = f => { try { return execSync('git -C ' + JSON.stringify(ROOT) + ' show ' + REF + ':' + f, { encoding: 'utf8', maxBuffer: 64 << 20, stdio: ['ignore', 'pipe', 'ignore'] }); } catch (e) { return null; } };
const OLD = BASE ? { 'elder311-data.js': git('elder311-data.js'), 'finale309-data.js': git('finale309-data.js'), 'fertility335.js': git('fertility335.js') } : {};
const FILE = f => (BASE && OLD[f]) || D(f);
const INDEX0 = D('index.html');
const INDEX = BASE ? INDEX0.replace(/<script src="fixes373(-data)?\.js[^"]*"><\/script>/g, '') : INDEX0;
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 1400) : '')); };
const ev = (pg, fn, arg) => pg.evaluate(fn, arg).catch(e => ({ error: String(e.message || e).slice(0, 800) }));
const ONLY = process.env.ONLY ? new Set(process.env.ONLY.split(',')) : null;
const want = n => !ONLY || ONLY.has(String(n));

async function page(browser, { country = 'ru', seed = 373, gender = 'f', age = 30 } = {}) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1 });
  await ctx.addInitScript(inf => { if (inf === 'off') window.__inf294Off = true; }, process.env.INF || '');
  await ctx.route('**/*', r => {
    const u = new URL(r.request().url());
    if (u.hostname !== 'game.local') return r.abort();
    const rel = decodeURIComponent(u.pathname).replace(/^\/+/, '') || 'index.html';
    if (rel === 'index.html') return r.fulfill({ status: 200, body: INDEX, headers: { 'content-type': 'text/html' } });
    const f = path.join(ROOT, rel);
    if (!f.startsWith(ROOT) || !fs.existsSync(f)) return r.fulfill({ status: 404, body: '' });
    const body = rel === 'offline-game.js' ? '' : (BASE && OLD[rel]) ? OLD[rel] : fs.readFileSync(f);
    r.fulfill({ status: 200, body, headers: { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' } });
  });
  await det.install(ctx, { seed });
  const pg = await ctx.newPage(); const errors = [];
  pg.on('pageerror', e => errors.push(String(e.message)));
  await pg.goto('http://game.local/index.html');
  await pg.waitForFunction("typeof start==='function'&&document.querySelector('#country')");
  await pg.evaluate(([seed, country, gender, age]) => {
    try { localStorage.clear(); } catch (e) {}
    s = null; intro();
    const set = (id, v) => { const e = document.getElementById(id); if (e) e.value = v; };
    set('country', country); set('startAge', '18'); set('gender', gender); set('name', '');
    if (window.__detBirth) __detBirth(seed);
    start(); if (window.__detAfter) __detAfter();
    try { if (typeof startupNotice180 === 'function' && startupNotice180()) finishStartup180(false); if (typeof tutorialActive180 === 'function' && tutorialActive180()) endTutorial180('skipped'); } catch (e) {}
    if ($('#modal').open) closeModal();
    s.pending = []; s.clock.running = false;
    for (let i = 1; i < 20000; i++) { clearInterval(i); clearTimeout(i); }
    window.save = function () { return true; }; if (typeof flushSave264 === 'function') window.flushSave264 = function () {};
    window.__close = () => { if ($('#modal').open) closeModal(); s.pending = []; };
    window.__month = () => { __close(); s.clock.running = false; const g = s.director277?.g; if (g) { g.w = 9; } advanceMonth(); s.pending = []; if ($('#modal').open) closeModal(); if (s.clock.yearDue && !s.dead) { try { transact('year', rollYear); } catch (e) { s.clock.yearDue = false; } s.pending = []; if ($('#modal').open) closeModal(); } };
    const d = age - s.age; s.age = age; s.birthYear = s.year - age; for (const p of s.people) p.age += d;
    s.health = 90; s.clock.fatigue = 10; s.cash = c().cost * 4;
  }, [seed, country, gender, age]);
  return { pg, ctx, errors };
}

(async () => {
  // ---------- 0. Подключение ----------
  if (want(0)) {
    const ORD = require('./order_check.js'), order = ORD.scripts(INDEX0);
    const i = order.indexOf('fixes373.js'), d = order.indexOf('fixes373-data.js');
    check(!BASE && d >= 0 && i === d + 1 && order.indexOf('prof371.js') < d /* 541: между ними встали следующие пачки профессий */ && order.indexOf('fixes27590-data.js') > i && require('./order_check').tail(order, i, order.indexOf('fixes27590-data.js')) /* 380: за ним — файлы 375–380 */, '0. index.html: fixes373-data.js и fixes373.js — сразу после prof371.js, перед fixes27590-data.js', order.slice(d - 1, i + 2));
    check(!BASE && ORD.tail(order, 'fixes373.js', 'bootstrap61.js') && ORD.tail(order, 'prof371.js', 'bootstrap61.js'), '0. order_check: после fixes373 — только допустимое', ORD.bad(order, 'fixes373.js', 'bootstrap61.js'));
    check(!BASE && /fixes373-data\.js\?v=373/.test(INDEX0) && /fixes373\.js\?v=373/.test(INDEX0) && ['elder311-data.js', 'finale309-data.js', 'fertility335.js'].every(f => require('./lib/ver454').fv(INDEX0, f, 373)) /* 541: «не меньше 373» */, '0. ?v=373 у новых и правленых файлов');
    const oa = D('offline-assets.json');
    check(!BASE && /"fixes373-data\.js"/.test(oa) && /"fixes373\.js"/.test(oa) && !/\n$/.test(oa) && /life-offline-317\.(139|1[4-9]\d|[2-9]\d\d)'/.test(D('offline-worker.js')), '0. offline-assets.json одной строкой, кэш 317.139');
    check(!BASE && /'fixes373-data\.js'/.test(D('tools/text_audit.py')), '0. text_audit: fixes373-data.js в LIVE_DATA');
    const src = D('fixes373.js') + D('fixes373-data.js');
    check(!BASE && !/Math\.random/.test(src) && !/\(\?<[!=]/.test(src), '0. fixes373 — без Math.random и lookbehind');
    check(!BASE && /Текущая сборка — (3(7[3-9]|[89]\d)|[45]\d\d)/ /* 402: и четырёхсотые */.test(D('docs/CLAUDE-full.md')) && /Сверка №22 с 373/.test(D('docs/CLAUDE-full.md')), '0. CLAUDE.md: сборка 373 и пункт «Сверка №22 с 373»');
    check(!BASE && /verify373_sverka/.test(D('docs/handoff/release-suite.sh')) && /verify346_prof/.test(D('docs/handoff/release-suite.sh')), '0. release-suite: verify373 и verify346');
  }

  // ---------- 1. Данные ----------
  if (want(1)) {
    const ORIG = require('./lib/countries.js').ORIG25, NEWC = require('./lib/countries.js').NEW;
    const bad = [];
    for (const f of fs.readdirSync(ROOT).filter(f => /\.js$/.test(f))) {
      const t = FILE(f), hits = {};
      const re = /(^|[^A-Za-z_])([a-z]{2})\s*:\s*\{/g; let m;
      while ((m = re.exec(t))) {
        let seg = t.slice(re.lastIndex, re.lastIndex + 600); const nx = /(^|[^A-Za-z_])[a-z]{2}\s*:\s*\{/.exec(seg); if (nx) seg = seg.slice(0, nx.index);
        const c = /\bc\s*:\s*'([^']{1,2})'/.exec(seg); if (c) (hits[m[2]] = hits[m[2]] || []).push(c[1]);
      }
      const kind = l => new Set(l.map(x => /^[ABC]$/.test(x) ? 'lat' : /^[АВСН]$/.test(x) ? 'cyr' : '?'));
      const o = kind(ORIG.flatMap(cc => hits[cc] || [])), n = kind(NEWC.flatMap(cc => hits[cc] || []));
      if (o.size && n.size && [...n].some(k => !o.has(k))) bad.push(f);
    }
    check(bad.length === 0, '1. уверенность у kz и ke — той же азбукой, что у 25 стран (elder311, finale309 — кириллица)', bad);
    let yo = ''; try { yo = execSync('python3 tools/yo_fix.py', { cwd: ROOT }).toString().trim(); } catch (e) { yo = String(e); }
    check(BASE ? false : /^Будет заменено 0 /.test(yo), '1. tools/yo_fix.py: замен нет (fertility335.js — «Ребёнок героя-партнёра»)', yo);
  }

  const browser = await chromium.launch();
  // ---------- 2. Проекты у коллег ----------
  if (want(2)) {
    const { pg, ctx, errors } = await page(browser, { country: 'ru' });
    const r = await ev(pg, () => {
      const out = {};
      out.bad = professions16.filter(p => (projectCatalog32[p.id] || '').split('|').length !== 3).map(p => p.id);
      const step4 = ['pediatrician', 'midwife', 'primaryteacher', 'principal', 'inclusiontutor', 'schoolpsych', 'socialpedagogue', 'guardianship'];
      out.noDone = step4.filter(id => !(projectCatalog32[id] || '').split('|').every(t => typeof projDone27522 === 'object' && projDone27522[t]));
      const prof = professions16.find(p => p.id === 'schoolpsych');
      s.job = { title: prof.title, employer: 'Школа № 5', professionId: prof.id, salary: c().wage, tenure: 1, format: 'office', language: country16[s.country][0], allowedCountries: [s.country], workplace: { country: s.country, city: residenceCity(), area: 'center' } };
      const co = company18(); co.months = 12; co.performance = 50;
      const sc = circleScopes48()[0]; const x = circles48(); x.invitations = []; const rec = circleRecord48(sc); rec.lastInvite = -100;
      if (!rec.roster.length) circleEncounter48(sc);
      const q = circleInvite48(sc, 'project');
      out.q = q && q.project; out.cat = projectCatalog32.schoolpsych;
      sectionGroup67(14, 17); out.sec = $('#modal').textContent; /* 541: innerText сразу после show бывает только «×» (окно ещё не разложено) */ if ($('#modal').open) closeModal();
      projectMenu32(); out.menu = [...document.querySelectorAll('#modal .options button')].map(b => b.textContent).slice(0, 3); if ($('#modal').open) closeModal();
      return out;
    });
    check(!r.error && r.bad.length === 0, '2. у всех ' + 'профессий игры — три названия проекта в projectCatalog32', r.error || r.bad);
    check(!r.error && r.noDone.length === 0, '2. у профессий шага 4 — итог проекта (projDone27522)', r.noDone);
    check(!r.error && !!r.q && (r.cat || '').split('|').includes(r.q) && !/Разбор рабочей практики/.test(r.q), '2. школьный психолог: приглашение коллеги — проект из таблицы профессии', r);
    check(!r.error && (r.cat || '').split('|').every((t, i) => (r.menu[i] || '').startsWith(t)), '2. «Дополнительный проект» (projectMenu32) — те же три названия', r.menu);
    check(!r.error && /Киноклуб/.test(r.sec || '') && !/undefined/.test(r.sec || '') && /с 14 лет/.test(r.sec || ''), '2. «Секции · 14–17 лет»: у киноклуба «с 14 лет», а не «14–undefined»', (r.sec || '').slice(0, 300));
    check(!errors.length, '2. без ошибок страницы', errors.slice(0, 3));
    await ctx.close();
  }

  // ---------- 3. Мастер-класс: прежний наставник ----------
  if (want(3)) {
    const { pg, ctx, errors } = await page(browser, { country: 'ru', age: 40 });
    const r = await ev(pg, () => {
      const W = { id: 'w373', track: 'finearts', title: 'Серия гравюр', completed: s.clock.ticks, kind: 'paid', quality: 90 };
      const st = mentoring194(); st.lastOffer = -100; st.offer = null;
      circleRecord48(mentoringScope194('finearts')).roster = [];
      const key = Object.keys(specialties184.finearts)[0], sc = mentoringScope194('finearts', key);
      const p = socialPerson115('Знакомый', 52, s.country, residenceCity(), 'work'); p.city18 = residenceCity(); s.people.push(p); enrichPerson(p);
      p.contexts48 = { [sc.key]: 'mentor' }; p.occupation = 'Опытный специалист · проверка';
      circleRecord48(sc).roster.push(p.id);
      const n = s.people.length, before = s.people.map(q => q.id);
      const tp = teachingProfile194, r0 = Math.random; let first = true;
      teachingProfile194 = () => true; Math.random = function () { if (first) { first = false; return .01; } return r0.apply(this, arguments); };
      try { masterClassOffer194(W); } finally { teachingProfile194 = tp; Math.random = r0; }
      const picked = null;
      const o = st.offer;
      return { host: o && o.host, picked, mentor: p.id, n, after: s.people.length, newIds: s.people.map(q => q.id).filter(id => !before.includes(id)).length };
    });
    check(!r.error && (r.host === r.mentor || r.picked === r.mentor) && r.after === r.n, '3. мастер-класс: круг направления пуст — приглашает прежний наставник из вашего города, новых людей нет', r);
    check(!errors.length, '3. без ошибок страницы', errors.slice(0, 3));
    await ctx.close();
  }

  // ---------- 4. Детская студия ----------
  if (want(4)) {
    const { pg, ctx, errors } = await page(browser, { country: 'es', age: 10 });
    const r = await ev(pg, () => {
      const st = clubState19();
      const mk = (type, status) => { const m = { id: 'm373-' + type, type, status, joined: s.clock.ticks - 30, program245: null, programHistory245: [] }; st.memberships.push(m); return m; };
      const a = mk('puppets67', 'left'), b = mk('stage67', 'active');
      const pool = clubPool245(b); if (!pool.length) return { pool: 0 };
      const out = { pool: pool.length, hits: 0, n: 0, kind: [clubKind245(a), clubKind245(b)] };
      const r0 = Math.random;
      for (const w of pool.slice(0, 6)) {
        a.program245 = { work: w.id, progress: 3, started: s.clock.ticks - 2, role: null };
        for (let k = 0; k < 12; k++) {
          let i = k; Math.random = () => ((i++ * 0.0833) % 1);
          try { b.program245 = null; const x = choosePlay2722(b); out.n++; if (x && x.id === w.id) out.hits++; } finally { Math.random = r0; }
        }
      }
      st.memberships = st.memberships.filter(m => !/^m373-/.test(m.id));
      return out;
    });
    check(!r.error && r.pool > 1 && r.n > 0 && r.hits === 0, '4. детская студия: пьеса прерванной постановки другой студии второй раз не выбирается', r);
    check(!errors.length, '4. без ошибок страницы', errors.slice(0, 3));
    await ctx.close();
  }

  // ---------- 5. «Живут одной семьёй» и закон ----------
  if (want(5)) {
    for (const [cc, same, expect] of [['ru', true, false], ['nl', true, true], ['ru', false, true]]) {
      const { pg, ctx, errors } = await page(browser, { country: cc, age: 40 });
      const r = await ev(pg, ([same]) => {
        familyState27();
        const p = person('Сестра', 30, 'f', s.country); p.city18 = residenceCity(); s.people.push(p); enrichPerson(p);
        const P = person('Знакомый', 31, same ? 'f' : 'm', s.country); P.city18 = residenceCity(); s.people.push(P); enrichPerson(P);
        p.gender = 'f'; P.gender = same ? 'f' : 'm'; P.country = p.country = s.country;
        const a = adultState55(p); a.partner = P.id; a.pairedAt = s.clock.ticks - 30;
        delete p.npcMarried54; delete P.npcMarried54;
        const n0 = s.family27.unions.length;
        generationPairs58();
        const u = s.family27.unions.slice(n0).find(u => [u.a, u.b].includes(p.id));
        return { union: !!u, p: p.npcMarried54 ?? null, P: P.npcMarried54 ?? null, law: typeof law27580 === 'function' ? law27580(s.country, s.year) : null };
      }, [same]);
      check(!r.error && r.union && (expect ? r.p === true && r.P === true : r.p === null && r.P === null), '5. «Живут одной семьёй» ' + cc + (same ? ', пара одного пола' : ', мужчина и женщина') + ': ' + (expect ? 'брак (npcMarried54)' : 'не брак — закон ' + (r.law || '?')), r);
      check(!errors.length, '5. ' + cc + ': без ошибок страницы', errors.slice(0, 3));
      await ctx.close();
    }
  }

  // ---------- 6. Месяцы и отрисовка ----------
  if (want(6)) {
    for (const cc of ['ke', 'ru']) {
      const { pg, ctx, errors } = await page(browser, { country: cc, age: 30 });
      const r = await ev(pg, () => {
        const nan = () => { const bad = []; const walk = (o, p, d) => { if (d > 6 || !o || typeof o !== 'object') return; for (const k of Object.keys(o)) { const v = o[k]; if (typeof v === 'number' && !Number.isFinite(v) && v !== Infinity && v !== -Infinity) bad.push(p + '.' + k); else if (v && typeof v === 'object') walk(v, p + '.' + k, d + 1); } }; walk(s, 's', 0); return bad.slice(0, 5); };
        for (let i = 0; i < 14; i++) __month();
        render(); for (const t of ['life', 'work', 'people', 'plans']) { try { if (typeof setTab === 'function') setTab(t); } catch (e) {} }
        try { if (typeof setTab === 'function') setTab('life'); } catch (e) {}
        return { nan: nan(), age: s.age, cash: Number.isFinite(s.cash) };
      });
      check(!r.error && r.nan.length === 0 && r.cash, '6. ' + cc + ': 14 месяцев без NaN', r);
      check(!errors.length, '6. ' + cc + ': без ошибок страницы', errors.slice(0, 3));
      await ctx.close();
    }
  }

  await browser.close();
  console.log(`\n${pass} ok, ${fail} FAIL`);
  process.exit(fail ? 1 : 0);
})();
