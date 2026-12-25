'use strict';
// 506 «Колледж → работа и вуз» (college506-data.js — числа и тексты). Поверх 505: только учёба с правилами колледжа
// (заявка с a.c505), то есть поданная после 505.
// 1. Практика: с доли cfg506.practice.at срока программы — место у работодателя (employerFor271 по профессии программы):
//    t.pr506 {emp, pid, t0, until, spec, f}; два месяца, учёба та же, часы те же; в конце — навык (практика 318), строка
//    в experience.projects, запись. У ученика дуальной системы (a.c505.dual) место — с начала учёбы (там и платят 505).
// 2. Диплом колледжа (обёртка monthPath16): с шансом (база / после практики / у ученика) — предложение работы на месте
//    практики: отклик 'offered' {college506:1} с вакансией профессии программы, дальше прежние acceptJob16/startJob16.
//    Бросок — h2752 по заявке.
// 3. Мостик в вуз: зачёт месяцев колледжа на бакалавриате той же страны (обёртка transferCredit46 — и перевод посреди
//    колледжа, и выпускник: на время studyStart16 и studyCredits2733 — x.transfer по диплому колледжа); строка
//    «Зачёт после колледжа» в карточке бакалавриата. Плата — по месяцам, что остались (прогноз видит сам).
// 4. Свои планы 385: школьник с оценками ниже порога или с долей страны подаёт в колледж (обёртка studyCand385).
//    Решение героя 382 о месте в колледже: при слабых школьных оценках «да» весомее (обёртка factors382).
// Под navigator.webdriver без window.__college506On (и __college505On) ничего не меняется. Отрисовка не пишет в s,
// случайные числа игры не тратятся, верхних let/var нет.
const B506={};
for(const k of ['autonomousMonth','monthPath16','transferCredit46','studyStart16','studyCredits2733','programBuild273','studyCand385','factors382'])
 B506[k]=typeof window[k]==='function'?window[k]:null;
const C506=cfg506;

function on506(){
 try{if(typeof on505!=='function'||!on505())return false;}catch(e){return false;}
 try{if(navigator.webdriver)return !!window.__college506On;}catch(e){return false;}
 return true;
}
function fin506(x,d=0){return Number.isFinite(x)?x:d;}
function h506(k){return typeof h2752==='function'?h2752('506|'+k):.5;}
function now506(){return s?.clock?.ticks??0;}
function fill506(t,o={}){return String(t||'').replace(/\{([A-Z])\}/g,(_,k)=>o[k]!==undefined?o[k]:'');}
function own506(fn){
 const on=typeof ctx277!=='undefined'&&Array.isArray(ctx277);
 if(on)ctx277.push('college506');
 try{return fn();}finally{if(on){const i=ctx277.lastIndexOf('college506');if(i>=0)ctx277.splice(i,1);}}
}
function rec506(title,text){own506(()=>log(title,text,'Образование'));}

// Профессия программы колледжа: подготовка к профессии, специальность заявки, иначе рабочая профессия направления.
function prof506(p,a){
 if(!p)return null;
 if(p.occupation68&&profession16(p.occupation68))return p.occupation68;
 let sp=a&&a.spec295;
 if(!sp)try{sp=typeof specialty290==='function'?specialty290(p):null;}catch(e){sp=null;}
 if(sp&&typeof graduates290==='function'){const g=(graduates290(sp)||[]).find(q=>q&&profession16(q.id));if(g)return g.id;}
 const q=professions16.find(r=>r.field===p.field&&r.required==='vocational');return q?q.id:null;
}
function spec506(p,a){let sp=a&&a.spec295;if(!sp)try{sp=typeof specialty290==='function'?specialty290(p):null;}catch(e){sp=null;}return sp||null;}
function college506(){
 const x=path16(),t=x.study;if(!t||!t.program)return null;
 const p=prog16(t.program),a=(x.applications||[]).find(q=>q.id===t.application);
 if(!p||p.level!=='vocational'||!a||!a.c505)return null;
 return {x,t,p,a};
}

// ---------- 1. Практика ----------
function practiceMonth506(){
 const c=college506();if(!c)return;
 const {t,p,a}=c,T=now506();
 if(t.status==='paused'||t.userPaused)return;
 if(p.country!==s.country||p.city!==residenceCity())return;
 const pr=t.pr506;
 if(pr&&!pr.done&&!pr.dual&&T>=pr.until){
  pr.done=T;
  try{
   if(pr.spec&&typeof sync318==='function'&&typeof practiceApply318==='function'&&typeof sk318On!=='undefined'&&sk318On)sync318(null,o=>practiceApply318(o,pr.spec,pr.f,C506.practice.gain));
   else{const ex=x506().experience;ex.skills[pr.f]=Math.min(100,fin506(ex.skills[pr.f],fin506(s.skill,20))+C506.practice.gain);}
  }catch(e){console.error(e);}
  try{(x506().experience.projects??=[]).push({field:pr.f,title:fill506(T506.prProject,{E:pr.emp}),year:s.year,k506:1});}catch(e){}
  rec506(fill506(T506.prEnd,{E:pr.emp}),fill506(T506.prEndText,{E:pr.emp}));
  return;
 }
 if(pr)return;
 const dual=fin506(a.c505.dual)>0;
 if(!dual&&fin506(t.progress)<C506.practice.at*fin506(p.months))return;
 const pid=prof506(p,a);if(!pid)return;
 let emp=null;try{emp=employerFor271(p.country,p.city,pid);}catch(e){emp=null;}
 if(!emp)return;
 t.pr506={emp,pid,t0:T,until:dual?null:T+C506.practice.months,spec:spec506(p,a),f:p.field,...(dual?{dual:1}:{})};
 if(dual)rec506(fill506(T506.prDual,{E:emp}),fill506(T506.prDualText,{E:emp}));
 else rec506(fill506(T506.prTitle,{E:emp}),fill506(T506.prText,{E:emp}));
}
function x506(){return path16();}
function ph506(){try{if(typeof phaseNow278==='function'&&phaseNow278())return 1;if(typeof inMonth307==='function'&&inMonth307())return 1;}catch(e){}return 0;}
if(B506.autonomousMonth)autonomousMonth=function(...r){
 const out=B506.autonomousMonth.apply(this,r);
 try{if(on506())practiceMonth506();}catch(e){console.error(e);}
 return out;
};

// ---------- 2. Диплом колледжа — предложение работы ----------
function offerP506(t,a){
 const O=C506.offer,pr=t.pr506;
 let p=pr&&pr.dual?O.dual:pr&&pr.done?O.practice:O.base;
 if(fin506(t.grades,60)<O.grade)p*=O.low;
 return Math.max(0,Math.min(1,p));
}
function offer506(c){
 const {t,p,a}=c,T=now506(),x=x506();
 if((x.jobApplications||[]).some(q=>q&&q.college506===a.id))return null;
 const pid=t.pr506?.pid||prof506(p,a),P=pid?profession16(pid):null;if(!P)return null;
 const pr0=!!t.pr506; /* 506 по проверке: без практики — свои слова («запомнили на практике» — только после неё) */
 if(h506('offer|'+a.id)>=offerP506(t,a))return null;
 let emp=t.pr506?.emp||null;if(!emp)try{emp=employerFor271(p.country,p.city,pid);}catch(e){emp=null;}
 if(!emp)return null;
 let w=0;try{w=fin506(vacancyWage97(p.country,p.city));}catch(e){w=0;}
 if(!(w>0))w=fin506(countries[p.country]?.wage);
 const salary=Math.max(1,Math.round(w*fin506(P.salary,1)*C506.offer.pay));
 const v={id:'vac-college506-'+T,profession:pid,title:P.title,employer:emp,country:p.country,city:p.city,area:s.housing?.area,
  format:'near',language:(country16[p.country]||[])[0],allowedCountries:[p.country],salary,salaryFull28:salary,fraction28:1,
  hours28:40,fullHours28:40,source:pr0?T506.offerSource:T506.offerSourcePlain,
  contract45:{type:'permanent',months:null}/* 506 по проверке: объект, как у вакансий documents45 (строкой — «Срочный договор · undefined мес.») */,experience45:0,college506:1,minSkill23:0};
 x.jobApplications.push({id:'college506-'+T,vacancy:v,status:'offered',expires:T+C506.offer.expires,college506:a.id});
 /* 506 по проверке: «до конца <месяца>» — последний месяц, когда можно ответить; внутри хода месяца тик уже новый, а
    месяц прежний (phaseNow278 / inMonth307) — дата на месяц вперёд, как в пункте «Ожидают ответа» */
 const D=typeof untilMonth273==='function'?untilMonth273(T+C506.offer.expires+ph506()):'';
 rec506(fill506(T506.offerTitle,{E:emp}),fill506(t.pr506?.dual?T506.offerDual:pr0?T506.offerText:T506.offerPlain,{E:emp,P:P.title,D}));
 return v;
}
if(B506.monthPath16)monthPath16=function(...r){
 const c=on506()?college506():null;
 const out=B506.monthPath16.apply(this,r);
 try{if(c&&c.a.status==='completed'&&!x506().study)offer506(c);}catch(e){console.error(e);}
 return out;
};

// ---------- 3. Мостик в вуз ----------
function related506(a,b){return a===b||!!fields16[b]?.related?.includes(a);}
function bridge506(old,p,progress){
 if(!old||!p||old.level!=='vocational'||p.level!=='bachelor'||old.country!==p.country)return 0;
 const B=C506.bridge,pr=fin506(progress);
 if(old.field===p.field)return Math.min(pr*B.same,fin506(p.months)*B.sameCap);
 if(related506(old.field,p.field))return Math.min(pr*B.rel,fin506(p.months)*B.relCap);
 return 0;
}
if(B506.transferCredit46)transferCredit46=function(old,p,progress,fallback,...r){
 const v=B506.transferCredit46.call(this,old,p,progress,fallback,...r);
 try{if(on506()){const b=bridge506(old,p,progress);if(b>fin506(v))return b;}}catch(e){console.error(e);}
 return v;
};
// Диплом колледжа той же страны, который засчитают на бакалавриате p (лучший зачёт).
function dipFor506(p){
 if(!p||p.level!=='bachelor')return null;
 let best=null;
 for(const h of x506().educationHistory||[]){
  if(!h||h.status!=='completed'||!h.program)continue;
  const old=prog16(h.program);if(!old||old.level!=='vocational')continue;
  const c=bridge506(old,p,fin506(h.progress,old.months));
  if(c>0&&(!best||c>best.c))best={h,old,c};
 }
 return best;
}
function withBridge506(p,fn){
 const x=x506();
 if(!on506()||x.transfer||!p)return fn();
 const d=dipFor506(p);if(!d)return fn();
 const mine={program:d.h.program,progress:fin506(d.h.progress,d.old.months),b506:1};
 x.transfer=mine;
 try{return fn();}finally{if(x.transfer===mine)x.transfer=null;}
}
if(B506.studyStart16)studyStart16=function(id,...r){
 let p=null;try{const a=x506().applications.find(q=>q.id===id);p=a?prog16(a.program):null;}catch(e){p=null;}
 return withBridge506(p,()=>B506.studyStart16.call(this,id,...r));
};
if(B506.studyCredits2733)studyCredits2733=function(p,...r){return withBridge506(p,()=>B506.studyCredits2733.call(this,p,...r));};
if(B506.programBuild273)programBuild273=function(p,ctx,...r){
 const card=B506.programBuild273.call(this,p,ctx,...r);
 try{
  if(!on506()||!card||!p||p.level!=='bachelor'||x506().transfer)return card;
  const d=dipFor506(p);if(!d)return card;
  let name='';try{name=programName26(d.old);}catch(e){name=fields16[d.old.field]?.name||'';}
  const rows=card.rows||(card.rows=[]),row={label:T506.bridgeRow,value:fill506(T506.bridgeVal,{N:Math.floor(d.c)}),note:fill506(T506.bridgeNote,{X:name})};
  const i=rows.findIndex(q=>q.label==='Получите');if(i<0)rows.push(row);else rows.splice(i+1,0,row);
 }catch(e){console.error(e);}
 return card;
};

// ---------- 4. Свои планы 385 и решение героя 382 ----------
function wantCollege506(){
 const P=C506.plans,g=fin506(s.school?.grades,60);
 if(g<P.grades)return true;
 const sh=P.share[s.country]??P.share.def;
 return h506('plan|'+s.year)<sh;
}
if(B506.studyCand385)studyCand385=function(...r){
 const out=B506.studyCand385.apply(this,r);
 try{
  if(!out||out.w!=='school'||!on506()||!wantCollege506())return out;
  const city=residenceCity(),x=x506();
  let list=programs16.filter(p=>p&&p.country===s.country&&p.level==='vocational'&&!p.retired2791&&!p.subject26);
  const local=list.filter(p=>p.city===city);if(local.length)list=local;
  const scored=[];
  for(const p of list){
   if(now506()<(x.retry?.[p.id]||0))continue;
   let q;try{q=admission16(p);}catch(e){continue;}
   if(q.why.some(w=>!/возраст/i.test(w)))continue;
   scored.push([p,(typeof fit385==='function'?fit385(p.field):0)+q.probability*.5]);
  }
  if(!scored.length)return out;
  scored.sort((a,b)=>b[1]-a[1]||(a[0].id<b[0].id?-1:1));
  const top=scored.slice(0,3),p=top[Math.floor(h506('prog|'+now506())*top.length)%top.length][0];
  let label='';try{label=programName26(p)+' · '+(uni16(p)?.name||p.city);}catch(e){label=p.id;}
  return {...out,x:{prog:p.id,label,c506:1}};
 }catch(e){console.error(e);return out;}
};
if(typeof char382T==='object'&&char382T&&char382T.why)char382T.why['w506.college']=T506.why382;
if(B506.factors382)factors382=function(K,it,...r){
 const F=B506.factors382.call(this,K,it,...r);
 try{
  if(!on506()||!Array.isArray(F)||!K||K.key!=='study')return F;
  const a=it&&it.q,p=a&&a.program?prog16(a.program):null;
  if(!p||p.level!=='vocational')return F;
  if(fin506(s.school?.grades,60)<C506.w382.grades)F.push({tag:'work',mul:C506.w382.mul,w:'w506.college'});
 }catch(e){console.error(e);}
 return F;
};
