'use strict';
/* Сборка 275.46 — две просьбы владелицы (CHANGES-275.txt, раздел 275.46). Подключается последним перед bootstrap61.js
   (после fixes27544.js); точечные правки старых файлов помечены «275.46» (prefs2772.js, pets260.js).
   • Просьба о питомце (ребёнок просит, childOffer55 kind 'pet') не приходит, если дома уже 3 животных и больше или
     2 и больше того вида, который он просит. Вид — тот, что в итоге окажется в просьбе: любимое животное ребёнка
     (prefs2772.js подменяет его после базы), иначе прежний выбор по зерну. Проверка — в childKinds55, то есть до
     создания просьбы: ребёнок, чей любимый вид закрыт, просит другое (клуб, друзей…), но не кролика вместо собаки.
     Общий помощник petCapReason46(kind) читает и просьба героя-ребёнка к родителю (pets260.js: отказ без броска).
   • Сцену 277.2 «Собака или кошка?» (petPair) больше не ставит petNew2772 (prefs2772.js); сцена, уже лежащая в очереди
     старого сохранения, тихо отпадает: scenes2772.petPair возвращает null. Партнёр, который не хочет животных вовсе,
     и любимое животное героя не тронуты.
   Случайные числа игры не тратятся. */

const fixes27546Base={childKinds55:typeof childKinds55==='function'?childKinds55:null};

const petCap46={total:3,kind:2};

// Животные, которые живут с героем (свои и своего несовершеннолетнего ребёнка, который живёт с ним).
function petsHome46(){
 const list=(typeof s==='object'&&s&&s.pets)||[];
 if(typeof familyPetMine270==='function')return list.filter(p=>{try{return familyPetMine270(p);}catch(e){return false;}});
 return list.filter(p=>p&&p.alive&&(typeof petAtHome183!=='function'||petAtHome183(p)));
}
// Причина, по которой ещё одно животное этого вида не берут; null — можно.
function petCapReason46(kind){
 const home=petsHome46();
 if(home.length>=petCap46.total)return 'Дома уже '+home.length+' животных';
 if(kind&&home.filter(p=>p.kind===kind).length>=petCap46.kind)return 'Дома уже два животных этого вида';
 return null;
}
// Какое животное попросит ребёнок: как считает childOffer55 (по зерну), а при включённом «Характере» — любимое.
function petAskKind46(p){
 let k=['cat','dog','rabbit'][Math.floor(visualHash49(p.id+':pet')*3)];
 try{
  if(typeof traitsOn2772==='function'&&traitsOn2772()&&typeof prefs2772==='function'){
   const pr=prefs2772(p)?.pets;
   if(['dog','cat','rabbit'].includes(pr))k=pr;
  }
 }catch(e){}
 return k;
}

if(fixes27546Base.childKinds55){
 childKinds55=function(p,...rest){
  const k=fixes27546Base.childKinds55.call(this,p,...rest);
  try{
   if(Array.isArray(k)&&k.includes('pet')&&p&&petCapReason46(petAskKind46(p)))return k.filter(x=>x!=='pet');
  }catch(e){console.error(e);}
  return k;
 };
}

// Сцена из очереди старого сохранения — тихо отпадает (openScene2772: null → skip).
if(typeof scenes2772==='object'&&scenes2772)scenes2772.petPair=function(){return null;};
