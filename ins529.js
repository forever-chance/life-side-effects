'use strict';
// 529 «Страховки и риски богатства» (числа и слова — ins529-data.js; тест — tools/verify529_ins.js).
//  Страховка — решение игрока: окно «Страховки» (карточка 273; «Финансы» и «Найти действие»): жильё и вещи,
//  ответственность, несчастный случай, жизнь. Договор — s.ins529.p[вид] {st on|off, t0, cc, sum?, paid}; взнос —
//  чистая prem529(вид) на тике расчёта (стоимость жилья, возраст, цены страны — прогноз 27514 сдвигает их сам).
//  Деньги: строка «Страховка · …» во внутренних lifestyleBase282.lines27514 (обязательная для образа жизни 282),
//  monthlyBudget — at27514(1, …), списание charge529 сразу после месяца внутри lifestyleBase282.monthlyFinance.
//  «Хватит ли» на взнос — решение конца прошлого хода (z.ok, как пожертвования 275.82); в прогнозе дальше первого месяца —
//  по остатку на начало месяца (at27514Cash). Не хватило — договоры закрываются записью. Переезд в другую страну — тоже.
//  Выплаты — той же функцией, что событие (сумма на экране = зачисление):
//   жильё — кража (justiceNewTheft91, своя копия: потеря − франшиза на счёт, строка в той же записи) и бедствие 331
//     (обёртка disPlan331 — чистая: покрытие = ущерб − франшиза, его показывает окно и платит apply331);
//   ответственность — иск 334 (обёртка ownBlow334: суммы окна — только франшиза, остальное платит страховая);
//   несчастный случай — перелом (s.illness 'Перелом' этого месяца) и конец работы из-за травмы 315 (reason injury315);
//   жизнь — в деньги наследства (обёртка finalizePlayerEstate58, как вложения 378).
//  Богатым — больше риска: иск 334 — сумма и вес по запасу (как мошенники 429), кража — потолок потери по запасу.
// Под navigator.webdriver всё — только с window.__ins529On. Отрисовка и окна не пишут в s; случайные числа игры не
// тратятся (копия кражи бросает тот же один Math.random, что прежняя функция); верхних let/var нет (Z529 — память страницы).
const B529={};
for(const k of ['advanceMonth','rollYear','autonomousMonth','monthlyBudget','disPlan331','disMonth331','ownBlow334','cats334','winText334',
 'apply334','insured334','justiceNewTheft91','finalizePlayerEstate58','financeOpts2734','financeBuild2734','actionCatalog24','transformLife274'])
 B529[k]=typeof window[k]==='function'?window[k]:null;
const C529=cfg529,X529=T529;
const Z529={suit:null,fc:null,d315:null,inM:0};
try{if(typeof recordRules277!=='undefined')recordRules277.unshift(['must',{fn:'ins529m'}],['answer',{fn:'ins529'}]);}catch(e){}
try{if(typeof cfg478==='object'&&Array.isArray(cfg478.key))for(const k of ['ins529','ins529m'])if(!cfg478.key.includes(k))cfg478.key.push(k);}catch(e){}

function on529(){try{return !(typeof navigator!=='undefined'&&navigator.webdriver)||!!window.__ins529On;}catch(e){return true;}}
function fin529(v,d=0){v=Number(v);return Number.isFinite(v)?v:d;}
function t529(){return s?.clock?.ticks??0;}
function live529(){return on529()&&typeof s!=='undefined'&&!!s&&!s.dead&&!!s.clock;}
function adult529(){return live529()&&fin529(s.age)>=C529.age;}
function M529(){return Math.max(1,fin529(typeof c==='function'&&countries[s.country]?c().cost:0)/12);}
function K529(cc=s.country){return fin529((ins529Country[cc]||ins529Def).k,1);}
function rd529(){return s?.ins529||null;}
function st529(){const z=s.ins529??={v:529,p:{},cl:[],tot:{},prem:{},seen:{},ok:true};z.p??={};z.cl??=[];z.tot??={};z.prem??={};z.seen??={};return z;}
function money529(v){return typeof money==='function'?money(v):String(Math.round(v));}
function fill529(text,o={}){
 return String(text||'').replace(/\{([A-Z])\}/g,(m,k)=>o[k]==null?m:String(o[k]))
  .replace(/\[([^\[\]|]*)\|([^\[\]|]*)\]/g,(m,a,b)=>s?.gender==='f'?b:a);
}
function rec529(title,text,src='ins529',g='Деньги'){
 const head=s.log?.[0],on=typeof ctx277!=='undefined'&&Array.isArray(ctx277);
 if(on)ctx277.push(src);
 try{log(title,text,g,true);}catch(e){console.error(e);}
 finally{if(on){const i=ctx277.lastIndexOf(src);if(i>=0)ctx277.splice(i,1);}}
 return s.log?.[0]!==head;
}
function name529(k){return X529.names[k]||k;}
function round529(v){v=fin529(v);if(v<=0)return 0;const p=Math.pow(10,Math.max(0,Math.floor(Math.log10(v))-1));return Math.max(1,Math.round(v/p)*p);}

// ---------- договоры ----------
function pol529(k){const z=rd529();return z?.p?.[k]||null;}
// Договор действует на тике t: оформлен раньше (взнос этого месяца — в его расчёте), не закрыт, в стране договора;
// жизнь — до until лет (decide529 закроет договор после дня рождения; прогноз 27514 сдвигает возраст сам).
function active529(k,t=t529()){
 if(!on529()||!s||s.dead)return false;
 const p=pol529(k);
 if(k==='life'&&fin529(s.age)>=C529.life.until)return false;
 return !!p&&p.st==='on'&&t>fin529(p.t0)&&p.cc===s.country;
}
function homeProp529(){
 const h=s.housing||{};
 if(!h.active||h.mode!=='own')return null;
 return (s.properties||[]).find(p=>p.id===h.propertyId)||null;
}
function homeVal529(){
 const p=homeProp529();if(!p||typeof propertyValue!=='function')return 0;
 const sh=Number.isFinite(p.share274)&&p.share274>0&&p.share274<1?p.share274:1;
 return fin529(propertyValue(p))*sh;
}
function contents529(){return fin529(c().cost)*C529.home.contents;}
function homeOk529(){const m=s.housing?.mode;return !!s.housing?.active&&(m==='own'||m==='rent');}
function smoker529(){return fin529(s.habits78?.smoke?.strength)>=3;}
function lifeQ529(age){const L=C529.life;return L.base*Math.exp(L.b*(fin529(age,30)-30));}
function lifeSum529(y){return round529(fin529(c().cost)*y);}
function accSum529(){return M529()*C529.acc.sum;}
function accK529(){
 let k=1;
 try{const j=s.job?.professionId,kind=typeof injury315Profs==='object'?injury315Profs[j]?.k:null;if(kind==='heavy'||kind==='stunt'||kind==='circus'||kind==='sport')k*=C529.acc.heavy;}catch(e){}
 try{if(s.job?.professionId&&typeof mortality2581Jobs!=='undefined'&&mortality2581Jobs.includes(s.job.professionId))k*=C529.acc.danger;}catch(e){}
 return k;
}
function ded529(k){return k==='home'?M529()*C529.home.ded:k==='liab'?M529()*C529.liab.ded:0;}
// Взнос в месяц на нынешнем тике (под at27514 — на тике месяца k). sum — для жизни (сумма договора или выбранная).
function prem529(k,sum){
 if(!s||!countries[s.country])return 0;
 const K=K529(),M=M529();
 if(k==='home')return (homeVal529()*C529.home.bld+contents529()*C529.home.cRate)/12*K;
 if(k==='liab')return M*C529.liab.rate*K;
 if(k==='acc')return M*C529.acc.rate*K*accK529();
 if(k==='life'){const S=fin529(sum??pol529('life')?.sum);return S*lifeQ529(s.age)*C529.life.load*(smoker529()?C529.life.smoke:1)/12*K;}
 return 0;
}
function reserve529(){return M529()*C529.reserve;}
// Взносы, которые спишет месяц тика t (на этом тике). Ближайший месяц (и сам месяц) — решение «хватит ли» конца прошлого
// хода z.ok, даже если остаток передали (at27514(1, …, cash) — money411); дальше в прогнозе — остаток на начало месяца
// (at27514Cash). Внутри хода (Z529.inM: решение следующего месяца ещё не принято — налог 39510 в день рождения) ближайший
// месяц с переданным остатком — по остатку, как прогноз того же дня рождения. Не хватило — месяц закрывает договоры,
// поэтому в том же прогнозе (base93 — тик начала прогноза, fixes27593) после первого «не хватит» взносов нет (Z529.fc).
function dueList529(){
 const z=rd529();if(!z||!adult529())return [];
 const t=t529(),out=[];
 for(const k of C529.kinds){const p=z.p[k];if(!active529(k,t)||p.paid===t)continue;const v=prem529(k);if(v>=.5)out.push({k,v});}
 if(!out.length)return out;
 const T0=typeof base93!=='undefined'&&Number.isFinite(base93)?base93:null;
 const cash=typeof at27514Cash!=='undefined'&&Number.isFinite(at27514Cash)?at27514Cash:null;
 const first=T0==null?cash==null:t<=T0+1&&!(Z529.inM>0&&cash!=null);
 if(T0!=null){
  if(first)Z529.fc=null;
  else if(Z529.fc&&Z529.fc.T===T0&&t>Z529.fc.at)return [];
 }
 let ok;
 if(first||cash==null)ok=z.ok!==false;
 else ok=cash>=out.reduce((n,x)=>n+x.v,0)+reserve529();
 if(ok)return out;
 if(T0!=null&&!(Z529.fc&&Z529.fc.T===T0&&Z529.fc.at<=t))Z529.fc={T:T0,at:t};
 return [];
}
function dueSum529(){return dueList529().reduce((n,x)=>n+x.v,0);}
function lines529(L){
 try{
  if(!L||L.minor||!Array.isArray(L.out)||!live529())return L;
  for(const x of dueList529())L.out.push({id:'ins529:'+x.k,label:fill529(X529.line,{N:name529(x.k)}),v:x.v,note:X529.lineNote});
 }catch(e){console.error(e);}
 return L;
}
if(typeof lifestyleBase282==='object'&&lifestyleBase282&&typeof lifestyleBase282.lines27514==='function'){
 const b=lifestyleBase282.lines27514;
 lifestyleBase282.lines27514=function(...a){return lines529(b.apply(this,a));};
}else if(typeof lines27514==='function'){const b=lines27514;lines27514=function(...a){return lines529(b.apply(this,a));};}
if(B529.monthlyBudget)monthlyBudget=function(...a){
 const b=B529.monthlyBudget.apply(this,a);
 try{
  if(b&&live529()&&rd529()&&typeof at27514==='function'){
   const v=at27514(1,dueSum529);
   if(v>=.5){b.cost=fin529(b.cost)+v;if(Number.isFinite(b.free))b.free-=v;b.ins529=v;}
  }
 }catch(e){console.error(e);}
 return b;
};
function charge529(){
 const z=rd529();if(!z||!live529())return;
 const t=t529(),list=dueList529();
 for(const x of list){
  const pay=Math.min(x.v,Math.max(0,fin529(s.cash)));
  if(pay>0){s.cash-=pay;s.clock.spent=fin529(s.clock.spent)+pay;if(Number.isFinite(s.clock.receiptFinance))s.clock.receiptFinance-=pay;z.prem[s.country]=fin529(z.prem[s.country])+pay;}
  z.p[x.k].paid=t;
 }
 // Не хватило на взнос (решение прошлого хода) — договоры закрываются.
 if(!list.length&&z.ok===false){
  const off=C529.kinds.filter(k=>active529(k,t));
  if(off.length){for(const k of off){z.p[k].st='off';z.p[k].end=t;z.p[k].why='lapse';}
   rec529(X529.rec.lapse,fill529(X529.rec.lapseText,{X:off.map(k=>name529(k).toLowerCase()).join(', ')}));}
 }
}
if(typeof lifestyleBase282==='object'&&lifestyleBase282&&typeof lifestyleBase282.monthlyFinance==='function'){
 const b=lifestyleBase282.monthlyFinance;
 lifestyleBase282.monthlyFinance=function(...a){const out=b.apply(this,a);try{charge529();}catch(e){console.error(e);}return out;};
}
// Конец хода: переезд в другую страну и конец договора жизни; хватит ли на взносы следующего месяца (остаток после хода,
// цены и возраст следующего месяца, как прогноз решает дальше первого месяца).
function decide529(){
 const z=rd529();if(!z||!live529())return;
 const t=t529();
 const gone=C529.kinds.filter(k=>z.p[k]?.st==='on'&&z.p[k].cc!==s.country);
 if(gone.length){for(const k of gone){z.p[k].st='off';z.p[k].end=t;z.p[k].why='abroad';}
  rec529(X529.rec.abroad,fill529(X529.rec.abroadText,{X:gone.map(k=>name529(k).toLowerCase()).join(', ')}));}
 const L=z.p.life;
 if(L?.st==='on'&&fin529(s.age)>=C529.life.until){L.st='off';L.end=t;L.why='age';rec529(X529.rec.old,fill529(X529.rec.oldText,{A:C529.life.until}));}
 let sum=0;
 try{sum=typeof at27514==='function'?fin529(at27514(1,()=>{let n=0;for(const k of C529.kinds)if(active529(k,t529()))n+=prem529(k);return n+reserve529();})):0;}catch(e){console.error(e);}
 z.ok=fin529(s.cash)>=sum;
}
if(B529.advanceMonth)advanceMonth=function(...a){
 Z529.d315=null;Z529.inM++;
 let r;try{r=B529.advanceMonth.apply(this,a);}finally{Z529.inM--;Z529.d315=null;}
 try{decide529();}catch(e){console.error(e);}
 return r;
};
if(B529.rollYear)rollYear=function(...a){Z529.inM++;let r;try{r=B529.rollYear.apply(this,a);}finally{Z529.inM--;}try{decide529();}catch(e){console.error(e);}return r;};

// ---------- выплаты ----------
function payout529(kind,v,text){
 v=Math.round(fin529(v));if(!(v>0))return 0;
 const z=st529();
 s.cash=fin529(s.cash)+v;if(s.clock)s.clock.income=fin529(s.clock.income)+v;
 z.tot[s.country]=fin529(z.tot[s.country])+v;
 z.cl.push({t:t529(),k:kind,v,cc:s.country});z.cl=z.cl.slice(-40);
 if(text)rec529(fill529(X529.rec.pay,{W:X529.kinds[kind]||kind}),text);
 return v;
}
// Богатство: запас (счёт + вложения) в месяцах расходов к ref.
function richK529(){
 try{
  let v=typeof reserve429==='function'?fin529(reserve429()):fin529(s.cash)/M529();
  return Math.max(1,v/C529.rich.ref);
 }catch(e){return 1;}
}
// Кража (justice91): своя копия прежней функции — тот же бросок (Math.random в записи и два в longCrimePause93, как у
// прежней), потолок потери по запасу, выплата страховой той же записью. Текст копии между «copy{» и «}copy» без вставок
// /*529{*/…/*}529*/ — побайтово justiceNewTheft91 из justice91.js без пробелов: tools/verify529_ins.js сверяет (правка
// прежней функции — правка и здесь).
function theftK529(){return Math.min(C529.rich.theftMax,Math.sqrt(richK529()));}
// Страховая возвращает потерю сверх франшизы: сумма — в записи кражи (q.ins529), деньги — payTheft529 после записи.
function theftAdd529(q){
 const back=active529('home')?Math.max(0,Math.round(fin529(q.loss)-ded529('home'))):0;
 if(!(back>0))return '';
 q.ins529=back;
 return ' '+fill529(X529.theftAdd,{S:money529(back),D:money529(ded529('home'))});
}
function payTheft529(q){if(q&&q.ins529>0)payout529('theft',q.ins529,null);}
if(B529.justiceNewTheft91)justiceNewTheft91=function(kind,...rest){
 if(!live529())return B529.justiceNewTheft91.call(this,kind,...rest);
 // copy{
  if (s.dead || s.age < 18 || justiceRecentTheft91() || !['bag','carItems','burglary'].includes(kind)) return null;
  const q = justiceRecord91(justiceState91().reports,'theft91',{
    kind,status:'open',notified:true,roll:Math.random(),nextTheft93:s.clock.ticks+longCrimePause93()
  });
  const maxLoss = c().cost*({bag:.006,carItems:.009,burglary:.028})[kind]/*529{*/*theftK529()/*}529*/;
  q.loss = Math.min(Math.max(0,s.cash)*.12,maxLoss);
  if (q.loss) payExpense23(q.loss,justiceThefts91[kind],q.id+':loss');
  log(justiceThefts91[kind],q.loss ? 'Утрата наличных и вещей: '+money(q.loss)+'.'/*529{*/+theftAdd529(q)/*}529*/ : 'Пропали личные вещи.',
    kind==='burglary'?'Правосудие':'Происшествие',kind==='burglary',{kind:'justice91',id:q.id});
  /*529{*/payTheft529(q);/*}529*/
  return q;
 // }copy
};
// Бедствие 331 (чистая функция плана): страховка жилья покрывает ущерб сверх франшизы. Окно показывает покрытие, apply331
// его и платит (меньше «сразу» и рассрочки, деньги на счёт — «как есть»).
if(B529.disPlan331)disPlan331=function(t,...a){
 const P=B529.disPlan331.call(this,t,...a);
 try{
  if(P&&(P.mode==='own'||P.mode==='rent')&&active529('home',t)){
   const cov=Math.max(0,Math.round(fin529(P.dmg)-ded529('home')));
   if(cov>fin529(P.cover)){P.cover=cov;P.ins=true;P.ok=true;P.cost=Math.max(0,fin529(P.dmg)-cov);P.ins529=cov;}
  }
 }catch(e){console.error(e);}
 return P;
};
if(B529.disMonth331)disMonth331=function(st,t,...a){
 const was=st?.dis;
 const r=B529.disMonth331.call(this,st,t,...a);
 try{
  const P=st?.dis;
  if(live529()&&P&&P!==was&&P.ins529>0){const z=st529();z.cl.push({t,k:'dis',v:P.ins529,cc:s.country});z.cl=z.cl.slice(-40);z.tot[s.country]=fin529(z.tot[s.country])+P.ins529;
   rec529(fill529(X529.rec.pay,{W:X529.kinds.dis}),fill529(P.mode==='rent'?X529.rec.payDisRent:X529.rec.payDis,{S:money529(P.ins529),D:money529(ded529('home'))}));}
 }catch(e){console.error(e);}
 return r;
};
// Съёмщик со своей страховкой вещей: страховая платит за вещи и тогда, когда новых не покупаете («Обойтись тем, что
// осталось», переезд) — деньги на счёт, как «Оставить как есть» у своего жилья (у прежнего 331 съёмщик в этих вариантах
// ничего не получал, его страховка страны — тоже: та остаётся как была).
function disRent529(P){return !!P&&P.mode==='rent'&&fin529(P.ins529)>0;}
if(typeof apply331==='function'){
 const b331=apply331;
 apply331=function(P,how,late,...a){
  const st=s?.country331,was=st?.dis;
  const r=b331.call(this,P,how,late,...a);
  try{
   if(disRent529(P)&&was&&was.n===P.n&&!(st.dis&&st.dis.n===P.n)&&(how==='make'||how==='moved')){
    const v=Math.round(fin529(P.ins529));
    if(v>0){s.cash=fin529(s.cash)+v;if(s.clock)s.clock.income=fin529(s.clock.income)+v;}
   }
  }catch(e){console.error(e);}
  return r;
 };
}
if(typeof disOpts331==='function'){
 const bo=disOpts331;
 disOpts331=function(P,...a){
  const out=bo.call(this,P,...a);
  try{
   if(disRent529(P)&&Array.isArray(out)){
    const O=typeof T331==='object'?T331.opt:{};
    for(const o of out)if(o&&(o.label===O.make||o.label===O.stay||o.label===O.moveOut))o.hint=fill529(X529.disRentHint,{S:money529(P.ins529)})+(o.hint?' '+o.hint:'');
   }
  }catch(e){console.error(e);}
  return out;
 };
}
// Прогноз решения по сроку окна (275.93): съёмщик без ответа — «Обойтись» — страховая платит в месяц срока.
if(typeof disDue93==='function'){
 const bd=disDue93;
 disDue93=function(...a){
  const d=bd.apply(this,a);
  try{if(d&&live529()&&disRent529(d.P)&&!(fin529(d.cover)>0))d.cover=Math.round(fin529(d.P.ins529));}catch(e){console.error(e);}
  return d;
 };
}
// Иск 334: сумма и вес — по запасу; со страховкой ответственности окно знает, что на вас только франшиза.
function withCfg529(obj,key,val,fn){const old=obj[key];obj[key]=val;try{return fn();}finally{obj[key]=old;}}
function suitCharge529(x){
 const d=ded529('liab'),L=M529()*C529.liab.limit;
 x=fin529(x);return Math.round(x<=d?x:Math.max(d,x-L));
}
if(B529.ownBlow334)ownBlow334=function(z,t,cat,...a){
 if(cat!=='lawsuit'||!live529()||typeof C334!=='object'||!C334.lawsuit)return B529.ownBlow334.call(this,z,t,cat,...a);
 const W=C334.lawsuit,k=Math.min(C529.rich.suitMax,Math.sqrt(richK529()));
 const run=()=>{const was=Z529.suit;Z529.suit=1;try{return B529.ownBlow334.call(this,z,t,cat,...a);}finally{Z529.suit=was;}};
 const r=k>1?withCfg529(C334,'lawsuit',{...W,months:W.months.map(x=>x*k)},run):run();
 try{
  const w=z?.win;
  if(w&&w.k==='lawsuit'&&w.t===t&&active529('liab',t)&&!w.ins529){
   w.ins529={deal:w.deal,lose:w.lose,ded:Math.round(ded529('liab'))};
   w.deal=suitCharge529(w.deal);w.lose=suitCharge529(w.lose);w.fee=0;
  }
 }catch(e){console.error(e);}
 return r;
};
if(B529.cats334)cats334=function(...a){
 const out=B529.cats334.apply(this,a);
 try{
  if(!live529()||!Array.isArray(out))return out;
  const k=Math.min(C529.rich.suitW,1+.25*Math.log2(richK529()));
  return k>1?out.map(x=>x&&x[0]==='lawsuit'?[x[0],x[1]*k]:x):out;
 }catch(e){console.error(e);return out;}
};
if(B529.winText334)winText334=function(W,...a){
 const r=B529.winText334.call(this,W,...a);
 try{if(r&&W?.k==='lawsuit'&&W.ins529)r.text=r.text+' '+fill529(X529.suitLine,{D:money529(W.ins529.ded)});}catch(e){}
 return r;
};
if(B529.apply334)apply334=function(W,how,late,...a){
 const z=s?.fate334,cur=z?.win;
 const r=B529.apply334.call(this,W,how,late,...a);
 try{
  if(W?.k==='lawsuit'&&W.ins529&&cur&&cur.n===W.n&&!(s.fate334?.win&&s.fate334.win.n===W.n)){
   let base=0,ch=0;
   if(how==='deal'){base=W.ins529.deal;ch=W.deal;}
   else if(how==='court'){const lost=!(typeof h334==='function'&&h334('lc|'+W.n)<W.pw);if(lost){base=W.ins529.lose;ch=W.lose;}}
   else{base=W.ins529.lose;ch=W.lose;}
   const v=Math.round(base-ch);
   if(v>0){const Z=st529();Z.cl.push({t:t529(),k:'suit',v,cc:s.country});Z.cl=Z.cl.slice(-40);Z.tot[s.country]=fin529(Z.tot[s.country])+v;
    rec529(fill529(X529.rec.pay,{W:X529.kinds.suit}),fill529(X529.rec.paySuit,{S:money529(v),D:money529(W.ins529.ded)}));}
  }
 }catch(e){console.error(e);}
 return r;
};
// Страховка ответственности и жилья — «подготовка» 334 (как страховка страны). Ответственность — только у иска (Z529.suit
// на время ownBlow334 'lawsuit'): мошенников 334 (та же группа 'money') она не покрывает.
if(B529.insured334)insured334=function(g,...a){
 try{if(live529()&&(g==='money'&&Z529.suit&&active529('liab')||g==='home'&&active529('home')))return true;}catch(e){}
 return B529.insured334.call(this,g,...a);
};
// Несчастный случай: перелом этого месяца, конец работы из-за травмы 315. Конец работы — только из-за травмы (не по
// возрасту: план 315 «stay» или вопрос без травмы) и если договор был до травмы: begin315 (итог выбора 315 в начале
// месяца, до денег) — обёртка запоминает план, который закончил работу (Z529.d315, тот же месяц).
if(typeof begin315==='function'){
 const b315=begin315;
 begin315=function(...a){
  const st=s?.injury315,P=st?.plan,t=t529(),E0=(s?.path16?.experience?.employment||[]).length;
  const r=b315.apply(this,a);
  try{
   if(live529()&&P&&st.plan!==P){
    const L=s.path16?.experience?.employment||[],E=L.length>E0?L[L.length-1]:null;
    if(E&&E.reason==='injury315'&&E.end===t)Z529.d315={t,t0:fin529(P.t0,t),inj:P.kind!=='stay'&&(st.hist||[]).some(h=>h&&h.t===P.t0)};
   }
  }catch(e){console.error(e);}
  return r;
 };
}
function accMonth529(){
 if(!adult529()||!active529('acc'))return;
 const t=t529(),z=st529(),a=s.illness,p=pol529('acc');
 if(a&&a.name==='Перелом'&&s.lastIllnessTick===t&&!z.seen['f|'+t]){
  z.seen['f|'+t]=1;payout529('frac',accSum529()*C529.acc.frac,fill529(X529.rec.payFrac,{S:money529(Math.round(accSum529()*C529.acc.frac))}));
 }
 const D=Z529.d315;
 if(D&&D.t===t&&D.inj&&fin529(p?.t0,t)<D.t0&&!z.seen['d|'+t]){
  z.seen['d|'+t]=1;payout529('disab',accSum529(),fill529(X529.rec.payDis315,{S:money529(Math.round(accSum529()))}));
 }
 const keys=Object.keys(z.seen);if(keys.length>40)for(const k of keys.slice(0,keys.length-40))delete z.seen[k];
}
if(B529.autonomousMonth)autonomousMonth=function(...a){
 const r=B529.autonomousMonth.apply(this,a);
 try{accMonth529();}catch(e){console.error(e);}
 return r;
};
// Жизнь: выплата — в деньги наследства (дальше её делит дело estates58 по завещанию и закону).
if(B529.finalizePlayerEstate58)finalizePlayerEstate58=function(...a){
 try{
  const z=rd529(),L=z?.p?.life;
  if(on529()&&s&&s.dead&&L&&L.st==='on'&&L.cc===s.country&&fin529(s.age)<C529.life.until&&t529()>fin529(L.t0)&&!(s.estates58&&s.estates58.finalized)&&!L.out){
   const v=Math.round(fin529(L.sum));
   if(v>0){s.cash=fin529(s.cash)+v;L.out=v;z.tot[s.country]=fin529(z.tot[s.country])+v;z.cl.push({t:t529(),k:'life',v,cc:s.country});
    rec529(X529.rec.life,fill529(X529.rec.lifeText,{S:money529(v)}),'ins529m','Семья');}
  }
 }catch(e){console.error(e);}
 return B529.finalizePlayerEstate58.apply(this,a);
};

// Превью наследства 275.82: страховка жизни — деньги наследства (как вложения 378, вклады 455).
if(typeof estateNow27582==='function'){
 const be=estateNow27582;
 estateNow27582=function(...a){
  let v=0;
  try{if(live529()&&active529('life'))v=Math.round(fin529(pol529('life')?.sum));}catch(e){v=0;}
  if(!(v>0))return be.apply(this,a);
  const keep=s.cash;s.cash=fin529(keep)+v;
  try{return be.apply(this,a);}finally{s.cash=keep;}
 };
}

// ---------- окно ----------
function premShow529(k,sum){try{return typeof at27514==='function'?fin529(at27514(1,()=>prem529(k,sum))):prem529(k,sum);}catch(e){return prem529(k,sum);}}
// Взносы ближайшего месяца по всем договорам, которые уже действуют (кроме вида k) — «хватит ли» решает decide529 по всем.
function premOthers529(k){
 try{return typeof at27514==='function'?fin529(at27514(1,()=>{let n=0;for(const x of C529.kinds)if(x!==k&&active529(x,t529()))n+=prem529(x);return n;})):0;}catch(e){return 0;}
}
// Жизнь после серьёзного диагноза (281: диагноз, лечение, облегчение, хроническая болезнь) страховая не оформит.
function lifeIll529(){
 try{const z=s.ill281,st=z?.plan?.st;return ['dx','treat','pal'].includes(st)||(Array.isArray(z?.chronic)&&z.chronic.length>0);}catch(e){return false;}
}
function buyWhy529(k,sum){
 if(fin529(s.age)<C529.age)return X529.whyAge;
 if(k==='life'&&fin529(s.age)>=C529.life.maxAge)return fill529(X529.whyAgeLife,{A:C529.life.maxAge});
 if(k==='life'&&lifeIll529())return X529.whyIll;
 if(k==='home'&&!homeOk529())return X529.whyHome;
 if(fin529(s.cash)<premShow529(k,sum)+premOthers529(k)+reserve529())return X529.whyCash;
 return '';
}
function buy529(k,sum){
 if(!live529()||buyWhy529(k,sum))return false;
 const z=st529();
 const p={st:'on',t0:t529(),cc:s.country,paid:null};
 if(k==='life')p.sum=sum;
 z.p[k]=p;
 decide529();
 rec529(fill529(X529.rec.on,{N:name529(k)}),fill529(X529.rec.onText,{W:X529.what[k],S:money529(premShow529(k))}));
 try{save();}catch(e){}
 return true;
}
function stop529(k){
 const z=rd529(),p=z?.p?.[k];if(!p||p.st!=='on')return false;
 p.st='off';p.end=t529();p.why='self';
 decide529(); // «хватит ли» — уже без этого взноса
 rec529(fill529(X529.rec.off,{N:name529(k)}),X529.rec.offText);
 try{save();}catch(e){}
 return true;
}
function rowOf529(k){
 const p=pol529(k),on=p?.st==='on'&&p.cc===s.country;
 let v;
 if(on)v=k==='life'?fill529(X529.rowLife,{S:money529(premShow529(k)),K:money529(p.sum)}):fill529(X529.rowOn,{S:money529(premShow529(k))});
 else if(p?.why==='lapse'&&p.cc===s.country)v=X529.rowLapsed;
 else v=k==='life'?'—':fill529(X529.rowOff,{S:money529(premShow529(k))});
 const n=[X529.what[k]];
 if(k==='home')n.push(fill529(X529.ded,{S:money529(ded529('home'))}));
 if(k==='liab')n.push(fill529(X529.ded,{S:money529(ded529('liab'))})+', '+fill529(X529.limit,{S:money529(M529()*C529.liab.limit)}));
 if(k==='acc')n.push(fill529(X529.sum,{S:money529(accSum529())}));
 return {label:name529(k),value:v,note:n.join(' ')};
}
function insMenu529(){
 if(!s||s.dead)return;
 const opts=[],main=[];
 for(const k of C529.kinds){
  const p=pol529(k),on=p?.st==='on'&&p.cc===s.country;
  if(on){opts.push({label:fill529(X529.stop,{N:name529(k).toLowerCase()}),hint:X529.hStop,fn:()=>{stop529(k);insMenu529();}});continue;}
  if(k==='life'){
   for(const y of C529.life.years){const S=lifeSum529(y),w=buyWhy529(k,S),lab=fill529(X529.buyLife,{Y:X529.yrs[y],S:money529(premShow529(k,S))});
    opts.push({label:lab,disabled:!!w,why:w||undefined,hint:w||fill529(X529.hBuy,{W:fill529(X529.rec.lifeText,{S:money529(S)})}),fn:()=>{buy529(k,S);insMenu529();}});if(!w&&main.length<2)main.push(lab);}
   continue;
  }
  const w=buyWhy529(k),lab=fill529(X529.buy,{N:name529(k).toLowerCase(),S:money529(premShow529(k))});
  opts.push({label:lab,disabled:!!w,why:w||undefined,hint:w||fill529(X529.hBuy,{W:X529.what[k]}),fn:()=>{buy529(k);insMenu529();}});
  if(!w&&main.length<2)main.push(lab);
 }
 opts.push({label:X529.close,fn:()=>{}});
 if(typeof nextCard273!=='undefined')nextCard273={kind:'ins529',area:X529.area,build:()=>{
  const card={rows:[],need:[],more:[],main,foot:[X529.close]};
  for(const k of C529.kinds)card.rows.push(rowOf529(k));
  let tot=0;try{tot=typeof at27514==='function'?fin529(at27514(1,dueSum529)):dueSum529();}catch(e){}
  card.rows.push({label:X529.rowTotal,value:tot>=.5?money529(tot):X529.finNone,note:X529.rowNote});
  const paid=fin529(rd529()?.tot?.[s.country]);if(paid>=.5)card.rows.push({label:X529.rowPaid,value:money529(paid)});
  return card;
 }};
 try{return show(X529.title,X529.text,opts);}finally{if(typeof nextCard273!=='undefined')nextCard273=null;}
}
if(B529.financeOpts2734)financeOpts2734=function(opts,...rest){
 const list=B529.financeOpts2734.call(this,opts,...rest);
 try{if(adult529()&&Array.isArray(list))list.push({label:X529.finBtn,fn:insMenu529});}catch(e){console.error(e);}
 return list;
};
if(B529.financeBuild2734)financeBuild2734=function(ctx,...rest){
 const card=B529.financeBuild2734.call(this,ctx,...rest);
 try{
  if(!card||!adult529()||!Array.isArray(card.rows))return card;
  const on=C529.kinds.filter(k=>active529(k,t529()+1)||(pol529(k)?.st==='on'&&pol529(k).cc===s.country));
  if(!on.length)return card;
  let at=card.rows.findIndex(r=>r&&r.label==='Остаётся');at=at<0?card.rows.length:at+1;
  card.rows.splice(at,0,{label:X529.finRow,value:on.map(k=>name529(k).toLowerCase()).join(', ')});
 }catch(e){console.error(e);}
 return card;
};
if(B529.actionCatalog24)actionCatalog24=function(...a){
 const list=B529.actionCatalog24.apply(this,a);
 try{if(on529()&&Array.isArray(list))list.push({id:'ins529',group:'Деньги',label:X529.title,keywords:X529.find,reason:s&&s.age<18?X529.whyAge:'',fn:insMenu529});}catch(e){console.error(e);}
 return list;
};
// Продолжение 274: страховки — договоры прежнего героя.
if(B529.transformLife274)transformLife274=function(F,O,...rest){
 const out=B529.transformLife274.call(this,F,O,...rest);
 try{if(F&&typeof F==='object'&&F!==O)delete F.ins529;}catch(e){}
 return out;
};
