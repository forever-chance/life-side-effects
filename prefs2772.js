'use strict';
// 277.2 «Характер» — предпочтения (проект docs/plans/2772/traits.md, раздел 6.4; решения владелицы 7–11 и добавка о
// климате). Подключается сразу после traits2772.js. Предпочтение есть у каждого и выдаётся лениво по зерну жизни
// (h2752), как вкусы 275.22, но не вопреки уже записанному: «не хочет детей» (childrenWish 'no') — ноль, герой, который
// сам завёл собаку, — собачник или «любит всех», курильщику с силой 3 «не моё» к курению не выпадает.
//   s.prefs2772 / p.prefs2772 = {pets, home:{area,kind,city}, kids, climate}; s.habitBent2772 / p.habitBent2772 =
//   {smoke, drink} ('prone' | 'resist' | null) — скрыто и без эффекта до 281.
// Узнаёт ли близкий — knows27522(p,'pref:pets' | 'pref:home' | 'pref:kids' | 'pref:climate').
// Числа (настроение, напряжение, сцены) — только при «Характер · влияет» (traitsOn2772).
// Сколько детей (решения 10–11): число рядом с childrenWish, который читают все: 0 → 'no', «не знаю» → 'later',
// 1–3 → 'yes'. Новым людям — усреднённо по стране (familyMean274); старым — из уже записанного childrenWish.

const prefsBase2772={enrichPerson,
 childOffer55:typeof childOffer55==='function'?childOffer55:null,
 defaults27525:typeof defaults27525==='function'?defaults27525:null,
 select27525:typeof select27525==='function'?select27525:null,
 offerHint27525:typeof offerHint27525==='function'?offerHint27525:null,
 petDeath260:typeof petDeath260==='function'?petDeath260:null,
 acts2771:typeof acts2771==='function'?acts2771:null};

// ---------- Выдача ----------
function hp2772(key){return h2772('pref|'+key);}
function seedOf2772(p){return p===s?'hero|'+(s.visualSeed33||'x'):'p|'+p.id;}
function share2772(base,adj){const w={...base};for(const [k,v] of Object.entries(adj||{}))w[k]=Math.max(.01,(w[k]||0)+v);return Object.entries(w);}
function ccOf2772(p){return p===s?(s.birthCountry||s.country):(p.birthCountry||p.country||s.country);}
function kidsDraw2772(p,cc,age){
 const M=(typeof familyMean274!=='undefined'&&familyMean274[cc])||2,Z=kidsShare2772;
 const zero=clampN2772(Z.zero.lo-(Z.zero.lo-Z.zero.hi)*(M-1.55)/1.65,Z.zero.hi,Z.zero.lo);
 const unsure=(age??30)<30?Z.unsure:Z.unsureOld,seed=seedOf2772(p);
 const r=hp2772('kids|'+seed);
 if(r<zero)return 0;
 if(r<zero+unsure)return null;
 return kidsNumber2772(M,seed);
}
function kidsNumber2772(M,seed){
 const w=[[1,Math.max(.1,2.6-M)],[2,1],[3,Math.max(.1,M-1.6)]];
 return wpick2772(w,'pref|kidsN|'+seed);
}
function kidsFromWish2772(p){
 const cc=ccOf2772(p),M=(typeof familyMean274!=='undefined'&&familyMean274[cc])||2;
 if(p.childrenWish==='no')return 0;
 if(p.childrenWish==='later')return null;
 if(p.childrenWish==='yes')return kidsNumber2772(M,seedOf2772(p));
 return kidsDraw2772(p,cc,p.age);
}
// Чтение (зовут и экраны) — без записи: предпочтение выдаётся по зерну, хранится, когда его меняет игра (prefsOwn2772:
// месяц, дрейф, новый человек, разговор о детях).
function prefsOwn2772(p){
 if(!p||!s)return null;
 if(p.prefs2772&&typeof p.prefs2772==='object')return p.prefs2772;
 return p.prefs2772=prefs2772(p);
}
function prefs2772(p){
 if(!p||!s)return null;
 if(p.prefs2772&&typeof p.prefs2772==='object')return p.prefs2772;
 const seed=seedOf2772(p),cc=ccOf2772(p);
 // Животные: по доле и стране; кто уже держит животное — его любитель или «любит всех»; черта «Любит животных» — всех.
 let pets=wpick2772(share2772(petShare2772,petCountry2772[cc]),'pref|pets|'+seed);
 const own=p===s?(s.pets||[]).map(x=>x.kind).filter(k=>['dog','cat','rabbit'].includes(k)):[];
 if(own.length&&!own.includes(pets)&&pets!=='all')pets=hp2772('petsOwn|'+seed)<.7?own[0]:'all';
 if((p.character43?.ids||[]).includes('trait-47'))pets='all';
 const home={area:wpick2772(Object.entries(homeShare2772.area),'pref|area|'+seed),kind:wpick2772(Object.entries(homeShare2772.kind),'pref|kind|'+seed),
  city:wpick2772(Object.entries(homeShare2772.city),'pref|city|'+seed)};
 let kids;
 if(p===s){
  const ans=s.threads?.playerChildren;
  kids=ans==='no'?0:ans==='unsure'?null:kidsDraw2772(p,cc,s.age);
 }else kids=kidsFromWish2772(p);
 const cl=climateCountry2772[cc],adj=cl==='hot'?{hot:.1}:cl==='cold'?{cold:.08}:{};
 const climate=wpick2772(share2772(climateShare2772,adj),'pref|clim|'+seed);
 return {pets,home,kids,climate};
}
// Склонность и устойчивость к зависимостям (решение 8): общая (к обеим) или отдельная. Скрыто, без эффекта до 281.
function bentOwn2772(p){if(!p||!s)return null;return p.habitBent2772&&typeof p.habitBent2772==='object'?p.habitBent2772:(p.habitBent2772=habitBent2772(p));}
function habitBent2772(p){
 if(!p||!s)return null;
 const key='habitBent2772';
 if(p[key]&&typeof p[key]==='object')return p[key];
 const seed=seedOf2772(p),r=hp2772('bent|'+seed),B=bentShare2772,out={smoke:null,drink:null};
 const kind=r<B.prone?'prone':r<B.prone+B.resist?'resist':null;
 if(kind){
  if(hp2772('bentBoth|'+seed)<B.both){out.smoke=kind;out.drink=kind;}
  else out[hp2772('bentOne|'+seed)<.5?'smoke':'drink']=kind;
 }
 // Не вопреки уже случившемуся: у кого привычка уже сильная, «не моё» к ней не выпадает.
 if(p===s&&typeof habits78==='function'){const hs=habits78();for(const k of ['smoke','drink'])if(out[k]==='resist'&&(hs[k]?.strength||0)>=3)out[k]=null;}
 return out;
}
// Новые люди: сколько детей — усреднённо по стране, childrenWish — из этого числа (прежний pick уже потрачен базой).
enrichPerson=function(p,...args){
 const fresh=!!p&&!p.inner;
 const out=prefsBase2772.enrichPerson.call(this,p,...args);
 try{
  /* 275.44: только при «Характер · влияет» — «Только подписи» (и стенд TRAITS=off) раздают childrenWish, как раньше
     (base enrichPerson): иначе меняются семьи NPC и поток случайных чисел. Предпочтение такого человека потом
     читается из его childrenWish (kidsFromWish2772). */
  if(fresh&&s&&p.inner&&!p.prefs2772&&traitsOn2772()&&window.__traits2772Force!=='off'){
   const k=kidsDraw2772(p,ccOf2772(p),p.age);
   p.childrenWish=k===0?'no':k==null?'later':'yes';
   p.kidsNew2772=1;
   prefsOwn2772(p).kids=k;
  }
 }catch(e){console.error(e);}
 return out;
};
function wishOf2772(k){return k===0?'no':k==null?'later':'yes';}

// ---------- Подписи ----------
function petsText2772(v){return petPrefs2772[v]||'';}
// you — строка карточки героя после «Хочется:» («свой дом, в центре, в большом городе»); иначе — о человеке
// («хочет квартиру, в пригороде»).
function homeText2772(h,you){
 const parts=[],W=prefWords2772;
 if(h.kind!=='any')parts.push(you?homeKindYou2772[h.kind]:homeKind2772[h.kind]);
 if(h.area!=='any')parts.push(homeArea2772[h.area]);
 if(h.city!=='any')parts.push(homeCity2772[h.city]);
 return parts.length?(you?'':W.homeWant+' ')+parts.join(', '):W.homeAny;
}
function kidsText2772(k){return prefWords2772.kidsHe[k==null?'null':Math.min(3,k)];}
function kidsHeroText2772(k){return prefWords2772.kidsYou[k==null?'null':Math.min(3,k)];}
function climateText2772(v,you){const W=prefWords2772;return v==='any'?W.climateAny:(you?W.climateYou:W.climateHe)+' '+climatePrefs2772[v];}
function prefsHTML2772(p){
 const x=prefs2772(p);if(!x)return '';
 const row=(a,b)=>'<p><b>'+esc(a)+'</b>: '+esc(b)+'</p>';
 return row(prefLine2772.pets,petsText2772(x.pets))+row(prefLine2772.home,homeText2772(x.home,true))+row(prefLine2772.kids,kidsHeroText2772(x.kids))
  +row(prefLine2772.climate,climateText2772(x.climate,true));
}
function knowsPref2772(p,id){try{return typeof knows27522==='function'?knows27522(p,'pref:'+id):false;}catch(e){return false;}}
function prefsRows2772(p){
 const x=prefs2772(p),rows=[];if(!x||p.age<14)return rows;
 const parts=[];
 if(knowsPref2772(p,'pets')&&x.pets!=='indiff')parts.push(prefWords2772.petsOf[x.pets]);
 if(p.age>=18&&knowsPref2772(p,'kids')&&p.wishKnown!==false)parts.push(kidsText2772(x.kids));
 if(p.age>=18&&knowsPref2772(p,'home'))parts.push(homeText2772(x.home));
 if(parts.length)rows.push({label:traitLines2772.prefs,value:parts.join(' · ').replace(/^./,ch=>ch.toUpperCase())});
 return rows;
}

// ---------- Питомцы ----------
function petFav2772(pref,kind){return pref==='all'||pref===kind;}
function petsAtHome2772(){return (s.pets||[]).filter(x=>x&&x.alive!==false&&(typeof petAtHome183!=='function'||petAtHome183(x)));}
// Раз в квартал: любимое животное дома или черта «Любит животных» — +1 (сложение с фоном traits2772, не больше ±1).
function petHome2772(){
 if(!traitsOn2772()||tick2772()%3!==1)return 0;
 const home=petsAtHome2772();if(!home.length)return 0;
 const pr=prefs2772(s)?.pets;
 return home.some(x=>petFav2772(pr,x.kind))||trait2772(s,'pet.home')>0?1:0;
}
// Смерть питомца дома: горе ×1,25 у любителя этого животного, ×1,5 с чертой «Любит животных».
if(prefsBase2772.petDeath260){
 petDeath260=function(arg,...rest){
  const out=prefsBase2772.petDeath260.call(this,arg,...rest);
  try{
   if(arg?.home&&arg.p&&traitsOn2772()){
    const pr=prefs2772(s)?.pets;
    let m=trait2772(s,'pet.grief');
    if(m===1&&petFav2772(pr,arg.p.kind))m=1.25;
    if(pr==='none')m=Math.min(m,.75);
    if(m!==1)addMood2772(-Math.round(12*(m-1)));
   }
  }catch(e){console.error(e);}
  return out;
 };
}
// Ребёнок просит своё животное (а не случайное).
if(prefsBase2772.childOffer55){
 childOffer55=function(p,kind,...rest){
  const q=prefsBase2772.childOffer55.call(this,p,kind,...rest);
  try{
   if(q?.kind==='pet'&&p&&traitsOn2772()){
    const pr=prefs2772(p)?.pets;
    if(['dog','cat','rabbit'].includes(pr)&&pr!==q.petKind){
     const old=q.text;q.petKind=pr;
     q.text=fill2772(traitLines2772.childPet,{X:prefWords2772.petAccus[pr]});
     const e=(s.log||[]).find(x=>x?.ref?.id===q.id);if(e&&e.text===old)e.text=q.text;
    }
   }
  }catch(e){console.error(e);}
  return q;
 };
}
// Мысль о питомце: «не хочет животных» — без «Подумать о новом питомце».
if(prefsBase2772.acts2771){
acts2771=function(cur,...args){
 const list=prefsBase2772.acts2771.call(this,cur,...args);
 try{if(cur?.src==='pet'&&traitsOn2772()&&prefs2772(s)?.pets==='none'&&Array.isArray(list))return list.filter(o=>o?.label!==thoughtLabels2771.newPet);}catch(e){}
 return list;
};
}
// Новый питомец дома (замечается в месяце): любимое животное — настроение +2; партнёр, который не хочет животных, —
// напряжение +3 (сцену «Собака или кошка?» с 275.46 не ставим).
function petNew2772(){
 const P=currentPartner(),pr=prefs2772(s)?.pets,on=traitsOn2772();
 for(const pet of s.pets||[]){
  if(!pet||pet.seen2772)continue;
  pet.seen2772=1;
  if(!on||pet.alive===false||(typeof petAtHome183==='function'&&!petAtHome183(pet)))continue;
  if(petFav2772(pr,pet.kind))addMood2772(2);
  if(P&&P.cohabit){
   const pp=prefs2772(P)?.pets;
   if(pp==='none'){rel(P,{strain:3});remember(P,fill2772(sceneText2772.partnerNoPet.text,{p:P}));}
   /* 275.46: сцену «Собака или кошка?» (petPair) больше не ставим — партнёр не вякает, что хотел другое животное */
  }
 }
}
scenes2772.petPair=function(q,p,T){
 const pet=(s.pets||[]).find(x=>x.id===q.petId&&x.alive!==false);if(!pet)return null;
 const o={p,X:pet.name,Y:petWords2772[q.want]?.[0]||''};
 return {title:fill2772(T.title,o),text:fill2772(T.text,o),opts:[
  {label:fill2772(T.opts[0],o),hint:'Откроется выбор животного · расходы на двоих',fn:()=>{rel(p,{strain:-1});if(typeof petMenu==='function')setTimeout(petMenu,0);}},
  {label:T.opts[1],hint:'Настроение −1',fn:()=>{addMood2772(-1);remember(p,fill2772(traitLines2772.memPetNext,{p}));}},
  {label:T.opts[2],hint:'Напряжение +3',fn:()=>{quarrel2772(p,{strain:3});}}
 ]};
};

// ---------- Жильё ----------
function homeNow2772(){
 const h=s.housing;if(!h?.active)return null;
 let kind=null;try{kind=typeof currentHome59==='function'?currentHome59()?.listing?.kind:null;}catch(e){kind=null;}
 let pop=null;try{pop=places190?.[s.country+'|'+(h.city||residenceCity())]?.[3]?.[2]??null;}catch(e){pop=null;}
 return {area:h.area||null,kind:kind==='room'?'flat':kind,city:pop==null?null:pop>=homeBigCity2772?'big':'small',mode:h.mode};
}
function homeMatch2772(x,now){
 if(!x||!now)return null;
 let n=0,k=0;
 for(const f of ['area','kind','city']){if(x[f]==='any'||now[f]==null)continue;k++;if(x[f]===now[f])n++;}
 return {n,k};
}
if(prefsBase2772.defaults27525){
 defaults27525=function(op,city,...rest){
  const v=prefsBase2772.defaults27525.call(this,op,city,...rest);
  try{
   const x=prefs2772(s)?.home;
   if(v&&x&&s.age>=18&&traitsOn2772()){
    if(x.kind==='house')v.type='house';else if(x.kind==='flat')v.type='flat';
    if(x.area!=='any')v.area=x.area;
    v.pref2772={type:v.type,area:v.area};
   }
  }catch(e){}
  return v;
 };
}
if(prefsBase2772.select27525){
 // Вкус — мягкое умолчание: пока «Тип» и «Район» не трогали (v.pref2772), а по вкусу меньше восьми объявлений (275.25:
 // выдача 8–12) — показано всё, с подсказкой. Сами выбрали тип или район — фильтр ваш (housingFilter27525 ниже).
 select27525=function(v,ctx,...rest){
  let r=prefsBase2772.select27525.call(this,v,ctx,...rest);
  try{
   const P=v?.pref2772;
   if(P&&v.type===P.type&&v.area===P.area&&(v.type!=='any'||v.area!=='any')&&r.exact.length+r.near.length<8){ // сверх бюджета (over) — не «по вкусу»
    const none=!r.exact.length;
    v.type='any';v.area='any';v.pref2772=null;
    r=prefsBase2772.select27525.call(this,v,ctx,...rest);
    setTimeout(()=>{try{toast(none?traitLines2772.noTaste:traitLines2772.fewTaste);}catch(e){}},0);
   }
  }catch(e){}
  return r;
 };
}
if(typeof housingFilter27525==='function'){
 const base=housingFilter27525;
 housingFilter27525=function(key,value,...rest){
  try{if((key==='type'||key==='area')&&typeof view27525!=='undefined'&&view27525)view27525.pref2772=null;}catch(e){}
  return base.call(this,key,value,...rest);
 };
}
// Партнёр со своим вкусом: на карточке объявления — «Имя хочет свой дом» (или «в центре», «в пригороде»).
if(prefsBase2772.offerHint27525){
 offerHint27525=function(q,ctx,mark,...rest){
  let h=prefsBase2772.offerHint27525.call(this,q,ctx,mark,...rest);
  try{
   const P=currentPartner();
   if(P&&P.cohabit&&traitsOn2772()&&q){
    const x=prefs2772(P)?.home,kind=q.kind==='room'?'flat':q.kind,parts=[];
    const L=traitLines2772;
    if(x?.kind==='house'&&kind!=='house')parts.push(L.wantsHouse);
    else if(x?.kind==='flat'&&kind==='house')parts.push(L.wantsFlat);
    const area=x?.area&&x.area!=='any'&&q.area&&(typeof coarse288==='function'?coarse288(q.area):q.area)!==x.area? /* 288: район — центр или пригород по типу */(x.area==='center'?L.wantsCenter:L.wantsSuburb):null;
    // «Имя хочет свой дом в центре», «Имя хочет жить в пригороде».
    if((parts.length||area)&&typeof h==='string')h+='\n'+P.name+' '+(parts.length?L.wants+' '+parts[0]+(area?' '+area:''):L.wantsLive+' '+area);
   }
  }catch(e){}
  return h;
 };
}

// ---------- Климат (страна; с 288 — город по таблице cityGeo: climateOf288 в districts288.js) ----------
function season2772(cc){
 const m=s.clock?.month??0,south=climateSouth2772.has(cc);
 const winter=south?m===6:m===0,summer=south?m===0:m===6;
 return winter?'winter':summer?'summer':null;
}
function climateHurts2772(pref,cl,season){
 if(!season||!cl||pref==='any')return null;
 if(season==='winter'&&(pref==='hot'&&['cold','mixed','mild'].includes(cl)||pref==='mild'&&cl==='cold'))return 'climate';
 if(season==='summer'&&(pref==='cold'&&['hot','mixed'].includes(cl)||pref==='mild'&&cl==='hot'))return 'climateHot';
 return null;
}
function adaptYears2772(){
 let y=climateAdapt2772.base;
 for(const id of traitIds2772(s))if(climateAdapt2772[id])y=climateAdapt2772[id];
 return y;
}
// Чужой сезон — −1 раз в сезон (в средний месяц зимы или лета), пока не привыкли (2,5 года; гибкий 1,5, упрямый и
// консервативный 4). Возвращает поправку настроения для фона traits2772.
function climateMonth2772(){
 if(!traitsOn2772()||s.age<16)return 0;
 const x=prefs2772(s),st=prefsState2772(),t=tick2772();
 const cl=typeof climateOf288==='function'?climateOf288(s.country,typeof residenceCity==='function'?residenceCity():null):climateCountry2772[s.country]; // 288: климат города (cityGeo)
 if(st.clim?.cc!==s.country){const arr=s.thoughts2771?.arrived;st.clim={cc:s.country,cl,t:s.country===(s.birthCountry||s.country)?-9999:arr?.c===s.country&&Number.isFinite(arr.t)?arr.t:t};}
 else if(st.clim.cl===undefined)st.clim.cl=cl; // 288: старое сохранение — привыкли к нынешнему
 else if(st.clim.cl!==cl)st.clim={cc:s.country,cl,t}; // 288: переезд в город с другим климатом (Москва → Сочи) — привыкать заново
 const hurt=climateHurts2772(x.climate,cl,season2772(s.country));
 if(!hurt||(t-st.clim.t)/12>=adaptYears2772())return 0;
 st.climHurt={k:hurt,t};
 return -1;
}
function tripClimate2772(t){
 const x=prefs2772(s);if(!x||!traitsOn2772())return 0;
 const m=s.clock?.month??0,south=climateSouth2772.has(s.country),winter=south?[5,6,7].includes(m):[11,0,1].includes(m);
 return x.climate==='hot'&&winter&&(typeof climateOf288==='function'?climateOf288(t.country,t.city):climateCountry2772[t.country])==='hot'?1:0; // 288: климат города поездки, если он в таблице
}

// ---------- Дети: дрейф, мысли, несовпадение в паре ----------
function prefsState2772(){
 const st=traits2772();
 st.prefs??={since0:tick2772(),kidsTalk:{},kidsAsk:{},kidsHalf:{},home:null,homeBad:null};
 const x=st.prefs;x.kidsTalk??={};x.kidsAsk??={};x.kidsHalf??={};
 return x;
}
function ownKids2772(){return (s.people||[]).filter(p=>['Сын','Дочь','Ребенок'].includes(p?.role)&&(typeof ownChild53!=='function'||ownChild53(p))).length;}
// О числе детей пара не спорит и желание не дрейфует с 45 лет у женщины и с 50 у мужчины (возраст, после которого
// «Стать родителем» своим путём почти не бывает; то же у героя и у человека).
function kidsAgeOver2772(p){const age=p===s?s.age:p.age,g=p===s?s.gender:p.gender;return (age??0)>=(g==='f'?45:50);}
// Общие с человеком дети героя (по родителям в записи ребёнка: bio27, birth49, имя 256).
function commonKids2772(P){
 if(!P)return 0;
 return (s.people||[]).filter(c=>['Сын','Дочь','Ребенок'].includes(c?.role)&&(typeof ownChild53!=='function'||ownChild53(c))
  &&[...(c.bio27?.parents||[]),...(c.birth49?.parents||[]),...(c.nameParents256||[])].includes(P.id)).length;
}
// Пара уже идёт к ребёнку: год подготовки (65), лечение и беременность (fertility, childPending), путь 275.19.
function kidsBusy2772(){
 try{
  if(typeof fertilityBusy==='function'&&fertilityBusy())return true;
  if(typeof parentState65==='function'&&['preparing','ready'].includes(s.parenthood65?.prep?.status))return true;
  if(s.flags?.childPending)return true;
  return (s.clock?.tasks||[]).some(q=>['parent27519','fertility'].includes(q.kind)&&!['completed','cancelled'].includes(q.state));
 }catch(e){return false;}
}
// Желание героя следует за его ответами: «Я не хочу детей» (threads.playerChildren 'no') — ноль; подготовка, лечение,
// путь 275.19 — не меньше одного. Только данные, без чисел — идёт и при «Только подписи».
function kidsSync2772(){
 const st=prefsState2772(),x=prefsOwn2772(s),t=tick2772(),ans=s.threads?.playerChildren;
 if(ans!==st.pc){st.pc=ans;if(ans==='no'&&x.kids!==0){x.kids=0;x.kidsSince=t;}}
 if(kidsBusy2772()&&!(x.kids>=1)){x.kids=1;x.kidsSince=t;}
}
// Несовпадение в паре: один хочет ещё детей (у героя — меньше своих детей, чем хочется; у партнёра — меньше общих),
// другой — нет. Не спорят: пока идут к ребёнку, после 45/50 лет, если оба довольны или оба хотят ещё.
function kidsMismatch2772(P){
 if(!P||!P.alive||kidsBusy2772()||kidsAgeOver2772(s)||kidsAgeOver2772(P))return null;
 const a=prefs2772(s).kids,b=prefs2772(P).kids;
 if(a==null||b==null||a===b)return null;
 const moreA=a>ownKids2772(),moreB=b>commonKids2772(P);
 if(moreA===moreB)return null;
 return {a,b,hard:(moreA?b:a)===0};
}
function kidsDrift2772(p,t){
 if(typeof wantsOn2771!=='function'||!wantsOn2771()||!traitsOn2772())return;
 const x=prefs2772(p),age=p===s?s.age:p.age,id=p===s?'hero':p.id;
 if(!p.prefs2772&&p!==s)return; // дрейф — у тех, чьё предпочтение уже хранится (новые люди, партнёр)
 if(age<18||kidsAgeOver2772(p))return;
 if((p===s||currentPartner()?.id===p.id)&&kidsBusy2772())return;
 if(t%12!==Math.floor(hp2772('kidsm|'+id)*12)%12)return;
 if(Number.isFinite(x.kidsSince)&&t-x.kidsSince<wantChange2771.gap)return;
 const fail=p===s&&(s.log||[]).slice(0,80).some(e=>e?.title==='Цикл ЭКО без результата');
 if(hp2772('kidsd|'+id+'|'+t)>=wantChange2771.chance*(fail?2:1))return;
 if(p!==s&&typeof wantBusy2771==='function'&&wantBusy2771(p))return;
 if(p!==s&&p.childConsent&&(s.clock.tasks||[]).some(q=>q.kind==='parent27519'&&!['completed','cancelled'].includes(q.state)))return;
 const born=p===s?ownKids2772():commonKids2772(p),before=x.kids;
 let k=x.kids;
 if(k==null){if(age>=30)k=kidsNumber2772((typeof familyMean274!=='undefined'&&familyMean274[ccOf2772(p)])||2,seedOf2772(p)+'|'+t);}
 else if(born&&born>=k)return; // родилось столько, сколько хотелось, — хватит
 else if(age>=35)k=hp2772('kidsdir|'+id+'|'+t)<.7?Math.max(0,k-1):Math.min(3,k+1);
 else k=hp2772('kidsdir|'+id+'|'+t)<.5?Math.max(0,k-1):Math.min(3,k+1);
 if(k===before)return;
 x.kids=k;x.kidsSince=t;
 if(p!==s)p.childrenWish=wishOf2772(k);
}
function prefsMonth2772(){
 const t=tick2772(),st=prefsState2772();
 prefsOwn2772(s);bentOwn2772(s);
 kidsSync2772();
 // Долг щедрому родственнику: умер — прощён (в месяце, не при отрисовке пункта).
 for(const l of s.traits2772?.loans||[])if(l.status==='open'&&!living(l.pid))l.status='forgiven';
 petNew2772();
 kidsDrift2772(s,t);
 for(const p of s.people||[])if(p?.alive&&p.age>=18&&p.prefs2772)kidsDrift2772(p,t);
 const P=currentPartner();
 if(P&&P.alive&&!s.dead)prefsOwn2772(P); // партнёр: предпочтение хранится — дальше меняется вместе с жизнью
 if(!traitsOn2772()||s.dead)return;
 const x=prefs2772(s);
 // Родилось столько, сколько хотелось, — настроение +3 один раз.
 if(x.kids>=1&&!x.kidsDone&&ownKids2772()>=x.kids){x.kidsDone=1;addMood2772(3);}
 // Хотелось и не вышло: возраст, «не знаю» уже нет — −3 один раз (и мысль-сожаление).
 const late=s.age>=(s.gender==='f'?45:52);
 if(late&&x.kids>=1&&ownKids2772()===0&&!x.kidsRegret){x.kidsRegret=t;addMood2772(-3);}
 // Несовпадение в паре: от 2 лет вместе — напряжение +2 (ноль против ≥1) или +1 раз в полгода, не больше +4 в год.
 const mis=P&&P.alive&&s.year-(P.partnerSince??s.year)>=2?kidsMismatch2772(P):null;
 if(mis){
  if(t%6===Math.floor(hp2772('kh|'+P.id)*6)%6){
   const d=mis.hard?2:1;
   st.kidsHalf[P.id]=(st.kidsHalf[P.id]||[]).filter(z=>t-z.t<12);
   const sum=st.kidsHalf[P.id].reduce((n,z)=>n+z.d,0);
   if(sum+d<=4){rel(P,{strain:d});st.kidsHalf[P.id].push({t,d});}
  }
 }
 // «Живу как хочу»: два из трёх совпали — +1 в квартал (фон traits2772 не трогает: событие жилья); партнёр со своим
 // вкусом — после переезда напряжение −2 (совпало) или +3 (вопреки).
 const now=homeNow2772(),hk=now?[s.country,s.housing?.city,now.area,now.kind,now.mode].join('|'):null;
 if(st.home?.k!==hk){
  const moved=st.home!=null&&hk!=null;
  st.home={k:hk,t};
  if(moved&&P&&P.cohabit&&['own','rent'].includes(now.mode)){
   const m=homeMatch2772(prefs2772(P).home,now);
   if(m&&m.k){if(m.n===m.k)rel(P,{strain:-2});else if(m.n===0)quarrel2772(P,{strain:3});}
  }
 }
 const m=homeMatch2772(x.home,now);
 if(m&&m.k>=2&&['own','rent'].includes(now.mode)){
  if(m.n>=2&&t%3===2)addMood2772(1);
  if(m.n===0)st.homeBad??=t;else st.homeBad=null;
 }else st.homeBad=null;
}
function prefsScene2772(){
 const P=currentPartner(),t=tick2772(),st=prefsState2772();
 if(!P||!P.alive||s.age<22||s.year-(P.partnerSince??s.year)<2)return;
 kidsSync2772();
 if(!kidsMismatch2772(P))return;
 if(t-(st.kidsTalk[P.id]??-99)<traitScene2772.kidsTalk.gap||t<(st.kidsAsk[P.id]?.wait??-1))return;
 if(!canScene2772('kidsTalk',P))return;
 st.kidsTalk[P.id]=t;
 pushScene2772('kidsTalk',P);
}
scenes2772.kidsTalk=function(q,p,T){
 if(currentPartner()?.id!==p.id)return null;
 const st=prefsState2772(),mis=kidsMismatch2772(p);
 if(!mis)return null;
 const {a,b}=mis,ask=st.kidsAsk[p.id]??={n:0},hard=mis.hard;
 const o={p,X:kidsWords2772[a],Y:kidsWords2772[b]},Ya={...o,Y:kidsAgree2772[b]};
 const stub=has2772(s,'trait-04'),flex=has2772(s,'trait-09');
 const opts=[
  {label:fill2772(T.opts[0],Ya),hint:'Ваше желание меняется · напряжение −'+(flex?6:4)+(stub?' · настроение −2':''),fn:()=>{
   prefsOwn2772(s).kids=b;prefsOwn2772(s).kidsSince=tick2772();rel(p,{strain:flex?-6:-4});if(stub)addMood2772(-2);ask.n=0;
   if(b===0&&s.threads)s.threads.playerChildren='no';
   setTimeout(()=>toast(fill2772(T.done,{p})),0);
  }},
  {label:T.opts[1],hint:'Вопрос вернётся через два года',fn:()=>{ask.wait=tick2772()+traitScene2772.kidsTalk.wait;}},
  {label:T.opts[2],hint:'Напряжение +6'+(hard&&ask.n>=2?' · '+p.name+' может решить уйти':''),fn:()=>{
   quarrel2772(p,{strain:6});ask.n++;
   // Решение 11: расставание может начать и партнёр — через прежний путь (инициатива 68, с её сроками).
   if(hard&&ask.n>=3&&h2772('kidsLeave|'+p.id+'|'+ask.n)<.5&&typeof offerInitiative68==='function')offerInitiative68(p,p.married?'divorce':'breakup');
  }}
 ];
 if(hard&&ask.n>=2)opts.push({label:T.opts[3],hint:'Откроется разговор о расставании',fn:()=>{setTimeout(()=>breakup(p.id),0);}});
 return {title:fill2772(T.title,o),text:fill2772(T.text,o),opts};
};

// ---------- Мысли предпочтений ----------
function prefCandidates2772(out){
 if(!traitsOn2772())return;
 const t=tick2772(),x=prefs2772(s),P=currentPartner(),st=prefsState2772();
 const add=(k,key,w,make)=>out.push({src:k+'2772',key:k+'2772:'+key,w,make});
 const why=id=>typeof why2771==='function'?why2771(id):'';
 if(s.age>=27&&s.age<=40&&P&&P.alive&&x.kids>=1&&ownKids2772()<x.kids&&s.year-(P.partnerSince??s.year)>=2&&!s.flags?.childPending&&!kidsBusy2772()&&!kidsAgeOver2772(s)
  &&!(s.clock.tasks||[]).some(q=>q.kind==='parent27519'&&!['completed','cancelled'].includes(q.state))&&prefs2772(P).kids!==0)
  add('kids',P.id,1,()=>({text:tthText2772('kids',t),pid:P.id}));
 if(x.kidsRegret!=null&&t-x.kidsRegret<=1)add('kidsRegret','',3,()=>({text:tthText2772('kidsRegret',t)}));
 if(s.age>=20&&st.homeBad!=null&&t-st.homeBad>=24&&!why('housing'))add('home','',1,()=>({text:tthText2772('home',t),hk:st.home?.k,op:s.housing?.mode==='own'?'buy':'rent'}));
 if(st.climHurt&&t-st.climHurt.t<=0&&!why('travel52'))add('climate',st.climHurt.k,2,()=>({text:tthText2772(st.climHurt.k,t)}));
}
function prefStill2772(k,cur){
 const st=prefsState2772();
 switch(k){
  case 'kids':return !!currentPartner()&&ownKids2772()<(prefs2772(s).kids||0);
  case 'home':return st.home?.k===cur.hk;
 }
 return true;
}
function prefActs2772(k,cur){
 const L=traitThoughtLabels2772;
 const go=(id,label)=>{const w=typeof why2771==='function'?why2771(id):'';return {label,hint:w||undefined,disabled:!!w,fn:()=>launch2771(id)};};
 switch(k){
  case 'kids':return [{label:L.parent,fn:()=>{if(typeof reproductionMenu65==='function')reproductionMenu65();}}];
  case 'home':return [{label:L.home,fn:()=>{housingSearch41(cur.op||'rent');}}];
  case 'climate':return [go('travel52',traitThoughtLabels2772.travel)];
 }
 return [];
}

// ---------- Ход месяца ----------
{
 const base=autonomousMonth;
 autonomousMonth=function(...args){
  const out=base.apply(this,args);
  try{if(s&&!s.dead)prefsMonth2772();}catch(e){window.__err2772=String(e&&e.stack||e);console.error(e);}
  return out;
 };
}
