'use strict';
// 429 «Деньги и жильё: хвосты». Числа и слова — fixes429-data.js. Что сделано и что нет — CHANGES-429.txt.
//  1. Налог при продаже своего жилья (sellMenu housing.js и finance43 «с ипотекой»): только страны из cfg429.saleTax,
//     с выгоды; число в окне продажи = то, что спишется сразу после продажи.
//  2. Переводы родни 410: комиссия перевода и курс на день перевода — получатель получает меньше, чем отправил
//     отправитель. Одна функция net429(c, t) для зачисления (credit410), строки «Финансов» и прогноза (remit410).
//  3. 294.2: страховка и налог машины (часть содержания от цены покупки) растут с ценами страны с года, когда машина у
//     вас (v.y429, пишет только ход месяца и покупка); цены пород у заводчиков — с ценами страны (с года b429).
//  4. Привязанная валюта (cfg429.peg: ОАЭ) — без девальваций с года s.inf294.b429 (точечно в inflation294.js).
//  5. Риски по богатству: мошенники 334 — потолок потери и доля среди ударов растут с запасом; «просит в долг» 344 —
//     чаще и больше. Запас — счёт и вложения 378 в месяцах расходов.
// Под navigator.webdriver ход жизни и деньги — только с window.__fix429On (без флага s побайтово). Отрисовка не пишет
// в s, Math.random игры не тратится (h2752), верхних let/var нет.
const B429={};
for(const k of ['sellMenu','sellMortgaged43','show','remit410','credit410','vehicleCost56','buyVehicle56','breederPrice98',
 'advanceMonth','start','loadCharacter','at27514','ownBlow334','cats334','askMonth344','askAmt344'])
 B429[k]=typeof window[k]==='function'?window[k]:null;
const Z429={y0:null,depth:0};
function on429(){try{return typeof s!=='undefined'&&!!s&&(!(typeof navigator!=='undefined'&&navigator.webdriver)||!!window.__fix429On);}catch(e){return false;}}
function fin429(v,d=0){v=Number(v);return Number.isFinite(v)?v:d;}
function fill429(t,o={}){return String(t??'').replace(/\{([A-Za-z]+)\}/g,(m,k)=>o[k]!=null?String(o[k]):m);}
function h429(key){try{return typeof h2752==='function'?h2752('429|'+key):.5;}catch(e){return .5;}}
function money429(v){try{return money(v);}catch(e){return String(Math.round(v));}}
function years429(n){try{return years(n);}catch(e){return n+' лет';}}

// ======================= год правил 429 (s.inf294.b429) =======================
// Новая жизнь — с 2022 (начало рядов), старое сохранение — с года открытия, продолжение 274 — от прежней (create294).
function b429(){const v=s?.inf294?.b429;return Number.isFinite(v)?v:null;}
function mark429(mode){
 try{
  if(!on429()||!s.inf294||Number.isFinite(s.inf294.b429))return;
  s.inf294.b429=mode==='new'?(Number.isFinite(s.inf294.a)?s.inf294.a:2022):(Number.isFinite(s.year)?s.year:s.inf294.a);
 }catch(e){console.error(e);}
}
if(B429.start)start=function(...a){
 const out=B429.start.apply(this,a);
 // Продолжение 274 (start внутри continueAs274, carry294 задан): год правил — прежней жизни (create294), а если его не
 // было (жизнь до 429) — нынешний год, как у старого сохранения.
 try{let cont=false;try{cont=typeof carry294!=='undefined'&&!!carry294&&carry294.seed!=null;}catch(e){}if(s&&!s.dead)mark429(cont?'open':'new');}catch(e){console.error(e);}
 return out;
};
if(B429.loadCharacter)loadCharacter=function(...a){
 const out=B429.loadCharacter.apply(this,a);
 try{if(s&&!s.dead)mark429('open');}catch(e){console.error(e);}
 return out;
};
// Цены страны с года правил 429 (или с года t): 1, пока год правил не задан.
function kIdx429(cc,Y){
 try{
  if(typeof idx294!=='function'||!countries[cc])return 1;
  const v=idx294(cc,'p')/idx294(cc,'p',Y);
  return Number.isFinite(v)&&v>0?v:1;
 }catch(e){return 1;}
}

// ======================= 1. Налог при продаже жилья =======================
function saleRow429(p){const r=cfg429.saleTax[p?.country];return r&&(r.c==='A'||r.c==='B')?r:null;}
// Чистая: налог с продажи объекта p сейчас {tax, gain, why, row}. Выгода — цена продажи после 5% расходов минус цена
// покупки с оформлением 3% (обе — в нынешних деньгах: propertyValue = цена × курс × рост цен жилья с года покупки).
function saleTax429(p){
 const row=saleRow429(p);if(!row||!on429())return {tax:0,row:null};
 const W=T429.why,value=fin429(propertyValue(p)),base=fin429(p.price)*fin429(fxRate86(p.country),1)*1.03;
 const gain=Math.max(0,value*.95-base),held=Math.max(0,fin429(s.year)-fin429(p.y294,s.year));
 const home=s.housing?.propertyId===p.id;
 if(!(gain>=1))return {tax:0,gain:0,row,why:W.noGain};
 if(home&&row.home!=null&&held>=row.home)return {tax:0,gain,row,why:W.home};
 if(home&&row.age&&fin429(s.age)>=row.age)return {tax:0,gain,row,why:fill429(W.age,{A:years429(row.age)})};
 const rate=row.y&&held>=row.y?fin429(row.r2):row.r;
 if(!(rate>0))return {tax:0,gain,row,why:fill429(W.years,{Y:years429(row.y)})};
 const tax=Math.round(gain*rate);
 return {tax,gain,row,rate,why:fill429(W.gain,{G:money429(gain),R:Math.round(rate*100)})};
}
function taxText429(q,net){
 if(!q?.row)return '';
 return q.tax>0?' '+fill429(T429.tax,{T:money429(q.tax),W:q.why,N:money429(net)}):' '+fill429(T429.taxNone,{W:q.why});
}
function charge429(q,title){
 if(!(q?.tax>0))return;
 s.cash=fin429(s.cash)-q.tax;
 try{const e=s.log?.[0];if(e&&e.title===title)e.text=String(e.text||'')+fill429(T429.taxRec,{T:money429(q.tax)});}catch(e){}
}
// Окно продажи без ипотеки (housing.js): строка о налоге в тексте, налог — сразу после продажи.
if(B429.sellMenu)sellMenu=function(id,...rest){
 const p=(s?.properties||[]).find(x=>x.id===id);
 if(!p||!on429()||!saleRow429(p))return B429.sellMenu.call(this,id,...rest);
 const q=saleTax429(p),sh=show;
 show=function(title,text,opts,...r){
  show=sh;
  try{
   if(title==='Продать объект?'){
    text=String(text||'')+taxText429(q,fin429(propertyValue(p))*.95-q.tax);
    opts=(opts||[]).map(o=>o&&o.label==='Продать'&&typeof o.fn==='function'?{...o,fn:(...x)=>{const q2=saleTax429(p),r=o.fn(...x);if(!s.properties.some(y=>y.id===id))charge429(q2,'Объект продан');return r;}}:o);
   }else if(title==='Продать жильё и закрыть ипотеку?'){
    const d=s.debts.find(x=>x.id===p.mortgageId43),proceeds=fin429(propertyValue(p))*.95,payoff=d?mortgageTotal43(d)*debtRatio(d):0;
    text=String(text||'')+taxText429(q,proceeds-payoff-q.tax);
    const need=Math.max(0,payoff+q.tax-proceeds);
    opts=(opts||[]).map(o=>o&&o.label==='Продать и рассчитаться с банком'?{...o,disabled:o.disabled||fin429(s.cash)+.001<need,why:fin429(s.cash)+.001<need?fill429(T429.taxShort,{N:money429(need-fin429(s.cash))}):o.why}:o);
   }
  }catch(e){console.error(e);}
  return sh.call(this,title,text,opts,...r);
 };
 try{return B429.sellMenu.call(this,id,...rest);}finally{show=sh;}
};
// Продажа с ипотекой — та же сумма налога; на налог не хватает — продажи нет.
if(B429.sellMortgaged43)sellMortgaged43=function(id,...rest){
 const p=(s?.properties||[]).find(x=>x.id===id);
 if(!p||!on429()||!saleRow429(p))return B429.sellMortgaged43.call(this,id,...rest);
 const q=saleTax429(p);
 if(q.tax>0){
  const d=s.debts.find(x=>x.id===p.mortgageId43),proceeds=fin429(propertyValue(p))*.95,payoff=d?mortgageTotal43(d)*debtRatio(d):0;
  if(fin429(s.cash)+proceeds-payoff+.001<q.tax)return false;
 }
 const r=B429.sellMortgaged43.call(this,id,...rest);
 if(r)charge429(q,'Объект продан с расчётом по ипотеке');
 return r;
};

// ======================= 2. Переводы родни 410 =======================
// Доля, которая доходит: минус комиссия страны отправки (c.o — откуда человек), курс дня — ±amp по хешу месяца.
function net429(c,t){
 if(!c||!on429())return 1;
 const R=cfg429.remit,fee=fin429(R.fee[c.o],R.def);
 const wob=1+R.amp*(2*h429('fx|'+c.id+'|'+t)-1);
 return Math.max(0,(1-fee)*wob);
}
if(B429.remit410)remit410=function(c,who,t,...a){
 const v=B429.remit410.call(this,c,who,t,...a);
 return v>0?v*net429(c,t):v;
};
if(B429.credit410)credit410=function(who,...a){
 try{
  const z=s?.ofw410,T=s?.clock?.ticks;
  if(z&&on429())for(const c of Object.values(z.c||{})){
   if(fin429(c.holdT,-1)!==T||!(c.hold>0)||c.toH==null||c.net429===T)continue;
   if(who==='player'?c.toH!=='player':c.toH==='player')continue;
   if(c.toH==='player'&&!(s.age>=18))continue; // перевод несовершеннолетнему возвращается отправителю — без комиссии
   const n=net429(c,T);c.fee429=fin429(c.fee429)+c.hold*(1-n);c.hold=c.hold*n;c.net429=T;
  }
 }catch(e){console.error(e);}
 return B429.credit410.call(this,who,...a);
};

// ======================= 3. 294.2: машина и породы =======================
// Год, с которого машина «ваша» для индекса: v.y429 (ход месяца, покупка); пока не отмечена — нынешний год (в прогнозе
// — год, с которого прогноз начат: Z429.y0, его ставит внешняя обёртка at27514).
function carYear429(v){return Number.isFinite(v?.y429)?v.y429:(Z429.y0!=null?Z429.y0:s.year);}
function markCars429(){
 try{for(const v of s.transport56?.vehicles||[])if(v&&!Number.isFinite(v.y429))v.y429=s.year;}catch(e){console.error(e);}
}
if(B429.vehicleCost56)vehicleCost56=function(v,...rest){
 const q=B429.vehicleCost56.call(this,v,...rest);
 try{
  if(!on429()||!q||v?.kind!=='car'||typeof parts2737!=='function'||typeof carPrice98!=='function')return q;
  const k=kIdx429(countries[v.country]?v.country:s.country,carYear429(v));
  if(!(Math.abs(k-1)>1e-9))return q;
  const d=fin429(parts2737(v).ins)*(k-1);
  return {...q,fixed:q.fixed+d,total:q.total+d};
 }catch(e){console.error(e);return q;}
};
if(B429.buyVehicle56)buyVehicle56=function(...a){
 const r=B429.buyVehicle56.apply(this,a);
 if(r&&on429())markCars429();
 return r;
};
if(B429.at27514)at27514=function(k,fn,cash,...a){
 if(Z429.depth>0)return B429.at27514.call(this,k,fn,cash,...a);
 Z429.depth++;const y=Z429.y0;Z429.y0=s?.year??null;
 try{return B429.at27514.call(this,k,fn,cash,...a);}finally{Z429.depth--;Z429.y0=y;}
};
if(B429.breederPrice98)breederPrice98=function(breed,country=s.country,...a){
 const v=B429.breederPrice98.call(this,breed,country,...a);
 try{
  const Y=b429();
  if(!on429()||Y==null||typeof breederMarket179!=='function'||!breederMarket179(breed,country))return v;
  return Math.round(v*kIdx429(country,Y));
 }catch(e){console.error(e);return v;}
};

// ======================= 5. Риски по богатству =======================
function reserve429(){
 try{
  const mc=Math.max(1,fin429(c().cost)/12);
  let inv=0;try{if(typeof value378==='function')inv=fin429(value378());}catch(e){inv=0;}
  return Math.max(0,fin429(s.cash)+inv)/mc;
 }catch(e){return 0;}
}
function richK429(){const R=cfg429.rich;return Math.max(1,reserve429()/R.ref);}
function withCfg429(obj,key,val,fn){const old=obj[key];obj[key]=val;try{return fn();}finally{obj[key]=old;}}
if(B429.ownBlow334)ownBlow334=function(z,t,cat,...a){
 if(cat!=='fraud'||!on429()||typeof C334!=='object'||!C334.fraud)return B429.ownBlow334.call(this,z,t,cat,...a);
 const F=C334.fraud,k=Math.min(cfg429.rich.fraudMax,Math.sqrt(richK429()));
 if(!(k>1))return B429.ownBlow334.call(this,z,t,cat,...a);
 return withCfg429(C334,'fraud',{...F,months:F.months.map(x=>x*k)},()=>B429.ownBlow334.call(this,z,t,cat,...a));
};
if(B429.cats334)cats334=function(...a){
 const out=B429.cats334.apply(this,a);
 try{
  if(!on429()||!Array.isArray(out))return out;
  const k=Math.min(cfg429.rich.fraudW,1+.25*Math.log2(richK429()));
  return k>1?out.map(x=>x&&x[0]==='fraud'?[x[0],x[1]*k]:x):out;
 }catch(e){console.error(e);return out;}
};
if(B429.askMonth344)askMonth344=function(st,T,...a){
 if(!on429()||typeof C344!=='object'||!C344.loan?.ask)return B429.askMonth344.call(this,st,T,...a);
 const R=C344.loan.ask,k=Math.min(cfg429.rich.askMax,1+.3*Math.log2(richK429()));
 if(!(k>1))return B429.askMonth344.call(this,st,T,...a);
 return withCfg429(R,'month',R.month*k,()=>B429.askMonth344.call(this,st,T,...a));
};
if(B429.askAmt344)askAmt344=function(p,...a){
 const v=B429.askAmt344.call(this,p,...a);
 try{
  if(!on429())return v;
  const k=Math.min(cfg429.rich.askAmt,Math.sqrt(richK429()));
  if(!(k>1))return v;
  return typeof nice344==='function'?nice344(v*k):Math.round(v*k);
 }catch(e){console.error(e);return v;}
};

// ======================= ход месяца =======================
// До месяца: год правил у старого сохранения ('ls'), отметка машин (тот же год, что видел прогноз).
if(B429.advanceMonth)advanceMonth=function(...a){
 try{if(on429()&&s&&!s.dead){mark429('open');markCars429();}}catch(e){console.error(e);}
 return B429.advanceMonth.apply(this,a);
};
