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
 show:typeof show==='function'?show:null
};
const st27599={fc:null}; // память страницы: план прогноза на время одного вызова (не let: проба 351)
function fin27599(v,d=0){v=Number(v);return Number.isFinite(v)?v:d;}
function calm27599(fn){return typeof calm282==='function'?calm282(fn):fn();}

// ======================= 1. Наследник: свой набор городских зарисовок =======================
try{if(typeof heroKeys27568!=='undefined'&&Array.isArray(heroKeys27568)&&!heroKeys27568.includes('2752|350|note|'))heroKeys27568.push('2752|350|note|');}catch(e){}

// ======================= 2. Деньги к 18 в прогнозе =======================
// Тик, в начале которого (после месяца k) герою исполнится 18, и сумма — как отдаст game.js nextYear (gift18_27567):
// на месяц, год и возраст дня рождения (at27514 на k+1 ставит ровно их; тик там на один больше — gift18Plan его не читает).
function gift18Plan27599(n){
 if(!s||s.dead||s.age!==17||s.gift18_27567||typeof gift18Plan27567!=='function'||typeof at27514!=='function')return null;
 const m0=s.clock?.month??0,bm=s.birthMonth??0;
 for(let k=1;k<=n;k++){
  if((m0+k)%12!==bm)continue;
  const g=calm27599(()=>at27514(k+1,()=>gift18Plan27567().give));
  return Number.isFinite(g)&&g>=1?{k,tick:s.clock.ticks+k,g}:null;
 }
 return null;
}
if(B27599.depositBack27514)depositBack27514=function(tick,...rest){
 let v=B27599.depositBack27514.call(this,tick,...rest);
 try{const P=st27599.fc;if(P&&P.tick===tick)v=fin27599(v)+P.g;}catch(e){console.error(e);} /* в каждом проходе прогноза (275.69 повторяет его) месяц k — один вызов */
 return v;
};
if(B27599.forecast27514)forecast27514=function(n=6,...rest){
 const keep=st27599.fc;let P=null;
 try{P=gift18Plan27599(n);}catch(e){console.error(e);P=null;}
 st27599.fc=P;
 let out;
 try{out=B27599.forecast27514.call(this,n,...rest);}finally{st27599.fc=keep;}
 try{
  if(P&&Array.isArray(out)){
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
if(B27599.monthlyBudget)monthlyBudget=function(...a){
 const b=B27599.monthlyBudget.apply(this,a);
 try{
  if(b&&s&&!s.dead&&s.age===17&&!(typeof quiet282!=='undefined'&&quiet282>0)){
   const P=gift18Plan27599(1);
   if(P&&P.k===1){b.income=fin27599(b.income)+P.g;if(Number.isFinite(b.free))b.free+=P.g;b.gift18=P.g;}
  }
 }catch(e){console.error(e);}
 return b;
};

// ======================= 3. 283: уход на принятый оффер — без «Без пособия по безработице» =======================
function offerAhead27599(){
 try{const x=typeof path16==='function'?path16():null,T=s.clock.ticks;
  return !!(x?.jobApplications||[]).some(a=>a&&a.status==='accepted'&&!(fin27599(a.expires,Infinity)<T));}catch(e){return false;}
}
if(B27599.startClaim283)startClaim283=function(st,...rest){
 if(!offerAhead27599())return B27599.startClaim283.call(this,st,...rest);
 const L=log;
 log=function(title,...r){if(title==='Без пособия по безработице')return;return L.call(this,title,...r);};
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
