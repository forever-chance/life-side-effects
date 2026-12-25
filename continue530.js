'use strict';
// 530 «Продолжение за дальнюю родню». В списке продолжения 274 (continueCandidatesFresh274) была вся живая кровная родня
// и нынешний партнёр, 339 добавила зятя и невестку, 363 — падчерицу и пасынка. Теперь:
//  1. бабушки и дедушки и вся старшая родня — как были, но с 99 лет (cont530Cfg.maxAge) — серой строкой с причиной:
//     в 100 лет жизнь в игре кончается сама;
//  2. пары братьев, сестёр, племянников и внучатых племянников (kinRelation274 kind 'inlaw' через кровного с u = 1) —
//     нынешняя пара, от 18 лет, если близость с вами от inlawBond; подпись — по древу (kinPartnerLabel274: «Жена
//     племянника», «Зять» у мужа сестры);
//  3. сводные братья и сёстры — дети нынешнего (или овдовевшего) партнёра вашего родителя, не родня вам по крови
//     (отчим или мачеха — 339, 363, 446, 498); подпись «Сводный брат» / «Сводная сестра» — и в обычной жизни
//     (kinLabel2757: древо их не называет);
//  4. продолжение за любого из них — прежний transformLife274; роли по древу он пересчитывает сам (бабушка-героиня:
//     умерший — «Внук», ваша дочь — «Дочь»), а сводных древо не видит: обёртка ставит им (и умершему, если сводным был
//     он) роль «Родственник», подпись «Сводный брат» и близость дальней родни вместо «Знакомого» с близостью до 30.
// Двоюродные (339 заводит их с bio27) — кровная родня, в списке и раньше. Деньги (27545), дом (continueHome274),
// с кем живёт несовершеннолетний (minorHome274) — прежними функциями.
// Только чтение и запись в момент продолжения; случайные числа игры не тратятся (h2752). Под navigator.webdriver
// без window.__cont530On всё выключено.
const B530={};
for(const k of ['continueCandidatesFresh274','kinLabel2757','transformLife274'])B530[k]=typeof window[k]==='function'?window[k]:null;
const C530=cont530Cfg;

function wd530(){try{return !!navigator.webdriver;}catch(e){return false;}}
function lab530(){try{return !wd530()||!!window.__cont530On;}catch(e){return false;}}
function h530(k){return typeof h2752==='function'?h2752('530|'+k):.5;}
function clamp530(x,a,b){return Math.max(a,Math.min(b,x));}
function stepLabel530(p){return p?.gender==='f'?T530.step.f:T530.step.m;}

// Дети каждого человека по древу (обратная карта g.parents).
function kids530(g){
 if(g.kids530)return g.kids530;
 const m=new Map();
 for(const [c,set] of g.parents)for(const p of set){if(!m.has(p))m.set(p,new Set());m.get(p).add(c);}
 try{Object.defineProperty(g,'kids530',{value:m,enumerable:false});}catch(e){}
 return m;
}
// x — сводный брат или сестра root: ребёнок нынешнего или овдовевшего партнёра одного из родителей root, не родня root
// по крови и не сам root. Возвращает id этого родителя (отчима, мачехи) или null.
function stepVia530(g,root,x){
 if(!g||x===root||!g.people.has(x))return null;
 const px=g.parents.get(x),own=g.parents.get(root);if(!px||!px.size||!own||!own.size)return null;
 for(const par of own){
  for(const [pp,link] of g.partners.get(par)||[]){
   if(link.status==='former'||pp===root||own.has(pp)||!px.has(pp))continue;
   return kinBlood274(g,root,x)?null:pp;
  }
 }
 return null;
}
function stepSibs530(g,root){
 const out=[],kids=kids530(g),seen=new Set();
 for(const par of g.parents.get(root)||[])for(const [pp,link] of g.partners.get(par)||[]){
  if(link.status==='former')continue;
  for(const c of kids.get(pp)||[]){if(seen.has(c))continue;seen.add(c);if(stepVia530(g,root,c))out.push(c);}
 }
 return out;
}

// ---------- 1–3. Список продолжения ----------
function card530(g,q,p,rel,label,order,extra){
 const custody=typeof custodyActive145==='function'&&custodyActive145(p)&&p.custody145?.life;
 const city=[p.city18||(typeof cities!=='undefined'?cities[p.country]?.[0]:''),countries[p.country]?.name].filter(Boolean).join(', ');
 const minor=p.age<18&&typeof minorHome274==='function'?minorHome274(s,g,p):null;
 return {id:p.id,p,rel,label,age:p.age,city,inheritance:inheritanceNote274(q,p.id),care:typeof careNote274==='function'?careNote274(p):'',minor,
  work:typeof workNote274==='function'?workNote274(p):'',disabled:custody?'Пожизненный срок: продолжить за этого человека нельзя':'',order,...extra};
}
function extra530(){
 const g=kinGraph274(s),q=typeof continueEstate274==='function'?continueEstate274():null,out=[];
 for(const p of s.people||[]){
  if(!p.alive||!(p.age>=18))continue;
  const rel=kinRelation274(g,'player',p.id);
  if(rel?.kind!=='inlaw')continue;
  const b=kinBlood274(g,'player',rel.via);
  if(!(b&&b.u===1&&b.d>=1))continue;
  const link=g.partners.get(p.id)?.get(rel.via);
  if(!link||link.status!=='current'||g.people.get(rel.via)?.alive===false)continue;
  if(!((p.bond??0)>=C530.inlawBond))continue;
  out.push(card530(g,q,p,rel,rel.label,b.u+b.d+C530.inlawAdd,{inlaw530:true}));
 }
 for(const id of stepSibs530(g,'player')){
  const p=g.people.get(id);
  if(!p||p.alive===false||p.step363?.ex)continue;
  const label=stepLabel530(p);
  out.push(card530(g,q,p,{kind:'step530',role:'Родственник',label,via:stepVia530(g,'player',id)},label,C530.step,{step530:true}));
 }
 return out;
}
if(B530.continueCandidatesFresh274)continueCandidatesFresh274=function(...a){
 const out=B530.continueCandidatesFresh274.apply(this,a);
 try{
  if(!lab530()||!Array.isArray(out))return out;
  const have=new Set(out.map(c=>c.id)),add=extra530().filter(c=>!have.has(c.id));
  out.push(...add);
  for(const c of out)if(!c.disabled&&(c.p?.age??c.age)>=C530.maxAge)c.disabled=T530.old;
  out.sort((a,b)=>a.order-b.order||b.age-a.age);
 }catch(e){console.error(e);}
 return out;
};

// ---------- Подпись сводных в обычной жизни ----------
if(B530.kinLabel2757)kinLabel2757=function(p,...a){
 const L=B530.kinLabel2757.call(this,p,...a);
 try{
  if(!lab530()||!p?.id||p.id==='player'||!s?.people)return L;
  if(typeof roleBase2757==='function'&&L!==roleBase2757(p))return L;
  if(!['Родственник','Знакомый','Знакомство','Друг'].includes(p.role))return L;
  const g=a[0]||(typeof kinGraph2757==='function'?kinGraph2757():kinGraph274(s));
  if(stepVia530(g,'player',p.id))return stepLabel530(p);
 }catch(e){}
 return L;
};

// ---------- 4. Продолжение за сводного; сводные нового героя ----------
if(B530.transformLife274)transformLife274=function(F,O,R,deceasedId,...rest){
 const out=B530.transformLife274.call(this,F,O,R,deceasedId,...rest);
 try{
  if(!lab530()||!F||F===O||!R?.id)return out;
  const g=kinGraph274(O);
  for(const q of F.people||[]){
   const old=q.id===deceasedId?'player':q.id;
   if(old===R.id||kinRelation274(g,R.id,old)||!stepVia530(g,R.id,old))continue;
   const label=stepLabel530(q);
   q.role='Родственник';q.kin274=label;
   if(q.id===deceasedId){
    // Первая запись новой жизни, сведения досье и continuedFrom274 записаны внутри прежнего transformLife274 с подписью
    // «Родственник» (древо сводную сестру не видит): подпись — та же, что в карточке.
    if(F.continuedFrom274)F.continuedFrom274.label=label;
    if(F.dossier87?.continuedFrom274)F.dossier87.continuedFrom274.label=label;
    const e=(F.log||[]).find(e=>e&&e.title==='История семьи продолжается'),was='Родственник — '+q.name+' — ';
    if(e&&String(e.text||'').startsWith(was)){
     const text=e.text,next=label+' — '+q.name+' — '+text.slice(was.length);
     e.text=next;
     const copy=e.timeline88Id!=null?F.timeline88?.events?.[e.timeline88Id]:null;
     if(copy&&copy.text===text)copy.text=next;
    }
    continue;
   }
   delete q.inherited274;
   const j=k=>Math.round((h530(k+'|'+q.id+'|'+(O.saveId||''))-.5)*2*C530.stepJit);
   q.bond=clamp530(C530.stepClose+j('b'),10,95);q.lastBond=q.bond;
   q.inner={trust:clamp530(C530.stepClose+j('t'),10,95),affection:clamp530(C530.stepClose+j('a'),10,95),desire:0,strain:clamp530(6+j('s')/2,2,12)};
  }
 }catch(e){console.error(e);}
 return out;
};
