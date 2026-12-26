// Проверки сборки 275.47 «Партнёр: ещё один ребёнок и причина расставания» (fixes27547.js, fixes27547-data.js,
// точечная правка social68.js).
//   node tools/verify27547_partner.js   — без сервера, игра раздаётся с диска
//   BASE=1 — index.html без fixes27547*.js: партнёр предлагает ребёнка и после четырёх, развод — без причины и при
//   беременности; проверки того, что делает fixes27547.js, падают (правка social68.js без файла читает прежние 60).
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png' };
const BASE = process.env.BASE === '1';
const INDEX_RAW = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const INDEX = BASE ? INDEX_RAW.replace(/<script src="fixes27547(-data)?\.js[^"]*"><\/script>/g, '') : INDEX_RAW;
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 500) : '')); };
const ev = async (pg, fn, arg) => { try { return await pg.evaluate(fn, arg); } catch (e) { return { error: String(e.message || e).slice(0, 400) }; } };
const ver = v => v.split('.').map(Number).reduce((a, x, i) => a + x / Math.pow(1000, i), 0);

async function page(browser, { seed = 27547, country = 'de', age = '18', gender = 'f', viewport = { width: 390, height: 844 } } = {}) {
  const ctx = await browser.newContext({ viewport, deviceScaleFactor: 1 });
  await ctx.addInitScript(inf => { if (inf === 'off') window.__inf294Off = true; }, process.env.INF || ''); /* 294: INF=off — без индекса цен и вклада */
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
  const pg = await ctx.newPage(); const errors = [];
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
    window.__close = () => { if ($('#modal').open) closeModal(); s.pending = []; };
    window.__calm = () => { const r0 = seeded269(seed + 9); Math.random = () => .5 + .49 * r0(); };
    window.__grow = (to = 34) => { const d = to - s.age; s.age = to; s.birthYear = s.year - to; s.health = 90; s.clock.fatigue = 10; for (const p of s.people) p.age += d; ensureRelations(); };
    window.__person = (role, bond = 60, age = s.age, gender) => { const p = person(role, age, gender, s.country); p.city18 = residenceCity(); s.people.push(p); try { enrichPerson(p); } catch (e) {} p.role = role; p.bond = bond; p.age = age; p.alive = true; if (gender) p.gender = gender; if (p.inner) { p.inner.trust = 60; p.inner.strain = 5; } return p; };
    // Общий ребёнок пары: возраст в годах (или месяцах — months).
    window.__kid = (P, age, months) => {
      const k = person('Ребенок', age, 'f'); k.parentId = P.id; k.birth49 = { method: 'birth', parents: ['player', P.id] };
      k.city18 = residenceCity(); k.country = s.country; k.alive = true; s.people.push(k); try { enrichPerson(k); } catch (e) {}
      k.role = 'Ребенок'; k.age = age; k.birthYear = s.year - age;
      k.bio27 = k.bio27 || {}; k.bio27.parents = ['player', P.id]; k.bio27.born = s.clock.ticks - (months ?? age * 12);
      return k;
    };
    window.__room = () => { const g = s.director277?.g; if (g) { g.w = 9; g.mi = 0; g.imp = []; g.calm = -1; } };
    window.__draws = fn => { const R = Math.random; let n = 0; Math.random = () => { n++; return R(); }; try { fn(); } finally { Math.random = R; } return n; };
  }, [seed, country, age, gender]);
  return { pg, ctx, errors };
}

(async () => {
  const browser = await chromium.launch({ args: ['--disable-dev-shm-usage'] });
  try {
    // ---------- 0. Подключение ----------
    {
      const order = [...INDEX_RAW.matchAll(/<script src="([^"?]+)/g)].map(m => m[1]);
      const i = order.indexOf('fixes27547.js'), d = order.indexOf('fixes27547-data.js');
      check(i > d && d > order.indexOf('fixes27546.js') && d > order.indexOf('prefs2772.js') && d > order.indexOf('fixes27544.js') && i < order.indexOf('bootstrap61.js'), '0. fixes27547-data.js и fixes27547.js — после fixes27546/27544 и prefs2772, до bootstrap61.js', order.slice(-6));
      check(/fixes27547\.js\?v=275\.47/.test(INDEX_RAW) && /fixes27547-data\.js\?v=275\.47/.test(INDEX_RAW) && /social68\.js\?v=275\.(4[7-9]|[5-9]\d)/.test(INDEX_RAW) /* 275.80: social68 правится и позже */, '0. index.html: ?v=275.47 у fixes27547, data и social68');
      const assets = fs.readFileSync(path.join(ROOT, 'offline-assets.json'), 'utf8'), list = JSON.parse(assets);
      check(list.includes('fixes27547.js') && list.includes('fixes27547-data.js') && !/\s/.test(assets) && JSON.stringify(list) === JSON.stringify([...list].sort()), '0. offline-assets.json: оба файла, одна строка, по алфавиту, без \\n');
      const m = /'life-offline-(3\d\d|[\d.]+)'/.exec(fs.readFileSync(path.join(ROOT, 'offline-worker.js'), 'utf8'));
      check(!!m && ver(m[1]) >= ver('275.47'), '0. кэш life-offline не ниже 275.47', m && m[1]);
      for (const f of ['fixes27547.js', 'fixes27547-data.js']) check(!/\(\?<[!=]/.test(fs.readFileSync(path.join(ROOT, f), 'utf8')), '0. без lookbehind: ' + f);
      check(/275\.47/.test(fs.readFileSync(path.join(ROOT, 'docs/CLAUDE-full.md'), 'utf8')) && /fixes27547/.test(fs.readFileSync(path.join(ROOT, 'docs/CLAUDE-full.md'), 'utf8')), '0. CLAUDE.md: абзац о 275.47');
      check(/^СБОРКА 275\.47/m.test(fs.readFileSync(path.join(ROOT, 'CHANGES-275.txt'), 'utf8')), '0. CHANGES-275.txt: раздел 275.47');
      check(/divorceAt27547/.test(fs.readFileSync(path.join(ROOT, 'social68.js'), 'utf8')), '0. social68.js: порог развода через divorceAt27547');
      check(/fixes27547-data\.js/.test(fs.readFileSync(path.join(ROOT, 'tools/text_audit.py'), 'utf8')), '0. text_audit.py: fixes27547-data.js в LIVE_DATA');
    }

    const { pg, ctx, errors } = await page(browser, { country: 'de', age: '34', gender: 'f', viewport: { width: 1280, height: 900 } });
    // ---------- 1. Ещё один ребёнок ----------
    const r1 = await ev(pg, () => {
      __grow(34); __close(); __calm();
      if (!s.traits2772) s.traits2772 = {}; s.traits2772.on = true;
      const P = __person('Партнер', 75, 36, 'm'); P.cohabit = true; P.married = true; P.partnerSince = s.year - 8; P.childrenWish = 'yes'; P.sceneFlags = P.sceneFlags || {};
      P.inner.trust = 70; P.inner.strain = 10;
      try { activateHome(); moveHome('rent', residenceCity(), 'center'); } catch (e) {} __close();
      window.__P = P;
      for (const a of [2, 4, 6, 8]) __kid(P, a);
      const out = { kids: typeof kidsOf27547 === 'function' ? kidsOf27547(P).length : null };
      prefsOwn2772(P).kids = 2;
      out.why2 = initiativeWhy68(P, 'children');
      __room(); out.offer2 = !!offerInitiative68(P, 'children');
      P.sceneFlags.childTalk = true; s.pending = [];
      queueOnce({ type: 'npcChildren', id: P.id });
      out.npc2 = s.pending.some(q => q.type === 'npcChildren'); out.talk2 = P.sceneFlags.childTalk;
      // Хочет десять — предлагает, но не чаще раза в 36 месяцев, с «ещё одном».
      prefsOwn2772(P).kids = 10;
      out.why10 = initiativeWhy68(P, 'children');
      const z = initiatives68(); z.cooldowns = {}; z.offers = [];
      __room(); const q = offerInitiative68(P, 'children');
      out.offer10 = !!q; out.more = q?.more27547;
      out.item = (decisionItems24().find(it => it.ref?.kind === 'initiative68' && it.ref.id === q?.id) || {}).title;
      if (q) { initiativeMenu68(q.id); out.menuTitle = $('#modal h2,#modal h3')?.textContent || ''; out.menu = $('#modal').textContent; closeModal(); respondInitiative68(q.id, false); }
      const months = [];
      const t0 = s.clock.ticks;
      for (let k = 1; k <= 40; k++) {
        s.clock.ticks = t0 + k; __room();
        for (const x of z.offers) if (x.status === 'offered') x.status = 'declined';
        const qq = offerInitiative68(P, 'children');
        if (qq) months.push(k);
      }
      s.clock.ticks = t0;
      out.months = months;
      // npcChildren при общих детях — тем же текстом «ещё одном».
      for (const x of z.offers) if (x.status === 'offered') x.status = 'declined';
      P.sceneFlags.childTalk = true; s.pending = []; s.eventLedger05 = {};
      queueOnce({ type: 'npcChildren', id: P.id });
      out.npc10 = s.pending.some(q => q.type === 'npcChildren');
      if (out.npc10) { resolvePending(); out.npcText = $('#modal').open ? $('#modal').textContent : ''; __close(); }
      // Младшему меньше года — нет.
      const baby = __kid(P, 0, 5);
      out.whyBaby = initiativeWhy68(P, 'children');
      baby.alive = false; s.people = s.people.filter(x => x !== baby);
      // Беременность — нет.
      s.familyLife.birth = { parentId: P.id, method: 'birth', due: s.clock.ticks + 5 };
      out.whyPreg = initiativeWhy68(P, 'children');
      s.familyLife.birth = null;
      // «Только подписи»: число — по childrenWish ('yes' → предел страны, 'no' → нет).
      s.traits2772.on = false;
      P.childrenWish = 'yes'; out.limit = limit27547(P); out.whyOffYes = initiativeWhy68(P, 'children');
      P.childrenWish = 6; out.whyOffNum = initiativeWhy68(P, 'children');
      P.childrenWish = 'yes'; s.traits2772.on = true;
      return out;
    });
    check(r1.kids === 4, '1. четыре общих ребёнка', r1);
    check(!!r1.why2 && r1.offer2 === false, '1. 4 общих детей, партнёр хочет 2: предложения нет', [r1.why2, r1.offer2]);
    check(r1.npc2 === false && r1.talk2 === false, '1. 4 общих детей, хочет 2: годового разговора npcChildren нет (childTalk снят — вернётся, когда будет повод)', [r1.npc2, r1.talk2]);
    check(r1.why10 === '' && r1.offer10 === true && r1.more === 1, '1. хочет 10: предложение есть', r1);
    check(/ещё одном ребёнке/.test(r1.item || '') && /ещё одном ребёнке/.test(r1.menu || ''), '1. подпись пункта и окно — «предлагает подумать о ещё одном ребёнке»', [r1.item, r1.menu]);
    check(Array.isArray(r1.months) && r1.months.length >= 1 && r1.months[0] >= 36 && r1.months.every((m, i, a) => i === 0 || m - a[i - 1] >= 36), '1. хочет 10: следующее предложение не раньше чем через 36 месяцев', r1.months);
    check(r1.npc10 === true && /ещё одном ребёнке/.test(r1.npcText || ''), '1. npcChildren при общих детях — «предлагает подумать о ещё одном ребёнке»', [r1.npc10, r1.npcText]);
    check(!!r1.whyBaby, '1. младшему общему ребёнку нет года — предложения нет', r1.whyBaby);
    check(!!r1.whyPreg, '1. беременность — предложения ребёнка нет', r1.whyPreg);
    check(r1.limit >= 2 && !!r1.whyOffYes === (r1.limit <= 4) && r1.whyOffNum === '', '1. «Только подписи»: «yes» — предел страны, число — оно само', [r1.limit, r1.whyOffYes, r1.whyOffNum]);

    // ---------- 2. Беременность и первый год: развода нет, кроме измены и напряжения от 85 ----------
    const r2 = await ev(pg, () => {
      __close(); const P = __P; const out = {};
      const z = initiatives68(); z.offers = []; z.cooldowns = {};
      P.why27547 = []; P.inner.strain = 78; P.inner.trust = 40;
      s.familyLife.birth = { parentId: P.id, method: 'birth', due: s.clock.ticks + 5 };
      out.preg = initiativeWhy68(P, 'divorce'); out.pregKids = initiativeWhy68(P, 'children');
      P.inner.strain = 88; out.preg88 = initiativeWhy68(P, 'divorce');
      P.inner.strain = 78;
      // Измена: связь на стороне раскрылась (relationships.js) — напряжение +30 с причиной «измена».
      const f = s.familyLife; f.sideDiscoveries63 = [{ partnerId: P.id, otherId: 'x27547', due: s.clock.ticks }];
      // 275.85: раскрытие — reveal85 (fixes27585.js), прежний «через 3 месяца» выключен; признание — без ухода сразу.
      if (typeof reveal85 === 'function') { const X = person('Знакомый', 30, P.gender === 'f' ? 'm' : 'f', s.country); s.people.push(X); st85().fl.push({ id: X.id, t: s.clock.ticks, k: 'ons', pid: P.id, n: 1 }); reveal85(P, 'confess'); s.pending = s.pending.filter(q => q.type !== 'reveal27585'); }
      else resolveAffairConsequences63(f);
      out.affairSum = (sums27547(P).affair || 0);
      out.main = mainWhy27547(P);
      out.pregAffair = initiativeWhy68(P, 'divorce');
      __room(); const q = offerInitiative68(P, 'divorce');
      out.q = !!q; out.qWhy = q?.why27547; out.qPause = q?.pause27547;
      if (q) { initiativeMenu68(q.id); out.menu = $('#modal').textContent; closeModal(); q.status = 'declined'; }
      s.familyLife.birth = null;
      // Первый год после рождения: малышу 4 месяца.
      P.why27547 = []; P.inner.strain = 78;
      const baby = __kid(P, 0, 4); out.infant = initiativeWhy68(P, 'divorce');
      P.inner.strain = 90; out.infant90 = initiativeWhy68(P, 'divorce');
      z.cooldowns = {}; __room(); const q2 = offerInitiative68(P, 'divorce');
      if (q2) { initiativeMenu68(q2.id); out.menu2 = $('#modal').textContent; closeModal(); q2.status = 'declined'; }
      baby.bio27.born = s.clock.ticks - 13; baby.age = 1; P.inner.strain = 78; out.after = initiativeWhy68(P, 'divorce');
      out.texts = partnerPause27547;
      return out;
    });
    check(!!r2.preg && !!r2.pregKids, '2. беременность общим ребёнком: ни развода (напряжение 78), ни ещё ребёнка', [r2.preg, r2.pregKids]);
    check(r2.preg88 === '', '2. беременность, напряжение 88 — развод возможен', r2.preg88);
    check(r2.affairSum >= 10 /* 275.85: удар раскрытия по обстоятельствам, признание ×0,6 */ && r2.main === 'affair' && r2.pregAffair === '', '2. беременность, измена за год — развод возможен; главная причина — измена', [r2.affairSum, r2.main, r2.pregAffair]);
    check(r2.q && r2.qWhy === 'affair' && r2.qPause === 'expecting' && /Вы ждёте ребёнка — и всё-таки/.test(r2.menu || '') && /связь|верю/.test(r2.menu || ''), '2. окно: реплика об измене и «Вы ждёте ребёнка — и всё-таки …»', [r2.qWhy, r2.qPause, r2.menu]);
    check(!!r2.infant && r2.infant90 === '' && /Малышу ещё нет года/.test(r2.menu2 || ''), '2. малышу нет года: развода нет при 78, при 90 — есть, и в окне это сказано', [r2.infant, r2.infant90, r2.menu2]);
    check(r2.after === '', '2. малышу больше года — правило снято (порог дальше — по детям)', r2.after);

    // ---------- 3. Причина в окне — главный источник ----------
    const r3 = await ev(pg, () => {
      __close(); const P = __P; const out = {};
      const z = initiatives68(); z.offers = []; z.cooldowns = {};
      for (const k of s.people.filter(x => x.role === 'Ребенок' && x.alive && (x.age || 0) < 1)) { k.age = 2; k.bio27.born = s.clock.ticks - 24; }
      P.why27547 = []; P.inner.trust = 80; P.inner.strain = 20;
      // Деньги: три отсрочки долга партнёру (individual.js extendDebt) — +3 каждый.
      s.debts = s.debts || [];
      for (let i = 0; i < 3; i++) { const d = { id: 'd27547_' + i, type: 'friend', personId: P.id, balance: 500, due: s.clock.ticks + 1, started: s.clock.ticks }; s.debts.push(d); extendDebt(d.id); }
      // Дети: ссора в окне «Поговорить о детях» (ответ в окне — причина по q.type).
      s.pending = [{ type: 'kidsTalk2772', personId: P.id }];
      show('Тест', 'Тест', [{ label: 'Поссориться', fn: () => { s.pending.shift(); rel(P, { strain: 4 }); } }]);
      choose(0); __close();
      out.sums = sums27547(P); out.main = mainWhy27547(P);
      P.inner.strain = 80; P.inner.trust = 40;
      __room(); const q = offerInitiative68(P, 'divorce');
      out.q = q?.why27547;
      if (q) { initiativeMenu68(q.id); out.menu = $('#modal').textContent; out.title = q && (P.name + ' ' + initiativeNames68.divorce); closeModal(); q.status = 'declined'; }
      out.money = partnerWhy27547.money.map(x => fill27547(x, P));
      out.log = (s.log || []).slice(0, 6).filter(e => e.ref?.kind === 'initiative68').map(e => e.text);
      // Работа: ответ в окне «Опять задержался» (workaholic2772) — причина «работа».
      P.why27547 = [];
      s.pending = [{ type: 'workaholic2772', personId: P.id }];
      show('Тест', 'Тест', [{ label: 'Пожаловаться', fn: () => { s.pending.shift(); quarrel2772(P, { strain: 7 }); } }]);
      choose(0); __close();
      out.work = sums27547(P);
      // Нет записей: другой город — «врозь».
      P.why27547 = []; const k0 = prefs2772(P).kids; prefsOwn2772(P).kids = prefs2772(s).kids; const c0 = P.city18, o0 = s.housing.occupant; P.cohabit = false; P.separateHome61 = true; s.housing.occupant = null; P.city18 = 'Другой город 27547'; out.apart = mainWhy27547(P); P.city18 = c0; P.cohabit = true; P.separateHome61 = false; s.housing.occupant = o0; prefsOwn2772(P).kids = k0;
      // Ушёл сам (chapter.js annualLife): запись «… уходит» — с репликой.
      P.why27547 = [[s.clock.ticks, 'money', 20]]; P.inner.strain = 85; P.inner.trust = 20; P.lastVisit = s.year;
      const logs = []; const L = log; log = function (tt, x, ...r) { logs.push([tt, x]); return L.call(this, tt, x, ...r); };
      s.lastAnnual = s.year - 1; const a0 = s.age; if (s.age > 35) s.age = 34;
      // 275.79: конец пары закрывает брак и общее жильё — после проверки пара возвращается целиком.
      const pair0 = { married: P.married, divorced: P.divorced, cohabit: P.cohabit, occ: s.housing.occupant, mode: s.housing.mode, ag: s.family54?.agreements?.[P.id] };
      try { annualLife(); } finally { log = L; s.age = a0; }
      out.leave = logs.find(x => x[0] === P.name + ' уходит');
      // 275.86: вместо факта «… уходит» — окно «… хочет уйти» с той же репликой (fixes27586.js).
      const q86 = !out.leave && (s.pending || []).find(q => q.type === 'stay27586');
      if (q86) { s.pending = [q86]; resolvePending(); out.leave = [document.querySelector('#modal h2')?.textContent || '', document.querySelector('#modal')?.innerText || '']; __close(); }
      out.role = P.role;
      P.role = 'Партнер'; P.inner.strain = 20; P.inner.trust = 70;
      P.married = pair0.married; P.divorced = pair0.divorced; P.cohabit = pair0.cohabit; s.housing.occupant = pair0.occ; s.housing.mode = pair0.mode; if (pair0.ag && s.family54) s.family54.agreements[P.id] = pair0.ag;
      __close();
      return out;
    });
    check(r3.main === 'money' && (r3.sums.money || 0) >= 9 && (r3.sums.kids || 0) >= 4, '3. учёт: деньги (отсрочки) 9, дети (ссора в окне) 4 — главная причина «деньги»', [r3.sums, r3.main]);
    check(r3.q === 'money' && (r3.out = (r3.money || []).some(x => (r3.menu || '').includes(x))), '3. окно «… хочет обсудить развод»: реплика о деньгах в «ёлочках»', [r3.q, r3.menu]);
    check(Array.isArray(r3.log) && (!r3.log.length || r3.log.some(x => (r3.money || []).some(m => x.includes(m)))), '3. запись о предложении — с той же репликой (если режиссёр её пустил)', r3.log);
    check((r3.work?.work || 0) >= 5 && Object.keys(r3.work || {}).length === 1, '3. ссора в окне «Опять задержался» — причина «работа»', r3.work);
    check(r3.apart === 'apart', '3. записей нет, живёте в разных городах — «врозь»', r3.apart);
    check(!!r3.leave && (r3.money || []).some(m => r3.leave[1].includes(m)), '3. «… уходит» (annualLife) — с репликой партнёра о главной причине', r3.leave);

    // ---------- 4. Пороги при детях ----------
    const r4 = await ev(pg, () => {
      __close(); const P = __P; const out = {};
      const kids = s.people.filter(x => x.role === 'Ребенок' && x.alive && kidsOf27547(P).includes(x));
      const keep = kids.slice();
      const setN = n => { for (const k of keep) k.alive = true; for (const k of keep.slice(n)) k.alive = false; };
      P.character43 = P.character43 || { ids: [] }; const ids0 = (P.character43.ids || []).slice();
      P.character43.ids = ids0.filter(x => !['trait-19', 'trait-05'].includes(x));
      setN(0); out.t0 = divorceAt27547(P);
      setN(2); out.t2 = divorceAt27547(P);
      setN(4); out.t4 = divorceAt27547(P);
      P.character43.ids = [...P.character43.ids, 'trait-19']; out.conf = divorceAt27547(P);
      P.character43.ids = P.character43.ids.filter(x => x !== 'trait-19').concat('trait-05'); out.imp = divorceAt27547(P);
      s.traits2772.on = false; out.off = divorceAt27547(P); s.traits2772.on = true;
      P.character43.ids = ids0.filter(x => !['trait-19', 'trait-05'].includes(x));
      // Взрослые дети не считаются.
      for (const k of keep) k.age += 20; out.adult = divorceAt27547(P); for (const k of keep) k.age -= 20;
      // autonomousMonth (social68): напряжение 65 при двух детях — развода нет; 72 — есть.
      const run = strain => {
        setN(2); const z = initiatives68(); z.offers = []; z.cooldowns = {}; z.lastOffer = -99; z.last = -1; __room();
        P.inner.strain = strain; P.why27547 = [[s.clock.ticks, 'money', 10]];
        const R = Math.random; Math.random = () => .01;
        try { autonomousMonth(); } catch (e) { return 'ERR ' + e; } finally { Math.random = R; }
        __close();
        return z.offers.map(q => q.kind).join(',');
      };
      out.a65 = run(65); out.a72 = run(72);
      setN(4); keep.forEach(k => k.alive = true);
      P.inner.strain = 20;
      return out;
    });
    check(r4.t0 === 60 && r4.t2 === 70 && r4.t4 === 75, '4. порог: без детей 60, 1–2 ребёнка 70, 3 и больше 75', r4);
    check(r4.conf === 60 && r4.imp === 60 && r4.off === 75, '4. конфликтный или импульсивный партнёр — 60; «Только подписи» — по детям', r4);
    check(r4.adult === 60, '4. взрослые дети порог не поднимают', r4.adult);
    check(!/divorce/.test(r4.a65 || '') && /divorce/.test(r4.a72 || ''), '4. autonomousMonth: 2 ребёнка, напряжение 65 — развода нет, 72 — есть', [r4.a65, r4.a72]);

    // ---------- 5. Случайные числа ----------
    const r5 = await ev(pg, () => {
      __close(); const P = __P; const out = {};
      const z = initiatives68(); z.offers = []; z.cooldowns = {};
      P.inner.strain = 80; P.inner.trust = 40; P.why27547 = [[s.clock.ticks, 'home', 5]];
      out.why = __draws(() => { initiativeWhy68(P, 'divorce'); initiativeWhy68(P, 'children'); mainWhy27547(P); divorceAt27547(P); wantKids27547(P); kidsWhy27547(P); });
      let q; __room();
      out.offer = __draws(() => { q = offerInitiative68(P, 'divorce'); });
      out.menu = __draws(() => { if (q) initiativeMenu68(q.id); decisionItems24(); });
      __close(); if (q) q.status = 'declined';
      out.note = __draws(() => { rel(P, { strain: 2 }); });
      P.inner.strain = 20;
      return out;
    });
    check(r5.why === 0 && r5.offer === 0 && r5.menu === 0 && r5.note === 0, '5. правила, учёт причин, предложение и окно не тратят случайных чисел', r5);

    check(!errors.length, '1–5. без ошибок страницы', errors.slice(0, 3));
    await ctx.close();
  } finally {
    await browser.close();
  }
  console.log(`\n${pass} ok, ${fail} FAIL${BASE ? ' (BASE=1)' : ''}`);
  process.exit(fail ? 1 : 0);
})();
