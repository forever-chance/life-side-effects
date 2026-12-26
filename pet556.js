'use strict';
// Сборка 556: клички по странам. Жалоба владелицы: «ну что за Мотя в Мексике» — животным людей мира и тем, кому кличку
// игра даёт сама, она бралась из общих русских списков petKinds. Теперь — из пула страны, где живёт хозяин
// (petNamePools182: общие пулы 182 + клички страны 271), по полу (369.1: без кличек другого пола); русские клички вне
// ru и kz — иногда у русской семьи (по происхождению хозяина). Где раньше тратился Math.random на кличку, тратится
// ровно столько же: на время вызова в petKinds стоит список из одной клички, выбранной по h2752. Хранимые клички не
// меняются. Под webdriver — только с window.__pet556On (без флага всё как было).
const cfg556={ru:.35, // доля кличек из русского пула у животного русской семьи вне ru и kz
 ruCountries:['ru','kz'],
 byLang:{es:'es',pt:'br',fr:'fr',de:'de'},def:'uk'}; // запасной пул для страны без своего

const B556={
 suggestPetName182:typeof suggestPetName182==='function'?suggestPetName182:null,
 chooseNPCPet58:typeof chooseNPCPet58==='function'?chooseNPCPet58:null,
 completePet38:typeof completePet38==='function'?completePet38:null,
 makeSittingOffer38:typeof makeSittingOffer38==='function'?makeSittingOffer38:null,
 breedingOffersMonth80:typeof breedingOffersMonth80==='function'?breedingOffersMonth80:null,
 newOwner499:typeof newOwner499==='function'?newOwner499:null
};

function on556(){
 return typeof navigator==='undefined'||!navigator.webdriver||typeof window!=='undefined'&&!!window.__pet556On;
}
function h556(key){return typeof h2752==='function'?h2752('556|'+key):.5;}
function russian556(origins){return (origins||[]).some(o=>/^русск/.test(String(o)));}
function backCc556(cc){
 const lang=typeof countryRegistry356==='object'?countryRegistry356.meta[cc]?.lang:null;
 return cfg556.byLang[lang]||cfg556.def;
}
// Пул страны для вида и пола: без кличек другого пола; пуст — пул по языку страны, потом английский.
function petRows556(kind,sex,cc){
 const other=sex==='f'?'m':'f';
 for(const c of [cc,backCc556(cc),cfg556.def]){
  const rows=(petNamePools182[c+':'+kind+':'+sex]||[]).filter(([n])=>typeof petNameSex3691!=='function'||petNameSex3691(n)!==other);
  if(rows.length)return rows;
 }
 return [];
}
function weighted556(rows,roll){
 let ticket=roll*rows.reduce((n,[,w])=>n+w,0);
 return (rows.find(([,w])=>(ticket-=w)<0)||rows[rows.length-1])?.[0];
}
const low556=n=>String(n).toLocaleLowerCase('ru');
function free556(rows,used){
 const set=new Set((used||[]).filter(Boolean).map(low556)),f=rows.filter(([n])=>!set.has(low556(n)));
 return f.length?f:rows;
}
// Кличка: вид, пол ('f' | 'm'), страна хозяина, зерно; o — {origins: происхождение хозяина, used: занятые клички}.
function petName556(kind,sex,cc,seed,o={}){
 const sx=sex==='f'||sex==='m'?sex:h556(seed+'|sex')<.5?'f':'m';
 const from=!cfg556.ruCountries.includes(cc)&&russian556(o.origins)&&h556(seed+'|ru')<cfg556.ru?'ru':cc;
 const rows=free556(petRows556(kind,sx,from),o.used);
 return rows.length?weighted556(rows,h556(seed+'|name')):'Питомец';
}

// Окно героя и все прежние вызовы: пул страны, где вы живёте, без русского запасного списка. Бросок тот же один.
if(B556.suggestPetName182)suggestPetName182=function(kind,sex,country=s.country,extra=[]){
 if(!on556())return B556.suggestPetName182.call(this,kind,sex,country,extra);
 let rows=sex==='f'||sex==='m'?petRows556(kind,sex,country):[...petRows556(kind,'f',country),...petRows556(kind,'m',country)];
 if(!cfg556.ruCountries.includes(country)&&russian556(s?.origins)){
  const ru=sex==='f'||sex==='m'?petRows556(kind,sex,'ru'):[];
  // русская семья: русские клички вместе со здешними, общим весом в cfg556.ru
  const here=rows.reduce((n,[,w])=>n+w,0),there=ru.reduce((n,[,w])=>n+w,0);
  if(there)rows=[...rows,...ru.map(([n,w])=>[n,w*here*cfg556.ru/(1-cfg556.ru)/there])];
 }
 if(!rows.length)return B556.suggestPetName182.call(this,kind,sex,country,extra);
 rows=free556(rows,[...(s.pets||[]).filter(p=>p.alive).map(p=>p.name),...extra]);
 return weighted556(rows,Math.random());
};

// На время вызова в petKinds — по одной заранее выбранной кличке: pick() внутри тратит тот же один бросок.
function withNames556(names,fn){
 const keep=Object.entries(names).filter(([k])=>petKinds[k]).map(([k])=>[k,petKinds[k].names]);
 try{for(const [k] of keep)petKinds[k].names=[names[k]];return fn();}
 finally{for(const [k,v] of keep)petKinds[k].names=v;}
}
const KINDS556=['cat','dog','rabbit'];
function choose556(cc,key,origins,used){ // пол и клички всех видов по одному зерну
 const sex=h556(key+'|sex')<.5?'f':'m',names={};
 for(const k of KINDS556)names[k]=petName556(k,sex,cc,key+'|'+k,{origins,used});
 return {sex,names};
}
const tick556=()=>s?.clock?.ticks||0;

// Питомец родни и близких (в том числе родителя, у которого живёт герой).
if(B556.chooseNPCPet58)chooseNPCPet58=function(p,...a){
 if(!on556()||!p)return B556.chooseNPCPet58.call(this,p,...a);
 const mine=(s.estates58?.pets||[]).filter(r=>r.owner===p.id&&r.pet).map(r=>r.pet.name);
 const c=choose556(p.country||s.country,'npc|'+p.id+'|'+tick556()+'|'+mine.length,p.origins,mine);
 const pet=withNames556(c.names,()=>B556.chooseNPCPet58.call(this,p,...a));
 if(pet&&typeof pet==='object')pet.sex38=c.sex;
 return pet;
};

// Найдёныш, «забрать, пока ищут хозяина», приют без показанной клички: кличку даёт игра.
if(B556.completePet38)completePet38=function(t,...a){
 const q=t?.payload;
 if(!on556()||!q||q.name||!petKinds[q.kind])return B556.completePet38.call(this,t,...a);
 const sex=q.sex38==='f'||q.sex38==='m'?q.sex38:h556('take|'+t.id+'|sex')<.5?'f':'m';
 const used=(s.pets||[]).filter(p=>p.alive).map(p=>p.name);
 const name=petName556(q.kind,sex,s.country,'take|'+t.id,{origins:s.origins,used});
 const r=withNames556({[q.kind]:name},()=>B556.completePet38.call(this,t,...a));
 if(r&&!q.sex38){const p=s.pets.find(p=>p.command38===t.id);if(p)p.sex38=sex;}
 return r;
};

// Передержка: животное соседа, друга, родни в вашем городе.
if(B556.makeSittingOffer38)makeSittingOffer38=function(owner,...a){
 if(!on556()||!owner)return B556.makeSittingOffer38.call(this,owner,...a);
 const c=choose556(s.country,'sit|'+owner.id+'|'+tick556(),owner.origins,(s.pets||[]).filter(p=>p.alive).map(p=>p.name));
 const q=withNames556(c.names,()=>B556.makeSittingOffer38.call(this,owner,...a));
 if(q&&q.pet&&!q.petRef75&&Object.values(c.names).includes(q.pet.name))q.pet.sex38=c.sex;
 return q;
};

// Кандидат на вязку — чужое животное в вашем городе.
if(B556.breedingOffersMonth80)breedingOffersMonth80=function(...a){
 if(!on556())return B556.breedingOffersMonth80.apply(this,a);
 const old=new Set((s.pets||[]).map(p=>p.breeding80?.offer?.id).filter(Boolean));
 const r=B556.breedingOffersMonth80.apply(this,a);
 for(const p of s.pets||[]){
  const q=p.breeding80?.offer;
  if(q&&!old.has(q.id))q.name=petName556(q.kind,q.sex38,s.country,'mate|'+q.id,{used:[p.name]});
 }
 return r;
};

// Новый знакомый из собачьего парка: кличка его собаки (она есть в тексте записи о знакомстве).
if(B556.newOwner499)newOwner499=function(key,dog,...a){
 if(!on556())return B556.newOwner499.call(this,key,dog,...a);
 const keep=T499.dogNames;
 T499.dogNames=[petName556('dog',null,s.country,'park|'+key,{used:[dog?.name]})];
 try{return B556.newOwner499.call(this,key,dog,...a);}finally{T499.dogNames=keep;}
};
