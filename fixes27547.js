'use strict';
/* Сборка 275.47 — две жалобы владелицы о партнёре (CHANGES-275.txt, раздел 275.47). Подключается последним перед
   bootstrap61.js (после fixes27546.js), тексты — fixes27547-data.js; точечная правка social68.js (порог напряжения
   для развода в autonomousMonth) помечена «275.47».
   1. Ещё один ребёнок. Инициатива партнёра 'children' (social68) и годовой разговор npcChildren (chapter.js,
      parenthood65.js) — только если общих живых детей меньше, чем партнёр хочет (`wantKids27547`: prefs2772(P).kids
      при «Характер · влияет»; иначе по childrenWish — число, 'yes' → предел страны familyMean274, 'later' → тот же
      предел), не во время пути к ребёнку (kidsBusy2772: беременность, подготовка, лечение, 275.19), не пока младшему
      общему ребёнку нет года, не с 45 лет у женщины в паре и 50 у мужчины (kidsAgeOver2772), не при напряжении выше 60.
      Кулдаун прежний (36 мес., social68). При общих детях подпись «… предлагает подумать о ещё одном ребёнке»
      (q.more27547), в окне — реплика; npcChildren — тем же текстом.
   2. Причина расставания. Обёртка `rel` записывает рост напряжения у партнёра (роль 'Партнер') с причиной в
      `p.why27547` ([тик, причина, сколько], год): причина — из контекста вызова (`cause27547`: функции месяца и года,
      окно, на которое отвечают, — по q.type). Главная за год — `mainWhy27547(P)`; нет записей — по тому, что игра
      хранит (несовпадение о детях, разные города, давно не виделись, черты). Окно «… хочет обсудить развод /
      расставание» и запись о нём начинаются репликой партнёра по причине (`partnerWhy27547`), «… уходит» (chapter.js) —
      тоже. Пока вы ждёте общего ребёнка и первый год после его рождения партнёр развод не предлагает, кроме измены за
      год (`affair`) и напряжения от 85, — тогда в окне это сказано (`partnerPause27547`). При общих несовершеннолетних
      детях порог напряжения для предложения — 70 (1–2 ребёнка) и 75 (3 и больше), у конфликтного или импульсивного
      партнёра (при «Характер · влияет») — прежние 60 (`divorceAt27547`).
   Случайные числа игры не тратятся (выбор реплики — h2752). */

const fixes27547Base={
 rel:typeof rel==='function'?rel:null,
 choose:typeof choose==='function'?choose:null,
 finishTask:typeof finishTask==='function'?finishTask:null,
 annualLife:typeof annualLife==='function'?annualLife:null,
 queueOnce:typeof queueOnce==='function'?queueOnce:null,
 resolvePending:typeof resolvePending==='function'?resolvePending:null,
 initiativeWhy68:typeof initiativeWhy68==='function'?initiativeWhy68:null,
 offerInitiative68:typeof offerInitiative68==='function'?offerInitiative68:null,
 initiativeMenu68:typeof initiativeMenu68==='function'?initiativeMenu68:null,
 decisionItems24:typeof decisionItems24==='function'?decisionItems24:null
};

function tick27547(){return s?.clock?.ticks??0;}
function h27547(key){return typeof h2752==='function'?h2752('27547|'+key):.5;}
function given27547(p){return typeof given27536==='function'?given27536(p):String(p?.name||'').split(/\s+/)[0];}
// {м|ж} — по полу партнёра, <м|ж> — по полу героя, {N} — личное имя.
function fill27547(text,p){
 const pf=p?.gender==='f',hf=s?.gender==='f';
 return String(text||'').replace(/\{N\}/g,given27547(p)).replace(/\{([^{}|]*)\|([^{}|]*)\}/g,(m,a,b)=>pf?b:a).replace(/<([^<>|]*)\|([^<>|]*)>/g,(m,a,b)=>hf?b:a);
}
function quote27547(reply,p){const r=fill27547(reply,p);return given27547(p)+': '+r+(/[?!…]»$/.test(r)?'':'.');}

// ---------- Дети пары ----------
function kidsOf27547(P){
 if(!P||!s)return [];
 return (s.people||[]).filter(c=>c&&c.alive!==false&&['Сын','Дочь','Ребенок'].includes(c.role)&&(typeof ownChild53!=='function'||ownChild53(c))
  &&[...(c.bio27?.parents||[]),...(c.birth49?.parents||[]),...(c.nameParents256||[])].includes(P.id));
}
function bornAt27547(c){
 if(typeof birthTick27511==='function')try{return birthTick27511(c);}catch(e){}
 return tick27547()-(c.age||0)*12;
}
// Сколько месяцев младшему общему ребёнку; null — общих детей нет.
function youngest27547(P){
 const t=tick27547();let m=null;
 for(const c of kidsOf27547(P)){const a=t-bornAt27547(c);if(m==null||a<m)m=a;}
 return m;
}
function limit27547(P){
 const cc=typeof ccOf2772==='function'?ccOf2772(P):(P.country||s.country);
 const M=(typeof familyMean274!=='undefined'&&familyMean274[cc])||2;
 return Math.max(2,Math.ceil(M));
}
// Сколько детей партнёр хочет. {n, later}. Характер включён и число есть — оно; иначе — по childrenWish.
function wantKids27547(P){
 const on=typeof traitsOn2772==='function'&&traitsOn2772();
 if(on&&typeof prefs2772==='function'){
  const k=prefs2772(P)?.kids;
  if(typeof k==='number'&&Number.isFinite(k))return {n:k,later:false};
 }
 const w=P?.childrenWish;
 if(typeof w==='number'&&Number.isFinite(w))return {n:w,later:false};
 if(w==='no')return {n:0,later:false};
 if(w==='yes')return {n:limit27547(P),later:false};
 return {n:limit27547(P),later:true};
}
// Ждёте общего ребёнка: беременность или усыновление (familyLife.birth), попытка (childPending), неожиданная беременность.
function expecting27547(P){
 if(!P||!s)return false;
 const b=s.familyLife?.birth;
 if(b&&b.parentId===P.id)return true;
 if(s.flags?.childPending&&s.flags.childPending.partnerId===P.id)return true;
 return (s.pending||[]).some(q=>q?.type==='unexpectedPregnancy'&&q.id===P.id);
}
// Почему партнёр сейчас не предлагает (ещё одного) ребёнка; '' — может.
function kidsWhy27547(P){
 if(!P)return 'Недоступно';
 if(typeof kidsBusy2772==='function'&&kidsBusy2772())return 'Вы уже идёте к ребёнку';
 if(expecting27547(P))return 'Вы уже ждёте ребёнка';
 if(typeof kidsAgeOver2772==='function'&&(kidsAgeOver2772(s)||kidsAgeOver2772(P)))return 'Поздно для ещё одного ребёнка';
 if((P.inner?.strain||0)>60)return 'Сейчас не до этого';
 const n=kidsOf27547(P).length,w=wantKids27547(P);
 if(w.n<=n)return 'Детей столько, сколько хочется';
 const y=youngest27547(P);
 if(y!=null&&y<12)return 'Младшему ещё нет года';
 return '';
}

// ---------- Учёт причин напряжения ----------
const order27547=['affair','kids','money','habit','jealous','work','apart','home','traits','cold'];
// Окно, на которое отвечают (s.pending[0].type), → причина.
const pendingCause27547={
 kidsTalk2772:'kids',npcChildren:'kids',unexpectedPregnancy:'kids',
 jealous2772:'jealous',jealousTrip2772:'jealous',
 workaholic2772:'work',distance:'work',npcProject:'work',
 impulse2772:'money',gift2772:'money',loan2772:'money',
 grudge2772:'traits',homebody2772:'traits',fickle2772:'traits',conservative2772:'traits',
 npcMove:'apart',move:'apart',familyMove:'apart',
 intimacy:'cold',npcFamily:'home',petPair2772:'home',rentScene:'home',
 concern261:'habit'
};
const eventCause27547={E0052:'home'};
const ctx27547=[];
let quarrel27547=false;
function withCause27547(c,fn,self,args){ctx27547.push(c);try{return fn.apply(self,args);}finally{ctx27547.pop();}}
function causeNow27547(delta,p){
 const top=ctx27547[ctx27547.length-1];
 if(!top)return 'other';
 try{const c=typeof top==='function'?top(delta,p):top;return c||'other';}catch(e){return 'other';}
}
// Записать рост напряжения: c — причина или {причина: вес} (делится по весам).
function note27547(p,c,d){
 if(!p||!(d>0))return;
 const t=tick27547(),list=Array.isArray(p.why27547)?p.why27547:[];
 const parts=typeof c==='string'?{[c]:1}:c&&typeof c==='object'?c:{other:1};
 const sum=Object.values(parts).reduce((a,v)=>a+(v>0?v:0),0)||1;
 for(const [k,v] of Object.entries(parts)){
  if(!(v>0))continue;
  const x=Math.round(d*v/sum*100)/100;if(!(x>0))continue;
  const r=list.find(r=>r[0]===t&&r[1]===k);
  if(r)r[2]=Math.round((r[2]+x)*100)/100;else list.push([t,k,x]);
 }
 p.why27547=list.filter(r=>t-r[0]<12&&t-r[0]>=0).slice(-80);
}
function sums27547(P){
 const t=tick27547(),out={};
 for(const r of Array.isArray(P?.why27547)?P.why27547:[])if(t-r[0]<12&&t-r[0]>=0)out[r[1]]=(out[r[1]]||0)+r[2];
 return out;
}
function affair27547(P){return (sums27547(P).affair||0)>0;}
// Главная причина напряжения за год (по записям), иначе — по тому, что игра хранит сейчас.
function mainWhy27547(P){
 if(!P)return 'other';
 const sums=sums27547(P);let best=null,bv=0;
 for(const k of order27547)if((sums[k]||0)>bv+1e-9){best=k;bv=sums[k];}
 if(best)return best;
 try{if(typeof kidsMismatch2772==='function'&&kidsMismatch2772(P))return 'kids';}catch(e){}
 try{if(typeof coupleLocal54==='function'&&!coupleLocal54(P))return 'apart';}catch(e){}
 if(Number.isFinite(P.lastVisit)&&s.year-P.lastVisit>=1)return 'cold';
 try{if(typeof pairFit2772==='function'&&typeof traitsOn2772==='function'&&traitsOn2772()&&pairFit2772(s,P).strain>0)return 'traits';}catch(e){}
 return 'other';
}
function replyWhy27547(cause,key){
 const list=partnerWhy27547[cause]||partnerWhy27547.other;
 return list[Math.floor(h27547('why|'+cause+'|'+key)*list.length)%list.length];
}
// Ждёте ребёнка / малышу нет года → 'expecting' / 'infant'; иначе null.
function pause27547(P){
 if(expecting27547(P))return 'expecting';
 const y=youngest27547(P);
 return y!=null&&y<12?'infant':null;
}
// Партнёр не заводит разговор о расставании: ждёте ребёнка или малышу нет года, а измены за год нет и напряжение ниже 85.
function hold27547(P){return !!pause27547(P)&&!affair27547(P)&&(P.inner?.strain||0)<85;}
// Порог напряжения, с которого партнёр сам предлагает развод или расставание (social68 autonomousMonth).
function divorceAt27547(P){
 if(!P)return 60;
 const on=typeof traitsOn2772==='function'&&traitsOn2772();
 if(on&&typeof has2772==='function'&&(has2772(P,'trait-19')||has2772(P,'trait-05')))return 60;
 const n=kidsOf27547(P).filter(c=>(c.age??0)<18).length;
 return n>=3?75:n>=1?70:60;
}

// ---------- Обёртки ----------
if(fixes27547Base.rel)rel=function(p,delta,...rest){
 const out=fixes27547Base.rel.call(this,p,delta,...rest);
 try{
  if(p&&delta&&delta.strain>0&&p.role==='Партнер'&&p.alive!==false&&s&&!s.dead)note27547(p,causeNow27547(delta,p),delta.strain);
 }catch(e){console.error(e);}
 return out;
};
// Окно, на которое отвечают.
if(fixes27547Base.choose)choose=function(...args){
 const q=s?.pending?.[0];
 let c=null;
 if(q){c=pendingCause27547[q.type]||eventCause27547[q.event]||null;if(!c&&q.type==='lifeStory')c=()=>s.stories?.active?.type==='loan'?'money':null;}
 return c?withCause27547(c,fixes27547Base.choose,this,args):fixes27547Base.choose.apply(this,args);
};
if(fixes27547Base.finishTask)finishTask=function(t,...rest){
 return t?.kind==='overtime'?withCause27547('work',fixes27547Base.finishTask,this,[t,...rest]):fixes27547Base.finishTask.call(this,t,...rest);
};
// Функции месяца: причина по источнику.
function wrapCause27547(name,c){
 const base=typeof window[name]==='function'?window[name]:null;
 if(!base)return;
 window[name]=function(...args){return withCause27547(c,base,this,args);};
}
// Быт (family54): давление складывается из усталости, еды, ухода, времени вдвоём и дел по дому — делим по весам.
wrapCause27547('familyMonth54',(delta,p)=>{
 const a=householdDeal54(),n=personalNeeds54(p),t=tick27547();
 return {work:(s.clock.fatigue>75?1:0),money:(finance39().food.coverage<.8?1:0),
  home:(careLoad54().uncovered>10?.6:0)+(a.space==='together'&&n.space>.6?.5:0)+(Math.abs(a.chores-.5)>.3?.5:0)+(n.order>.65&&a.chores<.25?.4:0),
  cold:(t-a.lastTogether>(n.company>.6?2:4)?.5:0)};
});
wrapCause27547('bgMonth2772','traits');
wrapCause27547('prefsMonth2772',()=>quarrel27547?'home':'kids');
if(typeof quarrel2772==='function'){
 const base=quarrel2772;
 quarrel2772=function(...args){const was=quarrel27547;quarrel27547=true;try{return base.apply(this,args);}finally{quarrel27547=was;}};
}
wrapCause27547('afterMonth276','work');
wrapCause27547('drinkEvent261','habit');
wrapCause27547('jealousyMonth255','jealous');
wrapCause27547('resolveAffairConsequences63','affair');
wrapCause27547('serviceLoans40','money');
wrapCause27547('extendDebt','money');

// Год (chapter.js annualLife): не виделись больше года — «отдалились» (в другой стране — «врозь»), проект партнёра и
// вечера на работе, несдержанное обещание — работа и время. «… уходит» — с репликой по причине.
if(fixes27547Base.annualLife)annualLife=function(...args){
 const P=s&&!s.dead?currentPartner():null;
 const lg=log,title=P?P.name+' уходит':null;
 // Реплика считается только в момент записи (причина — по записям до неё, без лишних вызовов в обычный год).
 if(P)log=function(t,text,...rest){
  if(t===title){
   try{
    const pz=pause27547(P);
    text=quote27547(replyWhy27547(mainWhy27547(P),P.id+'|leave|'+tick27547()),P)+(pz?' '+fill27547(partnerPause27547[pz].leave,P):'')+' '+text;
   }catch(e){console.error(e);}
  }
  return lg.call(this,t,text,...rest);
 };
 const c=(delta)=>delta.desire<0?'cold':delta.strain===1?'apart':(delta.strain===2||delta.strain===10)?'work':'other';
 try{return withCause27547(c,fixes27547Base.annualLife,this,args);}finally{if(P)log=lg;}
};

// ---------- Инициативы партнёра ----------
if(fixes27547Base.initiativeWhy68)initiativeWhy68=function(p,kind,...rest){
 const why=fixes27547Base.initiativeWhy68.call(this,p,kind,...rest);
 if(why)return why;
 try{
  if(kind==='children')return kidsWhy27547(p);
  if((kind==='divorce'||kind==='breakup')&&currentPartner()?.id===p?.id&&hold27547(p))return 'Сейчас не время для этого разговора';
 }catch(e){console.error(e);}
 return why;
};
function more27547(q){return !!q&&q.kind==='children'&&!!q.more27547;}
function withKidsName27547(fn){
 const old=initiativeNames68.children;initiativeNames68.children=partnerKids27547.name;
 try{return fn();}finally{initiativeNames68.children=old;}
}
if(fixes27547Base.offerInitiative68)offerInitiative68=function(p,kind,...rest){
 const call=()=>fixes27547Base.offerInitiative68.call(this,p,kind,...rest);
 if(!p||!s||s.dead)return call();
 if(kind==='children'&&kidsOf27547(p).length>0){
  const q=withKidsName27547(call);
  if(q){q.more27547=1;q.kids27547=kidsOf27547(p).length;}
  return q;
 }
 if(kind!=='divorce'&&kind!=='breakup')return call();
 let cause='other',pz=null;
 try{cause=mainWhy27547(p);pz=pause27547(p);}catch(e){console.error(e);}
 const key=p.id+'|'+tick27547();
 const line=quote27547(replyWhy27547(cause,key),p),title=p.name+' '+initiativeNames68[kind];
 const lg=log;
 log=function(t,text,...r){if(t===title){log=lg;text=line+(pz?' '+fill27547(partnerPause27547[pz].talk,p):'')+' '+text;}return lg.call(this,t,text,...r);};
 let q;
 try{q=call();}finally{if(log!==lg)log=lg;}
 if(q){q.why27547=cause;q.key27547=key;if(pz)q.pause27547=pz;}
 return q;
};
function initiativeText27547(q,p){
 if(q.kind==='children'){
  const r=partnerKids27547.replies;
  return quote27547(r[Math.floor(h27547('kids|'+q.id)*r.length)%r.length],p)+' '+partnerKids27547.menu;
 }
 const cause=q.why27547||mainWhy27547(p),key=q.key27547||q.id;
 return quote27547(replyWhy27547(cause,key),p)+(q.pause27547?' '+fill27547(partnerPause27547[q.pause27547].talk,p):'');
}
if(fixes27547Base.initiativeMenu68)initiativeMenu68=function(id,...rest){
 const q=initiatives68().offers.find(x=>x.id===id),p=q&&living(q.person);
 const heavy=q&&(q.kind==='divorce'||q.kind==='breakup'),kids=more27547(q);
 if(!p||!(heavy||kids))return fixes27547Base.initiativeMenu68.call(this,id,...rest);
 let head='';
 try{head=initiativeText27547(q,p);}catch(e){console.error(e);}
 const sh=show,title=p.name+' '+(kids?partnerKids27547.name:initiativeNames68[q.kind]);
 if(head)show=function(t,text,...r){
  if(t===title){show=sh;text=kids?head:head+' '+text;}
  return sh.call(this,t,text,...r);
 };
 const run=()=>fixes27547Base.initiativeMenu68.call(this,id,...rest);
 try{return kids?withKidsName27547(run):run();}finally{if(show!==sh)show=sh;}
};
if(fixes27547Base.decisionItems24)decisionItems24=function(...args){
 const items=fixes27547Base.decisionItems24.apply(this,args);
 try{
  for(const it of items||[])if(it?.ref?.kind==='initiative68'&&more27547(it.q)){const p=living(it.q.person);if(p)it.title=p.name+' '+partnerKids27547.name;}
 }catch(e){console.error(e);}
 return items;
};

// ---------- Годовой разговор о детях (npcChildren) ----------
function npcKidsBlock27547(p){
 if(!p||currentPartner()?.id!==p.id)return '';
 if(p.childrenWish==='no')return 'no';
 return kidsWhy27547(p);
}
if(fixes27547Base.queueOnce)queueOnce=function(event,...rest){
 try{
  if(event?.type==='npcChildren'&&s){
   const p=living(event.id);
   if(p&&npcKidsBlock27547(p)){if(p.sceneFlags)p.sceneFlags.childTalk=false;return;}
  }
 }catch(e){console.error(e);}
 return fixes27547Base.queueOnce.call(this,event,...rest);
};
if(fixes27547Base.resolvePending)resolvePending=function(...args){
 const q=s?.pending?.[0];
 if(q?.type!=='npcChildren')return fixes27547Base.resolvePending.apply(this,args);
 const p=living(q.id);
 if(p&&npcKidsBlock27547(p)){
  // Повод ушёл (ждёте ребёнка, детей уже столько, сколько хочется…): разговор снимается, годовой цикл задаст его позже.
  s.pending.shift();if(p.sceneFlags)p.sceneFlags.childTalk=false;
  if(q.ledgerKey05&&s.eventLedger05?.[q.ledgerKey05])delete s.eventLedger05[q.ledgerKey05];
  save();
  return resolvePending(...args);
 }
 if(!p||!kidsOf27547(p).length)return fixes27547Base.resolvePending.apply(this,args);
 const sh=show,text=fill27547(partnerKids27547.talk,p);
 show=function(t,x,...r){if(String(t).startsWith('Поговорить о родительстве')){show=sh;x=text;}return sh.call(this,t,x,...r);};
 try{return fixes27547Base.resolvePending.apply(this,args);}finally{if(show!==sh)show=sh;}
};
