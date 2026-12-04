// Проверки сборки 286.1 «Рецензии на премьеры своего театра» и «Продлить / Вернуть в афишу» (business2861-data.js,
// business2861.js; строка в director277-data.js). Игра раздаётся с диска, сервер не нужен:  node tools/verify2861_reviews.js
//   BASE=1 — без business2861-data.js и business2861.js (видно, что проверки ловят старое поведение: рецензий нет).
// Что проверяется:
// • данные: у всех 25 стран — газеты, издания критиков, имена, блоги; у каждого жанра (драма, комедия, трагедия,
//   сказка) и тона — цитаты; города ярусов есть в игре;
// • число рецензий по масштабу: компактное помещение в небольшом городе — 1, обычное в среднем — 2, на оживлённой
//   улице со второй сценой в крупном — 3; в крупном городе первым пишет критик;
// • тон по зерну: одинаков после обновления страницы; встречаются все три тона; сдвиг свежести — восторг +5…10%,
//   разгромно −5…10%, сдержанно 0; полная сила 3 мес., к 6-му — ноль;
// • ход: премьера своей постановки → через 1–2 мес. одна запись «Рецензии · «…»» (класс «ответ»), число по масштабу,
//   цитаты в «ёлочках», без undefined/NaN; стенд (auto) — без записи; стартовая афиша — без рецензий;
// • управляющий: те же рецензии, без окна и пункта «Ожидают ответа»; сам возвращает снятый хит (строка карточки
//   «возвращает в афишу «…»»);
// • «Продлить «…»»: только хиту, один раз; списывается доля постановки (st.due → h.stage286), свежесть не падает 6 мес.;
// • «Вернуть в афишу «…»»: снятый хит через 12 мес. и позже; месяц вводов, доля постановки, свежесть без премьерного
//   всплеска; запись «Снова в афише · «…»» с одной рецензией;
// • окно «Репертуар»: «Рецензии: …» у спектакля, полный текст в «Подробнее», фраза о продлении в «Как идут спектакли»,
//   «рецензии: …» в строке афиши карточки дела;
// • случайные числа игры не тратятся; 24 месяца игры без NaN; подключение по порядку, офлайн-кэш.
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png' };
const INDEX = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const BASE = process.env.BASE === '1';
const ALL = ['nl', 'rs', 'ru', 'us', 'br', 'jp', 'fr', 'es', 'de', 'uk', 'ca', 'kr', 'cn', 'mx', 'it', 'au', 'tr', 'za', 'th', 'no', 'in', 'id', 'eg', 'ma', 'pl'];
let pass = 0, fail = 0;
const check = (label, ok, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 900) : '')); };
const ev = async (pg, fn, arg) => { try { return await pg.evaluate(fn, arg); } catch (e) { console.log('     (страница: ' + String(e.message).split('\n')[0].slice(0, 300) + ')'); return { error: String(e.message) }; } };

async function open(browser, ctx = null) {
  ctx ??= await browser.newContext({ viewport: { width: 390, height: 844 } });
  await ctx.route('**/*', r => {
    const u = new URL(r.request().url());
    if (u.hostname !== 'game.local') return r.abort();
    const rel = decodeURIComponent(u.pathname).replace(/^\/+/, '') || 'index.html';
    const f = path.join(ROOT, rel);
    if (!f.startsWith(ROOT) || !fs.existsSync(f)) return r.fulfill({ status: 404, body: '' });
    const body = rel === 'offline-game.js' ? '' : rel === 'index.html' && BASE ? INDEX.replace(/<script src="business2861(-data)?\.js[^"]*"><\/script>/g, '') : fs.readFileSync(f);
    r.fulfill({ status: 200, body, headers: { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' } });
  });
  const pg = await ctx.newPage();
  const errors = [];
  pg.on('pageerror', e => errors.push(String(e.message)));
  pg.on('console', m => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) errors.push('console: ' + m.text()); });
  await pg.goto('http://game.local/index.html');
  await pg.waitForFunction("typeof start==='function'&&(document.querySelector('#country')||(typeof s!=='undefined'&&s&&s.clock))");
  return { pg, ctx, errors };
}
async function life(pg, country) {
  await pg.evaluate(c => {
    if (!document.querySelector('#country')) intro();
    for (const [k, v] of [['startAge', '18'], ['country', c]]) { const e = document.getElementById(k); e.value = v; e.dispatchEvent(new Event('change', { bubbles: true })); }
  }, country);
  await pg.click('text=Родиться');
  await pg.waitForFunction("typeof s!=='undefined'&&s&&s.clock&&!document.querySelector('#country')");
  await helpers(pg);
}
async function helpers(pg) {
  await pg.evaluate(() => {
    try { if (typeof startupNotice180 === 'function' && startupNotice180()) finishStartup180(false); if (typeof tutorialActive180 === 'function' && tutorialActive180()) endTutorial180('skipped'); } catch (e) {}
    if ($('#modal').open) closeModal();
    s.pending = []; s.clock.running = false; s.illness = null; s.skill = 60; s.age = 30;
    window.T = {
      spec: (kind, cc = s.country) => { const keep = s.country; s.country = cc; const e = enterpriseEntries253('culture253').find(([k]) => bzKind272({ type: 'culture253', specialty: k }) === kind); s.country = keep; return e?.[0]; },
      open: (kind, mode = 'self', staff = 1) => {
        s.cash = Math.max(s.cash, 1e9);
        if (!startEnterprise152('culture253', 'Проверка', T.spec(kind), ownedEnterprises168().length > 0)) return null;
        const b = s.enterprise152; b.mode263 = mode; b.staff155 = []; b.cash = Math.max(b.cash, 1e6); b.fit263 = 1;
        for (let k = 0; k < staff; k++) {
          const p = { id: 'v2861-' + b.id + '-' + k, name: 'Анна Ли', role: 'Знакомый', alive: true, age: 30, gender: 'f', country: b.country, city18: b.city, privateCash: 0, bond: 40, memories: [], trait: ['', ''], inner: { trust: 50, affection: 50, strain: 0, desire: 0 } };
          s.people.push(p); b.staff155.push(p.id);
        }
        s.pending = s.pending.filter(q => !['bzHire272', 'businessMode263'].includes(q.type));
        return b;
      },
      month: (b, n = 1) => { for (let i = 0; i < n; i++) { s.clock.ticks++; s.clock.month = (s.clock.month + 1) % 12; if (s.director277) s.director277.y = null; enterpriseLocationMonth168(b); s.pending = []; } },
      buttons: () => [...document.querySelectorAll('#modal button')].map(x => x.childNodes[0]?.textContent?.trim() || x.textContent.trim()),
      main: () => [...document.querySelectorAll('#modal .main273 button')].map(x => x.childNodes[0]?.textContent?.trim() || x.textContent.trim()),
      text: () => document.querySelector('#modal')?.innerText || '',
      html: () => document.querySelector('#modal')?.innerHTML || '',
      clean: () => { if ($('#modal').open) closeModal(); s.pending = []; },
      // Свободное место в афише и новая пьеса (не сказка, 3–5 ролей), поставленная кнопкой.
      stage: (b, by = 'owner') => {
        const st = b.rep286;
        while (st.shows.length >= slots286(b)) unstage286(b.id, st.shows.at(-1).id);
        const p = pickList286(b, st).find(x => !x.kids && x.roles.length >= 3 && x.roles.length <= 5) || pickList286(b, st).find(x => !x.kids);
        b.cash = Math.max(b.cash, 1e6);
        if (by === 'owner') stage286(b.id, p.id); else stageRaw286(b, st, p, by);
        return st.shows.find(x => x.id === p.id);
      },
      counter: () => { let n = 0; const rnd = Math.random; Math.random = () => { n++; return rnd(); }; return () => { Math.random = rnd; return n; }; },
    };
  });
}

(async () => {
  console.log(BASE ? 'BASE: без business2861-data.js и business2861.js' : 'код: business2861-data.js + business2861.js');
  const browser = await chromium.launch();

  // ---------- 1. Данные, масштаб, тон по зерну ----------
  let seeded = null;
  {
    const { pg, ctx, errors } = await open(browser);
    await life(pg, 'ru');
    const r = await ev(pg, ALL => {
      const out = {};
      out.outlets = ALL.filter(cc => { const o = reviewOutlets2861[cc]; return !(o && ['paper', 'critic', 'names', 'blog'].every(k => Array.isArray(o[k]) && o[k].length >= 2 && o[k].every(x => typeof x === 'string' && x.trim()))); });
      out.quotes = [];
      for (const g of ['d', 'c', 't', 'k', 'blog']) for (const t of ['rave', 'mixed', 'pan']) { const l = reviewQuotes2861[g]?.[t] || []; if (l.length < (g === 'blog' ? 3 : 4)) out.quotes.push(g + '.' + t + ':' + l.length); }
      const allCities = new Set(Object.values(cities).flat());
      out.tierMissing = [...cityTier2861.big, ...cityTier2861.small].filter(c => !allCities.has(c));
      out.ends = ['rave', 'mixed', 'pan'].every(t => reviewEnds2861[t]?.length >= 2 && revivalQuotes2861[t]?.length >= 2);
      // Масштаб.
      const spec = T.spec('theatre', 'ru');
      const mk = (space, branch, city) => ({ id: 'v2861-' + space + branch + city, title: 'Театр «Проверка»', type: 'culture253', specialty: spec, country: 'ru', city, status: 'active', space157: space, branch159: branch ? { id: 'x' } : null, rep286: { shows: [], past: [], due: 0 }, cash: 1e6, history: [] });
      const small = mk('compact', false, 'Мурманск'), mid = mk('standard', false, 'Казань'), big = mk('street', true, 'Москва');
      out.count = [count2861(small), count2861(mid), count2861(big)];
      out.kinds = [kinds2861(small, 'k'), kinds2861(mid, 'k'), kinds2861(big, 'k')];
      // Тон по зерну: 300 спектаклей — распределение, сдвиг, стабильность.
      const plays = plays286().filter(p => offered286(mid, p));
      const rows = [], tones = { rave: 0, mixed: 0, pan: 0 }, shifts = { rave: [], mixed: [], pan: [] };
      const done = T.counter();
      for (let i = 0; i < 300; i++) {
        const p = plays[i % plays.length], b = [small, mid, big][i % 3];
        const x = { id: p.id, title: p.title, prem: 100 + i, by: 'owner' };
        const res = reviewsFor2861(b, x, { app: 1.2, vr: .66 });
        tones[res.tone]++; shifts[res.tone].push(res.shift);
        if (i < 40) rows.push(JSON.stringify(res));
        if (res.items.some(it => !it.q || !it.who || /undefined|NaN|\{[TA]\}/.test(it.q + it.who))) out.badItem = res;
        if (new Set(res.items.map(it => it.q)).size !== res.items.length) out.dupQuote = res;
        if (res.n !== count2861(b)) out.badN = [b.space157, res.n];
      }
      out.calls = done();
      // Цитаты от первого лица — только блогам; «написана на прошлой неделе» — только классике.
      const firstPerson = [].concat(...Object.values(reviewQuotes2861).map(g => [].concat(...Object.values(g)))).filter(o => typeof o === 'object' && o.who === 'blog').map(o => o.q);
      out.firstPerson = firstPerson.length;
      let fpBad = 0, weekBad = 0;
      for (let i = 0; i < 400; i++) {
        const p = plays[(i * 13) % plays.length], b = [small, mid, big][i % 3];
        const res = reviewsFor2861(b, { id: p.id, title: p.title, prem: 900 + i }, { app: 1.3, vr: .9 });
        for (const it of res.items) {
          if (it.k !== 'blog' && /Мы придём|Пойдём ещё раз/.test(it.q)) fpBad++;
          if (/на прошлой неделе/.test(it.q) && p.era === 'm') weekBad++;
        }
      }
      out.fpBad = fpBad; out.weekBad = weekBad;
      out.revivals = ['rave', 'mixed', 'pan'].reduce((a, t) => a + revivalQuotes2861[t].length, 0);
      out.tones = tones;
      out.shift = { rave: [Math.min(...shifts.rave), Math.max(...shifts.rave)], pan: [Math.min(...shifts.pan), Math.max(...shifts.pan)], mixed: [...new Set(shifts.mixed)] };
      out.rows = rows;
      // Сдвиг свежести: полная сила 3 мес., к 6-му — ноль.
      const md = plays.find(p => p.era === 'm' && !p.kids);
      const x = { id: md.id, title: md.title, prem: 200, by: 'owner' };
      const plain = [202, 203, 204, 205, 206, 207, 208, 209].map(t => fresh286(mid, x, t));
      x.rev2861 = { at: 202, done: true, n: 1, items: [], tone: 'rave', shift: .08 };
      const shifted = [202, 203, 204, 205, 206, 207, 208, 209].map(t => fresh286(mid, x, t));
      out.w = shifted.map((v, i) => +(v / plain[i] - 1).toFixed(4));
      // Автор в цитате — только один человек.
      out.authors = ['Уильям Шекспир', 'Такэда Идзумо II, Миёси Сёраку и Намики Сэнрю', 'традиционный репертуар пекинской оперы', 'Неизвестный автор', 'Кандзэ Нобумицу (атрибуция)'].map(a => author2861({ author: a }));
      return out;
    }, ALL);
    check('у всех 25 стран — газеты, издания критиков, имена и блоги (по 2 и больше)', !r.error && !r.outlets.length, r.error || r.outlets);
    check('цитаты: драма, комедия, трагедия, сказка — по 4+ на тон, зрительских — по 3+', !r.error && !r.quotes.length, r.quotes);
    check('города ярусов есть в игре; концовки записи и рецензии возобновления — у всех тонов', !r.error && !r.tierMissing.length && r.ends, [r.tierMissing, r.ends]);
    check('число рецензий по масштабу: 1 (компактное, небольшой город), 2 (обычное, средний), 3 (улица + вторая сцена, крупный)', r.count && r.count.join() === '1,2,3', r.count);
    check('источники: в крупном городе первым — критик; в среднем — газета и блог', r.kinds && r.kinds[1].join() === 'paper,blog' && r.kinds[2].join() === 'critic,paper,blog' && ['paper', 'blog'].includes(r.kinds[0][0]), r.kinds);
    check('300 спектаклей: число рецензий по масштабу, цитаты разные, без undefined/NaN/{T}', !r.error && !r.badItem && !r.dupQuote && !r.badN, [r.badItem, r.dupQuote, r.badN]);
    check('тон: встречаются все три (восторг, сдержанно, разгромно), ни один не больше 60%', r.tones && Object.values(r.tones).every(n => n >= 30 && n <= 180), r.tones);
    check('сдвиг свежести: восторг +5…10%, разгромно −5…10%, сдержанно 0', r.shift && r.shift.rave[0] >= .05 && r.shift.rave[1] <= .1 && r.shift.pan[0] >= -.1 && r.shift.pan[1] <= -.05 && r.shift.mixed.join() === '0', r.shift);
    check('сдвиг: в месяц выхода 0 (спрос уже посчитан), со следующего 3 мес. в полную силу, потом сходит к нулю', r.w && Math.abs(r.w[0]) < 1e-9 && r.w.slice(1, 4).every(v => Math.abs(v - .08) < 1e-6) && r.w[4] > 0 && r.w[4] < .08 && r.w[6] > 0 && Math.abs(r.w[7]) < 1e-9, r.w);
    check('автор в цитате — один человек (соавторы, «традиционный…», «Неизвестный автор» — без автора)', r.authors && r.authors[0] === 'Уильям Шекспир' && !r.authors[1] && !r.authors[2] && !r.authors[3] && r.authors[4] === 'Кандзэ Нобумицу', r.authors);
    check('рецензии считаются без Math.random', r.calls === 0, r.calls);
    check('цитаты от первого лица («Мы придём», «Пойдём ещё раз») — только у блогов; «написана на прошлой неделе» — только классике', r.firstPerson >= 2 && r.fpBad === 0 && r.weekBad === 0, [r.firstPerson, r.fpBad, r.weekBad]);
    check('рецензий на возобновление — 14 и больше', r.revivals >= 14, r.revivals);
    check('1. без ошибок страницы', !errors.length, errors.slice(0, 3));
    seeded = r.rows;
    await ctx.close();
  }
  // Тон по зерну после обновления страницы (новая страница, та же жизнь не нужна — зерно жизни своё): тот же театр и
  // спектакль в той же странице дают то же; после перезагрузки сохранённой жизни — то же (часть 4).

  // ---------- 2. Ход: премьера → рецензии, запись, окно, сдвиг ----------
  {
    const { pg, ctx, errors } = await open(browser);
    await life(pg, 'ca');
    const r = await ev(pg, () => {
      const out = {};
      const b = T.open('theatre');
      b.space157 = 'standard'; b.city = 'Квебек'; // средний город, обычное помещение — 2 рецензии
      out.start = b.rep286.shows.every(x => x.by === 'start');
      const x = T.stage(b);
      out.title = x.title;
      const prep = x.prem - s.clock.ticks;
      T.month(b, prep);
      out.plan = x.rev2861 ? { ...x.rev2861 } : null;
      out.delay = x.rev2861 ? x.rev2861.at - x.prem : null;
      const before = s.log.length;
      const seen = [];
      for (let k = 0; k < 3; k++) {
        const n = s.log.length;
        const stop = s.clock.ticks + 1 === x.rev2861?.at ? T.counter() : null;
        T.month(b, 1);
        if (stop) {
          // Рецензии в месяц выхода — без Math.random (месяц дела бросает свои кубики: считаем только 2861).
          stop();
          const rr = x.rev2861; delete rr.done;
          const cnt = T.counter(); const res = reviewsFor2861(b, x, rr); out.callsMonth = cnt(); rr.done = true;
          out.same = JSON.stringify(res.items) === JSON.stringify(rr.items);
        }
        seen.push([s.clock.ticks, s.log.slice(0, s.log.length - n).map(e => e.title)]);
      }
      out.seen = seen;
      const recs = s.log.slice(0, s.log.length - before).filter(e => /^Рецензи[яи] · /.test(e.title));
      out.recs = recs.map(e => ({ title: e.title, text: e.text, cls: recordClass277(e.title, e.tag, e.major, [], null) }));
      out.rev = x.rev2861;
      out.wantTitle = 'Рецензии · «' + x.title.replace(/«/g, '„').replace(/»/g, '“') + '»';
      out.startRev = b.rep286.shows.filter(y => y.by === 'start').some(y => y.rev2861);
      // Окно «Репертуар»: строка «Рецензии: …», полный текст в «Подробнее», фраза о продлении.
      T.clean();
      repertoireMenu286(b.id);
      out.win = { kind: card273?.kind, text: T.text(), html: T.html() };
      T.clean();
      enterpriseMenu152();
      out.bizText = T.text();
      T.clean();
      // Стенд (auto) — рецензии считаются, записи нет.
      const y = T.stage(b, 'auto');
      const n0 = s.log.length;
      T.month(b, y.prem - s.clock.ticks + 3);
      out.auto = { done: !!y.rev2861?.done, logs: s.log.slice(0, s.log.length - n0).filter(e => /^Рецензи/.test(e.title)).length };
      return out;
    });
    check('план рецензий ставится в месяц премьеры; выход — через 1–2 мес.', !r.error && r.plan && (r.delay === 1 || r.delay === 2) && Number.isFinite(r.plan.app) && Number.isFinite(r.plan.vr), r.error || [r.plan, r.delay]);
    check('одна запись «Рецензии · «…»» (класс «ответ»), 2 рецензии в среднем городе', r.recs && r.recs.length === 1 && r.recs[0].title === r.wantTitle && r.recs[0].cls === 'answer' && r.rev?.n === 2, [r.recs, r.rev, r.seen]);
    check('запись: театр, источник: «цитата» — в «ёлочках», без undefined/NaN', !!r.recs?.[0] && /: «[^»]+»/.test(r.recs[0].text) && !/undefined|NaN|\{/.test(r.recs[0].text), r.recs?.[0]?.text);
    check('рецензии в месяц выхода — без Math.random; пересчёт даёт то же', r.callsMonth === 0 && r.same === true, [r.callsMonth, r.same]);
    check('стартовая афиша — без рецензий', r.startRev === false, r.startRev);
    check('окно «Репертуар»: «Рецензии: …» у спектакля, полный текст в «Подробнее», фраза о продлении', r.win && r.win.kind === 'rep286' && /Рецензии: (восторженные|сдержанные|разгромные|.+ и .+)/.test(r.win.text) && r.win.html.includes('Рецензии · «') && /можно продлить/.test(r.win.html) && !/undefined|NaN/.test(r.win.text), r.win && r.win.text.slice(0, 900));
    check('карточка дела: в строке афиши — «рецензии: …»', /рецензии: /.test(r.bizText || '') && !/undefined|NaN/.test(r.bizText || ''), (r.bizText || '').slice(0, 600));
    check('стенд (auto): рецензии считаются, записи нет', r.auto && r.auto.done && r.auto.logs === 0, r.auto);
    check('2. без ошибок страницы', !errors.length, errors.slice(0, 3));
    await ctx.close();
  }

  // ---------- 3. Продление и возвращение (сами) ----------
  {
    const { pg, ctx, errors } = await open(browser);
    await life(pg, 'fr');
    const r = await ev(pg, () => {
      const out = {};
      const b = T.open('theatre');
      const x = T.stage(b);
      T.month(b, x.prem - s.clock.ticks + 3);
      x.rev2861 = { ...(x.rev2861 || {}), done: true, tone: 'rave', shift: 0, n: 1, items: [{ k: 'paper', t: 'rave', who: 'Газета «Проверка»', q: 'Хорошо' }] };
      out.offer = extOffer2861(b, x);
      // Кнопка «Продлить «…»» — главная в окне «Репертуар».
      repertoireMenu286(b.id);
      const label = 'Продлить «' + x.title.replace(/«/g, '„').replace(/»/g, '“') + '»';
      out.extMain = T.main().includes(label);
      const cost = extCost2861(b, x), full = cost286(b, playOf286(x)), cash = b.cash, due = b.rep286.due || 0;
      const cnt = T.counter();
      [...document.querySelectorAll('#modal button')].find(e => (e.childNodes[0]?.textContent || e.textContent).trim() === label)?.click();
      out.extCalls = cnt();
      out.ext = { on: !!x.ext2861, charged: cash - b.cash === cost, due: (b.rep286.due || 0) - due === cost, share: +(cost / full).toFixed(2), again: extOffer2861(b, x) };
      T.clean();
      const t0 = s.clock.ticks;
      const f = [0, 1, 2, 3, 4, 5, 6, 8, 10].map(k => fresh286(b, x, t0 + k));
      out.extFresh = f.map(v => +v.toFixed(4));
      out.fill = fill286(b, x, t0 + 1);
      T.month(b, 1);
      out.hist = b.history.at(-1)?.stage286 >= cost;
      // Не хит (разгромные рецензии, пьеса не на полный зал) — «Продлить» нет.
      const y = { ...x, ext2861: null, rev2861: { done: true, tone: 'pan', shift: 0 } };
      out.panOffer = extOffer2861(b, y);
      // Классика у пола свежести не стареет — «Продлить» не предлагается (деньги ни за что).
      const cl = plays286().find(p => p.era === 'c' && !p.kids && offered286(b, p) && playBase286(b, p) >= 1);
      const old = { id: cl.id, title: cl.title, prem: s.clock.ticks - 200, by: 'owner', told: true, rev2861: { done: true, tone: 'rave', shift: 0 } };
      out.floorOffer = extOffer2861(b, old);
      // Постановка, отменённая на репетициях, — не хит.
      const pc = pickList286(b, b.rep286).find(p => !p.kids && playBase286(b, p) >= 1 && p.id !== x.id);
      const keepCash = b.cash; b.cash = 1e7;
      const pastN = b.rep286.past.length;
      while (b.rep286.shows.length >= slots286(b)) unstage286(b.id, b.rep286.shows.find(z => z !== x).id);
      stage286(b.id, pc.id); unstage286(b.id, pc.id);
      out.cancelHit = b.rep286.past.at(-1)?.id === pc.id ? !!b.rep286.past.at(-1).hit2861 : 'нет записи';
      for (const z of b.rep286.past.slice(pastN)) z.hit2861 = false; // снятые здесь не мешают выбору «Вернуть» ниже
      b.cash = keepCash;
      // Снятие хита: отметка hit2861; через 11 мес. вернуть нельзя, через 12 — можно.
      unstage286(b.id, x.id);
      const past = b.rep286.past.at(-1);
      out.hitMark = past?.id === x.id && past.hit2861 === true;
      T.month(b, 11);
      out.early = backList2861(b, b.rep286).some(z => z.id === x.id);
      T.month(b, 1);
      out.late = backList2861(b, b.rep286).some(z => z.id === x.id);
      while (b.rep286.shows.length >= slots286(b)) unstage286(b.id, b.rep286.shows.find(z => z.id !== x.id).id);
      repertoireMenu286(b.id);
      const backLabel = 'Вернуть в афишу «' + x.title.replace(/«/g, '„').replace(/»/g, '“') + '»';
      out.backMain = T.main().includes(backLabel);
      const bcost = backCost2861(b, past), cash2 = b.cash;
      const cnt2 = T.counter();
      [...document.querySelectorAll('#modal button')].find(e => (e.childNodes[0]?.textContent || e.textContent).trim() === backLabel)?.click();
      out.backCalls = cnt2();
      T.clean();
      const z = b.rep286.shows.find(q => q.id === x.id);
      out.back = z ? { prem: z.prem - s.clock.ticks, charged: cash2 - b.cash === bcost, share: +(bcost / full).toFixed(2), back: !!z.back2861, fill: fill286(b, z) } : null;
      const t1 = s.clock.ticks;
      out.backFresh = z ? [0, 1, 2, 6, 12].map(k => +fresh286(b, z, t1 + k).toFixed(4)) : null;
      out.backFill = z ? [2, 3].map(k => fill286(b, z, t1 + k)) : null; // премьера возвращения — t1+1
      const n = s.log.length;
      T.month(b, 3);
      const recs = s.log.slice(0, s.log.length - n);
      out.backRec = recs.filter(e => /^Снова в афише · /.test(e.title)).map(e => ({ title: e.title, text: e.text, cls: recordClass277(e.title, e.tag, e.major, [], null) }));
      out.backPrem = recs.filter(e => /^(Премьера спектакля|Рецензи)/.test(e.title)).map(e => e.title);
      out.backNoPlan = z && !z.rev2861;
      repertoireMenu286(b.id);
      out.winText = T.text();
      T.clean();
      // Снятый хит, полная афиша — «Вернуть в афишу» не главная; место есть, денег мало — «Вложить деньги в дело» ровно на недостающее.
      const st3 = b.rep286, h2 = plays286().find(p => !p.kids && offered286(b, p) && !st3.shows.some(z => z.id === p.id) && !st3.past.some(z => z.id === p.id));
      st3.past.push({ id: h2.id, title: h2.title, from: s.clock.ticks - 30, to: s.clock.ticks - 14, hit2861: true });
      b.cash = 1e7;
      while (st3.shows.length < slots286(b)) { const q = pickList286(b, st3)[0]; stage286(b.id, q.id); }
      repertoireMenu286(b.id);
      const lab2 = 'Вернуть в афишу «' + h2.title.replace(/«/g, '„').replace(/»/g, '“') + '»';
      out.fullBack = { main: T.main().some(l => l.startsWith('Вернуть в афишу')), any: T.buttons().some(l => l.startsWith('Вернуть в афишу')) };
      T.clean();
      unstage286(b.id, st3.shows.find(z => z.prem > s.clock.ticks)?.id || st3.shows.at(-1).id);
      const need = backCost2861(b, backList2861(b, st3)[0]);
      b.cash = 100; s.cash = 1e9;
      repertoireMenu286(b.id);
      const fix = [...document.querySelectorAll('#modal button.fix273')].find(e => /Вложить деньги в дело/.test(e.textContent));
      out.dep = { fix: !!fix, main: T.main().some(l => l.startsWith('Вернуть в афишу')) };
      fix?.click();
      out.dep.cash = b.cash; out.dep.need = need; out.dep.kind = card273?.kind;
      T.clean();
      return out;
    });
    check('«Продлить «…»» — хиту, главная кнопка окна «Репертуар»', !r.error && r.offer && r.extMain, r.error || [r.offer, r.extMain]);
    check('продление: списывается доля постановки (0,2…0,5) со счёта дела, через st.due → h.stage286; один раз', r.ext && r.ext.on && r.ext.charged && r.ext.due && r.ext.share >= .2 && r.ext.share <= .5 && !r.ext.again && r.hist, r.ext);
    const ef = r.extFresh || [];
    check('продление: свежесть не падает 6 мес., потом снова спадает', ef.length && ef.slice(0, 7).every(v => Math.abs(v - ef[0]) < 1e-9) && ef[7] < ef[0] && ef[8] < ef[7], ef);
    check('строка спектакля: «продлён до …»', /продлён до [а-я]+ \d{4}/.test(r.fill || ''), r.fill);
    check('после разгромных рецензий «Продлить» нет', r.panOffer === false, r.panOffer);
    check('классика у пола свежести — «Продлить» нет (продлевать нечего)', r.floorOffer === false, r.floorOffer);
    check('постановка, отменённая на репетициях, хитом не считается', r.cancelHit === false, r.cancelHit);
    check('возвращённый спектакль первые месяцы — «снова в афише · идёт …», без «интерес спадает»', r.backFill && r.backFill.slice(0, 2).every(t => /^снова в афише · идёт /.test(t) && !/спадает/.test(t)), r.backFill);
    check('полная афиша: «Вернуть в афишу» — не главная, но есть', r.fullBack && !r.fullBack.main && r.fullBack.any, r.fullBack);
    check('место есть, денег мало: «Вложить деньги в дело» — ровно недостающее, назад в «Репертуар»', r.dep && r.dep.fix && r.dep.main && Math.abs(r.dep.cash - r.dep.need) <= 1 && r.dep.kind === 'rep286', r.dep);
    check('снятый хит помечен; вернуть — через 12 мес., не через 11', r.hitMark && r.early === false && r.late === true, [r.hitMark, r.early, r.late]);
    check('«Вернуть в афишу «…»» — главная кнопка; месяц вводов, доля постановки (0,2…0,5)', r.backMain && r.back && r.back.prem === 1 && r.back.charged && r.back.back && r.back.share >= .2 && r.back.share <= .5 && /^вводы · снова в афише /.test(r.back.fill), [r.backMain, r.back]);
    const bf = r.backFresh || [];
    check('возвращение: пока вводы — 0, потом без премьерного всплеска (ниже 1,05) и спадает', bf.length && bf[0] === 0 && bf[1] > .8 && bf[1] < 1.05 && bf[4] < bf[1], bf);
    check('запись «Снова в афише · «…»» (ответ) с одной рецензией; без «Премьеры спектакля» и рецензий', r.backRec && r.backRec.length === 1 && r.backRec[0].cls === 'answer' && (r.backRec[0].text.match(/: «/g) || []).length === 1 && !r.backPrem.length && r.backNoPlan, [r.backRec, r.backPrem]);
    check('продление и возвращение — без Math.random', r.extCalls === 0 && r.backCalls === 0, [r.extCalls, r.backCalls]);
    check('окно «Репертуар» после всего — без undefined/NaN', r.winText && !/undefined|NaN/.test(r.winText), (r.winText || '').slice(0, 400));
    check('3. без ошибок страницы', !errors.length, errors.slice(0, 3));
    await ctx.close();
  }

  // ---------- 4. Управляющий: рецензии без окна, возвращение хита ----------
  {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
    let { pg, errors } = await open(browser, ctx);
    await life(pg, 'pl');
    const r = await ev(pg, () => {
      const out = {};
      const b = T.open('theatre', 'manager');
      b.cash = 1e6;
      const x = T.stage(b, 'manager');
      const n = s.log.length;
      T.month(b, x.prem - s.clock.ticks + 3);
      out.modal = $('#modal').open;
      out.recs = s.log.slice(0, s.log.length - n).filter(e => /^Рецензи[яи] · /.test(e.title)).length;
      out.items = decisionItems24().filter(i => /Рецензи/.test(i.title || '')).length;
      out.rev = !!x.rev2861?.done;
      // Возвращение хита: прошлый хит снят 13 мес. назад, идущий спектакль выдохся, истории 3+ мес.
      const st = b.rep286;
      const hit = plays286().find(p => !p.kids && offered286(b, p) && !st.shows.some(y => y.id === p.id));
      st.past.push({ id: hit.id, title: hit.title, from: s.clock.ticks - 30, to: s.clock.ticks - 13, hit2861: true });
      while (st.shows.length < slots286(b)) { const q = pickList286(b, st)[0]; stageRaw286(b, st, q, 'manager'); q && (st.shows.at(-1).prem = s.clock.ticks - 3, st.shows.at(-1).told = true); }
      const md = plays286().find(p => p.era === 'm' && !p.kids && offered286(b, p) && !st.shows.some(y => y.id === p.id) && p.id !== hit.id);
      Object.assign(st.shows[0], { id: md.id, title: md.title, prem: s.clock.ticks - 40, told: true, rev2861: null, ext2861: null });
      b.cash = 1e6; st.due = 0;
      T.month(b, 1);
      out.back = st.shows.some(y => y.id === hit.id && y.back2861 && y.by === 'manager');
      out.mgr = st.mgr;
      out.line = managerLine277c(b);
      const n2 = s.log.length;
      T.month(b, 1);
      out.backRec = s.log.slice(0, s.log.length - n2).filter(e => /^Снова в афише · /.test(e.title)).map(e => e.text);
      flushSave264?.(); save(); if (typeof flushSave264 === 'function') flushSave264();
      out.id = b.id; out.xid = x.id;
      out.revJson = JSON.stringify({ n: x.rev2861?.n, tone: x.rev2861?.tone, shift: x.rev2861?.shift, items: x.rev2861?.items });
      const rr = x.rev2861; out.recalc = JSON.stringify(reviewsFor2861(b, x, rr).items);
      return out;
    });
    check('управляющий: рецензии на его премьеру — запись, без окна и пункта «Ожидают ответа»', !r.error && r.rev && r.recs === 1 && !r.modal && !r.items, r.error || r);
    check('управляющий сам возвращает снятый хит вместо новой пьесы', r.back && r.mgr && r.mgr.back, [r.back, r.mgr]);
    check('строка управляющего: «возвращает в афишу «…»»', /возвращает в афишу «/.test(r.line || ''), r.line);
    check('возвращение управляющим — запись «Снова в афише» с «Спектакль вернул управляющий.»', r.backRec && r.backRec.length === 1 && /Спектакль вернул управляющий\.$/.test(r.backRec[0]), r.backRec);
    await pg.reload();
    await pg.waitForFunction("typeof s!=='undefined'&&s&&s.clock");
    await helpers(pg);
    const r2 = await ev(pg, ([id, xid]) => {
      const b = ownedEnterprises168().find(z => z.id === id), x = b?.rep286?.shows.find(z => z.id === xid);
      if (!x) return { none: true };
      const out = { revJson: JSON.stringify({ n: x.rev2861?.n, tone: x.rev2861?.tone, shift: x.rev2861?.shift, items: x.rev2861?.items }), recalc: JSON.stringify(reviewsFor2861(b, x, x.rev2861).items) };
      // 24 месяца игры (advanceMonth): без NaN.
      s.cash = Math.max(s.cash, c().cost * 24); b.cash = Math.max(b.cash, 5e5);
      let bad = null;
      for (let m = 0; m < 24 && !s.dead; m++) {
        s.pending = []; if ($('#modal').open) closeModal();
        advanceMonth();
        s.pending = []; if ($('#modal').open) closeModal();
        if (s.clock.yearDue) { try { transact('year', rollYear); } catch (e) { s.clock.yearDue = false; } s.pending = []; if ($('#modal').open) closeModal(); }
        if (!Number.isFinite(b.cash) || !Number.isFinite(s.cash)) bad = bad || { m, cash: b.cash };
        if (b.status !== 'active') break;
      }
      const h = b.history || [];
      out.nan = h.filter(z => !['sales', 'costs', 'cash'].every(k => Number.isFinite(z[k])) || (z.rep286 != null && !Number.isFinite(z.rep286))).length;
      out.fresh = (b.rep286?.shows || []).map(z => fresh286(b, z)).filter(v => !Number.isFinite(v)).length;
      out.bad = bad;
      out.texts = s.log.filter(e => /^(Рецензи|Снова в афише)/.test(e.title)).filter(e => /undefined|NaN/.test(e.text)).length;
      return out;
    }, [r.id, r.xid]);
    check('после обновления страницы рецензии на месте, пересчёт по зерну даёт то же', r2 && !r2.none && r2.revJson === r.revJson && r2.recalc === r.recalc && JSON.parse(r.revJson).n >= 1, [r2?.revJson, r.revJson]);
    check('24 месяца игры (advanceMonth): без NaN в деле и свежести, записи без undefined', r2 && !r2.nan && !r2.fresh && !r2.bad && !r2.texts, r2);
    check('4. без ошибок страницы', !errors.length, errors.slice(0, 3));
    await ctx.close();
  }

  await browser.close();
  // ---------- 5. Подключение и офлайн ----------
  if (!BASE) {
    const assets = JSON.parse(fs.readFileSync(path.join(ROOT, 'offline-assets.json'), 'utf8')), worker = fs.readFileSync(path.join(ROOT, 'offline-worker.js'), 'utf8');
    check('офлайн: оба файла в offline-assets.json (по алфавиту), кэш life-offline-287.3 или новее', ['business2861-data.js', 'business2861.js'].every(f => assets.includes(f)) && JSON.stringify(assets) === JSON.stringify([...assets].sort()) &&
      /'life-offline-(3\d\d|287\.[3-9]|28[89]|29\d)[.\da-z]*'/.test(worker));
    const order = [...INDEX.matchAll(/<script src="([^"?]+)/g)].map(m => m[1]), at = f => order.indexOf(f);
    check('index.html: business2861-data.js, затем business2861.js — сразу после business286.js, перед bootstrap61.js',
      at('business2861-data.js') === at('business286.js') + 1 && at('business2861.js') === at('business2861-data.js') + 1 && at('business2861.js') < at('bootstrap61.js'),
      order.slice(at('business286.js') - 1, at('business286.js') + 4));
    const audit = fs.readFileSync(path.join(ROOT, 'tools', 'text_audit.py'), 'utf8');
    check('тексты рецензий — в LIVE_DATA tools/text_audit.py', /LIVE_DATA = \{[^}]*'business2861-data\.js'/.test(audit));
    check('строка класса записей в director277-data.js', /Рецензи\[яи\]\|Снова в афише/.test(fs.readFileSync(path.join(ROOT, 'director277-data.js'), 'utf8')));
  }
  console.log(`\n${pass} ok, ${fail} FAIL`);
  process.exit(fail ? 1 : 0);
})();
