'use strict';
// Сборка 282 «Образ жизни» (CHANGES-282.txt). Исследование «почему жизни одинаковые» (docs/plans/diversity/report-0112.md,
// пункт 1): расходы домохозяйства привязаны к ценам страны, а не к доходу, — карьерист к 60 копил 42 года расходов.
// • Свободные деньги месяца — доход домохозяйства героя минус всё, что месяц спишет и так: строки «Финансов»
//   (lines27514: жильё, еда, счета, учёба, дети, машина, дорога, питомцы, привычки…) и платежи по долгам этого месяца
//   (график debts27514). Доход — строки «Приходит» (зарплата или пенсия или пособие, доля партнёра в общих расходах,
//   сдача жилья, стипендия, пособие на детей) и нерегулярное: выплаты из своего дела и творческие гонорары — скользящее
//   среднее (1/12 нового в месяц) после налога 266 (их база — tax266().business/creative). Займы, наследство, продажи сюда не входят.
// • «Образ жизни» — доля свободных денег, которая уходит на жизнь (кафе, вещи, отдых, подарки): уровни
//   lifestyleLevels282. Цель месяца = доля × max(0, свободные). Нет свободных денег (бедность, без работы, жизнь на
//   деньги родителей) — расхода нет: прежний бюджет не меняется.
// • Привыкание — к доходу и к уровню, а не к сумме: доход вырос — сразу, упал (увольнение, пенсия) — привычный доход
//   s.lifestyle282.inc опускается за полгода (lifestyleKeepInc282 разрыва остаётся каждый месяц); уровень снизили
//   («Скромно») — доля s.lifestyle282.share опускается так же (lifestyleKeepShare282). Обязательные расходы вычитаются
//   сразу: новая аренда «по карману», ребёнок, ипотека урезают образ жизни в тот же месяц и не уводят бюджет в минус.
//   Привычный доход — в валюте s.lifestyle282.country, при переезде пересчитывается по курсу (как pension27512).
// • Списание — после всего месяца (обёртка monthlyFinance поверх всех), не больше, чем есть на счёте: в долг на образ
//   жизни не тратят. Сумма считается до месяца, на том же тике и теми же функциями, что строка «Финансов»
//   (at27514(1) — как plan27514), и запоминается: строка экрана = списанное. Прогноз на полгода ведёт ту же
//   привычку месяц за месяцем (свой ход в forecast27514) и тот же предел «не больше, чем на счёте».
// • monthlyBudget видит этот расход (поле lifestyle282). Банк (canBank, ипотека mortgageQuote43, кредит за машину
//   purchaseWhy56) и «по карману» (rentCap27525) — без него: образ жизни подстраивается под платёж, его можно урезать.
// • Настроение: «С размахом» — +0,25 в месяц, пока на него есть деньги; «Скромно» без штрафа; здоровье не меняется.
// • Подростку до 18 и при жизни на деньги родителей без своего дохода доли нет. Продолжение жизни (continue274) уровень
//   не переносит: у нового героя «Как все», привычка — с его первого месяца.
// • Старое сохранение: s.lifestyle282 создаётся при открытии со значением по умолчанию и пустой привычкой — первый
//   месяц берёт текущую цель, без скачка и без «затухания» от нуля.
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
// Привыкание: какая доля разрыва остаётся через месяц. Доход 0,8 — после увольнения образ жизни уходит примерно за
// полгода: при доходе втрое выше обязательного 70% → 46% → 27% → 12% → 0, впятеро — 75% → 55% → … → 8% на шестой
// месяц; уровень 0,7 — за полгода остаётся около 12% разрыва.
const lifestyleKeepInc282=.8,lifestyleKeepShare282=.7;
const lifestyleMood282={lavish:.25};
const lifestyleOrder282=['modest','usual','lavish'];

const lifestyleBase282={
 lines27514:typeof lines27514==='function'?lines27514:null,
 forecast27514:typeof forecast27514==='function'?forecast27514:null,
 monthlyBudget,monthlyFinance,advanceMonth,rollYear,
 financeBuild2734:typeof financeBuild2734==='function'&&typeof plan27514==='function'?financeBuild2734:null,
 financeOpts2734:typeof financeOpts2734==='function'&&typeof plan27514==='function'?financeOpts2734:null,
 loadCharacter:typeof loadCharacter==='function'?loadCharacter:null
};
const on282=!!(lifestyleBase282.lines27514&&typeof at27514==='function'&&typeof debts27514==='function');
const fin282=v=>Number.isFinite(v)?v:0;
let busy282=0,quiet282=0,fc282=null,stash282=null;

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
  st.inc=st.inc==null?null:k(st.inc);st.amt=k(st.amt);st.paid=k(st.paid);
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
// Один шаг: привычный доход и доля, сумма месяца и цель (без привычки).
function step282(level,prev,income,must){
 const share=lifestyleLevels282[level]?.share??lifestyleLevels282[lifestyleDefault282].share;
 const inc=down282(prev.inc,fin282(income),lifestyleKeepInc282,fin282(c().cost)/12*.005);
 const sh=down282(prev.share,share,lifestyleKeepShare282,.005);
 const amount=Math.max(0,sh*Math.max(0,inc-fin282(must)));
 return {inc,share:sh,amount,target:Math.max(0,share*Math.max(0,fin282(income)-fin282(must)))};
}
// Месяц на текущем тике (тот, который спишут): L — строки без образа жизни. Ничего не меняет.
// from — привычка и история, от которых считать (по умолчанию — сохранённые).
function month282(L,level,from){
 const st=life282();if(!st)return null;
 const src=from||{inc:st.inc,share:st.share,rate:st.irr.rate,pend:irrPending282(st)};
 const rate=irrRate282(src.rate,src.pend.add);
 const inc=sum282(L.inc),irr=irrNet282(rate),out=sum282(L.out),debt=debtPay282();
 // К чему привыкают — заработок героя: зарплата, пенсия или пособие, сдача жилья, стипендия, своё дело и гонорары.
 // Доля партнёра и пособие на детей идут на общие расходы и детей — они уменьшают обязательное и меняются сразу.
 const offset=sum282((L.inc||[]).filter(l=>offsetLines282.includes(l.id)));
 const free=inc+irr-out-debt,x=step282(level||st.level,src,inc-offset+irr,out+debt-offset);
 const amount=x.amount>=.5?x.amount:0;
 return {amount,target:x.target,habitInc:x.inc,share:x.share,rate,irrNow:src.pend.now,free,inc,irr,out,debt,level:level||st.level,country:s.country};
}
// Строки месяца без своей строки (base lines27514 — со всеми прежними обёртками, в том числе fixes27530).
function baseLines282(){busy282++;try{return lifestyleBase282.lines27514();}finally{busy282--;}}
function adultLines282(L){return !!(L&&!L.minor&&s&&!s.dead&&s.age>=18);}
// Сколько уйдёт на образ жизни в месяц текущего тика (в контексте at27514 или внутри месяца).
// Уже списанный месяц (тик совпадает) — то, что списали; прогноз — свой ход привычки.
function amountAt282(L,level){
 const st=life282();if(!st||!adultLines282(L))return null;
 const t=s.clock.ticks;
 if(!level&&st.tick===t)return {amount:st.amt,target:st.target??st.amt,done:true,level:st.level};
 if(fc282&&!level){
  if(t===fc282.tick)return fc282.last;
  const r=month282(L,null,{inc:fc282.inc,share:fc282.share,rate:fc282.rate,pend:{now:fc282.now,add:fc282.add}});
  if(r&&t===fc282.tick+1){fc282.tick=t;fc282.inc=r.habitInc;fc282.share=r.share;fc282.rate=r.rate;fc282.add=0;fc282.last=r;fc282.amts[t-fc282.T0]=r.amount;}
  return r;
 }
 return month282(L,level);
}
// Ближайший месяц (как plan27514): на тике, который спишет месяц.
function next282(level){
 if(!on282||!s||s.dead||s.age<18)return null;
 return at27514(1,()=>{const L=baseLines282();return adultLines282(L)?month282(L,level||null):null;});
}
// Траты выше цели — привычка ещё не ушла.
function habit282(r){return r.amount>r.target+.5&&r.target<r.amount*.97;}
function note282(r){
 const lv=lifestyleLevels282[r.level]||lifestyleLevels282[lifestyleDefault282];
 if(habit282(r))return lv.name.toLowerCase()+' · траты снижаются постепенно, за полгода';
 return lv.name.toLowerCase()+' · '+lv.note;
}

// ---------- строки, прогноз, monthlyBudget ----------

if(on282)lines27514=function(...args){
 const L=lifestyleBase282.lines27514.apply(this,args);
 if(busy282||!adultLines282(L))return L;
 try{
  busy282++;
  let r;try{r=amountAt282(L);}finally{busy282--;}
  if(r&&r.amount>=.5)L.out.push({id:'lifestyle',label:'Образ жизни',v:r.amount,note:note282(r)});
 }catch(e){console.error(e);}
 return L;
};
if(on282&&lifestyleBase282.forecast27514)forecast27514=function(n=6,...rest){
 const st=s&&!s.dead&&s.age>=18?life282():null;
 if(!st||fc282)return lifestyleBase282.forecast27514.call(this,n,...rest);
 const T=s.clock.ticks,pend=irrPending282(st);
 // Привычка «на конец» тика T: если месяц T уже списан — его итог, иначе — сохранённая.
 fc282={T0:T,tick:T,inc:st.inc,share:st.share,rate:st.irr.rate,now:pend.now,add:pend.add,debts:debts27514(n),amts:{},last:null};
 const amts=fc282.amts;let out;
 try{out=lifestyleBase282.forecast27514.call(this,n,...rest);}
 finally{fc282=null;}
 // Не больше, чем есть на счёте: в месяц, где денег до образа жизни не хватает, он берёт только остаток.
 try{
  let shift=0;
  for(const row of out){
   const A=fin282(amts[row.k]);
   if(A>0){
    const avail=row.cash+shift+A+fin282(row.tax),paid=Math.min(A,Math.max(0,avail)),d=A-paid;
    if(d>0){shift+=d;row.left+=d;row.out-=d;}
   }
   row.cash+=shift;row.lifestyle282=A;
  }
 }catch(e){console.error(e);}
 return out;
};
monthlyBudget=function(...args){
 const b=lifestyleBase282.monthlyBudget.apply(this,args);
 if(!on282||busy282||quiet282||!s||s.dead||s.age<18||!b)return b;
 try{
  busy282++;let r;try{r=next282();}finally{busy282--;}
  const A=fin282(r?.amount);
  if(A>=.5){b.cost+=A;b.free-=A;}
  b.lifestyle282=A;
 }catch(e){console.error(e);}
 return b;
};
// Банк и «по карману» — без образа жизни: он подстраивается под платёж.
for(const name of ['canBank','purchaseWhy56','mortgageQuote43','rentCap27525']){
 const base=window[name];
 if(typeof base!=='function')continue;
 window[name]=function(...args){quiet282++;try{return base.apply(this,args);}finally{quiet282--;}};
}

// ---------- месяц: списание ----------

// Сумму считаем до хода месяца — как экран (plan27514: at27514(1) до месяца), потом списываем после всего месяца.
advanceMonth=function(...args){
 try{
  stash282=null;
  if(on282&&s&&!s.dead&&s.age>=18&&!s.pending?.length&&!document.getElementById('modal')?.open){
   const st=life282();
   if(st&&st.tick!==s.clock.ticks+1){busy282++;try{const r=next282();if(r)stash282={life:s,tick:s.clock.ticks+1,r};}finally{busy282--;}}
  }
 }catch(e){console.error(e);stash282=null;}
 try{return lifestyleBase282.advanceMonth.apply(this,args);}finally{stash282=null;}
};
monthlyFinance=function(...args){
 let st=null,r=null;
 try{
  if(on282&&s&&!s.dead&&s.age>=18){
   st=life282();
   if(st&&st.tick!==s.clock.ticks){
    if(stash282&&stash282.life===s&&stash282.tick===s.clock.ticks)r=stash282.r;
    else{busy282++;try{const L=baseLines282();r=adultLines282(L)?month282(L):null;}finally{busy282--;}}
   }
  }
 }catch(e){console.error(e);r=null;}
 stash282=null;
 const out=lifestyleBase282.monthlyFinance.apply(this,args);
 if(r&&st&&s&&!s.dead&&s.lifestyle282===st)try{charge282(st,r);}catch(e){console.error(e);}
 return out;
};
function charge282(st,r){
 life282();
 // Переезд между расчётом и списанием: суммы расчёта — в валюту новой страны.
 const k=r.country&&r.country!==s.country?fin282(fxRate86(r.country,s.country))||1:1;
 st.inc=r.habitInc*k;st.share=r.share;st.target=r.target*k;st.tick=s.clock.ticks;st.irr.rate=r.rate*k;st.irr.acc=0;st.irr.last=r.irrNow*k;
 const A=fin282(r.amount)*k,paid=Math.min(A,Math.max(0,fin282(s.cash)));
 st.amt=A;st.paid=paid;
 if(paid>0){s.cash-=paid;s.clock.spent=fin282(s.clock.spent)+paid;}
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
 return r?(r.amount>=.5?money(r.amount)+'/мес.':'свободных денег нет')+' · сколько свободных денег уходит на жизнь':'';
}
function lifestyleMenu282(){
 const st=life282();if(!st)return;
 const cur=next282(),opts=lifestyleOrder282.map(key=>{
  const lv=lifestyleLevels282[key],r=next282(key);
  return {label:lv.name+(st.level===key?' · выбрано':''),hint:(r&&r.amount>=.5?money(r.amount)+'/мес.':'свободных денег нет')+' · '+lv.what,
   fn:()=>{setLifestyle282(key);financeMenu();}};
 });
 const free=cur?Math.max(0,cur.free):0;
 const text=['Сколько из свободных денег уходит на жизнь: кафе, вещи, отдых, подарки. Свободные деньги — то, что остаётся от дохода после жилья, еды, счетов, детей, учёбы, транспорта и платежей по долгам: в ближайший месяц '+money(free)+'.',
  cur&&habit282(cur)?'Доход упал или уровень снижен, а привычки остались: траты снижаются постепенно, примерно за полгода.':'Если доход вырастет, траты вырастут сразу; если упадёт — снизятся постепенно, примерно за полгода. Новые обязательные расходы (аренда, ребёнок, кредит) урезают их сразу.',
  'Выберите, как жить. Действует с ближайшего месяца.'].join(' ');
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
  const how=card.more?.find(m=>m.title==='Как считается месяц');
  if(how)how.text+=' Образ жизни — доля свободных денег месяца (доход минус обязательные расходы и платежи по долгам), которая уходит на жизнь; если доход упал, траты снижаются постепенно, примерно за полгода. На образ жизни не тратится больше, чем есть на счёте.';
 }catch(e){console.error(e);}
 return card;
};
