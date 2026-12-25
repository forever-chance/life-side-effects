// Проверки сборки 487 «Одиночные шаблоны III» (fixes487-data.js, fixes487.js).
//   node tools/verify487_texts.js           — с индексом цен 294
//   INF=off node tools/verify487_texts.js   — без индекса
//   BASE=1 — index.html без файлов 487: проверки нового поведения падают.
//   ONLY=0,1,… — разделы.
//  0. Подключение, кэш, build414, order_check, «Что нового», без Math.random и верхних let/var, прежние тексты есть в коде.
//  1. Каждый шаблон даёт разные варианты, подряд не тот же, факты и приписки на месте; чужое не меняется; на разных зёрнах разное.
//  2. Настоящий путь игры (ответ по животному с улицы) получает вариант.
//  3. Без window.__fix487On — s побайтово как без файлов 487 (24 мес.); с флагом — без ошибок и NaN.
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..');
const D = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const { chromium } = require('playwright');
const det = require('./det27567.js');
const V454 = require('./lib/ver454');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
const INDEX0 = D('index.html');
const INDEXB = INDEX0.replace(/<script src="fixes487(-data)?\.js[^"]*"><\/script>/g, '');
const BASE = process.env.BASE === '1';
const INDEX = BASE ? INDEXB : INDEX0;
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 1400) : '')); };
const ev = (pg, fn, arg) => pg.evaluate(fn, arg).catch(e => ({ error: String(e.message || e).slice(0, 900) }));
const ONLY = process.env.ONLY ? new Set(process.env.ONLY.split(',')) : null;
const want = n => !ONLY || ONLY.has(String(n));

async function page(browser, { country = 'ru', seed = 487, gender = 'f', on = true, base = false, age = '18' } = {}) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1 });
  await ctx.addInitScript(inf => { if (inf === 'off') window.__inf294Off = true; }, process.env.INF || '');
  await ctx.addInitScript(on => { if (on) window.__fix487On = 1; }, on);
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
    const order = ORD.scripts(INDEX0), g = order.indexOf('fixes485.js'), d = order.indexOf('fixes487-data.js'), j = order.indexOf('fixes487.js'), f90 = order.indexOf('fixes27590-data.js');
    check(BASE || d > g && j === d + 1 && f90 > j && ORD.tail(order, j, f90), '0. fixes487-data.js и fixes487.js — после fixes485.js, перед fixes27590*.js', order.slice(g, j + 2));
    const raw = D('offline-assets.json'), off = JSON.parse(raw);
    check(off.includes('fixes487.js') && off.includes('fixes487-data.js') && !raw.endsWith('\n') && JSON.stringify(off) === JSON.stringify([...off].sort()), '0. offline-assets');
    check(V454.cache(D('offline-worker.js'), 317.345), '0. кэш не меньше 317.345');
    check(/build414=\{name:'(?:4(8[7-9]|9\d)|[5-9]\d\d)/.test(D('launch414-data.js')) && D('ui453-data.js').includes("['487',"), '0. build414 и «Что нового»');
    const code = D('fixes487.js') + D('fixes487-data.js');
    check(!/Math\.random/.test(code) && !/^(let|var) /m.test(code), '0. без Math.random и верхних let/var');
    const src = [['family54.js', 'хочет времени отдельно. Это просьба о личном пространстве'], ['fixes435-data.js', 'видит, что вы давно без отпуска'], ['followups352-data.js', 'вспоминает ваш общий проект'], ['travel52.js', 'Отъезд через '], ['circles347-data.js', 'вспомнили прежнюю работу ({W})'], ['catalog245.js', 'разобрать и перенести коробки'], ['feed2722.js', 'теперь вместе.'], ['circles347-data.js', 'Познакомились через общих знакомых.'], ['feed2722.js', 'решили жить отдельно. С детьми'], ['feed2722.js', 'переезжает в другой город'], ['romance18.js', 'вы оба согласны начать отношения'], ['housing42.js', 'обсудить временное проживание на три месяца'], ['pet-family79.js', 'Животное вернулось домой.'], ['events450-data.js', 'отдать под парковку'], ['friends247.js', 'Состоялось первое занятие'], ['decisions61.js', 'в счёт долга, с резервом на месяц'], ['children55.js', 'Договорились, как быть дальше.'], ['travel52.js', 'Вы вернулись к своим делам.'], ['travel52.js', 'привезли общие воспоминания']];
    check(src.every(([f, t]) => D(f).includes(t)), '0. прежние тексты есть в коде игры', src.filter(([f, t]) => !D(f).includes(t)));
  }
  const browser = await chromium.launch();
  try {
    const CASES = [
      ['quiet', 'Нужен тихий вечер', 'Анна хочет времени отдельно. Это просьба о личном пространстве; отношения продолжаются.', ['Анна']],
      ['invite', 'Зовут отдохнуть · Анна', 'Анна видит, что вы давно без отпуска: «Тебе надо выдохнуть. Поехали?» Поездка: Казань.', ['Анна', 'Казань']],
      ['project', 'Общий проект · Анна', 'Анна вспоминает ваш общий проект как лучшее, что случилось за год. Приятно это слышать.', ['Анна']],
      ['leave', 'Отпуск согласован', 'Казань · 3 дн. Отъезд через 1 мес.; согласованная зарплата сохраняется.', ['Казань · 3 дн.', '1 мес.', 'согласованная зарплата']],
      ['colleagues', 'Бывшие коллеги · Анна', 'Вы и Анна встретились — вспомнили прежнюю работу (Гостиница «Нилгири») и кто куда ушёл.', ['Анна', 'Гостиница «Нилгири»']],
      ['move', 'Помощь с переездом', 'Анна: удалось разобрать и перенести коробки. Друг благодарит за помощь.', ['Анна:']],
      ['newPair', 'Новая пара · Анна и Пётр', 'Анна и Пётр теперь вместе.', ['Анна', 'Пётр']],
      ['pair', 'Теперь пара · Анна и Пётр', 'Анна и Пётр теперь вместе. Познакомились через общих знакомых.', ['Анна', 'Пётр']],
      ['apart', 'Живут отдельно · Анна', 'Анна и Пётр решили жить отдельно. С детьми оба продолжают общаться.', ['Анна', 'Пётр']],
      ['relocate', 'Переезд · Анна', 'Анна переезжает в другой город: Казань → Пермь.', ['Анна', 'Казань → Пермь']],
      ['together', 'Вы решили быть вместе', 'Анна: вы оба согласны начать отношения.', ['Анна:']],
      ['stay', 'Близкий предложил помощь', 'Анна: готова обсудить временное проживание на три месяца.', ['Анна:']],
      ['lost', 'Животное ищет дом', 'Хозяина не нашли. Животное осмотрели, и оно ждёт нового дома.', []],
      ['found', 'Хозяин нашёлся', 'Животное вернулось домой.', []],
      ['yard', 'Новости двора', 'Соседи узнали, что сквер во дворе хотят отдать под парковку, и собираются протестовать.', []],
      ['lesson', 'Состоялось первое занятие', 'Анна · Рисование', ['Анна · Рисование']],
      ['bills', 'Можно начать закрывать старые счета', 'Появились свободные деньги. Предлагается 1 200 ₽ в счёт долга, с резервом на месяц обычных расходов.', ['1 200 ₽']],
      ['talk', 'Анна: поговорили', 'Договорились, как быть дальше.', []],
      ['home', 'Поездка осталась в памяти', 'Казань · 3 дн. Усталость снизилась на 2. Вы вернулись к своим делам. Дописка.', ['Казань · 3 дн. Усталость снизилась на 2. ', ' Дописка.']],
      ['shared', 'Поездка осталась в памяти', 'Казань · 3 дн. Вы и Анна привезли общие воспоминания.', ['Казань · 3 дн. ', 'Анна']]
    ];
    const firstBySeed = [];
    if (want(1)) {
      const { pg, ctx, errors } = await page(browser);
      const r = await ev(pg, cases => cases.map(([key, title, text, keep]) => {
        const got = [];
        for (let i = 0; i < 40; i++) { s.clock.ticks += 131; s.log = []; __room(); window.__bypass277 = true; log(title, text, 'Тест'); if (!s.log[0]) return { key, gone: title }; got.push(s.log[0].text); }
        window.__bypass277 = false;
        const set = new Set(got);
        return { key, n: set.size, repeat: got.some((x, i) => i && x === got[i - 1]), kept: got.every(x => keep.every(k => x.includes(k))), bad: got.some(x => /[{}]|undefined/.test(x)), title: s.log[0].title === title, total: typeof T487 === 'object' ? T487[key].length : 0 };
      }), CASES);
      check(Array.isArray(r), '1. прогон', r);
      for (const x of Array.isArray(r) ? r : []) check(x.n >= 3 && x.n === x.total && !x.repeat && x.kept && !x.bad && x.title, '1. «' + x.key + '»: ' + x.n + ' разных, без повтора подряд, факты на месте', x);
      const other = await ev(pg, () => { s.log = []; const a = ['Нужен тихий вечер', 'Совсем другой текст.']; log(...a, 'Тест'); const one = s.log[0].text; log('Свадьба · Анна', 'Анна и Пётр теперь вместе.', 'Тест'); return { one, two: s.log[0].text }; });
      check(other.one === 'Совсем другой текст.' && other.two === 'Анна и Пётр теперь вместе.', '1. чужой текст и заголовок не трогаются', other);
      const copy = await ev(pg, () => { const out = []; for (let i = 0; i < 6; i++) { s.clock.ticks++; s.log = []; log('Вы решили быть вместе', 'Анна: вы оба согласны начать отношения.', 'Отношения', true); const e = s.log[0], c = e.timeline88Id != null ? s.timeline88?.events?.[e.timeline88Id] : null; out.push(c ? c.text === e.text : null); } return out; });
      check(Array.isArray(copy) && copy.every(x => x !== false), '1. копия в «Траектории» — тем же текстом', copy);
      check(!errors.length, '1. без ошибок', errors);
      await ctx.close();
      for (const seed of [11, 222, 3333, 44444]) {
        const p = await page(browser, { seed });
        firstBySeed.push(await ev(p.pg, cases => cases.map(([, title, text]) => { s.log = []; log(title, text, 'Тест'); return s.log[0].text; }), CASES));
        await p.ctx.close();
      }
      const diff = CASES.filter((c, i) => new Set(firstBySeed.map(f => f[i])).size > 1).length;
      check(diff >= CASES.length * 0.6, '1. на разных зёрнах и в разные тики тексты расходятся (' + diff + ' из ' + CASES.length + ')', diff);
    }
    if (want(2)) {
      const { pg, ctx, errors } = await page(browser, { seed: 9 });
      const r = await ev(pg, () => {
        const out = [];
        for (let i = 0; i < 12; i++) {
          s.clock.ticks++; s.age = 30; s.log = []; __room();
          const z = petFamily79(); z.find = { status: 'checking', due: s.clock.ticks, owner: false, kind: 'cat' }; z.litters = [];
          petFamilyMonth79();
          const e = s.log.find(e => e.title === 'Животное ищет дом'); out.push(e ? e.text : null);
        }
        return out;
      });
      check(Array.isArray(r) && r.every(Boolean) && new Set(r).size >= 3, '2. «Животное ищет дом» из игры — разными словами', r);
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
