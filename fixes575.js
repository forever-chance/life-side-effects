'use strict';
// 575 «Прогноз = факт IV» — расхождения прогноза «Финансов» с месяцем по прогону 568 (отчёт — CHANGES-575.txt).
//  • Денег не хватает: месяц платит, сколько есть на счёте, а остаток счёта оставляет отдельным долгом — счёт не уходит
//    в минус (275.83). Прогноз вёл деньги дальше в минус, и каждый следующий месяц расходился с фактом на всю недостачу.
//    Теперь недостача месяца становится полем debt575 строки прогноза, а остаток — 0 (точка в fixes27514.js, clamp575);
//    на экране — по-прежнему «не хватит N». Это и было «взрослый у родителей без дохода уходит в минус»: родители не
//    платили за него, «Обычный месяц» 351 показывал как приход неоплаченный счёт.
//  • Помощь родителей на жизнь (students68): payLiving68 платит и тому, кто живёт у родителей, а строки «Финансов» не было
//    (301 прятала её). Теперь строка есть — та же livingPay301; деньги родителя в прогнозе (fcPar27563) меньше на неё.
//  • Дополнительный проект (content32): оплату в месяц, когда проект закончится, прогноз не видел. Сумма и месяц известны,
//    если неделя сходится (темп дела 1): строка «Дополнительный проект» на тике окончания, зарплата — тем же salAt411.
//  • Партнёр, который сам решил жить в другом городе (план 'home', окно 275.60): прогноз видит его отъезд в месяц срока
//    плана — с месяца после него он не живёт с вами и не платит долю общих расходов (pmove575, подмена в at27514).
//  • «Что изменилось» 351: налог за год подписан «Налог», а не «Семья» (стек обёрток taxYear27597 длиннее 14 кадров).
// Под navigator.webdriver — только с window.__fix575On. Отрисовка не пишет в s, случайных чисел игры не тратит,
// верхних let/var нет.
const B575={};
for(const k of ['lines27514','at27514','label351','taxYear27597','chargeTax97','forecast27514','monthlyBudget'])B575[k]=typeof window[k]==='function'?window[k]:null;
const Z575={lbl:'',T0:null,dep:0,job:null,ot:null,liv:null,pm:undefined};
function on575(){try{return !(typeof navigator!=='undefined'&&navigator.webdriver)||!!window.__fix575On;}catch(e){return false;}}
function live575(){return on575()&&typeof s!=='undefined'&&!!s&&!s.dead&&!!s.clock;}
function fin575(v){v=+v;return Number.isFinite(v)?v:0;}
// Прогноз: остаток не ниже нуля, недостача — долгом (fixes27514.js forecast27514).
// Проверка 575: недостачу нельзя считать до поправки образа жизни 282 — прогноз сначала вычитает образ жизни целиком, а
// недосписанное (на счёте меньше запаса) возвращает обёртка 282 уже после цикла. Обрезка в цикле поднимала остаток, и
// поправка 282 прибавлялась сверху: прогноз завышал деньги и показывал «не хватит» там, где месяц ещё платил. Поэтому у
// взрослого (обёртка 282 работает — fc282) недостача считается в ней же, после поправки (clampPost575, точка в
// lifestyle282.js), а в цикле fixes27514 — только когда 282 прогноз не правит (ребёнок).
function clamp575(){return live575()&&!(typeof fc282!=='undefined'&&fc282);}
function clampPost575(){return live575();}
window.clamp575=clamp575;window.clampPost575=clampPost575;

// ---- Тик начала расчёта (настоящий месяц): at27514 сдвигает s.clock.ticks ----
if(B575.at27514)at27514=function(...a){
 const top=!Z575.dep;
 if(top&&live575()){Z575.T0=s.clock.ticks;Z575.job=s.job?{...s.job}:null;Z575.ot=null;}
 // Партнёр, который решил жить в другом городе (план agency55 'home', окно 275.60), уезжает один в месяц срока плана:
 // в месяцах после этого он не живёт с вами и не платит долю общих расходов.
 const mv=top&&(+a[0]||0)>=2&&live575()?pmoveAt575(s.clock.ticks+(+a[0]||0)):null,P=mv?.P,keep=P?{c:P.cohabit,city:P.city18,occ:s.housing?.occupant}:null;
 if(P){P.cohabit=false;P.city18=mv.city;if(s.housing&&s.housing.occupant===P.id)s.housing.occupant=null;}
 Z575.dep++;
 try{return B575.at27514.apply(this,a);}finally{Z575.dep--;if(P){P.cohabit=keep.c;P.city18=keep.city;if(s.housing)s.housing.occupant=keep.occ;}if(top){Z575.T0=null;Z575.job=null;Z575.ot=null;}}
};
// Куда и когда уедет партнёр по своему плану, если вы не ответите «Переехать вместе» (ответ по умолчанию окна — уедет один).
// Решение — тем же finishAdultPlan55 со всеми обёртками в песочнице pure421 (переезд, отложенный 350 или из-за денег, — null).
function pmove575(){
 if(Z575.pm!==undefined&&Z575.pm.t===s.clock.ticks)return Z575.pm.v;
 let v=null;
 try{
  const P=typeof currentPartner==='function'?currentPartner():null,plan=P?.agency55?.plan;
  if(P&&plan&&plan.kind==='home'&&plan.status==='active'&&s.housing?.occupant!==P.id&&typeof livesWith75==='function'&&livesWith75(P)&&typeof pure421==='function'&&typeof finishAdultPlan55==='function'){
   const q=(typeof autonomy55==='function'?autonomy55().decisions:[]).find(x=>x.id===plan.choice);
   if(!(q&&q.together27560)){ /* проверка 575: «Поддержать, но остаться» и «на расстоянии» — тоже уедет один (plan.due) */
    const r=pure421(()=>{const c0=P.city18;finishAdultPlan55(P);return {moved:P.city18!==c0&&!P.cohabit,city:P.city18};});
    if(r&&r.moved)v={P,due:Math.max(s.clock.ticks+1,+plan.due||0),city:r.city}; // план исполнится в первый месяц не раньше срока — после денег этого месяца
   }
  }
 }catch(e){v=null;}
 Z575.pm={t:s.clock.ticks,v};return v;
}
function pmoveAt575(t){const m=pmove575();return m&&t>m.due?m:null;}
if(B575.forecast27514)forecast27514=function(...a){
 const keep=Z575.liv;Z575.liv=new WeakMap();Z575.pm=undefined;
 try{return B575.forecast27514.apply(this,a);}finally{Z575.liv=keep;Z575.pm=undefined;}
};

// ---- Дополнительный проект: месяц окончания и оплата ----
function otTask575(){return (s.clock.tasks||[]).find(t=>t&&t.kind==='overtime'&&!['paused','cancelled','completed'].includes(t.state));}
// Сколько месяцев до окончания при темпе 1 (null — темп не 1: неделя не сходится, усталость, дело ждёт).
function otPlan575(){
 if(Z575.ot)return Z575.ot;
 let r={need:null};
 try{
  const t=otTask575();
  if(t&&s.job&&typeof taskPace276==='function'&&typeof planPace276==='function'){
   const p=taskPace276(t,planPace276('plans',.65),false,1);
   const left=fin575(t.duration)-fin575(t.progress);
   if(p===1&&left>0)r={need:Math.ceil(left-1e-9),ratio:t.rewardRatio32??.08,id:t.id,dead:false};
  }
 }catch(e){r={need:null};}
 Z575.ot=r;return r;
}
function otDue575(){
 try{
  if(!live575()||Z575.T0==null||!s.job)return 0;
  const P=otPlan575();if(P.need==null||P.dead)return 0;
  const k=s.clock.ticks-Z575.T0;if(!(k>=1))return 0;
  // Работа кончается раньше (срочный договор, сокращение, больничный, травма) — оплаты не будет.
  if(typeof contractEnds27530==='function'&&contractEnds27530()){P.dead=true;return 0;}
  if(k!==P.need)return 0;
  if(typeof payMul302==='function'&&!(fin575(payMul302(s.clock.ticks))>0))return 0; /* 302: проект в отпуске за свой счёт не оплачивают */
  const j0=Z575.job||s.job;
  const sal=typeof salAt411==='function'?salAt411(j0,s.clock.ticks):fin575(s.job.salary);
  return fin575(sal)*fin575(P.ratio);
 }catch(e){return 0;}
}

// ---- Помощь родителей на жизнь у родителей (students68 payLiving68) ----
function liv575(){
 try{
  if(!live575()||s.housing?.mode!=='parents'||typeof livingPay301!=='function')return null;
  const plan=s.students68?.support;if(!plan||plan.status!=='active')return null;
  const t=s.clock.ticks;if(plan.lastPaid===t)return null;
  const st=typeof fcPar27563!=='undefined'?fcPar27563:null;
  // Проверка 575: fcPar27563 ведёт из месяца в месяц деньги только того родителя, у которого живёте; деньги второго
  // родителя (он тоже платит помощь, payLiving68 — из его кошелька) прогноз брал нынешними каждый месяц. Теперь — как
  // family301 для тех, кто живёт отдельно: после помощи месяца (r.after) и трат после месяца (postMonth301). Своя
  // таблица у каждого прохода fixes27569 (ключ — таблица fcPar27563 этого прохода).
  const box=st?(Z575.liv?.get(st)||(Z575.liv&&Z575.liv.set(st,{done:new Set(),oth:{}}).get(st))):null;
  const own=st&&Object.prototype.hasOwnProperty.call(st.cash,t)?Object.assign({},box&&box.oth[t]||{},{[st.p.id]:st.cash[t]}):null;
  const r=livingPay301(own);
  if(r&&box&&own&&!box.oth[t+1]&&typeof postMonth301==='function'){const nx={};for(const p of parents17())if(p.id!==st.p.id)nx[p.id]=postMonth301(p,r.after?.[p.id]??p.privateCash,t);box.oth[t+1]=nx;}
  if(!r||!(r.paid>=.5))return null;
  // Деньги родителя в прогнозе: следующий месяц — меньше на его часть (payLiving68 платит из его кошелька).
  const done=box?box.done:null; /* проверка 575: своя отметка у таблицы каждого прохода fixes27569 */
  if(st&&done&&!done.has(t)&&Object.prototype.hasOwnProperty.call(st.cash,t+1)&&r.parts[st.p.id]>0){
   done.add(t);
   const fx=typeof fxRate86==='function'?fin575(fxRate86(s.country,st.p.country))||1:1;
   st.cash[t+1]=Math.max(0,fin575(st.cash[t+1])-r.parts[st.p.id]*fx);
  }
  return r.paid;
 }catch(e){console.error(e);return null;}
}

if(B575.lines27514)lines27514=function(...a){
 const L=B575.lines27514.apply(this,a);
 try{
  if(L&&Array.isArray(L.inc)&&live575()){
   if(!L.minor&&!L.inc.some(l=>l.id==='living68')){const v=liv575();if(v>=.5)L.inc.push({id:'living575',label:T575.living,v,note:T575.livingNote});}
   const ot=otDue575();if(ot>=.5)L.inc.push({id:'overtime575',label:T575.overtime,v:ot,note:T575.overtimeNote});
  }
 }catch(e){console.error(e);}
 return L;
};

// Проверка 575: monthlyBudget у того, кто живёт у родителей, брал помощь на жизнь по деньгам родителей до зачисления
// месяца (students68, livingQuote68 на тике T); месяц платит её после зачисления — как строка «Помощь родителей» (та же
// livingPay301 на тике T+1). Как family301 для тех, кто живёт отдельно.
if(B575.monthlyBudget)monthlyBudget=function(...a){
 const b=B575.monthlyBudget.apply(this,a);
 try{
  if(b&&live575()&&s.age>=18&&s.housing?.mode==='parents'&&Number.isFinite(b.familyLiving68)&&typeof livingPay301==='function'&&typeof at27514==='function'){
   const r=at27514(1,()=>livingPay301(null)),v=r?fin575(r.paid):0,d=v-b.familyLiving68;
   if(Math.abs(d)>.004){b.familyLiving68=v;b.income+=d;if(Number.isFinite(b.free))b.free+=d;b.living575=d;}
  }
 }catch(e){console.error(e);}
 return b;
};

// ---- «Что изменилось» 351: налог за год ----
// Подпись — в label351 (её зовёт here351 после того, как стек уже снят): обёртка here351 сдвинула бы стек на кадр.
if(B575.label351)label351=function(...a){return Z575.lbl&&on575()?Z575.lbl:B575.label351.apply(this,a);};
function taxLbl575(fn){return function(...a){const k=Z575.lbl;Z575.lbl=T575.tax;try{return fn.apply(this,a);}finally{Z575.lbl=k;}};}
if(B575.taxYear27597)taxYear27597=taxLbl575(B575.taxYear27597);
if(B575.chargeTax97)chargeTax97=taxLbl575(B575.chargeTax97);
