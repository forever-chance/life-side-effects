'use strict';
// Сборка 283.1 «Пенсия работающим» (CHANGES-283.txt, раздел 283.1; просьба 102 п. 2). Таблица стран — pensions2831-data.js
// (pensionWork2831). Подключается последним перед bootstrap61.js: оборачивает функции 283 поверх fixes27544 (окно «Пенсия и
// пособия»), inflation294 (индекс пенсии, at27514) и fixes27563 (снимок стажа, end283/pensionCalc283).
//
// • В странах, где пенсия по возрасту не зависит от ухода с работы (start 'age': nl, ru, us, br, jp, de, uk, ca, au, kr, no),
//   её назначают в пенсионный возраст страны — работаете вы или нет (begin283, запись «Пенсия назначена»; без работы — сразу,
//   без трёх месяцев ожидания). Работа не прерывается, конец работы (workEndAge283) прежний.
// • Пока работаете, пенсия идёт по правилу страны (workPay2831): целиком, долей (Испания), только базовая часть, уменьшенная
//   из-за заработка (earnings test: Япония, Корея, Австралия, ЮАР, США до полного возраста) или никак (Марокко). Где пенсию
//   дают только после ухода (start 'leave'), а пенсионер снова устроился, — то же правило (work); в Мексике, Таиланде и ЮАР
//   до пенсии по стажу работающему платят всеобщую (pre 'base', запись «Пенсия при работе»).
// • Деньги: строка «Пенсия» в «Финансах» (lifestyleBase282.lines27514 — образ жизни 282 видит её как регулярный доход),
//   прогноз (at27514: месяц назначения внутри прогноза — то же состояние, что после begin283, со снимком стажа 275.63 и годом
//   назначения 294), monthlyBudget (at27514(1)), зачисление — pensionCredit2831 сразу после расчёта месяца, до образа жизни
//   282 (его предел по счёту видит пенсию, как строка). Банк видит её (bankPension283, mortgageIncome2759).
// • Работа после назначения повышает пенсию только там, где это так в жизни (grow): иначе по странам без роста пенсия — по
//   снимку стажа на день назначения (st.ret.rec27563), по остальным — по нынешнему стажу; итог, как в 275.63, не меньше снимка.
// Случайные числа игры не тратятся (расчёты — под calm282).

const fin2831=v=>Number.isFinite(v)?v:0;
const B2831={
 begin283:typeof begin283==='function'?begin283:null,
 retired283:typeof retired283==='function'?retired283:null,
 pensionCalc283:typeof pensionCalc283==='function'?pensionCalc283:null,
 bankPension283:typeof bankPension283==='function'?bankPension283:null,
 pensionHint283:typeof pensionHint283==='function'?pensionHint283:null,
 pensionMenu283:typeof pensionMenu283==='function'?pensionMenu283:null,
 at27514:typeof at27514==='function'?at27514:null,
 forecast27514:typeof forecast27514==='function'?forecast27514:null,
 monthlyBudget:typeof monthlyBudget==='function'?monthlyBudget:null,
 monthlyFinance:typeof monthlyFinance==='function'?monthlyFinance:null,
 lines27514:typeof lines27514==='function'?lines27514:null,
 financeBuild2734:typeof financeBuild2734==='function'?financeBuild2734:null,
 mortgageIncome2759:typeof mortgageIncome2759==='function'?mortgageIncome2759:null
};
const on2831=!!(B2831.begin283&&B2831.retired283&&B2831.pensionCalc283&&typeof pensionWork2831==='object');
let busy2831=0,fake2831=0;
function calm2831(fn){return typeof calm282==='function'?calm282(fn):fn();}

// ---------- правило страны ----------

function rule2831(cc){return (typeof pensionWork2831==='object'&&pensionWork2831[cc])||{start:'leave',work:'none',grow:true};}
function grow2831(cc){return rule2831(cc).grow!==false;}
// Пенсия считается сейчас без вложенной проверки «назначат ли» (inflation294 спрашивает retired283 внутри pensionCalc283).
function calc2831(o){busy2831++;try{return pensionCalc283(o||{});}finally{busy2831--;}}
// Уменьшение из-за заработка действует сейчас: до пенсионного возраста (early) или N лет после него (years).
function testOn2831(T){
 if(!T)return false;
 const am=heroAgeM283(),ra=Math.round(heroRetire283()*12);
 if(T.early&&am>=ra)return false;
 if(T.years&&am>=ra+T.years*12)return false;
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
 if(R.test&&pay>0&&testOn2831(R.test)){
  T=R.test;
  const W=wage283(s.country)/12,sal=fin2831(s.job?.salary)/12;
  const part=T.part==='top'?Math.max(0,pay-base):T.part==='base'?Math.min(pay,base):pay;
  const inc=sal+(T.withP?part:0),over=inc-fin2831(T.thr)*W;
  cut=Math.min(part*(T.cap??1),Math.max(0,held2831(T,over,W)));
  if(!(cut>=.005))cut=0;
  pay=Math.max(0,pay-cut);
 }
 return {full,pay:fin2831(pay),base,kind,cut,test:T,mode,c,R,cc:s.country};
}
// Назначат ли пенсию в начале месяца этого тика (без неё): страна 'age', возраст страны; работающему — если что-то платят.
function due2831(st){
 if(!st||st.ret||!s||s.dead||s.age<18)return false;
 const R=rule2831(s.country);
 if(R.start!=='age'||!ageReached283())return false;
 if(!paidJob283())return true;
 return payFor2831(st,R,'work').pay>=.5;
}
// Пенсия работающего на текущем тике; null — не идёт (или не работаете: тогда пенсию платит ben283).
function workPay2831(){
 if(!on2831||typeof s==='undefined'||!s||s.dead||!s.clock||s.age<18)return null;
 const st=st283();if(!st||!paidJob283())return null;
 const R=rule2831(s.country);
 if(st.ret){const p=payFor2831(st,R,'work');return p.pay>=.5?p:{...p,pay:0};}
 if(R.start==='age'&&ageReached283()){const p=payFor2831(st,R,'work');return p.pay>=.5?p:null;}
 if(R.pre==='base'&&ageReached283()){const p=payFor2831(st,R,'pre');return p.pay>=.5?p:null;}
 return null;
}
function workPension2831(){try{const p=calm2831(workPay2831);return p&&p.pay>=.5?p.pay:0;}catch(e){console.error(e);return 0;}}

// ---------- тексты ----------

function whyText2831(p){return p.test&&p.test.why?p.test.why.replace('{T}',money(thrMoney2831(p.test))):'';}
function baseName2831(p){return p.R.base||'базовую часть';}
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
 if(p.mode==='pre')return 'пока работаете — всеобщая, по стажу — после ухода с работы';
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
 st.ret={tick:t,cut:0,ageM:heroAgeM283(),...(working?{work2831:1}:{})};
 if(!jobHeld283())st.job=null;
 if(st.claim&&!st.claim.closed)st.claim.closed=t;
 const c=calc2831();
 if(c.amount>=.5)log('Пенсия назначена',pensionText283(c)+(working?' '+workSentence2831(p):''),'Пенсия',true);
 else log('Пенсии нет',noPension2831(c),'Пенсия',true);
}
// Всеобщая пенсия работающему до пенсии по стажу (Мексика, Таиланд, ЮАР): запись один раз.
function preBase2831(st){
 const R=rule2831(s.country);
 if(st.ret||st.pre2831!=null||R.pre!=='base'||!paidJob283()||!ageReached283())return;
 const p=payFor2831(st,R,'pre');if(!(p.pay>=.5))return;
 st.pre2831=s.clock.ticks;
 log('Пенсия при работе',workSentence2831(p),'Пенсия',true);
}
if(on2831){
 begin283=function(st,...rest){
  // Без работы — до прежнего begin283: иначе он сначала назначил бы пособие по безработице за работу, потерянную в прошлом
  // месяце (в возраст страны пособия уже нет — есть пенсия).
  try{if(st&&!st.ret&&!jobHeld283()&&calm2831(()=>due2831(st)))calm2831(()=>assign2831(st,false));}catch(e){console.error(e);}
  const out=B2831.begin283.call(this,st,...rest);
  // С работой — после: прежний begin283 снимает работу по возрасту (67 лет и 3 мес.) и сам назначает пенсию без неё.
  try{
   if(st&&!st.ret&&calm2831(()=>due2831(st)))calm2831(()=>assign2831(st,paidJob283()));
   else if(st&&!st.ret)calm2831(()=>preBase2831(st));
  }catch(e){console.error(e);}
  return out;
 };
 // «На пенсии»: и тот, кому её назначат в этом месяце в стране 'age' (строки, прогноз, карточка видят её до begin283).
 retired283=function(...args){
  const b=B2831.retired283.apply(this,args);
  if(b||busy2831)return b;
  try{busy2831++;return calm2831(()=>due2831(st283()));}catch(e){console.error(e);return b;}finally{busy2831--;}
 };
 // Рост пенсии после назначения: по странам без роста (grow:false) — стаж на день назначения (снимок 275.63).
 pensionCalc283=function(o={},...rest){
  const st=typeof st283==='function'?st283():null,r0=st?.ret?.rec27563;
  if(!st||!r0||typeof r0!=='object')return B2831.pensionCalc283.call(this,o,...rest);
  const merged={};let diff=false;
  for(const k of new Set([...Object.keys(st.rec||{}),...Object.keys(r0)])){
   const v=grow2831(k)?st.rec[k]:r0[k];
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
}

// ---------- прогноз: месяц назначения внутри него ----------

// В месяц k0 прогноза пенсию назначат (begin283): на месяцы k ≥ k0 — то же состояние, что будет после назначения: st.ret
// с тиком и годом назначения (индекс правила 294) и снимком стажа на начало месяца k0 (275.63 снимает его до того, как
// месяц назначения прибавится к стажу).
if(on2831&&B2831.at27514)at27514=function(k,fn,...rest){
 const base=B2831.at27514;
 if(fake2831||typeof s==='undefined'||!s||s.dead||!s.clock||!(k>=1)||s.age<18)return base.call(this,k,fn,...rest);
 let st=null;try{st=st283();}catch(e){}
 if(!st||st.ret||rule2831(s.country).start!=='age')return base.call(this,k,fn,...rest);
 // Возраст страны далеко (с запасом на смену возраста по годам) — назначения в прогнозе нет.
 if(heroAgeM283()+k<Math.round(heroRetire283()*12)-24)return base.call(this,k,fn,...rest);
 let k0=null,snap=null,meta=null;
 fake2831++;
 try{
  for(let j=1;j<=k;j++)if(base.call(this,j,()=>calm2831(()=>due2831(st283())),...rest)){k0=j;break;}
  if(k0!=null){
   snap=base.call(this,k0,()=>JSON.parse(JSON.stringify(st283().rec||{})),...rest);
   meta=base.call(this,k0,()=>({t:s.clock.ticks,y:s.year,am:heroAgeM283(),w:paidJob283()}),...rest);
  }
 }finally{fake2831--;}
 if(k0==null)return base.call(this,k,fn,...rest);
 return base.call(this,k,function(...a){
  const x=st283();
  if(!x||x.ret)return fn.apply(this,a);
  x.ret={tick:meta.t,cut:0,ageM:meta.am,y294:meta.y,rec27563:snap,fake2831:1,...(meta.w?{work2831:1}:{})};
  try{return fn.apply(this,a);}finally{if(x.ret&&x.ret.fake2831)x.ret=null;}
 },...rest);
};

// ---------- строки «Финансов», месяц, monthlyBudget, прогноз ----------

function lines2831(L){
 if(!L||L.minor||typeof s==='undefined'||!s||s.dead||s.age<18)return L;
 try{
  const p=calm2831(workPay2831);
  if(p&&p.pay>=.5){
   const i=L.inc.findIndex(l=>l.id==='own');
   L.inc.splice(i>=0?i+1:L.inc.length,0,{id:'pension2831',label:'Пенсия',v:p.pay,kind283:'pension',note:workNote2831(p)});
  }
 }catch(e){console.error(e);}
 return L;
}
// Зачисление — после расчёта месяца (как depositCredit294), сумма — на том же тике и тем же состоянием, что строка (до него).
function pensionCredit2831(v){
 s.cash+=v;s.clock.income=fin2831(s.clock.income)+v;
 if(Number.isFinite(s.clock.receiptFinance))s.clock.receiptFinance+=v;
}
function finance2831(base,self,args){
 let v=0,st=null;
 try{
  if(typeof s!=='undefined'&&s&&!s.dead&&s.clock&&s.age>=18){
   st=st283();
   if(st&&!(st.w2831&&st.w2831.t===s.clock.ticks))v=workPension2831();
  }
 }catch(e){console.error(e);v=0;}
 const out=base.apply(self,args);
 try{
  if(v>=.5&&st&&s&&!s.dead&&s.pension283===st){st.w2831={t:s.clock.ticks,v};pensionCredit2831(v);}
 }catch(e){console.error(e);}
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
 // Прогноз: пометка «пенсия», когда она начнёт приходить при работе.
 if(B2831.forecast27514)forecast27514=function(n=6,...rest){
  const out=B2831.forecast27514.call(this,n,...rest);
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
    const st=st283();
    return !!(st&&(st.ret?.work2831||!st.ret&&rule2831(s.country).start==='age'&&ageReached283()));
   }))return workEndAge283();
  }catch(e){}
  return g.call(this);
 }});
}catch(e){console.error(e);}

// ---------- экран: «Пенсия и пособия», «Финансы» ----------

if(on2831&&B2831.pensionHint283)pensionHint283=function(...args){
 try{const p=calm2831(workPay2831);if(p&&p.pay>=.5)return 'пенсия '+money(p.pay)+'/мес. · '+(p.mode==='pre'?'всеобщая, пока работаете':p.cut>0?'меньше из-за заработка':p.kind==='full'?'и при работе':'часть, пока работаете');}catch(e){console.error(e);}
 return B2831.pensionHint283.apply(this,args);
};
if(on2831&&B2831.financeBuild2734)financeBuild2734=function(ctx,...rest){
 const card=B2831.financeBuild2734.call(this,ctx,...rest);
 try{
  if(!card||!s||s.dead||s.age<18)return card;
  const p=calm2831(workPay2831);if(!p||!(p.pay>=.5))return card;
  const m=(card.more||[]).find(x=>x&&x.title==='Пенсия');
  if(m)m.text='Пенсия — '+money(p.pay)+' в месяц: '+workNote2831(p)+'. Подробнее — «Пенсия и пособия».';
 }catch(e){console.error(e);}
 return card;
};
// Карточка 275.44: строка «Пенсия» работающего — сколько приходит и почему; статус — «Пенсия идёт и при работе».
function card2831(x,p){
 if(!x||!p)return x;
 const rows=(x.rows||[]).slice(),i=rows.findIndex(r=>r&&r.label==='Пенсия');
 if(p.mode==='pre'){
  const row={label:'Пока работаете',value:money(p.pay)+'/мес.',note:workNote2831(p)};
  rows.splice(i>=0?i+1:0,0,row);
 }else if(i>=0){
  const old=String(rows[i].note||'').split(' · ').filter(t=>t&&t!=='пока работаете, не приходит');
  rows[i]={...rows[i],value:p.pay>=.5?money(p.pay)+'/мес.':rows[i].value,note:[...old,workNote2831(p)].filter(Boolean).join(' · ')};
  if(p.pay>=.5)x.status={text:'Пенсия идёт и при работе',tone:'ok'};
 }
 x.rows=rows;
 return x;
}
if(on2831&&B2831.pensionMenu283)pensionMenu283=function(...args){
 let p=null;try{p=calm2831(workPay2831);}catch(e){console.error(e);}
 if(!p)return B2831.pensionMenu283.apply(this,args);
 const sh=show;
 show=function(title,text,opts,...rest){
  show=sh;
  let t=String(text||'');
  const sent=workSentence2831(p);
  if(p.mode==='pre')t=t+' '+sent;
  else t=t.replace('Пока работаете, пенсия не приходит.',sent);
  // Карточка 275.44: подменяем её сборку на один показ.
  const nc=typeof nextCard273!=='undefined'?nextCard273:null;
  if(nc&&nc.kind==='pension27544'&&typeof nc.build==='function'){
   const b=nc.build;
   nc.build=function(...a){
    const x=card2831(b.apply(this,a),p);
    for(const m of x?.more||[])if(m&&typeof m.text==='string')m.text=p.mode==='pre'?(m.text.includes(sent)?m.text:m.text+' '+sent):m.text.replace('Пока работаете, пенсия не приходит.',sent);
    return x;
   };
  }
  return sh.call(this,title,t,opts,...rest);
 };
 try{return B2831.pensionMenu283.apply(this,args);}finally{if(show!==sh)show=sh;}
};
