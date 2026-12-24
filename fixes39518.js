'use strict';
/* 395.18: «Новые портреты XI». Перерисовки владелицы — как 392 и 395.8–395.17: файлы всех 7 стадий легли в папку старого id,
   у людей с этим портретом id не меняется, просто новая картинка. Лист → самый похожий из ещё не перерисованных (план 17.12):
   02-09 → pl-230-2-5, 11-04 → au-237-2-5, 11-06 → ma-103-01, рыжий с коротким ёжиком (лист из шести и отдельная «16–39») →
   au-237-1-4. Новых портретов серии 300 нет.
   Детские стадии нарисованы по возрасту — строки подмены возраста 275.38/275.40/275.49 и срезанной макушки сняты.
   Каталог — по новому рисунку: au-237-1-4 — рыжие волосы. Пол у всех прежний.
   Адрес картинки — ?v=39518. Подключается сразу после fixes39517.js. */
const portraitRedrawn39518=['portrait-pl-230-2-5','portrait-au-237-2-5','portrait-ma-103-01','portrait-au-237-1-4'];
const portraitMeta39518={'portrait-au-237-1-4':{naturalHair:'red'}};
for(const a of portraitCatalog33){
 if(!portraitRedrawn39518.includes(a.id))continue;
 a.imageVersion='39518';
 Object.assign(a,portraitMeta39518[a.id]||{});
}
for(const id of portraitRedrawn39518){
 const k=id.replace('portrait-','');
 if(typeof portraitAges27549!=='undefined')delete portraitAges27549[id];
 if(typeof portraitTeens27540!=='undefined')delete portraitTeens27540[id];
 if(typeof portraitKids27538!=='undefined'){
  delete portraitKids27538[id];
  if(typeof portraitOlderArt27520!=='undefined'&&portraitOlderArt27520.test(id))portraitKids27538[id]=['toddler','child'];
 }
 if(typeof portraitTopCut27549!=='undefined')for(let i=portraitTopCut27549.length-1;i>=0;i--)if(portraitTopCut27549[i].startsWith(k+'/'))portraitTopCut27549.splice(i,1);
}
