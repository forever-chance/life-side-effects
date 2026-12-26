'use strict';
// Сборка 282 «Образ жизни» (CHANGES-282.txt). Исследование «почему жизни одинаковые» (docs/plans/diversity/report-0112.md,
// пункт 1): расходы домохозяйства привязаны к ценам страны, а не к доходу, — карьерист к 60 копил 42 года расходов.
// • Свободные деньги месяца — свой регулярный заработок (зарплата, пенсия или пособие, сдача жилья за вычетом налога
//   266, стипендия) + нерегулярное (выплаты из своего дела и творческие гонорары — скользящее среднее, 1/12 нового в
//   месяц, после налога 266; база — tax266().business/creative; закрытие дела не считается) − обязательное: все строки
//   «Уходит» lines27514, платёж по долгам месяца (график debts27514) и недоимка налога 266 с пеней, разложенная до дня
//   рождения, − доля партнёра и пособие на детей (они идут на общие расходы и детей). Займы, наследство, продажи — нет.
// • Образ жизни = доля уровня (lifestyleLevels282) × max(0, свободные). Нет свободных денег (бедность, без работы, на
//   деньги родителей) — ничего: прежний бюджет не меняется.
// • Привыкание — к заработку и уровню, а не к сумме: заработок вырос — сразу, упал (увольнение, пенсия) — привычный
//   s.lifestyle282.inc опускается примерно за полгода (lifestyleKeepInc282); «Скромно» выбрали — доля
//   s.lifestyle282.share опускается месяца за два (lifestyleKeepShare282). Гонорары и дело не привыкают второй раз — они
//   уже сглажены. Обязательные расходы вычитаются сразу: аренда «по карману», ребёнок, кредит урезают образ жизни в тот
//   же месяц. Привычный заработок — в валюте s.lifestyle282.country, при переезде — по курсу (как pension27512).
// • Сумма считается в начале monthlyFinance теми же функциями и на том же тике, что строка «Финансов» (at27514(1), как
//   plan27514), случайных чисел игры не тратит (calm282), списывается сразу после monthlyFinance — до задач месяца и налога в rollYear (charge282, обёртка monthlyFinance
//   поверх всех): не больше, чем на счёте сверх запаса на два месяца обязательных расходов и просроченных счетов
//   (cap282). Строка экрана,
//   monthlyBudget и прогноз берут тот же предел; прогноз ведёт привычку месяц за месяцем.
// • Банк (canBank, ипотека mortgageQuote43, кредит за машину purchaseWhy56), «по карману» (rentCap27525) и «Погасить
//   старые счета с резервом» (safeRepayment61) образ жизни не видят: он подстраивается под платёж.
// • Настроение: «С размахом» — +0,25 в месяц, пока на него тратится заметная сумма; «Скромно» без штрафа; здоровье — нет.
// • Подростку до 18 доли нет. Продолжение жизни (continue274) уровень не переносит: у нового героя «Как все».
// • Старое сохранение: s.lifestyle282 создаётся при открытии со значением по умолчанию и пустой привычкой — первый
//   месяц берёт текущую цель, без скачка.
// Случайные числа игры здесь не тратятся.

// Доли свободных денег по уровням. Подобраны прогоном tools/diversity/lives.js (CHANGES-282.txt, «Замер»): «Как все»
// 0,7 — карьерист в 60 копил медиану 171 месяц расходов, 0,8 — 88; 0,78 — норма сбережений в 40 около 0,15, медиана
// капитала в 60 около 100–120 месяцев. Поменяли доли — прогоните замер заново.
const lifestyleLevels282={
 modest:{name:'Скромно',share:.4,note:'без лишних трат',what:'На себя — немного, остальное остаётся на счёте.'},
 usual:{name:'Как все',share:.78,note:'кафе, покупки, отдых',what:'Большая часть свободных денег уходит на жизнь: кафе, вещи, отдых, подарки.'},
 lavish:{name:'С размахом',share:.95,note:'рестораны, поездки, дорогие вещи',what:'Почти всё свободное — на удовольствия. Настроение чуть лучше.'}
};
const lifestyleDefault282='usual';
// Перед пенсией откладывают больше: с from лет доля уровня плавно снижается до ×low к пенсионному возрасту героя
// (retire — как в игре: пенсия с 67, отдельной функции возраста пенсии по странам нет); с пенсии — прежняя доля, от
// пенсии. Одна функция для месяца, строки, прогноза и monthlyBudget (все идут через month282).
const lifestyleAge282={from:50,low:.6,retire:67};
function lifestyleAgeShare282(age){
 const a=lifestyleAge282;
 if(!Number.isFinite(age)||age<a.from||age>=a.retire)return 1;
 return 1-(1-a.low)*(age-a.from)/(a.retire-a.from);
}
// Привыкание: какая доля разрыва остаётся через месяц. Доход 0,8 — после увольнения образ жизни уходит примерно за
// полгода: при доходе втрое выше обязательного 70% → 46% → 27% → 12% → 0, впятеро — 75% → 55% → … → 8% на шестой
// месяц. Уровень 0,4 — «Скромно» выбрано осознанно, траты снижаются месяца за два (40% → 16% → 6% разрыва).
const lifestyleKeepInc282=.8,lifestyleKeepShare282=.4;
const lifestyleMood282={lavish:.25};
const lifestyleOrder282=['modest','usual','lavish'];

const lifestyleBase282={
 lines27514:typeof lines27514==='function'?lines27514:null,
 forecast27514:typeof forecast27514==='function'?forecast27514:null,
 monthlyBudget,monthlyFinance,rollYear,
 financeBuild2734:typeof financeBuild2734==='function'&&typeof plan27514==='function'?financeBuild2734:null,
 financeOpts2734:typeof financeOpts2734==='function'&&typeof plan27514==='function'?financeOpts2734:null,
 loadCharacter:typeof loadCharacter==='function'?loadCharacter:null
};
const on282=!!(lifestyleBase282.lines27514&&typeof at27514==='function'&&typeof debts27514==='function');
const fin282=v=>Number.isFinite(v)?v:0;
let busy282=0,quiet282=0,fc282=null;
// Расчёт образа жизни не тратит случайные числа игры: если по пути что-то впервые создаётся лениво (enrichLife,
// договорённости семьи), оно берёт числа из своего генератора, а не из Math.random игры, — ход жизни тот же, что без
// 282. Генератор — от тика, чтобы расчёт был воспроизводим.
function calm282(fn){
 const keep=Math.random;let a=((s?.clock?.ticks||0)*2654435761+282)>>>0;
 Math.random=function(){a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return((t^(t>>>14))>>>0)/4294967296;};
 try{return fn();}finally{if(Math.random!==keep)Math.random=keep;}
}

// ---------- состояние ----------

function life282(){
 if(!s||!s.country||!countries[s.country])return null;
 const st=s.lifestyle282??={level:lifestyleDefault282,inc:null,share:null,country:s.country,tick:null,amt:0,paid:0,irr:{last:null,acc:0,rate:0}};
 if(!lifestyleLevels282[st.level])st.level=lifestyleDefault282;
 st.irr??={last:null,acc:0,rate:0};
 if(!Number.isFinite(st.irr.rate))st.irr.rate=0;
 if(!st.country||!countries[st.country])st.country=s.country;
 if(st.country!==s.country){
  // Переезд: привычка и среднее нерегулярного дохода — в валюте новой страны (как pension27512, tax266).
  const r=fin282(fxRate86(st.country,s.country))||1,k=v=>Number.isFinite(v)?v*r:v;
  st.inc=st.inc==null?null:k(st.inc);st.amt=k(st.amt);st.paid=k(st.paid);st.target=st.target==null?st.target:k(st.target);
  st.irr.acc=k(st.irr.acc);st.irr.last=st.irr.last==null?null:k(st.irr.last);st.irr.rate=k(st.irr.rate);
  st.country=s.country;
 }
 for(const key of ['amt','paid'])if(!Number.isFinite(st[key]))st[key]=0;
 if(st.inc!=null&&!Number.isFinite(st.inc))st.inc=null;
 if(st.share!=null&&!Number.isFinite(st.share))st.share=null;
 return st;
}
function lifestyleLevel282(){return life282()?.level||lifestyleDefault282;}

// ---------- нерегулярный доход: своё дело и гонорары ----------

function irrNow282(){
 if(typeof tax266!=='function')return 0;
 const t=tax266();return fin282(t.business)+fin282(t.creative);
}
// Что прибавится к истории в ближайший месяц: накопленное с прошлого месяца и новое с последнего замера.
function irrPending282(st){
 const now=irrNow282();
 return {now,add:fin282(st.irr.acc)+(st.irr.last==null?0:Math.max(0,now-st.irr.last))};
}
// Нерегулярный доход в месяц — скользящее среднее (каждый месяц 1/12 нового и 11/12 прежнего): гонорар F за год
// даёт в сумме F и затухает плавно — без обрыва через 12 месяцев, на котором привыкание тратило бы лишнее.
const irrKeep282=11/12;
function irrRate282(rate,add){return fin282(rate)*irrKeep282+fin282(add)*(1-irrKeep282);}
// После налога 266.
function irrNet282(rate){
 const tax=typeof taxRate266==='function'?fin282(taxRate266()):0;
 return fin282(rate)*(1-tax);
}

// ---------- расчёт месяца ----------

const sum282=list=>(list||[]).reduce((n,l)=>n+fin282(l.v),0);
const offsetLines282=['partner','benefit'];
// Платёж по долгам в месяц тика t — тот же график, что «Долги и залоги» (debts27514 считает с тика t−1).
function debtPay282(){
 if(fc282){const k=s.clock.ticks-fc282.T0;return fc282.debts.reduce((n,q)=>n+fin282(q.pays[k-1]),0);}
 const x=s.clock,T=x.ticks;
 x.ticks=T-1;
 try{return debts27514(1).reduce((n,q)=>n+fin282(q.pays[0]),0);}finally{x.ticks=T;}
}
// Сглаживание вниз: выросло — сразу, упало — остаётся keep разрыва; маленький разрыв закрывается.
function down282(prev,now,keep,eps){
 if(prev==null||!Number.isFinite(prev)||now>=prev)return now;
 const v=now+(prev-now)*keep;return v-now<eps?now:v;
}
const eps282=()=>fin282(c().cost)/12*.005;
// Недоимка налога 266 (с пеней 10%) спишется в следующий день рождения — откладываем на неё ровными долями: 1/12 в
// месяц (не «остаток до дня рождения»: недоимка до него не меняется, и деление на убывающее число месяцев вычитало
// бы за год втрое больше и давало пилу). В прогнозе после дня рождения в окне недоимка уже оплачена — 0.
function arrears282(){
 if(typeof tax266!=='function')return 0;
 if(fc282&&fc282.bd!=null&&s.clock.ticks>fc282.bd)return 0;
 const a=fin282(tax266().arrears);if(a<=0)return 0;
 return a*1.1/12;
}
// Просроченные счета без графика: пока они висят, деньги на них образ жизни не трогает — сумма добавляется к запасу.
// (Обнулять образ жизни, пока висит хоть один счёт, — замер 282 по проверке: у прогонщика, который счета не гасит,
// старый счёт на копейки отключал образ жизни на десятилетия при миллионах на счёте.)
function overdue282(){
 return (typeof activeDebts==='function'?activeDebts():[]).filter(d=>d.type==='bill32'&&d.balance>.01&&d.repayment35?.status!=='active')
  .reduce((n,d)=>n+fin282(d.balance*(typeof debtRatio==='function'?debtRatio(d):1)),0);
}
// Месяц на текущем тике (тот, который спишут): L — строки без образа жизни. Ничего не меняет.
// from — привычка и среднее гонораров, от которых считать (по умолчанию — сохранённые).
// amount — сколько уйдёт по привычке; сколько спишется на деле, решает ещё запас на счёте (cap282).
function month282(L,level,from){
 const st=life282();if(!st)return null;
 level=level||st.level;
 const src=from||{inc:st.inc,share:st.share,rate:st.irr.rate,pend:irrPending282(st)};
 const rate=irrRate282(src.rate,src.pend.add),irr=irrNet282(rate);
 const inc=sum282(L.inc),out=sum282(L.out),debt=debtPay282(),line=id=>sum282((L.inc||[]).filter(l=>l.id===id));
 // Доля партнёра и пособие на детей идут на общие расходы и детей: уменьшают обязательное и меняются сразу.
 const offset=sum282((L.inc||[]).filter(l=>offsetLines282.includes(l.id)));
 // Сдача жилья — за вычетом налога 266 (его база — 92% аренды, платится в день рождения).
 const rentTax=line('rentout')*.92*(typeof taxRate266==='function'?fin282(taxRate266()):0);
 // К чему привыкают — свой регулярный заработок: зарплата, пенсия или пособие, сдача жилья, стипендия. Гонорары и
 // своё дело уже сглажены скользящим средним — второй раз их не сглаживаем.
 const reg=inc-offset-rentTax,arrears=arrears282(),must=out+debt-offset+arrears;
 const share=(lifestyleLevels282[level]?.share??lifestyleLevels282[lifestyleDefault282].share)*lifestyleAgeShare282(s.age);
 const habitInc=down282(src.inc,reg,lifestyleKeepInc282,eps282());
 let sh=down282(src.share,share,lifestyleKeepShare282,.005);
 // Пока привычный заработок ещё отходит от прежнего (первые месяцы пенсии, после увольнения), долю не поднимаем:
 // иначе в 67 доля сразу ×1 (lifestyleAgeShare282) множила бы ещё зарплатную привычку — образ жизни +35%.
 if(habitInc>reg+eps282()&&src.share!=null&&Number.isFinite(src.share))sh=Math.min(sh,src.share);
 const overdue=overdue282();
 const raw=Math.max(0,sh*Math.max(0,habitInc+irr-must));
 const amount=raw>=.5?raw:0;
 return {amount,target:Math.max(0,share*Math.max(0,reg+irr-must)),habitInc,share:sh,levelShare:share,rate,irrNow:src.pend.now,
  free:reg+irr-must,reg,inc,irr,out,debt,offset,arrears,overdue,level,country:s.country,
  // Запас: на образ жизни не тратят, пока на счёте меньше двух месяцев своих обязательных расходов и суммы
  // просроченных счетов.
  reserve:2*Math.max(0,out+debt-offset)+overdue,flow:inc-out-debt};
}
// Сколько спишется: не больше, чем есть сверх запаса. cash — на счёте до месяца (тогда прибавляется поток месяца)
// или после (after=true, как в charge282).
function cap282(r,cash,after){
 if(!r)return 0;
 const have=fin282(cash)+(after?0:fin282(r.flow));
 const v=Math.min(fin282(r.amount),Math.max(0,have-fin282(r.reserve)));
 return v>=.5?v:0;
}
// Строки месяца без своей строки (base lines27514 — со всеми прежними обёртками, в том числе fixes27530).
function baseLines282(){busy282++;try{return lifestyleBase282.lines27514();}finally{busy282--;}}
function adultLines282(L){return !!(L&&!L.minor&&s&&!s.dead&&s.age>=18);}
// Сколько уйдёт на образ жизни в месяц текущего тика (в контексте at27514 или внутри месяца).
// Уже списанный месяц (тик совпадает) — то, что списали; прогноз — свой ход привычки (предел — в forecast27514).
function amountAt282(L,level){
 const st=life282();if(!st||!adultLines282(L))return null;
 const t=s.clock.ticks;
 if(!level&&st.tick===t)return {amount:st.amt,paid:st.paid,done:true,level:st.level,note:st.note||''};
 if(fc282&&!level){
  if(t===fc282.tick)return fc282.last;
  const r=calm282(()=>month282(L,null,{inc:fc282.inc,share:fc282.share,rate:fc282.rate,pend:{now:fc282.now,add:fc282.add}}));
  if(r&&t===fc282.tick+1){fc282.tick=t;fc282.inc=r.habitInc;fc282.share=r.share;fc282.rate=r.rate;fc282.add=0;fc282.last=r;fc282.amts[t-fc282.T0]=r;}
  if(r)r.paid=r.amount;
  return r;
 }
 const r=calm282(()=>month282(L,level));
 if(r)r.paid=cap282(r,s.cash,false);
 return r;
}
// Ближайший месяц (как plan27514): на тике, который спишет месяц. paid — с запасом на счёте.
function next282(level){
 if(!on282||!s||s.dead||s.age<18)return null;
 const r=calm282(()=>at27514(1,()=>{const L=baseLines282();return adultLines282(L)?month282(L,level||null):null;}));
 if(r)r.paid=cap282(r,s.cash,false);
 return r;
}
// Привычка ещё не ушла: привычный доход выше нынешнего заработка или доля выше выбранной.
// Доля выше выбранной на 0,03 и больше — смена уровня, а не годовой шаг перед пенсией (lifestyleAgeShare282).
function habit282(r){return !!r&&r.amount>=.5&&(fin282(r.habitInc)>fin282(r.reg)+eps282()||fin282(r.share)>fin282(r.levelShare)+.03);}
function note282(r){
 const lv=lifestyleLevels282[r.level]||lifestyleLevels282[lifestyleDefault282];
 const parts=[lv.name.toLowerCase()];
 if(habit282(r))parts.push(fin282(r.share)>fin282(r.levelShare)+.03?'траты снижаются постепенно, месяца за два':'доход упал — траты снижаются постепенно, за полгода');
 else parts.push(lv.note);
 if(r.irr>=.5)parts.push('из гонораров и дела — в среднем '+money(r.irr)+'/мес.');
 if(r.paid<r.amount-.5)parts.push(r.paid>=.5?(r.overdue>=.5?'на счёте мало — только сверх запаса на два месяца расходов и просроченных счетов':'на счёте мало — только сверх запаса на два месяца расходов'):'');
 return parts.filter(Boolean).join(' · ');
}

// ---------- строки, прогноз, monthlyBudget ----------

if(on282)lines27514=function(...args){
 const L=lifestyleBase282.lines27514.apply(this,args);
 if(busy282||!adultLines282(L))return L;
 try{
  busy282++;
  let r;try{r=amountAt282(L);}finally{busy282--;}
  if(r&&r.paid>=.5)L.out.push({id:'lifestyle',label:'Образ жизни',v:r.paid,note:r.done?r.note:note282(r)});
 }catch(e){console.error(e);}
 return L;
};
if(on282&&lifestyleBase282.forecast27514)forecast27514=function(n=6,...rest){
 const st=s&&!s.dead&&s.age>=18?life282():null;
 if(!st||fc282)return lifestyleBase282.forecast27514.call(this,n,...rest);
 const T=s.clock.ticks,pend=irrPending282(st);
 // bd — тик месяца, после которого день рождения (налог за год и недоимка — в rollYear), как в forecast27514.
 let bd=null;{const m0=s.clock.month,bm=s.birthMonth??0;for(let k=1;k<=n;k++)if((m0+k)%12===bm){bd=T+k;break;}}
 fc282={T0:T,tick:T,bd,inc:st.inc,share:st.share,rate:st.irr.rate,now:pend.now,add:pend.add,debts:debts27514(n),amts:{},last:null};
 const amts=fc282.amts;let out;
 try{out=lifestyleBase282.forecast27514.call(this,n,...rest);}
 finally{fc282=null;}
 // Как charge282: не больше, чем на счёте сверх запаса на два месяца обязательных расходов.
 try{
  let shift=0,dsum=0; /* 575: недостача (debt575) — после поправки образа жизни, а не до неё */
  for(const row of out){
   const r=amts[row.k],A=fin282(r?.amount);
   if(A>0){
    const avail=row.cash+shift+A+fin282(row.tax)+fin282(row.after532)/* 532: что списывают после образа жизни (штраф 513) */,paid=Math.min(A,Math.max(0,avail-fin282(r.reserve))),d=A-(paid>=.5?paid:0);
    if(d>0){shift+=d;row.left+=d;row.out-=d;}
   }
   row.cash+=shift;
   /* 575: месяц не уводит счёт в минус — недостача становится отдельным счётом (275.83). Здесь, после поправки образа жизни: недосписанное раньше уже вернулось на счёт; поправка идёт в shift — её видят и следующие строки, и остаток к началу месяца (fixes27569). */
   if(row.cash<0&&typeof clampPost575==='function'&&clampPost575()){const x=-row.cash;shift+=x;dsum+=x;row.cash=0;row.short575=x;}
   if(dsum)row.debt575=dsum;
   row.lifestyle282=A;row.shift282=shift; /* 275.69: сколько недосписано к концу месяца (для остатка следующих месяцев, fixes27569) */
  }
 }catch(e){console.error(e);}
 return out;
};
monthlyBudget=function(...args){
 const b=lifestyleBase282.monthlyBudget.apply(this,args);
 if(!on282||busy282||quiet282||!s||s.dead||s.age<18||!b)return b;
 try{
  busy282++;let r;try{r=next282();}finally{busy282--;}
  const A=fin282(r?.paid);
  if(A>=.5){b.cost+=A;b.free-=A;}
  b.lifestyle282=A;
 }catch(e){console.error(e);}
 return b;
};
// Банк и «по карману» — без образа жизни: он подстраивается под платёж.
// safeRepayment61 («Погасить старые счета с резервом») — тоже: сколько можно отдать по счетам — как до 282.
for(const name of ['canBank','purchaseWhy56','mortgageQuote43','rentCap27525','safeRepayment61']){
 const base=window[name];
 if(typeof base!=='function')continue;
 window[name]=function(...args){quiet282++;try{return base.apply(this,args);}finally{quiet282--;}};
}

// ---------- месяц: списание ----------

// Сумма месяца считается в начале monthlyFinance — после ensureClock, familyBeginMonth54 и travelBeginMonth52, на том
// же тике и теми же функциями, что строка «Финансов» (at27514(1)), — и списывается сразу после него.
// (До 282 по третьей проверке сумма считалась заранее в обёртке advanceMonth, до ensureClock: path16 → enrichLife там
// впервые за месяц дописывала новых людей и тратила случайные числа раньше, чем без 282, — ход месяца расходился с
// прежним: verify276 10в, verify2755 «новоселье» на ветке выпуска.)
monthlyFinance=function(...args){
 let st=null,r=null;
 try{
  if(on282&&s&&!s.dead&&s.age>=18){
   st=life282();
   if(st&&st.tick!==s.clock.ticks){busy282++;try{r=calm282(()=>{const L=baseLines282();return adultLines282(L)?month282(L):null;});}finally{busy282--;}}
  }
 }catch(e){console.error(e);r=null;}
 const out=lifestyleBase282.monthlyFinance.apply(this,args);
 if(r&&st&&s&&!s.dead&&s.lifestyle282===st)try{charge282(st,r);}catch(e){console.error(e);}
 return out;
};
function charge282(st,r){
 life282();
 // Переезд между расчётом и списанием: суммы расчёта — в валюту новой страны.
 const k=r.country&&r.country!==s.country?fin282(fxRate86(r.country,s.country))||1:1;
 st.inc=r.habitInc*k;st.share=r.share;st.target=r.target*k;st.tick=s.clock.ticks;st.irr.rate=r.rate*k;st.irr.acc=0;st.irr.last=r.irrNow*k;
 // Сразу после месяца (monthlyFinance): не больше, чем на счёте сверх запаса на два месяца обязательных расходов.
 const A=fin282(r.amount)*k,v=Math.min(A,Math.max(0,fin282(s.cash)-fin282(r.reserve)*k)),paid=v>=.5?v:0;
 st.amt=A;st.paid=paid;
 st.note=note282({...r,amount:A,paid,irr:r.irr*k,habitInc:r.habitInc*k,reg:r.reg*k});
 if(paid>0){
  s.cash-=paid;s.clock.spent=fin282(s.clock.spent)+paid;
  // «Что произошло» (stories.js): движение денег месяца — receiptFinance, иначе образ жизни сочтётся ценой события.
  if(Number.isFinite(s.clock.receiptFinance))s.clock.receiptFinance-=paid;
 }
 const m=lifestyleMood282[st.level];
 if(m&&paid>=fin282(c().cost)/12*.1)s.mood=clamp(s.mood+m);
}
// Итоги года обнуляют базу налога (taxes266): нерегулярный доход до обнуления — в накопленное за месяц.
rollYear=function(...args){
 const st=s&&!s.dead?life282():null;
 if(st){const p=irrPending282(st);st.irr.acc=p.add;st.irr.last=p.now;}
 const out=lifestyleBase282.rollYear.apply(this,args);
 try{if(st&&s?.lifestyle282===st)st.irr.last=irrNow282();}catch(e){console.error(e);}
 return out;
};
// Закрытие или продажа своего дела — разовое: остаток кассы, выплаченный при закрытии, в среднее не идёт.
if(typeof closeEnterprise152==='function'){
 const closeBase282=closeEnterprise152;
 closeEnterprise152=function(...args){
  const st=s&&!s.dead?life282():null,p=st?irrPending282(st):null;
  try{return closeBase282.apply(this,args);}
  finally{try{if(st&&p&&s?.lifestyle282===st){st.irr.acc=p.add;st.irr.last=irrNow282();}}catch(e){console.error(e);}}
 };
}
// Открытие сохранения: поле с уровнем по умолчанию и пустой привычкой (первый месяц — текущая цель).
if(lifestyleBase282.loadCharacter)loadCharacter=function(...args){
 const out=lifestyleBase282.loadCharacter.apply(this,args);
 try{life282();}catch(e){console.error(e);}
 return out;
};
try{if(typeof s!=='undefined'&&s)life282();}catch(e){}

// ---------- «Финансы»: выбор уровня ----------

function setLifestyle282(level){
 const st=life282();
 if(!st||!lifestyleLevels282[level])return false;
 st.level=level;
 return true;
}
function optionLabel282(){return 'Образ жизни · '+(lifestyleLevels282[lifestyleLevel282()]?.name||'Как все');}
function optionHint282(){
 const r=next282();
 if(!r)return '';
 return (r.paid>=.5?money(r.paid)+'/мес.':'свободных денег нет')+' · сколько свободных денег уходит на жизнь';
}
function lifestyleMenu282(){
 const st=life282();if(!st)return;
 const cur=next282(),opts=lifestyleOrder282.map(key=>{
  const lv=lifestyleLevels282[key],r=next282(key);
  const later=r&&r.target>=.5?money(r.target)+'/мес.':'свободных денег нет';
  const first=r&&Math.abs(r.paid-r.target)>=1?' · в ближайший месяц — '+(r.paid>=.5?money(r.paid):'ничего'):'';
  return {label:lv.name+(st.level===key?' · выбрано':''),hint:(first?'со временем — '+later:later)+first+' · '+lv.what,
   fn:()=>{setLifestyle282(key);financeMenu();}};
 });
 const free=cur?Math.max(0,cur.free):0;
 const text=['Сколько из свободных денег уходит на жизнь: кафе, вещи, отдых, подарки. Свободные деньги — то, что остаётся от дохода после жилья, еды, счетов, детей, учёбы, транспорта, платежей по долгам и налога: в ближайший месяц '+money(free)+'.',
  cur&&habit282(cur)?'Доход упал или уровень снижен, а привычки остались: траты снижаются постепенно.':'',
  'Если доход вырастет, траты вырастут сразу; если упадёт — снизятся постепенно, примерно за полгода. Выбрали «Скромно» — траты снизятся месяца за два. Новые обязательные расходы (аренда, ребёнок, кредит) урезают их сразу.',
  'На образ жизни не тратятся деньги, которые нужны на два месяца обязательных расходов и на просроченные счета.',
  'Выберите, как жить. Действует с ближайшего месяца.'].filter(Boolean).join(' ');
 show('Образ жизни',text,[...opts,{label:'Назад к финансам',fn:financeMenu}]);
}
if(on282&&lifestyleBase282.financeOpts2734)financeOpts2734=function(opts,...rest){
 const list=lifestyleBase282.financeOpts2734.call(this,opts,...rest);
 if(!s||s.age<18||s.dead)return list;
 try{
  const o={label:optionLabel282(),hint:optionHint282(),fn:lifestyleMenu282},out=[...list];
  const i=out.findIndex(x=>x&&x.label==='Автоплатежи: приоритеты и лимиты');
  if(i>=0)out.splice(i,0,o);else out.push(o);
  return out;
 }catch(e){console.error(e);return list;}
};
if(on282&&lifestyleBase282.financeBuild2734)financeBuild2734=function(ctx,...rest){
 const card=lifestyleBase282.financeBuild2734.call(this,ctx,...rest);
 if(!s||s.age<18||s.dead||!card)return card;
 try{
  card.settings=[/^Образ жизни · /,...(card.settings||[])];
  card.settingsTitle='Образ жизни, платежи и залоги';
  // «Остаётся»: гонорары и дело приходят не каждый месяц, а образ жизни считается и с их среднего — строка месяца
  // без них уходила бы в «не хватает» при положительном потоке. Показываем с их средним.
  const r=next282(),P=ctx?.plan27514,row=card.rows.find(x=>x.label==='Остаётся');
  if(r&&P&&row&&r.irr>=.5){
   const v=P.left+r.irr;
   row.value=v>=0?'≈ '+money(v)+'/мес.':'не хватает '+money(-v)+'/мес.';
   row.note=['с гонорарами и делом в среднем '+money(r.irr)+'/мес.',row.note].filter(Boolean).join(' · ');
  }
  const how=card.more?.find(m=>m.title==='Как считается месяц');
  if(how)how.text+=' Образ жизни — доля свободных денег месяца (доход минус обязательные расходы, платежи по долгам и налог), которая уходит на жизнь; если доход упал, траты снижаются постепенно, примерно за полгода. На образ жизни не тратятся деньги, которые нужны на два месяца обязательных расходов и на просроченные счета.';
 }catch(e){console.error(e);}
 return card;
};
