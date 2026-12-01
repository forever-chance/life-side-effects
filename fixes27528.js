'use strict';
// 275.28: свой театр во всех 25 странах. Варианты каталога — business27528-data.js (BZ149…BZ171, сразу после
// business-catalog253.js), корни названий — org271-data.js (docs/names271/theatre27528.json → tools/org271_merge.py →
// tools/org271_build.py: корни типа работодателя «Театр» этой страны). Здесь — события каталога 254.
//
// У театров каталога 253 свои события 254 были только у BZ023 («Пригласили выступающего автора» E0145 и «Показ/спектакль
// собрал меньше зрителей» E0146; у BZ038 — их копии E0175/E0176). Новым театрам они приходят те же: id событий прежние
// (по ним в деле хранятся случаи и перезарядка), добавляется только вариант дела в список businesses. Общие события
// (без списка) им приходят и так, тексты — профиль «театр» bzKinds272. Без business27528-data.js файл ничего не делает.
const fixes27528={events:['E0145','E0146']};
(function(){
 if(typeof theatres27528==='undefined'||typeof businessIndex254==='undefined')return;
 for(const id of fixes27528.events){
  const e=businessIndex254[id];
  if(!e||!Array.isArray(e.businesses))continue;
  for(const b of theatres27528)if(!e.businesses.includes(b.id))e.businesses.push(b.id);
 }
})();
