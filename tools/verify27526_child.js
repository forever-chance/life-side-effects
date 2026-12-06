// Проверки сборки 275.26 (fixes27526.js): «Секции ребёнка по-честному».
// 1) нет «игрового месяца» и сырых номеров месяцев: в подключаемых файлах и на экране (окно просьбы, «Подробнее»);
// 2) ребёнок с двумя короткими секциями и свободным временем — третья разрешается, часы и цена на кнопке = неделя
//    ребёнка и списание месяца, вам — час дороги до 12 лет;
// 3) без времени — нет серой кнопки: «Разрешить вместо …» (сколько освободит), «Спросить ребёнка, что бросить»
//    (ответ в его голосе), «Согласиться с условием» (оценки / пробный месяц — игра потом проверяет), «Отказать», «Обсудить»;
// 4) родитель сам записывает — та же неделя вместо «Уже две секции»; лагерь и питомец — причины с суммами и датами,
//    питомец без ваших часов — окно «Неделя не сходится», а не молчаливый отказ;
// 5) 24 месяца семьи с детьми и секциями — без NaN, усталость не залипает на 100.
// Игра раздаётся с диска, сервер не нужен:  node tools/verify27526_child.js   (BASE=1 — без fixes27526.js)
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp' };
const INDEX = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const BASE = process.env.BASE === '1';
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (ok || extra === '' ? '' : ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 1500))); };

// ---------- 1. Исходники ----------
{
  const files = [...INDEX.matchAll(/<script src="([^"?]+)[^"]*"><\/script>/g)].map(m => m[1]).filter(f => !/^https?:/.test(f) && fs.existsSync(path.join(ROOT, f)));
  const bad = [];
  for (const f of files) {
    const code = fs.readFileSync(path.join(ROOT, f), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[\s;{}(),])\/\/[^\n]*/g, '$1');
    const lines = code.split('\n');
    lines.forEach((l, i) => {
      for (const re of [/игров(ой|ого|ом|ому) месяц/i, /(до|с|после|в) месяц[а-яё]* ['"`]\s*\+/, /(до|с|после|в) месяц[а-яё]* \$\{/, /`Месяц \$\{[\w.]*(tick|from|month|expires|due)\}/, /'(Игровой месяц|Месяц) '\s*\+/])
        for (const m of l.matchAll(new RegExp(re.source, 'g' + re.flags))) {
          const ctx = l.slice(Math.max(0, m.index - 30), m.index + 40);
          // «Месяц N» в подписи строки или раздела таблицы «Подробнее» — датой при показе (renderDetail20, ниже — проверка).
          if (/(fact20|section20)\($/.test(l.slice(Math.max(0, m.index - 10), m.index)) && /^'Месяц '/.test(m[0])) continue;
          if (/\(\?:Игровой месяц/.test(l.slice(Math.max(0, m.index - 3), m.index + 20))) continue; // сам перевод в fixes27526
          bad.push(f + ':' + (i + 1) + ': ' + ctx);
        }
    });
  }
  check(!bad.length, '1. в подключаемых файлах нет «игрового месяца» и номера месяца в тексте (кроме подписей таблиц — их переводит показ)', bad.slice(0, 12));
}

async function open(browser) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
  await ctx.addInitScript(inf => { if (inf === 'off') window.__inf294Off = true; }, process.env.INF || ''); /* 294: INF=off — без индекса цен и вклада */
  await ctx.route('**/*', r => {
    const u = new URL(r.request().url());
    if (u.hostname !== 'game.local') return r.abort();
    const rel = decodeURIComponent(u.pathname).replace(/^\/+/, '') || 'index.html';
    const f = path.join(ROOT, rel);
    if (!f.startsWith(ROOT) || !fs.existsSync(f)) return r.fulfill({ status: 404, body: '' });
    const body = rel === 'offline-game.js' ? '' : rel === 'index.html' && BASE ? INDEX.replace(/<script src="fixes27526\.js[^"]*"><\/script>/g, '') : fs.readFileSync(f);
    r.fulfill({ status: 200, body, headers: { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' } });
  });
  const pg = await ctx.newPage();
  const errors = [];
  pg.on('pageerror', e => errors.push(String(e.message)));
  pg.on('console', m => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) errors.push('console: ' + m.text()); });
  await pg.goto('http://game.local/index.html');
  await pg.waitForFunction("typeof start==='function'&&document.querySelector('#country')");
  await pg.evaluate(() => {
    window.T = {
      wait: (ms = 30) => new Promise(r => setTimeout(r, ms)),
      title: () => document.querySelector('#modal')?.open ? document.querySelector('#modal h2')?.textContent || '' : '',
      text: () => document.querySelector('#modal')?.open ? document.querySelector('#modal').innerText : '',
      buttons: () => [...document.querySelectorAll('#modal .options button')].map(b => ({ label: b.childNodes[0]?.textContent?.trim() || b.textContent.trim(), hint: b.querySelector('small')?.textContent || '', disabled: b.disabled })),
      click: async re => { const b = [...document.querySelectorAll('#modal .options button:not([disabled])')].find(b => re.test((b.childNodes[0]?.textContent || b.textContent).trim())); if (!b) return false; b.click(); await T.wait(); return true; },
      clean: () => { if ($('#modal').open) closeModal(); s.pending = []; },
      month: (n = 1) => { for (let i = 0; i < n; i++) { T.clean(); s.illness = null; advanceMonth(); if (s.clock.yearDue) { s.pending = []; try { rollYear(); } catch (e) { s.clock.yearDue = false; } } } T.clean(); },
      other: () => s.housing.area === 'center' ? 'suburb' : 'center',
      job: (hours = 40, area = s.housing.area, prof = 'accountant') => {
        const p = professions16.find(p => p.id === prof) || professions16[0];
        s.job = { title: p.title, employer: 'Контур', professionId: p.id, salary: c().wage, tenure: 2, format: area === s.housing.area ? 'near' : 'far', language: country16[s.country][0], allowedCountries: [s.country],
          workplace: { country: s.country, city: residenceCity(), area }, hours28: hours, fullHours28: 40, fraction28: hours / 40 };
        s.workHours = hours; s.hoursJob = s.job.title; return s.job;
      },
      partner: () => { const p = person('Партнер', s.age + 1, 'm'); p.cohabit = true; p.partnerSince = s.year - 12; p.married = true; p.city18 = residenceCity(); p.country = s.country; s.people.push(p); enrichPerson(p); return p; },
      kid: (age, g, partner) => { const k = person('Ребенок', age, g); k.parentId = partner.id; k.birth49 = { method: 'birth', parents: ['player', partner.id] }; k.bond = 75; k.city18 = residenceCity(); k.country = s.country; s.people.push(k); enrichPerson(k); familySchoolState(); return k; },
      // Секции ребёнка: [тип, …] — активные, joined давно.
      clubs: (k, types, extra = {}) => { const a = childState55(k); a.clubs = types.map((t, i) => ({ id: 'v26-' + k.id + '-' + i, type: t, country: s.country, city: residenceCity(), status: 'active', joined: s.clock.ticks - 14, lastPaid: -1, sessions: 20, ...(extra[t] || {}) })); return a; },
      request: (k, type) => { const z = childhood55(); z.requests = z.requests.filter(q => q.person !== k.id); const a = childState55(k); a.interests = [type, ...a.interests.filter(t => t !== type)]; const q = childOffer55(k, 'club'); return q; },
      fee: type => c().cost * clubsCatalog19[type].fee,
      hours: type => clubsCatalog19[type].hours,
      kidTypes: (age, h) => Object.keys(clubsCatalog19).filter(t => { const c = clubsCatalog19[t]; return !c.language53 && (c.minAge ?? 18) <= age && (c.maxAge ?? 120) >= age && (h == null || c.hours === h); }),
    };
  });
  return { pg, errors, ctx };
}
async function life(pg, country = 'ru') {
  await pg.evaluate(c => {
    if (!document.querySelector('#country')) intro();
    for (const [k, v] of [['startAge', '18'], ['country', c], ['gender', 'f']]) { const e = document.getElementById(k); if (e) { e.value = v; e.dispatchEvent(new Event('change', { bubbles: true })); } }
  }, country);
  await pg.click('text=Родиться');
  await pg.waitForFunction("typeof s!=='undefined'&&s&&s.clock&&!document.querySelector('#country')");
  await pg.evaluate(() => {
    try { if (typeof startupNotice180 === 'function' && startupNotice180()) finishStartup180(false); if (typeof tutorialActive180 === 'function' && tutorialActive180()) endTutorial180('skipped'); } catch (e) {}
    T.clean(); s.age = 38; s.year += 20; for (const q of s.people) q.age += 20; s.cash = Math.max(1e7, c().cost * 20); /* 275.75: с индексом цен 294 через 20 лет 1e7 — меньше запаса на расходы */ s.illness = null; s.health = 85; s.clock.fatigue = 15; s.job = null; s.workHours = 0;
    s.clock.tasks = []; window.__P = T.partner(); familyState27(); ensureRelations();
  });
}
const ev = async (pg, fn, arg) => { try { return await pg.evaluate(fn, arg); } catch (e) { console.log('     (страница: ' + String(e.message).split('\n').slice(0, 3).join(' | ') + ')'); return { error: String(e.message) }; } };
const RAW = /игров(ой|ого|ом) месяц|[Мм]есяц[а-я]* -?\d{2,}/;

(async () => {
  const browser = await chromium.launch();
  const { pg, errors } = await open(browser);
  await life(pg, 'ru');

  // ---------- 2. Есть время: третья секция ----------
  const a = await ev(pg, async () => {
    const out = {};
    const k = T.kid(8, 'f', __P), short = T.kidTypes(8, 2), three = T.kidTypes(8, 3);
    const [c1, c2] = short.filter(t => t !== 'kidsSport23'), add = three.includes('kidsSport23') ? 'kidsSport23' : three[0];
    const st = T.clubs(k, [c1, c2]); st.fatigue = 20; k.school.grades = 70;
    const q = T.request(k, add); out.q = !!q; out.type = q?.type; out.add = add;
    childRequestMenu55(q.id); await T.wait();
    out.title = T.title(); out.text = T.text(); out.buttons = T.buttons();
    out.fee = T.fee(add); out.feeText = money(T.fee(add)); out.h = T.hours(add);
    out.week0 = typeof childWeek27526 === 'function' ? childWeek27526(k, { now: true }).clubs : null;
    out.ok = await T.click(/^Разрешить и организовать$/);
    out.active = childState55(k).clubs.filter(m => m.status === 'active').map(m => m.type);
    out.week1 = typeof childWeek27526 === 'function' ? childWeek27526(k, { now: true }).clubs : null;
    // Месяц: списание и ваш час дороги.
    const paid = [], base = payExpense23;
    payExpense23 = function (amount, label, ...rest) { if (/^Секция ребёнка/.test(label)) paid.push([label, amount, rest[0]]); return base.call(this, amount, label, ...rest); };
    try { T.month(1); } finally { payExpense23 = base; }
    const m = childState55(k).clubs.find(m => m.type === add);
    out.paid = paid.filter(x => String(x[2] || '').startsWith(m.id)).map(x => x[1]);
    out.transport = schedule23().childTransport55;
    out.kid = k.id;
    return out;
  });
  if (a.error) check(false, '2. есть время', a.error);
  else {
    const yes = a.buttons.find(b => b.label === 'Разрешить и организовать');
    check(a.q && a.type === a.add, '2. просьба о секции создана', a);
    check(!RAW.test(a.text) && /Ответить до конца [а-я]+ \d{4}\./.test(a.text), '2. окно: «Ответить до конца <месяца> <года>», без «игрового месяца» и номера', a.text);
    check(yes && !yes.disabled, '2. две короткие секции и свободное время — «Разрешить и организовать» доступна', a.buttons);
    check(yes && yes.hint.includes(a.h + ' ч в неделю + дорога 1 ч') && yes.hint.includes(a.feeText), '2. на кнопке — часы и цена секции', yes);
    check(BASE || (/вам отвозить — 1 ч в неделю/.test(yes?.hint || '')), '2. до 12 лет — ваш час дороги на кнопке', yes);
    check(a.ok && a.active.length === 3 && a.active.includes(a.add), '2. третья секция добавлена', a.active);
    check(BASE || a.week1 - a.week0 === a.h + 1, '2. неделя ребёнка выросла ровно на часы секции и дорогу', [a.week0, a.week1]);
    check(a.paid.length === 1 && Math.abs(a.paid[0] - a.fee) < 1e-6, '2. списано за месяц ровно столько, сколько на кнопке', a.paid);
    check(a.transport === 3, '2. в вашей неделе — 3 ч дороги на три секции ребёнка (schedule23)', a.transport);
    console.log('     окно (есть время): ' + a.text.split('\n').filter(Boolean).slice(2).join(' / '));
  }

  // ---------- 3. Нет времени: выбор в окне ----------
  const mk = async () => ev(pg, () => {
    const k = T.kid(15, 'm', __P), three = T.kidTypes(15, 3), two = T.kidTypes(15, 2);
    const add = two.includes('kidsArt23') ? 'kidsArt23' : two[0];
    const cur = three.filter(t => t !== add).slice(0, 3);
    // Одну секцию выбрал родитель, и она не из интересов — её ребёнок бросит первой.
    const st = T.clubs(k, cur); st.fatigue = 60; k.school.grades = 70;
    const q = T.request(k, add);
    st.interests = [add, ...st.interests.filter(t => t !== add)];
    const hob = st.interests.map(t => clubsCatalog19[t]?.hobby);
    const rank = m => { const i = hob.indexOf(clubsCatalog19[m.type].hobby); return i < 0 ? 9 : i; };
    const odd = st.clubs.slice().sort((x, y) => rank(y) - rank(x))[0];
    odd.parentChosen61 = true;
    // В остальных секциях у ребёнка получается, в этой — нет.
    k.childSkills55 = {}; for (const m of st.clubs) k.childSkills55[clubsCatalog19[m.type].hobby] = m === odd ? 0 : 60;
    return { kid: k.id, q: q.id, add, cur, odd: odd.id, oddName: clubsCatalog19[odd.type].name };
  });
  const b0 = await mk();
  const b = await ev(pg, async x => {
    const out = {};
    childRequestMenu55(x.q); await T.wait();
    out.text = T.text(); out.buttons = T.buttons();
    out.why = childRequestWhy55(childhood55().requests.find(q => q.id === x.q));
    // Спросить ребёнка.
    out.asked = await T.click(/^Спросить ребёнка, что бросить$/);
    out.askText = T.text(); out.askButtons = T.buttons();
    out.chosen = await T.click(/^Разрешить вместо «/);
    const st = childState55(living(x.kid));
    out.after = st.clubs.map(m => [m.id, m.type, m.status, m.blocked]);
    out.slack = typeof childWeek27526 === 'function' ? childWeek27526(living(x.kid), { now: true }).slack : null;
    out.q = childhood55().requests.find(q => q.id === x.q);
    return out;
  }, b0);
  if (b.error) check(false, '3. нет времени', b.error);
  else {
    const L = b.buttons.map(x => x.label), gray = b.buttons.filter(x => x.disabled).map(x => x.label);
    check(!L.includes('Разрешить и организовать') && !gray.length, '3. без времени — нет серой кнопки', b.buttons);
    check(/Не помещается: нужно \d+ ч/.test(b.text) && !RAW.test(b.text), '3. в окне — сколько нужно и сколько свободно', b.text);
    const sw = b.buttons.filter(x => /^Разрешить вместо «/.test(x.label));
    check(sw.length >= 1 && sw.every(x => /^освободит \d+ ч \(\d+ ч \+ дорога 1 ч\)/.test(x.hint)), '3. «Разрешить вместо …» — на каждой сколько часов освободит', sw);
    check(L.includes('Спросить ребёнка, что бросить'), '3. «Спросить ребёнка, что бросить»', L);
    check(L.some(l => /^Согласиться с условием · оценки не ниже \d+$/.test(l)) && L.includes('Согласиться с условием · пробный месяц'), '3. условия: оценки и пробный месяц', L);
    check(L.includes('Отказать') && L.includes('Обсудить и отложить решение'), '3. «Отказать» и «Обсудить и отложить решение»', L);
    check(b.asked && /«.+»/.test(b.askText) && b.askText.includes(b0.oddName), '3. ребёнок отвечает своими словами и выбирает секцию, которую ему выбрали без него', b.askText);
    check(b.chosen && b.after.find(m => m[0] === b0.odd)?.[2] === 'paused' && b.after.some(m => m[1] === b0.add && m[2] === 'active'), '3. «вместо» — прежняя на паузе, новая идёт', b.after);
    check(b.slack >= 0, '3. после замены неделя сходится', b.slack);
    check(b.q.status === 'answered' && b.q.choice === 'support', '3. просьба закрыта ответом', b.q.status);
    console.log('     ребёнок: ' + (b.askText.split('\n').find(l => /«/.test(l)) || ''));
    console.log('     окно (нет времени): ' + b.text.split('\n').filter(Boolean).slice(2, 7).join(' / '));
    console.log('     кнопки: ' + b.buttons.map(x => x.label + ' [' + x.hint + ']').join(' | '));
  }

  // 3б. Уговоры судятся по неделе (перегрузка или усталость, к которой идёт неделя) и живут год с проверкой раз в квартал.
  // Перегруженный подросток (три секции по 3 ч + новая) — уговор не выполнен; уставший сейчас, но с лёгкой неделей
  // (две секции, усталость 95 «из прошлого») — выполнен и остаётся под проверкой.
  const mkTired = () => ev(pg, () => {
    const k = T.kid(15, 'f', __P), three = T.kidTypes(15, 3), two = T.kidTypes(15, 2);
    const add = two.includes('kidsArt23') ? 'kidsArt23' : two[0];
    const st = T.clubs(k, three.filter(t => t !== add).slice(0, 2)); st.fatigue = 95; k.school.grades = 70;
    const q = T.request(k, add); st.nextRequest = 1e9;
    return { kid: k.id, q: q.id, add };
  });
  const cond = async (x, grades, kind, months = 4) => ev(pg, async ([x, grades, kind, months]) => {
    childRequestMenu55(x.q); await T.wait();
    const hint = T.buttons().find(b => /^Согласиться с условием/.test(b.label) && (kind === 'grades' ? /оценки/ : /пробный/).test(b.label))?.hint || '';
    const re = kind === 'grades' ? /^Согласиться с условием · оценки не ниже/ : /^Согласиться с условием · пробный месяц/;
    const ok = await T.click(re);
    const k = living(x.kid), m = childState55(k).clubs.find(m => m.type === x.add);
    const c0 = m && JSON.parse(JSON.stringify(m.cond27526 || null));
    const logs0 = s.log.length, trace = [];
    for (let i = 0; i < months; i++) {
      if (s.director277) s.director277.y = null; childState55(k).nextRequest = 1e9;
      if (kind === 'grades') k.school.grades = grades;
      T.month(1);
      trace.push([Math.round(childState55(k).fatigue), m.status, m.cond27526?.check, m.cond27526?.done || '']);
    }
    return { ok, hint, c0, status: m?.status, blocked: m?.blocked, cond: m?.cond27526, trace, name: k.name, hist: childState55(k).history.slice(-4).map(h => h.text),
      logs: s.log.slice(0, s.log.length - logs0 + 3).map(e => e.title + ' — ' + e.text).filter(t => /^(Секция на паузе|Уговор о секции|Ребёнок вымотан) · /.test(t)) };
  }, [x, grades, kind, months]);
  const g1 = await cond(await mk(), 10, 'grades'), t1 = await cond(await mk(), 95, 'trial');
  const g2 = await cond(await mkTired(), 95, 'grades', 14), t2 = await cond(await mkTired(), 95, 'trial', 5);
  check(g1.ok && g1.c0?.kind === 'grades' && g1.status === 'paused' && g1.logs.some(t => t.startsWith('Секция на паузе · ' + g1.name)), '3б. оценки ниже уговора — секция на паузе, запись с именем ребёнка', g1);
  check(t1.ok && t1.status === 'paused' && /слишком тяжело/.test(t1.blocked || '') && t1.cond?.eq >= 75, '3б. пробный месяц у перегруженного: неделя ведёт к усталости 75+ — на паузе (судится по неделе, а не по усталости на день проверки)', t1);
  check(/усталость пойдёт к \d+\/100/.test(t1.hint) && /раз в три месяца весь год/.test(t1.hint), '3б. на кнопке условия — к какой усталости пойдёт неделя и что проверка весь год', t1.hint);
  check(g2.ok && g2.status === 'active' && g2.cond?.done === 'kept' && g2.cond?.passes >= 3 /* 275.61: первая проверка — по порогу (+10 — через 4 мес.) */ && g2.logs.filter(t => t.startsWith('Уговор о секции · ')).length === 1, '3б. уставший сейчас, но неделя лёгкая: уговор держится год (проверка раз в квартал), запись одна', g2);
  check(t2.ok && t2.status === 'active' && !t2.cond?.done && t2.cond?.passes >= 1 && t2.cond?.check > t2.c0?.check && !t2.logs.some(l => /^Ребёнок вымотан/.test(l)), '3б. пробный месяц прошёл — уговор жив, следующая проверка через квартал; уставший «из прошлого» без записи «вымотан»', t2);
  console.log('     запись: ' + (g1.logs[0] || '') + ' / ' + (g2.logs[0] || ''));

  // 3в. Отказ: доверие, объяснение в истории ребёнка.
  const r0 = await mk();
  const r = await ev(pg, async x => {
    const k = living(x.kid), t0 = k.inner.trust;
    childRequestMenu55(x.q); await T.wait();
    const ok = await T.click(/^Отказать$/);
    const q = childhood55().requests.find(q => q.id === x.q);
    return { ok, choice: q.choice, trust: k.inner.trust - t0, last: childState55(k).history.at(-1)?.text };
  }, r0);
  check(r.ok && r.choice === 'forbid' && r.trust < 0, '3в. «Отказать» — как при отказе: доверие ниже', r);
  check(BASE || /неделя и так полная/.test(r.last || ''), '3в. в истории ребёнка — почему отказали', r.last);

  // 3г. Перегрузка без уговоров: одна запись «Ребёнок вымотан · Имя», когда усталость впервые дошла до 80;
  //     равновесие недели (eq) — то, к чему приходит усталость.
  const w3 = await ev(pg, () => {
    const k = T.kid(16, 'm', __P), three = T.kidTypes(16, 3).concat(T.kidTypes(16, 4));
    const st = T.clubs(k, three.slice(0, 5)); st.fatigue = 30; st.nextRequest = 1e9; k.school.grades = 80;
    const k2 = T.kid(7, 'f', __P), st2 = T.clubs(k2, T.kidTypes(7, 2).slice(0, 2)); st2.fatigue = 90; st2.nextRequest = 1e9;
    const n0 = s.log.length, base = childWeek27526(k, { now: true }).base;
    const tr = [];
    for (let i = 0; i < 24; i++) { if (s.director277) s.director277.y = null; st.nextRequest = st2.nextRequest = 1e9; T.month(1); tr.push(Math.round(st2.fatigue)); }
    const eq2 = childWeek27526(k2, { now: true }).eq;
    return { base, f: Math.round(st.fatigue), grades: Math.round(k.school.grades), eq2, f2: st2.fatigue, tr: tr.slice(-6), name: k.name,
      logs: s.log.slice(0, s.log.length - n0 + 3).filter(e => /^Ребёнок вымотан · /.test(e.title)).map(e => e.title + ' — ' + e.text) };
  });
  if (w3.error) check(false, '3г.', w3.error);
  else {
    check(BASE || (w3.base < 0 && w3.logs.length === 1 && w3.logs[0].startsWith('Ребёнок вымотан · ' + w3.name) && /оценки поползли вниз/.test(w3.logs[0])), '3г. перегруженный подросток: одна запись «Ребёнок вымотан» за 24 месяца', w3);
    { const med = [...w3.tr].sort((a, b) => a - b)[Math.floor(w3.tr.length / 2)]; /* 275.75: медиана последних шести месяцев — случайный месяц (болезнь, поездка) не роняет проверку */
    check(BASE || Math.abs(med - w3.eq2) <= 1.5, '3г. усталость приходит к равновесию недели (eq): ' + med + ' ≈ ' + Math.round(w3.eq2), w3); }
    console.log('     запись: ' + (w3.logs[0] || ''));
  }

  // 3д. Тексты окна: «нужно N ч и ещё K ч отдыха», «усталость дойдёт до», «Сама решила бросить».
  const tx = await ev(pg, async () => {
    const k = T.kid(15, 'f', __P), three = T.kidTypes(15, 3);
    const st = T.clubs(k, three.slice(0, 3)); st.fatigue = 20; k.school.grades = 70;
    const add = T.kidTypes(15, 2).find(t => !three.slice(0, 3).includes(t));
    const q = T.request(k, add);
    childRequestMenu55(q.id); await T.wait();
    const text = T.text() + '\n' + (document.querySelector('#modal details.more27563')?.textContent || ''); /* 275.63: разбор недели — в «Подробнее» */
    await T.click(/^Спросить ребёнка, что бросить$/); await T.click(/^Разрешить вместо «/);
    return { text, hist: childState55(k).history.slice(-3).map(h => h.text), gender: k.gender };
  });
  check(BASE || (/нужно \d+ ч \(.+\) и ещё \d+ ч отдыха — с новой секцией ребёнок будет сильнее уставать, а свободно \d+ ч\./.test(tx.text) && /усталость дойдёт до \d+\/100/.test(tx.text)), '3д. «нужно N ч и ещё K ч отдыха…, а свободно M ч»; в неделе — усталость, к которой она придёт', tx.text);
  check(BASE || tx.hist.some(h => /^Сама решила бросить «.+» ради «.+»\.$/.test(h)), '3д. в истории — «Сама решила бросить …»', tx.hist);

  // 3е. Секция ребёнка до 12 лет — ваш час в неделю: при занятой неделе — окно «Неделя не сходится» (просьба и запись родителем).
  const gt = await ev(pg, async () => {
    const out = {};
    const k = T.kid(8, 'm', __P), short = T.kidTypes(8, 2);
    T.clubs(k, short.slice(0, 1)).fatigue = 10;
    const add = T.kidTypes(8, 3)[0];
    T.job(70, T.other());
    out.free = week276().free;
    const q = T.request(k, add);
    childRequestMenu55(q.id); await T.wait();
    await T.click(/^Разрешить и организовать$/); await T.wait(60);
    out.title = T.title(); out.status = q.status;
    out.taken = await T.click(/^Взять всё равно/); out.after = q.status;
    out.active = childState55(k).clubs.filter(m => m.status === 'active').length;
    T.clean();
    const other = short.slice(1).find(t => !childState55(k).clubs.some(m => m.type === t));
    enrollChildClub61(k.id, other); await T.wait(60);
    out.enrollTitle = T.title(); out.enrolled = childState55(k).clubs.some(m => m.type === other && m.status === 'active');
    T.clean(); s.job = null; s.workHours = 0;
    return out;
  });
  if (gt.error) check(false, '3е.', gt.error);
  else {
    check(BASE || (gt.free < 1 && gt.title === 'Неделя не сходится' && gt.status === 'offered'), '3е. просьба о секции восьмилетнего при занятой неделе — «Неделя не сходится», а не молча +1 ч', gt);
    check(BASE || (gt.taken && gt.after === 'answered' && gt.active === 2), '3е. «Взять всё равно» — секция добавлена', gt);
    check(BASE || (gt.enrollTitle === 'Неделя не сходится' && !gt.enrolled), '3е. родитель записывает сам — тоже через «Неделя не сходится»', gt);
  }

  // ---------- 4. Родитель записывает сам; лагерь, питомец ----------
  const p4 = await ev(pg, async () => {
    const out = {};
    const k = T.kid(15, 'f', __P), three = T.kidTypes(15, 3), two = T.kidTypes(15, 2);
    const st = T.clubs(k, three.slice(0, 3)); st.fatigue = 60;
    out.why3 = clubWhy61(k, two.find(t => !three.slice(0, 3).includes(t)));
    const k2 = T.kid(9, 'f', __P), sh = T.kidTypes(9, 2);
    T.clubs(k2, sh.slice(0, 2)).fatigue = 10;
    out.why2 = clubWhy61(k2, T.kidTypes(9, 3)[0]);
    // Лагерь: смена была полгода назад; денег мало.
    const k3 = T.kid(10, 'm', __P);
    family54().camps.push({ id: 'v26-camp', child: k3.id, kind: 'local', country: s.country, status: 'completed', ended: s.clock.ticks - 5 });
    childhood55().requests = childhood55().requests.filter(q => q.person !== k3.id);
    const qc = childOffer55(k3, 'camp');
    // 307: у просьбы — смена (q.shift307); прошлая смена кончилась за месяц до неё — «Следующая смена — с …» (полгода)
    if (qc?.shift307) family54().camps.find(t => t.id === 'v26-camp').ended = qc.shift307.t - 1;
    out.camp = qc && childRequestWhy55(qc);
    const cash = s.cash; s.cash = 1;
    family54().camps = family54().camps.filter(t => t.id !== 'v26-camp');
    out.campMoney = qc && childRequestWhy55(qc);
    s.cash = cash;
    // Питомец: у вас занята неделя — окно «Неделя не сходится».
    const k4 = T.kid(11, 'f', __P);
    childhood55().requests = childhood55().requests.filter(q => q.person !== k4.id);
    T.job(40, T.other());
    const qp = childOffer55(k4, 'pet');
    childRequestMenu55(qp.id); await T.wait();
    out.petButtons = T.buttons();
    await T.click(/^Разрешить и организовать$/); await T.wait(60);
    out.petTitle = T.title(); out.petToast = [...document.querySelectorAll('.toast')].map(e => e.textContent).join(' | ');
    out.petStatus = qp.status;
    T.clean(); s.job = null; s.workHours = 0;
    return out;
  });
  if (p4.error) check(false, '4.', p4.error);
  else {
    check(/^Не помещается в неделю ребёнка: нужно \d+ ч( и ещё \d+ ч отдыха)?, свободно \d+ ч$/.test(p4.why3 || ''), '4. родитель записывает четвёртую секцию уставшему подростку — причина в часах, не «Уже две секции»', p4.why3);
    check(p4.why2 === '', '4. третья секция девятилетней с двумя короткими — можно', p4.why2);
    check((p4.camp || []).some(w => /^Следующая смена — с [а-я]+ \d{4}$/.test(w)), '4. лагерь: «Следующая смена — с <месяца> <года>»', p4.camp);
    check((p4.campMoney || []).some(w => /^Не хватает на смену и дорогу: нужно .+, свободно /.test(w)), '4. лагерь: сколько нужно и сколько есть', p4.campMoney);
    const yes = p4.petButtons.find(x => x.label === 'Разрешить и организовать');
    check(yes && /Уход — \d+ ч в неделю/.test(yes.hint), '4. питомец: на кнопке ваши часы ухода', p4.petButtons);
    check(p4.petTitle === 'Неделя не сходится' || p4.petStatus === 'planned', '4. питомец без ваших часов — окно «Неделя не сходится», а не молчаливый отказ', p4);
  }

  // ---------- 5. «Подробнее»: даты вместо «Месяц N»; 24 месяца без NaN ----------
  const d = await ev(pg, async x => {
    const out = {};
    out.html = renderDetail20([section20('Месяц 12', [fact20('Месяц 591', 'Записалась в секцию'), fact20('Завершено', 'Игровой месяц 600')])]);
    const k = living(x);
    childNote55(k, 'Проверка истории');
    childOverview55(k.id); await T.wait();
    out.card = T.text(); T.clean();
    // 24 месяца: дети 6–16 с секциями, у одного усталость 100 из старого сохранения.
    const kids = [6, 9, 12, 14, 16].map((age, i) => { const c = T.kid(age, i % 2 ? 'm' : 'f', __P); T.clubs(c, T.kidTypes(age).slice(i, i + 2)).fatigue = i === 4 ? 100 : 30; return c; });
    const track = [];
    for (let i = 0; i < 24; i++) {
      T.month(1);
      for (const c of kids) if (c.alive && c.child55) track.push(c.child55.fatigue, c.school?.grades ?? 65);
      for (const q of childhood55().requests) if (q.status === 'offered' && q.kind === 'club' && childRequestActive55(q)) { childRequestMenu55(q.id); await T.wait(5); T.clean(); }
    }
    out.nan = track.filter(v => !Number.isFinite(v)).length;
    out.fat = kids.filter(c => c.alive && c.child55).map(c => Math.round(c.child55.fatigue));
    out.cash = s.cash; out.weekNaN = typeof week276 === 'function' ? !Number.isFinite(week276().free) : false;
    out.kidWeek = typeof childWeek27526 === 'function' ? kids.map(c => childWeek27526(c, { now: true })).filter(w => !Number.isFinite(w.slack) || !Number.isFinite(w.target)).length : 0;
    return out;
  }, a.kid);
  if (d.error) check(false, '5.', d.error);
  else {
    check(!/Месяц \d|Игровой месяц/.test(d.html) && /Ноябрь|Декабрь|Январь|Февраль|Март|Апрель|Май|Июнь|Июль|Август|Сентябрь|Октябрь/.test(d.html), '5. таблица «Подробнее»: «Месяц N» и «Игровой месяц N» показаны датой', d.html.slice(0, 300));
    check(!RAW.test(d.card), '5. карточка ребёнка без сырых месяцев', d.card.slice(0, 400));
    check(!d.nan && !d.kidWeek && !d.weekNaN && Number.isFinite(d.cash), '5. 24 месяца: усталость, оценки, неделя ребёнка и деньги без NaN', d);
    check(BASE || d.fat[4] < 100, '5. усталость 100 из старого сохранения не залипает: ' + d.fat.join(', '), d.fat);
    console.log('     усталость через 24 мес.: ' + d.fat.join(', '));
  }

  check(!errors.length, 'ошибок на странице нет', errors.slice(0, 5));
  await browser.close();
  console.log(`\n${pass} ok, ${fail} FAIL${BASE ? ' (BASE=1 — без fixes27526.js)' : ''}`);
  process.exit(fail ? 1 : 0);
})();
