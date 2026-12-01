'use strict';
// Сборка 275.31 «Кто звал в поездку»: запись о своей поездке не пишет, что вас звали и вы отказались.
//
// Что было. Партнёр звал в поездку (приглашение NPC, tripInvite53 — оно висит в «Ожидают ответа»), а вы тем временем
// сами собрали поездку с ним через «Поездки и отпуск» → «Состав поездки». Приглашение так и оставалось открытым:
// «×» (или «Отказаться») писал «Лиссабон: Роже (муж) звал в поездку на 7 дн., вы отказались.», срок ответа — «Приглашение
// без ответа». Выходило, что звал он, а отказались вы, хотя поездку с ним затеяли вы сами.
//
// Что теперь.
// 1. Приглашение от человека, с которым у вас уже есть своя поездка (не по приглашению; запланирована, идёт или
//    состоялась после того, как приглашение пришло), больше не действует: в «Ожидают ответа» его нет, «×» ничего
//    не пишет, а в месяц ответа оно тихо закрывается — без «Приглашения без ответа» и без «вы отказались». Приглашения
//    на свадьбу, праздник и прощание (occasion54, funeral27523) — отдельные поводы, их это не касается.
// 2. Запись о своей поездке называет вас инициатором: «Казань: вы и Роже (муж), 3 дн. Поездку задумали вы. …».
//    Имена в именительном (не склоняются).
// Не тронуто: отказ от настоящего приглашения («вы отказались» только по вашему нажатию), записи о срыве поездки и
// отмене (fixes27521.js: «вы отменили» — только когда отменили вы, иначе — кто именно не может поехать).
function plainInvite27531(q){return !!q&&!q.occasion54&&!q.funeral27523;}
// Своя поездка (не по приглашению) с тем, кто звал: пока идёт, ждёт или уже состоялась после прихода приглашения.
function ownTripWith27531(q){
 if(!q||!q.host)return null;
 let list;try{list=travel52().trips;}catch(e){return null;}
 for(let i=list.length-1;i>=0;i--){
  const t=list[i];
  if(!t||t.invite53||t.business54)continue;
  if(!['planned','requested','approved','away','completed'].includes(t.status))continue;
  if((t.created??-1)<(q.created??0))continue;
  const ids=t.party53||[t.companion].filter(Boolean);
  if(ids.includes(q.host))return t;
 }
 return null;
}
{
 const base=invitationAvailable53;
 invitationAvailable53=function(q,...rest){
  return base.call(this,q,...rest)&&!(plainInvite27531(q)&&ownTripWith27531(q));
 };
}
// Месяц: такое приглашение закрывается тихо — до того, как срок ответа сделает из него «Приглашение без ответа».
if(typeof familyTravelMonth53==='function'){
 const base=familyTravelMonth53;
 familyTravelMonth53=function(...args){
  try{
   for(const q of familyTravel53().invitations){
    if(q.status!=='offered'||!plainInvite27531(q))continue;
    const t=ownTripWith27531(q);
    if(t){q.status='cancelled';q.own27531=t.id;}
   }
  }catch(e){console.error(e);}
  return base.apply(this,args);
 };
}
// Если отказ всё же дошёл до записи (сохранение, где приглашение уже висело рядом со своей поездкой), записи нет.
if(typeof declineTrip27521==='function'){
 const base=declineTrip27521;
 declineTrip27521=function(q,p,...rest){
  try{if(plainInvite27531(q)&&ownTripWith27531(q))return null;}catch(e){console.error(e);}
  return base.call(this,q,p,...rest);
 };
}
// Запись о постановке своей поездки с попутчиками: инициатор — вы.
function ownTripLine27531(title,text){
 const now=s?.clock?.ticks;
 const t=(travel52().trips||[]).slice().reverse().find(t=>t&&t.created===now&&!t.invite53&&!t.business54&&['planned','requested'].includes(t.status)&&String(text).indexOf(t.city+' · ')===0);
 if(!t)return null;
 const mates=tripMates27521(t);
 if(!mates.length)return null;
 const m=String(text).match(/^(.*?) · (\d+) дн\.\s*(?:·\s*)?([\s\S]*)$/);
 if(!m)return null;
 const names=mateList27521(mates),who=names.length>1?names.slice(0,-1).join(', ')+' и '+names[names.length-1]:names[0];
 const tail=m[3].charAt(0).toUpperCase()+m[3].slice(1);
 return t.city+': вы и '+who+', '+m[2]+' дн. Поездку задумали вы. '+tail;
}
{
 const base=log;
 log=function(title,text,...rest){
  try{
   if(['Семейная поездка запланирована','Запрошен отпуск для поездки','Поездка запланирована','Запрошен отпуск'].includes(title)){
    const r=ownTripLine27531(title,text);
    if(r)text=r;
   }
  }catch(e){console.error(e);}
  return base.call(this,title,text,...rest);
 };
}
