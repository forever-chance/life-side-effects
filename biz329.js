'use strict';
// Сборка 329 «Своё дело: ассортимент, ценники, акции» (план — docs/plans/business/plan-329.md, тексты —
// docs/plans/business/texts-329.md; числа и слова — biz329-data.js). Подключается после stage328.js, последними перед
// fixes27590*.js, fixes27591.js и forks306.js: все обёртки внешние.
//
// Что делает:
// - ассортимент: что держать (позиции по виду дела, biz329Kinds) — спрос, цена и доля переменных расходов меняются
//   множителями; набор по умолчанию даёт ровно прежнюю экономику;
// - ценники: вместо «ниже / средние / выше рынка» — уровень цены с ценой одной покупки в деньгах и прогнозом;
//   прежние b.prices156 остаются (конкурент 266 и событие 254 их меняют — тогда ценник возвращается к прежней таблице);
// - акции: скидка на месяц (спрос ↑, цена ↓), у дел с товаром — спад после; пауза между акциями;
// - поводы: «Близится День матери», «Чёрная пятница — участвовать?» — пункт «Ожидают ответа» за 1–2 месяца,
//   подготовка — со счёта дела сразу (h.once329 — разовое, прогноз и статус 272 его не крутят);
// - кухня (кафе, рестораны, чайные дома): кухня из каталога блюд «Встреч», традиционная / экспериментальная,
//   владелец у плиты по навыку «Поварское дело»;
// - гостиница и кемпинг: один хозяин держит больше номеров (biz329Cfg.cap) — «сам» больше не в минусе всегда;
// - шанс в событиях дела 254: от действия и положения дела (люди, свежесть, деньги, навык, доверие клиента),
//   а не «у первого варианта всегда выше»; число на кнопке.
// Деньги дела — прежним месячным расчётом (enterpriseLocationMonth168): спрос и цена — модификатором 254 на время
// месяца, ценник — подменой строки enterprisePrices156 на время месяца, переменные расходы — enterpriseMarket165 на
// время месяца, мощность гостиницы и подготовки — enterpriseSpaces157 на время месяца. Деньги героя не трогаются.
// Отрисовка и окна не пишут (черновики — память страницы), случайные числа игры не тратятся.

const B329={
 month:enterpriseLocationMonth168,market:enterpriseMarket165,
 plan254:typeof businessPlan254==='function'?businessPlan254:null,apply254:typeof businessApply254==='function'?businessApply254:null,open254:typeof businessOpen254==='function'?businessOpen254:null,
 menu:enterpriseMenu152,dev:enterpriseDevelopmentMenu156,
 health:typeof bzHealth272==='function'?bzHealth272:null,
 items:decisionItems24,record:decisionRecord24,active:decisionActive24,openD:openDecision24,
 dismiss:typeof dismissKind59==='function'?dismissKind59:null,topic:typeof topic270==='function'?topic270:null,
 mgrLine:typeof managerLine277c==='function'?managerLine277c:null
};
let ctx329=null;          // { b, v } — пока идёт месяц дела: переменные расходы × v
let calc329=null;         // { T, M } — пока идёт месяц дела: какой тик и месяц сейчас считаются
const draft329={};         // черновики окон (память страницы, в сохранение не пишется)

// ---------- помощники ----------
function kind329(b){return typeof bzKind272==='function'?bzKind272(b):'repair';}
function K329(b){return biz329Kinds[kind329(b)]||null;}
function W329(b){return typeof businessW263==='function'?businessW263(b):countries[b.country].wage/12;}
function money329(b,n){return typeof bzMoney272==='function'?bzMoney272(b,n):money((Number(n)||0)*fxRate86(b.country));}
function sign329(b,n){n=Math.round(n);return (n>0?'+':n<0?'−':'')+money329(b,Math.abs(n));}
function fill329(t,o){return String(t||'').replace(/\{([A-Z])\}/g,(m,k)=>o[k]!=null?String(o[k]):m);}
function pct329(x){return Math.round(100*x)+'%';}
function dpct329(x){const v=Math.round(100*(x-1));return (v>0?'+':v<0?'−':'±')+Math.abs(v)+'%';}
function byId329(id){return typeof bzById272==='function'?bzById272(id):(ownedEnterprises168().find(b=>b.id===id&&b.status==='active')||null);}
function st329(b){return b&&b.biz329&&typeof b.biz329==='object'?b.biz329:null;}
function own329(b){return b.biz329??={v:329};}
function local329(b){return typeof businessLocal254==='function'?businessLocal254(b):!!b&&b.status==='active'&&b.country===s.country;}
const months329=['январе','феврале','марте','апреле','мае','июне','июле','августе','сентябре','октябре','ноябре','декабре'];
const monthsOf329=['января','февраля','марта','апреля','мая','июня','июля','августа','сентября','октября','ноября','декабря'];
function in329(m){return 'в '+months329[((m%12)+12)%12];}
// Месяц, по которому дело посчитают на тике t: между ходами месяца отображается s.clock.month, расчёт на тике T+1
// идёт с ним же (clock.js: месяц сдвигается после autonomousMonth). Значит, расчёт тика t — месяц M + (t − T − 1).
// Внутри расчёта месяца (calc329) — отсчёт от него самого (и у стенда, где месяц сдвигают до расчёта).
function cal329(t){
 const r=calc329?calc329.T:s.clock.ticks+1,mr=calc329?calc329.M:(s.clock.month??0),n=mr+(t-r);
 return {m:((n%12)+12)%12,y:s.year+Math.floor(n/12)};
}
function monthAt329(t){return cal329(t).m;}
function nextTick329(){return s.clock.ticks+1;}
function season329(b,m){
 if(typeof businessSeason265!=='undefined'&&businessSeason265){const [amp,peak]=businessSeason265[b.type]||[.08,3];return 1+amp*Math.cos((m-peak)/12*2*Math.PI);}
 return 1+.08*Math.sin(m/12*2*Math.PI);
}
function webBench329(){try{return typeof navigator!=='undefined'&&navigator.webdriver&&window.BENCH_329==='auto';}catch(e){return false;}}

// ---------- ассортимент ----------
function items329(b){return K329(b)?.items||[];}
function hasAssort329(b){const k=K329(b);return !!(k&&k.lbl&&k.items.length>1);}
function defSet329(b){return items329(b).filter(x=>x[6]).map(x=>x[0]);}
function set329(b){const st=st329(b),ids=items329(b).map(x=>x[0]);const a=Array.isArray(st?.as)?st.as.filter(id=>ids.includes(id)):null;return a&&a.length?a:defSet329(b);}
function asMult329(b,set){
 const all=items329(b);if(!all.length)return {d:1,p:1,v:1};
 const pick=ids=>all.filter(x=>ids.includes(x[0]));
 const S=pick(set||set329(b)),D=pick(defSet329(b));
 if(!S.length||!D.length)return {d:1,p:1,v:1};
 const sd=a=>a.reduce((n,x)=>n+x[3],0),wp=a=>a.reduce((n,x)=>n+x[3]*x[4],0)/sd(a),wv=a=>a.reduce((n,x)=>n+x[3]*x[5],0)/sd(a);
 const k=K329(b),extra=S.length-D.length;
 return {d:Math.pow(sd(S)/sd(D),biz329Cfg.breadth),p:wp(S)/wp(D),v:wv(S)/wv(D)*(1+(k.waste||0)*extra)};
}

// ---------- ценники ----------
function priceKey329(b){return b.prices156??'standard';}
// Уровень цены, который сейчас действует: свой ценник 329, пока прежняя таблица 156 его не сменила; иначе — таблица.
function level329(b){const st=st329(b);return st&&Number.isFinite(st.pl)&&st.pk===priceKey329(b)?st.pl:null;}
function pricing329(b,pl){
 if(pl==null){const t=enterprisePrices156[priceKey329(b)]||enterprisePrices156.standard;return {price:t.price,demand:t.demand,table:true};}
 return {price:pl,demand:elastic329(b,pl),table:false};
}
// Спрос от цены: дороже рынка люди замечают сильнее, чем дешевле (знают, сколько это стоит у соседей) — эластичность × up.
function elastic329(b,x){const e=(K329(b)?.e??1.5)*(x>1?biz329Cfg.up:1);return Math.pow(x,-e);}
function nowLevel329(b){const pl=level329(b);return pl!=null?pl:pricing329(b,null).price;}
function tag329(b,pl,id){
 const k=K329(b),it=(id?items329(b).find(x=>x[0]===id):null)||items329(b).find(x=>set329(b).includes(x[0]))||items329(b)[0];
 if(!it)return 0;
 const kit=kitMult329(b);
 return it[2]*W329(b)*(pl??nowLevel329(b))*(it[4]||1)*(kit.p||1);
}
// Цены сменили прежним путём (конкурент 266 «Снизить цены», событие 254) — свой ценник стирается: иначе он молча
// вернулся бы, когда b.prices156 снова совпадёт с ключом, который ставил 329.
function dropLevel329(b){const st=st329(b);if(st&&st.pl!=null&&st.pk!==priceKey329(b)){delete st.pl;delete st.pk;}}
function setLevel329(b,pl){
 const st=own329(b);st.pl=pl;
 b.prices156=pl<.97?'low':pl>1.03?'high':'standard';st.pk=b.prices156;
}

// ---------- акции ----------
function promoAt329(b,t){
 const pr=st329(b)?.promo;if(!pr)return null;
 if(t>=pr.t0&&t<=pr.t1)return {on:1,d:pr.d};
 if(biz329Cfg.promo.goods.includes(kind329(b))&&t===pr.t1+1)return {hang:1,d:pr.d};
 return null;
}
function promoWhy329(b){
 const pr=st329(b)?.promo,T=s.clock.ticks;
 if(pr&&T<pr.t1)return fill329(biz329T.promoOn,{X:pct329(pr.d),M:monthsOf329[monthAt329(pr.t1)]});
 if(pr&&T<pr.t1+biz329Cfg.promo.gap)return fill329(biz329T.promoGap,{M:monthsOf329[monthAt329(pr.t1+biz329Cfg.promo.gap+1)]});
 return '';
}

// ---------- поводы ----------
function eid329Month(y){const doy=((100-10.875*(y-2024))%365.25+365.25)%365.25;return Math.min(11,Math.floor(doy/30.44));}
function occList329(cc,y){
 const t=biz329Dates[cc]||{},out=[];
 for(const [k,m] of Object.entries(t))out.push([k,m<0?eid329Month(y):m]);
 return out;
}
// Поводы, которые приходятся на расчёт тика t (месяц m): [ключ, rel] для этого вида дела.
function occAt329(b,t,m){
 const y=cal329(t).y,kind=kind329(b),out=[];
 for(const [k,om] of occList329(b.country,y)){
  if(om!==m)continue;
  const rel=biz329Occ[k]?.rel?.[kind];if(rel>0)out.push([k,rel,t]);
 }
 return out;
}
function occKey329(k,t){return k+'|'+t;}
function occDec329(b,k,t){return st329(b)?.occ?.[occKey329(k,t)]??null;}
// Ближайшие поводы, о которых пора решить: расчёт через 1…show+1 тиков (сейчас отображается месяц до повода).
function occSoon329(b){
 const out=[],T=s.clock.ticks;
 for(let k=1;k<=biz329Cfg.occ.show+1;k++){const t=T+k;for(const o of occAt329(b,t,monthAt329(t)))out.push(o);}
 return out;
}
function occCost329(b,k,rel,t){
 const O=biz329Occ[k],f=fcBase329(b);if(!f)return null; // 329 (после проверки): без истории цену не назвать — пункт без «Подготовиться»
 const m=monthAt329(t),e=fcScenario329(b,f,t,m,{occ:{[k]:0}});
 return Math.max(1,Math.round(e.sales*(O.sale?biz329Cfg.occ.saleCost:biz329Cfg.occ.cost*rel)));
}

// ---------- кухня ----------
const world329=['it','jp','cn','fr','in','mx','th','tr','kr','us','es'];
function kitchen329(b){
 const k=kind329(b);if(k==='food')return true;
 if(k!=='mixed')return false;
 const name=typeof businessById253!=='undefined'?businessById253[b.specialty]?.name||'':'';
 return /Кафана|Чайный дом|дайнер/i.test(name);
}
function cuisData329(){return typeof data277m==='function'?data277m():null;}
/* 358: с 357 «Казахская кухня» — ключ kz (был kk, как язык): кухня, выбранная в своём деле до 357 (b.biz329.kit.c 'kk'), читается как kz. Сохранение не меняется. */
function cuisKey329(key){const C=cuisData329()?.cuisines;return key==='kk'&&C&&!C.kk&&C.kz?'kz':key;}
function cuisName329(key){key=cuisKey329(key);const D=cuisData329();if(key==='intl')return 'Интернациональная кухня';return D?.cuisines?.[key]?.[0]||key;}
function cuisClass329(b,key){
 key=cuisKey329(key);const D=cuisData329(),c=D?.cuisines?.[key];if(!c)return 'home';
 if(String(c[1]).split(' ').includes(b.country))return 'home';
 const pop=(c[2]||[]).filter(d=>String(d[5]||'').split(' ').includes(b.country)).length;
 return key==='intl'||pop>=2||world329.includes(key)?'pop':'rare';
}
function cuisOptions329(b){
 const D=cuisData329();if(!D)return [];
 const C=D.cuisines,out=[],add=k=>{if(C[k]&&!out.includes(k))out.push(k);};
 for(const [k,c] of Object.entries(C))if(String(c[1]).split(' ').includes(b.country))add(k);
 try{for(const k of (typeof cuisinesOf277m==='function'?cuisinesOf277m(s):[]))add(k);}catch(e){}
 const pop=Object.entries(C).filter(([k])=>k!=='intl').map(([k,c])=>[k,(c[2]||[]).filter(d=>String(d[5]||'').split(' ').includes(b.country)).length]).filter(x=>x[1]>=2).sort((x,y)=>y[1]-x[1]);
 for(const [k] of pop.slice(0,3))add(k);
 for(const k of world329)add(k);
 add('intl');
 return out.slice(0,10);
}
function tier329(b){return typeof cityTierOf2861==='function'?cityTierOf2861(b):'mid';}
function cookLevel329(){try{return typeof profLevel318==='function'?profLevel318('cook16'):(s.skill??40)*.6;}catch(e){return 30;}}
function chefOk329(b){return typeof business263!=='undefined'&&['self','partial'].includes(b.mode263)&&(typeof businessPresent263!=='function'||businessPresent263(b));}
function kitMult329(b,kit){
 kit=kit===undefined?st329(b)?.kit:kit;
 if(!kit||!kitchen329(b))return {d:1,p:1,v:1};
 const C=biz329Cfg.kit,tr=tier329(b),cl=C.cls[cuisClass329(b,kit.c)]||C.cls.home;
 let d=cl.d[tr]??1,p=cl.p,v=1;
 if(kit.st==='exp'){p*=C.exp.p;v*=C.exp.v;d*=C.exp.d[tr]??1;}
 if(kit.chef&&chefOk329(b)){const x=Math.max(0,Math.min(1,(cookLevel329()-C.chef.lo)/C.chef.span));d*=C.chef.d[0]+C.chef.d[1]*x;p*=C.chef.p[0]+C.chef.p[1]*x;}
 return {d,p,v};
}
function menu329(b,key){
 key=cuisKey329(key);const D=cuisData329(),c=D?.cuisines?.[key];if(!c)return [];
 const list=(c[2]||[]).slice(),here=list.filter(d=>String(d[5]||'').split(' ').includes(b.country)),pool=here.length>=3?here:list;
 const out=[];let i=0;
 while(out.length<3&&i<pool.length*3){const d=pool[Math.floor(h2752('329|menu|'+b.id+'|'+key+'|'+i)*pool.length)%pool.length];if(d&&!out.includes(d))out.push(d);i++;}
 return out;
}

// ---------- все множители месяца ----------
// over — то, что сравнивает прогноз: {as, pl, promo:{d}|null, occ:{ключ:1|0}, kit}
function mult329(b,t,m,over={}){
 const st=st329(b),kind=kind329(b);
 const a=asMult329(b,'as' in over?over.as:undefined);
 const kt=kitMult329(b,'kit' in over?over.kit:undefined);
 let d=a.d*kt.d,p=a.p*kt.p,v=a.v*kt.v,c=biz329Cfg.cap[kind]||1;
 // Чек дороже или дешевле из-за набора или кухни — тоже цена: часть людей уходит или приходит (эластичность × asE,
 // без надбавки up: это другой товар, а не тот же дороже, чем у соседей).
 if(p!==1)d*=Math.pow(p,-(K329(b)?.e??1.5)*biz329Cfg.asE);
 const pl='pl' in over?over.pl:level329(b),pr=pl!=null?pricing329(b,pl):null;
 const e=K329(b)?.e??1.5;
 let pro=promoAt329(b,t);
 if('promo' in over){const o=over.promo;pro=!o?null:t===o.t0?{on:1,d:o.d}:biz329Cfg.promo.goods.includes(kind)&&t===o.t0+1?{hang:1,d:o.d}:null;}
 if(pro?.on){p*=1-pro.d;d*=Math.pow(1-pro.d,-e)*(1+biz329Cfg.promo.buzz*pro.d);}
 else if(pro?.hang)d*=1-biz329Cfg.promo.hang*pro.d;
 for(const [k,rel] of occAt329(b,t,m)){
  const O=biz329Occ[k],dec=over.occ&&k in over.occ?over.occ[k]:(occDec329(b,k,t)?.y??0);
  if(!dec)continue;
  if(O.sale){p*=biz329Cfg.occ.price;d*=Math.pow(biz329Cfg.occ.price,-e)*(1+rel);}
  else d*=1+rel;
  c*=1+biz329Cfg.occ.cap*rel;
 }
 return {d,p,v,c,pr};
}
// Покупателей у набора или кухни — как в mult329: вес позиций и цена чека (эластичность × asE).
function dOf329(b,m){return m.d*(m.p!==1?Math.pow(m.p,-(K329(b)?.e??1.5)*biz329Cfg.asE):1);}
function unit329(m){return m.d===1&&m.p===1&&m.v===1&&m.c===1&&!m.pr;}

// ---------- месяц дела ----------
// Выработка места по виду (biz329Cfg.unit): гостиница и кемпинг — ночь стоит больше, чем час мастера; кэш 265 не меняется.
if(typeof businessUnit263==='function'){
 const unitBase329=businessUnit263;
 businessUnit263=function(b,...a){const u=unitBase329.call(this,b,...a);const k=b?biz329Cfg.unit?.[kind329(b)]:null;return k&&Number.isFinite(u)?u*k:u;};
}
enterpriseMarket165=function(b,...a){
 const m=B329.market.call(this,b,...a);
 if(m&&ctx329&&ctx329.b===b&&ctx329.v!==1&&Number.isFinite(m.variable))m.variable=Math.min(.95,m.variable*ctx329.v);
 return m;
};
enterpriseLocationMonth168=function(b,...a){
 if(!b||!s||s.dead||b.status!=='active'||!(b.last<s.clock.ticks))return B329.month.call(this,b,...a);
 const T=s.clock.ticks,M=s.clock.month??0,prevCalc=calc329;
 calc329={T,M};
 try{return month329(b,T,M,a);}finally{calc329=prevCalc;}
};
function month329(b,T,M,a){
 try{dropLevel329(b);auto329(b,T,M);}catch(e){console.error(e);}
 try{if(typeof businessUnit263==='function')businessUnit263(b);}catch(e){}
 let m;try{m=mult329(b,T,M);}catch(e){console.error(e);m={d:1,p:1,v:1,c:1,pr:null};}
 const key=priceKey329(b),oldPrice=enterprisePrices156[key];
 let mod=null,spaces=null;
 if(m.d!==1||m.p!==1){const cs=typeof businessState254==='function'?businessState254(b):null;if(cs){mod={case:'biz329',until:T,demand:m.d,price:m.p};cs.modifiers.push(mod);}}
 if(m.pr&&oldPrice)enterprisePrices156[key]={label:oldPrice.label,price:m.pr.price,demand:m.pr.demand};
 if(m.c!==1){spaces=Object.values(enterpriseSpaces157).map(x=>[x,x.capacity]);for(const [x,c] of spaces)x.capacity=c*m.c;}
 const prev=ctx329;ctx329={b,v:m.v};
 const pt=(m.pr||oldPrice||{price:1}).price,pd=(m.pr||oldPrice||{demand:1}).demand;
 let out;
 try{out=B329.month.call(null,b,...a);}
 finally{
  ctx329=prev;
  if(oldPrice)enterprisePrices156[key]=oldPrice;
  if(spaces)for(const [x,c] of spaces)x.capacity=c;
  if(mod&&b.cases254?.modifiers)b.cases254.modifiers=b.cases254.modifiers.filter(x=>x!==mod);
 }
 const h=b.history?.at(-1);
 if(h&&h.tick===T){
  h.p329={d:+m.d.toFixed(4),p:+m.p.toFixed(4),v:+m.v.toFixed(4),c:+m.c.toFixed(4),pt:+pt.toFixed(4),pd:+pd.toFixed(4),s:+season329(b,M).toFixed(4)};
  const st=st329(b);
  if(st?.due>0){h.costs+=st.due;h.paid=(h.paid||0)+st.due;h.once329=(h.once329||0)+st.due;st.due=0;}
 }
 return out;
}
// Разовые траты 329 (подготовка к поводу) — не ежемесячный расход: прогноз и статус 272 их не крутят.
if(B329.health)bzHealth272=function(hist,...a){
 if(Array.isArray(hist)&&hist.some(h=>h?.once329>0))hist=hist.map(h=>h?.once329>0?{...h,costs:(h.costs||0)-h.once329}:h);
 return B329.health.call(this,hist,...a);
};

// ---------- прогноз ----------
// По последним трём месяцам: спрос без множителей 329 и сезона, мощность без 329, цена сверх ценника и 329. Вторая точка
// 272 (bzBranchMonth272: спрос — от спроса первой точки, та же цена и доля расходов) — так же по её строке в истории
// (h.branch272); у «серии / команды» (unit272) мощность не зависит от помещения — без множителя мощности 329.
function fcBase329(b){
 const hs=(b.history||[]).filter(h=>Number.isFinite(h?.demand263)&&Number.isFinite(h?.capacity263)&&h.capacity263>0&&h.sales>0).slice(-3);
 if(!hs.length)return null;
 const UW=(typeof businessUnit263==='function'?businessUnit263(b):2.2)*W329(b);
 let D=0,C=0,P=0,bD=0,bC=0,bP=0,bn=0,old=false;
 const tab=pricing329(b,null),unit=!!b.branch159?.unit272;
 for(const h of hs){
  const q=h.p329||{},dd=q.d||1,cc=q.c||1,pp=q.p||1,pt=q.pt||tab.price,pd=q.pd||tab.demand;
  const sm=q.s||season329(b,monthAt329(h.tick));
  const bs=h.branch272?(h.branchSales||0):0;
  if(!h.branch272&&h.branchSales>0)old=true;
  const primary=Math.max(0,(h.sales||0)-(h.branchSales||0)-(h.books272||0));
  const served=Math.min(h.demand263,h.capacity263);
  D+=h.demand263/(dd*pd*sm);C+=h.capacity263/cc;
  P+=served>0?primary/(UW*served*pp*pt):1;
  if(b.branch159&&h.branch272){
   const x=h.branch272,sv=Math.min(x.demand,x.capacity);
   bD+=x.demand/(dd*pd*sm);bC+=unit?x.capacity:x.capacity/cc;bP+=sv>0?bs/(UW*sv*pp*pt):0;bn++;
  }
 }
 const n=hs.length,mk=B329.market.call(null,b);
 const br=b.branch159&&bn?{D:bD/bn,C:bC/bn,P:bP/bn,unit}:null;
 return {D:D/n,C:C/n,P:P/n,UW,v:mk?.variable??.3,br,noBranch:!!b.branch159&&!br||old};
}
// Ожидание min(спрос × U, мощность) при разбросе спроса месяца U ~ U(0,85; 1,15) (business263: .85 + random·.3):
// у дела на границе мощности наценка то срезает клиентов, то нет — прогноз берёт среднее, а не середину.
function emin329(D,C){
 const lo=.85,hi=1.15;if(!(D>0))return 0;if(D*hi<=C)return D;if(D*lo>=C)return C;
 const u=C/D;return (D*(u*u-lo*lo)/2+C*(hi-u))/(hi-lo);
}
function fcScenario329(b,f,t,m,over){
 const x=mult329(b,t,m,over),pr=x.pr||pricing329(b,null),sm=season329(b,m);
 const D=f.D*sm*x.d*pr.demand,C=f.C*x.c;
 let sales=f.UW*emin329(D,C)*f.P*x.p*pr.price;
 if(f.br){const g=f.br;sales+=f.UW*emin329(g.D*sm*x.d*pr.demand,g.unit?g.C:g.C*x.c)*g.P*x.p*pr.price;}
 return {sales,gross:sales*(1-Math.min(.95,f.v*x.v)),D,C};
}
// Разница прибыли месяца t (и спада после акции) между нынешним и over; cost — разовая трата.
function fc329(b,over,t,m,cost=0){
 const f=fcBase329(b);if(!f)return null;
 t=t??nextTick329();m=m??monthAt329(t);
 if(over.promo)over={...over,promo:{d:over.promo.d,t0:t}};
 const a=fcScenario329(b,f,t,m,{}),z=fcScenario329(b,f,t,m,over);
 let dp=z.gross-a.gross,ds=z.sales-a.sales;
 // Акция у дела с товаром: спад в следующем месяце — тоже в прогнозе.
 if(over.promo&&biz329Cfg.promo.goods.includes(kind329(b))){
  const a2=fcScenario329(b,f,t+1,(m+1)%12,{}),z2=fcScenario329(b,f,t+1,(m+1)%12,over);
  dp+=z2.gross-a2.gross;ds+=z2.sales-a2.sales;
 }
 return {dp:dp-cost,ds,base:a,alt:z,cost,noBranch:f.noBranch};
}
// Месяц к месяцу выручка дела колеблется (±15% спроса, события 153/254/266): прогноз — ожидание. Разница меньше этого
// шума (noise доли ожидаемой выручки месяца) — «почти та же», числом её не показываем.
function fcText329(b,r){
 if(!r)return biz329T.noHist;
 const tail=r.noBranch?biz329T.fcNoBranch:'';
 if(Math.abs(r.dp)<Math.max(1,W329(b)*.01,biz329Cfg.noise*(r.base?.sales||0)))return biz329T.fcSame+tail;
 return fill329(biz329T.fc,{X:sign329(b,r.dp)})+tail;
}

// ---------- решения ----------
function rec329(b,kind,text){
 try{log(biz329T.rec[kind]+' · '+b.title,text,'Своё дело');}catch(e){}
}
function saveAssort329(id,set){
 const b=byId329(id);if(!b||!local329(b))return false;
 const ids=items329(b).map(x=>x[0]);set=(set||[]).filter(x=>ids.includes(x));
 if(!set.length||set.length>biz329Cfg.max)return false;
 const def=defSet329(b),same=set.length===def.length&&set.every(x=>def.includes(x));
 const st=own329(b);if(same)delete st.as;else st.as=set.slice();
 rec329(b,'as',items329(b).filter(x=>set.includes(x[0])).map(x=>x[1]).join(', ')+'.');
 save();render();return true;
}
function saveLevel329(id,pl){
 const b=byId329(id);if(!b||!local329(b)||!biz329Cfg.levels.includes(pl))return false;
 setLevel329(b,pl);
 rec329(b,'price',cap329(K329(b)?.tag||'покупка')+' — '+money329(b,tag329(b,pl))+'.');
 save();render();return true;
}
function startPromo329(id,d){
 const b=byId329(id);if(!b||!local329(b)||promoWhy329(b)||!biz329Cfg.promo.d.includes(d))return false;
 const t=nextTick329();own329(b).promo={d,t0:t,t1:t};
 rec329(b,'promo',fill329('скидка {X} весь {M}.',{X:pct329(d),M:monthName329(monthAt329(t))}));
 save();render();return true;
}
function monthName329(m){return ['январь','февраль','март','апрель','май','июнь','июль','август','сентябрь','октябрь','ноябрь','декабрь'][((m%12)+12)%12];}
function cap329(t){t=String(t||'');return t.charAt(0).toUpperCase()+t.slice(1);}
function decideOcc329(id,k,t,yes,by){
 const b=byId329(id)||ownedEnterprises168().find(x=>x.id===id&&x.status==='active');
 if(!b||occDec329(b,k,t))return false;
 const o=occAt329(b,t,monthAt329(t)).find(x=>x[0]===k);if(!o)return false;
 const st=own329(b);st.occ??={};
 // Старые решения (поводы прошли) не копятся.
 for(const key of Object.keys(st.occ))if(+key.split('|')[1]<s.clock.ticks-12)delete st.occ[key];
 if(yes){
  const cost=occCost329(b,k,o[1],t);
  if(!(cost>0)||!(b.cash>=cost))return false;
  b.cash-=cost;st.due=(st.due||0)+cost;
  st.occ[occKey329(k,t)]={y:1,cost,by:by||'player'};
  if(by!=='manager'&&by!=='bench')rec329(b,'occ',fill329(biz329T.occDone,{N:biz329Occ[k].n})+' · '+money329(b,cost)+'.');
 }else st.occ[occKey329(k,t)]={y:0,by:by||'player'};
 if(by==='manager'&&yes)st.mgr={t:s.clock.ticks,k};
 if(!by)try{save();render();}catch(e){}
 return true;
}
function saveKit329(id,kit){
 const b=byId329(id);if(!b||!local329(b)||!kitchen329(b))return false;
 const st=own329(b);
 if(!kit||!cuisData329()?.cuisines?.[kit.c])return false;
 st.kit={c:kit.c,st:kit.st==='exp'?'exp':'trad',chef:!!kit.chef};
 rec329(b,'kit',cuisName329(kit.c)+(kit.st==='exp'?', экспериментальная подача':'')+(kit.chef?', вы сами у плиты':'')+'.');
 save();render();return true;
}

// ---------- управляющий и стенд ----------
function monthCosts329(b){
 const h=(b.history||[]).slice(-3).map(x=>(x.costs||0)-(x.once329||0)-(x.stage286||0)-(x.once317||0));
 return h.length?Math.max(0,...h):0;
}
function auto329(b,T,M){
 const mgr=typeof managerOn277c==='function'&&managerOn277c(b),bench=webBench329();
 if(!mgr&&!bench)return;
 // Повод этого месяца: подготовиться, если прогноз в плюсе и на счёте хватает ещё и на месяц расходов.
 for(const [k,rel,t] of occAt329(b,T,M)){
  if(occDec329(b,k,t))continue;
  const cost=occCost329(b,k,rel,t),r=cost>0?fc329(b,{occ:{[k]:1}},t,M,cost):null;
  const yes=!!r&&r.dp>0&&b.cash>=cost+monthCosts329(b);
  decideOcc329(b.id,k,t,yes,mgr?'manager':'bench');
 }
 if(!bench)return;
 const age=T-(b.opened159??T);
 if(age<2||age%biz329Cfg.bench.every!==2)return;
 // Ценник и набор, лучшие по прогнозу.
 let best={dp:0,pl:undefined};
 for(const pl of biz329Cfg.levels){const r=fc329(b,{pl},T,M);if(r&&r.dp>best.dp)best={dp:r.dp,pl};}
 if(best.pl!==undefined)setLevel329(b,best.pl);
 if(hasAssort329(b)){
  const ids=items329(b).map(x=>x[0]),sets=[];
  for(let mask=1;mask<1<<ids.length;mask++){const a=ids.filter((x,i)=>mask&(1<<i));if(a.length<=biz329Cfg.max)sets.push(a);}
  let top={dp:0,as:null};
  for(const as of sets){const r=fc329(b,{as},T,M);if(r&&r.dp>top.dp)top={dp:r.dp,as};}
  if(top.as)own329(b).as=top.as;
 }
}
if(B329.mgrLine)managerLine277c=function(b,...a){
 let line=B329.mgrLine.call(this,b,...a)||'';
 try{const m=st329(b)?.mgr,d=m&&Object.entries(st329(b).occ||{}).find(([key,v])=>key.split('|')[0]===m.k&&v.by==='manager'&&v.y);if(m&&d&&s.clock.ticks-m.t<=3&&biz329Occ[m.k])line+=fill329(biz329T.mgr,{N:biz329Occ[m.k].n});}catch(e){}
 return line;
};

// ---------- шанс в событиях дела 254 ----------
const rolled329=new Set(biz329Cfg.chance.ops);
// Основа шанса по действию — из самого каталога (средний шанс вариантов с этим действием), притянутая к среднему по
// всему каталогу (shrink): общий уровень событий тот же, что до 329 (≈ 0,6), а разница между вариантами — от положения
// дела. Поправки отсчитываются от обычного дела «сам» (без сотрудников, запас на два месяца, свежесть 0,9, навык 50,
// доверие 50, дело старше года): у него шанс в среднем прежний, люди, деньги и опыт — сверху, нехватка — вниз.
let base329=null;
function opBase329(op){
 if(!base329){
  base329={};const all=[],by={};
  try{for(const e of businessEvents254)e.choices.forEach((c,i)=>{const t=businessPlans254[e.kind]?.[i];if(!t)return;all.push(c.p);(by[t[0]]??=[]).push(c.p);});}catch(e){}
  const m=all.length?all.reduce((a,x)=>a+x,0)/all.length:.6;base329._all=m;
  for(const [k,a] of Object.entries(by))base329[k]=m+biz329Cfg.chance.shrink*(a.reduce((x,y)=>x+y,0)/a.length-m);
 }
 return base329[op]??base329._all;
}
function chance329(b,q,index,plan){
 const C=biz329Cfg.chance,e=typeof businessIndex254!=='undefined'?businessIndex254[q.event]:null;
 const op=plan.op,F=biz329T.f,plus=[],minus=[];
 let p=opBase329(op);
 const add=(x,good,bad)=>{if(!x)return;p+=x;if(x>=.03&&good)plus.push(good);if(x<=-.03&&bad)minus.push(bad);};
 const staff=typeof enterpriseStaff155==='function'?enterpriseStaff155(b).length:0,h=b.history?.at(-1);
 const cov=h?.cover272??1,fresh=b.fresh263??1,sk=((s.skill??50)-50)/50,fit=b.fit263??1;
 const rw=h&&h.costs>0?b.cash/h.costs:2,age=s.clock.ticks-(b.opened159??s.clock.ticks);
 const slack=h&&h.capacity263>0?h.demand263<h.capacity263*.9:false,busy=h&&h.capacity263>0?h.demand263>h.capacity263*1.1:false;
 const cust=q.customer&&typeof living==='function'?living(q.customer):null,tr=cust?.inner?.trust;
 const trust=x=>{if(tr==null)return;const v=(tr-50)/50*x;add(v,F.trust,F.distrust);};
 const cash=(hi,lo)=>{if(rw>=4)add(hi,F.cash);else if(rw<.7)add(-lo,null,F.nocash);};
 const skill=x=>add(sk*x,F.skill,F.noskill);
 switch(op){
  case 'advertise':add((fresh-.9)*.5,F.fresh,F.tired);add((fit-1)*.15,F.fit,F.nofit);if((b.adUntil156??0)>s.clock.ticks)add(-.08,null,F.ads);if(slack)add(.05,F.slack);break;
  case 'improve':skill(.1);if(staff)add(.05,F.staff);if(b.equipment156)add(.05,F.equip);break;
  case 'shift':add(.06*Math.min(staff,3),F.staff);if(cov<1)add(-.1,null,F.cover);break;
  case 'contract':skill(.08);if(staff)add(.04*Math.min(staff,2),F.staff);cash(.04,.06);if(index>0)p+=.04;break;
  case 'repair':skill(.08);if(b.equipment156)add(.06,F.equip);if(staff)add(.03,F.staff);break;
  case 'protect':case 'supplier':cash(.06,.06);if(staff)add(.03,F.staff);if(index>0)p-=.03;break;
  case 'documents':skill(.05);add(age>24?.06:0,F.old);break;
  case 'discount':if(slack)add(.1,F.slack);if(busy)add(-.05,null,F.busy);break;
  case 'return':add(age>24?.05:age<6?-.05:0,F.old,F.young);break;
  case 'loyalty':trust(.15);add((fit-1)*.15,F.fit,F.nofit);break;
  case 'claim':case 'report':case 'dispute':skill(.06);add(age>24?.03:0,F.old);break;
  default:trust(.2);
 }
 // Число из каталога — лёгкая поправка вокруг среднего по событию; плюс разброс по жизни и событию.
 if(e?.choices?.length){const ps=e.choices.map(c=>c.p),mean=ps.reduce((a,x)=>a+x,0)/ps.length;p+=C.jit*((e.choices[index]?.p??mean)-mean);}
 p+=(h2752('329|ev|'+b.id+'|'+q.event+'|'+index)-.5)*.08;
 p=Math.max(C.lo,Math.min(C.hi,p));
 return {p:+p.toFixed(3),plus,minus};
}
if(B329.plan254)businessPlan254=function(b,q,index,...a){
 const plan=B329.plan254.call(this,b,q,index,...a);
 try{if(plan&&b&&q&&rolled329.has(plan.op)&&q.status!=='scheduled')plan.p=chance329(b,q,index,plan).p;}catch(e){console.error(e);}
 return plan;
};
// Ответ события 254 «Повысить цену» при своём ценнике: ценник на ступень выше (таблица 156 ставила бы «Выше рынка»,
// а при ценнике уже выше рынка ничего бы не менялось, хотя запись — «Новые цены применены»).
if(B329.apply254)businessApply254=function(b,q,success,...a){
 const st=st329(b),pl=st?.pl!=null&&st.pk===priceKey329(b)?st.pl:null;
 const out=B329.apply254.call(this,b,q,success,...a);
 try{
  if(out&&b&&pl!=null&&success&&q?.plan?.op==='price'){const L=biz329Cfg.levels,up=L.find(x=>x>pl+1e-9);setLevel329(b,up??pl);}
  else if(b)dropLevel329(b);
 }catch(e){console.error(e);}
 return out;
};
function chanceLine329(b,q,index,plan){
 const c=chance329(b,q,index,plan);
 return fill329(biz329T.chance,{X:pct329(c.p)})+(c.plus.length?'. '+biz329T.helps+c.plus.join(', '):'')+(c.minus.length?'. '+biz329T.hurts+c.minus.join(', '):'')+'.';
}
if(B329.open254)businessOpen254=function(id,...a){
 const found=typeof businessCase254==='function'?businessCase254(id):null;
 if(!found)return B329.open254.call(this,id,...a);
 const {b,q}=found,showBase=show;
 show=function(title,text,opts=[],...rest){
  show=showBase;
  const out=(opts||[]).map((o,i)=>{
   if(!o)return o;
   let plan=null;try{plan=businessPlan254(b,q,i);}catch(e){}
   if(!plan||!rolled329.has(plan.op)||o.disabled)return o;
   const pc=Math.round(100*plan.p),fn=o.fn;
   return {...o,hint:(o.hint?o.hint+' · ':'')+'шанс '+pc+'%',fn:()=>{
    const sb=show;
    show=function(t2,x2,o2,...r2){show=sb;return sb.call(this,t2,String(x2||'')+'\n'+chanceLine329(b,q,i,plan),o2,...r2);};
    try{return fn();}finally{show=sb;}
   }};
  });
  return showBase.call(this,title,text,out,...rest);
 };
 try{return B329.open254.call(this,id,...a);}finally{show=showBase;}
};

// ---------- окна ----------
function card329(spec,fn){
 const card=typeof nextCard273!=='undefined';
 if(card)nextCard273=spec;
 try{return fn();}finally{if(card)nextCard273=null;}
}
function back329(b){if(typeof selectEnterprise168==='function'&&s.enterprise152?.id!==b.id)selectEnterprise168(b.id);enterpriseMenu152();}
function asNames329(b,set){return items329(b).filter(x=>(set||set329(b)).includes(x[0])).map((x,i)=>i&&/^[А-ЯЁ][а-яё]/.test(x[1])?x[1].charAt(0).toLowerCase()+x[1].slice(1):x[1]).join(', ');} /* 275.92: внутри списка — со строчной */
function nextOcc329(b){
 const T=s.clock.ticks;
 for(let k=1;k<=13;k++){const t=T+k,o=occAt329(b,t,monthAt329(t));if(o.length)return [o[0][0],o[0][1],t];}
 return null;
}
function shopMenu329(id){
 const b=byId329(id);if(!b)return;
 const k=K329(b),kit=kitchen329(b),why=local329(b)?'':biz329T.none;
 const pr=st329(b)?.promo,pw=promoWhy329(b),soon=occSoon329(b).filter(o=>!occDec329(b,o[0],o[2])),nx=nextOcc329(b);
 const tag=k?.tag||'покупка';
 const opts=[
  ...(hasAssort329(b)?[{label:k.lbl,hint:asNames329(b),disabled:!!why,why,fn:()=>assortMenu329(id)}]:[]),
  ...(kit?[{label:'Кухня',hint:st329(b)?.kit?cuisName329(st329(b).kit.c):'как раньше',disabled:!!why,why,fn:()=>kitchenMenu329(id)}]:[]),
  {label:'Ценники',hint:cap329(tag)+' — '+money329(b,tag329(b)),disabled:!!why,why,fn:()=>priceMenu329(id)},
  {label:'Акция',hint:pw||'скидка на месяц',disabled:!!why||!!pw,why:why||pw,fn:()=>promoMenu329(id)},
  ...soon.map(o=>({label:biz329Occ[o[0]].soon,hint:in329(monthAt329(o[2])),disabled:!!why,why,fn:()=>occMenu329(id,o[0],o[2])})),
  {label:'Назад',fn:()=>back329(b)}
 ];
 const sub=biz329T.hub+(fcBase329(b)?'':' '+biz329T.noHist);
 return card329({kind:'shop329',area:'Своё дело',title:kit?biz329T.cardKit:biz329T.card,h2:'hide',build:()=>{
  const c={rows:[],need:[],more:[],main:[k?.lbl||'Ценники','Кухня','Ценники'],foot:['Назад'],text:false,sub};
  if(hasAssort329(b))c.rows.push({label:k.lbl,value:asNames329(b),note:st329(b)?.as?'':'как раньше'});
  if(kit){const kt=st329(b)?.kit;c.rows.push({label:'Кухня',value:kt?cuisName329(kt.c):'как раньше',note:kt?(kt.st==='exp'?'экспериментальная подача':'традиционная подача')+(kt.chef?' · вы у плиты':''):''});}
  const pl=nowLevel329(b);
  c.rows.push({label:'Ценник',value:cap329(tag)+' — '+money329(b,tag329(b)),note:(pl===1?'на уровне рынка':dpct329(pl)+' к рынку')});
  c.rows.push({label:'Акция',value:pr&&s.clock.ticks<pr.t1?fill329(biz329T.promoOn,{X:pct329(pr.d),M:monthsOf329[monthAt329(pr.t1)]}):'нет',note:pw&&!(pr&&s.clock.ticks<pr.t1)?pw:''});
  if(nx){const d=occDec329(b,nx[0],nx[2]);c.rows.push({label:'Ближайший повод',value:biz329Occ[nx[0]].n+' · '+in329(monthAt329(nx[2])),note:d?(d.y?'готовитесь':'не готовитесь'):''});}
  c.main=[k?.lbl,kit?'Кухня':null,'Ценники','Акция',...soon.map(o=>biz329Occ[o[0]].soon)].filter(Boolean);
  return c;
 }},()=>show(kit?biz329T.cardKit:biz329T.card,sub,opts));
}
// Ассортимент: черновик — память страницы.
function assortMenu329(id){
 const b=byId329(id);if(!b||!hasAssort329(b))return b?shopMenu329(id):undefined;
 const k=K329(b),key='as|'+id,cur=set329(b),away=local329(b)?'':biz329T.away;
 const set=draft329[key]=Array.isArray(draft329[key])?draft329[key]:cur.slice();
 const r=fc329(b,{as:set});
 const opts=[
  ...k.items.map(x=>{const on=set.includes(x[0]);
   const blocked=away||(!on&&set.length>=biz329Cfg.max?biz329T.asMax:on&&set.length<=1?biz329T.asMin:'');
   return {label:(on?'✓ ':'')+x[1],hint:money329(b,x[2]*W329(b)*nowLevel329(b)*x[4]*kitMult329(b).p)+' · '+(on?'в наборе':'добавить'),disabled:!!blocked,why:blocked,
    fn:()=>{const i=set.indexOf(x[0]);if(i>=0)set.splice(i,1);else set.push(x[0]);assortMenu329(id);}};}),
  {label:biz329T.asSave,hint:biz329T.asSaveHint+' · '+fcText329(b,r),disabled:!!away,why:away,fn:()=>{if(!saveAssort329(id,set))return toast(biz329T.none);delete draft329[key];shopMenu329(id);}},
  {label:biz329T.asDefault,hint:asNames329(b,defSet329(b)),disabled:!!away,why:away,fn:()=>{draft329[key]=defSet329(b).slice();assortMenu329(id);}},
  {label:'Назад',fn:()=>{delete draft329[key];shopMenu329(id);}}
 ];
 return card329({kind:'assort329',area:'Своё дело',title:k.lbl,h2:'hide',build:()=>{
  const c={rows:[],need:[],more:[],main:[biz329T.asSave],settings:k.items.map(x=>new RegExp('^(✓ )?'+x[1].replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'$')),settingsTitle:k.lbl,foot:[biz329T.asDefault,'Назад'],text:false,sub:biz329T.asIntro};
  const a=asMult329(b,set);
  c.rows.push({label:'Сейчас в наборе',value:asNames329(b,set)||'—'});
  c.rows.push({label:'Покупателей',value:dpct329(dOf329(b,a)),note:'к прежнему набору'});
  c.rows.push({label:'Средний чек',value:dpct329(a.p)});
  c.rows.push({label:'Закупка и списания',value:dpct329(a.v)});
  c.rows.push({label:'Прогноз',value:r?fcText329(b,r):biz329T.noHist});
  return c;
 }},()=>show(k.lbl,biz329T.asIntro,opts));
}
function priceMenu329(id,from){
 const b=byId329(id);if(!b)return;
 const k=K329(b),tag=k?.tag||'покупка',cur=nowLevel329(b),lv=level329(b),away=local329(b)?'':biz329T.away;
 // Прежние цены «Выше / Ниже рынка» (таблица 156: своя доля спроса) — отдельной строкой «сейчас»; ценники 329 их заменяют.
 const legacy=lv==null&&priceKey329(b)!=='standard'?enterprisePrices156[priceKey329(b)]:null;
 const back=()=>from==='dev'?enterpriseDevelopmentMenu156(b):shopMenu329(id);
 const opts=[
  ...(legacy?[{label:'Ценник · '+money329(b,tag329(b,legacy.price)),hint:fill329(biz329T.priceLegacy,{X:legacy.label.toLowerCase(),P:dpct329(legacy.price),D:dpct329(legacy.demand)}),disabled:true,why:biz329T.priceNow,fn:()=>{}}]:[]),
  ...biz329Cfg.levels.map(pl=>{const r=fc329(b,{pl}),now=lv!=null?pl===lv:!legacy&&Math.abs(pl-cur)<.001;
   const pd=pricing329(b,pl),pc=pricing329(b,lv);
   return {label:'Ценник · '+money329(b,tag329(b,pl)),hint:(pl===1?'как у всех':dpct329(pl)+' к рынку')+' · покупателей '+dpct329(pd.demand/pc.demand)+(now?'':' · '+fcText329(b,r)) /* 275.92: «сейчас» — в причине серой кнопки */,
    disabled:now||!!away,why:now?biz329T.priceNow:away,fn:()=>{if(!saveLevel329(id,pl))return toast(biz329T.none);back();}};}),
  {label:'Назад',fn:back}
 ];
 const sub=fill329(biz329T.priceIntro,{X:tag});
 return card329({kind:'price329',area:'Своё дело',title:'Ценники',h2:'hide',build:()=>{
  const c={rows:[],need:[],more:[],main:[],settings:[/^Ценник · /],settingsTitle:'Цена',foot:['Назад'],text:false,sub};
  c.rows.push({label:'Сейчас',value:cap329(tag)+' — '+money329(b,tag329(b)),note:legacy?fill329(biz329T.priceOld,{X:legacy.label.toLowerCase()}):''});
  for(const x of items329(b).filter(x=>set329(b).includes(x[0])).slice(0,3))if(items329(b).length>1)c.rows.push({label:x[1],value:money329(b,x[2]*W329(b)*cur*x[4]*kitMult329(b).p)});
  return c;
 }},()=>show('Ценники',sub,opts));
}
function promoMenu329(id){
 const b=byId329(id);if(!b)return;
 const why=promoWhy329(b)||(local329(b)?'':biz329T.none),goods=biz329Cfg.promo.goods.includes(kind329(b));
 const opts=[
  ...biz329Cfg.promo.d.map(d=>{const r=fc329(b,{promo:{d}});
   return {label:'Скидка '+pct329(d)+' на месяц',hint:monthName329(monthAt329(nextTick329()))+' · '+fcText329(b,r)+(r?' · '+fill329(biz329T.fcSales,{X:sign329(b,r.ds)}):''),disabled:!!why,why,
    fn:()=>{if(!startPromo329(id,d))return toast(why||biz329T.none);shopMenu329(id);}};}),
  {label:'Назад',fn:()=>shopMenu329(id)}
 ];
 const sub=biz329T.promoIntro+(goods?biz329T.promoHang:'');
 return card329({kind:'promo329',area:'Своё дело',title:'Акция',h2:'hide',build:()=>{
  const c={rows:[],need:[],more:[],main:biz329Cfg.promo.d.map(d=>'Скидка '+pct329(d)+' на месяц'),foot:['Назад'],text:false,sub};
  if(why)c.rows.push({label:'Акция',value:why});
  return c;
 }},()=>show('Акция',sub,opts));
}
function occMenu329(id,k,t){
 const b=byId329(id);if(!b)return;
 const O=biz329Occ[k],o=occAt329(b,t,monthAt329(t)).find(x=>x[0]===k),dec=occDec329(b,k,t);
 if(!O||!o||t<=s.clock.ticks)return toast('Этот повод уже прошёл.');
 const cost=occCost329(b,k,o[1],t),r=cost>0?fc329(b,{occ:{[k]:1}},t,monthAt329(t),cost):null;
 const why=!local329(b)?biz329T.away:!(cost>0)?biz329T.noHist:b.cash>=cost?'':'На счёте дела '+money329(b,Math.max(0,b.cash))+', подготовка стоит '+money329(b,cost);
 const yes=O.sale?biz329T.occYesSale:cost>0?fill329(biz329T.occYes,{X:money329(b,cost)}):biz329T.occYesNo,no=O.sale?biz329T.occNoSale:biz329T.occNo;
 const sub=fill329(O.sale?biz329T.occSale:biz329T.occIntro,{N:O.n,M:in329(monthAt329(t)),X:pct329(1-biz329Cfg.occ.price)});
 const opts=[
  {label:yes,hint:cost>0?(O.sale?money329(b,cost)+' на рекламу · ':'со счёта дела сразу · ')+fcText329(b,r):biz329T.noHist,disabled:!!dec||!!why,why:dec?'Вы уже решили':why,fn:()=>{if(!decideOcc329(id,k,t,true))return toast(why||biz329T.none);shopMenu329(id);}},
  {label:no,hint:'выручка как обычно',disabled:!!dec||!local329(b),why:dec?'Вы уже решили':local329(b)?'':biz329T.away,fn:()=>{decideOcc329(id,k,t,false);shopMenu329(id);}},
  {label:'Назад',fn:()=>shopMenu329(id)}
 ];
 return card329({kind:'occ329',area:'Своё дело',title:O.n,h2:'hide',build:()=>{
  const c={rows:[],need:[],more:[],main:[O.sale||!(cost>0)?yes:/^Подготовиться · /,no],foot:['Назад'],text:false,sub};
  c.rows.push({label:'Когда',value:cap329(in329(monthAt329(t)))});
  if(r)c.rows.push({label:'Прогноз',value:fcText329(b,r),note:'с учётом '+(O.sale?'скидки и рекламы':'затрат на подготовку')});
  if(dec)c.rows.push({label:'Решено',value:dec.y?'готовитесь':'не готовитесь'});
  return c;
 }},()=>show(O.n+' · '+b.title,sub,opts));
}
function kitchenMenu329(id){
 const b=byId329(id);if(!b||!kitchen329(b))return b?shopMenu329(id):undefined;
 const key='kit|'+id,cur=st329(b)?.kit||null;
 const list=cuisOptions329(b);
 const kit=draft329[key]=draft329[key]||{c:cur?.c||list[0],st:cur?.st||'trad',chef:!!cur?.chef};
 const r=fc329(b,{kit});
 const word={home:biz329T.kitHome,pop:biz329T.kitPop,rare:biz329T.kitRare};
 const away=local329(b)?'':biz329T.away,chefWhy=away||(chefOk329(b)?'':biz329T.kitChefNeed);
 const opts=[
  ...list.map(c=>({label:(kit.c===c?'✓ ':'')+cuisName329(c),hint:word[cuisClass329(b,c)]+' · покупателей '+dpct329(dOf329(b,kitMult329(b,{c,st:'trad'}))),fn:()=>{kit.c=c;kitchenMenu329(id);}})),
  {label:(kit.st==='exp'?'✓ ':'')+biz329T.kitExp,hint:'дороже · не всем по вкусу',fn:()=>{kit.st=kit.st==='exp'?'trad':'exp';kitchenMenu329(id);}},
  {label:(kit.chef?'✓ ':'')+biz329T.kitChef,hint:'«Поварское дело»: '+Math.round(cookLevel329()),disabled:!!chefWhy,why:chefWhy,fn:()=>{kit.chef=!kit.chef;kitchenMenu329(id);}},
  {label:'Оставить эту кухню',hint:'со следующего месяца · '+fcText329(b,r),disabled:!!away,why:away,fn:()=>{if(!saveKit329(id,kit))return toast(biz329T.none);delete draft329[key];shopMenu329(id);}},
  {label:'Назад',fn:()=>{delete draft329[key];shopMenu329(id);}}
 ];
 return card329({kind:'kitchen329',area:'Своё дело',title:'Кухня',h2:'hide',build:()=>{
  const esc=x=>x.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
  const c={rows:[],need:[],more:[],main:['Оставить эту кухню'],settings:[...list.map(x=>new RegExp('^(✓ )?'+esc(cuisName329(x))+'$')),new RegExp('^(✓ )?'+biz329T.kitExp+'$'),new RegExp('^(✓ )?'+biz329T.kitChef+'$')],settingsTitle:'Кухня и подача',foot:['Назад'],text:false,sub:biz329T.kitIntro};
  const m=kitMult329(b,kit),lvl=nowLevel329(b);
  c.rows.push({label:'Кухня',value:cuisName329(kit.c),note:word[cuisClass329(b,kit.c)]+' · '+(kit.st==='exp'?'экспериментальная подача':'традиционная подача')});
  for(const d of menu329(b,kit.c))c.rows.push({label:d[1],value:money329(b,(.003+.0015*(+d[3]||2))*W329(b)*lvl*m.p),note:d[2]});
  c.rows.push({label:'Покупателей',value:dpct329(dOf329(b,m))});
  c.rows.push({label:'Средний чек',value:dpct329(m.p)});
  c.rows.push({label:'Прогноз',value:r?fcText329(b,r):biz329T.noHist});
  return c;
 }},()=>show('Кухня',biz329T.kitIntro,opts));
}

// Карточка дела: кнопка «Ассортимент, цены и акции» (у кафе — «Кухня, меню и цены») после «Цены, реклама и оборудование».
enterpriseMenu152=function(...args){
 const b=s?.enterprise152;
 if(b?.status!=='active')return B329.menu.apply(this,args);
 const showBase=show;
 show=function(title,text,opts=[],...rest){
  show=showBase;
  try{
   const kit=kitchen329(b),o={label:kit?biz329T.cardKit:biz329T.card,hint:kit?biz329T.cardKitHint:biz329T.cardHint,fn:()=>shopMenu329(b.id)};
   const i=(opts||[]).findIndex(x=>x?.label==='Цены, реклама и оборудование');
   opts=i>=0?[...opts.slice(0,i+1),o,...opts.slice(i+1)]:[...(opts||[]),o];
  }catch(e){console.error(e);}
  return showBase.call(this,title,text,opts,...rest);
 };
 try{return B329.menu.apply(this,args);}finally{show=showBase;}
};
// «Цены, реклама и оборудование»: три варианта цены — одной кнопкой «Ценники» с ценой в деньгах.
enterpriseDevelopmentMenu156=function(b,...args){
 if(!b||b.status!=='active')return B329.dev.call(this,b,...args);
 const showBase=show,labels=Object.values(enterprisePrices156).map(x=>x.label);
 show=function(title,text,opts=[],...rest){
  show=showBase;
  try{
   const k=K329(b),tag=k?.tag||'покупка';
   const i=(opts||[]).findIndex(x=>labels.includes(x?.label));
   opts=(opts||[]).filter(x=>!labels.includes(x?.label));
   const away=local329(b)?'':biz329T.away;
   opts.splice(Math.max(0,i),0,{label:'Ценники',hint:cap329(tag)+' — '+money329(b,tag329(b)),disabled:!!away,why:away,fn:()=>priceMenu329(b.id,'dev')});
   text=String(text||'').replace(/^Текущие цены: [^.]*\./,'Ценник: '+tag+' — '+money329(b,tag329(b))+'.');
  }catch(e){console.error(e);}
  return showBase.call(this,title,text,opts,...rest);
 };
 try{return B329.dev.call(this,b,...args);}finally{show=showBase;}
};

// ---------- «Ожидают ответа»: близится повод ----------
function occItems329(){
 const out=[];if(!s||s.dead||!s.clock)return out;
 let list=[];try{list=ownedEnterprises168().filter(b=>b.status==='active');}catch(e){return out;}
 for(const b of list){
  if(!local329(b)||(typeof managerOn277c==='function'&&managerOn277c(b)))continue;
  for(const [k,rel,t] of occSoon329(b)){
   if(occDec329(b,k,t))continue;
   const it={ref:{kind:'occ329',id:b.id+'~'+k+'~'+t},q:{business:b.id,status:'offered'},title:fill329(biz329T.occItem,{N:biz329Occ[k].n,T:b.title}),note:fill329(biz329Occ[k].sale?biz329T.occNoteSale:t===s.clock.ticks+1?biz329T.occNoteNow:biz329T.occNote,{M:cap329(in329(monthAt329(t)))}),expires:t};
   if(typeof snoozed270==='function'&&snoozed270(it.ref,it.q))continue;
   out.push(it);void rel;
  }
 }
 return out;
}
function occRef329(id){const [bid,k,t]=String(id||'').split('~');return {bid,k,t:+t};}
decisionItems24=function(...a){
 let list=B329.items.apply(this,a);
 try{
  const add=occItems329();if(!Array.isArray(list)||!add.length)return list;
  const i=list.findIndex(x=>x?.ref?.kind==='thought2771');
  return i>=0?[...list.slice(0,i),...add,...list.slice(i)]:[...list,...add];
 }catch(e){console.error(e);return list;}
};
decisionRecord24=function(ref,...a){
 if(ref?.kind!=='occ329')return B329.record.call(this,ref,...a);
 const r=occRef329(ref.id);return {business:r.bid,status:'offered',expires:r.t};
};
decisionActive24=function(ref,...a){return ref?.kind==='occ329'?occItems329().some(i=>i.ref.id===ref.id):B329.active.call(this,ref,...a);};
openDecision24=function(kind,id,...a){
 if(kind!=='occ329')return B329.openD.call(this,kind,id,...a);
 const r=occRef329(id);if(typeof selectEnterprise168==='function')selectEnterprise168(r.bid);
 return occMenu329(r.bid,r.k,r.t);
};
if(B329.dismiss)dismissKind59=function(ref,...a){return ref?.kind==='occ329'?(decisionActive24(ref)?'snooze':null):B329.dismiss.call(this,ref,...a);};
if(B329.topic)topic270=function(ref,q,...a){return ref?.kind==='occ329'?'occ329:'+ref.id:B329.topic.call(this,ref,q,...a);};
