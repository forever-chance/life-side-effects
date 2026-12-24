'use strict';
// Сборка 441 «Профессии, шаг 4 — рабочие» (по образцу 346, 368, 371; данные — prof441-data.js). 16 профессий словаря
// 290 с пометкой «позже» направления «Ремёсла и производство»: швея, конструктор-модельер одежды, технолог швейного
// производства, сантехник, монтажник климатических систем, рабочий-строитель, мастер отделочных работ, плотник-столяр,
// сборщик на производстве, ювелир, тракторист-механизатор, работник фермы, рыбак, технолог пищевого производства,
// оператор нефтедобычи, шахтёр. Специальности словаря 290 у них уже были (швейное дело, сантехника, строительство…).
//
// • Профессии встают в конец professions16 после прежних пачек: programs16 не меняется, новых id программ нет. У всех
//   license:false — допуск даёт путь входа «+ допуск» 295 (E.lic): сантехник в США, Канаде, Австралии, Германии,
//   Норвегии, монтажник климатических систем, тракторист.
// • Пути, экзамены, курсы, навыки, практика, тяжёлая работа, командировки — данными (словари 290/295, skills318-data.js,
//   practice343-data.js, injury315-data.js, fixes27577-data.js, emigr310-data.js). Здесь — то, что без кода не встанет:
//   – где в стране ни одно заведение не учит нужной специальности ремёсел, её дают заведения, где уже учат ремеслу
//     на уровне колледжа (обёртка uniSpecialties290);
//   – диплом другой страны у профессий «+ допуск» — экзамен на допуск в стране, без признания 310;
//   – шахтёр и оператор нефтедобычи — только в странах из prof441Where (вакансии и люди мира);
//   – люди мира — подмена с долей prof441Cfg.npc.share (под navigator.webdriver — только с window.__prof441On);
//   – лестница 275.24, работодатели 271 (набор организаций города — как до 441: эта обёртка, внешняя, снимает свой
//     хвост), проекты у коллег.
// Случайные числа игры не тратятся, отрисовка не пишет, в сохранение ничего нового не пишется.

const prof441On=typeof prof441Profs!=='undefined'&&typeof professions16!=='undefined'&&typeof profession16==='function';
const new441=new Set(prof441On?prof441Profs.map(r=>r[0]):[]);
const where441=typeof prof441Where!=='undefined'?prof441Where:{};
const B441={};
for(const k of ['uniSpecialties290','entry295','needSpecs295','finishAdultPlan55','familyMonth27','dipNeed310','pre305',
 'adultJobEligible55','npcEligible27','makeVacancies16'])B441[k]=typeof window[k]==='function'?window[k]:null;
// Где профессия есть (null — везде).
function here441(pid,cc){const w=where441[pid];return !w||w.includes(cc);}

// ---------- профессии ----------
if(prof441On)for(const [id,title,field,required,salary,competition,remote,minSkill,language] of prof441Profs)
 if(!profession16(id))professions16.push({id,title,field,required,salary,competition,remote,license:false,minSkill,language,
  growth:competition>.6?1.8:1.4,experience45:0});

// ---------- лестница, работодатели, проекты у коллег ----------
if(prof441On){
 if(typeof ladder27524==='object')for(const [id,l] of Object.entries(prof441Ladder))if(!ladder27524[id])ladder27524[id]=l;
 if(typeof maxRank27524==='object')for(const [id,n] of Object.entries(prof441MaxRank))if(maxRank27524[id]==null)maxRank27524[id]=n;
 if(typeof orgProfFit271==='object')for(const [id,f] of Object.entries(prof441Org)){
  if(!orgProfFit271[id])orgProfFit271[id]=f;
  if(typeof orgPrefsCache271!=='undefined')orgPrefsCache271.delete(id);
 }
 if(typeof circleProjects441==='object'&&typeof projectCatalog32==='object'){
  for(const [id,list] of Object.entries(circleProjects441))if(!projectCatalog32[id])projectCatalog32[id]=list.map(x=>x[0]).join('|');
  try{if(typeof projDone27522==='object'&&projDone27522)for(const list of Object.values(circleProjects441))for(const [t,d] of list)if(!(t in projDone27522))projDone27522[t]=d;}catch(e){}
 }
}
// Набор работодателей города считается без новых профессий: эта обёртка (внешняя) снимает хвост 441, обёртки прежних
// пачек внутри — свои.
if(prof441On&&typeof orgRoster271==='function'){
 const base=orgRoster271;
 orgRoster271=function(country,city,...rest){
  const P=professions16,n=P.length,k=prof441Profs.length;
  if(typeof org271!=='undefined'&&org271.rosters&&org271.rosters.has(country+'|'+city)||n<k||!P.slice(n-k).every(p=>p&&new441.has(p.id)))
   return base.call(this,country,city,...rest);
  const tail=P.splice(n-k,k);
  try{return base.call(this,country,city,...rest);}
  finally{P.push(...tail);}
 };
}

// ---------- где учиться: дыры в данных заведений ----------
// Специальности ремёсел, которые выпускают только новые профессии (сантехника, строительство, ювелирное дело…: «Где
// учиться» прежних профессий не меняется). Где в стране ни одно заведение их не даёт, их дают заведения, где уже учат
// какому-нибудь ремеслу (специальность направления в списке заведения): колледж есть, только не с тем названием в
// источнике.
const fill441=(()=>{
 const out=new Set();
 try{for(const [id,sp] of Object.entries(prof290Data.specs||{}))if(sp.f==='trade'&&(sp.g||[]).some(([g])=>new441.has(g))&&!(sp.g||[]).some(([g])=>!new441.has(g)&&profession16(g)))out.add(id);}catch(e){}
 return [...out];
})();
const uni441=new Map(),has441=new Map();
function uniOf441(id){
 if(!uni441.size&&typeof universities16!=='undefined')for(const u of universities16)uni441.set(u.id,u);
 return uni441.get(id)||null;
}
function hasSpec441(cc,sp){
 const k=cc+'|'+sp;
 if(!has441.has(k)){
  const f=prof290Data.specs[sp]?.f;
  has441.set(k,typeof universities16!=='undefined'&&universities16.some(u=>u.country===cc&&!u.retired2791&&B441.uniSpecialties290(u.id,f).includes(sp)));
 }
 return has441.get(k);
}
if(prof441On&&B441.uniSpecialties290)uniSpecialties290=function(uniId,field,...rest){
 const list=B441.uniSpecialties290.call(this,uniId,field,...rest);
 try{
  if(!list.length)return list;
  const u=uniOf441(uniId);if(!u||u.retired2791)return list;
  const add=fill441.filter(sp=>prof290Data.specs[sp]?.f===field&&!list.includes(sp)&&!hasSpec441(u.country,sp));
  return add.length?list.concat(add):list;
 }catch(e){console.error(e);return list;}
};

// Диплом другой страны у профессий «+ допуск» — экзамен на допуск в стране, без признания 310 (без допуска — признание).
if(prof441On&&B441.dipNeed310)dipNeed310=function(p,cc,...rest){
 try{if(p&&new441.has(p.id)){const E=typeof entry295==='function'?entry295(p.id,cc):null;if(E&&E.lic)return null;}}catch(e){console.error(e);}
 return B441.dipNeed310.call(this,p,cc,...rest);
};
// Стажировки 305 у рабочих профессий нет; прежних правил у новых профессий не было.
if(prof441On&&B441.pre305)pre305=function(p,cc,...rest){
 if(p&&new441.has(p.id))return null;
 return B441.pre305.call(this,p,cc,...rest);
};

// ---------- «Обязателен диплом: … или …» — только специальности, которым учат в этой стране ----------
if(prof441On&&B441.entry295)entry295=function(pid,cc,...rest){
 const E=B441.entry295.call(this,pid,cc,...rest);
 if(E&&typeof E==='object'&&new441.has(pid)&&E.cc346!==cc)E.cc346=cc;
 return E;
};
const offered441=new Map();
function offeredIn441(cc,sp){
 const k=cc+'|'+sp;
 if(!offered441.has(k)){
  const f=prof290Data.specs[sp]?.f;
  offered441.set(k,typeof universities16!=='undefined'&&universities16.some(u=>u.country===cc&&!u.retired2791&&uniSpecialties290(u.id,f).includes(sp)));
 }
 return offered441.get(k);
}
if(prof441On&&B441.needSpecs295)needSpecs295=function(p,E,...rest){
 const list=B441.needSpecs295.call(this,p,E,...rest);
 try{
  if(p&&new441.has(p.id)&&E&&E.cc346&&Array.isArray(list)){const f=list.filter(sp=>offeredIn441(E.cc346,sp));if(f.length)return f;}
 }catch(e){console.error(e);}
 return list;
};

// ---------- вакансии: шахты и промыслы — не везде ----------
if(prof441On&&B441.makeVacancies16)makeVacancies16=function(...args){
 const out=B441.makeVacancies16.apply(this,args);
 try{
  const x=s&&s.path16?path16():null;
  if(x&&Array.isArray(x.vacancies)&&x.vacancies.some(v=>v&&!here441(v.profession,v.country)))x.vacancies=x.vacancies.filter(v=>!v||here441(v.profession,v.country));
 }catch(e){console.error(e);}
 return out;
};

// ---------- родня и люди мира ----------
// Как у прежних пачек: пул выбора работы — прежний, новая профессия — подменой только что выбранной работы с долей
// prof441Cfg.npc.share (h2752 по человеку и месяцу), если человек для неё подходит (npcFits441).
if(prof441On&&B441.adultJobEligible55)adultJobEligible55=function(p,j,...rest){
 if(j&&new441.has(j.id))return false;
 return B441.adultJobEligible55.call(this,p,j,...rest);
};
if(prof441On&&B441.npcEligible27)npcEligible27=function(p,job,...rest){
 if(job&&new441.has(job.id))return false;
 return B441.npcEligible27.call(this,p,job,...rest);
};
// Под navigator.webdriver подмена — только с window.__prof441On (тесты прежних сборок сравнивают жизни побайтово).
function live441(){return !(typeof navigator!=='undefined'&&navigator.webdriver)||!!window.__prof441On;}
const ordN441={certificate:0,vocational:1,bachelor:2,master:3,phd:4};
const low441=new Set(typeof prof441Cfg!=='undefined'&&prof441Cfg.npc&&prof441Cfg.npc.low||[]);
function entryOf441(pid,cc){
 try{const r=prof290Data.paths[pid]&&prof290Data.paths[pid][cc];return r&&r.entry||prof290Data.profs[pid]&&prof290Data.profs[pid].e||'street';}
 catch(e){return 'street';}
}
function npcFits441(P,q,job){
 const cc=P&&P.country||s.country;
 if(!here441(q.id,cc))return false;
 let jf=null;try{jf=job&&profession16(job.profession)?.field;}catch(e){}
 const e=entryOf441(q.id,cc);
 /* с улицы — из того же направления или с простой работы; с курсом — из того же направления (курс прошли там) */
 if(e==='street')return jf===q.field||!!job&&low441.has(job.profession);
 if(/^course/.test(e))return jf===q.field;
 let edu=[];try{edu=(typeof adultQualifications55==='function'?adultQualifications55(P):P.bio27?.education)||[];}catch(err){}
 for(const d of edu){
  if(!d||(ordN441[d.level]??-1)<(ordN441[q.required]??9))continue;
  let sp=null;try{sp=d.program&&typeof prog16==='function'?specialty290(prog16(d.program)):null;}catch(err){}
  const S=sp&&spec290(sp);
  if(S&&(S.g||[]).some(([g])=>g===q.id))return true;
 }
 return false;
}
function npcJob441(P){return P&&(P.bio27?.job||P.agency55?.job||null);}
/* как 369: родители героя, опекун ребёнка-героя и хозяин жилья «у родителей» — их работа ведёт деньги семьи героя */
function npcKeep441(P){if(['Мать','Отец','Приёмный опекун'].includes(P.role))return true;const c=s.family17?.care136;if(c&&c.caregiverId===P.id)return true;return !!(s.housing&&s.housing.occupant===P.id);}
function npcSwap441(P,job){
 if(!live441())return;
 if(!P||!job||!job.profession||new441.has(job.profession)||job.months!==0||typeof h2752!=='function')return;
 if(typeof new346!=='undefined'&&new346.has(job.profession))return;
 if(typeof new368!=='undefined'&&new368.has(job.profession))return;
 if(typeof new371!=='undefined'&&new371.has(job.profession))return;
 if(typeof new440!=='undefined'&&new440.has(job.profession))return;
 if(npcKeep441(P))return;
 const share=typeof prof441Cfg!=='undefined'?prof441Cfg.npc.share:0;
 const key='441|npc|'+P.id+'|'+s.clock.ticks;
 if(!(h2752(key)<share))return;
 const cands=prof441Profs.map(r=>profession16(r[0])).filter(q=>q&&npcFits441(P,q,job));
 if(!cands.length)return;
 const q=cands[Math.floor(h2752(key+'|pick')*cands.length)%cands.length],old=job.title;
 job.profession=q.id;job.title=q.title;job.incomeRatio=q.salary;
 if(P.occupation===old)P.occupation=q.title;
 const fix=h=>{if(!Array.isArray(h))return;for(let i=h.length-1;i>=0&&i>=h.length-3;i--){const e=h[i];if(e&&e.tick===s.clock.ticks&&typeof e.text==='string'&&e.text.startsWith('Новая работа: '+old)){e.text='Новая работа: '+q.title+e.text.slice(('Новая работа: '+old).length);break;}}};
 fix(P.bio27?.history);try{if(typeof adultState55==='function')fix(adultState55(P).history);}catch(e){}
}
function npcSnap441(){const m=new Map();for(const P of s?.people||[])if(P&&P.alive!==false)m.set(P.id,npcJob441(P));return m;}
function npcAfter441(m){for(const P of s?.people||[]){if(!P||P.alive===false)continue;const j=npcJob441(P);if(j&&j!==m.get(P.id)&&j.months===0)npcSwap441(P,j);}}
if(prof441On&&B441.finishAdultPlan55)finishAdultPlan55=function(P,...rest){
 const j0=live441()?npcJob441(P):null;
 const out=B441.finishAdultPlan55.call(this,P,...rest);
 try{if(live441()){const j=npcJob441(P);if(j&&j!==j0&&j.months===0)npcSwap441(P,j);}}catch(e){console.error(e);}
 return out;
};
if(prof441On&&B441.familyMonth27)familyMonth27=function(...args){
 let m=null;try{if(live441())m=npcSnap441();}catch(e){}
 const out=B441.familyMonth27.apply(this,args);
 try{if(m)npcAfter441(m);}catch(e){console.error(e);}
 return out;
};
