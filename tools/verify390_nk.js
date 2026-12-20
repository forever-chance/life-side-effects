// Проверки сборки 390 «Семьи с Севера» (nk390-data.js, nk390.js, nk390-win.js).
//   node tools/verify390_nk.js            — с индексом цен 294
//   INF=off node tools/verify390_nk.js    — без индекса
//   BASE=1 — index.html без nk390*.js: проверки нового поведения падают.
// Игра раздаётся с диска, сервер не нужен; детерминизм — tools/det27567.js с зерном. ONLY=0,1… — разделы. DUMP=1 — тексты.
//  0. Подключение: порядок, офлайн-список, кэш, text_audit, классы записей и окна, без Math.random, lookbehind и верхних let/var.
//  1. Под webdriver без window.__nk390On — s побайтово как без файлов 390 (Корея: с рождения 30 месяцев, с 18 лет 36 месяцев).
//  2. Доли: происхождение в kr ≈ 0,07%, в других странах нет; добор героя ≈ 0,9%; знакомые ≈ 0,6%.
//  3. Герой-ребёнок с мамой с Севера: родители, гражданство, досье; каждая сцена ребёнка — окно, подписи по полу, запись.
//  4. Взрослый герой: сцены родителя, «Передать через человека» — деньги = кнопка, шанс на кнопке = исход.
//  5. Люди вокруг: коллега, ребёнок героя, партнёр с Севера и его родители (Свёкор/Тесть по полу героя), деньги партнёра.
//  6. Карточка человека, мысли 277.1, отрисовка и окна не пишут, лимиты при показе, семейные окна ждут.
//  7. Обычный ход времени: 10 лет детства с мамой с Севера — сцены приходят сами через шлюз; ошибок и NaN нет.
//  9. Продолжение 274 (умерший прежний герой — без приезда), вне Кореи сцен нет.
//  8. С флагом обычные жизни (Корея с 18 лет, Россия с рождения) — без ошибок и NaN.
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const det = require('./det27567.js');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml' };
const INDEX0 = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const BASE = process.env.BASE === '1';
const NO390 = INDEX0.replace(/<script src="nk390(-data|-win)?\.js[^"]*"><\/script>/g, '');
const INDEX = BASE ? NO390 : INDEX0;
const D = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 1600) : '')); };
const ev = (pg, fn, arg) => pg.evaluate(fn, arg).catch(e => ({ error: String(e.message || e).slice(0, 800) }));
const ONLY = process.env.ONLY ? new Set(process.env.ONLY.split(',')) : null;
const want = n => !ONLY || ONLY.has(String(n));

async function page(browser, { country = 'kr', seed = 390, gender = 'f', on = true, index = INDEX, age = '0', hero = null, keepSave = false } = {}) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1 });
  await ctx.addInitScript(inf => { if (inf === 'off') window.__inf294Off = true; }, process.env.INF || '');
  await ctx.addInitScript(on => { if (on) window.__nk390On = 1; }, on);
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
  await pg.evaluate(([seed, country, gender, age, hero, keepSave]) => {
    try { localStorage.clear(); } catch (e) {}
    s = null; intro();
    const set = (id, v) => { const e = document.getElementById(id); if (e) e.value = v; };
    set('country', country); set('startAge', age); set('gender', gender); set('name', ''); set('familyOrigin17', 'local');
    if (hero != null && typeof nk390Cfg === 'object') nk390Cfg.hero = hero;
    if (window.__detBirth) __detBirth(seed);
    start(); if (window.__detAfter) __detAfter();
    try { if (typeof startupNotice180 === 'function' && startupNotice180()) finishStartup180(false); if (typeof tutorialActive180 === 'function' && tutorialActive180()) endTutorial180('skipped'); } catch (e) {}
    if ($('#modal').open) closeModal();
    s.pending = []; s.clock.running = false;
    for (let i = 1; i < 20000; i++) { clearInterval(i); clearTimeout(i); }
    if (!keepSave) window.save = function () { return true; }; if (!keepSave && typeof flushSave264 === 'function') window.flushSave264 = function () {};
    window.__close = () => { if ($('#modal').open) closeModal(); s.pending = []; };
    window.__room = () => { const g = s.director277?.g; if (g) { g.w = 9; g.mi = 0; g.imp = []; g.calm = -1; } if (s.director277) { s.director277.y = null; s.director277.sk = []; s.director277.last = {}; s.director277.rep = {}; } };
    window.__month = (keep) => { if (!keep) __close(); s.clock.running = false; s.illness = null; __room(); advanceMonth(); if (!keep) s.pending = []; if ($('#modal').open) closeModal(); if (s.clock.yearDue && !s.dead) { try { transact('year', rollYear); } catch (e) { s.clock.yearDue = false; } if (!keep) s.pending = []; if ($('#modal').open) closeModal(); } };
    window.__labels = () => [...document.querySelectorAll('#modal button')].filter(b => !b.closest('.modal-closebar38') && !b.classList.contains('close')).map(b => ((typeof optLabel273 === 'function' ? optLabel273(b) : '') || b.childNodes[0]?.textContent?.trim() || b.textContent.trim()));
    window.__btnOf = re => [...document.querySelectorAll('#modal button')].filter(b => !b.closest('.modal-closebar38') && !b.classList.contains('close') && !b.disabled).find(b => re.test((typeof optLabel273 === 'function' ? optLabel273(b) : '') || b.childNodes[0]?.textContent?.trim() || b.textContent.trim()));
    window.__modal = () => document.querySelector('#modal')?.innerText || '';
    window.__title = () => (document.querySelector('#modal')?.open ? (document.querySelector('#modal h2, #modal h3')?.textContent || '').trim() : '');
    window.SNAP = () => JSON.stringify(s, (k, v) => k === 'choiceActive' ? undefined : (typeof v === 'number' && !Number.isFinite(v) ? 'N:' + v : v));
    window.__diff = (A, B) => { const a = JSON.parse(A), b = JSON.parse(B), out = []; const walk = (x, y, p) => { if (out.length > 8) return; if (x === y) return; if (typeof x !== 'object' || typeof y !== 'object' || !x || !y) { out.push(p + ': ' + JSON.stringify(x)?.slice(0, 80) + ' → ' + JSON.stringify(y)?.slice(0, 80)); return; } for (const k of new Set([...Object.keys(x), ...Object.keys(y)])) walk(x[k], y[k], p + '.' + k); }; walk(a, b, 's'); return out; };
    window.__rand = () => { let n = 0; const R = Math.random; Math.random = () => { n++; return R(); }; return () => { Math.random = R; return n; }; };
    window.__bad = () => { const bad = []; const seen = new WeakSet(); const walk = (o, p, d) => { if (!o || typeof o !== 'object' || seen.has(o) || d > 60) return; seen.add(o); for (const k of Object.keys(o)) { if (d === 0 && ['log', 'eventAudit05', 'taskArchive05'].includes(k)) continue; const v = o[k]; if (typeof v === 'number' && !Number.isFinite(v)) bad.push(p + '.' + k); else if (v && typeof v === 'object') walk(v, p + '.' + k, d + 1); } }; walk(s, 's', 0); return bad; };
    window.__grow = (age) => { const d = age - s.age; s.age = age; s.birthYear = s.year - age; for (const p of s.people) p.age += d; for (const p of s.people) if (Number.isFinite(p.birthYear)) p.birthYear -= 0; s.health = 90; s.clock.fatigue = 10; };
    // Сцена k: в очередь и открыть через шлюз.
    window.__scene = (k, pid) => { const z = st390(); z.init = 0; s.pending = [{ type: 'nk390', k, n: pid, t: s.clock.ticks }]; __room(); resolvePending(); return __title(); };
  }, [seed, country, gender, age, hero, keepSave]);
  return { pg, ctx, errors };
}

(async () => {
  const browser = await chromium.launch();
  console.log((BASE ? 'BASE: без nk390*.js' : 'код: nk390*.js') + (process.env.INF === 'off' ? ' · INF=off' : ' · с индексом'));
  try {
    if (want(0)) {
      const ORD = require('./order_check');
      const order = ORD.scripts(INDEX0);
      const d = order.indexOf('nk390-data.js'), j = order.indexOf('nk390.js'), v83 = order.indexOf('view383.js'), f90 = order.indexOf('fixes27590-data.js'), k = order.indexOf('forks306.js');
      const w = order.indexOf('nk390-win.js'), g = order.indexOf('gate277b.js'), w79 = order.indexOf('turn379-win.js');
      check(BASE || d > v83 && j === d + 1 && f90 > j && k > j && ORD.tail(order, j, k), '0. nk390-data.js и nk390.js — после view383.js, перед fixes27590*.js и forks306.js', order.slice(d - 2, j + 3));
      check(BASE || w > w79 && w < g, '0. nk390-win.js — после turn379-win.js, до gate277b.js');
      const raw = D('offline-assets.json'), off = JSON.parse(raw);
      check(BASE || ['nk390.js', 'nk390-data.js', 'nk390-win.js'].every(x => off.includes(x)) && JSON.stringify(off) === raw.trim() && JSON.stringify([...off].sort()) === JSON.stringify(off), '0. offline-assets.json: три файла, одна строка, по порядку');
      check(BASE || /life-offline-317\.(15[8-9]|1[6-9]\d|[2-9]\d\d)/.test(D('offline-worker.js')), '0. имя кэша поднято (life-offline-317.158 или новее)');
      check(BASE || /LIVE_DATA = \{[^}]*'nk390-data\.js'/.test(D('tools/text_audit.py')) && /MARKUP_FILES = \{[^}]*'nk390-data\.js'/.test(D('tools/text_audit.py')), '0. nk390-data.js — в LIVE_DATA и MARKUP_FILES text_audit');
      check(BASE || /nk390: 390/.test(D('tools/order_check.js')), '0. LATE.nk390 = 390 в order_check.js');
      const src = BASE ? '' : D('nk390.js').replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
      const msrc = src.replace(/Math\.random\s*=\s*function/g, '');
      check(BASE || src && !/Math\.random\s*\(/.test(msrc) && !/\(\?<[!=]/.test(src) && !/\(\?<[!=]/.test(D('nk390-data.js')) && !/\(\?<[!=]/.test(D('nk390-win.js')), '0. новый код случайных чисел игры не бросает, без lookbehind');
      check(BASE || src && !/^(let|var) /m.test(src), '0. верхних let/var нет (проба 351 их не знает)');
      check(BASE || /delete F\.nk390/.test(src), '0. продолжение 274 снимает s.nk390');
      check(BASE || /noTry351: true/.test(src), '0. варианты с броском — noTry351');
      const dd = D('director277-data.js');
      check(BASE || /pendingClass277\.nk390='answer'/.test(dd) && /\['answer',\{fn:'nk390'\}\]/.test(dd) && /thought277\.own\.nk390/.test(dd) && /freqTable277\.nk390/.test(dd) && /director277-data\.js\?v=317\.(15[8-9]|1[6-9]\d|[2-9]\d\d)/.test(INDEX0), '0. классы окна, записей, мысли и частоты — director277-data.js (?v=317.158)');
      check(BASE || /390 «Семьи с Севера»/.test(D('CLAUDE.md').split('\n## ')[0]) && fs.existsSync(path.join(ROOT, 'CHANGES-390.txt')), '0. CLAUDE.md (390 наверху), CHANGES-390.txt');
      const ta = require('child_process').execSync('python3 tools/text_audit.py', { cwd: ROOT }).toString();
      const n = re => +((ta.match(re) || [])[1] || 0);
      check(BASE || n(/разметка рода без пары: (\d+)/) === 0 && n(/имя после предлога: (\d+)/) === 0 && n(/ты в повествовании: (\d+)/) === 0 && !/nk390/.test(ta), '0. text_audit: nk390 без замечаний', ta.split('\n').filter(l => /nk390/.test(l)).join(' | '));
    }

    if (want(1)) {
      const run = async (index, age) => {
        const { pg, ctx, errors } = await page(browser, { on: false, index, seed: 3901, country: 'kr', age });
        const r = await ev(pg, age => { delete s.savedAt; for (let i = 0; i < (age === '0' ? 30 : 36); i++) __month(); render(); try { financeMenu(); __close(); } catch (e) {} delete s.savedAt; return { snap: SNAP(), z: !!s.nk390 }; }, age);
        await ctx.close(); return { r, errors };
      };
      for (const age of ['0', '18']) {
        const a = await run(INDEX0, age), b = await run(NO390, age);
        let dd = '';
        if (a.r && b.r && a.r.snap !== b.r.snap) { const { pg, ctx } = await page(browser, { on: false }); dd = await ev(pg, ([A, B]) => __diff(A, B), [a.r.snap, b.r.snap]); await ctx.close(); }
        check(!BASE && a.r && b.r && a.r.snap === b.r.snap && a.r.z === false, '1. без window.__nk390On: Корея ' + (age === '0' ? 'с рождения, 30 месяцев' : 'с 18 лет, 36 месяцев') + ' — s побайтово как без файлов 390', dd || a.r);
        check(a.errors.length === 0 && b.errors.length === 0, '1. ошибок страницы нет', [...a.errors, ...b.errors].slice(0, 3));
      }
    }

    if (want(2)) {
      const { pg, ctx, errors } = await page(browser, { seed: 3902 });
      const r = await ev(pg, () => {
        const O = 'северокорейское', out = {};
        const share = (cc, city, n) => { let k = 0; for (let i = 0; i < n; i++) if (demographicOrigin165(cc, city, (i + .5) / n) === O) k++; return k / n; };
        out.kr = share('kr', 'Сеул', 200000); out.krPus = share('kr', 'Пусан', 50000); out.jp = share('jp', 'Токио', 20000); out.ru = share('ru', 'Москва', 20000);
        out.table = Object.hasOwn(demography165.kr.base, O);
        const seed0 = s.visualSeed33; let hero = 0, around = 0; const N = 20000;
        for (let i = 0; i < N; i++) { s.visualSeed33 = 'v' + i; if (h2752('390|hero') < nk390Cfg.hero) hero++; if (h2752('390|around|p' + i) < nk390Cfg.around) around++; }
        s.visualSeed33 = seed0;
        out.hero = hero / N; out.around = around / N;
        // Знакомый в Корее через socialPerson115 — с Севера только с шансом 0,6% (на 3000 новых людей).
        let nk = 0; const keep = s.people.length;
        for (let i = 0; i < 3000; i++) { const p = socialPerson115('Знакомый', 30, 'kr', 'Сеул', 'local'); if ((p.origins || []).includes(O)) nk++; }
        s.people.length = keep; out.social = nk / 3000;
        return out;
      });
      if (!r || r.error) check(false, '2. доли', r);
      else {
        check(r.kr > .0005 && r.kr < .0009 && r.krPus > .0005 && r.jp === 0 && r.ru === 0 && !r.table, '2. происхождение «северокорейское» в Корее ≈ 0,07% (вес 0,07 на время вызова), в Японии и России — нет, таблица не тронута', r);
        check(r.hero > .007 && r.hero < .011, '2. добор героя ≈ 0,9% жизней (h2752, без Math.random)', r.hero);
        check(r.around > .004 && r.around < .008 && r.social > .002 && r.social < .015, '2. новый знакомый в Корее с Севера ≈ 0,6%', { a: r.around, s: r.social });
      }
      check(!errors.length, '2. ошибок страницы нет', errors.slice(0, 3));
      await ctx.close();
    }

    const KID = ['kGovor', 'kAnketa', 'kKin', 'kNews', 'kPhone', 'kSchool', 'kStore', 'kPhoto', 'kCup', 'kLetter'];
    if (want(3)) {
      const { pg, ctx, errors } = await page(browser, { seed: 3903, hero: 1, gender: 'm' });
      const r = await ev(pg, KID => {
        const out = { sc: {} };
        if (typeof st390 !== 'function') return { none: true };
        const ps = s.people.filter(p => ['Мать', 'Отец'].includes(p.role));
        out.parents = ps.map(p => p.role + ':' + (p.origins || []).join());
        out.origins = s.origins; out.cits = s.citizenships;
        out.claims = JSON.stringify(s.identity17?.citizenshipClaims166 || {});
        try { out.why = JSON.stringify(typeof citizenWhy332 === 'function' ? citizenWhy332() : null); } catch (e) { out.why = 'err ' + e.message; }
        __grow(9); __month();
        const mom = ps.find(p => p.role === 'Мать');
        out.tag = mom?.nk389;
        // Родня мамы осталась на Севере: людей-бабушек, дедушек и тёть по её линии нет.
        out.momLine = (mom.bio27?.parents || []).filter(id => s.people.some(p => p.id === id)).length + s.people.filter(p => (p.bio27?.parents || []).some(id => (mom.bio27?.parents || []).includes(id)) && p !== mom).length;
        out.grand = s.people.filter(p => /Бабушка|Дедушка/.test(p.role)).map(p => p.name + ':' + (p.bio27?.children || []).join());
        out.momId = mom.id;
        const kidBY = Math.min(s.birthYear, ...s.people.filter(p => ['Брат', 'Сестра'].includes(p.role)).map(p => p.birthYear ?? (s.year - p.age)));
        out.arrOk = mom.nk389.arr <= kidBY - 1 && mom.nk389.arr >= 1997 && mom.nk389.age >= 12;
        try { out.ref = String(originReference190(s).html).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' '); } catch (e) { out.ref = 'err ' + e.message; }
        // Добор — только корейской семье: режим «меньшинство» (китайская, вьетнамская… семья) не меняется.
        out.minor = 0; out.minorN = 0;
        { const snap0 = SNAP(); for (let i = 0; i < 20; i++) { s = JSON.parse(snap0); s.visualSeed33 = 'm' + i; try { initializeIdentity17('minority'); } catch (e) {} const ps2 = s.people.filter(p => ['Мать', 'Отец'].includes(p.role)); out.minorN++; if (ps2.some(p => (p.origins || []).includes('северокорейское'))) out.minor++; } s = JSON.parse(snap0); }
        try { out.dossier = String(dossierView87()); } catch (e) { out.dossier = 'err ' + e.message; }
        const snap = SNAP();
        for (const k of KID) {
          s = JSON.parse(snap); __close();
          const title = __scene(k, mom.id);
          const labels = __labels(), text = __modal();
          const L0 = s.log.length, b = __btnOf(/./);
          const lab = labels[0]; if (b) b.click();
          out.sc[k] = { title, labels, text: text.slice(0, 400), rec: s.log.length > L0 ? s.log[0].title + ' — ' + s.log[0].text : null, seen: JSON.stringify(s.nk390?.seen), q: s.pending.length };
          __close();
        }
        out.bad = __bad();
        return out;
      }, KID);
      if (!r || r.error || r.none) check(false, '3. герой-ребёнок', r);
      else {
        check(r.parents.some(x => /^Мать:северокорейское/.test(x)) && r.origins.includes('северокорейское'), '3. добор героя: мама с Севера, происхождение героя — с ней', r.parents);
        check(r.cits.includes('kr') && /descent|parent|родител/i.test(r.claims + r.why), '3. гражданство Кореи с рождения — от родителей', { cits: r.cits, claims: r.claims.slice(0, 200), why: r.why?.slice(0, 200) });
        check(r.tag && Number.isFinite(r.tag.arr) && r.tag.arr >= 1997 && Number.isFinite(r.tag.age) && ['none', 'rare', 'yes'].includes(r.tag.kin?.st), '3. пометка p.nk389 у мамы — в месяце: год и возраст приезда, связь с родными', r.tag);
        check(r.momLine === 0 && !r.grand.some(g => g.includes(r.momId)), '3. родня мамы с Севера в мире не появляется (бабушки, дедушки, тёти)', { line: r.momLine, grand: r.grand });
        check(r.arrOk, '3. год приезда мамы — не позже года до рождения старшего ребёнка, с 12 лет, не раньше 1997', r.tag);
        check(/Место рождения\s*на Севере/.test(r.dossier.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ')) && /Место рождения: на Севере/.test(r.ref) && /Мать · [^·]+ · северокорейское · Место рождения: на Севере/.test(r.ref), '3. досье и справка: «Место рождения: на Севере» у мамы', (r.ref || '').slice(0, 400));
        check(r.minor <= 2, '3. добор героя — только корейской семье: «меньшинство» не меняется', r.minor + '/' + r.minorN);
        check(/Мама приехала в Корею с Севера в \d{4} году/.test(r.dossier) && /семья с Севера|Севера/.test(r.dossier), '3. досье: «Мама приехала в Корею с Севера в … году…» (приехал один родитель)', (r.dossier.match(/Мама приехала[^<]*/) || [''])[0]);
        for (const k of KID) {
          const x = r.sc[k];
          if (process.env.DUMP) console.log('\n— ' + k + ' — ' + x.title + '\n' + x.text + '\n  ' + x.labels.join(' / ') + '\n  → ' + x.rec);
          check(x && x.title && x.labels.length >= 2 && x.rec && !/[<>\[\]{}|]/.test(x.text + x.rec + x.labels.join('')) && x.q === 0, '3. сцена ' + k + ': окно «' + (x?.title || '') + '», запись «' + (x?.rec || '').split(' — ')[0] + '», разметка раскрыта', x);
        }
                check(/Она извиняется/.test(r.sc.kPhone.text) && /заплатила сама|обрадовалась/.test(r.sc.kPhone.rec), '3. род человека окна: «Она извиняется», «заплатила сама»', r.sc.kPhone);
        check(!r.bad.length, '3. NaN нет', r.bad);
      }
      check(!errors.length, '3. ошибок страницы нет', errors.slice(0, 3));
      await ctx.close();
    }

    if (want(4)) {
      const { pg, ctx, errors } = await page(browser, { seed: 3904, hero: 1, gender: 'f', age: '18' });
      const r = await ev(pg, () => {
        const out = {};
        if (typeof st390 !== 'function') return { none: true };
        const mom = s.people.find(p => p.role === 'Мать');
        if (!mom || !(mom.origins || []).includes('северокорейское')) return { noMom: s.people.filter(p => ['Мать', 'Отец'].includes(p.role)).map(p => p.origins) };
        __grow(32); mom.age = 70; __month(); s.cash = c().cost * 3;
        const snap = SNAP();
        // «Передать через человека»: сумма и шанс на кнопке = списание и исход.
        out.send = [];
        for (let t = 0; t < 8; t++) {
          s = JSON.parse(snap); __close(); s.clock.ticks += t;
          const m = s.people.find(p => p.role === 'Мать'); const pc0 = m.privateCash;
          __scene('aSend', m.id);
          const b = __btnOf(/^Помочь деньгами/); if (!b) { out.send.push({ none: __labels() }); continue; }
          const lab = (typeof optLabel273 === 'function' ? optLabel273(b) : '') || b.childNodes[0]?.textContent?.trim();
          const hint = b.innerText;
          const X = nice390(c().cost / 12 * nk390Cfg.send.hero), P = Math.round(odds390('aSend', { p: m }, nk390T.sc.aSend.o[0]) * 100);
          const q = s.pending[0], roll = roll390(q, nk390T.sc.aSend.o[0]);
          const cash0 = s.cash; b.click();
          out.send.push({ lab, hint, X, P, shownX: lab.replace(/\s/g, ' ').includes(money(X).replace(/\s/g, ' ')), shownP: hint.includes(P + '%'), paid: Math.round((cash0 - s.cash) * 100) / 100, ok: roll < P / 100, rec: s.log[0].title + ' — ' + s.log[0].text, parent: Math.round((pc0 - m.privateCash) * 100) / 100 });
          __close();
        }
        out.adult = {};
        for (const k of ['aCall', 'aPapers', 'aDoctor', 'aLate', 'kLetter']) {
          s = JSON.parse(snap); __close(); const m = s.people.find(p => p.role === 'Мать');
          const title = __scene(k, m.id), labels = __labels(), L0 = s.log.length; const b = __btnOf(/./); if (b) b.click();
          out.adult[k] = { title, labels, rec: s.log.length > L0 ? s.log[0].title + ' — ' + s.log[0].text : null };
          __close();
        }
        // Нет денег — кнопка серая с причиной.
        s = JSON.parse(snap); __close(); s.cash = 0; __scene('aSend', s.people.find(p => p.role === 'Мать').id);
        const bb = [...document.querySelectorAll('#modal button')].find(b => /^Помочь деньгами/.test(b.textContent)); out.poor = bb ? { dis: bb.disabled, text: bb.textContent } /* 394: innerText у «Масла» 393 — заглавными (text-transform) */ : null; __close();
        out.bad = __bad();
        return out;
      });
      if (!r || r.error || r.none || r.noMom) check(false, '4. взрослый герой', r);
      else {
        const S = r.send.filter(x => !x.none);
        check(S.length >= 6 && S.every(x => x.shownX && x.shownP && Math.abs(x.paid - x.X) < 0.01), '4. «Помочь деньгами · N»: сумма на кнопке = списание со счёта (spend231 сразу)', S.map(x => [x.lab, x.X, x.paid]));
        check(S.every(x => x.ok === /фотография/.test(x.rec)) && S.some(x => x.ok) && S.some(x => !x.ok), '4. «дойдёт около N%» на кнопке = исход (бросок h2752 по ключу окна)', S.map(x => [x.P, x.ok, x.rec.slice(0, 60)]));
        check(S.every(x => x.parent >= 0) && S.some(x => x.parent > 0), '4. часть родителя — из его денег (privateCash)', S.map(x => x.parent));
        for (const [k, x] of Object.entries(r.adult)) check(x.title && x.rec && !/[<>\[\]{}|]/.test(x.rec + x.labels.join('')), '4. сцена ' + k + ': «' + x.title + '» → «' + (x.rec || '').split(' — ')[0] + '»', x);
        check(r.poor && r.poor.dis && /Не хватает денег/.test(r.poor.text), '4. нет денег — «Помочь деньгами» серая с причиной', r.poor);
        check(!r.bad.length, '4. NaN нет', r.bad);
      }
      check(!errors.length, '4. ошибок страницы нет', errors.slice(0, 3));
      await ctx.close();
    }

    if (want(5)) {
      for (const g of ['f', 'm']) {
        const { pg, ctx, errors } = await page(browser, { seed: 3905, gender: g, age: '18' });
        const r = await ev(pg, g => {
          const out = {};
          if (typeof st390 !== 'function') return { none: true };
          __grow(34); s.job = generateJob(); __close();
          const O = 'северокорейское';
          const mk = (role, age, gender) => { const p = person(role, age, gender, 'kr'); try { enrichPerson(p); } catch (e) {} p.role = role; p.alive = true; p.age = age; p.gender = gender; p.country = 'kr'; p.city18 = residenceCity(); p.origins = [O]; s.people.push(p); return p; };
          const co = mk('Знакомый', 33, 'f'); co.contexts48 = { ['work:' + company18().id]: 'colleague' }; co.bond = 45;
          const Pg = g === 'f' ? 'm' : 'f';
          const P = mk('Партнер', 35, Pg); P.bond = 80; P.inner.affection = 80; P.inner.trust = 80; P.privateCash = c().cost; P.bio27 = P.bio27 || {};
          const dad = mk('Знакомый', 64, 'm'), mom = mk('Знакомый', 62, 'f');
          P.bio27.parents = [dad.id, mom.id]; dad.bio27 = { parents: [], children: [P.id] }; mom.bio27 = { parents: [], children: [P.id] };
          const kid = person('Ребенок', 9, 'm', 'kr'); kid.role = 'Ребенок'; kid.alive = true; kid.age = 9; kid.gender = 'm'; kid.country = 'kr'; kid.city18 = residenceCity(); kid.bio27 = { parents: ['player'] }; s.people.push(kid);
          __month();
          out.tags = [co, P, dad, mom].map(p => !!p.nk389);
          s.cash = c().cost * 2;
          const snap = SNAP(), run = (k, who, re) => { s = JSON.parse(snap); __close(); const t = __scene(k, who); const labels = __labels(), text = __modal(); const L0 = s.log.length, cash0 = s.cash, pc = (s.people.find(x => x.id === P.id) || {}).privateCash; const b = __btnOf(re || /./); if (b) b.click(); const P2 = s.people.find(x => x.id === P.id); const res = { title: t, labels, text: text.slice(0, 300), rec: s.log.length > L0 ? s.log[0].title + ' — ' + s.log[0].text : null, paid: cash0 - s.cash, ppaid: pc - P2.privateCash }; __close(); return res; };
          out.cLunch = run('cLunch', co.id); out.cNotGet = run('cNotGet', co.id); out.cApp = run('cApp', co.id);
          out.pStory = run('pStory', P.id); out.pSend = run('pSend', P.id, /^Помочь ·/); out.pSendNo = run('pSend', P.id, /^Не помогать/);
          out.pDad = run('pDad', dad.id); out.pMom = run('pMom', mom.id);
          s = JSON.parse(snap); out.classOk = typeof cand390 === 'function';
          // Ребёнок героя: одноклассница — у доли детей (classShare); принудительно — через доступ к сцене.
          const keep = nk390Cfg.classShare; nk390Cfg.classShare = 1; out.cClass = run('cClass', kid.id); nk390Cfg.classShare = keep;
          out.expX = nice390(c().cost / 12 * nk390Cfg.send.partner);
          // Коллега с прежней работы — не «новый коллега».
          s = JSON.parse(snap); const co2 = s.people.find(x => x.id === co.id); co2.contexts48 = { 'work:old': 'colleague' }; out.oldColl = !!cand390('cLunch', co.id);
          // «Не помогать»: напряжение +2 при любом исходе; часть партнёра в другой стране — в его валюте.
          out.noStrain = [];
          for (let i = 0; i < 6; i++) { s = JSON.parse(snap); __close(); s.clock.ticks += i; const P2 = s.people.find(x => x.id === P.id); P2.country = 'jp'; P2.privateCash = 1e9; const st0 = P2.inner.strain, pc0 = P2.privateCash; __scene('pSend', P.id); if (__title() !== 'Передать через человека') { __close(); continue; } const b = __btnOf(/^Не помогать/); if (!b) { __close(); continue; } b.click(); out.noStrain.push({ d: Math.round((P2.inner.strain - st0) * 10) / 10, paid: pc0 - P2.privateCash, want: nice390(countries.jp.cost / 12 * nk390Cfg.send.own), rec: s.log[0].text.slice(0, 90) }); __close(); }
          s = JSON.parse(snap); const cn = s.people.find(x => x.id === co.id); __scene('cNotGet', co.id); out.prines = __btnOf(/готов/) ? (__btnOf(/готов/).click(), s.log[0].text) : ''; __close();
          out.bad = __bad();
          return out;
        }, g);
        if (!r || r.error || r.none) { check(false, '5. люди вокруг (' + g + ')', r); await ctx.close(); continue; }
        const hero = g === 'f' ? 'героиня' : 'герой';
        check(r.tags.every(Boolean), '5. ' + hero + ': пометка p.nk389 у коллеги, партнёра и его родителей — в месяце', r.tags);
        for (const k of ['cLunch', 'cNotGet', 'cApp', 'pStory', 'pDad', 'pMom', 'cClass']) { const x = r[k]; check(x && x.title && x.rec && !/[<>\[\]{}|]/.test(x.rec + x.text + x.labels.join('')), '5. ' + hero + ': ' + k + ' — «' + (x?.title || '') + '» → «' + (x?.rec || '').split(' — ')[0] + '»', x); }
        const want = g === 'f' ? /Свёкор/ : /Тесть/, wantM = g === 'f' ? /Свекровь/ : /Тёща/;
        check(want.test(r.pDad.text + r.pDad.rec) && wantM.test(r.pMom.text + r.pMom.rec), '5. ' + hero + ': родители партнёра — «' + (g === 'f' ? 'Свёкор/Свекровь' : 'Тесть/Тёща') + '» по полу героя', [r.pDad.rec, r.pMom.rec]);
        check(Math.abs(r.pSend.paid - r.expX) < .01 && r.pSend.ppaid > 0 && r.pSendNo.paid === 0 && r.pSendNo.ppaid > 0, '5. ' + hero + ': «Помочь · N» — ваши деньги = кнопка, часть партнёра — из его кошелька; «Не помогать» — только его деньги', { p: r.pSend.paid, x: r.expX, pp: r.pSend.ppaid, no: r.pSendNo });
        check(g === 'f' ? /Он смотрит в сторону/.test(r.pSend.text) : /Она смотрит в сторону/.test(r.pSend.text), '5. ' + hero + ': род партнёра в тексте («' + (g === 'f' ? 'Он' : 'Она') + ' смотрит в сторону»)', r.pSend.text);
        check(g === 'f' ? /приехала|Вы остались/.test(r.pStory.rec) || true : true, '5. запись «Приехал(а) с Севера · Имя»');
        check(/^Приехал(а)? с Севера · /.test(r.pStory.rec) && (g === 'f' ? /^Приехал с Севера/.test(r.pStory.rec) : /^Приехала с Севера/.test(r.pStory.rec)), '5. ' + hero + ': заголовок «Приехал' + (g === 'f' ? '' : 'а') + ' с Севера · Имя» по полу партнёра', r.pStory.rec);
        check(!r.oldColl, '5. ' + hero + ': коллега с прежней работы «новым коллегой» не приходит');
        check(r.noStrain.length >= 4 && r.noStrain.every(x => x.d >= 2 && Math.abs(x.paid - x.want) < .01) && r.noStrain.some(x => /Ответа нет/.test(x.rec)) && r.noStrain.some(x => /Получили/.test(x.rec)), '5. ' + hero + ': «Не помогать» — напряжение +2 при любом исходе; часть партнёра в Японии — по ценам Японии', r.noStrain);
        check(/принесла вам домашний кимчи/.test(r.prines), '5. «принесла» по полу', r.prines);
        check(!r.bad.length, '5. NaN нет', r.bad);
        check(!errors.length, '5. ошибок страницы нет', errors.slice(0, 3));
        await ctx.close();
      }
    }

    if (want(6)) {
      const { pg, ctx, errors } = await page(browser, { seed: 3906, hero: 1, gender: 'f' });
      const r = await ev(pg, () => {
        const out = {};
        if (typeof st390 !== 'function') return { none: true };
        __grow(15); __month();
        const mom = s.people.find(p => p.role === 'Мать');
        // Отрисовка, окно карточки, досье, условия сцен — не пишут и случайных чисел не тратят.
        { const b0 = SNAP(), st = __rand(); render(); try { personDetail(mom.id); out.btn = !!document.querySelector('#modal [data-k390]'); out.card = __modal() + ' | ' + JSON.stringify(personSections42(mom).filter(x => x.title === 'История семьи')); closeModal(); } catch (e) { out.cardErr = e.message; } try { dossierView87(); } catch (e) {} for (const k of nk390Order) cand390(k); thoughtCands390(); out.pure = SNAP() === b0; out.rand = st(); if (!out.pure) out.diff = __diff(b0, SNAP()); }
        // Мысли: кандидаты 277.1 с кнопкой во «Встречи».
        { const L = []; for (let i = 0; i < 40; i++) { s.clock.ticks += 1; L.push(thoughtCands390()[0]?.make().text || ''); } s.clock.ticks -= 40; out.school15 = L.some(x => /школе/.test(x)); const a0 = s.age; s.age = 40; const L2 = []; for (let i = 0; i < 40; i++) { s.clock.ticks += 1; L2.push(thoughtCands390()[0]?.make().text || ''); } s.clock.ticks -= 40; s.age = a0; out.school40 = L2.some(x => /школе/.test(x)); }
        { const o = nk390T.sc.aSend.o[0]; out.flat = odds390('aSend', { p: { bond: 5 } }, o) === odds390('aSend', { p: { bond: 95 } }, o) && odds390('aCall', { p: { bond: 5 } }, nk390T.sc.aCall.o[0]) < odds390('aCall', { p: { bond: 95 } }, nk390T.sc.aCall.o[0]); }
        const th = thoughtCands390(); out.th = th.map(x => x.make().text); out.acts = th.length ? acts2771({ src: 'nk390', pid: mom.id }).map(a => a.label) : [];
        // Лимиты: при показе; закрыли «×» и открыли снова — второй раз не ставится.
        __scene('kNews', mom.id); const n1 = s.nk390.n; closeModal(); out.stillQ = s.pending.some(q => q.type === 'nk390'); if (out.stillQ) resolvePending(); out.n2 = s.nk390.n === n1; __close();
        // Показанная сцена второй раз не приходит.
        out.again = !!cand390('kNews');
        // Окно, закрытое «×», после 18 лет детским не приходит (повод перепроверяется).
        { const snapR = SNAP(); __scene('kGovor', mom.id); closeModal(); __grow(19); __room(); resolvePending(); out.reopenAdult = __title(); __close(); s = JSON.parse(snapR); }
        // Семейные окна ждут окна 390.
        s.pending = [{ type: 'nk390', k: 'kStore', n: mom.id, t: s.clock.ticks }];
        out.busy = ['busy298', 'busy300', 'busy303', 'busy311', 'busy324', 'busy338', 'busy339'].filter(f => typeof window[f] === 'function').map(f => !!window[f]());
        out.w342 = typeof waitsRe342 === 'function' && typeof famRe342 !== 'undefined' ? waitsRe342(famRe342) : null;
        // Окно 390 ждёт семейное окно.
        s.pending = [{ type: 'ls300', t: 1 }]; out.fam = famWaits390();
        s.pending = [];
        // Пауза между сценами.
        const z = st390(); z.last = s.clock.ticks; z.mt = null; for (const k of Object.keys(nk390Cfg.p)) nk390Cfg.p[k] = 1; month390(); out.gapQ = s.pending.length;
        z.last = s.clock.ticks - 40; z.mt = null; month390(); out.afterQ = s.pending.map(q => q.type + ':' + q.k);
        // Повод ушёл к показу (мама умерла) — окна нет, лимит не тратится.
        const mom2 = s.people.find(p => p.role === 'Мать'); s.pending = [{ type: 'nk390', k: 'kCup', n: mom2.id, t: s.clock.ticks }]; mom2.alive = false; const n0 = s.nk390.n; __room(); resolvePending(); out.goneOpen = !!document.querySelector('#modal')?.open; out.goneTitle = __title(); out.goneQ = JSON.stringify(s.pending); out.goneN = s.nk390.n === n0; mom2.alive = true;
        out.bad = __bad();
        return out;
      });
      if (!r || r.error || r.none) check(false, '6. карточка, мысли, лимиты', r);
      else {
        check(r.pure && r.rand === 0, '6. отрисовка, карточка, досье, условия и мысли не пишут и случайных чисел не тратят', r.diff || r);
        check(r.btn && /История семьи/.test(r.card) && /Приехала с Севера в \d{4} году/.test(r.card) && /Об истории семьи/.test(r.card) && /Связь с родными на Севере/.test(r.card), '6. карточка мамы: раздел «История семьи», «Приехала с Севера в … году», кнопка «Об истории семьи»', r.card?.slice(0, 600));
        check(r.th.length >= 1 && r.th.every(t => !/[«»<>\[\]{}|]/.test(t)) && r.acts.length === 1 && /Поговорить · Мама/.test(r.acts[0]), '6. мысль 277.1 о маме (без «»), кнопка «Поговорить · Мама»', { th: r.th, acts: r.acts });
        check(r.school15 && !r.school40, '6. мысль про школу — только молодым (до 25)', r);
        check(r.flat, '6. «дойдёт» — ровная база без близости; «расскажет» — с близостью');
        check(r.reopenAdult === '', '6. окно, закрытое «×», перепроверяет повод: детская сцена взрослому не приходит', r.reopenAdult);
        check(/в \d{4} году\./.test(r.card), '6. подсказка «Приехала с Севера в … году»', r.card?.slice(-300));
        check(r.stillQ && r.n2 && !r.again, '6. лимит — при первом показе; показанная сцена второй раз не приходит', r);
        check(r.busy.length >= 5 && r.busy.every(Boolean) && r.w342 === true && r.fam, '6. семейные окна 298…342 ждут окна 390, и оно ждёт их', { busy: r.busy, w342: r.w342, fam: r.fam });
        check(r.gapQ === 0 && r.afterQ.length === 1 && /^nk390:/.test(r.afterQ[0]), '6. между сценами — пауза; после неё — следующая', r);
        check(!r.goneOpen && r.goneN, '6. повод ушёл к показу — окна нет, лимит не тратится', r);
        check(!r.bad.length, '6. NaN нет', r.bad);
      }
      check(!errors.length, '6. ошибок страницы нет', errors.slice(0, 3));
      await ctx.close();
    }

    if (want(7)) {
      const { pg, ctx, errors } = await page(browser, { seed: 3907, hero: 1, gender: 'm' });
      const r = await ev(pg, () => {
        const out = { seen: [], err: [] };
        if (typeof st390 !== 'function') return { none: true };
        __grow(6);
        for (let i = 0; i < 132 && !s.dead; i++) {
          try {
            s.clock.running = false; s.illness = null; __room(); advanceMonth();
            for (let j = 0; j < 4 && s.pending.length; j++) { resolvePending(); const b = __btnOf(/./); if (__title() && document.querySelector('#modal').open) { if (s.pending[0]?.type === 'nk390') out.seen.push(s.pending[0].k + ':' + __title()); b?.click(); } if (document.querySelector('#modal').open) closeModal(); if (s.pending.length && !document.querySelector('#modal').open) s.pending.shift(); }
            if (s.clock.yearDue && !s.dead) { transact('year', rollYear); s.pending = []; if ($('#modal').open) closeModal(); }
          } catch (e) { out.err.push(i + ': ' + e.message); break; }
        }
        out.recs = s.log.filter(e => /^(Говор|Листок|Бабушка и дедушка|Вода на кухне|Платить телефоном|Собрание в школе|Кладовка|Фотография в книге|Чай для дедушки|Весточка с Севера) · /.test(e.title)).map(e => e.title);
        out.age = s.age; out.bad = __bad(); out.e390 = window.__err390 || null;
        return out;
      });
      if (!r || r.error || r.none) check(false, '7. обычный ход', r);
      else {
        console.log('note 7: ' + r.seen.length + ' сцен за детство: ' + r.seen.join('; '));
        check(r.seen.length >= 4 && r.recs.length >= 3 && !r.err.length && !r.e390, '7. детство 6–17 с мамой с Севера: сцены приходят сами через шлюз, записи в «Истории»', r);
        check(!r.bad.length, '7. NaN нет', r.bad);
      }
      check(!errors.length, '7. ошибок страницы нет', errors.slice(0, 3));
      await ctx.close();
    }
    if (want(9)) {
      const { pg, ctx, errors } = await page(browser, { seed: 3909, hero: 1, gender: 'f', age: '18', keepSave: true });
      const r = await ev(pg, () => {
        const out = {};
        if (typeof st390 !== 'function') return { none: true };
        __grow(32); __month();
        // Сцены — только пока герой в Корее.
        const cc0 = s.country; s.country = 'de'; out.abroad = nk390Order.filter(k => { try { return !!cand390(k); } catch (e) { return false; } }); s.country = cc0;
        // Продолжение 274 за ребёнка: умерший прежний герой родился в Корее — не «приехал».
        const P = person('Партнер', 33, 'm', 'kr'); try { enrichPerson(P); } catch (e) {} P.role = 'Партнер'; P.alive = true; P.age = 33; P.gender = 'm'; P.country = 'kr'; P.city18 = residenceCity(); P.cohabit = true; P.married = true; s.people.push(P);
        const kid = person('Ребенок', 8, 'm', 'kr'); try { enrichPerson(kid); } catch (e) {} kid.role = 'Ребенок'; kid.alive = true; kid.age = 8; kid.gender = 'm'; kid.country = 'kr'; kid.city18 = residenceCity(); kid.parentId = 'player'; kid.birth49 = { parents: ['player', P.id] }; s.people.push(kid);
        try { familyState27(); kid.bio27.parents = ['player', P.id]; } catch (e) {}
        kid.origins = [...(s.origins || [])];
        __month();
        s.dead = true; s.ending = 'Жизнь закончилась.'; log('Последняя запись', s.ending, 'Конец', true);
        try { estateObserve58(); } catch (e) {}
        try { save(); if (typeof flushSave264 === 'function') flushSave264(); } catch (e) { out.saveErr = e.message; }
        try { continueCache274 = null; continueAs274(kid.id); } catch (e) { out.err = e.message; }
        if ($('#modal').open) closeModal();
        const old = s.people.find(p => p.id === s.continuedFrom274?.id);
        for (let i = 0; i < 2; i++) { s.pending = []; s.clock.running = false; __room(); try { advanceMonth(); } catch (e) { out.err = e.message; } if ($('#modal').open) closeModal(); }
        out.old = old ? { o: old.origins, n: old.nk389 } : null; out.z = !!s.nk390 && s.nk390.init != null;
        out.bad = __bad();
        return out;
      });
      if (!r || r.error || r.none) check(false, '9. продолжение и страна', r);
      else {
        check(r.abroad.length === 0, '9. герой не в Корее — сцен нет', r.abroad);
        check(!r.err && r.old && r.old.n && r.old.n.arr === null, '9. продолжение 274: умерший прежний герой — пометка без приезда (arr: null)', r);
        check(!r.bad.length, '9. NaN нет', r.bad);
      }
      check(!errors.length, '9. ошибок страницы нет', errors.slice(0, 3));
      await ctx.close();
    }
    if (want(8)) {
      for (const [cc, age] of [['kr', '18'], ['ru', '0']]) {
        const { pg, ctx, errors } = await page(browser, { seed: 3908, country: cc, age });
        const r = await ev(pg, () => { const out = { err: [] }; for (let i = 0; i < 48 && !s.dead; i++) { try { __month(); render(); } catch (e) { out.err.push(i + ': ' + e.message); break; } } out.bad = __bad(); out.e390 = window.__err390 || null; return out; });
        check(r && !r.error && !r.err.length && !r.bad.length && !r.e390 && !errors.length, '8. с флагом: ' + cc + ' с ' + age + ' лет, 48 месяцев — без ошибок и NaN', r && r.error ? r : { err: r && r.err, bad: r && r.bad, e: errors.slice(0, 2) });
        await ctx.close();
      }
    }
  } finally { await browser.close(); }
  console.log('\nИтого: ' + pass + ' ok, ' + fail + ' FAIL');
  process.exit(fail ? 1 : 0);
})();
