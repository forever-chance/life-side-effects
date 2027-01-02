// Проверки сборки 598 «Сингапур, Д2 и Д3: культура и открытие» (образец — verify597_nz.js).
// Д2: частоты имён sg, праздники (Национальный день — localCalendar99, август; Китайский Новый год — holidayDate178; Хари Рая Пуаса,
// Дипавали, Тайпусам по лунным календарям и Весак в мае — regionalHoliday178; namedHolidays130.sg), строка health409Age.sg по траекториям
// Сингапура, «решить» паспорта по закону (интернатура врача, практика адвоката и архитектора — resid305), цена Corolla, дымка (eco501).
// Д3: фильмы F0820…F0833 (docs/films.csv → films269-data.js), книги B1620… и пьесы P0810… (fixes598-data.js, fixes598.js),
// артисты A0720…A0733 (artists.csv → concerts292-data.js, гастроли sg–cn и sg–id), своё дело BZ280…BZ287 и театр (business598-data.js,
// docs/names271 → org271-data.js).
// Открытие: ready снят в countries-registry.js; туристическое направление tourAbroad103.sg убрано.
//   node tools/verify598_sg.js           — с индексом цен 294
//   INF=off node tools/verify598_sg.js   — без индекса
//   BASE=1 — index.html и файлы игры из REF (по умолчанию 5d6328bb — сборка 597, последняя с sg ready:false): падает.
//   ONLY=0,1,2,3,4,5,6,7 — только эти разделы; MONTHS=60 — сколько месяцев жизней; LREF=1 — побайтовая сверка §6.
// Разделы: 0 — подключение; 7 — Д2; 1 — фильмы; 2 — книги и пьесы; 3 — артисты; 5 — открытие данными;
// 4 — браузер: открытие, клуб, студия, репертуар, кино, концерты в Сингапуре, свои дела (8 вариантов, 24 мес.), названия; жизни sg с рождения и с 18 лет;
// 6 — жизни ru (с рождения), de (с 18), cn (с рождения) в REF и в 598 при __pendingCountries = ['sg'] (побайтово — только LREF=1).
'use strict';
const fs = require('fs'), path = require('path'), cp = require('child_process');
const ROOT = path.resolve(__dirname, '..');
const ORD = require('./order_check');
const det = require('./det27567.js');
const V = require('./lib/ver454');
const BASE = process.env.BASE === '1', REF = process.env.REF || '5d6328bb', INF = process.env.INF || '';
const ONLY = process.env.ONLY ? new Set(process.env.ONLY.split(',')) : null, on = n => !ONLY || ONLY.has(String(n));
const MONTHS = +(process.env.MONTHS || 60);
const git = f => { try { return cp.execSync('git show ' + REF + ':' + f, { cwd: ROOT, stdio: ['ignore', 'pipe', 'ignore'], maxBuffer: 1 << 28 }).toString(); } catch (e) { return null; } };
const local = f => fs.existsSync(path.join(ROOT, f)) ? fs.readFileSync(path.join(ROOT, f), 'utf8') : null;
const rd = f => BASE ? git(f) : local(f);
const OLDINDEX = git('index.html');
const INDEX = BASE ? OLDINDEX : local('index.html');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml', '.jpg': 'image/jpeg' };
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 600) : '')); };
const note = t => console.log('note ' + t);
const sh = (cmd, env = {}) => { try { return { ok: true, out: cp.execSync(cmd, { cwd: ROOT, env: { ...process.env, ...env }, stdio: ['ignore', 'pipe', 'pipe'], maxBuffer: 1 << 26 }).toString() }; } catch (e) { return { ok: false, out: String(e.stdout || '') + String(e.stderr || e.message) }; } };
const SG_FILMS = ['Я не дурак', 'Из мальчиков — в мужчины', 'Ило Ило', 'Сезон дождей', 'Пятнадцать', '881', 'Двенадцать этажей', 'Продавец лапши', 'Будь со мной', 'Вечная лихорадка', 'Воображаемая земля', 'Поп Ай', 'Армейские будни', 'Аджумма'];
const SG_ARTISTS = ['JJ Lin', 'Stefanie Sun', 'Tanya Chua', 'Kit Chan', 'A-Do', 'Dick Lee', 'The Observatory', 'Gentle Bones', 'Nathan Hartono', 'Charlie Lim', 'Taufik Batisah', 'Ramli Sarip', 'Shabir', 'Singapore Chinese Orchestra'];
const BZ = ['BZ280', 'BZ281', 'BZ282', 'BZ283', 'BZ284', 'BZ285', 'BZ286', 'BZ287'];
const NF = SG_FILMS.length, NA = SG_ARTISTS.length, NB = 14, NP = 3;
const fid = i => 'F' + String(820 + i).padStart(4, '0');
const isNew = id => (id[0] === 'B' && +id.slice(1) >= 1620 && +id.slice(1) < 1640) || (id[0] === 'P' && +id.slice(1) >= 810 && +id.slice(1) < 820);

console.log((BASE ? 'BASE: index.html и файлы игры из ' + REF : 'код: 598') + (INF === 'off' ? ' · INF=off' : ' · с индексом') + ' · ' + MONTHS + ' мес.');

// ---------- 0. подключение ----------
if (on(0)) {
  const order = ORD.scripts(INDEX);
  const iB = order.indexOf('business598-data.js'), iF = order.indexOf('fixes598-data.js');
  check(iB > 0 && order[iB - 1] === 'business597-data.js', '0. business598-data.js — сразу после business597-data.js');
  check(iF > 0 && order[iF - 1] === 'fixes597.js' && order[iF + 1] === 'fixes598.js', '0. fixes598-data.js и fixes598.js — парой сразу после fixes597.js');
  check(iF > 0 && iF < order.indexOf('fixes27590-data.js') && iF < order.indexOf('forks306.js') && order.indexOf('business286-data.js') < iF && order.indexOf('creative2752.js') < iF, '0. каталоги, playMeta286 и roleSex2752 загружены раньше fixes598; перед fixes27590*.js и forks306.js');
  check(iB > 0 && order.indexOf('business-catalog253.js') < iB && iB < order.indexOf('business-events254-data.js') && iB < order.indexOf('fixes27528.js'), '0. business598-data.js — после каталога 253, перед событиями 254 и fixes27528.js');
  const v = f => (INDEX.match(new RegExp('src="' + f.replace(/\./g, '\\.') + '\\?v=([^"]*)"')) || [])[1];
  const F = ['films269-data.js', 'concerts292-data.js', 'org271-data.js', 'names271-freq-data.js', 'local-events99.js', 'health409-data.js', 'prof305-data.js', 'eco501-data.js', 'fixes2759-data.js', 'tour-abroad103.js', 'business598-data.js', 'fixes598-data.js', 'fixes598.js', 'countries-registry.js', 'launch414-data.js', 'ui453-data.js'];
  check(F.every(f => +v(f) >= 598), '0. ?v=598 (или новее) у новых и правленых файлов', F.map(f => f + '=' + v(f)));
  let assets = []; try { assets = JSON.parse(rd('offline-assets.json') || '[]'); } catch (e) {}
  check(['business598-data.js', 'fixes598-data.js', 'fixes598.js'].every(f => assets.includes(f)), '0. офлайн: три новых файла в offline-assets.json');
  check(!/\n$/.test(rd('offline-assets.json') || ''), '0. offline-assets.json — одна строка, без перевода строки в конце');
  check(V.cache(rd('offline-worker.js') || '', 476), '0. кэш life-offline-317.476 или новее');
  check(/fixes598-data\.js'/.test(rd('tools/text_audit.py') || '') && /business598-data\.js'/.test(rd('tools/text_audit.py') || ''), '0. text_audit: fixes598-data.js и business598-data.js в LIVE_DATA');
  check(/\(\?<[=!]/.test((rd('fixes598.js') || '') + (rd('fixes598-data.js') || '') + (rd('business598-data.js') || '')) === false, '0. новые файлы — без lookbehind');
  check(BASE || (local('CHANGES-598.txt') || '').length > 500, '0. CHANGES-598.txt');
  const claude = local('docs/CLAUDE-full.md') || '';
  check(BASE || (/Сингапур, Д2 и Д3: культура и открытие с 598/.test(claude) && /598 «Сингапур, Д2 и Д3/.test(claude.split('\n')[2] || '')), '0. CLAUDE-full.md: 598 в третьей строке и раздел о системе');
  const rs = local('docs/handoff/release-suite.sh') || '';
  check(BASE || (/verify598_sg/.test(rs) && /CC=sg REF=\w+ node tools\/verify_newcountry\.js/.test(rs)), '0. release-suite.sh гоняет verify598_sg и verify_newcountry для sg');
  const ta = BASE ? { ok: false, out: '' } : sh('python3 tools/text_audit.py');
  check(!BASE && ta.ok, '0. text_audit.py — без ошибок', ta.out.slice(-600));
}

// ---------- 7. Д2: данные ----------
if (on(7)) {
  const ev = (files, ret) => { try { return new Function(files.map(rd).join('\n;\n').replace(/'use strict';/g, '') + ';return ' + ret + ';')(); } catch (e) { return { error: e.message }; } };
  const L = (() => { const t = rd('local-events99.js') || ''; const cut = t.indexOf('const localEventsBase99'); try { return new Function('var s = null;' + t.slice(0, cut < 0 ? t.length : cut).replace(/'use strict';/g, '') + ';return {cal:localCalendar99.sg,named:namedHolidays130.sg,reg:regionalHoliday178,hd:holidayDate178,year:y=>{s={year:y};}};')(); } catch (e) { return { error: e.message }; } })();
  check(!L.error && L.cal && L.cal[0] === 8 && L.cal[1] === 'Национальный день', '7. localCalendar99.sg — Национальный день в августе (в 580 стояло окно июля)', L.error || L.cal && L.cal.slice(0, 2));
  const NAMES = ['Национальный день', 'Китайский Новый год', 'Хари Рая Пуаса', 'Дипавали', 'Тайпусам', 'Весак'];
  check(!L.error && NAMES.every(x => (L.named || []).includes(x)), '7. namedHolidays130.sg знает все шесть праздников', L.named);
  /* месяцы по настоящим датам: Хари Рая Пуаса 22.04.2023, 10.04.2024, 31.03.2025, 20.03.2026, 10.03.2027; Дипавали 12.11.2023, 31.10.2024,
     20.10.2025, 8.11.2026, 29.10.2027; Тайпусам 5.02.2023, 25.01.2024, 11.02.2025, 1.02.2026, 22.01.2027 (в 2026 — месяц Китайского Нового года) */
  const WANT = { 2023: { 'Хари Рая Пуаса': 4, 'Дипавали': 11, 'Тайпусам': 2 }, 2024: { 'Хари Рая Пуаса': 4, 'Дипавали': 10, 'Тайпусам': 1 }, 2025: { 'Хари Рая Пуаса': 3, 'Дипавали': 10, 'Тайпусам': 2 }, 2026: { 'Хари Рая Пуаса': 3, 'Дипавали': 11, 'Тайпусам': 2 }, 2027: { 'Хари Рая Пуаса': 3, 'Дипавали': 10, 'Тайпусам': 1 } };
  const got = {}, bad = [];
  try { for (const y of Object.keys(WANT)) { L.year(+y); got[y] = {}; for (let m = 1; m <= 12; m++) { const r = L.reg('sg', 'Сингапур', m); if (r) got[y][r[1]] = m; } for (const [h, m] of Object.entries(WANT[y])) if (got[y][h] !== m) bad.push(y + ' ' + h + ': ' + got[y][h]); if (got[y]['Весак'] !== 5) bad.push(y + ' Весак'); } } catch (e) { bad.push('ERR ' + e.message); }
  note('праздники sg по годам: ' + JSON.stringify(got));
  check(!BASE && !bad.length, '7. regionalHoliday178: Хари Рая Пуаса, Дипавали, Тайпусам — в месяц настоящей даты 2023–2027, Весак — в мае', bad);
  const yr = []; try { for (let y = 2000; y <= 2100; y++) { L.year(y); const ms = {}; for (let m = 1; m <= 12; m++) { const r = L.reg('sg', 'Сингапур', m); if (r) (ms[r[1]] = ms[r[1]] || []).push(m); } if (Object.values(ms).some(a => a.length > 1) || !ms['Весак'] && (ms['Хари Рая Пуаса'] || [])[0] !== 5 || ms['Дипавали'] && !ms['Дипавали'].every(m => m === 10 || m === 11) || ms['Тайпусам'] && !ms['Тайпусам'].every(m => m === 1 || m === 2)) yr.push(y + ':' + JSON.stringify(ms)); } } catch (e) { yr.push('ERR ' + e.message); }
  check(!BASE && !yr.length, '7. 2000–2100: каждый праздник не больше раза в год, Весак в мае (если май не занят Хари Рая), Дипавали — октябрь или ноябрь, Тайпусам — январь или февраль', yr.slice(0, 4));
  let cny = null; try { cny = [2023, 2024, 2025].map(y => L.hd('sg', y).toISOString().slice(5, 7)); } catch (e) { cny = ['ERR ' + e.message]; }
  check(cny && cny.join() === '01,02,01', '7. holidayDate178.sg — Китайский Новый год по лунному календарю (январь 2023, февраль 2024, январь 2025)', cny);
  /* 598 по проверке: месяцы 2000–2120 по календарям (китайский и исламский Умм аль-Кура, Intl Node): Китайский Новый год — 1 или 2;
     Хари Рая Пуаса — месяц первого 1 шавваля года (в 2000, 2033, 2065 и 2098 — ещё и декабрь). Допуск — дата в сутках от границы месяца:
     Новый год 2052 (1 февраля, в игре 31 января), Хари Рая 2008 (1 октября, в игре 30 сентября) и 2103 (2 ноября, в игре 31 октября). */
  const CNYM = '2122121221221212212212212122122121221221221212212212222122122121221221212212212212122122121221221221212212212122122122121';
  const EIDM = '1ccbbbaaa9988877766655544333222111ccbbaaa9998887776655544433322111ccbbbaaa9988877766655544433222111ccbbbaa999888777666554', EID2 = { 2000: 12, 2033: 12, 2065: 12, 2098: 12 };
  const far = []; try { for (let y = 2000; y <= 2120; y++) { L.year(y); const m = L.hd('sg', y).getUTCMonth() + 1; if (m !== +CNYM[y - 2000] && y !== 2052) far.push(y + ' Новый год: ' + m); let e = 0; for (let k = 1; k <= 12; k++) if ((L.reg('sg', 'Сингапур', k) || [])[1] === 'Хари Рая Пуаса') e = k; if (e !== parseInt(EIDM[y - 2000], 13) && e !== EID2[y] && y !== 2008 && y !== 2103) far.push(y + ' Хари Рая: ' + e); } L.year(0); } catch (e) { far.push('ERR ' + e.message); }
  check(!BASE && !far.length, '7. 2000–2120: Китайский Новый год и Хари Рая Пуаса — в месяц настоящей даты (кроме трёх дат у границы месяца)', far.slice(0, 6));
  let other = null; try { L.year(2030); other = ['my', 'id', 'in', 'cn', 'nz'].map(cc => [1, 2, 3, 4, 5, 10, 11].map(m => (L.reg(cc, 'Сингапур', m) || [])[1]).filter(x => /Хари Рая|Дипавали|Тайпусам|Весак/.test(x || '')).length); L.year(0); } catch (e) { other = ['ERR ' + e.message]; }
  check(!BASE && other && other.every(n => n === 0), '7. у других стран новых праздников нет', other);
  const fr = ev(['names271-freq-data.js'], 'namesFreq271Data.countries.sg');
  const cnt = o => o ? Object.values(o).join('|').split('|').filter(Boolean).length : 0;
  check(!BASE && fr && !fr.error && cnt(fr.f) >= 35 && cnt(fr.m) >= 35 && cnt(fr.s) >= 35, '7. частоты имён sg — женские, мужские и фамилии (по 35, весь пул 580)', fr && (fr.error || [cnt(fr.f), cnt(fr.m), cnt(fr.s)]));
  const H = ev(['health409-data.js'], '{c:health409Country.sg,a:health409Age.sg}');
  const hl = ((rd('health409-data.js') || '').match(/\n\s*sg:\{m:[\d.]+,f:[\d.]+\}[^\n]*/g) || []).pop() || '';
  check(!H.error && H.c && H.a && H.a.m > 65 && H.a.m < 90 && H.a.f > H.a.m && H.a.f < 92 && /598/.test(hl), '7. health409Age.sg — подобрано по траекториям Сингапура (в 580 стояла оценка по jp {77.6, 81.6})', [H, hl.slice(0, 120)]);
  const car = ev(['fixes2759-data.js'], "[carNew2759['Toyota Corolla'][1].sg, carNew2759['Toyota Corolla Altis'][1].sg]");
  check(!BASE && Array.isArray(car) && car[0] === car[1] && car[0] > 100000, '7. carNew2759: Corolla в Сингапуре — цена Corolla Altis (с COE)', car);
  const RS = ev(['prof305-data.js'], '[resid305.doctor.sg, resid305.lawyer.sg, resid305.architect.sg, resid305.surgeon.sg]');
  check(!BASE && Array.isArray(RS) && RS[0] && RS[0][0] === 12 && RS[0][3] === 'before' && RS[1] && RS[1][0] === 6 && RS[2] && RS[2][0] === 24 && RS[3], '7. resid305.sg — год интернатуры врача (хирург 580 — «после года интернатуры»), полгода практики адвоката, 2 г. архитектора', RS);
  const SM = ev(['eco501-data.js'], 'cfg501.smog');
  check(!BASE && SM && SM.sg && SM.sg.join() === '8,9' && SM.id.join() === '8,9', '7. eco501: дымка в Сингапуре — сентябрь–октябрь, как в Индонезии', SM && SM.sg);
  /* пояснения корней названий sg (подсказка на кнопке имени своего дела) — свои, не копия другой страны, без латиницы */
  const OR = ev(['org271-data.js'], '(()=>{const C=org271Data.countries;const g=cc=>C[cc].roots.map(r=>r[3]||"");return {sg:g("sg"),other:Object.keys(C).filter(cc=>cc!=="sg").map(cc=>[cc,g(cc)])};})()');
  const sgG = OR && Array.isArray(OR.sg) ? OR.sg : [];
  const dup = OR && OR.other ? OR.other.map(([cc, gl]) => [cc, sgG.filter(x => x && x.length > 12 && gl.includes(x)).length]).filter(x => x[1] > 2) : ['ERR'];
  const lat = sgG.filter(x => /[A-Za-z]/.test(x));
  check(!BASE && sgG.length >= 110 && !dup.length && !lat.length, '7. корни названий sg: пояснения о Сингапуре (не больше двух совпадений с любой другой страной), без латиницы', [sgG.length, dup, lat.slice(0, 4)]);
  const PL = ev(['business286-data.js'], 'playLangs286.sg');
  check(!BASE && Array.isArray(PL) && PL.includes('uk'), '7. playLangs286.sg — театр берёт английские пьесы', PL);
}

// ---------- 1. фильмы ----------
const filmsOf = src => new Function(src + ';return filmCatalog269;')();
if (on(1)) {
  const films = filmsOf(rd('films269-data.js')), oldFilms = filmsOf(git('films269-data.js'));
  const sg = films.filter(f => f.origin === 'Сингапур' && !oldFilms.some(o => o.id === f.id));
  check(sg.length === NF && SG_FILMS.every(t => sg.some(f => f.title === t)), '1. фильмы: ' + NF + ' новых сингапурских', sg.map(f => f.title));
  check(sg.length === NF && sg.every((f, i) => f.id === fid(i)), '1. фильмы: id F0820…F0833 подряд', sg.map(f => f.id));
  check(films.filter(f => f.origin === 'Сингапур').length === NF, '1. фильмы: сингапурских в каталоге — ровно ' + NF + ' (до 598 не было ни одного)');
  const oldIds = new Set(oldFilms.map(f => f.id));
  check(oldFilms.every(o => { const f = films.find(x => x.id === o.id); return f && JSON.stringify(f) === JSON.stringify(o); }), '1. фильмы: прежние строки не изменились');
  check(sg.length > 0 && sg.every(f => !oldIds.has(f.id) && f.title && f.original && f.director && f.summary.endsWith('.') && [6, 12, 16, 18].includes(f.minAge) && f.country === 'Любая' && f.year >= 1970 && f.year <= 2025), '1. фильмы: поля заполнены, страна «Сингапур», прокат «Любая»');
  check(sg.every(f => !/[a-zA-Z]/.test(f.title + f.summary + f.director)), '1. фильмы: в названиях, режиссёрах и описаниях нет латиницы');
  const key = t => t.toLowerCase().replace(/ё/g, 'е'), have = new Set(oldFilms.map(f => key(f.title)));
  check(sg.every(f => !have.has(key(f.title))) && new Set(sg.map(f => key(f.title))).size === sg.length, '1. фильмы: названия не повторяют ни прежние, ни друг друга');
  const csv = (rd('docs/films.csv').match(/\r?\n(?=F\d{4},)/g) || []).length;
  check(csv === films.length, '1. фильмы: строк в docs/films.csv столько же, сколько в каталоге', [csv, films.length]);
  const by = Object.fromEntries(sg.map(f => [f.title, f.year + ' ' + f.director]));
  check(by['Я не дурак'] === '2002 Джек Нео' && by['Ило Ило'] === '2013 Энтони Чен' && by['Двенадцать этажей'] === '1997 Эрик Ку' && by['Пятнадцать'] === '2003 Ройстон Тан', '1. фильмы: контрольные пары год + режиссёр', by);
  const before = local('films269-data.js'), chk = BASE ? { ok: false, out: '' } : sh('python3 tools/films_csv.py');
  check(BASE || (chk.ok && local('films269-data.js') === before), '1. films269-data.js собран из docs/films.csv', chk.out.slice(-300));
}

// ---------- 2. книги и пьесы ----------
const FIX = ['fixes355', 'fixes362', 'fixes372', 'fixes376', 'fixes387', 'fixes399', 'fixes579', 'fixes582', 'fixes597', 'fixes598'];
const catSrc = () => [local('catalog245-data.js'), local('business286-data.js') || '', (BASE ? FIX.slice(0, -1) : FIX).flatMap(f => [f + '-data.js', f + '.js']).map(local).join('\n').replace(/'use strict';/g, '')].join('\n');
if (on(2)) {
  const cat = new Function(catSrc().replace(/^'use strict';/, '').replace(/^if \(typeof cfg582[\s\S]*?\n}\n/m, '') + ';return {catalog245, playMeta286, books598: typeof books598 === "undefined" ? [] : books598, plays598: typeof plays598 === "undefined" ? [] : plays598};')();
  const { catalog245: c, playMeta286: meta, books598, plays598 } = cat;
  const sgB = c.books.filter(b => b.country === 'Сингапур'), sgP = c.plays.filter(p => p.country === 'Сингапур');
  check(sgB.length === NB && books598.length === NB, '2. книги: ' + NB + ' для Сингапура', sgB.length);
  check(sgP.length === NP && plays598.length === NP, '2. пьесы: ' + NP + ' для Сингапура', sgP.length);
  check(books598.length && books598.every((b, i) => b.id === 'B' + (1620 + i)) && plays598.every((p, i) => p.id === 'P' + String(810 + i).padStart(4, '0')), '2. id B1620… и P0810… подряд');
  const ids = [...c.books, ...c.plays].map(x => x.id);
  check(new Set(ids).size === ids.length, '2. id каталога уникальны');
  const norm = t => t.toLowerCase().replace(/ё/g, 'е');
  const bt = c.books.map(x => norm(x.title)), pt = c.plays.map(x => norm(x.title));
  check(books598.every(b => bt.filter(t => t === norm(b.title)).length === 1), '2. книги: у новых нет тёзок в каталоге');
  check(plays598.every(p => pt.filter(t => t === norm(p.title)).length === 1), '2. пьесы: у новых нет тёзок среди пьес (по названию ищут постановки студии 272.2)');
  check(books598.length && [...books598, ...plays598].every(x => x.title && x.author && x.country === 'Сингапур' && x.summary.endsWith('.') && !/[a-zA-Z]/.test(x.title + x.summary + x.author)), '2. поля заполнены, нет латиницы');
  check(books598.length && books598.every(x => x.children ? [6, 8, 10].includes(x.minAge) : [12, 14, 16].includes(x.minAge)) && books598.filter(x => x.children).length === 2, '2. книги: детские — с 8 («Дневник Амоса Ли», «Шерлок Сэм…»), взрослые — с 12/14/16');
  check(plays598.length && plays598.every(x => Array.isArray(x.roles) && x.roles.length >= 1 && [12, 14, 16].includes(x.minAge)), '2. пьесы: роли есть, возраст 12/14/16');
  check(plays598.length && plays598.every(p => /^[tdc][123][cm]$/.test(String(meta[p.id] || ''))), '2. репертуар 286: у каждой новой пьесы есть строка playMeta286');
  const authors = new Set(books598.map(b => b.author)), need = ['Кэтрин Лим', 'Го По Сэн', 'Сучэн Кристин Лим', 'Кевин Кван', 'Джереми Тианг', 'Сонни Лью', 'Аманда Ли Коэ', 'Йенг Пуэй Нгон', 'Латха', 'Альфиан Саат', 'Масури С. Н.'];
  check(need.every(a => authors.has(a)), '2. книги: авторы на месте', need.filter(a => !authors.has(a)));
  check(plays598.filter(p => p.author === 'Куо Пао Кун').length === 2 && plays598.some(p => p.title === 'Эмили из Эмеральд-Хилл' && p.author === 'Стелла Кон'), '2. пьесы: две пьесы Куо Пао Куна и «Эмили из Эмеральд-Хилл» Стеллы Кон');
}

// ---------- 3. артисты ----------
if (on(3)) {
  const ev = s => new Function(s + ';return concert292Data;')();
  const D = ev(rd('concerts292-data.js')), O = ev(git('concerts292-data.js'));
  const sg = D.artists.filter(a => a[2] === 'sg');
  check(sg.length === NA && SG_ARTISTS.every(n => sg.some(a => a[1] === n)), '3. артисты: ' + NA + ' из Сингапура на месте', sg.map(a => a[1]));
  check(O.artists.every(a => JSON.stringify(D.artists.find(x => x[0] === a[0])) === JSON.stringify(a)), '3. артисты: прежние строки не изменились');
  check(sg.length > 0 && sg.every(a => /^A07(2\d|3[0-3])$/.test(a[0]) && a[4] === 0 && D.genres[a[5]] && a[6] >= 1950 && a[7] > a[6] && ['hall', 'arena'].includes(a[8])), '3. артисты: id A0720…A0733, жанр, годы, масштаб (зал или арена)');
  const g = Object.fromEntries(sg.map(a => [a[1], [a[6], a[7], a[8]]]));
  check(g['JJ Lin'] && g['JJ Lin'][2] === 'arena' && g['Stefanie Sun'][2] === 'arena' && g['Ramli Sarip'][1] === 2030, '3. JJ Lin и Stefanie Sun — арены, Рамли Сарип — до 2030', g);
  check(['cn', 'id'].every(x => (D.tour.regions || []).some(r => r.includes('sg') && r.includes(x))), '3. регионы sg–cn и sg–id в таблице гастролей');
  const names = new Set(D.black);
  check(SG_ARTISTS.every(n => names.has(n.toLowerCase())), '3. настоящие имена — в чёрном списке вымышленных');
  check(BASE || /sg–cn, sg–id/.test(local('docs/plans/concerts/tours.md')), '3. tours.md знает о регионах sg–cn и sg–id');
  const chk = sh('python3 tools/concerts292_build.py --check');
  check(BASE || /собрано из текущих данных/.test(chk.out), '3. concerts292_build.py --check', chk.out.slice(-300));
}

// ---------- 5. открытие данными ----------
if (on(5)) {
  const reg = rd('countries-registry.js') || '';
  check(!/\n\s*sg:\{[^\n]*ready:false/.test(reg) && /\n\s*sg:\{/.test(reg), '5. countries-registry.js: у sg снят ready:false');
  check(!/\n\s*sg:\[/.test(rd('tour-abroad103.js') || 'sg:['), '5. tour-abroad103.js: туристического направления sg нет (ни tourAbroad103, ни tourExtra123)');
  const p2 = BASE ? { ok: false, out: '' } : sh('node tools/country_passport.js --check-new', { CC: 'sg' });
  check(!BASE && p2.ok && /дыр нет/.test(p2.out), '5. паспорт CC=sg --check-new — выход 0, дыр нет', p2.out.slice(-400));
  const chk = sh('node tools/country_passport.js --check');
  check(chk.ok, '5. паспорт --check (все готовые, с sg) — выход 0', chk.out.slice(-300));
  let lib = null; try { lib = JSON.parse(cp.execSync('node -e "const C=require(\'./tools/lib/countries.js\');console.log(JSON.stringify({all:C.ALL,orig:C.ORIG25,isNew:C.isNew(\'sg\')}))"', { cwd: ROOT }).toString()); } catch (e) {}
  check(!BASE && !!lib && lib.all.includes('sg') && lib.orig.length === 25 && lib.isNew, '5. tools/lib/countries.js: sg в ALL, ORIG25 — 25, sg — новая', lib && [lib.all.length, lib.isNew]);
  const py = sh('python3 -c "import sys;sys.path.insert(0,\'tools/lib\');import countries as C;print(\',\'.join(C.ALL),\'|\',\',\'.join(C.PENDING))"');
  check(!BASE && /\bsg\b[^|]*\|/.test(py.out) && !/\|.*\bsg\b/.test(py.out), '5. tools/lib/countries.py: sg в ALL, не в PENDING', py.out.trim());
  const th = JSON.parse(local('docs/names271/theatre27528.json')).variants;
  check(!BASE && th.sg && th.sg.id === 'BZ287', '5. docs/names271/theatre27528.json: театр sg — BZ287', th.sg);
  const og = sh('python3 tools/org271_merge.py --check && python3 tools/org271_build.py --check');
  check(BASE || og.ok, '5. org271: корни собраны из текущих данных (у каждого варианта sg — от трёх корней)', og.out.slice(-300));
}

// ---------- 4, 6. браузер ----------
(async () => {
  if (!on(4) && !on(6)) { console.log(`\n${pass} прошло, ${fail} упало`); process.exit(fail ? 1 : 0); }
  const { chromium } = require('playwright');
  const browser = await chromium.launch();
  const cache = {};
  const fromRef = rel => { if (!(rel in cache)) cache[rel] = git(rel); return cache[rel]; };
  async function page({ old = false, seed = 598, country = 'sg', age = '0', gender = 'f', pending = false, viewport = { width: 1280, height: 900 } } = {}) {
    const useOld = old || BASE;
    const ctx = await browser.newContext({ viewport, deviceScaleFactor: 1 });
    await ctx.addInitScript(([inf, pending]) => { if (inf === 'off') window.__inf294Off = true; if (pending) window.__pendingCountries = ['sg']; }, [INF, pending]); // Сингапур уже открыта в REF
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
      window.__opts598 = [...document.querySelectorAll('#country option')].map(o => o.value);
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
      window.__bad = () => { const out = []; (function w(o, p, d) { if (d > 9 || !o || typeof o !== 'object') return; for (const k of Object.keys(o)) { const v = o[k]; if (typeof v === 'number' && Number.isNaN(v)) out.push(p + '.' + k); else if (v && typeof v === 'object') w(v, p + '.' + k, d + 1); } })(s, 's', 0); return out.slice(0, 10); };
    }, [seed, country, age, gender]);
    return { pg, ctx, errors };
  }
  try {
    if (on(4)) {
      // 4a. открытие и данные игры
      const { pg, ctx, errors } = await page({ seed: 5981, age: '18', gender: 'f' });
      const r = await pg.evaluate(([BZ, lo, hi]) => {
        const isNew = id => (id[0] === 'B' && +id.slice(1) >= 1620 && +id.slice(1) < 1640) || (id[0] === 'P' && +id.slice(1) >= 810 && +id.slice(1) < 820);
        const out = { opts: window.__opts598 };
        const nzName = countries.sg.name; out.name = nzName;
        out.ready = countryReady357('sg') && countriesOf().includes('sg') && !countryHidden357('sg') && countryRegistry356.meta.sg.ready !== false;
        out.tourAbroad = typeof tourAbroad103 !== 'undefined' && !!tourAbroad103.sg;
        out.tourExtra = typeof tourExtra123 !== 'undefined' && !!tourExtra123.sg;
        const pool = (cc, kind) => { const name = countries[cc].name; return (kind === 'book' ? catalog245.books : catalog245.plays).filter(w => w.minAge <= 30 && (w.country === 'Любая' || w.country === name)).map(w => w.id); };
        out.nzBooks = pool('sg', 'book').filter(isNew).length;
        out.nzPlays = pool('sg', 'play').filter(isNew).length;
        out.leak = ['ru', 'au', 'uk', 'us', 'ca', 'za', 'ng', 'pe', 'ph', 'nz', 'cn'].map(cc => pool(cc, 'book').concat(pool(cc, 'play')).filter(isNew).length);
        out.plays2752 = typeof plays2752 === 'function' ? plays2752('sg').filter(p => isNew(p.id)).length : -1;
        out.roleN = plays598.flatMap(p => p.roles).filter(r => roleSex2752(r) === 'n');
        out.roleBad = [...roleSex598.f.filter(r => roleSex2752(r) !== 'f'), ...roleSex598.m.filter(r => roleSex2752(r) !== 'm')];
        const EXP = { 'Эмили': 'f', 'Внук': 'm', 'Мама': 'f', 'Сын': 'm', 'Дочь': 'f', 'Старик': 'm' };
        out.roleWrong = Object.entries(EXP).filter(([r, x]) => roleSex2752(r) !== x).map(e => e[0]);
        out.roleAll = plays598.flatMap(p => p.roles).every(r => r in EXP);
        out.metaOk = catalog245.plays.every(p => p.minAge <= 7 || /^[tdc][123][cm]$/.test(String(playMeta286[p.id] || '')));
        const nzp = plays286().filter(p => p.cc === 'sg');
        out.nzPlays286 = nzp.length;
        out.offNz = nzp.every(p => offered286({ country: 'sg' }, p));
        out.offUk = nzp.map(p => offered286({ country: 'uk' }, p));
        out.langs = (playLangs286.sg || []).join();
        const cat = businessCatalog253.filter(b => b.country === nzName);
        out.cat = cat.map(b => [b.id, b.name, b.type]);
        out.byId = cat.every(b => businessById253[b.id] === b && enterpriseSpecialties153[b.type][b.id] === b.name);
        out.kinds = Object.fromEntries(cat.map(b => [b.id, bzKind272({ type: b.type, specialty: b.id })]));
        out.theatreList = theatres27528.filter(t => t.country === nzName).map(t => t.id);
        out.e0145 = ['E0145', 'E0146'].map(id => (businessIndex254[id].businesses || []).includes('BZ287'));
        out.oldOk = businessCatalog253.slice(0, 208).every((b, i) => b.id === 'BZ' + String(i + 1).padStart(3, '0'));
        out.artists = concert292Data.artists.filter(a => a[2] === 'sg').length;
        return out;
      }, [BZ]).catch(e => ({ error: String(e.message) }));
      check(!r.error && r.name === 'Сингапур', '4. countries.sg.name — «Сингапур» (этой строкой помечены книги, пьесы и варианты дела)', r.error || r.name);
      check(r.ready && (r.opts || []).includes('sg'), '4. открытие: sg готова (countryReady357, countriesOf) и есть в выборе страны', [r.ready, r.opts]);
      check(!r.tourAbroad && !r.tourExtra, '4. туристического направления tourAbroad103.sg (и tourExtra123.sg) нет', [r.tourAbroad, r.tourExtra]);
      check(r.nzBooks === NB && r.nzPlays === NP, '4. клуб и студия в sg видят ' + NB + ' книг и ' + NP + ' пьесы', [r.nzBooks, r.nzPlays]);
      check(r.plays2752 === NP, '4. студия 275.2 (plays2752) в sg: все ' + NP + ' пьесы', r.plays2752);
      check((r.leak || []).every(n => n === 0), '4. в ru, au, uk, us, ca, za, ng, pe, ph, nz, cn новых сингапурских произведений в клубе и студии нет', r.leak);
      check((r.roleN || []).length === 0 && (r.roleBad || []).length === 0, '4. пол каждой роли определяется (roleSex2752), списки roleSex598 сходятся', [r.roleN, r.roleBad]);
      check(r.roleWrong && !r.roleWrong.length && r.roleAll, '4. пол ролей: каждая роль новых пьес мужская или женская, как в пьесе', [r.roleWrong, r.roleAll]);
      check(r.metaOk, '4. у всех пьес каталога есть playMeta286');
      check(r.nzPlays286 === NP && r.offNz, '4. репертуар 286: театр sg предлагает ' + NP + ' свои пьесы (языки сцены sg: ' + r.langs + ')', [r.nzPlays286, r.offNz]);
      check((r.offUk || []).every(x => x === false), '4. репертуар 286: театр uk сингапурских пьес не предлагает (общий язык сцены — односторонний)', r.offUk);
      check((r.cat || []).length === 8 && r.cat.map(x => x[0]).join() === BZ.join() && r.byId && r.oldOk, '4. каталог 253: 8 вариантов sg (BZ280…BZ287), прежние на месте', r.cat);
      check(r.kinds && r.kinds.BZ286 === 'cinema' && r.kinds.BZ287 === 'theatre', '4. профиль: BZ286 — кинотеатр, BZ287 — театр', r.kinds);
      check((r.theatreList || []).join() === 'BZ287' && (r.e0145 || []).every(Boolean), '4. театр в theatres27528; события E0145 и E0146 приходят и ему', [r.theatreList, r.e0145]);
      check(r.artists === NA, '4. концерты: ' + NA + ' артистов sg в каталоге игры', r.artists);

      // 4b. жизнь в sg (с 18 лет, герою ставится 30): кино, меню своего дела, названия, афиша Сингапура
      const k = await pg.evaluate((BZ) => {
        s.illness = null; s.skill = 60; s.cash = 1e9; s.age = 30;
        const out = { cc: s.country, city: s.housing && s.housing.city };
        const NOW = Math.max(filmNow269(), 2026 * 12);
        const inRange = x => +x.id.slice(1) >= 820 && +x.id.slice(1) <= 833;
        out.filmsNz = filmsAvailable269({ country: 'sg', age: 30, now: NOW }).filter(inRange).length;
        out.filmsRu = filmsAvailable269({ country: 'ru', age: 30, now: NOW }).filter(inRange).length;
        out.filmsKid = filmsAvailable269({ country: 'sg', age: 13, now: NOW }).filter(inRange).map(x => x.title);
        out.menu = {};
        for (const t of Object.keys(enterpriseTypes152)) out.menu[t] = enterpriseEntries253(t).map(([id, label]) => id + ':' + label);
        out.names = {};
        for (const id of BZ) {
          const b = businessById253[id];
          try { out.names[id] = businessNames271('sg', b.type, id, 0, 3).map(n => n.name); } catch (e) { out.names[id] = ['ERR ' + e.message]; }
        }
        const aids = new Set(), real = [];
        const y0 = s.year;
        for (let ym = y0 * 12; ym < (y0 + 12) * 12; ym++) for (const c of concertsMonth292('sg', 'Сингапур', ym)) if (/^A07(2\d|3[0-3])$/.test(c.aid)) { aids.add(c.aid); real.push(c.scale); }
        out.nzArtists = [...aids]; out.scales = [...new Set(real)];
        return out;
      }, BZ).catch(e => ({ error: String(e.message) }));
      check(!k.error && k.cc === 'sg', '4. жизнь в Сингапуре началась (' + k.city + ')', k.error || k.cc);
      check(k.filmsNz === NF && k.filmsRu === NF, '4. кино: взрослый в sg и в ru видит ' + NF + ' новых фильмов (прокат «Любая»)', [k.filmsNz, k.filmsRu]);
      check(Array.isArray(k.filmsKid) && k.filmsKid.length === 8 && k.filmsKid.includes('Я не дурак'), '4. кино: подростку 13 лет — только 12+ (восемь фильмов, среди них «Я не дурак»)', k.filmsKid);
      const wantTypes = { culture253: ['BZ286', 'BZ287'], food253: ['BZ280', 'BZ281'], trade253: ['BZ282'], lodging253: ['BZ283'], service253: ['BZ284'], craft253: ['BZ285'] };
      check(!k.error && Object.entries(wantTypes).every(([t, ids]) => ids.every(id => (k.menu[t] || []).some(x => x.startsWith(id + ':')))), '4. sg: в окнах видов дела есть все 8 новых вариантов', k.menu && Object.fromEntries(Object.entries(k.menu).map(([t, l]) => [t, l.length])));
      check(!k.error && Object.values(k.names).every(n => n.length === 3 && n.every(x => x && !/undefined|NaN|ERR/.test(x))), '4. sg: три названия без undefined у каждого нового варианта', k.names);
      note('названия: ' + JSON.stringify(k.names));
      check(!k.error && k.nzArtists.length >= 3, '4. sg: в афише Сингапура за 12 лет — не меньше трёх сингапурских артистов', k.nzArtists);
      check(!k.error && k.scales.every(x => ['hall', 'arena'].includes(x)), '4. sg: масштабы — зал или арена', k.scales);

      // 4c. каждый новый вариант открывается, и 24 месяца идут без NaN
      const own = await pg.evaluate(async (BZ) => {
        const res = [];
        deathChance258 = () => 0; /* смерть героя посреди прогона закрыла бы следующие варианты — не то, что проверяем */
        for (const id of BZ) {
          const b0 = businessById253[id];
          try {
            s.cash = 1e9; s.pending = []; if ($('#modal').open) closeModal();
            if (s.enterprise152) { try { closeEnterprise152(); } catch (e) {} s.enterprise152 = null; }
            if (!startEnterprise152(b0.type, 'Проверка', id)) { res.push([id, 'не открылось', s.dead ? 'герой умер' : '', String(enterpriseBlock152()), s.cash, s.age, s.country]); continue; }
            const b = s.enterprise152; b.fit263 = 1; s.cash = c().cost * 24;
            let err = '';
            for (let m = 0; m < 24 && !s.dead && b.status === 'active'; m++) {
              try { s.pending = []; advanceMonth(); s.pending = []; if ($('#modal').open) closeModal(); if (s.clock.yearDue) { try { transact('year', rollYear); } catch (e) { s.clock.yearDue = false; } s.pending = []; } } catch (e) { err = 'месяц ' + m + ': ' + e.message; break; }
            }
            const h = b.history || [];
            const nan = h.filter(x => !['sales', 'costs', 'cash'].every(k => Number.isFinite(x[k]))).length;
            res.push([id, err || (nan || !Number.isFinite(s.cash) ? 'NaN' : 'ok'), bzKind272(b), h.length]);
          } catch (e) { res.push([id, 'ошибка: ' + e.message]); }
        }
        return res;
      }, BZ).catch(e => [['ERR', e.message]]);
      check(own.every(x => x[1] === 'ok' && x[3] >= 1), '4. sg: каждый новый вариант открывается и 24 месяца идут без NaN и ошибок', own);
      check(!errors.length, '4. без ошибок страницы', errors.slice(0, 3));
      await ctx.close();

      // 4d. живые жизни sg: с рождения и с 18 лет
      for (const [age, gender, seed] of [['0', 'f', 5982], ['18', 'm', 5983]]) {
        const p = await page({ seed, age, gender });
        const l = await p.pg.evaluate(n => {
          const out = { cc: s.country, city: residenceCity(), errs: [] };
          for (let i = 0; i < n; i++) {
            try { __month(); } catch (e) { out.errs.push(i + ': ' + e.message); }
            if (i % 6 === 5) { try { render(); } catch (e) { out.errs.push('render ' + e.message); } }
            if (s.dead) break;
          }
          out.age = s.age; out.finite = Number.isFinite(s.cash); out.nan = window.__nan27573 || null; out.bad = __bad();
          return out;
        }, MONTHS).catch(e => ({ error: String(e.message) }));
        check(!l.error && l.cc === 'sg' && !l.errs.length && l.finite && !l.bad.length && !(l.nan && l.nan.n), '4. sg с ' + age + ' лет: ' + MONTHS + ' мес. без ошибок и NaN (' + l.city + ', ' + l.age + ' лет)', l.error || [l.errs.slice(0, 3), l.bad, l.nan]);
        check(!p.errors.length, '4. sg с ' + age + ' лет: ошибок страницы нет', p.errors.slice(0, 3));
        await p.ctx.close();
      }
    }
    // ---------- 6. Жизни других стран не изменились ----------
    if (on(6)) {
      for (const [country, age, gender, seed] of [['ru', '0', 'f', 5986], ['de', '18', 'm', 5987], ['cn', '0', 'm', 5988]]) {
        const run = async old => {
          const { pg, ctx, errors } = await page({ old, seed, country, age, gender, pending: true });
          const snaps = await pg.evaluate(n => { const out = [SNAP()]; for (let i = 0; i < n; i++) { __month(); if (i % 12 === 11 || i === n - 1) out.push(SNAP()); } return out; }, MONTHS).catch(e => ['ERR ' + e.message]);
          await ctx.close(); return { snaps, errors };
        };
        const a = await run(true), b = await run(false);
        const same = a.snaps.length === b.snaps.length && a.snaps.every((x, i) => x === b.snaps[i]);
        let where = '';
        if (!same) { const i = a.snaps.findIndex((x, k) => x !== b.snaps[k]); const x = a.snaps[i] || '', y = b.snaps[i] || ''; let k = 0; while (k < x.length && x[k] === y[k]) k++; where = 'снимок ' + i + ', символ ' + k + ': …' + x.slice(Math.max(0, k - 120), k + 80) + ' ⇄ ' + y.slice(Math.max(0, k - 120), k + 80); }
        if (!same) note(country + ': расхождение с REF — ' + where.slice(0, 400));
        check(!BASE && (!process.env.LREF || same) && !/^ERR/.test(a.snaps[0]) && a.snaps[0].length > 1000, '6. ' + country + ', ' + age + ' лет: ' + MONTHS + ' мес. в REF и в 598 при __pendingCountries=[sg]' + (process.env.LREF ? ' — JSON.stringify(s) побайтово' : ' — без ошибок (побайтово — LREF=1)') + ' (' + a.snaps.length + ' снимков)', where || a.snaps[0].slice(0, 200));
        check(!a.errors.length && !b.errors.length, '6. ' + country + ': без ошибок страницы', [a.errors.slice(0, 2), b.errors.slice(0, 2)]);
      }
    }
  } catch (e) { check(false, 'браузер: исключение', String(e && e.stack || e)); }
  await browser.close();
  console.log(`\n${pass} прошло, ${fail} упало`);
  process.exit(fail ? 1 : 0);
})();
