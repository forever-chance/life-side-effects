'use strict';
// 535 «Без адреса — снять жильё» (перемер 26.12, report-2612). Числа и слова — plans535-data.js.
//
// Почему герой годами жил без адреса: после выселения за долг (housing42), конца временного жилья 42 или выезда по
// уведомлению 275.76 «пока без жилья» s.housing.mode — 'unstable42', и вернуть адрес мог только игрок кнопкой «Снять».
// Свой план 385.1 «своё жильё» берёт только того, кто живёт у родителей (homeCand385, gone385 — mode 'parents'), так что
// герой на «Самостоятельности», даже при деньгах на годы, жильё сам не снимал никогда.
//
// Здесь — свой план того же устройства, что 385.1, и на тех же помощниках 385 (free385, quiet385, calm385, cashStart385,
// homeMove385, effAt385, asHome385, doHome385):
//  • на «Самостоятельности» 325 «немного» и «заметно», с 18 лет, без адреса не меньше wait месяцев, дома и в силах
//    (не на службе 333/417, не под стражей 513, не на контракте 495, не в поездке, не болен), без уведомления 275.76,
//    без плана переезда 484, переезда к партнёру 377 и своего плана 385/535 — герой присматривает жильё по карману:
//    самое дешёвое объявление города (по семье household27525: одному — и комната, с детьми — квартира или дом с
//    комнатой на каждого), аренда — не выше share «по карману» rentCap27525, а без такого дохода — денег на save
//    месяцев аренды; на переезд и залог (houseMoveQuote41 — то, что спишет rentHouse41) хватает с запасом keep месяцев;
//  • решение — запись «Вы решили сами · Снять жильё» (источник plans385 — как у 385: ответ), объявление хранится в
//    плане; пункт «Ожидают ответа» «Свой план · Снять жильё» (блок «Свои планы» 519) — отменить можно;
//  • через lead месяцев — прежний rentHouse41 по этому объявлению под quiet385 (doHome385: объявление кладётся на время
//    шага отдельным рынком); не вышло — «Не вышло · Снять жильё» и пауза again;
//  • прогноз = факт: в месяц шага — его цена строкой «Свой план · снять жильё» (если шаг пройдёт по деньгам к началу
//    месяца, те же проверки), решение месяца шага запоминается в строке прогноза (Z535.fcH), месяцы после — при новом
//    жилье (asHome385). Прогноз, построенный до решения, плана не знает (как любое новое решение).
// Отрисовка, окно плана и прогноз не пишут; s.plans535 заводят только месяц и кнопка «Отменить план».
// Случайные числа игры не тратятся (market41 — под calm385). Под navigator.webdriver без window.__plans535On — выключено.
const B535={};
for(const k of ['autonomousMonth','transformLife274','lines27514','forecast27514','decisionItems24','decisionRecord24',
 'decisionActive24','openDecision24','dismissKind59','topic270'])B535[k]=typeof window[k]==='function'?window[k]:null;
const C535=plans535Cfg,T535=plans535T;
const Z535={fcH:null};

// ---------- помощники ----------
function on535(){
 if(!s||s.dead||!s.clock)return false;
 try{if(navigator.webdriver&&!window.__plans535On)return false;}catch(e){}
 return true;
}
function t535(){return s?.clock?.ticks??0;}
function fin535(v,d=0){v=Number(v);return Number.isFinite(v)?v:d;}
function lvl535(){try{return typeof lvl325==='function'?lvl325():'off';}catch(e){return 'off';}}
function lvOk535(){return C535.levels.includes(lvl535());}
function M535(){try{return Math.max(1,c().cost/12);}catch(e){return 1;}}
function cash535(){return typeof cashStart385==='function'?cashStart385():fin535(s.cash);}
function fill535(t,o={}){return String(t??'').replace(/\{([A-Z])\}/g,(m,k)=>o[k]??'');}
function rd535(){return s?.plans535||null;}
function st535(){
 const z=s.plans535??={v:535,t0:t535(),plan:null,no:null,since:null,n:0,ok:0,hist:[]};
 z.hist??=[];return z;
}
function hist535(z,o){z.hist.push(o);if(z.hist.length>20)z.hist=z.hist.slice(-20);}
function noHome535(){const h=s?.housing;return !!h&&h.active!==false&&h.mode==='unstable42';}
function log535(title,text){
 if(typeof log385==='function')return log385(title,text); // источник plans385 — тот же класс записи, что у своих планов
 log(title,text,'Решение');return true;
}
function move535(q){
 if(typeof homeMove385==='function')return homeMove385(q);
 try{const x=houseMoveQuote41(q);return fin535(x.moving)+fin535(x.deposit);}catch(e){return Infinity;}
}
function free535(t){return typeof free385==='function'?free385(t):'';}
// Служба 417 в ближайшие месяцы — снимать жильё не к чему (rentHouse41 на службе заперт).
function duty535(t,n){
 try{if(typeof onDuty417!=='function')return false;for(let k=0;k<=n;k++)if(onDuty417(t+k))return true;}catch(e){}
 return false;
}
// Что ещё держит: уведомление 275.76, переезд 484 или к партнёру 377; при решении — ещё любой свой план 385 и 412 (две
// траты своих планов сразу герой не задумывает: шаг 412 с деньгами, задуманный за 1–3 месяца до этого, пришёлся бы на
// месяц шага 535, и шаг 535 видел бы деньги к началу месяца без траты 412 — прогноз ≠ факт; в месяц шага они уже не помеха).
function busy535(decide){
 if(s.lease27576)return true;
 if(s.move484?.plan)return true;
 if(s.move377?.far)return true;
 if(decide&&(s.plans385?.plan||s.plans412?.plan))return true;
 return false;
}
// Служба или стража в окне до шага (с запасом на сдвиги) — как 420 у своих планов 385/412 (blockedWin420).
function blocked535(t){
 if(duty535(t,C535.lead+C535.shift))return true;
 try{if(typeof blockedWin420==='function'&&typeof on420==='function'&&on420()&&blockedWin420(C535.lead,C535.shift))return true;}catch(e){}
 return false;
}

// ---------- выбор объявления ----------
// Самое дешёвое объявление города, которое по карману: аренда — не выше share «по карману» (rentCap27525) или, без
// такого дохода, на неё хватает денег на save месяцев; на переезд и залог хватает с запасом keep месяцев расходов.
function pick535(){
 const cash=cash535(),M=M535();
 let cap=0;try{cap=typeof rentCap27525==='function'?rentCap27525():0;}catch(e){cap=0;}
 let hh={adults:1,kids:0,need:1};try{if(typeof household27525==='function')hh=household27525();}catch(e){}
 const kinds=hh.adults===1&&hh.need<=1?['room','flat']:['flat','house'],t=t535();
 const used=s.housingMarket41?.used||[];
 const all=[];
 for(const kind of kinds){
  const m=typeof market41==='function'?calm385('535mk|'+kind+'|'+t,()=>market41('rent',kind)):null;
  for(const q of m?.listings||[]){
   if(!q||used.includes(q.id)||String(q.area||'').includes('~')||q.country!==s.country)continue;
   if(kind!=='room'&&hh.need>1&&Number.isFinite(q.rooms)&&q.rooms<hh.need)continue;
   const mv=move535(q),left=cash-mv-C535.keep*M;
   if(!(left>=0))continue;
   if(!(q.rent<=cap*C535.share||q.rent*C535.save<=left))continue;
   all.push(q);
  }
 }
 all.sort((a,b)=>a.rent-b.rent||(a.id<b.id?-1:1));
 const q=all[0];
 return q?{q:JSON.parse(JSON.stringify(q)),city:q.city}:null;
}
function desc535(q){
 if(typeof homeDesc385==='function')return homeDesc385(q);
 return q?.city||'';
}
function dIn535(t){return typeof dIn385==='function'?dIn385(t):'';}

// ---------- готовность ----------
function gone535(pl){
 if(!pl||!lvOk535())return true;
 if(pl.cc&&pl.cc!==s.country)return true;
 if(!noHome535())return true; // адрес появился сам (кнопкой, временное жильё 42, к партнёру) — план не нужен
 if(pl.x?.city&&pl.x.city!==residenceCity())return true;
 return false;
}
function cost535(pl){return pl?.x?.q?move535(pl.x.q):0;}
// '' — шаг пройдёт, иначе причина (ключ T535.fail). cash — деньги к началу месяца.
function ready535(pl,cash,t=t535()){
 if(gone535(pl))return 'gone';
 // На службе или со следующего месяца — шаг тихо уходит, как у 385/412 (dutyStep420): без «Не вышло» и паузы.
 if(duty535(t,1))return 'gone';
 const f=free535(t);if(f)return f;
 if(fin535(s.age)<C535.age||busy535())return 'gone';
 const q=pl.x?.q;if(!q||(s.housingMarket41?.used||[]).includes(q.id)||q.country!==s.country)return 'noHome';
 if(!(cash>=cost535(pl)+C535.keep*M535()))return 'money';
 return '';
}
function effAt535(pl,t){return typeof effAt385==='function'?effAt385(pl,t):pl.at;}

// ---------- месяц ----------
function exec535(z){
 const pl=z.plan,t=t535();
 if(!pl)return;
 if(pl.at<t){hist535(z,{t,ok:0,why:'stale'});z.plan=null;return;}
 if(pl.at!==t)return;
 let why=ready535(pl,cash535(),t),ok=false;
 if(why==='gone'){hist535(z,{t,ok:0,why});z.plan=null;return;}
 if((why==='ill'||why==='away')&&fin535(pl.sh)<C535.shift){pl.sh=fin535(pl.sh)+1;pl.at=t+1;return;}
 if(!why){why=typeof doHome385==='function'?doHome385(pl):'other';ok=!why;}
 z.plan=null;
 if(ok)z.ok=fin535(z.ok)+1;else z.no=t;
 hist535(z,{t,ok:ok?1:0,why:why||undefined});
 // Получилось — запись пишет сам rentHouse41 («Новый адрес»).
 if(!ok)log535(T535.failTitle,T535.fail[why]||T535.fail.other);
}
function plan535(z){
 const t=t535();
 if(z.plan||!lvOk535()||fin535(s.age)<C535.age)return false;
 if(!noHome535()){z.since=null;return false;}
 if(z.since==null)z.since=t;
 if(t-z.since<C535.wait)return false;
 if(z.no!=null&&t-z.no<C535.again)return false;
 if(busy535(true)||free535(t)||blocked535(t))return false;
 const hx=pick535();if(!hx)return false;
 const at=t+C535.lead;
 const pl={id:'pl535-'+t,k:'home',at,t0:t,sh:0,cc:s.country,city:hx.city,x:hx};
 z.plan=pl;z.n=fin535(z.n)+1;
 const cost=costAt535(pl);
 log535(T535.title,fill535(T535.text,{X:desc535(hx.q),M:money(fin535(hx.q.rent)),D:dIn535(at),S:money(fin535(cost))}));
 return true;
}
// Отсрочка «×» (519, notices270): ключ пункта и тема 'plan535' — плана нет (выполнен, отменён, ушёл), отсрочка снимается,
// чтобы не спрятать следующий план (sweep519 знает только 385/412/484).
function sweep535(z){
 const S=s?.notices59?.snoozed;if(!S)return;
 const live=z.plan&&!gone535(z.plan)?z.plan.id:null;
 for(const k of Object.keys(S)){
  if(k==='plan535'){if(!live)delete S[k];}
  else if(k.startsWith('plan535:')&&k!=='plan535:'+live)delete S[k];
 }
}
function month535(){
 if(!on535())return;
 const z=st535(),t=t535();
 if(z.mt===t)return;
 z.mt=t;
 try{exec535(z);}catch(e){console.error(e);}
 try{plan535(z);}catch(e){console.error(e);}
 try{sweep535(z);}catch(e){console.error(e);}
}
if(B535.autonomousMonth)autonomousMonth=function(...a){
 const out=B535.autonomousMonth.apply(this,a);
 try{month535();}catch(e){window.__err535=String(e&&e.stack||e);console.error(e);}
 return out;
};

// ---------- прогноз и «Финансы» ----------
function plan535now(){const pl=rd535()?.plan;return pl&&pl.x?.q&&on535()?pl:null;}
function due535(){
 const pl=plan535now(),t=t535();
 if(!pl||effAt535(pl,t)!==t)return 0;
 const c0=cost535(pl);if(!(c0>0))return 0;
 return ready535(pl,cash535(),t)?0:c0;
}
const B535at27514=typeof at27514==='function'?at27514:null;
// Партнёр, который живёт с вами без адреса (435: временное жильё кончилось — «оба без адреса; следующая аренда возьмёт
// обоих»), снимет жильё вместе с вами: rentHouse41 → rentTogether288 оставляет его «с вами» (cohabit, договорённость
// family54 в вашем городе). asHome385 писался для съезда от родителей и партнёра разлучает (как leaveHome) — без этой
// поправки месяцы прогноза после шага шли без его доли общих расходов.
function mate535(q){try{return typeof rentMate288Of==='function'?rentMate288Of(q)||null:null;}catch(e){return null;}}
function asHome535(pl,a0,mate,fn){
 return asHome385(pl,a0,()=>{
  if(!mate||mate.alive===false)return fn();
  const keep={};for(const k of ['cohabit','separateHome61','city18'])keep[k]=[Object.prototype.hasOwnProperty.call(mate,k),mate[k]];
  const z=s.family54,ag=z?.agreements,addAg=!!(ag&&!ag[mate.id]&&typeof householdDefault54==='function');
  let ag0=null;
  try{
   mate.cohabit=true;mate.separateHome61=false;mate.city18=pl.x.q.city;
   if(addAg)ag[mate.id]=householdDefault54(mate);
   else if(ag?.[mate.id]){ag0={country:ag[mate.id].country,city:ag[mate.id].city};ag[mate.id].country=s.country;ag[mate.id].city=pl.x.q.city;}
   return fn();
  }finally{
   for(const k of Object.keys(keep)){if(keep[k][0])mate[k]=keep[k][1];else delete mate[k];}
   if(addAg)delete ag[mate.id];else if(ag0){ag[mate.id].country=ag0.country;ag[mate.id].city=ag0.city;}
  }
 });
}
function costAt535(pl){
 const T=t535();
 try{if(pl.at>T&&B535at27514)return B535at27514(pl.at-T,()=>cost535(pl));}catch(e){}
 return cost535(pl);
}
function homeOk535(pl,T,a0){
 const m=Z535.fcH;
 if(m&&m.T===T&&m.a0===a0&&m.id===pl.id)return m.ok;
 try{return B535at27514&&a0>T?!B535at27514(a0-T,()=>ready535(pl,s.cash,a0)):!ready535(pl,s.cash,a0);}catch(e){return false;}
}
if(B535at27514){
 at27514=function(k,fn,cash,...rest){
  const pl=plan535now();
  if(!pl||!s?.clock||typeof fn!=='function'||typeof asHome385!=='function')return B535at27514.call(this,k,fn,cash,...rest);
  const T=s.clock.ticks,tk=T+k,a0=effAt535(pl,tk);
  if(tk===a0&&Number.isFinite(cash))return B535at27514.call(this,k,function(...a){
   try{Z535.fcH={T,a0,id:pl.id,ok:!ready535(pl,cash535(),a0)};}catch(e){}
   return fn.apply(this,a);
  },cash,...rest);
  if(tk>a0&&homeOk535(pl,T,a0)){
   const mate=mate535(pl.x.q); // партнёр, который живёт с вами, — по нынешнему состоянию (до подмены жилья)
   return B535at27514.call(this,k,function(...a){return asHome535(pl,a0,mate,()=>fn.apply(this,a));},cash,...rest);
  }
  return B535at27514.call(this,k,fn,cash,...rest);
 };
}
if(B535.lines27514)lines27514=function(...a){
 const L=B535.lines27514.apply(this,a);
 try{
  if(L&&!L.minor&&Array.isArray(L.out)&&fin535(s.age)>=18){
   const v=due535();
   if(v>=.5)L.out.push({id:'plans535',label:T535.line,v,note:T535.lineNote});
  }
 }catch(e){console.error(e);}
 return L;
};
if(B535.forecast27514)forecast27514=function(...a){
 const out=B535.forecast27514.apply(this,a);
 try{
  const pl=plan535now();
  if(pl&&Array.isArray(out)){
   const T=t535(),a0=effAt535(pl,T+out.length+1),note=homeOk535(pl,T,a0)?T535.note:T535.noteNo;
   for(const r of out)if(r&&r.tick===a0&&Array.isArray(r.notes)&&!r.notes.includes(note))r.notes.push(note);
  }
 }catch(e){console.error(e);}
 return out;
};
// «Что изменилось» 351: цена шага тратится в autonomousMonth (подпись «Свои планы»), в «Обычный месяц» её строка не идёт.
if(typeof plan351==='function'){
 const b=plan351;
 plan351=function(...a){
  const o=b.apply(this,a);
  try{if(o&&Array.isArray(o.out))o.out=o.out.filter(x=>String(x?.[0]||'')!==T535.line);}catch(e){}
  return o;
 };
}

// ---------- «Ожидают ответа»: свой план ----------
function item535(){
 const pl=rd535()?.plan;
 if(!pl||!on535()||pl.at<t535()||gone535(pl))return [];
 return [{ref:{kind:'plan535',id:pl.id},q:{status:'offered'},title:fill535(T535.item,{X:T535.what}),note:fill535(T535.itemNote,{D:dIn535(pl.at)}),expires:pl.at}];
}
function cancel535(id){
 const z=st535(),pl=z.plan;
 if(pl?.id!==id)return false;
 hist535(z,{t:t535(),ok:0,why:'cancel'});z.plan=null;z.no=t535();
 log(T535.cancelRec,T535.cancelText,'Решение');
 return true;
}
function planMenu535(id){
 const pl=rd535()?.plan;if(!pl||pl.id!==id){try{closeModal();}catch(e){}return;}
 const c0=costAt535(pl);
 const rows=[{label:T535.rowWhat,value:desc535(pl.x.q)},{label:T535.rowWhen,value:dIn535(pl.at)},
  {label:T535.rowRent,value:money(fin535(pl.x.q.rent))+'/мес.'}];
 if(c0>0)rows.push({label:T535.rowCost,value:money(c0)});
 rows.push({label:T535.rowWhy,value:T535.why});
 if(typeof nextCard273!=='undefined')nextCard273={kind:'plans535',area:T535.what,title:T535.menuTitle,h2:'hide',build:()=>({text:false,sub:T535.menuText,rows,main:[T535.keep,T535.cancel],foot:[]})};
 try{
  show(T535.menuTitle,T535.menuText,[
   {label:T535.keep,fn:()=>closeModal()},
   {label:T535.cancel,fn:()=>{cancel535(id);save();closeModal();render();}}
  ]);
 }finally{if(typeof nextCard273!=='undefined')nextCard273=null;}
}
window.planMenu535=planMenu535;
function snoozed535(i){
 try{if(typeof snoozed270==='function'&&snoozed270(i.ref,i.q))return true;}catch(e){}
 return (s?.notices59?.snoozed?.['plan535:'+i.ref.id]??-1)>t535();
}
if(B535.decisionItems24)decisionItems24=function(...a){
 const list=B535.decisionItems24.apply(this,a);
 try{
  const add=item535().filter(i=>!snoozed535(i));
  if(!Array.isArray(list)||!add.length)return list;
  return typeof merge27571==='function'?merge27571(list,add):[...list,...add];
 }catch(e){console.error(e);return list;}
};
if(B535.decisionRecord24)decisionRecord24=function(ref,...a){return ref?.kind==='plan535'?{status:'offered'}:B535.decisionRecord24.call(this,ref,...a);};
if(B535.decisionActive24)decisionActive24=function(ref,...a){return ref?.kind==='plan535'?item535().some(i=>i.ref.id===ref.id):B535.decisionActive24.call(this,ref,...a);};
if(B535.openDecision24)openDecision24=function(kind,id,...a){return kind==='plan535'?planMenu535(id):B535.openDecision24.call(this,kind,id,...a);};
if(B535.dismissKind59)dismissKind59=function(ref,...a){return ref?.kind==='plan535'?(decisionActive24(ref)?'snooze':null):B535.dismissKind59.call(this,ref,...a);};
if(B535.topic270)topic270=function(ref,q,...a){return ref?.kind==='plan535'?'plan535':B535.topic270.call(this,ref,q,...a);};
// Блок «Свои планы» 519: план 535 — там же, «Отменить план» из панели — тот же вариант, что в окне.
try{
 if(typeof KINDS519!=='undefined'&&KINDS519&&!KINDS519.plan535)
  KINDS519.plan535={rd:()=>rd535()?.plan||null,items:()=>item535(),T:()=>T535,menu:'planMenu535'};
}catch(e){}

// ---------- продолжение 274 ----------
if(B535.transformLife274)transformLife274=function(F,O,...rest){
 const out=B535.transformLife274.call(this,F,O,...rest);
 try{if(F&&typeof F==='object')delete F.plans535;}catch(e){}
 return out;
};
