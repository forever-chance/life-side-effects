'use strict';
// Сборка 275.11: фамилия младших после переезда семьи.
//
// Было (с 271, names271.js childChoiceList271): фамилию новорождённого выбирает правило страны его рождения. Семья,
// у которой старшие родились дома, а младший — после переезда за границу, получала у младшего фамилию по новой стране:
// «Найла Маклауд» и сестра «Альма Маклауд Харьянто», в Мексике и Испании — две фамилии родителей, а если мать взяла
// фамилию мужа — «Князева Князева», «Ришар Ришар».
// Стало:
// 1. У пары, у которой уже есть общий ребёнок (рождённый, не приёмный, живой или умерший), первым вариантом идёт
//    фамилия старшего из них при рождении — «Как у старших братьев и сестёр», с родом по genderSurname256 и культурой
//    фамилии старшего. Правило страны — только для первого ребёнка пары. Это при рождении (childBirthIdentity166:
//    дети игрока, birthKin27, makeSibling274 — братья и сёстры игрока, дети пар родни, семья героя 274.2) и в окне
//    «Имя ребёнка» у игрока (первая строка списка). Приёмным детям, как и раньше, — по правилу страны.
// 2. Ни в одном варианте фамилии ребёнка одно и то же слово не повторяется («Гончарова Гончарова» → «Гончарова»,
//    «Ришар-Ришар» → «Ришар»); вариант, совпавший после этого с другим, убирается. Египетская цепочка имён (отец и
//    дед могут быть тёзками) не трогается.
// Уже родившиеся не переименовываются: правило работает только в момент рождения и в окне выбора имени.
const names27511={depth:0};
function kinKey27511(x){return String(genderSurname256(String(x||''),'m','ru')).toLowerCase().replace(/ё/g,'е').trim();}
// Убрать повтор фамилии внутри составной: по частям и по половинам через дефис.
function uniqueParts27511(parts){
 const seen=new Set(),out=[];
 for(const part of parts||[]){
  const pieces=String(part||'').split('-').filter(x=>{const k=kinKey27511(x);if(!k||seen.has(k))return false;seen.add(k);return true;});
  if(pieces.length)out.push(pieces.join('-'));
 }
 return out;
}
// Фамилия у человека — от брака (взял фамилию супруга), а не от рождения.
function marriedName27511(p){
 if(!p)return false;
 const pre=p===s?s.preMarriageSurname256:p.marriageName271?.prior;
 return !!pre?.surname&&pre.surname!==p.surname;
}
// В Испании и Мексике «Нуньес Нуньес» — настоящая фамилия, если у обоих родителей она от рождения; повтор убирается,
// только когда он пришёл из брака (жена взяла фамилию мужа). В остальных странах (и в Бразилии) — всегда.
function keepRepeat27511(child,parents){
 const country=child?.birthCountry||child?.country||s?.country;
 return ['es','mx'].includes(country)&&!(parents||[]).filter(Boolean).some(marriedName27511);
}
function cleanChoices27511(list,keep=false){
 const out=[];
 for(const o of list||[]){
  if(!o?.parts?.length)continue;
  const parts=o.style==='chain'||keep?[...o.parts]:uniqueParts27511(o.parts);
  if(!parts.length)continue;
  const key=parts.join(o.joiner||' ');
  if(out.some(q=>q.parts.join(q.joiner||' ')===key))continue;
  out.push(parts.length===o.parts.length&&parts.every((x,i)=>x===o.parts[i])?o:{...o,parts});
 }
 return out.length?out:list;
}
// Родители человека по записям семьи (у игрока — все, кто у него в «Семье» мать или отец).
function parentIds27511(q){
 if(q===s)return s.people.filter(p=>['Мать','Отец'].includes(p.role)).map(p=>p.id);
 return [...(q.bio27?.parents||[]),...(q.birth49?.parents||[]),...(q.nameParents256||[])];
}
function birthTick27511(q){
 const t=s.clock?.ticks??0;
 if(q===s)return t-(s.age||0)*12;
 if(Number.isFinite(q.bio27?.born))return q.bio27.born;
 if(Number.isFinite(q.birthYear)&&Number.isFinite(s.year))return t-(s.year-q.birthYear)*12;
 return t-(q.age||0)*12;
}
// Части фамилии, которые есть у кого-то из родителей.
function pieces27511(parts){return (parts||[]).flatMap(x=>String(x||'').split('-')).map(kinKey27511).filter(Boolean);}
function parentPieces27511(p){let a=[];try{a=[...parentParts256(p),...parts271(p)];}catch(e){a=p?.surnameParts256||[p?.surname];}return pieces27511(a);}
// Старший общий (рождённый) ребёнок пары, родившийся не позже этого ребёнка. Игрок — старший всегда (его фамилия
// задана первой: старших братьев и сестёр при старте и родню героя 274.2 создают после него), но только если его
// фамилия при рождении от этих родителей (не введённая игроком «Смит», которой у родителей нет).
/* 287: дети одного набора (двойня, тройня) — p.multi287 со списком id всех детей набора */
function sameSet27511(a,b){
 const id=x=>x===s?'player':x?.id;
 return !!a&&!!b&&(Array.isArray(a.multi287)&&a.multi287.includes(id(b))||Array.isArray(b.multi287)&&b.multi287.includes(id(a)));
}
function eldestCommon27511(child,parents){
 const list=(parents||[]).filter(Boolean);
 if(list.length!==2||list[0]===list[1])return null;
 const ids=list.map(p=>p===s?'player':p.id);
 const found=[s,...(s.people||[])].filter(q=>{
  if(!q||q===child||q.adopted49||q.birth49?.method==='adoption'||list.includes(q))return false;
  if(child?.id&&q.id===child.id)return false;
 /* 287: близнец из того же набора (тот же месяц рождения) — не старший: у первой двойни пары «Как у старших» нет */
 if(sameSet27511(child,q))return false;
  const own=parentIds27511(q);
  if(!ids.every(id=>own.includes(id)))return false;
  if(q===s){
   const mine=pieces27511(birthParts27511(s).parts),theirs=new Set(list.flatMap(parentPieces27511));
   return mine.length>0&&mine.some(k=>theirs.has(k));
  }
  return !child||birthTick27511(q)<=birthTick27511(child);
 });
 if(!found.length)return null;
 return found.sort((a,b)=>birthTick27511(a)-birthTick27511(b))[0];
}
// Фамилия человека при рождении: части, соединитель, культура (для рода).
function birthParts27511(q){
 const culture=(q===s?s.surnameCulture271:q.surnameCulture271)||cultureOf271(q);
 if(q===s){
  const b=s.birthSurname271;
  // После продолжения (274) у героя birthSurname271 — от заготовки start(), верна birthSurname256.
  if(b?.parts?.length&&(!s.birthSurname256||b.surname===s.birthSurname256))return {parts:[...b.parts],joiner:b.joiner||' ',culture:b.culture||culture};
 }else{
  const prior=q.marriageName271?.prior;
  if(prior?.parts?.length&&(!q.birthSurname256||prior.surname===q.birthSurname256))return {parts:[...prior.parts],joiner:prior.joiner||' ',culture:prior.culture||culture};
 }
 const bs=q.birthSurname256;
 if(bs&&bs!==q.surname)return {parts:bs.includes(' ')?parseParts256(bs,country271(q),q.gender):[bs],joiner:' ',culture};
 return {parts:parts271(q),joiner:joiner271(q),culture};
}
function elderChoice27511(child,parents){
 const q=eldestCommon27511(child,parents);if(!q)return null;
 const b=birthParts27511(q);if(!b.parts?.length||b.parts.some(x=>!x))return null;
 const gender=child===s?s.gender:child.gender;
 const style=q.nameStyle271==='chain'?'chain':q.nameStyle271==='fixed'?'fixed':null;
 // Род каждой части — по культуре родителя, от которого она пришла («Тревиньо Михайлова» → брат «Тревиньо Михайлов»).
 const list=(parents||[]).filter(Boolean);
 const src=n=>{const k=pieces27511([n]);return list.find(p=>{const a=parentPieces27511(p);return k.length&&k.every(x=>a.includes(x));});};
 const parts=b.parts.map(n=>{const p=src(n);let c=null;try{c=p?cultureOf271(p):null;}catch(e){}return genderSurname256(n,gender,c||b.culture);});
 // Повтор у старшего: из брака родителей — убрать, от рождения в es/mx («Нуньес Нуньес») — оставить как у старшего.
 const keep=style==='chain'||!list.some(marriedName27511)&&pieces27511(b.parts).length!==new Set(pieces27511(b.parts)).size;
 return {label:'Как у старших братьев и сестёр',parts:keep?parts:uniqueParts27511(parts),joiner:b.joiner||' ',culture:b.culture||null,...(style?{style}:{}),elder27511:q===s?'player':q.id};
}
{
 const base=childChoices256;
 childChoices256=function(child,parents){
  const out=cleanChoices27511(base.apply(this,arguments),keepRepeat27511(child,parents));
  if(!names27511.depth)return out;
  let elder=null;
  try{elder=elderChoice27511(child,parents);}catch(e){console.error(e);}
  if(!elder?.parts?.length)return out;
  const key=elder.parts.join(elder.joiner);
  return [elder,...out.filter(o=>o.parts.join(o.joiner||' ')!==key)];
 };
}
// Правило старших — только при рождении и в окне выбора имени, не при пересчёте старых записей.
function withElder27511(fn,self,args){names27511.depth++;try{return fn.apply(self,args);}finally{names27511.depth--;}}
{
 const base=childBirthIdentity166;
 childBirthIdentity166=function(){return withElder27511(base,this,arguments);};
}
if(typeof saveChildName256==='function'){
 const base=saveChildName256;
 saveChildName256=function(){return withElder27511(base,this,arguments);};
}
if(typeof childNameMenu256==='function'){
 const base=childNameMenu256;
 childNameMenu256=function(){return withElder27511(base,this,arguments);};
}
// 366.1: имя не совпадает со своей фамилией (у кенийцев этнические мужские имена — и имена, и фамилии: «Камау Камау»).
// Только у новых стран (не из первых 25 реестра): у прежних ничего не меняется. Другое имя — из того же пула по хешу,
// Math.random не тратится.
function newCountry366(cc){
 const R=typeof countryRegistry356!=='undefined'?countryRegistry356:null;
 return !!(R&&cc&&R.knownSet.has(cc)&&!R.sets.early14.has(cc)&&!R.sets.late11.has(cc));
}
function otherGiven366(given,surname,pool,key){
 const list=(pool||[]).filter(n=>n&&n!==surname&&!String(surname).split(' ').includes(n));
 if(!list.length)return given;
 const h=typeof visualHash49==='function'?visualHash49('366|given|'+key):0;
 return list[Math.floor(h*list.length)%list.length];
}
function givenPool366(p,cc){
 const key=p.gender==='m'?'m':'f',o=p.origins?.[0]&&names271.origins[p.origins[0]]?.[key];
 return o?.length?o:countries[cc]?.names?.[p.gender==='m'?1:0]||[];
}
function fixSame366(p){
 if(!p||p===s)return;
 const cc=p.birthCountry||p.country;
 if(!newCountry366(cc)||!p.givenName166||!(p.surnameParts256||[]).includes(p.givenName166))return;
 const g=otherGiven366(p.givenName166,p.surname,givenPool366(p,cc),(p.id||'')+'|'+p.surname);
 if(g!==p.givenName166)setPersonName256(p,g,p.surnameParts256,p.surnameJoiner256||' ');
}
if(typeof originName271==='function'){
 const base=originName271;
 originName271=function(country,gender,origin){
  const r=base.apply(this,arguments);
  try{if(r&&newCountry366(country)&&String(r.surname).split(' ').includes(r.given)){const o=names271.origins[origin];r.given=otherGiven366(r.given,r.surname,o?.[gender==='m'?'m':'f']?.length?o[gender==='m'?'m':'f']:countries[country]?.names?.[gender==='m'?1:0],origin+'|'+r.surname);}}catch(e){console.error(e);}
  return r;
 };
}
/* 370: фамилию по линии родни (сомалийская цепочка имён, фамилия от сына) ставят позже прежних путей — та же проверка при любой
   записи имени: дедушка «Абдирахман Абдирахман» у семьи из Момбасы (verify366 §2). Только новые страны; Math.random не тратится. */
const pick370={n:0};
if(typeof setPersonName256==='function'){
 const base=setPersonName256;
 setPersonName256=function(p,given,parts){
  const r=base.apply(this,arguments);
  try{if(p&&p!==s&&!pick370.n&&(parts||[]).includes(given))fixSame366(p);}catch(e){console.error(e);}
  return r;
 };
}
/* 370: имя, которое игрок выбрал сам в окне «Имя ребёнка», не трогается */
if(typeof saveChildName256==='function'){
 const base=saveChildName256;
 saveChildName256=function(){pick370.n++;try{return base.apply(this,arguments);}finally{pick370.n--;}};
}
{
 const base=assignFamilyName166;
 assignFamilyName166=function(p){const r=base.apply(this,arguments);try{fixSame366(p);}catch(e){console.error(e);}return r;};
 const born=childBirthIdentity166;
 childBirthIdentity166=function(child){const r=born.apply(this,arguments);try{fixSame366(child);}catch(e){console.error(e);}return r;};
}
