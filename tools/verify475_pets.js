// Проверки сборки 475 «Питомцы II» (pets475-data.js, pets475.js, pets475-win.js).
//   node tools/verify475_pets.js            — с индексом цен 294
//   INF=off node tools/verify475_pets.js    — без индекса
//   BASE=1 — index.html без файлов 475: проверки сборки падают.
//  0. Подключение: порядок, офлайн, кэш, ?v=475, build414, director277-data, CLAUDE.md, CHANGES-475.txt, text_audit.
//  1. Без window.__pets475On (под webdriver) — s побайтово как без файлов 475 (14 месяцев).
//  2. Старость: окно «Кличка стареет» за месяц до первого месяца «пожилого»; строка «Лекарства» = списание (прогноз = факт);
//     «Только самое нужное» — жизнь короче, строки нет; часов ухода меньше.
//  3. Помёт: у каждого малыша — характер и одна кнопка; окно «Малыш · Кличка» — оставить, отдать знакомым, в приют, продать;
//     приют и продажа — реестр, деньги = кнопка; знакомые — число на кнопке = исход, малыш живёт у них (estates58).
//  4. Реестр: в карточке родителя — пристроенные малыши; «Весточка · Кличка» — зарисовка.
//  5. Сценки по характеру — зарисовка, раз за жизнь.
//  6. Аллергия: тяжёлая — завести шерстяного питомца нельзя, с причиной; лёгкая — таблетки, запись.
//  7. Одиночество: питомец дома — слагаемое обычного уровня настроения и строка 351, сумма = moodBase27545.
//  8. Кошелёк 308 знает о животных человека (estates58).
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const det = require('./det27567.js');
const order = require('./order_check.js');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml' };
const INDEX0 = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const BASE = process.env.BASE === '1';
const D = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const strip = h => h.replace(/<script src="pets475(-data|-win)?\.js[^"]*"><\/script>/g, '');
const INDEX = BASE ? strip(INDEX0) : INDEX0;
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + JSON.stringify(extra).slice(0, 1200) : '')); };

async function page(browser, html, flag) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  await ctx.addInitScript(([inf, fl]) => { if (inf === 'off') window.__inf294Off = true; if (fl) window.__pets475On = true; }, [process.env.INF || '', !!flag]);
  await ctx.route('**/*', r => {
    const u = new URL(r.request().url());
    if (u.hostname !== 'game.local') return r.abort();
    const rel = decodeURIComponent(u.pathname).replace(/^\/+/, '') || 'index.html';
    if (rel === 'index.html') return r.fulfill({ status: 200, body: html, headers: { 'content-type': 'text/html' } });
    const f = path.join(ROOT, rel);
    if (!f.startsWith(ROOT) || !fs.existsSync(f) || /\.(webp|png|jpg)$/.test(rel)) return r.fulfill({ status: 404, body: '' });
    r.fulfill({ status: 200, body: rel === 'offline-game.js' ? '' : fs.readFileSync(f), headers: { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' } });
  });
  await det.install(ctx, { seed: 475 });
  const pg = await ctx.newPage(); const errors = [];
  pg.on('pageerror', e => errors.push(String(e.message)));
  await pg.goto('http://game.local/index.html');
  await pg.waitForFunction("typeof start==='function'&&document.querySelector('#country')");
  return { ctx, pg, errors };
}
// Героиня 30 лет, живёт одна, своя собака Рекс (пожилая скоро) и кошка Мотя (вот-вот родит не будет — помёт ставим руками).
const born = () => {
  try { localStorage.clear(); } catch (e) {}
  s = null; intro();
  const set = (id, v) => { const e = document.getElementById(id); if (e) e.value = v; };
  set('country', 'de'); set('startAge', '18'); set('gender', 'f');
  if (window.__detBirth) __detBirth(475);
  start(); if (window.__detAfter) __detAfter();
  try { if (typeof startupNotice180 === 'function' && startupNotice180()) finishStartup180(false); if (typeof tutorialActive180 === 'function' && tutorialActive180()) endTutorial180('skipped'); } catch (e) {}
  if ($('#modal').open) closeModal();
  s.clock.running = false;
  const d = 30 - s.age; s.age = 30; s.birthYear = s.year - 30; s.health = 90; s.clock.fatigue = 10; for (const x of s.people) x.age += d; ensureRelations();
  s.cash = c().cost * 6; s.job = null;
  try { activateHome(); moveHome('rent', residenceCity(), 'center'); } catch (e) {}
  for (let i = 0; i < 6 && $('#modal').open; i++) closeModal(); s.pending = []; s.clock.running = false; s.illness = null; s.cash = c().cost * 6;
  s.pets = s.pets || [];
  // Рекс: до конца жизни 30 мес. — пожилой с 12–24 мес. до конца.
  s.pets.push({ id: 'dog475', kind: 'dog', name: 'Рекс', sex38: 'm', months: 120, withYou: 100, trait: 'встречает у двери', bond: 80, alive: true, life: 150, lastCare: -1, notes: [],
    household183: { owner: 'player', keeper: 'player', payer: 'player', country: s.country, city: residenceCity() } });
  ensurePets38();
};
const close = () => { for (let i = 0; i < 6 && $('#modal').open; i++) closeModal(); };

(async () => {
  // 0. Подключение.
  {
    const scripts = [...INDEX0.matchAll(/src="([^"?]+)\?v=([^"]*)"/g)].map(m => [m[1], m[2]]);
    const names = scripts.map(x => x[0]);
    const i = names.indexOf('pets475.js'), w = names.indexOf('pets475-win.js');
    check(i > names.indexOf('money455.js') && i < names.indexOf('fixes27590-data.js') && names.indexOf('pets475-data.js') === i - 1, '0. pets475-data.js, pets475.js — после money455, перед fixes27590*.js');
    check(w > names.indexOf('custody446-win.js') && w < names.indexOf('gate277b.js'), '0. pets475-win.js — до gate277b.js');
    let ok = true; try { if (typeof order.tail === 'function') ok = order.tail(names, i, names.indexOf('fixes27590-data.js')) !== false; } catch (e) { ok = false; }
    check(ok, '0. order_check: порядок допустим');
    const cache = (/'life-offline-317\.(\d+)'/.exec(D('offline-worker.js')) || [])[1];
    check(+cache >= 325, '0. кэш офлайн — 317.325 и новее', cache);
    const assets = JSON.parse(D('offline-assets.json'));
    check(['pets475.js', 'pets475-data.js', 'pets475-win.js'].every(f => assets.includes(f)), '0. файлы 475 в offline-assets.json');
    const v = Object.fromEntries(scripts);
    check(v['pets475.js'] === '475' && v['pets475-data.js'] === '475' && v['pets475-win.js'] === '475', '0. ?v=475', v);
    check(/pendingClass277\.old475/.test(D('director277-data.js')) && /fn:'pets475s'/.test(D('director277-data.js')), '0. director277-data: окно и записи 475');
    check(/(Текущая сборка —|до неё) 475 «Питомцы II»/.test(D('docs/CLAUDE-full.md').split('\n## ')[0]), '0. CLAUDE.md: сборка 475 наверху');
    check(fs.existsSync(path.join(ROOT, 'CHANGES-475.txt')), '0. CHANGES-475.txt');
    check(/pets475-data\.js/.test(D('tools/text_audit.py')), '0. тексты 475 в text_audit');
    check(/build414=\{name:'(4[7-9]\d|[5-9]\d\d)'/.test(D('launch414-data.js')), '0. build414 — 475 и новее');
    check(/\['475',/.test(D('ui453-data.js')), '0. «Что нового» — строка 475');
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
    check(a.r === b.r && !BASE, '1. без window.__pets475On — s побайтово как без файлов 475', a.r.length + ' / ' + b.r.length + ' · ' + a.r.slice(Math.max(0, k - 150), k + 80) + ' ||| ' + b.r.slice(Math.max(0, k - 150), k + 80));
    check(!a.errors.length && !b.errors.length, '1. ошибок нет', [a.errors, b.errors]);
  }

  const { ctx, pg, errors } = await page(browser, INDEX, true);
  await pg.evaluate(born);
  // 2. Старость.
  {
    const r = await pg.evaluate(() => {
      const o = {}, p = s.pets.find(x => x.id === 'dog475');
      if (!window.pets475) return { none: true };
      // Первый месяц ставит якорь; дальше ждём окна.
      p.months = p.life - 25;
      const step = () => { advanceMonth(); for (let j = 0; j < 8 && (s.pending.some(q => q.type !== 'old475') || $('#modal').open); j++) { if ($('#modal').open) closeModal(); else s.pending = s.pending.filter(q => q.type === 'old475'); } s.clock.running = false; };
      for (let i = 0; i < 16 && !s.pending.some(q => q.type === 'old475'); i++) step();
      o.win = s.pending.some(q => q.type === 'old475');
      o.left = p.life - p.months; o.a = p.a475; o.alive = p.alive; o.months = p.months; o.flag = !!window.__pets475On;
      // Прогноз ближайшего месяца: строка «Лекарства» — та же сумма, что спишет месяц.
      const id = 'old475:' + p.id;
      o.fc = at27514(1, () => (lines27514().out || []).find(l => l.id === id)?.v || 0);
      o.fee = window.pets475.meds(s.clock.ticks + 1).reduce((n, x) => n + x.v, 0);
      o.mb = (monthlyBudget() || {}).meds475 || 0;
      const h0 = petHours();
      resolvePending(); o.title = $('#modal h2')?.textContent || '';
      o.btn = [...document.querySelectorAll('#modal .options button')].map(b => b.textContent.replace(/\s+/g, ' ').trim());
      o.h0 = h0;
      // «Лечить» по умолчанию: месяц списывает ровно строку прогноза.
      const b = [...document.querySelectorAll('#modal button')].find(x => /^Лечить по совету врача/i.test(x.textContent.trim()));
      if (b) b.click(); close();
      if (!p.old475) return o;
      const cash0 = s.cash; s.clock.ticks++; window.pets475.charge(); o.paid = cash0 - s.cash; s.clock.ticks--; delete p.old475.paid;
      { const k0 = cfg475.old.hours; cfg475.old.hours = 1; o.h0 = petHours(); cfg475.old.hours = k0; } o.h1 = petHours();
      o.rec = s.log.slice(0, 3).map(e => e.title);
      // Карточка — пожилой возраст.
      petDetails(p.id); o.card = $('#modal')?.textContent || ''; close();
      // «Только самое нужное» — жизнь короче, строки нет.
      const life0 = p.life; s.pending = [{ type: 'old475', petId: p.id }]; resolvePending();
      const nb = [...document.querySelectorAll('#modal button')].find(x => /^Только самое нужное/i.test(x.textContent.trim()));
      if (nb) nb.click(); close();
      o.dLife = life0 - p.life;
      o.fc2 = at27514(1, () => (lines27514().out || []).find(l => l.id === id)?.v || 0);
      return o;
    });
    check(r.win, '2. окно «Кличка стареет» приходит', r);
    check(/^Рекс стареет/.test(r.title || '') && r.btn && /^Лечить по совету врача/i.test(r.btn[0] || '') && /^Только самое нужное/i.test(r.btn[1] || ''), '2. два решения', r);
    check(r.fc > 0 && Math.abs(r.fc - r.fee) < .5 && Math.abs(r.paid - r.fc) < .5 && Math.abs(r.mb - r.fc) < .5, '2. «Лекарства»: строка прогноза = monthlyBudget = списание', r);
    check(r.h1 < r.h0, '2. пожилой — часов ухода меньше', r);
    check((r.rec || []).some(t => /^Рекс · пожилой возраст/.test(t)), '2. запись о пожилом возрасте', r.rec);
    check(/Пожилой возраст/.test(r.card || ''), '2. карточка — «Пожилой возраст»', r.card);
    check(r.dLife > 0 && !r.fc2, '2. «Только самое нужное» — жизнь короче, строки нет', r);
  }
  // 2б. Правки по проверке: часы с гостем, лекарства без окна, наследник, близко к концу.
  {
    const r = await pg.evaluate(() => {
      const o = {}, p = s.pets.find(x => x.id === 'dog475');
      if (!window.pets475 || !p) return { none: true };
      // Гость на передержке не режется за пожилого.
      const sit = petState38().sitting, g = { id: 'g475', status: 'active', pet: { kind: 'dog', name: 'Гость' } };
      const hrs = () => petHours();
      const a0 = hrs(); sit.push(g); const a1 = hrs(); sit.pop();
      const keep = p.old475; p.old475 = null; const b0 = hrs(); sit.push(g); const b1 = hrs(); sit.pop(); p.old475 = keep;
      o.dOld = a1 - a0; o.dYoung = b1 - b0;
      // Не ваш питомец, хотя платите вы, — лекарств нет.
      const T = s.clock.ticks, h0 = { ...p.household183 };
      p.household183 = { ...h0, owner: 'parent475' }; o.notMine = pets475.medDue(p, T + 1); p.household183 = h0;
      // Окна ещё не было: в ближайший месяц (его ставит месяц) — 0, со следующего — лекарства.
      const k2 = p.old475; p.old475 = { t: T, med: true, asked: false }; p.a475 = { t: T, m: p.months };
      o.noWin1 = pets475.medDue(p, T + 1); o.noWin2 = pets475.medDue(p, T + 2);
      p.old475 = k2;
      // Наследник 274: окно «стареет» новому герою — заново.
      const F = { pets: [{ id: 'x', old475: { t: 1, med: true, asked: true } }] };
      const bt = B475.transformLife274; B475.transformLife274 = () => null; try { transformLife274(F, {}); } finally { B475.transformLife274 = bt; } o.heir = F.pets[0].old475.asked;
      // Близко к концу (окно 432) — своего окна нет.
      o.near = pets475.nearEnd({ life: 100, months: 97 }) && !pets475.nearEnd({ life: 100, months: 80 });
      return o;
    });
    check(r.dOld != null && Math.abs(r.dOld - r.dYoung) < 1e-6 && r.dOld > 0, '2б. гость на передержке — часы не режутся за пожилого', r);
    check(r.notMine === 0, '2б. не ваш питомец — «Лекарств» нет', r);
    check(r.noWin1 === 0 && r.noWin2 > 0, '2б. без окна — лекарства только после месяца, который его ставит', r);
    check(r.heir === false, '2б. продолжение 274 — окно «стареет» заново', r);
    check(r.near, '2б. близко к концу жизни — без окна «стареет»', r);
  }
  // 3а. Тексты: род глагола у самки, сценки — набор в каждой группе.
  {
    const r = await pg.evaluate(() => {
      const bad = [], all = [];
      const walk = (x, k) => { if (typeof x === 'string') all.push([k, x]); else if (x && typeof x === 'object') for (const [a, b] of Object.entries(x)) walk(b, k + '.' + a); };
      walk(T475, 'T475');
      for (const [k, x] of all) for (const g of ['f', 'm']) { const v = fill475(x, { K: 'Мотя', N: 'Нина' }, { pet: g, who: g }); if (/(ел|ёл)ла|[<>]/.test(v)) bad.push([k, g, v]); }
      const sets = cfg475.groups.map(gr => pets475.sceneSet(gr).length);
      return { bad, sets };
    });
    check(!r.bad.length, '3а. род у самки: нет «Вышелла», «подошёлла»', r.bad);
    check(r.sets.every(n => n >= 1), '3а. в каждой группе сценок — хотя бы одна в наборе жизни', r.sets);
  }
  // 3. Помёт.
  {
    const r = await pg.evaluate(() => {
      const o = {};
      s.pets.push({ id: 'cat475', kind: 'cat', name: 'Мотя', sex38: 'f', months: 40, withYou: 30, trait: 'спит на клавиатуре', bond: 60, alive: true, life: 200, lastCare: -1, notes: [],
        household183: { owner: 'player', keeper: 'player', payer: 'player', country: s.country, city: residenceCity() } });
      const z = petFamily79();
      const L = { id: 'lit475', mother: 'cat475', father: 'x475', kind: 'cat', breed38: null, status: 'expecting', due: s.clock.ticks + 1, young: [] };
      z.litters.push(L);
      advanceMonth(); for (let j = 0; j < 8 && (s.pending.length || $('#modal').open); j++) { if ($('#modal').open) closeModal(); else s.pending.shift(); }
      o.born = L.status; o.n = L.young.length; o.tr = L.young.every(q => Array.isArray(q.trait189));
      while (L.young.length && L.young.length < 3) { const q = { ...L.young[0] }; q.id = L.id + ':x' + L.young.length; q.name = ['Пух', 'Сажа', 'Луна'][L.young.length]; q.status = 'available'; L.young.push(q); }
      L.ready = s.clock.ticks; // подросли
      // Знакомая рядом.
      const X = person('Друг', 33, 'f', s.country); X.id = 'fr475'; X.name = 'Нина'; X.city18 = residenceCity(); s.people.push(X); try { enrichPerson(X); } catch (e) {} X.role = 'Друг'; X.alive = true; X.age = 33; X.bond = 70; X.country = s.country; if (X.inner) X.inner.trust = 90;
      litterMenu79(L);
      o.btn = [...document.querySelectorAll('#modal button')].map(b => b.textContent.replace(/\s+/g, ' ').trim());
      o.per = L.young.every(q => o.btn.some(t => t.startsWith(q.name + ' · ')));
      o.oldBtn = o.btn.some(t => /^(Пристроить|Передать по объявлению) · /.test(t));
      close();
      const q0 = L.young[0];
      const had = !!s.pets475; const sv = s.pets475; delete s.pets475; pets475.young(L.id, q0.id); o.winWrote = !!s.pets475; if (had) s.pets475 = sv;
      o.ybtn = [...document.querySelectorAll('#modal button')].map(b => b.textContent.replace(/\s+/g, ' ').trim());
      // В приют.
      const sb = [...document.querySelectorAll('#modal button')].find(b => /^Отдать в приют/i.test(b.textContent.trim()));
      if (sb) sb.click(); close();
      o.q0 = q0.status; o.reg0 = (s.pets475.reg || []).find(r => r.k === q0.id)?.how;
      if (L.young.length > 1) {
        const q1 = L.young[1]; const price = pets475.sellPrice(L, q1), cash0 = s.cash;
        pets475.young(L.id, q1.id);
        const pb = [...document.querySelectorAll('#modal button')].find(b => /^Продать/i.test(b.textContent.trim()));
        if (pb) pb.click(); close();
        o.dCash = s.cash - cash0; o.price = price; o.q1 = q1.status;
        o.sellRec = (s.log.find(e => /^Продажа|новый дом/.test(e.title) && e.title.startsWith(q1.name)) || {}).text || '';
      }
      if (L.young.length > 2) {
        const q2 = L.young[2];
        const pr = pets475.giveOdds(X, q2);
        const key = '475|give|' + q2.id + '|' + X.id + '|0';
        o.expect = chance436(key, pr).ok;
        pets475.young(L.id, q2.id);
        const gb = [...document.querySelectorAll('#modal button')].find(b => /^Отдать знакомым · Нина/i.test(b.textContent.trim()));
        o.gHint = gb ? (gb.closest('.option, li, div')?.textContent || gb.textContent) : '';
        if (gb) gb.click(); close();
        o.q2 = q2.status;
        o.npc = (s.estates58?.pets || []).some(a => a.owner === 'fr475' && a.pet?.name === q2.name);
      }
      // Реестр: помёт чужой самки — не «через волонтёров».
      const LE = { id: 'litE475', mother: 'ext', kind: 'cat', externalMother: true, status: 'born', v475: s.clock.ticks, young: [{ id: 'litE475:0', name: 'Чужой', kind: 'cat', status: 'rehomed' }] };
      z.litters.push(LE); family475(null); o.extReg = (s.pets475.reg || []).some(r => r.k === 'litE475:0');
      // Знакомые: не тот, с кем живёте.
      s.housing.occupant = 'fr475'; o.frHome = pets475.friends().some(p => p.id === 'fr475'); s.housing.occupant = null;
      // Найдёныш, которого забрали к себе и вернули хозяину (275.39), — в реестре.
      const z2 = petFamily79(); const f0 = z2.find; z2.find = { id: 'f475', kind: 'cat', status: 'returned', name: 'Рыжая' };
      family475({ id: 'f475', st: 'checking' }); o.found = (s.pets475.reg || []).find(r => r.k === 'find:f475')?.how; z2.find = f0;
      petDetails('cat475'); o.card = $('#modal')?.textContent || ''; close();
      return o;
    });
    check(r.born === 'born' && r.n >= 1 && r.tr, '3. помёт: у каждого малыша — характер (черта 189)', r);
    check(r.per && !r.oldBtn, '3. в окне помёта — одна кнопка «Кличка · самка/самец» на малыша', r.btn);
    check((r.ybtn || []).some(t => /^Оставить дома/i.test(t)) && r.ybtn.some(t => /^Отдать в приют/i.test(t)) && r.ybtn.some(t => /^Продать/i.test(t)) && r.ybtn.some(t => /^Отдать знакомым/i.test(t)), '3. «Малыш · Кличка»: оставить, знакомым, приют, продать', r.ybtn);
    check(r.winWrote === false, '3. окно «Малыш · Кличка» не пишет в s', r);
    check(r.q0 === 'rehomed' && r.reg0 === 'shelter', '3. приют — малыш ушёл, в реестре', r);
    if (r.price != null) check(r.q1 === 'rehomed' && Math.abs(r.dCash - r.price) < .5 && r.price > 0, '3. продажа — деньги = кнопка', r);
    if (r.expect != null) check(r.expect ? (r.q2 === 'rehomed' && r.npc) : r.q2 === 'available', '3. знакомым — исход = число на кнопке; малыш живёт у знакомой', r);
    check(/Пристроенные малыши/.test(r.card || ''), '4. в карточке мамы — пристроенные малыши', r.card);
    if (r.price != null) check(!/по объявлению по объявлению/.test(r.sellRec) && /объявлению/.test(r.sellRec), '3. запись продажи без листа ожидания — без повтора', r.sellRec);
    check(r.extReg === false, '4. помёт чужой самки — не в реестре «через волонтёров»', r);
    check(r.frHome === false, '3. знакомым — не тот, с кем живёте', r);
    check(r.found === 'owner', '4. найдёныш вернулся к хозяину (275.39) — в реестре', r);
  }
  // 4–5. Весточка и сценки.
  {
    const r = await pg.evaluate(() => {
      const o = {}, keep = window.sketchOpen277; window.sketchOpen277 = () => true;
      try {
        const Z = s.pets475; Z.nT = null; for (const x of Z.reg) x.t = s.clock.ticks - 20;
        cfg475.news.p = 1; cfg475.news.hows.push('shelter');
        const n0 = s.log.length; petMonth(); o.news = s.log.slice(0, 4).map(e => e.title).filter(t => /^Весточка · /.test(t));
        cfg475.news.p = .06;
        // Не больше news.max весточек о том же животном.
        cfg475.news.p = 1; const rr = Z.reg[0]; rr.nn = cfg475.news.max; rr.last = null; for (const x of Z.reg) if (x !== rr) x.last = s.clock.ticks; Z.nT = null;
        const e0 = s.log[0]; petMonth(); const ni = s.log.indexOf(e0); o.capped = !s.log.slice(0, ni < 0 ? 3 : ni).some(e => e.title === 'Весточка · ' + rr.n); o.capN = rr.nn; cfg475.news.p = .06;
        cfg475.scene.p = 1; cfg475.scene.share = 1; Z.scT = null; Z.nT = s.clock.ticks;
        petMonth(); o.sc = s.log.slice(0, 3).map(e => e.title); o.scN = Object.keys(Z.sc).length;
        const k0 = o.scN; Z.scT = null; petMonth(); o.scN2 = Object.keys(Z.sc).length;
        cfg475.scene.p = .05; cfg475.scene.share = .6;
      } finally { window.sketchOpen277 = keep; }
      return o;
    });
    check((r.news || []).length >= 1, '4. «Весточка · Кличка» — зарисовка', r);
    check(r.capped, '4. не больше news.max весточек о том же животном', r);
    check(r.scN >= 1 && r.scN2 >= r.scN, '5. сценка по характеру — раз за жизнь (набор запомнен)', r);
  }
  // 6. Аллергия.
  {
    const r = await pg.evaluate(() => {
      const o = {};
      let sev = null, mild = null;
      for (let i = 0; i < 4000 && (!sev || !mild); i++) { const a = pets475.allergy({ id: 'al' + i }); if (a === 'severe' && !sev) sev = 'al' + i; if (a === 'mild' && !mild) mild = 'al' + i; }
      const P = person('Партнер', 32, 'm', s.country); P.city18 = residenceCity(); s.people.push(P); try { enrichPerson(P); } catch (e) {}
      P.role = 'Партнер'; P.alive = true; P.cohabit = true; P.married = true; P.name = 'Лукас'; P.id = sev; s.housing.occupant = P.id;
      o.sev = petReason38('cat'); o.rabbitOk = typeof o.sev === 'string';
      P.id = mild; s.housing.occupant = P.id;
      o.mild = petReason38('cat');
      return o;
    });
    check(/аллергия на шерсть/.test(r.sev || ''), '6. тяжёлая аллергия — «завести» с причиной', r);
    check(!/аллергия/.test(r.mild || ''), '6. лёгкая аллергия — завести можно', r);
  }
  // 7. Одиночество.
  {
    const r = await pg.evaluate(() => {
      const P = s.people.find(p => p.role === 'Партнер'); if (P) { P.role = 'Знакомый'; P.cohabit = false; P.married = false; s.housing.occupant = null; }
      const p = s.pets.find(x => x.id === 'cat475'); p.bond = 90;
      const v = pets475.lonely(), R = moodParts351();
      const row = R && R.rows.find(x => x.k === 'pets475'), sum = R ? R.rows.reduce((n, x) => n + x.v, 0) : null;
      return { v, row: row && row.v, sum, T: moodBase27545() };
    });
    check(r.v > 0 && Math.abs((r.row || 0) - r.v) < 1e-9 && Math.abs(r.sum - r.T) < 1e-6, '7. питомец смягчает одиночество: строка 351, сумма = moodBase27545', r);
  }
  // 8. Кошелёк 308.
  {
    const r = await pg.evaluate(() => {
      const X = s.people.find(p => p.id === 'fr475');
      return { due: pets475.npcDue(X), has: (s.estates58?.pets || []).some(a => a.owner === 'fr475' && a.status === 'owned') };
    });
    check(!r.has || r.due > 0, '8. кошелёк 308 знает о животных человека', r);
  }
  check(!errors.length, 'ошибок страницы нет', errors);
  await ctx.close(); await browser.close();
  console.log(`\n${pass} ok, ${fail} fail`);
  process.exit(fail ? 1 : 0);
})();
