'use strict';
// 275.95 «Сверка №16» — находки сверки по 333–339 и 275.94 (четыре проверяющих: сохранения, деньги и время, экран и
// стыки, длинные жизни). Числа и тексты — fixes27595-data.js. Точечные правки старых файлов помечены «275.95».
//
//  A. Сохранения и продолжение.
//   1. 339: у умершего прежнего героя после продолжения 274 не появляются братья и сёстры («тёти» нового героя) —
//      kin339.js aunts339 пропускает прежнего героя; уже заведённых «призраков» у существующих продолжений снимает шаг
//      открытия (ghost95: только те, кого 339 завёл после продолжения, и только ветка, с которой у героя ничего не связано).
//   2. После расставания бывший не остаётся «супругом» до следующего месяца (aging58.lastSpouse58 = 'player'): снимает
//      обёртка endPair27579, древо 274 (kinGraph274) не делает бывшего вдовцом; старые сохранения — шаг открытия.
//  B. Деньги и время.
//   1. 278: в выборе коллеги (circleInvite48) хозяин вашего жилья в отъезде не «пропадает» (where278.js) — ребёнок у тёти и
//      взрослый у мамы больше не «снимают жильё»; отъезды журнала 278 у хозяина жилья снимаются месяцем.
//   2. 333: довольствие — в начале расчёта месяца (news333.js), прогноз = факт при малых деньгах. Пока служба (полная, вы одни
//      — без партнёра и детей дома) — еда и бытовые счета казённые: месяц, строки, прогноз и monthlyBudget их не берут;
//      жильё остаётся. В прогнозе — «служба», а не «отпуск за свой счёт».
//   3. 338: прогноз видит, что второй родитель устанет (тот же счётчик, что у месяца); складчина — пометка, если у
//      родственника денег мало.
//   4. 337: «Место ждёт, но не то» — только о той же работе и не в новом декрете; «Первое собеседование за …» — раз за перерыв.
//  C. Экран и стыки.
//   1–2. 337 «Перерыв в работе» — кнопка «Закрыть», 338 — главные кнопки рабочие и с текстом сцены (career337*, elder338.js).
//   3–4. 334: второй родитель, который ухаживает сам, — «рядом», а не «так и не появилась»; с кем встречались за это время —
//      не «не появился».
//   5–6. 336: заголовок один раз, «Спросить руководителя» у визы; «Сейчас: Офис · рядом с домом».
//   7. Одна потеря работы — одна цепочка окон: «Новая работа в 47» не приходит при арке 334 о работе, «Пауза в резюме» ждёт
//      окна 334; 338 ждёт окон 334.
//   8. Наследство ребёнка хранит опекун (care136), а не первый по близости.
//   9–10. 333 «Новости страны» — у законов из годовых таблиц только год; 339 — подсказка по новости, своя свадьба.
//   Мелкие тексты — в data-файлах (career337, kin339, fate334, remote336, news333, director277).
//  D. Длинные жизни.
//   1–2, 6. 334: банкрот — не работодатель на рынке вакансий; у банкротства — группа «работа» (подготовка — второй навык);
//      тот же вид удара — не чаще раза в 10 лет, тексты не повторяются подряд; «Рядом был …» по числу, одинаковые имена — полностью.
//   3. Служба 333 — см. B2.
//   5. Записи о дальней родне (двоюродные и дальше, их дети и партнёры) и о партнёрах знакомых — не обязательные: свадьба —
//      обычная запись в лимите года, смерть при близости ниже far.bond — без записи и без −12, выше — обычная; «Имущество
//      после утраты» — только если вы наследник; «Долг за лечение» по той же болезни — раз в год; зарисовки о детях родни
//      (moments59) — только о близкой.
// Случайные числа игры не тратятся, отрисовка не пишет; s.fix27595 заводит только месяц и шаг открытия.

const B27595={
 endPair27579:typeof endPair27579==='function'?endPair27579:null,
 kinGraph274:typeof kinGraph274==='function'?kinGraph274:null,
 settleLiving32:typeof settleLiving32==='function'?settleLiving32:null,
 household27514:typeof household27514==='function'?household27514:null,
 monthlyBudget:typeof monthlyBudget==='function'?monthlyBudget:null,
 forecast27514:typeof forecast27514==='function'?forecast27514:null,
 at27514:typeof at27514==='function'?at27514:null,
 busy338:typeof busy338==='function'?busy338:null,
 cats334:typeof cats334==='function'?cats334:null,
 pick334:typeof pick334==='function'?pick334:null,
 ownBlow334:typeof ownBlow334==='function'?ownBlow334:null,
 aside334:typeof aside334==='function'?aside334:null,
 absent334:typeof absent334==='function'?absent334:null,
 endArc334:typeof endArc334==='function'?endArc334:null,
 estateGuardian270:typeof estateGuardian270==='function'?estateGuardian270:null,
 autonomousMonth:typeof autonomousMonth==='function'?autonomousMonth:null,
 kinMenu339:typeof kinMenu339==='function'?kinMenu339:null,
 decide277:typeof decide277==='function'?decide277:null,
 mustFree277:typeof mustFree277==='function'?mustFree277:null,
 marrySoc270:typeof marrySoc270==='function'?marrySoc270:null,
 deathQuiet277:typeof deathQuiet277==='function'?deathQuiet277:null,
 momentChild59:typeof momentChild59==='function'?momentChild59:null,
 makeVacancies16:typeof makeVacancies16==='function'?makeVacancies16:null
};
const C95=cfg27595,T95=T27595;
const fin95=(v,d=0)=>Number.isFinite(+v)?+v:d;
function st95(){if(!s)return null;s.fix27595??={};return s.fix27595;}
function lab95(){try{return typeof lab339==='function'?lab339():true;}catch(e){return true;}}
function fill95(str,o){return String(str||'').replace(/\{(\w+)\}/g,(m,k)=>o[k]!=null?o[k]:m);}
function given95(p){try{if(typeof given27536==='function')return given27536(p);}catch(e){}return String(p?.name||'').split(' ')[0];}

// ---------- A1. «Призраки» 339 у существующих продолжений ----------
// Ветка: тот, кого 339 завёл (s.kin339.auIds) ребёнком родителей прежнего героя, его потомки (и рождённые потом) и
// партнёры из того же набора. Ветку не трогаем, если с кем-то из неё у героя что-то связано.
function ghost95(){
 if(typeof s==='undefined'||!s||!Array.isArray(s.people)||!s.continuedFrom274||!s.kin339)return 0;
 const z=st95();if(z.ghost2)return 0;
 z.ghost=1;z.ghost2=1;
 const au=new Set(s.kin339.auIds||[]);if(!au.size)return 0;
 const dead=s.people.filter(p=>p&&(p.died274||p.id===s.continuedFrom274.id));
 // Корни — дети родителей прежнего героя и (продолжение за внука) дети самого прежнего героя.
 const gp=new Set();for(const D of dead){gp.add(D.id);for(const id of D.bio27?.parents||[])gp.add(id);}
 if(!gp.size)return 0;
 const byId=new Map(s.people.map(p=>[p.id,p]));
 const roots=s.people.filter(p=>au.has(p.id)&&!p.died274&&(p.bio27?.parents||[]).some(id=>gp.has(id)));
 if(!roots.length)return 0;
 const protect=new Set();
 try{
  const P=typeof currentPartner==='function'?currentPartner():null;if(P)protect.add(P.id);
  if(s.housing?.occupant)protect.add(s.housing.occupant);
  const cg=s.family17?.care136?.caregiverId;if(cg)protect.add(cg);
  for(const q of s.pending||[])for(const k of ['id','n','personId','person','pid'])if(typeof q?.[k]==='string')protect.add(q[k]);
  for(const q of (typeof estates58==='function'?estates58().cases:[])||[]){protect.add(q.person);for(const h of q.heirs||[])protect.add(h.person);}
 }catch(e){}
 let removed=0;
 for(const R of roots){
  const branch=new Set([R.id]);let grow=true;
  while(grow){grow=false;
   for(const p of s.people){
    if(branch.has(p.id))continue;
    const par=p.bio27?.parents||[];
    // Дети: все родители — из ветки (второй — партнёр из ветки или не записан).
    if(par.length&&par.some(id=>branch.has(id))&&par.every(id=>branch.has(id)||!byId.has(id))){branch.add(p.id);grow=true;continue;}
    // Партнёр: из того же набора 339 (kinCouple2742) или «Партнёр близкого», которого завели к человеку ветки потом.
    const pal=au.has(p.id)||p.role==='Партнёр близкого'&&!(p.bio27?.parents||[]).length;
    const tied=(s.family27?.unions||[]).some(u=>[u.a,u.b].includes(p.id)&&(branch.has(u.a)||branch.has(u.b)))||branch.has(p.agency55?.partner)||branch.has(p.marriage270?.spouse);
    if(pal&&tied){branch.add(p.id);grow=true;}
   }
  }
  const ppl=[...branch].map(id=>byId.get(id)).filter(Boolean);
  if(ppl.some(p=>protect.has(p.id)||p.role==='Партнер'||p.role==='Бывший партнер'||(p.memories||[]).length||p.married))continue;
  // Ребёнок «призрака» от живого человека не из ветки — ветку не трогаем (не оставлять висячих родителей).
  if(s.people.some(p=>!branch.has(p.id)&&(p.bio27?.parents||[]).some(id=>branch.has(id))))continue;
  s.people=s.people.filter(p=>!branch.has(p.id));
  for(const p of s.people){
   if(p.bio27?.children)p.bio27.children=p.bio27.children.filter(id=>!branch.has(id));
   if(p.agency55?.partner&&branch.has(p.agency55.partner))p.agency55.partner=null;
   if(p.marriage270?.spouse&&branch.has(p.marriage270.spouse))delete p.marriage270;
  }
  if(s.family27?.unions)s.family27.unions=s.family27.unions.filter(u=>!branch.has(u.a)&&!branch.has(u.b));
  s.kin339.auIds=(s.kin339.auIds||[]).filter(id=>!branch.has(id));
  if(Array.isArray(s.where278?.list))s.where278.list=s.where278.list.filter(e=>!branch.has(e?.id));
  removed+=branch.size;
 }
 if(removed)z.ghostN=removed;
 return removed;
}

// ---------- A2. Бывший — не «супруг» ----------
function exFix95(){
 if(typeof s==='undefined'||!s||!Array.isArray(s.people))return;
 for(const p of s.people)if(p&&(p.role==='Бывший партнер'||p.divorced)&&!p.married&&p.aging58?.lastSpouse58==='player')p.aging58.lastSpouse58=null;
}
if(B27595.endPair27579)endPair27579=function(P,...a){
 const out=B27595.endPair27579.call(this,P,...a);
 try{if(P&&!P.married&&P.role!=='Партнер'&&P.aging58?.lastSpouse58==='player')P.aging58.lastSpouse58=null;}catch(e){console.error(e);}
 return out;
};
if(B27595.kinGraph274)kinGraph274=function(st,...a){
 const g=B27595.kinGraph274.call(this,st,...a);
 try{
  const pl=g?.partners?.get('player');
  if(pl)for(const p of st?.people||[]){
   if(!p||p.married||!(p.role==='Бывший партнер'||p.divorced))continue;
   const x=pl.get(p.id);if(!x||x.status!=='widowed')continue;
   const v={status:'former',married:!!p.divorced};
   pl.set(p.id,v);g.partners.get(p.id)?.set('player',{...v});
  }
 }catch(e){console.error(e);}
 return g;
};
function open95(){try{exFix95();}catch(e){console.error(e);}try{ghost95();}catch(e){console.error(e);}}
try{
 if(typeof open27569!=='undefined'&&Array.isArray(open27569)){
  const i=open27569.findIndex(x=>x[0]==='bootstrap61.js');
  open27569.splice(i<0?open27569.length:i,0,['fixes27595.js',()=>open95()]);
 }
}catch(e){console.error(e);}
try{if(typeof s!=='undefined'&&s&&Array.isArray(s.people)&&s.people.length)open95();}catch(e){console.error(e);}

// ---------- B2. Служба 333: быт казённый ----------
// Полная служба на тике t, вы одни (без партнёра, с которым живёте, и детей дома).
function svcHome95(t){
 try{
  if(!s||s.dead||fin95(s.age)<18||typeof full333svc!=='function'||!full333svc(t))return false;
  const P=typeof currentPartner==='function'?currentPartner():null;
  if(P&&P.cohabit&&P.country===s.country)return false;
  if((s.people||[]).some(p=>p.alive&&p.role==='Ребенок'&&p.age<18))return false;
  if(typeof childBudget150==='function'&&fin95(childBudget150().count)>0)return false;
  return true;
 }catch(e){return false;}
}
// Расходы месяца, при которых еда и счета settleHousehold40 — ноль (жильё остаётся).
function expZero95(){
 const C=c().cost,old=C*(1-.55)/12,ch=typeof childBudget150==='function'?childBudget150():{count:0,adjustment:0};
 const base=C*(.18+fin95(ch.count)*.12)/12,city=typeof cityFood126==='function'?cityFood126(fin95(ch.count)):base;
 return old-(city-base)-fin95(ch.adjustment);
}
if(B27595.settleLiving32)settleLiving32=function(income,expense,...rest){
 if(!svcHome95(s?.clock?.ticks))return B27595.settleLiving32.call(this,income,expense,...rest);
 // Ниже 275.83 (пол доли родителей) — на службе родители за быт не платят, вы — только за жильё.
 const base=typeof B27583h!=='undefined'&&B27583h?.settleLiving32?B27583h.settleLiving32:B27595.settleLiving32;
 const deal=typeof parentLiving17==='function'?parentLiving17():null,pa=parentAvailable17;
 // Ноль — только на платёж за быт (первый вопрос о деньгах этого родителя в settleHousehold40); дальше в том же
 // расчёте уход за питомцем (settleFamilyPetCare183), учёба (payTuition17) видят настоящие деньги (как 275.83).
 let used95=false;
 if(deal)parentAvailable17=function(p,...q){if(!used95&&p&&p.id===deal.parentId){used95=true;return 0;}return pa.call(this,p,...q);};
 try{return base.call(this,income,expZero95(),...rest);}finally{parentAvailable17=pa;}
};
let noSvc95=false;
if(B27595.household27514)household27514=function(...a){
 const r=B27595.household27514.apply(this,a);
 try{if(r&&!noSvc95&&svcHome95(s.clock.ticks))return {...r,food:0,bills:0,support:0,svc95:1};}catch(e){console.error(e);}
 return r;
};
// monthlyBudget считает обычный месяц (поправки 275.63 и 275.83 — по обычной мерке), потом без еды и счетов героя.
if(B27595.monthlyBudget)monthlyBudget=function(...a){
 let b;noSvc95=true;
 try{b=B27595.monthlyBudget.apply(this,a);}finally{noSvc95=false;}
 try{
  if(b&&s&&!s.dead&&typeof at27514==='function'&&B27595.household27514&&at27514(1,()=>svcHome95(s.clock.ticks))){
   const h=at27514(1,()=>B27595.household27514());
   const v=fin95(h?.food)+fin95(h?.bills);
   if(v>0){
    b.cost=fin95(b.cost)-v;b.free=fin95(b.free)+v;b.svc95=v;
    // Образ жизни 282 — с казённым бытом, как месяц и прогноз (обязательных меньше — тратится больше).
    if(b.lifestyle282!=null&&typeof next282==='function'&&typeof busy282!=='undefined'){
     busy282++;let r;try{r=next282();}finally{busy282--;}
     const A=fin95(r?.paid),d=A-fin95(b.lifestyle282);
     if(d){b.cost+=d;b.free-=d;b.lifestyle282=A;}
    }
   }
  }
 }catch(e){console.error(e);}
 return b;
};

// ---------- B3. 338: усталость второго родителя в прогнозе; B2: «служба» в пометках ----------
// Тот же счётчик, что spouseMonth338: на тике расчёта T+k прошло k−1 месяцев.
function tiredSim95(k){
 const z=s?.elder338,K=typeof elder338Cfg!=='undefined'?elder338Cfg.spouse:null,T=fin95(s?.clock?.ticks),out=[];
 if(!z?.sp||!K||k<2)return out;
 for(const [pid,w] of Object.entries(z.sp)){
  if(!w||w.tired)continue;
  const p=(s.people||[]).find(q=>q.id===pid);if(!p?.aging58)continue;
  const sp=fin95(p.aging58.sp338);let m=fin95(w.m),at=null;
  for(let j=1;j<k;j++){m=sp>=K.heavyH?m+1:Math.max(0,m-1);if(m>=K.tireM){at=T+j;break;}}
  if(at!=null)out.push([w,at,p]);
 }
 return out;
}
// Чисто: s.elder338 не пишется — на время вызова st338r отдаёт копию, где второй родитель уже устал.
// Вложенный at27514 считает от сдвинутых часов — он берёт картину внешнего.
let tired95=0;
if(B27595.at27514)at27514=function(k,fn,...rest){
 if(tired95||typeof st338r!=='function')return B27595.at27514.call(this,k,fn,...rest);
 let sim=[];
 try{sim=tiredSim95(k);}catch(e){sim=[];}
 if(!sim.length)return B27595.at27514.call(this,k,fn,...rest);
 const z=s.elder338,sp={...z.sp};
 for(const [w,at,p] of sim)sp[p.id]={...w,tired:at};
 const view={...z,sp},orig=st338r;
 st338r=function(){return s?.elder338===z?view:orig();};
 tired95++;
 try{return B27595.at27514.call(this,k,fn,...rest);}
 finally{tired95--;st338r=orig;}
};
if(B27595.forecast27514)forecast27514=function(n=6,...rest){
 const out=B27595.forecast27514.call(this,n,...rest);
 try{
  if(Array.isArray(out)&&s){
   const T=s.clock.ticks;
   for(const row of out){
    if(!Array.isArray(row?.notes))continue;
    if(typeof full333svc==='function'&&full333svc(T+row.k)){const i=row.notes.indexOf('отпуск за свой счёт');if(i>=0)row.notes.splice(i,1);if(!row.notes.includes(T95.svcNote)&&!row.notes.includes('служба'))row.notes.push(T95.svcNote);}
   }
   // Складчина 338: родственнику может не хватить на его долю — пометка в месяц, когда кончатся его деньги.
   for(const p of s.people||[]){
    const c=p?.aging58?.care;if(!c||!Array.isArray(c.split338)||!c.split338.length||c.mode!=='servicePlayer'||c.status!=='active')continue;
    for(const x of c.split338){
     const q=(s.people||[]).find(r=>r.id===x.id&&r.alive);if(!q)continue;
     const amt=fin95(c.full338)*fin95(x.share)*(typeof fxRate86==='function'?fxRate86(p.country,q.country):1);if(!(amt>0))continue;
     const left=Math.floor(fin95(q.privateCash)/amt)-fin95(x.miss);
     if(left>=C95.split.rows)continue;
     const row=out.find(r=>r?.k===Math.max(1,left+2))||out.at(-1);
     if(row&&Array.isArray(row.notes))row.notes.push(fill95(T95.splitNote,{N:given95(q)}));
    }
   }
   for(const [,at,p] of tiredSim95(n+1)){
    const row=out.find(r=>r?.k===at-T+1);const q=typeof spouseOf338==='function'?spouseOf338(p):null;
    if(row&&q&&Array.isArray(row.notes))row.notes.push(fill95(T95.tiredNote,{N:given95(q)}));
   }
  }
 }catch(e){console.error(e);}
 return out;
};

// ---------- C7. Одна потеря работы — одна цепочка окон ----------
const re95=/(334)$/;
function q334_95(){return (s.pending||[]).some(q=>re95.test(String(q?.type||'')))||(s.director277?.g?.held||[]).some(h=>re95.test(String(h?.q?.type||'')));}
if(B27595.busy338)busy338=function(...a){return B27595.busy338.apply(this,a)||(typeof s!=='undefined'&&!!s&&q334_95());};
function lostWin95(){
 if(!s||s.dead)return;
 const A=s.fate334?.arc,T=fin95(s.clock?.ticks);
 const drop=(type)=>{s.pending=(s.pending||[]).filter(q=>q?.type!==type);const g=s.director277?.g;if(g?.held)g.held=g.held.filter(h=>h?.q?.type!==type);};
 const has=type=>(s.pending||[]).some(q=>q?.type===type)||(s.director277?.g?.held||[]).some(h=>h?.q?.type===type);
 if(A&&A.g==='work'&&T-fin95(A.t0,-999)<=C95.lost.fresh&&has('lost337'))drop('lost337');
 // Пока арка 334 о работе идёт (или окно 334 ждёт) — «Пауза в резюме» и «Уже знают» о потере работы ждут её целиком;
 // окна сами вернутся позже (cvQ снят, новость 339 не закрыта).
 const arcWork=!!(A&&A.g==='work');
 const dropCv=()=>{drop('cv337');if(s.career337)s.career337.cvQ=null;};
 const dropNewsJob=()=>{s.pending=(s.pending||[]).filter(q=>!(q?.type==='news339'&&q.k==='job'));const g=s.director277?.g;if(g?.held)g.held=g.held.filter(h=>!(h?.q?.type==='news339'&&h.q.k==='job'));};
 const hasNewsJob=()=>(s.pending||[]).some(q=>q?.type==='news339'&&q.k==='job')||(s.director277?.g?.held||[]).some(h=>h?.q?.type==='news339'&&h.q.k==='job');
 if(has('cv337')&&(arcWork||q334_95()))dropCv();
 if(hasNewsJob()&&(arcWork||q334_95()))dropNewsJob();
 // Одна сцена о потере работы за месяц: «Без работы» (lost337) → «Уже знают» → «Пауза в резюме».
 if(has('lost337')){if(hasNewsJob())dropNewsJob();if(has('cv337'))dropCv();}
 if(hasNewsJob()&&has('cv337'))dropCv();
}
// B1 (журнал 278): отъезды хозяина вашего жилья (родитель, опекун) — снимаются: он живёт с вами.
function hostTrips95(){
 const occ=s?.housing?.occupant;
 if(!occ||!Array.isArray(s.where278?.list)||!['parents','host'].includes(s.housing.mode))return;
 const now=fin95(s.clock?.ticks);
 s.where278.list=s.where278.list.filter(e=>!(e&&e.id===occ&&fin95(e.b,Infinity)>=now));
}
if(B27595.autonomousMonth)autonomousMonth=function(...a){
 const out=B27595.autonomousMonth.apply(this,a);
 try{lostWin95();}catch(e){console.error(e);}
 try{hostTrips95();}catch(e){console.error(e);}
 return out;
};

// ---------- C3–C4, D1–D2, D6. Удары судьбы 334 ----------
function sameCity95(a,b){try{return typeof sameCity338==='function'?sameCity338(a,b):a?.country===b?.country&&(a?.city18||'')===(b?.city18||'');}catch(e){return false;}}
function carer95(A){
 if(!A||A.g!=='family')return null;
 const W=(s.people||[]).find(p=>p.id===A.who);if(!W)return null;
 let q=null;try{q=typeof spouseOf338==='function'?spouseOf338(W):null;}catch(e){q=null;}
 return q&&q.alive!==false&&q.id!=='player'&&sameCity95(W,q)&&!(typeof jailed303==='function'&&jailed303(q))?q:null;
}
// Встречались за время арки (личная встреча или связь записаны) — не «так и не появился».
function met95(p,t0){
 const v=[p?.social17?.last,p?.contactTick05,p?.personalLast27527,p?.return27527].filter(Number.isFinite);
 if(v.some(x=>x>=t0))return true;
 // lastVisit — год: встреча в год позже начала арки.
 const T=fin95(s?.clock?.ticks),y0=fin95(s?.year)+Math.floor((fin95(s?.clock?.month)-(T-t0))/12);
 return Number.isFinite(p?.lastVisit)&&p.lastVisit>y0;
}
if(B27595.aside334)aside334=function(p,A,...a){
 if(B27595.aside334.call(this,p,A,...a))return true;
 try{const q=carer95(A);if(q&&p&&p.id===q.id)return true;}catch(e){}
 return false;
};
if(B27595.absent334)absent334=function(A,t,...a){
 const list=B27595.absent334.call(this,A,t,...a);
 try{if(Array.isArray(list))return list.filter(p=>!met95(p,fin95(A?.t0,t)));}catch(e){console.error(e);}
 return list;
};
if(B27595.endArc334)endArc334=function(z,A,t,...a){
 try{const q=carer95(A);if(q&&A.came&&A.came[q.id]==null&&!A.help?.[q.id])A.came[q.id]=t;}catch(e){console.error(e);}
 return B27595.endArc334.call(this,z,A,t,...a);
};
// Тот же вид своего удара — не чаще раза в fate.repeat мес. (банкротство — вид «работа»).
if(B27595.cats334)cats334=function(...a){
 const list=B27595.cats334.apply(this,a);
 try{
  const z=s.fate334,T=fin95(s.clock?.ticks);if(!z||!Array.isArray(list))return list;
  const kind=k=>k==='bankrupt'?'work':k;
  const recent=new Set((z.own||[]).filter(x=>x&&T-fin95(x.t,-1e9)<C95.fate.repeat).map(x=>kind(x.k)));
  return list.filter(([k])=>!recent.has(kind(k)));
 }catch(e){console.error(e);return list;}
};
let blow95=false;
if(B27595.pick334)pick334=function(list,k){
 const v=B27595.pick334.call(this,list,k);
 try{
  if(!blow95||!Array.isArray(list)||list.length<2||!s?.fate334)return v;
  const mem=(s.fate334.tx95??={}),pre=String(k).split('|')[0],head=x=>String(x).slice(0,40);
  let i=list.indexOf(v);if(i<0)return v;
  if(mem[pre]===head(v))i=(i+1)%list.length;
  mem[pre]=head(list[i]);return list[i];
 }catch(e){return v;}
};
// Банкрот — больше не работодатель: его вакансии не появляются (страна и город, где был).
if(B27595.ownBlow334)ownBlow334=function(z,t,cat,...a){
 const j=s?.job,info=j?{n:j.employer||j.company18?.name||'',cc:j.workplace?.country||s.country,city:j.workplace?.city||''}:null;
 blow95=true;
 let out;
 try{out=B27595.ownBlow334.call(this,z,t,cat,...a);}finally{blow95=false;}
 try{
  if(out&&cat==='work'&&!s.job&&info&&info.n){const st=st95();(st.bk??=[]).push({n:info.n,cc:info.cc,city:info.city,t});st.bk=st.bk.slice(-20);}
 }catch(e){console.error(e);}
 return out;
};
// P2-4: копия вакансии фонового поиска (twinVacancy299) — не у банкрота.
if(typeof twinVacancy299==='function'){
 const tw95=twinVacancy299;
 twinVacancy299=function(v,n,used=new Set(),...r){
  try{
   const L=s?.fix27595?.bk;
   if(Array.isArray(L)&&L.length&&v){used=new Set(used);for(const b of L)if(b&&b.n&&(v.country||s.country)===b.cc&&(!b.city||!v.city||v.city===b.city))used.add(b.n);}
  }catch(e){console.error(e);}
  return tw95.call(this,v,n,used,...r);
 };
}
function bankrupt95(v){
 const L=s?.fix27595?.bk;if(!Array.isArray(L)||!L.length||!v)return false;
 return L.some(b=>b&&b.n&&v.employer===b.n&&(v.country||s.country)===b.cc&&(!b.city||!v.city||v.city===b.city));
}
if(B27595.makeVacancies16)makeVacancies16=function(...a){
 const out=B27595.makeVacancies16.apply(this,a);
 try{const x=path16();if(Array.isArray(x?.vacancies)&&s?.fix27595?.bk?.length)x.vacancies=x.vacancies.filter(v=>!bankrupt95(v));}catch(e){console.error(e);}
 return out;
};

// ---------- C8. Наследство ребёнка хранит опекун ----------
if(B27595.estateGuardian270)estateGuardian270=function(q,...a){
 try{
  const id=s?.family17?.care136?.caregiverId;
  const P=id?(s.people||[]).find(p=>p.id===id&&p.alive&&fin95(p.age)>=18&&p.id!==q?.person):null;
  if(P)return P;
 }catch(e){}
 return B27595.estateGuardian270.call(this,q,...a);
};

// ---------- C (мелкое). «Родня и свойственники» — не «Момент выбора» ----------
if(B27595.kinMenu339){
 kinMenu339=function(...a){
  const out=B27595.kinMenu339.apply(this,a);
  try{const e=document.querySelector('#modal .eyebrow');if(e&&e.textContent==='Момент выбора')e.textContent=T95.kinEyebrow;}catch(e){}
  return out;
 };
 try{window.kinMenu339=kinMenu339;}catch(e){}
}

// ---------- D5. Дальняя родня и партнёры знакомых ----------
// Кто «далеко»: двоюродные и дальше (farRel339), их дети и партнёры; партнёры знакомых (не родни). Память на месяц.
let far95m=null;
function partnerOf95(p){
 if(!p)return null;
 const id=p.agency55?.partner||p.marriage270?.spouse||((s.family27?.unions||[]).find(u=>u.status==='together'&&[u.a,u.b].includes(p.id))||null);
 const pid=typeof id==='object'&&id?(id.a===p.id?id.b:id.a):id;
 return pid?(s.people||[]).find(q=>q.id===pid)||null:null;
}
function farSet95(){
 const key=(s?.saveId||'')+'|'+fin95(s?.clock?.ticks)+'|'+(s?.people?.length||0);
 if(far95m&&far95m.s===s&&far95m.key===key)return far95m.set;
 const set=new Set();
 try{
  const g=kinGraph274(s),rel=new Map();
  for(const p of s.people||[]){let r=null;try{r=kinRelation274(g,'player',p.id);}catch(e){r=null;}rel.set(p.id,r);if(r&&typeof farRel339==='function'&&farRel339(r,g,p.id))set.add(p.id);}
  for(const p of s.people||[]){
   if(set.has(p.id)||rel.get(p.id))continue;
   const q=partnerOf95(p);if(!q||q.id==='player')continue;
   if(set.has(q.id))set.add(p.id);
   else if(p.role==='Партнёр близкого'&&!rel.get(q.id)&&!(typeof kin27==='function'&&kin27(q)))set.add(p.id);
  }
 }catch(e){console.error(e);}
 far95m={s,key,set};
 return set;
}
function far95(p){return !!p&&p.id!=='player'&&farSet95().has(p.id);}
let subj95=null,farOn95=false;
function deadByName95(name){
 const L=(s.people||[]).filter(p=>p&&p.alive===false&&p.name===name);
 if(!L.length)return null;
 const f=L.filter(far95);
 return f.length===L.length?f[0]:null; // тёзки разной близости — не трогаем
}
function heir95(){
 try{
  const q=(estates58().cases||[]).at(-1);if(!q)return true;
  if(q.person==='player')return true;
  const h=typeof calm282==='function'?calm282(()=>heirs58(q.person)):heirs58(q.person);
  return (h||[]).some(r=>r&&r.person==='player');
 }catch(e){return true;}
}
if(B27595.marrySoc270)marrySoc270=function(host,...a){
 const keep=subj95;subj95=host?.id||null;
 try{return B27595.marrySoc270.call(this,host,...a);}finally{subj95=keep;}
};
if(B27595.deathQuiet277)deathQuiet277=function(p,...a){
 if(B27595.deathQuiet277.call(this,p,...a))return true;
 try{if(lab95()&&p&&far95(p)&&fin95(p.bond)<C95.far.bond)return true;}catch(e){}
 return false;
};
if(B27595.momentChild59)momentChild59=function(p,...a){return B27595.momentChild59.call(this,p,...a)&&!(lab95()&&far95(p));};
if(B27595.decide277)decide277=function(cls,title,direct,tag,text,own,...rest){
 try{
  if(lab95()&&s&&!direct){
   const t=String(title||'');
   if(t==='Имущество после утраты'&&!heir95())return false;
   if(t==='Долг за лечение'){
    const z=st95(),k=String(text||'').split(':')[0],T=fin95(s.clock?.ticks),mem=(z.med??={});
    if(Number.isFinite(mem[k])&&T-mem[k]<C95.med.gap)return false;
    const ok=B27595.decide277.call(this,cls,title,direct,tag,text,own,...rest);
    if(ok)mem[k]=T;
    return ok;
   }
   if(['must','important'].includes(cls)){
    let p=null;
    if(subj95&&/^Свадьба · /.test(t))p=(s.people||[]).find(x=>x.id===subj95);
    else if(String(tag)==='Утрата'){const m=/^Умерл?а? (.+)$/.exec(t);if(m)p=deadByName95(m[1]);}
    else if(t==='Имущество после утраты'){const q=(estates58().cases||[]).at(-1);p=q&&q.person!=='player'?(s.people||[]).find(x=>x.id===q.person):null;}
    if(p&&far95(p)){
     farOn95=true;
     try{return B27595.decide277.call(this,'ordinary',title,direct,tag,text,own,...rest);}finally{farOn95=false;}
    }
   }
  }
 }catch(e){console.error(e);}
 return B27595.decide277.call(this,cls,title,direct,tag,text,own,...rest);
};
if(B27595.mustFree277)mustFree277=function(...a){if(farOn95)return false;return B27595.mustFree277.apply(this,a);};
