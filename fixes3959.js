'use strict';
/* 395.9: «Новые портреты III». Перерисовка владелицы — как 392 и 395.8: файлы всех 7 стадий легли в папку старого id,
   у людей с этим портретом id не меняется, просто новая картинка. Лист 01_02 → id-103-01 (тот же воротник с золотой
   отделкой, короткие тёмные волосы; кожа на рисунке светлее — tone 'light'). Детские стадии нарисованы по возрасту —
   строка подмены возраста 275.49 снята. Адрес картинки — ?v=3959. Подключается сразу после fixes3958.js. */
const portraitRedrawn3959=['portrait-id-103-01'];
const portraitMeta3959={'portrait-id-103-01':{tone:'light'}};
for(const a of portraitCatalog33){
 if(!portraitRedrawn3959.includes(a.id))continue;
 a.imageVersion='3959';
 Object.assign(a,portraitMeta3959[a.id]||{});
}
for(const id of portraitRedrawn3959){
 const k=id.replace('portrait-','');
 if(typeof portraitAges27549!=='undefined')delete portraitAges27549[id];
 if(typeof portraitTeens27540!=='undefined')delete portraitTeens27540[id];
 if(typeof portraitKids27538!=='undefined'){
  delete portraitKids27538[id];
  if(typeof portraitOlderArt27520!=='undefined'&&portraitOlderArt27520.test(id))portraitKids27538[id]=['toddler','child'];
 }
 if(typeof portraitTopCut27549!=='undefined')for(let i=portraitTopCut27549.length-1;i>=0;i--)if(portraitTopCut27549[i].startsWith(k+'/'))portraitTopCut27549.splice(i,1);
}
