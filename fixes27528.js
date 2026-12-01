'use strict';
// 275.28: свой театр во всех 25 странах. Варианты каталога — business27528-data.js (BZ149…BZ171, сразу после
// business-catalog253.js), корни названий — org271-data.js (docs/names271/theatre27528.json → tools/org271_merge.py →
// tools/org271_build.py: корни типа работодателя «Театр» этой страны). Здесь — события каталога 254.
//
// 1. У театров каталога 253 свои события 254 были только у BZ023 («Пригласили выступающего автора» E0145 и «Показ/спектакль
//    собрал меньше зрителей» E0146; у BZ038 — их копии E0175/E0176). Новым театрам они приходят те же: id событий прежние
//    (по ним в деле хранятся случаи и перезарядка), добавляется только вариант дела в список businesses. Общие события
//    (без списка) им приходят и так, тексты — профиль «театр» bzKinds272. Без business27528-data.js — ничего.
// 2. «Показ/спектакль собрал меньше зрителей» — общий заголовок театра и кинотеатра, кнопка «Меньше сеансов» и итоги
//    «спрос на следующие показы» — язык кино. Профиль 272 (bzKinds272.*.e254) подменяет их словами вида: у театра —
//    «Спектакль собрал меньше зрителей», «Играть реже», у кинотеатра — «Показ собрал меньше зрителей». Только текст:
//    id событий, порядок кнопок и план (advertise/reduce) прежние; подписи этих кнопок нигде не ловятся по точному тексту.
// 3. Подсказка на кнопке названия театра (пояснение корня). Корни театра — те, что владелица одобрила для типа «Театр»,
//    но пояснение у корня одно на все его варианты: «“мир”: больницы, школы, отели», «кинотеатр 1920-х…». У театра
//    (любого: BZ023, BZ038, BZ149…) пояснение показывается, только если оно о театре (glossOk), иначе кнопка без подсказки.
//    Сами названия и порядок не меняются. Служебные «вариант владелицы» убраны при сборке (tools/org271_build.py).
const fixes27528={events:['E0145','E0146'],
 theatreE0146:{title:'Спектакль собрал меньше зрителей',choices:['Реклама','Играть реже'],
  results:[['Реклама вышла: спрос на следующие спектакли вырос.','Реклама вышла, но заметно больше зрителей не стало.'],
   ['Играете реже: следующие три месяца — меньше спектаклей.','Играть реже не вышло: минимум спектаклей прописан в договоре с труппой.']]},
 cinemaTitle:'Показ собрал меньше зрителей',
 // «театр», но не «кинотеатр»; без lookbehind (Safari до 16.4)
 glossOk:/(^|[^а-яё])(театр|сцен|спектакл|актёр|актер|драм|пьес|занавес|кулис|рамп|подмост|труп|постанов|поклон|представлен|кабуки)/i};
(function(){
 if(typeof businessIndex254==='undefined')return;
 if(typeof theatres27528!=='undefined')for(const id of fixes27528.events){
  const e=businessIndex254[id];
  if(!e||!Array.isArray(e.businesses))continue;
  for(const b of theatres27528)if(!e.businesses.includes(b.id))e.businesses.push(b.id);
 }
 if(typeof bzKinds272==='undefined')return;
 // Театр: E0146 и его копия E0176 (те же строки — подмена строковая, хватает одного id).
 if(bzKinds272.theatre)bzKinds272.theatre.e254={...(bzKinds272.theatre.e254||{}),E0146:fixes27528.theatreE0146};
 // Кинотеатр: «Показ/спектакль…» у каждого кинотеатра свой id с тем же заголовком.
 const cin=bzKinds272.cinema,att=businessIndex254.E0146;
 if(cin&&att){
  const e=Object.values(businessIndex254).find(x=>x.kind==='attendance'&&x.title===att.title&&x.businesses.some(id=>/кинотеатр/i.test((typeof businessById253!=='undefined'&&businessById253[id]?.name)||'')));
  if(e)cin.e254={...(cin.e254||{}),[e.id]:{title:fixes27528.cinemaTitle}};
 }
 if(typeof bzProfileCache272!=='undefined'){delete bzProfileCache272.theatre;delete bzProfileCache272.cinema;}
})();
if(typeof businessNames271==='function'){
 const base27528=businessNames271;
 businessNames271=function(country,type,specialty,...rest){
  const out=base27528.call(this,country,type,specialty,...rest);
  if(type!=='culture253'||!specialty||typeof bzKind272!=='function'||bzKind272({type,specialty})!=='theatre')return out;
  return out.map(n=>n.gloss&&!fixes27528.glossOk.test(n.gloss)?{...n,gloss:''}:n);
 };
}
