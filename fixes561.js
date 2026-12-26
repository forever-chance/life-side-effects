'use strict';
// 561 «Хвосты: служба и клички» (хвосты 417/551). На срочной службе (onDuty417 — полная служба 333) игра всё ещё
// предлагала: «Обсудить ежемесячную помощь родителей», подарок транспорта, кражи у героя и зимнюю мысль про море.
//  • помощь родителей — предложение на службе не создаётся и не показывается (само предложение не снимается: после
//    службы пункт вернётся); в окне «Помощь родителей на жизнь» договориться — серым с причиной 417;
//  • подарок транспорта на службе не приходит (и «Спросить про старый транспорт» серое); выданный раньше — как был;
//  • кражи: телефона, кошелька, велосипеда (происшествия 56), сумки, вещей из машины и из жилья (justice91) — нет;
//    бросок тот же: выпала кража — в этот раз ничего, остальные происшествия не чаще прежнего;
//  • зимняя мысль 437 («…к морю») не приходит, а пришедшая раньше снимается.
// Деньги прогноза не меняются (ни одна из этих вещей в него не входит). Под navigator.webdriver — только с
// window.__fix561On. Отрисовка не пишет в s, Math.random не тратится, верхних let/var нет.
const B561={};
for(const k of ['livingOffer68','livingWhy27560','offerVehicleGift56','pickIncident112','justiceNewTheft91',
 'thoughtCands437','still2771','show'])B561[k]=typeof window[k]==='function'?window[k]:null;
function on561(){try{return !(typeof navigator!=='undefined'&&navigator.webdriver)||!!window.__fix561On;}catch(e){return false;}}
function duty561(){
 try{return !!s&&!s.dead&&on561()&&typeof onDuty417==='function'&&onDuty417(s.clock?.ticks??0);}catch(e){return false;}
}

if(B561.livingOffer68)livingOffer68=function(...a){return duty561()?null:B561.livingOffer68.apply(this,a);};
if(B561.livingWhy27560)livingWhy27560=function(...a){
 try{if(duty561())return why417(duty417(s.clock.ticks));}catch(e){console.error(e);}
 return B561.livingWhy27560.apply(this,a);
};
if(B561.offerVehicleGift56)offerVehicleGift56=function(...a){return duty561()?null:B561.offerVehicleGift56.apply(this,a);};
// Бросок выбора происшествия прежний; выпавшая на службе кража не случается.
if(B561.pickIncident112)pickIncident112=function(...a){
 const k=B561.pickIncident112.apply(this,a);
 return duty561()&&cfg561.theft.includes(k)?null:k;
};
if(B561.justiceNewTheft91)justiceNewTheft91=function(...a){return duty561()?null:B561.justiceNewTheft91.apply(this,a);};
if(B561.thoughtCands437)thoughtCands437=function(...a){return duty561()?[]:B561.thoughtCands437.apply(this,a);};
if(B561.still2771)still2771=function(cur,...a){
 if(cur?.src==='cult437'&&duty561())return false;
 return B561.still2771.call(this,cur,...a);
};
if(B561.show)show=function(title,text,opts,...a){
 try{
  if(Array.isArray(opts)&&duty561()){
   const rules=cfg561.gray.filter(r=>r.title.test(String(title||'')));
   if(rules.length){
    const why=why417(duty417(s.clock.ticks));
    opts=opts.map(o=>o&&rules.some(r=>r.label.test(String(o.label||'')))?{...o,disabled:true,why,hint:why}:o);
   }
  }
 }catch(e){console.error(e);}
 return B561.show.call(this,title,text,opts,...a);
};
