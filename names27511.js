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
function cleanChoices27511(list){
 const out=[];
 for(const o of list||[]){
  if(!o?.parts?.length)continue;
  const parts=o.style==='chain'?[...o.parts]:uniqueParts27511(o.parts);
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
// Старший общий (рождённый) ребёнок пары, кроме самого ребёнка.
function eldestCommon27511(child,parents){
 const list=(parents||[]).filter(Boolean);
 if(list.length!==2||list[0]===list[1])return null;
 const ids=list.map(p=>p===s?'player':p.id);
 const found=[s,...(s.people||[])].filter(q=>{
  if(!q||q===child||q.adopted49||q.birth49?.method==='adoption'||list.includes(q))return false;
  if(child?.id&&q.id===child.id)return false;
  const own=parentIds27511(q);
  return ids.every(id=>own.includes(id));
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
 const parts=b.parts.map(n=>genderSurname256(n,gender,b.culture));
 return {label:'Как у старших братьев и сестёр',parts:style==='chain'?parts:uniqueParts27511(parts),joiner:b.joiner||' ',culture:b.culture||null,...(style?{style}:{}),elder27511:q===s?'player':q.id};
}
{
 const base=childChoices256;
 childChoices256=function(child,parents){
  const out=cleanChoices27511(base.apply(this,arguments));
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
