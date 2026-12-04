'use strict';
// Сборка 283.1 «Пенсия работающим» (CHANGES-283.txt, раздел 283.1; просьба 102 п. 2). Таблица стран — pensions2831-data.js
// (pensionWork2831). Подключается последним перед bootstrap61.js: оборачивает функции 283 поверх fixes27544 (окно «Пенсия и
// пособия»), inflation294 (индекс пенсии, at27514) и fixes27563 (снимок стажа, end283/pensionCalc283).
//
// • В странах, где пенсия по возрасту не зависит от ухода с работы (start 'age': nl, ru, us, br, jp, de, uk, ca, au, kr, no),
//   её назначают в пенсионный возраст страны — работаете вы или нет (begin283, запись «Пенсия назначена»; без работы — сразу,
//   без трёх месяцев ожидания, если пенсия по стажу есть; нет — как в 283). Работа не прерывается, конец работы
//   (workEndAge283) прежний.
// • Пока работаете, пенсия идёт по правилу страны (workPay2831): целиком, долей (Испания), только базовая часть, уменьшенная
//   из-за заработка (earnings test: Япония, Корея, Австралия, ЮАР, США до полного возраста) или никак (Марокко). Где пенсию
//   дают только после ухода (start 'leave'), а пенсионер снова устроился, — то же правило (work); в Мексике, Таиланде и ЮАР
//   до пенсии по стажу работающему платят всеобщую (pre 'base', запись «Пенсия при работе»).
// • Деньги: строка «Пенсия» в «Финансах» (lifestyleBase282.lines27514 — образ жизни 282 видит её как регулярный доход),
//   monthlyBudget (at27514(1)), зачисление — pensionCredit2831 в начале расчёта месяца (счета месяца платятся уже с ней),
//   сумма — до него. Прогноз: у тех, кто у пенсионного возраста или на пенсии, состояние s.pension283 на месяц k — прогон
//   begin283/end283 месяц за месяцем (simAt2831: работа, пособие, уход за ребёнком, своё дело, назначение, снимок 275.63,
//   ступени зарплаты 294). Банк видит пенсию (bankPension283, mortgageIncome2759).
// • Работа после назначения повышает пенсию только там, где это так в жизни (grow): по странам без роста — стаж на день
//   назначения (снимок st.ret.rec27563; у старого сохранения — стаж на день обновления, frz2831), если по нему пенсия по
//   стажу была; иначе — нынешний. Пенсии не было («Пенсии нет», none2831) — назначают заново, как только она появится.
// Случайные числа игры не тратятся (расчёты — под calm282).

const fin2831=v=>Number.isFinite(v)?v:0;
const B2831={
 begin283:typeof begin283==='function'?begin283:null,
 retired283:typeof retired283==='function'?retired283:null,
 pensionCalc283:typeof pensionCalc283==='function'?pensionCalc283:null,
 makeClaim283:typeof makeClaim283==='function'?makeClaim283:null,
 untilMonth283:typeof untilMonth283==='function'?untilMonth283:null,
 retireNow283:typeof retireNow283==='function'?retireNow283:null,
 bankPension283:typeof bankPension283==='function'?bankPension283:null,
 pensionHint283:typeof pensionHint283==='function'?pensionHint283:null,
 pensionMenu283:typeof pensionMenu283==='function'?pensionMenu283:null,
 at27514:typeof at27514==='function'?at27514:null,
 forecast27514:typeof forecast27514==='function'?forecast27514:null,
 monthlyBudget:typeof monthlyBudget==='function'?monthlyBudget:null,
 monthlyFinance:typeof monthlyFinance==='function'?monthlyFinance:null,
 lines27514:typeof lines27514==='function'?lines27514:null,
 financeBuild2734:typeof financeBuild2734==='function'?financeBuild2734:null,
 mortgageIncome2759:typeof mortgageIncome2759==='function'?mortgageIncome2759:null,
 loadCharacter:typeof loadCharacter==='function'?loadCharacter:null
};
const on2831=!!(B2831.begin283&&B2831.retired283&&B2831.pensionCalc283&&typeof pensionWork2831==='object');
let busy2831=0,sim2831=0,in2831=0,fc2831=null;
function calm2831(fn){return typeof calm282==='function'?calm282(fn):fn();}

// ---------- правило страны ----------

function rule2831(cc){return (typeof pensionWork2831==='object'&&pensionWork2831[cc])||{start:'leave',work:'none',grow:true};}
function grow2831(cc){return rule2831(cc).grow!==false;}
// Пенсия считается сейчас без вложенной проверки «назначат ли» (inflation294 спрашивает retired283 внутри pensionCalc283).
function calc2831(o){busy2831++;try{return pensionCalc283(o||{});}finally{busy2831--;}}
// Назначенная пенсия: «Пенсии нет» (none2831) — как не назначенная.
function ret2831(st){return st&&st.ret&&!st.ret.none2831?st.ret:null;}
function noRet2831(st,fn){const r=st.ret;st.ret=null;try{return fn();}finally{st.ret=r;}}
// Уменьшение из-за заработка действует сейчас: до пенсионного возраста (early) или N лет после него (years — от возраста,
// в который пенсию назначили: в Корее он растёт по годам рождения).
function testOn2831(T,st){
 if(!T)return false;
 const am=heroAgeM283(),ra=Math.round(heroRetire283()*12),r=ret2831(st);
 if(T.early&&am>=ra)return false;
 const from=r&&!r.early&&Number.isFinite(r.ageM)?r.ageM:ra;
 if(T.years&&am>=from+T.years*12)return false;
 return true;
}
function thrMoney2831(T){return fin2831(T.thr)*wage283(s.country)/12;}
// Сколько удерживают с заработка сверх порога: доля или прогрессивно по ступеням (в долях средней месячной зарплаты).
function held2831(T,over,W){
 if(!(over>0))return 0;
 if(!Array.isArray(T.steps))return fin2831(T.rate)*over;
 let v=0;const st=T.steps;
 for(let i=0;i<st.length;i++){
  const a=st[i][0]*W,b=i+1<st.length?st[i+1][0]*W:Infinity;
  if(over>a)v+=(Math.min(over,b)-a)*st[i][1];
 }
 return v;
}
// Пенсия, пока работаете: mode 'work' — назначена (или назначат в этом месяце), 'pre' — до пенсии по стажу, всеобщая часть.
function payFor2831(st,R,mode){
 const c=calc2831(),full=fin2831(c.amount);
 const base=Math.min(full,Math.max(fin2831(c.floor),fin2831(c.base)));
 const w=mode==='pre'?'base':R.work;
 let pay,kind;
 if(w==='base'){pay=base;kind='base';}
 else if(w==='none'){pay=0;kind='none';}
 else if(Number.isFinite(w)){pay=full*w;kind='part';}
 else{pay=full;kind='full';}
 let cut=0,T=null;
 if(R.test&&pay>0&&testOn2831(R.test,st)){
  T=R.test;
  const W=wage283(s.country)/12,sal=fin2831(s.job?.salary)/12;
  // 'base': до пенсии по стажу — вся всеобщая; при назначенной — только доплата до минимальной (пенсию по стажу не трогают).
  const part=T.part==='top'?Math.max(0,pay-base):T.part==='base'?(mode==='pre'?Math.min(pay,base):Math.min(pay,Math.max(0,fin2831(c.floor)-fin2831(c.net)))):pay;
  const inc=sal+(T.withP?part:0),over=inc-fin2831(T.thr)*W;
  cut=Math.min(part*(T.cap??1),Math.max(0,held2831(T,over,W)));
  if(!(cut>=.005))cut=0;
  pay=Math.max(0,pay-cut);
 }
 return {full,pay:fin2831(pay),base,kind,cut,test:T,mode,c,R,cc:s.country};
}
// Назначат ли пенсию в начале месяца этого тика (без неё): страна 'age', возраст страны, пенсия по стажу есть; работающему —
// если что-то платят. Нет пенсии — прежний путь 283 (пособие, потом «Пенсии нет» через 3 месяца без работы).
function due2831(st){
 if(!st||st.ret||!s||s.dead||s.age<18)return false;
 const R=rule2831(s.country);
 if(R.start!=='age'||!ageReached283())return false;
 if(!paidJob283())return calc2831().amount>=.5;
 return payFor2831(st,R,'work').pay>=.5;
}
// «Пенсии нет», а теперь стажа хватает: назначить заново (без работы — в любой стране, при работе — в странах 'age').
function reDue2831(st){
 if(!st||!st.ret||!st.ret.none2831||!s||s.dead||s.age<18)return false;
 return noRet2831(st,()=>{
  if(!(calc2831().amount>=.5))return false;
  if(!paidJob283())return true;
  const R=rule2831(s.country);
  return R.start==='age'&&payFor2831(st,R,'work').pay>=.5;
 });
}
// Пенсия работающего на текущем тике; null — не идёт (или не работаете: тогда пенсию платит ben283).
function workPay2831(){
 if(!on2831||typeof s==='undefined'||!s||s.dead||!s.clock||s.age<18)return null;
 const st=st283();if(!st||!paidJob283())return null;
 const R=rule2831(s.country);
 if(ret2831(st)){const p=payFor2831(st,R,'work');return p.pay>=.5?p:{...p,pay:0};}
 return noRet2831(st,()=>{
  if(R.start==='age'&&ageReached283()){const p=payFor2831(st,R,'work');return p.pay>=.5?p:null;}
  if(R.pre==='base'&&ageReached283()){const p=payFor2831(st,R,'pre');return p.pay>=.5?p:null;}
  return null;
 });
}
function workPension2831(){try{const p=calm2831(workPay2831);return p&&p.pay>=.5?p.pay:0;}catch(e){console.error(e);return 0;}}

// ---------- тексты ----------

function whyText2831(p){return p.test&&p.test.why?p.test.why.replace('{T}',money(thrMoney2831(p.test))):'';}
function baseName2831(p){return p.R.base||'базовую часть';}
function baseShort2831(p){return p.R.baseShort||'базовая пенсия';}
const cap2831=x=>x?x[0].toUpperCase()+x.slice(1):x;
// Фраза о пенсии работающего (запись о назначении, «Как считается»).
function workSentence2831(p){
 if(!p)return '';
 if(p.kind==='none'||!(p.pay>=.5))return 'Пока работаете, пенсия не приходит.';
 const why=whyText2831(p);
 if(p.mode==='pre')return 'Пока работаете, платят только '+baseName2831(p)+' — '+money(p.pay)+' в месяц'+(p.cut>0?' (меньше из-за заработка: '+why+')':'')+'. Пенсию по стажу назначат, когда уйдёте с работы.';
 if(p.cut>0)return 'Пока работаете, из-за заработка платят меньше — '+money(p.pay)+' в месяц: '+why+'.';
 if(p.kind==='base')return 'Пока работаете, платят только '+baseName2831(p)+' — '+money(p.pay)+' в месяц; полностью — когда уйдёте с работы.';
 if(p.kind==='part')return 'Пока работаете, платят '+Math.round(p.R.work*100)+'% — '+money(p.pay)+' в месяц; полностью — когда уйдёте с работы.';
 return 'Её платят и тогда, когда вы работаете'+(why?'; '+why:'')+'.';
}
// Короткая пометка (строка «Финансов», строка карточки).
function workNote2831(p){
 if(!p||!(p.pay>=.5))return 'пока работаете, не приходит';
 if(p.mode==='pre')return 'пока работаете; пенсия по стажу — после ухода с работы';
 if(p.cut>0)return 'уменьшена из-за заработка: полная — '+money(p.full);
 if(p.kind==='base')return 'пока работаете — базовая, полная ≈ '+money(p.full)+' после ухода с работы';
 if(p.kind==='part')return 'пока работаете — '+Math.round(p.R.work*100)+'%, полная — '+money(p.full);
 return 'платят и при работе';
}
function noPension2831(c){
 const t=table283(s.country);
 return 'Стажа '+inCountry27536(s.country)+' не хватает на пенсию'+(t?.need?': нужно '+years(Math.ceil(bySex283(t.need)))+', у вас '+yearsWord283(c.months):'')+'. '+assistLine283('Остаётся');
}

// ---------- назначение ----------

// Назначить пенсию в начале месяца (как retireDue283 в begin283). Работающему — с фразой о том, сколько платят при работе.
function assign2831(st,working){
 const t=s.clock.ticks,R=rule2831(s.country);
 const p=working?payFor2831(st,R,'work'):null;
 st.ret={tick:t,cut:0,ageM:heroAgeM283(),v2831:1,...(working?{work2831:1}:{})};
 if(!jobHeld283())st.job=null;
 if(st.claim&&!st.claim.closed)st.claim.closed=t;
 const c=calc2831();
 if(c.amount>=.5)log('Пенсия назначена',pensionText283(c)+(working?' '+workSentence2831(p):''),'Пенсия',true);
 else{st.ret.none2831=1;log('Пенсии нет',noPension2831(c),'Пенсия',true);}
}
// Всеобщая пенсия работающему до пенсии по стажу (Мексика, Таиланд, ЮАР): запись один раз.
function preBase2831(st){
 const R=rule2831(s.country);
 if(ret2831(st)||st.pre2831!=null||R.pre!=='base'||!paidJob283()||!ageReached283())return;
 const p=noRet2831(st,()=>payFor2831(st,R,'pre'));if(!(p.pay>=.5))return;
 st.pre2831=s.clock.ticks;
 log('Пенсия при работе',workSentence2831(p),'Пенсия',true);
}
// Пенсия, назначенная не этой сборкой (прежний begin283, «Выйти на пенсию», старое сохранение): отметка один раз —
// пенсии не было (none2831); основа для стран без роста — стаж сейчас (frz2831): пенсия, которую работа после 275.63 уже
// подняла, не падает до снимка.
function mark2831(st,old){
 const r=st&&st.ret;if(!r||r.v2831)return;
 r.v2831=1;
 if(old)r.frz2831=JSON.parse(JSON.stringify(st.rec||{}));
 if(!(calc2831().amount>=.5))r.none2831=1;
}
function adopt2831(){try{if(on2831&&typeof s!=='undefined'&&s&&!s.dead&&s.pension283?.v===1)calm2831(()=>mark2831(s.pension283,true));}catch(e){console.error(e);}}
if(on2831){
 begin283=function(st,...rest){
  const t=s.clock.ticks;
  try{if(st&&st.ret&&!st.ret.v2831)calm2831(()=>mark2831(st,st.ret.tick<t));}catch(e){console.error(e);}
  // Пенсии не было, а теперь стаж есть — назначить.
  try{if(st&&calm2831(()=>reDue2831(st))){st.ret=null;calm2831(()=>assign2831(st,paidJob283()));}}catch(e){console.error(e);}
  // Без работы — до прежнего begin283: иначе он сначала назначил бы пособие по безработице за работу, потерянную в прошлом
  // месяце (в возраст страны пособия уже нет — есть пенсия).
  try{if(st&&!st.ret&&!jobHeld283()&&calm2831(()=>due2831(st)))calm2831(()=>assign2831(st,false));}catch(e){console.error(e);}
  const out=B2831.begin283.call(this,st,...rest);
  // С работой — после: прежний begin283 снимает работу по возрасту (67 лет и 3 мес.) и сам назначает пенсию без неё.
  try{
   if(st&&!st.ret&&calm2831(()=>due2831(st)))calm2831(()=>assign2831(st,paidJob283()));
   else if(st)calm2831(()=>preBase2831(st));
   if(st&&st.ret&&!st.ret.v2831)calm2831(()=>mark2831(st,false));
  }catch(e){console.error(e);}
  return out;
 };
 if(B2831.retireNow283)retireNow283=function(...args){
  const out=B2831.retireNow283.apply(this,args);
  try{const st=st283();if(out&&st?.ret&&!st.ret.v2831)calm2831(()=>mark2831(st,false));}catch(e){console.error(e);}
  return out;
 };
 // «На пенсии»: и тот, кому её назначат в этом месяце в стране 'age' (строки, прогноз, карточка видят её до begin283).
 retired283=function(...args){
  const b=B2831.retired283.apply(this,args);
  if(b||busy2831)return b;
  try{busy2831++;return calm2831(()=>due2831(st283()));}catch(e){console.error(e);return b;}finally{busy2831--;}
 };
 // Рост пенсии после назначения: по странам без роста (grow:false) — стаж на день назначения, если по нему пенсия по стажу
 // была (иначе нынешний: «Пенсии нет» не навсегда).
 pensionCalc283=function(o={},...rest){
  const st=typeof st283==='function'?st283():null,r0=st?.ret?.frz2831||st?.ret?.rec27563;
  if(!st||!r0||typeof r0!=='object')return B2831.pensionCalc283.call(this,o,...rest);
  const merged={};let diff=false;
  for(const k of new Set([...Object.keys(st.rec||{}),...Object.keys(r0)])){
   const v=grow2831(k)||!qual2831(r0,k)?st.rec[k]:r0[k];
   if(v)merged[k]=v;
   if(v!==st.rec[k])diff=true;
  }
  if(!diff)return B2831.pensionCalc283.call(this,o,...rest);
  const keep=st.rec;st.rec=merged;let out;
  try{out=B2831.pensionCalc283.call(this,o,...rest);}finally{st.rec=keep;}
  // Стаж на экране — нынешний (как 275.63 у пенсии по снимку): годы работы после назначения не пропадают, хотя пенсию
  // не повышают.
  try{
   if(out&&typeof stazhM283==='function'&&table283(s.country)){
    const m=stazhM283(st,s.country);
    if(m>fin2831(out.months)+.5){out.held27563=true;out.rec27563Months??=out.months;out.months=m;}
   }
  }catch(e){console.error(e);}
  return out;
 };
 // Пособие по безработице в стране 'age' перед пенсионным возрастом: не дольше месяца, когда назначат пенсию (если она по
 // стажу есть), — «до пенсии».
 if(B2831.makeClaim283)makeClaim283=function(st,...rest){
  const c=B2831.makeClaim283.call(this,st,...rest);
  try{calm2831(()=>capClaim2831(st,c));}catch(e){console.error(e);}
  return c;
 };
 if(B2831.untilMonth283)untilMonth283=function(tick,...rest){
  try{const c=claim283();if(c&&c.age2831&&tick===claimEnd283(c))return 'до пенсии';}catch(e){}
  return B2831.untilMonth283.call(this,tick,...rest);
 };
 // Банк: пенсия работающего — доход, который он видит.
 if(B2831.bankPension283)bankPension283=function(...args){
  const v=B2831.bankPension283.apply(this,args);
  try{if(!(v>0)&&paidJob283())return workPension2831();}catch(e){console.error(e);}
  return v;
 };
 if(B2831.mortgageIncome2759)mortgageIncome2759=function(...args){
  const out=B2831.mortgageIncome2759.apply(this,args);
  try{
   if(out&&Array.isArray(out.parts)&&!out.parts.some(p=>p.key==='pension')){
    const v=workPension2831();
    if(v>=.5){const i=out.parts.findIndex(p=>p.key==='job');out.parts.splice(i>=0?i+1:0,0,{key:'pension',label:'пенсия',amount:v});out.total+=v;}
   }
  }catch(e){console.error(e);}
  return out;
 };
 if(B2831.loadCharacter)loadCharacter=function(...args){
  const out=B2831.loadCharacter.apply(this,args);
  adopt2831();
  return out;
 };
}
// Стаж снимка даёт пенсию по стажу этой страны (минимальный стаж; в ЕС — стаж ЕС снимка).
function qual2831(B,k){
 const t=table283(k),r=B&&B[k];if(!t||!r||!(fin2831(r.p)>0))return false;
 const m=t.eu?Object.entries(B).filter(([cc])=>table283(cc)?.eu).reduce((n,[,x])=>n+fin2831(x?.m),0):fin2831(r.m);
 return m/12>=bySex283(t.need||0);
}
function capClaim2831(st,c){
 if(!c||c.no||!(c.months>0)||c.cc!==s.country||rule2831(c.cc).start!=='age'||!st||st.ret)return;
 const ra=Math.round(retireAge283(c.cc,s.year,s.gender)*12),am=heroAgeM283();
 if(am>=ra)return;
 const P=s.clock.ticks+(ra-am);
 if(claimEnd283(c)<=P)return;
 if(!(calc2831().amount>=.5))return;
 c.months=Math.max(0,P-c.start-fin2831(c.wait)-fin2831(c.pause)+1);
 c.age2831=1;
 if(!(c.months>0))c.no='age2831';
}

// ---------- прогноз: прогон begin283/end283 по месяцам ----------

// Начало месяца без записей и без изменений героя (работу по возрасту снимает at27514 в 283): назначение (как begin283 и
// эта сборка), пособие за работу, потерянную в прошлом месяце, конец пособия.
function beginSim2831(st){
 const t=s.clock.ticks,am=heroAgeM283(),endM=workEndM283();
 const set=(working)=>{
  st.ret={tick:t,cut:0,ageM:am,y294:s.year,v2831:1,...(working?{work2831:1}:{})};
  if(!jobHeld283())st.job=null;
  if(st.claim&&!st.claim.closed)st.claim.closed=t;
  if(!(calc2831().amount>=.5))st.ret.none2831=1;
 };
 if(reDue2831(st)){st.ret=null;set(paidJob283());}
 if(!st.ret&&!jobHeld283()&&due2831(st))set(false);
 if(st.job&&!jobHeld283()&&!st.ret&&am<endM){st.claim=makeClaim283(st);st.job=null;}
 if(retireDue283(st)){
  st.ret={tick:t,cut:0,ageM:am,y294:s.year,v2831:1};st.job=null;if(st.claim)st.claim.closed=t;
  if(!(calc2831().amount>=.5))st.ret.none2831=1;
 }
 if(!st.ret&&due2831(st))set(paidJob283());
 const c=st.claim;
 if(c&&!c.no&&!c.closed&&!c.ended&&c.months>0&&t>claimEnd283(c))c.ended=t;
}
// Состояние пенсий на месяц k прогноза (после начала месяца k): каждый месяц j < k — начало и end283 (стаж от работы, пособия,
// ухода за ребёнком, своего дела; снимок 275.63), в контексте at27514(j) — возраст, конец работы, ступени зарплаты 294.
// Записи в это время не пишутся; кэш — на один прогноз (fc2831).
function simAt2831(k,cash,self){
 const base=B2831.at27514;
 let cur=null,from=0;
 if(fc2831)for(let j=k-1;j>=1;j--){const v=fc2831.get('e'+j);if(v){cur=v;from=j;break;}}
 if(cur==null)cur=JSON.stringify(s.pension283);
 const L=log;sim2831++;aug283++;
 try{
  log=function(){};
  for(let j=from+1;j<=k;j++){
   const last=j===k,args=last&&Number.isFinite(cash)?[cash]:[];
   const run=()=>{
    const keep=s.pension283,st=JSON.parse(cur);s.pension283=st;
    try{calm2831(()=>{beginSim2831(st);if(!last)end283(st);});return JSON.stringify(st);}finally{s.pension283=keep;}
   };
   cur=base.call(self,j,run,...args);
   if(!last&&fc2831)fc2831.set('e'+j,cur);
  }
 }finally{log=L;sim2831--;aug283--;}
 return cur;
}
if(on2831&&B2831.at27514&&typeof aug283!=='undefined')at27514=function(k,fn,...rest){
 const base=B2831.at27514;
 if(sim2831||in2831||typeof s==='undefined'||!s||s.dead||!s.clock||!(k>=1)||s.age<18)return base.call(this,k,fn,...rest);
 let st=null;try{st=st283();}catch(e){}
 if(!st||!(st.ret||heroAgeM283()+k+2>=Math.round(heroRetire283()*12)))return base.call(this,k,fn,...rest);
 let sim;
 try{sim=simAt2831(k,rest[0],this);}catch(e){console.error(e);return base.call(this,k,fn,...rest);}
 aug283++;
 try{
  return base.call(this,k,function(...a){
   const keep=s.pension283;s.pension283=JSON.parse(sim);in2831++;
   try{return fn.apply(this,a);}finally{s.pension283=keep;in2831--;}
  },...rest);
 }finally{aug283--;}
};

// ---------- строки «Финансов», месяц, monthlyBudget, прогноз ----------

function lines2831(L){
 if(!L||L.minor||typeof s==='undefined'||!s||s.dead||s.age<18)return L;
 try{
  const p=calm2831(workPay2831);
  if(p&&p.pay>=.5){
   const i=L.inc.findIndex(l=>l.id==='own');
   L.inc.splice(i>=0?i+1:L.inc.length,0,{id:'pension2831',label:p.mode==='pre'?cap2831(baseShort2831(p)):'Пенсия',v:p.pay,kind283:'pension',note:workNote2831(p)});
  }
 }catch(e){console.error(e);}
 return L;
}
// Зачисление — в начале расчёта месяца: счета месяца (settleLiving32) платятся уже с пенсией. Сумма — на том же тике и тем
// же состоянием, что строка. «Что произошло» (stories.js) считает движение денег внутри расчёта — пенсию прибавляем после.
function pensionCredit2831(v){s.cash+=v;s.clock.income=fin2831(s.clock.income)+v;}
function finance2831(base,self,args){
 let v=0;
 try{
  if(typeof s!=='undefined'&&s&&!s.dead&&s.clock&&s.age>=18){
   const st=st283();
   if(st&&!(st.w2831&&st.w2831.t===s.clock.ticks)){v=workPension2831();if(v>=.5){st.w2831={t:s.clock.ticks,v};pensionCredit2831(v);}}
  }
 }catch(e){console.error(e);v=0;}
 const out=base.apply(self,args);
 try{if(v>=.5&&s&&!s.dead&&Number.isFinite(s.clock?.receiptFinance))s.clock.receiptFinance+=v;}catch(e){console.error(e);}
 return out;
}
if(on2831){
 // Строки: туда же, где пенсионные строки 283 (образ жизни 282 видит их как регулярный доход).
 if(typeof lifestyleBase282==='object'&&lifestyleBase282&&typeof lifestyleBase282.lines27514==='function'){
  const b=lifestyleBase282.lines27514;
  lifestyleBase282.lines27514=function(...args){return lines2831(b.apply(this,args));};
 }else if(B2831.lines27514){
  lines27514=function(...args){return lines2831(B2831.lines27514.apply(this,args));};
 }
 // Месяц: до образа жизни 282 — его предел по счёту видит пенсию, как строку.
 if(typeof lifestyleBase282==='object'&&lifestyleBase282&&typeof lifestyleBase282.monthlyFinance==='function'){
  const b=lifestyleBase282.monthlyFinance;
  lifestyleBase282.monthlyFinance=function(...args){return finance2831(b,this,args);};
 }else if(B2831.monthlyFinance){
  monthlyFinance=function(...args){return finance2831(B2831.monthlyFinance,this,args);};
 }
 if(B2831.monthlyBudget)monthlyBudget=function(...args){
  const b=B2831.monthlyBudget.apply(this,args);
  try{
   if(b&&s&&!s.dead&&s.age>=18&&s.clock&&typeof at27514==='function'){
    const v=fin2831(at27514(1,workPension2831));
    if(v>=.5){b.income+=v;b.free+=v;}
    b.pension2831=v;
   }
  }catch(e){console.error(e);}
  return b;
 };
 // Прогноз: кэш прогона на один расчёт; пометка «пенсия», когда она начнёт приходить при работе.
 if(B2831.forecast27514)forecast27514=function(n=6,...rest){
  const own=!fc2831;if(own)fc2831=new Map();
  let out;
  try{out=B2831.forecast27514.call(this,n,...rest);}
  finally{if(own)fc2831=null;}
  try{
   if(!s||s.dead||s.age<18||!Array.isArray(out)||typeof at27514!=='function')return out;
   if(out.some(r=>r.notes?.includes('пенсия')))return out;
   let prev=workPension2831()>=.5||retired283();
   for(const row of out){
    const now=at27514(row.k,()=>workPension2831()>=.5,row.k>1?out[row.k-2].cash:s.cash);
    if(now&&!prev){row.notes.push('пенсия');break;}
    prev=now;
   }
  }catch(e){console.error(e);}
  return out;
 };
}

// ---------- образ жизни 282: откладывают до конца заработка ----------

// Пенсия идёт, а вы работаете: заработок кончится с работой (workEndAge283), а не с пенсией — доля образа жизни перед
// пенсией прежняя (у пенсионера без работы — как в 283).
if(on2831&&typeof lifestyleAge282==='object')try{
 const d=Object.getOwnPropertyDescriptor(lifestyleAge282,'retire'),g=d&&d.get;
 if(g)Object.defineProperty(lifestyleAge282,'retire',{configurable:true,enumerable:true,get(){
  try{
   if(s&&s.clock&&!s.dead&&s.age>=18&&calm2831(()=>{
    if(!paidJob283())return false;
    const st=st283(),r=ret2831(st);
    return !!(st&&(r?.work2831||!r&&rule2831(s.country).start==='age'&&ageReached283()));
   }))return workEndAge283();
  }catch(e){}
  return g.call(this);
 }});
}catch(e){console.error(e);}

// ---------- экран: «Пенсия и пособия», «Финансы» ----------

if(on2831&&B2831.pensionHint283)pensionHint283=function(...args){
 try{
  const p=calm2831(workPay2831);
  if(p&&p.pay>=.5)return p.mode==='pre'?baseShort2831(p)+' '+money(p.pay)+'/мес. · пока работаете':'пенсия '+money(p.pay)+'/мес. · '+(p.cut>0?'меньше из-за заработка':p.kind==='full'?'и при работе':'часть, пока работаете');
 }catch(e){console.error(e);}
 return B2831.pensionHint283.apply(this,args);
};
if(on2831&&B2831.financeBuild2734)financeBuild2734=function(ctx,...rest){
 const card=B2831.financeBuild2734.call(this,ctx,...rest);
 try{
  if(!card||!s||s.dead||s.age<18)return card;
  const p=calm2831(workPay2831);if(!p||!(p.pay>=.5))return card;
  const m=(card.more||[]).find(x=>x&&x.title==='Пенсия');
  if(m)m.text=p.mode==='pre'?cap2831(baseShort2831(p))+' — '+money(p.pay)+' в месяц, пока работаете; пенсия по стажу — после ухода с работы. Подробнее — «Пенсия и пособия».'
   :'Пенсия — '+money(p.pay)+' в месяц: '+workNote2831(p)+'. Подробнее — «Пенсия и пособия».';
 }catch(e){console.error(e);}
 return card;
};
// Карточка 275.44: строка «Пенсия» работающего — сколько приходит и почему; статус — «Пенсия идёт и при работе», а пока её
// не назначили (назначат в начале следующего месяца) — об этом.
function card2831(x,p,assigned){
 if(!x||!p)return x;
 const rows=(x.rows||[]).slice(),i=rows.findIndex(r=>r&&r.label==='Пенсия');
 if(p.mode==='pre'){
  const row={label:'Пока работаете',value:money(p.pay)+'/мес.',note:baseShort2831(p)+'; пенсия по стажу — после ухода с работы'};
  rows.splice(i>=0?i+1:0,0,row);
 }else if(i>=0){
  const old=String(rows[i].note||'').split(' · ').filter(t=>t&&t!=='пока работаете, не приходит');
  rows[i]={...rows[i],value:p.pay>=.5?money(p.pay)+'/мес.':rows[i].value,note:[...old,workNote2831(p)].filter(Boolean).join(' · ')};
  if(p.pay>=.5)x.status=assigned?{text:'Пенсия идёт и при работе',tone:'ok'}:{text:'Пенсию назначат в начале следующего месяца',tone:'ok'};
 }
 x.rows=rows;
 return x;
}
if(on2831&&B2831.pensionMenu283)pensionMenu283=function(...args){
 let p=null,assigned=false;
 try{p=calm2831(workPay2831);assigned=!!ret2831(st283());}catch(e){console.error(e);}
 if(!p)return B2831.pensionMenu283.apply(this,args);
 const sh=show;
 show=function(title,text,opts,...rest){
  show=sh;
  let t=String(text||'');
  const sent=workSentence2831(p);
  if(p.mode==='pre')t=t+' '+sent;
  else t=t.replace('Пока работаете, пенсия не приходит.',sent);
  // Пенсию назначат в начале следующего месяца сама — «Выйти на пенсию» (работа закончится) не предлагаем.
  if(p.mode==='work'&&!assigned&&Array.isArray(opts))opts=opts.filter(o=>!/^Выйти на пенсию/.test(String(o?.label||'')));
  // Карточка 275.44: подменяем её сборку на один показ.
  const nc=typeof nextCard273!=='undefined'?nextCard273:null;
  if(nc&&nc.kind==='pension27544'&&typeof nc.build==='function'){
   const b=nc.build;
   nc.build=function(...a){
    const x=card2831(b.apply(this,a),p,assigned);
    for(const m of x?.more||[])if(m&&typeof m.text==='string')m.text=p.mode==='pre'?(m.text.includes(sent)?m.text:m.text+' '+sent):m.text.replace('Пока работаете, пенсия не приходит.',sent);
    return x;
   };
  }
  return sh.call(this,title,t,opts,...rest);
 };
 try{return B2831.pensionMenu283.apply(this,args);}finally{if(show!==sh)show=sh;}
};
// Открытие страницы: пенсии, назначенные до 283.1, получают отметку (основа для стран без роста — стаж сейчас).
adopt2831();
