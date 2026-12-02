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
/* Доноры, у которых «10–15» выглядит старше подростка или другого цвета волос, чем остальные стадии — оценено глазами: на 10–15 лет не берутся. */
const portraitDonorSkip27540=['portrait-it-228-1-5','portrait-ma-229-1-4']; /* it-228-1-5: и «6–9» выглядит старше подростка (пиджак, взрослое лицо); ma-229-1-4: волосы на разных стадиях разного цвета (каштановые, рыжеватые, золотистые) — не доноры ни на каком возрасте */
const portraitTeenSkip27540=['portrait-it-230-2-1','portrait-th-235-2-5','portrait-mixed-236-2-1'];
/* Подбор донора строже, чем в 275.38 (там очки: тон +4, стиль +6, волосы +3, происхождение +3 — донор мог оказаться светлым
   дредастым при тёмной короткой стрижке). Теперь одно правило для ВСЕХ подмен 'o' (275.38 и 275.40): пол, цвет волос и тон кожи — обязательны
   (тёмные и каштановые — одна группа, светлые, рыжие — свои; цвет по глазам: каталог местами врёт — окрашенные волосы, у серий 1–5 цвета нет),
   дальше по очкам: происхождение того же региона (Ближний Восток, Северная Африка, Средиземноморье — одно целое; Европа Севера,
   Южная Азия, Юго-Восточная Азия, юг Африки, Австралия), та же стрижка (короткая/бритая — `portraitCropped27540`), стиль, то же основное
   происхождение. Нет донора с тем же цветом волос и тоном — своя детская стадия (волосы и тон не ослабляются). */
const hairLook27540={
 // у серий 1–5 и части серий 100–131 цвета в каталоге нет; D — тёмные и каштановые, L — светлые, R — рыжие (оценено глазами)
 'portrait-1-01':'D','portrait-2-10':'D','portrait-4-03':'L','portrait-2-05':'D','portrait-5-10':'L','portrait-3-07':'D','portrait-1-04':'R','portrait-3-03':'D','portrait-1-10':'R','portrait-4-09':'D','portrait-3-06':'D','portrait-3-01':'D','portrait-4-01':'D','portrait-4-06':'D','portrait-3-08':'L','portrait-5-04':'D','portrait-4-07':'L','portrait-1-05':'D','portrait-5-07':'D','portrait-5-01':'D','portrait-3-04':'R','portrait-1-07':'D','portrait-1-09':'L','portrait-5-09':'D',
 'portrait-1-03':'D','portrait-2-04':'R','portrait-1-06':'L','portrait-2-06':'D','portrait-5-05':'D','portrait-1-08':'D','portrait-3-09':'D','portrait-2-09':'D','portrait-3-05':'D','portrait-4-10':'D','portrait-4-04':'D','portrait-4-08':'D','portrait-5-06':'D','portrait-3-02':'L','portrait-2-08':'L','portrait-5-02':'L','portrait-4-05':'D',
 'portrait-eg-100-01':'D','portrait-no-100-01':'D','portrait-it-101-01':'D','portrait-za-101-01':'D','portrait-th-101-01':'D','portrait-pl-102-01':'R','portrait-in-102-01':'D','portrait-ma-103-01':'D','portrait-id-103-01':'D','portrait-tr-104-01':'D','portrait-au-104-01':'D','portrait-no-105-02':'D','portrait-au-105-02':'L','portrait-f-109-01':'D','portrait-f-110-01':'R','portrait-ma-130-01':'D','portrait-in-131-01':'D','portrait-tr-131-01':'D',
 // каталог говорит «тёмные/каштановые», на картинке светлые: платиновые кудри, золотистые кудри у asset in-164-04
 'portrait-mixed-231-1-2':'L','portrait-in-164-04':'L'
};
const hairGroup27540={dark:'D',brown:'D',blond:'L',red:'R'};
function portraitHair27540(a){return hairLook27540[a.id]||hairGroup27540[a.naturalHair]||'';}
const portraitRegion27540={'египетское':'me','марокканское':'me','турецкое':'me','итальянское':'me','испанское':'me','норвежское':'north','польское':'north','сербское':'north','немецкое':'north','индийское':'sa','индонезийское':'ea','тайское':'ea','южноафриканское':'af','австралийское':'oz'};
/* Короткая или бритая стрижка (оценено глазами). */
const portraitCropped27540=['portrait-eg-164-08','portrait-za-163-08','portrait-4-05','portrait-pl-230-2-3','portrait-no-105-02','portrait-mixed-231-2-1','portrait-mixed-236-1-4','portrait-id-226-2-5','portrait-au-237-1-4'];
function portraitScore27540(a,d){
 let n=0;
 const ra=portraitRegion27540[portraitTop27538(a)],rd=portraitRegion27540[portraitTop27538(d)];
 if(ra&&rd===ra)n+=6;
 if(portraitCropped27540.includes(a.id)===portraitCropped27540.includes(d.id))n+=4;
 if(a.style===d.style)n+=3;
 if(portraitTop27538(a)&&portraitTop27538(a)===portraitTop27538(d))n+=2;
 return n;
}
const portraitPoolCache27540={};
/* need: 'kid' — у донора есть «3–5» и «6–9», 'teen' — есть «10–15» и она не из portraitTeenSkip27540. Порядок — по очкам, затем по id. */
function portraitPool27540(asset,need){
 const key=need+'|'+asset.id;if(portraitPoolCache27540[key])return portraitPoolCache27540[key];
 const hair=portraitHair27540(asset);
 const pool=portraitCatalog33.filter(d=>d.id!==asset.id&&!portraitOlderArt27520.test(d.id)&&!d.imageVersion&&!portraitDonorSkip27538.includes(d.id)&&!portraitDonorSkip27540.includes(d.id)&&portraitAssignable114(d)&&d.presentation===asset.presentation&&d.tone===asset.tone&&portraitHair27540(d)===hair&&(need==='teen'?d.ages.teen&&!portraitTeenSkip27540.includes(d.id):d.ages.toddler&&d.ages.child));
 const scored=pool.map(d=>({d,n:portraitScore27540(asset,d)})).sort((x,y)=>y.n-x.n||(x.d.id<y.d.id?-1:1));
 let cut=scored.length?scored[0].n:0,list=scored.filter(x=>x.n===cut);
 while(list.length<2&&list.length<scored.length){cut--;list=scored.filter(x=>x.n>=cut);}
 return portraitPoolCache27540[key]=list.map(x=>x.d);
}
function portraitTeenDonors27540(asset){return portraitPool27540(asset,'teen');}
portraitDonors27538=function(asset){return portraitPool27540(asset,'kid');};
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
