'use strict';
/* Сборка 275.52 — прогноз и monthlyBudget = то, что спишет месяц (сверка №5, деньги). Подключается последним перед
   bootstrap61.js. Тест — tools/verify27552_money.js (BASE=1 — без файла).
   • Питомец партнёра (291: payer — партнёр, moveInMonth291 / fromPartner291) каждый месяц оплачивается из денег партнёра
     (settleFamilyPetCare183, после его доли в общих расходах). Прогноз «Финансов» вёл деньги партнёра через
     partnerStep27514().after без питомца — доля партнёра в прогнозе держалась на месяц-два дольше, чем на деле.
     Теперь after — ещё и минус уход за его питомцами, той же формулой, что спишет месяц (petMonthly98 × курс, не больше его денег).
   • Месяц, в который ребёнок возвращается домой (289: у бабушки надолго до away.until) или уезжает: строки «Финансов» и
     прогноз считают еду, бытовые счета и пособие на детей на тике месяца (T+1), а monthlyBudget (individual.js/finance40)
     — на тике T, и «Остаётся» там было больше факта. Если состав детей в бюджете (childBudget150) на T+1 другой, к
     monthlyBudget добавляется разница household27514 на T+1 и на T (еда + счета, пособие). Пока живёте у родителей с их
     долей (parentLiving17), поправки нет: там household27514 на T и T+1 различается ещё и деньгами родителей.
   Случайные числа игры не тратятся (расчёт под calm282, если он есть). */

const fixes27552Base={
 partnerStep27514:typeof partnerStep27514==='function'?partnerStep27514:null,
 monthlyBudget:typeof monthlyBudget==='function'?monthlyBudget:null
};

function calm27552(fn){return typeof calm282==='function'?calm282(fn):fn();}

// Уход за питомцами, которые платит партнёр p, в месяц (в его валюте), не больше cash — как settleFamilyPetCare183.
function partnerPets27552(p,cash){
 if(!p||!(cash>0)||typeof petHousehold183!=='function'||typeof petMonthly98!=='function')return 0;
 const fx=fxRate86(p.country)||1;let left=cash;
 for(const pet of (s.pets||[]).filter(x=>x&&x.alive&&x.household183?.payer===p.id)){
  const h=petHousehold183(pet);if(h.payer!==p.id)continue;
  const due=petMonthly98(pet.kind,h.country,h.city)*fxRate86(h.country);
  const paid=Math.min(due,Math.max(0,left)*fx);
  if(Number.isFinite(paid)&&paid>0)left-=paid/fx;
 }
 return cash-left;
}

if(fixes27552Base.partnerStep27514)partnerStep27514=function(...args){
 const r=fixes27552Base.partnerStep27514.apply(this,args);
 if(!r)return r;
 try{
  const p=currentPartner(),pets=partnerPets27552(p,r.after);
  if(pets>0)return {...r,after:Math.max(0,r.after-pets),pets27552:pets};
 }catch(e){console.error(e);}
 return r;
};

function kidsKey27552(c){return c?[c.count,Math.round(c.benefit||0),Math.round(c.adjustment||0)].join('|'):'';}

if(fixes27552Base.monthlyBudget)monthlyBudget=function(...args){
 const b=fixes27552Base.monthlyBudget.apply(this,args);
 try{
  if(!b||!s||s.dead||s.age<18||typeof household27514!=='function'||typeof at27514!=='function'||typeof childBudget150!=='function')return b;
  if(typeof parentLiving17==='function'&&parentLiving17())return b;
  calm27552(()=>{
   if(kidsKey27552(childBudget150())===kidsKey27552(at27514(1,childBudget150)))return;
   const h0=household27514(),h1=at27514(1,household27514);
   const dc=(h1.food+h1.bills)-(h0.food+h0.bills),di=(h1.benefit||0)-(h0.benefit||0);
   if(!Number.isFinite(dc)||!Number.isFinite(di))return;
   b.income+=di;b.cost+=dc;b.free+=di-dc;
   b.fixes27552={food:dc,benefit:di};
  });
 }catch(e){console.error(e);}
 return b;
};
