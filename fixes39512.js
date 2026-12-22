'use strict';
/* 395.12: «Новые портреты V». Перерисовки владелицы — как 392, 395.8, 395.9 и 395.11: файлы всех 7 стадий легли в папку старого id,
   у людей с этим портретом id не меняется, просто новая картинка. Листы: 02_01 → pl-230-2-4, 06_08 → tr-233-2-4, 12_06 → au-232-1-4,
   13_02 → eg-164-07, 13_05 → tr-104-01, Portrait_08_05 → th-235-1-3 (почти та же героиня, что 13_05, — решение владелицы),
   14_01 → au-232-1-2, 14_05 → 5-02, Age-progression → 3-07, Portrait_10_05 → th-235-2-3, Portrait_13_03 → th-235-2-4.
   Детские стадии нарисованы по возрасту — строки подмены возраста 275.38/275.40/275.49 и срезанной макушки сняты.
   Адрес картинки — ?v=39512. Подключается сразу после fixes39511.js. */
const portraitRedrawn39512=["portrait-pl-230-2-4", "portrait-tr-233-2-4", "portrait-au-232-1-4", "portrait-eg-164-07", "portrait-tr-104-01", "portrait-th-235-1-3", "portrait-au-232-1-2", "portrait-5-02", "portrait-3-07", "portrait-th-235-2-3", "portrait-th-235-2-4"];
const portraitMeta39512={"portrait-tr-104-01": {"naturalHair": "dark"}, "portrait-au-232-1-4": {"naturalHair": "dark"}, "portrait-au-232-1-2": {"naturalHair": "brown"}, "portrait-5-02": {"naturalHair": "blond"}, "portrait-3-07": {"naturalHair": "brown"}, "portrait-th-235-2-4": {"naturalHair": "brown"}};
for(const a of portraitCatalog33){
 if(!portraitRedrawn39512.includes(a.id))continue;
 a.imageVersion='39512';
 Object.assign(a,portraitMeta39512[a.id]||{});
}
for(const id of portraitRedrawn39512){
 const k=id.replace('portrait-','');
 if(typeof portraitAges27549!=='undefined')delete portraitAges27549[id];
 if(typeof portraitTeens27540!=='undefined')delete portraitTeens27540[id];
 if(typeof portraitKids27538!=='undefined'){
  delete portraitKids27538[id];
  if(typeof portraitOlderArt27520!=='undefined'&&portraitOlderArt27520.test(id))portraitKids27538[id]=['toddler','child'];
 }
 if(typeof portraitTopCut27549!=='undefined')for(let i=portraitTopCut27549.length-1;i>=0;i--)if(portraitTopCut27549[i].startsWith(k+'/'))portraitTopCut27549.splice(i,1);
}
