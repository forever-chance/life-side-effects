'use strict';
// Сборка 290 «Профессии, шаг 1: данные». Данные — prof290-data.js (tools/prof290_build.py из docs/prof290/*.json и
// docs/plans/prof279/country.md, руками не править). Правила допуска НЕ меняются: диплом по-прежнему открывает
// направление и ступень (hasDiploma16, jobEligibility16), кроме точечных правок плана (раздел 5, «Сразу»):
//
// • Специальность программы — specialty290(p): у треков искусства и медиа, предметов учителя и подготовки к профессии —
//   по таблицам данных, у общей программы направления — база направления («Медицина» → «Лечебное дело»; у ремёсел и
//   сервиса базы нет). Карточка программы (273) и «Подробнее» показывают «Специальность» и «Кого обычно выпускает» —
//   только профессии, которые уже есть в игре.
// • Программ специальностей шаг 1 НЕ строит (решение по проверке 290): поступать на «Стоматологию» отдельно от
//   «Медицины» можно будет с шагом 2, когда специальность начнёт что-то значить. programs16, выбор, учёба близких и
//   сохранения — как в выпуске. Набор специальностей заведения (prof290Data.unis, uniSpecialties290) — данные для шага 2:
//   шаг 2 построит программы сам и закрепит их id снимком.
// • «Видеооператор» (careers45, cameraoperator) — тот же «Оператор кино и телевидения». Запись остаётся в professions16
//   (id в сохранениях — работа, отклики, родня — находятся; номера профессий, от которых зависят зарплаты вакансий и
//   работодатели 271, не сдвигаются; сам список professions16 не меняется ни насовсем, ни на время вызова). Вакансии
//   алиаса на рынке нет, новая вакансия алиаса (замена опубликованной, внутренняя) становится вакансией основной
//   профессии (mainVacancy290), в каталоге профессий и «Где учиться» его нет, близкие его не выбирают.
// • Порог подготовки 15 — «Тестировщик игр» и «Ассистент оператора» (первая работа).
// • Мягче ворота: преподаватель университета — магистратура любого направления; исследователь и ассистент
//   исследования — ещё информатика, инженерия, медицина; музейный педагог — ещё история (Археология и история) и история
//   искусств (по специальности диплома). Кнопка «Где получить диплом» ведёт на ступень ворот в направлении, где у героя
//   уже есть диплом ступенью ниже (softRoute290).
// • Допуск у профессий без обязательного диплома: hasDiploma16 без ступени — «диплом не нужен» (license16 не отказывал
//   бы такси, риелтору, охраннику), диплом не даёт такой допуск сам (licenseDiplomas2756), окно допуска без строки
//   «Ваш диплом». Сейчас таких профессий в игре нет — правка на будущее (шаг 2).
// • «Ремёсла и производство» на экране — с ё (display269.js, yoDisplay269; название направления в коде не меняется:
//   по нему сверяются названия программ и дипломов).
// В сохранение ничего не пишется, случайные числа игры не тратятся.

const prof290On=typeof prof290Data!=='undefined'&&typeof programs16!=='undefined'&&typeof professions16!=='undefined';
const prof290Base={};
for(const k of ['programDetailData20','programBuild273','profession16','makeVacancies16','replaceVacancy23','internalVacancies18',
 'professionMatches180','trainingMenu68','npcEligible27','adultJobEligible55','jobEligibility16','jobDetailData20','jobNeed273','hasDiploma16',
 'licenseDiplomas2756','licenseMenu2756'])prof290Base[k]=typeof window[k]==='function'?window[k]:null;

const prof290Order={certificate:0,vocational:1,bachelor:2,master:3,phd:4};

// ---------- словарь ----------

function spec290(id){return prof290On&&prof290Data.specs[id]||null;}
const baseSpec290={};
if(prof290On)for(const [id,s] of Object.entries(prof290Data.specs))if(s.base)baseSpec290[s.f]=id;
// Специальность программы (id) или null — у общей программы ремёсел и сервиса и у подготовки без своей специальности.
function specialty290(p){
 if(!prof290On||!p)return null;
 if(p.occupation68)return prof290Data.occupations[p.occupation68]??null;
 if(p.track45)return prof290Data.tracks[p.field]?.[p.track45]||null;
 if(p.subject26)return prof290Data.subjects||null;
 return baseSpec290[p.field]||null;
}
// Специальности заведения на направлении (данные для шага 2: какие программы у заведения будут).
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

// ---------- показ у прежних программ ----------

if(prof290On){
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

// Вакансия алиаса → вакансия основной профессии: id профессии, название, порог подготовки (тот же разброс над порогом),
// зарплата (в отношении множителей профессий), опыт 45 и профиль 46 — как у основной. Случайных чисел не тратит: выбор
// профессии уже сделан прежним кодом теми же бросками, что в выпуске.
function mainVacancy290(q){
 const to=q&&alias290[q.profession];if(!to)return q;
 const from=prof290Base.profession16(q.profession),main=prof290Base.profession16(to);if(!main)return q;
 q.profession=main.id;
 if(!from||q.title===from.title)q.title=main.title;
 if(from){
  if(typeof q.minSkill23==='number')q.minSkill23=Math.max(main.minSkill,q.minSkill23-from.minSkill+main.minSkill);
  const k=from.salary?main.salary/from.salary:1;
  for(const key of ['salary','salaryFull28'])if(typeof q[key]==='number'&&Number.isFinite(q[key]))q[key]=Math.round(q[key]*k);
 }
 if('experience45' in q)q.experience45=main.experience45??(typeof seniorRoles45!=='undefined'?seniorRoles45[main.id]:0)??0;
 if(q.profile46&&typeof stampVacancy46==='function'){delete q.profile46;stampVacancy46(q);}
 return q;
}
if(prof290On&&Object.keys(alias290).length&&prof290Base.profession16){
 if(prof290Base.makeVacancies16)makeVacancies16=function(...args){
  const r=prof290Base.makeVacancies16.apply(this,args);
  try{const x=path16();if(Array.isArray(x.vacancies)&&x.vacancies.some(v=>alias290[v.profession]))x.vacancies=x.vacancies.filter(v=>!alias290[v.profession]);}catch(e){console.error(e);}
  return r;
 };
 // Замена опубликованной вакансии: прежний выбор (те же броски), алиас — вакансией основной профессии.
 if(prof290Base.replaceVacancy23)replaceVacancy23=function(v,...rest){
  let x=null,ids=null;
  try{x=path16();ids=new Set(x.vacancies.map(q=>q.id));}catch(e){}
  const r=prof290Base.replaceVacancy23.call(this,v,...rest);
  try{if(x&&ids)for(const q of x.vacancies)if(q&&!ids.has(q.id))mainVacancy290(q);}catch(e){console.error(e);}
  return r;
 };
 // Внутренние вакансии: роли отдела «Видеооператор» и «Оператор кино и телевидения» дают одну вакансию (и не ту же
 // профессию, что у героя сейчас, — её отдел и так не предлагает).
 if(prof290Base.internalVacancies18)internalVacancies18=function(...args){
  const list=prof290Base.internalVacancies18.apply(this,args);
  if(!Array.isArray(list))return list;
  try{
   const seen=new Set(),job=s.job&&s.job.professionId,own=alias290[job]||job;
   return list.filter(v=>{
    if(!v)return true;
    const was=v.profession;mainVacancy290(v);
    if(was!==v.profession&&v.profession===own)return false;
    const k=(v.departmentId21||v.department||'')+'|'+v.profession;
    if(seen.has(k))return false;
    seen.add(k);return true;
   });
  }catch(e){console.error(e);return list;}
 };
 // Каталог профессий (onboarding180): строки алиаса нет; поиск по вакансиям (с вакансией) — как раньше.
 if(prof290Base.professionMatches180)professionMatches180=function(p,query,vacancy,...rest){
  if(!vacancy&&p&&alias290[p.id])return false;
  return prof290Base.professionMatches180.call(this,p,query,vacancy,...rest);
 };
 // «Где учиться»: алиас ведёт к основной профессии, в выборе профессии его нет.
 if(prof290Base.trainingMenu68)trainingMenu68=function(role,...rest){
  const r=prof290Base.trainingMenu68.call(this,alias290[role]||role,...rest);
  try{const m=document.getElementById('modal');if(m)for(const id of Object.keys(alias290))for(const o of m.querySelectorAll('option[value="'+id+'"]'))o.remove();}catch(e){console.error(e);}
  return r;
 };
 if(prof290Base.npcEligible27)npcEligible27=function(p,job,...rest){return !(job&&alias290[job.id])&&prof290Base.npcEligible27.call(this,p,job,...rest);};
 if(prof290Base.adultJobEligible55)adultJobEligible55=function(p,j,...rest){return !(j&&alias290[j.id])&&prof290Base.adultJobEligible55.call(this,p,j,...rest);};
}

// ---------- порог 15 первой работе ----------

if(prof290On)for(const id of ['gameqa','camera']){const p=prof290Base.profession16&&prof290Base.profession16(id);if(p)p.minSkill=15;}

// ---------- мягче ворота ----------

const softFields290=['science','computing','engineering','medicine'];
function fieldList290(list){const n=list.map(f=>lowerTitle290(fields16[f]?.name||f));return n.length>1?n.slice(0,-1).join(', ')+' или '+n.at(-1):n[0]||'';}
// level — ступень ворот, fields — направления (null — любое), specs — специальности диплома, которые тоже подходят.
const softGates290={
 lecturer:{level:'master',fields:null},
 researcher:{level:'phd',fields:softFields290},
 researchassistant:{level:'bachelor',fields:softFields290},
 museumeducator:{level:'bachelor',fields:['education'],specs:['history','arthistory'],words:'педагогика, история или история искусств'}
};
function softOk290(g){
 if(g.fields?g.fields.some(f=>hasDiploma16(f,g.level)):hasDiploma16(null,g.level))return true;
 return !!g.specs&&path16().diplomas.some(d=>d&&(prof290Order[d.level]??-1)>=prof290Order[g.level]&&g.specs.includes(diplomaSpecialty290(d)));
}
function softWhat290(g){return levels16[g.level]+' · '+(g.words||(g.fields?fieldList290(g.fields):'любое направление'));}
// Куда вести за дипломом: направление ворот, где у героя самый высокий диплом ниже ступени ворот (бакалавр → его
// магистратура); такого нет — направление профессии.
function softRoute290(g,p){
 let best=null;
 for(const d of path16().diplomas||[]){
  const lv=prof290Order[d&&d.level]??-1;
  if(!d||lv<prof290Order.vocational||lv>=prof290Order[g.level]||!fields16[d.field]||g.fields&&!g.fields.includes(d.field))continue;
  if(!best||lv>=best.lv)best={lv,field:d.field};
 }
 return best?best.field:p.field;
}
function diplomaWhy290(p){return 'Обязателен диплом: '+levels16[p.required]+' · '+fields16[p.field].name;}
if(prof290On&&prof290Base.jobEligibility16)jobEligibility16=function(v,...rest){
 const r=prof290Base.jobEligibility16.call(this,v,...rest);
 try{
  const p=v&&profession16(v.profession),g=p&&softGates290[p.id];
  if(g&&p.required&&r&&Array.isArray(r.why)){
   const old=diplomaWhy290(p),i=r.why.indexOf(old);
   if(i>=0){if(softOk290(g))r.why.splice(i,1);else r.why[i]='Обязателен диплом: '+softWhat290(g);}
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
   const ok=softOk290(g);
   for(const sec of d.sections)for(const row of sec.rows||[])if(row.label==='Обязательное образование'){row.ok=ok;row.value=softWhat290(g);if(ok)row.help='';}
   if(ok&&Array.isArray(d.actions))d.actions=d.actions.filter(a=>a.label!=='Подобрать обязательное образование');
  }
 }catch(e){console.error(e);}
 return d;
};
// Карточка вакансии (273): кнопка «Где получить диплом» у мягких ворот — ступень ворот в направлении героя.
if(prof290On&&prof290Base.jobNeed273)jobNeed273=function(w,v,p,...rest){
 const r=prof290Base.jobNeed273.call(this,w,v,p,...rest);
 try{
  const g=p&&softGates290[p.id];
  if(g&&r&&r.fix&&/^Обязателен диплом/.test(w)){
   const field=softRoute290(g,p);
   r.fix={...r.fix,hint:levels16[g.level]+' · '+fields16[field].name,fn:()=>educationRoute20(field,g.level)};
  }
 }catch(e){console.error(e);}
 return r;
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
