'use strict';
// 343 «Своя практика вместо пятидневки» (practice343-data.js — профессии, страны, числа, тексты; план — docs/plans/practice/plan-343.md).
// Просьба владелицы №66: репетитор, выгульщик, няня, грумер, фотограф… работают на себя — клиенты, свои часы, доход по факту,
// без руководителя и вилки.
//  1. Практика — `s.practice343.cur` {pid, h, price, plat, n — клиенты (сверх мощности — лист ожидания), rep, t — тик последнего
//     шага, t0, tA/mA — якорь календаря, cc, city, boost, got, m, told}. Одна за раз, с 18 лет, если вас взяли бы на такое место
//     в вашем городе (проверка 318 «Куда можно»: диплом, допуск, навык, язык, право работать).
//  2. Доход месяца — одна `amt343(t)`: строка «Своя практика · …» (во внутренних строках 282 — регулярный доход), monthlyBudget,
//     зачисление в начале расчёта месяца (как пенсия 283.1). Клиенты меняются в конце месяца — `step343` по h2752 на копии
//     состояния; прогноз на месяцы вперёд прогоняет те же шаги (`sim343`): прогноз = факт, пока вы ничего не меняете.
//  3. Налог — статус страны (`practice343Country`): доход практики копится в tax266().practice343, taxBase266 прибавляет его
//     × ставка практики / ставка страны; прогноз видит налог с будущих месяцев практики (как авторские 326). Образ жизни 282
//     считает доход практики за вычетом её налога (как сдачу жилья).
//  4. Стаж 283 — доход практики в «нерегулярном» (irrNow283 + накопленный итог практики); от 15 ч/нед. — занятость
//     (owner283: без пособий 283, страховка 284 — как у своего дела). Больничного и отпуска нет: болезнь, поездка, служба —
//     клиенты ждут. Перерыв 299/337 — не перерыв, после закрытия — от её конца. Стаж в профессии и навык 318 — как работа,
//     у репетитора и няни — педагогическое мастерство 319.
//  5. Часы — обязательство недели 276; больше часов — через «Неделя не сходится».
// Отрисовка и окна не пишут; случайные числа игры не тратятся (h2752). Старое сохранение — ничего задним числом;
// продолжение 274 — практика не переходит. Под navigator.webdriver без window.__prac343On всё выключено.
const B343={};
for(const k of ['autonomousMonth','monthlyBudget','transformLife274','actionCatalog24','workOverview58','schedule23','week276',
 'owner283','irrNow283','gapMonths299','taxBase266','rollYear','month282','forecast27514','at27514','monthlyFinance',
 'ben283','makeClaim283','track2771','lightenOptions276','items27576','mortgageIncome2759'])
 B343[k]=typeof window[k]==='function'?window[k]:null;
const C343=practice343Cfg,P343=practice343Profs,T343=practice343T;

// ---------- помощники ----------
function wd343(){try{return !!navigator.webdriver;}catch(e){return false;}}
function on343(){
 if(typeof s==='undefined'||!s||s.dead||!s.clock)return false;
 try{if(wd343())return !!window.__prac343On;}catch(e){return false;}
 return true;
}
function h343(k){return typeof h2752==='function'?h2752('343|'+k):.5;}
function t343(){return s?.clock?.ticks??0;}
function fin343(x,d=0){return Number.isFinite(x)?x:d;}
function clamp343(x,a,b){return Math.max(a,Math.min(b,x));}
function fill343(t,o={}){return String(t||'').replace(/\{([A-Z])\}/g,(_,k)=>o[k]!==undefined?o[k]:'');}
function money343(x){try{return money(x);}catch(e){return String(Math.round(fin343(x)));}}
function pl343(n,u){const f=typeof plural273==='function'?plural273:(n,a,b,c)=>c;return n+' '+f(n,u[0],u[1],u[2]);}
function mon343(t,kind){
 try{
  if(kind==='in'&&typeof inMonth273==='function')return inMonth273(t);
  if(kind==='since'&&typeof sinceMonth273==='function')return sinceMonth273(t);
 }catch(e){}
 return '';
}
// «после 2 лет», «после 1 года», «после 5 мес.»
function spanGen343(m){
 m=Math.max(1,Math.round(fin343(m)));
 if(m<12||m%12)return m<12?m+' мес.':Math.floor(m/12)+(Math.floor(m/12)%10===1&&Math.floor(m/12)%100!==11?' года':' лет')+(m%12?' и '+(m%12)+' мес.':'');
 const y=m/12;return y+(y%10===1&&y%100!==11?' года':' лет');
}
function span343(m){m=Math.max(1,Math.round(fin343(m)));return typeof span273==='function'?span273(m):m+' мес.';}
function city343(){try{return typeof residenceCity==='function'?residenceCity():s.housing?.city||'';}catch(e){return '';}}
function z343(){return s?.practice343||null;}
function cur343(){return s?.practice343?.cur||null;}
function st343(){s.practice343??={v:343,tot:0,cur:null,past:[],end:null};return s.practice343;}
function prof343(pid){try{return typeof profession16==='function'?profession16(pid):null;}catch(e){return null;}}
function title343(pid){return P343[pid]?.t||prof343(pid)?.title||'';}
function row343(cc){return practice343Country[cc]||{n:'самозанятость',r:.2,c:'C',src:''};}
function rate343(cc=s?.country){return fin343(row343(cc).r,.2);}
function online343(c){return !!P343[c?.pid]?.on;}
function platOnly343(pid){return P343[pid]?.plat==='only';}

// Мощность: сколько клиентов помещается в ваши часы.
function cap343(c){const D=P343[c.pid];if(!D||D.plat==='only')return 0;return Math.max(1,Math.floor(c.h*D.bill/D.uh+1e-9));}
// Месяц, который проживают на тике t (январь — 0), с поправкой на полушарие.
function monthOf343(c,t){const m=((fin343(c.mA)+t-fin343(c.tA))%12+12)%12;return C343.south.includes(c.cc)?(m+6)%12:m;}
function calMonth343(c,t){return ((fin343(c.mA)+t-fin343(c.tA))%12+12)%12;}
function season343(c,t){return fin343(P343[c.pid]?.s?.[monthOf343(c,t)],1);}

// Право работать на себя: гражданство или разрешение, которое даёт работу (не учёба и не виза удалённой работы 336).
// Право работать на себя: гражданство или разрешение, которое даёт работу (не учебное — студенческий маршрут
// самозанятость не допускает, как workCheck28; не виза удалённой работы 336), и часы практики не больше, чем разрешено.
// t — тик (прогноз: проверка на тике шага, а не на сдвинутом тике at27514).
function atTick343(t,fn){
 const x=s?.clock;if(!x||!Number.isFinite(t)||t===x.ticks)return fn();
 const T=x.ticks;x.ticks=t;try{return fn();}finally{x.ticks=T;}
}
function right343(cc=s?.country,h=null,t=null){
 try{
  return atTick343(t,()=>{
   if(typeof rights31!=='function')return typeof permission16!=='function'||permission16(cc,'work');
   const r=rights31(cc);
   if(r?.citizen)return true;
   if(!r?.reside||!(r.hours>0))return false;
   const p=r.permit;
   if(!p||p.basis==='nomad336')return false;
   if(typeof studyPermit31==='function'&&studyPermit31(p))return false;
   if(Number.isFinite(h)&&h>r.hours)return false;
   return true;
  });
 }catch(e){return false;}
}
function rightHours343(cc=s?.country){
 try{if(typeof rights31!=='function')return 80;const r=rights31(cc);return r?.citizen?80:fin343(r?.hours);}catch(e){return 0;}
}
// Под стражей на тике t (court94 смотрит только на сегодняшний тик).
function custody343(t){
 try{return (s.justice91?.cases94||[]).some(q=>q?.sentence?.kind==='custody'&&q.sentence.starts<=t&&t<q.sentence.ends);}catch(e){return false;}
}
// Дома ли вы в месяц тика t (доля месяца с клиентами): поездка — долей дней (онлайн — половина пропадает), языковая
// программа — онлайн половина, офлайн ноль; служба 333 и стража — ноль.
function away343(c,t){
 if(custody343(t))return 0;
 let at='home';try{if(typeof heroAt278==='function')at=heroAt278(t)?.at||'home';}catch(e){}
 if(at==='home')return 1;
 if(at==='trip'){
  let d=7;try{const tr=(s.travel52?.trips||[]).find(x=>typeof heroTripAt278==='function'&&heroTripAt278(x,t));if(tr&&Number.isFinite(tr.days))d=tr.days;}catch(e){}
  const f=clamp343(d/30,0,1);
  return 1-f*(online343(c)?1-C343.away.online:1-C343.away.off);
 }
 if(online343(c)&&at==='lang')return C343.away.online;
 return C343.away.off;
}
// Болезнь (s.illness.left — месяцев, считая с последнего шага настоящей практики) и травма (до injury.ends).
function sick343(c,t){
 const il=s.illness,base=fin343(cur343()?.t,c.t);let k=1;
 if(il&&fin343(il.left,1)>=t-base)k*=1-C343.sick;
 const inj=s.incidents56?.injury;
 if(P343[c.pid]?.phys&&inj&&(Number.isFinite(inj.ends)?t<inj.ends:t<=t343()+1))k*=1-C343.sick;
 return k;
}
// Зарплата по найму в вашем городе (в год), как вилка 275.24.
function wage343(pid,cc=s.country,city=city343()){
 let w=0;try{w=typeof wage27524==='function'?wage27524(cc,city):fin343(countries[cc]?.wage);}catch(e){w=fin343(countries[cc]?.wage);}
 return fin343(w)*fin343(prof343(pid)?.salary,1);
}
// Где сейчас практика: работает / клиенты остались в другом месте / без права работать.
function place343(c){
 if(!c)return 'none';
 if(c.cc!==s.country)return 'moved';
 if(c.city!==city343()&&!online343(c))return 'moved';
 if(!right343(s.country,c.h))return 'noright';
 return 'ok';
}

// ---------- доход ----------
function util343(c){
 const D=P343[c.pid];if(!D)return 0;
 if(D.plat==='only')return fin343(D.load,.8);
 return clamp343(Math.min(c.n,cap343(c))*D.uh/Math.max(.01,c.h*D.bill),0,1);
}
function cancel343(c,t){return fin343(P343[c.pid]?.cx)*(.5+h343('cx|'+c.pid+'|'+c.t0+'|'+t));}
function priceK343(c){return C343.price[c.price]||C343.price.mid;}
// Доход практики в месяц тика t на состоянии c (c — после шага t−1).
function income343(c,t){
 const D=P343[c.pid];if(!D||!s||s.dead||place343(c)!=='ok')return 0;
 const W=wage343(c.pid)/12;
 const g=(c.h/40)*util343(c)*W*fin343(D.prem,1)*priceK343(c).mul*(.92+c.rep/600)*season343(c,t)*(1-cancel343(c,t))*away343(c,t)*sick343(c,t);
 const v=g*(1-fin343(D.sup)-(c.plat&&D.plat!=='only'?C343.platCut:0)-(D.plat==='only'?C343.platCut:0));
 return Number.isFinite(v)&&v>=.5?v:0;
}
// Шаг клиентов за месяц, прожитый на тике t (конец месяца). real — настоящий ход (иначе — прогноз на копии).
function step343(c,t,aw){
 const D=P343[c.pid];if(!D)return c;
 const pk=priceK343(c),mon=monthOf343(c,t),right=right343(s.country,c.h,t),here=Number.isFinite(aw)?aw:away343(c,t);
 if(D.plat==='only'){
  if(right&&here>0)c.rep=clamp343(c.rep+C343.rep.up*.5,0,100);
  c.t=t;if(right&&here>0)c.m=fin343(c.m)+1;return c;
 }
 let n=fin343(c.n);
 let ch=(fin343(D.churn)+fin343(D.sc?.[mon]))*pk.churn*(c.rep<25?1.3:1);
 if(!right)ch=Math.max(ch,C343.noRight);
 if(here<1)ch*=1+.5*(1-here);
 const L=Math.min(n,Math.floor(n*Math.min(1,ch)+h343('L|'+c.pid+'|'+c.t0+'|'+t)));
 n-=L;
 const cap=cap343(c);
 let lam=0;
 if(right&&n<cap+C343.wait){
  const repK=.6+c.rep/60,find=c.price==='high'&&c.rep<pk.rep?pk.low:pk.find;
  lam=Math.max(C343.minFind,cap*fin343(D.fr))*fin343(D.sf?.[mon],1)*repK*find*(c.plat?C343.platFind:1)+n*C343.wom*c.rep/50;
  if(c.boost&&t>c.boost.t&&t<=c.boost.until)lam+=fin343(c.boost.k)/C343.boost.months;
  if(here<1)lam*=1-.7*(1-here);
 }
 const k=Math.floor(lam+h343('K|'+c.pid+'|'+c.t0+'|'+t));
 n=Math.min(cap+C343.wait,n+k);
 const served=Math.min(n,cap)>0&&right&&here>0;
 c.rep=clamp343(c.rep+(served?C343.rep.up:-C343.rep.down)-(c.h>C343.rep.overH?C343.rep.over:0),0,100);
 c.n=n;c.t=t;if(served)c.m=fin343(c.m)+1;
 return c;
}
function copy343(c){return JSON.parse(JSON.stringify(c));}
// Состояние на месяц тика t: прогон шагов с последнего настоящего (прогноз).
// Переезд: офлайн-клиенты остаются в прежнем городе, онлайн — с вами по стране; другая страна — заново. Месяц (month343)
// и прогон прогноза (sim343) — одна функция. Возвращает, что случилось ('cc', 'city', 'online' или '').
function moveReset343(c){
 if(c.cc!==s.country){
  try{if(Number.isFinite(c.sum)&&typeof fxRate86==='function')c.sum*=fin343(fxRate86(c.cc,s.country),1);}catch(e){}
  c.cc=s.country;c.city=city343();c.n=0;c.rep=Math.round(c.rep*C343.move.repCc*10)/10;
  return 'cc';
 }
 if(c.city!==city343()){
  c.city=city343();
  if(online343(c))return 'online';
  c.n=0;c.rep=Math.round(c.rep*C343.move.rep*10)/10;return 'city';
 }
 return '';
}
function sim343(c,t){
 const x=copy343(c);
 for(let tau=x.t+1;tau<t;tau++){if(tau===x.t+1)moveReset343(x);step343(x,tau);}
 return x;
}
// Доход, который придёт в месяц тика t: строка, прогноз, monthlyBudget, зачисление.
function amt343(t=t343()){
 if(!on343())return 0;
 const c=cur343();if(!c||s.age<C343.age)return 0;
 if(t<=c.t)return c.got&&c.got.t===t?fin343(c.got.v):0;
 try{return income343(t===c.t+1?c:sim343(c,t),t);}catch(e){console.error(e);return 0;}
}

// ---------- запуск, часы, цена, закрытие ----------
function friends343(){
 const city=city343();let n=0;
 for(const p of s.people||[]){
  if(!p||p.alive===false||p.country!==s.country||(p.city18||null)!==city)continue;
  if(!['Друг','Знакомый','Коллега','Сосед','Знакомство'].includes(p.role))continue;
  try{if(typeof archived27527==='function'&&archived27527(p))continue;}catch(e){}
  n++;
 }
 return n;
}
function expMonths343(pid){try{return fin343(s.path16?.experience?.jobs?.[pid]);}catch(e){return 0;}}
function skill343(pid){try{return typeof profLevel318==='function'?fin343(profLevel318(pid),fin343(s.skill)):fin343(s.skill);}catch(e){return fin343(s.skill);}}
// Новая практика (черновик для прогноза — те же числа, что запишутся).
function mk343(pid,h,price,plat,T=t343()){
 const D=P343[pid],R=C343.rep;
 const rep=clamp343(R.base+Math.min(R.expMax,expMonths343(pid)*R.exp)+(skill343(pid)-40)*R.skill,R.min,R.max);
 const c={pid,h,price:price||'mid',plat:D?.plat==='only'?true:!!plat,n:0,rep:Math.round(rep*10)/10,t:T,t0:T,tA:T+1,mA:fin343(s.clock?.month),
  cc:s.country,city:city343(),m:0,told:{},got:null,boost:null};
 if(D&&D.plat!=='only'){const k=Math.min(cap343(c),friends343()*.12+.5);c.n=Math.floor(k+h343('n0|'+pid+'|'+T));}
 return c;
}
// Можно ли начать: та же проверка, что вакансия этой профессии в вашем городе (318 «Куда можно»).
function why343(pid,h=null){
 if(!s||s.dead)return T343.whyDead;
 if(s.age<C343.age)return T343.why18;
 if(cur343())return T343.whyBusy;
 const p=prof343(pid);if(!p||!P343[pid])return T343.whyDead;
 try{
  if(typeof jobEligibility16==='function'&&typeof fakeVac318==='function'){
   const r=jobEligibility16(fakeVac318(p));
   // Часы вакансии (40) не в счёт: практика — на ваших часах; право и лимит часов проверяет right343.
   const why=(r?.why||[]).filter(w=>!/^Работодатель не нанимает/.test(w)&&!/^Для этой вакансии разрешено/.test(w));
   if(why.length)return why[0];
  }
 }catch(e){}
 if(!right343(s.country))return T343.rec.right;
 if(Number.isFinite(h)&&!right343(s.country,h))return fill343(T343.whyHours,{H:Math.floor(rightHours343(s.country))});
 return '';
}
let draft343=null;
function draftFor343(pid){
 if(!draft343||draft343.pid!==pid||draft343.save!==(s.saveId||'')||draft343.t!==t343())draft343={pid,h:C343.hours0,price:'mid',plat:platOnly343(pid),save:s.saveId||'',t:t343()};
 return draft343;
}
function start343(pid){
 const d=draftFor343(pid),why=why343(pid,d.h);if(why)return false;
 const z=st343(),c=mk343(pid,d.h,d.price,d.plat);
 z.cur=c;
 const R=row343(s.country);
 log343(fill343(T343.rec.startT,{P:title343(pid)}),fill343(T343.rec.start,{P:title343(pid).toLowerCase(),H:c.h,T:fill343(T343.rec.startTax,{N:R.n,R:Math.round(R.r*1000)/10})}));
 draft343=null;
 return true;
}
function startGo343(pid){
 const d=draftFor343(pid);if(why343(pid,d.h))return;
 const go=()=>{if(start343(pid)){try{save();}catch(e){}practiceMenu343();}};
 if(typeof gate276==='function'&&!gate276({label:fill343(T343.weekLabel,{P:title343(pid)}),hours:d.h,area:'work',go}))return;
 go();
}
function setHours343(h){
 const c=cur343();if(!c||!(h>0))return;
 const go=()=>{const x=cur343();if(x){x.h=h;}try{save();}catch(e){}practiceMenu343();};
 if(h>c.h&&typeof gate276==='function'&&!gate276({label:fill343(T343.weekLabel,{P:title343(c.pid)})+' · '+h+' ч',hours:h-c.h,area:'work',go}))return;
 go();
}
function setPrice343(p){const c=cur343();if(c&&C343.price[p]){c.price=p;try{save();}catch(e){}}practiceMenu343();}
function setPlat343(on){const c=cur343();if(c&&!platOnly343(c.pid)){c.plat=!!on;try{save();}catch(e){}}practiceMenu343();}
function boostWhy343(c){
 if(!c)return '';
 if(c.boost&&t343()<c.boost.t+C343.boost.gap)return fill343(T343.boostWait,{D:mon343(c.boost.t+C343.boost.gap+1,'since')});
 if(friends343()<1)return T343.boostNone;
 return '';
}
function boostK343(){return Math.min(C343.boost.max,friends343()*C343.boost.per);}
function boost343(){
 const c=cur343();if(!c||boostWhy343(c))return;
 const T=t343();c.boost={t:T,until:T+C343.boost.months,k:Math.round(boostK343()*100)/100};
 log343(fill343(T343.rec.boostT,{P:title343(c.pid)}),T343.rec.boost);
 try{save();}catch(e){}
 practiceMenu343();
}
function close343(){
 const z=z343(),c=cur343();if(!z||!c)return;
 const T=t343(),earned=fin343(c.sum);
 z.past=(z.past||[]).concat([{pid:c.pid,t0:c.t0,end:T,m:fin343(c.m),sum:earned,cc:c.cc}]).slice(-12);
 z.end=T;z.cur=null;
 log343(fill343(T343.rec.closeT,{P:title343(c.pid)}),fill343(T343.rec.close,{M:spanGen343(Math.max(1,T-c.t0)),X:money343(earned)}));
 try{save();}catch(e){}
}
function closeAsk343(){
 if(typeof closeModal==='function')try{closeModal();}catch(e){}
 show(T343.closeTitle,T343.closeText,[{label:T343.closeYes,fn:()=>{close343();if(typeof closeModal==='function')closeModal();}},{label:T343.closeNo,fn:practiceMenu343}]);
}

// ---------- записи ----------
function log343(title,text){
 try{if(typeof log==='function')log(title,text,'Работа');}catch(e){console.error(e);}
}
function pick343(list,key){if(!Array.isArray(list))return list;return list[Math.floor(h343(key)*list.length)%list.length];}

// ---------- окна ----------
function repWord343(r){const L=T343.rowRepV;return L[Math.min(L.length-1,Math.floor(clamp343(r,0,99.9)/20))];}
function seasonWord343(v){const L=T343.seasonWord;return v<C343.low?L[0]:v<.95?L[1]:v<=1.1?L[2]:L[3];}
function monthName343(m){try{return typeof months!=='undefined'&&months[m]?String(months[m]).toLowerCase():'';}catch(e){return '';}}
function seasonRow343(pid,cc){
 const D=P343[pid];if(!D?.s)return '';
 const sh=C343.south.includes(cc)?6:0,arr=D.s;let hi=0,lo=0;
 for(let m=0;m<12;m++){const v=arr[(m+sh)%12];if(v>arr[(hi+sh)%12])hi=m;if(v<arr[(lo+sh)%12])lo=m;}
 if(Math.max(...arr)-Math.min(...arr)<.15)return '';
 return fill343(T343.rowSeasonV,{A:monthName343(hi),B:monthName343(lo)});
}
function fullIncome343(pid,h){
 const D=P343[pid];if(!D)return 0;
 const W=wage343(pid)/12;
 return (h/40)*(D.plat==='only'?fin343(D.load,.8):1)*W*fin343(D.prem,1)*(1-fin343(D.sup)-(D.plat==='only'?C343.platCut:0));
}
function cnt343(c){return pl343(Math.min(fin343(c.n),cap343(c)),P343[c.pid]?.u||['клиент','клиента','клиентов']);}
function ahead343(c,k){
 const T=t343(),x=sim343(c,T+k),v=income343(x,T+k);
 return fill343(T343.rowAheadN,{N:platOnly343(c.pid)?'':cnt343(x),X:money343(v)}).replace(/^, /,'');
}
// Сколько месяцев до полной записи (по прогону на 36 месяцев), null — не успеет.
function fillTime343(c){
 if(platOnly343(c.pid))return 0;
 const T=t343(),x=copy343(c),cap=cap343(c);
 for(let k=1;k<=36;k++){step343(x,T+k);if(Math.min(x.n,cap)>=cap)return k;}
 return null;
}
function practiceMenu343(){
 if(!s||s.dead)return;
 const c=cur343();
 if(c)return activeMenu343(c);
 const rows=[],opts=[],T=T343;
 if(s.age<C343.age){rows.push({label:T.rowWhat,value:T.introNo});}
 const list=Object.keys(P343).filter(pid=>prof343(pid)).map(pid=>({pid,why:why343(pid)}));
 list.sort((a,b)=>(a.why?1:0)-(b.why?1:0));
 for(const {pid,why} of list){
  opts.push({label:title343(pid),hint:why?'':(String(prof343(pid).title).toLowerCase().slice(0,5)===String(title343(pid)).toLowerCase().slice(0,5)?fill343(T.pickHint,{X:'',Y:money343(fullIncome343(pid,40))}).replace(/^ · /,''):fill343(T.pickHint,{X:prof343(pid).title,Y:money343(fullIncome343(pid,40))}))/* 275.97: без «Репетитор · Репетитор» */,disabled:!!why,why,fn:()=>startMenu343(pid)});
 }
 opts.push({label:T.btnDone,fn:()=>{if(typeof closeModal==='function')closeModal();}});
 const sub=s.age<C343.age?T.introNo:T.introNone;
 if(typeof nextCard273!=='undefined')nextCard273={kind:'practice343',area:T.area,title:T.title,h2:'hide',build:()=>({rows,need:[],more:[],main:[],foot:[T.btnDone],text:false,sub,mainSecondary:true,moreHint:''})};
 try{show(T.title,sub,opts);}finally{if(typeof nextCard273!=='undefined')nextCard273=null;}
}
function setDraft343(pid,k,v){const d=draftFor343(pid);d[k]=v;startMenu343(pid);}
function startMenu343(pid){
 const d=draftFor343(pid),T=T343,R=row343(s.country),D=P343[pid],why=why343(pid,d.h),lim=rightHours343(s.country);
 const c=mk343(pid,d.h,d.price,d.plat),rows=[],opts=[],settings=[];
 rows.push({label:T.rowWhat,value:prof343(pid)?.title||title343(pid)});
 if(!platOnly343(pid)){
  const ft=fillTime343(c);
  rows.push({label:T.rowStart,value:ft==null?T.rowStartNever:fill343(T.rowStartV,{N:pl343(c.n,D.u),M:span343(ft)})});
 }
 rows.push({label:T.rowNext,value:fill343(T.rowNextV,{X:money343(amt343Draft(c,1))})});
 rows.push({label:T.rowAhead,value:fill343(T.rowAheadV,{A:ahead343(c,4),B:ahead343(c,7)})});
 rows.push({label:T.rowFull,value:fill343(T.rowFullV,{X:money343(fullIncome343(pid,d.h)),C:platOnly343(pid)?'':pl343(cap343(c),D.u)}).replace(/ — когда клиентов $/,'')});
 const sr=seasonRow343(pid,s.country);if(sr)rows.push({label:T.rowSeason,value:sr});
 rows.push({label:T.rowTax,value:fill343(T.rowTaxV,{N:R.n,R:Math.round(R.r*1000)/10})});
 rows.push({label:T.rowSick,value:T.rowSickV});
 const main=fill343(T.btnStart,{H:d.h});
 opts.push({label:main,disabled:!!why,why,fn:()=>startGo343(pid)});
 for(const h of C343.hours){const l=fill343(T.btnHours,{H:h}),over=h>lim?fill343(T.whyHours,{H:Math.floor(lim)}):'';opts.push({label:l,hint:h===d.h?'выбрано':'',disabled:!!over,why:over,fn:()=>setDraft343(pid,'h',h)});settings.push(l);}
 if(!platOnly343(pid)){
  for(const p of ['low','mid','high']){const l=T.btnPrice[p];opts.push({label:l,hint:(p===d.price?'выбрано · ':'')+T.priceHint[p],fn:()=>setDraft343(pid,'price',p)});settings.push(l);}
  const lp=d.plat?T.btnPlatOff:fill343(T.btnPlat,{X:Math.round(C343.platCut*100)+'%'});
  opts.push({label:lp,hint:d.plat?T.platOffHint:fill343(T.platHint,{X:Math.round(C343.platCut*100)}),fn:()=>setDraft343(pid,'plat',!d.plat)});settings.push(lp);
 }
 opts.push({label:T.btnBack,fn:practiceMenu343});
 const title=fill343(T.startTitle,{P:title343(pid)});
 if(typeof nextCard273!=='undefined')nextCard273={kind:'practice343',area:T.area,title,h2:'hide',build:()=>({rows,need:[],more:[],main:[main],foot:[T.btnBack],settings,text:false,sub:T.startSub,moreHint:''})};
 try{show(title,T.startSub,opts);}finally{if(typeof nextCard273!=='undefined')nextCard273=null;}
}
// Доход черновика через k месяцев (как будет, если начать сейчас).
function amt343Draft(c,k){const T=t343();return income343(k===1?c:sim343(c,T+k),T+k);}
function activeMenu343(c){
 const T=T343,D=P343[c.pid],R=row343(s.country),rows=[],opts=[],settings=[],where=place343(c);
 rows.push({label:T.rowWhat,value:prof343(c.pid)?.title||title343(c.pid)});
 if(where==='moved')rows.push({label:T.rowClients,value:T.rowMoved});
 else if(where==='noright')rows.push({label:T.rowRight,value:T.rowRightNo});
 else if(platOnly343(c.pid))rows.push({label:T.rowClients,value:fill343(T.rowClientsPlat,{H:c.h})});
 else{
  const cap=cap343(c),w=Math.max(0,fin343(c.n)-cap);
  rows.push({label:T.rowClients,value:fill343(T.rowClientsV,{N:Math.min(c.n,cap),C:pl343(cap,D.u),H:c.h}),note:w>0?fill343(T.rowWait,{W:w}):''});
 }
 const T1=t343()+1,v1=amt343(T1);
 rows.push({label:T.rowNext,value:fill343(T.rowNextV,{X:money343(v1)}),note:fill343(T.rowNextNote,{N:platOnly343(c.pid)?'':cnt343(c),S:seasonWord343(season343(c,T1))}).replace(/^ · /,'')});
 if(where==='ok')rows.push({label:T.rowAhead,value:fill343(T.rowAheadV,{A:ahead343(c,4),B:ahead343(c,7)})});
 rows.push({label:T.rowRep,value:repWord343(c.rep)});
 rows.push({label:T.rowCancel,value:fill343(T.rowCancelV,{X:Math.round(fin343(D.cx)*100)})});
 rows.push({label:T.rowTax,value:fill343(T.rowTaxV,{N:R.n,R:Math.round(R.r*1000)/10})});
 let covered=false;try{covered=c.h>=C343.main&&typeof tab284==='function'&&tab284(s.country)?.sick?.selfEmployed==='covered';}catch(e){}
 rows.push({label:T.rowSick,value:covered?fill343(T.rowSickCovered,{M:C343.main}):T.rowSickV});
 rows.push({label:T.rowPension,value:T.rowPensionV});
 // Часы, цена, платформа.
 for(const h of C343.hours){
  const l=fill343(T.btnHours,{H:h});
  let hint=h===c.h?'выбрано':'';
  if(h!==c.h){const x=copy343(c);x.h=h;hint='в следующем месяце около '+money343(income343(x,T1));}
  const over=h>rightHours343(s.country)?fill343(T.whyHours,{H:Math.floor(rightHours343(s.country))}):'';
  opts.push({label:l,hint,disabled:!!over,why:over,fn:()=>setHours343(h)});settings.push(l);
 }
 if(!platOnly343(c.pid)){
  for(const p of ['low','mid','high']){const l=T.btnPrice[p];opts.push({label:l,hint:(p===c.price?'выбрано · ':'')+T.priceHint[p],fn:()=>setPrice343(p)});settings.push(l);}
  const lp=c.plat?T.btnPlatOff:fill343(T.btnPlat,{X:Math.round(C343.platCut*100)+'%'});
  opts.push({label:lp,hint:c.plat?T.platOffHint:fill343(T.platHint,{X:Math.round(C343.platCut*100)}),fn:()=>setPlat343(!c.plat)});settings.push(lp);
  const bw=boostWhy343(c),main=[];
  let bh='';
  if(!bw){const x=copy343(c),T0=t343();x.boost={t:T0,until:T0+C343.boost.months,k:Math.round(boostK343()*100)/100};
   const a=sim343(c,T0+3),b=sim343(x,T0+3),k=Math.max(0,fin343(b.n)-fin343(a.n));
   bh=fill343(T.boostHint,{N:friends343(),K:pl343(k,D.u)});}
  opts.push({label:T.btnBoost,hint:bw||bh,disabled:!!bw,why:bw,fn:boost343});
  if(!bw)main.push(T.btnBoost);
  opts.push({label:T.btnClose,fn:closeAsk343});
  opts.push({label:T.btnDone,fn:()=>{if(typeof closeModal==='function')closeModal();}});
  if(typeof nextCard273!=='undefined')nextCard273={kind:'practice343',area:T.area,title:T.title,h2:'hide',build:()=>({rows,need:[],more:[],main,foot:[T.btnClose,T.btnDone],settings,text:false,sub:'',mainSecondary:true,moreHint:''})};
 }else{
  opts.push({label:T.btnClose,fn:closeAsk343});
  opts.push({label:T.btnDone,fn:()=>{if(typeof closeModal==='function')closeModal();}});
  if(typeof nextCard273!=='undefined')nextCard273={kind:'practice343',area:T.area,title:T.title,h2:'hide',build:()=>({rows,need:[],more:[],main:[],foot:[T.btnClose,T.btnDone],settings,text:false,sub:'',mainSecondary:true,moreHint:''})};
 }
 try{show(T.title,'',opts);}finally{if(typeof nextCard273!=='undefined')nextCard273=null;}
}
window.practiceMenu343=practiceMenu343;

// ---------- месяц: зачисление (в начале расчёта), шаг клиентов (в конце) ----------
function credit343(){
 if(!on343())return 0;
 const c=cur343();if(!c||s.age<C343.age)return 0;
 const T=t343();if(c.got&&c.got.t===T)return 0;
 const v=amt343(T);
 // «Дома ли» месяца — один раз, при зачислении: шаг клиентов в конце месяца берёт его же (поездка к тому времени уже
 // закрыта — как в прогнозе).
 let aw=1;try{aw=away343(c,T);}catch(e){}
 c.got={t:T,v,aw};
 const h12=Array.isArray(c.h12)?c.h12:[];h12.push(Math.round(fin343(v)*100)/100);c.h12=h12.slice(-12);
 if(!(v>0))return 0;
 s.cash+=v;s.clock.income=fin343(s.clock.income)+v;
 const z=st343();z.tot=fin343(z.tot)+v;c.sum=fin343(c.sum)+v;
 try{if(typeof tax266==='function')taxAdd343(tax266(),v,T);}catch(e){console.error(e);}
 return v;
}
function finance343(base,self,args){
 let v=0;
 try{if(typeof s!=='undefined'&&s&&!s.dead&&s.clock)v=credit343();}catch(e){console.error(e);v=0;}
 const out=base.apply(self,args);
 try{if(v>0&&s&&!s.dead&&Number.isFinite(s.clock?.receiptFinance))s.clock.receiptFinance+=v;}catch(e){console.error(e);}
 return out;
}
if(typeof lifestyleBase282==='object'&&lifestyleBase282&&typeof lifestyleBase282.monthlyFinance==='function'){
 const b=lifestyleBase282.monthlyFinance;
 lifestyleBase282.monthlyFinance=function(...args){return finance343(b,this,args);};
}else if(B343.monthlyFinance){
 const b=B343.monthlyFinance;
 monthlyFinance=function(...args){return finance343(b,this,args);};
}
// Стаж в профессии, навык 318, педагогическое мастерство 319 — за месяц с доходом.
function grow343(c,v){
 const frac=Math.min(1,c.h/40);
 if(!(v>0)||!(frac>0))return;
 try{const x=s.path16?.experience;if(x){x.jobs??={};x.jobs[c.pid]=fin343(x.jobs[c.pid])+frac;x.total=fin343(x.total)+frac;}}catch(e){console.error(e);}
 try{
  if(typeof sync318==='function'&&typeof profSpec318==='function'&&typeof gain318==='function'){
   const sp=profSpec318(c.pid),f=prof343(c.pid)?.field;
   if(sp)sync318(null,o=>gain318(o,sp,'a',C343.skill*frac,f,true));
  }
 }catch(e){console.error(e);}
 try{
  const r=typeof ped319Cfg!=='undefined'?fin343(ped319Cfg.jobs?.[c.pid]):0;
  if(r>0&&typeof sync318==='function'&&typeof ped319==='function'){
   const ped=fin343(ped319());
   c.pedAcc=fin343(c.pedAcc)+r*frac*(1-ped/110);
   const whole=Math.floor(c.pedAcc);
   if(whole>=1&&typeof ent318==='function'&&(typeof ped319On==='undefined'||ped319On)){c.pedAcc-=whole;sync318(null,o=>{const e=ent318(o,'ped');e.a=Math.min(100-fin343(e.p),fin343(e.a)+whole);e.pa=Math.max(fin343(e.pa),e.a);e.t=t343();});}
  }
 }catch(e){console.error(e);}
}
function month343(){
 if(!on343())return;
 const z=z343(),c=z?.cur;if(!c)return;
 const T=t343();if(c.t>=T)return;
 const D=P343[c.pid],P=title343(c.pid);
 // Переезд: офлайн-клиенты остаются там, онлайн — с вами по стране; другая страна — заново (как в прогнозе).
 const mv=moveReset343(c);
 if(mv)log343(fill343(T343.rec.movedT,{P}),mv==='cc'?T343.rec.movedCc:mv==='online'?T343.rec.movedOn:T343.rec.moved);
 const right=right343(s.country,c.h);
 if(!right&&!c.told.right){c.told.right=T;log343(T343.rec.rightT,T343.rec.right);}
 if(right&&c.told.right)delete c.told.right;
 const v=c.got&&c.got.t===T?fin343(c.got.v):0;
 grow343(c,v);
 const before=fin343(c.n),cap=cap343(c);
 step343(c,T,c.got&&c.got.t===T?c.got.aw:undefined);
 // Записи.
 if(D&&D.plat!=='only'){
  if(!c.told.first&&Math.min(c.n,cap)>0&&v>=0){c.told.first=T;log343(fill343(T343.rec.firstT,{P}),pick343(T343.rec.first,'first|'+c.t0));}
  if(!c.told.full&&cap>=3&&c.n>cap){c.told.full=T;log343(fill343(T343.rec.fullT,{P}),pick343(T343.rec.full,'full|'+c.t0));}
  if(c.n>0)c.empty=0;else if(before>0||c.empty>0||c.told.first)c.empty=fin343(c.empty)+1;
  if(c.n>0&&c.told.empty)delete c.told.empty;
  if(!c.told.empty&&fin343(c.empty)>=C343.empty&&c.told.first){c.told.empty=T;log343(fill343(T343.rec.emptyT,{P}),fill343(T343.rec.empty,{M:span343(c.empty)}));}
 }
 const sv=season343(c,T+1),yr=fin343(s.year);
 if(sv<C343.low&&c.told.low!==yr&&T-c.t0>=6&&place343(c)==='ok'){
  const L=T343.rec.low;c.told.low=yr;
  log343(fill343(T343.rec.lowT,{P}),L[c.pid]||L._);
 }
}
if(B343.autonomousMonth)autonomousMonth=function(...args){
 const out=B343.autonomousMonth.apply(this,args);
 try{month343();}catch(e){window.__err343=String(e&&e.stack||e);console.error(e);}
 return out;
};

// ---------- строки «Финансов», monthlyBudget, образ жизни 282 ----------
// Средний доход практики за последние 12 месяцев (месяцев меньше — всё равно делим на 12: банку нужен год истории).
function avg343(){
 const c=cur343();if(!c||!on343()||place343(c)!=='ok')return 0;
 return (Array.isArray(c.h12)?c.h12:[]).reduce((n,v)=>n+fin343(v),0)/12;
}
function line343(L){
 try{
  if(!L||L.minor||!on343())return L;
  const c=cur343();if(!c)return L;
  const v=amt343(t343());
  if(v>=.5)L.inc.push({id:'practice343',label:fill343(T343.lineLabel,{P:title343(c.pid)}),v,note:platOnly343(c.pid)?'':cnt343(c)});
 }catch(e){console.error(e);}
 return L;
}
if(typeof lifestyleBase282==='object'&&lifestyleBase282&&typeof lifestyleBase282.lines27514==='function'){
 const b=lifestyleBase282.lines27514;
 lifestyleBase282.lines27514=function(...a){return line343(b.apply(this,a));};
}else if(typeof lines27514==='function'){
 const b=lines27514;
 lines27514=function(...a){return line343(b.apply(this,a));};
}
if(B343.monthlyBudget)monthlyBudget=function(...args){
 const b=B343.monthlyBudget.apply(this,args);
 try{
  if(b&&s&&!s.dead&&s.age>=C343.age&&cur343()&&typeof at27514==='function'){
   // Банк, «по карману», «Погасить с резервом» (quiet282) — среднее за последние 12 месяцев практики (честно: сколько
   // приносила), остальное — доход ближайшего месяца.
   const quiet=typeof quiet282!=='undefined'&&quiet282>0;
   const v=quiet?avg343():at27514(1,()=>amt343(t343()));
   if(v>=.5){b.income=fin343(b.income)+v;b.free=fin343(b.free)+v;b.practice343=v;}
  }
 }catch(e){console.error(e);}
 return b;
};
// Образ жизни 282: доход практики — за вычетом её налога (как сдача жилья); поток месяца — целиком (для запаса cap282).
if(B343.month282)month282=function(L,...rest){
 try{
  const i=L&&Array.isArray(L.inc)?L.inc.findIndex(l=>l.id==='practice343'):-1;
  if(i<0)return B343.month282.call(this,L,...rest);
  const tax=fin343(L.inc[i].v)*rate343();
  const L2={...L,inc:L.inc.map((l,j)=>j===i?{...l,v:l.v-tax}:l)};
  const r=B343.month282.call(this,L2,...rest);
  if(r){r.flow=fin343(r.flow)+tax;r.inc=fin343(r.inc)+tax;}
  return r;
 }catch(e){console.error(e);return B343.month282.call(this,L,...rest);}
};

// ---------- налог 266 ----------
// Доход практики за налоговый год — в tax266().practice343 со своей страной (p343c) и тиком первого зачисления года
// (p343t0). Переехали — пересчёт по курсу (как business/creative в fixes27512). Поле, которое пережило день рождения
// без обнуления (откат на сборку до 343 и обратно: прежний rollYear его не знает), — сирота: прежний год уже закрыт,
// задним числом и в чужой валюте его не облагаем.
const taxYear343=14;
function taxOrphan343(t,T=t343()){return fin343(t?.practice343)>0&&Number.isFinite(t.p343t0)&&T-t.p343t0>=taxYear343;}
function taxAmt343(t){
 if(!t||!(fin343(t.practice343)>0)||taxOrphan343(t))return 0;
 let r=1;try{if(t.p343c&&t.p343c!==s.country&&typeof fxRate86==='function')r=fin343(fxRate86(t.p343c,s.country),1);}catch(e){}
 return t.practice343*r;
}
function taxAdd343(t,v,T){
 if(taxOrphan343(t,T)){t.practice343=0;delete t.p343t0;}
 if(fin343(t.practice343)>0&&t.p343c&&t.p343c!==s.country){t.practice343=taxAmt343(t);}
 if(!(fin343(t.practice343)>0))t.p343t0=T;
 t.practice343=fin343(t.practice343)+v;t.p343c=s.country;
}
// База: доход практики × ставка практики / ставка страны — налог за год тот же, в день рождения.
if(B343.taxBase266)taxBase266=function(t,...rest){
 const base=B343.taxBase266.call(this,t,...rest);
 try{
  const x=t||(typeof tax266==='function'?tax266():null),p=taxAmt343(x);
  if(p>0){const r=typeof taxRate266==='function'?fin343(taxRate266(),.25):.25;return base+(r>0?p*rate343()/r:0);}
 }catch(e){console.error(e);}
 return base;
};
if(B343.rollYear)rollYear=function(...args){
 let p=0,y=null;
 try{if(s&&!s.dead&&typeof tax266==='function'){p=taxAmt343(tax266());y=s.year;}}catch(e){}
 const out=B343.rollYear.apply(this,args);
 try{
  if(s&&typeof tax266==='function'&&('practice343' in (s.tax266||{}))){const t=tax266();delete t.practice343;delete t.p343c;delete t.p343t0;}
  if(p>0&&s){
   const pct=Math.round(rate343()*1000)/10,cr=typeof taxRate266==='function'?Math.round(taxRate266()*100):null;
   const fix=txt=>String(txt).replace(/Налог (\d+)% с дохода \(([^)]*)\)/,(m,n,parts)=>'Налог с дохода ('+[parts?parts+' — '+n+'%':null,fill343(T343.taxLine,{R:pct})].filter(Boolean).join(', ')+')');
   for(const e of (s.log||[]).slice(0,12)){
    if(e&&(e.title==='Итоги прожитого года'||e.title==='Налоги')&&/Налог \d+% с дохода \(/.test(e.text||'')){e.text=fix(e.text);break;}
   }
   void cr;void y;
  }
 }catch(e){console.error(e);}
 return out;
};
// Прогноз: налог за год в день рождения — и с практики, которая придёт до него (как авторские 326).
let tx343=null;
if(B343.forecast27514)forecast27514=function(n=6,...rest){
 if(!s||s.dead||tx343||!s.clock||!cur343()||!on343())return B343.forecast27514.call(this,n,...rest);
 const T=t343(),m0=s.clock.month,bm=s.birthMonth??0;let bk=null;
 for(let k=1;k<=n;k++)if((m0+k)%12===bm){bk=k;break;}
 let due=0;
 if(bk!=null){
  try{let acc=0;for(let k=1;k<=bk;k++)acc+=fin343(at27514(k,()=>amt343(t343())));due=Math.round(acc*rate343());}catch(e){console.error(e);due=0;}
 }
 if(!(due>0))return B343.forecast27514.call(this,n,...rest);
 tx343={T,bd:T+bk,due,done:new WeakSet()};
 try{return B343.forecast27514.call(this,n,...rest);}finally{tx343=null;}
};
if(B343.at27514)at27514=function(k,fn,...rest){
 if(tx343&&s?.clock&&Number.isFinite(rest[0])&&tx343.T+k>tx343.bd){rest=rest.slice();rest[0]-=tx343.due;}
 return B343.at27514.call(this,k,fn,...rest);
};
if(typeof lifestyleBase282==='object'&&lifestyleBase282&&typeof lifestyleBase282.forecast27514==='function'){
 const inner=lifestyleBase282.forecast27514;
 lifestyleBase282.forecast27514=function(...args){
  const out=inner.apply(this,args);
  try{
   // Каждый проход прогноза (fixes27569 считает его до 4 раз) — новая таблица: сдвиг ставится в каждую, но в одну — один раз.
   if(!tx343||!Array.isArray(out)||tx343.done.has(out))return out;
   tx343.done.add(out);let shift=0;
   for(const row of out){
    if(row.tick===tx343.bd){
     shift=tx343.due;row.tax=fin343(row.tax)+shift;row.tax343=shift;
     const i=row.notes.findIndex(x=>/^налог за год /.test(x));
     if(i>=0)row.notes[i]='налог за год '+money343(row.tax);else row.notes.push('налог за год '+money343(row.tax));
    }
    row.cash-=shift;
   }
  }catch(e){console.error(e);}
  return out;
 };
}

// ---------- стаж 283, занятость, перерыв 299/337 ----------
// Часы с клиентами в неделю (по факту, а не по объявленным часам): занятость 283/284 — от main.
function clientHours343(c){
 const D=P343[c?.pid];if(!D)return 0;
 if(D.plat==='only')return fin343(c.h);
 return Math.min(fin343(c.n),cap343(c))*D.uh/Math.max(.01,D.bill);
}
let ign343=0;
function main343(){
 const c=cur343();
 return !ign343&&!!c&&on343()&&place343(c)==='ok'&&clientHours343(c)>=C343.main-1e-9;
}
if(B343.owner283)owner283=function(...a){
 try{if(B343.owner283.apply(this,a))return true;}catch(e){}
 try{return main343();}catch(e){return false;}
};
if(B343.irrNow283)irrNow283=function(...a){
 const v=B343.irrNow283.apply(this,a);
 try{return fin343(v)+fin343(s?.practice343?.tot);}catch(e){return v;}
};
if(B343.gapMonths299)gapMonths299=function(...a){
 const g=B343.gapMonths299.apply(this,a);
 try{
  if(!on343()||!s?.practice343)return g;
  const c=cur343();
  if(c&&place343(c)==='ok'&&(Math.min(fin343(c.n),cap343(c))>0||platOnly343(c.pid)))return 0;
  // Практика закрыта: перерыв — от её конца сразу (скользящее среднее дохода практики в irrWork299 перерыв не прячет).
  const end=s.practice343.end;
  if(!c&&Number.isFinite(end)){
   let g2=g;
   if(g===0&&typeof irrWork299==='function'){const k=irrWork299;try{irrWork299=()=>false;g2=B343.gapMonths299.apply(this,a);}finally{irrWork299=k;}}
   if(g2>0)return Math.max(0,Math.min(g2,t343()-end));
   return g2;
  }
 }catch(e){console.error(e);}
 return g;
};

// ---------- неделя 276 ----------
function hours343(){
 const c=cur343();if(!c||!on343()||place343(c)!=='ok')return 0;
 let at='home';try{if(typeof heroAt278==='function')at=heroAt278()?.at||'home';}catch(e){}
 if(['jail','service'].includes(at))return 0;
 return fin343(c.h);
}
if(B343.schedule23)schedule23=function(...args){
 const q=B343.schedule23.apply(this,args);
 try{const h=hours343();if(q&&h>0){q.practice343=h;q.total=fin343(q.total)+h;}}catch(e){console.error(e);}
 return q;
};
if(B343.week276){
 const b=week276;
 week276=function(...args){
  const L=b.apply(this,args);
  try{
   const h=hours343(),c=cur343();
   if(h>0&&c&&L&&Array.isArray(L.lines)){
    const i=L.lines.findIndex(l=>l.key==='other');
    if(i>=0){const o=L.lines[i];o.hours-=h;if(Math.abs(o.hours)<.05)L.lines.splice(i,1);}
    let at=L.lines.findIndex(l=>l.key==='resp27524');if(at<0)at=L.lines.findIndex(l=>l.key==='duties');if(at<0)at=L.lines.findIndex(l=>l.key==='work');
    L.lines.splice(at+1,0,{key:'practice343',label:fill343(T343.weekLabel,{P:title343(c.pid)}),hours:h,kind:'commitment',lighten:T343.weekLighten,area:'work'});
   }
  }catch(e){console.error(e);}
  return L;
 };
 for(const k of Object.keys(b))try{week276[k]=b[k];}catch(e){}
}

// ---------- «Моя работа», «Найти действие», продолжение ----------
if(B343.workOverview58)workOverview58=function(...a){
 const html=B343.workOverview58.apply(this,a);
 try{
  if(!on343()||!s||s.age<C343.age)return html;
  const c=cur343(),T=T343;
  let inner;
  if(c){
   const v=amt343(t343()+1);
   inner='<div class="eyebrow">'+esc(T.blockTitle)+'</div><h2>'+esc(title343(c.pid))+'</h2><p>'+esc(fill343(T.cardV,{N:platOnly343(c.pid)?T.cardPlat:cnt343(c),H:c.h,X:money343(v)}))+'</p>';
  }else inner='<div class="eyebrow">'+esc(T.blockTitle)+'</div><p>'+esc(T.blockNone)+'</p>';
  return html+'<section class="path-card practice343">'+inner+(typeof button16==='function'?button16(T.cardBtn,'practiceMenu343()'):'')+'</section>';
 }catch(e){console.error(e);return html;}
};
if(B343.actionCatalog24)actionCatalog24=function(...a){
 const list=B343.actionCatalog24.apply(this,a);
 try{if(on343()&&s.age>=C343.age)list.push({id:'practice343',group:'Работа',label:T343.find,keywords:T343.findKw,reason:'',fn:practiceMenu343});}catch(e){console.error(e);}
 return list;
};
if(B343.transformLife274)transformLife274=function(F,O,...rest){
 const out=B343.transformLife274.call(this,F,O,...rest);
 try{if(F&&F!==O)delete F.practice343;}catch(e){console.error(e);}
 return out;
};

// ---------- по проверке: соцпомощь, пособие, «без работы» 277.1, неделя, обязательства, банк ----------
// Социальная помощь 283 доплачивает до уровня — доход практики того же месяца (тот же тик) вычитается, как сдача жилья.
if(B343.ben283)ben283=function(...a){
 const z=B343.ben283.apply(this,a);
 try{
  if(z&&z.assist>0&&on343()&&cur343()){
   const v=amt343(t343());
   if(v>0){z.assist=Math.max(0,z.assist-v);if(z.assist<.5)z.assist=0;z.own=fin343(z.pension)+fin343(z.ub)+z.assist;}
  }
 }catch(e){console.error(e);}
 return z;
};
// Пособие при потере работы: практика не закрывает его навсегда (c.no='business') — пока она занятость, ben283 его не
// платит (owner283), перестала быть занятостью — платит до конца срока.
if(B343.makeClaim283)makeClaim283=function(...a){
 if(!main343())return B343.makeClaim283.apply(this,a);
 let own=false;try{ign343++;own=typeof owner283==='function'&&owner283();}finally{ign343--;}
 if(own)return B343.makeClaim283.apply(this,a);
 ign343++;
 try{const c=B343.makeClaim283.apply(this,a);if(c)c.p343=1;return c;}finally{ign343--;}
};
// 277.1: практика-занятость — не «без работы» (тяжёлый период, мысль «уже N лет без работы»).
if(B343.track2771)track2771=function(st,...a){
 const out=B343.track2771.call(this,st,...a);
 try{if(st&&main343())st.jobless=null;}catch(e){console.error(e);}
 return out;
};
// «Неделя не сходится» и «Нагрузка»: меньше часов практики.
if(B343.lightenOptions276)lightenOptions276=function(L,back,...rest){
 const out=B343.lightenOptions276.call(this,L,back,...rest);
 try{
  const c=cur343(),line=c&&(L?.lines||[]).find(l=>l.key==='practice343');
  if(line&&Array.isArray(out)){
   const T1=t343()+1,add=[];
   for(const h of C343.hours.filter(h=>h<c.h).slice(-2).reverse()){
    const x=copy343(c);x.h=h;
    add.push({label:fill343(T343.lightLabel,{H:h}),hint:fill343(T343.lightHint,{H:c.h-h,X:money343(income343(x,T1))}),
     fn:()=>{const y=cur343();if(y){y.h=h;try{save();}catch(e){}}if(typeof back==='function')back();}});
   }
   const i=out.findIndex(o=>/^Учёба/.test(o.label||''));
   out.splice(i<0?0:i,0,...add);
  }
 }catch(e){console.error(e);}
 return out;
};
// «Обязательства» 275.76: строка практики.
if(B343.items27576)items27576=function(...a){
 const out=B343.items27576.apply(this,a);
 try{
  const c=cur343();
  if(c&&Array.isArray(out)&&on343()){
   const h=hours343(),v=at27514(1,()=>amt343(t343()));
   const parts=[h>=.05&&typeof commit27576T!=='undefined'?commit27576T.hours.replace('{H}',String(Math.round(h))):'',v>=.5&&typeof commit27576T!=='undefined'?commit27576T.plus.replace('{M}',money343(v)):''].filter(Boolean);
   const it={key:'practice343',label:fill343(T343.lineLabel,{P:title343(c.pid)}),hours:h,inc:v,out:0,gives:T343.commitGives,lost:[T343.commitLost],
    exit:{label:T343.commitExit,fn:closeAsk343},parts};
   it.hint=[...parts,'выход: '+T343.commitExit.toLowerCase()].join(' · ');
   const i=out.findIndex(x=>x.key==='work');out.splice(i<0?0:i+1,0,it);
  }
 }catch(e){console.error(e);}
 return out;
};
// Банк (ипотека, рассрочка машины): доход практики — средний за последние 12 месяцев.
if(B343.mortgageIncome2759)mortgageIncome2759=function(...a){
 const r=B343.mortgageIncome2759.apply(this,a);
 try{const v=avg343();if(r&&v>=.5){r.parts.push({key:'practice343',label:T343.bankLabel,amount:v});r.total=fin343(r.total)+v;}}catch(e){console.error(e);}
 return r;
};
