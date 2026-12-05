// Стенд сборки 310 «Эмиграция»: длинные жизни, где герой в 28–34 года уезжает за границу прежними путями игры
// (следом за родителями — семейное разрешение, или по найму — отклик на вакансию за границей, оффер, рабочее
// разрешение, переезд). Дальше игрок — tools/harness.js (случайные действия) и policy jobs305_lives: учится и ищет
// работу по подсказкам игры; с 310 он ещё делает первый шаг из «Что мешает работать» (emigrSteps310) — то, что игра
// показывает на экране. Считает годы 45–54 без работы у уехавших, время до первой работы после переезда, долю
// работающих ниже квалификации и причины (нет права работать, язык, диплом не признан, нет вакансий, поиск выключен).
//   node tools/emigr310_lives.js N [до возраста=56] [доля действий=0.3] [зерно=7] [параллельно=3]
//   BASE=1 — без файлов 310; ONLY=1 — только с 310; CC=ru,br,… — родина по кругу; TO=de,nl,… — куда уезжают;
//   OUT=файл.json — сырые данные; SUMMARY=файл.json — только сводка.
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json' };
const N = +process.argv[2] || 6, MAX = +process.argv[3] || 56, ACT = +(process.argv[4] || .3), SEED = +process.argv[5] || 7, PAR = +process.argv[6] || 3;
const HARNESS = fs.readFileSync(path.join(__dirname, 'harness.js'), 'utf8').replace(/console\.log\(/g, '(()=>{})(');
const CC = (process.env.CC || 'ru,br,mx,in,tr,pl,rs,eg,cn,za,ma,id,th,kr,it,es').split(',');
const TO = (process.env.TO || 'de,nl,fr,uk,us,ca,no,jp,au,es,it,pl').split(',');

function policy([i, to]) {
  const FIELDS = Object.keys(fields16), my = FIELDS[i % FIELDS.length], lvl = i % 2 ? 'bachelor' : 'vocational';
  const quiet = fn => { const t = toast; toast = () => {}; try { return typeof forceRun276 === 'function' ? forceRun276(fn) : fn(); } catch (e) { console.error('P310 ' + e.message); } finally { toast = t; } };
  const D = window.__D310 = { moveAge: 28 + (i % 7), to: to === s.country ? 'de' : to, kind: i % 2 ? 'work' : 'family', stage: 0, moved: null, block: {}, steps: {} };
  const cat = w => /ч\/нед|право работать|разрешени|основани/i.test(w) ? 'right' : /\b(A1|A2|B1|B2|C1|C2)\b/.test(w) ? 'lang' : /признан|подтвер/i.test(w) ? 'recog' : /Обязателен диплом|диплом/i.test(w) ? 'diploma' : /допуск|экзамен|^После (диплома|курса)/i.test(w) ? 'license' : /подготовка|стаж|опыт/i.test(w) ? 'skill' : 'other';
  function emigrate() {
    if (D.moved || s.age < D.moveAge || s.dead) return;
    const x = path16(), T = D.to;
    if (s.country === T) { D.moved = { tick: s.clock.ticks, age: s.age, kind: D.kind }; return; }
    if (s.clock.tasks.some(t => t.kind === 'pathMove' || t.kind === 'pathPermit' && !['completed', 'cancelled'].includes(t.state))) return;
    if (s.cash < c().cost * .7) s.cash += c().cost * .7; // переезд оплачивается — стенд не про деньги на дорогу
    if (D.kind === 'work') {
      const acc = x.jobApplications.find(a => a.status === 'accepted' && a.vacancy.country === T);
      if (acc) { if (permission16(T, 'work')) quiet(() => queueMove68('work', acc.id, 'room', null, null)); else quiet(() => applyPermit16('work', acc.id, T)); return; }
      for (const a of x.jobApplications) if (a.status === 'offered' && a.vacancy.country === T && a.expires >= s.clock.ticks) { quiet(() => acceptJob16(a.id)); return; }
      for (const a of x.jobApplications) if (a.status === 'interview' && a.vacancy.country === T && a.expires >= s.clock.ticks) quiet(() => interview16(a.id));
      if (x.jobApplications.some(a => a.vacancy.country === T && ['submitted', 'interviewing'].includes(a.status))) return;
      if (s.age > D.moveAge + 2) { D.kind = 'family'; return; }
      const f = s.job && profession16(s.job.professionId) ? profession16(s.job.professionId).field : my;
      Object.assign(x.view, { field: f, format: 'near', country: T, page: 0 }); x.marketKey = null;
      quiet(() => makeVacancies16());
      for (const v of x.vacancies.slice(0, 12)) if (v.country === T && !jobEligibility16(v).why.length) quiet(() => applyJob16(v.id));
      Object.assign(x.view, { country: s.country }); x.marketKey = null;
      return;
    }
    let p = s.people.find(p => p.alive && ['Мать', 'Отец'].includes(p.role));
    if (!p) p = s.people.find(p => p.alive && p.role === 'Партнер');
    if (!p) { D.moved = { none: true }; return; }
    if (p.country !== T) { p.country = T; p.city = cities[T][0]; if (p.city18) p.city18 = cities[T][0]; }
    p.inner.trust = Math.max(p.inner.trust || 0, 60);
    if (permission16(T, 'study')) quiet(() => queueMove68('family', p.id, 'room', null, null)); else quiet(() => applyPermit16('family', p.id, T));
  }
  window.__P310 = () => {
    if (!s || s.dead) return;
    try { emigrate(); } catch (e) { console.error('P310 move ' + e.message); }
    const x = path16();
    if (x.study && x.study.status === 'paused') quiet(() => pauseStudy16());
    if (x.study && s.clock.ticks - (x.study.started295 ??= s.clock.ticks) > 2 * ((prog16(x.study.program) || {}).months || 48)) quiet(() => endStudy16());
    for (const a of x.applications) { if (a.status === 'offered') quiet(() => acceptStudy16(a.id)); if (a.status === 'accepted' && !x.study) for (const pay of ['family', 'self', 'loan']) { quiet(() => studyStart16(a.id, pay)); if (x.study) break; } }
    if (s.age >= 17 && s.age <= 20 && !x.study && !x.diplomas.some(d => d && !d.legacy) && !x.applications.some(a => ['submitted', 'offered', 'accepted', 'enrolled'].includes(a.status))) {
      const city = residenceCity(), pool = programs16.filter(p => p.country === s.country && p.city === city && p.field === my && p.level === lvl && !p.english2791 && !p.copy27911);
      const pool2 = pool.length ? pool : programs16.filter(p => p.country === s.country && p.city === city && p.level === lvl);
      if (pool2.length) quiet(() => apply16(pool2[(i + s.age) % pool2.length].id));
    }
    // 310: то, что игра показывает в «Что мешает работать», — первый доступный шаг.
    if (D.moved && !D.moved.none && typeof emigrSteps310 === 'function' && s.age >= 18 && !s.dead) {
      try { for (const st of emigrSteps310()) if (st.act && !st.disabled) { D.steps[st.key] = (D.steps[st.key] || 0) + 1; quiet(st.act); } } catch (e) { console.error('P310 step ' + e.message); }
    }
    if (s.age < 18 || s.job || x.study) return;
    for (const a of x.jobApplications) if (a.status === 'accepted' && a.vacancy.country === s.country) { quiet(() => startJob16(a.id)); if (s.job) return; }
    for (const a of x.jobApplications) { if (a.status === 'offered' && a.expires >= s.clock.ticks && a.vacancy.country === s.country) { quiet(() => acceptJob16(a.id)); quiet(() => startJob16(a.id)); if (s.job) return; } }
    for (const a of x.jobApplications) if (a.status === 'interview' && a.expires >= s.clock.ticks && x.jobApplications.filter(q => q.status === 'interviewing').length < 2) quiet(() => interview16(a.id));
    const live = () => x.jobApplications.filter(a => ['submitted', 'interviewing'].includes(a.status) || a.status === 'interview' && a.expires >= s.clock.ticks).length;
    if (live() >= 2) return;
    const fs3 = [my, FIELDS[(i + s.age) % FIELDS.length], FIELDS[(i * 7 + s.age * 3) % FIELDS.length]];
    // 310: «Места почти без языка» в окне «Что мешает» — игрок смотрит и их (вакансии сервиса).
    try { const lo = typeof emigrSteps310 === 'function' && emigrSteps310().find(q => q.key === 'low'); if (lo) { fs3.push(...(lo.fields || ['service'])); D.steps.low = (D.steps.low || 0) + 1; } } catch (e) {}
    const abroad = s.country !== s.birthCountry, blk = abroad ? (D.block[s.age] ??= { n: 0, ok: 0, only: {} }) : null;
    for (const f of fs3) {
      Object.assign(x.view, { field: f, format: 'near', country: s.country, page: 0 }); x.marketKey = null;
      quiet(() => makeVacancies16());
      for (const v of x.vacancies.slice()) {
        const why = jobEligibility16(v).why;
        if (blk) { blk.n++; if (!why.length) blk.ok++; else { const k = [...new Set(why.map(cat))].sort().join('+'); blk.only[k] = (blk.only[k] || 0) + 1; } }
        if (!why.length) { if (live() < 2) quiet(() => applyJob16(v.id)); continue; }
        if (why.length === 1 && /допуск|^После (диплома|курса|ординатуры|стажировки) — /.test(why[0])) quiet(() => license16(v.profession, v.country));
        if (why.length === 1 && /^Нужен курс/.test(why[0]) && typeof startCourse295 === 'function') quiet(() => startCourse295(v.profession, v.country));
      }
    }
  };
}

async function life(browser, i, off) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  const seed = SEED * 1000 + i;
  await ctx.addInitScript(seed => { let a = seed >>> 0; Math.random = function () { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; let now = 1.7e12; Date.now = () => (now += 7); }, seed);
  await ctx.route('**/*', r => {
    const u = new URL(r.request().url());
    if (u.hostname !== 'game.local') return r.fulfill({ status: 200, body: '', headers: { 'content-type': 'text/plain' } });
    const rel = decodeURIComponent(u.pathname).replace(/^\/+/, '') || 'index.html';
    const f = path.join(ROOT, rel);
    if (/\.(webp|png|jpg|svg)$/.test(rel)) return r.fulfill({ status: 200, body: '', headers: { 'content-type': 'text/plain' } });
    if (!f.startsWith(ROOT) || !fs.existsSync(f)) return r.fulfill({ status: 404, body: '' });
    let body = rel === 'offline-game.js' ? '' : fs.readFileSync(f);
    if (off && rel === 'index.html') body = String(body).replace(/<script src="emigr310(-data)?\.js[^"]*"><\/script>/g, '');
    r.fulfill({ status: 200, body, headers: { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' } });
  });
  const pg = await ctx.newPage(), errors = [];
  pg.on('pageerror', e => errors.push(String(e.message).slice(0, 200)));
  await pg.goto('http://game.local/index.html');
  await pg.waitForFunction("typeof start==='function'&&document.querySelector('#country')");
  const cc = CC[i % CC.length], to = TO[(i * 5 + 3) % TO.length];
  await pg.evaluate(([cc, age]) => { for (const [k, v] of [['startAge', age], ['country', cc]]) { const e = document.getElementById(k); if (e) { e.value = v; e.dispatchEvent(new Event('change', { bubbles: true })); } } }, [cc, '18']);
  await pg.evaluate(() => [...document.querySelectorAll('button')].find(b => /Родиться/.test(b.textContent)).click());
  await pg.waitForFunction("typeof s!=='undefined'&&s&&s.clock");
  await pg.evaluate(() => { try { if (typeof startupNotice180 === 'function' && startupNotice180()) finishStartup180(false); if (typeof tutorialActive180 === 'function' && tutorialActive180()) endTutorial180('skipped'); } catch (e) {} });
  await pg.evaluate(HARNESS);
  await pg.evaluate(policy, [i, to]);
  const years = {}; let st = { age: 0, dead: false }, nan = [];
  const t0 = Date.now();
  for (let k = 0; k < 4000 && !st.dead && st.age < MAX && Date.now() - t0 < 1800e3; k++) {
    await pg.evaluate(() => { try { __P310(); } catch (e) { console.error('P310 ' + e.message); } });
    st = await pg.evaluate(`__H.run(6,${ACT})`);
    await pg.evaluate('__H.dump()');
    const y = await pg.evaluate(() => {
      const x = s.path16 || {}, bad = [], D = window.__D310 || {};
      for (const [k, v] of Object.entries({ cash: s.cash, mood: s.mood, health: s.health })) if (typeof v === 'number' && !Number.isFinite(v)) bad.push(k);
      const j = s.job, p = j && profession16(j.professionId), ord = { certificate: 0, vocational: 1, bachelor: 2, master: 3, phd: 4 };
      const top = Math.max(-1, ...(x.diplomas || []).filter(d => d && !d.legacy).map(d => ord[d.level] ?? -1));
      const below = !!(j && top >= 2 && (!p || !p.required || (ord[p.required] ?? 0) < 2));
      const lang = country16[s.country][0];
      let right = null, reside = null, citizen = null;
      try { citizen = citizenRight31(s.country); const r = rights31(s.country); reside = r.reside; right = citizen || permission16(s.country, 'work'); } catch (e) {}
      const foreign = (x.diplomas || []).some(d => d && !d.legacy && d.country && d.country !== s.country);
      return { age: s.age, cc: s.country, born: s.birthCountry, job: !!j, own: !!(typeof owner283 === 'function' && owner283()), retired: !!(typeof retired283 === 'function' && retired283()),
        prof: j && j.professionId || null, study: !!x.study, below, top, lvl: Math.floor((x.languages || {})[lang] || 0), lang,
        right, reside, citizen, search: !!x.search, foreign, recog: x.recog310 ? Object.keys(x.recog310).length : 0,
        recogNeed: (() => { try { const o = typeof emigrState310 === 'function' && emigrState310(); return !!(o && (o.recog.length || o.reg.length)); } catch (e) { return false; } })(),
        moved: D.moved || null, block: D.block && D.block[s.age] || null, steps: D.steps || {}, bad,
        // 310: разбор возвращений — основание, деньги, срок разрешения, шаг продления.
        dx: (() => { try { if (typeof emigrState310 !== 'function') return null; const o = emigrState310(); if (!o) return null;
          const par = (typeof parents17 === 'function' ? parents17() : []).map(p => [p.alive ? 1 : 0, p.country, Math.round(p.inner?.trust ?? -1)]);
          const fam = emigrSteps310().find(q => q.key === 'family'); const fee = c().cost * .004;
          return { anch: familyAnchors310(o.cc).length, par, cash: Math.round(expenseAvailable231() / fee * 10) / 10, left: o.end && o.end.until !== null ? o.end.until - s.clock.ticks : null,
            reside: o.reside, fam: fam ? (fam.disabled ? 'x:' + fam.why : 'ok') : null, item: decisionItems24().filter(i => i.ref && i.ref.kind === 'emigr310').map(i => i.ref.id + ':' + i.title).join('|') };
        } catch (e) { return 'err ' + e.message; } })() };
    });
    years[y.age] = y; if (y.bad.length) nan.push(y.age + ':' + y.bad.join(','));
  }
  await ctx.close();
  return { i, cc, to, off, years, nan, errors: errors.slice(0, 5), end: st };
}

function summary(out) {
  for (const b of [true, false]) {
    const rs = out.filter(r => r.off === b && r.years); if (!rs.length) continue;
    let n = 0, u = 0, nh = 0, uh = 0, jobs = 0, below = 0; const why = {}, firsts = [], none = [];
    for (const r of rs) {
      const ys = Object.values(r.years).sort((a, b) => a.age - b.age), mv = ys.map(y => y.moved).filter(Boolean).at(-1);
      let firstAbroad = null, firstJob = null;
      for (const y of ys) {
        const abroad = y.cc !== y.born;
        if (abroad && firstAbroad === null) firstAbroad = y.age;
        if (abroad && firstAbroad !== null && firstJob === null && y.job) firstJob = y.age;
        if (abroad && y.job) { jobs++; if (y.below) below++; }
        if (y.age < 45 || y.age > 54 || y.study || y.retired) continue;
        if (abroad) {
          n++;
          if (!y.job && !y.own) {
            u++;
            const k = !y.reside ? 'нет проживания' : !y.right ? 'нет права работать' : y.lvl < 3 ? 'язык ниже B1' : !y.search ? 'поиск выключен' : !b && y.recogNeed ? 'диплом не признан' : 'нет вакансий/отказы';
            why[k] = (why[k] || 0) + 1;
          }
        } else { nh++; if (!y.job && !y.own) uh++; }
      }
      if (firstAbroad !== null) { if (firstJob !== null) firsts.push(firstJob - firstAbroad); else none.push(r.i); }
    }
    const med = a => a.length ? a.slice().sort((x, y) => x - y)[Math.floor(a.length / 2)] : '—';
    const went = rs.filter(r => Object.values(r.years).some(y => y.cc !== y.born)), back = went.filter(r => { const l = Object.values(r.years).sort((a, b) => a.age - b.age).at(-1); return l && l.cc === l.born; });
    console.log((b ? 'БЕЗ 310' : 'С 310  ') + ' · жизней ' + rs.length + ' · уехали ' + went.length + ' (вернулись домой ' + back.length + ')' +
      ' · 45–54 у уехавших без работы ' + (n ? Math.round(100 * u / n) + '% (' + n + ' лет)' : '—') + ' · дома ' + (nh ? Math.round(100 * uh / nh) + '% (' + nh + ')' : '—') +
      ' · до первой работы после переезда, лет: медиана ' + med(firsts) + ' (' + firsts.join(',') + '), не нашли ' + none.length +
      ' · ниже квалификации ' + (jobs ? Math.round(100 * below / jobs) + '% (' + jobs + ' лет работы)' : '—') +
      ' · NaN ' + rs.reduce((n, r) => n + r.nan.length, 0) + ' · ошибок ' + rs.reduce((n, r) => n + r.errors.length, 0));
    console.log('   почему без работы (45–54, уехавшие): ' + Object.entries(why).sort((a, b) => b[1] - a[1]).map(([k, v]) => k + ' ' + v).join(', '));
    const bl = {}; let bn = 0, bok = 0;
    for (const r of rs) for (const y of Object.values(r.years)) if (y.block && y.cc !== y.born) { bn += y.block.n; bok += y.block.ok; for (const [k, v] of Object.entries(y.block.only)) bl[k] = (bl[k] || 0) + v; }
    console.log('   вакансии за границей: проходят ' + (bn ? Math.round(100 * bok / bn) : 0) + '% из ' + bn + ' · не проходят: ' + Object.entries(bl).sort((a, b) => b[1] - a[1]).slice(0, 8).map(([k, v]) => k + ' ' + Math.round(100 * v / Math.max(1, bn)) + '%').join(', '));
    const stp = {}; for (const r of rs) { const last = Object.values(r.years).at(-1) || {}; for (const [k, v] of Object.entries(last.steps || {})) stp[k] = (stp[k] || 0) + v; }
    if (Object.keys(stp).length) console.log('   шаги «что мешает»: ' + Object.entries(stp).map(([k, v]) => k + ' ' + v).join(', '));
  }
}

if (process.env.SUMMARY) { summary(JSON.parse(fs.readFileSync(path.resolve(process.env.SUMMARY), 'utf8'))); process.exit(0); }
(async () => {
  const browser = await chromium.launch({ args: ['--no-sandbox', '--disable-dev-shm-usage'] });
  const runs = [];
  for (let i = 0; i < N; i++) { if (process.env.IDX && !process.env.IDX.split(',').includes(String(i))) continue; if (process.env.ONLY !== '1') runs.push([i, true]); if (process.env.BASE !== '1') runs.push([i, false]); }
  const out = [];
  let next = 0;
  await Promise.all(Array.from({ length: PAR }, async () => { while (next < runs.length) { const [i, b] = runs[next++]; const r = await life(browser, i, b).catch(e => ({ i, off: b, fatal: String(e).slice(0, 300) })); out.push(r); if (process.env.OUT) fs.writeFileSync(path.resolve(process.env.OUT), JSON.stringify(out)); console.log((b ? 'без 310 ' : 'с 310   ') + i + ' ' + (r.cc || '') + '→' + (r.to || '') + ' до ' + (r.end ? r.end.age : '?') + (r.fatal ? ' ОШИБКА ' + r.fatal : '') + (r.errors && r.errors.length ? ' ошибки: ' + r.errors.join(' | ') : '') + (r.nan && r.nan.length ? ' NaN: ' + r.nan.join(' ') : '')); } }));
  await browser.close();
  summary(out);
})().catch(e => { console.error(e); process.exit(1); });
