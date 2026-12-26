'use strict';
// 551 «Служба II» (числа и слова — army551-data.js, окно очереди — army551-win.js, тест — tools/verify551_army.js).
// Служба по призыву 333 (полная, не по субботам) — своя глава, а не год серых кнопок:
//  1. Сцены главы — окно 'army551' через шлюз 277b по месяцу службы (i = тик − начало): учебка и присяга, распределение,
//     сослуживцы (люди мира под calm551, круг «Сослуживцы» circles19 'army551:<страна>'), наряд, увольнительная домой
//     (встречи с родными — сразу, тепло и касание), первое звание (шанс на кнопке = исход, chance436). После службы —
//     окно «После службы»: остаться по контракту (отклик 'offered' с вакансией soldier 488, как 494), домой, отдохнуть.
//     Письма и звонки из дома — зарисовками. Последствия — настроение, усталость, здоровье, форма 259, навык «Военное
//     дело» 318, память у близких.
//  2. На службе окна приглашений близких (поводы 54, встречи 49, местные события 99) не ставятся — вместо них тихое
//     «Поздравили издалека · Имя» (тепло, касание), прощание с самыми близкими — как было (417).
//  3. Увлечения 521 и учёт занятий 451 на службе на паузе: интерес не гаснет, «Увлечение угасло» из-за месяцев службы не
//     пишется; после — «Снова потянуло · …» или «За службу отвыкли · …» с объяснением. В профиле — «на паузе — служба».
// Только страны с призывом (служба идёт — значит, призыв есть: svc333). Денег нет (довольствие — прежнее 333).
// Под navigator.webdriver без window.__army551On всё выключено. Отрисовка не пишет в s; Math.random игры не тратится
// (h2752, calm551); верхних let/var нет.
const B551={};
for(const k of ['autonomousMonth','transformLife274','hobbyTrack451','month521','profileRows521','circleCats27527',
 'offerOccasion54','socialInvite49','localEvent99','decisionItems24','pdMiss359','closeMiss361','inviteOk27584','narrativeMonth'])B551[k]=typeof window[k]==='function'?window[k]:null;
const C551=cfg551,X551=T551;

function wd551(){try{return typeof navigator!=='undefined'&&!!navigator.webdriver;}catch(e){return false;}}
function on551(){return !wd551()||!!window.__army551On;}
function live551(){return typeof s!=='undefined'&&!!s&&!s.dead&&!!s.clock&&on551();}
function t551(){return s?.clock?.ticks??0;}
function fin551(v,d=0){v=Number(v);return Number.isFinite(v)?v:d;}
function cl551(v,a,b){return Math.max(a,Math.min(b,v));}
function h551(k){return typeof h2752==='function'?h2752('551|'+k):.5;}
function pick551(L,k){return Array.isArray(L)&&L.length?L[Math.floor(h551(k)*L.length)%L.length]:L;}
function calm551(key,fn){
 const keep=Math.random;let a=(Math.floor(h551('calm|'+key)*4294967296)^0x551)>>>0;
 Math.random=function(){a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return ((t^(t>>>14))>>>0)/4294967296;};
 try{return fn();}finally{Math.random=keep;}
}
// {а|б} — человек o.p (o.g), [а|б] — герой; {X} — подстановки.
function fill551(text,o={}){
 return String(text??'').replace(/\{([A-Z])\}/g,(m,k)=>o[k]==null?m:typeof o[k]==='object'?(o[k].name||''):String(o[k]))
  .replace(/\{([^{}|]*)\|([^{}|]*)\}/g,(m,a,b)=>(o.g||o.N?.gender)==='f'?b:a)
  .replace(/\[([^\[\]|]*)\|([^\[\]|]*)\]/g,(m,a,b)=>s?.gender==='f'?b:a);
}
function rec551(title,text,src='army551'){
 if(!s)return false;
 const head=s.log?.[0],on=typeof ctx277!=='undefined'&&Array.isArray(ctx277);
 if(on)ctx277.push(src);
 try{log(title,text,X551.tag,false);}catch(e){console.error(e);}
 finally{if(on){const i=ctx277.lastIndexOf(src);if(i>=0)ctx277.splice(i,1);}}
 return !!s.log?.length&&s.log[0]!==head;
}
function rel551(p,d){if(!p||p.alive===false||!d||typeof rel!=='function')return;try{typeof calm282==='function'?calm282(()=>rel(p,d)):rel(p,d);}catch(e){console.error(e);}}
function touch551(p){try{if(p&&typeof touchContact27527==='function')touchContact27527(p,true);}catch(e){}}
function mem551(p,t){try{if(p&&p.memories&&typeof remember==='function')remember(p,t);}catch(e){}}

// ======================= Служба =======================
function dr551(){return s?.news333?.dr||null;}
// Полная служба по призыву на тике t (идущая, не план и не по субботам) — объект службы 333 или null.
function svc551(t=t551()){
 try{const dr=dr551();if(!dr?.serve||typeof full333svc!=='function')return null;return full333svc(t)||null;}catch(e){return null;}
}
window.svc551=svc551;
function key551(S){return S?S.t0+'|'+S.cc:'';}
function rd551(){return s?.army551||null;}
function st551(S){
 let z=s.army551;
 if(S&&(!z||z.sv!==key551(S)))z=s.army551={v:551,sv:key551(S),t0:S.t0,m:fin551(S.m,12),cc:S.cc,seen:{},q:{},eff:0,mates:[],rank:0,dist:null,last:-99,letT:S.t0+2};
 return z;
}
function idx551(z,T){return T-fin551(z.t0);}
function at551(z,k){const a=C551.at[k];return a<1&&a>0?Math.floor(z.m*a):a;}
function queued551(){
 if(!s)return false;
 return (s.pending||[]).some(q=>q?.type==='army551')||(s.director277?.g?.held||[]).some(h=>(h?.q||h)?.type==='army551');
}
function sick551(){try{return typeof sickNow92==='function'&&sickNow92();}catch(e){return false;}}

// Люди вокруг героя.
function city551(){try{return typeof residenceCity==='function'?residenceCity():'';}catch(e){return '';}}
function parents551(){
 return (s.people||[]).filter(p=>p&&p.alive!==false&&['Мать','Отец'].includes(p.role)&&(p.country||s.country)===s.country);
}
function partner551(){try{const P=typeof currentPartner==='function'?currentPartner():null;return P&&P.alive!==false?P:null;}catch(e){return null;}}
function friends551(){
 return (s.people||[]).filter(p=>p&&p.alive!==false&&p.role==='Друг'&&fin551(p.bond)>=50&&(p.country||s.country)===s.country)
  .sort((a,b)=>fin551(b.bond)-fin551(a.bond)).slice(0,3);
}
function mates551(z){return (z?.mates||[]).map(id=>(s.people||[]).find(p=>p&&p.id===id)).filter(p=>p&&p.alive!==false);}
function close551(){
 const L=[...parents551()];const P=partner551();if(P)L.push(P);
 return L.filter(p=>fin551(p.bond,50)>=C551.letters.bond);
}

// Последствия варианта.
function fx551(f,ctx={}){
 if(!f)return;
 if(f.mood)s.mood=cl551(fin551(s.mood,50)+f.mood,0,100);
 if(f.fat)s.clock.fatigue=cl551(fin551(s.clock.fatigue)+f.fat,0,100);
 if(f.hp)s.health=cl551(fin551(s.health,70)+f.hp,0,100);
 if(f.fit){try{const H=typeof health259==='function'?health259():null;if(H)H.fitness=cl551(fin551(H.fitness,30)+f.fit,0,100);}catch(e){}}
 if(f.sk){try{if(typeof sync318==='function'&&typeof gain318==='function')sync318(null,o=>gain318(o,'military','a',f.sk));}catch(e){console.error(e);}}
 if(f.eff&&ctx.z)ctx.z.eff=fin551(ctx.z.eff)+f.eff;
 if(f.fam)for(const p of close551())rel551(p,{affection:f.fam});
 if(f.aff)for(const p of [].concat(ctx.who||[]))if(p){rel551(p,{affection:f.aff,trust:1});touch551(p);try{p.lastVisit=s.year;}catch(e){}}
 if(f.mate)for(const p of [].concat(ctx.mate||[]))rel551(p,{affection:f.mate});
}

// Сослуживцы: люди мира, тот же пол, ровесники; город — родной для каждого (по зерну).
function makeMates551(z,bond){
 const n=C551.mates.n,out=[];
 const L=(typeof cities==='object'&&cities&&Array.isArray(cities[s.country]))?cities[s.country]:[];
 for(let i=0;i<n;i++){
  const key='mate|'+z.sv+'|'+i;
  const age=cl551(fin551(s.age,19)+Math.round((h551(key+'|a')-.5)*2*C551.mates.ageGap),18,40);
  const p=calm551(key,()=>{
   const x=person('Знакомый',age,s.gender,s.country);
   x.id='army551-'+z.t0+'-'+i+'-'+Math.floor(h551(key+'|id')*1e8).toString(36);
   x.country=s.country;x.city18=L.length?pick551(L,key+'|c'):city551();
   s.people.push(x);
   try{enrichPerson(x);}catch(e){console.error(e);}
   x.role='Знакомый';x.age=age;
   return x;
  });
  p.bond=bond;p.army551={t:z.t0,cc:z.cc};
  join551(p);
  mem551(p,'служили вместе');
  out.push(p);
 }
 z.mates=out.map(p=>p.id);
 return out;
}
function circleKey551(cc=s.country){return 'army551:'+cc;}
function join551(p){
 const key=circleKey551(),label=X551.circle;
 p.circles19??=[];
 if(!p.circles19.some(c=>c&&c.key===key))p.circles19.push({key,label,since:t551()});
 try{if(typeof socialTouch17==='function')calm551('touch|'+p.id,()=>socialTouch17(p,label));}catch(e){}
}

// ======================= Ход месяца =======================
function nextScene551(z,T){
 const i=idx551(z,T);
 for(const k of C551.order){
  if(z.seen[k])continue;
  if(k==='rank'&&z.m<C551.rankMin){z.seen[k]='skip';continue;}
  if(i<at551(z,k))return null;
  if(z.q[k]!=null&&T-z.q[k]>C551.wait&&!queued551()){z.seen[k]='skip';continue;}
  return k;
 }
 return null;
}
function sceneMonth551(z,T){
 if((s.pending||[]).length||queued551()||sick551())return false;
 if(T-fin551(z.last,-99)<C551.gap)return false;
 const k=nextScene551(z,T);if(!k)return false;
 z.q[k]??=T;
 s.pending.push({type:'army551',k,t:T,sv:z.sv});
 return true;
}
function letterMonth551(z,T){
 if(T<fin551(z.letT))return false;
 const G=C551.letters;
 z.letT=T+G.gap[0]+Math.floor(h551('lg|'+T)*(G.gap[1]-G.gap[0]+1));
 const L=close551();if(!L.length||h551('lp|'+T)>=G.p)return false;
 try{if(typeof sketchOpen277==='function'&&!sketchOpen277())return false;}catch(e){}
 const p=pick551(L,'lw|'+T),call=h551('lc|'+T)<.5,X=X551.letters,o={N:p,g:p.gender};
 const ok=rec551(fill551(call?X.callTitle:X.letTitle,o),fill551(pick551(call?X.callText:X.letText,'lt|'+T),o),'army551s');
 if(ok){rel551(p,{affection:1});touch551(p);}
 return ok;
}
function dembelMonth551(z,T){
 const dr=dr551(),D=dr?.done;
 if(!D||D.how!=='served'||z.end&&z.end!=='q')return false;
 if(z.end==='q'&&queued551())return false; // окно уже ждёт; пропало из очереди — ставим снова
 hobbyBack551(z,T); // 551 (проверка): увлечения — после службы всегда, и когда окна уже не будет
 if(T-fin551(D.t)>C551.dembel.recent){z.end='late';return false;} // 551 (проверка): окно в очереди или у шлюза не снимается
 if((s.pending||[]).length||queued551())return false;
 z.end='q';s.pending.push({type:'army551',k:'dembel',t:T,sv:z.sv});
 return true;
}
// После службы: увлечения — «Снова потянуло» или «За службу отвыкли» (одно, самое сильное), учёт 451 начинается заново.
function hobbyBack551(z,T){
 if(z.hob)return true;
 z.hob=T;
 try{const hs=s.ev451?.hs;if(hs)for(const k of Object.keys(hs))hs[k].t=T;}catch(e){}
 const H=C551.hobby,L=Object.entries(s.hobbies||{}).filter(([k,h])=>h&&typeof hobbies==='object'&&hobbies[k]&&fin551(h.interest)>=30&&fin551(h.sessions)>=1)
  .sort((a,b)=>fin551(b[1].interest)-fin551(a[1].interest));
 if(!L.length)return true;
 const [k,h]=L[0],name=hobbies[k][0];
 if(fin551(h.interest)>=H.keep){rec551(fill551(X551.hobby.backTitle,{H:name}),fill551(X551.hobby.backText,{H:name}));}
 else{
  h.interest=Math.max(0,fin551(h.interest)-H.drop);
  try{if(s.int521?.gone)s.int521.gone[k]=T;}catch(e){}
  rec551(fill551(X551.hobby.lostTitle,{H:name}),fill551(X551.hobby.lostText,{H:name}));
 }
 return true;
}
function month551(){
 if(!live551())return;
 const T=t551(),S=svc551(T);
 let z=rd551();
 if(z&&z.mt===T)return;
 if(S){z=st551(S);z.mt=T;if(sceneMonth551(z,T))return;letterMonth551(z,T);return;}
 if(!z||z.v!==551)return;
 z.mt=T;
 dembelMonth551(z,T);try{mateSketch551(z,T);}catch(e){console.error(e);} /* 551 (проверка) */
}
if(B551.autonomousMonth)autonomousMonth=function(...a){
 const out=B551.autonomousMonth.apply(this,a);
 try{month551();}catch(e){window.__err551=String(e&&e.stack||e);console.error(e);}
 return out;
};

// ======================= Окно =======================
function skip551(){
 s.pending.shift();try{save();}catch(e){}
 if(s.pending.length)return resolvePending();
 if(!$('#modal').open&&typeof settleChoice==='function'){window.__gateRestore277=1;try{settleChoice();}finally{window.__gateRestore277=0;}return;}
 try{render();}catch(e){}
}
function done551(q,fn){return (...x)=>{if(s.pending[0]!==q)return;s.pending.shift();try{fn(...x);}catch(e){console.error(e);}try{save();}catch(e){}};}
function card551(title,sub,opts,nMain,rows){
 if(typeof nextCard273!=='undefined'){
  nextCard273={kind:'army551',area:X551.cardArea,build:()=>({rows:rows||[],need:[],more:[],main:opts.filter(o=>!o.disabled).slice(0,nMain).map(o=>o.label),foot:[],text:false,sub,mainSecondary:true,moreHint:''})};
  try{return show(title,'',opts);}finally{nextCard273=null;}
 }
 return show(title,sub,opts);
}
function chance551(key,p){
 try{if(typeof chance436==='function')return chance436('551|'+key,p);}catch(e){}
 const n=Math.round(cl551(p,0,1)*100);return {p,n,pct:n+'%',ok:h551(key)<p};
}
function months551(m){try{return typeof plural354==='function'?plural354(m,'months'):m+' мес.';}catch(e){return m+' мес.';}}
function rankName551(z){return X551.ranks[Math.min(X551.ranks.length,Math.max(1,fin551(z.rank)))-1]||X551.ranks[0];}
function unitP551(z){const U=C551.unitP;return cl551(U.base+U.eff*fin551(z.eff),U.lo,U.hi);}
function rankP551(z){
 const R=C551.rankP;let fit=30;try{fit=fin551(health259().fitness,30);}catch(e){}
 return cl551(R.base+R.eff*fin551(z.eff)+R.fit*(fit-30),R.lo,R.hi);
}
// Сослуживцы для окна: если их ещё нет (окно «Сослуживцы» пропущено) — никого.
function valid551(q){
 if(!q||!live551())return null;
 const z=rd551();if(!z||z.sv!==q.sv)return null;
 if(q.k==='dembel')return dr551()?.done?.how==='served'&&z.end==='q'?z:null;
 if(!svc551())return null;
 if(z.seen[q.k])return null;
 return z;
}
function openWin551(q){
 const z=valid551(q);
 if(!z)return skip551();
 const T=t551(),K=X551.sc[q.k],F=C551.fx[q.k];
 const end=(k,text,f,ctx={})=>()=>{fx551(f,{...ctx,z});z.seen[q.k]=k;z.last=T;rec551(fill551(q.k==='dembel'?X551.dembel.title:K.title,ctx.o||{}),fill551(text,ctx.o||{}));};
 if(q.k==='oath'){
  const par=parents551(),tail=par.length?K.par:K.parNo;
  const fin=(k,t,f)=>()=>{end(k,t+tail,f)();for(const p of par){rel551(p,{affection:2});mem551(p,'приезжали на присягу');}};
  return card551(K.title,K.text,[
   {label:K.hard,hint:K.hardHint,noTry351:true,fn:done551(q,fin('hard',K.rHard,F.hard))},
   {label:K.even,noTry351:true,fn:done551(q,fin('even',K.rEven,F.even))},
   {label:K.home,hint:K.homeHint,noTry351:true,fn:done551(q,fin('home',K.rHome,F.home))}
  ],2);
 }
 if(q.k==='unit'){
  const ch=chance551('unit|'+z.sv,unitP551(z));
  return card551(K.title,K.text,[
   {label:K.tech,hint:fill551(K.techHint,{P:ch.pct}),noTry351:true,fn:done551(q,()=>{z.dist=ch.ok?'tech':'line';end(ch.ok?'tech':'techNo',ch.ok?K.rTech:K.rTechNo,ch.ok?F.tech:F.techNo)();})},
   {label:K.staff,noTry351:true,fn:done551(q,()=>{z.dist='staff';end('staff',K.rStaff,F.staff)();})},
   {label:K.line,noTry351:true,fn:done551(q,()=>{z.dist='line';end('line',K.rLine,F.line)();})}
  ],2);
 }
 if(q.k==='mates'){
  const name0=()=>mates551(z)[0];
  // имена — до выбора (человек заводится нажатием, под calm551; подпись — его будущее имя по тому же зерну)
  const preview=calm551('mate|'+z.sv+'|0',()=>{try{return person('Знакомый',fin551(s.age,19),s.gender,s.country);}catch(e){return null;}});
  const N0=preview?.name||'';
  return card551(K.title,K.text,[
   {label:K.team,hint:K.teamHint,noTry351:true,fn:done551(q,()=>{const M=makeMates551(z,F.team.bond);end('team',K.rTeam,F.team,{o:{L:M.map(p=>p.name).join(', ')}})();})},
   {label:fill551(K.one,{N:N0}),noTry351:true,fn:done551(q,()=>{const M=makeMates551(z,F.alone.bond);const p=M[0];if(p)p.bond=F.one.bond;end('one',K.rOne,F.one,{o:{N:p,g:p?.gender}})();})},
   {label:K.alone,noTry351:true,fn:done551(q,()=>{makeMates551(z,F.alone.bond);end('alone',K.rAlone,F.alone)();})}
  ],2);
 }
 if(q.k==='duty'){
  const M=mates551(z),m=M[0],ch=chance551('dodge|'+z.sv,C551.dodge);
  const opts=[{label:K.fair,noTry351:true,fn:done551(q,end('fair',K.rFair,F.fair))}];
  if(m)opts.push({label:fill551(K.swap,{N:m}),hint:K.swapHint,noTry351:true,fn:done551(q,end('swap',K.rSwap,F.swap,{mate:m,o:{N:m,g:m.gender}}))});
  opts.push({label:K.dodge,hint:fill551(K.dodgeHint,{P:ch.pct}),noTry351:true,fn:done551(q,()=>end(ch.ok?'dodgeNo':'dodgeOk',ch.ok?K.rDodgeNo:K.rDodgeOk,ch.ok?F.dodgeNo:F.dodgeOk)())});
  return card551(K.title,K.text,opts,2);
 }
 if(q.k==='leave'){
  const par=parents551(),P=partner551(),fr=friends551(),opts=[];
  if(par.length)opts.push({label:K.par,noTry351:true,fn:done551(q,()=>{end('par',K.rPar,F.par,{who:par})();for(const p of par)mem551(p,'приезжал'+(s.gender==='f'?'а':'')+' в увольнительную');})});
  if(P)opts.push({label:fill551(K.partner,{N:P}),noTry351:true,fn:done551(q,()=>{end('partner',K.rPartner,F.partner,{who:P,o:{N:P,g:P.gender}})();mem551(P,'увольнительная вместе');})});
  if(fr.length)opts.push({label:K.friends,noTry351:true,fn:done551(q,end('friends',K.rFriends,F.friends,{who:fr}))});
  opts.push({label:K.sleep,noTry351:true,fn:done551(q,end('sleep',K.rSleep,F.sleep))});
  return card551(K.title,K.text,opts,2);
 }
 if(q.k==='rank'){
  const ch=chance551('rank|'+z.sv,rankP551(z));
  return card551(K.title,K.text,[
   {label:K.take,hint:fill551(K.takeHint,{P:ch.pct}),noTry351:true,fn:done551(q,()=>{if(ch.ok)z.rank=1;end(ch.ok?'ok':'no',ch.ok?K.rOk:K.rNo,ch.ok?F.ok:F.no,{o:{R:rankName551(z)}})();})},
   {label:K.pass,noTry351:true,fn:done551(q,end('pass',K.rPass,F.pass))}
  ],1);
 }
 // dembel
 const D=X551.dembel,FD=C551.fx,cw=contractWhy551();
 const rows=[{label:D.rows.m,value:months551(z.m)},{label:D.rows.rank,value:z.rank?rankName551(z):fill551(D.rows.private)},{label:D.rows.mates,value:mates551(z).map(p=>p.name).join(', ')||D.rows.none}];
 const fin=(k,t,f,extra)=>()=>{fx551(f,{z});z.end=k;rec551(D.title,t);for(const p of close551())mem551(p,D.mem);if(extra)extra();};
 const opts=[
  {label:D.contract,hint:cw||D.contractHint,disabled:!!cw,why:cw||undefined,noTry351:true,fn:done551(q,fin('contract',D.rContract,FD.contract,()=>offer551(z)))},
  {label:D.home,noTry351:true,fn:done551(q,fin('home',D.rHome,FD.home))},
  {label:D.rest,noTry351:true,fn:done551(q,fin('rest',D.rRest,FD.rest))}
 ];
 return card551(D.title,fill551(D.text,{M:months551(z.m)}),opts,2,rows);
}
window.openWin551=openWin551;

// Контракт: та же профессия soldier 488 и те же правила найма (отбор 488 — в jobEligibility16, его проверит отклик).
function contractWhy551(){
 const P=typeof profession16==='function'?profession16('soldier'):null;
 if(!P)return X551.dembel.contractNo;
 if(s.job)return X551.dembel.contractJob||X551.dembel.contractNo; /* 551 (проверка): работа ждёт после службы */
 try{if(typeof hireWhy488==='function'){let w=hireWhy488('soldier',s.country);if(Array.isArray(w))w=w[0];if(w)return String(w);}}catch(e){}
 return '';
}
function offer551(z){
 const P=typeof profession16==='function'?profession16('soldier'):null;if(!P||typeof path16!=='function')return null;
 const x=path16(),city=city551(),T=t551(),cc=s.country;
 let w=0;try{w=fin551(vacancyWage97(cc,city));}catch(e){w=0;}
 if(!(w>0))w=fin551(countries[cc]?.wage);
 const salary=Math.max(1,Math.round(w*fin551(P.salary,1)));
 const v={id:'vac-army551-'+T,profession:'soldier',title:X551.dembel.vacTitle,employer:(typeof employerFor271==='function'?(()=>{try{return employerFor271(cc,city,'soldier');}catch(e){return '';}})():'')||X551.dembel.vacTitle,
  country:cc,city,area:s.housing?.area,format:'near',language:(typeof country16!=='undefined'&&country16[cc]||[])[0],allowedCountries:[cc],
  salary,salaryFull28:salary,fraction28:1,hours28:40,fullHours28:40,source:X551.dembel.vacSource,contract45:'permanent',experience45:0,army551:1,minSkill23:0};
 x.jobApplications.push({id:'army551-'+T,vacancy:v,status:'offered',expires:T+3,army551:1});
 return v;
}

// ======================= 2. Приглашения на службе =======================
// Повод близкого (не прощание) на службе: вместо окна — тихо поздравили по телефону.
function quietInv551(p){
 if(!p||p.alive===false)return;
 const z=rd551();if(!z)return;
 z.qq??={};const T=t551();if(z.qq[p.id]!=null&&T-z.qq[p.id]<6)return;
 z.qq[p.id]=T;
 rel551(p,{affection:C551.quiet.aff});touch551(p);
 if(z.qm===T)return; // одна запись в месяц, тепло — каждому
 if(rec551(fill551(X551.quiet.title,{N:p,g:p.gender}),fill551(X551.quiet.text,{N:p,g:p.gender}),'army551s'))z.qm=T;
}
// Хозяин повода, которого выбрала бы offerOccasion54 (без её броска на вид повода): тот же пул и паузы; повод — день рождения.
function quietHost551(){
 try{
  if(s.age<15||typeof events54!=='function'||typeof occasionHosts54!=='function')return null;
  const z=events54(),T=t551();
  if(T-fin551(z.lastOffer,-100)<4)return null;
  const p=occasionHosts54().find(x=>x&&T-fin551(z.hosts?.[x.id],-100)>=12&&T-fin551(x.lifeEvents54?.birthday,-100)>=12);
  if(!p)return null;
  z.lastOffer=T;(z.hosts??={})[p.id]=T;
  return p;
 }catch(e){return null;}
}
function onSvc551(){return live551()&&!!svc551();}
if(B551.offerOccasion54)offerOccasion54=function(host,kind,...r){
 try{
  if(onSvc551()&&kind!=='funeral'){
   let p=host&&typeof host==='object'?host:(host?(s.people||[]).find(x=>x&&x.id===host):null);
   if(!p&&!kind)p=quietHost551(); // повод выбрала бы сама функция: только день рождения, тот же отбор хозяина
   if(p&&(!kind||kind==='birthday'||kind==='wedding'||kind==='jubilee'))quietInv551(p);
   return null;
  }
 }catch(e){console.error(e);}
 return B551.offerOccasion54.call(this,host,kind,...r);
};
if(B551.socialInvite49)socialInvite49=function(...a){if(onSvc551())return null;return B551.socialInvite49.apply(this,a);};
if(B551.localEvent99)localEvent99=function(...a){if(onSvc551())return null;return B551.localEvent99.apply(this,a);};


// Дни рождения и годовщины близких (359: партнёр и родители; 361: братья, сёстры, друзья, взрослые дети): на службе
// пункта «Ожидают ответа» нет, в конце месяца — тихо поздравили издалека, без «Забыли» и обиды.
function bdItem551(it){
 const k=it?.ref?.kind,id=String(it?.ref?.id??'');
 return k==='w359'&&/^(pb|an|mt)\|/.test(id)||k==='b361'&&/^c\|/.test(id);
}
if(B551.decisionItems24)decisionItems24=function(...a){
 const list=B551.decisionItems24.apply(this,a);
 try{if(Array.isArray(list)&&onSvc551())return list.filter(it=>!bdItem551(it));}catch(e){}
 return list;
};
function svcPrev551(){return live551()&&!!svc551(t551()-1);}
if(B551.pdMiss359)pdMiss359=function(x,chosen,...r){
 try{if(!chosen&&x&&svcPrev551()){try{st359().dt[x.key]='q551';}catch(e){}quietInv551(x.p);return false;}}catch(e){console.error(e);}
 return B551.pdMiss359.call(this,x,chosen,...r);
};
if(B551.closeMiss361)closeMiss361=function(e,chosen,...r){
 try{if(!chosen&&e&&svcPrev551()){try{st361().cd[e.key]={how:'q551',t:t551()};}catch(er){}quietInv551(e.p);return false;}}catch(er){console.error(er);}
 return B551.closeMiss361.call(this,e,chosen,...r);
};
// Свидания и личные истории на службе не зовут.
if(B551.inviteOk27584)inviteOk27584=function(...a){if(onSvc551())return false;return B551.inviteOk27584.apply(this,a);};
if(B551.narrativeMonth)narrativeMonth=function(...a){if(onSvc551())return;return B551.narrativeMonth.apply(this,a);};

// ======================= 3. Увлечения на службе =======================
if(B551.hobbyTrack451)hobbyTrack451=function(...a){
 try{
  if(live551()&&svc551()){const hs=s.ev451?.hs,T=t551();if(hs)for(const k of Object.keys(hs)){hs[k].t=T;}}
 }catch(e){console.error(e);}
 return B551.hobbyTrack451.apply(this,a);
};
if(B551.month521)month521=function(...a){
 try{if(live551()&&svc551()&&s.int521&&s.int521.v===521){s.int521.mt=t551();return;}}catch(e){console.error(e);}
 return B551.month521.apply(this,a);
};
if(B551.profileRows521)profileRows521=function(...a){
 const rows=B551.profileRows521.apply(this,a);
 try{if(live551()&&svc551()&&Array.isArray(rows)&&rows[0])rows[0]=[rows[0][0],rows[0][1]+' — '+X551.hobby.pause];}catch(e){}
 return rows;
};
if(B551.circleCats27527)circleCats27527=function(p,...r){
 const out=B551.circleCats27527.call(this,p,...r);
 try{if(on551()&&p&&(p.circles19||[]).some(c=>c&&typeof c.key==='string'&&c.key.startsWith('army551:')))return [...new Set([...(out||[]).filter(x=>x!=='Другое'),X551.circle])];}catch(e){}
 return out;
};

// ======================= Продолжение =======================
if(B551.transformLife274)transformLife274=function(F,O,...r){
 try{return B551.transformLife274.call(this,F,O,...r);}
 finally{try{if(F&&F!==O&&typeof F==='object')delete F.army551;}catch(e){}}
};
// Ключ записей 551 — весь заголовок (cfg478.key).
try{if(typeof cfg478==='object'&&cfg478&&Array.isArray(cfg478.key))for(const k of ['army551','army551s'])if(!cfg478.key.includes(k))cfg478.key.push(k);}catch(e){console.error(e);}

// ======================= 551 (проверка): служба — не перерыв и не время для откликов =======================
for(const k of ['yesWhy382','gapMonths299','inboundOffer','kidHurt361','elderCareMonth58','quiet2739'])B551[k]=typeof window[k]==='function'?window[k]:null;
// Служба на тике t (полная, по призыву) — при включённой сборке.
function svcAt551(t){return live551()&&!!svc551(t)}
// 382: на службе собеседование, предложение и выход на работу — «нет» («вы на службе»).
if(B551.yesWhy382)yesWhy382=function(K,it,...r){
 try{if(K&&K.ctx==='job'&&svcAt551(t551())){try{if(typeof char382T==='object'&&char382T.why)char382T.why['x.svc551']=X551.why382}catch(e){}return 'x.svc551'}}catch(e){console.error(e)}
 return B551.yesWhy382.call(this,K,it,...r);
};
// 299/337: служба — не перерыв в работе. На службе перерыва нет, после — он считается от конца службы.
if(B551.gapMonths299)gapMonths299=function(...a){
 const g=B551.gapMonths299.apply(this,a);
 try{
  if(!live551()||!g)return g;
  const T=t551();
  if(svc551(T))return 0;
  const D=dr551()?.done;
  if(D&&D.how==='served'&&Number.isFinite(D.t)&&D.t<=T)return Math.max(0,Math.min(g,T-D.t));
 }catch(e){console.error(e)}
 return g;
};
// Предложения работы, которые приходят сами (297, 402), на службе не приходят.
if(B551.inboundOffer)inboundOffer=function(...a){if(svcAt551(t551()))return;return B551.inboundOffer.apply(this,a)};
// 361: день рождения своего ребёнка в месяц службы без ответа — не обида, а «поздравили издалека».
if(B551.kidHurt361)kidHurt361=function(e,kind,...r){
 try{if(kind==='miss'&&e&&e.p&&svcAt551(t551()-1)){try{const z=st361(),D=z?.kd?.[e.key];if(D)D.how='q551'}catch(er){}quietInv551(e.p);return false}}catch(er){console.error(er)}
 return B551.kidHurt361.call(this,e,kind,...r);
};
// Просьба о помощи в быту на службе — запись без пункта «Ожидают ответа» и без кнопки «помогать самому».
if(B551.elderCareMonth58)elderCareMonth58=function(p,...rest){
 if(!svcAt551(t551()))return B551.elderCareMonth58.call(this,p,...rest);
 const prev=log,ids=[];
 log=function(title,text,tag,major,ref,...more){
  try{
   if(ref?.kind==='elder58'){
    const q=generations58().requests.find(r=>r.id===ref.id);
    if(q&&!q.teen270){
     ids.push(q.id);
     let R='';try{R=typeof kinLabel2757==='function'?kinLabel2757(p):''}catch(e){}
     R=R?R.charAt(0).toUpperCase()+R.slice(1):(p?.name||'');
     return prev.call(this,title,fill551(X551.elder.text,{R}),tag,major);
    }
   }
  }catch(e){console.error(e)}
  return prev.call(this,title,text,tag,major,ref,...more);
 };
 try{return B551.elderCareMonth58.call(this,p,...rest)}
 finally{log=prev;if(ids.length){try{const z=generations58();z.requests=z.requests.filter(q=>!ids.includes(q.id))}catch(e){}}}
};
// 273.9: «Вечер с увлечением» на службе не пишется — увлечения на паузе.
if(B551.quiet2739)quiet2739=function(kind,...a){if(kind==='hobby'&&svcAt551(t551()))return null;return B551.quiet2739.call(this,kind,...a)};
// Письмо сослуживца — одна зарисовка через полгода–полтора после службы (T551.sketchMate).
function mateSketch551(z,T){
 const D=dr551()?.done;
 if(z.mateS||!D||D.how!=='served'||!Number.isFinite(D.t))return;
 const m=T-D.t;if(m<6)return;
 if(m>24){z.mateS=-1;return;}
 const M=mates551(z);if(!M.length){z.mateS=-1;return;}
 if(h551('ms|'+T)>=.25)return;
 try{if(typeof sketchOpen277==='function'&&!sketchOpen277())return;}catch(e){}
 const p=pick551(M,'msw|'+z.sv),o={N:p,g:p.gender},X=X551.sketchMate;
 if(rec551(fill551(X.title,o),fill551(pick551(X.text,'mst|'+T),o),'army551s')){z.mateS=T;rel551(p,{affection:1});touch551(p);}
}
