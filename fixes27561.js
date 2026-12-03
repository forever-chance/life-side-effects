'use strict';
/* Сборка 275.61 «Твёрдые ответы» — жалобы владелицы 03.12 (CHANGES-275.txt, раздел 275.61). Подключается последним
   перед bootstrap61.js. Случайные числа игры не тратятся (h2752).
   1. «Больше детей не будет»: вариант в окне инициативы партнёра о (ещё одном) ребёнке и в годовом разговоре о детях.
      После него партнёр тему не поднимает (инициатива 'children', npcChildren, сцена kidsTalk 277.2), пока вы сами не
      откроете её кнопкой «Поговорить о детях» в карточке партнёра. Не очень хотел — принимает (его желание = числу
      общих детей); хотел — одна ссора (напряжение +12, причина 'kids') и запись «… тяжело принимает решение».
      На партнёре — p.noKids27561 {tick, by:'player', n, ok:'accepted'|'hurt'}. Новый партнёр — заново.
   2. Просьбы о помощи в быту (aging58): «Больше не спрашивать» — «Пусть всегда договариваются сами» (просьбы не
      приходят, семья договаривается сама, как «договориться» сейчас) или «Всегда оплачивать уход · N/мес.» (помощник
      за ваш счёт каждый месяц; строка «Уход за родными» в «Финансах», monthlyBudget и прогноз — та же сумма; не
      хватило денег — один пункт «Ожидают ответа»). Резкое ухудшение (нужно больше часов) — одно новое окно.
      На человеке — p.elder27561 {mode:'family'|'pay', since, need}. В карточке — «Уход · …» → «Изменить».
   3. Питомец: ребёнок, бросивший уход за своим питомцем (care291 stopped/parent), не приносит нового и просит не чаще раза в год (275.61 по проверке), пока не
      возобновит уход; пришедшая просьба — главный ответ «Сначала — свой питомец · <Кличка>» (полгода снова ухаживает сам, потом
      просьба возвращается); не выдержал — до 16 лет эту просьбу не повторяет.
   4. Порог оценок в уговорах (секция 275.26, питомец 291): «на 5 / 10 / 15 выше нынешних» (по умолчанию +10, не ниже 50
      и не выше 95); срок первой проверки и шанс справиться — на кнопке и зависят от порога. Ребёнок по уговору
      подтягивает оценки сам — по плану, решённому при согласии (h2752).
   5. Своё дело: в карточке дела всегда есть «Вложить деньги в дело» (серая с причиной, если личных денег нет).
   6. «Отпуск дома» (travel86 stayHome86): записи «Отпуск дома» и «Отпуск закончился» вместо «Вы отправились в поездку»
      и «Поездка осталась в памяти». */

const B27561={
 initiativeWhy68:typeof initiativeWhy68==='function'?initiativeWhy68:null,
 initiativeMenu68:typeof initiativeMenu68==='function'?initiativeMenu68:null,
 queueOnce:typeof queueOnce==='function'?queueOnce:null,
 resolvePending:typeof resolvePending==='function'?resolvePending:null,
 prefsScene2772:typeof prefsScene2772==='function'?prefsScene2772:null,
 kidsDrift2772:typeof kidsDrift2772==='function'?kidsDrift2772:null,
 kidsTalk:typeof scenes2772==='object'&&scenes2772&&typeof scenes2772.kidsTalk==='function'?scenes2772.kidsTalk:null,
 personDetail:typeof personDetail==='function'?personDetail:null,
 elderCareMonth58:typeof elderCareMonth58==='function'?elderCareMonth58:null,
 elderMenu58:typeof elderMenu58==='function'?elderMenu58:null,
 extras27514:typeof extras27514==='function'?extras27514:null,
 monthlyBudget:typeof monthlyBudget==='function'?monthlyBudget:null,
 decisionItems24,decisionRecord24,decisionActive24,openDecision24,
 topic270:typeof topic270==='function'?topic270:null,
 transformLife274:typeof transformLife274==='function'?transformLife274:null,
 childKinds55:typeof childKinds55==='function'?childKinds55:null,
 bringMonth291:typeof bringMonth291==='function'?bringMonth291:null,
 kidPetOpts291:typeof kidPetOpts291==='function'?kidPetOpts291:null,
 promise291:typeof promise291==='function'?promise291:null,
 promiseMin291:typeof promiseMin291==='function'?promiseMin291:null,
 kidGradesMin27526:typeof kidGradesMin27526==='function'?kidGradesMin27526:null,
 clubRequestMenu27526:typeof clubRequestMenu27526==='function'?clubRequestMenu27526:null,
 acceptCond27526:typeof acceptCond27526==='function'?acceptCond27526:null,
 autonomousMonth,
 bzCardOpts272:typeof bzCardOpts272==='function'?bzCardOpts272:null,
 log
};

function tick27561(){return s?.clock?.ticks??0;}
function h27561(k){return typeof h2752==='function'?h2752('27561|'+k):.5;}
function given27561(p){return typeof given27536==='function'?given27536(p):String(p?.name||'').split(/\s+/)[0];}
function g27561(p,m,f){return p?.gender==='f'?f:m;}
function st27561(){if(!s)return null;const x=s.st27561??={};x.notes??=[];x.noAsk??={};return x;}
/* 275.61 по проверке: только чтение — для отрисовки (decisionItems24, childKinds55), состояние не заводит */
const empty27561={notes:[],noAsk:{}};
function st27561r(){const x=s?.st27561;return x?{notes:x.notes||[],noAsk:x.noAsk||{}}:empty27561;}

// ======================= 1. «Больше детей не будет» =======================
const noKidsLabel27561='Больше детей не будет';
function kidsN27561(P){return typeof kidsOf27547==='function'?kidsOf27547(P).length:0;}
// Насколько партнёр хочет ещё: разница между желанием и общими детьми; «позже» — на одного меньше; черты (при «влияет»):
// конфликтный, импульсивный — сильнее, гибкий — слабее. От 2 — «хотел»: ссора; иначе принимает.
function hard27561(P){
 if(!P)return false;
 let d=1;
 try{
  const w=typeof wantKids27547==='function'?wantKids27547(P):{n:2,later:false};
  d=w.n-kidsN27561(P)-(w.later?1:0);
  if(typeof traitsOn2772==='function'&&traitsOn2772()&&typeof has2772==='function'){
   if(has2772(P,'trait-19')||has2772(P,'trait-05'))d+=1;
   if(has2772(P,'trait-09'))d-=1;
  }
 }catch(e){console.error(e);}
 return d>=2;
}
function noKids27561(P){return !!(P&&P.noKids27561&&typeof currentPartner==='function'&&currentPartner()?.id===P.id);}
function noKidsHint27561(P){return 'Тема закрыта, пока вы сами её не откроете'+(hard27561(P)?' · напряжение +12':'');}
function decideNoKids27561(P){
 if(!P||!s||s.dead)return false;
 const t=tick27561(),n=kidsN27561(P),hard=hard27561(P),gv=given27561(P);
 /* 275.61 по проверке: что было до решения — «Снова обсуждать детей» и расставание возвращают это (prev), если с тех
    пор не поменялось ничего другого (set — что поставило решение) */
 const rd=x=>{try{const v=typeof prefs2772==='function'?prefs2772(x):null;return v?{kids:v.kids,since:v.kidsSince}:null;}catch(e){return null;}};
 const prev={wish:P.childrenWish,pk:rd(P),hk:rd(s),thread:s.threads?.playerChildren},set={};
 P.noKids27561={tick:t,year:s.year,by:'player',n,ok:hard?'hurt':'accepted',prev,set};
 try{
  if(typeof prefsOwn2772==='function'){
   const x=prefsOwn2772(s),own=typeof ownKids2772==='function'?ownKids2772():n;
   x.kids=own;x.kidsSince=t;set.hk=own;
   if(own===0&&s.threads){s.threads.playerChildren='no';set.thread='no';}
  }
 }catch(e){console.error(e);}
 // Окна о детях этого партнёра, которые уже ждут, — сняты.
 try{
  const z=typeof initiatives68==='function'?initiatives68():null;
  for(const q of z?.offers||[])if(q.person===P.id&&q.kind==='children'&&q.status==='offered')q.status='declined';
  s.pending=(s.pending||[]).filter((q,i)=>i===0||!((q.type==='npcChildren'&&q.id===P.id)||(q.type==='kidsTalk2772'&&q.personId===P.id)));
 }catch(e){console.error(e);}
 if(typeof remember==='function')remember(P,'вы решили: больше детей не будет');
 if(!hard){
  try{if(typeof prefsOwn2772==='function'){const y=prefsOwn2772(P);y.kids=n;y.kidsSince=t;set.pk=n;}}catch(e){console.error(e);}
  if(n===0){P.childrenWish='no';set.wish='no';}
  log(noKidsLabel27561,gv+': «'+(n?'Хорошо. Значит, нас столько, сколько есть':'Хорошо. Значит, будем вдвоём')+'». Больше '+g27561(P,'он','она')+' к этому не возвращается.','Семья',true);
 }else{
  const hurt=()=>rel(P,{strain:12});
  if(typeof withCause27547==='function')withCause27547('kids',hurt,this,[]);else hurt();
  log(P.name+' тяжело принимает решение',gv+': «Я правда '+g27561(P,'хотел','хотела')+' '+(n?'ещё ребёнка':'детей')+'. Мне нужно время». Спорить '+g27561(P,'он','она')+' больше не будет, но обида останется надолго.','Семья',true);
 }
 save();
 return true;
}
// 275.61 по проверке: вернуть то, что поменяло решение (желание партнёра, ваше желание, ответ «Я не хочу детей»), —
// если с тех пор это не менялось. Возвращает, вернулось ли что-нибудь.
function restoreKids27561(P){
 const k=P?.noKids27561,pr=k?.prev,set=k?.set;
 if(!pr||!set)return false;
 let back=false;
 const put=(x,v,mine)=>{
  const o=x?.prefs2772;
  if(mine==null||!o||o.kids!==mine||o.kidsSince!==k.tick)return;
  if(v){o.kids=v.kids;if(v.since===undefined)delete o.kidsSince;else o.kidsSince=v.since;}else{delete o.kids;delete o.kidsSince;}
  back=true;
 };
 try{
  put(P,pr.pk,set.pk);put(s,pr.hk,set.hk);
  if(set.wish&&P.childrenWish===set.wish){if(pr.wish===undefined)delete P.childrenWish;else P.childrenWish=pr.wish;back=true;}
  if(set.thread&&s.threads&&s.threads.playerChildren===set.thread){if(pr.thread===undefined)delete s.threads.playerChildren;else s.threads.playerChildren=pr.thread;back=true;}
 }catch(e){console.error(e);}
 return back;
}
function reopenKids27561(P){
 if(!P)return false;
 const back=restoreKids27561(P);
 delete P.noKids27561;
 if(P.sceneFlags)P.sceneFlags.childTalk=false;
 if(typeof remember==='function')remember(P,'вы снова открыли разговор о детях');
 save();
 return {back};
}
// Тост после «Снова обсуждать детей» — по тому, хочет ли партнёр сейчас ещё детей.
function reopenToast27561(P,r){
 const gv=given27561(P);let more=false;
 try{more=typeof wantKids27547==='function'&&wantKids27547(P).n>kidsN27561(P);}catch(e){}
 return 'Тема снова открыта'+(r?.back?', желания — как до решения':'')+'. '+(more?gv+' может снова заговорить о ребёнке.':'Сейчас '+gv+' о '+(kidsN27561(P)?'ещё одном ребёнке':'детях')+' не заговорит: '+g27561(P,'сам','сама')+' не хочет.');
}
// Расставание: решение было о вас двоих — метка снимается, прежние желания возвращаются.
function splitKids27561(){
 const cur=typeof currentPartner==='function'?currentPartner()?.id:null;
 for(const p of s.people||[])if(p?.noKids27561&&p.id!==cur){restoreKids27561(p);delete p.noKids27561;}
}
function kidsTalkMenu27561(id){
 const P=living(id);if(!P||!P.noKids27561)return typeof personDetail==='function'?personDetail(id):null;
 const gv=given27561(P),y=P.noKids27561.year??s.year-Math.floor((tick27561()-(P.noKids27561.tick||0))/12);
 show('Поговорить о детях · '+P.name,'В '+y+' году вы сказали: больше детей не будет. С тех пор '+gv+' эту тему не поднимает. Если открыть разговор снова, '+gv+' может опять предложить подумать о ребёнке.',[
  {label:'Снова обсуждать детей',hint:'Решение «Больше детей не будет» отменится, желания — как до него',fn:()=>{const r=reopenKids27561(P);toast(reopenToast27561(P,r));}},
  {label:'Оставить как есть',fn:()=>personDetail(id)}
 ]);
}
if(B27561.initiativeWhy68)initiativeWhy68=function(p,kind,...rest){
 if(kind==='children'&&noKids27561(p))return 'Вы решили: больше детей не будет';
 return B27561.initiativeWhy68.call(this,p,kind,...rest);
};
if(B27561.initiativeMenu68)initiativeMenu68=function(id,...rest){
 const q=typeof initiatives68==='function'?initiatives68().offers.find(x=>x.id===id):null,P=q&&living(q.person);
 if(!q||q.kind!=='children'||!P||currentPartner()?.id!==P.id)return B27561.initiativeMenu68.call(this,id,...rest);
 const old=show;let done=false;
 const tmp=function(title,text,opts,...more){
  if(!done&&Array.isArray(opts)&&opts.some(o=>o?.label==='Согласиться')){
   done=true;
   const i=opts.findIndex(o=>o?.label==='Открыть карточку'),add={label:noKidsLabel27561,hint:noKidsHint27561(P),
    fn:()=>{const z=initiatives68().offers.find(x=>x.id===id);if(z&&z.status==='offered')z.status='declined';decideNoKids27561(P);render();}};
   opts=i>=0?[...opts.slice(0,i),add,...opts.slice(i)]:[...opts,add];
  }
  return old.call(this,title,text,opts,...more);
 };
 show=tmp;
 try{return B27561.initiativeMenu68.call(this,id,...rest);}finally{if(show===tmp)show=old;}
};
if(B27561.queueOnce)queueOnce=function(event,...rest){
 try{if(event?.type==='npcChildren'&&s&&noKids27561(living(event.id)))return;}catch(e){console.error(e);}
 return B27561.queueOnce.call(this,event,...rest);
};
if(B27561.resolvePending)resolvePending=function(...args){
 const q=s?.pending?.[0];
 if(q?.type!=='npcChildren')return B27561.resolvePending.apply(this,args);
 const P=living(q.id);
 if(P&&noKids27561(P)){
  s.pending.shift();
  if(q.ledgerKey05&&s.eventLedger05?.[q.ledgerKey05])delete s.eventLedger05[q.ledgerKey05];
  save();
  return resolvePending(...args);
 }
 if(!P||currentPartner()?.id!==P.id)return B27561.resolvePending.apply(this,args);
 const old=show;let done=false;
 const tmp=function(title,text,opts,...more){
  if(!done&&String(title).startsWith('Поговорить о родительстве')&&Array.isArray(opts)){
   done=true;
   const add={label:noKidsLabel27561,hint:noKidsHint27561(P),fn:()=>{if(s.pending[0]===q)s.pending.shift();decideNoKids27561(P);}};
   const i=opts.findIndex(o=>o?.label==='Пока не готова / не готов');
   opts=i>=0?[...opts.slice(0,i+1),add,...opts.slice(i+1)]:[...opts,add];
  }
  return old.call(this,title,text,opts,...more);
 };
 show=tmp;
 try{return B27561.resolvePending.apply(this,args);}finally{if(show===tmp)show=old;}
};
if(B27561.prefsScene2772)prefsScene2772=function(...args){
 try{if(noKids27561(currentPartner()))return;}catch(e){}
 return B27561.prefsScene2772.apply(this,args);
};
if(B27561.kidsTalk)scenes2772.kidsTalk=function(q,p,...rest){
 if(p&&p.noKids27561)return null;
 return B27561.kidsTalk.call(this,q,p,...rest);
};
// Принявший решение партнёр своё желание о детях больше не меняет (дрейф 277.2), пока тема закрыта.
if(B27561.kidsDrift2772)kidsDrift2772=function(p,...rest){
 if(p&&p!==s&&p.noKids27561?.ok==='accepted'&&noKids27561(p))return;
 return B27561.kidsDrift2772.call(this,p,...rest);
};

// ======================= 2. Помощь пожилым: «Больше не спрашивать» =======================
function elderOk27561(p){
 return !!(p&&p.alive&&s&&!s.dead&&s.age>=18&&(typeof relative2757!=='function'||relative2757(p)));
}
function elderFee27561(p){return typeof localAmount16==='function'?localAmount16(elderCareFee58(p),p.country):elderCareFee58(p);}
function careCity27561(p){return p.city18||(typeof cities==='object'&&cities[p.country]?cities[p.country][0]:'');}
/* 275.61 по проверке: сколько часов помощи нужно — та же формула, что updateAging58 (aging58.js), но без записи: прогноз
   и строка «Финансов» видят потребность на сегодня, даже если месяц её ещё не пересчитал */
function need27561(p){
 if(!p)return 0;
 const health=p.bio27?.health??90,ind=Math.round(bounded(100-Math.max(0,p.age-65)*1.7-Math.max(0,70-health)*.45,15,100));
 return p.age<65?0:ind<40?8:ind<60?5:ind<78?2:0;
}
function feeAt27561(p,need){return countries[p.country].cost*.004*need;}
function carePaid27561(p,a,need=a?.need){
 const c=a?.care;
 return !!(c&&c.mode==='servicePlayer'&&c.status==='active'&&c.hours===need&&c.country===p.country&&c.city===careCity27561(p));
}
// Напоминание о неоплаченном уходе висит или прочитано («Понятно», срок вышел) — пока денег не хватает, оплату не
// пробуем и пункт не возвращаем (до успешной оплаты).
function noteWait27561(pid){return st27561r().notes.find(n=>n.person===pid&&(n.kind||'pay')==='pay'&&(n.status==='open'||n.status==='seen'))||null;}
function noteOpen27561(pid,kind='pay'){return st27561r().notes.find(n=>n.person===pid&&(n.kind||'pay')===kind&&n.status==='open')||null;}
// Что спишет ближайший месяц за человека в режиме «всегда оплачивать» — ровно то, что поставит месяц (elderPay27561) и
// спишет aging58: действующая договорённость на нынешние часы — её цена; иначе новая цена; потребности нет — 0
// (договорённость снимается); не хватает денег, а напоминание уже было — 0 (оплату не пробуем).
function payFee27561(p){
 if(!p?.alive||p.elder27561?.mode!=='pay'||!elderOk27561(p))return 0;
 const need=need27561(p);if(!(need>0))return 0;
 const a=p.aging58;
 if(carePaid27561(p,a,need))return localAmount16(a.care.fee,a.care.country);
 const fee=localAmount16(feeAt27561(p,need),p.country);
 if(noteWait27561(p.id)&&expenseAvailable231()<fee)return 0;
 return fee;
}
// Сколько сверх того, что уже видит строка «Уход за родными» (aging58: действующие договорённости «за ваш счёт»).
function payDelta27561(){
 if(!s?.people||s.dead||s.age<18)return 0;
 let d=0;
 for(const p of s.people){
  if(!p?.alive||p.elder27561?.mode!=='pay')continue;
  const a=p.aging58,c=a?.care,counted=c&&c.mode==='servicePlayer'&&c.status==='active'?localAmount16(c.fee,c.country):0;
  d+=payFee27561(p)-counted;
 }
 return d;
}
// Режим «оплачивать»: в начале месяца договорённость за ваш счёт — на нынешние часы (стало хуже — сразу на новые);
// потребность ушла — договорённость снимается, списаний нет (вернётся — оплата сама, по тому же правилу); не хватило
// денег и напоминание уже было — ждём, пока денег хватит.
function elderPay27561(p,a){
 if(!(a.need>0)){if(a.care&&a.care.mode==='servicePlayer')a.care=null;return;}
 if(carePaid27561(p,a))return;
 const fee=elderFee27561(p),t=tick27561();
 if(noteWait27561(p.id)&&expenseAvailable231()<fee)return;
 const was=a.care;
 a.care={mode:'servicePlayer',helper:null,hours:a.need,fee:elderCareFee58(p),country:p.country,city:careCity27561(p),status:'active',until:t+6,lastPaid:was?.mode==='servicePlayer'&&was.lastPaid===t?t:-1,by27561:1};
}
// Режим «сами»: семья договаривается без вас — родственник рядом или помощник за счёт самого человека (как
// «Договориться с родственником» и «Обсудить помощника за счёт близкого»); согласие — по h2752, попытка раз в 3 месяца.
function elderFamily27561(p,a,m){
 if(!(a.need>0))return;
 const t=tick27561(),c=a.care;
 if(c&&c.status==='active'&&c.mode==='relative'&&c.hours===a.need&&(c.until??-1)>=t&&elderCareAvailable58(p,c))return;
 if(c&&c.status==='active'&&c.mode==='serviceSelf'&&c.hours===a.need&&(p.privateCash||0)>=c.fee)return;
 if(c&&(c.mode==='self'||c.mode==='servicePlayer'))a.care=null;
 if(t<(m.next??-1))return;
 m.next=t+3;
 const fee=elderCareFee58(p);
 for(const q of elderHelpers58(p)){
  const ok=h27561('rel|'+p.id+'|'+q.id+'|'+t)<bounded(.3+(q.inner?.trust||50)*.006-(q.inner?.strain||0)*.003,.2,.95);
  if(ok){a.care={mode:'relative',helper:q.id,hours:a.need,fee,country:p.country,city:careCity27561(p),status:'active',until:t+6,lastPaid:-1,by27561:1};return;}
 }
 if((p.privateCash||0)>=fee&&h27561('self|'+p.id+'|'+t)<bounded(.3+(p.inner?.trust||50)*.006-(p.inner?.strain||0)*.003,.2,.95))
  a.care={mode:'serviceSelf',helper:null,hours:a.need,fee,country:p.country,city:careCity27561(p),status:'active',until:t+6,lastPaid:-1,by27561:1};
}
// Резко хуже (часов нужно больше, чем когда-либо с тех пор, как вы решили) — одно окно-просьба. m.need — наибольшая
// потребность с решения: колебания 0↔2 окон не дают.
function worseAsk27561(p,a,m){
 const t=tick27561(),z=generations58();
 if(z.lastNew270===t)return false;
 const label=typeof kinLabel2757==='function'?kinLabel2757(p):p.role,cap=String(label||'').charAt(0).toUpperCase()+String(label||'').slice(1);
 const q={id:id16('elder-request'),person:p.id,status:'offered',created:t,expires:t+6,title:p.name+': стало труднее',worse27561:a.need};
 z.requests.push(q);z.lastNew270=t;a.lastRequest=t;
 m.need=a.need;
 log(q.title,cap+'. Теперь нужно '+a.need+' ч/нед. помощи в быту.'+(m.mode==='pay'?' Помощник за ваш счёт — уже на новые часы: '+money(payFee27561(p)||elderFee27561(p))+'/мес.':' Семья договаривается сама, но вам решили сказать.'),'Семья',true,{kind:'elder58',id:q.id});
 return true;
}
// Режим «сами»: помощи не хватает три месяца подряд (некому помочь, у самого денег нет) — один пункт «Ожидают ответа»
// раз в год: «Имя: помощи в быту не хватает».
function gapMonth27561(p,a,m){
 const t=tick27561();
 if(!(a.need>0)||!(a.uncovered>0)){delete m.gap;return;}
 m.gap??=t;
 if(t-m.gap<3||t-(m.gapNote??-99)<12||noteOpen27561(p.id,'gap'))return;
 m.gapNote=t;
 const st=st27561();
 st.notes.push({id:'eldg27561-'+p.id+'-'+t,person:p.id,kind:'gap',t,status:'open',expires:t+6});
 st.notes=st.notes.slice(-40);
}
if(B27561.elderCareMonth58)elderCareMonth58=function(p,...rest){
 const m=p?.elder27561;
 if(!m||!elderOk27561(p))return B27561.elderCareMonth58.call(this,p,...rest);
 const a=updateAging58(p),t=tick27561();
 m.need??=a.need;
 try{if(m.mode==='pay')elderPay27561(p,a);else elderFamily27561(p,a,m);}catch(e){console.error(e);}
 // Прежние просьбы этого человека не приходят: правило решает за вас; резкое ухудшение — своё окно (worseAsk27561).
 const last=a.lastRequest;a.lastRequest=t;
 let out;
 try{out=B27561.elderCareMonth58.call(this,p,...rest);}finally{a.lastRequest=last;}
 try{
  if(a.need>m.need)worseAsk27561(p,a,m);
  const c=a.care;
  if(m.mode==='pay'){
   // Не хватило денег на помощника — одно напоминание; пока денег нет, оно не возвращается (до успешной оплаты).
   if(c&&c.mode==='servicePlayer'&&c.status==='paused'&&!noteWait27561(p.id)){
    const st=st27561();
    st.notes.push({id:'eld27561-'+p.id+'-'+t,person:p.id,kind:'pay',t,status:'open',expires:t+6});
    st.notes=st.notes.slice(-40);
   }
   if(c&&c.mode==='servicePlayer'&&c.status==='active'&&c.lastPaid===t)
    for(const n of st27561r().notes)if(n.person===p.id&&(n.kind||'pay')==='pay'&&(n.status==='open'||n.status==='seen'))n.status='paid';
  }else gapMonth27561(p,a,m);
 }catch(e){console.error(e);}
 return out;
};
// Месяц: напоминания, чей срок вышел или чей повод ушёл (человек умер, правило снято).
function notesMonth27561(){
 const t=tick27561();
 for(const n of st27561r().notes){
  if(n.status!=='open')continue;
  const p=living(n.person),kind=n.kind||'pay';
  if(!p||p.elder27561?.mode!==(kind==='gap'?'family':'pay'))n.status='closed';
  else if(t>n.expires)n.status=kind==='gap'?'closed':'seen';
 }
}
// Договорённость вручную из окна «… · возраст и помощь»: «Помогать самому», «Остановить помощь» и всё, что не по
// выбранному правилу, — решение снова за вами (просьбы приходят, как раньше); «Нанять помощника» при «оплачивать» и
// родственник или помощник за счёт близкого при «сами» правило не отменяют.
if(typeof setElderCare58==='function'){
 const base=setElderCare58;
 setElderCare58=function(id,mode,...rest){
  const ok=base.call(this,id,mode,...rest);
  try{
   const p=ok&&living(id),m=p?.elder27561;
   if(m&&!(m.mode==='pay'&&mode==='servicePlayer'||m.mode==='family'&&['relative','serviceSelf'].includes(mode))){delete p.elder27561;save();}
   else if(m)m.need=Math.max(m.need??0,agingPerson58(p).need); /* 275.61 по проверке: наибольшая с решения */
  }catch(e){console.error(e);}
  return ok;
 };
}
function elderModeLabel27561(p){
 const m=p?.elder27561;if(!m)return '';
 return m.mode==='pay'?'Уход · оплачиваете · '+money(payFee27561(p)||elderFee27561(p))+'/мес.':'Уход · договариваются сами';
}
function setElderMode27561(id,mode){
 const p=living(id);if(!elderOk27561(p))return false;
 const a=updateAging58(p),t=tick27561();
 if(!mode){
  delete p.elder27561;
  for(const n of st27561().notes)if(n.person===id&&(n.status==='open'||n.status==='seen'))n.status='closed';
  ageNote58(p,'Просьбы о помощи снова приходят вам.');
  save();render();return true;
 }
 if(mode==='pay'){
  if(expenseAvailable231()<elderFee27561(p))return false;
  p.elder27561={mode:'pay',since:t,need:Math.max(a.need,p.elder27561?.need??0)} /* 275.61 по проверке: смена режима не сбрасывает наибольшую потребность */;
  elderPay27561(p,a);
  ageNote58(p,'Вы всегда оплачиваете помощника: '+a.need+' ч/нед.');
 }else{
  p.elder27561={mode:'family',since:t,need:Math.max(a.need,p.elder27561?.need??0)};
  if(a.care&&(a.care.mode==='self'||a.care.mode==='servicePlayer'))a.care=null;
  elderFamily27561(p,a,p.elder27561);
  ageNote58(p,'Помощь в быту семья решает без вас.');
 }
 for(const q of generations58().requests)if(q.person===id&&q.status==='offered'&&!q.teen270)q.status='answered';
 for(const n of st27561().notes)if(n.person===id&&(n.status==='open'||n.status==='seen'))n.status='closed';
 save();render();return true;
}
function elderAskMenu27561(id){
 const p=living(id);if(!elderOk27561(p))return elderMenu58(id);
 const a=updateAging58(p),m=p.elder27561,fee=elderFee27561(p),label=typeof kinLabel2757==='function'?kinLabel2757(p):p.role;
 const cap=String(label||'').charAt(0).toUpperCase()+String(label||'').slice(1);
 const short=expenseAvailable231()<fee;
 const opts=[
  {label:'Пусть всегда договариваются сами',hint:(m?.mode==='family'?'выбрано · ':'')+'Семья и '+given27561(p)+' решают без вас · просьбы больше не приходят',disabled:m?.mode==='family',fn:()=>{setElderMode27561(id,'family');elderMenu58(id);}},
  {label:'Всегда оплачивать уход · '+money(fee)+'/мес.',hint:(m?.mode==='pay'?'выбрано · ':'')+'Помощник за ваш счёт, '+a.need+' ч/нед. · строка «Уход за родными» в «Финансах» · не хватит денег — придёт напоминание',
   disabled:m?.mode==='pay'||short&&m?.mode!=='pay',why:m?.mode==='pay'?'':short?'Не хватает денег на первый месяц':'',fn:()=>{if(setElderMode27561(id,'pay'))elderMenu58(id);else toast('Не хватает денег на первый месяц.');}}
 ];
 if(m)opts.push({label:'Снова спрашивать меня',hint:'Просьбы о помощи будут приходить, как раньше'+(m.mode==='pay'?' · помощник за ваш счёт остаётся, пока вы его не остановите':''),fn:()=>{setElderMode27561(id,null);elderMenu58(id);}});
 opts.push({label:'Назад',fn:()=>elderMenu58(id)});
 show('Больше не спрашивать · '+p.name,cap+'. Как быть, когда понадобится помощь в быту? Если станет резко хуже, вас всё равно спросят ещё раз.',opts);
}
if(B27561.elderMenu58)elderMenu58=function(id,...rest){
 const p=living(id);
 if(!elderOk27561(p))return B27561.elderMenu58.call(this,id,...rest);
 const a=agingPerson58(p),old=show;let done=false;
 const tmp=function(title,text,opts,...more){
  if(!done&&String(title).endsWith(' · возраст и помощь')&&Array.isArray(opts)){
   done=true;
   if(a.need>0||p.elder27561){
    const m=p.elder27561,add=m?{label:elderModeLabel27561(p),hint:'Изменить',fn:()=>elderAskMenu27561(id)}
     :{label:'Больше не спрашивать',hint:'Решить один раз: договариваются сами или вы всегда платите',fn:()=>elderAskMenu27561(id)};
    const i=opts.findIndex(o=>o?.label==='Семья и поколения');
    opts=i>=0?[...opts.slice(0,i),add,...opts.slice(i)]:[...opts,add];
    const w=generations58().requests.find(q=>q.person===id&&q.status==='offered'&&q.worse27561);
    if(m&&w)text='Стало труднее: теперь нужно '+a.need+' ч/нед.'+(m.mode==='pay'?' Помощник за ваш счёт теперь стоит '+money(payFee27561(p)||elderFee27561(p))+'/мес.':' Семья договаривается сама, но вам решили сказать.')+(text?' '+text:'');
   }
  }
  return old.call(this,title,text,opts,...more);
 };
 show=tmp;
 try{return B27561.elderMenu58.call(this,id,...rest);}finally{if(show===tmp)show=old;}
};
// «Финансы» (строка «Уход за родными»), monthlyBudget, прогноз — сумма, которую поставит месяц.
if(B27561.extras27514)extras27514=function(...args){
 const out=B27561.extras27514.apply(this,args);
 try{
  const d=payDelta27561();
  if(Math.abs(d)>=.5){
   const e=out.find(x=>x.id==='elder');
   if(e)e.v=Math.max(0,(typeof fin27514==='function'?fin27514(e.v+d):e.v+d));
   else if(d>=.5)out.push({id:'elder',label:'Уход за родными',v:typeof fin27514==='function'?fin27514(d):d,note:''});
  }
 }catch(e){console.error(e);}
 return out;
};
if(B27561.monthlyBudget)monthlyBudget=function(...args){
 const b=B27561.monthlyBudget.apply(this,args);
 try{const d=payDelta27561();if(b&&Math.abs(d)>=.5){b.cost+=d;if(Number.isFinite(b.free))b.free-=d;}}catch(e){console.error(e);}
 return b;
};
// Пункты «Ожидают ответа»: на помощника не хватило денег («оплачивать») или семья не договорилась («сами»). Только чтение:
// сроки и повод закрывает месяц (notesMonth27561).
function noteItems27561(){
 const out=[];
 if(!s||s.dead)return out;
 const t=tick27561();
 for(const n of st27561r().notes){
  if(n.status!=='open'||t>n.expires)continue;
  const p=living(n.person),gap=n.kind==='gap';
  if(!p||p.elder27561?.mode!==(gap?'family':'pay'))continue;
  const it={ref:{kind:'elder27561',id:n.id},q:n,title:p.name+(gap?': помощи в быту не хватает':': уход не оплачен'),note:gap?'Семья не договорилась':'На помощника не хватило денег',expires:n.expires};
  if(typeof snoozed270==='function'&&snoozed270(it.ref,n))continue;
  out.push(it);
 }
 return out;
}
function noteMenu27561(id){
 const n=st27561r().notes.find(x=>x.id===id),p=n&&living(n.person);
 if(!n||!p||n.status!=='open')return toast('Это уже не актуально.');
 const fee=elderFee27561(p);
 if(n.kind==='gap'){
  const label=typeof kinLabel2757==='function'?kinLabel2757(p):p.role,cap=String(label||'').charAt(0).toUpperCase()+String(label||'').slice(1),short=expenseAvailable231()<fee;
  return show('Помощи в быту не хватает · '+p.name,cap+'. Нужно '+(p.aging58?.need||0)+' ч/нед. помощи в быту, а семья пока не договорилась, кто будет помогать, и своих денег на помощника не хватает.',[
   {label:'Оплатить уход · '+money(fee)+'/мес.',hint:'Помощник за ваш счёт, пока вы не решите иначе · строка «Уход за родными» в «Финансах»',disabled:short,why:short?'Не хватает денег на первый месяц':'',
    fn:()=>{if(setElderMode27561(p.id,'pay'))toast('Помощник за ваш счёт: '+money(fee)+'/мес.');else toast('Не хватает денег на первый месяц.');}},
   {label:'Понятно',hint:'Следующее напоминание — не раньше чем через год',fn:()=>{n.status='closed';save();render();}}
  ]);
 }
 show('Уход не оплачен · '+p.name,'На помощника не хватило денег — договорённость на паузе. Как только денег хватит, оплата продолжится сама: '+money(fee)+'/мес.',[
  {label:'Финансы',fn:()=>financeMenu()},
  {label:'Пусть договариваются сами',hint:'Семья и '+given27561(p)+' решают без вас',fn:()=>{setElderMode27561(p.id,'family');}},
  /* 275.61 по проверке: «Понятно» — пункт не возвращается, пока не пройдёт оплата (тогда новая неудача — новый пункт) */
  {label:'Понятно',hint:'Оплата продолжится сама, когда денег хватит; напоминать снова не будем',fn:()=>{n.status='seen';save();render();}}
 ]);
}
decisionItems24=function(...args){
 const list=B27561.decisionItems24.apply(this,args);
 try{
  const add=noteItems27561();
  if(!Array.isArray(list)||!add.length)return list;
  const i=list.findIndex(x=>x?.ref?.kind==='thought2771');
  return i>=0?[...list.slice(0,i),...add,...list.slice(i)]:[...list,...add];
 }catch(e){console.error(e);return list;}
};
decisionRecord24=function(ref,...a){return ref?.kind==='elder27561'?st27561r().notes.find(n=>n.id===ref.id)||null:B27561.decisionRecord24.call(this,ref,...a);};
decisionActive24=function(ref,...a){return ref?.kind==='elder27561'?noteItems27561().some(i=>i.ref.id===ref.id):B27561.decisionActive24.call(this,ref,...a);};
openDecision24=function(kind,id,...a){return kind==='elder27561'?noteMenu27561(id):B27561.openDecision24.call(this,kind,id,...a);};
if(B27561.topic270)topic270=function(ref,q,...a){return ref?.kind==='elder27561'?'elder27561:'+(q?.person||ref.id):B27561.topic270.call(this,ref,q,...a);};

// Карточка человека: «Уход · …» и «Поговорить о детях» — вариантами окна (раскладывает people2731, в «Ещё»).
if(B27561.personDetail)personDetail=function(id,...rest){
 const p=s?.people?.find(x=>x.id===id);
 if(!p||!p.alive||s.dead)return B27561.personDetail.call(this,id,...rest);
 const add=[];
 if(p.elder27561&&elderOk27561(p))add.push({label:elderModeLabel27561(p),hint:'Изменить',fn:()=>elderAskMenu27561(id)});
 if(noKids27561(p))add.push({label:'Поговорить о детях',hint:'Вы решили: больше детей не будет',fn:()=>kidsTalkMenu27561(id)});
 if(!add.length)return B27561.personDetail.call(this,id,...rest);
 const old=show;let done=false;
 const tmp=function(title,text,opts,...more){
  if(!done&&title===p.name){done=true;opts=[...(opts||[]),...add];}
  return old.call(this,title,text,opts,...more);
 };
 show=tmp;
 try{return B27561.personDetail.call(this,id,...rest);}finally{if(show===tmp)show=old;}
};
// Продолжение жизни: решения прежнего героя об уходе и о детях не переходят.
if(B27561.transformLife274)transformLife274=function(F,...rest){
 const out=B27561.transformLife274.call(this,F,...rest);
 try{
  for(const p of F?.people||[]){
   if(p?.elder27561){if(p.elder27561.mode==='pay'&&p.aging58?.care?.mode==='servicePlayer')p.aging58.care=null;delete p.elder27561;}
   if(p?.noKids27561)delete p.noKids27561;
  }
  if(F&&F.st27561)F.st27561.notes=[];
 }catch(e){console.error(e);}
 return out;
};

// ======================= 3. Питомец: сначала — тот, что уже есть =======================
// Питомец, за которым ребёнок перестал ухаживать (уход числится за ним, но 291 «stopped» или уже на взрослых).
function dropped27561(c){
 if(!c||!s)return null;
 return (s.pets||[]).find(p=>p&&p.alive&&p.care291&&p.care291.child===c.id&&['stopped','parent'].includes(p.care291.status))||null;
}
function redo27561(c){return (s?.pets||[]).find(p=>p&&p.alive&&p.care291?.child===c.id&&p.care291.redo27561&&!p.care291.redo27561.done)||null;}
// Когда ребёнок последний раз просил питомца (просьба или её возвращение).
function lastPetAsk27561(c){
 let m=-1e9;
 try{for(const q of childhood55().requests||[])if(q&&q.person===c.id&&q.kind==='pet')m=Math.max(m,q.back27561??-1e9,q.created??-1e9);}catch(e){}
 return m;
}
/* 275.61 по проверке: ребёнок, бросивший уход за своим питомцем, всё же просит нового — редко, не чаще раза в год (так
   и было у владелицы: дочь просила вторую собаку, хотя уговор с первой не выдержала); первый ответ — «Сначала — свой
   питомец». Не просит: пока идёт уговор «сначала — свой» и до 16 лет после невыдержанного. Приносить — не приносит. */
function petBlocked27561(c){
 if(!c)return false;
 if(redo27561(c))return true;
 if(st27561r().noAsk[c.id]&&(c.age??0)<16)return true;
 return !!dropped27561(c)&&tick27561()-lastPetAsk27561(c)<12;
}
function bringBlocked27561(c){
 if(!c)return false;
 if(dropped27561(c)||redo27561(c))return true;
 return !!st27561r().noAsk[c.id]&&(c.age??0)<16;
}
if(B27561.childKinds55)childKinds55=function(p,...rest){
 const k=B27561.childKinds55.call(this,p,...rest);
 try{if(Array.isArray(k)&&k.includes('pet')&&petBlocked27561(p))return k.filter(x=>x!=='pet');}catch(e){console.error(e);}
 return k;
};
if(B27561.bringMonth291)bringMonth291=function(st,...rest){
 const t=tick27561(),keep=[];
 try{
  for(const c of (s.people||[]).filter(p=>p&&p.alive&&p.age<18&&typeof ownChild53==='function'&&ownChild53(p)))
   if(bringBlocked27561(c)){keep.push([c.id,st.bring[c.id]]);st.bring[c.id]=t;}
 }catch(e){console.error(e);}
 try{return B27561.bringMonth291.call(this,st,...rest);}
 finally{for(const [id,v] of keep){if(st.bring[id]!==t)continue;if(v===undefined)delete st.bring[id];else st.bring[id]=v;}}
};
function redoChance27561(c,pet){
 try{const k=keepChance291(c,pet,{...pet.care291,checks:Math.max(1,pet.care291.checks||0),insist:pet.care291.insist||0});return Math.round(k*k*20)/20;}catch(e){return .5;}
}
function firstCare27561(qid){
 const q=childhood55().requests.find(x=>x.id===qid),c=q&&living(q.person),pet=c&&dropped27561(c);
 if(!q||!childRequestActive55(q)||!pet)return false;
 const t=tick27561(),cc=pet.care291;
 cc.status='ok';cc.check=t+(pets291N.check||3);cc.answered=t;cc.redo27561={since:t,until:t+6,req:q.id,kind:q.petKind};
 delete cc.until;delete cc.expires;
 q.status='answered';q.choice='first27561';q.answered=t;
 rel(c,{trust:1});
 childNote55(c,'Уговор: сначала — свой питомец, '+pet.name+'. Полгода снова ухаживает '+g27561(c,'сам','сама')+', потом поговорим о новом.');
 save();render();return true;
}
function firstOpt27561(q,c,pet){
 const ch=redoChance27561(c,pet);
 /* 275.61 по проверке: кличка — в именительном, без «ты» вне «ёлочек» */
 return {label:'Сначала — свой питомец · '+pet.name,hint:'Полгода снова ухаживает '+g27561(c,'сам','сама')+': проверка раз в три месяца, шанс выдержать — около '+Math.round(ch*100)+'%. Потом к просьбе можно вернуться',
  fn:()=>firstCare27561(q.id)};
}
// Месяц: уговор «сначала — свой» выдержан или нет.
function redoMonth27561(){
 const t=tick27561();
 for(const pet of s.pets||[]){
  const cc=pet?.care291,r=cc?.redo27561;if(!r||r.done)continue;
  const c=living(cc.child);
  if(!c||!pet.alive||c.age>=18||cc.status==='ended'){r.done='void';continue;}
  if(cc.status==='stopped'||cc.status==='parent'){
   r.done='failed';r.at=t;st27561().noAsk[c.id]=t;
   childNote55(c,'Уговор не выдержан: '+pet.name+' опять на взрослых. О новом питомце '+g27561(c,'он','она')+' больше не просит.');
   continue;
  }
  if(t>=r.until&&cc.status==='ok'){
   r.done='kept';r.at=t;
   childNote55(c,'Полгода '+g27561(c,'сам','сама')+' ухаживает — '+pet.name+'. Можно вернуться к просьбе.');
   const z=childhood55(),q=z.requests.find(x=>x.id===r.req);
   if(q&&!z.requests.some(x=>x.person===c.id&&x.status==='offered')&&childLocal55(c)){
    q.status='offered';q.created=t;q.expires=t+3;q.back27561=t;delete q.choice;delete q.answered;
    /* 275.61 по проверке: своя запись (класс «ответ», director277-data.js), а не заголовок просьбы — тот рутина */
    log('Снова просит · '+c.name,'Уговор выдержан: полгода '+g27561(c,'сам','сама')+' ухаживает за своим питомцем — '+pet.name+'. Просьба о новом снова ждёт ответа.','Дети',false,{kind:'child55',id:q.id});
   }
  }
 }
}

// ======================= 4. Порог оценок в уговорах =======================
const draft27561={};let cur27561=null;
function grades27561(p){return Math.round(p?.school?.grades??0);}
function thr27561(g,d){return Math.min(95,Math.max(50,Math.round(g)+d));}
function months27561(need){return need<=6?3:need<=11?4:need<=16?6:8;}
// Секция: неделя, с которой kidCheck27526 ставит паузу при любых оценках (перегрузка или усталость к порогу «оценок»).
function worn27561(p,add){
 let w=null;try{w=childWeek27526(p,add?{add}:{});}catch(e){}
 if(!w)return null;
 if(w.base<0)return {over:true};
 const max=week27526?.gradesTired??80;
 return w.eq>=max?{eq:Math.round(w.eq)}:null;
}
function wornText27561(x){return 'секция, скорее всего, встанет на паузу: '+(x.over?'неделя не сходится':'ребёнок будет выматываться (усталость к '+x.eq+'/100)');}
function chance27561(p,need,add,club){
 /* 275.61 по проверке: у секции неделя, которая не сходится, — пауза при любых оценках; шанс по той же оценке — минимум */
 if(club&&worn27561(p,add))return .08;
 let w=null;try{w=childWeek27526(p,add?{add}:{});}catch(e){}
 let c=1-.045*Math.max(0,need);
 if(w){if(w.base<0)c-=.25;else if(w.eq>=80)c-=.15;else if(w.eq>=60)c-=.07;}
 if((p.age??10)<8)c-=.05;
 return Math.round(Math.max(.08,Math.min(.9,c))*20)/20;
}
function pct27561(x){return 'около '+Math.round(x*100)+'%';}
function chanceText27561(p,ch,add,club){const x=club?worn27561(p,add):null;return 'шанс справиться — '+pct27561(ch)+(x?': '+wornText27561(x):'');}
function dOf27561(id){const d=draft27561[id];return [5,10,15].includes(d)?d:10;}
function monthN27561(t){try{return typeof monthNom27526==='function'?monthNom27526(t):month273(t,{});}catch(e){return '';}}
// Варианты порога: «на 5 выше нынешних · 53», «на 10 выше · 58», «на 15 выше · 63» (одинаковые после 50/95 — один раз).
function thrOpts27561(p,id,add,reopen,club){
 const g=grades27561(p),cur=thr27561(g,dOf27561(id)),seen=new Set(),out=[];
 for(const d of [5,10,15]){
  const n=thr27561(g,d);if(seen.has(n))continue;seen.add(n);
  const need=Math.max(0,n-g),M=months27561(need),ch=chance27561(p,need,add,club);
  out.push({label:'Порог · '+(n-g===d?(d===5?'на 5 выше нынешних':'на '+d+' выше')+' · '+n:'не ниже '+n),
   hint:(n===cur?'выбрано · ':'')+'проверка — '+monthN27561(tick27561()+M)+' · '+chanceText27561(p,ch,add,club),thr27561:true,on27561:n===cur,
   fn:()=>{draft27561[id]=d;reopen();}});
 }
 return out.length>1?out:[];
}
// План: при согласии решается (h2752), подтянет ли ребёнок оценки; каждый месяц до проверки — шаг к порогу.
function plan27561(p,v,min,due,key){
 const t=tick27561();
 if(v.due===due)return v;
 const g=grades27561(p),need=Math.max(0,min-g),M=Math.max(1,due-t);
 const first=v.due==null&&Number.isFinite(v.chance);
 v.chance=first?v.chance:chance27561(p,need,null,!!v.club);
 v.due=due;v.need=need;v.M=M;
 v.ok=h27561('try|'+key+'|'+due)<v.chance;
 v.step=v.ok?(need>0?Math.ceil(need/M)+1:1):Math.floor(need*.4/M);
 return v;
}
function stepGrades27561(p,v,min){
 const t=tick27561();
 if(v.last===t||!p.school||!Number.isFinite(p.school.grades))return;
 v.last=t;
 if(!(v.step>0))return;
 if(v.ok&&p.school.grades>=min+1)return;
 p.school.grades=Math.max(0,Math.min(100,p.school.grades+v.step));
}
/* 275.61 по проверке: квартальный итог школы (gradeTerm, ±6 случайно) не перечёркивает план: подтянет — оценки после
   итога не ниже порога; не подтянет (а подтягивать было что) — ниже порога. Так шанс на кнопке ≈ тому, что выходит. */
function planFix27561(p){
 const t=tick27561();
 if(!p?.alive||!p.school||!Number.isFinite(p.school.grades))return;
 const fix=(v,min)=>{
  if(!v||!Number.isFinite(min))return;
  if(v.ok&&p.school.grades<min)p.school.grades=Math.min(100,min+1);
  else if(!v.ok&&v.need>0&&p.school.grades>=min)p.school.grades=Math.max(0,min-1);
 };
 for(const m of p.child55?.clubs||[]){
  const k=m.cond27526;
  if(!k||k.kind!=='grades'||k.done||!k.v27561||m.status!=='active'||t>k.check)continue;
  fix(plan27561(p,k.v27561,k.min,k.check,'club|'+m.id),k.min);
 }
 for(const pr of (typeof st291==='function'?st291()?.promises:null)||[]){
  if(pr.child!==p.id||pr.status!=='active'||pr.passed||!pr.v27561||t>pr.due)continue;
  fix(plan27561(p,pr.v27561,pr.min,pr.due,'pet|'+pr.id),pr.min);
 }
}
if(typeof gradeTerm==='function'){
 const base=gradeTerm;
 gradeTerm=function(a,personId,kind,...rest){
  const out=base.call(this,a,personId,kind,...rest);
  try{if(kind==='school'&&personId!=='self'&&s&&!s.dead){const p=living(personId);if(p&&p.school===a&&p.age<18)planFix27561(p);}}catch(e){console.error(e);}
  return out;
 };
}
function effortMonth27561(){
 const t=tick27561();
 for(const p of s.people||[]){
  if(!p?.alive||p.age>=18||!p.school||typeof ownChild53!=='function'||!ownChild53(p))continue;
  for(const m of p.child55?.clubs||[]){
   const k=m.cond27526;
   if(!k||k.kind!=='grades'||k.done||!k.v27561||m.status!=='active'||t>k.check)continue;
   stepGrades27561(p,plan27561(p,k.v27561,k.min,k.check,'club|'+m.id),k.min);
  }
  for(const pr of (typeof st291==='function'?st291()?.promises:null)||[]){
   if(pr.child!==p.id||pr.status!=='active'||pr.passed||!pr.v27561||t>pr.due)continue;
   stepGrades27561(p,plan27561(p,pr.v27561,pr.min,pr.due,'pet|'+pr.id),pr.min);
  }
 }
}
// Секция (275.26).
if(B27561.kidGradesMin27526)kidGradesMin27526=function(p,...rest){
 if(!p?.school)return B27561.kidGradesMin27526.call(this,p,...rest);
 return thr27561(grades27561(p),dOf27561(cur27561));
};
if(B27561.clubRequestMenu27526)clubRequestMenu27526=function(q,...rest){
 const prev=cur27561;cur27561=q?.id||null;
 const p=q&&living(q.person),old=show;let done=false;
 const tmp=function(title,text,opts,...more){
  if(!done&&Array.isArray(opts)&&p?.school){
   done=true;
   const i=opts.findIndex(o=>/^Согласиться с условием · оценки не ниже/.test(String(o?.label||'')));
   if(i>=0){
    const g=grades27561(p),min=thr27561(g,dOf27561(q.id)),need=Math.max(0,min-g),M=months27561(need),ch=chance27561(p,need,q.type,true);
    const W=week27526,o=opts[i],after=(()=>{try{return clubFit27526(p,q.type).after;}catch(e){return null;}})();
    const tail=String(o.hint||'').split(' · с ней усталость')[1];
    const hint='Сейчас '+g+'/100. Подтянуть до '+min+': первая проверка — '+monthN27561(tick27561()+M)+', '+chanceText27561(p,ch,q.type,true)+
     '; потом раз в три месяца весь год: оценки ниже '+min+' или ребёнок выматывается (усталость '+W.gradesTired+'/100 и выше) — секция на паузе'+
     (tail!=null?' · с ней усталость'+tail:after?' · с ней усталость пойдёт к '+Math.round(after.eq)+'/100':'');
    opts=[...opts.slice(0,i),{...o,hint},...thrOpts27561(p,q.id,q.type,()=>childRequestMenu55(q.id),true),...opts.slice(i+1)];
   }
  }
  return old.call(this,title,text,opts,...more);
 };
 show=tmp;
 try{return B27561.clubRequestMenu27526.call(this,q,...rest);}finally{cur27561=prev;if(show===tmp)show=old;}
};
if(B27561.acceptCond27526)acceptCond27526=function(id,kind,...rest){
 const prev=cur27561;cur27561=id;
 const q=typeof kidRequest27526==='function'?kidRequest27526(id):null,p=q&&living(q.person),g=p?.school?grades27561(p):null;
 let ok;
 try{ok=B27561.acceptCond27526.call(this,id,kind,...rest);}finally{cur27561=prev;}
 try{
  if(ok&&kind==='grades'&&p){
   const m=childState55(p).clubs.find(x=>x.type===q.type&&x.status==='active'),k=m?.cond27526;
   if(k&&k.kind==='grades'){
    const need=Math.max(0,k.min-g),M=months27561(need),t=tick27561();
    k.check=t+M;k.v27561={d:dOf27561(id),chance:chance27561(p,need,null,true),from:g,club:1};
    const h=childState55(p).history,last=h[h.length-1];
    if(last&&last.tick===t&&/^Договорились о «/.test(last.text))last.text='Договорились о «'+kidClubName27526(q.type)+'»: подтянуть оценки до '+k.min+' к первой проверке ('+monthN27561(k.check)+') и дальше не опускать.';
   }
  }
 }catch(e){console.error(e);}
 return ok;
};
// Питомец (291).
if(B27561.promiseMin291)promiseMin291=function(c,...rest){
 if(!c?.school)return B27561.promiseMin291.call(this,c,...rest);
 return thr27561(grades27561(c),dOf27561(cur27561));
};
if(typeof pets291T==='object'&&pets291T?.promise){
 pets291T.promise.okText='{C} {подтянул|подтянула} оценки: {g}/100 — не ниже {n}, как договаривались. Теперь очередь за вами: обещали {X}.';
 pets291T.promise.retryNote='Ещё одна попытка: оценки не ниже {n}.';
}
if(B27561.kidPetOpts291)kidPetOpts291=function(q,opts,...rest){
 const prev=cur27561;cur27561=q?.id||null;
 let out;
 try{out=B27561.kidPetOpts291.call(this,q,opts,...rest);}finally{cur27561=prev;}
 try{
  const c=q&&living(q.person);
  if(!c||!Array.isArray(out))return out;
  const i=out.findIndex(o=>/^Согласиться с условием · оценки не ниже/.test(String(o?.label||'')));
  if(i>=0&&c.school){
   const g=grades27561(c),n=thr27561(g,dOf27561(q.id)),need=Math.max(0,n-g),M=months27561(need),ch=chance27561(c,need);
   const T=pets291T.promise,F=forms291(q.petKind);
   out=[...out.slice(0,i),{...out[i],label:'Согласиться с условием · оценки не ниже '+n,
    hint:fill291(T.hint,{g,n,m:monthN27561(tick27561()+M),...F})+' · шанс справиться — '+pct27561(ch)},
    ...thrOpts27561(c,q.id,null,()=>childRequestMenu55(q.id)),...out.slice(i+1)];
  }
  const pet=dropped27561(c);
  if(pet)out=[firstOpt27561(q,c,pet),...out];
 }catch(e){console.error(e);}
 return out;
};
if(B27561.promise291)promise291=function(id,...rest){
 const prev=cur27561;cur27561=id;
 let ok;
 try{ok=B27561.promise291.call(this,id,...rest);}finally{cur27561=prev;}
 try{
  const pr=ok&&st291().promises.at(-1),c=pr&&living(pr.child);
  if(pr&&c&&pr.request===id){
   const t=tick27561(),need=Math.max(0,pr.min-(pr.from??grades27561(c))),M=months27561(need);
   pr.due=t+M;pr.v27561={d:dOf27561(id),chance:chance27561(c,need),from:pr.from};
   const h=childState55(c).history,last=h[h.length-1];
   if(last&&last.tick===t&&/^Договорились: /.test(last.text)){
    const F=forms291(pr.kind);
    last.text='Договорились: подтянуть оценки до '+pr.min+' — проверка '+(typeof inMonth273==='function'?inMonth273(pr.due):monthN27561(pr.due))+'. Получится — заведём '+F.X+'.';
   }
  }
 }catch(e){console.error(e);}
 return ok;
};

// Месяц: шаг оценок по уговорам (до проверок месяца), потом — уговоры «сначала — свой» (после ухода 291).
autonomousMonth=function(...args){
 try{if(s&&!s.dead)effortMonth27561();}catch(e){console.error(e);}
 const out=B27561.autonomousMonth.apply(this,args);
 try{if(s&&!s.dead)redoMonth27561();}catch(e){console.error(e);}
 try{if(s&&!s.dead){notesMonth27561();splitKids27561();}}catch(e){console.error(e);}
 return out;
};

// ======================= 5. «Вложить деньги в дело» в карточке дела =======================
function depositAmounts27561(b){
 let hl={debt:0};try{hl=bzH272(b)||hl;}catch(e){}
 const h=b.history?.at(-1);
 let mc=Math.round(h?.costs||0);
 if(!(mc>0))try{mc=Math.round(enterpriseRent157(b));}catch(e){}
 mc=Math.max(1,mc||1);
 const debt=Math.max(0,Math.round(hl.debt||0));
 return [...new Set([debt+mc,debt+mc*3,debt+mc*6].map(x=>Math.max(1,Math.round(x))))].map((a,i)=>({a,w:i===0?'месяц расходов':i===1?'три месяца расходов':'полгода расходов',debt}));
}
function backCard27561(b){if(typeof selectEnterprise168==='function'&&s.enterprise152?.id!==b.id)selectEnterprise168(b.id);enterpriseMenu152();}
function depositMenu27561(id){
 const b=bzById272(id);if(!b)return;
 const rate=fxRate86(b.country),list=depositAmounts27561(b),opts=[];
 for(const x of list)opts.push({label:'Внести '+bzMoney272(b,x.a),hint:(x.debt?'долг и ':'')+x.w+' · у вас '+money(s.cash),disabled:s.cash<x.a*rate,why:s.cash<x.a*rate?'Не хватает личных денег':'',
  fn:()=>{if(bzDeposit272(b.id,x.a))backCard27561(b);else toast('Не хватает личных денег.');}});
 const all=Math.floor(s.cash/rate);
 if(all>=1&&all<list[0].a)opts.push({label:'Внести всё, что есть · '+bzMoney272(b,all),hint:'личный счёт опустеет',fn:()=>{if(bzDeposit272(b.id,all))backCard27561(b);}});
 opts.push({label:'Рассмотреть личный кредит',fn:financeMenu},{label:'Назад',fn:()=>backCard27561(b)});
 show('Вложить деньги в дело',b.title+' · на счёте дела — '+bzMoney272(b,b.cash)+'. Личные деньги — '+money(s.cash)+'. Если для этого взять личный кредит, долг останется вашим даже после закрытия дела.',opts);
}
function depositOpt27561(b){
 const none=!(s.cash>=fxRate86(b.country));
 return {label:'Вложить деньги в дело',hint:'Из личных денег на счёт дела · у вас '+money(Math.max(0,s.cash)),disabled:none,why:none?'Личных денег нет':'',fn:()=>depositMenu27561(b.id)};
}
if(B27561.bzCardOpts272)bzCardOpts272=function(b,opts,...rest){
 const out=B27561.bzCardOpts272.call(this,b,opts,...rest);
 try{
  if(b&&b.status==='active'&&Array.isArray(out)&&!out.some(o=>o?.label==='Вложить деньги в дело')){
   const i=out.findIndex(o=>o&&/^(Перевести остаток сверх резерва себе|Мои предприятия и сети|Все предприятия|Назад)$/.test(o.label));
   const add=depositOpt27561(b);
   return i>=0?[...out.slice(0,i),add,...out.slice(i)]:[...out,add];
  }
 }catch(e){console.error(e);}
 return out;
};

// ======================= 6. «Отпуск дома» — свои записи =======================
function stayTrip27561(status,test){
 const list=typeof travel52==='function'?travel52().trips:[];
 for(let i=list.length-1;i>=0;i--){const t=list[i];if(t?.stayHome86&&t.status===status&&test(t))return t;}
 return null;
}
log=function(title,text,...rest){
 try{
  if(title==='Вы отправились в поездку'){
   const t=stayTrip27561('away',t=>t.departed===tick27561());
   if(t){title='Отпуск дома';text=t.days+' дн. без дороги и чемоданов: никуда не едете, отдыхаете у себя.';}
  }else if(title==='Общая поездка'){
   // Отпуск дома без состава (party53 []): «воспоминание осталось у всех участников» — не о чем.
   if(stayTrip27561('completed',t=>t.closed===tick27561()&&t.memoriesDone53&&!(t.memories53||[]).length))return;
  }else if(title==='Поездка осталась в памяти'){
   const t=stayTrip27561('completed',t=>t.closed===tick27561());
   if(t){
    const r=t.recovery||0,head=t.city+' · '+t.days+' дн. ';
    /* 275.61 по проверке: середина записи — как у прежней (самочувствие tripIllEnd2753, если было), состав — как trip27521 */
    let mid=String(text||'');
    if(mid.startsWith(head))mid=mid.slice(head.length);
    mid=mid.replace(/\s*(Вы и .+ привезли общие воспоминания\.|Вы вернулись к своим делам\.)$/,'').trim();
    if(!mid||mid==='Усталость снизилась на '+r+'.')mid=r>0?'Усталость снизилась на '+r+'.':'Отдохнуть толком не вышло.';
    let mates=[];try{mates=typeof tripMates27521==='function'?tripMates27521(t):[t.companion&&living(t.companion)].filter(Boolean);}catch(e){}
    const names=mates.map(p=>typeof named27521==='function'?named27521(p):p.name);
    title='Отпуск закончился';
    text=t.days+' дн. дома. '+mid+' '+(names.length===1&&mates[0]?.id===t.companion?'Вы и '+mates[0].name+' побыли вместе.':names.length?'Вместе с вами отдыхали: '+names.join(', ')+'.':'Пора возвращаться к делам.');
   }
  }
 }catch(e){console.error(e);}
 return B27561.log.call(this,title,text,...rest);
};

// ======================= 7. Экран: порог оценок — отдельной группой =======================
/* 275.61 по проверке: три «Порог · …» на телефоне выглядели как ещё три ответа. Теперь это группа «Порог оценок» —
   маленькие кнопки в ряд, выбранная отмечена (aria-pressed); срок и шанс выбранного — в подсказке «Согласиться с
   условием · оценки не ниже N» над группой (у порогов подсказка остаётся в разметке, но не видна). Подписи и порядок
   вариантов (choose(i)) не меняются. */
function thrGroup27561(opts){
 const vis=(opts||[]).filter(o=>o&&!o.hidden);
 if(!vis.some(o=>o.thr27561))return;
 const d=document.getElementById('modal');if(!d)return;
 const idx=[];vis.forEach((o,i)=>{if(o.thr27561)idx.push(i);});
 const btns=idx.map(i=>d.querySelector('button[onclick="choose('+i+')"]')).filter(Boolean);
 if(btns.length<2)return;
 const box=document.createElement('div');box.className='thr27561';box.setAttribute('role','group');box.setAttribute('aria-label','Порог оценок');
 const cap=document.createElement('div');cap.className='thr27561-cap';cap.textContent='Порог оценок';
 const row=document.createElement('div');row.className='thr27561-row';
 btns[0].before(box);box.append(cap,row);
 btns.forEach((b,j)=>{const o=vis[idx[j]];b.setAttribute('aria-pressed',o.on27561?'true':'false');if(o.hint)b.title=String(o.hint).replace(/^выбрано · /,'');row.appendChild(b);});
}
{
 const show0=show;
 show=function(title,text,opts,...rest){
  const out=show0.call(this,title,text,opts,...rest);
  try{if(Array.isArray(opts)&&opts.some(o=>o?.thr27561))thrGroup27561(opts);}catch(e){console.error(e);}
  return out;
 };
}
try{
 const css=document.createElement('style');
 css.textContent='#modal .thr27561{margin:0 0 4px}#modal .thr27561-cap{font-size:10px;text-transform:uppercase;letter-spacing:1.5px;color:var(--muted);font-weight:600;margin:2px 0 6px}'+
  '#modal .thr27561-row{display:flex;flex-wrap:wrap;gap:6px}'+
  '#modal .thr27561-row button{flex:0 1 auto;width:auto;padding:5px 10px;font-size:12px;line-height:1.4;border-style:dashed;border-radius:14px}'+
  '#modal .thr27561-row button small{display:none}'+
  '#modal .thr27561-row button[aria-pressed="true"]{border-style:solid;border-color:var(--ink);background:var(--soft);font-weight:600}'+'#modal .thr27561-row{margin-bottom:4px}';
 document.head.appendChild(css);
}catch(e){}
