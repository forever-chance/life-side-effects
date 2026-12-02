'use strict';
/* 275.37: прежний срок у учёбы, заявки и предложения, начатых до 275.37.
   Сроки ступеней у 11 поздних стран (late27537 в catalog16.js) стали другими: бакалавриат 36 вместо 48 в it no pl ma za in,
   докторантура 48 в pl и tr, профучилища 36 в no id eg pl. Учёба, заявка или предложение, которые уже идут, держат прежний
   срок, пока живы: от срока зависят окончание, плата и кредит. Список — s.pins27537 {id программы: прежний срок в месяцах};
   так же устроен s.unisLang27911 (unis2791.js).
   Сохранение без поля (собрано до 275.37) получает его при чтении: действующие заявки и учёба на программах, где срок сменился.
   Новая жизнь — пустой список. Заявка или учёба закончилась — прежний срок больше не действует, новая заявка — по новой таблице
   (apply16 снимает привязку). Файл — сразу после unis2791.js: prog16 оборачивается поверх его замены. */
/* Сертификаты не в счёт: их срок не из country16 (учительские квалификации — 12 мес. по предмету, прочие — 9), он не менялся. */
const oldMonths27537={vocational:24,master:24,phd:36};
function oldMonthsOf27537(p){
 if(!p||!late27537[p.country]||p.level==='certificate')return null;
 if(p.level==='bachelor')return p.field==='medicine'?72:p.country==='au'?36:48;
 return oldMonths27537[p.level]??null;
}
function pinMonthsOf27537(life,p){
 const old=oldMonthsOf27537(p);
 return old!==null&&Number.isFinite(p.months)&&old!==p.months?old:null;
}
function activeIds27537(life){return typeof activePrograms27911==='function'?activePrograms27911(life):[];}
function pins27537Of(life){return life&&life.pins27537&&typeof life.pins27537==='object'?life.pins27537:null;}
/* Близкие, которые учатся (bio27.study — family27.js, agency55.plan — autonomy55.js): прежний срок записывается в сам план или учёбу
   (months27537) — их месяц читает его вместо срока программы. Только при чтении сохранения без поля; начатое позже — по новой таблице. */
function pinPeople27537(life){
 for(const p of (Array.isArray(life.people)?life.people:[])){
  const st=p&&p.bio27&&p.bio27.study,plan=p&&p.agency55&&p.agency55.plan&&p.agency55.plan.kind==='study'?p.agency55.plan:null;
  for(const o of [st,plan]){
   if(!o||!o.program||o.months27537>0)continue;
   const pr=progBase27537(o.program),m=pr?pinMonthsOf27537(life,pr):null;
   if(m!==null)o.months27537=m;
  }
 }
}
/* Сохранение без поля: пин на каждую действующую заявку и учёбу, где срок сменился. Есть поле — только убрать закончившиеся. */
function fillPins27537(life){
 if(!life||typeof life!=='object')return;
 const had=pins27537Of(life),pins={},active=new Set(activeIds27537(life));
 for(const id of active){
  if(had){if(had[id]>0)pins[id]=had[id];continue;}
  const p=progBase27537(id);if(!p)continue;
  const m=pinMonthsOf27537(life,p);if(m!==null)pins[id]=m;
 }
 life.pins27537=pins;
 if(!had)pinPeople27537(life);
}
const progBase27537=prog16;
const pinned27537=new Map();
const force27537=new Set(); /* на время startContinueStudy274 пин действует до того, как появится заявка */
function pinnedProgramme27537(p,months){
 const key=p.id+'|'+months;let q=pinned27537.get(key);
 if(!q||q.source27537!==p){q={...p,months};Object.defineProperty(q,'source27537',{value:p});pinned27537.set(key,q);}
 return q;
}
prog16=function(id){
 const p=progBase27537(id);
 try{
  const pins=typeof s!=='undefined'&&s&&pins27537Of(s);
  const m=p&&pins&&pins[p.id];
  if(m>0&&m!==p.months&&(force27537.has(p.id)||activeIds27537(s).includes(p.id)))return pinnedProgramme27537(p,m);
 }catch(e){console.error(e);}
 return p;
};
if(typeof parseLife==='function'){
 const parseLifeBase27537=parseLife;
 parseLife=function(...args){const life=parseLifeBase27537.apply(this,args);try{if(!pins27537Of(life))fillPins27537(life);}catch(e){console.error(e);}return life;};
}
if(typeof start==='function'){
 const startBase27537=start;
 start=function(...args){const out=startBase27537.apply(this,args);try{if(s&&typeof s==='object'&&!s.pins27537)s.pins27537={};}catch(e){console.error(e);}return out;};
}
if(typeof resume==='function'){
 const resumeBase27537=resume;
 resume=function(...args){const out=resumeBase27537.apply(this,args);try{if(typeof s!=='undefined'&&s&&typeof s==='object'&&!pins27537Of(s))fillPins27537(s);}catch(e){console.error(e);}return out;};
}
/* Продолжение за близкого, который учился (continue274.js): прежний срок идёт с ним — в новой жизни учёба засчитывается по нему. */
if(typeof startContinueStudy274==='function'){
 const continueBase27537=startContinueStudy274;
 startContinueStudy274=function(tr,...rest){
  const id=tr&&tr.program,m=tr&&tr.months27537;let forced=false;
  try{if(id&&m>0&&typeof s!=='undefined'&&s&&typeof s==='object'){(s.pins27537??={})[id]=m;force27537.add(id);forced=true;}}catch(e){console.error(e);}
  try{return continueBase27537.call(this,tr,...rest);}
  finally{if(forced)force27537.delete(id);try{if(pins27537Of(s))fillPins27537(s);}catch(e){console.error(e);}}
 };
}
/* Новая заявка на ту же программу — уже по новому сроку: привязка снимается до подачи, если прежняя учёба или заявка закончилась. */
if(typeof apply16==='function'){
 const applyBase27537=apply16;
 apply16=function(programId,...rest){
  try{const pins=s&&pins27537Of(s);if(pins&&pins[programId]&&!activeIds27537(s).includes(programId))delete pins[programId];}catch(e){console.error(e);}
  return applyBase27537.call(this,programId,...rest);
 };
}
/* Первый месяц: жизнь, открытая без чтения сохранения (поля нет), получает список здесь; закончившиеся привязки уходят. */
if(typeof advanceMonth==='function'){
 const advanceBase27537=advanceMonth;
 advanceMonth=function(...args){
  try{if(typeof s!=='undefined'&&s&&typeof s==='object'&&s.clock){const had=pins27537Of(s);if(!had)fillPins27537(s);else if(Object.keys(had).some(id=>!activeIds27537(s).includes(id)))fillPins27537(s);}}catch(e){console.error(e);}
  return advanceBase27537.apply(this,args);
 };
}
/* Активный персонаж, которого saves.js восстановил раньше этого файла. */
try{if(typeof s!=='undefined'&&s&&typeof s==='object'&&!pins27537Of(s))fillPins27537(s);}catch(e){console.error(e);}
