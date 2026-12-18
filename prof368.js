'use strict';
// Сборка 368 «Профессии, шаг 4 — образование и социальная работа» (вторая пачка шага 4, по образцу 346; данные —
// prof368-data.js). 7 профессий словаря 290 с пометкой «позже» направления «Педагогика»: учитель начальных классов,
// логопед, тренер спортивной секции, преподаватель иностранного языка, педагог дополнительного образования, директор
// школы, ассистент учителя. Социальная работа в словаре 290 — одна профессия («Социальный работник»), она в игре с 45.
//
// • Профессии встают в конец professions16 после пачки 346 — после всех файлов, которые при загрузке строят программы
//   по professions16: programs16 не меняется, новых id программ нет. У всех license:false — допуск даёт путь входа
//   «+ допуск» 295 (E.lic).
// • Пути, экзамены, стажировка, навыки, педагогика, практика — данными (словари 290/295, prof305-data.js,
//   skills318-data.js, pedagogy319-data.js, practice343-data.js). Здесь — то, что без кода не встанет:
//   – где в стране ни одно заведение не учит нужной специальности, её дают заведения с базовой программой
//     направления «Педагогика с предметом» (обёртка uniSpecialties290);
//   – старый диплом педагогики (без v295) для новой профессии — база направления: учителю начальных классов, педагогу
//     дополнительного образования и преподавателю языка годится, логопеду, тренеру — нет (обёртки route295, opensAt310);
//     директор — прежние ворота (диплом направления) и стаж учителем 305;
//   – диплом другой страны у профессий «+ допуск» — экзамен на допуск в стране, без признания 310;
//   – старый диплом от стажировки новой профессии не освобождает (pre305);
//   – директор — не для людей мира;
//   – лестница 275.24, работодатели 271: набор организаций города — как до 368 (без новых профессий; хвост 346 убирает
//     обёртка 346 — эта, внешняя, убирает свой), в нём — своё место, иначе ближайшее.
// Случайные числа игры не тратятся, отрисовка не пишет, в сохранение ничего нового не пишется.

const prof368On=typeof prof368Profs!=='undefined'&&typeof professions16!=='undefined'&&typeof profession16==='function';
const new368=new Set(prof368On?prof368Profs.map(r=>r[0]):[]);
const noNpc368=new Set(typeof prof368NoNpc!=='undefined'?prof368NoNpc:[]);
const oldOpens368=new Set(typeof prof368OldOpens!=='undefined'?prof368OldOpens:[]);
const B368={};
for(const k of ['uniSpecialties290','entry295','needSpecs295','finishAdultPlan55','familyMonth27','route295','opensAt310','dipNeed310','pre305','need305',
 'adultJobEligible55','npcEligible27'])B368[k]=typeof window[k]==='function'?window[k]:null;

// ---------- профессии ----------
if(prof368On)for(const [id,title,field,required,salary,competition,remote,minSkill,language] of prof368Profs)
 if(!profession16(id))professions16.push({id,title,field,required,salary,competition,remote,license:false,minSkill,language,
  growth:competition>.6?1.8:1.4,experience45:0});

// ---------- лестница и работодатели ----------
if(prof368On){
 if(typeof ladder27524==='object')for(const [id,l] of Object.entries(prof368Ladder))if(!ladder27524[id])ladder27524[id]=l;
 if(typeof maxRank27524==='object')for(const [id,n] of Object.entries(prof368MaxRank))if(maxRank27524[id]==null)maxRank27524[id]=n;
 if(typeof orgProfFit271==='object')for(const [id,f] of Object.entries(prof368Org)){
  if(!orgProfFit271[id])orgProfFit271[id]=f;
  if(typeof orgPrefsCache271!=='undefined')orgPrefsCache271.delete(id);
 }
}
// Набор работодателей города считается без новых профессий: эта обёртка (внешняя) снимает хвост 368, обёртка 346
// внутри — свой.
if(prof368On&&typeof orgRoster271==='function'){
 const base=orgRoster271;
 orgRoster271=function(country,city,...rest){
  const P=professions16,n=P.length,k=prof368Profs.length;
  if(typeof org271!=='undefined'&&org271.rosters&&org271.rosters.has(country+'|'+city)||n<k||!P.slice(n-k).every(p=>p&&new368.has(p.id)))
   return base.call(this,country,city,...rest);
  const tail=P.splice(n-k,k);
  try{return base.call(this,country,city,...rest);}
  finally{P.push(...tail);}
 };
}

const baseSpec368={};
if(prof368On&&typeof prof290Data!=='undefined')for(const [id,sp] of Object.entries(prof290Data.specs||{}))if(sp.base&&!baseSpec368[sp.f])baseSpec368[sp.f]=id;

// ---------- где учиться: дыры в данных заведений ----------
const fill368=['primary','speech','pe','langteach','artsped','eduadmin'];
const uni368=new Map(),has368=new Map();
function uniOf368(id){
 if(!uni368.size&&typeof universities16!=='undefined')for(const u of universities16)uni368.set(u.id,u);
 return uni368.get(id)||null;
}
function hasSpec368(cc,sp){
 const k=cc+'|'+sp;
 if(!has368.has(k)){
  const f=prof290Data.specs[sp]?.f;
  has368.set(k,typeof universities16!=='undefined'&&universities16.some(u=>u.country===cc&&!u.retired2791&&B368.uniSpecialties290(u.id,f).includes(sp)));
 }
 return has368.get(k);
}
if(prof368On&&B368.uniSpecialties290)uniSpecialties290=function(uniId,field,...rest){
 const list=B368.uniSpecialties290.call(this,uniId,field,...rest);
 try{
  const base=baseSpec368[field];if(!base||!list.includes(base))return list;
  const u=uniOf368(uniId);if(!u||u.retired2791)return list;
  const add=fill368.filter(sp=>prof290Data.specs[sp]?.f===field&&!list.includes(sp)&&!hasSpec368(u.country,sp));
  return add.length?list.concat(add):list;
 }catch(e){console.error(e);return list;}
};

// ---------- старый диплом — база направления ----------
function oldDip368(d,p){return !!d&&typeof new295==='function'&&!new295(d)&&d.field===p.field;}
if(prof368On&&B368.route295)route295=function(p,cc,...rest){
 if(!p||!new368.has(p.id)||!s||!s.path16)return B368.route295.call(this,p,cc,...rest);
 const x=path16(),ds=x.diplomas||[];
 if(!ds.some(d=>oldDip368(d,p)))return B368.route295.call(this,p,cc,...rest);
 let R;
 try{x.diplomas=ds.filter(d=>!oldDip368(d,p));R=B368.route295.call(this,p,cc,...rest);}
 finally{x.diplomas=ds;}
 try{
  if(R&&R.path==='new'&&!R.ok&&R.E&&R.E.dip&&!R.E.any&&oldOpens368.has(p.id)){
   const lv=ord295[R.E.dip]??9,d=ds.find(d=>oldDip368(d,p)&&(ord295[d.level]??-1)>=lv);
   if(d)R={...R,ok:true,via:'diploma',diploma:d,base368:1};
  }
 }catch(e){console.error(e);}
 return R;
};
if(prof368On&&B368.opensAt310)opensAt310=function(d,p,cc,L,...rest){
 try{
  if(p&&new368.has(p.id)&&oldDip368(d,p)){
   const E=typeof entry295==='function'?entry295(p.id,cc):null;
   if(E){if(E.dip===null||!oldOpens368.has(p.id))return false;return L>=(ord295[E.dip]??9);}
  }
 }catch(e){console.error(e);}
 return B368.opensAt310.call(this,d,p,cc,L,...rest);
};
// Диплом другой страны у профессий «+ допуск» — экзамен на допуск в стране, без признания 310.
if(prof368On&&B368.dipNeed310)dipNeed310=function(p,cc,...rest){
 try{if(p&&new368.has(p.id)){const E=typeof entry295==='function'?entry295(p.id,cc):null;if(E&&E.lic)return null;}}catch(e){console.error(e);}
 return B368.dipNeed310.call(this,p,cc,...rest);
};

// ---------- стажировка ----------
// У новых профессий прежних правил не было: стажировка нужна и со старым дипломом.
if(prof368On&&B368.pre305)pre305=function(p,cc,...rest){
 if(p&&new368.has(p.id))return null;
 return B368.pre305.call(this,p,cc,...rest);
};

/* 369: учитель, прошедший стажировку 305 (Referendariat, ECT, stagiaire) в этой стране, второй раз её для учителя
   начальных классов не проходит: засчитывается пройденная стажировка учителя той же страны или стаж учителем
   в ней не меньше срока стажировки учителя (месяцы без страны — как в 321: везде). */
function teacherDone369(cc){
 try{
  const x=path16(),d=x.resid305done?.teacher;if(d&&d[cc]!=null)return true;
  const r=typeof rd305==='function'?rd305('teacher',cc):null;if(!r||!(r.m>0))return false;
  const tot=x.experience?.jobs?.teacher||0,mo=(s.prof321&&s.prof321.mo||{}).teacher||null;
  let m=tot;
  if(mo){let attr=0;for(const k in mo)attr+=mo[k]||0;m=(mo[cc]||0)+Math.max(0,tot-attr);}
  return m>=r.m;
 }catch(e){return false;}
}
if(prof368On&&B368.need305)need305=function(p,cc,...rest){
 if(p&&p.id==='primaryteacher'&&teacherDone369(cc))return null;
 return B368.need305.call(this,p,cc,...rest);
};

// ---------- «Обязателен диплом: … или …» — только специальности, которым учат в этой стране ----------
if(prof368On&&B368.entry295)entry295=function(pid,cc,...rest){
 const E=B368.entry295.call(this,pid,cc,...rest);
 if(E&&typeof E==='object'&&new368.has(pid)&&E.cc346!==cc)E.cc346=cc;
 return E;
};
const offered368=new Map();
function offeredIn368(cc,sp){
 const k=cc+'|'+sp;
 if(!offered368.has(k)){
  const f=prof290Data.specs[sp]?.f;
  offered368.set(k,typeof universities16!=='undefined'&&universities16.some(u=>u.country===cc&&!u.retired2791&&uniSpecialties290(u.id,f).includes(sp)));
 }
 return offered368.get(k);
}
if(prof368On&&B368.needSpecs295)needSpecs295=function(p,E,...rest){
 const list=B368.needSpecs295.call(this,p,E,...rest);
 try{
  if(p&&new368.has(p.id)&&E&&E.cc346&&Array.isArray(list)){const f=list.filter(sp=>offeredIn368(E.cc346,sp));if(f.length)return f;}
 }catch(e){console.error(e);}
 return list;
};

// ---------- родня и люди мира ----------
// Как у 346: пул выбора работы — прежний, новая профессия — подменой только что выбранной работы с долей
// prof368Cfg.npc.share (h2752 по человеку и месяцу), если подходит диплом или диплом не нужен. Директор — никогда.
if(prof368On&&B368.adultJobEligible55)adultJobEligible55=function(p,j,...rest){
 if(j&&new368.has(j.id))return false;
 return B368.adultJobEligible55.call(this,p,j,...rest);
};
if(prof368On&&B368.npcEligible27)npcEligible27=function(p,job,...rest){
 if(job&&new368.has(job.id))return false;
 return B368.npcEligible27.call(this,p,job,...rest);
};
const ordN368={certificate:0,vocational:1,bachelor:2,master:3,phd:4};
function npcFits368(P,q,job){
 if(noNpc368.has(q.id))return false;
 /* 369: без обязательного диплома — только из того же направления, что выбранная работа (хирург не становится ассистентом учителя) */
 if(!q.required){let jf=null;try{jf=job&&profession16(job.profession)?.field;}catch(e){}return !!jf&&jf===q.field;}
 let edu=[];try{edu=(typeof adultQualifications55==='function'?adultQualifications55(P):P.bio27?.education)||[];}catch(e){}
 for(const e of edu){
  if(!e||e.field!==q.field||(ordN368[e.level]??-1)<(ordN368[q.required]??9))continue;
  let sp=null;try{sp=e.program&&typeof prog16==='function'?specialty290(prog16(e.program)):null;}catch(err){}
  const S=sp&&spec290(sp);
  if(S&&(S.g||[]).some(([g])=>g===q.id))return true;
  if(S&&S.base&&oldOpens368.has(q.id))return true;
 }
 return false;
}
function npcJob368(P){return P&&(P.bio27?.job||P.agency55?.job||null);}
/* 369: родители героя, опекун ребёнка-героя и хозяин жилья «у родителей» — их работа ведёт деньги семьи героя */
function npcKeep368(P){if(['Мать','Отец','Приёмный опекун'].includes(P.role))return true;const c=s.family17?.care136;if(c&&c.caregiverId===P.id)return true;return !!(s.housing&&s.housing.occupant===P.id);}
function npcSwap368(P,job){
 if(!P||!job||!job.profession||new368.has(job.profession)||job.months!==0||typeof h2752!=='function')return;
 if(typeof new346!=='undefined'&&new346.has(job.profession))return;
 if(npcKeep368(P))return; /* 369: родителей героя и опекуна не подменяем */
 const share=typeof prof368Cfg!=='undefined'?prof368Cfg.npc.share:0;
 const key='368|npc|'+P.id+'|'+s.clock.ticks;
 if(!(h2752(key)<share))return;
 const cands=prof368Profs.map(r=>profession16(r[0])).filter(q=>q&&npcFits368(P,q,job));
 if(!cands.length)return;
 const q=cands[Math.floor(h2752(key+'|pick')*cands.length)%cands.length],old=job.title;
 job.profession=q.id;job.title=q.title;job.incomeRatio=q.salary;
 if(P.occupation===old)P.occupation=q.title;
 const fix=h=>{if(!Array.isArray(h))return;for(let i=h.length-1;i>=0&&i>=h.length-3;i--){const e=h[i];if(e&&e.tick===s.clock.ticks&&typeof e.text==='string'&&e.text.startsWith('Новая работа: '+old)){e.text='Новая работа: '+q.title+e.text.slice(('Новая работа: '+old).length);break;}}};
 fix(P.bio27?.history);try{if(typeof adultState55==='function')fix(adultState55(P).history);}catch(e){}
}
function npcSnap368(){const m=new Map();for(const P of s?.people||[])if(P&&P.alive!==false)m.set(P.id,npcJob368(P));return m;}
function npcAfter368(m){for(const P of s?.people||[]){if(!P||P.alive===false)continue;const j=npcJob368(P);if(j&&j!==m.get(P.id)&&j.months===0)npcSwap368(P,j);}}
if(prof368On&&B368.finishAdultPlan55)finishAdultPlan55=function(P,...rest){
 const j0=npcJob368(P);
 const out=B368.finishAdultPlan55.call(this,P,...rest);
 try{const j=npcJob368(P);if(j&&j!==j0&&j.months===0)npcSwap368(P,j);}catch(e){console.error(e);}
 return out;
};
if(prof368On&&B368.familyMonth27)familyMonth27=function(...args){
 let m=null;try{m=npcSnap368();}catch(e){}
 const out=B368.familyMonth27.apply(this,args);
 try{if(m)npcAfter368(m);}catch(e){console.error(e);}
 return out;
};
