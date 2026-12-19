// 382 «Характер решает» (решение владелицы 19–20.12): развилка в «Ожидают ответа», на которую вы не ответили к сроку,
// не закрывается сама самым безопасным исходом — её решает сам герой: по чертам (277.2, ключи char.*), ценностям
// (values2772) и обстоятельствам (деньги, работа, дети, возраст, силы, кто зовёт). Таблица развилок, веса и тексты —
// char382-data.js.
//   Когда: в последний месяц, когда ответить ещё можно (срок пункта + off), в начале хода месяца — до того, как ход
// снимет пункт; вы всегда успеваете сами. Пункт, отложенный «×» (notices270) или спрятанный шлюзом, не решается.
//   Как: тем же путём, что ваше нажатие, — открывается окно развилки (openDecision24), вариант выбирается по подписи
// на экране и нажимается (choose(i)): серые не выбираются; по деньгам — только если по карману («немного» 325 —
// только без заметных трат); нужна неделя (276) и она не сходится — окна «Неделя не сходится» нет, берётся
// следующий вариант (без часов). Броски, проверки, деньги, записи окна — как при нажатии (число на кнопке = исход).
//   Запись «Вы решили сами · …» и почему (источник 'char382' в контексте режиссёра 277 — строка в director277-data.js).
//   Подсказка: в окне развилки — «Если не ответите до конца …, вы, скорее всего, выберете: «…»» — тот же выбор
// (pick382), только чтение.
//   Работает при «Самостоятельности» 325 «немного» и «заметно»; «нет» — как раньше. Под navigator.webdriver без
// window.__char382On выключено (s побайтово). Старое сохранение — с первого месяца (задним числом ничего),
// продолжение 274 — как у нового героя. Случайные числа игры сам не тратит (выбор — h2752), отрисовка и подсказка
// ничего не пишут.
const B382={};
for(const k of ['advanceMonth','openDecision24','gate276','transformLife274','autoMenu325'])
 B382[k]=typeof window[k]==='function'?window[k]:null;
const C382=char382Cfg,T382=char382T;

// ---------- помощники ----------
function wd382(){try{return !!navigator.webdriver;}catch(e){return false;}}
function h382(k){return typeof h2752==='function'?h2752('382|'+k):.5;}
function tick382(){return s?.clock?.ticks??0;}
function lv382(){try{return typeof lvl325==='function'?lvl325():'off';}catch(e){return 'off';}}
function on382(){
 if(!s||s.dead||!s.clock)return false;
 try{if(wd382()&&!window.__char382On)return false;}catch(e){return false;}
 if((s.age||0)<C382.age)return false;
 return C382.levels.includes(lv382());
}
function yo382(t){return String(t??'').replace(/ё/g,'е').replace(/Ё/g,'Е').replace(/[\s\u00a0\u202f]+/g,' ').trim();}
function fill382(t,o={},p=null){
 const hf=s?.gender==='f',pf=p?.gender==='f';
 return String(t??'').replace(/\[([^\[\]|]*)\|([^\[\]]*)\]/g,(m,a,b)=>hf?b:a)
  .replace(/\{([^{}|]*)\|([^{}]*)\}/g,(m,a,b)=>pf?b:a)
  .replace(/\{([A-Za-z])\}/g,(m,k)=>o[k]??'');
}
function cap382(t){t=String(t||'');return t?t[0].toUpperCase()+t.slice(1):t;}
// Записи 382 идут в шлюз 277 со своим источником: правило director277-data.js {fn:'char382'}.
function ctx382(fn){
 const on=typeof ctx277!=='undefined'&&Array.isArray(ctx277);
 if(on)ctx277.push('char382');
 try{return fn();}finally{if(on){const i=ctx277.lastIndexOf('char382');if(i>=0)ctx277.splice(i,1);}}
}

// ---------- таблица развилок ----------
function re382(x){return x instanceof RegExp?x:new RegExp(String(x));}
const K382={};
for(const [key,k] of Object.entries(char382Kinds)){
 K382[key]={...k,key,refs:k.ref==null?[]:Array.isArray(k.ref)?k.ref:[k.ref],subRe:k.sub?re382(k.sub):null,qtRe:k.qt?re382(k.qt):null,
  thenRe:(k.then||[]).map(re382),
  opts:k.opts.map(([re,tags,w])=>{const t=String(tags).split(/\s+/).filter(Boolean);return {re:re382(re),tags:new Set(t),grp:['yes','no','half','later'].find(g=>t.includes(g))||'yes',w};})};
}
function kindOf382(it){
 const r=it?.ref;if(!r)return null;
 for(const K of Object.values(K382)){
  if(!K.refs.includes(r.kind))continue;
  if(K.st&&it.q?.status!==K.st)continue;
  if(K.subRe&&!K.subRe.test(String(it.q?.kind??'')))continue;
  if(K.qtRe&&!K.qtRe.test(String(it.q?.q?.type??'')))continue;
  return K;
 }
 return null;
}
// Последний месяц, когда ответить ещё можно.
function kindOfQ382(q){return q?Object.values(K382).find(K=>K.qtype&&K.qtype===q.type)||null:null;}
function due382(it,K){
 const e=Number.isFinite(it?.expires)?it.expires:Number.isFinite(it?.q?.expires)?it.q.expires:null;
 return e==null?null:e+(K.off??-1);
}
function refKey382(r){return r?r.kind+':'+r.id:'';}
function items382(){let L=[];try{L=decisionItems24()||[];}catch(e){L=[];}return L.filter(i=>i&&i.ref);}
function itemOf382(ref){return items382().find(i=>refKey382(i.ref)===refKey382(ref))||null;}
// Человек развилки (только чтение).
function person382(it){
 const q=it?.q||{};
 if(it?.held&&q.id!=null){const p=typeof living==='function'?living(q.id):null;if(p)return p;}
 for(const f of ['person','personId','host','parentId','pid','parent']){const id=q[f];if(id!=null&&typeof id!=='object'){const p=typeof living==='function'?living(id):null;if(p)return p;}}
 try{if(it?.ref?.kind==='loan344'&&typeof reqOpen344==='function'){const r=reqOpen344();if(r?.pid!=null)return living(r.pid)||null;}}catch(e){}
 return null;
}

// ---------- что тянет героя (только чтение) ----------
function traitMul382(key){
 try{if(typeof traitsOn2772==='function'&&!traitsOn2772())return 1;}catch(e){return 1;}
 const k=typeof traitKeys2772==='object'?traitKeys2772[key]:null;if(!k)return 1;
 let v=1;for(const id of s.character43?.ids||[]){const x=traitFx2772?.[id]?.[key];if(x!=null)v*=x;}
 const lim=k.lim||[.5,1.5];return Math.min(lim[1],Math.max(lim[0],v));
}
function monthCost382(){try{return Math.max(1,c().cost/12);}catch(e){return 1;}}
function kidsHome382(){return (s.people||[]).filter(p=>p&&p.alive&&p.age<18&&(p.bio27?.parents||[]).includes('player')).length;}
function idle382(){
 if(s.age<18||s.job)return false;
 if(s.path16?.study)return false;
 if(s.pension283?.ret)return false;
 return true;
}
// Множители по меткам: {tag, mul, w — почему}.
function factors382(K,it){
 const F=[],add=(tag,mul,w)=>{if(Number.isFinite(mul)&&Math.abs(mul-1)>.001)F.push({tag,mul,w});};
 for(const d of ['bold','safe','home','social','work','care','thrift'])add(d,traitMul382('char.'+d),'t.'+d);
 add('family',Math.sqrt(traitMul382('char.care')),'t.care');
 let vals=[];try{vals=typeof values2772==='function'?values2772(s)||[]:[];}catch(e){vals=[];}
 vals.slice(0,2).forEach((v,i)=>{const m=char382Values[v];if(!m)return;for(const [tag,x] of Object.entries(m))add(tag,Math.pow(x,i?.5:1),'v.'+v);});
 const M=(Number(s.cash)||0)/monthCost382();
 if(idle382())add('work',1.7,'c.idle');
 if(s.pension283?.ret)add('work',.5,'c.retired');
 if(M<2){add('thrift',1.5,'c.broke');add('work',1.25,'c.broke');}
 else if(M>24)add('thrift',.85,'c.rich');
 if(kidsHome382()){add('home',1.15,'c.kids');add('family',1.1,'c.kids');add('bold',.85,'c.kids');}
 if(s.age>=60){add('bold',.8,'c.old');add('home',1.15,'c.old');add('work',.8,'c.old');}
 else if(s.age<26)add('bold',1.12,'c.young');
 if((s.clock?.fatigue||0)>=70||(s.health??100)<40){add('effort',.55,'c.tired');add('social',.85,'c.tired');}
 if((s.mood??50)<30){add('social',.85,'c.sad');add('home',1.1,'c.sad');}
 // сама развилка
 const q=it?.q||{},p=person382(it);
 if(K.ctx==='person'||K.ctx==='trip'||K.ctx==='elder'){
  const b=Math.max(0,Math.min(100,p?.bond??30))/100;
  add('social',.6+.9*b,b>=.5?'x.close':'x.far');add('care',.6+.9*b,b>=.5?'x.close':'x.far');add('no',1.25-.6*b,b>=.5?'x.close':'x.far');
  try{if(p&&typeof relative2757==='function'&&relative2757(p))add('care',1.2,'x.kin');}catch(e){}
 }
 if(K.ctx==='elder'&&p&&/^(Мать|Отец)$/.test(p.role||''))add('family',1.25,'x.parent');
 if(K.ctx==='trip'){
  const rows=q.quote?.rows||[],mine=rows.filter(r=>r&&r.payer==='player').reduce((n,r)=>n+(Number(r.amount)||0),0);
  if(!mine&&rows.length)add('thrift',.9,'x.host');
 }
 if(K.ctx==='partner'||K.ctx==='kids'){
  const t=p?.inner?.trust??50,st=p?.inner?.strain??20;
  add('family',(.55+t/100)*(1.15-st/100),t>=60&&st<30?'x.trust':'x.strain');
  if(st>=40)add('no',1.3,'x.strain');
 }
 if(K.ctx==='kids'){
  if(s.age>=40)add('family',.7,'x.late');
  if(kidsHome382()>=2)add('family',.7,'x.enough');
 }
 if(K.ctx==='job'){
  const v=q.vacancy||{};
  // Одна новая работа за раз: уже приняли другой оффер или вышли на работу в этом месяце — остальное отпускаете.
  const other=(s.path16?.jobApplications||[]).some(a=>a&&a!==q&&a.id!==q.id&&a.status==='accepted');
  if(other||s.char382?.jt===tick382())add('work',.25,'x.taken');
  if(s.job&&Number(s.job.salary)>0&&Number(v.salary)>0){const r=v.salary/s.job.salary;if(r<1.05)add('work',.45,'x.paylow');else if(r>1.2)add('work',1.3,'x.payhigh');}
  if(v.country&&v.country!==s.country)add('work',.7,'x.abroad');
  if(s.path16?.study)add('work',.8,'x.study');
 }
 if(K.ctx==='career'){
  if(s.job&&Number(q.salary)>Number(s.job.salary)*1.02)add('work',1.2,'x.payhigh');
 }
 return F;
}

// ---------- деньги в подписи ----------
function cost382(label){
 const L=String(label||'');let cur='';try{cur=c().currency||'';}catch(e){}
 if(!cur)return {one:0,month:0};
 const esc=cur.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
 const m=L.match(new RegExp('(\\d[\\d\\s\\u00a0\\u202f]*)\\s*'+esc+'(\\s*\\/\\s*мес)?'));
 if(!m)return {one:0,month:0};
 const n=Number(m[1].replace(/[^\d]/g,''))||0;
 return m[2]?{one:0,month:n}:{one:n,month:0};
}
function tripCost382(it){const rows=it?.q?.quote?.rows||[];return rows.filter(r=>r&&r.payer==='player').reduce((n,r)=>n+(Number(r.amount)||0),0);}
function afford382(cost,lv){
 if(!cost.one&&!cost.month)return true;
 const E=monthCost382(),cash=Number(s.cash)||0;
 if(lv!=='much')return !cost.month&&cost.one<=C382.money.someCap*E;
 if(cost.month)return cost.month<=cash*C382.money.monthK;
 return cost.one<=cash-C382.money.reserve*E;
}

// ---------- окно на экране: варианты ----------
function domOpts382(){
 const m=typeof document!=='undefined'?document.querySelector('#modal'):null;
 if(!m||!m.open)return [];
 const out=[];
 for(const b of m.querySelectorAll('button[onclick^="choose("]')){
  const x=String(b.getAttribute('onclick')).match(/^choose\((\d+)\)/);if(!x)continue;
  const label=(typeof optLabel273==='function'?optLabel273(b):'')||b.childNodes[0]?.textContent||b.textContent||'';
  out.push({i:+x[1],label:String(label).replace(/[\s\u00a0\u202f]+/g,' ').trim(),dis:!!(b.disabled||b.getAttribute('aria-disabled')==='true')});
 }
 return out;
}
function modalTitle382(){const m=document.querySelector('#modal');return m?.open?String(m.querySelector('h2')?.textContent||''):'';}

// ---------- выбор: только чтение ----------
function pick382(K,it,opts,tried=new Set()){
 if(!K||!opts?.length)return null;
 const lv=lv382(),F=factors382(K,it),id=refKey382(it.ref);
 const cand=[];
 for(const o of opts){
  if(o.dis||tried.has(o.label))continue;
  const L=yo382(o.label),row=K.opts.find(r=>r.re.test(L));
  if(!row)continue;
  const cost=cost382(o.label);
  if(K.ctx==='trip'&&row.grp==='yes')cost.one+=tripCost382(it);
  if(!afford382(cost,lv))continue;
  if(K.costly&&row.grp==='yes'&&(lv!=='much'||(Number(s.cash)||0)<K.costly*monthCost382()))continue;
  let score=row.w;const fs=[];
  for(const f of F)if(row.tags.has(f.tag)){score*=f.mul;fs.push(f);}
  score*=1+C382.noise*(h382(K.key+'|'+id+'|'+L)-.5);
  cand.push({...o,row,grp:row.grp,score,fs});
 }
 if(!cand.length)return null;
 cand.sort((a,b)=>b.score-a.score||a.i-b.i);
 const best=cand[0],alt=cand.find(x=>x.grp!==best.grp)||cand[1];
 // Ни к чему не тянет (единственный вариант, но всё против) — не решать: пункт закроется, как раньше.
 if(best.score<C382.min)return null;
 // почему: сильнее всего тянуло к выбранному, иначе — сильнее всего отталкивало от другого
 let w='';
 const up=best.fs.filter(f=>f.mul>1.04).sort((a,b)=>b.mul-a.mul)[0];
 if(up)w=up.w;
 else{const dn=(alt?.fs||[]).filter(f=>f.mul<.96).sort((a,b)=>a.mul-b.mul)[0];w=dn?dn.w:best.grp;}
 return {...best,why:w,alt};
}

// ---------- решение в срок ----------
const D382={dec:0,nofit:0};   // идёт ли решение героя; неделя (276) не сошлась
// Неделя не сходится (276): во время решения окна «Неделя не сходится» нет — вариант не проходит, берётся следующий.
if(B382.gate276)gate276=function(item,...rest){
 if(!D382.dec)return B382.gate276.call(this,item,...rest);
 try{
  if(!item||!(item.hours>0)||(typeof player276==='function'&&!player276()))return B382.gate276.call(this,item,...rest);
  if(item.blocked&&item.blocked())return B382.gate276.call(this,item,...rest);
  if(typeof week276==='function'&&typeof gateNumbers276==='function'&&gateNumbers276(week276(),item).fits)return B382.gate276.call(this,item,...rest);
 }catch(e){return B382.gate276.call(this,item,...rest);}
 D382.nofit=1;return false;
};
function st382(){
 const st=s.char382??={v:382,t0:tick382(),n:0,y:null,h:[]};
 st.h??=[];st.n??=0;
 return st;
}
function open382(ref){
 try{openDecision24(ref.kind,ref.id);}catch(e){console.error(e);}
 return document.querySelector('#modal')?.open?domOpts382():[];
}
function close382(){try{if(document.querySelector('#modal')?.open)closeModal();}catch(e){}}
// Окно, которое открыл сам выбранный вариант (подтверждение): согласие по таблице развилки, иначе — закрыть.
// Выбор в окнах-выборщиках (концерт, выставка, блюдо, кино, гости) — «решить на месте», как без выбора.
const then382All=(char382Cfg.then||[]).map(re382);
function trace382(x){try{if(wd382()&&Array.isArray(window.__trace382)&&window.__trace382.length<2000)window.__trace382.push(x);}catch(e){}}
function then382(K){
 for(let n=0;n<3;n++){
  if(!document.querySelector('#modal')?.open)return;
  const opts=domOpts382();
  const o=opts.find(o=>!o.dis&&(K.thenRe.some(re=>re.test(yo382(o.label)))||then382All.some(re=>re.test(yo382(o.label)))));
  trace382(['then',K.key,modalTitle382(),o?o.label:null,opts.map(x=>(x.dis?'[x]':'')+x.label).join(' | ').slice(0,300)]);
  if(!o){close382();return;}
  try{choose(o.i);}catch(e){console.error(e);close382();return;}
 }
 close382();
}
// Отпечаток: изменилось ли что-нибудь от нажатия (пункт, записи, дела, деньги, очередь).
function sig382(it){
 let q='';try{q=JSON.stringify(decisionRecord24(it.ref)||it.q||null)||'';}catch(e){q='';}
 return [itemOf382(it.ref)?1:0,q.length,q.slice(0,200),s.log?.length,s.log?.[0]?.title,s.clock?.tasks?.length,Math.round((Number(s.cash)||0)*100),s.pending?.length,(s.people||[]).length].join('|');
}
function decide382(it,K){
 const ref=it.ref,tried=new Set();
 for(let n=0;n<C382.tries;n++){
  const now=itemOf382(ref);if(!now)return null;
  const opts=open382(ref);
  if(!opts.length){close382();return null;}
  const p=pick382(K,now,opts,tried);
  if(!p){close382();return null;}
  const title=modalTitle382(),sig0=sig382(now);
  D382.nofit=0;
  try{choose(p.i);}catch(e){console.error(e);close382();return null;}
  if(D382.nofit){tried.add(p.label);close382();continue;}
  then382(K);
  // Вариант ничего не сделал (окно закрылось без последствий) — следующий.
  if(sig382(now)===sig0){tried.add(p.label);continue;}
  return {p,title};
 }
 return null;
}
function topic382(it,title){
 let t=String(it?.title||title||'').trim();
 if(it?.ref?.kind==='job'&&it.q?.vacancy?.title)t=it.q.vacancy.title;
 return t.replace(/[\s\u00a0\u202f]+/g,' ').slice(0,90);
}
function record382(K,it,res){
 const {p}=res,P=person382(it);
 const say=T382.say[K.key]?.[p.grp]||T382.say.any;
 const why=T382.why[p.why]||T382.why[p.grp]||'';
 const st=st382(),t=tick382();
 if(!st.y||st.y.a!==s.age)st.y={a:s.age,n:0};
 st.y.n++;st.n++;
 st.h.push({t,k:K.key,o:p.label.slice(0,60),g:p.grp,w:p.why});
 st.c??={};st.c[K.key+'/'+p.grp]=(st.c[K.key+'/'+p.grp]||0)+1;
 if(p.grp==='yes'&&(K.key==='jobOffer'||K.key==='jobStart'))st.jt=t;
 if(st.h.length>C382.keep)st.h.splice(0,st.h.length-C382.keep);
 if(K.quiet)return;
 const text=fill382(say,{O:p.label},P)+(why?' '+cap382(fill382(why,{},P))+'.':'');
 ctx382(()=>log(fill382(T382.title,{X:topic382(it,res.title)}),text,K.cls==='answer'?'Решение':'Жизнь'));
}
// Пункты, срок которых подошёл: в начале хода месяца, пока ответить ещё можно.
function month382(){
 if(!on382())return;
 const st=st382(),t=tick382();
 if(st.mt===t)return;
 st.mt=t;
 const seen=new Set();
 for(let guard=0;guard<24;guard++){
  if(s.dead||s.pending?.length||document.querySelector('#modal')?.open)return;
  const it=items382().find(i=>{const K=kindOf382(i);if(!K)return false;const d=due382(i,K);return d!=null&&d>=st.t0&&t>=d&&!seen.has(refKey382(i.ref));});
  if(!it)return;
  seen.add(refKey382(it.ref));
  const K=kindOf382(it);
  let res=null;
  D382.dec++;
  try{res=decide382(it,K);}catch(e){console.error(e);window.__err382=String(e&&e.stack||e);close382();}
  finally{D382.dec--;}
  if(res)try{record382(K,it,res);}catch(e){console.error(e);}
 }
}
// Отложенное шлюзом важное окно, которое на этом ходу пропало бы (ждёт третий месяц): окно открывается тем же путём,
// что очередь (resolvePending), и решается, как пункт. Не решилось — возвращается в отложенные как было.
function held382(){
 if(!on382())return;
 const g=s.director277?.g,t=tick382();
 if(!g||!Array.isArray(g.held)||!g.held.length)return;
 for(const h of g.held.slice()){
  if(s.dead||s.pending?.length||document.querySelector('#modal')?.open)return;
  if(!h?.q||h.c==='answer'||t+1-h.t<3)continue;
  const K=kindOfQ382(h.q);if(!K)continue;
  try{if(typeof heldValid277==='function'&&!heldValid277(h.q))continue;}catch(e){continue;}
  const i=g.held.indexOf(h);if(i<0)continue;
  g.held.splice(i,1);s.pending.unshift(h.q);
  const it={held:1,ref:{kind:'held',id:String(h.q.type)+':'+(h.q.id??'')},q:h.q,title:''};
  let res=null;D382.dec++;
  try{
   try{resolvePending();}catch(e){console.error(e);}
   const opts=domOpts382(),title=modalTitle382();it.title=title;
   const p=opts.length?pick382(K,it,opts):null;
   if(p){choose(p.i);then382(K);res=s.pending.includes(h.q)?null:{p,title};}
  }catch(e){console.error(e);window.__err382=String(e&&e.stack||e);}
  finally{
   D382.dec--;
   if(!res){const j=s.pending.indexOf(h.q);if(j>=0)s.pending.splice(j,1);if(!g.held.includes(h))g.held.splice(Math.min(i,g.held.length),0,h);}
   close382();
  }
  if(res)try{record382(K,it,res);}catch(e){console.error(e);}
 }
}
// Отрисовка во время решений не нужна: ход месяца перерисует экран сам (решение — внутри одного синхронного шага).
function quietRender382(fn){
 const r0=typeof render==='function'?render:null;
 if(r0)render=function(){};
 try{return fn();}finally{if(r0)render=r0;}
}
if(B382.advanceMonth)advanceMonth=function(...a){
 try{if(!D382.dec&&on382())quietRender382(()=>{month382();held382();});}catch(e){console.error(e);window.__err382=String(e&&e.stack||e);}
 return B382.advanceMonth.apply(this,a);
};

// ---------- подсказка в окне развилки (только чтение) ----------
function hintFor382(ref){
 if(!on382())return '';
 const it=itemOf382(ref);if(!it)return '';
 const K=kindOf382(it);if(!K)return '';
 const d=due382(it,K);if(d==null||d<tick382())return '';
 const p=pick382(K,it,domOpts382());if(!p)return '';
 let M='';try{M=typeof month273==='function'?month273(d,monthOf273):dateLabel86(d);}catch(e){M='';}
 return fill382(T382.hint,{M,O:p.label});
}
function putHint382(text,title){
 const m=document.querySelector('#modal');
 if(!m?.open||modalTitle382()!==title)return;
 m.querySelectorAll('.hint382').forEach(n=>n.remove());
 const el=document.createElement('p');el.className='hint382';el.textContent=text;
 const at=m.querySelector('.options');
 if(at&&at.parentNode)at.parentNode.insertBefore(el,at);else m.append(el);
}
if(B382.openDecision24)openDecision24=function(kind,id,...a){
 const r=B382.openDecision24.call(this,kind,id,...a);
 if(D382.dec)return r;
 try{
  const text=hintFor382({kind,id});
  if(text){const title=modalTitle382();putHint382(text,title);queueMicrotask(()=>{try{putHint382(text,title);}catch(e){}});}
 }catch(e){console.error(e);}
 return r;
};
try{if(typeof document!=='undefined'&&!document.getElementById('css382')){const st=document.createElement('style');st.id='css382';st.textContent='#modal .hint382{margin:.4rem 0 .6rem;font-size:.92em;opacity:.85;font-style:italic}';document.head.append(st);}}catch(e){}

// ---------- продолжение 274: как у нового героя ----------
if(B382.transformLife274)transformLife274=function(F,O,...rest){
 const out=B382.transformLife274.call(this,F,O,...rest);
 try{if(F&&typeof F==='object')delete F.char382;}catch(e){}
 return out;
};

// ---------- черты: ключи trait2772 ----------
if(typeof traitKeys2772==='object'&&typeof traitFx2772==='object'){
 for(const [k,v] of Object.entries(char382Traits)){
  traitKeys2772[k]??={type:v.type,lim:v.lim};
  for(const [id,x] of Object.entries(v.fx))(traitFx2772[id]??={})[k]=x;
 }
}

// ---------- «Помощь» → «Настройки» → «Самостоятельность» ----------
function menuLine382(){
 if(!C382.levels.includes(lv382()))return T382.menuOff;
 const y=s?.char382?.y;
 return T382.menuOn+' '+(y&&y.a===s.age&&y.n?fill382(T382.menuYear,{X:y.n}):T382.menuNone);
}
if(B382.autoMenu325)autoMenu325=function(...a){
 const sh=show;
 show=function(title,text,opts,...rest){
  if(s&&typeof T325==='object'&&title===T325.title&&!(wd382()&&!window.__char382On)){
   text=String(text??'').replace(T382.menuDrop,'').replace(/[ \t]+\n/g,'\n').trim()+'\n'+menuLine382();
   if(Array.isArray(opts))opts=opts.map((o,i)=>C382.levels.includes(C325.levels[i])&&o&&o.hint?{...o,hint:o.hint+T382.optAdd}:o);
  }
  return sh.call(this,title,text,opts,...rest);
 };
 try{return B382.autoMenu325.apply(this,a);}finally{show=sh;}
};
