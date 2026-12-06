// Проверки сборки 275.75 «Сверка №9» (fixes27575-data.js, fixes27575.js и точечные правки «275.75»).
//   node tools/verify27575_sverka.js            — с индексом цен 294
//   INF=off node tools/verify27575_sverka.js    — без индекса
//   BASE=1 — index.html без fixes27575*.js: проверки нового поведения падают.
// Игра раздаётся с диска, сервер не нужен.
//  0. Подключение: последними перед forks306.js; офлайн-список, кэш, text_audit, CLAUDE.md, CHANGES; без Math.random.
//  1. Время: имя ребёнка и роль в постановке в «обычно» время не останавливают, в «насыщенно» — останавливают и
//     возвращают ход после ответа; resumeGone не пускает время при висящем пункте в «насыщенно».
//  2. Деньги: «Запросить продление» — одна запись; рынок жилья без случайных чисел игры; прогноз — языковая программа.
//  3. Помощь в быту: «Помогать самому» в поездке — серая с причиной, отказ родственника — запись и дата.
//  4. Питомец при расставании — окно решения и возврат к расставанию; решение исполняется после расставания.
//  5. Финал 309: развилка 315 видна с «что было бы»; бедный финал — не меньше трёх итогов.
//  6. Портреты: дубли id чинятся при открытии; отрисовка s не меняет.
//  7. Учитель: предметы вакансий разные, ваш предмет — регулярно (12 кварталов до и после).
//  8. Тексты: кредитор, «−», «Причина смерти», вдова в тот же год, пункт 310 перед мыслями, «вечные» пункты.
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml' };
const INDEX0 = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const BASE = process.env.BASE === '1';
const INDEX = BASE ? INDEX0.replace(/<script src="fixes27575(-data)?\.js[^"]*"><\/script>/g, '') : INDEX0;
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 1200) : '')); };
const note = t => console.log('     ' + t);
const ev = (pg, fn, arg) => pg.evaluate(fn, arg).catch(e => ({ error: String(e.message || e).slice(0, 800) }));

async function page(browser, { country = 'es', seed = 27575, age = '18', gender = 'f', inf = process.env.INF || '' } = {}) {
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
    Math.random = seeded269(seed);
    start();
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
    window.__rand = () => { let n = 0; const R = Math.random; Math.random = () => { n++; return R(); }; return () => { Math.random = R; return n; }; };
    window.__calm = rand => () => .1 + .89 * rand();
    window.__bad = () => { const bad = []; const seen = new WeakSet(); const walk = (o, p, d) => { if (!o || typeof o !== 'object' || seen.has(o) || d > 60) return; seen.add(o); for (const k of Object.keys(o)) { if (d === 0 && ['log', 'eventAudit05', 'taskArchive05'].includes(k)) continue; const v = o[k]; if (typeof v === 'number' && !Number.isFinite(v)) bad.push(p + '.' + k); else if (v && typeof v === 'object') walk(v, p + '.' + k, d + 1); } }; walk(s, 's', 0); return bad; };
  }, [seed, country, age, gender]);
  return { pg, ctx, errors, warns };
}


(async () => {
  const browser = await chromium.launch();
  console.log((BASE ? 'BASE: без fixes27575*.js' : 'код: fixes27575*.js') + (process.env.INF === 'off' ? ' · INF=off' : ' · с индексом'));
  const only = process.env.ONLY ? new Set(process.env.ONLY.split(',')) : null, on = k => !only || only.has(String(k));
  try {
    // ---------- S. Дым: три года жизни взрослого без ошибок ----------
    if (on('S')) {
      const { pg, ctx, errors } = await page(browser, { country: 'ru' });
      const r = await ev(pg, async () => {
        __adult({ age: 30 });
        for (let i = 0; i < 36; i++) { __month(); render(); }
        return { age: s.age, cash: s.cash, bad: __bad().slice(0, 5) };
      });
      check(!r.error && errors.length === 0, 'S. три года без ошибок', { r, errors: errors.slice(0, 5) });
      await ctx.close();
    }
    // ---------- 1. Время: имя ребёнка и роль в постановке ----------
    if (on(1)) {
      for (const tempo of ['normal', 'frequent']) {
        const { pg, ctx, errors } = await page(browser, { country: 'ru', gender: 'f' });
        const r = await ev(pg, async (tempo) => {
          const out = {};
          __adult({ age: 30 });
          s.catalog245 = s.catalog245 || { events: [], cooldowns: {} }; s.catalog245.frequency = tempo;
          const P = __person('Партнер', 80, 31, 'm'); P.cohabit = true;
          offerInitiative68 = () => null; catalogOffer245 = () => null; /* инициативы и каталог в «насыщенно» сами останавливают время — не про имя */
          s.familyLife = s.familyLife || {}; s.familyLife.birth = { parentId: P.id, method: 'natural', due: s.clock.ticks + 1 };
          __close(); __room();
          s.clock.running = true;
          advanceMonth();
          const kid = s.people.find(p => p.role === 'Ребенок' && p.age === 0);
          out.kid = !!kid; out.pending = !!kid?.namePending256;
          out.item = decisionItems24().some(i => i.ref.kind === 'childName256');
          out.modal = $('#modal').open; out.queue = s.pending.map(q => q.type);
          // Окна, пришедшие в месяце (рождение — «Важные изменения», шлюз), закрываем как игрок: ход решает settleChoice.
          for (let i = 0; i < 6 && ($('#modal').open || s.pending.length); i++) { if ($('#modal').open) { const b = [...document.querySelectorAll('#modal .options button, #modal button')].find(b => !b.disabled && !b.closest('.modal-closebar38')); if (b) b.click(); else closeModal(); } else resolvePending(); }
          out.running = s.clock.running;
          out.stops = (s.clock.stop27563 || []).map(x => x.kind);
          if (kid) {
            openDecision24('childName256', kid.id);
            const b = [...document.querySelectorAll('#modal button')].find(b => !b.disabled && /Сохранить|·/.test(b.textContent) && !b.closest('.modal-closebar38'));
            out.nameLabels = __labels().slice(0, 4);
            if (b) b.click();
            for (let i = 0; i < 4 && $('#modal').open; i++) { const c = [...document.querySelectorAll('#modal .options button')].find(b => !b.disabled); if (c) c.click(); else closeModal(); }
            out.afterPending = !!kid.namePending256; out.afterRunning = s.clock.running;
          }
          // Роль в постановке: театральная студия в режиме «кроме важных».
          const type = Object.keys(clubsCatalog19).find(t => clubsCatalog19[t].hobby === 'theatre' && clubAge23(t));
          out.type = type;
          if (type) {
            const st = clubState19(); const m = { id: 'club-t75', type, status: 'active', city: residenceCity(), country: s.country, language: country16[s.country][0], since: s.clock.ticks, lastPaid: s.clock.ticks, programMode245: 'important_only' };
            st.memberships.push(m);
            __close(); s.clock.running = true; delete s.clock.stop27563;
            try { if (typeof playMonth2722 === 'function') playMonth2722(m); else clubChooseWork245(m); } catch (e) { out.clubErr = String(e); }
            out.clubRunning = s.clock.running; out.clubStops = (s.clock.stop27563 || []).map(x => x.kind);
            out.clubItem = decisionItems24().some(i => i.ref.kind === 'club245');
            try { out.roles = (clubWork245(m)?.roles || []).length; } catch (e) { out.roles = 0; }
          }
          return out;
        }, tempo);
        if (tempo === 'normal') {
          check(r.kid && r.pending && r.item && r.running === true && !r.stops.includes('childName256'), '1. «обычно»: имя ребёнка — пункт висит, время идёт', r);
          check(!r.type || !r.roles || r.clubRunning === true, '1. «обычно»: роль в постановке — пункт висит, время идёт', r);
        } else {
          check(r.kid && r.pending && r.item && r.running === false && r.stops.includes('childName256'), '1. «насыщенно»: имя ребёнка останавливает время через stop27563', r);
          check(r.afterPending === false && r.afterRunning === true, '1. «насыщенно»: имя выбрано — ход вернулся', r);
          check(!r.type || !r.roles || r.clubRunning === false && r.clubStops.includes('club245'), '1. «насыщенно»: роль в постановке — через stop27563', r);
        }
        check(errors.length === 0, '1. без ошибок (' + tempo + ')', errors.slice(0, 3));
        await ctx.close();
      }
    }
    // ---------- 2. Деньги и прогноз ----------
    if (on(2)) {
      const { pg, ctx, errors } = await page(browser, { country: 'es' });
      const r = await ev(pg, async () => {
        const out = {};
        __adult({ age: 32 });
        // a. «Запросить продление»: отказ работодателя — одна запись, решения 305 о том же сроке нет.
        const j = s.job; j.application45 = 'app-t75';
        let tries = 0;
        do { j.employer = 'Фирма ' + (tries++); j.contract45 = { type: 'fixed', started: s.clock.ticks - 10, until: s.clock.ticks + 3 }; } while (tries < 40 && typeof outcome305 === 'function' && outcome305(j)?.res === 'end');
        out.outcome = typeof outcome305 === 'function' ? outcome305(j)?.res : null;
        contractMenu45(); __click(/^Запросить продление договора/); __close();
        const t = s.clock.tasks.find(t => t.kind === 'contractRenew45'); out.task = !!t;
        if (t) { t.roll = .99; t.probability = .1; }
        const L0 = s.log[0];
        for (let i = 0; i < 4; i++) __month();
        const recs = []; for (const e of s.log) { if (e === L0) break; recs.push(e.title); }
        out.recs = recs.filter(x => /^Договор|^Предложено продление/.test(x));
        // b. «Снять» и «Купить»: рынок без случайных чисел игры.
        const f = housingState41(); for (const k of Object.keys(f.markets || {})) delete f.markets[k];
        const stop = __rand(); market41('rent', 'flat'); market41('buy', 'flat'); out.marketRand = stop();
        const keys = Object.keys(f.markets); out.markets = keys.length;
        const a1 = JSON.stringify(f.markets[keys[0]]?.listings?.map(q => q.rent));
        for (const k of keys) delete f.markets[k];
        market41('rent', 'flat'); out.same = JSON.stringify(f.markets[Object.keys(f.markets)[0]]?.listings?.map(q => q.rent)) === a1;
        // c. Прогноз: языковая программа с проживанием — оплата в месяц отъезда.
        const tasks75 = s.clock.tasks; s.clock.tasks = (tasks75 || []).filter(q => !(q.hours > 0)); /* 275.75 по проверке: дела с часами месяц отъезда отменяют */ const L = languageStays53(); const fee = Math.round(c().cost * .1);
        L.trips.push({ id: 'ls-t75', status: 'ready', review: s.clock.ticks + 2, fee, months: 3, country: 'uk', created: s.clock.ticks, home: s.country, homeCity: residenceCity() /* 275.75 по проверке: прогноз — по правилам отъезда месяца */ });
        const fc = forecast27514(4);
        out.fc = fc.map(r => Math.round(r.out));
        const line2 = at27514(2, lines27514).out.find(l => l.id === 'lang75'), line1 = at27514(1, lines27514).out.find(l => l.id === 'lang75'), line3 = at27514(3, lines27514).out.find(l => l.id === 'lang75');
        out.lang = { k1: !!line1, k2: line2 ? Math.round(line2.v) : 0, k3: !!line3, fee }; s.clock.tasks = tasks75;
        L.trips = L.trips.filter(x => x.id !== 'ls-t75');
        return out;
      });
      check(!r.error && r.task && r.recs.length === 1 && /пока не продлевают/.test(r.recs[0]), '2. «Запросить продление»: отказ — одна запись, без второго решения 305 (исход 305 был «' + r.outcome + '»)', r);
      check(r.marketRand === 0 && r.markets >= 2, '2. «Снять» и «Купить»: рынок без случайных чисел игры', r);
      check(!r.lang.k1 && r.lang.k2 === r.lang.fee && !r.lang.k3, '2. прогноз: языковая программа — строкой в месяц отъезда', r.lang);
      check(errors.length === 0, '2. без ошибок', errors.slice(0, 3));
      await ctx.close();
    }

    // ---------- 3. Помощь в быту ----------
    if (on(3)) {
      const { pg, ctx, errors } = await page(browser, { country: 'ru', gender: 'f' });
      const r = await ev(pg, async () => {
        const out = {};
        __adult({ age: 50 });
        let M = s.people.find(p => p.alive && p.role === 'Мать');
        if (!M) M = __person('Мать', 70, 82, 'f');
        M.age = 88; M.health = 25; M.country = s.country; M.city18 = residenceCity(); M.inner.trust = 70;
        let a = updateAging58(M);
        for (let h = 25; h <= 90 && !(a.need > 0 && a.need <= 8); h += 5) { M.health = h; if (M.bio27) M.bio27.health = h; a = updateAging58(M); } /* помощник берёт не больше 8 ч/нед. */
        out.need = a.need;
        const sis = __person('Сестра', 70, 52, 'f'); sis.inner.trust = 46; sis.inner.strain = 90;
        sis.bio27 = sis.bio27 || {}; sis.bio27.parents = [M.id]; sis.bio27.health = 80; delete sis.aging58;
        sis.country = M.country; sis.city18 = M.city18; if (sis.character43?.ids) sis.character43.ids = sis.character43.ids.filter(x => x !== 'trait-42'); /* черта «думает о себе» (277.2) убирает брата и сестру из помощников */
        out.helper = elderHelpers58(M).some(q => q.id === sis.id);
        out.hd = { age: sis.age, trust: sis.inner?.trust, h: sis.bio27?.health, kin: typeof kin27 === 'function' ? kin27(sis) : null, own: sis.aging58?.need, need: agingPerson58(M).need };
        // a. В поездке «Помогать самой» — серая с причиной.
        const tb = travelActive52; travelActive52 = () => ({ status: 'away' });
        elderMenu58(M.id);
        const btn = [...document.querySelectorAll('#modal button')].find(b => /^Помогать сам/.test(b.textContent.trim()));
        out.self = btn ? { text: btn.textContent.trim().slice(0, 80), dis: btn.disabled || btn.getAttribute('aria-disabled') === 'true', modal: __modal().slice(0, 4000) } : null;
        __close(); travelActive52 = tb;
        // b. Родственник: согласие по h2752 (без случайных чисел игры), отказ — запись и дата.
        let refused = false, rand = 0;
        for (let i = 0; i < 12 && !refused && out.helper; i++) {
          const L0 = s.log[0], stop = __rand();
          const ok = setElderCare58(M.id, 'relative', sis.id); rand += stop();
          if (ok) { setElderCare58(M.id, 'none'); }
          if (!ok && s.log[0] !== L0 && /не может помогать/.test(s.log[0].title)) { refused = true; out.rec = s.log[0].title + ' | ' + s.log[0].text; }
          if (!refused) { s.clock.ticks += 4; const z = generations58(); z.retry = {}; }
        }
        out.rand = rand; out.refused = refused;
        if (refused) {
          elderMenu58(M.id);
          const b = [...document.querySelectorAll('#modal button')].find(b => b.textContent.trim().startsWith('Договориться с родственником · ' + sis.name));
          out.rel = b ? { dis: b.disabled || b.getAttribute('aria-disabled') === 'true', text: __modal().slice(0, 4000) } : null;
          __close();
        }
        return out;
      });
      check(!r.error && r.need > 0 && r.self && /^Помогать самой · /.test(r.self.text) && r.self.dis && /в поездке|в отъезде/.test(r.self.modal), '3. в поездке «Помогать самой» — серая с причиной', r.self || r);
      check(r.helper && r.refused && r.rand === 0 && /Снова спросить можно в /.test(r.rec || ''), '3. отказ родственника — запись с датой, без случайных чисел игры', { refused: r.refused, rand: r.rand, rec: r.rec, helper: r.helper, hd: r.hd });
      check(r.rel && r.rel.dis && /снова спросить можно в |Снова обсудить — /.test(r.rel.text), '3. до даты «Договориться с родственником» — серая с этой датой', r.rel);
      check(errors.length === 0, '3. без ошибок', errors.slice(0, 3));
      await ctx.close();
    }
    // ---------- 4. Расставание: питомец ----------
    if (on(4)) {
      const { pg, ctx, errors } = await page(browser, { country: 'nl', gender: 'f' });
      const r = await ev(pg, async () => {
        const out = {};
        __adult({ age: 33 });
        const P = __person('Партнер', 80, 34, 'm'); P.cohabit = true; P.inner.trust = 70;
        const pet = { id: 'tp75cat', kind: 'cat', name: 'Мурка', sex38: 'f', alive: true, months: 24, life: 200, notes: [], bond: 40, withYou: 0, lastCare: -1, seen2772: 1, owner291: 1 };
        pet.household183 = { owner: 'shared', with291: P.id, keeper: 'player', payer: 'player', country: s.country, city: residenceCity() };
        s.pets.push(pet);
        breakup(P.id);
        out.l1 = __labels();
        out.c1 = __click(/^Договориться о доме · Мурка/);
        out.title2 = document.querySelector('#modal h2, #modal h1')?.textContent || __modal().slice(0, 80);
        out.l2 = __labels();
        out.c2 = __click(/^Заберёт /);
        out.l3 = __labels();
        out.hint = __modal().includes('заберёт ' + P.name);
        out.c3 = __click(/^Расстаться/);
        for (let i = 0; i < 4 && $('#modal').open; i++) { const b = [...document.querySelectorAll('#modal .options button')].find(b => !b.disabled); if (b) b.click(); else closeModal(); }
        out.role = P.role;
        const L0 = s.log[0];
        __month();
        out.petHere = s.pets.some(p => p.id === 'tp75cat');
        out.estate = (estates58().pets || []).some(a => a.pet?.id === 'tp75cat' && a.owner === P.id);
        const recs = []; for (const e of s.log) { if (e === L0) break; recs.push(e.title); } out.recs = recs;
        out.split = s.pending.some(q => q.type === 'petSplit291');
        return out;
      });
      check(!r.error && r.l1?.some(l => /^Договориться о доме · Мурка/.test(l)) && /Кто забирает «Мурка»/.test(r.title2 + ' ' + (r.l2 || []).join('|')) || r.l2?.some(l => /^Заберёт /.test(l)), '4. «Договориться о доме · Мурка» — окно «Кто забирает» в расставании', r);
      check(r.l3?.some(l => /^Расстаться/.test(l)) && r.hint, '4. после выбора — снова окно расставания, решение видно', r);
      check(r.role !== 'Партнер' && !r.petHere && r.estate && !r.split && r.recs.some(t => /^Питомец переехал · Мурка/.test(t)), '4. после расставания «Мурка» уехала с бывшим партнёром, без окна 291', r);
      check(errors.length === 0, '4. без ошибок', errors.slice(0, 3));
      await ctx.close();
    }

    // ---------- 5. Финал 309 ----------
    if (on(5)) {
      const { pg, ctx, errors } = await page(browser, { country: 'ru', gender: 'm' });
      const r = await ev(pg, async () => {
        const out = {};
        __adult({ age: 30 });
        const pid = Object.keys(injury315Profs).find(id => injury315Profs[id].k === 'dance' && profession16(id)) || 'dancer';
        s.job.professionId = pid; s.job.title = profession16(pid)?.title || s.job.title;
        // Развилка 315 (как fork315: решили учить других, могли вернуться — шанс 45%).
        put306('career315', { k: 'career315|' + s.clock.ticks + '|inj|0', pick: { c: 'teach', why: 'inj', inj: 'Перелом', p: pid, pr: .45, k: 'dance' }, alt: [{ c: 'ret' }, { c: 'change' }], by: 'player', w: 4 });
        for (let i = 0; i < 24; i++) __month();
        s.dead = true; s.deathCause2758 = 'болезнь';
        const D = finaleData309(s, s);
        out.forks = (D?.forks || []).map(f => ({ kind: f.kind, pick: f.pick, what: f.what }));
        out.facts = (D?.facts || []).length;
        s.dead = false;
        return out;
      });
      const f = (r.forks || []).find(x => x.kind === 'career315');
      check(!r.error && f && /педагог|учить/i.test(f.pick) && /шанс тогда был около 45%/.test(f.what), '5. финал: развилка «Карьера под вопросом» — с честным «что было бы»', r);
      check(errors.length === 0, '5. без ошибок (315)', errors.slice(0, 3));
      await ctx.close();
      const B = await page(browser, { country: 'nl', gender: 'f' });
      const r2 = await ev(B.pg, async () => {
        __grow(60); s.dead = true; s.deathCause2758 = 'болезнь';
        const D = finaleData309(s, s);
        const out = { facts: (D?.facts || []).map(f => f.text) }; s.dead = false; return out;
      });
      check(!r2.error && r2.facts.length >= 3, '5. «бедный» финал — не меньше трёх итогов', r2);
      check(B.errors.length === 0, '5. без ошибок (бедный)', B.errors.slice(0, 3));
      await B.ctx.close();
    }

    // ---------- 6. Портреты: дубли id ----------
    if (on(6)) {
      const { pg, ctx, errors } = await page(browser, { country: 'ru', gender: 'f' });
      const r = await ev(pg, async () => {
        const out = {};
        __adult({ age: 30 }); render();
        const p = s.people.find(x => x.alive && x.portrait33);
        const q = JSON.parse(JSON.stringify(p)); q.name = q.name + 'а';
        const other = portraitCatalog33.find(a => a.id !== p.portrait33.id && portraitComplete34(a) && (a.presentation === 'any' || a.presentation === q.gender));
        q.portrait33 = { id: other.id, assigned: 0, source: 'x' }; delete q.appearance49;
        s.people.push(q);
        render();
        const v0 = JSON.stringify(s.visual49); render(); const v1 = JSON.stringify(s.visual49); render(); const v2 = JSON.stringify(s.visual49);
        out.renderPure = v0 === v1 && v1 === v2;
        lifeOpened27569();
        out.unique = new Set(s.people.map(x => x.id)).size === s.people.length;
        out.oldKept = p.id === s.people.find(x => x === p)?.id && q.id !== p.id;
        render(); const w1 = SNAP(); render(); out.pureAfter = SNAP() === w1;
        // Карточка человека (romance63) ничего не пишет.
        const z = __person('Знакомый', 50, 31, 'm'); z.relationshipBridge63 = undefined; delete z.relationshipBridge63;
        (s.taskArchive05 ??= []).push({ kind: 'meeting53', state: 'completed', label: 'Свидание в ресторане · ' + z.name, tick: s.clock.ticks - 1 });
        render(); personDetail(z.id); closeModal(); delete z.relationshipBridge63; z.romance18 = undefined; delete z.romance18; render();
        const b0 = SNAP(), o0 = JSON.parse(b0); personDetail(z.id); closeModal(); out.cardPure = SNAP() === b0;
        if (!out.cardPure) { const o1 = JSON.parse(SNAP()), d = []; const walk = (a, b, p, n) => { if (d.length > 8 || n > 8) return; if (JSON.stringify(a) === JSON.stringify(b)) return; if (!a || !b || typeof a !== 'object' || typeof b !== 'object') { d.push(p + ': ' + JSON.stringify(a)?.slice(0, 80) + ' → ' + JSON.stringify(b)?.slice(0, 80)); return; } for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) walk(a[k], b[k], p + '.' + k, n + 1); }; walk(o0, o1, 's', 0); out.cardDiff = d; }
        return out;
      });
      check(!r.error && r.renderPure, '6. отрисовка не перекладывает портреты двух людей с одним id', r);
      check(r.unique && r.oldKept && r.pureAfter, '6. при открытии жизни второму — новый id; отрисовка s не меняет', r);
      check(r.cardPure, '6. карточка человека (romance63) s не меняет', r);
      check(errors.length === 0, '6. без ошибок', errors.slice(0, 3));
      await ctx.close();
    }

    // ---------- 7. Учитель: предметы вакансий ----------
    if (on(7)) {
      const res = {};
      for (const mode of ['subject']) {
        const { pg, ctx, errors } = await page(browser, { country: 'ru', gender: 'f' });
        const r = await ev(pg, async () => {
          __adult({ age: 30 });
          const x = path16();
          x.diplomas.push({ id: 'dip-t75', field: 'education', level: 'bachelor', subject26: 'history', country: s.country, year: s.year - 5 });
          const q0 = Math.floor(s.clock.ticks / 3), rows = [];
          for (let q = 0; q < 12; q++) {
            s.clock.ticks = (q0 + q) * 3; Object.assign(x.view, { country: s.country, field: 'education', format: 'near', page: 0 }); x.marketKey = null;
            makeVacancies16();
            const t = (x.vacancies || []).filter(v => v.profession === 'teacher').map(v => v.subject26);
            rows.push(t);
          }
          return { rows, own: rows.filter(t => t.includes('history')).length, subj: [...new Set(rows.flat())].length, teach: rows.filter(t => t.length).length, mixed: rows.filter(t => new Set(t).size > 1).length };
        });
        res[mode] = r;
        check(!r.error && errors.length === 0, '7. без ошибок', errors.slice(0, 3));
        await ctx.close();
      }
      const r = res.subject;
      note('учитель, 12 кварталов: кварталов с вакансиями учителя ' + r.teach + ', предметов всего ' + r.subj + ', с вашим предметом ' + r.own);
      check(r.teach >= 10 && r.subj >= 3 && r.own >= 6, '7. вакансии учителя разных предметов, ваш предмет — регулярно', r);
    }

    // ---------- 8. Тексты, записи, пункты ----------
    if (on(8)) {
      const { pg, ctx, errors } = await page(browser, { country: 'eg', gender: 'f' });
      const r = await ev(pg, async () => {
        const out = {};
        __adult({ age: 40 });
        log('Счёт получил оплату', 'Мама оплатила 100 по счёту «Жильё · eg · Каир · parents». Новый долг не создан.', 'Финансы', true);
        out.cred = s.log[0].text;
        log('Умерла Тестовая', 'Мать, 70 лет. Причина смерти: Естественные причины. Ваша общая запись: «вы выделяете 2 ч/нед..».', 'Утрата', true);
        out.death = s.log[0].text;
        const L0 = s.log[0]; log('Приглашение на собеседование · Повар · Каир', 'Работодатель зовёт на собеседование.', 'Работа', true); out.interview = s.log[0] !== L0;
        out.minus = bzMoney272({ country: s.country }, -5000);
        out.label = relationshipLabel255({ id: 'zz', gender: 'f', role: 'Знакомый' });
        // Вдова — в тот же год.
        const A = __person('Знакомый', 50, 60, 'f'), Bm = __person('Знакомый', 50, 62, 'm');
        A.npcMarried54 = true; A.marriage270 = { spouse: Bm.id }; Bm.alive = false;
        __close(); s.clock.yearDue = true; try { transact('year', rollYear); } catch (e) { out.yerr = String(e); } __close();
        out.widow = A.npcMarried54 === false && !!A.widowed270;
        // «Вечные» пункты.
        const t = s.clock.ticks, st = s.traits2772 ??= {}; st.loans ??= [];
        const Lp = __person('Тётя', 60, 60, 'f');
        st.loans.push({ id: 'l75a', pid: Lp.id, amount: 100, cc: s.country, t: t - 30, due: t - 5, status: 'open' }, { id: 'l75b', pid: Lp.id, amount: 100, cc: s.country, t: t - 30, due: t - 12, status: 'open' });
        const ids = loans2772().map(l => l.id); out.loans = ids;
        const z = life61(); const n1 = { id: 'n75', type: 'bills', status: 'offered', created: t - 7, expires: null, title: 'x' }; z.notices.push(n1);
        sv27575.notices(); out.billsLive = liveNotice61(n1); out.billsNext = z.nextBills - t; out.billsAgain = typeof checkBills61 === 'function' ? checkBills61() : 'нет';
        const prog = programs16.find(p => { const u = uni16(p); return u && u.country === s.country; });
        const x = path16(); x.applications.push({ id: 'ap75', program: prog.id, status: 'accepted', expires: t - 20 }, { id: 'ap76', program: prog.id, status: 'accepted', expires: t - 2 });
        out.acc = [decisionActive24({ kind: 'study', id: 'ap75' }), decisionActive24({ kind: 'study', id: 'ap76' })];
        // Инициатива «встречаться» после отказа — не раньше чем через 36 мес.
        const P = __person('Знакомый', 70, 40, 'm'); const zi = initiatives68(); zi.offers.push({ id: 'i75', person: P.id, kind: 'pair', status: 'declined', created: t - 20, expires: t - 16 });
        out.again = offerInitiative68(P, 'pair');
        return out;
      });
      check(!r.error && /«Жильё · Каир»/.test(r.cred), '8. запись о счёте — «Жильё · Каир», без кода страны и режима', r.cred);
      check(/Причина смерти: естественные причины\./.test(r.death) && !/\.\./.test(r.death), '8. «Причина смерти: естественные причины», без «..»', r.death);
      check(r.interview === false, '8. «Приглашение на собеседование · …» — рутина, в «Историю» не идёт', r);
      check(/^−\d/.test(r.minus), '8. дело в минусе — «−», а не дефис', r.minus);
      check(r.label === 'Знакомая', '8. «Знакомая» у женщины', r.label);
      check(r.widow, '8. вдова — в тот же год, не месяцем позже', r);
      check(JSON.stringify(r.loans) === JSON.stringify(['l75b']), '8. долг щедрому родственнику — напоминание раз в год, а не каждый месяц', r.loans);
      check(r.billsLive === false && r.billsNext >= 24 && r.billsAgain == null, '8. «Можно начать закрывать старые счета» — не дольше полугода, снова — не раньше чем через два года', r);
      check(JSON.stringify(r.acc) === '[false,true]', '8. принятая учёба без начала — не дольше года', r.acc);
      check(r.again == null, '8. «… предлагает встречаться» после отказа — не раньше чем через 36 мес.', r.again);
      check(errors.length === 0, '8. без ошибок', errors.slice(0, 3));
      await ctx.close();
    }
    // ---------- 9. Передержка: кто просит и какое животное ----------
    if (on(9)) {
      const { pg, ctx, errors } = await page(browser, { country: 'ru', gender: 'f' });
      const r = await ev(pg, async () => {
        const out = {};
        __adult({ age: 35 });
        const H = __person('Партнер', 85, 36, 'm'); H.cohabit = true; H.married = true; H.inner.trust = 80; H.privateCash = c().cost;
        const dog = { id: 'tp75dog', kind: 'dog', name: 'Барон', sex38: 'm', alive: true, months: 40, life: 200, notes: [], bond: 40, withYou: 0, lastCare: -1, trait: 'Охраняет дверь', owner291: 1 };
        dog.household183 = { owner: H.id, keeper: H.id, payer: H.id, country: s.country, city: residenceCity() }; s.pets.push(dog);
        const F = __person('Друг', 70, 34, 'f'); F.inner.trust = 75; F.privateCash = c().cost; F.city18 = residenceCity();
        // Муж, с которым живёте, не просит; друг без питомца — тоже.
        out.husband = makeSittingOffer38(H, 'cat', 2);
        out.noPets = makeSittingOffer38(F, 'cat', 2);
        // У подруги — настоящая кошка (питомцы родни и близких estates58).
        const cat = { id: 'npc-cat75', kind: 'cat', name: 'Ириска', sex38: 'f', alive: true, months: 38, life: 200, notes: [], bond: 40, withYou: 0, lastCare: -1, trait: 'Спит только на подоконнике', breed38: null, art38: petArtFor38('cat', null, 'x75') };
        estates58().pets.push({ id: 'rec75', owner: F.id, pet: cat, status: 'owned' });
        const stop = __rand(); const q = makeSittingOffer38(H, 'dog', 2); out.rand = stop();
        out.q = q ? { owner: q.owner === F.id, name: q.pet.name, kind: q.pet.kind, ref: q.petRef75 } : null;
        const it = decisionItems24().find(i => i.ref.kind === 'sitting27571');
        out.item = it?.title || null;
        if (q) {
          sittingDetails38(q.id);
          out.labels = __labels(); out.text = __modal();
          out.cardClick = __click(/^Карточка · Ириска/);
          out.card = __modal(); out.cardLabels = __labels();
          out.back = __click(/^Назад к просьбе/); out.backTitle = __modal().slice(0, 300);
          __close();
        }
        return out;
      });
      check(!r.error && r.husband == null && r.noPets == null, '9. муж, с которым живёте, и друг без питомца о передержке не просят', r);
      check(r.q && r.q.owner && r.q.name === 'Ириска' && r.q.kind === 'cat' && r.q.ref === 'npc-cat75' && r.rand === 0, '9. просьба — от того, у кого есть питомец, животное настоящее, без случайных чисел игры', r);
      check(/^Передержка · Ириска \(кошка, 3 года\)$/.test(r.item || ''), '9. пункт «Ожидают ответа» — «Передержка · Ириска (кошка, 3 года)»', r.item);
      check(/кошка, 3 года/.test(r.text || '') && /Спит только на подоконнике/.test(r.text || '') && /ч\/нед/.test(r.text || '') && r.labels?.some(l => /^Карточка · Ириска/.test(l)), '9. в окне — кто, характер, часы и деньги, кнопка «Карточка · Ириска»', { text: (r.text || '').slice(0, 900), labels: r.labels });
      check(r.cardClick && /Спит только на подоконнике/.test(r.card || '') && r.back && /Ириска/.test(r.backTitle || ''), '9. карточка чужого питомца — только чтение, «Назад к просьбе»', r);
      check(errors.length === 0, '9. без ошибок', errors.slice(0, 3));
      await ctx.close();
    }
    //__SECTIONS__
  } catch (e) { fail++; console.log('FAIL исключение теста: ' + (e && e.stack || e)); }
  await browser.close();
  console.log(`\nИтог: ${pass} прошло, ${fail} не прошло`);
  process.exit(fail ? 1 : 0);
})();
