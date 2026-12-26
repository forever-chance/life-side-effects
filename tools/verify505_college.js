// Проверки сборки 505 «Колледжи по странам» (college505-data.js, college505.js).
//   node tools/verify505_college.js            — с индексом цен 294
//   INF=off node tools/verify505_college.js    — без индекса
//   BASE=1 — index.html без college505*.js: проверки нового поведения падают.
//  0. Подключение: порядок, офлайн-список, кэш, director, text_audit, order_check, без Math.random и lookbehind, документы.
//  1. Без window.__college505On под webdriver — s побайтово как без файлов 505; заведений не добавлено.
//  2. Колледжи в городах без «Ремёсел», «Сервиса», «Ухода»: Филиппины, Казахстан; prog16 и uni16 находят; специальности;
//     «Где учиться» — колледж вашего города первым.
//  3. Плата по стране: заявка после 505 помнит правила (Россия — бесплатно); заявка до 505 — прежняя плата.
//  4. Дуальное обучение (Германия): плата ученику — строка «Финансов», monthlyBudget; прогноз = факт. Стипендия (Казахстан).
//  5. Карточка программы — строка «Колледж». Отрисовка не пишет в s, NaN нет.
//  6. Откат: прежняя сборка (без college505*.js) находит программы cc-c505-… через прокладку fixes27590-q.js.
//  7. По проверке: ступень входа 295 и пул учёбы людей — как без 505; бесплатный колледж без залога 456, показ платы;
//     откат — замена в городе колледжа, плата по a.c505.fee.
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const det = require('./det27567.js');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml' };
const INDEX0 = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const BASE = process.env.BASE === '1';
const NO505 = INDEX0.replace(/<script src="college50[56](-data)?\.js[^"]*"><\/script>/g, '');
const INDEX = BASE ? NO505 : INDEX0;
const D = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 1600) : '')); };
const ev = (pg, fn, arg) => pg.evaluate(fn, arg).catch(e => ({ error: String(e.message || e).slice(0, 800) }));
const ONLY = process.env.ONLY ? new Set(process.env.ONLY.split(',')) : null;
const want = n => !ONLY || ONLY.has(String(n));

async function page(browser, { country = 'de', seed = 505, gender = 'f', on = true, index = INDEX } = {}) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1 });
  await ctx.addInitScript(inf => { if (inf === 'off') window.__inf294Off = true; }, process.env.INF || '');
  await ctx.addInitScript(on => { if (on) window.__college505On = 1; }, on);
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
  console.log((BASE ? 'BASE: без college505*.js' : 'код: college505*.js') + (process.env.INF === 'off' ? ' · INF=off' : ' · с индексом'));
  try {
    if (want(0)) {
      const ORD = require('./order_check');
      const order = ORD.scripts(INDEX0);
      const d = order.indexOf('college505-data.js'), j = order.indexOf('college505.js'), f16 = order.indexOf('fixes516.js'), f90 = order.indexOf('fixes27590-data.js');
      check(BASE || d > f16 && j === d + 1 && f90 > j, '0. college505-data.js и college505.js — после fixes516.js, перед fixes27590*.js', order.slice(d - 2, j + 3));
      const raw = D('offline-assets.json'), off = JSON.parse(raw);
      check(BASE || ['college505.js', 'college505-data.js'].every(x => off.includes(x)) && JSON.stringify(off) === raw.trim() && JSON.stringify([...off].sort()) === JSON.stringify(off), '0. offline-assets.json: файлы, по алфавиту, одна строка');
      const V = require('./lib/ver454');
      check(BASE || V.cache(D('offline-worker.js'), 373) && +(/name:'(\d+)'/.exec(D('launch414-data.js'))||[])[1] >= 505 && /\['505',/.test(D('ui453-data.js')) && V.dv(INDEX0, 373), '0. кэш 317.373, build414 505, строка «Что нового», ?v director');
      const ta = D('tools/text_audit.py');
      check(BASE || /LIVE_DATA = \{[^}]*'college505-data\.js'/.test(ta), '0. college505-data.js — в LIVE_DATA text_audit');
      check(BASE || /college505:\s*(5[0-9]\d)/.test(D('tools/order_check.js')), '0. order_check: LATE.college505');
      const src = BASE ? '' : D('college505.js').replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
      check(BASE || src && !/Math\.random\s*\(/.test(src) && !/\(\?<[!=]/.test(src) && !/\(\?<[!=]/.test(D('college505-data.js')) && !/^(let|var)\s/m.test(src), '0. без Math.random, lookbehind и верхних let/var');
      check(BASE || /c505/.test(D('fixes27590-q.js')), '0. прокладка отката в fixes27590-q.js знает cc-c505-…');
      check(BASE || /Колледжи по странам/.test(D('docs/CLAUDE-full.md')) && fs.existsSync(path.join(ROOT, 'CHANGES-505.txt')), '0. CLAUDE.md, CHANGES-505.txt');
    }

    if (want(1)) {
      const run = async (index, country) => {
        const { pg, ctx, errors } = await page(browser, { seed: 5051, on: false, index, country });
        const r = await ev(pg, () => {
          window.gate276 = () => true;
          const n = programs16.length, u = universities16.length;
          const p = programs16.find(q => q.level === 'vocational' && q.country === s.country && q.city === residenceCity()) || programs16.find(q => q.level === 'vocational' && q.country === s.country);
          if (p) { path16().retry = {}; apply16(p.id); }
          for (let i = 0; i < 8; i++) __month();
          s.savedAt = null; return JSON.stringify({ n, u, s: JSON.parse(SNAP()) });
        });
        await ctx.close();
        return { r, errors };
      };
      for (const cc of ['ru', 'de']) {
        const A = await run(INDEX0, cc), B = await run(NO505, cc);
        check(!BASE && typeof A.r === 'string' && A.r === B.r, '1. ' + cc + ': без window.__college505On s побайтово как без файлов 505', typeof A.r === 'string' && typeof B.r === 'string' ? (()=>{const a=JSON.parse(A.r),b=JSON.parse(B.r),out=[];const walk=(x,y,p)=>{if(out.length>8||x===y)return;if(typeof x!=='object'||typeof y!=='object'||!x||!y){out.push(p+': '+JSON.stringify(x).slice(0,120)+' → '+JSON.stringify(y).slice(0,120));return;}for(const k of new Set([...Object.keys(x),...Object.keys(y)]))walk(x[k],y[k],p+'.'+k);};walk(a,b,'s');return out;})() : [A.r, B.r]);
        check(!A.errors.length, '1. ' + cc + ': без ошибок страницы', A.errors);
      }
    }

    if (want(2)) {
      const { pg, ctx, errors } = await page(browser, { seed: 5052, country: 'ph' });
      const r = await ev(pg, () => {
        const out = {};
        const mine = universities16.filter(u => u.c505);
        out.n = mine.length; out.ph = mine.filter(u => u.country === 'ph').map(u => u.name + '|' + u.fields.join(' '));
        out.kz = mine.filter(u => u.country === 'kz').map(u => u.city + '|' + u.fields.join(' '));
        const pp = programs16.filter(p => p.c505);
        out.progs = pp.length; out.bad = pp.filter(p => !(p.fee >= 0) || !(p.months > 0) || p.level !== 'vocational').length;
        out.ids = pp.slice(0, 3).map(p => p.id);
        out.find = pp.every(p => prog16(p.id) === p || prog16(p.id)?.id === p.id) && pp.every(p => uni16(p) && uni16(p).c505);
        out.occ = pp.filter(p => p.occupation68).map(p => p.occupation68).filter((x, i, a) => a.indexOf(x) === i);
        const care = pp.find(p => p.country === 'ph' && p.field === 'care' && !p.occupation68);
        out.spec = care ? uniSpecialties290(care.university, 'care') : null;
        out.choices = care && typeof specChoices295 === 'function' ? specChoices295(care) : null;
        out.city = residenceCity();
        const tp = trainingPrograms68('careworker', 'ph');
        out.tp = tp.slice(0, 3).map(p => p.id + '|' + p.city);
        out.kzLang = [...new Set(pp.filter(p => p.country === 'kz').map(p => p.language))].sort();
        out.ids2 = [...new Set(mine.map(u => u.id))].length === mine.length;
        out.unique = new Set(programs16.map(p => p.id)).size === programs16.length;
        return out;
      });
      check(!BASE && r && r.n > 60 && r.ph && r.ph.length === 5, '2. колледжи 505: по одному в каждом городе Филиппин, всего больше 60', r && { n: r.n, ph: r.ph });
      check(!BASE && r && r.kz && r.kz.some(x => /^Шымкент\|care$/.test(x)) && r.kz.some(x => /^Усть-Каменогорск\|trade service$/.test(x)), '2. Казахстан: колледж ухода в Шымкенте, ремёсел и сервиса — в Усть-Каменогорске', r && r.kz);
      check(!BASE && r && r.progs > 100 && r.bad === 0 && r.find && r.ids2 && r.unique, '2. программы ступени «профессиональное», prog16 и uni16 находят, id не повторяются', r && { progs: r.progs, bad: r.bad, ids: r.ids, find: r.find, unique: r.unique });
      check(!BASE && r && r.occ && r.occ.includes('careworker'), '2. подготовка к рабочим профессиям — в колледжах 505', r && r.occ);
      check(!BASE && r && Array.isArray(r.spec) && r.spec.length > 0 && Array.isArray(r.choices) && r.choices.length > 1, '2. у колледжа ухода — специальности', r && { spec: r.spec, ch: r.choices });
      check(!BASE && r && r.tp && r.tp[0] && r.tp[0].endsWith('|' + r.city), '2. «Где учиться · Помощник по уходу» — колледж вашего города первым', r && { tp: r.tp, city: r.city });
      check(!BASE && r && JSON.stringify(r.kzLang) === JSON.stringify(['kk', 'ru']), '2. Казахстан: колледжи 505 учат на русском и казахском, как колледжи страны', r && r.kzLang);
      check(!errors.length, '2. без ошибок страницы', errors);
      await ctx.close();
    }

    if (want(3)) {
      const { pg, ctx, errors } = await page(browser, { seed: 5053, country: 'ru' });
      const r = await ev(pg, () => {
        const out = {}, x = path16();
        const p = programs16.find(q => q.level === 'vocational' && q.country === 'ru' && q.city === residenceCity() && !q.c505) || programs16.find(q => q.level === 'vocational' && q.country === 'ru');
        out.base = B505.tuition16(p, null); out.card = tuition16(p, null);
        x.retry = {}; apply16(p.id); const a = x.applications.at(-1);
        out.mark = a && a.c505; out.fee = tuition16(p, a);
        const old = { ...a, id: 'old-a', c505: undefined }; delete old.c505;
        out.old = tuition16(p, old);
        return out;
      });
      check(!BASE && r && r.base > 0 && r.card === 0, '3. Россия: бюджетные места техникума — плата 0 (до заявки, по правилам сегодня)', r);
      check(!BASE && r && r.mark && r.mark.cc === 'ru' && r.mark.fee === 0 && r.mark.stip > 0 && r.fee === 0, '3. заявка помнит правила страны (a.c505), плата по ней — 0', r);
      check(!BASE && r && Math.abs(r.old - r.base) < 1e-6, '3. заявка до 505 (без a.c505) — прежняя плата', r);
      check(!errors.length, '3. без ошибок страницы', errors);
      await ctx.close();
    }

    if (want(4)) {
      const one = async (country, seed) => {
        const { pg, ctx, errors } = await page(browser, { seed, country });
        const r = await ev(pg, () => {
          const out = {}, x = path16(); __noAuto(); window.gate276 = () => true;
          s.cash = c().cost * 3;
          const cand = programs16.filter(q => q.level === 'vocational' && q.country === s.country && q.city === residenceCity() && !q.occupation68);
          const p = cand.find(q => !admission16(q).why.length);
          if (!p) return { none: 1, why: cand.slice(0, 3).map(q => admission16(q).why) };
          x.retry = {}; apply16(p.id); const a = x.applications.at(-1); a.status = 'accepted';
          studyStart16(a.id, 'self');
          out.study = !!x.study; out.mark = a.c505; out.months = p.months;
          out.line = (at27514(1, lines27514).inc || []).filter(l => /505/.test(l.id)).map(l => [l.id, Math.round(l.v)]);
          out.mb = monthlyBudget().college505;
          out.want = at27514(1, () => Math.round(pay505()));
          const F = forecast27514(6), fact = [], paid = [];
          const rand = Math.random; Math.random = __calm(rand);
          try { for (let k = 0; k < 6; k++) { __month(); fact.push(s.cash); paid.push(x.study ? x.study.paid505 || 0 : -1); } } finally { Math.random = rand; }
          out.F = F.map(f => Math.round(f.cash)); out.fact = fact.map(Math.round); out.paid = paid;
          out.bad = __bad();
          return out;
        });
        await ctx.close();
        return { r, errors };
      };
      const A = await one('de', 5054);
      const r = A.r;
      check(!BASE && r && r.study && r.mark && r.mark.dual > 0 && r.mark.fee === 0, '4. Германия: Ausbildung — заявка помнит дуальную систему, учёба началась', r && { study: r.study, mark: r.mark });
      check(!BASE && r && r.line && r.line.some(l => l[0] === 'dual505' && l[1] === Math.round(r.want)) && Math.round(r.mb) === Math.round(r.want) && r.want > 0, '4. строка «Плата ученику · Ausbildung» и monthlyBudget — одна сумма', r && { line: r.line, mb: r.mb, want: r.want });
      check(!BASE && r && r.F && r.fact && r.F.every((v, i) => Math.abs(v - r.fact[i]) <= 1), '4. прогноз = факт на 6 месяцев', r && { F: r.F, fact: r.fact, paid: r.paid });
      check(!BASE && r && r.paid && r.paid[5] > 0 && Math.abs(r.paid[5] - 6 * r.want) <= 6, '4. плата ученику пришла за каждый месяц', r && { paid: r.paid, want: r.want });
      check(r && Array.isArray(r.bad) && !r.bad.length && !A.errors.length, '4. NaN нет, ошибок нет', [r && r.bad, A.errors]);
      const K = await one('kz', 5055);
      const k = K.r;
      check(!BASE && k && k.line && k.line.some(l => l[0] === 'stip505' && l[1] > 0) && k.F && k.F.every((v, i) => Math.abs(v - k.fact[i]) <= 1), '4. Казахстан: стипендия колледжа — строкой, прогноз = факт', k);
    }

    if (want(5)) {
      const { pg, ctx, errors } = await page(browser, { seed: 5056, country: 'de' });
      const r = await ev(pg, () => {
        const out = {};
        const p = programs16.find(q => q.level === 'vocational' && q.country === 'de');
        const card = programBuild273(p, { title: '' });
        out.row = (card.rows || []).find(q => q.label === 'Колледж');
        window.__fix427On = 1; try { romanceState18(); } catch (e) {} const before = SNAP(); programDetails16(p.id); trainingMenu68('careworker', 'de'); render(); const after = SNAP();
        out.same = before === after; out.diff = out.same ? [] : __diff(before, after);
        if ($('#modal').open) closeModal();
        return out;
      });
      check(!BASE && r && r.row && /Ausbildung/.test(r.row.value) && /платят/.test(r.row.note), '5. карточка программы: строка «Колледж · Ausbildung», плата ученику', r && r.row);
      check(r && r.same, '5. окна и отрисовка не пишут в s', r && r.diff);
      check(!errors.length, '5. без ошибок страницы', errors);
      await ctx.close();
    }

    if (want(6)) {
      const { pg, ctx, errors } = await page(browser, { seed: 5057, country: 'kz', index: NO505 });
      const r = await ev(pg, () => {
        const a = prog16('kz-c505-3-care-vocational'), b = prog16('profession68-kz-c505-3-careworker'), c = prog16('ph-c505-1-trade-vocational');
        return { a: a && [a.id, a.country, a.field, a.level, !!uni16(a)], b: b && [b.id, b.field, b.level], c: c && [c.id, c.level], q: !!window.__q505 };
      });
      check(!BASE && r && r.q && r.a && r.a[1] === 'kz' && r.a[2] === 'care' && r.a[3] === 'vocational' && r.a[4] && r.b && r.b[2] === 'vocational' && r.c && r.c[1] === 'vocational', '6. откат: прежняя сборка находит программы cc-c505-… (прокладка fixes27590-q.js)', r);
      check(!errors.length, '6. без ошибок страницы', errors);
      await ctx.close();
    }

    // 7. По проверке 505: правила работы и пул учёбы людей не меняются; залог 456 и показ платы; откат — город и плата.
    if (want(7)) {
      const grab = async (index, on) => {
        const { pg, ctx, errors } = await page(browser, { seed: 5058, country: 'kz', index, on });
        const r = await ev(pg, () => {
          const ent = {};
          for (const k of ['midwife|th', 'midwife|ae', 'radiographer|ph', 'nurse|ph', 'careworker|kz']) { const [p, cc] = k.split('|'); try { const e = entry295(p, cc); ent[k] = e ? e.dip + '|' + e.e : null; } catch (e) { ent[k] = 'ERR'; } }
          const picks = [];
          for (let i = 0; i < 16; i++) {
            const p = person('Знакомый', 30, i % 2 ? 'm' : 'f', s.country); p.id = 'npc505-' + i; p.privateCash = 1e12; p.alive = true; p.age = 30; p.country = s.country; s.people.push(p);
            const a = adultState55(p); a.plan = null; a.nextReview = 0; a.job = null;
            try { startAdultPlan55(p, 'study'); picks.push(a.plan ? a.plan.program : '-'); } catch (e) { picks.push('ERR'); }
          }
          return { ent, picks, own: Object.prototype.hasOwnProperty.call(programs16, 'filter') };
        });
        await ctx.close();
        return { r, errors };
      };
      const A = await grab(INDEX0, true), B = await grab(NO505, false);
      check(!BASE && A.r && B.r && JSON.stringify(A.r.ent) === JSON.stringify(B.r.ent), '7. ступень входа 295 (акушерка в Таиланде и ОАЭ, рентгенолаборант на Филиппинах) — как без 505', [A.r && A.r.ent, B.r && B.r.ent]);
      check(!BASE && A.r && B.r && JSON.stringify(A.r.picks) === JSON.stringify(B.r.picks) && A.r.picks.some(x => x !== '-') && !A.r.own, '7. люди мира выбирают учёбу без колледжей 505 — та же программа, что без 505', [A.r && A.r.picks, B.r && B.r.picks]);
      check(!A.errors.length && !B.errors.length, '7. без ошибок страницы', [A.errors, B.errors]);
      {
        const { pg, ctx, errors } = await page(browser, { seed: 5059, country: 'ph' });
        const r = await ev(pg, () => {
          const p = programs16.find(q => q.c505 && q.country === 'ph' && !q.occupation68), out = { id: p && p.id };
          const a = { id: 'a505t', program: p.id, status: 'offered', c505: { v: 505, cc: 'ph', fee: 0, dual: 0, from: 0, stip: 0 } };
          out.dep = depQ456(a, p);
          path16().applications.push(a);
          const d = programDetailData20(p), sec = (d.sections || []).find(q => q.title === 'Расходы и сроки'), row = sec && sec.rows.find(q => /^Уч[её]ба$/.test(q.label));
          out.row = row && row.value; out.want = money(tuition16(p, a)) + '/мес.';
          path16().applications.pop();
          return out;
        });
        check(!BASE && r && r.dep == null && r.row === r.want, '7. бесплатный колледж Филиппин: залога 456 нет, «Подробнее» — та же плата, что tuition16', r);
        check(!errors.length, '7. без ошибок страницы (Филиппины)', errors);
        await ctx.close();
      }
      {
        const { pg, ctx, errors } = await page(browser, { seed: 5060, country: 'ph', index: NO505 });
        const r = await ev(pg, () => {
          const p = prog16('ph-c505-2-care-vocational'), o = prog16('profession68-ph-c505-2-careworker');
          const full = p ? tuition16(p, null) : null, free = p ? tuition16(p, { c505: { fee: 0 } }) : null;
          return { city: p && p.city, want: cities.ph[1], occ: o && o.occupation68, full, free };
        });
        check(!BASE && r && r.city === r.want && r.free === 0 && r.full > 0, '7. откат: замена программы колледжа — в городе колледжа, плата по правилам заявки (a.c505.fee)', r);
        check(!BASE && r && (r.occ == null || r.occ === 'careworker'), '7. откат: подготовка к профессии — та же профессия, если есть', r);
        check(!errors.length, '7. без ошибок страницы (откат)', errors);
        await ctx.close();
      }
    }
  } finally { await browser.close(); }
  console.log(`\n${pass} ok, ${fail} fail`);
  process.exit(fail ? 1 : 0);
})();
