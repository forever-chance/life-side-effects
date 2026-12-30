// Паспорт страны (12.12): какие страновые таблицы игры у какой страны заполнены, где запасной вариант, где дыра.
// Без браузера: файлы игры по порядку index.html грузятся в vm-контекст с заглушкой DOM (жизнь не начинается, s пуст).
//
//   node tools/country_passport.js            — сводка: таблиц, дыр у 11 поздних стран, список дыр по стране и по таблице
//   CC=it node tools/country_passport.js      — паспорт одной страны: что заполнено, что нет, где лежит и из чего собирается
//   CC=kz node tools/country_passport.js      — то же для новой страны (кода нет в игре): полный список того, что заполнить
//   node tools/country_passport.js --md       — markdown-отчёт (всё вместе)
//   node tools/country_passport.js --json     — сырые данные
//   node tools/country_passport.js --template kz [--out=путь] — 357: скелет данных новой страны: строка на каждую таблицу
//                                               (образец ru, kz: null, c:'Н'; сборка и как получено — из facts.json, если
//                                               есть) → docs/countries/kz/template.json; Д1 и Д2 заполняют по нему
//   CC=xx node tools/country_passport.js --check-new — 365: выход 1, если у новой страны (не из 25 исходных: kz, ke…) дыра:
//                                               «нет / пусто / шаблон» в полной таблице, «14 ранних» или каталоге без сознательного
//                                               пропуска и без запасного варианта; список кодов в коде без страны и без правила
//                                               (CODE_RULES); правило, у которого нет своей строки (passport357[cc]). «Решить» (NEWC
//                                               'decide' и разреженные таблицы) — печатается, но не дыра. verify_newcountry.js.
//   node tools/country_passport.js --check    — выход 1, если у какой-то из 25 стран дыра без запасного варианта
//                                               в «полной» таблице (у которой ≥ 20 стран); исключения — EXPECT ниже
//                                               349: строка, пропавшая из полной таблицы (у 24 остальных она есть), при запасном
//                                               варианте у читателя — в --check предупреждение, в --check --strict — дыра
//
// Что считается таблицей: объект, у которого ≥ 10 ключей — коды стран, или ≥ 4 кода и коды — не меньше половины ключей
// (обход глобальных имён до глубины 4); объект с ключами «cc|город» и т. п. — по приставке; каталог — массив записей
// с полем country/cc/origin (код или русское название страны). Статус страны в таблице:
//   есть        — ключ есть, значение не пустое;
//   шаблон      — у всех 11 поздних стран одно и то же значение, а у первых 14 — разное (заглушка «одна строка на всех»);
//   пусто       — ключ есть, значение пустое ([], {}, '', null);
//   запасной    — ключа нет, но в таблице есть ключ по умолчанию (_ default other any *) или читатель в коде пишет
//                 T[cc] || … / T[cc] ?? … (найдено поиском по исходникам — эвристика, проверяйте глазами);
//   нет         — ключа нет и запасного не нашлось.
// Плюс буквальные таблицы в коде ({nl:…, rs:…} внутри функций не-data файлов) и списки кодов стран в коде.
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const ROOT = path.resolve(__dirname, '..');
const { FIRST, LATE, KNOWN } = require('./lib/countries'); // 356: коды и порядок — из реестра стран (countries-registry.js)
const ARGS = process.argv.slice(2);
const MD = ARGS.includes('--md'), JSONOUT = ARGS.includes('--json'), CHECK = ARGS.includes('--check');
const ONE = (process.env.CC || '').trim().toLowerCase();
// 357: --template kz — скелет данных новой страны
const TEMPLATE = (() => { const i = ARGS.indexOf('--template'); return i >= 0 ? String(ARGS[i + 1] || ONE || '').trim().toLowerCase() : ''; })();
// 358: страна, которая заводится (реестр: known, ready:false), с CC= или --template считается вместе с готовыми — так
// паспорт видит её строки (Д1, Д2). Без CC — только готовые, как было.
const PENDING358 = [ONE, TEMPLATE].filter((cc, i, a) => cc && a.indexOf(cc) === i && KNOWN.includes(cc) && !FIRST.concat(LATE).includes(cc));
const ALL = FIRST.concat(LATE, PENDING358), ALLSET = new Set(ALL);
// 571 по проверке: «таблица стран ли это» — по всем кодам реестра (KNOWN), а не только по столбцам паспорта: строка новой
// страны (nz) в маленькой таблице (prof295Data.license.countries.midwife: ru uk nl kz ke ar ae ph nz) иначе опускала долю
// «наших» ключей ниже половины, и таблица пропадала из паспорта и чек-листов. Столбцы (ALL) — прежние.
const KNOWNSET = new Set(KNOWN.concat(ALL));
const OUTARG = (ARGS.find(a => a.startsWith('--out=')) || '').slice(6);
// Сознательные пропуски (законы, которых в стране нет, слои поздних стран и т. п.): таблица → почему.
// --check их не считает. Дописывайте сюда только с причиной.
const EXPECT = {
  'expansion95': 'слой 11 поздних стран: первые 14 живут в countries / economy97',
  'carMarkets95': 'слой 11 поздних стран',
  'homeArt95': 'слой 11 поздних стран',
  'surrCost27519': 'суррогатное материнство — немногие страны, остальным честный отказ',
  'region27519': 'по умолчанию eu',
  'uniNames271': 'ru не переименовывается (решение 271)',
  'renamedUnis271': 'ru не переименовывается (решение 271)',
  'houseCrop553': 'обрезка картинок домов по имени файла: у страны без своих рисунков дома берут картинки другой страны (569 по проверке)',
  'parentLaw27519': 'jp — пустая строка сознательно: самый строгий вариант',
  'theatres27528': 'у es и uk театры — прежние BZ023 / BZ038 каталога 253',
  'cityNotes87': 'запасной в читателе: places190 → countryNotes87 (видно только в timeline88)',
  'bigCities288': 'только большие агломерации',
  'petCountry2772': 'поправки к общей доле животных: у кого строки нет — общая доля',
  'resid305.lawyer': 'стажировка адвоката — только где она есть по закону',
  // 360: Казахстан, Д2 — что у новой страны сознательно пусто
  'resid305.doctor': 'врач без ординатуры там, где после диплома сразу аккредитация (ru br kr tr in ma kz)',
  // 362: Д3 — казахские пьесы лежат в своей таблице plays362 (fixes362-data.js), plays355 — только поздние страны 355
  'plays355': 'у kz пьесы — plays362 (fixes362-data.js); эта таблица — только 355',
  'resid305.clinpsych': 'стажировка клинического психолога — только где она есть по закону',
  'prof290Data.uniLevels': 'специальности заведения сверх названий программ (match.json byUni): магистратура библиотекаря и архивиста — us uk ca au; 372: бакалавриат фармации и физиотерапии — ke (по плану страны, если «Где учиться» иначе пуст)',
  'extraNames': 'добавка к именам первых 14 стран; у поздних и новых имена — names271 (пулы и частоты)',
  'extraSurnames': 'добавка к фамилиям первых 14 стран; у поздних и новых — names271',
  // 580: у города-государства (Сингапур) — один город: ни городков вокруг, ни колледжей 505, ни переезжавших программ
  'smallPlaces288': 'городки и деревни — только где они есть вокруг города',
  'unis505': 'колледжи 505 — только где у заведений страны в городе нет ремёсел, сервиса или ухода',
  'aliasPrograms27914': 'прежние id подготовки — только у программ, переезжавших между городами',
  // 562: ключи houseCrop553 — имена картинок домов (au_01…), не страны; у новых стран картинки общие (homeArt95)
  'houseCrop553': 'ключи — имена картинок домов assets/houses (tools/houses553_crop.py); у новых стран картинок своих нет',
};
// Таблицы, которые игра больше не читает для страны (их место заняла другая) — не дыры. Ключ: путь таблицы или «файл имя».
const SUPERSEDED = {
  'cityPoints57': 'расстояния считает residentialDistance173 по cityCoordinates173 (25 стран)',
  'atlasCityPoints89': 'точки городов дописывает additionalCityPoints173 (25 стран)',
  'travel86.js points': 'карту atlas86 заменила карта geography89 (atlasOpen89, координаты 173)',
  'travel52.js daily': 'цену дня считает travelStay100 (25 стран)',
  'institutionNames32': 'у поздних названия вузов — unis2791 и uniNames271',
  'additionalResidenceCities': 'добавка городов к спискам первых 14, у поздних города заведены сразу',
  'family231.js months': '360: у kz строка сразу в citizenshipRules231 (358); эта таблица — только 11 поздних',
  'rights31.js studyCaps': '360: у kz строка сразу в countryRights31 (358); эта таблица — только 11 поздних',
};
// 365: сознательные пропуски (EXPECT, SUPERSEDED) — для новой страны (не из 25 исходных: kz, ke…) у каждого свой смысл:
//   skip   — не нужно: закрытый слой или таблица заменена другой (что заполнить вместо — в тексте);
//   decide — по закону или смыслу: строка — только если это есть в стране (иначе пропуск честный);
//   need   — пропуск только у исходных стран, новой стране строка нужна (данные).
// Таблица, которой здесь нет, но которая в SUPERSEDED, — skip. Новый сознательный пропуск — строка в EXPECT и здесь.
const NEWC = {
  'expansion95': ['need', 'основа новой страны (как expansion95.kz, 358)'],
  'carMarkets95': ['need', 'рынок машин новой страны (как carMarkets95.kz, 360)'],
  'homeArt95': ['skip', 'дома новой страны — строки houseCatalog41 (house-catalog41.js, по образцу 358), картинки — общие'],
  'houseCrop553': ['skip', '562: ключи — имена картинок домов, не страны; рамку картинки строит tools/houses553_crop.py'],
  'surrCost27519': ['decide', 'суррогатное материнство — строка, только если оно в стране разрешено и есть клиники'],
  'region27519': ['need', 'регион путей к родительству (eu/am/as/…; запасной eu — не для всех)'],
  'uniNames271': ['need', 'названия шаблонных вузов <cc>-u0…u9 по профилю (как uniNames271.kz, 360)'],
  'renamedUnis271': ['need', 'переименованные вузы новой страны — вместе с uniNames271'],
  'houseCrop553': ['skip', 'обрезка картинок домов по имени файла: дома новой страны — картинки страны-образца из houseCatalog41, их обрезка уже есть (569 по проверке)'],
  'parentLaw27519': ['need', 'закон о путях к родительству (суррогатное, усыновление, донорство) — шаги по году'],
  'theatres27528': ['need', 'свой театр в каталоге 253 (как BZ178 у kz, business362-data.js)'],
  'cityNotes87': ['decide', 'заметка о городе — по желанию: читатель берёт places190, потом countryNotes87'],
  'bigCities288': ['decide', 'только большие агломерации: город новой страны — строкой, если он такой'],
  'petCountry2772': ['decide', 'поправка к общей доле животных — только если в стране она заметно другая'],
  'resid305.lawyer': ['decide', 'стажировка адвоката — строка, только если она есть по закону'],
  'resid305.doctor': ['decide', 'ординатура врача — строка, если после диплома нужна ординатура (иначе — сразу аккредитация)'],
  'resid305.clinpsych': ['decide', 'стажировка клинического психолога — строка, только если она есть по закону'],
  'plays355': ['skip', 'пьесы новой страны — свой data-файл по образцу plays362 (fixes362-data.js)'],
  'prof290Data.uniLevels': ['skip', 'специальности заведения сверх названий программ (match.json byUni): магистратура библиотекаря и архивиста — us uk ca au; 372: бакалавриат фармации и физиотерапии — ke (по плану страны, если «Где учиться» иначе пуст)'],
  'extraNames': ['skip', 'имена новой страны — names271 (docs/names271 → names271_build.py)'],
  'extraSurnames': ['skip', 'фамилии новой страны — names271 (docs/names271 → names271_build.py)'],
  'institutionNames32': ['skip', 'названия вузов новой страны — unis2791 (--add) и uniNames271'],
  'additionalResidenceCities': ['skip', 'города новой страны — сразу в cities[cc]'],
  'family231.js months': ['skip', 'срок гражданства новой страны — сразу в citizenshipRules231'],
  'rights31.js studyCaps': ['skip', 'право студента работать — сразу в countryRights31'],
  // 580: Сингапур — город-государство: один город, все направления колледжей уже есть у своих заведений
  'smallPlaces288': ['decide', 'городки и деревни вокруг города — строки, только если они есть (у города-государства Сингапура — нет)'],
  'unis505': ['decide', 'колледжи 505 — только где у заведений страны в городе нет ремёсел, сервиса или ухода'],
  'aliasPrograms27914': ['decide', 'прежние id подготовки 279.1–279.1.3 — только у программ, переезжавших между городами (у страны из одного города их нет)'],
  'houseCrop553': ['skip', '570 по проверке: ключ — имя картинки дома; у новой страны картинки домов — чужие (houseCatalog41 по образцу), обрезка — у них'],
};
const ORIG25 = new Set(FIRST.concat(LATE)); // 365: 25 исходных стран (до 357); остальные коды — «новые»
const isNew = cc => !ORIG25.has(cc);
function newcOf(r){
  const keys = [r.path, r.path.replace(/ \(.*\)$/, ''), r.path.split(/[.\[ ]/)[0]];
  if(r.type === 'в коде') keys.unshift(r.path.replace(/:\d+ /, ' '));
  for(const k of keys) if(NEWC[k]) return NEWC[k];
  if(r.sup) return ['skip', r.expect];
  return null;
}
// 365: списки кодов стран в коде (≥ 10), где новой страны нет, — по правилу, а не дыра. Ключ — «файл имя». need — выражение,
// которое у страны cc должно быть непустым (её строка в другой таблице); без need — отсутствие и есть правило.
const CODE_RULES = {
  'visas86.js ukVisa106': { why: 'выезд с паспортом новой страны — строка passport357[cc] (country357-data.js): она важнее этих списков', need: 'passport357' },
  'visas86.js russianEvisa110': { why: 'выезд с паспортом новой страны — строка passport357[cc] (country357-data.js)', need: 'passport357' },
  'visas86.js usWaiver111': { why: 'выезд с паспортом новой страны — строка passport357[cc] (country357-data.js)', need: 'passport357' },
  'biz329.js world329': { why: 'ключи кухонь «известных по всему миру», а не страны: кухня новой страны за границей — «редкая», пока её блюда не готовят в двух странах (meet277 dishes)' },
};
function ruleOf(l){ return l.name ? CODE_RULES[l.file + ' ' + l.name] || null : null; }
function ruleNeed(G, rule, cc){
  if(!rule || !rule.need) return true;
  try { const v = vm.runInContext('typeof ' + rule.need + "!=='undefined'?" + rule.need + '[' + JSON.stringify(cc) + ']:undefined', G.ctx); return !isEmpty(v); } catch(e){ return false; }
}
const AMBIG = new Set(['no', 'in', 'id', 'it', 'ma', 'ca', 'de', 'es']);
const FALLBACK_KEYS = ['_', 'default', 'other', 'any', '*', 'all', 'base', 'def', 'world'];

// ---------- загрузка игры ----------
function stub(){ const f = function(){ return P; }; const P = new Proxy(f, { get(t, k){ if(k === Symbol.toPrimitive) return () => ''; if(k === 'then') return undefined; if(k === 'length') return 0; return P; }, set(){ return true; }, apply(){ return P; }, construct(){ return P; }, has(){ return true; } }); return P; }
function loadGame(){
  const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  const files = [...html.matchAll(/<script src="([^"?]+)/g)].map(m => m[1]);
  const ls = new Map();
  const lsObj = { getItem: k => ls.has(k) ? ls.get(k) : null, setItem: (k, v) => ls.set(k, String(v)), removeItem: k => ls.delete(k), key: i => [...ls.keys()][i] ?? null, get length(){ return ls.size; }, clear: () => ls.clear() };
  const quiet = { log(){}, warn(){}, error(){}, info(){}, debug(){} };
  const g = { console: quiet, setTimeout: () => 0, clearTimeout(){}, setInterval: () => 0, clearInterval(){}, requestAnimationFrame: () => 0, queueMicrotask(){},
    Math, Date, JSON, Promise, Intl, TextEncoder, TextDecoder, structuredClone, document: stub(), navigator: { userAgent: 'node', language: 'ru', storage: {} },
    location: { href: 'http://x/', search: '', hash: '', reload(){} }, localStorage: lsObj, sessionStorage: lsObj, addEventListener(){}, removeEventListener(){},
    matchMedia: () => ({ matches: false, addEventListener(){}, addListener(){} }), getComputedStyle: () => stub(), innerWidth: 1200, innerHeight: 800,
    Image: function(){}, fetch: () => Promise.reject(new Error('offline')), performance: { now: () => 0 }, alert(){}, confirm: () => false, prompt: () => null,
    CSS: { escape: x => x }, Event: function(){}, CustomEvent: function(){}, MutationObserver: function(){ this.observe = () => {}; this.disconnect = () => {}; },
    ResizeObserver: function(){ this.observe = () => {}; this.disconnect = () => {}; }, HTMLElement: function(){}, Element: function(){}, Node: function(){},
    history: { pushState(){}, replaceState(){} }, screen: { width: 1200, height: 800 },
    atob: x => Buffer.from(x, 'base64').toString('binary'), btoa: x => Buffer.from(x, 'binary').toString('base64'), crypto: require('crypto').webcrypto };
  g.window = g; g.self = g; g.globalThis = g;
  const ctx = vm.createContext(g);
  const errs = [], owner = new Map(), src = new Map();
  for(const f of files){
    let text; try { text = fs.readFileSync(path.join(ROOT, f), 'utf8'); } catch(e){ errs.push([f, 'нет файла']); continue; }
    src.set(f, text);
    for(const m of text.matchAll(/(?:^|[;\n}{)]\s*)(?:const|let|var|function)\s+([A-Za-z_$][\w$]*)/g)) if(!owner.has(m[1])) owner.set(m[1], f);
    try { vm.runInContext(text, ctx, { filename: f, timeout: 20000 }); } catch(e){ errs.push([f, String(e && e.message || e).slice(0, 140)]); }
  }
  return { ctx, files, errs, owner, src };
}

// ---------- поиск таблиц ----------
function isEmpty(v){ if(v == null || v === '') return true; if(Array.isArray(v)) return v.length === 0; if(typeof v === 'object'){ try { return Object.keys(v).length === 0; } catch(e){ return false; } } return false; }
function sig(v){ try { return JSON.stringify(v, (k, x) => typeof x === 'function' ? 'ƒ' : x); } catch(e){ return String(v); } }
const SKIP_ROOTS = new Set(['s', 'window', 'globalThis', 'self', 'document', 'localStorage', 'sessionStorage', 'console', 'ctx']);
function findTables(G){
  const { ctx, owner } = G;
  const ev = x => vm.runInContext(x, ctx);
  const ru = {}; try { const C = ev('countries'); for(const cc of ALL) if(C[cc] && C[cc].name) ru[C[cc].name] = cc; } catch(e){}
  const tables = [], catalogs = [], seen = new Set();
  const city = {}; try { const CI = ev('cities'); for(const cc of new Set([...ALL, ...Object.keys(CI)])) for(const c of (CI[cc] || [])) if(!city[c]) city[c] = cc; } catch(e){}
  const PREFIX = new RegExp('^(' + ALL.join('|') + ')[|:~\\-_.]');
  const PREFIXK = new RegExp('^(' + KNOWN.join('|') + ')[|:~\\-_.]');
  function visit(v, p, d, root){
    if(!v || typeof v !== 'object' || seen.has(v)) return;
    seen.add(v);
    let keys; try { keys = Object.keys(v); } catch(e){ return; }
    if(Array.isArray(v)){
      if(v.length >= 12 && v.length <= 200000){
        const sample = v.slice(0, 400).filter(x => x && typeof x === 'object' && !Array.isArray(x));
        for(const fld of ['country', 'cc', 'origin', 'countryCode']){
          const vals = sample.map(x => { try { return x[fld]; } catch(e){ return undefined; } }).filter(x => typeof x === 'string');
          const hit = new Set(vals.map(x => ALLSET.has(x) ? x : ru[x]).filter(Boolean));
          if(hit.size >= 4){
            const cnt = {}; for(const cc of ALL) cnt[cc] = 0;
            for(const x of v){ if(!x || typeof x !== 'object') continue; let c; try { c = x[fld]; } catch(e){ continue; } c = ALLSET.has(c) ? c : ru[c]; if(c) cnt[c]++; }
            catalogs.push({ path: p, root, field: fld, n: v.length, cnt });
            return;
          }
        }
      }
      if(d < 3 && v.length <= 60) v.forEach((x, i) => visit(x, p + '[' + i + ']', d + 1, root));
      return;
    }
    const cck = keys.filter(k => KNOWNSET.has(k)); /* 571 по проверке: по всем кодам реестра */
    // 570 по проверке: коды стран реестра вне счёта (новые и заводящиеся: ke ar ae ph pe…) не считаются «чужими» ключами —
    // иначе строка новой страны в маленькой таблице (residAbroad321.to, допуск акушерки 295) прятала её из паспорта прежних.
    const own = keys.filter(k => ALLSET.has(k) || !KNOWN.includes(k)), ckn = keys.filter(k => ALLSET.has(k) || KNOWN.includes(k)); /* 569: коды неготовых стран реестра (ng) — тоже коды стран: таблица с их строкой не перестаёт быть страновой */
    if(cck.length >= 10 || (cck.length >= 4 && ckn.length * 2 >= own.length)){
      tables.push({ path: p, root, obj: v, kind: 'cc', keys });
      return;
    }
    if(keys.length >= 8){
      const ck = keys.filter(k => city[k]);
      if(ck.length >= 8 && ck.length * 2 >= keys.length){
        const cnt = {}; for(const cc of ALL) cnt[cc] = 0;
        // Как для префиксов ниже, узнаём города всех стран, считаем только ALL.
        for(const k of ck) if(ALLSET.has(city[k])) cnt[city[k]]++;
        if(Object.values(cnt).filter(Boolean).length >= 4){ catalogs.push({ path: p, root, field: 'ключ — город', n: keys.length, cnt }); return; }
      }
      // 582: большинство — по всем кодам реестра (как у таблиц выше), счёт — по странам ALL: иначе вузы новой страны в
      // маленьком каталоге (prof290Data.uniLevels) прятали его из паспорта прежних.
      const pk = keys.filter(k => PREFIXK.test(k));
      if(pk.length * 2 >= keys.length){
        const cnt = {}; for(const cc of ALL) cnt[cc] = 0;
        for(const k of pk){ const c = k.match(PREFIXK)[1]; if(c in cnt) cnt[c]++; }
        if(Object.values(cnt).filter(Boolean).length >= 4){ catalogs.push({ path: p, root, field: 'ключ «cc|…»', n: keys.length, cnt }); return; }
      }
    }
    if(d >= 4 || keys.length > 3000) return;
    for(const k of keys){
      let x; try { const desc = Object.getOwnPropertyDescriptor(v, k); if(desc && desc.get) continue; x = v[k]; } catch(e){ continue; }
      if(x && typeof x === 'object') visit(x, p + (/^[A-Za-z_$][\w$]*$/.test(k) ? '.' + k : '[' + JSON.stringify(k) + ']'), d + 1, root);
    }
  }
  const names = [...owner.keys()].filter(n => !SKIP_ROOTS.has(n));
  for(const n of names){
    let v; try { v = ev('typeof ' + n + "!=='undefined'?" + n + ':undefined'); } catch(e){ continue; }
    if(v && typeof v === 'object') visit(v, n, 0, n);
  }
  return { tables, catalogs, ru };
}

// ---------- запасной вариант в коде ----------
function codeFallback(G, t){
  const segs = t.path.split(/\.|\[/).map(x => x.replace(/[\]"]/g, ''));
  const last = segs[segs.length - 1];
  if(!/^[A-Za-z_$][\w$]*$/.test(last)) return null;
  const root = segs[0];
  const re = new RegExp('\\b' + last.replace(/\$/g, '\\$') + '\\s*(?:\\?\\.)?\\[[^\\]\\n]{1,60}\\](?:\\s*(?:\\?\\.|\\.)\\s*[\\w$]+|\\s*\\?\\.\\[[^\\]\\n]{1,40}\\]|\\s*\\[[^\\]\\n]{1,40}\\])*\\s*(\\|\\||\\?\\?)\\s*([^;,\\n]{0,48})');
  const re2 = new RegExp('\\b' + last.replace(/\$/g, '\\$') + '\\s*\\?\\.\\[');
  for(const [f, text] of G.src){
    if(text.indexOf(last) < 0 || text.indexOf(root) < 0) continue;
    const m = text.match(re);
    if(m) return f + ': …' + m[0].slice(0, 90).replace(/\s+/g, ' ');
    if(re2.test(text)) return f + ': ' + last + '?.[…] (пусто, если страны нет)';
  }
  return null;
}

function classify(G, found){
  const rows = [];
  for(const t of found.tables){
    const st = {}, obj = t.obj;
    for(const cc of ALL){
      let has = false, v; try { has = Object.prototype.hasOwnProperty.call(obj, cc); v = has ? obj[cc] : undefined; } catch(e){ has = false; }
      st[cc] = has ? (isEmpty(v) ? 'пусто' : 'есть') : 'нет';
    }
    // шаблон: у поздних одно значение на всех, у первых 14 — разные
    const lateHave = LATE.filter(cc => st[cc] === 'есть');
    if(lateHave.length === LATE.length){
      const ls = new Set(LATE.map(cc => sig(obj[cc])));
      const fs14 = new Set(FIRST.filter(cc => st[cc] === 'есть').map(cc => sig(obj[cc])));
      if(ls.size === 1 && fs14.size >= 3 && !fs14.has([...ls][0])) for(const cc of LATE) st[cc] = 'шаблон';
    }
    // повтор внутри значения: ['итальянское','итальянское'], когда у первых 14 элементы разные
    {
      const dupl = cc => { const v = obj[cc]; return Array.isArray(v) && v.length >= 2 && v.every(x => typeof x === 'string') && new Set(v).size === 1; };
      const fOk = FIRST.filter(cc => st[cc] === 'есть' && Array.isArray(obj[cc]) && obj[cc].length >= 2 && !dupl(cc)).length;
      if(fOk >= 10) for(const cc of ALL) if(st[cc] === 'есть' && dupl(cc)) st[cc] = 'шаблон';
    }
    if(!ALL.some(cc => st[cc] === 'шаблон')){
      const lsig = {}; for(const cc of LATE) if(st[cc] === 'есть'){ const k = sig(obj[cc]); (lsig[k] = lsig[k] || []).push(cc); }
      const fsig = new Set(FIRST.filter(cc => st[cc] === 'есть').map(cc => sig(obj[cc])));
      if(fsig.size >= 10) for(const k in lsig) if(lsig[k].length >= 4 && !fsig.has(k)) for(const cc of lsig[k]) st[cc] = 'шаблон';
    }
    const fbKey = FALLBACK_KEYS.find(k => Object.prototype.hasOwnProperty.call(obj, k));
    const missing = ALL.filter(cc => st[cc] === 'нет');
    let fb = null;
    if(fbKey) fb = 'ключ «' + fbKey + '» в таблице';
    else if(missing.length) fb = codeFallback(G, t);
    if(fb) for(const cc of missing) st[cc] = 'запасной';
    const n = ALL.filter(cc => st[cc] === 'есть').length;
    // уверенность значения, если таблица её хранит: A/В — высокая, B/С — средняя, C/Н — низкая
    const conf = {};
    for(const cc of ALL){ if(st[cc] !== 'есть') continue; const c = confOf(obj[cc]); if(c) conf[cc] = c; }
    if(Object.keys(conf).length < 10) for(const k in conf) delete conf[k];
    const row = { conf, type: 'таблица', path: t.path, file: G.owner.get(t.root) || '?', st, fb, n, expect: EXPECT[t.root] || EXPECT[t.path] || SUPERSEDED[t.path] || null, sup: !!SUPERSEDED[t.path], sample: shape(obj) };
    Object.defineProperty(row, 'tobj', { value: obj, enumerable: false }); // 357: для --template (в --json не идёт)
    rows.push(row);
  }
  for(const c of found.catalogs){
    const st = {}; for(const cc of ALL) st[cc] = c.cnt[cc] > 0 ? 'есть' : 'нет';
    const n = ALL.filter(cc => st[cc] === 'есть').length;
    const row = { type: 'каталог', path: c.path + ' (' + c.field + ')', file: G.owner.get(c.root) || '?', st, cnt: c.cnt, fb: null, n, expect: EXPECT[c.root] || EXPECT[c.path] || null /* 360: и по пути каталога */, sample: c.n + ' записей' };
    Object.defineProperty(row, 'cpath', { value: c.path, enumerable: false }); Object.defineProperty(row, 'cfield', { value: c.field, enumerable: false }); // 357
    rows.push(row);
  }
  // пары «таблица + таблицаNone» (виза выпускника 322, служба 321): вместе покрывают страны
  for(const r of rows.slice()){
    const twin = rows.find(x => x !== r && x.path === r.path + 'None');
    if(!twin) continue;
    for(const cc of ALL) if(twin.st[cc] === 'есть' && r.st[cc] !== 'есть') r.st[cc] = 'есть';
    r.path += ' + ' + twin.path; r.n = ALL.filter(cc => r.st[cc] === 'есть').length; r.fb = r.n === ALL.length ? null : r.fb;
    rows.splice(rows.indexOf(twin), 1);
  }
  // категория: полная (≥ 20 стран), «14 ранних» (все первые 14 есть, у поздних нет), разреженная (по смыслу — список некоторых стран)
  for(const r of rows){
    const f14 = FIRST.every(cc => r.st[cc] === 'есть' || r.st[cc] === 'шаблон');
    r.cat = r.n >= 20 ? 'полная' : (f14 ? '14 ранних' : 'разреженная');
  }
  rows.sort((a, b) => a.file.localeCompare(b.file) || a.path.localeCompare(b.path));
  return rows;
}
function confOf(v){
  const map = { A: 'высокая', 'В': 'высокая', B: 'средняя', 'С': 'средняя', C: 'низкая', 'Н': 'низкая' };
  let c = null;
  try {
    if(Array.isArray(v)){ for(let i = v.length - 1; i >= 0; i--) if(typeof v[i] === 'string' && map[v[i]]){ c = v[i]; break; } }
    else if(v && typeof v === 'object'){ c = typeof v.c === 'string' ? v.c : typeof v.conf === 'string' ? v.conf : null; }
  } catch(e){}
  return c && map[c] || null;
}
function shape(obj){
  const cc = ['nl', 'ru', 'de', 'us'].find(k => obj && Object.prototype.hasOwnProperty.call(obj, k));
  if(!cc) return '';
  let v; try { v = obj[cc]; } catch(e){ return ''; }
  if(Array.isArray(v)) return cc + ': массив [' + v.length + ']';
  if(v && typeof v === 'object'){ const k = Object.keys(v); return cc + ': {' + k.slice(0, 8).join(', ') + (k.length > 8 ? ', …' : '') + '}'; }
  return cc + ': ' + String(sig(v)).slice(0, 40);
}

// ---------- пробы: страновая логика в функциях ----------
function runProbes(G){
  const ev = x => vm.runInContext(x, G.ctx), rows = [], text = [];
  // визы: цель, куда всем 24 паспортам «visa» — хвост функции, а не правило
  try {
    const st = {}, desc = [];
    for(const tg of ALL){
      const r = {}; for(const p of ALL){ if(p === tg) continue; let v; try { v = ev('visaRule86(' + JSON.stringify(p) + ',' + JSON.stringify(tg) + ",'public',new Date(Date.UTC(2026,5,1)))"); } catch(e){ v = 'ошибка'; } r[v] = (r[v] || 0) + 1; }
      st[tg] = r.visa === ALL.length - 1 ? 'шаблон' : 'есть';
      desc.push(tg + ' ' + Object.entries(r).map(([k, n]) => k + ':' + n).join('/'));
    }
    rows.push({ type: 'функция', path: 'visaRule86 (въезд в страну)', file: 'visas86.js', st, n: ALL.filter(cc => st[cc] === 'есть').length, cat: 'полная', expect: null, sample: '' });
    text.push('visaRule86 — цели, куда всем паспортам «visa» (хвост функции): ' + ALL.filter(cc => st[cc] === 'шаблон').join(' ') + '. Вся матрица: ' + desc.join('; ') + '.');
  } catch(e){ text.push('visaRule86: ' + e.message); }
  // своё дело: видов из каталога 253 на страну
  try {
    const C = ev('countries'), bc = ev('businessCatalog253'), kinds = new Set(bc.map(b => b.type)), per = {};
    for(const cc of ALL) per[cc] = new Set(bc.filter(b => b.country === C[cc].name || b.country === cc).map(b => b.type)).size;
    text.push('businessCatalog253 — видов дела из каталога на страну (всего видов ' + kinds.size + ', плюс 3 исходных у всех): ' + ALL.map(cc => cc + ' ' + per[cc]).join(', ') + '.');
  } catch(e){ text.push('businessCatalog253: ' + e.message); }
  return { rows, text };
}

// ---------- код: буквальные таблицы и списки стран ----------
function scanCode(G){
  const CCRE = ALL.join('|');
  const inline = [], lists = [], cmp = {}, perFile = {};
  const keyRe = new RegExp('(?:^|[{,\\s])[\'"]?(' + CCRE + ')[\'"]?\\s*:', 'g');
  const listRe = new RegExp('\\[\\s*([\'"](?:' + CCRE + ')[\'"](?:\\s*,\\s*[\'"](?:' + CCRE + ')[\'"]){2,})\\s*\\]', 'g');
  const splitRe = new RegExp('[\'"]((?:' + CCRE + ')(?:[ ,|](?:' + CCRE + ')){4,})[\'"]', 'g');
  const altRe = new RegExp('\\((?:\\?:)?((?:' + CCRE + ')(?:\\|(?:' + CCRE + ')){4,})\\)', 'g');
  const cmpRe = new RegExp('[=!]==?\\s*[\'"](' + CCRE + ')[\'"]|[\'"](' + CCRE + ')[\'"]\\s*[=!]==?|case\\s+[\'"](' + CCRE + ')[\'"]', 'g');
  for(const [f, text] of G.src){
    if(f === 'countries-registry.js') continue; // 356: реестр стран — источник групп, а не «список в коде»
    const isData = /-data\.js$|-freq-data\.js$|data189\.js$|catalog\d*\.js$/.test(f);
    const line = i => text.slice(0, i).split('\n').length;
    if(!isData){
      for(const m of text.matchAll(/\{[^{}]{20,6000}\}/g)){
        const ks = new Set([...m[0].matchAll(keyRe)].map(x => x[1]));
        if(ks.size >= 5){
          const pre = text.slice(Math.max(0, m.index - 80), m.index).match(/([A-Za-z_$][\w$]*)\s*(?:=|:|\(|,)\s*(?:Object\.freeze\()?\s*$/);
          inline.push({ file: f, line: line(m.index), n: ks.size, have: [...ks], miss: ALL.filter(cc => !ks.has(cc)), name: pre ? pre[1] : '', after: text.slice(m.index + m[0].length, m.index + m[0].length + 90), head: m[0].slice(0, 70).replace(/\s+/g, ' ') });
        }
      }
    }
    const add = (codes, i, how) => { const set = [...new Set(codes)]; const pre = text.slice(Math.max(0, i - 80), i).match(/([A-Za-z_$][\w$]*)\s*=\s*(?:new Set\()?\s*$/); lists.push({ file: f, line: line(i), n: set.length, how, data: isData, codes: set, name: pre ? pre[1] : '' }); };
    for(const m of text.matchAll(listRe)) add(m[1].match(new RegExp(CCRE, 'g')), m.index, 'массив');
    for(const m of text.matchAll(splitRe)) add(m[1].split(/[ ,|]/), m.index, 'строка');
    for(const m of text.matchAll(altRe)) add(m[1].split('|'), m.index, 'регулярка');
    if(!isData) for(const m of text.matchAll(cmpRe)){
      const cc = m[1] || m[2] || m[3];
      const around = text.slice(Math.max(0, m.index - 36), m.index + m[0].length + 36);
      // «no», «in», «id», «it» бывают и не странами (ответ «no», поле id): считаем только рядом со словом про страну
      if(AMBIG.has(cc) && !/(cc|countr|passport|citizen|nation|origin|home|\.c\b|code|place|dest|target|where)/i.test(around)) continue;
      cmp[cc] = (cmp[cc] || 0) + 1; perFile[f] = (perFile[f] || 0) + 1;
    }
  }
  return { inline, lists, cmp, perFile };
}

// ---------- сборщики данных ----------
const BUILDERS = [
  ['tools/names271_build.py', 'names271-data.js', ['docs/names271']],
  ['tools/names271_freq_build.py', 'names271-freq-data.js', ['docs/names271']],
  ['tools/org271_merge.py → tools/org271_build.py', 'org271-data.js', ['docs/names271/roots285', 'docs/names271/org-roots.json']],
  ['tools/unis2791_build.py', 'unis2791-data.js', ['(внешний all.json — в репозиторий не кладётся)']],
  ['tools/meet277_build.py', 'meet277-data.js', ['docs/meet', 'docs/meet/src']],
  ['tools/concerts292_build.py', 'concerts292-data.js', ['docs/plans/concerts']],
  ['tools/stories271_build.py', 'stories271-data.js', ['docs/stories271']],
  ['tools/films_csv.py', 'films269-data.js', ['docs/films.csv']],
  ['tools/prof290_build.py', 'prof290-data.js', ['docs/prof290', 'docs/plans/prof279/country.md']],
  ['tools/prof295_build.py', 'prof295-data.js', ['docs/prof295/rules.json']],
  ['tools/districts288_build.js', 'districts288-data.js', ['docs/plans/districts']],
  ['tools/fertility335_fit.js', 'fertility335-data.js', ['(подбор по fert335Country)']],
];
function srcCoverage(p){
  const full = path.join(ROOT, p);
  const out = {}; for(const cc of ALL) out[cc] = 0;
  if(!fs.existsSync(full)) return null;
  const files = fs.statSync(full).isDirectory() ? fs.readdirSync(full).filter(x => !/rejected/.test(x)).map(x => path.join(full, x)).filter(x => fs.statSync(x).isFile()) : [full];
  for(const f of files){
    const base = path.basename(f).replace(/\..*$/, '');
    if(ALLSET.has(base)){ out[base] += 1000; continue; }
    if(!/\.(json|csv|js|txt|md)$/.test(f)) continue;
    const t = fs.readFileSync(f, 'utf8');
    for(const cc of ALL){ const m = t.match(new RegExp('["\',\\s|]' + cc + '["\',\\s|:]', 'g')); if(m) out[cc] += m.length; }
  }
  return out;
}
function builders(rows){
  return BUILDERS.map(([tool, out, srcs]) => {
    const tabs = rows.filter(r => r.file === out);
    const cov = {}; for(const s of srcs){ const c = srcCoverage(s); if(c) for(const cc of ALL) cov[cc] = (cov[cc] || 0) + c[cc]; }
    const srcMiss = Object.keys(cov).length ? ALL.filter(cc => !cov[cc]) : null;
    const tabMiss = {}; for(const r of tabs) for(const cc of ALL) if(r.st[cc] === 'нет' || r.st[cc] === 'пусто') (tabMiss[cc] = tabMiss[cc] || []).push(r.path);
    return { tool, out, srcs, tables: tabs.length, srcMiss, tabMiss };
  });
}

// ---------- вывод ----------
const BAD = x => x === 'нет' || x === 'пусто' || x === 'шаблон';
function summarize(rows){
  const holes = []; // {cc, path, file, st, fb}
  for(const r of rows) for(const cc of ALL) if(BAD(r.st[cc]) || r.st[cc] === 'запасной') holes.push({ cc, path: r.path, file: r.file, st: r.st[cc], fb: r.fb, full: r.n >= 20, cat: r.cat, expect: r.expect, type: r.type });
  return holes;
}
function main(){
  const t0 = Date.now();
  const G = loadGame();
  const found = findTables(G);
  const rows = classify(G, found);
  const code = scanCode(G);
  const B = builders(rows);
  const holes = summarize(rows);
  const probes = runProbes(G);
  for(const pr of probes.rows){ rows.push(pr); for(const cc of ALL) if(BAD(pr.st[cc])) holes.push({ cc, path: pr.path, file: pr.file, st: pr.st[cc], fb: null, full: true, cat: pr.cat, expect: null, type: pr.type }); }
  const tabs = rows.filter(r => r.type === 'таблица'), cats = rows.filter(r => r.type === 'каталог');
  // буквальная таблица в коде, которую потом дописали до 25 (expansion95, fixes257 и т. п.)
  for(const x of code.inline){
    const r = x.name && rows.find(r => r.path === x.name || r.path.endsWith('.' + x.name));
    x.later = r ? r.n : null;
    // буквальная таблица внутри функции (ставка кредита, координаты): своей строкой паспорта
    if(x.later == null && x.n >= 10){
      const st = {}; for(const cc of ALL) st[cc] = x.have.includes(cc) ? 'есть' : 'нет';
      const fbm = x.after.match(/^\s*\)?\s*\[[^\]\n]{1,40}\]\s*(\|\||\?\?)\s*([^;,)\n]{0,30})/);
      const fb = fbm ? x.file + ': {…}[…] ' + fbm[1] + ' ' + fbm[2] : null;
      if(fb) for(const cc of ALL) if(st[cc] === 'нет') st[cc] = 'запасной';
      const n = x.have.length, f14 = FIRST.every(cc => st[cc] === 'есть');
      const sup = SUPERSEDED[x.file + ' ' + x.name] || null;
      const row = { type: 'в коде', path: x.file + ':' + x.line + (x.name ? ' ' + x.name : ''), file: x.file, st, fb, n, expect: sup, sup: !!sup, sample: x.head, cat: n >= 20 ? 'полная' : f14 ? '14 ранних' : 'разреженная' };
      rows.push(row);
      for(const cc of ALL) if(BAD(st[cc]) || st[cc] === 'запасной') holes.push({ cc, path: row.path, file: row.file, st: st[cc], fb, full: n >= 20, cat: row.cat, expect: sup, type: row.type });
    }
  }
  const main = h => h.cat !== 'разреженная' && !h.expect;
  const lateHard = holes.filter(h => LATE.includes(h.cc) && BAD(h.st) && main(h));
  const lateSoft = holes.filter(h => LATE.includes(h.cc) && h.st === 'запасной' && main(h));
  const firstHard = holes.filter(h => FIRST.includes(h.cc) && BAD(h.st) && main(h));
  const listsCode = code.lists.filter(l => !l.data);
  const R = { nfiles: G.files.length, probes: probes.text, loadErrors: G.errs, tables: tabs.length, catalogs: cats.length, rows, holes, code, builders: B, lateHard, lateSoft, firstHard, ms: Date.now() - t0 };
  if(JSONOUT){ console.log(JSON.stringify(R, (k, v) => k === 'obj' ? undefined : v, 1)); return; }
  if(TEMPLATE) return template(R, TEMPLATE, G);
  if(ARGS.includes('--check-new')) return checkNew(R, ONE, G); // 365
  if(ONE) return passport(R, ONE, G);
  if(CHECK){
    // --check: дыра без запасного в полной таблице или «14 ранних» (каталоги — содержание, не считаются);
    // --check --strict: ещё шаблоны и запасной вариант в коде у таблиц «14 ранних» (для новой страны)
    const STRICT = ARGS.includes('--strict');
    const bad = holes.filter(h => h.type !== 'каталог' && h.cat !== 'разреженная' && !h.expect && (h.st === 'нет' || h.st === 'пусто' || (STRICT && (h.st === 'шаблон' || (h.st === 'запасной' && h.cat === '14 ранних')))));
    // 349: пропавшая строка в полной таблице (у остальных 24 стран строка есть), даже если у читателя есть запасной вариант:
    // в --check — предупреждение, в --strict — дыра.
    const lost = [];
    for(const r of rows){
      if(r.type === 'каталог' || r.expect || r.cat !== 'полная') continue;
      const miss = ALL.filter(cc => r.st[cc] !== 'есть');
      if(miss.length === 1 && r.st[miss[0]] === 'запасной') lost.push({ cc: miss[0], path: r.path, file: r.file, st: 'пропала строка (запасной вариант)' });
    }
    for(const h of lost) console.log(STRICT ? 'ДЫРА' : 'ПРЕДУПРЕЖДЕНИЕ', h.cc, h.path, '(' + h.file + ')', h.st);
    if(STRICT) bad.push(...lost.filter(h => !bad.some(b => b.cc === h.cc && b.path === h.path)));
    for(const h of bad) if(!lost.includes(h)) console.log('ДЫРА', h.cc, h.path, '(' + h.file + ')', h.st);
    console.log(bad.length ? 'Паспорт: ' + bad.length + ' дыр без запасного варианта в полных таблицах.' : 'Паспорт: дыр без запасного в полных таблицах нет.');
    process.exit(bad.length ? 1 : 0);
  }
  return MD ? report(R, true) : report(R, false);
}

function pct(n, d){ return d ? Math.round(n / d * 100) + '%' : '—'; }
function report(R, md){
  let prevTable = false;
  const P = (...a) => { const line = a.join(' '); const tab = md && line.startsWith('|'); if(tab && !prevTable) console.log(''); if(md && !tab && prevTable) console.log(''); prevTable = tab; console.log(line); };
  const h = (lvl, t) => { if(md){ console.log(''); prevTable = false; } P(md ? '#'.repeat(lvl) + ' ' + t + '\n' : '\n== ' + t + ' =='); };
  h(1, 'Паспорт стран — сводка');
  P((md ? '' : '') + 'Файлов игры загружено: ' + R.nfiles + ', ошибок загрузки: ' + R.loadErrors.length + (R.loadErrors.length ? ' (' + R.loadErrors.slice(0, 5).map(x => x.join(': ')).join('; ') + ')' : '') + '.');
  P('Страновых таблиц (ключ — код страны): ' + R.tables + '; каталогов с полем страны: ' + R.catalogs + '.');
  const full = R.rows.filter(r => r.n === ALL.length).length;
  P('Заполнены у всех ' + ALL.length + ': ' + full + ' из ' + R.rows.length + '.');
  P('Дыры у 11 поздних стран: ' + R.lateHard.length + ' «нет / пусто / шаблон» и ещё ' + R.lateSoft.length + ' — тихо уходят в запасной вариант.');
  P('Для сравнения у первых 14: ' + R.firstHard.length + ' «нет / пусто / шаблон».');
  P('Категории: полных (≥ 20 стран) ' + R.rows.filter(r => r.cat === 'полная').length + ', «только 14 ранних» ' + R.rows.filter(r => r.cat === '14 ранних').length + ', разреженных (по смыслу — список некоторых стран) ' + R.rows.filter(r => r.cat === 'разреженная').length + '. Дыры считаются по первым двум.');
  h(2, 'Дыры по поздним странам (полные таблицы и «14 ранних»)');
  const byCc = {};
  for(const x of R.lateHard.concat(R.lateSoft)) (byCc[x.cc] = byCc[x.cc] || []).push(x);
  if(md) P('| Страна | нет / пусто | шаблон | запасной | Таблицы (нет / пусто; * — шаблон) |\n|---|---|---|---|---|');
  for(const cc of LATE){
    const L = byCc[cc] || [];
    const a = L.filter(x => x.st === 'нет' || x.st === 'пусто'), b = L.filter(x => x.st === 'шаблон'), c = L.filter(x => x.st === 'запасной');
    const names = a.concat(b).map(x => '`' + x.path.replace(/ \(.*\)$/, '') + (x.st === 'шаблон' ? '*' : '') + '`').join(', ');
    if(md) P('| ' + cc + ' | ' + a.length + ' | ' + b.length + ' | ' + c.length + ' | ' + (names || '—') + ' |');
    else P(cc.padEnd(3), 'нет/пусто ' + String(a.length).padStart(3), 'шаблон ' + String(b.length).padStart(2), 'запасной ' + String(c.length).padStart(3), '|', names.replace(/`/g, ''));
  }
  const tableLine = (r) => {
    const miss = ALL.filter(cc => r.st[cc] === 'нет' || r.st[cc] === 'пусто');
    const tpl = ALL.filter(cc => r.st[cc] === 'шаблон');
    const fb = ALL.filter(cc => r.st[cc] === 'запасной');
    const fbs = fb.length ? (fb.length === ALL.length - r.n - tpl.length ? 'все недостающие' : fb.join(' ')) + (r.fb ? ' — ' + r.fb.slice(0, 90) : '') : '';
    if(md) return '| `' + r.path + '` | ' + r.file + ' | ' + r.n + ' | ' + (miss.join(' ') || '—') + ' | ' + (tpl.length ? 'у поздних' : '') + ' | ' + (fbs.replace(/\|/g, '\\|') || '—') + ' |';
    return r.path.padEnd(48) + ' ' + r.file.padEnd(26) + ' ' + String(r.n).padStart(2) + ' нет: ' + (miss.join(' ') || '—') + (tpl.length ? ' [шаблон у поздних]' : '') + (fbs ? ' [запасной: ' + fbs + ']' : '');
  };
  for(const cat of ['полная', '14 ранних', 'разреженная']){
    const inc = R.rows.filter(r => r.n < ALL.length && !r.expect && r.cat === cat || (cat === 'полная' && r.cat === 'полная' && ALL.some(cc => r.st[cc] === 'шаблон')));
    const uniq = [...new Set(inc)];
    h(2, (cat === 'полная' ? 'Почти полные таблицы (20–24 страны) и шаблоны' : cat === '14 ранних' ? 'Таблицы «только 14 ранних»' : 'Разреженные таблицы (по смыслу — не все страны; читатель берёт запасной)') + ': ' + uniq.length);
    if(md) P('| Таблица | Файл | Стран | Нет | Шаблон | Запасной |\n|---|---|---|---|---|---|');
    for(const r of uniq) P(tableLine(r));
  }
  h(2, 'Сознательные пропуски и заменённые таблицы (EXPECT, SUPERSEDED)');
  for(const r of R.rows.filter(r => r.expect && r.n < ALL.length)) P((md ? '- `' : '') + r.path + (md ? '`' : '') + ' — ' + r.n + ' стран: ' + (r.sup ? 'заменена — ' : '') + r.expect);
  h(2, 'Каталоги: записей на страну (поздние; мин. у первых 14)');
  if(md) P('| Каталог | Файл | ' + LATE.join(' | ') + ' | мин. у первых 14 |\n|---|---|' + LATE.map(() => '---').join('|') + '|---|');
  for(const r of R.rows.filter(r => r.type === 'каталог')){
    const mf = Math.min(...FIRST.map(cc => r.cnt[cc]));
    if(md) P('| `' + r.path + '` | ' + r.file + ' | ' + LATE.map(cc => r.cnt[cc] ? r.cnt[cc] : '**0**').join(' | ') + ' | ' + mf + ' |');
    else P(r.path.padEnd(44), LATE.map(cc => cc + ' ' + r.cnt[cc]).join(', '), '| мин. первых 14:', mf);
  }
  h(2, 'Уверенность данных (таблицы, которые её хранят)');
  const confRows = R.rows.filter(r => r.conf && Object.keys(r.conf).length);
  P('Таблиц с полем уверенности: ' + confRows.length + '. Сколько значений у страны высокой / средней / низкой уверенности:');
  if(md) P('| Страна | высокая | средняя | низкая | доля низкой |\n|---|---|---|---|---|');
  for(const cc of ALL){
    const k = { 'высокая': 0, 'средняя': 0, 'низкая': 0 };
    for(const r of confRows) if(r.conf[cc]) k[r.conf[cc]]++;
    const sum = k['высокая'] + k['средняя'] + k['низкая'];
    if(md) P('| ' + cc + ' | ' + k['высокая'] + ' | ' + k['средняя'] + ' | ' + k['низкая'] + ' | ' + pct(k['низкая'], sum) + ' |');
    else P(cc.padEnd(3), 'высокая ' + k['высокая'], 'средняя ' + k['средняя'], 'низкая ' + k['низкая'], '(' + pct(k['низкая'], sum) + ')');
  }
  h(2, 'Пробы функций');
  for(const pr of R.probes) P((md ? '- ' : '') + pr);
  h(2, 'Буквальные таблицы в коде (не data-файлы), где не все 25');
  const inl = R.code.inline.filter(x => x.n < ALL.length);
  P('Всего буквальных таблиц по странам в коде: ' + R.code.inline.length + ', из них неполных: ' + inl.length + ' (дописаны позже до ' + ALL.length + ': ' + inl.filter(x => x.later === 25).length + ').');
  for(const x of inl.slice(0, 80)) P((md ? '- ' : '') + x.file + ':' + x.line + (x.name ? ' `' + x.name + '`' : '') + ' — ' + x.n + ' стран, нет: ' + (x.miss.length > 12 ? x.miss.length + ' (' + x.miss.slice(0, 11).join(' ') + ' …)' : x.miss.join(' ')) + (x.later === 25 ? ' — дописана позже до 25' : x.later ? ' — в игре ' + x.later : ''));
  h(2, 'Списки кодов стран и сравнения с кодом в коде');
  const lc = R.code.lists.filter(l => !l.data);
  const byN = {}; for(const l of lc) byN[l.n] = (byN[l.n] || 0) + 1;
  const groups = {}; for(const l of lc){ const k = [...l.codes].sort().join(' '); (groups[k] = groups[k] || []).push(l.file + ':' + l.line); }
  const rep = Object.entries(groups).filter(([, L]) => L.length >= 2).sort((a, b) => b[1].length - a[1].length);
  P('Списков кодов (массив, строка, регулярка) в коде: ' + lc.length + ' в ' + new Set(lc.map(l => l.file)).size + ' файлах; по длине: ' + Object.entries(byN).sort((a, b) => b[0] - a[0]).map(([n, k]) => n + '×' + k).join(', ') + '. В data-файлах: ' + R.code.lists.filter(l => l.data).length + '.');
  P('Одни и те же группы стран, записанные в коде несколько раз: ' + rep.length + (rep.length ? '' : '.'));
  for(const [k, L] of rep) P((md ? '- ' : '  ') + '[' + k + '] × ' + L.length + ': ' + L.join(', '));
  const totalCmp = Object.values(R.code.cmp).reduce((a, b) => a + b, 0);
  P('Сравнений вида cc===\'xx\' / case \'xx\': ' + totalCmp + ' в ' + Object.keys(R.code.perFile).length + ' файлах; по странам: ' + ALL.map(cc => cc + ' ' + (R.code.cmp[cc] || 0)).join(', ') + '.');
  P('Больше всего сравнений: ' + Object.entries(R.code.perFile).sort((a, b) => b[1] - a[1]).slice(0, 12).map(([f, n]) => f + ' ' + n).join(', ') + '.');
  h(2, 'Сборщики данных');
  for(const b of R.builders){
    const tm = Object.entries(b.tabMiss).filter(([cc]) => ALLSET.has(cc));
    P((md ? '- ' : '') + b.tool + ' → ' + b.out + ' (источник: ' + b.srcs.join(', ') + '; таблиц в выходе: ' + b.tables + ')' +
      (b.srcMiss && b.srcMiss.length ? '; в источнике не упомянуты: ' + b.srcMiss.join(' ') : '') + (tm.length ? '; в выходе дыры: ' + tm.map(([cc, L]) => cc + '(' + L.length + ')').join(' ') : ''));
  }
  P('\n(' + R.ms + ' мс)');
}

// 365: что у страны cc в паспорте — по группам; у новой страны (не из 25 исходных) сознательные пропуски — «не нужно» или «решить»
// (NEWC), разреженные таблицы без пропуска — «решить»; списки кодов в коде — по правилу (CODE_RULES) или дыра.
function passportData(R, cc, G){
  const known = ALLSET.has(cc), nw = isNew(cc);
  const groups = { 'есть': [], 'шаблон': [], 'запасной': [], 'пусто': [], 'нет': [], 'решить': [], 'не нужно': [] }, why = new Map();
  for(const r of R.rows){
    let st = known ? r.st[cc] : (r.fb || FALLBACK_KEYS.some(k => r.obj && Object.prototype.hasOwnProperty.call(r.obj, k)) ? 'запасной' : 'нет');
    if(nw && BAD(st)){
      const n = r.expect ? newcOf(r) : null;
      if(n && n[0] === 'skip'){ st = 'не нужно'; why.set(r, n[1]); }
      else if(n && n[0] === 'decide'){ st = 'решить'; why.set(r, n[1]); }
      else if(n && n[0] === 'need') why.set(r, 'нужно: ' + n[1]);
      else if(!r.expect && r.cat === 'разреженная' && r.type !== 'каталог'){ st = 'решить'; why.set(r, 'разреженная таблица: строка — если это есть в стране'); }
    }
    groups[st].push(r);
  }
  const lists = R.code.lists.filter(l => !l.data && (!known || !l.codes.includes(cc)) && l.n >= 10).map(l => {
    const rule = nw ? ruleOf(l) : null, ok = rule && ruleNeed(G, rule, cc);
    return Object.assign({}, l, { rule, ok, hole: nw && !ok });
  });
  const holes = nw ? ['нет', 'пусто', 'шаблон'].flatMap(st => groups[st].filter(r => !r.expect || (newcOf(r) || ['need'])[0] === 'need').map(r => ({ st, path: r.path, file: r.file, why: why.get(r) || '' }))) : [];
  for(const l of lists) if(l.hole) holes.push({ st: l.rule ? 'правило без строки' : 'список кодов', path: l.file + ':' + l.line + (l.name ? ' ' + l.name : ''), file: l.file, why: l.rule ? 'нужна строка ' + l.rule.need + '.' + cc + ' — ' + l.rule.why : 'страны нет в списке, правила нет (CODE_RULES в country_passport.js)' });
  return { known, nw, groups, why, lists, holes };
}
function passport(R, cc, G){
  const P = (...a) => console.log(...a);
  let name = cc; try { const C = vm.runInContext('countries', G.ctx); if(C[cc]) name = C[cc].name + ' (' + cc + ')'; } catch(e){}
  const D = passportData(R, cc, G), { known, groups } = D;
  P('Паспорт страны: ' + name + (known ? '' : ' — кода нет в игре: всё ниже нужно завести') + (D.nw ? ' · новая страна (не из 25 исходных)' : ''));
  const total = R.rows.length;
  P('Таблиц и каталогов: ' + total + ' · есть ' + groups['есть'].length + ' · шаблон ' + groups['шаблон'].length + ' · запасной ' + groups['запасной'].length + ' · пусто ' + groups['пусто'].length + ' · нет ' + groups['нет'].length + (D.nw ? ' · решить ' + groups['решить'].length + ' · не нужно ' + groups['не нужно'].length : ''));
  for(const st of ['нет', 'пусто', 'шаблон', 'запасной', 'решить', 'не нужно']){
    if(!groups[st].length) continue;
    P('\n— ' + st + ' (' + groups[st].length + '):');
    for(const r of groups[st]){
      const w = D.why.get(r);
      P('  ' + r.path.padEnd(50) + ' ' + r.file.padEnd(28) + ' ' + (w ? '[' + w + '] ' : r.expect ? '[сознательно: ' + r.expect + '] ' : '') + (r.fb && st === 'запасной' ? '[' + r.fb.slice(0, 90) + '] ' : '') + (r.sample ? 'образец ' + r.sample : ''));
    }
  }
  // 365: буквальная таблица, которую потом дописали в другом файле (expansion95, fixes257…) и где строка страны есть, — не пропуск
  const inl = R.code.inline.filter(x => !known || x.miss.includes(cc)).map(x => {
    const r = x.name && R.rows.find(r => r.type === 'таблица' && (r.path === x.name || r.path.endsWith('.' + x.name)));
    return Object.assign({}, x, { cover: r && known && ['есть', 'запасной'].includes(r.st[cc]) ? r.path : '' });
  });
  P('\nБуквальные таблицы в коде без страны: ' + inl.length + ' (дописаны позже и строка есть: ' + inl.filter(x => x.cover).length + ')');
  for(const x of inl.slice(0, 60)) P('  ' + x.file + ':' + x.line + (x.name ? ' ' + x.name : '') + ' (' + x.n + ' стран)' + (x.cover ? ' — дописана позже: ' + x.cover : ''));
  P('\nСписки кодов в коде (≥10 стран), где страны нет: ' + D.lists.length + (D.nw ? ' (по правилу: ' + D.lists.filter(l => l.ok).length + ')' : ''));
  for(const l of D.lists.slice(0, 60)) P('  ' + l.file + ':' + l.line + (l.name ? ' ' + l.name : '') + ' (' + l.how + ', ' + l.n + ')' + (l.rule ? (l.ok ? ' — по правилу: ' : ' — ДЫРА, нужна строка ' + l.rule.need + '.' + cc + ': ') + l.rule.why : D.nw ? ' — ДЫРА: правила нет' : ''));
  P('\nСборщики данных (что пересобрать):');
  for(const b of R.builders){
    const miss = b.srcMiss && (known ? b.srcMiss.includes(cc) : true);
    P('  ' + b.tool + ' → ' + b.out + ' · источник ' + b.srcs.join(', ') + (miss ? ' · СТРАНЫ В ИСТОЧНИКЕ НЕТ' : '') + (known && b.tabMiss[cc] ? ' · в выходе дыры: ' + b.tabMiss[cc].join(', ') : ''));
  }
  if(known) P('\nСравнений с кодом «' + cc + '» в коде: ' + (R.code.cmp[cc] || 0));
  if(D.nw) P('\nНовая страна: дыр ' + D.holes.length + (D.holes.length ? ' — ' + D.holes.slice(0, 12).map(h => h.path).join(', ') + (D.holes.length > 12 ? ' …' : '') : '') + ' (проверка: CC=' + cc + ' node tools/country_passport.js --check-new)');
}
// 365: --check-new — новая страна без дыр (см. шапку).
function checkNew(R, cc, G){
  if(!cc){ console.error('--check-new: нужен CC=xx'); process.exit(2); }
  const D = passportData(R, cc, G);
  if(!D.nw){ console.log('--check-new: ' + cc + ' — из 25 исходных стран; для них — --check'); process.exit(0); }
  for(const h of D.holes) console.log('ДЫРА', cc, h.path, '(' + h.file + ')', h.st + (h.why ? ' — ' + h.why : ''));
  console.log('Новая страна ' + cc + ': ' + (D.holes.length ? D.holes.length + ' дыр.' : 'дыр нет') + ' Решить: ' + D.groups['решить'].length + ', не нужно: ' + D.groups['не нужно'].length + ', запасной: ' + D.groups['запасной'].length + ', по правилу в коде: ' + D.lists.filter(l => l.ok).length + '.');
  process.exit(D.holes.length ? 1 : 0);
}

// 357: --template cc — скелет данных новой страны: по строке на каждую таблицу, каталог и буквальную таблицу в коде.
// Значение ru — образец (большое — урезано до вида и начала), <cc> — null, c:'Н' (ещё не проверено); статус — как в
// паспорте страны (нет / запасной / решить / не нужно); build / how / src — из docs/countries/<cc>/facts.json, если там есть
// такой ключ. Пишет docs/countries/<cc>/template.json (или --out=путь).
// 365: у каждой строки — section (основа / город и быт / культура …), tool (чем собирается: сборщик и источник или «руками в
// data-файл»), newc (сознательный пропуск: не нужно / решить / нужно), doc (комментарий над таблицей в её файле), reader (как
// её читает игра — места в коде), fields (что значит каждое место значения-массива) и form — анкета для facts.json: значение-
// массив заполняется ОБЪЕКТОМ по fields (имя → значение), а не голым массивом (ошибка 358: [машина, щенок] прочитана как
// [покупка, зарплата]). Плюс строки «список в коде» (CODE_RULES) и культура с её сборщиками.
// Что значит каждое место значения-массива (где комментарий в data-файле этого не говорит прямо).
const FIELDS = {
  'marketBaselines98': ['машина: цена новой базовой машины (местная валюта, уровень 2021)', 'щенок: цена породистого щенка от заводчика (местная валюта, 2021)'],
  'carCountry2759': ['курс: местной валюты за 1 € (2021)', 'поправка денег 2021 к ценам машин 2024–25 (1 — без поправки)', 'уровень цен на привозные машины (Германия = 1)'],
  'surrCost27519': ['цена программы суррогатного материнства (местная валюта)', 'срок ожидания, мес.'],
  'decree319': ['месяцы отпуска по беременности и родам, засчитываемые в стаж учителя целиком', 'доля остальных месяцев декрета', 'уверенность A/B/C'],
  'leaseNotice27576': ['срок уведомления о выезде, мес. (1–3)', 'уверенность В/С/Н', 'откуда'],
  'student320Exam': ['название выпускных экзаменов', 'месяц 0–11', 'уверенность'],
  'resid305': ['месяцев', 'вид: job — работа стажёром / study — учёба со стипендией', 'доля зарплаты (job) или средней по городу (study)', 'допуск: before — до срока / after — экзамен после', 'уверенность В/С/Н', 'откуда'],
};
// Культура и то, что собирается не таблицей: строка паспорта → чем заполнять (сборщик, источник, образец 362 для kz).
const TOOLS = {
  'filmCatalog269': 'docs/films.csv (страна «<Страна>», прокат «Любая») → python3 tools/films_csv.py (films269-data.js руками не править; образец — 362, F0564–F0580)',
  'catalog245.books': 'свой data-файл по образцу fixes362-data.js (books362: страна «<Страна>», id после последнего B…) — подключать парой с fixes362.js-подобным файлом',
  'catalog245.plays': 'свой data-файл по образцу fixes362-data.js (plays362, playMeta362 — жанр/известность/классика, roleSex362 — пол ролей, которые roleSex2752 угадает неверно)',
  'artists292': 'docs/plans/concerts/artists.csv (A… после последнего, круг, масштаб, уверенность) и регион гастролей в TOUR сборщика → python3 tools/concerts292_build.py',
  'businessCatalog253': 'свой data-файл по образцу business362-data.js (BZ… после последнего) и варианты в docs/names271/roots285/business-options.json',
  'theatres27528': 'театр в каталоге 253 (как BZ178) и docs/names271/theatre27528.json → python3 tools/org271_merge.py → python3 tools/org271_build.py',
  'org271': 'корни работодателей docs/names271/roots285/<cc>.json → python3 tools/org271_merge.py → python3 tools/org271_build.py',
  'stories271': 'docs/stories271 → python3 tools/stories271_build.py (вымышленные премьеры; можно не трогать — кино «Любая»)',
  'houseCatalog41': 'строки домов в house-catalog41.js по образцу 358 (типы домов страны, цены в местной валюте 2021)',
  'universities16': 'вузы: python3 tools/unis2791_build.py путь/all.json --add=docs/countries/<cc>/unis.json',
  'unis2791': 'вузы: python3 tools/unis2791_build.py путь/all.json --add=docs/countries/<cc>/unis.json',
  'districtCities288': 'районы: docs/plans/districts/districts-table.js и small-places-0212.js → node tools/districts288_build.js',
  'smallPlaces288': 'городки и деревни: docs/plans/districts/small-places-0212.js → node tools/districts288_build.js',
  'meet277Data': 'музеи, мастера, кухня: docs/meet/src (museums-*.txt, dishes-*.txt) → build_exhibits.py → python3 tools/meet277_build.py',
  'concert292Data': 'ярусы городов, корни вымышленных артистов: docs/plans/concerts (city-tiers.json, fictional-roots.json) → python3 tools/concerts292_build.py',
  'names271Data': 'имена и фамилии: docs/names271 → python3 tools/names271_build.py; частоты — python3 tools/names271_freq_build.py',
  'prof290Data': 'пути профессий: docs/prof290/country-paths.json, docs/plans/prof279/country.md → python3 tools/prof290_build.py (--check, --audit 0)',
  'prof295Data': 'экзамены и курсы: docs/prof295/rules.json → python3 tools/prof295_build.py',
  'inflation2943': 'уровни страны: inflation2943.rows (T, pi, om, oh, K, nu) — nu подобрать пробой «семья из 4»: CC=<cc> node tools/probe360_family.js',
};
const SECTION = [
  [/^(filmCatalog269|catalog245|artists292|businessCatalog253|theatres27528|org271|stories271|plays|books|concert292|playMeta|reviewOutlets|playLangs|books326Lang)/, 'культура'],
  [/^(cities|districtCities|smallPlaces|places190|cityNotes|cityCoordinates|additionalCityPoints|neighborhood|localCalendar|localOutings|streetNotes|citySeasons|tour|addedHolidays|namedHolidays|holiday|meet277|petBreed|dogSpotlight|streetAnimals|petCountry|climateCountry|carMarkets|carRows|carNew|carCountry|mobilityRules|bikePresets|houseCatalog)/, 'город и быт'],
  [/^(names|surname|countries|country16|economy97|expansion95|inflation|universities16|unis2791|prof|resid|license|countryRights|citizenship|lang)/, 'основа'],
];
function sectionOf(p){ for(const [re, s] of SECTION) if(re.test(p)) return s; return 'законы и числа'; }
function toolOf(r){
  const base = r.path.replace(/ \(.*\)$/, ''), root = base.split(/[.\[ ]/)[0];
  if(TOOLS[base]) return TOOLS[base];
  if(TOOLS[root]) return TOOLS[root];
  const b = BUILDERS.find(([, out]) => out === r.file);
  if(b) return b[0] + ' (источник ' + b[2].join(', ') + '; выход ' + b[1] + ' руками не править)';
  return 'руками: строка в ' + r.file + (r.type === 'в коде' ? ' (буквальная таблица в коде — лучше строкой в data-файле позже по файлу)' : '');
}
function docOf(G, r){
  const root = r.path.replace(/ \(.*\)$/, '').split(/[.\[ ]/)[0], text = G.src.get(r.file);
  if(!text || !/^[A-Za-z_$][\w$]*$/.test(root)) return '';
  const m = text.match(new RegExp('(?:^|\\n)((?:[ \\t]*(?://[^\\n]*|/\\*[\\s\\S]*?\\*/)[ \\t]*\\n){1,12})[ \\t]*(?:const|let|var)\\s+' + root + '\\s*='));
  return m ? m[1].replace(/\s+/g, ' ').trim().slice(0, 700) : '';
}
function readerOf(G, r){
  const segs = r.path.replace(/ \(.*\)$/, '').split(/\.|\[/).map(x => x.replace(/[\]"]/g, ''));
  const last = segs[segs.length - 1];
  if(!/^[A-Za-z_$][\w$]*$/.test(last) || last.length < 5) return [];
  const out = [], after = /^\s*(?:\?\.)?\[/;
  for(const [f, text] of G.src){
    if(/-data\.js$/.test(f)) continue;
    for(let i = text.indexOf(last); i >= 0 && out.length < 3; i = text.indexOf(last, i + last.length)){
      const prev = text[i - 1] || ' ', tail = text.slice(i + last.length, i + last.length + 70);
      if(/[\w$]/.test(prev) || !after.test(tail)) continue;
      out.push(f + ': …' + (text.slice(Math.max(0, i - 70), i) + last + tail).replace(/\s+/g, ' '));
    }
    if(out.length >= 3) break;
  }
  return out;
}
function template(R, cc, G){
  if(!/^[a-z]{2}$/.test(cc)) { console.error('--template: нужен код страны (две буквы)'); process.exit(2); }
  if(ALLSET.has(cc) && !PENDING358.includes(cc)) { console.error('--template: ' + cc + ' уже в игре — паспорт: CC=' + cc + ' node tools/country_passport.js'); process.exit(2); }
  const fdir = path.join(ROOT, 'docs', 'countries', cc), ffile = path.join(fdir, 'facts.json');
  let facts = {}; try { facts = JSON.parse(fs.readFileSync(ffile, 'utf8')); } catch(e){}
  const safe = v => { try { return JSON.parse(JSON.stringify(v, (k, x) => typeof x === 'function' ? 'ƒ' : (typeof x === 'number' && !Number.isFinite(x) ? String(x) : x))); } catch(e){ return String(v); } };
  const cut = v => { const j = JSON.stringify(v); return j && j.length > 2500 ? { _cut: 'большое значение: ' + j.length + ' знаков', head: j.slice(0, 400) } : v; };
  const factOf = p => facts[p] || facts[p.replace(/ \(.*\)$/, '')] || facts[p.split(/[.\[ ]/)[0]] || null;
  const D = passportData(R, cc, G);
  const stOf = new Map(); for(const st in D.groups) for(const r of D.groups[st]) stOf.set(r, st);
  const out = { _meta: { cc, made: 'node tools/country_passport.js --template ' + cc, rows: 0,
    how: cc + ' — значение для страны (null — ещё не заполнено); c — уверенность A/B/C (Н — не проверено); src — откуда; ru — образец строки России (или первой страны таблицы); build — Д1 / Д2 / Д3 / позже; статус — что сейчас у страны в паспорте (нет, запасной, решить, не нужно); section — раздел; tool — чем заполнять; newc — сознательный пропуск для новой страны; doc — комментарий над таблицей; reader — как читает игра; fields и form — что значит каждое место массива',
    facts: 'docs/countries/' + cc + '/facts.json: ключ — путь строки (как здесь), поля { ' + cc + ': значение, c, src, how: своё/ru/расчёт/решение, build, note }. Значение-массив с fields — ОБЪЕКТОМ по fields (form), Д1 переводит его в массив по порядку fields. Деньги — в местной валюте, уровень 31.12.2021.',
    order: 'К0 — код в реестре с ready:false (countries-registry.js) → Д1 основа (деньги, законы, имена, вузы, профессии, районы) → Д2 город и быт → Д3 культура → nu пробой «семья из 4» → снять ready:false; проверка: node tools/verify_newcountry.js CC=' + cc + ' и CC=' + cc + ' node tools/country_passport.js --check-new' }, rows: {} };
  for(const r of R.rows){
    let st = stOf.get(r) || 'нет'; if(st === 'есть') st = 'есть';
    let sample = null, from = 'ru';
    if(r.tobj){
      const key = Object.prototype.hasOwnProperty.call(r.tobj, 'ru') ? 'ru' : ALL.find(k => Object.prototype.hasOwnProperty.call(r.tobj, k));
      from = key || null; try { sample = key ? cut(safe(r.tobj[key])) : null; } catch(e){ sample = null; }
    } else if(r.cpath){
      try {
        const arr = vm.runInContext(r.cpath, G.ctx), ruName = (() => { try { return vm.runInContext('countries.ru.name', G.ctx); } catch(e){ return 'Россия'; } })();
        const recs = Array.isArray(arr) ? arr.filter(x => x && typeof x === 'object' && (x[r.cfield] === 'ru' || x[r.cfield] === ruName)) : [];
        sample = { records: recs.length, first: recs.slice(0, 2).map(x => cut(safe(x))) };
      } catch(e){ sample = r.sample; }
    } else sample = r.sample || null;
    const f = factOf(r.path), n = r.expect ? newcOf(r) : null, base = r.path.replace(/ \(.*\)$/, '');
    let fields = FIELDS[base] || FIELDS[base.split(/[.\[ ]/)[0]] || null;
    if(!fields && Array.isArray(sample) && sample.length >= 2 && sample.length <= 8 && sample.every(x => x === null || typeof x !== 'object')) fields = sample.map((x, i) => '[' + i + '] — см. doc и reader (образец ru: ' + JSON.stringify(x) + ')');
    let key = r.path; for(let i = 2; out.rows[key]; i++) key = r.path + ' #' + i; // одинаковые пути (литерал цен пород ×26)
    const row = { file: r.file, type: r.type, cat: r.cat, n: r.n, status: st, section: sectionOf(base), tool: toolOf(r), fb: r.fb || null, expect: r.expect || null, newc: n ? n[0] + ': ' + n[1] : (D.why.get(r) || null),
      doc: docOf(G, r), reader: readerOf(G, r), ru: sample, ruFrom: from, fields };
    row[cc] = null; if(fields) row.form = Object.fromEntries(fields.map(x => [x, null]));
    Object.assign(row, { c: 'Н', src: '', how: f && f.how || '', build: f && f.build || (row.section === 'культура' ? 'Д3' : row.section === 'город и быт' ? 'Д2' : ''), note: f && f.note || '' });
    out.rows[key] = row;
  }
  // 365: списки кодов в коде — по правилу (строка правила, если нужна) или дыра
  for(const l of D.lists){
    const key = 'список в коде: ' + l.file + ':' + l.line + (l.name ? ' ' + l.name : '');
    out.rows[key] = { file: l.file, type: 'список в коде', status: l.ok ? 'по правилу' : 'нет', section: 'законы и числа', tool: l.rule ? (l.rule.need ? 'строка ' + l.rule.need + '.' + cc + ' — ' : '') + l.rule.why : 'страны нет в списке: решить, входит ли она (по смыслу списка), и дописать; или правило в CODE_RULES (tools/country_passport.js)',
      codes: l.codes, ru: null, [cc]: null, c: 'Н', src: '', how: '', build: '', note: '' };
  }
  out._meta.rows = Object.keys(out.rows).length;
  const file = OUTARG || path.join(fdir, 'template.json');
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, JSON.stringify(out, null, 1) + '\n');
  const by = {}, sec = {}; for(const k in out.rows){ const b = out.rows[k].build || '—'; by[b] = (by[b] || 0) + 1; const s = out.rows[k].section; sec[s] = (sec[s] || 0) + 1; }
  console.log('Скелет данных ' + cc + ': ' + out._meta.rows + ' строк → ' + path.relative(ROOT, file) + ' · по сборкам: ' + Object.entries(by).map(([k, v]) => k + ' ' + v).join(', ') + ' · по разделам: ' + Object.entries(sec).map(([k, v]) => k + ' ' + v).join(', '));
}

if(require.main === module) main();
module.exports = { loadGame, findTables, classify, scanCode, ALL, FIRST, LATE };
