'use strict';
// 451 «События каталога III». Числа и тексты — events451-data.js, что сделано и что нет — CHANGES-451.txt,
// копия текстов для владелицы — docs/plans/events/texts-451.md. Данные каталога 245 не меняются: всё — обёртками.
// Под navigator.webdriver ход жизни меняется только с window.__ev451On (без флага — s побайтово прежний).
// Свои события E0105–E0114 (в каталог — при загрузке, только при включённой сборке), по образцу 450:
//  E0105 «Защита проекта» — через месяц после проекта E0001, итог — в оценку учёбы (320);
//  E0106 «Новый руководитель», E0107 «Клиент торопит» — результаты и отношения company18, часы — через gate276;
//  E0108 «Правки заказчика» — творческий заказ 47: срок и гонорар (деньги — прежним путём оплаты заказа);
//  E0109 «Конец сезона в клубе» (clubs19); E0110 «Питомец приболел», E0111 «Соседи жалуются» (питомцы 38/291);
//  E0112 «Увлечение остывает» — интерес гаснет без практики, мысль 277.1 «hob451»;
//  E0113 «Совет», E0114 «Внуки на выходные» — взрослые дети.
// Просьба одолжить — не событие каталога: запрос 344 (s.money344.req) с причиной, ответ — прежнее окно 344.
// Отрисовка не пишет в s, Math.random не тратится (выборы и шансы — h2752, chance436), верхних let/var нет.
const B451={};
for(const k of ['catalogMonth245','catalogValid245','catalogChoice245','catalogResolve245','openDecision24','log','card344','candidateList2771','still2771','acts2771'])
 B451[k]=typeof window[k]==='function'?window[k]:null;
function on451(){try{return !(typeof navigator!=='undefined'&&navigator.webdriver)||!!window.__ev451On;}catch(e){return false;}}
function t451(){return s?.clock?.ticks??0;}
function h451(k){try{return typeof h2752==='function'?h2752('451|'+k):.5;}catch(e){return .5;}}
function pick451(list,key){return list&&list.length?list[Math.floor(h451(key)*list.length)%list.length]:null;}
function fill451(t,o,g1){
 let r=String(t??'');
 for(const [k,v] of Object.entries(o||{}))if(v!=null)r=r.split('{'+k+'}').join(String(v));
 return r.replace(/\{([^{}|]*)\|([^{}|]*)\}/g,(m,a,b)=>g1?b:a);
}
function scale451(src){try{return typeof freq277==='function'?freq277(src):1;}catch(e){return 1;}}
function bound451(x,a,b){return Math.max(a,Math.min(b,x));}
function cl451(x){return bound451(Math.round(x),0,100);}
function ev451(id){return catalog245.events.find(e=>e.id===id);}
function z451(){return s.ev451??={v:1,t0:t451(),def:[],hs:{},loan:-100};}
function free451(){try{return typeof week276==='function'?week276().free:capacity()-totalHours();}catch(e){try{return capacity()-totalHours();}catch(e2){return 0;}}}
function forced451(){return typeof time276!=='undefined'&&time276.force>0;}
function room451(h){return !(h>0)||forced451()||free451()>=h;}
const IDS451=['E0105','E0106','E0107','E0108','E0109','E0110','E0111','E0112','E0113','E0114'];
function is451(q){return !!q&&!!q.e451&&IDS451.includes(q.event);}

// ---------- События в каталоге — только при включённой сборке ----------
try{
 if(on451())for(const id of IDS451){
  if(ev451(id))continue;
  const D=T451.ev[id];
  catalog245.events.push({id,title:D.title,text:D.text.replace(/\{[a-zA-Z]+\}/g,'').replace(/\{([^{}|]*)\|([^{}|]*)\}/g,'$1').replace(/«»/g,'').replace(/\s+/g,' ').trim(),
   p:cfg451.p[id]||0,cooldown:cfg451.cooldown[id]||12,
   choices:D.opts.map((title,i)=>({id:id+'_C0'+(i+1),title,outcomes:[{id:id+'_C0'+(i+1)+'_primary',p:.5,text:''},{id:id+'_C0'+(i+1)+'_alternative',p:.5,text:''}]}))});
 }
}catch(e){console.error(e);}

// ---------- Кто и что ----------
function co451(){const j=s.job;return j&&j.company18&&j.company18.id?j.company18:null;}
function coName451(co){return 'компании «'+(co?.name||s.job?.employer||'—')+'»';}
function task451(id){return s.clock.tasks.find(t=>t.id===id);}
function liveTask451(t){return !!t&&t.kind==='creativeWork47'&&!!t.offer47&&!t.v327&&!['completed','cancelled','paused'].includes(t.state)&&(t.progress||0)<t.duration;}
function pet451(id){return (s.pets||[]).find(p=>p.id===id&&p.alive);}
function myPet451(p){try{return !!p&&p.alive&&(typeof petAtHome183!=='function'||petAtHome183(p))&&(typeof mine2738!=='function'||mine2738(p));}catch(e){return false;}}
function club451(id){return clubState19().memberships.find(m=>m.id===id);}
function hobbyName451(k){try{return hobbies[k]?.[0]||k;}catch(e){return k;}}
function grandkids451(c){return s.people.filter(p=>p.alive!==false&&p.age<cfg451.grand.age&&(p.bio27?.parents||[]).includes(c.id));}
function kidCity451(c){return c.country===s.country&&(!c.city18||c.city18===residenceCity());}
function adultKids451(){const [a,b]=cfg451.adult.age;return s.people.filter(p=>p.alive!==false&&ownChild53(p)&&p.age>=a&&p.age<=b&&(p.bond||0)>=cfg451.adult.bond);}
function mine451(t,o){return !!t&&String(t.label||t)===String(o);}

function bind451(id){
 const tk=t451();
 if(id==='E0106'||id==='E0107'){
  const co=co451(),C=id==='E0106'?cfg451.boss:cfg451.deadline,[a,b]=C.age;
  if(!co||s.age<a||s.age>b)return null;
  try{if(typeof permission16==='function'&&!permission16(s.country,'work'))return null;}catch(e){}
  if(id==='E0106'&&(co.months||0)<C.tenure)return null;
  return {co:co.id,coName:co.name||s.job.employer||''};
 }
 if(id==='E0108'){
  if(s.age<18)return null;
  const ts=s.clock.tasks.filter(t=>liveTask451(t)&&(t.progress||0)>=cfg451.edits.minProgress&&!t.e451);
  const t=pick451(ts,'e108|'+tk);return t?{task:t.id,work:t.title47||t.title||''}:null;
 }
 if(id==='E0109'){
  if(s.age<10)return null;
  const ms=clubState19().memberships.filter(m=>m.status==='active'&&clubLocal19(m)&&(m.sessions||0)>=cfg451.club.months);
  const m=pick451(ms,'e109|'+tk);return m?{club:m.id}:null;
 }
 if(id==='E0110'||id==='E0111'){
  if(s.age<18)return null;
  let pets=(s.pets||[]).filter(myPet451);
  if(id==='E0111'){const m=s.housing?.mode;if(m!=='rent'&&m!=='own')return null;pets=pets.filter(p=>cfg451.dog.kinds.includes(p.kind));}
  const p=pick451(pets,id+'|'+tk);return p?{pet:p.id}:null;
 }
 if(id==='E0112'){
  if(s.age<14)return null;const k=idleHobby451(cfg451.hobby.idle,true);return k?{hobby:k}:null;
 }
 if(id==='E0113'){
  const c=pick451(adultKids451(),'e113|'+tk);if(!c)return null;
  return {person:c.id,topic:pick451(T451.ev.E0113.topics,'e113t|'+tk)};
 }
 if(id==='E0114'){
  if(s.age<45)return null;
  const cs=adultKids451().filter(c=>kidCity451(c)&&grandkids451(c).length);
  const c=pick451(cs,'e114|'+tk);return c?{person:c.id}:null;
 }
 return null;
}
function valid451(q){
 if(!catalogAvailable245()||q.country!==s.country||q.city!==residenceCity())return false;
 const e=q.event;
 if(e==='E0105'){try{const t=path16().study;return !!t&&t.status==='active'&&t.id===q.study&&t.program===q.program;}catch(err){return false;}}
 if(e==='E0106'||e==='E0107')return co451()?.id===q.co;
 if(e==='E0108')return liveTask451(task451(q.task));
 if(e==='E0109'){const m=club451(q.club);return !!m&&m.status==='active'&&clubLocal19(m);}
 if(e==='E0110'||e==='E0111')return myPet451(pet451(q.pet));
 if(e==='E0112')return !!s.hobbies?.[q.hobby];
 if(e==='E0113'||e==='E0114'){const p=living(q.person);return !!p&&p.alive!==false&&(e==='E0113'||kidCity451(p)&&grandkids451(p).length>0);}
 return false;
}
function names451(q){
 const p=q.person?living(q.person):null,pet=q.pet?pet451(q.pet):null,m=q.club?club451(q.club):null;
 return {g:p?.gender==='f',o:{N:p?.name,co:coName451({name:q.coName}),work:q.work,club:m?clubsCatalog19[m.type]?.name:'',pet:pet?.name,hobby:q.hobby?hobbyName451(q.hobby):'',topic:q.topic}};
}
function text451(q,t){const n=names451(q);return fill451(t,n.o,n.g);}

// ---------- Окно ----------
function opt451(id,i,o={}){
 const q=decisionRecord24({kind:'catalog245',id}),D=T451.ev[q.event],H=o.hours||0;
 const why=o.why||(H&&!room451(H)?fill451(T451.hours,{h:H}):'');
 const go=()=>go451(id,i);
 if(o.p!=null){const r=chance436(o.key,o.p);return chanceOpt436(D.opts[i],o.key,o.p,go,{why:why||undefined,hint:r.say(o.word||D.word)+(H?' · '+fill451(T451.hoursHint,{h:H}):'')});}
 return {label:D.opts[i],hint:why||o.hint||(H?fill451(T451.hoursHint,{h:H}):undefined),disabled:!!why,why:why||undefined,fn:go,noTry351:!!o.noTry};
}
function plan451(q,i){
 // Что делает вариант: hours — часы на месяц (через неделю 276), p — шанс (число на кнопке = исход).
 const e=q.event,C=cfg451,k=(n)=>'451|'+e+'|'+n+'|'+q.id;
 if(e==='E0105')return [{hours:C.defense.hours,area:'plans',p:defP451(q,'prep'),key:k(0),word:'защититесь уверенно'},{p:defP451(q,'asis'),key:k(1),word:'пройдёт гладко'},{}][i];
 if(e==='E0106')return [{hours:C.boss.hours,area:'work',p:perfP451(C.boss.show.base),key:k(0),word:'заметят'},{p:mgrP451(C.boss.talk.base),key:k(1)},{}][i];
 if(e==='E0107')return [{hours:C.deadline.hours,area:'work',p:stayP451(),key:k(0),word:'успеете'},{p:mgrP451(C.deadline.ask.base),key:k(1)},{}][i];
 if(e==='E0108')return [{},{p:C.edits.pay.base,key:k(1)},{p:C.edits.refuse.base,key:k(2),word:'примет как есть'}][i];
 if(e==='E0109')return [{hours:C.club.hours,area:'plans'},{},{}][i];
 if(e==='E0110')return [{cost:vetFee451(pet451(q.pet))},{p:petP451(q,C.pet.wait),key:k(1),word:T451.ev.E0110.word},{p:C.pet.ask,key:k(2),word:T451.ev.E0110.wordAsk}][i];
 if(e==='E0111')return [{hours:C.dog.hours,area:'family'},{p:C.dog.talk,key:k(1)},{}][i];
 if(e==='E0112')return [{hours:C.hobby.back.hours,area:'plans'},{},{}][i];
 if(e==='E0113')return [{},{p:stopP451(q),key:k(1)},{}][i];
 if(e==='E0114')return [{hours:C.grand.hours,area:'family'},{p:C.grand.other,key:k(1)},{}][i];
 return {};
}
function defP451(q,kind){const C=cfg451.defense[kind];let g=50;try{g=path16().study?.grades??50;}catch(e){}return bound451(C.base+(g-50)/200,.15,.9);}
function perfP451(b){const co=co451();return bound451(b+((co?.performance??50)-50)/200,.15,.85);}
function mgrP451(b){const co=co451();return bound451(b+((co?.manager??55)-55)/200,.15,.85);}
function stayP451(){const C=cfg451.deadline.stay;return bound451(C.base-((s.clock.fatigue||0)>C.fat?.3:0),.15,.9);}
function petP451(q,b){const p=pet451(q.pet);return bound451(b-(p?.health184?.sensitivity??.2)*.5,.15,.85);}
function stopP451(q){const p=living(q.person),i=p?.inner||{};return bound451(cfg451.adult.stop.base+((i.trust??50)-50)/200-(i.strain||0)/200,.1,.8);}
function vetFee451(p){
 if(!p)return 0;
 let m=0;try{m=typeof petMonthly98==='function'?petMonthly98(p.kind):c().cost*(petKinds[p.kind]?.monthly||.02)/12;}catch(e){m=c().cost*.002;}
 return Math.round(m*cfg451.pet.vet);
}
function menu451(id){
 const q=decisionRecord24({kind:'catalog245',id}),e=ev451(q.event),D=T451.ev[q.event];
 const opts=D.opts.map((_,i)=>{
  const P=plan451(q,i);
  if(P.cost!=null){const why=(s.cash||0)+.001<P.cost?T451.vetNo:'';return {label:D.opts[i]+' · '+money(P.cost),hint:why||undefined,disabled:!!why,why:why||undefined,fn:()=>go451(id,i)};}
  return opt451(id,i,P);
 });
 const n=names451(q),ctx=n.o.N?n.o.N+'\n':'';
 show(e.title,ctx+(q.d451||text451(q,D.text)),opts);
}
function go451(id,i){
 const q=decisionRecord24({kind:'catalog245',id});
 if(!q||!catalogActive245(q)||!is451(q))return false;
 const P=plan451(q,i);
 if(P.hours>0&&typeof gate276==='function'&&!forced451()){
  if(!gate276({label:T451.ev[q.event].title,hours:P.hours,area:P.area||'plans',go:()=>do451(id,i)}))return false;
 }
 return do451(id,i);
}

// ---------- Решение ----------
function fx451(q,f){
 if(!f)return;
 const co=co451();
 if(co){if(f.perf)co.performance=cl451((co.performance??50)+f.perf);if(f.mgr)co.manager=cl451((co.manager??55)+f.mgr);}
 if(f.fat)s.clock.fatigue=clamp((s.clock.fatigue||0)+f.fat);
 if(f.mood)s.mood=clamp((s.mood||0)+f.mood);
}
function do451(id,i){
 const q=decisionRecord24({kind:'catalog245',id});
 if(!q||!catalogActive245(q)||!is451(q))return false;
 const e=q.event,P=plan451(q,i),C=cfg451,R=T451.ev[e].res,tk=t451();
 if(!room451(P.hours))return false;
 const roll=P.p!=null?chance436(P.key,P.p).ok:true;
 const set=(prim)=>{q.choice=e+'_C0'+(i+1);q.outcome=q.choice+(prim?'_primary':'_alternative');q.committed=tk;q.k451=i;};
 const sched=(op)=>{q.status='scheduled';q.due=tk+1;q.hours=P.hours||0;q.op451=op;q.ok451=roll?1:0;};
 const done=()=>{q.status='resolved';q.finished=tk;};
 const p=q.person?living(q.person):null,pet=q.pet?pet451(q.pet):null;
 let text='';
 if(e==='E0105'){
  if(i===0){set(roll);sched('prep');text=R.prep;}
  else if(i===1){set(roll);done();text=defend451(q,'asis',roll);}
  else{set(true);done();z451().def.push({study:q.study,program:q.program,application:q.application,proj:q.proj,due:tk+C.defense.delay.months,n:0,late:1});text=R.delay;}
 }else if(e==='E0106'){
  if(i===0){set(roll);sched('show');text=R.show;}
  else if(i===1){set(roll);done();fx451(q,roll?C.boss.talk.ok:C.boss.talk.no);text=roll?R.talkOk:R.talkNo;}
  else{set(true);done();text=R.wait;}
 }else if(e==='E0107'){
  if(i===0){set(roll);sched('stay');text=R.stay;}
  else if(i===1){set(roll);done();fx451(q,roll?C.deadline.ask.ok:C.deadline.ask.no);text=roll?R.askOk:R.askNo;}
  else{set(true);done();fx451(q,C.deadline.part);text=R.part;}
 }else if(e==='E0108'){
  const t=task451(q.task);if(!liveTask451(t))return false;
  set(roll);done();t.e451=1;
  if(i===0){t.duration+=C.edits.more;text=R.more;}
  else if(i===1){t.duration+=C.edits.more;if(roll)t.offer47.fee=Math.round(t.offer47.fee*C.edits.pay.k);else fx451(q,{mood:-1});text=roll?R.payOk:R.payNo;}
  else{if(!roll)t.offer47.fee=Math.round(t.offer47.fee*C.edits.refuse.k);text=roll?R.refuseOk:R.refuseNo;}
 }else if(e==='E0109'){
  if(i===0){set(true);sched('club');text=R.go;}
  else if(i===1){set(true);done();fx451(q,{mood:1});text=R.watch;}
  else{set(true);done();text=R.skip;}
 }else if(e==='E0110'){
  const c=pet.care39??={strain:0,condition:100};
  if(i===0){const fee=vetFee451(pet);if(typeof spend231!=='function'||!spend231(fee,'Ветеринар · '+pet.name,'vet451:'+pet.id+':'+tk))return false;set(true);done();c.condition=Math.min(100,c.condition+C.pet.cond.vet);text=R.vet;}
  else if(i===1){set(roll);done();if(!roll){c.condition=Math.max(0,c.condition+C.pet.cond.wait);fx451(q,{mood:-1});}text=roll?R.waitOk:R.waitNo;}
  else{set(roll);done();c.condition=Math.max(0,Math.min(100,c.condition+(roll?C.pet.cond.askOk:C.pet.cond.ask)));text=roll?R.askOk:R.askNo;}
  (pet.notes??=[]).push((roll||i===0?'Приболел' +(pet.sex38==='f'?'а':'')+', поправил'+(pet.sex38==='f'?'ась':'ся'):'Долго болел'+(pet.sex38==='f'?'а':''))+' · '+s.year+'.');
 }else if(e==='E0111'){
  if(i===0){set(true);sched('train');text=R.train;}
  else if(i===1){set(roll);done();if(!roll)fx451(q,{mood:-1});text=roll?R.talkOk:R.talkNo;}
  else{set(true);done();fx451(q,{mood:-1});text=R.ignore;}
 }else if(e==='E0112'){
  const h=s.hobbies[q.hobby];
  if(i===0){set(true);sched('hobby');text=R.back;}
  else if(i===1){set(true);done();h.interest=Math.max(0,(h.interest||0)+C.hobby.drop.interest);const r=z451().hs[q.hobby];if(r)r.off=1;text=R.drop;}
  else{set(true);done();h.interest=Math.max(0,(h.interest||0)+C.hobby.later.interest);text=R.later;}
 }else if(e==='E0113'){
  if(i===0){set(true);done();rel(p,{trust:C.adult.hint.trust,affection:C.adult.hint.affection});remember(p,'Поддержали в решении: '+q.topic+'.');text=R.support;}
  else if(i===1){set(roll);done();if(roll){rel(p,{trust:1});remember(p,'Отговорили — и потом сказали спасибо.');}else{rel(p,{strain:3,affection:-1});remember(p,'Обида: не поддержали в важном решении.');}text=roll?R.stopOk:R.stopNo;}
  else{set(true);done();rel(p,{trust:1});text=R.self;}
 }else if(e==='E0114'){
  if(i===0){set(true);sched('grand');text=R.sit;}
  else if(i===1){set(roll);done();if(!roll){rel(p,{strain:1});}text=roll?R.otherOk:R.otherNo;}
  else{set(true);done();rel(p,{strain:2});text=R.no;}
 }
 log(ev451(e).title,text451(q,text),'События');save();render();return true;
}
function defend451(q,kind,ok){
 const C=cfg451.defense[kind],R=T451.ev.E0105.res;
 try{const t=path16().study;if(t)t.grades=clamp((t.grades||0)+(ok?C.ok:C.no));}catch(e){}
 if(ok)s.mood=clamp((s.mood||0)+1);
 q.def451=ok?1:0;
 return kind==='prep'?(ok?R.prepOk:R.prepNo):(ok?R.asisOk:R.asisNo);
}
function resolve451(q){
 if(q.status!=='scheduled'||q.due>t451())return;
 q.status='resolved';q.finished=t451();const hours=q.hours;q.hours=0;
 if(!valid451(q)){q.status='cancelled';log(ev451(q.event).title,T451.cancel,'События');return;}
 const C=cfg451,R=T451.ev[q.event].res,ok=!!q.ok451;let text='';
 if(q.op451==='prep'){text=defend451(q,'prep',ok);s.clock.fatigue=clamp((s.clock.fatigue||0)+2);}
 else if(q.op451==='show'){fx451(q,ok?C.boss.show.ok:C.boss.show.no);text=ok?R.showOk:R.showNo;}
 else if(q.op451==='stay'){fx451(q,ok?C.deadline.stay.ok:C.deadline.stay.no);text=ok?R.stayOk:R.stayNo;}
 else if(q.op451==='club'){
  const m=club451(q.club),cf=clubsCatalog19[m.type];m.sessions=(m.sessions||0)+C.club.sessions;
  if(cf?.hobby){const h=s.hobbies[cf.hobby]??={interest:50,sessions:0};h.skill=Math.min(100,(h.skill||0)+C.club.skill);}
  for(const slot of m.roster||[]){const p=slot.personId?living(slot.personId):null;if(p)rel(p,{affection:C.club.warm});}
  fx451(q,{mood:C.club.mood});text=R.done;
 }
 else if(q.op451==='train'){const p=pet451(q.pet);if(p)p.training38=(p.training38||0)+1;text=R.trainDone;}
 else if(q.op451==='hobby'){const h=s.hobbies[q.hobby];h.sessions=(h.sessions||0)+1;h.interest=Math.min(100,(h.interest||0)+C.hobby.back.interest);fx451(q,{mood:C.hobby.back.mood});text=R.backDone;}
 else if(q.op451==='grand'){
  const p=living(q.person);rel(p,{affection:2,trust:1});
  for(const k of grandkids451(p))rel(k,{affection:3});
  remember(p,'Посидели с внуками на выходных.');s.clock.fatigue=clamp((s.clock.fatigue||0)+2);text=R.sitDone;
 }
 if(hours)s.clock.fatigue=clamp((s.clock.fatigue||0)+1);
 log(ev451(q.event).title,text451(q,text),'События');
}

// ---------- Увлечения: учёт занятий, интерес гаснет ----------
function hobbyTrack451(){
 const z=z451(),tk=t451(),C=cfg451.hobby;
 for(const [k,h] of Object.entries(s.hobbies||{})){
  const n=h.sessions||0,r=z.hs[k];
  if(!r){z.hs[k]={n,t:tk};continue;}
  if(n>r.n){r.n=n;r.t=tk;delete r.ask;delete r.off;continue;}
  if(tk-r.t>=C.idle&&(h.interest||0)>C.floor)h.interest=Math.max(C.floor,(h.interest||0)-C.decay);
 }
}
function idleHobby451(months,forEvent){
 const z=s.ev451,C=cfg451.hobby,tk=t451();if(!z)return null;
 const ks=Object.keys(s.hobbies||{}).filter(k=>{const h=s.hobbies[k],r=z.hs?.[k];
  return r&&!r.off&&(!forEvent||r.ask==null)&&(h.sessions||0)>=C.minSessions&&(h.interest||0)>=C.minInterest&&tk-r.t>=months;});
 return pick451(ks,'idle|'+months+'|'+Math.floor(tk/6));
}

// ---------- Просьба одолжить (344) ----------
function loanMonth451(){
 const z=z451(),tk=t451(),C=cfg451.loan;
 if(typeof on344!=='function'||!on344()||typeof st344!=='function'||s.age<18||tk-z.loan<C.gap)return;
 if(h451('loan|'+tk)>=C.p*scale451('money344'))return;
 const st=st344();if(st.req?.st==='open')return;
 const P=typeof currentPartner==='function'?currentPartner():null;
 const cands=[...(P&&!together344(P)?[P]:[]),...s.people.filter(p=>catalogFriend245(p))].filter(p=>p.age>=18&&(st.asked?.[p.id]==null||tk-st.asked[p.id]>=C344.loan.ask.again));
 const list=cands.filter(p=>!loanWhy344('player',p,askAmt344(p)));
 const p=pick451(list,'loanp|'+tk);if(!p)return;
 const amt=askAmt344(p),n=amt>needOf344(p)*1.5?12:6,why=pick451(T451.loan.why,'loanw|'+tk);
 st.req={id:'req344-'+tk+'-'+p.id,pid:p.id,amt,n,t:tk,until:tk+C344.loan.ask.term,st:'open',cc:s.country,why451:why};
 st.lastAsk=tk;st.asked[p.id]=tk;z.loan=tk;
 log(T451.loan.title+' · '+p.name,fill451(T451.loan.rec,{N:p.name,why}),'Деньги');
}

// ---------- Месяц ----------
function month451(){
 const z=z451(),tk=t451(),f=catalogState245();
 hobbyTrack451();
 // Защита, на которую не ответили, — как есть.
 for(const q of f.events)if(q.e451&&q.event==='E0105'&&q.status==='expired'&&!q.done451){q.done451=1;q.choice='E0105_C02';q.committed=tk;const t=defend451(q,'asis',chance436('451|E0105|auto|'+q.id,defP451(q,'asis')).ok);log(ev451('E0105').title,T451.ev.E0105.res.auto+' '+t,'События');}
 try{loanMonth451();}catch(e){console.error(e);}
 if(!catalogAvailable245())return;
 const offered=()=>f.events.some(q=>q.status==='offered');
 // Защита после проекта E0001.
 for(const d of z.def.slice()){
  if(d.due>tk)continue;
  const b={study:d.study,program:d.program,application:d.application,proj:d.proj,e451:1,d451:T451.ev.E0105.text};
  if(!valid451({event:'E0105',country:s.country,city:residenceCity(),...b})){z.def.splice(z.def.indexOf(d),1);continue;}
  if(!offered()){f.cooldowns.E0105=-100;if(catalogOffer245('E0105',b)){z.def.splice(z.def.indexOf(d),1);continue;}}
  d.n=(d.n||0)+1;
  if(d.n>cfg451.defense.tries){z.def.splice(z.def.indexOf(d),1);const q={id:'auto451',event:'E0105'};const t=defend451(q,'asis',chance436('451|E0105|late|'+d.proj+'|'+tk,defP451(q,'asis')).ok);log(ev451('E0105').title,T451.ev.E0105.res.auto+' '+t,'Учёба');}
 }
 if(offered())return;
 const order=cfg451.order.slice().sort((a,b)=>h451('o|'+tk+'|'+a)-h451('o|'+tk+'|'+b));
 for(const id of order){
  if(tk-(f.cooldowns[id]??-100)<(cfg451.cooldown[id]||12))continue;
  if(h451('p|'+id+'|'+tk)>=(cfg451.p[id]||0)*scale451(id==='E0106'||id==='E0107'||id==='E0113'||id==='E0114'?'catalog246':'catalog245'))continue;
  const b=bind451(id);if(!b)continue;
  b.e451=1;b.d451=text451(b,T451.ev[id].text);
  if(catalogOffer245(id,b)){if(id==='E0112')z.hs[b.hobby].ask=tk;break;}
 }
}

// ---------- Обёртки ----------
if(B451.catalogValid245)catalogValid245=function(q,...a){
 if(on451()&&is451(q))return valid451(q);
 return B451.catalogValid245.call(this,q,...a);
};
if(B451.catalogMonth245)catalogMonth245=function(...a){
 const ran=on451()&&catalogState245().lastMonth===t451();
 const r=B451.catalogMonth245.apply(this,a);
 if(on451()&&!ran&&s&&!s.dead)try{month451();}catch(e){console.error(e);}
 return r;
};
if(B451.catalogResolve245)catalogResolve245=function(q,...a){
 if(on451()&&is451(q))return resolve451(q);
 const proj=on451()&&q&&q.event==='E0001'&&q.operation==='studyProject'&&q.status==='scheduled'&&q.due<=t451();
 const r=B451.catalogResolve245.call(this,q,...a);
 if(proj)try{
  const t=path16().study,last=(t?.projects246||[]).slice(-1)[0];
  if(last&&last.event===q.id)z451().def.push({study:t.id,program:q.program,application:q.application,proj:q.id,due:t451()+cfg451.defense.wait,n:0});
 }catch(e){console.error(e);}
 return r;
};
if(B451.catalogChoice245)catalogChoice245=function(id,...a){
 const q=on451()?catalogState245().events.find(x=>x.id===id):null;
 // Прямой вызов (стенд, старый код): вариант данных → свой вариант 451 тем же исходом, что кнопка.
 if(q&&is451(q)){const n=Number(String(a[0]).slice(-2));return n>=1?do451(id,n-1):false;}
 return B451.catalogChoice245.call(this,id,...a);
};
if(B451.openDecision24)openDecision24=function(kind,id,...a){
 if(on451()&&kind==='catalog245'){
  const q=decisionRecord24({kind,id});
  if(q&&is451(q)&&catalogActive245(q))return menu451(id);
 }
 return B451.openDecision24.call(this,kind,id,...a);
};
if(B451.log)log=function(title,text,...rest){
 if(on451())try{
  const ref=rest[2]&&typeof rest[2]==='object'?rest[2]:null;
  if(ref?.kind==='catalog245'&&s?.catalog245){const q=s.catalog245.events.find(x=>x.id===ref.id);if(is451(q)&&q.d451)text=q.d451;}
 }catch(e){console.error(e);}
 return B451.log.call(this,title,text,...rest);
};
// Окно просьбы 344 — с причиной.
if(B451.card344)card344=function(kind,title,text,...rest){
 try{if(on451()&&kind==='loanReq344'){const q=typeof reqOpen344==='function'?reqOpen344():null;if(q?.why451)text=fill451(T451.loan.lead,{why:q.why451})+' '+text;}}catch(e){console.error(e);}
 return B451.card344.call(this,kind,title,text,...rest);
};
// Мысль 277.1: давно не брались за увлечение.
if(B451.candidateList2771)candidateList2771=function(...a){
 const out=B451.candidateList2771.apply(this,a);
 try{
  if(on451()&&Array.isArray(out)&&s.ev451&&s.age>=14){
   const k=idleHobby451(cfg451.hobby.thought,false);
   if(k)out.push({src:'hob451',key:'hob451:'+k,w:1,make:()=>({hobby:k,text:fill451(pick451(T451.th.hob,'th|'+k+'|'+t451()),{hobby:hobbyName451(k)})})});
  }
 }catch(e){console.error(e);}
 return out;
};
if(B451.still2771)still2771=function(cur,...a){
 if(cur?.src!=='hob451')return B451.still2771.call(this,cur,...a);
 try{const r=s.ev451?.hs?.[cur.hobby],h=s.hobbies?.[cur.hobby];return on451()&&!!r&&!!h&&!r.off&&t451()-r.t>=cfg451.hobby.thought;}catch(e){return false;}
};
if(B451.acts2771)acts2771=function(cur,...a){
 if(cur?.src!=='hob451')return B451.acts2771.call(this,cur,...a);
 return typeof hobbyMenu==='function'?[{label:T451.th.act,fn:()=>{try{if(typeof answered27536==='function')answered27536(cur);}catch(e){}hobbyMenu();}}]:[];
};
// Продолжения 352: события 451 — известные (своих сцен нет), а не «сироты».
if(typeof catKnown352==='function'){const k352=catKnown352;catKnown352=function(id,...a){return (on451()&&IDS451.includes(id))||k352.call(this,id,...a);};}
