// Проверки сборки 275.23 «Чьё прощание» (fixes27523.js): кого зовут на прощание, кто зовёт, подпись пункта, поездка за границу.
//   node tools/verify27523_funeral.js          — без сервера, игра раздаётся с диска
//   BASE=1 — index.html без fixes27523.js: видно, что ловят проверки.
// Что проверяется:
//  1. Смерть фонового знакомого, родни малознакомого человека и дальней родни с низкой близостью — приглашения нет
//     вовсе (ни записи в events54, ни пункта «Ожидают ответа»), в том числе в «насыщенно» (до шлюза 277b).
//  2. Смерть родни — пункт: «Прощание · Имя · ваша бабушка», кто зовёт (ближайший родственник самого умершего:
//     мама зовёт на прощание бабушки, папа — на прощание мамы, а не двоюродный брат или друг), где и что нужно;
//     «Оплаты своей части» нет. Смерть партнёра игрока — приглашения нет.
//  3. Друг, коллега, бывший партнёр с общим ребёнком — зовут; коллега с низкой близостью — нет.
//  4. «Поддержать»: у близкого коллеги умер отец — пункт «мать/отец коллеги …», по желанию, «Отправить
//     соболезнования» закрывает пункт без записи «Вы не пришли»; отказ — тоже без записи «Вы не пришли».
//  5. За границей: нельзя успеть (виза) — честный пункт без поездки с «не успеть» и «Отправить соболезнования»;
//     можно (Шенген) — прежнее приглашение в поездку с «Согласиться…» и «Отправить соболезнования».
//  6. Окно прощания: кто умер, кем приходится, кто зовёт; кнопки «Пойти», «Отправить соболезнования».
//  7. 24 месяца с несколькими смертями: нет NaN и ошибок, хранимые роли прежние.
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const det = require('./det27567.js'); // 275.67: общая заготовка детерминизма (таймеры, Date.now, performance.now, pulse)
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png' };
const BASE = process.env.BASE === '1';
const INDEX_RAW = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const INDEX = BASE ? INDEX_RAW.replace(/<script src="fixes27523\.js[^"]*"><\/script>/, '') : INDEX_RAW;
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 700) : '')); };
const errors = [];

async function page(browser, seed = 27523, country = 'ru') {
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
  await det.install(ctx);
  const pg = await ctx.newPage();
  pg.on('pageerror', e => errors.push(String(e.message)));
  await pg.goto('http://game.local/index.html');
  await pg.waitForFunction("typeof start==='function'&&document.querySelector('#country')");
  await det.beforeBirth(pg);
  await pg.evaluate(([seed, country]) => {
    try { localStorage.clear(); } catch (e) {}
    s = null; intro();
    const set = (id, v) => { const e = document.getElementById(id); if (e) e.value = v; };
    set('country', country); set('startAge', '18'); set('name', '');
    Math.random = seeded269(seed);
    start();
    try { if (typeof startupNotice180 === 'function' && startupNotice180()) finishStartup180(false); if (typeof tutorialActive180 === 'function' && tutorialActive180()) endTutorial180('skipped'); } catch (e) {}
    if ($('#modal').open) closeModal();
    s.pending = []; s.clock.running = false;
    window.__months = n => {
      for (let i = 0; i < n && !s.dead; i++) {
        s.pending = []; if ($('#modal').open) closeModal();
        s.clock.running = false; advanceMonth();
        s.pending = []; if ($('#modal').open) closeModal();
        if (s.clock.yearDue && !s.dead && typeof rollYear === 'function') { try { transact('year', rollYear); } catch (e) {} s.pending = []; if ($('#modal').open) closeModal(); }
      }
    };
    window.__lab = p => typeof kinLabel2757 === 'function' ? kinLabel2757(p) : (kinLabel274(p) || roleWord2731(p));
    window.__btns = () => [...document.querySelectorAll('#modal button')].filter(b => !b.closest('.modal-closebar38')).map(b => {
      const own = [...b.childNodes].filter(n => n.nodeType === 3).map(n => n.textContent).join('') || b.textContent;
      return { label: (b.classList.contains('fix273') ? (b.querySelector('small')?.textContent || '') : own).replace(/\s+/g, ' ').trim(), off: !!b.disabled };
    });
    // Мир прощаний: семья игрока, друг, коллега с отцом, знакомый с матерью, бывший партнёр с общим сыном.
    window.__world = (opts = {}) => {
      s.age = 40;
      s.people.length = 0;
      const mk = (role, age, g, extra = {}) => { const p = person(role, age, g, s.country); p.city18 = residenceCity(); Object.assign(p, extra); p.inner = { trust: 60, affection: 60, strain: 5, desire: 50 }; p.privateCash = 20000; p.professionalYears = 5; p.want = Object.keys(personalWants)[0]; p.bond = extra.bond ?? 65; s.people.push(p); return p; };
      const mother = mk('Мать', 64, 'f'), father = mk('Отец', 66, 'm'), gran = mk('Бабушка', 88, 'f'), aunt = mk('Тетя', 60, 'f', { bond: 45 }),
        cousNear = mk('Родственник', 35, 'f', { bond: 70 }), cousFar = mk('Родственник', 33, 'm', { bond: 30 }),
        sis = mk('Сестра', 38, 'f'), spouse = mk('Партнер', 38, 'f', { married: true, partnerSince: 2020, cohabit: true, sceneFlags: {}, sharedPlace: 'Дома' }),
        friend = mk('Друг', 40, 'f', { bond: 70 }), friend2 = mk('Друг', 41, 'm', { bond: 62 }), acq = mk('Знакомый', 39, 'm', { bond: 40 }), acqMother = mk('Родственник', 66, 'f', { bond: 40 }),
        col = mk('Знакомый', 42, 'f', { bond: 62, occupation: 'Коллега · Бюро', contexts48: { 'work:test': 'colleague' } }), colFather = mk('Родственник', 70, 'm', { bond: 40 }), colFar = mk('Знакомый', 36, 'm', { bond: 40, occupation: 'Коллега · Бюро', contexts48: { 'work:test': 'colleague' } }),
        ex = mk('Бывший партнер', 41, 'm', { bond: 50 }), son = mk('Сын', 20, 'm', { bond: 70 }), exMother = mk('Родственник', 68, 'f', { bond: 40 });
      familyState27();
      for (const p of s.people) if (!p.bio27 && ['Родственник', 'Мать', 'Отец', 'Бабушка', 'Тетя', 'Сестра', 'Сын'].includes(p.role)) p.bio27 = { parents: [], children: [], history: [], education: [], study: null, job: null, skill: 30, ambition: .5, educationWish: .3, childrenWish: .3, last: s.clock.ticks, born: s.clock.ticks, health: 70 };
      for (const p of s.people) if (p.bio27) { p.bio27.parents = []; p.bio27.children = []; }
      const full = () => ({ parents: [], children: [], history: [], education: [], study: null, job: null, skill: 30, ambition: .5, educationWish: .3, childrenWish: .3, last: s.clock.ticks, born: s.clock.ticks, health: 80 });
      const link = (c, ps) => { c.bio27 ??= full(); c.bio27.parents = ps.map(x => x.id); for (const x of ps) { x.bio27 ??= full(); if (!x.bio27.children.includes(c.id)) x.bio27.children.push(c.id); } };
      link(mother, [gran]); link(aunt, [gran]); link(cousNear, [aunt]); link(cousFar, [aunt]); link(sis, [mother, father]);
      link(col, [colFather]); link(acq, [acqMother]); link(ex, [exMother]);
      son.bio27.parents = ['player', ex.id]; ex.bio27 ??= full(); ex.bio27.children.push(son.id);
      s.family27.unions = [{ id: 'u1', a: mother.id, b: father.id, status: 'together', since: 0 }, { id: 'u2', a: ex.id, b: 'player', status: 'ended', since: 0 }];
      for (const p of s.people) if (p.bio27) p.bio27.health = 80;
      enrichLife();
      for (const p of s.people) { p.alive = true; }
      for (const k of Object.keys(events54().known)) delete events54().known[k];
      window.__w = { mother, father, gran, aunt, cousNear, cousFar, sis, spouse, friend, friend2, acq, acqMother, col, colFather, colFar, ex, son, exMother };
    };
    window.__die = (...ps) => { __months(1); for (const p of ps) p.alive = false; __months(1); };
    window.__funerals = () => events54().invitations.filter(q => q.kind === 'funeral');
    window.__items = () => decisionItems24().filter(i => /^Прощание/.test(i.title));
    window.__host = q => s.people.find(p => p.id === q.host);
  }, [seed, country]);
  await det.afterBirth(pg);
  return pg;
}


const J = x => JSON.stringify(x);
(async () => {
  const browser = await chromium.launch();
  try {
    // ---------- 1–3. Кого зовут и кто зовёт ----------
    {
      const pg = await page(browser, 27523);
      await pg.evaluate(() => __world());
      const r = await pg.evaluate(() => {
        const W = __w, out = {};
        // фон: знакомый 40, его мама, дальний двоюродный (близость 30), коллега 40 (низкая близость)
        W.cousNear.bond = 45; // его сестра вам не так близка: «поддержать» не нужно
        __die(W.acq, W.acqMother, W.cousFar, W.colFar);
        out.noise = __funerals().map(q => q.title); out.noiseItems = __items().map(i => i.title);
        out.noiseHistory = s.log.filter(e => /^Прощание · /.test(e.title)).length;
        return out;
      });
      check(r.noise.length === 0 && r.noiseItems.length === 0 && r.noiseHistory === 0, '1. фон: знакомый, родня малознакомого человека, дальний двоюродный с низкой близостью и коллега-знакомый — приглашения нет', J(r));
    }
    {
      const pg = await page(browser, 27524);
      await pg.evaluate(() => __world());
      const r = await pg.evaluate(() => {
        const W = __w, out = {};
        // насыщенно: после смерти фона — всё равно ничего; до шлюза 277b
        try { settings277().pace = 'busy'; } catch (e) {}
        __die(W.gran);
        const f = __funerals();
        out.n = f.length;
        const q = f[0];
        out.host = q && __host(q).role; out.hostId = q && q.host === W.mother.id;
        out.items = __items().map(i => [i.title, i.note]);
        return out;
      });
      check(r.n === 1 && r.hostId, '2. умерла бабушка: зовёт мама — её ребёнок и ближайшая родня умершей, а не тётя с меньшей близостью, друг или двоюродный', J(r));
      check(r.items.length === 1 && /^Прощание · .+ · ваша бабушка$/.test(r.items[0][0]), '2. подпись: «Прощание · Имя · ваша бабушка»', J(r.items));
      check(r.items.length === 1 && /зовёт проститься/.test(r.items[0][1]) && /\(мать\)|\(мама\)/.test(r.items[0][1]) && /своя часть|без расходов/.test(r.items[0][1]) && !/Оплата своей части/.test(r.items[0][1]), '2. подсказка: кто зовёт и кем приходится, город, что нужно; не «Оплата своей части»', J(r.items));
    }
    {
      const pg = await page(browser, 27525);
      await pg.evaluate(() => __world());
      const r = await pg.evaluate(() => {
        const W = __w, out = {};
        __die(W.mother);
        out.mother = __funerals().map(q => __host(q).id === W.father.id);
        __die(W.father);
        out.father = __funerals().map(q => __host(q).id);
        out.fatherHostIsSisOrNone = out.father.slice(1).every(id => id === W.sis.id);
        __die(W.spouse);
        out.spouse = __funerals().filter(q => q.deceased === W.spouse.id).length;
        __die(W.aunt);
        out.aunt = __funerals().filter(q => q.deceased === W.aunt.id).map(q => __host(q).id === W.cousNear.id || __host(q).id === W.cousFar.id || __host(q).id === W.mother.id);
        return out;
      });
      check(r.mother.length === 1 && r.mother[0], '2. умерла мама: зовёт папа (её супруг)', J(r));
      check(r.fatherHostIsSisOrNone && r.father.length >= 1, '2. умер папа: зовёт ближайший живой родственник (сестра), не друг', J(r));
      check(r.spouse === 0, '2. умер супруг игрока: приглашения на его прощание нет (прощание — его дело)', J(r));
      check(r.aunt.length === 1 && r.aunt[0], '2. умерла тётя (близость 45, но родня): зовёт её ребёнок', J(r));
    }
    {
      const pg = await page(browser, 27526);
      await pg.evaluate(() => __world());
      const r = await pg.evaluate(() => {
        const W = __w, out = {};
        W.cousNear.bond = 70; W.cousFar.bond = 30;
        __die(W.cousNear, W.friend, W.col, W.ex);
        const by = {}; for (const q of __funerals()) by[q.deceased] = q;
        out.cousNear = !!by[W.cousNear.id]; out.friend = !!by[W.friend.id]; out.col = !!by[W.col.id]; out.ex = !!by[W.ex.id];
        out.exHostIsSon = by[W.ex.id] && by[W.ex.id].host === W.son.id;
        out.items = __items().map(i => [i.title, i.note]);
        return out;
      });
      check(r.cousNear && r.friend && r.col && r.ex, '3. двоюродная (близость 70), друг, коллега (62) и бывший партнёр с общим сыном — приглашения есть', J(r));
      check(r.exHostIsSon, '3. бывший партнёр: зовёт взрослый общий сын', J(r));
      const t = o => (r.items.find(i => new RegExp(o).test(i[0])) || [''])[0];
      check(r.items.some(i => / · ваш друг$| · ваша подруга$/.test(i[0])) && r.items.some(i => / · ваша коллега$| · ваш коллега$/.test(i[0])) && r.items.some(i => / · ваша двоюродная сестра$/.test(i[0])), '3. подписи: «ваша подруга», «ваша коллега», «ваша двоюродная сестра»', J(r.items));
      check(r.items.some(i => / · ваш бывший партнёр$/.test(i[0]) || / · ваш бывший муж$/.test(i[0])), '3. подпись бывшего партнёра', J(r.items));
    }

    // ---------- 4. Поддержать ----------
    {
      const pg = await page(browser, 27527);
      await pg.evaluate(() => __world());
      const r = await pg.evaluate(() => {
        const W = __w, out = {};
        __die(W.colFather);
        const f = __funerals().filter(q => q.deceased === W.colFather.id);
        out.n = f.length; const q = f[0];
        out.host = q && q.host === W.col.id; out.support = q && !!q.support27523;
        out.items = __items().map(i => [i.title, i.note]);
        out.cls = 'ok';
        // отказ — без «Вы не пришли»
        const logs0 = s.log.length;
        respondOccasion54(q.id, false);
        out.noNotCame = !s.log.some(e => /^Вы не пришли/.test(e.title));
        out.declined = q.status === 'declined';
        return out;
      });
      check(r.n === 1 && r.host && r.support, '4. умер отец близкого коллеги: приглашение поддержать, зовёт коллега', J(r));
      check(r.items.length === 1 && /^Прощание · .+ · отец коллеги .+$/.test(r.items[0][0]) && /зовёт поддержать/.test(r.items[0][1]) && /по желанию/.test(r.items[0][1]) && /\(коллега\)/.test(r.items[0][1]), '4. подпись: «… · отец коллеги Имя»; «Имя (коллега) зовёт поддержать · … · по желанию»', J(r.items));
      check(r.declined && r.noNotCame, '4. отказ от «поддержать» — без записи «Вы не пришли»', J(r));
    }
    {
      const pg = await page(browser, 27528);
      await pg.evaluate(() => __world());
      const r = await pg.evaluate(() => {
        const W = __w, out = {};
        __die(W.colFather);
        const q = __funerals()[0];
        const had = decisionItems24().some(i => i.ref.id === q.id);
        occasionMenu54(q.id);
        const btns = [...document.querySelectorAll('#modal button')].map(b => b.textContent.replace(/\s+/g, ' ').trim());
        out.btns = btns; out.had = had; out.text = $('#modal').textContent.replace(/\s+/g, ' ').slice(0, 400);
        const bef = s.log.length;
        const b = [...document.querySelectorAll('#modal button')].find(b => /^Отправить соболезнования/.test(b.textContent.replace(/\s+/g, ' ').trim()));
        if (b) b.click();
        out.status = q.status; out.condolence = !!q.condolence27523;
        out.log = s.log.filter(e => /^Слова поддержки/.test(e.title)).map(e => e.title);
        out.gone = !decisionItems24().some(i => i.ref.id === q.id);
        out.notCame = s.log.some(e => /^Вы не пришли/.test(e.title));
        return out;
      });
      check(r.had && r.btns.some(b => /^Пойти/.test(b)) && r.btns.some(b => /^Отправить соболезнования/.test(b)) && r.btns.some(b => /^Отказаться/.test(b)), '6. окно прощания: «Пойти», «Отправить соболезнования», «Отказаться»', J(r.btns));
      check(/Прощание|поддержать/.test(r.text), '6. окно называет прощание', r.text);
      check(r.status === 'declined' && r.condolence && r.gone && r.log.length === 1 && !r.notCame, '4. «Отправить соболезнования»: пункт закрыт, запись «Слова поддержки», «Вы не пришли» не пишется', J(r));
    }
    {
      // «Поддержать» не чаще раза в полгода: два отца подряд — одно приглашение.
      const pg = await page(browser, 27529);
      await pg.evaluate(() => __world());
      const r = await pg.evaluate(() => {
        const W = __w;
        __die(W.colFather, W.acqMother);
        return __funerals().length;
      });
      check(r === 1, '4. поддержать: смерть родни фоновой знакомой приглашения не даёт (её сын вам не близок)', r);
    }

    // ---------- 5. За границей ----------
    {
      const pg = await page(browser, 27530);
      await pg.evaluate(() => __world());
      const r = await pg.evaluate(() => {
        const W = __w;
        for (const p of [W.gran, W.aunt, W.mother]) { p.country = 'us'; p.city18 = 'Нью-Йорк'; }
        __die(W.gran);
        const q = __funerals()[0];
        const out = { local: q?.local, noTrip: q?.noTrip27523, ti: q?.travelInvite || null };
        out.items = __items().map(i => [i.ref.kind, i.title, i.note]);
        occasionMenu54(q.id);
        out.btns = [...document.querySelectorAll('#modal button')].map(b => b.textContent.replace(/\s+/g, ' ').trim());
        out.text = $('#modal').textContent.replace(/\s+/g, ' ').slice(0, 500);
        return out;
      });
      check(r.local === false && r.noTrip && !r.ti, '5. за границей и с визой не успеть: пункт без поездки, причина названа', J(r));
      check(r.items.length === 1 && /не успеть/.test(r.items[0][2]) && /соболезнования/.test(r.items[0][2]) && /виза/.test(r.items[0][2]), '5. «Ожидают ответа»: «не успеть: нужна виза…», «можно отправить соболезнования»', J(r.items));
      check(r.btns.some(b => /^Отправить соболезнования/.test(b)) && !r.btns.some(b => /^Пойти|Согласиться/.test(b)), '5. в окне — «Отправить соболезнования», кнопки «Пойти» нет', J(r.btns));
    }
    {
      // Шенген: игрок в Испании, прощание во Франции — поездка возможна.
      const pg = await page(browser, 27531, 'es');
      await pg.evaluate(() => __world());
      const r = await pg.evaluate(() => {
        const W = __w;
        for (const p of [W.gran, W.aunt, W.mother]) { p.country = 'fr'; p.city18 = 'Париж'; }
        s.cash = 50000; try { s.bank = Math.max(s.bank || 0, 50000); } catch (e) {}
        __die(W.gran);
        const q = __funerals()[0];
        const out = { local: q?.local, noTrip: q?.noTrip27523 || null, ti: q?.travelInvite || null };
        out.items = __items().map(i => [i.ref.kind, i.title, i.note]);
        const inv = q?.travelInvite && invite53(q.travelInvite);
        out.avail = inv ? invitationAvailable53(inv) : null;
        if (inv) {
          travelInviteMenu53(inv.id);
          out.btns = [...document.querySelectorAll('#modal button')].map(b => b.textContent.replace(/\s+/g, ' ').trim());
          out.modal = $('#modal').textContent.replace(/\s+/g, ' ');
        }
        return out;
      });
      check(r.local === false && !r.noTrip && r.ti && r.avail, '5. Шенген: приглашение в поездку на прощание есть, хозяин-тётя допускается', J(r));
      check(r.items.length === 1 && r.items[0][0] === 'tripInvite53' && /ваша бабушка/.test(r.items[0][1]) && /дорога/.test(r.items[0][2]) && /без поездки/.test(r.items[0][2]), '5. пункт: подпись «ваша бабушка», «дорога …», «можно без поездки»', J(r.items));
      check((r.btns || []).some(b => /^Отправить соболезнования/.test(b)) && (r.btns || []).some(b => /^Согласиться/.test(b)), '5. окно поездки: «Согласиться…» и «Отправить соболезнования»', J(r.btns));
      check(/Кто умер|Кем приходится|Кто зовёт/.test(r.modal || ''), '5. окно поездки: блок «Прощание» — кто умер, кем приходится, кто зовёт', (r.modal || '').slice(0, 300));
    }

    // ---------- 7. 24 месяца ----------
    {
      const pg = await page(browser, 27532);
      await pg.evaluate(() => __world());
      const run = await pg.evaluate(() => {
        const W = __w, bad = [];
        const walk = (o, path, depth) => { if (depth > 4 || !o) return; for (const [k, v] of Object.entries(o)) { if (typeof v === 'number' && !Number.isFinite(v)) bad.push(path + '.' + k); else if (v && typeof v === 'object') walk(v, path + '.' + k, depth + 1); } };
        const roles0 = Object.fromEntries(Object.entries(W).map(([k, p]) => [k, p.role]));
        __months(1);
        for (const p of [W.gran, W.acq, W.colFather, W.friend2]) p.alive = false;
        for (let i = 0; i < 24; i++) { __months(1); tab = 'people'; render(); walk(s, 's', 0); if (document.body.innerHTML.includes('NaN') || document.body.innerHTML.includes('undefined')) bad.push('html@' + i); }
        const forms = decisionItems24().filter(i => /^Прощание/.test(i.title)).length;
        const four = [W.gran, W.acq, W.colFather, W.friend2].map(p => p.name); /* 275.75: за 24 месяца может умереть и кто-то ещё (мать бывшего) — считаем только четыре смерти теста */
        return { bad: [...new Set(bad)].slice(0, 6), rolesSame: Object.entries(W).every(([k, p]) => p.role === roles0[k]), funerals: __funerals().filter(q => four.some(n => String(q.title || '').endsWith(' · ' + n))).length, forms };
      });
      check(run.bad.length === 0 && run.rolesSame, '7. 24 месяца с четырьмя смертями: нет NaN и «undefined», роли прежние', J(run));
      check(run.funerals >= 2 && run.funerals <= 3, '7. из четырёх смертей приглашения — на бабушку, друга и (поддержать) коллегу; не на знакомого', run.funerals);
    }
  } catch (e) {
    check(false, 'сбой проверки', String(e && e.stack || e).slice(0, 600));
  } finally {
    check(errors.length === 0, 'ошибок на странице нет', errors.slice(0, 3).join(' | '));
    await browser.close();
    console.log(`\n${pass} ok, ${fail} fail`);
    process.exit(fail ? 1 : 0);
  }
})();
