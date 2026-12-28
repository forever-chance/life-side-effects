'use strict';
// 378 «Вложения и траты» (числа и слова — invest378-data.js; тест — tools/verify378_invest.js).
// Замер 19.12 (report-1912): капитал героя к 75 — медиана 199 месяцев расходов, растёт с 60 до 75 у 35 жизней из 39,
// 74% — деньги на счёте; накопленное ни на что не тратится и никуда не вкладывается. Две дороги:
//  1. Вложения (окно «Вложения»: «Финансы», «Найти действие»): фонд акций и облигации. Цена — одна чистая функция тика
//     price378(вид, страна, тик): ряд за год по зерну мира s.inf294.seed (фонд — инфляция страны 294 + премия +
//     разброс, в год рецессии shocks294 — просадка; облигации — ставка вклада dep294 + надбавка), внутри года — ровно
//     по месяцам. Вложение — единицы (u) и вложенное (b) по виду и стране покупки s.invest378.h['вид|страна']; деньги
//     в валюте страны покупки, после переезда — по курсу fxRate86 на тике. Пополнить — сразу (кнопка), вывести — в
//     следующем месяце по цене того месяца (s.invest378.w), налог 266 страны, где живёте, — только с прибыли и только
//     при выводе. Автопополнение (s.invest378.auto) — строка «Пополнение вложений» в строках образа жизни 282
//     (lifestyleBase282.lines27514: обязательная, 282 тратит меньше), только если к началу месяца на счёте сумма и запас.
//  2. Траты накопленного: с 67 лет, если на счёте и во вложениях больше, чем нужно на keep месяцев, часть излишка в
//     месяц (до until лет) уходит на жизнь — строка «Траты из накоплений» во внешних строках (не обязательная для 282),
//     со счёта и не ниже запаса; пока стоит автопополнение — нет. Большие решения — мыслями 277.1 (источник invest378):
//     деньги лежат, вывести на жизнь, ремонт, поездка мечты, помощь взрослому ребёнку с первым взносом (в его кошелёк —
//     купит прежним путём npcPropertyBuy58), пораньше на пенсию (окно пенсии 283).
// Месяц — внутри lifestyleBase282.monthlyFinance (до образа жизни 282, как возврат долга 344): вывод, пополнение,
// траты — по деньгам к началу месяца (Z378.inM.cash; в прогнозе — at27514Cash) и цене тика: прогноз = факт.
// Банк (quiet282) не видит ни вложений, ни пополнений, ни трат. Наследство — вложения деньгами по стоимости
// (обёртка finalizePlayerEstate58; превью завещания estateNow27582). Настроение от денег 344 — «запас» со вложениями
// (формула прежняя; свои строки в её расчёт не идут). Нуждаемость 283 — со вложениями.
// Под navigator.webdriver без window.__invest378On всё новое выключено. Отрисовка и окна не пишут; случайные числа игры
// не тратятся (хеши u294/z294 по зерну мира, h2752). s.invest378 заводят кнопка и месяц; продолжение 274 его снимает.
// Откат на прежнюю сборку: s.invest378.val — чистая стоимость на последний месяц; fixes27590-q.js в прежней сборке
// продаёт вложения по ней (деньги на счёт).
const B378={};
for(const k of ['advanceMonth','lines27514','forecast27514','monthlyBudget','finalizePlayerEstate58','estateNow27582','transformLife274',
 'financeBuild2734','financeOpts2734','actionCatalog24','candidateList2771','still2771','acts2771','moodMoney344','needy283','profileVitals188','snap277','money277','povp298','have314'])
 B378[k]=typeof window[k]==='function'?window[k]:null;
const C378=invest378Cfg,T378=invest378T;
// Память страницы (не в сохранении): ход месяца, рекурсия строк, ряды цен, вид в окне.
const Z378={inM:null,quiet:0,ser:{},kind:'fund',busy:0,held:null,ex:0};

function on378(){try{return !(typeof navigator!=='undefined'&&navigator.webdriver)||!!window.__invest378On;}catch(e){return true;}}
function fin378(v,d=0){v=Number(v);return Number.isFinite(v)?v:d;}
function t378(){return s?.clock?.ticks??0;}
function adult378(){return !!(s&&!s.dead&&s.age>=18&&s.clock);}
function E378(){return Math.max(1,fin378(typeof c==='function'&&countries[s.country]?c().cost:0)/12);}
function rd378(){return s?.invest378||null;}
function st378(){const z=s.invest378??={v:378,h:{},w:[],auto:null,n:0};z.h??={};z.w??=[];if(z.gone)delete z.gone;return z;}
function money378(v){return typeof money==='function'?money(v):String(Math.round(v));}
function pct378(x){x=fin378(x);return (x>0?'+':x<0?'−':'')+String(Math.round(Math.abs(x)*10)/10).replace('.',',')+'%';}
function nice378(v){v=fin378(v);if(v<=0)return 0;const p=Math.pow(10,Math.max(0,Math.floor(Math.log10(v))-1));return Math.max(1,Math.round(v/p)*p);}
function fill378(text,o={},g){
 return String(text||'').replace(/\{([A-Z])\}/g,(m,k)=>o[k]==null?m:String(o[k]))
  .replace(/\{([^{}|]*)\|([^{}|]*)\}/g,(m,a,b)=>g==='f'?b:a)
  .replace(/\[([^\[\]|]*)\|([^\[\]|]*)\]/g,(m,a,b)=>s?.gender==='f'?b:a);
}
function kname378(k){return T378.kinds[k]?.name||k;}
function rec378(title,text){const head=s.log?.[0];log(title,text,'Деньги',true);return s.log?.[0]!==head;}
function calm378(fn){return typeof calm282==='function'?calm282(fn):fn();}
function inQuiet282(){return typeof quiet282!=='undefined'&&quiet282>0;}

// ---------- календарь: какой месяц спишет тик t ----------
// В ходе месяца (тик уже прибавлен, месяц прежний) — по снимку начала хода; в прогнозе — по покою rest294 (at27514);
// в покое — тик T списал прошлый месяц, тик T+1 спишет нынешний.
function ref378(){
 const I=Z378.inM;
 if(I&&I.s===s)return I;
 if(typeof rest294!=='undefined'&&rest294)return {T:rest294.T,y:rest294.y,m:rest294.m};
 return {T:s.clock.ticks,y:s.year,m:s.clock.month};
}
function cal378(t){const r=ref378(),n=r.m+(t-r.T-1);return {y:r.y+Math.floor(n/12),m:((n%12)+12)%12};}

// ---------- цены ----------
function u378(k){return typeof u294==='function'?u294(k):.5;}
function z378(k){return typeof z294==='function'?z294(k):0;}
function infl378(){try{return !(typeof off294==='function'&&off294())&&!!(typeof state294==='function'&&state294());}catch(e){return false;}}
// Доходность вида за год, % (чистая): ряд на годы C378.years, кэш по зерну мира, правилам 294.2/294.3, стране и виду.
function ser378(k,cc){
 const st=typeof state294==='function'?state294():null,inf=infl378();
 const key=(st?st.seed+'|'+st.b2942+'|'+st.b2943+'|'+st.b429/* 429 */+'|'+st.b566+'|'+JSON.stringify(typeof s!=='undefined'&&s&&s.news333?s.news333.runs:null)/* 566: и «Будущее» 333 — по нему год перехода на евро */:'-')+'|'+cc+'|'+k+'|'+(inf?1:0);
 if(Z378.ser[key])return Z378.ser[key];
 const [Y0,Y1]=C378.years,N=Y1-Y0+1,R=new Float64Array(N),A=new Float64Array(N+1),K=C378.kinds[k]||C378.kinds.bond;
 const seed=st?String(st.seed):'378';
 const S=inf&&typeof rawSer294==='function'?rawSer294(null,cc):null;
 const d=typeof inflation294Data!=='undefined'?inflation294Data[cc]:null;
 for(let i=0;i<N;i++){
  const Y=Y0+i,j=Y-2022,inS=!!S&&j>=0&&j<S.pi.length;
  let pi=0;
  if(inf)pi=inS?S.pi[j]:S&&j>=0?S.pi[S.pi.length-1]:fin378(d?.mu,2);
  let r;
  if(k==='fund'){
   r=pi+K.prem+K.sd*z378(seed+'|'+cc+'|378f|'+Y);
   // Рецессия: в годы сценария 294 — его шоки, в известные 2022–2025 — нет, за краями — по хешу.
   const crash=inS&&Y>2025?S.shocks.some(x=>x.y===Y&&x.kind==='recession'):inS?false:u378(seed+'|'+cc+'|378c|'+Y)<K.crashP;
   if(crash)r+=K.crash;
  }else{
   const base=inf?fin378(typeof dep294==='function'?dep294(cc,Y):0):K.real;
   r=base+K.extra+K.sd*z378(seed+'|'+cc+'|378b|'+Y);
  }
  R[i]=Math.max(K.floor,r);
 }
 A[0]=1;for(let i=0;i<N;i++)A[i+1]=A[i]*(1+R[i]/100);
 const out={Y0,N,R,A};
 if(Object.keys(Z378.ser).length>400)Z378.ser={};
 Z378.ser[key]=out;
 return out;
}
// Цена вида в деньгах страны cc после месяца, который списывает тик t.
function priceAt378(k,cc,y,m){
 const S=ser378(k,cc),i=Math.max(0,Math.min(S.N-1,y-S.Y0));
 return S.A[i]*Math.pow(1+S.R[i]/100,(m+1)/12);
}
function price378(k,cc,t){const d=cal378(t);return priceAt378(k,cc,d.y,d.m);}
// Доходность вида за год Y, % (для окна).
function yearRet378(k,cc,Y){const S=ser378(k,cc),i=Y-S.Y0;return i>=0&&i<S.N?S.R[i]:0;}

// ---------- вложения ----------
function hkey378(k,cc){return k+'|'+cc;}
function fx378(a,b){return a===b?1:fin378(typeof fxRate86==='function'?fxRate86(a,b):1,1);}
// Вывод исполняется в тик max(w.t, ближайший месяц): заявка, пропустившая месяц (откат), — в ближайший.
function eff378(w){return Math.max(fin378(w.t),ref378().T+1);}
function hold378(){
 const z=rd378(),out=z?Object.values(z.h||{}).filter(h=>h&&fin378(h.u)>0):[];
 /* 378: в прогнозе — и вид, который ещё только купят автопополнением (единицы — в Z378.fc.bought) */
 const F=fcOn378();
 if(F&&F.bought)for(const j in F.bought)for(const key in F.bought[j])if(!out.some(h=>hkey378(h.k,h.cc)===key)){const [k,cc]=key.split('|');out.push({k,cc,u:0,b:0,fc:1});}
 return out;
}
// Сколько единиц ещё можно вывести: без тех, что уже в заявках.
function availU378(h){let u=fin378(h.u);for(const w of rd378()?.w||[])if(w.k===h.k&&w.cc===h.cc)u-=fin378(w.u);return Math.max(0,u);}
// Прогноз: продажи «на жизнь» в прошлых месяцах прогноза (Z378.fc.sold[тик][ключ] — единицы), чтобы следующий месяц
// видел вложения без них. Месяцы прогноза считаются по порядку; пересчёт месяца t снимает записи после t.
function fcOn378(){const F=Z378.fc;return F&&F.s===s&&F.T===ref378().T?F:null;}
function soldBefore378(key,t){const F=fcOn378();if(!F)return 0;let u=0;for(const j in F.sold)if(+j<t)u+=fin378(F.sold[j][key]);return u;}
// Прогноз: купленное автопополнением в прошлых месяцах прогноза (Z378.fc.bought[тик][ключ] = {u, b}).
function boughtBefore378(key,t){const F=fcOn378(),r={u:0,b:0};if(!F||!F.bought)return r;for(const j in F.bought)if(+j<t&&F.bought[j][key]){r.u+=fin378(F.bought[j][key].u);r.b+=fin378(F.bought[j][key].b);}return r;}
function units378(h,t,withW){
 const key=hkey378(h.k,h.cc);
 let u=fin378(h.u)-soldBefore378(key,t)+boughtBefore378(key,t).u;
 for(const w of rd378()?.w||[])if(w.k===h.k&&w.cc===h.cc&&(withW?eff378(w)<=t:eff378(w)<t))u-=fin378(w.u);
 return Math.max(0,u);
}
// Стоимость вложений на тике t в деньгах страны cc (по умолчанию — где вы живёте), без налога. kind — только этот вид.
function value378(t=t378(),cc=s.country,kind){
 let v=0;
 for(const h of hold378()){if(kind&&h.k!==kind)continue;const u=units378(h,t);if(u>0)v+=u*price378(h.k,h.cc,t)*fx378(h.cc,cc);}
 return v;
}
function basis378(kind){let b=0;for(const h of hold378())if(!kind||h.k===kind)b+=fin378(h.b)*fx378(h.cc,s.country);return b;}
// 388: «налог с прибыли …» — только где налог есть (в ОАЭ его нет).
function tx378(t){return taxRate378()>0?t:String(t).replace(/[;,]\s*налог с прибыли[^;]*$/,'');}
function taxRate378(){return fin378(typeof taxRate266==='function'?taxRate266(s.country):.13);}
// Сколько придёт по заявке w (в деньгах страны, где вы живёте): по цене её месяца, налог — с прибыли.
function wNet378(w){
 const h=rd378()?.h?.[hkey378(w.k,w.cc)];
 if(!h||!(fin378(h.u)>0))return {gross:0,tax:0,net:0,basis:0,u:0};
 const u=Math.min(fin378(w.u),fin378(h.u)),t=eff378(w),k=fx378(w.cc,s.country);
 const gross=u*price378(w.k,w.cc,t),basis=fin378(h.b)*u/fin378(h.u,1),tax=Math.max(0,gross-basis)*taxRate378();
 return {gross:gross*k,tax:tax*k,net:(gross-tax)*k,basis,u};
}
// Чистая стоимость «продать всё» сейчас (для отката и экрана).
function liq378(t=t378()){
 let v=0;
 for(const h of hold378()){const g=fin378(h.u)*price378(h.k,h.cc,t),tax=Math.max(0,g-fin378(h.b))*taxRate378();v+=(g-tax)*fx378(h.cc,s.country);}
 return v;
}

// ---------- деньги к началу месяца ----------
function cashStart378(){const v=cashRaw378();return typeof left578==='function'?left578(v):v;} /* 578: без денег под старый долг и запас на год */
function cashRaw378(){
 if(typeof at27514Cash!=='undefined'&&Number.isFinite(at27514Cash))return at27514Cash;
 const I=Z378.inM;
 if(I&&I.s===s&&t378()===I.T+1&&Number.isFinite(I.cash))return I.cash;
 return fin378(s.cash);
}
// Автопополнение на текущем тике: страна та же, к началу месяца на счёте сумма и запас.
function autoFull378(){
 const a=rd378()?.auto;
 if(!a||!adult378()||a.cc!==s.country)return 0;
 const t=t378();if(t<=fin378(a.t0)||a.paid===t)return 0;
 if(typeof pause578==='function'&&pause578())return 0; /* 578: пока не закрыт старый долг — на паузе, настройка остаётся */
 /* 577: деньги, что в этом месяце уйдут по долгам, в автопополнение не идут (счёт не уходит в минус) */
 const debt=typeof lab577==='function'&&lab577()&&typeof debtPay282==='function'?debtPay282():0;
 return cashStart378()-debt>=a.amt+C378.autoReserve*E378()?a.amt:0;
}
// Траты из накоплений на этом тике по всему капиталу (без оглядки, откуда взять): ex — сверх keep месяцев корзины (и не
// меньше годового резерва с платежами по долгам, 577).
function want378(){
 const S=C378.spend;
 if(!spendOn378()||s.age<S.age)return 0;
 const E=E378(),G=typeof guard577==='function'?guard577():{owed:0,loans:0};
 const ex=Math.min(cashStart378(),cashRaw378()-G.owed)+value378(t378())-Math.max(S.keep*E,S.reserve*E+G.loans);
 if(!(ex>0))return 0;
 // Как аннуитет: излишек с ожидаемой реальной доходностью r уходит ровными суммами до until лет.
 const n=Math.max(S.minYears,S.until-s.age),a=S.r>0?S.r/(1-Math.pow(1+S.r,-n)):1/n,v=S.share*ex*a/12;
 return v>=.5?v:0;
}
/* 577: дополнительные траты берутся из денег автопополнения — оно меньше ровно на их сумму (настройка остаётся): в один
   месяц не вкладываем то, что тратим. Сумма месяца — по его началу (Z378.held): продажи и выводы внутри месяца её не
   меняют. */
function extra378(){
 if(!(typeof lab577==='function'&&lab577())||!adult378()||Z378.ex)return 0;
 const H=Z378.held;
 if(H&&H.s===s&&H.t===t378())return H.v;
 Z378.ex=1;
 try{const w=want378();return w>0&&typeof split577==='function'?split577(w,cap378()).total:w;}finally{Z378.ex=0;}
}
function cap378(){return C378.spend.moodMin*E378();}
function autoDue378(){
 const full=autoFull378();if(!full)return 0;
 const v=full-extra378();
 return v>=.5?v:0;
}
function outDue378(){let v=0;const t=t378();for(const w of rd378()?.w||[])if(eff378(w)===t)v+=wNet378(w).net;return v;}
// Траты из накоплений и пополнение счёта на текущем тике (чистая; в прогнозе пишет только память Z378.fc):
//  • траты (с spend.age лет, если счёт + вложения больше keep месяцев корзины): want — share излишка, разложенного до
//    until лет; со счёта — не ниже запаса reserve (cash), остальное — продажей вложений;
//  • на счёте к началу месяца меньше refill.lo месяцев корзины, а вложения есть — продаётся столько, чтобы стало refill.to
//    (не уходить в долги, имея вложения; в любом возрасте).
// Продажи — по цене месяца, сначала облигации, налог — с прибыли. v — сколько уходит на жизнь, net — сколько пришло от
// продаж; деньги на счёте меняются на net − v.
function spendOn378(){return rd378()?.spend!==false;}
function spendPlan378(){
 const none={v:0,cash:0,net:0,tax:0,sells:[],fill:0,kids:[]};
 if(!adult378())return none;
 const t=t378(),z=rd378();
 if(z?.ddT===t)return none;
 const S=C378.spend,E=E378(),cash=cashStart378(),raw=cashRaw378(),pv=value378(t);
 /* 577: owed — уже причитается другим (просрочки, недоимка), short — чего доход месяца не покроет (долги, обязательное) */
 const H=typeof held577==='function'?held577():{owed:0,short:0};
 /* 577: автопополнение трат не отменяет — само меньше на их сумму (autoDue378); без 577 — как раньше: стоит пополнение, не тратим */
 let want=z?.auto&&!(typeof lab577==='function'&&lab577())?0:want378();
 /* 577: есть взрослые дети — себе не больше 70% бюджета, детям до 30% и не больше нужного; невыданное не тратится */
 const K=want>0&&typeof split577==='function'&&lab577()?split577(want,cap378()):null;
 if(K)want=K.total;
 /* 577: часть трат, на которую уменьшено автопополнение, — из его денег (со счёта и так ушли бы); остальное — как было */
 const own=K?Math.min(want,autoFull378()):0;
 const fromCash=own+Math.min(want-own,Math.max(0,Math.min(cash,raw-H.owed-H.short)-S.reserve*E-(H.loans||0)-own)); /* 577: занятое этим месяцем и платежи на год вперёд — из вложений */
 const R=C378.refill,fill=pv>0&&raw<R.lo*E?R.to*E-raw:0;
 let rest=want-fromCash+fill,net=0,tax=0;const sells=[];
 if(rest>.01&&pv>0){
  const rate=taxRate378(),list=hold378().slice().sort((a,b)=>(a.k==='bond'?0:1)-(b.k==='bond'?0:1)||(a.cc<b.cc?-1:a.cc>b.cc?1:0));
  for(const h of list){
   if(rest<=.01)break;
   const u=units378(h,t,true);if(!(u>0))continue;
   const P=price378(h.k,h.cc,t),fx=fx378(h.cc,s.country),bb=boughtBefore378(hkey378(h.k,h.cc),t),uu0=fin378(h.u)+bb.u,avg=uu0>0?(fin378(h.b)+bb.b)/uu0:0,tx=Math.max(0,P-avg)*rate,per=(P-tx)*fx;
   if(!(per>0))continue;
   const uu=Math.min(u,rest/per),n=uu*per;
   sells.push({key:hkey378(h.k,h.cc),u:uu,net:n,tax:tx*fx*uu,b:avg*uu});net+=n;tax+=tx*fx*uu;rest-=n;
  }
 }
 const F=fcOn378();
 if(F){const m={};for(const x of sells)m[x.key]=fin378(m[x.key])+x.u;F.sold[t]=m;for(const j in F.sold)if(+j>t)delete F.sold[j];}
 const v=fromCash+Math.min(want-fromCash,net);
 /* не хватило и вложений — себе и детям поровну меньше */
 const part=K&&want>0?Math.max(0,Math.min(1,v/want)):0,kids=part>0&&v>=.5?K.kids.map(k=>({...k,v:k.v*part,add:k.add*part})):[];
 if(K)note577(kids);
 if(!(v>=.5)&&!(net>=.5))return none;
 return {kids,v:v>=.5?v:0,cash:fromCash,net,tax,sells,fill:Math.max(0,net-(v-fromCash))};
}
function spendDue378(){return spendPlan378().v;}

// ---------- строки ----------
function innerLines378(L){
 try{
  if(!L||L.minor||!Array.isArray(L.out)||!on378()||Z378.quiet||!adult378())return L;
  const v=autoDue378(),F=fcOn378();
  if(F){
   const t=t378(),a=rd378()?.auto;F.bought??={};
   for(const j in F.bought)if(+j>=t)delete F.bought[j];
   if(v>=.5&&a)F.bought[t]={[hkey378(a.k,s.country)]:{u:v/price378(a.k,s.country,t),b:v}};
  }
  /* 577: образ жизни 282 видит настроенное пополнение целиком — иначе освободившееся тратами он потратил бы второй раз;
     до суммы месяца (due) строку уменьшает outerLines378 */
  const full=autoFull378();
  if(full>=.5)L.out.push({id:'invest378',label:fill378(T378.line.put,{K:kname378(rd378().auto.k)}),v:full,due:v,note:T378.line.putNote});
 }catch(e){console.error(e);}
 return L;
}
function outerLines378(L){
 try{
  if(!L||L.minor||!Array.isArray(L.out)||!on378()||Z378.quiet||!adult378())return L;
  const i=L.out.findIndex(l=>l.id==='invest378');
  if(i>=0){const l=L.out[i];if(l.due>=.5)l.v=l.due;else L.out.splice(i,1);}
  const t=t378();
  for(const w of rd378()?.w||[]){
   if(eff378(w)!==t)continue;
   const r=wNet378(w);
   if(r.net>=.5)L.inc.push({id:'invest378w',label:fill378(T378.line.out,{K:kname378(w.k)}),v:r.net,note:tx378(fill378(T378.line.outNote,{N:money378(r.tax)}))});
  }
  const sp=spendPlan378();
  const self=sp.v-sp.kids.reduce((n,k)=>n+k.v,0);
  if(self>=.5)L.out.push({id:'spend378',label:T378.line.spend,v:self,note:fill378(T378.line.spendNote,{Y:years(Math.round(C378.spend.keep/12))})});
  if(sp.kids.length)kidLines577(L,sp.kids);
  if(sp.net>=.5)L.inc.push({id:'spend378s',label:T378.line.sell,v:sp.net,note:tx378(fill378(sp.fill>=.5?T378.line.fillNote:T378.line.sellNote,{N:money378(sp.tax)}))});
 }catch(e){console.error(e);}
 return L;
}
if(typeof lifestyleBase282==='object'&&lifestyleBase282&&typeof lifestyleBase282.lines27514==='function'){
 const b=lifestyleBase282.lines27514;
 lifestyleBase282.lines27514=function(...a){return innerLines378(b.apply(this,a));};
}else if(B378.lines27514){const b=B378.lines27514;lines27514=function(...a){return innerLines378(b.apply(this,a));};}
{const b=lines27514;lines27514=function(...a){return outerLines378(b.apply(this,a));};}

// ---------- месяц ----------
// Внутри lifestyleBase282.monthlyFinance — после месяца, до образа жизни 282: суммы — по деньгам к началу месяца.
// Деньги, что приходят в этом месяце: вывод по заявкам и продажи. 577: они зачисляются до платежей месяца (как в
// прогнозе) — раньше приходили после, и при пустом счёте счета и кредит недоплачивались, хотя вложения были.
function come378(){
 if(!on378()||!adult378())return null;
 const z=rd378(),t=t378();
 Z378.held=null;Z378.held={s,t,v:extra378()};
 const sp=spendPlan378(),put=autoDue378();
 // 1. Вывод по заявкам.
 if(z)for(const w of [...z.w]){
  if(eff378(w)>t)continue;
  const r=wNet378(w),h=z.h[hkey378(w.k,w.cc)];
  z.w=z.w.filter(x=>x!==w);
  if(!h||!(r.u>0))continue;
  const cut=r.u/fin378(h.u,1);
  h.u=fin378(h.u)-r.u;h.b=fin378(h.b)*(1-cut);
  if(!(h.u>1e-12)){delete z.h[hkey378(w.k,w.cc)];}
  /* 378: перевод из вложений на счёт — не доход года (итоги 277 видят капитал целиком) */
  if(r.net>0){s.cash+=r.net;if(Number.isFinite(s.clock.receiptFinance))s.clock.receiptFinance+=r.net;}
  z.tax=fin378(z.tax)+r.tax;z.got=fin378(z.got)+r.net;
  rec378(fill378(T378.rec.done,{K:kname378(w.k)}),fill378(T378.rec.doneText,{S:money378(r.net),X:r.tax>=1?fill378(T378.rec.doneTax,{N:money378(r.tax)}):''}));
 }
 // 2. Продажи на жизнь и пополнение счёта.
 if(sp.v>=.5||sp.net>=.5){
  const y=st378();
  y.ddT=t;
  for(const x of sp.sells){const h=y.h[x.key];if(!h)continue;h.u=fin378(h.u)-x.u;h.b=Math.max(0,fin378(h.b)-x.b);if(!(h.u>1e-12))delete y.h[x.key];}
  if(sp.net>0){s.cash+=sp.net;if(Number.isFinite(s.clock.receiptFinance))s.clock.receiptFinance+=sp.net;y.tax=fin378(y.tax)+sp.tax;y.sold=fin378(y.sold)+sp.net;}
  /* 378: пополнение счёта продажей — запись раз в год */
  if(sp.fill>=.5&&y.fillY!==s.year&&rec378(T378.rec.fill,fill378(T378.rec.fillText,{S:money378(sp.net),N:money378(sp.tax)})))y.fillY=s.year;
 }
 return {sp,put};
}
// Расходы — после платежей месяца.
function month378(plan){
 if(!plan||!on378()||!adult378())return;
 const {sp,put}=plan,z=rd378(),t=t378();
 // 3. Автопополнение — по цене этого месяца.
 if(put>=.5){
  const a=z.auto,h=z.h[hkey378(a.k,s.country)]??={k:a.k,cc:s.country,u:0,b:0};
  h.u+=put/price378(a.k,s.country,t);h.b+=put;a.paid=t;z.put=fin378(z.put)+put;
  s.cash-=put;if(Number.isFinite(s.clock.receiptFinance))s.clock.receiptFinance-=put;
 }
 // 4. Траты из накоплений.
 if(sp.v>=.5||sp.net>=.5){
  /* 577: детям уходит только то, что им дано на деле */
  const planned=sp.kids.reduce((n,k)=>n+k.v,0),out=sp.v-planned+(sp.kids.length?give577(sp.kids,1):0);
  const y=st378(),first=y.ddSaid==null&&out>=.5;
  y.dd=fin378(y.dd)+out;
  s.cash-=out;s.clock.spent=fin378(s.clock.spent)+out;if(Number.isFinite(s.clock.receiptFinance))s.clock.receiptFinance-=out;
  if(out>=C378.spend.moodMin*E378()-1e-6)s.mood=typeof clamp==='function'?clamp(s.mood+C378.spend.mood):s.mood+C378.spend.mood;
  if(first){y.ddSaid=t;rec378(T378.rec.spend,fill378(T378.rec.spendText,{A:years(s.age),Y:years(Math.round(C378.spend.keep/12)),S:money378(out)}));}
 }
}
if(typeof lifestyleBase282==='object'&&lifestyleBase282&&typeof lifestyleBase282.monthlyFinance==='function'){
 const b=lifestyleBase282.monthlyFinance;
 lifestyleBase282.monthlyFinance=function(...a){
  let plan=null;
  try{if(s&&!s.dead)plan=come378();}catch(e){console.error(e);}
  const out=b.apply(this,a);
  try{if(s&&!s.dead)month378(plan);}catch(e){console.error(e);}finally{Z378.held=null;}
  return out;
 };
}
// После хода: переезд в другую страну останавливает автопополнение; стоимость для отката.
function after378(){
 const z=rd378();if(!z||!s||s.dead)return;
 if(z.auto&&z.auto.cc!==s.country){z.auto=null;rec378(T378.rec.autoAbroad,T378.rec.autoAbroadText);}
 val378(z);
}
function val378(z){
 try{z.val={v:Math.round(liq378()*100)/100,cc:s.country,t:t378()};if(!(z.val.v>0)&&!z.w.length)delete z.val;}catch(e){console.error(e);}
}
if(B378.advanceMonth)advanceMonth=function(...a){
 const keep=Z378.inM,go=!!(s&&!s.dead&&s.clock);
 if(go)Z378.inM={s,T:s.clock.ticks,y:s.year,m:s.clock.month,cash:s.cash};
 try{return B378.advanceMonth.apply(this,a);}
 finally{Z378.inM=keep;if(go&&on378())try{after378();}catch(e){console.error(e);}}
};

// ---------- прогноз и monthlyBudget ----------
if(B378.forecast27514)forecast27514=function(n=6,...rest){
 const keep=Z378.fc;
 if(s&&s.clock&&!Z378.inM)Z378.fc={s,T:s.clock.ticks,sold:{},bought:{}};
 try{return notes378(B378.forecast27514.call(this,n,...rest));}finally{Z378.fc=keep;}
};
function notes378(out){
 try{
  if(on378()&&adult378()&&Array.isArray(out)&&(rd378()?.w?.length||spendOn378())){
   let said=rd378()?.ddSaid!=null;
   let prev=fin378(s.cash);
   for(const row of out){
    const r=at27514(row.k,()=>({o:outDue378(),sp:spendDue378()}),row.k>1?prev:undefined);prev=fin378(row.cash,prev);
    if(r.o>=.5&&Array.isArray(row.notes))row.notes.push(fill378(T378.note.out,{S:money378(r.o)}));
    if(!said&&r.sp>=.5&&Array.isArray(row.notes)){row.notes.push(T378.note.spend);said=true;}
   }
  }
 }catch(e){console.error(e);}
 return out;
}
if(B378.monthlyBudget)monthlyBudget=function(...a){
 const b=B378.monthlyBudget.apply(this,a);
 try{
  if(b&&on378()&&adult378()&&!inQuiet282()&&!Z378.inM&&typeof at27514==='function'){
   const r=at27514(1,()=>{const p=spendPlan378();return {put:autoDue378(),o:outDue378()+p.net,sp:p.v};});
   const cost=r.put+r.sp;
   if(cost>=.5){b.cost=fin378(b.cost)+cost;if(Number.isFinite(b.free))b.free-=cost;}
   if(r.o>=.5){b.income=fin378(b.income)+r.o;if(Number.isFinite(b.free))b.free+=r.o;}
   b.invest378=r;
  }
 }catch(e){console.error(e);}
 return b;
};

// ---------- кнопки ----------
function put378(k,v){
 v=fin378(v);if(!on378()||!adult378()||!(v>0)||fin378(s.cash)<v||!C378.kinds[k])return false;
 const z=st378(),t=t378(),h=z.h[hkey378(k,s.country)]??={k,cc:s.country,u:0,b:0};
 h.u+=v/price378(k,s.country,t);h.b+=v;s.cash-=v;z.n++;
 rec378(fill378(T378.rec.put,{K:kname378(k)}),fill378(T378.rec.putText,{S:money378(v),K:kname378(k),L:money378(s.cash)}));
 val378(z);try{save();}catch(e){}
 return true;
}
// Заявка на вывод доли fr вида k (по всем странам покупки): придёт в следующем месяце.
function out378(k,fr){
 if(!on378()||!adult378())return false;
 const z=rd378();if(!z)return false;
 const t=t378(),list=hold378().filter(h=>h.k===k);if(!list.length)return false;
 let est=0;
 for(const h of list){
  const left=availU378(h);if(!(left>1e-12))continue;
  const u=fr>=1?left:left*fr,w={k,cc:h.cc,u,t:t+1};
  z.w.push(w);est+=wNet378(w).net;
 }
 rec378(fill378(T378.rec.out,{K:kname378(k)}),fill378(T378.rec.outText,{S:money378(est)}));
 val378(z);try{save();}catch(e){}
 return true;
}
function setAuto378(k,v){
 if(!on378()||!adult378())return false;
 const z=st378();
 if(!(v>0)){if(!z.auto)return false;z.auto=null;rec378(T378.rec.autoStop,T378.rec.autoStopText);try{save();}catch(e){}return true;}
 z.auto={k,amt:v,cc:s.country,t0:t378(),paid:null};
 rec378(fill378(T378.rec.auto,{K:kname378(k)}),fill378(T378.rec.autoText,{S:money378(v),K:kname378(k)}));
 try{save();}catch(e){}
 return true;
}
function setSpend378(on){if(!on378()||!s)return false;const z=st378();if(on)delete z.spend;else z.spend=false;rec378(on?T378.rec.spendOn:T378.rec.spendOff,on?T378.rec.spendOnText:T378.rec.spendOffText);try{save();}catch(e){}return true;}

// ---------- окно «Вложения» ----------
function rowsInvest378(){
 const T=T378,rows=[],t=t378(),total=value378(t);
 rows.push({label:T.rowNow,value:total>=1?money378(total):T.rowNone});
 for(const k of C378.order){
  const v=value378(t,s.country,k);if(!(v>=1))continue;
  const b=basis378(k);
  rows.push({label:fill378(T.rowKind,{K:kname378(k)}),value:fill378(T.rowKindV,{S:money378(v),G:b>0?pct378((v/b-1)*100):'—'})});
 }
 for(const w of rd378()?.w||[])rows.push({label:T.rowWait,value:fill378(T.rowWaitV,{S:money378(wNet378(w).net),K:T.kinds[w.k]?.short||w.k})});
 const a=rd378()?.auto;
 const hold=typeof guard578==='function'?guard578():null; /* 578 */
 /* 577: сколько уйдёт в следующем месяце — вместе с тем, на сколько пополнение уменьшат дополнительные траты */
 if(a){
  const nx=typeof at27514==='function'?at27514(1,()=>({full:autoFull378(),put:autoDue378()})):null,less=!!(nx&&nx.full&&nx.put<nx.full);
  rows.push({label:T.rowAuto,value:fill378(hold?T578.autoRow:less?nx.put?T.rowAutoCut:T.rowAutoHeld:cashStart378()>=a.amt+C378.autoReserve*E378()?T.rowAutoV:T.rowAutoSkip,{S:money378(less&&nx.put?nx.put:a.amt),K:T.kinds[a.k]?.short||a.k})});
 }
 const Y=s.year-1;
 rows.push({label:T.rowLast,value:fill378(T.rowLastV,{F:pct378(yearRet378('fund',s.country,Y)),B:pct378(yearRet378('bond',s.country,Y))})});
 rows.push({label:T.rowTax,value:fill378(T.rowTaxV,{R:Math.round(taxRate378()*100)+'%'})});
 const S=C378.spend,spOn=spendOn378();
 let note='';
 if(spOn&&s.age>=18){const v=typeof at27514!=='function'?0:at27514(1,()=>s.age>=S.age?spendDue378():typeof plan577==='function'?plan577().v:0);if(v>=.5)note=fill378(T.rowSpendNow,{S:money378(v)});}
 rows.push({label:T.rowSpend,value:spOn?fill378(T.rowSpendOn,{A:S.age,Y:years(Math.round(S.keep/12))}):T.rowSpendOff,note});
 return rows;
}
function investMenu378(){
 if(!s||!on378())return;
 const T=T378,k=C378.kinds[Z378.kind]?Z378.kind:'fund',E=E378(),cash=fin378(s.cash),young=s.age<18?T.whyAge:'',t=t378();
 const opts=[{label:fill378(T.kindSet,{K:kname378(k)}),hint:T.kindHint,keep:true,fn:()=>{const o=C378.order,i=o.indexOf(k);Z378.kind=o[(i+1)%o.length];investMenu378();}}];
 const main=[];
 for(const m of C378.put){
  const v=nice378(E*m),why=young||(cash<v?fill378(T.putWhy,{S:money378(cash)}):'');
  const label=fill378(T.put,{S:money378(v)});
  opts.push({label,disabled:!!why,why,hint:why||fill378(cash-v<C378.refill.lo*E?T.putLow:T.putHint,{K:T.kinds[k].risk,L:money378(cash-v),M:C378.refill.lo}),fn:()=>{put378(k,v);investMenu378();}});
  if(m===C378.put[1])main.push(label);
 }
 const g=!young&&typeof guard578==='function'?guard578():null,gt=g?{D:money378(g.d),G:money378(g.keep)}:null; /* 578: старый долг и запас на год — не во вложения */
 {const v=Math.floor(cash-Math.max(C378.keepPut*E,g?g.keep:0)),why=young||(v<E?g?fill378(T578.putWhy,gt):fill378(T.putWhyAll,{M:C378.keepPut}):'');
  opts.push({label:fill378(T.putAll,{S:money378(Math.max(0,v))}),disabled:!!why,why,hint:why||fill378(T.putHint,{K:T.kinds[k].risk,L:money378(cash-Math.max(0,v))})+(g?'. '+fill378(T578.putHint,gt):''),fn:()=>{put378(k,v);investMenu378();}});}
 const hv=hold378().filter(h=>h.k===k).reduce((n,h)=>n+availU378(h)*price378(h.k,h.cc,t)*fx378(h.cc,s.country),0);
 /* 378: база — только тех единиц, что ещё не в заявках (налог в подсказке — по уже поданной заявке не считается дважды) */
 const hb=hold378().filter(h=>h.k===k).reduce((n,h)=>n+(fin378(h.u)>0?fin378(h.b)*availU378(h)/fin378(h.u):0)*fx378(h.cc,s.country),0);
 for(const fr of C378.out){
  const why=young||(hv>=1?'':fill378(T.outWhy,{K:kname378(k)}));
  const v=hv*fr,label=fr>=1?fill378(T.outAll,{S:money378(v)}):fill378(T.out,{F:T.outFr[String(fr)]||'',S:money378(v)});
  opts.push({label,disabled:!!why,why,hint:why||tx378(fill378(T.outHint,{N:money378(Math.max(0,(v-hb*fr)*taxRate378()))})),fn:()=>{out378(k,fr);investMenu378();}});
 }
 const a=rd378()?.auto;
 for(const m of C378.auto){
  const v=nice378(E*m);if(a&&a.k===k&&Math.abs(a.amt-v)<.5)continue;
  opts.push({label:fill378(T.auto,{S:money378(v)}),disabled:!!young,why:young,hint:young||fill378(T.autoHint,{M:C378.autoReserve})+(g?'. '+T578.autoHint:''),fn:()=>{setAuto378(k,v);investMenu378();}});
 }
 if(a)opts.push({label:T.autoStop,fn:()=>{setAuto378(k,0);investMenu378();}});
 const spOn=spendOn378();
 opts.push({label:spOn?T.spendOn:T.spendOff,disabled:!!young,why:young,hint:young||(spOn?T.spendHintOn:T.spendHintOff),fn:()=>{setSpend378(!spOn);investMenu378();}});
 opts.push({label:T.rent,hint:T.rentHint,disabled:!!young,why:young,fn:()=>{if(typeof housingSearch41==='function')housingSearch41('buy');}});
 opts.push({label:T.close,fn:()=>{}});
 const more=[{title:T.more.how,text:T.more.howText},{title:T.more.spend,text:fill378(T.more.spendText,{A:C378.spend.age,Y:years(Math.round(C378.spend.keep/12)),R:C378.spend.reserve})},
  {title:kname378('fund'),text:T.kinds.fund.what},{title:kname378('bond'),text:T.kinds.bond.what}];
 const rows=rowsInvest378();
 const vis=main.filter(l=>opts.some(o=>o.label===l&&!o.disabled)).map(l=>l.replace(/\s+/g,' ').trim());
 if(typeof nextCard273!=='undefined')nextCard273={kind:'invest378',area:'Деньги',build:()=>({rows,need:[],more,main:vis,settings:[/^Вид · /],foot:[T.close],text:false,sub:T.text})};
 try{return show(T.title,T.text,opts);}finally{if(typeof nextCard273!=='undefined')nextCard273=null;}
}

// ---------- «Финансы», профиль, «Найти действие» ----------
if(B378.financeBuild2734)financeBuild2734=function(ctx,...rest){
 const card=B378.financeBuild2734.call(this,ctx,...rest);
 try{
  if(card&&on378()&&adult378()&&Array.isArray(card.rows)){
   const v=value378();
   if(v>=1||rd378()?.w?.length){
    let at=card.rows.findIndex(r=>r&&r.label==='Остаётся');at=at<0?card.rows.length:at+1;
    card.rows.splice(at,0,{label:T378.fin.row,value:fill378(T378.fin.rowV,{S:money378(v)})});
   }
  }
 }catch(e){console.error(e);}
 return card;
};
if(B378.financeOpts2734)financeOpts2734=function(opts,...rest){
 const list=B378.financeOpts2734.call(this,opts,...rest);
 try{if(on378()&&adult378()&&Array.isArray(list))list.push({label:T378.fin.btn,fn:investMenu378});}catch(e){console.error(e);}
 return list;
};
if(B378.actionCatalog24)actionCatalog24=function(...a){
 const list=B378.actionCatalog24.apply(this,a);
 try{if(on378()&&Array.isArray(list))list.push({id:'invest378',group:'Деньги',label:T378.title,keywords:T378.find,reason:s&&s.age<18?T378.whyAge:'',fn:investMenu378});}catch(e){console.error(e);}
 return list;
};
if(B378.profileVitals188)profileVitals188=function(...a){
 const html=B378.profileVitals188.apply(this,a);
 try{
  if(on378()&&adult378()&&typeof html==='string'){
   const v=value378();
   if(v>=1)return html.replace('</strong>','</strong><small>'+fill378(T378.prof,{S:money378(v)})+'</small>');
  }
 }catch(e){console.error(e);}
 return html;
};

// ---------- наследство ----------
// Смерть героя: вложения продаются по цене месяца (без налога) — деньгами в дело о наследстве.
function liquidate378(){
 const z=rd378();if(!z)return 0;
 const v=value378(t378());
 z.h={};z.w=[];z.auto=null;delete z.val;
 if(v>0){s.cash+=v;z.estate=v;}
 return v;
}
if(B378.finalizePlayerEstate58)finalizePlayerEstate58=function(...a){
 try{if(on378()&&s&&rd378()&&!(s.estates58&&s.estates58.finalized))liquidate378();}catch(e){console.error(e);}
 return B378.finalizePlayerEstate58.apply(this,a);
};
/* 378: превью — основа считает с деньгами на счёте и вложениями вместе (долги вычитаются из суммы, а не из счёта по отдельности) */
if(B378.estateNow27582)estateNow27582=function(...a){
 let v=0;
 try{if(on378()&&s&&rd378())v=value378();}catch(e){console.error(e);v=0;}
 if(!(v>0))return B378.estateNow27582.apply(this,a);
 const keep=s.cash;s.cash=keep+v;
 try{return B378.estateNow27582.apply(this,a);}finally{s.cash=keep;}
};
if(B378.transformLife274)transformLife274=function(F,O,...rest){
 const out=B378.transformLife274.call(this,F,O,...rest);
 try{if(F&&F!==O&&typeof F==='object')delete F.invest378;}catch(e){}
 return out;
};

// ---------- настроение 344 и нуждаемость 283 ----------
// Формула 344 прежняя: «запас» — деньги на счёте и вложения; пополнение, вывод и траты 378 в её строки не идут.
if(B378.moodMoney344)moodMoney344=function(...a){
 /* 378: свои строки (траты из накоплений бывают и без s.invest378) в расчёт 344 не идут никогда */
 if(!on378()||!adult378()){let r;Z378.quiet++;try{r=B378.moodMoney344.apply(this,a);}finally{Z378.quiet--;}return r;}
 let r;Z378.quiet++;
 try{r=B378.moodMoney344.apply(this,a);}finally{Z378.quiet--;}
 try{
  const pv=rd378()?value378():0;
  if(!(pv>0)||!r||!r.parts||!Number.isFinite(r.parts.m)||typeof C344==='undefined')return r;
  const P=r.parts,M=C344.mood,cash=Math.max(0,fin378(s.cash));
  let need=cash>0&&fin378(P.m)>0?cash/P.m:0;
  if(!(need>0)){
   Z378.quiet++;
   try{const L=lines27514();need=Math.max((typeof needHero344==='function'?needHero344():E378())*.5,(L.out||[]).filter(l=>!/^lifestyle/.test(String(l.id))).reduce((n,l)=>n+fin378(l.v),0));}
   finally{Z378.quiet--;}
  }
  if(!(need>0))return r;
  const cl=(x,lo,hi)=>Math.max(lo,Math.min(hi,x)),m=fin378(P.m)+pv/need;
  const parts={...P,m,cush:cl(M.k*Math.log((1+m)/(1+M.ref)),M.cush[0],M.cush[1]),inv378:pv};
  const v=Math.round(cl(parts.cush+fin378(parts.inc)+fin378(parts.late)+fin378(parts.heavy)+fin378(parts.below),M.min,M.max)*100)/100;
  return {...r,v,parts};
 }catch(e){console.error(e);return r;}
};
if(B378.needy283)needy283=function(...a){
 const r=B378.needy283.apply(this,a);
 try{
  if(r&&on378()&&rd378()){
   const pv=value378();
   if(pv>0){const v=typeof at27514Cash!=='undefined'&&Number.isFinite(at27514Cash)?at27514Cash:s.cash;return fin378(v)+pv<(typeof cost283==='function'?cost283(s.country):fin378(c().cost))/2;}
  }
 }catch(e){console.error(e);}
 return r;
};

// ---------- итоги года 277, бедность 298, цель 314 ----------
// «Итоги прожитого года»: капитал — счёт и вложения вместе (вложить, вывести, пополнить счёт продажей — не траты и не
// доходы; их нет в счётчиках года). Траты из накоплений (план 67+) — настоящие траты, но если капитал убыл из-за них,
// это не «год вышел дорогим»: снимок помнит, сколько было потрачено так (dd378), и деньги словами — своей фразой.
if(B378.snap277)snap277=function(...a){
 const r=B378.snap277.apply(this,a);
 try{if(r&&on378()&&rd378()){const v=value378();if(v>0)r.cash=fin378(r.cash)+v;r.dd378=fin378(rd378().dd);}}catch(e){console.error(e);}
 return r;
};
if(B378.money277)money277=function(a,b,inc,sp,...rest){
 const r=B378.money277.call(this,a,b,inc,sp,...rest);
 try{
  if(!a||!b||!on378()||!(fin378(b.cash)>=0)||!(fin378(a.cash)>=0))return r;
  const dd=fin378(b.dd378)-fin378(a.dd378),monthly=sp>0?sp/12:0;
  if(!(dd>0)||!(monthly>0)||dd<monthly*.5)return r;
  if(/^(Удалось|Накопления|Денег)/.test(String(r)))return r;
  const r1=B378.money277.call(this,a,{...b,cash:fin378(b.cash)+dd},inc,Math.max(0,sp-dd),...rest);
  return /дорогим|больше, чем заработали/.test(String(r1))?T378.year.ddMore:T378.year.dd;
 }catch(e){console.error(e);return r;}
};
// Бедность 298 (сторона героя-родителя): автопополнение и траты 378 — не обязательные расходы, вывод и продажи — не доход;
// запас — со вложениями (чистая стоимость «продать всё»).
if(B378.povp298)povp298=function(...a){
 let r;Z378.quiet++;
 try{r=B378.povp298.apply(this,a);}finally{Z378.quiet--;}
 try{
  if(!r||!(r.step>0)||!on378()||!rd378()||typeof povp298Cfg==='undefined')return r;
  const L=liq378();if(!(L>0))return r;
  const cash=fin378(s.cash),must=fin378(r.must),K=povp298Cfg;let st=r.step;
  if(st===3&&cash+L>=must)st=2;
  if(!(cash>=K.buffer*must)&&cash+L>=K.buffer*must&&st>0)st--;
  return st===r.step?r:{...r,step:st};
 }catch(e){console.error(e);return r;}
};
// Цель 314 «накопить сумму»: накоплено — счёт и вложения (чистая стоимость «продать всё»).
if(B378.have314)have314=function(...a){
 const r=B378.have314.apply(this,a);
 try{if(on378()&&s&&rd378()){const L=liq378();if(L>0)return fin378(r)+L;}}catch(e){console.error(e);}
 return r;
};

// ---------- мысли 277.1: большие решения ----------
function myKids378(){
 return (s.people||[]).filter(p=>p&&p.alive!==false&&typeof ownChild53==='function'&&ownChild53(p)&&p.id!=='player');
}
function owns378(p){return (s.estates58?.assets||[]).some(a=>a.type==='property'&&fin378(a.owners?.[p.id])>0);}
// Сколько не хватает ребёнку на первый взнос (как npcPropertyBuy58 и 308: квартира в пригороде, взнос, 0,3 расходов), в
// деньгах страны, где живёте.
function kidGift378(p){
 try{
  if(!p||!(fin378(p.age)>=C378.th.kid.age[0])||!countries[p.country]||typeof housingQuote97!=='function')return 0;
  const city=p.city18||cities[p.country]?.[0],q=housingQuote97(p.country,city,'suburb',38,.3);
  if(!q||!(q.purchase>0))return 0;
  const dep=typeof wallets308Cfg!=='undefined'?fin378(wallets308Cfg.home?.deposit,.2):.2;
  const need=q.purchase*1.03*dep+fin378(countries[p.country].cost)*.3-Math.max(0,fin378(p.privateCash));
  return need>0?nice378(need*fin378(C378.th.kid.extra,1)*fx378(p.country,s.country)):0;
 }catch(e){return 0;}
}
function kidFor378(){
 const H=C378.th.kid,z=rd378(),E=E378();
 for(const p of myKids378()){
  if(p.age<H.age[0]||p.age>H.age[1]||p.country!==s.country||z?.kid?.[p.id]!=null||owns378(p))continue;
  const g=kidGift378(p);if(!(g>0))continue;
  if(fin378(s.cash)>=g+H.keep*E)return {p,g};
 }
 return null;
}
function thKind378(sub){
 if(!adult378())return null;
 const H=C378.th,E=E378(),cash=fin378(s.cash),pv=value378(),z=rd378(),a=s.age;
 switch(sub){
  case 'idle':return a>=H.idle.age[0]&&a<=H.idle.age[1]&&!(pv>0)&&!z?.auto&&cash>=H.idle.cash*E?{}:null;
  case 'old':return a>=H.old.age&&pv>=H.old.inv*E&&cash<H.old.cash*E&&!(z?.w?.length)?{}:null;
  case 'ren':return a>=H.ren.age&&s.housing?.mode==='own'&&s.housing.active!==false&&cash>=H.ren.cash*E&&!(z?.ren!=null&&t378()-fin378(z.ren)<H.ren.gap)?{}:null;
  case 'trip':return a>=H.trip.age&&cash>=H.trip.cash*E?{}:null;
  case 'kid':{const k=kidFor378();return k?{pid:k.p.id,g:k.g}:null;}
  case 'early':{
   if(a<H.early.age[0]||a>H.early.age[1]||!s.job||(typeof retired283==='function'&&retired283()))return null;
   return cash+pv>=H.early.years*12*E?{}:null;
  }
 }
 return null;
}
function thoughtCands378(){
 const out=[];
 if(!on378()||!adult378())return out;
 for(const sub of ['idle','old','ren','trip','kid','early']){
  const x=thKind378(sub);if(!x)continue;
  const list=T378.th[sub],i=Math.floor((typeof h2752==='function'?h2752('378|th|'+sub+'|'+s.year):0)*list.length)%list.length;
  const p=x.pid!=null?(s.people||[]).find(q=>q.id===x.pid):null;
  const name=p?(typeof given27536==='function'?given27536(p):p.name):'';
  out.push({src:'invest378',key:'invest378:'+sub+(p?':'+p.id:''),w:C378.th[sub].w,make:()=>({sub,pid:p?.id,text:fill378(list[i],{N:name},p?.gender)})});
 }
 return out;
}
function acts378(cur){
 const out=acts378raw(cur);
 /* 378: ответ кнопкой снимает удвоение пропусков 275.36 (как у остальных мыслей) */
 return out.map(o=>o&&typeof o.fn==='function'?{...o,fn:(...x)=>{try{if(typeof answered27536==='function')answered27536(cur);}catch(e){}return o.fn(...x);}}:o);
}
function acts378raw(cur){
 const B=T378.btn,out=[],E=E378();
 try{
  if(cur.sub==='idle'||cur.sub==='old')out.push({label:B.invest,fn:investMenu378});
  if(cur.sub==='ren'){const v=nice378(C378.th.ren.cost*E);out.push({label:fill378(B.ren,{S:money378(v)}),hint:B.renHint,disabled:fin378(s.cash)<v,fn:()=>renovate378(v)});}
  if(cur.sub==='trip'){const why=typeof why2771==='function'?why2771('travel52'):'';out.push({label:B.trip,hint:why||undefined,disabled:!!why,fn:()=>{if(typeof launch2771==='function')launch2771('travel52');}});}
  if(cur.sub==='kid'){
   const p=(s.people||[]).find(q=>q.id===cur.pid&&q.alive!==false),g=p?kidGift378(p):0;
   if(p&&g>0)out.push({label:fill378(B.kid,{S:money378(g)}),hint:fill378(B.kidHint,{},p.gender),disabled:fin378(s.cash)<g,fn:()=>helpKid378(p.id,g)});
  }
  if(cur.sub==='early'&&typeof pensionMenu283==='function')out.push({label:B.early,fn:()=>pensionMenu283()});
 }catch(e){console.error(e);}
 return out;
}
function renovate378(v){
 if(!on378()||!adult378()||fin378(s.cash)<v)return false;
 const z=st378();
 s.cash-=v;z.ren=t378();
 s.mood=typeof clamp==='function'?clamp(s.mood+C378.th.ren.mood):s.mood+C378.th.ren.mood;
 rec378(T378.rec.ren,fill378(T378.rec.renText,{S:money378(v)}));
 try{save();}catch(e){}
 return true;
}
function helpKid378(id,g){
 const p=(s.people||[]).find(q=>q.id===id&&q.alive!==false);
 if(!p||!on378()||!adult378()||!(g>0)||fin378(s.cash)<g)return false;
 const z=st378();
 s.cash-=g;p.privateCash=fin378(p.privateCash)+g*fx378(s.country,p.country);
 (z.kid??={})[p.id]={t:t378()};
 const H=C378.th.kid;
 try{calm378(()=>rel(p,{trust:H.trust,affection:H.aff}));}catch(e){}
 rec378(fill378(T378.rec.kid,{N:p.name}),fill378(T378.rec.kidText,{N:typeof given27536==='function'?given27536(p):p.name,S:money378(g)},p.gender));
 try{save();}catch(e){}
 return true;
}
function still378(cur){
 if(!s||s.dead)return false;
 const x=thKind378(cur.sub);if(!x)return false;
 return cur.sub!=='kid'||x.pid===cur.pid;
}
if(B378.candidateList2771)candidateList2771=function(...a){
 const out=B378.candidateList2771.apply(this,a);
 try{if(Array.isArray(out))out.push(...thoughtCands378());}catch(e){console.error(e);}
 return out;
};
if(B378.still2771)still2771=function(cur,...a){if(cur?.src!=='invest378')return B378.still2771.call(this,cur,...a);try{return still378(cur);}catch(e){return true;}};
if(B378.acts2771)acts2771=function(cur,...a){if(cur?.src!=='invest378')return B378.acts2771.call(this,cur,...a);return acts378(cur);};
