'use strict';
// Сборка 491 «Профессии: инженерия и наука» (по образцу 346, 368, 371, 441; данные — prof491-data.js). 15 профессий
// словаря 290 с пометкой «позже»: инженерия — инженер-строитель, прораб, архитектор, инженер-электроник, инженер по
// автоматизации, инженер-нефтяник, горный инженер, инженер-технолог, геодезист; наука — химик-технолог, биотехнолог,
// геолог, эколог, агроном, археолог. Специальности словаря 290 у них уже были (строительство, архитектура, геология…).
//
// • Профессии встают в конец professions16 после прежних пачек: programs16 не меняется, новых id программ нет. У всех
//   license:false — допуск даёт путь входа «+ допуск» 295 (E.lic): архитектор почти везде, инженер-строитель в США,
//   Канаде, Бразилии, Италии, Испании, Мексике, Египте, Кении, Аргентине, на Филиппинах, геодезист в США и Канаде…
// • Пути, экзамены, навыки, практика, командировки, стажировка архитектора — данными (словари 290/295, prof305-data.js,
//   skills318-data.js, practice343-data.js, fixes27577-data.js). Здесь — то, что без кода не встанет:
//   – где в стране ни одно заведение не учит нужной специальности, её дают заведения с тем же направлением
//     (обёртка uniSpecialties290);
//   – диплом другой страны у профессий «+ допуск» — экзамен на допуск в стране, без признания 310;
//   – архитектор: стажировка 305 «после — экзамен» (как узкие врачи 346: место стажёра становится самостоятельным
//     только с допуском — licOk305, тексты стажировки);
//   – прораб: год инженером-строителем засчитывается вместо трёх лет рабочим (ворота стажа 305);
//   – инженер-нефтяник и горный инженер — только в странах из prof491Where (вакансии и люди мира);
//   – геолог и археолог: командировка 275.77 «Экспедиция» — полевой сезон на две недели;
//   – исследователь (профессия игры с 16): постдок — срочный договор 305 на два-три года, бессрочную позицию дают
//     немногим;
//   – люди мира — подмена с долей prof491Cfg.npc.share;
//   – лестница 275.24, работодатели 271 (набор организаций города — как до 491: эта обёртка, внешняя, снимает свой
//     хвост), проекты у коллег.
// Под navigator.webdriver всё, что меняет ход жизни (подмена людям мира, полевой сезон, постдок), — только с
// window.__prof491On. Случайные числа игры не тратятся, отрисовка не пишет, в сохранение нового — только отметка
// pd491 у договора постдока.

const prof491On=typeof prof491Profs!=='undefined'&&typeof professions16!=='undefined'&&typeof profession16==='function';
const new491=new Set(prof491On?prof491Profs.map(r=>r[0]):[]);
const where491=typeof prof491Where!=='undefined'?prof491Where:{};
const C491=typeof prof491Cfg!=='undefined'?prof491Cfg:{npc:{share:0},foreman:{},field:{profs:[]},postdoc:{profs:[]}};
const B491={};
for(const k of ['uniSpecialties290','entry295','needSpecs295','finishAdultPlan55','familyMonth27','dipNeed310','pre305',
 'adultJobEligible55','npcEligible27','makeVacancies16','licOk305','residNote305','residText305','jobDetailData20','workCard2732',
 'steps321','expGate305','offerBusiness54','vacancyContract45','outcome305'])B491[k]=typeof window[k]==='function'?window[k]:null;
// Где профессия есть (null — везде).
function here491(pid,cc){const w=where491[pid];return !w||w.includes(cc);}
// Под navigator.webdriver ход жизни меняется только с window.__prof491On (тесты прежних сборок сравнивают жизни побайтово).
function live491(){return !(typeof navigator!=='undefined'&&navigator.webdriver)||!!window.__prof491On;}

// ---------- профессии ----------
if(prof491On)for(const [id,title,field,required,salary,competition,remote,minSkill,language] of prof491Profs)
 if(!profession16(id))professions16.push({id,title,field,required,salary,competition,remote,license:false,minSkill,language,
  growth:competition>.6?1.8:1.4,experience45:0});

// ---------- лестница, работодатели, проекты у коллег ----------
if(prof491On){
 if(typeof ladder27524==='object')for(const [id,l] of Object.entries(prof491Ladder))if(!ladder27524[id])ladder27524[id]=l;
 if(typeof maxRank27524==='object')for(const [id,n] of Object.entries(prof491MaxRank))if(maxRank27524[id]==null)maxRank27524[id]=n;
 if(typeof orgProfFit271==='object')for(const [id,f] of Object.entries(prof491Org)){
  if(!orgProfFit271[id])orgProfFit271[id]=f;
  if(typeof orgPrefsCache271!=='undefined')orgPrefsCache271.delete(id);
 }
 if(typeof circleProjects491==='object'&&typeof projectCatalog32==='object'){
  for(const [id,list] of Object.entries(circleProjects491))if(!projectCatalog32[id])projectCatalog32[id]=list.map(x=>x[0]).join('|');
  try{if(typeof projDone27522==='object'&&projDone27522)for(const list of Object.values(circleProjects491))for(const [t,d] of list)if(!(t in projDone27522))projDone27522[t]=d;}catch(e){}
 }
}
// Набор работодателей города считается без новых профессий: эта обёртка (внешняя) снимает хвост 491, обёртки прежних
// пачек внутри — свои.
if(prof491On&&typeof orgRoster271==='function'){
 const base=orgRoster271;
 orgRoster271=function(country,city,...rest){
  const P=professions16,n=P.length,k=prof491Profs.length;
  if(typeof org271!=='undefined'&&org271.rosters&&org271.rosters.has(country+'|'+city)||n<k||!P.slice(n-k).every(p=>p&&new491.has(p.id)))
   return base.call(this,country,city,...rest);
  const tail=P.splice(n-k,k);
  try{return base.call(this,country,city,...rest);}
  finally{P.push(...tail);}
 };
}

// ---------- где учиться: дыры в данных заведений ----------
// Специальности, которые выпускают новые профессии (строительство, архитектура, геология…). Где в стране ни одно
// заведение их не даёт, их дают заведения, где уже учат этому направлению на нужной ступени (направление в списке
// заведения): факультет есть, только не с тем названием в источнике.
const fill491=(()=>{
 const out=new Set();
 try{for(const [id,sp] of Object.entries(prof290Data.specs||{}))if((sp.f==='engineering'||sp.f==='science')&&!sp.base&&(sp.g||[]).some(([g])=>new491.has(g)))out.add(id);}catch(e){}
 return [...out];
})();
const uni491=new Map(),has491=new Map();
function uniOf491(id){
 if(!uni491.size&&typeof universities16!=='undefined')for(const u of universities16)uni491.set(u.id,u);
 return uni491.get(id)||null;
}
// Есть ли в стране программа этой специальности на ступени, которой хватает новой профессии (у строительства — бакалавриат:
// колледжи «Строительства» инженера-строителя не открывают).
const ordL491={vocational:1,bachelor:2,master:3,phd:4},lvl491={C:1,B:2,M:3,P:4};
function needLvl491(sp){
 let m=9;
 for(const [g] of prof290Data.specs[sp]?.g||[])if(new491.has(g)){const q=prof491Profs.find(r=>r[0]===g);if(q&&q[3])m=Math.min(m,ordL491[q[3]]);} /* без диплома (прораб) — не в счёт */
 return m===9?1:m;
}
function hasSpec491(cc,sp){
 const k=cc+'|'+sp;
 if(!has491.has(k)){
  const S=prof290Data.specs[sp],f=S?.f,need=needLvl491(sp);
  const lv=new Set(String(S?.l||'').split('').map(c=>lvl491[c]).filter(n=>n>=need));
  let ok=false;
  if(typeof programs16!=='undefined')for(const q of programs16){
   if(q.country!==cc||q.field!==f||q.occupation68||!lv.has(ordL491[q.level]))continue;
   const u=uniOf491(q.university);if(!u||u.retired2791)continue;
   if(B491.uniSpecialties290(q.university,f).includes(sp)){ok=true;break;}
  }
  has491.set(k,ok);
 }
 return has491.get(k);
}
if(prof491On&&B491.uniSpecialties290)uniSpecialties290=function(uniId,field,...rest){
 const list=B491.uniSpecialties290.call(this,uniId,field,...rest);
 try{
  if(!list.length)return list;
  const u=uniOf491(uniId);if(!u||u.retired2791)return list;
  const add=fill491.filter(sp=>prof290Data.specs[sp]?.f===field&&!list.includes(sp)&&!hasSpec491(u.country,sp));
  return add.length?list.concat(add):list;
 }catch(e){console.error(e);return list;}
};

// Диплом другой страны у профессий «+ допуск» — экзамен на допуск в стране, без признания 310 (без допуска — признание).
if(prof491On&&B491.dipNeed310)dipNeed310=function(p,cc,...rest){
 try{if(p&&new491.has(p.id)){const E=typeof entry295==='function'?entry295(p.id,cc):null;if(E&&E.lic)return null;}}catch(e){console.error(e);}
 return B491.dipNeed310.call(this,p,cc,...rest);
};
// Прежних правил у новых профессий не было: стажировка 305 (у архитектора) — по новым правилам и со старым дипломом.
if(prof491On&&B491.pre305)pre305=function(p,cc,...rest){
 if(p&&new491.has(p.id))return null;
 return B491.pre305.call(this,p,cc,...rest);
};

// ---------- архитектор: стажировка, потом экзамен ----------
// Место стажёра становится самостоятельным только с допуском (licOk305 зовут due305, convert305 и служба 321 по
// имени — прогноз видит то же), тексты — как у хирурга (прежним функциям на вызов — копия профессии с license).
function afterLic491(T,p,cc){
 if(!T||T.lic!=='after'||!p||!new491.has(p.id))return false;
 try{const E=entry295(p.id,cc);return !!(E&&E.lic);}catch(e){return false;}
}
if(prof491On&&B491.licOk305)licOk305=function(j,T,...rest){
 const ok=B491.licOk305.call(this,j,T,...rest);
 try{
  const p=j&&profession16(j.professionId),cc=T&&(T.cc||j.workplace?.country||s.country);
  if(ok&&afterLic491(T,p,cc))return hasLic305(p.id,cc);
 }catch(e){console.error(e);}
 return ok;
};
const licP491=(T,p,cc)=>afterLic491(T,p,cc)?{...p,license:true}:p;
if(prof491On&&B491.residNote305)residNote305=function(T,p,cc,...rest){return B491.residNote305.call(this,T,licP491(T,p,cc),cc,...rest);};
if(prof491On&&B491.residText305)residText305=function(T,p,cc,...rest){return B491.residText305.call(this,T,licP491(T,p,cc),cc,...rest);};
if(prof491On&&B491.workCard2732)workCard2732=function(sec,...rest){
 const out=B491.workCard2732.call(this,sec,...rest);
 try{
  const j=s?.job,T=j?.trainee305,p=T&&profession16(j.professionId),cc=T&&(T.cc||j.workplace?.country||s.country);
  const line=sec&&afterLic491(T,p,cc)&&!hasLic305(p.id,cc)?sec.querySelector('.resid305'):null;
  if(line)line.textContent=line.textContent.replace(/потом — «[^»]*»$/,'для самостоятельной работы нужен допуск: '+lowF305(licData295(p.id,cc).how));
 }catch(e){console.error(e);}
 return out;
};
// «Как стать» 321: у стажировки архитектора — «потом — экзамен».
if(prof491On&&B491.steps321)steps321=function(pid,cc,...rest){
 const out=B491.steps321.call(this,pid,cc,...rest);
 try{
  const p=out&&out.p;
  if(p&&new491.has(p.id)&&Array.isArray(out.list)){
   const r=out.list.find(q=>q.k==='resid'),E=entry295(p.id,out.cc),raw=typeof rd305==='function'?rd305(p.id,out.cc):null;
   if(r&&E&&E.lic&&raw&&raw.lic==='after'&&!/потом — экзамен/.test(r.note||''))r.note=[r.note,'потом — экзамен'].filter(Boolean).join(' · ');
  }
  /* рецензия 491: у прораба шаг «Стаж» — как ворота expGate305 ниже: год инженером-строителем тоже засчитывается
     (словарь 290 складывает месяцы и ждал бы трёх лет и инженером) */
  if(p&&p.id==='foreman'&&Array.isArray(out.list)){
   const e=out.list.find(q=>q.k==='exp');
   if(e){
    if(T491.foremanExp)e.value=T491.foremanExp;
    const m=path16().experience.jobs?.civilengineer||0;
    if(e.state!=='done'&&m+.001>=(C491.foreman.engineerMonths||12)){e.state='done';e.fix=null;}
   }
  }
 }catch(e){console.error(e);}
 return out;
};

// ---------- прораб: год инженером-строителем — вместо трёх лет рабочим ----------
if(prof491On&&B491.expGate305)expGate305=function(p,cc,...rest){
 const why=B491.expGate305.call(this,p,cc,...rest);
 try{
  if(p&&p.id==='foreman'&&Array.isArray(why)&&why.some(w=>/^Нужен стаж/.test(String(w)))){
   const m=path16().experience.jobs?.civilengineer||0;
   if(m+.001>=(C491.foreman.engineerMonths||12))return why.filter(w=>!/^Нужен стаж/.test(String(w)));
   return why.map(w=>/^Нужен стаж/.test(String(w))?T491.foremanWhy:w);
  }
 }catch(e){console.error(e);}
 return why;
};

// ---------- «Обязателен диплом: … или …» — только специальности, которым учат в этой стране ----------
if(prof491On&&B491.entry295)entry295=function(pid,cc,...rest){
 const E=B491.entry295.call(this,pid,cc,...rest);
 if(E&&typeof E==='object'&&new491.has(pid)&&E.cc346!==cc)E.cc346=cc;
 return E;
};
const offered491=new Map();
function offeredIn491(cc,sp){
 const k=cc+'|'+sp;
 if(!offered491.has(k)){
  const f=prof290Data.specs[sp]?.f;
  offered491.set(k,typeof universities16!=='undefined'&&universities16.some(u=>u.country===cc&&!u.retired2791&&uniSpecialties290(u.id,f).includes(sp)));
 }
 return offered491.get(k);
}
if(prof491On&&B491.needSpecs295)needSpecs295=function(p,E,...rest){
 const list=B491.needSpecs295.call(this,p,E,...rest);
 try{
  if(p&&new491.has(p.id)&&E&&E.cc346&&Array.isArray(list)){const f=list.filter(sp=>offeredIn491(E.cc346,sp));if(f.length)return f;}
 }catch(e){console.error(e);}
 return list;
};

// ---------- вакансии: промыслы и шахты — не везде ----------
if(prof491On&&B491.makeVacancies16)makeVacancies16=function(...args){
 const out=B491.makeVacancies16.apply(this,args);
 try{
  const x=s&&s.path16?path16():null;
  if(x&&Array.isArray(x.vacancies)&&x.vacancies.some(v=>v&&!here491(v.profession,v.country)))x.vacancies=x.vacancies.filter(v=>!v||here491(v.profession,v.country));
 }catch(e){console.error(e);}
 return out;
};

// ---------- геолог и археолог: полевой сезон ----------
// Командировка «Экспедиция» (вид field 275.77) — на две недели, если бюджет компании позволяет; запись о предложении
// называет новый срок.
if(prof491On&&B491.offerBusiness54)offerBusiness54=function(...args){
 const head=s?.log?.[0];
 const q=B491.offerBusiness54.apply(this,args);
 try{
  const days=C491.field.days||14;
  if(q&&live491()&&q.status==='offered'&&q.kind27577==='field'&&(C491.field.profs||[]).includes(s.job?.professionId)&&q.days<days&&!q.field491){
   const fee=groupBase53.travelQuote52({country:q.country,city:q.city,days,comfort:q.comfort||'standard',companion:null});
   const co=s.job?.company18;
   if(Number.isFinite(fee)&&(!co||!Number.isFinite(co.budget)||co.budget>=fee)){
    const was=q.days;q.days=days;q.fee=fee;q.field491=1;
    if(typeof dayWord77==='function')for(const e of (s.log||[]).slice(0,8)){
     if(e===head)break;
     if(e&&/^Предложена командировка$/.test(String(e.title||''))&&typeof e.text==='string'){e.text=e.text.replace(', '+dayWord77(was)+'.',', '+dayWord77(days)+'.');break;}
    }
   }
  }
 }catch(e){console.error(e);}
 return q;
};

// ---------- исследователь: постдок ----------
// Вакансия исследователя (с флагом сборки) — срочный договор на 2–3 года с долей postdoc.fixed, отметка pd491. В конце
// срока работодатель решает по-своему: бессрочная позиция — perm, продление — renew, иначе договор кончается; больше
// cap месяцев подряд не продлевают — бессрочная с долей permCap или конец. Чистая функция, тот же ключ, что 305.
function postdoc491(pid){return (C491.postdoc.profs||[]).includes(pid);}
if(prof491On&&B491.vacancyContract45)vacancyContract45=function(v,...rest){
 try{
  if(v&&!v.contract45&&live491()&&postdoc491(v.profession)&&typeof h2752==='function'){
   const P=C491.postdoc;
   if(h2752('491|pd|'+v.id)<P.fixed){
    const ms=P.months||[24,36];
    v.contract45={type:'fixed',months:ms[Math.floor(h2752('491|pdm|'+v.id)*ms.length)%ms.length],pd491:1};
   }
  }
 }catch(e){console.error(e);}
 return B491.vacancyContract45.call(this,v,...rest);
};
if(prof491On&&B491.outcome305)outcome305=function(j=s?.job,...rest){
 const o=B491.outcome305.call(this,j,...rest);
 try{
  const q=j?.contract45;
  if(o&&q&&q.pd491&&typeof h2752==='function'){
   const P=C491.postdoc,key=String(j.employer||j.title||'')+'|'+(j.professionId||'')+'|'+q.started+'|'+q.until;
   const x=h2752('491|pdend|'+key),cum=o.cum;
   let res=x<P.perm?'perm':x<P.perm+P.renew?'renew':'end';
   const ms=P.months||[24,36];
   let add=ms[Math.floor(h2752('491|pdadd|'+key)*ms.length)%ms.length];
   if(res==='renew'&&cum+add>P.cap){
    if(cum+12<=P.cap)add=Math.max(12,P.cap-cum);
    else res=h2752('491|pdcap|'+key)<P.permCap?'perm':'end';
   }
   return {...o,res,add};
  }
 }catch(e){console.error(e);}
 return o;
};
// Карточка вакансии постдока — строка о договоре; у архитектора-стажёра «Потом» — «— после экзамена» (как узкие врачи 346).
if(prof491On&&B491.jobDetailData20)jobDetailData20=function(v,...rest){
 const d=B491.jobDetailData20.call(this,v,...rest);
 try{
  const T=v&&v.trainee305,p=T&&profession16(v.profession);
  if(afterLic491(T,p,v.country)&&d&&Array.isArray(d.sections))
   for(const g of d.sections)for(const r of g.rows||[])if(r&&r.label==='Потом'&&r.value===p.title)r.value=p.title+(T491.afterExam||'');
 }catch(e){console.error(e);}
 try{
  /* рецензия 491: строка — в разделе «Трудовой договор» (documents45), иначе в первом */
  const g=v&&v.contract45&&v.contract45.pd491&&d&&Array.isArray(d.sections)?(d.sections.find(q=>q&&q.title==='Трудовой договор'&&Array.isArray(q.rows))||d.sections[0]):null;
  if(g&&Array.isArray(g.rows)&&!g.rows.some(r=>r&&r.label===T491.postdocLabel&&r.value===T491.postdocValue))
   g.rows.push({label:T491.postdocLabel,value:T491.postdocValue});
 }catch(e){console.error(e);}
 return d;
};

// ---------- родня и люди мира ----------
// Как у прежних пачек: пул выбора работы — прежний, новая профессия — подменой только что выбранной работы с долей
// prof491Cfg.npc.share (h2752 по человеку и месяцу), если человек для неё подходит (npcFits491).
if(prof491On&&B491.adultJobEligible55)adultJobEligible55=function(p,j,...rest){
 if(j&&new491.has(j.id))return false;
 return B491.adultJobEligible55.call(this,p,j,...rest);
};
if(prof491On&&B491.npcEligible27)npcEligible27=function(p,job,...rest){
 if(job&&new491.has(job.id))return false;
 return B491.npcEligible27.call(this,p,job,...rest);
};
const ordN491={certificate:0,vocational:1,bachelor:2,master:3,phd:4};
function npcFits491(P,q,job){
 const cc=P&&P.country||s.country;
 if(!here491(q.id,cc))return false;
 /* прораб — из работ прежнего пула рядом со стройкой (foremanFrom), не моложе foremanAge */
 if(q.id==='foreman')return !!job&&(C491.npc.foremanFrom||[]).includes(job.profession)&&(P.age||0)>=(C491.npc.foremanAge||28);
 let edu=[];try{edu=(typeof adultQualifications55==='function'?adultQualifications55(P):P.bio27?.education)||[];}catch(err){}
 for(const d of edu){
  if(!d||(ordN491[d.level]??-1)<(ordN491[q.required]??9))continue;
  let sp=null;try{sp=d.program&&typeof prog16==='function'?specialty290(prog16(d.program)):null;}catch(err){}
  const S=sp&&spec290(sp);
  if(S&&(S.g||[]).some(([g])=>g===q.id))return true;
 }
 return false;
}
function npcJob491(P){return P&&(P.bio27?.job||P.agency55?.job||null);}
/* как 369: родители героя, опекун ребёнка-героя и хозяин жилья «у родителей» — их работа ведёт деньги семьи героя */
function npcKeep491(P){if(['Мать','Отец','Приёмный опекун'].includes(P.role))return true;const c=s.family17?.care136;if(c&&c.caregiverId===P.id)return true;return !!(s.housing&&s.housing.occupant===P.id);}
function npcSwap491(P,job){
 if(!live491())return;
 if(!P||!job||!job.profession||new491.has(job.profession)||job.months!==0||typeof h2752!=='function')return;
 for(const set of [typeof new346!=='undefined'?new346:null,typeof new368!=='undefined'?new368:null,typeof new371!=='undefined'?new371:null,
  typeof new440!=='undefined'?new440:null,typeof new441!=='undefined'?new441:null,typeof new488!=='undefined'?new488:null,
  typeof new489!=='undefined'?new489:null,typeof new490!=='undefined'?new490:null])if(set&&set.has(job.profession))return;
 if(npcKeep491(P))return;
 const share=C491.npc.share||0;
 const key='491|npc|'+P.id+'|'+s.clock.ticks;
 if(!(h2752(key)<share))return;
 const cands=prof491Profs.map(r=>profession16(r[0])).filter(q=>q&&npcFits491(P,q,job));
 if(!cands.length)return;
 const q=cands[Math.floor(h2752(key+'|pick')*cands.length)%cands.length],old=job.title;
 job.profession=q.id;job.title=q.title;job.incomeRatio=q.salary;
 if(P.occupation===old)P.occupation=q.title;
 const fix=h=>{if(!Array.isArray(h))return;for(let i=h.length-1;i>=0&&i>=h.length-3;i--){const e=h[i];if(e&&e.tick===s.clock.ticks&&typeof e.text==='string'&&e.text.startsWith('Новая работа: '+old)){e.text='Новая работа: '+q.title+e.text.slice(('Новая работа: '+old).length);break;}}};
 fix(P.bio27?.history);try{if(typeof adultState55==='function')fix(adultState55(P).history);}catch(e){}
}
function npcSnap491(){const m=new Map();for(const P of s?.people||[])if(P&&P.alive!==false)m.set(P.id,npcJob491(P));return m;}
function npcAfter491(m){for(const P of s?.people||[]){if(!P||P.alive===false)continue;const j=npcJob491(P);if(j&&j!==m.get(P.id)&&j.months===0)npcSwap491(P,j);}}
if(prof491On&&B491.finishAdultPlan55)finishAdultPlan55=function(P,...rest){
 const j0=live491()?npcJob491(P):null;
 const out=B491.finishAdultPlan55.call(this,P,...rest);
 try{if(live491()){const j=npcJob491(P);if(j&&j!==j0&&j.months===0)npcSwap491(P,j);}}catch(e){console.error(e);}
 return out;
};
if(prof491On&&B491.familyMonth27)familyMonth27=function(...args){
 let m=null;try{if(live491())m=npcSnap491();}catch(e){}
 const out=B491.familyMonth27.apply(this,args);
 try{if(m)npcAfter491(m);}catch(e){console.error(e);}
 return out;
};
