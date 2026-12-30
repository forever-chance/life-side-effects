// Проверки сборки 365 «Новая страна: подготовка» — следующая страна (Кения, ke) заводится данными, без правок кода и тестов.
//   node tools/verify365_prep.js            — с индексом цен 294 (раздел 6)
//   INF=off node tools/verify365_prep.js    — без индекса
//   BASE=1 — index.html, правленые файлы игры и инструменты из REF (по умолчанию e0ef0565 — сборка 364): падает.
//   ONLY=0,1,…,6 — только эти разделы.
// Разделы:
// 0 — подключение: ?v=365 у правленых файлов, кэш 317.129, CHANGES-365, CLAUDE.md, release-suite, text_audit, без lookbehind;
// 1 — реестр: общий хук window.__pendingCountries (и прежний __pending360), группа dossierArt вместо списка в dossier87;
//     игра грузится в vm, когда в реестре заводится новая страна без данных (ke, ready:false) — ни одной ошибки;
// 2 — паспорт: CC=kz — «нет» 0 (сознательные пропуски — «не нужно» / «решить»), списки кодов в коде — по правилу; --check-new
//     у kz — выход 0, у ke (кода нет) — выход 1 с дырами; шаблон ke: культура со сборщиками, fields/form у массивов
//     (marketBaselines98 — машина и щенок), строки «список в коде», ключ ke (не kz);
// 3 — тесты без литерала 'kz' в исключениях и без «KNOWN.length ===»: tools/lib/countries.js — ORIG25, NEW, isNew;
// 4 — запасной перелёт: Германия → Боровое по координатам места (не 850 €); ближние (Россия → Боровое 250 €),
//     Россия ↔ Америка (1200 €), внутри страны (50 €) и места с городом в cityCoordinates173 — как были;
// 5 — проба «семья из 4» — любой CC, цель 0,147·T^1,5, подбор nu (FIT=1); verify27585 §5 — запись раскрытия среди новых;
// 6 — браузер: новая страна в реестре без данных (ke, ready:false) не меняет жизнь ru 24 мес. (JSON.stringify(s) побайтово),
//     __pendingCountries=['kz'] — Казахстана нет в выборе страны.
'use strict';
const fs = require('fs'), path = require('path'), cp = require('child_process'), vm = require('vm');
const ROOT = path.resolve(__dirname, '..');
const ORD = require('./order_check');
const BASE = process.env.BASE === '1', REF = process.env.REF || 'e0ef0565', INF = process.env.INF || '';
const ONLY = process.env.ONLY ? new Set(process.env.ONLY.split(',')) : null, on = n => !ONLY || ONLY.has(String(n));
const CHANGED = ['countries-registry.js', 'dossier87.js', 'fixes364.js'];
const TOOLS = ['tools/country_passport.js', 'tools/lib/countries.js', 'tools/probe360_family.js', 'tools/verify27585_secrets.js'];
const git = f => { try { return cp.execSync('git show ' + REF + ':' + f, { cwd: ROOT, stdio: ['ignore', 'pipe', 'ignore'], maxBuffer: 1 << 28 }).toString(); } catch (e) { return null; } };
const local = f => fs.existsSync(path.join(ROOT, f)) ? fs.readFileSync(path.join(ROOT, f), 'utf8') : null;
const rd = f => BASE && (CHANGED.includes(f) || TOOLS.includes(f) || f === 'index.html') ? git(f) : local(f);
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 1200) : '')); };
const note = t => console.log('note ' + t);
const sh = (cmd, env = {}) => { try { return { ok: true, out: cp.execSync(cmd, { cwd: ROOT, env: { ...process.env, ...env }, stdio: ['ignore', 'pipe', 'pipe'], maxBuffer: 1 << 27 }).toString() }; } catch (e) { return { ok: false, code: e.status, out: String(e.stdout || '') + String(e.stderr || '') }; } };
// инструменты из REF (BASE) — во временной папке рядом с игрой
let TOOLDIR = path.join(ROOT, 'tools');
if (BASE) {
  TOOLDIR = fs.mkdtempSync(path.join(ROOT, 'tools', '.b365-'));
  fs.mkdirSync(path.join(TOOLDIR, 'lib'));
  for (const f of ['country_passport.js', 'lib/countries.js', 'lib/countries.py']) { const t = git('tools/' + f); if (t != null) fs.writeFileSync(path.join(TOOLDIR, f), t.replace(/path\.resolve\(__dirname, '\.\.'\)/g, JSON.stringify(ROOT)).replace(/path\.resolve\(__dirname, '\.\.', '\.\.', 'countries-registry\.js'\)/, JSON.stringify(path.join(ROOT, 'countries-registry.js')))); }
  process.on('exit', () => { try { fs.rmSync(TOOLDIR, { recursive: true, force: true }); } catch (e) {} });
}
const passportCmd = 'node ' + JSON.stringify(path.join(TOOLDIR, 'country_passport.js'));
// игра в vm (как country_passport.js): файлы по порядку index.html, реестр — можно подменить
function stub() { const f = function () { return P; }; const P = new Proxy(f, { get(t, k) { if (k === Symbol.toPrimitive) return () => ''; if (k === 'then') return undefined; if (k === 'length') return 0; return P; }, set() { return true; }, apply() { return P; }, construct() { return P; }, has() { return true; } }); return P; }
function loadGame(over = {}, win = {}) {
  const files = ORD.scripts(rd('index.html') || '');
  const ls = new Map(), lsObj = { getItem: k => ls.has(k) ? ls.get(k) : null, setItem: (k, v) => ls.set(k, String(v)), removeItem: k => ls.delete(k), key: i => [...ls.keys()][i] ?? null, get length() { return ls.size; }, clear: () => ls.clear() };
  const quiet = { log() {}, warn() {}, error() {}, info() {}, debug() {} };
  const g = Object.assign({ Element: class Element {}, console: quiet, setTimeout: () => 0, clearTimeout() {}, setInterval: () => 0, clearInterval() {}, requestAnimationFrame: () => 0, queueMicrotask() {}, Math, Date, JSON, Promise, Intl, TextEncoder, TextDecoder, structuredClone, document: stub(), navigator: { userAgent: 'node', language: 'ru', storage: {}, webdriver: true }, location: { href: 'http://x/', search: '', hash: '', reload() {} }, localStorage: lsObj, sessionStorage: lsObj, addEventListener() {}, removeEventListener() {}, MutationObserver: function () { this.observe = () => {}; this.disconnect = () => {}; }, ResizeObserver: function () { this.observe = () => {}; this.disconnect = () => {}; } /* 396: файлы «Масла» 393 ставят MutationObserver при загрузке */ }, win);
  g.window = g; g.self = g; g.globalThis = g;
  const ctx = vm.createContext(g), errs = [];
  for (const f of files) { const t = over[f] != null ? over[f] : (CHANGED.includes(f) ? rd(f) : local(f)); if (t == null) { errs.push(f + ': нет'); continue; } try { vm.runInContext(t, ctx, { filename: f, timeout: 30000 }); } catch (e) { errs.push(f + ': ' + String(e.message).slice(0, 120)); } }
  return { ev: x => { try { return vm.runInContext(x, ctx); } catch (e) { return 'ERR ' + e.message; } }, errs };
}
// реестр с новой страной ke (ready:false, без данных)
const withKe = reg => { /* 372: ke открыта — «новая страна без данных» теперь выдуманный код xn */ const t = String(reg || '').replace(/(const known = \[[^\]]*)\];/, "$1,'xn'];"); const i = t.indexOf('\n };'); return i < 0 ? t : t.slice(0, i) + ",\n  xn:{lang:'sw',currency:'KSh',region:'africa',nameStyle:'one',script:'latn',ready:false}" + t.slice(i); };
const NEWCC = 'xn';

(async () => {
  console.log((BASE ? 'BASE: index.html, правленые файлы и инструменты из ' + REF : 'код: 365') + (INF === 'off' ? ' · INF=off' : ' · с индексом'));
  // ---------- 0. Подключение ----------
  if (on(0)) {
    const INDEX = rd('index.html') || '';
    const bad = CHANGED.filter(f => !new RegExp('src="' + f.replace(/\./g, '\\.') + '\\?v=(36[5-9]|3[7-9]\\d|[4-9]\\d\\d)"').test(INDEX)); /* 366: или новее */
    check(!bad.length, '0. ?v=365 у правленых файлов игры (' + CHANGED.join(', ') + ')', bad);
    check(!BASE && /life-offline-317\.(129|1[3-9]\d|[2-9]\d\d)'/.test(local('offline-worker.js') || ''), '0. кэш life-offline-317.129');
    check(!BASE && !!local('CHANGES-365.txt'), '0. CHANGES-365.txt');
    const claude = local('docs/CLAUDE-full.md') || '';
    check(!BASE && /Текущая сборка — (3(6[5-9]|[7-9]\d)|[45]\d\d)/.test(claude.slice(0, 600)) /* 366: наверху уже следующая; 370: и после 369 */ && /Новая страна: подготовка с 365/.test(claude) && /verify_newcountry/.test(claude) && /probe360_family/.test(claude), '0. CLAUDE.md: 365 наверху и раздел «Новая страна: подготовка» (verify_newcountry, подбор nu)');
    const rs = local('docs/handoff/release-suite.sh') || '';
    check(!BASE && /verify365_prep/.test(rs) && /verify_newcountry/.test(rs) && /check-new/.test(rs), '0. release-suite: verify365_prep, verify_newcountry CC=kz, паспорт --check-new');
    const look = CHANGED.filter(f => /\(\?<[=!]/.test(rd(f) || ''));
    check(!look.length, '0. без lookbehind', look);
    const ta = BASE ? { ok: false, out: '' } : sh('python3 tools/text_audit.py');
    check(!BASE && ta.ok, '0. text_audit.py — без ошибок', ta.out.slice(-500));
  }
  // ---------- 1. Реестр ----------
  if (on(1)) {
    const reg = rd('countries-registry.js') || '';
    const run = win => { const c = vm.createContext({ window: win, navigator: { webdriver: true } }); try { vm.runInContext(reg + ';this.R=countryRegistry356;this.of=countriesOf;', c); } catch (e) { return null; } return c; };
    const a = run({ __pendingCountries: ['kz'] }), b = run({ __pending360: ['kz'] }), n = run({});
    check(a && !a.of().includes('kz') && a.R.meta.kz.ready === false && a.of().length === n.of().length - 1, '1. window.__pendingCountries = [\'kz\'] — страна снова не готова (под webdriver)', a && a.of());
    check(b && !b.of().includes('kz') && n && n.of().includes('kz'), '1. прежний __pending360 работает, как был');
    const c0 = vm.createContext({ window: { __pendingCountries: ['kz'] }, navigator: { webdriver: false } }); vm.runInContext(reg + ';this.of=countriesOf;', c0);
    check(c0.of().includes('kz'), '1. в игре (без webdriver) хук не действует');
    const orig = require('./lib/countries').ORIG25 || 'nl rs ru us br jp fr es de uk ca kr cn mx it au tr za th no in id eg ma pl'.split(' ');
    check(n && n.R.groups.dossierArt && n.R.groups.dossierArt.join() === orig.concat('kz ke ar ae ph pe ng jm mn nz sg tz np'.split(' ')).join() && /countriesOf\('dossierArt'\)/.test(rd('dossier87.js') || ''), '1. картинки досье — группа реестра dossierArt (25 исходных и 13 новых), dossier87 читает её');
    const fileArt = fs.readdirSync(path.join(ROOT, 'dossier-art114')).filter(f => /-modest\.webp$/.test(f)).map(f => f.split('-')[0]).sort().join();
    check(n && n.R.groups.dossierArt && n.R.groups.dossierArt.slice().sort().join() === fileArt, '1. dossierArt = страны с картинками в dossier-art114/');
    const G = loadGame({ 'countries-registry.js': withKe(reg) });
    check(!G.errs.length && G.ev("countryRegistry356.known.includes('xn')") === true && G.ev("countriesOf().includes('xn')") === false && G.ev("countryHidden357('xn')") === true && G.ev('countriesOf().length') === require('./lib/countries').ALL.length,
      '1. новая страна в реестре без данных (xn, ready:false): игра грузится без ошибок, ke скрыта, готовых стран столько же', G.errs.slice(0, 4));
    check(G.ev("dossierArt114('xn', true)") === '', '1. досье новой страны без картинок — без картинки, без ошибки', G.ev("dossierArt114('xn', true)"));
  }
  // ---------- 2. Паспорт ----------
  if (on(2)) {
    const p = sh(passportCmd, { CC: 'kz' });
    const no = (p.out.match(/нет (\d+)/) || [])[1];
    check(p.ok && no === '0' && /не нужно \d+/.test(p.out) && /решить \d+/.test(p.out), '2. паспорт CC=kz: «нет» 0 — сознательные пропуски новой страны «не нужно» и «решить»', p.out.split('\n').slice(0, 3).join(' | '));
    check(/ukVisa106 [^\n]*по правилу/.test(p.out) && /world329 [^\n]*по правилу/.test(p.out) && !/dossier87\.js:\d+/.test(p.out.split('Списки кодов')[1] || ''), '2. списки кодов в коде: визы — по правилу (passport357), кухни world329 — по правилу, dossier87 — больше не список');
    const k = sh(passportCmd + ' --check-new', { CC: 'kz' });
    check(k.ok && /дыр нет/.test(k.out), '2. --check-new у kz — выход 0', k.out.slice(-400));
    const e = sh(passportCmd + ' --check-new', { CC: NEWCC }); /* 372: ke открыта (выход 0) — дыры показывает выдуманная xn */
    check(!e.ok && e.code === 1 && /^ДЫРА xn /m.test(e.out) && /ДЫРА xn filmCatalog269/.test(e.out) && (/ДЫРА xn visas86\.js:\d+ ukVisa106/.test(e.out) !== (() => { const t = local('country357-data.js') || '', i = t.indexOf('const passport357'), j = t.indexOf('const entry357'); return i >= 0 && t.slice(i, j > i ? j : undefined).includes('xn:'); })()) /* 366.1: дыра виз ke — ровно тогда, когда у ke нет строки passport357 */ && !/ДЫРА xn extraNames /.test(e.out), '2. --check-new у ke (кода нет): выход 1, дыры — данные и культура, визы (нужна строка passport357.ke); пропуски вроде extraNames — не дыра', e.out.slice(-600));
    const out = path.join(require('os').tmpdir(), 'tpl365-' + process.pid + '.json');
    const t = sh(passportCmd + ' --template ke --out=' + JSON.stringify(out));
    let T = null; try { T = JSON.parse(fs.readFileSync(out, 'utf8')); fs.unlinkSync(out); } catch (err) {}
    const R = T ? T.rows : {};
    const mb = R.marketBaselines98, cul = ['filmCatalog269 (origin)', 'catalog245.books (country)', 'catalog245.plays (country)', 'artists292 (cc)', 'businessCatalog253 (country)', 'theatres27528 (country)'];
    check(t.ok && T && mb && 'ke' in mb && !('kz' in mb) && Array.isArray(mb.fields) && /машина/.test(mb.fields[0]) && /щенок/.test(mb.fields[1]) && mb.form && Object.keys(mb.form).length === 2, '2. шаблон ke: ключ ke, marketBaselines98 — fields [машина, щенок] и анкета form', mb && { fields: mb.fields, keys: Object.keys(mb) });
    check(T && cul.every(c => R[c] && R[c].section === 'культура' && /films_csv|fixes362-data|concerts292_build|business362-data|org271_build/.test(R[c].tool) && R[c].build === 'Д3'), '2. шаблон: культура — фильмы, книги, пьесы, артисты, дело, театр — со сборщиком и Д3', T && cul.map(c => R[c] && [R[c].section, (R[c].tool || '').slice(0, 30)]));
    check(T && Object.keys(R).some(k => /^список в коде: visas86\.js:\d+ ukVisa106/.test(k)) && R['extraNames'] && R['extraNames'].status === 'не нужно' && R['resid305.clinpsych'] && R['resid305.clinpsych'].status === 'решить' /* 370: у ke строка интернатуры врача есть — «решить» теперь только у клинпсихолога */, '2. шаблон: строки «список в коде», статусы «не нужно» и «решить»');
    check(T && Object.values(R).filter(r => r.type === 'таблица').every(r => typeof r.tool === 'string' && r.tool) && Object.values(R).filter(r => r.doc).length > 150 && /facts\.json/.test(T._meta.facts || ''), '2. шаблон: у каждой строки — чем заполнять (tool), у большинства — комментарий таблицы (doc), правило анкеты facts.json');
    const old = sh(passportCmd + ' --check');
    check(old.ok, '2. --check (26 готовых) — как было, выход 0', old.out.slice(-300));
  }
  // ---------- 3. Тесты: страны из реестра ----------
  if (on(3)) {
    const C = require(path.join(TOOLDIR, 'lib', 'countries.js'));
    check(Array.isArray(C.ORIG25) && C.ORIG25.length === 25 && Array.isArray(C.NEW) && C.NEW.includes('kz') && typeof C.isNew === 'function' && C.isNew('kz') && !C.isNew('ru'), '3. tools/lib/countries.js: ORIG25, NEW, isNew');
    const files = fs.readdirSync(path.join(ROOT, 'tools')).filter(f => /^verify.*\.js$/.test(f) && !/^verify(35[78]|36[0-4])_|verify_newcountry|verify365/.test(f));
    const lit = files.filter(f => /c !== 'kz'|!== 'kz' \/\* 358|=== 'kz'\) continue|\[1\] !== 'kz'|p !== 'kz'/.test(rd('tools/' + f) || ''));
    const eq = files.filter(f => /KNOWN\.length \/\* 358/.test(rd('tools/' + f) || '') && /=== require\("\.\/lib\/countries"\)\.KNOWN\.length/.test(rd('tools/' + f) || ''));
    check(!lit.length && !eq.length, '3. тесты без исключений-литералов \'kz\' и без «=== KNOWN.length» (новая страна их не ломает)', { lit, eq });
    const r3 = ['verify356_registry.js', 'verify357_kz.js', 'verify360_kz.js', 'verify346_prof.js', 'verify2711_roots.js'].filter(f => /=== 26\b|C\.ALL\.length === 25\b|180 \+ \(require/.test(rd('tools/' + f) || ''));
    check(!r3.length, '3. счёт стран 25/26 и городов 180+7 — из реестра', r3);
  }
  // ---------- 4. Запасной перелёт ----------
  if (on(4)) {
    const G = loadGame();
    const q = (home, city, cc, place) => G.ev(`(()=>{s={country:'${home}',housing:{city:'${city}'},clock:{ticks:0}};residenceCity=()=>'${city}';return travelFare86('${cc}','${place}');})()`);
    const deB = q('de', 'Берлин', 'kz', 'Боровое'), deA = q('de', 'Берлин', 'kz', 'Алматы'), ruB = q('ru', 'Москва', 'kz', 'Боровое'), ruUs = q('ru', 'Москва', 'us', 'Аспен'), deDe = q('de', 'Берлин', 'de', 'Рюген'), deFr = q('de', 'Берлин', 'fr', 'Ницца');
    check(deB !== 850 && deB > 200 && deB < 600, '4. Германия → Боровое: по координатам места (' + deB + ' €, было 850)', deB);
    check(ruB === 250 && ruUs === 1200 && deDe === 50 && deFr === 250 && deA === 850, '4. ближние (Россия → Боровое 250), Россия → Америка 1200, внутри страны 50, внутри региона 250, город с координатами (Алматы — считает residentialFare173) — как были', { ruB, ruUs, deDe, deFr, deA });
    const resA = G.ev(`(()=>{s={country:'de',housing:{city:'Берлин'},clock:{ticks:0}};residenceCity=()=>'Берлин';return residentialFare173('kz','Алматы');})()`);
    check(deB < resA + 60, '4. Боровое не дороже Алматы (Германия → Алматы ' + resA + ' €)', [deB, resA]);
  }
  // ---------- 5. Проба и verify27585 ----------
  if (on(5)) {
    const pr = rd('tools/probe360_family.js') || '';
    check(/FIT === '1'|FIT === "1"/.test(pr) && /0?\.147 \* Math\.pow\(a\.T, 1\.5\)/.test(pr) && /inflation2943\.rows\[cc\]\.nu = window\.__nu360/.test(pr), '5. probe360_family: любой CC, цель 0,147·T^1,5, подбор nu (FIT=1)');
    const v85 = rd('tools/verify27585_secrets.js') || '';
    check(/s\.log\.slice\(0, 4\)\.find\(e => \/\^Секрет перестал быть секретом/.test(v85), '5. verify27585 §5: запись раскрытия — среди новых записей (при ярости и уходе за ней «Расставание»)');
  }
  // ---------- 6. Браузер ----------
  if (on(6)) {
    const { chromium } = require('playwright');
    const det = require('./det27567.js');
    const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml' };
    const browser = await chromium.launch();
    async function life({ ke = false, pending = false, months = 24 } = {}) {
      const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
      await ctx.addInitScript(([inf, pending]) => { if (inf === 'off') window.__inf294Off = true; if (pending) window.__pendingCountries = ['kz']; }, [INF, pending]);
      await ctx.route('**/*', r => {
        const u = new URL(r.request().url());
        if (u.hostname !== 'game.local') return r.abort();
        const rel = decodeURIComponent(u.pathname).replace(/^\/+/, '') || 'index.html';
        if (rel === 'index.html') return r.fulfill({ status: 200, body: rd('index.html'), headers: { 'content-type': 'text/html' } });
        if (rel === 'offline-game.js') return r.fulfill({ status: 200, body: '', headers: { 'content-type': 'text/javascript' } });
        if (rel === 'countries-registry.js') return r.fulfill({ status: 200, body: ke ? withKe(rd(rel)) : rd(rel), headers: { 'content-type': 'text/javascript' } });
        if (CHANGED.includes(rel)) return r.fulfill({ status: 200, body: rd(rel), headers: { 'content-type': 'text/javascript' } });
        const f = path.join(ROOT, rel);
        if (!f.startsWith(ROOT) || !fs.existsSync(f)) return r.fulfill({ status: 404, body: '' });
        r.fulfill({ status: 200, body: fs.readFileSync(f), headers: { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' } });
      });
      await det.install(ctx, { seed: 365 });
      const pg = await ctx.newPage(); const errors = [];
      pg.on('pageerror', e => errors.push(String(e.message)));
      await pg.goto('http://game.local/index.html');
      await pg.waitForFunction("typeof start==='function'&&document.querySelector('#country')");
      const r = await pg.evaluate(n => {
        try { localStorage.clear(); } catch (e) {}
        s = null; intro();
        const opts = [...document.querySelectorAll('#country option')].map(o => o.value);
        document.getElementById('country').value = 'ru'; document.getElementById('startAge').value = '0'; document.getElementById('gender').value = 'f';
        if (window.__detBirth) __detBirth(365); start(); if (window.__detAfter) __detAfter();
        try { if (typeof tutorialActive180 === 'function' && tutorialActive180()) endTutorial180('skipped'); } catch (e) {}
        if ($('#modal').open) closeModal(); s.pending = []; s.clock.running = false;
        for (let i = 1; i < 20000; i++) { clearInterval(i); clearTimeout(i); }
        window.save = () => true; if (typeof flushSave264 === 'function') window.flushSave264 = () => {};
        const snap = () => JSON.stringify(s, (k, v) => k === 'choiceActive' ? undefined : v);
        const out = [snap()];
        for (let i = 0; i < n; i++) { if ($('#modal').open) closeModal(); s.pending = []; s.clock.running = false; advanceMonth(); s.pending = []; if (s.clock.yearDue && !s.dead) { try { transact('year', rollYear); } catch (e) { s.clock.yearDue = false; } s.pending = []; } if (i % 12 === 11) out.push(snap()); }
        return { opts, snaps: out };
      }, months).catch(e => ({ error: String(e.message) }));
      await ctx.close();
      return { r, errors };
    }
    try {
      const a = await life(), b = await life({ ke: true });
      const same = !a.r.error && !b.r.error && a.r.snaps.length === b.r.snaps.length && a.r.snaps.every((x, i) => x === b.r.snaps[i]);
      check(same && !a.errors.length && !b.errors.length, '6. новая страна в реестре без данных (xn, ready:false): ru с рождения 24 мес. — JSON.stringify(s) побайтово, без ошибок', a.r.error || b.r.error || [a.errors.slice(0, 2), b.errors.slice(0, 2)]);
      check(!b.r.error && !b.r.opts.includes('xn') && b.r.opts.includes('ke'), '6. xn нет в выборе страны (ke — с 372 есть)');
      const c = await life({ pending: true, months: 0 });
      check(!c.r.error && !c.r.opts.includes('kz') && a.r.opts && a.r.opts.includes('kz'), '6. __pendingCountries = [\'kz\'] — Казахстана нет в выборе страны (без хука — есть)', c.r.error || c.r.opts);
    } finally { await browser.close(); }
  }
  console.log('\n' + pass + ' ok, ' + fail + ' FAIL');
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
