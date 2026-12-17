'use strict';
// 352 «Продолжения событий» (числа, сцены и редакторские правила — followups352-data.js).
// Что было: событие каталога 245–249 или своего дела 254/330 кончалось итогом и больше никогда о себе не напоминало.
// Пакет продолжений v33 (508 уведомлений) в игру не входил вовсе — в данных его нет, business-events254.js его рёбра не
// исполняет. Здесь — движок и свои сцены на то, что игра правда делает:
//  • журнал s.fu352: итог события (дело — q.finished, каталог — q.finished ?? q.committed) замечает месяц, сцена по
//    действию и исходу взводится (arm) со сроком через delay месяцев (h2752 — число игры не тратится);
//  • при доставке — проверка, что событие правда случилось и его след ещё в игре (cond352: дело живо и того же вида,
//    решение то же, эффект спроса кончился или ещё идёт, клиент и сотрудник на месте, счёт не оплачен, оплата пришла,
//    цены всё ещё высокие, человек жив и всё ещё друг или партнёр, питомец дома, увлечение есть, договорённость о делах
//    та же); не прошло — продолжение уходит без записи (void с причиной);
//  • выдача — запись «Истории» через режиссёра 277 со своим источником 'fu352' (класс — строкой в director277-data.js:
//    о деле — обычное, о людях и занятиях — зарисовка); режиссёр не пустил — ждёт до wait месяцев, потом уходит;
//  • лимиты: из одного источника (дело, человек) — не больше одного в месяц и не чаще srcGap, всего — month в месяц и
//    year за 12 месяцев, одна сцена у источника — раз в sceneGap, за жизнь — sceneLife;
//  • редакторский возврат: fu352Deny — что продолжений не получает (деньги уже прошли, итог в своём окне, решение
//    управляющего 277c); событие, которого в игре нет (нет данных или обработчика), — «сирота», не взводится.
// Денег, отношений, часов и времени продолжение не трогает — только запись. Отрисовка не пишет.
// Старое сохранение и новая жизнь — первый месяц только снимок (ничего задним числом). Продолжение 274 снимает s.fu352.
// Под navigator.webdriver без window.__fu352On всё выключено.
const B352={};
for(const k of ['autonomousMonth','transformLife274'])B352[k]=typeof window[k]==='function'?window[k]:null;
const C352=fu352Cfg,S352=fu352Scenes,D352=fu352Deny;
const SC352=Object.fromEntries(S352.map(x=>[x.id,x]));

function wd352(){try{return !!navigator.webdriver;}catch(e){return false;}}
function on352(){
 if(typeof s==='undefined'||!s||s.dead||!s.clock)return false;
 try{if(wd352())return !!window.__fu352On;}catch(e){return false;}
 return true;
}
function h352(k){return typeof h2752==='function'?h2752('352|'+k):.5;}
function t352(){return s?.clock?.ticks??0;}
function st352(){
 const z=s.fu352??={v:352};
 z.seen??={};z.arm??=[];z.done??=[];z.d??=[];z.src??={};z.ls??={};z.sc??={};
 z.n??={arm:0,done:0,deny:0,orph:0,none:0,void:{}};z.n.void??={};
 return z;
}
// [м|ж] — по полу героя, {м|ж} — по полу человека (питомца) g, потом {X}.
function fill352(t,o={},g=null){
 const hf=s?.gender==='f',pf=g?.gender==='f'||g?.sex==='f';
 return String(t??'').replace(/\[([^\[\]|]*)\|([^\[\]]*)\]/g,(m,a,b)=>hf?b:a)
  .replace(/\{([^{}|]*)\|([^{}]*)\}/g,(m,a,b)=>pf?b:a)
  .replace(/\{([A-Za-z]+)\}/g,(m,k)=>o[k]??'');
}
function ctx352(fn){
 const on=typeof ctx277!=='undefined'&&Array.isArray(ctx277);
 if(on)ctx277.push('fu352');
 try{return fn();}finally{if(on){const i=ctx277.lastIndexOf('fu352');if(i>=0)ctx277.splice(i,1);}}
}

// ---------- источники ----------
function bizList352(){try{return typeof ownedEnterprises168==='function'?ownedEnterprises168():[];}catch(e){return [];}}
function bizOf352(id){return bizList352().find(b=>b.id===id)||null;}
function caseOf352(b,id){return (b?.cases254?.cases||[]).find(q=>q.id===id)||null;}
// Итог дела: удалось ли (то, что businessApply254 записал в entity.status).
function bizOk352(q){const st=q?.entity?.status;return !!st&&!['unresolved','request_rejected','expired','cancelled'].includes(st);}
function catRec352(id){return (s.catalog245?.events||[]).find(q=>q.id===id)||null;}
function catEvent352(id){return typeof catalog245!=='undefined'?(catalog245.events||[]).find(e=>e.id===id)||null:null;}
// Событие каталога, у которого есть обработчик в игре (catalog245.js, 246, 247, 249). Без него — «сирота».
function catKnown352(id){
 const list=['E0034','E0081','E0091'];
 if(typeof eventIds246!=='undefined')list.push(...eventIds246);
 if(typeof friendshipEvents247!=='undefined')list.push(...friendshipEvents247);
 if(typeof workshopEvents249!=='undefined')list.push(...workshopEvents249);
 return list.includes(id);
}
function person352(id){try{return id&&typeof living==='function'?living(id)||null:null;}catch(e){return null;}}

// ---------- сцена по итогу ----------
function okMatch352(sc,op,ok){
 if(sc.ok==null)return true;
 if(typeof sc.ok==='object'){if(!Object.prototype.hasOwnProperty.call(sc.ok,op))return false;const v=sc.ok[op];return v==null||v===ok;}
 return sc.ok===ok;
}
// Событие дела, которое правда есть в данных (businessIndex254 с 275.90 отдаёт заглушку на незнакомый id — прототип-Proxy).
function bizEvent352(id){return typeof businessIndex254!=='undefined'&&businessIndex254&&Object.prototype.hasOwnProperty.call(businessIndex254,id)?businessIndex254[id]:null;}
function sceneBiz352(b,q){
 const e=bizEvent352(q.event);
 if(!e)return {orph:'event'};
 const op=q.plan?.op;if(!op)return {none:1};
 if(q.manager277c)return {deny:'manager'};
 if(D352.op[op])return {deny:op};
 if(D352.kind[e.kind])return {deny:e.kind};
 const ok=bizOk352(q);
 const sc=S352.find(x=>x.src==='biz'&&(!x.kind||x.kind.includes(e.kind))&&(!x.op||x.op.includes(op))&&okMatch352(x,op,ok)&&(!x.ci||x.ci.includes(q.choiceIndex)));
 return sc?{sc,ok}:{none:1};
}
function sceneCat352(q){
 if(!catEvent352(q.event)||!catKnown352(q.event))return {orph:'event'};
 if(D352.ev[q.event])return {deny:q.event};
 const prim=String(q.outcome||'').endsWith('_primary');
 const sc=S352.find(x=>x.src==='cat'&&x.ev===q.event&&(!x.ch||x.ch.includes(q.choice))&&(x.prim==null||x.prim===prim)&&(!x.done||q.finished!=null));
 return sc?{sc}:{none:1};
}
const needP352=['cust','worker','friend','partner'];

// ---------- взвести ----------
function arm352(z,T,kind,q,sc,b){
 const id=kind+':'+q.id+':'+sc.id;
 if(z.arm.some(a=>a.id===id)||z.done.includes(id))return false;
 const fin=kind==='biz'?q.finished:(q.finished??q.committed),[lo,hi]=sc.delay;
 const a={id,s:sc.id,k:kind,r:q.id,t:T,f:fin,at:fin+lo+Math.floor(h352('d|'+id)*(hi-lo+1))};
 if(kind==='biz'){
  const m=(b.cases254?.modifiers||[]).find(m=>m&&m.case===q.id);
  a.b=b.id;a.src='biz:'+b.id;a.x={sp:b.specialty,ci:q.choiceIndex,ok:bizOk352(q),pr:b.prices156??null};
  if(m&&Number.isFinite(m.until))a.x.mu=m.until;
  a.p=sc.cond.includes('worker')?(q.worker||null):(q.customer||null);
  if((sc.cond.includes('modEnded')||sc.cond.includes('modLive'))&&a.x.mu==null)return false;
 }else{
  a.p=q.person||null;a.pet=q.pet||null;a.h=q.hobby||null;
  a.src='cat:'+(q.person||q.pet||q.hobby||q.event);
  a.x={ch:q.choice??null,o:q.outcome??null,role:person352(q.person)?.role??null};
  if(q.agreedChores!=null)a.x.ac=q.agreedChores;
  if(sc.cond.includes('chores')&&a.x.ac==null)return false;
  if(sc.cond.includes('pet')&&!a.pet)return false;
  if(sc.cond.includes('hobby')&&!a.h)return false;
 }
 if(sc.cond.some(c=>needP352.includes(c))&&!a.p)return false;
 z.arm.push(a);z.n.arm++;
 if(z.arm.length>C352.armMax){const out=z.arm.splice(0,z.arm.length-C352.armMax);for(const x of out)void352(z,x,'full');}
 return true;
}
function void352(z,a,why){z.n.void[why]=(z.n.void[why]||0)+1;}

// ---------- найти только что закрытое ----------
function scan352(z,T,first){
 const lo=T-C352.recent;
 const count=(m)=>{if(m.deny)z.n.deny++;else if(m.orph)z.n.orph++;else if(m.none)z.n.none++;};
 for(const b of bizList352()){
  for(const q of b.cases254?.cases||[]){
   if(!q||q.status!=='resolved'||!Number.isFinite(q.finished)||q.finished<lo)continue;
   const key='b:'+q.id;if(z.seen[key]!=null)continue;
   z.seen[key]=T;if(first)continue;
   const m=sceneBiz352(b,q);
   if(m.sc){if(!arm352(z,T,'biz',q,m.sc,b))z.n.none++;}else count(m);
  }
 }
 for(const q of s.catalog245?.events||[]){
  const fin=q?.finished??q?.committed;
  if(!q||q.status!=='resolved'||!Number.isFinite(fin)||fin<lo)continue;
  const key='c:'+q.id;if(z.seen[key]!=null)continue;
  z.seen[key]=T;if(first)continue;
  const m=sceneCat352(q);
  if(m.sc){if(!arm352(z,T,'cat',q,m.sc,null))z.n.none++;}else count(m);
 }
 for(const k of Object.keys(z.seen))if(z.seen[k]<T-C352.recent-3)delete z.seen[k];
}

// ---------- проверка при доставке: событие правда случилось, его след ещё в игре ----------
const cond352={
 biz:(a)=>{const b=bizOf352(a.b);return !!b&&b.specialty===a.x.sp;},
 caseOk:(a)=>{const q=caseOf352(bizOf352(a.b),a.r);return !!q&&q.status==='resolved'&&q.choiceIndex===a.x.ci&&bizOk352(q)===a.x.ok;},
 modEnded:(a,T)=>a.x.mu!=null&&T>a.x.mu,
 modLive:(a,T)=>{const b=bizOf352(a.b);return a.x.mu!=null&&T<=a.x.mu&&(b?.cases254?.modifiers||[]).some(m=>m&&m.case===a.r&&m.until>=T);},
 cust:(a)=>{const b=bizOf352(a.b);return !!person352(a.p)&&(b?.clients154||[]).includes(a.p);},
 worker:(a)=>{const b=bizOf352(a.b);try{return !!b&&typeof enterpriseStaff155==='function'&&enterpriseStaff155(b).some(p=>p.id===a.p);}catch(e){return false;}},
 recvOpen:(a)=>(bizOf352(a.b)?.cases254?.receivables||[]).some(r=>r&&r.case===a.r&&r.status==='overdue'),
 paid:(a)=>(bizOf352(a.b)?.cases254?.ledger||[]).some(r=>r&&r.id===a.r+':receipt'&&r.amount>0),
 priceHigh:(a)=>{const b=bizOf352(a.b);return !!b&&a.x.pr==='high'&&b.prices156==='high';},
 rec:(a)=>{const q=catRec352(a.r);return !!q&&q.status==='resolved'&&(q.choice??null)===a.x.ch&&(q.outcome??null)===a.x.o;},
 friend:(a)=>{const p=person352(a.p);if(!p||!a.x.role||p.role!==a.x.role)return false;try{return !(typeof archived27527==='function'&&archived27527(p));}catch(e){return true;}},
 partner:(a)=>{try{return typeof currentPartner==='function'&&currentPartner()?.id===a.p;}catch(e){return false;}},
 pet:(a)=>{const p=(s.pets||[]).find(x=>x&&x.id===a.pet);if(!p||!p.alive)return false;try{return typeof petAtHome183!=='function'||petAtHome183(p);}catch(e){return false;}},
 hobby:(a)=>!!(a.h&&s.hobbies?.[a.h]),
 chores:(a)=>{if(!s.family54||a.x.ac==null)return false;try{return typeof householdDeal54==='function'&&householdDeal54()?.chores===a.x.ac;}catch(e){return false;}},
 home:()=>{try{return typeof heroAt278!=='function'||heroAt278().at==='home';}catch(e){return true;}}
};
// Почему продолжение нельзя доставить ('' — можно): сцена, источник, условия.
function check352(a,T){
 const sc=SC352[a.s];if(!sc)return 'scene';
 if(a.k==='biz'&&!bizEvent352(caseOf352(bizOf352(a.b),a.r)?.event))return bizOf352(a.b)?'event':'biz';
 if(a.k==='cat'&&!catKnown352(catRec352(a.r)?.event))return 'event';
 for(const c of sc.cond){const f=cond352[c];if(!f)return 'cond:'+c;try{if(!f(a,T))return c;}catch(e){return c;}}
 return '';
}
function busy352(z,a,T,n){
 if(n>=C352.month)return 'month';
 if(z.d.filter(t=>T-t<12).length>=C352.year)return 'year';
 const ls=z.src[a.src];if(ls!=null&&T-ls<Math.max(1,C352.srcGap))return 'src';
 const lsc=z.ls[a.src+'|'+a.s];if(lsc!=null&&T-lsc<C352.sceneGap)return 'scene';
 if((z.sc[a.s]||0)>=C352.sceneLife)return 'life';
 return '';
}
function text352(a){
 const sc=SC352[a.s],b=a.b?bizOf352(a.b):null,P=person352(a.p),pet=a.pet?(s.pets||[]).find(x=>x&&x.id===a.pet):null;
 const o={B:b?.title||'',N:P?.name||'',P:pet?.name||'',H:a.h&&typeof hobbies!=='undefined'?(hobbies[a.h]?.[0]||''):''};
 const g=pet||P,x=sc.x[Math.floor(h352('x|'+a.id)*sc.x.length)%sc.x.length];
 return {title:fill352(sc.t,o,g),text:fill352(x,o,g),tag:sc.g};
}
function write352(a){
 const w=text352(a),head=s.log?.[0];
 ctx352(()=>log(w.title,w.text,w.tag));
 return !!(s.log?.[0]&&s.log[0]!==head);
}
function deliver352(z,T){
 let n=0;
 const due=z.arm.filter(a=>a.at<=T).sort((x,y)=>x.at-y.at||(x.id<y.id?-1:x.id>y.id?1:0));
 for(const a of due){
  const why=check352(a,T);
  if(why){drop352(z,a,why);continue;}
  const busy=busy352(z,a,T,n);
  if(!busy&&write352(a)){
   n++;z.n.done++;
   z.done.push(a.id);if(z.done.length>C352.keepDone)z.done.splice(0,z.done.length-C352.keepDone);
   z.d.push(T);if(z.d.length>24)z.d.splice(0,z.d.length-24);
   z.src[a.src]=T;z.ls[a.src+'|'+a.s]=T;z.sc[a.s]=(z.sc[a.s]||0)+1;
   (z.log??=[]).push({s:a.s,r:a.r,t:T});if(z.log.length>C352.keepLog)z.log.splice(0,z.log.length-C352.keepLog);
   z.arm.splice(z.arm.indexOf(a),1);
   continue;
  }
  if(T>=a.at+C352.wait)drop352(z,a,busy?'late:'+busy:'gate');
 }
}
function drop352(z,a,why){const i=z.arm.indexOf(a);if(i>=0)z.arm.splice(i,1);void352(z,a,why);}

// ---------- месяц ----------
function month352(){
 if(!on352())return;
 const z=st352(),T=t352();
 if(z.mt===T)return;
 z.mt=T;
 const first=z.t0==null;
 if(first)z.t0=T;
 scan352(z,T,first);
 if(first)return;
 deliver352(z,T);
}
if(B352.autonomousMonth)autonomousMonth=function(...args){
 const out=B352.autonomousMonth.apply(this,args);
 try{month352();}catch(e){window.__err352=String(e&&e.stack||e);console.error(e);}
 return out;
};

// ---------- продолжение 274 ----------
if(B352.transformLife274){
 transformLife274=function(F,O,...rest){
  const out=B352.transformLife274.call(this,F,O,...rest);
  try{if(F&&F!==O&&typeof F==='object')delete F.fu352;}catch(e){}
  return out;
 };
}
