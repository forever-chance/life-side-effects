// Проверки сборки 275.30 «по сверке №2» (fixes27530.js и точечные правки 275.30).
//   node tools/verify27530_sverka.js   — без сервера, игра раздаётся с диска
//   BASE=1 — index.html без fixes27530.js: падают проверки того, что правит fixes27530.js (шлюз и прощание, «Приглашение
//   без ответа» о спрятанном и до 16 лет, друг не расстраивается из-за спрятанной встречи, пункты без срока, бюджет —
//   доля родителей и срочный договор, продолжение, суррогатное, местная заметка, обрезка списков приглашений).
//   Правки строками в director277-data.js и точечные в старых файлах (классы записей, род, тексты) с BASE=1 не
//   снимаются — их проверки проходят и так.
// Каждая проверка — на воспроизведении находки сверки №2 (scratchpad sverka2: joints, phone-texts, money-time, saves,
// long-lives).
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png' };
const BASE = process.env.BASE === '1';
const INDEX_RAW = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const INDEX = BASE ? INDEX_RAW.replace(/<script src="fixes27530\.js[^"]*"><\/script>/, '') : INDEX_RAW;
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 900) : '')); };
const errors = [];

async function page(browser, { seed = 27530, country = 'ru', age = '18', gender = 'f' } = {}) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
  await ctx.addInitScript(inf => { if (inf === 'off') window.__inf294Off = true; }, process.env.INF || ''); /* 294: INF=off — без индекса цен и вклада */
  await ctx.route('**/*', r => {
    const u = new URL(r.request().url());
    if (u.hostname !== 'game.local') return r.abort();
    const rel = decodeURIComponent(u.pathname).replace(/^\/+/, '') || 'index.html';
    if (rel === 'index.html') return r.fulfill({ status: 200, body: INDEX, headers: { 'content-type': 'text/html' } });
    const f = path.join(ROOT, rel);
    if (!f.startsWith(ROOT) || !fs.existsSync(f)) return r.fulfill({ status: 404, body: '' });
    r.fulfill({ status: 200, body: rel === 'offline-game.js' ? '' : fs.readFileSync(f), headers: { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' } });
  });
  const pg = await ctx.newPage();
  pg.on('pageerror', e => errors.push(String(e.message)));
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
    window.__months = n => {
      for (let i = 0; i < n && !s.dead; i++) {
        s.pending = []; if ($('#modal').open) closeModal();
        s.clock.running = false; s.illness = null; advanceMonth();
        s.pending = []; if ($('#modal').open) closeModal();
        if (s.clock.yearDue && !s.dead && typeof rollYear === 'function') { try { transact('year', rollYear); } catch (e) { s.clock.yearDue = false; } s.pending = []; if ($('#modal').open) closeModal(); }
      }
    };
    // Взрослая жизнь в 34: родня старше на 16 лет, денег достаточно, живёт отдельно.
    window.__grow = (to = 34) => {
      const d = to - s.age; s.age = to; s.cash = 1e7; s.health = 90; s.clock.fatigue = 10;
      for (const p of s.people) p.age += d;
      ensureRelations(); __months(1);
      if (s.housing.mode === 'parents') s.housing.mode = 'rent';
    };
  }, [seed, country, age, gender]);
  return { pg, ctx };
}

(async () => {
  const browser = await chromium.launch();
  try {
    // ---------- Классы записей (director277-data.js) ----------
    {
      const { pg, ctx } = await page(browser);
      const r = await pg.evaluate(() => {
        const cls = (t, g, m = false, ctx = [], ref = null) => recordClass277(t, g, m, ctx, ref);
        // Запись о рождении в полный год: в 275.29 «важное», выпадала при y.n >= 11.
        __grow(30);
        const y = year277(); y.n = 11; const head = s.log[0];
        time277++; try { log('Нина дома', 'Начались дни с новым человеком: сон, кормления и совершенно другой распорядок.', 'Семья', true); } finally { time277--; }
        return {
          birth: cls('Нина дома', 'Семья', true), adopt: cls('Нина дома', 'Новый человек', true), talk: cls('Разговор дома', 'Близость +8', true),
          written: s.log[0] !== head && s.log[0].title === 'Нина дома',
          ivf: cls('Цикл ЭКО без результата', 'Семья', true), stop: cls('Попытка остановлена', 'Семья'),
          fixed: cls('Срочный трудовой договор закончился', 'Работа', true), cut: cls('Должность сокращена', 'Работа', true),
          walk: cls('Нина зовёт на прогулку', 'Отношения', true, [], { kind: 'initiative68', id: 'x' }),
          offer: cls('Нина делает предложение', 'Отношения', true, [], { kind: 'initiative68', id: 'x' }),
          funeral: cls('Прощание · Нина', 'Приглашение', false, ['createFuneral27523']),
          deal: cls('Уговор о секции · Нина', 'Дети', false, ['kidMonth27526']), pause: cls('Секция на паузе · Нина', 'Дети', false, ['kidMonth27526']),
          worn: cls('Ребёнок вымотан · Нина', 'Дети', false, ['kidMonth27526']),
          key: [titleKey277('Приглашение без ответа · Нина'), titleKey277('Приглашение без ответа · Олег'), cooldownOf277('Приглашение без ответа · Нина')],
          call: petScenes277.find(x => x.id === 'call')?.once === true,
          little: Array.isArray(quietLines277?.little) && quietLines277.little.length >= 3 && !quietLines277.little.some(t => /первые слова|шаги/.test(t))
        };
      });
      check(r.birth === 'must' && r.adopt === 'must' && r.talk !== 'must', 'joints 1: «Имя дома» (рождение, усыновление) — обязательное; «Разговор дома» — нет', r);
      check(r.written, 'joints 1: запись о рождении пишется и в полный год (y.n = 11)');
      check(r.ivf === 'must' && r.stop === 'must', 'joints 5: «Цикл ЭКО без результата», «Попытка остановлена» — обязательные', r);
      check(r.fixed === 'must' && r.cut === 'must', 'money 3: конец срочного договора и сокращение — обязательные', r);
      check(r.walk === 'routine' && r.offer !== 'routine', 'phone (старое): «X зовёт на прогулку» — рутина (приглашение), «делает предложение» — нет', r);
      check(r.funeral === 'routine', 'joints 6: прощание из createFuneral27523 — рутина (оно в «Ожидают ответа»)', r);
      check(r.deal === 'must' && r.pause === 'must' && r.worn === 'answer', 'joints 4: итог уговора о секции — обязательное, «Ребёнок вымотан» — ответ', r);
      check(r.key[0] === r.key[1] && r.key[2] === 12, 'phone 2 / long 4: «Приглашение без ответа» — общий ключ, раз в год', r.key);
      check(r.call, 'phone 6: сцена питомца «Своё имя» — один раз, у малыша');
      check(r.little, 'phone 7: тихий год в 3–6 лет — свои строки (садик, площадка), без «первых слов и шагов»');
      await ctx.close();
    }

    // ---------- Приглашения: «Приглашение без ответа», спрятанная встреча, прощание и шлюз ----------
    {
      const { pg, ctx } = await page(browser);
      const r = await pg.evaluate(() => {
        __grow(34);
        const out = {};
        const M = s.people.find(p => p.role === 'Мать' && p.alive), F = s.people.find(p => p.role === 'Отец' && p.alive);
        for (const p of s.people) if (p.alive && kin27(p)) p.bond = 80;
        out.parents = !!(M && F);
        const x = familyTravel53();
        for (const q of x.invitations) if (q.status === 'offered') q.status = 'expired';
        let q0 = null, H = null;
        const hosts = s.people.filter(p => p.alive && hostEligible53(p)); for (const h of hosts) h.bond = 80;
        for (const h of hosts) { x.lastOffer = -100; x.hosts = {}; q0 = offerTravel53(h, 'split'); if (q0) { H = h; break; } }
        out.offered = !!q0;
        if (!q0) return out;
        const H2 = hosts.find(p => p !== H && close277(p)) || [M, F].find(p => p && p !== H);
        out.hostF = H.gender === 'f';
        q0.status = 'expired'; q0.noAnswer27521 = true;
        const clone = (host, extra = {}) => { const q = JSON.parse(JSON.stringify(q0)); Object.assign(q, { id: 'inv27530-' + Math.random().toString(36).slice(2, 8), host: host.id, status: 'offered', noAnswer27521: false, created: s.clock.ticks, expires: s.clock.ticks + 1 }, extra); delete q.noAnswer27521; x.invitations.push(q); return q; };
        const records = () => s.log.filter(e => /^Приглашение без ответа/.test(e.title)).map(e => e.title + ' | ' + e.text);
        const month = () => { year277().n = 0; __months(1); };
        // а) спрятанное шлюзом — записи нет
        director277().last = {};
        const qa = clone(H); gate277().hide['tripInvite53:' + qa.id] = s.clock.ticks;
        let n0 = records().length; month();
        out.hidden = { expired: qa.status, records: records().slice(0, records().length - n0) };
        // б) обычное от мамы — запись, «звала»
        director277().last = {};
        const qb = clone(H); n0 = records().length; month();
        out.mother = { expired: qb.status, records: records().slice(0, records().length - n0) };
        // в) через месяц от отца — не чаще раза в год
        const qc = clone(H2); n0 = records().length; month();
        out.yearly = { expired: qc.status, records: records().slice(0, records().length - n0) };
        // г) прощание (поездка на прощание) — без записи «звал в поездку»
        director277().last = {};
        const qd = clone(H2, { funeral27523: true, title: 'Прощание' }); n0 = records().length; month();
        out.funeral = { expired: qd.status, records: records().slice(0, records().length - n0) };
        // д) до 16 лет — без записи
        director277().last = {};
        const qe = clone(H2); n0 = records().length; const age = s.age; s.age = 15; try { year277().n = 0; familyTravel53().last = -1; s.clock.ticks++; familyTravelMonth53(); } finally { s.clock.ticks--; s.age = age; }
        out.child = { expired: qe.status, records: records().slice(0, records().length - n0) };
        // Спрятанная встреча (social49): истекла — друг не расстраивается (кубик «расстроился» не бросается).
        let fr = s.people.find(p => p.alive && p.role === 'Друг');
        if (!fr) { fr = person('Друг', s.age, 'f'); fr.city18 = residenceCity(); s.people.push(fr); enrichPerson(fr); }
        fr.lastDisappointment239 = -100; fr.alive = true;
        const sq = { id: 'soc27530', host: fr.id, members: [fr.id], kind: 'visit', status: 'offered', created: s.clock.ticks - 2, expires: s.clock.ticks, title: 'Встреча · ' + fr.name, feeRatio: 0 };
        social49().invitations.push(sq); gate277().hide['social49:' + sq.id] = s.clock.ticks;
        const rnd = Math.random; Math.random = () => 0;
        try { social49().last = -1; socialMonth49(); } finally { Math.random = rnd; }
        out.social = { status: sq.status, disappointed: fr.lastDisappointment239 };
        // Длинная жизнь: старые закрытые приглашения обрезаются (незакрытые остаются).
        for (let i = 0; i < 220; i++) { x.invitations.unshift({ ...JSON.parse(JSON.stringify(q0)), id: 'old27530-' + i, status: 'expired', noAnswer27521: true }); social49().invitations.unshift({ id: 'olds27530-' + i, host: fr.id, members: [], status: 'completed', created: 0, expires: 1, title: 'Встреча' }); }
        const open = clone(H, { expires: s.clock.ticks + 4 });
        __months(1);
        out.trim = { travel: x.invitations.length, social: social49().invitations.length, open: x.invitations.includes(open) };
        return out;
      });
      check(r.parents && r.offered, 'приглашение в поездку от мамы создаётся', r);
      if (r.offered) {
        check(r.hidden.expired === 'expired' && r.hidden.records.length === 0, 'joints 3а / long 1: о спрятанном шлюзом приглашении «Приглашение без ответа» не пишется', r.hidden);
        check(r.mother.records.length === 1 && (r.hostF ? /звала в поездку/ : /звал в поездку/).test(r.mother.records[0]), 'joints 3в / phone 1: «(мать) звала в поездку» — по роду', r);
        check(r.yearly.expired === 'expired' && r.yearly.records.length === 0, 'phone 2 / long 4: через месяц от другого человека — без записи (раз в год на всю жизнь)', r.yearly);
        check(r.funeral.expired === 'expired' && r.funeral.records.length === 0, 'joints 3б: истёкшее приглашение на прощание — без «звал в поездку»', r.funeral);
        check(r.child.expired === 'expired' && r.child.records.length === 0, 'phone 2 / long 2: до 16 лет — без записи', r.child);
        check(r.social.status === 'expired' && r.social.disappointed === -100, 'long 1: спрятанная встреча истекла — «Друг расстроился» не бросается', r.social);
        check(r.trim.travel <= 110 && r.trim.social <= 110 && r.trim.open, 'long 7: списки приглашений обрезаются (последние 100 закрытых), открытое остаётся', r.trim);
      }
      await ctx.close();
    }

    // ---------- Прощание с родными в другом городе: шлюз не прячет второе за полгода, записи о приглашении нет ----------
    {
      const { pg, ctx } = await page(browser, { seed: 27531 });
      const r = await pg.evaluate(() => {
        __grow(34);
        const M = s.people.find(p => p.role === 'Мать' && p.alive), F = s.people.find(p => p.role === 'Отец' && p.alive);
        if (!M || !F) return { parents: false };
        const other = cities[s.country].find(c => c !== residenceCity());
        for (const p of s.people) if (p.alive && kin27(p)) { p.bond = 80; p.city18 = other; p.cohabit = false; p.country = s.country; }
        __months(1);
        const items = () => gate277Base.decisionItems24().filter(i => i.ref.kind === 'tripInvite53' && i.q.funeral27523).map(i => ({ title: i.title, hidden: director277().g.hide['tripInvite53:' + i.ref.id] != null }));
        const L0 = s.log.length;
        F.alive = false; __months(1);
        const first = items();
        const gran = s.people.find(p => p.alive && kin27(p) && p !== M && ['Бабушка', 'Дедушка'].includes(p.role)) || M;
        gran.alive = false; __months(1);
        const second = items();
        const rec = s.log.slice(0, s.log.length - L0).filter(e => /^Прощание · /.test(e.title) && e.tag === 'Приглашение').map(e => e.title + ' | ' + e.text);
        return { parents: true, first, second, rec, who: [F.name, gran.name] };
      });
      check(r.parents, 'у героя есть мама и папа', r);
      if (r.parents) {
        check(r.first.length >= 1 && r.first.every(i => !i.hidden), 'joints 2 / saves 1: приглашение на прощание с отцом в другом городе видно', r.first);
        check(r.second.length >= 1 && r.second.every(i => !i.hidden), 'joints 2 / saves 1: второе прощание за полгода шлюз не прячет', r.second);
        check(r.rec.length === 0, 'joints 6: о приглашении на прощание записи в «Истории» нет', r.rec);
      }
      await ctx.close();
    }

    // ---------- Ребёнок: «Ребёнок вымотан» и «Секция на паузе» в полный год ----------
    {
      const { pg, ctx } = await page(browser, { seed: 27532 });
      const r = await pg.evaluate(() => {
        __grow(34);
        const P = person('Партнер', s.age + 1, 'm'); P.cohabit = true; P.partnerSince = s.year - 12; P.married = true; P.city18 = residenceCity(); P.country = s.country; s.people.push(P); enrichPerson(P);
        const k = person('Ребенок', 9, 'f'); k.parentId = P.id; k.birth49 = { method: 'birth', parents: ['player', P.id] }; k.bond = 75; k.city18 = residenceCity(); k.country = s.country; s.people.push(k); enrichPerson(k); familySchoolState();
        const a = childState55(k);
        const types = Object.keys(clubsCatalog19).filter(t => { const c = clubsCatalog19[t]; return !c.language53 && (c.minAge ?? 18) <= 9 && (c.maxAge ?? 120) >= 9; });
        a.clubs = types.slice(0, 5).map((t, i) => ({ id: 'c30-' + i, type: t, country: s.country, city: residenceCity(), status: 'active', joined: s.clock.ticks - 14, lastPaid: -1, sessions: 20 }));
        a.clubs[0].cond27526 = { kind: 'trial', since: s.clock.ticks - 1, until: s.clock.ticks + 11, passes: 0, max: 0, check: s.clock.ticks };
        a.fatigue = 79.9; a.fat27526 = 79.9; a.worn27526 = null;
        const y = year277(); y.n = 12;
        childhood55().last27526 = -1;
        // Неделя, которая выматывает: усталость идёт к 100 (иначе 79,9 → ниже 80 и перехода нет).
        const realWeek = childWeek27526; childWeek27526 = function (...a) { const w = realWeek.apply(this, a); return { ...w, target: 100, eq: 100 }; };
        const L0 = s.log.length;
        time277++; try { kidMonth27526(); } finally { time277--; }
        const full = { worn: a.worn27526, fatigue: a.fatigue, paused: a.clubs[0].status, records: s.log.slice(0, s.log.length - L0).map(e => e.title) };
        // Следующий месяц, год не полный: запись «вымотан» должна появиться (до 275.30 метка уже стояла — повтора не было).
        y.n = 0; childhood55().last27526 = -1; s.clock.ticks++;
        const L1 = s.log.length;
        time277++; try { kidMonth27526(); } finally { time277--; s.clock.ticks--; }
        const next = { worn: a.worn27526, fatigue: a.fatigue, records: s.log.slice(0, s.log.length - L1).map(e => e.title) };
        childWeek27526 = realWeek;
        return { full, next };
      });
      check(r.full.records.some(t => /^Секция на паузе · /.test(t)), 'joints 4: «Секция на паузе» пишется и в полный год', r.full);
      check(r.full.fatigue >= 80 && r.full.worn == null && !r.full.records.some(t => /^Ребёнок вымотан/.test(t)), 'joints 4: «Ребёнок вымотан» в полный год не записан — и метки нет (повтор не потерян)', r.full);
      check(r.next.records.some(t => /^Ребёнок вымотан · /.test(t)) && r.next.worn != null, 'joints 4: в следующем месяце запись «Ребёнок вымотан» появляется', r.next);
      await ctx.close();
    }

    // ---------- Пункты без срока, кража, итоги года после смерти, местная заметка ----------
    {
      const { pg, ctx } = await page(browser, { seed: 27533 });
      const r = await pg.evaluate(() => {
        __grow(40);
        const out = {};
        const F = s.people.find(p => p.role === 'Отец' && p.alive) || s.people.find(p => p.alive && p.role !== 'Партнер');
        const w = notice61('parentWedding132', 'Новый брак родителя', 'Тест.'); s.clock.running = false;
        out.fresh = liveNotice61(w);
        w.created = s.clock.ticks - 7;
        out.old = liveNotice61(w);
        const c = notice61('parentCare136', 'Поставили диагноз', F.name + ' · тест.', { personId: F.id }); s.clock.running = false;
        F.alive = false; out.dead = liveNotice61(c); F.alive = true;
        const b = notice61('bills', 'Погашение старых счетов', 'Тест.'); b.created = s.clock.ticks - 30; s.clock.running = false;
        out.billsKept = b.expires === null && b.type === 'bills';
        // Кража: заявление не подано — срок выходит, как у самого происшествия.
        const st = justiceState91();
        const q = justiceRecord91(st.reports, 'theft91', { kind: 'bag', status: 'open', notified: true, roll: .99, nextTheft93: s.clock.ticks + 100 });
        q.tick = s.clock.ticks - 3; st.lastMonth = -1; justiceMonth91();
        out.theft = q.status;
        const q2 = justiceRecord91(st.reports, 'theft91', { kind: 'bag', status: 'open', notified: true, roll: .99, nextTheft93: s.clock.ticks + 100 });
        st.lastMonth = -1; justiceMonth91(); out.theftNew = q2.status;
        // Местная заметка — не чаще раза в 5 лет.
        const cc = s.country, L = streetNotes105[cc];
        if (L) {
          streetNotes105[cc] = [L[0], L[1], null];
          const rnd = Math.random, seen = [];
          try {
            Math.random = () => 0;
            for (let i = 0; i < 40; i++) {
              s.clock.ticks += 3; const d = director277(); d.sk = []; year277().sk = 0; delete d.last[titleKey277(L[0])]; d.rep = {};
              const head = s.log[0]; lifeNote105();
              if (s.log[0] !== head && s.log[0].title === L[0]) seen.push(s.clock.ticks);
            }
          } finally { Math.random = rnd; streetNotes105[cc] = L; }
          out.street = seen;
        }
        return out;
      });
      check(r.fresh === true && r.old === false, 'long 5: «Новый брак родителя» без срока уходит через 6 месяцев', r);
      check(r.dead === false, 'long 5: пункт о болезни родителя снимается, если он умер', r);
      check(r.billsKept, 'long 5: пункт с действием (счета) не трогается', r);
      check(r.theft === 'ignored' && r.theftNew === 'open', 'long 5: неподанное заявление о краже — срок вышел через 2 месяца («Без дальнейших действий»), свежее — открыто', r);
      if (r.street) {
        const gaps = r.street.slice(1).map((t, i) => t - r.street[i]);
        check(r.street.length >= 1 && gaps.every(g => g >= 60), 'long 8: одна и та же местная заметка — не чаще раза в 5 лет', r.street);
      }
      await ctx.close();
    }

    // ---------- Смерть в день рождения: «Итоги прожитого года» после «Последней записи» не пишутся ----------
    {
      const { pg, ctx } = await page(browser, { seed: 27534 });
      const r = await pg.evaluate(() => {
        __grow(60);
        s.age = 99; const L0 = s.log.length;
        s.clock.yearDue = true; s.pending = [];
        try { transact('year', rollYear); } catch (e) { return { err: String(e) }; }
        const fresh = s.log.slice(0, s.log.length - L0).map(e => e.title);
        return { dead: s.dead, fresh };
      });
      check(r.dead && r.fresh.includes('Последняя запись') && !r.fresh.includes('Итоги прожитого года'), 'long 6: в год смерти «Итоги прожитого года» не пишутся', r);
      await ctx.close();
    }

    // ---------- Деньги: доля родителей и срочный договор ----------
    {
      const { pg, ctx } = await page(browser, { seed: 27535, country: 'ru', age: '18' });
      const r = await pg.evaluate(() => {
        const out = {};
        s.cash = 5e5;
        __months(1);
        if (s.housing.mode !== 'parents' || !s.housing.active) return { skip: s.housing.mode };
        const deal = parentLiving17(), p = living(deal.parentId);
        p.privateCash = 0; p.finance17.incomeRatio = 1.5; p.finance17.obligations = 0;
        if (p.bio27) { if (p.bio27.job) p.bio27.job.incomeRatio = 1.5; else p.bio27.pension = 1.5; }
        out.screen = at27514(1, household27514).support;
        __months(1);
        out.actual = (s.family17.ledger || []).filter(e => e.key === 'household:' + s.clock.ticks).reduce((n, e) => n + e.parts.reduce((m, x) => m + x.amount, 0), 0);
        out.parentMode = s.housing.mode;
        // Срочный договор кончается в следующем месяце: зарплаты нет, дорога не берётся, в прогнозе — пометка.
        const w = residenceCity();
        s.job = { title: 'Кассир', salary: c().wage * .6, tenure: 0, professionId: null, format: 'near', workplace: { country: s.country, city: w, area: 'center' }, contract45: { type: 'fixed', started: s.clock.ticks - 11, until: s.clock.ticks + 1, d305: s.clock.ticks + 1 /* 305: не продлевают */ } };
        s.workHours = 40;
        out.own = at27514(1, own27514);
        out.ownLine = at27514(1, lines27514).inc.find(l => l.id === 'own')?.v || 0;
        const f = forecast27514(3); out.note = f.map(x => x.notes.join('; '));
        const bud = monthlyBudget(); s.job.contract45.until = s.clock.ticks + 12; const bud2 = monthlyBudget(); s.job.contract45.until = s.clock.ticks + 1;
        out.budgetGap = bud2.income - bud.income; out.salary = s.job.salary / 12;
        const cash0 = s.cash; __months(1);
        out.job = s.job; out.ended = s.log.slice(0, 8).some(e => e.title === 'Срочный трудовой договор закончился');
        return out;
      });
      if (r.skip !== undefined) check(false, 'герой 18 лет живёт у родителей', r);
      else {
        check(Math.abs(r.screen - r.actual) < 1, 'money 1: «ещё N платят родители» на экране = сколько они заплатили за месяц', r);
        check(r.own === 0 && r.ownLine === 0, 'money 2: в месяц конца срочного договора экран не обещает зарплату', r);
        check(r.note.some(n => /конец срочного договора/.test(n)), 'money 2: в прогнозе — «конец срочного договора»', r.note);
        check(Math.abs(r.budgetGap - r.salary) < 1, 'money 2: monthlyBudget в месяц конца договора — без зарплаты', r);
        check(r.job === null && r.ended, 'money 2: месяц снимает работу (как и обещал экран)', r);
      }
      await ctx.close();
    }

    // ---------- Продолжение: работа без вакансии, темп и «удары судьбы», год режиссёра ----------
    {
      const { pg, ctx } = await page(browser, { seed: 27536 });
      const r = await pg.evaluate(() => {
        __grow(45);
        const P = person('Партнер', 44, 'm'); P.cohabit = true; P.married = true; P.city18 = residenceCity(); P.country = s.country; P.bond = 80; s.people.push(P); enrichPerson(P);
        const prof = professions16.find(q => !q.license && q.title); P.occupation = prof.title; P.professionalYears = 10;
        catalogState245().frequency = 'rare'; gate277().fate = 'low';
        s.dead = true; s.ending = 'Жизнь закончилась раньше, чем закончились все планы.';
        log('Последняя запись', s.ending, 'Конец', true);
        estateObserve58(); save(); if (typeof flushSave264 === 'function') flushSave264();
        const cand = continueCandidates274().find(x => x.id === P.id && !x.disabled);
        if (!cand) return { cand: continueCandidates274().map(x => x.label) };
        const real = startContinueJob274; startContinueJob274 = () => false;
        let ok; try { ok = continueAs274(P.id); } finally { startContinueJob274 = real; }
        const j = s.job;
        return { ok, name: s.name, job: j && { t: j.title, v: j.v27524, l: j.legacy27524, hire: j.hireFull27524 }, freq: s.catalog245?.frequency, fate: s.director277?.g?.fate, y: s.director277?.y ? { n: s.director277.y.n, start: s.director277.y.start, age: s.director277.y.age } : null, tick: s.clock.ticks };
      });
      check(r.ok, 'продолжение за супруга получилось', r);
      if (r.ok) {
        check(r.job && r.job.v === 1 && !r.job.l, 'saves 2: работа без вакансии при продолжении — новая (v27524), не «старая» после обновления страницы', r.job);
        check(r.freq === 'rare' && r.fate === 'low', 'saves 3: темп жизни и «удары судьбы» переходят в новую жизнь', r);
        check(!r.y || r.y.n <= 1, 'saves 3: год режиссёра заготовки start() не наследуется', r.y);
      }
      await ctx.close();
    }

    // ---------- Суррогатное материнство на телефоне: одна главная кнопка ----------
    {
      const { pg, ctx } = await page(browser, { seed: 27537, country: 'ru', gender: 'm' });
      const r = await pg.evaluate(() => {
        __grow(32);
        for (const p of s.people) if (p.role === 'Партнер') p.alive = false;
        surrogacyMenu27519();
        const main = [...document.querySelectorAll('#modal .main273 button')].filter(b => !b.hidden).map(b => b.textContent.replace(/\s+/g, ' ').trim());
        const set = [...document.querySelectorAll('#modal .setopts273 button')].map(b => b.textContent.replace(/\s+/g, ' ').trim());
        const kind = pair27519().kind;
        const why = common27519({ kind: 'm' }, 21);
        const age = s.age; s.age = 19; const why21 = common27519({ kind: 'm' }, 21); s.age = age;
        closeModal();
        return { kind, main, set, why21 };
      });
      check(r.kind === 'm', 'одинокий мужчина — путь «Суррогатное материнство»', r.kind);
      check(r.main.length === 1 && /^Начать программу · /.test(r.main[0]) && r.set.filter(l => /^Начать программу · /.test(l)).length >= 1, 'phone 3: одна главная «Начать программу · …», остальные — в «Что поменять»', r);
      check(r.why21 === 'С 21 года', 'phone 4: «С 21 года»', r.why21);
      await ctx.close();
    }

    // ---------- Тексты (точечные правки в старых файлах) ----------
    {
      const src = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
      check(!/named27521\(p\)\+' звал в поездку/.test(src('fixes27521.js')), 'phone 1: «звал/звала в поездку» — по роду (fixes27521.js)');
      check(!/живёте далеко, и захотел/.test(src('fixes27527.js')), 'phone 5: весточка — «живёте далеко друг от друга»');
      check(!/'romance54Candidates'/.test(src('fixes27527.js')), 'joints 7: мёртвое имя romance54Candidates убрано');
      check(!/около '\+pct\+' %/.test(src('fixes27522.js')), 'phone 8: «61%», не «около 61 %»');
      check(!/рассказывает про \$\{p\.age>=18\?p\.occupation/.test(src('clock.js')), 'phone (старое): «рассказывает о работе», не «про инженер-конструктор»');
      check(!/'сейчас не готов взять на себя/.test(src('housing42.js')) && !/'готов обсудить временное/.test(src('housing42.js')), 'phone (старое): housing42 — «готова/готов» по роду');
      check(!/'\. Это его собственное время/.test(src('autonomy55.js')), 'phone (старое): autonomy55 — «её/его собственное время»');
      check(!/обживания в '\+countries/.test(src('settling51.js')) && !/вернулись в '\+countries/.test(src('settling51.js')), 'phone (старое): settling51 — «в Германии», не «в Германия»');
      check(!/Выбрано '\+\(home/.test(src('relocation68.js')), 'phone (старое): «Выбрана недорогая комната»');
      check(/Партнерств:'Партнёрств'/.test(src('display269.js')), 'phone (старое): «Менеджер партнёрств» — ё на экране');
      check(/replace\(\/\[\.!\?…\]\+\$\/,''\)/.test(src('game.js')), 'phone (старое): в карточке умершего нет «..»');
      check(/if\(!s\.dead\)[^;]*log\('Итоги прожитого года'/.test(src('clock.js')), 'long 6: clock.js — итоги года не пишутся после смерти');
    }

    check(!errors.length, 'ошибок на странице нет', errors.slice(0, 5));
  } finally {
    await browser.close();
  }
  console.log(`\n${pass}/${pass + fail}` + (BASE ? ' (BASE=1: без fixes27530.js)' : ''));
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
