'use strict';
// Сборка 440 «Профессии, шаг 4 — сервис» (по образцу 371; данные — prof440-data.js). Шестнадцать профессий сервиса
// словаря 290, которые стояли «появится позже»: шеф-повар, сотрудник кафе быстрого питания, кондитер, официант,
// бармен, управляющий рестораном, менеджер по туризму, гид-экскурсовод, косметолог, мастер маникюра, визажист,
// стилист по одежде, флорист, организатор мероприятий, оператор колл-центра, фитнес-тренер. Специальности у них
// в словаре уже были (поварское, кондитерское дело, ресторанный сервис, туризм, косметология, визаж, флористика,
// организация мероприятий; фитнес-тренера — «Физкультура и спорт» через курс).
//
// • Профессии встают в конец professions16 после пачки 371: programs16 не меняется, новых id программ нет. У всех
//   license:false — допуск (косметолог и мастер маникюра в США и Корее, гид в части стран) даёт путь «+ допуск» 295.
// • Путь «с улицы» и «после опыта» — без диплома: ворот 295 нет; шеф-повару и управляющему рестораном — стаж 305
//   (prof290 x: пять лет поваром, два года в зале, на кухне или в гостинице) в жизнях, начатых с 305. Путь «курс» —
//   ступень 'vocational', как у парикмахера: курс 295 в любом городе.
// • Здесь — то, что без кода не встанет:
//   – диплом другой страны у профессий «+ допуск» — экзамен на допуск в стране, без признания 310;
//   – «Обязателен диплом: … или …» — только специальности, которым учат в стране;
//   – люди мира — подмена с долей prof440Cfg.npc.share (под navigator.webdriver — только с window.__prof440On);
//   – лестница 275.24, работодатели 271 (набор организаций города — как до 440: эта обёртка, внешняя, снимает свой
//     хвост), где своего места в сфере нет — в соседней (prof440OrgAlt, как 346);
//   – проекты у коллег (projectCatalog32, projDone27522) — как 373.
// Случайные числа игры не тратятся, отрисовка не пишет, в сохранение ничего нового не пишется.

const prof440On=typeof prof440Profs!=='undefined'&&typeof professions16!=='undefined'&&typeof profession16==='function';
const new440=new Set(prof440On?prof440Profs.map(r=>r[0]):[]);
const noNpc440=new Set(typeof prof440NoNpc!=='undefined'?prof440NoNpc:[]);
const B440={};
for(const k of ['entry295','needSpecs295','finishAdultPlan55','familyMonth27','dipNeed310','employerFor271','adultJobEligible55','npcEligible27'])
 B440[k]=typeof window[k]==='function'?window[k]:null;

// ---------- профессии ----------
if(prof440On)for(const [id,title,field,required,salary,competition,remote,minSkill,language] of prof440Profs)
 if(!profession16(id))professions16.push({id,title,field,required,salary,competition,remote,license:false,minSkill,language,
  growth:competition>.6?1.8:1.4,experience45:0});

// ---------- лестница, работодатели, проекты ----------
if(prof440On){
 if(typeof ladder27524==='object')for(const [id,l] of Object.entries(prof440Ladder))if(!ladder27524[id])ladder27524[id]=l;
 if(typeof maxRank27524==='object')for(const [id,n] of Object.entries(prof440MaxRank))if(maxRank27524[id]==null)maxRank27524[id]=n;
 if(typeof orgProfFit271==='object')for(const [id,f] of Object.entries(prof440Org)){
  if(!orgProfFit271[id])orgProfFit271[id]=f;
  if(typeof orgPrefsCache271!=='undefined')orgPrefsCache271.delete(id);
 }
 if(typeof circleProjects440==='object'&&typeof projectCatalog32==='object'){
  for(const [id,list] of Object.entries(circleProjects440))if(!projectCatalog32[id])projectCatalog32[id]=list.map(x=>x[0]).join('|');
  try{if(typeof projDone27522==='object'&&projDone27522)for(const list of Object.values(circleProjects440))for(const [t,d] of list)if(!(t in projDone27522))projDone27522[t]=d;}catch(e){}
 }
}
// Набор работодателей города считается без новых профессий: эта обёртка (внешняя) снимает хвост 440, обёртки 371,
// 368 и 346 внутри — свои.
if(prof440On&&typeof orgRoster271==='function'){
 const base=orgRoster271;
 orgRoster271=function(country,city,...rest){
  const P=professions16,n=P.length,k=prof440Profs.length;
  if(typeof org271!=='undefined'&&org271.rosters&&org271.rosters.has(country+'|'+city)||n<k||!P.slice(n-k).every(p=>p&&new440.has(p.id)))
   return base.call(this,country,city,...rest);
  const tail=P.splice(n-k,k);
  try{return base.call(this,country,city,...rest);}
  finally{P.push(...tail);}
 };
}
// Своего места в сфере «Сервис» нет (колл-центр, ивент-агентство, фитнес-клуб) — ищем его в соседней сфере набора.
if(prof440On&&B440.employerFor271)employerFor271=function(country,city,professionId,seed=professionId){
 try{
  const alt=typeof prof440OrgAlt!=='undefined'?prof440OrgAlt[professionId]:null;
  if(alt&&typeof orgRoster271==='function'){
   const r=orgRoster271(country,city),p=profession16(professionId),q=p&&orgPrefs271(p);
   if(r&&q&&q.own&&!(r.byField[p.field]||[]).some(t=>q.own.test(t.type)))
    for(const f of alt){
     const list=(r.byField[f]||[]).filter(t=>q.own.test(t.type));
     if(list.length)return pickEmployer271(list,q,String(seed??''))?.name||null;
    }
  }
 }catch(e){console.error(e);}
 return B440.employerFor271.call(this,country,city,professionId,seed);
};

// ---------- допуск: диплом другой страны ----------
// У профессий «+ допуск» (косметолог в США, гид в Италии…) — экзамен на допуск в стране, без признания 310.
if(prof440On&&B440.dipNeed310)dipNeed310=function(p,cc,...rest){
 try{if(p&&new440.has(p.id)){const E=typeof entry295==='function'?entry295(p.id,cc):null;if(E&&E.lic)return null;}}catch(e){console.error(e);}
 return B440.dipNeed310.call(this,p,cc,...rest);
};

// ---------- «Обязателен диплом: … или …» — только специальности, которым учат в этой стране ----------
if(prof440On&&B440.entry295)entry295=function(pid,cc,...rest){
 const E=B440.entry295.call(this,pid,cc,...rest);
 if(E&&typeof E==='object'&&new440.has(pid)&&E.cc346!==cc)E.cc346=cc;
 return E;
};
const offered440=new Map();
function offeredIn440(cc,sp){
 const k=cc+'|'+sp;
 if(!offered440.has(k)){
  const f=prof290Data.specs[sp]?.f;
  offered440.set(k,typeof universities16!=='undefined'&&universities16.some(u=>u.country===cc&&!u.retired2791&&uniSpecialties290(u.id,f).includes(sp)));
 }
 return offered440.get(k);
}
if(prof440On&&B440.needSpecs295)needSpecs295=function(p,E,...rest){
 const list=B440.needSpecs295.call(this,p,E,...rest);
 try{
  if(p&&new440.has(p.id)&&E&&E.cc346&&Array.isArray(list)){const f=list.filter(sp=>offeredIn440(E.cc346,sp));if(f.length)return f;}
 }catch(e){console.error(e);}
 return list;
};

// ---------- родня и люди мира ----------
// Как у 346, 368 и 371: пул выбора работы — прежний, новая профессия — подменой только что выбранной работы с долей
// prof440Cfg.npc.share (h2752 по человеку и месяцу). Профессия без диплома — только если выбранная работа из той же
// сферы; профессия «курс» — тоже, или с дипломом специальности, которая её выпускает (из любого направления).
// Под navigator.webdriver — только с window.__prof440On: тесты прежних сборок живут как до 440.
function swapOn440(){return !(typeof navigator!=='undefined'&&navigator.webdriver)||!!window.__prof440On;}
if(prof440On&&B440.adultJobEligible55)adultJobEligible55=function(p,j,...rest){
 if(j&&new440.has(j.id))return false;
 return B440.adultJobEligible55.call(this,p,j,...rest);
};
if(prof440On&&B440.npcEligible27)npcEligible27=function(p,job,...rest){
 if(job&&new440.has(job.id))return false;
 return B440.npcEligible27.call(this,p,job,...rest);
};
const ordN440={certificate:0,vocational:1,bachelor:2,master:3,phd:4};
function npcFits440(P,q,job){
 if(noNpc440.has(q.id))return false;
 let jf=null;try{jf=job&&profession16(job.profession)?.field;}catch(e){}
 if(jf&&jf===q.field)return true;
 if(!q.required)return false;
 let edu=[];try{edu=P.bio27?.education||P.agency55?.education||[];}catch(e){}
 for(const e of edu){
  if(!e||(ordN440[e.level]??-1)<(ordN440[q.required]??9))continue;
  let sp=null;try{sp=e.program&&typeof prog16==='function'?specialty290(prog16(e.program)):null;}catch(err){}
  const S=sp&&spec290(sp);
  if(S&&(S.g||[]).some(([g])=>g===q.id))return true;
 }
 return false;
}
function npcJob440(P){return P&&(P.bio27?.job||P.agency55?.job||null);}
/* как 369: родители героя, опекун ребёнка-героя и хозяин жилья «у родителей» — их работа ведёт деньги семьи героя */
function npcKeep440(P){if(['Мать','Отец','Приёмный опекун'].includes(P.role))return true;const c=s.family17?.care136;if(c&&c.caregiverId===P.id)return true;return !!(s.housing&&s.housing.occupant===P.id);}
function npcSwap440(P,job){
 if(!swapOn440())return;
 if(!P||!job||!job.profession||new440.has(job.profession)||job.months!==0||typeof h2752!=='function')return;
 for(const set of [typeof new346!=='undefined'?new346:null,typeof new368!=='undefined'?new368:null,typeof new371!=='undefined'?new371:null])
  if(set&&set.has(job.profession))return;
 if(npcKeep440(P))return;
 const share=typeof prof440Cfg!=='undefined'?prof440Cfg.npc.share:0;
 const key='440|npc|'+P.id+'|'+s.clock.ticks;
 if(!(h2752(key)<share))return;
 const cands=prof440Profs.map(r=>profession16(r[0])).filter(q=>q&&npcFits440(P,q,job));
 if(!cands.length)return;
 const q=cands[Math.floor(h2752(key+'|pick')*cands.length)%cands.length],old=job.title;
 job.profession=q.id;job.title=q.title;job.incomeRatio=q.salary;
 if(P.occupation===old)P.occupation=q.title;
 const fix=h=>{if(!Array.isArray(h))return;for(let i=h.length-1;i>=0&&i>=h.length-3;i--){const e=h[i];if(e&&e.tick===s.clock.ticks&&typeof e.text==='string'&&e.text.startsWith('Новая работа: '+old)){e.text='Новая работа: '+q.title+e.text.slice(('Новая работа: '+old).length);break;}}};
 fix(P.bio27?.history);fix(P.agency55?.history);
}
function npcSnap440(){const m=new Map();for(const P of s?.people||[])if(P&&P.alive!==false)m.set(P.id,npcJob440(P));return m;}
function npcAfter440(m){for(const P of s?.people||[]){if(!P||P.alive===false)continue;const j=npcJob440(P);if(j&&j!==m.get(P.id)&&j.months===0)npcSwap440(P,j);}}
if(prof440On&&B440.finishAdultPlan55)finishAdultPlan55=function(P,...rest){
 const j0=swapOn440()?npcJob440(P):null;
 const out=B440.finishAdultPlan55.call(this,P,...rest);
 try{if(swapOn440()){const j=npcJob440(P);if(j&&j!==j0&&j.months===0)npcSwap440(P,j);}}catch(e){console.error(e);}
 return out;
};
if(prof440On&&B440.familyMonth27)familyMonth27=function(...args){
 let m=null;try{if(swapOn440())m=npcSnap440();}catch(e){}
 const out=B440.familyMonth27.apply(this,args);
 try{if(m)npcAfter440(m);}catch(e){console.error(e);}
 return out;
};
