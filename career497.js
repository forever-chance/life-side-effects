'use strict';
// 497 «Карьера после перерыва II» (career497-data.js — числа и тексты; career497-win.js — окна очереди до gate277b.js).
// Что отложила 337 (docs/plans/career-gap/plan-337.md, «Что следующей сборкой»), поверх её механики (eff337, s.career337):
//  1. Стипендия программы возвращения — у дела ret337 поле t.stip497 {t0, n, cc} (ставит обёртка task16); пока дело живо
//     и не на паузе, на тиках (t0, t0+n] — строка «Стипендия программы возвращения» во внутренних lines27514
//     (lifestyleBase282 — регулярный доход), зачисление — в начале lifestyleBase282.monthlyFinance, monthlyBudget —
//     at27514(1, stipPay497). Сумма — доля career497Stip страны × средняя месячная зарплата на тике расчёта: прогноз = факт.
//  2. «Начать на полставки?» — окно half497 в первый месяц работы после перерыва от half.minGap (дети, уход, болезнь):
//     «Попросить полставки» → прежняя просьба руководителю askMenu302; пока действует s.career497.half {jk, until, bonus},
//     odds302 полставки этой работы — с прибавкой (в tr jp kr — больше) и строкой «Почему N%».
//  3. Мостик: выход после перерыва не по прежней профессии — след 337 (z.last) мягче: pen × bridge.pen, cut × bridge.cut,
//     запись «Работа не по профилю — мостик», строка в карточке «Перерыв в работе».
//  4. Давление семьи — окно fam497 (через шлюз, ждёт семейных окон): партнёр, с которым живёте, или мама и папа; «work» —
//     «когда на работу?», «home» — «может, побыть дома?»; «объяснить / стоять на своём» — chanceOpt436 (число = исход).
//  5. Финал 309 — факт career497 (самый долгий перерыв, после которого вернулись: s.career497.rt); развилка 306 'gap497'
//     (вернулись — 'back', остались дома — 'home'; честного «что было бы» нет — forkView309 → null).
// Под navigator.webdriver без window.__career497On (и без __career337On) всё выключено. Отрисовка не пишет в s, случайные
// числа игры не тратятся (h2752, calm282), верхних let/var нет. Продолжение 274 снимает s.career497.
const B497={};
for(const k of ['autonomousMonth','startJob16','task16','monthlyBudget','facts309','forkView309','gapMenu337','odds302','transformLife274'])
 B497[k]=typeof window[k]==='function'?window[k]:null;
const C497=career497Cfg,T497=career497T;

function on497(){
 try{if(typeof on337!=='function'||!on337())return false;}catch(e){return false;}
 try{if(navigator.webdriver)return !!window.__career497On;}catch(e){return false;}
 return true;
}
function h497(k){return typeof h2752==='function'?h2752('497|'+k):.5;}
function fin497(x,d=0){return Number.isFinite(x)?x:d;}
function now497(){return s?.clock?.ticks??0;}
function fill497(t,o={},g){
 let x=String(t||'').replace(/\{([A-Z])\}/g,(_,k)=>o[k]!==undefined?o[k]:'');
 return x.replace(/\{([^{}|]*)\|([^{}|]*)\}/g,(_,a,b)=>g==='f'?b:a);
}
function money497(v){try{return money(v);}catch(e){return String(Math.round(fin497(v)));}}
function st497(){s.career497??={v:497,t0:null,mt:null,rt:[],famN:{},famNext:0,half:null,br:null};return s.career497;}
function own497(fn){
 const on=typeof ctx277!=='undefined'&&Array.isArray(ctx277);
 if(on)ctx277.push('career497');
 try{return fn();}finally{if(on){const i=ctx277.lastIndexOf('career497');if(i>=0)ctx277.splice(i,1);}}
}
function rec497(title,text){own497(()=>log(title,text,'Работа'));}
function rel497(p,d,cause){
 const go=()=>{try{if(typeof calm282==='function')calm282(()=>rel(p,d));else rel(p,d);}catch(e){console.error(e);}};
 if(cause&&typeof withCause27547==='function'&&p&&p.role==='Партнер')withCause27547(cause,go);else go();
}
function yrs497(m){try{return yrs337(m);}catch(e){return m+' мес.';}}

// ---------- 1. Стипендия программы возвращения ----------
function stipK497(cc){return fin497(career497Stip[cc]?.k,0);}
function stipAmt497(cc){const w=fin497(countries?.[cc]?.wage,0);return Math.round(stipK497(cc)*w/12);}
function stipTask497(){return (s?.clock?.tasks||[]).find(t=>t&&t.kind==='ret337'&&t.stip497&&!['completed','cancelled'].includes(t.state))||null;}
function stipPay497(){
 if(!on497())return 0;
 const t=stipTask497();if(!t||t.state==='paused')return 0;
 const z=t.stip497,T=now497();
 if(s.country!==z.cc||T<=z.t0||T>z.t0+z.n)return 0;
 try{if(typeof courtCustody94==='function'&&courtCustody94())return 0;}catch(e){}
 return stipAmt497(z.cc);
}
window.stipPay497=stipPay497;
if(B497.task16)task16=function(kind,label,months,extra,...rest){
 try{
  if(kind==='ret337'&&on497()&&stipK497(s.country)>0&&!(extra&&extra.stip497))
   extra={...(extra||{}),stip497:{t0:now497(),n:fin497(months,3),cc:s.country}};
 }catch(e){console.error(e);}
 return B497.task16.call(this,kind,label,months,extra,...rest);
};
function inLine497(L){
 try{
  if(!L||L.minor||!Array.isArray(L.inc))return L;
  const v=stipPay497();
  if(v>=.5)L.inc.push({id:'stip497',label:T497.stipLine,v,note:''});
 }catch(e){console.error(e);}
 return L;
}
const lsb497=typeof lifestyleBase282==='object'&&lifestyleBase282&&typeof lifestyleBase282.lines27514==='function'&&typeof lifestyleBase282.monthlyFinance==='function';
if(lsb497){
 const bl=lifestyleBase282.lines27514;
 lifestyleBase282.lines27514=function(...a){return inLine497(bl.apply(this,a));};
 const bm=lifestyleBase282.monthlyFinance;
 lifestyleBase282.monthlyFinance=function(...a){
  let v=0;
  try{v=stipPay497();if(v>0){s.cash+=v;s.clock.income=fin497(s.clock.income)+v;const t=stipTask497();if(t)t.stip497.paid=fin497(t.stip497.paid)+v;}}catch(e){console.error(e);v=0;}
  const out=bm.apply(this,a);
  try{if(v>0&&Number.isFinite(s.clock?.receiptFinance))s.clock.receiptFinance+=v;}catch(e){}
  return out;
 };
}
if(B497.monthlyBudget)monthlyBudget=function(...a){
 const b=B497.monthlyBudget.apply(this,a);
 try{
  if(b&&on497()&&typeof at27514==='function'&&stipTask497()){
   const w=at27514(1,()=>stipPay497());
   if(w>=.5){b.income=fin497(b.income)+w;b.free=fin497(b.free)+w;b.stip497=w;}
  }
 }catch(e){console.error(e);}
 return b;
};

// ---------- 2–3. Выход на работу: полставки, мостик, развилка, след для финала ----------
function full497(){try{return typeof full302==='function'?full302():(s.job?.fullHours28||40);}catch(e){return 40;}}
function halfH497(){return Math.round(full497()*C497.half.frac);}
function jk497(){try{return typeof jobKey337_95==='function'?jobKey337_95():'';}catch(e){return '';}}
function queued497(type){try{return typeof queued337==='function'?queued337(type):(s.pending||[]).some(q=>q&&q.type===type);}catch(e){return false;}}
// 497 по проверке: смена профессии через учёбу — не мостик. Диплом направления новой профессии, полученный после конца
// прежней работы, — вы вышли по новой специальности, а не «не по своей» (только чтение).
function retrained497(pid){
 try{
  const x=path16(),p=profession16(pid);if(!p)return false;
  const ends=(x.experience?.employment||[]).map(e=>e?.end).filter(Number.isFinite);
  const last=ends.length?Math.max(...ends):-Infinity,T=now497();
  return (x.diplomas||[]).some(d=>{
   if(!d||d.legacy||d.field!==p.field)return false;
   const dt=Number.isFinite(d.tick)?d.tick:Number.isFinite(d.year)?T-(fin497(s.year)-d.year)*12:null;
   return dt!=null&&dt>=last;
  });
 }catch(e){return false;}
}
if(B497.startJob16)startJob16=function(id,...rest){
 if(!on497())return B497.startJob16.call(this,id,...rest);
 const had=!!s.job;let E=null,prev=null;
 try{if(!had){E=eff337();prev=lastProf337();}}catch(e){E=null;}
 const out=B497.startJob16.call(this,id,...rest);
 try{
  if(!had&&s.job&&E&&E.m>0){
   const z=st497(),T=now497(),j=s.job,z3=s.career337,m=E.m,why=E.why;
   const br=!!(prev&&j.professionId&&j.professionId!==prev.id&&m>=C497.bridge.minGap&&!retrained497(j.professionId));
   if(m>=C497.fact.min){z.rt.push({m,why,t:T,br:br?1:0});if(z.rt.length>10)z.rt.splice(0,z.rt.length-10);}
   if(br&&z3?.last&&z3.last.t0===T&&!z3.last.br497){
    z3.last.pen=Math.round(fin497(z3.last.pen)*C497.bridge.pen*1000)/1000;
    z3.last.cut=Math.round(fin497(z3.last.cut)*C497.bridge.cut*1000)/1000;
    z3.last.br497=1;z.br={own:prev.id,pid:j.professionId,t0:T};
    let P='';try{P=profession16(j.professionId)?.title||j.title||'';}catch(e2){P=j.title||'';}
    rec497(T497.bridgeRec,fill497(T497.bridgeText,{M:yrs497(m),P,O:prev.title}));
   }
   if(m>=C497.fork.minGap&&typeof put306==='function')put306('gap497',{k:'gap497|back|'+T,pick:{c:'back',m},alt:[{c:'home'}],w:C497.fork.w});
   const H=C497.half;
   if(m>=H.minGap&&H.why.includes(why)&&!j.trainee305&&fin497(s.workHours,full497())>=full497()*.9&&!queued497('half497')){
    const bonus=H.bonus[s.country]??H.bonusDef;
    z.half={jk:jk497(),until:T+H.months,bonus,m,offer:H.offer.includes(s.country)?1:0};
    s.pending.push({type:'half497',jk:z.half.jk,since:T});
   }
  }
 }catch(e){console.error(e);}
 return out;
};
// Полставки после перерыва: у этой работы, пока действует s.career497.half, просьба о полставке — с прибавкой к шансу.
if(B497.odds302)odds302=function(kind,h,t,...rest){
 const o=B497.odds302.call(this,kind,h,t,...rest);
 try{
  const z=s?.career497?.half;
  if(o&&z&&on497()&&kind==='hours'&&z.jk===jk497()&&now497()<z.until&&fin497(h,99)<=Math.round(full497()*(C497.half.frac+.1))&&Number.isFinite(o.p)){
   const mx=typeof C302!=='undefined'&&Number.isFinite(C302.max)?C302.max:.95;
   const p0=o.p;o.p=Math.min(mx,o.p+fin497(z.bonus));o.half497=1;
   // 497 по проверке: прибавка — строкой «Почему N%» (иначе слагаемые не дают итог, а 275.67 пишет «ниже N% не опускается»).
   const d=Math.round((o.p-p0)*100);
   if(d>0&&Array.isArray(o.notes))o.notes.push(fill497(T497.half.note,{X:d,P:Math.round(p0*100)}));
  }
 }catch(e){console.error(e);}
 return o;
};

// ---------- 4. Давление семьи ----------
// 497 по проверке: и окна удара судьбы 334, перерыва 337, праздников 359/361, поездки 477, диагноза 281 (как ждёт 379).
const famRe497=/(289|291|298|300|303|307|311|324|334|337|338|339|342|359|361|363|379|390|410|445|446|447|452|459|461|477)$|2781$|^dx281$/;
function famWait497(){
 try{
  if(typeof famWait478==='function'&&famWait478())return true;
  const H=s.director277?.g?.held||[];
  return (s.pending||[]).some(q=>famRe497.test(String(q?.type||'')))||H.some(h=>famRe497.test(String((h?.q||h)?.type||'')));
 }catch(e){return false;}
}
function partner497(){
 let P=null;try{P=typeof currentPartner==='function'?currentPartner():null;}catch(e){P=null;}
 if(!P||P.alive===false)return null;
 let home=!!P.cohabit;try{if(!home&&typeof livesWith75==='function')home=!!livesWith75(P);}catch(e){}
 return home?P:null;
}
function busy497(p){try{return typeof busy278==='function'&&!!busy278(p,now497());}catch(e){return false;}}
function presser497(T){
 const P=partner497();if(P&&!busy497(P))return P;
 let L=[];try{L=(typeof parents17==='function'?parents17():[]).filter(p=>p&&p.alive!==false&&(p.country||s.country)===s.country&&!busy497(p));}catch(e){L=[];}
 if(!L.length)return null;
 return L[Math.floor(h497('who|'+T)*L.length)%L.length];
}
// 497 по проверке: о работе не заводят разговор, пока вы болеете, идёте по программе возвращения 337 или уже приняли
// место и ждёте выхода (только чтение).
function famCalm497(){
 try{if(s.illness||(typeof sickNow92==='function'&&sickNow92()))return true;}catch(e){}
 try{if(typeof retTask337==='function'&&retTask337())return true;}catch(e){}
 try{if((path16().jobApplications||[]).some(a=>a&&a.status==='accepted'))return true;}catch(e){}
 return false;
}
function famKind497(E){
 const C=C497.fam;
 if(C.workWhy.includes(E.why))return 'work';
 if(C.homeWhy.includes(E.why)&&typeof searching337==='function'&&searching337())return 'home';
 return null;
}
function famMonth497(z,T){
 const C=C497.fam;
 if(s.job||fin497(s.age)<C.age[0]||fin497(s.age)>C.age[1])return;
 const m=gapM337();if(m<C.minGap)return;
 const E=eff337();if(!E||!E.why||!Number.isFinite(E.from))return;
 const kind=famKind497(E);if(!kind)return;
 if(famCalm497())return;
 if(T<fin497(z.famNext)||fin497(z.famN[E.from])>=C.max)return;
 if((s.pending||[]).length||famWait497()||queued497('fam497'))return;
 const who=presser497(T);if(!who)return;
 const cl=typeof row337==='function'?row337(s.country).cl:'few';
 const p=C.p*(C.press[s.country]??1)*(kind==='home'?(C.homeP[cl]??1):1);
 if(h497('fam|'+T)>=p)return;
 const gap=C.gap[0]+Math.floor(h497('gap|'+T)*(C.gap[1]-C.gap[0]+1));
 // 497 по проверке: лимиты (famNext, famN) — при показе окна (shown497), а не при постановке: окно, которое не открылось
 // (пока ждало у шлюза, вы нашли работу или человека не стало), паузу не съедает.
 s.pending.push({type:'fam497',k:kind,n:who.id,w:who===partner497()?'p':'m',from:E.from,since:T,gap});
}
function shown497(z,q){
 if(q.shown497||!Number.isFinite(q.gap))return; // окно сборки 497 до проверки поставило лимиты при постановке
 q.shown497=1;
 z.famNext=Math.max(fin497(z.famNext),fin497(q.since)+q.gap);
 z.famN[q.from]=fin497(z.famN[q.from])+1;
}
function famOdds497(p){
 const C=C497.fam,i=p?.inner||{};
 const v=C.base+(fin497(i.trust,50)-50)*C.trust+(fin497(i.affection,50)-50)*C.aff-fin497(i.strain)*C.strainK;
 return Math.max(C.lo,Math.min(C.hi,v));
}

// Окно 497 — семейное: его видят busy298…339 и 445–452 (через cfg478.fam), а оно ждёт их.
try{if(typeof cfg478!=='undefined'&&cfg478.fam instanceof RegExp&&!/fam497/.test(cfg478.fam.source))cfg478.fam=new RegExp(cfg478.fam.source.replace(/\)\$$/,'|fam497)$'));}catch(e){console.error(e);}
// 497 по проверке: у семейных сборок со своим списком (342, 363, 379, 390, 410, 446, 459, 477) cfg478.fam не читается —
// окно 497 в очереди или у шлюза они тоже видят (как 410 и 390 научили busy298…339 и waitsRe342 видеть свои окна).
function famHas497(){try{return !!s&&on497()&&queued497('fam497');}catch(e){return false;}}
try{
 if(typeof waitsRe342==='function'&&typeof famRe342!=='undefined'){const b=waitsRe342;waitsRe342=function(re,...a){return b.call(this,re,...a)||(re===famRe342&&famHas497());};}
 if(typeof waitsRe379==='function'&&typeof famRe379!=='undefined'){const b=waitsRe379;waitsRe379=function(re,...a){return b.call(this,re,...a)||(re===famRe379&&famHas497());};}
 if(typeof waitsRe477==='function'&&typeof famRe477!=='undefined'){const b=waitsRe477;waitsRe477=function(re,...a){return b.call(this,re,...a)||(re===famRe477&&famHas497());};}
 if(typeof famWaits390==='function'){const b=famWaits390;famWaits390=function(...a){return b.apply(this,a)||famHas497();};}
 if(typeof famWaits410==='function'){const b=famWaits410;famWaits410=function(...a){return b.apply(this,a)||famHas497();};}
 if(typeof famWaits459==='function'){const b=famWaits459;famWaits459=function(...a){return b.apply(this,a)||famHas497();};}
 const ext=re=>re instanceof RegExp&&!/fam497/.test(re.source)?new RegExp(re.source.replace(/\)\$$/,'|fam497)$')):re;
 if(typeof busyRe363==='function'){const b=busyRe363;busyRe363=function(...a){const re=b.apply(this,a);return on497()?ext(re):re;};}
 if(typeof busyRe446==='function'){const b=busyRe446;busyRe446=function(...a){const re=b.apply(this,a);return on497()?ext(re):re;};}
}catch(e){console.error(e);}

// ---------- Окна ----------
function skip497(q){
 if(s.pending[0]===q)s.pending.shift();
 if(s.pending.length)return resolvePending();
 if(!$('#modal').open&&typeof settleChoice==='function'){window.__gateRestore277=1;try{settleChoice();}finally{window.__gateRestore277=0;}return;}
 render();
}
function done497(q,fn){return (...a)=>{if(s.pending[0]===q)s.pending.shift();try{return fn?.(...a);}catch(e){console.error(e);}};}
function openWin497(q){
 if(!s||s.dead||!on497())return skip497(q);
 const z=st497();
 if(q.type==='half497'){
  const H=z.half;
  if(!s.job||!H||H.jk!==q.jk||jk497()!==q.jk)return skip497(q);
  const W=T497.half,h=halfH497();
  // 497 по проверке: компания 18 — до шанса, как у окон часов 302 (co18_302): иначе шанс на кнопке считался по
  // заготовке (размер, результаты), а просьба askMenu302 и бросок — по заведённой компании, и числа расходились.
  try{if(typeof co18_302==='function')co18_302();}catch(e){}
  let why='',pr=null;
  try{why=typeof why302==='function'?why302('hours',h)||'':'';pr=typeof odds302==='function'?odds302('hours',h).p:null;}catch(e){why='';}
  const X=Number.isFinite(pr)?Math.round(pr*100):0;
  return show(W.title,fill497(H.offer?W.offer:W.ask,{M:yrs497(H.m)}),[
   {label:fill497(W.yes,{H:h}),hint:why||fill497(W.yesHint,{X}),disabled:!!why,why,fn:done497(q,()=>{if(typeof askMenu302==='function')askMenu302(h);})},
   {label:W.no,hint:W.noHint,fn:done497(q,()=>{z.half=null;rec497(W.rec,W.recText);save();render();})}
  ]);
 }
 if(q.type==='fam497'){
  const p=(s.people||[]).find(x=>x&&x.id===q.n);
  const E=eff337();
  if(!p||p.alive===false||s.job||!E||E.from!==q.from||famCalm497())return skip497(q);
  // 497 по проверке: говорит тот же человек в той же роли — партнёр, с которым живёте, или мама и папа.
  if(q.w==='p'&&partner497()!==p)return skip497(q);
  if(q.w==='m'){let L=[];try{L=typeof parents17==='function'?parents17():[];}catch(e){L=[];}if(!L.includes(p))return skip497(q);}
  shown497(z,q);
  const isP=p.role==='Партнер',N=p.name,g=p.gender,M=yrs497(E.m);
  const W=T497.fam[q.k]||T497.fam.work,C=C497.fam,key='497|fam|'+p.id+'|'+q.since;
  const opts=[];
  if(q.k==='work'){
   const pr=lastProf337();
   let on=false;try{on=!!path16().search;}catch(e){}
   opts.push({label:W.promise,hint:on?W.promiseHintOn:W.promiseHint,fn:done497(q,()=>{
    try{if(typeof searchOn305==='function')searchOn305(pr?.id||null);}catch(e){}
    rel497(p,{strain:-C.calm});rec497(fill497(W.recPromise,{N}),fill497(W.recPromiseText,{N},g));save();render();})});
   opts.push(chanceOpt436(W.explain,key,famOdds497(p),done497(q,ok=>{
    if(ok){rel497(p,{strain:-C.calm,affection:1});rec497(fill497(W.recOk,{N}),fill497(W.recOkText,{N},g));}
    else{rel497(p,{strain:C.strain},isP?'money':null);rec497(fill497(W.recNo,{N}),fill497(W.recNoText,{N},g));}
    save();render();}),{word:W.word}));
   opts.push({label:W.stop,hint:W.stopHint,fn:done497(q,()=>{rel497(p,{strain:C.strain},isP?'money':null);z.famNext=Math.max(fin497(z.famNext),now497()+12);rec497(fill497(W.recStop,{N}),fill497(W.recStopText,{N},g));save();render();})});
  }else{
   const T=now497(),fork=c=>{try{if(typeof put306==='function'&&E.m>=C497.fork.minGap)put306('gap497',{k:'gap497|fam|'+T,pick:{c,m:E.m},alt:[{c:c==='home'?'work':'home'}],who:[p.id],w:C497.fork.w});}catch(e){}};
   opts.push(chanceOpt436(W.stand,key,famOdds497(p),done497(q,ok=>{
    fork('work');
    if(ok){rel497(p,{strain:-C.calm,affection:1});rec497(fill497(W.recOk,{N}),fill497(W.recOkText,{N},g));}
    else{rel497(p,{strain:C.strain},isP?'home':null);rec497(fill497(W.recNo,{N}),fill497(W.recNoText,{N},g));}
    save();render();}),{word:W.word}));
   opts.push({label:W.stay,hint:W.stayHint,fn:done497(q,()=>{
    fork('home');
    try{const x=path16();x.search=false;if(s.jobSearch)s.jobSearch.enabled=false;}catch(e){}
    rel497(p,{strain:-C.calm,affection:1});z.home=T;rec497(fill497(W.recStay,{N}),fill497(W.recStayText,{N},g));save();render();})});
   opts.push({label:W.later,hint:W.laterHint,fn:done497(q,()=>{rec497(fill497(W.recLater,{N}),fill497(W.recLaterText,{N},g));save();render();})});
  }
  const txt=fill497(isP?W.partner:W.parent,{N,M},g);
  return show(fill497(W.title,{N}),txt,opts);
 }
 return skip497(q);
}
window.openWin497=openWin497;

// ---------- Карточка «Перерыв в работе»: стипендия, мостик ----------
if(B497.gapMenu337)gapMenu337=function(...a){
 if(!on497())return B497.gapMenu337.apply(this,a);
 const old=show;
 show=function(t,x,o,...m){
  show=old;
  try{
   const k=stipK497(s.country),S=money497(stipAmt497(s.country));
   o=(o||[]).map(op=>op&&/^Программа возвращения/.test(op.label||'')&&op.hint&&!op.disabled?{...op,hint:String(op.hint).replace(T497.stipFree,k>0?fill497(T497.stipHint,{S}):T497.stipFree)}:op);
   const nc=typeof nextCard273!=='undefined'?nextCard273:null;
   if(nc&&nc.kind==='gap337'&&typeof nc.build==='function'){
    const b=nc.build;
    nc.build=()=>{
     const c=b();
     try{
      const st=stipTask497(),cc=st?.stip497?.cc;
      // 497 по проверке: сумма — страны программы (переехали — стипендии нет, строки тоже).
      if(st&&cc===s.country&&stipK497(cc)>0)c.rows.push({label:T497.stipRow,value:fill497(T497.stipRowV,{S:money497(stipAmt497(cc))})});
      if(s.career337?.last?.br497)c.rows.push({label:T497.bridgeRow,value:T497.bridgeRowV});
     }catch(e){console.error(e);}
     return c;
    };
   }
  }catch(e){console.error(e);}
  return old.call(this,t,x,o,...m);
 };
 try{return B497.gapMenu337.apply(this,a);}finally{show=old;}
};

// ---------- Месяц ----------
function month497(){
 if(!on497())return;
 const z=st497(),T=now497();
 if(z.mt===T)return;
 z.mt=T;
 if(z.t0==null){z.t0=T;return;} // снимок: задним числом ничего
 if(z.half&&T>=z.half.until)z.half=null;
 try{famMonth497(z,T);}catch(e){console.error(e);}
}
if(B497.autonomousMonth)autonomousMonth=function(...args){
 const out=B497.autonomousMonth.apply(this,args);
 try{month497();}catch(e){console.error(e);}
 return out;
};

// ---------- Финал 309, развилка 306, продолжение 274 ----------
if(B497.facts309)facts309=function(L,...rest){
 const out=B497.facts309.call(this,L,...rest);
 try{
  const rt=L?.H?.career497?.rt;
  if(!L?.child&&Array.isArray(out)&&Array.isArray(rt)&&rt.length){
   const r=rt.reduce((a,b)=>fin497(b.m)>fin497(a.m)?b:a);
   if(fin497(r.m)>=C497.fact.min){
    const W=(typeof T337!=='undefined'&&T337.why?.[r.why])||'перерыв';
    const text=fill497(r.br?T497.factBridge:T497.fact,{Y:yrs497(r.m),W});
    out.push({k:'career497',v:r.m,score:Math.round((.9+Math.min(.8,r.m/60))*100)/100,text:typeof f309cap==='function'?f309cap(text):text});
    out.sort((x,q)=>q.score-x.score||String(x.k).localeCompare(String(q.k)));
   }
  }
 }catch(e){console.error(e);}
 return out;
};
if(B497.forkView309)forkView309=function(L,r,...a){
 if(r?.kind==='gap497')return null;
 return B497.forkView309.call(this,L,r,...a);
};
if(B497.transformLife274)transformLife274=function(F,O,...rest){
 const out=B497.transformLife274.call(this,F,O,...rest);
 try{if(F&&F!==O)delete F.career497;}catch(e){console.error(e);}
 return out;
};
