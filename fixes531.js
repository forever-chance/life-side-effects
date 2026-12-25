'use strict';
// 531 «Сверка №32: хвосты» (числа и тексты — fixes531-data.js, окно очереди — fixes531-win.js). Найденное прежними
// сверками и ревью (BACKLOG «В сверки» после 479–487 и 493–519):
//  1. Переезд семьи 275.29 (beginFamilyMove17 → completeFamilyMove17) брал всех «Мать»/«Отец» в стране: разведённый
//     второй родитель, родитель под стражей и родитель на заработках 410 уезжали и платили. Теперь — как 502 сделала для
//     своих переездов (withGroup502), но для всех путей: внешняя обёртка beginFamilyMove на время вызова прячет тех, кто
//     не живёт одной семьёй с затеявшим переезд (out531): при разводе родителей (separation132, childhood131) — второго
//     из пары, кто бы ни переезжал; под стражей (jail90); на заработках (episode410); младших братьев и сестёр, у которых
//     в bio27.parents нет того, кто переезжает. Состав переезда (m.participants) и плательщики фиксируются при начале —
//     completeFamilyMove17 (и 275.90 «ребёнок с теми, с кем жил, остаётся») видят уже правильную группу.
//  2. Пункты «Ожидают ответа», которые дописаны в decisionItems24 после фильтров отсрочки (quick-dismiss59, notices270),
//     по «×» не прятались: отсрочка писалась в s.notices59.snoozed, а пункт возвращался. Общий фильтр snoozed270 — внешней
//     обёрткой decisionItems24 (до неё в цепочке — все прежние обёртки; после неё — только файлы без пунктов).
//  3. 377: прогноз «Финансов» — «Имя умер/умерла» вместо «Имя больше нет» (правило 516).
//  4. 331: ось eco Кореи — cfg531.ecoKr (было 0 при одной из самых строгих систем сортировки).
//  5. 499: у «Погулять с собакой вместе» и «Свидание: прогулка с собакой» — подсказка согласия, как у других встреч
//     (27310 не находил эти виды: они неперечисляемые свойства meetingKinds53).
//  6. 513: дети, ушедшие ко второму родителю на время срока (дело 275.81 how 'jail513'), после выхода — окно «Забрать
//     детей · Имя»: договориться (согласие = исход, chance436) или суд (spend231 = кнопка, решение = исход), или
//     оставить пока; вернуть — прежний applyBack498.
//  7. 520: отпуск по уходу кончается раньше, если человек, за кем ухаживали, умер или поправился (потребность ниже
//     порога отпуска): запись, работа возвращается в начале следующего месяца (begin302), прогноз видит это заранее
//     (обёртки leaveNow302 и leaveCare520 — одна проверка stopped531).
//  9. «Люди» при отрисовке писали в s (archived27527 → circleScopes48 → company18() заводил компанию работы, тратил
//     Math.random): на время отрисовки списка людей company18 только читает.
// Под navigator.webdriver всё, что меняет ход жизни, — только с window.__fix531On (без флага s побайтово как без файла).
// Отрисовка не пишет в s, Math.random игры не тратится (h2752, chance436), верхних let/var нет.
const B531={};
for(const k of ['beginFamilyMove','decisionItems24','meetingList255','begin302','leaveNow302','leaveCare520','autonomousMonth',
 'transformLife274','familyRelationGroups166','contactResults64','npcCard'])B531[k]=typeof window[k]==='function'?window[k]:null;
const C531=cfg531;
function lab531(){try{return !(typeof navigator!=='undefined'&&navigator.webdriver)||!!window.__fix531On;}catch(e){return true;}}
function on531(){return typeof s!=='undefined'&&!!s&&!s.dead&&!!s.clock&&lab531();}
function t531(){return s?.clock?.ticks??0;}
function fin531(v,d=0){v=Number(v);return Number.isFinite(v)?v:d;}
function money531(v){return typeof money==='function'?money(v):String(Math.round(v));}
function given531(p){let n='';try{n=typeof given27536==='function'?given27536(p):'';}catch(e){n='';}return n||String(p?.name||'').split(' ')[0]||'';}
function fill531(t,o={},g={}){
 return String(t??'')
  .replace(/\[([^\[\]|]*)\|([^\[\]|]*)\]/g,(_,a,b)=>s?.gender==='f'?b:a)
  .replace(/<([^<>|]*)\|([^<>|]*)>/g,(_,a,b)=>g.k==='f'?b:a)
  .replace(/\{([^{}|]*)\|([^{}|]*)\}/g,(_,a,b)=>g.e==='f'?b:a)
  .replace(/\{([A-Za-z]+)\}/g,(m,k)=>o[k]!=null?String(o[k]):m);
}
function rec531(title,text,tag,must){
 const head=s.log?.[0],on=typeof ctx277!=='undefined'&&Array.isArray(ctx277);
 if(on)ctx277.push('fix531');
 try{log(title,text,tag||'Семья',!!must);}catch(e){console.error(e);}
 finally{if(on){const i=ctx277.lastIndexOf('fix531');if(i>=0)ctx277.splice(i,1);}}
 return !!s.log?.length&&s.log[0]!==head;
}
function st531(){return s.fix531??={v:531,kb:{}};}

// ======================= 1. Переезд семьи — только своя семья =======================
function jail531(p){try{return typeof jail90==='function'&&!!jail90(p);}catch(e){return false;}}
function abroad531(p){try{return typeof episode410==='function'&&!!episode410(p,t531());}catch(e){return false;}}
function out531(P){
 if(!P||!s)return [];
 const f=s.family17||{},sep=new Set([f.separation132?.otherParentId,f.childhood131?.otherParentId].filter(Boolean));
 // Родители героя в разводе: если переезжает один из пары — второй не едет (и наоборот).
 const split=sep.size>0;
 return (s.people||[]).filter(p=>p&&p.alive!==false&&p!==P&&p.country===P.country&&(
  ['Мать','Отец'].includes(p.role)&&(split&&(sep.has(p.id)||sep.has(P.id))||jail531(p)||abroad531(p))||
  ['Брат','Сестра'].includes(p.role)&&fin531(p.age,99)<18&&Array.isArray(p.bio27?.parents)&&p.bio27.parents.length>0&&!p.bio27.parents.includes(P.id)));
}
window.out531=out531;
if(B531.beginFamilyMove)beginFamilyMove=function(parent,country,...a){
 if(!on531()||!parent)return B531.beginFamilyMove.call(this,parent,country,...a);
 const hid=out531(parent),keep=hid.map(p=>p.role);
 try{for(const p of hid)p.role=p.role+'\u00b7531';return B531.beginFamilyMove.call(this,parent,country,...a);}
 finally{hid.forEach((p,i)=>{p.role=keep[i];});}
};

// ======================= 2. «×» у поздних пунктов =======================
if(B531.decisionItems24)decisionItems24=function(...a){
 const list=B531.decisionItems24.apply(this,a);
 if(!on531()||!Array.isArray(list)||typeof snoozed270!=='function')return list;
 try{return list.filter(i=>!(i&&i.ref&&snoozed270(i.ref,i.q)));}catch(e){console.error(e);return list;}
};

// ======================= 3. 377: «умер/умерла» =======================
try{
 if(typeof T377==='object'&&T377?.why){
  const g0=T377.why.gone,n0=T377.why.goneN;
  Object.defineProperty(T377.why,'gone',{configurable:true,enumerable:true,get(){return lab531()?T531.gone:g0;}});
  Object.defineProperty(T377.why,'goneN',{configurable:true,enumerable:true,get(){return lab531()?T531.goneN:n0;}});
 }
}catch(e){console.error(e);}

// ======================= 4. 331: ось eco Кореи =======================
try{
 const R=typeof country331==='object'?country331?.kr?.ax:null;
 if(R){const e0=R.eco;Object.defineProperty(R,'eco',{configurable:true,enumerable:true,get(){return lab531()?C531.ecoKr:e0;}});}
}catch(e){console.error(e);}

// ======================= 5. 499: подсказка согласия у встреч с собакой =======================
function dogKinds531(){
 const out=[];
 for(const k of ['dog499','dogDate499'])if(typeof meetingKinds53==='object'&&meetingKinds53&&meetingKinds53[k])out.push([k,meetingKinds53[k]]);
 return out;
}
if(B531.meetingList255)meetingList255=function(id,romantic,...r){
 const p=typeof living==='function'?living(id):null,K=dogKinds531();
 if(!on531()||!p||!K.length||typeof meetAccept27310!=='function')return B531.meetingList255.call(this,id,romantic,...r);
 const old=show;
 const mine=function(title,text,opts,...x){
  show=old;
  try{
   if(Array.isArray(opts))opts=opts.map(o=>{
    if(!o||o.disabled)return o;
    const lab=typeof lab27310==='function'?lab27310(o):String(o.label||'');
    const hit=K.find(([,cfg])=>cfg.name===lab);if(!hit)return o;
    if(/около \d|— \d+%/.test(String(o.hint||'')))return o;
    const pr=meetAccept27310(p,hit[1]);if(!Number.isFinite(pr))return o;
    const add=typeof fill27310==='function'?fill27310(T27310.meetChance,{P:pct27310(pr)}):'согласие около '+Math.round(pr*100)+'%';
    return {...o,hint:[o.hint,add].filter(Boolean).join(' · ')};
   });
  }catch(e){console.error(e);}
  return old.call(this,title,text,opts,...x);
 };
 show=mine;
 try{return B531.meetingList255.call(this,id,romantic,...r);}finally{if(show===mine)show=old;}
};

// ======================= 6. 513: забрать детей после срока =======================
function backCases531(){
 const C=s?.div27581?.c;if(!C)return [];
 const out=[];
 for(const id of Object.keys(C)){
  const c=C[id];if(!c||c.how!=='jail513'||c.w!==id||c.st!=='done')continue;
  const E=(s.people||[]).find(p=>p&&p.id===id&&p.alive!==false);if(!E)continue;
  const kids=(c.kids||[]).map(k=>(s.people||[]).find(p=>p&&p.id===k)).filter(k=>k&&k.alive!==false&&fin531(k.age,99)<18);
  if(kids.length)out.push({id,c,E,kids});
 }
 return out;
}
function freeNow531(){
 // Вы на свободе: нет идущего срока 513 и прежнего заключения 94.
 try{if(typeof courtCustody94==='function'&&courtCustody94())return false;}catch(e){}
 return !(s.justice91?.cases94||[]).some(q=>q&&q.status==='convicted'&&q.sentence?.kind==='custody'&&q.sentence.starts<=t531()&&t531()<q.sentence.ends);
}
function released531(){
 // Окно «На свободе» 513 уже было (st513().out) — значит, срок позади.
 const O=s.grey513?.out;return !!O&&Object.keys(O).length>0;
}
function queued531(){return !!s&&((s.pending||[]).some(q=>q&&q.type==='kids531')||(s.director277?.g?.held||[]).some(h=>(h?.q||h)?.type==='kids531'));}
function backMonth531(){
 if(!released531()||!freeNow531()||queued531()||(s.pending||[]).length)return;
 const z=st531(),T=t531();
 for(const B of backCases531()){
  const k=z.kb[B.id];
  if(k&&(k.st==='done'||T<fin531(k.next)))continue;
  z.kb[B.id]={st:'open',t:T,next:T+C531.back.wait};
  s.pending.push({type:'kids531',e:B.id,t:T});
  return;
 }
}
function agreeP531(E){
 let x=.5;try{x=typeof agreeChance27581==='function'?agreeChance27581(E):.5;}catch(e){}
 return Math.max(.05,Math.min(C531.back.agreeMax,x+C531.back.agree));
}
function courtP531(B){
 let x=.5;try{x=typeof courtChance27581==='function'?courtChance27581(B.E,B.c):.5;}catch(e){}
 return Math.max(C531.back.courtMin,Math.min(.95,x-C531.back.record));
}
function courtFee531(){try{return typeof courtFee27581==='function'?courtFee27581():Math.round(c().cost*.05);}catch(e){return 0;}}
function names531(list){return list.map(given531).join(' и ');}
function backWin531(q){
 const done=()=>{if(s.pending[0]===q)s.pending.shift();};
 const skip=()=>{done();try{save();}catch(e){}if(s.pending.length)return resolvePending();if(!$('#modal').open&&typeof settleChoice==='function'){window.__gateRestore277=1;try{settleChoice();}finally{window.__gateRestore277=0;}return;}render();};
 if(!on531())return skip();
 const B=backCases531().find(x=>x.id===q.e);if(!B||!freeNow531())return skip();
 const z=st531(),W=T531.back,E=B.E,g={e:E.gender,k:B.kids.length===1?B.kids[0].gender:'m'};
 const one=B.kids.length===1,o={N:E.name,C:names531(B.kids),R:W.role[E.gender==='f'?'f':'m'],Q:W.to[E.gender==='f'?'f':'m']};
 const T=t531(),again=T+C531.back.retry,D=typeof since436==='function'?since436(again):'';
 const fin=(ok,how)=>{
  z.kb[B.id]={st:ok?'done':'no',t:T,next:ok?T:again};
  if(ok){
   for(const k of B.kids){try{if(typeof applyBack498==='function')applyBack498(k,E);}catch(e){console.error(e);}}
   const cs=s.div27581?.c?.[B.id];if(cs)cs.how='back531';
   rec531(fill531(W.recT,o,g),fill531(how==='court'?W.recCourt:(one?W.recOne:W.rec),o,g),'Семья');
  }else if(how==='stay')rec531(fill531(W.recNoT,o,g),fill531(W.recStay,o,g),'Семья');
  else rec531(fill531(W.recNoT,o,g),fill531(how==='court'?W.recCourtNo:W.recNo,{...o,D},g),'Семья');
 };
 const pA=agreeP531(E),pC=courtP531(B),fee=courtFee531();
 const opts=[];
 if(typeof chanceOpt436==='function'){
  opts.push(chanceOpt436(fill531(W.agree,o,g),'531|back|agree|'+B.id+'|'+q.t,pA,ok=>{done();fin(ok,'agree');try{save();}catch(e){}render();},{word:W.agreeWord}));
  const why=typeof canPay231==='function'?'':((s.cash||0)<fee?W.noMoney:'');
  const co=chanceOpt436(fill531(W.court,{M:money531(fee)}),'531|back|court|'+B.id+'|'+q.t,pC,ok=>{
   if(fee>0&&typeof spend231==='function'&&!spend231(fee,'Суд о детях'))return;
   done();fin(ok,'court');try{save();}catch(e){}render();
  },{word:W.courtWord,why});
  opts.push(co);
 }
 opts.push({label:fill531(one?W.stayOne:W.stay,o,g),hint:fill531(W.stayHint,{D}),noTry351:true,fn:()=>{done();fin(false,'stay');try{save();}catch(e){}render();}});
 show(fill531(W.head,o,g),fill531(one?W.textOne:W.text,o,g),opts);
}
window.openWin531=backWin531;
// Окно «Забрать детей» — семейное: семейные окна других сборок его ждут (cfg478.fam), как care520.
try{if(typeof cfg478!=='undefined'&&cfg478.fam instanceof RegExp&&!/kids531/.test(cfg478.fam.source))cfg478.fam=new RegExp(cfg478.fam.source.replace(/\)\$$/,'|kids531)$'));}catch(e){console.error(e);}
if(B531.autonomousMonth)autonomousMonth=function(...a){
 const out=B531.autonomousMonth.apply(this,a);
 try{if(on531())backMonth531();}catch(e){console.error(e);}
 return out;
};

// ======================= 7. 520: отпуск по уходу кончается раньше =======================
// Отпуск по уходу «остановлен»: тот, за кем ухаживаете, умер или поправился. Работа возвращается с ближайшего месяца
// после начала отпуска (begin302 его снимет), прогноз видит это тем же правилом.
function stopped531(L){
 if(!L||!L.care520||!L.care520.pid||!on531())return null;
 const p=(s.people||[]).find(x=>x&&x.id===L.care520.pid);
 if(!p||p.alive===false)return {why:'dead',p};
 let need=99;try{need=typeof needOf520==='function'?needOf520(p):99;}catch(e){need=99;}
 const lim=typeof cfg520==='object'?fin531(cfg520?.leave?.need,2):2;
 return need<lim?{why:'well',p}:null;
}
if(B531.leaveNow302)leaveNow302=function(t,...a){
 const r=B531.leaveNow302.call(this,t,...a);
 try{if(r){const L=s?.hours302?.leave;if(L&&t>=L.from+1&&stopped531(L))return false;}}catch(e){}
 return r;
};
if(B531.leaveCare520)leaveCare520=function(t,...a){
 const c=B531.leaveCare520.call(this,t,...a);
 try{if(c){const L=s?.hours302?.leave;if(L&&L.care520===c&&t>=L.from+1&&stopped531(L))return null;}}catch(e){}
 return c;
};
if(B531.begin302)begin302=function(...a){
 try{
  const z=s?.hours302,L=z?.leave,t=t531();
  if(on531()&&L&&L.care520&&z.tick!==t&&t>=L.from+1&&t<L.from+L.n&&s.job&&typeof co302==='function'&&L.co===co302(s.job)){
   const st=stopped531(L);
   if(st){
    z.leave=null;
    const H=typeof cur302==='function'?cur302():40,W=typeof salM520==='function'?money531(salM520()):'';
    try{log(T531.careEnd.title,fill531(T531.careEnd[st.why],{N:st.p?.name||'',H,W},{e:st.p?.gender}),'Работа');}catch(e){console.error(e);}
   }
  }
 }catch(e){console.error(e);}
 return B531.begin302 ? B531.begin302.apply(this,a) : undefined;
};

// ======================= 9. «Люди»: отрисовка не пишет в s =======================
// archived27527 (275.27) через circleScopes48 зовёт company18(), а та при первом обращении заводит компанию работы
// (id16, Math.random) — на экране «Людей». На время отрисовки списка людей company18 только читает: компании ещё нет —
// круга работы тоже нет (заведёт её ход месяца, как и прежде).
function readOnly531(fn,self,args){
 if(typeof company18!=='function')return fn.apply(self,args);
 const keep=company18;
 company18=function(...x){return s?.job&&!s.job.company18?null:keep.apply(this,x);};
 try{return fn.apply(self,args);}finally{company18=keep;}
}
for(const k of ['familyRelationGroups166','contactResults64']){
 if(B531[k])window[k]=function(...a){return on531()?readOnly531(B531[k],this,a):B531[k].apply(this,a);};
}

// Продолжение 274 снимает s.fix531.
if(B531.transformLife274)transformLife274=function(F,O,...rest){
 const out=B531.transformLife274.call(this,F,O,...rest);
 try{if(F&&F!==O)delete F.fix531;}catch(e){console.error(e);}
 return out;
};
