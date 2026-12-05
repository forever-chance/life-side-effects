'use strict';
// Сборка 315 «Травма, которая закрывает карьеру» (просьба владелицы 71-б: «перелом ноги закрывает карьеру в спорте и
// танце… вместо «отдохнуть месяц» развилка»; решение 04.12 #104 — после новых профессий). Числа, профессии и тексты —
// injury315-data.js; окно открывает звено injury315-win.js (до шлюза 277b); классы окна, записей и мыслей — строками в
// director277-data.js.
//
// Своей медицины и своей экономики нет — всё встаёт на то, что игра уже делает:
// • травма — прежняя болезнь s.illness (life23: «Перелом», «Растяжение связок», «Боль в спине») или происшествие
//   incidents56 (столкновение на велосипеде); у профессий, где тело — инструмент (injury315Profs), к ним добавляется
//   своя травма на репетиции/тренировке (риск по возрасту, форме 259, старой травме) — той же болезнью, со скорой и
//   больничным 284 (illStart284), без своих денег;
// • тяжёлая травма (или умеренная — у тех, кому до «возраста конца» близко, со старой травмой или повторная) и возраст
//   (раз в год с «возраста конца» группы) открывают окно-карточку «Карьера под вопросом»: «Вернуться после
//   восстановления» / «Остаться ещё на сезон» (шанс на карточке = бросок h2752, ставится в момент выбора), «Стать
//   педагогом / тренером» (соседняя профессия, что есть в игре: со стажем — приглашение на собеседование от бывших коллег
//   по формуле вакансии, без — поиск работы 299), «Сменить профессию» (поиск 299 по смежному направлению), отложить
//   («Решить после восстановления», второй раз — отпуск за свой счёт 302);
// • конец работы — в начале месяца, срок известен с момента выбора: прогноз и monthlyBudget видят его заранее
//   (contractEnds27530, lossReason283 → пособие 283 «fired»), запись в истории работ — type 'redundancy',
//   reason 'injury315' (поиск включается сам — lost305);
// • старая травма — хроническое состояние health25 («Старая травма»: обострения, помощь — прежние окна), потолок здоровья
//   259 ниже на 5, форма не выше 55; обострение решает h2752, а не случайность игры;
// • работа тянет форму 259 к уровню группы (танцор — 65), пока вы работаете;
// • мысли 277.1 «Иногда снится сцена…» и «Опять ноет колено…»; развилка — в журнал 306 (put306 'career315').
// Случайные числа игры не тратятся (h2752; где зовётся код игры — под calm315). Отрисовка ничего не пишет. Старое
// сохранение — первый месяц только снимок; продолжение 274 начинает заново.

const B315={autonomousMonth,monthlyFinance,
 chronicCostHours25:typeof chronicCostHours25==='function'?chronicCostHours25:null,
 healthOverview25:typeof healthOverview25==='function'?healthOverview25:null,
 jobEligibility16:typeof jobEligibility16==='function'?jobEligibility16:null,
 ladderTitle27524:typeof ladderTitle27524==='function'?ladderTitle27524:null,
 startJob16:typeof startJob16==='function'?startJob16:null,
 healthCeiling259:typeof healthCeiling259==='function'?healthCeiling259:null,
 healthMonth259:typeof healthMonth259==='function'?healthMonth259:null,
 contractEnds27530:typeof contractEnds27530==='function'?contractEnds27530:null,
 lossReason283:typeof lossReason283==='function'?lossReason283:null,
 forecast27514:typeof forecast27514==='function'?forecast27514:null,
 mustFree277:typeof mustFree277==='function'?mustFree277:null,
 candidateList2771:typeof candidateList2771==='function'?candidateList2771:null,
 acts2771:typeof acts2771==='function'?acts2771:null,
 still2771:typeof still2771==='function'?still2771:null,
 transformLife274:typeof transformLife274==='function'?transformLife274:null};

// ---------- Общее ----------
function tick315(){return s?.clock?.ticks??0;}
function h315(key){return typeof h2752==='function'?h2752('315|'+key):.5;}
function calm315(fn){
 const t=tick315(),life=Math.floor(h315('rng|'+t)*4294967296)>>>0;
 const keep=Math.random;let a=(((t*2654435761)^0x3150315)^life)>>>0;
 Math.random=function(){a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return((t^(t>>>14))>>>0)/4294967296;};
 try{return fn();}finally{if(Math.random!==keep)Math.random=keep;}
}
function fin315(v){return Number.isFinite(v)?v:0;}
function fill315(str,o={}){return String(str??'').replace(/\{(\w+)\}/g,(m,k)=>o[k]!=null?String(o[k]):m);}
function pct315(p){return Math.round(p*100)+'%';}
function kindOf315(pid){const r=pid&&injury315Profs[pid];return r&&injury315Kinds[r.k]?r.k:null;}
function jobKind315(j=s?.job){return j?kindOf315(j.professionId||j.profession||null):null;}
function body315(k){return !!k&&k!=='heavy';}
function W315(k){return injury315Words[k]||injury315Words.dance;}
function K315(k){return injury315Kinds[k]||injury315Kinds.dance;}
function jk315(j=s?.job){
 if(!j)return '';
 const cc=j.workplace?.country||s.country;
 return typeof jobKey284==='function'?jobKey284(j,cc):[cc,j.employer||'',j.professionId||''].join('|');
}
function rs315(){return s&&s.injury315&&typeof s.injury315==='object'?s.injury315:null;}
function st315(){
 if(!s)return null;
 if(!rs315())s.injury315={v:1,init:null,mt:null,seen:{},hist:[],age:null,plan:null,next:null,chronic:null,risk:null,past:null,flare:null,fm:null};
 const st=s.injury315;st.seen??={};st.hist??=[];
 return st;
}
function rec315(title,text,tag,major=true){
 const before=s.log?.[0];
 log(title,text,tag,major);
 return !!s.log?.length&&s.log[0]!==before;
}
function month315s(t){try{return typeof inMonth273==='function'?inMonth273(t):String(dateLabel86(t));}catch(e){return '';}}
function until315s(t){try{return typeof untilMonth273==='function'?untilMonth273(t):String(dateLabel86(t));}catch(e){return '';}}
function age315s(n){try{return typeof years==='function'?years(n):n+' лет';}catch(e){return n+' лет';}}
function field315s(f){return (typeof fields16==='object'&&fields16[f]?.name)||(typeof prof290Data==='object'&&prof290Data.fields?.[f])||f;}
function fit315(){return fin315(s?.health259?.fitness??30);}
function frac315(){try{return typeof workFraction28==='function'?workFraction28():1;}catch(e){return 1;}}
// Стаж в профессии (мес.) — только чтение (path16 заводит состояние).
function exp315(pid){return fin315(s?.path16?.experience?.jobs?.[pid]);}
function expText315(m){const y=Math.floor(m/12);return y>=1?age315s(y):Math.max(1,Math.round(m))+' мес.';}
// Сдвиг «возраста конца» у героя: свой, по имени и году рождения (у наследника 274 — свой).
function shift315(){const C=injury315Cfg.agePick.shift;return C[0]+Math.floor(h315('shift|'+(s.name||'')+'|'+(s.birthYear??''))*(C[1]-C[0]+1));}
function teachPid315(K){for(const id of K.teach||[])if(typeof profession16==='function'&&profession16(id))return id;return null;}
function waits315(){return (s.pending||[]).some(q=>q?.type==='career315')||(s.director277?.g?.held||[]).some(h=>h?.q?.type==='career315');}
function away315(){try{return typeof travelActive52==='function'&&travelActive52()?.status==='away';}catch(e){return false;}}
function onLeave315(t){try{return typeof leaveNow302==='function'&&!!leaveNow302(t);}catch(e){return false;}}
// Декрет героя (family54): сцена и возраст ждут его конца.
function decree315(){try{return typeof parentalLeave54==='function'&&!!parentalLeave54('player');}catch(e){return false;}}
// Больничный этой травмы (284): до какого месяца идёт и держат ли место до его конца.
function sick315(q){const k=s?.health284?.sick;return k&&k.stop==null&&!k.own&&fin315(k.start)>=fin315(q.t0)?k:null;}
function sickUntil315(q){const k=sick315(q);return k?fin315(k.first)+Math.ceil(fin315(k.days)/30):0;}
function hold315(q){
 const k=sick315(q);if(!k||typeof sickEndTick284!=='function')return null;
 const e=sickEndTick284(k);if(e==null)return null;
 let days=0;try{days=sickHold284(tab284(k.cc));}catch(err){days=0;}
 return {end:e,days};
}
// Направление для «Сменить профессию» по умолчанию — не своё (у склада своё — сервис).
function nearOf315(k,pid){const K=K315(k),own=pid&&typeof profession16==='function'?profession16(pid)?.field:null,L=K.near.filter(f=>f!==own);return L.length?L:K.near;}

// ---------- Чистые расчёты (их же гоняет стенд tools/injury315_bench.js) ----------
// pure315:start
function riskYear315(K,sev,o){
 const C=injury315Cfg;let r=K.risk[sev>=3?0:1];
 r*=1+C.ageRisk*Math.max(0,o.age-25);
 if(K.fitRisk!==false)r*=o.fit<C.fitLow[0]?C.fitLow[1]:o.fit>=C.fitHigh[0]?C.fitHigh[1]:1;
 if(o.chronic)r*=C.chronicRisk;
 if(o.recent)r*=C.backRisk;
 r*=Math.max(0,Math.min(1,o.frac??1));
 return Math.min(.6,r);
}
function perMonth315(y){return 1-Math.pow(1-Math.max(0,Math.min(.99,y)),1/12);}
// Слагаемые — целыми процентами: итог на карточке = сумма строк «Почему N%» (или «не меньше / не больше»).
function sumParts315(parts,C){
 const P=parts.map(([k,v])=>[k,Math.round(v*100)/100]).filter(([k,v])=>k==='base'||k==='season'||v!==0);
 const sum=Math.round(P.reduce((n,x)=>n+x[1],0)*100)/100,p=Math.max(C.min,Math.min(C.max,sum));
 if(p!==sum)P.push([p>sum?'min':'max',p]);
 return {p,parts:P};
}
// Шанс вернуться после травмы и из чего он сложился (у группы может быть своя мерка — K.ret).
function retParts315(sev,o,K){
 const C={...injury315Cfg.ret,...(K?.ret||{})},parts=[['base',sev>=3?C.serious:C.moderate]];
 if(o.hold)return {p:0,parts:[['hold',0]]};
 parts.push(['age',-C.perYear*Math.max(0,o.age-C.age)]);
 parts.push(['fit',C.fit*((o.fit??50)-50)]);
 if(o.chronic)parts.push(['chronic',-C.chronic]);
 if(o.repeat&&sev>=3)parts.push(['repeat',-C.repeat]);
 return sumParts315(parts,C);
}
// Шанс остаться ещё на сезон, когда спрашивают из-за возраста.
function stayParts315(K,o){
 const C=injury315Cfg.stay,from=(K.end?K.end[0]:30)+(o.shift||0),parts=[['season',C.base]];
 parts.push(['age',-C.perYear*Math.max(0,o.age-from)]);
 parts.push(['fit',C.fit*((o.fit??50)-50)]);
 if(o.chronic)parts.push(['chronic',-C.chronic]);
 return sumParts315(parts,C);
}
// Шанс, что в этот год спросят о конце карьеры из-за возраста.
function ageChance315(K,age,shift){
 if(!K.end)return 0;
 const C=injury315Cfg.agePick,a=K.end[0]+shift,b=K.end[1]+shift;
 if(age<a)return 0;
 if(age>b)return C.after;
 return C.from+(C.to-C.from)*(age-a)/Math.max(1,b-a);
}
// Шанс, что травма останется (вернулись — ok, не вышло — нет).
function chronicChance315(ok,sev,age,K){
 const C={...injury315Cfg.chronic,...(K?.chronic||{})},b=(ok?C.ok:C.fail)[sev>=3?'serious':'moderate'];
 return Math.min(C.cap??.95,b+C.age*Math.max(0,age-(C.from??28)));
}
// pure315:end

// ---------- Своя травма на работе (профессии, где тело — инструмент, и тяжёлая работа) ----------
function canInjure315(st,t){
 const k=jobKind315();if(!k)return false;
 const A=injury315Cfg.age;
 if(s.age<A[0]||s.age>=A[1]||s.illness||s.incidents56?.injury)return false;
 if(st.plan||waits315()||away315()||onLeave315(t)||decree315())return false;
 if(s.health284?.sick&&s.health284.sick.stop==null&&t<fin315(s.health284.sick.first)+Math.ceil(fin315(s.health284.sick.days)/30))return false;
 return true;
}
function occ315(st,t){
 if(!canInjure315(st,t))return null;
 const k=jobKind315(),K=K315(k),o={age:s.age,fit:fit315(),chronic:!!st.chronic,recent:!!st.risk&&t<st.risk.until,frac:frac315()};
 const ps=perMonth315(riskYear315(K,3,o)),pm=perMonth315(riskYear315(K,2,o)),r=h315('occ|'+t);
 const sev=r<ps?3:r<ps+pm?2:0;
 if(!sev)return null;
 const name=sev===3?'Перелом':h315('type|'+t)<(k==='heavy'?.4:.6)?'Растяжение связок':'Боль в спине';
 const row=(typeof diseases23!=='undefined'?diseases23:[]).find(d=>d[0]===name)||[name,0,100,sev===3?'тяжёлая':'средняя',sev===3?5:3,sev===3?3:2];
 const a={name,severity:row[3],left:row[4],recovery23:row[5],treated:false,inj315:t};
 s.illness=a;s.lastIllnessTick=t;s.health=clamp(s.health-8);
 const W=W315(k),how=W.how[sev===3?0:1],before=s.log?.[0];
 // Больничный и скорая — как у любой болезни этого месяца (health284 видит новую болезнь внутри своего звена месяца,
 // а эта появилась снаружи — зовём то же самое сами).
 try{if(typeof illStart284==='function'&&typeof tab284==='function'&&tab284(s.country))illStart284(a);}catch(e){console.error(e);}
 const top=s.log?.[0];
 if(top&&top!==before&&top.title==='Скорая помощь')top.text=how+' '+top.text;
 else rec315(W.inj,fill315(sev===3?injury315T.rec.inj:injury315T.rec.injMod,{how,what:injury315T.what[name]||name}),'Здоровье',true);
 return {sev,name,occ:true};
}
// Травмы этого месяца, которые игра уже завела (болезнь, происшествие) — и своя.
function fresh315(st,t){
 const out=[],a=s.illness;
 if(a&&injury315Sev[a.name]&&s.lastIllnessTick===t){
  const key='i|'+t+'|'+a.name;
  if(st.seen[key]==null){st.seen[key]=t;out.push({sev:injury315Sev[a.name],name:a.name,left:Math.max(1,Math.ceil(fin315(a.left)||3))});}
 }
 const z=s.incidents56?.injury;
 if(z&&z.started===t){
  const name='injury:'+z.kind,key='z|'+z.id;
  if(st.seen[key]==null&&injury315Sev[name]){st.seen[key]=t;out.push({sev:injury315Sev[name],name,left:Math.max(1,fin315(z.ends)-t)});}
 }
 return out;
}
// Открывает ли эта травма развилку.
function opens315(st,k,inj,t){
 if(inj.sev>=3)return true;
 if(inj.sev<2||!body315(k))return false;
 const K=K315(k),C=injury315Cfg.window;
 if(st.chronic)return true;
 if(K.end&&s.age>=K.end[0]+shift315()-C.near)return true;
 return st.hist.some(h=>h.t<t&&t-h.t<=C.hist&&h.sev>=2);
}
function queue315(q){s.pending.push({type:'career315',...q});return true;}

// ---------- Ход месяца ----------
function month315(){
 if(!s||s.dead||!s.clock)return;
 const st=st315(),t=tick315();
 if(st.mt===t)return;
 st.mt=t;
 for(const [k,v] of Object.entries(st.seen))if(t-v>36)delete st.seen[k];
 // Мягкий вход: первый месяц (новая жизнь, старое сохранение, продолжение 274) — только снимок.
 if(st.init==null){
  fresh315(st,t);st.age=s.age;st.init=t;
  return;
 }
 let queued=waits315();
 const k=jobKind315();
 if(k&&s.age>=injury315Cfg.age[0]){
  occ315(st,t);
  for(const inj of fresh315(st,t)){
   st.hist.push({t,sev:inj.sev,name:inj.name});
   if(!queued&&!st.plan&&opens315(st,k,inj,t)){st.next=null;queued=queue315({why:'inj',t,t0:t,k,jk:jk315(),sev:inj.sev,name:inj.name,left:inj.left});}
  }
  st.hist=st.hist.filter(h=>t-h.t<=120).slice(-12);
  // Возраст: раз в год с «возраста конца» группы.
  const K=K315(k);
  if(!queued&&body315(k)&&K.end&&st.age!==s.age&&!st.plan&&!st.next&&!s.illness&&!decree315()&&!onLeave315(t)&&s.age<injury315Cfg.age[1]){
   st.age=s.age;
   const p=ageChance315(K,s.age,shift315());
   if(p>0&&h315('age|'+s.age+'|'+t)<p)queued=queue315({why:'age',t,t0:t,k,jk:jk315()});
  }
 }else fresh315(st,t);
 // Отложенная развилка или «что дальше» после конца карьеры.
 if(!queued&&st.next&&t>=st.next.t){
  const q=st.next.q;st.next=null;
  if(q)queued=queue315({...q,t});
 }
 chronicFlare315(st,t);
}
// Работа тянет форму к уровню группы (пока работаете, не болеете и не в отпуске); старая травма держит форму ниже.
function fitness315(){
 const h=s?.health259,st=rs315();if(!h)return;
 const k=jobKind315(),K=k&&K315(k),t=tick315();
 if(K?.fit&&!s.illness&&!s.incidents56?.injury&&!onLeave315(t)&&s.age>=injury315Cfg.age[0]&&h.fitness<K.fit)h.fitness=Math.min(100,h.fitness+(K.fit-h.fitness)*injury315Cfg.fitPull*frac315());
 if(st?.chronic&&h.fitness>injury315Cfg.chronic.fit)h.fitness=injury315Cfg.chronic.fit;
}

// ---------- Конец работы (в начале месяца — срок известен с момента выбора) ----------
// Работа кончается в этом месяце (или уже должна была): чистая функция — прогноз (at27514) и monthlyBudget.
function ends315(){
 try{
  const P=s?.injury315?.plan;if(!P||!s.job)return false;
  if(!(P.kind==='leave'||!P.ok))return false;
  return s.clock.ticks>=P.due&&jk315()===P.jk;
 }catch(e){return false;}
}
function endJob315(st,P,why){
 const j=s.job,T=tick315(),k=P.k,W=W315(k),R=injury315T.rec;
 try{path16().experience.employment.push({title:j.title,profession:j.professionId||null,end:T,type:'redundancy',reason:'injury315'});}catch(e){}
 s.flags.lastSalary=j.salary;s.flags.lastSalaryCountry=s.country;
 st.past={pid:j.professionId||null,k,title:j.title,end:T};
 st.closed={k,t:T}; // в эту группу профессий герой больше не нанимается (jobEligibility16)
 s.job=null;s.workHours=null;
 // Поиск — по выбранному пути (он уже включён); без выбора — педагог группы, иначе смежное направление (не своё).
 try{const x=path16();if(!x.search){const K=K315(k),tp=body315(k)?teachPid315(K):null;search315(tp?profession16(tp).field:nearOf315(k,j.professionId)[0]);}}catch(e){console.error(e);}
 const text=why==='leave'?R.leaveEnd:why==='age'?R.ageEnd:k==='heavy'?R.failEndHeavy:R.failEnd;
 rec315(W.end,text,'Работа',true);
}
// Итог выбора — в начале месяца срока, до денег (снаружи monthlyFinance).
function begin315(){
 const st=rs315();if(!st||!st.plan||s.dead)return;
 const P=st.plan,t=tick315();if(t<P.due)return;
 st.plan=null;
 const same=!!s.job&&jk315()===P.jk,W=W315(P.k),R=injury315T.rec;
 if(P.kind==='leave'){if(same)endJob315(st,P,'leave');return;}
 if(P.ok){
  // Место по больничному 284 в этом месяце уже не держат — вернуться некуда.
  if(same&&typeof sickEnds284==='function'&&sickEnds284()){if(P.chr)addChronic315(st,P.part,t);st.next={t,q:{why:'over',sub:'lost',t0:P.t0,k:P.k}};return;}
  if(same){
   if(P.kind==='stay'){const txt=R.season[P.k]||R.season.body;if(W.season)rec315(W.season,txt,'Работа',true);}
   else{rec315(W.back,P.k==='heavy'?R.back.heavy:P.k==='sport'?R.back.sport:R.back.body,'Работа',true);st.risk={until:t+injury315Cfg.backMonths};}
  }
  if(P.chr)addChronic315(st,P.part,t);
  if(!same&&!s.job)st.next={t,q:{why:'over',sub:'lost',t0:P.t0,k:P.k}};
  return;
 }
 if(P.chr)addChronic315(st,P.part,t);
 if(same)endJob315(st,P,P.kind==='stay'?'age':'fail');
 if(!s.job)st.next={t,q:{why:'over',sub:same?(P.kind==='stay'?'age':'fail'):'lost',t0:P.t0,k:P.k}};
}

// ---------- Старая травма (своё поле — не health25: откат на прежнюю сборку не знает чужого диагноза) ----------
// st.chronic {t, part, fl — месяцев обострения осталось, ep — обострений, last — когда было последнее}.
function addChronic315(st,part,t){
 if(st.chronic)return false;
 part=injury315Parts[part]?part:'knee';
 st.chronic={t,part,fl:0,ep:0,last:t};
 rec315(injury315T.titles.chronic,fill315(injury315T.rec.chronic,{part:injury315Parts[part].pain}),'Здоровье',true);
 const h=s.health259;if(h&&h.fitness>injury315Cfg.chronic.fit)h.fitness=injury315Cfg.chronic.fit;
 return true;
}
function flareRisk315(){
 const C=injury315Cfg.chronic;let r=C.flare;
 if(fin315(s?.clock?.fatigue)>75)r*=1.5;
 if(s?.health25?.routine)r*=.8;
 if(jobKind315())r*=1.5;
 return Math.min(.25,r);
}
// Обострение — своё (h2752), длится dur мес., не чаще раза в gap мес.
function chronicFlare315(st,t){
 const c=st.chronic;if(!c||st.fm===t)return;
 st.fm=t;
 if(c.fl>0){c.fl--;return;}
 const C=injury315Cfg.chronic;
 if(t-fin315(c.last)<C.gap||h315('flare|'+t)>=flareRisk315())return;
 c.fl=C.dur;c.ep=fin315(c.ep)+1;c.last=t;
 const P=injury315Parts[c.part]||injury315Parts.knee;
 rec315(injury315T.titles.flare,fill315(injury315T.rec.flare,{flare:P.flare,n:span315(C.dur)}),'Здоровье',false);
}
function span315(n){try{return typeof span273==='function'?span273(n):n+' мес.';}catch(e){return n+' мес.';}}
// Обострение отнимает часы недели (как обострение health25: capacity, неделя 276, crisis29 зовут chronicCostHours25).
if(B315.chronicCostHours25)chronicCostHours25=function(...args){
 const v=B315.chronicCostHours25.apply(this,args);
 try{if(s?.injury315?.chronic?.fl>0&&!s.dead)return v+injury315Cfg.chronic.hours;}catch(e){}
 return v;
};
// Окно старой травмы и строка в «Здоровье и долгосрочная помощь» (подмена show на один вызов).
function chronicMenu315(){
 const c=rs315()?.chronic;if(!c)return typeof healthMenu==='function'?healthMenu():undefined;
 const W=injury315Thoughts.win,P=injury315Parts[c.part]||injury315Parts.knee,H=injury315Cfg.chronic.hours;
 const routine=!!s.health25?.routine;
 const text=fill315(injury315T.rec.chronic,{part:P.pain}).replace(/ Это теперь с вами\.$/,'')+' '+(c.fl>0?fill315(W.flare,{n:span315(c.fl),h:H}):W.calm)+' '+(routine?W.routineOn:W.routine);
 const opts=[];
 if(!routine&&typeof chronicState25==='function')opts.push({label:'Поддерживать режим сна и восстановления',hint:'Бесплатно · 2 ч/нед. · умеренно снижает усталость и риск обострений',disabled:typeof capacity==='function'&&capacity()<2,fn:()=>{chronicState25().routine=true;save();chronicMenu315();}});
 opts.push({label:W.back,fn:()=>{if(typeof healthOverview25==='function')healthOverview25();}});
 return show(W.title,text,opts);
}
if(B315.healthOverview25)healthOverview25=function(...args){
 const c=rs315()?.chronic;
 if(!c)return B315.healthOverview25.apply(this,args);
 const W=injury315Thoughts.win,P=injury315Parts[c.part]||injury315Parts.knee,keep=show;
 show=function(title,text,options=[],...rest){
  show=keep;
  const add={label:fill315(W.btn,{part:P.th}),hint:c.fl>0?fill315(W.hintFlare,{h:injury315Cfg.chronic.hours}):W.hintCalm,fn:chronicMenu315};
  const opts=(options||[]).slice(),at=opts.findIndex(o=>/режим сна/i.test(o?.label||''));
  opts.splice(at<0?opts.length:at,0,add);
  return keep.call(this,title,text,opts,...rest);
 };
 try{return B315.healthOverview25.apply(this,args);}finally{show=keep;}
};
if(B315.healthCeiling259)healthCeiling259=function(...args){
 const v=B315.healthCeiling259.apply(this,args);
 try{if(rs315()?.chronic)return Math.max(5,v-injury315Cfg.chronic.ceil);}catch(e){}
 return v;
};
if(B315.healthMonth259)healthMonth259=function(...args){
 const m0=s?.health259?.lastMonth;
 const out=B315.healthMonth259.apply(this,args);
 try{if(s?.health259&&s.health259.lastMonth!==m0&&!s.dead)fitness315();}catch(e){console.error(e);}
 return out;
};

// ---------- Окно «Карьера под вопросом» ----------
const draft315={}; // направление «Сменить профессию» — по окну, в сохранение не пишется
function state315o(st){return {age:fin315(s.age),fit:fit315(),chronic:!!st?.chronic,shift:shift315()};}
function due315(q,t){
 if(q.why==='age')return Math.max(t+1,q.t0+injury315Cfg.due.age);
 // Восстановление — и не раньше месяца после больничного 284 («Снова на сцене» — когда больничный кончился).
 const base=Math.min(q.t0+injury315Cfg.due.max,q.t0+fin315(q.left));
 return Math.max(t+1,base,sickUntil315(q));
}
function nearQ315(q){return nearOf315(q.k,q.jk&&s.job?s.job.professionId:rs315()?.past?.pid||null);}
function fieldOf315(q){const L=nearQ315(q),f=draft315[q.t0+'|'+q.why];return L.includes(f)?f:L[0];}
function partsText315(parts){
 const P=injury315T.parts,n=v=>(v>0?'+':'−')+Math.round(Math.abs(v)*100)+' п. п.';
 const s1=parts.map(([k,v])=>fill315(P[k]||k,{x:['base','season','min','max'].includes(k)?pct315(v):n(v)})).join('; ');
 return /[.!?]$/.test(s1)?s1:s1+'.';
}
// Окно ещё имеет смысл? Возвращает вид (inj, age, over) или null.
function valid315(q){
 if(!s||s.dead||s.age<injury315Cfg.age[0])return null;
 if(q.why==='over')return !s.job?'over':null;
 if(jobKind315()&&jk315()===q.jk)return q.why;
 if(!s.job){q.sub='lost';return 'over';}
 return null;
}
function win315(q){
 const why=valid315(q);if(!why)return null;
 if(why==='over'&&q.sub==='fail'&&q.k==='heavy')q.sub='failHeavy';
 const st=st315(),t=tick315(),k=q.k,K=K315(k),W=W315(k),T=injury315T,body=body315(k),o=state315o(st);
 const opts=[],main=[],foot=[],settings=[];
 const tok={team:W.team,boss:W.boss,to:W.to,age:age315s(o.age)};
 let text;
 if(why==='inj')text=q.again?fill315(T.again,tok):(T.what[q.name]||'')+' '+fill315(body?T.ask.body:T.ask.heavy,tok);
 else if(why==='age')text=fill315(T.age[k]||T.age.dance,tok);
 else text=T.over[q.sub||'fail']||T.over.fail;
 const due=due315(q,t);
 let R=null;
 if(why==='inj'){
  // Место по больничному 284 держат меньше, чем идёт лечение, — вернуться на это место нельзя (шанс 0).
  const H=hold315(q),hold=!!H&&H.end<=due;
  R=retParts315(q.sev,{...o,hold,repeat:st.hist.filter(h=>h.sev>=3&&h.t<q.t0).length>0},K);
  const hd=H&&typeof days284==='function'?days284(H.days):'';
  opts.push({label:T.opt.ret,disabled:hold,why:fill315(T.why.hold,{days:hd}),hint:hold?'':fill315(T.hint.ret,{p:pct315(R.p)}),fn:()=>pickRet315(q,R.p)});main.push(T.opt.ret);
  q.hold315=hold?hd:null;
 }else if(why==='age'){
  R=stayParts315(K,o);
  opts.push({label:T.opt.stay,hint:fill315(T.hint.stay,{p:pct315(R.p),month:until315s(due-1)}),fn:()=>pickRet315(q,R.p)});main.push(T.opt.stay);
 }
 const tp=body?teachPid315(K):null;
 if(body&&tp&&W.teach){
  const ex=exp315(q.jk&&s.job?s.job.professionId:st.past?.pid||'');
  const call=ex>=injury315Cfg.teach.exp;
  opts.push({label:W.teach,hint:call?fill315(T.hint.teachCall,{exp:expText315(ex)}):fill315(T.hint.teachSearch,{field:field315s(profession16(tp).field)}),fn:()=>pickTeach315(q,tp)});
  main.push(W.teach);
 }
 const F=fieldOf315(q);
 opts.push({label:T.opt.change,hint:fill315(T.hint.change,{field:field315s(F)}),fn:()=>pickChange315(q,F)});main.push(T.opt.change);
 if(nearQ315(q).length>1){
  const lab=T.opt.field+field315s(F),L=nearQ315(q);
  opts.push({label:lab,keep:true,fn:()=>{const i=L.indexOf(F);draft315[q.t0+'|'+q.why]=L[(i+1)%L.length];}});settings.push(lab);
 }
 // Отложить: травма — до конца восстановления, возраст — до конца сезона; второй раз — отпуск за свой счёт; дальше нельзя.
 const n=fin315(q.again);
 if(why==='over'){opts.push({label:T.opt.later,hint:T.hint.later,fn:()=>pickLater315(q)});foot.push(T.opt.later);}
 else if(n===0){
  const lab=why==='age'?T.opt.pauseAge:T.opt.pause,at=why==='age'?t+injury315Cfg.due.age:Math.max(t+1,due);
  opts.push({label:lab,hint:fill315(T.hint.pause,{month:month315s(at)}),fn:()=>pickPause315(q,at)});foot.push(lab);
 }else{
  // Отпуск за свой счёт — просьба руководителю (302): пауза, только если согласятся.
  let why2=n>=injury315Cfg.pause?T.why.pause:!s.job||typeof ask302!=='function'?T.why.leave:'',p2=null;
  if(!why2){try{why2=typeof why302==='function'?why302('leave',0)||'':'';if(!why2)p2=odds302('leave',0)?.p;}catch(e){why2=T.why.leave;}}
  if(!why2&&!Number.isFinite(p2))why2=T.why.leave;
  opts.push({label:T.opt.leave,disabled:!!why2,why:why2,hint:why2?'':fill315(T.hint.leave,{p:pct315(p2)}),fn:()=>pickLeave315(q)});foot.push(T.opt.leave);
 }
 // Карточка
 const rows=[],more=[];
 if(s.job&&why!=='over'){
  const ex=exp315(s.job.professionId);
  rows.push({label:T.rows.prof,value:(typeof jobTitle27516==='function'?jobTitle27516(s.job.title):s.job.title)+(ex>=1?' · стаж '+expText315(ex):'')});
 }else if(st.past)rows.push({label:T.rows.prof,value:st.past.title});
 if(why==='inj')rows.push({label:T.rows.what,value:(q.name.startsWith('injury:')?'Травма':q.name)+' · восстановление '+until315s(Math.max(t,due-1))});
 if(why==='age'&&K.end){const sh=shift315();rows.push({label:T.rows.age,value:age315s(o.age),note:fill315(T.rows.ageNote,{from:K.end[0]+sh,to:K.end[1]+sh})});}
 if(typeof fitnessWord259==='function')rows.push({label:T.rows.fit,value:fitnessWord259(o.fit)});
 // Больничный — до какого месяца ещё идёт (во втором окне — актуально); место — если не держат до конца лечения.
 const su=why==='inj'?sickUntil315(q):0;
 if(su>t)rows.push({label:T.rows.sick,value:until315s(su-1)});
 if(why==='inj'&&q.hold315)rows.push({label:T.rows.hold,value:fill315(T.rows.holdNote,{days:q.hold315})});
 if(st.chronic)rows.push({label:T.rows.old,value:injury315Parts[st.chronic.part]?.th||'',note:typeof sinceMonth273==='function'?sinceMonth273(st.chronic.t):''});
 let chance=null;
 if(R){
  chance={label:why==='age'?T.rows.chanceStay:T.rows.chanceRet,p:R.p};
  more.push({title:fill315(T.more.why,{p:pct315(R.p)}),text:partsText315(R.parts)});
  if(why==='inj')more.push({title:T.more.risk,text:T.more.riskText});
  more.push({title:T.more.leave,text:fill315(why==='age'?T.more.leaveAge:T.more.leaveText,{month:month315s(due)})});
 }
 return {title:T.title,text,opts,card:{rows,chance,more,main,foot,settings}};
}
function show315(v){
 const vis=(v.opts||[]).map(o=>o.label);
 if(typeof nextCard273!=='undefined'&&vis.length){
  const c=v.card;
  nextCard273={kind:'career315',area:'Работа',title:v.title,h2:'hide',build:()=>{
   const out={rows:c.rows.slice(),need:[],more:c.more.slice(),main:c.main.slice(),foot:c.foot.slice(),settings:c.settings.slice(),text:false,sub:v.text};
   if(c.chance)out.chance=c.chance;
   if(c.more.length)out.moreHint=c.more.map(m=>m.title.toLowerCase()).join(', ');
   return out;
  }};
  try{return show(v.title,v.text,v.opts);}finally{nextCard273=null;}
 }
 return show(v.title,v.text,v.opts);
}
function openWin315(q){
 const skip=()=>{
  s.pending.shift();save();
  if(s.pending.length)return resolvePending();
  if(!$('#modal').open&&typeof settleChoice==='function'){window.__gateRestore277=1;try{settleChoice();}finally{window.__gateRestore277=0;}return;}
  render();
 };
 if(!s||s.dead)return skip();
 let v=null;
 try{v=win315(q);}catch(e){window.__err315=String(e&&e.stack||e);console.error(e);v=null;}
 if(!v)return skip();
 if(q.shown315==null)q.shown315=tick315();
 const opts=v.opts.map(o=>({...o,fn:()=>{
  if(s.pending[0]!==q)return;
  if(o.keep){try{o.fn?.();}catch(e){console.error(e);}return openWin315(q);}
  s.pending.shift();
  try{o.fn?.();}catch(e){window.__err315=String(e&&e.stack||e);console.error(e);}
 }}));
 return show315({...v,opts});
}

// ---------- Решения ----------
function fork315(q,pick,alts){
 try{if(typeof put306==='function')put306('career315',{k:'career315|'+q.t0+'|'+q.why+'|'+fin315(q.again),pick:{c:pick,why:q.why,inj:q.name||'',p:s.job?.professionId||rs315()?.past?.pid||''},alt:alts.map(c=>({c})),by:'player',w:4});}catch(e){console.error(e);}
}
function alts315(q,pick){
 const k=q.k,body=body315(k),list=[];
 if(q.why==='inj')list.push('ret');else if(q.why==='age')list.push('stay');
 if(body&&teachPid315(K315(k)))list.push('teach');
 list.push('change');
 return list.filter(c=>c!==pick);
}
function pickRet315(q,p){
 const st=st315(),t=tick315(),age=s.age;
 const ok=h315('ret|'+q.t0+'|'+q.why)<p;
 const chr=q.why==='inj'&&h315('chr|'+q.t0)<chronicChance315(ok,q.sev,age,K315(q.k));
 st.plan={kind:q.why==='age'?'stay':'return',due:due315(q,t),ok,chr,part:injury315Part[q.name]||'knee',jk:q.jk,k:q.k,sev:q.sev||0,t0:q.t0};
 fork315(q,q.why==='age'?'stay':'ret',alts315(q,q.why==='age'?'stay':'ret'));
}
// Поиск работы 299 по направлению (решение игрока — включаем, даже если поиск уже шёл по другому).
function search315(field){
 const x=path16();
 const v={...(x.view||{}),country:s.country,field,format:'near',page:0};
 for(const k of ['fte28','contract45','experience45','documents45'])if(k in v)v[k]='all';
 x.search=true;x.searchView78=v;x.searchTouched305=true;if(s.jobSearch)s.jobSearch.enabled=true;
 x.view={...(x.view||{}),field,page:0};
}
// Бывшие коллеги зовут вести группы: приглашение на собеседование по формуле вакансии своего города (как входящее 297).
function teachOffer315(K,pid,ex,q){
 if(typeof market297!=='function'||typeof finish297!=='function'||typeof eligible297!=='function')return false;
 const P=profession16(pid);if(!P)return false;
 const t=tick315(),city=residenceCity();
 const list=calm315(()=>market297(P.field,'near')).filter(v=>v&&v.profession===pid&&!v.entry45&&!v.campus31);
 const order=[...list.filter(v=>(v.fraction28??1)===1),...list.filter(v=>(v.fraction28??1)!==1)];
 let v=null;
 for(const w of order){const x={...w,city};if(x.experience45)x.experience45=0;if(calm315(()=>eligible297(x))){v=x;break;}}
 if(!v)return false;
 if(pid==='tutor'&&K.teachTitle)v.title=K.teachTitle;
 const C=injury315Cfg.teach,y=ex/12;
 let S=v.salary*(1+Math.min(C.pay[1],C.pay[0]*y));
 try{const b=band27524Of(fakeJob297(s.job||{},pid,v.city,v.area),baseRankOf27524(P),P);if(b&&b.max>=b.min&&b.min>0)S=Math.min(Math.max(S,b.min),b.max);}catch(e){}
 v.salary=Math.max(1,Math.round(S));v.salaryFull28=Math.round(v.salary/(v.fraction28||1));
 const cur=typeof curPay297==='function'?curPay297():null;
 const old=s.job?.title||rs315()?.past?.title||'';
 v=calm315(()=>finish297(v,{kind:'field',reason:'',change:'«'+v.title+'»'+(old?' вместо «'+old+'»':'')+' — опыт пригодится',cur,rank:typeof baseRankOf27524==='function'?baseRankOf27524(P):1,from:null},'teach315-'+q.t0));
 v.source=W315(q.k).team==='В команде'?'Зовут бывшие товарищи по команде':'Зовут бывшие коллеги';
 if(v.inbound297){v.inbound297.src='colleague';v.inbound297.teach315=q.k;}
 const x=path16();
 const p=Math.min(C.p[2],C.p[0]+C.p[1]*y);
 x.jobApplications.push({id:id16('inbound'),vacancy:v,status:'interview',probability:p,interviewRoll:h315('call|'+q.t0),expires:t+6,teach315:1});
 return true;
}
function leavePlan315(st,q,t){
 if(!s.job||jk315()!==q.jk)return null;
 st.plan={kind:'leave',due:due315(q,t),jk:q.jk,k:q.k,t0:q.t0};
 return st.plan;
}
function pickTeach315(q,pid){
 const st=st315(),t=tick315(),K=K315(q.k),W=W315(q.k),T=injury315T;
 const ex=exp315(s.job?.professionId||st.past?.pid||'');
 let call=false;
 if(ex>=injury315Cfg.teach.exp)try{call=teachOffer315(K,pid,ex,q);}catch(e){console.error(e);call=false;}
 const f=profession16(pid)?.field||'education';
 if(!call)search315(f);
 const P=q.why==='over'?null:leavePlan315(st,q,t);
 if(P)rec315(W.leave,fill315(q.k==='heavy'?T.rec.leaveHeavy:T.rec.leave,{to:W.to,month:month315s(P.due)})+(call?T.rec.call:fill315(T.rec.search,{field:field315s(f)})),'Работа',true);
 fork315(q,'teach',alts315(q,'teach'));
}
function pickChange315(q,field){
 const st=st315(),t=tick315(),W=W315(q.k),T=injury315T;
 search315(field);
 const P=q.why==='over'?null:leavePlan315(st,q,t);
 if(P)rec315(W.leave,fill315(q.k==='heavy'?T.rec.leaveHeavy:T.rec.leave,{to:W.to,month:month315s(P.due)})+fill315(T.rec.search,{field:field315s(field)}),'Работа',true);
 fork315(q,'change',alts315(q,'change'));
 try{if(typeof openPath16==='function')openPath16('jobs');}catch(e){console.error(e);}
}
function pickPause315(q,at){
 const st=st315();
 st.next={t:at,q:{why:q.why,t0:q.t0,k:q.k,jk:q.jk,sev:q.sev,name:q.name,left:q.left,again:fin315(q.again)+1}};
}
function pickLeave315(q){
 const t=tick315();let A=null;
 try{if(typeof ask302==='function'&&ask302('leave',0,3))A=s.hours302?.ask;}catch(e){console.error(e);}
 // Ответ уже решён броском 302: согласятся — развилка вернётся после отпуска, нет — с ответом руководителя.
 let at=t+1;
 if(A&&A.kind==='leave'){const d=typeof due302==='function'?due302(A):A.due;at=A.out==='yes'?d+A.n:d;}
 pickPause315(q,Math.max(t+1,at));
}
function pickLater315(q){fork315(q,'later',alts315(q,'later'));}

// ---------- Прогноз и пособие ----------
if(B315.contractEnds27530)contractEnds27530=function(...args){return B315.contractEnds27530.apply(this,args)||ends315();};
if(B315.lossReason283)lossReason283=function(since,...rest){
 try{
  const e=typeof employment283==='function'?employment283().filter(e=>e&&Number.isFinite(e.end)&&e.end>=since).at(-1):null;
  // Прогноз считает месяц без работы, убрав её на время расчёта (withoutJob27530): срок плана — тоже «не по своей воле».
  const P=s?.injury315?.plan;
  if(!e&&(ends315()||!s.job&&P&&(P.kind==='leave'||!P.ok)&&s.clock.ticks>=P.due))return 'fired';
 }catch(err){console.error(err);}
 return B315.lossReason283.call(this,since,...rest);
};
if(B315.forecast27514)forecast27514=function(...args){
 const out=B315.forecast27514.apply(this,args);
 try{
  const P=s?.injury315?.plan;
  if(P&&s.job&&(P.kind==='leave'||!P.ok)&&jk315()===P.jk)for(const row of out)if(row.tick===Math.max(P.due,s.clock.ticks+1)){row.notes?.push('конец работы');break;}
 }catch(e){console.error(e);}
 return out;
};
try{if(typeof lost305!=='undefined'&&lost305 instanceof Set)lost305.add('injury315');}catch(e){}
// Индексация 294 в прогнозе: работа, которая по плану 315 кончится в месяц due, после него не дорожает (иначе пособие
// 283 в прогнозе считалось от проиндексированной зарплаты, которой уже нет).
if(typeof salarySim294==='function'){
 const b=salarySim294;
 salarySim294=function(j,t,...rest){
  try{
   const P=s?.injury315?.plan;
   if(P&&j&&j===s.job&&(P.kind==='leave'||!P.ok)&&jk315(j)===P.jk&&t>=P.due)return b.call(this,j,P.due-1,...rest);
  }catch(e){console.error(e);}
  return b.call(this,j,t,...rest);
 };
}
const titles315=new Set(Object.values(injury315Words).map(w=>w.end));
if(B315.mustFree277)mustFree277=function(title,...args){return titles315.has(String(title))||B315.mustFree277.call(this,title,...args);};

// ---------- Закрытая группа профессий, место педагога ----------
// После «Сцена позади» (не вышло, возраст, ушли сами) в эту группу герой больше не нанимается: вакансии — серые с
// причиной (руками, фоновый поиск 299, входящие 297 — все через jobEligibility16).
if(B315.jobEligibility16)jobEligibility16=function(v,...rest){
 const r=B315.jobEligibility16.call(this,v,...rest);
 try{
  const c=s?.injury315?.closed;
  if(c&&r&&Array.isArray(r.why)&&v&&kindOf315(v.profession)===c.k&&!r.why.includes(injury315T.why.closed))r.why.push(injury315T.why.closed);
 }catch(e){console.error(e);}
 return r;
};
// Место из приглашения «Стать педагогом»: отметка на работе — лестница повышений своя («Старший педагог по танцу»).
if(B315.startJob16)startJob16=function(id,...args){
 let k=null;try{k=(path16().jobApplications||[]).find(a=>a.id===id)?.vacancy?.inbound297?.teach315||null;}catch(e){k=null;}
 const out=B315.startJob16.call(this,id,...args);
 try{if(k&&s?.job&&injury315Ladder[k])s.job.teach315=k;}catch(e){console.error(e);}
 return out;
};
if(B315.ladderTitle27524)ladderTitle27524=function(j,r,...rest){
 try{const L=j?.teach315&&injury315Ladder[j.teach315];if(L&&L[r-2])return L[r-2];}catch(e){}
 return B315.ladderTitle27524.call(this,j,r,...rest);
};

// ---------- Мысли (277.1) ----------
const srcs315=['stage315','pain315'];
function thoughtCands315(){
 const st=rs315(),t=tick315(),out=[];if(!st||s.age<18)return out;
 const add=(src,sub,make)=>out.push({src,key:src+':'+sub,w:1,make:()=>({...make(),sub})});
 const P=st.past,TH=injury315Thoughts;
 if(P&&body315(P.k)&&TH.stage[P.k]&&!jobKind315()&&t-P.end>=injury315Cfg.stage[0]&&t-P.end<=injury315Cfg.stage[1])
  add('stage315','stage',()=>({text:TH.stage[P.k],k:P.k}));
 if(st.chronic&&!s.health25?.routine){const part=injury315Parts[st.chronic.part]||injury315Parts.knee;add('pain315','pain',()=>({text:fill315(TH.pain,{part:part.th})}));}
 return out;
}
function acts315(cur){
 const B=injury315Thoughts.btn,out=[];
 try{
  if(cur.src==='stage315'){
   if(typeof hobbyMenu==='function')out.push({label:B.move,fn:()=>hobbyMenu()});
   const K=K315(cur.k),tp=teachPid315(K);
   if(tp&&s.job?.professionId!==tp&&typeof openPath16==='function'&&s.age<67)out.push({label:cur.k==='sport'?B.coach:B.teach,fn:()=>{const x=path16();x.view={...(x.view||{}),field:profession16(tp).field,page:0};openPath16('jobs');}});
  }else if(cur.src==='pain315'){
   if(rs315()?.chronic)out.push({label:B.doc,fn:()=>chronicMenu315()});
  }
 }catch(e){console.error(e);}
 return out;
}
function still315(cur){
 const st=rs315(),t=tick315();if(!st)return false;
 if(cur.src==='stage315'){const P=st.past;return !!P&&!jobKind315()&&t-P.end<=injury315Cfg.stage[1];}
 if(cur.src==='pain315')return !!st.chronic&&!s.health25?.routine;
 return false;
}
if(B315.candidateList2771)candidateList2771=function(...args){
 const out=B315.candidateList2771.apply(this,args);
 try{if(Array.isArray(out)&&s&&!s.dead&&rs315())out.push(...thoughtCands315().filter(c=>{try{return acts315({...c.make(),src:c.src,key:c.key}).length>0;}catch(e){return false;}}));}catch(e){console.error(e);}
 return out;
};
if(B315.still2771)still2771=function(cur,...a){
 if(!srcs315.includes(cur?.src))return B315.still2771.call(this,cur,...a);
 try{return still315(cur);}catch(e){return true;}
};
if(B315.acts2771)acts2771=function(cur,...a){
 if(!srcs315.includes(cur?.src))return B315.acts2771.call(this,cur,...a);
 return acts315(cur);
};

// ---------- Месяц ----------
monthlyFinance=function(...args){
 try{if(s&&!s.dead&&s.clock)begin315();}catch(e){window.__err315=String(e&&e.stack||e);console.error(e);}
 return B315.monthlyFinance.apply(this,args);
};
autonomousMonth=function(...args){
 const out=B315.autonomousMonth.apply(this,args);
 try{month315();}catch(e){window.__err315=String(e&&e.stack||e);console.error(e);}
 return out;
};

// ---------- Продолжение жизни (274) ----------
// Новый герой — с чистого листа: первый месяц только снимок.
if(B315.transformLife274)transformLife274=function(F,...rest){
 const out=B315.transformLife274.call(this,F,...rest);
 try{if(F)delete F.injury315;}catch(e){console.error(e);}
 return out;
};
