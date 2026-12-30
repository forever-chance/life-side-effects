'use strict';
/* 395.20: «Новые портреты XII». Посылка владелицы «7 возрастов» — 56 листов, на каждом один человек в семи возрастах.
   Шесть листов — перерисовки шести из семи портретов, которые 395.19 показывала картинками другого портрета (portraitSub39519):
   09_12 → no-105-02, 14_11 → za-164-04, 16_14 → 4-05, 18_14 → no-164-02, 24_25 → in-164-04, 34_13 → 1-06. Файлы всех 7 стадий
   легли в папки старых id — у людей с этими портретами id не меняется, им снова показывается свой портрет, уже новой рисовкой;
   подмена 395.19 у них снята, и портреты снова достаются новым людям и есть в галерее (portraitAliases114).
   4-04 (смуглый, длинные кудри в низкий хвост, кольцо в носу) честной пары в посылке нет — остаётся подменой 395.19 (5-05).
   Детские стадии нарисованы по возрасту — строки подмены возраста 275.38/275.40/275.49 и срезанной макушки сняты. Каталог по
   рисунку: no-105-02 — тёмные волосы; 4-05 — бритая голова, русые; in-164-04 — каштановые кудри (было «светлые» по прежнему
   рисунку); 1-06 — светлые. Пол у всех прежний. Ещё 48 листов — новые портреты серии 300 (fixes39520-data.js).
   Адрес картинки — ?v=39520. Подключается сразу после fixes39519.js. */
const portraitRedrawn39520=['portrait-no-105-02','portrait-za-164-04','portrait-4-05','portrait-no-164-02','portrait-in-164-04','portrait-1-06'];
const portraitMeta39520={'portrait-no-105-02':{naturalHair:'dark'},'portrait-za-164-04':{naturalHair:'dark',tone:'deep'},'portrait-4-05':{naturalHair:'brown'},'portrait-no-164-02':{naturalHair:'blond'},'portrait-in-164-04':{naturalHair:'brown',tone:'medium'},'portrait-1-06':{naturalHair:'blond'}};
if(typeof hairLook27540!=='undefined'){hairLook27540['portrait-in-164-04']='D';hairLook27540['portrait-1-06']='L';hairLook27540['portrait-4-05']='D';hairLook27540['portrait-no-105-02']='D';}
for(const a of portraitCatalog33){
 if(!portraitRedrawn39520.includes(a.id))continue;
 a.imageVersion='39520';
 Object.assign(a,portraitMeta39520[a.id]||{});
}
for(const id of portraitRedrawn39520){
 const k=id.replace('portrait-','');
 if(typeof portraitAges27549!=='undefined')delete portraitAges27549[id];
 if(typeof portraitTeens27540!=='undefined')delete portraitTeens27540[id];
 if(typeof portraitKids27538!=='undefined'){
  delete portraitKids27538[id];
  if(typeof portraitOlderArt27520!=='undefined'&&portraitOlderArt27520.test(id))portraitKids27538[id]=['toddler','child'];
 }
 if(typeof portraitTopCut27549!=='undefined')for(let i=portraitTopCut27549.length-1;i>=0;i--)if(portraitTopCut27549[i].startsWith(k+'/'))portraitTopCut27549.splice(i,1);
 /* 395.19: подмена и запрет выдачи — снимаются */
 if(typeof portraitSub39519!=='undefined')delete portraitSub39519[id];
 if(typeof portraitAliases114!=='undefined')portraitAliases114.delete(id);
}
/* Новые портреты серии 300 (fixes39520-data.js) — как прочие 300: своему человеку как нарисован, донором подмены 'o' не берётся. */
for(const id of ["portrait-eg-300-1-59","portrait-it-300-1-60","portrait-es-300-1-61","portrait-tr-300-1-62","portrait-ar-300-1-63","portrait-de-300-1-64","portrait-za-300-1-65","portrait-fr-300-1-66","portrait-jp-300-1-67","portrait-us-300-1-68","portrait-ru-300-1-69","portrait-ma-300-1-70","portrait-br-300-1-71","portrait-uk-300-1-72","portrait-no-300-1-73","portrait-rs-300-1-74","portrait-pl-300-1-75","portrait-kr-300-1-76","portrait-uk-300-1-77","portrait-mx-300-1-78","portrait-in-300-1-79","portrait-pe-300-1-80","portrait-ar-300-1-81","portrait-ke-300-1-82","portrait-nl-300-1-83","portrait-cn-300-1-84","portrait-za-300-1-85","portrait-us-300-1-86","portrait-au-300-1-87","portrait-ca-300-1-88","portrait-ng-300-1-89","portrait-ma-300-1-90","portrait-za-300-1-91","portrait-fr-300-1-92","portrait-ph-300-1-93","portrait-pl-300-1-94","portrait-de-300-1-95","portrait-it-300-1-96","portrait-pl-300-1-97","portrait-uk-300-1-98","portrait-de-300-1-99","portrait-no-300-1-100","portrait-rs-300-1-101","portrait-tr-300-1-102","portrait-mx-300-1-103","portrait-us-300-1-104","portrait-ca-300-1-105","portrait-jm-300-1-106"]){
 if(typeof portraitDonorSkip27538!=='undefined'&&!portraitDonorSkip27538.includes(id))portraitDonorSkip27538.push(id);
 if(typeof portraitTeenSkip27540!=='undefined'&&!portraitTeenSkip27540.includes(id))portraitTeenSkip27540.push(id);
}
if(typeof portraitRegion27540!=='undefined')for(const [o,r] of [['русское','north'],['английское','north'],['ирландское','north'],['нидерландское','north'],['французское','north'],['американское','north'],['канадское','north'],['аргентинское','sa'],['перуанское','sa'],['зулусское','af']])if(!portraitRegion27540[o])portraitRegion27540[o]=r;
