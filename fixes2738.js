'use strict';
/* Сборка 273.8 «Питомцы: окна и правила семьи» (CHANGES-273.txt, раздел 273.8). Подключается после fixes27573.js,
   последним перед forks306.js; слова и числа — fixes2738-data.js. Тест — tools/verify2738_pets.js (BASE=1 — без файлов).
   • Окна питомцев — карточки 273: карточка питомца, «Животные дома», «завести» (приют, заводчик), передержка,
     «Ветеринар и разведение», предложение о вязке, помёт, «Питомцы на время курсов». Подписи вариантов и choose(i)
     прежние; у серых кнопок — причина (why), в том числе в старых окнах через why273 (fixes273.js).
   • Чей питомец — household183.owner: ваш ('player'), общий ('shared') или вашего несовершеннолетнего ребёнка, который
     живёт с вами (mine2738). Чужой (мамин, партнёра, подарок родителей до 18): ваших часов не берёт (petHours) и места
     из пяти не занимает (petSlots38); в приют его не отдать, не стерилизовать, на вязку не пустить — серые с причиной.
     Общий предел дома 275.46 (petCap46: 3 животных, 2 одного вида) — по-прежнему про весь дом.
   • «Питомец пропал» (incidents56) — только у того, кто живёт с вами дома и не в отъезде (lostOk2738).
   • Передать питомца близкому, взять у близкого, «Договориться, чтобы уход оплачивал владелец» и присмотр на время
     курсов — только с согласия: шанс по доверию, «не хочет животных» 277.2 и тому, сколько у него уже животных
     (consentP2738, h2752 — случайные числа игры не тратятся); отказ — запись, спросить снова — через полгода.
   • Вязка — по галочке: «Получать предложения о вязке» (в «Что поменять» карточки питомца и в «Ветеринаре»); новой
     самке она не включается сама, у прежних сохранений молча включённая выключается один раз (p.breed2738).
   • Подарок родителей (familyGift67) становится вашим в месяц, когда вам исполнилось 18 (owner → 'player'; живёт с
     вами — и keeper); уход платит прежний плательщик, пока живёте вместе (деньги и прогноз не меняются).
   • Разведённые родители героя-ребёнка: питомец родителя, который живёт отдельно, — не «дома» (petAtHome183 через
     homeWith303); подарок по просьбе живёт у того, с кем живёт ребёнок, и он же платит за уход.
   • Языковая программа (language-stays53): при заявке — окно «Питомцы на время курсов» (дома с близким, близкий,
     няня, зоогостиница); плата — при отъезде, вместе с программой; не хватает — поездка отменяется.
   • Беременность питомца — только от настоящего контакта: ваша самка и некастрированный самец того же вида дома,
     или вернулась после пропажи (метисы); роды своих помётов — здесь, под своим зерном.
   • Просьбы о питомце — по возрасту владелицы (30.11): кошка с 5, кролик с 6, собака с 7 — у героя (wishes67) и у
     ребёнка героя (childKinds55).
   Отрисовка ничего не пишет; случайные числа игры не тратятся; прогноз = факт (своих регулярных денег нет). */

const B2738={};
for(const k of ['petDetails','petMenu','petAcquireMenu38','sittingDetails38','petVet79','breedingOfferMenu80','litterMenu79',
 'petInsert38','petHours','petSlots38','petAtHome183','canBreed79','breedingOffersMonth80','petFamilyMonth79','incidentPool56',
 'createIncident56','returnPet56','petsPanel59','rehomePet39','assignPetHome183','transferPetToNPC58','askParent67','childKinds55',
 'autonomousMonth','applyLanguageStay53','languageStayMenu53','languageStayMonth53','activitiesView','movePetsMenu183'])
 B2738[k]=typeof window[k]==='function'?window[k]:null;

// ---------- 0. Помощники ----------
const T2738=pets2738T,N2738=pets2738N;
function tick2738(){return s?.clock?.ticks??0;}
function h2738(k){return typeof h2752==='function'?h2752('2738|'+k):.5;}
function fill2738(text,o={},gender){
 let t=String(text??'');
 for(const [k,v] of Object.entries(o))if(v!=null)t=t.split('{'+k+'}').join(String(v));
 return t.replace(/\{([^|{}]*)\|([^{}]*)\}/g,(m,a,b)=>gender==='f'?b:a);
}
function cap2738(t){t=String(t||'');return t.charAt(0).toUpperCase()+t.slice(1);}
function petG2738(p){return p?.sex38==='f'?'f':'m';}
// Своё зерно на время вызова (имя детёныша и т. п.): случайные числа игры не тратятся, повтор даёт то же.
function calm2738(key,fn){
 const keep=Math.random;let a=Math.floor(h2738('rng|'+key)*4294967296)>>>0;
 Math.random=function(){a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return((t^(t>>>14))>>>0)/4294967296;};
 try{return fn();}finally{Math.random=keep;}
}
function rg2738(X){try{return typeof roleGenitive268==='function'?roleGenitive268(X):'близкого';}catch(e){return 'близкого';}}
function kin2738(X){try{return typeof kinLabel2757==='function'?kinLabel2757(X):X.role;}catch(e){return X?.role||'';}}
function when2738(t){try{return typeof inMonth273==='function'?inMonth273(t):'через '+Math.max(1,t-tick2738())+' мес.';}catch(e){return '';}}
function since2738(t){try{return typeof sinceMonth273==='function'?sinceMonth273(t):'через '+Math.max(1,t-tick2738())+' мес.';}catch(e){return '';}}

// ---------- 1. Чей питомец ----------
function own2738(p){return p?.household183?.owner??'player';}
function ownerP2738(p){const o=own2738(p);return o&&o!=='player'&&o!=='shared'?living(o)||null:null;} // 273.8 по проверке: умерший — не хозяин
// Ваш: ваш, общий или вашего несовершеннолетнего ребёнка, который живёт с вами (как familyPetMine270).
function mine2738(p){
 if(!p||p.alive===false)return false;
 const o=own2738(p);
 if(o==='player'||o==='shared')return true;
 const X=living(o);
 // Хозяина нет в живых, а питомец живёт с вами — ваш (иначе им распоряжается estates58).
 if(!X)return p.household183?.keeper==='player';
 try{return X.age<18&&ownChild53(X)&&childLocal55(X);}catch(e){return false;}
}
function foreign2738(p){return !!p&&p.alive!==false&&!mine2738(p);}
function home2738(p){try{return typeof petAtHome183==='function'?!!petAtHome183(p):true;}catch(e){return false;}}
function away2738(p){return !!(p?.away57||p?.tripCare57?.status==='active'||p?.lang2738);}
// Почему вы не можете решить за питомца (приют, стерилизация, вязка, передача другому).
function decideWhy2738(p,act){
 if(!s||!p)return '';
 if(foreign2738(p)){
  const X=ownerP2738(p);
  if(X)return fill2738(T2738.why.foreign,{R:rg2738(X),N:X.name});
  return s.age<18?(act==='shelter'?T2738.why.shelterKid:T2738.why.kid):'';
 }
 if(s.age<18)return act==='shelter'?T2738.why.shelterKid:T2738.why.kid;
 if(p.lang2738)return fill2738(T2738.why.lang,{K:p.name});
 return '';
}

// ---------- 2. Согласие близкого ----------
function petsOf2738(X){
 let n=(s.pets||[]).filter(p=>p&&p.alive&&p.household183?.keeper===X.id).length;
 try{n+=estates58().pets.filter(a=>a.owner===X.id&&a.status==='owned'&&a.pet?.alive).length;}catch(e){}
 return n;
}
function consentP2738(X,p,what,months=0){
 const C=N2738.consent;
 let v=C.base+(X.inner?.trust??40)*C.trust;
 try{
  if(typeof traitsOn2772!=='function'||traitsOn2772()){
   const pr=typeof prefs2772==='function'?prefs2772(X)?.pets:null;
   if(pr==='none')v+=C.noPets;
   else if(pr==='all'||pr===p.kind)v+=C.loves;
  }
 }catch(e){}
 if(what!=='take')v+=C.each*petsOf2738(X);
 if(what==='pay')v+=C.pay;
 if(what==='take')v+=C.take;
 if(what==='sit')v+=C.sitMonth*months;
 return Math.max(C.min,Math.min(C.max,v));
}
function askKey2738(what,p,X){return what+'|'+p.id+'|'+X.id;}
// Отказ недавно: ждём (только чтение).
function askWait2738(what,p,X){const a=s.pets2738?.ask?.[askKey2738(what,p,X)];return a&&a.until>tick2738()?a:null;}
// Решение близкого: по зерну жизни и номеру попытки. Отказ записывает срок «спросить снова».
function ask2738(what,p,X,months=0){
 const st=st2738(),key=askKey2738(what,p,X),n=st.ask[key]?.n||0,pr=consentP2738(X,p,what,months);
 const ok=h2738('ask|'+key+'|'+n)<pr;
 if(!ok)st.ask[key]={n:n+1,until:tick2738()+N2738.consent.retry};
 return {ok,p:pr};
}
function chanceHint2738(X,p,what,months=0){
 const pr=consentP2738(X,p,what,months),w=typeof chanceWord273==='function'?chanceWord273(pr):'';
 return fill2738(T2738.chance,{w,p:Math.round(pr*100)});
}
function waitWhy2738(what,p,X){const a=askWait2738(what,p,X);return a?fill2738(T2738.why.give,{N:X.name,d:since2738(a.until)},X.gender):'';}
function refuse2738(kind,p,X){
 const [t,x]=T2738.refuse[kind];
 log(fill2738(t,{K:p.name,N:X.name},X.gender),fill2738(x,{K:p.name,N:X.name},X.gender),'Животные');
}
function st2738(){const st=s.pets2738??={ask:{}};st.ask??={};return st;}

// ---------- 3. Часы и места: чужой питомец не на вас ----------
if(B2738.petHours)petHours=function(...args){
 const base=B2738.petHours.apply(this,args);
 try{
  if(!s||!Array.isArray(s.pets))return base;
  let cut=0;
  for(const p of s.pets){
   if(!p||!p.alive||!petKinds[p.kind]||away2738(p)||mine2738(p)||!home2738(p))continue;
   const sh=typeof heroShare291==='function'?heroShare291(p):1; // 291 уже снял (1 − доля)
   if(sh>0)cut+=petKinds[p.kind].hours*sh;
  }
  return Math.max(0,base-cut);
 }catch(e){console.error(e);return base;}
};
if(B2738.petSlots38)petSlots38=function(...args){
 const base=B2738.petSlots38.apply(this,args);
 try{return Math.max(0,base-(s.pets||[]).filter(p=>p&&p.alive&&foreign2738(p)&&home2738(p)).length);}catch(e){return base;}
};

// ---------- 4. Разведённые родители: дома — только питомец родителя, с которым живёт ребёнок ----------
function liveWith2738(X){
 if(!X)return false;
 if(s.housing?.occupant===X.id)return true;
 try{if(typeof homeWith303==='function')return !!homeWith303(X);}catch(e){}
 try{if(typeof homeWith300==='function')return !!homeWith300(X);}catch(e){}
 return true;
}
if(B2738.petAtHome183)petAtHome183=function(p,...args){
 const r=B2738.petAtHome183.call(this,p,...args);
 try{
  if(!r||!s||!(s.age<18)||s.housing?.mode!=='parents')return r;
  const h=p.household183;if(!h||h.keeper==='player'||s.housing.occupant===h.keeper)return r;
  const K=living(h.keeper);
  if(K&&parents17().some(x=>x.id===K.id)&&!liveWith2738(K))return false;
 }catch(e){console.error(e);}
 return r;
};
// Родитель, с которым живёт ребёнок (для подарка по просьбе).
function homeParent2738(){
 const ps=(typeof parents17==='function'?parents17():[]).filter(x=>x&&x.alive&&x.age>=18&&childLocal55(x));
 return ps.find(x=>x.id===s.housing?.occupant)||ps.find(x=>liveWith2738(x))||null;
}
function giftHome2738(p){
 if(!p||!p.alive||!p.familyGift67||!(s.age<18))return false;
 const h=p.household183;if(!h||h.keeper==='player')return false;
 const K=living(h.keeper),H=homeParent2738();
 if(!K||!H||K.id===H.id||!parents17().some(x=>x.id===K.id)||liveWith2738(K))return false;
 h.keeper=H.id;h.payer=H.id;h.country=H.country;
 return true;
}
if(B2738.askParent67)askParent67=function(kind,...args){
 const before=new Set((s?.pets||[]).map(p=>p.id));
 const r=B2738.askParent67.call(this,kind,...args);
 try{for(const p of (s.pets||[]))if(!before.has(p.id)&&p.familyGift67)giftHome2738(p);}catch(e){console.error(e);}
 return r;
};

// ---------- 5. Возраст просьб о питомце (решение 30.11) ----------
try{for(const [k,a] of Object.entries(N2738.askAge))if(typeof wishes67==='object'&&wishes67[k])wishes67[k][1]=a;}catch(e){}
if(B2738.childKinds55)childKinds55=function(p,...rest){
 const k=B2738.childKinds55.call(this,p,...rest);
 try{
  if(Array.isArray(k)&&k.includes('pet')&&p){
   const kind=typeof petAskKind46==='function'?petAskKind46(p):'cat';
   if(p.age<(N2738.askAge[kind]??6))return k.filter(x=>x!=='pet');
  }
 }catch(e){console.error(e);}
 return k;
};

// ---------- 6. Вязка по галочке ----------
function breedOn2738(p){return !!(p?.breed2738&&p.breeding80?.enabled);}
function breedable2738(p){
 try{return s.age>=18&&!s.dead&&mine2738(p)&&!!p.breed38&&['cat','dog'].includes(p.kind)&&typeof canBreed79==='function'&&canBreed79(p);}catch(e){return false;}
}
function breedLabel2738(p){return breedOn2738(p)?'Приостановить предложения о вязке':'Получать предложения о вязке';}
function breedToggle2738(id,back){
 const p=(s.pets||[]).find(x=>x.id===id&&x.alive);if(!p||!breedable2738(p))return false;
 const on=breedOn2738(p);p.breed2738=1;p.breeding80={enabled:!on,next:tick2738()+1};
 save();if(typeof back==='function')back();return true;
}
if(B2738.canBreed79)canBreed79=function(p,...args){
 return !!B2738.canBreed79.call(this,p,...args)&&mine2738(p)&&!p.lang2738;
};
if(B2738.breedingOffersMonth80)breedingOffersMonth80=function(...args){
 try{
  const t=tick2738();
  for(const p of s.pets||[]){
   if(!p||p.breed2738)continue;
   p.breed2738=1;
   if(p.breeding80)p.breeding80.enabled=false; // прежняя «молча включённая» — выключается один раз
   else if(p.sex38==='f')p.breeding80={enabled:false,next:t};
  }
 }catch(e){console.error(e);}
 return B2738.breedingOffersMonth80.apply(this,args);
};

// ---------- 7. Беременность от настоящего контакта ----------
function fixFee2738(){return c().cost*.006;}
function litterFor2738(mother,father,kind,why){
 const id=id16('litter79'),t=tick2738();
 const breed=father&&mother.breed38&&mother.breed38===father.breed38?mother.breed38:null;
 const l={id,mother:mother.id,father:father?father.id:'stray2738',motherName:mother.name,externalMother:false,kind,
  pedigree81:father&&typeof litterPedigree81==='function'?litterPedigree81(mother,father):null,breed38:breed,
  due:t+N2738.litterDue,status:'expecting',young:[],accident2738:why};
 petFamily79().litters.push(l);
 return l;
}
function mateOk2738(p,sex){
 const lim=p.kind==='dog'?84:96;
 return !!p&&p.alive&&p.sex38===sex&&['cat','dog'].includes(p.kind)&&!p.fixed79&&p.months>=N2738.mate.minMonths&&p.months<lim&&
  home2738(p)&&!away2738(p)&&!(typeof activeLitter79==='function'&&activeLitter79(p.id));
}
function related2738(a,b){return !!(a.parents79?.includes(b.id)||b.parents79?.includes(a.id)||a.parents79?.some(id=>id!=='stray2738'&&b.parents79?.includes(id)));}
function mateMonth2738(){
 if(s.dead||typeof petFamily79!=='function')return;
 const t=tick2738();
 for(const m of (s.pets||[]).filter(p=>mine2738(p)&&mateOk2738(p,'f'))){
  const f=(s.pets||[]).find(x=>x!==m&&x.kind===m.kind&&mateOk2738(x,'m')&&!related2738(m,x));
  if(!f)continue;
  if(h2738('mate|'+m.id+'|'+t)>=(N2738.mate[m.kind]||0))continue;
  const l=litterFor2738(m,f,m.kind,'mate');
  const [title,text]=T2738.mate;
  log(fill2738(title,{K:m.name}),fill2738(text,{K:m.name,F:f.name,d:when2738(l.due),m:money(fixFee2738())}),'Животные');
  break; // один помёт в месяц
 }
}
// Роды своих помётов (незапланированных) — до месяца 79 и под своим зерном: прежние роды тратят случайные числа игры.
function birth2738(l){
 const t=tick2738();
 const mother=(s.pets||[]).find(p=>p.id===l.mother&&p.alive);
 if(!mother){l.status='closed';return;}
 l.status='born';l.ready=t+2;
 const n=1+Math.floor(h2738('young|'+l.id)*3);
 calm2738('young|'+l.id,()=>{
  for(let i=0;i<n;i++){
   const id=l.id+':'+i,sex38=h2738('sex|'+id)<.5?'f':'m',kind=l.kind;
   const name=typeof suggestPetName182==='function'?suggestPetName182(kind,sex38,s.country,l.young.map(q=>q.name)):pick(petKinds[kind].names);
   l.young.push({id,litterId182:l.id,kind,breed38:l.breed38,mother:l.mother,father:l.father,name,sex38,
    ...(typeof litterTraits184==='function'?litterTraits184(id,l.mother,l.father,kind,l.breed38):{art38:petArtFor38(kind,l.breed38,id)}),
    pedigree81:l.pedigree81||null,status:'available'});
  }
 });
 if(s.age<18){l.kids2738=true;l.born260=true;l.ready260=true;}
 const [title,text]=s.age<18?T2738.bornKids:T2738.born;
 log(title,fill2738(text,{K:mother.name}),'Животные');
}
if(B2738.petFamilyMonth79)petFamilyMonth79=function(...args){
 try{
  if(s&&!s.dead&&typeof petFamily79==='function'){
   const t=tick2738();
   for(const l of petFamily79().litters){
    if(!l.accident2738)continue;
    if(l.status==='expecting'&&t>=l.due)birth2738(l);
    // 273.8 по проверке: у героя до 18 малышей пристраивают родители (окон помёта нет, прежний месяц 79 до 18 не идёт).
    if(l.kids2738&&l.status==='born'&&t>=l.ready&&l.young.some(q=>q.status==='available')){
     for(const q of l.young)if(q.status==='available')q.status='rehomed';
     log(T2738.kidsDone[0],fill2738(T2738.kidsDone[1],{K:l.motherName}),'Животные');
    }
   }
  }
 }catch(e){console.error(e);}
 return B2738.petFamilyMonth79.apply(this,args);
};
// Вернулась после пропажи — могла забеременеть на улице (метисы, без родословной).
if(B2738.returnPet56)returnPet56=function(q,m,...args){
 const head=s?.log?.[0];
 const r=B2738.returnPet56.call(this,q,m,...args);
 try{
  const p=m?.pet;
  if(r&&m.status==='returned'&&p&&p.alive&&p.sex38==='f'&&['cat','dog'].includes(p.kind)&&!p.fixed79&&p.months>=8&&
     (mine2738(p)||s.age<18&&home2738(p))&&tick2738()-(m.started??tick2738())>=1&&!(typeof activeLitter79==='function'&&activeLitter79(p.id))&&
     h2738('stray|'+p.id+'|'+m.started)<(N2738.mate.stray[p.kind]||0)){
   const l=litterFor2738(p,null,p.kind,'stray');
   const o={K:p.name,d:when2738(l.due),m:money(fixFee2738())},kid=s.age<18;
   const e=s.log[0];
   if(e&&e!==head&&e.title==='Питомец вернулся')e.text+=fill2738(kid?T2738.strayTailKid:T2738.strayTail,o);
   else log(fill2738(T2738.stray[0],o),fill2738(kid?T2738.strayKid:T2738.stray[1],o),'Животные');
   save();
  }
 }catch(e){console.error(e);}
 return r;
};

// ---------- 8. «Питомец пропал» — только у того, кто живёт с вами дома ----------
function lostOk2738(p){return !!p&&p.alive&&['dog','cat','rabbit'].includes(p.kind)&&home2738(p)&&!away2738(p);}
if(B2738.incidentPool56)incidentPool56=function(...args){
 const pool=B2738.incidentPool56.apply(this,args);
 try{if(Array.isArray(pool)&&pool.includes('petEscape')&&!(s.pets||[]).some(lostOk2738))return pool.filter(k=>k!=='petEscape');}catch(e){console.error(e);}
 return pool;
};
// Пропадает первый живой питомец в списке: на время вызова первыми идут те, кто живёт с вами дома.
if(B2738.createIncident56)createIncident56=function(kind=null,target=null,...rest){
 if(!s||!Array.isArray(s.pets)||(kind!=null&&kind!=='petEscape'))return B2738.createIncident56.call(this,kind,target,...rest);
 if(kind==='petEscape'&&target){const p=s.pets.find(x=>x.id===target);if(p&&!lostOk2738(p))return null;}
 return lostOrder2738(()=>B2738.createIncident56.call(this,kind,target,...rest));
};
function lostOrder2738(fn){
 const arr=s.pets,order=new Map(arr.map((p,i)=>[p,i]));
 const ok=new Set(arr.filter(lostOk2738));
 arr.sort((a,b)=>(ok.has(b)?1:0)-(ok.has(a)?1:0)||order.get(a)-order.get(b));
 try{return fn();}
 finally{try{if(Array.isArray(s.pets))s.pets.sort((a,b)=>(order.get(a)??1e9)-(order.get(b)??1e9));if(arr!==s.pets)arr.sort((a,b)=>order.get(a)-order.get(b));}catch(e){}}
}

// 273.8 по проверке: черта 277.2 (авантюрный) зовёт прежнюю createIncident56 мимо обёрток — тот же порядок и там.
try{
 if(typeof traitsBase2772==='object'&&traitsBase2772&&typeof traitsBase2772.createIncident56==='function'){
  const inner=traitsBase2772.createIncident56;
  traitsBase2772.createIncident56=function(kind=null,target=null,...rest){
   if(!s||!Array.isArray(s.pets)||(kind!=null&&kind!=='petEscape'))return inner.call(this,kind,target,...rest);
   return lostOrder2738(()=>inner.call(this,kind,target,...rest));
  };
 }
}catch(e){console.error(e);}

// ---------- 9. Приют, передача, оплата — только с правом решать и с согласием ----------
if(B2738.rehomePet39)rehomePet39=function(id,...args){
 const p=(s?.pets||[]).find(x=>x.id===id&&x.alive);
 const w=p&&decideWhy2738(p,'shelter');
 if(w){toast(w);return false;}
 return B2738.rehomePet39.call(this,id,...args);
};
if(B2738.assignPetHome183)assignPetHome183=function(id,keeper,...args){
 const p=(s?.pets||[]).find(x=>x.id===id&&x.alive);
 if(!p||s.dead||s.age<18)return B2738.assignPetHome183.call(this,id,keeper,...args);
 if(keeper!=='player'){
  const w=decideWhy2738(p,'give');if(w){toast(w);return false;}
  const X=living(keeper);
  if(X){const wait=waitWhy2738('give',p,X);if(wait){toast(wait);return false;}
   if(!ask2738('give',p,X).ok){refuse2738('give',p,X);save();return false;}}
 }else{
  const X=ownerP2738(p);
  if(X&&X.alive&&!mine2738(p)){const wait=waitWhy2738('take',p,X);if(wait){toast(wait);return false;}
   if(!ask2738('take',p,X).ok){refuse2738('take',p,X);save();return false;}}
 }
 return B2738.assignPetHome183.call(this,id,keeper,...args);
};
// Передача близкому (estates58): прежний бросок заменён согласием по зерну (Math.random на один вызов — 0 или 1).
if(B2738.transferPetToNPC58)transferPetToNPC58=function(id,person,...args){
 const p=(s?.pets||[]).find(x=>x.id===id&&x.alive),X=living(person);
 if(!p||!X)return B2738.transferPetToNPC58.call(this,id,person,...args);
 const w=decideWhy2738(p,'give');if(w){toast(w);return false;}
 const wait=waitWhy2738('give',p,X);if(wait){toast(wait);return false;} /* 273.8 по проверке: в ожидании не спрашиваем — номер попытки не растёт */
 const key=askKey2738('give',p,X),st=st2738(),n=st.ask[key]?.n||0,rk='pet-transfer:'+id+':'+person;
 const ok=h2738('ask|'+key+'|'+n)<consentP2738(X,p,'give');
 let before=null;try{before=generations58().retry[rk]??null;}catch(e){}
 const keep=Math.random;Math.random=()=>ok?0:1;
 let r;try{r=B2738.transferPetToNPC58.call(this,id,person,...args);}finally{Math.random=keep;}
 // Отказ записан, только если прежний код и правда спросил (поставил новый срок повтора).
 try{const after=generations58().retry[rk];if(!r&&!ok&&after!==before&&after>tick2738())st.ask[key]={n:n+1,until:after};}catch(e){}
 return r;
};
function payAsk2738(id){
 const p=(s.pets||[]).find(x=>x.id===id&&x.alive);if(!p)return false;
 const h=petHousehold183(p),X=living(h.keeper);if(!X)return false;
 if(waitWhy2738('pay',p,X))return toast(waitWhy2738('pay',p,X));
 if(!ask2738('pay',p,X).ok){refuse2738('pay',p,X);save();petDetails(id);return false;}
 h.payer=h.keeper;
 log(fill2738(T2738.payOk[0],{N:X.name,K:p.name}),fill2738(T2738.payOk[1],{N:X.name,K:p.name},X.gender),'Животные');
 save();petDetails(id);return true;
}

// ---------- 10. Подарок родителей — ваш в 18 ----------
function giftMonth2738(){
 const st=st2738(),prev=st.age;st.age=s.age;
 if(!(prev!=null&&prev<18&&s.age>=18))return;
 for(const p of s.pets||[]){
  if(!p||!p.alive||!p.familyGift67||p.gift2738)continue;
  const h=petHousehold183(p);if(h.owner==='player')continue;
  // 273.8 по проверке: хранителя нет в живых, а питомец в вашем городе — живёт с вами; платить некому — платите вы.
  const deadKeeper=h.keeper!=='player'&&!living(h.keeper);
  const here=home2738(p)||deadKeeper&&h.country===s.country&&h.city===residenceCity();
  h.owner='player';if(here)h.keeper='player';
  if(h.keeper==='player'&&h.payer!=='player'&&!living(h.payer))h.payer='player';
  p.gift2738=tick2738();
  const P=h.payer!=='player'?living(h.payer):null,K=here?null:living(h.keeper);
  const o={K:p.name,N:K?K.name:P?.name||'',R:K?rg2738(K):''};
  const [title,text]=K?T2738.giftAway:T2738.gift;
  log(fill2738(title,o,petG2738(p)),fill2738(text,o,petG2738(p))+(!K&&P?fill2738(T2738.giftPay,{N:P.name}):''),'Животные');
 }
}
// Месяц: подарок в 18, дом подарка у разведённых родителей, незапланированный помёт.
if(B2738.autonomousMonth)autonomousMonth=function(...args){
 const r=B2738.autonomousMonth.apply(this,args);
 try{
  if(s&&!s.dead){
   giftMonth2738();
   if(s.age<18)for(const p of s.pets||[])giftHome2738(p);
   if(s.age>=18)mateMonth2738();
   langBackMonth2738();
  }
 }catch(e){console.error(e);}
 return r;
};

// ---------- 11. Языковая программа: кто присмотрит за питомцами ----------
let langPlan2738=null,langSkipMenu2738=0;
function langDays2738(months){return months*N2738.lang.days;}
function langFee2738(mode,months,n){
 const rate=N2738.lang[mode]||0;if(!rate||!n)return 0;
 const local=typeof cityExpenseFactor126==='function'?cityExpenseFactor126(s.country,residenceCity(),.16):1;
 return Math.round(c().cost*rate*langDays2738(months)*local*n);
}
function langHome2738(){
 const out=[];
 try{const P=typeof cohabPartner291==='function'?cohabPartner291():null;if(P)out.push(P);}catch(e){}
 try{if(s.housing?.mode==='parents'){const O=living(s.housing.occupant);if(O&&O.age>=18&&!out.includes(O))out.push(O);}}catch(e){}
 return out;
}
function langHelpers2738(){
 const home=new Set(langHome2738().map(x=>x.id));
 return (s.people||[]).filter(p=>p.alive&&p.age>=18&&!home.has(p.id)&&p.country===s.country&&(!p.city18||p.city18===residenceCity())&&
  (p.inner?.trust||0)>=45&&(p.inner?.strain||0)<60&&(typeof relative2757!=='function'||relative2757(p)||['Друг','Подруга'].includes(p.role)))
  .sort((a,b)=>(b.inner?.trust||0)-(a.inner?.trust||0)).slice(0,3);
}
function langPets2738(){return typeof livePets57==='function'?livePets57():(s.pets||[]).filter(p=>p.alive&&mine2738(p)&&home2738(p));}
function langWhere2738(plan){
 const X=plan?.helper&&s.people.find(p=>p.id===plan.helper);
 return fill2738(T2738.lang.where[plan?.mode]||'',{N:X?.name||''});
}
function langMenu2738(country,months){
 const pets=langPets2738(),L=T2738.lang,n=pets.length;
 const names=pets.map(p=>p.name).join(', ');
 const prog=typeof languageStayPrice53==='function'?languageStayPrice53(country,months)+c().cost*.002:0;
 const go=plan=>()=>{langPlan2738={...plan,country,months};try{applyLanguageStay53(country,months);}finally{langPlan2738=null;}languageStayMenu53();};
 const opts=[];
 for(const X of langHome2738())opts.push({label:fill2738(L.home,{N:X.name}),hint:fill2738(L.homeHint,{N:X.name}),fn:go({mode:'home',helper:X.id})});
 for(const X of langHelpers2738()){
  const wait=pets[0]?waitWhy2738('sit',pets[0],X):'';
  opts.push({label:fill2738(L.relative,{N:X.name}),disabled:!!wait,why:wait,hint:fill2738(L.relativeHint,{c:pets[0]?chanceHint2738(X,pets[0],'sit',months):''}),fn:()=>{
   if(!pets[0])return;
   if(!ask2738('sit',pets[0],X,months).ok){toast(fill2738(T2738.refuse.sit,{N:X.name}));save();return langMenu2738(country,months);}
   go({mode:'relative',helper:X.id})();
  }});
 }
 for(const mode of ['sitter','hotel']){
  const fee=langFee2738(mode,months,n),short=expenseAvailable231()<prog+fee;
  opts.push({label:fill2738(L[mode],{m:money(fee)}),hint:L[mode+'Hint'],disabled:short,why:short?fill2738(T2738.why.noMoney,{m:money(prog+fee-expenseAvailable231())}):'',fn:go({mode})});
 }
 opts.push({label:L.back,fn:()=>languageStayMenu53()});
 const card=typeof nextCard273!=='undefined';
 const where=countries[country]?.name||country;
 if(card)nextCard273={kind:'langpets2738',area:T2738.area,title:L.title,h2:'hide',build:()=>({
  rows:[{label:T2738.rows.course,value:where+' · '+months+' мес.'},{label:T2738.rows.pets,value:names}],
  need:[],more:[],sub:L.sub,text:false,
  main:[/^Оставить дома · присмотрит /,/^Попросить близкого · /,/^Няня для питомцев · /,/^Зоогостиница · /],
  mainSecondary:true,foot:[/^Назад к курсам$/]})};
 try{show(L.title,fill2738(L.text,{M:months+' мес.',P:names}),opts);}finally{if(card)nextCard273=null;}
}
if(B2738.applyLanguageStay53)applyLanguageStay53=function(country,months,...args){
 if(!s||s.dead||s.age<18||langPlan2738||!langPets2738().length)return B2738.applyLanguageStay53.call(this,country,months,...args);
 try{if(typeof languageStayWhy53==='function'&&languageStayWhy53(country,months).length)return B2738.applyLanguageStay53.call(this,country,months,...args);}catch(e){}
 langSkipMenu2738=1;queueMicrotask(()=>{langSkipMenu2738=0;}); // следом прежний код зовёт languageStayMenu53 — окно питомцев остаётся
 langMenu2738(country,months);
 return false;
};
// Обёртка заявки с планом: после прежней заявки — план на новую поездку.
if(B2738.applyLanguageStay53){
 const applyPlan=applyLanguageStay53;
 applyLanguageStay53=function(country,months,...args){
  const plan=langPlan2738,before=new Set((s?.languageStays53?.trips||[]).map(t=>t.id));
  const r=applyPlan.call(this,country,months,...args);
  try{
   if(r&&plan){const t=languageStays53().trips.find(t=>!before.has(t.id));if(t){const ids=langPets2738().map(p=>p.id);t.pets2738={mode:plan.mode,helper:plan.helper||null,ids,fee:langFee2738(plan.mode,months,ids.length)};save();}}
  }catch(e){console.error(e);}
  return r;
 };
}
if(B2738.languageStayMenu53)languageStayMenu53=function(...args){
 if(langSkipMenu2738>0){langSkipMenu2738=0;return;}
 return B2738.languageStayMenu53.apply(this,args);
};
// Отъезд: питомцы без плана (появились после заявки) — с тем, кто дома, иначе в зоогостиницу.
// Цена ухода закреплена при заявке (как t.fee); питомцы, появившиеся после заявки, — по нынешней цене.
function langPlanNow2738(t){
 const pets=langPets2738();let plan=t.pets2738?{...t.pets2738}:null;
 const homeIds=langHome2738().map(x=>x.id);
 if(!plan)plan={mode:homeIds.length?'home':'hotel',helper:homeIds[0]||null};
 let fell=null;
 if(['home','relative'].includes(plan.mode)){
  const X=living(plan.helper);
  const okHome=plan.mode==='home'&&X&&homeIds.includes(X.id);
  const okRel=plan.mode==='relative'&&X&&X.country===s.country&&(!X.city18||X.city18===residenceCity());
  if(!okHome&&!okRel){fell={X:X||(s.people||[]).find(x=>x.id===plan.helper)||null,why:!X?'dead':plan.mode==='home'?'home':'far'};plan={mode:'hotel',helper:null};}
 }
 const known=new Set(Array.isArray(t.pets2738?.ids)?t.pets2738.ids:[]),extra=pets.filter(p=>!known.has(p.id)).length;
 const fixed=!fell&&t.pets2738&&Number.isFinite(t.pets2738.fee)&&t.pets2738.mode===plan.mode;
 const fee=fixed?t.pets2738.fee+langFee2738(plan.mode,t.months,extra):langFee2738(plan.mode,t.months,pets.length);
 return {plan,pets,fee,fell};
}
// Отъезд, как его проверяет прежний месяц: работа, учёба, другая поездка, дела с часами, деньги на программу.
function langBlocked2738(t){
 try{return !!(s.job||path16().study||s.studyTrack||(typeof travelActive52==='function'&&travelActive52())||
  (s.clock.tasks||[]).some(q=>q.hours>0&&!['completed','cancelled','paused'].includes(q.state))||expenseAvailable231()<t.fee);}catch(e){return true;}
}
function departs2738(t){
 const z=languageStays53();
 if(!t||z.last>=tick2738()||!(t.status==='ready'||t.status==='visa'&&t.roll<.88)||tick2738()<t.review||t.home!==s.country||t.homeCity!==residenceCity())return false;
 try{if(typeof playerAt2753==='function'&&playerAt2753(tick2738()+1).block)return false;}catch(e){}
 return true;
}
if(B2738.languageStayMonth53)languageStayMonth53=function(...args){
 let t=null,now=null;
 try{
  t=s&&!s.dead?languageStayActive53():null;
  if(t&&departs2738(t)&&langPets2738().length&&!langBlocked2738(t)){
   now=langPlanNow2738(t);
   // Уход оплачивается до отъезда: не хватило или списать не удалось — поездка отменяется, программа не списана.
   const short=now.fee>0&&expenseAvailable231()<t.fee+now.fee;
   if(short||now.fee>0&&!payExpense23(now.fee,'Уход за питомцами на время курсов',t.id+':pets2738')){
    languageStays53().last=tick2738();t.status='cancelled';t.ended=tick2738();
    log(T2738.lang.noMoney[0],T2738.lang.noMoney[1],'Учёба');
    return;
   }
  }
 }catch(e){console.error(e);now=null;}
 const r=B2738.languageStayMonth53.apply(this,args);
 try{
  if(now&&t&&t.status==='away'&&t.departed===tick2738()){
   const L=T2738.lang,paid=now.fee>0?fill2738(L.paid,{m:money(now.fee)}):'';
   for(const p of now.pets)p.lang2738={trip:t.id,mode:now.plan.mode,helper:now.plan.helper||null,until:t.ends};
   t.pets2738={...now.plan,ids:now.pets.map(p=>p.id),fee:now.fee,paid:now.fee};
   const F=now.fell,fell=F?fill2738(L.fallback[F.why]||L.fallback.dead,{N:F.X?.name||''},F.X?.gender):'';
   log(L.rec[0],fill2738(L.rec[1],{P:now.pets.map(p=>p.name).join(', '),W:langWhere2738(now.plan),T:paid+fell}),'Животные');
  }
 }catch(e){console.error(e);}
 return r;
};
function langBackMonth2738(){
 for(const p of s.pets||[]){
  if(!p?.lang2738)continue;
  const t=(s.languageStays53?.trips||[]).find(x=>x.id===p.lang2738.trip);
  if(!t||t.status!=='away')delete p.lang2738;
 }
}

// ---------- 12. Окна — карточки 273 ----------
function cardOn2738(){return typeof card273!=='undefined'&&card273&&/2738$/.test(card273.kind||'');}
// Вставка в окно: на карточке картинка и поля остаются на месте, справка о породе и анкета питомца — в «Подробнее».
if(B2738.petInsert38)petInsert38=function(html,...args){
 const d=document.getElementById('modal');
 if(!cardOn2738()||!d)return B2738.petInsert38.call(this,html,...args);
 const before=new Set(d.children);
 const r=B2738.petInsert38.call(this,html,...args);
 try{
  const added=[...d.children].filter(e=>!before.has(e));
  if(!added.length)return r;
  const infos=d.querySelector('.infos273'),box=document.createElement('div');
  box.className='card2738';box.dataset.card273='pet2738';
  for(const e of added){
   if(infos&&e.matches('.pet-profile201,.breed-facts189')){const sec=document.createElement('section');sec.className='info273 info2738';sec.append(e);infos.append(sec);continue;}
   if(infos&&e.matches('.pet-offer189')){for(const f of [...e.querySelectorAll(':scope > p')]){const sec=document.createElement('section');sec.className='info273 info2738';sec.append(f);infos.append(sec);}}
   box.append(e);
  }
  if(box.children.length){const at=d.querySelector('.main273')||d.querySelector('.options');if(at)at.before(box);else d.append(box);}
 }catch(e){console.error(e);}
 return r;
};
function careMoney2738(p){
 const h=p.household183||{};
 try{return petMonthly98(p.kind,h.country||s.country,h.city)*fxRate86(h.country||s.country);}catch(e){return 0;}
}
function whoName2738(id){if(id==='player')return 'вы';const X=living(id);return X?X.name:'';}
function whose2738(p){
 const o=own2738(p),W=T2738.whose,f=petG2738(p)==='f';
 if(o==='player')return f?W.playerF:W.player;
 if(o==='shared'){const X=(s.people||[]).find(x=>x.id===p.household183?.with291);return fill2738(f?W.sharedF:W.shared,{N:X?.name||'партнёр'});}
 const X=ownerP2738(p);return X?fill2738(W.person,{R:cap2738(kin2738(X)),N:X.name}):mine2738(p)?(f?W.playerF:W.player):'';
}
function where2738(p){
 const W=T2738.where,h=p.household183||{};
 if(p.lang2738)return fill2738(W.lang,{W:langWhere2738(p.lang2738)});
 if(p.tripCare57?.status==='active')return W.trip;
 if(home2738(p))return W.home;
 const K=living(h.keeper); // 273.8 по проверке: умершего не показываем
 return K?fill2738(W.at,{R:rg2738(K),N:K.name,C:h.city||''}):'';
}
function heroHours2738(p){
 if(!home2738(p)||away2738(p)||!mine2738(p))return 0;
 const sh=typeof heroShare291==='function'?heroShare291(p):1;
 return (petKinds[p.kind]?.hours||0)*sh;
}
function petCard2738(p){
 return {kind:'pet2738',area:T2738.area,build:()=>{
  const R=T2738.rows,h=p.household183||{},c={rows:[],need:[],more:[],text:false,moreHint:T2738.card.petMore,
   main:p.kind==='dog'?[/^Прогулка по району$/,/^Поиграть вместе$/]:[/^Поиграть вместе$/,/^Спокойный вечер рядом$/],
   settings:[/^Получать предложения о вязке$/,/^Приостановить предложения о вязке$/,/^Взять оплату ухода на себя$/,/^Договориться, чтобы уход оплачивал владелец$/],
   foot:[/^Все животные$/]};
  c.rows.push({label:R.whose,value:whose2738(p)});
  c.rows.push({label:R.where,value:where2738(p)});
  const m=money(careMoney2738(p)),payer=h.payer||'player';
  c.rows.push({label:R.care,value:payer==='player'?fill2738(T2738.careYou,{m}):whoName2738(payer)?fill2738(T2738.careWho,{m,N:whoName2738(payer)}):fill2738(T2738.care,{m})});
  if(home2738(p)&&!away2738(p)){
   const hh=heroHours2738(p);let k=null;try{k=typeof careChild291==='function'?careChild291(p):null;}catch(e){}
   const who=k||(!mine2738(p)?living(h.keeper)||ownerP2738(p):null);
   c.rows.push({label:R.hours,value:hh>0?fill2738(T2738.hoursYou,{h:typeof num273==='function'?num273(hh):Math.round(hh)}):who?fill2738(T2738.hoursNoneWho,{N:who.name}):T2738.hoursNone});
  }
  if(mine2738(p)&&['cat','dog'].includes(p.kind)&&s.age>=18){
   if(p.breed38&&!p.fixed79)c.rows.push({label:R.breed,value:breedOn2738(p)?T2738.breedOn:T2738.breedOff,note:breedable2738(p)?T2738.breedSub:''});
   const l=typeof activeLitter79==='function'?activeLitter79(p.id):null;
   if(l&&!l.externalMother)c.rows.push({label:R.litter,value:l.status==='expecting'?fill2738(T2738.litterWait,{d:when2738(l.due)}):T2738.litterBorn});
   if(p.fixed79||l?.accident2738)c.rows.push({label:R.fixed,value:p.fixed79?T2738.fixedYes:fill2738(T2738.fixedNo,{m:money(fixFee2738())})});
  }
  if(foreign2738(p)){const X=ownerP2738(p);if(X)c.status={text:fill2738(T2738.status.foreign,{R:rg2738(X),N:X.name}),tone:'wait'};else if(s.age<18)c.status={text:T2738.status.kid,tone:'wait'};}
  else if((!home2738(p)||away2738(p))&&where2738(p))c.status={text:fill2738(T2738.status.away,{W:where2738(p).replace(/^./,x=>x.toLowerCase())}),tone:'wait'};
  return c;
 }};
}
// Варианты карточки питомца: право решать, согласие, вязка.
function petOpts2738(p,opts){
 if(!Array.isArray(opts))return opts;
 const h=p.household183||{},care=new Set(typeof petCare38==='object'?Object.values(petCare38).map(v=>v.label):[]);
 const out=opts.map(o=>{
  if(!o||typeof o.label!=='string')return o;
  const l=o.label;
  if(l==='Организовать передачу в приют'){const w=decideWhy2738(p,'shelter');return w?{...o,disabled:true,why:w,hint:w}:o;}
  if(l==='Обсудить передачу близкому'){const w=decideWhy2738(p,'give');return w?{...o,disabled:true,why:w,hint:w}:o;}
  if(care.has(l)&&o.disabled){
   const w=p.lastCare===tick2738()?T2738.why.cared:(s.clock.tasks||[]).some(t=>t.kind==='petCare38'&&t.petId===p.id)?T2738.why.planned:fill2738(T2738.why.time,{h:petCare38[[...Object.keys(petCare38)].find(k=>petCare38[k].label===l)]?.hours||1});
   return {...o,why:w};
  }
  if(l==='Профилактический осмотр'&&o.disabled)return {...o,why:T2738.why.checked};
  let m=/^Передать питомца · (.+)$/.exec(l);
  if(m){
   const w=decideWhy2738(p,'give');if(w)return {...o,disabled:true,why:w,hint:w};
   const X=(typeof petHouseholdCandidates183==='function'?petHouseholdCandidates183(p):[]).find(x=>x.name===m[1]);
   if(X){const wait=waitWhy2738('give',p,X);return wait?{...o,disabled:true,why:wait,hint:wait}:{...o,hint:chanceHint2738(X,p,'give')};}
   return o;
  }
  if(l==='Забрать к себе'){const X=ownerP2738(p);if(X&&!mine2738(p)){const wait=waitWhy2738('take',p,X);return wait?{...o,disabled:true,why:wait,hint:wait}:{...o,hint:chanceHint2738(X,p,'take')};}return o;}
  if(l==='Договориться, чтобы уход оплачивал владелец'){
   const X=living(h.keeper);if(!X)return o;
   const wait=waitWhy2738('pay',p,X);
   return wait?{...o,disabled:true,why:wait,hint:wait}:{...o,hint:chanceHint2738(X,p,'pay'),fn:()=>payAsk2738(p.id)};
  }
  if(/^(Получать|Приостановить) предложения о вязке$/.test(l))return breedable2738(p)?{...o,label:breedLabel2738(p),fn:()=>breedToggle2738(p.id,()=>petDetails(p.id))}:{...o,hidden:true};
  return o;
 });
 if(breedable2738(p)&&!out.some(o=>o&&/^(Получать|Приостановить) предложения о вязке$/.test(o.label||''))){
  // 273.8 по проверке: в конец, после «Все животные» — индексы прежних вариантов не сдвигаются (в «Что поменять» — по подписи).
  out.push({label:breedLabel2738(p),hint:'От хозяев питомцев той же породы',fn:()=>breedToggle2738(p.id,()=>petDetails(p.id))});
 }
 return out;
}
// Одна подмена show на один вызов: варианты и карточка.
function withShow2738(edit,card,fn){
 const old=show;let done=false;
 show=function(title,text,opts,...rest){
  if(!done){done=true;
   try{if(edit)opts=edit(opts);}catch(e){console.error(e);}
   if(card&&typeof nextCard273!=='undefined')nextCard273=card;
  }
  return old.call(this,title,text,opts,...rest);
 };
 try{return fn();}finally{show=old;}
}
if(B2738.petDetails)petDetails=function(id,...args){
 const p=(s?.pets||[]).find(x=>x.id===id&&x.alive);
 if(!p||s.dead)return B2738.petDetails.call(this,id,...args);
 return withShow2738(o=>petOpts2738(p,o),petCard2738(p),()=>B2738.petDetails.call(this,id,...args));
};
// «Животные дома».
if(B2738.petMenu)petMenu=function(...args){
 if(!s||s.dead)return B2738.petMenu.apply(this,args);
 const card={kind:'pets2738',area:T2738.area,build:()=>{
  const R=T2738.rows,hh=typeof petHours==='function'?petHours():0;
  return {rows:[{label:R.places,value:petSlots38()+' из 5'},{label:R.hoursAll,value:fill2738(T2738.hoursYou,{h:typeof num273==='function'?num273(hh):Math.round(hh)})}],
   need:[],more:[],text:false,moreHint:T2738.card.menuMore,mainSecondary:true,
   main:[/^Предложение о вязке · /,/^Помёт · /,/ · (разыскивается|найден, ждёт возвращения)$/,/^Животное из вашего района$/,/^Взять из приюта$/]};
 }};
 return withShow2738(null,card,()=>B2738.petMenu.apply(this,args));
};
// «Завести»: приют, заводчик, пристройство.
function getWhy2738(o,kind,cost){
 if(!o?.disabled)return o;
 let w='';
 if(s.age<18||s.dead)w=petReason38(kind,cost);
 else if(petSlots38()>=5)w=T2738.why.full;
 else if(capacity()-totalHours()<petKinds[kind].hours)w=fill2738(T2738.why.time,{h:petKinds[kind].hours});
 else if(expenseAvailable231()<cost)w=fill2738(T2738.why.noMoney,{m:money(cost-expenseAvailable231())});
 return w?{...o,why:w}:o;
}
if(B2738.petAcquireMenu38)petAcquireMenu38=function(q,...args){
 if(!q||q.status!=='available'||!s||s.dead)return B2738.petAcquireMenu38.call(this,q,...args);
 const card={kind:'petget2738',area:T2738.area,build:()=>{
  const R=T2738.rows,cost=c().cost*(typeof petSetupFraction98==='function'?petSetupFraction98(q):petKinds[q.kind].adopt);
  const sh=typeof shareFor291==='function'?shareFor291(q.kind):1,hh=(petKinds[q.kind]?.hours||0)*sh;
  return {rows:[
    {label:R.setup,value:q.source38==='rehoming'?'бесплатно':money(cost)},
    {label:R.care,value:fill2738(T2738.care,{m:money(typeof petMonthly98==='function'?petMonthly98(q.kind):0)})},
    {label:R.hours,value:hh>0?fill2738(T2738.hoursYou,{h:typeof num273==='function'?num273(hh):Math.round(hh)}):T2738.hoursNone},
    {label:R.places,value:petSlots38()+' из 5'}],
   need:[],more:[],text:false,moreHint:T2738.card.getMore,
   main:[/^Подготовить переезд домой$/,/^Завести всё равно$/],foot:[/^К списку животных$/]};
 }};
 const cost=c().cost*(typeof petSetupFraction98==='function'?petSetupFraction98(q):petKinds[q.kind].adopt);
 return withShow2738(o=>o.map(x=>x?.label==='Подготовить переезд домой'?getWhy2738(x,q.kind,cost):x),card,()=>B2738.petAcquireMenu38.call(this,q,...args));
};
// Передержка.
if(B2738.sittingDetails38)sittingDetails38=function(id,...args){
 const q=typeof petState38==='function'?petState38().sitting.find(x=>x.id===id):null;
 if(!q||!s||s.dead)return B2738.sittingDetails38.call(this,id,...args);
 const R=T2738.rows,owner=living(q.owner);
 const card={kind:'sit2738',area:T2738.area,build:()=>({
  rows:[{label:R.owner,value:owner?owner.name:''},{label:R.sit,value:q.duration+' мес.'},
   {label:R.sitFee,value:fill2738(T2738.care,{m:money(q.fee)})},{label:R.hours,value:fill2738(T2738.hoursYou,{h:petKinds[q.pet.kind]?.hours||0})}],
  need:[],more:[],text:false,main:[/^Согласиться$/,/^Отказаться$/,/^Попросить организовать досрочный возврат$/],side:[/^Отказаться$/],
  status:q.status==='offered'?null:{text:q.status==='active'?'Живёт у вас временно.':'Передержка завершена.',tone:'wait'}})};
 const edit=opts=>opts.map(o=>{
  if(o?.label!=='Согласиться'||!o.disabled)return o;
  const w=q.expires<tick2738()?T2738.why.expired:petReason38(q.pet.kind);
  return w?{...o,why:w}:o;
 });
 return withShow2738(edit,card,()=>B2738.sittingDetails38.call(this,id,...args));
};
// «Ветеринар и разведение».
if(B2738.petVet79)petVet79=function(id,...args){
 const p=(s?.pets||[]).find(x=>x.id===id&&x.alive);
 if(!p||!s||s.dead)return B2738.petVet79.call(this,id,...args);
 const fee=fixFee2738(),R=T2738.rows;
 const edit=opts=>{
  const out=opts.map(o=>{
   if(!o||typeof o.label!=='string')return o;
   if(/^(Кастрация|Стерилизация) · /.test(o.label)){
    const w=decideWhy2738(p,'fix');if(w)return {...o,disabled:true,why:w,hint:w};
    if(!o.disabled)return o;
    const l=typeof activeLitter79==='function'?activeLitter79(id):null;
    const why=p.fixed79?T2738.why.fixedDone:l?.status==='expecting'&&!l.externalMother?T2738.why.expecting:p.months<6?T2738.why.young:fill2738(T2738.why.noMoney,{m:money(fee-expenseAvailable231())});
    return {...o,why};
   }
   if(/^(Получать|Приостановить) предложения о вязке$/.test(o.label))return breedable2738(p)?{...o,label:breedLabel2738(p),fn:()=>breedToggle2738(id,()=>petVet79(id))}:{...o,hidden:true};
   if(/^Запланировать помёт · /.test(o.label)&&o.disabled)return {...o,why:fill2738(T2738.why.noMoney,{m:money(c().cost*.012-expenseAvailable231())})};
   return o;
  });
  return out;
 };
 const card={kind:'vet2738',area:T2738.area,build:()=>{
  const rows=[];
  if(['cat','dog'].includes(p.kind))rows.push({label:R.fixed,value:p.fixed79?T2738.fixedYes:fill2738(T2738.fixedNo,{m:money(fee)})});
  if(p.breed38&&!p.fixed79&&mine2738(p))rows.push({label:R.breed,value:breedOn2738(p)?T2738.breedOn:T2738.breedOff});
  const l=typeof activeLitter79==='function'?activeLitter79(id):null;
  if(l&&!l.externalMother&&l.status==='expecting')rows.push({label:R.litter,value:fill2738(T2738.litterWait,{d:when2738(l.due)})});
  return {rows,need:[],more:[],text:false,moreHint:T2738.card.vetMore,main:[/^(Кастрация|Стерилизация) · /,/^Запланировать помёт · /],
   settings:[/^Получать предложения о вязке$/,/^Приостановить предложения о вязке$/],foot:[/^Назад к питомцу$/],
   status:foreign2738(p)?{text:decideWhy2738(p,'fix')+'.',tone:'wait'}:null};
 }};
 return withShow2738(edit,card,()=>B2738.petVet79.call(this,id,...args));
};
// Предложение о вязке.
if(B2738.breedingOfferMenu80)breedingOfferMenu80=function(id,...args){
 const p=(s?.pets||[]).find(x=>x.id===id&&x.alive),q=p?.breeding80?.offer;
 if(!p||!q||!s||s.dead)return B2738.breedingOfferMenu80.call(this,id,...args);
 const fee=c().cost*.012,R=T2738.rows;
 const card={kind:'breed2738',area:T2738.area,build:()=>({
  rows:[{label:R.candidate,value:q.name+' · '+petLabel38(q)},{label:R.cost,value:money(fee)},
   {label:R.litter,value:p.sex38==='m'?'останется у хозяина самки, одного малыша можно взять':'останется у вас'}],
  need:[],more:[],text:false,main:[/^Согласиться$/,/^Отклонить$/],side:[/^Отклонить$/]})};
 const edit=opts=>opts.map(o=>o?.label==='Согласиться'&&o.disabled?{...o,why:fill2738(T2738.why.noMoney,{m:money(fee-expenseAvailable231())})}:o);
 return withShow2738(edit,card,()=>B2738.breedingOfferMenu80.call(this,id,...args));
};
// Помёт.
if(B2738.litterMenu79)litterMenu79=function(litter,...args){
 if(!litter||!s||s.dead)return B2738.litterMenu79.call(this,litter,...args);
 const R=T2738.rows,ready=tick2738()>=(litter.ready??Infinity);
 const card={kind:'litter2738',area:T2738.area,build:()=>{
  const left=litter.young.filter(q=>q.status==='available').length;
  return {rows:[{label:R.young,value:litter.status==='expecting'?fill2738(T2738.litterWait,{d:when2738(litter.due)}):left+' ищут дом'+(ready?'':' · подрастут '+when2738(litter.ready))}],
   need:[],more:[],text:false,moreHint:T2738.card.litterMore,mainSecondary:true,
   main:[/^Оставить дома · /],foot:[/^Назад к животным$/],
   status:litter.status==='expecting'?{text:fill2738(T2738.litterWait,{d:when2738(litter.due)}).replace(/^./,x=>x.toUpperCase())+'.',tone:'wait'}:null};
 }};
 const edit=opts=>opts.map(o=>{
  if(!o?.disabled||typeof o.label!=='string')return o;
  if(/^(Оставить дома|Пристроить|Передать по объявлению) · /.test(o.label)){
   const q=litter.young.find(x=>o.label.endsWith(' · '+x.name)||o.label.includes(' · '+x.name+' · '));
   const w=!ready?fill2738(T2738.why.ready,{d:when2738(litter.ready)}):q?petReason38(q.kind):'';
   return w?{...o,why:w}:o;
  }
  return o;
 });
 return withShow2738(edit,card,()=>B2738.litterMenu79.call(this,litter,...args));
};
// Старые окна без карточки: причины серых кнопок (why273, fixes273.js).
if(typeof addWhy273==='function'){
 addWhy273(t=>/ · кому заботиться дальше$/.test(String(t)),(label,o,title)=>{
  if(label!=='Принять в свою семью')return '';
  if(s.age<18)return T2738.why.estateKid;
  try{
   const name=String(title).replace(/ · кому заботиться дальше$/,'');
   const q=estates58().petOffers.find(x=>petOfferRecord58(x)?.pet?.name===name)||null;
   if(q&&q.status!=='offered')return T2738.why.answered;
   const kind=q&&petOfferRecord58(q)?.pet?.kind;
   if(kind){const fee=q.country===s.country?(q.city===residenceCity()?0:c().cost*.003):c().cost*.012;return petReason38(kind,fee);}
  }catch(e){}
  return '';
 });
}

// ---------- 13. Тексты: «Животные дома · N» — только кто дома; переезд без «игровых правил» ----------
function homePanel2738(html,re,label){
 if(typeof html!=='string'||!re.test(html))return html;
 const out=new Set((s.pets||[]).filter(p=>p.alive&&(!home2738(p)||away2738(p))).map(p=>p.id));
 if(!out.size)return html;
 html=html.replace(/<button( class="dashboard-pet58")? onclick="petDetails\('([^']*)'\)">[\s\S]*?<\/button>/g,(m,c,id)=>out.has(id)?'':m);
 const n=(s.pets||[]).filter(p=>p.alive&&!out.has(p.id)).length;
 return html.replace(re,n?fill2738(label,{n}):T2738.dashboardNone);
}
if(B2738.activitiesView)activitiesView=function(...args){
 const html=B2738.activitiesView.apply(this,args);
 try{return homePanel2738(html,/Животные дома · \d+/,T2738.dashboard);}catch(e){console.error(e);return html;}
};
if(B2738.petsPanel59)petsPanel59=function(...args){
 const html=B2738.petsPanel59.apply(this,args);
 try{return homePanel2738(html,/Животные · \d+/,T2738.panel);}catch(e){console.error(e);return html;}
};
if(B2738.movePetsMenu183)movePetsMenu183=function(...args){
 const old=show;
 show=function(title,text,...rest){return old.call(this,title,String(text??'').replace('В смету входят переноска, осмотр и документы по упрощённым игровым правилам.',T2738.moveText),...rest);};
 try{return B2738.movePetsMenu183.apply(this,args);}finally{show=old;}
};

try{
 const css=document.createElement('style');
 css.textContent='#modal .card2738 .pet-art38.large38{height:150px;max-block-size:150px;margin:8px auto;display:block}'+
  '@media (max-width:640px){#modal .card2738 .pet-art38.large38{height:110px;max-block-size:110px;margin:4px auto}}'+
  '#modal .card2738 .pet-gallery38{margin:6px 0}#modal .info2738 .pet-profile201,#modal .info2738 .breed-facts189{margin:0}';
 document.head.appendChild(css);
}catch(e){}
