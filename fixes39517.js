'use strict';
/* 395.17: «Новые портреты X». Перерисовки владелицы — как 392 и 395.8–395.16: файлы всех 7 стадий легли в папку старого id,
   у людей с этим портретом id не меняется, просто новая картинка. Лист → самый похожий из ещё не перерисованных (план 17.12):
   02-03 → mixed-231-1-2, 02-07 → 2-08, 03-08 → mixed-236-1-3, 04-02 → it-230-2-2, 04-05 → it-230-1-2, 05-10 → mixed-236-2-4,
   07-01 → 5-05, 07-06 → au-237-1-5, 08-03 → th-235-1-4, 08-04 → 1-04, 08-05 → it-230-2-5, 08-07 → it-101-01, 08-10 → tr-233-1-5,
   11-02 → 2-09, 11-09 → mixed-231-1-5, 14-10 → pl-102-01. Новых портретов серии 300 нет.
   Детские стадии нарисованы по возрасту — строки подмены возраста 275.38/275.40/275.49 и срезанной макушки сняты.
   Каталог — по новому рисунку: 5-05, th-235-1-4, 2-09 — светлая кожа; it-230-2-2 и it-230-2-5 — каштановые волосы. Пол у всех прежний.
   Адрес картинки — ?v=39517. Подключается сразу после fixes39516.js. */
const portraitRedrawn39517=['portrait-mixed-231-1-2','portrait-2-08','portrait-mixed-236-1-3','portrait-it-230-2-2','portrait-it-230-1-2','portrait-mixed-236-2-4','portrait-5-05','portrait-au-237-1-5','portrait-th-235-1-4','portrait-1-04','portrait-it-230-2-5','portrait-it-101-01','portrait-tr-233-1-5','portrait-2-09','portrait-mixed-231-1-5','portrait-pl-102-01'];
const portraitMeta39517={'portrait-5-05':{tone:'light'},'portrait-th-235-1-4':{tone:'light'},'portrait-2-09':{tone:'light'},'portrait-it-230-2-2':{naturalHair:'brown'},'portrait-it-230-2-5':{naturalHair:'brown'},'portrait-pl-102-01':{naturalHair:'brown'}};
for(const a of portraitCatalog33){
 if(!portraitRedrawn39517.includes(a.id))continue;
 a.imageVersion='39517';
 Object.assign(a,portraitMeta39517[a.id]||{});
}
for(const id of portraitRedrawn39517){
 const k=id.replace('portrait-','');
 if(typeof portraitAges27549!=='undefined')delete portraitAges27549[id];
 if(typeof portraitTeens27540!=='undefined')delete portraitTeens27540[id];
 if(typeof portraitKids27538!=='undefined'){
  delete portraitKids27538[id];
  if(typeof portraitOlderArt27520!=='undefined'&&portraitOlderArt27520.test(id))portraitKids27538[id]=['toddler','child'];
 }
 if(typeof portraitTopCut27549!=='undefined')for(let i=portraitTopCut27549.length-1;i>=0;i--)if(portraitTopCut27549[i].startsWith(k+'/'))portraitTopCut27549.splice(i,1);
}
