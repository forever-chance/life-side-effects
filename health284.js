'use strict';
// Сборка 284 «Здоровье и страховки» (+ больничный), CHANGES-284.txt. Данные по 25 странам — health284-data.js
// (healthTable284 и таблицы лечения, правятся без кода). Подключается после pensions283.js, перед traits2772-data.js:
// оборачивает бюджет поверх 27514, 282 и 283.
//
// • Одна функция покрытия — cover284(): кто страхует (state | employer | self | private | family | none), сколько это
//   стоит в месяц (monthly — то, что реально списывается), франшиза за год и сколько её осталось, очередь к плановой
//   помощи (waits, недели), частная ли страховка. Считается на текущем тике чистой функцией: строки «Финансов»,
//   monthlyBudget и прогноз зовут её на тике месяца (прогноз = факт, как 283).
// • Двойного счёта нет: зарплата игры — чистая, и где взнос на медицину уже вычтен из неё (de, kr, jp, pl, tr, no, id,
//   ma, cn, th, mx, au, rs …), отдельной строки нет — только пояснение в «Финансах» → «Подробнее». Списывается то, что
//   люди платят сами: полис в Нидерландах (eigen risico — при лечении), взнос и франшиза в США (без работы — COBRA,
//   своя страховка или никакой; Medicare с 65, Medicaid — когда денег мало), mutuelle во Франции, частная страховка,
//   купленная самому, туристическая в поездке. ДМС от работодателя — без строки.
// • Лечение: счёт по цене страны (care: визиты, сутки в больнице, операция — care284 по болезням) за вычетом покрытия
//   (франшиза, доплата, потолок); счёт взрослого входит в расходы ближайшего месяца (строка «Лечение»), не хватило денег —
//   остаток становится долгом больнице с графиком на 12 месяцев (тот же механизм счетов: bill32 + repayment35, график —
//   в «Долгах»). Детям до 18 платят родители сразу, как раньше. Скорая (пневмония, перелом) — сама, в месяц болезни.
//   Это заменяет прежнее «в США приём в 5 раз дороже» (life23.js, notices270.js) и «Время на лечение» в США ×5.
// • Очереди: в бесплатной системе с очередью плановая помощь (мигрень, спина, сон, артроз, аллергия) ждёт waitWeeks —
//   болезнь держит дольше; платная клиника и частная страховка — без очереди. Окно болезни — карточка 273:
//   «Обратиться к врачу · по страховке», «Платная клиника · цена», «Переждать дома».
// • Больничный: у работающего болезнь и травма дают дни больничного (care284[…].sick), оплата — по этапам страны
//   (sick.stages после waitDays), право — у доли работников sick.coverage (по работодателю, h2752). Простуда и прочее
//   нетяжёлое — выбор «Взять больничный» / «Работать через силу» (зарплата целиком, болезнь на месяц дольше и тяжелее);
//   скорая — больничный сам. Часы работы на больничном освобождаются в неделе 276. В стране, где больничный «не принят»
//   (culture 'frowned'), на испытательном сроке и при частых больничных — руководитель недоволен: результаты −2, шанс в
//   разговорах о карьере ×0,9 полгода. Своё дело — пособие по болезни только там, где оно положено самозанятым
//   (selfEmployed 'covered'), от среднего дохода дела и гонораров. Больничный дольше, чем держат место, — работа
//   кончается (запись в истории работ type:'redundancy' — пособие 283 положено); инвалидности в игре нет.
// • Строки «Финансов»: «Медстраховка» (если списывается), «Лечение» (в месяц счёта), у зарплаты — пометка больничного
//   (доход меньше на неоплаченные дни; own27514 и settleLiving32 — одна функция sickMonth284), «Больничное пособие»
//   своего дела. monthlyBudget и прогноз — те же функции. Образ жизни 282: больничный — как зарплата, медрасходы —
//   обязательные (строки встают в lifestyleBase282.lines27514).
// • Поездка за границу: медстраховка в цене (quoteJourney57: perDay страны отъезда × дни × участники), для шенгенской
//   визы обязательна; командировку страхует работодатель.
// • Работа: ДМС от работодателя (и страховка работодателя в США) — по работодателю и профессии (h2752), на карточке
//   вакансии — строка «Медстраховка», в списке вакансий — «ДМС».
// • «Финансы» → «Здоровье и страховка»: кто страхует, сколько стоит, франшиза, что будет без работы, больничный одной
//   строкой; купить или отказаться от своей страховки.
// • Старое сохранение: покрытие — по стране и работе с этого месяца, ничего задним числом; идущая болезнь — без нового
//   счёта и без больничного. Случайные числа игры не тратятся (h2752).

const fin284=v=>Number.isFinite(v)?v:0;
const have284=f=>typeof f==='function'?f:null;
const health284Base={
 own27514:have284(typeof own27514==='undefined'?null:own27514),
 settleLiving32:have284(typeof settleLiving32==='undefined'?null:settleLiving32),
 lines27514:have284(typeof lines27514==='undefined'?null:lines27514),
 monthlyFinance,monthlyBudget,autonomousMonth,healthMenu,advanceMonth,
 schedule23:have284(typeof schedule23==='undefined'?null:schedule23),
 lineLabelWork276:have284(typeof lineLabelWork276==='undefined'?null:lineLabelWork276),
 careerChance18:have284(typeof careerChance18==='undefined'?null:careerChance18),
 financeOpts2734:have284(typeof financeOpts2734==='undefined'?null:financeOpts2734),
 financeBuild2734:have284(typeof financeBuild2734==='undefined'?null:financeBuild2734),
 forecast27514:have284(typeof forecast27514==='undefined'?null:forecast27514),
 quoteJourney57:have284(typeof quoteJourney57==='undefined'?null:quoteJourney57),
 tripMore273:have284(typeof tripMore273==='undefined'?null:tripMore273),
 vacancyBuild273:have284(typeof vacancyBuild273==='undefined'?null:vacancyBuild273),
 vacancyMeta270:have284(typeof vacancyMeta270==='undefined'?null:vacancyMeta270),
 parentsTreat270:have284(typeof parentsTreat270==='undefined'?null:parentsTreat270),
 incidentMenu56:have284(typeof incidentMenu56==='undefined'?null:incidentMenu56),
 resolveIncident56:have284(typeof resolveIncident56==='undefined'?null:resolveIncident56),
 transformLife274:have284(typeof transformLife274==='undefined'?null:transformLife274),
 loadCharacter:have284(typeof loadCharacter==='undefined'?null:loadCharacter)
};

// ---------- таблица, деньги страны ----------

function tab284(cc){return typeof healthTable284!=='undefined'?healthTable284[cc]||null:null;}
// Средняя месячная чистая зарплата страны (economy97) в деньгах игры.
function S284(cc){
 const e=typeof economy97!=='undefined'?economy97.countries?.[cc]:null;
 if(e&&e.salary>0)return typeof economyLocal97==='function'?economyLocal97(e.salary,cc):e.salary;
 return fin284(countries[cc]?.wage)/12;
}
function W284(cc){return 12*S284(cc);}
function hash284(key){return typeof h2752==='function'?h2752('284|'+key):0.5;}
function pct284(r){return Math.round(r*100)+'%';}
// Точка после «мес.», «нед.» не удваивается.
function dot284(x){return String(x).replace(/(\S)\.\.(?=\s|$)/g,'$1.');}
function days284(n){n=Math.round(n);return n+' '+(n%10===1&&n%100!==11?'день':n%10>=2&&n%10<=4&&(n%100<12||n%100>14)?'дня':'дней');}

// ---------- состояние ----------

function st284(){
 if(typeof s==='undefined'||!s||!s.clock||!s.country)return null;
 let st=s.health284;
 if(!st||st.v!==1)st=s.health284={v:1,own:null,ownSince:null,lost:null,lastBy:null,ded:{y:null,used:0,oop:0},bills:[],sick:null,sickHist:[],strain:null,tally:{},since:s.clock.ticks,tick:null};
 st.bills??=[];st.sickHist??=[];st.tally??={};
 if(!st.ded||typeof st.ded!=='object')st.ded={y:null,used:0,oop:0};
 return st;
}

// ---------- кто вы для страховки ----------

function paid284(){
 if(typeof paidJob283==='function')return paidJob283();
 return !!s.job&&(typeof permission16!=='function'||permission16(s.country,'work'));
}
function status284(){
 if(s.age<18)return 'minor';
 if(paid284())return 'work';
 if(typeof retired283==='function'?retired283():s.age>=67)return 'retired';
 if(typeof owner283==='function'&&owner283())return 'owner';
 let study=false;try{study=typeof studying283==='function'?studying283():!!path16()?.study;}catch(e){}
 return study?'student':'idle';
}
function needy284(){return typeof needy283==='function'?needy283():fin284(s.cash)<fin284(c().cost)/2;}
// Свой доход без работы: пособие, пенсия, социальная помощь (283), вдовья.
function income284(){
 let v=0;
 try{if(typeof ownBenefit283==='function')v+=fin284(ownBenefit283());if(typeof widow283==='function')v+=fin284(widow283());}catch(e){}
 return v;
}
// Работодатель: страна, название, профессия — так одна и та же вакансия и работа дают одно и то же.
function jobKey284(j,cc){return [cc,j.employer||'',j.professionId||j.profession||j.careerId||''].join('|');}
// Что даёт работодатель: в США — страховку (полная ставка — чаще), в странах с ДМС — ДМС (крупная организация — чаще).
function perk284(j,cc,hours){
 const t=tab284(cc),z={us:false,dms:false};
 if(!t||!j)return z;
 const key=jobKey284(j,cc);
 if(cc==='us'){z.us=hash284('us|'+key)<((hours??40)>=30?usEmployer284.full:usEmployer284.part);return z;}
 if(['nl','fr','de','ca'].includes(cc))return z;
 /* 284 по проверке: без размера организации (company18.size есть только у работы) — вакансия и работа с этим
    работодателем дают одно и то же, и посреди работы ДМС не меняется */
 const p=Math.min(.6,Math.min(.45,t.private.typical)*(typeof dmsWork284==='number'?dmsWork284:1.2));
 z.dms=hash284('dms|'+key)<p;
 return z;
}
function jobPerk284(){return s.job?perk284(s.job,s.job.workplace?.country||s.country,s.workHours):{us:false,dms:false};}
function canOwnPrivate284(cc){return !!tab284(cc)&&!noOwnPrivate284.includes(cc);}
// Живой родитель с работой (США: страховка родителей до 26 лет).
function parentInsured284(){
 try{
  const ps=typeof parents17==='function'?parents17():s.people.filter(p=>p.alive&&['Мать','Отец'].includes(p.role));
  return ps.some(p=>p&&p.alive&&!p.aging58?.retired&&(p.agency55?.job||p.bio27?.job||p.occupation&&!/поиск|не работа|пенси|учится/i.test(p.occupation)));
 }catch(e){return false;}
}
// Франшиза: сколько уже потрачено в этом календарном году и в этой стране (284 по проверке: суммы — в деньгах страны
// ded.cc; переехали — в новой стране франшиза и потолок с нуля, а не в валюте прежней).
function dedHere284(st){return !!(st&&st.ded&&st.ded.y===s.year&&(st.ded.cc??s.country)===s.country);}
function dedUsed284(st){return dedHere284(st)?fin284(st.ded.used):0;}
function oopUsed284(st){return dedHere284(st)?fin284(st.ded.oop):0;}
function dedOpen284(st){if(!dedHere284(st))st.ded={y:s.year,used:0,oop:0,cc:s.country};return st.ded;}

// ---------- покрытие ----------

// Кто страхует и сколько это стоит в месяц — на текущем тике. Ничего не меняет.
function cover284(){
 const z={by:'state',monthly:0,deductible:{year:0,left:0},waits:0,private:false,copay:0,oop:null,cap:null,plan:null,
  mutuelle:false,status:null,cc:null,label:'',subsidy:false,inSalary:false};
 if(typeof s==='undefined'||!s||s.dead||!s.clock)return z;
 const cc=s.country,t=tab284(cc);z.cc=cc;
 if(!t)return z;
 const st=st284(),S=S284(cc),W=12*S,status=status284(),ins=t.ins;
 z.status=status;z.copay=fin284(ins.copay);z.waits=ins.waits==='short'?0:fin284(ins.waitWeeks);
 if(ins.capMonth)z.cap=ins.capMonth*S;
 const perk=status==='work'?jobPerk284():{us:false,dms:false};
 const field={minor:'childCovered',student:'studentCovered',retired:'pensionerCovered',idle:'unemployedCovered',owner:'unemployedCovered'}[status];
 if(cc==='us'){
  z.oop=fin284(ins.oopYear)*W||null;
  const lowPay=!(status==='work'&&fin284(s.job?.salary)>=.4*W);
  if(status==='minor'){z.by='family';z.deductible.year=ins.deductible*W;}
  else if(perk.us){z.by='employer';z.monthly=ins.premium*S;z.deductible.year=ins.deductible*W;}
  else if(s.age>=65){const m=usPlans284.medicare;z.by='state';z.plan='medicare';z.monthly=m.cost*S;z.deductible.year=m.ded*W;z.copay=m.copay;z.oop=null;}
  else if(lowPay&&needy284()){z.by='state';z.plan='medicaid';z.copay=0;z.oop=null;}
  else if(st.own==='cobra'&&cobraOn284(st)){z.by='self';z.plan='cobra';z.monthly=usPlans284.cobra.cost*S;z.deductible.year=ins.deductible*W;}
  else if(st.own==='market'){z.by='self';z.plan='market';z.monthly=t.private.cost*S;z.deductible.year=usPlans284.market.ded*W;}
  else if(s.age<usPlans284.parentsUntil&&parentInsured284()){z.by='family';z.deductible.year=ins.deductible*W;}
  else{z.by='none';z.copay=1;z.oop=null;}
 }else if(cc==='nl'){
  if(status==='minor'){z.by='state';}
  else{
   z.by='self';z.monthly=ins.premium*S;z.deductible.year=ins.deductible*W;
   // Zorgtoeslag: без работы и почти без денег государство доплачивает большую часть полиса; совсем без дохода
   // (ни пособия, ни пенсии) — почти весь: чистый взнос малоимущих близок к нулю (284 по проверке: в 18 лет без дохода
   // четверть полиса первым же месяцем уходила в долг).
   if(status!=='work'&&needy284()){z.monthly*=income284()>=.5?.25:0;z.subsidy=true;}
  }
 }else if(cc==='fr'){
  z.by='state';z.deductible.year=ins.deductible*W;
  if(status==='minor'){z.copay=0;z.mutuelle=true;}
  else if(st.own!=='noMutuelle'){
   z.mutuelle=true;z.copay=0;
   // Работодатель платит половину mutuelle; без работы и почти без денег — бесплатная (Complémentaire santé solidaire).
   z.monthly=status==='work'?t.private.cost*S/2:needy284()?0:t.private.cost*S;
   if(status!=='work'&&needy284())z.subsidy=true;
  }
 }else{
  const v=status==='work'?true:ins[field];
  if(v===true||v==='partial'){
   z.by='state';z.inSalary=status==='work'&&fin284(ins.premium)>0;
   z.deductible.year=fin284(ins.deductible)*W; // 284 по проверке: франшиза страны из таблицы (cn, no)
   // Частичная страховка: сложное и плановое — в государственной больнице с очередью (как обещает lossText284).
   if(v==='partial'){z.partial=true;z.waits=Math.max(z.waits,8);}
  }
  else{z.by='none';z.copay=0;z.waits=Math.max(z.waits,8);}
 }
 if(perk.dms){z.private=true;z.by='employer';z.plan='dms';}
 if(st.own==='private'&&canOwnPrivate284(cc)&&status!=='minor'){
  z.private=true;z.monthly+=t.private.cost*S;if(!perk.dms){z.by='private';z.plan='private';}
 }
 if(z.private){z.waits=0;z.copay=0;z.deductible.year=0;}
 z.deductible.left=Math.max(0,z.deductible.year-dedUsed284(st));
 z.monthly=fin284(z.monthly);
 return z;
}
// COBRA: 18 мес. после работы со страховкой (st.lost — месяц, с которого её нет). В месяц увольнения потеря ещё не
// записана (её запишет begin284): страховка была от работодателя — COBRA с ближайшего месяца, даже если прежний st.lost
// давний (284 по проверке: вторая потеря работы и «ещё 0 мес.» сразу после «Уволиться»).
function cobraFrom284(st){return st.lastBy==='employer'?s.clock.ticks+1:Number.isFinite(st.lost)?st.lost:null;}
function cobraOn284(st){
 if(!st||s.country!=='us')return false;
 const L=cobraFrom284(st);
 return L!=null&&s.clock.ticks-L<usPlans284.cobra.months;
}
// Сколько месяцев COBRA осталось, считая ближайший.
function cobraLeft284(st){const L=cobraFrom284(st);return L==null?0:Math.max(0,Math.min(usPlans284.cobra.months,L+usPlans284.cobra.months-1-s.clock.ticks));}

// ---------- цена лечения ----------

function careOf284(name,severity){return care284[name]||careBySeverity284[severity]||careBySeverity284['средняя'];}
// Цена без страховки в деньгах игры.
function price284(prof,cc=s.country){
 const t=tab284(cc);if(!t)return 0;
 const W=W284(cc);
 return fin284(W*(fin284(prof.v)*t.care.visit+fin284(prof.d)*t.care.dayHospital+fin284(prof.o)*t.care.surgery));
}
// Сколько платит пациент по страховке за лечение ценой P. ded — сколько уйдёт во франшизу.
function share284(P,cov,prof){
 const z={pay:0,ded:0,P};
 if(!cov||cov.private)return z;
 if(cov.by==='none')return cov.cc==='us'?{pay:P,ded:0,P}:z;
 const st=st284(),t=tab284(cov.cc);
 let rest=P;
 if(cov.deductible.left>0){
  // Нидерланды: визит к своему врачу (huisarts) — мимо eigen risico.
  const base=cov.cc==='nl'&&t?Math.max(0,P-W284(cov.cc)*t.care.visit*Math.min(1,fin284(prof?.v))):P;
  z.ded=Math.min(base,cov.deductible.left);rest=P-z.ded;
 }
 let pay=z.ded+rest*fin284(cov.copay);
 if(cov.cap!=null)pay=Math.min(pay,cov.cap);
 if(cov.oop!=null)pay=Math.min(pay,Math.max(0,cov.oop-oopUsed284(st)));
 z.pay=fin284(pay);z.ded=Math.min(z.ded,z.pay);
 return z;
}
// «Переждать дома» — восстановление на столько месяцев дольше.
const home284=2;
// Сколько месяцев добавит очередь к плановой помощи по страховке: ждать врача — то же, что болеть дома, поэтому по
// страховке не дольше, чем «Переждать дома» (284 по проверке: очередь 15–27 недель давала +3…+4 мес. против +2 дома).
function queue284(cov,prof){
 if(!prof?.plan||!cov||cov.private||!(cov.waits>0))return 0;
 return Math.min(home284,Math.round(cov.waits/4.33));
}
// Варианты лечения болезни a (или профиля prof) сейчас: по страховке, платная клиника, дома.
function quote284(prof){
 const cov=cover284(),P=price284(prof),ins=share284(P,cov,prof),q=queue284(cov,prof);
 const usNone=cov.cc==='us'&&cov.by==='none';
 return {cov,P,prof,ins:{pay:ins.pay,ded:ins.ded,queue:q,weeks:q?cov.waits:0},
  paid:(q>0||(cov.by==='none'&&!usNone))&&!cov.private?{pay:P}:null,usNone};
}
// Счёт взрослого — в расходы ближайшего месяца; франшиза и потолок учтены сразу.
function addBill284(amount,what,ded){
 const st=st284();if(!st||!(amount>=.5))return null;
 const D=dedOpen284(st);D.used+=fin284(ded);D.oop+=fin284(amount);
 const b={id:'bill284-'+s.clock.ticks+'-'+st.bills.length,made:s.clock.ticks,due:s.clock.ticks+1,amt:amount,cc:s.country,what,paid:false};
 st.bills.push(b);st.bills=st.bills.filter(x=>!x.paid||x.due>s.clock.ticks-24).slice(-40);
 return b;
}
// Учёт франшизы без счёта (лечение, оплаченное сразу).
function useDed284(amount,ded){
 const st=st284();if(!st||!(amount>=.5))return;
 const D=dedOpen284(st);D.used+=fin284(ded);D.oop+=fin284(amount);
}
// Счёт месяца. Переехали до месяца — счёт не пропадает: сумма — в деньгах новой страны по курсу (284 по проверке).
function billsDue284(tick=s.clock.ticks){
 const st=s?.health284;if(!st?.bills)return [];
 return st.bills.filter(b=>!b.paid&&b.due===tick);
}
function billAmt284(b){
 const v=fin284(b.amt);
 if(!b.cc||b.cc===s.country||typeof fxRate86!=='function')return v;
 return v*(fin284(fxRate86(b.cc,s.country))||1);
}
// «Время на лечение» (здоровье ниже 50: game.js и chapter.js, оплата сразу) — доля пациента по страховке. Франшиза и
// траты года учитываются только после оплаты — stayPaid284 (284 по проверке: не хватило денег — франшиза уже «ушла»).
let stay284=null;
function stayBill284(){
 try{
  stay284=null;
  if(!s||!tab284(s.country))return null;
  const prof=careOf284('stay'),cov=cover284(),P=price284(prof),z=share284(P,cov,prof);
  const pay=cov.by==='none'&&cov.cc!=='us'?P*.3:z.pay; // без страховки вне США — часть платно, часть в государственной больнице
  stay284={pay,ded:Math.min(z.ded,pay),tick:s.clock.ticks};
  return pay;
 }catch(e){console.error(e);return null;}
}
function stayPaid284(bill){
 try{
  const z=stay284;stay284=null;
  if(!z||z.tick!==s.clock.ticks||!(bill>=.5))return;
  useDed284(z.pay,z.ded);tally284('care',z.pay);
 }catch(e){console.error(e);}
}
// Текст «Время на лечение»: при полном покрытии — без «Расходы: 0 $.».
function stayText284(bill){return bill>=.5?'Расходы: '+money(bill)+'.':'Лечение — по страховке, без доплат.';}

// ---------- больничный ----------

function sickProf284(name,severity){return careOf284(name,severity);}
// Есть ли у работы право на оплачиваемый больничный (доля работников с правом — по работодателю).
function sickRight284(j,cc){
 const t=tab284(cc);if(!t||!j)return false;
 return hash284('sick|'+jobKey284(j,cc))<fin284(t.sick.coverage);
}
// Доля оплаты дня d больничного (с нуля): дни ожидания — 0, дальше этапы страны, после — 0.
function dayRate284(t,d){
 const w=fin284(t.sick.waitDays);if(d<w)return 0;
 let m=(d-w)/30,cum=0;
 for(const g of t.sick.stages||[]){cum+=fin284(g.months);if(m<cum)return fin284(g.rate);}
 return 0;
}
// Как оплачен больничный месяца — для пометки у зарплаты: «· без оплаты — 3 дня, остальные — 67%», «· оплата 80%»
// (284 по проверке: «без оплаты» — только дни, за которые правда не платят).
function sickPay284(m){
 if(!(m.days>0))return '';
 if(m.unpaid>=m.days)return ' · без оплаты';
 const rest=m.days-m.unpaid,r=rest>0?m.paidDays/rest:1,rate=r<.995?pct284(r):'';
 if(m.unpaid>0)return ' · без оплаты — '+days284(m.unpaid)+(rate?', остальные — '+rate:'');
 return rate?' · оплата '+rate:' · оплачен';
}
// Больничный в месяц тика: дни, доля зарплаты, которая придёт. k — запись больничного.
function sickMonth284(tick=s.clock.ticks){
 const z={days:0,factor:1,paidDays:0,unpaid:0,own:0,rec:null};
 const k=s?.health284?.sick;if(!k||k.cc!==s.country)return z;
 const i=tick-k.first;if(i<0)return z;
 if(k.stop!=null&&tick>=k.stop)return z;
 const d0=i*30,days=Math.max(0,Math.min(30,fin284(k.days)-d0));if(!days)return z;
 const t=tab284(k.cc);if(!t)return z;
 let paid=0,zero=0;
 for(let d=d0;d<d0+days;d++){const r=k.right?dayRate284(t,d):0;paid+=r;if(!(r>0))zero++;}
 z.days=days;z.paidDays=paid;z.unpaid=zero;z.rec=k;
 if(k.own)z.own=fin284(k.base)*paid/30;
 else z.factor=Math.max(0,1-(days-paid)/30);
 return z;
}
// Месяц, который сейчас покажут: внутри хода времени — нынешний тик, на экране — ближайший месяц.
let inMonth284=0;
function shownTick284(){return s.clock.ticks+(inMonth284?0:1);}
// Правило страны одной строкой.
function sickRule284(cc=s.country){
 const t=tab284(cc);if(!t)return '';
 const k=t.sick,st=k.stages||[];
 if(!st.length||!(k.rate>0))return 'Оплачиваемого больничного по закону нет: дни болезни — за свой счёт или из отпуска.';
 if(cc==='us')return 'Закона о больничном нет: у большинства работодателей — около недели оплачиваемых дней, дальше — без оплаты, место сохраняют.';
 const parts=[];
 if(k.waitDays>0)parts.push('первые '+days284(k.waitDays)+' не оплачиваются');
 const first=st[0];
 parts.push((k.waitDays>0?'дальше ':'')+pct284(first.rate)+' зарплаты');
 if(st.length>1&&st[1].rate!==first.rate){const m=Math.round(first.months*30);parts.push(m<45?'с '+(m+1+fin284(k.waitDays))+'-го дня — '+pct284(st[1].rate):'потом '+pct284(st[1].rate));}
 const max=st.reduce((n,g)=>n+fin284(g.months),0);
 parts.push(max>=1?'всего до '+Math.round(max)+' мес.':'всего до '+days284(max*30));
 const text=dot284('Больничный: '+parts.join(', ')+'.');
 return k.coverage<.7?text+' Право есть не у всех работников.':text;
}
// Коротко для строки карточки: «80% зарплаты, до 15 мес.», «3 дня без оплаты, дальше 67%».
function sickShort284(cc=s.country){
 const t=tab284(cc);if(!t)return '';
 const k=t.sick,st=k.stages||[];
 if(!st.length||!(k.rate>0))return 'не оплачивается';
 if(cc==='us')return 'около недели в год — если даёт работодатель';
 const max=st.reduce((n,g)=>n+fin284(g.months),0);
 return (k.waitDays>0?days284(k.waitDays)+' без оплаты, дальше ':'')+pct284(st[0].rate)+' зарплаты, до '+(max>=1?Math.round(max)+' мес.':days284(max*30));
}
// Дней больничного: тяжёлая болезнь (скорая) — весь оставшийся срок лечения, но не дольше максимума страны, если он
// месяц и больше (меньше — это оплачиваемые дни, а не срок: остальное — без оплаты); остальное — по профилю болезни.
// 284 по проверке: больничный при тяжёлой болезни ≤ 42 дней не доходил до срока, сколько держат место, — путь «работа
// кончается» был недостижим.
function sickDays284(prof,severity,left){
 const t=tab284(s.country),L=Math.max(1,fin284(left))*30;
 if(prof.urgent||severity==='тяжёлая'){const mx=fin284(t?.sick.maxMonths);return mx>=1?Math.min(L,mx*30):L;}
 return Math.min(fin284(prof.sick),L);
}
// Сколько дней работодатель держит место: holdDays страны или max(3, maxMonths) мес.
function sickHold284(t){return Number.isFinite(t?.sick.holdDays)?t.sick.holdDays:Math.max(3,fin284(t?.sick.maxMonths))*30;}
function holdText284(t){const d=sickHold284(t);return d%30?'около '+Math.round(d/7)+' недель':'до '+(d/30)+' мес.';}
// Тик, с которого место больше не держат (работа кончается в начале этого месяца), или null.
function sickEndTick284(k){
 if(!k||k.own||k.mode!=='leave'||k.stop!=null)return null;
 const t=tab284(k.cc);if(!t)return null;
 const hold=sickHold284(t);
 return k.days>hold?k.first+Math.floor(hold/30):null;
}
// Работа кончается в месяц текущего тика (или уже должна была): чистая функция — её зовут прогноз (at27514) и месяц.
function sickEnds284(){
 try{
  const k=s?.health284?.sick;if(!k||!s.job||k.cc!==s.country)return false;
  if(k.job!=null&&k.job!==jobKey284(s.job,s.job.workplace?.country||s.country))return false;
  const e=sickEndTick284(k);return e!=null&&s.clock.ticks>=e;
 }catch(e){return false;}
}
// Начать больничный по болезни или травме (в месяц, когда она началась). Своё дело — только где самозанятым положено.
function startSick284(name,severity,left){
 const st=st284();if(!st||s.age<18)return null;
 const prof=sickProf284(name,severity),t=tab284(s.country);
 const D=sickDays284(prof,severity,left);
 if(!(D>0)||!t)return null;
 let rec=null;
 if(paid284()){
  const jc=s.job.workplace?.country||s.country;
  rec={name,cc:s.country,start:s.clock.ticks,first:s.clock.ticks+1,days:D,mode:'leave',stop:null,urgent:!!prof.urgent,
   right:sickRight284(s.job,jc),strain:false,job:jobKey284(s.job,jc)};
 }else if(typeof owner283==='function'&&owner283()&&t.sick.selfEmployed==='covered'){
  const base=fin284(s.pension283?.irr?.rate);
  if(base>=.5)rec={name,cc:s.country,start:s.clock.ticks,first:s.clock.ticks+1,days:D,mode:'leave',stop:null,urgent:!!prof.urgent,right:true,own:true,base};
 }
 if(!rec)return null;
 if(st.sick)st.sickHist.push({start:st.sick.start,days:st.sick.days,mode:st.sick.mode});
 st.sickHist=st.sickHist.filter(h=>h.start>s.clock.ticks-36).slice(-12);
 st.sick=rec;
 if(!rec.own)strainCheck284(rec);
 return rec;
}
// Больничный «не принят» (страна), испытательный срок, третий больничный за год — руководитель недоволен.
function strainWhy284(rec){
 const t=tab284(rec.cc),j=s.job;
 if(t?.sick.culture==='frowned')return 'culture';
 const months=j?.company18?.months??Math.round(fin284(j?.tenure)*12);
 if(months<3)return 'probation';
 const st=st284(),n=(st?.sickHist||[]).filter(h=>h.start>s.clock.ticks-12&&h.mode==='leave').length;
 if(n>=2)return 'often';
 return null;
}
function strainCheck284(rec){
 if(rec.mode!=='leave'||rec.days<3)return;
 const why=strainWhy284(rec);if(!why)return;
 const st=st284();rec.strain=why;
 st.strain={until:s.clock.ticks+6,why};
 // Результаты −2 — один раз на больничный: «через силу» ↔ «больничный» туда-обратно не штрафует снова (284 по проверке).
 const co=s.job?.company18;if(!rec.perf284&&co&&Number.isFinite(co.performance)){rec.perf284=true;co.performance=Math.max(0,co.performance-2);}
}
// Сумма месяца для окна: «вы получите N из M».
function sickQuote284(rec){
 const t=tab284(rec.cc);if(!t||!s.job)return null;
 const M=fin284(s.job.salary)/12;let paid=0;
 const days=Math.min(30,rec.days);
 if(rec.right)for(let d=0;d<days;d++)paid+=dayRate284(t,d);
 return {M,N:M*Math.max(0,1-(days-paid)/30),days:rec.days,paid,full:paid>=days-.01};
}

// ---------- месяц ----------

function tally284(kind,v){
 const st=s?.health284;if(!st||!(v>0))return;
 const y=st.tally[s.year]??={prem:0,care:0,sick:0,trip:0};
 y[kind]=fin284(y[kind])+v;
 for(const k of Object.keys(st.tally))if(+k<s.year-3)delete st.tally[k];
}
// Что спишет и начислит месяц текущего тика: полис, счета, пособие своего дела.
function month284(){
 const z={prem:0,bills:[],care:0,sickOwn:0,cov:null,sick:null};
 if(!s||s.dead||s.age<18||!tab284(s.country))return z;
 z.cov=cover284();z.prem=z.cov.monthly>=.5?z.cov.monthly:0;
 z.bills=billsDue284();z.care=z.bills.reduce((n,b)=>n+billAmt284(b),0);
 z.sick=sickMonth284();z.sickOwn=z.sick.own>=.5?z.sick.own:0;
 return z;
}
// Не хватило денег: остаток — счёт-долг (bill32). Лечение — с графиком на 12 месяцев (как предлагают больницы).
function debt284(amount,kind,creditor){
 if(!(amount>.01))return null;
 let d=s.debts.find(d=>d.type==='bill32'&&d.billKind32===kind&&d.creditor32===creditor&&d.country===s.country&&d.balance>.01);
 if(!d){d={id:id16('bill32'),type:'bill32',billKind32:kind,creditor32:creditor,country:s.country,balance:0,principal:0,rate:0,payment:0,paid:0,missed:0,started:s.clock.ticks,due:s.clock.ticks,history32:[]};s.debts.push(d);}
 d.balance+=amount;d.principal+=amount;d.missed++;d.status32='overdue';d.history32.push({tick:s.clock.ticks,due:amount,paid:0,added:amount});
 if(kind==='medical284'){
  const p=d.repayment35;
  if(p&&p.status==='active'){p.remaining+=amount;p.monthly=Math.max(p.monthly,d.balance/12);}
  else{
   if(p){d.previousPlans35??=[];d.previousPlans35.push(p);}
   d.repayment35={id:id16('plan284'),status:'active',remaining:d.balance,monthly:d.balance/12,next:s.clock.ticks+1,expectedEnd:s.clock.ticks+12,missed:0,history:[]};
  }
  d.status32='scheduled';
 }
 return d;
}
function pay284(amount,kind,creditor){
 const v=Math.min(Math.max(0,fin284(s.cash)),amount);
 if(v>0){s.cash-=v;s.clock.spent=fin284(s.clock.spent)+v;if(Number.isFinite(s.clock.receiptFinance))s.clock.receiptFinance-=v;}
 const rest=amount-v;
 return {paid:v,debt:rest>.01?debt284(rest,kind,creditor):null,rest};
}
const medCreditor284='Счёт за лечение';
const insCreditor284='Медстраховка · полис';
// Сразу после месяца (до образа жизни 282): полис, счета за лечение, пособие своего дела.
/* 283.1: зачисление больничного пособия владельцу — до расчёта месяца (как пенсия работающему 283.1). */
function charge284Sick(z){if(z&&z.sickOwn>0&&!z.pre2831){s.cash+=z.sickOwn;s.clock.income=fin284(s.clock.income)+z.sickOwn;z.pre2831=true;}}
function charge284(z){
 const st=st284();if(!st||!z)return;
 if(z.prem>0){const r=pay284(z.prem,'insurance284',insCreditor284);tally284('prem',z.prem);
  if(r.debt&&r.debt.missed===1)log('Полис не оплачен',insLabel284(z.cov)+': на счёте не хватило '+money(r.rest)+'. Остаток — долгом, погасить его можно в «Финансах».','Финансы',true);}
 for(const b of z.bills){
  const A=billAmt284(b);
  b.paid=true;tally284('care',A);
  const r=pay284(A,'medical284',medCreditor284);
  if(r.debt){
   const d=r.debt;
   log('Долг за лечение',b.what+': счёт — '+money(A)+', на счёте не хватило '+money(r.rest)+'. Больница разбила долг на 12 месяцев: '+money(d.repayment35.monthly)+' в месяц, график — в «Финансах».','Здоровье',true);
  }
 }
 if(z.sickOwn>0){if(!z.pre2831){s.cash+=z.sickOwn;s.clock.income=fin284(s.clock.income)+z.sickOwn;}if(Number.isFinite(s.clock.receiptFinance))s.clock.receiptFinance+=z.sickOwn;} /* 283.1: зачислено до расчёта (charge284Sick) — здесь только «что произошло» */
 const sm=z.sick;
 if(sm&&sm.days>0&&!sm.own&&s.job)tally284('sick',fin284(s.job.salary)/12*(1-sm.factor));
}
// В начале месяца: больничный дольше, чем держат место, потеря страховки работодателя (США), конец COBRA.
function begin284(st){
 const T=s.clock.ticks;
 // Больничный дольше, чем держат место (sickEnds284): работа кончается в начале месяца, когда место перестают держать, —
 // тем же тиком, что видят прогноз и monthlyBudget (contractEnds27530 и lossReason283 ниже), пособие 283 положено.
 const k=st.sick;
 if(sickEnds284()){
  const j=s.job;
  try{path16().experience.employment.push({title:j.title,profession:j.professionId||null,end:T,type:'redundancy',reason:'illness284'});}catch(e){}
  s.flags.lastSalary=j.salary;s.flags.lastSalaryCountry=s.country;s.job=null;s.workHours=null;k.stop=T;
  log('Работа закончилась','Больничный затянулся дольше, чем работодатель держит место ('+holdText284(tab284(k.cc))+'). Работу придётся искать заново.','Работа',true);
 }
 const cov=cover284();
 if(s.country==='us'&&st.lastBy==='employer'&&cov.by!=='employer'&&s.age>=18&&s.age<65){
  st.lost=T;
  if(cov.by==='none'||cov.plan==='medicaid'||cov.by==='family'){
   const S=S284('us'),t=tab284('us');
   const keep='Продлить её можно по программе COBRA — '+money(usPlans284.cobra.cost*S)+' в месяц, до 18 мес., или купить свою — около '+money(t.private.cost*S)+'.';
   const now=cov.plan==='medicaid'?' Пока денег мало, лечит Medicaid — бесплатно.':cov.by==='family'?' Пока вам нет 26, вас страхуют родители.':' Без страховки лечение — по полной цене.';
   const head=cov.status==='work'?'На неполной ставке работодатель медстраховку не даёт.':'Вместе с работой кончилась и медстраховка.';
   log('Страховка от работодателя закончилась',head+now+' '+keep+' «Финансы» → «Здоровье и страховка».','Здоровье',true);
  }
 }
 // Новая работа со страховкой: своя (COBRA, биржа) больше не нужна — и после следующей потери работы сама не включится,
 // будет тот же выбор и та же запись, что в первый раз.
 if(cov.by==='employer'&&(st.own==='cobra'||st.own==='market'))st.own=null;
 if(st.own==='cobra'&&!cobraOn284(st)){st.own=null;log('COBRA закончилась','Страховка прежнего работодателя больше не продлевается. Купить свою можно в «Финансах» → «Здоровье и страховка».','Здоровье',true);}
 if(st.own==='private'&&!canOwnPrivate284(s.country))st.own=null;
 if((st.own==='market'||st.own==='cobra')&&s.country!=='us')st.own=null;
 st.lastBy=cov.by;
}

// Месяц: расчёт — до прежнего месяца (на нём же тике и с тем же остатком, что строки «Финансов»), списание — сразу
// после него, до образа жизни 282.
// Расчёты здесь случайных чисел игры не тратят: если по пути что-то впервые создаётся лениво (path16), оно берёт числа
// из своего генератора (calm282 образа жизни), как строки «Финансов».
function calm284(fn){return typeof calm282==='function'?calm282(fn):fn();}
function finance284(base,self,args){
 let z=null,st=null;
 try{
  if(s&&!s.dead&&s.clock&&s.age>=18&&tab284(s.country)){
   st=st284();
   if(st&&st.tick!==s.clock.ticks){calm284(()=>begin284(st));z=calm284(month284);if(z)charge284Sick(z);/* 283.1: больничное пособие владельцу — до расчёта месяца, счета месяца платятся уже с ним */}
  }
 }catch(e){console.error(e);z=null;}
 const out=base.apply(self,args);
 try{if(z&&st&&s&&!s.dead&&s.health284===st){st.tick=s.clock.ticks;charge284(z);}}catch(e){console.error(e);}
 return out;
}
if(typeof lifestyleBase282==='object'&&typeof lifestyleBase282.monthlyFinance==='function'){
 const b=lifestyleBase282.monthlyFinance;
 lifestyleBase282.monthlyFinance=function(...args){return finance284(b,this,args);};
}else{
 const b=monthlyFinance;
 monthlyFinance=function(...args){return finance284(b,this,args);};
}
// Ход времени: неделя 276 и прочее внутри месяца считают больничный на нынешнем тике.
advanceMonth=function(...args){inMonth284++;try{return health284Base.advanceMonth.apply(this,args);}finally{inMonth284--;}};

// Месяц, когда место на больничном перестают держать, — как конец срочного договора (fixes27530): экран месяца, прогноз
// и monthlyBudget — без зарплаты и дороги, пособие 283 — с этого месяца и как при сокращении («fired»), а не «ушли сами»:
// запись в истории работ появится только в begin284, а прогноз и begin283 смотрят раньше.
if(typeof contractEnds27530==='function'){
 const b=contractEnds27530;
 contractEnds27530=function(...args){return b.apply(this,args)||sickEnds284();};
}
if(typeof lossReason283==='function'){
 const b=lossReason283;
 lossReason283=function(since,...rest){
  try{
   const e=typeof employment283==='function'?employment283().filter(e=>e&&Number.isFinite(e.end)&&e.end>=since).at(-1):null;
   /* 315: прогноз считает месяц без работы, убрав её на время расчёта (withoutJob27530) — sickEnds284 тогда «нет»
      (он требует s.job), и пособие выходило «ушли сами». Смотрим больничный и срок, сколько держат место, без s.job. */
   if(!e&&sickEnds284())return 'fired';
   if(!e&&!s.job){const k=s?.health284?.sick,end=k?sickEndTick284(k):null;if(end!=null&&s.clock.ticks>=end)return 'fired';}
  }catch(err){console.error(err);}
  return b.call(this,since,...rest);
 };
}

// Зарплата месяца на больничном: неоплаченные дни — меньше (own27514 — строки, прогноз, monthlyBudget;
// settleLiving32 — сам месяц).
if(health284Base.own27514)own27514=function(...args){
 const v=health284Base.own27514.apply(this,args);
 try{if(s&&s.age>=18&&s.job&&paid284()){const m=sickMonth284();if(m.days>0&&!m.own)return v*m.factor;}}catch(e){console.error(e);}
 return v;
};
if(health284Base.settleLiving32)settleLiving32=function(income,expense,...rest){
 try{
  if(s&&s.age>=18&&s.job&&paid284()){
   const m=sickMonth284();
   if(m.days>0&&!m.own&&m.factor<1){const w=typeof widow283==='function'?fin284(widow283()):0;income=w+(income-w)*m.factor;}
  }
 }catch(e){console.error(e);}
 return health284Base.settleLiving32.call(this,income,expense,...rest);
};

// Тяжёлый период 277.1 («счета первый год»): долги 284 — полис и лечение — в сумме меньше десятой части месячных
// расходов жизни страны не в счёт (284 по проверке: «Полис не оплачен» на 31 € делал тяжёлый период).
function smallDebt284(){
 try{
  const v=s.debts.filter(d=>d.type==='bill32'&&/284$/.test(d.billKind32||'')&&d.balance>.01);
  if(!v.length)return null;
  const sum=v.reduce((n,d)=>n+fin284(d.balance),0);
  return sum<fin284(c().cost)/12*.1?v:null;
 }catch(e){return null;}
}
if(typeof track2771==='function'){
 const b=track2771;
 track2771=function(...args){
  const small=smallDebt284();
  if(!small)return b.apply(this,args);
  const keep=s.debts;s.debts=keep.filter(d=>!small.includes(d));
  try{return b.apply(this,args);}finally{s.debts=keep;}
 };
}

// ---------- строки «Финансов», monthlyBudget, прогноз ----------

function insLabel284(cov){
 if(cov.plan==='medicare')return 'Medicare';
 if(cov.plan==='cobra')return 'Медстраховка · COBRA';
 if(cov.plan==='market')return 'Медстраховка · своя';
 if(cov.plan==='private')return 'Частная медстраховка';
 if(cov.mutuelle)return 'Медстраховка · дополнительная';
 return 'Медстраховка';
}
function healthLines284(L){
 if(!L||L.minor||!s||s.dead||s.age<18||!tab284(s.country))return L;
 try{
  const z=month284();
  if(z.prem>=.5)L.out.push({id:'health284',label:insLabel284(z.cov),v:z.prem,note:z.cov.subsidy?'с доплатой от государства':z.cov.by==='employer'?'ваша часть, остальное платит работодатель':z.cov.mutuelle&&z.cov.status==='work'?'половину платит работодатель':''});
  if(z.care>=.5)L.out.push({id:'care284',label:'Лечение',v:z.care,note:[...new Set(z.bills.map(b=>b.what))].join(', ').toLowerCase()});
  if(z.sickOwn>=.5)L.inc.push({id:'sick284',label:'Больничное пособие',v:z.sickOwn,note:days284(z.sick.days)+' · своё дело'});
  const own=L.inc.find(l=>l.id==='own'),m=z.sick;
  if(own&&m&&m.days>0&&!m.own&&s.job&&paid284()){
   const n='больничный '+days284(m.days)+sickPay284(m);
   own.note=own.note?own.note+' · '+n:n;
  }
 }catch(e){console.error(e);}
 return L;
}
if(typeof lifestyleBase282==='object'&&typeof lifestyleBase282.lines27514==='function'){
 const b=lifestyleBase282.lines27514;
 lifestyleBase282.lines27514=function(...args){return healthLines284(b.apply(this,args));};
}else if(health284Base.lines27514){
 lines27514=function(...args){return healthLines284(health284Base.lines27514.apply(this,args));};
}
// monthlyBudget: полис, счета и пособие своего дела — на тике, который спишет месяц (зарплату на больничном видит own27514).
monthlyBudget=function(...args){
 const b=health284Base.monthlyBudget.apply(this,args);
 try{
  if(b&&s&&!s.dead&&s.age>=18&&s.clock&&tab284(s.country)){
   // Тот же месяц, что строки «Финансов» и прогноз: at27514(1) — тик, месяц, год, возраст в день рождения, пенсия.
   let z;
   if(typeof at27514==='function')z=at27514(1,month284);
   else{const x=s.clock,T=x.ticks;try{x.ticks=T+1;z=month284();}finally{x.ticks=T;}}
   const out=z.prem+z.care,inc=z.sickOwn;
   b.cost+=out;b.income+=inc;b.free+=inc-out;
   b.health284={prem:z.prem,care:z.care,sick:inc};
  }
 }catch(e){console.error(e);}
 return b;
};
// Прогноз: пометки «больничный», «счёт за лечение».
if(health284Base.forecast27514)forecast27514=function(n=6,...rest){
 const out=health284Base.forecast27514.call(this,n,...rest);
 try{
  if(!s||s.dead||s.age<18||!Array.isArray(out)||typeof at27514!=='function')return out;
  for(const row of out){
   const z=at27514(row.k,()=>({care:billsDue284().reduce((n,b)=>n+billAmt284(b),0),sick:sickMonth284().days,end:sickEnds284()}));
   if(z.care>=.5)row.notes.push('счёт за лечение '+money(z.care));
   if(z.end&&!out.some(r=>r!==row&&r.notes.includes('конец работы: место не держат')&&r.k<row.k))row.notes.push('конец работы: место не держат');
   else if(z.sick>0)row.notes.push('больничный');
  }
 }catch(e){console.error(e);}
 return out;
};

// ---------- неделя 276 ----------

if(health284Base.schedule23)schedule23=function(...args){
 const q=health284Base.schedule23.apply(this,args);
 try{
  if(q&&s&&s.job&&s.age>=18){
   const m=sickMonth284(shownTick284());
   if(m.days>0&&!m.own){const f=Math.min(1,m.days/30),cut=(fin284(q.work)+fin284(q.road))*f;q.work*=1-f;q.road*=1-f;q.total-=cut;q.sick284=m.days;}
  }
 }catch(e){console.error(e);}
 return q;
};
if(health284Base.lineLabelWork276)lineLabelWork276=function(q,...rest){
 const t=health284Base.lineLabelWork276.call(this,q,...rest);
 return q&&q.sick284?t+' · больничный '+days284(q.sick284):t;
};

// ---------- карьера ----------

if(health284Base.careerChance18)careerChance18=function(kind,v,...rest){
 const e=health284Base.careerChance18.call(this,kind,v,...rest);
 try{const st=s?.health284;if(e&&st?.strain&&s.clock.ticks<st.strain.until)e.probability=fin284(e.probability)*.9;}catch(err){console.error(err);}
 return e;
};

// ---------- болезнь: начало, скорая ----------

// Болезнь началась в этом месяце: больничный (у скорой — на срок лечения после неё) и скорая.
function illStart284(a){
 const urgent=careOf284(a.name,a.severity).urgent&&s.age>=12&&!a.treated;
 calm284(()=>startSick284(a.name,a.severity,urgent?(a.recovery23||2):a.left));
 if(s.age>=12)calm284(()=>emergency284(a));
}
// Скорая сама (пневмония, перелом): лечение начато, счёт — в расходы месяца (детям до 18 платят родители сразу).
function emergency284(a){
 const prof=careOf284(a.name,a.severity);if(!prof.urgent||a.treated)return false;
 const Q=quote284(prof);
 a.left=typeof illLeft2739==='function'?illLeft2739(a,a.recovery23||2):a.recovery23||2;/* 273.9 */a.treated=true;a.care284={how:'urgent',pay:Q.ins.pay,tick:s.clock.ticks};
 let what='';
 if(s.age>=18){
  if(Q.ins.pay>=.5){addBill284(Q.ins.pay,a.name,Q.ins.ded);what=' Счёт — '+money(Q.ins.pay)+(Q.usNone?': страховки нет, платите всё':Q.ins.ded>=.5?' (франшиза)':'')+', он войдёт в расходы месяца.';}
  else what=Q.cov.private?' Всё оплатила страховка.':' По страховке — бесплатно.';
 }else{
  if(Q.ins.pay>=.5&&typeof payExpense23==='function'&&payExpense23(Q.ins.pay,'Лечение: '+a.name,'health284:'+s.clock.ticks+':'+a.name)){what=' Родители оплатили '+money(Q.ins.pay)+'.';useDed284(Q.ins.pay,Q.ins.ded);} // франшиза — одна в год и для детей
 }
 const k=s.health284?.sick,sick=k&&k.start===s.clock.ticks&&k.name===a.name&&!k.own?' '+sickLine284(k):'';
 log('Скорая помощь',a.name+'. Вас отвезли в больницу.'+what+sick+' Восстановление — около '+a.left+' мес.','Здоровье',true);
 return true;
}
function sickLine284(k){
 const q=sickQuote284(k);if(!q)return '';
 return 'Больничный — '+days284(k.days)+(q.full?', оплачен полностью.':q.paid>0?': за этот месяц вы получите '+money(q.N)+' из '+money(q.M)+'.':', не оплачивается: за этот месяц вы получите '+money(q.N)+' из '+money(q.M)+'.');
}
autonomousMonth=function(...args){
 const ill0=s?.illness||null,inj0=s?.incidents56?.injury?.id||null;
 const out=health284Base.autonomousMonth.apply(this,args);
 try{
  if(s&&!s.dead&&tab284(s.country)){
   const a=s.illness;
   if(a&&a!==ill0&&s.lastIllnessTick===s.clock.ticks)illStart284(a);
   const inj=s.incidents56?.injury;
   if(inj&&inj.id!==inj0&&inj.started===s.clock.ticks)calm284(()=>startSick284('injury:'+inj.kind,'средняя',Math.max(1,inj.ends-s.clock.ticks)));
  }
 }catch(e){console.error(e);}
 return out;
};
// Ребёнок до 12 лет: к врачу ведут родители (notices270) — цена по страховке страны, а не «в США в пять раз дороже».
if(health284Base.parentsTreat270)parentsTreat270=function(){
 const a=s?.illness;
 if(!a||a.treated||s.dead||s.age>=12||!tab284(s.country))return health284Base.parentsTreat270();
 const prof=careOf284(a.name,a.severity),Q=quote284(prof),recovery=a.recovery23||2,fee=Q.ins.pay;
 if(fee<.5||canPay23(fee)&&payExpense23(fee,'Лечение: '+a.name,'health:'+s.lastIllnessTick+':'+a.name)){a.left=(typeof illLeft2739==='function'?illLeft2739(a,recovery+Q.ins.queue):recovery+Q.ins.queue);/* 273.9 */a.treated=true;a.parents270='doctor';useDed284(fee,Q.ins.ded);}
 else{a.left=(typeof illLeft2739==='function'?illLeft2739(a,recovery+home284):recovery+home284);a.treated=true;a.parents270='free';}
 const text=a.name+'. '+(a.parents270==='doctor'?(fee>=.5?'Родители отвели к врачу и оплатили приём':'Родители отвели к врачу, по страховке — бесплатно'):'Родители выбрали бесплатную помощь')+', восстановление — около '+a.left+' мес.';
 const e=s.log.slice(0,8).find(e=>e.title==='Самочувствие мешает планам'&&String(e.text||'').startsWith(a.name));
 if(e)e.text=text;else log(a.parents270==='doctor'?'Родители отвели к врачу':'Родители выбрали бесплатную помощь',text,'Здоровье');
 return true;
};

// ---------- окно болезни (с 12 лет) — карточка 273 ----------

function coverShort284(cov){
 const t=tab284(cov.cc),q=cov.waits;
 if(cov.plan==='dms')return 'ДМС от работодателя';
 if(cov.plan==='private')return 'частная страховка';
 if(cov.cc==='us'){
  return {employer:'страховка от работодателя',family:'страховка родителей',self:cov.plan==='cobra'?'страховка по программе COBRA':'своя страховка',none:'страховки нет'}[cov.by]||
   (cov.plan==='medicare'?'Medicare':cov.plan==='medicaid'?'Medicaid':'страховка');
 }
 if(cov.by==='none')return 'без страховки — государственная больница';
 if(cov.cc==='nl')return cov.status==='minor'?'страховка родителей':'базовая страховка';
 if(cov.cc==='fr')return cov.mutuelle?'страховка и дополнительная':'страховка без дополнительной';
 return t?.ins.model==='nhs'?'государственная медицина':'обязательная медстраховка';
}
function illnessWindow284(a){
 // 273.9: любой вариант лечения — не дольше, чем болезнь без помощи (illLeft2739, fixes2739.js): recovery и «дома» — уже с этим
 const prof=careOf284(a.name,a.severity),Q=quote284(prof),cov=Q.cov,minor=s.age<18,cap=x=>typeof illLeft2739==='function'?illLeft2739(a,x):x,recovery=cap(a.recovery23||2),homeLeft=cap((a.recovery23||2)+home284);
 const opts=[],ins=Q.ins,st=st284();
 const pay=v=>v>=.5?(minor?'родители заплатят '+money(v):'заплатите '+money(v)):'бесплатно';
 const can=v=>v<.5||(minor?canPay23(v):fin284(s.cash)+1e-6>=v);
 const treat=(how,amount,ded,left,title)=>{
  if(a!==s.illness||a.treated)return;
  if(minor){if(amount>=.5&&!payExpense23(amount,'Лечение: '+a.name,'health284:'+s.lastIllnessTick+':'+a.name+':'+how))return toast('Не хватает средств плательщика.');useDed284(amount,ded);}
  else if(amount>=.5)addBill284(amount,a.name,ded);
  a.treated=true;a.left=left;a.care284={how,pay:amount,tick:s.clock.ticks};
  log(how==='home'?'Болеете дома':'Лечение начато',title,'Здоровье');
 };
 const usNone=Q.usNone,leftIns=cap((a.recovery23||2)+ins.queue);
 if(!a.treated){
  if(usNone){
   opts.push({label:'Обратиться к врачу · '+money(Q.P),hint:'страховки нет: счёт целиком'+(minor?'':' · не хватит денег — долг больнице с графиком')+' · восстановление '+recovery+' мес.',
    disabled:minor&&!can(Q.P),fn:()=>treat('doctor',Q.P,0,recovery,a.name+'. Страховки нет: счёт — '+money(Q.P)+(minor?', оплатили родители.':', он войдёт в расходы месяца.')+' Восстановление — около '+recovery+' мес.')});
  }else{
   const label=cov.by==='none'?'Государственная больница':'Обратиться к врачу · по страховке';
   // Взрослому счёт по страховке — в расходы месяца, а не хватит денег — долгом больнице с графиком, как без страховки:
   // кнопка не серая (284 по проверке: в США без страховки помощь была доступна в долг, а со страховкой — нет).
   const short=!minor&&ins.pay>=.5&&fin284(s.cash)+1e-6<ins.pay;
   const h=[pay(ins.pay)+(ins.ded>=.5&&ins.pay>=.5?' (франшиза)':''),short?'не хватит денег — долг больнице с графиком':'',ins.queue?'очередь около '+Math.round(ins.weeks)+' нед.':'','восстановление '+leftIns+' мес.'].filter(Boolean).join(' · ');
   opts.push({label,hint:h,disabled:minor&&!can(ins.pay),why:'не хватает денег',fn:()=>treat('insurance',ins.pay,ins.ded,leftIns,a.name+'. '+(cov.by==='none'?'Государственная больница':'По страховке')+(ins.pay>=.5?': '+(minor?'родители заплатили ':'счёт — ')+money(ins.pay)+(minor?'':', он войдёт в расходы месяца'):' — бесплатно')+'.'+(ins.queue?' Очередь к врачу — около '+Math.round(ins.weeks)+' нед.':'')+' Восстановление — около '+leftIns+' мес.')});
   if(Q.paid)opts.push({label:'Платная клиника · '+money(Q.paid.pay),hint:'без очереди · восстановление '+recovery+' мес.',disabled:!can(Q.paid.pay),why:'не хватает денег',
    fn:()=>treat('clinic',Q.paid.pay,0,recovery,a.name+'. Платная клиника, без очереди: '+(minor?'родители заплатили ':'счёт — ')+money(Q.paid.pay)+(minor?'.':', он войдёт в расходы месяца.')+' Восстановление — около '+recovery+' мес.')});
  }
  if(!prof.urgent)opts.push({label:'Переждать дома',hint:'без врача · восстановление '+homeLeft+' мес.',fn:()=>treat('home',0,0,homeLeft,a.name+'. Без врача: '+(homeLeft>recovery?'восстановление займёт больше времени — около ':'пройдёт само — около ')+homeLeft+' мес.')});
 }
 // Больничный: выбор — только у нетяжёлой болезни, пока он не закончился.
 const k=st?.sick,mine=k&&!k.own&&k.name===a.name&&k.start===s.lastIllnessTick&&s.job&&paid284();
 const T=s.clock.ticks,live=mine&&(k.stop==null||T+1<k.stop)&&(T+1-k.first)*30<k.days;
 const choice=live&&!k.urgent&&k.days<=14;
 const sq=mine?sickQuote284(k):null;
 if(choice&&k.mode==='leave')opts.push({label:'Работать через силу',hint:'зарплата целиком · болезнь затянется на месяц',fn:()=>{through284(k,a);healthMenu();}});
 if(choice&&k.mode==='through'&&T+1<=k.first)opts.push({label:'Взять больничный',hint:sq?(sq.full?'оплачен полностью':'вы получите '+money(sq.N)+' из '+money(sq.M)+' за месяц'):'',fn:()=>{leave284(k,a);healthMenu();}});
 if(!opts.length)opts.push({label:'Понятно',fn:()=>{}});
 // Текст и карточка.
 const lines=[];
 lines.push('Тяжесть: '+(a.severity||'средняя')+'.');
 lines.push(a.treated?'Лечение идёт: восстановление — ещё '+a.left+' мес.':'Страховка: '+coverShort284(cov)+'.');
 if(mine&&sq)lines.push(k.mode==='through'?'Вы работаете через силу.':sickLine284(k));
 if(minor)lines.push('Платят родители.');
 const card={kind:'illness284',area:'Здоровье',title:a.name,h2:'hide',build:()=>{
  const c={rows:[],need:[],more:[],main:[/^Обратиться к врачу/,/^Государственная больница$/,/^Платная клиника · /,/^Переждать дома$/,/^Понятно$/],
   settings:[/^Работать через силу$/,/^Взять больничный$/],settingsTitle:'Больничный',foot:[],text:false};
  c.sub='Тяжесть: '+(a.severity||'средняя')+(a.treated?' · лечение идёт, ещё '+a.left+' мес.':'');
  c.rows.push({label:'Страховка',value:coverShort284(cov),note:cov.deductible.year>0&&!minor?'франшиза: осталось '+money(cov.deductible.left)+' из '+money(cov.deductible.year)+' в этом году':cov.waits>0&&prof.plan&&!cov.private?'плановая помощь — очередь около '+Math.round(cov.waits)+' нед.':''});
  if(mine&&sq)c.rows.push({label:'Больничный',value:k.mode==='through'?'нет — работаете через силу':days284(k.days)+(sq.full?' · оплачен полностью':' · за месяц — '+money(sq.N)+' из '+money(sq.M)),note:k.strain==='culture'?'больничный здесь брать не принято — руководитель недоволен':k.strain==='probation'?'испытательный срок — руководитель недоволен':k.strain==='often'?'третий больничный за год — руководитель недоволен':''});
  c.more.push({title:'Цена лечения',text:'Без страховки — около '+money(Q.P)+'. '+(cov.by==='none'&&cov.cc!=='us'?'Без страховки в государственной больнице лечат бесплатно, но ждать дольше.':Q.ins.pay>=.5?'По вашей страховке — '+money(Q.ins.pay)+'.':'По вашей страховке — бесплатно.')});
  c.more.push({title:'Больничный в стране',text:sickRule284()});
  c.moreHint='цена, больничный';
  return c;
 }};
 return {text:lines.join('\n'),opts,card};
}
function through284(k,a){
 const T=s.clock.ticks;
 if(k.mode==='through')return;
 k.mode='through';k.stop=Math.max(T+1,k.first);
 // Болезнь на месяц дольше; здоровье −2 — один раз на больничный, сколько бы раз ни переключали.
 if(!k.thru){k.thru=true;a.left=(a.left||1)+1;if(!k.hp284){k.hp284=true;s.health=clamp(s.health-2);}}
 const st=st284();if(st?.strain&&k.strain&&st.strain.until>T&&T+1<=k.first){st.strain=null;k.strain=false;}
 log('Через силу',a.name+': на работу — как обычно, зарплата целиком. Болезнь затянется примерно на месяц.','Здоровье');
}
function leave284(k,a){
 const T=s.clock.ticks;
 if(k.mode!=='through'||T+1>k.first)return;
 k.mode='leave';k.stop=null;
 if(k.thru){k.thru=false;a.left=Math.max(1,(a.left||2)-1);}
 strainCheck284(k);
}
healthMenu=function(...args){
 const a=s?.illness;
 if(!a||s.dead||s.age<12||!tab284(s.country))return health284Base.healthMenu.apply(this,args);
 const old=show;let done=false,W=null;
 show=function(title,text,opts,...rest){
  if(done||title!==a.name)return old(title,text,opts,...rest);
  done=true;
  try{W=illnessWindow284(a);}catch(e){console.error(e);return old(title,text,opts,...rest);}
  const card=typeof nextCard273!=='undefined'&&!nextCard273;
  if(card)nextCard273=W.card;
  try{return old(title,W.text,W.opts,...rest);}finally{if(card&&nextCard273===W.card)nextCard273=null;}
 };
 try{return health284Base.healthMenu.apply(this,args);}finally{show=old;}
};

// ---------- травмы (incidents56) ----------

// «Организовать осмотр» — платная клиника (без очереди), «Доступная помощь» — по страховке: доля пациента — счёт месяца.
function injuryProf284(q){return careOf284('injury:'+q.kind);}
function injuryFee284(q){
 if(!q||!['ankle','bikeCrash'].includes(q.kind)||q.country!==s.country||!tab284(s.country))return null;
 const prof=injuryProf284(q),cov=cover284(),P=price284(prof);
 return {clinic:P,ins:share284(P,cov,prof),cov,P};
}
const publicLabel284='Доступная помощь и более долгое восстановление';
if(health284Base.incidentMenu56)incidentMenu56=function(id,...rest){
 let pub=null;
 try{
  const q=incidents56().events.find(q=>q.id===id);
  if(q&&q.status==='offered'){
   const f=injuryFee284(q);
   if(f&&!q.fee284&&!f.cov.private){q.fee0284=q.fee;q.fee=f.clinic;q.fee284=true;}
   // 284 по проверке: цена «Доступной помощи» — на кнопке (взрослому — счёт месяца по страховке).
   if(f&&!f.cov.private&&s.age>=18)pub=f.ins.pay;
  }
 }catch(e){console.error(e);}
 if(pub==null)return health284Base.incidentMenu56.call(this,id,...rest);
 const old=show;let done=false;
 show=function(title,text,opts,...more){
  if(!done&&Array.isArray(opts)&&opts.some(o=>o&&o.label===publicLabel284)){
   done=true;
   opts=opts.map(o=>o&&o.label===publicLabel284?{...o,label:publicLabel284+' · '+(pub>=.5?money(pub):'бесплатно'),hint:o.hint||(pub>=.5?'по страховке, счёт войдёт в расходы месяца':'по страховке')}:o);
  }
  return old.call(this,title,text,opts,...more);
 };
 try{return health284Base.incidentMenu56.call(this,id,...rest);}finally{show=old;}
};
if(health284Base.resolveIncident56)resolveIncident56=function(id,choice,...rest){
 const q=incidents56().events.find(q=>q.id===id);
 let f=null;
 try{if(q&&q.status==='offered'&&(choice==='clinic'||choice==='public')){f=injuryFee284(q);if(f&&!q.fee284&&!f.cov.private){q.fee0284=q.fee;q.fee=f.clinic;q.fee284=true;}}}catch(e){console.error(e);f=null;}
 const ok=health284Base.resolveIncident56.call(this,id,choice,...rest);
 try{
  if(ok&&f&&choice==='public'&&s.age>=18&&f.ins.pay>=.5)addBill284(f.ins.pay,q.kind==='ankle'?'Травма ноги':'Травма',f.ins.ded);
  if(ok&&f&&choice==='clinic'&&!f.cov.private)useDed284(f.clinic,0);
 }catch(e){console.error(e);}
 return ok;
};

// ---------- поездки: туристическая медстраховка ----------

// В сутки на человека — по стране, откуда едут (доля средней зарплаты), за все дни поездки. Поездка внутри страны и
// командировка — без неё (командировку страхует работодатель).
function tripIns284(d,people=1){
 if(!d||d.stayHome86||!d.country||d.country===s.country||d.business54)return 0;
 const t=tab284(s.country);if(!t)return 0;
 if(d.editTrip57){const tr=travel52().trips.find(x=>x.id===d.editTrip57);if(tr?.business54)return 0;}
 return Math.round(fin284(t.travel.perDay)*S284(s.country)*fin284(d.days)*Math.max(1,people));
}
if(health284Base.quoteJourney57)quoteJourney57=function(d,...rest){
 const q=health284Base.quoteJourney57.call(this,d,...rest);
 try{
  const one=tripIns284(d,1);
  if(q&&one>0&&Array.isArray(q.rows)){
   let add=0;
   for(const r of q.rows){r.amount+=one;q.charges[r.payer]=(q.charges[r.payer]||0)+one;add+=one;}
   q.total+=add;q.player=q.charges.player||0;q.ins284={one,total:add,people:q.rows.length};
  }
 }catch(e){console.error(e);}
 return q;
};
if(health284Base.tripMore273)tripMore273=function(ctx,kind,d,q,...rest){
 const more=health284Base.tripMore273.call(this,ctx,kind,d,q,...rest);
 try{
  const one=tripIns284(d,1);
  if(Array.isArray(more)&&one>0){
   const t=tab284(s.country),dest=d?.country;
   const sch=t?.travel.schengen&&typeof travelRegions52!=='undefined'&&['nl','fr','es','de','it','no','pl'].includes(dest);
   more.push({title:'Медстраховка',text:'Медстраховка в поездку — '+money(one)+' на человека за '+days284(d.days)+', уже в цене.'+(sch?' Для шенгенской визы она обязательна.':' Если заболеете там, лечение оплатит она.')});
  }
 }catch(e){console.error(e);}
 return more;
};

// ---------- работа: ДМС и страховка работодателя ----------

function vacPerk284(v){
 const cc=v.country;if(!tab284(cc))return null;
 const p=perk284({employer:v.employer,professionId:v.profession},cc,v.hours28??40);
 if(cc==='us')return p.us?{label:'медстраховка',text:'страховка от работодателя · ваш взнос около '+money(tab284('us').ins.premium*S284('us')*fxRate86('us',s.country))+'/мес.'}:{label:'',text:'без медстраховки — её придётся покупать самим'};
 return p.dms?{label:'ДМС',text:'ДМС — лечение без очередей и доплат'}:null;
}
if(health284Base.vacancyBuild273)vacancyBuild273=function(v,a,ctx,...rest){
 const card=health284Base.vacancyBuild273.call(this,v,a,ctx,...rest);
 try{const p=vacPerk284(v);if(card&&p)card.more.push({title:'Медстраховка',text:dot284(p.text.charAt(0).toUpperCase()+p.text.slice(1)+'.')});}catch(e){console.error(e);}
 return card;
};
if(health284Base.vacancyMeta270)vacancyMeta270=function(v,...rest){
 const t=health284Base.vacancyMeta270.call(this,v,...rest);
 try{const p=v&&vacPerk284(v);if(p?.label)return t+' · '+esc(p.label);}catch(e){console.error(e);}
 return t;
};

// ---------- «Финансы» → «Здоровье и страховка» ----------

function coverText284(cov){
 const t=tab284(cov.cc),S=S284(cov.cc),q=Math.round(cov.waits);
 const queue=q>0&&!cov.private?'очередь к плановой помощи — около '+q+' нед.':'';
 if(cov.plan==='dms')return 'ДМС от работодателя: лечение без очередей и доплат.';
 if(cov.plan==='private')return 'Частная страховка: без очередей и доплат.';
 if(cov.cc==='us'){
  if(cov.by==='none')return 'Страховки нет: лечение — по полной цене, а что не сможете оплатить — долг больнице.';
  if(cov.plan==='medicaid')return 'Medicaid: пока на счёте мало, лечение бесплатное.';
  if(cov.plan==='medicare')return 'Medicare: с 65 лет, франшиза небольшая, дальше — 20% счёта.';
  return coverShort284(cov).replace(/^./,ch=>ch.toUpperCase())+': сначала франшиза, потом 20% счёта, но не больше '+money(fin284(cov.oop))+' в год.';
 }
 if(cov.by==='none')return 'Без страховки: в государственной больнице лечат бесплатно, '+(queue||'но ждать дольше')+'.';
 if(cov.cc==='nl')return cov.status==='minor'?'Детей страхуют бесплатно.':(cov.subsidy&&cov.monthly<.5?'Базовая страховка обязательна; пока дохода нет, полис почти целиком оплачивает доплата от государства. При лечении — франшиза, визиты к своему врачу — без неё.':'Базовая страховка обязательна: полис платите сами, при лечении — франшиза, визиты к своему врачу — без неё.');
 if(cov.cc==='fr')return cov.mutuelle?'Государство возмещает около 70% лечения, остальное — дополнительная страховка.':'Без дополнительной страховки 30% цены лечения — ваши.';
 // 284 по проверке: «вычтены из зарплаты» — только где взнос правда в зарплате (inSalary); в России взнос платит
 // работодатель, в ЮАР обязательной страховки нет — государственные больницы.
 const who=cov.status==='work'?(cov.inSalary?'взносы уже вычтены из зарплаты':fin284(t.ins.employerPct)>0?'взносы за вас платит работодатель':'за вас платит государство'):cov.status==='owner'?'взносы платит ваше дело':'за вас платит государство';
 const parts=[t.ins.model==='nhs'||t.ins.model==='dual'?'Государственная медицина: лечение бесплатное':'Обязательная медстраховка: '+who+(cov.copay>0?', доплата — '+pct284(cov.copay)+' цены лечения':'')];
 if(cov.partial)parts.push('страховка частичная: сложное и плановое лечение — в государственной больнице');
 if(queue)parts.push(queue);
 return dot284(parts.join('; ')+'.');
}
function lossText284(cov){
 const cc=cov.cc,t=tab284(cc),S=S284(cc),f=t?.ins.unemployedCovered;
 if(cov.status!=='work')return '';
 if(cc==='us')return cov.by==='employer'?'Страховка от работодателя кончится вместе с работой. Продлить её можно по программе COBRA — около '+money(usPlans284.cobra.cost*S)+' в месяц, до 18 мес., или купить свою — около '+money(t.private.cost*S)+'.':'Без работы ничего не изменится: страховка не от работодателя.';
 if(cc==='nl')return 'Полис остаётся вашим: платите сами, при малом доходе государство доплачивает.';
 const dms=cov.plan==='dms'?'ДМС кончится вместе с работой. ':'';
 if(f===true)return dms+'Обязательная страховка останется: без работы страхует государство.';
 if(f==='partial')return dms+'Без работы страховка частичная: сложное лечение — в государственной больнице с очередью.';
 return dms+'Без работы страховки нет: только государственные больницы с очередью.';
}
function healthHint284(){
 try{
  const cov=cover284();
  return coverShort284(cov)+(cov.monthly>=.5?' · '+money(cov.monthly)+'/мес.':cov.inSalary?' · из взносов с зарплаты':'');
 }catch(e){return '';}
}
function setOwn284(v){
 const st=st284();if(!st)return;
 st.own=v;st.ownSince=s.clock.ticks;
 const cov=cover284();
 log(v?'Медстраховка оформлена':'Своя медстраховка отменена',v?insLabel284(cov)+': '+money(cov.monthly)+' в месяц, с ближайшего месяца.':'С ближайшего месяца платить за неё не нужно.','Здоровье');
}
function healthCoverMenu284(){
 const st=st284();if(!st||s.age<18||!tab284(s.country))return;
 const cc=s.country,t=tab284(cc),S=S284(cc),cov=cover284(),opts=[];
 // Свою страховку купить или отменить.
 if(cc==='us'&&cov.status!=='minor'&&cov.by!=='employer'&&cov.plan!=='medicare'){
  if(st.own==='market'||st.own==='cobra')opts.push({label:'Отказаться от своей страховки',hint:'лечение — по полной цене',fn:()=>{setOwn284(null);healthCoverMenu284();}});
  else{
   if(cobraOn284(st))opts.push({label:'Продлить страховку работодателя · '+money(usPlans284.cobra.cost*S)+'/мес.',hint:'программа COBRA: ещё '+cobraLeft284(st)+' мес.',fn:()=>{setOwn284('cobra');healthCoverMenu284();}});
   opts.push({label:'Купить страховку · '+money(t.private.cost*S)+'/мес.',hint:'франшиза '+money(usPlans284.market.ded*W284(cc))+' в год, потом 20% счёта',fn:()=>{setOwn284('market');healthCoverMenu284();}});
  }
 }
 if(cc==='fr'&&cov.status!=='minor'){
  if(st.own==='noMutuelle')opts.push({label:'Дополнительная страховка · '+money(cov.status==='work'?t.private.cost*S/2:t.private.cost*S)+'/мес.',hint:'закрывает 30% цены лечения',fn:()=>{setOwn284(null);healthCoverMenu284();}});
  else opts.push({label:'Отказаться от дополнительной страховки',hint:'30% цены лечения — ваши',fn:()=>{setOwn284('noMutuelle');healthCoverMenu284();}});
 }
 if(canOwnPrivate284(cc)&&cov.status!=='minor'){
  if(st.own==='private')opts.push({label:'Отказаться от частной страховки',hint:'останется '+(cov.plan==='dms'?'ДМС от работодателя':'обязательная'),fn:()=>{setOwn284(null);healthCoverMenu284();}});
  else if(cov.plan!=='dms')opts.push({label:'Купить частную страховку · '+money(t.private.cost*S)+'/мес.',hint:'без очередей и доплат',fn:()=>{setOwn284('private');healthCoverMenu284();}});
 }
 opts.push({label:'Назад к финансам',fn:financeMenu});
 const y=st.tally[s.year]||{prem:0,care:0,sick:0,trip:0},spent=fin284(y.prem)+fin284(y.care);
 const sickNow=s.job&&paid284()?sickRule284(cc)+(s.job&&!sickRight284(s.job,s.job.workplace?.country||cc)&&t.sick.rate>0?' У вашей работы права на оплачиваемый больничный нет.':''):'';
 const text=dot284([coverText284(cov),cov.monthly>=.5?'Стоит '+money(cov.monthly)+' в месяц.':'',lossText284(cov),sickNow].filter(Boolean).join(' '));
 const only=opts.length===1; // купить и отменить нечего — главная кнопка «Назад к финансам»
 const card=typeof nextCard273!=='undefined';
 const C={kind:'health284',area:'Деньги',title:'Здоровье и страховка',h2:'hide',build:()=>{
  const c={rows:[],need:[],more:[],main:only?[/^Назад к финансам$/]:[/^Купить /,/^Продлить /,/^Дополнительная страховка · /,/^Отказаться от /],foot:only?[]:[/^Назад к финансам$/],text:false,mainSecondary:only};
  c.sub=coverShort284(cov).replace(/^./,ch=>ch.toUpperCase())+' · '+(countries[cc]?.name||'');
  c.rows.push({label:'Страховка',value:coverShort284(cov),note:cov.waits>0&&!cov.private?'плановая помощь — очередь около '+Math.round(cov.waits)+' нед.':''});
  c.rows.push({label:'Стоит',value:cov.monthly>=.5?money(cov.monthly)+'/мес.':cov.inSalary?'из взносов с зарплаты':'бесплатно',note:cov.subsidy?'с доплатой от государства':cov.by==='employer'&&cov.monthly>=.5?'ваша часть, остальное платит работодатель':''});
  if(cov.deductible.year>0)c.rows.push({label:'Франшиза',value:'осталось '+money(cov.deductible.left)+' из '+money(cov.deductible.year),note:'в этом году'});
  if(sickNow)c.rows.push({label:'Больничный',value:sickShort284(cc),note:s.job&&!sickRight284(s.job,s.job.workplace?.country||cc)&&t.sick.rate>0?'у вашей работы права на оплачиваемый нет':''});
  c.more.push({title:'Как устроено',text:dot284(coverText284(cov)+(sickNow?' '+sickNow:''))});
  const loss=lossText284(cov);if(loss)c.more.push({title:'Если потеряете работу',text:loss});
  c.more.push({title:'В этом году',text:spent>=.5||y.sick>=.5?'На здоровье ушло '+money(spent)+(y.prem>=.5?': страховка — '+money(y.prem):'')+(y.care>=.5?(y.prem>=.5?', лечение — ':': лечение — ')+money(y.care):'')+'.'+(y.sick>=.5?' На больничном недополучили '+money(y.sick)+'.':''):'Денег на здоровье в этом году не уходило.'});
  c.more.push({title:'Поездки за границу',text:'Медстраховка в поездку — около '+money(fin284(t.travel.perDay)*S)+' в день на человека, уже в цене поездки.'+(t.travel.schengen?' Для шенгенской визы она обязательна.':'')});
  c.moreHint='как устроено, без работы, за год';
  return c;
 }};
 if(card)nextCard273=C;
 try{show('Здоровье и страховка',text,opts);}finally{if(card&&nextCard273===C)nextCard273=null;}
}
if(health284Base.financeOpts2734)financeOpts2734=function(opts,...rest){
 const list=health284Base.financeOpts2734.call(this,opts,...rest);
 if(!s||s.age<18||s.dead||!Array.isArray(list)||!tab284(s.country))return list;
 try{
  const o={label:'Здоровье и страховка',hint:healthHint284(),fn:healthCoverMenu284},out=[...list];
  const i=out.findIndex(x=>x&&x.label==='Пенсия и пособия');
  if(i>=0)out.splice(i+1,0,o);else out.push(o);
  return out;
 }catch(e){console.error(e);return list;}
};
if(health284Base.financeBuild2734)financeBuild2734=function(ctx,...rest){
 const card=health284Base.financeBuild2734.call(this,ctx,...rest);
 if(!s||s.age<18||s.dead||!card||!tab284(s.country))return card;
 try{
  card.settings=[...(card.settings||[]),'Здоровье и страховка'];
  const cov=cover284(),t=tab284(s.country);
  card.more=card.more||[];
  const text=cov.inSalary&&cov.monthly<.5?'Медстраховка — из взносов с зарплаты: '+(t.ins.employeePct>0?t.ins.employeePct.toLocaleString('ru-RU')+'% зарплаты уже вычтены':'взнос уже вычтен')+', отдельно платить не нужно.':
   cov.monthly>=.5?insLabel284(cov)+' — '+money(cov.monthly)+' в месяц, строкой в расходах.':coverText284(cov);
  card.more.push({title:'Медстраховка',text:text+' Подробнее — «Здоровье и страховка».'});
 }catch(e){console.error(e);}
 return card;
};

// ---------- продолжение жизни, открытие сохранения ----------

// Новая жизнь в продолжении: своё покрытие заново (по стране и работе выбранного), счета и больничный прежнего героя
// не переходят.
if(health284Base.transformLife274)transformLife274=function(...args){
 const out=health284Base.transformLife274.apply(this,args);
 try{if(s){s.health284=null;st284();}}catch(e){console.error(e);}
 return out;
};
if(health284Base.loadCharacter)loadCharacter=function(...args){
 const out=health284Base.loadCharacter.apply(this,args);
 try{if(s&&!s.dead)st284();}catch(e){console.error(e);}
 return out;
};
try{if(typeof s!=='undefined'&&s&&!s.dead)st284();}catch(e){}
