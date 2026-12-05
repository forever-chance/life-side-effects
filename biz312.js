'use strict';
// 312 «Своё дело: закрытия как в жизни и их след» (docs/plans/jobs/plan-0212.md, раздел F; данные — biz312-data.js).
// 1. Страна: множитель ударов bizMult312(cc) = ln(s5)/ln(0,73) — шансы событий 266 (конкурент, продажа помещения, уход
//    сотрудника) и недобор спроса первого года (ramp 263) — только на время месяца дела (fate277b и модификатор 254
//    {case:'ramp312'}, снимается после месяца, как coverage272); экономика вида (профили 272.1) не тронута.
// 2. «Удар» 312: улицу перекопали, район опустел, всё подорожало, авария в помещении, злой отзыв — последствие наступает
//    сразу (модификатор спроса или накладных, у аварии — счёт ремонта в этом месяце), окно — только ваш ответ (как 266):
//    заплатить и смягчить или переждать. Шанс — biz312Cfg.rate × множитель × k страны (калибровка стендом); выбор, вид
//    и тяжесть — h2752, случайные числа игры не тратятся.
// 3. Честная причина: «Дело может закрыться», «Дело в минусе» и запись о закрытии говорят, что главное — спрос,
//    конкурент, аренда, удар или долг (cause312 — по модификаторам, загрузке и счёту дела).
// 4. След закрытия: долг дела остаётся за вами — счёт bill32 'business312' с рассрочкой (видно в «Долгах», прогноз
//    считает его, как любой график 35); продажа — без долга (покупатель берёт его на себя). Запись в истории работ
//    path16().experience.employment {type:'closedBiz', title:'Закрытое дело · N мес.', months299:N, end} — поиск 299
//    считает перерыв от закрытия, а не от прошлой работы. Настроение −10 за три месяца (закрыли не по своей воле или
//    закрыли сами, когда дело было в минусе). Пособие 283 не меняется: причина ухода с работы закрытым делом не считается.
// Отрисовка ничего не пишет.

function bizMult312(cc){
 const r=typeof biz312Country!=='undefined'?biz312Country[cc]:null,C=biz312Cfg;
 if(!r||!(r.s5>0&&r.s5<1))return 1;
 return Math.max(C.multMin,Math.min(C.multMax,Math.log(r.s5)/Math.log(C.base)));
}
function k312(cc){const r=typeof biz312Country!=='undefined'?biz312Country[cc]:null;return Number.isFinite(r?.k)?r.k:1;}
// Сила ударов страны: множитель × k (калибровка стендом).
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

// ---------- 1. месяц дела: множитель страны, ramp, удары, закрытие ----------
function rampFactor312(b){
 const age=s.clock.ticks-(b.opened159??s.clock.ticks);
 if(!(age<12))return 1;
 const r=Math.min(1,.35+.65*age/12),m=bizMult312(b.country),C=biz312Cfg;
 const r2=Math.max(C.rampFloor,Math.min(1,1-(1-r)*Math.pow(m,C.ramp)));
 return r2/r;
}
const biz312Base={month:enterpriseLocationMonth168};
enterpriseLocationMonth168=function(b,...args){
 if(!b||!s||s.dead||b.status!=='active'||!(b.last<s.clock.ticks))return biz312Base.month.call(this,b,...args);
 const tick=s.clock.ticks,m=Math.pow(hazard312(b.country),biz312Cfg.events);
 const f0=typeof fate277b==='function'?fate277b:null;
 if(f0)fate277b=function(){return f0()*m;};
 let mod=null;
 const rf=rampFactor312(b);
 if(rf!==1){const st=mods312(b);mod={case:'ramp312',until:tick,demand:rf};st.push(mod);}
 let out;
 try{out=biz312Base.month.call(this,b,...args);}
 finally{
  if(f0)fate277b=f0;
  if(mod&&b.cases254?.modifiers)b.cases254.modifiers=b.cases254.modifiers.filter(x=>x!==mod);
 }
 if(b.status==='active'&&b.last===tick)shockMonth312(b);
 // Закрылось в месяце не через bzCloseDebt272 (без 272 — ядро 263 при нехватке денег): след без долга.
 if(b.status==='closed'&&!b.close312)trace312(b,'forced',0);
 return out;
};

// ---------- 2. удар ----------
function shockOn312(b){const x=b.shock312;return !!x&&x.until>=s.clock.ticks;}
function shockMonth312(b){
 const tick=s.clock.ticks,C=biz312Cfg,age=tick-(b.opened159??tick),x=b.shock312;
 if(age<C.minAge||shockOn312(b)||x&&tick-x.until<C.gap)return;
 if((s.pending||[]).some(q=>q?.businessId===b.id))return;
 const f=typeof fate277b==='function'?fate277b():1;
 const p=C.rate*hazard312(b.country)*f*(age>=C.late?C.lateMul:1);
 if(!(h2752('biz312|'+b.id+'|'+tick)<p))return;
 const kinds=Object.keys(biz312Shocks),kind=kinds[Math.floor(h2752('biz312k|'+b.id+'|'+tick)*kinds.length)%kinds.length];
 startShock312(b,kind);
}
function costs312(b){
 const h=b.history?.at(-1);
 return Math.max(1,Math.round((h?.rent||0)+(h?.overhead||0)));
}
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
  // Авария: ремонт — в расходах этого месяца (как прибавки 266), закрытые месяцы — со следующего.
  const cost=Math.round(costs312(b)*lerp(K.cost,u)*F),h=b.history?.at(-1);
  b.cash-=cost;if(h&&h.tick===tick){h.costs+=cost;h.paid+=cost;h.cash=b.cash;h.shock312=cost;}
  x.cost=cost;x.demand=K.closed;x.from=tick+1;
  st.push({case:'shock312',id:x.id,until:x.until,demand:K.closed});
 }
 b.shock312=x;
 s.pending.push({type:'shock312',businessId:b.id,shock:x.id});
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
function answer312(b,x){
 const K=biz312Shocks[x.kind],A=K.ans,tick=s.clock.ticks,keep=A.keep??.5;
 const cost=answerCost312(b,x),rate=fxRate86(b.country);
 if(cost>0){
  const fromB=Math.max(0,Math.min(b.cash,cost)),rest=(cost-fromB)*rate;
  if(rest>0&&!(s.cash>=rest))return false;
  if(rest>0&&!spend231(rest,K.title+': '+b.title,'shock312:'+x.id))return false;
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
function shockMenu312(q){
 const b=typeof bzById272==='function'?bzById272(q.businessId):ownedEnterprises168().find(b=>b.id===q.businessId&&b.status==='active');
 const x=b?.shock312;
 const done=rec=>{
  s.pending.shift();
  if(rec&&b)log(biz312Texts.shockRecord,b.title+' · '+lower312(biz312Shocks[x.kind].title)+': '+rec,'Своё дело',true);
  save();render();if(s.pending.length)resolvePending();
 };
 if(!b||!x||x.id!==q.shock||!shockOn312(b)||x.ans)return done(null);
 const K=biz312Shocks[x.kind],A=K.ans,cost=answerCost312(b,x),rate=fxRate86(b.country);
 const can=cost<=0||Math.max(0,b.cash)*rate+Math.max(0,s.cash)>=cost*rate;
 const lines=[K.text];
 if(x.cost)lines.push('Ремонт обошёлся в '+money312(b,x.cost)+'.');
 lines.push('На счёте дела — '+money312(b,b.cash)+'. Личные деньги — '+money(s.cash)+'.');
 const show312=()=>show(K.title+' · '+b.title,lines.join('\n'),[
  {label:A.label,hint:(cost>0?money312(b,cost)+' · ':'')+A.hint,disabled:!can,why:can?'':'Не хватает денег: нужно '+money312(b,cost),fn:()=>{
   if(!answer312(b,x))return toast('Не хватает денег.');
   done(K.yes);
  }},
  {label:biz312Texts.skip,hint:biz312Texts.skipHint,fn:()=>{x.ans='no';done(K.no);}}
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
 const T=sh?lower312(sh.title):'';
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
function debt312(b,amount){
 if(!(amount>.5)||!s||s.dead)return null;
 const N=biz312Cfg.debtMonths,T=s.clock.ticks,amt=Math.round(amount);
 const d={id:id16('bill32'),type:'bill32',billKind32:'business312',creditor32:fill312(biz312Texts.creditor,{T:b.title}),country:b.country,
  balance:amt,principal:amt,rate:0,payment:0,paid:0,missed:0,started:T,due:T,history32:[{tick:T,due:amt,paid:0,added:amt}],business312:b.id};
 d.repayment35={id:id16('plan312'),status:'active',remaining:amt,monthly:amt/N,next:T+1,expectedEnd:T+N,missed:0,history:[]};
 d.status32='scheduled';
 s.debts.push(d);
 return d;
}
function debtLine312(b,d){
 return fill312(biz312Texts.debtClose,{M:money312(b,d.repayment35.monthly),N:months312(biz312Cfg.debtMonths)});
}
// how: 'forced' — закрылось по сроку предупреждения; 'self' — закрыли сами; 'sold' — продали.
function trace312(b,how,debt,hurt){
 if(!b||b.close312||!s||s.dead)return null;
 const T=s.clock.ticks,months=Math.max(0,T-(b.opened159??T));
 const z=b.close312={t:T,how,months,debt:Math.round(debt||0)};
 try{
  const x=path16();
  x.experience.employment.push({type:'closedBiz',title:'Закрытое дело · '+months+' мес.',biz:b.title,how,months299:months,start:b.opened159??T,end:T,business312:b.id});
 }catch(e){}
 if(how==='forced'||how==='self'&&hurt){
  const st=st312(),steps=biz312Cfg.mood;
  s.mood=clamp(s.mood-steps[0]);
  st.mood.push({t:T,left:steps.slice(1)});
  z.mood=true;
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
// Закрыть самому: долг не исчезает — тоже ваш счёт. Продажа (bzSell272, businessSell254) — покупатель берёт долги.
const biz312Ctx={sale:0};
if(typeof bzSell272==='function'){const base=bzSell272;bzSell272=function(...a){biz312Ctx.sale++;try{return base.apply(this,a);}finally{biz312Ctx.sale--;}};}
if(typeof businessSell254==='function'){const base=businessSell254;businessSell254=function(...a){biz312Ctx.sale++;try{return base.apply(this,a);}finally{biz312Ctx.sale--;}};}
if(typeof closeEnterprise152==='function'){
 const base=closeEnterprise152;
 closeEnterprise152=function(id,...a){
  const b=s?.enterprise152&&s.enterprise152.id===id?s.enterprise152:null;
  const active=b?.status==='active'&&!s.dead,sale=biz312Ctx.sale>0;
  const debt=active&&!sale&&b.cash<0?Math.round(-b.cash):0;
  const hurt=active&&!!(b.final272||b.loss272);
  const lg=log;let d=null;
  if(debt)log=function(title,text,...r){
   if(title==='Своё дело закрыто'&&String(text).startsWith(b.title)&&!d){d=debt312(b,debt);if(d)text=String(text).replace(/\.?$/,'.')+' '+debtLine312(b,d);}
   return lg.call(this,title,text,...r);
  };
  let ok;
  try{ok=base.call(this,id,...a);}finally{log=lg;}
  if(ok&&b&&b.status==='closed'){
   if(debt&&!d){d=debt312(b,debt);}
   trace312(b,sale?'sold':'self',d?debt:0,hurt);
  }
  return ok;
 };
}
// «Закрыть дело?» в окне предупреждения: долг теперь не закрывается вместе с делом.
{
 const sh=show;
 show=function(title,text,...r){
  if(title==='Закрыть дело?'&&typeof text==='string'&&text.includes(', долг закроется вместе с делом'))
   text=text.replace(', долг закроется вместе с делом',fill312(biz312Texts.debtSelf,{N:months312(biz312Cfg.debtMonths)}));
  return sh.call(this,title,text,...r);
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
// Итоги 309: закрытое дело — не «место работы» (своё дело — свой итог).
if(typeof companyEvents309!=='undefined')companyEvents309.add('closedBiz');
