'use strict';
/* 275.38: «Портрет по возрасту, часть 2». 275.20 отдавал всей серии 162–164 картинку «0–2 года» на 3–9 лет (ребёнок 9 лет
   выглядел младенцем), хотя файлы «3–5» и «6–9» на месте, и у многих они нарисованы по-детски. Каждую детскую картинку
   этих серий оценили глазами (контактки — в отчёте сборки). Для КАЖДОГО id серий 162–164 в таблице portraitKids27538
   записано, что показывать на 3–5 и на 6–9 лет:
     'toddler' / 'child' — своя картинка этой стадии (нарисована ребёнком, возвращена как есть);
     'baby'              — своя «0–2 года» вместо стадии «3–5», нарисованной подростком: у этих серий «0–2» — ребёнок 4–8 лет;
     'toddler' на 6–9    — своя «3–5 лет» вместо «6–9», нарисованной подростком (выглядит на 8–9);
     'o'                 — подмена: картинка той же стадии у другого портрета с той же внешностью (пол обязательно, затем
                           стиль, тон кожи, цвет волос, происхождение); выбор детерминирован по человеку и портрету
                           (id + id портрета) — на всю жизнь один и тот же. Доноры — серии, кроме 162–164.
   «0–2 года» на 0–2, «10–15» и старше, портреты других серий и сами файлы не меняются. Подключается после fixes27520.js.
   Новый портрет серий 162–164 без строки в таблице — прежнее правило 275.20 («0–2 года» на 3–9). */
const portraitKids27538={
 'portrait-au-163-03':['toddler','child'],
 'portrait-eg-162-10':['baby','o'],
 'portrait-eg-163-04':['baby','o'],
 'portrait-eg-164-01':['toddler','child'],
 'portrait-eg-164-02':['baby','toddler'],
 'portrait-eg-164-03':['baby','o'],
 'portrait-eg-164-06':['baby','toddler'],
 'portrait-eg-164-07':['baby','o'],
 'portrait-eg-164-08':['baby','o'],
 'portrait-eg-164-09':['baby','toddler'],
 'portrait-id-163-05':['toddler','child'],
 'portrait-in-163-03':['toddler','toddler'],
 'portrait-in-164-04':['baby','o'],
 'portrait-in-164-07':['baby','toddler'],
 'portrait-in-164-08':['baby','o'],
 'portrait-in-164-10':['baby','toddler'],
 'portrait-it-163-01':['baby','o'],
 'portrait-no-162-05':['baby','o'],
 'portrait-no-163-04':['baby','o'],
 'portrait-no-164-02':['baby','o'],
 'portrait-no-164-03':['baby','toddler'],
 'portrait-no-164-07':['toddler','child'],
 'portrait-no-164-08':['baby','o'],
 'portrait-no-164-09':['baby','toddler'],
 'portrait-no-164-10':['baby','o'],
 'portrait-pl-162-06':['baby','o'],
 'portrait-pl-163-05':['toddler','toddler'],
 'portrait-tr-163-04':['o','o'],
 'portrait-za-163-08':['baby','o'],
 'portrait-za-164-01':['baby','toddler'],
 'portrait-za-164-03':['baby','toddler'],
 'portrait-za-164-04':['baby','toddler'],
 'portrait-za-164-05':['baby','toddler'],
 'portrait-za-164-07':['baby','toddler'],
 'portrait-za-164-09':['baby','toddler']
};
/* Серии, у которых детская стадия похожа на подростка (оценено глазами): как доноры подмены не берутся. */
const portraitDonorSkip27538=['portrait-5-09','portrait-2-06','portrait-ma-229-1-3','portrait-au-237-2-1','portrait-tr-233-2-1','portrait-za-101-01','portrait-it-230-2-5','portrait-th-235-1-4','portrait-mixed-236-1-4','portrait-mixed-231-2-1'];
const portraitDonorCache27538={};
function portraitHash27538(text){let h=2166136261;for(const ch of text)h=Math.imul(h^ch.charCodeAt(0),16777619)>>>0;return h;}
function portraitTop27538(asset){const o=Object.entries(asset.origins100||{}).sort((a,b)=>b[1]-a[1])[0];return o?o[0]:'';}
function portraitScore27538(a,d){
 let n=0;
 if(a.tone===d.tone)n+=4;
 if(a.style===d.style)n+=6;
 if(a.naturalHair&&d.naturalHair&&a.naturalHair===d.naturalHair)n+=3;
 const top=portraitTop27538(a);
 if(top&&d.origins100&&d.origins100[top])n+=3;
 return n;
}
// Доноры подмены для портрета: тот же пол, лучшие по внешности (не меньше трёх), порядок — по id.
function portraitDonors27538(asset){
 if(portraitDonorCache27538[asset.id])return portraitDonorCache27538[asset.id];
 const pool=portraitCatalog33.filter(d=>d.id!==asset.id&&!portraitOlderArt27520.test(d.id)&&!d.imageVersion&&!portraitDonorSkip27538.includes(d.id)&&portraitAssignable114(d)&&d.presentation===asset.presentation&&d.ages.toddler&&d.ages.child);
 const scored=pool.map(d=>({d,n:portraitScore27538(asset,d)})).sort((x,y)=>y.n-x.n||(x.d.id<y.d.id?-1:1));
 let cut=scored.length?scored[0].n:0,list=scored.filter(x=>x.n===cut);
 while(list.length<3&&list.length<scored.length){cut--;list=scored.filter(x=>x.n>=cut);}
 return portraitDonorCache27538[asset.id]=list.map(x=>x.d);
}
function portraitKid27538(entity,asset,stage){
 const row=portraitKids27538[asset.id];if(!row)return null;
 const mode=stage==='toddler'?row[0]:row[1];
 if(mode==='o'){
  const list=portraitDonors27538(asset);
  if(list.length){const d=list[portraitHash27538((entity&&entity.id||'player')+'|'+asset.id)%list.length];return d.ages[stage];}
  return asset.ages.baby||null;
 }
 return asset.ages[mode]||null;
}
const portraitImageBase27538=portraitImage34;
portraitImage34=function(entity,asset=portraitAsset33(entity)){
 if(!asset)return null;
 const stage=portraitStage34(entity?.age).id;
 if(stage==='toddler'||stage==='child'){const f=portraitKid27538(entity,asset,stage);if(f)return f;}
 return portraitImageBase27538(entity,asset);
};
