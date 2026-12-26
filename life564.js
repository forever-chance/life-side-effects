'use strict';
// 564 «Пожизненное и продолжение за заключённого» (числа и слова — life564-data.js, тест — tools/verify564_life.js).
// Продолжить жизнь (274) можно и за близкого, который отбывает пожизненный срок (custody145.life у людей мира):
//  1. Приговор без конца: дело суда 94 'prior274' с sentence {kind 'custody', starts, ends: starts + cfg564.endless,
//     life564: 1, served0 — сколько уже отсидел до этой истории}. ends — дальше любой жизни, поэтому все читатели срока
//     (courtCustody94, heroAway416 'jail', глава 560, работа, учёба, поездки, неделя) понимают его сами, освобождения 94
//     нет; там, где срок называют словами, — «пожизненный» (away0_416 — until null, courtMenu94 — строка срока).
//     Сам герой 512/513 пожизненного не получает (дела 512 ненасильственные, решение 560).
//  2. Список продолжения: строка была серой — теперь доступна, подсказка — что жизнь начнётся в колонии и что с
//     пересмотром. Первый месяц: запись «Пожизненный срок», съёмное или чужое жильё теряется (loseAddress42), быт
//     казённый (svcHome95). Глава 560 идёт как у всех, без УДО и колонии-поселения; раз в 30–48 месяцев одна из
//     сцен приходит снова (свидание, работа, сосед, курс, конфликт). Пересмотр — по закону страны (cfg564.rcc): через
//     y лет срока окно «Пересмотр срока», «отпустят — N%» = исход, отказ — снова через re лет; где y 0 — никогда.
//     Отпустили — срок кончается в следующем месяце, дальше «Первые месяцы на свободе» 560.
//  3. Итоги 309: свои факты и титулы, без «одного города» и работодателей, если жизнь прошла в колонии.
// Под navigator.webdriver без window.__life564On всё выключено. Отрисовка не пишет в s; Math.random игры не тратится
// (h2752, chance436); верхних let/var нет.
const B564={};
for(const k of ['autonomousMonth','custodyCase274','continueCandidatesFresh274','careNote274','transformLife274','svcHome95',
 'away0_416','courtMenu94','sceneOk560','at560','h560','chance560','openWin560','facts309'])B564[k]=typeof window[k]==='function'?window[k]:null;
const C564=cfg564,X564=T564;
const LIFE564='Пожизненный срок: продолжить за этого человека нельзя';

function wd564(){try{return typeof navigator!=='undefined'&&!!navigator.webdriver;}catch(e){return false;}}
function on564(){return !wd564()||!!window.__life564On;}
function t564(){return s?.clock?.ticks??0;}
function fin564(v,d=0){v=Number(v);return Number.isFinite(v)?v:d;}
function cl564(v,a,b){return Math.max(a,Math.min(b,v));}
function h564(k){return typeof h2752==='function'?h2752('564|'+k):.5;}
function fill564(t,o={}){
 return String(t??'').replace(/\{([A-Z])\}/g,(m,k)=>o[k]==null?m:String(o[k])).replace(/\[([^\[\]|]*)\|([^\[\]|]*)\]/g,(m,a,b)=>s?.gender==='f'?b:a);
}
function yw564(m){m=Math.max(1,Math.round(fin564(m)));if(m<12)return typeof mw560==='function'?mw560(m):m+' мес.';return typeof years==='function'?years(Math.floor(m/12)):Math.floor(m/12)+' лет';}
function rule564(cc){return C564.rcc[cc]||C564.rdef;}

// ======================= Срок =======================
// Пожизненное дело на тике t (S — жизнь; по умолчанию открытая).
function lifeCase564(t=t564(),S=s){
 for(const q of S?.justice91?.cases94||[]){const z=q?.sentence;if(z&&z.kind==='custody'&&z.life564&&!z.free564&&fin564(z.starts,1e9)<=t&&t<fin564(z.ends,-1))return q;}
 return null;
}
window.lifeCase564=lifeCase564;
function lifeNow564(t){return on564()&&!!s&&!s.dead&&!!lifeCase564(t);}
// Сколько месяцев отсижено к тику t (с тем, что было до этой истории).
function served564(q,t){const z=q?.sentence;return z?fin564(z.served0)+Math.max(0,t-fin564(z.starts)):0;}
// Правило пересмотра словами для человека или героя.
function ruleText564(cc,servedM){
 const R=rule564(cc);
 if(!(R.y>0))return X564.rule.no;
 const left=R.y*12-fin564(servedM);
 return left<=0?X564.rule.now:fill564(X564.rule.yes,{M:yw564(left)});
}

// 1. Дело 'prior274' для пожизненного срока близкого.
if(B564.custodyCase274)custodyCase274=function(R,...a){
 try{
  const term=R?.custody145;
  if(on564()&&term?.status==='serving'&&term.life&&typeof justiceRecord91==='function'&&typeof courtCases94==='function'){
   const T=t564(),served0=Math.max(0,T-fin564(term.hearing,T));
   justiceRecord91(courtCases94(),'case94',{incident:null,key:'prior274',status:'convicted',decided:T,
    sentence:{kind:'custody',starts:T,ends:T+C564.endless,life564:1,served0},witnesses:false,complaint:false,roll:0,fine:0,compensation:0,age:s.age,
    history:[{tick:T,status:'convicted',note:X564.caseNote}]});
   return true;
  }
 }catch(e){console.error(e);}
 return B564.custodyCase274.call(this,R,...a);
};
// 2. Список продолжения: пожизненный — доступен.
function lifer564(p){return !!(p&&p.custody145?.status==='serving'&&p.custody145.life&&p.alive!==false);}
if(B564.continueCandidatesFresh274)continueCandidatesFresh274=function(...a){
 const out=B564.continueCandidatesFresh274.apply(this,a);
 try{if(on564()&&Array.isArray(out))for(const c of out)if(c&&c.disabled===LIFE564&&lifer564(c.p)){c.disabled='';c.life564=1;}}catch(e){console.error(e);}
 return out;
};
// 564 по проверке: в первой записи новой жизни («История семьи продолжается», transformLife274 — Z560.tf) подсказка
// списка «новая жизнь начнётся в колонии» звучала бы из будущего — там «Сейчас в заключении, срок пожизненный».
function tf564(){try{return typeof Z560!=='undefined'&&Z560&&Z560.tf>0;}catch(e){return false;}}
if(B564.careNote274)careNote274=function(p,...a){
 const t=B564.careNote274.call(this,p,...a);
 try{
  if(on564()&&lifer564(p)){
   const served=t564()-fin564(p.custody145.hearing,t564());
   return tf564()?fill564(X564.tfCare,{N:yw564(Math.max(1,served))}):fill564(X564.cand,{R:ruleText564(p.country||s?.country,served)});
  }
 }catch(e){}
 return t;
};
// 564 по проверке: жильё на воле — сразу при продолжении, а не в первом месяце: иначе первый месяц брал аренду,
// а прогноз 27514, построенный до него, видел аренду и дальше (прогноз ≠ факт). Пара не живёт вместе с тем, кто
// отбывает срок. Первая запись говорит, что жилья нет, а не «Вы снимаете жильё».
function homeOut564(F){
 const prev=s;
 try{
  s=F;
  if(!on564()||!lifeCase564(t564(),F))return;
  for(const p of F.people||[])if(p&&p.cohabit)p.cohabit=false;
  if(!C564.house.includes(F.housing?.mode)||typeof loseAddress42!=='function')return;
  const head=F.log?.[0];
  const run=()=>loseAddress42(X564.home);
  typeof calm560==='function'?calm560('life564|home0|'+t564(),run):run();
  if(head&&Array.isArray(F.log)){const i=F.log.indexOf(head);if(i>0)F.log.splice(0,i);}
  const first=(F.log||[]).find(e=>e&&e.title==='История семьи продолжается');
  if(first)first.text=String(first.text||'').replace(/Вы (снимаете жильё|пока живёте у)[^.]*\.( (Ваш дом|Ваша квартира) в другом городе остаётся за вами: [^.]*\.)?/,m=>X564.homeFirst+(/(Ваш дом|Ваша квартира)/.test(m)?m.replace(/^[^.]*\./,''):''));
  F.life564={v:564,home0:t564()};
 }catch(e){console.error(e);}
 finally{s=prev;}
}
if(B564.transformLife274)transformLife274=function(F,O,...r){
 let out;
 try{out=B564.transformLife274.call(this,F,O,...r);}
 finally{try{if(F&&F!==O&&typeof F==='object')delete F.life564;}catch(e){}}
 try{if(F&&F!==O&&typeof F==='object')homeOut564(F);}catch(e){console.error(e);}
 return out;
};

// Где герой: на пожизненном — без «вернётся».
if(B564.away0_416)away0_416=function(t,...a){
 const r=B564.away0_416.call(this,t,...a);
 try{if(r&&r.why==='jail'&&on564()&&lifeCase564(Number.isFinite(t)?t:t564()))return {...r,until:null};}catch(e){}
 return r;
};
// Быт казённый.
if(B564.svcHome95)svcHome95=function(t,...a){
 const b=B564.svcHome95.call(this,t,...a);
 if(b)return b;
 try{return on564()&&!!s&&fin564(s.age)>=18&&!!lifeCase564(Number.isFinite(t)?t:t564());}catch(e){return false;}
};
// Карточка дела суда: «Срок: пожизненный» вместо тысяч месяцев.
if(B564.courtMenu94)courtMenu94=function(id,...a){
 const q=(s?.justice91?.cases94||[]).find(x=>x&&x.id===id);
 if(!on564()||!q?.sentence?.life564||q.sentence.free564)return B564.courtMenu94.call(this,id,...a);
 const keep=show;
 show=function(title,text,...r){show=keep;return keep.call(this,title,String(text??'').replace(/Осталось месяцев: \d+/,X564.court),...r);};
 try{return B564.courtMenu94.call(this,id,...a);}finally{if(show!==keep)show=keep;}
};

// ======================= Глава 560 у пожизненного =======================
function z564(){return s?.life564||null;}
function round564(){const z=z564(),q=lifeCase564();return on564()&&z&&q&&z.key===q.id?fin564(z.r):0;}
if(B564.sceneOk560)sceneOk560=function(z,k,T,...a){
 try{if(lifeNow564(T)&&C564.skip.includes(k))return false;}catch(e){}
 return B564.sceneOk560.call(this,z,k,T,...a);
};
if(B564.at560)at560=function(z,k,...a){
 try{if((C564.at[k]!=null||C564.skip.includes(k))&&lifeNow564(t564()))return C564.at[k]??0;}catch(e){}
 return B564.at560.call(this,z,k,...a);
};
// Повторная сцена — другие броски (новый сосед — новый человек, новая работа — новый ответ).
if(B564.h560)h560=function(k,...a){const r=round564();return B564.h560.call(this,r>0?k+'|r'+r:k,...a);};
if(B564.chance560)chance560=function(key,p,...a){const r=round564();return B564.chance560.call(this,r>0&&!/^review\|/.test(key)?key+'|r'+r:key,p,...a);};

function st564(q,T){
 let z=s.life564;
 if(!z||z.key!==q.id){
  const R=rule564(s.country),served=served564(q,T);
  const first=R.y>0?T+Math.max(1,R.y*12-served):-1;
  const h0=z&&!z.key&&z.home0!=null?z.home0:null;
  z=s.life564={v:564,key:q.id,t0:T,cc:s.country,next:first,n:0,r:0,again:-1,cy:{},home:h0!=null?h0:0,told:0};
 }
 return z;
}
function reviewP564(q){
 const P=typeof rd560==='function'?rd560():s.prison560,R=C564.review,k=fin564(rule564(s.country).k,0);
 const p=R.base+R.eff*fin564(P?.eff)+(P?.job?R.work:0)+(P?.courseDone||P?.study?.done?R.study:0)-R.viol*fin564(P?.viol);
 return Math.round(cl564(p*k,R.lo,R.hi)*100)/100;
}
function queued564(){return typeof queued560==='function'?queued560():(s.pending||[]).some(q=>q?.type==='prison560');}
function startMonth564(z,q,T){
 if(z.told)return;
 z.told=T;
 try{
  if(C564.house.includes(s.housing?.mode)&&typeof loseAddress42==='function'){
   const run=()=>loseAddress42(X564.home);
   typeof calm560==='function'?calm560('life564|home|'+q.id,run):run();
   z.home=T;
  }
 }catch(e){console.error(e);}
 if(typeof rec560==='function')rec560(X564.startT,fill564(X564.start,{R:ruleText564(s.country,served564(q,T))}),'life564');
}
// Годы идут: когда сцены главы пройдены, раз в 30–48 месяцев одна приходит снова.
function againMonth564(z,T){
 const P=s.prison560;if(!P||P.key!==z.key)return;
 const seenAll=(cfg560.order||[]).every(k=>P.seen&&P.seen[k]);
 if(!seenAll)return;
 const G=C564.again;
 if(z.again<0){z.again=T+G.gap[0]+Math.floor(h564('ag|'+z.key+'|'+z.r)*(G.gap[1]-G.gap[0]+1));return;}
 if(T<z.again)return;
 const k=G.order[fin564(z.r)%G.order.length];
 z.r=fin564(z.r)+1;z.cy[k]=fin564(z.cy[k])+1;
 // 564 по проверке: свидание считается в итогах, только если оно было (а не «Ждать» без гостей).
 if(k==='visit'&&['see','parcel'].includes(P.seen.visit))z.vis=fin564(z.vis)+1;
 delete P.seen[k];if(P.q)delete P.q[k];
 if(k==='work')P.job=null;
 z.again=T+G.gap[0]+Math.floor(h564('ag|'+z.key+'|'+z.r)*(G.gap[1]-G.gap[0]+1));
}
function reviewMonth564(z,q,T){
 if(!(z.next>0)||T<z.next)return false;
 if((s.pending||[]).length||queued564())return false;
 try{if(typeof sickNow92==='function'&&sickNow92())return false;}catch(e){}
 if(z.rq!=null&&T-z.rq<=C564.review.wait)return false;
 z.rq=T;
 s.pending.push({type:'prison560',k:'review',t:T,cs:q.id});
 return true;
}
function month564(){
 if(!on564()||!s||s.dead||!s.clock)return;
 const T=t564(),q=lifeCase564(T);
 if(!q)return;
 const z=st564(q,T);
 if(z.mt===T)return;
 z.mt=T;
 startMonth564(z,q,T);
 againMonth564(z,T);
 reviewMonth564(z,q,T);
}
if(B564.autonomousMonth)autonomousMonth=function(...a){
 const out=B564.autonomousMonth.apply(this,a);
 try{month564();}catch(e){window.__err564=String(e&&e.stack||e);console.error(e);}
 return out;
};

// Окно «Пересмотр срока» — через очередь prison560 (k 'review').
function reviewWin564(q){
 const z=z564(),C=lifeCase564();
 if(!z||!C||C.id!==q.cs||z.key!==q.cs||!(z.next>0)||t564()<z.next){if(typeof skip560==='function')return skip560();s.pending.shift();return;}
 const T=t564(),K=X564.review,R=rule564(s.country),n=fin564(z.n),re=Math.max(1,fin564(R.re,1))*12;
 const text=fill564(K.text,{N:yw564(served564(C,T))});
 const ok=()=>{z.n=n+1;z.free=T;C.sentence.free564=T;C.sentence.ends=Math.min(fin564(C.sentence.ends),T+1);s.mood=cl564(fin564(s.mood,50)+4,0,100);rec560(K.title,K.rOk,'life564');};
 const no=()=>{z.n=n+1;z.next=T+re;z.rq=null;s.mood=cl564(fin564(s.mood,50)-2,0,100);rec560(K.title,fill564(K.rNo,{M:yw564(re)}),'life564');};
 const opts=[
  opt560(K.apply,'review|'+q.cs+'|'+n,reviewP564(C),K.word,done560(q,yes=>yes?ok():no())),
  {label:K.skip,noTry351:true,fn:done560(q,()=>{z.next=T+re;z.rq=null;rec560(K.title,fill564(K.rSkip,{M:yw564(re)}),'life564');})}
 ];
 return card560(K.title,text,opts,1);
}
if(B564.openWin560)openWin560=function(q,...a){
 if(q&&q.k==='review')return reviewWin564(q);
 return B564.openWin560.call(this,q,...a);
};
if(B564.openWin560)window.openWin560=openWin560;

// ======================= 3. Итоги 309 =======================
if(B564.facts309)facts309=function(L,...rest){
 const out=B564.facts309.call(this,L,...rest);
 try{
  const H=L?.H,z0=H?.life564;
  if(!H||L.child||!Array.isArray(out)||!on564())return out;
  // 564 по проверке: жизнь кончилась до первого месяца срока (s.life564 ещё нет) — дело берётся само.
  const q=(H.justice91?.cases94||[]).find(x=>x&&(z0&&z0.key?x.id===z0.key:x.sentence?.life564));
  const z=z0&&z0.key?z0:{key:q?.id,n:0,cy:{}};
  if(!q?.sentence?.life564)return out;
  const freed=!!q.sentence.free564,end=freed?fin564(q.sentence.free564):fin564(H.clock?.ticks);
  const yrs=Math.max(1,Math.floor((fin564(q.sentence.served0)+Math.max(0,end-fin564(q.sentence.starts)))/12));
  const male=!!L.male,sx=t=>typeof f309sex==='function'?f309sex(t,male,male):t,cap=t=>typeof f309cap==='function'?f309cap(t):t;
  const Y=typeof f309yrs==='function'?f309yrs(yrs):yw564(yrs*12);
  const drop=new Set(freed?['prison560']:['prison560','oneCity','cities','jobs','tenure']);
  for(let i=out.length-1;i>=0;i--)if(drop.has(out[i]?.k))out.splice(i,1);
  const add=(k,v,score,text)=>out.push({k,v,score,text:cap(sx(text))});
  if(freed)add('life564r',yrs,2.2,fill564(X564.fact.freed,{N:Y}));
  else add('life564',yrs,2.4,fill564(X564.fact.died,{N:Y}));
  const denied=fin564(z.n)-(freed?1:0);
  if(denied>0)add('life564d',denied,1,fill564(X564.fact.denied,{X:denied}));
  const P=H.prison560;
  if(P&&P.key===z.key){
   const vis=fin564(z.vis)+(['see','parcel'].includes(P.seen?.visit)?1:0);
   if(vis>=C564.fact.visits)add('life564v',vis,1.05,fill564(X564.fact.visits,{X:vis}));
   const J=P.job&&typeof T560==='object'?T560.jobs?.[P.job]:null;
   if(J)add('life564w',1,.9,fill564(X564.fact.work,{P:J}));
  }
  out.sort((x,y)=>y.score-x.score||String(x.k).localeCompare(String(y.k)));
 }catch(e){console.error(e);}
 return out;
};
try{if(typeof finaleTitles309!=='undefined'&&Array.isArray(finaleTitles309))for(const x of [...X564.titles].reverse())if(!finaleTitles309.some(y=>y.f===x.f&&y.t===x.t))finaleTitles309.unshift(x);}catch(e){console.error(e);}
try{if(typeof cfg478==='object'&&cfg478&&Array.isArray(cfg478.key)&&!cfg478.key.includes('life564'))cfg478.key.push('life564');}catch(e){console.error(e);}
