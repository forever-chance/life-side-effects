// Проверки сборки 275.35: подсказки «Обновить оборудование» и «Частично» словами вида дела (fixes27535.js).
// Игра раздаётся с диска, сервер не нужен:  node tools/verify27535_bztext.js
//   BASE=1 — без fixes27535.js (видно, что ловит старое поведение: у театра «больше заказов»).
// Что проверяется:
// • у всех 24 профилей bzKinds272 есть equip и less; для всех 16 видов дела (3 исходных + 13 из каталога 253) и всех
//   специализаций hint «Обновить оборудование» после bzText272 — без undefined/NaN/«заказ» (кроме мастерской и ремонта);
//   сумма и «· » на месте, общего «больше заказов и выше расходы» не осталось;
// • окно «Цены, реклама и оборудование» у открытых дел: театр, кинотеатр, кафе (food253), ателье (дизайн), ферма, гостиница —
//   нужный текст на кнопке «Обновить оборудование»; подписи кнопок прежние, сумма — та же, что списывает developEnterprise156;
// • «Как вы ведёте дело»: у «Частично» — «меньше спектаклей» у театра, «меньше сеансов» у кинотеатра, без «заказ» там, где его нет;
// • ошибок на странице нет; файл подключён по порядку, есть в офлайн-кэше.
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png' };
const INDEX = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const BASE = process.env.BASE === '1';
let pass = 0, fail = 0;
const check = (label, ok, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 900) : '')); };
// Где «заказ» уместен по смыслу вида (мастерские и ремонт).
const ORDERS_OK = ['repair', 'craft'];

async function open(browser) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
  await ctx.addInitScript(inf => { if (inf === 'off') window.__inf294Off = true; }, process.env.INF || ''); /* 294: INF=off — без индекса цен и вклада */
  await ctx.route('**/*', r => {
    const u = new URL(r.request().url());
    if (u.hostname !== 'game.local') return r.abort();
    const rel = decodeURIComponent(u.pathname).replace(/^\/+/, '') || 'index.html';
    const f = path.join(ROOT, rel);
    if (!f.startsWith(ROOT) || !fs.existsSync(f)) return r.fulfill({ status: 404, body: '' });
    const body = rel === 'offline-game.js' ? '' : rel === 'index.html' && BASE ? INDEX.replace(/<script src="fixes27535\.js[^"]*"><\/script>/g, '') : fs.readFileSync(f);
    r.fulfill({ status: 200, body, headers: { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' } });
  });
  const pg = await ctx.newPage();
  const errors = [];
  pg.on('pageerror', e => errors.push(String(e.message)));
  pg.on('console', m => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) errors.push('console: ' + m.text()); });
  await pg.goto('http://game.local/index.html');
  await pg.waitForFunction("typeof start==='function'&&document.querySelector('#country')");
  return { pg, ctx, errors };
}
async function life(pg, country, age = '30') {
  await pg.evaluate(([c, a]) => {
    if (!document.querySelector('#country')) intro();
    for (const [k, v] of [['startAge', a], ['country', c]]) { const e = document.getElementById(k); if (!e) continue; e.value = v; e.dispatchEvent(new Event('change', { bubbles: true })); }
  }, [country, age]);
  await pg.click('text=Родиться');
  await pg.waitForFunction("typeof s!=='undefined'&&s&&s.clock&&!document.querySelector('#country')");
  await pg.evaluate(() => {
    try { if (typeof startupNotice180 === 'function' && startupNotice180()) finishStartup180(false); if (typeof tutorialActive180 === 'function' && tutorialActive180()) endTutorial180('skipped'); } catch (e) {}
    if ($('#modal').open) closeModal();
    s.pending = []; s.clock.running = false; s.illness = null; s.skill = 60; s.age = 30;
  });
}

(async () => {
  console.log(BASE ? 'BASE: без fixes27535.js' : 'код: fixes27535.js');
  const browser = await chromium.launch();

  // ---------- 1. Профили и подсказки по всем видам ----------
  {
    const { pg, ctx, errors } = await open(browser);
    await life(pg, 'ca');
    const r = await pg.evaluate(() => {
      const out = { profiles: Object.keys(bzKinds272), noEquip: [], types: new Set(), rows: [], bad: [] };
      for (const k of out.profiles) if (!bzKinds272[k].equip || !bzKinds272[k].less) out.noEquip.push(k);
      const eq = 'Обновить оборудование', hint0 = '9 456 C$ · больше заказов и выше расходы', part0 = '15 ч/нед. · меньше заказов';
      for (const [type, specs] of Object.entries(enterpriseSpecialties153)) for (const sp of Object.keys(specs)) {
        const b = { type, specialty: sp, ...(sp === 'school196' ? { school196: {} } : {}) }, k = bzKind272(b);
        out.types.add(type);
        const h = bzText272(b, hint0), p = bzText272(b, part0);
        out.rows.push({ type, sp, k, h, p });
      }
      out.typeCount = out.types.size; out.types = [...out.types];
      return out;
    });
    check('24 профиля bzKinds272, у каждого есть equip и less', r.profiles.length === 24 && BASE ? true : r.profiles.length === 24 && !r.noEquip.length, r.noEquip);
    check('видов дела 16', r.typeCount === 16, r.types);
    const kinds = [...new Set(r.rows.map(x => x.k))];
    check('специализации каталога покрывают все 24 профиля', kinds.length === 24, kinds.length + ': ' + kinds.join(' '));
    if (!BASE) {
      const bad = r.rows.filter(x => /undefined|NaN|null|\[object/.test(x.h + x.p) || !x.h.startsWith('9 456 C$ · ') || !x.p.startsWith('15 ч/нед. · '));
      check('hint «Обновить оборудование» и «Частично» у всех видов — без undefined/NaN, сумма и часы на месте', !bad.length, bad.slice(0, 3));
      const old = r.rows.filter(x => /больше заказов и выше расходы|меньше заказов$/.test(x.h + '|' + x.p) && !ORDERS_OK.includes(x.k) && x.k !== 'x');
      check('общего «больше заказов и выше расходы» не осталось', !r.rows.some(x => x.h.includes('больше заказов и выше расходы')), r.rows.filter(x => x.h.includes('больше заказов и выше расходы')).slice(0, 3));
      void old;
      const order = r.rows.filter(x => /заказ/i.test(x.h + ' ' + x.p) && !ORDERS_OK.includes(x.k));
      check('«заказ» только там, где он есть у вида (мастерская, ремонт)', !order.length, order.slice(0, 4));
      const seen = {}; for (const x of r.rows) seen[x.k] = x.h;
      check('у разных профилей — свои тексты (24 разных подсказки)', new Set(Object.values(seen)).size === 24, seen);
      if (process.env.TABLE) for (const [k, h] of Object.entries(seen)) console.log('   ', k.padEnd(11), h);
    } else {
      check('BASE: у театра общее «больше заказов» (ловит старое поведение)', r.rows.find(x => x.k === 'theatre').h.includes('больше заказов'), r.rows.find(x => x.k === 'theatre'));
    }
    check('1. без ошибок страницы', !errors.length, errors.slice(0, 3));
    await ctx.close();
  }

  // ---------- 2. Окно у открытых дел ----------
  // Не в каждой стране есть все виды каталога, а право на работу — только дома: две жизни (Канада, США).
  for (const [cc, names] of [['ca', ['theatre', 'cinema', 'design', 'farm']], ['us', ['food', 'lodging']]]) {
    const { pg, ctx, errors } = await open(browser);
    await life(pg, cc);
    const want = {
      theatre: /новый свет и звук — больше зрителей, выше расходы$/, cinema: /больше сеансов и зрителей, выше расходы$/, food: /больше гостей за вечер, выше расходы$/,
      design: /больше проектов в работе, выше расходы$/, farm: /больше урожая на продажу, выше расходы$/, lodging: /больше гостей, выше расходы$/
    };
    const r = await pg.evaluate(names => {
      const out = {};
      const cases = {
        theatre: ['culture253', k => bzKind272({ type: 'culture253', specialty: k }) === 'theatre'],
        cinema: ['culture253', k => bzKind272({ type: 'culture253', specialty: k }) === 'cinema'],
        food: ['food253', () => true], farm: ['farm253', () => true], lodging: ['lodging253', () => true],
        design: ['studio', k => k === 'design']
      };
      for (const name of names) {
        const [type, test] = cases[name];
        let sp = null;
        for (const [k] of enterpriseEntries253(type)) {
          if (!test(k) || k === 'school196') continue;
          s.enterprise152 = null; s.otherEnterprises168 = []; s.cash = 1e9;
          if (startEnterprise152(type, 'Проверка', k)) { sp = k; break; }
        }
        if (!sp) { out[name] = { none: true }; continue; }
        const b = s.enterprise152;
        b.cash = 1e9;
        const row = { kind: bzKind272(b), sp };
        enterpriseMenu152(); /* 562: textContent — «Масло» пишет кнопки прописными (text-transform), innerText отдаёт их так */
        row.card = [...document.querySelectorAll('#modal .options button')].map(x => [...x.childNodes].map(n => n.textContent).join(" ").trim().replace(/\s+/g, ' '));
        // Кнопка «Цены, реклама и оборудование» открывает окно развития.
        const btn = [...document.querySelectorAll('#modal .options button')].find(x => /Цены, реклама и оборудование/.test(x.textContent));
        row.hasBtn = !!btn;
        if (btn) btn.click();
        row.dev = [...document.querySelectorAll('#modal .options button')].map(x => [...x.childNodes].map(n => n.textContent).join(" ").trim().replace(/\s+/g, ' '));
        row.money = money(enterpriseInvestment156(b, 'equipment')).replace(/\s+/g, ' ');
        row.title = document.querySelector('#modal h2,#modal .title')?.textContent || '';
        if ($('#modal').open) closeModal();
        // Режим «Частично».
        enterpriseMenu152();
        const mb = [...document.querySelectorAll('#modal .options button')].find(x => /Как вы ведёте дело/.test(x.textContent));
        if (mb) mb.click();
        row.modes = [...document.querySelectorAll('#modal .options button')].map(x => [...x.childNodes].map(n => n.textContent).join(" ").trim().replace(/\s+/g, ' '));
        if ($('#modal').open) closeModal();
        out[name] = row;
      }
      return out;
    }, names);
    for (const name of names) {
      const re = want[name];
      const x = r[name];
      if (!x || x.none) { check(name + ': дело открылось', false, x); continue; }
      const eq = (x.dev || []).find(t => /^Обновить оборудование/.test(t)) || '';
      if (BASE) { check(name + ': BASE — общая подсказка со «больше заказов»', /больше заказов и выше расходы/.test(eq), eq); continue; }
      check(name + ' (' + x.kind + '): «Обновить оборудование» — ' + re.source, x.hasBtn && re.test(eq), [x.hasBtn, eq, x.dev]);
      check(name + ': подпись кнопки прежняя, сумма та же, что в расчёте', /^Обновить оборудование /.test(eq) && eq.replace(/\s+/g, ' ').includes(x.money + ' '), [eq, x.money]);
      check(name + ': в окне нет undefined/NaN', !(x.dev || []).some(t => /undefined|NaN/.test(t)) && !(x.modes || []).some(t => /undefined|NaN/.test(t)), x.dev);
      const part = (x.modes || []).find(t => /^Частично/.test(t)) || '';
      if (name === 'theatre') check('театр: «Частично» — меньше спектаклей', /меньше спектаклей/.test(part), part);
      if (name === 'cinema') check('кинотеатр: «Частично» — меньше сеансов', /меньше сеансов/.test(part), part);
      if (name === 'food') check('кафе: «Частично» — без «заказ»', part && !/заказ/.test(part), part);
    }
    if (process.env.TABLE) for (const [n, x] of Object.entries(r)) console.log('   ', n, (x.dev || []).filter(t => /оборудование/.test(t)).join(' | '), '\n        ', (x.modes || []).filter(t => /^Частично/.test(t)).join(''));
    check('2. без ошибок страницы', !errors.length, errors.slice(0, 3));
    await ctx.close();
  }

  await browser.close();
  // ---------- 3. Подключение и офлайн ----------
  if (!BASE) {
    const assets = JSON.parse(fs.readFileSync(path.join(ROOT, 'offline-assets.json'), 'utf8'));
    check('офлайн: fixes27535.js в offline-assets.json, список по алфавиту', assets.includes('fixes27535.js') && JSON.stringify(assets) === JSON.stringify([...assets].sort()));
    const order = [...INDEX.matchAll(/<script src="([^"?]+)/g)].map(m => m[1]), at = f => order.indexOf(f);
    check('index.html: fixes27535.js после business272.js и fixes27528.js, перед windows273.js, ?v=275.35',
      at('fixes27535.js') > at('business272.js') && at('fixes27535.js') > at('fixes27528.js') && at('fixes27535.js') < at('windows273.js') && /fixes27535\.js\?v=275\.35/.test(INDEX));
    check('в файле нет lookbehind', !/\(\?<[=!]/.test(fs.readFileSync(path.join(ROOT, 'fixes27535.js'), 'utf8')));
  }
  console.log(`\n${pass} ok, ${fail} FAIL`);
  process.exit(fail ? 1 : 0);
})();
