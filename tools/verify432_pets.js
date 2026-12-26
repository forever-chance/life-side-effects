// Проверки сборки 432 «Питомцы: хвосты» (fixes432-data.js, fixes432.js, fixes432-win.js).
//   node tools/verify432_pets.js            — с индексом цен 294
//   INF=off node tools/verify432_pets.js    — без индекса
//   BASE=1 — index.html без файлов 432: проверки сборки падают.
//  0. Подключение: порядок, офлайн, кэш 317.278 и новее, ?v=432, build414, director277-data, CLAUDE.md, CHANGES-432.txt.
//  1. Без window.__fix432On (под webdriver) — s побайтово как без файлов 432 (14 месяцев, питомец доживает и умирает).
//  2. Конец жизни: окно «Ветеринар · Кличка» за 1–2 месяца; «Лечить» — деньги = кнопка, жизнь длиннее ровно на
//     обещанные месяцы; «Усыпить» — смерть сейчас, прощание со своими словами.
//  3. Горе семьи: в прощании — партнёр и ребёнок; через 4–9 мес. — «Новый питомец?» с мнениями семьи; выбор — запись.
//  4. Память: в карточке умершего — годы жизни и «с вами»; зарисовка «Вспомнили · Кличка».
//  5. Бывший: общий питомец (291) умер у вас — окно «Кличка · Имя» бывшему.
//  6. Согласие домохозяйства: приют, вязка, малыш из помёта — число на кнопке = исход, отказ — запись и пауза;
//     «свой» питомец ребёнка — его согласие.
//  7. Привязанность героя-ребёнка: при съезде семейного питомца отпускают чаще при сильной привязанности.
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const det = require('./det27567.js');
const order = require('./order_check.js');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml' };
const INDEX0 = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const BASE = process.env.BASE === '1';
const D = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const strip = h => h.replace(/<script src="fixes432(-data|-win)?\.js[^"]*"><\/script>/g, '');
const INDEX = BASE ? strip(INDEX0) : INDEX0;
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + JSON.stringify(extra).slice(0, 1200) : '')); };

async function page(browser, html, flag) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  await ctx.addInitScript(([inf, fl]) => { if (inf === 'off') window.__inf294Off = true; if (fl) window.__fix432On = true; }, [process.env.INF || '', !!flag]);
  await ctx.route('**/*', r => {
    const u = new URL(r.request().url());
    if (u.hostname !== 'game.local') return r.abort();
    const rel = decodeURIComponent(u.pathname).replace(/^\/+/, '') || 'index.html';
    if (rel === 'index.html') return r.fulfill({ status: 200, body: html, headers: { 'content-type': 'text/html' } });
    const f = path.join(ROOT, rel);
    if (!f.startsWith(ROOT) || !fs.existsSync(f) || /\.(webp|png|jpg)$/.test(rel)) return r.fulfill({ status: 404, body: '' });
    r.fulfill({ status: 200, body: rel === 'offline-game.js' ? '' : fs.readFileSync(f), headers: { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' } });
  });
  await det.install(ctx, { seed: 432 });
  const pg = await ctx.newPage(); const errors = [];
  pg.on('pageerror', e => errors.push(String(e.message)));
  await pg.goto('http://game.local/index.html');
  await pg.waitForFunction("typeof start==='function'&&document.querySelector('#country')");
  return { ctx, pg, errors };
}
// Героиня 30 лет, своя собака, муж живёт вместе, дочь 9 лет дома.
const born = () => {
  try { localStorage.clear(); } catch (e) {}
  s = null; intro();
  const set = (id, v) => { const e = document.getElementById(id); if (e) e.value = v; };
  set('country', 'de'); set('startAge', '18'); set('gender', 'f');
  if (window.__detBirth) __detBirth(432);
  start(); if (window.__detAfter) __detAfter();
  try { if (typeof startupNotice180 === 'function' && startupNotice180()) finishStartup180(false); if (typeof tutorialActive180 === 'function' && tutorialActive180()) endTutorial180('skipped'); } catch (e) {}
  if ($('#modal').open) closeModal();
  s.clock.running = false;
  const d = 30 - s.age; s.age = 30; s.birthYear = s.year - 30; s.health = 90; s.clock.fatigue = 10; for (const x of s.people) x.age += d; ensureRelations();
  s.cash = c().cost * 6; s.job = null;
  try { activateHome(); moveHome('rent', residenceCity(), 'center'); } catch (e) {}
  for (let i = 0; i < 6 && $('#modal').open; i++) closeModal(); s.pending = []; s.clock.running = false; s.illness = null; s.cash = c().cost * 6;
  const mk = (role, age, g, id, nm) => { const p = person(role, age, g, s.country); p.city18 = residenceCity(); s.people.push(p); try { enrichPerson(p); } catch (e) {} p.role = role; p.age = age; p.alive = true; p.gender = g; p.id = id; p.name = nm; if (p.inner) { p.inner.trust = 70; p.inner.strain = 5; } return p; };
  const P = mk('Партнер', 32, 'm', 'p432', 'Лукас'); P.cohabit = true; P.married = true; P.partnerSince = s.year; s.housing.occupant = P.id;
  const K = mk('Дочь', 9, 'f', 'k432', 'Мия'); K.bio27 = { parents: ['player', 'p432'] };
  s.pets = s.pets || [];
  s.pets.push({ id: 'dog432', kind: 'dog', name: 'Рекс', sex38: 'm', months: 150, withYou: 140, trait: 'встречает у двери', bond: 80, alive: true, life: 153, lastCare: -1, notes: [],
    household183: { owner: 'player', keeper: 'player', payer: 'player', country: s.country, city: residenceCity() } });
  ensurePets38();
};
const close = () => { for (let i = 0; i < 6 && $('#modal').open; i++) closeModal(); };

(async () => {
  // 0. Подключение.
  {
    const scripts = [...INDEX0.matchAll(/src="([^"?]+)\?v=([^"]*)"/g)].map(m => [m[1], m[2]]);
    const names = scripts.map(x => x[0]);
    const i = names.indexOf('fixes432.js'), w = names.indexOf('fixes432-win.js');
    check(i > names.indexOf('fixes420.js') && i > names.indexOf('fixes423.js') && i < names.indexOf('fixes27590-data.js') && names.indexOf('fixes432-data.js') === i - 1, '0. fixes432-data.js, fixes432.js — после fixes420/423, перед fixes27590*.js');
    check(w > names.indexOf('ofw410-win.js') && w < names.indexOf('gate277b.js'), '0. fixes432-win.js — до gate277b.js');
    let ok = true; try { if (typeof order.tail === 'function') ok = order.tail(names, i, names.indexOf('fixes27590-data.js')) !== false; } catch (e) { ok = false; }
    check(ok, '0. order_check: порядок допустим');
    check(/'life-offline-317\.(27[89]|2[89]\d|[3-9]\d\d)'/.test(D('offline-worker.js')), '0. кэш офлайн — 317.278 и новее');
    const assets = JSON.parse(D('offline-assets.json'));
    check(['fixes432.js', 'fixes432-data.js', 'fixes432-win.js'].every(f => assets.includes(f)), '0. файлы 432 в offline-assets.json');
    const v = Object.fromEntries(scripts);
    check(v['fixes432.js'] === '432' && v['fixes432-data.js'] === '432' && v['fixes432-win.js'] === '432' && /^317\.(27[89]|2[89]\d|[3-9]\d\d)$/.test(v['director277-data.js']), '0. ?v=432 (у director277-data — номер кэша)', v);
    check(/pendingClass277\.petEnd432/.test(D('director277-data.js')) && /fn:'pet432m'/.test(D('director277-data.js')), '0. director277-data: окна и записи 432');
    check(/(Текущая сборка —|до неё) 432 «Питомцы: хвосты»/.test(D('docs/CLAUDE-full.md').split('\n## ')[0]), '0. CLAUDE.md: сборка 432 наверху');
    check(fs.existsSync(path.join(ROOT, 'CHANGES-432.txt')), '0. CHANGES-432.txt');
    check(/fixes432-data\.js/.test(D('tools/text_audit.py')), '0. тексты 432 в text_audit');
  }

  const browser = await chromium.launch();
  // 1. Без флага — s как без файлов.
  {
    const run = async html => {
      const { ctx, pg, errors } = await page(browser, html, false);
      const r = await pg.evaluate(([b]) => { eval('(' + b + ')')(); for (let i = 0; i < 14; i++) { advanceMonth(); for (let j = 0; j < 6 && (s.pending.length || $('#modal').open); j++) { if ($('#modal').open) closeModal(); else s.pending.shift(); } } delete s.savedAt; return JSON.stringify(s); }, [born.toString()]);
      await ctx.close(); return { r, errors };
    };
    const a = await run(strip(INDEX0)), b = await run(INDEX0);
    let k = 0; while (k < a.r.length && a.r[k] === b.r[k]) k++;
    check(a.r === b.r && !BASE, '1. без window.__fix432On — s побайтово как без файлов 432', a.r.length + ' / ' + b.r.length + ' · ' + a.r.slice(Math.max(0, k - 150), k + 80) + ' ||| ' + b.r.slice(Math.max(0, k - 150), k + 80));
    check(!a.errors.length && !b.errors.length, '1. ошибок нет', [a.errors, b.errors]);
  }

  const { ctx, pg, errors } = await page(browser, INDEX, true);
  await pg.evaluate(born);
  // 2. Конец жизни (окно — обязательное: шлюз его не откладывает).
  {
    const r = await pg.evaluate(() => {
      const o = {}; advanceMonth(); close();
      const g = s.director277 && s.director277.g;
      o.held = ((g && g.held) || []).some(x => x && x.q && /432$/.test(x.q.type || ''));
      o.pend = s.pending.map(q => q.type);
      s.pending = s.pending.filter(q => q.type === 'petEnd432');
      if (!s.pending.length) return o;
      resolvePending();
      o.title = $('#modal h2')?.textContent || '';
      const btn = [...document.querySelectorAll('#modal .options button')].map(b => b.textContent.replace(/\s+/g, ' ').trim());
      o.btn = btn; o.all = $('#modal')?.textContent || '';
      const p = s.pets.find(x => x.id === 'dog432'), life0 = p.life, cash0 = s.cash;
      const n = treatMonths432(p), fee = Math.max(1, Math.round(c().cost * cfg432.end.treatFee));
      o.hintN = btn.some(t => t.includes('ещё около ' + n + ' мес.'));
      const opt = [...document.querySelectorAll('#modal button')].find(b => /^Лечить/.test(b.textContent.trim()));
      if (opt) opt.click();
      o.dLife = p.life - life0; o.n = n; o.dCash = cash0 - s.cash; o.fee = fee;
      o.rec = s.log.slice(0, 3).map(e => e.title);
      close();
      return o;
    });
    check((r.pend || []).includes('petEnd432') && !r.held, '2. за 1–2 месяца до конца — окно «Ветеринар · Кличка», сразу, не в отложенных шлюза', r);
    check(/^Ветеринар · Рекс/.test(r.title || '') && (r.btn || []).length === 2 && /^Лечить/.test(r.btn[0]) && /^Забрать домой/.test(r.btn[1]), '2. два решения: «Лечить», последней — «Забрать домой»', r.btn);
    check(!/усып/i.test(r.all || ''), '2. слова «усыпить» в окне нет', r.all);
    check(r.hintN && r.dLife === r.n && r.dCash === r.fee, '2. «Лечить»: месяцы на кнопке = продление, деньги = кнопка', r);
    check((r.rec || []).some(t => /^Лечение питомца · Рекс/.test(t)), '2. запись «Лечение питомца · Рекс»', r);
    // Кошка Мотя умирает сама — прощание 260 с семьёй.
    const r2 = await pg.evaluate(() => {
      s.pets.push({ id: 'cat432', kind: 'cat', name: 'Мотя', sex38: 'f', months: 171, withYou: 120, trait: 'спит на клавиатуре', bond: 60, alive: true, life: 172, lastCare: -1, notes: [],
        household183: { owner: 'player', keeper: 'player', payer: 'player', country: s.country, city: residenceCity() } });
      s.pending = []; const o = {};
      for (let i = 0; i < 3 && s.pets.find(x => x.id === 'cat432').alive; i++) {
        advanceMonth(); close();
        const f = s.pending.filter(q => q.type === 'petFarewell260' && q.petId === 'cat432');
        s.pending = f;
      }
      o.alive = s.pets.find(x => x.id === 'cat432').alive;
      if (s.pending.length) { resolvePending(); o.title = $('#modal h2')?.textContent || ''; o.text = $('#modal')?.textContent || ''; }
      o.dead = !!s.fix432.dead.cat432; o.next = s.fix432.next;
      s.pending = []; close(); return o;
    });
    check(r2.alive === false && /Мотя/.test(r2.title || ''), '2. смерть в срок — прощание 260', r2);
    check(/Лукас/.test(r2.text || '') && /Мия/.test(r2.text || ''), '3. в прощании — как переживают муж и дочь', r2.text);
    check(r2.dead && r2.next && r2.next.id === 'cat432', '3. смерть дома: запомнена, «брать ли нового» назначено', r2);
  }
  // 3. Новый питомец?
  {
    const r = await pg.evaluate(() => {
      const z = s.fix432; const o = {};
      // Дома ещё живёт свой Рекс — окна нет.
      z.next.at = s.clock.ticks; z.next.done = false; s.pending = [];
      petMonth(); o.withDog = s.pending.some(q => q.type === 'petNew432');
      s.pending = []; z.next.done = false;
      s.pets.forEach(p => { if (p.id === 'dog432') { p.alive = false; p.notes = p.notes || []; p.notes.push('Жизнь закончилась в ' + s.year + ' году.'); } });
      petMonth(); o.pend = s.pending.map(q => q.type); o.field = (s.pending.find(q => q.type === 'petNew432') || {}).pid432;
      s.pending = s.pending.filter(q => q.type === 'petNew432');
      if (!s.pending.length) return o;
      resolvePending(); o.text = $('#modal')?.textContent || '';
      const b = [...document.querySelectorAll('#modal button')].find(x => /^Пока не надо/.test(x.textContent.trim()));
      b.click(); o.rec = s.log.slice(0, 3).map(e => e.title + ' — ' + e.text); close();
      return o;
    });
    check(!r.withDog, '3. дома уже есть свой питомец — «Новый питомец?» не приходит', r);
    check((r.pend || []).includes('petNew432') && r.field === 'cat432', '3. через 4–9 мес. — окно «Новый питомец?» (умершая — в поле pid432)', r);
    check(/Лукас:/.test(r.text || '') && /Мия/.test(r.text || ''), '3. в окне — что думают муж и дочь', r.text);
    check((r.rec || []).some(t => /^Пока без питомца/.test(t)), '3. выбор — запись «Пока без питомца»', r.rec);
  }
  // 4. Память.
  {
    const r = await pg.evaluate(() => {
      const o = {};
      petDetails('cat432'); o.card = $('#modal')?.textContent || ''; close();
      s.pets.push({ id: 'pup432', kind: 'dog', name: 'Тоша', sex38: 'm', months: 7, withYou: 7, trait: 'грызёт тапки', bond: 40, alive: false, life: 120, lastCare: -1, notes: ['Жизнь закончилась в ' + s.year + ' году.'],
        household183: { owner: 'player', keeper: 'player', payer: 'player', country: s.country, city: residenceCity() } });
      petDetails('pup432'); o.pup = $('#modal')?.textContent || ''; close();
      cfg432.memory.p = 1; s.fix432.dead.cat432.t = s.clock.ticks - 20; s.fix432.memT = -999;
      const n0 = s.log.length; const keep = window.sketchOpen277; window.sketchOpen277 = () => true;
      try { month432(); } finally { window.sketchOpen277 = keep; }
      o.rec = s.log.slice(0, 2).map(e => e.title); o.mem = !!s.fix432.mem.cat432; o.grew = s.log.length > n0;
      cfg432.memory.p = .015; return o;
    });
    check(/Годы жизни: \d{4}–\d{4}/.test(r.card) && /С вами — /.test(r.card), '4. карточка умершей: годы жизни и «с вами»', r.card);
    check(r.mem && r.rec.some(t => /^Вспомнили · Мотя/.test(t)), '4. зарисовка «Вспомнили · Мотя»', r);
    check(/Прожил совсем недолго — 7 мес\./.test(r.pup) && !/Годы жизни/.test(r.pup), '4. питомец младше года — месяцами, без «годов жизни»', r.pup);
  }
  // 5. Бывший.
  {
    const r = await pg.evaluate(() => {
      const X = person('Знакомый', 35, 'm', s.country); X.id = 'ex432'; X.name = 'Тим'; X.city18 = residenceCity(); s.people.push(X); try { enrichPerson(X); } catch (e) {}
      s.pets.push({ id: 'rab432', kind: 'rabbit', name: 'Пух', sex38: 'm', months: 60, withYou: 40, trait: 'грызёт провода', bond: 50, alive: true, life: 90, lastCare: -1, notes: [],
        household183: { owner: 'shared', with291: 'ex432', keeper: 'player', payer: 'player', country: s.country, city: residenceCity() } });
      month432(); const o = { sh: s.fix432.sh.rab432 };
      X.role = 'Бывший партнер'; const p = s.pets.find(x => x.id === 'rab432'); p.household183.owner = 'player'; delete p.household183.with291;
      s.pending = []; p.alive = false; petDeath260({ p, home: true, keeper: 'player' });
      o.pend = s.pending.map(q => q.type);
      s.pending = s.pending.filter(q => q.type === 'petEx432');
      if (s.pending.length) { resolvePending(); o.title = $('#modal h2')?.textContent || ''; o.text = $('#modal')?.textContent || ''; const b = [...document.querySelectorAll('#modal button')].find(x => /^Написать/.test(x.textContent.trim())); const a0 = X.inner?.affection ?? 0; b.click(); o.da = (X.inner?.affection ?? 0) - a0; close(); }
      s.pending = []; return o;
    });
    check(r.sh === 'ex432' && (r.pend || []).includes('petEx432') && /Пух · Тим/.test(r.title || ''), '5. общий питомец умер — окно «Пух · Тим» бывшему', r);
    check(r.da > 0, '5. «Написать» — ближе', r);
    check(/Пух умер\./.test(r.text || '') && /втроём/.test(r.text || ''), '5. в окне сказано, что питомец умер; общих детей нет — «втроём»', r.text);
  }
  // 6. Согласие: приют, вязка, малыш; ребёнок.
  {
    const r = await pg.evaluate(() => {
      const o = {}, P = s.people.find(x => x.id === 'p432');
      s.pets.push({ id: 'dog2_432', kind: 'dog', name: 'Бим', sex38: 'm', months: 30, withYou: 20, trait: 'любит мяч', bond: 50, alive: true, life: 160, lastCare: -1, notes: [],
        household183: { owner: 'player', keeper: 'player', payer: 'player', country: s.country, city: residenceCity() } });
      const p = s.pets.find(x => x.id === 'dog2_432');
      const list = askers432('shelter', p, 'dog'); o.who = list.map(a => a.X.id); const pr = list[0].pr;
      rehomePet39('dog2_432');
      const btn = [...document.querySelectorAll('#modal button')].find(b => /Подтвердить передачу/.test(b.textContent));
      o.hint = btn ? btn.textContent : '';
      o.pct = Math.round(pr * 100);
      const ok = h432('ask|shelter|dog2_432|p432|0') < pr; o.expect = ok;
      btn.click(); close();
      o.stays = s.pets.some(x => x.id === 'dog2_432' && x.alive);
      o.wait = !!(s.fix432.ask['shelter|dog2_432|p432'] && s.fix432.ask['shelter|dog2_432|p432'].until > s.clock.ticks);
      // Ребёнок — хозяйка питомца.
      s.pets.push({ id: 'cat2_432', kind: 'cat', name: 'Луна', sex38: 'f', months: 30, withYou: 20, trait: 'мурлычет', bond: 50, alive: true, life: 200, lastCare: -1, notes: [],
        household183: { owner: 'k432', keeper: 'player', payer: 'player', country: s.country, city: residenceCity() } });
      o.kid = askers432('shelter', s.pets.at(-1), 'cat').some(a => a.kid && a.X.id === 'k432');
      // Вязка.
      const before = s.fix432.ask['breed|dog2_432|p432']; void before;
      const bl = askers432('breed', p, 'dog');
      o.breedPr = bl.length ? bl[0].pr : null;
      return o;
    });
    check(r.who && r.who[0] === 'p432', '6. приют: спрашивается муж, с которым живёте', r);
    check(r.hint.includes('Лукас согласится — ' + r.pct + '%'), '6. на кнопке «Подтвердить передачу» — шанс согласия', r);
    check(r.expect ? !r.stays && !r.wait : r.stays && r.wait, '6. исход = бросок по числу на кнопке; отказ — питомец остаётся и пауза', r);
    check(r.kid, '6. «свой» питомец дочери — спрашивают и её', r);
    check(r.breedPr > 0 && r.breedPr < 1, '6. вязка — согласие мужа с шансом', r);
  }
  // 7. Привязанность героя-ребёнка при съезде.
  {
    const r = await pg.evaluate(() => {
      const P = s.people.find(x => x.id === 'p432');
      let lo = 0, hi = 0;
      for (let i = 0; i < 60; i++) {
        const pet = { id: 'fam' + i, bond: 10, household183: { owner: P.id } };
        const keep = window.familyPet291; window.familyPet291 = () => true;
        try { if (consent291(pet, P)) lo++; pet.bond = 95; if (consent291(pet, P)) hi++; } finally { window.familyPet291 = keep; }
      }
      return { lo, hi };
    });
    check(r.hi > r.lo, '7. сильная привязанность — семейного питомца отпускают чаще', r);
  }
  // 8. Шлюз без места для ответов, герой не дома, src351.
  {
    const r = await pg.evaluate(() => {
      const o = {}, keepRoom = window.roomAnswer277; window.roomAnswer277 = () => false;
      try {
        s.pending = []; close();
        s.pets.push({ id: 'old432', kind: 'cat', name: 'Тиша', sex38: 'm', months: 100, withYou: 90, trait: 'ворчит', bond: 60, alive: true, life: 103, lastCare: -1, notes: [],
          household183: { owner: 'player', keeper: 'player', payer: 'player', country: s.country, city: residenceCity() } });
        o.seen = false;
        for (let i = 0; i < 4 && !o.seen; i++) {
          advanceMonth();
          if (!/^Ветеринар · Тиша/.test($('#modal h2')?.textContent || '') && s.pending[0] && s.pending[0].type === 'petEnd432' && s.pending[0].petId === 'old432') { close(); resolvePending(); }
          if (/^Ветеринар · Тиша/.test($('#modal h2')?.textContent || '')) {
            o.seen = true; const b = [...document.querySelectorAll('#modal button')].find(x => /^Забрать домой/.test(x.textContent.trim())); if (b) b.click();
          }
          close(); s.pending = s.pending.filter(q => q.type !== 'petEnd432');
        }
        const g = s.director277 && s.director277.g; o.held = ((g && g.held) || []).some(x => x && x.q && /432$/.test(x.q.type || ''));
        // Новый питомец? при закрытом «стакане»: окно не теряется.
        s.pets.forEach(p => { if (p.alive) p.alive = false; });
        const z = st432(); z.dead.old432 = { t: s.clock.ticks, y: s.year }; z.next = { id: 'old432', at: s.clock.ticks, done: false };
        s.pending = []; o.newSeen = false;
        for (let i = 0; i < 2 && !o.newSeen; i++) {
          advanceMonth(); o.dbg = [$('#modal h2')?.textContent || '', s.pending.map(q => q.type), JSON.stringify(z.next), s.clock.ticks];
          o.newSeen = /^Новый питомец\?/.test($('#modal h2')?.textContent || '') || s.pending.some(q => q.type === 'petNew432');
          if (!o.newSeen) { close(); s.pending = []; }
        }
        o.newHeld = ((g && g.held) || []).some(x => x && x.q && x.q.type === 'petNew432');
        close(); s.pending = [];
        // Герой не дома — окна нет.
        const keepAway = window.heroAway416; window.heroAway416 = () => ({ why: 'service', text: 'на службе' });
        try {
          s.pets.push({ id: 'old2_432', kind: 'cat', name: 'Сима', sex38: 'f', months: 100, withYou: 90, trait: 'спит', bond: 60, alive: true, life: 102, lastCare: -1, notes: [],
            household183: { owner: 'player', keeper: 'player', payer: 'player', country: s.country, city: residenceCity() } });
          month432(); o.away = s.pending.some(q => q.type === 'petEnd432' && q.petId === 'old2_432');
        } finally { window.heroAway416 = keepAway; }
        s.pending = [];
      } finally { window.roomAnswer277 = keepRoom; }
      o.src = typeof src351 !== 'undefined' && src351.some(x => x[0] === 'fixes432' && x[1] === 'Питомцы');
      return o;
    });
    check(r.seen && !r.held, '8. «Стакан» ответов закрыт — «Ветеринар» всё равно приходит, в отложенных шлюза окон 432 нет', r);
    check(r.newSeen && !r.newHeld, '8. «Стакан» закрыт — «Новый питомец?» приходит', r);
    check(!r.away, '8. герой не дома — «Ветеринар» не приходит', r);
    check(r.src, '8. «Что изменилось» 351 — подпись «Питомцы» для fixes432', r);
  }
  check(!errors.length, 'ошибок страницы нет', errors);
  await ctx.close(); await browser.close();
  console.log(`\nИтог: ${pass} ок, ${fail} не прошло`);
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
