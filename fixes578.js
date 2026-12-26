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
function ratio578(d){try{const r=debtRatio(d);return Number.isFinite(r)&&r>0?r:1;}catch(e){return 1;}}
// Можно ли сейчас кредитору взыскивать (герой, а не обстоятельства счёта).
function on578(){
 if(!flag578()||!s||s.dead||!(s.age>=cfg578.age)||!Array.isArray(s.debts)||!s.clock)return false;
 if(s.finance40?.strategy==='manual')return false;
 return true;
}
// Запас, который остаётся после взыскания: месяцы корзины страны.
function reserve578(){try{return Math.max(0,fin578(c().cost))/12*cfg578.reserve;}catch(e){return Infinity;}}
function minPart578(){try{return Math.max(1,fin578(c().cost)/12*cfg578.min);}catch(e){return Infinity;}}
// Последняя просрочка по счёту: начало, новый неоплаченный остаток (history32 added), неполный платёж по графику.
function lastBad578(d){
 let t=fin578(d.started);
 for(const h of d.history32||[])if(fin578(h.added)>.01&&fin578(h.tick)>t)t=fin578(h.tick);
 for(const h of d.repayment35?.history||[])if(h&&h.due!=null&&fin578(h.paid)+.01<fin578(h.due)&&fin578(h.tick)>t)t=fin578(h.tick);
 return t;
}
const bills578=()=>(s.debts||[]).filter(d=>d&&d.type==='bill32').sort((a,b)=>fin578(a.started)-fin578(b.started));
// Жадно, старые первыми: целиком, пока помещается; первый, что не помещается, — частью (если часть не мелкая).
function pick578(list,free){
 const out=[];let left=free;const min=minPart578();
 for(const x of list){
  const r=ratio578(x.d),v=x.bal*r;if(v<.5)continue;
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
  for(const f of ['due359','due385','due412','due535'])if(typeof window[f]==='function')try{add(window[f]());}catch(e){console.error(e);}
  if(typeof window.due484==='function')try{const d=window.due484();if(d)add(d.out);}catch(e){console.error(e);}
 }finally{Z578.off--;}
 return v;
}
// Решение в конце хода (s.clock.ticks — тик покоя T): график на месяц T+1.
function decide578(){
 if(Z578.adv>0||!on578())return null;
 const T=s.clock.ticks;
 // Уже назначенные взыскания следующего месяца (второе решение в тот же покой) — из свободных денег.
 let pend=0;for(const d of bills578()){const p=d.repayment35;if(p&&p.status==='active'&&p.c578!=null&&fin578(p.next)>T)pend+=Math.min(fin578(p.monthly),fin578(p.remaining),fin578(d.balance))*ratio578(d);}
 let free=fin578(s.cash)-reserve578()-pend;if(!(free>0))return null;
 const list=bills578().filter(d=>d.balance>.01&&d.repayment35?.status!=='active'&&T-lastBad578(d)>=cfg578.wait).map(d=>({d,bal:d.balance}));
 if(!list.length)return null;
 if(typeof at27514==='function')free-=fin578(at27514(1,once578));if(!(free>0))return null;
 const sel=pick578(list,free);if(!sel.length)return null;
 let tot=0,part=false;const names=[];
 for(const x of sel){
  const d=x.d;
  if(d.repayment35){d.previousPlans35??=[];d.previousPlans35.push(d.repayment35);}
  d.repayment35={id:'plan578-'+d.id+'-'+T,status:'active',remaining:x.units,monthly:x.units,next:T+1,expectedEnd:T+1,missed:0,history:[],c578:T};
  d.status32='scheduled';tot+=x.v;if(x.part)part=true;
  const n=typeof debtName27514==='function'?debtName27514(d):d.creditor32;if(n&&!names.includes(n))names.push(n);
 }
 const z=s.fix578??={v:1,n:0,sum:0};z.n++;z.t=T;
 // Проверка 578: открытое окно «Можно начать закрывать старые счета» 61 — о тех же счетах: кредитор взял их на себя.
 try{for(const q of s.life61?.notices||[])if(q&&q.type==='bills'&&q.status==='offered'){q.status='auto578';q.closed578=T;}}catch(e){console.error(e);}
 rec578(tot,names,part);
 return {tot,n:sel.length,part};
}
function rec578(tot,names,part){
 const L=names.slice(0,3).join(', ')+(names.length>3?T578.more.replace('{N}',String(names.length-3)):'');
 const text=(part?T578.recPart:T578.recText).replace('{M}',money(tot)).replace('{L}',L)+' '+T578.recKeep;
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
const paid1_578=d=>{const p=d.repayment35;return p&&p.status==='active'&&p.c578!=null&&fin578(p.next)<=base93+1?Math.min(fin578(p.monthly),fin578(p.remaining),fin578(d.balance)):null;};
function restBal578(d,F,t){
 let b=fin578(d.balance);const p1=paid1_578(d);if(p1!=null)b-=p1;
 for(let u=base93+2;u<t;u++){const v=F.vc[u];if(v&&v.sel[d.id])b-=v.sel[d.id];}
 return b;
}
const free578=d=>{const p=d.repayment35;return !(p&&p.status==='active')||paid1_578(d)!=null;};
function fcSel578(){
 if(!inFc578()||!on578())return null;
 const t=s.clock.ticks,cash=at27514Cash;
 let F=Z578.fc;if(!F||F.b!==base93)F=Z578.fc={b:base93,vc:{}};
 const old=F.vc[t];if(old&&Math.abs(old.cash-cash)<.5)return old;
 for(const k of Object.keys(F.vc))if(+k>=t)delete F.vc[k];
 const list=[];
 for(const d of bills578()){
  if(!free578(d))continue;const b=restBal578(d,F,t);if(b<=.01)continue;
  if(t-1-lastBad578(d)<cfg578.wait)continue;list.push({d,bal:b});
 }
 let free=fin578(cash)-reserve578();
 if(free>0&&list.length)free-=once578();
 const sel=free>0&&list.length?pick578(list,free):[];
 const v={cash,sel:{},sum:0};for(const x of sel){v.sel[x.d.id]=x.units;v.sum+=x.v;}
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
   for(const d of bills578()){if(!(d.balance>.01)||!free578(d)||v.sel[d.id])continue;const b=restBal578(d,F,t);if(b>.01)n+=typeof fin282==='function'?fin282(b*ratio578(d)):b*ratio578(d);}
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
 let r;Z578.adv++;
 try{r=B578.advanceMonth.apply(this,a);}finally{Z578.adv--;}
 // День рождения ждёт rollYear (налог за год 266): решит он — по деньгам после налога, как прогноз.
 try{if(!s?.clock?.yearDue)decide578();}catch(e){console.error(e);}
 return r;
};
if(B578.rollYear)rollYear=function(...a){
 const r=B578.rollYear.apply(this,a);
 try{decide578();}catch(e){console.error(e);}
 return r;
};
// Проверка 578: «Можно начать закрывать старые счета» 61 (checkBills61 — внутри месяца, до решения кредитора в конце
// хода) о счетах, которые кредитор взыщет в конце этого же хода или уже взыскивает, не приходит: иначе в один месяц и
// окно «Направить N в счёт долга», и запись «Старые счета · взыскание». Счета, которые кредитор не трогает (нет запаса на
// год расходов), окно предлагает, как раньше: погасить можно и с резервом на месяц.
function soon578(){
 if(!on578())return false;
 const T=s.clock.ticks,B=bills578();
 if(B.some(d=>d.balance>.01&&d.repayment35?.status==='active'&&d.repayment35.c578!=null))return true;
 const list=B.filter(d=>d.balance>.01&&d.repayment35?.status!=='active'&&T-lastBad578(d)>=cfg578.wait).map(d=>({d,bal:d.balance}));
 return !!list.length&&pick578(list,fin578(s.cash)-reserve578()).length>0;
}
if(typeof checkBills61==='function'){
 const cb=checkBills61;
 checkBills61=function(...a){try{if(soon578())return null;}catch(e){console.error(e);}return cb.apply(this,a);};
}
try{if(typeof recordRules277!=='undefined'&&Array.isArray(recordRules277))recordRules277.unshift(['answer',{fn:'fix578',re:/^Старые счета · взыскание$/}]);}catch(e){console.error(e);}
