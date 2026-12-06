// Проверки сборки 275.70 «Пачка P1: люди и записи» (fixes27570.js).
//   node tools/verify27570_people.js          — с индексом цен 294
//   INF=off node tools/verify27570_people.js  — без индекса
//   BASE=1 — index.html без fixes27570.js: проверки сборки падают (замеры «было» печатаются).
// Игра раздаётся с диска, сервер не нужен.
//  0. Подключение: после troupe317.js, romance316.js и fixes27571.js, сразу перед forks306.js; офлайн-список, кэш, CHANGES, CLAUDE.md.
//  1. Общая память: своя жизнь человека (adultNote55, ageNote58, childNote55) в p.memories не пишется, общая запись —
//     пишется; два года жизни — ни одной чужой строки в памяти близких (замер); старое сохранение — служебные строки
//     убираются при открытии, настоящие остаются, deathNote умершего пересчитан.
//  2. Запланированные события каталога: в «Расписании» (taskList05) с «Отменить», в «Нагрузке» — «Отменить · …»;
//     отмена освобождает часы, близость −2, запись «Освободилось время».
//  3. Хозяин приглашения: 20 жизней по 30 приглашений — доля родителей (замер «было → стало»).
//  4. Бабушка и дедушка: в новой жизни — пара (союз family27); старое сохранение — один раз при открытии, только живые и
//     свободные, без новых записей.
//  5. Коллеги после 24-го: новый круг даёт людей; потолок — 24 живых не из архива и 8 новых за 12 месяцев.
//  6. (P2) «Родители готовы оплачивать университет» не пишется, если родителей нет в живых.
//  7. Продолжение 274: общая память людей с умершим героем не переходит к новому.
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const det = require('./det27567.js');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png' };
const BASE = process.env.BASE === '1';
const INDEX_RAW = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const INDEX = BASE ? INDEX_RAW.replace(/<script src="fixes27570\.js[^"]*"><\/script>/g, '') : INDEX_RAW;
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 700) : '')); };
const note = (label, v) => console.log('     ' + label + ': ' + (typeof v === 'string' ? v : JSON.stringify(v)));
const ev = async (pg, fn, arg) => { try { return await pg.evaluate(fn, arg); } catch (e) { return { error: String(e.message || e).slice(0, 400) }; } };
const ver = v => v.split('.').map(Number).reduce((a, x, i) => a + x / Math.pow(1000, i), 0);

async function page(browser, { seed = 27570, country = 'de', age = '18', gender = 'f' } = {}) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1 });
  await ctx.addInitScript(inf => { if (inf === 'off') window.__inf294Off = true; }, process.env.INF || '');
  await ctx.addInitScript(() => { let d = 1764000000000; Date.now = () => d++; });
  await ctx.route('**/*', r => {
    const u = new URL(r.request().url());
    if (u.hostname !== 'game.local') return r.abort();
    const rel = decodeURIComponent(u.pathname).replace(/^\/+/, '') || 'index.html';
    if (rel === 'index.html') return r.fulfill({ status: 200, body: INDEX, headers: { 'content-type': 'text/html' } });
    const f = path.join(ROOT, rel);
    if (!f.startsWith(ROOT) || !fs.existsSync(f)) return r.fulfill({ status: 404, body: '' });
    r.fulfill({ status: 200, body: rel === 'offline-game.js' ? '' : fs.readFileSync(f), headers: { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' } });
  });
  await det.install(ctx);
  const pg = await ctx.newPage(); const errors = [];
  pg.on('pageerror', e => errors.push(String(e.message)));
  await pg.goto('http://game.local/index.html');
  await pg.waitForFunction("typeof start==='function'&&document.querySelector('#country')");
  await det.beforeBirth(pg);
  await pg.evaluate(() => {
    window.__born = (seed, country, age, gender) => {
      try { localStorage.clear(); } catch (e) {}
      s = null; intro();
      const set = (id, v) => { const e = document.getElementById(id); if (e) e.value = v; };
      set('country', country); set('startAge', age); set('gender', gender); set('name', '');
      Math.random = seeded269(seed);
      { let d = 1764000000004; Date.now = () => d++; }
      start();
      try { if (typeof startupNotice180 === 'function' && startupNotice180()) finishStartup180(false); if (typeof tutorialActive180 === 'function' && tutorialActive180()) endTutorial180('skipped'); } catch (e) {}
      if ($('#modal').open) closeModal();
      s.pending = []; s.clock.running = false;
    };
    window.__close = () => { if ($('#modal').open) closeModal(); s.pending = []; };
    window.__grow = (to = 34) => { const d = to - s.age; s.age = to; s.birthYear = s.year - to; s.health = 90; s.clock.fatigue = 10; for (const p of s.people) p.age += d; ensureRelations(); };
    window.__person = (role, bond = 60, age = s.age, gender) => { const p = person(role, age, gender, s.country); p.city18 = residenceCity(); s.people.push(p); try { enrichPerson(p); } catch (e) {} p.role = role; p.bond = bond; p.age = age; p.alive = true; if (gender) p.gender = gender; if (p.inner) { p.inner.trust = 60; p.inner.strain = 5; } return p; };
    window.__room = () => { const g = s.director277?.g; if (g) { g.w = 9; g.mi = 0; g.imp = []; g.calm = -1; } if (s.director277) s.director277.y = null; };
    window.__month = (n = 1) => {
      for (let i = 0; i < n; i++) {
        if ($('#modal').open) closeModal(); s.clock.running = false; s.illness = null;
        if (s.clock.yearDue && typeof rollYear === 'function') { try { transact('year', rollYear); } catch (e) {} s.pending = []; if ($('#modal').open) closeModal(); }
        __room(); advanceMonth(); s.pending = []; if ($('#modal').open) closeModal();
      }
    };
    // Чужие строки в памяти: те, что повторяют свою историю человека.
    window.__foreign = () => {
      let n = 0; const ex = [];
      for (const p of s.people) {
        const own = new Set([...(p.agency55?.history || []), ...(p.aging58?.history || []), ...(p.child55?.history || [])].map(h => String(h?.text || '')));
        for (const q of s.moments59?.history || []) if (q.actor === p.id && q.kind === 'news') own.add(String(q.title || '').replace(p.name + ' · ', ''));
        for (const m of p.memories || []) if (own.has(String(m).replace(/^-?\d+: /, '')) && !/(^|[^А-Яа-яЁё])(вы|вас|вам|вами|ваш[а-яё]*|родител[а-яё]*)([^А-Яа-яЁё]|$)/i.test(m) /* строка о вас самих — общая */) { n++; if (ex.length < 4) ex.push(p.role + ': ' + m); }
      }
      return { n, ex };
    };
  });
  await pg.evaluate(([seed, country, age, gender]) => __born(seed, country, age, gender), [seed, country, age, gender]);
  await det.afterBirth(pg);
  return { pg, ctx, errors };
}

(async () => {
  const browser = await chromium.launch({ args: ['--disable-dev-shm-usage'] });
  try {
    // ---------- 0. Подключение ----------
    {
      const order = [...INDEX_RAW.matchAll(/<script src="([^"?]+)/g)].map(m => m[1]);
      const i = order.indexOf('fixes27570.js');
      check(i > order.indexOf('troupe317.js') && i > order.indexOf('romance316.js') && order.indexOf('troupe317.js') > 0 && order.slice(i + 1, order.indexOf('forks306.js')).every(f => /^(fixes27574|fixes2739|fixes27310|fixes2737|fixes27576|fixes27577|fixes27578|mortality2581|fixes2943)(-data)?\.js$/.test(f)) /* 275.74: между ними — только fixes27574*.js */, '0. fixes27570.js — после troupe317.js и romance316.js, перед forks306.js (между ними — только fixes27574*.js)', order.slice(-6));
      check(/fixes27570\.js\?v=275\.70/.test(INDEX_RAW), '0. index.html: ?v=275.70');
      const assets = fs.readFileSync(path.join(ROOT, 'offline-assets.json'), 'utf8'), list = JSON.parse(assets);
      check(list.includes('fixes27570.js') && !/\s/.test(assets), '0. offline-assets.json: файл есть, одна строка');
      const m = /'life-offline-([\d.]+)'/.exec(fs.readFileSync(path.join(ROOT, 'offline-worker.js'), 'utf8'));
      check(!!m && ver(m[1]) > ver('317'), '0. кэш life-offline новее 317', m && m[1]);
      check(!/\(\?<[!=]/.test(fs.readFileSync(path.join(ROOT, 'fixes27570.js'), 'utf8')), '0. без lookbehind');
      check(/^СБОРКА 275\.70/m.test(fs.readFileSync(path.join(ROOT, 'CHANGES-275.txt'), 'utf8')), '0. CHANGES-275.txt: раздел 275.70');
      check(/fixes27570/.test(fs.readFileSync(path.join(ROOT, 'CLAUDE.md'), 'utf8')), '0. CLAUDE.md: абзац о 275.70');
    }

    // ---------- 1. Общая память ----------
    {
      const { pg, ctx, errors } = await page(browser, { country: 'de', age: '18', gender: 'f' });
      const r = await ev(pg, () => {
        __grow(40); __close();
        const out = {};
        const F = __person('Друг', 70, 41, 'm');
        const M = s.people.find(p => p.role === 'Мать' && p.alive);
        const k0 = F.memories.length, m0 = M ? M.memories.length : 0;
        adultNote55(F, 'Переезд отложен: пока не хватает средств.');
        if (M) ageNote58(M, 'Регулярную помощь остановили.');
        out.npc = { f: F.memories.length - k0, m: M ? M.memories.length - m0 : 0, hist: F.agency55?.history?.length || 0 };
        remember(F, 'вы помогли с ремонтом');
        out.shared = F.memories.at(-1);
        // Строка, где есть вы, — общая и в заметке о его жизни.
        if (M) { const k = M.memories.length; ageNote58(M, 'Вы навещаете и помогаете по мелочи: 2 ч/нед.'); out.heroLine = M.memories.length - k; }
        // Свадьба друга без вас и смена фамилии — его жизнь.
        { const G = __person('Друг', 70, 41, 'f'), H = __person('Знакомый', 40, 42, 'm'), k = G.memories.length;
          marrySoc270(G, H, null, null); out.wed = G.memories.length - k;
          const q = { status: 'completed' }, G2 = __person('Друг', 70, 41, 'f'), H2 = __person('Знакомый', 40, 42, 'm'), k2 = G2.memories.length;
          marrySoc270(G2, H2, null, q); out.wedGuest = G2.memories.length - k2; }
        // Два года жизни: в памяти близких нет строк их собственной истории.
        for (const p of s.people) if (p.memories) p.memories = p.memories.filter(m => !/Переезд отложен|Регулярную помощь/.test(m));
        __month(24);
        out.after = __foreign();
        out.hist = s.people.reduce((n, p) => n + (p.agency55?.history?.length || 0) + (p.aging58?.history?.length || 0), 0);
        return out;
      });
      check(!r.error && r.npc && r.npc.f === 0 && r.npc.m === 0 && r.npc.hist > 0, '1. своя жизнь человека (adultNote55, ageNote58) — в его истории, не в общей памяти', r);
      check(/вы помогли с ремонтом$/.test(r.shared || ''), '1. общая запись (remember) пишется как раньше', r.shared);
      check(r.heroLine === 1, '1. строка о вас самих («Вы навещаете…») в общей памяти остаётся', r);
      check(r.wed === 0 && r.wedGuest === 1, '1. «Поженились: …» — в общей памяти, только если вы были на свадьбе', r);
      note('1. два года: чужих строк в памяти близких (было → стало)', r.after);
      check(r.after && r.after.n === 0 && r.hist > 0, '1. два года жизни: ни одной строки своей истории человека в общей памяти', r.after);
      // Старое сохранение: служебные строки убираются при открытии, настоящие остаются.
      const o = await ev(pg, () => {
        const F = __person('Друг', 70, 41, 'm'), D = __person('Друг', 60, 41, 'f');
        adultState55(F).history.push({ tick: s.clock.ticks, text: 'Переезд отложен: пока не хватает средств.' });
        F.memories = ['2030: вы помогли с ремонтом', '2032: Переезд отложен: пока не хватает средств.'];
        agingPerson58(D).history.push({ tick: s.clock.ticks, text: 'Регулярную помощь остановили.' });
        D.memories = ['2031: встреча: кафе у реки', '2033: Регулярную помощь остановили.'];
        D.alive = false; D.deathNote = 'Последняя общая запись: 2033: Регулярную помощь остановили.';
        // Мама: в памяти только её жизнь — после чистки «вы так и не записали…» не пишется.
        const Mo = __person('Мать', 70, 66, 'f'); agingPerson58(Mo).history.push({ tick: s.clock.ticks, text: 'Новый возрастной этап. Помощь зависит от самостоятельности и здоровья.' });
        Mo.memories = ['2034: Новый возрастной этап. Помощь зависит от самостоятельности и здоровья.']; Mo.alive = false; Mo.deathNote = 'Последняя общая запись: 2034: Новый возрастной этап. Помощь зависит от самостоятельности и здоровья.';
        const B = __person('Друг', 60, 41, 'f'); B.memories = ['2035: Поженились: Анна и Пётр', '2036: сменила фамилию после свадьбы: Шульц', '2037: встреча: парк'];
        const mid = Mo.id, bid = B.id;
        delete s.fix27570; const fid = F.id, did = D.id;
        save(); flushSave264(); loadCharacter(s.saveId); __close();
        const F2 = s.people.find(p => p.id === fid), D2 = s.people.find(p => p.id === did), M2 = s.people.find(p => p.id === mid), B2 = s.people.find(p => p.id === bid);
        return { f: F2?.memories, d: D2?.memories, note: D2?.deathNote, flag: s.fix27570, mom: M2 && { m: M2.memories, note: M2.deathNote ?? null }, b: B2?.memories };
      });
      check(!o.error && JSON.stringify(o.f) === JSON.stringify(['2030: вы помогли с ремонтом']) && JSON.stringify(o.d) === JSON.stringify(['2031: встреча: кафе у реки']), '1. старое сохранение: убраны только строки своей истории, общие остались', o);
      check(o.note === 'Последняя общая запись: 2031: встреча: кафе у реки.', '1. «Последняя общая запись» умершего пересчитана', o.note);
      check(o.mom && !o.mom.m.length && o.mom.note === null, '1. мама: без общих записей — не «вы так и не записали…» (карточка — «Остались воспоминания.»)', o.mom);
      check(JSON.stringify(o.b) === JSON.stringify(['2037: встреча: парк']), '1. старое сохранение: «Поженились» без вас и «сменила фамилию» — убраны', o.b);
      check(!errors.length, '1. без ошибок страницы', errors);
      await ctx.close();
    }

    // ---------- 2. Запланированные события каталога ----------
    {
      const { pg, ctx, errors } = await page(browser, { country: 'de', age: '18', gender: 'm' });
      const r = await ev(pg, () => {
        __grow(30); __close();
        const F = __person('Друг', 60, 31, 'm');
        const f = catalogState245(), q = { id: 'catalog245-t27570', event: 'E0091', status: 'scheduled', tick: s.clock.ticks, due: s.clock.ticks + 1, hours: 2, person: F.id, country: s.country, city: residenceCity() };
        f.events.push(q);
        const out = {};
        const h0 = totalHours();
        const html = taskList05();
        out.list = /Помощь с переездом/.test(html) && /cancelCatalog27570\(/.test(html);
        out.listText = html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').slice(0, 300);
        const L = week276(), line = L.lines.find(l => l.key === 'event:' + q.id);
        out.line = line && { label: line.label, lighten: line.lighten, hours: line.hours };
        const ops = lightenOptions276(L, () => {}, true);
        out.op = ops.map(o => o.label + ' [' + (o.hint || '') + ']').filter(x => /Отменить/.test(x));
        const b0 = F.bond, n0 = s.log.length;
        const opt = ops.find(o => /^Отменить · Помощь с переездом/.test(o.label));
        if (opt) opt.fn(); else if (typeof cancelCatalog27570 === 'function') cancelCatalog27570(q.id);
        out.status = q.status; out.freed = h0 - totalHours(); out.bond = F.bond - b0;
        out.rec = s.log.slice(0, 3).map(e => e.title + ': ' + e.text).find(t => /Освободилось время/.test(t)) || null;
        out.after = /Помощь с переездом/.test(taskList05());
        __month(2); out.resolved = q.status;
        // Совместный проект с другом (247): то же — имя и близость −2, имя в записи — именительным.
        const P = __person('Друг', 60, 31, 'f');
        const q2 = { id: 'catalog245-t27570b', event: 'E0098', status: 'scheduled', tick: s.clock.ticks, due: s.clock.ticks + 2, hours: 3, person: P.id, country: s.country, city: residenceCity() };
        catalogState245().events.push(q2);
        out.list2 = /Совместный проект · /.test(taskList05());
        const pb = P.bond; cancelCatalog27570(q2.id); out.bond2 = P.bond - pb;
        out.rec2 = s.log.slice(0, 3).map(e => e.text).find(t => /Совместный проект/.test(t)) || null; out.name2 = P.name;
        return out;
      });
      check(!r.error && r.list, '2. «Расписание»: помощь с переездом видна, есть «Отменить»', r.listText || r);
      check(r.line && /Помощь с переездом/.test(r.line.label) && r.line.lighten === 'Отменить', '2. «Нагрузка»: строка называет дело, подсказка «Отменить»', r.line);
      check((r.op || []).length === 1 && /освободит 2 ч/.test(r.op[0]) && /близость −2/.test(r.op[0]), '2. «Неделя не сходится»: вариант «Отменить · …» с часами и ценой', r.op);
      check(r.status === 'cancelled' && Math.abs(r.freed - 2) < 1e-9 && r.bond === -2 && !!r.rec && !r.after, '2. отмена: часы освобождены, близость −2, запись, из расписания ушло', r);
      check(r.resolved === 'cancelled', '2. отменённое не состоялось через месяц', r.resolved);
      check(r.list2 && r.bond2 === -2 && r.rec2 && r.rec2.includes(' ' + r.name2 + ' расстроилась.'), '2. совместный проект с другом: с именем, близость −2, имя в записи — именительным', r);
      check(!errors.length, '2. без ошибок страницы', errors);
      await ctx.close();
    }

    // ---------- 3. Хозяин приглашения: 20 жизней ----------
    {
      const { pg, ctx, errors } = await page(browser, { country: 'de', age: '18', gender: 'f' });
      const lives = [], cc = ['de', 'ru', 'us', 'fr', 'es'];
      for (let k = 0; k < 20; k++) {
        const r = await ev(pg, ([seed, country]) => {
          __born(seed, country, '18', seed % 2 ? 'f' : 'm'); __detAfter();
          __grow(32); __close();
          for (let i = 0; i < 3; i++) __person('Друг', 50 + i * 8, 30 + i, i % 2 ? 'f' : 'm');
          for (const p of s.people) if (['Мать', 'Отец'].includes(p.role) && p.alive) { p.bond = Math.max(p.bond || 0, 70); p.city18 = residenceCity(); p.country = s.country; }
          const z = events54(), roles = {}; let n = 0, par = 0, pool = 0, parPool = 0;
          for (let i = 0; i < 30; i++) {
            s.clock.ticks += 4; z.lastOffer = -100;
            for (const q of z.invitations) if (q.status === 'offered') q.status = 'expired';
            const P = occasionHosts54(); pool += P.length; parPool += P.filter(p => ['Мать', 'Отец'].includes(p.role)).length;
            const q = offerOccasion54();
            if (!q) continue;
            const h = s.people.find(p => p.id === q.host); n++;
            const role = h ? h.role : '?'; roles[role] = (roles[role] || 0) + 1;
            if (['Мать', 'Отец'].includes(role)) par++;
          }
          return { n, par, roles, pool: pool / 30, parPool: parPool / 30 };
        }, [1000 + k * 37, cc[k % cc.length]]);
        if (r.error) { check(false, '3. жизнь ' + k, r); break; }
        lives.push(r);
      }
      const n = lives.reduce((a, x) => a + x.n, 0), par = lives.reduce((a, x) => a + x.par, 0);
      const roles = {}; for (const x of lives) for (const [k, v] of Object.entries(x.roles)) roles[k] = (roles[k] || 0) + v;
      const poolShare = lives.reduce((a, x) => a + (x.pool ? x.parPool / x.pool : 0), 0) / Math.max(1, lives.length);
      note('3. 20 жизней: приглашений ' + n + ', от родителей ' + par + ' (' + Math.round(100 * par / Math.max(1, n)) + '%), родители в пуле — ' + Math.round(100 * poolShare) + '%', roles);
      check(n >= 200, '3. приглашения приходят (не меньше 200 на 20 жизней)', n);
      check(n > 0 && par / n < 0.45, '3. от родителей — меньше 45% приглашений (было — почти все)', Math.round(100 * par / Math.max(1, n)) + '%');
      check(Object.keys(roles).filter(r => r !== 'Мать' && r !== 'Отец').length >= 1 && (roles['Друг'] || 0) / Math.max(1, n) > 0.3, '3. друзья зовут чаще трети раз', roles);
      check(!errors.length, '3. без ошибок страницы', errors);
      await ctx.close();
    }

    // ---------- 4. Бабушка и дедушка ----------
    {
      const { pg, ctx, errors } = await page(browser, { country: 'ru', age: '0', gender: 'f' });
      const r = await ev(pg, () => {
        const out = {};
        const gp = s.people.filter(p => ['Бабушка', 'Дедушка'].includes(p.role));
        const pairs = [];
        for (const c of s.people) { const ids = c.bio27?.parents || []; const g = ids.map(id => s.people.find(p => p.id === id)).filter(p => p && ['Бабушка', 'Дедушка'].includes(p.role)); if (g.length === 2) pairs.push(g.map(p => p.id)); }
        out.gp = gp.length; out.pairs = pairs.length;
        const U = s.family27?.unions || [];
        out.paired = pairs.filter(([a, b]) => U.some(u => u.status === 'together' && [u.a, u.b].includes(a) && [u.a, u.b].includes(b))).length;
        out.ids = U.filter(u => u.grand27570).map(u => u.id + (u.w308 ? '+w308' : ''));
        // Через 10 лет у бабушек и дедушек нет «Партнёра близкого», пока пара жива.
        __month(36);
        out.stray = s.people.filter(p => ['Бабушка', 'Дедушка'].includes(p.role) && p.alive && p.agency55?.partner && s.people.find(q => q.id === p.agency55.partner)?.role === 'Партнёр близкого').length;
        return out;
      });
      note('4. новая жизнь: бабушек и дедушек, пар по линиям, в союзе', r);
      check(!r.error && r.pairs >= 1 && r.paired === r.pairs, '4. новая жизнь: бабушка и дедушка одной линии — пара (союз family27)', r);
      check(r.stray === 0, '4. три года: никого из пары не сводят с «Партнёром близкого»', r);
      check(r.ids && r.ids.length === r.pairs && r.ids.every(x => /^union27570-.+\+w308$/.test(x)), '4. id союза — без id16 (union27570-…), w308 — без «свадьбы» 308', r.ids);
      // Старое сохранение: пары нет — заводится при открытии, только у живых и свободных; без новых записей.
      const o = await ev(pg, () => {
        const U = s.family27.unions;
        for (let i = U.length - 1; i >= 0; i--) if (U[i].grand27570) { const a = s.people.find(p => p.id === U[i].a), b = s.people.find(p => p.id === U[i].b); if (a) a.npcMarried54 = false; if (b) b.npcMarried54 = false; U.splice(i, 1); }
        const pairs = [];
        for (const c of s.people) { const ids = c.bio27?.parents || []; const g = ids.map(id => s.people.find(p => p.id === id)).filter(p => p && ['Бабушка', 'Дедушка'].includes(p.role) && p.alive); if (g.length === 2 && g[0].gender !== g[1].gender) pairs.push(g); }
        let skip = null;
        if (pairs.length > 1) {
          // У второй пары у бабушки уже свой партнёр — её не трогаем.
          const g = pairs[1].find(p => p.gender === 'f'), P = __person('Партнёр близкого', 70, g.age, 'm');
          adultState55(g).partner = P.id; adultState55(P).partner = g.id; skip = g.id;
        }
        // Пары, которых сводить нельзя: в разных городах; уже расходились (союз врозь).
        const mk = (city) => { const a = __person('Бабушка', 70, 78, 'f'), b = __person('Дедушка', 70, 80, 'm'), c = __person('Тетя', 60, 50, 'f');
          a.agency55 = null; b.agency55 = null; c.bio27 = { parents: [a.id, b.id], children: [], history: [] }; if (city) b.city18 = city; return [a, b]; };
        const other = (cities[s.country] || []).find(x => x !== residenceCity());
        const far = mk(other), sep = mk(null);
        U.push({ id: 'u-sep-test', a: sep[0].id, b: sep[1].id, status: 'separated', since: 0 });
        const farCity = [far[0].city18, far[1].city18];
        delete s.fix27570; const logN = s.log.length, ids = pairs.map(g => g.map(p => p.id));
        const farIds = far.map(p => p.id), sepIds = sep.map(p => p.id), ser0 = s.path16?.serial;
        save(); flushSave264(); loadCharacter(s.saveId); __close();
        const U2 = s.family27.unions;
        const paired = ids.map(([a, b]) => U2.some(u => u.status === 'together' && [u.a, u.b].includes(a) && [u.a, u.b].includes(b)));
        const tog = ([a, b]) => U2.some(u => u.status === 'together' && [u.a, u.b].includes(a) && [u.a, u.b].includes(b));
        const farNow = farIds.map(id => s.people.find(p => p.id === id)?.city18);
        return { pairs: ids.length, paired, skip: !!skip, logNew: s.log.length - logN, flag: s.fix27570, far: tog(farIds), farCity: JSON.stringify(farNow) === JSON.stringify(farCity), sep: tog(sepIds),
          w308: U2.filter(u => u.grand27570).every(u => u.w308 === 1), serial: (s.path16?.serial ?? null) === (ser0 ?? null) };
      });
      check(!o.error && o.pairs >= 1 && o.paired[0] === true && (!o.skip || o.paired[1] === false), '4. старое сохранение: свободная пара — союз; бабушка со своим партнёром — без изменений', o);
      check(o.logNew === 0, '4. открытие не пишет записей', o);
      check(o.far === false && o.farCity && o.sep === false, '4. старое сохранение: в разных городах и уже расходившихся — не сводим, город не трогаем', o);
      check(o.w308 && o.serial, '4. союз без «свадьбы» 308, счётчик id16 не сдвинут', o);
      check(!errors.length, '4. без ошибок страницы', errors);
      await ctx.close();
    }

    // ---------- 5. Коллеги после 24-го ----------
    {
      const { pg, ctx, errors } = await page(browser, { country: 'de', age: '18', gender: 'm' });
      const r = await ev(pg, () => {
        __grow(45); __close();
        const x = circles48(); x.created = 30;
        const sc = { key: 'work:t27570', kind: 'work', title: 'Бюро «Тест»', country: s.country, city: residenceCity() };
        const n0 = s.people.length, made = [];
        for (let i = 0; i < 6; i++) { const p = circleMember48(sc); if (p && !made.includes(p.id)) made.push(p.id); }
        const out = { roster: circleRecord48(sc).roster.length, made: made.length, grew: s.people.length - n0, created: x.created };
        // Потолок: 8 новых за 12 месяцев.
        const many = []; for (let k = 0; k < 4; k++) { const sk = { ...sc, key: 'work:t27570b' + k, title: 'Цех ' + k }; for (let i = 0; i < 5; i++) circleMember48(sk); many.push(circleRecord48(sk).roster.length); }
        out.year = many; out.made12 = (x.made27570 || []).filter(t => s.clock.ticks - t < 12).length;
        // Через год — снова можно, но не больше 24 живых людей кругов не из архива.
        s.clock.ticks += 13;
        for (let k = 0; k < 10; k++) { const sk = { ...sc, key: 'work:t27570c' + k, title: 'Отдел ' + k }; for (let i = 0; i < 5; i++) circleMember48(sk); s.clock.ticks += 13; }
        out.active = s.people.filter(p => p.alive && p.contexts48 && !(typeof archived27527 === 'function' && archived27527(p))).length;
        return out;
      });
      note('5. после 24-го', r);
      check(!r.error && r.roster === 4 && r.made === 4 && r.grew === 4, '5. новая работа после 24-го: в круге четыре человека', r);
      check(r.year && r.made12 <= 8 && r.year.reduce((a, b) => a + b, 0) <= 4, '5. не больше 8 новых за 12 месяцев', r);
      check(r.active <= 24, '5. живых людей кругов не из архива — не больше 24', r.active);
      check(!errors.length, '5. без ошибок страницы', errors);
      await ctx.close();
    }

    // ---------- 6. (P2) Родители умерли до 18 ----------
    {
      const { pg, ctx, errors } = await page(browser, { country: 'de', age: '0', gender: 'f' });
      const r = await ev(pg, () => {
        __grow(17); __close(); s.background = 'high';
        for (const p of s.people) if (['Мать', 'Отец'].includes(p.role)) p.alive = false;
        const G = s.people.find(p => p.role === 'Бабушка' && p.alive);
        if (G) { G.privateCash = c().cost * 20; s.family17.care136 = { kind: 'relative', caregiverId: G.id, since: s.clock.ticks }; }
        const g = gift18_27567(), t = (typeof gift18Text27567 === 'function' && gift18Text27567(g)) || (s.background === 'high' ? 'Родители готовы оплачивать университет.' : '');
        return { t, who: s.gift18_27567?.who };
      });
      check(!r.error && !/Родители готовы/.test(r.t || ''), '6. родителей нет — нет «Родители готовы оплачивать университет»', r);
      check(!errors.length, '6. без ошибок страницы', errors);
      await ctx.close();
    }
    // ---------- 7. Продолжение 274: общая память была с умершим ----------
    {
      const { pg, ctx, errors } = await page(browser, { country: 'de', age: '18', gender: 'f' });
      const r = await ev(pg, () => {
        __grow(45); __close();
        const F = __person('Друг', 70, 44, 'm'); F.memories = ['2040: Свидание на прогулке', '2041: написал впервые за 3 года', '2042: Пересеклись по делам: кафе'];
        for (const p of s.people) if (p.alive && (p.memories || []).length === 0 && p !== F) p.memories = ['2039: встреча: парк'];
        s.dead = true; s.ending = 'Конец'; log('Последняя запись', s.ending, 'Конец', true);
        try { estateObserve58(); } catch (e) {}
        save(); flushSave264(); render();
        const list = continueCandidates274().filter(c => !c.disabled);
        const pick = list.find(c => c.id !== F.id) || list[0];
        if (!pick) return { none: true };
        const before = new Map(s.people.map(p => [p.id, new Set(p.memories || [])]));
        const ok = continueAs274(pick.id); __close();
        let kept = 0; const ex = [];
        for (const p of s.people) { const was = before.get(p.id); if (!was) continue; for (const m of p.memories || []) if (was.has(m)) { kept++; if (ex.length < 4) ex.push((p.role || '') + ': ' + m); } }
        return { ok, kept, ex, friend: s.people.find(p => p.id === F.id)?.memories };
      });
      check(!r.error && !r.none && r.ok !== false && r.kept === 0, '7. продолжение: у людей нет общей памяти с умершим героем', r);
      check(!errors.length, '7. без ошибок страницы', errors);
      await ctx.close();
    }
  } finally { await browser.close(); }
  console.log(`\n${pass} ok, ${fail} FAIL${BASE ? ' (BASE=1: без fixes27570.js)' : ''}`);
  process.exit(fail ? 1 : 0);
})();
