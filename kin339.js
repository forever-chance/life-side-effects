'use strict';
// 339 «Родня и свойственники». Древо (kinGraph274 / kinRelation274) давно умело называть свекровь, тёщу, тётю, отчима,
// но людей для этих подписей игра почти не заводила: у партнёра героя не было родителей, у родителей героя — братьев и
// сестёр. Опека ребёнка искала только бабушек, дедушек, взрослых братьев и сестёр с близостью от 40 — иначе приёмная
// семья. Продолжение 274 — только за кровную родню и нынешнего партнёра.
// Теперь:
//  1. родня партнёра — у партнёра, с которым живёте или в браке, без родителей в древе, в месяце появляются мать, отец
//     (живы по возрасту) и 0–2 брата или сестры; подписи по древу («Свекровь», «Тесть», «Брат мужа»);
//  2. тёти, дяди, двоюродные — один раз за жизнь у родителя героя, у которого есть родители в древе и нет братьев и
//     сестёр (familySizeRoll274; пары и дети — прежним kinCouple2742);
//  3. опека без перекоса: после смерти родителя — родня по древу (бабушки, дедушки, отчим или мачеха, взрослые братья и
//     сёстры, тёти, дяди, взрослые двоюродные) до приёмной семьи; пересмотр приёмной семьи и продолжение 274 — так же;
//  4. продолжение 274 за зятя или невестку (партнёра или вдову, вдовца вашего ребёнка);
//  5. сцены через шлюз 277b: «Праздничный стол», «Совет · Имя», «Выходные у родни · Имя», «Новый человек · Имя», «Уже знают · Имя».
// Люди — под calm339 (свой генератор по h2752): поток случайных чисел игры не сдвигается. Отрисовка ничего не пишет.
// Под navigator.webdriver без window.__kin339On всё выключено (тесты прежних сборок живут как раньше).
const B339={};
for(const k of ['kinRelation274','kinGenitive2757','continueCandidatesFresh274','minorHome274','transferCare137',
 'reviewFosterCare140','autonomousMonth','transformLife274','actionCatalog24','birthKin27','decide277','mustFree277',
 'relative2757','kinLabel2757','elderCareMonth58','elderHelpers58','busy338','childOf338'])
 B339[k]=typeof window[k]==='function'?window[k]:null;
const C339=kin339Cfg,T339=kin339T;

// ---------- помощники ----------
function wd339(){try{return !!navigator.webdriver;}catch(e){return false;}}
// Подписи и список продолжения — и у завершённой жизни (s.dead); остальное — только у живой.
function lab339(){try{return !wd339()||!!window.__kin339On;}catch(e){return false;}}
function on339(){
 if(typeof s==='undefined'||!s||s.dead||!s.clock)return false;
 return lab339();
}
function h339(k){return typeof h2752==='function'?h2752('339|'+k):.5;}
function t339(){return s?.clock?.ticks??0;}
function fin339(x,d=0){return Number.isFinite(x)?x:d;}
function clamp339(x,a,b){return Math.max(a,Math.min(b,x));}
function lc339(x){x=String(x||'');return x.charAt(0).toLowerCase()+x.slice(1);}
function uc339(x){x=String(x||'');return x.charAt(0).toUpperCase()+x.slice(1);}
function row339(cc){return kin339Country[cc]||kin339Country.de;}
// Разметка: [м|ж] — герой, <м|ж> — человек окна, {м|ж} — второй человек; потом подстановки {N}, {L}…
function say339(t,o={},g={}){
 return String(t||'')
  .replace(/\[([^\[\]|]*)\|([^\[\]|]*)\]/g,(_,a,b)=>g.h==='f'?b:a)
  .replace(/<([^<>|]*)\|([^<>|]*)>/g,(_,a,b)=>g.n==='f'?b:a)
  .replace(/\{([^{}|]*)\|([^{}|]*)\}/g,(_,a,b)=>g.m==='f'?b:a)
  .replace(/\{([A-Za-z]+)\}/g,(m,k)=>o[k]!==undefined?o[k]:m);
}
// Случайные числа прежних функций (person, rnd, pick, enrichPerson, rel) — по своему зерну на время вызова.
function calm339(key,fn){
 const keep=Math.random;let a=Math.floor(h339('calm|'+key)*4294967296)>>>0;
 Math.random=function(){a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return((t^(t>>>14))>>>0)/4294967296;};
 try{return fn();}finally{Math.random=keep;}
}
function st339(){return s.kin339??={v:1};}
function rel339(p,d,key){if(!p||!p.alive)return;calm339('rel|'+key+'|'+p.id,()=>rel(p,d));}
function label339(p,g){try{return typeof kinLabel2757==='function'?kinLabel2757(p,g):String(p?.role||'');}catch(e){return String(p?.role||'');}}
function graph339(){return typeof kinGraph2757==='function'?kinGraph2757():kinGraph274(s);}
function relOf339(p,g){try{return kinRelation274(g||graph339(),'player',p.id);}catch(e){return null;}}
function inCountry339(p){return !!p&&p.alive!==false&&p.country===s.country&&!(typeof custodyActive145==='function'&&custodyActive145(p));}
function away339(p){try{return typeof busy278==='function'&&!!busy278(p,t339());}catch(e){return false;}}
function freq339(){try{return typeof freq277==='function'?freq277('kin339'):1;}catch(e){return 1;}}
function queued339(type){return (s.pending||[]).some(q=>q?.type===type)||(s.director277?.g?.held||[]).some(h=>h?.q?.type===type);}
// Окно семейной сцены другой сборки уже в очереди или у шлюза — своё не ставим.
function busy339(){
 const re=/(289|291|298|300|303|311|324|334|338|2781|339)$/;
 return (s.pending||[]).some(q=>re.test(String(q?.type||'')))||(s.director277?.g?.held||[]).some(h=>re.test(String(h?.q?.type||'')));
}
function spouseWord339(P,married){const W=T339.spouse;return married?(P?.gender==='f'?W.f:W.m):(P?.gender==='f'?W.pf:W.pm);}
function partner339(){
 const P=typeof currentPartner==='function'?currentPartner():null;
 return P&&P.alive&&P.age>=18&&(P.cohabit||P.married)?P:null;
}
// Родители партнёра (живые), братья и сёстры — по древу.
function inlawParents339(P,g){
 g=g||graph339();
 return [...(g.parents.get(P?.id)||[])].map(id=>g.people.get(id)).filter(p=>p&&p.id!=='player'&&p.alive!==false);
}
function myParents339(){return typeof parents17==='function'?parents17():(s.people||[]).filter(p=>p.alive&&['Мать','Отец'].includes(p.role));}
function ownKids339(){return (s.people||[]).filter(p=>p.alive&&['Ребенок','Сын','Дочь'].includes(p.role));}

// ---------- 1. Подписи ----------
// Родня партнёра, кроме его родителей и детей: «Брат мужа», «Тётя жены» вместо общего «Родня мужа».
if(B339.kinRelation274)kinRelation274=function(g,root,x){
 const r=B339.kinRelation274.apply(this,arguments);
 try{
  if(!r||r.kind!=='spouseKin'||!lab339())return r;
  const P=g.people.get(r.via),X=g.people.get(x);if(!P||!X)return r;
  // Бывший партнёр: aging58.lastSpouse58 держит связь «вдовство» и после развода — его родня вам больше не родня.
  if(root==='player'&&P.alive!==false&&P.role==='Бывший партнер')return null;
  const b=kinBlood274(g,r.via,x);
  if(!b||b.u===1&&b.d===0||b.u===0&&b.d===1)return r;
  const link=g.partners.get(root)?.get(r.via);
  const t=kinTitle274(b,X.gender,g);
  return {...r,label:String(t.label).replace(/ по (маме|папе)$/,'')+' '+spouseWord339(P,!!link?.married)};
 }catch(e){return r;}
};
// Родительный: «брата мужа» (хвост уже в родительном).
if(B339.kinGenitive2757)kinGenitive2757=function(label){
 const m=/^(.+) (мужа|жены|партнёра|партнёрши)$/.exec(String(label||''));
 if(m&&!/^родня$/i.test(m[1]))return B339.kinGenitive2757.call(this,m[1])+' '+m[2];
 return B339.kinGenitive2757.apply(this,arguments);
};

// ---------- 2. Родня партнёра ----------
function pfNeed339(){
 const P=partner339();
 if(!P||!(s.age>=16))return null;
 const z=s.kin339||{};
 if(z.pf&&z.pf[P.id]!==undefined)return null;
 const g=kinGraph274(s);
 if(g.parents.get(P.id)?.size)return null;
 return P;
}
function pfCity339(P,cc){
 const list=cities[cc]||[],row=row339(cc);
 if(P.country===cc&&P.city18&&list.includes(P.city18)&&rnd(0,999)<row.near*1000)return P.city18;
 const other=list.filter(x=>x!==P.city18);
 return pick(other.length?other:list.length?list:[P.city18||residenceCity()]);
}
function pf339(P){
 const z=st339(),T=t339(),made=[];
 z.pf??={};
 const cc=countries[P.birthCountry]?P.birthCountry:countries[P.country]?P.country:s.country;
 // Стиль имени (египетская цепочка) — по партнёру, а не по герою: parentLine2742 и имена детей смотрят egChain271(s).
 const ec=typeof egChain271==='function'?egChain271:null,eo=typeof egOrigin271==='function'?egOrigin271:null;
 if(ec)egChain271=function(x){return ec.call(this,x===s?P:x);};
 if(eo)egOrigin271=function(x){return eo.call(this,x===s?P:x);};
 try{calm339('pf|'+P.id+'|'+T,()=>{
  const C=C339.pf;
  try{
   const mAt=rnd(C.mAt[0],C.mAt[1]),fAt=Math.max(18,mAt+rnd(C.fGap[0],C.fGap[1]));
   const mk=(gender,at)=>{
    const age=P.age+at,p=person('Родственник',age,gender,cc);
    p.role='Родственник';p.birthCountry=cc;p.birthYear=s.year-age;
    try{if(typeof assignFamilyName166==='function'){const f=()=>assignFamilyName166(p,cc,P.origins?.[0]);typeof withYear271fSafe2742==='function'?withYear271fSafe2742(p.birthYear,f):f();}}catch(e){}
    p.origins=[...(P.origins||[])];p.citizenships=[cc];
    enrichPerson(p);
    p.privateCash=Math.round(countries[cc].cost*(C.cash[0]+rnd(0,1000)/1000*(C.cash[1]-C.cash[0])));
    s.people.push(p);made.push(p);return p;
   };
   const father=mk('m',fAt),mother=mk('f',mAt);
   try{
    const birth=heroBirthName2742({surnameParts256:P.surnameParts256,surname:P.surname,surnameJoiner256:P.surnameJoiner256},P);
    // parentLine2742 смотрит стиль имени героя (egChain271(s), egOrigin271(s)); здесь «ребёнок» — партнёр.
    for(const p of [father,mother]){p.birthSurname256=p.surname;parentLine2742(p,birth,cc);}
    const rule=(typeof customDefault271!=='undefined'&&customDefault271[cc])||'father';
    if(typeof coupleName271==='function'&&!((rule==='es'||rule==='br')&&(birth.parts||[]).length>=2))coupleName271(mother,father,cc,true);
   }catch(e){}
   const home=pfCity339(P,cc);
   mother.city18=father.city18=home;
   familyState27();
   for(const p of [father,mother]){
    p.bio27??={parents:[],children:[],history:[],education:[],study:null,job:null,skill:35,ambition:.5,educationWish:.3,childrenWish:0,last:T,born:T-p.age*12,health:85};
    p.bio27.born=T-p.age*12;p.bio27.childrenWish=0;
    if(!p.bio27.children.includes(P.id))p.bio27.children.push(P.id);
   }
   // У партнёра с bio27 без родителей — прописать их (338 childOf338 и прочие читают bio27.parents); без bio27 поле не заводится.
   if(P.bio27&&!(P.bio27.parents||[]).length)P.bio27.parents=[mother.id,father.id];
   // Братья и сёстры партнёра.
   const N=Math.min(C.sibMax,Math.max(0,(typeof familySizeRoll274==='function'?familySizeRoll274(cc,Number.isFinite(P.birthYear)?P.birthYear:s.year-P.age):2)-1));
   const sibs=[];
   for(let i=0;i<N;i++){
    const age=Math.max(0,P.age+(rnd(0,1)?-1:1)*rnd(1,8));
    if(mother.age-age<18||mother.age-age>44)continue;
    const p=makeSibling274([mother,father],age,pick(['f','m']),{country:cc,city:rnd(0,9)<6?home:pfCity339(P,cc)});
    made.push(p);sibs.push(p);
    p.privateCash=age>=18?Math.round(countries[cc].cost*(.15+rnd(0,1000)/2000)):0;
    if(p.bio27)p.bio27.childrenWish=0;
   }
   const mDeath=kinDeathAge2742(mAt,mother.age),fDeath=kinDeathAge2742(fAt,father.age);
   if(mDeath!==null)kinDie2742(mother,mDeath,mother.age);
   if(fDeath!==null)kinDie2742(father,fDeath,father.age);
   for(const p of sibs){const d=kinDeathAge2742(0,p.age);if(d!==null)kinDie2742(p,d,p.age);else kinRetire2742(p);}
   for(const p of [mother,father])if(p.alive)kinRetire2742(p);
   const since=T-(P.age+rnd(1,4))*12;
   const u={id:'union339-'+P.id,a:mother.id,b:father.id,status:mother.alive&&father.alive?'together':'widowed',since,married270:since||1};
   if(u.status==='together')mother.npcMarried54=father.npcMarried54=true;
   s.family27.unions.push(u);
   roles339(made,'pf');
   z.pf[P.id]=made.map(p=>p.id);
  }catch(e){
   const ids=new Set(made.map(p=>p.id));
   s.people=s.people.filter(p=>!ids.has(p.id));
   if(s.family27?.unions)s.family27.unions=s.family27.unions.filter(u=>u.id!=='union339-'+P.id);
   z.pf[P.id]=[];
   console.error(e);
  }
 });}finally{if(ec)egChain271=ec;if(eo)egOrigin271=eo;}
 const alive=made.filter(p=>p.alive);
 if(made.length&&s.age>=18){
  const g=kinGraph274(s);
  const list=alive.length?alive.map(p=>lc339(label339(p,g))+' — '+p.name).join(', '):'';
  // Давно вместе (старое сохранение, десятилетия брака) — без «познакомились».
  const long=Number.isFinite(P.partnerSince)&&s.year-P.partnerSince>C339.pf.longYears;
  const text=alive.length?say339(long?T339.pfTextOld:T339.pfText,{list}):T339.pfDead;
  log(say339(T339.pfRec,{P:P.name}),text,'Семья');
 }
 return made;
}
// Роли и близость новых людей — по древу (как ownKin2742); знакомы с этого года.
function roles339(made,kind){
 const g=kinGraph274(s),C=kind==='pf'?C339.pf:C339.aunts,row=row339(s.country);
 for(const p of made){
  const rel=kinRelation274(g,'player',p.id);
  delete p.kin274;delete p.inherited274;delete p.since2742;
  if(rel){
   p.role=rel.role;
   if(rel.label&&rel.label!==rel.role)p.kin274=rel.label;
   const close=kind==='pf'?rnd(C.bond[0],C.bond[1]):kinCloseness274(rel)+Math.round((row.aunt-.5)*20)+rnd(C.bond[0],C.bond[1]);
   p.bond=Math.round(clamp339(close,10,90));
   p.inner={...(p.inner||{}),trust:clamp339(p.bond+rnd(-8,6),10,95),affection:clamp339(p.bond+rnd(-6,8),10,95),desire:0,strain:rnd(2,10)};
  }
  p.lastBond=p.bond;p.lastVisit=s.year;
  const met=kind==='pf'?s.year:Math.max(Number.isFinite(s.birthYear)?s.birthYear:s.year-s.age,Number.isFinite(p.birthYear)?p.birthYear:s.year);
  p.metYear=met;p.joinedYear=met;
  if(p.alive){
   if(s.events54?.known)s.events54.known[p.id]=true;
   if(s.generations58?.known)s.generations58.known[p.id]=true;
   try{if(typeof dedupeFamily271==='function')dedupeFamily271(p);if(typeof dedupeGiven270==='function')dedupeGiven270(p);}catch(e){}
  }
 }
}

// ---------- 3. Тёти, дяди, двоюродные ----------
// Год рождения человека: запись, иначе по возрасту живого, иначе год смерти минус возраст смерти.
function by339(p){
 if(!p)return null;
 if(Number.isFinite(p.birthYear))return p.birthYear;
 if(p.alive!==false&&Number.isFinite(p.age))return s.year-p.age;
 if(Number.isFinite(p.died54?.year)&&Number.isFinite(p.died54?.age))return p.died54.year-p.died54.age;
 return null;
}
function liveBlood339(){return (s.people||[]).filter(p=>p.alive&&p.bio27).length;}
function aunts339(){
 const z=st339(),T=t339(),made=[],unions=[];
 z.au=T;
 const g=kinGraph274(s);
 const pars=[...(g.parents.get('player')||[])].map(id=>g.people.get(id)).filter(p=>p&&p.id!=='player'&&p.bio27);
 calm339('au|'+T+'|'+(s.saveId||''),()=>{
  try{
   let cousinsLeft=C339.aunts.cousins;
   for(const X of pars){
    // 275.95: прежний герой (продолжение 274) — его братья и сёстры решены его жизнью; задним числом не заводить.
    if(X.died274||X.id===s.continuedFrom274?.id)continue;
    const gps=[...(g.parents.get(X.id)||[])].map(id=>g.people.get(id)).filter(p=>p&&p.id!=='player'&&p.bio27);
    if(!gps.length)continue;
    // 275.95: родитель X — прежний герой (продолжение за внука): его детей не дописывать.
    if(gps.some(q=>q.died274||q.id===s.continuedFrom274?.id))continue;
    // 530: в продолжении 274 бабушка и дедушка из прежней жизни — их дети решены той жизнью (у внучатого племянника
    // умершей появлялась новая «тётя» — дочь её брата, которой не было). Своя родня 2742 (ownKin2742) — заведена сейчас.
    if(s.continuedFrom274&&gps.some(q=>!q.ownKin2742))continue;
    const ids=new Set(gps.map(q=>q.id));
    if((s.people||[]).some(p=>p!==X&&(p.bio27?.parents||[]).some(id=>ids.has(id))))continue;
    if(liveBlood339()>=C339.aunts.cap)break;
    const cc=countries[X.birthCountry]?X.birthCountry:countries[X.country]?X.country:s.country;
    // Год рождения — не по возрасту умершего (он замирает на дне смерти): запись, иначе возраст живого, иначе год смерти.
    const xBY=by339(X);
    if(xBY==null)continue;
    const n=Math.min(C339.aunts.max,Math.max(0,familySizeRoll274(cc,xBY)-1));
    const mom=gps.find(q=>q.gender==='f'),momBY=(mom&&by339(mom))??xBY-26;
    const row=row339(cc);
    for(let i=0;i<n;i++){
     const aBY=xBY+(rnd(0,1)?-1:1)*rnd(1,C339.aunts.gap),age=s.year-aBY;
     if(age<0)continue;
     const at=aBY-momBY;if(at<18||at>44)continue;
     // Умершие до сегодняшнего дня не заводятся: в древе им места не нужно, а в сохранении — лишние записи.
     if(kinDeathAge2742(0,age)!==null)continue;
     const city=kinCity2742(cc,residenceCity(),.25+row.aunt*.4,X.city18||null);
     const p=makeSibling274(gps,age,pick(['f','m']),{country:cc,city});
     p.birthYear=aBY;
     made.push(p);
     kinRetire2742(p);
     p.privateCash=age>=18?Math.round(countries[cc].cost*(.15+rnd(0,1000)/2000)):0;
     // Двоюродных — не больше aunts.cousins на всех: размер семьи тёти урезается на время kinCouple2742.
     const fr=familySizeRoll274,left=cousinsLeft;
     familySizeRoll274=function(...a){return Math.min(fr.apply(this,a),left);};
     try{if(left>0)kinCouple2742(p,x=>{if(x&&!made.includes(x))made.push(x);return x;},unions);}finally{familySizeRoll274=fr;}
     cousinsLeft-=made.filter(q=>(q.bio27?.parents||[]).includes(p.id)).length;
    }
   }
   roles339(made,'au');
   z.auIds=made.map(p=>p.id);
  }catch(e){
   const ids=new Set(made.map(p=>p.id));
   s.people=s.people.filter(p=>!ids.has(p.id));
   for(const p of s.people)if(p.bio27?.children)p.bio27.children=p.bio27.children.filter(id=>!ids.has(id));
   if(s.family27?.unions)s.family27.unions=s.family27.unions.filter(u=>!unions.includes(u));
   z.auIds=[];
   console.error(e);
  }
 });
 return made;
}

// ---------- 4. Опека без перекоса ----------
// Родня по древу, которая может взять ребёнка: бабушки и дедушки, отчим или мачеха (живёт в вашем городе), взрослые братья
// и сёстры, тёти и дяди, взрослые двоюродные. Ранг — в этом порядке; дальше свой город и близость.
function carer339(dead,minBond,step){
 const g=kinGraph274(s),city=s.housing?.city,out=[];
 for(const p of s.people||[]){
  if(!p.alive||p===dead||p.id===dead?.id||['Мать','Отец'].includes(p.role))continue;
  if(typeof availableCareAdult144==='function'&&!availableCareAdult144(p))continue;
  if(fin339(p.bond)<minBond)continue;
  const rel=kinRelation274(g,'player',p.id);if(!rel)continue;
  let rank=null;
  if(rel.kind==='blood'){
   if(rel.u===2&&rel.d===0)rank=0;
   else if(rel.u===1&&rel.d===1)rank=2;
   else if(rel.u===2&&rel.d===1)rank=3;
   else if(rel.u===2&&rel.d===2&&p.age>=C339.care.cousinAge)rank=4;
  }else if(step&&rel.kind==='inlaw'&&dead&&rel.via===dead.id&&(g.partners.get(p.id)?.get(dead.id)?.status||'former')!=='former'&&(p.city18||'')===(city||'')&&fin339(p.bond)>=Math.max(minBond,25))rank=1;
  if(rank==null)continue;
  out.push({p,rel,rank,label:rel.kind==='inlaw'?rel.label:label339(p,g)});
 }
 out.sort((a,b)=>a.rank-b.rank||((a.p.city18||'')===(city||'')?0:1)-((b.p.city18||'')===(city||'')?0:1)||fin339(b.p.bond)-fin339(a.p.bond));
 return out[0]||null;
}
function care339(dead,reason){
 if(!on339()||reason!=='loss'||!dead||!(s.age<18))return false;
 const family=ensureFamily17(),prior=family.care136||family.separation132||family.childhood131;
 const cid=prior?.caregiverId||s.housing?.occupant;
 if(cid?cid!==dead.id:(s.housing?.mode!=='parents'||!['Мать','Отец'].includes(dead.role)))return false;
 if(prior?.reason==='stay2781')return false;
 // Другой родитель может взять — прежний путь; прежнее правило находит бабушку или брата — тоже прежний путь.
 if(myParents339().some(p=>p!==dead&&p.id!==dead.id&&availableCareAdult144(p)))return false;
 if((s.people||[]).some(p=>p!==dead&&availableCareAdult144(p)&&p.bond>=40&&['Бабушка','Дедушка','Брат','Сестра'].includes(p.role)))return false;
 const k=carer339(dead,C339.care.loss,true);
 if(!k)return false;
 const has=typeof ensuring300!=='undefined',was=has?ensuring300:false,from=s.housing?.city;
 if(has)ensuring300=true;
 try{placeChild140(k.p,dead.id,'relative','loss');}finally{if(has)ensuring300=was;}
 const city=s.housing?.city;
 const note=say339(T339.careNote,{N:k.p.name,l:lc339(k.label)})+(from&&city&&from!==city?say339(T339.careCity,{C:city}):'');
 if(typeof notice61==='function')notice61('parentCare136',T339.careTitle,note,{personId:k.p.id});
 else log(T339.careTitle,note,'Семья',true);
 st339().care={id:k.p.id,t:t339(),how:'loss'};
 return true;
}
if(B339.transferCare137)transferCare137=function(dead,reason='loss',...rest){
 try{if(care339(dead,reason))return;}catch(e){console.error(e);}
 return B339.transferCare137.call(this,dead,reason,...rest);
};
// Пересмотр приёмной семьи раз в полгода: прежний ищет родителя, бабушку, брата с близостью от 55; здесь — та же родня по
// древу, тёти и дяди тоже, с близости care.review.
if(B339.reviewFosterCare140)reviewFosterCare140=function(...a){
 const r=B339.reviewFosterCare140.apply(this,a);
 try{
  if(r||!on339()||!(s.age<18))return r;
  const care=s.family17?.care136;
  if(!['foster','residential'].includes(care?.kind)||care.reviewed140!==t339()||s.family17?.temporaryCare144)return r;
  const k=carer339(null,C339.care.review,false);
  if(!k)return r;
  const kind=care.kind;
  placeChild140(k.p,care.caregiverId,'relative','reunion');
  const title=kind==='residential'?'Возвращение из детского дома':'Возвращение из приёмной семьи';
  const note=say339(T339.careBackNote,{N:k.p.name,l:lc339(k.label),C:residenceCity()});
  if(typeof notice61==='function')notice61('parentCare136',title,note,{personId:k.p.id});else log(title,note,'Семья',true);
  st339().care={id:k.p.id,t:t339(),how:'review'};
  return true;
 }catch(e){console.error(e);}
 return r;
};
// Продолжение 274 за несовершеннолетнего: тётя, дядя или взрослый двоюродный — до приёмной семьи.
if(B339.minorHome274)minorHome274=function(st,g,p,...rest){
 const r=B339.minorHome274.call(this,st,g,p,...rest);
 try{
  if(!lab339()||r?.kind!=='foster'||!g||!p)return r;
  const list=(st.people||[]).filter(q=>q.id!==p.id&&careAdult274(q,p.country))
   .map(q=>({q,rel:kinBlood274(g,p.id,q.id)}))
   .filter(x=>x.rel&&x.rel.u===2&&(x.rel.d===1||x.rel.d===2&&x.q.age>=C339.care.cousinAge))
   .sort((a,b)=>a.rel.d-b.rel.d||((a.q.city18||'')===(p.city18||'')?0:1)-((b.q.city18||'')===(p.city18||'')?0:1)||fin339(b.q.bond)-fin339(a.q.bond));
  const x=list[0];if(!x)return r;
  const t=kinTitle274(x.rel,x.q.gender,g);
  return {id:x.q.id,kind:'relative',text:say339(T339.careHome,{G:typeof kinGenitive2757==='function'?kinGenitive2757(t.label):roleGenitive268({role:t.role,gender:x.q.gender}),N:x.q.name})};
 }catch(e){console.error(e);return r;}
};

// ---------- 5. Продолжение 274 за зятя или невестку ----------
// Нынешний партнёр (или вдова, вдовец) вашего ребёнка, от 18 лет. Дальше — прежний transformLife274: своя родня у него
// появится сама (ownKin2742), наследником умершего он не становится.
function inlawCands339(){
 const g=kinGraph274(s),q=typeof continueEstate274==='function'?continueEstate274():null,out=[];
 for(const p of s.people||[]){
  if(!p.alive||!(p.age>=18))continue;
  const rel=kinRelation274(g,'player',p.id);
  if(rel?.kind!=='inlaw')continue;
  const b=kinBlood274(g,'player',rel.via);
  if(!(b&&b.u===0&&b.d===1))continue;
  const link=g.partners.get(p.id)?.get(rel.via);
  if(!link||link.status==='former')continue;
  const custody=typeof custodyActive145==='function'&&custodyActive145(p)&&p.custody145?.life;
  const city=[p.city18||cities[p.country]?.[0],countries[p.country]?.name].filter(Boolean).join(', ');
  out.push({id:p.id,p,rel,label:rel.label,age:p.age,city,inheritance:inheritanceNote274(q,p.id),care:careNote274(p),minor:null,
   work:workNote274(p),disabled:custody?'Пожизненный срок: продолжить за этого человека нельзя':'',order:2.6,inlaw339:true});
 }
 return out;
}
if(B339.continueCandidatesFresh274)continueCandidatesFresh274=function(...a){
 const out=B339.continueCandidatesFresh274.apply(this,a);
 try{
  if(!lab339()||!Array.isArray(out))return out;
  const have=new Set(out.map(c=>c.id)),add=inlawCands339().filter(c=>!have.has(c.id));
  if(add.length){out.push(...add);out.sort((a,b)=>a.order-b.order||b.age-a.age);}
 }catch(e){console.error(e);}
 return out;
};

// ---------- 6. Сцены ----------
// Отчимы и мачехи: нынешний партнёр живого родителя героя, не другой родитель.
function steps339(){
 const g=graph339(),out=[];
 for(const X of myParents339()){
  for(const [id,link] of g.partners.get(X.id)||[]){
   if(link.status!=='current')continue;
   const p=g.people.get(id);
   if(!p||p.id==='player'||p.alive===false||['Мать','Отец'].includes(p.role))continue;
   out.push({p,par:X});
  }
 }
 return out;
}
function newsSnap339(){
 const P=typeof currentPartner==='function'?currentPartner():null;
 return {kids:ownKids339().map(p=>p.id),pid:P?.id||null,wed:!!P?.married,job:!!s.job};
}
function lostJob339(){
 const e=(typeof path16==='function'?path16()?.experience?.employment:null)?.at?.(-1);
 if(!e||!Number.isFinite(e.end)||t339()-e.end>1)return false;
 return e.type==='redundancy'||typeof lost305!=='undefined'&&lost305.has?.(e.reason)||e.bankrupt334||e.reason==='injury315';
}
function newsTrack339(z,T){
 const a=z.nw||newsSnap339(),b=newsSnap339();
 let k=null;
 if(b.kids.some(id=>!a.kids.includes(id)&&fin339(living(id)?.age,9)<1))k='baby';
 else if(b.pid&&b.pid===a.pid&&b.wed&&!a.wed)k='wed';
 else if(a.pid&&b.pid!==a.pid&&(s.people||[]).find(p=>p.id===a.pid)?.role==='Бывший партнер')k='split';
 else if(a.job&&!b.job&&lostJob339())k='job';
 if(k)z.news={k,t:T};
 z.nw=b;
}
function teller339(z){
 const T=t339();
 return myParents339().filter(p=>!(fin339(z.quiet?.[p.id],-1)>T)).sort((a,b)=>(a.gender==='f'?0:1)-(b.gender==='f'?0:1))[0]||null;
}
function hearers339(teller){
 const g=graph339(),out=[];
 for(const p of s.people||[]){
  if(!p.alive||p===teller||!(p.age>=18)||p.country!==s.country&&!(p.bond>=55))continue;
  const r=relOf339(p,g);if(!r)continue;
  if(r.kind==='blood'&&r.u===2&&(r.d===1||r.d===2))out.push(p);
  // Родители партнёра: у 'spouseKin' нет u/d — родство считается от партнёра.
  else if(r.kind==='spouseKin'){const b=kinBlood274(g,r.via,p.id);if(b&&b.u===1&&b.d===0)out.push(p);}
 }
 return out;
}
// С кем ребёнок живёт сейчас (хозяин жилья, опекун): к нему «в гости на выходные» не зовут.
function homeIds339(){
 const out=new Set();
 if(s.housing?.occupant)out.add(s.housing.occupant);
 const c=s.family17?.care136;if(c?.caregiverId)out.add(c.caregiverId);
 return out;
}
function auntsFor339(){
 const g=graph339(),home=homeIds339();
 return (s.people||[]).filter(p=>p.alive&&p.age>=18&&p.country===s.country&&!home.has(p.id)&&fin339(p.bond)>=C339.aunt.bond&&!away339(p)&&(r=>r&&r.kind==='blood'&&r.u===2&&r.d===1)(relOf339(p,g)));
}
// Лимиты ставятся при показе (openWin339); окно, которое шлюз не пропустил, придёт в другой месяц.
function scenes339(z,T){
 if(busy339()||T-fin339(z.last,-99)<C339.gap)return;
 const f=freq339(),cc=s.country,row=row339(cc),y=s.year;
 const push=q=>{s.pending.push({...q,since:T});};
 // «Новый человек»: отчим или мачеха, которых вы ещё не видели.
 z.st??={};
 for(const {p,par} of steps339()){
  if(z.st[p.id]!==undefined)continue;
  // Родителя нет в живых — нового партнёра другого родителя показывает 300 («Новый человек», ls-10): без повтора.
  if((s.people||[]).some(x=>['Мать','Отец'].includes(x.role)&&x.alive===false)){z.st[p.id]=T;continue;}
  if(s.age>C339.step.age[1]){z.st[p.id]=T;continue;}
  // Младше 6 лет — только запись.
  if(s.age<C339.step.age[0]){z.st[p.id]=T;stepNote339(p,par);continue;}
  if(!queued339('step339')){push({type:'step339',n:p.id,par:par.id});return;}
 }
 // «Уже знают»: новость дошла до родни раньше вас.
 const N=z.news;
 if(N&&!N.done){
  if(T-N.t>C339.news.wait)N.done=true;
  else if(T-N.t>=1&&h339('news|'+N.k+'|'+N.t)<C339.news.p*f&&!queued339('news339')){
   const tel=teller339(z),H=tel?hearers339(tel):[];
   if(tel&&H.length){
    const hp=H[Math.floor(h339('nh|'+N.t)*H.length)%H.length];
    push({type:'news339',n:hp.id,tel:tel.id,k:N.k,nt:N.t});return;
   }
  }
 }
 const P=partner339();
 // «Праздничный стол»: месяц главного праздника, живы и в стране родители с обеих сторон; не чаще раза в hol.years лет.
 const hm=typeof holidayM303==='function'?holidayM303(cc,y):11;
 if(P&&s.age>=18&&s.clock.month===hm&&y-fin339(z.hol,-99)>=C339.hol.years&&!queued339('hol339')){
  const mine=myParents339().filter(inCountry339),theirs=inlawParents339(P).filter(p=>inCountry339(p)&&!frail339(p));
  if(mine.length&&theirs.length&&h339('hol|'+y)<C339.hol.p*f){push({type:'hol339',n:P.id,y});return;}
 }
 // «Совет»: свекровь или тёща — при маленьком ребёнке или в первый год вместе.
 if(P&&s.age>=18&&!queued339('adv339')){
  const par=inlawParents339(P).filter(p=>inCountry339(p)&&!frail339(p)).sort((a,b)=>(a.gender==='f'?0:1)-(b.gender==='f'?0:1))[0];
  const baby=ownKids339().some(k=>k.age<2&&(k.city18||'')===(s.housing?.city||''));
  const fresh=Number.isFinite(P.partnerSince)&&y-P.partnerSince<=1;
  if(par&&(baby||fresh)&&T-fin339(z.adv?.[par.id],-999)>=C339.adv.gap){
   const press=fin339(typeof norm331==='function'?norm331(cc,'fam.press',y):.5,.5);
   if(h339('adv|'+par.id+'|'+T)<C339.adv.p*row.adv*(.6+press)*f){push({type:'adv339',n:par.id,pid:P.id,why:baby?'baby':'fresh'});return;}
  }
 }
 // «Выходные у родни»: тётя или дядя зовёт героя-ребёнка; не больше aunt.max за детство.
 if(s.age>=C339.aunt.age[0]&&s.age<=C339.aunt.age[1]&&fin339(z.auN)<C339.aunt.max&&T-fin339(z.au2,-999)>=C339.aunt.gap&&!queued339('aunt339')){
  const list=auntsFor339();
  if(list.length&&h339('aunt|'+T)<C339.aunt.p*(.5+row.aunt)*f){
   const p=list[Math.floor(h339('auw|'+T)*list.length)%list.length];
   push({type:'aunt339',n:p.id});return;
  }
 }
}
function stepNote339(p,par){
 const A=T339.step,g=graph339(),o={N:p.name,L:label339(p,g),M:par.name,g:roleGenitive268({role:par.role,gender:par.gender})};
 log(say339(A.rec,o),say339(A.recSmall,o,{h:s.gender,n:p.gender,m:par.gender}),'Семья');
}
function month339(){
 lateWrap339();
 if(!on339())return;
 const z=st339(),T=t339();
 if(z.mt===T)return;
 z.mt=T;
 if(z.t0==null){
  // Мягкий вход: снимок. Отчимы и мачехи, которые уже есть, — без сцены; новости — с этого месяца.
  z.t0=T;z.st={};
  for(const {p} of steps339())z.st[p.id]=T;
  z.nw=newsSnap339();
  return;
 }
 newsTrack339(z,T);
 // Новые люди — не больше одного раза в месяц.
 if(z.au==null){aunts339();return;}
 const P=pfNeed339();
 if(P){pf339(P);return;}
 try{scenes339(z,T);}catch(e){console.error(e);}
}
if(B339.autonomousMonth)autonomousMonth=function(...args){
 const out=B339.autonomousMonth.apply(this,args);
 try{month339();}catch(e){window.__err339=String(e&&e.stack||e);console.error(e);}
 return out;
};

// ---------- 7. Окна ----------
function skip339(q){
 if(s.pending[0]===q)s.pending.shift();
 save();
 if(s.pending.length)return resolvePending();
 if(!$('#modal').open&&typeof settleChoice==='function'){window.__gateRestore277=1;try{settleChoice();}finally{window.__gateRestore277=0;}return;}
 render();
}
function done339(q,fn){return ()=>{if(s.pending[0]===q)s.pending.shift();try{fn?.();}catch(e){console.error(e);}save();render();};}
// Шанс «партнёр поговорит с родителями»: доверие к вам, напряжение, сила обычая страны.
function talkOdds339(P,par){
 const [lo,hi]=C339.adv.talk,row=row339(s.country);
 return clamp339(.25+fin339(P?.inner?.trust,50)/100*.55-fin339(P?.inner?.strain,10)/100*.3-row.adv*.25,lo,hi);
}
// Вариант текста по счётчику показов: подряд один и тот же не идёт.
function pickV339(v,n){if(!Array.isArray(v))return v;const i=Math.max(0,fin339(n));return v[i%v.length];}
// Лимиты — при показе окна (окно, которое шлюз не пропустил, ничего не тратит).
function shown339(q){
 const z=st339(),T=t339();
 z.last=T;
 if(q.type==='hol339'){z.hol=s.year;z.holN=fin339(z.holN)+1;}
 else if(q.type==='adv339'){(z.adv??={})[q.n]=T;}
 else if(q.type==='aunt339'){z.au2=T;z.auN=fin339(z.auN)+1;}
 else if(q.type==='step339'){(z.st??={})[q.n]=T;}
 else if(q.type==='news339'){if(z.news&&z.news.t===q.nt)z.news.done=true;}
}
function openWin339(q){
 if(!s||s.dead||!on339())return skip339(q);
 const z=st339(),T=t339(),hg={h:s.gender};
 const p=q.n!=null?living(q.n):null;
 if(!p)return skip339(q);
 const g=graph339(),L=label339(p,g),key=q.type+'|'+q.n+'|'+(q.since??T);
 if(q.type==='hol339'){
  const P=partner339();
  if(!P||P.id!==q.n||s.year!==q.y)return skip339(q);
  const mine=myParents339().filter(inCountry339),theirs=inlawParents339(P,g).filter(p=>inCountry339(p)&&!frail339(p));
  if(!mine.length||!theirs.length)return skip339(q);
  const H=T339.hol,o={H:kin339Holiday[s.country]||'Праздник',W:spouseWord339(P,!!P.married),P:P.name},sx={...hg,m:P.gender},hv=pickV339(H.text,z.holN);
  const rec=t=>log(H.rec,say339(t,o,sx),'Семья');
  shown339(q);return show(H.title,say339(hv,o,sx),[
   {label:H.mine,hint:say339(H.mineHint,o,sx),fn:done339(q,()=>{for(const x of mine)rel339(x,{affection:2,trust:1},key);for(const x of theirs)rel339(x,{strain:2},key);rel339(P,{strain:1},key);rec(H.recMine);})},
   {label:say339(H.theirs,o,sx),hint:say339(H.theirsHint,o,sx),fn:done339(q,()=>{for(const x of theirs)rel339(x,{affection:2,trust:2},key);for(const x of mine)rel339(x,{strain:1},key);rel339(P,{affection:1},key);rec(H.recTheirs);})},
   {label:H.split,hint:H.splitHint,fn:done339(q,()=>{for(const x of [...mine,...theirs])rel339(x,{affection:1},key);if(s.clock)s.clock.fatigue=clamp339(fin339(s.clock.fatigue)+8,0,100);rec(H.recSplit);})},
   {label:H.home,hint:H.homeHint,fn:done339(q,()=>{rel339(P,{affection:3},key);for(const x of [...mine,...theirs])rel339(x,{strain:1},key);rec(H.recHome);})}
  ]);
 }
 if(q.type==='adv339'){
  const P=partner339();
  if(!P||P.id!==q.pid||!inCountry339(p)||frail339(p))return skip339(q);
  const A=T339.adv,row=row339(s.country),x=talkOdds339(P,p),X=Math.round(x*100);
  const o={N:p.name,L,P:P.name,X},sx={...hg,n:p.gender,m:P.gender};
  const text=say339(q.why==='baby'?A.baby:A.fresh,o,sx)+(row.adv>=.6?A.strong:'');
  const rec=t=>log(say339(A.rec,o,sx),say339(t,o,sx),'Семья');
  shown339(q);return show(say339(A.title,o,sx),text,[
   {label:A.agree,hint:say339(A.agreeHint,o,sx),fn:done339(q,()=>{rel339(p,{affection:2,trust:2},key);s.mood=clamp339(fin339(s.mood,50)-1,0,100);rec(A.recAgree);})},
   {label:A.own,hint:say339(A.ownHint,o,sx),fn:done339(q,()=>{rel339(p,{strain:1+Math.round(2*row.adv)},key);rec(A.recOwn);})},
   {label:say339(A.ask,o,sx),hint:say339(A.askHint,o,sx),fn:done339(q,()=>{
    const ok=h339('adv|talk|'+key)<x;
    if(ok){rel339(p,{strain:-1},key);rel339(P,{trust:2},key);rec(A.recAskOk);}
    else{rel339(P,{strain:2},key);rel339(p,{strain:1},key);rec(A.recAskNo);}
   })}
  ]);
 }
 if(q.type==='aunt339'){
  if(!(s.age<=C339.aunt.age[1]+1)||!inCountry339(p)||away339(p)||homeIds339().has(p.id)||fin339(z.auN)>=C339.aunt.max)return skip339(q);
  const A=T339.aunt,o={N:p.name,L},sx={...hg,n:p.gender};
  const cousins=(s.people||[]).filter(c=>c.alive&&(c.bio27?.parents||[]).includes(p.id)&&Math.abs(fin339(c.age,99)-s.age)<=6);
  shown339(q);return show(say339(A.title,o,sx),say339(pickV339(A.text,z.auN-1),o,sx)+(cousins.length?A.textCousin:''),[
   {label:A.go,hint:A.goHint,fn:done339(q,()=>{rel339(p,{affection:4,trust:2},key);for(const c of cousins)rel339(c,{affection:2},key);s.mood=clamp339(fin339(s.mood,50)+2,0,100);try{remember(p,A.memory);}catch(e){}log(say339(A.rec,o,sx),say339(pickV339(A.recGo,z.auN-1),o,sx),'Семья');})},
   {label:A.stay,hint:A.stayHint,fn:done339(q,()=>{})}
  ]);
 }
 if(q.type==='step339'){
  const par=living(q.par);
  if(!par||s.age<C339.step.age[0]||!steps339().some(x=>x.p.id===p.id))return skip339(q);
  const A=T339.step,o={N:p.name,L,M:par.name,g:roleGenitive268({role:par.role,gender:par.gender})},sx={...hg,n:p.gender,m:par.gender};
  const home=s.housing?.mode==='parents'&&s.housing.occupant===par.id&&(p.city18||'')===(s.housing.city||'');
  const rec=t=>log(say339(A.rec,o,sx),say339(t,o,sx),'Семья');
  shown339(q);return show(say339(A.title,o,sx),say339(A.text,o,sx)+(home?A.textHome:''),[
   {label:A.accept,hint:say339(A.acceptHint,o,sx),fn:done339(q,()=>{rel339(p,{affection:4,trust:3},key);rel339(par,{affection:1},key);rec(A.recAccept);})},
   {label:A.far,hint:A.farHint,fn:done339(q,()=>{rel339(p,{strain:1},key);rec(A.recFar);})},
   {label:A.against,hint:A.againstHint,fn:done339(q,()=>{rel339(par,{strain:4},key);rel339(p,{strain:3},key);rec(A.recAgainst);})}
  ]);
 }
 if(q.type==='news339'){
  const tel=living(q.tel);
  if(!tel)return skip339(q);
  const A=T339.news,o={N:p.name,l:lc339(L),L,M:tel.name,m:['Мать','Отец'].includes(tel.role)?T339.parentWord[tel.gender==='f'?'f':'m']:lc339(label339(tel,g)),Q:''},sx={...hg,n:p.gender,m:tel.gender};
  o.Q=say339(A[q.k]||A.baby,o,sx);
  const rec=t=>log(say339(A.rec,o,sx),say339(t,o,sx),'Семья');
  // 275.95: о своей свадьбе «вы ещё никому не рассказывали» не пишем; подсказка «обрадуется» — только о радостном
  const ch=typeof A.calmHint==='object'?(A.calmHint[q.k]||A.calmHint.baby):A.calmHint;
  shown339(q);return show(say339(A.title,o,sx),say339(q.k==='wed'&&A.textWed?A.textWed:A.text,o,sx),[
   {label:A.calm,hint:say339(ch,o,sx),fn:done339(q,()=>{rel339(p,{trust:2},key);rec(A.recCalm);})},
   {label:A.quiet,hint:say339(A.quietHint,o,sx),fn:done339(q,()=>{rel339(tel,{strain:2},key);(z.quiet??={})[tel.id]=T+C339.news.quiet;rec(A.recQuiet);})},
   {label:A.short,hint:say339(A.shortHint,o,sx),fn:done339(q,()=>{rel339(p,{strain:1},key);rec(A.recShort);})}
  ]);
 }
 return skip339(q);
}
window.openWin339=openWin339;

// ---------- 7б. Дальняя родня: роли, записи, бывшие свойственники ----------
// birthKin27 даёт «Потомок» любому ребёнку пары, где нет родителя, брата или сестры героя: дети тёть, двоюродных, братьев и
// сестёр партнёра попадали в «Детей и потомков». Не ваш потомок по древу — «Родственник» (подпись — по древу).
if(B339.birthKin27)birthKin27=function(...a){
 const n0=(s?.people||[]).length;
 const out=B339.birthKin27.apply(this,a);
 try{
  if(lab339()&&s?.people&&s.people.length>n0){
   const g=kinGraph274(s);
   for(const p of s.people.slice(n0)){
    if(p.role!=='Потомок')continue;
    const r=kinRelation274(g,'player',p.id);
    if(!(r&&r.kind==='blood'&&r.u===0))p.role='Родственник';
   }
  }
 }catch(e){console.error(e);}
 return out;
};
// Дальше двух шагов по древу: двоюродные и дальше, их дети, родня партнёра кроме его родителей и детей, пары такой родни.
function farRel339(r,g,id){
 if(!r)return false;
 if(r.kind==='blood')return r.u>=2&&r.d>=2||r.u>=3||r.u>=1&&r.d>=3;
 if(r.kind==='spouseKin'){const b=kinBlood274(g,r.via,id);return !b||!(b.u===1&&b.d===0||b.u===0&&b.d===1);}
 if(r.kind==='inlaw'){const v=kinBlood274(g,'player',r.via);return !!v&&(v.u>=2&&v.d>=1||v.u>=1&&v.d>=3);}
 return false;
}
let farMemo339=null;
function farNames339(){
 const key=(s?.saveId||'')+'|'+t339()+'|'+(s?.people?.length||0);
 if(farMemo339&&farMemo339.s===s&&farMemo339.key===key)return farMemo339;
 const g=kinGraph274(s),far=[],near=[];
 for(const p of s.people||[]){
  if(!p.name)continue;
  let r=null;try{r=kinRelation274(g,'player',p.id);}catch(e){r=null;}
  if(!r)continue;
  (farRel339(r,g,p.id)?far:near).push(String(p.name));
 }
 farMemo339={s,key,far,near};
 return farMemo339;
}
// Запись о дальней родне: о ком она — по имени в заголовке (иначе — в начале текста).
function farRecord339(title,text){
 const M=farNames339();if(!M.far.length)return false;
 const t=String(title||''),x=String(text||'').slice(0,80);
 const inT=M.far.some(n=>t.includes(n)),nearT=M.near.some(n=>t.includes(n));
 if(inT)return !nearT;
 if(nearT)return false;
 return M.far.some(n=>x.startsWith(n))&&!M.near.some(n=>x.startsWith(n));
}
const farRoutine339=/родил(ся|ась|ись)|появил(ся|ась) на свет| дома$|^(Новая пара|Одна семья)/;
let farOn339=false;
if(B339.decide277)decide277=function(cls,title,direct,tag,text,own,...rest){
 try{
  if(lab339()&&s?.kin339&&!direct&&['must','important','ordinary','answer'].includes(cls)&&farRecord339(title,text)){
   if(farRoutine339.test(String(title)))return false;
   if(cls==='must'||cls==='important')cls='ordinary';
   farOn339=true;
   try{return B339.decide277.call(this,cls,title,direct,tag,text,own,...rest);}finally{farOn339=false;}
  }
 }catch(e){console.error(e);}
 return B339.decide277.call(this,cls,title,direct,tag,text,own,...rest);
};
if(B339.mustFree277)mustFree277=function(...a){if(farOn339)return false;return B339.mustFree277.apply(this,a);};
// Бывшие свойственники: родня партнёра, с которым вы расстались, — не родня по древу (kinRelation274 даёт null), но роль у неё
// «Родственник». Подпись — «Бывшая свекровь», «Родня бывшего мужа»; уход и «родственные» события — как не родне.
function exOf339(p){
 if(!p?.id||!s?.kin339?.pf)return null;
 for(const [pid,ids] of Object.entries(s.kin339.pf))if(Array.isArray(ids)&&ids.includes(p.id)){
  const P=(s.people||[]).find(x=>x.id===pid);
  if(P&&(P.role==='Бывший партнер'||P.divorced))return P;
 }
 return null;
}
function exLabel339(p){
 const P=exOf339(p);if(!P)return null;
 const g=graph339(),r=relOf339(p,g);if(r)return null;
 const b=kinBlood274(g,P.id,p.id),X=T339.ex,f=p.gender==='f',mar=!!P.divorced||!!P.married;
 if(b&&b.u===1&&b.d===0)return P.gender==='m'?(f?X.svekrov:X.svekor):(f?X.tescha:X.test);
 return X.kin+' '+(mar?(P.gender==='f'?X.wife:X.husb):(P.gender==='f'?X.pf:X.pm));
}
if(B339.kinLabel2757)kinLabel2757=function(p,...a){
 try{if(lab339()&&p&&p.role==='Родственник'){const l=exLabel339(p);if(l)return l;}}catch(e){}
 return B339.kinLabel2757.call(this,p,...a);
};
if(B339.relative2757)relative2757=function(p,...a){
 try{if(lab339()&&p&&p.role==='Родственник'&&exLabel339(p))return false;}catch(e){}
 return B339.relative2757.call(this,p,...a);
};
// Просьбы о помощи в быту (aging58): только родителям, бабушкам и дедушкам, взрослым детям, братьям и сёстрам героя и
// родителям партнёра. Тёти, дяди, их пары, двоюродные, остальная родня партнёра и бывшие свойственники — без просьб:
// на время месяца ухода у них «просьба была только что» (как 275.61).
function askOk339(p){
 if(!p||p.id==='player')return true;
 if(exLabel339(p))return false;
 const g=graph339(),r=relOf339(p,g);
 if(!r)return true;
 if(r.kind==='blood')return r.u===1&&r.d===0||r.u===2&&r.d===0||r.u===0&&r.d===1||r.u===1&&r.d===1;
 if(r.kind==='spouseKin'){const b=kinBlood274(g,r.via,p.id);return !!b&&b.u===1&&b.d===0;}
 if(r.kind==='inlaw')return false;
 return true;
}
if(B339.elderCareMonth58)elderCareMonth58=function(p,...rest){
 let a=null,last;
 try{if(lab339()&&p?.alive&&!askOk339(p)&&typeof updateAging58==='function'){a=updateAging58(p);last=a.lastRequest;a.lastRequest=t339();}}catch(e){a=null;}
 try{return B339.elderCareMonth58.call(this,p,...rest);}finally{if(a)a.lastRequest=last;}
};
// Кто может помочь в быту: не бывшие свойственники («брат бывшего мужа»).
if(B339.elderHelpers58)elderHelpers58=function(...a){
 const out=B339.elderHelpers58.apply(this,a);
 try{if(lab339()&&Array.isArray(out))return out.filter(q=>!exLabel339(q));}catch(e){}
 return out;
};
// 338 и 339 ждут окон друг друга.
if(B339.busy338)busy338=function(...a){
 if(B339.busy338.apply(this,a))return true;
 try{return lab339()&&((s.pending||[]).some(q=>/339$/.test(String(q?.type||'')))||(s.director277?.g?.held||[]).some(h=>/339$/.test(String(h?.q?.type||''))));}catch(e){return false;}
};
// Ребёнок по древу (338 childOf338 читает bio27.parents): у вашего партнёра его заведёт 339 — связь через bio27.children родителей.
if(B339.childOf338)childOf338=function(P,q,...a){
 if(B339.childOf338.call(this,P,q,...a))return true;
 try{return lab339()&&!!P?.id&&!!q?.id&&(P.bio27?.children||[]).includes(q.id)&&!!s.kin339?.pf?.[q.id];}catch(e){return false;}
};
// Свёкры в больнице, с тяжёлой деменцией или в месте с уходом — не за праздничным столом и без советов.
function frail339(p){
 const H=p?.parentHealth143,T=t339();
 if(H&&fin339(H.careUnavailableUntil,-1)>T)return true;
 try{if(typeof heavy338==='function'&&heavy338(p)>0)return true;}catch(e){}
 return !!p?.aging58?.care?.place338;
}
// kinTree27590 объявлен в fixes27590.js — после этого файла: обёртка ставится, когда все скрипты загружены.
function lateWrap339(){
 try{
  if(typeof kinTree27590!=='function'||kinTree27590.k339)return;
  const base=kinTree27590;
  kinTree27590=function(p,...a){
   try{if(lab339()&&p&&p.role==='Родственник'&&exLabel339(p))return false;}catch(e){}
   return base.call(this,p,...a);
  };
  kinTree27590.k339=1;
 }catch(e){console.error(e);}
}
try{document.addEventListener('DOMContentLoaded',lateWrap339);}catch(e){}

// ---------- 8. Окно «Родня и свойственники», «Найти действие», продолжение ----------
function kinGroups339(){
 const g=graph339(),out={pf:[],au:[],st:[]};
 const steps=new Set(steps339().map(x=>x.p.id));
 for(const p of s.people||[]){
  if(!p.alive)continue;
  if(steps.has(p.id)){out.st.push(p);continue;}
  const r=relOf339(p,g);if(!r)continue;
  if(r.kind==='spouseKin')out.pf.push(p);
  else if(r.kind==='blood'&&r.u>=2&&r.d>=1)out.au.push(p);
  else if(r.kind==='inlaw'&&(()=>{const v=kinBlood274(g,'player',r.via);return v&&v.u>=2&&v.d>=1;})())out.au.push(p);
 }
 return out;
}
function kinMenu339(){
 if(!s)return;
 const M=T339.menu,gr=kinGroups339(),g=graph339(),opts=[];
 for(const k of ['pf','au','st'])for(const p of gr[k])
  opts.push({label:p.name+' · '+label339(p,g),hint:M.groups[k]+' · '+years(p.age)+(p.city18?' · '+p.city18:''),fn:()=>personDetail(p.id)});
 opts.push({label:M.close,fn:()=>closeModal()});
 return show(M.title,opts.length>1?M.text:M.none,opts);
}
window.kinMenu339=kinMenu339;
if(B339.actionCatalog24)actionCatalog24=function(...a){
 const list=B339.actionCatalog24.apply(this,a);
 try{if(on339())list.push({id:'kin339',group:'Семья',label:T339.find,keywords:T339.findKw,reason:'',fn:kinMenu339});}catch(e){console.error(e);}
 return list;
};
if(B339.transformLife274)transformLife274=function(F,O,...rest){
 const out=B339.transformLife274.call(this,F,O,...rest);
 try{if(F&&F!==O)delete F.kin339;}catch(e){console.error(e);}
 return out;
};
