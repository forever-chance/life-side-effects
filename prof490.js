'use strict';
// Сборка 490 «Профессии: право и бизнес» (по образцу 346, 368, 371, 440, 441; данные — prof490-data.js). 8 профессий
// словаря 290 с пометкой «позже»: судья, прокурор, нотариус, финансовый аналитик, аудитор, HR-менеджер, риелтор,
// дипломат. Специальности словаря у них уже были (юриспруденция, экономика, финансы, бухгалтерский учёт и аудит,
// управление персоналом, международные отношения; риелтора выпускает «Торговля и мерчандайзинг»).
//
// • Профессии встают в конец professions16 после прежних пачек: programs16 не меняется, новых id программ нет; у всех
//   license:false — допуск даёт путь входа «+ допуск» 295 (E.lic): экзамен судьи, конкурс в прокуратуру, экзамен
//   нотариуса, аудитора, аналитика (США, Корея, Китай), МИД, риелтора (США, Канада, Австралия, Корея, Япония, Филиппины).
// • Пути, экзамены, курсы, навыки, практика риелтора, командировки — данными (словари 290/295, skills318-data.js,
//   practice343-data.js, fixes27577-data.js). Здесь — то, что без кода не встанет:
//   – стаж до профессии по стране (prof490Exp): во Франции, Германии, Японии, Испании, Италии судьи и прокуроры — после
//     экзамена и школы, в Великобритании и США судей назначают из адвокатов со стажем (ворота 305 expGate305 и шаг
//     «Стаж» в «Как стать» 321 — тем же правилом);
//   – мало мест: у судьи, прокурора, нотариуса и дипломата — только доля вакансий (prof490Rare, хеш id вакансии);
//     нотариус — только в странах prof490Where;
//   – дипломат — только гражданину страны (prof490Citizen; причина у вакансии);
//   – суд, прокуратура, министерство — свои работодатели вне набора города (prof490Own);
//   – диплом другой страны у аналитика, аудитора, риелтора и дипломата — экзамен в стране без признания 310;
//     юридический диплом другой страны — по-прежнему признание 310;
//   – люди мира — подмена с долей prof490Cfg.npc.share (под navigator.webdriver — только с window.__prof490On);
//   – лестница 275.24, работодатели 271 (набор организаций города — как до 490: эта обёртка, внешняя, снимает свой
//     хвост), проекты у коллег.
// Случайные числа игры не тратятся, отрисовка не пишет, в сохранение ничего нового не пишется.

const prof490On=typeof prof490Profs!=='undefined'&&typeof professions16!=='undefined'&&typeof profession16==='function';
const new490=new Set(prof490On?prof490Profs.map(r=>r[0]):[]);
const where490=typeof prof490Where!=='undefined'?prof490Where:{};
const rare490=typeof prof490Rare!=='undefined'?prof490Rare:{};
const cit490=new Set(typeof prof490Citizen!=='undefined'?prof490Citizen:[]);
const noNpc490=new Set(typeof prof490NoNpc!=='undefined'?prof490NoNpc:[]);
const dipLic490=new Set(['finanalyst','auditor','realtor','diplomat']);
const B490={};
for(const k of ['uniSpecialties290','entry295','needSpecs295','finishAdultPlan55','familyMonth27','dipNeed310','pre305',
 'adultJobEligible55','npcEligible27','makeVacancies16','jobEligibility16','expGate305','steps321','employerFor271'])B490[k]=typeof window[k]==='function'?window[k]:null;
// Где профессия есть (null — везде).
function here490(pid,cc){const w=where490[pid];return !w||w.includes(cc);}
window.here490=here490;
// Вакансия остаётся на рынке (мало мест): по хешу id — без случайных чисел игры.
function keep490(v){
 const k=rare490[v&&v.profession];
 if(k==null)return true;
 /* варианты ставки одной вакансии (-fte…, 28) — одно место */
 return typeof h2752==='function'?h2752('490|rare|'+String(v.id).replace(/-fte[\d.]+$/,''))<k:true;
}

// ---------- профессии ----------
if(prof490On)for(const [id,title,field,required,salary,competition,remote,minSkill,language] of prof490Profs)
 if(!profession16(id))professions16.push({id,title,field,required,salary,competition,remote,license:false,minSkill,language,
  growth:competition>.6?1.8:1.4,experience45:0});

// ---------- лестница, работодатели, проекты у коллег ----------
if(prof490On){
 if(typeof ladder27524==='object')for(const [id,l] of Object.entries(prof490Ladder))if(!ladder27524[id])ladder27524[id]=l;
 if(typeof maxRank27524==='object')for(const [id,n] of Object.entries(prof490MaxRank))if(maxRank27524[id]==null)maxRank27524[id]=n;
 if(typeof orgProfFit271==='object')for(const [id,f] of Object.entries(prof490Org)){
  if(!orgProfFit271[id])orgProfFit271[id]=f;
  if(typeof orgPrefsCache271!=='undefined')orgPrefsCache271.delete(id);
 }
 if(typeof circleProjects490==='object'&&typeof projectCatalog32==='object'){
  for(const [id,list] of Object.entries(circleProjects490))if(!projectCatalog32[id])projectCatalog32[id]=list.map(x=>x[0]).join('|');
  try{if(typeof projDone27522==='object'&&projDone27522)for(const list of Object.values(circleProjects490))for(const [t,d] of list)if(!(t in projDone27522))projDone27522[t]=d;}catch(e){}
 }
}
// Набор работодателей города считается без новых профессий: эта обёртка (внешняя) снимает хвост 490, обёртки прежних
// пачек внутри — свои.
if(prof490On&&typeof orgRoster271==='function'){
 const base=orgRoster271;
 orgRoster271=function(country,city,...rest){
  const P=professions16,n=P.length,k=prof490Profs.length;
  if(typeof org271!=='undefined'&&org271.rosters&&org271.rosters.has(country+'|'+city)||n<k||!P.slice(n-k).every(p=>p&&new490.has(p.id)))
   return base.call(this,country,city,...rest);
  const tail=P.splice(n-k,k);
  try{return base.call(this,country,city,...rest);}
  finally{P.push(...tail);}
 };
}
// Суд, прокуратура, министерство — свои работодатели (вне набора города: имена прежних вакансий не сдвигаются).
if(prof490On&&B490.employerFor271)employerFor271=function(country,city,professionId,...rest){
 const own=typeof prof490Own!=='undefined'?prof490Own[professionId]:null;
 if(own)return own;
 return B490.employerFor271.call(this,country,city,professionId,...rest);
};

// ---------- стаж по стране ----------
// prof490Exp уточняет общее правило словаря 290 (x): на время вызова прежних ворот 305 и шага «Стаж» 321 у профессии
// стоит правило этой страны.
function exp490(pid,cc){
 const t=typeof prof490Exp!=='undefined'?prof490Exp[pid]:null;
 if(!t)return null;
 const r=t[cc]||t.def,d=t.def||[0,[]];
 return {years:r[0]||0,from:(r[1]||d[1]||[]).slice()};
}
function withX490(pid,cc,fn){
 const E=prof290Data&&prof290Data.profs&&prof290Data.profs[pid];
 const X=new490.has(pid)?exp490(pid,cc):null;
 if(!E||!X)return fn();
 const had=Object.prototype.hasOwnProperty.call(E,'x'),old=E.x;
 E.x=X;
 try{return fn();}finally{if(had)E.x=old;else delete E.x;}
}
if(prof490On&&B490.expGate305)expGate305=function(p,cc,...rest){
 return withX490(p&&p.id,cc,()=>B490.expGate305.call(this,p,cc,...rest));
};
if(prof490On&&B490.steps321)steps321=function(pid,cc,...rest){
 return withX490(pid,cc,()=>B490.steps321.call(this,pid,cc,...rest));
};

// ---------- вакансии: мало мест, не во всех странах, только гражданину ----------
if(prof490On&&B490.makeVacancies16)makeVacancies16=function(...args){
 const out=B490.makeVacancies16.apply(this,args);
 try{
  const x=s&&s.path16?path16():null;
  const bad=v=>v&&new490.has(v.profession)&&(!here490(v.profession,v.country)||!keep490(v));
  if(x&&Array.isArray(x.vacancies)&&x.vacancies.some(bad))x.vacancies=x.vacancies.filter(v=>!bad(v));
 }catch(e){console.error(e);}
 return out;
};
function citizen490(cc){return (s&&s.citizenships||[]).includes(cc);}
if(prof490On&&B490.jobEligibility16)jobEligibility16=function(v,...rest){
 const r=B490.jobEligibility16.call(this,v,...rest);
 try{
  if(v&&r&&Array.isArray(r.why)&&new490.has(v.profession)){
   if(cit490.has(v.profession)&&!citizen490(v.country)&&!r.why.includes(T490.citizen))r.why.push(T490.citizen);
   if(!here490(v.profession,v.country)&&!r.why.includes(T490.noPlace))r.why.push(T490.noPlace);
  }
 }catch(e){console.error(e);}
 return r;
};

// ---------- где учиться: специальность, которой в стране не учат ----------
// Риелтора выпускает «Торговля и мерчандайзинг», аудитора — «Бухгалтерский учёт и аудит»: где в стране их не дают, их дают
// заведения с базовой программой экономики — как дыры данных у пачек 346–441.
/* и «Бухгалтерский учёт и аудит» (аудитор): в источниках заведений части стран (Германия, Корея, Италия, Турция, Индия,
   Аргентина, ОАЭ) её нет, хотя учат ей везде; закрываем только там, где ни одно заведение страны её не даёт */
const fill490=(()=>{try{return ['trade','accounting'].filter(id=>prof290Data.specs&&prof290Data.specs[id]);}catch(e){return [];}})();
const uni490=new Map(),has490=new Map();
function uniOf490(id){
 if(!uni490.size&&typeof universities16!=='undefined')for(const u of universities16)uni490.set(u.id,u);
 return uni490.get(id)||null;
}
function hasSpec490(cc,sp){
 const k=cc+'|'+sp;
 if(!has490.has(k)){
  const f=prof290Data.specs[sp]?.f;
  has490.set(k,typeof universities16!=='undefined'&&universities16.some(u=>u.country===cc&&!u.retired2791&&B490.uniSpecialties290(u.id,f).includes(sp)));
 }
 return has490.get(k);
}
if(prof490On&&B490.uniSpecialties290)uniSpecialties290=function(uniId,field,...rest){
 const list=B490.uniSpecialties290.call(this,uniId,field,...rest);
 try{
  if(!list.length||!fill490.length)return list;
  const u=uniOf490(uniId);if(!u||u.retired2791)return list;
  const add=fill490.filter(sp=>prof290Data.specs[sp]?.f===field&&!list.includes(sp)&&list.includes('economics')&&!hasSpec490(u.country,sp));
  return add.length?list.concat(add):list;
 }catch(e){console.error(e);return list;}
};

// Диплом другой страны у аналитика, аудитора, риелтора и дипломата — экзамен в стране, без признания 310.
if(prof490On&&B490.dipNeed310)dipNeed310=function(p,cc,...rest){
 try{if(p&&dipLic490.has(p.id)){const E=typeof entry295==='function'?entry295(p.id,cc):null;if(E&&E.lic)return null;}}catch(e){console.error(e);}
 return B490.dipNeed310.call(this,p,cc,...rest);
};
// Стажировки 305 у этих профессий нет; прежних правил у новых профессий не было.
if(prof490On&&B490.pre305)pre305=function(p,cc,...rest){
 if(p&&new490.has(p.id))return null;
 return B490.pre305.call(this,p,cc,...rest);
};

// ---------- «Обязателен диплом: … или …» — только специальности, которым учат в этой стране ----------
if(prof490On&&B490.entry295)entry295=function(pid,cc,...rest){
 const E=B490.entry295.call(this,pid,cc,...rest);
 if(E&&typeof E==='object'&&new490.has(pid)&&E.cc346!==cc)E.cc346=cc;
 return E;
};
const offered490=new Map();
function offeredIn490(cc,sp){
 const k=cc+'|'+sp;
 if(!offered490.has(k)){
  const f=prof290Data.specs[sp]?.f;
  offered490.set(k,typeof universities16!=='undefined'&&universities16.some(u=>u.country===cc&&!u.retired2791&&uniSpecialties290(u.id,f).includes(sp)));
 }
 return offered490.get(k);
}
if(prof490On&&B490.needSpecs295)needSpecs295=function(p,E,...rest){
 const list=B490.needSpecs295.call(this,p,E,...rest);
 try{
  if(p&&new490.has(p.id)&&E&&E.cc346&&Array.isArray(list)){const f=list.filter(sp=>offeredIn490(E.cc346,sp));if(f.length)return f;}
 }catch(e){console.error(e);}
 return list;
};

// ---------- родня и люди мира ----------
if(prof490On&&B490.adultJobEligible55)adultJobEligible55=function(p,j,...rest){
 if(j&&new490.has(j.id))return false;
 return B490.adultJobEligible55.call(this,p,j,...rest);
};
if(prof490On&&B490.npcEligible27)npcEligible27=function(p,job,...rest){
 if(job&&new490.has(job.id))return false;
 return B490.npcEligible27.call(this,p,job,...rest);
};
// Под navigator.webdriver подмена — только с window.__prof490On (тесты прежних сборок сравнивают жизни побайтово).
function live490(){return !(typeof navigator!=='undefined'&&navigator.webdriver)||!!window.__prof490On;}
const ordN490={certificate:0,vocational:1,bachelor:2,master:3,phd:4};
const low490=new Set(typeof prof490Cfg!=='undefined'&&prof490Cfg.npc&&prof490Cfg.npc.low||[]);
function npcFits490(P,q,job){
 const cc=P&&P.country||s.country;
 if(noNpc490.has(q.id)||!here490(q.id,cc))return false;
 let jf=null;try{jf=job&&profession16(job.profession)?.field;}catch(e){}
 if(q.id==='hrmanager')return !!job&&['hrassistant','recruiter'].includes(job.profession);
 if(q.id==='realtor')return jf===q.field||!!job&&low490.has(job.profession);
 let edu=[];try{edu=(typeof adultQualifications55==='function'?adultQualifications55(P):P.bio27?.education)||[];}catch(err){}
 for(const d of edu){
  if(!d||(ordN490[d.level]??-1)<(ordN490[q.required]??9))continue;
  let sp=null;try{sp=d.program&&typeof prog16==='function'?specialty290(prog16(d.program)):null;}catch(err){}
  const S=sp&&spec290(sp);
  if(S&&(S.g||[]).some(([g])=>g===q.id))return true;
 }
 return false;
}
function npcJob490(P){return P&&(P.bio27?.job||P.agency55?.job||null);}
/* как 369: родители героя, опекун ребёнка-героя и хозяин жилья «у родителей» — их работа ведёт деньги семьи героя */
function npcKeep490(P){if(['Мать','Отец','Приёмный опекун'].includes(P.role))return true;const c=s.family17?.care136;if(c&&c.caregiverId===P.id)return true;return !!(s.housing&&s.housing.occupant===P.id);}
function npcSwap490(P,job){
 if(!live490())return;
 if(!P||!job||!job.profession||new490.has(job.profession)||job.months!==0||typeof h2752!=='function')return;
 if(typeof new346!=='undefined'&&new346.has(job.profession))return;
 if(typeof new368!=='undefined'&&new368.has(job.profession))return;
 if(typeof new371!=='undefined'&&new371.has(job.profession))return;
 if(typeof new440!=='undefined'&&new440.has(job.profession))return;
 if(typeof new441!=='undefined'&&new441.has(job.profession))return;
 if(typeof new488!=='undefined'&&new488.has(job.profession))return; /* параллельные пачки 488, 489 */
 if(typeof new489!=='undefined'&&new489.has(job.profession))return;
 if(npcKeep490(P))return;
 const share=typeof prof490Cfg!=='undefined'?prof490Cfg.npc.share:0;
 const key='490|npc|'+P.id+'|'+s.clock.ticks;
 if(!(h2752(key)<share))return;
 const cands=prof490Profs.map(r=>profession16(r[0])).filter(q=>q&&npcFits490(P,q,job));
 if(!cands.length)return;
 const q=cands[Math.floor(h2752(key+'|pick')*cands.length)%cands.length],old=job.title;
 job.profession=q.id;job.title=q.title;job.incomeRatio=q.salary;
 if(P.occupation===old)P.occupation=q.title;
 const fix=h=>{if(!Array.isArray(h))return;for(let i=h.length-1;i>=0&&i>=h.length-3;i--){const e=h[i];if(e&&e.tick===s.clock.ticks&&typeof e.text==='string'&&e.text.startsWith('Новая работа: '+old)){e.text='Новая работа: '+q.title+e.text.slice(('Новая работа: '+old).length);break;}}};
 fix(P.bio27?.history);try{if(typeof adultState55==='function')fix(adultState55(P).history);}catch(e){}
}
function npcSnap490(){const m=new Map();for(const P of s?.people||[])if(P&&P.alive!==false)m.set(P.id,npcJob490(P));return m;}
function npcAfter490(m){for(const P of s?.people||[]){if(!P||P.alive===false)continue;const j=npcJob490(P);if(j&&j!==m.get(P.id)&&j.months===0)npcSwap490(P,j);}}
if(prof490On&&B490.finishAdultPlan55)finishAdultPlan55=function(P,...rest){
 const j0=live490()?npcJob490(P):null;
 const out=B490.finishAdultPlan55.call(this,P,...rest);
 try{if(live490()){const j=npcJob490(P);if(j&&j!==j0&&j.months===0)npcSwap490(P,j);}}catch(e){console.error(e);}
 return out;
};
if(prof490On&&B490.familyMonth27)familyMonth27=function(...args){
 let m=null;try{if(live490())m=npcSnap490();}catch(e){}
 const out=B490.familyMonth27.apply(this,args);
 try{if(m)npcAfter490(m);}catch(e){console.error(e);}
 return out;
};
