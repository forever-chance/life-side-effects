// Проверки сборки 404 «Вопросы и проводник» (faq404-data.js, faq404.js).
//   node tools/verify404_faq.js          — с индексом цен 294
//   INF=off node tools/verify404_faq.js  — без индекса
//   BASE=1 — index.html без файлов 404: проверки падают.
//   SHOTS=папка — скриншоты. ONLY=0,1… — разделы. Q=id,id — только эти вопросы. PHONE=0 — без телефона.
// Игра раздаётся с диска; детерминизм — tools/det27567.js с зерном. Флаги систем — как у игрока (все включены).
//  0. Подключение и данные: порядок файлов, офлайн-список, кэш, LIVE_DATA, release-suite, без Math.random,
//     lookbehind, верхних let/var и записи в s; 40 вопросов, id и тексты не повторяются, у каждого вопроса — раздел,
//     ответ и путь, каждый находится поиском по каждому своему синониму.
//  1. Без флага (__learn403On) — как раньше: 24 мес. с файлами 404 и без — s побайтово; «Найти действие» и «Помощь»
//     прежние, переключателя и вопросов нет.
//  2. Проводник по каждому вопросу настоящими кликами (вопрос — из «Помощь → Вопросы и ответы», дальше — клик по
//     центру рамки) до цели на заготовке подходящего возраста: на широком экране и на телефоне 390×844. После —
//     s как до (кроме панели, раздела траектории, поиска «Найти действие» и того, что заводит само открытое окно),
//     Math.random не тратится. Закрытый шаг — причина в пузыре («Сейчас нельзя: …»).
//  3. Закрытый вопрос и стек: «Как попросить прибавку?» без работы — «Сначала нужна работа», «Как это исправить» →
//     «Как найти работу?» до цели → «Вернуться к вопросу»; вопрос не по возрасту — пометка в списке и причина;
//     «Перейти сразу» доводит до цели; серая кнопка цели — её причина.
//  4. «Найти действие»: переключатель «Действия · Вопросы», вопросы по запросу; «Помощь → Вопросы и ответы»; поиск.
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const det = require('./det27567.js');
const ORD = require('./order_check');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
const INDEX0 = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const BASE = process.env.BASE === '1';
const NO404 = INDEX0.replace(/<script src="faq404(-data)?\.js[^"]*"><\/script>/g, '');
const INDEX = BASE ? NO404 : INDEX0;
const SHOTS = process.env.SHOTS || '';
const D = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, +(process.env.LONG || 1500)) : '')); };
const ONLY = process.env.ONLY ? new Set(process.env.ONLY.split(',')) : null;
const want = n => !ONLY || ONLY.has(String(n));
const QONLY = process.env.Q ? new Set(process.env.Q.split(',')) : null;
const SHOTQ = new Set(['singer', 'dog', 'divorce', 'citizen']);
const WIDE = { width: 1440, height: 900 }, PHONE = { width: 390, height: 844 };
// Все флаги систем — как у игрока без webdriver.
const FLAGS = [...new Set((fs.readdirSync(ROOT).filter(f => f.endsWith('.js')).map(f => D(f)).join('\n').match(/window\.__[a-zA-Z0-9]*On\b/g) || []).map(x => x.slice(7)))];

// Заготовки: f18 — старт с 18 у родителей; f35 — 35 лет, работа, съёмное жильё, партнёр (не в браке, живёт отдельно),
// дочь 8 лет; f8 — ребёнок 8 лет у родителей.
const FIX = {
  f18: { startAge: '18', months: 1 },
  f35: { startAge: '18', months: 1, adult: 35 },
  f8: { startAge: '0', months: 2, grow: 8 }
};
async function page(browser, { seed = 404, index = INDEX, vp = WIDE, fx = 'f18', flag = true } = {}) {
  const F = FIX[fx], mobile = vp.width < 600;
  const ctx = await browser.newContext({ viewport: vp, deviceScaleFactor: 1, isMobile: mobile, hasTouch: mobile });
  await ctx.addInitScript(([inf, flags]) => { if (inf === 'off') window.__inf294Off = true; for (const f of flags) window[f] = true; }, [process.env.INF || '', flag ? FLAGS : []]);
  await ctx.route('**/*', r => {
    const u = new URL(r.request().url());
    if (u.hostname !== 'game.local') return r.abort();
    const rel = decodeURIComponent(u.pathname).replace(/^\/+/, '') || 'index.html';
    if (rel === 'index.html') return r.fulfill({ status: 200, body: index, headers: { 'content-type': 'text/html' } });
    const f = path.join(ROOT, rel);
    if (!f.startsWith(ROOT) || !fs.existsSync(f)) return r.fulfill({ status: 404, body: '' });
    r.fulfill({ status: 200, body: rel === 'offline-game.js' ? '' : fs.readFileSync(f), headers: { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' } });
  });
  await det.install(ctx, { seed });
  const pg = await ctx.newPage(); const errors = [];
  pg.on('pageerror', e => errors.push(String(e.message)));
  await pg.goto('http://game.local/index.html');
  await pg.waitForFunction("typeof start==='function'&&document.querySelector('#country')");
  await pg.evaluate(([seed, F]) => {
    try { window.localStorage.clear(); } catch (e) {}
    s = null; intro();
    const set = (id, v) => { const e = document.getElementById(id); if (e) e.value = v; };
    set('country', 'ru'); set('startAge', F.startAge); set('gender', 'f'); set('name', '');
    if (window.__detBirth) __detBirth(seed);
    start(); if (window.__detAfter) __detAfter();
    try { if (startupNotice180()) finishStartup180(false); if (tutorialActive180()) endTutorial180('skipped'); } catch (e) {}
    if (typeof L403 !== 'undefined' && L403.cur) end403();
    window.__close = () => { if ($('#modal').open) closeModal(); s.pending = []; };
    window.__month = () => { __close(); s.clock.running = false; advanceMonth(); s.pending = []; if ($('#modal').open) closeModal(); if (s.clock.yearDue && !s.dead) { try { transact('year', rollYear); } catch (e) { s.clock.yearDue = false; } s.pending = []; if ($('#modal').open) closeModal(); } };
    for (let i = 0; i < (F.months || 0); i++) __month();
    window.__grow = to => { const d = to - s.age; s.age = to; s.birthYear = s.year - to; s.health = 90; s.clock.fatigue = 10; for (const p of s.people) p.age += d; try { ensureRelations(); } catch (e) {} };
    if (F.grow) __grow(F.grow);
    if (F.adult) {
      __grow(F.adult); s.job = generateJob(); s.job.salary = Math.round(c().wage * 1.5);
      try { activateHome(); moveHome('rent', residenceCity(), 'center'); } catch (e) {}
      __close(); s.cash = c().cost * 6; s.illness = null;
      const g = s.gender === 'f' ? 'm' : 'f', P = person('Партнер', s.age + 1, g, s.country); s.people.push(P); try { enrichPerson(P); } catch (e) {}
      Object.assign(P, { role: 'Партнер', alive: true, gender: g, age: s.age + 1, country: s.country, city18: residenceCity(), bond: 80, married: false, cohabit: false, privateCash: countries[s.country].cost * 2, occupation: 'Работает' });
      P.inner.trust = 90; P.inner.strain = 5; P.inner.affection = 80;
      const k = person('Ребенок', 8, 'f', s.country); k.city18 = residenceCity(); k.country = s.country; k.birth49 = { method: 'birth', parents: ['player'] }; k.bio27 = k.bio27 || {}; k.bio27.parents = ['player']; k.bond = 75; s.people.push(k); enrichPerson(k); k.role = 'Ребенок'; k.age = 8; k.gender = 'f'; k.inner.trust = 70; k.inner.strain = 5; childState55(k);
    }
    __close(); s.clock.running = false; s.clock.resumeAfterChoice = false;
    window.localStorage.setItem('life403-learn', JSON.stringify({ v: 1, mode: 'off', seen: { main18: 1, main0: 1 }, later: {}, n: 9 }));
    render();
    window.SNAP = (drop = []) => JSON.stringify(s, (k, v) => k === 'choiceActive' || k === 'savedAt' || drop.includes(k) ? undefined : (typeof v === 'number' && !Number.isFinite(v) ? 'N:' + v : v));
    window.DIFF = (a, b) => { const A = JSON.parse(a), B = JSON.parse(b), out = []; const walk = (x, y, p) => { if (out.length > 30) return; if (JSON.stringify(x) === JSON.stringify(y)) return; if (x && y && typeof x === 'object' && typeof y === 'object') { for (const k of new Set([...Object.keys(x), ...Object.keys(y)])) walk(x[k], y[k], p + '.' + k); } else out.push(p + ': ' + String(JSON.stringify(x)).slice(0, 80) + ' → ' + String(JSON.stringify(y)).slice(0, 80)); }; walk(A, B, 's'); return out; };
  }, [seed, F]);
  await pg.waitForTimeout(150);
  return { pg, ctx, errors };
}
const shot = async (pg, name) => { if (SHOTS) { fs.mkdirSync(SHOTS, { recursive: true }); await pg.screenshot({ path: path.join(SHOTS, name + '.png') }); } };
const tip = pg => pg.evaluate(() => { const t = document.querySelector('#learn403 .tip403'); return t ? t.innerText.replace(/\s+/g, ' ') : null; });
const geo = pg => pg.evaluate(() => {
  const fr = document.querySelector('#learn403 .fr403'), tp = document.querySelector('#learn403 .tip403');
  const W = innerWidth, H = innerHeight, r = x => x && x.getBoundingClientRect();
  const f = r(fr), t = r(tp);
  const inView = !t || (t.left >= 0 && t.top >= 0 && t.right <= W + 1 && t.bottom <= H + 1);
  return { frame: f && { x: f.left, y: f.top, w: f.width, h: f.height }, tip: t && { x: t.left, y: t.top, w: t.width, h: t.height }, inView, W, H };
});
const btn = (pg, a) => pg.$('#learn403 [data-a403="' + a + '"]');
async function clickA(pg, a) { const b = await btn(pg, a); if (!b) return false; await b.click(); await pg.waitForTimeout(260); return true; }
// Настоящий клик по рамке: по центру цели, если её не закрывает пузырь, иначе — по свободной точке рамки.
async function clickFrame(pg) {
  const pt = await pg.evaluate(() => {
    const fr = document.querySelector('#learn403 .fr403'); if (!fr) return null;
    const f = fr.getBoundingClientRect(), tp = document.querySelector('#learn403 .tip403')?.getBoundingClientRect();
    const xs = [.5, .25, .75, .1, .9], ys = [.5, .3, .7];
    for (const fy of ys) for (const fx of xs) {
      const x = f.left + f.width * fx, y = f.top + f.height * fy;
      if (x < 0 || y < 0 || x > innerWidth || y > innerHeight) continue;
      if (tp && x >= tp.left && x <= tp.right && y >= tp.top && y <= tp.bottom) continue;
      const e = document.elementFromPoint(x, y); window.__hit = e ? e.tagName + '.' + e.className + ':' + String(e.textContent).trim().slice(0, 30) : '-';
      return { x, y };
    }
    return null;
  });
  if (!pt) return false;
  await pg.mouse.click(pt.x, pt.y); await pg.waitForTimeout(320); return true;
}
// Начать вопрос из «Помощь → Вопросы и ответы» настоящим кликом.
async function ask(pg, id) {
  await pg.evaluate(() => { if (typeof L403 !== 'undefined' && L403.cur) end403(); if ($('#modal').open) closeModal(); faqMenu404(); });
  await pg.waitForTimeout(80);
  const b = await pg.$('#modal [data-faq404="' + id + '"]'); if (!b) return false;
  await b.scrollIntoViewIfNeeded(); await b.click(); await pg.waitForTimeout(320); return true;
}
// Пройти вопрос кликами по рамке до «Готово» (или до закрытого шага). Возвращает путь.
async function walk(pg, id, tag) {
  const out = { id, path: [], reached: false, stop: '' };
  if (!(await ask(pg, id))) { out.stop = 'нет вопроса в списке'; return out; }
  for (let i = 0; i < 14; i++) {
    const t = await tip(pg); const g = await geo(pg);
    const st = await pg.evaluate(() => ({ reached: !!(L403.cur && L403.cur.reached), strip: !!document.querySelector('#learn403.strip403'), kind: L403.cur && L403.cur.kind }));
    out.path.push((t || '—').slice(0, 70));
    if (!t) { out.stop = 'пузырь пропал'; break; }
    if (!g.inView) { out.stop = 'пузырь не в экране'; break; }
    if (st.reached) { out.reached = true; out.end = t; out.frame = !!g.frame; if (SHOTQ.has(id)) await shot(pg, '404_' + tag + '_' + id); break; }
    if (st.strip) { out.stop = 'полоса: ' + t; break; }
    if (!g.frame) { out.stop = t; break; }
    if (/Сейчас нельзя/.test(t)) { out.stop = t; break; }
    if (!(await clickFrame(pg))) { out.stop = 'рамка под пузырём или вне экрана: ' + JSON.stringify(g.frame); break; }
    if (process.env.DBG) out.path.push('hit ' + (await pg.evaluate(() => window.__hit)));
  }
  return out;
}
// Что может поменяться в s от открытия окон и разделов (как нажатие игрока).
const ALLOWED = [/^s\.ui05(\.|$)/, /^s\.path16\.view(\.|$)/, /^s\.clock\.(running|choiceActive|resumeAfterChoice)$/, /^s\.finance32(\.|$)/, /^s\.transport56(\.|$)/,
  /^s\.path16\.(marketKey|market|vacancies|pages)/, /^s\.romance18(\.|$)/, /^s\.travel52(\.|$)/, /^s\.familyTravel53(\.|$)/, /^s\.housing\.(market|listings)/, /^s\.markets41(\.|$)/, /^s\.market41(\.|$)/,
  /^s\.pets38(\.|$)/, /^s\.pet38\.offers(\.|$)/, /^s\.path16\.serial$/, /^s\.housingMarket41(\.|$)/, /^s\.forks306(\.|$)/, /^s\.job\.(v27524|hireFull27524|legacy27524)$/, /^s\.people\.\d+\.needs54(\.|$)/, /^s\.shelter38(\.|$)/, /^s\.breeders38(\.|$)/, /^s\.agreements21(\.|$)/, /^s\.generations58(\.|$)/, /^s\.enterprise152(\.|$)/, /^s\.habits78(\.|$)/, /^s\.migr332(\.|$)/];

const PLAN = {
  // вопрос → заготовка; cut — честная остановка с причиной на этой заготовке
  time: 'f18', auto: 'f18', find: 'f18', changes: 'f18', mood: 'f18', jobs: 'f18', singer: 'f18', doctor: 'f18', programmer: 'f18',
  raise: 'f35', hours: 'f35', quit: 'f35', practice: 'f18', uni: 'f18', lang: 'f18', money: 'f18', spend: 'f18', rent: 'f18', buyhome: 'f18',
  car: 'f18', save: 'f18', love: 'f18', date: 'f18', cohabit: 'f35', marry: 'f35', divorce: 'f35', elder: 'f18', baby: 'f18', kidschool: 'f35',
  kidclub: 'f35', askparents: 'f8', heroclub: 'f8', dog: 'f18', cat: 'f18', abroad: 'f18', citizen: 'f18', trip: 'f18', heal: 'f18', smoke: 'f18', business: 'f18'
};

(async () => {
  console.log(BASE ? 'BASE: без файлов 404' : 'код: faq404-data.js, faq404.js');
  if (want(0)) {
    const order = ORD.scripts(INDEX0);
    const l = order.indexOf('learn403.js'), jd = order.indexOf('faq404-data.js'), j = order.indexOf('faq404.js'), q = order.indexOf('fixes27590-data.js');
    check(!BASE && jd === l + 1 && j === jd + 1 && j < q, '0. faq404-data.js и faq404.js — сразу после learn403.js, перед fixes27590*.js', order.slice(Math.max(0, l - 1), l + 4));
    check(!BASE && ORD.major('faq404.js') === 404 && /faq404:\s*404/.test(D('tools/order_check.js')), '0. order_check: LATE.faq404 = 404');
    const off = JSON.parse(D('offline-assets.json'));
    check(!BASE && ['faq404-data.js', 'faq404.js'].every(x => off.includes(x)), '0. offline-assets: файлы 404');
    check(!BASE && /life-offline-317\.(22[7-9]|2[3-9]\d|[3-9]\d\d)/.test(D('offline-worker.js')), '0. имя кэша поднято (317.227 или новее)');
    const src = BASE ? '' : (D('faq404.js') + D('faq404-data.js')).replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
    check(!BASE && !/Math\.random/.test(src) && !/\(\?<[!=]/.test(src) && !/^(let|var) /m.test(src) && !/\bs\.[a-zA-Z_$]+\s*=[^=]/.test(src), '0. без Math.random, lookbehind, верхних let/var и записи в s');
    check(!BASE && /'faq404-data\.js'/.test(D('tools/text_audit.py')), '0. тексты — в LIVE_DATA text_audit');
    check(!BASE && /verify404_faq/.test(D('docs/handoff/release-suite.sh')), '0. тест — в release-suite');
    if (!BASE) {
      const vm = require('vm'); const box = { learn403T: { guides: { jobs: { steps: ['', ''] } } } }; vm.createContext(box);
      vm.runInContext(D('faq404-data.js').replace(/^const (\w+)=/gm, 'this.$1='), box);
      const Q = box.faq404Q || [], ids = Q.map(q => q.id), texts = Q.map(q => q.q);
      check(Q.length === 40, '0. 40 вопросов', Q.length);
      check(new Set(ids).size === ids.length && new Set(texts).size === texts.length, '0. id и тексты вопросов не повторяются');
      const bad = Q.filter(q => !box.faq404Cats[q.cat] || !q.ans || !q.syn || !(q.pick || q.path || (q.steps && (q.steps.length || q.end))) || (q.also || []).some(a => !ids.includes(a)) || (q.need || []).some(n => n[1] && !ids.includes(n[1])) || (q.end && q.end.fix && !ids.includes(q.end.fix)));
      check(!bad.length, '0. у каждого вопроса — раздел, ответ, синонимы и путь; «похожие» и «Как это исправить» — существующие вопросы', bad.map(q => q.id));
      check(Q.every(q => PLAN[q.id]), '0. у каждого вопроса — заготовка в проверке', Q.filter(q => !PLAN[q.id]).map(q => q.id));
      // поиск — по каждому синониму (та же нормализация, что в игре)
      box.norm403 = t => String(t ?? '').replace(/ё/g, 'е').replace(/Ё/g, 'Е').replace(/\u00a0/g, ' ').replace(/\s+/g, ' ').trim();
      vm.runInContext(D('faq404.js').split('// ---------- поиск и списки ----------')[1].split('function note404')[0].replace(/function (\w+)/g, 'this.$1=function'), Object.assign(box, { n404: t => box.norm403(t).toLocaleLowerCase('ru') }));
      const miss = []; for (const q of Q) for (const w of q.syn.split(/\s+/)) { if (!box.search404(w).includes(q)) miss.push(q.id + ':' + w); }
      check(!miss.length, '0. каждый вопрос находится поиском по каждому своему синониму', miss.slice(0, 20));
      const forms = [['собаку', 'dog'], ['квартиру', 'rent'], ['врачом', 'doctor'], ['развестись', 'divorce'], ['ребёнка', 'baby'], ['певицей', 'singer'], ['накопить', 'save'], ['бизнес', 'business']];
      const fm = forms.filter(([w, id]) => !box.search404(w).some(q => q.id === id));
      check(!fm.length, '0. поиск понимает другие формы слова («собаку», «врачом», «певицей»…)', fm);
    }
  }
  const browser = await chromium.launch();
  try {
    if (want(1)) {
      const snaps = [];
      for (const index of [INDEX0, NO404]) {
        const { pg, ctx, errors } = await page(browser, { flag: false, index });
        const out = await pg.evaluate(async () => {
          for (let i = 0; i < 24; i++) { __month(); render(); }
          shortcuts23(); const find = { seg: !!document.querySelector('#modal .seg404'), box: !!document.querySelector('#faq404-find') }; closeModal();
          helpMenu180(); const help = [...document.querySelectorAll('#modal .options button')].map(b => b.textContent.trim()); closeModal();
          return { snap: SNAP(), find, help, ls: window.localStorage.getItem('life403-learn') };
        });
        snaps.push(out); if (errors.length) console.log('  ошибки:', errors.slice(0, 3));
        await ctx.close();
      }
      check(snaps[0].snap === snaps[1].snap, '1. без флага: 24 мес. жизни с файлами 404 и без — s побайтово');
      check(!snaps[0].find.seg && !snaps[0].find.box && JSON.stringify(snaps[0].help) === JSON.stringify(snaps[1].help), '1. без флага: «Найти действие» и «Помощь» прежние', snaps[0]);
    }
    if (want(2)) {
      const views = process.env.VIEW === 'phone' ? [PHONE] : process.env.PHONE === '0' ? [WIDE] : [WIDE, PHONE];
      for (const vp of views) {
        const tag = vp === WIDE ? 'wide' : 'phone';
        for (const fx of Object.keys(FIX)) {
          const ids = Object.keys(PLAN).filter(id => PLAN[id] === fx && (!QONLY || QONLY.has(id)));
          if (!ids.length) continue;
          const { pg, ctx, errors } = await page(browser, { vp, fx });
          const results = [];
          for (const id of ids) {
            const s0 = await pg.evaluate(() => { if ($('#modal').open) closeModal(); setTab('story'); if (s.ui05) s.ui05.panel = 'center'; render(); window.__rn = 0; const R = Math.random, D0 = draw403; window.__R0 = R; window.__D0 = D0; draw403 = function () { Math.random = function () { window.__rn++; return R(); }; try { return D0.apply(this, arguments); } finally { Math.random = R; } }; return SNAP(); });
            const w = await walk(pg, id, tag);
            const after = await pg.evaluate(() => { const n = window.__rn; draw403 = window.__D0; if (typeof L403 !== 'undefined' && L403.cur) end403(); if ($('#modal').open) closeModal(); return { n, snap: SNAP(), time: s.clock.running }; });
            const diff = after.snap === s0 ? [] : (await pg.evaluate(([a, b]) => DIFF(a, b), [s0, after.snap])).filter(d => !ALLOWED.some(re => re.test(d.split(':')[0])));
            w.diff = diff; w.rnd = after.n; w.time = after.time; results.push(w);
          }
          for (const w of results) {
            check(w.reached && !w.diff.length && w.rnd === 0 && !w.time, '2. ' + tag + ' · ' + fx + ' · «' + w.id + '» — кликами по рамке до цели, s как до (кроме того, что заводят открытые окна), отрисовка без Math.random, время стоит', w);
          }
          check(!errors.length, '2. ' + tag + ' · ' + fx + ': без ошибок', errors.slice(0, 5));
          await ctx.close();
        }
      }
    }
    if (want(3)) {
      const { pg, ctx, errors } = await page(browser, { fx: 'f18' });
      // Закрытый вопрос и стек.
      await ask(pg, 'raise');
      let t = await tip(pg);
      await shot(pg, '404_wide_blocked');
      check(t && /Сейчас нельзя: Сначала нужна работа/.test(t) && /Как найти работу/.test(t) && !!(await btn(pg, 'fix404')), '3. «Как попросить прибавку?» без работы — причина и «Как это исправить» → «Как найти работу?»', t);
      await clickA(pg, 'fix404');
      t = await tip(pg);
      const st = await pg.evaluate(() => ({ key: L403.cur && L403.cur.key, stack: L403.cur && L403.cur.stack }));
      check(st.key === 'jobs' && JSON.stringify(st.stack) === '["raise"]' && /Назад к вопросу/.test(t), '3. «Как это исправить» — вопрос «Как найти работу?», прежний — в стеке', { st, t });
      for (let i = 0; i < 6; i++) { const r = await pg.evaluate(() => !!(L403.cur && L403.cur.reached)); if (r) break; await clickFrame(pg); }
      t = await tip(pg);
      await shot(pg, '404_wide_stack_done');
      check(/Готово/.test(t) && /Вернёмся к вопросу «Как попросить прибавку\?»/.test(t) && !!(await btn(pg, 'ret404')), '3. дошли до вакансий — «Вернуться к вопросу»', t);
      await clickA(pg, 'ret404');
      const back = await pg.evaluate(() => ({ key: L403.cur && L403.cur.key, done: JSON.parse(localStorage.getItem('life403-learn')).faq?.done }));
      check(back.key === 'raise' && back.done && back.done.jobs === 1, '3. «Вернуться к вопросу» — снова «прибавка»; пройденный вопрос — в localStorage', back);
      await clickA(pg, 'close404');
      // Не по возрасту: пометка в списке, причина в пузыре.
      const age = await pg.evaluate(() => { faqMenu404(); const b = document.querySelector('#modal [data-faq404="askparents"]'); return b ? { cls: b.className, note: b.querySelector('small')?.textContent } : null; });
      check(age && /age404/.test(age.cls) && /до 18 лет/.test(age.note), '3. вопрос не по возрасту — в списке, с пометкой «до 18 лет»', age);
      await pg.evaluate(() => closeModal());
      await ask(pg, 'askparents'); t = await tip(pg);
      check(/Сейчас нельзя: Это вопрос для тех, кому меньше 18 лет/.test(t) && !(await btn(pg, 'jump404')), '3. вопрос не по возрасту — причина, без «Перейти сразу»', t);
      await clickA(pg, 'close404');
      // «Перейти сразу» доводит до цели.
      await pg.evaluate(() => { if ($('#modal').open) closeModal(); setTab('story'); render(); });
      await ask(pg, 'smoke'); await clickA(pg, 'jump404');
      const j = await pg.evaluate(() => ({ reached: !!(L403.cur && L403.cur.reached), h: $('#modal h2')?.textContent }));
      check(j.reached && /Курение/.test(j.h || ''), '3. «Перейти сразу» — до окна «Курение»', j);
      await clickA(pg, 'close404');
      // Серая кнопка цели: «Где завести собаку?» без денег — причина из кнопки.
      await pg.evaluate(() => { if ($('#modal').open) closeModal(); window.__cash0 = s.cash; s.cash = 0; render(); });
      await ask(pg, 'dog'); await clickA(pg, 'jump404'); t = await tip(pg);
      const gray = await pg.evaluate(() => { const b = [...document.querySelectorAll('#modal button')].find(x => /^Подготовить переезд домой/.test(optLabel273(x))); return b ? { dis: b.disabled || b.getAttribute('aria-disabled') === 'true', small: [...b.querySelectorAll('small,.why273')].map(x => x.textContent).join(' ') } : null; });
      await shot(pg, '404_wide_gray');
      check(gray && (!gray.dis || (/Сейчас нельзя/.test(t) && /Как накопить на цель/.test(t))), '3. серая «Подготовить переезд домой» — причина кнопки и «Как это исправить»', { t, gray });
      await clickA(pg, 'close404');
      await pg.evaluate(() => { if ($('#modal').open) closeModal(); s.cash = window.__cash0; render(); });
      check(!errors.length, '3. без ошибок', errors.slice(0, 5));
      await ctx.close();
    }
    if (want(4)) {
      for (const vp of [WIDE, PHONE]) {
        const tag = vp === WIDE ? 'wide' : 'phone';
        const { pg, ctx, errors } = await page(browser, { vp });
        await pg.evaluate(() => shortcuts23()); await pg.waitForTimeout(100);
        const f0 = await pg.evaluate(() => ({ nq: faq404Q.length, seg: [...document.querySelectorAll('#modal .seg404 button')].map(b => b.textContent), box: !!document.querySelector('#faq404-find'), seen: [...document.querySelectorAll('#modal .seg404 button')].every(b => { b.scrollIntoView({ block: 'center' }); const r = b.getBoundingClientRect(), e = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return !!e && b.contains(e); }) }));
        check(f0.seg.length === 2 && f0.nq >= 40 && new RegExp('Вопросы · ' + f0.nq + '$').test(f0.seg[1]) && f0.box && f0.seen, '4. ' + tag + ': «Найти действие» — переключатель «Действия · Вопросы · N» (N — все вопросы, с 407 — 120), ничем не закрыт', f0); /* 407: вопросов больше 40 */
        await pg.fill('#action-query24', 'собака'); await pg.waitForTimeout(150);
        const f1 = await pg.evaluate(() => ({ also: [...document.querySelectorAll('#faq404-find [data-faq404]')].map(b => b.dataset.faq404), acts: document.querySelectorAll('#action-results24 .action-result24').length }));
        check(f1.also.includes('dog') && f1.acts >= 1, '4. ' + tag + ': запрос «собака» — действия и «Похоже на вопрос: Где завести собаку?»', f1);
        await shot(pg, '404_' + tag + '_find');
        await pg.click('#modal .seg404 button[data-seg404="faq"]'); await pg.waitForTimeout(100);
        const f2 = await pg.evaluate(() => ({ hidden: getComputedStyle(document.getElementById('action-results24')).display === 'none' && getComputedStyle(document.querySelector('#modal .seg404 button')).visibility !== 'hidden', n: document.querySelectorAll('#faq404-find [data-faq404]').length }));
        check(f2.hidden && f2.n >= 1, '4. ' + tag + ': «Вопросы» — список вопросов вместо действий', f2);
        await pg.fill('#action-query24', ''); await pg.waitForTimeout(100);
        const all = await pg.evaluate(() => ({ nq: faq404Q.length, n: document.querySelectorAll('#faq404-find [data-faq404]').length, g: document.querySelectorAll('#faq404-find .grp404').length }));
        check(all.n === all.nq && all.nq >= 40 && all.g >= 10, '4. ' + tag + ': без запроса — все вопросы по разделам (407: и новые)', all);
        await shot(pg, '404_' + tag + '_questions');
        await pg.click('#faq404-find [data-faq404="rent"]'); await pg.waitForTimeout(300);
        const g = await geo(pg); const t = await tip(pg);
        check(!!g.frame && g.inView && /снять/i.test(t), '4. ' + tag + ': вопрос из «Найти действие» — проводник, рамка и пузырь в экране', { t, g });
        await shot(pg, '404_' + tag + '_rent');
        await clickA(pg, 'close404');
        const h = await pg.evaluate(() => { helpMenu180(); return [...document.querySelectorAll('#modal button')].map(b => optLabel273(b)); });
        check(h.includes('Вопросы и ответы'), '4. ' + tag + ': «Помощь → Вопросы и ответы»', h);
        await pg.evaluate(() => { const b = [...document.querySelectorAll('#modal button')].find(x => optLabel273(x) === 'Вопросы и ответы'); b.setAttribute('data-t404', '1'); });
        await pg.click('#modal [data-t404]'); await pg.waitForTimeout(150);
        await pg.fill('#faq404-q', 'врачом'); await pg.waitForTimeout(100);
        const f3 = await pg.evaluate(() => [...document.querySelectorAll('#faq404-list [data-faq404]')].map(b => b.dataset.faq404));
        check(f3.includes('doctor') && f3.length < 6, '4. ' + tag + ': «Вопросы и ответы» — поиск «врачом» находит «Как стать врачом?»', f3);
        await shot(pg, '404_' + tag + '_menu');
        check(!errors.length, '4. ' + tag + ': без ошибок', errors.slice(0, 5));
        await ctx.close();
      }
    }
  } catch (e) { check(false, 'исключение в проверке', String(e && e.stack || e).split('\n').slice(0, 3).join(' | ')); } finally { await browser.close(); }
  console.log(`\nИтог: ${pass} прошло, ${fail} не прошло`);
  process.exit(fail ? 1 : 0);
})();
