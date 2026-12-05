'use strict';
// Сборка 275.30 «по сверке №2»: стыки 275.x со шлюзом 277b, деньги месяца, продолжение жизни, пункты без срока.
// Подключается последним перед bootstrap61.js — после gate277b.js: правит то, что решает шлюз (какие пункты прятать),
// и оборачивает функции поверх всех прежних обёрток (бюджет 27514, продолжение 274.x, месяц приглашений).
// Классы записей (рождение, ЭКО, конец срочного договора, уговор о секции, «зовёт на прогулку», прощание вне
// offerOccasion54, «Приглашение без ответа» раз в год) — строками в director277-data.js, здесь их нет.
// Случайные числа игры здесь не тратятся (меньше прежнего — бывает: спрятанное приглашение больше не бросает кубик
// «друг расстроился», повтор местной заметки не бросает «местная или общая»).
const fix27530Base={
 familyItem277:typeof familyItem277==='function'?familyItem277:null,
 familyTravelMonth53:typeof familyTravelMonth53==='function'?familyTravelMonth53:null,
 socialMonth49:typeof socialMonth49==='function'?socialMonth49:null,
 friendDisappointed239:typeof friendDisappointed239==='function'?friendDisappointed239:null,
 declineTrip27521:typeof declineTrip27521==='function'?declineTrip27521:null,
 liveNotice61:typeof liveNotice61==='function'?liveNotice61:null,
 justiceMonth91:typeof justiceMonth91==='function'?justiceMonth91:null,
 household27514:typeof household27514==='function'?household27514:null,
 own27514:typeof own27514==='function'?own27514:null,
 lines27514:typeof lines27514==='function'?lines27514:null,
 forecast27514:typeof forecast27514==='function'?forecast27514:null,
 monthlyBudget,
 transformLife274:typeof transformLife274==='function'?transformLife274:null,
 surrogacyMenu27519:typeof surrogacyMenu27519==='function'?surrogacyMenu27519:null,
 lifeNote105:typeof lifeNote105==='function'?lifeNote105:null
};
function hidden27530(kind,id){const h=s?.director277?.g?.hide;return !!(h&&id!=null&&h[kind+':'+id]!=null);}

// ---------- 1. Прощание и поводы родни в другом городе не прячутся ----------
// familyItem277 (gate277b) защищал только пункт occasion54 (свой город). Приглашение в поездку на прощание или на
// свадьбу брата (tripInvite53 с q.occasion54) шлюз прятал: лимит приглашений, «спокойно», «тот же заголовок раз в
// полгода» — и второе прощание за полгода не показывалось вовсе. Прощание не прячется никогда (ключ повтора к нему
// не применяется), повод родни по древу — тоже.
if(fix27530Base.familyItem277)familyItem277=function(i,...rest){
 if(fix27530Base.familyItem277.call(this,i,...rest))return true;
 if(i?.ref?.kind!=='tripInvite53')return false;
 const q=i.q||{};
 if(q.funeral27523)return true;
 const o=q.occasion54&&typeof events54==='function'?events54().invitations.find(x=>x.id===q.occasion54):null;
 if(!o)return false;
 return o.kind==='funeral'||kinPerson277(o.host)||kinPerson277(o.deceased)||kinPerson277(q.host);
};

// ---------- 2. «Приглашение без ответа» ----------
// Не пишется: о приглашении, которое шлюз спрятал (игрок его не видел); до 16 лет (за ребёнка решают взрослые); о
// прощании и поводе (их итог — «Прощание прошло без вас» по отказу, истёкшее — без записи). Не чаще раза в год на всю
// жизнь — общий ключ в director277-data.js (cooldown277). Род «звал/звала» — fixes27521.js.
function noAnswerSkip27530(q){
 return !q||!s||s.age<16||!!q.funeral27523||!!q.occasion54||hidden27530('tripInvite53',q.id);
}
// Хранится: незакрытые, связанные с поводом events54 и с идущей поездкой, и последние 100 закрытых (до 275.30 список
// рос всю жизнь: к 80 годам — около 100 КБ сохранения).
function trimInvites27530(list,open,keep=new Set()){
 if(!Array.isArray(list)||list.length<=150)return list;
 const closed=list.filter(q=>!open.includes(q?.status)&&!keep.has(q?.id));
 const drop=new Set(closed.slice(0,Math.max(0,closed.length-100)));
 return drop.size?list.filter(q=>!drop.has(q)):list;
}
if(fix27530Base.familyTravelMonth53)familyTravelMonth53=function(...args){
 try{
  const t=s.clock.ticks;
  for(const q of familyTravel53().invitations)if(q.status==='offered'&&q.expires<=t&&!q.noAnswer27521&&noAnswerSkip27530(q))q.noAnswer27521=true;
 }catch(e){console.error(e);}
 const r=fix27530Base.familyTravelMonth53.apply(this,args);
 try{
  const x=familyTravel53(),keep=new Set();
  if(typeof events54==='function')for(const o of events54().invitations)if(o.travelInvite)keep.add(o.travelInvite);
  if(typeof travel52==='function')for(const tr of travel52().trips||[])if(tr?.invite53&&!['completed','cancelled','declined','interrupted'].includes(tr.status))keep.add(tr.invite53);
  x.invitations=trimInvites27530(x.invitations,['offered','accepted'],keep);
 }catch(e){console.error(e);}
 return r;
};
// Отказ от поездки на повод (свадьба брата в другом городе): не «звал в поездку на N дн.», а как отказ от повода.
if(fix27530Base.declineTrip27521)declineTrip27521=function(q,p,...rest){
 if(q?.occasion54&&!q.funeral27523&&typeof events54==='function'&&typeof declineTexts277!=='undefined'){
  const o=events54().invitations.find(x=>x.id===q.occasion54);
  if(o)return declineTexts277.occasion54(o,p);
 }
 return fix27530Base.declineTrip27521.call(this,q,p,...rest);
};

// ---------- 3. Встреча, которую шлюз спрятал: друг не расстраивается ----------
if(fix27530Base.friendDisappointed239)friendDisappointed239=function(q,missed,...rest){
 if(!missed&&q&&hidden27530('social49',q.id))return;
 return fix27530Base.friendDisappointed239.call(this,q,missed,...rest);
};
if(fix27530Base.socialMonth49)socialMonth49=function(...args){
 const r=fix27530Base.socialMonth49.apply(this,args);
 try{const x=social49();x.invitations=trimInvites27530(x.invitations,['offered','active']);}catch(e){console.error(e);}
 return r;
};

// ---------- 4. Пункты без срока ----------
// notice61 с expires=null висели в «Ожидают ответа» десятилетиями. Информационные (окно — только «Прочитано» или
// ссылка на клуб): брак и развод родителей, болезнь и опека родителя, вехи возраста, итоги клуба — уходят через
// 6 месяцев и сразу, если человек умер. С действием (счета, книга, творческий кризис, интервью, премьера) — как были.
const info27530=new Set(['parentDivorce132','parentWedding132','parentCare136','milestone166','contest86','clubAnswer86','premiere86']);
if(fix27530Base.liveNotice61)liveNotice61=function(q,...rest){
 if(!fix27530Base.liveNotice61.call(this,q,...rest))return false;
 if(q.expires==null&&info27530.has(q.type)){
  if(s.clock.ticks-(q.created??s.clock.ticks)>=6)return false;
  if(q.personId){const p=s.people.find(x=>x.id===q.personId);if(p&&!p.alive)return false;}
 }
 return true;
};
// Кража (justice91): заявление можно подать, пока идёт срок, как у самого происшествия (incidents56: месяц и два
// следующих). Срок вышел — «Без дальнейших действий», без записи и без денег.
if(fix27530Base.justiceMonth91)justiceMonth91=function(...args){
 const r=fix27530Base.justiceMonth91.apply(this,args);
 try{
  if(s&&!s.dead)for(const q of justiceState91().reports)if(q.status==='open'&&q.notified&&s.clock.ticks>(q.tick??s.clock.ticks)+2){q.status='ignored';q.lapsed27530=s.clock.ticks;}
 }catch(e){console.error(e);}
 return r;
};

// ---------- 5. Бюджет месяца: доля родителей и конец срочного договора ----------
// Доля родителей за жильё у них (household27514) считалась по их деньгам до месяца, а месяц сначала зачисляет им
// итог familyMonthly17 (доход − расходы − обязательства, не ниже нуля) и только потом settleHousehold40 берёт долю.
if(fix27530Base.household27514)household27514=function(...args){
 const base=fix27530Base.household27514;
 let p=null,f=null;
 try{const deal=parentLiving17();p=deal?living(deal.parentId):null;f=ensureFamily17();}catch(e){}
 const a=p?.finance17;
 if(!p||!a||!f||f.lastMonth===s.clock.ticks||!parents17().includes(p))return base.apply(this,args);
 const keep=p.privateCash;
 try{
  // Доход родителя — как familyMonthly17 со своими обёртками: family27 берёт долю из биографии (работа или пенсия),
  // family54 урезает её на время декрета.
  const b=p.bio27;let ratio=b?(b.job?.incomeRatio??b.pension??0):a.incomeRatio;
  if(b?.job&&typeof family54==='function'&&typeof leaveValid54==='function'&&family54().leaves.some(l=>l.person===p.id&&leaveValid54(l)))ratio*=.65;
  const income=countries[p.country].wage*ratio/12,expenses=countries[p.country].cost*a.expenseRatio/12+a.obligations;
  p.privateCash=typeof wallet308==='function'?wallet308(p,keep,income,expenses):Math.max(0,keep+income-expenses); // 308: как familyMonthly17
  return base.apply(this,args);
 }finally{p.privateCash=keep;}
};
// Срочный договор: contractEnd45 (documents45) снимает работу в начале месяца, когда тик дошёл до срока. Экран месяца,
// прогноз и monthlyBudget обещали в этот месяц зарплату и брали дорогу на работу.
function contractEnds27530(){const q=s?.job?.contract45;return q?.type==='fixed'&&Number.isFinite(q.until)&&s.clock.ticks>=q.until;}
function withoutJob27530(fn,self,args){const j=s.job,h=s.workHours;s.job=null;try{return fn.apply(self,args);}finally{s.job=j;s.workHours=h;}}
if(fix27530Base.own27514)own27514=function(...args){return contractEnds27530()?withoutJob27530(fix27530Base.own27514,this,args):fix27530Base.own27514.apply(this,args);};
if(fix27530Base.lines27514)lines27514=function(...args){return contractEnds27530()?withoutJob27530(fix27530Base.lines27514,this,args):fix27530Base.lines27514.apply(this,args);};
if(fix27530Base.forecast27514)forecast27514=function(...args){
 const out=fix27530Base.forecast27514.apply(this,args);
 try{
  const q=s.job?.contract45;
  if(q?.type==='fixed'&&Number.isFinite(q.until))for(const row of out)if(row.tick===Math.max(q.until,s.clock.ticks+1)){row.notes.push('конец срочного договора');break;}
 }catch(e){console.error(e);}
 return out;
};
monthlyBudget=function(...args){
 const b=fix27530Base.monthlyBudget.apply(this,args);
 try{
  if(!s||s.dead||s.age<18||!s.job||typeof commute27514!=='function')return b;
  const x=s.clock,T=x.ticks;let ends=false;
  try{x.ticks=T+1;ends=contractEnds27530();}finally{x.ticks=T;}
  if(ends){const road=Number(commute27514())||0;if(road>0){b.cost-=road;b.free+=road;b.fix27530={road};}}
 }catch(e){console.error(e);}
 return b;
};

// ---------- 6. Продолжение жизни ----------
// Работа без вакансии (запасной путь finishTransform274) — мимо startJob16: без v27524 она при открытии страницы
// становилась «старой» (legacy27524), и итог зависел от обновления страницы. Темп жизни и «удары судьбы» — настройки
// игрока — переходят в новую жизнь; год режиссёра заготовки start() не наследуется (записи заготовки — не год героя).
if(fix27530Base.transformLife274)transformLife274=function(F,O,...rest){
 const out=fix27530Base.transformLife274.call(this,F,O,...rest);
 try{
  if(F&&F===s){
   if(F.job&&!F.job.v27524&&!F.job.legacy27524&&typeof seen27524==='function')seen27524(F.job);
   const freq=O?.catalog245?.frequency;
   if(freq&&typeof catalogState245==='function')catalogState245().frequency=freq;
   const fate=O?.director277?.g?.fate;
   if(fate&&typeof gate277==='function')gate277().fate=fate;
   if(F.director277){F.director277.y=null;F.director277.prev=null;}
  }
 }catch(e){console.error(e);}
 return out;
};

// ---------- 7. Суррогатное материнство: одна главная кнопка ----------
// На телефоне четыре главные «Начать программу · …» занимали половину экрана и липли к низу поверх «Второго отца» и
// «Шанса». Главная — лучший вариант (дома, если можно, иначе дешевле), остальные — в «Что поменять», как «Вынашивает …»
// в донорском ЭКО. Подписи кнопок и порядок вариантов не меняются.
if(fix27530Base.surrogacyMenu27519)surrogacyMenu27519=function(...args){
 const real=show;
 const once=function(...a){
  show=real;
  try{
   const nc=typeof nextCard273!=='undefined'?nextCard273:null;
   if(nc&&nc.kind==='surrogacy27519'&&typeof nc.build==='function'&&!nc.build.fix27530){
    const build=nc.build;
    nc.build=function(...b){
     const card=build.apply(this,b);
     try{
      const best=surrBest27519(pair27519());
      card.main=['Начать программу · '+in27519(best?.dest||s.country)];
      card.settings=[...(card.settings||[]),/^Начать программу · /];
     }catch(e){console.error(e);}
     return card;
    };
    nc.build.fix27530=true;
   }
  }catch(e){console.error(e);}
  return real.apply(this,a);
 };
 show=once;
 try{return fix27530Base.surrogacyMenu27519.apply(this,args);}finally{if(show===once)show=real;}
};

// ---------- 8. Местная заметка (streetNotes105) — не чаще раза в 5 лет ----------
// Одна заметка на страну выпадала 8–11 раз за жизнь: память «недавних» держит 12 заголовков. Та же местная — не раньше
// чем через 60 месяцев; в это время выбирается из общих (кубик «местная или общая» не бросается).
if(fix27530Base.lifeNote105&&typeof streetNotes105!=='undefined')lifeNote105=function(...args){
 const cc=s?.country,local=cc?streetNotes105[cc]:null;
 if(!local)return fix27530Base.lifeNote105.apply(this,args);
 const m=s.street27530??={},last=m[local[0]],blocked=last!=null&&s.clock.ticks-last<60,head=s.log[0];
 if(blocked)streetNotes105[cc]=undefined;
 try{return fix27530Base.lifeNote105.apply(this,args);}
 finally{
  if(blocked)streetNotes105[cc]=local;
  if(s.log[0]!==head&&s.log[0]?.title===local[0])m[local[0]]=s.clock.ticks;
 }
};
