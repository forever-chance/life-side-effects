'use strict';
// 449 «События каталога I». Числа и тексты — events449-data.js, таблица всех событий — docs/plans/events/catalog-449.md,
// что сделано и что нет — CHANGES-449.txt. Данные каталога 245 не меняются: всё — обёртками и поверх при загрузке.
// Под navigator.webdriver ход жизни меняется только с window.__ev449On (без флага — s побайтово прежний).
// Почти мёртвые события, у которых причина — условие или привязка:
//  1. E0037 «Редкий материал» — ещё музыка, рисование, движение, настольные игры, литература (было — три увлечения).
//  2. E0038 «Смежное направление» — ещё литература, театр, настольные игры, рисование (было — шесть).
//  3. E0031 и E0038 — и подросткам 14–17 с увлечением (было — только с 18 лет).
//  4. E0040 → E0036, E0039 — ещё рисование и любительский театр (к пяти увлечениям 425).
//  5. E0092 «Встреча с бывшим другом» — дружба с четырьмя встречами в прошлом, а не только с шестью.
//  6. E0095 «Друг рассказывает секрет» — не только в клубе: в своей компании (общий круг, знакомство через друга).
//  7. E0081 «Питомец освоил команду» — молодая собака дома учится и без занятия-дрессировки.
// Отрисовка не пишет в s, Math.random не тратится (выборы — h2752), верхних let/var нет.
const B449={};
for(const k of ['catalogMonth245','catalogValid245','catalogChoice245','extraText27522','oldFriend248'])
 B449[k]=typeof window[k]==='function'?window[k]:null;
function on449(){try{return !(typeof navigator!=='undefined'&&navigator.webdriver)||!!window.__ev449On;}catch(e){return false;}}
function t449(){return s?.clock?.ticks??0;}
function h449(k){try{return typeof h2752==='function'?h2752('449|'+k):.5;}catch(e){return .5;}}
function pick449(list,key){return list.length?list[Math.floor(h449(key)*list.length)%list.length]:null;}
function fill449(t,o,g1,g2){
 let r=String(t??'');
 for(const [k,v] of Object.entries(o||{}))if(v!=null)r=r.split('{'+k+'}').join(String(v));
 r=r.replace(/\{([^{}|]*)\|([^{}|]*)\}/g,(m,a,b)=>g1?b:a).replace(/<([^<>|]*)\|([^<>|]*)>/g,(m,a,b)=>g2?b:a);
 return r;
}
function scale449(src){try{return typeof freq277==='function'?freq277(src):1;}catch(e){return 1;}}

// ---------- 1–2. Материал и техника по увлечению: ключи появляются только при включённой сборке ----------
function extraKeys449(obj,tab){
 if(!obj||!tab)return;
 for(const k of Object.keys(tab))if(!Object.prototype.hasOwnProperty.call(obj,k))
  Object.defineProperty(obj,k,{configurable:true,enumerable:false,get(){return on449()?tab[k]:undefined;}});
}
try{if(typeof supplies250!=='undefined')extraKeys449(supplies250,T449.supply);}catch(e){console.error(e);}
try{if(typeof techniques250!=='undefined')extraKeys449(techniques250,T449.technique);}catch(e){console.error(e);}
// Подробности окна (273.9): строки «что именно» по увлечению. Только текст — читается, когда событие уже есть.
try{
 const C=typeof win2739T!=='undefined'?win2739T.cat:null;
 if(C?.E0037?.what)for(const [k,v] of Object.entries(T449.supplyText))if(!C.E0037.what[k])C.E0037.what[k]=v;
 if(C?.E0038?.what)for(const [k,v] of Object.entries(T449.techniqueText))if(!C.E0038.what[k])C.E0038.what[k]=v;
}catch(e){console.error(e);}

// ---------- 4. E0040 → E0036, E0039: рисование и театр ----------
try{
 if(typeof T425!=='undefined'){
  for(const f of ['e0040','done','revisit','label','e0036','jury','e0039'])
   if(T425[f]&&T449[f])for(const [k,v] of Object.entries(T449[f]))if(!T425[f][k])T425[f][k]=v;
 }
 if(typeof cfg425!=='undefined'&&Array.isArray(cfg425.hobbies)){
  const base=cfg425.hobbies.slice(),add=cfg449.e0040.hobbies.filter(k=>!base.includes(k));
  Object.defineProperty(cfg425,'hobbies',{configurable:true,enumerable:true,get(){return on449()?base.concat(add):base;}});
 }
}catch(e){console.error(e);}

// ---------- 5. E0092: давняя дружба — от четырёх встреч ----------
if(B449.oldFriend248)oldFriend248=function(p,...a){
 if(!on449())return B449.oldFriend248.call(this,p,...a);
 const c=p?.social17;
 return !!(p?.alive&&p.role==='Друг'&&c?.inactive&&(c.meetings||0)>=cfg449.e0092.meetings&&t449()-c.last>36&&
  p.country===s.country&&(!p.city18||p.city18===residenceCity()));
};

// ---------- 6. E0095 без клуба ----------
function local449(p){return !!p&&p.alive&&!p.social17?.inactive&&p.country===s.country&&(!p.city18||p.city18===residenceCity())&&
 !(typeof archived27527==='function'&&archived27527(p));}
// Знакомый вам обоим: общий круг (social17), знакомство через друга (347) или вы его с ним познакомили.
function linked449(a,b){
 if(!a||!b)return false;
 const ca=a.social17?.circles||[],cb=b.social17?.circles||[];
 if(ca.some(x=>cb.includes(x)))return true;
 if(b.via347===a.id||a.via347===b.id)return true;
 return (b.knows347||[]).includes(a.id)||(a.knows347||[]).includes(b.id);
}
function secretBind449(){
 const tk=t449(),friends=s.people.filter(p=>catalogFriend245(p)&&local449(p));
 if(!friends.length)return null;
 const order=friends.slice().sort((x,y)=>h449('e95t|'+tk+'|'+x.id)-h449('e95t|'+tk+'|'+y.id));
 for(const T of order){
  const others=s.people.filter(p=>p!==T&&local449(p)&&['Друг','Знакомый'].includes(p.role)&&linked449(T,p))
   .sort((x,y)=>h449('e95o|'+tk+'|'+x.id)-h449('e95o|'+tk+'|'+y.id));
  if(others.length>=2)return {person:T.id,subject:others[0].id,listener:others[1].id,c449:1};
 }
 return null;
}
function secretValid449(q){
 if(!catalogAvailable245()||s.age<16||q.country!==s.country||q.city!==residenceCity())return false;
 const ids=[q.person,q.subject,q.listener];
 return new Set(ids).size===3&&catalogFriend245(living(q.person))&&ids.every(id=>local449(living(id)));
}
function secretText449(q){
 const p=living(q.person),S=living(q.subject),D=T449.e0095;
 if(!p||!S)return null;
 const k='e95x|'+q.id;
 return fill449(D.t,{where:pick449(D.where,k+'|w'),N:p.name,secret:fill449(pick449(D.secret,k+'|s'),{S:S.name},false,S.gender==='f')},p.gender==='f',S.gender==='f');
}

// ---------- 3. Подростки: E0031 и E0038 с 14 лет ----------
function teenBind449(ev){
 const keys=Object.keys(s.hobbies||{}).filter(k=>ev==='E0038'?eligiblePractice250('E0038',k):practiceEligible248('E0033',k));
 return keys.length?{hobby:pick449(keys,'teenh|'+ev+'|'+t449()),teen449:1}:null;
}
function teenValid449(q){
 if(!catalogAvailable245()||s.age<cfg449.teen.from||q.country!==s.country||q.city!==residenceCity())return false;
 return q.event==='E0038'?eligiblePractice250('E0038',q.hobby):practiceEligible248('E0033',q.hobby);
}

// ---------- 7. E0081: молодая собака дома ----------
function petBind449(){
 const tk=t449(),C=cfg449.e0081;
 const pets=(s.pets||[]).filter(p=>p.alive&&C.kinds.includes(p.kind)&&(p.months||0)<=C.months&&
  (typeof petAtHome183!=='function'||petAtHome183(p))&&(typeof mine2738!=='function'||mine2738(p))&&
  !s.clock.tasks.some(t=>t.kind==='petCare38'&&t.petId===p.id));
 const p=pick449(pets,'pet|'+tk);
 return p?{pet:p.id,training:p.training38||0,p449:1}:null;
}

// ---------- Месяц: свои предложения после прежних ----------
function month449(){
 const f=catalogState245(),tk=t449();
 if(!catalogAvailable245()||f.events.some(q=>q.status==='offered'))return;
 const ev=id=>catalog245.events.find(e=>e.id===id);
 // подростки
 if(s.age>=cfg449.teen.from&&s.age<=cfg449.teen.to){
  const sc=scale449('workshops249');
  for(const id of cfg449.teen.events){
   if(!(h449('teen|'+id+'|'+tk)<(ev(id)?.p||0)*sc*cfg449.teen.k))continue;
   const b=teenBind449(id);
   if(b&&catalogOffer245(id,b))return;
  }
 }
 // секрет в своей компании
 if(s.age>=16&&h449('e95|'+tk)<cfg449.e0095.p*scale449('friends247')*cfg449.e0095.k){
  const b=secretBind449();
  if(b&&catalogOffer245('E0095',b))return;
 }
 // собака учится сама
 if(h449('e81|'+tk)<cfg449.e0081.p*scale449('catalog245')){
  const b=petBind449();
  if(b&&catalogOffer245('E0081',b))return;
 }
}
if(B449.catalogMonth245)catalogMonth245=function(...a){
 const ran=on449()&&catalogState245().lastMonth===t449();
 const r=B449.catalogMonth245.apply(this,a);
 if(on449()&&!ran)try{month449();}catch(e){console.error(e);}
 return r;
};
if(B449.catalogValid245)catalogValid245=function(q,...a){
 if(on449()&&q){
  if(q.teen449&&cfg449.teen.events.includes(q.event)&&s.age<18)return teenValid449(q);
  if(q.c449&&q.event==='E0095')return secretValid449(q);
 }
 return B449.catalogValid245.call(this,q,...a);
};
// Секрет без клуба: память друга — без «клуба».
if(B449.catalogChoice245)catalogChoice245=function(id,...a){
 const q=on449()?catalogState245().events.find(x=>x.id===id):null;
 const fr=q?.c449&&q.event==='E0095'?living(q.person):null,m0=fr?.memories?.length??0;
 const r=B449.catalogChoice245.call(this,id,...a);
 if(fr&&Array.isArray(fr.memories))for(let j=m0;j<fr.memories.length;j++){
  const m=fr.memories[j],re=/В клубе узнали о нашем личном разговоре\./;
  if(typeof m==='string'&&re.test(m))fr.memories[j]=m.replace(re,T449.e0095.told);
  else if(m&&typeof m.text==='string'&&re.test(m.text))m.text=m.text.replace(re,T449.e0095.told);
 }
 return r;
};
if(B449.extraText27522)extraText27522=function(q,...a){
 if(!on449()||!q||!q.c449||q.event!=='E0095'||q.phase)return B449.extraText27522.call(this,q,...a);
 if(q.d27522)return q.d27522;
 const t=secretText449(q);
 if(t){q.d27522=t;return t;}
 return B449.extraText27522.call(this,q,...a);
};
