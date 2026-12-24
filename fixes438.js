'use strict';
/* 438 «Черты, которые молчат, и профессия партнёра» (числа и тексты — fixes438-data.js).
   1. Черты 277.2.1 — Активный (trait-48), Застенчивый (49), Романтичный (50), Властный (51) — в каталоге характеров 43
      только новым людям (у тех, кто уже есть, черты хранятся и не меняются); их ключи trait2772 (по одному знаку на ключ),
      пары 275.65 (Домосед ↔ Активный, Харизматичный ↔ Застенчивый), детские реплики 275.41, карточки. Черты, которые на
      числа героя не влияли («Пока только характер»), — Принципиальный (сдержанное и нарушенное слово 275.86), Бунтарь
      (взрослым жить у родителей), Консервативный (поездки, переезд в другую страну); перфекционист — сданный проект
      порой кажется провалом. Сцены близких — через pushScene2772: партнёр-романтик («давно никуда не ходили»), властный
      партнёр («я уже договорился»; «Поговорить» — шанс chance436, число на кнопке = исход), активный партнёр (поход).
      Мысли 277.1: застенчивый герой (позвать знакомого), консервативный герой после переезда в другую страну.
   2. Профессия партнёра после переезда в другую страну (275.78 jobPlan27578): лицензируемая профессия (допуск 275.6/295,
      признание 310) — сначала допуск, пока его нет — работа не по профессии (ниже зарплата); язык работы новой страны,
      которого не хватает, удлиняет поиск. Месяц, прогноз и строка карточки — одна функция stage438 по тику.
   Под navigator.webdriver ход жизни меняется только с window.__fix438On (без флага s побайтово). Отрисовка не пишет в s,
   случайные числа игры не тратятся, верхних let/var нет. */
const B438={};
for(const k of ['healthCeiling259','spark316','odds299','persuade27586','commitPersuade86','finishTask','autonomousMonth','log',
 'candidateList2771','still2771','acts2771','personSections42','jobPlan27578','jobText27578','joinMate27578','jobDue27578',
 'jobBack27578','partnerIncome54'])if(typeof window[k]==='function')B438[k]=window[k];
function on438(){try{return typeof navigator!=='undefined'&&navigator.webdriver?!!window.__fix438On:true;}catch(e){return true;}}
function t438(){return s&&s.clock&&Number.isFinite(s.clock.ticks)?s.clock.ticks:0;}
function h438(k){return typeof h2752==='function'?h2752('438|'+k):.5;}
function tr438(p,k){try{return typeof trait2772==='function'?trait2772(p,k):0;}catch(e){return 0;}}
function has438(p,id){try{return typeof has2772==='function'&&has2772(p,id);}catch(e){return false;}}
function pick438(list,key){if(!Array.isArray(list)||!list.length)return '';return list[Math.min(list.length-1,Math.floor(h438(key)*list.length))];}
function name438(p){try{const g=typeof given27536==='function'?given27536(p):'';return g||String(p?.name||'').split(' ')[0]||'';}catch(e){return p?.name||'';}}
function fill438(t,o={}){
 const p=o.p||null,fem=p?p.gender==='f':false;
 return String(t||'').replace(/<([^|>]*)\|([^>]*)>/g,(_,m,f)=>fem?f:m).replace(/\{N\}/g,p?name438(p):'')
  .replace(/\{X\}/g,o.X??'').replace(/\{K\}/g,o.K??'');
}
function away438(T){try{return typeof heroAway416==='function'&&!!heroAway416(T);}catch(e){return false;}}
function retired438(P){try{return typeof retired27578==='function'&&retired27578(P);}catch(e){return false;}}
function mood438(d){if(d&&s)s.mood=clamp((s.mood||0)+d);}
function st438(){
 if(!s)return null;
 s.fix438??={v:438,t0:t438(),out:t438(),idle:-99,rebel:-99,cc:s.country,cons:null,dt:{},boss:{}};
 const z=s.fix438;z.dt??={};z.boss??={};return z;
}

// ======================= 1. Каталог и таблицы черт =======================
// Решение — при загрузке страницы (под webdriver — по флагу): новые черты выдаются только с этой сборкой.
const live438=on438();
if(live438){
 try{
  for(const r of T438.traits)if(!characterCatalog43.some(x=>x.id===r.id))characterCatalog43.push({id:r.id,name:r.name,quotes:[...r.quotes]});
  for(const [k,v] of Object.entries(cfg438.keys))traitKeys2772[k]??={type:v.type,lim:v.lim};
  for(const [id,m] of Object.entries(cfg438.fx))for(const [k,v] of Object.entries(m))(traitFx2772[id]??={})[k]=v;
  Object.assign(traitCard2772,T438.card);
  Object.assign(traitWhy2772,T438.why);
  if(typeof childQuotes27541==='object')for(const [id,q] of Object.entries(T438.kid))childQuotes27541[id]??=q;
  if(typeof opposedMore27565!=='undefined')for(const pr of cfg438.opposed)if(!opposedMore27565.some(x=>x.includes(pr[0])&&x.includes(pr[1])))opposedMore27565.push([...pr]);
  if(typeof mixPairs27565!=='undefined')for(const r of T438.mix)if(!mixPairs27565.some(x=>x.a===r.a&&x.b===r.b)){
   mixPairs27565.push({...r});if(typeof mixMap27565!=='undefined')mixMap27565.set([r.a,r.b].sort().join('|'),r);
  }
  if(typeof T316==='object'&&T316.factor)T316.factor.shy438=['',T438.factor];
  if(typeof sceneText2772==='object')for(const [k,v] of Object.entries(T438.sc))sceneText2772[k]??=v;
 }catch(e){console.error(e);}
}

// ======================= 2. Эффекты черт героя =======================
// Активный: потолок здоровья чуть выше (как форма, без отдельной формулы).
if(B438.healthCeiling259)healthCeiling259=function(...a){
 const v=B438.healthCeiling259.apply(this,a);
 if(!on438()||!s||a.length&&a[0]&&a[0]!==s)return v;
 const d=tr438(s,'active.fit');return d&&Number.isFinite(v)?Math.min(100,v+d):v;
};
// Застенчивый: шанс взаимной симпатии ниже (строка «Помогает / Мешает» — «вы стесняетесь»).
if(B438.spark316)spark316=function(p,...a){
 const r=B438.spark316.call(this,p,...a);
 if(!on438()||!r||!Number.isFinite(r.p))return r;
 const d=tr438(s,'shy.spark');if(!d)return r;
 const C=typeof C316==='object'?C316.spark:{min:0,max:1};
 const np=Math.round(Math.max(C.min??0,Math.min(C.max??1,r.p+d))*1e4)/1e4;
 return {...r,p:np,f:[...(r.f||[]),['shy438',d]]};
};
// Застенчивый: собеседование — та же функция для подсказки и броска отклика (jobs299).
if(B438.odds299)odds299=function(...a){
 const r=B438.odds299.apply(this,a);
 if(!on438()||!r||!Number.isFinite(r.interview))return r;
 const d=tr438(s,'shy.interview');if(!d)return r;
 const pi=Math.max(.05,r.interview*(1+d));
 return {...r,interview:pi,total:r.resume*pi};
};
// Властный: уговорить партнёра или своего ребёнка легче (число на кнопке = исход), но напряжение остаётся.
function bossTarget438(p){
 try{if(!p||p.id==='player')return false;const P=typeof currentPartner==='function'?currentPartner():null;
  return !!(P&&P.id===p.id)||typeof ownChild53==='function'&&ownChild53(p);}catch(e){return false;}
}
if(B438.persuade27586){
 persuade27586=function(p,what,o){
  const r=B438.persuade27586.call(this,p,what,o);
  if(!on438()||!r||!bossTarget438(p))return r;
  const k=tr438(s,'boss.persuade');if(!(k>1))return r;
  const y=Math.min(.95,r.yes*k),c=r.yes<1?r.comp*(1-y)/(1-r.yes):0,no=Math.max(0,1-y-c);
  const R=x=>Math.round(x*1e4)/1e4;
  return {...r,yes:R(y),comp:R(c),no:R(no),out:r.r<y?'yes':r.r<y+c?'comp':'no',boss438:true};
 };
 window.persuade27586=persuade27586;
}
if(B438.commitPersuade86){
 commitPersuade86=function(p,res,...a){
  const out=B438.commitPersuade86.call(this,p,res,...a);
  try{if(on438()&&res&&res.boss438&&p&&res.out!=='no'){const d=tr438(s,'boss.strain');if(d>0)rel(p,{strain:d});}}catch(e){console.error(e);}
  return out;
 };
 window.commitPersuade27586=commitPersuade86;
}
// Принципиальный: сдержанное слово радует, нарушенное — ранит (275.86 «Слово сдержано / не сдержано · Имя»).
if(B438.log)log=function(title,...a){
 const out=B438.log.call(this,title,...a);
 try{
  if(on438()&&s&&!s.dead&&typeof title==='string'){
   if(/^Слово сдержано · /.test(title))mood438(tr438(s,'principle.kept'));
   else if(/^Слово не сдержано · /.test(title))mood438(tr438(s,'principle.broken'));
  }
 }catch(e){console.error(e);}
 return out;
};
function romantic438(t){
 try{const m=typeof meetingKinds53==='object'?meetingKinds53[t.meeting53]:null;return !!(m&&(m.romantic||m.couple));}catch(e){return false;}
}
function perfLog438(t){
 const X=String(t.projectTitle||'').split(' · ')[0];
 const ctx=typeof ctx277!=='undefined'&&Array.isArray(ctx277)?ctx277:null;
 if(ctx)ctx.push('fix438');
 try{log(T438.perfTitle,fill438(pick438(T438.perfText,'perf|'+t.id),{X}),'Работа');}
 finally{if(ctx){const i=ctx.lastIndexOf('fix438');if(i>=0)ctx.splice(i,1);}}
}
if(B438.finishTask)finishTask=function(t,...a){
 const mine=on438()&&s&&t&&(t.kind==='meeting53'||t.kind==='overtime'&&t.projectTitle||cfg438.outKinds.includes(t.kind));
 const live=mine&&!['cancelled','paused','completed'].includes(t.state);
 const out=B438.finishTask.call(this,t,...a);
 try{
  if(live&&t.state==='completed'&&!s.dead){
   const z=st438(),T=t438();
   if(cfg438.outKinds.includes(t.kind)&&!(t.kind==='meeting53'&&['home','benefits'].includes(t.meeting53)))z.out=T;
   if(t.kind==='meeting53'&&romantic438(t)){
    if(t.person53)z.dt[t.person53]=T;
    mood438(tr438(s,'date.mood'));
   }
   if(t.kind==='overtime'&&t.projectTitle){
    const d=tr438(s,'perf.fail');
    if(d<0&&h438('perf|'+t.id)<cfg438.perf.p){mood438(d);perfLog438(t);}
   }
  }
 }catch(e){console.error(e);}
 return out;
};

// ======================= 3. Месяц: фон черт и сцены близких =======================
function partner438(){
 try{const P=typeof currentPartner==='function'?currentPartner():null;
  if(!P||!P.alive||P.age<18)return null;
  const home=P.cohabit||(typeof livesWith75==='function'&&livesWith75(P));return home?P:null;}catch(e){return null;}
}
function scenes438(z,T){
 if(typeof canScene2772!=='function'||typeof pushScene2772!=='function')return;
 if(away438(T))return;
 const P=partner438();if(!P)return;
 const S=cfg438.scene,f=typeof sceneFreq2772==='function'?sceneFreq2772():1,st=typeof traits2772==='function'?traits2772():{kinds:{}};
 if(has438(P,'trait-50')&&T-(z.dt[P.id]??z.t0)>=S.romantic.months&&h438('rom|'+T)<S.romantic.p*f&&canScene2772('romantic',P)){pushScene2772('romantic',P);return;}
 if(has438(P,'trait-51')&&T>=(z.boss[P.id]??-99)&&T-(st.kinds.bossy??-99)>=S.bossy.gap&&h438('boss|'+T)<S.bossy.p*f&&canScene2772('bossy',P)){pushScene2772('bossy',P);return;}
 if(has438(P,'trait-48')&&!has438(s,'trait-48')&&T-(st.kinds.active??-99)>=S.active.gap&&h438('act|'+T)<S.active.p*f&&canScene2772('active',P)){pushScene2772('active',P);return;}
}
function month438(){
 const fresh=!s.fix438,z=st438(),T=t438();
 if(fresh)return; // первый месяц — снимок: задним числом ничего
 const away=away438(T);if(away)z.out=T; // не дома (поездка, служба, лечение) — не «сидит дома»
 // Активный: долго без выходов из дома — настроение.
 const idle=tr438(s,'active.idle');
 if(idle<0&&s.age>=16&&T-(z.out??T)>=cfg438.idle.months&&T-(z.idle??-99)>=cfg438.idle.every){z.idle=T;mood438(idle);}
 // Бунтарь: взрослым жить у родителей тяжело.
 const reb=tr438(s,'rebel.home');
 if(reb<0&&!away&&s.age>=cfg438.rebel.age&&s.housing?.mode==='parents'&&T-(z.rebel??-99)>=cfg438.rebel.every){z.rebel=T;mood438(reb);}
 // Консервативный: переезд в другую страну.
 if(z.cc!==s.country){
  const d=tr438(s,'conserve.move');
  if(d<0&&s.age>=16&&s.country!==(s.birthCountry||null)){mood438(d);z.cons=T;} // возвращение на родину — не чужая страна
  z.cc=s.country;
 }
 if(s.age>=18)scenes438(z,T);
}
if(B438.autonomousMonth)autonomousMonth=function(...a){
 const out=B438.autonomousMonth.apply(this,a);
 try{if(on438()&&s&&!s.dead)month438();}catch(e){console.error(e);}
 return out;
};
// Сцены (виды romantic2772, bossy2772, active2772 — окно открывает traits2772-win.js, классы — director277-data.js).
function bossOdds438(P){
 const S=cfg438.scene.boss,I=P.inner||{};
 return Math.max(S.min,Math.min(S.max,S.base+((I.trust??50)-50)/S.trust-(I.strain??0)/S.strain));
}
if(typeof scenes2772==='object'){
 scenes2772.romantic=function(q,p,T){
  const P=partner438();if(!P||P.id!==p.id||away438(t438()))return null;
  return {title:fill2772(T.title,{p}),text:fill2772(T.text,{p}),opts:[
   {label:T.opts[0],hint:T.hint[0],fn:()=>{rel(p,{affection:2});st438().dt[p.id]=t438();if(typeof meetingsMenu53==='function')setTimeout(()=>{try{meetingsMenu53(p.id);}catch(e){console.error(e);}},0);}},
   {label:T.opts[1],hint:T.hint[1],fn:()=>{st438().dt[p.id]=t438()-3;}},
   {label:T.opts[2],hint:T.hint[2],fn:()=>{quarrel2772(p,{strain:2,trust:-1});st438().dt[p.id]=t438();remember(p,fill2772(T.mem,{p}));}}
  ]};
 };
 scenes2772.bossy=function(q,p,T){
  const P=partner438();if(!P||P.id!==p.id||away438(t438()))return null;
  const c=typeof chance436==='function'?chance436('438|boss|'+p.id+'|'+q.t,bossOdds438(p)):{ok:h438('boss|ok|'+p.id+'|'+q.t)<bossOdds438(p),pct:Math.round(bossOdds438(p)*100)+'%',say:w=>w+' — '+Math.round(bossOdds438(p)*100)+'%'};
  return {title:fill2772(T.title,{p}),text:fill2772(T.text,{p}),opts:[
   {label:T.opts[0],hint:T.hint[0],fn:()=>{mood438(-1);rel(p,{trust:-1});}},
   {label:T.opts[1],hint:c.say(T.word)+' · '+T.hint[1],extra:{noTry351:true},fn:()=>{
    if(c.ok){rel(p,{strain:-2});st438().boss[p.id]=t438()+cfg438.scene.bossy.calm;remember(p,fill2772(T.yes,{p}));}
    else{quarrel2772(p,{strain:3});remember(p,fill2772(T.no,{p}));}
   }},
   {label:T.opts[2],hint:T.hint[2],fn:()=>{quarrel2772(p,{strain:3});}}
  ]};
 };
 scenes2772.active=function(q,p,T){
  const P=partner438();if(!P||P.id!==p.id||away438(t438()))return null;
  return {title:fill2772(T.title,{p}),text:fill2772(T.text,{p}),opts:[
   {label:T.opts[0],hint:T.hint[0],fn:()=>{mood438(2);if(s.clock)s.clock.fatigue=clamp((s.clock.fatigue||0)+4);rel(p,{affection:2});st438().out=t438();}},
   {label:T.opts[1],hint:T.hint[1],fn:()=>{}},
   {label:T.opts[2],hint:T.hint[2],fn:()=>{quarrel2772(p,{strain:1});}}
  ]};
 };
}

// ======================= 4. Мысли 277.1 =======================
function contact438(p){
 try{if(typeof contactTick27527==='function'){const v=contactTick27527(p);if(Number.isFinite(v))return v;}}catch(e){}
 return Number.isFinite(p.contactTick05)?p.contactTick05:-99;
}
function shyPeople438(){
 if(!s||s.age<16||tr438(s,'shy.spark')>=0)return [];
 const T=t438(),city=typeof residenceCity==='function'?residenceCity():null;
 return (s.people||[]).filter(p=>p&&p.alive&&p.id!=='player'&&p.age>=14&&['Друг','Знакомый'].includes(p.role)&&p.country===s.country&&(!p.city18||p.city18===city)
  &&!(typeof archived27527==='function'&&archived27527(p))&&T-contact438(p)>=cfg438.thought.shyMonths);
}
function homePerson438(){
 const z=s?.fix438;if(!z||!z.cons)return null;
 const d=t438()-z.cons,[a,b]=cfg438.thought.consMonths;if(d<a||d>b)return null;
 return (s.people||[]).find(p=>p&&p.alive&&p.id!=='player'&&['Мать','Отец','Брат','Сестра'].includes(p.role)&&p.country!==s.country)||null;
}
if(B438.candidateList2771)candidateList2771=function(...a){
 const out=B438.candidateList2771.apply(this,a);
 try{
  if(Array.isArray(out)&&on438()&&s&&!s.dead){
   const T=t438(),ppl=shyPeople438();
   if(ppl.length){const p=ppl[Math.floor(h438('shyWho|'+T)*ppl.length)];
    out.push({src:'shy438',key:'shy438:'+p.id,w:1,make:()=>({text:fill438(pick438(T438.th.shy,'shy|'+p.id+'|'+T),{p}),pid:p.id})});}
   const h=homePerson438();
   if(h)out.push({src:'cons438',key:'cons438',w:1,make:()=>({text:pick438(T438.th.cons,'cons|'+T),pid:h.id})});
  }
 }catch(e){console.error(e);}
 return out;
};
if(B438.still2771)still2771=function(cur,...a){
 if(cur?.src!=='shy438'&&cur?.src!=='cons438')return B438.still2771.call(this,cur,...a);
 try{const p=(s.people||[]).find(x=>x&&x.id===cur.pid);if(!p||!p.alive)return false;
  return cur.src==='shy438'?t438()-contact438(p)>=1:!!homePerson438();}catch(e){return false;}
};
if(B438.acts2771)acts2771=function(cur,...a){
 if(cur?.src!=='shy438'&&cur?.src!=='cons438')return B438.acts2771.call(this,cur,...a);
 const p=(s.people||[]).find(x=>x&&x.id===cur.pid);
 if(!p||!p.alive||typeof meetingsMenu53!=='function')return [];
 return [{label:fill438(cur.src==='cons438'?T438.th.consBtn:T438.th.shyBtn,{p}),fn:()=>{try{if(typeof answered27536==='function')answered27536(cur);}catch(e){}meetingsMenu53(p.id);}}];
};

// ======================= 5. Профессия партнёра после переезда =======================
// Ступень языка партнёра: родной — 5; записанные уровни (languages54, lang310); английский — по зерну; остальные — 0.
function mateLang438(P,lang,from){
 if(!lang)return 5;
 const home=P.birthCountry||from||P.country;
 try{if(typeof country16==='object'&&country16[home]&&country16[home][0]===lang)return 5;}catch(e){}
 let best=0;
 for(const src of [P.languages54,P.lang310,P.languages])if(src&&typeof src==='object'){const v=Number(src[lang])||0;if(v>best)best=v;}
 if(lang==='en'&&!best){const [a,b]=cfg438.mate.en;best=a+Math.min(b-a,Math.floor(h438('en|'+P.id)*(b-a+1)));}
 return Math.min(5,best);
}
function workLangs438(cc,city){
 try{const l=typeof cityWorkLanguages27912==='function'?cityWorkLanguages27912(cc,city):null;if(l&&l.length)return l.filter(Boolean);}catch(e){}
 try{return [country16[cc][0]];}catch(e){return [];}
}
function licensed438(pid,cc,P){
 if(!pid)return false;
 if(P&&(cc===P.birthCountry||(P.lic438||[]).includes(cc)))return false; // родина или страна, где уже работал(а) по профессии
 try{const p=typeof profession16==='function'?profession16(pid):null;if(p&&p.license)return true;}catch(e){}
 try{if(typeof entry295==='function'&&entry295(pid,cc)?.lic)return true;}catch(e){}
 try{if(typeof emigr310Cfg==='object'&&(emigr310Cfg.regProfs||[]).includes(pid))return true;}catch(e){}
 return false;
}
// План: base — прежний jobPlan27578; сверху — допуск и язык (только переезд в другую страну и не «сохранит работу»).
function matePlan438(P,d,base){
 if(!base||base.keep||!d||d.country===P.country)return base;
 const job=P.bio27?.job||P.agency55?.job;if(!job)return base;
 const M=cfg438.mate,pid=job.profession||null,prof=pid&&typeof profession16==='function'?profession16(pid):null;
 const key=P.id+'|'+d.country+'|'+d.city;
 const langs=workLangs438(d.country,d.city);
 let lvl=0,lang=langs[0]||null;
 for(const l of langs){const v=mateLang438(P,l,P.country);if(v>lvl){lvl=v;lang=l;}}
 const need=Number.isFinite(prof?.language)?prof.language:job.legacy?2:M.need;
 const gap=Math.max(0,need-lvl),lic=licensed438(pid,d.country,P);
 if(!lic&&!gap)return base;
 const licM=lic?M.lic[0]+Math.min(M.lic[1]-M.lic[0],Math.floor(h438('lic|'+key)*(M.lic[1]-M.lic[0]+1))):0;
 const full=base.months+licM+gap*M.perLevel;
 const side=full-base.months>M.sideAfter;
 return {...base,full,side,lic,gap,lang};
}
if(B438.jobPlan27578)jobPlan27578=function(P,d,...a){
 const base=B438.jobPlan27578.call(this,P,d,...a);
 if(!on438())return base;
 try{return matePlan438(P,d,base);}catch(e){console.error(e);return base;}
};
function profTitle438(job){return String(job?.title||'');}
function langName438(l){try{return String(lang16[l]||l||'').toLowerCase();}catch(e){return String(l||'');}}
if(B438.jobText27578)jobText27578=function(P,d,...a){
 const base=B438.jobText27578.call(this,P,d,...a);
 try{
  if(!on438())return base;
  const j=jobPlan27578(P,d);if(!j||j.keep||j.full==null)return base;
  const job=P.bio27?.job||P.agency55?.job,X=profTitle438(job);
  return fill438(j.lic?T438.mate.text:T438.mate.textLang,{p:P,X,K:j.full});
 }catch(e){console.error(e);return base;}
};
function sideJob438(job){
 const M=cfg438.mate;
 return {profession:null,title:T438.mate.side,incomeRatio:Math.max(M.side.floor,(Number(job?.incomeRatio)||.8)*M.side.mul),months:0,side438:true};
}
// Переезд с живой записью 438: внутри страны записи — запись едет как есть; в другую страну — план заново от настоящей
// профессии (j.job), а не от работы не по профессии.
function slots438(P,j){return (j&&(j.slots||[]).length)?j.slots:(P.agency55?['agency55']:[]);}
if(B438.joinMate27578)joinMate27578=function(P,...a){
 if(!on438()||!P)return B438.joinMate27578.call(this,P,...a);
 const old=P.job27578&&P.job27578.full438!=null?P.job27578:null;
 const T=t438();
 if(old&&old.cc===s.country){
  const sl=slots438(P,old),jobs=sl.map(k=>[k,P[k]?P[k].job:undefined]),occ=P.occupation;
  for(const k of sl)if(P[k])P[k].job=null;delete P.job27578;
  try{return B438.joinMate27578.call(this,P,...a);}finally{for(const [k,v] of jobs)if(P[k])P[k].job=v;P.occupation=occ;P.job27578=old;}
 }
 if(old){for(const k of slots438(P,old))if(P[k])P[k].job={...old.job};P.occupation=old.job.title||P.occupation;delete P.job27578;}
 const from=P.country,cur=P.bio27?.job||P.agency55?.job;
 if(!old&&cur&&cur.profession&&!cur.side438&&!retired438(P)){P.lic438=[...new Set([...(P.lic438||[]),from])];}
 let plan=null;try{plan=jobPlan27578(P,{country:s.country,city:typeof residenceCity==='function'?residenceCity():null});}catch(e){}
 const out=B438.joinMate27578.call(this,P,...a);
 try{
  const j=P.job27578;
  if(j&&plan&&!plan.keep&&plan.full!=null&&from!==s.country&&j.full438==null){
   j.full438=T+plan.full;j.lic438=!!plan.lic;j.gap438=plan.gap||0;j.lang438=plan.lang||null;
   if(plan.side)j.side438=sideJob438(j.job);
   if(out&&typeof out==='object')out.months=plan.full;
  }
 }catch(e){console.error(e);}
 return out;
};
// Где сейчас партнёр по плану 438 (по тику, без записи): 'wait' — ищет, 'side' — не по профессии, 'full' — своя работа.
function stage438(j,T){
 if(!j||j.full438==null)return null;
 if(T>=j.full438)return 'full';
 if(T>=j.at)return j.side438?'side':'wait';
 return 'wait';
}
function jobFor438(j,g){return g==='full'?{...j.job}:g==='side'?{...j.side438}:null;}
// jobBack27578 (её зовут monthlyFinance и familyBeginMonth54): записи 438 ведёт stage438, остальные — как было.
if(B438.jobBack27578)jobBack27578=function(...a){
 const keep=[];
 try{
  if(s&&Array.isArray(s.people)){
   const T=t438();
   for(const P of s.people){
    const j=P&&P.job27578;if(!j||j.full438==null)continue;
    if(!P.alive){delete P.job27578;continue;}
    const cur=P.bio27?.job||P.agency55?.job;
    if(cur&&!cur.side438){delete P.job27578;continue;} // нашёл работу сам
    const g=stage438(j,T),slots=(j.slots||[]).length?j.slots:(P.agency55?['agency55']:[]);
    if(g==='full'){if(!retired438(P)){for(const k of slots)if(P[k])P[k].job={...j.job};P.occupation=j.job.title||P.occupation;if(j.cc)P.lic438=[...new Set([...(P.lic438||[]),j.cc])];}delete P.job27578;continue;}
    if(g==='side'&&!j.sideOn438){for(const k of slots)if(P[k])P[k].job={...j.side438};P.occupation=j.side438.title;j.sideOn438=true;}
    keep.push([P,j]);
    delete P.job27578; // прежняя функция записи 438 не трогает: её «нашёл работу» видит работу не по профессии
   }
  }
 }catch(e){console.error(e);}
 try{return B438.jobBack27578.apply(this,a);}finally{for(const [P,j] of keep)P.job27578=j;}
};
// jobDue27578 — по записям 438 всегда ложно: работу на месяц расчёта ставит обёртка partnerIncome54 ниже.
if(B438.jobDue27578)jobDue27578=function(P,...a){
 if(P&&P.job27578&&P.job27578.full438!=null)return false;
 return B438.jobDue27578.call(this,P,...a);
};
// Доход партнёра на тике расчёта (месяц и прогноз 27514 сдвигают тик) — работа по stage438, как поставит jobBack27578.
if(B438.partnerIncome54)partnerIncome54=function(p,...rest){
 const j=p&&p.job27578;
 const own=p&&(p.bio27?.job||p.agency55?.job);
 if(!j||j.full438==null||own&&!own.side438)return B438.partnerIncome54.call(this,p,...rest); // нашёл работу сам — как без записи
 const g=stage438(j,t438()),slots=(j.slots||[]).length?j.slots:(p.agency55?['agency55']:[]);
 const keepOcc=p.occupation,jobs=slots.map(k=>[k,p[k]?p[k].job:undefined]),want=g==='full'&&retired438(p)?null:jobFor438(j,g);
 for(const k of slots)if(p[k])p[k].job=want?{...want}:null;
 p.occupation=want?want.title:g==='full'&&retired438(p)?keepOcc:'Поиск работы после переезда';
 try{return B438.partnerIncome54.call(this,p,...rest);}finally{p.occupation=keepOcc;for(const [k,v] of jobs)if(p[k])p[k].job=v;}
};
// Карточка партнёра: «Работа: ищет · нужен допуск …».
function mateRow438(P){
 const j=P&&P.job27578;if(!j||j.full438==null)return null;
 const own=P.bio27?.job||P.agency55?.job;if(own&&!own.side438)return null;
 const T=t438(),g=stage438(j,T);if(g==='full')return null;
 const X=profTitle438(j.job),L=langName438(j.lang438);
 const when=typeof since436==='function'?since436(j.full438):'';
 const head=g==='side'?(j.lic438?fill438(T438.mate.sideRow,{X}):fill438(T438.mate.sideLang,{X:L})):(j.lic438?fill438(T438.mate.wait,{X}):fill438(T438.mate.waitLang,{X:L}));
 return head+(when?' · '+fill438(T438.mate.until,{X:when}):'');
}
if(B438.personSections42)personSections42=function(p,...a){
 const out=B438.personSections42.call(this,p,...a);
 try{
  if(on438()&&Array.isArray(out)&&p&&typeof section20==='function'&&typeof fact20==='function'){
   const row=mateRow438(p);if(row)out.push(section20(T438.mate.title,[fact20(T438.mate.card,row)]));
  }
 }catch(e){console.error(e);}
 return out;
};
