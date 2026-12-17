'use strict';
// 275.99 «Сверка №19» — находки проверяющих по 350–354 (сохранения и стыки, деньги, экран, тексты). Тексты — fixes27599-data.js.
// Точечные правки старых файлов помечены «275.99» (fixes351.js, fixes353.js, idol354.js, fixes350.js, fixes27310.js,
// windows273.js, display269.js, тексты данных 351–354, 352).
//  Здесь:
//   1. Наследник 274: городские зарисовки 350 — свой набор (ключ '2752|350|note|' в heroKeys27568, как 281).
//   2. Деньги к 18 (gift18_27567, game.js nextYear) — в прогнозе 27514: в месяц 18-летия разово, пометка «деньги к 18»,
//      дальше остаток уже с ними (через depositBack27514 на время прогноза, как выезд 275.76); monthlyBudget —
//      если 18 исполняется на T+1. Сумма — та же чистая gift18Plan27567 на тике дня рождения.
//   3. 283: запись «Без пособия по безработице» не пишется, когда вы уходите на принятый оффер (заявление 353 и новая
//      работа в том же месяце): пособия и так не будет, а запись выглядела как потеря работы.
//   4. Карточки 273: подсказка главной кнопки в несколько строк — блоком под подписью, без « ·» в конце подписи.
//  Отрисовка не пишет, случайные числа игры не тратятся. Верхних let/var нет (проба 351 возвращает только их).
const B27599={
 depositBack27514:typeof depositBack27514==='function'?depositBack27514:null,
 forecast27514:typeof forecast27514==='function'?forecast27514:null,
 monthlyBudget:typeof monthlyBudget==='function'?monthlyBudget:null,
 startClaim283:typeof startClaim283==='function'?startClaim283:null,
 financeBuild2734:typeof financeBuild2734==='function'?financeBuild2734:null,
 show:typeof show==='function'?show:null
};
const st27599={fc:null}; // память страницы: план прогноза на время одного вызова (не let: проба 351)
function fin27599(v,d=0){v=Number(v);return Number.isFinite(v)?v:d;}
function calm27599(fn){return typeof calm282==='function'?calm282(fn):fn();}

// ======================= 1. Наследник: свой набор городских зарисовок =======================
try{if(typeof heroKeys27568!=='undefined'&&Array.isArray(heroKeys27568)&&!heroKeys27568.includes('2752|350|note|'))heroKeys27568.push('2752|350|note|');}catch(e){}

// ======================= 2. Деньги к 18 в прогнозе =======================
// Месяц k, после которого герою исполнится 18 (game.js nextYear отдаёт gift18_27567 в начале следующего месяца).
function gift18When27599(n){
 if(!s||s.dead||s.age!==17||s.gift18_27567||typeof gift18Plan27567!=='function'||typeof at27514!=='function')return null;
 const m0=s.clock?.month??0,bm=s.birthMonth??0;
 for(let k=1;k<=n;k++)if((m0+k)%12===bm)return {k,tick:s.clock.ticks+k,g:0};
 return null;
}
// Сумма — та же чистая gift18Plan27567 на месяц, год и возраст дня рождения (at27514 на k+1 ставит ровно их; тик там на
// один больше — gift18Plan его не читает) и по деньгам взрослых ПОСЛЕ месяца k: прогноз ведёт их из месяца в месяц
// (fcPocket67 275.67 — родителям parentCredit27563 с withKids301, опекуну-родственнику hostCredit27567, минус карманные);
// в месяц k (депозит считается после строк месяца) там уже лежат деньги на тик k+1. Нет записи — нынешние.
function gift18Calc27599(P){
 const m=typeof fcPocket67!=='undefined'&&fcPocket67?.cash?fcPocket67.cash[P.tick+1]:null;
 const ad=(typeof minorExpenseAdults137==='function'?minorExpenseAdults137():[]).filter(p=>p&&p.alive),keep=ad.map(p=>[p,p.privateCash]);
 try{
  if(m)for(const p of ad)if(Object.prototype.hasOwnProperty.call(m,p.id))p.privateCash=m[p.id];
  const g=calm27599(()=>at27514(P.k+1,()=>gift18Plan27567().give));
  return Number.isFinite(g)&&g>=1?g:0;
 }finally{for(const [p,v] of keep)p.privateCash=v;}
}
if(B27599.depositBack27514)depositBack27514=function(tick,...rest){
 let v=B27599.depositBack27514.call(this,tick,...rest);
 try{const P=st27599.fc;if(P&&P.tick===tick){P.g=gift18Calc27599(P);v=fin27599(v)+P.g;}}catch(e){console.error(e);} /* в каждом проходе прогноза (275.69 повторяет его) месяц k — один вызов; верна сумма последнего */
 return v;
};
if(B27599.forecast27514)forecast27514=function(n=6,...rest){
 const keep=st27599.fc;let P=null;
 try{P=gift18When27599(n);}catch(e){console.error(e);P=null;}
 st27599.fc=P;
 let out;
 try{out=B27599.forecast27514.call(this,n,...rest);}finally{st27599.fc=keep;}
 try{
  if(P&&P.g>=1&&Array.isArray(out)){
   const r=out.find(x=>x&&x.tick===P.tick);
   if(r){
    const dep=fin27599(r.once)-P.g;r.once=Math.max(0,dep);r.gift18=P.g;
    r.notes=(r.notes||[]).filter(x=>!/^вернут залог /.test(x));
    if(dep>=1)r.notes.push('вернут залог '+money(dep));
    r.notes.push(T27599.gift18.replace('{X}',money(P.g)));
   }
  }
 }catch(e){console.error(e);}
 return out;
};
// Ближайший месяц: деньги к 18, если 18 исполняется после него (та же сумма, что прогноз). Это не доход месяца —
// в monthlyBudget только поле gift18 (income и free не трогаются: детская карточка «Финансы» показывала бы его
// как «Остаётся»), и не внутри хода месяца (как налог 344).
function gift18Next27599(){
 try{
  if(!s||s.dead||s.age!==17||typeof inMonth344!=='undefined'&&inMonth344>0||typeof quiet282!=='undefined'&&quiet282>0)return 0;
  if(!gift18When27599(1))return 0;
  const r=forecast27514(1)?.[0];return fin27599(r?.gift18);
 }catch(e){return 0;}
}
if(B27599.monthlyBudget)monthlyBudget=function(...a){
 const b=B27599.monthlyBudget.apply(this,a);
 try{if(b){const g=gift18Next27599();if(g>=1)b.gift18=g;}}catch(e){console.error(e);}
 return b;
};
if(B27599.financeBuild2734)financeBuild2734=function(...a){
 const card=B27599.financeBuild2734.apply(this,a);
 try{if(card&&Array.isArray(card.rows)&&s.age<18){const g=gift18Next27599();if(g>=1)card.rows.push({label:T27599.soon,value:T27599.gift18.replace('{X}',money(g))});}}catch(e){console.error(e);}
 return card;
};

// ======================= 3. 283: уход на принятый оффер — без «Без пособия по безработице» =======================
// Только когда пособия нет, потому что ушли сами (c.no 'quit'), и на принятую работу правда можно выйти — те же
// условия, что startJob16 (требования вакансии, страна и разрешение, город). «Учитесь» и «не хватает стажа» — как были.
function offerAhead27599(){
 try{
  const x=typeof path16==='function'?path16():null,T=s.clock.ticks;
  return !!(x?.jobApplications||[]).some(a=>{
   const v=a?.vacancy;
   if(!a||a.status!=='accepted'||fin27599(a.expires,Infinity)<T||!v)return false;
   if(typeof jobEligibility16==='function'&&jobEligibility16(v).why.length)return false;
   if(v.country!==s.country||typeof permission16==='function'&&!permission16(s.country,'work'))return false;
   if(['city','abroad'].includes(v.format)&&typeof residenceCity==='function'&&v.city!==residenceCity())return false;
   return true;
  });
 }catch(e){return false;}
}
if(B27599.startClaim283)startClaim283=function(st,...rest){
 if(!offerAhead27599())return B27599.startClaim283.call(this,st,...rest);
 const L=log;
 log=function(title,...r){if(title==='Без пособия по безработице'&&st?.claim?.no==='quit')return;return L.call(this,title,...r);};
 try{return B27599.startClaim283.call(this,st,...rest);}finally{if(log!==L)log=L;}
};

// ======================= 4. Подсказка главной кнопки в несколько строк =======================
function mline27599(){
 try{for(const sm of document.querySelectorAll('#modal .main273 button small:not(.why273), #modal .chips273 button small'))if(/\n/.test(sm.textContent))sm.classList.add('ml27599');}catch(e){}
}
if(B27599.show)show=function(...a){
 const out=B27599.show.apply(this,a);
 try{mline27599();if(typeof queueMicrotask==='function')queueMicrotask(mline27599);}catch(e){}
 return out;
};
(function style27599(){
 try{
  if(typeof document==='undefined'||document.getElementById('style27599'))return;
  const st=document.createElement('style');st.id='style27599';
  st.textContent='#modal .main273 button small.ml27599,#modal .chips273 button small.ml27599{display:block;white-space:pre-line;margin-top:2px}#modal .main273 button small.ml27599::before,#modal .chips273 button small.ml27599::before{content:none}';
  (document.head||document.documentElement).appendChild(st);
 }catch(e){}
})();
