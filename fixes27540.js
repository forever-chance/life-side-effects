'use strict';
/* 275.40: «Портрет подростка». У четырёх портретов серий 162–164 картинка стадии «10–15 лет» нарисована взрослым мужчиной:
   усы, серьга, щетина, бородка, взрослая челюсть (сын 12 лет — Филип — выглядел взрослым с усами). У остальных 180 портретов
   «10–15» нарисована подростком (глазами осмотрены все: усов, бороды, щетины и взрослых черт нет; у серий 1–5 и 100–237 «10–15»
   заметно моложе их «16–39»). Таблица portraitTeens27540 — по id: что показывать на 10–15 лет вместо «10–15»:
     'toddler' / 'child' / 'baby' — своя картинка этой стадии: тот же человек, ещё без усов, на вид 12–14 лет
                                  (za-164-04, in-164-10; их «6–9» взрослая или с усами);
     'o'                        — подмена: картинка «10–15» у другого портрета с той же внешностью (пол обязательно, затем стиль,
                                  тон кожи, цвет волос, происхождение — те же очки, что в 275.38); выбор — хеш (id человека + id
                                  портрета), на всю жизнь один. Доноры — портреты вне 162–164 без imageVersion, у которых «10–15»
                                  нарисована подростком (не из portraitDonorSkip27538 и не из portraitTeenSkip27540). Так у no-164-10
                                  (Филип) и eg-164-08: их своя «3–5» всё равно выглядит старше 12 лет.
   Если у портрета строки нет — картинка «10–15» как раньше. Стадия (portraitStage34), подписи, файлы, 0–9 и 16+ не меняются;
   случайные числа не тратятся. Подключается после fixes27538.js. Новый портрет, у которого «10–15» нарисована взрослым, — строка. */
const portraitTeens27540={
 'portrait-no-164-10':'o',
 'portrait-za-164-04':'toddler',
 'portrait-in-164-10':'toddler',
 'portrait-eg-164-08':'o'
};
/* Доноры, у которых «10–15» выглядит старше подростка (оценено глазами): не берутся. */
const portraitTeenSkip27540=['portrait-it-228-1-5','portrait-it-230-2-1','portrait-th-235-2-5','portrait-mixed-236-2-1'];
const portraitTeenDonorCache27540={};
function portraitTeenDonors27540(asset){
 if(portraitTeenDonorCache27540[asset.id])return portraitTeenDonorCache27540[asset.id];
 const pool=portraitCatalog33.filter(d=>d.id!==asset.id&&!portraitOlderArt27520.test(d.id)&&!d.imageVersion&&!portraitDonorSkip27538.includes(d.id)&&!portraitTeenSkip27540.includes(d.id)&&portraitAssignable114(d)&&d.presentation===asset.presentation&&d.ages.teen);
 const scored=pool.map(d=>({d,n:portraitScore27538(asset,d)})).sort((x,y)=>y.n-x.n||(x.d.id<y.d.id?-1:1));
 let cut=scored.length?scored[0].n:0,list=scored.filter(x=>x.n===cut);
 while(list.length<3&&list.length<scored.length){cut--;list=scored.filter(x=>x.n>=cut);}
 return portraitTeenDonorCache27540[asset.id]=list.map(x=>x.d);
}
const portraitImageBase27540=portraitImage34;
portraitImage34=function(entity,asset=portraitAsset33(entity)){
 if(!asset)return null;
 if(portraitStage34(entity?.age).id==='teen'){
  const mode=portraitTeens27540[asset.id];
  if(mode==='o'){
   const list=portraitTeenDonors27540(asset);
   if(list.length){const d=list[portraitHash27538((entity&&entity.id||'player')+'|'+asset.id)%list.length];return d.ages.teen;}
   if(asset.ages&&asset.ages.toddler)return asset.ages.toddler;
  }else if(mode&&asset.ages&&asset.ages[mode])return asset.ages[mode];
 }
 return portraitImageBase27540(entity,asset);
};
