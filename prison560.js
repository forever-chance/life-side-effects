'use strict';
// 560 «Срок II» (числа и слова — prison560-data.js, окно очереди — prison560-win.js, тест — tools/verify560_prison.js).
// Срок заключения (любое дело суда 94 с приговором custody: 513, прежнее дело 94, срок, перенесённый продолжением 274
// — custodyCase274) — своя глава окнами, как служба 551, а не «Первые недели / Мастерская / письма» 513:
//  1. Сцены главы — окно 'prison560' через шлюз 277b по месяцу срока: распределение по отряду, работа (мастерская, кухня,
//     библиотека — навык 318 каждый месяц; заработок уходит на ларёк, деньги на счёт не приходят), сосед по отряду
//     (человек мира под calm560), учёба (курс профессии на полгода — засчитывается как курс 295, если у профессии в
//     стране путь «курс»), свидание и передача (деньги близкого — из его кошелька, по нажатию), конфликт в отряде
//     (взыскание или примерное поведение), условно-досрочное (chance436 — число на кнопке = исход; срок кончается в
//     следующем месяце), перевод в колонию-поселение. Письма — зарисовками.
//  2. На сроке приглашений, дней рождения, «Вечера с увлечением», мыслей об увлечениях и поездках, предложений работы
//     297/402, решений 382 о работе и окон 337 нет; просьба о помощи в быту — записью.
//  3. После срока — окно 513 «На свободе» прежнее и своё «Первые месяцы на свободе»: жильё, центр помощи после
//     освобождения (отклики 299 лучше на полгода; судимость 513 режет их по-прежнему), близкие.
//  4. Самая тяжёлая статья 512 с двумя прежними приговорами — долгий срок (cfg560.long). Смерть в заключении — факт
//     итогов 309. Продолжение 274 за близкого с конечным сроком начинается в главе срока (custodyCase274 — дело
//     'prior274'); за пожизненный — серая строка (как было), подсказка списка — что жизнь начнётся там.
// Под navigator.webdriver без window.__prison560On всё выключено. Отрисовка не пишет в s; Math.random игры не тратится
// (h2752, chance436, calm560); верхних let/var нет.
const B560={};
for(const k of ['autonomousMonth','transformLife274','chapter513','sentence513','offerOccasion54','socialInvite49','localEvent99',
 'inviteOk27584','narrativeMonth','decisionItems24','pdMiss359','closeMiss361','kidHurt361','quiet2739','hobbyTrack451','month521',
 'profileRows521','candidateList2771','scenes337','yesWhy382','inboundOffer','elderCareMonth58','facts309','odds299','oddsWhy299',
 'careNote274','ben283','svcHome95'])B560[k]=typeof window[k]==='function'?window[k]:null;
const C560=cfg560,X560=T560,Z560={tf:0}; // Z560 — память страницы

function wd560(){try{return typeof navigator!=='undefined'&&!!navigator.webdriver;}catch(e){return false;}}
function on560(){return !wd560()||!!window.__prison560On;}
function live560(){return typeof s!=='undefined'&&!!s&&!s.dead&&!!s.clock&&on560();}
function t560(){return s?.clock?.ticks??0;}
function fin560(v,d=0){v=Number(v);return Number.isFinite(v)?v:d;}
function cl560(v,a,b){return Math.max(a,Math.min(b,v));}
function h560(k){return typeof h2752==='function'?h2752('560|'+k):.5;}
function pick560(L,k){return Array.isArray(L)&&L.length?L[Math.floor(h560(k)*L.length)%L.length]:L;}
function calm560(key,fn){
 const keep=Math.random;let a=(Math.floor(h560('calm|'+key)*4294967296)^0x560)>>>0;
 Math.random=function(){a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return ((t^(t>>>14))>>>0)/4294967296;};
 try{return fn();}finally{Math.random=keep;}
}
// {а|б} — человек o.N (o.g), [а|б] — герой; {X} — подстановки.
function fill560(text,o={}){
 return String(text??'').replace(/\{([A-Z])\}/g,(m,k)=>o[k]==null?m:typeof o[k]==='object'?(o[k].name||''):String(o[k]))
  .replace(/\{([^{}|]*)\|([^{}|]*)\}/g,(m,a,b)=>(o.g||o.N?.gender)==='f'?b:a)
  .replace(/\[([^\[\]|]*)\|([^\[\]|]*)\]/g,(m,a,b)=>s?.gender==='f'?b:a);
}
function rec560(title,text,src='prison560'){
 if(!s)return false;
 const head=s.log?.[0],on=typeof ctx277!=='undefined'&&Array.isArray(ctx277);
 if(on)ctx277.push(src);
 try{log(title,text,X560.tag,false);}catch(e){console.error(e);}
 finally{if(on){const i=ctx277.lastIndexOf(src);if(i>=0)ctx277.splice(i,1);}}
 return !!s.log?.length&&s.log[0]!==head;
}
function rel560(p,d){if(!p||p.alive===false||!d||typeof rel!=='function')return;try{typeof calm282==='function'?calm282(()=>rel(p,d)):rel(p,d);}catch(e){console.error(e);}}
function touch560(p){try{if(p&&typeof touchContact27527==='function')touchContact27527(p,true);}catch(e){}}
function mem560(p,t){try{if(p&&p.memories&&typeof remember==='function')remember(p,t);}catch(e){}}
function mw560(m){m=Math.max(1,Math.round(fin560(m)));return X560.months[m]||(m%12===0&&typeof years==='function'?years(m/12):m+' мес.');}
function given560(p){if(!p)return '';let n='';try{n=typeof given27536==='function'?given27536(p):'';}catch(e){n='';}return n||String(p.name||'').split(' ')[0]||'';}

// ======================= Срок =======================
// Дело суда 94 с заключением, которое идёт на тике t (любой источник: 513, 94, продолжение 274).
function caseAt560(S,t){
 for(const q of S?.justice91?.cases94||[]){const z=q?.sentence;if(q&&z&&z.kind==='custody'&&fin560(z.starts,1e9)<=t&&t<fin560(z.ends,-1))return q;}
 return null;
}
function case560(t=t560()){return caseAt560(s,t);}
window.case560=case560;
function onJail560(t=t560()){return live560()&&!!case560(t);}
window.onJail560=onJail560;
function rd560(){return s?.prison560||null;}
function st560(C){
 let z=s.prison560;
 if(C&&(!z||z.key!==C.id)){
  const keep=z&&z.v===560?{udo:z.udoOk,course:z.courseDone}:{};
  z=s.prison560={v:560,key:C.id,t0:fin560(C.sentence.starts),m:fin560(C.sentence.ends)-fin560(C.sentence.starts),seen:{},q:{},eff:0,viol:0,job:null,study:null,
   mate:null,colony:'gen',udoN:0,udoNext:-1,last:-99,letT:fin560(C.sentence.starts)+2,udoOk:keep.udo||0,courseDone:keep.course||null};
 }
 return z;
}
function idx560(z,T){return T-fin560(z.t0);}
function at560(z,k){const a=C560.at[k];return a<1&&a>0?Math.floor(z.m*a):a;}
function queued560(){
 if(!s)return false;
 return (s.pending||[]).some(q=>q?.type==='prison560')||(s.director277?.g?.held||[]).some(h=>(h?.q||h)?.type==='prison560');
}
function sick560(){try{return typeof sickNow92==='function'&&sickNow92();}catch(e){return false;}}
function partner560(){try{const P=typeof currentPartner==='function'?currentPartner():null;return P&&P.alive!==false?P:null;}catch(e){return null;}}
function visitors560(){
 const P=partner560();
 return (s.people||[]).filter(p=>p&&p.alive!==false&&p.id!=='player'&&fin560(p.bond)>=C560.visit.bond&&(p===P||typeof close350==='function'&&close350(p))&&(p.country||s.country)===s.country)
  .sort((a,b)=>fin560(b.bond)-fin560(a.bond));
}
function mate560(z){return z?.mate?(s.people||[]).find(p=>p&&p.id===z.mate&&p.alive!==false)||null:null;}

function fx560(f,ctx={}){
 if(!f)return;
 if(f.mood)s.mood=cl560(fin560(s.mood,50)+f.mood,0,100);
 if(f.fat)s.clock.fatigue=cl560(fin560(s.clock.fatigue)+f.fat,0,100);
 if(f.eff&&ctx.z)ctx.z.eff=fin560(ctx.z.eff)+f.eff;
 if(f.viol&&ctx.z)ctx.z.viol=fin560(ctx.z.viol)+f.viol;
 if(f.aff)for(const p of [].concat(ctx.who||[]))if(p){rel560(p,{affection:f.aff,trust:1,...(f.strain?{strain:f.strain}:{})});touch560(p);}
 if(f.mate)for(const p of [].concat(ctx.mate||[]))if(p)rel560(p,{affection:f.mate});
}
function skill560(id,g){try{if(id&&typeof sync318==='function'&&typeof gain318==='function')sync318(null,o=>gain318(o,id,'a',g));}catch(e){console.error(e);}}

// Профессии курса: есть в игре; «засчитают» — у профессии в стране путь входа «курс» (entry295().course).
function courses560(){
 return C560.study.profs.map(id=>typeof profession16==='function'?profession16(id):null).filter(Boolean).slice(0,2);
}
function counts560(pid){try{return !!(typeof entry295==='function'&&entry295(pid,s.country)?.course);}catch(e){return false;}}
function profName560(P){return String(P?.name||P?.title||P?.id||'');}

// ======================= Ход месяца =======================
function sceneOk560(z,k,T){
 const left=fin560(case560(T)?.sentence?.ends)-T;
 if(C560.min[k]&&z.m<C560.min[k])return false;
 if(C560.left[k]&&left<C560.left[k])return false;
 if(k==='settle'&&(z.udoOk||z.colony==='settle'))return false;
 return true;
}
function nextScene560(z,T){
 const i=idx560(z,T);
 for(const k of C560.order){
  if(k==='udo'&&z.seen.udo==='no'){
   if(z.udoN>=C560.udoP.max){z.seen.udo='max';continue;}
   if(T<fin560(z.udoNext))continue;
   if(!sceneOk560(z,k,T))continue;
   return k;
  }
  if(z.seen[k])continue;
  if(i<at560(z,k))return null;
  if(!sceneOk560(z,k,T)){z.seen[k]='skip';continue;}
  if(z.q[k]!=null&&T-z.q[k]>C560.wait&&!queued560()){z.seen[k]='skip';continue;}
  return k;
 }
 return null;
}
function sceneMonth560(z,C,T){
 if((s.pending||[]).length||queued560()||sick560())return false;
 if(T-fin560(z.last,-99)<C560.gap)return false;
 const k=nextScene560(z,T);if(!k)return false;
 z.q[k]??=T;
 s.pending.push({type:'prison560',k,t:T,cs:C.id});
 return true;
}
function workMonth560(z,T){
 const J=z.job&&C560.job[z.job];
 if(J&&z.jobT!==T){z.jobT=T;skill560(J.sk,J.g);}
}
function studyDone560(z,T,early){
 const S=z.study;if(!S||S.done)return;
 S.done=T;
 const P=typeof profession16==='function'?profession16(S.pid):null,name=profName560(P);
 if(early){rec560(fill560(X560.rec.courseNoT,{P:name}),fill560(X560.rec.courseNo,{P:name}));return;}
 try{const sk=typeof skills318Prof==='object'&&skills318Prof?skills318Prof[S.pid]:null;skill560(sk,C560.study.g);}catch(e){}
 if(S.counts){try{const x=path16();x.courses295??=[];if(!x.courses295.includes(S.pid))x.courses295.push(S.pid);}catch(e){console.error(e);}}
 z.courseDone=S.pid;
 rec560(fill560(X560.rec.courseT,{P:name}),fill560(X560.rec.course,{P:name}));
}
function letterMonth560(z,C,T){
 if(T<fin560(z.letT))return false;
 const G=C560.letters,gap=z.colony==='settle'?G.gapSettle:G.gap;
 z.letT=T+gap[0]+Math.floor(h560('lg|'+T)*(gap[1]-gap[0]+1));
 if(fin560(C.sentence.ends)-T===1)return false;
 try{if(typeof sketchOpen277==='function'&&!sketchOpen277())return false;}catch(e){}
 const L=visitors560();
 if(!L.length){if(h560('lq|'+T)<.5)return rec560(X560.rec.quietT,pick560(X560.rec.quiet,'lq2|'+T),'prison560s');return false;}
 if(h560('lp|'+T)>=G.p)return false;
 const p=pick560(L.slice(0,3),'lw|'+T),o={N:given560(p),g:p.gender};
 const ok=rec560(fill560(X560.rec.letterT,o),fill560(pick560(X560.rec.letter,'lt|'+T),o),'prison560s');
 if(ok){rel560(p,{affection:1});touch560(p);}
 return ok;
}
function soonMonth560(z,C,T){
 if(z.soon||fin560(C.sentence.ends)-T!==1)return false;
 z.soon=T;
 return rec560(X560.rec.soonT,pick560(X560.rec.soon,'soon|'+z.key));
}
// После срока: курс, который не успели, — запись; окно «Первые месяцы на свободе».
function outMonth560(z,T){
 if(!z.end){
  z.end=T;
  if(z.study&&!z.study.done)studyDone560(z,T,true);
  return;
 }
 if(z.free==='q'){if(!queued560()&&!(s.pending||[]).length&&T-z.end<=C560.free.recent)s.pending.push({type:'prison560',k:'free',t:T,cs:z.key});return;}
 if(z.free)return;
 if(T-z.end<C560.free.after)return;
 if(T-z.end>C560.free.recent){z.free='late';return;}
 if((s.pending||[]).length||queued560())return;
 z.free='q';
 s.pending.push({type:'prison560',k:'free',t:T,cs:z.key});
}
function month560(){
 if(!live560())return;
 const T=t560(),C=case560(T);
 let z=rd560();
 if(z&&z.mt===T)return;
 if(C){
  z=st560(C);z.mt=T;
  workMonth560(z,T);
  if(z.study&&!z.study.done&&T>=z.study.until)studyDone560(z,T,false);
  if(soonMonth560(z,C,T))return;
  if(sceneMonth560(z,C,T))return;
  letterMonth560(z,C,T);
  return;
 }
 if(!z||z.v!==560)return;
 z.mt=T;
 outMonth560(z,T);
}
if(B560.autonomousMonth)autonomousMonth=function(...a){
 const out=B560.autonomousMonth.apply(this,a);
 try{month560();}catch(e){window.__err560=String(e&&e.stack||e);console.error(e);}
 return out;
};
// Глава 513 («Первые недели», «Мастерская», письма) на сроке — теперь своя глава 560.
if(B560.chapter513)chapter513=function(...a){if(on560())return;return B560.chapter513.apply(this,a);};
// Долгий срок: самая тяжёлая статья и не меньше двух прежних приговоров.
if(B560.sentence513)sentence513=function(q,deal,...r){
 const x=B560.sentence513.call(this,q,deal,...r);
 try{
  if(on560()&&x&&x.kind==='custody'&&typeof sev513==='function'&&typeof priors513==='function'){
   const L=C560.long;
   if(sev513(q,deal)>=L.sev&&priors513(q)>=L.priors){const m=deal?Math.max(fin560(cfg513?.dealMin,3),Math.round(L.m/2)):L.m;return {...x,m:Math.max(fin560(x.m),m)};}
  }
 }catch(e){console.error(e);}
 return x;
};

// ======================= Окно =======================
function skip560(){
 s.pending.shift();try{save();}catch(e){}
 if(s.pending.length)return resolvePending();
 if(!$('#modal').open&&typeof settleChoice==='function'){window.__gateRestore277=1;try{settleChoice();}finally{window.__gateRestore277=0;}return;}
 try{render();}catch(e){}
}
function done560(q,fn){return (...x)=>{if(s.pending[0]!==q)return;s.pending.shift();try{fn(...x);}catch(e){console.error(e);}try{save();}catch(e){}};}
function card560(title,sub,opts,nMain,rows){
 if(typeof nextCard273!=='undefined'){
  nextCard273={kind:'prison560',area:X560.cardArea,build:()=>({rows:rows||[],need:[],more:[],main:opts.filter(o=>!o.disabled).slice(0,nMain).map(o=>o.label),foot:[],text:false,sub,mainSecondary:true,moreHint:''})};
  try{return show(title,'',opts);}finally{nextCard273=null;}
 }
 return show(title,sub,opts);
}
function chance560(key,p){
 try{if(typeof chance436==='function')return chance436('560|'+key,p);}catch(e){}
 const n=Math.round(cl560(p,0,1)*100);return {p,n,pct:n+'%',ok:h560(key)<p,say:w=>(w||'')+' — '+n+'%'};
}
function opt560(label,key,p,word,fn,why){
 const r=chance560(key,p);
 return {label,hint:why||r.say(word),disabled:!!why,why:why||undefined,noTry351:true,fn:()=>fn(r.ok,r)};
}
function libP560(z){const L=C560.libP;return cl560(L.base+L.eff*fin560(z.eff),L.lo,L.hi);}
function udoP560(z){
 const U=C560.udoP;
 return Math.round(cl560(U.base+U.eff*fin560(z.eff)+(z.job?U.work:0)+(z.courseDone||z.study?.done?U.study:0)-U.viol*fin560(z.viol),U.lo,U.hi)*100)/100;
}
function settleP560(z){const S=C560.settleP;return Math.round(cl560(S.base+S.eff*fin560(z.eff)-S.viol*fin560(z.viol),S.lo,S.hi)*100)/100;}
function parcelAmt560(p){try{return Math.round(fin560(countries[p.country||s.country]?.cost)*C560.visit.parcel);}catch(e){return 0;}}
function parcelP560(p){const P=C560.visit.parcelP;return Math.round(cl560(P.base+P.trust*(fin560(p.inner?.trust,50)-50),P.lo,P.hi)*100)/100;}
function valid560(q){
 if(!q||!live560())return null;
 const z=rd560();if(!z||z.key!==q.cs)return null;
 if(q.k==='free')return z.end&&z.free==='q'&&!case560()?z:null;
 const C=case560();if(!C||C.id!==q.cs)return null;
 if(q.k==='udo'){if(z.seen.udo&&z.seen.udo!=='no')return null;if(z.seen.udo==='no'&&t560()<fin560(z.udoNext))return null;}
 else if(z.seen[q.k])return null;
 return z;
}
function openWin560(q){
 const z=valid560(q);
 if(!z)return skip560();
 const T=t560(),K=X560.sc[q.k],F=C560.fx[q.k],C=case560();
 const end=(k,text,f,ctx={})=>()=>{fx560(f,{...ctx,z});z.seen[q.k]=k;z.last=T;rec560(fill560(K.title,ctx.o||{}),fill560(text,ctx.o||{}));};
 if(q.k==='dist'){
  return card560(K.title,K.text,[
   {label:K.work,hint:K.workHint,noTry351:true,fn:done560(q,end('work',K.rWork,F.work))},
   {label:K.any,noTry351:true,fn:done560(q,end('any',K.rAny,F.any))},
   {label:K.alone,hint:K.aloneHint,noTry351:true,fn:done560(q,end('alone',K.rAlone,F.alone))}
  ],2);
 }
 if(q.k==='work'){
  return card560(K.title,K.text,[
   {label:K.shop,hint:K.shopHint,noTry351:true,fn:done560(q,()=>{z.job='shop';end('shop',K.rShop,F.shop)();})},
   {label:K.kitchen,hint:K.kitchenHint,noTry351:true,fn:done560(q,()=>{z.job='kitchen';end('kitchen',K.rKitchen,F.kitchen)();})},
   opt560(K.lib,'lib|'+z.key,libP560(z),null,done560(q,ok=>{z.job=ok?'lib':'shop';end(ok?'lib':'libNo',ok?K.rLib:K.rLibNo,ok?F.lib:F.libNo)();})),
   {label:K.none,hint:K.noneHint,noTry351:true,fn:done560(q,()=>{z.job=null;end('none',K.rNone,F.none)();})}
  ].map(o=>{if(o.label===K.lib&&!o.disabled)o.hint=fill560(K.libHint,{P:chance560('lib|'+z.key,libP560(z)).pct});return o;}),2);
 }
 if(q.k==='mate'){
  const key='mate|'+z.key;
  const make=bond=>calm560(key,()=>{
   const age=cl560(fin560(s.age,25)+Math.round((h560(key+'|a')-.5)*16),18,70);
   const x=person('Знакомый',age,s.gender,s.country);
   x.id='prison560-'+z.t0+'-'+Math.floor(h560(key+'|id')*1e8).toString(36);
   x.country=s.country;
   s.people.push(x);
   try{enrichPerson(x);}catch(e){console.error(e);}
   x.role='Знакомый';x.age=age;x.bond=bond;x.prison560={t:T};
   mem560(x,'сидели в одном отряде');
   z.mate=x.id;
   return x;
  });
  return card560(K.title,K.text,[
   {label:K.team,hint:K.teamHint,noTry351:true,fn:done560(q,()=>{const p=make(F.team.bond);end('team',K.rTeam,F.team,{o:{N:given560(p),g:p.gender}})();})},
   {label:K.hello,noTry351:true,fn:done560(q,()=>{const p=make(F.hello.bond);end('hello',K.rHello,F.hello,{o:{N:given560(p),g:p.gender}})();})},
   {label:K.far,noTry351:true,fn:done560(q,()=>{make(F.far.bond);end('far',K.rFar,F.far)();})}
  ],2);
 }
 if(q.k==='study'){
  const L=courses560(),opts=L.map(P=>{const name=profName560(P),c=counts560(P.id);
   return {label:fill560(K.course,{P:name}),hint:c?K.courseHint:K.courseHintNo,noTry351:true,fn:done560(q,()=>{z.study={pid:P.id,t0:T,until:T+C560.study.months,counts:c};end('course',K.rCourse,F.course,{o:{P:name}})();})};});
  opts.push({label:K.none,noTry351:true,fn:done560(q,end('none',K.rNone,F.none))});
  return card560(K.title,K.text,opts,2);
 }
 if(q.k==='visit'){
  const V=visitors560(),opts=[];
  for(const p of V.slice(0,C560.visit.max)){const o={N:given560(p),g:p.gender};
   opts.push({label:fill560(K.see,o),hint:K.seeHint,noTry351:true,fn:done560(q,()=>{end('see',K.rSee,F.see,{who:p,o})();mem560(p,'приезжал'+(p.gender==='f'?'а':'')+' на свидание');})});}
  const p0=V[0];
  if(p0){const o={N:given560(p0),g:p0.gender},amt=parcelAmt560(p0),poor=fin560(p0.privateCash)<amt;
   opts.push(opt560(fill560(K.parcel,o),'parcel|'+z.key+'|'+p0.id,parcelP560(p0),K.parcelWord,done560(q,ok=>{
    if(ok){p0.privateCash=Math.max(0,fin560(p0.privateCash)-amt);end('parcel',K.rParcel,F.parcel,{who:p0,o})();}
    else end('parcelNo',K.rParcelNo,F.parcelNo,{o})();
   }),poor?fill560(K.rParcelNo,o):''));
   opts.push({label:K.nobody,noTry351:true,fn:done560(q,end('nobody',K.rNobody,F.nobody))});
   return card560(K.title,K.text,opts,2);
  }
  const any=(s.people||[]).some(p=>p&&p.alive!==false&&['Мать','Отец','Партнер','Брат','Сестра'].includes(p.role));
  const o2=[];
  if(any)o2.push({label:K.write,noTry351:true,fn:done560(q,end('write',K.rWrite,F.write))});
  o2.push({label:K.wait,noTry351:true,fn:done560(q,end('wait',K.rWait,F.nobody))});
  return card560(K.title,K.textNobody,o2,1);
 }
 if(q.k==='behave'){
  const m=mate560(z);
  return card560(K.title,K.text,[
   {label:K.aside,hint:K.asideHint,noTry351:true,fn:done560(q,end('aside',K.rAside,F.aside))},
   opt560(K.stand,'stand|'+z.key,C560.stand,K.standWord,done560(q,ok=>end(ok?'standOk':'standNo',ok?K.rStandOk:K.rStandNo,ok?F.standOk:F.standNo,{mate:m})())),
   {label:K.report,hint:K.reportHint,noTry351:true,fn:done560(q,end('report',K.rReport,F.report,{mate:m}))}
  ],2);
 }
 if(q.k==='udo'){
  const n=fin560(z.udoN);
  return card560(K.title,K.text,[
   opt560(K.apply,'udo|'+z.key+'|'+n,udoP560(z),K.applyWord,done560(q,ok=>{
    z.udoN=n+1;z.last=T;
    if(ok){z.seen.udo='ok';z.udoOk=T;fx560(F.ok,{z});try{if(C&&C.sentence)C.sentence.ends=Math.min(fin560(C.sentence.ends),T+1);}catch(e){}rec560(K.title,K.rOk);}
    else{z.seen.udo='no';z.udoNext=T+C560.udoP.retry;z.q.udo=null;fx560(F.no,{z});rec560(K.title,K.rNo);}
   })),
   {label:K.wait,noTry351:true,fn:done560(q,()=>{z.seen.udo='wait';z.last=T;rec560(K.title,K.rWait);})}
  ],1);
 }
 if(q.k==='settle'){
  return card560(K.title,K.text,[
   opt560(K.ask,'settle|'+z.key,settleP560(z),K.askWord,done560(q,ok=>{if(ok)z.colony='settle';end(ok?'ok':'no',ok?K.rOk:K.rNo,ok?F.ok:F.no)();})),
   {label:K.stay,noTry351:true,fn:done560(q,end('stay',K.rStay,F.stay))}
  ],1);
 }
 // free — после срока
 const close=visitors560().slice(0,4);
 const fin=(k,text,f,extra)=>()=>{fx560(f,{z,who:k==='mend'?close:[]});z.free=k;rec560(K.title,text);if(extra)extra();};
 const opts=[
  {label:K.home,hint:K.homeHint,noTry351:true,fn:done560(q,fin('home',K.rHome,F.home,()=>{try{if(typeof housingSearch41==='function')setTimeout(()=>{try{housingSearch41('rent');}catch(e){}},0);}catch(e){}}))},
  {label:K.help,hint:K.helpHint,noTry351:true,fn:done560(q,fin('help',K.rHelp,F.help,()=>{z.help=T+C560.free.help.m;}))},
  {label:K.mend,hint:K.mendHint,noTry351:true,fn:done560(q,fin('mend',K.rMend,F.mend))},
  {label:K.rest,noTry351:true,fn:done560(q,fin('rest',K.rRest,F.rest))}
 ];
 return card560(K.title,K.text,opts,2);
}
window.openWin560=openWin560;

// ======================= 2. На сроке =======================
function quietInv560(p){
 if(!p||p.alive===false)return;
 const z=rd560();if(!z)return;
 z.qq??={};const T=t560();if(z.qq[p.id]!=null&&T-z.qq[p.id]<6)return;
 z.qq[p.id]=T;
 rel560(p,{affection:C560.quiet.aff});touch560(p);
 if(z.qm===T)return;
 if(rec560(fill560(X560.quiet.title,{N:given560(p),g:p.gender}),fill560(X560.quiet.text,{N:given560(p),g:p.gender}),'prison560s'))z.qm=T;
}
if(B560.offerOccasion54)offerOccasion54=function(host,kind,...r){
 try{
  if(onJail560()&&kind!=='funeral'){
   const p=host&&typeof host==='object'?host:(host?(s.people||[]).find(x=>x&&x.id===host):null);
   if(p&&(!kind||kind==='birthday'||kind==='wedding'||kind==='jubilee'))quietInv560(p);
   return null;
  }
 }catch(e){console.error(e);}
 return B560.offerOccasion54.call(this,host,kind,...r);
};
if(B560.socialInvite49)socialInvite49=function(...a){if(onJail560())return null;return B560.socialInvite49.apply(this,a);};
if(B560.localEvent99)localEvent99=function(...a){if(onJail560())return null;return B560.localEvent99.apply(this,a);};
if(B560.inviteOk27584)inviteOk27584=function(...a){if(onJail560())return false;return B560.inviteOk27584.apply(this,a);};
if(B560.narrativeMonth)narrativeMonth=function(...a){if(onJail560())return;return B560.narrativeMonth.apply(this,a);};
function bdItem560(it){
 const k=it?.ref?.kind,id=String(it?.ref?.id??'');
 return k==='w359'&&/^(pb|an|mt)\|/.test(id)||k==='b361'&&/^c\|/.test(id);
}
if(B560.decisionItems24)decisionItems24=function(...a){
 const list=B560.decisionItems24.apply(this,a);
 try{if(Array.isArray(list)&&onJail560())return list.filter(it=>!bdItem560(it));}catch(e){}
 return list;
};
function jailPrev560(){return live560()&&!!case560(t560()-1);}
if(B560.pdMiss359)pdMiss359=function(x,chosen,...r){
 try{if(!chosen&&x&&jailPrev560()){try{st359().dt[x.key]='q560';}catch(e){}quietInv560(x.p);return false;}}catch(e){console.error(e);}
 return B560.pdMiss359.call(this,x,chosen,...r);
};
if(B560.closeMiss361)closeMiss361=function(e,chosen,...r){
 try{if(!chosen&&e&&jailPrev560()){try{st361().cd[e.key]={how:'q560',t:t560()};}catch(er){}quietInv560(e.p);return false;}}catch(er){console.error(er);}
 return B560.closeMiss361.call(this,e,chosen,...r);
};
if(B560.kidHurt361)kidHurt361=function(e,kind,...r){
 try{if(kind==='miss'&&e&&e.p&&jailPrev560()){try{const z=st361(),D=z?.kd?.[e.key];if(D)D.how='q560';}catch(er){}quietInv560(e.p);return false;}}catch(er){console.error(er);}
 return B560.kidHurt361.call(this,e,kind,...r);
};
// Увлечения на паузе.
if(B560.quiet2739)quiet2739=function(kind,...a){if(kind==='hobby'&&onJail560())return null;return B560.quiet2739.call(this,kind,...a);};
if(B560.hobbyTrack451)hobbyTrack451=function(...a){
 try{if(onJail560()){const hs=s.ev451?.hs,T=t560();if(hs)for(const k of Object.keys(hs))hs[k].t=T;}}catch(e){console.error(e);}
 return B560.hobbyTrack451.apply(this,a);
};
if(B560.month521)month521=function(...a){
 try{if(onJail560()&&s.int521&&s.int521.v===521){s.int521.mt=t560();return;}}catch(e){console.error(e);}
 return B560.month521.apply(this,a);
};
if(B560.profileRows521)profileRows521=function(...a){
 const rows=B560.profileRows521.apply(this,a);
 try{if(onJail560()&&Array.isArray(rows)&&rows[0])rows[0]=[rows[0][0],rows[0][1]+' — '+X560.profile];}catch(e){}
 return rows;
};
// Мысли об увлечениях, поездках, своём деле, работе и районе на сроке не приходят.
const thoughtsOff560=new Set(['hobby','hob451','travel','business','career','district']);
if(B560.candidateList2771)candidateList2771=function(...a){
 const L=B560.candidateList2771.apply(this,a);
 try{if(Array.isArray(L)&&onJail560())return L.filter(c=>!thoughtsOff560.has(c?.src));}catch(e){}
 return L;
};
// 337: окна о перерыве («Пауза в резюме» и др.) на сроке не приходят.
if(B560.scenes337)scenes337=function(...a){if(onJail560())return false;return B560.scenes337.apply(this,a);};
// 382: собеседование, предложение и выход на работу на сроке — «нет».
if(B560.yesWhy382)yesWhy382=function(K,it,...r){
 try{if(K&&K.ctx==='job'&&onJail560()){try{if(typeof char382T==='object'&&char382T.why)char382T.why['x.jail560']=X560.why382;}catch(e){}return 'x.jail560';}}catch(e){console.error(e);}
 return B560.yesWhy382.call(this,K,it,...r);
};
if(B560.inboundOffer)inboundOffer=function(...a){if(onJail560())return;return B560.inboundOffer.apply(this,a);};
// Просьба о помощи в быту — записью, без пункта «Ожидают ответа».
if(B560.elderCareMonth58)elderCareMonth58=function(p,...rest){
 if(!onJail560())return B560.elderCareMonth58.call(this,p,...rest);
 const prev=log,ids=[];
 log=function(title,text,tag,major,ref,...more){
  try{
   if(ref?.kind==='elder58'){
    const q=generations58().requests.find(r=>r.id===ref.id);
    if(q&&!q.teen270){
     ids.push(q.id);
     let R='';try{R=typeof kinLabel2757==='function'?kinLabel2757(p):'';}catch(e){}
     R=R?R.charAt(0).toUpperCase()+R.slice(1):(p?.name||'');
     return prev.call(this,title,fill560(X560.elder.text,{R}),tag,major);
    }
   }
  }catch(e){console.error(e);}
  return prev.call(this,title,text,tag,major,ref,...more);
 };
 try{return B560.elderCareMonth58.call(this,p,...rest);}
 finally{log=prev;if(ids.length){try{const z=generations58();z.requests=z.requests.filter(q=>!ids.includes(q.id));}catch(e){}}}
};

// ======================= 3. После срока: центр помощи =======================
if(B560.odds299)odds299=function(cc,fit,ctx={},...r){
 const o=B560.odds299.call(this,cc,fit,ctx,...r);
 try{
  const z=rd560();
  if(o&&live560()&&z&&fin560(z.help)>t560()){const k=C560.free.help.k;o.resume=Math.round(Math.min(1,o.resume*k)*10000)/10000;o.total=o.resume*o.interview;o.parts={...(o.parts||{}),help560:k};}
 }catch(e){console.error(e);}
 return o;
};
if(B560.oddsWhy299)oddsWhy299=function(o,...r){
 const out=B560.oddsWhy299.call(this,o,...r);
 try{const k=o?.parts?.help560;if(Array.isArray(out)&&k>1)out.push('центр помощи после освобождения +'+Math.round((k-1)*100)+'%');}catch(e){}
 return out;
};


// 560 по проверке: срок любого дела (продолжение 274 — 'prior274', прежнее дело 94), а не только 513, — те же деньги, что
// у 513: пособия по безработице и социальной помощи 283 нет, быт казённый (svcHome95), если дома нет партнёра и детей.
// Тик — тот, на котором считают месяц или прогноз (s.clock.ticks / аргумент t).
function other560(t){const C=live560()?caseAt560(s,t):null;return C&&!C.g513?C:null;}
if(B560.ben283)ben283=function(...a){
 const z=B560.ben283.apply(this,a);
 try{if(z&&(z.ub>0||z.assist>0)&&other560(t560())){z.ub=0;z.assist=0;z.claim=null;z.own=fin560(z.pension);}}catch(e){console.error(e);}
 return z;
};
if(B560.svcHome95)svcHome95=function(t,...a){
 if(B560.svcHome95.call(this,t,...a))return true;
 try{
  if(fin560(s?.age)<18||!other560(t))return false;
  const P=partner560();if(P&&P.cohabit&&P.country===s.country)return false;
  if(typeof kidsHome513==='function'&&kidsHome513().length)return false;
  return true;
 }catch(e){return false;}
};
// ======================= 4. Итоги и продолжение =======================
if(B560.facts309)facts309=function(L,...rest){
 const out=B560.facts309.call(this,L,...rest);
 try{
  const H=L?.H;
  if(H&&!L.child&&Array.isArray(out)&&on560()){
   const T=fin560(H.clock?.ticks),C=H.dead?caseAt560(H,T):null,add=(k,text,score)=>out.push({k,v:1,score,text:typeof f309cap==='function'?f309cap(text):text});
   if(C)add('prison560',fill560(X560.fact.died,{M:mw560(fin560(C.sentence.ends)-T)}),1.9);
   else if(H.prison560?.udoOk)add('prison560u',X560.fact.udo,.9);
   if(H.prison560?.courseDone){const P=typeof profession16==='function'?profession16(H.prison560.courseDone):null;if(P)add('prison560c',fill560(X560.fact.course,{P:profName560(P)}),.8);}
   out.sort((x,q)=>q.score-x.score||String(x.k).localeCompare(String(q.k)));
  }
 }catch(e){console.error(e);}
 return out;
};
// Список продолжения 274: человек с конечным сроком — новая жизнь начнётся в главе срока.
if(B560.careNote274)careNote274=function(p,...a){
 const t=B560.careNote274.call(this,p,...a);
 try{
  if(on560()&&!Z560.tf&&p?.custody145?.status==='serving'&&!p.custody145.life&&typeof careInterruption145==='function'&&careInterruption145(p)==='custody')
   return fill560(X560.cand,{M:mw560(fin560(p.custody145.ends)-t560())});
 }catch(e){}
 return t;
};
// 560 по проверке: первая запись новой жизни («История семьи продолжается») пишет прежнее «Сейчас в заключении, ещё …»
// — подсказка списка «новая жизнь начнётся там» в ней звучала бы из будущего.
if(B560.transformLife274)transformLife274=function(F,O,...r){
 Z560.tf=(Z560.tf||0)+1;
 try{return B560.transformLife274.call(this,F,O,...r);}
 finally{Z560.tf--;try{if(F&&F!==O&&typeof F==='object')delete F.prison560;}catch(e){}}
};
try{if(typeof cfg478==='object'&&cfg478&&Array.isArray(cfg478.key))for(const k of ['prison560','prison560s'])if(!cfg478.key.includes(k))cfg478.key.push(k);}catch(e){console.error(e);}
