'use strict';
// 275.96 «Сверка №17» — находки сверки по 340–344 (четыре проверяющих: сохранения, деньги и время, экран и тексты,
// длинные жизни) и жалоба владелицы о хронометраже полного метра. Числа и тексты — fixes27596-data.js. Точечные правки
// старых файлов помечены «275.96».
//
//  Деньги и сохранения.
//   1. 341/275.81: долг по алиментам, взыскание и долг второго родителя хранят страну (c.oc96) и при переезде героя
//      переводятся по курсу (в начале и в конце хода месяца, клика, relocateWithFamily, finishMove16). Запрет выезда
//      должнику — и на «Присоединиться к семье» / «Переехать к родителям» (relocateWithFamily взрослого героя).
//   2. 341: жильё, пришедшее наследством или долей 274, раздел не открывает (propsOf341); при продолжении 274 метки w341
//      прежнего героя снимаются (и в делах о наследстве).
//   3. 344: возврат долга в прогнозе после последнего платежа — 0 (lentAt344); отложенный после отката платёж приходит в
//      ближайший месяц, при продолжении 274 отложенное возвращается должнику; долг умершему — его наследнику (вы наследник
//      или наследников нет — долг закрыт); смерть героя с долгом близкому — кредитору его часть погашенного делом.
//   4. 343: прогноз практики видит назначенную службу 333; порог «занятость 15 ч» (owner283) в прогнозе — по прогону
//      клиентов sim343, как доход; с возрастом практика приносит меньше; на языковой программе офлайн-часов нет.
//   5. 341: взыскание после отката не застревает; авторские и аванс по наследству банк не видит; часов встреч по графику
//      нет, пока вы на службе, в больнице или в отъезде; пара начала заново — раздел жилья снимается.
//  Экран и тексты.
//   6. windows273: подпись главной кнопки и причина серой — сравнение с нормализованными пробелами (суммы с неразрывным
//      пробелом больше не уходят в «Подробнее» и не повторяются дважды).
//   7. «×» у «Просит в долг · Имя» убирает пункт; просьба после переезда истекает без напряжения.
//   8. Главные кнопки: «Дети и алименты» без долга, «Своя практика» без практики, «Цели» — «Чаще видеться»; в «Своей
//      практике» налог, больничный, пенсия и отмены — в «Подробнее».
//  Длинные жизни.
//   9. 340: юбилей и прощание того, с кем вы живёте, — без приглашения «в гости» и без новости «рассказали по телефону»;
//      «Как прошёл юбилей» — только о самой близкой родне и реже; в гостях — не ваши дети, которые живут с вами, и не тот,
//      кто вас привёл.
//  10. 344: записи о кредитной истории — общий промежуток и уровень держится несколько месяцев; штраф за просрочку
//      близкому и журнал — с пределом; ваша просрочка одному близкому мешает занять у другого; просить у вас в долг могут
//      не только шесть человек closeCircle.
//  11. 278.1: «Вернулся / вернулась» — ближняя родня (кровная до двух шагов, зять, невестка, свёкры, тёща и тесть),
//      остальные — по близости. 338: «… устал(а)» о том же человеке — не чаще раза в пять лет. 342: в гости не просится
//      тот, кому самому нужна помощь в быту.
//  12. Финал 309: своя практика от пяти лет — факт.
//  Жалоба владелицы: полный метр 327 в списке законченных работ и в карточке — 80–135 мин. (сценарий полного метра —
//  страницы); details60 в сохранении не меняется — показ берёт хронометраж по виду работы.
// Случайные числа игры не тратятся (h2752), отрисовка и окна не пишут.

const B27596={};
for(const k of ['advanceMonth','choose','relocateWithFamily','finishMove16','familyMoveWhy27569','propsOf341','transformLife274',
 'lentAt344','settleEstateDebts58','away343','main343','income343','hours343','visitHours341','askMonth344','decisionItems24',
 'serviceSched344','settleDebtService40','agree344','askCands344','month344','told340','guests340','jubEv340','offerOccasion54',
 'resolve340','rec338','queue338','visitCands342','workMeta60','kidsMenu341','practiceMenu343','goalsMenu296','facts309',
 'propMonth341','payDebt'])
 B27596[k]=typeof window[k]==='function'?window[k]:null;
const C96=cfg27596,T96=T27596;

// ---------- общее ----------
function fin96(v,d=0){v=Number(v);return Number.isFinite(v)?v:d;}
function h96(k){return typeof h2752==='function'?h2752('27596|'+k):.5;}
function t96(){return s?.clock?.ticks??0;}
function fx96(a,b){try{const v=typeof fxRate86==='function'?fxRate86(a,b||s.country):1;return Number.isFinite(v)&&v>0?v:1;}catch(e){return 1;}}
function norm96(x){return String(x??'').replace(/\s+/g,' ').trim();}
function st96(){return s.fix27596??={v:1};}
// Карточка 273: на один показ окна с подходящим заголовком поправить то, что строит nextCard273.build.
function cardPatch96(test,patch,run){
 const sh=show;
 const mine=function(t,x,opts,...r){
  if(test(String(t??''))){
   show=sh;
   try{
    if(typeof nextCard273!=='undefined'&&nextCard273&&typeof nextCard273.build==='function'){
     const b=nextCard273.build;
     nextCard273={...nextCard273,build:ctx=>{const c=b(ctx);try{if(c)patch(c,opts||[]);}catch(e){console.error(e);}return c;}};
    }
   }catch(e){console.error(e);}
  }
  return sh.call(this,t,x,opts,...r);
 };
 show=mine;
 try{return run();}finally{if(show===mine)show=sh;}
}
function mainFrom96(opts,skip){
 return (opts||[]).filter(o=>o&&!o.hidden&&!o.disabled&&typeof o.label==='string'&&!(skip||[]).includes(o.label)).map(o=>norm96(o.label));
}

// ======================= 1. Долги по алиментам — в валюте страны, где вы живёте =======================
// Дело 275.81 (и 341) копит долг деньгами страны, где герой жил в тот месяц. Метка oc96 — страна этих денег; при смене
// s.country всё переводится по курсу (как деньги на счёте при переезде).
function fxCases96(){
 try{
  const C=s?.div27581?.c;if(!C||!s.country)return;
  for(const id of Object.keys(C)){
   const c=C[id];if(!c||typeof c!=='object')continue;
   if(!c.oc96){const g=guessCc96(c);c.oc96=g||s.country;if(!g)continue;}
   if(c.oc96===s.country)continue;
   const k=fx96(c.oc96,s.country);
   for(const f of ['owed','owed341','exOwed','enfTot341'])if(Number.isFinite(c[f]))c[f]*=k;
   if(c.enf341&&typeof c.enf341==='object')for(const f of ['left','per'])if(Number.isFinite(c.enf341[f]))c.enf341[f]*=k;
   c.oc96=s.country;
  }
 }catch(e){console.error(e);}
}
// Сохранение до 275.96, где переезд уже был: страна долга — по истории проживания (path16().residenceHistory), если
// однозначно: на тике, с которого копится долг (начало взыскания, иначе дела), вы жили в одной стране, а после — ровно
// один переезд, в нынешнюю. Иначе — нынешняя страна (как было).
function guessCc96(c){
 try{
  const has=['owed','owed341','exOwed'].some(f=>fin96(c[f])>=.5)||fin96(c.enf341?.left)>=.5;if(!has)return null;
  const h=s?.path16?.residenceHistory;if(!Array.isArray(h)||!h.length)return null;
  const T0=c.enf341&&Number.isFinite(c.enf341.t0)?c.enf341.t0-1:Number.isFinite(c.t)?c.t:NaN;if(!Number.isFinite(T0))return null;
  const rows=h.filter(r=>r&&r.country&&Number.isFinite(r.from)).sort((a,b)=>a.from-b.from);
  let at=null;for(const r of rows)if(r.from<=T0)at=r.country;
  if(!at||at===s.country)return null;
  const seq=[at,...rows.filter(r=>r.from>T0).map(r=>r.country)].filter((x,i,a)=>i===0||x!==a[i-1]);
  return seq.length===2&&seq[1]===s.country?at:null;
 }catch(e){return null;}
}
function around96(name){
 const b=B27596[name];if(!b)return;
 window[name]=function(...a){fxCases96();try{return b.apply(this,a);}finally{fxCases96();}};
}
around96('advanceMonth');around96('choose');around96('finishMove16');
// Запрет выезда должнику (341) — и на переезд к семье (relocateWithFamily взрослого героя).
function ban96(country){
 try{return !!s&&s.age>=18&&!!country&&country!==s.country&&typeof banNow341==='function'&&banNow341();}catch(e){return false;}
}
if(B27596.relocateWithFamily)relocateWithFamily=function(country,...a){
 if(ban96(country)){try{if(typeof banToast341==='function')banToast341();}catch(e){}return false;}
 fxCases96();
 try{return B27596.relocateWithFamily.call(this,country,...a);}finally{fxCases96();}
};
// Окно «Предложение: страна» / «Переехать: страна?» (chapter.js, game.js — q.type 'move') — переезд за границу должнику
// серый с причиной (там s.country меняется прямо, мимо relocateWithFamily).
if(typeof resolvePending==='function'){
 const b=resolvePending;
 resolvePending=function(...a){
  const q=s?.pending?.[0];
  if(!q||q.type!=='move'||!ban96(q.country))return b.apply(this,a);
  const sh=show;
  const mine=function(t,x,opts,...r){
   show=sh;
   const why=typeof T341!=='undefined'?T341.banWhy:'';
   const o2=Array.isArray(opts)?opts.map(o=>o&&typeof o.label==='string'&&/^Переехать/.test(o.label)?{...o,disabled:true,why,hint:why}:o):opts;
   return sh.call(this,t,x,o2,...r);
  };
  show=mine;
  try{return b.apply(this,a);}finally{if(show===mine)show=sh;}
 };
}
if(B27596.familyMoveWhy27569)familyMoveWhy27569=function(q,...a){
 const w=B27596.familyMoveWhy27569.call(this,q,...a);
 if(w)return w;
 try{if(q&&ban96(q.country)&&typeof T341!=='undefined')return T341.banWhy;}catch(e){}
 return w;
};

// ======================= 2. Раздел жилья 341: наследство не делится =======================
if(B27596.propsOf341)propsOf341=function(id,...a){
 const list=B27596.propsOf341.call(this,id,...a);
 return Array.isArray(list)?list.filter(p=>p&&!p.familyRecord58&&!p.share274):list;
};
function unmark96(o,depth=0){
 if(!o||typeof o!=='object'||depth>5)return;
 if(Array.isArray(o)){for(const x of o)unmark96(x,depth+1);return;}
 if('w341' in o&&o.w341)o.w341=0;
 for(const k of Object.keys(o)){const v=o[k];if(v&&typeof v==='object')unmark96(v,depth+1);}
}
if(B27596.transformLife274)transformLife274=function(F,O,R,...rest){
 // 344: отложенный должником платёж (l.hold) возвращается в его кошелёк до переноса — s.money344 новой жизни нет; если
 // должник — новый герой, деньги идут через его кошелёк (F.cash = privateCash, оценка 275.45 сверху — не вдвойне).
 try{
  if(F&&F!==O)for(const l of O?.money344?.lent||[]){
   const v=fin96(l?.hold);if(l?.st!=='open'||!(v>0))continue;
   const p=(O.people||[]).find(x=>x&&x.id===l.pid);
   if(p&&p.alive!==false){p.privateCash=fin96(p.privateCash)+v*fx96(l.cc,p.country);l.hold=0;}
  }
 }catch(e){console.error(e);}
 const out=B27596.transformLife274.call(this,F,O,R,...rest);
 try{
  if(F&&F!==O){
   // Новый герой — новая пара: метки «куплено в браке» прежнего героя ему не принадлежат.
   for(const p of F.properties||[])if(p&&p.w341)p.w341=0;
   unmark96(F.estates58);
  }
 }catch(e){console.error(e);}
 return out;
};

// ======================= 3. Займы 344 =======================
// Приход на тике tick: после последнего платежа — ничего (по проверке 275.96, B P2-1: цикл кончался раньше tick и отдавал
// последний платёж для всех месяцев после).
if(B27596.lentAt344)lentAt344=function(l,tick){
 if(!l||l.st!=='open')return 0;
 const p=person344(l.pid);if(!p||p.alive===false)return 0;
 const h=fin344(l.holdT,-1);
 if(tick<h)return 0;
 if(tick===h)return fin344(l.hold)*fx344(l.cc);
 let left=Math.max(0,l.amt-fin344(l.got)-fin344(l.hold)),v=0,last=-1;
 for(let t=h+1;t<=tick&&left>.01;t++){
  const i=idx344(l,t);
  v=i>=0&&i<l.plan.length&&l.plan[i]==='1'?Math.min(l.pay,left):0;
  left-=v;last=t;
 }
 return (last===tick?v:0)*fx344(l.cc);
};
// Смерть героя с долгом близкому: дело о наследстве гасит долги — кредитору его часть погашенного (как 341 бывшему).
if(B27596.settleEstateDebts58)settleEstateDebts58=function(q,...a){
 const list=q&&!q.debtsSettled&&q.person==='player'?(s.debts||[]).filter(d=>d&&d.type==='friend'&&d.personId&&fin96(d.balance)>0).map(d=>({d,bal:fin96(d.balance)})):[];
 const out=B27596.settleEstateDebts58.call(this,q,...a);
 try{
  const tot=fin96(q?.debtTotal),k=tot>0?Math.min(1,fin96(q.debtPaid)/tot):0;
  if(k>0)for(const x of list){const E=(s.people||[]).find(p=>p.id===x.d.personId);if(E&&E.alive!==false)E.privateCash=fin96(E.privateCash)+x.bal*k*fx96(x.d.country||q.country,E.country);}
 }catch(e){console.error(e);}
 return out;
};
// Долг человеку, которого больше нет: платежи идут его наследнику (близкий по делу estates58); наследник — вы или никого
// — долг закрыт. Раньше платёж ложился в кошелёк умершего и пропадал.
function heir96(id){
 try{
  if(typeof heirs58!=='function')return null;
  const rows=(typeof calm282==='function'?calm282(()=>heirs58(id)):heirs58(id))||[];
  rows.sort((a,b)=>fin96(b.share)-fin96(a.share));
  for(const r of rows){if(r.person==='player'||r.person==='community')return r.person;const p=(s.people||[]).find(x=>x.id===r.person);if(p&&p.alive!==false)return p.id;}
 }catch(e){console.error(e);}
 return null;
}
function deadCreditors96(){
 for(const d of s.debts||[]){
  if(!d||d.type!=='friend'||!d.personId||!(fin96(d.balance)>.01))continue;
  const p=(s.people||[]).find(x=>x.id===d.personId);
  if(!p||p.alive!==false)continue;
  const h=heir96(p.id);
  if(h&&h!=='player'&&h!=='community'){d.heir96??=d.personId;d.personId=h;continue;}
  const left=fin96(d.balance)*fx96(d.country);
  d.balance=0;d.closed96=t96();
  if(d.repayment35)d.repayment35.status='closed';
  try{if(typeof rec344==='function')rec344(T96.deadDebt,{N:p,S:money344(left)});}catch(e){console.error(e);}
 }
}
// Журнал просрочек: на один долг — не больше keep записей (давний долг не вытесняет банковские просрочки).
function capLate96(){
 const st=s?.money344;if(!st||!Array.isArray(st.late))return;
 const by=new Map();
 for(let i=st.late.length-1;i>=0;i--){
  const e=st.late[i];if(!e||e.k!=='friend'||!e.id)continue;
  const n=(by.get(e.id)||0)+1;by.set(e.id,n);
  if(n>C96.late.keep)st.late.splice(i,1);
 }
}
if(B27596.settleDebtService40)settleDebtService40=function(...a){
 try{if(s&&s.clock&&s.age>=18)deadCreditors96();}catch(e){console.error(e);}
 const out=B27596.settleDebtService40.apply(this,a);
 try{capLate96();}catch(e){console.error(e);}
 return out;
};
// Ваша просрочка близкому: доверие и напряжение — за первые cap пропусков одного долга (дальше запись не пишется и
// отношения не портятся каждый месяц без предела).
if(B27596.serviceSched344)serviceSched344=function(){
 const T=t344();
 for(const d of (typeof activeDebts==='function'?activeDebts():[]).filter(sched344)){
  const due=schedDue344(d,T)*debtRatio(d);
  if(!(due>0))continue;
  const paid=fin344(payDebt(d,due,'scheduled344'));
  if(Number.isFinite(s.clock.receiptFinance))s.clock.receiptFinance-=paid;
  d.sched344.next=T+1;
  if(paid+.01<due){
   d.missed=(d.missed||0)+1;
   const p=person344(d.personId);
   if(p&&p.alive!==false&&d.missed<=C96.late.cap)rel344(p,{trust:C344.loan.heroLate.trust,strain:C344.loan.heroLate.strain},'money');
   if(on344()&&[1,3,6].includes(d.missed)&&p)rec344(T344.rec.heroLate,{N:p,S:money344(due-paid)});
  }
 }
};
// Согласится ли одолжить: ваша просрочка другому человеку — мешает (как просрочка ему самому, но слабее).
function otherLate96(p){
 const T=t344(),who=new Set();
 for(const e of s?.money344?.late||[])if(e&&e.k==='friend'&&e.pid&&e.pid!==p.id&&T-e.t<=C344.credit.keep)who.add(e.pid);
 for(const d of s.debts||[])if(d&&d.type==='friend'&&d.personId&&d.personId!==p.id&&fin96(d.balance)>.01&&T>=fin96(d.due,Infinity))who.add(d.personId);
 return who.size;
}
if(B27596.agree344)agree344=function(p,amount,...a){
 const o=B27596.agree344.call(this,p,amount,...a);
 try{
  const n=o&&p?otherLate96(p):0;if(!n)return o;
  const O=C344.loan.odds,v=-Math.min(O.lateMax,O.late*n);
  o.parts.other96=v;
  const p0=Object.values(o.parts).reduce((x,y)=>x+y,O.base);
  o.p=Math.round(cl344(p0,O.lo,O.hi)*100)/100;
 }catch(e){console.error(e);}
 return o;
};
try{if(typeof T344!=='undefined'&&T344.askCard?.why)T344.askCard.why.other96=T96.whyOther;}catch(e){}
// Кто может попросить у вас в долг: родня по древу, друзья и близкие (а не шесть человек closeCircle — там партнёр под
// одной крышей, дети и родители, у которых живёте, и кому просить не о чем).
if(B27596.askCands344)askCands344=function(){
 const R=C344.loan.ask,T=t344(),st=rd344();
 const kin=p=>{try{return typeof kinTree27590==='function'?!!kinTree27590(p):false;}catch(e){return false;}};
 const arch=p=>{try{return typeof archived27527==='function'&&archived27527(p);}catch(e){return false;}};
 const list=(s.people||[]).filter(p=>p&&p.id!=='player'&&p.alive!==false&&fin96(p.age)>=18&&fin344(p.inner?.trust)>=R.trust&&
  (kin(p)||p.role==='Друг'||fin96(p.bond)>=C96.ask.bond)&&!arch(p));
 return list.filter(p=>{
  if(T-fin344(st?.asked?.[p.id],-999)<R.again)return false;
  let I=0,N=1;try{const x=income308(p);I=fin344(x.I);N=Math.max(1e-9,fin344(x.N,1));}catch(e){return false;}
  const short=fin344(p.privateCash)<R.need*N||I<R.lowInc*N;
  return short&&!loanWhy344('player',p,askAmt344(p));
 });
};
// Просьба, на которую нельзя было ответить (вы переехали в другую страну), истекает без обиды.
if(B27596.askMonth344)askMonth344=function(st,T,...a){
 try{const q=st?.req;if(q&&q.st==='open'&&(q.cc||s.country)!==s.country)q.st='gone';}catch(e){console.error(e);}
 return B27596.askMonth344.call(this,st,T,...a);
};
// «×» у «Просит в долг · Имя» — тихий отказ: просьба снята, без записи и без напряжения (раньше «×» прятал пункт на три
// месяца, просьба истекала через два — с обидой).
if(typeof dismissKind59==='function'){
 const b=dismissKind59;
 dismissKind59=function(ref,...a){return ref?.kind==='loan344'?(decisionActive24(ref)?'decline':null):b.call(this,ref,...a);};
}
if(typeof quickDismiss59==='function'){
 const b=quickDismiss59;
 quickDismiss59=function(kind,id,...a){
  if(kind!=='loan344')return b.call(this,kind,id,...a);
  const q=s?.money344?.req;
  if(!q||q.id!==id||q.st!=='open')return false;
  q.st='quiet96';
  try{save();render();}catch(e){}
  return true;
 };
}
// Кредитная история: общий промежуток для всех трёх записей и новый уровень должен продержаться hold месяцев подряд —
// тогда о нём запись (сравнение — с уровнем, о котором уже рассказали, а не с прошлым месяцем).
if(B27596.month344)month344=function(){
 if(!on344()||!s||s.dead||!s.clock)return;
 const T=t344();
 const st=st344();
 if(st.mt===T)return;st.mt=T;
 if(st.init==null){
  st.late.push(...old344(T));
  st.init=T;st.lv=s.age>=18?credit344(s.country).level:null;st.cc=s.country;
  return;
 }
 if(s.age<18)return;
 const lv=credit344(s.country).level;
 const R={good:0,some:1,none:0,bad:2},gap=C344.credit.recGap;
 st.rt??={};
 if(st.cc!==s.country||st.lv96==null)st.lv96=st.cc===s.country&&st.lv?st.lv:lv;
 if(st.lvC96===lv)st.nC96=fin96(st.nC96)+1;else{st.lvC96=lv;st.nC96=1;}
 if(R[lv]!==R[st.lv96]&&st.nC96>=C96.credit.hold){
  const last=Math.max(fin96(st.rt.bad,-999),fin96(st.rt.better,-999),fin96(st.rt.good,-999),fin96(st.rt.any96,-999));
  const up=R[lv]<R[st.lv96],key=lv==='bad'?'bad':up?(lv==='some'?'better':'good'):null;
  if(!key)st.lv96=lv;
  else if(T-last>=gap&&rec344(T344.rec[key],{},true)){st.rt[key]=T;st.rt.any96=T;st.lv96=lv;}
 }
 st.lv=lv;st.cc=s.country;
 askMonth344(st,T);
};

// ======================= 4. Своя практика 343 =======================
// Служба 333 по плану (повестка уже есть) — в прогнозе тоже служба: клиентов в эти месяцы нет.
if(B27596.away343)away343=function(c,t,...a){
 try{if(typeof full333svc==='function'&&full333svc(t))return 0;}catch(e){}
 return B27596.away343.call(this,c,t,...a);
};
// Занятость от 15 ч с клиентами — на тике расчёта по прогону клиентов (как доход), а не по нынешним клиентам.
const main96=new Map();
if(B27596.main343)main343=function(){
 const c=cur343();
 if(ign343||!c||!on343())return false;
 const t=t343();
 if(t>c.t+1){
  const key=[t,c.pid,c.t0,c.t,c.n,c.h,c.rep,c.price,c.plat?1:0,c.boost?.t??'',c.boost?.until??'',s.country,typeof city343==='function'?city343():''].join('|');
  if(!main96.has(key)){if(!main96.size)queueMicrotask(()=>main96.clear()); /* память — на одно вычисление (прогноз): клик между вычислениями её сбрасывает */let v=false;try{const y=sim343(c,t);v=place343(y)==='ok'&&clientHours343(y)>=C343.main-1e-9;}catch(e){v=false;}main96.set(key,v);}
  return main96.get(key);
 }
 return place343(c)==='ok'&&clientHours343(c)>=C343.main-1e-9;
};
// С возрастом своя практика приносит меньше (меньше сил и клиентов): физическая работа — раньше.
function ageK96(c){
 const A=C96.age,phys=!!P343[c?.pid]?.phys,a=fin96(s?.age);
 const from=phys?A.phys:A.other,k=phys?A.physK:A.otherK;
 return a<=from?1:Math.max(A.floor,1-k*(a-from));
}
if(B27596.income343)income343=function(c,t,...a){
 const v=B27596.income343.call(this,c,t,...a);
 if(!(v>0))return v;
 const k=ageK96(c),r=v*k;
 return r>=.5?r:0;
};
// На языковой программе офлайн-клиентов нет — и часов в неделе тоже.
if(B27596.hours343)hours343=function(...a){
 const h=B27596.hours343.apply(this,a);
 try{
  if(h>0){
   const c=cur343();let at='home';
   try{if(typeof heroAt278==='function')at=heroAt278()?.at||'home';}catch(e){}
   if(at==='lang'&&!online343(c))return 0;
  }
 }catch(e){console.error(e);}
 return h;
};

// ======================= 5. Алименты и раздел 341 =======================
// Пропуск больше срока взыскания (откат на прежнюю сборку): t0 в прошлом, остаток «по графику» — 0, и взыскание стояло
// навсегда. Перед расчётом месяца t0 — не раньше нынешнего месяца. 344: отложенный должником платёж после отката —
// приходит в этот месяц.
function stale96(){
 const T=t96();
 const C=s?.div27581?.c;
 if(C)for(const id of Object.keys(C)){const e=C[id]?.enf341;if(e&&Number.isFinite(e.t0)&&e.t0<T)e.t0=T;}
 for(const l of s?.money344?.lent||[]){
  if(l&&l.st==='open'&&fin96(l.hold)>0&&Number.isFinite(l.holdT)&&l.holdT>=0&&l.holdT<T)l.holdT=T;
 }
}
if(typeof lifestyleBase282==='object'&&lifestyleBase282&&typeof lifestyleBase282.monthlyFinance==='function'){
 const b=lifestyleBase282.monthlyFinance;
 lifestyleBase282.monthlyFinance=function(...a){try{if(s&&!s.dead)stale96();}catch(e){console.error(e);}return b.apply(this,a);};
}
// Встречи по графику — не на службе, не в больнице и не в отъезде: часов в неделе нет.
if(B27596.visitHours341)visitHours341=function(...a){
 try{if(typeof heroAway341==='function'&&heroAway341())return 0;}catch(e){}
 return B27596.visitHours341.apply(this,a);
};
// Пара начала заново после раздела (275.84 «Начать заново»: p.rom27584.back «да» позже начала раздела): раздел жилья
// снимается — суд не назначит выплату нынешнему партнёру. «Развестись» с той же парой (брак снят, пара осталась) — раздел
// идёт, как в 341.
if(B27596.propMonth341)propMonth341=function(...a){
 try{
  const Z=s?.div341?.p;
  if(Z)for(const id of Object.keys(Z)){
   const z=Z[id];if(!z||z.st!=='open')continue;
   const E=(s.people||[]).find(p=>p.id===id);
   const b=E?.rom27584?.back;
   if(E&&E.alive!==false&&E.role==='Партнер'&&b&&b.ans==='yes'&&fin96(b.t,-1)>=fin96(z.t)){z.st='over';z.how='back96';}
  }
 }catch(e){console.error(e);}
 return B27596.propMonth341.apply(this,a);
};

// ======================= 6–8. Окна =======================
// «Дети и алименты» без долга: главные — варианты графика (иначе на карточке ни одной кнопки).
if(B27596.kidsMenu341)kidsMenu341=function(...a){
 const close=typeof T341!=='undefined'?T341.close:'';
 const pre=typeof T341!=='undefined'?String(T341.kidsTitle).split('{')[0]:'\u0000';
 return cardPatch96(t=>t.startsWith(pre),(card,opts)=>{
  if(card.main?.length)return;
  card.main=mainFrom96(opts,[close]).slice(0,2);
 },()=>B27596.kidsMenu341.apply(this,a));
};
// «Своя практика» без практики: главные — первые две профессии, которые можно начать. С практикой: строки «Налог»,
// «Больничный и отпуск», «Пенсия», «Отмены» — в «Подробнее», «Рассказать знакомым» без новых клиентов — честно.
if(B27596.practiceMenu343)practiceMenu343=function(...a){
 const T=T343;
 return cardPatch96(t=>t===T.title,(card,opts)=>{
  if(!cur343()&&!card.main?.length)card.main=mainFrom96(opts,[T.btnDone]).slice(0,2);
  const move=[T.rowTax,T.rowSick,T.rowPension,T.rowCancel];
  if(cur343()&&Array.isArray(card.rows)){
   const out=card.rows.filter(r=>r&&move.includes(r.label));
   if(out.length){
    card.rows=card.rows.filter(r=>!(r&&move.includes(r.label)));
    card.more=[...(card.more||[]),{title:'Налог, больничный, пенсия',text:out.map(r=>r.label+': '+r.value).join('\n')}];
   }
  }
  for(const o of opts){
   if(o&&o.label===T.btnBoost&&!o.disabled&&/около 0 /.test(String(o.hint||''))){
    let n=0;try{n=friends343();}catch(e){}
    o.hint=fill343(T96.boostZero,{N:n});
   }
  }
 },()=>B27596.practiceMenu343.apply(this,a));
};
// «Цели»: «Поставить свою цель · Чаще видеться» — главной, пока главных меньше двух (как «Накопить сумму» 314).
if(B27596.goalsMenu296)goalsMenu296=function(...a){
 const label=typeof T342!=='undefined'?T342.see?.open:null;
 return cardPatch96(t=>typeof goalLines296!=='undefined'&&t===goalLines296.window,(card,opts)=>{
  if(!label)return;
  const o=opts.find(o=>o&&o.label===label);
  if(!o||o.disabled||o.hidden)return;
  card.main=Array.isArray(card.main)?card.main:[];
  if(card.main.length<2&&!card.main.includes(norm96(label)))card.main.push(norm96(label));
 },()=>B27596.goalsMenu296.apply(this,a));
};

// Окно пожертвований 275.82 (после is273 рисуется карточкой): главные — разовая средняя сумма и ежемесячная (или
// «Остановить»), фонд — в «Что поменять»; остальные суммы — в «Подробнее».
if(typeof charityMenu27582==='function'){
 const b=charityMenu27582;
 charityMenu27582=function(...a){
  const T=typeof T27582!=='undefined'?T27582:null;
  if(!T)return b.apply(this,a);
  const pre=String(T.cFund).split('{')[0],mon=String(T.cMonthly).split('{')[0],stop=String(T.cStop).split('{')[0];
  return cardPatch96(t=>t===T.cTitle,(card,opts)=>{
   const lab=opts.filter(o=>o&&!o.hidden&&typeof o.label==='string');
   const f=lab.find(o=>o.label.startsWith(pre));
   if(f)card.settings=[...(card.settings||[]),norm96(f.label)];
   const m=lab.find(o=>!o.disabled&&o.label.startsWith(stop))||lab.find(o=>!o.disabled&&o.label.startsWith(mon));
   card.main=(card.main||[]).map(norm96);
   if(m&&card.main.length<2)card.main.push(norm96(m.label));
  },()=>b.apply(this,a));
 };
}

// ======================= 9. События семьи 340 =======================
// Вы живёте с этим человеком (у родителей, у хозяина жилья, партнёр под одной крышей).
function home96(p){
 if(!p||!s)return false;
 try{
  const h=s.housing;
  if(h&&h.occupant===p.id&&['parents','host'].includes(h.mode))return true;
  // Второй родитель под той же крышей — супруг хозяина жилья (homeWith303 у героя «у родителей» смотрит город: так
  // «вместе» и родитель, который живёт отдельно в том же городе).
  if(h&&h.mode==='parents'&&h.active!==false&&h.occupant&&p.alive!==false&&typeof spouse58==='function'){
   const sp=spouse58(h.occupant);
   const sep=[s.family17?.separation132?.otherParentId,s.family17?.childhood131?.otherParentId];
   if(sp===p.id&&!sep.includes(p.id))return true;
  }
  if(p.role==='Партнер'&&p.alive!==false&&(p.cohabit||typeof livesWith75==='function'&&livesWith75(p)))return true;
 }catch(e){}
 return false;
}
let noInv96=null;
if(B27596.offerOccasion54)offerOccasion54=function(p,...a){
 if(noInv96&&p&&p.id===noInv96)return null;
 return B27596.offerOccasion54.call(this,p,...a);
};
// Юбилей того, с кем живёте: приглашения «в гости» нет — вы и так дома.
if(B27596.jubEv340)jubEv340=function(p,T,...a){
 if(!home96(p))return B27596.jubEv340.call(this,p,T,...a);
 noInv96=p.id;
 try{return B27596.jubEv340.call(this,p,T,...a);}finally{noInv96=null;}
};
try{if(typeof fam340T!=='undefined'&&fam340T.you)fam340T.you.home96=T96.youHome;}catch(e){}
// Самая близкая родня для новости о юбилее: родители, братья и сёстры, бабушки и дедушки, свои дети.
function nearKin96(D){
 try{
  const r=typeof kinRelation2757==='function'?kinRelation2757(D):null;
  if(r&&r.kind==='blood')return r.u+r.d<=2&&!(r.u===0&&r.d===2);
  if(r)return false;
 }catch(e){}
 return ['Мать','Отец','Брат','Сестра','Бабушка','Дедушка','Ребенок'].includes(D?.role);
}
if(B27596.told340)told340=function(z,e,q,esc,T,...a){
 try{
  const D=(s.people||[]).find(p=>p.id===e?.who);
  if(D&&e.hero!=='child'&&(home96(D)||e.host&&home96((s.people||[]).find(p=>p.id===e.host)))){if(e.k==='jub')e.hero='home96';return;}
  if(e&&e.k==='jub'&&e.hero!=='child'){
   const st=st96();
   if(!nearKin96(D))return;
   if(T-fin96(st.jn,-999)<C96.jub.gap)return;
   if(h96('jub|'+e.id)>=C96.jub.p)return;
   const n0=z?.nm;
   const out=B27596.told340.call(this,z,e,q,esc,T,...a);
   if(z?.nm===T&&n0!==T)st.jn=T;
   return out;
  }
 }catch(err){console.error(err);}
 return B27596.told340.call(this,z,e,q,esc,T,...a);
};
// В гостях — не ваши дети до 18, которые живут с вами (если вас не было), и не тот, кто вас привёл (он назван отдельно).
if(B27596.guests340)guests340=function(ev,T,...a){
 const list=B27596.guests340.call(this,ev,T,...a);
 try{
  if(!Array.isArray(list))return list;
  const absent=ev&&!['child','came','own'].includes(ev.hero);
  return list.filter(id=>{
   if(ev&&(id===ev.esc||id===ev.esc0))return false;
   if(!absent)return true;
   const p=(s.people||[]).find(x=>x.id===id);
   if(!p||!(fin96(p.age)<18))return true;
   let mine=false;try{mine=typeof ownChild53==='function'?ownChild53(p):p.role==='Ребенок';}catch(e){mine=p.role==='Ребенок';}
   if(!mine)return true;
   let city='';try{city=typeof personCity62==='function'?personCity62(p):p.city18;}catch(e){city=p.city18;}
   return !(p.country===s.country&&(!city||city===(typeof residenceCity==='function'?residenceCity():'')));
  });
 }catch(e){console.error(e);return list;}
};

// ======================= 10–11. Возвращения 278.1, усталость 338, гости 342 =======================
// «Вернулся / вернулась» (только записи 278.1, close2781) — ближняя родня; дальняя (двоюродные, их пары, мужья племянниц)
// — только по близости. Общая проверка «родня» kin2781 (кто возьмёт ребёнка, у кого остаться) не сужается.
function near2781_96(p){
 let r=null;try{r=typeof kinRelation2757==='function'?kinRelation2757(p):null;}catch(e){r=null;}
 if(r){
  if(r.kind==='blood')return r.u+r.d<=2;
  if(r.kind==='partner')return r.status!=='former';
  return /^(Зять|Невестка|Отчим|Мачеха|Свекровь|Свёкор|Тёща|Тесть|Падчерица|Пасынок)$/.test(String(r.label||''));
 }
 return ['Мать','Отец','Брат','Сестра','Ребенок','Бабушка','Дедушка','Внук','Внучка'].includes(p.role);
}
if(typeof close2781==='function'){
 B27596.close2781=close2781;
 close2781=function(p,...a){
  if(!p||p.alive===false)return false;
  if(p.role==='Партнер'||near2781_96(p))return true;
  return fin96(p.bond)>=C2781.bond;
 };
}
// «… устал(а)» о том же человеке — не чаще раза в пять лет (сама усталость и меньше часов — как были).
function tiredOk96(p){
 const st=s?.fix27596?.tired?.[p?.id];
 return !(Number.isFinite(st)&&t96()-st<C96.tired.gap);
}
if(B27596.rec338)rec338=function(key,o={},...a){
 if(key==='tired'&&o?.p){if(!tiredOk96(o.p))return false;const z=st96();z.tired??={};z.tired[o.p.id]=t96();}
 return B27596.rec338.call(this,key,o,...a);
};
if(B27596.queue338)queue338=function(kind,t,o={},...a){
 if(kind==='tired'&&o?.n){const st=s?.fix27596?.tired?.[o.n];if(Number.isFinite(st)&&st!==t96())return false;}
 return B27596.queue338.call(this,kind,t,o,...a);
};
// В гости не просится тот, кому самому нужна помощь в быту.
if(B27596.visitCands342)visitCands342=function(...a){
 const list=B27596.visitCands342.apply(this,a);
 try{return Array.isArray(list)?list.filter(p=>!(fin96(p.aging58?.need)>0||fin96(p.aging58?.gross338)>0)):list;}catch(e){return list;}
};

// ======================= 12. Финал 309: своя практика =======================
if(B27596.facts309)facts309=function(L,...rest){
 const out=B27596.facts309.call(this,L,...rest);
 try{
  const H=L?.H,z=H?.practice343;
  if(z&&!L.child&&Array.isArray(out)){
   const rows=[...(z.past||[]),...(z.cur?[{pid:z.cur.pid,m:z.cur.m}]:[])];
   const by={};for(const r of rows)if(r?.pid)by[r.pid]=(by[r.pid]||0)+fin96(r.m);
   const m=Object.values(by).reduce((a,b)=>a+b,0);
   if(m>=C96.prac.years*12){
    const ids=Object.keys(by).sort((a,b)=>by[b]-by[a]);
    const name=id=>{try{return String((typeof profession16==='function'?profession16(id):null)?.title||id).toLowerCase();}catch(e){return id;}};
    const Y=typeof years==='function'?years(Math.round(m/12)):Math.round(m/12)+' лет';
    const P=ids.slice(0,2).map(name).join(', ');
    const cap=x=>typeof f309cap==='function'?f309cap(x):x.charAt(0).toUpperCase()+x.slice(1);
    out.push({k:'practice96',v:Math.round(m/12),score:1+Math.min(1,m/240),text:cap((ids.length>1?T96.factMore:T96.fact).replace('{Y}',Y).replace('{P}',P))});
    out.sort((a,b)=>b.score-a.score||String(a.k).localeCompare(String(b.k)));
   }
  }
 }catch(e){console.error(e);}
 return out;
};

// ======================= Жалоба владелицы: хронометраж полного метра =======================
// workMeta60 считал «3–20 мин.» для любого кино, details60 лежит в сохранении — показ берёт хронометраж по виду работы
// (копией, хранимое не меняется).
function fullFilm96(w){
 if(!w||w.track!=='cinema')return '';
 if(w.kind327==='script')return 'script';
 if(w.kind327)return '';
 if(/Сериал · эпизод|эпизод сериала/i.test(String(w.title||'')))return '';
 const full=!!w.v327||w.story189?.format==='full'||/полнометраж|полный метр/i.test(String(w.title||''))||w.kind==='paid'&&fin96(w.level184)>=3;
 if(!full)return '';
 // Сценарий полного метра (и до 327: сценарист, формат full) — страницы.
 if(w.specialty184==='screenplay'&&!w.v327)return 'script';
 return 'full';
}
function filmExtent96(w){
 const k=fullFilm96(w);if(!k)return '';
 const hv=key=>{try{return typeof visualHash49==='function'?visualHash49(w.id+':'+key):h96(w.id+'|'+key);}catch(e){return .5;}};
 if(k==='script'){const [a,b]=C96.film.pages;return (a+Math.floor(hv('pages96')*(b-a+1)))+' страниц';}
 return (C96.film.min+Math.floor(hv('min96')*(C96.film.max-C96.film.min+1)))+' мин.';
}
if(B27596.workMeta60)workMeta60=function(w,...a){
 const m=B27596.workMeta60.call(this,w,...a);
 try{const x=m?filmExtent96(w):'';if(x&&m.extent!==x)return {...m,extent:x};}catch(e){console.error(e);}
 return m;
};
