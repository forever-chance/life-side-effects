'use strict';
// Сборка 489 «Профессии, шаг 4 — транспорт» (по образцу 346, 368, 371, 440, 441; данные — prof489-data.js). 10 профессий
// словаря 290 направления «Транспорт» с пометкой «позже»: пилот, авиадиспетчер, авиатехник, машинист, моряк торгового
// флота, водитель автобуса, водитель грузовика, инструктор по вождению, бортпроводник, водитель такси.
//
// • Своего направления не было: fields16.transport заводится здесь, при загрузке, в конце списка (программы и прежние
//   направления не сдвигаются; программ «Транспорта» у заведений нет — путь в профессию через курсы 295 в любом городе).
// • Профессии встают в конец professions16 после прежних пачек: programs16 не меняется, новых id программ нет.
// • Пути, курсы и допуски (лётная школа и свидетельство с медкомиссией, курс машиниста, категория прав…), навыки,
//   практика, тяжёлая и опасная работа, рейсы — данными (словари 290/295, skills318-data.js, practice343-data.js,
//   injury315-data.js, mortality2581-data.js, fixes27577-data.js). Здесь — то, что без кода не встанет:
//   – за рулём (автобус, грузовик, такси, инструктор) — нужен допуск к вождению в стране (автошкола 56 / права 477);
//   – возраст найма: авиадиспетчер — 21–30, пилот — до 60, водители — с 21 (prof489Age);
//   – налёт пилота — стаж 305: вторым пилотом до командира (prof489Resid);
//   – диплом другой страны у профессий «+ допуск» — экзамен на допуск в стране, без признания 310;
//   – работодатели — организация с честным типом по корням страны (вне набора города 271);
//   – люди мира — подмена с долей prof489Cfg.npc.share (под navigator.webdriver — только с window.__prof489On);
//   – лестница 275.24, проекты у коллег, руководитель и отделы направления.
// Случайные числа игры не тратятся, отрисовка не пишет, в сохранение ничего нового не пишется.

const prof489On=typeof prof489Profs!=='undefined'&&typeof professions16!=='undefined'&&typeof profession16==='function';
const new489=new Set(prof489On?prof489Profs.map(r=>r[0]):[]);
const B489={};
for(const k of ['finishAdultPlan55','familyMonth27','dipNeed310','pre305','adultJobEligible55','npcEligible27','jobEligibility16',
 'jobNeed273','employerFor271','courseWhat295'])B489[k]=typeof window[k]==='function'?window[k]:null;

// ---------- направление и профессии ----------
if(prof489On&&typeof fields16==='object'&&!fields16.transport)fields16.transport={...prof489Field,related:[...prof489Field.related],legacy:[]};
if(prof489On)for(const [id,title,field,required,salary,competition,remote,minSkill,language] of prof489Profs)
 if(!profession16(id))professions16.push({id,title,field,required,salary,competition,remote,license:false,minSkill,language,
  growth:competition>.6?1.8:1.4,experience45:0});

// ---------- лестница, проекты у коллег, руководитель, отделы, удалёнка, налёт ----------
if(prof489On){
 if(typeof ladder27524==='object')for(const [id,l] of Object.entries(prof489Ladder))if(!ladder27524[id])ladder27524[id]=l;
 if(typeof maxRank27524==='object')for(const [id,n] of Object.entries(prof489MaxRank))if(maxRank27524[id]==null)maxRank27524[id]=n;
 if(typeof circleProjects489==='object'&&typeof projectCatalog32==='object'){
  for(const [id,list] of Object.entries(circleProjects489))if(!projectCatalog32[id])projectCatalog32[id]=list.map(x=>x[0]).join('|');
  try{if(typeof projDone27522==='object'&&projDone27522)for(const list of Object.values(circleProjects489))for(const [t,d] of list)if(!(t in projDone27522))projDone27522[t]=d;}catch(e){}
 }
 try{if(typeof head27524==='object'&&!head27524.transport)head27524.transport=prof489Head;}catch(e){}
 try{if(typeof teamTemplates22==='object'&&!teamTemplates22.transport)teamTemplates22.transport=prof489Teams.map(r=>[r[0],r[1],r[2].slice(),r[3]]);}catch(e){}
 try{if(typeof remote336Types==='object'&&remote336Types.fields&&!remote336Types.fields.transport)remote336Types.fields.transport='none';}catch(e){}
 try{
  if(typeof resid305==='object'){
   const ccs=typeof countryRegistry356!=='undefined'&&countryRegistry356.known?countryRegistry356.known:(typeof countriesOf==='function'?countriesOf():[]);
   for(const [id,row] of Object.entries(prof489Resid)){const t=resid305[id]||(resid305[id]={});for(const cc of ccs)if(!t[cc])t[cc]=row.slice();}
  }
  if(typeof residTitles305==='object')for(const [id,t] of Object.entries(prof489ResidTitles))if(!residTitles305[id])residTitles305[id]={...t};
 }catch(e){console.error(e);}
}
// Набор работодателей города считается без новых профессий: эта обёртка (внешняя) снимает хвост 489, обёртки прежних
// пачек внутри — свои.
if(prof489On&&typeof orgRoster271==='function'){
 const base=orgRoster271;
 orgRoster271=function(country,city,...rest){
  const P=professions16,n=P.length,k=prof489Profs.length;
  if(typeof org271!=='undefined'&&org271.rosters&&org271.rosters.has(country+'|'+city)||n<k||!P.slice(n-k).every(p=>p&&new489.has(p.id)))
   return base.call(this,country,city,...rest);
  const tail=P.splice(n-k,k);
  try{return base.call(this,country,city,...rest);}
  finally{P.push(...tail);}
 };
}

// ---------- работодатели: своя организация по корням страны ----------
function orgOwn489(country,city,pid){
 const o=prof489Org[pid];
 if(!o||typeof orgCountry271!=='function')return null;
 const c=orgCountry271(country);if(!c||!Array.isArray(c.roots)||!c.roots.length)return null;
 const fit=(r,t)=>r.fit&&r.fit.has&&r.fit.has(t);
 let list=c.roots.filter(r=>o.tags.some(t=>fit(r,t)));
 if(!list.length)list=c.roots.filter(r=>fit(r,'any'));
 if(!list.length)return null;
 let used=new Set();
 try{const R=typeof orgRoster271==='function'?orgRoster271(country,city):null;used=new Set((R?.all||[]).map(e=>e.root));}catch(e){}
 const fresh=list.filter(r=>!used.has(r.root)),pool=fresh.length?fresh:list;
 const h=typeof orgHash271==='function'?orgHash271('489|'+country+'|'+city+'|'+o.type):0;
 return o.type+' «'+pool[h%pool.length].root+'»';
}
if(prof489On&&B489.employerFor271)employerFor271=function(country,city,professionId,...a){
 try{if(new489.has(professionId)){const n=orgOwn489(country,city,professionId);if(n)return n;}}catch(e){console.error(e);}
 return B489.employerFor271.call(this,country,city,professionId,...a);
};

// ---------- курс: колледжей «Транспорта» в игре нет ----------
if(prof489On&&B489.courseWhat295)courseWhat295=function(p,...rest){
 try{if(p&&new489.has(p.id)){const sp=typeof courseSpec295==='function'?courseSpec295(p):null;return 'курс «'+(sp&&typeof specName295==='function'?specName295(sp):p.title)+'»';}}catch(e){console.error(e);}
 return B489.courseWhat295.call(this,p,...rest);
};

// Диплом другой страны у профессий «+ допуск» — экзамен на допуск в стране, без признания 310.
if(prof489On&&B489.dipNeed310)dipNeed310=function(p,cc,...rest){
 try{if(p&&new489.has(p.id)){const E=typeof entry295==='function'?entry295(p.id,cc):null;if(!E||E.lic||E.dip===null)return null;}}catch(e){console.error(e);}
 return B489.dipNeed310.call(this,p,cc,...rest);
};
// Прежних правил у новых профессий не было: налёт пилота 305 — у всех, кто идёт по новым.
if(prof489On&&B489.pre305)pre305=function(p,cc,...rest){
 if(p&&new489.has(p.id))return null;
 return B489.pre305.call(this,p,cc,...rest);
};

// ---------- ворота: допуск к вождению и возраст ----------
function drives489(cc){try{return !!(s&&s.transport56&&Array.isArray(s.transport56.licenses)&&s.transport56.licenses.includes(cc));}catch(e){return false;}}
// «21 года», «30 лет» — родительный после «с» и «до».
function yearsG489(n){n=Math.round(n);return n+' '+(n%10===1&&n%100!==11?T489.yearG[0]:T489.yearG[1]);}
function ageWhy489(pid){
 const a=prof489Age[pid];if(!a||!s)return [];
 const out=[];
 if(a[0]!=null&&s.age<a[0])out.push(T489.ageMin.replace('{A}',yearsG489(a[0])));
 if(a[1]!=null&&s.age>a[1])out.push(T489.ageMax.replace('{N}',yearsG489(a[1])));
 return out;
}
function gate489(pid,cc){
 const why=[];
 if(prof489Drive.includes(pid)&&!drives489(cc))why.push(T489.driveWhy);
 why.push(...ageWhy489(pid));
 return why;
}
if(prof489On&&B489.jobEligibility16)jobEligibility16=function(v,...rest){
 const r=B489.jobEligibility16.call(this,v,...rest);
 try{
  if(v&&new489.has(v.profession)&&r&&Array.isArray(r.why)){
   for(const w of gate489(v.profession,v.country))if(!r.why.includes(w))r.why.push(w);
   if(r.why.length)r.ok=false;
  }
 }catch(e){console.error(e);}
 return r;
};
if(prof489On&&B489.jobNeed273)jobNeed273=function(w,v,p,...rest){
 try{
  if(w===T489.driveWhy)return {text:w,short:T489.driveShort,fix:typeof transportMenu56==='function'?{label:T489.driveFix,hint:T489.driveHint,fn:()=>transportMenu56()}:null};
 }catch(e){console.error(e);}
 return B489.jobNeed273.call(this,w,v,p,...rest);
};

// ---------- родня и люди мира ----------
if(prof489On&&B489.adultJobEligible55)adultJobEligible55=function(p,j,...rest){
 if(j&&new489.has(j.id))return false;
 return B489.adultJobEligible55.call(this,p,j,...rest);
};
if(prof489On&&B489.npcEligible27)npcEligible27=function(p,job,...rest){
 if(job&&new489.has(job.id))return false;
 return B489.npcEligible27.call(this,p,job,...rest);
};
// Под navigator.webdriver подмена — только с window.__prof489On (тесты прежних сборок сравнивают жизни побайтово).
function live489(){return !(typeof navigator!=='undefined'&&navigator.webdriver)||!!window.__prof489On;}
const low489=new Set(prof489Cfg.npc.low||[]);
function npcFits489(P,q,job){
 const from=prof489Cfg.npc.from[q.id];if(!from)return false;
 if((P&&+P.age||0)<(prof489Cfg.npc.age||21))return false;
 let jf=null;try{jf=job&&profession16(job.profession)?.field;}catch(e){}
 if(from.includes('low')&&job&&low489.has(job.profession))return true;
 return !!jf&&from.includes(jf);
}
function npcJob489(P){return P&&(P.bio27?.job||P.agency55?.job||null);}
/* как 369: родители героя, опекун ребёнка-героя и хозяин жилья «у родителей» — их работа ведёт деньги семьи героя */
function npcKeep489(P){if(['Мать','Отец','Приёмный опекун'].includes(P.role))return true;const c=s.family17?.care136;if(c&&c.caregiverId===P.id)return true;return !!(s.housing&&s.housing.occupant===P.id);}
function npcSwap489(P,job){
 if(!live489())return;
 if(!P||!job||!job.profession||new489.has(job.profession)||job.months!==0||typeof h2752!=='function')return;
 if(typeof new346!=='undefined'&&new346.has(job.profession))return;
 if(typeof new368!=='undefined'&&new368.has(job.profession))return;
 if(typeof new371!=='undefined'&&new371.has(job.profession))return;
 if(typeof new440!=='undefined'&&new440.has(job.profession))return;
 if(typeof new441!=='undefined'&&new441.has(job.profession))return;
 if(typeof new488!=='undefined'&&new488.has(job.profession))return;
 if(npcKeep489(P))return;
 const key='489|npc|'+P.id+'|'+s.clock.ticks;
 if(!(h2752(key)<prof489Cfg.npc.share))return;
 const cands=prof489Profs.map(r=>profession16(r[0])).filter(q=>q&&npcFits489(P,q,job));
 if(!cands.length)return;
 const q=cands[Math.floor(h2752(key+'|pick')*cands.length)%cands.length],old=job.title;
 job.profession=q.id;job.title=q.title;job.incomeRatio=q.salary;
 if(P.occupation===old)P.occupation=q.title;
 const fix=h=>{if(!Array.isArray(h))return;for(let i=h.length-1;i>=0&&i>=h.length-3;i--){const e=h[i];if(e&&e.tick===s.clock.ticks&&typeof e.text==='string'&&e.text.startsWith('Новая работа: '+old)){e.text='Новая работа: '+q.title+e.text.slice(('Новая работа: '+old).length);break;}}};
 fix(P.bio27?.history);try{if(typeof adultState55==='function')fix(adultState55(P).history);}catch(e){}
}
function npcSnap489(){const m=new Map();for(const P of s?.people||[])if(P&&P.alive!==false)m.set(P.id,npcJob489(P));return m;}
function npcAfter489(m){for(const P of s?.people||[]){if(!P||P.alive===false)continue;const j=npcJob489(P);if(j&&j!==m.get(P.id)&&j.months===0)npcSwap489(P,j);}}
if(prof489On&&B489.finishAdultPlan55)finishAdultPlan55=function(P,...rest){
 const j0=live489()?npcJob489(P):null;
 const out=B489.finishAdultPlan55.call(this,P,...rest);
 try{if(live489()){const j=npcJob489(P);if(j&&j!==j0&&j.months===0)npcSwap489(P,j);}}catch(e){console.error(e);}
 return out;
};
if(prof489On&&B489.familyMonth27)familyMonth27=function(...args){
 let m=null;try{if(live489())m=npcSnap489();}catch(e){}
 const out=B489.familyMonth27.apply(this,args);
 try{if(m)npcAfter489(m);}catch(e){console.error(e);}
 return out;
};
