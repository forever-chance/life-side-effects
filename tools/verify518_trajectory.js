// Проверки сборки 518 «Траектория: каждый отрезок объясняет себя» (traj518-data.js, traj518.js, traj518.css; точечно oil39314.js).
//   node tools/verify518_trajectory.js           — с индексом цен 294
//   INF=off node tools/verify518_trajectory.js   — без индекса
//   BASE=1 — index.html без файлов 518: проверки нового вида падают.
//   SHOTS=папка — снимки 390 и 1440 px.  ONLY=0,1,… — разделы.
//  0. Подключение, кэш, build414, order_check, «Что нового», без Math.random и верхних let/var.
//  1. Жизнь с переездами, учёбой, двумя работами, парой, расставанием и ребёнком: у каждой полосы подпись и краска,
//     у каждого отрезка — кнопка; нажатие открывает окно с датами и причиной; у людей — «почему на полосе»;
//     развилки и карточки развилок открывают окно; нажатие мимо узкого отрезка — ближайший; s побайтово тот же,
//     Math.random не тратится; нет NaN и undefined.
//  2. Телефон 390 px и широкий экран: полосы на месте, ошибок нет; снимки.
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..');
const D = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const { chromium } = require('playwright');
const det = require('./det27567.js');
const V454 = require('./lib/ver454');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
const INDEX0 = D('index.html');
const INDEXB = INDEX0.replace(/<script src="traj518(-data)?\.js[^"]*"><\/script>/g, '').replace(/<link rel="stylesheet" href="traj518\.css[^"]*">/g, '');
const BASE = process.env.BASE === '1';
const INDEX = BASE ? INDEXB : INDEX0;
const SHOTS = process.env.SHOTS || '';
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 1600) : '')); };
const ev = (pg, fn, arg) => pg.evaluate(fn, arg).catch(e => ({ error: String(e.message || e).slice(0, 900) }));
const ONLY = process.env.ONLY ? new Set(process.env.ONLY.split(',')) : null;
const want = n => !ONLY || ONLY.has(String(n));

async function page(browser, { seed = 518, vp = { width: 1440, height: 900 }, mobile = false } = {}) {
  const ctx = await browser.newContext({ viewport: vp, deviceScaleFactor: 1, isMobile: mobile, hasTouch: mobile });
  await ctx.addInitScript(inf => { if (inf === 'off') window.__inf294Off = true; }, process.env.INF || '');
  // как в жизни: окно с « · » в заголовке не заводит s.romance18 (427 — под webdriver только с флагом)
  await ctx.addInitScript(() => { window.__fix427On = 1; });
  await ctx.route('**/*', r => {
    const u = new URL(r.request().url());
    if (u.hostname !== 'game.local') return r.abort();
    const rel = decodeURIComponent(u.pathname).replace(/^\/+/, '') || 'index.html';
    if (rel === 'index.html') return r.fulfill({ status: 200, body: INDEX, headers: { 'content-type': 'text/html' } });
    const f = path.join(ROOT, rel);
    if (!f.startsWith(ROOT) || !fs.existsSync(f)) return r.fulfill({ status: 404, body: '' });
    r.fulfill({ status: 200, body: rel === 'offline-game.js' ? '' : fs.readFileSync(f), headers: { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' } });
  });
  await det.install(ctx, { seed });
  const pg = await ctx.newPage(); const errors = [];
  pg.on('pageerror', e => errors.push(String(e.message)));
  await pg.goto('http://game.local/index.html');
  await pg.waitForFunction("typeof start==='function'&&document.querySelector('#country')");
  await pg.evaluate(() => { try { localStorage.clear(); } catch (e) {} s = null; intro();
    const set = (id, v) => { const e = document.getElementById(id); if (e) e.value = v; };
    set('country', 'ru'); set('startAge', '18'); set('gender', 'f'); set('name', ''); set('familyOrigin17', 'local'); });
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
    for (let i = 1; i < 20000; i++) { clearInterval(i); clearTimeout(i); }
    window.SNAP = () => JSON.stringify(s, (k, v) => ['choiceActive', 'resumeAfterChoice', 'running', 'savedAt'].includes(k) ? undefined : (typeof v === 'number' && !Number.isFinite(v) ? 'N:' + v : v));
  });
  return { pg, ctx, errors };
}

// Жизнь на 16 лет вперёд: переезды (учёба, работа за границей, возвращение), бакалавриат, две работы, бывшая пара,
// нынешний брак, ребёнок. Время двигаем часами, записи кладём так, как их пишет игра.
const FILL = () => {
  const Y = 16; s.clock.ticks += Y * 12; s.age += Y; s.year += Y;
  const T = s.clock.ticks, x = path16(), home = s.housing?.city || residenceCity();
  const spb = 'Санкт-Петербург', ber = 'Берлин', msk = 'Москва';
  x.residenceHistory.push({ country: 'ru', city: spb, from: T - 180, basis: 'study' }, { country: 'de', city: ber, from: T - 110, basis: 'work' }, { country: 'ru', city: msk, from: T - 40, basis: 'return29' });
  const prog = programs16.find(p => p.country === 'ru' && p.level === 'bachelor' && p.months >= 36);
  x.educationHistory.push({ id: 'st518', application: 'ap518', program: prog.id, progress: prog.months, status: 'completed', ended: T - 132, grades: 78 });
  x.applications.push({ id: 'ap518', program: prog.id, status: 'completed', scholarship: { status: 'awarded', coverage: .5 } });
  x.diplomas = x.diplomas || []; x.diplomas.push({ program46: prog.id, grade: 81, title: 'Бакалавриат' });
  x.experience.employment.push({ title: 'Младший аналитик', employer: 'Норд Консалт', profession: 'analyst', end: T - 112, months: 18, reason: 'relocation' });
  x.experience.employment.push({ title: 'Аналитик данных', employer: 'Data Werk GmbH', profession: 'analyst', end: T - 42, months: 64, type: 'redundancy' });
  s.job = { title: 'Старший аналитик', employer: 'Альфа Данные', professionId: 'analyst', salary: 180000, tenure: 3, format: 'office', workplace: { country: 'ru', city: msk } };
  const base = s.people.find(p => p.alive && p.role !== 'Ребенок') || s.people[0];
  const mk = (id, name, gender, role, extra) => { const p = JSON.parse(JSON.stringify(base)); delete p.bio27; delete p.parentId; Object.assign(p, { id, name, gender, role, alive: true, age: 34, country: 'ru' }, extra || {}); s.people.push(p); return p; };
  const ex = mk('t518ex', 'Ирина Белова', 'f', 'Бывший партнер', { pair27579: { t: T - 120, how: 'player', wed: 0 }, why27547: [[T - 126, 'work', 6], [T - 122, 'jealous', 2]] });
  const wife = mk('t518w', 'Мария Котова', 'f', 'Партнер', { married: true, cohabit: true });
  const kid = mk('t518k', 'Лев Котов', 'm', 'Ребенок', { age: 3, bio27: { parents: ['player', 't518w'], born: T - 38 } });
  const F = ensure306(); let i = (F.seq || 0) + 1000;
  const add = (kind, t, o) => F.list.push(Object.assign({ i: i++, k: kind + '|t518|' + t, kind, t, by: 'player', pick: {}, alt: [], who: [], w: 3 }, o));
  add('pair', T - 150, { who: [ex.id] }); add('split', T - 120, { who: [ex.id] });
  add('move', T - 110, { pick: { cc: 'de', city: ber, home: 'rent', fam: 0 }, alt: [{ stay: 1, cc: 'ru', city: spb }] });
  add('pair', T - 80, { who: [wife.id] }); add('cohabit', T - 70, { who: [wife.id] }); add('wed', T - 60, { who: [wife.id] });
  add('kid', T - 38, { who: [kid.id, wife.id] });
  return { ex: ex.id, wife: wife.id, kid: kid.id };
};

(async () => {
  if (want(0)) {
    const ORD = require('./order_check');
    const order = ORD.scripts(INDEX0), g = order.indexOf('fixes487.js'), d = order.indexOf('traj518-data.js'), j = order.indexOf('traj518.js'), f90 = order.indexOf('fixes27590-data.js');
    check(d > g && j === d + 1 && f90 > j && ORD.tail(order, j, f90), '0. traj518-data.js и traj518.js — после fixes487.js, перед fixes27590*.js', order.slice(g, j + 2));
    check(/traj518\.css\?v=518/.test(INDEX0) && /oil39314\.js\?v=518/.test(INDEX0), '0. traj518.css подключён, oil39314.js ?v=518');
    const raw = D('offline-assets.json'), off = JSON.parse(raw);
    check(['traj518.js', 'traj518-data.js', 'traj518.css'].every(f => off.includes(f)) && !raw.endsWith('\n') && JSON.stringify(off) === JSON.stringify([...off].sort()), '0. offline-assets');
    check(V454.cache(D('offline-worker.js'), 365) && V454.dv(INDEX0, 365), '0. кэш и ?v director277-data.js не меньше 317.365');
    check(/build414=\{name:'5(1[8-9]|[2-9]\d)/.test(D('launch414-data.js')) && D('ui453-data.js').includes("['518',"), '0. build414 и «Что нового»');
    const code = D('traj518.js') + D('traj518-data.js');
    check(!/Math\.random/.test(code) && !/^(let|var) /m.test(code), '0. без Math.random и верхних let/var');
    check(/window\.oil39314=\{data:data,forkText:forkText,T:T\}/.test(D('oil39314.js')) && /trajView518/.test(D('oil39314.js')), '0. oil39314.js отдаёт данные полос и рисует ленту 518');
    check(/traj518/.test(D('tools/order_check.js')), '0. LATE.traj518 в order_check');
  }
  const browser = await chromium.launch();
  try {
    if (want(1)) {
      const { pg, ctx, errors } = await page(browser);
      const r = await ev(pg, FILL => {
        const ids = (0, eval)('(' + FILL + ')')();
        setTab('trajectory'); render();
        const before = SNAP();
        let rnd = 0; const R0 = Math.random; Math.random = function () { rnd++; return R0.apply(this, arguments); };
        const out = { ids, lanes: [], cards: [], dots: 0, fk: 0 };
        try {
          render();
          const tl = document.querySelector('#app .tl518');
          out.tl = !!tl;
          if (!tl) return out;
          out.legend = [...tl.querySelectorAll('.lg518 li')].map(li => ({ t: li.textContent, c: li.style.getPropertyValue('--c') }));
          out.laneNames = [...tl.querySelectorAll('.ln518 > b')].map(b => b.textContent.trim());
          out.laneCol = [...tl.querySelectorAll('.ln518')].map(l => l.style.getPropertyValue('--c'));
          const segs = [...tl.querySelectorAll('.tr518 > *')];
          out.notButton = segs.filter(e => e.tagName !== 'BUTTON' || !e.getAttribute('aria-label')).length;
          out.empty = segs.filter(e => !e.getAttribute('data-f518') || e.getAttribute('data-f518') === '—').length;
          out.nSeg = segs.length;
          const read = () => { const m = document.getElementById('modal'); return m && m.open ? m.textContent.replace(/\s+/g, ' ') : ''; };
          for (const b of segs) {
            b.click();
            const t = read();
            out.cards.push({ l: +b.dataset.l, lbl: b.dataset.f518, gap: b.classList.contains('gap518'), t });
            if ($('#modal').open) closeModal();
          }
          const dots = [...tl.querySelectorAll('i.dt518')];
          out.dots = dots.length;
          out.dotCards = dots.slice(0, 3).map(dd => { dd.click(); const t = read(); if ($('#modal').open) closeModal(); return t; });
          const fk = tl.querySelector('.fk518'); out.fk = fk ? 1 : 0;
          if (fk) { fk.click(); out.fkText = read(); if ($('#modal').open) closeModal(); }
          // нажатие мимо: левее первого отрезка «Близких людей» на 12 px — открывается ближайший
          const tr3 = tl.querySelector('.tr518[data-l="3"]'), b3 = tr3 && tr3.querySelector('button.sg518');
          if (b3) { const rc = b3.getBoundingClientRect(); tr3.dispatchEvent(new MouseEvent('click', { bubbles: true, clientX: rc.left - 12, clientY: rc.top + rc.height / 2 })); out.near = read(); if ($('#modal').open) closeModal(); }
          render();
        } finally { Math.random = R0; }
        out.rnd = rnd; const after = SNAP(); out.same = after === before; if (!out.same) { let k = 0; while (k < before.length && before[k] === after[k]) k++; out.diff = [before.slice(Math.max(0, k - 200), k + 200), after.slice(Math.max(0, k - 200), k + 200)]; }
        // «Карточка · Имя» из окна ребёнка ведёт в карточку человека (карточка человека сама заводит своё — после сверки s)
        const kb = [...document.querySelectorAll('#app .tl518 .tr518 > button')].find(e => e.dataset.l === '3' && /Лев/.test(e.dataset.f518));
        if (kb) { kb.click(); const btn = [...document.querySelectorAll('#modal .options button')].find(x => /Карточка/.test(x.textContent)); out.kidBtn = !!btn; if (btn) { btn.click(); const m = document.getElementById('modal'); out.afterKid = m && m.open ? m.textContent.slice(0, 300) : ''; } if ($('#modal').open) closeModal(); }
        out.bad = /NaN|undefined|\[object Object\]/.test(out.cards.map(c => c.t).join('\n') + (out.dotCards || []).join('\n'));
        return out;
      }, FILL.toString());
      if (r.error) check(false, '1. сценарий', r.error);
      else {
        check(r.tl, '1. лента 518 нарисована');
        if (r.tl) {
          check(JSON.stringify(r.laneNames) === JSON.stringify(['Где жили', 'Учёба', 'Работа', 'Близкие люди']), '1. у каждой полосы подпись', r.laneNames);
          check(r.legend.length === 4 && r.legend.every(x => /—/.test(x.t) && x.c) && new Set(r.laneCol).size === 4 && r.legend.every((x, i) => x.c === r.laneCol[i]), '1. легенда: подпись, пояснение, у полосы своя краска', { legend: r.legend, col: r.laneCol });
          check(r.nSeg >= 10 && r.notButton === 0, '1. все отрезки — кнопки с aria-label', { n: r.nSeg, not: r.notButton });
          check(r.empty === 0, '1. пустых и «—» отрезков нет');
          const noCard = r.cards.filter(c => !c.t);
          check(!noCard.length, '1. каждый отрезок открывает окно', noCard.map(c => c.lbl));
          const noDate = r.cards.filter(c => c.t && !/(20\d\d|19\d\d)/.test(c.t));
          check(!noDate.length, '1. в окне — даты', noDate.map(c => c.lbl));
          const L = n => r.cards.filter(c => c.l === n && !c.gap);
          const ber = r.cards.find(c => c.l === 0 && /Берлин/.test(c.lbl));
          check(ber && /ради работы/.test(ber.t) && /Как там живут/.test(ber.t) && /Снимали|снимали/.test(ber.t), '1. «Где жили»: город, как попали (по работе), жильё, «Как там живут»', ber && ber.t);
          const spb = r.cards.find(c => c.l === 0 && /Санкт/.test(c.lbl));
          check(spb && /учиться/.test(spb.t), '1. «Где жили»: переехали учиться', spb && spb.t);
          const msk = r.cards.find(c => c.l === 0 && /Москва/.test(c.lbl));
          check(msk && /Вернулись/.test(msk.t) && /сейчас/.test(msk.t), '1. «Где жили»: вернулись, живёте здесь сейчас', msk && msk.t);
          const school = L(1).find(c => /Школа|школа/.test(c.lbl));
          check(school && /18 лет|Ходите/.test(school.t), '1. «Учёба»: школа', school && school.t);
          const bac = L(1).find(c => !/Школа|школа/.test(c.lbl));
          check(bac && /Окончили/.test(bac.t) && /Стипендия/.test(bac.t) && /81/.test(bac.t), '1. «Учёба»: программа, чем кончилась, стипендия, оценка в дипломе', bac && bac.t);
          const pre = r.cards.find(c => c.l === 1 && c.gap);
          check(pre && /до школы|До школы/i.test(pre.lbl + pre.t), '1. «Учёба»: до школы — пунктиром с подписью', pre && pre.t);
          const jobs = L(2);
          const j1 = jobs.find(c => /Младший/.test(c.lbl)), j2 = jobs.find(c => /данных/.test(c.lbl)), j3 = jobs.find(c => /Старший/.test(c.lbl));
          check(j1 && /Норд Консалт/.test(j1.t) && /Как ушли/.test(j1.t), '1. «Работа»: работодатель и как ушли (переезд)', j1 && j1.t);
          check(j2 && /Data Werk/.test(j2.t) && /Как ушли/.test(j2.t), '1. «Работа»: вторая работа — сокращение', j2 && j2.t);
          check(j3 && /сейчас/.test(j3.t) && /180/.test(j3.t), '1. «Работа»: нынешняя — «работаете сейчас», зарплата', j3 && j3.t);
          const ex = r.cards.find(c => c.l === 3 && /Ирина/.test(c.lbl)), wife = r.cards.find(c => c.l === 3 && /Мария/.test(c.lbl)), kid = r.cards.find(c => c.l === 3 && /Лев/.test(c.lbl));
          check(ex && /решили вы/.test(ex.t) && /работа отнимала/.test(ex.t) && /На полосе/.test(ex.t), '1. «Близкие люди»: бывшая — почему расстались и почему на полосе', ex && ex.t);
          check(wife && /поженились/.test(wife.t) && /вместе до сих пор/i.test(wife.t) && /На полосе/.test(wife.t), '1. «Близкие люди»: жена — как складывалось, почему на полосе', wife && wife.t);
          check(kid && /Сын/.test(kid.t) && /Родился/.test(kid.t) && /через всю вашу жизнь/.test(kid.t), '1. «Близкие люди»: сын — почему тянется всю жизнь', kid && kid.t);
          check(r.kidBtn && /Лев/.test(r.afterKid || ''), '1. «Карточка · Лев» открывает карточку человека', r.afterKid);
          check(r.dots > 0 && r.dotCards.every(t => t && /20\d\d/.test(t)), '1. развилки открывают окно', { n: r.dots, t: r.dotCards });
          check(r.fk === 1 && r.fkText, '1. карточка развилки под лентой открывает окно');
          check(!!r.near, '1. нажатие мимо узкого отрезка открывает ближайший', r.near);
          check(r.rnd === 0, '1. Math.random не тратится', r.rnd);
          check(r.same, '1. s побайтово тот же до и после нажатий', r.diff);
          check(!r.bad, '1. нет NaN, undefined, [object Object]');
        }
      }
      check(!errors.length, '1. ошибок страницы нет', errors);
      await ctx.close();
    }
    if (want(2)) {
      for (const [w, h, mob] of [[390, 844, true], [1440, 900, false]]) {
        const { pg, ctx, errors } = await page(browser, { vp: { width: w, height: h }, mobile: mob });
        const r = await ev(pg, FILL => {
          (0, eval)('(' + FILL + ')')();
          setTab('trajectory'); if (typeof panelSelect === 'function' && window.innerWidth < 700) panelSelect('center'); render();
          const tl = document.querySelector('#app .tl518');
          if (!tl) return { tl: false };
          tl.scrollIntoView();
          const b = [...tl.querySelectorAll('button.sg518')], vis = b.filter(x => x.getBoundingClientRect().width > 0);
          const labels = [...tl.querySelectorAll('.ln518 > b')].map(x => { const rc = x.getBoundingClientRect(); return rc.width > 0 && rc.height > 0; });
          const minW = Math.min(...vis.map(x => x.getBoundingClientRect().width));
          return { tl: true, n: b.length, vis: vis.length, labels, minW, hScroll: document.documentElement.scrollWidth > window.innerWidth + 1 };
        }, FILL.toString());
        if (r.error) check(false, '2. ' + w + ' px', r.error);
        else {
          check(r.tl && r.vis === r.n && r.labels.every(Boolean), '2. ' + w + ' px: отрезки и подписи полос на месте', r);
          check(!r.hScroll, '2. ' + w + ' px: страница не уезжает вбок', r);
          if (mob) check(r.minW >= 6, '2. 390 px: у отрезков есть ширина для касания', r);
        }
        if (SHOTS) {
          fs.mkdirSync(SHOTS, { recursive: true });
          const el = await pg.$('#app .tl518');
          if (el) await el.screenshot({ path: path.join(SHOTS, 'traj518-' + w + '.png') });
          const btn = await pg.$('#app .tr518[data-l="3"] button.sg518:last-child');
          if (btn) { await btn.click(); await pg.waitForTimeout(150); await pg.screenshot({ path: path.join(SHOTS, 'traj518-' + w + '-card.png') }); }
        }
        check(!errors.length, '2. ' + w + ' px: ошибок страницы нет', errors);
        await ctx.close();
      }
    }
  } finally { await browser.close(); }
  console.log((fail ? 'FAIL' : 'OK') + ' · ok ' + pass + ', fail ' + fail);
  process.exit(fail ? 1 : 0);
})();
