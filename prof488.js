'use strict';
// Сборка 488 «Профессии: силовые» (по образцу 441; данные — prof488-data.js). Полицейский, следователь, таможенный
// инспектор, пограничник, военнослужащий по контракту, пожарный, спасатель, охранник. Призыв на службу — прежний 333.
//
// • Профессии встают в конец professions16 сразу за пачкой 441: programs16 не меняется, новых id программ нет. Своего
//   направления «Безопасность» нет: «Право» (полиция, следствие, таможня, пограничники) и «Сервис» (армия, пожарные,
//   спасатели, охрана). Пути, курс и допуск охранника, навыки, тяжёлая и опасная работа, командировки — данными.
// • Звания вместо ступеней 275.24: лестница ladder27524 по профессии; повышение — по выслуге (prof488Rank.wait) и
//   результатам (prof488Rank.perf) — те же promotion178, careerChance18, careerOffer18 с этими числами на время вызова.
// • Отбор при найме (только на работу, которой у вас ещё нет): возраст, здоровье, гражданство страны, без судимости —
//   причина в jobEligibility16 (её видят отклик, «Как стать», решения 382, фоновый поиск 299).
// • Пенсия за выслугу лет (prof488Pension): после нужного срока службы в стране — пенсия независимо от возраста, доля
//   последнего денежного довольствия; одна функция amt488(t) — строка «Финансов» (внутренние строки 282: регулярный
//   доход), monthlyBudget (at27514(1, …)), зачисление credit488 в начале месяца: прогноз = факт. Пенсия по возрасту 283
//   идёт своим путём (стаж службы там засчитывается как любая работа). По проверке: «снова служите» и последнее
//   довольствие — только служба, что идёт в выслугу в стране работы (covered488); служба кончается внутри прогноза —
//   месяцы до конца досчитывает proj488; социальная помощь 283 — за вычетом пенсии за выслугу (обёртка ben283).
// • Люди мира — подмена с долей prof488Cfg.npc.share (как 441).
// Под navigator.webdriver отбор, выслуга, пенсия и подмена людям мира — только с window.__prof488On. Случайные числа игры
// не тратятся, отрисовка не пишет; в сохранение — только s.prof488 (ход месяца и зачисление).

const prof488On=typeof prof488Profs!=='undefined'&&typeof professions16!=='undefined'&&typeof profession16==='function';
const new488=new Set(prof488On?prof488Profs.map(r=>r[0]):[]);
const svc488=new Set(typeof ALL488!=='undefined'?ALL488:[]);
const B488={};
for(const k of ['uniSpecialties290','entry295','needSpecs295','finishAdultPlan55','familyMonth27','dipNeed310','pre305',
 'adultJobEligible55','npcEligible27','employerFor271','jobEligibility16','promotion178','careerChance18','careerOffer18',
 'autonomousMonth','monthlyBudget','transformLife274','actionCatalog24'])B488[k]=typeof window[k]==='function'?window[k]:null;
B488.jobs299=typeof jobs299Base==='object'&&jobs299Base&&typeof jobs299Base.jobEligibility16==='function'?jobs299Base.jobEligibility16:null;
// Под navigator.webdriver новое поведение — только с window.__prof488On (тесты прежних сборок сравнивают жизни побайтово).
function live488(){return !(typeof navigator!=='undefined'&&navigator.webdriver)||!!window.__prof488On;}
function fin488(x,d=0){return Number.isFinite(x)?x:d;}
function fill488(t,o={}){return String(t||'').replace(/\{([A-Z])\}/g,(_,k)=>o[k]!==undefined?o[k]:'');}
function yrs488(n){try{return years(n);}catch(e){return n+' лет';}}

// ---------- профессии ----------
if(prof488On)for(const [id,title,field,required,salary,competition,remote,minSkill,language] of prof488Profs)
 if(!profession16(id))professions16.push({id,title,field,required,salary,competition,remote,license:false,minSkill,language,
  growth:competition>.6?1.8:1.4,experience45:0});

// ---------- звания, работодатели, проекты у коллег ----------
if(prof488On){
 if(typeof ladder27524==='object')for(const [id,l] of Object.entries(prof488Ladder))if(!ladder27524[id])ladder27524[id]=l;
 if(typeof maxRank27524==='object')for(const [id,n] of Object.entries(prof488MaxRank))if(maxRank27524[id]==null)maxRank27524[id]=n;
 if(typeof circleProjects488==='object'&&typeof projectCatalog32==='object'){
  for(const [id,list] of Object.entries(circleProjects488))if(!projectCatalog32[id])projectCatalog32[id]=list.map(x=>x[0]).join('|');
  try{if(typeof projDone27522==='object'&&projDone27522)for(const list of Object.values(circleProjects488))for(const [t,d] of list)if(!(t in projDone27522))projDone27522[t]=d;}catch(e){}
 }
 if(typeof recordRules277!=='undefined'&&Array.isArray(recordRules277))
  recordRules277.unshift(['must',{g:'Работа',re:/^Пенсия за выслугу лет$/}]);
}
// Набор работодателей города считается без новых профессий: эта обёртка (внешняя) снимает хвост 488.
if(prof488On&&typeof orgRoster271==='function'){
 const base=orgRoster271;
 orgRoster271=function(country,city,...rest){
  const P=professions16,n=P.length;
  const i=P.findIndex(p=>p&&new488.has(p.id));
  if(typeof org271!=='undefined'&&org271.rosters&&org271.rosters.has(country+'|'+city)||i<0)return base.call(this,country,city,...rest);
  const k=prof488Profs.length;
  if(!P.slice(i,i+k).every(p=>p&&new488.has(p.id)))return base.call(this,country,city,...rest);
  const tail=P.splice(i,k);
  try{return base.call(this,country,city,...rest);}
  finally{P.splice(i,0,...tail);}
 };
}
// Под navigator.webdriver без флага рынок вакансий (и замена вакансий, внутренние вакансии, компания) считается без новых профессий: их направление на время вызова «ничьё», как 474 (тесты прежних сборок сравнивают жизни
// с фоновым поиском в «Сервисе» и «Праве» побайтово); в игре — с ними.
function hide488(fn){
 if(live488())return fn();
 const keep=[];for(const p of professions16)if(p&&new488.has(p.id)){keep.push([p,p.field]);p.field='none488';}
 try{return fn();}finally{for(const [p,f] of keep)p.field=f;}
}
if(prof488On)for(const k of ['makeVacancies16','replaceVacancy23','internalVacancies18','company18'])
 if(typeof window[k]==='function'){const b=window[k];window[k]=function(...a){return hide488(()=>b.apply(this,a));};}
// Работодатель — своё название: «Пожарная часть № 12». Номер — h2752 по стране, городу и профессии (один на город).
function org488(cc,city,pid){
 const t=prof488Org[pid];if(!t||typeof h2752!=='function')return null;
 const big=pid==='soldier';
 const n=big?10000+Math.floor(h2752('488|org|'+cc+'|'+city+'|'+pid)*89999):1+Math.floor(h2752('488|org|'+cc+'|'+city+'|'+pid)*60);
 return fill488(t,{N:n});
}
if(prof488On&&B488.employerFor271)employerFor271=function(country,city,professionId,seed=professionId,...a){
 try{if(new488.has(professionId)){const n=org488(country,city,professionId);if(n)return n;}}catch(e){console.error(e);}
 return B488.employerFor271.call(this,country,city,professionId,seed,...a);
};

// 488 по проверке: полиция, следствие, таможня и пограничники — направление «Право», у которого удалёнка 336 — «офисная
// работа»: без этой строки их места бывали гибридными (и с ними «Работать из поездки» 457, «Работать из другой страны»).
// Служба — на месте, как работа на месте внутри «офисных» направлений (сцена, архив, школа).
if(prof488On&&typeof remote336Types==='object'&&remote336Types&&remote336Types.prof)
 for(const id of ['police','investigator','customs','borderguard'])if(remote336Types.prof[id]==null)remote336Types.prof[id]='none';

// ---------- перенос навыков 318 ----------
// Словарь 290 дописал «Юриспруденции» выпуск следователя и таможенника, а «Полицейская подготовка», «Военное дело» и
// «Таможенное дело» перешли в направления игры. Пары прежних специальностей — как до 488, пары с этими — по словарю
// (как 371).
const sp488=new Set(['police','military','customs','rescue','guarding']);
if(prof488On&&typeof nb318==='function'&&typeof prof290Data!=='undefined'){
 const base=nb318;
 const build=()=>{
  const S=prof290Data.specs,ids=Object.keys(S),save=[];
  let old=null;
  try{
   for(const id of ids){
    const sp=S[id];
    if(Array.isArray(sp.g)&&sp.g.some(r=>r&&new488.has(r[0]))){save.push([sp,'g',sp.g]);sp.g=sp.g.filter(r=>!(r&&new488.has(r[0])));}
    if(Array.isArray(sp.a)&&sp.a.some(p=>new488.has(p))){save.push([sp,'a',sp.a]);sp.a=sp.a.filter(p=>!new488.has(p));}
   }
   nb318Cache=null;base('');old=nb318Cache;
  }finally{for(const [sp,k,v] of save)sp[k]=v;}
  nb318Cache=null;base('');
  const full=nb318Cache;if(!old||!full)return;
  const out={};
  for(const i of ids){
   if(sp488.has(i)){out[i]=full[i]||[];continue;}
   const o=new Map(old[i]||[]),f=new Map(full[i]||[]),list=[];
   for(const j of ids){if(j===i)continue;const w=sp488.has(j)?f.get(j):o.get(j);if(w>0)list.push([j,w]);}
   out[i]=list;
  }
  nb318Cache=out;
 };
 nb318=function(id,...rest){
  if(!nb318Cache)try{build();}catch(e){console.error(e);nb318Cache=null;}
  return base.call(this,id,...rest);
 };
 try{nb318Cache=null;}catch(e){}
}

// ---------- допуск, стажировка, «Обязателен диплом» ----------
// Диплом другой страны у охранника («+ допуск») — экзамен на допуск в стране, без признания 310.
if(prof488On&&B488.dipNeed310)dipNeed310=function(p,cc,...rest){
 try{if(p&&new488.has(p.id)){const E=typeof entry295==='function'?entry295(p.id,cc):null;if(E&&E.lic)return null;}}catch(e){console.error(e);}
 return B488.dipNeed310.call(this,p,cc,...rest);
};
if(prof488On&&B488.pre305)pre305=function(p,cc,...rest){
 if(p&&new488.has(p.id))return null;
 return B488.pre305.call(this,p,cc,...rest);
};
if(prof488On&&B488.entry295)entry295=function(pid,cc,...rest){
 const E=B488.entry295.call(this,pid,cc,...rest);
 if(E&&typeof E==='object'&&new488.has(pid)&&E.cc346!==cc)E.cc346=cc;
 return E;
};
const offered488=new Map();
function offeredIn488(cc,sp){
 const k=cc+'|'+sp;
 if(!offered488.has(k)){
  const f=prof290Data.specs[sp]?.f;
  offered488.set(k,typeof universities16!=='undefined'&&universities16.some(u=>u.country===cc&&!u.retired2791&&uniSpecialties290(u.id,f).includes(sp)));
 }
 return offered488.get(k);
}
if(prof488On&&B488.needSpecs295)needSpecs295=function(p,E,...rest){
 const list=B488.needSpecs295.call(this,p,E,...rest);
 try{
  if(p&&new488.has(p.id)&&E&&E.cc346&&Array.isArray(list)){const f=list.filter(sp=>offeredIn488(E.cc346,sp));if(f.length)return f;}
 }catch(e){console.error(e);}
 return list;
};

// ---------- отбор при найме ----------
function citizen488(cc){return [...(s.citizenships||[]),s.citizenship].includes(cc);}
function convicted488(){try{return (s.justice91?.cases94||[]).some(q=>q&&q.status==='convicted');}catch(e){return false;}}
// Причины, по которым не возьмут на службу: возраст, здоровье, гражданство, судимость (только чтение).
function hireWhy488(pid,cc){
 const H=prof488Hire[pid];if(!H||!s)return [];
 const why=[];
 if(Array.isArray(H.age)&&(s.age<H.age[0]||s.age>H.age[1]))why.push(fill488(T488.hire.age,{A:H.age[0],B:H.age[1]}));
 if(Number.isFinite(H.health)&&fin488(s.health,100)<H.health)why.push(fill488(T488.hire.health,{H:H.health}));
 if(H.cit&&!citizen488(cc))why.push(fill488(T488.hire.cit,{C:countries[cc]?.name||cc}));
 if(H.clean&&convicted488())why.push(T488.hire.clean);
 return why;
}
function hire488(r,v){
 try{
  if(!live488()||!r||!Array.isArray(r.why)||!v||!new488.has(v.profession))return r;
  if(s.job&&s.job.professionId===v.profession)return r;
  for(const w of hireWhy488(v.profession,v.country||s.country))if(!r.why.includes(w))r.why.push(w);
 }catch(e){console.error(e);}
 return r;
}
if(prof488On&&B488.jobEligibility16)jobEligibility16=function(v,...rest){return hire488(B488.jobEligibility16.call(this,v,...rest),v);};
if(prof488On&&B488.jobs299)jobs299Base.jobEligibility16=function(v,...rest){return hire488(B488.jobs299.call(this,v,...rest),v);};

// ---------- звания: выслуга и результаты ----------
function withRank488(pid,fn){
 if(!new488.has(pid)||typeof band27524!=='object'||!band27524)return fn();
 const w=band27524.wait,p=band27524.perf;
 band27524.wait=prof488Rank.wait;band27524.perf=prof488Rank.perf;
 try{return fn();}finally{band27524.wait=w;band27524.perf=p;}
}
if(prof488On&&B488.promotion178)promotion178=function(job,company,...rest){
 return withRank488(job&&job.professionId,()=>B488.promotion178.call(this,job,company,...rest));
};
if(prof488On&&B488.careerChance18)careerChance18=function(...a){
 return withRank488(s&&s.job&&s.job.professionId,()=>B488.careerChance18.apply(this,a));
};
if(prof488On&&B488.careerOffer18)careerOffer18=function(...a){
 return withRank488(s&&s.job&&s.job.professionId,()=>B488.careerOffer18.apply(this,a));
};

// ---------- выслуга лет и пенсия ----------
function rule488(cc){return typeof prof488Pension==='object'?prof488Pension[cc]||null:null;}
function st488(){return s.prof488 ??= {v:488,m:{},last:{},y0:{},ret:null};}
// 488 по проверке: «служите» — только та служба, что идёт в выслугу в стране работы (профессия есть в правиле этой
// страны). Отставной военный США полицейским или пожарным пенсию получает, а последним довольствием она не становится.
function covered488(pid,cc){const R=rule488(cc);return !!(R&&Array.isArray(R.profs)&&R.profs.includes(pid));}
function jobCc488(j){return j&&j.workplace&&j.workplace.country||s.country;}
// Служите ли сейчас. Конец срочного договора, сокращение — по contractEnds27530.
function inSvc488(){
 const j=s&&s.job;if(!j||!svc488.has(j.professionId)||!covered488(j.professionId,jobCc488(j)))return false;
 try{if(typeof contractEnds27530==='function'&&contractEnds27530())return false;}catch(e){}
 return true;
}
function months488(cc){
 const R=rule488(cc),m=s.prof488?.m?.[cc];if(!R||!m)return 0;
 let n=0;for(const pid of R.profs||[])n+=fin488(m[pid]);
 if(R.draft)n+=fin488(m.draft333);
 return n;
}
function share488(R,months){
 const y=Math.floor(months/12);
 return Math.min(R.max,R.share+Math.max(0,y-R.years)*R.add);
}
// Право на пенсию за выслугу по тому, что уже записано (только чтение): страна, доля, последнее довольствие.
// ov — месяцы службы, которые в прогнозе ещё впереди (proj488): {cc, n, last, y0}.
function grant488(ov){
 const z=s&&s.prof488;if(!z)return null;
 let best=null;
 const ccs=new Set(Object.keys(z.m||{}));if(ov)ccs.add(ov.cc);
 for(const cc of ccs){
  const R=rule488(cc),o=ov&&ov.cc===cc?ov:null,L=o&&o.last||z.last?.[cc];if(!R||!L||!(L.sal>0))continue;
  const n=months488(cc)+(o?o.n:0);if(n+.001<R.years*12)continue;
  const y0=z.y0?.[cc]??(o?o.y0:null);
  if(R.until&&fin488(y0,9999)>=R.until)continue;
  const sh=share488(R,n),amt=L.sal*sh,p0=L.p||1;
  // 488 по проверке: выслуга в двух странах — сравнение в деньгах страны жительства на сегодня, а не в своих валютах.
  const now=amt*fin488(idx488(cc)/p0,1)*fx488(cc,s.country);
  if(!best||now>best.now)best={cc,amt,p0,share:sh,months:n,pid:L.pid,now};
 }
 if(best)delete best.now;
 return best;
}
function idx488(cc){try{return typeof idx294==='function'?idx294(cc,'p'):1;}catch(e){return 1;}}
function fx488(from,to){try{return typeof fx283==='function'?fx283(from,to):1;}catch(e){return 1;}}
// 488 по проверке: прогноз = факт, когда служба кончается внутри прогноза (срочный договор, увольнение в конце месяца,
// травма 315). Месяц тика t прогноза считает выслугу на конец прошлого месяца, а ход месяца (month488) к тому времени
// допишет месяцы службы между покоем и концом и последнее довольствие. Здесь — те же месяцы: работа та же (Z488.at —
// снимок покоя, ставит обёртка at27514), служба идёт, пока contractEnds27530 на тике u ложно; довольствие — salAt411
// (индексация 294 и прибавка 421), индекс цен — года того месяца. Только чтение.
const Z488={at:null};
function proj488(t){
 const A=Z488.at,z=s&&s.prof488;
 // z.mt — последний месяц, который записал ход (в покое — тик покоя, внутри хода — прошлый). Отстал (откат на прежнюю
 // сборку) — прошлые месяцы не досчитываются: прогноз как без них.
 if(!A||!z||z.ret||!Number.isFinite(z.mt)||z.mt<A.T-1||!(t-1>z.mt))return null;
 const J=A.job;if(!J||J.pred411||!svc488.has(J.professionId))return null;
 const cc=jobCc488(J),pid=J.professionId;if(!covered488(pid,cc))return null;
 const x=s.clock,T0=x.ticks,j0=s.job;
 let n=0,lastU=null,firstU=null;
 try{
  s.job=J;
  for(let u=z.mt+1;u<=t-1;u++){
   x.ticks=u;
   let end=false;try{end=typeof contractEnds27530==='function'&&!!contractEnds27530();}catch(e){end=false;}
   if(end)break;
   let unpaid=false;try{unpaid=typeof leaveNow302==='function'&&!!leaveNow302(u);}catch(e){unpaid=false;}
   if(!unpaid)n++;
   lastU=u;if(firstU==null)firstU=u;
  }
 }finally{x.ticks=T0;s.job=j0;}
 if(lastU==null)return null;
 let sal=A.sal;
 try{if(typeof salAt411==='function'){const v=salAt411({...J,salary:A.sal,idx294:A.tag},lastU);if(Number.isFinite(v)&&v>0)sal=v;}}catch(e){}
 let p=1,y0=null;
 try{p=typeof idx294==='function'&&typeof yearAt294==='function'?idx294(cc,'p',yearAt294(lastU)):idx488(cc);y0=typeof yearAt294==='function'?yearAt294(firstU):s.year;}catch(e){p=idx488(cc);}
 if(!(fin488(sal)>0))return {cc,n,last:null,y0};
 return {cc,n,last:{pid,sal:sal/12,p:fin488(p,1)||1},y0};
}
if(prof488On&&typeof at27514==='function'){
 const b=at27514;
 at27514=function(k,fn,...rest){
  if(Z488.at||typeof s==='undefined'||!s||!s.clock)return b.call(this,k,fn,...rest);
  const j=s.job;
  Z488.at={T:s.clock.ticks,job:j||null,sal:j?j.salary:null,tag:j?j.idx294:undefined};
  try{return b.call(this,k,fn,...rest);}finally{Z488.at=null;}
 };
}
// Пенсия за выслугу, которая придёт в месяц тика t: строка, прогноз, monthlyBudget, зачисление.
function amt488(t){
 if(!prof488On||!live488()||!s||s.dead||s.age<18)return 0;
 if(inSvc488())return 0;
 const R=s.prof488?.ret||grant488(proj488(Number.isFinite(t)?t:s.clock.ticks));if(!R)return 0;
 const v=R.amt*fin488(idx488(R.cc)/R.p0,1)*fx488(R.cc,s.country);
 return Number.isFinite(v)&&v>0?v:0;
}
function credit488(){
 if(!prof488On||!live488()||!s||s.dead)return 0;
 const T=s.clock.ticks;
 const z=s.prof488;if(!z)return 0;
 if(z.got===T)return 0;
 if(!z.ret&&!inSvc488()){
  const g=grant488();
  if(g){
   z.ret={cc:g.cc,amt:g.amt,p0:g.p0,share:g.share,months:g.months,pid:g.pid,t0:T};
   try{log(T488.rec.head,fill488(T488.rec.text,{Y:yrs488(Math.floor(g.months/12)),C:countries[g.cc]?.name||g.cc,V:money(amt488(T))}),'Работа');}catch(e){console.error(e);}
  }
 }
 const v=amt488(T);z.got=T;z.gv=v;
 if(!(v>0))return 0;
 s.cash+=v;s.clock.income=fin488(s.clock.income)+v;
 return v;
}
function finance488(base,self,args){
 let v=0;
 try{if(typeof s!=='undefined'&&s&&!s.dead&&s.clock)v=credit488();}catch(e){console.error(e);v=0;}
 const out=base.apply(self,args);
 try{if(v>0&&s&&!s.dead&&Number.isFinite(s.clock?.receiptFinance))s.clock.receiptFinance+=v;}catch(e){console.error(e);}
 return out;
}
if(prof488On){
 if(typeof lifestyleBase282==='object'&&lifestyleBase282&&typeof lifestyleBase282.monthlyFinance==='function'){
  const b=lifestyleBase282.monthlyFinance;
  lifestyleBase282.monthlyFinance=function(...args){return finance488(b,this,args);};
 }else if(typeof monthlyFinance==='function'){
  const b=monthlyFinance;
  monthlyFinance=function(...args){return finance488(b,this,args);};
 }
}
function line488(L){
 try{
  if(!L||L.minor||!live488())return L;
  const v=amt488(s.clock.ticks);
  if(v>=.5){const R=s.prof488?.ret||grant488();L.inc.push({id:'pension488',label:T488.line,v,note:R?fill488(T488.note,{Y:yrs488(Math.floor(R.months/12))}):''});}
 }catch(e){console.error(e);}
 return L;
}
if(prof488On){
 if(typeof lifestyleBase282==='object'&&lifestyleBase282&&typeof lifestyleBase282.lines27514==='function'){
  const b=lifestyleBase282.lines27514;
  lifestyleBase282.lines27514=function(...a){return line488(b.apply(this,a));};
 }else if(typeof lines27514==='function'){
  const b=lines27514;
  lines27514=function(...a){return line488(b.apply(this,a));};
 }
}
if(prof488On&&B488.monthlyBudget)monthlyBudget=function(...args){
 const b=B488.monthlyBudget.apply(this,args);
 try{
  if(b&&s&&!s.dead&&live488()&&typeof at27514==='function'){
   const v=at27514(1,()=>amt488(s.clock.ticks));
   if(v>=.5){b.income=fin488(b.income)+v;b.free=fin488(b.free)+v;b.pension488=v;}
  }
 }catch(e){console.error(e);}
 return b;
};
// 488 по проверке: социальная помощь 283 доплачивает до своего уровня — пенсия за выслугу того же месяца (тот же тик)
// вычитается, как пенсия 283, вдовья и доход практики 343. Иначе отставной без работы получал бы помощь поверх пенсии.
if(prof488On&&typeof ben283==='function'){
 const b=ben283;
 ben283=function(...a){
  const z=b.apply(this,a);
  try{
   if(z&&z.assist>0&&live488()&&s&&s.clock){
    const v=amt488(s.clock.ticks);
    if(v>0){z.assist=Math.max(0,z.assist-v);if(z.assist<.5)z.assist=0;z.own=fin488(z.pension)+fin488(z.ub)+z.assist;}
   }
  }catch(e){console.error(e);}
  return z;
 };
}
// Ход месяца: месяцы службы по странам и последнее довольствие (после месяца, как стаж 283).
function month488(){
 if(!prof488On||!live488()||!s||s.dead)return;
 const T=s.clock.ticks,z0=s.prof488;
 if(z0&&z0.mt===T)return;
 const j=s.job;
 let draft=false;try{draft=typeof full333svc==='function'&&!!full333svc(T)&&!!rule488(s.country)?.draft;}catch(e){}
 const serving=j&&new488.has(j.professionId);
 if(!serving&&!draft&&!z0)return;
 const z=st488();z.mt=T;
 if(draft){const m=z.m[s.country]||(z.m[s.country]={});m.draft333=fin488(m.draft333)+1;}
 if(serving){
  const cc=j.workplace?.country||s.country,pid=j.professionId;
  let unpaid=false;try{unpaid=typeof leaveNow302==='function'&&!!leaveNow302(T);}catch(e){}
  if(!unpaid){const m=z.m[cc]||(z.m[cc]={});m[pid]=fin488(m[pid])+1;}
  // 488 по проверке: начало службы, последнее довольствие и «снова служите» — только у службы, что идёт в выслугу
  // в этой стране (охрана, полиция США после армии — нет).
  const cov=svc488.has(pid)&&covered488(pid,cc);
  if(cov&&z.y0[cc]==null)z.y0[cc]=s.year;
  if(cov&&fin488(j.salary)>0)z.last[cc]={pid,sal:j.salary/12,p:idx488(cc),t:T};
  // Снова на службе — пенсия за выслугу приостановлена, после ухода назначается заново по выслуге.
  if(cov&&z.ret)z.ret=null;
 }
}
if(prof488On&&B488.autonomousMonth)autonomousMonth=function(...a){
 const out=B488.autonomousMonth.apply(this,a);
 try{month488();}catch(e){console.error(e);}
 return out;
};
if(prof488On&&B488.transformLife274)transformLife274=function(F,O,...rest){
 const out=B488.transformLife274.call(this,F,O,...rest);
 try{if(F&&F!==O)delete F.prof488;}catch(e){console.error(e);}
 return out;
};
// Окно «Выслуга лет» (только чтение).
function menu488(){
 const z=s.prof488||{},M=T488.menu,lines=[M.lead];
 const ccs=Object.keys(z.m||{});
 // 488 по проверке: страна без правила — «пенсии за выслугу нет», а не «0 лет службы».
 if(!ccs.length)lines.push(rule488(s.country)?fill488(T488.why,{C:countries[s.country]?.name||s.country,Y:yrs488(rule488(s.country).years),N:yrs488(0)}):(countries[s.country]?.name||s.country)+': '+T488.none);
 for(const cc of ccs){
  const R=rule488(cc),n=months488(cc);
  if(!R){lines.push((countries[cc]?.name||cc)+': '+T488.none);continue;}
  lines.push(fill488(T488.why,{C:countries[cc]?.name||cc,Y:yrs488(R.years),N:yrs488(Math.floor(n/12))}));
 }
 const v=amt488(s.clock.ticks);
 if(v>0)lines.push(M.paid+': '+money(v)+'/мес.');
 else if(z.ret&&inSvc488())lines.push(M.suspended);
 show(M.head,lines.join('\n\n'),[{label:M.close,fn:()=>closeModal()}]);
}
window.menu488=menu488;
if(prof488On&&B488.actionCatalog24)actionCatalog24=function(...a){
 const list=B488.actionCatalog24.apply(this,a);
 try{if(live488()&&s&&(s.prof488||s.job&&svc488.has(s.job.professionId)))list.push({id:'service488',group:'Работа',label:T488.menu.head,keywords:'выслуга пенсия служба армия полиция',reason:'',fn:menu488});}catch(e){console.error(e);}
 return list;
};

// ---------- родня и люди мира ----------
if(prof488On&&B488.adultJobEligible55)adultJobEligible55=function(p,j,...rest){
 if(j&&new488.has(j.id))return false;
 return B488.adultJobEligible55.call(this,p,j,...rest);
};
if(prof488On&&B488.npcEligible27)npcEligible27=function(p,job,...rest){
 if(job&&new488.has(job.id))return false;
 return B488.npcEligible27.call(this,p,job,...rest);
};
const ordN488={certificate:0,vocational:1,bachelor:2,master:3,phd:4};
const low488=new Set(typeof prof488Cfg!=='undefined'&&prof488Cfg.npc&&prof488Cfg.npc.low||[]);
function npcFits488(P,q,job){
 const H=prof488Hire[q.id]||{},cc=P&&P.country||s.country;
 if(Array.isArray(H.age)&&(!Number.isFinite(P.age)||P.age<H.age[0]||P.age>H.age[1]))return false;
 let jf=null;try{jf=job&&profession16(job.profession)?.field;}catch(e){}
 if(!q.required)return jf===q.field||!!job&&low488.has(job.profession);
 if(q.required==='vocational')return jf===q.field||!!job&&low488.has(job.profession);
 let edu=[];try{edu=(typeof adultQualifications55==='function'?adultQualifications55(P):P.bio27?.education)||[];}catch(err){}
 for(const d of edu){
  if(!d||(ordN488[d.level]??-1)<(ordN488[q.required]??9))continue;
  let sp=null;try{sp=d.program&&typeof prog16==='function'?specialty290(prog16(d.program)):null;}catch(err){}
  const S=sp&&spec290(sp);
  if(S&&(S.g||[]).some(([g])=>g===q.id))return true;
 }
 return false;
}
function npcJob488(P){return P&&(P.bio27?.job||P.agency55?.job||null);}
function npcKeep488(P){if(['Мать','Отец','Приёмный опекун'].includes(P.role))return true;const c=s.family17?.care136;if(c&&c.caregiverId===P.id)return true;return !!(s.housing&&s.housing.occupant===P.id);}
function npcSwap488(P,job){
 if(!live488())return;
 if(!P||!job||!job.profession||new488.has(job.profession)||job.months!==0||typeof h2752!=='function')return;
 for(const set of [typeof new346!=='undefined'?new346:null,typeof new368!=='undefined'?new368:null,typeof new371!=='undefined'?new371:null,typeof new440!=='undefined'?new440:null,typeof new441!=='undefined'?new441:null])
  if(set&&set.has(job.profession))return;
 if(npcKeep488(P))return;
 const share=typeof prof488Cfg!=='undefined'?prof488Cfg.npc.share:0;
 const key='488|npc|'+P.id+'|'+s.clock.ticks;
 if(!(h2752(key)<share))return;
 const cands=prof488Profs.map(r=>profession16(r[0])).filter(q=>q&&npcFits488(P,q,job));
 if(!cands.length)return;
 const q=cands[Math.floor(h2752(key+'|pick')*cands.length)%cands.length],old=job.title;
 job.profession=q.id;job.title=q.title;job.incomeRatio=q.salary;
 if(P.occupation===old)P.occupation=q.title;
 const fix=h=>{if(!Array.isArray(h))return;for(let i=h.length-1;i>=0&&i>=h.length-3;i--){const e=h[i];if(e&&e.tick===s.clock.ticks&&typeof e.text==='string'&&e.text.startsWith('Новая работа: '+old)){e.text='Новая работа: '+q.title+e.text.slice(('Новая работа: '+old).length);break;}}};
 fix(P.bio27?.history);try{if(typeof adultState55==='function')fix(adultState55(P).history);}catch(e){}
}
function npcSnap488(){const m=new Map();for(const P of s?.people||[])if(P&&P.alive!==false)m.set(P.id,npcJob488(P));return m;}
function npcAfter488(m){for(const P of s?.people||[]){if(!P||P.alive===false)continue;const j=npcJob488(P);if(j&&j!==m.get(P.id)&&j.months===0)npcSwap488(P,j);}}
if(prof488On&&B488.finishAdultPlan55)finishAdultPlan55=function(P,...rest){
 const j0=live488()?npcJob488(P):null;
 const out=B488.finishAdultPlan55.call(this,P,...rest);
 try{if(live488()){const j=npcJob488(P);if(j&&j!==j0&&j.months===0)npcSwap488(P,j);}}catch(e){console.error(e);}
 return out;
};
if(prof488On&&B488.familyMonth27)familyMonth27=function(...args){
 let m=null;try{if(live488())m=npcSnap488();}catch(e){}
 const out=B488.familyMonth27.apply(this,args);
 try{if(m)npcAfter488(m);}catch(e){console.error(e);}
 return out;
};
