'use strict';
// 337 «Карьера после перерыва» (career337-data.js — числа, страны, тексты; career337-win.js — окна очереди до gate277b.js).
// Опора — docs/plans/research/career-gap.md, план — docs/plans/career-gap/plan-337.md.
//
// Своего поиска работы нет: встраивается в перерыв и шанс отклика 299, в зарплату предложения, в курс-обновление и
// практику 318, в «Куда можно с вашим опытом», в декрет 54, в фоновый поиск 305.
//  1. Причина перерыва — по месяцам (`s.career337.gm` {from, n:{child, care, ill, study, move}}): ребёнок до 3 лет дома,
//     уход за родными сами, болезнь, учёба (Год подготовки 299, языковая программа), первые полгода после переезда в
//     другую страну. Главная — та, что заняла не меньше трети перерыва; иначе — как кончилась прежняя работа
//     (сокращение и конец договора — «поиски работы», болезнь, переезд) или «просто перерыв». Пишет только месяц.
//  2. Шанс отклика: штраф 299 за перерыв × причина × страна (`career337Country.read`, `kid` у детей) — подменой ctx299.gap
//     на «равный по штрафу» срок (odds299 не тронута). Курс после перерыва (318, 295, программа) — штраф вдвое меньше
//     на год; «только годы» в резюме — ×0,8.
//  3. Зарплата: у отклика при подаче замораживается `a.g337` {m, why, cut}; предложение после собеседования — объявленная
//     × (1 − cut). На карточке вакансии — «После перерыва · предложат скорее около N» (то же число).
//  4. После возвращения — `s.career337.last` {m, why, pen, cut, t0}: штраф к шансу и зарплате на следующем месте сходит
//     за `fade` месяцев работы.
//  5. Программа возвращения (страны `ret`): шанс взять — на кнопке = исход (h2752 по месяцу), 3 мес. по 15 ч через
//     gate276, бесплатно; навык профессии +6 (практика 318); место по итогам — шанс на карточке = исход, на ступень ниже.
//  6. Сцены через шлюз: «Пауза в резюме» (cv337), «Первое собеседование за …» (iv337 — шанс пройти на кнопке = исход:
//     прежний interviewRoll против a.pi299), «Место ждёт, но не то» (back337, после долгого декрета), «Новая работа в 47»
//     (lost337, вынужденная потеря 45–55 — честные шансы своей профессии и смены). Мысль «долго ищете» (gap337).
// Карточка «Перерыв в работе» (gapMenu337) — «Найти действие», блок фонового поиска, мысль.
// Деньги: только зарплата предложения (кнопкой, не прогнозом); программа бесплатная. Отрисовка и окна не пишут, случайные
// числа игры не тратятся (h2752). Старое сохранение — снимок в первом месяце; продолжение 274 — заново.
// Под navigator.webdriver без window.__career337On система выключена (тесты прежних сборок живут как раньше).
const B337={};
for(const k of ['autonomousMonth','applyJob16','finishTask','startJob16','transformLife274','candidateList2771','still2771','acts2771',
 'actionCatalog24','vacancyBuild273','searchBlock2732','oddsWhy299','vacOdds299','ctx299','whereCan318'])
 B337[k]=typeof window[k]==='function'?window[k]:null;
const C337=career337Cfg,T337=career337T;

// ---------- помощники ----------
function wd337(){try{return !!navigator.webdriver;}catch(e){return false;}}
function on337(){
 if(typeof s==='undefined'||!s||s.dead||!s.clock)return false;
 try{if(wd337())return !!window.__career337On;}catch(e){return false;}
 return true;
}
function h337(k){return typeof h2752==='function'?h2752('337|'+k):.5;}
function t337(){return s?.clock?.ticks??0;}
function fin337(x,d=0){return Number.isFinite(x)?x:d;}
function clamp337(x,a,b){return Math.max(a,Math.min(b,x));}
function fill337(t,o={}){return String(t||'').replace(/\{([A-Z])\}/g,(_,k)=>o[k]!==undefined?o[k]:'');}
function pc337(x){return Math.round(fin337(x)*100);}
function row337(cc){return career337Country[cc]||{cl:'few',read:1,kid:1,cut:.2,ret:0,acc:0,conv:0,back:.25,c:'C'};}
function yrs337(m){
 m=Math.max(0,Math.round(fin337(m)));
 if(m<12)return m+' мес.';
 // 275.95: 18 мес. — «полтора года», 30 — «2,5 года» (было Math.round: «2 года», «3 года»)
 const y=Math.floor(m/12),r=m%12,pl=typeof plural273==='function'?plural273:(n,a,b,c)=>c;
 if(r>=6&&y<5)return y===1?'полтора года':y+',5 года';
 return y+' '+pl(y,'год','года','лет');
}
function mon337(t,kind){
 try{
  if(kind==='in'&&typeof inMonth273==='function')return inMonth273(t);
  if(kind==='since'&&typeof sinceMonth273==='function')return sinceMonth273(t);
  if(kind==='until'&&typeof month273==='function'&&typeof monthOf273!=='undefined')return 'до '+month273(t,monthOf273);
 }catch(e){}
 return '';
}
function money337(x){try{return money(x);}catch(e){return String(Math.round(fin337(x)));}}
function st337(){
 s.career337??={v:337,t0:null,mt:null,gm:null,last:null,fresh:null,cv:null,cvQ:null,retNo:null,lostT:null,n:0};
 return s.career337;
}

// ---------- 1. Перерыв и его причина ----------
function x337(){return s?.path16||null;}
function gapM337(){
 try{
  if(!s||s.dead||!x337()||fin337(s.age)<18||fin337(s.age)>=67)return 0;
  if(typeof retired283==='function'&&retired283())return 0;
  return typeof gapMonths299==='function'?Math.max(0,fin337(gapMonths299())):0;
 }catch(e){return 0;}
}
function arrival337(){
 const H=x337()?.residenceHistory||[];
 for(let i=H.length-1;i>0;i--){const a=H[i],b=H[i-1];if(a&&b&&a.country!==b.country&&Number.isFinite(a.from))return {t:a.from,cc:a.country};if(a&&b&&a.country===b.country)continue;break;}
 return null;
}
// Что было в этом месяце (только чтение).
// С ребёнком сидит тот, кто сидит: героиня, герой в декрете или герой, у которого дома нет партнёрши (один или с
// партнёром-мужчиной). Иначе месяц мужчины — не «уход за ребёнком», а прежняя причина.
function carer337(){
 if(s.gender==='f')return true;
 try{if(typeof parentalLeave54==='function'&&parentalLeave54('player'))return true;}catch(e){}
 let P=null;try{P=typeof currentPartner==='function'?currentPartner():null;}catch(e){P=null;}
 if(!P||P.alive===false)return true;
 let home=!!P.cohabit;try{if(!home&&typeof livesWith75==='function')home=!!livesWith75(P);}catch(e){}
 return !home||P.gender!=='f';
}
function service337(t){try{return typeof svc333==='function'&&!!svc333(t);}catch(e){return false;}}
function monthWhy337(){
 if(service337(t337()))return 'service';
 try{if(s.illness||(typeof sickNow92==='function'&&sickNow92()))return 'ill';}catch(e){}
 try{
  if((s.people||[]).some(p=>p&&p.alive!==false&&fin337(p.age,99)<3&&typeof ownChild53==='function'&&ownChild53(p)&&(typeof childLocal55!=='function'||childLocal55(p)))&&carer337())return 'child';
 }catch(e){}
 try{if(typeof elderSelfHours58==='function'&&elderSelfHours58()>0)return 'care';}catch(e){}
 try{
  if((s.clock.tasks||[]).some(t=>t&&t.kind==='prep299'&&!['completed','cancelled'].includes(t.state)))return 'study';
  if(typeof languageStayActive53==='function'&&languageStayActive53()?.status==='away')return 'study';
 }catch(e){}
 const a=arrival337();
 if(a&&a.cc===s.country&&t337()-a.t<C337.moveMonths)return 'move';
 return null;
}
// Как кончилась прежняя работа.
function startWhy337(){
 const E=(x337()?.experience?.employment||[]).filter(e=>e&&Number.isFinite(e.end)&&!['salary','promotion','transfer','training'].includes(e.type));
 const e=E.at(-1);
 if(!e)return 'lost';
 if(e.reason==='relocation')return 'move';
 if(e.reason==='illness284'||e.reason==='injury315')return 'ill';
 if(e.reason==='quit'||e.reason==='retired283')return 'idle';
 return 'lost';
}
function whyOf337(gm,m){
 if(gm&&m>0){
  let best=null,n=0;
  for(const [k,v] of Object.entries(gm.n||{}))if(v>n){best=k;n=v;}
  if(best&&n>=C337.share*m)return best;
 }
 return startWhy337();
}
function pen337(m,why,cc){
 const G=jobs299Cfg.gap,R=row337(cc);
 const base=m<=G.free?0:Math.min(G.max,(m-G.free)*G.per);
 let w=(C337.odds[why]??1)*R.read;if(why==='child')w*=R.kid;
 return Math.min(G.max,base*w);
}
function cut337(m,why,cc,age){
 const W=C337.wage,R=row337(cc);
 if(m<=W.free)return 0;
 let x=R.cut*(1-Math.exp(-(m-W.free)/W.tau))*(W.why[why]??1);
 if(why==='lost')for(const [a,d] of W.age)if(fin337(age)>=a){x+=d;break;}
 return Math.min(W.max,Math.max(0,x));
}
// Курс после перерыва: конец не раньше начала перерыва, не дальше months.
function freshOn337(from){
 const z=s.career337,f=z?.fresh;
 return Number.isFinite(f)&&f>=from-1&&t337()-f<=C337.fresh.months?f:null;
}
// Всё о перерыве на этот тик (только чтение).
// cc — страна работодателя, который читает резюме (по умолчанию — где живёте).
function eff337(cc0){
 if(!on337())return null;
 const z=s.career337,T=t337(),cc=cc0&&career337Country[cc0]?cc0:s.country,m=gapM337();
 const out={m,why:null,pen:0,cut:0,src:null,from:null,fresh:null,cv:null,res:null,cc};
 if(m>0){
  // Перерыв, который ведёт месяц, — тот же, пока он не прервался (у ни разу не работавших gapMonths299 считает от
  // 18 лет целыми годами, и «начало» сдвигается каждый месяц).
  const gm=z?.gm||null,from=gm?gm.from:T-m;
  out.from=from;
  out.why=gm?whyOf337(gm,m):startWhy337(); // до первого месяца — только по хранимому (отрисовка не пишет)
  let pen=pen337(m,out.why,cc),cut=cut337(m,out.why,cc,s.age);
  const f=freshOn337(from);if(f!=null){out.fresh=f;pen*=C337.fresh.cut;cut*=C337.fresh.cut;}
  if(z?.cv&&z.cv.from===from){out.cv=z.cv.k;if(z.cv.k==='years')pen*=C337.cv.years;else if(z.cv.k==='honest'&&row337(cc).cl==='nordic')pen*=C337.cv.honestNordic;}
  out.pen=pen;out.cut=cut;out.src='gap';
 }
 const L=z?.last;
 if(L&&Number.isFinite(L.t0)){
  const r=Math.max(0,1-(T-L.t0)/C337.fade);
  if(r>0){
   const rp=fin337(L.pen)*r,rc=fin337(L.cut)*r;
   out.res={why:L.why,pen:rp,cut:rc,until:L.t0+C337.fade,m:L.m};
   if(rp>out.pen){out.pen=rp;if(!m)out.src='res';}
   if(rc>out.cut){out.cut=rc;if(!m)out.src='res';}
  }
 }
 return out;
}
window.eff337=eff337;

// ---------- 2. Шанс отклика ----------
let cur337=null;
if(B337.ctx299)ctx299=function(v,...a){
 const ctx=B337.ctx299.call(this,v,...a);
 try{
  cur337=null;
  const E=eff337(v?.country);
  if(E&&(E.m>0||E.src)){
   const G=jobs299Cfg.gap;
   ctx.gap=E.pen>0?G.free+E.pen/G.per:0;
   ctx.why337=E;cur337=E;
  }
 }catch(e){console.error(e);}
 return ctx;
};
if(B337.vacOdds299)vacOdds299=function(...a){
 cur337=null;
 const o=B337.vacOdds299.apply(this,a);
 try{if(o&&cur337)o.why337=cur337;}catch(e){}
 return o;
};
if(B337.oddsWhy299)oddsWhy299=function(o,...a){
 const out=B337.oddsWhy299.call(this,o,...a);
 try{
  const E=o?.why337;
  if(Array.isArray(out)&&E&&(E.why||E.res)){
   const W=T337.why[E.why||E.res?.why]||'';
   const word=E.src==='res'?fill337(T337.oddsWordRes,{W}):fill337(T337.oddsWord,{W});
   return out.map(t=>/^перерыв в работе /.test(t)?t.replace(/^перерыв в работе/,word):t);
  }
 }catch(e){console.error(e);}
 return out;
};

// ---------- 3. Зарплата предложения ----------
function plain337(a){
 const v=a?.vacancy;
 if(!v||v.trainee305||v.ret337||v.inbound297||v.w320||v.teach315)return false;
 return !/^inbound-|^legacy-offer|^ret337-/.test(String(a.id||''));
}
if(B337.applyJob16)applyJob16=function(id,...rest){
 if(!on337())return B337.applyJob16.call(this,id,...rest);
 const x=path16(),before=new Set((x.jobApplications||[]).map(a=>a.id));
 const out=B337.applyJob16.call(this,id,...rest);
 try{
  const a=(x.jobApplications||[]).find(q=>!before.has(q.id));
  if(a&&!a.g337&&plain337(a)){
   const E=eff337(a.vacancy?.country);
   if(E&&(E.m>0||E.src))a.g337={m:E.m||E.res?.m||0,why:E.why||E.res?.why||null,cut:Math.round(E.cut*1000)/1000,src:E.src};
  }
 }catch(e){console.error(e);}
 return out;
};
function offerCut337(a){
 const g=a?.g337;
 if(!g||g.done||!(g.cut>0)||!a.vacancy||!Number.isFinite(a.vacancy.salary))return null;
 const o=a.vacancy.salary;
 a.vacancy.salary=Math.round(o*(1-g.cut));
 g.done=1;g.o=o;
 return {o,n:a.vacancy.salary};
}

// ---------- 4. Дела: итог собеседования, курс после перерыва, программа возвращения ----------
if(B337.finishTask)finishTask=function(t,...rest){
 if(t&&t.kind==='ret337')return finishRet337(t);
 if(!on337()||!t)return B337.finishTask.call(this,t,...rest);
 const x=x337(),a=t.kind==='pathInterview'&&x?(x.jobApplications||[]).find(q=>q.id===t.application):null;
 const st0=a?.status,n0=s.log?.[0],gap0=C337.fresh.kinds.includes(t.kind)?gapM337():0;
 const out=B337.finishTask.call(this,t,...rest);
 try{
  if(a&&st0!==a.status&&a.status==='offered'){
   const r=offerCut337(a);
   if(r){
    const rec=s.log?.[0]!==n0?s.log[0]:null,g=a.g337;
    if(rec&&rec.title==='Предложение о работе'){
     const f=v=>money337(localAmount16(v,a.vacancy.country)/12);
     rec.text=String(rec.text||'').replace(/\.?$/,'.')+fill337(g.src==='res'?T337.offerCutRes:T337.offerCut,{S:f(r.n),O:f(r.o),M:yrs337(g.m),W:T337.why[g.why]||''});
    }
   }
  }
  if(gap0>0&&C337.fresh.kinds.includes(t.kind)&&(t.state==='completed'||!(s.clock.tasks||[]).includes(t)))st337().fresh=t337();
 }catch(e){console.error(e);}
 return out;
};
if(B337.startJob16)startJob16=function(id,...rest){
 if(!on337())return B337.startJob16.call(this,id,...rest);
 const had=!!s.job;let E=null;try{if(!had)E=eff337();}catch(e){}
 const out=B337.startJob16.call(this,id,...rest);
 try{
  if(!had&&s.job&&s.career337){
   const z=s.career337;
   // След остаётся только от настоящего перерыва (учёба, своё дело, гонорары перерыв закрывают — E.m 0).
   if(E&&E.m>0)z.last={m:E.m,why:E.why,cc:s.country,t0:t337(),pen:Math.round(E.pen*1000)/1000,cut:Math.round(E.cut*1000)/1000};
   z.gm=null;z.cv=null;
  }
 }catch(e){console.error(e);}
 return out;
};

// Программа возвращения
function lastProf337(){
 const E=(x337()?.experience?.employment||[]).filter(e=>e&&Number.isFinite(e.end)&&!['salary','promotion','transfer','training'].includes(e.type));
 for(let i=E.length-1;i>=0;i--){
  const e=E[i];let p=null;
  try{p=e.profession?profession16(e.profession):(professions16||[]).find(q=>q.title===e.title);}catch(e2){p=null;}
  if(p)return p;
 }
 return null;
}
function retTask337(){return (s.clock?.tasks||[]).find(t=>t&&t.kind==='ret337'&&!['completed','cancelled'].includes(t.state))||null;}
function canWork337(cc){
 try{if(typeof permission16==='function'&&permission16(cc,'work'))return true;}catch(e){}
 try{if(typeof rights31==='function'){const r=rights31(cc);return !!(r&&r.hours>0);}}catch(e){}
 return typeof permission16!=='function';
}
function retQuote337(){
 const cc=s.country,R=row337(cc),C=C337.ret,W=T337.retWhy,T=t337(),z=s.career337;
 const q={kind:R.ret,months:C.months,hours:C.hours,acc:0,conv:R.conv,p:null,why:''};
 const m=gapM337(),p=lastProf337();q.p=p;q.m=m;
 if(!R.ret)q.why=W.none;
 else if(s.job)q.why=W.job;
 else if(fin337(s.age)<C.age[0]||fin337(s.age)>C.age[1])q.why=fill337(W.age,{A:C.age[0],B:C.age[1]});
 else if(!canWork337(cc))q.why=W.right;
 else if(retTask337())q.why=W.live;
 else if(m<C.minGap)q.why=fill337(W.gap,{M:C.minGap});
 else if(!p)q.why=W.prof;
 else if(Number.isFinite(z?.retNo)&&T<z.retNo+C.again)q.why=fill337(W.again,{D:mon337(z.retNo+C.again,'since')});
 if(p){
  let lv=null,need=fin337(p.minSkill,0);
  try{lv=typeof profLevel318==='function'?profLevel318(p.id):null;}catch(e){lv=null;}
  const sk=lv==null?1:lv>=need?1:.7;
  const ag=typeof ageF299==='function'?ageF299(s.age):1;
  q.acc=clamp337(R.acc*sk*ag,C.lo,C.hi);
 }
 return q;
}
function retRoll337(){return h337('ret|'+(s.career337?.t0??0)+'|'+t337());}
function applyRet337(){
 if(!on337())return;
 const q=retQuote337();
 if(q.why)return toast(q.why);
 const z=st337(),T=t337(),P=q.p.title;
 if(retRoll337()>=q.acc){
  z.retNo=T;
  log(T337.retNo,fill337(T337.retNoText,{P:T337.retName[q.kind]||'',D:mon337(T+C337.ret.again,'since')}),'Работа');
  save();render();
  return;
 }
 const label=fill337(T337.retTask,{P});
 const go=()=>{
  if(retTask337())return;
  const n=++z.n;
  task16('ret337',label,q.months,{pid337:q.p.id,conv337:q.conv,roll337:h337('conv|'+T+'|'+n),kind337:q.kind},q.hours);
  log(fill337(T337.retIn,{P}),fill337(T337.retInText,{R:T337.retName[q.kind]||'',M:q.months,H:q.hours}),'Работа');
 };
 if(typeof gate276==='function'&&!gate276({label,hours:q.hours,area:'plans',go,back:gapMenu337}))return;
 go();save();render();
}
window.applyRet337=applyRet337;
function retOffer337(t){
 let p=null;try{p=profession16(t.pid337);}catch(e){p=null;}
 if(!p||typeof market297!=='function')return null;
 const list=market297(p.field,'near');
 const v=list.find(q=>q&&q.profession===p.id&&!q.trainee305&&!q.entry45&&!(jobEligibility16(q).why||[]).length);
 if(!v)return null;
 return {...v,salary:Math.round(fin337(v.salary)*(1-C337.ret.down)),source:T337.retSource,ret337:1};
}
function finishRet337(t){
 if(['completed','cancelled','paused'].includes(t.state)||typeof startTask05==='function'&&!startTask05(t))return;
 const z=st337(),T=t337();
 let p=null;try{p=profession16(t.pid337);}catch(e){p=null;}
 const sp=p&&typeof profSpec318==='function'?profSpec318(p.id):null;
 let lv='';
 try{
  if(sp&&typeof sync318==='function'&&typeof practiceApply318==='function'){
   sync318(null);
   sync318(null,o=>practiceApply318(o,sp,p.field,C337.ret.gain));
   lv=String(Math.round(level318(sp,p.field)));
  }
 }catch(e){console.error(e);}
 if(typeof archiveTask05==='function')archiveTask05(t,'completed');
 z.fresh=T;
 const P=p?p.title:'';const N=sp&&typeof specName318==='function'?specName318(sp):P;
 let text;
 if(fin337(t.roll337,1)<fin337(t.conv337,0)){
  let v=null;try{v=retOffer337(t);}catch(e){console.error(e);v=null;}
  if(v){
   const x=path16();
   x.jobApplications.push({id:id16('ret337'),vacancy:v,status:'offered',probability:1,expires:T+C337.ret.expires,ret337:1});
   text=fill337(T337.retDoneOffer,{P,S:money337(localAmount16(v.salary,v.country)/12),N,X:lv});
  }else text=fill337(T337.retDoneNoPlace,{P,N,X:lv});
 }else text=fill337(T337.retDoneNo,{P,N,X:lv});
 const own=f=>{if(typeof ctx277==='undefined')return f();ctx277.push('finishTask');try{return f();}finally{ctx277.pop();}};
 own(()=>log(T337.retDone,text.replace(/ Навык «[^»]*» — \.$/,''),'Работа'));
 save();
}

// ---------- 5. Карточка «Перерыв в работе» ----------
function readText337(E){
 const cl=row337(s.country).cl,R=T337.read[cl]||T337.read.few;
 const w=E?.why||E?.res?.why;
 if(w==='child')return R.child;
 return [R.other,T337.whyRead[w]].filter(Boolean).join(' ');
}
function gapMenu337(){
 if(!s||s.dead)return;
 const T=T337,E=eff337()||{m:gapM337(),pen:0,cut:0},rows=[],opts=[],main=[];
 const W=T.why[E.why]||'';
 if(E.m>0){
  rows.push({label:T.rowGap,value:fill337(T.rowGapV,{M:yrs337(E.m),W})});
  rows.push({label:T.rowOdds,value:E.pen>.005?fill337(T.rowOddsV,{X:pc337(E.pen)}):T.rowOddsNo});
  rows.push({label:T.rowWage,value:E.cut>.005?fill337(T.rowWageV,{X:pc337(E.cut)}):T.rowWageNo});
  rows.push({label:T.rowRead,value:readText337(E)});
  if(E.cv)rows.push({label:T.rowCv,value:T.rowCvV[E.cv]||''});
  if(E.fresh!=null)rows.push({label:T.rowFresh,value:fill337(T.rowFreshV,{D:mon337(E.fresh+C337.fresh.months,'until')})});
  rows.push({label:T.rowAfter,value:fill337(T.rowAfterV,{M:yrs337(C337.fade)})});
 }else rows.push({label:T.rowGap,value:T.rowGapNone});
 if(E.res&&(E.res.pen>.005||E.res.cut>.005))rows.push({label:T.rowRes,value:fill337(T.rowResV,{W:T.why[E.res.why]||'',X:pc337(E.res.pen),Y:pc337(E.res.cut),D:mon337(E.res.until,'in')})});
 const lt=retTask337();
 if(lt)rows.push({label:T.rowRet,value:fill337(T.rowRetLive,{M:yrs337(Math.max(1,Math.ceil(fin337(lt.duration,1)-fin337(lt.progress,0))))})});
 const q=retQuote337();
 if(q.kind&&!s.job){
  const lab=q.why?T.btnRetNo:fill337(T.btnRet,{X:pc337(q.acc)});
  opts.push({label:lab,hint:q.why||fill337(T.btnRetHint,{M:q.months,H:q.hours,Y:pc337(q.conv)}),disabled:!!q.why,why:q.why,fn:applyRet337});
  if(!q.why)main.push(lab);
 }else if(!q.kind&&E.m>0)rows.push({label:T.rowRet,value:T.noRet});
 const p=q.p||(s.job?(()=>{try{return profession16(s.job.professionId);}catch(e){return null;}})():null);
 const sp=p&&typeof profSpec318==='function'?profSpec318(p.id):null;
 if(sp&&typeof skillCard318==='function'){
  const N=typeof specName318==='function'?specName318(sp):p.title,lab=fill337(T.btnRefresh,{N});
  opts.push({label:lab,hint:T.btnRefreshHint,fn:()=>skillCard318(sp,p.field)});
  if(main.length<2)main.push(lab);
 }
 if(typeof referralMenu==='function')opts.push({label:T.btnRef,hint:T.btnRefHint,fn:referralMenu});
 if(typeof whereCan318==='function')opts.push({label:T.btnWhere,hint:T.btnWhereHint,fn:whereCan318});
 if(typeof openPath16==='function')opts.push({label:T.btnJobs,fn:()=>{if(typeof closeModal==='function')closeModal();openPath16('jobs');}});
 opts.push({label:T.close,fn:()=>{if(typeof closeModal==='function')closeModal();}}); // 275.95: T.close (T.back — сцена)
 if(typeof nextCard273!=='undefined')nextCard273={kind:'gap337',area:T.area,title:T.title,h2:'hide',build:()=>({rows,need:[],main,foot:[T.close]})};
 try{show(T.title,'',opts);}finally{if(typeof nextCard273!=='undefined')nextCard273=null;}
}
window.gapMenu337=gapMenu337;

// Карточка вакансии: что предложат после перерыва; у отклика — на сколько ниже предложили.
if(B337.vacancyBuild273)vacancyBuild273=function(v,a,ctx,...rest){
 const card=B337.vacancyBuild273.call(this,v,a,ctx,...rest);
 try{
  if(!card||!on337())return card;
  const T=T337,rows=card.rows||(card.rows=[]);
  if(a?.g337?.done&&a.g337.o>0){
   rows.push({label:T.cardCutDone,value:fill337(a.g337.src==='res'?T.cardCutDoneRes:T.cardCutDoneV,{X:pc337(1-a.vacancy.salary/a.g337.o),M:yrs337(a.g337.m)})});
  }else if(!a&&v&&!v.trainee305&&!v.inbound297&&!v.ret337){
   const E=eff337(v.country);
   if(E&&E.cut>.005&&Number.isFinite(v.salary)){
    const W=T.why[E.why||E.res?.why]||'';
    rows.splice(1,0,{label:T.cardCut,value:fill337(T.cardCutV,{S:money337(localAmount16(Math.round(v.salary*(1-Math.round(E.cut*1000)/1000)),v.country)/12)}),note:fill337(E.src==='res'?T.cardCutNRes:T.cardCutN,{X:pc337(E.cut),M:yrs337(E.m||E.res?.m||0),W})});
   }
   if(E&&(E.m>0||E.src)&&Array.isArray(card.more))card.more.push({title:T.more,text:readText337(E)});
  }else if(a?.g337&&a.status!=='employed'&&!a.g337.done&&a.g337.cut>.005){
   rows.splice(1,0,{label:T.cardCut,value:fill337(T.cardCutV,{S:money337(localAmount16(Math.round(a.vacancy.salary*(1-a.g337.cut)),a.vacancy.country)/12)}),note:fill337(a.g337.src==='res'?T.cardCutNRes:T.cardCutN,{X:pc337(a.g337.cut),M:yrs337(a.g337.m),W:T.why[a.g337.why]||''})});
  }
 }catch(e){console.error(e);}
 return card;
};
// Блок фонового поиска: строка о перерыве и «Подробнее».
if(B337.searchBlock2732)searchBlock2732=function(...args){
 let html=B337.searchBlock2732.apply(this,args);
 try{
  const E=on337()?eff337():null;
  if(E&&E.m>0&&(E.pen>.005||E.cut>.005)){
   const T=T337,esc0=typeof esc==='function'?esc:(x=>String(x));
   const line=fill337(T.searchLine,{M:yrs337(E.m),W:T.why[E.why]||'',X:pc337(E.pen),Y:E.cut>.005?fill337(T.searchWage,{X:pc337(E.cut)}):''});
   const add='<p class="gap337">'+esc0(line)+' <button class="small chip2732" onclick="gapMenu337()">'+esc0(T.more2)+'</button></p>';
   // внутрь блока поиска, перед его закрывающим тегом
   const i=html.lastIndexOf('</div>');
   html=i>=0&&/^<div class="search2732"/.test(html)?html.slice(0,i)+add+html.slice(i):html+add;
  }
 }catch(e){console.error(e);}
 return html;
};
// «Куда можно с вашим опытом»: с 40 лет — шанс резюме у профессий, открытых сейчас.
if(B337.whereCan318)whereCan318=function(...args){
 if(!on337()||fin337(s?.age)<C337.whereAge||typeof where318!=='function'||typeof fakeVac318!=='function')return B337.whereCan318.apply(this,args);
 const old=show;
 show=function(t,x,o,...m){
  show=old;
  try{
   const W=where318(),by={};
   for(const r of W.now)by[r.p.title]=r;
   o=(o||[]).map(op=>{
    const r=op&&by[op.label];if(!r)return op;
    let pr=null;try{pr=vacOdds299(fakeVac318(r.p),r.prob)?.resume;}catch(e){pr=null;}
    return Number.isFinite(pr)?{...op,hint:(op.hint||'')+fill337(T337.whereOdds,{X:pc337(pr)})}:op;
   });
   if(W.now.length)x=String(x||'')+fill337(T337.whereAgeNote,{A:45});
  }catch(e){console.error(e);}
  return old.call(this,t,x,o,...m);
 };
 try{return B337.whereCan318.apply(this,args);}finally{show=old;}
};

// ---------- 6. Сцены ----------
function queued337(type,pred){
 if((s.pending||[]).some(q=>q&&q.type===type&&(!pred||pred(q))))return true;
 const H=s.director277?.g?.held;
 return Array.isArray(H)&&H.some(h=>{const q=h?.q||h;return q&&q.type===type&&(!pred||pred(q));});
}
function searching337(){
 const x=x337();if(!x)return false;
 return !!x.search||(x.jobApplications||[]).some(a=>a&&['submitted','interview','interviewing'].includes(a.status));
}
function lostRec337(){
 const e=(x337()?.experience?.employment||[]).at(-1);
 if(!e||!Number.isFinite(e.end))return null;
 const lost=typeof lost305!=='undefined'&&lost305.has(e.reason)||e.type==='redundancy'||e.bankrupt334||e.reason==='injury315';
 return lost?e:null;
}
function leaveMonths337(){
 let n=0;const T=t337(),L=C337.back.look;
 try{for(const l of family54().leaves||[])if(l&&l.person==='player'&&Number.isFinite(l.started)&&T-l.started<=L+12){const e=Math.min(T,fin337(l.ended,l.ends));n+=Math.max(0,e-l.started);}}catch(e){}
 return n;
}
function scenes337(z,T){
 const m=gapM337(),x=x337();
 if(m>0){
  const E=eff337();
  // «Пауза в резюме» — один раз за перерыв.
  if(E&&m>=C337.cv.minGap&&E.why!=='study'&&E.why!=='service'&&searching337()&&z.cvQ!==E.from&&!queued337('cv337')){
   z.cvQ=E.from;s.pending.push({type:'cv337',from:E.from,since:T});
  }
  // «Новая работа в 47» — вынужденная потеря 45–55.
  const e=lostRec337();
  if(e&&!e.l337&&T-e.end<=1&&fin337(s.age)>=C337.lost.age[0]&&fin337(s.age)<=C337.lost.age[1]&&!queued337('lost337')){
   e.l337=1;s.pending.push({type:'lost337',end:e.end,since:T});
  }
 }
 // «Первое собеседование за …» — приглашение после перерыва от года.
 for(const a of x?.jobApplications||[]){
  // 275.95: «Первое собеседование» — раз за перерыв (z.ivF — начало перерыва), а не на каждое приглашение
  const gf=s.career337?.gm?.from??null;
  if(!s.job&&a&&a.status==='interview'&&a.v299&&a.g337&&a.g337.src==='gap'&&fin337(a.g337.m)>=C337.iv.minGap&&!a.ivQ&&!(gf!=null&&z.ivF===gf)&&!queued337('iv337')){
   a.ivQ=1;if(gf!=null)z.ivF=gf;s.pending.push({type:'iv337',app:a.id,since:T});break;
  }
 }
 // «Место ждёт, но не то» — декрет кончился, всего за три года не меньше months.
 if(s.job){
  let fam=null;try{fam=family54();}catch(e){fam=null;}
  for(const l of fam?.leaves||[]){
   if(!l||l.person!=='player'||l.b337)continue;
   // Кончился по сроку — плановый конец; досрочно или заменён другим — когда на самом деле.
   const end=l.status==='active'?fin337(l.ends,-99):fin337(l.ended,-99);
   if(!(end<=T&&T-end<=1))continue;
   l.b337=1;
   if(leaveMonths337()>=C337.back.months&&h337('back|'+l.id)<row337(s.country).back&&!queued337('back337'))s.pending.push({type:'back337',leave:l.id,since:T,jk:jobKey337_95()}); // 275.95: та же работа
  }
 }
}
// 275.95: ключ нынешней работы — для «Место ждёт, но не то» (окно о той же работе).
function jobKey337_95(){const j=s.job;return j?[j.employer||'',j.title||'',j.professionId||'',j.start??''].join('|'):'';}
function skip337(q){
 if(s.pending[0]===q)s.pending.shift();
 save();
 if(s.pending.length)return resolvePending();
 if(!$('#modal').open&&typeof settleChoice==='function'){window.__gateRestore277=1;try{settleChoice();}finally{window.__gateRestore277=0;}return;}
 render();
}
function done337(q,fn){return ()=>{if(s.pending[0]===q)s.pending.shift();try{return fn?.();}catch(e){console.error(e);}};}
// «Честно» — выше при коротком перерыве и понятной причине (дети, уход); «чему научились» — если был курс после
// перерыва, иначе слабее (рассказывать почти нечего).
function ivChances337(a){
 const I=C337.iv,cl=row337(s.country).cl,pi=fin337(a.pi299,.5),cap=x=>clamp337(Math.min(.95,x),I.lo,I.hi),g=a.g337||{};
 let fresh=false,strong=false;
 try{
  const from=s.career337?.gm?.from;if(Number.isFinite(from)&&freshOn337(from)!=null)fresh=true;
  const p=profession16(a.vacancy?.profession);const lv=typeof profLevel318==='function'&&p?profLevel318(p.id):null;
  if(lv!=null&&lv>=fin337(p.minSkill)+I.strong)strong=true;
 }catch(e){}
 const care=g.why==='child'||g.why==='care';
 const hon=(care?(I.honest[cl]??0)+I.honestCare:0)+(fin337(g.m)<=I.shortGap?I.honestShort:0);
 const sk=fresh?I.skills[1]:strong?I.skills[2]:I.skills[0];
 const honest=cap(pi+hon);
 // 275.95: «Отшутиться» — не выше «Рассказать честно» (CHANGES-337)
 return {honest,skills:cap(pi+sk),joke:Math.min(cap(pi+(h337('joke|'+a.id)<.5?I.joke[1]:I.joke[0])),Math.max(I.lo,honest-.01)),now:cap(pi),fresh};
}
function openWin337(q){
 if(!s||s.dead||!on337())return skip337(q);
 const T=T337,z=st337();
 if(q.type==='cv337'){
  const E=eff337();
  if(!E||E.m<=0||E.from!==q.from)return skip337(q);
  const W=T.why[E.why]||'',G=jobs299Cfg.gap,base=pen337(E.m,E.why,s.country)*(E.fresh!=null?C337.fresh.cut:1);
  const nord=row337(s.country).cl==='nordic'?C337.cv.honestNordic:1;
  const p=lastProf337(),sp=p&&typeof profSpec318==='function'?profSpec318(p.id):null;
  const opts=[
   {label:T.cv.years,hint:fill337(T.cv.yearsHint,{X:pc337(base*C337.cv.years)}),fn:done337(q,()=>{z.cv={k:'years',from:E.from,t:t337()};save();render();})},
   {label:fill337(T.cv.honest,{W}),hint:fill337(T.cv.honestHint,{X:pc337(base*nord)}),fn:done337(q,()=>{z.cv={k:'honest',from:E.from,t:t337()};save();render();})}
  ];
  if(sp&&typeof skillCard318==='function')opts.push({label:T.cv.course,hint:fill337(T.cv.courseHint,{N:typeof specName318==='function'?specName318(sp):p.title}),fn:done337(q,()=>{z.cv={k:'honest',from:E.from,t:t337()};skillCard318(sp,p.field);})});
  void G;
  return show(T.cv.title,fill337(T.cv.text,{M:yrs337(E.m),W}),opts);
 }
 if(q.type==='iv337'){
  const a=(x337()?.jobApplications||[]).find(y=>y.id===q.app);
  if(!a||a.status!=='interview'||!a.v299||a.iv337||s.job||a.g337?.src!=='gap')return skip337(q);
  const c=ivChances337(a),W=T.why[a.g337?.why]||'',M=yrs337(a.g337?.m||0);
  const pick=(k,v)=>done337(q,()=>{a.iv337=k;a.pi299=v;save();render();});
  return show(fill337(T.iv.title,{M}),fill337(T.iv.text,{P:(a.vacancy?.title||'')+(a.vacancy?.employer?' · '+a.vacancy.employer:''),M}),[
   {label:fill337(T.iv.honest,{X:pc337(c.honest)}),hint:fill337(T.iv.honestHint,{W:W?W.charAt(0).toUpperCase()+W.slice(1):''}),fn:pick('honest',c.honest)},
   {label:fill337(T.iv.skills,{X:pc337(c.skills)}),hint:c.fresh?T.iv.skillsHint:T.iv.skillsHintNo,fn:pick('skills',c.skills)},
   {label:fill337(T.iv.joke,{X:pc337(c.joke)}),hint:T.iv.jokeHint,fn:pick('joke',c.joke)}
  ]);
 }
 if(q.type==='back337'){
  if(!s.job)return skip337(q);
  // 275.95: окно устарело — декрет снова идёт (новый) или работа уже другая
  try{const L=(family54().leaves||[]).find(l=>l&&l.id===q.leave);if(!L||typeof parentalLeave54==='function'&&parentalLeave54('player'))return skip337(q);if(q.jk&&q.jk!==jobKey337_95())return skip337(q);}catch(e){}
  const B=T.back;
  return show(B.title,B.text,[
   {label:B.agree,hint:B.agreeHint,fn:done337(q,()=>{log(B.rec,B.recText,'Работа');save();render();})},
   {label:B.hours,hint:B.hoursHint,fn:done337(q,()=>{if(typeof hoursMenu==='function')hoursMenu();})},
   {label:B.look,hint:B.lookHint,fn:done337(q,()=>{let ok=false;try{ok=typeof searchOn305==='function'&&searchOn305(s.job?.professionId||null);}catch(e){}log(B.recLook,B.recLookText,'Работа');if(ok)toast(B.searchOn);save();render();})}
  ]);
 }
 if(q.type==='lost337'){
  if(s.job)return skip337(q);
  const L=T.lost,p=lastProf337();
  let pr=null;try{if(p&&typeof fakeVac318==='function')pr=vacOdds299(fakeVac318(p))?.resume;}catch(e){pr=null;}
  const A=yrs337(fin337(s.age)*12);
  const sp=p&&typeof profSpec318==='function'?profSpec318(p.id):null;
  const opts=[];
  if(p)opts.push({label:fill337(L.own,{P:p.title}),hint:L.ownHint,fn:done337(q,()=>{let ok=false;try{ok=typeof searchOn305==='function'&&searchOn305(p.id);}catch(e){}if(ok||x337()?.search)toast(fill337(L.searchOn,{P:p.title}));save();render();})});
  if(sp&&typeof skillCard318==='function')opts.push({label:fill337(L.refresh,{N:typeof specName318==='function'?specName318(sp):p.title}),hint:L.refreshHint,fn:done337(q,()=>skillCard318(sp,p.field))});
  if(typeof whereCan318==='function')opts.push({label:L.where,hint:L.whereHint,fn:done337(q,whereCan318)});
  opts.push({label:L.later,fn:done337(q,()=>{save();render();})});
  return show(fill337(L.title,{A}),fill337(Number.isFinite(pr)?L.text:L.textNo,{A,X:Number.isFinite(pr)?pc337(pr):''}),opts);
 }
 return skip337(q);
}
window.openWin337=openWin337;

// ---------- 7. Месяц ----------
function month337(){
 if(!on337())return;
 const z=st337(),T=t337();
 if(z.mt===T)return;
 z.mt=T;
 const m=gapM337();
 if(z.t0==null){
  // Мягкий вход: снимок. Идущий перерыв — по нынешнему положению целиком, сцен задним числом нет.
  z.t0=T;
  if(m>0){const w=monthWhy337();z.gm={from:T-m,n:{},m};if(w)z.gm.n[w]=m;z.cvQ=T-m;}
  return;
 }
 if(m>0){
  if(!z.gm)z.gm={from:T-m,n:{}};
  z.gm.m=m;
  const w=monthWhy337();if(w)z.gm.n[w]=(z.gm.n[w]||0)+1;
 }else if(z.gm){
  // Перерыв кончился. Вышли на работу не через startJob16 — след запоминается по длине, которую видел прошлый месяц;
  // кончился учёбой, своим делом или гонорарами — следа нет.
  const gm=z.gm,mm=s.job?fin337(gm.m,0):0;
  if(mm>0&&!(z.last&&z.last.t0>=gm.from)){
   const why=whyOf337(gm,mm);
   z.last={m:mm,why,cc:s.country,t0:T,pen:Math.round(pen337(mm,why,s.country)*1000)/1000,cut:Math.round(cut337(mm,why,s.country,s.age)*1000)/1000};
  }
  z.gm=null;z.cv=null;
 }
 try{scenes337(z,T);}catch(e){console.error(e);}
}
if(B337.autonomousMonth)autonomousMonth=function(...args){
 const out=B337.autonomousMonth.apply(this,args);
 try{month337();}catch(e){window.__err337=String(e&&e.stack||e);console.error(e);}
 return out;
};

// ---------- 8. Мысль «долго ищете» ----------
function thoughtCands337(){
 const out=[];
 if(!on337()||fin337(s.age)<18)return out;
 const m=gapM337();
 if(m<C337.think.month||!searching337())return out;
 const from=t337()-m,list=T337.think,txt=list[Math.floor(h337('th|'+from+'|'+t337())*list.length)%list.length];
 out.push({src:'gap337',key:'gap337:'+from,w:1,make:()=>({text:txt,from337:from})});
 return out;
}
if(B337.candidateList2771)candidateList2771=function(...a){
 const out=B337.candidateList2771.apply(this,a);
 try{if(Array.isArray(out))out.push(...thoughtCands337());}catch(e){console.error(e);}
 return out;
};
if(B337.still2771)still2771=function(cur,...a){
 if(cur?.src!=='gap337')return B337.still2771.call(this,cur,...a);
 try{const m=gapM337();return on337()&&m>0&&t337()-m===cur.from337;}catch(e){return false;}
};
if(B337.acts2771)acts2771=function(cur,...a){
 if(cur?.src!=='gap337')return B337.acts2771.call(this,cur,...a);
 const ans=f=>(...x)=>{try{if(typeof answered27536==='function')answered27536(cur);}catch(e){}return f(...x);};
 const out=[{label:T337.thinkBtn,fn:ans(gapMenu337)}];
 if(typeof openPath16==='function')out.push({label:T337.thinkJobs,fn:ans(()=>openPath16('jobs'))});
 return out;
};

// ---------- 9. «Найти действие», продолжение ----------
if(B337.actionCatalog24)actionCatalog24=function(...a){
 const list=B337.actionCatalog24.apply(this,a);
 try{if(on337())list.push({id:'gap337',group:'Работа',label:T337.find,keywords:T337.findKw,reason:'',fn:gapMenu337});}catch(e){console.error(e);}
 return list;
};
if(B337.transformLife274)transformLife274=function(F,O,...rest){
 const out=B337.transformLife274.call(this,F,O,...rest);
 try{if(F&&F!==O)delete F.career337;}catch(e){console.error(e);}
 return out;
};
