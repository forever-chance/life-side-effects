'use strict';
/* 395.15: «Новые портреты VIII». Перерисовки владелицы — как 392 и 395.8–395.14: файлы всех 7 стадий легли в папку старого id,
   у людей с этим портретом id не меняется, просто новая картинка. Лист → самый похожий из ещё не перерисованных (план 17.12):
   04-01 → it-163-01, 04_04 → it-230-1-1, 06-01 → ma-229-2-5, 06-04 → au-237-1-1, 10_05 → mixed-231-2-3, 14-05 → 3-05,
   Portrait_04_10 → no-162-05, Portrait_07_04 → it-228-1-4. 14-04 (светлые косы, цветок) — новым портретом серии 300 no-300-1-30 (fixes39515-data.js; решение владелицы).
   Детские стадии нарисованы по возрасту — строки подмены возраста 275.38/275.40/275.49 и срезанной макушки сняты
   (у серий 162–164 — своя стадия ['toddler','child'], как в 392). Каталог — по новому рисунку: mixed-231-2-3 — тёмная кожа,
   3-05 и ma-229-2-5 — светлая кожа, au-237-1-1 — светлые (медово-русые) волосы. Адрес картинки — ?v=39515.
   Подключается сразу после fixes39514.js. */
const portraitRedrawn39515=['portrait-it-163-01','portrait-it-230-1-1','portrait-ma-229-2-5','portrait-au-237-1-1','portrait-mixed-231-2-3','portrait-3-05','portrait-no-162-05','portrait-it-228-1-4'];
const portraitMeta39515={'portrait-mixed-231-2-3':{tone:'deep'},'portrait-3-05':{tone:'light'},'portrait-ma-229-2-5':{tone:'light'},'portrait-au-237-1-1':{naturalHair:'blond'}};
/* Цвет волос для подбора 275.40 (hairLook27540 важнее naturalHair) — по новому рисунку. */
const portraitHair39515={'portrait-au-237-1-1':'L'};
for(const a of portraitCatalog33){
 if(!portraitRedrawn39515.includes(a.id))continue;
 a.imageVersion='39515';
 Object.assign(a,portraitMeta39515[a.id]||{});
}
if(typeof hairLook27540!=='undefined')Object.assign(hairLook27540,portraitHair39515);
for(const id of portraitRedrawn39515){
 const k=id.replace('portrait-','');
 if(typeof portraitAges27549!=='undefined')delete portraitAges27549[id];
 if(typeof portraitTeens27540!=='undefined')delete portraitTeens27540[id];
 if(typeof portraitKids27538!=='undefined'){
  delete portraitKids27538[id];
  if(typeof portraitOlderArt27520!=='undefined'&&portraitOlderArt27520.test(id))portraitKids27538[id]=['toddler','child'];
 }
 if(typeof portraitTopCut27549!=='undefined')for(let i=portraitTopCut27549.length-1;i>=0;i--)if(portraitTopCut27549[i].startsWith(k+'/'))portraitTopCut27549.splice(i,1);
}
/* Новый портрет серии 300 no-300-1-30 (fixes39515-data.js) — как прочие 300: своему человеку как нарисован, донором подмены 'o' не берётся. */
for(const id of ['portrait-no-300-1-30']){
 if(typeof portraitDonorSkip27538!=='undefined'&&!portraitDonorSkip27538.includes(id))portraitDonorSkip27538.push(id);
 if(typeof portraitTeenSkip27540!=='undefined'&&!portraitTeenSkip27540.includes(id))portraitTeenSkip27540.push(id);
}
