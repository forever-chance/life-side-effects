'use strict';
/* Сборка 275.45 — остатки сверки №4 (CHANGES-275.txt, раздел 275.45). Подключается последним перед bootstrap61.js
   (после fixes27544.js, fixes27546.js и twins287.js): обёртки снаружи 274.x, 277.2, 283 и 287.
   • Сбережения при продолжении жизни: у близкого, за которого продолжают, сбережения оцениваются по возрасту, заработку
     (или пенсии) и стране — savings27545(R); на счёт нового героя идёт то, чего не хватает до оценки
     (сверх своих денег человека; наследство от умершего — сверху). Партнёр, который жил вместе с умершим и получил
     наследство, — нет: общие деньги пришли наследством. Сбережения ложатся до выбора, кто платит за учёбу.
   • Желание детей «позже» (prefs2772): с 27 лет решается чаще (kidsLater27545), «да» или «нет» — по стране
     (familyMean274, kidsShare2772) и ценностям; партнёр, с которым не живёте вместе (герой у родителей), дрейфу не мешает.
     У героя — прежний дрейф 277.2 (только в число, с 30 лет).
   • Настроение: тянется к своей базе каждый месяц (moodBase27545: 60 ± черта), прибавка от кружков выше базы убывает.
   Случайные числа игры не тратятся (h2752).
   По проверке: estates58.js heirs58 — родители героя по древу (у героя нет bio27.parents), помечено «275.45». */

const fixes27545Base={
 transformLife274:typeof transformLife274==='function'?transformLife274:null,
 kidsDrift2772:typeof kidsDrift2772==='function'?kidsDrift2772:null,
 clubMonth19:typeof clubMonth19==='function'?clubMonth19:null,
 autonomousMonth:typeof autonomousMonth==='function'?autonomousMonth:null,
 startContinueStudy274:typeof startContinueStudy274==='function'?startContinueStudy274:null
};

// ---------- 1. Сбережения близкого при продолжении жизни ----------
// Оценка в деньгах страны cc: годы работы (с 22 до 67, ×0,85 — перерывы) × доля, которую удавалось откладывать
// (заработок к стоимости жизни сверх 0,9) × 0,35 месяца расходов. На пенсии запас тает: −3% в год, не меньше 40%.
// Средний заработок к 60 годам — около 9–10 месяцев расходов, бедным — полмесяца, богатым — 3–4 года (потолок 5 лет —
// после разброса).
const savings27545={start:22,end:67,gap:.85,keep:.9,rate:.35,melt:.03,meltMin:.4,cap:60,floor:.5,spread:.6};
function savingsRatio27545(R){
 const pick=v=>Number.isFinite(Number(v))&&Number(v)>0?Number(v):0;
 const pr=pick(R?.aging58?.retired?R.aging58.pensionRatio:R?.bio27?.pension);
 const job=pick(R?.bio27?.job?.incomeRatio)||pick(R?.agency55?.job?.incomeRatio);
 // На пенсии finance17.incomeRatio родителя — уже пенсия (family27): заработок — из пенсии, 0,38 последней зарплаты (aging58).
 const retired=!!R?.aging58?.retired||pr>0&&!job;
 // Без записи о работе — как игра платит партнёру без bio27 (family54 partnerIncome54): работает по occupation — 0,8
 // средней, «в поиске», «не работает», «учится», «пенсия» — без заработка.
 const occ=typeof R?.occupation==='string'&&R.occupation?R.occupation:null;
 const occX=occ?(/поиск|не работа|учится|пенсия/i.test(occ)?0:.8):null;
 const x0=retired?0:job||pick(R?.finance17?.incomeRatio)||(occX??0);
 const x=retired&&pr>0?Math.max(pr/.38,job):x0>0?x0:occX===0?0:.45; // ничего не известно — скромно
 return Math.max(.3,Math.min(4,x));
}
function savingsEstimate27545(R,cc=R?.country,key=''){
 const C=typeof countries!=='undefined'?countries[cc]:null,S=savings27545,age=Number(R?.age);
 if(!C||!(C.cost>0)||!Number.isFinite(age)||age<S.start)return 0;
 const x=savingsRatio27545(R),r=x*C.wage/C.cost;
 const work=Math.max(0,Math.min(age,S.end)-S.start)*S.gap;
 let months=work*Math.max(0,r-S.keep)*S.rate;
 if(age>S.end)months*=Math.max(S.meltMin,1-S.melt*(age-S.end));
 const h=typeof h2752==='function'?h2752('27545|savings|'+key+'|'+(R?.id||'')):.5;
 months=Math.min(S.cap,months*(1-S.spread/2+S.spread*h)); // потолок — после разброса
 if(work>=5)months=Math.max(months,S.floor);
 return Math.round(months*C.cost/12);
}
// Наследство, которое человек уже получил от умершего героя (estates58: дело героя, выплаты ему), — в деньгах его страны,
// как зачисляет creditEstate58. Оно уже лежит в R.privateCash и в оценку «своих денег» не входит.
function inherited27545(O,R){
 let sum=0;
 try{
  for(const q of O?.estates58?.cases||[]){
   if(q?.person!=='player')continue;
   for(const pay of q.payments||[])if(pay?.person===R.id&&Number.isFinite(Number(pay.cash)))
    sum+=Number(pay.cash)*(typeof fxRate86==='function'?fxRate86(q.country||R.country,R.country):1);
  }
 }catch(e){console.error(e);}
 return Math.max(0,sum);
}
// На счёт: max(свои деньги, оценка) + наследство. Пара, которая жила вместе, и получила наследство, — деньги были общими
// и пришли наследством (estates58), отдельной оценки нет; гражданский партнёр не наследник (spouse58 — только брак),
// ему — оценка.
function savingsApply27545(c){
 if(!c||c.done)return;
 c.done=true;
 const {F,O,R}=c;
 try{
  if(!F||!R||!(R.age>=18))return;
  const inh=inherited27545(O,R),had=Math.max(0,Number(R.privateCash)||0),own=Math.max(0,had-inh);
  // Как continueHome274: живёт вместе (cohabit) или супруг в том же городе.
  const together=R.role==='Партнер'&&(!!R.cohabit||!!R.married&&(R.city18||'')===(O?.housing?.city||''));
  if(together&&inh>0)return;
  // Разброс — по зерну новой жизни (h2752 читает s): в продолжении s и так F, и внутри учёбы, и после.
  const prev=s;let est;
  s=F;try{est=savingsEstimate27545(R,F.country,O?.saveId||'');}finally{s=prev;}
  const add=Math.max(0,est-own);
  F.savings27545={est,had,add,...(inh>0?{inh:Math.round(inh)}:{})};
  if(add>0)F.cash=(Number(F.cash)||0)+add;
 }catch(e){console.error(e);}
}
let ctx27545=null;
if(fixes27545Base.transformLife274)transformLife274=function(F,O,R,...rest){
 const c={F,O,R,done:false},prev=ctx27545;
 ctx27545=c;
 let out;
 try{out=fixes27545Base.transformLife274.call(this,F,O,R,...rest);}
 finally{ctx27545=prev;}
 savingsApply27545(c);
 return out;
};
// Продолжение учёбы выбирает, кто платит (свои деньги, семья, кредит), по деньгам на счёте — сбережения ложатся раньше.
if(fixes27545Base.startContinueStudy274)startContinueStudy274=function(...args){
 if(ctx27545&&!ctx27545.done&&s===ctx27545.F)savingsApply27545(ctx27545);
 return fixes27545Base.startContinueStudy274.apply(this,args);
};

// ---------- 2. Желание детей «позже» ----------
// Прежний дрейф (prefs2772.js kidsDrift2772) решал «не знаю» только с 30 лет, раз в год с шансом 1/5 после трёх лет без
// перемен, и не трогал партнёра, с которым не живёте вместе (wantBusy2771 — правило для желаний, не для детей): у героя,
// который живёт с родителями, партнёр оставался «позже» десятилетиями.
const kidsLater27545={from:27,chance:[[27,.25],[30,.4],[33,.55]],gap:12,zeroMul:1.2,family:.5,free:1.4};
function kidsLaterChance27545(age){let c=0;for(const [a,v] of kidsLater27545.chance)if(age>=a)c=v;return c;}
function kidsValues27545(p){
 const out=new Set();
 try{
  const ids=p===s?(s.character43?.ids||[]):(p.character43?.ids||[]);
  for(const id of ids)if(typeof traitValue2772!=='undefined'&&traitValue2772[id])out.add(traitValue2772[id]);
  if(p!==s&&typeof wantValue2772!=='undefined'&&wantValue2772[p.want])out.add(wantValue2772[p.want]);
 }catch(e){}
 return out;
}
// Ушло ли «не знаю» в число: доля «нет» — как у новых людей страны (kidsShare2772), у «позже» в 1,2 раза выше;
// семья в ценностях — вдвое реже, свобода или карьера — в 1,4 раза чаще.
function kidsLaterPick27545(p,id,t){
 const cc=ccOf2772(p),M=(typeof familyMean274!=='undefined'&&familyMean274[cc])||2,Z=kidsShare2772,K=kidsLater27545;
 let zero=clampN2772(Z.zero.lo-(Z.zero.lo-Z.zero.hi)*(M-1.55)/1.65,Z.zero.hi,Z.zero.lo)*K.zeroMul;
 const v=kidsValues27545(p);
 if(v.has('family'))zero*=K.family;
 else if(v.has('freedom')||v.has('career'))zero*=K.free;
 if(hp2772('kidsL0|'+id+'|'+t)<zero)return 0;
 return kidsNumber2772(M,seedOf2772(p)+'|'+t);
}
// Партнёр, с которым не живёте вместе, — на время дрейфа как живущий вместе (правило разлуки wantBusy2771 детям не
// мешает); остальные причины wantBusy2771 (план, переезд, поездка, окно о нём) держат как прежде.
function apartPartner27545(p){return !!p&&p!==s&&p.role==='Партнер'&&!p.cohabit;}
function asTogether27545(p,fn){
 if(!apartPartner27545(p))return fn();
 const had=Object.prototype.hasOwnProperty.call(p,'cohabit'),was=p.cohabit;
 p.cohabit=true;
 try{return fn();}finally{if(had)p.cohabit=was;else delete p.cohabit;}
}
// «Не знаю» решается и под своим планом (учёба, карьера, проект — у молодых он идёт годами): ждёт только то, что
// меняется на глазах, — переезд человека, окно о нём в очереди или у шлюза, поездка с вами.
function laterBusy27545(p){
 try{
  if(p.npcMove)return true;
  if((s.pending||[]).some(q=>q&&(q.id===p.id||q.personId===p.id)))return true;
  if((s.director277?.g?.held||[]).some(h=>h?.q&&(h.q.id===p.id||h.q.personId===p.id)))return true;
  const trip=typeof travelActive52==='function'?travelActive52():null;
  if(trip&&JSON.stringify(trip).includes(p.id))return true;
 }catch(e){return true;}
 return false;
}
if(fixes27545Base.kidsDrift2772)kidsDrift2772=function(p,t,...rest){
 try{
  if(typeof wantsOn2771!=='function'||!wantsOn2771()||!traitsOn2772())return;
  if(p===s)return fixes27545Base.kidsDrift2772.call(this,p,t,...rest); // герой: «Пока не знаю» — прежний дрейф 277.2
  if(!p||!p.prefs2772)return;
  const x=prefs2772(p);
  if(x?.kids!=null)return asTogether27545(p,()=>fixes27545Base.kidsDrift2772.call(this,p,t,...rest)); // «да» и «нет» — прежний дрейф
  const age=p===s?s.age:p.age,id=p===s?'hero':p.id,K=kidsLater27545;
  if(age<K.from||kidsAgeOver2772(p))return;
  if((p===s||currentPartner()?.id===p.id)&&kidsBusy2772())return;
  if(t%12!==Math.floor(hp2772('kidsm|'+id)*12)%12)return;
  if(Number.isFinite(x.kidsSince)&&t-x.kidsSince<K.gap)return;
  if(hp2772('kidsL|'+id+'|'+t)>=kidsLaterChance27545(age))return;
  if(p!==s&&laterBusy27545(p))return;
  if(p!==s&&p.childConsent&&(s.clock.tasks||[]).some(q=>q.kind==='parent27519'&&!['completed','cancelled'].includes(q.state)))return;
  const k=kidsLaterPick27545(p,id,t);
  x.kids=k;x.kidsSince=t;x.later27545=t;
  if(p!==s)p.childrenWish=wishOf2772(k);
 }catch(e){console.error(e);}
};

// ---------- 3. Настроение ----------
// Прежде настроение тянулось к 60 раз в год на 1–2 пункта (game.js nextYear, 277.2 — к 60 ± 5 по чертам): события
// (−8 из-за денег, хроническая болезнь −1,5 в месяц, кружок +2…+5 за занятие) уводили его к 0 или к 100 и держали там
// годами. Теперь каждый месяц — шаг к своей базе, а прибавка кружка выше базы убывает.
const mood27545={k:.04,base:60,clubFloor:.2};
function moodBase27545(){
 let T=mood27545.base;
 try{if(typeof traitsOn2772==='function'&&traitsOn2772()&&typeof trait2772==='function')T+=trait2772(s,'mood.target');}catch(e){}
 return T;
}
if(fixes27545Base.clubMonth19)clubMonth19=function(...args){
 const m0=s?.mood;
 const out=fixes27545Base.clubMonth19.apply(this,args);
 try{
  if(s&&Number.isFinite(m0)&&s.mood>m0){
   const T=moodBase27545();
   if(m0>T){const f=Math.max(mood27545.clubFloor,(100-m0)/(100-T));s.mood=clamp(m0+(s.mood-m0)*f);}
  }
 }catch(e){console.error(e);}
 return out;
};
function moodMonth27545(){
 if(!s||s.dead||!s.clock||!Number.isFinite(s.mood))return;
 const st=s.mood27545??={};
 if(st.t===s.clock.ticks)return;
 st.t=s.clock.ticks;
 const T=moodBase27545();
 s.mood=clamp(s.mood+(T-s.mood)*mood27545.k);
}
// Шаг — внутри месяца (autonomousMonth зовёт только advanceMonth, внутри transact('month')): полоса «Настроение» и
// сохранение после месяца уже видят его, отдельных render() и save() нет.
if(fixes27545Base.autonomousMonth)autonomousMonth=function(...args){
 const out=fixes27545Base.autonomousMonth.apply(this,args);
 try{moodMonth27545();}catch(e){console.error(e);}
 return out;
};
