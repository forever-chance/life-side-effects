// 578 «Старые долги гаснут» (числа и тексты — fixes578-data.js).
// Находка проверки: в длинных жизнях старые счета за быт (bill32 без графика: бытовые счета, аренда, содержание жилья,
// страховка 284, а ещё графики судов и дел, ушедшие на «пересмотр» после трёх неполных платежей) висят одной суммой
// по 16–60 лет, хотя денег на счёте в десятки раз больше: гасит их только кнопка («Погасить старые счета с резервом»
// 61, «Договориться по счёту» 35), и ни пассивный игрок, ни герой, решающий сам (382), их не трогают. Займы у друзей
// и банка гасит месяц сам, когда есть деньги (serviceLoans40): у богатых героев они не висят.
// Теперь, как в жизни, кредитор взыскивает: в конце хода месяца (после advanceMonth и после отдельного rollYear) старый
// счёт без действующего графика, по которому не было новой просрочки cfg578.wait месяцев, получает график из одного
// платежа на следующий месяц (repayment35 с полем c578) — если после него на счёте останется cfg578.reserve месяцев
// корзины страны. Не хватает на весь счёт — взыщут часть (не меньше cfg578.min месяцев корзины), остаток — позже.
// Платёж — прежний payBillPlans35 в месяце (со всеми обёртками: доля родителю 40, раздел 341, кредитная история 344
// видит закрытый счёт); «Долги и залоги» и прогноз 27514 видят график сами (debts27514).
// Прогноз = факт дальше первого месяца: то же решение в конце месяца k−1 по прогнозному остатку (at27514Cash) — строка
// «Взыскание старых счетов» во внутренних lifestyleBase282.lines27514 (образ жизни 282 видит её обязательной, как
// платёж по графику в самом месяце), просроченные счета образа жизни (overdue282) — без взысканных в прогнозе.
// Ручные лимиты платежей 40 («Ручные месячные лимиты») — ваш выбор: тогда кредитор не взыскивает сам.
// Под navigator.webdriver всё — только с window.__fix578On. Отрисовка и прогноз s не пишут, Math.random не тратится.
const B578={};
for(const k of ['advanceMonth','rollYear','overdue282','forecast27514'])if(typeof window[k]==='function')B578[k]=window[k];
const WD578=(()=>{try{return typeof navigator!=='undefined'&&!!navigator.webdriver;}catch(e){return false;}})();
function flag578(){return !WD578||!!window.__fix578On;}
const Z578={adv:0,fc:null,off:0};
function fin578(v){v=+v;return Number.isFinite(v)?v:0;}
// Курс счёта; испорченный курс — null: такой счёт не взыскивают (по курсу 1 : 1 лиры списались бы как евро).
function ratio578(d){try{const r=debtRatio(d);return Number.isFinite(r)&&r>0?r:null;}catch(e){return null;}}
const own578=d=>!!(d&&d.repayment35&&d.repayment35.c578!=null&&flag578());
// Можно ли сейчас кредитору взыскивать (герой, а не обстоятельства счёта).
function on578(){
 if(!flag578()||!s||s.dead||!(s.age>=cfg578.age)||!Array.isArray(s.debts)||!s.clock)return false;
 return true; /* ручные лимиты 40 обязательного взыскания не останавливают (решение 27.12) */
}
// Запас, который остаётся после взыскания: месяцы корзины страны.
// Стоимость жизни неизвестна — запас бесконечен: не взыскивают.
function basket578(){try{const v=+c().cost;return Number.isFinite(v)&&v>0?v/12:Infinity;}catch(e){return Infinity;}}
function reserve578(){return basket578()*cfg578.reserve;}
function minPart578(){return Math.max(1,basket578()*cfg578.min);}
// Последняя просрочка по счёту: начало, новый неоплаченный остаток (history32 added), неполный платёж по графику.
function lastBad578(d){
 let t=Number.isFinite(d.started)?d.started:-Infinity; /* старое сохранение без даты — счёт давний */
 for(const h of d.history32||[])if(fin578(h.added)>.01&&fin578(h.tick)>t)t=fin578(h.tick);
 for(const h of d.repayment35?.history||[])if(h&&h.due!=null&&fin578(h.paid)+.01<fin578(h.due)&&fin578(h.tick)>t)t=fin578(h.tick);
 return t;
}
const bills578=()=>(s.debts||[]).filter(d=>d&&d.type==='bill32').sort((a,b)=>fin578(a.started)-fin578(b.started));
// Жадно, старые первыми: целиком, пока помещается; первый, что не помещается, — частью (если часть не мелкая).
function pick578(list,free){
 const out=[];let left=free;const min=minPart578();
 for(const x of list){
  const r=ratio578(x.d),v=x.bal*r;if(r==null||!(v>0))continue;
  if(v<=left){out.push({d:x.d,units:x.bal,v});left-=v;continue;}
  if(left>=min)out.push({d:x.d,units:left/r,v:left,part:true});
  break;
 }
 return out;
}
// Проверка 578: траты следующего месяца, уже решённые до кредитора, которые месяц спишет после взыскания и только если
// денег хватит, — свадьба 359 «в месяц свадьбы» (всё или ничего, W.ok решён в конце этого же хода) и шаги своих планов
// 385, 412, 484, 535 (готовность — по деньгам к началу месяца, то есть до взыскания). Взыскание их не съедает: без этого
// кредитор забирал деньги свадьбы или своего дела, а прогноз обещал и то и другое. Считается на тике месяца (в покое —
// at27514(1), в прогнозе — на тике месяца t с прогнозным остатком), взыскание на это время не видно (Z578.off).
function once578(){
 let v=0;const add=x=>{x=fin578(x);if(x>0)v+=x;};
 Z578.off++;
 try{
  for(const f of ['due359','due385','due412','tripDue412','due535'])if(typeof window[f]==='function')try{add(window[f]());}catch(e){console.error(e);}
  if(typeof window.due484==='function')try{const d=window.due484();if(d)add(d.out);}catch(e){console.error(e);}
 }finally{Z578.off--;}
 return v;
}
// ---------- запас в месяц платежа ----------
// Обещание — запас на год ПОСЛЕ месяца платежа, поэтому взыскивают только то, что останется сверх него, когда месяц
// заплатит всё обязательное. Одно правило для решения, самого платежа и прогноза (hold578 на тике месяца платежа):
// деньги к началу месяца − запас − недостача месяца (обязательные строки «Уходит» и платежи по прочим долгам: кредит,
// ипотека, заём, графики суда — сверх зарплаты или пенсии, пособия и доли партнёра; прочие доходы приходят позже или не
// каждый месяц и не в счёт) − решённые траты (once578) − налог дня рождения, если он в конце этого месяца.
const early578=new Set(['own','benefit','partner','widow283']);
const skip578=new Set(['fix578','lifestyle','invest378','wed359','plans385','plans412','plans412trip','plans535','move484']); /* необязательное и то, что уже в once578 */
function otherDebts578(){
 const x=s.clock,T=x.ticks,mine=q=>own578(q.d);
 if(typeof fc282!=='undefined'&&fc282){const k=T-fc282.T0;return fc282.debts.reduce((n,q)=>n+(mine(q)?0:fin578(q.pays[k-1])),0);}
 x.ticks=T-1;try{return debts27514(1).reduce((n,q)=>n+(mine(q)?0:fin578(q.pays[0])),0);}finally{x.ticks=T;}
}
function short578(debts){
 const f=typeof lifestyleBase282==='object'&&lifestyleBase282?.lines27514||lines27514,run=()=>f.call(lifestyleBase282);
 const L=typeof calm282==='function'?calm282(run):run();if(!L||L.minor)return 0;
 const inc=(L.inc||[]).reduce((n,l)=>n+(early578.has(l.id)?fin578(l.v):0),0),out=(L.out||[]).reduce((n,l)=>n+(skip578.has(l.id)?0:fin578(l.v)),0);
 return Math.max(0,out+debts-inc);
}
// Налог за год и недоимка 266, если день рождения — в конце месяца на тике расчёта. n — за сколько месяцев ещё прибавятся
// сдача жилья и платежи рассрочки.
function tax578(n){
 try{
  if((s.clock.month+1)%12!==(s.birthMonth??0)||typeof tax266!=='function'||typeof taxBase266!=='function')return 0;
  n??=typeof base93!=='undefined'&&base93!=null?s.clock.ticks-base93:1;
  const t=tax266(),rent=n>0&&typeof rentOut27514==='function'?fin578(rentOut27514())*.92*n:0;
  const N=Math.max(0,Math.round(taxBase266(t,0,rent)*taxRate266())),A=Math.max(0,fin578(t.arrears)-(n>0&&typeof taxDue97==='function'?fin578(taxDue97())*n:0));
  const pen=typeof pen97==='function'?fin578(pen97(t,A,s.clock.ticks)):A*.1,due=Math.round(A+pen+N);
  return Math.max(0,typeof capDue97==='function'?capDue97(due,N):due);
 }catch(e){console.error(e);return 0;}
}
function hold578(debts){
 let v;Z578.off++;
 try{v=reserve578()+short578(debts??otherDebts578())+tax578();}finally{Z578.off--;}
 return v+once578();
}
// Взыскания, которые платит месяц на текущем тике: сколько из назначенного можно взять. Старые первыми.
function due578(){
 if(!flag578()||!s||s.dead||!Array.isArray(s.debts))return [];
 return bills578().filter(d=>{const p=d.repayment35;return own578(d)&&p.status==='active'&&fin578(p.next)<=s.clock.ticks&&d.balance>.01;});
}
function alloc578(cash){
 const out={m:new Map(),sum:0,keep:0},L=due578();if(!L.length)return out;
 try{
  Z578.off++;let debts;try{debts=otherDebts578();}finally{Z578.off--;}
  out.keep=hold578(debts);
  const room=fin578(cash)-out.keep;
  if(room>0)for(const x of pick578(L.map(d=>({d,bal:Math.min(fin578(d.repayment35.monthly),fin578(d.repayment35.remaining),fin578(d.balance))})),room)){out.m.set(x.d,x.v);out.sum+=x.v;}
 }catch(e){console.error(e);}
 return out;
}
// Взыскание месяца на текущем тике: {v — сколько, keep — сколько ещё нельзя трогать}. В самом месяце — посчитанное в его
// начале (Z578.pay), в прогнозе дальше первого месяца — решение fcSel578.
function collect578(){
 if(Z578.off||!flag578()||!s||s.dead||!s.clock)return null;
 const t=s.clock.ticks,P=Z578.pay;
 if(P&&P.s===s&&P.t===t)return P.a.sum>0?{v:P.a.sum,keep:P.a.keep}:null;
 if(typeof base93!=='undefined'&&base93!=null&&t>base93+1){const v=fcSel578();return v&&v.sum>0?{v:v.sum,keep:v.keep}:null;}
 const a=alloc578(s.cash);return a.sum>0?{v:a.sum,keep:a.keep}:null;
}
// ---------- старый долг держит деньги ----------
// Старые счета, которые взыскивают или взыщут, как только хватит денег (правила решения в конце месяца на текущем тике):
// без действующего своего графика, без открытого предложения, просрочке от cfg578.wait месяцев. Кредиты, ипотека, займы и
// исправные графики не в счёт. Сумма остатков к началу месяца; в прогнозе — без уже взысканного в прошлые месяцы.
function oldSum578(){
 if(!on578()||!Number.isFinite(basket578()))return 0;
 const t=s.clock.ticks,fc=inFc578();if(fc)fcSel578();
 const F=Z578.fc,sh=fc&&F&&F.b===base93;let n=0;
 for(const d of bills578()){
  if(!(d.balance>.01))continue;
  const own=own578(d)&&d.repayment35.status==='active';
  if(!own&&(d.repayment35?.status==='active'&&!stop578(d)||offer578(d,t)||t-badAt578(d)<cfg578.wait))continue;
  const b=sh?restBal578(d,F,t):d.balance;if(b>.01)n+=b*(ratio578(d)||0);
 }
 return n;
}
// {d — старый долг, keep — запас на год и всё обязательное месяца} или null. Месяц считает это один раз, в начале (к его
// концу часть долга уже оплачена), прогноз — на тике месяца.
function debt578(cash){
 if(Z578.off||!flag578()||!s||s.dead||!s.clock)return null;
 const M=Z578.mon;if(M&&M.s===s&&M.t===s.clock.ticks)return M.q;
 const d=oldSum578();if(!(d>=.01))return null;
 return {d,keep:cash>reserve578()?hold578():reserve578()};
}
// Деньги к началу месяца для трат по своему выбору (cashStart378: траты из накоплений 378, расходы 577): без старого долга
// и без обязательного сверх запаса; ниже запаса на год резерв не опускает — там взыскивать нечего.
function left578(cash){
 const q=debt578(cash);if(!q)return cash;
 return cash-Math.min(Math.max(0,cash-reserve578()),q.d+q.keep-reserve578());
}
// Автопополнение 378 на паузе, пока есть старый долг; настройка остаётся, после погашения пополнение идёт само.
function pause578(){return !!debt578(0);}
// «Вложить всё» 378 в покое: сколько оставить на счёте — старый долг, запас на год и обязательное двух месяцев (решение —
// в конце следующего месяца, платёж — ещё через месяц). null — старого долга нет.
function guard578(){
 if(typeof at27514!=='function')return null;
 const d=at27514(1,oldSum578);if(!(d>=.01))return null;
 const R=reserve578();let keep=R;for(const k of [1,2])keep+=Math.max(0,at27514(k,()=>hold578())-R);
 return {d,keep:d+keep};
}
// Платёж (зовёт payBillPlans35 — после обычных графиков). Не хватило — остаток возвращается в старые счета без пропуска:
// договорённости не было, пропускать нечего; кредитор решит снова в конце хода.
function payCollect578(){
 const L=due578();if(!L.length)return;
 const T=s.clock.ticks,P=Z578.pay,A=P&&P.s===s&&P.t===T?P.a:alloc578(s.cash);
 for(const d of L){
  const p=d.repayment35,key=p.id+':'+T;p.history??=[];if(p.history.some(h=>h.key===key))continue;
  d.history32??=[];
  const due=Math.min(p.monthly,p.remaining,d.balance)*(ratio578(d)||0),give=Math.min(due,A.m.get(d)||0,Math.max(0,s.cash-reserve578()));
  /* взыскание идёт мимо лимита «Платежи по долгам» 40 и сам лимит не тратит */
  const lim=debtAllowance40;let paid=0;debtAllowance40=null;
  try{paid=give>0?payDebt(d,give,'schedule35')||0:0;}finally{debtAllowance40=lim;}
  p.history.push({key,tick:T,due:paid,paid,country:s.country,...(due-paid>.01?{held578:due-paid}:{})});
  p.next=T+1;s.clock.spent+=paid;
  if(p.status==='active'){p.status='carried';d.status32=d.balance<=.01?'closed':'overdue';}
 }
}
if(typeof lifestyleBase282==='object'&&lifestyleBase282&&typeof lifestyleBase282.monthlyFinance==='function'){
 const b=lifestyleBase282.monthlyFinance;
 lifestyleBase282.monthlyFinance=function(...a){
  Z578.pay=Z578.mon=null;
  try{Z578.mon={q:debt578(s.cash),s,t:s.clock.ticks};if(due578().length)Z578.pay={s,t:s.clock.ticks,a:alloc578(s.cash)};}catch(e){console.error(e);}
  return b.apply(this,a);
 };
}
// Строка «Платежи по долгам» месяца и график в прогнозе — тем же урезанным платежом.
if(typeof debtDue40==='function'){
 const b=debtDue40;
 debtDue40=function(d,...a){const P=Z578.pay;return own578(d)&&d.repayment35.status==='active'&&P&&P.s===s&&P.t===s.clock.ticks?P.a.m.get(d)||0:b.call(this,d,...a);};
}
if(typeof debts27514==='function'){
 const b=debts27514;
 debts27514=function(...a){
  const D=b.apply(this,a);
  try{
   if(Z578.off||!Array.isArray(D)||!D.some(q=>own578(q.d)&&q.d.repayment35.status==='active'))return D;
   const T=s.clock.ticks,late=typeof base93!=='undefined'&&base93!=null&&T>base93;
   const A=late?null:at27514(1,()=>alloc578(s.cash));
   if(A)Z578.a1={b:T,m:A.m};
   for(const q of D){
    if(!own578(q.d)||q.d.repayment35.status!=='active')continue;
    const v=A?A.m.get(q.d)||0:0;
    q.pays=q.pays.map((x,i)=>i?0:v);q.month=v;q.first=v>0?T+1:null;q.last=v>0&&q.left-v<=.01*(ratio578(q.d)||1)?T+1:null;
   }
  }catch(e){console.error(e);}
  return D;
 };
}
// В месяц взыскания привычный образ жизни 282 тоже не тратит обещанный запас.
if(typeof month282==='function'){
 const b=month282;
 month282=function(...a){const r=b.apply(this,a);try{if(r&&collect578())r.reserve=Math.max(fin578(r.reserve),reserve578());}catch(e){console.error(e);}return r;};
}
// Пропуски графика, который сменило взыскание, остаются в кредитной истории 344 (events344).
function late578(d){return (d.previousPlans35||[]).filter(p=>p&&p.by578!=null).flatMap(p=>p.history||[]);}
// ---------- решение ----------
// Предложение кредитора, которое ещё можно принять на тике T: пока вы решаете, не взыскивают.
const offer578=(d,T)=>d.negotiation35?.status==='offered'&&fin578(d.negotiation35.expires)>=T;
// Что назначит конец хода при таких деньгах (чистая): [{d, units, v, part}].
function plan578(cash){
 if(!on578()||typeof at27514!=='function')return [];
 const T=s.clock.ticks;
 let pend=0;for(const d of bills578()){const p=d.repayment35;if(own578(d)&&p.status==='active'&&fin578(p.next)>T)pend+=Math.min(fin578(p.monthly),fin578(p.remaining),fin578(d.balance))*(ratio578(d)||0);}
 const list=bills578().filter(d=>d.balance>.01&&d.repayment35?.status!=='active'&&!offer578(d,T)&&T-lastBad578(d)>=cfg578.wait).map(d=>({d,bal:d.balance}));
 if(!list.length||!(cash-reserve578()-pend>0))return [];
 const room=cash-pend-at27514(1,()=>hold578());
 return room>0?pick578(list,room):[];
}
// Решение в конце хода (s.clock.ticks — тик покоя T): график на месяц T+1. Повтор в тот же тик ничего не меняет: назначенное уже вычтено.
function decide578(){
 if(Z578.adv>0||!on578())return null;
 const T=s.clock.ticks,sel=plan578(fin578(s.cash));if(!sel.length)return null;
 let tot=0,part=false,fresh=false;const names=[];
 for(const x of sel){
  const d=x.d,old=d.repayment35;
  /* прежний кусок того же взыскания в «прежние договорённости» не копится: платежи — в history32 */
  if(old&&old.c578==null){old.by578=T;(d.previousPlans35??=[]).push(old);}
  if(!(old?.c578!=null&&T-old.c578<12))fresh=true;
  d.history32??=[];
  d.repayment35={id:'plan578-'+d.id+'-'+T,status:'active',remaining:x.units,monthly:x.units,next:T+1,expectedEnd:T+1,missed:0,history:[],c578:T};
  d.status32='scheduled';tot+=x.v;if(x.part)part=true;
  const n=typeof debtName27514==='function'?debtName27514(d):d.creditor32;if(n&&!names.includes(n))names.push(n);
 }
 const z=s.fix578??={v:1,n:0,sum:0};z.n++;z.t=T;
 // Проверка 578: открытое окно «Можно начать закрывать старые счета» 61 — о тех же счетах: кредитор взял их на себя.
 try{for(const q of s.life61?.notices||[])if(q&&q.type==='bills'&&q.status==='offered'){q.status='auto578';q.closed578=T;}}catch(e){console.error(e);}
 /* запись — о новом взыскании; продолжение частями — не чаще раза в год */
 if(fresh||T-fin578(z.rec??-99)>=12){z.rec=T;rec578(tot,names,part);}
 try{save();}catch(e){console.error(e);}
 return {tot,n:sel.length,part};
}
function rec578(tot,names,part){
 const L=names.slice(0,3).join(', ')+(names.length>3?T578.more.replace('{N}',String(names.length-3)):'');
 const text=(part?T578.recPart:T578.recText).replace('{M}',money(tot)).replace('{L}',L)+' '+T578.recKeep+
  (s.finance40?.strategy==='manual'?' '+T578.recManual:'')+(s.invest378?.auto?' '+T578.recAuto:'');
 const on=typeof ctx277!=='undefined'&&Array.isArray(ctx277);
 if(on)ctx277.push('fix578');
 try{log(T578.rec,text,'Финансы',true);}
 finally{if(on){const i=ctx277.lastIndexOf('fix578');if(i>=0)ctx277.splice(i,1);}}
}
// ---------- прогноз ----------
// Внутри прогноза (base93 — тик покоя) на месяц t ≥ base93+2 с прогнозным остатком к его началу (at27514Cash):
// то же решение, что примет конец месяца t−1. Память — на один проход прогноза (сбрасывается месяцем 1).
function inFc578(){return !Z578.off&&!(typeof in359!=='undefined'&&in359>0)&&typeof base93!=='undefined'&&base93!=null&&typeof at27514Cash!=='undefined'&&Number.isFinite(at27514Cash)&&s.clock.ticks>=base93+2;}
// Наш график, который заплатит месяц 1 прогноза (дальше он выполнен, остаток — снова «без графика»).
const paid1_578=d=>{
 const p=d.repayment35;if(!(p&&p.status==='active'&&p.c578!=null&&fin578(p.next)<=base93+1))return null;
 const A=Z578.a1;if(A&&A.b===base93)return (A.m.get(d)||0)/(ratio578(d)||1);
 return Math.min(fin578(p.monthly),fin578(p.remaining),fin578(d.balance));
};
function restBal578(d,F,t){
 let b=fin578(d.balance);const p1=paid1_578(d),st=stop578(d);if(p1!=null)b-=p1;if(st)b-=st.paid;
 for(let u=base93+2;u<t;u++){const v=F.vc[u];if(v&&v.sel[d.id])b-=v.sel[d.id];}
 return b;
}
const free578=d=>{const p=d.repayment35;return !(p&&p.status==='active')||paid1_578(d)!=null||!!stop578(d);};
// Ручные лимиты 40 в прогнозе: месяц платит не больше лимита, а прогноз брал счёт целиком — и остаток, и решение кредитора
// по нему расходились с месяцем. Только для прогноза (Z578.ml — на один вызов): miss[k] — сколько из платежей по долгам
// месяца k лимит не пропустит, stop — свои графики, которые из-за этого уйдут на пересмотр (три неполных платежа 35).
function manual578(n){
 if(!on578()||s.finance40?.strategy!=='manual'||typeof cap40!=='function')return null;
 const T=s.clock.ticks,D=debts27514(n).filter(q=>!own578(q.d)),bills=D.filter(q=>q.d.type==='bill32'),loans=D.filter(q=>q.d.type!=='bill32');
 const m={b:T,miss:[],stop:{}},carry=new Map(),bad=new Map(),paid=new Map();
 for(let k=1;k<=n;k++){
  let left=at27514(k,()=>cap40('debts')),miss=0;
  for(const q of loans){
   const v=fin578(q.pays[k-1]),due=v+fin578(carry.get(q)),p=Math.min(due,left);left-=p;miss+=v-p;
   if(q.d.type==='friend'||q.d.mortgage43)carry.set(q,due-p); /* заём и ипотека: недоплата — в следующий платёж */
  }
  for(const q of bills){
   const v=fin578(q.pays[k-1]);if(m.stop[q.d.id])continue; /* дальше платежей нет — debts27514 ниже */
   const p=Math.min(v,left);left-=p;miss+=v-p;if(!(v>0))continue;
   paid.set(q,fin578(paid.get(q))+p/(ratio578(q.d)||1));
   const b=p+.01<v?(bad.get(q)??fin578(q.d.repayment35.missed))+1:0;bad.set(q,b);
   if(b>=3)m.stop[q.d.id]={t:T+k,paid:paid.get(q)};
  }
  m.miss[k]=miss;
 }
 return m;
}
function stop578(d){const m=Z578.ml,x=m&&typeof base93!=='undefined'&&base93===m.b&&m.stop[d.id];return x&&s.clock.ticks>x.t?x:null;}
const badAt578=d=>Math.max(lastBad578(d),stop578(d)?.t??-Infinity);
if(typeof debts27514==='function'){
 const b=debts27514;
 debts27514=function(...a){
  const D=b.apply(this,a),m=Z578.ml;
  if(m&&Array.isArray(D)&&s.clock.ticks===m.b)for(const q of D){const x=m.stop[q.d.id];if(x){q.pays=q.pays.map((v,i)=>m.b+i+1>x.t?0:v);if(q.last>x.t)q.last=null;}}
  return D;
 };
}
if(typeof lines27514==='function'){
 const b=lines27514,kinds={rent:'rent',food:'food',bills:'basics',pets:'pets',study:'education'};
 lines27514=function(...a){
  const L=b.apply(this,a);
  try{
   const m=Z578.ml;
   if(!m||!L||L.minor||typeof base93==='undefined'||base93!==m.b||Z578.off||typeof busy282!=='undefined'&&busy282>0)return L;
   let v=fin578(m.miss[s.clock.ticks-m.b]);
   for(const l of L.out||[])if(kinds[l.id]){const c=cap40(kinds[l.id]);if(l.v>c+.001)v+=l.id==='study'?l.v:l.v-c;}
   if(v>=.5)L.out.push({id:'limit578',label:T578.limit,v:-v,note:''});
  }catch(e){console.error(e);}
  return L;
 };
}
function fcSel578(){
 if(!inFc578()||!on578())return null;
 const t=s.clock.ticks,cash=at27514Cash;
 let F=Z578.fc;if(!F||F.b!==base93)F=Z578.fc={b:base93,vc:{}};
 const old=F.vc[t];if(old&&Math.abs(old.cash-cash)<.5)return old;
 for(const k of Object.keys(F.vc))if(+k>=t)delete F.vc[k];
 const list=[];
 for(const d of bills578()){
  if(!free578(d))continue;const b=restBal578(d,F,t);if(b<=.01)continue;
  if(offer578(d,t-1)||t-1-badAt578(d)<cfg578.wait)continue;list.push({d,bal:b});
 }
 let free=fin578(cash)-reserve578(),keep=0;
 if(free>0&&list.length){keep=hold578();free=fin578(cash)-keep;}
 const sel=free>0&&list.length?pick578(list,free):[];
 const v={cash,keep,sel:{},sum:0};for(const x of sel){v.sel[x.d.id]=x.units;v.sum+=x.v;}
 F.vc[t]=v;return v;
}
function lines578(L){
 try{
  if(!L||L.minor||!flag578()||Z578.off||typeof in359!=='undefined'&&in359>0)return L;
  if(typeof base93!=='undefined'&&base93!=null&&s.clock.ticks===base93+1){Z578.fc={b:base93,vc:{}};return L;}
  const v=fcSel578();if(v&&v.sum>=.5)L.out.push({id:'fix578',label:T578.line,v:v.sum,note:T578.lineNote});
 }catch(e){console.error(e);}
 return L;
}
if(typeof lifestyleBase282==='object'&&lifestyleBase282&&typeof lifestyleBase282.lines27514==='function'){
 const b=lifestyleBase282.lines27514;
 lifestyleBase282.lines27514=function(...a){return lines578(b.apply(this,a));};
}
// Просроченные счета образа жизни 282 в прогнозе: взысканные в месяц t — с графиком (не в запасе), после — остаток.
if(B578.overdue282)overdue282=function(...a){
 try{
  if(inFc578()&&on578()){
   const t=s.clock.ticks,v=fcSel578(),F=Z578.fc;if(!v||!F)return B578.overdue282.apply(this,a);
   let n=0;
   for(const d of bills578()){if(!(d.balance>.01)||!free578(d)||v.sel[d.id])continue;const b=restBal578(d,F,t);if(b>.01)n+=b*(ratio578(d)||0);}
   return n;
  }
 }catch(e){console.error(e);}
 return B578.overdue282.apply(this,a);
};
// Пометка прогноза: месяц, в который кредитор взыщет (месяц 1 — график уже в «Долгах»).
if(B578.forecast27514)forecast27514=function(...a){
 const out=B578.forecast27514.apply(this,a);
 try{
  const F=Z578.fc;
  if(Array.isArray(out)&&F&&flag578())for(const r of out){const v=r&&F.vc[r.tick];if(v&&v.sum>=.5&&Array.isArray(r.notes))r.notes.push(T578.note.replace('{M}',money(v.sum)));}
 }catch(e){console.error(e);}
 return out;
};
// Проверка 578: остаток к началу месяца прогноз берёт с поправкой на образ жизни 282 (fixes27569: shift282 прошлого
// прохода, до 4 проходов). Решение кредитора зависит от остатка, а образ жизни месяца — от взыскания (оно в строках
// «Уходит»): при обрезанном образе жизни (старые счета в запасе 282) каждый проход исправлял решение одного месяца, и
// к 6–12 месяцу прогноз брал взыскание там, где месяц его не возьмёт (ar, tr: −130 тыс., −31 млн). Пока есть старые
// счета, проходы идут до сходимости (не больше месяцев прогноза + 2) — тем же правилом, что fixes27569.
if(typeof forecast27514==='function'&&typeof fc27569==='object'&&fc27569){
 const fp=forecast27514;
 forecast27514=function(...a){
  let go=false;
  try{go=!fc27569.on&&!Z578.off&&flag578()&&on578()&&bills578().some(d=>d.balance>.01&&free578(d));}catch(e){go=false;}
  if(!go)return fp.apply(this,a);
  const n=Math.max(1,Math.min(24,+a[0]||6));
  let inj={},out=null;
  for(let pass=0;pass<n+2;pass++){
   const st={inj,seen:{}};
   fc27569.on=st;fc27569.passes++;
   try{out=fp.apply(this,a);}finally{fc27569.on=null;}
   if(!Array.isArray(out))return out;
   const next={};let moved=false;
   for(let k=2;k<=out.length;k++){
    const d=+out[k-2]?.shift282||0;
    if(Math.abs(d)>=.5)next[k]=d;
    if(Math.abs((next[k]||0)-(inj[k]||0))>=.5)moved=true;
   }
   if(!moved)break;
   inj=next;
  }
  return out;
 };
}
// Проверка 578: налог за год 266 решается в rollYear (taxYear27597) до решения кредитора — в месяце запас решения
// «целиком или рассрочкой» взыскания следующего месяца не видит. Прогноз (taxFc27597 → need39510 на месяце после дня
// рождения) — так же: без этого в месяц после дня рождения прогноз видел взыскание в запасе и ставил рассрочку, которой
// в месяце не будет.
if(typeof need39510==='function'){
 const nb=need39510;
 need39510=function(...a){Z578.off++;try{return nb.apply(this,a);}finally{Z578.off--;}};
}
// Вклад 294.1 считает запас по строкам «Уходит»: в самом месяце взыскание — платёж по графику (долг, не строка),
// поэтому и в прогнозе запас вклада считается без него.
if(typeof depMonth294==='function'){
 const dm=depMonth294;
 depMonth294=function(L,...a){
  if(L&&Array.isArray(L.out)&&L.out.some(l=>l&&l.id==='fix578'))L={...L,out:L.out.filter(l=>!l||l.id!=='fix578')};
  return dm.call(this,L,...a);
 };
}
// ---------- ход месяца ----------
if(B578.advanceMonth)advanceMonth=function(...a){
 const life=s,T0=s?.clock?.ticks;let r;Z578.adv++;
 try{r=B578.advanceMonth.apply(this,a);}finally{Z578.adv--;}
 // Месяца не было (открыто окно, очередь решений) — кредитор ничего не решает. День рождения ждёт rollYear (налог за год
 // 266): решит он — по деньгам после налога, как прогноз.
 try{if(s===life&&s?.clock&&s.clock.ticks!==T0&&!s.clock.yearDue)end578();}catch(e){console.error(e);}
 return r;
};
if(B578.rollYear)rollYear=function(...a){
 const due=!!s?.clock?.yearDue,r=B578.rollYear.apply(this,a);
 try{if(due&&!s?.clock?.yearDue)end578();}catch(e){console.error(e);}
 return r;
};
// Проверка 578: «Можно начать закрывать старые счета» 61 (checkBills61 — внутри месяца, до решения кредитора в конце
// хода) о счетах, которые кредитор взыщет в конце этого же хода, не приходит: иначе в один месяц и окно «Направить N в счёт
// долга», и запись «Старые счета · взыскание». Окно ждёт решения: взыскал — окна нет, не взыскал (налог, траты месяца) —
// приходит. Счета, которые кредитор не трогает, окно предлагает сразу, как раньше.
function soon578(){
 if(!on578())return false;
 const x=s.clock,m=x.month,y=s.year;
 let cash=fin578(s.cash);
 if((m+1)%12===(s.birthMonth??0))cash-=tax578(0);
 try{x.month=(m+1)%12;if(!x.month)s.year++;return plan578(cash).length>0;}finally{x.month=m;s.year=y;}
}
const bills578cb=typeof checkBills61==='function'?checkBills61:null;
if(bills578cb){
 checkBills61=function(...a){try{if(soon578()){Z578.ask={s,t:s.clock.ticks};return null;}}catch(e){console.error(e);}return bills578cb.apply(this,a);};
}
function end578(){
 const q=Z578.ask,r=decide578();Z578.ask=null;
 if(r||!q||q.s!==s||q.t!==s.clock.ticks||s.dead||!bills578cb)return;
 const n=bills578cb();
 if(n){const life=s;setTimeout(()=>{if(s===life&&liveNotice61(n)&&!$('#modal').open&&!s.pending.length)repayMenu61(n.id);},0);}
}
if(typeof forecast27514==='function'){
 const b=forecast27514;
 forecast27514=function(...a){
  const keep=Z578.ml;Z578.ml=null;
  try{Z578.ml=manual578(Math.max(1,Math.min(24,+a[0]||6)));}catch(e){console.error(e);}
  try{return b.apply(this,a);}finally{Z578.ml=keep;}
 };
}
try{if(typeof recordRules277!=='undefined'&&Array.isArray(recordRules277))recordRules277.unshift(['answer',{fn:'fix578',re:/^Старые счета · взыскание$/}]);}catch(e){console.error(e);}
