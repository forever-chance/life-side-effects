// Проверки сборки 514 «Частые записи: 8–12 вариантов» (fixes514-data.js, fixes514.js).
//   node tools/verify514_texts.js           — с индексом цен 294
//   INF=off node tools/verify514_texts.js   — без индекса
//   BASE=1 — index.html без файлов 514: проверки нового поведения падают.
//   ONLY=0,1,… — разделы.
//  0. Подключение, кэш, build414, order_check, «Что нового», без Math.random и верхних let/var, прежние тексты есть в коде.
//  1. Каждый шаблон даёт разные варианты, подряд не тот же, факты и приписки на месте; чужое не меняется; на разных зёрнах разное.
//  2. Настоящий путь игры (местный праздник 99/260: «остаться дома») получает вариант.
//  3. Без window.__fix514On — s побайтово как без файлов 514 (24 мес.); с флагом — без ошибок и NaN.
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..');
const D = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const { chromium } = require('playwright');
const det = require('./det27567.js');
const V454 = require('./lib/ver454');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
const INDEX0 = D('index.html');
const INDEXB = INDEX0.replace(/<script src="fixes514(-data)?\.js[^"]*"><\/script>/g, '');
const BASE = process.env.BASE === '1';
const INDEX = BASE ? INDEXB : INDEX0;
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 1400) : '')); };
const ev = (pg, fn, arg) => pg.evaluate(fn, arg).catch(e => ({ error: String(e.message || e).slice(0, 900) }));
const ONLY = process.env.ONLY ? new Set(process.env.ONLY.split(',')) : null;
const want = n => !ONLY || ONLY.has(String(n));

async function page(browser, { country = 'ru', seed = 514, gender = 'f', on = true, base = false, age = '18' } = {}) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1 });
  await ctx.addInitScript(inf => { if (inf === 'off') window.__inf294Off = true; }, process.env.INF || '');
  await ctx.addInitScript(on => { if (on) window.__fix514On = 1; }, on);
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
    const order = ORD.scripts(INDEX0), g = order.indexOf('people524.js'), d = order.indexOf('fixes514-data.js'), j = order.indexOf('fixes514.js'), f90 = order.indexOf('fixes27590-data.js');
    check(BASE || d > g && j === d + 1 && f90 > j && ORD.tail(order, j, f90), '0. fixes514-data.js и fixes514.js — после people524.js, перед fixes27590*.js', order.slice(g, j + 2));
    check(/fixes514: *(5[2-9]\d|[6-9]\d\d)\b/.test(D('tools/order_check.js')), '0. LATE.fixes514 не меньше 526');
    const raw = D('offline-assets.json'), off = JSON.parse(raw);
    check(off.includes('fixes514.js') && off.includes('fixes514-data.js') && !raw.endsWith('\n') && JSON.stringify(off) === JSON.stringify([...off].sort()), '0. offline-assets');
    check(V454.cache(D('offline-worker.js'), 394), '0. кэш не меньше 317.394');
    check(V454.dv(INDEX0, 394), '0. ?v у director277-data.js не меньше 317.394');
    check(D('ui453-data.js').includes("['514',") && /^\s*\['526',/m.test(D('ui453-data.js').split('whatsNew453=[')[1]), '0. «Что нового»: строка 514, первой — 526');
    check(D('tools/text_audit.py').includes("'fixes514-data.js'"), '0. fixes514-data.js в LIVE_DATA');
    const code = D('fixes514.js') + D('fixes514-data.js');
    check(!/Math\.random/.test(code) && !/^(let|var) /m.test(code), '0. без Math.random и верхних let/var');
    const src = [['pet-stories81.js', ' теперь засыпает на краю кровати, где спит '], ['fixes27523.js', ' прощается с человеком по имени '], ['events54.js', 'Удалось побыть с близкими и проститься.'], ['family340-data.js', "excused:'{K}: {W}. {N} <понял|поняла>.'"], ['time276.js', ' Пересмотреть неделю можно в «Нагрузке».'], ['fixes27571.js', '. Два месяца подготовки по '], ['fixes27571.js', ': вы отказались от приглашения'], ['outcomes.js', 'Можно начать новую попытку; предыдущая не гарантирует результат следующей.'], ['relationships.js', 'Ребёнок родится примерно через девять месяцев.'], ['parenthood65.js', ' готовы решать, как стать родителями. Пути — в «Стать родителем».'], ['health284.js', 'Родители отвели к врачу, по страховке — бесплатно'], ['holidays260.js', 'вы остаётесь дома и отсыпаетесь.'], ['finance43.js', 'Пришлось искать бесплатный маршрут; дорога утомительнее. Долг за проезд не создан.'], ['housing42.js', 'Предупреждение будет за месяц до конца; старые долги сохранены.'], ['aging58.js', "'Договорились о помощи: '"], ['clubs19.js', ': после нескольких встреч вы обменялись контактами.'], ['camps307-data.js', '{R} {согласился|согласилась}: в этот раз без лагеря.']];
    check(src.every(([f, t]) => D(f).includes(t)), '0. прежние тексты есть в коде игры', src.filter(([f, t]) => !D(f).includes(t)));
    const T = (() => { const ctx = {}; require('vm').createContext(ctx); require('vm').runInContext(D('fixes514-data.js') + ';this.T=T514', ctx); return ctx.T; })();
    check(Object.keys(T).length >= 15 && Object.values(T).every(l => l.length >= 8 && l.length <= 12 && new Set(l).size === l.length), '0. ключей не меньше 15, у каждого 8–12 разных вариантов', Object.entries(T).map(([k, l]) => k + ':' + l.length));
  }
  const browser = await chromium.launch();
  try {
    const CASES = [
      ['bed', 'Новое место для сна', 'Кнопка теперь засыпает на краю кровати, где спит Кира Петрова.', ['Кнопка', 'Кира Петрова']],
      ['support', 'Слова поддержки · Борис Ильин', 'Вы отправили слова поддержки: Борис Ильин прощается с человеком по имени Вера Ильина. Приехать не получилось, но вы были рядом. Решили сами: это близкий вам человек.', ['Борис Ильин', 'Вера Ильина', ' Решили сами: это близкий вам человек.']],
      ['farewell', 'Прощание · Аглая Куликова', 'Удалось побыть с близкими и проститься. Решили по-своему: это близкий вам человек.', [' Решили по-своему: это близкий вам человек.']],
      ['missed', 'Не смогли прийти · Злата Журавлёва', 'Новоселье прошло без вас: вы болели. Злата Журавлёва поняла. Вы позвонили и поздравили.', ['оселье прошло без вас', 'вы болели', 'Злата Журавлёва', 'поняла', ' Вы позвонили и поздравили.']],
      ['week', 'Неделя не помещается', 'Нужно около 85 ч в неделю, а сил хватает на 74 ч. Не хватает 11 ч: меньше времени остаётся на планы (2 ч) и на близких (9 ч). Пересмотреть неделю можно в «Нагрузке».', ['85', '74', '11 ч', 'на планы (2 ч) и на близких (9 ч)', ' Пересмотреть неделю можно в «Нагрузке».']],
      ['conf', 'Доклад в подготовке', 'Профессиональная конференция · Прикладные технологии, Екатеринбург. Два месяца подготовки по 3 ч в неделю, гонорар после выступления — 63 796 ₽.', ['Профессиональная конференция · Прикладные технологии', 'Екатеринбург', '3 ч', '63 796 ₽']],
      ['noConf', 'Без доклада', 'Профессиональная конференция · Прикладные технологии, Екатеринбург: вы отказались от приглашения.', ['Профессиональная конференция · Прикладные технологии', 'Екатеринбург']],
      ['notPreg', 'Беременность не наступила', 'Шанс был 30%. Можно начать новую попытку; предыдущая не гарантирует результат следующей.', ['30%']],
      ['preg', 'Беременность подтверждена', 'Ребёнок родится примерно через девять месяцев.', ['девят']],
      ['prepDone', 'Год подготовки к родительству завершён', 'Вы и Артур Хисамов готовы решать, как стать родителями. Пути — в «Стать родителем».', ['Артур Хисамов', '«Стать родителем»']],
      ['doc', 'Родители отвели к врачу', 'Респираторная инфекция. Родители отвели к врачу, по страховке — бесплатно, восстановление — около 1 мес.', ['нфекция', 'восстановление — около 1 мес']],
      ['stayHome', 'Летний вечер во дворе', 'Пока все отмечают «Летний вечер во дворе», вы остаётесь дома и отсыпаетесь. Решили сами: людям вы не очень доверяете.', ['«Летний вечер во дворе»', ' Решили сами: людям вы не очень доверяете.']],
      ['fare', 'На проезд не выделены деньги', 'Оплата не прошла из-за лимита или нехватки средств. Пришлось искать бесплатный маршрут; дорога утомительнее. Долг за проезд не создан.', []],
      ['temp', 'Договорились о временном жилье', 'Артур Хисамов: три месяца, вклад 8 800 ₽/мес. Помощь с переездом 31 679 ₽, сам переезд 31 679 ₽. Предупреждение будет за месяц до конца; старые долги сохранены.', ['Артур Хисамов', '8 800 ₽/мес.', '31 679 ₽']],
      ['elder', 'Помощь в быту · Тимур Пономарёв', 'Договорились о помощи: помощник за ваш счёт.', ['помощник за ваш счёт.']],
      ['met', 'Теперь вы знакомы · Илья Громов', 'Бесплатная школьная игротека: после нескольких встреч вы обменялись контактами.', ['Бесплатная школьная игротека']],
      ['camp', 'Остались дома', 'Мама согласилась: в этот раз без лагеря.', ['согласилась']]
    ];
    const firstBySeed = [];
    if (want(1)) {
      const { pg, ctx, errors } = await page(browser);
      const r = await ev(pg, cases => cases.map(([key, title, text, keep]) => {
        const got = [];
        for (let i = 0; i < 60; i++) { s.clock.ticks += 131; s.log = []; __room(); window.__bypass277 = true; log(title, text, 'Тест'); if (!s.log[0]) return { key, gone: title }; got.push(s.log[0].text); }
        window.__bypass277 = false;
        const set = new Set(got);
        return { key, n: set.size, repeat: got.some((x, i) => i && x === got[i - 1]), kept: got.every(x => keep.every(k => x.includes(k))), bad: got.some(x => /[{}]|undefined/.test(x)), title: s.log[0].title === title, total: typeof T514 === 'object' ? T514[key].length : 0, ex: got.slice(0, 3) };
      }), CASES);
      check(Array.isArray(r), '1. прогон', r);
      for (const x of Array.isArray(r) ? r : []) check(x.n >= 8 && x.n === x.total && !x.repeat && x.kept && !x.bad && x.title, '1. «' + x.key + '»: ' + x.n + ' разных, без повтора подряд, факты и приписки на месте', x);
      const other = await ev(pg, () => { s.log = []; log('Новое место для сна', 'Совсем другой текст.', 'Тест'); const one = s.log[0].text; log('Свадьба · Анна', 'Удалось побыть с близкими и проститься.', 'Тест'); return { one, two: s.log[0].text }; });
      check(other.one === 'Совсем другой текст.' && other.two === 'Удалось побыть с близкими и проститься.', '1. чужой текст и чужой заголовок не трогаются', other);
      const copy = await ev(pg, () => { const out = []; for (let i = 0; i < 6; i++) { s.clock.ticks++; s.log = []; log('Беременность подтверждена', 'Ребёнок родится примерно через девять месяцев.', 'Семья', true); const e = s.log[0], c = e.timeline88Id != null ? s.timeline88?.events?.[e.timeline88Id] : null; out.push(c ? c.text === e.text : null); } return out; });
      check(Array.isArray(copy) && copy.every(x => x !== false), '1. копия в «Траектории» — тем же текстом', copy);
      check(!errors.length, '1. без ошибок', errors);
      await ctx.close();
      for (const seed of [11, 222, 3333, 44444]) {
        const p = await page(browser, { seed });
        firstBySeed.push(await ev(p.pg, cases => cases.map(([, title, text]) => { s.log = []; log(title, text, 'Тест'); return s.log[0] && s.log[0].text; }), CASES));
        await p.ctx.close();
      }
      const diff = CASES.filter((c, i) => new Set(firstBySeed.map(f => f[i])).size > 1).length;
      check(diff >= CASES.length * 0.6, '1. на разных зёрнах тексты расходятся (' + diff + ' из ' + CASES.length + ')', diff);
    }
    if (want(2)) {
      const { pg, ctx, errors } = await page(browser, { seed: 9 });
      const r = await ev(pg, () => {
        const out = [];
        for (let i = 0; i < 12; i++) {
          s.clock.ticks++; s.log = []; __room();
          s.localEvent99 = { id: 'local99-' + s.clock.ticks, tick: s.clock.ticks, expires: s.clock.ticks + 2, status: 'offered', country: s.country, city: residenceCity(), title: 'Летний вечер во дворе ' + (i + 1), text: 'Встреча во дворе.', companion: null, holiday130: false, family178: null, price: 1 };
          window.__bypass277 = true; const ok = localChoice99(s.localEvent99.id, 'rest'); window.__bypass277 = false;
          const e = s.log.find(e => e.title === s.localEvent99.title); out.push(ok && e ? e.text : 'NO ' + ok + ' ' + JSON.stringify(s.log.slice(0, 2).map(x => x.title)));
        }
        return out;
      });
      check(Array.isArray(r) && r.every(x => !/^NO/.test(x) && x.includes('«Летний вечер во дворе ')) && new Set(r).size >= 4, '2. «остаться дома» в местный праздник — из игры разными словами', r);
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
      const r = await ev(pg, () => { for (let i = 0; i < 36; i++) __month(); return { bad: __bad(), v: (s.log || []).filter(e => e.v514).length }; });
      check(r.bad && !r.bad.length && !errors.length, '3. с флагом 36 мес. без NaN и ошибок (вариантов в «Истории»: ' + r.v + ')', r.error || r.bad || errors);
      await ctx.close();
    }
  } finally { await browser.close(); }
  console.log(`\n${pass} ok, ${fail} fail`);
  process.exit(fail ? 1 : 0);
})();
