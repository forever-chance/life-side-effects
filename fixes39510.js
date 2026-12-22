// 395.10: налог 275.97 — решение «целиком или рассрочкой» и оплата по одним деньгам.
// В день рождения (taxes266 → taxYear27597) налог года с недоимкой платится целиком, если на счёте есть он и запас,
// иначе весь — рассрочкой на 12 месяцев. До 395.10 «есть ли» решалось по деньгам НАЧАЛА месяца (cash097 — снимок в
// обёртке advanceMonth), а платёж «целиком» шёл из денег КОНЦА месяца (payExpense23). Месяц, в котором ушло больше
// запаса (без работы, большие траты), ломал обе стороны: прогноз 27514 списывал налог целиком и уходил в минус, а месяц не
// мог заплатить и ставил рассрочку; при чуть большем остатке налог съедал запас, и следующие счета не оплачивались.
// Теперь одно правило в обоих местах: деньги ПОСЛЕ месяца (до налога) минус запас не меньше налога — целиком, иначе
// рассрочка. Запас (`reserve39510`) — настоящие обязательные траты следующего месяца (строки «Уходит» без образа жизни 282
// — он сам тратит только сверх своего запаса) и платежи по долгам, но не меньше прежнего reserve97 (месяц корзины),
// плюс налог с процентов 294 того же дня рождения (rollYear 294 спишет его сразу после налога 266) и неоплаченный налог с
// процентов. Факт — s.cash в момент taxYear27597; прогноз — остаток цикла forecast27514 после месяца k с недосписанным
// образом жизни 282 и уплаченным долгом налога с процентов (как месяц). Ставки, пеня, потолки, текст и рассрочка —
// прежние (fixes27597.js).
const B39510={taxYear27597:typeof taxYear27597==='function'?taxYear27597:null,taxFc27597:typeof taxFc27597==='function'?taxFc27597:null,reserve97:typeof reserve97==='function'?reserve97:null};
function fin39510(v,d=0){v=Number(v);return Number.isFinite(v)?v:d;}
function calm39510(fn){return typeof calm282==='function'?calm282(fn):fn();}
// Обязательные траты месяца на тике at27514(k): строки «Уходит» без образа жизни 282 (lifestyleBase282.lines27514 — без
// его строки) и платежи по долгам этого месяца. cash — остаток к началу месяца для строк, которые на него смотрят.
function need39510(k,cash){
 return calm39510(()=>{
  const keep=at27514Cash;at27514Cash=cash;
  let out=0,debt=0;
  try{
   const base=typeof lifestyleBase282==='object'&&lifestyleBase282&&typeof lifestyleBase282.lines27514==='function'?()=>lifestyleBase282.lines27514():()=>lines27514();
   const L=at27514(k,base);
   out=(L?.out||[]).filter(l=>l&&l.id!=='lifestyle').reduce((n,l)=>n+fin39510(l.v),0);
  }finally{at27514Cash=keep;}
  try{const D=typeof debts27514==='function'?debts27514(k):[];for(const q of D||[])debt+=fin39510(q.pays?.[k-1]);}catch(e){console.error(e);}
  return out+debt;
 });
}
// Налог с процентов 294, который rollYear спишет сразу после налога 266 (как itax294 и payTax294, только чтение).
function itaxFact39510(){
 const t=typeof tax266==='function'?tax266():null;if(!t)return 0;
 const rate=typeof taxRate266==='function'?fin39510(taxRate266()):0;
 const k=t.icc294&&t.icc294!==s.country&&typeof fxRate86==='function'?fin39510(fxRate86(t.icc294,s.country),1)||1:1;
 const due=Math.round(fin39510(t.interest294)*k*rate);
 return Math.max(0,due)+(typeof owedNow294==='function'?fin39510(owedNow294()):0);
}
// На время вызова prev — прежний reserve97 отдаёт R.
function withReserve39510(R,fn){
 if(!B39510.reserve97)return fn();
 const keep=reserve97;reserve97=()=>R;
 try{return fn();}finally{reserve97=keep;}
}
// Факт: остаток «к началу месяца» для прежней функции — то, что на счёте сейчас (после месяца); запас — следующий месяц.
if(B39510.taxYear27597)taxYear27597=function(...a){
 let R=null;
 try{
  if(s&&s.clock){
   cash097={t:fin39510(s.clock.ticks),v:fin39510(s.cash),s};
   if(fin39510(s.age)>=18){
    const base=B39510.reserve97?fin39510(B39510.reserve97()):0;
    R=Math.max(base,need39510(1,fin39510(s.cash)))+itaxFact39510();
   }
  }
 }catch(e){console.error(e);R=null;}
 if(R==null)return B39510.taxYear27597.apply(this,a);
 return withReserve39510(R,()=>B39510.taxYear27597.apply(this,a));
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
// месяца k: cash цикла + недосписанное за месяц k − неоплаченный налог с процентов (месяц платит его после образа жизни
// 282 первого месяца: в 282 месяца 1 его ещё нет, в следующих — уже). Запас — месяц k+1, возраст — после дня рождения.
if(B39510.taxFc27597)taxFc27597=function(t,rentTax,cash,k,T,c0,...r){
 let end=cash,R=null,bump=0;
 try{
  const F=typeof fc294!=='undefined'&&fc294?fc294:null,owed=F?Math.max(0,fin39510(F.owed)):0,c=fin39510(cash);
  end=c+lift39510(k,c-(k>=2?owed:0))-owed;
  let prev=0;try{if(k>=2&&typeof fc27569==='object'&&fc27569?.on?.inj)prev=fin39510(fc27569.on.inj[k]);}catch(e){}
  const m0=s.clock.month,bm=s.birthMonth??0;for(let j=1;j<=k;j++)if((m0+j)%12===bm)bump++;
  if(fin39510(s.age)+bump>=18){
   const base=B39510.reserve97?fin39510(at27514(k+1,B39510.reserve97)):0;
   const itx=F&&typeof depTaxDue294==='function'?Math.max(0,fin39510(depTaxDue294(F))):0;
   R=Math.max(base,need39510(k+1,end+prev))+itx;
  }
 }catch(e){console.error(e);R=null;bump=0;}
 const go=()=>B39510.taxFc27597.call(this,t,rentTax,cash,k,T,end,...r);
 // Прежняя проверка «до 18 — без порога» — по возрасту после дня рождения, как в месяце (nextYear уже прибавил год).
 const run=()=>{if(!bump)return go();const a0=s.age;s.age=a0+bump;try{return go();}finally{s.age=a0;}};
 if(R==null)return run();
 return withReserve39510(R,run);
};
