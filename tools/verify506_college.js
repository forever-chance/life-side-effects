// Проверки сборки 506 «Колледж → работа и вуз» (college506-data.js, college506.js; поверх 505).
//   node tools/verify506_college.js            — с индексом цен 294
//   INF=off node tools/verify506_college.js    — без индекса
//   BASE=1 — index.html без college506*.js: проверки нового поведения падают.
//  0. Подключение: порядок, офлайн-список, кэш, text_audit, order_check, без Math.random и lookbehind, документы.
//  1. Без window.__college506On (505 включена) — s побайтово как без файлов 506.
//  2. Практика во время колледжа: место у работодателя с середины срока, два месяца, навык, строка в проектах, записи.
//  3. Диплом колледжа — предложение работы на месте практики; выйти на работу можно.
//  4. Мостик в вуз: зачёт месяцев колледжа на бакалавриате (выпускник и перевод посреди колледжа), строка карточки.
//  5. Свои планы 385: школьник со слабыми оценками подаёт в колледж. 382: при слабых оценках «да» месту в колледже весомее.
//  6. Отрисовка не пишет в s, NaN нет.
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const det = require('./det27567.js');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml' };
const INDEX0 = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const BASE = process.env.BASE === '1';
const NO506 = INDEX0.replace(/<script src="college506(-data)?\.js[^"]*"><\/script>/g, '');
const INDEX = BASE ? NO506 : INDEX0;
const D = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 1600) : '')); };
const ev = (pg, fn, arg) => pg.evaluate(fn, arg).catch(e => ({ error: String(e.message || e).slice(0, 800) }));
const ONLY = process.env.ONLY ? new Set(process.env.ONLY.split(',')) : null;
const want = n => !ONLY || ONLY.has(String(n));

async function page(browser, { country = 'de', seed = 506, gender = 'f', on = true, index = INDEX } = {}) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1 });
  await ctx.addInitScript(inf => { if (inf === 'off') window.__inf294Off = true; }, process.env.INF || '');
  await ctx.addInitScript(on => { window.__college505On = 1; if (on) window.__college506On = 1; }, on);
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
  await pg.evaluate(([seed, country, gender]) => {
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
    window.__room = () => { const g = s.director277?.g; if (g) { g.w = 9; g.mi = 0; g.imp = []; g.calm = -1; } if (s.director277) { s.director277.y = null; s.director277.sk = []; } };
    window.__month = (keep) => { if (!keep) __close(); s.clock.running = false; __room(); advanceMonth(); if (!keep) s.pending = []; if ($('#modal').open) closeModal(); if (s.clock.yearDue && !s.dead) { try { transact('year', rollYear); } catch (e) { s.clock.yearDue = false; } if (!keep) s.pending = []; if ($('#modal').open) closeModal(); } };
    window.__person = (role, bond = 60, age = s.age, gender) => { const p = person(role, age, gender, s.country); p.city18 = residenceCity(); p.country = s.country; s.people.push(p); try { enrichPerson(p); } catch (e) {} p.role = role; p.bond = bond; p.age = age; p.alive = true; if (gender) p.gender = gender; if (p.inner) { p.inner.trust = 70; p.inner.strain = 10; p.inner.affection = bond; } return p; };
    window.__adult = (age = 32) => {
      const d = age - s.age; s.age = age; s.birthYear = s.year - age; s.health = 90; s.clock.fatigue = 10; for (const p of s.people) p.age += d;
      s.people = s.people.filter(p => !['Партнер', 'Друг', 'Знакомый', 'Знакомство'].includes(p.role));
      s.job = generateJob(); s.job.salary = Math.round(c().wage * 1.5);
      s.cash = c().cost * 6;
      try { activateHome(); moveHome('rent', residenceCity(), 'center'); } catch (e) {}
      __close(); s.cash = c().cost * 4; s.pending = []; s.clock.running = false; s.illness = null; s.workHours = 40;
      if (s.director277) s.director277.y = null;
    };
    window.__cap = (fn, re) => { const old = show; let got = null; show = function (t, x, o, ...m) { if (!got && (!re || re.test(String(t)))) got = { t, x, o: (o || []).map(z => ({ label: z.label, hint: z.hint || '', disabled: !!z.disabled, why: z.why || '' })) }; return old.call(this, t, x, o, ...m); }; try { fn(); } finally { show = old; } if ($('#modal').open) closeModal(); return got; };
    window.__click = re => { const b = [...document.querySelectorAll('#modal .options button')].find(x => re.test(x.textContent)); if (b) { b.click(); return true; } return false; };
    window.SNAP = () => JSON.stringify(s, (k, v) => k === 'choiceActive' ? undefined : (typeof v === 'number' && !Number.isFinite(v) ? 'N:' + v : v));
    window.__diff = (A, B) => { const a = JSON.parse(A), b = JSON.parse(B), out = []; const walk = (x, y, p) => { if (out.length > 8) return; if (x === y) return; if (typeof x !== 'object' || typeof y !== 'object' || !x || !y) { out.push(p + ': ' + JSON.stringify(x)?.slice(0, 80) + ' → ' + JSON.stringify(y)?.slice(0, 80)); return; } for (const k of new Set([...Object.keys(x), ...Object.keys(y)])) walk(x[k], y[k], p + '.' + k); }; walk(a, b, 's'); return out; };
    window.__rand = () => { let n = 0; const R = Math.random; Math.random = () => { n++; return R(); }; return () => { Math.random = R; return n; }; };
    window.__bad = () => { const bad = []; const seen = new WeakSet(); const walk = (o, p, d) => { if (!o || typeof o !== 'object' || seen.has(o) || d > 60) return; seen.add(o); for (const k of Object.keys(o)) { if (d === 0 && ['log', 'eventAudit05', 'taskArchive05'].includes(k)) continue; const v = o[k]; if (typeof v === 'number' && !Number.isFinite(v)) bad.push(p + '.' + k); else if (v && typeof v === 'object') walk(v, p + '.' + k, d + 1); } }; walk(s, 's', 0); return bad; };
    window.__partner = (o = {}) => { const P = __person('Партнер', 80, s.age, o.g || 'm'); P.partnerSince = s.year - 2; P.cohabit = true; P.inner.trust = o.trust ?? 70; P.inner.strain = o.strain ?? 10; return P; };
    window.__log = re => (s.log || []).find(e => re.test(e.title));
    // Без работы m месяцев: прежняя работа кончилась с причиной reason (или сокращение).
    window.__gap = (m, reason, age = 32, prof) => {
      __adult(age); s.job = null;
      const x = path16(), T = s.clock.ticks;
      x.study = null; x.diplomas = []; x.educationHistory = [];
      const L = x.languages || (x.languages = {}); for (const k of [(country16[s.country] || [])[0], 'en']) if (k) L[k] = Math.max(L[k] || 0, 4);
      const ok = q => { try { return !(jobEligibility16(fakeVac318(q)).why || []).length; } catch (e) { return false; } };
      const p = prof ? profession16(prof) : professions16.find(q => q.field === 'business' && !q.license && profSpec318(q.id) && ok(q)) || professions16.find(q => !q.license && profSpec318(q.id) && ok(q)) || professions16[0];
      x.experience.employment = [{ title: p.title, profession: p.id, end: T - m, months: 60, ...(reason === 'redundancy' ? { type: 'redundancy' } : reason ? { reason } : {}) }];
      return p;
    };
    window.__calm = rand => () => .1 + .89 * rand();
    window.__noAuto = () => { if (typeof thought277 === 'object' && thought277.auto) thought277.auto.base = 0; };
    window.__vac = (p) => { const v = fakeVac318(p); v.id = 'v337-' + p.id; v.salary = Math.round(c().wage * 1.2); v.employer = 'Тест'; path16().vacancies.push(v); return v; };
  }, [seed, country, gender]);
  return { pg, ctx, errors };
}

(async () => {
  const browser = await chromium.launch();
  console.log((BASE ? 'BASE: без college506*.js' : 'код: college506*.js') + (process.env.INF === 'off' ? ' · INF=off' : ' · с индексом'));
  // Учёба в колледже вашего города: заявка, принятие, начало.
  const START = () => {
    window.__startCollege = (field) => {
      const x = path16(); x.retry = {}; s.cash = c().cost * 4;
      const cand = programs16.filter(q => q.level === 'vocational' && q.country === s.country && q.city === residenceCity() && !q.occupation68 && (!field || q.field === field));
      const p = cand.find(q => !admission16(q).why.length); if (!p) return null;
      apply16(p.id); const a = x.applications.at(-1); a.status = 'accepted'; studyStart16(a.id, 'self');
      return x.study ? { p, a } : null;
    };
  };
  try {
    if (want(0)) {
      const ORD = require('./order_check');
      const order = ORD.scripts(INDEX0);
      const d = order.indexOf('college506-data.js'), j = order.indexOf('college506.js'), c5 = order.indexOf('college505.js'), f90 = order.indexOf('fixes27590-data.js');
      check(BASE || d === c5 + 1 && j === d + 1 && f90 > j, '0. college506-data.js и college506.js — сразу после college505.js, перед fixes27590*.js', order.slice(d - 2, j + 3));
      const raw = D('offline-assets.json'), off = JSON.parse(raw);
      check(BASE || ['college506.js', 'college506-data.js'].every(x => off.includes(x)) && JSON.stringify([...off].sort()) === JSON.stringify(off), '0. offline-assets.json: файлы 506, по алфавиту');
      const V = require('./lib/ver454');
      check(BASE || V.cache(D('offline-worker.js'), 374) && +(/name:'(\d+)'/.exec(D('launch414-data.js'))||[])[1] >= 506 && /\['506',/.test(D('ui453-data.js')) && V.dv(INDEX0, 374), '0. кэш 317.374, build414 506, строка «Что нового», ?v director');
      check(BASE || /LIVE_DATA = \{[^}]*'college506-data\.js'/.test(D('tools/text_audit.py')), '0. college506-data.js — в LIVE_DATA text_audit');
      check(BASE || /college506:\s*(5[0-9]\d)/.test(D('tools/order_check.js')), '0. order_check: LATE.college506');
      const src = BASE ? '' : D('college506.js').replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
      check(BASE || src && !/Math\.random\s*\(/.test(src) && !/\(\?<[!=]/.test(src) && !/^(let|var)\s/m.test(src), '0. без Math.random, lookbehind и верхних let/var');
      check(BASE || /Колледж → работа и вуз/.test(D('docs/CLAUDE-full.md')) && fs.existsSync(path.join(ROOT, 'CHANGES-506.txt')), '0. CLAUDE.md, CHANGES-506.txt');
    }

    if (want(1)) {
      const run = async (index) => {
        const { pg, ctx, errors } = await page(browser, { seed: 5061, on: false, index, country: 'ru' });
        await pg.evaluate(START);
        const r = await ev(pg, () => {
          window.gate276 = () => true;
          const st = __startCollege(); if (!st) return 'none';
          path16().study.progress = Math.floor(st.p.months * .5);
          for (let i = 0; i < 4; i++) __month();
          if (path16().study) path16().study.progress = st.p.months - 1;
          for (let i = 0; i < 3; i++) __month();
          s.savedAt = null; return SNAP();
        });
        await ctx.close();
        return { r, errors };
      };
      const A = await run(INDEX0), B = await run(NO506);
      check(!BASE && typeof A.r === 'string' && A.r.length > 100 && A.r === B.r, '1. без window.__college506On s побайтово как без файлов 506', typeof A.r === 'string' && typeof B.r === 'string' ? (()=>{const a=JSON.parse(A.r),b=JSON.parse(B.r),out=[];const walk=(x,y,p)=>{if(out.length>8||x===y)return;if(typeof x!=='object'||typeof y!=='object'||!x||!y){out.push(p+': '+JSON.stringify(x).slice(0,120)+' → '+JSON.stringify(y).slice(0,120));return;}for(const k of new Set([...Object.keys(x),...Object.keys(y)]))walk(x[k],y[k],p+'.'+k);};walk(a,b,'s');return out;})() : [A.r, B.r]);
      check(!A.errors.length, '1. без ошибок страницы', A.errors);
    }

    if (want(2) || want(3) || want(4)) {
      const { pg, ctx, errors } = await page(browser, { seed: 5062, country: 'ru' });
      await pg.evaluate(START);
      const r = await ev(pg, () => {
        const out = {}; window.gate276 = () => true; __noAuto();
        cfg506.offer.base = cfg506.offer.practice = cfg506.offer.dual = 1; cfg506.offer.low = 1;
        const st = __startCollege('trade') || __startCollege(); if (!st) return { none: 1 };
        const x = path16(), t = x.study; out.months = st.p.months; out.field = st.p.field;
        t.progress = Math.floor(st.p.months * .3); __month(); out.early = !!t.pr506;
        t.progress = Math.floor(st.p.months * .5); __month();
        out.pr = t.pr506 ? { ...t.pr506 } : null; out.rec1 = !!__log(/^Практика · /);
        for (let i = 0; i < 2; i++) __month();
        out.done = !!(t.pr506 && t.pr506.done); out.rec2 = !!__log(/^Практика окончена · /);
        out.proj = (x.experience.projects || []).some(q => q.k506);
        t.progress = st.p.months - 1; __month();
        out.dip = !x.study && x.diplomas.some(d => d.level === 'vocational');
        const ja = (x.jobApplications || []).find(q => q.college506);
        out.offer = ja ? { status: ja.status, prof: ja.vacancy.profession, emp: ja.vacancy.employer, pr: out.pr && out.pr.emp } : null;
        out.offerRec = !!__log(/^Предложение после колледжа · /);
        if (ja) { out.why = (jobEligibility16(ja.vacancy).why || []); }
        /* по проверке: договор — объект documents45, дата в записи — та же, что срок ответа в «Ожидают ответа» */
        if (ja) { const e = __log(/^Предложение после колледжа · /); out.ct = ja.vacancy.contract45; out.d = untilMonth273(ja.expires); out.dIn = !!(e && e.text.includes(out.d)); out.ctTxt = typeof contractText45 === 'function' ? contractText45(ja.vacancy) : ''; }
        // мостик: бакалавриат того же направления
        const b = programs16.find(q => q.level === 'bachelor' && q.country === s.country && q.field === st.p.field && q.city === residenceCity() && !admission16(q).why.length) || programs16.find(q => q.level === 'bachelor' && q.country === s.country && q.field === st.p.field && !admission16(q).why.length);
        out.bach = !!b;
        if (b) {
          out.cred = studyCredits2733(b); out.trAfter = x.transfer;
          const card = programBuild273(b, { title: '' }); out.row = (card.rows || []).find(q => q.label === 'Зачёт после колледжа');
          if (b.city === residenceCity()) { x.retry = {}; apply16(b.id); const a = x.applications.at(-1); a.status = 'accepted'; s.cash = c().cost * 6; studyStart16(a.id, 'self'); out.prog = x.study ? x.study.progress : null; out.tr2 = x.transfer; }
        }
        out.bad = __bad();
        return out;
      });
      check(!BASE && r && r.early === false && r.pr && r.pr.emp && r.pr.pid && r.pr.until - r.pr.t0 === 2 && r.rec1, '2. практика: с середины срока, два месяца, место у работодателя по профессии', r && { early: r.early, pr: r.pr, rec: r.rec1 });
      check(!BASE && r && r.done && r.rec2 && r.proj, '2. практика окончена: запись, строка в проектах', r && { done: r.done, rec2: r.rec2, proj: r.proj });
      check(!BASE && r && r.dip && r.offer && r.offer.status === 'offered' && r.offer.emp === r.offer.pr && r.offerRec, '3. диплом колледжа — предложение работы на месте практики', r && { dip: r.dip, offer: r.offer, rec: r.offerRec });
      check(!BASE && r && Array.isArray(r.why) && !r.why.length, '3. на место после колледжа можно выйти (требования выполнены)', r && r.why);
      check(!BASE && r && r.ct && r.ct.type === 'permanent' && !/undefined/.test(String(r.ctTxt || '')), '3. договор места — бессрочный объектом (без «undefined мес.»)', r && { ct: r.ct, txt: r.ctTxt });
      check(!BASE && r && r.dIn, '3. в записи о предложении — тот же срок ответа, что в «Ожидают ответа»', r && { d: r.d });
      check(!BASE && r && r.bach && r.cred > 0 && r.trAfter == null && r.row && /мес/.test(r.row.value), '4. мостик: зачёт месяцев колледжа на бакалавриате, строка карточки, x.transfer не остаётся', r && { bach: r.bach, cred: r.cred, tr: r.trAfter, row: r.row });
      check(!BASE && r && (r.prog == null || r.prog > 0 && r.tr2 == null), '4. учёба на бакалавриате началась с зачётом', r && { prog: r.prog, tr: r.tr2 });
      check(r && Array.isArray(r.bad) && !r.bad.length && !errors.length, '2–4. NaN нет, ошибок нет', [r && r.bad, errors]);
      await ctx.close();
    }

    if (want(4)) {
      const { pg, ctx, errors } = await page(browser, { seed: 5064, country: 'ru' });
      await pg.evaluate(START);
      const r = await ev(pg, () => {
        window.gate276 = () => true;
        const st = __startCollege(); if (!st) return { none: 1 };
        const x = path16(); x.study.progress = 20; endStudy16(true);
        const b = programs16.find(q => q.level === 'bachelor' && q.country === s.country && q.field === st.p.field);
        return { cred: b ? studyCredits2733(b) : null, tr: !!x.transfer };
      });
      check(!BASE && r && r.cred > 0 && r.tr, '4. перевод посреди колледжа на бакалавриат — зачёт', r);
      check(!errors.length, '4. без ошибок страницы', errors);
      await ctx.close();
    }

    if (want(5)) {
      const run = async (on) => {
        const { pg, ctx, errors } = await page(browser, { seed: 5065, country: 'ru', on });
        const r = await ev(pg, () => {
          window.__plans385On = 1; window.__auto325Lvl = 'some'; window.__char382On = 1;
          s.age = 16; s.school = s.school || {}; s.school.grades = 40; path16().study = null; path16().applications = [];
          let c = null; try { c = studyCand385(); } catch (e) { c = { err: String(e) }; }
          const p = c && c.x && prog16(c.x.prog);
          const b = programs16.find(q => q.level === 'vocational' && q.country === s.country);
          const F = factors382(K382.study, { q: { program: b.id } });
          return { lv: p && p.level, c, w: F.some(f => f.w === 'w506.college') };
        });
        await ctx.close();
        return { r, errors };
      };
      const A = await run(true), B = await run(false);
      check(!BASE && A.r && A.r.lv === 'vocational' && B.r && B.r.lv === 'bachelor', '5. свои планы 385: школьник со слабыми оценками подаёт в колледж (без 506 — в вуз)', { A: A.r, B: B.r });
      check(!BASE && A.r && A.r.w && B.r && !B.r.w, '5. 382: место в колледже при слабых оценках — «да» весомее', { A: A.r && A.r.w, B: B.r && B.r.w });
      check(!A.errors.length, '5. без ошибок страницы', A.errors);
    }

    if (want(6)) {
      const { pg, ctx, errors } = await page(browser, { seed: 5066, country: 'ru' });
      await pg.evaluate(START);
      const r = await ev(pg, () => {
        window.__fix427On = 1; try { romanceState18(); } catch (e) {}
        const b = programs16.find(q => q.level === 'bachelor' && q.country === s.country);
        const before = SNAP(); programDetails16(b.id); render(); const after = SNAP();
        if ($('#modal').open) closeModal();
        return { same: before === after, diff: before === after ? [] : __diff(before, after) };
      });
      check(r && r.same, '6. окна и отрисовка не пишут в s', r && r.diff);
      check(!errors.length, '6. без ошибок страницы', errors);
      await ctx.close();
    }
  } finally { await browser.close(); }
  console.log(`\n${pass} ok, ${fail} fail`);
  process.exit(fail ? 1 : 0);
})();
