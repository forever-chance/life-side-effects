'use strict';
/* 395.8: «Новые портреты II». Перерисовки владелицы — как 392: файлы всех 7 стадий легли в папки старых id, у людей с этими
   портретами id не меняется, просто новая картинка. Пары (лист → портрет): 02_08 → 1-07, 02_09 → 1-09, 02_10 → 3-08,
   03_01 → id-226-2-5, 03_05 → 3-09, 05_01 → mixed-236-2-1, 05_03 → in-164-08, 05_06 → tr-233-2-1, 05_10 → it-228-1-3,
   07_01 → 3-06, «Без названия» → th-101-01, лист из сообщения → 5-01 (второй раз, после 392), «Шесть возрастов одного лица» + «16–39» → eg-164-08. 05_05 и «Один человек в шести возрастах» + отдельная «16–39» (на кудрявого
   eg-164-02 не похож — решение владелицы 21.12) — новые portrait-ru-300-1-10 и portrait-eg-300-1-11 (fixes3958-data.js). 02_01…02_07 — те же листы, что в 392, не перекладывались.
   Как в 392: детские стадии нарисованы по возрасту — у этих id сняты строки подмены возраста (275.38, 275.40, 275.49) и срезанной
   макушки; у серий 162–164 строка 275.38 — своя стадия. Адрес картинки — ?v=3958 (браузер и офлайн-кэш возьмут новые файлы).
   Подключается сразу после fixes392.js, до fixes27549.js и fixes27572.js. */
const portraitRedrawn3958=['portrait-1-07','portrait-1-09','portrait-3-08','portrait-id-226-2-5','portrait-3-09','portrait-mixed-236-2-1','portrait-in-164-08','portrait-tr-233-2-1','portrait-it-228-1-3','portrait-3-06','portrait-th-101-01','portrait-5-01','portrait-eg-164-08'];
/* Что поменялось на рисунке (глазами по листам). */
const portraitMeta3958={
 'portrait-3-06':{tone:'light'},          // кожа светлее прежней
 'portrait-it-228-1-3':{naturalHair:'dark'} // взрослым был обесцвеченный блонд, теперь тёмные волосы во всех возрастах
};
for(const a of portraitCatalog33){
 if(!portraitRedrawn3958.includes(a.id))continue;
 a.imageVersion='3958';
 Object.assign(a,portraitMeta3958[a.id]||{});
}
for(const id of portraitRedrawn3958){
 const k=id.replace('portrait-','');
 if(typeof portraitAges27549!=='undefined')delete portraitAges27549[id];
 if(typeof portraitTeens27540!=='undefined')delete portraitTeens27540[id];
 if(typeof portraitKids27538!=='undefined'){
  delete portraitKids27538[id];
  if(typeof portraitOlderArt27520!=='undefined'&&portraitOlderArt27520.test(id))portraitKids27538[id]=['toddler','child'];
 }
 if(typeof portraitTopCut27549!=='undefined')for(let i=portraitTopCut27549.length-1;i>=0;i--)if(portraitTopCut27549[i].startsWith(k+'/'))portraitTopCut27549.splice(i,1);
}
