'use strict';
/* 395.14: «Новые портреты VII». Перерисовки владелицы — как 392 и 395.8–395.13: файлы всех 7 стадий легли в папку старого id,
   у людей с этим портретом id не меняется, просто новая картинка. 31 лист (Portrait_11_09 — копия уже вошедшего 4-10, не режется):
   03_03 → eg-163-04, 07_04 → id-226-2-4, 07_10 → it-230-2-4, 08_01 → th-235-1-5, Sheet_16_01 → no-164-03, 09_05 → 4-06,
   09_06 → eg-164-09, 09_09 → ma-130-01, 10_03 → id-227-2-1, 12_02 → tr-131-01, 12_08 → id-226-1-2, 12_10 → th-235-2-1,
   13_07 → eg-164-01, 14_03 → 5-07 (женщина; не 3-05 — решение владелицы), 16_03 → in-102-01, 16_07 → ma-229-1-2, 17_01 → za-164-03,
   Portrait_04_01 → it-230-2-3, Portrait_07_05 → 3-01, Portrait_08_02 → tr-233-2-2, Portrait_08_03 → au-237-2-2, Portrait_09_01 → 4-01,
   Portrait_09_01_v2 → au-232-2-2, Portrait_09_05 → au-232-2-4, Portrait_11_04 → th-235-2-2, Portrait_11_08 → au-237-2-4,
   Portrait_11_08_ages → it-134-01, Portrait_12_03 → au-237-2-3, Portrait_12_09 → pl-162-06, «Шесть возрастов одного лица» + отдельная
   «16–39» → no-164-08, «Одна героиня в шести возрастах» + отдельная «16–39» → 2-10. Детские стадии нарисованы по возрасту — строки
   подмены возраста 275.38/275.40/275.49 и срезанной макушки сняты. Каталог — по новому рисунку (глазами по листам): tr-131-01,
   th-235-2-1, id-226-1-2 — светлая кожа; au-237-2-4 — русые волосы (было «рыжие»); pl-162-06, au-232-2-2, ma-229-1-2 — тёмные;
   tr-131-01, it-134-01, 5-07 — каштановые/тёмно-русые. Адрес картинки — ?v=39514. Подключается сразу после fixes39513.js. */
const portraitRedrawn39514=['portrait-eg-163-04','portrait-id-226-2-4','portrait-it-230-2-4','portrait-th-235-1-5','portrait-no-164-03','portrait-4-06','portrait-eg-164-09','portrait-ma-130-01','portrait-id-227-2-1','portrait-tr-131-01','portrait-id-226-1-2','portrait-th-235-2-1','portrait-eg-164-01','portrait-5-07','portrait-in-102-01','portrait-ma-229-1-2','portrait-za-164-03','portrait-it-230-2-3','portrait-3-01','portrait-tr-233-2-2','portrait-au-237-2-2','portrait-4-01','portrait-au-232-2-2','portrait-au-232-2-4','portrait-th-235-2-2','portrait-au-237-2-4','portrait-it-134-01','portrait-au-237-2-3','portrait-pl-162-06','portrait-no-164-08','portrait-2-10'];
const portraitMeta39514={'portrait-tr-131-01':{tone:'light',naturalHair:'brown'},'portrait-th-235-2-1':{tone:'light'},'portrait-id-226-1-2':{tone:'light'},'portrait-au-237-2-4':{naturalHair:'brown'},'portrait-pl-162-06':{naturalHair:'dark'},'portrait-au-232-2-2':{naturalHair:'dark'},'portrait-ma-229-1-2':{naturalHair:'dark'},'portrait-it-134-01':{naturalHair:'brown'},'portrait-5-07':{naturalHair:'brown'}};
/* Цвет волос для подбора 275.40 (hairLook27540 важнее naturalHair) — по новому рисунку. */
const portraitHair39514={'portrait-au-237-2-4':'D','portrait-it-134-01':'D','portrait-5-07':'D'};
for(const a of portraitCatalog33){
 if(!portraitRedrawn39514.includes(a.id))continue;
 a.imageVersion='39514';
 Object.assign(a,portraitMeta39514[a.id]||{});
}
if(typeof hairLook27540!=='undefined')Object.assign(hairLook27540,portraitHair39514);
for(const id of portraitRedrawn39514){
 const k=id.replace('portrait-','');
 if(typeof portraitAges27549!=='undefined')delete portraitAges27549[id];
 if(typeof portraitTeens27540!=='undefined')delete portraitTeens27540[id];
 if(typeof portraitKids27538!=='undefined'){
  delete portraitKids27538[id];
  if(typeof portraitOlderArt27520!=='undefined'&&portraitOlderArt27520.test(id))portraitKids27538[id]=['toddler','child'];
 }
 if(typeof portraitTopCut27549!=='undefined')for(let i=portraitTopCut27549.length-1;i>=0;i--)if(portraitTopCut27549[i].startsWith(k+'/'))portraitTopCut27549.splice(i,1);
}
