'use strict';
// Сборка 275.34: «Партнёр близкого» — чей именно партнёр.
// Хранимая роль p.role («Партнёр близкого») не говорит, чей это партнёр. Связь есть: пара NPC — agency55.partner, союз
// family27.unions (generation58) или child55.relationship; kinGraph274 кладёт её в g.partners. Древо (kinRelation274) называет
// такого человека только когда близкий — кровная родня героя; если близкий друг, коллега, знакомый или родня без записи в древе,
// kinLabel2757 отдавал роль («Партнёр близкого»). Теперь:
//  - kinLabel2757(p) — «Муж сестры», «Партнёрша подруги», «Жена коллеги»: муж/жена — если пара в браке, иначе партнёр/партнёрша;
//    род — по полу человека; роль близкого — родительный падеж (kinGenitive2757 для родни по древу, roleGenitive268 для остальных).
//    Имя в подпись не входит (её склоняют, понижают регистр и дописывают имя рядом: «Живёте у мужа подруги — Имя»).
//  - kinLabelWho27534(p) — то же, а если близкий не родня по древу, ещё «(Имя близкого)» в скобках (имена не склоняются): «Партнёрша
//    подруги (Нина Петрова)». Ею пользуются места, где подпись стоит одна: выбор гостей и попутчиков (kin27517), карточка человека
//    («Кем приходится»), список «Люди», «Семья».
//  - связь неизвестна — прежняя подпись («Партнёр близкого»), без ошибки.
// Хранимая p.role не меняется. Подключается последним из файлов подписей (после fixes27530.js), перед bootstrap61.js.

const PGEN27534=new Set(['Партнёр близкого','Партнер близкого']);

function isGenericPartner27534(p,l){
 return !!p&&PGEN27534.has(p.role)&&(l===undefined||GENERIC2757.has(l)||l===roleBase2757(p));
}
// Пара человека, не вы: {y: близкий, link: {status, married}}. Текущая — раньше бывшей.
function partnerOf27534(p,g){
 try{
  const m=(g||kinGraph2757()).partners.get(p.id);
  if(!m)return null;
  let best=null;
  for(const [yid,link] of m){
   if(yid==='player')continue;
   const y=(g||kinGraph2757()).people.get(yid);
   if(!y||y===p||y.id==='player'||PGEN27534.has(y.role)||y.role==='Партнер')continue;
   if(!best||link.status==='current'&&best.link.status!=='current')best={y,link};
  }
  return best;
 }catch(e){return null;}
}
let busy27534=false;
// {label, who}: label — подпись без имени, who — имя близкого (только когда близкий не родня по древу), иначе ''.
function partnerLabelParts27534(p,g){
 if(busy27534)return null;
 busy27534=true;
 try{
  const t=partnerOf27534(p,g);
  if(!t)return null;
  const {y,link}=t,f=p.gender==='f';
  const prefix=link.status==='former'?(link.married?(f?'Бывшая жена':'Бывший муж'):(f?'Бывшая партнёрша':'Бывший партнёр')):link.married?(f?'Жена':'Муж'):(f?'Партнёрша':'Партнёр');
  const yl=kinLabelBase27534(y,g);
  let gen='',who='';
  if(relative2757(y,g)&&yl&&!(GENERIC2757.has(y.role)&&(GENERIC2757.has(yl)||yl===roleBase2757(y)))){
   // Родня по древу или с точной ролью («Сестра», «Двоюродный брат»): имя не нужно, подпись называет родство.
   gen=kinGenitive2757(yl);
  }else{
   gen=roleGenitive268(y);
   who=y.name||'';
  }
  if(!gen)return null;
  return {label:prefix+' '+gen,who};
 }catch(e){console.error(e);return null;}
 finally{busy27534=false;}
}
const kinLabelBase27534=kinLabel2757;
kinLabel2757=function(p,g=null){
 const l=kinLabelBase27534.call(this,p,g);
 if(!isGenericPartner27534(p,l))return l;
 const c=partnerLabelParts27534(p,g);
 return c?c.label:l;
};
// Подпись с именем близкого для мест, где она стоит одна: «Партнёрша подруги (Нина Петрова)».
function kinLabelWho27534(p,g=null){
 const l=kinLabel2757(p,g);
 if(!isGenericPartner27534(p)||GENERIC2757.has(l)||l===roleBase2757(p))return l;
 const c=partnerLabelParts27534(p,g);
 return c&&c.label===l&&c.who?l+' ('+c.who+')':l;
}

// Выбор гостей и попутчиков (fixes27517): «партнёрша подруги (Нина), очень близки».
kin27517=function(p){
 try{return lc27517(kinLabelWho27534(p)||p.role||'');}catch(e){return lc27517(p.role||'');}
};
// Карточка человека, «Кем приходится» (continue274 / people2731) и подписи древа.
const kinLabel274Base27534=kinLabel274;
kinLabel274=function(p,g=null){
 const r=kinLabel274Base27534.call(this,p,g);
 return r&&isGenericPartner27534(p)?kinLabelWho27534(p,g)||r:r;
};
// Список «Люди»: строка над именем.
const npcCardBase27534=npcCard;
npcCard=function(p,...args){
 const html=npcCardBase27534.call(this,p,...args);
 if(!p||p.id==='player'||!isGenericPartner27534(p))return html;
 const plain=kinLabel2757(p),full=kinLabelWho27534(p);
 if(!full||full===plain)return html;
 return html.replace(/<div class="eyebrow">([^<]*)<\/div>/,(m,inner)=>{
  const parts=inner.split(' · ');
  if(parts[0]!==esc(plain))return m;
  parts[0]=esc(full);
  return '<div class="eyebrow">'+parts.join(' · ')+'</div>';
 });
};
// «Семья»: подсказка под именем.
const familyContactsBase27534=familyContacts65;
familyContacts65=function(group){
 const real=group&&Array.isArray(group.list)?group.list:null;
 if(!real||!real.some(p=>isGenericPartner27534(p)))return familyContactsBase27534.call(this,group);
 menu65(group.label,real.map(p=>[p.name,()=>personDetail(p.id),kinLabelWho27534(p)]));
};
