// Проверки сборки 313 «Отзывы на ваши работы» (reviews313-data.js, reviews313.js; строка в director277-data.js).
// Игра раздаётся с диска, сервер не нужен:  node tools/verify313_reviews.js
//   BASE=1 — без reviews313-data.js и reviews313.js (видно, что проверки ловят старое поведение: отзывов нет).
//   INF=off — без индекса цен 294 (как в release-suite).  DOCS=1 — пересобрать docs/plans/creative/texts-reviews.md.
//   SHOW=1 — напечатать образцы записей.
// Что проверяется:
// • данные: перед {T} в цитатах нет предлога (название только в именительном); у всех направлений (и у обложек/иллюстраций к книге) — цитаты критиков и публики на три тона, у кино и
//   театра — об актёрской работе, строки разрыва и концовки; имена критиков и газеты — у всех 25 стран;
// • выход: заказ в портфолио после сборки получает план (через 1–2 мес.), своя работа для портфолио и старая работа — нет;
//   книга — при публикации; за месяц выхода — одна запись «Отзывы · «…»» (класс «ответ»), 1–3 цитаты в «ёлочках»,
//   без undefined/NaN; запись один раз; репутация 262 сдвигается чуть-чуть и в её пределах;
// • тон: от качества (хорошие работы чаще в восторге), все три тона встречаются, большой разрыв редок (< 10%) и всегда
//   с объяснением; у книги — по её «критике / аудитории»; результат — тот же при повторном расчёте (h2752);
// • случайные числа игры не тратятся; отрисовка (карточка, список работ, карточка книги) ничего не пишет;
// • карточка работы: «Отзывы: критики — …, зрители — …» и раздел «Отзывы» с цитатами; после перезагрузки — то же;
// • подключение по порядку (после finale309, перед forks306), офлайн-кэш, класс записи.
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png' };
const BASE = process.env.BASE === '1', INF = process.env.INF === 'off';
const ALL = ['nl', 'rs', 'ru', 'us', 'br', 'jp', 'fr', 'es', 'de', 'uk', 'ca', 'kr', 'cn', 'mx', 'it', 'au', 'tr', 'za', 'th', 'no', 'in', 'id', 'eg', 'ma', 'pl'];
const TAGS = /<script src="reviews313(-data)?\.js[^"]*"><\/script>/g;
let pass = 0, fail = 0;
const check = (label, ok, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 900) : '')); };
const ev = (pg, fn, arg) => pg.evaluate(fn, arg).catch(e => ({ error: String(e.message || e).slice(0, 600) }));

async function open(browser, ctx = null) {
  ctx = ctx || await browser.newContext({ viewport: { width: 390, height: 844 } });
  if (INF) await ctx.addInitScript(() => { window.__inf294Off = true; });
  await ctx.route('**/*', r => {
    const u = new URL(r.request().url()); if (u.hostname !== 'game.local') return r.abort();
    const rel = decodeURIComponent(u.pathname).replace(/^\/+/, '') || 'index.html', f = path.join(ROOT, rel);
    if (!f.startsWith(ROOT) || !fs.existsSync(f)) return r.fulfill({ status: 404, body: '' });
    r.fulfill({ status: 200, body: BASE && rel === 'index.html' ? fs.readFileSync(f, 'utf8').replace(TAGS, '') : rel === 'offline-game.js' ? '' : fs.readFileSync(f), headers: { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' } });
  });
  const pg = await ctx.newPage(); const errors = [];
  pg.on('pageerror', e => errors.push(e.message));
  await pg.goto('http://game.local/index.html');
  await pg.waitForFunction("typeof start==='function'&&(document.querySelector('#country')||(typeof s!=='undefined'&&s&&s.clock))");
  return { pg, errors, ctx };
}
async function life(pg, country, gender) {
  await pg.evaluate(([c, g]) => {
    if (!document.querySelector('#country')) intro();
    const e = document.getElementById('country'); e.value = c; e.dispatchEvent(new Event('change', { bubbles: true }));
    const gs = document.getElementById('gender'); if (gs) { gs.value = g; gs.dispatchEvent(new Event('change', { bubbles: true })); }
  }, [country, gender]);
  await pg.click('text=Родиться'); await pg.waitForFunction("typeof s!=='undefined'&&s&&s.clock&&!document.querySelector('#country')");
  await pg.evaluate(() => { try { if (typeof startupNotice180 === 'function' && startupNotice180()) finishStartup180(false); if (typeof tutorialActive180 === 'function' && tutorialActive180()) endTutorial180('skipped'); } catch (e) {} if ($('#modal').open) closeModal(); s.pending = []; });
}
async function helpers(pg) {
  await pg.evaluate(() => {
    window.T = {
      close() { if ($('#modal').open) closeModal(); s.pending = []; },
      adult() {
        s.age = Math.max(s.age, 32); s.cash = Math.max(s.cash, 5e6); s.job = null; s.clock.running = false; s.clock.fatigue = 0; s.illness = null;
        const sp = specialtyState46(); for (const k of Object.keys(formats47)) sp.skills[k] = 80;
        creative47().applications.length = 0; s.clock.tasks = s.clock.tasks.filter(t => !['creativeWork47', 'creativeReview47'].includes(t.kind));
      },
      modal() { return { title: $('#modal h2')?.textContent || '', all: $('#modal').innerText.replace(/\s+/g, ' ') }; },
      app(track, over = {}) {
        const o0 = creativeMarket47(track)[0];
        const o = { ...o0, ...over, id: id16('t313'), samples: 0, quality: 0, skill: 0, created: s.clock.ticks, expires: s.clock.ticks + 3 }; delete o.plan293;
        const a = { id: id16('creativeApp47'), offer: o, status: 'offered', tick: s.clock.ticks, until: s.clock.ticks + 3, roll: 0, probability: 1 };
        creative47().applications.push(a); return a;
      },
      // Заказ в портфолио: принять, закончить. Возвращает работу.
      work(track, over = {}) {
        const a = T.app(track, over); acceptCreative47(a.id);
        const t = s.clock.tasks.find(t => t.id === a.task); t.progress = t.duration; t.state = 'active'; finishTask(t);
        return creative47().works.find(w => w.id === t.id);
      },
      // Месяц без событий вокруг: только то, что зовёт ход времени.
      month(n = 1) { for (let i = 0; i < n; i++) { s.clock.ticks++; s.clock.month = (s.clock.month + 1) % 12; if (s.director277) s.director277.y = null; autonomousMonth(); s.pending = []; if ($('#modal').open) closeModal(); } },
      logs(re) { return s.log.filter(e => re.test(e.title)); },
      rnd(fn) { const r0 = Math.random; let n = 0; Math.random = () => { n++; return r0(); }; try { fn(); } finally { Math.random = r0; } return n; }
    };
  });
}

(async () => {
  const idx = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  if (!BASE) {
    const order = ['finale309.js', 'elder311.js', 'reviews313-data.js', 'reviews313.js', 'forks306.js', 'storage304.js', 'bootstrap61.js'].map(f => idx.indexOf('src="' + f));
    check('0. подключение: после finale309 и elder311, перед forks306, storage304, bootstrap61', order.every((v, i) => v > 0 && (!i || v > order[i - 1])), order);
    const assets = JSON.parse(fs.readFileSync(path.join(ROOT, 'offline-assets.json'), 'utf8'));
    check('0. офлайн: файлы в offline-assets.json, кэш поднят', assets.includes('reviews313.js') && assets.includes('reviews313-data.js') && /life-offline-31[3-9]/.test(fs.readFileSync(path.join(ROOT, 'offline-worker.js'), 'utf8')));
    check('0. text_audit видит данные (LIVE_DATA, разметка)', /'reviews313-data\.js'/.test(fs.readFileSync(path.join(ROOT, 'tools/text_audit.py'), 'utf8')));
  }
  const browser = await chromium.launch();
  const samples = [];
  for (const [cc, g] of [['ru', 'f'], ['us', 'm'], ['eg', 'f']]) {
    console.log(`--- ${cc} (${g === 'f' ? 'героиня' : 'герой'})`);
    const { pg, errors, ctx } = await open(browser);
    await life(pg, cc, g); await helpers(pg);

    if (BASE) {
      const r = await ev(pg, () => { T.adult(); const w = T.work('cinema', { specialty184: 'acting', level184: 2 }); T.month(3); return { plan: !!w.rev313, logs: T.logs(/^Отзыв/).length }; });
      check('BASE: без файлов отзывов нет (старое поведение)', !r.error && !r.plan && r.logs === 0, r);
      await ctx.close(); continue;
    }

    // 1. Данные.
    if (cc === 'ru') {
      const r1 = await ev(pg, (ALL) => {
        const bad = [], tones = ['rave', 'mixed', 'pan'];
        for (const [k, Q] of Object.entries(reviewQuotes313)) for (const side of ['c', 'a']) for (const t of tones) if (!(Q[side]?.[t]?.length >= 2)) bad.push(k + ':' + side + ':' + t);
        for (const k of ['cinema', 'theatre']) for (const t of tones) if (!reviewQuotes313[k].act?.[t]?.length) bad.push(k + ':act:' + t);
        for (const k of Object.keys(formats47)) if (!reviewQuotes313[k]) bad.push('нет направления ' + k);
        for (const k of Object.keys(formats47)) if (k !== 'theatre' && !outlets313[k]?.length) bad.push('нет изданий ' + k);
        for (const side of ['c', 'a']) if (!reviewGap313[side].any?.length) bad.push('разрыв ' + side);
        for (const t of tones) if (!reviewEnds313[t]?.length) bad.push('концовка ' + t);
        for (const c of ALL) { const o = reviewOutlets2861[c]; if (!o?.names?.length || !o?.paper?.length || !o?.critic?.length || !o?.blog?.length) bad.push('страна ' + c); }
        const all = JSON.stringify([reviewQuotes313, reviewGap313, reviewEnds313, outlets313, audience313]);
        if (/undefined|NaN|\.\.(?!\.)/.test(all)) bad.push('мусор в текстах');
        // Название не склоняется: {T} — только в именительном (подлежащее, после тире), без предлога перед ним.
        const PREP = /(^|[^А-Яа-яЁё])(после|до|в|во|о|об|обо|на|по|про|для|из|от|у|с|со|к|ко|за|над|под|при|без|через|между|перед|вокруг|среди|кроме|ради|вроде|насчёт)\s*$/i;
        for (const q of JSON.stringify(reviewQuotes313).match(/"[^"]*\{T\}[^"]*"/g) || []) { const pre = q.slice(1).split('{T}')[0]; if (PREP.test(pre) || !/(^|[.!?…] )$/.test(pre)) bad.push('{T} не в начале предложения (подлежащее или перед тире) или после предлога: ' + q); }
        return bad;
      }, ALL);
      check('1. данные: цитаты на все направления, стороны и тона; актёрские; разрыв; концовки; все 25 стран', !r1.error && r1.length === 0, r1);
    }

    // 2. Выход заказа → план; своя работа и старая — без плана; месяц выхода — одна запись.
    const r2 = await ev(pg, () => {
      T.adult(); const out = { bad: [] };
      const t0 = s.clock.ticks;
      const w = T.work('cinema', { specialty184: 'acting', level184: 3 });
      out.plan = w.rev313 && { ...w.rev313 }; out.t0 = t0;
      // Старая работа (как из сохранения до 313) и своя работа для портфолио.
      creative47().works.push({ id: 'old313', title: 'Старая работа', track: 'music', quality: 80, tick: t0 - 30, kind: 'paid', country: s.country });
      out.sample = (() => { const t = { id: id16('task'), kind: 'creativeWork47', track: 'finearts', title47: 'Серия иллюстраций', progress: 3, duration: 3, state: 'active', hours: 4, country47: s.country, label: 'Серия' }; s.clock.tasks.push(t); finishTask(t); return creative47().works.find(x => x.id === t.id); })();
      out.samplePlan = !!out.sample?.rev313;
      const before = T.logs(/^Отзыв/).length, rep0 = s.reputation262?.cinema?.value ?? 1;
      out.rnd = T.rnd(() => T.month(2));
      out.logs = T.logs(/^Отзыв/).slice(0, 3).map(e => ({ title: e.title, text: e.text, tag: e.tag }));
      out.n = T.logs(/^Отзыв/).length - before;
      out.done = !!w.rev313?.done; out.r = w.rev313;
      out.old = !!creative47().works.find(x => x.id === 'old313').rev313;
      out.rep = (s.reputation262?.cinema?.value ?? 1) - rep0;
      T.month(3); out.n2 = T.logs(/^Отзыв/).length - before;
      out.cls = recordClass277(out.logs[0]?.title || '', 'Творчество', false);
      out.err = window.__errors313 || [];
      return out;
    });
    const p2 = r2.plan;
    check('2. заказ в портфолио: план отзывов через 1–2 мес.', !r2.error && p2 && p2.v === 313 && p2.at >= r2.t0 + 1 && p2.at <= r2.t0 + 2, r2.error || p2);
    check('2. своя работа для портфолио и старая работа — без отзывов', !r2.error && !r2.samplePlan && !r2.old, r2);
    check('2. за месяц выхода — одна запись «Отзывы · «…»» (класс «ответ»), потом больше нет', !r2.error && r2.done && r2.n === 1 && r2.n2 === 1 && /^Отзывы? · «[^»]+»$/.test(r2.logs[0]?.title) && r2.cls === 'answer', r2);
    const it2 = r2.r?.items || [];
    check('2. 1–3 цитаты в «ёлочках», источник у каждой, без undefined/NaN', it2.length >= 1 && it2.length <= 3 && it2.every(it => it.who && it.q && !/undefined|NaN|\{|\[/.test(it.who + it.q)) && it2.every(it => r2.logs[0].text.includes('«' + it.q)), it2);
    check('2. репутация 262 сдвигается чуть-чуть (|Δ| ≤ 0,04) и по тону', !r2.error && Math.abs(r2.rep) <= .0401 && (r2.r.tone === 'mixed' ? r2.rep === 0 : r2.r.tone === 'rave' ? r2.rep > 0 : r2.rep < 0), { rep: r2.rep, tone: r2.r?.tone });
    check('2. ошибок в коде отзывов нет', !r2.error && r2.err.length === 0, r2.err);
    if (!r2.error) samples.push(r2.logs[0]);

    // 3. Случайные числа: расчёт и запись отзывов не трогают Math.random.
    const r3 = await ev(pg, () => {
      T.adult(); const w = T.work('music', { specialty184: 'performance', level184: 2 });
      w.rev313.at = s.clock.ticks;
      const n = T.rnd(() => settle313(w, null));
      const I = info313(w, null), again = reviewsFor313(I, w.rev313);
      return { n, same: JSON.stringify(again.items) === JSON.stringify(w.rev313.items) && again.tone === w.rev313.tone };
    });
    check('3. settle313 не тратит случайных чисел; повторный расчёт даёт то же (h2752)', !r3.error && r3.n === 0 && r3.same, r3);

    // 4. Все направления и специализации: отзывы собираются, тексты без мусора, род героя подставлен.
    const r4 = await ev(pg, () => {
      T.adult(); const out = { bad: [], ex: [] };
      for (const [track, keys] of Object.entries(specialties184)) for (const key of Object.keys(keys)) for (const L of [1, 4]) {
        const w = T.work(track, { specialty184: key, level184: L, title: specialties184[track][key] + ' · ' + formats47[track][L > 1 ? 2 : 1] });
        if (!w?.rev313) { out.bad.push(track + ':' + key + ' нет плана'); continue; }
        w.rev313.at = s.clock.ticks; settle313(w, null);
        const r = w.rev313, txt = s.log.find(e => /^Отзыв/.test(e.title))?.text || '';
        if (!r.done || /undefined|NaN|\{T\}|\[|\]|\{aud/.test(txt) || !r.items.every(it => it.q && it.who)) out.bad.push({ track, key, L, txt });
        if (L === 4) out.ex.push(txt);
      }
      return out;
    });
    check('4. все специализации всех направлений: отзывы без мусора и разметки', !r4.error && r4.bad.length === 0, r4.error || r4.bad.slice(0, 3));
    if (!r4.error) samples.push(...r4.ex.slice(0, cc === 'ru' ? 30 : 3).map(t => ({ text: t })));

    // 5. Тон: качество, все тоны, разрыв редок и с объяснением; у книги — её числа.
    if (cc === 'ru') {
      const r5 = await ev(pg, () => {
        const tracks = Object.keys(formats47), out = { cnt: { rave: 0, mixed: 0, pan: 0 }, hi: 0, lo: 0, nHi: 0, nLo: 0, gap: 0, gapNoWhy: 0, n2: 0, items: 0, sides: { c: { rave: 0, mixed: 0, pan: 0 }, a: { rave: 0, mixed: 0, pan: 0 } } };
        for (let i = 0; i < 3000; i++) {
          const track = tracks[i % tracks.length], q = 30 + (i * 37 % 61), L = 1 + (i % 5), rep = 1 + (i % 7) * .15;
          const I = { id: 'sim313-' + i, track, book: false, nk: 'film', title: 'Проба', genre: ['драма', 'комедия', 'экспериментальное кино', 'детектив', ''][i % 5], cc: 'ru', L, q, acting: false };
          const r = reviewsFor313(I, { rep });
          out.cnt[r.tone]++; out.items += r.n;
          if (r.c) out.sides.c[r.c]++; if (r.a) out.sides.a[r.a]++;
          if (q >= 80) { out.nHi++; if (r.tone === 'rave') out.hi++; }
          if (q <= 40) { out.nLo++; if (r.tone === 'rave') out.lo++; }
          if (r.c && r.a) { out.n2++; if (Math.abs(toneVal313[r.c] - toneVal313[r.a]) === 2) { out.gap++; if (!r.gap) out.gapNoWhy++; } }
        }
        // Книга: тон сторон — по её «критике / аудитории».
        const B = (c, a) => reviewsFor313({ id: 'b313-' + c + '-' + a, track: 'literature', book: true, self: false, nk: 'novel', title: 'Книга', genre: 'Детектив', cc: 'ru', L: 3, q: 60, c: c / 100, a: a / 100 }, { rep: 1 });
        out.book = [B(90, 15), B(20, 90), B(85, 85), B(20, 20)].map(r => ({ c: r.c, a: r.a, gap: r.gap }));
        return out;
      });
      const N = 3000;
      check('5. встречаются все три тона (каждый ≥ 10%)', !r5.error && Object.values(r5.cnt).every(v => v >= N * .1), r5.cnt);
      check('5. хорошие работы (качество ≥ 80) в восторге заметно чаще слабых (≤ 40)', !r5.error && r5.hi / r5.nHi > 3 * (r5.lo / Math.max(1, r5.nLo)) && r5.hi / r5.nHi > .3, { hi: r5.hi / r5.nHi, lo: r5.lo / r5.nLo });
      check('5. большой разрыв «одни в восторге, другие разгромно» — редкость (< 10% у отзывов с обеими сторонами) и всегда с объяснением', !r5.error && r5.gap / r5.n2 < .1 && r5.gap > 0 && r5.gapNoWhy === 0, { gap: r5.gap, n2: r5.n2, noWhy: r5.gapNoWhy });
      check('5. книга: тон критиков и читателей — по её числам, разрыв с объяснением', !r5.error && r5.book[0].c === 'rave' && r5.book[0].a === 'pan' && !!r5.book[0].gap && r5.book[1].c === 'pan' && r5.book[1].a === 'rave' && !!r5.book[1].gap && !r5.book[2].gap && r5.book[3].c === 'pan', r5.book);
      console.log('     тоны:', JSON.stringify(r5.cnt), 'стороны:', JSON.stringify(r5.sides), 'разрыв:', r5.gap + '/' + r5.n2, 'отзывов в среднем:', (r5.items / N).toFixed(2));
    }

    // 6. Книга: публикация → план → отзывы; карточка книги.
    const r6 = await ev(pg, () => {
      T.adult(); const x = creative27();
      const p = { id: 'bk313-' + s.clock.ticks, title: 'Тихая комната', genre: 'Детектив', scale: 12, progress: 12, hours: 4, quality: 70, status: 'review', due: s.clock.ticks + 1, roll: 0, criticsRoll: .5, marketRoll: .5, route: 'publisher', spent: 0, income: 0, history: [], payments: [] };
      x.projects.push(p);
      const out = {};
      T.month(1); out.status = p.status; out.plan = p.rev313 && { ...p.rev313 }; out.released = p.released;
      T.month(2); out.done = !!p.rev313?.done; out.log = s.log.find(e => e.title === 'Отзывы · «Тихая комната»' || e.title === 'Отзыв · «Тихая комната»')?.text || '';
      out.tones = p.rev313 && { c: p.rev313.c, a: p.rev313.a, crit: p.critics, aud: p.audience };
      const snap = JSON.stringify(s.creative27);
      bookMenu27(p.id); out.card = T.modal().all; T.close();
      out.pure = JSON.stringify(s.creative27) === snap;
      return out;
    });
    check('6. книга: опубликована → план; через 1–2 мес. запись с отзывами', !r6.error && r6.status === 'published' && r6.plan?.at >= r6.released + 1 && r6.done && /^Детектив «Тихая комната»\. .*«/.test(r6.log), r6);
    check('6. карточка книги: строка «Отзывы: критики — …, читатели — …» и раздел с цитатами; отрисовка ничего не пишет', !r6.error && /Отзывы? критики — \S+, читатели — /.test(r6.card) && r6.pure, r6.error || r6.card?.slice(0, 600));
    if (!r6.error) samples.push({ text: r6.log });

    // 7. Карточка работы и список работ: читают сохранённое и ничего не пишут; перезагрузка.
    const r7 = await ev(pg, () => {
      T.adult(); const w = T.work('theatre', { specialty184: 'acting', level184: 3 });
      w.rev313.at = s.clock.ticks; T.month(1);
      // Прежний код при первом показе сам заводит details60 у работ без карточки — прогреваем один раз.
      workDetail60(w.id); T.close(); completedWorks60(); T.close();
      const snap = JSON.stringify(s.creative47) + JSON.stringify(s.reputation262);
      workDetail60(w.id); const card = T.modal().all; T.close();
      completedWorks60(); const list = [...document.querySelectorAll('#modal .rev313')].map(e => e.textContent); T.close();
      const pure = JSON.stringify(s.creative47) + JSON.stringify(s.reputation262) === snap;
      save(); if (typeof flushSave264 === 'function') flushSave264();
      return { id: w.id, card, list, pure, items: w.rev313.items.map(it => it.q) };
    });
    check('7. карточка работы: строка «Отзывы» и раздел с цитатами', !r7.error && /Отзывы? (критики|зрители) — /.test(r7.card) && r7.items.every(q => r7.card.includes(q)), r7.error || r7.card?.slice(0, 700));
    check('7. список работ — строка «Отзывы: …»; отрисовка ничего не пишет', !r7.error && r7.list.length >= 1 && r7.pure, r7);
    if (!r7.error) {
      await pg.evaluate(() => typeof store304 !== 'undefined' && store304.idle ? store304.idle() : null).catch(() => {});
      await pg.waitForTimeout(600);
      await pg.reload(); await pg.waitForFunction("typeof s!=='undefined'&&s&&s.clock&&s.creative47"); await helpers(pg);
      const r7b = await ev(pg, (id) => { T.close(); workDetail60(id); const c = T.modal().all; T.close(); return { card: c, done: !!creative47().works.find(w => w.id === id)?.rev313?.done }; }, r7.id);
      check('7. после перезагрузки карточка показывает те же отзывы', !r7b.error && r7b.done && r7.items.every(q => r7b.card.includes(q)), r7b.error || r7b.card?.slice(0, 400));
    }
    check('8. ошибок страницы нет', errors.length === 0, errors.slice(0, 3));
    await ctx.close();
  }
  await browser.close();
  if (process.env.SHOW) for (const x of samples) console.log('   · ' + (x.title ? x.title + ' — ' : '') + x.text);
  if (process.env.DOCS && !BASE) writeDocs();
  console.log(`\n${pass} ok, ${fail} FAIL`);
  process.exit(fail ? 1 : 0);
})();

// Тексты для владелицы — из данных, как их увидит игрок.
function writeDocs() {
  const vm = require('vm'), ctx = {};
  vm.createContext(ctx); vm.runInContext(fs.readFileSync(path.join(ROOT, 'reviews313-data.js'), 'utf8') + ';this.D={reviewQuotes313,reviewGap313,reviewEnds313,outlets313,audience313};', ctx);
  const D = ctx.D, T = { rave: 'восторг', mixed: 'сдержанно', pan: 'разгромно' }, S = { c: 'Критики и издания', a: 'Публика', act: 'Об актёрской работе (добавка к критикам)' };
  const N = { literature: 'Литература', translation: 'Перевод', publishing: 'Издание и редактура', journalism: 'Журналистика', cinema: 'Кино', theatre: 'Театр', music: 'Музыка', finearts: 'Изобразительное', fineartsBook: 'Обложки и иллюстрации к книге' };
  let md = '# Отзывы на ваши работы (сборка 313) — тексты\n\nСобрано из reviews313-data.js (`DOCS=1 node tools/verify313_reviews.js`). {T} — название работы в „…“, [м|ж] — род героя.\n\n';
  for (const [k, Q] of Object.entries(D.reviewQuotes313)) {
    md += '## ' + (N[k] || k) + '\n\n';
    for (const side of ['c', 'act', 'a']) if (Q[side]) { md += '**' + S[side] + '**\n\n'; for (const t of ['rave', 'mixed', 'pan']) for (const q of Q[side][t] || []) md += '- ' + T[t] + ': «' + q + '»\n'; md += '\n'; }
  }
  md += '## Большой разрыв — объяснение\n\n';
  for (const [side, rows] of Object.entries(D.reviewGap313)) for (const [why, list] of Object.entries(rows)) for (const q of list) md += '- ' + (side === 'c' ? 'критики выше' : 'публика выше') + ' · ' + why + ': ' + q + '\n';
  md += '\n## Концовки записи\n\n';
  for (const [t, list] of Object.entries(D.reviewEnds313)) for (const q of list) md += '- ' + T[t] + ': ' + q + '\n';
  md += '\n## Издания и публика\n\n';
  for (const [k, list] of Object.entries(D.outlets313)) md += '- ' + (N[k] || k) + ': ' + list.join(', ') + '\n';
  for (const [k, list] of Object.entries(D.audience313)) md += '- публика (' + k + '): ' + list.join(', ') + '\n';
  md += '\nИмена критиков и городские газеты — по стране, из таблицы рецензий театра 286.1 (business2861-data.js).\n';
  fs.mkdirSync(path.join(ROOT, 'docs/plans/creative'), { recursive: true });
  fs.writeFileSync(path.join(ROOT, 'docs/plans/creative/texts-reviews.md'), md);
  console.log('docs/plans/creative/texts-reviews.md записан');
}
