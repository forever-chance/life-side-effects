'use strict';
/* 356 «Реестр стран»: коды 25 стран в принятом порядке и группы стран — в одном месте. Второй скрипт страницы
   (сразу после storage304-boot.js): его читают все файлы игры. Значения групп — ровно те, что игра уже использовала
   в коде до 356 (не «как в жизни»); где копии одной «группы» в разных файлах расходились, это разные группы.
   Группы в коде — только через inGroup(cc, 'группа') и countriesOf('группа'); новый код страны — сначала сюда,
   дальше строки в страновые таблицы по чек-листу CC=xx node tools/country_passport.js. Инструменты читают этот же файл
   через tools/lib/countries.js. Только данные и чтение: состояние игры (s) не трогает, случайных чисел не тратит. */
const countryRegistry356 = (function(){
 const order = ['nl','rs','ru','us','br','jp','fr','es','de','uk','ca','kr','cn','mx','it','au','tr','za','th','no','in','id','eg','ma','pl'];
 /* Свойства страны. lang — язык страны в игре (country16[cc][0]), currency — знак валюты (countries[cc].currency),
    region — регион поездок (travelRegions52), nameStyle — как устроено имя (cjk — фамилия впереди, two — две фамилии,
    arab-chain — имя отца и деда, gendered — фамилия по роду, one — одна фамилия), script — письменность (справочно,
    игра не читает). verify356_registry сверяет lang, currency, region с таблицами игры. */
 const meta = {
  nl:{lang:'nl',currency:'€',region:'eu',nameStyle:'one',script:'latn'},
  rs:{lang:'sr',currency:'€',region:'eu',nameStyle:'one',script:'cyrl'},
  ru:{lang:'ru',currency:'₽',region:'eu',nameStyle:'gendered',script:'cyrl'},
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
  pl:{lang:'pl',currency:'zł',region:'eu',nameStyle:'gendered',script:'latn'}
 };
 /* Группы. Где была (rights31 freeMovement95, visas86 ukEuropeanEta106, health284 Шенген, travel52, family17,
    migr332, names256, names271, names271-freq, social255, fixes2755, fixes27522, meet277, childhood300) — см. CHANGES-356. */
 const lists = {
  early14:['nl','rs','ru','us','br','jp','fr','es','de','uk','ca','kr','cn','mx'], /* первые 14: есть во всех таблицах */
  late11:['it','au','tr','za','th','no','in','id','eg','ma','pl'],                 /* 11 поздних (expansion95) */
  eu:['nl','fr','de','es','it','pl','no'],        /* свободное передвижение ЕС/ЕЭЗ, как в игре (rights31 freeMovement95; visas86 — ETA Великобритании для европейцев) */
  schengen:['nl','fr','es','de','it','no','pl'],  /* Шенген: страховка поездки 284 */
  euro:['nl','fr','es','de','it','rs'],           /* евро в игре (inflation294Scenario.euro; Сербия — деньги игры в евро) */
  south:['au','za','br'],                         /* Южное полушарие: сезоны наоборот */
  tropic:['th','id','in','eg'],                   /* жарко круглый год: вкусы 275.22, встречи 277m */
  jusSoli:['us','ca','br','mx'],                  /* гражданство по месту рождения (family17, migr332) */
  americas:['us','ca','br','mx'],                 /* Америка: дорогая дорога из России и в Россию (travel52) */
  birthSurname:['nl','es','mx','br']              /* фамилия по документам остаётся от рождения (names271) */
 };
 const groups = {};
 for (const g in lists) groups[g] = order.filter(cc => lists[g].indexOf(cc) >= 0);
 for (const st of ['cjk','two','arab-chain','gendered']) groups[st === 'two' ? 'twoSurnames' : st === 'arab-chain' ? 'arabChain' : st] = order.filter(cc => meta[cc].nameStyle === st);
 const sets = {};
 for (const g in groups) sets[g] = new Set(groups[g]);
 return { order, meta, groups, sets };
})();
/* 356: страна cc в группе g. Неизвестная группа — ошибка (опечатка не должна молча давать «нет»). */
function inGroup(cc, g){
 const set = countryRegistry356.sets[g];
 if (!set) throw new Error('inGroup: нет группы стран «' + g + '»');
 return set.has(cc);
}
/* 356: коды группы в порядке реестра (копия: менять её можно, реестр не изменится). Без аргумента — все 25. */
function countriesOf(g){
 if (g == null) return countryRegistry356.order.slice();
 const list = countryRegistry356.groups[g];
 if (!list) throw new Error('countriesOf: нет группы стран «' + g + '»');
 return list.slice();
}
