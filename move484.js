'use strict';
// 484 «Свой план — переезд». Числа и слова — move484-data.js. На «Самостоятельности» «заметно» (325) герой сам задумывает
// переезд и через полгода переезжает:
//  • ради работы — принятое место в другом городе или стране (своё или принятое героем 382, предложение 402 с переездом:
//    шаг — когда пришло разрешение по найму, которое оформляет работодатель); после переезда — прежний startJob16;
//  • ради учёбы — принятое место учёбы в другом городе (разрешение на учёбу есть); через месяц после переезда — прежний
//    studyStart16 (оплата — семья, иначе свои), не вышло — место ждёт вашей кнопки «Начать»;
//  • к семье — мама или папа далеко (другой город или страна, доверие от 50 — прежнее permitSource16), и им нужна помощь
//    в быту (aging58) или у вас цель 296 «Чаще видеться» с ними; герой без работы, на удалённой работе или на пенсии.
// Переезд — прежний: moveQuote68 (жильё «Недорогая комната», общежитие у учёбы, дорога, залог, запас на месяц) и
// finishMove16 со всеми обёртками (дети и питомцы 270, партнёр 275.78 — едет, если согласен; машина 273.7; удалённая
// работа 336; опека 446). Кнопка «Запланировать переезд» оформляет переезд месяц (queueMove68), и тогда весь месяц
// переезда — уже по новому месту (аренда, работа, валюта), чего прогноз 27514 не умеет. Поэтому герой делает задуманное
// так, будто переезд оформлен заранее: в месяц шага, после денег месяца, вызывается сам конец переезда finishMove16 с
// задачей pathMove того же вида, что ставит queueMove68. Месяц шага — ещё по прежнему месту, переезд списывается в его
// конце: прогноз = факт через месяц переезда (строка «Переезд · Город», залог прежнего жилья, если его возвращают сразу).
// Дальше прогноз по-прежнему считает нынешнее место — пометка «после переезда — прогноз ещё по нынешнему месту».
// Что держит (blockers484): дети до 18 с другим родителем (275.81, 446), уход за родными «сам», партнёр не едет (ответ
// 275.78 ans27578), свои питомцы при переезде за границу, уведомление о выезде 275.76, другой переезд в работе.
// Решение 382: предложение работы с переездом (собеседование и оффер) на «заметно» — можно «да», если переезд по
// карману (moveNeed484 + запас), зарплата к стоимости жизни страны не хуже нынешней и blockers484 пусты.
// Состояние — s.move484 {v, t0, plan, last, no, hist, y, st}; прежняя сборка его не читает (откат — тихо). Под
// navigator.webdriver — только с window.__move484On. Отрисовка не пишет, Math.random игры не тратится, верхних let/var нет.
const B484={};
for(const k of ['autonomousMonth','advanceMonth','lines27514','forecast27514','at27514','decisionItems24','decisionRecord24',
 'decisionActive24','openDecision24','dismissKind59','topic270','transformLife274','yesWhy382','plan385','plan412','autoMenu325'])
 B484[k]=typeof window[k]==='function'?window[k]:null;
const C484=move484Cfg,T484=move484T;
const Z484={fcH:null};

// ---------- помощники ----------
function wd484(){try{return !!navigator.webdriver;}catch(e){return false;}}
function on484(){
 if(!s||s.dead||!s.clock)return false;
 try{if(wd484()&&!window.__move484On)return false;}catch(e){}
 return true;
}
function h484(k){return typeof h2752==='function'?h2752('484|'+k):.5;}
function t484(){return s?.clock?.ticks??0;}
function fin484(v,d=0){v=Number(v);return Number.isFinite(v)?v:d;}
function ago484(v){return v==null||!Number.isFinite(Number(v))?Infinity:t484()-Number(v);}
function lvl484(){try{return typeof lvl325==='function'?lvl325():'off';}catch(e){return 'off';}}
function lvOk484(){return C484.levels.includes(lvl484());}
function fill484(t,o={}){
 const f=s?.gender==='f';
 return String(t??'').replace(/\[([^\[\]|]*)\|([^\[\]]*)\]/g,(m,a,b)=>f?b:a).replace(/\{([A-Z])\}/g,(m,k)=>o[k]??'');
}
function cap484(t){t=String(t||'');return t.charAt(0).toUpperCase()+t.slice(1);}
function mc484(){try{return Math.max(1,c().cost/12);}catch(e){return 1;}}
function cash484(){return typeof cashStart385==='function'?cashStart385():fin484(s.cash);}
function free484(t=t484()){return typeof free385==='function'?free385(t):'';}
function dIn484(t){return typeof dIn385==='function'?dIn385(t):'';}
function city484(){try{return residenceCity();}catch(e){return null;}}
// Куда: в своей стране — «в город Москва», в другую — «во Францию, Лион».
function place484(d){return d.country===s.country?'в город '+d.city:into484(d.country)+', '+d.city;}
function into484(cc){try{return typeof intoCountry27536==='function'?intoCountry27536(cc):'в '+(countries[cc]?.name||cc);}catch(e){return '';}}
function ctx484(fn){
 const on=typeof ctx277!=='undefined'&&Array.isArray(ctx277);
 if(on)ctx277.push('move484');
 try{return fn();}finally{if(on){const i=ctx277.lastIndexOf('move484');if(i>=0)ctx277.splice(i,1);}}
}
function log484(title,text){const head=s.log?.[0];ctx484(()=>log(title,text,'Решение'));return s.log?.[0]!==head;}
function rd484(){return s?.move484||null;}
function st484(){
 const z=s.move484??={v:484,t0:t484(),plan:null,last:null,no:{},hist:[],y:null,st:null,mt:null};
 z.no??={};z.hist??=[];
 return z;
}
function hist484(z,e){z.hist.push(e);if(z.hist.length>C484.keepHist)z.hist.splice(0,z.hist.length-C484.keepHist);}
function pure484(key,fn){return typeof pure412==='function'?pure412('484|'+key,fn):fn();}
function quiet484(key,fn){return typeof quiet385==='function'?quiet385('484|'+key,fn):fn();}
function who484(p){
 let r='';try{r=typeof kinLabel2757==='function'?kinLabel2757(p):(p.role||'');}catch(e){r=p?.role||'';}
 r=String(r||'').toLowerCase();return (r?r+' — ':'')+(p?.name||'');
}

// ---------- куда и сколько ----------
// Цель переезда — та же moveTarget68, что у кнопки. Жильё: у учёбы — общежитие, если дают, иначе недорогая комната.
function target484(pl){try{return typeof moveTarget68==='function'?moveTarget68(pl.basis,pl.src):null;}catch(e){return null;}}
function home484(pl){
 // 484 (проверка): партнёр, который живёт с вами и едет, в общежитие не едет (goWhy27578) — тогда комната.
 if(pl.basis==='study'){try{const d=target484(pl);if(d&&typeof mate27578==='function'&&mate27578({country:d.country,city:d.city,host:null}))return 'room';}catch(e){}}
 if(pl.basis==='study'){try{const t=target484(pl);if(t?.p&&typeof dormEligible68==='function'&&dormEligible68(t.p))return 'dorm';}catch(e){}}
 return 'room';
}
// Расчёт переезда — moveQuote68 (как спишет finishMove16): own — разово с вас, needed — нужно иметь (с запасом на месяц).
function quote484(pl){
 return pure484('q|'+pl.id,()=>{try{return typeof moveQuote68==='function'?moveQuote68(pl.basis,pl.src,home484(pl),null,[]):null;}catch(e){return null;}});
}
// Залог за нынешнее жильё, который leaveHome вернёт сразу (housing.js); договор 43 возвращает через 1–2 месяца — позже.
function depNow484(){
 const h=s.housing;if(!h||!(fin484(h.deposit)>0)||h.deposit43)return 0;
 try{return fin484(h.deposit)*fxRate86(h.depositCountry||s.country);}catch(e){return 0;}
}
function cost484(pl){const q=quote484(pl);return q?fin484(q.own):null;}
// Оценка «нужно иметь» для предложения, которое ещё не принято (решение 382): та же формула moveQuote68 для жилья «комната».
function moveNeed484(cc,city){
 try{
  const dest=countries[cc],local=v=>v*fxRate86(cc),foreign=cc!==s.country;
  const travel=foreign?c().cost*.015+local(dest.cost*.01):c().cost*.003,rent=dest.cost*.22/12;
  return travel+local(rent)+local(dest.cost*.55/12+rent);
 }catch(e){return Infinity;}
}

// ---------- что держит ----------
// '' — ничто, иначе ключ T484.fail. d — {country, city}.
function kidsHere484(){
 try{return s.people.filter(p=>p&&p.alive!==false&&p.age<18&&typeof ownChild53==='function'&&ownChild53(p));}catch(e){return [];}
}
// Что потеряется при переезде (по moveLoss27578, только чтение): идущая учёба (кроме программы самого плана), своё дело,
// своя практика 343, заказчики 50 при переезде за границу; работа — кроме той, которую заменит план «ради работы».
// '' — ничего, иначе ключ T484.fail.
function loses484(d,basis,src){
 if(!d)return 'other';
 const abroad=d.country!==s.country,here=city484();
 try{
  const t=s.path16?.study,p=t&&typeof prog16==='function'?prog16(t.program):null;
  if(p&&(p.country!==d.country||p.city!==d.city)){
   const own=basis==='study'&&(()=>{const a=sapp484(src);return a&&a.program===t.program;})();
   if(!own)return 'study';
  }
 }catch(e){}
 try{for(const b of (typeof ownedEnterprises168==='function'?ownedEnterprises168():[]))if(b&&b.country===s.country&&b.city===here&&!(b.country===d.country&&b.city===d.city))return 'biz';}catch(e){}
 if(s.practice343?.cur)return 'practice';
 if(abroad){try{if(Object.values(s.clients50?.clients||{}).some(c=>c&&c.country===s.country&&(c.completed||[]).length))return 'clients';}catch(e){}}
 if(s.job&&basis!=='work'&&!jobKeeps484(d.country,d.city))return 'job';
 return '';
}
// Работа остаётся после переезда: удалённая в той же стране или с согласием 336 на страну; пенсия без работы — свободны.
function jobKeeps484(cc,city){
 const j=s.job;if(!j)return true;
 if(j.format!=='remote')return (j.workplace?.city||city484())===city&&(j.workplace?.country||s.country)===cc;
 if(cc===s.country)return true;
 try{return typeof abFor336==='function'&&!!abFor336(j,cc);}catch(e){return false;}
}
function blockers484(d,basis,src,memo){
 if(!d)return 'other';
 // 484 (проверка): запрет выезда 341 — за границу нельзя.
 if(d.country!==s.country){try{if(typeof banNow341==='function'&&banNow341())return 'ban';}catch(e){}}
 if(basis){const l=loses484(d,basis,src);if(l)return l;}
 const P=typeof currentPartner==='function'?currentPartner():null;
 // Дети до 18 с другим родителем (не нынешним партнёром) — опека 446: переезд с ними — согласие и суд, герой сам не решает.
 for(const k of kidsHere484()){
  try{if(typeof with27581==='function'&&with27581(k))return 'kids';}catch(e){}
  const ps=(k.bio27?.parents||k.birth49?.parents||[]).filter(id=>id&&id!=='player'&&(!P||id!==P.id));
  if(ps.some(id=>{try{return !!living(id);}catch(e){return false;}}))return 'kids';
 }
 // Уход за родными «сам».
 if(careHeld484(d))return 'care';
 // Партнёр, который живёт с вами: едет, только если согласен (275.78).
 try{
  if(typeof mate27578==='function'&&typeof ans27578==='function'){
   const M=mate27578({country:d.country,city:d.city,host:null});
   // Ответ партнёра запомнен в момент решения (план: memo {pid, k}) — тот же человек не «передумывает» по зерну полугодия.
   if(M&&!(memo&&memo.pid===M.id&&memo.k==='go')){const a=ans27578(M,{country:d.country,city:d.city,host:null});if(a.k!=='go')return 'partner';}
  }
 }catch(e){return 'partner';}
 // Свои питомцы за границу — окно «Питомцы и переезд», герой сам его не решает.
 if(d.country!==s.country){
  try{if((s.pets||[]).some(p=>p&&p.alive!==false&&(typeof petAtHome183!=='function'||petAtHome183(p))&&(typeof familyPetMine270!=='function'||familyPetMine270(p))))return 'pets';}catch(e){}
 }
 if(s.lease27576)return 'other';
 if((s.clock?.tasks||[]).some(t=>t&&t.kind==='pathMove'&&!['completed','cancelled'].includes(t.state)))return 'other';
 if(s.move377?.far||s.move377?.wait)return 'other';
 return '';
}
// Уход «сам» держит, только если человек остаётся здесь (не в городе переезда) и уход некому передать:
// родственник рядом (elderHelpers58, без отказа «спросить снова позже») или помощница за деньги самого человека.
function careSelf484(d){return (s.people||[]).filter(p=>p&&p.alive!==false&&p.aging58?.care?.mode==='self'&&p.aging58.care.status!=='ended'&&!(p.country===d.country&&(p.city18||p.city)===d.city));}
function careHand484(p,dry){
 const z=typeof generations58==='function'?generations58():null,T=t484();
 const free=k=>!(fin484(z?.retry?.[k])>T);
 let hs=[];try{hs=typeof elderHelpers58==='function'?elderHelpers58(p).filter(q=>q.id!=='player'&&free(p.id+':relative:'+q.id)):[];}catch(e){}
 let fee=Infinity;try{fee=typeof elderCareFee58==='function'?fin484(elderCareFee58(p),Infinity):Infinity;}catch(e){}
 const self=fin484(p.privateCash)>=fee&&free(p.id+':serviceSelf:');
 if(dry)return hs.length>0||self;
 for(const q of hs){try{if(setElderCare58(p.id,'relative',q.id))return true;}catch(e){}}
 if(self){try{if(setElderCare58(p.id,'serviceSelf'))return true;}catch(e){}}
 return false;
}
function careHeld484(d){return careSelf484(d).some(p=>!careHand484(p,true));}
function mateOf484(d,home){
 try{
  const dd={country:d.country,city:d.city,host:null},M=typeof mate27578==='function'?mate27578(dd):null;if(!M)return null;
  const a=typeof ans27578==='function'?ans27578(M,dd):{k:'go'};
  const no=a.k!=='go'||(typeof goWhy27578==='function'&&goWhy27578(M,a,home));
  return {pid:M.id,plan:no?'stay':'go',k:a.k};
 }catch(e){return null;}
}

// ---------- повод ----------
function app484(id){try{return (path16().jobApplications||[]).find(a=>a&&a.id===id)||null;}catch(e){return null;}}
function sapp484(id){try{return (path16().applications||[]).find(a=>a&&a.id===id)||null;}catch(e){return null;}}
function far484(d){return !!d&&(d.country!==s.country||d.city!==city484());}
function jobFree484(){return !s.job||s.job.format==='remote';}
function goalSee484(pid){try{return (s.goals296?.list||[]).some(g=>g&&g.status==='active'&&g.kind==='see342'&&g.ctx?.pid===pid);}catch(e){return false;}}
function workCand484(){
 for(const a of path16().jobApplications||[]){
  if(!a||a.status!=='accepted'||!a.vacancy)continue;
  const v=a.vacancy,d={country:v.country,city:v.city};
  if(!far484(d))continue;
  if(v.abroad402&&v.abroad402.how==='remote')continue;
  return {basis:'work',src:a.id,d,w:'work',x:{title:v.title}};
 }
 return null;
}
function studyCand484(){
 for(const a of path16().applications||[]){
  if(!a||a.status!=='accepted')continue;
  const p=typeof prog16==='function'?prog16(a.program):null;if(!p)continue;
  const d={country:p.country,city:p.city};if(!far484(d))continue;
  try{if(!permission16(p.country,'study'))continue;}catch(e){continue;}
  // Начать учёбу нужно до конца приёма 345 — переезд через lead месяцев должен успеть.
  const T=a.v345?.T;
  if(Number.isFinite(T)){const g=typeof adm345Cfg!=='undefined'?fin484(adm345Cfg.grace,1):1;if(t484()+C484.lead>T+g-1)continue;}
  let name='';try{name=typeof programName26==='function'?programName26(p):(p.title||p.id);}catch(e){name=p.id;}
  return {basis:'study',src:a.id,d,w:'study',x:{title:name},T:Number.isFinite(T)?T:null};
 }
 return null;
}
function familyCand484(){
 if(fin484(s.age)<C484.family.age||s.housing?.mode==='parents'||!jobFree484())return null;
 for(const p of s.people||[]){
  if(!p||p.alive===false||!['Мать','Отец'].includes(p.role))continue;
  if(fin484(p.inner?.trust)<50)continue;
  const city=typeof personCity62==='function'?personCity62(p):p.city18,d={country:p.country,city};
  if(!city||!far484(d))continue;
  const care=fin484(p.aging58?.need)>=C484.family.need,goal=goalSee484(p.id);
  if(!care&&!goal)continue;
  return {basis:'family',src:p.id,d,w:goal?'goal':'care',x:{pid:p.id}};
 }
 return null;
}
const cands484={work:workCand484,study:studyCand484,family:familyCand484};

// ---------- готовность ----------
function gone484(pl){
 if(!pl||!lvOk484())return true;
 // Уже переехали или живёте не там, где задумывали (переезд другим путём) — план не нужен.
 if(pl.cc0!==s.country||pl.city0!==city484())return true;
 const d=target484(pl);if(!d||!far484(d))return true;
 if(pl.basis==='work'){const a=app484(pl.src);if(!a||a.status!=='accepted')return true;}
 if(pl.basis==='study'){const a=sapp484(pl.src);if(!a||a.status!=='accepted')return true;}
 if(pl.basis==='family'){
  if(!jobFree484()||s.housing?.mode==='parents')return true;
  const p=typeof living==='function'?living(pl.src):null;if(!p)return true;
  if(!(fin484(p.aging58?.need)>=C484.family.need)&&!goalSee484(p.id))return true;
 }
 return false;
}
function duty484(t){
 try{if(typeof onDuty417==='function'&&(onDuty417(t)||onDuty417(t+1)))return true;}catch(e){}
 return false;
}
// Право жить или работать в стране шага. В прогнозе (тик позже настоящего) разрешение по найму 402, которое ещё
// рассматривается, считается выданным, если решение придёт к этому тику и бросок заявки его даёт (как gradAt322).
function permit484(pl,d,t){
 try{if(permission16(d.country,pl.basis==='work'?'work':'study'))return true;}catch(e){return false;}
 if(pl.basis!=='work')return false;
 const T0=typeof Z385!=='undefined'&&Z385.fcT!=null?Z385.fcT:t484();
 if(!(t>T0))return false;
 try{
  const a=app484(pl.src),q=a&&typeof sponsorApp402==='function'?sponsorApp402(a):null;
  return !!(q&&q.status==='submitted'&&typeof permitEnd402==='function'&&permitEnd402(q)<=t&&fin484(q.roll,1)<fin484(q.probability,0));
 }catch(e){return false;}
}
// Неделя на новом месте: та же проверка, что у решения 382 (weekOk420 — как startJob16 через окно недели).
// 484 (стенд): у места в другом городе или стране commuteFor16 считает дорогу отсюда (2–3 часа в день),
// а после переезда дорога — городская: та же формула trajectory16 для места в своём городе (55 мин, гибрид ×0,4).
function week484(v){
 try{
  if(typeof weekOk420!=='function')return true;
  if(!relocVac484(v))return weekOk420(v);
  if(typeof week276!=='function'||typeof gateNumbers276!=='function'||typeof workHoursNow276!=='function')return true;
  const h=fin484(v.hours28,40)||40,raw=v.format==='remote'?0:v.format==='hybrid'?Math.round(55*.4):55;
  const road=raw*10/60*Math.min(1,h/40),L=week276(),add=h+road-fin484(workHoursNow276(L));
  return !(add>0)||gateNumbers276(L,{label:'',hours:add,area:'work',skip:{work:true}}).fits;
 }catch(e){return true;}
}
// '' — шаг пройдёт, иначе причина. cash — деньги к началу месяца.
function ready484(pl,cash,t=t484()){
 if(gone484(pl))return 'gone';
 // Служба 333/417 на месяц шага или со следующего — план тихо снимается (как dutyStep420).
 if(duty484(t))return 'gone';
 const f=free484(t);if(f)return f;
 const d=target484(pl);
 const b=blockers484(d,pl.basis,pl.src,pl.mate);if(b)return b;
 try{if(!permitSource16(pl.basis,pl.src,d.country))return 'gone';}catch(e){return 'gone';}
 if(!permit484(pl,d,t))return pl.basis==='work'?'permit':'gone';
 if(pl.basis==='work'){const a=app484(pl.src);try{if(jobEligibility16(a.vacancy).why.length)return 'other';}catch(e){return 'other';}if(!week484(a.vacancy))return 'week';}
 const q=quote484(pl);if(!q||q.petPlan?.blocked)return 'other';
 if(cash<fin484(q.needed)+C484.keep*mc484())return 'money';
 return '';
}

// ---------- шаг ----------
function doMove484(pl){
 const d=target484(pl),home=home484(pl),q=quote484(pl);if(!d||!q)return 'other';
 const tid='mv484-'+pl.id;
 const task={id:tid,kind:'pathMove',label:'Переезд · '+q.city,state:'active',progress:1,duration:1,country:q.country,city:q.city,
  basis:pl.basis,source:pl.src,home68:home,parent68:null,quote68:{...q,petPlan:undefined},petIds183:[],calendarStart68:t484()-1,hours:0};
 const mate=mateOf484(d,home);if(mate){if(pl.mate&&pl.mate.pid===mate.pid&&pl.mate.k==='go'&&mate.plan!=='go'&&!(typeof goWhy27578==='function'&&goWhy27578(living(mate.pid),{k:'go'},home))){mate.plan='go';mate.k='go';}task.mate27578=mate;}
 // Уход «сам» — передать до отъезда (родственнику или помощнице за деньги человека); не вышло — переезда нет.
 for(const p of careSelf484(d)){if(!quiet484('care|'+pl.id+'|'+p.id,()=>careHand484(p,false)))return 'care';}
 quiet484('move|'+pl.id,()=>finishMove16(task));
 if(s.country!==q.country||city484()!==q.city)return 'other';
 if(pl.basis==='work'){
  const a=app484(pl.src);
  quiet484('job|'+pl.id,()=>startJob16(pl.src));
  if(!(a&&a.status==='employed'))pl.nojob=1;
 }
 // Учёба: начать можно не раньше T−1 (wait345) и до T+grace; пробуем каждый месяц, пока место живо.
 if(pl.basis==='study'){
  const a=sapp484(pl.src),T=a?.v345?.T,g=typeof adm345Cfg!=='undefined'?fin484(adm345Cfg.grace,1):1;
  st484().st={id:pl.src,t:Math.max(t484()+1,Number.isFinite(T)?T-1:0),until:Number.isFinite(T)?T+g:t484()+6};
 }
 return '';
}
function amend484(pl,head){
 const i=head?s.log.indexOf(head):s.log.length;
 const added=i>0?s.log.slice(0,i):[];
 const e=added.find(x=>x&&/^Переезд/.test(String(x.title||'')))||added[added.length-1];
 if(!e)return;
 const L=T484.note;e.text=String(e.text||'').replace(/\s+$/,'')+' '+L[Math.floor(h484('note|'+pl.id)*L.length)%L.length];
 e.self484=1;
}
function exec484(z){
 const pl=z.plan,t=t484();
 if(!pl)return;
 if(pl.at<t){hist484(z,{k:pl.k,t,ok:0,why:'stale'});z.plan=null;return;}
 if(pl.at!==t)return;
 let why=ready484(pl,cash484());
 if(why==='gone'){hist484(z,{k:pl.k,t,ok:0,why});z.plan=null;return;}
 if((why==='ill'||why==='away')&&fin484(pl.sh)<C484.shift){pl.sh=fin484(pl.sh)+1;pl.at=t+1;return;}
 if(why==='permit'&&fin484(pl.ps)<C484.permitShift){pl.ps=fin484(pl.ps)+1;pl.at=t+1;return;}
 if(why==='ill'||why==='away')why='other';
 const head=s.log?.[0];
 if(!why){try{why=doMove484(pl);}catch(e){console.error(e);why='other';}}
 const ok=!why;
 z.plan=null;
 hist484(z,{k:pl.k,t,ok:ok?1:0,why:why||undefined});
 if(ok){amend484(pl,head);return;}
 z.no[pl.k]=t;
 // Прежняя функция переезда уже записала, почему не вышло («Переезд нужно пересмотреть») — второй записи нет.
 if(s.log?.[0]!==head)return;
 log484(fill484(T484.failTitle,{X:T484.what[pl.k]}),T484.fail[why]||T484.fail.other);
}
// Через месяц после переезда ради учёбы — прежний studyStart16 (оплата: семья, иначе свои); не вышло — место ждёт вас.
function studyNext484(z){
 const q=z.st;if(!q||q.t>t484())return;
 const a=sapp484(q.id);let x=null;try{x=path16();}catch(e){z.st=null;return;}
 if(!a||a.status!=='accepted'||typeof studyStart16!=='function'||x.study||t484()>fin484(q.until,q.t)){z.st=null;return;}
 for(const payer of ['family','self']){quiet484('study|'+q.id+'|'+payer,()=>studyStart16(q.id,payer));if(x.study)break;}
 if(x.study)z.st=null;
}
function plan484(z){
 const t=t484();
 if(z.plan||ago484(z.last)<C484.gap||!lvOk484())return false;
 if(fin484(s.age)<18||free484())return false;
 // Свои планы 385 и 412 в этом месяце — не в один месяц с ними; их план переезда или жилья — не вместе с этим.
 if(s.plans385?.plan||s.plans412?.plan||s.plans385?.last===t||s.plans412?.last===t)return false;
 for(const k of ['work','study','family']){
  if(ago484(z.no?.[k])<C484.again)continue;
  let c0=null;try{c0=cands484[k]();}catch(e){console.error(e);c0=null;}
  if(!c0)continue;
  if(!(h484('plan|'+k+'|'+t)<C484.p[k]))continue;
  let at=t+C484.lead;
  // Учёба: переезд — не раньше чем за два месяца до начала (жить в общежитии впустую незачем).
  if(k==='study'&&Number.isFinite(c0.T))at=Math.max(at,c0.T-2);
  // Предложение 402 с переездом: разрешение по найму ещё оформляется — шаг не раньше, чем оно придёт.
  if(k==='work'){
   const a=app484(c0.src);
   try{
    if(a?.vacancy?.abroad402&&typeof sponsorApp402==='function'&&typeof permitEnd402==='function'){const q=sponsorApp402(a);if(q&&q.status==='submitted')at=Math.max(at,permitEnd402(q)+1);}
   }catch(e){}
  }
  const pl={id:'pl484-'+t,k,basis:c0.basis,src:c0.src,at,t0:t,w:c0.w,cc0:s.country,city0:city484(),cc:c0.d.country,city:c0.d.city,x:c0.x};
  if(ready484(pl,Infinity)==='gone')continue;
  if(blockers484(c0.d,c0.basis,c0.src))continue;
  // Служба 333/417 раньше шага — не задумывается (шаг всё равно снялся бы).
  {let busy=false;for(let u=t;u<=at&&!busy;u++)busy=duty484(u);if(busy)continue;}
  // Ответ партнёра 275.78 — в момент решения: если согласен ехать, к шагу не «передумает» по зерну полугодия.
  try{const dd={country:c0.d.country,city:c0.d.city,host:null},M=typeof mate27578==='function'?mate27578(dd):null;if(M)pl.mate={pid:M.id,k:ans27578(M,dd).k};}catch(e){}
  z.plan=pl;z.last=t;
  const y=z.y&&z.y.a===s.age?z.y:(z.y={a:s.age,n:0});y.n++;
  const P=k==='family'?living(c0.src):null,R=P?who484(P):'';
  const W=k==='family'?cap484(fill484(T484.why[c0.w],{R})):T484.why[k];
  const cost=costAt484(pl);
  log484(fill484(T484.title,{X:T484.what[k]}),fill484(T484.text[k],{K:place484(c0.d),C:c0.d.city,X:c0.x.title||'',R,D:dIn484(at),M:money(fin484(cost)),W}));
  return true;
 }
 return false;
}
function costAt484(pl){
 const T=t484();
 try{if(pl.at>T&&typeof at27514==='function')return at27514(pl.at-T,()=>cost484(pl));}catch(e){}
 return cost484(pl);
}

// ---------- месяц ----------
function month484(){
 if(!on484())return;
 const z=st484(),t=t484();
 if(z.mt===t)return;
 z.mt=t;
 try{studyNext484(z);}catch(e){console.error(e);}
 try{exec484(z);}catch(e){console.error(e);}
 if(lvl484()==='off')return;
 try{plan484(z);}catch(e){console.error(e);}
}
if(B484.autonomousMonth)autonomousMonth=function(...a){
 const out=B484.autonomousMonth.apply(this,a);
 try{month484();}catch(e){window.__err484=String(e&&e.stack||e);console.error(e);}
 return out;
};
// Свои планы 385 и 412 не задумываются, пока висит план переезда (их шаги — в этом городе).
if(B484.plan385)plan385=function(z,...a){if(on484()&&rd484()?.plan)return false;return B484.plan385.call(this,z,...a);};
if(B484.plan412)plan412=function(z,...a){if(on484()&&rd484()?.plan)return false;return B484.plan412.call(this,z,...a);};

// ---------- прогноз и «Финансы» ----------
// Месяц шага с отсрочкой (болезнь, отъезд — как exec484).
function effAt484(pl,t){
 let a=pl.at,sh=fin484(pl.sh);
 while(a<t&&sh<C484.shift){const f=free484(a);if(f!=='ill'&&f!=='away')break;a++;sh++;}
 return a;
}
function planLive484(){const pl=rd484()?.plan;return pl&&on484()?pl:null;}
// В месяц шага: если шаг пройдёт (по деньгам к началу месяца) — строка «Переезд · Город» в «Уходит» и залог прежнего
// жилья, который вернут сразу, — в «Приходит». Прогноз — те же строки на тике шага; monthlyBudget (банк, «по карману») разового переезда не видит, как шагов 385.
function due484(){
 const pl=planLive484(),t=t484();
 if(!pl||effAt484(pl,t)!==t)return null;
 if(ready484(pl,cash484(),t))return null;
 const c0=cost484(pl);if(!(c0>=0))return null;
 return {out:c0,dep:depNow484()};
}
if(B484.lines27514)lines27514=function(...a){
 const L=B484.lines27514.apply(this,a);
 try{
  if(L&&!L.minor&&Array.isArray(L.out)&&fin484(s?.age)>=18){
   const v=due484(),pl=v&&rd484().plan;
   if(v&&v.out>=.5)L.out.push({id:'move484',label:fill484(T484.line,{C:pl.city}),v:v.out,note:T484.lineNote});
   if(v&&v.dep>=.5&&Array.isArray(L.inc))L.inc.push({id:'move484dep',label:T484.depLine,v:v.dep,note:T484.lineNote});
  }
 }catch(e){console.error(e);}
 return L;
};
// Решение месяца шага в этом прогнозе (Z484.fcH): дальше — пометка «прогноз ещё по нынешнему месту».
if(B484.at27514)at27514=function(k,fn,cash,...rest){
 const pl=planLive484();
 if(!pl||!s?.clock||typeof fn!=='function')return B484.at27514.call(this,k,fn,cash,...rest);
 const T=s.clock.ticks,tk=T+k,a0=effAt484(pl,tk);
 if(tk===a0&&Number.isFinite(cash))return B484.at27514.call(this,k,function(...a){
  try{Z484.fcH={T,a0,id:pl.id,ok:!ready484(pl,cash484(),a0)};}catch(e){}
  return fn.apply(this,a);
 },cash,...rest);
 return B484.at27514.call(this,k,fn,cash,...rest);
};
if(B484.forecast27514)forecast27514=function(...a){
 const keep=Z484.fcH;Z484.fcH=null;
 let out;
 try{out=B484.forecast27514.apply(this,a);
  const pl=planLive484(),m=Z484.fcH;
  if(pl&&m&&m.id===pl.id&&m.ok&&Array.isArray(out)){
   const n1=fill484(T484.note1,{C:pl.city}),n2=T484.note2;
   for(const r of out){if(!r||!Array.isArray(r.notes))continue;if(r.tick===m.a0&&!r.notes.includes(n1))r.notes.push(n1);else if(r.tick>m.a0&&!r.notes.includes(n2))r.notes.push(n2);}
  }
 }catch(e){console.error(e);if(out===undefined)throw e;}
 finally{Z484.fcH=keep;}
 return out;
};
// «Что изменилось» 351: переезд списан вне monthlyFinance — его строки нет в «Обычном месяце».
if(typeof plan351==='function'){
 const b=plan351;
 plan351=function(...a){
  const o=b.apply(this,a);
  try{const pre=String(T484.line).split('{C}')[0];if(o&&Array.isArray(o.out))o.out=o.out.filter(x=>!String(x?.[0]||'').startsWith(pre));
   if(o&&Array.isArray(o.inc))o.inc=o.inc.filter(x=>String(x?.[0]||'')!==T484.depLine);}catch(e){}
  return o;
 };
}

// ---------- решение 382: предложение работы с переездом ----------
function relocVac484(v){
 if(!v)return false;
 if(v.abroad402&&v.abroad402.how==='remote')return false;
 return v.country!==s.country||['city','abroad'].includes(v.format)&&v.city!==city484();
}
// '' — «да» можно, иначе почему нет (для стенда: window.__trace484 — массив, туда пишутся причины; только чтение s).
function relocWhy484(v){
 if(!on484()||lvl484()!=='much'||fin484(s.age)<18)return 'level';
 if(!relocVac484(v))return 'here';
 try{if(jobEligibility16(v).why.length)return 'req';}catch(e){return 'req';}
 // Право работать там: есть или его оформит работодатель (402 с переездом).
 try{if(!permission16(v.country,'work')&&!(v.abroad402&&v.abroad402.how==='move'))return 'permit';}catch(e){return 'permit';}
 if(!week484(v))return 'week';
 const d={country:v.country,city:v.city};
 const b=blockers484(d,'work',v.id);if(b)return b;
 // По карману — сам переезд (moveQuote68 «нужно иметь»); запас на первые месяцы проверит шаг плана (ready484) —
 // между согласием и переездом проходит месяц, у 402 — ещё и оформление разрешения.
 if(fin484(s.cash)<moveNeed484(d.country,d.city))return 'money';
 // Не хуже нынешнего с поправкой на цены: зарплата к стоимости жизни страны.
 if(s.job){
  try{
   const now=fin484(s.job.salary)/Math.max(1,countries[s.country].cost),then=fin484(v.salary)/Math.max(1,countries[v.country].cost);
   if(then<C484.pay*now)return 'pay';
  }catch(e){return 'pay';}
 }
 return '';
}
// Подробности причины для стенда (только чтение).
function dbg484(w,v){
 try{
  if(w==='money')return {cash:Math.round(fin484(s.cash)),need:Math.round(moveNeed484(v.country,v.city)),cc:v.country,city:v.city};
  if(w==='week'){const L=week276(),h=fin484(v.hours28,40)||40;return {h,road:fin484(typeof commuteFor16==='function'?commuteFor16(v):0),now:fin484(workHoursNow276(L)),free:Math.round(fin484(L.free)),lines:(L.lines||[]).filter(l=>l&&l.hours>=1).map(l=>(l.area||'')+':'+String(l.label||'').slice(0,24)+':'+Math.round(l.hours))};}
  if(w==='care')return (s.people||[]).filter(p=>p&&p.alive!==false&&p.aging58?.care?.mode==='self').map(p=>p.role+':'+p.name+':'+(p.city18||p.city||'')+':'+(p.aging58.need||0));
 }catch(e){return String(e);}
 return null;
}
function relocOk484(v){
 const w=relocWhy484(v);
 try{if(Array.isArray(window.__trace484)&&w!=='level'&&w!=='here'&&window.__trace484.length<200)window.__trace484.push({t:t484(),w,x:dbg484(w,v)});}catch(e){}
 return !w;
}
if(B484.yesWhy382)yesWhy382=function(K,it,...r){
 const w=B484.yesWhy382.call(this,K,it,...r);
 try{if((w==='x.cant'||w==='x.move402')&&K&&K.ctx==='job'&&['interview','jobOffer'].includes(K.key)&&relocOk484(it?.q?.vacancy))return '';}catch(e){}
 return w;
};
try{if(typeof char382T==='object'&&char382T&&char382T.why)Object.assign(char382T.why,T484.why382);}catch(e){}
// Прогноз 411 решений 382: «да» на предложение с переездом не выводит на работу в следующем месяце — выход только после
// переезда (шаг 484, полгода спустя), как startJob16 («Сначала переезд в город вакансии»).
if(typeof startOk411==='function'){
 const b=startOk411;
 startOk411=function(v,...a){if(on484()&&relocVac484(v))return false;return b.call(this,v,...a);};
}

// ---------- «Ожидают ответа»: свой план ----------
function item484(){
 const pl=planLive484();
 if(!pl||pl.at<t484()||gone484(pl))return [];
 return [{ref:{kind:'plan484',id:pl.id},q:{status:'offered'},title:fill484(T484.item,{X:T484.what[pl.k]}),note:fill484(T484.itemNote,{D:dIn484(pl.at)}),expires:pl.at}];
}
function planMenu484(id){
 const pl=rd484()?.plan;if(!pl||pl.id!==id){try{closeModal();}catch(e){}return;}
 const X=T484.what[pl.k],c0=costAt484(pl);
 const rows=[{label:T484.rowWhere,value:pl.city+(pl.cc!==s.country?', '+(countries[pl.cc]?.name||pl.cc):'')},{label:T484.rowWhen,value:dIn484(pl.at)}];
 if(c0>0)rows.push({label:T484.rowCost,value:money(c0)});
 const q=quote484(pl);if(q&&fin484(q.needed)>0)rows.push({label:T484.rowNeed,value:money(fin484(q.needed)+C484.keep*mc484())});
 const P=pl.k==='family'?living(pl.src):null;
 rows.push({label:T484.rowWhy,value:pl.k==='family'?cap484(fill484(T484.why[pl.w],{R:P?who484(P):''})):T484.why[pl.k]});
 const title=fill484(T484.menuTitle,{X});
 if(typeof nextCard273!=='undefined')nextCard273={kind:'move484',area:X,title,h2:'hide',build:()=>({text:false,sub:T484.menuText,rows,main:[T484.keep,T484.cancel],foot:[]})};
 try{
  show(title,T484.menuText,[
   {label:T484.keep,fn:()=>closeModal()},
   {label:T484.cancel,fn:()=>{const z=st484();if(z.plan?.id===id){hist484(z,{k:pl.k,t:t484(),ok:0,why:'cancel'});z.plan=null;z.no[pl.k]=t484();log(fill484(T484.cancelRec,{X}),T484.cancelText,'Решение');}save();closeModal();render();}}
  ]);
 }finally{if(typeof nextCard273!=='undefined')nextCard273=null;}
}
window.planMenu484=planMenu484;
if(B484.decisionItems24)decisionItems24=function(...a){
 const list=B484.decisionItems24.apply(this,a);
 try{const add=item484();if(!Array.isArray(list)||!add.length)return list;return typeof merge27571==='function'?merge27571(list,add):[...list,...add];}catch(e){console.error(e);return list;}
};
if(B484.decisionRecord24)decisionRecord24=function(ref,...a){return ref?.kind==='plan484'?{status:'offered'}:B484.decisionRecord24.call(this,ref,...a);};
if(B484.decisionActive24)decisionActive24=function(ref,...a){return ref?.kind==='plan484'?item484().some(i=>i.ref.id===ref.id):B484.decisionActive24.call(this,ref,...a);};
if(B484.openDecision24)openDecision24=function(kind,id,...a){return kind==='plan484'?planMenu484(id):B484.openDecision24.call(this,kind,id,...a);};
if(B484.dismissKind59)dismissKind59=function(ref,...a){return ref?.kind==='plan484'?(decisionActive24(ref)?'snooze':null):B484.dismissKind59.call(this,ref,...a);};
if(B484.topic270)topic270=function(ref,q,...a){return ref?.kind==='plan484'?'plan484':B484.topic270.call(this,ref,q,...a);};

// ---------- продолжение 274 ----------
if(B484.transformLife274)transformLife274=function(F,O,...rest){
 const out=B484.transformLife274.call(this,F,O,...rest);
 try{if(F&&typeof F==='object')delete F.move484;}catch(e){}
 return out;
};
// ---------- «Настройки» → «Самостоятельность» ----------
if(B484.autoMenu325)autoMenu325=function(...a){
 const sh=show;
 show=function(title,text,opts,...rest){
  try{
   if(s&&typeof T325==='object'&&title===T325.title&&on484()){const y=s.move484?.y;if(y&&y.a===s.age&&y.n)text=String(text??'')+'\n'+fill484(T484.year,{X:y.n});}
  }catch(e){}
  return sh.call(this,title,text,opts,...rest);
 };
 try{return B484.autoMenu325.apply(this,a);}finally{show=sh;}
};
