// Проверки сборки 338 «Забота о пожилых II» (elder338-data.js, elder338.js, elder338-win.js). Без сервера:
//   node tools/verify338_elder.js      BASE=1 — index.html без elder338*.js (проверки сборки падают); INF=off — без индекса 294
// 0. Подключение, ?v=, offline, кэш, CLAUDE.md, CHANGES-338.txt, без lookbehind и случайных чисел, классы в director277-data.js.
// 1. Цены по 25 странам. 2. Второй родитель ухаживает сам, устал, передышка. 3. Смены родни: шанс на кнопке = исход.
// 4. Скинуться на помощницу: доля, прогноз = факт. 5. Место с уходом (и «Найти место» 311). 6. Болезнь партнёра.
// 7. Тяжёлая деменция. 8. Старое сохранение; выключено под webdriver без флага. 9. Случайные числа, отрисовка.
// 10. Телефон. 11. Продолжение 274. 12. Прогон 15 лет.
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml' };
const BASE = process.env.BASE === '1';
const LIVES = +(process.env.LIVES ?? 3);
const DUMP = process.env.DUMP === '1';
const INDEX_RAW = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const INDEX = BASE ? INDEX_RAW.replace(/<script src="elder338(-data|-win)?\.js[^"]*"><\/script>/g, '') : INDEX_RAW;
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (!ok && extra !== '' ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 900) : '')); };
const ck = (f, label, extra = '') => { let ok = false; try { ok = !!f(); } catch (e) { ok = false; } check(ok, label, extra); };
const ev = async (pg, fn, arg) => { try { return await pg.evaluate(fn, arg); } catch (e) { return { error: String(e.message || e).slice(0, 600) }; } };
const note = t => console.log('note ' + t);

async function page(browser, { seed = 338, country = 'nl', gender = 'm', viewport = { width: 1280, height: 900 } } = {}) {
  const ctx = await browser.newContext({ viewport, deviceScaleFactor: 1 });
  await ctx.addInitScript(() => { let d = 1764000000000; Date.now = () => d++; });
  await ctx.addInitScript(inf => { if (inf === 'off') window.__inf294Off = true; window.__elder338On = true; }, process.env.INF || '');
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
  console.log((BASE ? 'BASE: без elder338*.js' : 'код: elder338*.js') + (process.env.INF === 'off' ? ' · INF=off' : ' · с индексом'));
  // ---------- 0. Подключение ----------
  {
    const ORD = require('./order_check');
    const order = ORD.scripts(INDEX_RAW);
    const w = order.indexOf('elder338-win.js'), d = order.indexOf('elder338-data.js'), c = order.indexOf('elder338.js'), q = order.indexOf('fixes27590-data.js'), k = order.indexOf('forks306.js');
    check(w > order.indexOf('remote336-win.js') && w > order.indexOf('career337-win.js') && w > order.indexOf('elder311-win.js') && w < order.indexOf('gate277b.js'), '0. elder338-win.js — после remote336-win.js и career337-win.js, до gate277b.js');
    check(d > order.indexOf('remote336.js') && d > order.indexOf('career337.js') && c === d + 1 && c < q && q < k && ORD.tail(order, c, k), '0. elder338-data.js и elder338.js — после remote336.js, перед fixes27590*.js и forks306.js', order.slice(d - 1, q + 2));
    check(/elder338\.js\?v=(338|27595|4\d\d)/ /* 436: версия растёт со сборками */.test(INDEX_RAW) && /elder338-data\.js\?v=(338|27596|3[5-9]\d)/.test(INDEX_RAW) /* 275.96: тексты */ && /elder338-win\.js\?v=338/.test(INDEX_RAW) && /director277-data\.js\?v=317\.(9[6-9]|1\d\d|[2-9]\d\d)/.test(INDEX_RAW), '0. ?v=338 у файлов сборки, director277-data.js ?v=317.96+');
    const assets = fs.readFileSync(path.join(ROOT, 'offline-assets.json'), 'utf8'), list = JSON.parse(assets);
    check(['elder338.js', 'elder338-data.js', 'elder338-win.js'].every(f => list.includes(f)) && !/\n./.test(assets.trim()), '0. offline-assets.json: три файла, одна строка');
    check(/life-offline-317\.(9[6-9]|1\d\d|[2-9]\d\d)/.test(fs.readFileSync(path.join(ROOT, 'offline-worker.js'), 'utf8')), '0. кэш life-offline-317.96 (или новее)');
    const files = ['elder338.js', 'elder338-data.js', 'elder338-win.js'];
    const lb = files.filter(f => fs.existsSync(path.join(ROOT, f)) && /\(\?<[!=]/.test(fs.readFileSync(path.join(ROOT, f), 'utf8')));
    check(!lb.length && files.every(f => fs.existsSync(path.join(ROOT, f))), '0. файлы есть, без lookbehind', lb);
    const src = fs.existsSync(path.join(ROOT, 'elder338.js')) ? fs.readFileSync(path.join(ROOT, 'elder338.js'), 'utf8') : '';
    check(src && !/Math\.random\(|Date\.now|[^a-z]chance\(|[^a-zA-Z]pick\(|[^a-z]rnd\(/.test(src), '0. elder338.js не зовёт случайные числа и часы (кроме подмены в calm338)');
    check(/elder338/.test(fs.readFileSync(path.join(ROOT, 'CLAUDE.md'), 'utf8')) && fs.existsSync(path.join(ROOT, 'CHANGES-338.txt')), '0. CLAUDE.md: абзац о 338; CHANGES-338.txt');
    const dd = fs.readFileSync(path.join(ROOT, 'director277-data.js'), 'utf8');
    check(/pendingClass277\.el338='answer'/.test(dd), '0. director277-data.js: класс окна el338');
    check(/'elder338-data\.js'/.test(fs.readFileSync(path.join(ROOT, 'tools/text_audit.py'), 'utf8')), '0. text_audit: elder338-data.js в LIVE_DATA');
    check(/elder338: 338/.test(fs.readFileSync(path.join(__dirname, 'order_check.js'), 'utf8')), '0. order_check: LATE.elder338');
  }

  const browser = await chromium.launch({ args: ['--disable-dev-shm-usage'] });
  try {
    const { pg, ctx, errors } = await page(browser, { country: 'de', gender: 'f' });
    const have = await ev(pg, () => typeof month338 === 'function' && typeof openWin338 === 'function');
    check(have === true, '1. модуль загружен' + (BASE ? ' (BASE: нет — проверки сборки падают)' : ''));
    await ev(pg, () => {
      window.__e338 = o => { const x = __elder(o); delete s.elder338; if (typeof st338 === 'function') { st338(); s.elder338.init = s.clock.ticks - 1; } return x; };
      // Родители вместе: союз в family27 (spouse58).
      window.__union = (a, b) => { s.family27 ??= { unions: [] }; s.family27.unions ??= []; s.family27.unions = s.family27.unions.filter(u => ![u.a, u.b].includes(a) && ![u.a, u.b].includes(b)); s.family27.unions.push({ id: 'u338-' + a, a, b, status: 'together' }); };
    });
    // ---------- 1. Цены по 25 странам ----------
    {
      const r = await ev(pg, () => {
        if (typeof elder338Country === 'undefined') return { none: 1 };
        const cc = (typeof countriesOf === "function" ? countriesOf() : Object.keys(countries)) /* 358: готовые страны */, bad = cc.filter(k => { const C = elder338Country[k]; return !C || !(C.hr > 0) || !(C.st >= 0 && C.st < 1) || !(C.pl > 0) || !/^[ABC]$/.test(C.c) || !C.src; });
        const P = { country: 'x', aging58: { need: 8 } }, rows = {};
        for (const k of cc) { P.country = k; rows[k] = [Math.round(careHome338(P, 8) / (countries[k].wage / 12) * 100), Math.round(carePlace338(P) / (countries[k].wage / 12) * 100), Math.round(countries[k].cost * .004 * 8 / (countries[k].wage / 12) * 100)]; }
        return { n: cc.length, bad, rows };
      });
      {
        check(r.n === require('./lib/countries').ALL.length /* 360: и kz */ && !r.bad?.length, '1. elder338Country — все 25 стран, hr/st/pl/c/src', r.bad || r);
        note('1. помощница 8 ч/нед. · место · прежняя цена (в % средней месячной зарплаты): ' + JSON.stringify(r.rows));
        ck(() => r.rows.us[0] > r.rows.nl[0] * 4 && r.rows.us[1] > r.rows.jp[1] * 5, '1. в США помощница и место заметно дороже, чем в Нидерландах и Японии', r.rows);
      }
    }
    {
      // ---------- 2. Второй родитель ухаживает сам ----------
      const r2 = await ev(pg, () => {
        Math.random = __calm(seeded269(2));
        const x = __e338({ cc: 'de', age: 50, pAge: 84, health: 50, dad: true, tie: 'warm', cash: 1e6 });
        const M = living(x.M), F = living(x.F); __union(M.id, F.id);
        F.age = 72; F.bio27.health = 85; M.age = 84; M.bio27.health = 40;
        const a = updateAging58(M), pure = need27561(M);
        const out = { spouse: spouse58(M.id) === F.id, gross: a.gross338, sp: a.sp338, net: a.need, pure };
        // Полтора года тяжёлой нагрузки — устал.
        const h0 = F.bio27.health;
        for (let i = 0; i < 19; i++) { F.country = M.country; F.city18 = M.city18; __month(); } // переезд одного из родителей (275.29) — не то, что проверяем
        out.drain = h0 - F.bio27.health;
        out.tired = !!s.elder338.sp[M.id]?.tired;
        const a2 = updateAging58(M); out.net2 = a2.need; out.sp2 = a2.sp338; out.pure2 = need27561(M);
        out.recs = s.log.filter(e => /устала?$|Ухаживает сам/.test(e.title)).map(e => e.title);
        // Окно «устал» открывается; передышка сбрасывает.
        const w = __open({ type: 'el338', kind: 'tired', n: M.id, sid: F.id });
        out.win = { title: w.title, labels: w.labels, bad: __bad(w.text) };
        const resp = w.labels.find(l => /^Передышка/.test(l)), c0 = s.cash;
        out.clicked = __click(resp); __close();
        out.paid = c0 - s.cash; out.cost = localAmount16(carePlace338(M) * elder338Cfg.respite, M.country);
        out.after = !!s.elder338.sp[M.id]?.tired; out.net3 = updateAging58(M).need;
        return out;
      });
      ck(() => r2.spouse && r2.gross >= 5 && r2.sp === 5 && r2.net === r2.gross - 5 && r2.pure === r2.net, '2. второй родитель берёт 5 ч/нед.; need27561 = updateAging58 (одна функция)', r2);
      ck(() => r2.drain > 0 && r2.drain < 3, '2. здоровье второго родителя понемногу уходит', r2.drain);
      ck(() => r2.tired && r2.sp2 < r2.sp && r2.net2 > r2.net && r2.pure2 === r2.net2, '2. через полтора года — устал, берёт меньше, вам остаётся больше', r2);
      ck(() => r2.recs.length >= 2, '2. записи «Ухаживает сам(а)» и «… устал(а)»', r2.recs);
      ck(() => /устал/.test(r2.win.title) && r2.win.labels.some(l => /^Взять смены себе/.test(l)) && r2.win.labels.some(l => /^Нанять помощницу/.test(l)) && !r2.win.bad, '2. окно «… устал» — кнопки и текст без разметки', r2.win);
      ck(() => r2.clicked && Math.abs(r2.paid - r2.cost) < 1 && !r2.after && r2.net3 === r2.net, '2. передышка: списание = цена на кнопке, усталость сброшена', r2);

      // ---------- 3. Смены родни: число на кнопке = исход ----------
      const r3 = await ev(pg, () => {
        Math.random = __calm(seeded269(3));
        const res = [];
        for (let i = 0; i < 6; i++) {
          const x = __e338({ cc: 'de', age: 50, pAge: 86, health: 40, tie: 'warm', sib: i % 2 ? 'f' : 'm', cash: 1e6 });
          const M = living(x.M), S = living(x.S); S.bio27.parents = [M.id]; S.inner.trust = 40 + i * 8;
          const net0 = updateAging58(M).need, odds = kinOdds338(M, S), n = s.elder338.n['kin|' + M.id + '|' + S.id] || 0, roll = h338('kin|' + M.id + '|' + S.id + '|' + n);
          circleMenu338(M.id);
          const lab = __labels().find(l => l.startsWith('Разделить смены'));
          const hint = __btns().find(b => b.l === lab)?.h || '';
          __click(lab); __close();
          const got = (M.care338?.kin || []).some(x => x.id === S.id);
          res.push({ odds: Math.round(odds * 100), hint, want: roll < odds, got, net0, net1: updateAging58(M).need, pure: need27561(M) });
        }
        return res;
      });
      ck(() => r3.every(x => x.got === x.want && x.hint.includes(x.odds + '%')), '3. «Разделить смены»: шанс на кнопке, исход = бросок h2752', r3);
      ck(() => r3.filter(x => x.got).every(x => x.net1 < x.net0 && x.pure === x.net1), '3. смены снимают часы с вас (прогноз видит то же)', r3);

      // ---------- 4. Скинуться на помощницу; прогноз = факт ----------
      for (const cc of ['de', 'us']) {
        const { pg: p4, ctx: c4, errors: e4 } = await page(browser, { country: cc, gender: 'm', seed: 4338 });
        await ev(p4, () => { window.__e338 = o => { const x = __elder(o); delete s.elder338; st338(); s.elder338.init = s.clock.ticks - 1; return x; }; });
        const r4 = await ev(p4, cc => {
          Math.random = __calm(seeded269(41));
          if (typeof thought277 !== 'undefined') thought277.auto.base = 0;
          const x = __e338({ cc, age: 50, pAge: 86, health: 40, tie: 'warm', sib: 'f', job: true, cash: c().cost * 3 });
          const M = living(x.M), S = living(x.S); S.bio27.parents = [M.id]; S.inner.trust = 90; S.privateCash = c().cost * 5;
          setElderCare58(M.id, 'servicePlayer');
          const c0 = M.aging58.care, full = c0.fee, expect = careHome338(M, M.aging58.need);
          let tries = 0; while (!(c0.split338 || []).length && tries < 8) { s.elder338.no = {}; askSplit338(M, S); tries++; }
          const c1 = M.aging58.care;
          __month();
          const b = monthlyBudget(), F = forecast27514(6).map(f => f.cash), got = [];
          let fact = null; const sc0 = S.privateCash;
          for (let i = 0; i < 6; i++) { const z = s.cash; __month(); got.push(s.cash); if (i === 0) fact = s.cash - z; }
          return { full, expect, split: (c1.split338 || []).length, fee: c1.fee, half: c1.full338 * .5, free: b.free, fact, F, got, sisPaid: sc0 - S.privateCash, nan: __nan() };
        }, cc);
        ck(() => Math.abs(r4.full - r4.expect) < 1e-6, '4 ' + cc + '. цена помощницы — по таблице страны', r4);
        ck(() => r4.split === 1 && Math.abs(r4.fee - r4.half) < 1e-6, '4 ' + cc + '. скинулись: ваша часть — половина', r4);
        ck(() => r4.sisPaid > 0, '4 ' + cc + '. сестра платит свою часть из своих денег', r4.sisPaid);
        ck(() => Math.abs(r4.free - r4.fact) < 1.5, '4 ' + cc + '. monthlyBudget = факт месяца', [r4.free, r4.fact]);
        ck(() => r4.F.every((f, i) => Math.abs(f - r4.got[i]) < 2), '4 ' + cc + '. прогноз на 6 месяцев = факт', { F: (r4.F || []).map(Math.round), got: (r4.got || []).map(Math.round) });
        ck(() => !r4.nan.length, '4 ' + cc + '. без NaN', r4.nan);
        check(!e4.length, '4 ' + cc + '. без ошибок страницы', e4.slice(0, 3));
        await c4.close();
      }

      // ---------- 5. Место с уходом; «Найти место» 311 ----------
      const r5 = await ev(pg, () => {
        Math.random = __calm(seeded269(5));
        const x = __e338({ cc: 'de', age: 50, pAge: 86, health: 30, tie: 'warm', cash: 1e6 });
        const M = living(x.M);
        circleMenu338(M.id);
        const lab = __labels().find(l => l.startsWith('Место с уходом'));
        const c0 = s.cash; __click(lab); __close();
        const c = M.aging58.care;
        const out = { lab, place: c?.place338, fee: c?.fee, want: carePlace338(M), mode: c?.mode };
        __month(); out.paid = c0 - s.cash; out.req = generations58().requests.filter(q => q.person === M.id && q.status === 'offered' && q.created >= s.clock.ticks - 1).length;
        // 311: «Найти место» — тоже по цене места.
        const y = __e338({ cc: 'de', age: 50, pAge: 86, health: 30, tie: 'warm', cash: 1e6 }), M2 = living(y.M);
        const w = __open({ type: 'el311', kind: 'el-01', pid: y.M, req: __req(y.M) });
        const pl = w.labels.find(l => /мест/i.test(l) && !/^Взять/.test(l));
        if (pl) { __click(pl); __close(); }
        out.p311 = { pl, place: M2.aging58.care?.place338, fee: M2.aging58.care?.fee, want: carePlace338(M2) };
        return out;
      });
      ck(() => r5.place === 1 && r5.mode === 'servicePlayer' && Math.abs(r5.fee - r5.want) < 1e-6, '5. «Место с уходом» — по цене места страны', r5);
      ck(() => r5.paid > r5.want * .9 && r5.req === 0, '5. месяц списал доплату, новой просьбы нет', r5);
      ck(() => r5.p311.place === 1 && Math.abs(r5.p311.fee - r5.p311.want) < 1e-6, '5. 311 «Найти место» — та же цена', r5.p311);

      // ---------- 6. Болезнь партнёра ----------
      const r6 = await ev(pg, () => {
        Math.random = __calm(seeded269(6));
        __e338({ cc: 'de', age: 52, pAge: 70, health: 90, tie: 'warm', cash: 1e6 });
        s.people = s.people.filter(p => p.role !== 'Партнер');
        const P = __person('Партнер', 70, 54, 'm'); P.cohabit = true; P.married = true; P.country = s.country; P.city18 = residenceCity();
        const out = { found: 0 };
        // Ищем тик, когда по h2752 выпадает болезнь (шанс по возрасту, раз в год в свой месяц): поднимаем шанс.
        const keep = elder338Cfg.partner.rates; elder338Cfg.partner.rates = [[200, 1]];
        for (let i = 0; i < 14 && !P.ill338; i++) { s.elder338.last = -99; __month(); }
        elder338Cfg.partner.rates = keep;
        out.ill = P.ill338 ? { name: P.ill338.name, need: P.ill338.need, st: P.ill338.st } : null;
        out.need = updateAging58(P).need; out.pure = need27561(P);
        if (P.ill338) {
          const w = __open({ type: 'el338', kind: 'partner', n: P.id });
          out.win = { title: w.title, labels: w.labels, bad: __bad(w.text) };
          const self = w.labels.find(l => /^Ухаживать сам/.test(l));
          __click(self); __close();
          out.mode = P.aging58.care?.mode; out.hours = P.aging58.care?.hours;
          // Конец болезни.
          if (P.ill338.end !== 'forever') { const due = P.ill338.due; while (s.clock.ticks < due + 1) __month(); out.after = P.ill338.st; out.need2 = updateAging58(P).need; }
        }
        out.recs = s.log.filter(e => /заболел|поправил|стабилизировалось/.test(e.title)).map(e => e.title);
        return out;
      });
      ck(() => r6.ill && r6.need === r6.ill.need && r6.pure === r6.need, '6. партнёр заболел — часы помощи (и в прогнозе)', r6);
      ck(() => /заболел/.test(r6.win?.title || '') && !r6.win.bad && r6.mode === 'self' && r6.hours === r6.need, '6. окно «… заболел»: «Ухаживать самому» — ваши часы недели', r6);
      ck(() => r6.ill?.name === 'Деменция' || (r6.after && r6.after !== 'active'), '6. болезнь проходит или стабилизируется в срок', r6);
      ck(() => r6.recs.length >= 1, '6. записи о болезни партнёра', r6.recs);

      // ---------- 7. Тяжёлая стадия деменции ----------
      const r7 = await ev(pg, () => {
        Math.random = __calm(seeded269(7));
        const x = __e338({ cc: 'uk', age: 55, pAge: 83, health: 50, tie: 'warm', cash: 1e7 });
        const M = living(x.M); M.parentHealth143 = { kind: 'illness', name: 'Деменция', status: 'active', due: s.clock.ticks + 500 };
        const out = { before: updateAging58(M).need };
        s.elder338.dem[M.id] = s.clock.ticks - 30;
        s.elder338.hv = {}; s.elder338.last = -99;
        out.need = updateAging58(M).need; out.pure = need27561(M);
        __close(); s.clock.running = false; __room(); advanceMonth();
        out.q = [...(s.pending || []), ...((s.director277?.g?.held || []).map(h => h.q)), ...(s.elder338.want || [])].filter(q => q?.type === 'el338' || q?.kind).map(q => q.kind);
        s.pending = []; if (s.director277?.g) s.director277.g.held = []; __close(); __year();
        const w = __open({ type: 'el338', kind: 'heavy', n: M.id });
        out.win = { title: w.title, labels: w.labels, bad: __bad(w.text) };
        return out;
      });
      ck(() => r7.need >= 16 && r7.need > r7.before && r7.pure === r7.need, '7. тяжёлая деменция (80+, два года) — 16 ч/нед.', r7);
      ck(() => r7.q.includes('heavy') && /тяжелее/.test(r7.win.title) && r7.win.labels.some(l => /^Место с уходом/.test(l)) && !r7.win.bad, '7. окно «Стало намного тяжелее» через очередь', r7);

      // ---------- 8. Старое сохранение; выключено под webdriver без флага ----------
      const r8 = await ev(pg, () => {
        Math.random = __calm(seeded269(8));
        const x = __e338({ cc: 'nl', age: 50, pAge: 86, health: 40, dad: true, tie: 'warm', cash: 1e6 });
        const M = living(x.M), F = living(x.F); __union(M.id, F.id); F.age = 70; F.bio27.health = 90;
        window.__elder338On = false; updateAging58(M); setElderCare58(M.id, 'servicePlayer');
        const old = { fee: M.aging58.care.fee, formula: countries.nl.cost * .004 * M.aging58.need };
        window.__elder338On = true; delete s.elder338;
        __month();
        return { old, legacy: M.care338?.legacy, fee: M.aging58.care?.fee, need: updateAging58(M).need, gross: M.aging58.gross338, init: s.elder338?.init != null };
      });
      ck(() => Math.abs(r8.old.fee - r8.old.formula) < 1e-6, '8. под webdriver без флага — прежняя цена (тесты прежних сборок)', r8.old);
      ck(() => r8.init && typeof r8.legacy === 'string' && r8.legacy.startsWith('servicePlayer|') && Math.abs(r8.fee - r8.old.fee) < 1e-6 && r8.need === r8.gross, '8. старое сохранение: снимок, действующая договорённость — прежняя сумма, слои выключены', r8);

      // ---------- 9. Случайные числа и отрисовка ----------
      const r9 = await ev(pg, () => {
        const x = __e338({ cc: 'de', age: 50, pAge: 86, health: 40, dad: true, tie: 'warm', sib: 'm', cash: 1e6 });
        const M = living(x.M), F = living(x.F); __union(M.id, F.id); F.age = 72; F.bio27.health = 85;
        let n = 0; const keep = Math.random; Math.random = () => { n++; return .5; };
        try { s.elder338.mt = null; month338(); } finally { Math.random = keep; }
        render(); const a = JSON.stringify(s); render(); const b = JSON.stringify(s);
        const pick = () => JSON.stringify([s.people, s.elder338, s.family27, s.cash]); const a2 = pick(); circleMenu338(M.id); const c2 = pick(); __close(); // окно само ставит часы выбора и заготовки чужих сборок — сравниваем людей и своё
        return { n, same: c2 === a2, render: a === b };
      });
      ck(() => r9.n === 0, '9. месяц 338 не тратит случайные числа игры', r9);
      ck(() => r9.same, '9. окно «Круг заботы» не пишет в людей и своё состояние', r9);

      // ---------- 10. «Круг заботы» на телефоне ----------
      const { pg: p10, ctx: c10, errors: e10 } = await page(browser, { country: 'ru', gender: 'm', viewport: { width: 360, height: 740 } });
      const r10 = await ev(p10, () => {
        const x = __elder({ cc: 'ru', age: 50, pAge: 86, health: 40, dad: true, tie: 'warm', sib: 'f', cash: 1e6 }); delete s.elder338; st338(); s.elder338.init = s.clock.ticks - 1;
        const M = living(x.M);
        elderMenu58(M.id);
        const hasBtn = __labels().includes('Круг заботы');
        __click('Круг заботы');
        const t = $('#modal').innerText, over = document.documentElement.scrollWidth > innerWidth + 1;
        return { hasBtn, title: $('#modal h2')?.textContent, over, bad: __bad(t), labels: __labels() };
      });
      ck(() => r10.hasBtn && /Круг заботы/.test(r10.title) && !r10.over && !r10.bad, '10. «Возраст и помощь» → «Круг заботы»: телефон без горизонтальной прокрутки', r10);
      check(!e10.length, '10. без ошибок страницы', e10.slice(0, 3));
      await c10.close();

      // ---------- 11. Продолжение 274 ----------
      const src11 = fs.readFileSync(path.join(ROOT, 'elder338.js'), 'utf8');
      ck(() => /transformLife274=function\(F[\s\S]{0,200}finally\{try\{if\(F\)delete F\.elder338/.test(src11), '11. продолжение 274 снимает s.elder338 (обёртка transformLife274)');

      // ---------- 13. Просьба партнёра о его родителе ----------
      const r13 = await ev(pg, () => {
        Math.random = __calm(seeded269(13));
        __e338({ cc: 'de', age: 50, pAge: 70, health: 90, tie: 'warm', cash: 1e6 });
        s.people = s.people.filter(p => p.role !== 'Партнер');
        const P = __person('Партнер', 70, 50, 'm'); P.cohabit = true; P.married = true; P.country = s.country; P.city18 = residenceCity();
        const L = __person('Родственник', 50, 86, 'f'); L.country = s.country; L.city18 = residenceCity(); L.bio27 = { health: 35, parents: [], children: [] }; P.bio27 = Object.assign(P.bio27 || {}, { parents: [L.id], children: P.bio27?.children || [] });
        const via = inlaw338(L);
        const out = { via: via?.id === P.id, need: updateAging58(L).need };
        const w = __open({ type: 'el338', kind: 'inlaw', n: L.id, k: P.id, req: __req(L.id) });
        out.win = { title: w.title, labels: w.labels, bad: __bad(w.text) };
        const half = w.labels.find(l => /^Помощница пополам/.test(l));
        __click(half); __close();
        const c = L.aging58.care; out.mode = c?.mode; out.split = (c?.split338 || []).map(x => x.id === P.id && x.share);
        return out;
      });
      ck(() => r13.via && r13.need > 0, '13. родитель партнёра — по древу (свёкор, свекровь, тесть, тёща)', r13);
      ck(() => /^Просьба/.test(r13.win.title) && r13.win.labels.length === 4 && !r13.win.bad, '13. окно «Просьба · Имя»: четыре варианта, текст без разметки', r13.win);
      ck(() => r13.mode === 'servicePlayer' && r13.split[0] === .5, '13. «Помощница пополам» — половина на партнёре', r13);

      // ---------- 14. По проверке ----------
      const r14 = await ev(pg, () => {
        const out = {};
        Math.random = __calm(seeded269(14));
        // п.2: старое сохранение без ручного init — пометка снимается, когда договорённость сменилась.
        {
          const x = __elder({ cc: 'de', age: 50, pAge: 84, health: 35, dad: true, tie: 'warm', cash: 1e6 }); delete s.elder338;
          const M = living(x.M), F = living(x.F); __union(M.id, F.id); F.age = 70; F.bio27.health = 90;
          setElderCare58(M.id, 'servicePlayer');
          __month(); F.city18 = M.city18; F.country = M.country;
          const a1 = updateAging58(M); out.legacy = { on: legacyOn338(M), need: a1.need, gross: a1.gross338 };
          setElderCare58(M.id, 'self');
          const a2 = updateAging58(M); out.legacy.after = { on: legacyOn338(M), need: a2.need, gross: a2.gross338 };
          __month(); out.legacy.cleared = !M.care338?.legacy;
        }
        // п.6, 15: второй родитель закрыл остаток — договорённость снимается со своей записью, просьба закрыта.
        {
          const x = __e338({ cc: 'de', age: 50, pAge: 84, health: 35, dad: true, tie: 'warm', cash: 1e6 });
          const M = living(x.M), F = living(x.F); __union(M.id, F.id); F.age = 70; F.bio27.health = 90; F.city18 = 'Далеко'; 
          updateAging58(M); setElderCare58(M.id, 'servicePlayer'); const rid = __req(M.id);
          F.city18 = M.city18; __month();
          out.took = { care: M.aging58.care, log: s.log.slice(0, 8).map(e => e.title).filter(t => /Уход берёт|справляется|Помощь больше/.test(t)), req: generations58().requests.find(q => q.id === rid)?.status };
          elderMenu58(M.id); out.took.menu = /уход ведут|уход на других/.test($('#modal').innerText); // 275.96: «уход на других» __close();
        }
        // п.4: у знакомых слоя «второй родитель» нет.
        {
          __e338({ cc: 'de', age: 50, pAge: 70, health: 90, tie: 'warm', cash: 1e6 });
          const A = __person('Знакомый', 50, 84, 'f'), B = __person('Знакомый', 50, 72, 'm'); A.bio27 = { health: 35, parents: [], children: [] }; B.bio27 = { health: 90, parents: [], children: [] }; __union(A.id, B.id);
          out.stranger = updateAging58(A).sp338;
        }
        // п.3: «Помощница пополам» — хватает денег на половину, но не на всю.
        {
          __e338({ cc: 'de', age: 50, pAge: 70, health: 90, tie: 'warm', cash: 1e6 });
          s.people = s.people.filter(p => p.role !== 'Партнер');
          const P = __person('Партнер', 70, 50, 'm'); P.cohabit = true; P.married = true; P.country = s.country; P.city18 = residenceCity(); P.privateCash = c().cost * 3;
          const L = __person('Родственник', 50, 86, 'f'); L.country = s.country; L.city18 = residenceCity(); L.bio27 = { health: 35, parents: [], children: [] }; P.bio27 = Object.assign(P.bio27 || {}, { parents: [L.id], children: P.bio27?.children || [] });
          const full = localAmount16(careHome338(L, updateAging58(L).need), L.country); s.cash = full * .7;
          const rid = __req(L.id);
          const w = __open({ type: 'el338', kind: 'inlaw', n: L.id, k: P.id, req: rid });
          const half = w.labels.find(l => /^Помощница пополам/.test(l)), b = __btns().find(x => x.l === half);
          __click(half); __close();
          const cc0 = L.aging58.care; out.half = { dis: b?.d, mode: cc0?.mode, fee: cc0 ? localAmount16(cc0.fee, L.country) : null, full, split: (cc0?.split338 || []).length };
          // п.12: «Нанять помощника · X» в «Возраст и помощь» — ваша часть.
          elderMenu58(L.id); out.half.label = __labels().find(l => /^Нанять помощника/.test(l)) || ''; __close();
          out.half.want = money(localAmount16(heroFee338(L, L.aging58.need), L.country));
          // п.15: «Сказать, что не можете» закрывает просьбу.
          const L2 = __person('Родственник', 50, 86, 'm'); L2.country = s.country; L2.city18 = residenceCity(); L2.bio27 = { health: 35, parents: [], children: [] }; P.bio27.parents.push(L2.id);
          const rid2 = __req(L2.id); const w2 = __open({ type: 'el338', kind: 'inlaw', n: L2.id, k: P.id, req: rid2 });
          __click(w2.labels.find(l => /^Сказать/.test(l))); __close();
          out.half.no = generations58().requests.find(q => q.id === rid2)?.status;
          // п.14: партнёру, с которым живёте, — без места с уходом.
          out.partnerPlace = placeWhy338(P);
          // п.10: прогноз = факт, когда партнёр скидывается.
          if (typeof thought277 !== 'undefined') thought277.auto.base = 0;
          s.cash = c().cost * 3; __month();
          const F = forecast27514(4).map(f => f.cash), got = [];
          for (let i = 0; i < 4; i++) { __month(); got.push(s.cash); }
          out.fc = { F: F.map(Math.round), got: got.map(Math.round) };
        }
        // п.7: где мест почти нет (311 place:0) — серая со своей причиной.
        { const x = __e338({ cc: 'in', age: 50, pAge: 86, health: 30, tie: 'warm', cash: 1e9 }); out.inPlace = placeWhy338(living(x.M)); }
        // п.8, 13: тексты без «с с», без src исследования, причина передышки своими словами.
        out.txt = [T338.circle.shiftNo, T338.circle.moneyNo].map(x => fill338(x, { X: sinceMonth273(s.clock.ticks + 6) }));
        { const x = __e338({ cc: 'de', age: 50, pAge: 86, health: 30, tie: 'warm', cash: 1e6 }); const rows = circleRows338(living(x.M)); out.state = rows.find(r => r.label === 'Государство'); }
        out.respiteWhy = T338.circle.respiteNoMoney;
        // п.11: занятость окон — взаимно с 324 и 278.1.
        s.pending = [{ type: 'el338', kind: 'tired', t: 0 }]; out.busy324 = typeof busy324 === 'function' ? busy324() : null;
        s.pending = [{ type: 'kid2781', t: 0 }]; out.busy338 = busy338(); s.pending = [];
        // п.9: второй родитель уехал — «устал» снимается.
        {
          const x = __e338({ cc: 'de', age: 50, pAge: 84, health: 35, dad: true, tie: 'warm', cash: 1e6 });
          const M = living(x.M), F = living(x.F); __union(M.id, F.id); F.age = 70; F.bio27.health = 90;
          s.elder338.sp[M.id] = { sid: F.id, m: 20, tired: s.clock.ticks - 1, t0: 0 };
          F.city18 = 'Далеко'; s.elder338.mt = null; updateAging58(M); month338();
          out.tiredGone = !s.elder338.sp[M.id];
        }
        // п.5: тяжёлая болезнь партнёра — в счёте ударов 334; при полном потолке — только лёгкие.
        {
          __e338({ cc: 'de', age: 60, pAge: 85, health: 90, tie: 'warm', cash: 1e6 });
          s.people = s.people.filter(p => p.role !== 'Партнер');
          const P = __person('Партнер', 70, 70, 'm'); P.cohabit = true; P.married = true; P.country = s.country; P.city18 = residenceCity();
          P.ill338 = { name: 'Инсульт', need: 5, stable: 2, end: 'stable', t0: s.clock.ticks, due: s.clock.ticks + 6, st: 'active', heavy: 1 };
          out.major = typeof majors334 === 'function' ? majors334().some(x => x.key === 'pill:' + P.id + ':' + P.ill338.t0) : null;
          delete P.ill338;
          const keepF = window.full334, keepR = elder338Cfg.partner.rates; window.full334 = () => true; elder338Cfg.partner.rates = [[200, 1]];
          const got = [];
          for (let i = 0; i < 40 && got.length < 3; i++) { s.elder338.last = -99; s.elder338.mt = null; s.clock.ticks++; month338(); if (P.ill338) { got.push(P.ill338.name); delete P.ill338; } }
          window.full334 = keepF; elder338Cfg.partner.rates = keepR;
          out.light = got;
        }
        return out;
      });
      if (r14.error) console.log('r14 error', r14.error);
      ck(() => r14.legacy.on && r14.legacy.need === r14.legacy.gross && !r14.legacy.after.on && r14.legacy.after.need < r14.legacy.after.gross && r14.legacy.cleared, '14 п.2. старое сохранение: пометка держит слои, пока жива та договорённость; новая — слои действуют, пометка снята', r14.legacy);
      ck(() => !r14.took.care && r14.took.log.some(t => /^Уход берёт на себя/.test(t)) && !r14.took.log.some(t => /справляется|Помощь больше/.test(t)) && r14.took.req === 'answered' && r14.took.menu, '14 п.6, 15. остаток закрыл второй родитель: своя запись, просьба закрыта, в «Возраст и помощь» — кто ведёт', r14.took);
      ck(() => r14.stranger === 0, '14 п.4. у знакомых второй родитель не считается', r14.stranger);
      ck(() => !r14.half.dis && r14.half.mode === 'servicePlayer' && Math.abs(r14.half.fee - r14.half.full * .5) < 1 && r14.half.split === 1, '14 п.3. «Помощница пополам» — хватает на половину, ваша часть — половина', r14.half);
      ck(() => r14.half.label.includes(r14.half.want), '14 п.12. «Нанять помощника · X» — ваша часть при складчине', r14.half);
      ck(() => r14.half.no === 'answered', '14 п.15. «Сказать, что не можете» закрывает просьбу', r14.half?.no);
      ck(() => !!r14.partnerPlace, '14 п.14. партнёру, с которым живёте, место с уходом — серая', r14.partnerPlace);
      ck(() => r14.fc.F.every((f, i) => Math.abs(f - r14.fc.got[i]) < 2), '14 п.10. прогноз = факт, когда партнёр скидывается на помощницу', r14.fc);
      ck(() => /не принято/.test(r14.inPlace), '14 п.7. Индия — мест почти нет, серая со своей причиной', r14.inPlace);
      ck(() => r14.txt.every(x => !/ с с /.test(x)) && r14.state && !r14.state.note && /семье|оплачивает/.test(r14.state.value) && !/первый месяц/.test(r14.respiteWhy), '14 п.8, 13. тексты: без «с с», без справки исследования, причина передышки', { txt: r14.txt, state: r14.state });
      ck(() => r14.busy324 === true && r14.busy338 === true, '14 п.11. окна 338, 324 и 278.1 ждут друг друга', r14);
      ck(() => r14.tiredGone, '14 п.9. второй родитель уехал — «устал» снимается', r14.tiredGone);
      ck(() => r14.major === true && r14.light.length >= 2 && r14.light.every(n => !['Инсульт', 'Онкологическое заболевание', 'Деменция'].includes(n)), '14 п.5. тяжёлая болезнь партнёра — в счёте ударов 334; при полном потолке — только лёгкие', r14);

      // ---------- 15. Стенд: как часто приходит «… устал» ----------
      const r15 = await ev(pg, () => {
        const res = { fam: 0, tired: 0, win: 0 };
        for (let f = 0; f < 6; f++) {
          Math.random = __calm(seeded269(150 + f));
          const x = __e338({ cc: ['de', 'ru', 'it', 'us', 'jp', 'pl'][f], age: 48, pAge: 80 + f, health: 38 + f * 2, dad: true, tie: 'warm', job: true, cash: c().cost * 3 });
          const M = living(x.M), F = living(x.F); __union(M.id, F.id); F.age = 72 + f; F.bio27.health = 80;
          res.fam++; let got = 0;
          for (let i = 0; i < 120 && !s.dead && M.alive; i++) {
            F.country = M.country; F.city18 = M.city18;
            __close(); s.clock.running = false; s.illness = null; __room(); advanceMonth();
            const q = [...(s.pending || []), ...((s.director277?.g?.held || []).map(h => h.q)), ...(s.elder338.want || [])].filter(q => q?.type === 'el338' || q?.kind === 'tired');
            if (q.some(q => q.kind === 'tired')) got = 1;
            s.pending = []; if (s.director277?.g) s.director277.g.held = []; __close(); __year();
          }
          if (s.elder338.sp?.[M.id]?.tired || got) res.tired++;
          res.win += got;
        }
        return res;
      });
      ck(() => r15.win >= 2, '15. стенд: «… устал» приходит в части семей, где второй родитель ухаживает (10 лет)', r15);
      note('15. семей ' + r15.fam + ', устал ' + r15.tired + ', окно ' + r15.win);

      // ---------- 12. Прогон: 15 лет с родителями ----------
      const r12 = await ev(pg, () => {
        Math.random = __calm(seeded269(12));
        const x = __e338({ cc: 'it', age: 45, pAge: 84, health: 35, dad: true, tie: 'warm', sib: 'f', job: true, cash: c().cost * 2 });
        const M = living(x.M), F = living(x.F); __union(M.id, F.id); F.age = 74; F.bio27.health = 85;
        const kinds = {}, seen = [], keepLog = log; log = function (title, ...r) { if (r[1] === 'Семья') seen.push(title); return keepLog.call(this, title, ...r); };
        const keep = openWin338;
        for (let i = 0; i < 180 && !s.dead; i++) {
          __close(); s.clock.running = false; s.illness = null; __room(); advanceMonth();
          for (const q of [...(s.pending || []), ...((s.director277?.g?.held || []).map(h => h.q))].filter(q => q?.type === 'el338')) kinds[q.kind] = (kinds[q.kind] || 0) + 1;
          s.pending = []; if (s.director277?.g) s.director277.g.held = []; __close(); __year();
        }
        return { st: [M.alive, M.age, F.alive, F.age, JSON.stringify(s.elder338.sp[M.id]), s.elder338.last, JSON.stringify(s.elder338.want)], kinds, err: window.__err338 || null, nan: __nan().slice(0, 5), recs: (log = keepLog, seen).filter(t => /устал|Ухаживает|Смены|тяжелее|заболел|поправил/.test(t)).slice(0, 20) };
      });
      ck(() => !r12.err && !r12.nan.length, '12. 15 лет: без ошибок и NaN', r12);
      ck(() => r12.recs.some(t => /Ухаживает/.test(t)), '12. второй родитель берёт уход на себя (запись)', r12.recs);
      note('12. ' + JSON.stringify(r12.st) + ' окна ' + JSON.stringify(r12.kinds) + ' · записи ' + JSON.stringify(r12.recs));
    }
    check(!errors.length, 'без ошибок страницы (основная)', errors.slice(0, 3));
    await ctx.close();
  } finally { await browser.close(); }
  console.log(`\n${pass} ok, ${fail} fail`);
  process.exit(fail ? 1 : 0);
})();
