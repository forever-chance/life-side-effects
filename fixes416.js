'use strict';
// 416 «Жильё на телефоне и праздник на службе» (жалобы владелицы 22.12 с iPhone).
// 1) Праздник, пока героя нет дома. Окно «Ваш день рождения» 359 пришло герою на обязательной службе 333 и предлагало
//    «Позвать гостей · дома или в кафе» и «Отметить с близкими · ужин дома». Одна общая функция heroAway416(t) — где герой
//    в месяц t и почему не может быть дома (null — дома):
//      {why:'service'|'jail'|'hospital'|'lang'|'trip'|'camp', until — тик, когда вернётся (или null), text — «на службе»}.
//    service — обязательная служба 333 (full333svc: идущая и по плану призыва; часть Мексики по субботам — не в счёт),
//    jail — приговор с лишением свободы (court94, по срокам приговора), hospital — курс лечения 281 (до P.end),
//    lang — языковая программа 53 (идущая и запланированная: с review на months), trip — месяц своей поездки 52 (не
//    «Отпуск дома»), camp и прочее, что знает heroAt278, — только на текущем тике. Только чтение: её же можно звать в
//    прогнозе (тик — s.clock.ticks, как подменяет money411). На ней следующая сборка (417) пересмотрит действия на службе.
//    В 416 по ней:
//     - свой день рождения 359 (bdMenu359) — без гостей и ужина дома; на службе — «Отметить в части · сумма» (скромно,
//       деньги сразу, как у праздников 359), везде — «Позвонить домой», «Тихо, без праздника»; итог в день рождения —
//       записью (bday359), подарки 361 — «переводом» и «посылка» (far361 на время heroGifts361); праздник с гостями,
//       выбранный раньше, а в день рождения вы не дома, — «устроили позже» (деньги и отношения прежние);
//     - новоселье 359 — без «Позвать на новоселье», пока вы не дома в месяц праздника;
//     - годовщины и день рождения партнёра 359 — вместо «Отметить вдвоём / Устроить праздник» — «Позвонить и поздравить»;
//     - праздник своего ребёнка 361 — как когда ребёнок не с вами: «Позвонить и поздравить», «Отправить подарок»
//       (where361 → 'away416' на время kidOpts361/kidMenu361/kidPick361 — тот же тик и в прогнозе 411);
//     - «Праздник семьи» 359 (смешанные праздники) в месяц праздника — тихо пропускается; «Праздничный стол» 339 — без окна.
//    Решение героя 382 видит в окне только возможное: подписи «Отметить в части», «Позвонить домой» — в таблице развилки
//    birthday (char382Kinds), подсказка «скорее всего, выберете» — по тем же кнопкам.
// 2) Окно объявлений аренды на телефоне — только CSS (fixes416.css).
// Под navigator.webdriver ход жизни меняется только с window.__fix416On (heroAway416 считает и без флага). Отрисовка не
// пишет в s, Math.random не тратится, верхних let/var нет.
const B416={};
for(const k of ['bdMenu359','bdPick359','bday359','hwMenu359','hwPick359','pdMenu359','pdDo359','mixMonth359','heroGifts361','kidOpts361','kidMenu361','kidPick361','openWin339'])B416[k]=typeof window[k]==='function'?window[k]:null;
const Z416={kid:0};
function on416(){try{return !(typeof navigator!=='undefined'&&navigator.webdriver)||!!window.__fix416On;}catch(e){return false;}}
function t416(){return s?.clock?.ticks??0;}
function fin416(v,d=0){v=Number(v);return Number.isFinite(v)?v:d;}
function away0_416(t){
 if(!s||s.dead)return null;
 const T=Number.isFinite(t)?t:t416();
 try{const S=typeof full333svc==='function'?full333svc(T):null;if(S)return {why:'service',until:fin416(S.t0)+fin416(S.m)};}catch(e){}
 try{for(const q of s.justice91?.cases94||[]){const z=q?.sentence;if(z&&z.kind==='custody'&&fin416(z.starts,1e9)<=T&&T<fin416(z.ends,-1))return {why:'jail',until:z.ends};}}catch(e){}
 try{const P=s.ill281?.plan;if(P&&P.st==='treat'&&T<fin416(P.end,-1))return {why:'hospital',until:P.end};}catch(e){}
 try{
  for(const x of s.languageStays53?.trips||[]){
   if(!x)continue;
   if(x.status==='away'&&fin416(x.departed,1e9)<=T&&T<fin416(x.ends,-1))return {why:'lang',until:x.ends};
   if(['ready','visa'].includes(x.status)&&Number.isFinite(x.review)&&x.review<=T&&T<x.review+fin416(x.months,0))return {why:'lang',until:x.review+fin416(x.months,0)};
  }
 }catch(e){}
 try{if(typeof heroTripAt278==='function')for(const tr of s.travel52?.trips||[])if(heroTripAt278(tr,T)&&!tr.stayHome86)return {why:'trip',until:T+1};}catch(e){}
 try{
  if(T===t416()&&typeof heroAt278==='function'){
   const h=heroAt278(T),m={service:'service',jail:'jail',hospital:'hospital',lang:'lang',trip:'trip',camp:'camp'}[h?.at];
   if(m)return {why:m,until:h.until??null};
  }
 }catch(e){}
 return null;
}
// Где герой в месяц t и почему не может быть дома: null — дома, иначе {why, until, text}.
function heroAway416(t){const A=away0_416(t);if(A)A.text=T416.where[A.why]||T416.where.trip;return A;}
function heroHome416(t){return !heroAway416(t);}
window.heroAway416=heroAway416;window.heroHome416=heroHome416;
const away416=heroAway416;
function where416(A){return A?.text||T416.where.trip;}

// ---------- Свой день рождения 359 ----------
function bdAt416(){return t416()+((fin416(typeof heroBm359==='function'?heroBm359():0)-fin416(s.clock?.month))%12+12)%12;}
function unitPrice416(){const v=fin416(countries[s.country]?.cost)*cfg416.unit;return typeof nice359==='function'?nice359(v):Math.round(v);}
function bdAwayMenu416(age,at,A){
 const T=T416.bd,T0=T359.bd,v=unitPrice416(),short=Math.max(0,v-fin416(s.cash));
 const ul=fill359(T.unit,null,{S:money(v)}),why=short>0?fill359(T0.short,null,{S:money(short)}):'';
 const opts=[];
 if(A.why==='service')opts.push({label:ul,hint:why||T.unitHint,disabled:short>0,why,fn:()=>bdPick359('unit',age,[],v)});
 opts.push({label:T.call,hint:T.callHint,fn:()=>bdPick359('call',age,[],0)});
 opts.push({label:T0.quiet,hint:T.quietHint,fn:()=>bdPick359('quiet',age,[],0)});
 opts.push({label:T0.later,fn:()=>{}});
 const main=A.why==='service'?[ul,T.call]:[T.call];
 const rows=[{label:T0.rowAge,value:years(age),note:mon359(at)},{label:T.rowWhere,value:where416(A),note:A.why==='service'&&typeof svcEnd420==='function'&&svcEnd420(A,1)?svcEnd420(A,1)/* 420: срок службы — одной подписью с 417 */:Number.isFinite(A.until)&&A.until>at?fill359(T.back,null,{D:mon359(A.until)}):''}];
 const spec={kind:'bd359',area:'Семья',build:()=>({rows,need:[],more:[],main,foot:[T0.quiet,T0.later]})};
 return card359(spec,()=>show(T0.win,fill359(T.winText[A.why]||T.winText.trip,null,{A:years(age)}),opts));
}
if(B416.bdMenu359)bdMenu359=function(...a){
 try{
  if(on416()&&typeof bdOpen359==='function'&&bdOpen359()){
   const age=s.age+1,z=rd359();
   if(!(z?.bd?.age===age)){const at=bdAt416(),A=away416(at);if(A)return bdAwayMenu416(age,at,A);}
  }
 }catch(e){console.error(e);}
 return B416.bdMenu359.apply(this,a);
};
if(B416.bdPick359)bdPick359=function(how,age,...r){
 try{
  if(on416()){
   const A=away416(bdAt416());
   if(A&&(how==='party'||how==='family'))return false;
   if(how==='unit'&&A?.why!=='service')return false;
   if(how==='call'&&!A)return false;
  }
 }catch(e){console.error(e);}
 return B416.bdPick359.call(this,how,age,...r);
};
// Подписи «Как» у выбранного плана (окно 359 при уже выбранном празднике).
try{if(typeof T359!=='undefined'){T359.bd.howUnit=T416.bd.howUnit;T359.bd.howCall=T416.bd.howCall;}}catch(e){}
if(B416.bday359)bday359=function(age,...r){
 if(!on416()||!s||s.dead)return B416.bday359.call(this,age,...r);
 let plan=null,A=null;
 try{const z=rd359();plan=z?.bd?.age===age?z.bd:null;A=away416(t416());}catch(e){console.error(e);}
 if(plan&&(plan.how==='unit'||plan.how==='call')&&age>=wed359Cfg.bday.age){
  const z=st359();
  if(z.bdy===age)return;
  z.bdy=age;z.bd=null;
  const Y=years(age),W=A?where416(A):T416.where[plan.how==='unit'?'service':'trip'];
  const mood=d=>{s.mood=Math.max(0,Math.min(100,fin416(s.mood,50)+d));};
  if(plan.how==='unit'){mood(cfg416.mood.unit);log(fill359(T416.bd.titleUnit,null,{A:Y}),fill359(T416.bd.textUnit,null,{A:Y}),'Семья',true);return;}
  const P=currentPartner();
  const who=(typeof remembers359==='function'?remembers359(age):[]).filter(p=>P?.id===p.id||['Мать','Отец','Брат','Сестра','Ребенок','Сын','Дочь'].includes(p.role));
  calm359(()=>{for(const g of who){try{rel(g,{affection:cfg416.aff.call});}catch(e){}}});
  mood(cfg416.mood.call);
  log(fill359(T416.bd.titleCall,null,{A:Y}),fill359(who.length?T416.bd.textCall:T416.bd.textCallNone,null,{A:Y,W,G:names359(who.map(p=>p.id))}),'Семья',true);
  return;
 }
 const late=!!(A&&plan&&(plan.how==='party'||plan.how==='family'));
 const top=s.log?.[0];
 const out=B416.bday359.call(this,age,...r);
 try{
  if(late){
   const e=s.log?.[0];
   if(e&&e!==top&&/^Ваш день рождения · /.test(String(e.title||'')))e.text=fill359(T416.bd.later,null,{A:years(age),W:where416(A)});
  }
 }catch(e){console.error(e);}
 return out;
};
// Подарки на ваш день рождения 361, пока вы не дома: переводом и посылкой.
if(B416.heroGifts361)heroGifts361=function(...a){
 let A=null;try{A=on416()?away416(t416()):null;}catch(e){A=null;}
 if(!A||typeof far361!=='function')return B416.heroGifts361.apply(this,a);
 const old=far361;
 far361=function(){return true;};
 try{return B416.heroGifts361.apply(this,a);}finally{far361=old;}
};

// ---------- Новоселье 359 ----------
if(B416.hwMenu359)hwMenu359=function(...a){
 try{
  if(on416()&&typeof hwOpen359==='function'&&hwOpen359()){
   const A=away416(t416()+1);
   if(A){
    const T=T359.hw;
    const opts=[{label:T.none,fn:()=>{const H=rd359()?.hw;if(H&&H.st==='open'){H.st='none';try{save();}catch(e){}}}},{label:T.later,fn:()=>{}}];
    const rows=[{label:T416.hw.rowWhere,value:where416(A),note:A.why==='service'&&typeof svcEnd420==='function'&&svcEnd420(A,1)?svcEnd420(A,1)/* 420 */:Number.isFinite(A.until)?fill359(T416.bd.back,null,{D:mon359(A.until)}):''}];
    const spec={kind:'hw359',area:'Семья',build:()=>({rows,need:[],more:[],main:[T.later],foot:[T.none]})};
    return card359(spec,()=>show(T.win,fill359(T416.hw.winText,null,{W:where416(A)}),opts));
   }
  }
 }catch(e){console.error(e);}
 return B416.hwMenu359.apply(this,a);
};
if(B416.hwPick359)hwPick359=function(...a){
 try{if(on416()&&away416(t416()+1))return false;}catch(e){console.error(e);}
 return B416.hwPick359.apply(this,a);
};

// ---------- Годовщины и день рождения партнёра 359 ----------
if(B416.pdMenu359)pdMenu359=function(key,...r){
 let A=null,x=null;
 try{if(on416()){A=away416(t416());x=A?pdNow359().find(y=>y.key===key):null;}}catch(e){console.error(e);A=null;}
 if(!A||!x)return B416.pdMenu359.call(this,key,...r);
 const T=T359.pd,P=x.p,dl=fill359(x.kind==='pb'?T.party:T.dinner,P,{S:money(pdPrice359('dinner'))});
 const callOpt={label:T.call,hint:T.callHint,fn:()=>pdDo359(key,'call',0)};
 const oldCard=card359;
 card359=function(spec,fn){
  const b=spec&&spec.build;
  if(typeof b==='function')spec.build=function(...q){const o=b.apply(this,q);try{const m=(o.main||[]).map(l=>l===dl?T.call:l);o.main=[...new Set(m)];o.foot=(o.foot||[]).filter(l=>l!==dl&&!o.main.includes(l));}catch(e){}return o;};
  return oldCard.call(this,spec,fn);
 };
 try{
  return withShow359(t=>t===pdTitle359(x),(title,text,opts)=>{
   const list=opts.filter(o=>o&&o.label!==dl);
   if(!list.some(o=>o&&o.label===T.call)){const i=list.findIndex(o=>o&&o.label===T.skip);list.splice(i<0?list.length:i,0,callOpt);}
   return {text,opts:list};
  },()=>B416.pdMenu359.call(this,key,...r));
 }finally{card359=oldCard;}
};
if(B416.pdDo359)pdDo359=function(key,how,...r){
 try{if(on416()&&how==='dinner'&&away416(t416()))return false;}catch(e){console.error(e);}
 return B416.pdDo359.call(this,key,how,...r);
};

// ---------- «Праздник семьи» 359: месяц праздника, а вы не дома ----------
if(B416.mixMonth359)mixMonth359=function(z,...r){
 try{
  if(on416()&&z&&away416(t416())){
   const m=typeof mixPair359==='function'?mixPair359():null,X=m?z.mix?.[m.P.id]:null;
   if(X&&['mine','theirs','both'].includes(X.st)){
    const key=m.P.id+'|'+s.year;
    if(!z.hy[key]&&fin416(s.clock.month)===holM359(X.pc)){z.hy[key]=1;return;}
   }
  }
 }catch(e){console.error(e);}
 return B416.mixMonth359.call(this,z,...r);
};

// ---------- «Праздничный стол» 339 ----------
if(B416.openWin339)openWin339=function(q,...r){
 try{if(on416()&&q?.type==='hol339'&&away416(t416())&&typeof skip339==='function')return skip339(q);}catch(e){console.error(e);}
 return B416.openWin339.call(this,q,...r);
};

// ---------- Праздник своего ребёнка 361 ----------
// Пока вы не дома в месяц его дня рождения, ребёнок, который живёт с вами, — «не с вами»: позвонить или отправить подарок.
function withKid416(fn){
 let A=null;try{A=on416()?away416(t416()):null;}catch(e){A=null;}
 if(!A||typeof where361!=='function')return fn(null);
 const old=Z416.kid?null:where361;
 if(old)where361=function(p,...r){const w=old.call(this,p,...r);return w&&w.w==='home'?{w:'away416'}:w;};
 Z416.kid++;
 try{return fn(A);}finally{Z416.kid--;if(old)where361=old;}
}
if(B416.kidOpts361)kidOpts361=function(...a){return withKid416(()=>B416.kidOpts361.apply(this,a));};
if(B416.kidPick361)kidPick361=function(...a){return withKid416(()=>B416.kidPick361.apply(this,a));};
if(B416.kidMenu361)kidMenu361=function(...a){
 return withKid416(A=>{
  if(!A)return B416.kidMenu361.apply(this,a);
  const T=T361.kid,w0=T.winElse,l0=T.livesElse,W=where416(A);
  T.winElse=T416.kid.winText.replace('{W}',W);T.livesElse=T416.kid.lives.replace('{W}',W);
  try{return B416.kidMenu361.apply(this,a);}finally{T.winElse=w0;T.livesElse=l0;}
 });
};

// ---------- Решение героя 382 ----------
try{
 const K=typeof char382Kinds!=='undefined'?char382Kinds.birthday:null;
 if(K&&Array.isArray(K.opts)&&!K.opts.some(o=>String(o[0])===String(/^Отметить в части/)))
  K.opts.push([/^Отметить в части/,'yes social thrift',.85],[/^Позвонить домой/,'half family care',.9]);
}catch(e){console.error(e);}

// ---------- 2. Полоса «×» — та же бумага, что окно (fixes416.css) ----------
// Размер окна и сдвиг полосы — CSS-переменными на #modal: фон полосы совпадает с фоном окна. Только DOM, не s.
function modalVars416(){
 try{
  const m=document.getElementById('modal');if(!m||!m.open)return;
  const bar=m.querySelector(':scope>.modal-closebar38'),cs=getComputedStyle(m),R=m.getBoundingClientRect();
  const set=(k,v)=>{if(m.style.getPropertyValue(k)!==v)m.style.setProperty(k,v);};
  set('--mw416',Math.round(R.width)+'px');set('--mh416',Math.round(R.height)+'px');
  set('--pt416',(parseFloat(cs.paddingTop)||0)+'px');
  if(bar){const b=bar.getBoundingClientRect();set('--pl416',Math.round(b.left-R.left)+'px');}
 }catch(e){}
}
(function(){
 const go=()=>{
  const m=document.getElementById('modal');if(!m||typeof MutationObserver!=='function')return;
  let q=0;const later=()=>{if(q)return;q=1;requestAnimationFrame(()=>{q=0;modalVars416();});};
  new MutationObserver(later).observe(m,{childList:true,attributes:true,attributeFilter:['open','class']});
  window.addEventListener('resize',later);
  if(typeof ResizeObserver==='function')new ResizeObserver(later).observe(m);
 };
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',go);else go();
})();
