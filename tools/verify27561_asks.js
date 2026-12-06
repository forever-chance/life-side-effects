// Проверки сборки 275.61 «Твёрдые ответы» (fixes27561.js; строки записей — director277-data.js).
//   node tools/verify27561_asks.js   — без сервера, игра раздаётся с диска
//   BASE=1 — index.html без fixes27561.js: проверки того, что делает сборка, падают.
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const det = require('./det27567.js'); // 275.67: общая заготовка детерминизма (таймеры, Date.now, performance.now, pulse)
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png' };
const BASE = process.env.BASE === '1';
const INDEX_RAW = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const INDEX = BASE ? INDEX_RAW.replace(/<script src="fixes27561\.js[^"]*"><\/script>/g, '') : INDEX_RAW;
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 600) : '')); };
const ev = async (pg, fn, arg) => { try { return await pg.evaluate(fn, arg); } catch (e) { return { error: String(e.message || e).slice(0, 400) }; } };
const ver = v => v.split('.').map(Number).reduce((a, x, i) => a + x / Math.pow(1000, i), 0);

async function page(browser, { seed = 27561, country = 'de', age = '18', gender = 'f' } = {}) {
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
  await pg.evaluate(([seed, country, age, gender]) => {
    try { localStorage.clear(); } catch (e) {}
    s = null; intro();
    const set = (id, v) => { const e = document.getElementById(id); if (e) e.value = v; };
    set('country', country); set('startAge', age); set('gender', gender); set('name', '');
    Math.random = seeded269(seed);
    { let d = 1764000000004; Date.now = () => d++; } /* 302 по проверке: счётчик Date.now — заново прямо перед «Родиться» (правило 275.52), с тем же значением, что было (4 вызова до старта), — зерно жизни не зависит от того, сколько раз Date.now звали до старта */
    start();
    try { if (typeof startupNotice180 === 'function' && startupNotice180()) finishStartup180(false); if (typeof tutorialActive180 === 'function' && tutorialActive180()) endTutorial180('skipped'); } catch (e) {}
    if ($('#modal').open) closeModal();
    s.pending = []; s.clock.running = false;
    window.__close = () => { if ($('#modal').open) closeModal(); s.pending = []; };
    window.__grow = (to = 34) => { const d = to - s.age; s.age = to; s.birthYear = s.year - to; s.health = 90; s.clock.fatigue = 10; for (const p of s.people) p.age += d; ensureRelations(); };
    window.__person = (role, bond = 60, age = s.age, gender) => { const p = person(role, age, gender, s.country); p.city18 = residenceCity(); s.people.push(p); try { enrichPerson(p); } catch (e) {} p.role = role; p.bond = bond; p.age = age; p.alive = true; if (gender) p.gender = gender; if (p.inner) { p.inner.trust = 60; p.inner.strain = 5; } return p; };
    window.__kidOf = (P, age) => {
      const k = person('Ребенок', age, 'f'); k.parentId = P.id; k.birth49 = { method: 'birth', parents: ['player', P.id] };
      k.city18 = residenceCity(); k.country = s.country; k.alive = true; s.people.push(k); try { enrichPerson(k); } catch (e) {}
      k.role = 'Ребенок'; k.age = age; k.birthYear = s.year - age; k.bio27 = k.bio27 || {}; k.bio27.parents = ['player', P.id]; k.bio27.born = s.clock.ticks - age * 12;
      return k;
    };
    window.__kid = (age = 9, gender = 'm') => {
      const k = person('Ребенок', age, gender, s.country); k.city18 = residenceCity(); k.country = s.country; k.birth49 = { method: 'birth', parents: ['player'] };
      k.bond = 75; s.people.push(k); enrichPerson(k); k.inner.trust = 70; familySchoolState(); if (k.school) k.school.grades = 70; childState55(k).fatigue = 30; return k;
    };
    window.__pet = (kind, owner = 'player', extra = {}) => {
      const p = { id: 'tp' + Math.round(performance.now() * 1000) + kind + (s.pets || []).length, kind, name: ({ cat: 'Мурка', dog: 'Рекс', rabbit: 'Пух' })[kind], sex38: 'f', alive: true, months: 24, life: 200, notes: [], bond: 40, withYou: 0, lastCare: -1, seen2772: 1, owner291: 1, ...extra };
      p.household183 = { owner, keeper: 'player', payer: 'player', country: s.country, city: residenceCity() };
      s.pets.push(p); return p;
    };
    window.__room = () => { const g = s.director277?.g; if (g) { g.w = 9; g.mi = 0; g.imp = []; g.calm = -1; } if (s.director277) s.director277.y = null; };
    // Кнопки окна: и обычного, и карточки 273 (метка — текст без подсказки).
    window.__labels = () => [...document.querySelectorAll('#modal button')].filter(b => !b.closest('.modal-closebar38')).map(b => ({ l: (typeof optLabel273 === 'function' ? optLabel273(b) : '') || b.childNodes[0]?.textContent?.trim() || b.textContent.trim(), h: b.querySelector('small')?.textContent || '', d: b.disabled }));
    window.__click = re => { const b = [...document.querySelectorAll('#modal button:not([disabled])')].find(b => re.test(((typeof optLabel273 === 'function' ? optLabel273(b) : '') || b.textContent).trim())); if (!b) return false; b.click(); return true; };
    window.__month = (n = 1, spy) => {
      for (let i = 0; i < n; i++) {
        if ($('#modal').open) closeModal(); s.clock.running = false; s.illness = null;
        if (s.clock.yearDue && typeof rollYear === 'function') { try { transact('year', rollYear); } catch (e) {} if (spy) spy(); s.pending = []; if ($('#modal').open) closeModal(); }
        __room(); advanceMonth(); if (spy) spy(); s.pending = []; if ($('#modal').open) closeModal();
      }
    };
  }, [seed, country, age, gender]);
  await det.afterBirth(pg);
  return { pg, ctx, errors };
}

(async () => {
  const browser = await chromium.launch({ args: ['--disable-dev-shm-usage'] });
  try {
    // ---------- 0. Подключение ----------
    {
      const order = [...INDEX_RAW.matchAll(/<script src="([^"?]+)/g)].map(m => m[1]);
      const i = order.indexOf('fixes27561.js');
      check(i > 0 && order.slice(i + 1, order.indexOf('bootstrap61.js')).every(f => /^(fixes275(6[2-9]|[7-9]\d)|pensions2831|goals296|offers297|childhood298|childhood300|jobs299|family301|hours302|fixes27565|parents303|fixes27564|prof305|jobs305|camps307|wallets308|finale309|elder311|reviews313|emigr310|goals314|biz312|injury315|troupe317|romance316|fixes27571|fixes27573|fixes2738|fixes2739|fixes27310|fixes2737|fixes27576|fixes27577|fixes27578|mortality2581|fixes2943|fixes27574|forks306|storage304)(-data)?\.js$/ /* 283.1: и pensions2831*.js; 296, 297, 298 */.test(f)) /* 275.61 при слиянии: за ним — только более поздние точечные (275.62) */, '0. fixes27561.js — последним перед bootstrap61.js (за ним — только более поздние fixes2756x)', order.slice(-5));
      check(/fixes27561\.js\?v=275\.(61|6[7-9])/.test(INDEX_RAW) && /director277-data\.js\?v=(275\.6[1-9]|283\.1|29\d|3\d\d)/.test(INDEX_RAW) /* 283.1: или новее */, '0. index.html: ?v=275.61 у fixes27561 и director277-data');
      const assets = fs.readFileSync(path.join(ROOT, 'offline-assets.json'), 'utf8'), list = JSON.parse(assets);
      check(list.includes('fixes27561.js') && !/\s/.test(assets), '0. offline-assets.json: файл есть, одна строка');
      const m = /'life-offline-([\d.]+)'/.exec(fs.readFileSync(path.join(ROOT, 'offline-worker.js'), 'utf8'));
      check(!!m && ver(m[1]) >= ver('295.3'), '0. кэш life-offline не ниже 295.3', m && m[1]);
      check(!/\(\?<[!=]/.test(fs.readFileSync(path.join(ROOT, 'fixes27561.js'), 'utf8')), '0. без lookbehind');
      check(/^СБОРКА 275\.61/m.test(fs.readFileSync(path.join(ROOT, 'CHANGES-275.txt'), 'utf8')), '0. CHANGES-275.txt: раздел 275.61');
      check(/fixes27561/.test(fs.readFileSync(path.join(ROOT, 'CLAUDE.md'), 'utf8')), '0. CLAUDE.md: абзац о 275.61');
    }

    // ---------- 1. «Больше детей не будет» ----------
    {
      const { pg, ctx, errors } = await page(browser, { country: 'de', age: '34', gender: 'f' });
      const r = await ev(pg, () => {
        __grow(34); __close();
        if (!s.traits2772) s.traits2772 = {}; s.traits2772.on = true;
        const P = __person('Партнер', 75, 36, 'm'); P.cohabit = true; P.married = true; P.partnerSince = s.year - 8; P.childrenWish = 'yes'; P.sceneFlags = P.sceneFlags || {};
        P.inner.trust = 70; P.inner.strain = 10;
        try { activateHome(); moveHome('rent', residenceCity(), 'center'); } catch (e) {} __close();
        for (const a of [3, 6]) __kidOf(P, a);
        const out = {};
        // Мягкий: хочет на одного больше.
        prefsOwn2772(P).kids = 3;
        const z = initiatives68(); z.cooldowns = {}; z.offers = [];
        __room(); const q = offerInitiative68(P, 'children');
        out.offer = !!q;
        if (q) {
          initiativeMenu68(q.id);
          out.labels = __labels().map(x => x.l + ' [' + x.h + ']');
          const st0 = P.inner.strain;
          out.clicked = __click(/^Больше детей не будет$/);
          out.flag = P.noKids27561; out.kids = prefs2772(P).kids; out.strain = P.inner.strain - st0;
          out.log = s.log[0]?.title + ' — ' + s.log[0]?.text; out.qStatus = q.status;
        }
        __close();
        // Десять лет: ни инициативы, ни годового разговора, ни сцены «Поговорить о детях».
        const t0 = s.clock.ticks, seen = { offers: 0, npc: 0, talk: 0, direct: 0, queued: 0 };
        const spy = () => {
          for (const x of s.pending) { if (x.type === 'npcChildren') seen.npc++; if (x.type === 'kidsTalk2772') seen.talk++; }
        };
        for (let m = 0; m < 120; m++) {
          __month(1, spy);
          if (offerInitiative68(P, 'children')) seen.direct++;
          s.pending = []; P.sceneFlags.childTalk = false; queueOnce({ type: 'npcChildren', id: P.id }); if (s.pending.some(x => x.type === 'npcChildren')) seen.queued++; s.pending = [];
          if (currentPartner()?.id !== P.id) { seen.lost = m; break; }
        }
        seen.offers = initiatives68().offers.filter(x => x.kind === 'children' && x.created > t0).length;
        out.ten = seen; out.why = initiativeWhy68(P, 'children');
        // Карточка партнёра: «Поговорить о детях» → «Снова обсуждать детей».
        __close(); personDetail(P.id);
        out.card = __labels().map(x => x.l);
        out.cardClick = __click(/^Поговорить о детях$/);
        out.talkTitle = $('#modal h2')?.textContent;
        out.reopen = __click(/^Снова обсуждать детей$/);
        out.after = { flag: !!P.noKids27561, why: initiativeWhy68(P, 'children'), kids: prefs2772(P).kids, toast: document.querySelector('.toast')?.textContent || '' };
        return out;
      });
      check(r.offer && r.labels?.some(l => /^Больше детей не будет \[Тема закрыта/.test(l)), '1. в окне инициативы «… о ещё одном ребёнке» — «Больше детей не будет»', r.labels || r);
      check(r.clicked && r.flag?.by === 'player' && r.flag.ok === 'accepted' && r.kids === 2 && r.strain <= 0 && /^Больше детей не будет — /.test(r.log || '') && r.qStatus === 'declined', '1. не очень хотел — принимает: желание = общим детям, без напряжения, запись', r);
      check(r.ten && !r.ten.lost && r.ten.offers === 0 && r.ten.npc === 0 && r.ten.talk === 0 && r.ten.direct === 0 && r.ten.queued === 0 && r.why === 'Вы решили: больше детей не будет', '1. десять лет: ни инициативы, ни годового разговора, ни сцены о детях', [r.ten, r.why]);
      check(r.after?.kids === 3 && /^Тема снова открыта, желания — как до решения\. .+ может снова заговорить о ребёнке\.$/.test(r.after.toast), '1. по проверке: «Снова обсуждать детей» возвращает прежнее желание партнёра (3), тост — честный', r.after);
      check(r.card?.includes('Поговорить о детях') && r.cardClick && /^Поговорить о детях · /.test(r.talkTitle || '') && r.reopen && !r.after.flag && r.after.why !== 'Вы решили: больше детей не будет', '1. карточка партнёра: «Поговорить о детях» отменяет решение', [r.card, r.talkTitle, r.after]);
      console.log('     запись: ' + (r.log || ''));
      // Твёрдое «хотел»: годовой разговор без общих детей.
      const r2 = await ev(pg, () => {
        __close();
        for (const p of s.people) if (p.role === 'Партнер') { p.role = 'Бывший партнер'; p.cohabit = false; }
        const P = __person('Партнер', 75, 33, 'm'); P.cohabit = true; P.partnerSince = s.year - 6; P.childrenWish = 'yes'; P.sceneFlags = {}; P.inner.strain = 10;
        prefsOwn2772(P).kids = 3;
        s.pending = []; s.eventLedger05 = {};
        queueOnce({ type: 'npcChildren', id: P.id });
        const out = { queued: s.pending.some(x => x.type === 'npcChildren') };
        resolvePending();
        out.title = $('#modal h2')?.textContent; out.labels = __labels().map(x => x.l + ' [' + x.h + ']');
        const st0 = P.inner.strain;
        out.clicked = __click(/^Больше детей не будет$/);
        out.flag = P.noKids27561; out.strain = P.inner.strain - st0; out.kids = prefs2772(P).kids; window.r1hk = P.noKids27561?.prev?.hk?.kids;
        out.why = (P.why27547 || []).filter(x => x[1] === 'kids').reduce((n, x) => n + x[2], 0);
        out.log = s.log[0]?.title + ' — ' + s.log[0]?.text;
        out.cls = recordClass277(P.name + ' тяжело принимает решение', 'Семья', true, []);
        out.cls2 = recordClass277('Больше детей не будет', 'Семья', true, []);
        __close();
        // По проверке: расставание снимает метку и возвращает прежнее (у хотевшего его желание не трогали).
        const hk0 = prefs2772(s).kids;
        // Новый партнёр — заново.
        P.role = 'Бывший партнер'; P.cohabit = false;
        const Q = __person('Партнер', 75, 33, 'm'); Q.cohabit = true; Q.partnerSince = s.year - 6; Q.childrenWish = 'yes'; Q.sceneFlags = {};
        prefsOwn2772(Q).kids = 2;
        out.newWhy = initiativeWhy68(Q, 'children');
        __month(1);
        out.split = { flag: !!P.noKids27561, kids: prefs2772(P).kids, hk: prefs2772(s).kids, hk0, prevHk: window.r1hk };
        return out;
      });
      check(r2.queued && /^Поговорить о родительстве/.test(r2.title || '') && r2.labels?.some(l => /^Больше детей не будет \[[\s\S]*напряжение \+12/.test(l)), '1. годовой разговор о детях — «Больше детей не будет», у хотевшего — «напряжение +12»', r2);
      check(r2.clicked && r2.flag?.ok === 'hurt' && Math.abs(r2.strain - 12) < 1e-9 /* 305: разница напряжения — с точностью до округления */ && r2.why >= 12 && r2.kids === 3 && / тяжело принимает решение — /.test(r2.log || ''), '1. хотел — одна ссора: +12 (причина kids), запись «… тяжело принимает решение», желание не меняется', r2);
      check(r2.cls === 'answer' && r2.cls2 === 'answer', '1. классы записей — ответ', [r2.cls, r2.cls2]);
      check(r2.newWhy !== 'Вы решили: больше детей не будет', '1. новый партнёр — заново', r2.newWhy);
      check(r2.split && !r2.split.flag && r2.split.kids === 3 && r2.split.hk === r2.split.prevHk, '1. по проверке: расставание снимает метку, ваше прежнее желание возвращается', r2.split);
      console.log('     запись: ' + (r2.log || ''));
      check(!errors.length, '1. без ошибок страницы', errors.slice(0, 3));
      await ctx.close();
    }

    // ---------- 2. Помощь пожилым: «Больше не спрашивать» ----------
    {
      const { pg, ctx, errors } = await page(browser, { country: 'de', age: '45', gender: 'f', seed: 7 });
      const r = await ev(pg, () => {
        __grow(45); __close();
        s.cash = c().cost * 40;
        const mom = s.people.find(p => p.alive && p.role === 'Мать') || __person('Мать', 70, 78, 'f');
        mom.age = 80; mom.alive = true; mom.country = s.country; mom.city18 = residenceCity(); mom.inner.trust = 70; mom.bond = 70;
        mom.bio27 = mom.bio27 || {}; mom.bio27.health = 55;
        const a = updateAging58(mom); a.care = null; a.lastRequest = -99;
        generations58().requests = [];
        const out = { need: a.need, rel: relative2757(mom) };
        elderMenu58(mom.id);
        out.labels = __labels().map(x => x.l);
        out.open = __click(/^Больше не спрашивать$/);
        out.askTitle = $('#modal h2')?.textContent; out.ask = __labels().map(x => x.l + ' [' + x.h + ']');
        out.noSelf = !out.ask.some(l => /Помогать самому/.test(l));
        out.pay = __click(/^Всегда оплачивать уход · /);
        out.mode = mom.elder27561?.mode; out.care = a.care && { mode: a.care.mode, status: a.care.status };
        __close();
        // Прогноз = факт: строка «Уход за родными» на ближайший месяц = списание месяца.
        const paid = [];
        const P0 = payExpense23;
        payExpense23 = function (amount, label, key, ...rest) { const ok = P0.call(this, amount, label, key, ...rest); if (String(key || '').startsWith('elder-care58:' + mom.id)) paid.push({ amount, ok }); return ok; };
        const lines = [];
        for (let m = 0; m < 6; m++) {
          const L = at27514(1, lines27514), line = (L.out || []).find(x => x.id === 'elder');
          const b = monthlyBudget();
          lines.push({ line: line ? Math.round(line.v) : 0, budget: Math.round(b.cost) });
          paid.length = 0; __month(1); lines[lines.length - 1].paid = Math.round(paid.reduce((n, x) => n + (x.ok ? x.amount : 0), 0));
        }
        payExpense23 = P0;
        out.lines = lines;
        out.requests = generations58().requests.filter(q => q.person === mom.id).length;
        // Карточка человека: «Уход · оплачиваете · …» → «Изменить».
        personDetail(mom.id); out.card = __labels().map(x => x.l + ' [' + x.h + ']'); __close();
        // Год без просьб.
        for (let m = 0; m < 12; m++) __month(1);
        out.requestsYear = generations58().requests.filter(q => q.person === mom.id).length;
        // Резко хуже — одно окно.
        mom.bio27.health = 20; mom.age = 86; /* 275.70: мама 86 лет со здоровьем 20 может умереть посреди проверки (ход жизни зависит от зерна) — держим её живой */
        { const MA0 = mortalityAnnual54; mortalityAnnual54 = function (p, ...r) { return p && p.id === mom.id ? 0 : MA0.call(this, p, ...r); }; }
        for (let m = 0; m < 4; m++) __month(1);
        const reqs = generations58().requests.filter(q => q.person === mom.id);
        out.worse = { n: reqs.length, need: agingPerson58(mom).need, tag: reqs.at(-1)?.worse27561, care: a.care && { hours: a.care.hours, mode: a.care.mode, status: a.care.status } };
        // Нет денег — одно напоминание, не просьба.
        s.cash = 0; s.debts = [];
        for (let m = 0; m < 3; m++) __month(1);
        out.items = decisionItems24().filter(i => i.ref?.kind === 'elder27561').map(i => i.title + ' · ' + i.note);
        out.notes = st27561().notes.filter(n => n.person === mom.id).length;
        out.reqNoMoney = generations58().requests.filter(q => q.person === mom.id).length;
        // Деньги вернулись — оплата продолжается сама, пункт уходит.
        s.cash = c().cost * 40; __month(1);
        out.back = { care: agingPerson58(mom).care?.status, items: decisionItems24().filter(i => i.ref?.kind === 'elder27561').length };
        // «Пусть договариваются сами» — просьб нет, ваших часов и денег нет.
        mom.alive = true; mom.age = 82; mom.bio27.health = 55;
        setElderMode27561(mom.id, 'family');
        const n0 = generations58().requests.filter(q => q.person === mom.id).length;
        for (let m = 0; m < 24; m++) __month(1);
        out.family = { mode: mom.elder27561?.mode, req: generations58().requests.filter(q => q.person === mom.id).length - n0, care: agingPerson58(mom).care?.mode || null, self: elderSelfHours58() };
        out.line2 = ((at27514(1, lines27514).out || []).find(x => x.id === 'elder') || {}).v || 0;
        personDetail(mom.id); out.card2 = __labels().map(x => x.l); __close();
        // «Снова спрашивать меня».
        elderAskMenu27561(mom.id); out.ask2 = __labels().map(x => x.l); out.cancel = __click(/^Снова спрашивать меня$/); out.cancelMode = mom.elder27561 || null; __close();
        return out;
      });
      check(r.need > 0 && r.rel && r.labels?.includes('Больше не спрашивать'), '2. окно «… · возраст и помощь»: «Больше не спрашивать»', r.labels);
      check(r.open && /^Больше не спрашивать · /.test(r.askTitle || '') && r.ask?.some(l => /^Пусть всегда договариваются сами \[/.test(l)) && r.ask?.some(l => /^Всегда оплачивать уход · .+\/мес\. \[/.test(l)) && r.noSelf, '2. выбор: «Пусть всегда договариваются сами» / «Всегда оплачивать уход · N/мес.», «помогать самому» нет', r.ask);
      check(r.pay && r.mode === 'pay' && r.care?.mode === 'servicePlayer' && r.care.status === 'active', '2. «Всегда оплачивать» — помощник за ваш счёт', r);
      check(Array.isArray(r.lines) && r.lines.length === 6 && r.lines.every(x => x.line > 0 && Math.abs(x.line - x.paid) <= 1), '2. прогноз = факт: строка «Уход за родными» = списание, 6 месяцев', r.lines);
      check(r.requests === 0 && r.requestsYear === 0, '2. просьб этого человека больше нет', [r.requests, r.requestsYear]);
      check(r.card?.some(l => /^Уход · оплачиваете · .+\/мес\. \[Изменить\]$/.test(l)), '2. карточка человека: «Уход · оплачиваете · N» → «Изменить»', r.card);
      check(r.worse?.n === 1 && r.worse.tag === r.worse.need && r.worse.care?.hours === r.worse.need && r.worse.care.mode === 'servicePlayer', '2. резко хуже — одно новое окно, оплата — на новые часы', r.worse);
      check(r.items?.length === 1 && r.notes === 1 && r.reqNoMoney === 1 && /уход не оплачен · На помощника не хватило денег/.test(r.items[0]), '2. нет денег — одно напоминание «Ожидают ответа», не новая просьба', [r.items, r.notes, r.reqNoMoney]);
      check(r.back?.care === 'active' && r.back.items === 0, '2. деньги вернулись — оплата сама, пункт ушёл', r.back);
      check(r.family?.mode === 'family' && r.family.req === 0 && r.family.self === 0 && r.line2 === 0 && r.card2?.includes('Уход · договариваются сами'), '2. «Пусть договариваются сами»: просьб нет, ваших часов и денег нет, в карточке — «Уход · договариваются сами»', [r.family, r.line2, r.card2]);
      check(r.ask2?.includes('Снова спрашивать меня') && r.cancel && !r.cancelMode, '2. «Снова спрашивать меня» — решение снято', r.ask2);
      check(!errors.length, '2. без ошибок страницы', errors.slice(0, 3));
      await ctx.close();
    }
    // ---------- 2б. По проверке: колебания потребности, тётя, «Понятно», семья не договорилась ----------
    {
      const { pg, ctx, errors } = await page(browser, { country: 'de', age: '45', gender: 'f', seed: 7 });
      const r = await ev(pg, () => {
        __grow(45); __close();
        s.cash = c().cost * 60;
        const mom = s.people.find(p => p.alive && p.role === 'Мать') || __person('Мать', 70, 78, 'f');
        mom.age = 80; mom.alive = true; mom.country = s.country; mom.city18 = residenceCity(); mom.inner.trust = 70; mom.bond = 70;
        mom.bio27 = mom.bio27 || { parents: [] }; mom.bio27.health = 55;
        const a = updateAging58(mom); a.care = null; a.lastRequest = -99;
        generations58().requests = [];
        // Мама в проверке не умирает (годовая смертность и исход родителя 143).
        const M0 = mortalityAnnual54, O0 = typeof parentAnnualOutcome143 === 'function' ? parentAnnualOutcome143 : null;
        mortalityAnnual54 = p => p === mom ? 0 : M0(p);
        if (O0) parentAnnualOutcome143 = p => p === mom ? null : O0(p);
        setElderMode27561(mom.id, 'pay'); __close();
        const paid = []; const P0 = payExpense23;
        payExpense23 = function (amount, label, key, ...rest) { const ok = P0.call(this, amount, label, key, ...rest); if (String(key || '').startsWith('elder-care58:')) paid.push({ amount, ok }); return ok; };
        const line = () => { const x = ((at27514(1, lines27514).out || []).find(x => x.id === 'elder') || {}).v || 0; return Math.round(x); };
        const sum = () => Math.round(paid.reduce((n, x) => n + (x.ok ? x.amount : 0), 0));
        // Потребность 2 → 0 → 2 → 0 → 2: возраст и здоровье меняются, 24 месяца.
        const pat = [[80, 55], [66, 95], [80, 55], [66, 95]];
        const rows = [];
        for (let i = 0; i < 24; i++) { const [age, h] = pat[i % 4]; mom.age = age; mom.bio27.health = h; const L = line(); paid.length = 0; __month(1); rows.push({ need: agingPerson58(mom).need, line: L, paid: sum(), care: agingPerson58(mom).care?.mode || null }); }
        const out = { rows, reqPay: generations58().requests.filter(q => q.person === mom.id).length };
        setElderMode27561(mom.id, 'family'); __close();
        const n0 = generations58().requests.filter(q => q.person === mom.id).length;
        let famPaid = 0;
        for (let i = 0; i < 24; i++) { const [age, h] = pat[i % 4]; mom.age = age; mom.bio27.health = h; paid.length = 0; __month(1); famPaid += paid.length; }
        out.famReq = generations58().requests.filter(q => q.person === mom.id).length - n0; out.famPaid = famPaid;
        // Тётя, близость 30: стало хуже — договорённость на новые часы, строка = списание.
        const aunt = __person('Тетя', 30, 79, 'f'); aunt.country = s.country; aunt.city18 = residenceCity(); aunt.bio27 = aunt.bio27 || { parents: [] }; aunt.bio27.health = 70; aunt.age = 79;
        updateAging58(aunt); agingPerson58(aunt).care = null;
        out.auntSet = setElderMode27561(aunt.id, 'pay'); __close();
        const ar = [];
        for (let i = 0; i < 4; i++) { if (i === 2) { aunt.bio27.health = 25; aunt.age = 84; } const L = line(); paid.length = 0; __month(1); ar.push({ need: agingPerson58(aunt).need, line: L, paid: sum(), hours: agingPerson58(aunt).care?.hours }); }
        out.aunt = ar; out.auntReq = generations58().requests.filter(q => q.person === aunt.id).length;
        aunt.alive = false;
        // «Понятно» в «Уход не оплачен» — пока денег нет, пункт не возвращается.
        setElderMode27561(mom.id, 'pay'); __close(); mom.age = 80; mom.bio27.health = 55;
        __month(1);
        s.cash = 0; s.debts = [];
        const items = () => decisionItems24().filter(i => i.ref?.kind === 'elder27561');
        __month(1);
        const it = items()[0];
        out.payItem = it?.title;
        if (it) { openDecision24('elder27561', it.ref.id); out.payLabels = __labels().map(x => x.l); out.understood = __click(/^Понятно$/); }
        const seen = []; let tries = 0;
        for (let m = 0; m < 14; m++) { s.cash = 0; paid.length = 0; const L = line(); __month(1); seen.push(items().length); tries += paid.length; if (L !== sum()) out.lineMiss = (out.lineMiss || 0) + 1; }
        out.seen = seen; out.tries = tries;
        s.cash = c().cost * 60; paid.length = 0; __month(1); out.paidBack = sum() > 0;
        s.cash = 0; __month(1); __month(1); out.again = items().length;
        // «Сами», а помочь некому и своих денег нет — один пункт раз в год.
        s.cash = c().cost * 60;
        setElderMode27561(mom.id, 'family'); __close();
        mom.privateCash = 0; for (const h of elderHelpers58(mom)) h.alive = false;
        const g = [];
        for (let m = 0; m < 20; m++) { mom.privateCash = 0; /* 275.61 при слиянии: пенсия мамы пополняет её деньги, и она сама нанимает помощника — повода напоминать нет; держим «денег нет» весь срок */ __month(1); g.push(items().length); if (g.filter((x, i) => x && !g[i - 1]).length === 2) break; }
        out.gap = g;
        const gi = items()[0];
        if (gi) { out.gapTitle = gi.title; openDecision24('elder27561', gi.ref.id); out.gapLabels = __labels().map(x => x.l); out.gapPay = __click(/^Оплатить уход · /); out.gapMode = mom.elder27561?.mode; }
        out.askHint = (() => { elderAskMenu27561(mom.id); const l = __labels().find(x => /^Всегда оплачивать/.test(x.l)); __close(); return l?.h || ''; })();
        payExpense23 = P0;
        return out;
      });
      check(Array.isArray(r.rows) && r.rows.length === 24 && r.rows.every(x => Math.abs(x.line - x.paid) <= 1) && r.rows.some(x => x.need === 0 && x.paid === 0 && x.care === null) && r.rows.some(x => x.need === 2 && x.paid > 0), '2б. потребность 2↔0 24 месяца: строка «Уход за родными» = списание каждый месяц; при 0 — договорённость снята, списаний нет', r.rows);
      check(r.reqPay === 0 && r.famReq === 0 && r.famPaid === 0, '2б. колебания 0↔2 — ни одной просьбы («оплачивать» и «сами»)', [r.reqPay, r.famReq, r.famPaid]);
      check(r.auntSet && r.aunt?.length === 4 && r.aunt.every(x => Math.abs(x.line - x.paid) <= 1 && x.hours === x.need) && r.aunt[2].need > r.aunt[1].need && r.auntReq === 1, '2б. тётя (близость 30): стало хуже — договорённость на новые часы, строка = списание, одно окно', [r.aunt, r.auntReq]);
      check(r.payItem && r.understood && r.seen?.every(x => x === 0) && r.tries === 0 && !r.lineMiss && r.paidBack && r.again === 1, '2б. «Понятно» — пункт не возвращается, пока денег нет; оплата снова прошла и сорвалась — новый пункт', [r.payItem, r.seen, r.tries, r.lineMiss, r.paidBack, r.again]);
      const gs = (r.gap || []).map((x, i) => x && !r.gap[i - 1] ? i : -1).filter(i => i >= 0);
      check(gs.length === 2 && gs[1] - gs[0] >= 12 && /: помощи в быту не хватает$/.test(r.gapTitle || '') && r.gapLabels?.some(l => /^Оплатить уход · .+\/мес\.$/.test(l)) && r.gapLabels.includes('Понятно') && r.gapPay && r.gapMode === 'pay', '2б. «сами», а помочь некому — пункт «…: помощи в быту не хватает» раз в год, «Оплатить уход» включает оплату', [r.gap, r.gapTitle, r.gapLabels]);
      check(/не хватит денег — придёт напоминание/.test(r.askHint || ''), '2б. подсказка: «не хватит денег — придёт напоминание»', r.askHint);
      check(!errors.length, '2б. без ошибок страницы', errors.slice(0, 3));
      await ctx.close();
    }

    // ---------- 3. Питомец: сначала — тот, что уже есть ----------
    // ---------- 4. Порог оценок ----------
    {
      const { pg, ctx, errors } = await page(browser, { country: 'nl', age: '40', gender: 'f', seed: 11 });
      const r = await ev(pg, () => {
        __grow(40); __close(); s.cash = c().cost * 30; s.pets = [];
        const k = __kid(11, 'f'); k.school.grades = 70;
        const cat = __pet('cat', k.id); cat.household183.owner = k.id;
        cat.care291 = { child: k.id, since: s.clock.ticks - 10, check: s.clock.ticks + 3, status: 'stopped', checks: 2, insist: 0, stopped: s.clock.ticks, until: s.clock.ticks + 2, expires: s.clock.ticks + 2 };
        // Просил недавно — не просит; год без просьб — просьба может прийти (по проверке: так и было у владелицы).
        childhood55().requests = [{ id: 'old27561', person: k.id, kind: 'pet', status: 'declined', created: s.clock.ticks - 5 }];
        const out = { kinds: childKinds55(k) };
        childhood55().requests = [{ id: 'old27561', person: k.id, kind: 'pet', status: 'declined', created: s.clock.ticks - 13 }];
        out.kindsYear = childKinds55(k).includes('pet');
        // «Принёс» тоже не приходит.
        const N = pets291N.bring, base = N.base; N.base = 5;
        const st = st291(); st.bring = {}; s.pending = [];
        bringMonth291(st); out.bring = s.pending.filter(q => q.type === 'petBring291' && q.personId === k.id).length; s.pending = [];
        N.base = base;
        // Просьба всё же пришла.
        const z = childhood55(); z.requests = [];
        const q = { id: 'cr27561', person: k.id, kind: 'pet', status: 'offered', created: s.clock.ticks, expires: s.clock.ticks + 3, home: s.country, city: residenceCity(), roll: .5, title: k.name + ' · ' + childKindNames55.pet, petKind: 'dog', text: 'Можно нам собаку?' };
        z.requests.push(q);
        childRequestMenu55(q.id);
        out.first = __labels()[0];
        out.clicked = __click(/^Сначала — свой питомец · Мурка$/);
        out.after = { q: q.status, care: cat.care291.status, redo: !!cat.care291.redo27561, kinds: childKinds55(k).includes('pet') };
        // Полгода без проверок — просьба возвращается.
        cat.care291.check = s.clock.ticks + 100;
        const logs = [];
        for (let m = 0; m < 6; m++) __month(1, () => { for (const e of s.log.slice(0, 4)) if (/^Снова просит · /.test(e.title)) logs.push(e.title + ' — ' + e.text); });
        out.back = { q: q.status, redo: cat.care291.redo27561?.done, kinds: childKinds55(k).includes('pet'), log: [...new Set(logs)], cls: recordClass277('Снова просит · ' + k.name, 'Дети', false, [], { kind: 'child55', id: q.id }) };
        // Уход на взрослых («parent»): просьба пришла — тот же первый ответ, уход снова на ребёнке.
        const kp = __kid(12, 'm'), cp = __pet('cat', kp.id); cp.household183.owner = kp.id;
        cp.care291 = { child: kp.id, since: s.clock.ticks - 20, check: s.clock.ticks + 3, status: 'parent', checks: 2, insist: 0, answered: s.clock.ticks - 8 };
        const qp = { ...q, id: 'cr27561p', person: kp.id, status: 'offered', created: s.clock.ticks, expires: s.clock.ticks + 3, title: kp.name + ' · ' + childKindNames55.pet };
        { const keep = s.pets; s.pets = [cp]; out.parentKinds = childKinds55(kp).includes('pet'); s.pets = keep; }
        z.requests.push(qp); __close(); childRequestMenu55(qp.id);
        out.parentFirst = __labels()[0]?.l; out.parentClick = __click(/^Сначала — свой питомец · /); out.parentCare = cp.care291.status; __close();
        // Не выдержал — до 16 лет не просит.
        q.status = 'answered';
        const k2 = __kid(10, 'm'), dog = __pet('dog', k2.id);
        dog.care291 = { child: k2.id, since: s.clock.ticks - 10, check: s.clock.ticks + 100, status: 'parent', checks: 2, insist: 0 };
        const q2 = { ...q, id: 'cr27561b', person: k2.id, status: 'offered', created: s.clock.ticks, expires: s.clock.ticks + 3, title: k2.name + ' · ' + childKindNames55.pet };
        z.requests.push(q2); out.firstOk = firstCare27561(q2.id);
        dog.care291.status = 'stopped'; dog.care291.until = s.clock.ticks + 2;
        __month(1);
        dog.care291.status = 'ended';
        out.fail = { redo: dog.care291.redo27561?.done, noAsk: !!st27561().noAsk[k2.id], kinds: childKinds55(k2).includes('pet') };
        k2.age = 16; out.at16 = childKinds55(k2).includes('pet') || !petBlocked27561(k2);
        // ---------- 4. Порог оценок в уговоре о питомце ----------
        __close(); s.pets = s.pets.filter(p => p !== cat && p !== dog);
        const k3 = __kid(11, 'f'); k3.school.grades = 48;
        const q3 = { ...q, id: 'cr27561c', person: k3.id, status: 'offered', created: s.clock.ticks, expires: s.clock.ticks + 3, title: k3.name + ' · ' + childKindNames55.pet, petKind: 'cat' };
        z.requests.push(q3);
        childRequestMenu55(q3.id);
        out.p1 = __labels().filter(x => /^(Согласиться с условием · оценки|Порог · )/.test(x.l)).map(x => x.l + ' [' + x.h + ']');
        __click(/^Порог · на 15 выше · 63$/);
        out.p2 = __labels().filter(x => /^(Согласиться с условием · оценки|Порог · )/.test(x.l)).map(x => x.l + ' [' + x.h + ']');
        __click(/^Согласиться с условием · оценки не ниже 63$/);
        const pr = st291().promises.find(p => p.request === q3.id);
        out.pr = pr && { min: pr.min, due: pr.due - s.clock.ticks, v: pr.v27561 };
        out.note = childState55(k3).history.at(-1)?.text;
        // Ребёнок подтягивает оценки сам по плану; проверка — в срок.
        const g0 = k3.school.grades, trace = [];
        for (let m = 0; m < 6; m++) { __month(1); trace.push(Math.round(k3.school.grades)); }
        out.trace = { g0, trace, plan: pr.v27561 && { ok: pr.v27561.ok, step: pr.v27561.step }, status: pr.status };
        // Крайние: 40 — +5 и +10 дают 50, +15 — 55; 93 — один порог 95.
        __close();
        const k4 = __kid(12, 'm'); k4.school.grades = 40;
        const q4 = { ...q3, status: 'offered', created: s.clock.ticks, expires: s.clock.ticks + 3, id: 'cr27561d', person: k4.id, title: k4.name + ' · ' + childKindNames55.pet };
        z.requests.push(q4); childRequestMenu55(q4.id);
        out.low = __labels().filter(x => /^(Согласиться с условием · оценки|Порог · )/.test(x.l)).map(x => x.l);
        __close();
        const k5 = __kid(12, 'm'); k5.school.grades = 93;
        const q5 = { ...q3, status: 'offered', created: s.clock.ticks, expires: s.clock.ticks + 3, id: 'cr27561e', person: k5.id, title: k5.name + ' · ' + childKindNames55.pet };
        z.requests.push(q5); childRequestMenu55(q5.id);
        out.high = __labels().filter(x => /^(Согласиться с условием · оценки|Порог · )/.test(x.l)).map(x => x.l);
        __close();
        // Секция (275.26): условие «оценки не ниже» — тот же выбор порога.
        const k6 = __kid(15, 'f'); k6.school.grades = 48;
        const types = Object.keys(clubsCatalog19).filter(t => clubAgeForChild55(k6, t) && (clubsCatalog19[t].hours || 0) >= 2).sort((a, b) => clubsCatalog19[b].hours - clubsCatalog19[a].hours);
        const a6 = childState55(k6); a6.clubs = []; a6.fatigue = 60;
        for (const t of types.slice(0, 3)) a6.clubs.push({ id: 'cl' + t, type: t, status: 'active', joined: s.clock.ticks - 12, country: s.country, city: residenceCity() });
        const q6 = { id: 'cr27561f', person: k6.id, kind: 'club', type: types[3], status: 'offered', created: s.clock.ticks, expires: s.clock.ticks + 3, home: s.country, city: residenceCity(), roll: .5, title: k6.name + ' · ' + childKindNames55.club };
        z.requests.push(q6);
        s.cash = c().cost * 30;
        childRequestMenu55(q6.id);
        out.club = __labels().filter(x => /^(Согласиться с условием|Порог · )/.test(x.l)).map(x => x.l + ' [' + x.h + ']');
        out.group = (() => { const g = document.querySelector('#modal .thr27561'); return g ? { cap: g.querySelector('.thr27561-cap')?.textContent, n: g.querySelectorAll('button').length, pressed: [...g.querySelectorAll('button[aria-pressed="true"]')].map(b => b.childNodes[0].textContent) } : null; })();
        out.worn = (() => { const x = worn27561(k6, q6.type); return x ? { x, ch: chance27561(k6, 10, q6.type, true) } : null; })();
        __click(/^Порог · на 5 выше нынешних · 53$/);
        out.club5 = __labels().filter(x => /^Согласиться с условием · оценки/.test(x.l)).map(x => x.l);
        out.clubOk = acceptCond27526(q6.id, 'grades');
        const m6 = a6.clubs.find(m => m.type === types[3]);
        out.cond = m6?.cond27526 && { min: m6.cond27526.min, check: m6.cond27526.check - s.clock.ticks, v: !!m6.cond27526.v27561 };
        return out;
      });
      check(r.kinds && !r.kinds.includes('pet') && r.kindsYear && r.bring === 0, '3. бросил уход за своим питомцем — просит не чаще раза в год, не приносит', [r.kinds, r.kindsYear, r.bring]);
      check(r.first?.l === 'Сначала — свой питомец · Мурка' && /Полгода снова ухаживает сама: проверка раз в три месяца, шанс выдержать — около \d+%/.test(r.first?.h || ''), '3. пришедшая просьба — главный ответ «Сначала — свой питомец · Мурка»', r.first);
      check(r.clicked && r.after?.q === 'answered' && r.after.care === 'ok' && r.after.redo && !r.after.kinds, '3. уговор: снова ухаживает сам, пока идёт — не просит', r.after);
      check(r.back?.q === 'offered' && r.back.redo === 'kept' && r.back.kinds && r.back.cls === 'answer' && r.back.log?.some(l => /^Снова просит · .+ — Уговор выдержан: полгода сама ухаживает за своим питомцем — Мурка\./.test(l)), '3. полгода выдержал — просьба вернулась, запись «Снова просит · …» (ответ)', r.back);
      check(r.parentKinds && /^Сначала — свой питомец · Мурка$/.test(r.parentFirst || '') && r.parentClick && r.parentCare === 'ok', '3. уход на взрослых: просьба приходит, «Сначала — свой питомец» — уход снова на ребёнке', [r.parentKinds, r.parentFirst, r.parentCare]);
      check(r.firstOk && r.fail?.redo === 'failed' && r.fail.noAsk && !r.fail.kinds && r.at16, '3. не выдержал — до 16 лет не просит (питомца уже нет — всё равно)', [r.fail, r.at16]);
      const chances = (r.p1 || []).filter(l => /^Порог/.test(l)).map(l => +(/около (\d+)%/.exec(l) || [])[1]);
      check(r.p1?.[0]?.startsWith('Согласиться с условием · оценки не ниже 58 [') && /шанс справиться — около \d+%/.test(r.p1[0])
        && ['Порог · на 5 выше нынешних · 53', 'Порог · на 10 выше · 58', 'Порог · на 15 выше · 63'].every(x => r.p1.some(l => l.startsWith(x + ' ['))) && /^Порог · на 10 выше · 58 \[выбрано/.test(r.p1.find(l => /· 58 \[/.test(l)) || '')
        && chances.length === 3 && chances[0] > chances[1] && chances[1] > chances[2], '4. питомец: при 48 — по умолчанию 58, выбор 53 / 58 / 63, выше — труднее', r.p1);
      check(r.p2?.[0]?.startsWith('Согласиться с условием · оценки не ниже 63 [') && r.pr?.min === 63 && r.pr.due === 6 && /^Договорились: подтянуть оценки до 63/.test(r.note || ''), '4. выбрали +15: порог 63, проверка через полгода', [r.p2, r.pr, r.note]);
      check(r.trace && (r.trace.plan?.ok ? r.trace.trace[4] >= 63 : r.trace.trace[4] < 63) /* 275.67: план «не подтянет» — к проверке ниже порога (planFix27561), а не обязательно выше начальных */, '4. ребёнок по уговору подтягивает оценки сам (план решён при согласии)', r.trace);
      check(r.low?.includes('Согласиться с условием · оценки не ниже 50') && r.low.includes('Порог · не ниже 50') && r.low.includes('Порог · на 15 выше · 55') && r.low.length === 3, '4. при 40 — не ниже 50 (+5 и +10 — один вариант), +15 — 55', r.low);
      check(r.high?.length === 1 && r.high[0] === 'Согласиться с условием · оценки не ниже 95', '4. при 93 — один порог 95, без выбора', r.high);
      /* 275.63: подсказка короче — «проверка в декабре 2025, шанс около N%» */ check(r.club?.some(l => /^Согласиться с условием · оценки не ниже 58 \[Сейчас 48\/100\. Подтянуть до 58: (первая проверка — .+шанс справиться — около|проверка в .+, шанс около) \d+%/.test(l)) && r.club.some(l => /^Порог · на 15 выше · 63 \[/.test(l)), '4. секция: тот же выбор порога и шанс', r.club);
      check(r.group?.cap === 'Порог оценок' && r.group.n === 3 && r.group.pressed?.length === 1 && /· 58$/.test(r.group.pressed[0]), '4. по проверке: пороги — отдельной группой «Порог оценок», выбранный отмечен', r.group);
      check(!r.worn || (r.worn.ch === .08 && r.club?.some(l => /^Согласиться с условием · оценки не ниже 58 \[.+(шанс справиться — около 8%: секция, скорее всего, встанет на паузу: |шанс около 8% — (неделя забита|ребёнок будет выматываться), секция, скорее всего, встанет на паузу)/.test(l))), '4. по проверке: с секцией неделя не сходится — шанс 8% и «секция, скорее всего, встанет на паузу»', [r.worn, r.club]);
      check(r.club5?.[0] === 'Согласиться с условием · оценки не ниже 53' && r.clubOk && r.cond?.min === 53 && r.cond.check === 3 && r.cond.v, '4. секция: +5 — порог 53, первая проверка через 3 мес.', [r.club5, r.cond]);
      check(!errors.length, '3–4. без ошибок страницы', errors.slice(0, 3));
      await ctx.close();
    }

    // ---------- 4б. По проверке: шанс на кнопке ≈ тому, что выходит (90 детей: питомец; 90: секция) ----------
    {
      const N = 90;
    const { pg, ctx, errors } = await page(browser, { country: 'nl', age: '40', gender: 'f', seed: 11 });
    const r = await ev(pg, ([N]) => {
      __grow(40); __close(); s.cash = c().cost * 1000; s.pets = [];
      const z = childhood55(); z.requests = [];
      const kids = [], prs = [];
      for (let i = 0; i < N; i++) {
        const k = __kid(8 + (i % 8), i % 2 ? 'f' : 'm'); k.school.grades = 40 + (i * 7) % 45; childState55(k).fatigue = 20 + (i * 13) % 50;
        const q = { id: 'm27561p' + i, person: k.id, kind: 'pet', status: 'offered', created: s.clock.ticks, expires: s.clock.ticks + 3, home: s.country, city: residenceCity(), roll: .5, title: k.name + ' · ' + childKindNames55.pet, petKind: 'cat', text: '?' };
        z.requests.push(q);
        draft27561[q.id] = [5, 10, 15][i % 3];
        promise291(q.id);
        const pr = st291().promises.find(p => p.request === q.id);
        if (pr) prs.push(pr);
        kids.push(k);
      }
      const shownP = prs.map(p => p.v27561.chance);
      for (let m = 0; m < 9; m++) { __month(1); }
      const doneP = prs.filter(p => p.status === 'due' || p.g != null);
      const okP = prs.filter(p => Number.isFinite(p.g) && p.g >= p.min).length;
      const pet = { n: prs.length, due: doneP.length, shown: shownP.reduce((a, b) => a + b, 0) / shownP.length, got: okP / prs.length, okPlan: prs.filter(p => p.v27561?.ok).length / prs.length };
      // Секции
      for (const k of kids) { k.alive = false; }
      st291().promises = [];
      const conds = [];
      for (let i = 0; i < N; i++) {
        const k = __kid(9 + (i % 7), i % 2 ? 'f' : 'm'); k.school.grades = 40 + (i * 7) % 45; const a = childState55(k); a.fatigue = 20 + (i * 11) % 50; a.clubs = [];
        const types = Object.keys(clubsCatalog19).filter(t => clubAgeForChild55(k, t) && (clubsCatalog19[t].hours || 0) >= 2).sort((x, y) => clubsCatalog19[y].hours - clubsCatalog19[x].hours);
        const pre = i % 4; // 0..3 секций уже есть
        for (const t of types.slice(0, pre)) a.clubs.push({ id: 'cl' + i + t, type: t, status: 'active', joined: s.clock.ticks - 12, country: s.country, city: residenceCity() });
        const type = types[pre]; if (!type) continue;
        const q = { id: 'm27561c' + i, person: k.id, kind: 'club', type, status: 'offered', created: s.clock.ticks, expires: s.clock.ticks + 3, home: s.country, city: residenceCity(), roll: .5, title: k.name + ' · ' + childKindNames55.club };
        z.requests.push(q);
        draft27561[q.id] = [5, 10, 15][i % 3];
        const shown = chance27561(k, Math.max(0, thr27561(grades27561(k), draft27561[q.id]) - grades27561(k)), type, true);
        const ok = acceptCond27526(q.id, 'grades');
        const m = a.clubs.find(x => x.type === type && x.status === 'active');
        if (ok && m?.cond27526) conds.push({ k, m, shown, acc: m.cond27526.v27561?.chance });
      }
      for (let m = 0; m < 9; m++) { __month(1); }
      const res = conds.map(c => ({ shown: c.shown, acc: c.acc, pass: (c.m.cond27526.passes || 0) >= 1 || c.m.cond27526.done === 'kept', failed: c.m.cond27526.done === 'failed', at: c.m.cond27526.at, ok: c.m.cond27526.v27561?.ok, val: c.m.cond27526.value, min: c.m.cond27526.min, eq: c.m.cond27526.eq, done: c.m.cond27526.done, st: c.m.status, bl: c.m.blocked }));
      res.splice(0, res.length, ...res.filter(x => x.st !== 'left'));
      const bad = res.filter(x => !x.pass).map(x => [x.shown, x.ok, x.val, x.min, x.eq, x.done, x.st, x.bl].join('|'));
      const club = { n: res.length, checked: res.filter(x => x.at != null).length, shown: res.reduce((a, b) => a + b.shown, 0) / res.length, acc: res.reduce((a, b) => a + (b.acc || 0), 0) / res.length, got: res.filter(x => x.pass).length / res.length, worn: res.filter(x => x.shown <= .08).length };
      return { pet, club, bad: bad.length };
    }, [N]);
      const dp = Math.abs((r.pet?.shown ?? 0) - (r.pet?.got ?? 1)) * 100, dc = Math.abs((r.club?.shown ?? 0) - (r.club?.got ?? 1)) * 100;
      console.log('     замер: питомец — показано ' + Math.round((r.pet?.shown || 0) * 1000) / 10 + '%, вышло ' + Math.round((r.pet?.got || 0) * 1000) / 10 + '% (' + r.pet?.n + '); секция — показано ' + Math.round((r.club?.shown || 0) * 1000) / 10 + '%, вышло ' + Math.round((r.club?.got || 0) * 1000) / 10 + '% (' + r.club?.n + ', неделя не сходится — ' + r.club?.worn + ')');
      check(r.pet?.n === 90 && r.pet.due === 90 && dp <= 5, '4б. уговор о питомце: показанный шанс ≈ вышло (≤ 5 п. п.)', r.pet);
      check(r.club?.n >= 60 && r.club.checked === r.club.n && dc <= 5, '4б. уговор о секции: показанный шанс ≈ вышло (≤ 5 п. п.)', r.club);
      check(!errors.length, '4б. без ошибок страницы', errors.slice(0, 3));
      await ctx.close();
    }

    // ---------- 5. «Вложить деньги в дело» — из любого входа ----------
    {
      const { pg, ctx, errors } = await page(browser, { country: 'de', age: '35', gender: 'm', seed: 5 });
      const r = await ev(pg, () => {
        __close(); s.age = 35; s.cash = 1e9;
        const out = {};
        const open = (type, spec, name) => { if (!startEnterprise152(type, name, spec, ownedEnterprises168().length > 0)) return null; const b = s.enterprise152; b.staff155 = []; if (typeof businessState254 === 'function') businessState254(b); s.pending = s.pending.filter(q => !['bzHire272', 'businessMode263'].includes(q.type)); return b; };
        const b1 = open('services', 'repair', 'Ремонт');
        const kind = Object.keys(enterpriseEntries253 ? Object.fromEntries(enterpriseEntries253('culture253')) : {}).find(k => bzKind272({ type: 'culture253', specialty: k }) === 'theatre');
        const b2 = kind ? open('culture253', kind, 'Театр') : null;
        out.ids = [b1?.id, b2?.id];
        s.cash = 5e5;
        const has = () => { const l = __labels().find(x => x.l === 'Вложить деньги в дело'); return l ? (l.d ? 'disabled' : 'on') : 'none'; };
        const ways = {
          'Моя работа': () => openBusiness272(b1.id),
          'Своё дело': () => { selectEnterprise168(b1.id); enterpriseMenu152(); },
          'Дело в минусе → Открыть дело': () => { bzWarnMenu272(b1); __click(/^Открыть дело$/); },
          'Дела предприятия → Назад': () => { selectEnterprise168(b1.id); businessJournal254(b1.id); __click(/^Назад$/); },
          'Репертуар → дело': () => { if (b2) backToBusiness286(b2); },
          'Театр из «Моей работы»': () => { if (b2) openBusiness272(b2.id); }
        };
        out.ways = {};
        for (const [k, fn] of Object.entries(ways)) { __close(); try { fn(); out.ways[k] = has(); } catch (e) { out.ways[k] = 'err ' + e.message; } }
        // Окно вклада: суммы, «Назад» — в карточку.
        __close(); openBusiness272(b1.id); __click(/^Вложить деньги в дело$/);
        out.menu = { title: $('#modal h2')?.textContent, labels: __labels().map(x => x.l) };
        const cash0 = b1.cash; out.dep = __click(/^Внести /); out.depGot = b1.cash > cash0; out.backTitle = $('#modal h2')?.textContent;
        // Личных денег нет — серая с причиной.
        __close(); s.cash = 0; openBusiness272(b1.id);
        const btn = [...document.querySelectorAll('#modal button')].find(b => optLabel273(b) === 'Вложить деньги в дело');
        out.none = btn ? { d: btn.disabled, why: btn.textContent } : null;
        return out;
      });
      check(r.ids?.[0] && Object.values(r.ways || {}).filter(v => v !== 'on').length === 0 && Object.keys(r.ways || {}).length === 6, '5. «Вложить деньги в дело» в карточке дела из любого входа', r.ways);
      check(r.menu?.title === 'Вложить деньги в дело' && r.menu.labels.some(l => /^Внести /.test(l)) && r.menu.labels.includes('Назад') && r.dep && r.depGot, '5. окно вклада: суммы, деньги на счёт дела', r.menu);
      check(r.none?.d && /Личных денег нет/.test(r.none.why || ''), '5. личных денег нет — серая с причиной', r.none);
      check(!errors.length, '5. без ошибок страницы', errors.slice(0, 3));
      await ctx.close();
    }

    // ---------- 6. «Отпуск дома» ----------
    {
      const { pg, ctx, errors } = await page(browser, { country: 'de', age: '30', gender: 'f', seed: 3 });
      const r = await ev(pg, () => {
        __grow(30); __close(); s.cash = c().cost * 20; s.job = null;
        const d = { country: s.country, city: residenceCity(), days: 7, comfort: 'standard', stayHome86: true, party53: [], pay53: 'all' };
        const out = { booked: bookTravel52(d) };
        const t = travel52().trips.at(-1); if (t) t.stayHome86 = true;
        const titles = [];
        for (let m = 0; m < 4; m++) { __month(1); for (const e of s.log.slice(0, 6)) if (/Отпуск|поездк|Поездка/.test(e.title)) titles.push(e.title + ' — ' + e.text); }
        out.titles = [...new Set(titles)];
        out.cls = recordClass277('Отпуск дома', 'Отдых', false, ['travelBeginMonth52']);
        // По проверке: середина прежней записи (самочувствие) и состав остаются.
        const P = __person('Партнер', 70, 31, 'm');
        const t2 = { ...t, id: 'st27561', status: 'completed', closed: s.clock.ticks, stayHome86: true, days: 5, recovery: 2, party53: [P.id], companion: P.id };
        travel52().trips.push(t2);
        log('Поездка осталась в памяти', t2.city + ' · 5 дн. Самочувствие подвело, отдохнули меньше, чем хотелось: усталость снизилась на 2 вместо 4. Вы и ' + P.name + ' привезли общие воспоминания.', 'Отдых');
        out.ill = s.log[0]?.title + ' — ' + s.log[0]?.text; out.mate = P.name;
        return out;
      });
      check(r.titles?.some(t => /^Отпуск дома — 7 дн\. без дороги и чемоданов/.test(t)) && r.titles.some(t => /^Отпуск закончился — 7 дн\. дома\./.test(t)) && !r.titles.some(t => /^(Вы отправились в поездку|Поездка осталась в памяти|Общая поездка)/.test(t)), '6. отпуск дома — «Отпуск дома» и «Отпуск закончился», без «поездки»', r.titles);
      check(/^Отпуск закончился — 5 дн\. дома\. Самочувствие подвело, отдохнули меньше, чем хотелось: усталость снизилась на 2 вместо 4\. /.test(r.ill || '') && (r.ill || '').includes(r.mate), '6. по проверке: «Отпуск закончился» — текст о самочувствии и попутчики остаются', r.ill);
      for (const t of r.titles || []) console.log('     запись: ' + t);
      check(!errors.length, '6. без ошибок страницы', errors.slice(0, 3));
      await ctx.close();
    }
  } finally {
    await browser.close();
  }
  console.log(`\n${pass} ok, ${fail} fail${BASE ? ' (BASE=1)' : ''}`);
  process.exit(fail ? 1 : 0);
})();
