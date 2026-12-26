'use strict';
// Сборка 275.14 «Один экран бюджета» (CHANGES-275.txt, раздел «275.14»).
// • «Финансы» — один экран бюджета: наверху «Приходит / Уходит / Остаётся» за ближайший месяц, под главными
//   кнопками — тот же месяц по строкам (доходы и расходы), «Долги и залоги» одним блоком (сколько осталось, платёж,
//   до какого месяца; кнопки долгов — те же варианты окна, что были в «Подробнее»), «Прогноз на полгода» — сколько
//   будет на счёте в конце каждого месяца при нынешнем бюджете, без случайных событий, с известными датами (последний
//   платёж, возврат займа, конец учёбы и начало выплат учебного кредита, 18 лет ребёнка, пенсия, конец декрета,
//   конец сдачи жилья, возврат залога, налог за год). Приоритеты платежей, лимиты и залоги — кнопками «Порядок
//   платежей и залоги» на этом же экране.
// • Строки — те же функции и формулы, по которым списывает месяц: settleHousehold40 (жильё — homeCost, еда —
//   cityFood126 и childBudget150, бытовые счета), family54 (доля партнёра, няня — childcareForecast151), settlePets39,
//   payEducation40 (tuitionRequest40), family-school, children55, clubs19, vehicles56, convenience61, trajectory16
//   (дорога), aging58, estates58, housing.js (другие объекты, сдача), habits78, debtDue40 / serviceMortgage43 /
//   payBillPlans35 (долги). Прогноз считает те же строки на месяц вперёд: время, возраст (у всех — в день рождения
//   героя, как nextYear), ход учёбы, график долгов. Случайные числа игры не тратятся, в сохранение ничего не пишется.
// • monthlyBudget (кредиты, ипотека, «Досье») видел не всё, что списывает месяц: сдачу жилья, стипендию, привычку,
//   долю партнёра с его зарплатой этого месяца, декрет у прежнего работодателя, суд, поездку без оплаты, дорогу без
//   права работать, пенсию при работе без права. Здесь он приведён к месяцу. Старые неоплаченные счета и заём у
//   близкого до срока monthlyBudget по-прежнему держит в обязательствах (запас для проверки кредита) — экран их
//   в месяц не включает, они в «Долгах».
// • Няня: цена считалась за недельные часы как за месячные (12 ч/нед. — как 12 ч в месяц) — исправлено точечно
//   в family54.js (nannyFee54). Договор из старого сохранения дорожает с первого месяца — одной записью в «Истории».
// Без money2734.js (тест 273.4 с BASE=1) окна «Финансы» не трогаем: бюджет месяца и прогноз остаются функциями.
const money27514=typeof financeBuild2734==='function'&&typeof financeOpts2734==='function';
const fixes27514Base={monthlyBudget,monthlyFinance,financeMenu,hireNanny54,
 financeBuild2734:money27514?financeBuild2734:null,financeOpts2734:money27514?financeOpts2734:null};

// ---------- что спишет месяц ----------

const fin27514=v=>Number.isFinite(v)?v:0;
function fx27514(d){return typeof debtRatio==='function'?debtRatio(d):1;}
// Доход героя — как clock.js monthlyFinance с обёртками trajectory16 (право работать), family54 (декрет у этого
// работодателя), child-health55 (дома с больным ребёнком), travel52 (поездка без оплаты), суд (courtCustody94).
function own27514(){
 if(s.age<18)return s.job?s.job.salary/12:0;
 const job=s.job,allowed=!job||permission16(s.country,'work');
 if(job&&allowed){
  if(typeof courtCustody94==='function'&&courtCustody94())return 0;
  let inc=job.salary/12;
  const tr=typeof travelActive52==='function'?travelActive52():null;
  if(tr?.status==='away'&&tr.unpaid86&&typeof travelWorkDays52==='function')inc*=Math.max(0,1-travelWorkDays52(tr.days)/22);
  const l=typeof parentalLeave54==='function'?parentalLeave54('player'):null;
  if(l&&typeof company18==='function'&&l.employer===company18()?.id)inc*=.65;
  if(!l&&typeof selfChildCare55==='function'&&selfChildCare55())inc*=.8;
  return inc;
 }
 if(typeof ownBenefit283==='function')return ownBenefit283(); // 283: пенсия, пособие, социальная помощь — pensions283.js
 if(s.age>=67)return (s.flags.lastSalary||c().wage)*.38/12;
 if(s.country==='nl'&&!job)return c().cost*.55/12;
 return 0;
}
function ownLabel27514(){
 if(s.job&&permission16(s.country,'work'))return parentalLeave54?.('player')?'Зарплата · декрет':'Зарплата';
 if(typeof ownLabel283==='function')return ownLabel283(); // 283
 return s.age>=67?'Пенсия':'Пособие';
}
// Жильё, еда и бытовые счета — как settleHousehold40.
function household27514(){
 const partner=currentPartner(),cohab=!!(partner?.cohabit&&partner.country===s.country),kids=s.people.filter(p=>p.alive&&p.role==='Ребенок'&&p.age<18).length;
 const expense=c().cost*((cohab?.75:1)+kids*.18)/12,oldHousing=c().cost*((cohab?.75:1)-.55)/12,child=childBudget150();
 const baseFood=c().cost*(.18+child.count*.12)/12,cityFood=typeof cityFood126==='function'?cityFood126(child.count):baseFood;
 let other=Math.max(0,expense-oldHousing+cityFood-baseFood+child.adjustment),support=0;
 const deal=parentLiving17();
 if(deal){const due=c().cost*Math.max(0,.55-deal.personalRatio)/12;support=Math.min(due,parentAvailable17(living(deal.parentId)));other=Math.max(0,other-support);}
 const normal=Math.max(0,Math.min(other,cityFood-support)),food=normal*(finance40().strategy==='frugal'?.7:1),bills=Math.max(0,other-normal);
 return {rent:s.housing.active?homeCost():oldHousing,food,bills,support,benefit:child.benefit,child};
}
// Доля партнёра — как family54 settleHousehold39: сначала вся цепочка partnerIncome54 (family54, autonomy55 — работа
// и учёба, aging58 — пенсия) добавляет ему доход месяца, потом он платит min(доля, его деньги). Состояние партнёра
// возвращается как было. after — его деньги после месяца (для прогноза), в его валюте.
function partnerStep27514(){
 const a=typeof householdDeal54==='function'?householdDeal54():null,p=currentPartner();
 if(!a||!p)return null;
 const due=sharedBill54()*(1-a.share),keep=[p.privateCash,a.lastIncome,a.partnerSalary];
 try{
  if(a.lastIncome!==s.clock.ticks&&typeof partnerIncome54==='function')partnerIncome54(p,a);
  const paid=Math.min(due,parentAvailable17(p));
  return {paid,after:Math.max(0,p.privateCash-paid/fxRate86(p.country))};
 }finally{[p.privateCash,a.lastIncome,a.partnerSalary]=keep;}
}
function partner27514(){return partnerStep27514()?.paid||0;}
function rentOut27514(){
 return (s.properties||[]).filter(p=>p.rented&&!(p.noticeUntil&&s.clock.ticks>=p.noticeUntil)).reduce((n,p)=>n+fin27514(typeof propertyRental41==='function'?propertyRental41(p):propertyValue(p)*.004),0);
}
function habits27514(){
 if(s.age<18||typeof habits78!=='function')return 0;
 return Object.keys(habitLabels78).reduce((n,k)=>{const h=habits78()[k];return n+(h&&h.strength>=3&&!h.mode?habitCost78(k):0);},0);
}
function stipend27514(){
 const x=typeof path16==='function'?path16():null,t=x?.study;
 if(!t||t.status==='paused'||(typeof courtCustody94==='function'&&courtCustody94()))return 0;
 const a=x.applications.find(a=>a.id===t.application),p=prog16(t.program);
 return a?.scholarship?.stipend&&p&&p.country===s.country&&p.city===residenceCity()&&permission16(p.country,'study')?c().cost*.02:0;
}
function commute27514(){
 if(!s.job?.professionId||!permission16(s.country,'work'))return 0;
 const w=s.job.workplace||{};return fin27514(transport16({...s.job,country:w.country,city:w.city,area:w.area}));
}
// Секции детей — как childClubMonth55: первый месяц бесплатно, не берут за ребёнка в лагере, болеющего, не по возрасту
// или не в городе секции (monthlyBudget в children55 брал все активные).
function kidClubs27514(){
 if(typeof ownChildren55!=='function')return 0;
 return ownChildren55().reduce((n,p)=>{
  const a=childState55(p);
  if(!childLocal55(p)||campAway54(p.id)||a.illness?.status==='active')return n;
  return n+a.clubs.filter(m=>m.status==='active'&&m.lastPaid!==s.clock.ticks&&!(m.joined>=s.clock.ticks)&&(typeof clubAgeForChild55!=='function'||clubAgeForChild55(p,m.type))&&p.country===m.country&&(p.city18||residenceCity())===m.city).reduce((n,m)=>n+c().cost*clubsCatalog19[m.type].fee,0);
 },0);
}
function kidClubsBudget27514(){
 return typeof ownChildren55==='function'?ownChildren55().filter(childLocal55).reduce((n,p)=>n+childState55(p).clubs.filter(m=>m.status==='active').reduce((n,m)=>n+c().cost*clubsCatalog19[m.type].fee,0),0):0;
}
// Остальные расходы — те же формулы, что в обёртках monthlyBudget и в месячных списаниях.
function extras27514(){
 const out=[];const add=(id,label,v,note)=>{v=fin27514(v);if(v>=.5)out.push({id,label,v,note:note||''});};
 const care=typeof childcareForecast151==='function'?childcareForecast151().fees:0;
 const nannies=typeof family54==='function'?family54().nannies.filter(n=>typeof nannyBillable151==='function'&&nannyBillable151(n)):[];
 add('nanny','Няня',care,nannies.map(n=>n.hours+' ч/нед.').join(', '));
 const school=s.people.filter(p=>p.alive&&(typeof ownChild53==='function'?ownChild53(p):p.role==='Ребенок')&&p.age>=6&&p.age<18).reduce((n,p)=>{const t=p.school?.type||'public';return n+c().cost*((schools[t]?.fee||0)-(t==='boarding'?.18:0))/12;},0);
 add('school','Школа',school);
 add('kidclubs','Секции детей',kidClubs27514());
 const clubs=(s.clubs19?.memberships||[]).filter(m=>m.status==='active'&&clubLocal19(m)&&(typeof clubParticipation245!=='function'||clubParticipation245(m))&&clubLanguage19(m)).reduce((n,m)=>n+clubFee19(m),0);
 add('clubs','Клубы',clubs);
 const kidStudy=s.people.filter(p=>p.alive&&p.education?.sponsored).reduce((n,p)=>n+tuitionFee(p.education.id,p.education.country)*fxRate86(p.education.country),0);
 add('kidstudy','Учёба детей',kidStudy);
 const pets=s.pets.filter(p=>p.alive&&(typeof petHousehold183!=='function'||petHousehold183(p).payer==='player')).reduce((n,p)=>n+(typeof petMonthly98==='function'?petMonthly98(p.kind):c().cost*petKinds[p.kind].monthly/12),0);
 add('pets','Питомцы',pets);
 const cars=(s.transport56?ownedVehicles56().reduce((n,v)=>n+vehicleCost56(v).total,0):0)+(typeof childVehicleCost61==='function'?(s.transport56?.vehicles||[]).reduce((n,v)=>n+childVehicleCost61(v),0):0);
 add('vehicles','Машина и транспорт',cars);
 add('commute','Дорога на работу',commute27514());
 const elder=s.people.filter(p=>p.alive&&p.aging58?.care?.mode==='servicePlayer'&&p.aging58.care.status==='active').reduce((n,p)=>n+localAmount16(p.aging58.care.fee,p.aging58.care.country),0);
 add('elder','Уход за родными',elder);
 const shares=s.estates58?estates58().assets.filter(a=>a.type==='property'&&!a.inPlayer&&(a.owners.player||0)>0).reduce((n,a)=>n+localAmount16(a.property.price*(a.property.kind==='house'?.00065:.0004)*a.owners.player,a.property.country),0):0;
 add('shares','Доли в жилье родных',shares);
 const upkeep=s.properties.filter(p=>p.id!==s.housing.propertyId).reduce((n,p)=>n+(typeof propertyMaintenance41==='function'?propertyMaintenance41(p):propertyValue(p)*.001),0);
 add('upkeep','Содержание другого жилья',upkeep);
 add('habits','Привычки',habits27514());
 return out;
}
const homeLabel27514={rent:'Аренда',own:'Своё жильё',parents:'Доля за жильё у родных',host:'Доля за жильё у близкого',unstable42:'Жильё'};
// Месяц по строкам. Деньги долгов — отдельно (debts27514): им нужен график.
function lines27514(){
 const inc=[],out=[];const add=(list,id,label,v,note)=>{v=fin27514(v);if(v>=.5)list.push({id,label,v,note:note||''});};
 if(s.age<18){add(inc,'own','Подработка',own27514());return {inc,out,minor:true};}
 const h=household27514();
 add(inc,'own',ownLabel27514(),own27514());
 add(inc,'benefit','Пособие на детей',h.benefit);
 add(inc,'partner','Доля партнёра в общих расходах',partner27514());
 add(inc,'rentout','Сдаёте жильё',rentOut27514(),'в месяц без арендатора — ничего');
 add(inc,'stipend','Стипендия',stipend27514());
 const mode=s.housing.active?s.housing.mode:'';
 add(out,'rent',homeLabel27514[mode]||'Жильё',h.rent);
 add(out,'food','Еда',h.food,h.support>=1?'ещё '+money(h.support)+' платят родители':finance40().strategy==='frugal'?'режим экономии':'');
 add(out,'bills','Бытовые счета',h.bills);
 const q=typeof tuitionRequest40==='function'?tuitionRequest40():null;
 add(out,'study','Учёба',q?.own);
 out.push(...extras27514());
 return {inc,out};
}

// ---------- долги: график на месяцы вперёд ----------

function debtName27514(d){
 if(d.type==='bill32')return (typeof creditorText2734==='function'?creditorText2734(d.creditor32):d.creditor32)||'Счёт';
 if(d.mortgage43)return 'Ипотека';
 if(d.vehicle56)return 'Кредит за машину';
 if(d.student||d.pathStudy)return 'Учебный кредит';
 if(d.type==='bank')return 'Кредит';
 return 'Заём · '+(s.people.find(p=>p.id===d.personId)?.name||'близкий');
}
// Платёж месяца на тике tick и состояние долга после него — как debtDue40, serviceLoans40, serviceMortgage43,
// payBillPlans35. st — копия нужных полей; studyEnd — тик последнего месяца учёбы (для учебных кредитов).
function debtStep27514(d,st,tick,studyEnd){
 if(st.bal<=.01)return 0;
 if(d.type==='bill32'){
  if(st.plan!=='active'||st.next>tick)return 0;
  const pay=Math.min(st.monthly,st.remaining,st.bal);st.remaining-=pay;st.bal-=pay;st.next=tick+1;return pay;
 }
 if(d.mortgage43){
  if(d.started===tick)return 0;
  st.interest+=st.bal*d.rate/12;st.owed=Math.min(st.bal+st.interest,st.owed+d.payment);
  const pay=st.owed,i=Math.min(st.interest,pay);st.interest-=i;st.bal=Math.max(0,st.bal-(pay-i));st.owed=0;return pay;
 }
 if(d.started===tick)return 0;
 if(d.type==='friend'){if(tick<d.due)return 0;const pay=st.bal;st.bal=0;return pay;}
 if(st.payment<=0){
  // Учебный кредит без платежа: выплаты начнутся со следующего месяца после конца учёбы (activateLoans16, everyday.js).
  // Программа (pathStudy): платёж ставится в последний месяц учёбы и списывается со следующего; старый курс
  // (everyday.js) ставит его месяцем позже.
  if(!((d.student||d.pathStudy)&&Number.isFinite(studyEnd)&&tick>studyEnd))return 0;
  st.payment=installment(st.bal,.05,60);st.rate=.05;
  if(!d.pathStudy){st.begin=tick+1;return 0;}
 }
 if(st.begin&&tick<st.begin)return 0;
 st.bal+=st.bal*st.rate/12;const pay=Math.min(st.payment,st.bal);st.bal-=pay;return pay;
}
function debtState27514(d){
 const p=d.repayment35;
 return {bal:d.balance,payment:d.payment||0,rate:d.rate||0,plan:p?.status||null,next:p?.next??0,monthly:p?.monthly||0,remaining:p?.remaining??0,
  interest:d.mortgage43?.interest||0,owed:d.mortgage43?.owed||0};
}
// Темп учёбы — как studyPace276 (неделя 276) и travelTimeFactor52 в trajectory16, но без записи: studyPace276 копит
// долю перегрузки для оценок (timeState276().studyF), второй вызов в месяце её бы исказил.
function pace27514(t){
 let p=1;
 try{if(typeof areaF276==='function')p=(1-.75*areaF276('study'))*(t?.partTime276?.5:1);if(typeof travelTimeFactor52==='function')p*=travelTimeFactor52();}catch(e){p=1;}
 return Math.max(.05,fin27514(p)||1);
}
// Тик последнего месяца, за который платят учёбу (по нынешнему темпу), или null.
function studyEnd27514(){
 const t=path16().study;
 if(t&&t.status!=='paused'){
  const p=prog16(t.program);if(!p)return null;
  const pace=pace27514(t);
  return s.clock.ticks+Math.max(1,Math.ceil((p.months-t.progress)/pace-1e-9));
 }
 const l=s.studyTrack;
 if(l&&!l.paused){const d=careerBy(l.id);if(d)return s.clock.ticks+Math.max(1,Math.ceil(d.months-l.progress-1e-9));}
 return null;
}
// Все активные долги: платежи на месяцы 1..n и последний платёж.
function debts27514(n=6){
 const end=studyEnd27514(),T=s.clock.ticks,fxk=[];/* 275.97 */
 return activeDebts().map(d=>{
  const st=debtState27514(d),pays=[];let last=null,first=null;
  for(let k=1;k<=n;k++){const v=debtStep27514(d,st,T+k,end);pays.push(v*((fxk[k]??={})[d.country||'']??=(k>1?at27514(k,()=>fx27514(d)):fx27514(d))));/* 275.97: курс долга в чужой валюте — на тике месяца k (январь меняет курс) */if(v>0){last=T+k;first??=T+k;}}
  const after={...st};let tick=T+n;
  for(let guard=0;guard<1200&&after.bal>.01;guard++){tick++;const v=debtStep27514(d,after,tick,end);if(v>0)last=tick;if(after.plan!=='active'&&d.type==='bill32')break;if(d.type==='friend'&&tick>=d.due&&after.bal<=.01)break;if(after.payment<=0&&!(d.student||d.pathStudy)&&d.type==='bank'&&!d.mortgage43)break;}
  const left=(d.mortgage43?mortgageTotal43(d):d.balance)*fx27514(d);
  return {d,name:debtName27514(d),left,pays,month:pays[0],last:after.bal<=.01?last:null,first,old:d.type==='bill32'&&!['active'].includes(d.repayment35?.status)};
 });
}

// ---------- прогноз ----------

// Состояние на месяц k (1 — ближайший): тик, месяц, год, возраст (у всех — в день рождения героя, как nextYear),
// пенсия в 67, ход учёбы. Всё возвращается как было; на k=1 меняется только тик: месяц спишут на следующем тике
// (advanceMonth сначала прибавляет тик, потом зовёт monthlyFinance).
// 283: cash — остаток на счёте к началу месяца k в прогнозе (forecast27514): по нему нуждаемость пенсий и пособий
// (pensions283.js needy283 читает at27514Cash). Сам s.cash не меняется.
var at27514Cash=null;
function at27514(k,fn,cash){
 const x=s.clock,T=x.ticks,m0=x.month,y0=s.year,bm=s.birthMonth??0,age0=s.age,cash0=at27514Cash;
 let rolls=0;for(let j=1;j<k;j++)if((m0+j)%12===bm)rolls++;
 const ages=rolls?s.people.map(p=>[p,p.age]):[],job=s.job,last=s.flags.lastSalary;
 const t=path16().study,prog=t?.progress,legacy=s.studyTrack,lprog=legacy?.progress;
 const end=studyEnd27514(),pace=t?pace27514(t):1;
 try{
  if(Number.isFinite(cash))at27514Cash=cash;
  x.ticks=T+k;x.month=(m0+k-1)%12;s.year=y0+Math.floor((m0+k-1)/12);
  if(rolls){s.age+=rolls;for(const [p] of ages)if(p.alive)p.age+=rolls;const end=typeof workEndAge283==='function'?workEndAge283():67;/* 283 */if(age0<end&&s.age>=end&&s.job){s.flags.lastSalary=s.job.salary;s.job=null;}}
  if(end!=null&&T+k>end){if(t)path16().study=null;if(legacy)s.studyTrack=null;}
  else if(k>1){if(t){const p=prog16(t.program);t.progress=Math.min(p?.months??Infinity,prog+pace*(k-1));}if(legacy)legacy.progress=lprog+(k-1);}
  return fn();
 }finally{
  x.ticks=T;x.month=m0;s.year=y0;s.age=age0;for(const [p,a] of ages)p.age=a;s.job=job;s.flags.lastSalary=last;at27514Cash=cash0;
  if(t){path16().study=t;t.progress=prog;}if(legacy){s.studyTrack=legacy;legacy.progress=lprog;}
 }
}
const sum27514=list=>list.reduce((n,l)=>n+l.v,0);
// 288: возврат прежнего залога в месяц tick (first — и просроченные расчёты) — одна функция для прогноза и строки «Остаётся».
function depositBack27514(tick,first){
 let once=0;
 for(const c of (typeof finance43==='function'?finance43().deposits:[])||[]){
  if(c.status!=='pending'||c.due!==tick&&!(first&&c.due<tick))continue;
  const held=s.debts.filter(d=>d.type==='bill32'&&d.billKind32==='rent'&&d.creditor32===c.creditor&&d.country===c.country&&d.balance>.01).reduce((m,d)=>m+d.balance,0);
  const back=Math.max(0,c.amount-held)*fxRate86(c.country);if(back>=1)once+=back;
 }
 return once;
}
// Полгода вперёд. Месяц k: строки на тике T+k, платежи долгов по графику, разовое — возврат залога, налог за год.
function forecast27514(n=6){
 const T=s.clock.ticks,m0=s.clock.month,bm=s.birthMonth??0,debts=debts27514(n),out=[];
 // Деньги партнёра переходят из месяца в месяц: без дохода он платит долю из запаса, и запас тает.
 const pt=currentPartner();let pc=pt?.privateCash;
 const month=(k,cash)=>{ /* 283: прогнозный остаток к началу месяца */
  if(!pt)return at27514(k,lines27514,cash);
  const keep=pt.privateCash;pt.privateCash=pc;
  try{return at27514(k,()=>{const L=lines27514(),st=partnerStep27514();if(st)pc=st.after;return L;},cash);}finally{pt.privateCash=keep;}
 };
 const base=month(1);
 let cash=s.cash,rentTax=0,debt575=0; /* 575: недостача месяца — долг, счёт не уходит в минус */
 if(typeof taxFc27597==='function')fcTax97=null; /* 275.97: рассрочка недоимки, начатая в день рождения внутри прогноза (строка — taxDue97) */
 const kids0=s.people.filter(p=>p.alive&&p.role==='Ребенок'&&p.age<18);
 for(let k=1;k<=n;k++){
  const tick=T+k,notes=[];
  let L=base;if(k>1)try{L=month(k,cash);}catch(e){console.error(e);}
  const debt=debts.reduce((m,q)=>m+(q.pays[k-1]||0),0);
  const once=depositBack27514(tick,k===1);if(once>=1)notes.push('вернут залог '+money(once));
  for(const q of debts){if(q.last===tick&&q.pays[k-1]>0)notes.push(q.d.type==='friend'?q.name+' — вернуть '+money(q.pays[k-1]):'последний платёж: '+q.name.toLowerCase());
   else if(q.first===tick&&k>1&&(q.d.student||q.d.pathStudy))notes.push('начнутся выплаты учебного кредита '+money(q.pays[k-1]));}
  const left=sum27514(L.inc)-sum27514(L.out)-debt;
  cash+=left+once;
  rentTax+=at27514(k,rentOut27514)*.92;
  // День рождения героя после этого месяца: налог за год (taxes266) и новый возраст у всех (nextYear).
  let tax=0;
  if((m0+k)%12===bm){
   const t=typeof tax266==='function'?tax266():null;
   if(t&&typeof taxFc27597==='function'){const r=taxFc27597(t,rentTax,cash,k,T,cash-left-once);tax=r.pay;if(tax>0){cash-=tax;notes.push('налог за год '+money(tax));}if(r.m>0){fcTax97={from:tick+1,to:tick+r.n,m:r.m};notes.push('недоимка — рассрочкой '+money(r.m)+'/мес.');}rentTax=0;} /* 275.97: частичная оплата, рассрочка */
   else if(t){tax=Math.max(0,Math.round((typeof taxBase266==='function'?taxBase266(t,0,rentTax):Math.max(0,t.business+t.creative+t.rent+rentTax-(t.free330||0)))*taxRate266()+t.arrears*1.1)); /* 275.92: база — taxBase266 (вычет 327) *//* 330: без налога — t.free330 */if(tax>0){cash-=tax;notes.push('налог за год '+money(tax));}rentTax=0;}
   let rolls=0;for(let j=1;j<=k;j++)if((m0+j)%12===bm)rolls++;
   for(const p of kids0)if(p.age+rolls===18)notes.push(p.name+' — 18 лет');
   {const end=typeof workEndAge283==='function'?workEndAge283():67;/* 283 */if(s.job&&s.age<end&&s.age+rolls===end)notes.push('пенсия');}
  }
  let short575=0;if(cash<0&&typeof clamp575==='function'&&clamp575()){short575=-cash;debt575+=short575;cash=0;} /* 575: месяц платит, сколько есть, остаток — отдельным счётом (debt575 — сколько недостало) */
  if(k>1){
   const prev=out[k-2];
   if(prev.study>0&&!L.out.some(l=>l.id==='study'))notes.push('учёба закончилась');
   if(prev.leave&&!/декрет/.test(L.inc.find(l=>l.id==='own')?.label||''))notes.push('декрет закончился');
   if(prev.rentout>0&&!L.inc.some(l=>l.id==='rentout'))notes.push('сдача жилья закончилась');
   if(prev.nanny>0&&!L.out.some(l=>l.id==='nanny'))notes.push('няня больше не нужна');
  }
  out.push({k,tick,inc:sum27514(L.inc),out:sum27514(L.out)+debt,left,once,tax,cash,debt575,short575,notes,study:L.out.find(l=>l.id==='study')?.v||0,
   leave:/декрет/.test(L.inc.find(l=>l.id==='own')?.label||''),rentout:L.inc.find(l=>l.id==='rentout')?.v||0,nanny:L.out.find(l=>l.id==='nanny')?.v||0});
 }
 if(typeof taxFc27597==='function')fcTax97=null; /* 275.97 */
 return out;
}

// ---------- monthlyBudget = то, что спишет месяц ----------

monthlyBudget=function(...args){
 const b=fixes27514Base.monthlyBudget.apply(this,args);
 if(!s||s.age<18||s.dead)return b;
 try{
  const kids=typeof childBudget150==='function'?childBudget150().benefit:0,budgetOwn=b.income-kids-(b.familyLiving68||0);
  const rent=rentOut27514(),stipend=stipend27514(),habits=habits27514();
  // Доля партнёра: monthlyBudget брал его деньги до зарплаты месяца.
  const a=typeof householdDeal54==='function'?householdDeal54():null;
  const old=a?Math.min(sharedBill54()*(1-a.share),parentAvailable17(currentPartner())):0;
  // Дорога на работу без права работать: месяц её не берёт (trajectory16), monthlyBudget брал.
  // С 275.6 дорогу без права работать убирает fixes2756.js (workRightLost2756) — второй раз не вычитаем.
  const road=typeof workRightLost2756!=='function'&&s.job?.professionId&&!permission16(s.country,'work')?fin27514(transport16({...s.job,country:s.job.workplace.country,city:s.job.workplace.city,area:s.job.workplace.area})):0;
  // Секции детей: месяц не берёт за первый месяц, лагерь, болезнь, возраст и чужой город (childClubMonth55). Считаем
  // на тике, который спишет месяц.
  // Доход героя (конец декрета, болезни ребёнка), доля партнёра и секции детей — на тике, который спишет месяц (на тике T зарплата партнёра этого месяца уже
  // зачислена, a.lastIncome===T).
  const x=s.clock,T=x.ticks;let next,pn=0;let own;try{x.ticks=T+1;next=kidClubs27514();pn=a?partner27514():0;if(typeof at27514!=='function')own=own27514();}finally{x.ticks=T;}
  /* 275.44: доход героя — тем же at27514(1, …), что строки «Финансов» и прогноз: работа, которая кончится по возрасту в
     ближайший месяц (67 лет и 3 мес.), не считается (pensions283.js снимает её внутри at27514, как begin283). */
  if(typeof at27514==='function')own=at27514(1,own27514);
  const clubs=next-kidClubsBudget27514(),partner=a?pn-old:0;
  const di=fin27514(own-budgetOwn)+rent+stipend,dc=habits-road-fin27514(partner)+fin27514(clubs);
  b.income+=di;b.cost+=dc;b.free+=di-dc;
  b.fixes27514={own:own-budgetOwn,rent,stipend,habits,partner,road,clubs};
 }catch(e){console.error(e);}
 return b;
};

// ---------- «Финансы» ----------

function sign27514(v){return (v>=0?'+':'−')+money(Math.abs(v));}
function monthName27514(tick){return String(dateLabel86(tick)).split(' ')[0].toLowerCase();}
function plan27514(){
 const L=at27514(1,lines27514),debts=s.age<18?[]:debts27514(6),pay=debts.reduce((n,q)=>n+(q.month||0),0);
 const inc=sum27514(L.inc),out=sum27514(L.out)+pay;
 return {L,debts,pay,inc,out,left:inc-out};
}
if(money27514)financeBuild2734=function(ctx){
 const card=fixes27514Base.financeBuild2734(ctx);
 if(!s||s.age<18)return card;
 try{
  const P=plan27514(),row=l=>card.rows.find(r=>r.label===l);
  ctx.plan27514=P;
  const r1=row('Приходит'),r2=row('Уходит'),r3=row('Остаётся');
  if(r1){r1.value=P.inc>=1?money(P.inc)+'/мес.':'постоянного дохода нет';r1.note=P.L.inc.map(l=>l.label.toLowerCase()).join(' · ');}
  if(r2){const usual=sum27514(P.L.out);r2.value=money(P.out)+'/мес.';r2.note=P.pay>=1&&usual>=1?'расходы '+money(usual)+' · платежи по долгам '+money(P.pay):P.pay>=1?'платежи по долгам':'обычные расходы';}
  if(r3)r3.value=P.left>=0?money(P.left)+'/мес.':'не хватает '+money(-P.left)+'/мес.';
  // 288: месяц после переезда — прежний залог, как в первом месяце прогноза («вернут залог»).
  {const back=depositBack27514(s.clock.ticks+1,true);if(r3&&back>=1)r3.note=[r3.note,'в ближайший месяц ещё вернут залог '+money(back)].filter(Boolean).join(' · ');}
  // Кнопки «Порядок платежей и залоги» — на виду, под бюджетом.
  card.settingsTitle='Порядок платежей и залоги';
  card.settings=['Автоплатежи: приоритеты и лимиты','Дополнительные лимиты: транспорт, медицина, секции, объекты','Возврат и удержания из залога','Учебный период: взносы и доплата'];
  if(card.mainNote)card.mainNote=card.mainNote.replace('в «Подробнее»','ниже, в «Долгах и залогах»');
  const how=card.more.find(m=>m.title==='Как считается месяц');
  if(how)how.text='Каждая строка — то, что спишет или начислит ближайший месяц по нынешним договорам: те же расчёты, что при ходе времени. Старые неоплаченные счета месяц сам не списывает: их можно погасить кнопкой или договориться о графике. Прогноз на полгода — те же строки на каждый месяц вперёд: известные даты учтены (последний платёж, конец учёбы, 18 лет детей, пенсия, налог за год), случайные события, разовые траты, гонорары и выплаты своего дела — нет.';
  card.moreHint=['как считается','кредиты','конвертер'].join(', ');
 }catch(e){console.error(e);}
 return card;
};
// Подсказки долгов: сколько осталось, платёж, до какого месяца.
function debtHint27514(q){
 const d=q.d;
 if(d.type==='bill32'){
  if(d.repayment35?.status==='active')return 'график '+money(d.repayment35.monthly*fx27514(d))+'/мес.'+(q.last?' · до '+month273(q.last,monthOf273):'');
  return '';
 }
 if(d.type==='friend')return 'вернуть '+money(q.left)+' '+(d.due>s.clock.ticks?inMonth273(d.due):'сейчас');
 if(q.month<1&&(d.student||d.pathStudy)){const f=q.first;return f?'выплаты с '+month273(f,monthOf273)+' · '+money(q.pays[q.pays.findIndex(v=>v>0)])+'/мес.':'выплаты начнутся после учёбы';}
 return [d.mortgage43?'ипотека':d.vehicle56?'за машину':'',money(q.month||q.pays.find(v=>v>0)||0)+'/мес.',q.last?'до '+month273(q.last,monthOf273):''].filter(Boolean).join(' · ');
}
if(money27514)financeOpts2734=function(opts){
 const list=fixes27514Base.financeOpts2734(opts);
 if(!s||s.age<18)return list;
 try{
  const debts=debts27514(6),byLabel=new Map(debts.map(q=>[debtLabel2734(q.d),q]));
  return list.map(o=>{const q=o&&typeof o.label==='string'?byLabel.get(o.label):null;if(!q)return o;const h=debtHint27514(q);return h&&!(o.hint||'').includes(h)?hint2734(o,h):o;});
 }catch(e){console.error(e);return list;}
};
// Блок под главными кнопками: месяц по строкам, долги и залоги (кнопки долгов переносятся сюда), прогноз.
function budgetHTML27514(P,F){
 const li=l=>'<div class="ln27514"><dt>'+esc(l.label)+(l.note?'<small>'+esc(l.note)+'</small>':'')+'</dt><dd>'+esc(money(l.v))+'</dd></div>';
 const debtLines=P.pay>=1?[{label:'Платежи по долгам',v:P.pay,note:P.debts.filter(q=>q.month>=1).map(q=>q.name.toLowerCase()).filter((x,i,a)=>a.indexOf(x)===i).join(', ')}]:[];
 const month='<h4>'+esc(typeof T408==='object'&&typeof monthGen408==='function'?T408.finHead.replace('{M}',monthGen408(s.clock.ticks+1)):'Месяц по строкам · '+monthName27514(s.clock.ticks+1)) /* 408: «этот месяц», итог — 1 числа следующего */+'</h4><div class="cols27514"><dl><dt class="h27514">Приходит</dt><dd class="h27514">'+esc(money(P.inc))+'</dd>'+P.L.inc.map(li).join('')+'</dl><dl><dt class="h27514">Уходит</dt><dd class="h27514">'+esc(money(P.out))+'</dd>'+[...P.L.out,...debtLines].map(li).join('')+'</dl></div>';
 const dep=[];
 if(s.housing?.deposit>0)dep.push('Залог за жильё — '+money(s.housing.deposit*fxRate86(s.housing.depositCountry||s.country))+', вернут при выезде');
 for(const c of (typeof finance43==='function'?finance43().deposits:[])||[])if(c.status==='pending')dep.push('Прежний залог — '+houseMoney41(c.amount,c.country)+', '+(c.due>s.clock.ticks?'расчёт '+inMonth273(c.due):'расчёт в ближайший месяц'));
 const debts='<h4>Долги и залоги</h4><div class="options debts27514"></div>'+(dep.length?'<ul class="dep27514">'+dep.map(t=>'<li>'+esc(t)+'</li>').join('')+'</ul>':'')+(!P.debts.length&&!dep.length?'<p class="none27514">Долгов и залогов нет.</p>':'');
 const rows=F.map(f=>'<li><span class="m27514">'+esc(monthName27514(f.tick))+'</span><span class="d27514">'+esc(sign27514(f.left+f.once-f.tax))+'</span><b>'+esc(f.short575>=1?'не хватит '+money(f.debt575)/* 575: в месяц, когда не хватает (проверка 575: потом — снова остаток) */:f.cash>=0?money(f.cash):'не хватит '+money(-f.cash)/* 275.83: месяц не уводит счёт в минус — недостача становится долгом */)+'</b>'+(f.notes.length?'<small>'+esc(f.notes.join(' · '))+'</small>':'')+'</li>').join('');
 const low=F.find(f=>f.cash<0||f.short575>=1); /* 575 */
 const fc='<h4>Прогноз на полгода · на счёте в конце месяца</h4><ul class="fc27514">'+rows+'</ul><p class="fcnote27514">'+esc(low?'При нынешнем бюджете денег не хватит '+inMonth273(low.tick)+'.':'При нынешнем бюджете, без случайных событий и разовых трат.')+'</p>';
 return month+debts+fc;
}
function budgetBlock27514(){
 const d=document.getElementById('modal');
 if(!d||d.querySelector('.bud27514')||!d.querySelector('.top273')||!s||s.age<18)return;
 const P=plan27514(),F=forecast27514(6);
 const box=document.createElement('section');box.className='bud27514';box.dataset.card273='1';
 box.innerHTML=budgetHTML27514(P,F);
 const set=d.querySelector('.set273'),anchor=set||d.querySelector('.more273');
 if(anchor)anchor.before(box);else d.append(box);
 moveDebts27514(P);
}
// Кнопки долгов (те же варианты окна, choose(i) и подписи прежние) — в блок «Долги и залоги»; кроме главных.
function moveDebts27514(P){
 const d=document.getElementById('modal'),box=d?.querySelector('.debts27514');
 if(!box)return;
 const want=new Set(P.debts.map(q=>debtLabel2734(q.d).replace(/\s+/g,' ')));
 for(const b of d.querySelectorAll('.orig273 > button, .others273 > button')){
  const l=optLabel273(b).replace(/\s+/g,' ');
  if(want.has(l)&&!b.hidden)box.append(b);
 }
 box.hidden=!box.children.length;
}
if(money27514)financeMenu=function(...args){
 const r=fixes27514Base.financeMenu.apply(this,args);
 try{
  if(document.querySelector('#modal h2')?.textContent==='Финансы'&&document.querySelector('#modal .top273')){
   budgetBlock27514();
   const seq=typeof seq273!=='undefined'?seq273:null;
   queueMicrotask(()=>{if(seq===null||seq===seq273)try{const P=plan27514();moveDebts27514(P);}catch(e){console.error(e);}});
  }
 }catch(e){console.error(e);}
 return r;
};

// ---------- няня: старые договоры ----------

hireNanny54=function(childId,hours=12,...rest){
 const ok=fixes27514Base.hireNanny54.call(this,childId,hours,...rest);
 if(ok){const n=family54().nannies.filter(n=>n.child===childId&&n.status==='active').at(-1);if(n)n.fee27514=true;}
 return ok;
};
// Договор, оплаченный по прежней цене, дорожает с первого месяца после загрузки — одна запись на договор.
function nannyNotice27514(){
 if(!s||s.dead||s.age<18||typeof family54!=='function')return;
 for(const n of family54().nannies){
  if(n.fee27514||n.status!=='active')continue;
  n.fee27514=true;
  if(!(n.lastPaid>=0))continue;
  const child=living(n.child),now=nannyFee54(n.hours);
  log('Няня: новая цена',(child?child.name+' · ':'')+n.hours+' ч в неделю — теперь '+money(now)+' в месяц (было '+money(now*12/52)+'): оплата считается за все недели месяца.','Семья');
 }
}
monthlyFinance=function(...args){
 try{nannyNotice27514();}catch(e){console.error(e);}
 return fixes27514Base.monthlyFinance.apply(this,args);
};

// ---------- стили ----------

(function budgetStyle27514(){
 if(typeof document==='undefined'||document.getElementById('fixes27514-style'))return;
 const st=document.createElement('style');
 st.id='fixes27514-style';
 st.textContent=[
  '#modal .bud27514{margin:16px 0 0}',
  '#modal .bud27514 h4{font-family:inherit;font-size:11px;font-weight:700;letter-spacing:.04em;color:var(--muted);margin:14px 0 4px}',
  '#modal .cols27514{display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:4px 18px}',
  '#modal .cols27514 dl{margin:0}',
  '#modal .cols27514 .ln27514,#modal .cols27514 dt.h27514{display:flex}',
  '#modal .cols27514 dt.h27514,#modal .cols27514 dd.h27514{font-size:13px;font-weight:600;margin:0;padding:6px 0 4px;border-bottom:1px solid var(--line)}',
  '#modal .cols27514 dt.h27514{float:left}',
  '#modal .cols27514 dd.h27514{text-align:right}',
  '#modal .ln27514{justify-content:space-between;gap:10px;padding:4px 0;border-bottom:1px solid var(--line);font-size:13px;line-height:1.4}',
  '#modal .ln27514 dt{flex:1;min-width:0}',
  '#modal .ln27514 dt small{display:block;font-size:11px;color:var(--muted)}',
  '#modal .ln27514 dd{margin:0;white-space:nowrap;font-variant-numeric:tabular-nums}',
  '#modal .debts27514{display:flex;flex-direction:column;gap:6px;margin:0}',
  '#modal .debts27514 button{margin:0;min-height:44px;text-align:left}',
  '#modal .debts27514[hidden]{display:none}',
  '#modal .dep27514{margin:6px 0 0;padding:0 0 0 16px;font-size:12.5px;color:var(--muted)}',
  '#modal .none27514,#modal .fcnote27514{font-size:12.5px;color:var(--muted);margin:4px 0 0}',
  '#modal .fc27514{list-style:none;margin:0;padding:0}',
  '#modal .fc27514 li{display:grid;grid-template-columns:72px minmax(0,1fr) auto;gap:2px 10px;padding:5px 0;border-bottom:1px solid var(--line);font-size:13px;font-variant-numeric:tabular-nums}',
  '#modal .fc27514 .m27514{color:var(--muted)}',
  '#modal .fc27514 .d27514{color:var(--muted);text-align:right}',
  '#modal .fc27514 small{grid-column:1/-1;font-size:11.5px;color:var(--muted)}'
 ].join('\n');
 document.head.appendChild(st);
})();
