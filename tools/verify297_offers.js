// Проверки сборки 297 «Предложения, которые приходят сами» (offers297.js, просьба владелицы 78).
// node tools/verify297_offers.js; BASE=1 — без offers297.js (метрика «ниже нынешней без причины» должна упасть);
// INF=off — игра без индекса 294 (сценарии денег гоняются и так, и так: первый проход — как задано, второй — INF=off).
// N=200 — зёрен на страну (по умолчанию 200).
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml' };
const INDEX = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const BASE = process.env.BASE === '1';
const N = +(process.env.N || 200);
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)) : '')); };
const note = t => console.log('     ' + t);

async function page(browser, { country = 'us', seed = 297, viewport = { width: 1280, height: 900 }, inf = process.env.INF || '' } = {}) {
  const ctx = await browser.newContext({ viewport, deviceScaleFactor: 1 });
  await ctx.addInitScript(seed => {
    const gen = s0 => { let a = s0 >>> 0; return function () { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
    Math.random = gen(seed);
    const side = gen(seed ^ 0x5bd1e995);
    const wrap = f => typeof f !== 'function' ? f : function (...args) { const r = Math.random; Math.random = side; try { return f.apply(this, args); } finally { if (Math.random === side) Math.random = r; } };
    for (const k of ['setTimeout', 'setInterval', 'requestAnimationFrame', 'queueMicrotask']) { const o = window[k]; if (typeof o === 'function') window[k] = function (f, ...rest) { return o.call(window, wrap(f), ...rest); }; }
  }, seed);
  await ctx.addInitScript(() => { let d = 1764000000000; Date.now = () => d++; window.__now0 = () => { d = 1764000000000; }; });
  await ctx.addInitScript(inf => { if (inf === 'off') window.__inf294Off = true; }, inf);
  await ctx.addInitScript(() => document.addEventListener('DOMContentLoaded', () => { const st = document.createElement('style'); st.textContent = '*{text-transform:none!important}'; document.head.appendChild(st); })); /* 541: проверки читают подписи без прописных «Масла» (393.11) */
  await ctx.route('**/*', r => {
    const u = new URL(r.request().url());
    if (u.hostname !== 'game.local') return r.abort();
    const rel = decodeURIComponent(u.pathname).replace(/^\/+/, '') || 'index.html';
    const f = path.join(ROOT, rel);
    if (!f.startsWith(ROOT) || !fs.existsSync(f)) return r.fulfill({ status: 404, body: '' });
    let body = rel === 'offline-game.js' ? '' : fs.readFileSync(f);
    if (BASE && rel === 'index.html') body = INDEX.replace(/<script src="offers297\.js[^"]*"><\/script>/, '');
    r.fulfill({ status: 200, body, headers: { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' } });
  });
  const pg = await ctx.newPage(); const errors = [];
  pg.on('pageerror', e => errors.push(String(e.message)));
  await pg.goto('http://game.local/index.html');
  await pg.waitForFunction("typeof start==='function'&&document.querySelector('#country')");
  await pg.evaluate(c => { for (const [k, v] of [['startAge', '18'], ['country', c]]) { const e = document.getElementById(k); if (!e) continue; e.value = v; e.dispatchEvent(new Event('change', { bubbles: true })); } }, country);
  await pg.evaluate(seed => { Math.random = seeded269(seed); window.__now0(); [...document.querySelectorAll('button')].find(b => /Родиться/.test(b.textContent)).click(); }, seed);
  await pg.waitForFunction("typeof s!=='undefined'&&s&&s.clock");
  await pg.evaluate(() => {
    try { if (typeof startupNotice180 === 'function' && startupNotice180()) finishStartup180(false); if (typeof tutorialActive180 === 'function' && tutorialActive180()) endTutorial180('skipped'); } catch (e) {}
    if ($('#modal').open) closeModal();
    s.pending = []; s.clock.running = false;
    try { localStorage.clear(); } catch (e) {}
    window.save = function () { return true; }; if (typeof flushSave264 === 'function') window.flushSave264 = function () {};
    for (let i = 1; i < 20000; i++) { clearInterval(i); clearTimeout(i); } window.setInterval = () => 0;
  });
  await pg.evaluate(helpers);
  return { pg, ctx, errors };
}

function helpers() {
  window.__close = () => { if ($('#modal').open) closeModal(); s.pending = []; };
  // Работа «как после найма»: профессия, ступень, часы, зарплата — доля вилки этой ступени.
  window.__job = (prof, { hours = 40, rank = 1, x = 1, months = 60, employer = 'Проверка 297' } = {}) => {
    const p = profession16(prof), city = residenceCity(), X = path16();
    s.age = Math.max(s.age, 34); s.birthYear = s.year - s.age; s.skill = 85;
    if (p.required && !hasDiploma16(p.field, p.required)) X.diplomas.push({ id: 'd297-' + p.field + p.required, field: p.field, level: p.required, title: 'Диплом', university: 'Проверка', year: s.year - 10 });
    if (p.license && !X.licenses.includes(p.id + ':' + s.country)) X.licenses.push(p.id + ':' + s.country);
    X.experience.skills[p.field] = 85; X.experience.fields[p.field] = Math.max(X.experience.fields[p.field] || 0, months);
    X.experience.jobs = X.experience.jobs || {}; X.experience.jobs[p.id] = months;
    for (const l of Object.keys(X.languages)) X.languages[l] = Math.max(X.languages[l], 6);
    X.languages.en = 6;
    s.job = { title: p.title, employer, professionId: p.id, salary: 1, tenure: months / 12, format: 'near', language: country16[s.country][0], allowedCountries: [s.country], workplace: { country: s.country, city, area: s.housing.area }, fullHours28: 40, hours28: hours, v27524: 1 };
    s.workHours = hours; s.hoursJob = s.job.title;
    if (rank > 1) s.job.rank27524 = rank;
    const b = band27524Of(s.job);
    s.job.salary = Math.round(b.min + (b.max - b.min) * .5 * x);
    s.job.hireFull27524 = Math.round(s.job.salary / (hours / 40));
    const c = company18(); c.size = 'medium'; c.months = months; c.performance = 80;
    return { salary: s.job.salary, band: b };
  };
  // Предложение «сейчас»: прежний путь inboundOffer, бросок месяца — проходит.
  window.__offer = () => {
    const X = path16(); X.lastInbound = -999; const n0 = X.jobApplications.length, r = Math.random;
    Math.random = () => 0.001;
    try { inboundOffer(); } finally { Math.random = r; }
    return X.jobApplications.length > n0 ? X.jobApplications[X.jobApplications.length - 1] : null;
  };
  // Мог бы герой получить эту работу по вакансии: рынок профессии (тот же makeVacancies16), полная ставка, требования.
  window.__holdable = prof => {
    __job(prof); const X = path16(), keep = { ...X }, p = profession16(prof);
    try { X.view = { ...X.view, country: s.country, field: p.field, format: 'near' }; X.marketKey = null; X.careerMarket45 = null; X.marketVersion28 = null; makeVacancies16();
      return X.vacancies.some(v => v.profession === prof && !v.entry45 && (v.fraction28 ?? 1) === 1 && !jobEligibility16(v).why.length);
    } finally { for (const k of Object.keys(X)) if (!(k in keep)) delete X[k]; Object.assign(X, keep); }
  };
  window.__finite = o => { const bad = []; const walk = (v, k, d) => { if (typeof v === 'number' && !Number.isFinite(v)) bad.push(k); else if (v && typeof v === 'object' && d < 4) for (const [a, b] of Object.entries(v)) walk(b, k + '.' + a, d + 1); }; walk(o, '', 0); return bad; };
  window.__modal = () => ({ open: $('#modal').open, title: ($('#modal h2') || $('#modal h3') || {}).textContent || '', text: $('#modal').innerText.replace(/\s+/g, ' '),
    buttons: [...document.querySelectorAll('#modal button')].filter(b => b.innerText.trim() && b.innerText.trim() !== '×').map(b => (typeof optLabel273 === 'function' && optLabel273(b)) || b.innerText.split('\n')[0].trim()) });
  window.__click = label => { const b = [...document.querySelectorAll('#modal button')].find(b => ((typeof optLabel273 === 'function' && optLabel273(b)) || b.innerText.split('\n')[0].trim()) === label); if (!b) return false; b.click(); return true; };
}

// Сценарий метрики: N зёрен в стране, работающий герой с разной профессией, ступенью, часами и зарплатой в вилке.
async function metric(pg, n) {
  return pg.evaluate(n => {
    // Профессии, которые такой герой мог получить по вакансии (профильная подготовка 46, предмет учителя — нет).
    const X = path16(), profs = professions16.filter(p => !(typeof alias290 !== 'undefined' && alias290[p.id]) && !p.license).map(p => p.id).filter(__holdable);
    const out = { n: 0, offers: 0, below: 0, belowNoWhy: 0, belowWhy: 0, rel: 0, idle: [], kinds: {}, ups: [], nan: [], rows: [], over: 0, upRank: 0, stale: 0 };
    for (let i = 0; i < n; i++) {
      s.clock.ticks += 1;
      const prof = profs[(i * 7) % profs.length], rank = 1 + (i % 4), hours = [40, 40, 40, 30, 20][i % 5], x = [0, .5, 1, 1.5, 2, 2.6][i % 6];
      let setup; try { setup = __job(prof, { hours, rank, x, months: 12 + (i % 9) * 18 }); } catch (e) { out.nan.push('setup ' + prof + ': ' + e.message); continue; }
      out.n++;
      const keep = JSON.stringify({ v: X.vacancies, view: X.view, k: X.marketKey });
      const a = __offer();
      if (JSON.stringify({ v: X.vacancies, view: X.view, k: X.marketKey }) !== keep) out.stale++;
      if (!a) continue;
      out.offers++;
      const v = a.vacancy, i297 = v.inbound297, cur = s.job.salary, pay = localAmount16(v.salary, v.country), why = i297 && i297.reason;
      const kind = i297 ? i297.kind : 'old'; out.kinds[kind] = (out.kinds[kind] || 0) + 1;
      if (v.profession === s.job.professionId) out.rel++;
      if (kind === 'idle' || kind === 'view' || kind === 'old') { out.idle.push(prof); }
      if (pay < cur - 0.5) { out.below++; if (why) out.belowWhy++; else { out.belowNoWhy++; if (out.rows.length < 5) out.rows.push({ prof, rank, hours, cur, pay, kind, title: v.title }); } }
      if (!why && pay >= cur && (kind === 'same' || kind === 'up')) out.ups.push(pay / cur - 1);
      if (i297 && i297.kind === 'up') out.upRank++;
      const bad = __finite({ v, a }); if (bad.length) out.nan.push(prof + ':' + bad.join(','));
      if (!Number.isFinite(v.salary) || v.salary <= 0) out.nan.push(prof + ': salary ' + v.salary);
      X.jobApplications.pop();
    }
    out.ups.sort((a, b) => a - b);
    out.med = out.ups.length ? out.ups[Math.floor(out.ups.length / 2)] : null;
    out.max = out.ups.length ? out.ups[out.ups.length - 1] : null;
    out.min = out.ups.length ? out.ups[0] : null;
    delete out.ups;
    return out;
  }, n);
}

(async () => {
  const browser = await chromium.launch();
  try {
    // 0. Порядок файлов.
    if (!BASE) {
      const order = [...INDEX.matchAll(/<script src="([^"?]+)/g)].map(m => m[1]);
      const i = order.indexOf('offers297.js'), b = order.indexOf('bootstrap61.js');
      check(i > 0 && i < b && require('./order_check').tail(order, i, b) /* 275.75: общая проверка порядка */ && i > order.indexOf('pensions2831.js') && i > order.indexOf('fixes27563.js'), '0. offers297.js — последним перед bootstrap61.js', order.slice(i - 2, b + 1));
      const assets = fs.readFileSync(path.join(ROOT, 'offline-assets.json'), 'utf8');
      check(/"offers297\.js"/.test(assets) && /life-offline-(29[7-9]|3[01]\d)/.test(fs.readFileSync(path.join(ROOT, 'offline-worker.js'), 'utf8')), '0. offline-assets.json и кэш');
    }

    // 1. Метрика: работающему — не ниже нынешней без причины; по профессии; NaN нет. Страны × зёрна, индекс 294 и INF=off.
    const passes = [process.env.INF || '', 'off'].filter((v, i, a) => a.indexOf(v) === i);
    for (const inf of passes) {
      for (const cc of ['us', 'ru', 'tr', 'jp', 'nl', 'in']) {
        const { pg, ctx, errors } = await page(browser, { country: cc, inf });
        // Время вперёд: индекс 294 успеет отличаться от 1 (зарплаты и цены 2022–2030).
        await pg.evaluate(cc => { s.year += 6; s.age += 6; s.birthYear = s.year - s.age; s.clock.ticks += 72; s.visualSeed33 = 'v297-' + cc; }, cc);
        const r = await metric(pg, N);
        const tag = cc + (inf === 'off' ? ' · INF=off' : '');
        note(tag + ': предложений ' + r.offers + '/' + r.n + ', ниже нынешней ' + r.below + ' (с причиной ' + r.belowWhy + '), по своей профессии ' + r.rel + (r.idle.length ? ' (запасной путь: ' + [...new Set(r.idle)].join(',') + ')' : '') + ', виды ' + JSON.stringify(r.kinds) + ', прибавка без причины: медиана ' + (r.med == null ? '—' : Math.round(r.med * 100) + '%') + ', от ' + (r.min == null ? '—' : Math.round(r.min * 100) + '%') + ' до ' + (r.max == null ? '—' : Math.round(r.max * 100) + '%'));
        check(r.offers >= r.n * .9, '1. ' + tag + ': работающему предложение собирается (≥ 90% зёрен)', r.offers + '/' + r.n);
        check(r.belowNoWhy === 0, '1. ' + tag + ': ниже нынешней без причины — 0', r.rows);
        check(r.below <= r.offers * .2, '1. ' + tag + ': ниже нынешней (с причиной) — редко, ≤ 20%', r.below + '/' + r.offers);
        check(r.rel >= r.offers * .8 && r.rel + (r.kinds.field || 0) >= r.offers * .97, '1. ' + tag + ': по своей профессии ≥ 80%, остальное — «другая профессия» с пометкой', [r.rel, r.kinds.field || 0, r.offers]);
        check(BASE || r.med != null && r.med >= .05 && r.med <= .25 && r.min >= .049, '1. ' + tag + ': прибавка без причины — от +5%, медиана в 5…25%', [r.min, r.med, r.max]);
        check(r.nan.length === 0, '1. ' + tag + ': NaN и пустых сумм нет', r.nan.slice(0, 3));
        check(r.stale === 0, '1. ' + tag + ': вакансии и фильтры игрока после предложения прежние', r.stale);
        check(errors.length === 0, '1. ' + tag + ': ошибок страницы нет', errors.slice(0, 3));
        await ctx.close();
      }
    }

    // 2. Без работы — по профессии последней работы / диплому; карточка, подтверждение, принятая зарплата, старое сохранение.
    {
      const { pg, ctx, errors } = await page(browser, { country: 'de' });
      // Без offers297.js (BASE=1) части полей нет: упавший сценарий — FAIL его проверок, а не всего теста.
      const ev = async (f, d = {}) => { try { return await pg.evaluate(f); } catch (e) { note('ошибка сценария: ' + String(e.message).split('\n')[0].slice(0, 160)); return d; } };
      const idle = await ev(() => {
        __job('accountant', { months: 48 });
        const X = path16(); X.experience.employment.push({ title: s.job.title, profession: 'accountant', end: s.clock.ticks, months: 48 });
        s.job = null; s.workHours = 0;
        const a = __offer();
        return a ? { prof: a.vacancy.profession, field: profession16(a.vacancy.profession).field, kind: a.vacancy.inbound297?.kind, salary: a.vacancy.salary } : null;
      });
      check(!!idle && idle.field === 'business', '2. без работы — по профессии последней работы (направление «Бизнес»)', idle);

      // Сборка предложения — чистая: s не меняется, случайные числа игры не тратятся (h2752).
      const pure = await ev(() => {
        if (typeof inboundBuild297 !== 'function') return { none: true };
        const out = [];
        for (const [prof, rank, hours] of [['accountant', 3, 40], ['nurse', 1, 30], ['developer', 2, 20]]) {
          try { __job(prof, { rank, hours, months: 90 }); } catch (e) { continue; }
          const was = JSON.stringify(s), r0 = Math.random; let n = 0;
          Math.random = () => { n++; return r0(); };
          let v; try { for (let k = 0; k < 12; k++) v = inboundBuild297(s.clock.ticks + k * 30); } finally { Math.random = r0; }
          out.push({ prof, same: JSON.stringify(s) === was, draws: n, ok: !!v });
        }
        return out;
      }, { none: true });
      check(Array.isArray(pure) && pure.length && pure.every(r => r.same && r.draws === 0), '2. сборка предложения не меняет s и не тратит случайные числа', pure);

      // Работающему — никогда не чужая профессия без пометки: учитель с предметом, новичок, алиас 290, работа без
      // профессии в игре. По 40 тикам на случай: своя профессия (или «другая профессия» с пометкой) либо ничего.
      const edge = await ev(() => {
        const out = {};
        const run = (name, setup) => {
          const r = { n: 0, own: 0, field: 0, mark: 0, none: 0, bad: [], kinds: {} };
          for (let k = 0; k < 40; k++) {
            setup(); const own = s.job.professionId, alias = typeof alias290 !== 'undefined' && alias290[own];
            s.clock.ticks += 31; const a = __offer();
            if (!a) { r.none++; continue; }
            r.n++; const v = a.vacancy, i = v.inbound297 || {};
            r.kinds[i.kind || 'old'] = (r.kinds[i.kind || 'old'] || 0) + 1;
            if (v.profession === own || v.profession === alias) { r.own++; if (own === 'teacher' && v.subject26 !== s.job.subject26) r.bad.push('предмет ' + v.subject26); }
            else if (i.kind === 'field') { r.field++; if (i.change) r.mark++; }
            else r.bad.push(i.kind + ':' + v.profession + ' ' + v.title);
            path16().jobApplications.pop();
          }
          out[name] = r;
        };
        run('teacher', () => {
          __job('teacher', { months: 60 }); s.job.subject26 = 'history'; s.job.title = teachingSubjects26.history.title; s.hoursJob = s.job.title;
          const X = path16(); if (!X.diplomas.some(d => d.subject26 === 'history')) X.diplomas.push({ id: 'd297-hist', field: 'education', level: 'bachelor', subject26: 'history', title: 'Диплом', university: 'Проверка', year: s.year - 10 });
        });
        run('newbie', () => { __job('developer', { months: 6 }); const X = path16(); X.experience.fields.computing = 6; X.experience.jobs.developer = 6; });
        run('camera', () => { __job('cameraOperator', { months: 40 }); s.job.professionId = 'cameraoperator'; s.job.title = 'Видеооператор'; });
        run('legacy', () => { __job('developer', { months: 40 }); delete s.job.professionId; s.job.title = 'Программист старой карьеры'; s.job.careerId = 'code'; });
        run('nofield', () => { __job('developer', { months: 40 }); delete s.job.professionId; s.job.title = 'Непонятная работа'; delete s.job.careerId; });
        return out;
      }, null);
      for (const [k, r] of Object.entries(edge || {})) note('работающий · ' + k + ': ' + JSON.stringify(r));
      check(!!edge && Object.values(edge).every(r => r.bad.length === 0), '2. работающему — своя профессия или «другая профессия» с пометкой, не запасной путь', edge);
      check(!!edge && edge.teacher.own >= 30 && edge.newbie.own >= 30 && edge.camera.own >= 30, '2. учитель с предметом, новичок 6 мес., видеооператор — по своей профессии', edge && [edge.teacher, edge.newbie, edge.camera].map(r => r.own));
      check(!!edge && edge.legacy.field === edge.legacy.n && edge.legacy.mark === edge.legacy.n && edge.legacy.n > 30 && edge.nofield.n === 0, '2. работа без профессии в игре: по направлению прежней карьеры с пометкой, без направления — без предложения', edge && [edge.legacy, edge.nofield]);

      // Другая профессия — в вилке новой профессии; пометка на карточке и выше, и ниже нынешней.
      const fld = await ev(() => {
        const out = { n: 0, outBand: [], noMark: 0, card: 0 };
        for (let k = 0; k < 400 && out.n < 12; k++) {
          __job('doctor', { months: 120, x: 2.6 }); s.clock.ticks += 29; const a = __offer();
          if (!a) continue; const v = a.vacancy, i = v.inbound297;
          if (i.kind === 'field') {
            out.n++; const q = profession16(v.profession), f = { ...s.job, professionId: q.id }; for (const key of ['rank27524', 'hireFull27524', 'company18', 'v27524']) delete f[key];
            const b = band27524Of(f, baseRankOf27524(q), q);
            if (b && (v.salary < b.min - 1 || v.salary > b.max + 1)) out.outBand.push([q.id, v.salary, b.min, b.max]);
            if (!i.change) out.noMark++;
            jobDetails16(a.id, true); if (__modal().text.includes('Другая профессия')) out.card++; __close();
          }
          path16().jobApplications.pop();
        }
        return out;
      }, null);
      check(!!fld && fld.n > 0 && fld.outBand.length === 0 && fld.noMark === 0 && fld.card === fld.n, '2. другая профессия: сумма в вилке новой профессии, пометка «Другая профессия» на карточке', fld);

      // Другой город: город не склоняется.
      const city = await ev(() => {
        // В других городах зарплаты втрое ниже (подмена на время сценария).
        const w0 = wage27524, home = residenceCity(); wage27524 = (cc, c) => w0(cc, c) * (c === home ? 1 : 1 / 3);
        try { for (let k = 0; k < 600; k++) { __job('accountant', { months: 60, x: 2.6 }); s.clock.ticks += 29; const a = __offer(); if (!a) continue; const i = a.vacancy.inbound297; path16().jobApplications.pop(); if (i.kind === 'city' && i.reason) return i.reason; } }
        finally { wage27524 = w0; }
        return '';
      }, '');
      check(/^Другой город — [^:]+: зарплаты там ниже, чем в вашем городе; нужен переезд$/.test(city), '2. «Другой город — Город: …» без склонения города', city);

      // Наём на начальную ступень — без ступени и часов ответственности; ступень выше начальной — пишется.
      const rk = await ev(() => {
        const one = (rank, want) => {
          __job('accountant', { rank, months: 60 }); if (rank === 1) delete s.job.rank27524;
          let a = null; for (let k = 0; k < 80; k++) { s.clock.ticks += 31; if (a) path16().jobApplications.pop(); a = __offer(); if (a && a.vacancy.inbound297.kind === want) break; }
          a.status = 'accepted'; s.workHours = 0; s.clock.tasks = []; startJob16(a.id); __close();
          return { kind: a.vacancy.inbound297.kind, R: a.vacancy.inbound297.rank, saved: s.job.rank27524 ?? null, resp: jobResp27524(s.job) };
        };
        return { base: one(1, 'same'), up: one(1, 'up'), r3: one(3, 'same') };
      }, null);
      check(!!rk && rk.base.kind === 'same' && rk.base.saved === null && rk.base.resp === 0, '2. наём на начальную ступень — без записанной ступени и часов ответственности', rk && rk.base);
      check(!!rk && rk.up.kind === 'up' && rk.up.saved === 2 && rk.r3.saved === 3, '2. ступенью выше / ступень 3 — ступень записана', rk && [rk.up, rk.r3]);

      // Карточка: «Сейчас вы получаете» той же суммой, что в «Моей работе».
      const card = await ev(() => {
        __close(); __job('accountant', { rank: 2, months: 70 });
        s.clock.ticks += 30; const a = __offer(); if (!a) return null;
        jobDetails16(a.id, true);
        const m = __modal(); const want = (money(s.job.salary / 12) + '/мес. на руки').replace(/\s+/g, ' ');
        return { id: a.id, has: m.text.includes('Сейчас вы получаете'), sum: m.text.includes(want), want, src: m.text.includes(a.vacancy.source), text: m.text.slice(0, 400), buttons: m.buttons };
      });
      check(!!card && card.has && card.sum, '2. карточка: «Сейчас вы получаете» и сумма как в «Моей работе»', card && { want: card.want, text: card.text });
      check(!!card && card.src, '2. карточка: откуда предложение', card && card.text);
      const myWork = await ev(() => { __close(); try { const c = employerBuild2732({ opts: [] }, false); return c.rows.map(r => r.value).join(' | '); } catch (e) { return 'ERR ' + e.message; } });
      check(!!card && myWork.replace(/\s+/g, ' ').includes(card.want), '2. «Моя работа» показывает ту же сумму', myWork);

      // Подтверждение: предложение дешевле 85% нынешней.
      const drop = await ev(() => {
        __close(); __job('accountant', { months: 70 });
        s.clock.ticks += 30; const a = __offer();
        a.vacancy.salary = Math.round(s.job.salary * .6); a.vacancy.inbound297 && (a.vacancy.inbound297.reason = 'Меньше часов: 20 ч/нед. вместо 40 — за час на 20% больше');
        a.status = 'offered'; a.expires = s.clock.ticks + 12;
        jobDetails16(a.id, true);
        const clicked = __click('Принять оффер'); const m1 = __modal();
        const st1 = a.status;
        const ok = __click('Принять всё равно'); const st2 = a.status;
        __close();
        return { clicked, title: m1.text.slice(0, 260), buttons: m1.buttons, st1, ok, st2, id: a.id };
      });
      check(drop.clicked && /Принять предложение дешевле\?/.test(drop.title || '') && drop.st1 === 'offered', '2. принять на 40% меньше — сначала окно-подтверждение', drop);
      check(drop.ok && drop.st2 === 'accepted', '2. «Принять всё равно» — предложение принято', drop.st2);
      const fair = await ev(() => {
        __close(); __job('accountant', { months: 70 });
        s.clock.ticks += 30; const a = __offer(); a.status = 'offered'; a.expires = s.clock.ticks + 12;
        jobDetails16(a.id, true); const clicked = __click('Принять оффер'); const st = a.status; const m = __modal(); __close();
        return { clicked, st, open: m.open && /дешевле/.test(m.text) };
      });
      check(fair.clicked && fair.st === 'accepted' && !fair.open, '2. предложение не ниже нынешней — без подтверждения', fair);

      // Выход на работу: зарплата = показанной, ступень предложения, вилка и индекс.
      const hire = await ev(() => {
        __close(); __job('accountant', { rank: 3, months: 90 });
        let a = null; for (let k = 0; k < 40 && !(a && a.vacancy.inbound297 && !a.vacancy.inbound297.reason); k++) { s.clock.ticks += 30; if (a) path16().jobApplications.pop(); a = __offer(); }
        a.status = 'offered'; a.expires = s.clock.ticks + 12;
        jobDetails16(a.id, true); const shown = (__modal().text.match(/Получите ([^]*?)\/мес/) || [])[1] || ''; __close();
        acceptJob16(a.id); __close();
        s.workHours = 0; s.clock.tasks = [];
        const ok = startJob16(a.id); __close();
        const j = s.job, want = a.vacancy.salary;
        const r = { ok, title: j.title, salary: j.salary, want, shown, money: money(want / 12).replace(/\s+/g, ' '), rank: j.rank27524, R: a.vacancy.inbound297.rank, v: j.v27524, hire: j.hireFull27524, employer: j.employer };
        s.clock.running = false; try { advanceMonth(); } catch (e) { r.err = e.message; }
        __close(); r.after = s.job && s.job.salary; r.idx = !!(s.job && s.job.idx294); r.nan = __finite(s.job);
        return r;
      });
      check(hire.salary === hire.want && String(hire.shown || '').trim() === hire.money, '2. принятая зарплата = показанной на карточке', hire);
      check(hire.rank === hire.R && hire.v === 1 && hire.hire > 0, '2. наём на ступень предложения, вилка 275.24 от зарплаты найма', hire);
      check(hire.after === hire.want && hire.nan && hire.nan.length === 0 && !hire.err, '2. месяц после выхода: зарплата та же, NaN нет', hire);

      // Старое сохранение: висящее предложение прежней сборки (втрое дешевле, без причины).
      const old = await ev(() => {
        __close(); __job('accountant', { months: 70 });
        const X = path16(); makeVacancies16(); const v = { ...X.vacancies.find(v => !jobEligibility16(v).why.length) };
        v.salary = Math.round(s.job.salary / 3); v.source = 'Работодатель нашёл открытое резюме'; delete v.inbound297;
        const a = { id: 'inbound-' + (++X.serial), vacancy: v, status: 'interview', probability: .6, interviewRoll: .1, expires: s.clock.ticks + 6 };
        X.jobApplications.push(a);
        const json = JSON.parse(JSON.stringify(s)); s = json; render(); __close();
        const b = path16().jobApplications.find(q => q.id === a.id);
        let items = []; try { items = decisionItems24().filter(d => d.ref.kind === 'job').map(d => d.title + ' · ' + d.note); } catch (e) { items = ['ERR ' + e.message]; }
        jobDetails16(b.id, true); const m = __modal(); __close();
        b.status = 'offered'; b.expires = s.clock.ticks + 12;
        jobDetails16(b.id, true); const clicked = __click('Принять оффер'); const m2 = __modal(); const st = b.status; __close();
        return { items, has: m.text.includes('Сейчас вы получаете'), title: m2.text.slice(0, 200), st, clicked };
      });
      check(old.has, '2. старое сохранение: карточка висящего предложения — «Сейчас вы получаете»', old);
      check(old.clicked && /дешевле/.test(old.title || '') && old.st === 'offered', '2. старое сохранение: принять втрое дешевле — через подтверждение', old);
      check(Array.isArray(old.items) && !old.items.some(t => /ERR|NaN|undefined/.test(t)), '2. «Ожидают ответа» без ошибок', old.items);
      check(errors.length === 0, '2. ошибок страницы нет', errors.slice(0, 3));
      await ctx.close();
    }

    // 3. Телефон 360×740: карточка предложения помещается, главная кнопка на первом экране.
    {
      const { pg, ctx, errors } = await page(browser, { country: 'ru', viewport: { width: 360, height: 740 } });
      const r = await pg.evaluate(() => {
        __job('accountant', { months: 70 }); s.clock.ticks += 30;
        let a = null; for (let k = 0; k < 60 && !(a && a.vacancy.inbound297 && a.vacancy.inbound297.reason); k++) { s.clock.ticks += 30; if (a) path16().jobApplications.pop(); a = __offer(); }
        jobDetails16(a.id, true);
        const btn = [...document.querySelectorAll('#modal button')].find(b => /Пройти собеседование/.test(b.innerText));
        const rect = btn ? btn.getBoundingClientRect() : null;
        return { scroll: document.documentElement.scrollWidth, modal: $('#modal').scrollWidth, w: innerWidth, btn: rect ? Math.round(rect.bottom) : null, h: innerHeight, why: !!a.vacancy.inbound297?.reason, text: __modal().text.slice(0, 300) };
      });
      check(r.scroll <= 360 && r.modal <= 360, '3. телефон 360×740: без горизонтальной прокрутки', r);
      check(r.btn != null && r.btn <= r.h, '3. телефон: «Пройти собеседование» на первом экране (и с причиной на карточке)', r);
      check(errors.length === 0, '3. ошибок страницы нет', errors.slice(0, 3));
      await ctx.close();
    }

    // 4. Частота: прогон месяца (inboundOffer каждый месяц, 2400 мес.) на ступени 1 и 3.
    {
      const { pg, ctx, errors } = await page(browser, { country: 'nl' });
      const r = await pg.evaluate(() => {
        const run = rank => {
          __job('accountant', { rank, months: 120 }); const X = path16(); X.lastInbound = -999;
          Math.random = seeded269(rank * 1000 + 297); let n = 0;
          const age = s.age;
          for (let m = 0; m < 2400; m++) { s.clock.ticks++; s.age = age; const k = X.jobApplications.length; inboundOffer(); if (X.jobApplications.length > k) { n++; X.jobApplications.pop(); } }
          return n / 200;
        };
        return { r1: run(1), r3: run(3), r4: run(4) };
      });
      note('частота в год: ступень 1 — ' + r.r1.toFixed(3) + ', ступень 3 — ' + r.r3.toFixed(3) + ', ступень 4 — ' + r.r4.toFixed(3) + ' (до 297 — около 0,16)');
      check(r.r1 >= .1 && r.r1 <= .22, '4. частота на ступени 1 — прежняя (≈ раз в 6 лет)', r);
      check(r.r3 <= r.r1 * 1.35 && r.r4 <= r.r1 * 1.5 && r.r3 >= r.r1 * .9, '4. ступени 3–4 — не больше чем на треть / половину чаще', r);
      check(errors.length === 0, '4. ошибок страницы нет', errors.slice(0, 3));
      await ctx.close();
    }
  } finally { await browser.close(); }
  console.log(`\n${pass} ok, ${fail} FAIL`);
  process.exit(fail ? 1 : 0);
})();
