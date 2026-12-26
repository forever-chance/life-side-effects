// Проверки сборки 311 «Уход за родителями; конец, горе, вина» (elder311-data.js, elder311.js, elder311-win.js). Без сервера:
//   node tools/verify311_elder.js      BASE=1 — index.html без elder311*.js (проверки сборки падают)
//   INF=off — без индекса цен 294; LIVES=0 — без прогона жизней; DUMP=1 — тексты всех окон
// 0. Подключение, ?v=, offline, кэш, CLAUDE.md, CHANGES-311.txt, без lookbehind и случайных чисел, классы в director277-data.js.
// 1. 25 стран; классы записей. 2. Просьба aging58 → окно по отношениям (тёплые, ровные, натянутые, порваны, «старший»).
// 3. Все окна открываются, серые — с причиной; каждая кнопка без ошибок и NaN; решения — прежние функции aging58.
// 4. Больница, последний разговор, смерть, горе, нотариус — в ходе месяцев. 5. Старость героя (5.4).
// 6. Мысли 277.1. 7. Прогноз = факт после «Нанять помощницу». 8. Старое сохранение; продолжение 274.
// 9. Случайные числа игры не тратятся; отрисовка не пишет в s. 10. Телефон 360×740. 11. Прогон жизней 45–75 лет.
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml' };
const BASE = process.env.BASE === '1';
const LIVES = +(process.env.LIVES ?? 3);
const DUMP = process.env.DUMP === '1';
const INDEX_RAW = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const INDEX = BASE ? INDEX_RAW.replace(/<script src="elder311(-data|-win)?\.js[^"]*"><\/script>/g, '') : INDEX_RAW;
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (!ok && extra !== '' ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 900) : '')); };
const ck = (f, label, extra = '') => { let ok = false; try { ok = !!f(); } catch (e) { ok = false; } check(ok, label, extra); };
const ev = async (pg, fn, arg) => { try { return await pg.evaluate(fn, arg); } catch (e) { return { error: String(e.message || e).slice(0, 600) }; } };
const note = t => console.log('note ' + t);

async function page(browser, { seed = 311, country = 'nl', gender = 'm', viewport = { width: 1280, height: 900 } } = {}) {
  const ctx = await browser.newContext({ viewport, deviceScaleFactor: 1 });
  await ctx.addInitScript(() => { let d = 1764000000000; Date.now = () => d++; });
  await ctx.addInitScript(inf => { if (inf === 'off') window.__inf294Off = true; }, process.env.INF || '');
  await require('./det27567.js').install(ctx); // 275.90: зерно жизни не зависит от нагрузки машины (сверка №13)
  await ctx.route('**/*', r => {
    const u = new URL(r.request().url());
    if (u.hostname !== 'game.local') return r.abort();
    const rel = decodeURIComponent(u.pathname).replace(/^\/+/, '') || 'index.html';
    if (rel === 'index.html') return r.fulfill({ status: 200, body: INDEX, headers: { 'content-type': 'text/html' } });
    const f = path.join(ROOT, rel);
    if (!f.startsWith(ROOT) || !fs.existsSync(f)) return r.fulfill({ status: 404, body: '' });
    r.fulfill({ status: 200, body: rel === 'offline-game.js' ? '' : fs.readFileSync(f), headers: { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' } });
  });
  const pg = await ctx.newPage(); const errors = [];
  pg.on('pageerror', e => errors.push(String(e.message)));
  await pg.goto('http://game.local/index.html');
  await pg.waitForFunction("typeof start==='function'&&document.querySelector('#country')");
  await pg.evaluate(([seed, country, gender]) => {
    try { localStorage.clear(); } catch (e) {}
    s = null; intro();
    const set = (id, v) => { const e = document.getElementById(id); if (e) e.value = v; };
    set('country', country); set('startAge', '18'); set('gender', gender); set('name', '');
    if (window.__now0) window.__now0();
    Math.random = seeded269(seed);
    start();
    try { if (typeof startupNotice180 === 'function' && startupNotice180()) finishStartup180(false); if (typeof tutorialActive180 === 'function' && tutorialActive180()) endTutorial180('skipped'); } catch (e) {}
    if ($('#modal').open) closeModal();
    s.pending = []; s.clock.running = false;
    for (let i = 1; i < 20000; i++) { clearInterval(i); clearTimeout(i); }
    window.__calm = rand => () => .1 + .89 * rand();
    window.__close = () => { if ($('#modal').open) closeModal(); s.pending = []; };
    window.__room = () => { const g = s.director277?.g; if (g) { g.w = 9; g.mi = 0; g.imp = []; g.calm = -1; } if (s.director277) s.director277.y = null; };
    window.__year = () => { if (s.clock.yearDue && !s.dead) { try { transact('year', rollYear); } catch (e) { s.clock.yearDue = false; } s.pending = []; if ($('#modal').open) closeModal(); } };
    window.__month = () => { __close(); s.clock.running = false; s.illness = null; __room(); advanceMonth(); s.pending = []; if (s.director277?.g) s.director277.g.held = []; if ($('#modal').open) closeModal(); __year(); };
    // Месяц без очистки очереди: какие окна 311 встали (в очереди и у шлюза).
    window.__month311 = () => { __close(); s.clock.running = false; s.illness = null; __room(); advanceMonth(); const q = [...(s.pending || []), ...((s.director277?.g?.held || []).map(h => h.q))].filter(q => q && /311$/.test(q.type || '')); s.pending = []; if (s.director277?.g) s.director277.g.held = []; if ($('#modal').open) closeModal(); __year(); window.__q311 = q; return q.map(q => q.kind); };
    window.__person = (role, bond = 60, age = s.age, gender) => { const p = person(role, age, gender, s.country); p.city18 = residenceCity(); s.people.push(p); try { enrichPerson(p); } catch (e) {} p.role = role; p.bond = bond; p.age = age; p.alive = true; if (gender) p.gender = gender; if (p.inner) { p.inner.trust = 60; p.inner.strain = 5; p.inner.affection = 60; } return p; };
    window.__set = (p, ids) => { characterData43(p); p.character43.ids = ids.slice(); p.traitsOpen2772 = 1; };
    window.__tie = (p, tie) => { const T = { warm: [80, 5], even: [50, 20], tense: [30, 50], broken: [10, 80] }[tie]; p.bond = T[0]; p.inner.strain = T[1]; p.inner.trust = tie === 'broken' ? 20 : 60; };
    // Взрослый герой; мама (и папа) стареют; брат или сестра; жильё героя.
    window.__elder = ({ cc = s.country, age = 48, gender = s.gender, pAge = 84, health = 50, dad = false, tie = 'warm', sib = null, home = 'rent', cash = 1e6, job = false, mcity = null } = {}) => {
      s.country = cc; s.birthCountry = cc; s.gender = gender;
      if (s.housing) { s.housing.country = cc; s.housing.city = cities[cc][0]; }
      s.age = age; s.birthYear = s.year - age; s.cash = cash; s.health = 80;
      s.job = null; s.workHours = 0;
      s.people = s.people.filter(p => !['Мать', 'Отец', 'Партнер', 'Брат', 'Сестра', 'Ребенок', 'Бабушка', 'Дедушка'].includes(p.role));
      const M = __person('Мать', 60, pAge, 'f'), F = dad ? __person('Отец', 60, pAge + 2, 'm') : null;
      for (const p of [M, F].filter(Boolean)) { p.country = cc; p.city18 = mcity || cities[cc][0]; __set(p, []); p.origins = []; p.privateCash = c().cost * .5; p.finance17 = { incomeRatio: .4, expenseRatio: .45, obligations: 0, educationPriority: .65 }; }
      let S = null;
      if (sib) { S = __person(sib === 'f' ? 'Сестра' : 'Брат', 60, age - 3, sib); S.country = cc; S.city18 = mcity || cities[cc][0]; }
      try { familyState27(); ensureFamily17(); } catch (e) {}
      try { const z = estates58(); z.cases = z.cases.filter(q => q.person === 'player' || s.people.some(p => p.id === q.person)); z.assets = z.assets.filter(a => Object.keys(a.owners).every(id => id === 'player' || id.includes(':') || s.people.some(p => p.id === id))); } catch (e) {}
      for (const p of [M, F, S].filter(Boolean)) { p.bio27 ??= {}; p.bio27.health = p === S ? 90 : health; }
      __tie(M, tie);
      try { updateAging58(M); } catch (e) {}
      if (job) { s.job = generateJob(); s.job.salary = Math.round(c().wage * 1.3); s.job.workplace = null; s.workHours = 40; }
      try { activateHome(); } catch (e) {}
      Object.assign(s.housing, { mode: home, occupant: home === 'parents' ? M.id : null, city: cities[cc][0], active: true, propertyId: null });
      // Сцены 303 (праздник, внуки, «Те же слова») в этих проверках не нужны: окно 303 в том же месяце откладывает окно 311.
      if (typeof parents303Cfg !== 'undefined' && !window.__keep303) { parents303Cfg.tie.chance = 0; parents303Cfg.tie.hol = 0; parents303Cfg.home.chance = 0; }
      delete s.elder311; if (typeof st311 === 'function') { st311(); s.elder311.init = s.clock.ticks - 1; s.elder311.since = s.clock.ticks - 3; }
      if (s.director277) s.director277.y = null;
      return { M: M.id, F: F?.id, S: S?.id };
    };
    window.__kid = (bond, age, gender, city) => { const k = __person('Ребенок', bond, age, gender); try { familyState27(); } catch (e) {} k.bio27 ??= {}; k.bio27.parents = ['player']; k.country = s.country; k.city18 = city || residenceCity(); return k; };
    window.__req = id => { const z = generations58(), q = { id: id16('elder-request'), person: id, status: 'offered', created: s.clock.ticks, expires: s.clock.ticks + 6, title: 'x' }; z.requests.push(q); return q.id; };
    window.__labels = () => [...document.querySelectorAll('#modal .options button, #modal .main273 button')].map(b => (b.childNodes[0]?.textContent || '').trim()).filter((x, i, a) => a.indexOf(x) === i);
    window.__btns = () => [...document.querySelectorAll('#modal .options button, #modal .main273 button')].filter((b, i, a) => a.findIndex(x => (x.childNodes[0]?.textContent || '').trim() === (b.childNodes[0]?.textContent || '').trim()) === i).map(b => ({ l: (b.childNodes[0]?.textContent || '').trim(), d: b.disabled, h: [...b.querySelectorAll('small')].map(x => x.textContent).join(' | ') }));
    window.__btn = l => [...document.querySelectorAll('#modal button')].find(b => (b.childNodes[0]?.textContent || '').trim() === l);
    window.__click = l => { const b = __btn(l); if (!b || b.disabled) return false; b.click(); return true; };
    window.__open = q => { __close(); q.t ??= s.clock.ticks; s.pending = [q]; resolvePending(); return { title: $('#modal h2')?.textContent || '', labels: __labels(), btns: __btns(), text: $('#modal').innerText, open: $('#modal').open }; };
    window.__nan = () => { const bad = []; const w = (o, p, d) => { if (d > 7 || o == null) return; if (typeof o === 'number') { if (!Number.isFinite(o)) bad.push(p); return; } if (typeof o !== 'object') return; for (const k of Object.keys(o)) w(o[k], p + '.' + k, d + 1); }; w(s, 's', 0); return bad.filter(x => !/\.(nan|NaN)/.test(x)); };
    window.__bad = t => /[{}\[\]<>]|undefined|null|NaN/.test(t);
    window.__logs = (n = 6) => s.log.slice(0, n).map(e => e.title);
  }, [seed, country, gender]);
  return { pg, ctx, errors };
}

(async () => {
  console.log((BASE ? 'BASE: без elder311*.js' : 'код: elder311*.js') + (process.env.INF === 'off' ? ' · INF=off' : ' · с индексом'));
  // ---------- 0. Подключение ----------
  {
    const order = [...INDEX_RAW.matchAll(/<script src="([^"?]+)/g)].map(m => m[1]);
    const w = order.indexOf('elder311-win.js'), d = order.indexOf('elder311-data.js'), c = order.indexOf('elder311.js'), k = order.indexOf('forks306.js'), b = order.indexOf('bootstrap61.js');
    check(w > order.indexOf('parents303-win.js') && w > order.indexOf('camps307-win.js') && w < order.indexOf('gate277b.js'), '0. elder311-win.js — после parents303-win.js и camps307-win.js, до gate277b.js');
    check(d > order.indexOf('finale309.js') && d > order.indexOf('parents303.js') && c === d + 1 && c < k && k < b && require('./order_check').tail(order, c, k) /* 275.75: общая проверка порядка */, '0. elder311-data.js и elder311.js — после finale309.js, перед forks306.js (между ними — только 310)', order.slice(d - 1, k + 2));
    check(/elder311\.js\?v=311/.test(INDEX_RAW) && /elder311-data\.js\?v=(311|3[5-9]\d)/.test(INDEX_RAW) && /elder311-win\.js\?v=311/.test(INDEX_RAW) && /director277-data\.js\?v=(31[1-9]|3[2-9]\d)/.test(INDEX_RAW), '0. ?v=311 у файлов сборки и director277-data.js');
    const assets = fs.readFileSync(path.join(ROOT, 'offline-assets.json'), 'utf8'), list = JSON.parse(assets);
    check(['elder311.js', 'elder311-data.js', 'elder311-win.js'].every(f => list.includes(f)) && !/\s/.test(assets) && JSON.stringify(list) === JSON.stringify([...list].sort()), '0. offline-assets.json: три файла, одна строка, по алфавиту');
    check(/life-offline-(31[1-9]|3[2-9]\d)/.test(fs.readFileSync(path.join(ROOT, 'offline-worker.js'), 'utf8')), '0. кэш life-offline-311 (или новее)');
    const files = ['elder311.js', 'elder311-data.js', 'elder311-win.js'];
    const lb = files.filter(f => fs.existsSync(path.join(ROOT, f)) && /\(\?<[!=]/.test(fs.readFileSync(path.join(ROOT, f), 'utf8')));
    check(!lb.length && files.every(f => fs.existsSync(path.join(ROOT, f))), '0. файлы есть, без lookbehind', lb);
    const src = fs.existsSync(path.join(ROOT, 'elder311.js')) ? fs.readFileSync(path.join(ROOT, 'elder311.js'), 'utf8') : '';
    check(src && !/Math\.random\(|Date\.now|[^a-z]chance\(|[^a-zA-Z]pick\(/.test(src), '0. elder311.js не зовёт случайные числа и часы (кроме подмены в calm311)');
    check(/elder311/.test(fs.readFileSync(path.join(ROOT, 'docs/CLAUDE-full.md'), 'utf8')), '0. CLAUDE.md: абзац о 311');
    check(fs.existsSync(path.join(ROOT, 'CHANGES-311.txt')), '0. CHANGES-311.txt');
    const dd = fs.readFileSync(path.join(ROOT, 'director277-data.js'), 'utf8');
    check(/el311:'answer'/.test(dd) && /end311:'answer'/.test(dd) && /old311:'ordinary'/.test(dd) && /elder311:\{tempo:true/.test(dd) && /elder311:8,end311:6/.test(dd) && /'Номер в списке','Продолжаете разговор'/.test(dd), '0. director277-data.js: классы окон, частота, мысли, записи');
    check(/'elder311-data\.js'/.test(fs.readFileSync(path.join(ROOT, 'tools/text_audit.py'), 'utf8')), '0. text_audit: elder311-data.js в LIVE_DATA');
  }

  const browser = await chromium.launch({ args: ['--disable-dev-shm-usage'] });
  try {
    const { pg, ctx, errors } = await page(browser, { country: 'nl', gender: 'm' });
    const have = await ev(pg, () => typeof month311 === 'function' && typeof openWin311 === 'function');
    check(have === !BASE, '1. модуль загружен' + (BASE ? ' (BASE: нет)' : ''));
    if (!BASE) {
      // ---------- 1. Страны и классы записей ----------
      const r1 = await ev(pg, () => {
        const out = { miss: (typeof countriesOf === "function" ? countriesOf() : Object.keys(countries)) /* 358: готовые страны */.filter(cc => !elder311Country[cc]), cls: {} };
        const want = { 'el-06': 'important', 'el-06h': 'important', 'el-07': 'ordinary', 'el-07p': 'important', 'el-08': 'important', 'el-09': 'important', 'el-11': 'ordinary', 'el-12': 'important', 'end-03': 'important', 'end-04': 'sketch', 'end-05': 'sketch', 'end-07': 'ordinary' };
        const M = { role: 'Мать', gender: 'f' }, A = { name: 'Анна', gender: 'f' };
        for (const [id, w] of Object.entries(want)) { const t = fill311(records311[id][0], { par: M, p: A }); const got = recordClass277(t, 'Родители', false, [], null); if (got !== w) out.cls[id] = [t, got, w]; }
        out.n = (typeof countriesOf === "function" ? countriesOf() : Object.keys(countries)) /* 358: готовые страны */.length;
        return out;
      });
      ck(() => r1.n === require('./lib/countries').ALL.length /* 360: и kz */ && !r1.miss.length, '1. 25 стран в таблице', r1.miss);
      ck(() => !Object.keys(r1.cls).length, '1. классы записей — по текстам (важное, обычное, зарисовка)', r1.cls);

      // ---------- 2. Просьба aging58 → окно по отношениям ----------
      const r2 = await ev(pg, () => {
        const out = {};
        const run = (name, o, fn) => { const x = __elder(o); if (fn) fn(x); const k1 = __month311(); const q = __q311[0]; out[name] = { k: k1, req: !!q?.req, need: living(x.M)?.aging58?.need, reqs: generations58().requests.filter(r => r.person === x.M).length }; };
        run('warm', { cc: 'nl', tie: 'warm' });
        run('even', { cc: 'nl', tie: 'even' });
        run('tense', { cc: 'nl', tie: 'tense' });
        run('broken', { cc: 'nl', tie: 'broken' });
        run('inOnly', { cc: 'in', tie: 'even' });
        run('inYoung', { cc: 'in', tie: 'warm', sib: 'm' }, x => { living(x.S).age = s.age + 4; });
        run('origin', { cc: 'nl', tie: 'even' }, x => { living(x.M).origins = ['марокканское']; });
        run('rule', { cc: 'nl', tie: 'warm' }, x => { living(x.M).elder27561 = { mode: 'family', since: s.clock.ticks, need: 0 }; });
        // Повтор: окно показано; через год новая просьба на той же ступени — без окна; стало хуже (8 ч/нед.) — окно снова.
        const x = __elder({ cc: 'nl', tie: 'warm', pAge: 84, health: 60 }), M = living(x.M);
        __month311(); const q0 = __q311[0]; if (q0) __open({ ...q0 }); __close();
        out.again = [];
        // 275.90: за 14 месяцев мама 84 лет не должна умереть (иначе окно «конец», а не повтор просьбы) — смертность людей на время повтора выключена.
        const MA = mortalityAnnual54; mortalityAnnual54 = () => 0;
        try { for (let i = 0; i < 14; i++) out.again.push(...__month311()); } finally { mortalityAnnual54 = MA; }
        M.bio27.health = 10; M.age = 95; updateAging58(M); M.aging58.lastRequest = -99;
        out.worse = __month311(); out.need = M.aging58.need;
        return out;
      });
      ck(() => !r2.error && r2.warm.k.join() === 'el-01' && r2.warm.req, '2. тёплые: к просьбе о помощи — «Забывает»', r2.warm);
      ck(() => r2.even.k.join() === 'el-02' && r2.tense.k.join() === 'el-02', '2. ровные и натянутые — «Раз в неделю»', [r2.even, r2.tense]);
      ck(() => r2.broken.k.length === 0 && r2.broken.reqs > 0, '2. порваны — окна нет (просьба aging58 остаётся)', r2.broken);
      ck(() => r2.inOnly.k.join() === 'el-05' && r2.inYoung.k.join() === 'el-01', '2. in: единственный ребёнок — «Старший в семье»; есть старший брат — «Забывает»', [r2.inOnly, r2.inYoung]);
      ck(() => !r2.rule.k.some(k => /^el-/.test(k)), '2. «Больше не спрашивать» (275.61) — окна о помощи нет', r2.rule);
      ck(() => r2.origin.k.join() === 'el-05', '2. nl, мама марокканского происхождения, вы единственный — «Старший в семье» (по культуре родителя)', r2.origin);
      ck(() => !r2.again.some(k => /^el-/.test(k)) && r2.worse.includes('el-01'), '2. на той же ступени потребности просьба через год — без окна; стало хуже — окно снова', [r2.again, r2.worse, r2.need]);

      // ---------- 3. Все окна ----------
      const r3 = await ev(pg, () => {
        const out = { wins: {}, bad: [], err: [], nan: [], grey: [] };
        const t = () => s.clock.ticks;
        const hosp = (M, kind, inHosp) => { M.parentHealth143 = { kind, name: kind === 'injury' ? 'Серьёзное падение' : 'Тяжёлая пневмония', status: 'active', due: t() + 3 }; if (inHosp) M.parentHealth143.careUnavailableUntil = t() + 2; };
        const setups = {
          'el-01': () => { const x = __elder({ cc: 'nl', tie: 'warm', sib: 'f' }); return { type: 'el311', kind: 'el-01', pid: x.M, req: __req(x.M) }; },
          'el-01cn': () => { const x = __elder({ cc: 'cn', tie: 'warm' }); return { type: 'el311', kind: 'el-01', pid: x.M, req: __req(x.M) }; },
          'el-02': () => { const x = __elder({ cc: 'ru', tie: 'even' }); return { type: 'el311', kind: 'el-02', pid: x.M, req: __req(x.M) }; },
          'el-02far': () => { const x = __elder({ cc: 'ru', tie: 'even', mcity: cities.ru[1] }); return { type: 'el311', kind: 'el-02', pid: x.M, req: __req(x.M) }; },
          'el-02mx': () => { const x = __elder({ cc: 'mx', tie: 'even' }); return { type: 'el311', kind: 'el-02', pid: x.M, req: __req(x.M) }; },
          'el-03': () => { const x = __elder({ cc: 'nl', tie: 'tense', sib: 'f' }); hosp(living(x.M), 'injury', false); return { type: 'el311', kind: 'el-03', pid: x.M, personId: x.S, v: 'fall', hk: 'x' }; },
          'el-03ill': () => { const x = __elder({ cc: 'nl', tie: 'tense', sib: 'm', mcity: cities.nl[1] }); hosp(living(x.M), 'illness', true); return { type: 'el311', kind: 'el-03', pid: x.M, personId: x.S, v: 'ill', hk: 'x' }; },
          'el-04': () => { const x = __elder({ cc: 'de', tie: 'broken' }); hosp(living(x.M), 'illness', true); return { type: 'el311', kind: 'el-04', pid: x.M, hk: 'x' }; },
          'el-05': () => { const x = __elder({ cc: 'eg', tie: 'even', sib: 'm' }); living(x.S).age = s.age - 5; return { type: 'el311', kind: 'el-05', pid: x.M, req: __req(x.M) }; },
          'el-05only': () => { const x = __elder({ cc: 'in', tie: 'warm', gender: 'f' }); return { type: 'el311', kind: 'el-05', pid: x.M, req: __req(x.M) }; },
          'end-01': () => { const x = __elder({ cc: 'nl', tie: 'warm', pAge: 90, health: 25 }); return { type: 'end311', kind: 'end-01', pid: x.M }; },
          'end-01far': () => { const x = __elder({ cc: 'nl', tie: 'warm', pAge: 90, health: 25, mcity: cities.nl[1] }); return { type: 'end311', kind: 'end-01', pid: x.M }; },
          'end-02': () => { const x = __elder({ cc: 'ru', tie: 'tense', pAge: 90, health: 25, gender: 'f' }); return { type: 'end311', kind: 'end-02', pid: x.M }; },
          'el-10': () => { __elder({ cc: 'nl', age: 82 }); s.people = s.people.filter(p => p.role !== 'Мать'); s.health = 50; const k = __kid(60, 50, 'f', cities.nl[1]); return { type: 'old311', kind: 'el-10', personId: k.id }; }
        };
        for (const [name, mk] of Object.entries(setups)) {
          const q = mk(); const w = __open({ ...q });
          out.wins[name] = { title: w.title, labels: w.labels, btns: w.btns, text: (w.text || '').slice(0, 420), open: w.open };
          if (!w.open || __bad(w.title + ' ' + w.text)) out.bad.push(name);
          for (const b of w.btns) if (b.d && !b.h) out.grey.push(name + ': ' + b.l);
          // Каждая доступная кнопка — в свежем окне.
          for (const b of w.btns.filter(b => !b.d)) {
            __close(); const q2 = mk(); __open({ ...q2 });
            try { __click(b.l); } catch (e) { out.err.push(name + ' / ' + b.l + ': ' + e.message); }
            if (window.__err311) { out.err.push(name + ' / ' + b.l + ': ' + window.__err311.slice(0, 200)); window.__err311 = null; }
            const n = __nan(); if (n.length) out.nan.push(name + ' / ' + b.l + ': ' + n.slice(0, 3).join(','));
            __close();
          }
        }
        return out;
      });
      const W = r3.wins || {};
      ck(() => !r3.error && Object.keys(W).length === 14 && !r3.bad.length, '3. все 14 вариантов окон открываются, без разметки и undefined в тексте', r3.error || r3.bad);
      ck(() => !r3.grey.length, '3. серые кнопки — с причиной', r3.grey);
      ck(() => !r3.err.length && !r3.nan.length, '3. каждая доступная кнопка — без ошибок и NaN', [r3.err, r3.nan]);
      ck(() => W['el-01'].labels.join('|') === 'Взять к себе|Нанять помощницу|Найти место|Приезжать по выходным|Договориться с братьями и сёстрами' && /Мама в третий раз/.test(W['el-01'].text), '3. «Забывает»: пять кнопок по тексту, роль с заглавной', W['el-01']);
      ck(() => W['el-01cn'].btns.find(b => b.l === 'Найти место')?.d && /Здесь так не принято/.test(W['el-01cn'].btns.find(b => b.l === 'Найти место').h) && W['el-01cn'].btns.find(b => b.l === 'Договориться с братьями и сёстрами')?.h === 'Никого нет', '3. cn: «Найти место» — серая «Здесь так не принято»; без братьев и сестёр — «Никого нет»', W['el-01cn'].btns);
      ck(() => W['el-02mx'].labels[0] === 'Взять к себе' && W['el-02'].labels[0] === 'Поехать на выходные', '3. mx: в «Раз в неделю» «Взять к себе» — первой; ru — нет', [W['el-02mx'].labels, W['el-02'].labels]);
      ck(() => /поездка в гости/.test(W['el-02far'].btns[0]?.h || '') && /поездка в гости/.test(W['el-03ill'].btns[0]?.h || ''), '3. мама в другом городе: «Поехать на выходные» — поездка в гости', W['el-02far'].btns);
      ck(() => /Звонит сестра: «Мама упала/.test(W['el-03'].text) && /Звонит брат: «Мама в больнице/.test(W['el-03ill'].text) && /в его голосе/.test(W['el-03ill'].text), '3. «Не говорить»: сестра / брат, падение / больница — род по каждому', [W['el-03'].text, W['el-03ill'].text]);
      ck(() => /Вы не говорили с мамой годы/.test(W['el-04'].text), '3. «В коридоре больницы» — роль в творительном', W['el-04'].text);
      ck(() => /Старший в семье/.test(W['el-05'].title) && /вы старший/.test(W['el-05'].text) && /Старшая в семье/.test(W['el-05only'].title) && /Других детей у мамы нет/.test(W['el-05only'].text) && W['el-05only'].btns.find(b => /по очереди/.test(b.l))?.h === 'Никого нет', '3. «Старший в семье»: старший / единственная дочь, «по очереди» — серая без родни', [W['el-05'], W['el-05only']]);
      ck(() => /Ты хорошо вырос/.test(W['end-01'].title) && /Прости/.test(W['end-02'].title) && /Ты хорошо/.test(W['end-01'].text), '3. «Последний разговор»: «Ты хорошо вырос», «Прости»', [W['end-01'].title, W['end-02'].title]);
      ck(() => W['end-01far'].btns.find(b => b.l === 'Держать за руку')?.h === 'Мама живёт в другом городе' && W['end-01far'].btns.find(b => b.l === 'Сказать, что любите')?.h === 'по телефону' && W['end-01far'].labels.includes('Приехать') && !W['end-01'].labels.includes('Приехать'), '3. «Ты хорошо вырос» далеко: «Держать за руку» и «Молчать рядом» — серые, «Сказать, что любите» — по телефону, «Приехать»', W['end-01far'].btns);
      ck(() => /на экране — «[^»]+»/.test(W['el-10'].text) && W['el-10'].labels.length === 3, '3. «Просьба» (ваша старость): имя ребёнка — в кавычках, именительный', W['el-10']);
      if (DUMP) for (const [k, v] of Object.entries(W)) console.log('\n== ' + k + ' · ' + v.title + '\n' + v.text + '\n' + v.btns.map(b => (b.d ? '[серая] ' : '') + b.l + (b.h ? ' — ' + b.h : '')).join('\n'));

      // ---------- 3б. Решения — прежние функции aging58 ----------
      const r3b = await ev(pg, () => {
        const out = {};
        let x = __elder({ cc: 'nl', tie: 'warm' }); let M = living(x.M);
        __open({ type: 'el311', kind: 'el-01', pid: x.M, req: __req(x.M) }); const fee = localAmount16(elderCareFee58(M), M.country);
        __click('Нанять помощницу'); out.helper = { mode: M.aging58.care?.mode, fee: M.aging58.care && localAmount16(M.aging58.care.fee, M.aging58.care.country), want: fee, log: __logs(3) };
        x = __elder({ cc: 'de', tie: 'warm' }); M = living(x.M);
        __open({ type: 'el311', kind: 'el-01', pid: x.M, req: __req(x.M) }); __click('Найти место'); out.place = { mode: M.aging58.care?.mode, place: !!M.elder311?.place, log: __logs(3) };
        x = __elder({ cc: 'nl', tie: 'warm' }); M = living(x.M);
        __open({ type: 'el311', kind: 'el-01', pid: x.M, req: __req(x.M) }); __click('Взять к себе'); __close();
        out.take = { occ: s.housing.occupant === M.id, mode: M.aging58.care?.mode, hours: elderSelfHours58(), log: __logs(4) };
        x = __elder({ cc: 'nl', tie: 'warm', home: 'parents' }); M = living(x.M);
        const wh = __open({ type: 'el311', kind: 'el-01', pid: x.M, req: __req(x.M) }); __click('Взять уход на себя'); __close();
        out.athome = { mode: M.aging58.care?.mode, log: __logs(3), labels: wh.labels };
        x = __elder({ cc: 'nl', tie: 'warm', sib: 'f' }); M = living(x.M);
        __open({ type: 'el311', kind: 'el-01', pid: x.M, req: __req(x.M) }); __click('Договориться с братьями и сёстрами'); __close();
        out.sibs = { mode: M.aging58.care?.mode, helper: M.aging58.care?.helper === x.S, log: __logs(3), notes: (M.aging58.history || []).slice(-1).map(h => h.text) };
        x = __elder({ cc: 'nl', tie: 'tense', sib: 'f' }); M = living(x.M); M.parentHealth143 = { kind: 'injury', name: 'Серьёзное падение', status: 'active', due: s.clock.ticks + 3 };
        const c0 = s.cash, p0 = M.privateCash;
        __open({ type: 'el311', kind: 'el-03', pid: x.M, personId: x.S, v: 'fall', hk: 'x' }); __click('Перевести деньги и позвонить');
        out.money = { paid: c0 - s.cash, got: (M.privateCash - p0) * fxRate86(M.country), log: __logs(3), ledger: (s.family17?.ledger || []).some(e => /^expense23:money311:/.test(e.key || '')) };
        // Часы недели: «Приезжать по выходным» при занятой неделе — окно «Неделя не сходится».
        x = __elder({ cc: 'nl', tie: 'warm', job: true }); M = living(x.M); window.__gM = M;
        for (let i = 0; i < 6; i++) { const L = week276(), fr = L.free + rest276(L); s.workHours = s.job.hours28 = Math.max(1, s.workHours + fr - 1); }
        __open({ type: 'el311', kind: 'el-01', pid: x.M, req: __req(x.M) }); __click('Приезжать по выходным');
        out.gate0 = { mode: M.aging58.care?.mode || null, wait: (s.elder311.wait || []).length };
        return out;
      });
      await new Promise(r => setTimeout(r, 150));
      const g2 = await ev(pg, () => { const title = $('#modal').open ? $('#modal h2')?.textContent : ''; const ok = __click('Взять всё равно') || __click('Взять'); const M = window.__gM; return { title, ok, mode: M.aging58.care?.mode, wait: (s.elder311.wait || []).length, log: __logs(4) }; });
      r3b.gate = { ...r3b.gate0, ...g2 };
      ck(() => !r3b.error && r3b.helper.mode === 'servicePlayer' && Math.abs(r3b.helper.fee - r3b.helper.want) < .01 && r3b.helper.log.includes('Помощница'), '3б. «Нанять помощницу» — помощник за ваш счёт aging58 (та же цена), запись «Помощница»', r3b.helper);
      ck(() => r3b.place.mode === 'servicePlayer' && r3b.place.place && r3b.place.log.includes('Новое место'), '3б. «Найти место» (de) — тот же помощник, пометка «место с уходом», запись «Новое место»', r3b.place);
      ck(() => r3b.take.occ && r3b.take.mode === 'self' && r3b.take.hours > 0 && r3b.take.log.includes('Мама у вас'), '3б. «Взять к себе» — мама живёт у вас (familyInviteHere270), уход «сам» в неделе 276, запись «Мама у вас»', r3b.take);
      ck(() => r3b.athome.mode === 'self' && r3b.athome.log.includes('Вы рядом') && !r3b.athome.labels.includes('Взять к себе') && !r3b.athome.labels.includes('Приезжать по выходным') && r3b.athome.labels.find(l => l === 'Найти место'), '3б. живёте у мамы: вместо «Взять к себе» и «по выходным» — «Взять уход на себя» (уход «сам», запись «Вы рядом»)', r3b.athome);
      ck(() => r3b.sibs.mode === 'relative' && r3b.sibs.helper && r3b.sibs.log.includes('Решили вместе') || !r3b.sibs.mode && /не согласован/.test(r3b.sibs.notes.join()), '3б. «Договориться с братьями и сёстрами» — договорённость с сестрой (aging58 relative) и «Решили вместе», или «План помощи пока не согласован»', r3b.sibs);
      ck(() => r3b.money.paid > 0 && Math.abs(r3b.money.paid - r3b.money.got) < 1 && r3b.money.ledger && r3b.money.log.includes('Перевели деньги'), '3б. «Перевести деньги» — расход payExpense23, маме та же сумма, запись «Перевели деньги»', r3b.money);
      ck(() => !r3b.gate0.mode && /Неделя не сходится/.test(r3b.gate.title || '') && r3b.gate.ok && r3b.gate.mode === 'self' && r3b.gate.wait === 0, '3б. уход при занятой неделе — через «Неделя не сходится» (gate276), запись — когда договорённость пойдёт', [r3b.gate0, r3b.gate]);

      // ---------- 4. Больница, последний разговор, смерть, горе, нотариус ----------
      const r4 = await ev(pg, () => {
        const out = {};
        // Больница: натянутые с сестрой — «Не говорить»; порваны в вашем городе — «В коридоре больницы».
        let x = __elder({ cc: 'nl', tie: 'tense', sib: 'f', pAge: 70, health: 80 }); let M = living(x.M);
        __month311(); M.parentHealth143 = { kind: 'injury', name: 'Серьёзное падение', status: 'active', due: s.clock.ticks + 4 }; __tie(M, 'tense');
        out.fall = __month311(); out.fall2 = (__open(__q311[0] || {}), __month311());
        x = __elder({ cc: 'nl', tie: 'broken', pAge: 70, health: 80 }); M = living(x.M); __month311();
        M.parentHealth143 = { kind: 'illness', name: 'Инсульт', status: 'active', due: s.clock.ticks + 4, careUnavailableUntil: s.clock.ticks + 3 }; __tie(M, 'broken');
        out.hosp = __month311();
        // Затяжная болезнь (срок сдвигается, events54): одно окно на болезнь; болезнь без больницы — окна нет.
        x = __elder({ cc: 'nl', tie: 'tense', sib: 'f', pAge: 70, health: 80 }); M = living(x.M); __month311();
        M.parentHealth143 = { kind: 'illness', name: 'Тяжёлая пневмония', status: 'active', due: s.clock.ticks + 2, careUnavailableUntil: s.clock.ticks + 2 };
        out.chronic = [];
        for (let i = 0; i < 10; i++) { __tie(M, 'tense'); out.chronic.push(...__month311().map(k => { const q = __q311.find(q => q.kind === k); if (q) { __open({ ...q }); __close(); } return k; })); M.parentHealth143.due = s.clock.ticks + 2; }
        x = __elder({ cc: 'nl', tie: 'tense', sib: 'f', pAge: 70, health: 80 }); M = living(x.M); __month311();
        M.parentHealth143 = { kind: 'illness', name: 'Деменция', status: 'active', due: s.clock.ticks + 9 }; __tie(M, 'tense');
        out.dementia = __month311();
        // Живёте у родителей (хозяйка — мама), папа стареет: «Взять уход на себя», а не «Взять к себе»; in — не «Старший».
        for (const cc of ['nl', 'in']) {
          x = __elder({ cc, age: 40, pAge: 80, health: 40, dad: true, tie: 'warm', home: 'parents', gender: 'f' });
          M = living(x.M); const F = living(x.F); M.age = 62; M.bio27.health = 95; updateAging58(M); __tie(F, 'warm'); updateAging58(F);
          __req(F.id); const k = __month311(); const q = __q311.find(q => q.pid === F.id);
          const w = q ? __open({ ...q }) : null;
          out['both_' + cc] = { k, labels: w?.labels, th13: thoughtCands311().some(c => /th-13/.test(c.key)) };
          __close();
        }
        // «Взять к себе» маму из другого города: окно переезда; приехала, но живёт не у вас — без «Мама у вас».
        x = __elder({ cc: 'nl', tie: 'warm', mcity: cities.nl[1] }); M = living(x.M);
        __open({ type: 'el311', kind: 'el-01', pid: x.M, req: __req(x.M) }); __click('Взять к себе');
        out.farTake = { title: $('#modal').open ? $('#modal h2')?.textContent : '', mem: M.memories.slice(-1)[0] || '' }; __close();
        M.city18 = residenceCity(); __month311(); out.farTake.log = __logs(6); out.farTake.plan = s.elder311.take[x.M] ?? null;
        // Последний разговор: слабая мама, тёплые — «Ты хорошо вырос», натянутые — «Прости»; порваны — нет.
        for (const tie of ['warm', 'tense', 'broken']) { x = __elder({ cc: 'nl', tie, pAge: 91, health: 25 }); M = living(x.M); M.aging58.lastRequest = s.clock.ticks + 99; out['last_' + tie] = __month311(); out['dbg_' + tie] = { tie: tie311(M), frail: frail311(M) }; }
        // Смерть: порваны и без разговора — «Вы не успели», через месяц «Продолжаете разговор».
        x = __elder({ cc: 'nl', tie: 'broken', pAge: 80, health: 80 }); M = living(x.M); __month311();
        M.alive = false; M.died54 = { tick: s.clock.ticks, year: s.year, age: M.age }; __tie(M, 'broken');
        __month311(); out.brokenLog = s.log.slice(0, 8).map(e => e.title);
        /* 275.75: зарисовка — одна в месяц; другие источники (273.9 «Между делами», «Старый снимок») могли занять место — на эти два месяца их нет */
        { const L0 = log; log = function (title, text, tag, major, ...r) { try { if (!/Продолжаете разговор/.test(String(title)) && recordClass277(title, tag, major, [], r[0] && typeof r[0] === 'object' ? r[0] : null) === 'sketch') return; } catch (e) {} return L0.call(this, title, text, tag, major, ...r); };
          const free = () => { try { const d = director277(); d.sk = []; const y = year277(); y.sk = 0; } catch (e) {} }; /* и лимит «две за три месяца» не занят зарисовками месяца смерти */
          try { free(); __month311(); free(); __month311(); } finally { log = L0; } }
        out.brokenLog2 = s.log.slice(0, 10).map(e => e.title);
        out.brokenDead = s.elder311.dead[x.M];
        // Тёплые: «Ты хорошо вырос» → «Сказать, что любите»; смерть — «Номер в списке» через 1–3 мес.; мысль «Хочется позвонить».
        x = __elder({ cc: 'nl', tie: 'warm', pAge: 91, health: 25, sib: 'f' }); M = living(x.M); M.aging58.lastRequest = s.clock.ticks + 99;
        __open({ type: 'end311', kind: 'end-01', pid: x.M }); __click('Сказать, что любите'); __close();
        out.talk = s.elder311.talk[x.M]; out.mem = M.memories.at(-1);
        __month311(); s.log.unshift({ title: '—311—', text: '', tag: 'test' }); const mark = s.log[0];
        addNPCProperty58(M, { id: 'h311', country: 'nl', city: M.city18, area: 'suburb', kind: 'flat', price: c().cost * 3, rented: false }, { [M.id]: 1 });
        M.alive = false; M.died54 = { tick: s.clock.ticks, year: s.year, age: M.age };
        const seen = [];
        for (let i = 0; i < 6; i++) { seen.push(...__month311()); }
        out.warmLog = s.log.slice(0, s.log.indexOf(mark)).map(e => e.title);
        out.notary = seen.includes('end-06');
        // Нотариус: окно, «Принять как есть» — доля и запись «Дом».
        const E = estates58().cases.find(q => q.person === x.M);
        out.estate = E && { status: E.status, heirs: E.heirs.map(h => h.person === 'player' ? 'player' : h.person === x.S ? 'sib' : 'other') };
        if (E && E.status === 'ready') {
          const w = __open({ type: 'end311', kind: 'end-06', estate: E.id, pid: x.M });
          out.nw = { title: w.title, text: w.text.slice(0, 200), btns: w.btns };
          __click('Принять как есть'); out.accepted = s.log.slice(0, 4).map(e => e.title);
        }
        out.thoughts = (typeof thoughtCands311 === 'function' ? thoughtCands311() : []).map(c => c.key);
        return out;
      });
      ck(() => !r4.error && r4.fall.join() === 'el-03' && !r4.fall2.some(k => /^el-0[34]$/.test(k)) /* 275.78: травма родителя даёт потребность в уходе — следом может прийти окно просьбы о помощи (el-02), но не второе «Не говорить» */, '4. падение (натянутые, есть сестра) — «Не говорить» один раз за эпизод', r4);
      ck(() => r4.hosp.join() === 'el-04', '4. больница, порваны — «В коридоре больницы»', r4.hosp);
      ck(() => r4.chronic.filter(k => k === 'el-03').length === 1 && !r4.dementia.some(k => /^el-0[34]$/.test(k)) /* 275.78: деменция — потребность в уходе (окно просьбы el-01/el-02), окна больницы нет */, '4. затяжная болезнь — одно «Не говорить»; болезнь без больницы — окна нет', [r4.chronic, r4.dementia]);
      ck(() => r4.both_nl?.labels?.[0] === 'Взять уход на себя' && !r4.both_nl.labels.includes('Взять к себе') && !r4.both_nl.th13 && r4.both_in?.k?.length && !r4.both_in.k.includes('el-05'), '4. живёте с обоими родителями: «Взять уход на себя», без «Взять к себе», без «Хочется, чтобы был рядом»; in — не «Старший в семье»', [r4.both_nl, r4.both_in]);
      ck(() => /Переезд/.test(r4.farTake?.title || '') && !/забрали/.test(r4.farTake.mem) && !r4.farTake.log.includes('Мама у вас') && r4.farTake.plan == null, '4. «Взять к себе» из другого города: окно переезда; мама в вашем городе, но не у вас — без памяти и записи «Мама у вас»', r4.farTake);
      ck(() => r4.last_warm.join() === 'end-01' && r4.last_tense.join() === 'end-02' && r4.last_broken.join() === '', '4. слабая мама — последний разговор: тёплые «Ты хорошо вырос», натянутые «Прости», порваны — нет', [r4.last_warm, r4.last_tense, r4.last_broken, r4.dbg_warm, r4.dbg_tense]);
      ck(() => r4.brokenLog.includes('Вы не успели') && r4.brokenLog2.includes('Продолжаете разговор') && r4.brokenDead?.guilt, '4. смерть при порванных: «Вы не успели», через месяц — «Продолжаете разговор», вина (мысль)', [r4.brokenLog, r4.brokenLog2, r4.brokenDead]);
      ck(() => r4.talk?.choice === 'love' && /любите/.test(r4.mem || '') && r4.warmLog.includes('Номер в списке') && !r4.warmLog.includes('Вы не успели'), '4. тёплые: «Сказать, что любите» — в память мамы; после смерти — «Номер в списке»', [r4.talk, r4.mem, r4.warmLog]);
      ck(() => r4.notary && r4.nw && /Нотариус/.test(r4.nw.title) && !/ещё одно имя/.test(r4.nw.text) && r4.accepted.includes('Наследство принято') && r4.accepted.includes('Дом'), '4. нотариус: окно к готовому наследству, «Принять как есть» — доля (estates58) и запись «Дом»', [r4.notary, r4.estate, r4.nw, r4.accepted]);
      ck(() => r4.thoughts.some(k => /^end311:th-18/.test(k)), '4. после смерти (тёплые) — мысль «Хочется позвонить маме и рассказать»', r4.thoughts);

      // ---------- 5. Старость героя ----------
      const r5 = await ev(pg, () => {
        const out = {};
        __elder({ cc: 'nl', age: 83 }); s.people = s.people.filter(p => p.role !== 'Мать'); s.health = 50;
        const k = __kid(70, 52, 'f', cities.nl[1]);
        elder311Cfg.old.chance = 9; const got = []; for (let i = 0; i < 3; i++) got.push(...__month311()); out.win = got;
        __open({ type: 'old311', kind: 'el-10', personId: k.id }); __click('Попросить приехать'); out.log = __logs(3);
        const k2 = __kid(20, 55, 'm', cities.nl[2]); k2.inner.strain = 60;
        elder311Cfg.old.quietChance = 9; __month311(); out.quiet = __logs(5);
        // Взрослая дочь живёт с вами (жилец) — «Просьбы» нет.
        s.elder311.old = { last: -999, cnt: 0 }; s.people = s.people.filter(p => p !== k2); k.city18 = residenceCity(); out.inv = familyInviteHere270(k.id);
        const got2 = []; for (let i = 0; i < 3; i++) got2.push(...__month311()); out.win2 = got2;
        return out;
      });
      ck(() => !r5.error && r5.win.filter(x => x === 'el-10').length === 1 && r5.log.some(t => /приехала$/.test(t)), '5. ваша старость: «Просьба» (раз в 3 года), «Попросить приехать» — «Имя приехала»', r5);
      ck(() => r5.quiet.includes('Не звонит'), '5. натянутые с взрослым сыном в другом городе — запись «Не звонит»', r5.quiet);
      ck(() => r5.inv && !r5.win2.includes('el-10'), '5. взрослая дочь живёт с вами — «Просьбы» нет', [r5.inv, r5.win2]);

      // ---------- 6. Мысли 277.1 ----------
      const r6 = await ev(pg, () => {
        const out = {};
        const cand = () => thoughtCands311().map(c => { const cur = { ...c.make(), src: c.src, key: c.key }; return { sub: cur.sub, text: cur.text, acts: acts311(cur).map(a => a.label), still: still311(cur) }; });
        let x = __elder({ cc: 'nl', tie: 'warm', pAge: 80, health: 60 }); out.warm = cand();
        x = __elder({ cc: 'nl', tie: 'warm', mcity: cities.nl[1] }); out.far = cand();
        x = __elder({ cc: 'nl', tie: 'even', sib: 'f' }); out.even = cand();
        x = __elder({ cc: 'nl', tie: 'tense', gender: 'f' }); __person('Партнер', 70, 47, 'm'); out.tense = cand();
        x = __elder({ cc: 'nl', tie: 'broken' }); out.broken = cand();
        // Через кандидатов 277.1: мысль приходит через candidateList2771 (с рабочей кнопкой).
        x = __elder({ cc: 'nl', tie: 'warm' }); out.list = candidateList2771().filter(c => /311$/.test(c.src)).map(c => c.key);
        return out;
      });
      const sub = (arr, id) => (arr || []).find(c => c.sub === id);
      ck(() => !r6.error && sub(r6.warm, 'th-13')?.acts[0] === 'Позвонить маме' && /Хочется, чтобы мама была рядом/.test(sub(r6.warm, 'th-13').text), '6. тёплые — «Хочется, чтобы мама была рядом» → «Позвонить маме»', r6.warm);
      ck(() => sub(r6.far, 'th-17')?.acts[0] === 'Поехать', '6. мама в другом городе — «Приеду на выходные» → «Поехать»', r6.far);
      ck(() => sub(r6.even, 'th-14')?.acts[0] === 'Договориться с братьями и сёстрами', '6. ровные, есть сестра — «Надо. Но не знаю, хватит ли сил»', r6.even);
      ck(() => /Я должна/.test(sub(r6.tense, 'th-15')?.text || '') && sub(r6.tense, 'th-15').acts[0] === 'Поговорить об этом', '6. натянутые — «Я должна. Но не хочу…» → «Поговорить об этом» (с партнёром)', r6.tense);
      ck(() => sub(r6.broken, 'th-16')?.acts[0] === 'Поговорить с психологом' && sub(r6.broken, 'th-16').still, '6. порваны — «Почему я чувствую вину…» → «Поговорить с психологом»', r6.broken);
      ck(() => r6.list.some(k => /^elder311:th-13/.test(k)), '6. мысли идут через candidateList2771', r6.list);
    }

    // ---------- 7. Прогноз = факт после «Нанять помощницу» ----------
    if (!BASE) for (const cc of ['nl', 'ru']) {
      const { pg: p7, ctx: c7, errors: e7 } = await page(browser, { country: cc, gender: 'f', seed: 7311 });
      const r7 = await ev(p7, cc => {
        Math.random = __calm(seeded269(71));
        if (typeof thought277 !== 'undefined') thought277.auto.base = 0;
        const x = __elder({ cc, age: 50, tie: 'warm', job: true, cash: c().cost * 3 });
        __open({ type: 'el311', kind: 'el-01', pid: x.M, req: __req(x.M) }); __click('Нанять помощницу'); __close();
        __month();
        const b = monthlyBudget(), F = forecast27514(8).map(f => f.cash), got = [];
        let fact = null;
        for (let i = 0; i < 8; i++) { const c0 = s.cash; __month(); got.push(s.cash); if (i === 0) fact = s.cash - c0; }
        return { free: b.free, fact, F, got, mode: living(x.M)?.aging58?.care?.mode, alive: living(x.M)?.alive };
      }, cc);
      ck(() => r7.mode === 'servicePlayer', '7 ' + cc + '. помощник за ваш счёт действует', r7);
      ck(() => Math.abs(r7.free - r7.fact) < 1.5, '7 ' + cc + '. monthlyBudget = факт месяца', [r7.free, r7.fact]);
      ck(() => r7.F.every((f, i) => Math.abs(f - r7.got[i]) < 2), '7 ' + cc + '. прогноз на 8 месяцев = факт', { F: (r7.F || []).map(Math.round), got: (r7.got || []).map(Math.round) });
      check(!e7.length, '7 ' + cc + '. без ошибок страницы', e7.slice(0, 3));
      await c7.close();
    }

    // ---------- 8. Старое сохранение; продолжение 274 ----------
    if (!BASE) {
      const { pg: p8, ctx: c8, errors: e8 } = await page(browser, { country: 'nl', gender: 'm', seed: 8311 });
      const r8 = await ev(p8, () => {
        const out = {};
        const x = __elder({ cc: 'nl', tie: 'warm', dad: true });
        const F = living(x.F); F.alive = false; F.died54 = { tick: s.clock.ticks, year: s.year, age: F.age };
        __req(x.M); delete s.elder311;
        out.first = __month311(); out.firstLog = __logs(4);
        out.dead = s.elder311?.dead?.[x.F]?.old === true;
        out.next = __month311();
        // Продолжение 274 за взрослого ребёнка.
        const k = __kid(70, 24, 'm');
        __month311();
        s.dead = true; s.ending = 'Жизнь закончилась.'; log('Последняя запись', s.ending, 'Конец', true);
        try { estateObserve58(); } catch (e) {}
        save(); if (typeof flushSave264 === 'function') flushSave264();
        continueCache274 = null;
        out.ok = continueAs274(k.id);
        out.fresh = !s.elder311;
        const seen = []; for (let i = 0; i < 4; i++) seen.push(...__month311());
        out.seen = seen; out.st = !!s.elder311; out.err = window.__err311 || null; out.nan = __nan();
        return out;
      });
      ck(() => !r8.error && r8.first.length === 0 && r8.dead && !r8.firstLog.includes('Вы не успели'), '8. старое сохранение: первый месяц — только снимок (без окна к давней просьбе и без горя по давно умершему)', r8);
      ck(() => r8.ok && r8.fresh && r8.st && !r8.err && !r8.nan.length && !r8.seen.includes('end-06'), '8. продолжение 274: состояние 311 заново, без сцен о смерти прежнего героя, без ошибок и NaN', r8);
      check(!e8.length, '8. без ошибок страницы', e8.slice(0, 3));
      await c8.close();
    }

    // ---------- 9. Случайные числа и отрисовка ----------
    if (!BASE) {
      const { pg: p9, ctx: c9, errors: e9 } = await page(browser, { country: 'nl', gender: 'm', seed: 9311 });
      const r9 = await ev(p9, () => {
        const x = __elder({ cc: 'nl', tie: 'warm', sib: 'f', pAge: 90, health: 25 });
        const R = Math.random, keepRender = render; let n = 0; const where = {}, stacks = [];
        let part = 'month';
        Math.random = () => { n++; where[part] = (where[part] || 0) + 1; if (stacks.length < 3) stacks.push(part + ': ' + String(new Error().stack).split('\n').slice(2, 6).join(' < ')); return R(); };
        render = function () {};
        const out = {};
        try {
          const M = living(x.M);
          for (let i = 0; i < 6; i++) { s.elder311.mt = null; s.clock.ticks++; month311(); s.pending = []; }
          part = 'open'; __open({ type: 'el311', kind: 'el-01', pid: x.M, req: __req(x.M) });
          part = 'click'; __click('Договориться с братьями и сёстрами');
          part = 'open'; __open({ type: 'end311', kind: 'end-01', pid: x.M });
          part = 'click'; __click('Держать за руку');
          part = 'items'; thoughtCands311();
          part = 'death'; M.alive = false; M.died54 = { tick: s.clock.ticks, year: s.year, age: M.age }; s.elder311.mt = null; month311(); s.pending = [];
        } finally { Math.random = R; render = keepRender; }
        out.n = n; out.where = where; out.stacks = stacks;
        __close(); render(); render(); const a = JSON.stringify(s); render(); thoughtCands311(); render(); const b = JSON.stringify(s);
        out.same = a === b;
        if (!out.same) { for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) { out.diff = a.slice(Math.max(0, i - 120), i + 60) + ' ||| ' + b.slice(Math.max(0, i - 120), i + 60); break; } }
        return out;
      });
      ck(() => r9.n === 0, '9. месяц, окна, клики, смерть и мысли не тратят случайные числа игры', r9);
      ck(() => r9.same, '9. отрисовка не пишет в s', r9.diff);
      check(!e9.length, '9. без ошибок страницы', e9.slice(0, 3));
      await c9.close();
    }

    // ---------- 10. Телефон 360×740 ----------
    if (!BASE) {
      const { pg: p10, ctx: c10, errors: e10 } = await page(browser, { country: 'nl', gender: 'm', viewport: { width: 360, height: 740 } });
      const r10 = await ev(p10, () => {
        const x = __elder({ cc: 'nl', tie: 'warm', sib: 'f' });
        __open({ type: 'el311', kind: 'el-01', pid: x.M, req: __req(x.M) });
        const d = $('#modal'), btns = [...d.querySelectorAll('button')].filter(b => /Взять к себе|Нанять|Найти место|Приезжать|Договориться/.test(b.textContent));
        return { n: btns.length, scroll: document.documentElement.scrollWidth <= 360 && d.scrollWidth <= 360, right: btns.every(b => b.getBoundingClientRect().right <= 360) };
      });
      ck(() => r10.n === 5 && r10.scroll && r10.right, '10. телефон 360×740: «Забывает» — пять кнопок, без горизонтальной прокрутки', r10);
      check(!e10.length, '10. без ошибок страницы', e10.slice(0, 3));
      await c10.close();
    }

    // ---------- 11. Прогон жизней 45–75 лет ----------
    if (!BASE && LIVES > 0) {
      const lives = [['nl', 'm'], ['ru', 'f'], ['in', 'm'], ['us', 'f'], ['eg', 'm'], ['de', 'f']].slice(0, Math.max(1, LIVES));
      const stats = {};
      for (const [cc, gender] of lives) {
        const { pg: p, ctx: cx, errors: er } = await page(browser, { country: cc, gender, seed: 3110 + cc.charCodeAt(0) + (gender === 'f' ? 7 : 0) });
        const r = await ev(p, ([cc, gender]) => {
          Math.random = __calm(seeded269(cc.charCodeAt(1) * 37));
          window.__keep303 = true; const x = __elder({ cc, age: 45, gender, pAge: 72, health: 75, dad: true, tie: ['warm', 'even', 'tense'][Math.floor(h2752('tie|' + cc) * 3)], sib: h2752('sib|' + cc) < .5 ? 'f' : null, job: true, cash: c().cost * 2 });
          const shown = {}, keep = openWin311; let opened = 0;
          openWin311 = function (q) { const was = q.shown311 != null, r = keep(q); if (!was && q.shown311 != null) { shown[q.kind] = (shown[q.kind] || 0) + 1; opened++; } return r; };
          const pickBtn = () => { const bs = [...document.querySelectorAll('#modal .options button, #modal .main273 button')].filter(b => !b.disabled); if (bs.length) bs[Math.floor(h2752('311test|' + s.clock.ticks + '|' + bs.length) * bs.length)].click(); };
          for (let i = 0; i < 30 * 12 && !s.dead; i++) {
            __close(); s.clock.running = false; s.illness = null; __room(); advanceMonth();
            for (let j = 0; j < 6 && s.pending.length; j++) {
              const q = s.pending[0];
              if (/311$/.test(q.type || '')) { resolvePending(); if ($('#modal').open) { pickBtn(); for (let z = 0; z < 3 && $('#modal').open; z++) closeModal(); } }
              else s.pending.shift();
            }
            __close(); __year();
          }
          openWin311 = keep;
          const recs = s.log.filter(e => e.tag === 'Родители').map(e => e.title);
          return { shown, opened, recs: recs.slice(0, 40), age: s.age, dead: s.dead, parents: s.people.filter(p => ['Мать', 'Отец'].includes(p.role)).map(p => (p.alive ? 'жив ' : 'умер ') + p.age), err: window.__err311 || null, nan: __nan().slice(0, 5) };
        }, [cc, gender]);
        stats[cc + gender] = r;
        ck(() => !r.error && !r.err && !r.nan.length, '11 ' + cc + gender + '. 30 лет жизни (45–75): без ошибок и NaN', r.error || r.err || r.nan);
        check(!er.length, '11 ' + cc + gender + '. без ошибок страницы', er.slice(0, 3));
        note('11 ' + cc + gender + ': окон ' + r.opened + ' ' + JSON.stringify(r.shown) + ' · родители ' + JSON.stringify(r.parents) + ' · записи ' + JSON.stringify((r.recs || []).filter(t => /у вас|Помощница|Новое место|не смогли|Решили|не успели|Номер|Продолжаете|Дом|рядом|приехал/.test(t))));
        await cx.close();
      }
      const total = Object.values(stats).reduce((n, r) => n + (r.opened || 0), 0);
      check(total > 0, '11. окна 311 в прогоне приходят', total);
    }
    check(!errors.length, 'без ошибок страницы (основная)', errors.slice(0, 3));
    await ctx.close();
  } finally { await browser.close(); }
  console.log(`\n${pass} ok, ${fail} fail`);
  process.exit(fail ? 1 : 0);
})();
