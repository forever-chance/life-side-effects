'use strict';
// 312 «Своё дело: закрытия как в жизни и их след» (docs/plans/jobs/plan-0212.md, раздел F; данные — biz312-data.js).
// 1. Страна: множитель bizMult312(cc) = ln(s5)/ln(0,73) (не меньше 1). События 266 «конкурент» и «продажа помещения» —
//    своим добором: после месяца 266 тот же шанс × (множитель − 1) по h2752 (случайные числа игры не тратятся, бросок
//    266 не меняется — нигде не реже, чем до 312); уход сотрудника — как был. Первый год (ramp 263) — с biz312Cfg.ramp
//    (сейчас 0 — как до 312). Экономика вида (профили 272.1) не тронута.
// 2. «Удар» 312: улицу перекопали, район опустел, ушёл крупный заказчик, всё подорожало, авария, злой отзыв — по виду
//    дела (off/only, свои тексты v). Последствие сразу (модификатор спроса или накладных, у аварии — ремонт в этом
//    месяце), окно — только ваш ответ (как 266): заплатить и смягчить или переждать; при управляющем 277c — без окна,
//    как вы решали прошлый удар (иначе «ничего не делать»). Шанс — rate × множитель × k (калибровка стендом), не больше
//    pMax; тяжесть × сила^sev. Выбор, вид и тяжесть — h2752.
// 3. Честная причина: «Дело может закрыться», «Дело в минусе» и запись о закрытии — «главное — спрос, конкурент,
//    аренда, удар или долг» (cause312).
// 4. След закрытия: долг дела (ваша доля, если есть совладелец) — ваш счёт bill32 'business312' с рассрочкой; так же при
//    «Закрыть самому» и при продаже, если цена не покрывает долг. Прогноз до закрытия по сроку видит будущий платёж
//    (строка «Долг дела (если закроется)»). Запись в истории работ closedBiz (перерыв 299 — от закрытия); по сроку —
//    фоновый поиск работы сам (searchOn305). Настроение −10 за три месяца (продажа под угрозой — −5), за месяц — одно.
// Отрисовка ничего не пишет.

function bizMult312(cc){
 const r=typeof biz312Country!=='undefined'?biz312Country[cc]:null,C=biz312Cfg;
 if(!r||!(r.s5>0&&r.s5<1))return 1;
 return Math.max(C.multMin,Math.min(C.multMax,Math.log(r.s5)/Math.log(C.base)));
}
function k312(cc){const r=typeof biz312Country!=='undefined'?biz312Country[cc]:null;return Number.isFinite(r?.k)?r.k:1;}
// Сила ударов 312: множитель × k (калибровка стендом). События 266 k не видят.
function hazard312(cc){return bizMult312(cc)*k312(cc);}
function sevF312(cc){return Math.pow(hazard312(cc),biz312Cfg.sev);}
function st312(){return s.biz312??={mood:[]};}
// Модификаторы 254 дела: состояние 254 целиком (businessMonth254 читает b.cases254.cases — неполное ломает месяц).
function mods312(b){
 const st=typeof businessState254==='function'?businessState254(b):(b.cases254??={});
 st.serial??=0;st.lastMonth??=-1;st.cooldowns??={};st.cases??=[];st.ledger??=[];st.modifiers??=[];st.receivables??=[];st.allocations??={};
 return st.modifiers;
}
function lower312(t){t=String(t||'');return t.charAt(0).toLowerCase()+t.slice(1);}
function fill312(t,o){return String(t).replace(/\{(\w+)\}/g,(m,k)=>o[k]??'');}
function money312(b,n){return typeof bzMoney272==='function'?bzMoney272(b,n):money(n);}
function months312(n){return typeof bzMonths272==='function'?bzMonths272(n):n+' мес.';}
function kind312(b){try{return typeof bzKind272==='function'?bzKind272(b):'';}catch(e){return '';}}
function share312(b){const v=+(b?.partner158?.share||0);return v>0&&v<1?v:0;}
function manager312(b){try{return (typeof businessMode263==='function'?businessMode263(b):b.mode263)==='manager';}catch(e){return b?.mode263==='manager';}}

// ---------- 1. месяц дела ----------
function rampFactor312(b){
 const C=biz312Cfg;if(!(C.ramp>0))return 1;
 const age=s.clock.ticks-(b.opened159??s.clock.ticks);
 if(!(age<12))return 1;
 const r=Math.min(1,.35+.65*age/12),m=bizMult312(b.country);
 const r2=Math.max(C.rampFloor,Math.min(1,1-(1-r)*Math.pow(m,C.ramp)));
 return r2/r;
}
const biz312Base={month:enterpriseLocationMonth168};
enterpriseLocationMonth168=function(b,...args){
 if(!b||!s||s.dead||b.status!=='active'||!(b.last<s.clock.ticks))return biz312Base.month.call(this,b,...args);
 const tick=s.clock.ticks;
 let mod=null;
 const rf=rampFactor312(b);
 if(rf!==1){const st=mods312(b);mod={case:'ramp312',until:tick,demand:rf};st.push(mod);}
 let out;
 try{out=biz312Base.month.call(this,b,...args);}
 finally{if(mod&&b.cases254?.modifiers)b.cases254.modifiers=b.cases254.modifiers.filter(x=>x!==mod);}
 if(b.status==='active'&&b.last===tick){extra266_312(b);shockMonth312(b);}
 // Закрылось в месяце не через bzCloseDebt272 (без 272 — ядро 263 при нехватке денег): след без долга.
 if(b.status==='closed'&&!b.close312)trace312(b,'forced',0);
 return out;
};
// Конкурент и продажа помещения 266 — добор по стране: тот же шанс × (множитель − 1), те же последствия и окна.
function extra266_312(b){
 const tick=s.clock.ticks,age=tick-(b.opened159??tick),m=bizMult312(b.country);
 if(!(m>1)||(s.pending||[]).some(q=>q?.businessId===b.id))return;
 const f=typeof fate277b==='function'?fate277b():1;
 if(age>=12&&!b.competitor266&&h2752('biz312c|'+b.id+'|'+tick)<.015*f*(m-1)){
  b.competitor266=tick;
  mods312(b).push({case:'competitor266',until:tick+24,demand:.89},{case:'competitor266',until:tick+60,demand:.92});
  s.pending.push({type:'competitor266',businessId:b.id,by312:1});
 }else if(age>=24&&!b.ownPremises266&&!b.landlord266&&h2752('biz312l|'+b.id+'|'+tick)<.006*f*(m-1)){
  b.landlord266=tick;
  b.rentFactor159=(b.rentFactor159??1)*1.25;
  s.pending.push({type:'landlord266',businessId:b.id,by312:1});
 }
}

// ---------- 2. удар ----------
function shockOn312(b){const x=b.shock312;return !!x&&x.until>=s.clock.ticks;}
function shockFits312(K,kind){if(K.only)return K.only.includes(kind);return !(K.off||[]).includes(kind);}
function shockKinds312(b){const k=kind312(b);return Object.keys(biz312Shocks).filter(id=>shockFits312(biz312Shocks[id],k));}
// Тексты удара — по виду дела (v), общие слова — через bzText272.
function shockText312(b,id){
 const K=biz312Shocks[id],v=K.v?.[kind312(b)]||{},o={title:v.title||K.title,text:v.text||K.text,yes:v.yes||K.yes,no:v.no||K.no};
 if(typeof bzText272==='function')for(const k of Object.keys(o))o[k]=bzText272(b,o[k]);
 return o;
}
function shockChance312(b){
 const tick=s.clock.ticks,C=biz312Cfg,age=tick-(b.opened159??tick);
 const f=typeof fate277b==='function'?fate277b():1;
 return Math.min(C.pMax,C.rate*hazard312(b.country)*f*(age>=C.late?C.lateMul:1));
}
function shockMonth312(b){
 const tick=s.clock.ticks,C=biz312Cfg,age=tick-(b.opened159??tick),x=b.shock312;
 if(age<C.minAge||shockOn312(b)||x&&tick-x.until<C.gap)return;
 if((s.pending||[]).some(q=>q?.businessId===b.id))return;
 if(!(h2752('biz312|'+b.id+'|'+tick)<shockChance312(b)))return;
 const kinds=shockKinds312(b);if(!kinds.length)return;
 const kind=kinds[Math.floor(h2752('biz312k|'+b.id+'|'+tick)*kinds.length)%kinds.length];
 const y=startShock312(b,kind);
 if(manager312(b))managerShock312(b,y);
 else s.pending.push({type:'shock312',businessId:b.id,shock:y.id});
}
function costs312(b){
 const h=b.history?.at(-1);
 return Math.max(1,Math.round((h?.rent||0)+(h?.overhead||0)));
}
// Последствие удара — сразу; окно ставит shockMonth312 (тесты зовут и напрямую).
function startShock312(b,kind){
 const tick=s.clock.ticks,K=biz312Shocks[kind],u=h2752('biz312s|'+b.id+'|'+tick),v=h2752('biz312m|'+b.id+'|'+tick);
 const lerp=(a,t)=>a[0]+(a[1]-a[0])*t;
 const months=Math.round(lerp(K.m,v));
 const x={id:'shock312-'+b.id+'-'+tick+'-'+kind,kind,t:tick,until:tick+months,ans:null};
 const st=mods312(b);
 // Тяжесть удара — по силе страны (sevF312): где фирмы живут меньше, запаса прочности меньше.
 const F=sevF312(b.country),C=biz312Cfg;
 if(K.d){x.demand=+Math.max(1-C.sevMax,1-(1-lerp(K.d,1-u))*F).toFixed(3);st.push({case:'shock312',id:x.id,until:x.until,demand:x.demand});}
 if(K.o){x.overhead=+(1+(lerp(K.o,u)-1)*F).toFixed(3);st.push({case:'shock312',id:x.id,until:x.until,overhead:x.overhead});}
 if(K.cost){
  // Авария: ремонт — в расходах этого месяца (как прибавки 266), не больше 2 месячных расходов × fixMax; закрытые
  // месяцы — со следующего.
  const cost=Math.round(costs312(b)*lerp(K.cost,u)*Math.min(F,C.fixMax)),h=b.history?.at(-1);
  b.cash-=cost;if(h&&h.tick===tick){h.costs+=cost;h.paid+=cost;h.cash=b.cash;h.shock312=cost;}
  x.cost=cost;x.demand=K.closed;x.from=tick+1;
  st.push({case:'shock312',id:x.id,until:x.until,demand:K.closed});
 }
 b.shock312=x;
 return x;
}
// Цена ответа в деньгах дела.
function answerCost312(b,x){
 const A=biz312Shocks[x.kind]?.ans;if(!A)return 0;
 const ad=typeof enterpriseInvestment156==='function'?enterpriseInvestment156(b,'advertising'):0;
 const m=typeof enterpriseMarket165==='function'?enterpriseMarket165(b):null,over=m?.overhead??costs312(b);
 if(A.cost==='ad')return Math.round(ad);
 if(A.cost==='ad2')return Math.round(ad*2);
 if(A.cost==='over')return Math.round(over*(A.costShare||.3));
 if(A.cost==='fix')return Math.round((x.cost||0)*(A.costShare||.5));
 return 0; // discount — без денег сейчас: скидка в цене
}
// own — платить только со счёта дела (управляющий): личных денег не трогает.
function answer312(b,x,own=false){
 const K=biz312Shocks[x.kind],A=K.ans,tick=s.clock.ticks,keep=A.keep??.5;
 const cost=answerCost312(b,x),rate=fxRate86(b.country);
 if(cost>0){
  const fromB=Math.max(0,Math.min(b.cash,cost)),rest=(cost-fromB)*rate;
  if(rest>0&&(own||!(s.cash>=rest)))return false;
  if(rest>0&&!spend231(rest,shockText312(b,x.kind).title+': '+b.title,'shock312:'+x.id))return false;
  b.cash-=fromB;
 }
 const st=b.cases254?.modifiers||[];
 for(const mm of st)if(mm.case==='shock312'&&mm.id===x.id){
  if(mm.demand!=null)mm.demand=+(1-(1-mm.demand)*keep).toFixed(3);
  if(mm.overhead!=null)mm.overhead=+(1+(mm.overhead-1)*keep).toFixed(3);
 }
 if(A.cost==='discount')st.push({case:'shock312',id:x.id+'-d',until:tick+3,price:.92});
 if(x.demand!=null)x.demand=+(1-(1-x.demand)*keep).toFixed(3);
 if(x.overhead!=null)x.overhead=+(1+(x.overhead-1)*keep).toFixed(3);
 x.ans='yes';x.paid=cost;
 return true;
}
// Управляющий 277c: как вы ответили на прошлый удар (b.ans312), иначе «ничего не делать»; платит только со счёта дела.
function managerShock312(b,x){
 x.mgr=true;
 if(b.ans312==='yes'&&answer312(b,x,true)){x.mgr='yes';return;}
 x.ans='no';x.mgr='no';
}
function shockMenu312(q){
 const b=typeof bzById272==='function'?bzById272(q.businessId):ownedEnterprises168().find(b=>b.id===q.businessId&&b.status==='active');
 const x=b?.shock312;
 const done=rec=>{
  s.pending.shift();
  if(rec&&b)log(biz312Texts.shockRecord,b.title+' · '+lower312(shockText312(b,x.kind).title)+': '+rec,'Своё дело',true);
  save();render();if(s.pending.length)resolvePending();
 };
 if(!b||!x||x.id!==q.shock||!shockOn312(b)||x.ans)return done(null);
 const K=biz312Shocks[x.kind],A=K.ans,Tx=shockText312(b,x.kind),cost=answerCost312(b,x),rate=fxRate86(b.country);
 const can=cost<=0||Math.max(0,b.cash)*rate+Math.max(0,s.cash)>=cost*rate;
 const lines=[Tx.text];
 if(x.cost)lines.push('Ремонт обошёлся в '+money312(b,x.cost)+'.');
 lines.push('На счёте дела — '+money312(b,b.cash)+'. Личные деньги — '+money(s.cash)+'.');
 const show312=()=>show(Tx.title+' · '+b.title,lines.join('\n'),[
  {label:A.label,hint:(cost>0?money312(b,cost)+' · ':'')+A.hint,disabled:!can,why:can?'':'Не хватает денег: нужно '+money312(b,cost),fn:()=>{
   if(!answer312(b,x))return toast('Не хватает денег.');
   b.ans312='yes';done(Tx.yes);
  }},
  {label:biz312Texts.skip,hint:biz312Texts.skipHint,fn:()=>{x.ans='no';b.ans312='no';done(Tx.no);}}
 ]);
 return typeof bzWith272==='function'?bzWith272(b,show312):show312();
}
const biz312Pending=resolvePending;
resolvePending=function(...a){
 const q=s?.pending?.[0];
 if(q?.type==='shock312')return shockMenu312(q);
 return biz312Pending.apply(this,a);
};
if(typeof pendingLabels24==='object')pendingLabels24.shock312='Удар по делу';

// ---------- 3. честная причина ----------
function cause312(b){
 if(!b)return null;
 const tick=s.clock.ticks,h=b.history?.at(-1),C=biz312Causes,age=tick-(b.opened159??tick);
 const mods=(b.cases254?.modifiers||[]).filter(m=>m.until>=tick);
 const prod=(list,key)=>list.reduce((n,m)=>n*(m[key]??1),1);
 const comp=prod(mods.filter(m=>m.case==='competitor266'),'demand');
 const x=b.shock312,sh=x&&biz312Shocks[x.kind];
 const shockGap=x&&x.until>=tick?(x.demand!=null?1-x.demand:x.overhead!=null?(x.overhead-1)*.6:0)+(x.cost&&tick-x.t<=2?.3:0):0;
 const util=h?.capacity263>0?h.demand263/h.capacity263:null;
 const hl=typeof bzH272==='function'?bzH272(b):null;
 const T=sh?lower312(shockText312(b,x.kind).title):'';
 if(sh&&shockGap>=.12&&shockGap>=1-comp)return {kind:'shock',text:fill312(C.shock,{T})};
 if(comp<.95&&(util==null||util<1))return {kind:'competitor',text:fill312(C.competitor,{P:Math.round(100*(1-comp))})};
 if(sh&&x.until<tick&&tick-x.until<=6&&(x.demand!=null&&x.demand<.8||x.cost))return {kind:'shock',text:fill312(C.shockAfter,{T})};
 if(b.landlord266&&!b.ownPremises266&&h&&h.sales&&(h.rent||0)>h.sales*.2)return {kind:'rent',text:C.rent};
 if(util!=null&&util<.7)return {kind:'demand',text:fill312(age<12?C.rampDemand:C.demand,{P:Math.round(100*util)})};
 if(hl&&hl.debt>0&&hl.sum3>=-hl.debt*.1)return {kind:'debt',text:C.debt};
 return null;
}
if(typeof bzReason272==='function'){
 const base=bzReason272;
 bzReason272=function(b,...a){
  const out=base.call(this,b,...a),c=cause312(b);
  if(!c)return out;
  const idle=/Работы меньше, чем рук: зарплаты и аренда не окупаются\./;
  if(c.kind==='demand'&&idle.test(out))return out.replace(idle,c.text);
  return out+' '+(typeof bzText272==='function'?bzText272(b,c.text):c.text);
 };
}

// ---------- 4. след закрытия ----------
// Долг закрытого дела — личный счёт с рассрочкой (как долг за лечение 284): виден в «Долгах», прогноз — график 35.
// Совладелец: ваша доля — (1 − доля совладельца); его доля — из его денег, сколько их есть.
function debt312(b,amount){
 if(!(amount>.5)||!s||s.dead)return null;
 const sh=share312(b);
 if(sh){
  const p=s.people.find(p=>p.id===b.partner158?.id);
  if(p){const part=amount*sh*fxRate86(b.country,p.country);p.privateCash=Math.max(0,(p.privateCash||0)-part);}
  amount*=1-sh;
 }
 if(!(amount>.5))return null;
 const N=biz312Cfg.debtMonths,T=s.clock.ticks,amt=Math.round(amount);
 const d={id:id16('bill32'),type:'bill32',billKind32:'business312',creditor32:fill312(biz312Texts.creditor,{T:b.title}),country:b.country,
  balance:amt,principal:amt,rate:0,payment:0,paid:0,missed:0,started:T,due:T,history32:[{tick:T,due:amt,paid:0,added:amt}],business312:b.id};
 d.repayment35={id:id16('plan312'),status:'active',remaining:amt,monthly:amt/N,next:T+1,expectedEnd:T+N,missed:0,history:[]};
 d.status32='scheduled';
 s.debts.push(d);
 return d;
}
function debtLine312(b,d){
 return fill312(share312(b)?biz312Texts.debtCloseShare:biz312Texts.debtClose,{M:money312(b,d.repayment35.monthly),N:months312(biz312Cfg.debtMonths)});
}
// Все записи истории работ, кроме закрытого дела (для «последней работы» 305).
function noBiz312(fn){
 return function(...a){
  let x=null,keep=null;
  try{x=path16();keep=x.experience.employment;if(Array.isArray(keep))x.experience.employment=keep.filter(e=>e?.type!=='closedBiz');}catch(e){x=null;}
  try{return fn.apply(this,a);}finally{if(x&&keep)x.experience.employment=keep;}
 };
}
// how: 'forced' — закрылось по сроку предупреждения; 'self' — закрыли сами; 'sold' — продали. hurt — дело было в минусе
// или под угрозой закрытия.
function trace312(b,how,debt,hurt){
 if(!b||b.close312||!s||s.dead)return null;
 const T=s.clock.ticks,months=Math.max(0,T-(b.opened159??T));
 const z=b.close312={t:T,how,months,debt:Math.round(debt||0)};
 try{
  const x=path16(),E=x.experience.employment;
  // Перед записями этого же месяца (потеря работы, переезд): 305 смотрит на последнюю запись.
  let i=E.length;while(i>0&&E[i-1]&&E[i-1].end===T&&E[i-1].type!=='closedBiz')i--;
  E.splice(i,0,{type:'closedBiz',title:'Закрытое дело · '+months+' мес.',biz:b.title,how,months299:months,start:b.opened159??T,end:T,business312:b.id});
 }catch(e){}
 const steps=how==='forced'||how==='self'&&hurt?biz312Cfg.mood:how==='sold'&&hurt?biz312Cfg.moodSell:null;
 const st=st312();
 // Несколько закрытий в один месяц — настроение один раз.
 if(steps&&!st.mood.some(m=>m.t===T)){
  s.mood=clamp(s.mood-steps[0]);
  st.mood.push({t:T,left:steps.slice(1)});
  z.mood=true;
 }
 // По сроку предупреждения: фоновый поиск работы — сам (как при потере работы, 305).
 if(how==='forced'&&!s.job&&typeof searchOn305==='function'){
  try{
   const last=[...(path16().experience.employment||[])].reverse().find(e=>e&&e.type!=='closedBiz'&&e.profession);
   z.search=!!searchOn305(last?.profession||null);
  }catch(e){}
 }
 return z;
}
// Месяц: остаток настроения после закрытия (второй и третий месяц).
const biz312Auto=autonomousMonth;
autonomousMonth=function(...a){
 const out=biz312Auto.apply(this,a);
 if(s&&!s.dead&&s.biz312?.mood?.length){
  const T=s.clock.ticks;
  for(const z of s.biz312.mood)if(z.t<T&&z.left.length&&z.at!==T){s.mood=clamp(s.mood-z.left.shift());z.at=T;}
  s.biz312.mood=s.biz312.mood.filter(z=>z.left.length);
 }
 return out;
};
// Закрытие по сроку предупреждения: причина и долг — в запись, долг — вашим счётом.
if(typeof bzCloseDebt272==='function'){
 const base=bzCloseDebt272;
 bzCloseDebt272=function(b,...a){
  const debt=b&&b.cash<0?Math.round(-b.cash):0,c=cause312(b),lg=log;
  let d=null;
  log=function(title,text,...r){
   if(title==='Своё дело закрыто'&&b&&String(text).startsWith(b.title)){
    if(c)text+=' '+(typeof bzText272==='function'?bzText272(b,c.text):c.text);
    if(debt>.5&&!s.dead){d=debt312(b,debt);if(d)text+=' '+debtLine312(b,d);}
   }
   return lg.call(this,title,text,...r);
  };
  let out;
  try{out=base.call(this,b,...a);}finally{log=lg;}
  if(b){if(c)b.close312cause=c.kind;trace312(b,'forced',debt);}
  return out;
 };
}
// Закрыть самому или продать: долг, который не покрыт, — ваш счёт. Продажа 272 (bzSell272) ставит счёт дела в
// max(0, касса + цена) — непокрытый остаток она передаёт сюда (biz312Ctx.saleDebt); продажа 254 оставляет кассу как есть.
const biz312Ctx={sale:0,saleDebt:0,d:null};
if(typeof bzSell272==='function'){
 const base=bzSell272;
 bzSell272=function(id,...a){
  const b=typeof bzById272==='function'?bzById272(id):null;
  const keep={...biz312Ctx},lg=log;
  biz312Ctx.sale++;biz312Ctx.d=null;
  biz312Ctx.saleDebt=b?Math.max(0,-Math.round(b.cash+bzSalePrice272(b))):0;
  log=function(title,text,...r){
   if(title==='Своё дело продано'&&b&&String(text).startsWith(b.title)&&biz312Ctx.d)text+=' '+biz312Texts.saleRec+' '+debtLine312(b,biz312Ctx.d);
   return lg.call(this,title,text,...r);
  };
  try{return base.call(this,id,...a);}
  finally{log=lg;biz312Ctx.sale=keep.sale;biz312Ctx.saleDebt=keep.saleDebt;biz312Ctx.d=keep.d;}
 };
}
if(typeof businessSell254==='function'){const base=businessSell254;businessSell254=function(...a){biz312Ctx.sale++;try{return base.apply(this,a);}finally{biz312Ctx.sale--;}};}
if(typeof closeEnterprise152==='function'){
 const base=closeEnterprise152;
 closeEnterprise152=function(id,...a){
  const b=s?.enterprise152&&s.enterprise152.id===id?s.enterprise152:null;
  const active=b?.status==='active'&&!s.dead,sale=biz312Ctx.sale>0;
  const debt=active?Math.max(b.cash<0?Math.round(-b.cash):0,sale?biz312Ctx.saleDebt:0):0;
  const hurt=active&&!!(b.final272||b.loss272);
  const lg=log;let d=null;
  if(debt)log=function(title,text,...r){
   if(title==='Своё дело закрыто'&&String(text).startsWith(b.title)&&!d){d=debt312(b,debt);if(sale)biz312Ctx.d=d;if(d)text=String(text).replace(/\.?$/,'.')+' '+debtLine312(b,d);}
   return lg.call(this,title,text,...r);
  };
  let ok;
  try{ok=base.call(this,id,...a);}finally{log=lg;}
  if(ok&&b&&b.status==='closed'){
   if(debt&&!d)d=debt312(b,debt);
   if(sale)biz312Ctx.d=d;
   trace312(b,sale?'sold':'self',d?debt:0,hurt);
  }
  return ok;
 };
}
// Тексты: «Закрыть дело?» (окно предупреждения 272, карточка дела 152, «Дела предприятия» 254) — долг станет вашим;
// «Продать дело» — если цена не покрывает долг.
function debtSelfText312(b){
 const debt=Math.round(-b.cash);if(!(debt>.5))return '';
 const sh=share312(b);
 return fill312(sh?biz312Texts.debtSelfShare:biz312Texts.debtSelf,{D:money312(b,debt*(1-sh)),N:months312(biz312Cfg.debtMonths)});
}
function byTitle312(text){
 text=String(text||'');
 return (typeof ownedEnterprises168==='function'?ownedEnterprises168():[]).filter(b=>b.status==='active'&&b.title&&text.startsWith(b.title)).sort((x,y)=>y.title.length-x.title.length)[0]||null;
}
{
 const sh=show;
 show=function(title,text,opts,...r){
  try{
   if(title==='Закрыть дело?'&&typeof text==='string'){
    const b=byTitle312(text);
    text=text.replace(', долг закроется вместе с делом','');
    if(b&&b.cash<0)text=text.replace(/\.?\s*$/,'.')+debtSelfText312(b);
   }else if(title==='Продать дело'&&typeof text==='string'&&biz312Ctx.sellB){
    const b=biz312Ctx.sellB,rest=-(b.cash+bzSalePrice272(b));
    if(rest>.5)text+=fill312(biz312Texts.saleShort,{D:money312(b,rest*(1-share312(b))),N:months312(biz312Cfg.debtMonths)});
   }else if(biz312Ctx.warnB&&Array.isArray(opts)){
    const b=biz312Ctx.warnB,price=typeof bzSalePrice272==='function'?bzSalePrice272(b):0;
    if(b.cash+price<-.5)opts=opts.map(o=>o&&o.label==='Продать дело'?{...o,hint:fill312(biz312Texts.saleHint,{P:money312(b,price)})}:o);
   }
  }catch(e){console.error(e);}
  return sh.call(this,title,text,opts,...r);
 };
}
for(const [name,key] of [['bzSellMenu272','sellB'],['bzWarnMenu272','warnB']]){
 if(typeof window[name]!=='function')continue;
 const base=window[name];
 window[name]=function(b,...a){const keep=biz312Ctx[key];biz312Ctx[key]=b;try{return base.call(this,b,...a);}finally{biz312Ctx[key]=keep;}};
}
// Прогноз: дело под последним предупреждением (final272) и в долгу — с месяца после срока платёж будущей рассрочки
// (оценка: нынешний долг + средний минус месяца до срока; ваша доля). Строка только в прогнозе: в ближайший месяц дело
// ещё не закрыто (закрытие — в месяц срока, платёж — со следующего).
function forecastDebt312(){
 const out=[],t=s.clock.ticks,N=biz312Cfg.debtMonths;
 for(const b of (typeof ownedEnterprises168==='function'?ownedEnterprises168():[])){
  const fin=b.final272;if(b.status!=='active'||!fin)continue;
  const T0=b.history?.at(-1)?.tick??t,hl=typeof bzH272==='function'?bzH272(b):null;
  const est=Math.max(0,-b.cash+(hl?.burn||0)*Math.max(0,fin.until-T0))*(1-share312(b));
  if(!(est>.5)||t<fin.until+1||t>fin.until+N)continue;
  out.push({id:'bizdebt312:'+b.id,label:biz312Texts.forecast,v:est/N*fxRate86(b.country),note:fill312(biz312Texts.forecastNote,{W:typeof bzWhen272==='function'?bzWhen272(fin.until+1).replace(/^в /,''):''})});
 }
 return out;
}
if(typeof lines27514==='function'){
 const base=lines27514;
 lines27514=function(...a){
  const L=base.apply(this,a);
  try{if(L&&!L.minor&&Array.isArray(L.out))for(const x of forecastDebt312())if(x.v>=.5)L.out.push(x);}catch(e){console.error(e);}
  return L;
 };
}
// Пособие 283: закрытое дело — не причина ухода с работы (последняя запись о работе — до него).
if(typeof lossReason283==='function'&&typeof employment283==='function'){
 const base=lossReason283;
 lossReason283=function(...a){
  const e0=employment283;
  employment283=function(){return e0().filter(e=>e?.type!=='closedBiz');};
  try{return base.apply(this,a);}finally{employment283=e0;}
 };
}
// 305: потеря работы и переезд в тот же месяц не прячутся за закрытым делом; профессии прежних работ остаются на доске.
for(const name of ['lostCheck305','movedCheck305','keepProfs305'])if(typeof window[name]==='function')window[name]=noBiz312(window[name]);
// Итоги 309: закрытое дело — не «место работы» (своё дело — свой итог).
if(typeof companyEvents309!=='undefined')companyEvents309.add('closedBiz');
