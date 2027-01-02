// Проверки сборки 357 «Казахстан, К0»: код под новую страну, kz ещё не в игре (countries-registry.js: ready:false).
//   node tools/verify357_kz.js           — с индексом цен 294
//   INF=off node tools/verify357_kz.js   — без индекса
//   BASE=1 — index.html и все файлы игры из REF (по умолчанию origin/main): реестр без kz, проверки 0–3 падают.
//   ONLY=0,1,2,3 — только эти разделы; MONTHS=60 — сколько месяцев жизней в разделе 3.
// Разделы: 0 — подключение (порядок файлов, ?v=357, offline-assets, кэш, нет lookbehind, реестр — ES2015, CLAUDE.md,
// CHANGES-357, text_audit); 1 — реестр (kz в known и pending, не в готовых; группа gendered; countryReady357 /
// countryHidden357 / liveCountries357 / surnameRule357; tools/lib — JS и Python; места выбора страны — через реестр);
// 2 — инструменты: сборщик вузов (--add: пустое дописывание — файл байт в байт; страна — в конец), паспорт
// (--template kz, --check), кухня kz в meet277-data; 3 — браузер: kz нет в выборе страны, язык kk известен и включается
// только с данными, род фамилий через реестр (kz — как ru), снимок имён 25 стран × 200 и матрица виз 25 × 25 — как в REF,
// паспорт kz и въезд в kz, блюдо «kk-N» прежнего сохранения; жизни ru, pl, случайная страна, ca — N месяцев в REF и
// в 357 — JSON.stringify(s) побайтово с поправкой цен 585.
'use strict';
const fs = require('fs'), path = require('path'), cp = require('child_process'), vm = require('vm'), os = require('os');
const { chromium } = require('playwright');
const ROOT = path.resolve(__dirname, '..');
const det = require('./det27567.js');
const ORD = require('./order_check');
let acorn; try { acorn = require('acorn'); } catch (e) { acorn = require('/opt/node-tools/node_modules/acorn'); }
const C = require('./lib/countries');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml' };
const BASE = process.env.BASE === '1', REF = process.env.REF || 'origin/main', INF = process.env.INF || '';
const ONLY = process.env.ONLY ? new Set(process.env.ONLY.split(',')) : null, on = n => !ONLY || ONLY.has(String(n));
const MONTHS = +(process.env.MONTHS || 60);
const C25 = 'nl rs ru us br jp fr es de uk ca kr cn mx it au tr za th no in id eg ma pl';
const NEW = ['country357-data.js', 'lang357.js', 'country357.js'];
const git = f => { try { return cp.execSync('git show ' + REF + ':' + f, { cwd: ROOT, stdio: ['ignore', 'pipe', 'ignore'], maxBuffer: 1 << 28 }).toString(); } catch (e) { return null; } };
const local = f => fs.existsSync(path.join(ROOT, f)) ? fs.readFileSync(path.join(ROOT, f), 'utf8') : null;
const rd = f => BASE ? git(f) : local(f);
const INDEX = rd('index.html'), OLDINDEX = git('index.html');
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 1400) : '')); };
/* 360: kz готова; проверки 357 «страна не готова» — в режиме window.__pending360 (страна снова не готова, только под webdriver) */
const K360 = !require('./lib/countries').PENDING.includes('kz'); /* 365: kz готова; другие заводимые страны (ke…) — не мешают */
// 365: страны реестра после kz (следующие новые: ke…) — их тест не проверяет, но и ломаться на них не должен.
const ALLNOKZ = require('./lib/countries').ALL.filter(cc => cc !== 'kz' && cc !== 'ke' && cc !== 'ar' && cc !== 'ae' && cc !== 'ph' && cc !== 'pe' && cc !== 'ng' && cc !== 'nz' && cc !== 'mn' /* 582: ng готова, в браузере — под __pendingCountries; 597: и nz; 599: и mn */) /* 387: и ae; 399: и ph; 579 по проверке: и pe (готова с 579, в браузере — под __pendingCountries) */ /* 372: ke в браузере — под __pendingCountries (§3 сравнивает с REF до ke) */;
const regCtx = src => { const c = vm.createContext({ window: { __pending360: ['kz'] }, navigator: { webdriver: true } }); vm.runInContext((src || '') + ';this.R=typeof countryRegistry356!=="undefined"?countryRegistry356:null;', c); return c; };

(async () => {
  console.log((BASE ? 'BASE: index.html и файлы игры из ' + REF : 'код: 357') + (INF === 'off' ? ' · INF=off' : ' · с индексом') + ' · ' + MONTHS + ' мес.');
  // ---------- 0. Подключение ----------
  if (on(0)) {
    const order = ORD.scripts(INDEX || '');
    const at = f => order.indexOf(f);
    check(order[1] === 'countries-registry.js' && require('./lib/ver454').fileV(INDEX || '', 'countries-registry.js', 357) /* 570 по проверке: «не меньше 357» */, '0. countries-registry.js — второй скрипт, ?v=357 или новее');
    check(at('country357-data.js') === at('continue2742.js') + 1 && at('lang357.js') === at('country357-data.js') + 1 && at('langs27913.js') === at('lang357.js') + 1 && at('unis2791-data.js') === at('langs27913.js') + 1,
      '0. country357-data.js и lang357.js — после continue2742.js, сразу перед langs27913.js (langs27913 — по-прежнему перед unis2791-data.js)', order.slice(Math.max(0, at('continue2742.js')), at('continue2742.js') + 5));
    check(at('country357.js') === at('fixes355.js') + 1 && at('country357.js') < at('fixes27590-data.js') && at('fixes27590-data.js') < at('forks306.js'), '0. country357.js — сразу после fixes355.js, перед fixes27590*.js и forks306.js');
    check(ORD.tail(order, 'country357.js', 'bootstrap61.js'), '0. после country357.js — только допустимое', ORD.bad(order, 'country357.js', 'bootstrap61.js'));
    check(NEW.every(f => new RegExp(f.replace(/\./g, '\\.') + '\\?v=(35[7-9]|3[6-9]\\d|[4-9]\\d\\d)(\\.\\d+)?"') /* 366.1: и точечные ?v=366.1 */ /* 358: или новее */.test(INDEX || '')), '0. новые файлы — ?v=357 или новее');
    const diff = (() => { try { return cp.execSync('git diff --name-only ' + (process.env.REF357 || '6c301e40^') + ' ' + (process.env.SELF357 || '6c301e40') + ' -- "*.js"', { cwd: ROOT }) /* 387: файлы, правленые самой 357 (её последний коммит SELF357), а не всё после REF — иначе каждая новая сборка, задевшая файл с ?v не по номеру (director277-data.js — по кэшу), ломала проверку */.toString().split('\n').filter(f => f && !f.includes('/')); } catch (e) { return []; } })();
    const game = diff.filter(f => order.includes(f));
    check(!BASE && (game.length >= 30 || !!git('CHANGES-357.txt') /* 365: REF уже с 357 — правки позже */) && game.every(f => new RegExp('src="' + f.replace(/\./g, '\\.') + '\\?v=(35[7-9]|3[6-9]\\d|[4-9]\\d\\d)(\\.\\d+)?"') /* 366.1: и точечные ?v=366.1 */.test(INDEX || '')), '0. ?v=357 у правленых файлов игры (' + game.length + ')', game.filter(f => !new RegExp('src="' + f.replace(/\./g, '\\.') + '\\?v=(35[7-9]|3[6-9]\\d|[4-9]\\d\\d)(\\.\\d+)?"') /* 366.1: и точечные ?v=366.1 */.test(INDEX || '')));
    let A = []; try { A = JSON.parse(rd('offline-assets.json') || '[]'); } catch (e) {}
    check(NEW.every(f => A.includes(f)) && JSON.stringify(A) === JSON.stringify([...A].sort()), '0. offline-assets.json: три новых файла, по алфавиту');
    check(/life-offline-317\.(12[1-9]|1[3-9]\d|[2-9]\d\d)'/.test(rd('offline-worker.js') || ''), '0. кэш life-offline-317.121 или новее');
    const look = [...NEW, 'countries-registry.js'].filter(f => /\(\?<[=!]/.test(rd(f) || ''));
    check(!look.length && NEW.every(f => rd(f)), '0. новые файлы есть, без lookbehind', look);
    let es = ''; try { acorn.parse(rd('countries-registry.js') || '', { ecmaVersion: 2015 }); } catch (e) { es = e.message; }
    check(!BASE && !es, '0. countries-registry.js — без синтаксиса новее ES2015', es);
    const claude = rd('docs/CLAUDE-full.md') || '';
    check(/Текущая сборка — (3(5[7-9]|[6-9]\d)|[45]\d\d)/.test(claude) /* 358: и после 357 */ && /countryReady357/.test(claude) && /liveCountries357/.test(claude), '0. CLAUDE.md: 357 наверху и раздел «как включается новая страна»');
    check(!!rd('CHANGES-357.txt') && /country357-data\.js/.test(rd('tools/text_audit.py') || ''), '0. CHANGES-357.txt; country357-data.js — в LIVE_DATA text_audit');
  }
  // ---------- 1. Реестр ----------
  if (on(1)) {
    const reg = rd('countries-registry.js');
    const c = regCtx(reg + ';this.f={ready:typeof countryReady357==="function"?countryReady357:null,hidden:typeof countryHidden357==="function"?countryHidden357:null,live:typeof liveCountries357==="function"?liveCountries357:null,sur:typeof surnameRule357==="function"?surnameRule357:null,known:typeof countryKnown357==="function"?countryKnown357:null,inGroup:inGroup,of:countriesOf};');
    const R = c.R, F = c.f, j = x => JSON.stringify(x);
    check(R && R.order.slice(0, 25).join(' ') === C25 && F.of().slice(0, 25).join(' ') === C25 && !R.order.includes('kz'), '1. готовые страны (order, countriesOf()) — прежние 25 в принятом порядке (365: новые — после них)');
    check(R && j(R.known.slice(0, 26)) === j([...C25.split(' '), 'kz']) && R.groups.pending[0] === 'kz' && j(R.groups.playable.slice(0, 25)) === j(C25.split(' ')) && !R.groups.playable.includes('kz'), '1. known — 25 + kz (365: новые — после); pending начинается с kz; playable — 25 (и готовые новые после)');
    const m = R && R.meta.kz;
    check(m && m.lang === 'kk' && m.currency === '₸' && m.region === 'asia' && m.nameStyle === 'gendered' && m.surname === 'ru' && m.ready === false, '1. meta.kz: kk, ₸, asia, gendered, фамилии по правилу ru, ready:false', m);
    check(F.ready && F.ready('ru') && !F.ready('kz') && !F.ready('xx') && !F.ready(undefined), '1. countryReady357: ru — да, kz и неизвестные — нет');
    check(F.hidden && F.hidden('kz') && !F.hidden('ru') && !F.hidden('hr') && !F.hidden(undefined), '1. countryHidden357: прячется только известная неготовая (kz), чужие ключи таблиц (hr) — нет');
    check(F.live && j(F.live([...C25.split(' '), 'kz', 'hr'])) === j([...C25.split(' '), 'hr']) && j(F.live(['kz'])) === '[]' && j(F.live(null)) === '[]', '1. liveCountries357 — без kz, порядок прежний');
    check(F.sur && F.sur('ru') === 'ru' && F.sur('pl') === 'pl' && F.sur('kz') === 'ru' && C25.split(' ').filter(cc => F.sur(cc)).join() === 'ru,pl', '1. surnameRule357: ru, pl, kz — как ru, у остальных 23 — нет');
    check(j(F.of('gendered')) === '["ru","pl","kz"]' && F.inGroup('kz', 'gendered') && !F.inGroup('kz', 'eu') && !F.inGroup('kz', 'euro') && !F.inGroup('kz', 'south'), '1. группы: gendered = [ru pl kz]; в eu, euro, south kz нет');
    check((K360 ? j(C.ALL.slice(0, 26)) === j([...C25.split(' '), 'kz']) && !C.PENDING.includes('kz') && C.ready('kz') : j(C.ALL.slice(0, 25)) === j(C25.split(' ')) && C.PENDING[0] === 'kz' && !C.ready('kz')) && j(C.KNOWN) === j(R.known) && C.ready('ru'), '1. tools/lib/countries.js: ALL — готовые (360: и kz), KNOWN, PENDING, ready');
    let py = ''; try { py = cp.execSync('python3 -c "import sys; sys.path.insert(0, \'tools/lib\'); import countries as C; print(\' \'.join(C.ALL)); print(\' \'.join(C.PENDING))"', { cwd: ROOT }).toString(); } catch (e) { py = String(e.message); }
    check(!BASE && py.split('\n')[0] === C.ALL.join(' ') && py.split('\n')[0].startsWith(C25 + (K360 ? ' kz' : '')) && py.split('\n')[1] === C.PENDING.join(' ') /* 365: как в JS-реестре (новые страны — после kz) */, '1. tools/lib/countries.py: ALL — 25 (360: и kz), PENDING — kz (360: пусто)', py);
    // Места, где игра выбирает страну для жизни, — через реестр.
    const sites = { 'game.js': 3, 'chapter.js': 3, 'careers68.js': 1, 'children55.js': 2, 'creation36.js': 2, 'education.js': 1, 'outcomes.js': 1, 'events54.js': 1, 'family-school.js': 1,
      'fixes27529.js': 1, 'family-travel53.js': 1, 'family54.js': 1, 'films269.js': 1, 'stories271.js': 1, 'interface70.js': 1, 'jobs270.js': 1, 'trajectory16.js': 1, 'language-stays53.js': 1,
      'names256.js': 1, 'names270.js': 1, 'prof321.js': 1, 'remote336.js': 1, 'study2733.js': 1, 'trajectory-ui16.js': 2, 'travel52.js': 1, 'where278.js': 2, 'work2732.js': 1,
      'school-languages73.js': 1, 'travel86.js': 1, 'books326.js': 1 };
    const short = Object.entries(sites).filter(([f, n]) => ((rd(f) || '').match(/liveCountries357\(|countryHidden357\(/g) || []).length < n).map(([f]) => f);
    check(!BASE && !short.length, '1. выбор страны (старт, случайная страна, переезды, поездки, лагерь, вакансии за границей, удалёнка, школы, конвертер) — через реестр: ' + Object.keys(sites).length + ' файлов', short);
    const sur = (rd('names256.js') || '') + (rd('names271.js') || '') + (rd('individual.js') || '') + (rd('social255.js') || '');
    check(!BASE && !/country===['"]ru['"]\)?\{if\(gender/.test(sur) && !/\['ru','pl'\]\.includes/.test(sur) && /surnameRule357\(country\)==='ru'&&gender==='m'/.test(sur) && /surnameRule357\(child\.country\)==='ru'/.test(sur) && (sur.match(/inGroup\(c{1,2},'gendered'\)/g) || []).length === 2,
      '1. род фамилий — через реестр (genderSurname256, names271 ×2, individual, social255)');
  }
  // ---------- 2. Инструменты ----------
  if (on(2)) {
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'v357-'));
    const empty = path.join(tmp, 'empty.json'), fake = path.join(tmp, 'kz.json');
    fs.writeFileSync(empty, '[]');
    fs.writeFileSync(fake, JSON.stringify([{ code: 'kz', institutions: [
      { game_name: 'Степной университет', city: 'Алматы', kind: 'national university, research', public: true, fields: ['science', 'law'], prestige: 5, selectivity: 4, tuition_local: 'medium', foreigners: true, languages: 'казахский, русский', programs: ['право', 'физика'] },
      { game_name: 'Медицинский университет у реки', city: 'Астана', kind: 'medical university', public: true, fields: ['medicine'], prestige: 4, selectivity: 4, tuition_local: 'medium', foreigners: false, languages: 'русский, казахский', programs: ['лечебное дело'] }] }]));
    const run = args => { try { return { out: cp.execSync('python3 tools/unis2791_build.py ' + args, { cwd: ROOT, stdio: ['ignore', 'pipe', 'pipe'] }).toString(), ok: true }; } catch (e) { return { out: String(e.stderr || e.message), ok: false }; } };
    const now = local('unis2791-data.js');
    const a = run('--add=' + empty + ' --out=' + path.join(tmp, 'u0.js'));
    check(!BASE && a.ok && local('unis2791-data.js') === now && fs.existsSync(path.join(tmp, 'u0.js')) && fs.readFileSync(path.join(tmp, 'u0.js'), 'utf8') === now, '2. unis2791_build.py --add: пустое дописывание — файл байт в байт тот же (all.json не нужен)', a.out);
    // 358 (Д1): kz уже в данных (docs/countries/kz/unis.json) — дописывание проверяется сборкой из этого файла (--check).
    const D1kz = /"kz":\[/.test(now || '');
    const b = D1kz ? { ok: false, out: '' } : run('--add=' + fake + ' --out=' + path.join(tmp, 'u1.js'));
    let ok2 = false, why = b.out;
    if (b.ok) {
      const t = fs.readFileSync(path.join(tmp, 'u1.js'), 'utf8');
      const pa = JSON.parse(now.match(/const unis2791Data=(\{.*\});\s*$/s)[1]), pb = JSON.parse(t.match(/const unis2791Data=(\{.*\});\s*$/s)[1]);
      const keys = Object.keys(pb.countries), prev = Object.keys(pa.countries);
      const sameRows = prev.every(cc => JSON.stringify(pa.countries[cc]) === JSON.stringify(pb.countries[cc]));
      const body = s => s.slice(s.indexOf('"countries":{'));
      const prefix = body(t).startsWith(body(now).replace(/\]\}\};\n$/, ']'));
      const kz = pb.countries.kz || [];
      ok2 = sameRows && prefix && keys.at(-1) === 'kz' && keys.length === prev.length + 1 && kz.map(r => r[0]).join() === '1,2' && pb.next.kz === 3 &&
        kz.every(r => r.at(-1) === 'ru+kk') && Object.keys(pa.next).every(cc => pa.next[cc] === pb.next[cc]);
      why = { keys: keys.slice(-2), kz, next: pb.next.kz, sameRows, prefix };
    }
    if (D1kz) { const c = run('--add=docs/countries/kz/unis.json --check'); ok2 = c.ok && /без изменений/.test(c.out); why = c.out.slice(-300); }
    check(!BASE && ok2, (D1kz ? '2. (Д1) --add=docs/countries/kz/unis.json --check — без изменений; ' : '') + '2. --add страны: прежние страны строка в строку (и текст до неё), kz — в конце, номера 1…n, next, языки «ru+kk»', why);
    try { fs.rmSync(tmp, { recursive: true, force: true }); } catch (e) {}
    // Паспорт: скелет данных новой страны.
    const t2 = fs.mkdtempSync(path.join(os.tmpdir(), 'v357t-')), tf = path.join(t2, 'template.json');
    let tpl = null, tout = ''; try { tout = cp.execSync('node tools/country_passport.js --template kz --out=' + tf, { cwd: ROOT }).toString(); tpl = JSON.parse(fs.readFileSync(tf, 'utf8')); } catch (e) { tout = String(e.message) + String(e.stdout || '') + String(e.stderr || ''); }
    // 358 (Д1): kz уже в игре — --template отказывает; проверяется сохранённый чек-лист.
    if (!tpl && /уже в игре/.test(tout)) { try { tpl = JSON.parse(local('docs/countries/kz/template.json')); } catch (e) {} }
    const rows = tpl ? Object.values(tpl.rows) : [];
    check(!BASE && tpl && rows.length >= 300 && rows.every(r => r.kz === null && r.c === 'Н' && 'ru' in r && r.status) && tpl.rows['economy97.countries'] && tpl.rows['economy97.countries'].ru && tpl.rows['economy97.countries'].ru.currency === 'RUB' &&
      rows.some(r => r.build === 'Д1') && rows.some(r => r.build === 'Д2'), '2. country_passport.js --template kz — строка на таблицу (' + rows.length + '), образец ru, kz: null, c:Н, сборка из facts.json', tout);
    const saved = local('docs/countries/kz/template.json');
    let st = null; try { st = JSON.parse(saved); } catch (e) {}
    /* 369: чек-лист — снимок; новые таблицы (пачки профессий 368…) дописываются в паспорт позже — сохранённый не обязан совпадать строка в строку: его строки — среди нынешних, той же формы */
    const nol = k => k.replace(/\.js:\d+ /, '.js ') /* 400: ключи списков в коде несут номер строки файла — он сдвигается правкой файла */, genK = tpl ? new Set(Object.keys(tpl.rows).map(nol)) : new Set(), savK = st ? Object.keys(st.rows) : [], lack = tpl ? Object.keys(tpl.rows).filter(k => !savK.includes(k)) : [];
    if (lack.length) console.log('note 2. в сохранённом template.json kz нет ' + lack.length + ' строк нынешнего паспорта: ' + lack.slice(0, 8).join(', ') + ' — пересобрать: node tools/country_passport.js --template kz --out=docs/countries/kz/template.json');
    check(!BASE && st && savK.length >= 300 && savK.every(k => genK.has(nol(k))) && savK.every(k => st.rows[k].kz === null && 'ru' in st.rows[k] && st.rows[k].status), '2. docs/countries/kz/template.json лежит в репозитории (та же форма, строки — среди нынешних)', savK.filter(k => !genK.has(nol(k))).slice(0, 8));
    try { fs.rmSync(t2, { recursive: true, force: true }); } catch (e) {}
    let chk = 0; try { cp.execSync('node tools/country_passport.js --check', { cwd: ROOT, stdio: 'ignore' }); } catch (e) { chk = e.status || 1; }
    check(chk === 0, '2. country_passport.js --check — как был (выход 0)');
    // Кухня: ключ kz (был kk, как язык).
    const mc = vm.createContext({}); try { vm.runInContext((rd('meet277-data.js') || '') + ';this.D=meet277Data;', mc); } catch (e) {}
    const D = mc.D;
    check(D && D.cuisines.kz && !D.cuisines.kk && D.cuisines.kz[0] === 'Казахская кухня' && D.origins['казахское'] === 'kz' && D.cuisines.kz[2].every(r => /^kz-\d+$/.test(r[0])) && (K360 ? D.cuisines.kz[1] === 'kz' : !(D.cuisines.kz[1])) /* 360: своя страна кухни — kz */,
      '2. meet277-data: «Казахская кухня» — ключ kz, блюда kz-N, происхождение «казахское» → kz; своей страны у кухни пока нет (Д2)');
    let mb = ''; try { mb = cp.execSync('python3 tools/meet277_build.py --check', { cwd: ROOT }).toString(); } catch (e) { mb = 'FAIL ' + e.message; }
    check(!BASE && /собран из текущих данных/.test(mb), '2. meet277_build.py --check — данные собраны из источника', mb);
  }
  // ---------- 3. Браузер ----------
  if (on(3)) {
    const browser = await chromium.launch();
    const cache = {};
    const fromRef = rel => { if (!(rel in cache)) cache[rel] = git(rel); return cache[rel]; };
    async function page({ old = false, seed = 357, country = 'ru', age = '0', gender = 'f' } = {}) {
      const useOld = old || BASE;
      const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1 });
      await ctx.addInitScript(inf => { if (inf === 'off') window.__inf294Off = true; window.__pending360 = ['kz']; window.__health409Off = /* 400: сравнение с REF до 409 — прежний риск смерти (409 меняет его нарочно) */ window.__pendingCountries = ['ke', 'ar', 'ae', 'ph', 'pe', 'ng', 'nz', 'mn']; /* 360; 372: и ke */ }, INF);
      await ctx.route('**/*', r => {
        const u = new URL(r.request().url());
        if (u.hostname !== 'game.local') return r.abort();
        const rel = decodeURIComponent(u.pathname).replace(/^\/+/, '') || 'index.html';
        if (rel === 'index.html') return r.fulfill({ status: 200, body: useOld ? OLDINDEX : INDEX, headers: { 'content-type': 'text/html' } });
        if (rel === 'offline-game.js') return r.fulfill({ status: 200, body: '', headers: { 'content-type': 'text/javascript' } });
        if (useOld && /\.(js|css|json)$/.test(rel)) { const t = fromRef(rel); if (t != null) return r.fulfill({ status: 200, body: t, headers: { 'content-type': TYPES[path.extname(rel)] || 'text/plain' } }); }
        const f = path.join(ROOT, rel);
        if (!f.startsWith(ROOT) || !fs.existsSync(f)) return r.fulfill({ status: 404, body: '' });
        r.fulfill({ status: 200, body: fs.readFileSync(f), headers: { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' } });
      });
      await det.install(ctx, { seed });
      const pg = await ctx.newPage(); const errors = [];
      pg.on('pageerror', e => errors.push(String(e.message)));
      await pg.goto('http://game.local/index.html');
      await pg.waitForFunction("typeof start==='function'&&document.querySelector('#country')");
      await pg.evaluate(([seed, country, age, gender]) => {
        try { localStorage.clear(); } catch (e) {}
        s = null; intro();
        window.__opts357 = [...document.querySelectorAll('#country option')].map(o => o.value);
        const set = (id, v) => { const e = document.getElementById(id); if (e) e.value = v; };
        set('country', country); set('startAge', age); set('gender', gender); set('name', '');
        if (window.__detBirth) __detBirth(seed);
        start(); if (window.__detAfter) __detAfter();
        try { if (typeof startupNotice180 === 'function' && startupNotice180()) finishStartup180(false); if (typeof tutorialActive180 === 'function' && tutorialActive180()) endTutorial180('skipped'); } catch (e) {}
        if ($('#modal').open) closeModal();
        s.pending = []; s.clock.running = false;
        for (let i = 1; i < 20000; i++) { clearInterval(i); clearTimeout(i); }
        window.save = function () { return true; }; if (typeof flushSave264 === 'function') window.flushSave264 = function () {};
        window.__month = () => {
          if ($('#modal').open) closeModal(); s.pending = []; s.clock.running = false; advanceMonth(); s.pending = []; if ($('#modal').open) closeModal();
          if (s.clock.yearDue && !s.dead) { try { transact('year', rollYear); } catch (e) { s.clock.yearDue = false; } s.pending = []; if ($('#modal').open) closeModal(); }
        };
        window.SNAP = () => JSON.stringify(s, (k, v) => (k === 'choiceActive' || k === 'portrait33' || k === 'appearance49' || k === 'visual49' /* 400: назначение портретов (новые портреты 395.x меняют выбор по хешу, ход жизни — нет) */) ? undefined : (typeof v === 'number' && !Number.isFinite(v) ? 'N:' + v : typeof v === 'string' ? v.replace(/ё/g, 'е').replace(/Ё/g, 'Е') /* 454: правки «е → ё» в текстах (433 и позже) — не ход жизни */ : v));
      }, [seed, country, age, gender]);
      return { pg, ctx, errors };
    }
    try {
      // 3а. Страница 357: выбор страны, язык, род фамилий, визы, кухня.
      {
        const { pg, ctx, errors } = await page({ country: 'ru', age: '25' });
        const r = await pg.evaluate(() => {
          const out = {};
          out.options = window.__opts357 || [];
          out.of = countriesOf(); out.ready = countryReady357('kz'); out.countriesKz = typeof countries.kz;
          out.live = liveCountries357(Object.keys(countries)).join(' ') === Object.keys(countries).filter(k => countryReady357(k) || window.__countries357All).join(' ') /* 358: kz в countries, но не готова */;
          // язык: известен, но без данных страны ничего не включает
          out.kk = { name: langs357.kk && langs357.kk.name, lang16: typeof lang16.kk, club: !!clubsCatalog19.speaking53_kk, nat: native357.kz && native357.kz.lang + '/' + native357.kz.alt };
          out.inert = { n1: nativeFor357('kz', ['русское'], false), work: cityWorkLanguages27912('kz', 'Алматы'), school: JSON.stringify(schoolProgram73('ru', 'public', 'x', 'Москва')) };
          // с данными страны (на время проверки — строка country16.kz) правило включается
          const had358 = country16.kz; if (!had358) country16.kz = ['kk', 48, 24, 48, 15, 'Колледж', 36];
          out.on = { ru: nativeFor357('kz', ['русское'], false), kk: nativeFor357('kz', ['казахское'], false), both: nativeFor357('kz', ['казахское', 'украинское'], false), mig: nativeFor357('kz', ['русское'], true),
            uz: nativeFor357('kz', ['узбекское'], false), work: cityWorkLanguages27912('kz', 'Алматы'), work2: cityWorkLanguages27912('kz', 'Шымкент') };
          const x1 = { native: ['kk'], languages: { kk: 6 } }; applyNative357(x1, 'kz', ['русское'], false, 0);
          const x2 = { native: ['kk'], languages: { kk: 6 } }; applyNative357(x2, 'kz', ['русское'], false, 18);
          const x3 = { native: ['kk'], languages: { kk: 6 } }; applyNative357(x3, 'kz', ['казахское'], false, 18);
          const x4 = { native: ['kk'], languages: { kk: 6 } }; applyNative357(x4, 'kz', ['русское'], true, 18);
          out.apply = [x1, x2, x3, x4];
          if (!had358) delete country16.kz;
          out.off = had358 ? null : nativeFor357('kz', ['русское'], false);
          // род фамилий
          out.sur = [genderSurname256('Ахметова', 'm', 'kz'), genderSurname256('Ахметов', 'f', 'kz'), genderSurname256('Петров', 'f', 'ru'), genderSurname256('Ковальский', 'f', 'pl'), genderSurname256('Новак', 'f', 'pl'), genderSurname256('Ковалёв', 'f', 'pl'), genderSurname256('Smith', 'f', 'us')];
          // визы: паспорт kz и въезд в kz
          const d = (y, m) => ({ year: y, month: m });
          const V = (p, t, dt) => visaRule86(p, t, 'public', dt);
          out.kzOut = { ru: V('kz', 'ru', d(2025, 1)), rs: V('kz', 'rs', d(2025, 1)), tr: V('kz', 'tr', d(2025, 1)), th: V('kz', 'th', d(2025, 1)), kr: V('kz', 'kr', d(2025, 1)), cn22: V('kz', 'cn', d(2022, 5)), cn24: V('kz', 'cn', d(2024, 5)),
            eg: V('kz', 'eg', d(2025, 1)), in: V('kz', 'in', d(2025, 1)), nl: V('kz', 'nl', d(2025, 1)), us: V('kz', 'us', d(2025, 1)), jp: V('kz', 'jp', d(2025, 1)), br: V('kz', 'br', d(2025, 1)), kz: V('kz', 'kz', d(2025, 1)) };
          out.kzIn = { us: V('us', 'kz', d(2025, 1)), ru: V('ru', 'kz', d(2025, 1)), de: V('de', 'kz', d(2025, 1)), in: V('in', 'kz', d(2025, 1)), cn22: V('cn', 'kz', d(2022, 5)), cn24: V('cn', 'kz', d(2024, 5)), br: V('br', 'kz', d(2025, 1)), za: V('za', 'kz', d(2025, 1)) };
          // блюдо прежнего сохранения
          const dish = dishById277m('kk-1'), dish2 = dishById277m('kz-1');
          out.dish = [dish && dish.id, dish && dish.name, dish2 && dish2.id, dishById277m('kk-99')];
          return out;
        }).catch(e => ({ error: String(e.message) }));
        const j = x => JSON.stringify(x);
        // 358 (Д1): данные kz уже в таблицах (countries.kz, country16.kz, lang16.kk) — страна по-прежнему не готова (ready:false):
        // её нет в выборе, а язык и клубы заводятся вместе с данными. До Д1 — проверки «без данных».
        const D358 = !r.error && r.countriesKz === 'object';
        check(!r.error && !r.options.includes('kz') && r.options.length === ALLNOKZ.length + 1 && j(r.of) === j(ALLNOKZ) /* 365: готовые без kz — из реестра */ && r.ready === false && (D358 || r.countriesKz === 'undefined') && r.live, '3. kz нет в выборе страны (25 + «случайная»), countriesOf() — 25, countryReady357(kz) — нет' + (D358 ? ' (данные kz уже есть — Д1)' : '; данных kz в countries нет'), r.error || [r.options, r.of]);
        check(!r.error && r.kk.name === 'Казахский' && r.kk.nat === 'kk/ru' && (D358 ? r.kk.lang16 === 'string' && r.kk.club : r.kk.lang16 === 'undefined' && !r.kk.club), D358 ? '3. язык kk заведён вместе с данными страны (Д1): в lang16 и клубах' : '3. язык kk известен (langs357, native357), но без данных страны не заводится: нет в lang16 и клубах', r.kk);
        check(!r.error && (D358 ? j(r.inert.n1) === '["ru"]' && j(r.inert.work) === '["kk","ru"]' : r.inert.n1 === null && r.inert.work === null && r.off === null), D358 ? '3. с данными страны (Д1) правило родного и второй язык работы включены сами' : '3. без данных страны правило родного и второй язык работы молчат', r.inert);
        check(!r.error && j(r.on.ru) === '["ru"]' && r.on.kk === null && j(r.on.both) === '["kk","ru"]' && r.on.mig === null && r.on.uz === null && j(r.on.work) === '["kk","ru"]' && j(r.on.work2) === '["kk","ru"]',
          '3. с данными страны: русская семья — родной русский, казахская — казахский, смешанная — оба, мигранты — как раньше; работа — казахский или русский во всех городах', r.on);
        const [x1, x2, x3, x4] = r.apply || [];
        check(!r.error && j(x1.native) === '["ru"]' && x1.languages.ru === 6 && !('kk' in x1.languages) && j(x2.native) === '["ru"]' && x2.languages.kk === 2 && j(x3.native) === '["kk"]' && x3.languages.ru === 4 && j(x4.native) === '["kk"]' && !x4.languages.ru,
          '3. applyNative357: ребёнок русской семьи — родной русский; взрослый — ещё казахский A2; взрослый казах — русский B2; мигранты — без изменений', r.apply);
        check(!r.error && j(r.sur) === j(['Ахметов', 'Ахметова', 'Петрова', 'Ковальская', 'Новак', 'Ковалёв', 'Smith']), '3. род фамилий через реестр: kz — как ru, ru и pl — как были, остальные — без рода', r.sur);
        const o = r.kzOut || {};
        check(!r.error && o.ru === 'free' && o.rs === 'free' && o.tr === 'free' && o.th === 'free' && o.kr === 'keta' && o.cn22 === 'visa' && o.cn24 === 'free' && o.eg === 'voa' && o.in === 'evisa' && o.nl === 'visa' && o.us === 'visa' && o.jp === 'visa' && o.br === 'visa' && o.kz === 'free',
          '3. паспорт kz: Россия, Сербия, Турция, Таиланд — без визы; Корея — K-ETA; Китай — с ноября 2023; Египет — по прилёте; Индия — e-Visa; Шенген, США, Япония и неуверенные — виза', o);
        const i = r.kzIn || {};
        check(!r.error && i.us === 'free' && i.ru === 'free' && i.de === 'free' && i.in === 'evisa' && i.cn22 === 'visa' && i.cn24 === 'free' && i.br === 'visa' && i.za === 'visa', '3. въезд в kz (entry349.kz): ЕС, США, Россия — без визы; Индия — e-Visa; Китай — с ноября 2023; неуверенные — виза', i);
        check(!r.error && j(r.dish) === j(['kz-1', 'Бешбармак', 'kz-1', null]), '3. блюдо «kk-1» прежнего сохранения находится как «kz-1» (Бешбармак)', r.dish);
        check(!errors.length, '3. страница 357 без ошибок', errors.slice(0, 3));
        await ctx.close();
      }
      // 3б. Снимки REF и 357: имена 25 стран × 200, матрица виз 25 × 25 на трёх датах.
      {
        const probe = () => {
          const ALL = countriesOf(), names = [], vis = [];
          for (const cc of ALL) for (let i = 0; i < 200; i++) { try { names.push(name(cc, i % 2 ? 'm' : 'f')); } catch (e) { names.push('ERR ' + e.message); } }
          for (const dt of [{ year: 2022, month: 3 }, { year: 2024, month: 0 }, { year: 2025, month: 6 }]) for (const p of ALL) for (const t of ALL) vis.push(visaRule86(p, t, 'public', dt) + '|' + visaRule86(p, t, 'car', dt));
          const sur = []; for (const cc of ALL) for (const n of ['Иванова', 'Иванов', 'Ковальская', 'Ковальский', 'Смирнова']) for (const g of ['f', 'm']) sur.push(genderSurname256(n, g, cc));
          return { n: names.length, names: names.join('|'), vis: vis.join(','), sur: sur.join(',') };
        };
        const snap = async old => { const { pg, ctx, errors } = await page({ old, country: 'nl', age: '25', seed: 3571 }); const r = await pg.evaluate(probe).catch(e => ({ error: String(e.message) })); await ctx.close(); return { r, errors }; };
        const A = await snap(true), B = await snap(false);
        check(!A.r.error && !B.r.error && A.r.n === 5000 && A.r.names === B.r.names, '3. имена: 25 стран × 200 по одному зерну — в REF и в 357 одинаково', [A.r.error, B.r.error, A.r.n]);
        check(!A.r.error && !B.r.error && A.r.sur === B.r.sur, '3. род фамилий у 25 стран — как в REF');
        check(!A.r.error && !B.r.error && A.r.vis === B.r.vis && A.r.vis.split(',').length === 25 * 25 * 3, '3. визы: матрица 25 × 25 на трёх датах (поездом и машиной) — как в REF');
        check(!B.errors.length && !A.errors.length, '3. страницы снимков без ошибок', [A.errors.slice(0, 2), B.errors.slice(0, 2)]);
      }
      // 3в. Жизни: одинаковое зерно — побайтово одинаковое s.
      for (const [country, age, gender, seed] of [['ru', '0', 'f', 3572], ['pl', '0', 'm', 3573], ['random', '18', 'f', 3574], ['ca', '18', 'm', 3575]]) {
        const run = async old => {
          const { pg, ctx, errors } = await page({ old, seed, country, age, gender });
          const snaps = await pg.evaluate(n => { const out = [SNAP()]; for (let i = 0; i < n; i++) { __month(); if (i % 12 === 11 || i === n - 1) out.push(SNAP()); } return out; }, MONTHS).catch(e => ['ERR ' + e.message]);
          await ctx.close(); return { snaps, errors };
        };
        const a = await run(true), b = await run(false);
        a.snaps = require('./lib/expectedHomes585')(a.snaps, seed, git);
        const same = a.snaps.length === b.snaps.length && a.snaps.every((x, i) => x === b.snaps[i]);
        let where = '';
        if (!same) { const i = a.snaps.findIndex((x, k) => x !== b.snaps[k]); const x = a.snaps[i] || '', y = b.snaps[i] || ''; let k = 0; while (k < x.length && x[k] === y[k]) k++; where = 'снимок ' + i + ', символ ' + k + ': …' + x.slice(Math.max(0, k - 120), k + 80) + ' ⇄ ' + y.slice(Math.max(0, k - 120), k + 80); }
        let cc = ''; try { cc = JSON.parse(b.snaps[0]).country; } catch (e) {}
        check(same && !/^ERR/.test(a.snaps[0]) && a.snaps[0].length > 1000, '3. ' + country + (country === 'random' ? ' (' + cc + ')' : '') + ', ' + age + ' лет: ' + MONTHS + ' мес. в REF и в 357 — JSON.stringify(s) побайтово с поправкой цен 585 (' + a.snaps.length + ' снимков, ' + Math.round((a.snaps.at(-1) || '').length / 1024) + ' КБ)', where || a.snaps[0].slice(0, 200));
        check(!a.errors.length && !b.errors.length, '3. ' + country + ': без ошибок страницы', [a.errors.slice(0, 2), b.errors.slice(0, 2)]);
      }
    } finally { await browser.close(); }
  }
  console.log('\n' + pass + ' ok, ' + fail + ' FAIL');
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
