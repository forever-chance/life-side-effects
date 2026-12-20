// Проверки сборки 275.22 «Какой сюрприз» (fixes27522.js, fixes27522-data.js). Без сервера:
//   node tools/verify27522_surprise.js        BASE=1 — без fixes27522*.js (видно, что проверки ловят старое окно)
// 1. «Неожиданный знак внимания»: окно называет, что сделал партнёр; имя с ролью («Имя · муж»); текст разный от раза к разу.
// 2. Сюрприз зависит от отношений (врозь / вместе / в браке), повода (день рождения, годовщина, болезнь, тяжёлая неделя,
//    потеря, ссора, «просто так»), сезона и страны, интересов, питомца, детей, машины.
// 3. Четыре кнопки по смыслу; последствия — прежние (тепло, напряжение, память, шансы): 1–2 = «Ответить», 3–4 = «Промолчать».
// 4. Итог — одна запись с деталью сюрприза; случайные числа игры сюрприз не тратит; старое сохранение (без сюрприза) открывается.
// 5. Окна E0052, E0081, E0096, E0098 называют подробность; кнопки и текст каталога после показа прежние.
// 6. 24 месяца с сюрпризами и месяцами без NaN и ошибок.
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const det = require('./det27567.js'); // 275.67: общая заготовка детерминизма (таймеры, Date.now, performance.now, pulse)
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png' };
const BASE = process.env.BASE === '1';
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (!ok && extra !== '' ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 900) : '')); };
const strip = html => html.replace(/<script src="fixes27522(-data|-circle-data)?\.js[^"]*"><\/script>/g, '');

async function page(browser, { seed = 277, base = BASE, init = null } = {}) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
  await ctx.addInitScript(inf => { if (inf === 'off') window.__inf294Off = true; }, process.env.INF || ''); /* 294: INF=off — без индекса цен и вклада */
  await ctx.addInitScript(seed => { let a = seed >>> 0; Math.random = function () { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }, seed);
  if (init) await ctx.addInitScript(init.fn, init.arg);
  await ctx.route('**/*', r => {
    const u = new URL(r.request().url());
    if (u.hostname !== 'game.local') return r.abort();
    const rel = decodeURIComponent(u.pathname).replace(/^\/+/, '') || 'index.html';
    const f = path.join(ROOT, rel);
    if (!f.startsWith(ROOT) || !fs.existsSync(f)) return r.fulfill({ status: 404, body: '' });
    let body = rel === 'offline-game.js' ? '' : fs.readFileSync(f);
    if (rel === 'index.html' && base) body = Buffer.from(strip(body.toString('utf8')));
    r.fulfill({ status: 200, body, headers: { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' } });
  });
  await det.install(ctx);
  const pg = await ctx.newPage(); const errors = [];
  pg.on('pageerror', e => errors.push(String(e.message)));
  await pg.goto('http://game.local/index.html');
  await pg.waitForFunction("typeof start==='function'&&(document.querySelector('#country')||(typeof s!=='undefined'&&s&&s.clock))");
  return { pg, ctx, errors };
}
async function born(pg, country = 'es', age = '18') {
  await pg.evaluate(([c, a]) => { for (const [k, v] of [['startAge', a], ['country', c]]) { const e = document.getElementById(k); if (!e) continue; e.value = v; e.dispatchEvent(new Event('change', { bubbles: true })); } }, [country, age]);
  await det.beforeBirth(pg);
  await pg.evaluate(() => [...document.querySelectorAll('button')].find(b => /Родиться/.test(b.textContent)).click());
  await pg.waitForFunction("typeof s!=='undefined'&&s&&s.clock");
  await det.afterBirth(pg);
  await helpers(pg);
}
async function helpers(pg) {
  await pg.evaluate(() => {
    try { if (typeof startupNotice180 === 'function' && startupNotice180()) finishStartup180(false); if (typeof tutorialActive180 === 'function' && tutorialActive180()) endTutorial180('skipped'); } catch (e) {}
    if ($('#modal').open) closeModal();
    s.pending = []; s.clock.running = false; s.clock.resumeAfterChoice = false; s.clock.speed = 0;
    window.__still = () => { s.clock.running = false; s.clock.resumeAfterChoice = false; s.clock.speed = 0; };
    window.__month = () => { s.pending = []; if ($('#modal').open) closeModal(); advanceMonth(); if (s.clock.yearDue) { s.pending = []; if ($('#modal').open) closeModal(); rollYear(); } window.__still(); };
    window.__mk = (role = 'Друг', bond = 70, g, age = s.age + 1) => { const p = person(role, age, g, s.country); p.city18 = residenceCity(); s.people.push(p); try { enrichPerson(p); } catch (e) {} p.role = role; p.bond = bond; p.inner.trust = bond; p.inner.strain = 5; p.memories = []; return p; };
    window.__btn = () => [...document.querySelectorAll('#modal .options button, #modal button')].map(b => b.textContent.trim()).filter(t => t && t !== '×');
    window.__click = re => { const b = [...document.querySelectorAll('#modal button:not([disabled])')].find(b => re.test(b.textContent)); if (!b) return false; b.click(); return true; };


    window.__finish = t => { t.progress = t.duration; const head = s.log[0]; finishTask(t); const added = []; for (const e of s.log) { if (e === head) break; added.push(e); } return added; };
  });
}

async function setup(pg) {
  await pg.evaluate(() => {
    window.__sur = (o = {}) => {
      s.people = s.people.filter(x => x.role !== 'Партнер');
      const p = __mk('Партнер', 70, o.g || 'm', 33);
      p.cohabit = o.stage !== 'a'; p.married = o.stage === 'm';
      p.partnerSince = s.year - (o.years ?? 3); p.metYear = p.partnerSince;
      if (o.interests) p.agency55 = { history: [], ...(p.agency55 || {}), interests: o.interests };
      if (o.trait) p.trait = [p.trait?.[0] || 'x', o.trait];
      if (o.occupation) p.occupation = o.occupation;
      const st = catalogState245(); st.events.forEach(q => { if (q.status === 'offered') q.status = 'expired'; }); st.cooldowns = {};
      s.clock.ticks += 1; s.clock.running = false;
      if (o.fn) o.fn(p);
      const q = catalogOffer245('E0057', { person: p.id });
      return { p, q };
    };
    window.__win = () => ({ h2: $('#modal h2')?.textContent || '', text: $('#modal').innerText, opts: __btn() });
    window.__open = q => { if ($('#modal').open) closeModal(); openDecision24('catalog245', q.id); return __win(); };
    window.__clean = () => { if ($('#modal').open) closeModal(); s.pending = []; s.clock.running = false; };
    window.__nBraces = t => /[{}]/.test(t);
  });
}
const sumOf = a => a.reduce((x, y) => x + y, 0);

(async () => {
  const browser = await chromium.launch();

  // ---------- 1–5. Россия: окно, отношения, повод, кнопки, итог ----------
  {
    const { pg, ctx, errors } = await page(browser, { seed: 2752 });
    await born(pg, 'ru', '18');
    await pg.evaluate(() => { s.age = 34; s.cash = 1e7; s.birthMonth = 5; for (let i = 0; i < 2; i++) __month(); });
    await pg.evaluate(() => { s.tastes27522 = []; });
    await setup(pg);
    if (BASE) { // без fixes27522*.js: показываем, что старое окно общее, и выходим
      const w = await pg.evaluate(() => { const { q } = __sur({}); return q ? __open(q) : null; });
      check(!!w && !/Партнёр приготовил небольшой сюрприз/.test(w.text) && !/Ответить|Промолчать/.test(w.opts.join('|')), '1. (BASE) окно называет сюрприз, кнопки по смыслу — старое окно общее', w);
      await browser.close(); console.log(`\n${pass} ok, ${fail} FAIL`); process.exit(fail ? 1 : 0);
    }
    const have = await pg.evaluate(() => typeof surprises27522 !== 'undefined' ? surprises27522.length : 0);
    check(BASE || have >= 55, '0. в данных 55+ вариантов сюрприза', have);

    // 1. Окно: конкретный сюрприз, имя с ролью
    const w1 = await pg.evaluate(() => {
      const out = [];
      for (let i = 0; i < 24; i++) {
        const { p, q } = __sur({ g: i % 2 ? 'f' : 'm', stage: ['a', 't', 'm'][i % 3] });
        const w = __open(q);
        out.push({ name: p.name, st: i % 3, g: p.gender, h2: w.h2, text: w.text, opts: w.opts, id: q.sur27522?.id, kin: kinLabel2757(p) });
        __clean();
      }
      return out;
    });
    const old = 'Партнёр приготовил небольшой сюрприз';
    check(w1.every(w => w.h2 === 'Неожиданный знак внимания'), '1. заголовок окна прежний', w1[0]);
    check(BASE ? false : w1.every(w => w.text.includes(w.name + ' · ' + w.kin.toLowerCase())), '1. под заголовком — «Имя · роль» (kinLabel2757)', w1.slice(0, 3).map(w => [w.name, w.kin, w.text]));
    check(BASE ? false : w1.every(w => w.text.includes(w.name) && !w.text.includes(old) && !/[{}]/.test(w.text)), '1. в окне назван сюрприз, а не «небольшой сюрприз»', w1.slice(0, 3).map(w => w.text));
    check(BASE ? false : new Set(w1.map(w => w.id)).size >= 14, '1. сюрпризы разные: не меньше 14 разных из 24', [...new Set(w1.map(w => w.id))]);
    check(BASE ? false : w1.every(w => w.opts.length === 4 && w.opts[0] === 'Обнять и поблагодарить' && /^Ответить тем же/.test(w.opts[1]) && (w.opts[2] === 'Сказать, что было не обязательно' || /^Сказать честно про /.test(w.opts[2])) && w.opts[3] === 'Сделать вид, что не заметили'), '1. четыре кнопки по смыслу', w1[0].opts);
    check(BASE ? false : w1.filter(w => w.g === 'f').every(w => !new RegExp(w.name + ' (принёс|починил|купил|нарисовал|сварил|испёк|приготовил|заварил|взял|позвал|оставил|собрал|подарил|записал|накрыл|устроил)(\\s|$)').test(w.text)), '1. у партнёрши — женский род', w1.filter(w => w.g === 'f').slice(0, 3).map(w => w.text));
    check(BASE ? false : w1.filter(w => w.g === 'm').every(w => !new RegExp(w.name + ' (принесла|починила|купила|нарисовала|сварила|испекла|приготовила|заварила|взяла|позвала|оставила|собрала|подарила|записала|накрыла|устроила)(\\s|$)').test(w.text)), '1. у партнёра — мужской род');

    // 2. Стадия
    const st2 = await pg.evaluate(() => {
      const res = { a: [], t: [], m: [], kin: {} };
      for (const stg of ['a', 't', 'm']) for (let i = 0; i < 60; i++) { const { p, q } = __sur({ stage: stg, years: 3 }); res[stg].push(q.sur27522?.id); res.kin[stg] = kinLabel2757(p); __clean(); }
      const only = surprises27522.filter(x => x.st === 'tm').map(x => x.id);
      return { ...res, only, tmShare: res.t.filter(i => only.includes(i)).length, aShare: res.a.filter(i => only.includes(i)).length };
    });
    check(BASE ? false : st2.aShare === 0 && st2.tmShare > 0, '2. врозь — нет «дома» сюрпризов (велосипед, перекраска кухни, химчистка); вместе — есть', { a: st2.aShare, t: st2.tmShare });
    check(BASE ? false : st2.kin.m !== st2.kin.a && /Муж|Жена/.test(st2.kin.m), '2. роль в браке и врозь разная', st2.kin);

    // 3. Повод
    const oc = await pg.evaluate(() => {
      const res = {}, cnt = (label, o, n = 24) => {
        let hit = 0, leads = [], ids = [];
        for (let i = 0; i < n; i++) { const { p, q } = __sur(o); const sr = q?.sur27522; if (sr?.o === label) hit++; leads.push(sr?.lead); ids.push([sr?.id, sr?.o]); __clean(); }
        return { hit, n, lead: leads.find(x => x), ids: ids.slice(0, 4) };
      };
      const m0 = s.clock.month; s.birthMonth = s.clock.month; res.b = cnt('b', { years: 0 });
      s.birthMonth = (s.clock.month + 5) % 12; res.noB = cnt('b', { years: 0 });
      res.a = (() => { let hit = 0; const ids = []; for (let i = 0; i < 24; i++) { const { p, q } = __sur({ years: 4, fn: p => { s.clock.month = Math.floor(h27522(p.id + '|anniv') * 12); } }); if (q.sur27522.o === 'a') { hit++; ids.push(q.sur27522.id, q.sur27522.lead); } __clean(); } s.clock.month = m0; return { hit, ids: ids.slice(0, 4) }; })();
      s.illness = { left: 3 }; res.i = cnt('i', { years: 0 }); delete s.illness;
      s.log.unshift({ age: s.age, year: s.year, month: s.clock.month, title: 'Смерть близкого', text: 'x', tag: 'Утрата' }); res.l = cnt('l', { years: 0 }); s.log.shift();
      res.q = cnt('q', { years: 0, fn: p => remember(p, 'Ссора из-за пустяка') });
      const prev = s.time276; s.time276 = { ...(s.time276 || {}), strain: 2 }; res.t = cnt('t', { years: 0 }); s.time276 = prev;
      res.p = cnt('p', { years: 0 });
      return res;
    });
    check(BASE ? false : oc.b.hit >= 18 && /день рождения/.test(oc.b.lead || ''), '3. ваш день рождения — повод сюрприза («Сегодня ваш день рождения»)', oc.b);
    check(BASE ? false : oc.noB.hit === 0, '3. не в месяц рождения — не день рождения', oc.noB);
    check(BASE ? false : oc.a.hit >= 14, '3. годовщина (год совпал, годы вместе ≥ 1) — повод', oc.a);
    check(BASE ? false : oc.i.hit >= 10 && /нездоровы/.test(oc.i.lead || ''), '3. болезнь — повод («Вы всё ещё нездоровы»)', oc.i);
    check(BASE ? false : oc.l.hit >= 10 && /потер/.test(oc.l.lead || ''), '3. потеря — повод', oc.l);
    check(BASE ? false : oc.q.hit >= 9 && /поссорились/.test(oc.q.lead || ''), '3. недавняя ссора — повод', oc.q);
    check(BASE ? false : oc.t.hit >= 9 && /тяжёлой/.test(oc.t.lead || ''), '3. тяжёлая неделя (перегрузка 276) — повод', oc.t);
    check(BASE ? false : oc.p.hit === 24 && !oc.p.lead, '3. без повода — просто так, без вводной строки', oc.p);

    // 3b. Тексты привязаны к поводу: день рождения → именно «дни рождения» из данных, болезнь → именно «болезненные»
    const link = await pg.evaluate(() => {
      const out = {};
      const test = (label, setup, undo) => {
        setup(); const ids = [];
        for (let i = 0; i < 30; i++) { const { q } = __sur({}); ids.push([q.sur27522?.id, q.sur27522?.o]); __clean(); }
        undo && undo();
        out[label] = ids.filter(([id, o]) => { const it = surprises27522.find(x => x.id === id); return it && !String(it.o || 'p').includes(o); }).length;
      };
      test('b', () => { s.birthMonth = s.clock.month; });
      test('i', () => { s.illness = { left: 3 }; }, () => { delete s.illness; });
      return out;
    });
    check(BASE ? false : link.b === 0 && link.i === 0, '3. сюжет подходит поводу (id сюрприза разрешён для повода)', link);

    // 4. Интересы, питомец, дети, машина, мама
    const per = await pg.evaluate(() => {
      const out = { badTag: 0, total: 0, byTag: {}, nopet: 0 };
      s.birthMonth = (s.clock.month + 5) % 12;
      const check1 = (o, tag) => {
        let n = 0;
        for (let i = 0; i < 40; i++) {
          const { p, q } = __sur(o); const sr = q?.sur27522; if (!sr) continue; out.total++;
          const it = surprises27522.find(x => x.id === sr.id);
          if (it && !eligible27522(it, sr.o, { stage: stage27522(p), season: season27522(), years: years27522(p), tags: tags27522(p) })) out.badTag++;
          if (tag && it?.n === tag) n++;
          __clean();
        }
        out.byTag[tag || 'any'] = n;
      };
      check1({ interests: ['music'] }, 'music'); check1({ interests: ['photo'] }, 'photo'); check1({ interests: ['cooking'] }, 'cook');
      check1({}, null);
      // нет питомца, детей, машины — таких сюрпризов нет
      const noExt = []; for (let i = 0; i < 60; i++) { const { q } = __sur({}); const it = surprises27522.find(x => x.id === q.sur27522?.id); if (it && /pet|dog|cat|kid|car|bike|mother/.test(it.n || '')) noExt.push(it.id); __clean(); }
      out.noExt = noExt;
      return out;
    });
    check(BASE ? false : per.total > 0 && per.badTag === 0, '4. любой выбранный сюрприз подходит человеку и жизни (теги, сезон, страна, годы вместе)', per);
    check(BASE ? false : per.byTag.music > 0 || per.byTag.photo > 0 || per.byTag.cook > 0, '4. интересы партнёра выбирают сюрприз (музыка, фото, кулинария)', per.byTag);
    check(BASE ? false : per.noExt.every(i => i === 'momspie') || !per.noExt.length, '4. без питомца, детей и машины сюрпризов про них нет', per.noExt);
    const ext = await pg.evaluate(() => {
      s.pets = s.pets || []; const dog = { id: 'dog1', name: 'Бим', kind: 'dog', alive: true, bond: 70, notes: [] };
      s.pets.push(dog); try { petHousehold183(dog); } catch (e) {}
      const ids = []; for (let i = 0; i < 60; i++) { const { q } = __sur({}); ids.push(q.sur27522?.id); __clean(); }
      s.pets = s.pets.filter(x => x.id !== 'dog1');
      return { ids: [...new Set(ids)], home: typeof petAtHome183 === 'function' ? petAtHome183(dog) : null };
    });
    check(BASE ? false : !ext.home || ext.ids.some(i => ['dogwalk', 'vet'].includes(i)), '4. есть собака дома — появляется сюрприз про неё', ext);

    // 5. Кнопки и последствия: прежние
    const cons = await pg.evaluate(() => {
      const out = [];
      const orig = Math.random;
      for (const opt of [1, 2, 3, 4]) for (const primary of [true, false]) {
        const { p, q } = __sur({});
        p.inner.affection = 50; p.inner.strain = 50; p.inner.trust = 50; p.memories = [];
        const w = __open(q);
        Math.random = () => primary ? 0.0001 : 0.9999;
        try { __click(new RegExp('^' + [/Обнять/, /Ответить тем же/, /Сказать, что/, /Сделать вид/][opt - 1].source)); } finally { Math.random = orig; }
        out.push({ opt, primary, choice1: q.commits?.at(-1)?.choice, outcome: q.outcome, aff: p.inner.affection, str: p.inner.strain, mem: p.memories.slice(-1)[0] || '', status: q.status, n: s.log.filter(e => e.title === 'Неожиданный знак внимания' && e.age === s.age).length, text: s.log.find(e => e.title === 'Неожиданный знак внимания')?.text || '' });
        __clean();
      }
      return out;
    });
    const exp = o => o.opt <= 2 ? (o.primary ? { aff: 53, str: 49 } : { aff: 51, str: 49 }) : (o.primary ? { aff: 50, str: 51 } : { aff: 50, str: 52 });
    check(cons.every(o => o.aff === exp(o).aff && o.str === exp(o).str), '5. последствия те же, что у «Ответить»/«Промолчать»: тепло и напряжение', cons.map(o => [o.opt, o.primary, o.aff, o.str]));
    check(cons.every(o => o.choice1 === (o.opt <= 2 ? 'E0057_C01' : 'E0057_C02') && o.outcome === 'E0057_C0' + (o.opt <= 2 ? 1 : 2) + (o.primary ? '_primary' : '_alternative') && o.status === 'resolved'), '5. кнопки 1–2 = E0057_C01, 3–4 = E0057_C02; исходы как раньше', cons.map(o => [o.opt, o.choice, o.outcome]));
    check(cons.every(o => /сюрприз/.test(o.mem)), '5. память человека прежняя («… небольшой сюрприз»)', cons.map(o => o.mem));
    // 6. Итог: одна запись с деталью, по смыслу кнопки
    const entries = await pg.evaluate(() => {
      const out = [];
      for (const opt of [1, 2, 3, 4]) for (const primary of [true, false]) {
        const { p, q } = __sur({ fn: p => { p.inner.strain = 20; } });
        const head = s.log[0];
        const offered = s.log.filter(e => e.title === 'Неожиданный знак внимания').length;
        __open(q); const sr = q.sur27522;
        const orig = Math.random; Math.random = () => primary ? 0.0001 : 0.9999;
        try { __click(new RegExp('^' + [/Обнять/, /Ответить тем же/, /Сказать, что/, /Сделать вид/][opt - 1].source)); } finally { Math.random = orig; }
        const added = []; for (const e of s.log) { if (e === head) break; added.push(e); }
        const mine = added.filter(e => e.title === 'Неожиданный знак внимания');
        out.push({ opt, primary, n: mine.length, text: mine[0]?.text || '', t: sr?.t, ok: sr?.ok, slip: sr?.slip, reply: sr?.reply, all: added.map(e => e.title) });
        __clean();
      }
      return out;
    });
    check(BASE ? false : entries.every(e => e.n === 1), '6. итог — одна запись «Неожиданный знак внимания»', entries.map(e => [e.opt, e.n, e.all]));
    check(BASE ? false : entries.every(e => e.text.startsWith(e.t + '.')), '6. запись начинается с сюрприза (деталь есть)', entries.slice(0, 2).map(e => e.text));
    check(BASE ? false : entries.filter(e => e.opt === 1 && e.primary).every(e => e.text.includes(e.ok) && /Вы обнимаете/.test(e.text)) && entries.filter(e => e.opt === 1 && !e.primary).every(e => e.text.includes('хотя ' + e.slip)), '6. «Обнять»: хороший исход — что дальше; неровный — «хотя …»', entries.filter(e => e.opt === 1).map(e => e.text));
    check(BASE ? false : entries.filter(e => e.opt === 2 && e.primary).every(e => e.text.includes('отвечаете тем же: ' + e.reply)) && entries.filter(e => e.opt === 2 && !e.primary).every(e => /наспех/.test(e.text)), '6. «Ответить тем же»: ответный жест назван', entries.filter(e => e.opt === 2).map(e => e.text));
    check(BASE ? false : entries.filter(e => e.opt >= 3).every(e => /не обязательно|не заметили/.test(e.text)) && entries.every(e => !/[{}]/.test(e.text)), '6. «Не обязательно» / «Не заметили»: по смыслу кнопки, без шаблонных скобок', entries.filter(e => e.opt >= 3).map(e => e.text));
    check(BASE ? false : entries.every(e => !/\b(ты|тебя|тебе)\b/i.test(e.text.replace(/«[^»]*»/g, ''))), '6. тексты на «вы»', entries.map(e => e.text));

    // 7. Ожидают ответа: пункт и то же окно из него; зерно, без случайных чисел
    const det = await pg.evaluate(() => {
      const usedPre = JSON.stringify(s.sur27522?.used || []);
      const { p, q } = __sur({});
      const item = decisionItems24().find(i => i.ref?.id === q.id);
      const w1 = __open(q), w2 = __open(q);
      const keep = JSON.stringify(q.sur27522), used = JSON.stringify(s.sur27522);
      let n = 0; const r0 = Math.random; Math.random = () => { n++; return r0(); };
      delete q.sur27522; s.sur27522.used = JSON.parse(usedPre);
      let again; try { again = ensure27522(q); } finally { Math.random = r0; }
      __clean();
      return { item: !!item, same: w1.text === w2.text, rnd: n, repeat: JSON.stringify(again) === keep };
    });
    check(det.item && det.same, '7. пункт в «Ожидают ответа», окно открывается одинаково', det);
    check(BASE ? false : det.rnd === 0 && det.repeat, '7. сюрприз выбран по зерну жизни: случайные числа игры не тратятся, тот же выбор при повторе', det);

    // 8. Старое сохранение: предложение без сюрприза
    const oldSave = await pg.evaluate(() => {
      const { p, q } = __sur({}); delete q.sur27522;
      const w = __open(q);
      const r = { has: !!q.sur27522, text: w.text, ok: w.opts.length === 4 };
      const rr = Math.random; Math.random = () => 0.0001; try { __click(/^Обнять/); } finally { Math.random = rr; }
      r.res = q.status; r.n = s.log.filter(e => e.title === 'Неожиданный знак внимания' && e.text.includes(q.sur27522?.t || '#')).length;
      __clean(); return r;
    });
    check(BASE ? false : oldSave.has && oldSave.ok && oldSave.res === 'resolved' && oldSave.n === 1, '8. старое предложение без сюрприза: сюрприз выбирается при открытии, итог одной записью', oldSave);

    // 9. Четыре других окна
    const ex = await pg.evaluate(() => {
      const out = {};
      const clear = () => { const st = catalogState245(); st.events.forEach(q => { if (q.status === 'offered') q.status = 'expired'; }); st.cooldowns = {}; s.clock.ticks += 1; __clean(); };
      const orig = {}; for (const id of ['E0052', 'E0081', 'E0096', 'E0098']) orig[id] = catalog245.events.find(e => e.id === id).text;
      s.people = s.people.filter(x => x.role !== 'Партнер'); const pr = __mk('Партнер', 70, 'f', 33); pr.cohabit = true;
      clear(); let q = catalogOffer245('E0052', { person: pr.id, oldChores: 0.3 }); out.e52 = q ? __open(q) : null;
      s.pets = s.pets || []; const dog = { id: 'dogx', name: 'Бим', kind: 'dog', alive: true, bond: 70, notes: [] }; s.pets.push(dog); try { petHousehold183(dog); } catch (e) {}
      clear(); q = catalogOffer245('E0081', { pet: dog.id, training: 1 }); out.e81 = q ? __open(q) : null;
      const fr = __mk('Друг', 70, 'f', 30); 
      clear(); q = catalogOffer245('E0096', { person: fr.id }); out.e96 = q ? __open(q) : null; out.e96log = q && s.log.find(e => e.title === 'Друг пропустил важную встречу')?.text;
      clear(); q = catalogOffer245('E0098', { person: fr.id }); out.e98 = q ? __open(q) : null;
      __clean();
      out.restored = ['E0052', 'E0081', 'E0096', 'E0098'].every(id => catalog245.events.find(e => e.id === id).text === orig[id]);
      out.names = { pr: pr.name, fr: fr.name };
      return out;
    });
    check(BASE ? false : ex.e52 && /приходится слишком много домашних дел: [а-яё ,\-—]+\./.test(ex.e52.text) && ['Предложить разделить дела поровну', 'Обсудить', 'Игнорировать'].every(l => ex.e52.opts.some(o => o.startsWith(l))), '9. E0052: названы дела, кнопки те же', ex.e52);
    check(BASE ? false : ex.e81 && /Бим: команда .+ наконец получилась/.test(ex.e81.text) && ex.e81.opts.includes('Похвалить') && ex.e81.opts.includes('Заниматься'), '9. E0081: названа команда и питомец, кнопки те же', ex.e81);
    check(BASE ? false : ex.e96 && ex.e96.text.includes(ex.names.fr + ' не пришла ') && /«[^»]+»/.test(ex.e96.text) && ex.e96.opts.includes('Поговорить') && ex.e96.opts.includes('Обидеться'), '9. E0096: куда не пришёл и что написал, кнопки те же', ex.e96);
    check(BASE ? false : ex.e98 && /предлагает вместе .+ — .+\. Организацию она берёт на себя; от вас потребуется .+\./.test(ex.e98.text) && !/небольшой проект/.test(ex.e98.text) && ex.e98.opts.includes('Нет'), '9. E0098: назван проект, род подруги', ex.e98);
    check(BASE ? false : ex.restored, '9. текст каталога после показа прежний (подмена только на время окна)');

    // 9b. E0098: проект по профессии друга и навыкам героя; итог проекта
    const pj = await pg.evaluate(() => {
      const out = { ids: new Set(), bake: 0, bakeN: 0, askPhoto: 0, windows: [], acc: null, done: null };
      s.people = s.people.filter(x => x.role !== 'Друг');
      const mkFriend = (occ, g = 'm') => { const f = __mk('Друг', 70, g, 30); f.occupation = occ; return f; };
      const clear = () => { const st = catalogState245(); st.events.forEach(q => { if (q.status === 'offered') q.status = 'expired'; }); st.cooldowns = {}; s.clock.ticks += 1; __clean(); };
      for (let i = 0; i < 40; i++) { const f = mkFriend(['Пекарь', 'Графический дизайнер', 'Разработчик игр', 'Столяр', 'Учитель', 'Копирайтер', 'Бариста', 'Врач общей практики'][i % 8], i % 2 ? 'f' : 'm'); clear(); const q = catalogOffer245('E0098', { person: f.id }); if (!q) continue; const w = __open(q); out.ids.add(q.proj27522?.id); out.windows.push({ occ: f.occupation, id: q.proj27522?.id, text: w.text, opts: w.opts, name: f.name }); }
      out.ids = [...out.ids];
      for (const w of out.windows) { const pr = projects27522.find(x => x.id === w.id); if (/Пекарь|Бариста/.test(w.occ)) { out.bakeN++; if (pr && pr.n && /bake/.test(pr.n)) out.bake++; } }
      // навык героя: фото → просьба про съёмку
      s.hobbies.photo = Object.assign(s.hobbies.photo || { interest: 70 }, { sessions: 8, skill: 30 });
      const f2 = mkFriend('Пекарь', 'm'); let ph = 0, n = 0; for (let i = 0; i < 30; i++) { clear(); const q = catalogOffer245('E0098', { person: f2.id }); if (!q) continue; __open(q); n++; if (/снять|снимать|снимк|фотограф/.test(q.proj27522?.ask || '')) ph++; delete s.sur27522?.projUsed; }
      out.askPhoto = ph; out.askN = n;
      // принять проект и дойти до итога
      const f3 = mkFriend('Столяр', 'f'); clear(); s.clock.fatigue = 10; delete s.director277;
      const q = catalogOffer245('E0098', { person: f3.id }); __open(q);
      const pn = q.proj27522?.p;
      const r0 = Math.random; Math.random = () => 0.0001; try { __click(/^Согласиться/); } finally { Math.random = r0; }
      out.acc = { status: q.status, log: s.log.find(e => e.title === 'Друг зовёт в совместный проект')?.text, pn, due: q.due - s.clock.ticks };
      __clean(); for (let m = 0; m < 4; m++) { s.clock.fatigue = 10; __month(); }
      const fin = s.log.find(e => e.title === 'Совместный проект завершён');
      out.done = { text: fin?.text, name: f3.name, status: q.status, done: q.proj27522?.done, part: q.proj27522?.part, mem: f3.memories.slice(-2) };
      return out;
    });
    check(BASE ? false : pj.ids.length >= 15, '9b. E0098: проекты разные (15+ разных из 40)', pj.ids);
    check(BASE ? false : pj.bakeN > 0 && pj.bake / pj.bakeN >= .5, '9b. E0098: у пекаря и бариста чаще проект про еду и пекарню', { bake: pj.bake, n: pj.bakeN });
    check(BASE ? false : pj.askPhoto >= 5, '9b. E0098: у героя с навыком фото чаще просят снимать', { photo: pj.askPhoto, n: pj.askN });
    check(BASE ? false : pj.windows.every(w => w.text.includes(w.name + ' предлагает вместе ') && /от вас потребуется/.test(w.text) && ['Согласиться', 'Нет'].every(l => w.opts.some(o => o.startsWith(l)))), '9b. E0098: окно называет проект и что нужно от вас; кнопки «Согласиться» и «Нет» прежние', pj.windows[0]);
    check(BASE ? false : pj.acc.status === 'scheduled' && pj.acc.due === 2 && pj.acc.log.includes('Проект — ' + pj.acc.pn), '9b. E0098: «Согласиться» — прежнее расписание (2 месяца), в записи назван проект', pj.acc);
    check(BASE ? false : pj.done.text && (pj.done.text === pj.done.name + ' · ' + pj.done.done + '.' || pj.done.text === pj.done.name + ' · ' + pj.done.part + '.') && !/За два месяца/.test(pj.done.text), '9b. E0098: итог проекта — что получилось (запись «Совместный проект завершён»)', pj.done);

    // 10a. Вкусы героя: промах и память
    const ts = await pg.evaluate(() => {
      const out = {};
      delete s.tastes27522; let n0 = 0; const r0 = Math.random; Math.random = () => { n0++; return r0(); };
      let l1; try { l1 = tastes27522q(); } finally { Math.random = r0; }
      out.tastes = { n: l1.length, like: l1.filter(x => x.like).length, no: l1.filter(x => !x.like).length, same: tastes27522q() === l1, rnd: n0 };
      out.line = tastesLine27522();
      const dv = typeof dossierView87 === 'function' ? dossierView87() : ''; out.dossier = /Что вы любите/.test(dv) && /Не выносит/.test(dv);
      // промах: лук не выносите, новый партнёр
      s.tastes27522 = [{ id: 'onion', like: false }, { id: 'jazz', like: true }, { id: 'cheese', like: true }];
      const mk = (aff, yrs, stage) => __sur({ stage, years: yrs, fn: p => { p.inner.affection = aff; p.inner.trust = aff; p.inner.strain = 20; } });
      let miss = null;
      for (let i = 0; i < 150 && !miss; i++) { const x = mk(40, 0, 'a'); if (x.q.sur27522?.miss) { miss = x; } else __clean(); }
      out.found = !!miss;
      if (miss) {
        const { p, q } = miss, w = __open(q);
        out.win = { text: w.text, opts: w.opts, miss: q.sur27522.miss };
        const aff0 = p.inner.affection, str0 = p.inner.strain;
        Math.random = () => 0.0001; try { __click(/^Сказать честно про лук/); } finally { Math.random = r0; }
        out.after = { aff: p.inner.affection - aff0, str: p.inner.strain - str0, known: p.tasteKnown27522, mem: p.memories.slice(-2), log: s.log.find(e => e.title === 'Неожиданный знак внимания')?.text, choice: q.commits?.at(-1)?.choice };
        __clean();
        // тот же человек больше не промахивается луком
        let again = 0, tried = 0; for (let i = 0; i < 60; i++) { const st = catalogState245(); st.events.forEach(x => { if (x.status === 'offered') x.status = 'expired'; }); st.cooldowns = {}; s.clock.ticks++; const q2 = catalogOffer245('E0057', { person: p.id }); if (!q2) continue; tried++; if (q2.sur27522?.miss?.id === 'onion') again++; q2.status = 'expired'; }
        out.again = { again, tried };
      }
      // молчаливый ответ ничему не учит
      let quiet = null; for (let i = 0; i < 150 && !quiet; i++) { const x = mk(40, 0, 'a'); if (x.q.sur27522?.miss) quiet = x; else __clean(); }
      if (quiet) { __open(quiet.q); Math.random = () => 0.0001; try { __click(/^Обнять и поблагодарить/); } finally { Math.random = r0; } out.quiet = { known: quiet.p.tasteKnown27522 || [], log: s.log.find(e => e.title === 'Неожиданный знак внимания')?.text }; __clean(); }
      // близкий знает лучше: доля промахов
      const rate = (aff, yrs, stage) => { let miss = 0, n = 0; for (let i = 0; i < 120; i++) { const { q } = mk(aff, yrs, stage); if (!q) continue; n++; const it = surprises27522.find(x => x.id === q.sur27522?.id); if (q.sur27522?.miss) miss++; __clean(); delete s.sur27522.used; } return miss / Math.max(1, n); };
      out.rateNew = rate(40, 0, 'a'); out.rateClose = rate(95, 8, 'm');
      return out;
    });
    check(BASE ? false : ts.tastes.n >= 3 && ts.tastes.n <= 8 /* 275.67: с 292/275.53 к 3–6 своим вкусам — 1–2 музыкальных довеском */ && ts.tastes.like >= 1 && ts.tastes.no >= 1 && ts.tastes.same && ts.tastes.rnd === 0, '10a. вкусы героя: 3–6, есть любимое и нелюбимое, заводятся один раз без случайных чисел', ts.tastes);
    check(BASE ? false : /Любит: .+/.test(ts.line) && /Не выносит: .+/.test(ts.line) && ts.dossier, '10a. вкусы видны в «Досье»: «Любит: … · Не выносит: …»', { line: ts.line, dossier: ts.dossier });
    check(BASE ? false : ts.found && /Лук вы терпеть не можете|Только лук вы не любите|Лук — как раз то, что вы не выносите/.test(ts.win?.text || '') && ts.win.opts[2] === 'Сказать честно про лук', '10a. промах: в окне «Лук вы терпеть не можете…», кнопка «Сказать честно про лук»', ts.win);
    check(BASE ? false : ts.after && ts.after.aff === -1 && ts.after.str === 1 && ts.after.known?.includes('onion') && ts.after.mem.some(m => /не любите лук/.test(m)) && /запоминает/.test(ts.after.log || '') && ts.after.choice === 'E0057_C02', '10a. честный ответ: близость −1, напряжение как у «Промолчать», человек запоминает («не любите лук»)', ts.after);
    check(BASE ? false : ts.again && ts.again.tried > 20 && ts.again.again === 0, '10a. запомнил — больше не промахивается луком', ts.again);
    check(BASE ? false : ts.quiet && !ts.quiet.known.includes('onion') && /ничего не говоря про лук/.test(ts.quiet.log), '10a. молчаливая благодарность ничему не учит', ts.quiet);
    check(BASE ? false : ts.rateNew > ts.rateClose * 1.5 && ts.rateNew > .03, '10a. малознакомые промахиваются чаще близких и давних', { new: ts.rateNew, close: ts.rateClose });

    check(BASE ? true : !errors.length && !(await pg.evaluate(() => window.__errors27522 || [])).length, 'страница: без ошибок', errors.slice(0, 3));
    await ctx.close();
  }

  // ---------- 10. Сезон и страна: север, юг, тропики ----------
  for (const [cc, label] of [['ru', 'север'], ['au', 'юг'], ['th', 'тропики']]) {
    const { pg, ctx, errors } = await page(browser, { seed: 2753 });
    await born(pg, cc, '18');
    await pg.evaluate(() => { s.age = 34; s.cash = 1e7; s.birthMonth = (s.clock.month + 5) % 12; for (let i = 0; i < 2; i++) __month(); });
    await setup(pg);
    const r = await pg.evaluate(() => {
      const out = { bad: [], seen: new Set(), win: 0, sum: 0 };
      for (let m = 0; m < 12; m++) {
        s.clock.month = m; s.birthMonth = (m + 5) % 12;
        for (let i = 0; i < 6; i++) {
          const { p, q } = __sur({}); const sr = q?.sur27522; if (!sr) { out.bad.push('нет сюрприза ' + m); continue; }
          const it = surprises27522.find(x => x.id === sr.id), sea = season27522(); out.seen.add(sr.id);
          if (it.se && !it.se.includes(String(sea))) out.bad.push([sr.id, m, sea]);
          if (it.cc && !it.cc.includes(s.country)) out.bad.push([sr.id, 'страна']);
          if (/winterBalcony/.test(sr.id)) out.win++;
          __clean();
        }
      }
      out.seen = [...out.seen]; out.seasons = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map(m => { s.clock.month = m; return season27522(); });
      return out;
    });
    check(BASE ? false : !r.bad.length, '10. ' + label + ': сезон и страна сюрприза совпадают с данными', r.bad.slice(0, 5));
    if (cc === 'th') check(BASE ? false : r.seasons.every(x => x === 2) && r.win === 0, '10. тропики: «зимнего» балкона нет, сезон всегда лето', r.seasons);
    if (cc === 'au') check(BASE ? false : r.seasons[0] === 2 && r.seasons[6] === 0, '10. юг: январь — лето, июль — зима', r.seasons);
    if (cc === 'ru') check(BASE ? false : r.seasons[0] === 0 && r.seasons[6] === 2, '10. север: январь — зима, июль — лето', r.seasons);
    check(BASE ? false : r.seen.length >= 12, '10. ' + label + ': за год разные сюрпризы (12+)', r.seen.length);
    if (cc !== 'ru') check(BASE ? false : !r.seen.includes('ruDumplings'), '10. ' + label + ': «пельмени» только в России', r.seen);
    if (cc === 'th') check(BASE ? false : r.seen.includes('thMango') || r.seen.includes('tropicFan'), '10. Таиланд: местный сюрприз встречается', r.seen);
    check(BASE ? true : !errors.length, '10. ' + label + ': без ошибок страницы', errors.slice(0, 3));
    await ctx.close();
  }

  // ---------- 11. 24 месяца ----------
  {
    const { pg, ctx, errors } = await page(browser, { seed: 2754 });
    await born(pg, 'es', '18');
    /* 292: зерно жизни (visualSeed33) берётся от Date.now — без него шлюз пропускал то 24, то 12 сюрпризов, и проверка
       мигала и на базе (зерно 4: 14 сюрпризов, 12 разных). Фиксируем зерно: 24 сюрприза, 21 разный (база и 292). */
    await pg.evaluate(() => { s.visualSeed33 = 'fix-3'; delete s.tastes27522; });
    await pg.evaluate(() => { s.age = 34; s.cash = 1e7; s.birthMonth = 3; for (let i = 0; i < 2; i++) __month(); });
    await setup(pg);
    const r = await pg.evaluate(() => {
      s.people = s.people.filter(x => x.role !== 'Партнер');
      const p = __mk('Партнер', 70, 'f', 33); p.cohabit = true; p.married = true; p.partnerSince = s.year - 5;
      const res = { ids: [], texts: [], nan: [], n: 0, hist: [] };
      for (let m = 0; m < 24; m++) {
        const st = catalogState245(); st.events.forEach(q => { if (q.status === 'offered') q.status = 'expired'; }); st.cooldowns = {};
        p.country = s.country; p.city18 = residenceCity(); /* 275.70: семья героя могла переехать (ход жизни зависит от зерна) — партнёр рядом, иначе сюрприз не к месту */
        const q = catalogOffer245('E0057', { person: p.id });
        if (q) { __open(q); const k = [/^Обнять/, /^Ответить тем же/, /^Сказать, что/, /^Сделать вид/][m % 4]; __click(k); res.ids.push(q.sur27522?.id); res.n++; }
        res.hist.push((s.log.filter(e => e.title === 'Неожиданный знак внимания')).length);
        __clean(); __month();
        for (const k of ['cash', 'health', 'happy']) if (typeof s[k] === 'number' && !Number.isFinite(s[k])) res.nan.push(k);
        for (const k of Object.keys(p.inner)) if (!Number.isFinite(p.inner[k])) res.nan.push('inner.' + k);
      }
      res.texts = s.log.filter(e => e.title === 'Неожиданный знак внимания').map(e => e.text);
      res.err = window.__errors27522 || [];
      return res;
    });
    check(r.n >= 12 && !r.nan.length /* 275b: со шлюзом 277b каталог пропускает не каждое предложение */, '11. 24 месяца: сюрпризы и ответы без NaN', { n: r.n, nan: r.nan });
    check(BASE ? false : new Set(r.ids).size >= 14, '11. 24 сюрприза подряд почти не повторяются (14+ разных)', r.ids);
    check(BASE ? false : r.ids.every((id, i) => !r.ids.slice(Math.max(0, i - 1), i).includes(id)), '11. один и тот же сюрприз не идёт два раза подряд', r.ids);
    check(BASE ? false : r.texts.length >= 10 && r.texts.every(t => !/[{}]|небольшой сюрприз/.test(t)), '11. записи «Истории» конкретные (записей ≥ 10; их ограничивает режиссёр 277a)', r.texts.slice(0, 3));
    check(BASE ? true : !errors.length && !r.err.length, '11. без ошибок страницы', errors.concat(r.err).slice(0, 3));
    await ctx.close();
  }

  // ---------- 12. Совместные проекты у коллег (circles48 + content32) ----------
  {
    const { pg, ctx, errors } = await page(browser, { seed: 2755 });
    await born(pg, 'ru', '18');
    await pg.evaluate(() => { s.age = 30; s.cash = 1e7; for (let i = 0; i < 2; i++) __month(); });
    const r = await pg.evaluate(() => {
      const out = {};
      const PLACE = 'Разбор рабочей практики';
      const noEntry = professions16.filter(p => !projectCatalog32[p.id]).map(p => p.id);
      out.noEntry = noEntry;
      out.bad = professions16.filter(p => (projectCatalog32[p.id] || '').split('|').length !== 3).map(p => p.id);
      const setJob = id => { const prof = professions16.find(p => p.id === id); s.job = { title: prof.title, employer: 'Плотницкий двор', professionId: prof.id, salary: c().wage, tenure: 1, format: 'office', language: country16[s.country][0], allowedCountries: [s.country], workplace: { country: s.country, city: residenceCity(), area: 'center' } }; const co = company18(); co.months = 12; co.performance = 50; return co; };
      const co = setJob('socialworker');
      // projectMenu32: те же три названия
      if ($('#modal').open) closeModal(); projectMenu32();
      out.menu = __btn().slice(0, 4); out.menuHints = [...document.querySelectorAll('#modal .options button')].map(b => b.textContent).slice(0, 3);
      closeModal();
      const sc = circleScopes48()[0];
      const x = circles48(); x.invitations = []; const rec = circleRecord48(sc); rec.lastInvite = -100;
      // 373: с 278 circleInvite48 не заводит нового коллегу (circleEncounter48 молчит на время выбора) — круг заполняет месяц.
      if (!rec.roster.length) circleEncounter48(sc);
      const q = circleInvite48(sc, 'project');
      out.q = q && { project: q.project, text: q.text, why: q.why27522, success: q.success };
      if (!q) return out;
      const p = living(q.person); p.inner.trust = 50; p.inner.strain = 40;
      circleEventMenu48(q.id);
      out.card = { text: $('#modal').innerText, btns: __btn() };
      // принять, довести до конца: успех
      const ok = circleRespond48(q.id, 'accept'); out.accepted = ok;
      const t = s.clock.tasks.find(t => t.id === q.task);
      q.roll = 0;
      const trust0 = p.inner.trust, str0 = p.inner.strain, perf0 = co.performance, head = s.log[0];
      t.progress = t.duration; finishTask(t);
      const added = []; for (const e of s.log) { if (e === head) break; added.push(e); }
      out.win = { status: q.status, ok: q.successful, dTrust: p.inner.trust - trust0, dStrain: p.inner.strain - str0, dPerf: co.performance - perf0, entries: added.filter(e => e.title === q.title).map(e => e.text), gain: circleGain27522(q), expected: projDone27522[q.project] };
      // неудача
      x.invitations = []; rec.lastInvite = -100; s.clock.ticks += 12;
      const q2 = circleInvite48(sc, 'project'); const p2 = living(q2.person); p2.inner.trust = 50; p2.inner.strain = 40;
      circleRespond48(q2.id, 'accept'); const t2 = s.clock.tasks.find(t => t.id === q2.task); q2.roll = 0.99;
      const tr1 = p2.inner.trust, pf1 = co.performance, head2 = s.log[0];
      t2.progress = t2.duration; finishTask(t2);
      const added2 = []; for (const e of s.log) { if (e === head2) break; added2.push(e); }
      out.lose = { ok: q2.successful, dTrust: p2.inner.trust - tr1, dPerf: co.performance - pf1, entries: added2.filter(e => e.title === q2.title).map(e => e.text), project: q2.project };
      out.placeholder = [q, q2].some(z => z.project === PLACE) || /Разбор рабочей практики/.test(out.card.text);
      // другие профессии: приглашение на любой профессии — не заглушка
      const seen = new Set(); const inv = [];
      for (const prof of professions16.slice(0, 98)) { setJob(prof.id); const sc3 = circleScopes48()[0]; if (!sc3) continue; const xx = circles48(); xx.invitations = []; circleRecord48(sc3).lastInvite = -100; if (!circleRecord48(sc3).roster.length) circleEncounter48(sc3); const z = circleInvite48(sc3, 'project'); if (z) { inv.push(z.project); seen.add(prof.id); } }
      out.invN = inv.length; out.invPlace = inv.filter(n => /Разбор рабочей практики|Подготовка материалов для коллег|Проверка качества работы/.test(n) && !/./.test('')).length;
      out.err = window.__errors27522 || [];
      return out;
    });
    check(BASE ? false : r.bad.length === 0, '12. у всех 98 профессий в projectCatalog32 ровно три названия (заглушки нет ни у одной)', { noEntry: r.noEntry.length, bad: r.bad });
    const cat = await pg.evaluate(() => projectCatalog32.socialworker);
    check(BASE ? false : cat.split('|').every((n, i) => r.menu[i].startsWith(n)) && r.menuHints.every(h => /мес\.[\s·]+\d+ ч\/нед\.[\s·]+оплата/.test(h)), '12. projectMenu32 (доп. проект у работодателя) берёт те же три названия, подсказки целы', { menu: r.menu, cat });
    check(BASE ? false : r.q && !/Разбор рабочей практики/.test(r.q.text) && cat.split('|').includes(r.q.project) && r.q.why && r.q.text.includes(r.q.why), '12. приглашение коллеги: проект из таблицы профессии и «зачем коллеге»', r.q);
    check(BASE ? false : /Что даст/i.test(r.card?.text || '') && /Доверие \+4, напряжение −2/.test(r.card.text) && /оценка работы у руководителя \+2/.test(r.card.text) && /Шанс/i.test(r.card.text) && /Если не выйдет/i.test(r.card.text) /* 395.7: подписи строк карточки в «Масле» — прописными (text-transform), innerText их так и отдаёт */ && r.card.btns.includes('Согласиться и запланировать'), '12. карточка: «Что даст», «Шанс», «Если не выйдет»; кнопка «Согласиться и запланировать» прежняя', r.card);
    check(BASE ? false : r.win && r.win.ok && r.win.dTrust === r.win.gain.trust && r.win.dStrain === r.win.gain.strain && r.win.dPerf === 2, '12. числа на карточке = то, что начислил finishTask (доверие, напряжение, оценка работы)', r.win);
    check(BASE ? false : r.win && r.win.entries.length === 1 && r.win.entries[0].startsWith(r.win.expected), '12. итог проекта — одна запись с тем, что получилось (без «Разбора рабочей практики»)', r.win);
    check(BASE ? false : r.lose && !r.lose.ok && r.lose.dTrust === 0 && r.lose.dPerf === 0 && r.lose.entries.length === 1 && /доработк|Бонуса|черновик/.test(r.lose.entries[0]) && r.lose.entries[0].includes(r.lose.project), '12. неудача: ни доверия, ни оценки, в записи — название проекта и что не вышло', r.lose);
    check(BASE ? false : !r.placeholder && r.invN >= 20 && r.invPlace === 0, '12. приглашения на всех профессиях, где есть круг (20+), — без заглушки', { n: r.invN, place: r.invPlace });
    check(BASE ? true : !errors.length && !r.err.length, '12. без ошибок страницы', errors.concat(r.err).slice(0, 3));
    await ctx.close();
  }

  await browser.close();
  console.log(`\n${pass} ok, ${fail} FAIL`);
  process.exit(fail ? 1 : 0);
})();
