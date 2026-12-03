'use strict';
// Сборка 295 «Профессии, шаг 2 — допуск» (план docs/plans/prof279/proposal.md, разделы 2, 4, 5; данные —
// prof295-data.js из docs/prof295/rules.json, словарь — prof290-data.js). Ядро шага 2; ординатура, стаж и возраст —
// 295.1, зарплаты вакансий и выборка доски — 295.2.
//
// • Специальность. У общей программы направления заведения 279.1 — выбор специальности (настройка «Специальность · …»
//   в карточке программы, черновик draft295 в сохранение не пишется): специальности заведения на направлении
//   (uniSpecialties290) на этой ступени, у которых в игре есть хотя бы одна профессия выпускника (graduates290); база
//   направления — всегда (общая программа). Подготовка по профессии, профили искусства и медиа, предметы учителя —
//   своя специальность (specialty290), выбора нет. Id программ НЕ новые: заявка хранит прежний id программы и поля
//   v295 / spec295, учёба берёт их из заявки, диплом — v295, spec295 (и occ295 у подготовки по профессии). Прежний код
//   (офлайн-кэш, откат сайта) видит обычную программу и общий диплом направления — запасной путь без новых id.
// • Старые дипломы (без v295) — общие дипломы направления навсегда: открывают то, что открывали (раздел 4 плана).
//   Заявки и учёба, начатые до 295, дают общий диплом (у них нет v295). Дипломы из продолжения жизни 274 — тоже общие.
// • Допуск по специальности (route295): только у профессий с обязательным дипломом (кроме мягких ворот 290). Путь
//   входа профессии в стране — country-paths (prof290Data.paths), иначе professions (prof290Data.profs.e): с улицы —
//   диплом не нужен; курс — курс или диплом колледжа; колледж; вуз (не ниже ступени профессии); «+ допуск» —
//   ещё экзамен. Новый диплом открывает профессию, если его специальность её выпускает (g) или это подготовка по ней;
//   смежная (a) — после курса. Смягчения (повар, пекарь, автомеханик с улицы; сварщик, портной, парикмахер, помощник по
//   уходу, помощник юриста, ассистент аптеки — курс; медсестра в России, США, Японии, Германии — колледж; госслужба —
//   бакалавр любого направления) — для всех, и со старым дипломом. Ужесточения (библиотекарь и архивист в США,
//   Британии, Канаде, Австралии — магистратура; новые допуски: сварщик, парикмахер в США, Японии, Корее, воспитатель в
//   Японии и Корее, госслужба в шести странах; экзамен на допуск после своего диплома) — только тому, у кого нет
//   старого диплома, который открывал профессию по прежним правилам.
// • Курс (pathCourse295) — дело в расписании в любом городе, 3–5 мес., оплата сразу (courseQuote295 = то, что
//   списывает startCourse295), через окно «Неделя не сходится». Пройденные — path16().courses295 (id профессий).
// • Допуск по стране и профессии (licQuote295 = то, что списывает license295): как экзамен, срок, цена, шанс с первого
//   раза, повторная попытка — по профессии и стране (prof295Data.license). Диплом своей страны — по переключателю
//   prof295Data.homeDiplomaLicense295 (решение владелицы 03.12 — false): true — даёт допуск сам, как в 275.6 (у
//   профессий с допуском 275.6: врач, хирург, медсестра, адвокат, электромонтажник), false — после нового диплома
//   экзамен («После диплома — …»); старые дипломы (path 'old') — допуск сам по 275.6 при любом значении. Новые допуски 295 (сварщик, парикмахер, воспитатель, госслужба) и курс — экзамен всегда. Подача —
//   через «Неделя не сходится». Задача — прежняя pathLicense: бросок пересчитан так, что прежнее «roll < 0,8» значит
//   «прошёл с шансом страны» (откат сайта завершит её так же).
// • После проверки 295: специальность в «Где учиться» ставится по клику по строке (не по первому показу списка); общая
//   программа без специальностей и заявка 295 без специальности — общий диплом направления (new295); живая заявка или
//   учёба любой версии закреплена — без выбора («общий диплом направления» у начатой до 295).
// В сохранение пишется только: v295/spec295 у заявок и дипломов, occ295 у диплома, path16().courses295, задачи
// pathCourse295 и поля chance295/roll295 у pathLicense. Случайные числа игры не тратятся, кроме броска экзамена на
// допуск — один, как у прежнего license16.

const prof295On=typeof prof295Data!=='undefined'&&typeof prof290Data!=='undefined'&&typeof spec290==='function'&&typeof programs16!=='undefined';
const prof295Base={};
for(const k of ['jobEligibility16','jobDetailData20','jobNeed273','license16','licenseQuote2756','licenseMenu2756','licenseDiplomas2756',
 'programName26','apply16','monthPath16','finishTask','programDetails16','programDetailData20','trainingPrograms68'])prof295Base[k]=typeof window[k]==='function'?window[k]:null;
const ord295={certificate:0,vocational:1,bachelor:2,master:3,phd:4};
const letterOrd295={K:0,C:1,B:2,M:3,P:4};
const draft295={}; /* выбранная специальность в карточке программы: id программы → id специальности (не в сохранении) */

// ---------- словарь: кто кого открывает ----------
const opens295={},adjacent295={};
if(prof295On)for(const [id,sp] of Object.entries(prof290Data.specs)){
 for(const [pid] of sp.g||[])(opens295[pid]??=[]).push(id);
 for(const pid of sp.a||[])(adjacent295[pid]??=[]).push(id);
}
function inGame295(id){return typeof graduates290==='function'&&graduates290(id).length>0;}
function specName295(id){return spec290(id)?.n||'';}
// Достаёт ли специальность до ступени: база направления — общая программа, она есть на любой ступени заведения.
function specReaches295(id,level){const sp=spec290(id);return !!sp&&(!!sp.base||[...String(sp.l||'')].some(ch=>(letterOrd295[ch]??-1)>=(ord295[level]??9)));}

// ---------- путь входа профессии в стране ----------
const entryCache295=new Map(),reachCache295=new Map();
function entry295(pid,cc){
 if(!prof295On)return null;
 const key=pid+'|'+cc;
 if(!entryCache295.has(key))entryCache295.set(key,entryRaw295(pid,cc));
 return entryCache295.get(key);
}
// Есть ли в стране программа, после которой профессия открывается на этой ступени (подготовка по профессии, своя
// специальность программы или выбор у общей программы). Ужесточение ступени по стране — только если есть где учиться.
function reachable295(pid,cc,level){
 const key=pid+'|'+cc+'|'+level;
 if(!reachCache295.has(key))reachCache295.set(key,programs16.some(q=>q.country===cc&&progOpens295(q,pid,{dip:level})));
 return reachCache295.get(key);
}
function entryRaw295(pid,cc){
 const p=profession16(pid);
 if(!p||!p.required||prof295Data.skip[pid]||typeof softGates290!=='undefined'&&softGates290[pid])return null;
 const path=prof290Data.paths[pid]?.[cc]||null,pr=prof290Data.profs[pid]||null;
 const e=path&&path.entry||pr&&pr.e||null,E=e&&prof295Data.entry[e];
 if(!E)return null;
 let dip=E.dip;
 if(dip&&E.uni&&(ord295[p.required]??0)>ord295[dip])dip=p.required;
 if(dip&&e==='uni'&&path&&path.steps&&new RegExp(prof295Data.masterSteps).test(path.steps))dip='master';
 // Ужесточение ступени по стране — только если в стране есть где так выучиться; иначе ступенью ниже, до прежней.
 const lv=['vocational','bachelor','master','phd'];
 while(dip&&p.required&&ord295[dip]>ord295[p.required]&&!reachable295(pid,cc,dip))dip=lv[lv.indexOf(dip)-1];
 return {e,dip,course:!!E.course,lic:!!E.lic||!!p.license,any:prof295Data.anyField[pid]||null,conf:path?.conf||null,steps:path?.steps||''};
}
function x295(){return s&&s.path16?path16():null;}
function courseDone295(pid){const x=x295();return !!x&&Array.isArray(x.courses295)&&x.courses295.includes(pid);}
// Диплом по новым правилам — со специальностью или подготовкой по профессии. Диплом 295 без них (общая программа, у
// которой выбора не было, — до проверки 295 так записывались) — общий диплом направления, как старый.
function new295(d){return !!(d&&d.v295&&(d.spec295||d.occ295));}
function dipOpens295(d,pid){
 if(!new295(d))return false;
 if(d.occ295===pid)return true;
 const sp=spec290(d.spec295);if(!sp)return false;
 if((sp.g||[]).some(([g])=>g===pid))return true;
 return (sp.a||[]).includes(pid)&&courseDone295(pid);
}
// Можно ли работать по профессии p в стране cc по дипломам и курсам героя: path 'old' — старый диплом по прежним
// правилам (прежние ворота и допуск 275.6), 'free' — диплом не нужен, 'new' — по новым правилам (ok, via, diploma).
function route295(p,cc){
 const E=p&&entry295(p.id,cc);if(!E)return null;
 const x=x295(),ds=x?x.diplomas||[]:[];
 if(ds.some(d=>d&&!new295(d)&&d.field===p.field&&(ord295[d.level]??-1)>=ord295[p.required]))return {E,ok:true,path:'old'};
 if(E.dip===null)return {E,ok:true,path:'free'};
 const lv=ord295[E.dip],anyLv=E.any?ord295[E.any]:9;
 const fresh=ds.find(d=>new295(d)&&(ord295[d.level]??-1)>=lv&&(dipOpens295(d,p.id)||(ord295[d.level]??-1)>=anyLv));
 const loose=!fresh&&ds.find(d=>d&&!new295(d)&&(ord295[d.level]??-1)>=lv&&(E.any?(ord295[d.level]??-1)>=anyLv:d.field===p.field));
 const course=E.course&&courseDone295(p.id);
 const via=fresh?'diploma':loose?'old':course?'course':null;
 return {E,ok:!!via,path:'new',via,diploma:fresh||loose||null};
}
// Специальности, которые открывают профессию на нужной ступени (база направления — первой).
function needSpecs295(p,E){
 const list=(opens295[p.id]||[]).filter(id=>specReaches295(id,E.dip));
 return list.sort((a,b)=>(spec290(b)?.base?1:0)-(spec290(a)?.base?1:0));
}
function dipWhy295(p,E){
 if(E.any)return 'Обязателен диплом: '+levels16[E.any]+' · любое направление';
 const names=needSpecs295(p,E).slice(0,2).map(specName295);
 return 'Обязателен диплом: '+levels16[E.dip]+' · '+(names.length?names.join(' или '):fields16[p.field].name);
}
function courseSpec295(p){return (opens295[p.id]||[]).find(id=>/K/.test(spec290(id)?.l||''))||needSpecs295(p,{dip:'vocational'})[0]||null;}
function collegeSpec295(p){return needSpecs295(p,{dip:'vocational'})[0]||null;}
function courseWhat295(p){const sp=courseSpec295(p),cs=collegeSpec295(p);return 'курс «'+(sp?specName295(sp):p.title)+'» или диплом колледжа'+(cs?' «'+specName295(cs)+'»':'');}
function courseWhy295(p){return 'Нужен '+courseWhat295(p);}
function oldDipWhy295(p){return typeof diplomaWhy290==='function'?diplomaWhy290(p):'Обязателен диплом: '+levels16[p.required]+' · '+fields16[p.field].name;}

// ---------- специальность программы ----------
function generic295(p){return !!p&&!p.track45&&!p.subject26&&!p.occupation68;}
// Выбор у общей программы: специальности заведения на этой ступени с профессиями в игре; база — всегда.
function specChoices295(p){
 if(!prof295On||!generic295(p)||!prof295Data.levelLetters[p.level])return [];
 const letter=prof295Data.levelLetters[p.level];
 /* решение владелицы 03.12: у заведения специальность может быть только на части ступеней (prof290Data.uniLevels — магистратура
    библиотечного дела и архивоведения в us uk ca au) */
 const only=prof290Data.uniLevels&&prof290Data.uniLevels[p.university]||{};
 const ids=uniSpecialties290(p.university,p.field).filter(id=>String(only[id]||spec290(id)?.l||'').includes(letter)&&inGame295(id));
 const base=typeof baseSpec290!=='undefined'?baseSpec290[p.field]:null;
 if(base&&!ids.includes(base))ids.unshift(base);
 return ids;
}
function defaultSpec295(p){
 const ch=specChoices295(p);
 if(ch.includes(draft295[p.id]))return draft295[p.id];
 const base=typeof baseSpec290!=='undefined'?baseSpec290[p.field]:null;
 return ch.includes(base)?base:ch[0]||null;
}
// Специальность, с которой подаётся заявка: у общей программы — выбранная, у остальных — своя.
function applySpec295(p){return generic295(p)?defaultSpec295(p):specialty290(p);}
// Живая заявка или учёба героя на этой программе — любая, и поданная до 295: специальность у неё закреплена (у заявки
// без v295 — общий диплом направления), выбора в карточке нет.
const liveStatus295=['submitted','offered','accepted','enrolled'];
function liveApp295(pid){
 const x=s&&s.path16;if(!x)return null;
 if(x.study&&x.study.program===pid)return (x.applications||[]).find(q=>q&&q.id===x.study.application)||{program:pid,study:true};
 return (x.applications||[]).find(a=>a&&a.program===pid&&liveStatus295.includes(a.status))||null;
}
// Специальность живой заявки (null — общий диплом направления).
function appSpec295(a){return a&&a.v295&&a.spec295||null;}
function liveSpec295(p){
 if(!generic295(p))return null;
 const sp=appSpec295(liveApp295(p.id)),base=typeof baseSpec290!=='undefined'?baseSpec290[p.field]:null;
 return sp&&sp!==base?sp:null;
}
const specLabel295='Специаль\u00ADность'; /* мягкий перенос: на телефоне колонка подписи 76 px, слово шире */
const generalText295='общая программа — диплом направления';

if(prof295On){
 if(prof295Base.programName26)programName26=function(p,...rest){
  try{
   if(p&&p.subjectLabel295)return p.subjectLabel295;
   const sp=liveSpec295(p);if(sp)return specName295(sp);
  }catch(e){console.error(e);}
  return prof295Base.programName26.call(this,p,...rest);
 };
 if(prof295Base.apply16)apply16=function(programId,...rest){
  const x=s&&!s.dead?path16():null,p=prog16(programId),before=new Set(x?x.applications.map(a=>a.id):[]);
  let spec=null;try{spec=p?applySpec295(p):null;}catch(e){console.error(e);}
  const r=prof295Base.apply16.call(this,programId,...rest);
  /* общая программа без специальностей (у ремёсел и сервиса нет базы направления) — обычная заявка: диплом направления, как до 295 */
  try{if(x&&p&&(spec||p.occupation68))for(const a of x.applications)if(a&&!before.has(a.id)&&a.program===programId){a.v295=1;a.spec295=spec||null;}}catch(e){console.error(e);}
  return r;
 };
 // Диплом: учёба по заявке 295 — диплом 295 со специальностью (название — programName26 выше, пока учёба жива).
 if(prof295Base.monthPath16)monthPath16=function(...args){
  const x=s?path16():null,t=x&&x.study,a=t&&x.applications.find(q=>q.id===t.application),n=x?x.diplomas.length:0;
  const r=prof295Base.monthPath16.apply(this,args);
  try{
   if(a&&a.v295&&(a.spec295||prog16(t.program)?.occupation68)&&x.diplomas.length>n){
    const p=prog16(t.program);
    for(const d of x.diplomas.slice(n))if(d&&d.program46===t.program&&!d.v295){d.v295=1;d.spec295=a.spec295??null;if(p&&p.occupation68)d.occ295=p.occupation68;}
   }
  }catch(e){console.error(e);}
  return r;
 };
 // Что показать в строке «Специальность»: {a — живая заявка или учёба, cur — специальность, general — диплом направления,
 // pick — можно выбирать}. Только у общей программы направления (не сертификат).
 function specView295(p){
  if(!p||!generic295(p)||p.level==='certificate')return null;
  const a=liveApp295(p.id);
  if(a){const cur=appSpec295(a);return {a,cur,general:!cur,pick:[],old:!a.v295};}
  const ch=specChoices295(p),cur=ch.length?defaultSpec295(p):null;
  return {a:null,cur,general:!cur,pick:ch.length>1?ch:[],old:false};
 }
 function specValue295(V){return V.cur?specName295(V.cur):V.old?'общий диплом направления':generalText295;}
 // «Подробнее» программы: «Специальность» — выбранная, закреплённая заявкой или «общая программа».
 if(prof295Base.programDetailData20)programDetailData20=function(p,...rest){
  const d=prof295Base.programDetailData20.call(this,p,...rest);
  try{
   const V=specView295(p);
   if(V&&d&&Array.isArray(d.sections)){
    const rows=[fact20('Специальность',specValue295(V))],who=V.cur?graduatesText290(V.cur,12):'';
    if(who)rows.push(fact20('Кого обычно выпускает',who));
    const sec=d.sections.find(g=>g.title==='Специальность');
    if(sec)sec.rows=rows;else{const at=d.sections.findIndex(g=>g.title==='Программа');d.sections.splice(at<0?0:at+1,0,section20('Специальность',rows));}
   }
  }catch(e){console.error(e);}
  return d;
 };
 // Карточка программы: строка «Специальность» и настройка «Специальность · …» (если есть из чего выбирать и заявки нет).
 if(prof295Base.programDetails16)programDetails16=function(id,...rest){
  const p=prog16(id);let V=null;
  try{V=specView295(p);}catch(e){console.error(e);}
  if(!V)return prof295Base.programDetails16.call(this,id,...rest);
  const cur=V.cur,ch=V.pick,old=show;
  const tmp=function(title,text,opts,...more){
   show=old;
   try{
    if(ch.length&&Array.isArray(opts)){
     const extra=ch.map(sid=>({label:'Специальность · '+specName295(sid),
      hint:(sid===cur?'выбрана · ':'')+'выпускает: '+lower295(graduatesText290(sid,3)),fn:()=>{draft295[p.id]=sid;programDetails16(p.id);}}));
     const i=opts.findIndex(o=>o&&/^Назад/.test(String(o.label||'')));
     opts=i>=0?[...opts.slice(0,i),...extra,...opts.slice(i)]:[...opts,...extra];
    }
    if(typeof nextCard273!=='undefined'&&nextCard273&&typeof nextCard273.build==='function'){
     const nb=nextCard273.build;
     nextCard273.build=function(...z){
      const card=nb.apply(this,z);
      try{
       const who=cur?graduatesText290(cur,4):'';
       const row={label:specLabel295,value:specValue295(V),note:who?'выпускает: '+lower295(who):''};
       card.rows=card.rows||[];card.rows.splice(Math.min(1,card.rows.length),0,row);
       if(ch.length){card.settings=[...(card.settings||[]),/^Специальность · /];card.settingsTitle=card.settingsTitle||'Специальность';}
       for(const m of card.more||[])if(m&&m.title==='Специальность'){const w=cur?graduatesText290(cur):'';m.text=cur?specName295(cur)+'.'+(w?' Кого обычно выпускает: '+lower295(w)+'.':''):'Общая программа — диплом направления «'+fields16[p.field].name+'».';}
      }catch(e){console.error(e);}
      return card;
     };
    }
   }catch(e){console.error(e);}
   return old.call(this,title,text,opts,...more);
  };
  show=tmp;
  try{return prof295Base.programDetails16.call(this,id,...rest);}finally{if(show===tmp)show=old;}
 };
}
function lower295(t){t=String(t||'');return /^.[А-ЯЁA-Z]/.test(t)?t:t.charAt(0).toLowerCase()+t.slice(1);}

// ---------- «Где учиться»: программы, которые дают нужную специальность ----------
function progOpens295(q,pid,E){
 if((ord295[q.level]??-1)<ord295[E.dip]||q.level==='certificate')return null;
 if(q.occupation68)return q.occupation68===pid?specialty290(q)||'occ':null;
 if(!generic295(q)){const sp=specialty290(q);return sp&&(opens295[pid]||[]).includes(sp)?sp:null;}
 return specChoices295(q).find(id=>(opens295[pid]||[]).includes(id))||null;
}
if(prof295On&&prof295Base.trainingPrograms68)trainingPrograms68=function(role,country,...rest){
 const list=prof295Base.trainingPrograms68.call(this,role,country,...rest);
 try{
  const p=profession16(role),E=p&&entry295(role,country);
  if(!E||!E.dip||E.any)return list;
  const out=[];
  for(const q of programs16){
   if(q.country!==country)continue;
   const sp=progOpens295(q,role,E);if(!sp)continue;
   /* строка — всегда под специальностью этой профессии; выбор ставится при клике по строке (trainingMenu68 ниже),
      а не при показе списка: иначе программа запоминала бы специальность первой просмотренной профессии */
   if(generic295(q)&&sp!=='occ')out.push({...q,subjectLabel295:specName295(sp),spec295For:sp});
   else out.push(q);
  }
  // Одна программа на заведение (как прежний список 279.1): самая близкая ступень, подготовка по профессии — первой,
  // программа на языке страны — раньше копии на другом языке.
  const lang=country16[country]?.[0];
  out.sort((a,b)=>(ord295[a.level]-ord295[b.level])||((b.occupation68===role)-(a.occupation68===role))||((b.language===lang)-(a.language===lang)));
  const seen=new Set(),one=out.filter(q=>!seen.has(q.university)&&seen.add(q.university));
  return one.length?one:list;
 }catch(e){console.error(e);return list;}
};

// ---------- курс ----------
function courseQuote295(pid,cc){
 if(!prof295On||!s)return null;
 cc=cc||s.country;
 const p=profession16(pid);if(!p)return null;
 const E=entry295(pid,cc),x=path16();
 let spec=null,kind=null;
 if(E&&E.course){spec=courseSpec295(p);kind='entry';}
 if(!kind){const d=(x.diplomas||[]).find(d=>new295(d)&&(spec290(d.spec295)?.a||[]).includes(pid));if(d){spec=d.spec295;kind='adjacent';}}
 if(!kind)return null;
 const C={...prof295Data.course.default,...(kind==='adjacent'?prof295Data.course.adjacent:{}),...(prof295Data.course.profs[pid]||{})};
 const name=kind==='entry'?specName295(spec)||p.title:'Переподготовка · '+p.title;
 const fee=c().cost*C.fee*C.months;
 const live=(s.clock.tasks||[]).find(t=>t.kind==='pathCourse295'&&t.profession===pid&&!['completed','cancelled'].includes(t.state))||null;
 const q={p,pid,country:cc,kind,spec,name,months:C.months,hours:C.hours,fee,live,done:courseDone295(pid),E};
 q.young=s.age<16;
 q.money=expenseAvailable231()+1e-6<fee;
 q.ready=!q.done&&!q.live&&!q.young&&!q.money&&!s.dead;
 return q;
}
function startCourse295(pid,cc,back=null,backLabel=null){
 const q=courseQuote295(pid,cc);
 if(!q)return false;
 if(!q.ready)return toast(q.done?'Этот курс уже пройден.':q.live?'Курс уже идёт.':q.young?'Курсы — с 16 лет.':'Не хватает '+money(q.fee)+' на курс.'),false;
 const go=()=>{
  const r=courseQuote295(pid,cc);if(!r||!r.ready)return;
  if(!spend231(r.fee,'trajectory16'))return toast('Не хватает '+money(r.fee)+' на курс.');
  task16('pathCourse295','Курс · '+r.name,r.months,{profession:pid,spec295:r.spec,country:r.country},r.hours);
 };
 if(typeof gate276==='function'&&!gate276({label:'Курс · '+q.name,hours:q.hours,area:'plans',go,back:()=>courseMenu295(pid,cc,back,backLabel)}))return false;
 go();
 return true;
}
// back — куда вернуться, backLabel — подпись («Назад к вакансии», «Назад к списку», «Назад к допуску»).
function courseMenu295(pid,cc,back=null,backLabel=null){
 const q=courseQuote295(pid,cc);if(!q)return;
 const p=q.p,again=()=>courseMenu295(pid,cc,back,backLabel);
 const lic=q.E&&q.E.lic&&!(typeof route295==='function'&&route295(p,q.country)?.path==='old');
 const text=(q.kind==='entry'?'Курс «'+q.name+'» открывает профессию «'+p.title+'» без колледжа.':
  'Переподготовка к профессии «'+p.title+'» после вашего диплома.')+' Курс идёт в любом городе: '+q.months+' мес. по '+q.hours+' ч в неделю, оплата '+money(q.fee)+' сразу.'+
  (lic?' Дальше — '+lower295(licData295(pid,q.country).how)+'.':'');
 const need=[];
 if(!q.done&&!q.live){
  if(q.young)need.push({text:'Курсы — с 16 лет',when:'через '+(16-s.age)+' '+plural273(16-s.age,'год','года','лет')});
  if(q.money)need.push({text:'На курс нужно '+money(q.fee),when:'на счёте '+money(Math.max(0,expenseAvailable231()))});
 }
 if(typeof nextCard273!=='undefined')nextCard273={kind:'course295',area:'Учёба',title:'Курс · '+q.name,h2:'sub',build:()=>{
  const card={rows:[],need,more:[],main:['Записаться на курс'],text:false};
  card.rows.push({label:'Получите',value:'профессия «'+p.title+'»',note:lic?'потом '+lower295(licData295(pid,q.country).how):''});
  if(q.done)card.status={text:'Курс пройден',tone:'ok'};
  else if(q.live)card.status={text:'Курс идёт · '+answerIn273(taskLeft273(q.live),'закончится'),tone:'wait'};
  else{card.rows.push({label:'Срок',value:q.months+' мес. · '+q.hours+' ч/нед.'});card.rows.push({label:'Цена',value:money(q.fee)+' сразу'});}
  card.more.push({title:'Как это устроено',text});card.moreHint='как это устроено';
  return card;
 }};
 try{
  show('Курс',text,[
   {label:'Записаться на курс',hint:q.months+' мес. · '+q.hours+' ч/нед. · '+money(q.fee),disabled:!q.ready,
    why:q.done?'Курс уже пройден':q.live?'Курс уже идёт':q.young?'Курсы — с 16 лет':q.money?'Не хватает '+money(q.fee):'',
    fn:()=>{const before=(s.clock.tasks||[]).length;startCourse295(pid,cc,back,backLabel);if((s.clock.tasks||[]).length>before){save();if(back)back();else again();}}},
   {label:back?backLabel||'Назад':'Закрыть',fn:()=>{if(back)back();}}
  ]);
 }finally{if(typeof nextCard273!=='undefined')nextCard273=null;}
}
if(prof295On&&prof295Base.finishTask)finishTask=function(t,...rest){
 try{
  if(t&&t.kind==='pathCourse295'&&!['cancelled','paused','completed'].includes(t.state)){
   const x=path16(),p=profession16(t.profession);
   x.courses295??=[];
   if(p&&!x.courses295.includes(p.id)){
    x.courses295.push(p.id);
    const R=route295(p,t.country||s.country),lic=R&&R.path==='new'&&R.E.lic&&!x.licenses.includes(p.id+':'+(t.country||s.country));
    log('Курс пройден',String(t.label||'').replace(/^Курс · /,'')+'. Теперь открыта профессия «'+p.title+'»'+(lic?'; дальше — '+lower295(licData295(p.id,t.country||s.country).how):'')+'.','Квалификация',true);
   }
  }
 }catch(e){console.error(e);}
 return prof295Base.finishTask.call(this,t,...rest);
};

// ---------- допуск по стране и профессии ----------
function licData295(pid,cc){
 const L=prof295Data.license;
 return {...L.default,...(L.profs[pid]||{}),...((L.countries[pid]||{})[cc]||{})};
}
// Диплом своей страны даёт допуск сам (prof295Data.homeDiplomaLicense295, как в 275.6): у профессий с допуском 275.6
// (p.license), если профессия открыта по диплому, полученному в этой стране (новому или старому «по новым правилам»).
// Запись — как у homeLicenses2756 (path16().licenses и licenseFrom2756). Новые допуски 295 (сварщик, парикмахер,
// воспитатель, госслужба) — экзамен при любом значении; курс допуска не даёт.
function homeOwn295(R,cc){
 const d=R&&R.path==='new'&&R.ok&&R.via!=='course'?R.diploma:null;
 return d&&!d.legacy&&d.country===cc?d:null;
}
function homeLic295(p,cc,R){
 if(!prof295Data.homeDiplomaLicense295||!p||!p.license)return false;
 const d=homeOwn295(R,cc);if(!d)return false;
 const x=path16(),key=p.id+':'+cc;
 if(!x.licenses.includes(key)){x.licenses.push(key);(x.licenseFrom2756??={})[key]={diploma:d.id||null,tick:s.clock.ticks};}
 return true;
}
// Причина «нужен допуск» у пути 'new' (null — допуск есть или не нужен): после своего диплома или курса — конкретно,
// каким экзаменом; диплом другой страны — прежняя строка 275.6.
function licWhy295(p,cc,R){
 if(!R||R.path!=='new'||!R.ok||!R.E.lic)return null;
 if(path16().licenses.includes(p.id+':'+cc)||homeLic295(p,cc,R))return null;
 const how=lower295(licData295(p.id,cc).how);
 if(R.via==='course')return 'После курса — '+how;
 if(homeOwn295(R,cc))return 'После диплома — '+how;
 return licenseWhy2756;
}
function licQuote295(id,cc){
 if(!prof295On||!s||!countries[cc])return null;
 const p=profession16(id),R=p&&route295(p,cc);
 if(!R||R.path!=='new'||!R.E.lic)return null;
 const L=licData295(id,cc),x=path16();
 const lang=typeof licenseLanguage27912==='function'?licenseLanguage27912(cc,p):country16[cc][0];
 const fee=c().cost*L.fee,key='license-'+id+'-'+cc,retryAt=x.retry[key]||0;
 const live=(s.clock.tasks||[]).find(t=>t.kind==='pathLicense'&&t.profession===id&&t.country===cc&&!['completed','cancelled'].includes(t.state))||null;
 const auto=homeLic295(p,cc,R);
 const q={p,country:cc,lang,fee,months:L.months,hours:L.hours,chance:L.chance,retry:L.retry,retryAt,own:auto?R.diploma:null,diploma:R.diploma||null,live,
  has:auto||x.licenses.includes(id+':'+cc),how:L.how,conf:L.conf,route:R,v295:true};
 q.noDiploma=!R.ok;
 q.langShort=level16(lang)<p.language;
 q.wait=s.clock.ticks<retryAt;
 q.money=expenseAvailable231()<fee;
 q.ready=!q.has&&!q.live&&!q.noDiploma&&!q.langShort&&!q.wait&&!q.money;
 return q;
}
function licNotReady295(q){return q.has?'Допуск уже есть':q.live?'Документы уже рассматриваются':q.noDiploma?(q.route.E.course?'Сначала нужен курс':'Сначала нужен диплом'):q.langShort?'Сначала нужен местный язык':q.wait?'Новая попытка — '+sinceMonth273(q.retryAt):q.money?'Не хватает '+money(q.fee):'';}
// Подача — через «Неделя не сходится» (госслужба — 6 мес. по 6 ч), как курс; back — куда вернуться из окна недели.
function license295(id,cc,back=null,backLabel=null){
 const q=licQuote295(id,cc);if(!q)return false;
 if(!q.ready)return toast(licNotReady295(q)+'.'),false;
 const go=()=>{
  const r=licQuote295(id,cc);if(!r||!r.ready)return;
  if(!spend231(r.fee,'trajectory16'))return toast('Не хватает '+money(r.fee)+'.');
  path16().retry['license-'+id+'-'+cc]=s.clock.ticks+r.retry;
  const roll=Math.random(); /* один бросок, как у license16; прежнее «roll < 0,8» = «roll295 < шанс страны» */
  task16('pathLicense','Профессиональный допуск · '+r.p.title,r.months,{profession:id,country:cc,roll:roll*.8/Math.max(.01,r.chance),roll295:roll,chance295:r.chance},r.hours);
 };
 if(typeof gate276==='function'&&!gate276({label:'Допуск · '+q.p.title,hours:q.hours,area:'plans',go,back:()=>licenseMenu295(id,cc,back,backLabel)}))return false;
 go();
 return true;
}
/* 275.63: какой диплом нужен — «нужна магистратура», «нужен бакалавриат» */
function needLevel27563(k){return ({vocational:'нужно профессиональное образование',bachelor:'нужен бакалавриат',master:'нужна магистратура',phd:'нужна степень PhD',certificate:'нужно дополнительное образование'})[k]||('нужно: '+lower273(levels16[k]||k));}
function chanceText295(c){return c>=1?'Если документы в порядке, отказа не будет.':c>=.95?'Отказывают редко.':'С первого раза проходят примерно '+Math.round(c*100)+'%.';}
function licenseMenu295(id,cc,back=null,backLabel=null){
 const q=licQuote295(id,cc);if(!q)return;
 const p=q.p,where=inCountry27536(cc),again=()=>licenseMenu295(id,cc,back,backLabel);
 const exam=lang16[q.lang]+' '+cefr16[p.language],R=q.route;
 const text=q.own?'Диплом получен '+where+': допуск он даёт сам.':q.has?'Допуск '+where+' уже есть.':
  'Чтобы работать по профессии «'+p.title+'» '+where+', нужен допуск: '+q.how+' (язык — '+lower273(exam)+'). '+
  'Это займёт '+q.months+' мес. по '+q.hours+' ч в неделю, оформление — '+money(q.fee)+' сразу. '+chanceText295(q.chance)+
  (q.chance<1?/* 275.63 */' Если не получится, новая попытка — '+lower273(sinceMonth273(s.clock.ticks+q.retry))+', оформление и оплата снова.':'');
 const need=[];
 if(!q.has&&!q.live){
  if(q.noDiploma){
   const cq=R.E.course?courseQuote295(id,cc):null;
   if(cq)need.push({text:courseWhy295(p),short:'сначала нужен курс',fix:{label:'Пройти курс',hint:cq.months+' мес. · '+money(cq.fee),fn:()=>courseMenu295(id,cc,again,'Назад к допуску')}});
   else need.push({text:dipWhy295(p,R.E),short:'сначала нужен диплом',fix:{label:'Где учиться',hint:levels16[R.E.any||R.E.dip],fn:()=>trainingMenu68(id,cc)}});
  }
  if(q.langShort)need.push(langNeed273(q.lang,p.language,again));
  if(q.wait)need.push({text:'Новая попытка',when:sinceMonth273(q.retryAt)});
  if(q.money)need.push({text:'На оформление нужно '+money(q.fee),when:'на счёте '+money(Math.max(0,s.cash))});
 }
 const base=R.via==='course'?'курс «'+specName295(courseSpec295(p))+'» пройден':q.diploma&&typeof licenseDiplomaText2756==='function'?licenseDiplomaText2756(q.diploma):'';
 if(typeof nextCard273!=='undefined')nextCard273={kind:'license2756',area:'Работа',title:p.title+' · '+countries[cc].name,h2:'sub',build:()=>{
  const card={rows:[],need,more:[],main:['Подать документы на допуск'],text:false};
  card.rows.push({label:R.via==='course'?'Ваш курс':'Ваш диплом',value:base||'нужного пока нет'+(R.E.course?'':' · '+needLevel27563(R.E.any||R.E.dip)),note:base?'':R.E.course?courseWhat295(p):''}); /* 275.63: «нужного пока нет · нужна магистратура» */
  if(q.own)card.status={text:'Допуск есть: диплом этой страны',tone:'ok'};
  else if(q.has)card.status={text:'Допуск '+where+' уже есть',tone:'ok'};
  else if(q.live)card.status={text:'Документы на допуск рассматриваются · '+answerIn273(taskLeft273(q.live),'итог'),tone:'wait'};
  if(!q.has){
   card.rows.push({label:'Как получить',value:q.how,note:'язык — '+lower273(exam)});
   card.rows.push({label:'Срок',value:q.months+' мес. · '+q.hours+' ч/нед.'});
   card.rows.push({label:'Цена',value:money(q.fee)+' сразу',note:q.chance<1?/* 275.63 */'если не получится — новая попытка '+sinceMonth273(s.clock.ticks+q.retry)+', оформление и оплата снова':''});
   if(q.chance<1)card.chance={label:'С первого раза',p:q.chance};
  }
  card.more.push({title:'Как это устроено',text});card.moreHint='как это устроено';
  return card;
 }};
 try{
  show('Профессиональный допуск',text,[
   {label:'Подать документы на допуск',hint:q.has?'':q.months+' мес. · '+money(q.fee)+(q.chance<1?' · шанс '+Math.round(q.chance*100)+'%':''),disabled:!q.ready,
    why:q.langShort&&!q.has&&!q.live&&!q.noDiploma?'Сначала '+lower273(exam):licNotReady295(q),
    fn:()=>{const before=(s.clock.tasks||[]).length;license295(id,cc,back,backLabel);if((s.clock.tasks||[]).length>before){save();if(back)back();else again();}}},
   {label:back?backLabel||'Назад':'Закрыть',fn:()=>{if(back)back();}}
  ]);
 }finally{if(typeof nextCard273!=='undefined')nextCard273=null;}
}
if(prof295On){
 // Диплом 295 (со специальностью) в списке «диплом даёт допуск сам» (275.6): при homeDiplomaLicense295 — только тот,
 // что открывает профессию; иначе — никакой (после него экзамен, licQuote295). Старые и общие дипломы — как в 275.6.
 if(prof295Base.licenseDiplomas2756)licenseDiplomas2756=function(p,...args){
  const r=prof295Base.licenseDiplomas2756.call(this,p,...args);
  return Array.isArray(r)?r.filter(d=>!new295(d)||!!prof295Data.homeDiplomaLicense295&&!!p&&dipOpens295(d,p.id)):r;
 };
 if(prof295Base.licenseQuote2756)licenseQuote2756=function(id,country,...rest){
  try{const q=licQuote295(id,country);if(q)return q;}catch(e){console.error(e);}
  return prof295Base.licenseQuote2756.call(this,id,country,...rest);
 };
 if(prof295Base.license16)license16=function(id,country,...rest){
  try{if(licQuote295(id,country))return license295(id,country);}catch(e){console.error(e);}
  return prof295Base.license16.call(this,id,country,...rest);
 };
 if(prof295Base.licenseMenu2756)licenseMenu2756=function(id,country,back,...rest){
  try{if(licQuote295(id,country))return licenseMenu295(id,country,back??null,back?'Назад к вакансии':null);}catch(e){console.error(e);}
  return prof295Base.licenseMenu2756.call(this,id,country,back,...rest);
 };
}

// ---------- ворота вакансии ----------
if(prof295On&&prof295Base.jobEligibility16)jobEligibility16=function(v,...rest){
 const r=prof295Base.jobEligibility16.call(this,v,...rest);
 try{
  const p=v&&profession16(v.profession),R=p&&s&&route295(p,v.country);
  if(R&&r&&Array.isArray(r.why)){
   const old=oldDipWhy295(p);let at=r.why.indexOf(old);
   if(at>=0)r.why.splice(at,1);
   if(R.path!=='old'){
    const li=r.why.indexOf(licenseWhy2756);if(li>=0){r.why.splice(li,1);if(at<0||li<at)at=li;}
    const add=[];
    if(!R.ok)add.push(R.E.course?courseWhy295(p):dipWhy295(p,R.E));
    else{const lw=licWhy295(p,v.country,R);if(lw)add.push(lw);}
    if(add.length)r.why.splice(at>=0?Math.min(at,r.why.length):r.why.length,0,...add);
   }
  }
 }catch(e){console.error(e);}
 return r;
};
if(prof295On&&prof295Base.jobNeed273)jobNeed273=function(w,v,p,...rest){
 try{
  const R=p&&v&&s&&route295(p,v.country);
  if(R&&R.path!=='old'&&typeof w==='string'){
   const back=()=>jobDetails16(v.id),backLabel='Назад к вакансии';
   if(w===courseWhy295(p)){
    const q=courseQuote295(p.id,v.country);
    if(q&&q.live)return {text:w,when:'курс идёт, '+answerIn273(taskLeft273(q.live),'закончится')};
    if(q)return {text:w,short:'сначала нужен курс',fix:{label:'Пройти курс',hint:q.months+' мес. · '+money(q.fee),fn:()=>courseMenu295(p.id,v.country,back,backLabel)}};
   }
   if(R.path==='new'&&w===dipWhy295(p,R.E))return {text:w,short:'сначала нужен диплом',fix:{label:'Где учиться',hint:levels16[R.E.any||R.E.dip],fn:()=>trainingMenu68(p.id,v.country)}};
   if(w===licenseWhy2756||/^После (диплома|курса) — /.test(w)){
    const q=licQuote295(p.id,v.country);
    if(q&&q.live)return {text:w,when:'документы рассматриваются, '+answerIn273(taskLeft273(q.live),'итог')};
    if(q)return {text:w,short:'сначала нужен допуск',fix:{label:'Подать на допуск',hint:q.months+' мес. · '+money(q.fee),fn:()=>licenseMenu295(p.id,v.country,back,backLabel)}};
   }
  }
 }catch(e){console.error(e);}
 return prof295Base.jobNeed273.call(this,w,v,p,...rest);
};
// Окно вакансии («Подробнее»): «Обязательное образование» и «Профессиональный допуск» — по тем же воротам.
if(prof295On&&prof295Base.jobDetailData20)jobDetailData20=function(v,...rest){
 const d=prof295Base.jobDetailData20.call(this,v,...rest);
 try{
  const p=v&&profession16(v.profession),R=p&&s&&route295(p,v.country);
  if(R&&R.path!=='old'&&d&&Array.isArray(d.sections)){
   const E=R.E,has=path16().licenses.includes(p.id+':'+v.country)||homeLic295(p,v.country,R),cq=E.course?courseQuote295(p.id,v.country):null;
   const value=R.path==='free'?'не нужно':E.course?courseWhat295(p):dipWhy295(p,E).replace(/^Обязателен диплом: /,'');
   let eduSec=null;
   for(const sec of d.sections)for(const row of sec.rows||[]){
    if(row.label==='Обязательное образование'){row.ok=R.ok;row.value=value;row.help=R.ok?'':E.course?'Курс идёт в любом городе; оформление ниже.':'Нужен диплом этой специальности указанной ступени или выше.';eduSec=sec;}
    if(row.label==='Профессиональный допуск'){row.ok=has||!E.lic;row.value=has?'Есть в стране вакансии':'Не оформлен';row.help=row.ok?'':'После диплома или курса — '+lower295(licData295(p.id,v.country).how)+'.';}
   }
   if(eduSec&&E.lic&&R.path==='new'&&!eduSec.rows.some(r=>r.label==='Профессиональный допуск')&&!d.sections.some(sec=>(sec.rows||[]).some(r=>r.label==='Профессиональный допуск'))){
    const i=eduSec.rows.findIndex(r=>r.label==='Обязательное образование');
    eduSec.rows.splice(i+1,0,check20('Профессиональный допуск',has,has?'Есть в стране вакансии':'Не оформлен','После диплома или курса — '+lower295(licData295(p.id,v.country).how)+'.'));
   }
   // Одна кнопка к «Где учиться» — «Где учиться на эту профессию» (careers68); прежняя «Подобрать обязательное
   // образование» вела в каталог направления, по новым воротам — туда же, куда и она.
   if(Array.isArray(d.actions)){
    d.actions=d.actions.filter(a=>a.label!=='Подобрать обязательное образование');
    if(!R.ok){
     if(cq&&!cq.done&&!cq.live)d.actions.unshift({label:'Пройти курс · '+cq.name,fn:()=>courseMenu295(p.id,v.country,()=>jobDetails16(v.id),'Назад к вакансии')});
     if(!E.course&&!d.actions.some(a=>a.label==='Где учиться на эту профессию'))d.actions.unshift({label:'Где учиться на эту профессию',fn:()=>trainingMenu68(p.id,v.country)});
    }
   }
  }
 }catch(e){console.error(e);}
 return d;
};

// «Где учиться» по профессии: ступень и специальность — по пути входа в стране; курс — первой строкой.
if(prof295On&&typeof trainingMenu68==='function'){
 const base=trainingMenu68;
 trainingMenu68=function(role,country,...rest){
  let E=null,r=null,cc=country;
  try{cc=country||s&&path16().view.country||s&&s.country;r=profession16(role);E=r&&s&&entry295(role,cc);}catch(e){console.error(e);}
  if(!E||!E.dip||typeof show!=='function')return base.call(this,role,country,...rest);
  const old=show;
  const tmp=function(title,text,opts,...more){
   show=old;
   try{
    const what=E.any?levels16[E.any]+' · любое направление':levels16[E.dip]+' · '+needSpecs295(r,E).slice(0,2).map(specName295).join(' или ');
    text=String(text??'').replace(countries[cc].name+' · '+levels16[r.required],countries[cc].name+' · '+what);
    // Клик по строке программы ставит её специальность этой профессии (черновик карточки) — до открытия карточки.
    const pick=new Map();
    for(const q of trainingPrograms68(role,cc))if(q&&q.spec295For)pick.set(q.id,q.spec295For);
    if(pick.size&&Array.isArray(opts))opts=opts.map(o=>o&&typeof o.fn==='function'?{...o,fn:pickFn295(o.fn,pick)}:o);
    const cq=E.course?courseQuote295(role,cc):null;
    if(cq&&Array.isArray(opts))opts=[{label:'Курс · '+cq.name,hint:cq.done?'пройден':cq.months+' мес. · '+cq.hours+' ч/нед. · '+money(cq.fee),fn:()=>courseMenu295(role,cc,()=>trainingMenu68(role,cc),'Назад к списку')},...opts];
   }catch(e){console.error(e);}
   return old.call(this,title,text,opts,...more);
  };
  show=tmp;
  try{return base.call(this,role,country,...rest);}finally{if(show===tmp)show=old;}
 };
}
// Строка «Где учиться» открывает карточку programDetails16(id): на один вызов перехватываем его и ставим черновик.
function pickFn295(fn,pick){
 return function(...a){
  const pd=programDetails16;let used=false;
  programDetails16=function(id,...r){
   if(!used){used=true;programDetails16=pd;const sp=pick.get(id);if(sp)draft295[id]=sp;}
   return pd.call(this,id,...r);
  };
  try{return fn.apply(this,a);}finally{if(!used)programDetails16=pd;}
 };
}
// Окно вакансии: «Оформить профессиональный допуск» (trajectory-ui16) — серая с причиной, если допуск оформить нельзя
// (нет диплома или курса, уже есть, рассматривается), иначе открывает окно допуска с ценой и сроком.
if(prof295On&&typeof jobDetails16==='function'){
 const base=jobDetails16;
 jobDetails16=function(id,application=false,...rest){
  const old=show;
  const tmp=function(title,text,opts,...more){
   show=old;
   try{
    const x=path16(),v=x.vacancies.find(v=>v.id===id);
    const i=Array.isArray(opts)?opts.findIndex(o=>o&&o.label==='Оформить профессиональный допуск'):-1;
    if(v&&i>=0){
     const q=licenseQuote2756(v.profession,v.country);
     if(q){
      const why=q.v295?licNotReady295(q):q.has?'Допуск уже есть':q.live?'Документы уже рассматриваются':q.noDiploma?'Сначала нужен диплом':'';
      const off=q.has||q.live||q.noDiploma;
      opts=[...opts];
      opts[i]={...opts[i],disabled:off,why:off?why:'',fn:()=>licenseMenu2756(v.profession,v.country,()=>jobDetails16(id,application))};
     }
    }
   }catch(e){console.error(e);}
   return old.call(this,title,text,opts,...more);
  };
  show=tmp;
  try{return base.call(this,id,application,...rest);}finally{if(show===tmp)show=old;}
 };
}
// Специальность нового диплома — своя (мягкие ворота 290 сверяют её у музейного педагога).
if(prof295On&&typeof diplomaSpecialty290==='function'){
 const base=diplomaSpecialty290;
 diplomaSpecialty290=function(d,...rest){return new295(d)?d.spec295||null:base.call(this,d,...rest);};
}
