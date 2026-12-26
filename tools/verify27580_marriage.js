// Проверки сборки 275.80 «Брак: законы страны, второй брак, своя свадьба» (fixes27580-data.js, fixes27580.js).
//   node tools/verify27580_marriage.js            — с индексом цен 294
//   INF=off node tools/verify27580_marriage.js    — без индекса
//   BASE=1 — index.html без fixes27580*.js: проверки нового поведения падают.
// Игра раздаётся с диска, сервер не нужен.
//  0. Подключение, офлайн-список, кэш, text_audit, таблицы на 25 стран; без Math.random и lookbehind.
//  1. Закон для пары одного пола по стране и году (law27580).
//  2. Россия: «Сделать предложение» серая с причиной, партнёр брак не предлагает; пара разного пола — как была.
//  3. Япония: брака нет, сертификат партнёрства.  4. Италия: гражданский союз — запись «Гражданский союз».
//  5. Второй брак: умерший супруг не держит.  6. «Подождать · год» на предложение партнёра и возвращение разговора.
//  7. Своя свадьба: пункт, окно не пишет, цена на карточке = списание, свадьба в следующем месяце с гостями.
//  8. Денег не хватает — серая с причиной.
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const det = require('./det27567.js');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml' };
const INDEX0 = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const BASE = process.env.BASE === '1';
const INDEX = BASE ? INDEX0.replace(/<script src="fixes27580(-data)?\.js[^"]*"><\/script>/g, '') : INDEX0;
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 1200) : '')); };
const note = t => console.log('     ' + t);
const ev = (pg, fn, arg) => pg.evaluate(fn, arg).catch(e => ({ error: String(e.message || e).slice(0, 800) }));

async function page(browser, { country = 'es', seed = 27580, age = '18', gender = 'f', inf = process.env.INF || '' } = {}) {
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
  await det.install(ctx);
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
    Math.random = seeded269(seed); if (window.__detBirth) __detBirth();
    start(); if (window.__detAfter) __detAfter();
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
    window.__diff = (A, B) => { const a = JSON.parse(A), b = JSON.parse(B), out = []; const walk = (x, y, p) => { if (out.length > 8) return; if (x === y) return; if (typeof x !== 'object' || typeof y !== 'object' || !x || !y) { out.push(p + ': ' + JSON.stringify(x)?.slice(0, 80) + ' → ' + JSON.stringify(y)?.slice(0, 80)); return; } for (const k of new Set([...Object.keys(x), ...Object.keys(y)])) walk(x[k], y[k], p + '.' + k); }; walk(a, b, 's'); return out; };
    window.__rand = () => { let n = 0; const R = Math.random; Math.random = () => { n++; return R(); }; return () => { Math.random = R; return n; }; };
    window.__calm = rand => () => .1 + .89 * rand();
    window.__bad = () => { const bad = []; const seen = new WeakSet(); const walk = (o, p, d) => { if (!o || typeof o !== 'object' || seen.has(o) || d > 60) return; seen.add(o); for (const k of Object.keys(o)) { if (d === 0 && ['log', 'eventAudit05', 'taskArchive05'].includes(k)) continue; const v = o[k]; if (typeof v === 'number' && !Number.isFinite(v)) bad.push(p + '.' + k); else if (v && typeof v === 'object') walk(v, p + '.' + k, d + 1); } }; walk(s, 's', 0); return bad; };
  }, [seed, country, age, gender]);
  return { pg, ctx, errors, warns };
}


(async () => {
  const browser = await chromium.launch();
  console.log((BASE ? 'BASE: без fixes27580*.js' : 'код: fixes27580*.js') + (process.env.INF === 'off' ? ' · INF=off' : ' · с индексом'));
  try {
    // ---------- 0. Подключение ----------
    {
      const order = [...INDEX0.matchAll(/<script src="([^"?]+)/g)].map(m => m[1]);
      const d = order.indexOf('fixes27580-data.js'), j = order.indexOf('fixes27580.js'), k = order.indexOf('forks306.js');
      check(BASE || d === order.indexOf('fixes27579.js') + 1 && j === d + 1 && k > j && require('./order_check').tail(order, j, k) /* 275.85: общая проверка порядка — за ними skills318*.js и fixes27585*.js */ /* 275.81: следующие точечные — между ними */, '0. fixes27580-data.js и fixes27580.js — после fixes27579.js, последними перед forks306.js', order.slice(Math.max(0, d - 2), k + 2));
      const raw = fs.readFileSync(path.join(ROOT, 'offline-assets.json'), 'utf8'), off = JSON.parse(raw);
      check(BASE || off.includes('fixes27580.js') && off.includes('fixes27580-data.js') && JSON.stringify([...off].sort()) === JSON.stringify(off), '0. offline-assets.json: оба файла, по алфавиту');
      check(BASE || /life-offline-(317\.(4[2-9]|[5-9]\d|1\d\d|[2-9]\d\d)|31[89]|3[2-9]\d)/.test(fs.readFileSync(path.join(ROOT, 'offline-worker.js'), 'utf8')), '0. имя кэша поднято (life-offline-317.42 или новее)');
      const ta = fs.readFileSync(path.join(ROOT, 'tools/text_audit.py'), 'utf8');
      check(BASE || /LIVE_DATA = \{[^}]*'fixes27580-data\.js'/.test(ta) && /MARKUP_FILES = \{[^}]*'fixes27580-data\.js'/.test(ta), '0. fixes27580-data.js — в LIVE_DATA и MARKUP_FILES text_audit');
      const src = BASE ? '' : fs.readFileSync(path.join(ROOT, 'fixes27580.js'), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
      check(BASE || src && !/Math\.random/.test(src) && !/\(\?<[!=]/.test(src), '0. новый код случайных чисел игры не тратит, без lookbehind');
      check(BASE || /fixes27580/.test(fs.readFileSync(path.join(ROOT, 'docs/CLAUDE-full.md'), 'utf8')) && /275\.80/.test(fs.readFileSync(path.join(ROOT, 'CHANGES-275.txt'), 'utf8')) && /verify27580_marriage/.test(fs.readFileSync(path.join(ROOT, 'docs/handoff/release-suite.sh'), 'utf8')), '0. CLAUDE.md, CHANGES-275.txt, release-suite.sh');
      if (!BASE) {
        const ctxv = {}; new Function('ctx', fs.readFileSync(path.join(ROOT, 'fixes27580-data.js'), 'utf8') + ';ctx.L=marriageLaw27580;ctx.W=wedCountry27580;')(ctxv);
        const CC = require('./lib/countries').ALL.slice() /* 357: реестр — готовые страны */;
        check(CC.every(c => ctxv.L[c] && Array.isArray(ctxv.L[c].s) && /^[ABC]$/.test(ctxv.L[c].c) && ctxv.W[c]) && Object.keys(ctxv.L).length >= require("./lib/countries").ALL.length /* 358: и заводимые (kz); 365: все готовые страны есть, новые (заводимые) — по мере данных */, '0. закон о браке и цены свадьбы — на все 25 стран');
      }
    }

    const { pg, ctx, errors } = await page(browser, { country: 'es', gender: 'f' });
    const r = await ev(pg, () => {
      const out = {};
      __adult({ age: 34 });
      const mk = (g = 'm', bond = 70) => { const P = __person('Партнер', bond, 35, g); P.partnerSince = s.year - 3; P.lastVisit = s.year; P.lastBond = P.bond; return P; };
      const recOf = t => s.log.find(e => e.title === t);
      const btn = re => [...document.querySelectorAll('#modal button')].find(b => re.test((typeof optLabel273 === 'function' ? optLabel273(b) : '') || b.childNodes[0]?.textContent?.trim() || b.textContent.trim()));
      const lawOf = typeof law27580 === 'function' ? law27580 : () => null;
      out.law = [lawOf('it', 2015), lawOf('it', 2016), lawOf('jp', 2020), lawOf('ru', 2040), lawOf('es', 2010), lawOf('th', 2024), lawOf('th', 2025), lawOf('de', 2010), lawOf('de', 2018)];
      // 2. Пара одного пола в России: предложение — серое с причиной, партнёр брак не предлагает.
      const year0 = s.year;
      s.country = 'ru'; s.year = Math.max(s.year, 2030);
      let P = mk('f');
      marriageDialog(P.id);
      const b2 = btn(/^Сделать предложение$/);
      out.ru = { dis: !!b2?.disabled, text: __modal(), why: initiativeWhy68(P, 'marry') };
      __close();
      // Пара разного пола там же — закон не мешает.
      P.alive = false; P.role = 'Партнер';
      const M = mk('m');
      marriageDialog(M.id);
      out.ruM = __modal();
      __close();
      M.alive = false;
      // 3. Япония: сертификат партнёрства.
      s.country = 'jp';
      const J = mk('f');
      marriageDialog(J.id);
      out.jp = { dis: !!btn(/^Сделать предложение$/)?.disabled, cert: !!btn(/^Оформить сертификат партнёрства$/) };
      out.jpClick = __click(/^Оформить сертификат партнёрства$/);
      __close();
      out.jpRec = recOf('Сертификат партнёрства · ' + J.name)?.text || null;
      out.jpCert = !!J.cert27580 && !J.married;
      J.alive = false;
      // 4. Италия: гражданский союз.
      s.country = 'it';
      const U = mk('f');
      marriageDialog(U.id);
      out.it = { dis: !!btn(/^Сделать предложение$/)?.disabled, text: __modal() };
      __close();
      U.married = true;
      log('Вы приняли предложение', U.name + ': теперь вы в браке.', 'Семья', true);
      out.itRec = recOf('Гражданский союз')?.text || null;
      out.itU = !!U.union27580;
      U.alive = false; U.married = true; // вдова: умерший супруг остаётся «в браке»
      // 5. Второй брак: умерший супруг не держит.
      s.country = 'es'; s.year = year0;
      const W2 = mk('m');
      W2.inner.trust = 80; W2.inner.strain = 5;
      marriageDialog(W2.id);
      out.widow = { dis: !!btn(/^Сделать предложение$/)?.disabled, hint: btn(/^Сделать предложение$/)?.textContent || '' };
      __close();
      // 6. «Подождать · год» на предложение ребёнка и брака.
      const IW = initiativeWhy68; initiativeWhy68 = () => '';
      const z = initiatives68();
      const q = { id: 'ini27580a', person: W2.id, kind: 'marry', status: 'offered', created: s.clock.ticks, expires: s.clock.ticks + 4 };
      z.offers.push(q);
      initiativeMenu68(q.id);
      out.waitLabels = __labels();
      out.waitClick = __click(/^Подождать · год$/);
      __close();
      out.wait = { st: q.status, list: (s.initiatives68.wait27580 || []).map(w => [w.kind, w.until - s.clock.ticks]), cd: z.cooldowns[W2.id + ':marry'] - s.clock.ticks };
      out.waitRec = recOf('Договорились подождать · ' + W2.name)?.text || null;
      // Через год разговор возвращается сам.
      if (s.initiatives68.wait27580?.[0]) { s.initiatives68.wait27580[0].until = s.clock.ticks; z.cooldowns[W2.id + ':marry'] = s.clock.ticks; }
      for (const o of z.offers) if (o.status === 'offered') o.status = 'declined';
      initiativeWhy68 = IW; W2.inner.trust = 80; W2.inner.strain = 5;
      __room(); try { waitMonth27580(); } catch (e) { out.waitErr = String(e); }
      initiativeWhy68 = () => '';
      out.back = z.offers.filter(o => o.person === W2.id && o.kind === 'marry' && o.status === 'offered').length;
      out.backList = (s.initiatives68.wait27580 || []).length;
      for (const o of z.offers) if (o.status === 'offered') o.status = 'declined';
      // п.4: после «Подождать» один обычный отказ — правило 275.75 ждёт 36 мес., а не 72.
      {
        const T = s.clock.ticks; z.offers = z.offers.filter(o => !(o.person === W2.id && o.kind === 'marry'));
        z.offers.push({ id: 'ini27580w', person: W2.id, kind: 'marry', status: 'declined', created: T - 50, expires: T - 46, wait27580: T - 38 });
        z.offers.push({ id: 'ini27580n', person: W2.id, kind: 'marry', status: 'declined', created: T - 40, expires: T - 36 });
        z.cooldowns[W2.id + ':marry'] = T; __room();
        let q4 = null; try { q4 = offerInitiative68(W2, 'marry'); } catch (e) { out.err4 = String(e); }
        out.again4 = !!q4;
        for (const o of z.offers) if (o.status === 'offered') o.status = 'declined';
      }
      // п.5: обещанное возвращение так и не встало (висит другое предложение) — запись, а не молчание.
      {
        const T = s.clock.ticks;
        z.offers.push({ id: 'ini27580x', person: W2.id, kind: 'date', status: 'offered', created: T, expires: T + 4 });
        s.initiatives68.wait27580 = [{ id: W2.id, kind: 'children', until: T - wedCfg27580.waitTry }];
        __room(); waitMonth27580();
        out.lost5 = { left: s.initiatives68.wait27580.length, rec: recOf('Разговор не состоялся · ' + W2.name)?.text || null };
        for (const o of z.offers) if (o.status === 'offered') o.status = 'declined';
      }
      initiativeWhy68 = IW;
      // п.6: финал — партнёр жизни при втором браке: живой, а не умерший первый.
      out.fin6 = typeof partner309 === 'function' ? partner309([{ id: 'a', alive: false, partnerSince: 2000 }, { id: 'b', alive: true, partnerSince: 2010 }])?.id : null;
      // 7. Своя свадьба.
      W2.married = true;
      log('Теперь в браке', W2.name + ': вы договорились о браке.', 'Семья', true);
      out.wed0 = JSON.parse(JSON.stringify(s.wed27580 || null));
      out.item = decisionItems24().filter(i => i?.ref?.kind === 'wed27580').map(i => i.title);
      const G = __person('Друг', 75, 33, 'm'), Mo = __person('Мать', 60, 62, 'f');
      const strain0 = Mo.inner.strain;
      s.cash = c().cost * 3;
      ensureRelations(); render(); __close(); const A = SNAP(); openDecision24('wed27580', W2.id); const B = SNAP();
      out.write7 = __diff(A, B);
      out.labels7 = __labels();
      out.set7 = [...document.querySelectorAll('#modal .set273 button')].map(b => (typeof optLabel273 === 'function' ? optLabel273(b) : b.textContent.trim()));
      out.clickG = __click(new RegExp('^Позвать · ' + G.name + '$'));
      const qq = wedQuote27580('dinner', 1);
      out.quote = qq; out.modal7 = __modal(); out.money7 = money(qq.total);
      const cash0 = s.cash;
      out.pay = __click(/^Оплатить свадьбу$/);
      __close();
      out.spent = Math.round((cash0 - s.cash) * 100) / 100;
      out.wedPaid = JSON.parse(JSON.stringify(s.wed27580));
      __month();
      out.wedDone = s.wed27580?.st;
      out.wedRec = recOf('Ваша свадьба')?.text || null;
      out.hurt = Mo.inner.strain - strain0;
      out.gMem = (G.memories || []).some(m => /был на вашей свадьбе/.test(JSON.stringify(m)));
      out.moMem = (Mo.memories || []).some(m => /вы не позвали на свадьбу/.test(JSON.stringify(m)));
      out.item2 = decisionItems24().filter(i => i?.ref?.kind === 'wed27580').length;
      // 8. Не хватает денег — серая с причиной.
      W2.married = false; s.wed27580 = null; W2.married = true;
      log('Теперь в браке', W2.name + ': вы договорились о браке.', 'Семья', true);
      s.cash = 0;
      openDecision24('wed27580', W2.id);
      const pb = btn(/^Оплатить свадьбу$/);
      out.poor = { dis: !!pb?.disabled, t: __modal() };
      __close();
      // п.8: повторный брак с тем же человеком снова открывает свадьбу; п.10: оплатили, а пара распалась — запись.
      __close(); s.wed27580.st = 'done'; W2.married = false; W2.married = true;
      log('Теперь в браке', W2.name + ': вы договорились о браке.', 'Семья', true);
      out.again8 = s.wed27580?.st === 'open';
      s.cash = c().cost * 3; openDecision24('wed27580', W2.id); __click(/^Оплатить свадьбу$/); __close();
      W2.married = false; W2.role = 'Бывший партнер';
      __month();
      out.lost10 = { st: s.wed27580?.st, rec: recOf('Свадьба не состоялась · ' + W2.name)?.text || null };
      out.bad = __bad();
      return out;
    });
    if (r.error) { check(false, 'сценарий', r.error); }
    else {
      check(BASE || JSON.stringify(r.law) === JSON.stringify(['none', 'union', 'cert', 'none', 'marry', 'none', 'marry', 'union', 'marry']), '1. law27580 по стране и году', r.law);
      check(r.ru.dis && /не заключают/.test(r.ru.text) && /не заключают/.test(r.ru.why || ''), '2. Россия, пара одного пола: «Сделать предложение» серая с причиной, партнёр брак не предлагает', { d: r.ru.dis, why: r.ru.why, t: r.ru.text.slice(0, 300) });
      check(!/не заключают/.test(r.ruM), '2. пара разного пола там же — закон не мешает');
      check(r.jp.dis && r.jp.cert && r.jpClick && r.jpCert && /сертификат/.test(r.jpRec || ''), '3. Япония: брака нет, сертификат партнёрства — запись, отметка', { jp: r.jp, c: r.jpClick, rec: r.jpRec, cert: r.jpCert });
      check(!r.it.dis && /гражданский союз/.test(r.it.text) && r.itU && /гражданский союз/.test(r.itRec || ''), '4. Италия: союз вместо брака — запись «Гражданский союз»', { it: r.it.dis, rec: r.itRec, u: r.itU });
      check(!r.widow.dis, '5. второй брак: умерший супруг не держит «уже в браке»', r.widow);
      check(r.waitClick && r.wait.st === 'declined' && r.wait.list.length === 1 && r.wait.list[0][1] === 12 && r.wait.cd === 12 && /вернётесь к этому разговору/.test(r.waitRec || ''), '6. «Подождать · год»: разговор отложен на год, запись', { w: r.wait, rec: r.waitRec, l: r.waitLabels });
      check(r.back === 1 && r.backList === 0 && !r.waitErr, '6. через год партнёр возвращается к разговору сам', { back: r.back, list: r.backList, e: r.waitErr });
      check(r.wed0 && r.wed0.st === 'open' && r.item.length === 1, '7. после брака — пункт «Ваша свадьба · Имя»', { w: r.wed0, i: r.item });
      check(!r.write7.length, '7. окно свадьбы ничего не пишет', r.write7);
      check(r.clickG && r.modal7.includes(r.money7) && r.pay && r.spent === r.quote.total, '7. цена на карточке = списание при оплате', { g: r.clickG, q: r.quote, m: r.money7, spent: r.spent, pay: r.pay, t: (r.modal7 || '').slice(0, 400) });
      check(r.wedPaid?.st === 'paid' && r.wedDone === 'done' && r.wedRec && r.gMem && r.hurt > 0 && r.item2 === 0, '7. в следующем месяце — свадьба: запись с гостями, гость помнит, мать без приглашения обижена', { paid: r.wedPaid, done: r.wedDone, rec: r.wedRec, g: r.gMem, hurt: r.hurt, i: r.item2 });
      check(r.poor.dis && /Не хватает/.test(r.poor.t), '8. денег не хватает — «Оплатить свадьбу» серая с причиной', { d: r.poor.dis, t: r.poor.t.slice(0, 300) });
      check(r.set7 && r.set7.some(l => /Ужин с близкими/.test(l)) && r.set7.some(l => /^(✓ |Позвать · )/.test(l)), 'п.2. формат и гости — в «Формат и гости» карточки, не в «Подробнее»', r.set7);
      check(r.gMem && r.moMem, 'п.3. память: гость «был на вашей свадьбе», мать — «вы не позвали на свадьбу»', { g: r.gMem, m: r.moMem });
      check(r.again4 && !r.err4, 'п.4. «Подождать» — не отказ: после него один «Не сейчас» — 36 мес., а не 72', { a: r.again4, e: r.err4 });
      check(r.lost5 && r.lost5.left === 0 && /так к нему и не вернулись/.test(r.lost5.rec || ''), 'п.5. обещанный разговор не встал — запись «Разговор не состоялся»', r.lost5);
      check(r.fin6 === 'b', 'п.6. финал: при втором браке — нынешний партнёр, не умерший первый', r.fin6);
      check(r.again8, 'п.8. повторный брак с тем же человеком снова открывает свадьбу');
      check(r.lost10.st === 'lost' && /Деньги не вернуть/.test(r.lost10.rec || ''), 'п.10. оплатили, а пара распалась до свадьбы — запись', r.lost10);
      check(!r.bad.length, 'NaN и бесконечности в сохранении — нет', r.bad);
    }
    check(!errors.length, 'ошибок страницы нет', errors.slice(0, 3));
    await ctx.close();
  } finally {
    await browser.close();
  }
  console.log(`\n${pass} ok, ${fail} FAIL`);
  process.exit(fail ? 1 : 0);
})();
