'use strict';
// Сборка 290 «Профессии, шаг 1: данные». Данные — prof290-data.js (tools/prof290_build.py из docs/prof290/*.json и
// docs/plans/prof279/country.md, руками не править). Правила допуска НЕ меняются: диплом по-прежнему открывает
// направление и ступень (hasDiploma16, jobEligibility16), кроме точечных правок плана (раздел 5, «Сразу»):
//
// • Специальность программы — specialty290(p): у новых программ своя (p.spec290), у треков искусства и медиа, предметов
//   учителя и подготовки к профессии — по таблицам данных, у общей программы направления — база направления
//   («Медицина» → «Лечебное дело»; у ремёсел и сервиса базы нет). Карточка программы (273) и «Подробнее» показывают
//   «Специальность» и «Кого обычно выпускает» — только профессии, которые уже есть в игре.
// • Новые программы: у каждого заведения 279.1 свой набор специальностей (prof290Data.unis — по названиям его программ,
//   2–8 на направление с обязательным минимумом вида). Специальность, которой у заведения на ступени ещё нет, становится
//   программой: та же общая программа направления этой ступени (срок, цена, язык, отбор — те же формулы), id — id общей
//   программы и «-s290-<специальность>», копии на других языках — как у остальных программ заведения. Все они — в конце
//   programs16, после всех прежних: прежние программы, их id и порядок не меняются, учёба, заявки и дипломы в
//   сохранениях не трогаются. Диплом новой программы — обычный диплом направления (поле program46 хранит id программы,
//   шаг 2 узнает по нему специальность).
// • «Видеооператор» (careers45, cameraoperator) — тот же «Оператор кино и телевидения»: вакансий, выбора профессии у
//   близких и строки в каталоге профессий у него больше нет; запись остаётся в professions16 (id в сохранениях — работа,
//   отклики, родня — находятся, зарплаты остальных вакансий не сдвигаются).
// • Порог подготовки 15 — «Тестировщик игр» и «Ассистент оператора» (первая работа).
// • Мягче ворота: преподаватель университета — магистратура любого направления; исследователь и ассистент
//   исследования — ещё информатика, инженерия, медицина; музейный педагог — ещё история (Археология и история) и история
//   искусств (по специальности диплома).
// • Допуск у профессий без обязательного диплома: hasDiploma16 без ступени — «диплом не нужен» (license16 не отказывал
//   бы такси, риелтору, охраннику), диплом не даёт такой допуск сам (licenseDiplomas2756), окно допуска без строки
//   «Ваш диплом». Сейчас таких профессий в игре нет — правка на будущее (шаг 2).
// • «Ремёсла и производство» на экране — с ё (display269.js, yoDisplay269; название направления в коде не меняется:
//   по нему сверяются названия программ и дипломов).
// В сохранение ничего не пишется.

const prof290On=typeof prof290Data!=='undefined'&&typeof programs16!=='undefined'&&typeof professions16!=='undefined'&&typeof unis2791!=='undefined';
const prof290Base={};
for(const k of ['programName26','programDetailData20','programBuild273','profession16','makeVacancies16','replaceVacancy23','internalVacancies18',
 'professionRows180','trainingMenu68','npcEligible27','adultJobEligible55','jobEligibility16','jobDetailData20','hasDiploma16','licenseDiplomas2756',
 'licenseMenu2756'])prof290Base[k]=typeof window[k]==='function'?window[k]:null;

const levelLetter290={vocational:'C',bachelor:'B',master:'M',phd:'P'};
const prof290Order={certificate:0,vocational:1,bachelor:2,master:3,phd:4};

// ---------- словарь ----------

function spec290(id){return prof290On&&prof290Data.specs[id]||null;}
const baseSpec290={};
if(prof290On)for(const [id,s] of Object.entries(prof290Data.specs))if(s.base)baseSpec290[s.f]=id;
// Специальность программы (id) или null — у общей программы ремёсел и сервиса и у подготовки без своей специальности.
function specialty290(p){
 if(!prof290On||!p)return null;
 if(p.spec290)return p.spec290;
 if(p.occupation68)return prof290Data.occupations[p.occupation68]??null;
 if(p.track45)return prof290Data.tracks[p.field]?.[p.track45]||null;
 if(p.subject26)return prof290Data.subjects||null;
 return baseSpec290[p.field]||null;
}
// Специальности заведения на направлении (для шага 2: какие программы у вуза есть).
function uniSpecialties290(uniId,field){return prof290On?String(prof290Data.unis[uniId]?.[field]||'').split(' ').filter(Boolean):[];}
// Специальность диплома: по программе, которую он закрыл (program46).
function diplomaSpecialty290(d){
 if(!d||!d.program46||typeof prog16!=='function')return null;
 try{return specialty290(prog16(d.program46));}catch(e){return null;}
}
const alias290=prof290On?prof290Data.aliases||{}:{};
function aliasOf290(id){return alias290[id]||null;}
// Кого обычно выпускает: только профессии, которые уже есть в игре (без алиасов), по одному названию.
function graduates290(id){
 const s=spec290(id);if(!s)return [];
 const seen=new Set(),out=[];
 for(const [pid] of s.g||[]){
  if(alias290[pid])continue;
  const p=prof290Base.profession16?prof290Base.profession16(pid):null;
  if(!p||seen.has(p.id))continue;seen.add(p.id);out.push(p);
 }
 return out;
}
function lowerTitle290(t){t=String(t||'');return /^.[А-ЯЁA-Z]/.test(t)?t:t.charAt(0).toLowerCase()+t.slice(1);}
function graduatesText290(id,max=6){
 const list=graduates290(id).map(p=>p.title);
 if(!list.length)return '';
 const head=list.slice(0,max).map((t,i)=>i?lowerTitle290(t):t).join(', ');
 return head+(list.length>max?' и ещё '+(list.length-max):'');
}

// ---------- новые программы ----------

const programs290=[];
(function buildPrograms290(){
 if(!prof290On||typeof baseProgramme2791!=='function')return;
 const byUni=new Map();
 for(const p of programs16){if(!p||!p.university)continue;let l=byUni.get(p.university);if(!l)byUni.set(p.university,l=[]);l.push(p);}
 for(const u of unis2791){
  const sets=prof290Data.unis[u.id];if(!sets)continue;
  const list=byUni.get(u.id)||[];
  const covered=new Set(list.map(p=>p.level+'|'+specialty290(p))),taken=new Set(list.map(p=>p.id));
  for(const field of u.fields){
   for(const sid of String(sets[field]||'').split(' ')){
    const sp=spec290(sid);if(!sp||sp.f!==field)continue;
    for(const level of u.levels2791){
     if(!levelLetter290[level]||!sp.l.includes(levelLetter290[level])||covered.has(level+'|'+sid))continue;
     const base=list.find(p=>p.field===field&&p.level===level&&!p.track45&&!p.subject26&&!p.occupation68&&!p.english2791&&!p.copy27911);
     if(!base)continue;
     covered.add(level+'|'+sid);
     const own={...base,id:base.id+'-s290-'+sid,spec290:sid};
     delete own.was27911; /* язык 279.1 у программы, которой тогда не было, помнить нечего */
     const made=[own];taken.add(own.id);
     const en=englishVariant2791(u,own);if(en&&!taken.has(en.id)){made.push(en);taken.add(en.id);}
     for(const lang of u.copies27911||[])for(const c of languageCopies27911([own],lang))if(!taken.has(c.id)){made.push(c);taken.add(c.id);}
     if(u.langs27912)made.push(...bothCopies27912([own],u.langs27912,taken));
     programs290.push(...made);
    }
   }
  }
 }
 programs16.push(...programs290);
})();

// ---------- показ ----------

if(prof290On){
 // Название новой программы — специальность вместо названия направления; хвост («· на английском») — как у остальных.
 if(prof290Base.programName26)programName26=function(p,...rest){
  const name=prof290Base.programName26.call(this,p,...rest);
  if(p&&p.spec290&&!p.subjectLabel68&&!p.subjectLabel45&&!p.subjectLabel26){
   const s=spec290(p.spec290),field=fields16[p.field]?.name;
   if(s&&field&&typeof name==='string'&&name.startsWith(field))return s.n+name.slice(field.length);
  }
  return name;
 };
 // «Подробнее»: раздел «Специальность» после «Программа».
 if(prof290Base.programDetailData20)programDetailData20=function(p,...rest){
  const d=prof290Base.programDetailData20.call(this,p,...rest);
  try{
   const id=specialty290(p),s=spec290(id);
   if(s&&d&&Array.isArray(d.sections)){
    const rows=[fact20('Специальность',s.n)],who=graduatesText290(id,12);
    if(who)rows.push(fact20('Кого обычно выпускает',who));
    const at=d.sections.findIndex(g=>g.title==='Программа');
    d.sections.splice(at<0?0:at+1,0,section20('Специальность',rows));
   }
  }catch(e){console.error(e);}
  return d;
 };
 // Карточка программы (273): «Специальность» в «Подробнее», перед «О вузе»; на первом экране ничего не прибавляется.
 if(prof290Base.programBuild273)programBuild273=function(p,ctx,...rest){
  const card=prof290Base.programBuild273.call(this,p,ctx,...rest);
  try{
   const id=specialty290(p),s=spec290(id);
   if(s&&card&&Array.isArray(card.more)){
    const who=graduatesText290(id);
    const item={title:'Специальность',text:s.n+'.'+(who?' Кого обычно выпускает: '+lowerTitle290(who)+'.':'')};
    const at=card.more.findIndex(m=>m.title==='О вузе');
    card.more.splice(at<0?card.more.length:at,0,item);
   }
  }catch(e){console.error(e);}
  return card;
 };
}

// ---------- «Оператор кино и телевидения» один ----------

// Запись алиаса остаётся в professions16: по id её находят работа, отклики и родня из сохранений, а индексы остальных
// профессий (от них зависят зарплаты вакансий и работодатели) не сдвигаются. Там, где профессию выбирают, её нет.
function withoutAlias290(fn){
 return function(...args){
  const out=[];
  for(let i=professions16.length-1;i>=0;i--)if(alias290[professions16[i].id])out.unshift([i,professions16.splice(i,1)[0]]);
  try{return fn.apply(this,args);}
  finally{for(const [i,p] of out)professions16.splice(Math.min(i,professions16.length),0,p);}
 };
}
if(prof290On&&Object.keys(alias290).length){
 // Пока алиас спрятан, его id ведёт к основной профессии (у старой вакансии «Видеооператор» — то же направление).
 if(prof290Base.profession16)profession16=function(id,...rest){
  return prof290Base.profession16.call(this,id,...rest)||(alias290[id]?prof290Base.profession16.call(this,alias290[id],...rest):undefined);
 };
 if(prof290Base.makeVacancies16)makeVacancies16=function(...args){
  const r=prof290Base.makeVacancies16.apply(this,args);
  try{const x=path16();if(Array.isArray(x.vacancies)&&x.vacancies.some(v=>alias290[v.profession]))x.vacancies=x.vacancies.filter(v=>!alias290[v.profession]);}catch(e){console.error(e);}
  return r;
 };
 for(const k of ['replaceVacancy23','internalVacancies18','professionRows180'])if(prof290Base[k])window[k]=withoutAlias290(prof290Base[k]);
 if(prof290Base.trainingMenu68){const hidden=withoutAlias290(prof290Base.trainingMenu68);trainingMenu68=function(role,...rest){return hidden.call(this,alias290[role]||role,...rest);};}
 if(prof290Base.npcEligible27)npcEligible27=function(p,job,...rest){return !(job&&alias290[job.id])&&prof290Base.npcEligible27.call(this,p,job,...rest);};
 if(prof290Base.adultJobEligible55)adultJobEligible55=function(p,j,...rest){return !(j&&alias290[j.id])&&prof290Base.adultJobEligible55.call(this,p,j,...rest);};
}

// ---------- порог 15 первой работе ----------

if(prof290On)for(const id of ['gameqa','camera']){const p=prof290Base.profession16&&prof290Base.profession16(id);if(p)p.minSkill=15;}

// ---------- мягче ворота ----------

const softFields290=['science','computing','engineering','medicine'];
function fieldList290(list){const n=list.map(f=>lowerTitle290(fields16[f]?.name||f));return n.length>1?n.slice(0,-1).join(', ')+' или '+n.at(-1):n[0]||'';}
const softGates290={
 lecturer:{ok:()=>hasDiploma16(null,'master'),what:()=>levels16.master+' · любое направление'},
 researcher:{ok:()=>softFields290.some(f=>hasDiploma16(f,'phd')),what:()=>levels16.phd+' · '+fieldList290(softFields290)},
 researchassistant:{ok:()=>softFields290.some(f=>hasDiploma16(f,'bachelor')),what:()=>levels16.bachelor+' · '+fieldList290(softFields290)},
 museumeducator:{
  ok:()=>hasDiploma16('education','bachelor')||path16().diplomas.some(d=>d&&(prof290Order[d.level]??-1)>=prof290Order.bachelor&&['history','arthistory'].includes(diplomaSpecialty290(d))),
  what:()=>levels16.bachelor+' · педагогика, история или история искусств'}
};
function diplomaWhy290(p){return 'Обязателен диплом: '+levels16[p.required]+' · '+fields16[p.field].name;}
if(prof290On&&prof290Base.jobEligibility16)jobEligibility16=function(v,...rest){
 const r=prof290Base.jobEligibility16.call(this,v,...rest);
 try{
  const p=v&&profession16(v.profession),g=p&&softGates290[p.id];
  if(g&&p.required&&r&&Array.isArray(r.why)){
   const old=diplomaWhy290(p),i=r.why.indexOf(old);
   if(i>=0){if(g.ok())r.why.splice(i,1);else r.why[i]='Обязателен диплом: '+g.what();}
  }
 }catch(e){console.error(e);}
 return r;
};
// Окно вакансии: строка «Обязательное образование» — по тем же воротам.
if(prof290On&&prof290Base.jobDetailData20)jobDetailData20=function(v,...rest){
 const d=prof290Base.jobDetailData20.call(this,v,...rest);
 try{
  const p=v&&profession16(v.profession),g=p&&softGates290[p.id];
  if(g&&d&&Array.isArray(d.sections)){
   const ok=g.ok();
   for(const sec of d.sections)for(const row of sec.rows||[])if(row.label==='Обязательное образование'){row.ok=ok;row.value=g.what();if(ok)row.help='';}
   if(ok&&Array.isArray(d.actions))d.actions=d.actions.filter(a=>a.label!=='Подобрать обязательное образование');
  }
 }catch(e){console.error(e);}
 return d;
};

// ---------- допуск без диплома ----------

if(prof290On&&prof290Base.hasDiploma16)hasDiploma16=function(field,level,...rest){
 if(level==null)return true; /* «диплом не обязателен» — не «нет диплома» */
 return prof290Base.hasDiploma16.call(this,field,level,...rest);
};
if(prof290On&&prof290Base.licenseDiplomas2756)licenseDiplomas2756=function(p,...rest){
 if(p&&!p.required)return []; /* диплом сам не даёт допуск профессии, где диплом не нужен */
 return prof290Base.licenseDiplomas2756.call(this,p,...rest);
};
if(prof290On&&prof290Base.licenseMenu2756)licenseMenu2756=function(id,country,...rest){
 const p=profession16(id);
 if(!p||p.required||typeof show!=='function')return prof290Base.licenseMenu2756.call(this,id,country,...rest);
 const old=show;let done=false;
 show=function(title,text,...more){
  if(done)return old.call(this,title,text,...more);
  done=true;
  try{
   text=String(text??'').replace('диплом другой страны подтверждают: проверяют документы','нужен допуск: проверяют документы');
   if(typeof nextCard273!=='undefined'&&nextCard273&&nextCard273.kind==='license2756'&&typeof nextCard273.build==='function'){
    const build=nextCard273.build;
    nextCard273.build=(...a)=>{const card=build(...a);try{card.rows=(card.rows||[]).filter(r=>r.label!=='Ваш диплом');for(const m of card.more||[])if(typeof m.text==='string')m.text=m.text.replace('диплом другой страны подтверждают: проверяют документы','нужен допуск: проверяют документы');card.rows.forEach(r=>{if(r.label==='Как получить')r.value='сдать экзамен на допуск';});}catch(e){console.error(e);}return card;};
   }
  }catch(e){console.error(e);}
  return old.call(this,title,text,...more);
 };
 try{return prof290Base.licenseMenu2756.call(this,id,country,...rest);}finally{show=old;}
};
