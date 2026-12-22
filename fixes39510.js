// 395.10: налог 275.97 — решение «целиком или рассрочкой» и оплата по одним деньгам.
// В день рождения (taxes266 → taxYear27597) налог года с недоимкой платится целиком, если на счёте есть он и запас на
// месяц (reserve97), иначе весь — рассрочкой на 12 месяцев. До 395.10 «есть ли» решалось по деньгам НАЧАЛА месяца
// (cash097 — снимок в обёртке advanceMonth), а платёж «целиком» шёл из денег КОНЦА месяца (payExpense23). Месяц, в
// котором ушло больше запаса (без работы, большие траты), ломал обе стороны: прогноз 27514 списывал налог целиком и
// уходил в минус, а месяц не мог заплатить (payExpense23 отказывал) и ставил рассрочку; при чуть большем остатке налог
// списывался, и к концу месяца на счёте не оставалось и месячного запаса — следующие счета не оплачивались.
// Теперь одно правило в обоих местах: деньги после месяца (до налога) минус запас на месяц не меньше налога — целиком,
// иначе рассрочка. Факт — s.cash в момент taxYear27597 (после месяца); прогноз — остаток после месяца k в цикле
// forecast27514 с недосписанным образом жизни 282 (как его обёртка прогноза и fixes27569). Ставки, пеня, потолки,
// текст и рассрочка — прежние (fixes27597.js).
const B39510={taxYear27597:typeof taxYear27597==='function'?taxYear27597:null,taxFc27597:typeof taxFc27597==='function'?taxFc27597:null};
function fin39510(v,d=0){v=Number(v);return Number.isFinite(v)?v:d;}
// Факт: остаток «к началу месяца» для прежней функции — то, что на счёте сейчас (после месяца).
if(B39510.taxYear27597)taxYear27597=function(...a){
 try{if(s&&s.clock)cash097={t:fin39510(s.clock.ticks),v:fin39510(s.cash),s};}catch(e){console.error(e);}
 return B39510.taxYear27597.apply(this,a);
};
// Прогноз: сколько образ жизни 282 недоспишет в месяце k (charge282: не больше, чем сверх запаса на два месяца
// обязательных расходов). Так же считает обёртка forecast27514 в lifestyle282.js — но уже после цикла.
function lift39510(k,cash){
 try{
  if(typeof fc282==='undefined'||!fc282||!fc282.amts)return 0;
  const r=fc282.amts[k],A=fin39510(r?.amount);if(!(A>0))return 0;
  let prev=0;try{if(k>=2&&typeof fc27569==='object'&&fc27569?.on?.inj)prev=fin39510(fc27569.on.inj[k]);}catch(e){}
  const avail=cash+prev+A,paid=Math.min(A,Math.max(0,avail-fin39510(r.reserve)));
  return A-(paid>=.5?paid:0);
 }catch(e){console.error(e);return 0;}
}
// Прежняя taxFc27597 решает по c0 (+ недосписанное 282 к началу месяца k — fc27569.inj[k]); ей передаётся остаток после
// месяца k: cash цикла + недосписанное за месяц k (inj[k] она прибавит сама).
if(B39510.taxFc27597)taxFc27597=function(t,rentTax,cash,k,T,c0,...r){
 let end=cash;
 try{end=fin39510(cash)+lift39510(k,fin39510(cash));}catch(e){console.error(e);}
 return B39510.taxFc27597.call(this,t,rentTax,cash,k,T,end,...r);
};
