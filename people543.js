'use strict';
// 543 «Люди и отношения» (BACKLOG «люди и отношения»; числа и тексты — people543-data.js; тест — tools/verify543_people.js).
// Подключается после файлов сборок, перед fixes27590*.js: все обёртки — поверх прежних.
//  1. Долгие цели людей — p.goal543 {k home|kids|career, t0, until, st on|done|fail|gone, t1, c0}: близкие и родня 22–60
//     лет раз в год с шансом ставят цель на годы; исход — только по настоящему миру: своё жильё — в estates58 (его
//     покупает прежний npcPropertyBuy58), ребёнок — новый ребёнок по bio27, работа — другое занятие. Записи — только о
//     самых близких (close350). Карточка — строка «Долгая цель».
//  2. «Кто был рядом» у всех близких — после арки 334 (обёртка endArc334): кто помог, пришёл сам, не появился — и те,
//     с кем вы живёте (партнёр, дети, родители дома), — p.arc543 [{n, t, w, y, how}]; карточка — «Трудные годы».
//  3. Неравный уход и наследство: пока родитель жив, ход месяца копит, кто сколько ухаживал (give447) —
//     s.ppl543.cg[родитель] {pl, sb}; обёртка heirs58 у такого родителя (наследство без завещания) даёт тому, кто
//     ухаживал вдвое больше любого брата или сестры, долю больше (+bonus от обычной, за счёт остальных детей); запись
//     «Доля за заботу» — обёртка prepareEstate58. Кто ухаживал за вами (layers447) — s.ppl543.me; окно завещания
//     275.82 — строка «Ухаживали за вами» и подсказка у человека (учесть — прежней кнопкой частей).
//  4. Карточка: «Романтика» — можно ли, с причиной (ориентация, возраст, свободен ли), симпатия 316.
//     «Помощь → Настройки → Подсказки о близких · часто / редко / выключены» — s.ppl543.hints (мысли 324 hint324, old324).
//  5. Людям мира: адаптация 437 у приезжих (adaptP543 — расстояние 437 и месяцы с переезда; строка карточки), черты 438
//     и адаптация — в шансе симпатии 316 (spark316: ключи 'love.date' и «Застенчивый» человека, плохо освоившийся
//     приезжий).
// Деньги: только доля наследства по кнопке «Принять» (prepareEstate58 → claimEstate58 — те же доли везде; прогноз
// наследство не видит, как и прежде). Под navigator.webdriver без window.__ppl543On всё выключено (s побайтово).
// Отрисовка и окна не пишут в s; Math.random не тратится; верхних let/var нет.
const B543={};
for(const k of ['autonomousMonth','endArc334','heirs58','prepareEstate58','willMenu27582','personBuild2731','thoughtCands324','settings277','spark316','transformLife274'])
 B543[k]=typeof window[k]==='function'?window[k]:null;
const C543=cfg543,X543=T543;

function on543(){try{return !!s&&!s.dead&&(!(typeof navigator!=='undefined'&&navigator.webdriver)||!!window.__ppl543On);}catch(e){return false;}}
function fin543(v,d=0){v=Number(v);return Number.isFinite(v)?v:d;}
function t543(){return s?.clock?.ticks??0;}
function h543(k){return typeof h2752==='function'?h2752('543|'+k):.5;}
function pick543(list,k){return list?.length?list[Math.floor(h543(k)*list.length)%list.length]:'';}
function fill543(text,o={},g='m',hg=s?.gender){
 return String(text||'')
  .replace(/<([^|<>]*)\|([^|<>]*)>/g,(_,a,b)=>g==='f'?b:a)
  .replace(/\[([^|\[\]]*)\|([^|\[\]]*)\]/g,(_,a,b)=>hg==='f'?b:a)
  .replace(/\{([A-Z][A-Z0-9]?)\}/g,(_,k)=>o[k]!==undefined?String(o[k]):'');
}
function st543(){return s.ppl543??={v:543,cg:{},me:{},mm:{},hints:'often'};}
function st543r(){return s?.ppl543||null;}
function alive543(id){return (s.people||[]).find(p=>p&&p.id===id&&p.alive!==false)||null;}
function nm543(p){try{return typeof given27536==='function'?given27536(p)||p.name:p.name;}catch(e){return p?.name||'';}}
function rec543(title,text){
 const on=typeof ctx277!=='undefined'&&Array.isArray(ctx277);
 if(on)ctx277.push('ppl543');
 try{log(title,text,'Семья',true);}catch(e){console.error(e);}
 finally{if(on){const i=ctx277.lastIndexOf('ppl543');if(i>=0)ctx277.splice(i,1);}}
}
try{if(typeof recordRules277!=='undefined')recordRules277.unshift(['ordinary',{fn:'ppl543'}]);}catch(e){}
try{if(typeof cfg478==='object'&&Array.isArray(cfg478.key)&&!cfg478.key.includes('ppl543'))cfg478.key.push('ppl543');}catch(e){}
function yearOf543(t){const y=fin543(s.year),m=fin543(s.clock?.month);return Math.floor((y*12+m-(t543()-t))/12);}
function months543(m){m=Math.max(0,Math.round(m));if(m>=24&&typeof years==='function')return years(Math.round(m/12));return m+'\u00a0мес.';}
function close543(p){try{return typeof close350==='function'&&close350(p);}catch(e){return false;}}

// ======================= 1. Долгие цели людей =======================
function kidsOf543(p){return (s.people||[]).filter(q=>q&&(q.bio27?.parents||[]).includes(p.id)).length;}
function owns543(p){const A=s.estates58?.assets;return Array.isArray(A)&&A.some(a=>a&&a.type==='property'&&fin543(a.owners?.[p.id])>0);}
function occ543(p){return String(p?.occupation||'').trim();}
function paired543(p){
 if(p.married)return true;
 try{if(typeof taken27584==='function'&&taken27584(p))return true;}catch(e){}
 return p.agency55?.partner==='player'||(typeof currentPartner==='function'&&currentPartner()?.id===p.id);
}
function goalKinds543(p){
 const K=C543.goal.kinds,a=fin543(p.age),out=[];
 const inA=r=>a>=r[0]&&a<=r[1];
 if(inA(K.home.age)&&typeof kin27==='function'&&kin27(p)&&!owns543(p))out.push('home');
 if(inA(K.kids.age)&&paired543(p)&&p.childrenWish!=='no'&&kidsOf543(p)<K.kids.maxKids)out.push('kids');
 const o=occ543(p);if(inA(K.career.age)&&o&&!C543.goal.badOcc.test(o))out.push('career');
 return out;
}
function goalPool543(p){
 if(!p||p.alive===false||p.id==='player'||fin543(p.age)<C543.goal.age[0]||fin543(p.age)>C543.goal.age[1])return false;
 if(close543(p))return true;
 let kin=false;try{kin=typeof relative2757==='function'&&relative2757(p);}catch(e){}
 return (kin||p.role==='Друг')&&fin543(p.bond)>=C543.goal.bond;
}
function goalReached543(p,g){
 if(g.k==='home')return owns543(p);
 if(g.k==='kids')return kidsOf543(p)>fin543(g.c0);
 if(g.k==='career'){const o=occ543(p);return !!o&&o!==g.c0&&!C543.goal.badOcc.test(o);}
 return false;
}
function goalMonth543(t){
 const ps=(s.people||[]).filter(p=>p&&p.id!=='player');
 // Идущие цели: исход — по настоящему миру.
 for(const p of ps){
  const g=p.goal543;if(!g||g.st!=='on')continue;
  if(p.alive===false){g.st='gone';g.t1=t;continue;}
  const ok=goalReached543(p,g);
  if(!ok&&t<g.until)continue;
  g.st=ok?'done':'fail';g.t1=t;
  if(close543(p)){
   const N=p.name,T=ok?X543.goal.txOk[g.k]:X543.goal.txNo[g.k];
   rec543(fill543(ok?X543.goal.recOk:X543.goal.recNo,{N}),fill543(pick543(T,'tx|'+p.id+'|'+t),{N},p.gender));
  }
 }
 // Новые: раз в год в свой месяц, пока целей меньше max.
 let active=ps.filter(p=>p.goal543?.st==='on').length;
 for(const p of ps){
  if(active>=C543.goal.max)break;
  // 543 ревью: сначала дешёвые проверки (свой месяц, шанс), круг близких (close350, родство) — потом.
  if(((t%12)+12)%12!==Math.floor(h543('gm|'+p.id)*12))continue;
  const g=p.goal543;
  if(g&&(g.st==='on'||t-fin543(g.t1)<C543.goal.cool))continue;
  if(h543('gp|'+p.id+'|'+t)>=C543.goal.p)continue;
  if(!goalPool543(p))continue;
  const ks=goalKinds543(p);if(!ks.length)continue;
  const k=ks[Math.floor(h543('gk|'+p.id+'|'+t)*ks.length)%ks.length],T=C543.goal.kinds[k].term;
  const len=T[0]+Math.floor(h543('gl|'+p.id+'|'+t)*(T[1]-T[0]+1));
  p.goal543={k,t0:t,until:t+len,st:'on',c0:k==='kids'?kidsOf543(p):k==='career'?occ543(p):null};
  active++;
 }
}
function goalRow543(p){
 const g=p.goal543;if(!g||g.st==='gone'||!X543.goal.start[g.k])return null;
 const lw=typeof livesWith75==='function'&&(()=>{try{return livesWith75(p);}catch(e){return false;}})();
 if(!lw&&fin543(p.inner?.trust)<C543.goal.cardTrust)return null;
 if(g.st==='on')return {label:X543.goal.card,value:fill543(X543.goal.on,{X:X543.goal.start[g.k],Y:yearOf543(g.t0)},p.gender)};
 return {label:X543.goal.card,value:fill543(g.st==='done'?X543.goal.ok:X543.goal.no,{X:X543.goal.done[g.k],Y:yearOf543(g.t1)},p.gender)};
}

// ======================= 2. «Кто был рядом» =======================
function nearHero543(p){
 try{if(typeof livesWith75==='function'&&livesWith75(p))return true;}catch(e){}
 return !!(s.housing?.occupant&&s.housing.occupant===p.id);
}
if(B543.endArc334)endArc334=function(z,A,t,how,...r){
 if(!on543()||!A)return B543.endArc334.call(this,z,A,t,how,...r);
 const away0={};for(const p of s.people||[])if(p)away0[p.id]=fin543(p.away334);
 const out=B543.endArc334.call(this,z,A,t,how,...r);
 try{
  const W=A.what||'',y=yearOf543(fin543(A.t0,t)),seen=new Set();
  const add=(p,kind)=>{
   if(!p||p.alive===false||p.id===A.who||seen.has(p.id))return;seen.add(p.id);
   const L=Array.isArray(p.arc543)?p.arc543:(p.arc543=[]);
   L.push({n:A.n,t,w:W,y,how:kind});
   if(L.length>C543.arc.keep)L.splice(0,L.length-C543.arc.keep);
  };
  for(const id of Object.keys(A.help||{}))add(alive543(id),'help');
  for(const id of Object.keys(A.came||{}))add(alive543(id),A.help?.[id]?'help':'came');
  for(const p of s.people||[])if(p&&fin543(p.away334)>fin543(away0[p.id]))add(p,'away');
  // У всех близких: кто жил рядом (партнёр, дети, родители дома) — тоже помнит тот год.
  for(const p of s.people||[]){
   if(!p||seen.has(p.id)||p.alive===false||p.id===A.who||fin543(p.age)<10||!nearHero543(p))continue;
   if(A.no?.[p.id]!=null)continue;
   add(p,'near');
   try{if(typeof remember==='function')remember(p,fill543(X543.arc.memNear,{W}));}catch(e){}
  }
 }catch(e){console.error(e);}
 return out;
};
function arcText543(p){
 const L=Array.isArray(p.arc543)?p.arc543:[];
 return L.slice().reverse().map(a=>fill543(X543.arc[a.how]||X543.arc.near,{W:a.w,Y:a.y},p.gender)).join('. ');
}

// ======================= 3. Неравный уход и наследство =======================
function careMonth543(t){
 const z=st543();
 if(typeof give447==='function'&&typeof sibs447==='function'&&typeof parent338==='function')
  for(const P of s.people||[]){
   if(!P||P.alive===false||!parent338(P))continue;
   let me=0,sb=[];
   try{me=fin543(give447(P,'player').eq);sb=sibs447(P).map(q=>[q.id,fin543(give447(P,q.id).eq)]);}catch(e){continue;}
   if(!(me>0)&&!sb.some(x=>x[1]>0))continue;
   const c=z.cg[P.id]??={pl:0,sb:{},t};
   c.pl+=me;for(const [id,h] of sb)if(h>0)c.sb[id]=fin543(c.sb[id])+h;c.t=t;
  }
 // Кто ухаживает за вами (447): партнёр, взрослый ребёнок дома, смены детей.
 if(typeof layers447==='function'&&s.age>=50){
  let L=null;try{L=layers447();}catch(e){L=null;}
  if(L&&L.gross>0){
   const put=(id,h)=>{if(!id||!(h>0))return;z.me[id]=fin543(z.me[id])+h;z.mm[id]=fin543(z.mm[id])+1;};
   put(L.P?.id,L.pc);put(L.K?.id,L.kc);
   try{for(const x of (typeof kin447==='function'?kin447():[]))put(x.id,fin543(x.h));}catch(e){}
  }
 }
}
function careRe543(id){
 const z=st543r(),c=z?.cg?.[id];if(!c)return null;
 return {pl:fin543(c.pl),sb:c.sb||{}};
}
// Ведущий по уходу среди детей умершего: не меньше min и в ratio раз больше любого другого ребёнка.
function careLead543(id,kids){
 const c=careRe543(id);if(!c||kids.length<2)return null;
 const v=x=>x==='player'?c.pl:fin543(c.sb[x]);
 const arr=kids.map(x=>[x,v(x)]).sort((a,b)=>b[1]-a[1]);
 const [L,lv]=arr[0];
 if(lv<C543.care.min)return null;
 if(arr.slice(1).some(([,h])=>lv<h*C543.care.ratio))return null;
 return L;
}
function childOf543(x,id){
 // 543 ревью: герой — ребёнок умершего так же, как в familyChildren58 (по древу или по роли «Мать»/«Отец»).
 if(x==='player'){try{if(typeof heroParents58==='function'&&heroParents58().includes(id))return true;}catch(e){}return ['Мать','Отец'].includes(alive543(id)?.role||(s.people||[]).find(p=>p&&p.id===id)?.role);}
 const q=alive543(x);return !!q&&(q.bio27?.parents||[]).includes(id);
}
if(B543.heirs58)heirs58=function(id,...a){
 const rows=B543.heirs58.call(this,id,...a);
 try{
  if(!on543()||id==='player'||!Array.isArray(rows)||!careRe543(id))return rows;
  const kids=rows.filter(r=>childOf543(r.person,id)).map(r=>r.person);
  const L=careLead543(id,kids);if(!L)return rows;
  const sub=rows.filter(r=>kids.includes(r.person)).reduce((n,r)=>n+r.share,0);
  const w=r=>r.person===L?1+C543.care.bonus:1,wsum=rows.filter(r=>kids.includes(r.person)).reduce((n,r)=>n+r.share*w(r),0);
  if(!(sub>0)||!(wsum>0))return rows;
  return rows.map(r=>kids.includes(r.person)?{...r,share:r.share*w(r)*sub/wsum,...(r.person===L?{care543:1}:{})}:r);
 }catch(e){console.error(e);return rows;}
};
if(B543.prepareEstate58)prepareEstate58=function(q,...a){
 const was=q?.status;
 const out=B543.prepareEstate58.call(this,q,...a);
 try{
  if(on543()&&q&&was==='preparing'&&q.status==='ready'&&!q.care543&&Array.isArray(q.heirs)){
   const L=q.heirs.find(h=>h.care543);
   if(L){
    q.care543=L.person;
    const P=(s.people||[]).find(p=>p&&p.id===q.person),R=P?(typeof kinLabel2757==='function'?kinLabel2757(P):P.role)||P.role:'';
    const G=P?.gender||'m';
    if(L.person==='player')rec543(fill543(X543.care.recTitle,{N:q.name}),fill543(X543.care.recMe,{R:R?R.charAt(0).toUpperCase()+R.slice(1)+' — '+q.name:q.name,S:sibWord543(q)},G));
    else{const X=alive543(L.person);if(X)rec543(fill543(X543.care.recTitle,{N:q.name}),fill543(X543.care.recSib,{X:X.name},X.gender));}
   }
  }
 }catch(e){console.error(e);}
 return out;
};
// 543 ревью: «чем брату / сестре / братьям и сёстрам» — по тем детям умершего, кто наследует вместе с вами.
function sibWord543(q){
 const S=X543.care.sibs,ps=(q?.heirs||[]).filter(h=>h&&h.person!=='player'&&childOf543(h.person,q.person)).map(h=>alive543(h.person)).filter(Boolean);
 if(ps.length===1)return ps[0].gender==='f'?S.one.f:S.one.m;
 return ps.length&&ps.every(p=>p.gender==='f')?S.many.f:ps.length&&ps.every(p=>p.gender!=='f')?S.many.m:S.many.x;
}
// 543 ревью: карточка наследства 419 объясняет большую долю — в «Наследниках» пометка у того, кто ухаживал,
// в «Почему ваша доля такая» — за что (только чтение того, что лежит в деле: q.care543, h.care543).
if(typeof why419==='function'){const W419=why419;why419=function(q,h,p,...r){
 let out=W419.call(this,q,h,p,...r);
 try{
  if(out&&q&&typeof q.care543==='string'){
   const G=p?.gender||'m';
   if(q.care543==='player'&&h?.person==='player')out+=fill543(X543.care.why419Me,{},G);
   else if(q.care543!=='player'){const X=alive543(q.care543);if(X)out+=fill543(X543.care.why419Sib,{X:X.name},X.gender);}
  }
 }catch(e){}
 return out;
};}
if(typeof card419==='function'){const C419=card419;card419=function(q,ctx,...r){
 const card=C419.call(this,q,ctx,...r);
 try{
  if(card&&q&&typeof q.care543==='string'&&Array.isArray(card.more)&&typeof T419==='object'){
   const m=card.more.find(x=>x&&x.title===T419.heirsTitle);
   if(m&&typeof heirName419==='function'&&typeof pct419==='function')
    m.text=(q.heirs||[]).map(x=>heirName419(x)+' — '+pct419(x.share)+(x.care543?' · '+X543.care.heirNote:'')+(T419.st[x.status]?' · '+T419.st[x.status]:'')).join('; ')+'.';
  }
 }catch(e){}
 return card;
};}
function meRows543(){
 const z=st543r();if(!z?.me)return [];
 return Object.entries(z.me).map(([id,h])=>({p:alive543(id),h,m:fin543(z.mm?.[id])})).filter(x=>x.p&&x.m>=C543.care.meMin)
  .sort((a,b)=>b.h-a.h).slice(0,C543.care.meTop);
}
if(B543.willMenu27582)willMenu27582=function(...a){
 if(!on543())return B543.willMenu27582.apply(this,a);
 const R=meRows543();
 if(!R.length)return B543.willMenu27582.apply(this,a);
 const sh=show,ids=new Set(R.map(x=>x.p.name));
 show=function(title,text,opts,...rest){
  show=sh;
  try{
   if(Array.isArray(opts))opts=opts.map(o=>o&&typeof o.label==='string'&&[...ids].some(n=>o.label.startsWith(n+' · '))?{...o,hint:(o.hint||'')+X543.care.hint}:o);/* 543 ревью: только строка человека «Имя · N частей», не «Жильё — Имя» */
   const nc=typeof nextCard273!=='undefined'?nextCard273:null;
   if(nc&&nc.kind==='will27582'&&typeof nc.build==='function'){
    const b=nc.build;
    nc.build=(...x)=>{const card=b(...x);try{card.rows.push({label:X543.care.row,value:R.map(r=>fill543(X543.care.item,{N:r.p.name,H:Math.max(1,Math.round(r.h/Math.max(1,r.m))),M:months543(r.m)})).join(', ')});}catch(e){}return card;};
   }
  }catch(e){console.error(e);}
  return sh.call(this,title,text,opts,...rest);
 };
 try{return B543.willMenu27582.apply(this,a);}finally{show=sh;}
};

// ======================= 4. Карточка: романтика, цель, трудные годы, адаптация =======================
function wants543(o,g,other){return o==='bi'||o==='ace'||(o==='gay'?g===other:g!==other);}
function compat543(p){
 if(!p||p.alive===false||p.id==='player')return null;
 const K=C543.compat,a=fin543(p.age),ha=fin543(s.age);
 // 543 ревью: кому-то из двоих меньше 16 — строки «Романтика» нет вовсе (ребёнку и о ребёнке о свиданиях не пишем).
 if(ha<K.age||a<K.age)return null;
 try{if(typeof relative2757==='function'&&relative2757(p))return null;}catch(e){}
 if(typeof kin27==='function'&&kin27(p))return null;
 if(typeof currentPartner==='function'&&currentPartner()?.id===p.id)return null;
 const W=X543.compat.why,why=[];
 // Подросток и взрослый: в игре таких свиданий нет (teenEligible54 — оба 15–17, dateWalk — оба взрослые).
 if((a<18)!==(ha<18))why.push('teen');
 if(!wants543(p.orientation,p.gender,s.gender))why.push('orient');
 if(!wants543(s.orientation,s.gender,p.gender))why.push('orientMe');
 if(p.married&&p.agency55?.partner!=='player')why.push('married');
 else{try{if(typeof taken27584==='function'&&taken27584(p))why.push('taken');}catch(e){}}
 if(a>=18&&ha>=18&&Math.abs(a-ha)>K.gap||a<18&&ha<18&&Math.abs(a-ha)>K.teenGap)why.push('gap');
 if(p.country&&p.country!==s.country)why.push('far');
 if(why.length)return {ok:false,value:X543.compat.no,note:why.map(k=>fill543(W[k],{},p.gender)).join(', ')};
 // 543 ревью: «можно» — только если кнопка свидания правда доступна (другой город, «останемся друзьями» 316,
 // отъезд — та же причина, что у серой кнопки; meetingWhy53 только читает, её зовут «Знакомства» 453 и «Люди» 426).
 try{
  let now=[];
  if(a>=18&&ha>=18){if(typeof meetingWhy53==='function')now=[].concat(meetingWhy53(p,'dateWalk')||[]).filter(Boolean);}
  else if(typeof teenEligible54==='function'&&!teenEligible54(p)&&p.city18&&typeof residenceCity==='function'&&p.city18!==residenceCity())now=[fill543(W.city,{},p.gender)];
  if(now.length)return {ok:false,value:X543.compat.now,note:String(now[0])};
 }catch(e){}
 let note='';
 try{if(typeof spark316==='function'){const r=spark316(p,{invited:true});if(r&&Number.isFinite(r.p))note=fill543(X543.compat.yesS,{P:Math.round(r.p*100)});}}catch(e){}
 return {ok:true,value:X543.compat.yes,note};
}
// Людям мира: адаптация 437 у приезжих (только чтение).
function adaptP543(p){
 if(!p||p.alive===false||p.id==='player'||typeof cdist437!=='function'||typeof countries!=='object')return null;
 let from='',m=0;
 if(p.emig431&&countries[p.emig431.from]&&p.emig431.to===p.country){from=p.emig431.from;m=t543()-fin543(p.emig431.t,t543());}
 else{const L=p.lastMove;if(L&&countries[L.from]&&countries[L.to]&&L.to===p.country&&L.from!==L.to){from=L.from;m=(fin543(s.year)-fin543(L.year,s.year))*12;}}
 if(!from||from===p.country)return null;
 const A=(typeof cfg437==='object'&&cfg437.adapt)||{start:100,k:85,est:1.7,max:100};
 let d=.5;try{d=fin543(cdist437(from,p.country),.5);}catch(e){}
 const v=Math.max(0,Math.min(fin543(A.max,100),fin543(A.start,100)-fin543(A.k,85)*d+Math.max(0,m)*fin543(A.est,1.7)));
 return {v:Math.round(v),from,m,d};
}
function ccName543(cc){try{return countries[cc]?.name||cc;}catch(e){return cc;}}
if(B543.personBuild2731)personBuild2731=function(p,...a){
 const card=B543.personBuild2731.call(this,p,...a);
 try{
  if(on543()&&card&&p&&p.alive!==false&&Array.isArray(card.rows)){
   const c=compat543(p);
   if(c)card.rows.push({label:X543.compat.row,value:c.value,note:c.note});
   const g=goalRow543(p);if(g)card.rows.push(g);
   const A=adaptP543(p);
   if(A&&fin543(p.inner?.trust)>=30){
    const w=typeof word437==='function'?word437(A.v):'';
    card.rows.push({label:fill543(X543.adapt.row,{},p.gender),value:fill543(X543.adapt.val,{V:A.v,X:w}),note:fill543(X543.adapt.note,{C:ccName543(A.from)},p.gender)});
   }
   const at=arcText543(p);
   if(at&&Array.isArray(card.more))card.more.push({title:X543.arc.title,text:at+'.'});
  }
 }catch(e){console.error(e);}
 return card;
};

// ======================= 5. Симпатия 316: черты и адаптация человека =======================
try{if(typeof romance316Texts==='object'&&romance316Texts.factor){romance316Texts.factor.pTraits543??=X543.factor.pTraits543;romance316Texts.factor.adapt543??=X543.factor.adapt543;}}catch(e){}
function heroFrom543(){return s.birthCountry||s.view383?.cc0||s.country;}
if(B543.spark316)spark316=function(p,o={},...r){
 const out=B543.spark316.call(this,p,o,...r);
 try{
  if(!on543()||!out||!p||!Array.isArray(out.f)||typeof C316!=='object')return out;
  let d=0;const f=out.f.slice();
  let tr=0;
  try{if(p.character43&&typeof traitsOn2772==='function'&&traitsOn2772()){tr+=fin543(typeof tr316==='function'?tr316(p,'love.date'):0);if((p.character43.ids||[]).includes('trait-49'))tr+=C543.traits.shy;}}catch(e){}
  if(tr){f.push(['pTraits543',tr]);d+=tr;}
  const A=adaptP543(p);
  if(A&&A.v<C543.adapt.low){const v=A.from===heroFrom543()&&s.country===p.country?C543.adapt.near:C543.adapt.shy;f.push(['adapt543',v]);d+=v;}
  if(!d)return out;
  const C=C316.spark,k=typeof cc316==='function'?fin543(cc316().date,1):1;
  const p2=Math.max(C.min,Math.min(C.max,fin543(out.p)+d*k));
  return {...out,p:typeof r4_316==='function'?r4_316(p2):Math.round(p2*1e4)/1e4,f};
 }catch(e){console.error(e);return out;}
};

// ======================= Подсказки о близких — настройка =======================
function hints543(){return st543r()?.hints||'often';}
if(B543.thoughtCands324)thoughtCands324=function(...a){
 const out=B543.thoughtCands324.apply(this,a);
 try{
  if(!on543()||!Array.isArray(out))return out;
  const m=hints543();if(m==='often')return out;
  const hint=c=>c&&(c.src==='hint324'||c.src==='old324');
  if(m==='off')return out.filter(c=>!hint(c));
  return out.map(c=>hint(c)?{...c,w:fin543(c.w,1)*C543.hints.rare}:c);
 }catch(e){console.error(e);return out;}
};
function hintsMenu543(){
 if(!s)return;
 const H=X543.hints,cur=hints543();
 show(H.title,H.text,['often','rare','off'].map(k=>({label:(cur===k?'✓ ':'')+H.names[k],hint:H.hint[k],fn:()=>{st543().hints=k;try{save();}catch(e){}setTimeout(()=>{if(typeof settings277==='function')settings277();},0);}})));
}
if(B543.settings277)settings277=function(...a){
 if(!on543())return B543.settings277.apply(this,a);
 const sh=show;
 show=function(title,text,opts,...rest){
  if(title==='Настройки'&&Array.isArray(opts)&&s){
   const i=opts.findIndex(o=>o?.label==='Закрыть');
   const o={label:fill543(X543.hints.row,{X:X543.hints.names[hints543()]}),fn:()=>setTimeout(hintsMenu543,0)};
   opts=i>=0?[...opts.slice(0,i),o,...opts.slice(i)]:[...opts,o];
  }
  return sh.call(this,title,text,opts,...rest);
 };
 try{return B543.settings277.apply(this,a);}finally{show=sh;}
};

// ======================= Месяц, продолжение =======================
if(B543.autonomousMonth)autonomousMonth=function(...a){
 const out=B543.autonomousMonth.apply(this,a);
 try{if(on543()&&s.age>=0){const t=t543();goalMonth543(t);careMonth543(t);}}catch(e){console.error(e);}
 return out;
};
// 543 ревью: продолжение 274. Новая жизнь (F) собрана из start() и прежней ppl543 не несёт: выбор подсказок берём из
// прежней жизни (O). Учёт ухода за родителями (cg) переносим с заменой id, как transformLife274: прежний герой — id
// умершего (его доля в наследство не идёт — он умер), выбранный человек — 'player' (его прежний уход за родителем —
// ваш). Кто ухаживал за прежним героем (me) — о нём, не переносится.
function carryCare543(cg,rid,did){
 if(!cg||typeof cg!=='object'||!rid)return null;
 const out={};
 for(const [pid,c] of Object.entries(cg)){
  if(!c||pid===rid||pid==='player')continue;
  const sb={};
  for(const [id,v] of Object.entries(c.sb||{}))if(id!==rid&&fin543(v)>0)sb[id]=fin543(v);
  if(did&&fin543(c.pl)>0)sb[did]=fin543(c.pl);
  out[pid]={pl:fin543(c.sb?.[rid]),sb,t:c.t};
 }
 return Object.keys(out).length?out:null;
}
if(B543.transformLife274)transformLife274=function(F,O,R,deceasedId,...r){
 const out=B543.transformLife274.call(this,F,O,R,deceasedId,...r);
 try{
  for(const p of F?.people||[])if(p&&p.arc543)delete p.arc543;
  if(F){
   const old=O?.ppl543,h=old?.hints,cg=carryCare543(old?.cg,R?.id,deceasedId);
   delete F.ppl543;
   if(h&&h!=='often'||cg)F.ppl543={v:543,cg:cg||{},me:{},mm:{},hints:h||'often'};
  }
 }catch(e){console.error(e);}
 return out;
};
