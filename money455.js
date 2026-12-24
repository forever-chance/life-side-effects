'use strict';
// 455 «Деньги: уровень жизни и цели» (числа и слова — money455-data.js; тест — tools/verify455_money.js).
//  1. Уровень жизни 282 и близкие. Уровень месяца — сколько ушло на образ жизни (s.lifestyle282.paid) к месяцу корзины
//     страны. Партнёр, с которым живёте, и дети от 10 лет дома к нему привыкают (ожидание s.money455.ex тянется к уровню
//     за год). Уровень сильно ниже ожидания — раз в квартал напряжение партнёру (причина «деньги» 275.47, предел за год),
//     подросткам тепло меньше, вам — настроение; в начале спада — запись «Пришлось ужаться» и мысль 277.1. Выше — коротко
//     радует. Потолок здоровья 259: высокий уровень — +1; полгода без трат на себя и почти без запаса — −2.
//     Всё — чтение того, что игра хранит (282, kidsHome298, livesWith75); пишет только ход месяца.
//  2. Крупные цели 314: «Университет детей» (tuition16 бакалавриата страны), «Уход за родителями» (carePlace338 /
//     careHome338), «Свадьба детей» (wedQuote27580), «Своё дело» (enterpriseQuote152) — суммы из тех же функций, что
//     потом спишут. Цель, как и прежние, ничего не откладывает.
//  3. Вложения II: сдача своего жилья — месяц без арендатора и ремонт после жильцов по хешу месяца и жилья (h2752, вместо
//     прежнего броска: прогноз = факт), строка «Сдаёте жильё» и «Ремонт после жильцов», налог 266 — с того, что правда
//     пришло (та же доля, что видит прогноз); срочный вклад (s.money455.dep): положить сразу со счёта, вернётся в конце срока
//     строкой «Срочный вклад закрывается» (налог с процентов удержан), досрочно — без процентов.
//  4. Хвост 294.2: содержание доли жилья близких (estates58) — от цены, выросшей вместе с жильём (hRatio294), как стоимость.
// Прогноз = факт: строки — в lines27514 (ремонт — в строках 282, он обязательный; вклад — во внешних), monthlyBudget —
// at27514(1, …), зачисление и списание — внутри lifestyleBase282.monthlyFinance (после месяца, до образа жизни 282).
// Под navigator.webdriver без window.__money455On всё выключено. Отрисовка и окна не пишут; случайные числа игры не
// тратятся (h2752; прежний бросок простоя в housing.js тратится как раньше, его исход не используется); верхних let/var
// нет (Z455 — память страницы). Продолжение 274 снимает s.money455. Откат: fixes27590-q.js возвращает вклады на счёт.
const B455={};
for(const k of ['advanceMonth','autonomousMonth','rentOut27514','propertyRental41','lines27514','forecast27514','monthlyBudget','npcAssetsMonth58',
 'healthCeiling259','options314','textKey314','investMenu378','financeBuild2734','actionCatalog24','candidateList2771','still2771','acts2771',
 'finalizePlayerEstate58','estateNow27582','have314','snap277','moodMoney344','needy283','transformLife274','preMonth301','need314','povp298','capital379'])
 B455[k]=typeof window[k]==='function'?window[k]:null;
const C455=cfg455,T455x=T455;
// Память страницы (не в сохранении): окно месячного расчёта жилья, ход месяца, срок вклада в окне.
const Z455={win:0,inM:null,rent:null,term:12};

function on455(){try{return !(typeof navigator!=='undefined'&&navigator.webdriver)||!!window.__money455On;}catch(e){return true;}}
function fin455(v,d=0){v=Number(v);return Number.isFinite(v)?v:d;}
function t455(){return s?.clock?.ticks??0;}
function adult455(){return !!(s&&!s.dead&&s.age>=18&&s.clock);}
function E455(){return Math.max(1,fin455(typeof c==='function'&&countries[s.country]?c().cost:0)/12);}
function rd455(){return s?.money455||null;}
function st455(){const z=s.money455??={v:455,dep:[],n:0};z.dep??=[];return z;}
function money455(v){return typeof money==='function'?money(v):String(Math.round(v));}
function h455(k){return typeof h2752==='function'?h2752(k):.5;}
function fx455(a,b=s.country){return a===b?1:fin455(typeof fxRate86==='function'?fxRate86(a,b):1,1);}
function fill455(text,o={},g){
 return String(text||'').replace(/\{([A-Z])\}/g,(m,k)=>o[k]==null?m:String(o[k]))
  .replace(/<([^<>|]*)\|([^<>|]*)>/g,(m,a,b)=>g==='f'?b:a)
  .replace(/\[([^\[\]|]*)\|([^\[\]|]*)\]/g,(m,a,b)=>s?.gender==='f'?b:a);
}
function rec455(title,text,ctx){
 const head=s.log?.[0],on=ctx&&typeof ctx277!=='undefined'&&Array.isArray(ctx277);
 if(on)ctx277.push('money455');
 try{log(title,text,'Деньги',true);}catch(e){console.error(e);}
 finally{if(on){const i=ctx277.lastIndexOf('money455');if(i>=0)ctx277.splice(i,1);}}
 return s.log?.[0]!==head;
}
function calm455(fn){return typeof calm282==='function'?calm282(fn):fn();}
function cal455(t){const d=typeof travelDate86==='function'?travelDate86(t):{year:s.year,month:s.clock.month};return d;}
function date455(t){return typeof dateLabel86==='function'?dateLabel86(t):String(t);}
function pct455(x){return String(Math.round(fin455(x)*10)/10).replace('.',',')+'%';}
function yrs455(m){return typeof years==='function'?years(Math.round(m/12)):Math.round(m/12)+' г.';}
// Тик покоя: в ходе месяца — снимок начала хода, в прогнозе — rest294 (at27514), в покое — нынешний.
function restT455(){
 const I=Z455.inM;if(I&&I.s===s)return I.T;
 if(typeof rest294!=='undefined'&&rest294&&Number.isFinite(rest294.T))return rest294.T;
 return t455();
}

// =====================================================================================================================
// 3a. Сдача своего жилья
// =====================================================================================================================
// Какое жильё сдаётся в месяц, который спишет тик t, и что с ним: простой и ремонт — по хешу (чистая функция).
function rentList455(t=t455()){
 const out=[];
 for(const p of s?.properties||[]){
  if(!p||!p.rented||(p.noticeUntil&&t>=p.noticeUntil))continue;
  const v=fin455(B455.propertyRental41?B455.propertyRental41(p):typeof propertyValue==='function'?propertyValue(p)*.004:0);
  if(!(v>0))continue;
  const vac=h455('455|vac|'+p.id+'|'+t)<C455.rent.vac;
  const rep=vac&&h455('455|rep|'+p.id+'|'+t)<C455.rent.rep/C455.rent.vac;
  out.push({p,v,vac,rep,cost:rep?v*C455.rent.repK:0});
 }
 return out;
}
function rentIn455(t){return rentList455(t).reduce((n,x)=>n+(x.vac?0:x.v),0);}
function repOut455(t){return rentList455(t).reduce((n,x)=>n+x.cost,0);}
// Строка «Сдаёте жильё» (fixes27514 — прежняя функция; её читают строки, прогноз налога и monthlyBudget).
if(B455.rentOut27514)rentOut27514=function(...a){
 if(!on455()||!s)return B455.rentOut27514.apply(this,a);
 try{return rentIn455(t455());}catch(e){console.error(e);return B455.rentOut27514.apply(this,a);}
};
// Месячный расчёт жилья (housing.js): на время него аренда сдаваемого жилья — 0 и записи «Месяц без арендатора» нет;
// доход, простой и ремонт ведёт month455 — тем же расчётом, что строки.
if(B455.propertyRental41)propertyRental41=function(p,...rest){
 if(Z455.win&&p&&p.rented)return 0;
 return B455.propertyRental41.call(this,p,...rest);
};
function rentMonth455(){
 const t=t455(),list=rentList455(t);
 let tax=0;
 for(const x of list){
  const city=x.p.city||'';
  if(x.vac){
   try{log(T455x.rent.vacRec,fill455(T455x.rent.vacText,{C:city}),'Недвижимость');}catch(e){}
   if(x.cost>0){
    /* 455: ремонт — обязательный счёт, как содержание объекта в housing.js: не хватило денег — счёт bill32 на остаток;
       у наследника до 18 — как housing.js: деньгами, если хватает */
    let paid=0;
    if(s.age>=18&&typeof livingBill32==='function'){paid=livingBill32('maintenance',x.cost,'Ремонт после жильцов · '+x.p.id);try{if(typeof recordExpense39==='function')recordExpense39('maintenance',city+' · ремонт после жильцов',x.cost,paid);}catch(e){}}
    else if(typeof spend231==='function'&&spend231(x.cost,'housing'))paid=x.cost;
    else continue;
    s.clock.spent=fin455(s.clock.spent)+paid;if(Number.isFinite(s.clock.receiptFinance))s.clock.receiptFinance-=paid;
    const z=st455();z.rep=fin455(z.rep)+x.cost;
    rec455(fill455(T455x.rent.rep,{C:city}),fill455(T455x.rent.repText,{S:money455(x.cost)}),true);
   }
   continue;
  }
  s.cash+=x.v;s.clock.income=fin455(s.clock.income)+x.v;if(Number.isFinite(s.clock.receiptFinance))s.clock.receiptFinance+=x.v;
  tax+=x.v*.92;
 }
 Z455.rent={t,tax,any:list.length>0};
}
// Налог 266: taxes266 после месяца прибавляет к базе 92% аренды каждого сдаваемого жилья — вместо этого берём то, что
// правда пришло (×0,92, как прогноз 27514).
if(B455.autonomousMonth)autonomousMonth=function(...a){
 const go=on455()&&s&&!s.dead,had=!!s?.tax266,before=had?fin455(s.tax266.rent):0;
 const out=B455.autonomousMonth.apply(this,a);
 try{
  if(go&&s&&!s.dead)try{life455();}catch(e){console.error(e);}
  if(go&&s&&!s.dead&&Z455.rent&&Z455.rent.t===t455()&&Z455.rent.any&&typeof tax266==='function')tax266().rent=before+Z455.rent.tax;
 }catch(e){console.error(e);}
 return out;
};

// =====================================================================================================================
// 4. Хвост 294.2: содержание доли жилья близких — от цены, выросшей вместе с жильём
// =====================================================================================================================
function hr455(p){try{return typeof hRatio294==='function'?fin455(hRatio294(p),1)||1:1;}catch(e){return 1;}}
function shares455(){
 if(!s?.estates58||typeof estates58!=='function')return 0;
 return estates58().assets.filter(a=>a.type==='property'&&!a.inPlayer&&(a.owners.player||0)>0)
  .reduce((n,a)=>n+(typeof localAmount16==='function'?localAmount16(a.property.price*hr455(a.property)*(a.property.kind==='house'?.00065:.0004)*a.owners.player,a.property.country):0),0);
}
// Цена записи на время платежа (и прогноза денег родителя preMonth301) — с ростом жилья; после — прежняя.
function hrPrices455(fn){
 if(!on455()||!s||typeof hRatio294!=='function')return fn();
 const keep=[];
 try{for(const x of (s.estates58?.assets||[]))if(x&&x.type==='property'&&!x.inPlayer&&x.property){const k=hr455(x.property);if(k!==1){keep.push([x.property,x.property.price]);x.property.price=x.property.price*k;}}}catch(e){console.error(e);}
 try{return fn();}finally{for(const [p,v] of keep)p.price=v;}
}
function sharesOld455(){
 if(!s?.estates58||typeof estates58!=='function')return 0;
 return estates58().assets.filter(a=>a.type==='property'&&!a.inPlayer&&(a.owners.player||0)>0)
  .reduce((n,a)=>n+(typeof localAmount16==='function'?localAmount16(a.property.price*(a.property.kind==='house'?.00065:.0004)*a.owners.player,a.property.country):0),0);
}
if(B455.npcAssetsMonth58)npcAssetsMonth58=function(...a){return hrPrices455(()=>B455.npcAssetsMonth58.apply(this,a));};
if(B455.preMonth301)preMonth301=function(...a){return hrPrices455(()=>B455.preMonth301.apply(this,a));};

// =====================================================================================================================
// 3b. Срочный вклад
// =====================================================================================================================
function infl455(){try{return !(typeof off294==='function'&&off294())&&!!(typeof state294==='function'&&state294());}catch(e){return false;}}
function rate455(cc,m){
 const base=infl455()&&typeof dep294==='function'?fin455(dep294(cc,s.year)):C455.dep.real;
 return Math.max(.1,base+fin455(C455.dep.extra[m],1));
}
function depVal455(d){return fin455(d.amt)*Math.pow(1+fin455(d.r)/100,fin455(d.m)/12);}
function depTax455(d){return Math.max(0,depVal455(d)-fin455(d.amt))*fin455(typeof taxRate266==='function'?taxRate266(d.cc):.13);}
// В деньгах страны, где вы живёте: что придёт в конце срока.
function depNet455(d){return (depVal455(d)-depTax455(d))*fx455(d.cc);}
// Срок исполняется в тик max(t1, ближайший месяц): вклад, пропустивший месяц (откат), — в ближайший.
function depEff455(d){return Math.max(fin455(d.t1),restT455()+1);}
function depDue455(t=t455()){let v=0;for(const d of rd455()?.dep||[])if(depEff455(d)===t)v+=depNet455(d);return v;}
function depSum455(){let v=0;for(const d of rd455()?.dep||[])v+=fin455(d.amt)*fx455(d.cc);return v;}
// Вклад на сегодня: положенное и набежавшие проценты (налог с них удержан) — так банк отдаёт его наследникам.
function depNow455(){
 let v=0;const t=t455();
 for(const d of rd455()?.dep||[]){
  const el=Math.max(0,Math.min(fin455(d.m),t-fin455(d.t0))),g=fin455(d.amt)*(Math.pow(1+fin455(d.r)/100,el/12)-1);
  v+=(fin455(d.amt)+g*(1-fin455(typeof taxRate266==='function'?taxRate266(d.cc):.13)))*fx455(d.cc);
 }
 return v;
}
function depMonth455(){
 const z=rd455();if(!z||!z.dep?.length)return;
 const t=t455();
 for(const d of [...z.dep]){
  if(depEff455(d)>t)continue;
  const net=depNet455(d),tax=depTax455(d)*fx455(d.cc),pr=net-fin455(d.amt)*fx455(d.cc);
  z.dep=z.dep.filter(x=>x!==d);
  s.cash+=net;if(Number.isFinite(s.clock.receiptFinance))s.clock.receiptFinance+=net;
  z.got=fin455(z.got)+Math.max(0,pr);
  rec455(T455x.dep.recEnd,fill455(T455x.dep.recEndText,{S:money455(net),P:money455(Math.max(0,pr)),X:tax>=1?fill455(T455x.dep.recTax,{N:money455(tax)}):''}),true);
 }
}
function depOpen455(amt,m){
 amt=fin455(amt);
 if(!on455()||!adult455()||!(amt>0)||fin455(s.cash)+.001<amt||!C455.dep.terms.includes(m))return false;
 const z=st455();if(z.dep.length>=C455.dep.max)return false;
 const t=t455(),d={id:'d455-'+(++z.n),cc:s.country,amt,t0:t,m,r:rate455(s.country,m),t1:t+m};
 z.dep.push(d);s.cash-=amt;
 rec455(fill455(T455x.dep.rec,{Y:yrs455(m)}),fill455(T455x.dep.recText,{S:money455(amt),R:pct455(d.r),D:date455(d.t1),N:money455(depNet455(d))}),true);
 try{save();}catch(e){}
 return true;
}
function depClose455(id){
 const z=rd455(),d=z?.dep?.find(x=>x.id===id);if(!d||!on455())return false;
 const v=fin455(d.amt)*fx455(d.cc);
 z.dep=z.dep.filter(x=>x!==d);s.cash+=v;
 rec455(T455x.dep.recEarly,fill455(T455x.dep.recEarlyText,{S:money455(v)}),true);
 try{save();}catch(e){}
 return true;
}
// Месяц обязательных расходов (строки «Уходит» без образа жизни и разовых строк) — как запас 282 на два месяца.
function must455(){try{return (lines27514().out||[]).filter(l=>l&&l.id!=='lifestyle'&&!l.once).reduce((n,l)=>n+fin455(l.v),0);}catch(e){return E455();}}
function closeAsk455(id){
 const T=T455x.dep,d=rd455()?.dep?.find(x=>x.id===id);if(!d){depMenu455();return;}
 const v=fin455(d.amt)*fx455(d.cc),p=Math.max(0,depNet455(d)-v);
 show(T.closeTitle,fill455(T.closeText,{D:date455(depEff455(d)),S:money455(v),P:money455(p)}),[
  {label:fill455(T.closeYes,{S:money455(v)}),fn:()=>{depClose455(id);depMenu455();}},
  {label:T.closeNo,fn:()=>depMenu455()}]);
}
function nice455(v){v=fin455(v);if(v<=0)return 0;const p=Math.pow(10,Math.max(0,Math.floor(Math.log10(v))-1));return Math.max(1,Math.round(v/p)*p);}
function depMenu455(){
 if(!s||!on455())return;
 const T=T455x.dep,m=C455.dep.terms.includes(Z455.term)?Z455.term:C455.dep.terms[0],E=E455(),cash=fin455(s.cash),z=rd455(),n=z?.dep?.length||0;
 const young=s.age<18?(typeof T378!=='undefined'?T378.whyAge:''):'';
 const r=rate455(s.country,m);
 const opts=[{label:fill455(T.term,{Y:yrs455(m)}),hint:T.termHint,keep:true,fn:()=>{const o=C455.dep.terms,i=o.indexOf(m);Z455.term=o[(i+1)%o.length];depMenu455();}}];
 for(const k of C455.dep.put){
  const v=nice455(E*k),why=young||(n>=C455.dep.max?fill455(T.maxWhy,{N:n}):cash+.001<v?fill455(T.putWhy,{S:money455(cash)}):'');
  const d={amt:v,r,m,cc:s.country};
  const low=cash-v<2*must455()?T.putLow:'';
  opts.push({label:fill455(T.put,{S:money455(v)}),disabled:!!why,why,hint:why||fill455(T.putHint,{R:pct455(r),Y:yrs455(m),N:money455(depNet455(d))})+low,fn:()=>{depOpen455(v,m);depMenu455();}});
 }
 for(const d of z?.dep||[]){
  const v=fin455(d.amt)*fx455(d.cc);
  opts.push({label:fill455(T.close,{S:money455(v)}),hint:fill455(T.closeHint,{S:money455(v)}),fn:()=>closeAsk455(d.id)});
 }
 opts.push({label:T.back,fn:()=>{if(typeof investMenu378==='function')investMenu378();}});
 const rows=(z?.dep||[]).map(d=>fill455(T.row,{D:date455(depEff455(d))})+': '+fill455(T.rowV,{S:money455(fin455(d.amt)*fx455(d.cc)),R:pct455(d.r),N:money455(depNet455(d))}));
 show(T.title,T.text+'\n'+(rows.length?rows.join('\n'):T.none),opts);
}

// =====================================================================================================================
// Окно «Сдача жилья»
// =====================================================================================================================
function rentMenu455(){
 if(!s||!on455())return;
 const T=T455x.rent,list=(s.properties||[]).filter(Boolean),t=t455();
 const lines=list.map(p=>{
  const k=typeof homeKinds41!=='undefined'&&homeKinds41[p.kind]?homeKinds41[p.kind]:p.kind==='house'?'Дом':'Квартира';
  const live=s.housing?.propertyId===p.id;
  const v=fin455(B455.propertyRental41?B455.propertyRental41(p):0);
  return fill455(T.row,{K:k,C:p.city||'',S:live?T.live:p.rented?fill455(T.rented,{N:money455(v)}):T.free});
 });
 const opts=list.map(p=>({label:(typeof homeKinds41!=='undefined'&&homeKinds41[p.kind]?homeKinds41[p.kind]:'Жильё')+' · '+(p.city||''),fn:()=>{if(typeof propertyMenu==='function')propertyMenu(p.id);}}));
 if(!list.length&&typeof purchaseMenu==='function')opts.push({label:T.buy,fn:()=>purchaseMenu()});
 opts.push({label:T.back,fn:()=>{if(typeof investMenu378==='function')investMenu378();}});
 show(T.title,T.text+'\n'+(lines.length?lines.join('\n'):T.none),opts);
}

// =====================================================================================================================
// Строки, месяц, прогноз, monthlyBudget
// =====================================================================================================================
function innerLines455(L){
 try{
  if(!L||!Array.isArray(L.out)||!on455()||!s||s.dead)return L;
  const t=t455();
  for(const x of rentList455(t))if(x.cost>=.5)L.out.push({id:'rep455',once:true,label:fill455(T455x.rent.repLine,{C:x.p.city||''}),v:x.cost,note:fill455(T455x.rent.repNote,{K:C455.rent.repK})});
  const sh=L.out.find(l=>l&&l.id==='shares');
  if(sh){const v=shares455();if(v>=0)sh.v=v;}
 }catch(e){console.error(e);}
 return L;
}
function outerLines455(L){
 try{
  if(!L||L.minor||!Array.isArray(L.inc)||!on455()||!adult455())return L;
  const t=t455();
  for(const d of rd455()?.dep||[]){
   if(depEff455(d)!==t)continue;
   const net=depNet455(d),tax=depTax455(d)*fx455(d.cc),pr=net-fin455(d.amt)*fx455(d.cc);
   if(net>=.5)L.inc.push({id:'dep455',label:T455x.dep.line,v:net,note:fill455(T455x.dep.lineNote,{P:money455(Math.max(0,pr)),X:tax>=1?fill455(T455x.dep.lineTax,{N:money455(tax)}):''})});
  }
 }catch(e){console.error(e);}
 return L;
}
if(typeof lifestyleBase282==='object'&&lifestyleBase282&&typeof lifestyleBase282.lines27514==='function'){
 const b=lifestyleBase282.lines27514;
 lifestyleBase282.lines27514=function(...a){return innerLines455(b.apply(this,a));};
}else if(B455.lines27514){const b=B455.lines27514;lines27514=function(...a){return innerLines455(b.apply(this,a));};}
{const b=lines27514;lines27514=function(...a){return outerLines455(b.apply(this,a));};}

if(typeof lifestyleBase282==='object'&&lifestyleBase282&&typeof lifestyleBase282.monthlyFinance==='function'){
 const b=lifestyleBase282.monthlyFinance;
 lifestyleBase282.monthlyFinance=function(...a){
  const go=on455()&&s&&!s.dead;
  if(!go)return b.apply(this,a);
  // Запись «Месяц без арендатора» прежнего расчёта — на время него молчит (её пишет rentMonth455 по своему простою).
  const L0=log;
  if(typeof log==='function')log=function(title,...r){if(Z455.win&&title===T455x.rent.vacRec)return;return L0.call(this,title,...r);};
  let out;Z455.win++;
  try{out=b.apply(this,a);}
  finally{Z455.win--;if(log!==L0)log=L0;}
  try{if(s&&!s.dead){rentMonth455();if(adult455())depMonth455();}}catch(e){console.error(e);}
  return out;
 };
}
if(B455.forecast27514)forecast27514=function(n=6,...rest){
 const out=B455.forecast27514.call(this,n,...rest);
 try{
  if(on455()&&s&&!s.dead&&Array.isArray(out))for(const row of out){
   if(!Array.isArray(row.notes))continue;
   const r=at27514(row.k,()=>{const L=rentList455(t455());return {any:L.length>0,vac:L.filter(x=>x.vac).map(x=>x.p.city||''),dep:adult455()?depDue455():0};});
   /* 455: месяц простоя — не конец сдачи: прежняя пометка «сдача жилья закончилась» (строка аренды пропала) снимается */
   if(r.any){const i=row.notes.indexOf('сдача жилья закончилась');if(i>=0)row.notes.splice(i,1);}
   for(const c of r.vac)row.notes.push(fill455(T455x.rent.vacNote,{C:c}));
   if(r.dep>=.5)row.notes.push(fill455(T455x.dep.note,{S:money455(r.dep)}));
  }
 }catch(e){console.error(e);}
 return out;
};
if(B455.monthlyBudget)monthlyBudget=function(...a){
 const b=B455.monthlyBudget.apply(this,a);
 try{
  /* 455: доля жилья близких — estates58 считал по цене записи; месяц платит по цене с ростом жилья */
  if(b&&on455()&&s&&!s.dead&&s.estates58&&typeof at27514==='function'){
   const d=at27514(1,shares455)-sharesOld455();
   if(Math.abs(d)>=.01){b.cost=fin455(b.cost)+d;if(Number.isFinite(b.free))b.free-=d;}
  }
 }catch(e){console.error(e);}
 try{
  if(b&&on455()&&s&&!s.dead&&s.age>=18&&typeof at27514==='function'&&!(typeof quiet282!=='undefined'&&quiet282>0)){
   const r=at27514(1,()=>({rent:rentOut27514(),rep:repOut455(t455()),dep:depDue455()}));
   // Аренда: прежний расчёт брал её на тике покоя — берём на тике, который спишет месяц.
   const was=fin455(b.fixes27514?.rent,NaN);
   const dr=Number.isFinite(was)?r.rent-was:0;
   const inc=dr+r.dep,cost=r.rep;
   if(Math.abs(inc)>=.01){b.income=fin455(b.income)+inc;if(Number.isFinite(b.free))b.free+=inc;}
   if(cost>=.01){b.cost=fin455(b.cost)+cost;if(Number.isFinite(b.free))b.free-=cost;}
   b.money455=r;
  }
 }catch(e){console.error(e);}
 return b;
};

// =====================================================================================================================
// 1. Уровень жизни и близкие
// =====================================================================================================================
function family455(){
 let P=null;
 try{P=typeof currentPartner==='function'?currentPartner():null;if(P&&!(P.alive!==false&&typeof livesWith75==='function'&&livesWith75(P)))P=null;}catch(e){P=null;}
 let kids=[];
 try{kids=(typeof kidsHome298==='function'?kidsHome298():[]).filter(k=>k&&k.alive!==false&&fin455(k.age)>=C455.life.kidAge&&k.age<18);}catch(e){kids=[];}
 return {P,kids,any:!!P||kids.length>0};
}
function level455(){
 const st=s.lifestyle282;
 if(!st||st.tick!==t455())return null;
 const k=st.country&&st.country!==s.country?fx455(st.country):1;
 return fin455(st.paid)*k/E455();
}
function strainYear455(z,t){return (z.ds||[]).filter(x=>t-x[0]<12).reduce((n,x)=>n+fin455(x[1]),0);}
// Содержат ли героя: живёт у родителей или у близкого, или партнёр, с которым живёте, несёт общие расходы — тогда
// «без трат на себя» не значит «впритык».
function kept455(){
 const h=s.housing||{};
 if(['parents','host'].includes(h.mode))return true;
 try{
  const P=typeof currentPartner==='function'?currentPartner():null;
  if(P&&P.alive!==false&&typeof livesWith75==='function'&&livesWith75(P)){
   if(typeof partner27514==='function'&&fin455(partner27514())>0)return true;
   if(fin455(P.privateCash)*fx455(P.country||s.country)>=E455())return true;
  }
 }catch(e){}
 return false;
}
// Запас героя: счёт, срочные вклады и вложения 378 (чистая стоимость «продать всё»).
function stock455(){return fin455(s.cash)+depSum455()+(s.invest378&&typeof liq378==='function'?fin455(liq378()):0);}
// Месяц уровня жизни — в конце месяца (обёртка autonomousMonth): образ жизни 282 уже списан. Один раз за тик.
// Уровень — среднее за последние months месяцев (разовая обязательная трата — ремонт, свадьба — режет один месяц и в
// среднем почти не видна); спад — когда среднее ниже drop × ожидания below месяцев подряд.
function life455(){
 if(!adult455()||!s.lifestyle282)return;
 const r0=level455();if(r0==null)return;
 const z=st455(),t=t455(),L=C455.life;
 if(z.tl===t)return;
 z.tl=t;
 z.rs=[...(z.rs||[]),Math.round(r0*1000)/1000].slice(-L.months);
 const r=z.rs.reduce((n,x)=>n+x,0)/z.rs.length;
 // Здоровье: полгода подряд без трат на себя и почти без запаса — если вас не содержат.
 z.r=Math.round(r*1000)/1000;
 z.lo=r0<.005&&!kept455()&&stock455()<L.health.lowCash*E455()?fin455(z.lo)+1:0;
 if(z.ex==null){z.ex=r;z.t0=t;return;}
 const F=family455();
 const low=F.any&&z.ex>=L.min&&r<z.ex*L.drop;
 z.bc=low?fin455(z.bc)+1:0;
 if(low&&z.bc>=L.below){
  if(!(t-fin455(z.dn,-999)<L.gap)){
   z.dn=t;
   const left=Math.max(0,L.cap-strainYear455(z,t)),n=Math.min(L.strain,left);
   calm455(()=>{
    if(F.P&&n>0){
     try{if(typeof withCause27547==='function')withCause27547('money',rel,null,[F.P,{strain:n}]);else rel(F.P,{strain:n});}catch(e){console.error(e);}
     (z.ds??=[]).push([t,n]);z.ds=z.ds.filter(x=>t-x[0]<12);
    }
    for(const k of F.kids)try{rel(k,{affection:-L.kidAff});}catch(e){}
   });
   s.mood=typeof clamp==='function'?clamp(s.mood+L.mood):s.mood+L.mood;
   if(z.ep==null){
    z.ep=t;
    const key=F.P&&F.kids.length?'both':F.P?'partner':'kids',nm=F.P?(typeof given27536==='function'?given27536(F.P):F.P.name):'';
    rec455(T455x.life.rec,fill455(T455x.life.recText[key],{N:nm}),true);
   }
  }
 }else if(z.ep!=null&&!low)z.ep=null;
 if(r>=L.min&&r>z.ex*L.rise&&!(t-fin455(z.up,-999)<L.upGap)){
  z.up=t;
  s.mood=typeof clamp==='function'?clamp(s.mood+L.up):s.mood+L.up;
  if(F.P)calm455(()=>{try{rel(F.P,{affection:1});}catch(e){}});
 }
 z.ex=z.ex+(r-z.ex)*L.k;
 z.ex=Math.round(z.ex*10000)/10000;
}
if(B455.healthCeiling259)healthCeiling259=function(...a){
 const v=B455.healthCeiling259.apply(this,a);
 try{
  if(!on455()||!s||s.dead||s.age<18||a.length&&a[0]&&a[0]!==s||!Number.isFinite(v))return v;
  const z=rd455();if(!z)return v;
  const H=C455.life.health;let d=0;
  if(fin455(z.r)>=H.hi)d+=H.plus;
  if(fin455(z.lo)>=H.lowMonths)d-=H.minus;
  return d?Math.max(5,Math.min(100,v+d)):v;
 }catch(e){console.error(e);return v;}
};

// Ход месяца: снимок начала (для срока вклада). Уровень жизни — в конце месяца (обёртка autonomousMonth выше).
if(B455.advanceMonth)advanceMonth=function(...a){
 const keep=Z455.inM,go=!!(s&&!s.dead&&s.clock);
 if(go)Z455.inM={s,T:s.clock.ticks};
 try{return B455.advanceMonth.apply(this,a);}
 finally{Z455.inM=keep;}
};

// Мысль 277.1 в начале спада.
function thoughtCands455(){
 const out=[];
 try{
  if(!on455()||!adult455())return out;
  const z=rd455(),t=t455();
  if(!z||z.ep==null||t-z.ep>6||!family455().any)return out;
  const list=T455x.life.th,i=Math.floor(h455('455|th|'+z.ep)*list.length)%list.length;
  out.push({src:'money455',key:'money455:'+z.ep,w:1,make:()=>({ep:z.ep,text:list[i]})});
 }catch(e){console.error(e);}
 return out;
}
if(B455.candidateList2771)candidateList2771=function(...a){
 const out=B455.candidateList2771.apply(this,a);
 try{if(Array.isArray(out))out.push(...thoughtCands455());}catch(e){console.error(e);}
 return out;
};
if(B455.still2771)still2771=function(cur,...a){
 if(cur?.src!=='money455')return B455.still2771.call(this,cur,...a);
 try{const z=rd455();return !!(z&&z.ep!=null&&z.ep===cur.ep&&family455().any);}catch(e){return false;}
};
if(B455.acts2771)acts2771=function(cur,...a){
 if(cur?.src!=='money455')return B455.acts2771.call(this,cur,...a);
 const out=[],ans=()=>{try{if(typeof answered27536==='function')answered27536(cur);}catch(e){}};
 if(typeof lifestyleMenu282==='function')out.push({label:T455x.life.btnLife,hint:T455x.life.thHint,fn:()=>{ans();lifestyleMenu282();}});
 if(typeof financeMenu==='function')out.push({label:T455x.life.btnFin,fn:()=>{ans();financeMenu();}});
 return out;
};

// =====================================================================================================================
// 2. Крупные цели 314
// =====================================================================================================================
if(typeof goalTexts296!=='undefined')Object.assign(goalTexts296,T455x.goalTexts);
function med455(list){const a=list.filter(v=>Number.isFinite(v)).sort((x,y)=>x-y);return a.length?a[Math.floor(a.length/2)]:0;}
function myKids455(){return (s.people||[]).filter(p=>p&&p.alive!==false&&p.id!=='player'&&typeof ownChild53==='function'&&ownChild53(p));}
function uniQuote455(){
 // Учёбу ребёнка списывает tuitionFee (education.js) по программе высшего образования — медиана по ним.
 if(typeof careers==='undefined'||typeof tuitionFee!=='function'||!countries[s.country])return null;
 const list=careers.filter(c=>c&&c.path==='Высшее образование'&&fin455(c.months)>0);
 if(!list.length)return null;
 const mon=med455(list.map(c=>fin455(tuitionFee(c.id,s.country)))),mm=med455(list.map(c=>fin455(c.months)));
 return {amt:med455(list.map(c=>fin455(tuitionFee(c.id,s.country))*fin455(c.months))),mon,months:mm};
}
function careQuote455(){
 const G=C455.goals.care;
 const par=(s.people||[]).filter(p=>p&&p.alive!==false&&['Мать','Отец'].includes(p.role)&&fin455(p.age)>=G.age).sort((a,b)=>b.age-a.age)[0];
 if(!par)return null;
 let v=typeof carePlace338==='function'?fin455(carePlace338(par)):0,place=true;
 if(!(v>0)&&typeof careHome338==='function'){v=fin455(careHome338(par,G.hours));place=false;}
 if(!(v>0))return null;
 return {amt:v*G.months*fx455(par.country),place};
}
function wedQuote455(){
 const G=C455.goals.wed;
 const kid=myKids455().find(p=>fin455(p.age)>=G.age[0]&&fin455(p.age)<=G.age[1]&&!p.married);
 if(!kid||typeof wedQuote27580!=='function')return null;
 const q=wedQuote27580(G.fmt,G.guests,s.country);
 return q&&q.total>0?{amt:q.total,n:q.n}:null;
}
function bizQuote455(){
 let list=[];
 try{if(typeof bizOpts385==='function')list=bizOpts385();}catch(e){list=[];}
 if(!list.length)return null;
 const x=list[Math.floor(list.length/2)];
 return x&&x.cost>0?{amt:x.cost,label:x.label}:null;
}
function opts455(){
 const L=T455x.goals,G=C455.goals,out=[],cash=typeof have314==='function'?fin455(have314()):fin455(s.cash);
 const nice=v=>typeof nice314==='function'?nice314(v,true):Math.ceil(v);
 const name=k=>T455x.goalTexts[k].name;
 const kids=myKids455();
 {const q=kids.some(p=>fin455(p.age)<18)?uniQuote455():null;
  out.push(!kids.some(p=>fin455(p.age)<18)?{what:'uni',name:name('saveUni'),amt:0,ik:'w',bad:L.noKids,hint:''}
   :q&&q.amt>0?{what:'uni',name:name('saveUni'),amt:nice(q.amt),ik:'w',hint:fill455(L.uniHint,{M:money455(q.mon),Y:yrs455(q.months)})}
   :{what:'uni',name:name('saveUni'),amt:0,ik:'w',bad:L.uniFree,hint:''});}
 {const q=careQuote455();
  out.push(q?{what:'care',name:name('saveCare'),amt:nice(q.amt),ik:'w',hint:fill455(q.place?L.careHint:L.careHomeHint,{N:money455(q.amt)})}
   :{what:'care',name:name('saveCare'),amt:0,ik:'w',bad:fill455(L.noParent,{A:G.care.age}),hint:''});}
 {const q=wedQuote455();
  out.push(q?{what:'wed',name:name('saveWed'),amt:nice(q.amt),ik:'p',hint:fill455(L.wedHint,{G:q.n})}
   :{what:'wed',name:name('saveWed'),amt:0,ik:'p',bad:fill455(L.noWedKids,{A:G.wed.age[0],B:G.wed.age[1]}),hint:''});}
 {const q=bizQuote455();
  out.push(q?{what:'biz',name:name('saveBiz'),amt:nice(q.amt),ik:'p',hint:fill455(L.bizHint,{X:q.label})}
   :{what:'biz',name:name('saveBiz'),amt:0,ik:'p',bad:L.noBiz,hint:''});}
 const act=typeof active296==='function'?active296():[];
 for(const o of out)o.why=o.bad||(act.some(x=>x.key==='save:'+o.what)?goalLines314.dup:cash+.001>=o.amt?goalLines314.have:'');
 return out;
}
if(B455.options314)options314=function(...a){
 const out=B455.options314.apply(this,a);
 try{if(on455()&&s&&!s.dead&&Array.isArray(out))out.push(...opts455());}catch(e){console.error(e);}
 return out;
};
const KEY455={uni:'saveUni',care:'saveCare',wed:'saveWed',biz:'saveBiz'};
// Переезд в другую страну: учёба, уход, праздник и своё дело там стоят иначе — цель «стала невозможной» (тексты gone).
if(B455.need314)need314=function(goal,...a){
 const r=B455.need314.call(this,goal,...a);
 try{const x=goal?.ctx;if(r&&x&&KEY455[x.what]&&x.cc&&s&&x.cc!==s.country)return {...r,gone:true};}catch(e){}
 return r;
};
if(B455.textKey314)textKey314=function(ctx,...a){return KEY455[ctx?.what]||B455.textKey314.call(this,ctx,...a);};

// =====================================================================================================================
// Окна, «Финансы», «Найти действие»
// =====================================================================================================================
if(B455.investMenu378)investMenu378=function(...a){
 if(!on455()||!s)return B455.investMenu378.apply(this,a);
 const sh=show;
 show=function(title,text,opts,...rest){
  show=sh;
  try{
   if(Array.isArray(opts)&&typeof T378!=='undefined'&&title===T378.title){
    const n=(s.properties||[]).length,i=Math.max(0,opts.length-1);
    const add=[{label:T455x.dep.title,hint:T455x.dep.text,fn:depMenu455},{label:n?fill455(T455x.rent.btnN,{N:n}):T455x.rent.btn,fn:rentMenu455}];
    opts=[...opts.slice(0,i),...add,...opts.slice(i)];
   }
  }catch(e){console.error(e);}
  return sh.call(this,title,text,opts,...rest);
 };
 try{return B455.investMenu378.apply(this,a);}finally{show=sh;}
};
if(B455.financeBuild2734)financeBuild2734=function(ctx,...rest){
 const card=B455.financeBuild2734.call(this,ctx,...rest);
 try{
  if(card&&on455()&&adult455()&&Array.isArray(card.rows)&&rd455()?.dep?.length){
   const v=depSum455(),last=Math.max(...rd455().dep.map(depEff455));
   let at=card.rows.findIndex(r=>r&&r.label==='Остаётся');at=at<0?card.rows.length:at+1;
   card.rows.splice(at,0,{label:T455x.dep.fin,value:fill455(T455x.dep.finV,{S:money455(v),D:date455(last)})});
  }
 }catch(e){console.error(e);}
 return card;
};
if(B455.actionCatalog24)actionCatalog24=function(...a){
 const list=B455.actionCatalog24.apply(this,a);
 try{if(on455()&&Array.isArray(list))list.push({id:'dep455',group:'Деньги',label:T455x.dep.title,keywords:T455x.dep.find,reason:s&&s.age<18?(typeof T378!=='undefined'?T378.whyAge:''):'',fn:depMenu455});}catch(e){console.error(e);}
 return list;
};

// =====================================================================================================================
// Наследство, продолжение, запас (вклады — тоже деньги героя)
// =====================================================================================================================
function bump455(fn,now){
 const v=on455()&&s&&rd455()?(now?depNow455():depSum455()):0;
 if(!(v>0))return fn();
 const keep=s.cash;s.cash=keep+v;
 try{return fn();}finally{s.cash=keep;}
}
if(B455.finalizePlayerEstate58)finalizePlayerEstate58=function(...a){
 try{
  const z=rd455();
  if(on455()&&s&&z?.dep?.length&&!(s.estates58&&s.estates58.finalized)){const v=depNow455();z.dep=[];if(v>0){s.cash+=v;z.estate=v;}}
 }catch(e){console.error(e);}
 return B455.finalizePlayerEstate58.apply(this,a);
};
if(B455.estateNow27582)estateNow27582=function(...a){return bump455(()=>B455.estateNow27582.apply(this,a),true);};
// Бедность 298 (сторона героя-родителя) — запас со вкладами.
if(B455.povp298)povp298=function(...a){return bump455(()=>B455.povp298.apply(this,a));};
if(B455.capital379)capital379=function(...a){
 const r=B455.capital379.apply(this,a);
 try{if(on455()&&s&&rd455()){const v=depSum455();if(v>0)return fin455(r)+v;}}catch(e){console.error(e);}
 return r;
};
if(B455.moodMoney344)moodMoney344=function(...a){return bump455(()=>B455.moodMoney344.apply(this,a));};
if(B455.have314)have314=function(...a){
 const r=B455.have314.apply(this,a);
 try{if(on455()&&s&&rd455()){const v=depSum455();if(v>0)return fin455(r)+v;}}catch(e){console.error(e);}
 return r;
};
if(B455.snap277)snap277=function(...a){
 const r=B455.snap277.apply(this,a);
 try{if(r&&on455()&&rd455()){const v=depSum455();if(v>0)r.cash=fin455(r.cash)+v;}}catch(e){console.error(e);}
 return r;
};
if(B455.needy283)needy283=function(...a){
 const r=B455.needy283.apply(this,a);
 try{
  if(r&&on455()&&rd455()){
   const v=depSum455();
   const sp=typeof Z411!=='undefined'&&Z411&&Z411.ctx?fin455(Z411.ctx.spent):0;
   if(v>0){const cash=(typeof at27514Cash!=='undefined'&&Number.isFinite(at27514Cash)?at27514Cash:s.cash)-(sp>0?sp:0),pv=typeof value378==='function'&&s.invest378?fin455(value378()):0;
    return fin455(cash)+pv+v<(typeof cost283==='function'?cost283(s.country):fin455(c().cost))/2;}
  }
 }catch(e){console.error(e);}
 return r;
};
if(B455.transformLife274)transformLife274=function(F,O,...rest){
 const out=B455.transformLife274.call(this,F,O,...rest);
 try{if(F&&F!==O&&typeof F==='object')delete F.money455;}catch(e){}
 return out;
};
