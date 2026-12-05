'use strict';
// Сборка 308 «Кошельки людей» (числа — wallets308-data.js). Подключается после jobs305.js и camps307*.js, перед
// forks306.js (он — сразу перед storage304.js, последним — bootstrap61.js).
//
// Деньги людей (privateCash) копились без настоящих трат: месяц давал доход минус обязательные расходы (0,65 расходов
// страны у взрослого, 0,45 у родителя героя, 0,22 у партнёра), и всё остальное ложилось в кошелёк — люди откладывали
// 50–80% дохода. Через годы у всех были огромные суммы: друг не просил в долг, бедность родителей 298 почти не
// случалась, наследство от родни было сказочным.
//
// Теперь одна чистая функция wallet308(p, деньги, доход, нужды, ещё) считает новый остаток во всех местах, где игра
// пополняет кошельки и где прогноз повторяет это пополнение (точечно «308» — family17.js familyMonthly17, family27.js,
// autonomy55.js adultWallet55 и партнёр, family54.js и aging58.js partnerIncome54, fixes27530.js и fixes27563.js —
// деньги родителя в прогнозе и monthlyBudget, fixes27567.js hostCredit27567): прежний остаток минус то, что человек
// тратит сверх обязательного (spend308). Обязательные расходы и всё, что игра уже списывает (дети 301, доля общих
// расходов партнёра, жильё и питомцы estates58), не меняются. Случайные числа игры не тратятся (h2752), отрисовка
// ничего не пишет; деньги родителей в прогнозе (27563, 301, 27567) — та же функция с теми же деньгами, прогноз = факт.
//
// Месяц (обёртка autonomousMonth, после прежнего): свадьба (новый союз родни family27) и рождение ребёнка у родни
// (birthKin27) — разовые траты; старые сохранения — одна миграция (s.wallets308.mig): деньги сверх правдоподобных
// (оценка est308 + наследство estates58) тают, отметка p.w308m.

const B308={
 autonomousMonth:typeof autonomousMonth==='function'?autonomousMonth:null,
 loadCharacter:typeof loadCharacter==='function'?loadCharacter:null,
 start:typeof start==='function'?start:null,
 birthKin27:typeof birthKin27==='function'?birthKin27:null,
 npcPropertyBuy58:typeof npcPropertyBuy58==='function'?npcPropertyBuy58:null,
 transformLife274:typeof transformLife274==='function'?transformLife274:null
};
function fin308(v){v=Number(v);return Number.isFinite(v)?v:0;}
function on308(){return !(typeof window!=='undefined'&&window.__wallets308Off);}
function cc308(p){return wallets308Country[p?.country]||{save:.06,pillow:6,shock:.07};}
function seed308(){return String(s?.inf294?.seed??s?.seed288??'');}

// Доля дохода, которую человек откладывает: у бедных (доход не выше нужд) — ноль, при rMid — норма страны.
function saveShare308(p,r){
 const K=wallets308Cfg,C=cc308(p);
 if(!(r>1))return 0;
 return Math.min(K.saveCap,C.save*Math.min(K.saveMax,(r-1)/(K.rMid-1)));
}
// «Подушка» в деньгах человека (месячные нужды N): у богатых больше.
function pillow308(p,r,N){
 const K=wallets308Cfg,C=cc308(p);
 return Math.max(K.pillowMin,C.pillow*Math.pow(Math.max(1,r/K.rMid),K.pillowRich))*N;
}
// Удар в этом месяце (ремонт, лечение, машина, помощь родне): один раз в год с шансом страны, месяц — по зерну.
function shock308(p,t,I){
 const C=cc308(p),y=Math.floor(t/12),k='308|shock|'+seed308()+'|'+p.id+'|'+y;
 if(Math.floor(h2752(k+'|m')*12)!==t%12)return 0;
 if(h2752(k+'|p')>=C.shock)return 0;
 const [a,b]=wallets308Cfg.shockMonths;
 return I*(a+(b-a)*h2752(k+'|x'));
}
// Сколько человек тратит в этом месяце сверх обязательного. cash — деньги до месяца, I — доход за месяц, N — нужды
// (прежние обязательные траты, need — то, что прежняя формула вычитает, more — что спишут сразу после: дети 301, доля
// общих расходов партнёра). Не больше того, что осталось бы сверх more.
function spend308(p,cash,I,need,more=0){
 if(!on308()||!p)return 0;
 cash=fin308(cash);I=Math.max(0,fin308(I));need=Math.max(0,fin308(need));more=Math.max(0,fin308(more));
 need-=oldCut308(p,need);
 const K=wallets308Cfg,t=fin308(s?.clock?.ticks),pay=loanPay308(p,t),N=need+more+pay;
 const r=N>0?I/N:(I>0?9:0);
 const after0=Math.max(0,cash+I-need);
 // 0. Платёж за жильё (npcPropertyBuy58 с первым взносом) — обязательный.
 let out=Math.min(pay,Math.max(0,after0-more));
 if(pay>0){paid308.set(p.id+'|'+t,{s,pay,paid:out});if(paid308.size>2000)paid308.delete(paid308.keys().next().value);}
 // 1. Сверх нужд — тратится всё, что не откладывается.
 const surplus=I-N;
 if(surplus>0)out+=Math.max(0,surplus-saveShare308(p,r)*I)*(heroKeeper308(p)?1-K.parentKeep:1);
 let c1=after0-out;
 // 2. Сверх подушки — крупные траты (и миграция старого сохранения — быстрее).
 const cap=pillow308(p,r,N||I||1);
 const m=p.w308m;
 if(m&&Number.isFinite(m.T)&&t-fin308(m.t0)<K.migrate.months){
  const top=Math.max(cap,m.T);
  if(c1>top){const x=(c1-top)*K.migrate.rate;out+=x;c1-=x;}
 }
 if(c1>cap){const x=(c1-cap)*K.melt;out+=x;c1-=x;}
 // 3. Удар — из того, что сверх последних shockKeep месяцев нужд и сверх more.
 const hit=shock308(p,t,I);
 if(hit>0){const free=Math.max(0,c1-more-K.shockKeep*N);const x=Math.min(hit,free);out+=x;c1-=x;}
 return Math.max(0,Math.min(out,Math.max(0,after0-more)));
}
// Платёж за своё жильё (долг в p.debts58, пока не выплачен и не закрыт наследством).
// Платёж за своё жильё (долг в p.debts58, пока не выплачен и не закрыт наследством) — в деньгах человека: долг в валюте
// страны покупки, после переезда — по курсу. По графику до until308; после него (недоплаты) — до остатка с процентом.
function loanDue308(d,t){
 if(!d||!(d.pay308>0)||!(d.balance>0)||d.estate58)return 0;
 return t<fin308(d.until308)?fin308(d.pay308):Math.min(fin308(d.pay308),fin308(d.balance)*(1+fin308(d.i308)));
}
function loanFx308(d,p){try{return typeof fxRate86==='function'?fin308(fxRate86(d.country||p.country,p.country))||1:1;}catch(e){return 1;}}
function loanPay308(p,t){
 let v=0;
 for(const d of p?.debts58||[])v+=loanDue308(d,t)*(loanDue308(d,t)>0?loanFx308(d,p):0);
 return v;
}
// Сколько платежа реально ушло (spend308 режет его, когда денег нет): в памяти страницы, не в s — прогноз и отрисовка
// сохранение не меняют; месяц (month308) берёт запись своего тика (последний вызов — сам месяц).
const paid308=new Map();
function annuity308(P,i,n){return i>0?P*i/(1-Math.pow(1+i,-n)):P/n;}
// Покупка жилья родни в долг: те же условия и та же квартира, что npcPropertyBuy58 (её объявление — под calm282, без
// случайных чисел игры), первый взнос и платёж — по каждому владельцу (пара — пополам).
function buyLoan308(p){
 const H=wallets308Cfg.home,country=p.country,C=countries[country];
 if(!C||!(p.age>=25&&p.age<=H.maxAge)||(typeof parents17==='function'&&parents17().includes(p)))return false;
 const city=p.city18||cities[country][0],r=housePool41(country,'flat','suburb')[0];if(!r)return false;
 const q=typeof calm282==='function'?calm282(()=>makeHouse41(r,city,'suburb','low','flat','buy')):null;if(!q)return false;
 const partner=spouse58(p.id),other=partner&&partner!=='player'&&living(partner),owners=other&&other.country===country&&!(typeof parents17==='function'&&parents17().includes(other))?{[p.id]:.5,[other.id]:.5}:{[p.id]:1},price=q.purchase*1.03;
 const i=H.rate/12,n=H.years*12,t=fin308(s.clock.ticks),plan=[],hid=id16('npc-home');
 for(const [id,part] of Object.entries(owners)){
  const o=living(id);if(!o||o.age>H.maxAge+5)return false;
  const down=price*part*H.deposit,pay=annuity308(price*part*(1-H.deposit),i,n),inc=income308(o).I;
  if(fin308(o.privateCash)<down+fin308(C.cost)*.3||!(inc>0)||pay+loanPay308(o,t)>H.payMax*inc)return false;
  plan.push({o,down,pay,principal:price*part*(1-H.deposit)});
 }
 for(const x of plan){
  x.o.privateCash=fin308(x.o.privateCash)-x.down;
  (x.o.debts58??=[]).push({id:id16('npc-home-loan308'),balance:Math.round(x.principal),country,pay308:x.pay,i308:i,until308:t+n,since308:t,prop308:hid});
 }
 addNPCProperty58(p,{id:hid,country,city,area:'suburb',kind:'flat',price:q.purchase,rented:false,listing41:q,maintenance41:newMaintenance41()},owners);
 ageNote58(p,'Приобрели квартиру в '+city+': первый взнос из накоплений, остальное — в ипотеку на '+H.years+' лет.');
 return true;
}
// С 67 лет нужды ниже на retireCut (прежняя формула вычитала одинаковые 0,65 расходов всю жизнь).
function oldCut308(p,need){return on308()&&fin308(p?.age)>=wallets308Cfg.retireAge?Math.max(0,fin308(need))*wallets308Cfg.retireCut:0;}
function heroParent308(p){try{return typeof parents17==='function'&&parents17().includes(p);}catch(e){return false;}}
// Кто держит героя: родители, опекун ребёнка (care136 — бабушка), хозяйка жилья взрослого героя «у родителей» — у них
// из запаса идут расходы ребёнка, карманные, помощь и учёба (parentKeep).
function heroKeeper308(p){
 if(!p||!s)return false;
 if(heroParent308(p))return true;
 try{if(s.age<18&&typeof minorExpenseAdults137==='function'&&minorExpenseAdults137().includes(p))return true;}catch(e){}
 return s.housing?.mode==='parents'&&s.housing.occupant===p.id;
}
// Новый остаток: прежняя формула (не ниже нуля, с 67 лет — с меньшими нуждами) минус траты сверх обязательного.
function wallet308(p,cash,I,need,more=0){
 const base=Math.max(0,fin308(cash)+fin308(I)-fin308(need)+oldCut308(p,need));
 try{return Math.max(0,base-spend308(p,cash,I,need,more));}catch(e){console.error(e);return base;}
}
// Родня с детьми: что спишет family301 после пополнения кошелька (на одном тике — один расчёт).
let kidsMemo308=null;
function kidsPay308(p){
 try{
  if(typeof kidsBill301!=='function'||!p)return 0;
  const t=s?.clock?.ticks;
  if(!kidsMemo308||kidsMemo308.s!==s||kidsMemo308.t!==t)kidsMemo308={s,t,pay:kidsBill301().pay||{}};
  return fin308(kidsMemo308.pay[p.id]);
 }catch(e){return 0;}
}
// Партнёр, с которым живёте: его доля общих расходов (как partnerStep27514), в его деньгах.
function partnerDue308(p,deal){
 try{
  if(!deal||typeof sharedBill54!=='function')return 0;
  const fx=typeof fxRate86==='function'?fin308(fxRate86(p.country))||1:1;
  return fin308(sharedBill54())*(1-fin308(deal.share))/fx;
 }catch(e){return 0;}
}

// ---------- Оценка правдоподобных денег (старые сохранения) ----------
// Доход и нужды человека в месяц — как их считают места пополнения (для оценки; сам месяц считает их на месте).
function income308(p){
 const C=countries[p.country];if(!C)return {I:0,N:0};
 const W=fin308(C.wage),cost=fin308(C.cost);
 if(typeof parents17==='function'&&parents17().includes(p)&&p.finance17){
  const b=p.bio27,ratio=b?(b.job?.incomeRatio??b.pension??0):fin308(p.finance17.incomeRatio);
  return {I:W*fin308(ratio)/12,N:cost*fin308(p.finance17.expenseRatio??.45)/12};
 }
 if(p.bio27)return {I:W*fin308(p.bio27.job?.incomeRatio??p.bio27.pension??0)/12,N:cost*.65/12};
 const a=p.agency55||{},j=a.job;
 const I=p.age>=67?(fin308(a.pension)||W*.3):(j?W*(fin308(j.incomeRatio)||.8):p.occupation&&!/поиск|не работа|учит/i.test(p.occupation)?W*.8:0);
 return {I:I/12,N:cost*.65/12};
}
// Годы работы × норма × доход (как savingsEstimate27545), не больше подушки и равновесного излишка над ней.
function est308(p){
 const {I,N}=income308(p),r=N>0?I/N:0,K=wallets308Cfg;
 const years=Math.max(0,Math.min(fin308(p.age),67)-22)*.85;
 const flow=saveShare308(p,r)*I;
 const cap=pillow308(p,r,N||1);
 let v=Math.min(years*12*flow,cap+flow/K.melt);
 if(p.age>67)v*=Math.max(.4,1-.03*(p.age-67));
 return Math.max(0,v);
}
// Наследство, которое игра записала (estates58: выплаты наследникам), — в деньгах человека.
function inherited308(p){
 let v=0;
 for(const q of s?.estates58?.cases||[])for(const pay of q.payments||[])
  if(pay?.person===p.id&&Number.isFinite(Number(pay.cash)))v+=Number(pay.cash)*(typeof fxRate86==='function'?fin308(fxRate86(q.country||p.country,p.country))||1:1);
 return v;
}
// Старое сохранение: один раз. Деньги сверх оценки × keep + наследство тают быстрее обычного (p.w308m).
function migrate308(){
 if(!s||!Array.isArray(s.people)||s.wallets308)return;
 const t=fin308(s.clock?.ticks),K=wallets308Cfg;
 const st=s.wallets308={v:308,since:t,mig:0,cut:0};
 for(const p of s.people){
  if(!p||!p.alive||!(p.age>=18)||!Number.isFinite(p.privateCash))continue;
  try{
   const T=est308(p)*K.migrate.keep+inherited308(p);
   if(p.privateCash>T*1.05+1){p.w308m={T:Math.round(T),t0:t,had:Math.round(p.privateCash)};st.mig++;}
  }catch(e){console.error(e);}
 }
 mark308();
}
// Союзы и дети родни, которые уже есть, — без трат.
function mark308(){
 for(const u of s?.family27?.unions||[])u.w308=1;
 for(const p of s?.people||[])if(p?.bio27&&fin308(p.age)<2)p.w308b=1;
}
function charge308(p,share){
 const C=countries[p?.country];if(!p||!p.alive||!C)return 0;
 if(typeof parents17==='function'&&parents17().includes(p))return 0; /* деньги родителей героя ведёт прогноз 27563/301 */
 const keep=wallets308Cfg.shockKeep*fin308(C.cost)*.65/12;
 const x=Math.min(fin308(C.cost)*share,Math.max(0,fin308(p.privateCash)-keep));
 if(x>0)p.privateCash=fin308(p.privateCash)-x;
 return x;
}
function month308(){
 if(!s||s.dead||!on308())return;
 if(!s.wallets308)migrate308();
 const st=s.wallets308,t=fin308(s.clock?.ticks);
 if(st.last===t)return;st.last=t;
 const K=wallets308Cfg;
 // Свадьба и общий дом: новый союз родни (не родителей героя и не с героем).
 for(const u of s.family27?.unions||[]){
  if(u.w308)continue;u.w308=1;
  if(u.status!=='together'||[u.a,u.b].includes('player'))continue;
  for(const id of [u.a,u.b])charge308(living(id),K.wedding);
 }
 // Долг за жильё: остаток — по платёжному графику (наследство estates58 видит его).
 for(const p of s.people){
  if(!p?.alive||!p.debts58)continue;
  const rec=paid308.get(p.id+'|'+t),due=loanPay308(p,t);
  if(!(due>0))continue;
  const k=rec&&rec.s===s&&rec.pay>0?Math.min(1,Math.max(0,rec.paid/rec.pay)):1; /* записи нет — кошелёк не считался: как по графику */
  for(const d of p.debts58){
   const x=loanDue308(d,t);if(!(x>0))continue;
   const paid=x*k,interest=fin308(d.balance)*fin308(d.i308);
   d.balance=Math.max(0,Math.round(fin308(d.balance)+interest-paid));
   if(k<1)d.short308=Math.round(fin308(d.short308)+x-paid);
  }
 }
 // Миграция: отметка уходит, когда деньги дошли до оценки или срок вышел.
 for(const p of s.people){
  const m=p?.w308m;if(!m)continue;
  if(!p.alive||fin308(p.privateCash)<=fin308(m.T)||t-fin308(m.t0)>=K.migrate.months)delete p.w308m;
 }
}

// ---------- Обёртки ----------
if(B308.autonomousMonth)autonomousMonth=function(...args){
 const out=B308.autonomousMonth.apply(this,args);
 try{month308();}catch(e){console.error(e);}
 return out;
};
if(B308.loadCharacter)loadCharacter=function(...args){
 const out=B308.loadCharacter.apply(this,args);
 try{if(s&&!s.dead)migrate308();}catch(e){console.error(e);}
 return out;
};
// Новая жизнь: стартовые деньги людей уже правдоподобны — без миграции.
if(B308.start)start=function(...args){
 const out=B308.start.apply(this,args);
 try{if(s&&!s.wallets308){s.wallets308={v:308,since:fin308(s.clock?.ticks),mig:0,fresh:1};mark308();}}catch(e){console.error(e);}
 return out;
};
// Своё жильё родни: не хватило денег на квартиру целиком — первый взнос и ипотека.
if(B308.npcPropertyBuy58)npcPropertyBuy58=function(p,...rest){
 let before;try{before=estates58().purchases?.[p?.id];}catch(e){}
 const ok=B308.npcPropertyBuy58.call(this,p,...rest);
 if(ok||!on308()||!s?.wallets308)return ok;
 try{
  const z=estates58(),now=z.purchases?.[p.id];
  // Прежняя функция дошла до цены (поставила срок следующей попытки) и не купила — денег не хватило.
  if(now===s.clock.ticks+24&&now!==before)return buyLoan308(p);
 }catch(e){console.error(e);}
 return ok;
};
// Рождение ребёнка у родни: разовые траты родителей (кроме родителей героя — их деньги ведёт прогноз).
if(B308.birthKin27)birthKin27=function(union,...rest){
 const p=B308.birthKin27.call(this,union,...rest);
 try{
  if(p&&s?.wallets308&&!p.w308b){p.w308b=1;for(const id of [union?.a,union?.b])if(id!=='player')charge308(living(id),wallets308Cfg.birth);}
 }catch(e){console.error(e);}
 return p;
};
// Продолжение 274: люди переходят со своими деньгами — миграции заново нет, союзы и дети отмечены.
if(B308.transformLife274)transformLife274=function(F,O,R,...rest){
 const out=B308.transformLife274.call(this,F,O,R,...rest);
 try{
  if(F){
   const prev=s;s=F;
   try{
    // Жизнь, умершая до 308: люди переходят с раздутыми кошельками — та же миграция; после 308 — без неё.
    if(!O?.wallets308){delete s.wallets308;migrate308();}
    else s.wallets308??={v:308,since:fin308(F.clock?.ticks),mig:0,cont:1};
    s.wallets308.cont=1;
    // Союзы и дети, которые уже есть (и союз продолжения union274), — без «свадьбы».
    mark308();
    loanToHero308(F,R);
   }finally{s=prev;}
  }
 }catch(e){console.error(e);}
 return out;
};
// Продолжение за заёмщика: его ипотека 308 (p.debts58) — ипотека героя (s.debts, mortgage43: serviceMortgage43 платит,
// «Долги» debts27514 и прогноз её видят); у доли в общем доме (share274) — своя часть долга, вторая половина остаётся
// у партнёра.
function loanToHero308(F,R){
 if(!R||!Array.isArray(R.debts58))return;
 const t=fin308(F.clock?.ticks);
 F.debts??=[];F.properties??=[];
 for(const d of R.debts58){
  if(!d||!(d.pay308>0)||!(d.balance>0)||d.estate58||d.hero308)continue;
  const id=id16('mortgage43'),left=Math.max(1,fin308(d.until308)-t),prop=F.properties.find(p=>p.id===d.prop308);
  F.debts.push({id,type:'bank',country:d.country||R.country,balance:fin308(d.balance),principal:fin308(d.balance),rate:fin308(d.i308)*12,payment:fin308(d.pay308),term:left,paid:0,missed:0,started:t,from308:d.id,
   mortgage43:{propertyId:d.prop308||null,interest:0,interestPaid:0,principalPaid:0,owed:0,lastAccrual:t,elapsed:0,history:[],operations:[],status:'active'}});
  if(prop&&!prop.mortgageId43)prop.mortgageId43=id;
  d.hero308=id;
 }
}
// Открытие страницы: жизнь, которую saves.js восстановил раньше этого файла (прежнее хранилище, STORE=off), — та же
// миграция, что loadCharacter (с 304 жизнь открывает boot304 через loadCharacter после загрузки).
try{if(typeof s!=='undefined'&&s&&!s.dead&&Array.isArray(s.people))migrate308();}catch(e){console.error(e);}
