'use strict';
// 429 «Деньги и жильё: хвосты». Числа и слова — fixes429-data.js. Что сделано и что нет — CHANGES-429.txt.
//  1. Налог при продаже своего жилья (sellMenu housing.js и finance43 «с ипотекой»): только страны из cfg429.saleTax,
//     с выгоды; число в окне продажи = то, что спишется сразу после продажи.
//  2. Переводы родни 410: комиссия перевода и курс на день перевода — получатель получает меньше, чем отправил
//     отправитель. Одна функция net429(c, t) для зачисления (credit410), строки «Финансов» и прогноза (remit410).
//  3. 294.2: страховка и налог машины (часть содержания от цены покупки) растут с ценами страны с года, когда машина у
//     вас (год тика v.acquired, не раньше года правил 429); цены пород у заводчиков — с ценами страны (с года b429).
//  4. Привязанная валюта (cfg429.peg: ОАЭ) — без девальваций с года s.inf294.b429 (точечно в inflation294.js).
//  5. Риски по богатству: мошенники 334 — потолок потери и доля среди ударов растут с запасом; «просит в долг» 344 —
//     чаще и больше. Запас — счёт и вложения 378 в месяцах расходов.
// Под navigator.webdriver ход жизни и деньги — только с window.__fix429On (без флага s побайтово). Отрисовка не пишет
// в s, Math.random игры не тратится (h2752), верхних let/var нет.
const B429={};
for(const k of ['sellMenu','sellMortgaged43','show','remit410','credit410','vehicleCost56','parts2737','syncEstateAsset58','breederPrice98',
 'advanceMonth','start','loadCharacter','ownBlow334','cats334','askMonth344','askAmt344'])
 B429[k]=typeof window[k]==='function'?window[k]:null;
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
function hIdx429(cc,Y){try{const v=typeof idx294==='function'?idx294(cc,'h',Y):1;return Number.isFinite(v)&&v>0?v:1;}catch(e){return 1;}}
// Унаследованное жильё (familyRecord58): с какого года ваше — p.inh429 (пишет обёртка syncEstateAsset58 при переходе
// к вам), у полученного до 429 — год правил 429 (у старого сохранения — год открытия), не раньше записи p.y294.
function ownedFrom429(p){
 const y=fin429(p.y294,s.year);
 if(!p.familyRecord58)return y;
 return Math.max(y,Number.isFinite(p.inh429)?p.inh429:(b429()??s.year));
}
function married429(){try{const P=typeof currentPartner==='function'?currentPartner():null;return !!(P&&P.married&&P.alive!==false);}catch(e){return false;}}
function onlyHome429(p){return !(s.properties||[]).some(q=>q&&q.id!==p.id&&!q.share274);}
// Чистая: налог с продажи объекта p сейчас {tax, gain, why, row}. Выгода — цена продажи после 5% расходов минус цена
// покупки с оформлением 3% (унаследованное — стоимость на день наследования, без оформления); обе — в нынешних
// деньгах: propertyValue = цена × курс × рост цен жилья с года записи p.y294.
function saleTax429(p){
 const row=saleRow429(p);if(!row||!on429())return {tax:0,row:null};
 const W=T429.why,cc=countries[p.country]?p.country:s.country,inh=!!p.familyRecord58,Yb=ownedFrom429(p);
 const value=fin429(propertyValue(p));
 const base=fin429(p.price)*fin429(fxRate86(p.country),1)*(inh?hIdx429(cc,Yb)/hIdx429(cc,fin429(p.y294,Yb)):1.03);
 let gain=Math.max(0,value*.95-base);
 const held=Math.max(0,fin429(s.year)-Yb-fin429(row.off));
 const home=s.housing?.propertyId===p.id;
 if(inh&&row.inh==='free')return {tax:0,gain,row,why:W.inh};
 if(!(gain>=1))return {tax:0,gain:0,row,why:W.noGain};
 if(home&&row.home!=null&&held>=row.home&&(!row.homeOnly||onlyHome429(p)))return {tax:0,gain,row,why:row.homeOnly?W.only:W.home};
 if(home&&row.age&&fin429(s.age)>=row.age)return {tax:0,gain,row,why:fill429(W.age,{A:years429(row.age)})};
 let capped=false;
 if(home&&row.cap&&row.home!=null&&held>=row.home){
  const cap=row.cap*(married429()?fin429(row.capPair,1):1)*fin429(fxRate86(row.capCc||'us',p.country),1);
  gain=Math.max(0,gain-cap);capped=true;
  if(!(gain>=1))return {tax:0,gain:0,row,why:W.home};
 }
 const rate=row.y&&held>=row.y?fin429(row.r2):row.r;
 if(!(rate>0))return {tax:0,gain,row,why:fill429(W.years,{Y:years429(row.y)})};
 const tax=Math.round(gain*rate);
 return {tax,gain,row,rate,why:fill429(capped?W.gainCap:W.gain,{G:money429(gain),R:Math.round(rate*100)})};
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
    const need=Math.max(0,payoff+q.tax-proceeds),short=fin429(s.cash)+.001<need;
    // Причина серой кнопки — своя (аренда, выезд, долг банку); налог — только если без него продать было бы можно.
    opts=(opts||[]).map(o=>o&&o.label==='Продать и рассчитаться с банком'?(o.disabled?o:{...o,disabled:short,why:short?fill429(T429.taxShort,{N:money429(need-fin429(s.cash))}):o.why}):o);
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
// Унаследованное жильё стало вашим — год наследования (только при переходе к вам, не задним числом).
if(B429.syncEstateAsset58)syncEstateAsset58=function(...a){
 const before=on429()?new Set((s.properties||[]).map(p=>p.id)):null;
 const out=B429.syncEstateAsset58.apply(this,a);
 try{if(before)for(const p of s.properties||[])if(p&&p.familyRecord58&&!before.has(p.id)&&!Number.isFinite(p.inh429))p.inh429=s.year;}catch(e){console.error(e);}
 return out;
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
   if(c.toH!=='player'){const P=(s.people||[]).find(x=>x&&x.id===c.toH);if(!P||P.alive===false)continue;} // вернулся отправителю
   const n=net429(c,T);c.fee429=fin429(c.fee429)+c.hold*(1-n);c.hold=c.hold*n;c.net429=T;
  }
 }catch(e){console.error(e);}
 return B429.credit410.call(this,who,...a);
};

// ======================= 3. 294.2: машина и породы =======================
// Страховка и налог машины (часть от цены покупки): × цены страны цены покупки сейчас / в год покупки (год тика
// v.acquired — yearOfTick294: в ходе месяца и в прогнозе считается одинаково), не раньше года правил 429 (старое
// сохранение — без скачка). Карточка 273.7 берёт ту же часть из parts2737.
function carK429(v){
 try{
  if(!on429()||v?.kind!=='car'||typeof carPrice98!=='function')return 1;
  const Y0=b429();if(Y0==null)return 1;
  const cc=countries[v.priceCountry]?v.priceCountry:countries[v.country]?v.country:s.country;
  let Ya=Number.isFinite(v.acquired)&&typeof yearOfTick294==='function'?yearOfTick294(v.acquired):s.year;
  if(!Number.isFinite(Ya))Ya=s.year;
  return kIdx429(cc,Math.max(Ya,Y0));
 }catch(e){return 1;}
}
if(B429.parts2737)parts2737=function(v,...rest){
 const q=B429.parts2737.call(this,v,...rest);
 try{const k=carK429(v);if(q&&Math.abs(k-1)>1e-9)return {...q,ins:fin429(q.ins)*k};}catch(e){console.error(e);}
 return q;
};
if(B429.vehicleCost56)vehicleCost56=function(v,...rest){
 const q=B429.vehicleCost56.call(this,v,...rest);
 try{
  const k=carK429(v);
  if(!q||!(Math.abs(k-1)>1e-9)||!B429.parts2737)return q;
  const d=fin429(B429.parts2737(v).ins)*(k-1);
  return {...q,fixed:q.fixed+d,total:q.total+d};
 }catch(e){console.error(e);return q;}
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
  // Больше — но не больше, чем вы можете дать (иначе просящих становится меньше: отбор askCands344 по той же сумме).
  let free=Infinity;try{if(typeof freeOf344==='function')free=fin429(freeOf344('player'),Infinity);}catch(e){}
  const w=Math.max(v,Math.min(v*k,free));
  return w>v?(typeof nice344==='function'?Math.min(nice344(w),Math.max(v,free)):Math.round(w)):v;
 }catch(e){console.error(e);return v;}
};

// ======================= ход месяца =======================
// До месяца: год правил у старого сохранения (режим 'ls' и пути мимо loadCharacter).
if(B429.advanceMonth)advanceMonth=function(...a){
 try{if(on429()&&s&&!s.dead)mark429('open');}catch(e){console.error(e);}
 return B429.advanceMonth.apply(this,a);
};
