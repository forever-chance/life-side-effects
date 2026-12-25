'use strict';
// Сборка 492 «Профессии: искусство, ИТ, медиа» (по образцу 346, 368, 371, 440, 441; данные — prof492-data.js). 26
// профессий словаря 290 с пометкой «позже» вне инженерии и науки (491) и того, что взяли 488–490: ИТ (инженер машинного
// обучения, веб-разработчик, DevOps-инженер, специалист по кибербезопасности, мастер по ремонту техники), искусство
// (татуировщик, моушн-дизайнер, дизайнеры интерьера, промышленный и одежды, кинопродюсер, гримёр, хореограф, вокалист),
// медиа (ведущий, письменный и устный переводчик, PR-менеджер), остаток бизнеса и права (офис-менеджер, менеджер
// проектов, сотрудник банка, страховой агент, налоговый консультант, менеджер по продажам, байер, юрист компании).
//
// • Профессии встают в конец professions16 после прежних пачек: programs16 не меняется, новых id программ нет; у всех
//   license:false — допуск даёт путь входа «+ допуск» 295 (страховой агент в части стран).
// • Пути, курсы, экзамены, навыки, практика, командировки, удалёнка — данными (словари 290/295, skills318-data.js,
//   practice343-data.js, fixes27577-data.js, remote336-data.js, emigr310-data.js). Здесь — то, что без кода не встанет:
//   – где в стране ни одно заведение не учит специальности, которая выпускает только новые профессии (безопасность,
//     промышленный дизайн, дизайн одежды, перевод…), её дают заведения, где учат этому направлению (обёртка
//     uniSpecialties290);
//   – диплом другой страны у страхового агента — экзамен на лицензию в стране, без признания 310;
//   – тату-студия, банк, телеканал, бюро переводов — свои работодатели вне набора города (prof492Own, как 442);
//   – заказ «Продюсирование» 184 в кино даёт опыт кинопродюсера (cfg428: прежде такой профессии не было);
//   – люди мира — подмена с долей prof492Cfg.npc.share (под navigator.webdriver — только с window.__prof492On);
//   – лестница 275.24, работодатели 271 (набор организаций города — как до 492: эта обёртка, внешняя, снимает свой
//     хвост), проекты у коллег.
// Случайные числа игры не тратятся, отрисовка не пишет, в сохранение ничего нового не пишется.

const prof492On=typeof prof492Profs!=='undefined'&&typeof professions16!=='undefined'&&typeof profession16==='function';
const new492=new Set(prof492On?prof492Profs.map(r=>r[0]):[]);
const own492T=typeof prof492Own!=='undefined'?prof492Own:{};
const B492={};
for(const k of ['uniSpecialties290','entry295','needSpecs295','finishAdultPlan55','familyMonth27','dipNeed310','pre305',
 'adultJobEligible55','npcEligible27','employerFor271'])B492[k]=typeof window[k]==='function'?window[k]:null;
// Под navigator.webdriver то, что меняет ход жизни, — только с window.__prof492On (тесты прежних сборок сравнивают жизни
// побайтово).
function live492(){return !(typeof navigator!=='undefined'&&navigator.webdriver)||!!window.__prof492On;}

// ---------- профессии ----------
if(prof492On)for(const [id,title,field,required,salary,competition,remote,minSkill,language] of prof492Profs)
 if(!profession16(id))professions16.push({id,title,field,required,salary,competition,remote,license:false,minSkill,language,
  growth:competition>.6?1.8:1.4,experience45:0});

// ---------- лестница, работодатели, проекты у коллег ----------
if(prof492On){
 if(typeof ladder27524==='object')for(const [id,l] of Object.entries(prof492Ladder))if(!ladder27524[id])ladder27524[id]=l;
 if(typeof maxRank27524==='object')for(const [id,n] of Object.entries(prof492MaxRank))if(maxRank27524[id]==null)maxRank27524[id]=n;
 if(typeof orgProfFit271==='object')for(const [id,f] of Object.entries(prof492Org)){
  if(!orgProfFit271[id])orgProfFit271[id]=f;
  if(typeof orgPrefsCache271!=='undefined')orgPrefsCache271.delete(id);
 }
 if(typeof circleProjects492==='object'&&typeof projectCatalog32==='object'){
  for(const [id,list] of Object.entries(circleProjects492))if(!projectCatalog32[id])projectCatalog32[id]=list.map(x=>x[0]).join('|');
  try{if(typeof projDone27522==='object'&&projDone27522)for(const list of Object.values(circleProjects492))for(const [t,d] of list)if(!(t in projDone27522))projDone27522[t]=d;}catch(e){}
 }
}
/* 428: заказ «Продюсирование» в кино давал опыт «никакой профессии» — теперь кинопродюсера (fixes428-data.js грузится
   позже этого файла — после всех скриптов страницы) */
function prod492(){try{if(prof492On&&live492()&&typeof cfg428==='object'&&cfg428.creative&&cfg428.creative.prof&&cfg428.creative.prof.cinema&&cfg428.creative.prof.cinema.producing==null)cfg428.creative.prof.cinema.producing='filmproducer';}catch(e){}}
if(typeof document!=='undefined'&&document.readyState==='loading')document.addEventListener('DOMContentLoaded',prod492);else prod492();
// Набор работодателей города считается без новых профессий: эта обёртка (внешняя) снимает хвост 492, обёртки прежних
// пачек внутри — свои.
if(prof492On&&typeof orgRoster271==='function'){
 const base=orgRoster271;
 orgRoster271=function(country,city,...rest){
  const P=professions16,n=P.length,k=prof492Profs.length;
  if(typeof org271!=='undefined'&&org271.rosters&&org271.rosters.has(country+'|'+city)||n<k||!P.slice(n-k).every(p=>p&&new492.has(p.id)))
   return base.call(this,country,city,...rest);
  const tail=P.splice(n-k,k);
  try{return base.call(this,country,city,...rest);}
  finally{P.push(...tail);}
 };
}
// Тату-студия, банк, телеканал, бюро переводов: своего типа в наборе города нет — организация с честным типом по корням
// страны (теги типа), вне набора (как 442: имена прежних вакансий и наборы городов не сдвигаются).
function own492(country,city,pid){
 const o=own492T[pid];
 if(!o||typeof orgCountry271!=='function')return null;
 const c=orgCountry271(country);if(!c||!Array.isArray(c.roots)||!c.roots.length)return null;
 const has=r=>o.tags.some(t=>r.fit&&r.fit.has&&r.fit.has(t));
 /* корни, которыми страна называет похожие места (типы like), — из сырых данных 271: у корня номера типов страны */
 let list=[];
 try{
  const raw=org271Data&&org271Data.countries&&org271Data.countries[country],re=o.like?new RegExp(o.like,'i'):null;
  if(raw&&re){const ok=new Set(raw.roots.filter(r=>(r[5]||[]).some(i=>re.test(raw.typeNames[i]||''))).map(r=>r[0]));list=c.roots.filter(r=>ok.has(r.root));}
 }catch(e){}
 if(!list.length)list=c.roots.filter(has);
 if(!list.length)list=c.roots.filter(r=>r.fit&&r.fit.has&&r.fit.has('any'));
 if(!list.length)return null;
 let used=new Set();
 try{const R=typeof orgRoster271==='function'?orgRoster271(country,city):null;used=new Set((R&&R.all||[]).map(e=>e.root));}catch(e){}
 const fresh=list.filter(r=>!used.has(r.root)),pool=fresh.length?fresh:list;
 const h=typeof orgHash271==='function'?orgHash271('492|'+country+'|'+city+'|'+pid):0;
 return o.type+' «'+pool[h%pool.length].root+'»';
}
window.own492=own492;
if(prof492On&&B492.employerFor271)employerFor271=function(country,city,professionId,...rest){
 try{if(own492T[professionId]){const n=own492(country,city,professionId);if(n)return n;}}catch(e){console.error(e);}
 return B492.employerFor271.call(this,country,city,professionId,...rest);
};

// ---------- где учиться: дыры в данных заведений ----------
// Специальности, которые выпускают только новые профессии (кибербезопасность, промышленный дизайн, дизайн одежды,
// перевод…; «Где учиться» прежних профессий не меняется): где в стране ни одно заведение их не даёт, их дают
// заведения, где учат этому направлению.
const fill492=(()=>{
 /* и «Перевод»: она выпускает ещё литературного переводчика, но в источниках заведений части стран её нет (у
    литературного переводчика «Где учиться» там тоже станет длиннее — это закрытие дыры данных) */
 const out=new Set(['translation']);
 try{for(const [id,sp] of Object.entries(prof290Data.specs||{})){const g=(sp.g||[]).map(x=>x[0]);if(g.some(x=>new492.has(x))&&!g.some(x=>!new492.has(x)&&profession16(x)))out.add(id);}}catch(e){}
 return [...out];
})();
const uni492=new Map(),has492=new Map();
function uniOf492(id){
 if(!uni492.size&&typeof universities16!=='undefined')for(const u of universities16)uni492.set(u.id,u);
 return uni492.get(id)||null;
}
function hasSpec492(cc,sp){
 const k=cc+'|'+sp;
 if(!has492.has(k)){
  const f=prof290Data.specs[sp]?.f;
  has492.set(k,typeof universities16!=='undefined'&&universities16.some(u=>u.country===cc&&!u.retired2791&&B492.uniSpecialties290(u.id,f).includes(sp)));
 }
 return has492.get(k);
}
if(prof492On&&B492.uniSpecialties290)uniSpecialties290=function(uniId,field,...rest){
 const list=B492.uniSpecialties290.call(this,uniId,field,...rest);
 try{
  if(!list.length||!fill492.length)return list;
  const u=uniOf492(uniId);if(!u||u.retired2791)return list;
  const add=fill492.filter(sp=>prof290Data.specs[sp]?.f===field&&!list.includes(sp)&&!hasSpec492(u.country,sp));
  return add.length?list.concat(add):list;
 }catch(e){console.error(e);return list;}
};

// Диплом другой страны у профессий «+ допуск» (страховой агент) — экзамен на лицензию в стране, без признания 310.
if(prof492On&&B492.dipNeed310)dipNeed310=function(p,cc,...rest){
 try{if(p&&new492.has(p.id)){const E=typeof entry295==='function'?entry295(p.id,cc):null;if(E&&E.lic)return null;}}catch(e){console.error(e);}
 return B492.dipNeed310.call(this,p,cc,...rest);
};
// Стажировки 305 у этих профессий нет; прежних правил у новых профессий не было.
if(prof492On&&B492.pre305)pre305=function(p,cc,...rest){
 if(p&&new492.has(p.id))return null;
 return B492.pre305.call(this,p,cc,...rest);
};

// ---------- «Обязателен диплом: … или …» — только специальности, которым учат в этой стране ----------
if(prof492On&&B492.entry295)entry295=function(pid,cc,...rest){
 const E=B492.entry295.call(this,pid,cc,...rest);
 if(E&&typeof E==='object'&&new492.has(pid)&&E.cc346!==cc)E.cc346=cc;
 return E;
};
const offered492=new Map();
function offeredIn492(cc,sp){
 const k=cc+'|'+sp;
 if(!offered492.has(k)){
  const f=prof290Data.specs[sp]?.f;
  offered492.set(k,typeof universities16!=='undefined'&&universities16.some(u=>u.country===cc&&!u.retired2791&&uniSpecialties290(u.id,f).includes(sp)));
 }
 return offered492.get(k);
}
if(prof492On&&B492.needSpecs295)needSpecs295=function(p,E,...rest){
 const list=B492.needSpecs295.call(this,p,E,...rest);
 try{
  if(p&&new492.has(p.id)&&E&&E.cc346&&Array.isArray(list)){const f=list.filter(sp=>offeredIn492(E.cc346,sp));if(f.length)return f;}
 }catch(e){console.error(e);}
 return list;
};

// ---------- родня и люди мира ----------
// Как у прежних пачек: пул выбора работы — прежний, новая профессия — подменой только что выбранной работы с долей
// prof492Cfg.npc.share (h2752 по человеку и месяцу), если человек для неё подходит (npcFits492).
if(prof492On&&B492.adultJobEligible55)adultJobEligible55=function(p,j,...rest){
 if(j&&new492.has(j.id))return false;
 return B492.adultJobEligible55.call(this,p,j,...rest);
};
if(prof492On&&B492.npcEligible27)npcEligible27=function(p,job,...rest){
 if(job&&new492.has(job.id))return false;
 return B492.npcEligible27.call(this,p,job,...rest);
};
const ordN492={certificate:0,vocational:1,bachelor:2,master:3,phd:4};
const low492=new Set(typeof prof492Cfg!=='undefined'&&prof492Cfg.npc&&prof492Cfg.npc.low||[]);
function entryOf492(pid,cc){
 try{const r=prof290Data.paths[pid]&&prof290Data.paths[pid][cc];return r&&r.entry||prof290Data.profs[pid]&&prof290Data.profs[pid].e||'street';}
 catch(e){return 'street';}
}
function npcFits492(P,q,job,prev){
 const cc=P&&P.country||s.country;
 let jf=null;try{jf=job&&profession16(job.profession)?.field;}catch(e){}
 const e=entryOf492(q.id,cc);
 /* с улицы — из того же направления или с простой работы; курс и колледж — из того же направления */
 if(e==='street')return jf===q.field||!!job&&low492.has(job.profession);
 if(/^(course|college)$/.test(e))return jf===q.field;
 /* опыт — прежняя работа (до смены) из профессий опыта словаря 290 (без списка — из того же направления) */
 if(e==='experience'){
  const x=prof290Data.profs[q.id]&&prof290Data.profs[q.id].x;
  const from=x&&Array.isArray(x.from)&&x.from.length?x.from:null;
  if(from)return !!prev&&from.includes(prev.profession);
  return jf===q.field;
 }
 let edu=[];try{edu=(typeof adultQualifications55==='function'?adultQualifications55(P):P.bio27?.education)||[];}catch(err){}
 for(const d of edu){
  if(!d||(ordN492[d.level]??-1)<(ordN492[q.required]??(q.required?9:0)))continue;
  let sp=null;try{sp=d.program&&typeof prog16==='function'?specialty290(prog16(d.program)):null;}catch(err){}
  const S=sp&&spec290(sp);
  if(S&&(S.g||[]).some(([g])=>g===q.id))return true;
 }
 return false;
}
function npcJob492(P){return P&&(P.bio27?.job||P.agency55?.job||null);}
/* как 369: родители героя, опекун ребёнка-героя и хозяин жилья «у родителей» — их работа ведёт деньги семьи героя */
function npcKeep492(P){if(['Мать','Отец','Приёмный опекун'].includes(P.role))return true;const c=s.family17?.care136;if(c&&c.caregiverId===P.id)return true;return !!(s.housing&&s.housing.occupant===P.id);}
function npcSwap492(P,job,prev){
 if(!live492())return;
 if(!P||!job||!job.profession||new492.has(job.profession)||job.months!==0||typeof h2752!=='function')return;
 /* работы прежних и параллельных пачек не трогаем */
 if(typeof new488!=='undefined'&&new488.has(job.profession))return;
 if(typeof new489!=='undefined'&&new489.has(job.profession))return;
 if(typeof new490!=='undefined'&&new490.has(job.profession))return;
 if(typeof new491!=='undefined'&&new491.has(job.profession))return;
 if(typeof new346!=='undefined'&&new346.has(job.profession))return;
 if(typeof new368!=='undefined'&&new368.has(job.profession))return;
 if(typeof new371!=='undefined'&&new371.has(job.profession))return;
 if(typeof new440!=='undefined'&&new440.has(job.profession))return;
 if(typeof new441!=='undefined'&&new441.has(job.profession))return;
 if(npcKeep492(P))return;
 const share=typeof prof492Cfg!=='undefined'?prof492Cfg.npc.share:0;
 const key='492|npc|'+P.id+'|'+s.clock.ticks;
 if(!(h2752(key)<share))return;
 const cands=prof492Profs.map(r=>profession16(r[0])).filter(q=>q&&npcFits492(P,q,job,prev));
 if(!cands.length)return;
 const q=cands[Math.floor(h2752(key+'|pick')*cands.length)%cands.length],old=job.title;
 job.profession=q.id;job.title=q.title;job.incomeRatio=q.salary;
 if(P.occupation===old)P.occupation=q.title;
 const fix=h=>{if(!Array.isArray(h))return;for(let i=h.length-1;i>=0&&i>=h.length-3;i--){const e=h[i];if(e&&e.tick===s.clock.ticks&&typeof e.text==='string'&&e.text.startsWith('Новая работа: '+old)){e.text='Новая работа: '+q.title+e.text.slice(('Новая работа: '+old).length);break;}}};
 fix(P.bio27?.history);try{if(typeof adultState55==='function')fix(adultState55(P).history);}catch(e){}
}
function npcSnap492(){const m=new Map();for(const P of s?.people||[])if(P&&P.alive!==false)m.set(P.id,npcJob492(P));return m;}
function npcAfter492(m){for(const P of s?.people||[]){if(!P||P.alive===false)continue;const j=npcJob492(P);if(j&&j!==m.get(P.id)&&j.months===0)npcSwap492(P,j,m.get(P.id));}}
if(prof492On&&B492.finishAdultPlan55)finishAdultPlan55=function(P,...rest){
 const j0=live492()?npcJob492(P):null;
 const out=B492.finishAdultPlan55.call(this,P,...rest);
 try{if(live492()){const j=npcJob492(P);if(j&&j!==j0&&j.months===0)npcSwap492(P,j,j0);}}catch(e){console.error(e);}
 return out;
};
if(prof492On&&B492.familyMonth27)familyMonth27=function(...args){
 let m=null;try{if(live492())m=npcSnap492();}catch(e){}
 const out=B492.familyMonth27.apply(this,args);
 try{if(m)npcAfter492(m);}catch(e){console.error(e);}
 return out;
};
