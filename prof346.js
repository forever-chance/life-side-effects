'use strict';
// Сборка 346 «Профессии, шаг 4 — медицина и уход» (первая пачка шага 4; план docs/plans/prof4/plan-346.md, данные —
// prof346-data.js). 19 профессий словаря 290 с пометкой «позже»: узкие врачи (педиатр, акушер-гинеколог, анестезиолог,
// психиатр, рентгенолог), стоматолог, фармацевт, ветеринарный врач, специалист общественного здравоохранения; санитар,
// акушерка, фельдшер скорой помощи, физиотерапевт, массажист, психолог, клинический психолог, зубной техник, ассистент
// ветеринара, рентгенолаборант.
//
// • Профессии встают в конец professions16 здесь — после всех файлов, которые при загрузке строят программы по
//   professions16 (careers68, unis2791): programs16 не меняется, новых id программ нет. Специальность хранится полем,
//   как в 295. У всех license:false — допуск даёт путь входа «+ допуск» 295 (E.lic), как у сварщика и воспитателя.
// • Пути, экзамены, ординатура, служба, навыки, практика, тело — данными в словарях 290/295, prof305-data.js,
//   prof321-data.js, skills318-data.js, practice343-data.js, injury315-data.js. Здесь — то, что без кода не встанет:
//   – где в стране ни одно заведение не учит нужной специальности (колледжей в данных 279.1 почти нет), её дают
//     заведения с базовой программой направления (обёртка uniSpecialties290);
//   – старый диплом (без v295) для новой профессии — базовая программа направления (план 279, раздел 4): медицина —
//     «Лечебное дело» (врач и узкие врачи после ординатуры), уход — «Сестринское дело» (санитар); к стоматологу,
//     фармацевту, ветеринару и прочим он не ведёт (обёртки route295 и opensAt310). Права старых дипломов на прежние
//     профессии не тронуты: обёртки касаются только новых;
//   – диплом другой страны у профессий «+ допуск» — экзамен на допуск в стране (как у врача), без признания 310;
//   – педиатр в России с факультета «Педиатрия» — сразу после аккредитации, без ординатуры (обёртка need305);
//     старый диплом от ординатуры новой профессии не освобождает (pre305 — прежних правил у неё не было);
//   – узкие врачи — не для родни (как врач и хирург с допуском 275.6);
//   – лестница 275.24, работодатели 271: набор организаций города — как до 346 (без новых профессий), в нём — своё
//     место и соседняя сфера (ветклиника — в медицине, аптека — в уходе), иначе ближайшее;
//   – «потом — … и экзамен» у ординатора без p.license.
// Случайные числа игры не тратятся, отрисовка не пишет, в сохранение ничего нового не пишется.

const prof346On=typeof prof346Profs!=='undefined'&&typeof professions16!=='undefined'&&typeof profession16==='function';
const new346=new Set(prof346On?prof346Profs.map(r=>r[0]):[]);
const spec346=new Set(typeof prof346Specialists!=='undefined'?prof346Specialists:[]);
const B346={};
for(const k of ['uniSpecialties290','route295','opensAt310','dipNeed310','need305','pre305','residNote305','jobDetailData20','employerFor271',
 'adultJobEligible55','npcEligible27'])B346[k]=typeof window[k]==='function'?window[k]:null;

// ---------- профессии ----------
if(prof346On)for(const [id,title,field,required,salary,competition,remote,minSkill,language] of prof346Profs)
 if(!profession16(id))professions16.push({id,title,field,required,salary,competition,remote,license:false,minSkill,language,
  growth:competition>.6?1.8:1.4,experience45:0});

// ---------- лестница и работодатели ----------
if(prof346On){
 if(typeof ladder27524==='object')for(const [id,l] of Object.entries(prof346Ladder))if(!ladder27524[id])ladder27524[id]=l;
 if(typeof maxRank27524==='object')for(const [id,n] of Object.entries(prof346MaxRank))if(maxRank27524[id]==null)maxRank27524[id]=n;
 if(typeof orgProfFit271==='object')for(const [id,f] of Object.entries(prof346Org)){
  if(!orgProfFit271[id])orgProfFit271[id]=f;
  if(typeof orgPrefsCache271!=='undefined')orgPrefsCache271.delete(id);
 }
}
// Набор работодателей города (orgRoster271) считается без новых профессий — как до 346: иначе в каждом из 180 городов
// сдвигаются типы и корни названий всех сфер (новые вакансии старых профессий получили бы другие организации).
// Новые профессии работают в организациях этого набора: своё место — если оно там есть, иначе ближайшее.
if(prof346On&&typeof orgRoster271==='function'){
 const base=orgRoster271;
 orgRoster271=function(country,city,...rest){
  const P=professions16,n=P.length,k=prof346Profs.length;
  if(typeof org271!=='undefined'&&org271.rosters&&org271.rosters.has(country+'|'+city)||n<k||!P.slice(n-k).every(p=>p&&new346.has(p.id)))
   return base.call(this,country,city,...rest);
  const tail=P.splice(n-k,k);
  try{return base.call(this,country,city,...rest);}
  finally{P.push(...tail);}
 };
}
// Своё место ищется и в соседней сфере, если в своей его нет: ассистент ветеринара (уход) — в ветклинике (медицина),
// фармацевт (медицина) — в аптеке (уход).
if(prof346On&&B346.employerFor271)employerFor271=function(country,city,professionId,seed=professionId){
 try{
  const alt=prof346OrgAlt[professionId];
  if(alt&&typeof orgRoster271==='function'){
   const r=orgRoster271(country,city),p=profession16(professionId),q=p&&orgPrefs271(p);
   if(r&&q&&q.own&&!(r.byField[p.field]||[]).some(t=>q.own.test(t.type)))
    for(const f of alt){
     const list=(r.byField[f]||[]).filter(t=>q.own.test(t.type));
     if(list.length)return pickEmployer271(list,q,String(seed??''))?.name||null;
    }
  }
 }catch(e){console.error(e);}
 return B346.employerFor271.call(this,country,city,professionId,seed);
};

const baseSpec346={};
if(prof346On&&typeof prof290Data!=='undefined')for(const [id,sp] of Object.entries(prof290Data.specs||{}))if(sp.base&&!baseSpec346[sp.f])baseSpec346[sp.f]=id;

// ---------- где учиться: дыры в данных заведений ----------
// Данные заведений 279.1 — университеты; колледжей в них почти нет. Где в стране ни одно заведение не учит нужной
// специальности (акушерство, скорая помощь, зубной техник, медицинская визуализация — в большинстве стран; фармация,
// ветеринария, общественное здоровье, психология — в некоторых), её дают заведения с базовой программой направления
// (медицина — «Лечебное дело», уход — «Сестринское дело») на своих ступенях. Только для специальностей новых профессий;
// «Педиатрия» — нет (отдельный факультет только в России).
const fill346=['dentistry','pharmacy','vet','publichealth','midwifery','paramedic','physio','psychology','dentaltech','imaging'];
const uni346=new Map(),has346=new Map();
function uniOf346(id){
 if(!uni346.size&&typeof universities16!=='undefined')for(const u of universities16)uni346.set(u.id,u);
 return uni346.get(id)||null;
}
function hasSpec346(cc,sp){
 const k=cc+'|'+sp;
 if(!has346.has(k)){
  const f=prof290Data.specs[sp]?.f;
  has346.set(k,typeof universities16!=='undefined'&&universities16.some(u=>u.country===cc&&!u.retired2791&&B346.uniSpecialties290(u.id,f).includes(sp)));
 }
 return has346.get(k);
}
if(prof346On&&B346.uniSpecialties290)uniSpecialties290=function(uniId,field,...rest){
 const list=B346.uniSpecialties290.call(this,uniId,field,...rest);
 try{
  const base=baseSpec346[field];if(!base||!list.includes(base))return list;
  const u=uniOf346(uniId);if(!u||u.retired2791)return list;
  const add=fill346.filter(sp=>prof290Data.specs[sp]?.f===field&&!list.includes(sp)&&!hasSpec346(u.country,sp));
  return add.length?list.concat(add):list;
 }catch(e){console.error(e);return list;}
};

// ---------- старый диплом — базовая программа направления ----------
function baseOpens346(p){
 const sp=typeof spec290==='function'?spec290(baseSpec346[p.field]):null;
 if(!sp)return false;
 if((sp.g||[]).some(([g])=>g===p.id))return true;
 return (sp.a||[]).includes(p.id)&&typeof courseDone295==='function'&&courseDone295(p.id);
}
function oldDip346(d,p){return !!d&&typeof new295==='function'&&!new295(d)&&d.field===p.field;}
if(prof346On&&B346.route295)route295=function(p,cc,...rest){
 if(!p||!new346.has(p.id)||!s||!s.path16)return B346.route295.call(this,p,cc,...rest);
 const x=path16(),ds=x.diplomas||[];
 if(!ds.some(d=>oldDip346(d,p)))return B346.route295.call(this,p,cc,...rest);
 let R;
 try{x.diplomas=ds.filter(d=>!oldDip346(d,p));R=B346.route295.call(this,p,cc,...rest);}
 finally{x.diplomas=ds;}
 try{
  if(R&&R.path==='new'&&!R.ok&&R.E&&R.E.dip&&!R.E.any&&baseOpens346(p)){
   const lv=ord295[R.E.dip]??9,d=ds.find(d=>oldDip346(d,p)&&(ord295[d.level]??-1)>=lv);
   if(d)R={...R,ok:true,via:'diploma',diploma:d,base346:1};
  }
 }catch(e){console.error(e);}
 return R;
};
// Признание 310: старый диплом новой профессии открывает так же — только как база направления.
if(prof346On&&B346.opensAt310)opensAt310=function(d,p,cc,L,...rest){
 try{
  if(p&&new346.has(p.id)&&oldDip346(d,p)){
   const E=typeof entry295==='function'?entry295(p.id,cc):null;
   if(E){if(E.dip===null||!baseOpens346(p))return false;return L>=(ord295[E.dip]??9);}
  }
 }catch(e){console.error(e);}
 return B346.opensAt310.call(this,d,p,cc,L,...rest);
};
// Диплом другой страны у профессий «+ допуск» — экзамен на допуск в стране (как у врача), без признания 310.
if(prof346On&&B346.dipNeed310)dipNeed310=function(p,cc,...rest){
 try{if(p&&new346.has(p.id)){const E=typeof entry295==='function'?entry295(p.id,cc):null;if(E&&E.lic)return null;}}catch(e){console.error(e);}
 return B346.dipNeed310.call(this,p,cc,...rest);
};

// ---------- ординатура ----------
// «Открывал по прежним правилам» (pre305 — освобождение от ординатуры у старых дипломов): у новых профессий прежних
// правил не было, ординатура нужна и со старым дипломом (самостоятельно — только кто уже работает в профессии).
if(prof346On&&B346.pre305)pre305=function(p,cc,...rest){
 if(p&&new346.has(p.id))return null;
 return B346.pre305.call(this,p,cc,...rest);
};
// Педиатр в России: с факультета «Педиатрия» — сразу после аккредитации; с «Лечебного дела» — 2 года ординатуры.
const direct346={pediatrician:{ru:['pediatrics']}};
if(prof346On&&B346.need305)need305=function(p,cc,...rest){
 const n=B346.need305.call(this,p,cc,...rest);
 try{
  const sp=n&&p&&direct346[p.id]?.[cc];
  if(sp&&(path16().diplomas||[]).some(d=>d&&typeof new295==='function'&&new295(d)&&sp.includes(d.spec295)))return null;
 }catch(e){console.error(e);}
 return n;
};
// Экзамен после ординатуры у новых профессий — путь «+ допуск» 295, а не p.license: строка карточки его называет.
function afterLic346(T,p,cc){
 if(!T||T.lic!=='after'||!p||!new346.has(p.id))return false;
 try{const E=entry295(p.id,cc);return !!(E&&E.lic);}catch(e){return false;}
}
if(prof346On&&B346.residNote305)residNote305=function(T,p,cc,...rest){
 const out=B346.residNote305.call(this,T,p,cc,...rest);
 return afterLic346(T,p,cc)&&!/ и экзамен$/.test(out)?out+' и экзамен':out;
};
if(prof346On&&B346.jobDetailData20)jobDetailData20=function(v,...rest){
 const d=B346.jobDetailData20.call(this,v,...rest);
 try{
  const T=v&&v.trainee305,p=T&&profession16(v.profession);
  if(afterLic346(T,p,v.country)&&d&&Array.isArray(d.sections))
   for(const g of d.sections)for(const r of g.rows||[])if(r&&r.label==='Потом'&&r.value===p.title)r.value=p.title+' — после экзамена';
 }catch(e){console.error(e);}
 return d;
};

// ---------- родня ----------
// Узкие врачи — через допуск врача и ординатуру: родня их не выбирает, как врача и хирурга.
if(prof346On&&B346.adultJobEligible55)adultJobEligible55=function(p,j,...rest){
 if(j&&spec346.has(j.id))return false;
 return B346.adultJobEligible55.call(this,p,j,...rest);
};
if(prof346On&&B346.npcEligible27)npcEligible27=function(p,job,...rest){
 if(job&&spec346.has(job.id))return false;
 return B346.npcEligible27.call(this,p,job,...rest);
};
