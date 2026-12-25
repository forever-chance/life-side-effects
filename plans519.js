'use strict';
// Сборка 519 «Свои планы — отдельно» (просьба владелицы: «свой план давай помечать или прибивать сверху отдельно в
// ожидают ответа»; «и где этот план в целях»). Планы 385/412/484 — не решения, которых ждут: герой выполнит их сам.
// 1. «Ожидают ответа»: блок «Свои планы» сверху, в число панели и полосы планы не идут.
// 2. «×» у плана не работал: пункты plans385/412/484 дописываются снаружи фильтров отсрочки (quick-dismiss59,
//    notices270), отсрочка писалась, а пункт возвращался. Теперь «Свернуть» прячет (не дольше 3 мес. и не позже чем за
//    месяц до шага), «Отменить план» — тот же путь, что в окне плана.
// 3. «Цели»: раздел «Свои планы» в окне и строки в блоке профиля.
// 4. «Почему» в окне плана — откуда он взялся: цель, давняя мысль или без цели.
// Только экран: отрисовка не пишет в s, Math.random не тратится. Под webdriver — с window.__fix519On.

const KINDS519={
 plan385:{rd:()=>typeof rd385==='function'?rd385()?.plan:null,items:()=>typeof item385==='function'?item385():[],T:()=>typeof T385==='object'?T385:null,menu:'planMenu385'},
 plan412:{rd:()=>typeof rd412==='function'?rd412()?.plan:null,items:()=>typeof item412==='function'?item412():[],T:()=>typeof T412==='object'?T412:null,menu:'planMenu412'},
 plan484:{rd:()=>typeof rd484==='function'?rd484()?.plan:null,items:()=>typeof item484==='function'?item484():[],T:()=>typeof T484==='object'?T484:null,menu:'planMenu484'}
};
const B519={};
for(const k of ['decisionItems24','groupedActions','stripWaitingRow270','summary272','decisionsMenu24','goalsMenu296','goalsHTML296','snoozeUntil270','autonomousMonth'])
 B519[k]=typeof window[k]==='function'?window[k]:null;

// ---------- помощники ----------
function on519(){
 if(!s||s.dead||!s.clock)return false;
 try{if(navigator.webdriver&&!window.__fix519On)return false;}catch(e){}
 return true;
}
function fill519(t,o={}){return String(t??'').replace(/\{([A-Z])\}/g,(m,k)=>o[k]??'');}
function esc519(x){return typeof esc==='function'?esc(x):String(x??'');}
function date519(t){return typeof dIn385==='function'?dIn385(t):'';}
function left519(at){const n=Number(at)-(s.clock?.ticks??0);return n>0?fill519(T519.in,{N:n}):T519.now;}
function isPlan519(i){return !!(i?.ref&&KINDS519[i.ref.kind]);}
function folded519(kind,id){return (s?.notices59?.snoozed?.[kind+':'+id]??-1)>(s?.clock?.ticks??0);}
// Живые планы (свёрнутые — тоже): только чтение.
function list519(){
 const out=[];
 if(!s||s.dead)return out;
 for(const [kind,K] of Object.entries(KINDS519)){
  try{
   const i=K.items()[0],pl=K.rd(),T=K.T();
   if(!i||!pl||!T||pl.id!==i.ref.id)continue;
   const pre=String(T.item||'').replace('{X}',''),title=String(i.title||'');
   out.push({kind,id:pl.id,at:i.expires,title,X:pre&&title.startsWith(pre)?title.slice(pre.length):title,pl,T});
  }catch(e){console.error(e);}
 }
 return out;
}
// «Что именно» — одной строкой, как в окне плана.
function what519(p){
 const pl=p.pl,x=pl.x||{};
 try{
  if(p.kind==='plan385')return pl.k==='biz'?'«'+x.name+'» · '+x.label:pl.k==='study'?x.label:pl.k==='together'?x.name:x.q&&typeof homeDesc385==='function'?homeDesc385(x.q):x.city||'';
  if(p.kind==='plan412')return pl.k==='travel'?fill519(T412.tripX,{C:x.city,N:x.days}):pl.k==='hobby'?x.name:pl.k==='language'?(x.mode==='course'?T412.langCourse:T412.langPractice)
   :pl.k==='pet'?((T412.petKinds[x.kind]||x.kind)+' '+(T412.petSrc[x.src]||'')).trim():pl.k==='quit'?quitX412(x):pl.k==='work'?x.name+' · '+(x.mode==='refresh'?T412.workRefresh:T412.workPractice):x.name||'';
  return pl.city+(pl.cc&&pl.cc!==s.country?', '+(countries[pl.cc]?.name||pl.cc):'');
 }catch(e){return '';}
}
function line519(p){const w=what519(p);return [p.X,date519(p.at),w&&w!==p.X?w:''].filter(Boolean).join(' · ');}

// ---------- «Почему»: откуда план ----------
function goalFor519(kind,pl){
 const g=typeof active296==='function'?active296():[],x=pl.x||{};
 if(kind==='plan385'){
  const want={study:'work',together:'together',home:'home',biz:'business'}[pl.k];
  return g.find(q=>q.kind===want&&(want!=='together'||!x.pid||!q.ctx?.pid||q.ctx.pid===x.pid))||null;
 }
 if(kind==='plan484')return g.find(q=>q.kind==='see342'&&(!x.pid||q.ctx?.pid===x.pid))||null;
 const want={travel:'travel',hobby:'hobby',language:'language',pet:'pet',see:'see342',work:'work',kids:'kids'}[pl.k];
 return g.find(q=>q.kind===want&&(want!=='language'||!x.lang||q.ctx?.lang===x.lang)&&(want!=='see342'||!x.pid||q.ctx?.pid===x.pid))||null;
}
function fromGoal519(g){let n='';try{n=name296(g);}catch(e){}return n?fill519(T519.why.fromGoal,{G:n}):T519.why.goal;}
// null — в окне остаётся своя строка (переезд ради принятого места, пара 482: там уже сказано, с чего всё началось).
function why519(kind,pl){
 const W=T519.why;
 if(kind==='plan484'){if(pl.w!=='goal')return null;const g=goalFor519(kind,pl);return g?fromGoal519(g):W.goal;}
 if(pl.w==='couple')return null;
 let src=pl.w;const school=kind==='plan385'&&(src==='school'||!src&&pl.k==='study'&&Number(s.age)<18);
 if(school){let w=null;try{w=want385('study');}catch(e){}src=w||'school';}
 let out;
 if(src==='goal'){const g=goalFor519(kind,pl);out=g?fromGoal519(g):W.goal;}
 else if(src==='pat')out=W.pat;
 else out=src==='school'?W.school:W.none;
 if(school&&src!=='school')out+=' '+W.schoolSoon;
 const T=KINDS519[kind].T(),top=pl.top&&T?.why?.[pl.top];
 return top?out+' '+top:out;
}

// ---------- отсрочка ----------
// Свёрнутый план возвращается не позже чем за месяц до шага (как прочие пункты со сроком).
if(B519.snoozeUntil270)snoozeUntil270=function(ref,q,item,...r){
 if(on519()&&!item&&KINDS519[ref?.kind]){const p=list519().find(p=>p.kind===ref.kind&&p.id===ref.id);if(p)item={expires:p.at};}
 return B519.snoozeUntil270.call(this,ref,q,item,...r);
};
// План выполнен или отменён — отсрочка снимается, чтобы не спрятать следующий.
function sweep519(){
 const z=s?.notices59?.snoozed;if(!z)return;
 const keys=Object.keys(z).filter(k=>/^(plan385|plan412|plan484):/.test(k));
 if(!keys.length)return;
 const live=new Set(list519().map(p=>p.kind+':'+p.id));
 for(const k of keys)if(!live.has(k)){delete z[k];delete z[k.split(':')[0]];}
}
if(B519.autonomousMonth)autonomousMonth=function(...a){
 const out=B519.autonomousMonth.apply(this,a);
 try{if(on519())sweep519();}catch(e){console.error(e);}
 return out;
};
if(B519.decisionItems24)decisionItems24=function(...a){
 const list=B519.decisionItems24.apply(this,a);
 if(!Array.isArray(list)||!on519())return list;
 return list.filter(i=>!(isPlan519(i)&&folded519(i.ref.kind,i.ref.id)));
};

// ---------- окно плана: «Почему» и отмена ----------
for(const [kind,K] of Object.entries(KINDS519)){
 const b=typeof window[K.menu]==='function'?window[K.menu]:null;if(!b)continue;
 window[K.menu]=function(id,...r){
  const pl=K.rd();
  if(!on519()||!pl||pl.id!==id)return b.call(this,id,...r);
  const sh=show;
  show=function(title,text,opts,...rest){
   show=sh;
   try{
    const T=K.T(),why=why519(kind,pl);
    if(Array.isArray(opts))opts=opts.map(o=>o&&o.label===T.cancel?{...o,fn:()=>{o.fn();sweep519();save();render();}}:o);
    if(why&&typeof nextCard273!=='undefined'&&nextCard273&&typeof nextCard273.build==='function'){
     const bd=nextCard273.build;
     nextCard273={...nextCard273,build:(...x)=>{const d=bd(...x);if(d&&Array.isArray(d.rows))d.rows=d.rows.map(row=>row.label===T.rowWhy?{...row,value:why}:row);return d;}};
    }
   }catch(e){console.error(e);}
   return sh.call(this,title,text,opts,...rest);
  };
  try{return b.call(this,id,...r);}finally{show=sh;}
 };
}
function open519(kind,id){if(typeof openDecision24==='function')openDecision24(kind,id);}
function fold519(kind,id){if(on519())quickDismiss59(kind,id);}
// «Отменить план» из панели — тот же вариант, что в окне плана (hist, z.no, запись), только без окна.
function cancel519(kind,id){
 const K=KINDS519[kind];if(!K||!on519())return;
 const T=K.T(),sh=show,cm=closeModal;let pick=null;
 show=function(title,text,opts){pick=(opts||[]).find(o=>o&&o.label===T.cancel)||null;};
 try{window[K.menu](id);}finally{show=sh;if(typeof nextCard273!=='undefined')nextCard273=null;}
 if(!pick){render();return;}
 closeModal=function(){};
 try{pick.fn();}finally{closeModal=cm;}
}

// ---------- 1. панель «Ожидают ответа» ----------
function block519(plans){
 const rows=plans.map(p=>{
  const D=date519(p.at),arg="'"+esc519(p.kind)+"','"+esc519(p.id)+"'",hint=esc519(fill519(T519.foldHint,{D}));
  return '<div class="plan519" data-plan519="'+esc519(p.kind)+'">'+
   '<button type="button" class="plan519-open" onclick="open519('+arg+')"><span class="plan519-title">'+esc519(p.title+' · '+left519(p.at))+'</span><small>'+esc519(fill519(T519.when,{D}))+'</small></button>'+
   '<div class="plan519-acts"><button type="button" class="plan519-cancel" onclick="cancel519('+arg+')">'+esc519(T519.cancel)+'</button>'+
   '<button type="button" class="plan519-fold" title="'+hint+'" aria-label="'+hint+'" onclick="fold519('+arg+')">'+esc519(T519.fold)+'</button></div></div>';
 }).join('');
 return '<div class="plans519"><p class="plans519-head">'+esc519(T519.head)+'</p>'+rows+'<p class="plans519-note">'+esc519(T519.note)+'</p></div>';
}
// Выполнить fn, пока decisionItems24 (или другой список) не отдаёт планы.
function noPlans519(fn){
 const real=decisionItems24;
 decisionItems24=function(...a){const l=real.apply(this,a);return Array.isArray(l)?l.filter(i=>!isPlan519(i)):l;};
 try{return fn();}finally{decisionItems24=real;}
}
if(B519.groupedActions)groupedActions=function(...a){
 if(!on519())return B519.groupedActions.apply(this,a);
 const plans=list519().filter(p=>!folded519(p.kind,p.id));
 const html=noPlans519(()=>B519.groupedActions.apply(this,a));
 if(!plans.length)return html;
 const block=block519(plans),head=/(<section class="[^"]*attention58[^"]*"[^>]*><h3[^>]*>[\s\S]*?<\/h3>)/;
 return head.test(html)?html.replace(head,m=>m+block):block+html;
};
// Верхняя полоса: план — только когда больше ждать нечего, и подписан «Свой план».
if(B519.stripWaitingRow270)stripWaitingRow270=function(items,...r){
 if(!on519()||!Array.isArray(items)||!items.some(isPlan519))return B519.stripWaitingRow270.call(this,items,...r);
 const real=items.filter(i=>!isPlan519(i));
 if(real.length)return B519.stripWaitingRow270.call(this,real,...r);
 return B519.stripWaitingRow270.call(this,items,...r).replace(/Ожидают ответа · <span class="strip-count270">\d+<\/span>/,()=>esc519(T519.kicker));
};
if(B519.summary272)summary272=function(...a){
 if(!on519())return B519.summary272.apply(this,a);
 const real=waitingItems270;
 waitingItems270=function(...x){const l=real.apply(this,x);return Array.isArray(l)?l.filter(i=>!isPlan519(i)):l;};
 try{return B519.summary272.apply(this,a);}finally{waitingItems270=real;}
};
// «Все ответы и состояния»: планы — первыми, с подписью.
if(B519.decisionsMenu24)decisionsMenu24=function(...a){
 if(!on519())return B519.decisionsMenu24.apply(this,a);
 const real=decisionItems24;
 decisionItems24=function(...x){
  const l=real.apply(this,x);if(!Array.isArray(l))return l;
  const mine=l.filter(isPlan519).map(i=>({...i,title:i.title+' · '+left519(i.expires),note:fill519(T519.menuNote,{D:date519(i.expires)})}));
  return [...mine,...l.filter(i=>!isPlan519(i))];
 };
 try{return B519.decisionsMenu24.apply(this,a);}finally{decisionItems24=real;}
};

// ---------- 3. «Цели» ----------
if(B519.goalsHTML296)goalsHTML296=function(...a){
 const html=B519.goalsHTML296.apply(this,a);
 try{
  if(!on519())return html;
  const plans=list519();if(!plans.length)return html;
  const dd=plans.map(p=>'<div class="plan519-goal"><dt>'+esc519(T519.goalsRow)+'</dt><dd>'+esc519(line519(p))+'</dd></div>').join('');
  if(html&&html.includes('</dl>'))return html.replace('</dl>',()=>dd+'</dl>');
  const open=typeof goalsOpen296==='function'?goalsOpen296():true;
  return html+'<div class="traits27542 goals296"><details class="goals296-box"'+(open?' open':'')+'><summary>'+esc519(goalLines296.window)+'</summary>'
   +'<dl class="biography traits-rows27542">'+dd+'</dl><button class="small goals296-open" onclick="goalsMenu296()">'+esc519(goalLines296.open)+'</button></details></div>';
 }catch(e){console.error(e);return html;}
};
if(B519.goalsMenu296)goalsMenu296=function(...a){
 const plans=on519()?list519():[];
 if(!plans.length)return B519.goalsMenu296.apply(this,a);
 const sh=show;
 show=function(title,text,opts,...rest){
  show=sh;
  try{
   if(title===goalLines296.window&&Array.isArray(opts)){
    const mine=plans.map(p=>({label:fill519(T519.openPlan,{X:p.X}),hint:fill519(T519.when,{D:date519(p.at)}),fn:()=>open519(p.kind,p.id)}));
    const rows=plans.map(p=>({label:T519.goalsRow,value:[p.X,date519(p.at)].join(' · '),note:what519(p)}));
    const i=Math.max(0,opts.length-1);
    opts=[...opts.slice(0,i),...mine,...opts.slice(i)];
    const none=!active296().length&&!patterns296().length;
    const card=typeof nextCard273!=='undefined'&&nextCard273&&nextCard273.kind==='goals296'&&typeof nextCard273.build==='function';
    if(none)text=String(text??'').replace(goalLines296.none,()=>T519.goalsNone);
    if(card){
     const bd=nextCard273.build;
     nextCard273={...nextCard273,build:(...x)=>{const d=bd(...x);if(d){d.rows=[...(d.rows||[]),...rows];d.main=[...(d.main||[]),...mine.map(o=>o.label)];if(none)d.sub=T519.goalsNone;}return d;}};
    }else text=[text,...rows.map(r=>r.label+': '+r.value)].join(' ');
   }
  }catch(e){console.error(e);}
  return sh.call(this,title,text,opts,...rest);
 };
 try{return B519.goalsMenu296.apply(this,a);}finally{show=sh;}
};
