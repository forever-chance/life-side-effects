'use strict';
/* 395.11: «Новые портреты IV». Перерисовки владелицы — как 392, 395.8 и 395.9: файлы всех 7 стадий легли в папку старого id,
   у людей с этим портретом id не меняется, просто новая картинка. Листы: 01_06 (v4 и отдельная «16–39» v3) → 1-05 (каре
   с чёлкой), 04_08 → 2-04 (рыжие кудри, очки), 03_06 → 2-06 (локоны). Детские стадии нарисованы по возрасту — строки подмены
   возраста 275.38/275.40/275.49 и срезанной макушки сняты. Адрес картинки — ?v=39511. Подключается сразу после fixes3959.js. */
const portraitRedrawn39511=['portrait-1-05','portrait-2-04','portrait-2-06'];
const portraitMeta39511={'portrait-1-05':{naturalHair:'dark'},'portrait-2-04':{naturalHair:'red'},'portrait-2-06':{naturalHair:'dark'}};
for(const a of portraitCatalog33){
 if(!portraitRedrawn39511.includes(a.id))continue;
 a.imageVersion='39511';
 Object.assign(a,portraitMeta39511[a.id]||{});
}
for(const id of portraitRedrawn39511){
 const k=id.replace('portrait-','');
 if(typeof portraitAges27549!=='undefined')delete portraitAges27549[id];
 if(typeof portraitTeens27540!=='undefined')delete portraitTeens27540[id];
 if(typeof portraitKids27538!=='undefined'){
  delete portraitKids27538[id];
  if(typeof portraitOlderArt27520!=='undefined'&&portraitOlderArt27520.test(id))portraitKids27538[id]=['toddler','child'];
 }
 if(typeof portraitTopCut27549!=='undefined')for(let i=portraitTopCut27549.length-1;i>=0;i--)if(portraitTopCut27549[i].startsWith(k+'/'))portraitTopCut27549.splice(i,1);
}
