'use strict';
/* 395.18: «Новые портреты XI». Перерисовки владелицы — как 392 и 395.8–395.17: файлы всех 7 стадий легли в папку старого id,
   у людей с этим портретом id не меняется, просто новая картинка. Лист → самый похожий из ещё не перерисованных (план 17.12),
   55 портретов из 87 листов пяти посылок (два дубля); ещё 28 листов без пары — новыми портретами серии 300 (fixes39518-data.js) (таблица — CHANGES-395.18.txt и SHEETS39518 в tools/portraits3958_cut.py). Новых портретов серии 300 нет.
   Детские стадии нарисованы по возрасту — строки подмены возраста 275.38/275.40/275.49 и срезанной макушки сняты.
   Каталог — по новому рисунку: au-237-1-4 — рыжие волосы; 5-10, za-164-09 — тёмные; светлая кожа — ma-229-2-3, id-226-1-1, ma-229-1-4,
   in-164-10, eg-164-06; id-227-2-5; средняя — mixed-231-1-1, za-164-01, 5-06, 4-09. Пол у всех прежний.
   Адрес картинки — ?v=39518. Подключается сразу после fixes39517.js. */
const portraitRedrawn39518=['portrait-pl-230-2-5','portrait-au-237-2-5','portrait-ma-103-01','portrait-au-237-1-4','portrait-3-04','portrait-au-232-2-3','portrait-f-110-01','portrait-1-10','portrait-ma-229-2-3','portrait-au-232-1-5','portrait-au-237-1-3','portrait-mixed-231-1-1','portrait-ma-229-1-1','portrait-th-235-1-1','portrait-id-226-1-1','portrait-pl-230-1-1','portrait-no-164-09','portrait-au-232-1-1','portrait-za-101-01','portrait-tr-163-04','portrait-tr-233-1-2','portrait-pl-230-1-4','portrait-th-235-1-2','portrait-mixed-236-1-4','portrait-tr-233-2-3','portrait-ma-229-1-4','portrait-au-105-02','portrait-it-230-2-1','portrait-5-10','portrait-no-100-01','portrait-id-227-1-4','portrait-in-131-01','portrait-za-164-09','portrait-in-164-10','portrait-pl-230-1-3','portrait-eg-164-06','portrait-id-226-2-1','portrait-za-164-01','portrait-id-227-1-1','portrait-it-228-2-1','portrait-pl-230-2-3','portrait-f-109-01','portrait-mixed-231-1-4','portrait-eg-164-03','portrait-za-164-07','portrait-no-164-10','portrait-in-164-07','portrait-za-164-05','portrait-id-227-2-4','portrait-id-227-2-5','portrait-4-09','portrait-5-06','portrait-au-232-2-1','portrait-mixed-231-2-5','portrait-mixed-236-2-5'];
const portraitMeta39518={'portrait-au-237-1-4':{naturalHair:'red'},'portrait-ma-229-2-3':{tone:'light'},'portrait-id-226-1-1':{tone:'light'},'portrait-ma-229-1-4':{tone:'light'},'portrait-mixed-231-1-1':{tone:'medium'},'portrait-in-164-10':{tone:'light'},'portrait-eg-164-06':{tone:'light'},'portrait-za-164-01':{tone:'medium'},'portrait-5-10':{naturalHair:'dark'},'portrait-za-164-09':{naturalHair:'dark'},'portrait-5-06':{tone:'medium'},'portrait-id-227-2-5':{tone:'light'},'portrait-4-09':{tone:'medium'}};
if(typeof hairLook27540!=='undefined')hairLook27540['portrait-5-10']='D'; /* был 'L': светлые косы — теперь тёмная коса */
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
/* Новые портреты серии 300 (fixes39518-data.js) — как прочие 300: своему человеку как нарисован, донором подмены 'o' не берётся. */
for(const id of ['portrait-in-300-1-31','portrait-es-300-1-32','portrait-mx-300-1-33','portrait-pl-300-1-34','portrait-nl-300-1-35','portrait-br-300-1-36','portrait-us-300-1-37','portrait-ke-300-1-38','portrait-br-300-1-39','portrait-cn-300-1-40','portrait-kr-300-1-41','portrait-jp-300-1-42','portrait-fr-300-1-43','portrait-it-300-1-44','portrait-in-300-1-45','portrait-tr-300-1-46','portrait-uk-300-1-47','portrait-ph-300-1-48','portrait-mx-300-1-49','portrait-za-300-1-50','portrait-uk-300-1-51','portrait-us-300-1-52','portrait-za-300-1-53','portrait-us-300-1-54','portrait-ke-300-1-55','portrait-ke-300-1-56','portrait-br-300-1-57','portrait-mx-300-1-58']){
 if(typeof portraitDonorSkip27538!=='undefined'&&!portraitDonorSkip27538.includes(id))portraitDonorSkip27538.push(id);
 if(typeof portraitTeenSkip27540!=='undefined'&&!portraitTeenSkip27540.includes(id))portraitTeenSkip27540.push(id);
}
if(typeof portraitRegion27540!=='undefined')for(const [o,r] of [['мексиканское','sa'],['афробразильское','af'],['бразильское','sa'],['афроамериканское','af'],['карибское','af'],['нигерийское','af'],['йоруба','af'],['игбо','af'],['хауса','af'],/* 569 */['ямайское','af'],['индоямайское','in'],['китайско-ямайское','as'],/* 572 */['монгольское','ea'],['бурятское','ea'] /* 573 */,['танзанийское','af'],['сукума','af'],['чага','af'],['хая','af'],['маасаи','af'],['арабо-суахили','af'] /* 581 */,['непальское','sa'],['неварское','sa'],['тхару','sa'],['мадхеси','sa'],['шерпское','ea'] /* 583 */,['ханьское','ea'],['корейское','ea'],['японское','ea'],['филиппинское','ea'],['кикуйю','af'],['луо','af'],['календжин','af'],['коса','af'],['сото','af'],['майя','sa'],['бенгальское','sa']])if(!portraitRegion27540[o])portraitRegion27540[o]=r;
