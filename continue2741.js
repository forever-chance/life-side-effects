'use strict';
// Сборка 274.1: продолжение за ребёнка — школа, кружки, образование и память умершего родителя.
//
// Было (владелица, пункт 34): после «Продолжить за ребёнка» умершей школа становилась государственной вместо частной,
// кружки и секции пропадали, а у матери (теперь запись умершей в новой жизни) не было ни образования, ни общих
// воспоминаний. Причина — transformLife274 строит нового персонажа из start(): у него школа по умолчанию, пустые
// клубы, а запись умершего собирается с пустыми education и memories.
// Стало (обёртка transformLife274, вызывается при s===F):
// 1. Школа несовершеннолетнего — та же: тип (частная, интернат), успеваемость, плохие четверти, страна. Кто платит
//    за частную школу — обычное правило игры (schoolPayments): пока жив родитель и семейного бюджета хватает, школа
//    остаётся; иначе в первый же месяц — государственная и запись «Семейный бюджет изменился». Своих денег ребёнка
//    (наследства) это правило не трогает: в schoolPayments платит семья по schoolAllowance.
// 2. Кружки и секции, на которые ребёнок ходил (активные; на паузе они из-за денег или переезда), — его клубы в новой жизни, если клуб в том же
//    городе; число встреч сохраняется, состав группы набирается заново. Окна «Неделя не сходится» нет (продолжение
//    жизни — автоматический путь, как в 276).
// 3. У умершего — образование из его дипломов (как у NPC, bio27.education) и до шести общих воспоминаний с ребёнком
//    (из памяти выбранного человека, без записей от лица прежнего игрока — тот же фильтр, что у остальных людей).
// Старые продолжения (сделанные до 274.1) не меняются: задним числом не дописывается ничего.
const continueBase2741={transformLife274};
transformLife274=function(F,O,R,deceasedId,pref=null){
 const out=continueBase2741.transformLife274.apply(this,arguments);
 try{continueSchool2741(F,R);}catch(e){console.error(e);}
 try{continueClubs2741(F,R);}catch(e){console.error(e);}
 try{continueDeceased2741(F,O,R,deceasedId);}catch(e){console.error(e);}
 return out;
};
function continueSchool2741(F,R){
 const sc=R.school;
 if(!(F.age<18)||!sc||typeof familySchoolState!=='function')return;
 const keep=s;s=F;
 try{
  familySchoolState();
  const type=typeof schools==='object'&&schools[sc.type]?sc.type:'public';
  F.school.type=type;
  if(Number.isFinite(sc.grades))F.school.grades=Math.max(0,Math.min(100,sc.grades));
  if(Number.isFinite(sc.badTerms))F.school.badTerms=sc.badTerms;
  F.school.country=F.country;
  F.continued2741={...(F.continued2741||{}),school:type};
 }finally{s=keep;}
}
function continueClubs2741(F,R){
 const list=(R.child55?.clubs||[]).filter(m=>m&&m.status==='active'&&clubsCatalog19?.[m.type]);
 if(!list.length||typeof clubState19!=='function')return;
 const keep=s;s=F;
 try{
  const state=clubState19(),moved=[];
  for(const c of list){
   if(c.country!==F.country||(c.city||'')!==residenceCity())continue;
   if(typeof clubAge23==='function'&&!clubAge23(c.type))continue;
   if(state.memberships.some(m=>m.type===c.type&&clubLocal19(m)&&m.status!=='left'))continue;
   const language=typeof activityLanguage86==='function'?activityLanguage86(c.type):clubsCatalog19[c.type].language53||country16[F.country]?.[0];
   const m={id:id16('club'),type:c.type,country:F.country,city:residenceCity(),language,status:'active',
    joined:Number.isFinite(c.joined)?c.joined:F.clock.ticks,progress:0,sessions:c.sessions||0,totalPaid:0,lastPaid:-1,lastProcessed:-1,
    lastRoster:F.clock.ticks,roster:[],continued2741:true};
   if(typeof clubLanguage19==='function'&&!clubLanguage19(m))continue;
   try{m.roster=seedRoster19(m);}catch(e){console.error(e);m.roster=[];}
   state.memberships.push(m);moved.push(c.type);
  }
  if(moved.length)F.continued2741={...(F.continued2741||{}),clubs:moved};
 }finally{s=keep;}
}
function continueDeceased2741(F,O,R,deceasedId){
 const D=F.people.find(p=>p.id===deceasedId);
 if(!D)return;
 D.bio27??={};
 if(!D.bio27.education?.length){
  D.bio27.education=(O.path16?.diplomas||[]).filter(d=>d?.field&&d?.level)
   .map(d=>({program:d.program46||null,field:d.field,level:d.level,year:Number.isFinite(d.year)?d.year:O.year}));
 }
 if(!D.memories?.length){
  const own=/(^|[^А-Яа-яЁё])(вы|вас|вам|вами|ваш[а-яё]*)(?![А-Яа-яЁё])/i;
  D.memories=(R.memories||[]).filter(m=>typeof m==='string'&&!own.test(m)).slice(-6);
 }
}
