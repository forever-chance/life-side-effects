'use strict';
// 498 «Опека и развод II» (CHANGES-446, plan-341: что было отложено). Данные и тексты — custody498-data.js, окна
// очереди — custody498-win.js (до gate277b.js). Строится на делах 275.81 (s.div27581.c) и помощниках 446.
// 1. Подросток 14–17 сам просится жить ко второму родителю (go) или обратно к вам (back): окно «Хочу жить к папе · Имя» /
//    «Хочу жить с вами · Имя». «Отпустить» / «Забрать» меняют дело 275.81 (w), место ребёнка и алименты — прежними
//    функциями (alimCase27581): прогноз = факт сразу после нажатия. Только если этот подросток — единственный
//    несовершеннолетний общий ребёнок с этим родителем (одно дело — одно «где живут дети»), обе стороны в одной стране.
// 2. График 341 «неделя через неделю» (half498): 20 ч в неделю, согласие второго родителя (chance436), алименты того,
//    кто платит, вдвое меньше — обёртка alimCase27581 (строка, monthlyBudget, прогноз и списание — одна функция).
// 3. Предупреждение заранее: второй родитель, у которого живут дети, начал план «переезд» (agency55 plan 'home') —
//    окно «Скоро переезд · Имя» до переезда: попросить не уезжать (план снимается), договориться, что дети останутся
//    с вами (когда 446 увидит переезд — дети сразу с вами), принять к сведению.
// 4. Суд 446 видит новых партнёров в доме (обёртка courtP446): у второго родителя новая семья, ребёнку там тяжело,
//    у вас дома двое взрослых / ребёнок не ладит с вашим партнёром.
// 5. Сцены вашего ребёнка (живёт с вами) и вашего нового партнёра (живёт с вами, не родитель ребёнка): «Ты мне не указ»,
//    «Как звать», «Выходные втроём»; напряжение партнёра — причина 'step' 275.47 (364).
// 6. Уход «сам» за родными от cfg498.care.hours ч в неделю cfg498.care.months месяцев подряд — усталость и запись
//    с подсказкой про отпуск за свой счёт (302 уже считает уход поводом).
// Под navigator.webdriver без window.__custody498On всё выключено (тест сверяет s побайтово). Отрисовка и окна не
// пишут; случайные числа игры не тратятся (h2752; rel — под calm498). Продолжение 274 снимает s.cust498.
const B498={};
for(const k of ['autonomousMonth','month27581','alimCase27581','effSched341','courtP446','kidsMenu341','transformLife274',
 'decisionItems24','decisionRecord24','decisionActive24','openDecision24','dismissKind59','topic270'])
 B498[k]=typeof window[k]==='function'?window[k]:null;
const C498=cfg498;
const Z498={kids:0};

// ---------- помощники ----------
function wd498(){try{return !!navigator.webdriver;}catch(e){return false;}}
function lab498(){try{return !wd498()||!!window.__custody498On;}catch(e){return false;}}
function on498(){return typeof s!=='undefined'&&!!s&&!s.dead&&!!s.clock&&lab498();}
function t498(){return s?.clock?.ticks??0;}
function fin498(x,d=0){const n=Number(x);return Number.isFinite(n)?n:d;}
function clamp498(x,a,b){return Math.max(a,Math.min(b,x));}
function h498(k){return typeof h2752==='function'?h2752('498|'+k):.5;}
function calm498(key,fn){
 const keep=Math.random;let a=Math.floor(h498('calm|'+key)*4294967296)>>>0;
 Math.random=function(){a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return((t^(t>>>14))>>>0)/4294967296;};
 try{return fn();}finally{Math.random=keep;}
}
function rd498(){return s?.cust498||null;}
function st498(){
 const z=s.cust498??={v:498,t0:t498(),init:0,ask:{},pre:{},pt:{},sc:{},last:-99,care:{n:0,rec:-999}};
 for(const k of ['ask','pre','pt','sc'])z[k]??={};
 z.care??={n:0,rec:-999};
 return z;
}
function live498(id){return (s?.people||[]).find(p=>p&&p.id===id&&p.alive!==false)||null;}
function money498(v){return typeof money==='function'?money(v):String(Math.round(v));}
function fill498(t,o={},g={}){
 return String(t??'')
  .replace(/\[([^\[\]|]*)\|([^\[\]|]*)\]/g,(_,a,b)=>s?.gender==='f'?b:a)
  .replace(/<([^<>|]*)\|([^<>|]*)>/g,(_,a,b)=>g.e==='f'?b:a)
  .replace(/\{([^{}|]*)\|([^{}|]*)\}/g,(_,a,b)=>g.n==='f'?b:a)
  .replace(/\{([A-Z])\}/g,(m,k)=>o[k]!==undefined?o[k]:m);
}
function pick498(v,key){return Array.isArray(v)?v[Math.floor(h498(key)*v.length)%v.length]:v;}
function city498(p){try{return typeof cityOf446==='function'?cityOf446(p):(p?.city18||'');}catch(e){return p?.city18||'';}}
function place498(cc,city){try{return typeof placeText446==='function'?placeText446(cc,city):city;}catch(e){return city;}}
function yrs498(a){return typeof years==='function'?years(a):String(a);}
function pct498(p){try{return typeof pct436==='function'?pct436(p):Math.round(p*100)+'%';}catch(e){return Math.round(p*100)+'%';}}
function when498(t){try{return typeof month273==='function'&&typeof monthOf273==='function'?month273(t,monthOf273):'';}catch(e){return '';}}
// Запись с классом режиссёра 277 (a — ответ, o — обычное). true — запись попала в «Историю».
function rec498(c,title,text){
 const tok='cust498'+c,head=s.log?.[0],on=typeof ctx277!=='undefined'&&Array.isArray(ctx277);
 if(on)ctx277.push(tok);
 try{log(title,text,'Семья',c==='a');}catch(e){console.error(e);}
 finally{if(on){const i=ctx277.lastIndexOf(tok);if(i>=0)ctx277.splice(i,1);}}
 return !!s.log?.length&&s.log[0]!==head;
}
function rel498(p,d,key,cause){
 if(!p||!d||!Object.keys(d).length)return;
 calm498('rel|'+key+'|'+p.id,()=>{try{if(cause&&typeof withCause27547==='function')withCause27547(cause,rel,null,[p,d]);else rel(p,d);}catch(e){}});
}
// e: {a,t,s} — ребёнку; {pt,ps} — второму родителю.
function fx498(k,E,e,key){
 if(!e)return;
 const d={};if(e.a)d.affection=e.a;if(e.t)d.trust=e.t;if(e.s)d.strain=e.s;
 if(k)rel498(k,d,key+'|k');
 const q={};if(e.pt)q.trust=e.pt;if(e.ps)q.strain=e.ps;
 if(E)rel498(E,q,key+'|e');
}
function own498(k){try{return typeof ownChild53==='function'&&ownChild53(k);}catch(e){return false;}}
function other498(k){try{return typeof otherParent446==='function'?otherParent446(k):null;}catch(e){return null;}}
function homeWith498(E){try{return typeof homeWith446==='function'&&homeWith446(E);}catch(e){return false;}}
function jailed498(p){try{return typeof jailed446==='function'&&jailed446(p);}catch(e){return false;}}
function with498(k){try{return typeof with27581==='function'?with27581(k):null;}catch(e){return null;}}
function cases498(){return s?.div27581?.c||null;}
function heroHome498(){try{return typeof heroAt278!=='function'||heroAt278().at==='home';}catch(e){return true;}}
function freq498(){try{return typeof freq277==='function'?freq277('cust498'):1;}catch(e){return 1;}}
function busyRe498(){return /(289|291|298|300|303|311|324|334|338|2781|339|342|361|363|446|447|452|459|498)$/;}
function busy498(){
 const re=busyRe498();
 return (s.pending||[]).some(q=>re.test(String(q?.type||'')))||(s.director277?.g?.held||[]).some(h=>re.test(String(h?.q?.type||'')));
}
function queue498(q){
 if(!Array.isArray(s.pending))return;
 if(s.pending.some(x=>x?.type==='cust498'&&x.k===q.k&&x.n===q.n))return;
 s.pending.push(q);
}
function unqueue498(k,id){
 if(Array.isArray(s.pending))s.pending=s.pending.filter(x=>!(x?.type==='cust498'&&x.k===k&&x.n===id));
 const g=s.director277?.g;if(g&&Array.isArray(g.held))g.held=g.held.filter(h=>!(h?.q?.type==='cust498'&&h.q.k===k&&h.q.n===id));
}
function minors498(E){return (s.people||[]).filter(k=>k&&k.alive!==false&&fin498(k.age,99)<18&&own498(k)&&other498(k)?.id===E.id);}
function pending446(id){const z=s?.cust446;return !!(z&&(z.mv?.[id]||z.out?.[id]));}
function drop498(q){if(Array.isArray(s.pending))s.pending=s.pending.filter(x=>x!==q&&!(x?.type==='cust498'&&x.k===q.k&&x.n===q.n));}
function after498(){try{save();}catch(e){}try{render();}catch(e){}}

// ---------- 1. Подросток просится ----------
// Можно ли: go — ребёнок живёт с вами, второй родитель в вашей стране; back — ребёнок живёт у второго родителя по делу.
function teenCase498(k,dir){
 if(!k||k.alive===false||!own498(k))return null;
 const a=fin498(k.age,0),[a0,a1]=C498.teen.age;if(a<a0||a>a1)return null;
 const E=other498(k);if(!E||fin498(E.age)<18||jailed498(E)||homeWith498(E)||pending446(E.id))return null;
 try{if(typeof episode410==='function'&&episode410(E))return null;}catch(e){}
 try{if(typeof awayLong289==='function'&&awayLong289(k))return null;}catch(e){}
 if(E.country!==s.country)return null;
 const kids=minors498(E);if(kids.length!==1||kids[0].id!==k.id)return null;
 const W=with498(k);
 if(dir==='go'){if(W)return null;if(k.country!==s.country)return null;}
 else{const c=cases498()?.[E.id];if(!W||W.id!==E.id||!c||c.st!=='done'||c.w!==E.id)return null;}
 return {k,E};
}
function stepHome498(){
 try{const P=typeof currentPartner==='function'?currentPartner():null;if(P&&P.alive!==false&&typeof livesWith75==='function'&&livesWith75(P))return P;}catch(e){}
 return null;
}
function goWhy498(k){
 const G=C498.teen.go,i=k.inner||{},why=[];let w=G.base;
 const tn=fin498(k.tension289);if(tn>0){w+=G.tension*Math.min(1,tn/100);if(tn>=30)why.push('tension');}
 if(fin498(i.strain)>=G.strainAt){w+=G.strain;why.push('strain');}
 const X=stepHome498();if(X&&other498(k)?.id!==X.id){w+=G.step;why.push('step');}
 return {w,why};
}
function backWhy498(k,E){
 const B=C498.teen.back,why=[];let w=B.base;
 const X=typeof mate446==='function'?mate446(E):null;if(X){w+=B.mate;why.push('mate');}
 if(s.cust446?.sc?.[k.id]?.home!=null){w+=B.home;why.push('home');}
 if(fin498(k.inner?.affection,60)>=B.bondAt){w+=B.bond;why.push('bond');}
 return {w,why};
}
function talkP498(k){
 const T=C498.teen.talk,i=k.inner||{};
 return clamp498(T.base+(fin498(i.trust,50)-50)/T.trust-fin498(i.strain)/T.strain-fin498(k.tension289)/T.tension,T.min,T.max);
}
// Дело «как после согласия»: возвращает откат (для расчёта суммы в окне — та же функция, что спишет).
function applyGo498(k,E){
 const had=!!s.div27581,C=(s.div27581??={c:{}}).c,cur=C[E.id],undo=[],t=t498();
 if(!had)undo.push(()=>{if(s.div27581&&!Object.keys(s.div27581.c||{}).length)delete s.div27581;});
 if(cur){const keep=JSON.parse(JSON.stringify(cur));undo.push(()=>{for(const x of Object.keys(cur))delete cur[x];Object.assign(cur,keep);});
  cur.st='done';cur.w=E.id;cur.how='teen498';cur.done=t;cur.kids=[...new Set([...(cur.kids||[]),k.id])];delete cur.refused;
  /* 498 (проверка): прежний график (alt, week, half498 — от прошлых лет у этого родителя) не включается сам: часы и половина
     алиментов — только через согласие и окно недели, как «Дети и алименты» 341. Ребёнок переехал — каникулы. */
  cur.v341=1;cur.sch341='hol';cur.t341=t;}
 else{C[E.id]={t,st:'done',w:E.id,how:'teen498',kids:[k.id],n:0,prev:null,done:t,v341:1,sch341:'hol',t341:t};undo.push(()=>{delete C[E.id];});}
 const a=k.country,b=k.city18;undo.push(()=>{k.country=a;k.city18=b;});
 k.country=E.country;const ec=city498(E);if(ec)k.city18=ec;
 return ()=>{for(const u of undo.reverse())u();};
}
function applyBack498(k,E){
 const cur=cases498()?.[E.id],undo=[];if(!cur)return ()=>{};
 const keep=JSON.parse(JSON.stringify(cur));undo.push(()=>{for(const x of Object.keys(cur))delete cur[x];Object.assign(cur,keep);});
 let I=0;try{I=typeof inc446==='function'?fin498(inc446(E)):0;}catch(e){I=0;}
 cur.st='done';cur.w='player';cur.how='teen498';cur.done=t498();cur.inc0=I;cur.cc=E.country;
 cur.w0=(typeof idxW446==='function'?fin498(idxW446(E.country),1):1)||1;
 const a=k.country,b=k.city18;undo.push(()=>{k.country=a;k.city18=b;});
 k.country=s.country;k.city18=residenceCity();
 return ()=>{for(const u of undo.reverse())u();};
}
function alimQuote498(E,fn){
 let r={in:0,out:0};const undo=fn();
 try{const z=alimCase27581(E.id,cases498()[E.id]);r={in:fin498(z?.in),out:fin498(z?.out)};}catch(e){}
 finally{undo();}
 return r;
}
function teenMonth498(){
 const z=st498(),t=t498(),f=freq498();
 if(busy498()||!heroHome498())return;
 for(const k of s.people||[]){
  if(!k||k.alive===false||fin498(k.age,99)>=18||!own498(k))continue;
  const a=z.ask[k.id]||{n:0,next:-1};
  if(a.n>=C498.teen.max||t<fin498(a.next,-1))continue;
  for(const dir of ['go','back']){
   const L=teenCase498(k,dir);if(!L)continue;
   const W=dir==='go'?goWhy498(k):backWhy498(k,L.E);
   if(h498('teen|'+dir+'|'+k.id+'|'+t)<W.w*f){queue498({type:'cust498',k:dir,n:k.id,pid:L.E.id,t,why:W.why[0]||'none'});z.last=t;return;}
  }
 }
}
function teenDone498(z,k,again){const a=z.ask[k.id]??={n:0,next:-1};a.n++;a.next=t498()+(again?C498.teen.again:C498.teen.gap);}
function teenMenu498(q){
 const k=live498(q.n),dir=q.k,L=teenCase498(k,dir);if(!L||L.E.id!==q.pid)return null;
 const {E}=L,T=T498.teen[dir],F=C498.teen.fx,z=st498(),key=dir+'|'+k.id+'|'+q.t,gg={e:E.gender,n:k.gender};
 const X=stepHome498(),mx=typeof mate446==='function'?mate446(E):null;
 const o={N:k.name,P:E.name,Q:T498.to[E.gender==='f'?'f':'m'],R:T498.role[E.gender==='f'?'f':'m'],C:place498(E.country,city498(E)),X:(dir==='go'?X:mx)?.name||''};
 const f=x=>fill498(x,o,gg);
 const end=(fn)=>()=>{drop498(q);try{fn();}catch(e){console.error(e);}after498();};
 const opts=[];let rows=[];
 if(dir==='go'){
  const A=alimQuote498(E,()=>applyGo498(k,E));
  opts.push({label:f(T.let),hint:A.out>=.5?f(T.letHint).replace('{S}',money498(A.out)):f(T.letHintNone),noTry351:true,fn:end(()=>{
   applyGo498(k,E);teenDone498(z,k);fx498(k,E,F.let,key+'|let');
   try{if(typeof childNote55==='function')childNote55(k,'Переехал'+(k.gender==='f'?'а':'')+' жить к '+(E.gender==='f'?'маме':'папе')+' — '+E.name);}catch(e){}
   rec498('a',f(T.recLet),f(T.recLetText));})});
  opts.push(chanceOpt436(f(T.talk),'498|talk|'+key,talkP498(k),ok=>end(()=>{teenDone498(z,k,!ok);fx498(k,null,ok?F.talkOk:F.talkNo,key+'|talk');rec498('a',f(ok?T.recTalkOk:T.recTalkNo),f(ok?T.recTalkOkText:T.recTalkNoText));})(),{word:T.talkWord}));
  opts.push({label:T.no,hint:f(T.noHint),fn:end(()=>{teenDone498(z,k);fx498(k,null,F.no,key+'|no');rec498('a',f(T.recNo),f(T.recNoText));})});
  rows=[{label:T.rowNow,value:f(T.rowNowV)},{label:T.rowTo,value:f(T.rowToV)},{label:T.rowWhy,value:f(T.why[q.why]||T.why.none)}];
 }else{
  const A=alimQuote498(E,()=>applyBack498(k,E));
  const take=()=>{applyBack498(k,E);teenDone498(z,k);fx498(k,E,{...F.take,...F.backE},key+'|take');
   try{if(typeof childNote55==='function')childNote55(k,'Снова живёт с вами');}catch(e){}};
  opts.push({label:T.take,hint:A.in>=.5?f(T.takeHint).replace('{S}',money498(A.in)):f(T.takeHintNone),noTry351:true,fn:end(()=>{take();rec498('a',f(T.recTake),f(T.recTakeText));})});
  opts.push(chanceOpt436(f(T.talk),'498|btalk|'+key,clamp498(C498.teen.talk.base+(fin498(E.inner?.trust,50)-50)/150-fin498(E.inner?.strain)/150,.1,.85),ok=>end(()=>{
   if(ok){take();rec498('a',f(T.recTalkOk),f(T.recTalkOkText));}else{teenDone498(z,k,true);fx498(k,null,F.stay,key+'|bno');rec498('a',f(T.recTalkNo),f(T.recTalkNoText));}})(),{word:T.talkWord}));
  opts.push({label:f(T.stay),hint:f(T.stayHint),fn:end(()=>{teenDone498(z,k);fx498(k,null,F.stay,key+'|stay');rec498('a',f(T.recStay),f(T.recStayText));})});
  rows=[{label:T.rowNow,value:f(T.rowNowV)},{label:T.rowWhy,value:f(T.why[q.why]||T.why.none)}];
 }
 rows.unshift({label:k.name,value:yrs498(k.age)});
 const main=opts.slice(0,2).map(x=>x.label);
 if(typeof nextCard273!=='undefined')nextCard273={kind:'cust498',area:'Семья',build:()=>({rows,need:[],more:[{title:T498.teen.title||'Как это устроено',text:T498.teen.more}],main,foot:opts.map(x=>x.label).filter(l=>!main.includes(l))})};
 let text=f(pick498(T.text,'txt|'+key));if(dir==='go'&&city498(E)!==residenceCity())text+=f(T.textFar);
 try{return show(f(T.title),text,opts);}finally{if(typeof nextCard273!=='undefined')nextCard273=null;}
}
function teenExpire498(){
 const z=st498(),t=t498();
 for(const q of [...(s.pending||[])].filter(q=>q?.type==='cust498'&&(q.k==='go'||q.k==='back'))){
  if(t-fin498(q.t)<C498.teen.wait)continue;
  const k=live498(q.n);unqueue498(q.k,q.n);if(!k)continue;
  teenDone498(z,k);fx498(k,null,C498.teen.fx.late,'late|'+q.k+'|'+k.id+'|'+q.t);
 }
}

// ---------- 2. Неделя через неделю ----------
if(lab498()){
 try{if(typeof div341Cfg==='object'&&div341Cfg.sched&&!div341Cfg.sched.half498)div341Cfg.sched.half498={h:C498.half.h,d:C498.half.d,n:C498.half.n};}catch(e){}
 try{if(typeof T341==='object'){if(T341.sched)T341.sched.half498=T498.half.sched;if(T341.schedIn)T341.schedIn.half498=T498.half.schedIn;}}catch(e){}
}
function halfOk498(c,E){try{return typeof sameCity341==='function'&&sameCity341(E);}catch(e){return false;}}
function halfNow498(id,c){
 try{const v=typeof visitCase341==='function'?visitCase341(id,c):null;return !!v&&typeof effSched341==='function'&&effSched341(c,v.E)==='half498';}catch(e){return false;}
}
if(B498.effSched341)effSched341=function(c,E,...a){
 if(c&&c.sch341==='half498'&&!halfOk498(c,E))return 'hol';
 return B498.effSched341.call(this,c,E,...a);
};
if(B498.alimCase27581)alimCase27581=function(id,c,...a){
 const z=B498.alimCase27581.call(this,id,c,...a);
 try{
  /* 498 (проверка): половина алиментов — по тому же графику, что часы недели 341 (visitCase341 + effSched341). */
  if(z&&c&&on498()&&c.st==='done'&&c.w&&c.w!=='player'&&c.sch341==='half498'&&z.out>0&&halfNow498(id,c)){z.out*=C498.half.alim;z.half498=C498.half.alim;}
 }catch(e){console.error(e);}
 return z;
};
// 498 (проверка): один из родителей переехал в другой город — «неделя через неделю» снимается (каникулы), а не ждёт
// возвращения: иначе после переезда обратно 20 ч в неделе и половина алиментов включались бы сами, без согласия и окна недели.
function halfMonth498(){
 const C=cases498();if(!C)return;
 for(const id of Object.keys(C)){
  const c=C[id];if(!c||c.sch341!=='half498'||c.st!=='done'||!c.w||c.w==='player')continue;
  const E=live498(id);if(!E||halfOk498(c,E))continue;
  c.sch341='hol';c.t341=t498();
  rec498('a',fill498(T498.half.recNo,{P:E.name},{e:E.gender}),fill498(T498.half.recOff,{P:E.name},{e:E.gender}));
 }
}
function halfP498(E){try{return clamp498((typeof agreeChance27581==='function'?agreeChance27581(E):.5)+C498.half.agree,.05,.9);}catch(e){return .4;}}
function chooseHalf498(id,ok){
 const c=cases498()?.[id],E=live498(id);if(!c||!E)return;
 c.hN498=fin498(c.hN498)+1;
 if(!ok){try{if(typeof retry436==='object'&&retry436)retry436.after('half498',id,fin498(C498.half.retry,6));}catch(e){}rec498('a',fill498(T498.half.recNo,{P:E.name},{e:E.gender}),fill498(T498.half.recNoText,{P:E.name},{e:E.gender}));try{save();}catch(e){}return kidsMenu341(id);}
 const H0=typeof hoursOf341==='function'?fin498(hoursOf341(c,E)):0,H1=C498.half.h;
 const go=()=>{try{setSched341(id,'half498');}catch(e){console.error(e);}};
 if(H1>H0&&typeof gate276==='function'&&!gate276({label:(T341?.weekLine||'')+' · '+T498.half.sched,hours:H1-H0,area:'family',go,back:()=>kidsMenu341(id)}))return;
 go();after498();kidsMenu341(id);
}
if(B498.kidsMenu341)kidsMenu341=function(id,...a){
 if(!on498())return B498.kidsMenu341.call(this,id,...a);
 const c=cases498()?.[id],E=live498(id);
 let v=null;try{v=c&&typeof visitCase341==='function'?visitCase341(id,c):null;}catch(e){v=null;}
 if(!v||!E||c.st!=='done'||c.w==='player')return B498.kidsMenu341.call(this,id,...a);
 const sh=show;
 show=function(title,text,opts,...r){
  show=sh;
  try{
   if(Array.isArray(opts)){
    const cur=typeof effSched341==='function'?effSched341(c,E):null,near=halfOk498(c,E),p=halfP498(E);
    let out=0;try{const z=alimCase27581(id,c);out=fin498(z?.out);}catch(e){}
    const after=cur==='half498'?out:out*C498.half.alim;
    let again='';try{again=typeof retry436==='object'&&retry436?retry436.why('half498',id):'';}catch(e){again='';}
    /* 498 (проверка): после отказа — пауза retry436 (иначе бросок повторялся бы сразу до «да»). */
    const why=!near?T498.half.why:again;
    const label=fill498(T498.half.btn,{H:String(C498.half.h)});
    const hint=why||(cur==='half498'?(T341?.schedNow||''):(after>=.5?fill498(T498.half.hint,{P:E.name,D:pct498(p),S:money498(after)}):fill498(T498.half.hintNone,{P:E.name,D:pct498(p)})));
    const o=cur==='half498'||why?{label,hint,disabled:true,why:why||undefined,fn:()=>{}}:chanceOpt436(label,'498|half|'+id+'|'+fin498(c.hN498),p,ok=>chooseHalf498(id,ok),{word:'согласится'});
    if(!why&&cur!=='half498')o.hint=hint;
    const i=opts.findIndex(x=>x&&/·\s*\d+\s*ч\/нед\.$/.test(String(x.label||''))&&/как получится/.test(String(x.label)));
    opts.splice(i>=0?i:Math.max(0,opts.length-1),0,o);
   }
  }catch(e){console.error(e);}
  return sh.call(this,title,text,opts,...r);
 };
 try{return B498.kidsMenu341.call(this,id,...a);}finally{show=sh;}
};

// ---------- 3. Предупреждение о переезде ----------
function preCase498(id){
 const C=cases498(),c=C?.[id],E=live498(id);if(!c||!E||c.st!=='done'||c.w!==id||pending446(id))return null;
 const plan=E.agency55?.plan;if(!plan||plan.kind!=='home'||plan.status!=='active'||t498()>=fin498(plan.due))return null;
 if(E.country!==s.country)return null;
 let kids=[];try{kids=typeof kidsList446==='function'?kidsList446(c.kids):[];}catch(e){kids=[];}
 kids=kids.filter(k=>k.country===E.country);if(!kids.length)return null;
 return {c,E,plan,kids};
}
function preMonth498(){
 const z=st498(),C=cases498();if(!C)return;
 for(const id of Object.keys(C)){
  const L=preCase498(id);if(!L)continue;
  const pr=z.pre[id];if(pr&&pr.plan===L.plan.id)continue;
  z.pre[id]={plan:L.plan.id,t:t498()};
  queue498({type:'cust498',k:'pre',n:id,t:t498()});
 }
 for(const id of Object.keys(z.pre)){
  const pr=z.pre[id],E=live498(id),plan=E?.agency55?.plan;
  if(pr.kids&&!pr.done&&s.cust446?.out?.[id]&&typeof stay446==='function'){pr.done=1;try{stay446(id,'refuse');}catch(e){console.error(e);}continue;}
  /* 498 (проверка): договорённость — только об этом переезде. План кончился без переезда (отложен 350, пересмотрен) — сразу
     снимается: иначе другой переезд того же родителя в ближайшие полгода оставлял детей у вас задним числом. Переезд
     446 видит в тот же месяц (adultMonth55 — раньше month27581), поэтому ждать нечего. */
  if(!plan||plan.id!==pr.plan||plan.status!=='active'){if(!s.cust446?.out?.[id])delete z.pre[id];}
 }
}
function stayP498(E,kind,kids){
 const S=C498.pre[kind],i=E.inner||{};let x=S.base+(fin498(i.trust,50)-50)/S.trust-fin498(i.strain)/S.strain;
 if(kind==='kids'&&kids?.length){const old=kids.filter(k=>fin498(k.age)>=10);if(old.length)x+=old.reduce((n,k)=>n+(fin498(k.inner?.affection,60)-60),0)/old.length/S.kids;}
 return clamp498(x,S.min,S.max);
}
function preMenu498(q){
 const id=q.n,L=preCase498(id);if(!L)return null;
 const {E,plan,kids}=L,T=T498.pre,z=st498(),gg={e:E.gender},o={P:E.name,K:typeof names446==='function'?names446(kids):kids.map(k=>k.name).join(T498.and),D:when498(plan.due)},f=x=>fill498(x,o,gg);
 const end=fn=>()=>{drop498(q);(z.pre[id]??={plan:plan.id,t:t498()}).ans=1;try{fn();}catch(e){console.error(e);}after498();};
 const key=id+'|'+plan.id;
 const opts=[
  chanceOpt436(T.stay,'498|pstay|'+key,stayP498(E,'stay'),ok=>end(()=>{
   if(ok){const a=E.agency55;if(a&&a.plan===plan){plan.status='interrupted';a.plan=null;a.nextReview=t498()+12;try{a.history?.push({tick:t498(),text:f(T.note)});}catch(e){}}rec498('a',f(T.recStay),f(T.recStayText));}
   else{fx498(null,E,C498.pre.fx.stayNo,key+'|stay');rec498('a',f(T.recStayNo),f(T.recStayNoText));}})(),{word:T.stayWord}),
  chanceOpt436(T.kids,'498|pkids|'+key,stayP498(E,'kids',kids),ok=>end(()=>{
   const pr=z.pre[id]??={plan:plan.id,t:t498()};
   if(ok){pr.kids=1;rec498('a',f(T.recKids),f(T.recKidsText));}
   else{fx498(null,E,C498.pre.fx.kidsNo,key+'|kids');rec498('a',f(T.recKidsNo),f(T.recKidsNoText));}})(),{word:T.kidsWord}),
  {label:T.ok,fn:end(()=>{})}];
 const rows=[{label:T.rowKids,value:kids.map(k=>k.name+', '+yrs498(k.age)).join(' · ')},{label:T.rowWhen,value:f(T.rowWhenV)}];
 const main=opts.slice(0,2).map(x=>x.label);
 if(typeof nextCard273!=='undefined')nextCard273={kind:'cust498',area:'Семья',build:()=>({rows,need:[],more:[{title:'Как это устроено',text:T.more}],main,foot:[T.ok]})};
 try{return show(f(T.title),f(T.text),opts);}finally{if(typeof nextCard273!=='undefined')nextCard273=null;}
}

// ---------- 4. Суд видит новых партнёров ----------
function courtAdj498(E,kids){
 const K=C498.court,why=[];let x=0;
 try{
  const X=typeof mate446==='function'?mate446(E):null;
  if(X){const bad=(kids||[]).some(k=>s.cust446?.sc?.[k.id]?.home!=null);if(bad){x+=K.mateBad;why.push('mateBad');}else{x+=K.mateE;why.push('mateE');}}
  const P=stepHome498();
  if(P&&P.id!==E.id){const old=(kids||[]).filter(k=>fin498(k.age)>=6);const bad=old.length&&old.some(k=>!!s.cust498?.sc?.[k.id]?.[P.id]?.bad);/* 498 (проверка): не прошлые партнёры */
   if(bad){x+=K.mateHeroBad;why.push('mateHeroBad');}else{x+=K.mateHero;why.push('mateHero');}}
 }catch(e){}
 return {x,why};
}
if(B498.courtP446)courtP446=function(kind,E,kids,m,...a){
 const p=B498.courtP446.call(this,kind,E,kids,m,...a);
 if(!on498())return p;
 try{const K=cfg446.court,{x}=courtAdj498(E,kids);if(!x)return p;return clamp498(p+x,K.min,K.max);}catch(e){return p;}
};

// ---------- 5. Сцены вашего ребёнка и вашего партнёра ----------
function stepKids498(P){
 return (s.people||[]).filter(k=>k&&k.alive!==false&&own498(k)&&fin498(k.age,99)<18&&!with498(k)&&k.country===s.country&&(k.city18||residenceCity())===residenceCity()&&other498(k)?.id!==P.id);
}
function stepScene498(k,P,pt){
 const S=C498.step,a=fin498(k.age),sc=(rd498()?.sc?.[k.id]?.[P.id])||{},n=t498()-fin498(pt,t498());
 const list=[];
 if(a>=S.age[0]&&a<=S.age[1]&&!sc.rule)list.push('rule');
 if(a>=S.name[0]&&a<=S.name[1]&&!sc.name&&n<=S.nameWithin)list.push('name');
 if(a>=S.age[0]&&!sc.trip)list.push('trip');
 for(const kind of list)if(h498('st|'+kind+'|'+k.id+'|'+t498())<S.p*freq498())return kind;
 return null;
}
function stepMonth498(first){
 const z=st498(),t=t498(),P=stepHome498();
 for(const id of Object.keys(z.pt))if(!P||P.id!==id)delete z.pt[id];
 if(!P)return;
 if(z.pt[P.id]==null){z.pt[P.id]=first?t-999:t;return;}
 if(busy498()||!heroHome498()||t-fin498(z.last,-99)<C498.step.gap)return;
 for(const k of stepKids498(P)){
  const kind=stepScene498(k,P,z.pt[P.id]);
  if(kind){queue498({type:'cust498',k:'st',s:kind,n:k.id,x:P.id,t});z.last=t;return;}
 }
}
function stepMenu498(q){
 const k=live498(q.n),X=live498(q.x),P=stepHome498();
 if(!k||!X||!P||P.id!==X.id||fin498(k.age,99)>=18||with498(k))return null;
 const S=T498.step[q.s];if(!S)return null;
 const z=st498(),F=C498.step.fx,key=q.s+'|'+k.id+'|'+q.t,gg={e:X.gender,n:k.gender};
 const sc=(z.sc[k.id]??={})[X.id]??={};sc[q.s]=t498();z.last=t498();
 const o={N:k.name,X:X.name},f=x=>fill498(x,o,gg);
 const end=fn=>()=>{drop498(q);try{fn();}catch(e){console.error(e);}after498();};
 const ap=(e,tag)=>{if(!e)return;if(e.kid)rel498(k,{affection:e.kid.a||0,trust:e.kid.t||0},key+'|k|'+tag);if(e.ks){rel498(k,{strain:e.ks},key+'|ks|'+tag);sc.bad=1;}
  if(e.x)rel498(X,{affection:e.x.a||0},key+'|x|'+tag);if(e.xs)rel498(X,{strain:e.xs},key+'|xs|'+tag,'step');};
 const rec=t=>rec498('a',f(S.rec),f(t));
 let opts=[];
 if(q.s==='rule')opts=[
  {label:S.kid,hint:f(S.kidHint),fn:end(()=>{ap(F.rule,'kid');rec(S.recKid);})},
  {label:S.x,hint:f(S.xHint),fn:end(()=>{ap(F.ruleX,'x');rec(S.recX);})},
  chanceOpt436(S.talk,'498|st|'+key+'|talk',clamp498(C498.step.talk.base+(fin498(k.inner?.trust,50)-50)/C498.step.talk.trust-fin498(k.inner?.strain)/C498.step.talk.strain,C498.step.talk.min,C498.step.talk.max),ok=>end(()=>{ap(ok?F.talkOk:F.talkNo,'talk');rec(ok?S.recOk:S.recNo);})(),{word:S.talkWord})];
 else if(q.s==='name')opts=[
  {label:S.free,fn:end(()=>{ap(F.nameFree,'free');rec(S.recFree);})},
  {label:S.wait,fn:end(()=>{ap(F.nameWait,'wait');rec(S.recWait);})}];
 else{
  const cost=Math.round(fin498(c()?.cost)*C498.step.trip),short=Math.max(0,cost-fin498(s.cash)),why=short>0?fill498(S.goCash,{S:money498(short)}):'';
  const pP=clamp498(C498.step.pair.base+(fin498(k.inner?.affection,60)-60)/C498.step.pair.kidA,C498.step.pair.min,C498.step.pair.max);
  const go=chanceOpt436(fill498(S.go,{S:money498(cost)}),'498|st|'+key+'|go',clamp498(pP+.15,.1,.9),ok=>end(()=>{if(!spend231(cost,'Выходные втроём'))return;ap(ok?F.tripOk:F.tripNo,'go');rec(ok?S.recOk:S.recNo);})(),{word:S.goWord,why:why||undefined});
  opts=[go,
   chanceOpt436(S.pair,'498|st|'+key+'|pair',pP,ok=>end(()=>{ap(ok?F.tripPay:F.tripNo,'pair');rec(ok?S.recPairOk:S.recPairNo);})(),{word:S.pairWord}),
   {label:S.no,fn:end(()=>{rec(S.recSkip);})}];
 }
 const main=opts.filter(x=>!x.disabled).slice(0,2).map(x=>x.label);
 const rows=[{label:T498.step.rowKid,value:k.name+', '+yrs498(k.age)},{label:T498.step.rowX,value:X.name}];
 if(typeof nextCard273!=='undefined')nextCard273={kind:'cust498',area:'Семья',build:()=>({rows,need:[],more:[{title:'Как это устроено',text:T498.step.more}],main,foot:opts.map(x=>x.label).filter(l=>!main.includes(l))})};
 try{return show(f(S.title),f(pick498(S.text,'txt|'+key)),opts);}finally{if(typeof nextCard273!=='undefined')nextCard273=null;}
}

// ---------- 6. Уход «сам» ----------
function careMonth498(){
 const z=st498(),C=C498.care;
 let h=0;try{h=typeof elderSelfHours58==='function'?fin498(elderSelfHours58()):0;}catch(e){h=0;}
 if(h<C.hours){z.care.n=0;return;}
 z.care.n++;
 if(z.care.n<C.months)return;
 /* 498 (проверка): неделя не сходится — перегрузку и её цену уже считает 276 (те же часы ухода в неделе), без второго счёта. */
 let short=false;try{const m=typeof timeState276==='function'?timeState276().month:null;short=!!(m&&m.tick===t498()&&m.short);}catch(e){}
 if(!short&&s.clock&&Number.isFinite(s.clock.fatigue))s.clock.fatigue=Math.min(100,s.clock.fatigue+C.fat);
 if(t498()-fin498(z.care.rec,-999)>=C.rec){
  const who=(s.people||[]).filter(p=>p&&p.alive!==false&&p.aging58?.care?.mode==='self').sort((a,b)=>fin498(b.aging58.care.hours)-fin498(a.aging58.care.hours))[0];
  if(who&&rec498('o',fill498(T498.care.rec,{N:who.name}),fill498(T498.care.text,{N:who.name,H:String(Math.round(h))})))z.care.rec=t498();
 }
}

// ---------- окна ----------
function skip498(q){
 if(s.pending[0]===q)s.pending.shift();
 try{save();}catch(e){}
 if(s.pending.length)return resolvePending();
 if(!$('#modal').open&&typeof settleChoice==='function'){window.__gateRestore277=1;try{settleChoice();}finally{window.__gateRestore277=0;}return;}
 try{render();}catch(e){}
}
function openWin498(q){
 if(!on498())return skip498(q);
 let r=null;
 if(q.k==='go'||q.k==='back')r=teenMenu498(q);
 else if(q.k==='pre'){if(preCase498(q.n)){if(s.pending[0]===q)s.pending.shift();return preMenu498Item(q.n);}}
 else if(q.k==='st')r=stepMenu498(q);
 if(r===null||r===undefined){if($('#modal').open)return r;return skip498(q);}
 return r;
}
function preMenu498Item(id){return preMenu498({type:'cust498',k:'pre',n:id,t:t498()});}

// ---------- «Ожидают ответа» ----------
function items498(){
 const z=rd498();if(!z||!on498()||fin498(s.age)<18)return [];
 const out=[];
 for(const q of s.pending||[]){
  if(q?.type!=='cust498')continue;
  if((q.k==='go'||q.k==='back')){const k=live498(q.n),L=teenCase498(k,q.k);if(!L)continue;
   out.push({ref:{kind:'cust498',id:q.k+'|'+q.n},q:{person:q.n,kind:'cust498',status:'offered'},title:fill498(q.k==='go'?T498.teen.item:T498.teen.itemBack,{N:k.name,Q:T498.to[L.E.gender==='f'?'f':'m']}),note:T498.teen.itemNote,expires:fin498(q.t)+C498.teen.wait});}
 }
 for(const id of Object.keys(z.pre||{})){
  const L=preCase498(id),pr=z.pre[id];if(!L||pr.kids||pr.ans)continue;
  out.push({ref:{kind:'cust498',id:'pre|'+id},q:{person:id,kind:'cust498',status:'offered'},title:fill498(T498.pre.item,{P:L.E.name}),note:T498.pre.itemNote,expires:fin498(L.plan.due)});
 }
 return out.filter(it=>!(typeof snoozed270==='function'&&snoozed270(it.ref,it.q)));
}
if(B498.decisionItems24)decisionItems24=function(...a){
 const list=B498.decisionItems24.apply(this,a);
 try{
  const add=items498();
  if(!Array.isArray(list)||!add.length)return list;
  const i=list.findIndex(x=>x?.ref?.kind==='thought2771');
  return i>=0?[...list.slice(0,i),...add,...list.slice(i)]:[...list,...add];
 }catch(e){console.error(e);return list;}
};
if(B498.decisionRecord24)decisionRecord24=function(ref,...a){return ref?.kind==='cust498'?{person:String(ref.id).split('|')[1],kind:'cust498',status:'offered'}:B498.decisionRecord24.call(this,ref,...a);};
if(B498.decisionActive24)decisionActive24=function(ref,...a){return ref?.kind==='cust498'?items498().some(i=>i.ref.id===ref.id):B498.decisionActive24.call(this,ref,...a);};
if(B498.openDecision24)openDecision24=function(kind,id,...a){
 if(kind!=='cust498')return B498.openDecision24.call(this,kind,id,...a);
 const [k,pid]=String(id).split('|');
 if(k==='pre')return preMenu498Item(pid);
 const q=(s.pending||[]).find(x=>x?.type==='cust498'&&x.k===k&&x.n===pid);
 return q?teenMenu498(q):null;
};
if(B498.dismissKind59)dismissKind59=function(ref,...a){return ref?.kind==='cust498'?(decisionActive24(ref)?'snooze':null):B498.dismissKind59.call(this,ref,...a);};
if(B498.topic270)topic270=function(ref,q,...a){return ref?.kind==='cust498'?'cust498:'+ref.id:B498.topic270.call(this,ref,q,...a);};

// ---------- месяц ----------
function month498(){
 if(!on498()||fin498(s.age)<18)return;
 const z=st498(),first=!z.init;z.init=1;z.mt=t498();
 teenExpire498();
 preMonth498();
 careMonth498();
 halfMonth498();
 stepMonth498(first);
 if(!first)teenMonth498();
}
if(B498.autonomousMonth)autonomousMonth=function(...a){
 const out=B498.autonomousMonth.apply(this,a);
 try{month498();}catch(e){console.error(e);}
 return out;
};
// Договорились заранее, что дети останутся с вами: как только 446 увидит переезд — дети сразу с вами.
if(B498.month27581)month27581=function(...a){
 const out=B498.month27581.apply(this,a);
 try{
  const z=rd498();
  if(z&&on498())for(const id of Object.keys(z.pre||{})){
   const pr=z.pre[id];
   if(pr.kids&&!pr.done&&s.cust446?.out?.[id]&&typeof stay446==='function'){pr.done=1;stay446(id,'refuse');}
  }
 }catch(e){console.error(e);}
 return out;
};

// ---------- 478: семейные окна ждут окна 498 ----------
// 498 (проверка): окно «Хочу жить к папе», «Скоро переезд», сцены — семейное: busy298…339, waitsRe452/461 (famWait478)
// и окна 446 (busyRe446) ждут его, как оно ждёт их (busyRe498). Ключ записей 498 — весь заголовок (cfg478.key).
try{
 if(typeof cfg478==='object'&&cfg478){
  if(cfg478.fam instanceof RegExp&&!/cust498/.test(cfg478.fam.source))cfg478.fam=new RegExp(cfg478.fam.source.replace(/\)\$$/,'|cust498)$'));
  if(Array.isArray(cfg478.key))for(const k of ['cust498a','cust498o'])if(!cfg478.key.includes(k))cfg478.key.push(k);
 }
}catch(e){console.error(e);}
if(typeof busyRe446==='function'){
 const b446=busyRe446;
 busyRe446=function(...a){const re=b446.apply(this,a);try{if(!lab498()||!(re instanceof RegExp)||/cust498/.test(re.source))return re;return new RegExp(re.source.replace(/\)\$$/,'|cust498)$'));}catch(e){return re;}};
}

// ---------- продолжение 274 ----------
if(B498.transformLife274)transformLife274=function(F,O,...rest){
 const out=B498.transformLife274.call(this,F,O,...rest);
 try{if(F&&F!==O)delete F.cust498;}catch(e){console.error(e);}
 return out;
};
