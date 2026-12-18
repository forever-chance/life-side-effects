'use strict';
// Сборка 372 «Кения, Д3: культура и открытие»: варианты своего дела каталога 253 для Кении (образец — 362, business362-data.js). Новые варианты —
// BZ179…BZ186, прежние id не сдвигаются. Подключается сразу после business362-data.js: всё, что читает каталог дальше (меню, корни названий,
// восстановление сохранения), видит их как обычные варианты. Тип — как у соседей по виду: «Сафари-лодж» (ЮАР) — lodging253, кафе — food253 / mixed253,
// мастерская — craft253, салон — service253, ферма — farm253. Кинотеатр и театр — culture253 (bzKind272 по названию: «Кинотеатр» — кино).
// Театр кладётся ещё и в theatres27528 (события театра E0145, E0146, репертуар 286). Своих событий 254 нет: приходят общие события вида и 330.
const business372=[
 {"id":"BZ179","country":"Кения","name":"Кафе ньяма-чома","type":"food253"},
 {"id":"BZ180","country":"Кения","name":"Чайная у остановки матату","type":"mixed253"},
 {"id":"BZ181","country":"Кения","name":"Сафари-лодж","type":"lodging253"},
 {"id":"BZ182","country":"Кения","name":"Мастерская резьбы по мыльному камню","type":"craft253"},
 {"id":"BZ183","country":"Кения","name":"Салон плетения кос","type":"service253"},
 {"id":"BZ184","country":"Кения","name":"Ферма авокадо","type":"farm253"},
 {"id":"BZ185","country":"Кения","name":"Кинотеатр","type":"culture253"},
 {"id":"BZ186","country":"Кения","name":"Театр-студия","type":"culture253"}
];
for(const b of business372){
 if(businessById253[b.id])continue;
 businessCatalog253.push(b);businessById253[b.id]=b;enterpriseSpecialties153[b.type][b.id]=b.name;
 if(b.type==='culture253'&&!/кинотеатр/i.test(b.name)&&typeof theatres27528!=='undefined'&&!theatres27528.some(t=>t.id===b.id))theatres27528.push(b);
}
