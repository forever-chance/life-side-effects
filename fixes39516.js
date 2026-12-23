'use strict';
/* 395.16: «Новые портреты IX». Перерисовки владелицы — как 392 и 395.8–395.15: файлы всех 7 стадий легли в папку старого id,
   у людей с этим портретом id не меняется, просто новая картинка. Лист → самый похожий из ещё не перерисованных (план 17.12):
   03-05 → it-228-1-5, 04-03 → it-228-2-4, 04-07 → it-230-1-4, 06-07 → pl-230-1-2, 06-09 → au-237-2-1, 10-05 → id-226-1-5,
   14-03 → 3-02, 14-06 → au-104-01, 14-08 → au-163-03, 14-09 → 4-08, Portrait_02_10 → th-235-2-5, Portrait_14_02 → 2-05.
   Новых портретов серии 300 нет. Детские стадии нарисованы по возрасту — строки подмены возраста 275.38/275.40/275.49
   и срезанной макушки сняты (у серий 162–164 — au-163-03 — своя стадия ['toddler','child'], как в 392). Каталог — по новому рисунку:
   it-228-1-5 — светлая кожа и светло-каштановые волосы, 4-08 и id-226-1-5 — светлая кожа. Пол у всех прежний.
   Адрес картинки — ?v=39516. Подключается сразу после fixes39515.js. */
const portraitRedrawn39516=['portrait-it-228-1-5','portrait-it-228-2-4','portrait-it-230-1-4','portrait-pl-230-1-2','portrait-au-237-2-1','portrait-id-226-1-5','portrait-3-02','portrait-au-104-01','portrait-au-163-03','portrait-4-08','portrait-th-235-2-5','portrait-2-05'];
const portraitMeta39516={'portrait-it-228-1-5':{tone:'light',naturalHair:'brown'},'portrait-4-08':{tone:'light'},'portrait-id-226-1-5':{tone:'light'}};
for(const a of portraitCatalog33){
 if(!portraitRedrawn39516.includes(a.id))continue;
 a.imageVersion='39516';
 Object.assign(a,portraitMeta39516[a.id]||{});
}
for(const id of portraitRedrawn39516){
 const k=id.replace('portrait-','');
 if(typeof portraitAges27549!=='undefined')delete portraitAges27549[id];
 if(typeof portraitTeens27540!=='undefined')delete portraitTeens27540[id];
 if(typeof portraitKids27538!=='undefined'){
  delete portraitKids27538[id];
  if(typeof portraitOlderArt27520!=='undefined'&&portraitOlderArt27520.test(id))portraitKids27538[id]=['toddler','child'];
 }
 if(typeof portraitTopCut27549!=='undefined')for(let i=portraitTopCut27549.length-1;i>=0;i--)if(portraitTopCut27549[i].startsWith(k+'/'))portraitTopCut27549.splice(i,1);
}
