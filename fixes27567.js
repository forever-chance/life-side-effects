'use strict';
// Сборка 275.67 «Сверка №7» — последним перед bootstrap61.js (после fixes27566.js). Точечные правки старых файлов помечены
// «275.67»: family270.js (personCity62 — порядок условий), save264.js (уход со страницы — через глобальный flushSave264),
// parents303.js (pt-02 — один раз на партнёра), jobs299.js (серия отказов), game.js (деньги к 18 — gift18_27567).
// Случайные числа игры не тратятся, отрисовка не пишет в s, прогноз = факт.
//
// A2. Продолжение 274: деньги наследника — не больше 2× оценки сбережений 275.45 (не меньше месяца расходов) + наследство.
//     Просьба друга в долг (stories.js lifeStory 'loan') — только у того, у кого самого нет этой суммы.
// A3. Наследник с работой и очной учёбой, у которого неделя не сходится, — учится заочно (part276), строкой в первой записи.
// A4. Продолжение 274: «дом» development22 — нынешний (иначе «Семья предлагает поддержку» после переезда, которого не было).
// A8. Вкусы героя (tastes27522) и договорённость о жилье у родителей (family17.household) заводятся в месяце, при открытии
//     и начале жизни, а не на отрисовке.
// B1. Прогноз денег родни: оплата учёбы (family27 bio27.study) после доли за жильё — в postMonth301.
// B2. Хозяйка — не родитель (бабушка): её кошелёк family27 за месяц (доход − 0,65 расходов, дети 301) до доли за жильё — в
//     household27514 и в прогнозе.
// B3. Прогноз и monthlyBudget при ответе на просьбу о часах 302: на месяц k — зарплата и часы по chain302 (страховка 284,
//     пенсия работающим 283.1 видят новые часы и зарплату), множитель own27514 внутри — только отпуск.
// B4. monthlyBudget у живущего с родителями при «Экономить максимально»: скидка на еду — по доле родителей после зачисления.
// B5. Время не встаёт без пункта: пункт, остановивший ход, погас в том же месяце — ход возвращается; уведомление,
//     пришедшее, пока ход держит такой пункт, тоже держит ход.
// B6. Карманные деньги (family231) — строка «Карманные деньги» в «Финансах» ребёнка и в monthlyBudget.
// B8. Окна 298 и 300 не ставятся, пока ждёт окно 303.
// B9. Отпуск за свой счёт 302: «Сейчас вы получаете» в предложениях 297/299 — обычная зарплата с пометкой.

const B27567={
 savingsApply27545:typeof savingsApply27545==='function'?savingsApply27545:null,
 startLifeStory:typeof startLifeStory==='function'?startLifeStory:null,
 transformLife274:typeof transformLife274==='function'?transformLife274:null,
 tastes27522q:typeof tastes27522q==='function'?tastes27522q:null,
 advanceMonth,
 loadCharacter:typeof loadCharacter==='function'?loadCharacter:null,
 start:typeof start==='function'?start:null,
 postMonth301:typeof postMonth301==='function'?postMonth301:null,
 household27514:typeof household27514==='function'?household27514:null,
 forecast27514:typeof forecast27514==='function'?forecast27514:null,
 at27514:typeof at27514==='function'?at27514:null,
 monthlyBudget,
 lines27514:typeof lines27514==='function'?lines27514:null,
 busy298:typeof busy298==='function'?busy298:null,
 busy300:typeof busy300==='function'?busy300:null,
 curText297:typeof curText297==='function'?curText297:null,
 acceptJob16:typeof acceptJob16==='function'?acceptJob16:null
};
const fin27567=v=>Number.isFinite(+v)?+v:0;

// ======================= A2. Деньги наследника =======================
// Кошельки людей (autonomy55, family54, aging58) копят половину и больше дохода — у близкого к 60 годам миллионы. При
// продолжении на счёт шло всё. Теперь свои деньги — не больше 2× оценки savingsEstimate27545 (и не меньше месяца
// расходов страны: у молодого оценка 0), наследство от умершего героя (estates58) — сверху, целиком.
// Кошельки людей не трогаются (это затронет 298, 301 и наследство) — следующий шаг.
const heir27567={k:2,floorMonths:1};
function heirCap27567(F,O,R){
 const C=countries[F.country];if(!C)return Infinity;
 const prev=s;let est=0;
 s=F;try{est=typeof savingsEstimate27545==='function'?savingsEstimate27545(R,F.country,O?.saveId||''):0;}finally{s=prev;}
 return Math.max(heir27567.k*fin27567(est),C.cost/12*heir27567.floorMonths);
}
if(B27567.savingsApply27545)savingsApply27545=function(c,...rest){
 try{
  if(c&&!c.done&&c.F&&c.R&&c.R.age>=18){ /* несовершеннолетнему — его карманные, как было */
   const {F,O,R}=c,inh=typeof inherited27545==='function'?inherited27545(O,R):0;
   const had=fin27567(F.cash),cap=heirCap27567(F,O,R),own=Math.max(0,had-inh);
   if(own>cap){F.cash=cap+inh;F.heir27567={had:Math.round(had),cap:Math.round(cap),cut:Math.round(own-cap)};}
  }
 }catch(e){console.error(e);}
 return B27567.savingsApply27545.call(this,c,...rest);
};
// Друг просит в долг (stories.js): у кого самого есть эта сумма, тот не просит — просит другой друг без денег; просить некому —
// сначала приходит «Круг» (сюжеты идут по порядку loan, circle), потом заём ждёт друга без денег (раз в полгода, до 5 лет) и
// закрывается как пропущенный (в completed, без записи).
const loanWait27567=60;
if(B27567.startLifeStory)startLifeStory=function(type,p,...rest){
 try{
  if(type==='loan'&&p&&s&&!s.stories?.active){
   const amount=c().cost*.06,has=q=>typeof parentAvailable17==='function'&&parentAvailable17(q)>amount*(typeof wallets308Cfg!=='undefined'?wallets308Cfg.loanHas:1); /* 308: «подушка» — несколько сумм займа */
   if(has(p)){
    const done=s.stories?.completed||[];
    const alt=s.people.find(q=>q!==p&&q.alive&&q.age>=18&&['Друг','Знакомство','Знакомый'].includes(q.role)&&!done.some(e=>e.id===q.id)&&!has(q));
    if(!alt){ /* просить некому: «Круг» не ждёт — идёт первым; после него заём закрывается пропущенным, без записи */
     const n=s.stories;
     if(n&&!done.some(e=>e.type==='circle'))return B27567.startLifeStory.call(this,'circle',p,...rest);
     if(n&&!done.some(e=>e.type==='loan')){ /* ждём друга, которому правда не хватает: раз в полгода, до 5 лет */
      const T=s.clock?.ticks||0;n.loanWait27567??=T;
      if(T-n.loanWait27567>=loanWait27567){done.push({type:'loan',id:null,ending:'skip27567',year:s.year});delete n.loanWait27567;n.nextAt=T+10;}
      else n.nextAt=T+6;
     }
     return;
    }
    p=alt;
   }
  }
 }catch(e){console.error(e);}
 return B27567.startLifeStory.call(this,type,p,...rest);
};

// ======================= A8. Отрисовка не пишет в s =======================
// Вкусы героя — чистая выборка tastesPure27553 (зерно жизни): без записи их видит отрисовка, записываются в месяце.
// Один и тот же список на жизнь (в памяти страницы, по ссылке на s): повторный вызов отдаёт тот же массив, а месяц
// записывает именно его.
const tastesMemo27567=new WeakMap();
function tastesPureMemo27567(){
 if(!s||typeof tastesPure27553!=='function')return null;
 const key=(s.visualSeed33||'x')+'|'+(s.birthCountry||s.country||''); /* зерно вкусов — то же, что у tastesPure27553 */
 let m=tastesMemo27567.get(s);
 if(!m||m.key!==key){m={key,list:tastesPure27553()};tastesMemo27567.set(s,m);}
 return m.list;
}
if(B27567.tastes27522q)tastes27522q=function(...a){
 if(s&&Array.isArray(s.tastes27522))return s.tastes27522;
 const l=tastesPureMemo27567();
 return l||B27567.tastes27522q.apply(this,a);
};
// Договорённость о жилье у родителей (family17 parentLiving17) заводится при первом обращении: у ребёнка, которому месяц
// её не спрашивает, — на отрисовке. Теперь её заводят месяц (конец advanceMonth), открытие и начало жизни и продолжение 274
// (settle27567); прежний путь «при первом обращении» остался для кликов (переезд к родителям и т. п.) — договорённость
// возвращают и меняют по ссылке (agreements21, тесты), прозрачной подмены без записи у неё быть не может.
// У ребёнка у родителей договорённость не заводится вовсе — ни отрисовкой, ни окнами: та же, без записи (месяц ребёнка
// её не спрашивает, заводит её месяц после 18 лет).
if(typeof parentLiving17==='function'){
 const plBase27567=parentLiving17;
 parentLiving17=function(...a){
  if(!(s&&s.age<18&&s.family17))return plBase27567.apply(this,a); /* после проверки: у ребёнка — ни на отрисовке, ни в окнах («Финансы», «Жильё») */
  const f=s.family17,had=Object.prototype.hasOwnProperty.call(f,'household'),before=f.household;
  const out=plBase27567.apply(this,a);
  if(f.household!==before){if(had)f.household=before;else delete f.household;}
  return out;
 };
}
function settle27567(){
 if(!s||s.dead||!s.clock)return;
 try{if(!Array.isArray(s.tastes27522)){const l=tastesPureMemo27567();if(l&&l.length)s.tastes27522=l;}}catch(e){console.error(e);}
 // Взрослый у родителей: договорённость о доле заводит месяц. У ребёнка её не заводим вовсе (месяц её не спрашивает;
 // заведённая заранее меняет ход детской жизни — verify2722_feed): на отрисовке — без записи (обёртка ниже).
 try{if(s.age>=18&&s.housing?.mode==='parents'&&s.housing.active&&typeof parentLiving17==='function')parentLiving17();}catch(e){console.error(e);}
}

// ======================= A3, A4. Продолжение жизни =======================
if(B27567.transformLife274)transformLife274=function(F,O,R,...rest){
 const out=B27567.transformLife274.call(this,F,O,R,...rest);
 const prev=s;s=F;
 try{
  // A4: «дом» для поводов семьи (development22) — нынешний.
  try{if(typeof development22==='function'){const d=development22();d.home22=[s.country,residenceCity(),s.housing.mode].join('|');delete d.homeChange22;}}catch(e){console.error(e);}
  // A3: работа и очная учёба не помещаются в неделю — заочно.
  try{
   const t=typeof path16==='function'?path16().study:null;
   if(s.job&&t&&t.status!=='paused'&&!t.partTime276&&typeof week276==='function'&&week276().free<0){
    t.partTime276=true;t.part27567=s.clock.ticks;
    const first=(s.log||[]).find(e=>e.continued274);
    if(first&&typeof first.text==='string')first.text+=' С работой очная учёба в неделю не помещается — учитесь заочно.';
   }
  }catch(e){console.error(e);}
  settle27567();
 }finally{s=prev;}
 return out;
};

// ======================= B1. Учёба родни в прогнозе денег родителя =======================
// family27 familyMonth27 (autonomousMonth — после доли за жильё и машины) списывает плату за месяц учёбы взрослой родни,
// если денег хватает и учится в своей стране; в прогнозе — те же условия, пройденные месяцы считаются внутри прогноза.
let fcStudy67=null;
function studyFee27567(p,v,t){
 const b=p?.bio27,st=b?.study;
 if(!st||!p.alive||!(p.age>=18)||typeof kin27!=='function'||!kin27(p)||(s.family27?.last??-1)>=t)return v;
 const pr=typeof prog16==='function'?prog16(st.program):null;if(!pr||p.country!==pr.country)return v;
 const box=fcStudy67?(fcStudy67[p.id]??={t:-1,n:0}):null;
 const done=fin27567(st.progress)+(box?box.n:0),end=st.months27537||pr.months;
 if(done>=end)return v;
 const fee=fin27567(pr.fee);
 if(v>=fee){v-=fee;if(box&&t>box.t){box.t=t;box.n++;}}
 return v;
}
if(B27567.postMonth301)postMonth301=function(p,cash,t,...rest){
 const v=B27567.postMonth301.call(this,p,cash,t,...rest);
 try{return studyFee27567(p,v,t);}catch(e){console.error(e);return v;}
};

// ======================= B2. Хозяйка — не родитель =======================
// Бабушка (после 289/300) в режиме 'parents' (occupant не из parents17): месяц сначала обновляет её кошелёк family27
// (familyMonthly17: доход − 0,65 расходов, у 301 — минус траты на детей дома), потом берёт долю за жильё.
function hostOf27567(){
 try{
  const deal=s&&s.housing?.mode==='parents'&&typeof parentLiving17==='function'?parentLiving17():null,p=deal?living(deal.parentId):null;
  if(!p||(typeof parents17==='function'&&parents17().includes(p)))return null;
  return p;
 }catch(e){return null;}
}
function hostCredit27567(p,cash,t){
 let v=fin27567(cash);
 const b=p.bio27;
 if(!b||typeof kin27!=='function'||!kin27(p)||!p.alive||!(p.age>=18)||b.walletTick===t)return v;
 const C=countries[p.country];if(!C)return v;
 v=typeof wallet308==='function'?wallet308(p,v,C.wage*(b.job?.incomeRatio??b.pension??0)/12,C.cost*.65/12,kidsPay308(p)):Math.max(0,v+(C.wage*(b.job?.incomeRatio??b.pension??0)-C.cost*.65)/12); // 308: как family27
 try{const pay=typeof kidsBill301==='function'?fin27567(kidsBill301().pay?.[p.id]):0;if(pay>0)v=Math.max(0,v-pay);}catch(e){}
 return v;
}
let fcHost67=null;
if(B27567.household27514)household27514=function(...args){
 const t=s?.clock?.ticks,p=hostOf27567();
 if(!p||(s.family17?.lastMonth??-1)===t)return B27567.household27514.apply(this,args);
 const st=fcHost67&&fcHost67.p===p&&Object.prototype.hasOwnProperty.call(fcHost67.cash,t)?fcHost67:null;
 const keep=p.privateCash;let out,pre=keep;
 try{
  pre=typeof preMonth301==='function'?preMonth301(p,st?st.cash[t]:keep,t):(st?st.cash[t]:keep);
  p.privateCash=hostCredit27567(p,pre,t);
  out=B27567.household27514.apply(this,args);
  if(st&&!Object.prototype.hasOwnProperty.call(st.cash,t+1)){
   const fx=fxRate86(p.country)||1;
   let nx=Math.max(0,p.privateCash-(+out?.support||0)/fx)+(+out?.rent||0)/fx;
   if(typeof postMonth301==='function')nx=postMonth301(p,nx,t);
   st.cash[t+1]=nx;
  }
 }finally{p.privateCash=keep;}
 return out;
};
let fcPocket67=null; /* B6: деньги взрослых ребёнка из месяца в месяц прогноза — {cash:{тик:{id:privateCash}}} */
if(B27567.forecast27514)forecast27514=function(...args){
 const kh=fcHost67,ks=fcStudy67,kp=fcPocket67;
 try{const p=hostOf27567();fcHost67=p?{p,cash:{[s.clock.ticks+1]:p.privateCash}}:null;}catch(e){fcHost67=null;}
 fcStudy67={};
 fcPocket67=s&&s.age<18?{cash:{}}:null;
 try{return B27567.forecast27514.apply(this,args);}finally{fcHost67=kh;fcStudy67=ks;fcPocket67=kp;}
};

// ======================= B3. Часы 302 в прогнозе =======================
// Шаги часов (ответ «да», «ступенью ниже», возврат через полгода) месяц применяет к работе (begin302: зарплата и часы),
// прогноз умножал только зарплату в own27514. Теперь на месяц k работа такая, какой будет: зарплата × chain302(T+k).mul,
// s.workHours = chain302(T+k).h — страховка работодателя 284 (порог 30 ч) и пенсия работающим 283.1 видят то же, что
// месяц; множитель own27514 и livingQuote68 внутри — только отпуск за свой счёт.
let in302_27567=false;
if(B27567.at27514)at27514=function(k,fn,...rest){
 if(in302_27567||!s?.job||!s.hours302||typeof chain302!=='function'||typeof payMul302!=='function'||!(s.age>=18))return B27567.at27514.call(this,k,fn,...rest);
 let ch=null;
 try{ch=chain302(s.clock.ticks+k);}catch(e){ch=null;}
 const j=s.job;
 if(!ch||!Number.isFinite(ch.mul)||(ch.mul===1&&ch.h===s.workHours))return B27567.at27514.call(this,k,fn,...rest);
 const sal=j.salary,wh=s.workHours,h28=j.hours28,had28=Object.prototype.hasOwnProperty.call(j,'hours28'),pm=payMul302;
 in302_27567=true;
 try{
  j.salary=sal*ch.mul;
  if(ch.h>0){s.workHours=ch.h;j.hours28=ch.h;}
  payMul302=function(t){try{return typeof leaveEff302==='function'&&leaveEff302(t)?0:1;}catch(e){return 1;}};
  return B27567.at27514.call(this,k,fn,...rest);
 }finally{
  payMul302=pm;j.salary=sal;s.workHours=wh;if(had28)j.hours28=h28;else delete j.hours28;in302_27567=false;
 }
};

// ======================= B4, B6. monthlyBudget =======================
// B6. Карманные деньги героя 6–17 (family231 monthlyFinance): min(деньги взрослых, cost × доля по достатку), раз в месяц.
const pocket27567={low:.001,mid:.003,high:.006};
// Месяц платит карманные после своего расчёта (familyBase231.monthlyFinance): у родителей уже прошёл их месяц
// (familyMonthly17 с расходами на детей 301), у опекуна-родственника — пополнение кошелька family27. Поэтому сумма — по их
// деньгам ПОСЛЕ месяца (`pocketAfter67`), а в прогнозе деньги переходят из месяца в месяц (`fcPocket67`), как fcPar27563.
function pocketAdults67(){try{return typeof minorExpenseAdults137==='function'?minorExpenseAdults137():parents17();}catch(e){return [];}}
function pocketCash67(p,t){
 const m=fcPocket67?.cash?.[t];
 return m&&Object.prototype.hasOwnProperty.call(m,p.id)?m[p.id]:fin27567(p.privateCash);
}
function pocketAfter67(p,cash,t){
 if(!p?.alive)return 0;
 if(typeof parents17==='function'&&parents17().includes(p)&&p.finance17){
  if(s.family17?.lastMonth===t)return cash; /* их месяц уже прошёл на этом тике */
  const keep=p.privateCash,run=()=>parentCredit27563(p,typeof preMonth301==='function'?preMonth301(p,cash,t):cash); /* как livingPay301 */
  try{return typeof withKids301==='function'?withKids301(run,null,[]):run();}finally{p.privateCash=keep;}
 }
 return hostCredit27567(p,cash,t);
}
function pocket27567v(){
 if(!s||!s.clock||!(s.age>=6&&s.age<18))return 0;
 const f=s.family17,t=s.clock.ticks;if(f&&f.pocketTick231===t)return 0;
 const k=pocket27567[s.background]??pocket27567.mid,cap=c().cost*k;
 if(typeof parentCredit27563!=='function')return Math.max(0,Math.min(typeof expenseAvailable231==='function'?expenseAvailable231():0,cap));
 const adults=pocketAdults67(),after={};let avail=0;
 for(const p of adults){const v=pocketAfter67(p,pocketCash67(p,t),t);after[p.id]=v;avail+=Math.max(0,v)*(fxRate86(p.country)||1);}
 const v=Math.max(0,Math.min(avail,cap));
 const st=fcPocket67;
 if(st&&!Object.prototype.hasOwnProperty.call(st.cash,t+1)){ /* следующий месяц прогноза: минус карманные — по порядку взрослых, как expenseParts23 */
  let left=v;const nx={};
  for(const p of adults){const fx=fxRate86(p.country)||1,a=Math.max(0,after[p.id])*fx,n=Math.min(left,a);left-=n;nx[p.id]=Math.max(0,after[p.id])-n/fx;if(typeof postMonth301==='function'&&parents17().includes(p))nx[p.id]=postMonth301(p,nx[p.id],t);}
  st.cash[t+1]=nx;
 }
 return v;
}
if(B27567.lines27514)lines27514=function(...args){
 const L=B27567.lines27514.apply(this,args);
 try{
  if(L&&L.minor&&Array.isArray(L.inc)){const v=pocket27567v();if(v>=.5)L.inc.push({id:'pocket27567',label:'Карманные деньги',v,note:'от родителей'});}
 }catch(e){console.error(e);}
 return L;
};
monthlyBudget=function(...args){
 const b=B27567.monthlyBudget.apply(this,args);
 try{
  if(!b||!s||s.dead)return b;
  // B6
  if(s.age<18&&s.age>=5&&typeof at27514==='function'){
   const v=at27514(1,pocket27567v);
   if(v>0){b.income=fin27567(b.income)+v;if(Number.isFinite(b.free))b.free+=v;b.pocket27567=v;}
  }
  // B4: fixes27563 сдвинул долю родителей с «до зачисления» (before) на «после» (after); скидка на еду finance40 при
  // «Экономить максимально» — тоже по after.
  if(s.age>=18&&Number.isFinite(b.parents27563)&&typeof finance40==='function'&&finance40().strategy==='frugal'){
   const deal=parentLiving17(),p=deal?living(deal.parentId):null;
   if(p){
    const corr=c().cost*(.55-deal.personalRatio)/12,before=Math.min(corr,parentAvailable17(p)),after=before+b.parents27563;
    const child=childBudget150(),cityFood=typeof cityFood126==='function'?cityFood126(child.count):c().cost*(.18+child.count*.12)/12;
    const d=.3*(Math.max(0,cityFood-after)-Math.max(0,cityFood-before));
    if(Math.abs(d)>.004){b.cost-=d;if(Number.isFinite(b.free))b.free+=d;b.frugal27567=d;}
   }
  }
 }catch(e){console.error(e);}
 return b;
};

// ======================= B5. Время не встаёт без пункта =======================
// Пункт, остановивший идущее время (stop27563), гаснет сам в том же месяце (приглашение initiative68 'date' после дня
// рождения), а holds27563 снимает его где угодно — и время стояло без окна и пункта. Ход возвращает resumeGone27567 (ниже),
// когда ни один пункт не ждёт ответа и нет окна и очереди. Уведомление (notice61 и прочие KIND27563),
// пришедшее, пока ход держит такой пункт, — тоже держит ход (раньше holds27563 при проверке «время шло» снимал погасший
// пункт и уведомление в список не попадало).
function free27567(){return !!(s&&s.clock&&!s.dead&&!s.pending.length&&!$('#modal').open&&!(typeof selectingChoice!=='undefined'&&selectingChoice));}
if(typeof KIND27563!=='undefined'&&typeof stops27563==='function'){
 for(const name of Object.keys(KIND27563)){
  const base=window[name];if(typeof base!=='function')continue;
  window[name]=function(...args){
   let held=false;try{held=!!(s?.clock&&!s.clock.running&&stops27563().length);}catch(e){}
   const out=base.apply(this,args);
   try{
    if(held&&out&&out.id&&s?.clock&&!s.clock.running&&!s.dead){
     const L=stops27563(),k=KIND27563[name];
     if(!L.some(x=>x.kind===k&&x.id===out.id))s.clock.stop27563=[...L,{kind:k,id:out.id}].slice(-12);
    }
   }catch(e){}
   return out;
  };
 }
}
// holds27563 снимает погасшие пункты (и весь список, если ни один не ждёт) — где угодно: при проверке «время шло» у
// нового источника, в resolvePending и settleChoice. Ход возвращали только две последние, и только если список ещё был:
// список, опустевший в другом месте, оставлял время стоять навсегда. Теперь опустевший при стоящем времени список
// оставляет отметку s.clock.gone27567; ход возвращается, как только окна и очереди нет (конец месяца, settleChoice,
// resolvePending). Своя пауза игрока (toggleClock) отметку снимает.
if(typeof holds27563==='function'){
 const hb27567=holds27563;
 holds27563=function(...a){
  const had=typeof stops27563==='function'?stops27563().length:0;
  const out=hb27567.apply(this,a);
  try{if(had&&!out&&!stops27563().length&&s?.clock&&!s.clock.running&&!s.dead)s.clock.gone27567=1;}catch(e){}
  return out;
 };
}
// После проверки: ход возвращается, только если в «Ожидают ответа» нет других открытых пунктов, которые сами
// останавливают время (вид из stopKinds277, decisionActive24, не отложен «×» — та же holdOne27563).
function openStops27567(){
 try{
  if(typeof decisionItems24!=='function'||typeof stopKinds277!=='object')return false;
  for(const i of decisionItems24()||[]){
   const r=i?.ref;if(!r||!stopKinds277[r.kind])continue;
   if(typeof holdOne27563==='function'?holdOne27563({kind:r.kind,id:r.id}):decisionActive24(r))return true;
  }
 }catch(e){console.error(e);}
 return false;
}
function resumeGone27567(){
 try{
  const x=s?.clock;if(!x||typeof stops27563!=='function'||typeof resume27563!=='function')return;
  if(x.running||s.dead){delete x.gone27567;return;}
  if(!x.gone27567&&!stops27563().length)return;
  if(!free27567()||holds27563())return;
  if(openStops27567())return; /* время держит другой открытый пункт, который сам останавливает время; ответят — ход вернётся */
  delete x.gone27567;delete x.stop27563;resume27563();
  if(typeof clockCarry!=='undefined')clockCarry=0;
  if(typeof clockStamp!=='undefined')clockStamp=Date.now();
 }catch(e){console.error(e);}
}
advanceMonth=function(...args){
 try{if(s?.clock?.running)delete s.clock.gone27567;}catch(e){}
 const out=B27567.advanceMonth.apply(this,args);
 resumeGone27567();
 settle27567();
 return out;
};
{
 const scBase27567=settleChoice,rpBase27567=resolvePending,tcBase27567=toggleClock;
 settleChoice=function(...args){const out=scBase27567.apply(this,args);resumeGone27567();return out;};
 resolvePending=function(...args){const out=rpBase27567.apply(this,args);resumeGone27567();return out;};
 toggleClock=function(...args){try{if(s?.clock)delete s.clock.gone27567;}catch(e){}return tcBase27567.apply(this,args);};
}
// 304: жизнь при открытии страницы открывается после загрузки скриптов (openLife304 → loadCharacter), и починки «при
// загрузке файла» (`if(s){…}` в конце файлов) её не застают. engine05.js чистил очередь от недействительных событий
// (cleanPending05) — теперь и при открытии жизни (verify277b «старое сохранение»).
if(B27567.loadCharacter)loadCharacter=function(...args){
 const out=B27567.loadCharacter.apply(this,args);
 try{if(s?.clock)delete s.clock.gone27567;}catch(e){} /* B5: отметка не переживает загрузку */
 try{if(s&&!s.dead&&typeof cleanPending05==='function'){if(typeof engineState05==='function')engineState05();cleanPending05();}}catch(e){console.error(e);}
 settle27567();
 return out;
};
if(B27567.start)start=function(...args){
 const out=B27567.start.apply(this,args);
 settle27567();
 return out;
};
try{if(s?.clock)delete s.clock.gone27567;}catch(e){} /* B5: жизнь, открытая saves.js раньше файла (режим 'ls') */
settle27567(); // активную жизнь saves.js открывает раньше этого файла

// ======================= B7. Деньги к 18 =======================
// Раньше — cost × {0,15 / 0,6 / 2} по достатку, из воздуха. Теперь — из денег взрослых, которые платили за ребёнка
// (родители или опекун), не больше того, что у них есть сверх трёх месяцев своих нужд; бедной семье (ступень 298:
// «тяжело» — 0,3, «очень тяжело» — ничего) меньше. gift18_27567 зовёт game.js nextYear (точка «275.67»).
const gift18Cfg27567={k:{low:.15,mid:.6,high:2},keep:3,pov:{2:.3,3:0}};
function gift18Plan27567(){
 const want=c().cost*(gift18Cfg27567.k[s.background]??gift18Cfg27567.k.mid);
 let step=0;
 try{const a=s.age;s.age=17;try{step=typeof pov298==='function'?pov298().step||0:0;}finally{s.age=a;}}catch(e){step=0;}
 const mul=gift18Cfg27567.pov[step]??1;
 const adults=(typeof minorExpenseAdults137==='function'?minorExpenseAdults137():typeof parents17==='function'?parents17():[]).filter(p=>p&&p.alive);
 const parts=adults.map(p=>{
  const C=countries[p.country]||c(),a=p.finance17,need=C.cost*(a?.expenseRatio??.45)/12+fin27567(a?.obligations);
  const fx=fxRate86(p.country)||1;
  return {p,fx,free:Math.max(0,fin27567(p.privateCash)-gift18Cfg27567.keep*need)*fx};
 });
 const pool=parts.reduce((n,x)=>n+x.free,0);
 return {want,mul,step,parts,pool,give:Math.max(0,Math.min(want*mul,pool))};
}
function gift18_27567(){
 try{
  const P=gift18Plan27567();let left=P.give;
  for(const x of P.parts){if(left<=0)break;const n=Math.min(left,x.free);x.p.privateCash=Math.max(0,fin27567(x.p.privateCash)-n/x.fx);left-=n;}
  const g=P.give-Math.max(0,left);
  const care=s.family17?.care136,ad=P.parts.map(x=>x.p),one=ad.length===1?ad[0]:null;
  const who=care?.kind==='residential'||!ad.length?'none':one&&!(typeof parents17==='function'&&parents17().length>1&&parents17().includes(one))?'one':'parents';
  s.gift18_27567={want:Math.round(P.want),give:Math.round(g),step:P.step,who,pid:who==='one'?one.id:null};
  return g;
 }catch(e){console.error(e);return 0;}
}
// Текст записи «Совершеннолетие»: по тому, что семья смогла дать.
// Кто давал — по факту: родители, один взрослый (мама, бабушка-опекун, приёмная мама — роль kinLabel2757, имя не склоняется),
// никто (детский дом, взрослых нет).
function gift18Text27567(g){
 const G=s.gift18_27567||{},w=G.want||1;
 if(G.who==='none')return 'Отложить для вас было некому: начинаете с нуля.';
 const p=G.who==='one'?living(G.pid)||s.people.find(q=>q.id===G.pid):null;
 if(p){
  const L=String((typeof kinLabel2757==='function'?kinLabel2757(p):'')||p.role||'').trim(),f=p.gender==='f';
  if(L){
   const cap=L[0].toUpperCase()+L.slice(1),gen=typeof kinGenitive2757==='function'?kinGenitive2757(L):(typeof roleGenitive268==='function'?roleGenitive268(p):'');
   if(!(g>=1))return gen?`У ${gen} сейчас нет свободных денег: начинаете с нуля.`:'Свободных денег в семье сейчас нет: начинаете с нуля.';
   if(g<w*.5)return `${cap} ${f?'смогла':'смог'} дать немного — сколько было свободно.`;
   return `${cap} ${f?'помогла':'помог'} накопить на первые шаги.`;
  }
 }
 if(!(g>=1))return 'Родителям сейчас нечего отложить для вас: начинаете с нуля.';
 if(g<w*.5)return 'Родители смогли дать немного — сколько было свободно.';
 return null;
}

// ======================= B8. Одно окно детства за раз — и с 303 =======================
function has303_27567(){
 try{return (s.pending||[]).some(q=>/303$/.test(String(q?.type||'')))||(s.director277?.g?.held||[]).some(h=>/303$/.test(String(h?.q?.type||'')));}catch(e){return false;}
}
if(B27567.busy298)busy298=function(...a){return B27567.busy298.apply(this,a)||has303_27567();};
if(B27567.busy300)busy300=function(...a){return B27567.busy300.apply(this,a)||has303_27567();};

// ======================= B9. Отпуск за свой счёт и предложения работы =======================
// «Сейчас вы получаете» и порог 85% — по обычной зарплате (j.salary), в отпуске — с пометкой, а не «0».
function onLeave27567(){try{return !!(s?.job&&typeof leaveNow302==='function'&&leaveNow302(s.clock.ticks));}catch(e){return false;}}
const leaveMark27567=' (в отпуске за свой счёт)';
if(B27567.curText297)curText297=function(...a){const t=B27567.curText297.apply(this,a);return onLeave27567()?t+leaveMark27567:t;};
if(B27567.acceptJob16)acceptJob16=function(...args){
 if(!onLeave27567())return B27567.acceptJob16.apply(this,args);
 const old=show;
 show=function(title,text,...rest){
  show=old;
  if(typeof text==='string')text=text.replace('/мес. на руки, здесь','/мес. на руки'+leaveMark27567+', здесь');
  return old.call(this,title,text,...rest);
 };
 try{return B27567.acceptJob16.apply(this,args);}finally{show=old;}
};

// ======================= C2. Первая запись: «Решение закрыто…» у информационных записей =======================
// Запись с пунктом «Ожидают ответа», который только сообщал (веха, «Понятно»), после прочтения писала «Решение закрыто
// или срок ответа истёк.» — решать там было нечего.
if(typeof eventButtons23==='function'){
 const ebBase27567=eventButtons23;
 eventButtons23=function(e,...rest){
  try{
   const ref=e?.decision24||e?.offer23;
   if(ref&&!decisionActive24(ref)){
    const q=decisionRecord24(ref);
    if(q&&(q.status==='read'||ref.kind==='life61'&&typeof info27530!=='undefined'&&info27530.has(q.type)))return '';
   }
  }catch(err){}
  return ebBase27567.call(this,e,...rest);
 };
}

// ======================= C3. «Финансы» ребёнка =======================
// «Приходит — пособие» при подработке; строка «Подработка» повторяла пометку «Приходит»; ребёнку видны взрослые кнопки.
function minorIn27567(){
 try{return (at27514(1,lines27514).inc||[]).filter(l=>l.v>=.5);}catch(e){return [];}
}
if(typeof financeBuild2734==='function'){
 const fbBase27567=financeBuild2734;
 financeBuild2734=function(ctx,...rest){
  const card=fbBase27567.call(this,ctx,...rest);
  try{
   if(card&&s&&s.age<18&&Array.isArray(card.rows)){
    const inc=minorIn27567(),gig=card.rows.find(r=>r.label==='Подработка'),r1=card.rows.find(r=>r.label==='Приходит');
    const names=inc.map(l=>l.id==='gig298'?'подработка':String(l.label).toLowerCase()).filter((x,i,a)=>a.indexOf(x)===i);
    if(r1)r1.note=gig&&names.length===1&&names[0]==='подработка'?'':names.join(' · ');
    for(const m of card.more||[])if(m&&typeof m.text==='string')m.text=m.text.replace(/^Приходит — [^.]*\./,'Приходит — '+(names.length?names.join(', '):'постоянных поступлений нет')+'.');
   }
  }catch(e){console.error(e);}
  return card;
 };
}
// Взрослые действия «Финансов» (кредиты, автоплатежи, лимиты, залог, кризис) до 18 лет не показываются.
const adultFin27567=/^(Кредиты и прежние финансовые действия|Автоплатежи|Дополнительные лимиты|Возврат и удержания из залога|Кризис и возвращение)/;
if(typeof financeMenu==='function'){
 const fmBase27567=financeMenu;
 financeMenu=function(...args){
  if(!(s&&s.age<18))return fmBase27567.apply(this,args);
  const old=show;
  show=function(title,text,opts,...rest){show=old;if(Array.isArray(opts))opts=opts.filter(o=>!adultFin27567.test(String(o?.label||'')));return old.call(this,title,text,opts,...rest);};
  try{return fmBase27567.apply(this,args);}finally{show=old;}
 };
}

// ======================= C7. Часы 302: «Почему N%» и карточка просьбы =======================
// Слагаемые «Почему» давали другой итог (каждое округлялось само): теперь округлённые слагаемые складываются в шанс на
// карточке — разницу округления берёт самое большое слагаемое; если шанс упёрся в предел — так и сказано.
if(typeof whyText302==='function'){
 whyText302=function(o){
  const cn=typeof inCountry27536==='function'?inCountry27536(o.cc):'в стране';
  const n=x=>Math.round(x*100),total=n(o.p),raw=o.base+o.parts.reduce((m,x)=>m+x.d,0);
  const free=Math.abs(clamp302(raw)-raw)<1e-9&&Math.abs(o.p-raw)<1e-9;
  let base=n(o.base);const parts=o.parts.map(x=>({...x,n:n(x.d)}));
  if(free){
   const diff=total-(base+parts.reduce((m,x)=>m+x.n,0));
   if(diff){const big=parts.slice().sort((a,b)=>Math.abs(b.d)-Math.abs(a.d))[0];if(big)big.n+=diff;else base+=diff;}
  }
  const sg=v=>(v>0?'+':'−')+Math.abs(v);
  const list=a=>a.map(x=>x.label.charAt(0).toLowerCase()+x.label.slice(1)+' ('+sg(x.n)+')').join(', ');
  const up=parts.filter(x=>x.n>0),dn=parts.filter(x=>x.n<0);
  const out=['Как обычно '+cn+': '+base+'%.'];
  if(up.length)out.push('Выше: '+list(up)+'.');
  if(dn.length)out.push('Ниже: '+list(dn)+'.');
  if(!free&&!o.notes.length)out.push(raw>o.p?'Выше '+total+'% шанс не бывает.':'Ниже '+total+'% шанс не опускается.');
  for(const x of o.notes)out.push(x+'.');
  out.push('Итого '+total+'%.');
  return out.join(' ');
 };
}
// Карточка «Попросить N ч/нед.»: месяц ответа и шанс — по одному разу (строки «Ответ» и «Шанс согласия»), без повтора в
// тексте над карточкой и в подсказке кнопки.
if(typeof askMenu302==='function'){
 const amBase27567=askMenu302;
 askMenu302=function(...args){
  if(typeof nextCard273==='undefined')return amBase27567.apply(this,args);
  const old=show;
  show=function(title,text,opts,...rest){
   show=old;
   try{
    const c=nextCard273;
    if(c&&c.kind==='hoursAsk302'&&typeof c.build==='function'){
     const b=c.build;c.build=(...a)=>{const r=b(...a);if(r&&typeof r.sub==='string')r.sub=r.sub.replace(/ Ответ [^;]*;/,'');return r;};
     if(typeof text==='string')text=text.replace(/ Ответ [^;]*;/,'');
     if(Array.isArray(opts)&&opts[0]&&!opts[0].disabled)opts=[{...opts[0],hint:''},...opts.slice(1)];
    }
   }catch(e){console.error(e);}
   return old.call(this,title,text,opts,...rest);
  };
  try{return amBase27567.apply(this,args);}finally{show=old;}
 };
}

// ======================= C8. Серые кнопки старых окон — с причиной =======================
function patchShow27567(name,fix){
 const base=window[name];if(typeof base!=='function')return;
 window[name]=function(...args){
  const old=show;
  show=function(title,text,opts,...rest){show=old;try{if(Array.isArray(opts))opts=fix(opts,args,title)||opts;}catch(e){console.error(e);}return old.call(this,title,text,opts,...rest);};
  try{return base.apply(this,args);}finally{show=old;}
 };
}
const noMoney27567=()=>s.age<18?'У родителей сейчас не хватает денег':'На счёте не хватает денег';
patchShow27567('incidentMenu56',(opts,[id])=>{
 const q=incidents56().events.find(q=>q.id===id),active=q&&activeIncident56(q);
 return opts.map(o=>o&&o.disabled&&!o.why&&/^(Организовать осмотр|Заменить телефон|Заменить колесо) · /.test(o.label)?{...o,why:active?noMoney27567():'Время на решение прошло'}:o);
});
patchShow27567('childHealthMenu55',(opts,[id])=>{
 const q=childhood55().requests.find(q=>q.id===id),active=q&&childRequestActive55(q);
 return opts.map(o=>o&&o.disabled&&!o.why&&/^Организовать осмотр/.test(o.label)?{...o,why:active?noMoney27567():'Время на решение прошло'}:o);
});
// «Направить 0 ₽ в счёт долга» — нечего направлять: кнопки нет.
patchShow27567('repayMenu61',opts=>opts.map(o=>o&&o.disabled&&/^Направить .* в счёт долга$/.test(o.label)?{...o,hidden:true}:o));
patchShow27567('housingPerson42',(opts,[id])=>{
 const p=living(id),f=housingState42(),aid=(f.cooldowns['aid:'+id]??-1)>s.clock.ticks,stay=(f.cooldowns['stay:'+id]??-1)>s.clock.ticks;
 const later='Недавно уже просили — можно вернуться к этому позже';
 const why=o=>{
  if(/^Попросить временно приютить/.test(o.label))return s.housing.occupant===id?'Вы и так живёте здесь':p&&p.country!==s.country?'Живёт в другой стране':p&&p.inner.trust<50?'Пока не настолько доверяете друг другу':stay?later:'';
  if(/^Попросить (помочь со счётом|взаймы на оплату счёта)/.test(o.label))return aid?later:!helpTargets42().length?'Неоплаченных счетов нет':/взаймы/.test(o.label)?'Вы уже должны этому человеку':'';
  return '';
 };
 return opts.map(o=>{if(!o||!o.disabled||o.why)return o;const w=why(o);return w?{...o,why:w}:o;});
});
patchShow27567('billTermsMenu35',(opts,[id])=>{
 const d=s.debts.find(d=>d.id===id),p=d?.repayment35,q=d?.negotiation35;
 const w=!d||d.balance<=0?'Счёт уже оплачен':p&&['active','review'].includes(p.status)?'График по этому счёту уже идёт':q&&q.status==='offered'?'Сначала ответьте на предложение кредитора':q&&s.clock.ticks<q.retryAt?'Снова поговорить с кредитором можно '+(typeof sinceMonth273==='function'?sinceMonth273(q.retryAt):'позже'):'';
 return opts.map(o=>o&&o.disabled&&!o.why&&/^Попросить (12 платежей|3 месяца отсрочки)/.test(o.label)&&w?{...o,why:w}:o);
});
// Просьбы к родителю в «Деньгах семьи» (окно без имени функции) — по подписи.
{
 const showBase27567=show;
 show=function(title,text,opts,...rest){
  try{
   if(Array.isArray(opts)&&opts.some(o=>o&&o.disabled&&!o.why&&/^Попросить оплатить (лечение|университет)$/.test(o.label))){
    opts=opts.map(o=>{
     if(!o||!o.disabled||o.why)return o;
     if(o.label==='Попросить оплатить лечение')return {...o,why:!s.illness?'Сейчас лечить нечего':'Лечение уже оплачено'};
     if(o.label==='Попросить оплатить университет')return {...o,why:'Сначала нужно место в вузе: предложение о зачислении'};
     return o;
    });
   }
  }catch(e){console.error(e);}
  return showBase27567.call(this,title,text,opts,...rest);
 };
}

// ======================= Веха 67 и «Другой ритм» (275.44) — запись дальше шестой =======================
// fixes27544 сливает «Другой ритм» с вехой 67, только если запись среди шести последних; в год, когда одновременно
// умирает родня (запись «Имущество после утраты» на каждого), она уходит дальше — и в «Истории» оставались обе.
if(typeof queueMilestone166==='function'){
 const qmBase27567=queueMilestone166;
 queueMilestone166=function(age,title,body,...rest){
  try{
   if(age===67&&s&&!s.dead&&!s.milestones166?.[67]&&Array.isArray(s.log)){
    const near=s.log.slice(0,6).some(e=>e&&e.title==='Другой ритм'&&e.age===s.age&&e.year===s.year);
    const i=near?-1:s.log.slice(0,40).findIndex(e=>e&&e.title==='Другой ритм'&&e.age===s.age&&e.year===s.year);
    if(i>=0){s.log.splice(i,1);body='Постоянная работа завершена. '+body+' Искать работу снова по-прежнему можно.';}
   }
  }catch(e){console.error(e);}
  return qmBase27567.call(this,age,title,body,...rest);
 };
}
