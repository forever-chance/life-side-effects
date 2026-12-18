'use strict';
// Сборка 371 «Профессии, шаг 4 — пачка 3» (по образцу 368; данные — prof371-data.js, исследование и план —
// docs/prof371). 4 профессии, которых в словаре 290 не было: тьютор (сопровождение ребёнка с особыми потребностями),
// школьный психолог, социальный педагог (Педагогика), специалист опеки (Уход и здоровье, база — социальная работа);
// три новые специальности словаря 290 — «Инклюзивное образование и тьюторство», «Педагогическая психология»,
// «Социальная педагогика».
//
// • Профессии встают в конец professions16 после пачки 368: programs16 не меняется, новых id программ нет. У всех
//   license:false — допуск даёт путь входа «+ допуск» 295 (E.lic).
// • Пути, экзамены, стажировка, навыки, педагогика, практика — данными (словари 290/295, prof305-data.js,
//   skills318-data.js, pedagogy319-data.js, practice343-data.js). Здесь — то, что без кода не встанет:
//   – где в стране ни одно заведение не учит новой специальности, её дают заведения с базовой программой
//     направления «Педагогика с предметом» (обёртка uniSpecialties290);
//   – старый диплом педагогики (без v295) — база направления: тьютору и социальному педагогу годится, школьному
//     психологу — нет; старый диплом «Ухода и здоровья» опеку не открывает (обёртки route295, opensAt310);
//   – диплом другой страны у профессий «+ допуск» — экзамен на допуск в стране, без признания 310;
//   – старый диплом от стажировки 305 новой профессии не освобождает (pre305);
//   – люди мира — подмена с долей prof371Cfg.npc.share, с дипломом нужной специальности; родителей героя — нет;
//   – лестница 275.24, работодатели 271: набор организаций города — как до 371 (эта обёртка, внешняя, снимает свой
//     хвост), в нём — своё место, иначе ближайшее.
// Случайные числа игры не тратятся, отрисовка не пишет, в сохранение ничего нового не пишется.

const prof371On=typeof prof371Profs!=='undefined'&&typeof professions16!=='undefined'&&typeof profession16==='function';
const new371=new Set(prof371On?prof371Profs.map(r=>r[0]):[]);
const noNpc371=new Set(typeof prof371NoNpc!=='undefined'?prof371NoNpc:[]);
const oldOpens371=new Set(typeof prof371OldOpens!=='undefined'?prof371OldOpens:[]);
const B371={};
for(const k of ['uniSpecialties290','entry295','needSpecs295','finishAdultPlan55','familyMonth27','route295','opensAt310','dipNeed310','pre305',
 'adultJobEligible55','npcEligible27'])B371[k]=typeof window[k]==='function'?window[k]:null;

// ---------- профессии ----------
if(prof371On)for(const [id,title,field,required,salary,competition,remote,minSkill,language] of prof371Profs)
 if(!profession16(id))professions16.push({id,title,field,required,salary,competition,remote,license:false,minSkill,language,
  growth:competition>.6?1.8:1.4,experience45:0});

// ---------- лестница и работодатели ----------
if(prof371On){
 if(typeof ladder27524==='object')for(const [id,l] of Object.entries(prof371Ladder))if(!ladder27524[id])ladder27524[id]=l;
 if(typeof maxRank27524==='object')for(const [id,n] of Object.entries(prof371MaxRank))if(maxRank27524[id]==null)maxRank27524[id]=n;
 if(typeof orgProfFit271==='object')for(const [id,f] of Object.entries(prof371Org)){
  if(!orgProfFit271[id])orgProfFit271[id]=f;
  if(typeof orgPrefsCache271!=='undefined')orgPrefsCache271.delete(id);
 }
}
// Набор работодателей города считается без новых профессий: эта обёртка (внешняя) снимает хвост 371, обёртки 368 и
// 346 внутри — свои.
if(prof371On&&typeof orgRoster271==='function'){
 const base=orgRoster271;
 orgRoster271=function(country,city,...rest){
  const P=professions16,n=P.length,k=prof371Profs.length;
  if(typeof org271!=='undefined'&&org271.rosters&&org271.rosters.has(country+'|'+city)||n<k||!P.slice(n-k).every(p=>p&&new371.has(p.id)))
   return base.call(this,country,city,...rest);
  const tail=P.splice(n-k,k);
  try{return base.call(this,country,city,...rest);}
  finally{P.push(...tail);}
 };
}

const baseSpec371={};
if(prof371On&&typeof prof290Data!=='undefined')for(const [id,sp] of Object.entries(prof290Data.specs||{}))if(sp.base&&!baseSpec371[sp.f])baseSpec371[sp.f]=id;

// ---------- где учиться: дыры в данных заведений ----------
const fill371=['inclusive','edpsych','socialped'];
const uni371=new Map(),has371=new Map();
function uniOf371(id){
 if(!uni371.size&&typeof universities16!=='undefined')for(const u of universities16)uni371.set(u.id,u);
 return uni371.get(id)||null;
}
function hasSpec371(cc,sp){
 const k=cc+'|'+sp;
 if(!has371.has(k)){
  const f=prof290Data.specs[sp]?.f;
  has371.set(k,typeof universities16!=='undefined'&&universities16.some(u=>u.country===cc&&!u.retired2791&&B371.uniSpecialties290(u.id,f).includes(sp)));
 }
 return has371.get(k);
}
if(prof371On&&B371.uniSpecialties290)uniSpecialties290=function(uniId,field,...rest){
 const list=B371.uniSpecialties290.call(this,uniId,field,...rest);
 try{
  const base=baseSpec371[field];if(!base||!list.includes(base))return list;
  const u=uniOf371(uniId);if(!u||u.retired2791)return list;
  const add=fill371.filter(sp=>prof290Data.specs[sp]?.f===field&&!list.includes(sp)&&!hasSpec371(u.country,sp));
  return add.length?list.concat(add):list;
 }catch(e){console.error(e);return list;}
};

// ---------- перенос навыков 318 ----------
/* 371 (проверка): словарь 290 дописал прежним специальностям выпуск и смежность новых профессий («Юриспруденция» — смежна
   опеке, опеку выпускает «Социальная работа»), и перенос 318 между самими прежними специальностями сдвинулся
   (юриспруденция ↔ социальная работа — 0 → 0,5: навык соцработника у юриста и навык юриста у соцработника). Пары прежних
   специальностей — как до 371 (без новых профессий в выпуске и смежности), пары с новыми специальностями — по словарю.
   Кэш nb318Cache — память страницы (skills318.js), в сохранение не идёт. */
const sp371=new Set(fill371);
if(prof371On&&typeof nb318==='function'&&typeof prof290Data!=='undefined'){
 const base=nb318;
 const build=()=>{
  const S=prof290Data.specs,ids=Object.keys(S),save=[];
  let old=null;
  try{
   for(const id of ids){
    const sp=S[id];
    if(Array.isArray(sp.g)&&sp.g.some(r=>r&&new371.has(r[0]))){save.push([sp,'g',sp.g]);sp.g=sp.g.filter(r=>!(r&&new371.has(r[0])));}
    if(Array.isArray(sp.a)&&sp.a.some(p=>new371.has(p))){save.push([sp,'a',sp.a]);sp.a=sp.a.filter(p=>!new371.has(p));}
   }
   nb318Cache=null;base('');old=nb318Cache;
  }finally{for(const [sp,k,v] of save)sp[k]=v;}
  nb318Cache=null;base('');
  const full=nb318Cache;if(!old||!full)return;
  const out={};
  for(const i of ids){
   if(sp371.has(i)){out[i]=full[i]||[];continue;}
   const o=new Map(old[i]||[]),f=new Map(full[i]||[]),list=[];
   for(const j of ids){if(j===i)continue;const w=sp371.has(j)?f.get(j):o.get(j);if(w>0)list.push([j,w]);}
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

// ---------- старый диплом — база направления ----------
function oldDip371(d,p){return !!d&&typeof new295==='function'&&!new295(d)&&d.field===p.field;}
// Старый диплом другого направления, чья специальность выпускает профессию («Психология» в «Уходе» — школьного психолога).
function oldOther371(d,p){return !!d&&typeof new295==='function'&&!new295(d)&&d.field!==p.field&&oldGrads371(d,p);}
function oldGrads371(d,p){
 try{const sp=typeof diplomaSpecialty290==='function'?diplomaSpecialty290(d):null,S=sp&&spec290(sp);return !!S&&!S.base&&(S.g||[]).some(([g])=>g===p.id);}
 catch(e){return false;}
}
if(prof371On&&B371.route295)route295=function(p,cc,...rest){
 if(!p||!new371.has(p.id)||!s||!s.path16)return B371.route295.call(this,p,cc,...rest);
 const x=path16(),ds=x.diplomas||[];
 if(!ds.some(d=>oldDip371(d,p)||oldOther371(d,p)))return B371.route295.call(this,p,cc,...rest);
 let R;
 try{x.diplomas=ds.filter(d=>!oldDip371(d,p));R=B371.route295.call(this,p,cc,...rest);}
 finally{x.diplomas=ds;}
 try{
  if(R&&R.path==='new'&&!R.ok&&R.E&&R.E.dip&&!R.E.any){
   const lv=ord295[R.E.dip]??9;
   /* старый диплом той же специальности, что выпускает профессию (старый диплом соцработы — опеке), — годится всегда;
      база направления — только профессиям prof371OldOpens; старый диплом другого направления — только своей
      специальностью (старая программа психологии — школьному психологу) */
   const d=ds.find(d=>(ord295[d.level]??-1)>=lv&&(oldOther371(d,p)||oldDip371(d,p)&&(oldGrads371(d,p)||oldOpens371.has(p.id))));
   if(d)R={...R,ok:true,via:'diploma',diploma:d,base371:1};
  }
 }catch(e){console.error(e);}
 return R;
};
if(prof371On&&B371.opensAt310)opensAt310=function(d,p,cc,L,...rest){
 try{
  if(p&&new371.has(p.id)&&(oldDip371(d,p)||oldOther371(d,p))){
   const E=typeof entry295==='function'?entry295(p.id,cc):null;
   if(E){if(E.dip===null||!oldOpens371.has(p.id)&&!oldGrads371(d,p)||!oldDip371(d,p)&&!oldGrads371(d,p))return false;return L>=(ord295[E.dip]??9);}
  }
 }catch(e){console.error(e);}
 return B371.opensAt310.call(this,d,p,cc,L,...rest);
};
// Диплом другой страны у профессий «+ допуск» — экзамен на допуск в стране, без признания 310 (без допуска — признание).
if(prof371On&&B371.dipNeed310)dipNeed310=function(p,cc,...rest){
 try{if(p&&new371.has(p.id)){const E=typeof entry295==='function'?entry295(p.id,cc):null;if(E&&E.lic)return null;}}catch(e){console.error(e);}
 return B371.dipNeed310.call(this,p,cc,...rest);
};

// ---------- стажировка ----------
// У новых профессий прежних правил не было: стажировка (школьный психолог в us uk fr za) нужна и со старым дипломом.
if(prof371On&&B371.pre305)pre305=function(p,cc,...rest){
 if(p&&new371.has(p.id))return null;
 return B371.pre305.call(this,p,cc,...rest);
};

// ---------- «Обязателен диплом: … или …» — только специальности, которым учат в этой стране ----------
if(prof371On&&B371.entry295)entry295=function(pid,cc,...rest){
 const E=B371.entry295.call(this,pid,cc,...rest);
 if(E&&typeof E==='object'&&new371.has(pid)&&E.cc346!==cc)E.cc346=cc;
 return E;
};
const offered371=new Map();
function offeredIn371(cc,sp){
 const k=cc+'|'+sp;
 if(!offered371.has(k)){
  const f=prof290Data.specs[sp]?.f;
  offered371.set(k,typeof universities16!=='undefined'&&universities16.some(u=>u.country===cc&&!u.retired2791&&uniSpecialties290(u.id,f).includes(sp)));
 }
 return offered371.get(k);
}
if(prof371On&&B371.needSpecs295)needSpecs295=function(p,E,...rest){
 const list=B371.needSpecs295.call(this,p,E,...rest);
 try{
  if(p&&new371.has(p.id)&&E&&E.cc346&&Array.isArray(list)){const f=list.filter(sp=>offeredIn371(E.cc346,sp));if(f.length)return f;}
 }catch(e){console.error(e);}
 return list;
};

// ---------- родня и люди мира ----------
// Как у 346 и 368: пул выбора работы — прежний, новая профессия — подменой только что выбранной работы с долей
// prof371Cfg.npc.share (h2752 по человеку и месяцу), если подходит диплом нужной специальности (из любого
// направления: «Психология» → школьный психолог), тьютору — и без диплома из той же сферы.
if(prof371On&&B371.adultJobEligible55)adultJobEligible55=function(p,j,...rest){
 if(j&&new371.has(j.id))return false;
 return B371.adultJobEligible55.call(this,p,j,...rest);
};
if(prof371On&&B371.npcEligible27)npcEligible27=function(p,job,...rest){
 if(job&&new371.has(job.id))return false;
 return B371.npcEligible27.call(this,p,job,...rest);
};
const ordN371={certificate:0,vocational:1,bachelor:2,master:3,phd:4};
const courseNpc371=new Set(['inclusiontutor']);
function npcFits371(P,q,job){
 if(noNpc371.has(q.id))return false;
 let jf=null;try{jf=job&&profession16(job.profession)?.field;}catch(e){}
 /* как 369: без диплома — только из того же направления, что выбранная работа; тьютор (путь входа — курс) — тоже */
 if(!q.required||courseNpc371.has(q.id)&&jf===q.field)return !q.required?!!jf&&jf===q.field:true;
 let edu=[];try{edu=(typeof adultQualifications55==='function'?adultQualifications55(P):P.bio27?.education)||[];}catch(e){}
 for(const e of edu){
  if(!e||(ordN371[e.level]??-1)<(ordN371[q.required]??9))continue;
  let sp=null;try{sp=e.program&&typeof prog16==='function'?specialty290(prog16(e.program)):null;}catch(err){}
  const S=sp&&spec290(sp);
  /* специальность «кого выпускает» — из любого направления (психология → школьный психолог, социальная педагогика → опека) */
  if(S&&(S.g||[]).some(([g])=>g===q.id))return true;
  if(S&&S.base&&e.field===q.field&&oldOpens371.has(q.id))return true;
 }
 return false;
}
function npcJob371(P){return P&&(P.bio27?.job||P.agency55?.job||null);}
/* как 369: родители героя, опекун ребёнка-героя и хозяин жилья «у родителей» — их работа ведёт деньги семьи героя */
function npcKeep371(P){if(['Мать','Отец','Приёмный опекун'].includes(P.role))return true;const c=s.family17?.care136;if(c&&c.caregiverId===P.id)return true;return !!(s.housing&&s.housing.occupant===P.id);}
function npcSwap371(P,job){
 if(!P||!job||!job.profession||new371.has(job.profession)||job.months!==0||typeof h2752!=='function')return;
 if(typeof new346!=='undefined'&&new346.has(job.profession))return;
 if(typeof new368!=='undefined'&&new368.has(job.profession))return;
 if(npcKeep371(P))return; /* как 369: родителей героя и опекуна не подменяем */
 const share=typeof prof371Cfg!=='undefined'?prof371Cfg.npc.share:0;
 const key='371|npc|'+P.id+'|'+s.clock.ticks;
 if(!(h2752(key)<share))return;
 const cands=prof371Profs.map(r=>profession16(r[0])).filter(q=>q&&npcFits371(P,q,job));
 if(!cands.length)return;
 const q=cands[Math.floor(h2752(key+'|pick')*cands.length)%cands.length],old=job.title;
 job.profession=q.id;job.title=q.title;job.incomeRatio=q.salary;
 if(P.occupation===old)P.occupation=q.title;
 const fix=h=>{if(!Array.isArray(h))return;for(let i=h.length-1;i>=0&&i>=h.length-3;i--){const e=h[i];if(e&&e.tick===s.clock.ticks&&typeof e.text==='string'&&e.text.startsWith('Новая работа: '+old)){e.text='Новая работа: '+q.title+e.text.slice(('Новая работа: '+old).length);break;}}};
 fix(P.bio27?.history);try{if(typeof adultState55==='function')fix(adultState55(P).history);}catch(e){}
}
function npcSnap371(){const m=new Map();for(const P of s?.people||[])if(P&&P.alive!==false)m.set(P.id,npcJob371(P));return m;}
function npcAfter371(m){for(const P of s?.people||[]){if(!P||P.alive===false)continue;const j=npcJob371(P);if(j&&j!==m.get(P.id)&&j.months===0)npcSwap371(P,j);}}
if(prof371On&&B371.finishAdultPlan55)finishAdultPlan55=function(P,...rest){
 const j0=npcJob371(P);
 const out=B371.finishAdultPlan55.call(this,P,...rest);
 try{const j=npcJob371(P);if(j&&j!==j0&&j.months===0)npcSwap371(P,j);}catch(e){console.error(e);}
 return out;
};
if(prof371On&&B371.familyMonth27)familyMonth27=function(...args){
 let m=null;try{m=npcSnap371();}catch(e){}
 const out=B371.familyMonth27.apply(this,args);
 try{if(m)npcAfter371(m);}catch(e){console.error(e);}
 return out;
};
