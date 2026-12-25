// Проверки сборки 516 «Конкретика: что именно случилось» (fixes516-data.js, fixes516.js).
//   node tools/verify516_texts.js           — с индексом цен 294
//   INF=off node tools/verify516_texts.js   — без индекса
//   BASE=1 — index.html без файлов 516: проверки нового поведения падают.
//   ONLY=0,1,… — разделы.
//  0. Подключение, кэш, build414, «Что нового», без Math.random и верхних let/var, прежние тексты есть, text_audit.
//  1. Настоящие пути игры: лагерь (окно звонка и «Забрать домой»), просьбы ребёнка, работа, «Вы решили сами», покупка
//     по расписанию, праздник у близкого, помёт, план с человеком, которого нет — в записи есть конкретика
//     (имя, сумма, место, месяц); заголовки записей и подписи кнопок прежние.
//  2. Без window.__fix516On — прежние тексты.
//  3. Без флага s побайтово как без файлов 516 (24 мес.); с флагом 36 мес. без NaN и ошибок.
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..');
const D = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const { chromium } = require('playwright');
const det = require('./det27567.js');
const V454 = require('./lib/ver454');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
const INDEX0 = D('index.html');
const INDEXB = INDEX0.replace(/<script src="fixes516(-data)?\.js[^"]*"><\/script>/g, '');
const BASE = process.env.BASE === '1';
const INDEX = BASE ? INDEXB : INDEX0;
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 1400) : '')); };
const ev = (pg, fn, arg) => pg.evaluate(fn, arg).catch(e => ({ error: String(e.message || e).slice(0, 900) }));
const ONLY = process.env.ONLY ? new Set(process.env.ONLY.split(',')) : null;
const want = n => !ONLY || ONLY.has(String(n));

async function page(browser, { country = 'ru', seed = 516, gender = 'f', on = true, base = false, age = '18' } = {}) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1 });
  await ctx.addInitScript(inf => { if (inf === 'off') window.__inf294Off = true; }, process.env.INF || '');
  await ctx.addInitScript(on => { if (on) window.__fix516On = 1; }, on);
  await ctx.route('**/*', r => {
    const u = new URL(r.request().url());
    if (u.hostname !== 'game.local') return r.abort();
    const rel = decodeURIComponent(u.pathname).replace(/^\/+/, '') || 'index.html';
    if (rel === 'index.html') return r.fulfill({ status: 200, body: base ? INDEXB : INDEX, headers: { 'content-type': 'text/html' } });
    const f = path.join(ROOT, rel);
    if (!f.startsWith(ROOT) || !fs.existsSync(f)) return r.fulfill({ status: 404, body: '' });
    r.fulfill({ status: 200, body: rel === 'offline-game.js' ? '' : fs.readFileSync(f), headers: { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' } });
  });
  await det.install(ctx, { seed });
  const pg = await ctx.newPage(); const errors = [];
  pg.on('pageerror', e => errors.push(String(e.message)));
  await pg.goto('http://game.local/index.html');
  await pg.waitForFunction("typeof start==='function'&&document.querySelector('#country')");
  await pg.evaluate(() => { try { localStorage.clear(); } catch (e) {} s = null; intro(); });
  await pg.evaluate(([country, gender, age]) => {
    const set = (id, v) => { const e = document.getElementById(id); if (e) e.value = v; };
    set('country', country); set('startAge', age); set('gender', gender); set('name', ''); set('familyOrigin17', 'local');
  }, [country, gender, age]);
  await det.beforeBirth(pg, { seed, at: det.T0 + (seed % 1000) * 86400000 });
  await pg.evaluate(() => {
    start();
    try { if (typeof startupNotice180 === 'function' && startupNotice180()) finishStartup180(false); if (typeof tutorialActive180 === 'function' && tutorialActive180()) endTutorial180('skipped'); } catch (e) {}
    if ($('#modal').open) closeModal();
  });
  await det.afterBirth(pg);
  await pg.evaluate(() => {
    s.pending = []; s.clock.running = false;
    window.save = function () { return true; }; if (typeof flushSave264 === 'function') window.flushSave264 = function () {};
    window.__close = () => { if ($('#modal').open) closeModal(); s.pending = []; };
    window.__room = () => { const g = s.director277?.g; if (g) { g.w = 9; g.mi = 0; g.imp = []; g.calm = -1; g.held = []; } if (s.director277) { s.director277.y = null; s.director277.sk = []; } };
    window.__month = () => { __close(); s.clock.running = false; __room(); advanceMonth(); if ($('#modal').open) closeModal(); s.pending = []; if (s.clock.yearDue && !s.dead) { try { transact('year', rollYear); } catch (e) { s.clock.yearDue = false; } if ($('#modal').open) closeModal(); s.pending = []; } };
    window.SNAP = () => JSON.stringify(s, (k, v) => k === 'choiceActive' || k === 'savedAt' ? undefined : (typeof v === 'number' && !Number.isFinite(v) ? 'N:' + v : v));
    window.__bad = () => { const bad = []; const seen = new WeakSet(); const walk = (o, p, d) => { if (!o || typeof o !== 'object' || seen.has(o) || d > 60) return; seen.add(o); for (const k of Object.keys(o)) { if (d === 0 && ['log', 'eventAudit05', 'taskArchive05'].includes(k)) continue; const v = o[k]; if (typeof v === 'number' && !Number.isFinite(v)) bad.push(p + '.' + k); else if (v && typeof v === 'object') walk(v, p + '.' + k, d + 1); } }; walk(s, 's', 0); return bad; };
    // Человек «как настоящий»: заводит игра (socialPerson115, enrichPerson), правим только нужные поля.
    window.__mk = (role, age, gender, extra) => { const p = socialPerson115(role, age, s.country, residenceCity(), 'family'); p.role = role; p.gender = gender; p.age = age; p.city18 = residenceCity(); s.people.push(p); enrichPerson(p); Object.assign(p, extra || {}); return p; };
    // Бросок 0 на время вызова (все шансы «выпали»): так видно, что условие сходится и окно встаёт в очередь.
    window.__zero = (names, fn) => { const keep = names.map(n => window[n]); names.forEach(n => { window[n] = () => 0; }); try { return fn(); } finally { names.forEach((n, i) => { window[n] = keep[i]; }); } };
  });
  return { pg, ctx, errors };
}


(async () => {
  if (want(0)) {
    const ORD = require('./order_check');
    const order = ORD.scripts(INDEX0), g = order.indexOf('fixes487.js'), d = order.indexOf('fixes516-data.js'), j = order.indexOf('fixes516.js'), f90 = order.indexOf('fixes27590-data.js');
    check(BASE || d > g && j === d + 1 && f90 > j && ORD.tail(order, j, f90), '0. fixes516-data.js и fixes516.js — после fixes487.js, перед fixes27590*.js', order.slice(g, j + 2));
    const raw = D('offline-assets.json'), off = JSON.parse(raw);
    check(off.includes('fixes516.js') && off.includes('fixes516-data.js') && !raw.endsWith('\n') && JSON.stringify(off) === JSON.stringify([...off].sort()), '0. offline-assets');
    check(V454.cache(D('offline-worker.js'), 317.363), '0. кэш не меньше 317.363');
    check(/build414=\{name:'(51[6-9]|5[2-9]\d)/.test(D('launch414-data.js')) && D('ui453-data.js').includes("['516',"), '0. build414 и «Что нового»');
    const code = D('fixes516.js') + D('fixes516-data.js');
    check(!/Math\.random/.test(code) && !/^(let|var) /m.test(code), '0. без Math.random и верхних let/var');
    const src = [['camps307-data.js', 'Вы приехали в лагерь «{X}» посреди смены'], ['children55.js', "': поговорили'"], ['career18.js', "log('Предложение отклонено','Условия работы не изменились.'"], ['career18.js', "log('Вы покинули компанию','История, дипломы и опыт сохранены.'"], ['events54.js', "'Провели время вместе.'"], ['clock.js', "log('План больше не выполним'"], ['documents45.js', "log('Договор продлён','Ещё 12 месяцев."], ['family54.js', "log('Няня на паузе'"], ['pet-family79.js', "log('Помёт больше не ожидается','Событие завершено.'"], ['camps307-data.js', 'Потерпи неделю, станет легче']];
    check(src.every(([f, t]) => D(f).includes(t)), '0. прежние тексты и точки есть в коде игры', src.filter(([f, t]) => !D(f).includes(t)));
    const ta = require('child_process').spawnSync('python3', [path.join(ROOT, 'tools/text_audit.py')], { cwd: ROOT, encoding: 'utf8' });
    check(ta.status === 0, '0. text_audit — выход 0', (ta.stdout || '').slice(-600) + (ta.stderr || ''));
  }
  const browser = await chromium.launch();
  try {
    if (want(1)) {
      const { pg, ctx, errors } = await page(browser, { age: '18', gender: 'f' });
      // Лагерь: окно звонка (подписи прежние, подсказки с числами) и «Забрать домой» — запись с суммой, лагерем и сроком.
      const camp = await ev(pg, () => {
        const p = __mk('Ребенок', 10, 'f', {}); p.name = 'Мира Котова'; p.gender = 'f'; p.parentId = 'player'; p.bio27 = { parents: ['player'], children: [] };
        const cp = { id: 'camp-t', child: p.id, kind: 'domestic', country: s.country, home: s.country, city: residenceCity(), fee: 34567, status: 'away', departure: s.clock.ticks, departed: s.clock.ticks, ends: s.clock.ticks + 1, paid: true,
          v307: { sid: 'x', kind: 'sport', fmt: 'stay', name: 'Сосны', place: residenceCity(), season: 'summer', forced: false, friend: null } };
        family54().camps.push(cp);
        const w = win307.call307({ campId: cp.id, personId: p.id });
        const labels = w.opts.map(o => o.label), hints = w.opts.map(o => o.hint);
        s.log = []; __room(); w.opts[0].fn();
        const e = s.log.find(x => /^Домой раньше · /.test(x.title));
        return { labels, hints, title: e?.title, text: e?.text, name: p.name, money: money(34567), v: e?.v516 };
      });
      check(camp.labels && camp.labels.join('|') === 'Забрать домой|Поговорить с вожатыми|Уговорить остаться', '1. лагерь: подписи кнопок прежние', camp);
      check(camp.hints && camp.hints[0].includes(camp.money) && /\d+\s*%/.test(camp.hints[1]) && /\d+\s*%/.test(camp.hints[2]), '1. лагерь: подсказки — сумма и шанс', camp.hints);
      check(camp.title.startsWith('Домой раньше · ') && camp.text && camp.text.includes(camp.title.split(' · ')[1]) && camp.text.includes('«Сосны»') && camp.text.includes(camp.money) && /не вернут/.test(camp.text) && /до [а-я]+ \d{4}/.test(camp.text) && camp.v === 'camp.early', '1. лагерь: забрали — имя, лагерь, сумма, «не вернут», до какого месяца', camp);
      // Просьбы ребёнка: «Имя: поговорили» — о чём просили и чем кончилось; подписи окна прежние, подсказки с доверием.
      const kid = await ev(pg, () => {
        const p = __mk('Ребенок', 12, 'm', {}); p.parentId = 'player'; p.bio27 = { parents: ['player'], children: [] };
        const z = childhood55(); const out = {};
        const club = Object.keys(clubsCatalog19).find(k => (clubsCatalog19[k].minAge ?? 18) <= 12 && (clubsCatalog19[k].maxAge ?? 120) >= 12) || Object.keys(clubsCatalog19)[0];
        const mk = (kind, extra) => { const q = Object.assign({ id: 'kq-' + kind + Math.random().toString(36).slice(2, 6), person: p.id, kind, status: 'offered', created: s.clock.ticks, expires: s.clock.ticks + 3, home: p.country, city: residenceCity(), roll: .99, title: p.name + ' · ' + childKindNames55[kind], text: 'x' }, extra); z.requests.push(q); return q; };
        const q1 = mk('pet', { petKind: 'dog' });
        childRequestMenu55(q1.id);
        out.labels = [...document.querySelectorAll('#modal button')].map(b => b.textContent.trim()).filter(t => /Разрешить|Обсудить|Отказать/.test(t));
        out.hint = document.querySelector('#modal')?.textContent || '';
        __close();
        s.log = []; __room(); respondChild55(q1.id, 'forbid'); out.forbid = s.log.find(x => x.title === p.name + ': поговорили')?.text;
        const q2 = mk('club', { type: club }); s.log = []; __room(); respondChild55(q2.id, 'discuss'); out.discuss = s.log.find(x => x.title === p.name + ': поговорили')?.text;
        out.club = clubsCatalog19[club].name; out.fee = money(c().cost * clubsCatalog19[club].fee); out.name = p.name;
        return out;
      });
      check(kid.labels && kid.labels.length === 3 && /Разрешить и организовать/.test(kid.labels[0]) && /Обсудить и отложить решение/.test(kid.labels[1]) && /Отказать/.test(kid.labels[2]), '1. просьба ребёнка: подписи окна прежние', kid.labels);
      check(/доверие \+4/.test(kid.hint) && /доверие −3/.test(kid.hint), '1. просьба ребёнка: в подсказках — что будет с доверием', (kid.hint || '').slice(0, 400));
      check(kid.forbid && kid.forbid.includes(kid.name) && /собаку/.test(kid.forbid) && /отказали/.test(kid.forbid) && /доверия к вам стало меньше/.test(kid.forbid), '1. отказ: о чём просил, что ответили, что изменилось', kid);
      check(kid.discuss && kid.discuss.includes('«' + kid.club + '»') && kid.discuss.includes(kid.fee) && /вернуться к этому позже/.test(kid.discuss), '1. «обсудить позже»: секция, взнос, что дальше', kid);
      // Работа: отказ от предложения, увольнение, прибавка, продление договора.
      const work = await ev(pg, () => {
        const out = {};
        s.job = { title: 'Повар', salary: 600000, professionId: 'chef', tenure: 2, workplace: { country: s.country, city: residenceCity() } };
        const co = company18(); out.co = co.name;
        const o = { id: 'of1', kind: 'salary', status: 'offered', title: 'Повар', oldTitle: 'Повар', salary: 690000, oldSalary: 600000, department: 'Кухня', expires: s.clock.ticks + 2 };
        co.offers.push(o);
        s.log = []; __room(); o.status = 'declined'; log('Предложение отклонено', 'Условия работы не изменились.', 'Карьера'); out.declined = s.log[0];
        s.contract45x = null; s.job.contract45 = { until: s.clock.ticks + 14, history: [] }; s.log = []; log('Договор продлён', 'Ещё 12 месяцев. Рабочее разрешение имеет прежний срок.', 'Работа'); out.contract = s.log[0];
        render(); s.log = []; const j = s.job; path16().experience.employment.push({ employerId: co.id, title: j.title, end: s.clock.ticks, companyHistory: co.history }); s.job = null; log('Вы покинули компанию', 'История, дипломы и опыт сохранены.', 'Карьера'); out.quit = s.log[0];
        out.m = [money(690000), money(600000), money(690000)];
        return out;
      });
      check(work.declined?.title === 'Предложение отклонено' && work.declined.text.includes(work.m[0]) && work.declined.text.includes(work.m[1]) && /^Вы отказались от прибавки: на месте «Повар» предлагали/.test(work.declined.text), '1. отказ от предложения руководителя: что предлагали и сколько', work.declined);
      check(work.contract?.title === 'Договор продлён' && /до конца [а-я]+ \d{4}/.test(work.contract.text), '1. договор продлён — до какого месяца', work.contract);
      check(work.quit?.title === 'Вы покинули компанию' && work.quit.text.includes('«Повар»') && work.quit.text.includes(work.co) && /проработав там/.test(work.quit.text), '1. увольнение — должность, где, сколько проработали', work.quit);
      // Подростковые пробы 289: «как в прошлый раз» — когда и что было; подсказки — чем грозит и когда привычка.
      const teen = await ev(pg, () => {
        const f = __mk('Друг', 15, 'f', {}); f.name = 'Цзяньцзюнь Ли';
        const st = child289(); st.tries.drink = { n: 1, first: s.clock.ticks - 3, last: s.clock.ticks - 3, out: 'try-13' };
        const h = habits78().drink; h.strength = 1; h.used = s.clock.ticks - 3;
        const age = s.age; s.age = 16;
        const w = win289.try289({ type: 'try289', scene: 'try-06', kind: 'drink', t: s.clock.ticks, personId: f.id });
        const w1 = win289.try289({ type: 'try289', scene: 'try-01', kind: 'smoke', t: s.clock.ticks, personId: f.id });
        s.age = age;
        return { text: w?.text, labels: w?.opts.map(o => o.label), hints: w?.opts.map(o => o.hint), h1: w1?.opts?.[0]?.hint, when: dIn367(s.clock.ticks - 3) };
      });
      check(teen.text && teen.text.includes(teen.when) && /тошнило в чужой ванной/.test(teen.text) && /Это была ваша первая проба\./.test(teen.text), '1. «Ты в субботу идёшь?»: когда и что было в прошлый раз', teen);
      check(teen.labels && teen.labels.join('|') === 'Пойти и как все|Пойти, но без выпивки|Остаться дома', '1. «Ты в субботу идёшь?»: подписи кнопок прежние', teen.labels);
      check(teen.hints && /второй раз выпить уже проще/.test(teen.hints[0]) && /привычкой/.test(teen.hints[0]) && /\d+\s*%/.test(teen.hints[0]) && /пробы не будет/.test(teen.hints[1]), '1. «Пойти и как все»: чем грозит и когда привычка', teen.hints);
      check(teen.h1 && /родители узнают — около \d+\s*%/.test(teen.h1), '1. «За гаражами»: «родители могут узнать» — с числом', teen.h1);
      // «Имя больше нет» в записях других сборок: имя в именительном — фраза перестраивается.
      const gone = await ev(pg, () => {
        const a = __mk('Друг', 50, 'f', {}); a.alive = false; const b = __mk('Друг', 50, 'm', {}); b.alive = false;
        const out = [];
        const go = (title, text) => { s.log = []; __room(); window.__bypass277 = true; log(title, text, 'Тест'); window.__bypass277 = false; out.push(s.log[0]?.text); };
        go('Долг списан · ' + a.name, a.name + ' больше нет. Остаток 100 ₽ уже не вернётся.');
        go('Свадьба не состоялась · ' + b.name, 'Свадьба, за которую вы заплатили, так и не случилась: ' + b.name + ' больше нет. Деньги не вернуть.');
        go('Переводы прекратились · Ола Нгози', 'Ола Нгози больше нет. Последний перевод так и лежит на её счёте.');
        go('Не стало питомца', a.name + ': Рекс больше нет. Долгая жизнь и спокойный конец.');
        go('Усталость', 'Сил больше нет. Нужен отдых.');
        return { out, a: a.name, b: b.name };
      });
      check(gone.out && gone.out[0] === gone.a + ' умерла. Остаток 100 ₽ уже не вернётся.' && gone.out[1].includes(': ' + gone.b + ' умер. ') && gone.out[2].startsWith('Ола Нгози: этого человека больше нет.') && gone.out[3].startsWith(gone.a + ': питомца по кличке Рекс больше нет.') && gone.out[4] === 'Сил больше нет. Нужен отдых.', '1. «Имя больше нет» — «Имя умерла», кличка — «питомца по кличке…», чужое не трогается', gone);
      // Решение героя 382 по офферу — место, работодатель, зарплата.
      const self = await ev(pg, () => {
        const K = char382Kinds.jobOffer, it = { ref: { kind: 'job', id: 'a1' }, title: 'Предложение · Бариста', q: { id: 'a1', vacancy: { title: 'Бариста', employer: 'Кофейня «Зерно»', salary: 480000 } } };
        s.log = []; __room(); record382(K, it, { p: { label: 'Отказаться', grp: 'no', why: 'no' } });
        const e = s.log.find(x => /^Вы решили сами/.test(x.title)); return { e, m: money(480000) };
      });
      check(self.e && self.e.text.includes('Кофейня «Зерно»') && self.e.text.includes(self.m) && /^Вы решили сами · /.test(self.e.title), '1. «Вы решили сами» по офферу: работодатель и зарплата', self);
      // Приглашение переехать по расписанию, которое не ушло: кому.
      const inv = await ev(pg, () => { const p = __mk('Друг', 40, 'f', {}); p.country = s.country; s.log = []; __room(); executeCommand05({ country: s.country, action: 'inviteMove', payload: { id: p.id, country: s.country }, label: 'x' }); return { e: s.log.find(x => x.title === 'Приглашение не отправлено'), name: p.name }; });
      check(inv.e && inv.e.text.includes(inv.name), '1. приглашение не отправлено — кому', inv);
      // Праздник у близкого: кто позвал, что делали, кто платил.
      const occ = await ev(pg, () => {
        const h = __mk('Друг', 35, 'f', {}); h.bond = 70;
        const q = { id: 'occ-t', host: h.id, kind: 'birthday', status: 'active', country: s.country, city: residenceCity(), fee: 1500, paid: false, paid54: true, title: 'День рождения · ' + h.name };
        events54().invitations.push(q);
        const t = task16('occasion54', q.title, 1, { occasion54: q.id }, 0); t.state = 'active'; t.progress = 1;
        s.log = []; __room(); finishTask(t);
        return { e: s.log.find(x => x.title === q.title), name: h.name, m: money(1500) };
      });
      check(occ.e && occ.e.text.includes(occ.name) && /день рождения/.test(occ.e.text) && occ.e.text.includes(occ.m), '1. праздник: что делали, кто хозяин, сколько потратили', occ);
      // Помёт, которого не будет: чей.
      const lit = await ev(pg, () => {
        const pet = { id: 'pt-1', name: 'Буся', kind: 'cat', alive: false, sex38: 'f' }; s.pets.push(pet);
        const z = petFamily79(); z.litters = [{ id: 'l1', mother: 'pt-1', status: 'expecting', due: s.clock.ticks, young: [] }]; z.find = null;
        s.log = []; __room(); petFamilyMonth79(); return s.log.find(x => x.title === 'Помёт больше не ожидается');
      });
      check(lit && /^Буся больше не с вами/.test(lit.text), '1. помёт не ожидается — чей', lit);
      // Занятие с человеком, которого нет: что и с кем.
      const plan = await ev(pg, () => { const p = __mk('Друг', 40, 'm', {}); p.alive = false; const t = task16('visit', 'Визит · ' + p.name, 1, { targetId: p.id }, 1); t.state = 'active'; t.progress = 1; s.log = []; __room(); finishTask(t); return { e: s.log.find(x => x.title === 'План больше не выполним'), name: p.name }; });
      check(plan.e && plan.e.text.includes(plan.name) && plan.e.text.includes('«Визит · '), '1. план не выполним — какой и с кем', plan);
      check(!errors.length, '1. без ошибок', errors);
      await ctx.close();
    }
    if (want(2)) {
      // Без флага — прежние тексты и подсказки.
      const { pg, ctx, errors } = await page(browser, { on: false, age: '18' });
      const r = await ev(pg, () => {
        const p = __mk('Ребенок', 12, 'm', {}); p.parentId = 'player'; p.bio27 = { parents: ['player'], children: [] };
        const q = { id: 'kq-off', person: p.id, kind: 'pet', petKind: 'dog', status: 'offered', created: s.clock.ticks, expires: s.clock.ticks + 3, home: p.country, city: residenceCity(), roll: .99, title: p.name + ' · x', text: 'x' };
        childhood55().requests.push(q); s.log = []; __room(); respondChild55(q.id, 'discuss');
        return s.log.find(x => /поговорили$/.test(x.title))?.text;
      });
      check(typeof r === 'string' && !/собаку/.test(r), '2. без флага текст записи прежний', r);
      check(!errors.length, '2. без ошибок', errors);
      await ctx.close();
    }
    if (want(3)) {
      const run = async base => {
        const { pg, ctx, errors } = await page(browser, { on: false, base, seed: 31, country: 'jp' });
        const r = await ev(pg, () => { for (let i = 0; i < 24; i++) __month(); return { s: SNAP(), bad: __bad() }; });
        await ctx.close(); return { ...r, errors };
      };
      const a = await run(false), b = await run(true);
      check(a.s && a.s === b.s && !a.errors.length, '3. без флага s побайтово как без файлов (24 мес.)', a.error || b.error || a.errors);
      const { pg, ctx, errors } = await page(browser, { seed: 31, country: 'jp' });
      const r = await ev(pg, () => { for (let i = 0; i < 36; i++) __month(); return { bad: __bad() }; });
      check(r.bad && !r.bad.length && !errors.length, '3. с флагом 36 мес. без NaN и ошибок', r.error || r.bad || errors);
      await ctx.close();
    }
  } finally { await browser.close(); }
  console.log(`\n${pass} ok, ${fail} fail`);
  process.exit(fail ? 1 : 0);
})();
