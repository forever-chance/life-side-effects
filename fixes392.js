'use strict';
/* 392: «Новые портреты I». Владелица перерисовала 14 портретов (листы по 7 возрастов, прозрачный фон); это перерисовки
   прежних, как 275.58: новые файлы лежат в папках старых id (portraits34/<id>/<стадия>.webp), у людей с этими портретами
   id не меняется — просто новая картинка. Нарезка — по связным областям альфы листа (верхний ряд — 0–2, 3–5, 6–9, 10–15,
   нижний — 16–39, 40–59, 60+).
   Новые детские стадии нарисованы по возрасту, поэтому у этих id сняты строки таблиц подмены возраста (275.38, 275.40,
   275.49) и срезанной макушки (275.49: у новых файлов сверху пусто); правило 275.20 «серии 162–164 на 3–9 — «0–2»» у них
   тоже не действует (строка 275.38 ['toddler', 'child'] — своя стадия). Таблицы подбора доноров (не читаются с 275.72) поправлены
   для порядка, списки «не брать донором» не тронуты. Каталог — по новому рисунку (тон кожи, цвет волос); адрес картинки — с новой версией (imageVersion '392').
   Подключается сразу после fixes27549-data.js, до fixes27549.js (маска срезанной макушки) и fixes27572.js (они читают
   portraitTopCut27549 при загрузке). */
const portraitRedrawn392=['portrait-5-01','portrait-ma-229-1-3','portrait-eg-162-10','portrait-id-226-1-4','portrait-za-163-08','portrait-eg-164-02','portrait-mixed-231-2-1','portrait-4-07','portrait-no-164-07','portrait-it-230-1-3','portrait-5-09','portrait-it-228-2-3','portrait-mixed-231-2-2','portrait-pl-163-05'];
/* Что поменялось на рисунке (оценено глазами по листам владелицы). */
const portraitMeta392={
 'portrait-4-07':{naturalHair:'brown'},        // был блонд, теперь светло-русые с очками
 'portrait-5-01':{naturalHair:'dark'},         // короткая стрижка вместо пышных кудрей
 'portrait-ma-229-1-3':{tone:'deep'},          // кожа заметно темнее прежней
 'portrait-no-164-07':{naturalHair:'brown'},   // были рыжие, теперь каштановые
 'portrait-it-230-1-3':{naturalHair:'dark'},   // были каштановые кудри, теперь почти чёрные
 'portrait-it-228-2-3':{naturalHair:'dark'}    // были каштановые, теперь почти чёрные
};
for(const a of portraitCatalog33){
 if(!portraitRedrawn392.includes(a.id))continue;
 a.imageVersion='392';
 Object.assign(a,portraitMeta392[a.id]||{});
}
for(const id of portraitRedrawn392){
 const k=id.replace('portrait-','');
 if(typeof portraitAges27549!=='undefined')delete portraitAges27549[id];
 if(typeof portraitTeens27540!=='undefined')delete portraitTeens27540[id];
 if(typeof portraitKids27538!=='undefined'){
  delete portraitKids27538[id];
  if(typeof portraitOlderArt27520!=='undefined'&&portraitOlderArt27520.test(id))portraitKids27538[id]=['toddler','child'];
 }
 if(typeof portraitTopCut27549!=='undefined')for(let i=portraitTopCut27549.length-1;i>=0;i--)if(portraitTopCut27549[i].startsWith(k+'/'))portraitTopCut27549.splice(i,1);
}
/* Подбор доноров 275.40 (с 275.72 не читается) — для порядка: 4-07 теперь светло-русая (группа «тёмные и каштановые»), 5-01 — коротко стрижена. */
if(typeof hairLook27540!=='undefined')hairLook27540['portrait-4-07']='D';
if(typeof portraitCropped27540!=='undefined'&&!portraitCropped27540.includes('portrait-5-01'))portraitCropped27540.push('portrait-5-01');
