// Проверки сборки 275.16 «Часы не в названии должности» (fixes27516.js).
// Без сервера:  node tools/verify27516_hours.js   (BASE=1 — без fixes27516.js: видно, какие проверки ловят прежнее поведение;
// правки в старых файлах без него остаются, поэтому страница может сыпать ошибками).
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml', '.jpg': 'image/jpeg' };
const BASE = process.env.BASE === '1';
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (!ok && extra !== '' ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 900) : '')); };
const note = t => console.log('note ' + t);

function helpers() {
  window.__close = () => { if ($('#modal').open) closeModal(); };
  window.__month = (n = 1) => {
    for (let i = 0; i < n && !s.dead; i++) {
      let guard = 0;
      while ((s.pending.length || s.clock.yearDue || $('#modal').open) && guard++ < 40) {
        if ($('#modal').open) { closeModal(); continue; }
        if (s.pending.length) { const q = s.pending[0]; try { resolvePending(); } catch (e) {} if ($('#modal').open) closeModal(); if (s.pending[0] === q) s.pending.shift(); continue; }
        if (s.clock.yearDue) { try { transact('year', rollYear); } catch (e) { s.clock.yearDue = false; } }
      }
      if (!s.dead) advanceMonth();
    }
    __close();
  };
  window.__title = () => $('#modal').open ? (document.querySelector('#modal h2')?.textContent || '').trim() : '';
  window.__rows = () => Object.fromEntries([...document.querySelectorAll('#modal .top273 .row273')].map(r => [r.querySelector('dt').textContent, r.querySelector('dd').childNodes[0]?.textContent || r.querySelector('dd').textContent]));
  window.__status = () => document.querySelector('#modal .status273:not([hidden])')?.textContent || '';
  window.__label = b => (typeof optLabel273 === 'function' ? optLabel273(b) : b.textContent.replace(/\s+/g, ' ').trim());
  window.__buttons = () => [...document.querySelectorAll('#modal .options button')];
  window.__btn = l => __buttons().find(b => __label(b) === l || (l instanceof RegExp && l.test(__label(b))));
  window.__fixes = () => [...document.querySelectorAll('#modal .need273 .fix273')].map(e => ({ text: e.querySelector('span')?.textContent || '', small: e.querySelector('small')?.textContent || '', button: e.tagName === 'BUTTON', el: e }));
  window.__langs = () => { const x = path16(); for (const k of Object.keys(lang16)) x.languages[k] = 6; };
  window.__adult = () => { s.age = Math.max(s.age, 30); s.skill = 80; s.cash = Math.max(s.cash, 5e6); __langs(); };
  // Иностранец (гражданство России) с рабочим разрешением в стране жизни; наём через настоящий отклик.
  window.__foreign = (field = 'service', months = 2) => {
    __adult();
    const x = path16(), home = s.country;
    s.citizenships = ['ru']; s.citizenship = 'ru';
    x.experience.skills[field] = 80;
    x.permits = [{ country: home, basis: 'work', source: 'start', work: true, study: true, workHours: 40, expires: s.clock.ticks + 60 }];
    Object.assign(x.view, { country: home, field, format: 'near', page: 0, fit68: 'all', fte28: 'all', salary270: 'all', sort270: 'none', experience45: 'all', documents45: 'all', contract45: 'all' });
    x.marketKey = null; makeVacancies16();
    if (window.__tailVac) for (const q of x.vacancies) q.title += ' · ' + q.hours28 + ' ч/нед.';
    const v = x.vacancies.find(v => !jobEligibility16(v).why.length && v.fraction28 === 1 && v.country === home && (!v.contract45 || v.contract45.type === 'permanent'))
      || x.vacancies.find(v => !jobEligibility16(v).why.length && v.fraction28 === 1 && v.country === home);
    if (!v) return null;
    applyJob16(v.id); const a = x.jobApplications.at(-1); a.roll = 0; a.interviewRoll = 0;
    for (let i = 0; i < 4 && a.status === 'submitted'; i++) __month(1);
    interview16(a.id); for (let i = 0; i < 4 && a.status === 'interviewing'; i++) __month(1);
    acceptJob16(a.id); startJob16(a.id);
    if (!s.job) return null;
    if (s.job.contract45?.type === 'fixed') s.job.contract45.until = s.clock.ticks + 60;
    s.pending = []; __close();
    x.permits[0].source = a.id; x.permits[0].expires = s.clock.ticks + months;
    return { title: s.job.title, app: a.id };
  };
  window.__salary = () => s.job ? s.job.salary / 12 : 0;
  // Доход месяца — прирост s.clock.income за advanceMonth.
  window.__monthIncome = () => { const before = s.clock.income; __month(1); return s.clock.income - before; };
  window.__item = () => decisionItems24().find(i => i.ref.kind === 'workRight2756') || null;
  window.__open = () => { const i = __item(); if (i) openDecision24(i.ref.kind, i.ref.id); return __title(); };
}
async function page(browser, { country = 'ca', seed = 7 } = {}) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  await ctx.addInitScript(inf => { if (inf === 'off') window.__inf294Off = true; }, process.env.INF || ''); /* 294: INF=off — без индекса цен и вклада */
  await ctx.addInitScript(() => { window.__hours302Now = true; }); /* 302: здесь проверяется сама неделя и часы — смена часов сразу, как до просьб руководителю (hours302.js, хук только под webdriver) */
  await ctx.addInitScript(seed => { let a = seed >>> 0; Math.random = function () { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }, seed);
  await ctx.route('**/*', r => {
    const u = new URL(r.request().url());
    if (u.hostname !== 'game.local') return r.abort();
    const rel = decodeURIComponent(u.pathname).replace(/^\/+/, '') || 'index.html';
    const f = path.join(ROOT, rel);
    if (!f.startsWith(ROOT) || !fs.existsSync(f)) return r.fulfill({ status: 404, body: '' });
    let body = rel === 'offline-game.js' ? '' : fs.readFileSync(f);
    if (BASE && rel === 'index.html') body = Buffer.from(body.toString('utf8').replace(/<script src="fixes27516\.js[^"]*"><\/script>/g, ''));
    r.fulfill({ status: 200, body, headers: { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' } });
  });
  const pg = await ctx.newPage(); const errors = [];
  pg.on('pageerror', e => errors.push(String(e.message)));
  await pg.goto('http://game.local/index.html');
  await pg.waitForFunction("typeof start==='function'&&document.querySelector('#country')");
  await pg.evaluate(c => { for (const [k, v] of [['startAge', '18'], ['country', c]]) { const e = document.getElementById(k); if (!e) continue; e.value = v; e.dispatchEvent(new Event('change', { bubbles: true })); } }, country);
  await pg.evaluate(seed => { Math.random = seeded269(seed); [...document.querySelectorAll('button')].find(b => /Родиться/.test(b.textContent)).click(); }, seed);
  await pg.waitForFunction("typeof s!=='undefined'&&s&&s.clock");
  await pg.evaluate(() => {
    try { if (typeof startupNotice180 === 'function' && startupNotice180()) finishStartup180(false); if (typeof tutorialActive180 === 'function' && tutorialActive180()) endTutorial180('skipped'); } catch (e) {}
    if ($('#modal').open) closeModal();
    s.pending = []; s.clock.running = false;
    try { localStorage.clear(); } catch (e) {}
    window.save = function () {}; if (typeof flushSave264 === 'function') window.flushSave264 = function () {};
  });
  await pg.evaluate(helpers);
  return { pg, ctx, errors };
}



// Помощники страницы: что показано на экране.
function screen() {
  window.__esc = x => String(x).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  // Все названия должностей, которые у героя есть (чистые); хвост « · N ч/нед.» сразу за любым из них — ошибка.
  window.__bases = () => {
    const set = new Set(), x = s.path16 || {};
    const add = t => { if (typeof t === 'string' && t) set.add(t.replace(/\s*·\s*\d+([.,]\d+)?\s*ч\/нед\.?\s*$/, '')); };
    add(s.job?.title); for (const e of x.experience?.employment || []) add(e?.title);
    for (const v of x.vacancies || []) add(v?.title); for (const a of x.jobApplications || []) add(a?.vacancy?.title);
    return [...set].filter(Boolean);
  };
  window.__tailHits = (text) => {
    const hits = [];
    for (const b of __bases()) { const m = String(text).match(new RegExp(__esc(b) + ' · \\d+([.,]\\d+)? ч/нед\\.', 'g')); if (m) hits.push(...m); }
    return hits;
  };
  window.__bodyText = () => { const m = $('#modal'); return document.body.innerText + '\n' + (m && m.open ? m.innerText : ''); };
  // Часы работы и дорога недели 276 — то, что считает неделя.
  window.__week = () => { const w = week276().lines.find(l => l.key === 'work') || {}; return { work: Math.round(w.work), road: Math.round(w.road || 0), label: w.label || '' }; };
  window.__want = () => { const w = __week(); return w.work + ' ч/нед.' + (w.road >= 1 ? ' + дорога ' + w.road + ' ч' : ''); };
  // Одно состояние: все места, где показаны часы.
  window.__hoursNow = () => {
    __close();
    const o = { want: __want(), title: s.job.title, workHours: s.workHours };
    const row = bioRows().find(r => r[0] === 'work'); o.dossier = row[2]; o.dossierDetail = row[3];
    const d = document.createElement('div'); d.innerHTML = workOverview58(); o.panel = d.querySelector('.sub2732')?.textContent || ''; o.panelTitle = d.querySelector('.title2732')?.textContent || '';
    careerMenu18(); o.empSub = ''; o.empText = $('#modal').innerText; o.empSub = o.empText.split('\n').find(l => /ч\/нед\./.test(l) && !/Изменить/i.test(l)) || '';
    o.empHint = (o.empText.match(/Изменить рабочие часы\s*сейчас ([^\n]*)/i) || [])[1] || '';
    o.empTail = __tailHits(__bodyText()); __close();
    const L = week276(); o.light = lightenOptions276(L, () => {}, false).find(x => x.label === 'Работа: выбрать часы')?.hint || '';
    o.occ = dossierOccupation87();
    render(); o.bodyTail = __tailHits(__bodyText());
    o.weekLabel = __week().label;
    return o;
  };
}
const same = (o, label) => {
  const w = o.want;
  check(o.dossier === o.title + ' — ' + w && o.dossierDetail.endsWith(' · ' + w), label + ': досье — «' + w + '» (как неделя)', [o.dossier, o.dossierDetail]);
  check(o.panel.includes(' · ' + w), label + ': «Моя работа» — «' + w + '»', o.panel);
  check(o.empSub.includes(w), label + ': окно работодателя — «' + w + '»', o.empSub);
  check(o.empHint === w, label + ': «Изменить рабочие часы» — сейчас «' + w + '»', o.empHint);
  check(o.light.startsWith('сейчас ' + w), label + ': «Нагрузка» → «Работа: выбрать часы» — сейчас «' + w + '»', o.light);
  check(o.weekLabel.includes(w.split(' ч/нед.')[0] + ' ч'), label + ': неделя 276 считает те же часы', o.weekLabel);
  check(o.title === o.panelTitle && !/ч\/нед/.test(o.title + o.panelTitle + o.occ), label + ': в названии должности нет часов', [o.title, o.panelTitle, o.occ]);
  check(!o.empTail.length && !o.bodyTail.length, label + ': на экране нет «название · N ч/нед.»', [o.empTail, o.bodyTail]);
};

(async () => {
  const browser = await chromium.launch();
  try {
    // ---------- 0. Подключение ----------
    {
      const INDEX = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
      const order = [...INDEX.matchAll(/<script src="([^"?]+)/g)].map(m => m[1]);
      const i = order.indexOf('fixes27516.js');
      check(i > order.indexOf('fixes2757.js') && i > order.indexOf('fixes27515.js') && i > order.indexOf('display269.js') && i < order.indexOf('windows273.js'), 'fixes27516.js: после fixes2757.js и display269.js, перед windows273.js', order.slice(i - 2, i + 2));
      check(/fixes27516\.js\?v=275\.16/.test(INDEX), 'index.html: fixes27516.js?v=275.16');
      const assets = fs.readFileSync(path.join(ROOT, 'offline-assets.json'), 'utf8'), list = JSON.parse(assets);
      check(list.includes('fixes27516.js') && !/\s/.test(assets) && JSON.stringify(list) === JSON.stringify([...list].sort()), 'offline-assets.json: fixes27516.js, одна строка, по порядку');
      check(/'life-offline-(27[5-9]|2[89]\d|3\d\d)[.\da-z]*'/ /* 282: и 28x */.test(fs.readFileSync(path.join(ROOT, 'offline-worker.js'), 'utf8')), 'офлайн: кэш life-offline-275.16');
      const src = fs.readFileSync(path.join(ROOT, 'fixes27516.js'), 'utf8');
      check(!/\(\?<[!=]/.test(src), 'fixes27516.js: без lookbehind');
    }

    // ---------- 1. Найм, смена часов 40 → 20 → 30 ----------
    {
      const { pg, ctx, errors } = await page(browser, { country: 'ca', seed: 27516 });
      await pg.evaluate(screen);
      const h = await pg.evaluate(() => { const h = __foreign('service'); return { h, title: s.job?.title, hours: s.workHours, vac: path16().vacancies.map(v => ({ t: v.title, h: v.hours28, id: v.id })) }; });
      check(h.h && h.title && !/ч\/нед/.test(h.title) && h.hours === 40, '1. найм по новой вакансии: в названии должности нет часов (' + h.title + '), часы — 40', h);
      check(h.vac.length > 0 && h.vac.every(v => !/ч\/нед/.test(v.t) && v.h > 0), '1. в вакансиях часы — отдельно (hours28), не в названии', h.vac.filter(v => /ч\/нед/.test(v.t)).slice(0, 3));
      const grp = await pg.evaluate(() => { const g = {}; for (const v of path16().vacancies) { const k = vacGroup2732(v.id); (g[k] ||= new Set()).add(v.hours28); } return Math.max(...Object.values(g).map(x => x.size)); });
      check(grp >= 3, '1. четыре ставки одной вакансии различаются часами, а не названием', grp);
      const vtext = await pg.evaluate(() => { const d = document.createElement('div'); d.innerHTML = vacanciesView58(); return d.textContent; });
      check(/\d+ ч/.test(vtext), '1. список вакансий показывает часы отдельно', vtext.slice(0, 200));
      let o = await pg.evaluate(() => __hoursNow());
      same(o, '1а. 40 ч'); note('40 ч: ' + o.dossier + ' | ' + o.panel);
      await pg.evaluate(() => setWorkHours276(20));
      o = await pg.evaluate(() => __hoursNow());
      same(o, '1б. 20 ч'); check(/^20 ч/.test(o.want), '1б. неделя считает 20 ч', o.want);
      // 30 — через окно «Рабочая неделя» (кнопка «30 ч/нед. · …»)
      await pg.evaluate(() => { __close(); hoursMenu(); const b = __buttons().find(b => /^30 ч\/нед\./.test(__label(b))); b.click(); __close(); });
      o = await pg.evaluate(() => __hoursNow());
      same(o, '1в. 30 ч (окно «Рабочая неделя»)'); check(/^30 ч/.test(o.want) && o.workHours === 30, '1в. неделя считает 30 ч', o);
      const keep = await pg.evaluate(() => ({ t: s.job.title, hj: s.hoursJob }));
      check(keep.hj === keep.t, '1в. hoursJob совпадает с названием (часы не сбрасываются на 40)', keep);
      const mon = await pg.evaluate(() => { __month(3); return { w: s.workHours, t: s.job?.title, ok: Number.isFinite(week276().free) }; });
      check(mon.w === 30 && mon.ok, '1г. через 3 месяца 30 ч остаются', mon);
      check(!errors.length || BASE, '1. без ошибок страницы', errors.slice(0, 3));
      await ctx.close();
    }

    // ---------- 2. Старое сохранение: название с хвостом ----------
    {
      const { pg, ctx, errors } = await page(browser, { country: 'ca', seed: 27517 });
      await pg.evaluate(screen);
      await pg.evaluate(() => { __foreign('service'); });
      const old = 'Социальный работник · 20 ч/нед.';
      const r = await pg.evaluate(old => {
        s.job.title = old; s.hoursJob = old; s.workHours = 30;
        path16().experience.employment.push({ title: old, end: s.clock.ticks - 1, reason: 'test' });
        log('Вы работаете', old + '. Новая должность.', 'Работа', true);
        company18().history.push({ tick: s.clock.ticks, type: 'x', title: old, salary: s.job.salary, note: 'Запись о ' + old });
        const o = __hoursNow(); __close();
        render();
        o.body = __bodyText();
        o.stored = s.job.title; o.storedHJ = s.hoursJob;
        o.yo = yoText269('Вы работаете: ' + old + '.');
        careerMenu18(); o.emp = $('#modal').innerText; __close();
        hoursMenu(); o.hm = $('#modal').innerText; __close();
        o.cmp = typeof jobComparison === 'function' ? jobComparison({ title: old, salary: 1, source: 'x', workplace: s.job.workplace }) : '';
        return o;
      }, old);
      check(r.stored === old && r.storedHJ === old, '2. сохранённое название не переписано', [r.stored, r.storedHJ]);
      check(r.dossier.startsWith('Социальный работник — 30 ч/нед.') && !/ · 20 ч/.test(r.dossier), '2. досье: «Социальный работник» и «30 ч/нед.» (не 20)', r.dossier);
      check(r.panelTitle === 'Социальный работник' && /30 ч\/нед\./.test(r.panel), '2. «Моя работа»: название без часов, часы 30', [r.panelTitle, r.panel]);
      check(/30 ч\/нед\./.test(r.empSub) && r.light.startsWith('сейчас 30 ч/нед.') && r.empHint.startsWith('30 ч/нед.'), '2. окно работодателя и «Нагрузка» — 30 ч/нед.', [r.empSub, r.empHint, r.light]);
      check(!/Социальный работник · \d+ ч\/нед/.test(r.body) && /Социальный работник/.test(r.body), '2. на экране (История, досье, панели) нет «Социальный работник · N ч/нед.»', (r.body.match(/.{40}Социальный работник · \d+ ч\/нед.{20}/) || [])[0]);
      check(!/Социальный работник · \d+ ч\/нед/.test(r.emp) && !/Социальный работник · \d+ ч\/нед/.test(r.hm), '2. окно работодателя и «Рабочая неделя» без хвоста', [r.emp.slice(0, 300), r.hm.slice(0, 300)]);
      check(r.yo === 'Вы работаете: Социальный работник.', '2. подсказки (toast) без хвоста', r.yo);
      check(!/Социальный работник · \d+ ч\/нед/.test(r.cmp), '2. сравнение предложения без хвоста', r.cmp);
      check(r.occ === 'Социальный работник', '2. досье «Занятие» без хвоста', r.occ);
      check(/Социальный работник · 30 ч/.test(r.weekLabel), '2. строка недели 276: название без хвоста, 30 ч', r.weekLabel);
      check(!errors.length || BASE, '2. без ошибок страницы', errors.slice(0, 3));
      await ctx.close();
    }

    // ---------- 3. Найм по вакансии, сохранённой до 275.16 (с хвостом в названии) ----------
    {
      const { pg, ctx, errors } = await page(browser, { country: 'ca', seed: 27518 });
      await pg.evaluate(screen);
      const r = await pg.evaluate(() => {
        window.__tailVac = true;
        const h = __foreign('service');
        const o = { h, title: s.job?.title, hj: s.hoursJob, app: path16().jobApplications.at(-1)?.vacancy?.title };
        __close(); render(); o.tail = __tailHits(__bodyText());
        return o;
      });
      check(r.h && r.app && / ч\/нед\.$/.test(r.app), '3. заявка подана на вакансию с хвостом (как в старом сохранении)', r.app);
      check(r.title && !/ч\/нед/.test(r.title) && r.hj === r.title, '3. должность после найма — без хвоста, hoursJob совпадает', r);
      check(!r.tail.length, '3. на экране после найма нет «название · N ч/нед.» (заявка в «Истории» тоже)', r.tail);
      check(!errors.length || BASE, '3. без ошибок страницы', errors.slice(0, 3));
      await ctx.close();
    }

    // ---------- 4. 24 месяца: без ошибок и NaN, хвост не появляется ----------
    {
      const { pg, ctx, errors } = await page(browser, { country: 'ca', seed: 27519 });
      await pg.evaluate(screen);
      const r = await pg.evaluate(() => {
        __foreign('service'); setWorkHours276(30);
        const out = { nan: 0, tails: 0, hours: new Set() };
        for (let i = 0; i < 24 && !s.dead; i++) {
          __month(1); if (!s.job) break;
          out.hours.add(s.workHours);
          const w = week276(); if (![w.free, w.budget, w.commitments].every(Number.isFinite)) out.nan++;
          if (/ч\/нед/.test(s.job.title)) out.tails++;
        }
        render(); out.screen = __tailHits(__bodyText()); out.hours = [...out.hours]; out.job = !!s.job;
        return out;
      });
      check(r.nan === 0 && r.tails === 0 && !r.screen.length, '4. 24 месяца: без NaN, в названии нет часов, на экране нет хвоста', r);
      check(!errors.length || BASE, '4. без ошибок страницы', errors.slice(0, 3));
      await ctx.close();
    }
  } finally { await browser.close(); }
  console.log(`\n${pass}/${pass + fail}` + (BASE ? ' (BASE=1: без fixes27516.js)' : ''));
  process.exit(fail ? 1 : 0);
})();
