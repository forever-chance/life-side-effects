'use strict';
/* 275.49: «Портреты по возрасту — полный осмотр». Жалоба 02.12: «Дочь · 11 лет» (портрет eg-164-07) на карточке — взрослая девушка
   с татуировкой на плече и серьгой-кольцом, макушки нет. Причины две: (1) картинка «10–15 лет» этого портрета нарисована взрослой;
   (2) верх головы срезан в самом файле при нарезке листа — карточка не режет (object-fit: contain, блок вмещает картинку целиком).
   После жалобы осмотрены все 184 портрета на всех семи стадиях: таблица portraitAges27549 (fixes27549-data.js) говорит, что
   показывать на детских стадиях вместо картинки не того возраста (своя младшая стадия или та же стадия донора с той же внешностью).
   Срезанный сверху файл детям не достаётся, а у взрослых верхний край растворяется маской (portraitTopCut27549).
   Строки нет — как раньше (275.40, 275.38, 275.20). Стадия, подписи и файлы не меняются; случайные числа не тратятся.
   Подключается сразу после fixes27540.js (fixes27549-data.js — перед ним). */
const portraitKidStages27549=['baby','toddler','child','teen'];
/* Своя картинка стадии у портрета не годится: в таблице 275.49 у него есть строка на эту стадию (или 275.38/275.40 её заменяют). */
function portraitBad27549(d,stage){
 const row=portraitAges27549[d.id];if(row&&row[stage])return true;
 if(stage==='teen')return !!portraitTeens27540[d.id]||portraitTeenSkip27540.includes(d.id)||portraitTeenSkip27549.includes(d.id);
 if(stage==='toddler'||stage==='child'){const k=portraitKids27538[d.id];return !!(k&&k[stage==='toddler'?0:1]!==stage);}
 return false;
}
const portraitPoolCache27549={};
/* Доноры стадии: тот же пол, тон кожи и цвет волос (как portraitPool27540), не серии 162–164, без imageVersion, не из пропусков
   275.38/275.40 и не те, чья своя картинка этой стадии не годится. Порядок — очки portraitScore27540, затем id; не меньше двух. */
function portraitPool27549(asset,stage){
 const key=stage+'|'+asset.id;if(portraitPoolCache27549[key])return portraitPoolCache27549[key];
 const hair=portraitHair27540(asset);
 const pool=portraitCatalog33.filter(d=>d.id!==asset.id&&!portraitOlderArt27520.test(d.id)&&!d.imageVersion&&!portraitDonorSkip27538.includes(d.id)&&!portraitDonorSkip27540.includes(d.id)&&portraitAssignable114(d)&&d.presentation===asset.presentation&&d.tone===asset.tone&&portraitHair27540(d)===hair&&d.ages[stage]&&!portraitBad27549(d,stage));
 const scored=pool.map(d=>({d,n:portraitScore27540(asset,d)})).sort((x,y)=>y.n-x.n||(x.d.id<y.d.id?-1:1));
 let cut=scored.length?scored[0].n:0,list=scored.filter(x=>x.n===cut);
 while(list.length<2&&list.length<scored.length){cut--;list=scored.filter(x=>x.n>=cut);}
 return portraitPoolCache27549[key]=list.map(x=>x.d);
}
/* Подмены 'o' 275.38 и 275.40 тоже не берут донора, чья своя картинка стадии оказалась не того возраста. */
const portraitDonorsBase27549=portraitDonors27538,portraitTeenDonorsBase27549=portraitTeenDonors27540;
portraitDonors27538=function(asset){return portraitDonorsBase27549(asset).filter(d=>!portraitBad27549(d,'toddler')&&!portraitBad27549(d,'child'));};
portraitTeenDonors27540=function(asset){return portraitTeenDonorsBase27549(asset).filter(d=>!portraitBad27549(d,'teen'));};
const portraitImageBase27549=portraitImage34;
portraitImage34=function(entity,asset=portraitAsset33(entity)){
 if(!asset)return null;
 const stage=portraitStage34(entity?.age).id,mode=portraitAges27549[asset.id]&&portraitAges27549[asset.id][stage];
 if(mode==='o'){
  const list=portraitPool27549(asset,stage);
  if(list.length)return list[portraitHash27538((entity&&entity.id||'player')+'|'+asset.id)%list.length].ages[stage];
 }else if(mode&&asset.ages&&asset.ages[mode])return asset.ages[mode];
 return portraitImageBase27549(entity,asset);
};
/* Срезанный сверху файл на взрослой стадии: верхний край растворяется (маска по адресу файла — работает во всех местах, где он
   показан: карточка, окно, древо, закреплённые, профиль). */
(function(){
 const sel=portraitTopCut27549.map(x=>'img[src^="portraits34/portrait-'+x+'.webp"]').join(',');
 const st=document.createElement('style');st.id='topcut27549';
 st.textContent=sel+'{-webkit-mask-image:linear-gradient(to bottom,transparent 0,#000 14%);mask-image:linear-gradient(to bottom,transparent 0,#000 14%)}';
 (document.head||document.documentElement).appendChild(st);
})();
