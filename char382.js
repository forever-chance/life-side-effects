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
for(const k of ['advanceMonth','openDecision24','gate276','transformLife274','autoMenu325','toast','holdOne27563','parentPrepMonth65'])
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
  thenRe:(k.then||[]).map(re382),moneyRe:k.money?re382(k.money):null,costlyQRe:k.costlyQ?re382(k.costlyQ):null,
  opts:k.opts.map(([re,tags,w])=>{const t=String(tags).split(/\s+/).filter(Boolean);return {re:re382(re),tags:new Set(t),grp:['yes','no','half','later'].find(g=>t.includes(g))||'yes',w};})};
}
function kindOf382(it){
 const r=it?.ref;if(!r)return null;
 /* 388: «Конкурирующий оффер» каталога (E0020) — работа без проверок jobOffer: герой его сам не решает */
 if(r.kind==='catalog245'&&String(it.q?.event??'')==='E0020')return null;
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
 if(K.life){
  // Принятое предложение (275.75): живёт acceptedMonths после срока ответа; принятое самим героем — выход сразу.
  const q=it?.q||{},ja=s?.char382?.ja;
  if(ja&&q.id!=null&&Number.isFinite(ja[q.id]))return ja[q.id];
  const at=Number.isFinite(q.expires)?q.expires:Number.isFinite(q.decided)?q.decided:null;
  const C=typeof sv27575Cfg!=='undefined'?sv27575Cfg:{};
  return at==null?null:at+(C.acceptedMonths||12)-1; /* 388: 275.75 прячет пункт с at+13 — последний ход, когда он ещё виден, at+12; решается до него */
 }
 const e=Number.isFinite(it?.expires)?it.expires:Number.isFinite(it?.q?.expires)?it.q.expires:null;
 return e==null?null:e+(K.off??-1);
}
function refKey382(r){return r?r.kind+':'+r.id:'';}
// 388: принятое место, которое ещё живо (275.75 прячет его после срока — оно больше не держит ни новую работу, ни поиск).
function act382(kind,a){try{return a?.id!=null&&decisionActive24({kind,id:a.id});}catch(e){return true;}}
function items382(){let L=[];try{L=decisionItems24()||[];}catch(e){L=[];}return L.filter(i=>i&&i.ref);}
function itemOf382(ref,L){return (L||items382()).find(i=>refKey382(i.ref)===refKey382(ref))||null;}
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
// Работа: оплата в месяц на руки (как 297) и можно ли на место выйти (те же проверки, что startJob16).
function vacPay382(v){try{return localAmount16(v.salary,v.country)/12;}catch(e){return (Number(v?.salary)||0)/12;}}
function nowPay382(){try{const m=s.job&&typeof curMonth297==='function'?curMonth297():null;return Number.isFinite(m)&&m>0?m:null;}catch(e){return null;}}
function canStart382(v){
 if(!v)return false;
 try{if(jobEligibility16(v).why.length)return false;}catch(e){return false;}
 if(v.country!==s.country)return false;
 try{if(!permission16(s.country,'work'))return false;}catch(e){return false;}
 if(['city','abroad'].includes(v.format)&&v.city!==residenceCity())return false;
 return true;
}
// Почему «да» нельзя совсем (вариант не берётся): '' — можно.
function yesWhy382(K,it){
 const q=it?.q||{};
 if(K.ctx==='job'){
  if(!canStart382(q.vacancy))return 'x.cant';
  const now=nowPay382();
  if(now&&K.key!=='jobStart'&&vacPay382(q.vacancy)<C382.payDrop*now)return 'x.paydrop';
 }
 if(K.key==='study'&&(s.path16?.applications||[]).some(a=>a&&a!==q&&a.id!==q.id&&a.status==='accepted'&&act382('study',a)))return 'x.studyTaken';
 return '';
}
// 388: «это ваша семья» — только у развилок о помощи и встречах с близкими; «вы молоды» — у развилок о риске и новом.
const K382kin=new Set(['elder','occasion','trip','birthday','loan','social','invite','step','kid','contact']);
const K382young=new Set(['interview','jobOffer','study','cohabit','marry','children','pair','partnerMove','trip','catalog','street','pet','car','romance','vol','community','local']);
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
 else if(s.age<26&&K382young.has(K.key))add('bold',1.12,'c.young'); /* 388: «вы молоды» — только там, где это про риск и новое */
 if((s.clock?.fatigue||0)>=70||(s.health??100)<40){add('effort',.55,'c.tired');add('social',.85,'c.tired');}
 if((s.mood??50)<30){add('social',.85,'c.sad');add('home',1.1,'c.sad');}
 // сама развилка
 const q=it?.q||{},p=person382(it);
 if(K.ctx==='person'||K.ctx==='trip'||K.ctx==='elder'){
  const b=Math.max(0,Math.min(100,p?.bond??30))/100;
  /* 388: метка — по направлению множителя: тянет к людям — «близкий», отталкивает — «почти не знакомы» */
  const ms=.6+.9*b,mn=1.25-.6*b;
  add('social',ms,ms>1?'x.close':'x.far');add('care',ms,ms>1?'x.close':'x.far');add('no',mn,mn>1?'x.far':'x.close');
  try{if(p&&K382kin.has(K.key)&&typeof relative2757==='function'&&relative2757(p))add('care',1.2,'x.kin');}catch(e){}
 }
 if(K.ctx==='elder'&&p&&/^(Мать|Отец)$/.test(p.role||''))add('family',1.25,'x.parent');
 if(K.ctx==='trip'){
  const rows=q.quote?.rows||[],mine=rows.filter(r=>r&&r.payer==='player').reduce((n,r)=>n+(Number(r.amount)||0),0);
  if(!mine&&rows.length)add('thrift',.9,'x.host');
 }
 if(K.ctx==='partner'||K.ctx==='kids'){
  const t=p?.inner?.trust??50,st=p?.inner?.strain??20;
  const mf=(.55+t/100)*(1.15-st/100);add('family',mf,mf>1?'x.trust':'x.strain'); /* 388: метка по направлению */
  if(st>=40)add('no',1.3,'x.strain');
 }
 if(K.ctx==='kids'){
  if(s.age>=40)add('family',.7,'x.late');
  if(kidsHome382()>=2)add('family',.7,'x.enough');
 }
 if(K.ctx==='job'){
  const v=q.vacancy||{};
  // Одна новая работа за раз: уже приняли другой оффер или вышли на работу в этом месяце — остальное отпускаете.
  const other=(s.path16?.jobApplications||[]).some(a=>a&&a!==q&&a.id!==q.id&&a.status==='accepted'&&act382('job',a)&&canStart382(a.vacancy));
  /* 388: «Одной новой работы пока достаточно» — только когда правда есть принятая живая работа или вы вышли на работу в этом ходе */
  if(other||(s.char382?.jt===tick382()&&!!s.job))add('work',.25,'x.taken');
  const now=nowPay382(),m=Number(v.salary)>0?vacPay382(v):0;
  if(now&&m>0){
   const r=m/now;
   // Платят меньше — ни ценность «карьера», ни черты, ни безденежье «да» не поднимают.
   if(r<1)for(let i=F.length-1;i>=0;i--)if(F[i].tag==='work'&&F[i].mul>1)F.splice(i,1);
   if(r<1.05)add('work',.45,'x.paylow');else if(r>1.2)add('work',1.3,'x.payhigh');
  }
  if(s.path16?.study)add('work',.8,'x.study');
 }
 if(K.ctx==='career'){
  if(s.job&&Number(q.salary)>Number(s.job.salary)*1.02)add('work',1.2,'x.payhigh');
 }
 return F;
}

// ---------- деньги в подписи ----------
// Трата — по подписи и подсказке варианта (<small>): суммы со знаком «+» — доход, не трата.
function cost382(label,hint=''){
 const out={one:0,month:0};let cur='';try{cur=c().currency||'';}catch(e){}
 if(!cur)return out;
 const esc=cur.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
 /* 388: число — группами по три через пробел, без переноса строки: «январь 2044⏎92 344 ₽» — 92 344, а не 204 492 344 */
 const re=new RegExp('([+\u2212-]?)[ \\u00a0\\u202f]*(\\d{1,3}(?:[ \\u00a0\\u202f]\\d{3})+|\\d+)[ \\u00a0\\u202f]*'+esc+'([ \\u00a0\\u202f]*\\/[ \\u00a0\\u202f]*мес)?','g');
 for(const L of [String(label||''),String(hint||'')]){
  let m;re.lastIndex=0;
  while((m=re.exec(L))){
   if(m[1]==='+'||/(получ|доход|зарплат|вернут|возврат|стипенд|гонорар|платит )/i.test(L.slice(Math.max(0,m.index-28),m.index)))continue;
   const n=Number(m[2].replace(/[^\d]/g,''))||0;
   if(m[3])out.month=Math.max(out.month,n);else out.one=Math.max(out.one,n);
  }
  if(out.one||out.month)break;
 }
 return out;
}
function tripCost382(it){const rows=it?.q?.quote?.rows||[];return rows.filter(r=>r&&r.payer==='player').reduce((n,r)=>n+(Number(r.amount)||0),0);}
function afford382(cost,lv){
 if(!cost.one&&!cost.month)return true;
 const E=monthCost382(),cash=Number(s.cash)||0;
 if(lv!=='much')return !cost.month&&cost.one<=C382.money.someCap*E;
 if(cost.month)return cost.month<=cash*C382.money.monthK;
 return cost.one<=cash-C382.money.reserve*E;
}

// 388: «немного» — праздник ребёнка или его просьба с деньгами по карману с запасом: на счёте остаётся запас ещё на
// spare месяцев сверх reserve; ежемесячное — не больше половины доли monthK счёта.
function modest382(cost,money){
 if(!cost.one&&!cost.month)return true;
 const E=monthCost382(),cash=Number(s.cash)||0,R=C382.money.reserve+(money?C382.money.spare??3:1);
 if(cost.month&&cost.month>cash*C382.money.monthK*.5)return false;
 return cost.one+cost.month<=cash-R*E;
}
// 388: сколько раз герой уже откладывал эту просьбу ребёнка (по ребёнку и виду просьбы).
// 388: скромный выбор по карману — только праздник своего ребёнка (пункт 361 «k|…»), не ваш день рождения, партнёра,
// родителей, годовщины и близких.
function modestOn382(K,it){return !!K?.modest&&it?.ref?.kind==='b361'&&/^k\|/.test(String(it.ref.id??''));}
function lkey382(it){const p=person382(it);return (p?.id??'?')+'|'+String(it?.q?.kind??'');}
function later382(it){return Number(s.char382?.lt?.[lkey382(it)])||0;}

// ---------- окно на экране: варианты ----------
function domOpts382(){
 const m=typeof document!=='undefined'?document.querySelector('#modal'):null;
 if(!m||!m.open)return [];
 const out=[];
 for(const b of m.querySelectorAll('button[onclick^="choose("]')){
  const x=String(b.getAttribute('onclick')).match(/^choose\((\d+)\)/);if(!x)continue;
  const label=(typeof optLabel273==='function'?optLabel273(b):'')||b.childNodes[0]?.textContent||b.textContent||'';
  const hint=[...b.querySelectorAll('small')].map(n=>n.textContent).join('\n'); /* 388: строки подсказки — через перенос: «январь 2044» и «100 000 ₽» не склеиваются в одно число */
  out.push({i:+x[1],label:String(label).replace(/[\s\u00a0\u202f]+/g,' ').trim(),hint,dis:!!(b.disabled||b.getAttribute('aria-disabled')==='true')});
 }
 return out;
}
function modalTitle382(){const m=document.querySelector('#modal');return m?.open?String(m.querySelector('h2')?.textContent||''):'';}

// ---------- выбор: только чтение ----------
function pick382(K,it,opts,tried=new Set()){
 if(!K||!opts?.length)return null;
 const lv=lv382(),F=factors382(K,it),id=refKey382(it.ref),qk=String(it.q?.kind??'');
 const yw=yesWhy382(K,it),moneyQ=!!(K.moneyRe&&K.moneyRe.test(qk)),costlyOn=!!(K.costly&&(!K.costlyQRe||K.costlyQRe.test(qk)));
 const cand=[];let skip='';
 for(const o of opts){
  if(o.dis||tried.has(o.label))continue;
  const L=yo382(o.label),row=K.opts.find(r=>r.re.test(L));
  if(!row)continue;
  if(row.grp==='yes'&&yw){skip||=yw;continue;}
  /* 388: «Обсудить и отложить» одну и ту же просьбу ребёнка — не больше раза: второй раз герой решает */
  if(row.grp==='later'&&K.key==='kid'&&later382(it)>=1)continue;
  const cost=cost382(o.label,['job','career','study'].includes(K.ctx)?'':o.hint);
  if(K.ctx==='trip'&&row.grp==='yes')cost.one+=tripCost382(it);
  /* 388: просьба ребёнка с деньгами и свой праздник ребёнка — на «немного» тоже «да», если по карману с запасом:
     скромный вариант (дешевле — чаще), а не «отложить» в обеспеченной семье */
  const modestK=modestOn382(K,it),thrifty=(moneyQ||modestK)&&lv!=='much';
  if(thrifty&&(row.grp==='yes'||row.grp==='half')){if(!modest382(cost,moneyQ)){skip||='x.money';continue;}}
  else if(!afford382(cost,lv)){skip||='x.money';continue;}
  if(costlyOn&&(row.grp==='yes'||moneyQ&&row.grp==='half')/* 388: «согласиться с условием» на питомца — те же траты */&&(lv!=='much'||(Number(s.cash)||0)<K.costly*monthCost382())){skip||='x.money';continue;}
  /* 388: прибавку (kind 'salary') домосед и осторожный не отклоняют: «Отклонить» без меток home/safe */
  let tg=row.tags;
  if(K.key==='career'&&qk==='salary'&&row.grp==='no'){tg=new Set(row.tags);tg.delete('home');tg.delete('safe');}
  let score=row.w;const fs=[];
  for(const f of F)if(tg.has(f.tag)){score*=f.mul;fs.push(f);}
  score*=1+C382.noise*(h382(K.key+'|'+id+'|'+L)-.5);
  cand.push({...o,row,tg,grp:row.grp,score,fs,cost:cost.one+cost.month});
 }
 if(!cand.length)return null;
 /* 388: на «немного» из праздников и трат ребёнка — дешевле чаще (по корню отношения цен) */
 if((moneyQ||modestOn382(K,it))&&lv!=='much'){
  const paid=cand.filter(x=>x.cost>0),lo=paid.length?Math.min(...paid.map(x=>x.cost)):0;
  if(lo>0)for(const x of paid)x.score*=Math.sqrt(lo/x.cost);
 }
 cand.sort((a,b)=>b.score-a.score||a.i-b.i);
 const best=cand[0],alt=cand.find(x=>x.grp!==best.grp)||cand[1];
 // Ни к чему не тянет (единственный вариант, но всё против) — не решать: пункт закроется, как раньше.
 if(best.score<C382.min)return null;
 // Почему: «да» нельзя было совсем — эта причина; иначе — то, что сильнее всего развело выбранный и другой вариант.
 let w='';
 if(skip&&best.grp!=='yes')w=skip;
 else{
  const by={};
  for(const f of F){
   const a=best.tg.has(f.tag)?Math.log(f.mul):0,b=alt&&alt.tg.has(f.tag)?Math.log(f.mul):0;
   by[f.w]=(by[f.w]||0)+a-b;
  }
  const top=Object.entries(by).sort((a,b)=>b[1]-a[1])[0];
  w=top&&top[1]>Math.log(1.04)?top[0]:best.grp;
 }
 return {...best,why:w,alt};
}

// ---------- решение в срок ----------
const D382={dec:0,nofit:0,toast:0,cut:0};   // идёт ли решение героя; неделя (276) не сошлась; отказ тостом
function dry382(){return typeof dry351!=='undefined'&&dry351>0;}
// Неделя не сходится (276): во время решения окна «Неделя не сходится» нет — вариант не проходит, берётся следующий.
// Проба 351 (подсказка с эффектом) идёт мимо: у неё своя заглушка окон.
if(B382.gate276)gate276=function(item,...rest){
 if(!D382.dec||dry382())return B382.gate276.call(this,item,...rest);
 try{
  if(!item||!(item.hours>0)||(typeof player276==='function'&&!player276()))return B382.gate276.call(this,item,...rest);
  if(item.blocked&&item.blocked())return B382.gate276.call(this,item,...rest);
  if(typeof week276==='function'&&typeof gateNumbers276==='function'&&gateNumbers276(week276(),item).fits)return B382.gate276.call(this,item,...rest);
 }catch(e){return B382.gate276.call(this,item,...rest);}
 D382.nofit=1;return false;
};
// Тосты во время решения героя не показываются: это отказ прежней функции («Сначала переезд…») — попытка не удалась.
if(B382.toast)toast=function(...a){
 if(D382.dec&&!dry382()){D382.toast++;trace382(['toast',String(a[0]??'').slice(0,120)]);return;}
 return B382.toast.apply(this,a);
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
// Окно, которое ждёт в очереди (s.pending), не закрывается: его откроет и решит игрок.
function close382(){try{if(s?.pending?.length)return;if(document.querySelector('#modal')?.open)closeModal();}catch(e){}}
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
function rec382(ref){try{return JSON.stringify(decisionRecord24(ref)||null)||'';}catch(e){return '';}}
// Решилось ли: пункт ушёл, стал следующим шагом (другой вид) или сдвинул срок, сменил статус. Остался как был (отказ
// родственника, тост «нельзя», окно закрылось без последствий) — не решение: пробуется следующий вариант.
function done382(ref,K,t,st0,L){
 const now=itemOf382(ref,L);
 if(!now)return true;
 const K2=kindOf382(now);if(K2!==K)return true;
 const d=due382(now,K);if(d!=null&&d>t)return true;
 const q=decisionRecord24(ref)||now.q;
 return (q?.status??null)!==st0;
}
// 388: тихая развилка (без своей записи: каталог, происшествие, поездка, повод, праздник, местное событие) — записи,
// которые пишет выбранный вариант, идут как итог вашего решения (ownContext277 'decide382': ответ, без «раз в полгода»,
// в годовом пределе). Снимок до нажатия — чтобы знать, ушли ли деньги или часы и появилась ли запись.
try{if(typeof ownContext277!=='undefined'&&Array.isArray(ownContext277)&&!ownContext277.includes('decide382'))ownContext277.push('decide382');}catch(e){}
function own382(K,fn){
 const on=!!K?.quiet&&typeof ctx277!=='undefined'&&Array.isArray(ctx277);
 if(on)ctx277.push('decide382');
 try{return fn();}finally{if(on){const i=ctx277.lastIndexOf('decide382');if(i>=0)ctx277.splice(i,1);}}
}
function snap382(){
 const cat=new Set();
 try{for(const e of s.catalog245?.events||[])if(e&&e.status==='scheduled')cat.add(e);}catch(e){}
 return {h:s.log?.[0],cash:Number(s.cash)||0,tasks:new Set(s.clock?.tasks||[]),cat};
}
function delta382(z){
 let hours=0;
 try{for(const t of s.clock?.tasks||[])if(!z.tasks.has(t)&&Number(t.hours)>0)hours=Math.max(hours,Number(t.hours));}catch(e){}
 try{for(const e of s.catalog245?.events||[])if(e&&e.status==='scheduled'&&!z.cat.has(e)&&Number(e.hours)>0)hours=Math.max(hours,Number(e.hours));}catch(e){}
 return {logged:s.log?.[0]!==z.h,spent:Math.max(0,Math.round(z.cash-(Number(s.cash)||0))),hours:Math.round(hours*10)/10};
}
// D382.L — последний снятый список пунктов (после нажатия): следующий шаг цикла берёт его, а не снимает заново.
function decide382(it,K,L0){
 const ref=it.ref,tried=new Set(),t=tick382();
 let L=L0;D382.L=null;
 for(let n=0;n<C382.tries;n++){
  const now=itemOf382(ref,L);if(!now)return null;
  if(n&&kindOf382(now)!==K)return null;
  const opts=open382(ref);
  if(!opts.length){close382();return null;}
  const p=pick382(K,now,opts,tried);
  if(!p){close382();return null;}
  const title=modalTitle382(),st0=(decisionRecord24(ref)||now.q)?.status??null,log0=s.log?.length;
  D382.nofit=0;D382.toast=0;
  D382.sign=K.key==='marry'&&p.grp==='yes'&&lv382()!=='much'; /* 388: брак на «немного» — роспись вдвоём сразу */
  const z=snap382();let bad=false;
  own382(K,()=>{
   try{choose(p.i);}catch(e){console.error(e);bad=true;}
   finally{D382.sign=false;}
   if(!bad&&!D382.nofit)then382(K);
  });
  if(bad){close382();return null;}
  if(D382.nofit){tried.add(p.label);close382();L=D382.L=items382();continue;}
  L=D382.L=items382();
  if(!done382(ref,K,t,st0,L)){tried.add(p.label);trace382(['fail',K.key,p.label,D382.toast,(s.log?.length||0)-(log0||0)]);continue;}
  return {p,title,L,tr:delta382(z)};
 }
 return null;
}
function topic382(it,title){
 let t=String(it?.title||title||'').trim();
 if(it?.ref?.kind==='job'&&it.q?.vacancy?.title)t=it.q.vacancy.title;
 return t.replace(/[\s\u00a0\u202f]+/g,' ').slice(0,90);
}
// Брак при «немного»: помолвка 359 — роспись вдвоём (дешевле всего), пока не оплачено.
// 388: брак при «немного» — помолвка 359 сразу росписью вдвоём: формат ставится до записи 359 (обёртка cc359 на время
// нажатия), запись о помолвке одна и правдивая. Здесь — только чтение: помолвка этого хода и правда роспись.
function signWed382(P){
 try{
  if(!P||typeof rd359!=='function')return false;
  const W=rd359()?.eng;
  return !!W&&W.pid===P.id&&W.st==='eng'&&W.fmt==='sign'&&W.t===tick382();
 }catch(e){return false;}
}
if(typeof cc359==='function'){const f=cc359;cc359=function(...a){const C=f.apply(this,a);return D382.sign&&C?{...C,fmt:'sign'}:C;};}
// 388: подпись варианта без хвоста « · цена / часы / срок» — в записи и подсказке.
function clean382(l){
 const parts=String(l??'').split(' · ');
 while(parts.length>1&&/\d/.test(parts[parts.length-1]))parts.pop();
 return parts.join(' · ');
}
// 388: запись «Вы решили сами» — прямая (как нажатие: пишется всегда), но не занимает место в годовом пределе режиссёра
// (y.n) и не ведёт к пункту «Ожидают ответа» («Решение закрыто…» не пишется).
function write382(title,text,tag){
 let y=null,n0=null;
 let l0=null;
 try{y=typeof year277==='function'?year277():null;n0=y?y.n:null;l0=Array.isArray(y?.list)?y.list.length:null;}catch(e){y=null;}
 const head=s.log?.[0];
 ctx382(()=>log(title,text,tag));
 const e=s.log?.[0];
 if(e&&e!==head){delete e.decision24;delete e.offer23;}
 if(y&&Number.isFinite(n0))y.n=n0;
 /* 388: и в списке записей года её нет — список (до 24) — для «Итогов года», а запись не из годового предела */
 try{if(y&&Array.isArray(y.list)&&Number.isFinite(l0)&&y.list.length>l0)y.list.splice(l0);}catch(e){}
}
// 388: одна запись на цепочку работы: «да» на оффер ждёт выхода на работу в том же ходе — запись одна; не вышли — запись
// об оффере в конце хода.
function flushChain382(){
 const st=s?.char382,c=st?.chain;if(!c)return;
 delete st.chain;
 try{write382(c.title,c.text,c.tag);}catch(e){console.error(e);}
}
// 388: «да» на собеседование без своей записи — итог напишет само собеседование. Если запись об отказе после
// собеседования режиссёр не пустил, решение осталось бы без следа: одна запись «Вы решили сами» с итогом.
function ivMonth382(){
 const st=s.char382,iv=st?.iv;if(!iv)return;
 const t=tick382(),x=typeof path16==='function'?path16():null;
 for(const id of Object.keys(iv)){
  const r=iv[id],a=x?.jobApplications?.find(a=>String(a.id)===String(id));
  if(!a||t-r.t>24){delete iv[id];continue;}
  if(['interview','interviewing'].includes(a.status))continue;
  delete iv[id];
  if(a.status!=='rejected')continue;   /* предложение — дальше цепочка оффера */
  const v=String(a.vacancy?.title||'');
  const seen=(s.log||[]).slice(0,80).some(e=>e&&e.title==='Отказ после собеседования'&&String(e.text||'').startsWith(v));
  if(!seen)try{write382(r.title,T382.say.interview.yes+' '+T382.ivNo,'Решение');}catch(e){console.error(e);}
 }
 if(!Object.keys(iv).length)delete st.iv;
}
function record382(K,it,res){
 const {p}=res,P=person382(it),lbl=clean382(p.label);
 const st=st382(),t=tick382();
 if(!st.y||st.y.a!==s.age)st.y={a:s.age,n:0};
 st.y.n++;st.n++;
 st.h.push({t,k:K.key,o:lbl.slice(0,60),g:p.grp,w:p.why});
 if(K.key==='kid'&&p.grp==='later'){st.lt??={};const k=lkey382(it);st.lt[k]=(st.lt[k]||0)+1;const ks=Object.keys(st.lt);if(ks.length>40)delete st.lt[ks[0]];}
 st.c??={};st.c[K.key+'/'+p.grp]=(st.c[K.key+'/'+p.grp]||0)+1;
 if(p.grp==='yes'&&(K.key==='jobOffer'||K.key==='jobStart'))st.jt=t;
 if(p.grp==='yes'&&K.key==='jobOffer'&&it.q?.id!=null){st.ja??={};st.ja[it.q.id]=t;for(const k of Object.keys(st.ja))if(t-st.ja[k]>24)delete st.ja[k];}
 if(st.h.length>C382.keep)st.h.splice(0,st.h.length-C382.keep);
 const sign=K.key==='marry'&&p.grp==='yes'&&signWed382(P);
 if(K.quiet){
  /* 388: тихая развилка, у которой ушли деньги или встали часы, а записи нет (режиссёр не пустил запись варианта) —
     короткая запись «Вы решили сами», чтобы трата не была без следа */
  const tr=res.tr;
  if(tr&&!tr.logged&&(tr.spent>0||tr.hours>0)){
   const say=T382.say[K.key]?.[p.grp]||T382.say.any;
   const add=[tr.spent>0?fill382(T382.quietSpent,{M:typeof money==='function'?money(tr.spent):String(tr.spent)}):'',
    tr.hours>0?fill382(T382.quietHours,{H:String(tr.hours).replace('.',',')}):''].filter(Boolean).join(' ');
   write382(fill382(T382.title,{X:topic382(it,res.title)}),fill382(say,{O:lbl},P)+(add?' '+add:''),'Жизнь');
  }
  return;
 }
 /* 388: цепочка работы — собеседование «да» без своей записи (итог напишет само собеседование), оффер «да» ждёт выхода */
 if(K.key==='interview'&&p.grp==='yes'){if(it.q?.id!=null){st.iv??={};st.iv[it.q.id]={t,title:fill382(T382.title,{X:topic382(it,res.title)})};}return;}
 const why=T382.why[p.why]||T382.why[p.grp]||'';
 const whyT=why?' '+cap382(fill382(why,{},P))+'.':'';
 const title=fill382(T382.title,{X:topic382(it,res.title)}),tag=K.cls==='answer'?'Решение':'Жизнь';
 if(K.key==='jobOffer'&&p.grp==='yes'&&it.q?.id!=null){
  flushChain382();
  st.chain={id:it.q.id,t,title,tag,text:fill382(T382.say.jobOffer.yes,{O:lbl},P)+whyT};
  return;
 }
 let say=T382.say[K.key]?.[p.grp]||T382.say.any;
 if(K.key==='jobStart'&&p.grp==='yes'&&st.chain&&st.chain.id===it.q?.id){delete st.chain;say=T382.say.jobChain||say;}
 const text=fill382(say,{O:lbl},P)+whyT+(sign?' '+T382.sign:'');
 write382(title,text,tag);
}
// Пункты, срок которых подошёл: в начале хода месяца, пока ответить ещё можно. Решённые и неудачные пункты этого
// тика помнятся (st.md) — следующий вызов хода в тот же месяц (после окна) их не трогает, остальные решает.
function month382(){
 if(!on382())return;
 const st=st382(),t=tick382();
 if(!st.md||st.md.t!==t)st.md={t,k:[]};
 let L=null;
 for(let guard=0;guard<24;guard++){
  if(s.dead||s.pending?.length||document.querySelector('#modal')?.open){D382.cut=1;return;}
  L??=items382();
  let it=null,K=null;
  for(const i of L){
   const k=kindOf382(i);if(!k)continue;
   const d=due382(i,k);
   if(d!=null&&d>=st.t0&&t>=d&&!st.md.k.includes(refKey382(i.ref))){it=i;K=k;break;}
  }
  if(!it)return;
  st.md.k.push(refKey382(it.ref));
  let res=null;
  D382.dec++;time382(1);
  try{res=decide382(it,K,L);}catch(e){console.error(e);window.__err382=String(e&&e.stack||e);close382();}
  finally{D382.dec--;time382(-1);}
  if(res)try{record382(K,it,res);}catch(e){console.error(e);}
  // После записи и нажатия список пунктов тот же, что снят после нажатия (запись пунктов не меняет).
  L=D382.L;D382.L=null;
 }
}
// Отложенное шлюзом важное окно, которое на этом ходу пропало бы (ждёт третий месяц): окно открывается тем же путём,
// что очередь (resolvePending), и решается, как пункт. Не решилось — возвращается в отложенные как было. Окна, отложенные
// до первого месяца с 382, не решаются (как пункты); решённое — отметка шлюза «окно было» (g.last), как у пришедшего.
function held382(){
 if(!on382())return;
 const g=s.director277?.g,t=tick382(),st=st382();
 if(!g||!Array.isArray(g.held)||!g.held.length)return;
 for(const h of g.held.slice()){
  if(s.dead||s.pending?.length||document.querySelector('#modal')?.open)return;
  if(!h?.q||h.c==='answer'||t+1-h.t<3||h.t+2<st.t0)continue;
  const K=kindOfQ382(h.q);if(!K)continue;
  try{if(typeof heldValid277==='function'&&!heldValid277(h.q))continue;}catch(e){continue;}
  const i=g.held.indexOf(h);if(i<0)continue;
  g.held.splice(i,1);s.pending.unshift(h.q);
  const it={held:1,ref:{kind:'held',id:String(h.q.type)+':'+(h.q.id??'')},q:h.q,title:''};
  let res=null;D382.dec++;time382(1);
  try{
   try{resolvePending();}catch(e){console.error(e);}
   const opts=domOpts382(),title=modalTitle382();it.title=title;
   const p=opts.length?pick382(K,it,opts):null;
   if(p){D382.nofit=0;const z=snap382();own382(K,()=>{choose(p.i);if(!D382.nofit)then382(K);});res=!D382.nofit&&!s.pending.includes(h.q)?{p,title,tr:delta382(z)}:null;}
  }catch(e){console.error(e);window.__err382=String(e&&e.stack||e);}
  finally{
   D382.dec--;time382(-1);
   if(!res){const j=s.pending.indexOf(h.q);if(j>=0)s.pending.splice(j,1);if(!g.held.includes(h))g.held.splice(Math.min(i,g.held.length),0,h);}
   close382();
  }
  if(res){
   try{if(typeof wkey277==='function'){g.last??={};g.last[wkey277(h.q)]=t+1;}}catch(e){}  /* как у окна, пришедшего на этом ходу */
   try{record382(K,it,res);}catch(e){console.error(e);}
  }
 }
}
// Отрисовка во время решений не нужна: ход месяца перерисует экран сам (решение — внутри одного синхронного шага).
// 388: решение героя идёт в начале хода месяца, но не «нажатие игрока»: записи, которые пишет выбранный вариант, —
// по обычным правилам режиссёра (раз в полгода, 6 за 10 лет, годовой предел), а не «прямые» (time277 = 0 значит «клик»).
function time382(d){try{if(typeof time277==='number')time277+=d;}catch(e){}}
function quietRender382(fn){
 const r0=typeof render==='function'?render:null;
 if(r0)render=function(){};
 try{return fn();}finally{if(r0)render=r0;}
}
function step382(){
 D382.cut=0;
 try{const c=s.char382?.chain;if(c&&tick382()-c.t>1)flushChain382();month382();held382();ivMonth382();}
 finally{if(!D382.cut)flushChain382();}
}
if(B382.advanceMonth)advanceMonth=function(...a){
 /* 388: ход прервало окно (второй вызов хода в том же месяце продолжит) — «да» на оффер ждёт выхода, запись одна;
    цепочка, которой больше месяца, — записью сразу */
 try{if(!D382.dec&&on382())quietRender382(step382);}catch(e){console.error(e);window.__err382=String(e&&e.stack||e);}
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
 return fill382(T382.hint,{M,O:clean382(p.label)});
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
// 388: строка о решениях — без своего «В этом году сами решили»: число решений дописывается в строку 325 «Сами за этот год».
function menuLine382(){
 if(!C382.levels.includes(lv382()))return T382.menuOff;
 return T382.menuOn;
}
function yearN382(){const y=s?.char382?.y;return y&&y.a===s.age?y.n||0:0;}
if(B382.autoMenu325)autoMenu325=function(...a){
 const sh=show;
 show=function(title,text,opts,...rest){
  if(s&&typeof T325==='object'&&title===T325.title&&!(wd382()&&!window.__char382On)){
   let tx=String(text??'').replace(T382.menuDrop,'').replace(/[ \t]+\n/g,'\n').trim();
   const n=yearN382();
   if(n&&C382.levels.includes(lv382())){
    const yr=fill382(T382.menuYearAdd,{X:n});
    if(T325.year&&tx.includes(T325.yearNone))tx=tx.replace(T325.yearNone,fill382(T382.menuYearOnly,{X:n}));
    else tx=tx.replace(/(Сами за этот год: [^\n]*?)\.(\n|$)/,(m,a,b)=>a+', '+yr+'.'+b);
   }
   text=tx+'\n'+menuLine382();
   if(Array.isArray(opts))opts=opts.map((o,i)=>C382.levels.includes(C325.levels[i])&&o&&o.hint?{...o,hint:o.hint+T382.optAdd}:o);
  }
  return sh.call(this,title,text,opts,...rest);
 };
 try{return B382.autoMenu325.apply(this,a);}finally{show=sh;}
};

// ---------- 382: «Готовы обсудить родительство» (parenthood65) — остановка времени по образцу 275.63 ----------
// Год подготовки кончается в ходе месяца: parentPrepMonth65 ставил s.clock.running=false без записи в stop27563 —
// время держалось, пока любое другое окно не отпускало его (settleChoice), а пункт висел без ответа. Теперь пункт
// встаёт в список stop27563 (время шло — держится, пока не ответили: выбрали путь, «Вернуться через месяц» или
// остановили подготовку), как инициативы и происшествия. Не зависит от «Самостоятельности».
if(B382.parentPrepMonth65&&typeof stops27563==='function')parentPrepMonth65=function(...a){
 let was=false,q0=null;
 try{q0=typeof parentState65==='function'?parentState65().prep:null;was=!!(s?.clock&&(s.clock.running||s.clock.resumeAfterChoice||(typeof holds27563==='function'&&holds27563())));}catch(e){}
 const st0=q0?.status;
 const out=B382.parentPrepMonth65.apply(this,a);
 try{
  const q=parentState65().prep;
  if(was&&q&&q===q0&&st0==='preparing'&&q.status==='ready'&&s?.clock&&!s.dead)
   s.clock.stop27563=[...stops27563().filter(x=>!(x&&x.kind==='parenthood65')),{kind:'parenthood65',id:q.id}].slice(-12);
 }catch(e){console.error(e);}
 return out;
};
if(B382.holdOne27563)holdOne27563=function(st,...a){
 if(st?.kind!=='parenthood65')return B382.holdOne27563.call(this,st,...a);
 try{
  const ref={kind:st.kind,id:st.id};
  if(!decisionActive24(ref))return false;
  const q=decisionRecord24(ref);
  return !!q&&q.status==='ready'&&!((q.snoozed??-1)>s.clock.ticks);
 }catch(e){return false;}
};
