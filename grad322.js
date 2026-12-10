'use strict';
// Сборка 322 «Работа после учёбы и виза выпускника» (П5 бэклога, P1 с 28.11; данные — grad322-data.js).
//
// Было: иностранный студент после диплома сразу терял право работать (rights31: у законченной программы часов нет),
// работа приостанавливалась (275.6), через полгода кончался учебный статус, дальше — миграционное дело и
// административное возвращение (crisis29, migration30). Отдельного права «после учёбы» не было ни в одной стране.
//
// 1. Виза выпускника по стране (graduate322): срок по ступени диплома, что можно (любая работа, по специальности,
//    подработка, только жить и искать), цена, срок решения, шанс, «пока рассматривают — работать можно» (bridge).
//    Заявка — обычная запись x.permitApplications {kind:'graduate322', source: id учебной заявки, g {...}}: её видят
//    прежние «заявка уже рассматривается» (275.6, 310, relocation68), место работы держат до решения (workPending2756).
//    Подать можно за 3 мес. до конца программы и до конца учебного статуса после диплома; решение — в месяц
//    max(подача + wait, диплом) (обёртка monthPath16, после прежней — диплом уже выдан); одобрено — разрешение
//    {basis:'graduate322'} до D + 1 + срок. Цена на кнопке = списание (spend231 или деньги близкого transaction17),
//    шанс на кнопке = бросок (h2752 при подаче).
// 2. Право работать — обёртка rights31: разрешение «по специальности» (США) не даёт часов на работу другого
//    направления; заявка ждёт решения — основание жить есть, а работать можно только при bridge и после диплома;
//    разрешение выпускника кончилось, а заявка на рабочее или семейное основание подана при нём — его условия
//    держатся до решения (там, где bridge). Прогноз = факт: обёртка at27514 помнит конец учёбы (studyEnd27514), и в
//    месяцах после него учёба считается законченной (раньше прогноз видел студенческие часы и после диплома),
//    решение по заявке — по тому же броску.
// 3. «Ожидают ответа» (grad322, класс ordinary): «Виза выпускника · можно подать»; за 3 месяца до конца визы
//    выпускника (или учебного статуса после диплома, если визы нет) — «… заканчивается»; где визы нет —
//    «После диплома: работа здесь» за 3 месяца до диплома. Окно — карточка 273 (gradMenu322): что даёт, срок, цена,
//    шанс, решение, дальше — разрешение по этой работе, семейное основание, помощь близких, выезд.
// 4. Помощь близких с документами: родня или партнёр в этой стране с доверием от 50 оплачивает оформление (визы
//    выпускника, рабочего или семейного основания); житель или гражданин страны — ещё +3% к шансу визы. Супруг
//    или родитель, по которому можно оформить семейное основание, сам предлагает помочь (запись) — один раз.
// 5. Партнёр в другой стране не заводит разговоров о детях (kidsWhy27547).
// В сохранение: s.grad322 {m, told}; заявка и разрешение — в path16. Отрисовка и окна не пишут, случайные числа игры
// не тратятся.

const B322={};
for(const k of ['rights31','permitSource16','monthPath16','at27514','decisionItems24','decisionRecord24','decisionActive24','openDecision24',
 'topic270','actionCatalog24','workRightOptions2756','emigrSteps310','noBasis310','kidsWhy27547','workCause2756','mustFree277','forecast27514'])
 B322[k]=typeof window[k]==='function'?window[k]:null;
const on322=typeof graduate322!=='undefined'&&!!B322.rights31&&!!B322.monthPath16;

function ok322(){return typeof s!=='undefined'&&s&&!s.dead&&s.clock&&s.path16;}
function fill322(t,v={}){t=String(t||'');for(const [a,b] of Object.entries(v))t=t.split('{'+a+'}').join(String(b));return t;}
function T322(k,v){return fill322(grad322T[k],v);}
function in322(cc){return typeof inCountry27536==='function'?inCountry27536(cc):'в '+(countries[cc]?.name||cc);}
function low322(t){return typeof lower273==='function'?lower273(t):String(t||'').toLowerCase();}
function span322(m){
 m=Math.round(m);
 if(m%12===0){const y=m/12;return y+' '+(typeof plural273==='function'?plural273(y,'год','года','лет'):'г.');}
 return m+' '+(typeof plural273==='function'?plural273(m,'месяц','месяца','месяцев'):'мес.');
}
const untilT322=t=>typeof untilMonth273==='function'?untilMonth273(t):'до '+t;
const inT322=t=>typeof inMonth273==='function'?inMonth273(t):'в '+t;
const gradBasis322='graduate322';

// ---------- правило страны ----------
function rule322(cc){return graduate322[cc]||null;}
function stepVal322(m,year){
 if(Array.isArray(m)&&Array.isArray(m[0])){let v=m[0][1];for(const [y,val] of m)if(year>=y)v=val;return v;}
 return m;
}
// Срок по ступени и программе; 0 — права нет.
function months322(cc,prog,year=s.year){
 const r=rule322(cc);if(!r||!prog||prog.level==='certificate')return 0;
 const m=stepVal322(r.m,year);
 if(m==='len'){
  const len=prog.months||0;if(len<graduate322Cfg.minLen)return 0;
  if(prog.level==='master'||prog.level==='phd')return 36;
  return len>=24?36:len;
 }
 let n=m&&m[prog.level]||0;
 if(n&&r.stem&&r.stem.fields.includes(prog.field))n=Math.max(n,r.stem.months);
 return n;
}
// Что даёт: часы и направление (null — любое).
function terms322(cc,prog){
 const r=rule322(cc);if(!r)return null;
 const field=r.work==='field'||prog&&prog.level==='vocational'&&r.voc==='field'?prog&&prog.field:null;
 return {hours:r.work==='none'?0:r.hours,field,bridge:!!r.bridge,wait:r.wait,chance:r.chance,name:r.name};
}
function workWord322(g){
 if(!g||g.hours<=0)return grad322T.workNone;
 if(g.hours<40)return T322('workPart',{H:g.hours});
 return g.field?grad322T.workField:grad322T.workAny;
}
function fieldOfV322(v){const p=v&&typeof profession16==='function'?profession16(v.profession||v.professionId):null;return p?p.field:null;}
function hoursOf322(g,v){
 if(!g||!(g.hours>0))return 0;
 if(g.field&&v){const f=fieldOfV322(v);if(f&&f!==g.field)return 0;}
 return g.hours;
}

// ---------- учёба, по которой можно подать (только чтение) ----------
var fc322=null; // прогноз: {end, app} — конец учёбы по studyEnd27514 (ставит обёртка at27514)
function done322(src){
 const x=s.path16;if(!x)return Infinity;
 const a=(x.applications||[]).find(a=>a&&a.id===src);if(!a)return Infinity;
 if(a.status==='completed'){
  const h=(x.educationHistory||[]).filter(h=>h&&h.application===src&&h.status==='completed').at(-1);
  return h&&Number.isFinite(h.ended)?h.ended:-Infinity;
 }
 if(fc322&&fc322.app===src&&Number.isFinite(fc322.end))return fc322.end;
 return Infinity;
}
// Учёба, по которой подана заявка, идёт или закончена (в прогнозе — закончится); на паузе или прекращена — нет.
function srcLive322(src){
 const x=s.path16;if(!x)return false;
 const a=(x.applications||[]).find(a=>a&&a.id===src);if(!a)return false;
 if(a.status==='completed'||fc322&&fc322.app===src)return true;
 return ['accepted','enrolled'].includes(a.status)&&!!x.study&&x.study.application===src&&x.study.status!=='paused';
}
function case322(){
 if(!ok322())return null;
 const cc=s.country,x=s.path16;
 if(s.age<18||citizenRight31(cc))return null;
 for(const p of x.permits||[]){
  if(!studyPermit31(p)||!validPermit31(p,cc))continue;
  let a=(x.applications||[]).find(a=>a&&a.id===p.source);
  if(!a&&x.study&&prog16(x.study.program)?.country===cc)a=(x.applications||[]).find(q=>q&&q.id===x.study.application);
  if(!a)continue;
  const prog=prog16(a.program);if(!prog||prog.country!==cc)continue;
  let phase=null,end=null;
  if(a.status==='completed'){phase='done';end=done322(a.id);if(!Number.isFinite(end))end=s.clock.ticks;}
  else if(['accepted','enrolled'].includes(a.status)&&x.study&&x.study.application===a.id&&x.study.status!=='paused'){
   phase='study';end=typeof studyEnd27514==='function'?studyEnd27514():null;if(end==null)continue;
  }else continue;
  const app=(x.permitApplications||[]).filter(q=>q&&q.kind===gradBasis322&&q.source===a.id).at(-1)||null;
  const rule=rule322(cc),ageOut=!!(rule&&rule.maxAge&&s.age>rule.maxAge);
  return {cc,permit:p,a,prog,phase,end,app,rule,ageOut,months:ageOut?0:months322(cc,prog)};
 }
 return null;
}
function gradPermit322(cc=s.country){
 const x=s.path16;if(!x)return null;
 return (x.permits||[]).filter(p=>p&&p.basis===gradBasis322&&validPermit31(p,cc)).sort((a,b)=>b.expires-a.expires)[0]||null;
}
function pendingAny322(cc){return (s.path16?.permitApplications||[]).find(a=>a&&a.country===cc&&a.status==='submitted')||null;}
// Цена, шанс, решение — те же числа, что спишет и бросит apply322.
function quote322(cs,helper=null){
 if(!cs||!cs.rule||!cs.months)return null;
 const g=terms322(cs.cc,cs.prog),fee=cs.rule.fee*c().cost;
 const bonus=helper&&local322(helper,cs.cc)?graduate322Cfg.help.bonus:0;
 const chance=Math.min(.99,g.chance+bonus);
 const D=Math.max(s.clock.ticks+g.wait,cs.phase==='done'?s.clock.ticks:cs.end);
 const why=applyWhy322(cs,fee,helper);
 return {fee,chance,months:cs.months,g,decide:D,first:D+1,until:D+1+cs.months,why};
}
function applyWhy322(cs,fee,helper){
 if(!cs.rule)return 'Визы выпускника здесь нет';
 if(!cs.months)return 'После этой ступени визы выпускника нет';
 if(cs.app&&cs.app.status==='submitted')return 'Заявка уже рассматривается';
 if(cs.app&&cs.app.status==='approved')return 'Виза выпускника уже есть';
 if(cs.app&&cs.app.status==='rejected')return 'По этому диплому уже отказали';
  if(cs.phase==='study'&&cs.end-s.clock.ticks>graduate322Cfg.pre)return 'Подать можно '+(typeof sinceMonth273==='function'?low322(sinceMonth273(cs.end-graduate322Cfg.pre)):'позже');
 if(pendingAny322(cs.cc))return 'Другая заявка уже рассматривается';
 if(helper){if(parentAvailable17(helper)+1e-6<fee)return helper.name+': не хватает денег';}
 else if(expenseAvailable231()+1e-6<fee)return 'Не хватает '+money(fee);
 return '';
}
// Близкие, которые могут помочь с документами в этой стране.
function local322(p,cc){try{return !!(p.permanentResident||typeof passports86==='function'&&passports86(p).includes(cc));}catch(e){return false;}}
function helpers322(cc,fee){
 const P=typeof currentPartner==='function'?currentPartner():null;
 return (s.people||[]).filter(p=>p&&p.alive&&p.id!=='player'&&(p.age??30)>=18&&p.country===cc&&(p.inner?.trust||0)>=graduate322Cfg.help.trust&&
   (p===P||typeof relative2757==='function'&&relative2757(p))&&parentAvailable17(p)+1e-6>=fee&&!(typeof jailed303==='function'&&jailed303(p)))
  .sort((a,b)=>(b.inner?.trust||0)-(a.inner?.trust||0));
}
function given322(p){return typeof given27536==='function'?given27536(p):String(p?.name||'').split(' ')[0];}
// Деньги близкого на оформление: на время одной подачи; не вышло — всё как было.
function viaHelper322(p,fee,key,fn){
 if(!p)return fn();
 const f=ensureFamily17();
 if(f.ledger.some(e=>e.key===key))return false;
 if(!transaction17({key,purpose:'Документы: помощь близкого',participants:['player',p.id],parts:[{payer:p.id,amount:fee}]}))return false;
 s.cash+=fee;const c1=s.cash;
 let ok=false;
 // Не вышло — или оформление оплатил кто-то другой: возвращается только своё (деньги близкого и своя запись журнала),
 // чужие списания (родителя relocation68 списывает сам, ключ permit-fee68) остаются.
 try{ok=fn();}finally{if(!ok||s.cash>c1-fee/2){s.cash-=fee;p.privateCash=(p.privateCash||0)+fee*fxRate86(s.country,p.country);const i=f.ledger.findIndex(e=>e.key===key);if(i>=0)f.ledger.splice(i,1);}}
 return ok;
}

// ---------- подача и решение ----------
function apply322(helperId=null){
 const cs=case322();if(!cs)return toast('Подать сейчас не по чему.');
 const helper=helperId?s.people.find(p=>p.id===helperId):null;
 const q=quote322(cs,helper);if(!q)return toast('Визы выпускника здесь нет.');
 if(q.why)return toast(q.why);
 const x=path16(),key='grad322:'+cs.a.id;
 const paid=helper?transaction17({key,purpose:'Виза выпускника',participants:['player',helper.id],parts:[{payer:helper.id,amount:q.fee}]}):spend231(q.fee,'Виза выпускника');
 if(!paid)return toast('Не получилось оплатить оформление.');
 const n=(x.permitApplications||[]).filter(a=>a&&a.kind===gradBasis322&&a.source===cs.a.id).length;
 const app={id:id16('permit'),kind:gradBasis322,source:cs.a.id,country:cs.cc,probability:q.chance,roll:typeof h2752==='function'?h2752('322|'+cs.a.id+'|'+n):.5,
  status:'submitted',started68:s.clock.ticks,due:s.clock.ticks+q.g.wait,
  g:{months:q.months,hours:q.g.hours,field:q.g.field,bridge:q.g.bridge,lv:cs.prog.level,name:q.g.name,fee:q.fee,by:helper?helper.id:null}};
 x.permitApplications.push(app);
 log(grad322T.recApply,T322('recApplyT',{V:cap322(q.g.name),D:inT322(q.decide),B:q.g.bridge?cap322(grad322T.bridgeYes)+'.':cap322(grad322T.bridgeNo)+'.'})+(helper?' Оформление оплатил'+(helper.gender==='f'?'а':'')+' '+given322(helper)+'.':''),'Документы',true);
 save();
 return true;
}
function cap322(t){t=String(t||'');return t.charAt(0).toUpperCase()+t.slice(1);}
function mine322(){const st=s.grad322??={v:322,m:null,told:{}};st.told??={};return st;}
// Начало месяца прежней monthPath16: виза выпускника кончилась — своя запись вместо «Разрешение истекло».
function expire322(){
 const x=s.path16;
 for(const p of x.permits||[]){
  if(p.notified||!Number.isFinite(p.expires)||p.expires>s.clock.ticks)continue;
  // Учебный статус кончился, а заявка на визу выпускника ждёт решения: право держит она — без «Разрешение истекло».
  if(studyPermit31(p)){if((x.permitApplications||[]).some(q=>q&&q.kind===gradBasis322&&q.status==='submitted'&&q.country===p.country&&srcLive322(q.source)))p.notified=true;continue;}
  if(p.basis!==gradBasis322)continue;
  p.notified=true;
  log(grad322T.recEnd,T322(s.country===p.country?'recEndT':'recEndAwayT',{C:countries[p.country]?.name||p.country}),'Документы',true);
 }
}
// После прежней monthPath16 (диплом уже выдан): решение по заявкам, предложения помощи.
function decide322(){
 const x=s.path16;
 for(const q of x.permitApplications||[]){
  if(!q||q.kind!==gradBasis322||q.status!=='submitted'||!q.g)continue;
  const a=(x.applications||[]).find(a=>a&&a.id===q.source);
  if(s.country!==q.country||!srcLive322(q.source)){
   q.status='cancelled';q.closed322=s.clock.ticks;
   log(grad322T.recGone,s.country!==q.country?grad322T.recGoneT:grad322T.recStopT,'Документы',true);
   continue;
  }
  if(a.status!=='completed'||s.clock.ticks<q.due)continue;
  q.closed322=s.clock.ticks;
  if(q.roll<q.probability){
   q.status='approved';
   const exp=s.clock.ticks+1+q.g.months;
   for(const p of x.permits||[])if(studyPermit31(p)&&p.country===q.country&&p.source===q.source)p.notified=true;/* «Разрешение истекло» у учебного статуса — уже не о праве работать */
   x.permits.push({country:q.country,basis:gradBasis322,source:q.id,work:q.g.hours>0,study:false,workHours:q.g.hours,field322:q.g.field||null,expires:exp,grad322:{lv:q.g.lv,name:q.g.name}});
   log(grad322T.recOk,T322('recOkT',{V:cap322(q.g.name),W:workWord322(q.g),U:untilT322(exp-1)}),'Документы',true);
   capHours322(q);
  }else{
   q.status='rejected';
   const sp=(x.permits||[]).filter(p=>studyPermit31(p)&&validPermit31(p,q.country)).sort((a,b)=>b.expires-a.expires)[0];
   log(grad322T.recNo,T322('recNoT',{V:cap322(q.g.name),U:sp?untilT322(sp.expires-1):'уже кончился'}),'Документы',true);
  }
 }
 offerHelp322();
}
// Виза разрешает меньше часов, чем у вас на работе (Япония, Корея): неделя — до потолка визы, доход — по часам.
// Та же поправка в прогнозе — обёртка own27514 (capAt322).
function capOf322(cc){
 const j=s.job;if(!j||j.workplace&&j.workplace.country&&j.workplace.country!==cc||s.country!==cc)return null;
 const x=s.path16,t=s.clock.ticks;
 for(const q of x.permitApplications||[]){
  if(!q||q.kind!==gradBasis322||q.country!==cc||q.status!=='submitted'||!q.g||!(q.g.hours>0)||!srcLive322(q.source))continue;
  const D=Math.max(q.due,done322(q.source));
  if(t>D&&q.roll<q.probability&&t<D+1+q.g.months)return q.g.hours;
 }
 return null;
}
function capHours322(q){
 const j=s.job,h=q.g.hours;if(!j||!(h>0)||s.country!==q.country)return;
 const full=typeof jobFull276==='function'?jobFull276():40,cur=s.workHours||full;
 if(cur<=h)return;
 j.salary*=h/cur;s.workHours=j.hours28=h;j.fraction28=h/full;s.hoursJob=j.title;
 log(grad322T.recHours,T322('recHoursT',{V:cap322(q.g.name),H:h,W:cur,M:money(j.salary)}),'Работа',true);
}
// Близкий сам предлагает помочь — один раз на случай (виза кончается или нечем оплатить подачу).
function offerHelp322(){
 const st=mine322(),it=item322();if(!it)return;
 if(it.ref.id==='apply'){
  const cs=case322(),q=quote322(cs);
  if(!q||expenseAvailable231()+1e-6>=q.fee)return;
  const key='apply:'+cs.a.id;if(st.told[key])return;
  const h=helpers322(cs.cc,q.fee)[0];if(!h)return;
  st.told[key]=s.clock.ticks;
  log(T322('helpRec',{N:given322(h)}),T322('helpGrad',{N:given322(h)}),'Документы',true);
  return;
 }
 if(it.ref.id!=='end')return;
 const cc=s.country,fee=c().cost*.004;
 const anchors=typeof familyAnchors310==='function'?familyAnchors310(cc):[];
 if(typeof permitCovered128==='function'&&permitCovered128('family',cc))return;
 const h=anchors.find(p=>(p.inner?.trust||0)>=graduate322Cfg.help.trust);
 if(!h)return;
 const key='end:'+it.q.until;if(st.told[key])return;
 st.told[key]=s.clock.ticks;
 const P=typeof currentPartner==='function'?currentPartner():null,pays=parentAvailable17(h)+1e-6>=fee;
 log(T322('helpRec',{N:given322(h)}),T322(h===P?(pays?'helpSpouse':'helpSpouseDocs'):(pays?'helpParent':'helpParentDocs'),{N:given322(h),F:money(fee)}),'Документы',true);
}

// ---------- право работать ----------
// Виртуальное право на тике (заявка ждёт решения, решение в прогнозе, «держится до решения»).
function gradAt322(cc,v){
 const x=s.path16;if(!x)return null;
 const t=s.clock.ticks;let best=null;
 const put=(h,reside,exp,src)=>{if(!best||h>best.hours||reside&&!best.reside)best={hours:h,reside,permit:{country:cc,basis:gradBasis322,virtual322:true,source:src,work:h>0,workHours:h,expires:exp}};};
 for(const q of x.permitApplications||[]){
  if(!q||q.country!==cc||q.status!=='submitted')continue;
  if(q.kind===gradBasis322&&q.g){
   if(!srcLive322(q.source))continue;
   const done=done322(q.source),D=Math.max(q.due,done);
   if(t<=D){put(q.g.bridge&&t>done?hoursOf322(q.g,v):0,true,D+1,q.id);continue;}
   // Решение уже было бы (прогноз): тот же бросок.
   if(q.roll<q.probability&&t<D+1+q.g.months)put(hoursOf322(q.g,v),true,D+1+q.g.months,q.id);
   continue;
  }
  // Рабочее или семейное основание подано при действующей визе выпускника — её условия держатся до решения.
  if(['work','family'].includes(q.kind)&&Number.isFinite(q.started68)){
   const r=rule322(cc);if(!r||!r.bridge)continue;
   for(const p of x.permits||[]){
    if(p.basis!==gradBasis322||p.country!==cc||!(p.expires>q.started68)||p.expires>t)continue;
    put(hoursOf322({hours:p.workHours||0,field:p.field322},v),true,t+1,q.id);
   }
  }
 }
 return best;
}
if(on322)rights31=function(country,v=null,...rest){
 if(!ok322())return B322.rights31.call(this,country,v,...rest);
 const x=s.path16;let flip=null,st0=null;const hid=[];
 try{
  // Прогноз: месяцы после конца учёбы — учёба закончена (как будет после диплома).
  if(fc322&&fc322.app&&s.clock.ticks>fc322.end){const a=(x.applications||[]).find(a=>a&&a.id===fc322.app);if(a&&a.status!=='completed'){flip=a;st0=a.status;a.status='completed';}}
  // Виза «по специальности»: работа другого направления — не по ней.
  if(v)for(const p of x.permits||[])if(p&&p.basis===gradBasis322&&p.field322&&p.work){const f=fieldOfV322(v);if(f&&f!==p.field322){p.work=false;hid.push(p);}}
  let r=B322.rights31.call(this,country,v,...rest);
  if(!r||r.citizen)return r;
  const g=gradAt322(country,v);
  if(g){
   r={...r,reason:(r.reason||[]).filter(w=>w!=='Нет действующего основания проживания')};
   r.reside=true;
   if(g.hours>r.hours){r.hours=g.hours;r.permit=g.permit;}
  }
  return r;
 }finally{
  for(const p of hid)p.work=true;
  if(flip)flip.status=st0;
 }
};
if(on322&&B322.permitSource16)permitSource16=function(kind,id,country,...rest){
 if(kind===gradBasis322){
  if(!ok322()||s.country!==country||citizenRight31(country))return false;
  const a=(s.path16.applications||[]).find(a=>a&&a.id===id);
  return !!a&&srcLive322(id)&&prog16(a.program)?.country===country;
 }
 return B322.permitSource16.call(this,kind,id,country,...rest);
};
if(on322&&B322.at27514)at27514=function(k,fn,...rest){
 if(fc322||!ok322())return B322.at27514.call(this,k,fn,...rest);
 let st={none:1};
 try{const t=s.path16.study;if(t&&t.status!=='paused'&&typeof studyEnd27514==='function'){const e=studyEnd27514();if(e!=null)st={end:e,app:t.application};}}catch(e){}
 fc322=st;
 try{return B322.at27514.call(this,k,fn,...rest);}finally{fc322=null;}
};
if(on322)monthPath16=function(...args){
 const run=ok322()&&s.grad322?.m!==s.clock.ticks;
 if(run)try{expire322();}catch(e){console.error(e);}
 const r=B322.monthPath16.apply(this,args);
 if(run)try{mine322().m=s.clock.ticks;decide322();}catch(e){console.error(e);}
 return r;
};
if(on322&&B322.workCause2756)workCause2756=function(...a){
 const r=B322.workCause2756.apply(this,a);
 try{if(r&&r.permit&&r.permit.basis===gradBasis322)return {...r,text:'закончилась виза выпускника'};}catch(e){}
 return r;
};

if(on322&&typeof own27514==='function'){
 const own0=own27514;
 own27514=function(...a){
  const h=ok322()?capOf322(s.country):null;
  if(!h)return own0.apply(this,a);
  const j=s.job,full=typeof jobFull276==='function'?jobFull276():40,cur=s.workHours||full;
  if(cur<=h)return own0.apply(this,a);
  const sal=j.salary,wh=s.workHours,h28=j.hours28;
  try{j.salary=sal*h/cur;s.workHours=j.hours28=h;return own0.apply(this,a);}finally{j.salary=sal;s.workHours=wh;j.hours28=h28;}
 };
}
if(on322&&typeof permission16==='function'){
 const perm0=permission16;
 permission16=function(country,kind,...a){
  if(kind!=='work'||!ok322()||!s.job)return perm0.call(this,country,kind,...a);
  const h=capOf322(country),cur=s.workHours||(typeof jobFull276==='function'?jobFull276():40);
  if(!h||cur<=h)return perm0.call(this,country,kind,...a);
  const wh=s.workHours;
  try{s.workHours=h;return perm0.call(this,country,kind,...a);}finally{s.workHours=wh;}
 };
}
// monthlyBudget — следующий месяц: fixes2756 убирает дорогу, если права нет сейчас; право кончается или возвращается
// на границе месяца (конец визы, решение) — дорога как в следующем месяце.
if(on322&&typeof monthlyBudget==='function'&&typeof workRightLost2756==='function'){
 const mb0=monthlyBudget;
 monthlyBudget=function(...a){
  const b=mb0.apply(this,a);
  try{
   if(b&&ok322()&&s.job?.professionId&&s.job.workplace&&!citizenRight31(s.country)){
    const now=workRightLost2756(),next=at27514(1,()=>workRightLost2756());
    if(now!==next){
     const t=transport16({...s.job,country:s.job.workplace.country,city:s.job.workplace.city,area:s.job.workplace.area});
     if(Number.isFinite(t)&&t>0){const d=next?-t:t;b.cost+=d;b.free-=d;}
    }
   }
  }catch(e){console.error(e);}
  return b;
 };
}

// ---------- «Ожидают ответа» (только чтение) ----------
function otherBasis322(cc,until){
 // Другое основание держит дольше (рабочее, семейное, ПМЖ) — пункт не нужен.
 return (s.path16.permits||[]).some(p=>p&&validPermit31(p,cc)&&!studyPermit31(p)&&p.basis!==gradBasis322&&(p.expires===null||p.permanent||p.expires>until));
}
function item322(){
 if(!ok322()||s.age<18)return null;
 const cc=s.country;if(citizenRight31(cc))return null;
 const g=gradPermit322(cc),E=graduate322Cfg.end;
 if(g){
  if(g.expires-s.clock.ticks>E||pendingAny322(cc)||otherBasis322(cc,g.expires))return null;
  return {ref:{kind:'grad322',id:'end'},q:{expires:g.expires,until:g.expires},title:grad322T.itemEnd,note:untilT322(g.expires-1)+' · дальше нужно другое основание',expires:g.expires};
 }
 const cs=case322();if(!cs)return null;
 const q=quote322(cs);
 if(q&&!cs.app){
  if(cs.phase==='study'&&cs.end-s.clock.ticks>graduate322Cfg.pre)return null;
  return {ref:{kind:'grad322',id:'apply'},q:{expires:cs.permit.expires,until:cs.permit.expires},title:grad322T.itemApply,
   note:(cs.phase==='study'?'учёба '+untilT322(cs.end)+' · ':'подать — '+untilT322(cs.permit.expires-1)+' · ')+cap322(span322(q.months))+' · '+money(q.fee),expires:cs.permit.expires};
 }
 if(cs.app&&cs.app.status==='submitted')return null;
 // Визы нет (или отказ): заранее — до диплома, если есть работа; после диплома — до конца учебного статуса.
 if(cs.phase==='study'){
  if(!s.job||cs.end-s.clock.ticks>E)return null;
  return {ref:{kind:'grad322',id:'none'},q:{expires:cs.end+1,until:cs.end+1},title:grad322T.titleNone,note:'учёба '+untilT322(cs.end)+' · потом работать по учебному статусу нельзя',expires:cs.end+1};
 }
 const exp=cs.permit.expires;
 if(exp-s.clock.ticks>E||pendingAny322(cc)||otherBasis322(cc,exp))return null;
 return {ref:{kind:'grad322',id:'end'},q:{expires:exp,until:exp},title:grad322T.itemStudyEnd,note:untilT322(exp-1)+' · дальше нужно другое основание',expires:exp};
}
if(on322&&B322.decisionItems24)decisionItems24=function(...a){
 const list=B322.decisionItems24.apply(this,a);
 try{
  const i=item322();
  if(!i)return list;
  // Тот же срок разрешения 310 говорит своим пунктом — второй раз не нужно.
  const rest=list.filter(q=>!(q.ref?.kind==='emigr310'&&q.ref.id==='permit'));
  if(!(typeof snoozed270==='function'&&snoozed270(i.ref,i.q)))rest.push(i);
  return rest;
 }catch(e){console.error(e);}
 return list;
};
if(on322&&B322.decisionRecord24)decisionRecord24=function(ref,...rest){
 if(ref?.kind==='grad322'){const i=item322();return i&&i.ref.id===ref.id?{...i.q}:null;}
 return B322.decisionRecord24.call(this,ref,...rest);
};
if(on322&&B322.decisionActive24)decisionActive24=function(ref,...rest){
 if(ref?.kind==='grad322'){const i=item322();return !!i&&i.ref.id===ref.id;}
 return B322.decisionActive24.call(this,ref,...rest);
};
if(on322&&B322.openDecision24)openDecision24=function(kind,id,...rest){
 if(kind==='grad322')return gradMenu322();
 return B322.openDecision24.call(this,kind,id,...rest);
};
if(on322&&B322.topic270)topic270=function(ref,q,...rest){
 if(ref?.kind==='grad322')return 'grad322:'+ref.id;
 return B322.topic270.call(this,ref,q,...rest);
};
if(on322&&B322.actionCatalog24)actionCatalog24=function(...a){
 const list=B322.actionCatalog24.apply(this,a);
 try{list.push({id:'grad322',group:'Работа',label:'Виза выпускника',keywords:'виза выпускника после учёбы диплом за границей работа разрешение студент учебная виза opt pgwp graduate',
  reason:ok322()&&(case322()||gradPermit322())?'':'Нет учёбы или визы выпускника за границей',fn:gradMenu322});}catch(e){console.error(e);}
 return list;
};

// ---------- окно ----------
function leaveRow322(cc){
 const R=typeof countryRights31==='object'&&countryRights31[cc]?countryRights31[cc].reentry:12;
 return T322(s.gender==='f'?'leave':'leaveM',{R});
}
// Что дальше, когда виза (или учебный статус) кончается: те же кнопки, что в окне «Нет права работать» и 310.
function afterOpts322(cc,again){
 const out=[],fee=c().cost*.004;
 const src=typeof currentWorkSource45==='function'?currentWorkSource45(cc):null;
 const offer=src||(s.path16.jobApplications||[]).find(a=>a&&a.status==='accepted'&&a.vacancy&&a.vacancy.country===cc);
 const helpers=helpers322(cc,fee);
 const add=(kind,id,label,hint)=>{
  const why=typeof permitWhy2756==='function'?permitWhy2756(kind,id):'';
  const mineWhy=/^Не хватает/.test(why)?why:'';
  const block=why&&!mineWhy?why:'';
  out.push({label,hint:money(fee)+' · '+hint,disabled:!!why,why,fn:()=>{if(!applyPermit16(kind,id,cc))toast(why||'Подать не получилось.');save();again();}});
  // С помощью близкого — когда мешают только деньги (или чтобы не тратить свои).
  // Родителя-якоря relocation68 и так списывает сам — «помогает» не показываем.
  const parentPays=kind==='family'&&typeof parents17==='function'&&parents17().some(p=>p.id===id)&&parentAvailable17(s.people.find(p=>p.id===id))+1e-6>=fee;
  const h=parentPays?null:helpers.find(p=>p.id!==id||kind==='family');
  if(h&&!block)out.push({label:label+' · помогает '+given322(h),hint:'оформление оплатит '+given322(h),fn:()=>{if(!viaHelper322(h,fee,'grad322h:'+kind+':'+id+':'+s.clock.ticks,()=>applyPermit16(kind,id,cc)))toast('Подать не получилось.');save();again();}});
 };
 if(offer)add('work',offer.id,src?'Разрешение по этой работе':'Разрешение по офферу','3 мес.; решает, есть ли работа на момент решения');
 const anchors=typeof familyAnchors310==='function'?familyAnchors310(cc):[];
 if(anchors[0]&&!(typeof permitCovered128==='function'&&permitCovered128('family',cc)))add('family',anchors[0].id,'Семейное основание · '+anchors[0].name,'3 мес.');
 out.push({label:'Документы и переезд',fn:()=>openPath16('mobility')});
 if(typeof crisisMenu29==='function')out.push({label:'Кризис и возвращение',hint:'уехать до срока — без запрета на въезд',fn:crisisMenu29});
 return out;
}
function gradMenu322(){
 if(!ok322())return;
 const cc=s.country,W=in322(cc),again=()=>gradMenu322();
 const g=gradPermit322(cc),cs=g?null:case322();
 const rows=[],need=[],more=[],opts=[],main=[];let text='',status=null,title=grad322T.title;
 const r=rule322(cc);
 if(g){
  const terms={hours:g.workHours||0,field:g.field322};
  text=T322('leadEnd',{IN:W,U:untilT322(g.expires-1)});
  rows.push({label:'Виза выпускника',value:untilT322(g.expires-1),note:(g.grad322?.name?g.grad322.name+' · ':'')+workWord322(terms)});
  rows.push({label:'Потом',value:'рабочее разрешение, семья или выезд',note:'без другого основания работа приостановится'});
  rows.push({label:'Если уехать',value:'до срока — без запрета на въезд',note:leaveRow322(cc)});
  opts.push(...afterOpts322(cc,again));
  status={text:'Виза выпускника '+untilT322(g.expires-1),tone:g.expires-s.clock.ticks<=graduate322Cfg.end?'bad':'ok'};
 }else if(!cs){
  return toast('Сейчас нет учёбы за границей, по которой можно подать на визу выпускника.');
 }else if(cs.app&&cs.app.status==='submitted'){
  const q=cs.app,D=Math.max(q.due,done322(q.source));
  text=T322('recApplyT',{V:cap322(q.g.name),D:Number.isFinite(D)?inT322(D):'после диплома',B:q.g.bridge?cap322(grad322T.bridgeYes)+'.':cap322(grad322T.bridgeNo)+'.'});
  rows.push({label:'Решение',value:Number.isFinite(D)?inT322(D):'после диплома',note:'шанс '+Math.round(q.probability*100)+'%'});
  rows.push({label:'Даст',value:cap322(workWord322(q.g)),note:span322(q.g.months)});
  rows.push({label:'До решения',value:q.g.bridge?(grad322T.bridgeRowYes||grad322T.bridgeYes):(grad322T.bridgeRowNo||grad322T.bridgeNo)}); /* 275.89: подпись короче, значение без её повтора */
  status={text:'Документы рассматриваются',tone:'wait'};
  opts.push({label:'Документы и переезд',fn:()=>openPath16('mobility')});
 }else{
  const q=quote322(cs);
  if(q&&!cs.app){
   const when=cs.phase==='study'?grad322T.whenBefore:T322('whenAfter',{U:untilT322(cs.permit.expires-1)});
   text=T322('lead',{IN:W,W:workWord322(q.g),M:span322(q.months),WHEN:when});
   rows.push({label:'Даст',value:cap322(workWord322(q.g)),note:q.g.field?'направление «'+(fields16[q.g.field]?.name||q.g.field)+'»':''});
   rows.push({label:'Срок',value:span322(q.months),note:(levels16[cs.prog.level]||cs.prog.level)+' · '+q.g.name});
   rows.push({label:'Решение',value:inT322(q.decide),note:'не раньше диплома · шанс '+Math.round(q.chance*100)+'%'});
   rows.push({label:'До решения',value:q.g.bridge?(grad322T.bridgeRowYes||grad322T.bridgeYes):(grad322T.bridgeRowNo||grad322T.bridgeNo)}); /* 275.89: подпись короче, значение без её повтора */
   rows.push({label:'Цена',value:money(q.fee)});
   rows.push({label:'Потом',value:'рабочее разрешение по офферу, семья или выезд'});
   const L='Подать на визу выпускника';
   opts.push({label:L,hint:money(q.fee)+' · шанс '+Math.round(q.chance*100)+'% · решение '+inT322(q.decide),disabled:!!q.why,why:q.why,fn:()=>{if(apply322())again();}});
   if(!q.why)main.push(L);
   const helpWhy=q.why&&!/^Не хватает/.test(q.why)?q.why:'';
   if(!helpWhy)for(const h of helpers322(cc,q.fee).slice(0,2)){
    const qh=quote322(cs,h),lh='Подать с помощью · '+h.name;
    opts.push({label:lh,hint:'оплатит '+given322(h)+(qh.chance>q.chance?' · шанс '+Math.round(qh.chance*100)+'%':''),disabled:!!qh.why,why:qh.why,fn:()=>{if(apply322(h.id))again();}});
    if(q.why&&!qh.why&&main.length<2)main.push(lh);
   }
   if(q.why&&/^Не хватает/.test(q.why))need.push({text:'Не хватает денег на оформление',when:q.why,fix:typeof familyFinance17==='function'?{label:'Деньги семьи',hint:'попросить помочь с оформлением',fn:familyFinance17}:undefined});
   status={text:q.why?q.why:'Можно подать',tone:q.why?'wait':'ok'};
   more.push({title:'Как это устроено',text:(r.src?cap322(r.src)+'. ':'')+leaveRow322(cc)});
  }else{
   // Визы нет, не по этой ступени или отказали.
   title=grad322T.titleNone;
   const none=graduate322None[cc];
   const X=!r?(none?none[1]:'отдельного права нет'):cs.ageOut?T322('ageOut',{A:r.maxAge}):cs.app&&cs.app.status==='rejected'?'по этому диплому в визе отказали':'после этой ступени визы выпускника нет';
   text=T322('leadNone',{IN:W,X,U:untilT322(cs.permit.expires-1)});
   rows.push({label:'Учебный статус',value:untilT322(cs.permit.expires-1),note:cs.phase==='study'?'после диплома работать по нему нельзя':'работать по нему нельзя'});
   rows.push({label:'Если уехать',value:'до срока — без запрета на въезд',note:leaveRow322(cc)});
   opts.push(...afterOpts322(cc,again));
   status={text:'Визы выпускника нет',tone:'bad'};
  }
 }
 opts.push({label:'Закрыть',fn:()=>{}});
 if(typeof nextCard273!=='undefined')nextCard273={kind:'grad322',area:'Документы',title,h2:'hide' /* 275.89: заголовок не повторяется дважды */,build:()=>{
  const card={rows,need,more,main:main.length?main:opts.filter(o=>!o.disabled&&/^(Разрешение|Семейное основание)/.test(o.label)).slice(0,2).map(o=>o.label),text:false};
  card.sub=[r?.name,countries[cc]?.name].filter(Boolean).join(' · '); /* 275.89: название визы страны и страна */
  if(status)card.status=status;
  if(more.length)card.moreHint='как это устроено';
  return card;
 }};
 try{show(title,text,opts);}
 finally{if(typeof nextCard273!=='undefined')nextCard273=null;}
}

// ---------- 310: шаг «Виза выпускника» и «продлить не по чему» ----------
if(on322&&B322.emigrSteps310)emigrSteps310=function(...a){
 const out=B322.emigrSteps310.apply(this,a);
 try{
  const cs=case322(),q=cs&&!cs.app&&quote322(cs);
  if(q&&!(cs.phase==='study'&&cs.end-s.clock.ticks>graduate322Cfg.pre))
   out.unshift({key:'grad322',label:'Виза выпускника',hint:span322(q.months)+' · '+money(q.fee),disabled:!!q.why&&!/^Не хватает/.test(q.why),why:q.why,fn:gradMenu322});
 }catch(e){console.error(e);}
 return out;
};
if(on322&&B322.noBasis310)noBasis310=function(o,...a){
 try{const cs=case322();if(cs&&(cs.app?.status==='submitted'||!cs.app&&quote322(cs)))return false;}catch(e){}
 return B322.noBasis310.call(this,o,...a);
};

// «Нет права работать» (275.6) после диплома: виза выпускника — первой строкой.
if(on322&&B322.workRightOptions2756)workRightOptions2756=function(again,...a){
 const out=B322.workRightOptions2756.call(this,again,...a);
 try{
  const cs=case322(),q=cs&&!cs.app&&quote322(cs);
  if(q)out.unshift({label:'Виза выпускника',hint:span322(q.months)+' · '+money(q.fee)+' · '+workWord322(q.g),fn:gradMenu322});
 }catch(e){console.error(e);}
 return out;
};

// ---------- партнёр в другой стране ----------
if(on322&&B322.kidsWhy27547)kidsWhy27547=function(P,...a){
 try{if(P&&ok322()&&P.country&&countries[P.country]&&P.country!==s.country)return grad322T.kidsApart;}catch(e){}
 return B322.kidsWhy27547.call(this,P,...a);
};

// ---------- прогноз: пометка ----------
if(on322&&B322.forecast27514)forecast27514=function(...a){
 const rows=B322.forecast27514.apply(this,a);
 try{
  if(!ok322()||!s.job||citizenRight31(s.country)||!Array.isArray(rows))return rows;
  let prev=permission16(s.country,'work');
  rows.forEach(row=>{
   const k=row&&row.k;if(!k)return;const now=at27514(k,()=>permission16(s.country,'work'));
   if(prev&&!now&&row){row.notes=row.notes||[];row.notes.push('конец права работать');}
   prev=now;
  });
 }catch(e){console.error(e);}
 return rows;
};

// ---------- записи ----------
const titles322=new Set([grad322T.recOk,grad322T.recNo,grad322T.recEnd,grad322T.recHours]);
if(on322&&B322.mustFree277)mustFree277=function(title,...args){return titles322.has(String(title))||B322.mustFree277.call(this,title,...args);};
