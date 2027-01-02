'use strict';
/* 356 «Реестр стран»: коды стран в принятом порядке (357: и тех, что заводятся — kz) и группы стран — в одном месте. Второй скрипт страницы
   (сразу после storage304-boot.js): его читают все файлы игры. Значения групп — ровно те, что игра уже использовала
   в коде до 356 (не «как в жизни»); где копии одной «группы» в разных файлах расходились, это разные группы.
   Группы в коде — только через inGroup(cc, 'группа') и countriesOf('группа'); новый код страны — сначала сюда,
   дальше строки в страновые таблицы по чек-листу CC=xx node tools/country_passport.js. Инструменты читают этот же файл
   через tools/lib/countries.js. Только данные и чтение: состояние игры (s) не трогает, случайных чисел не тратит. */
const countryRegistry356 = (function(){
 /* 357: known — все коды, о которых знает игра, в принятом порядке; новая страна дописывается в конец с meta.ready:false
    («не готова»: данные ещё заводятся). order — готовые страны (их перебирают выбор страны, случайная страна, переезды,
    поездки, вакансии за границей): countriesOf() без аргумента, countryReady357, liveCountries357. Пока у страны
    ready:false, её нет ни в одном выборе, а строки в таблицах (Д1, Д2) жизни 25 стран не меняют. */
 const known = ['nl','rs','ru','us','br','jp','fr','es','de','uk','ca','kr','cn','mx','it','au','tr','za','th','no','in','id','eg','ma','pl','kz','ke','ar','ae','ph','pe','ng','jm','mn','nz','sg','tz','np'];
 /* Свойства страны. lang — язык страны в игре (country16[cc][0]), currency — знак валюты (countries[cc].currency),
    region — регион поездок (travelRegions52), nameStyle — как устроено имя (cjk — фамилия впереди, two — две фамилии,
    arab-chain — имя отца и деда, gendered — фамилия по роду, one — одна фамилия), script — письменность (справочно,
    игра не читает). verify356_registry сверяет lang, currency, region с таблицами игры (у готовых стран).
    357: surname — правило рода фамилии (genderSurname256): 'ru' — -ов/-ова, -ин/-ина, -ский/-ская; 'pl' — только
    -ский/-ская; нет — фамилия одна для обоих полов. ready:false — страна ещё не готова (см. known выше). */
 const meta = {
  nl:{lang:'nl',currency:'€',region:'eu',nameStyle:'one',script:'latn'},
  rs:{lang:'sr',currency:'€',region:'eu',nameStyle:'one',script:'cyrl'},
  ru:{lang:'ru',currency:'₽',region:'eu',nameStyle:'gendered',script:'cyrl',surname:'ru'},
  us:{lang:'en',currency:'$',region:'na',nameStyle:'one',script:'latn'},
  br:{lang:'pt',currency:'R$',region:'sa',nameStyle:'two',script:'latn'},
  jp:{lang:'ja',currency:'¥',region:'asia',nameStyle:'cjk',script:'jpan'},
  fr:{lang:'fr',currency:'€',region:'eu',nameStyle:'one',script:'latn'},
  es:{lang:'es',currency:'€',region:'eu',nameStyle:'two',script:'latn'},
  de:{lang:'de',currency:'€',region:'eu',nameStyle:'one',script:'latn'},
  uk:{lang:'en',currency:'£',region:'eu',nameStyle:'one',script:'latn'},
  ca:{lang:'en',currency:'C$',region:'na',nameStyle:'one',script:'latn'},
  kr:{lang:'ko',currency:'₩',region:'asia',nameStyle:'cjk',script:'hang'},
  cn:{lang:'zh',currency:'¥',region:'asia',nameStyle:'cjk',script:'hans'},
  mx:{lang:'es',currency:'MX$',region:'na',nameStyle:'two',script:'latn'},
  it:{lang:'it',currency:'€',region:'eu',nameStyle:'one',script:'latn'},
  au:{lang:'en',currency:'A$',region:'oceania',nameStyle:'one',script:'latn'},
  tr:{lang:'tr',currency:'₺',region:'asia',nameStyle:'one',script:'latn'},
  za:{lang:'en',currency:'R',region:'africa',nameStyle:'one',script:'latn'},
  th:{lang:'th',currency:'฿',region:'asia',nameStyle:'one',script:'thai'},
  no:{lang:'no',currency:'kr',region:'eu',nameStyle:'one',script:'latn'},
  in:{lang:'hi',currency:'₹',region:'asia',nameStyle:'one',script:'deva'},
  id:{lang:'id',currency:'Rp',region:'asia',nameStyle:'one',script:'latn'},
  eg:{lang:'ar',currency:'E£',region:'africa',nameStyle:'arab-chain',script:'arab'},
  ma:{lang:'ar',currency:'DH',region:'africa',nameStyle:'one',script:'arab'},
  pl:{lang:'pl',currency:'zł',region:'eu',nameStyle:'gendered',script:'latn',surname:'pl'},
  /* 357 «Казахстан, К0»: казахский — язык страны, русский — второй язык работы во всех городах (lang357.js), фамилии
     -ов/-ова по правилу ru. 360 «Казахстан, Д2»: данные готовы (Д1 358, Д2 360) — ready снят, страна в выборе. */
  kz:{lang:'kk',currency:'₸',region:'asia',nameStyle:'gendered',script:'cyrl',surname:'ru'},
  /* 366 «Кения, основа»: суахили — язык страны, английский — второй язык работы, учёбы и документов во всех городах
     (lang357.js, native357.ke); фамилия одна для обоих полов. 372 «Кения, Д3: культура и открытие»: данные готовы (Д1 366, Д2 370,
     Д3 372) — ready снят, страна в выборе. */
  ke:{lang:'sw',currency:'KSh',region:'africa',nameStyle:'one',script:'latn'},
  /* 374 «Аргентина, К0 и Д1»: испанский — язык страны; фамилия одна (отцовская), для обоих полов. Южное полушарие (лето —
     декабрь–февраль), гражданство по месту рождения, Америка. 376 «Аргентина, Д3: культура и открытие»: данные готовы (Д1 374, Д2 374,
     Д3 376) — ready снят, страна в выборе. */
  ar:{lang:'es',currency:'AR$',region:'sa',nameStyle:'one',script:'latn'},
  /* 384 «ОАЭ, К0 и Д1»: арабский — язык страны, английский — второй язык работы, учёбы и документов во всех городах
     (lang357.js, native357.ae); большинство жителей — мигранты (Индия, Пакистан, Бангладеш, Филиппины, Египет). Фамилия одна
     для обоих полов (nameStyle 'one', не цепочка имён Египта). Жарко круглый год (tropic). 387 «ОАЭ, Д2 и Д3: культура и
     открытие»: данные готовы (Д1 384, Д2 384 и 387, Д3 387) — ready снят, страна в выборе; tourAbroad103.ae убран. */
  ae:{lang:'ar',currency:'AED',region:'asia',nameStyle:'one',script:'arab'},
  /* 396 «Филиппины, К0»: филиппинский (тагальский, 'tl') — язык страны, английский — второй язык работы, учёбы и документов
     во всех городах (lang357.js, native357.ph — включится с country16.ph в Д1). Фамилия одна для обоих полов (второе имя
     по фамилии матери — только в справке). Жарко круглый год (tropic); гражданство по крови, не по месту рождения.
     Данные — Д1 397, Д2 398, Д3 399. 399 «Филиппины, Д3: культура и открытие»: данные готовы — ready снят, страна в выборе
     (туристическим направлением tourAbroad103 код ph не был). */
  ph:{lang:'tl',currency:'₱',region:'asia',nameStyle:'one',script:'latn'},
  /* 570 «Перу, К0 и Д1»: испанский — язык страны (кечуа и аймара — только справка), второго языка работы нет. Две фамилии —
     отцовская и материнская, как es и mx; у женщины свои остаются (birthSurname). Южное полушарие, гражданство по месту
     рождения, Америка. Данные — Д1 570; 579 «Перу, Д2 и Д3: культура и открытие»: данные готовы — ready снят, страна в выборе
     (туристическим направлением tourAbroad103 код pe не был). */
  pe:{lang:'es',currency:'S/',region:'sa',nameStyle:'two',script:'latn'},
  /* 569 «Нигерия, К0 и Д1»: английский — язык страны, работы, учёбы и документов (Конституция 1999); йоруба, игбо, хауса —
     родные в жизни, в игре пока только справка (своих языков нет, решение по умолчанию). Фамилия одна, отцовская, для обоих
     полов. Жарко круглый год (tropic); гражданство по крови, не по месту рождения; регион поездок — Африка. Данные — Д1 569;
     582 «Нигерия, Д2 и Д3: культура и открытие»: данные готовы — ready снят, страна в выборе (туристическим направлением
     tourAbroad103 код ng не был). */
  ng:{lang:'en',currency:'₦',region:'africa',nameStyle:'one',script:'latn'},
  /* 572 «Ямайка, К0 и Д1»: английский — язык страны, работы, учёбы и документов; патуа — в жизни родной у большинства,
     в игре только справка и колорит (решение по умолчанию). Фамилия одна, отцовская, для обоих полов. Жарко круглый год
     (tropic); гражданство по месту рождения (jusSoli, Конституция s.3B), Америка (americas: дорогая дорога из России);
     регион поездок — Северная Америка (na). Код jm уже был туристическим направлением (tourAbroad103.jm «Монтего-Бей»,
     abroadSeasons105, острова 275.9) — при открытии убрать tourAbroad103.jm. Данные — Д1 572, Д2 и Д3 — следующими
     сборками; ready:false. */
  jm:{lang:'en',currency:'J$',region:'na',nameStyle:'one',script:'latn',ready:false},
  /* 573 «Монголия, К0 и Д1»: монгольский ('mn', кириллица) — язык страны; английский — второй язык работы только
     в Улан-Баторе (lang357.js, native357.mn); казахи Баян-Улгия — родной казахский. Имя: в жизни перед личным именем —
     отчество в родительном (овог), не наследуется; в игре пока nameStyle 'one' — одна семейная «фамилия» из родовых имён
     (ургийн овог: Боржигин, Тайчууд…), для обоих полов (решение по умолчанию: новый стиль имени — позже). Холодно, не ЕС,
     не ЕАЭС, гражданство по крови. Данные — Д1 573; 599 «Монголия, Д2 и Д3: культура и открытие»: данные готовы — ready снят,
     страна в выборе; туристических дублей в tourAbroad103 и tourExtra123 у mn не было. */
  mn:{lang:'mn',currency:'₮',region:'asia',nameStyle:'one',script:'cyrl'},
  /* 571 «Новая Зеландия, К0 и Д1»: английский — язык страны (маори как отдельного языка в игре нет — решение по умолчанию);
     фамилия одна для обоих полов; Южное полушарие (лето — декабрь–февраль), как Австралия — регион oceania. Гражданство
     по рождению только у детей граждан и ПМЖ (с 2006) — не jusSoli. Данные Д1 571; 597 «Новая Зеландия, Д2 и Д3: культура и
     открытие»: данные готовы — ready снят, страна в выборе; tourAbroad103.nz и tourExtra123.nz убраны. */
  nz:{lang:'en',currency:'NZ$',region:'oceania',nameStyle:'one',script:'latn'},
  /* 580 «Сингапур, К0 и Д1»: английский — язык страны (язык работы, школы, вузов и документов); у китайских семей родной ещё и
     китайский (native357.sg), малайский и тамильский в игре не заведены — у малайских и индийских семей родной английский.
     Фамилия одна для обоих полов (китайская фамилия впереди — только в справке). Жарко круглый год (tropic); гражданство по
     крови, не по месту рождения. Город-государство: один город с районами. Данные — Д1 580; культура Д3 и открытие — позже. */
  sg:{lang:'en',currency:'S$',region:'asia',nameStyle:'one',script:'latn',ready:false},
  /* 581 «Танзания, К0 и Д1»: суахили ('sw', как у Кении) — язык страны, работы и начальной школы; английский — второй язык
     работы, учёбы (средняя школа и вузы) и документов во всех городах (lang357.js, native357.tz). Фамилия одна, отцовская, для
     обоих полов (nameStyle 'one'). Жарко круглый год на побережье и в Додоме (tropic); Южное полушарие формально (6–11° ю. ш.),
     но сезоны — дожди и сушь, не «лето в декабре», поэтому не south (решение по умолчанию, как у ke). Гражданство по крови,
     двойного нет; Занзибар — часть страны (свой президент и законы — только справка). Данные — Д1 581, Д2 и Д3 —
     следующими сборками; ready:false. */
  tz:{lang:'sw',currency:'TSh',region:'africa',nameStyle:'one',script:'latn',ready:false},
  /* 583 «Непал, К0 и Д1»: непальский ('ne', деванагари) — язык страны, работы и документов; английский — второй язык работы
     и учёбы в больших городах (Катманду, Лалитпур, Покхара) и язык большей части вузов (lang357.js, native357.np). У невари,
     тхару, магаров, тамангов, шерпов и мадхеси — свои языки в жизни, в игре только непальский (решение по умолчанию). Фамилия
     одна (отцовская) для обоих полов; кастовые фамилии — только имена, без механики касты. Не tropic (горы, Катманду —
     умеренный климат), не юг, гражданство по крови, не jusSoli. Данные — Д1 583, Д2 и Д3 — следующими сборками; ready:false. */
  np:{lang:'ne',currency:'रू',region:'asia',nameStyle:'one',script:'deva',ready:false}
 };
 /* 360: только для тестов (navigator.webdriver): window.__pending360 = ['kz'] — страна снова «не готова», как до 360, чтобы
    проверить, что данные Д2 не меняют жизни остальных стран (verify357, verify358, verify360 §4). В игре не действует.
    365: общий хук — window.__pendingCountries = ['xx', …] (любые коды реестра; verify_newcountry.js); __pending360 работает, как был. */
 try { if (typeof window !== 'undefined' && (window.__pending360 || window.__pendingCountries) && typeof navigator !== 'undefined' && navigator.webdriver)
  for (const cc of [].concat(window.__pending360 || [], window.__pendingCountries || [])) if (meta[cc]) meta[cc] = Object.assign({}, meta[cc], { ready: false }); } catch (e) {}
 const order = known.filter(function(cc){ return meta[cc].ready !== false; });
 /* Группы. Где была (rights31 freeMovement95, visas86 ukEuropeanEta106, health284 Шенген, travel52, family17,
    migr332, names256, names271, names271-freq, social255, fixes2755, fixes27522, meet277, childhood300) — см. CHANGES-356. */
 const lists = {
  early14:['nl','rs','ru','us','br','jp','fr','es','de','uk','ca','kr','cn','mx'], /* первые 14: есть во всех таблицах */
  late11:['it','au','tr','za','th','no','in','id','eg','ma','pl'],                 /* 11 поздних (expansion95) */
  eu:['nl','fr','de','es','it','pl','no'],        /* свободное передвижение ЕС/ЕЭЗ, как в игре (rights31 freeMovement95; visas86 — ETA Великобритании для европейцев) */
  schengen:['nl','fr','es','de','it','no','pl'],  /* Шенген: страховка поездки 284 */
  euro:['nl','fr','es','de','it','rs'],           /* евро в игре (inflation294Scenario.euro; Сербия — деньги игры в евро) */
  south:['au','za','br','ar','pe','nz'],                         /* Южное полушарие: сезоны наоборот */
  tropic:['th','id','in','eg','ae','ph','ng','jm','sg','tz'],                   /* жарко круглый год: вкусы 275.22, встречи 277m */
  jusSoli:['us','ca','br','mx','ar','pe','jm'],                  /* гражданство по месту рождения (family17, migr332) */
  americas:['us','ca','br','mx','ar','jm','pe'],                 /* Америка: дорогая дорога из России и в Россию (travel52) */
  birthSurname:['nl','es','mx','br','pe'],             /* фамилия по документам остаётся от рождения (names271) */
  dossierArt:['nl','rs','ru','us','br','jp','fr','es','de','uk','ca','kr','cn','mx','it','au','tr','za','th','no','in','id','eg','ma','pl','ae','ar','jm','ke','kz','mn','ng','np','nz','pe','ph','sg','tz'], /* 365: есть картинки «Семьи, в которой вы родились» (dossier-art114/<cc>-modest.webp и -affluent.webp; dossier87 dossierArt114) — новая страна без картинок просто без картинки */
  eaeu:['ru','kz']                                /* 360: ЕАЭС — граждане работают и учатся без разрешений (rights31 citizenRight31), машины без пошлины (import2737 union) */
 };
 /* Группы — по всем известным кодам (свойство страны не зависит от готовности): gendered — [ru pl kz]. */
 const groups = {};
 for (const g in lists) groups[g] = known.filter(cc => lists[g].indexOf(cc) >= 0);
 for (const st of ['cjk','two','arab-chain','gendered']) groups[st === 'two' ? 'twoSurnames' : st === 'arab-chain' ? 'arabChain' : st] = known.filter(cc => meta[cc].nameStyle === st);
 groups.playable = order.slice();                                   /* 357: готовые страны */
 groups.pending = known.filter(cc => meta[cc].ready === false);    /* 357: заводятся (данные ещё не готовы) */
 const sets = {};
 for (const g in groups) sets[g] = new Set(groups[g]);
 const knownSet = new Set(known);
 return { order, known, meta, groups, sets, knownSet };
})();
/* 356: страна cc в группе g. Неизвестная группа — ошибка (опечатка не должна молча давать «нет»). */
function inGroup(cc, g){
 const set = countryRegistry356.sets[g];
 if (!set) throw new Error('inGroup: нет группы стран «' + g + '»');
 return set.has(cc);
}
/* 356: коды группы в порядке реестра (копия: менять её можно, реестр не изменится). Без аргумента — все готовые (357). */
function countriesOf(g){
 if (g == null) return countryRegistry356.order.slice();
 const list = countryRegistry356.groups[g];
 if (!list) throw new Error('countriesOf: нет группы стран «' + g + '»');
 return list.slice();
}
/* 357: готова ли страна для жизни (выбор страны, случайная страна, переезды, поездки, вакансии за границей).
   Неизвестный код — нет. Под navigator.webdriver window.__countries357All = true открывает и неготовые (тест данных Д1). */
function countryReady357(cc){
 if (countryRegistry356.sets.playable.has(cc)) return true;
 if (!countryRegistry356.knownSet.has(cc)) return false;
 try { return !!(typeof window !== 'undefined' && window.__countries357All && typeof navigator !== 'undefined' && navigator.webdriver); } catch (e) { return false; }
}
/* 357: страна известна реестру, но ещё не готова (заводится) — её нет ни в одном выборе. Код, которого реестр не знает,
   не прячется (поведение таблиц с посторонними ключами, например 'hr' у виз, прежнее). */
function countryHidden357(cc){ return countryRegistry356.knownSet.has(cc) && !countryReady357(cc); }
/* 357: список без неготовых стран, в его порядке (Object.keys(countries) и т. п.: у 25 стран порядок и поток случайных
   чисел те же). Новый перебор стран для жизни — через неё или фильтр !countryHidden357(cc). */
function liveCountries357(list){
 const out = [];
 if (list) for (let i = 0; i < list.length; i++) if (!countryHidden357(list[i])) out.push(list[i]);
 return out;
}
/* 357: о стране знает реестр (готова или заводится). */
function countryKnown357(cc){ return countryRegistry356.knownSet.has(cc); }
/* 357: правило рода фамилии страны или культуры: 'ru', 'pl' или null (genderSurname256, names271, individual, social255). */
function surnameRule357(cc){
 const m = countryRegistry356.meta[cc];
 return m && m.surname ? m.surname : null;
}
