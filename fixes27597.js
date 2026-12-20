'use strict';
// 275.97 «Сверка №18» — находки четырёх проверяющих по 275.96 и 345–349 (сохранения, деньги и время, экран и тексты,
// длинные жизни) и давнее, что нашлось по пути. Числа и тексты — fixes27597-data.js. Точечные правки старых файлов
// помечены «275.97».
//
//  Деньги.
//   1. 266: недоимка по налогу больше не растёт без предела. Пеня — 10% в год от самой недоимки, не больше половины её
//      (вся недоимка — не больше чем в полтора раза больше налога); в день рождения налог платится целиком, если есть он
//      и запас на месяц, иначе весь — рассрочкой на год (месяц берёт, сколько есть): строка «Недоимка по налогу» в «Финансах», прогноз, monthlyBudget, «Долги и
//      залоги». При смерти недоимка — долг наследства. Старое сохранение с недоимкой больше двух годовых расходов страны
//      (сложный процент без предела) — недоимка урезается до двух годовых расходов при открытии, один раз.
//   2. 333: прогноз знает, что служба ставит учёбу на паузу (плата, стипендия 345), и что после неё учёба снова идёт.
//      monthlyBudget на службе — проценты по вкладу с казённым бытом. Прогноз долгов в чужой валюте — по курсу месяца.
//   3. «Старые счета»: «Можно начать закрывать старые счета» с той же суммой (±10%) не приходит снова (защита 275.92
//      сравнивала сумму с полем, которого у пункта нет); «Погасить» — одна запись вместо пачки «Долг закрыт», счёт
//      подписан кредитором, а не «Личный заем».
//  Учёба, которая застыла.
//   4. Финансовый перерыв, академический отпуск и жизнь не в городе программы — пункт «Учёба на паузе · Вуз»
//      (доплатить и вернуться, вернуться, перевестись, отчислиться); уехали из города — учёба на паузе (а не «идёт»),
//      вернулись — снова идёт; место держат год (отпуск — два), потом отчисление записью. Застывшая учёба не мешает
//      начать новую программу: новая её закрывает.
//  Экран и тексты.
//   5. «×» у «Прежние коллеги», «Ищут волонтёров», «Вы подошли · регистр доноров» — пункт уходит до срока отсрочки.
//   6. 345: «Место не дождалось ответа · Вуз» пишется (предложение истекало раньше в monthPath16); виза одобрена, а
//      переезда нет — место пропадает честным текстом, без «Виза или переезд не успевают».
//   7. 337 × 348: окно «Перерыв в работе» — число отклика с волонтёрством и строка о нём.
//   8. 345: часы учёбы на карточке и в окне недели — с дорогой из городка 288 (то же число, что неделя).
//  Длинные жизни.
//   9. Записи: «Новость · Имя» о проекте знакомого — рутина; свадьбы и смерть дальней родни, «Родственников»,
//      партнёров близких — обычные (ближняя родня и близкие от 60 — как были); документы на пребывание, повторённые
//      за два года, — обычные; «Практика завершена» без прибавки не пишется.
//  10. Усыновление — до 55 лет; 298 «Эта зима» — только где топят, не чаще раза в три года и не больше трёх раз;
//      334 «Попросить помощи» — не у тех, кому самим нужен уход; 348 close348 не закрывает чужое окно.
//  Продолжение 274 за мужа: его собственная сеть 347 остаётся его (не «знакомые умершей»).
//  345 после отката: стипендия за успехи у учёбы, начатой прежней сборкой, снова проверяется раз в год.
// Случайные числа игры не тратятся, отрисовка и окна не пишут.

const B27597={};
for(const k of ['autonomousMonth','decisionItems24','decisionRecord24','decisionActive24','openDecision24','dismissKind59','topic270',
 'monthlyBudget','checkBills61','payOldBills61','payDebt','estateDebts58','settleEstateDebts58','budgetHTML27514','arrears282',
 'at27514','studyHours276','studyStart16','startWhy2733','monthPath16','month345','going345','gapMenu337','eff337',
 'transformLife274','decide277','mustFree277','adoptWhy27519','rec298','askCands334','close348','log','marrySoc270'])
 B27597[k]=typeof window[k]==='function'?window[k]:null;
const C97=cfg27597,T97=T27597;

// ---------- общее ----------
function fin97(v,d=0){v=Number(v);return Number.isFinite(v)?v:d;}
function t97(){return fin97(s?.clock?.ticks);}
function st97(){return s.fix27597??={v:1};}
function fill97(t,o={}){return String(t??'').replace(/\{([A-Z])\}/g,(m,k)=>o[k]!==undefined?String(o[k]):'');}
function until97(tick){try{return month273(tick,monthOf273);}catch(e){return String(tick);}}
// На один вызов fn — свой log: drop(title,text) → true выбрасывает запись, строкой — подменяет текст.
function withLog97(edit,fn){
 const L=log;
 log=function(title,text,...r){const x=edit(String(title??''),String(text??''));if(x===true)return;return L.call(this,title,typeof x==='string'?x:text,...r);};
 try{return fn();}finally{log=L;}
}

// ---------- 1. 266: недоимка по налогу ----------
const KT97=C97.tax;
function reserve97(){try{return fin97(c().cost)/12*KT97.reserve;}catch(e){return 0;}}
// Доля самой недоимки (без пени) во всей сумме.
function share97(t){const p=fin97(t?.arrP97,NaN);return p>0&&p<=1?p:1/1.1;}
// Пеня за год на недоимку A в день рождения (тик tick): если рассрочка ещё идёт — пени нет.
function pen97(t,A,tick){
 if(!(A>0))return 0;
 const P=t?.plan97;if(P&&tick<P.to)return 0;
 const pr=A*share97(t),pn=A-pr;
 return Math.max(0,Math.min(KT97.pen*pr,KT97.cap*pr-pn));
}
// Рассрочка, которую прогноз (forecast27514) начал в день рождения внутри окна: {from, to, m}. Читается только внутри
// прогноза (at27514 с остатком — at27514Cash), в ходе месяца — никогда.
var fcTax97=null;
// Остаток к началу месяца, в конце которого день рождения: по нему решается «целиком или рассрочкой» (прогноз видит то
// же число — остаток к началу месяца k с поправкой образа жизни 282, fixes27569). Память страницы, не s.
let cash097=null;
// Потолок: недоимка с пенёй и налогом года — не больше oldCap годовых расходов страны (или самого налога года, если он
// больше): дальше пени нет, лишнее списано.
// 395.2: налог года — целиком; потолок (две годовые суммы расходов) — только у старой недоимки с пеней. Было
// min(всё, max(потолок, налог года)): при налоге года выше потолка старый долг каждый год списывался целиком, при малом —
// срезался и сам налог года, а запись говорила, что «упёрлась пеня».
function capDue97(due,N){let cap=Infinity;try{cap=fin97(c().cost)*KT97.oldCap;}catch(e){}N=Math.max(0,Math.min(fin97(N),due));return cap>0?N+Math.min(due-N,cap):due;}
// Платёж рассрочки на тике расчёта (как строки lines27514): равными долями до конца рассрочки. До 18 лет — нет.
function taxDue97(){
 const t=s?.tax266,P=t?.plan97;
 if(!s||s.dead||!(fin97(s.age)>=18))return 0;
 if(fcTax97&&typeof at27514Cash!=='undefined'&&Number.isFinite(at27514Cash)){const T=t97();if(T>=fcTax97.from&&T<=fcTax97.to)return fcTax97.m;}
 if(!P||!(fin97(t.arrears)>0))return 0;
 const T=t97();if(T<P.from||T>P.to||P.paid===T)return 0;
 const first=Math.max(P.from,fin97(P.last,P.from-1)+1),n=P.to-first+1;if(n<=0)return 0;
 let A=fin97(t.arrears);try{A=fin97(tax266().arrears);}catch(e){}
 return A/n;
}
function taxLine97(L){
 try{
  if(L&&!L.minor){const v=taxDue97();if(v>=.5){const fc=fcTax97&&typeof at27514Cash!=='undefined'&&Number.isFinite(at27514Cash)&&t97()>=fcTax97.from&&t97()<=fcTax97.to;L.out.push({id:'tax27597',label:T97.taxLine,v,note:fill97(T97.taxLineNote,{W:until97((fc?fcTax97:s.tax266.plan97).to)})});}}
 }catch(e){console.error(e);}
 return L;
}
if(typeof lifestyleBase282==='object'&&lifestyleBase282&&typeof lifestyleBase282.lines27514==='function'){
 const b=lifestyleBase282.lines27514;
 lifestyleBase282.lines27514=function(...a){return taxLine97(b.apply(this,a));};
}else if(typeof lines27514==='function'){const b=lines27514;lines27514=function(...a){return taxLine97(b.apply(this,a));};}
function chargeTax97(){
 const t=s?.tax266,P=t?.plan97;if(!P||s.dead||!(fin97(s.age)>=18))return;
 const T=t97(),v=taxDue97();
 if(v>=.5){
  const pay=Math.min(v,Math.max(0,fin97(s.cash)));
  if(pay>0){s.cash-=pay;s.clock.spent=fin97(s.clock.spent)+pay;if(Number.isFinite(s.clock.receiptFinance))s.clock.receiptFinance-=pay;tax266().arrears=Math.max(0,fin97(tax266().arrears)-pay);}
  P.last=T;P.paid=T;
 }
 if(!(fin97(t.arrears)>=.5)){t.arrears=0;delete t.plan97;delete t.arrP97;}
}
if(typeof lifestyleBase282==='object'&&lifestyleBase282&&typeof lifestyleBase282.monthlyFinance==='function'){
 const b=lifestyleBase282.monthlyFinance;
 lifestyleBase282.monthlyFinance=function(...a){const out=b.apply(this,a);try{chargeTax97();}catch(e){console.error(e);}return out;};
}
// Образ жизни 282 откладывал на недоимку 1/12 в месяц — пока идёт рассрочка, она уже в строках.
if(B27597.arrears282)arrears282=function(...a){const P=s?.tax266?.plan97;if(P&&t97()<=P.to)return 0;return B27597.arrears282.apply(this,a);};
// День рождения: налог за год и недоимка — целиком или весь рассрочкой (зовёт taxes266.js).
function taxYear27597(t,base,rate){
 try{st97().tax??={t:t97(),fresh:1};}catch(e){} // новая система уже идёт — поправка старого сохранения не нужна
 const back=Math.max(0,(t.back327||0)-Math.max(0,t.creative||0));
 const parts=[t.business&&'своё дело',t.creative&&'гонорары',t.rent&&'сдача жилья'].filter(Boolean);
 const reset=()=>{t.business=t.creative=t.rent=0;t.free330=0;if(back>0)t.back327=back;else delete t.back327;};
 const T=t97(),A=Math.max(0,fin97(t.arrears)),pen=pen97(t,A,T),N=Math.max(0,Math.round(base*rate));
 const due0=Math.round(A+pen+N),due=Math.round(capDue97(due0,N)),cut=due0-due;
 if(due<=0){reset();t.arrears=0;delete t.plan97;delete t.arrP97;return '';}
 const pr=Math.min(due,A*share97(t)+N);
 // На счёте к началу месяца есть налог и запас на месяц — всё сразу; нет — всё рассрочкой (платёж месяца берёт, сколько
 // есть). Частичной оплаты в день рождения нет: её сумма зависела бы от копеек счёта после всего хода (налог с процентов
 // 294, образ жизни 282), и прогноз с ней не сходился бы.
 const c0=cash097&&cash097.t===T&&cash097.s===s?cash097.v:fin97(s.cash);
 let pay=0;
 if(s.age<18)pay=payExpense23(due,'Налог за год','tax266:'+s.year)?due:0;
 else if(c0-reserve97()>=due)pay=payExpense23(due,'Налог за год','tax266:'+s.year)?due:0;
 reset();
 const rem=due-pay,cutT=cut>=1?fill97(T97.taxCut,{X:money(cut)}):'';
 const head=N>0?fill97(T97.taxFull,{R:Math.round(rate*100),P:parts.join(', ')||'доход',O:A>0?(pen>0?T97.taxOldPen:T97.taxOld):'',X:money(due)}):fill97(A>0&&pen>0?T97.taxOnlyPen:T97.taxOnly,{X:money(due)});
 if(rem<.5){t.arrears=0;delete t.plan97;delete t.arrP97;return head+cutT;}
 t.arrears=rem;t.arrP97=Math.min(1,Math.max(.01,pr/due));
 t.plan97={from:T+1,to:T+KT97.months,last:T,y:s.year};
 const W=until97(T+KT97.months),D=money(rem/KT97.months);
 return fill97(T97.taxNone,{H:N>0&&A>0?T97.taxHboth:N>0?T97.taxHtax:T97.taxHold,X:money(due),D,W})+cutT+(s.age>=18?T97.taxPenNote:T97.taxMinorNote);
}
// Прогноз: день рождения после месяца k (зовёт forecast27514). c0 — остаток к началу месяца k из цикла прогноза
// (поправка образа жизни 282 — inj fixes27569). Налог будущей практики 343 и авторских 326 (их прогнозы вычитают его
// отдельно — tx343/tx326) — часть налога года: при рассрочке он идёт в рассрочку, а их разовое списание гасится.
function taxFc27597(t,rentTax,cash,k,T,c0){
 const N0=Math.max(0,Math.round((typeof taxBase266==='function'?taxBase266(t,0,rentTax):0)*taxRate266()));
 const bd=T+k,ex=[];
 try{if(typeof tx343!=='undefined'&&tx343&&tx343.bd===bd){tx343.orig97??=tx343.due;ex.push(tx343);}}catch(e){}
 try{if(typeof tx326!=='undefined'&&tx326&&tx326.bd===bd){tx326.orig97??=tx326.due;ex.push(tx326);}}catch(e){}
 const X=ex.reduce((n,x)=>n+fin97(x.orig97),0),N=N0+X;
 let A=Math.max(0,fin97(t.arrears));
 if(A>0&&t.plan97){for(let j=1;j<=k;j++)A-=fin97(at27514(j,taxDue97));A=Math.max(0,A);}
 const due=Math.round(fin97(at27514(k+1,()=>capDue97(Math.round(A+pen97(t,A,bd)+N),N))));
 for(const x of ex)x.due=x.orig97;
 if(due<=0)return {pay:0,m:0,n:0};
 let start=Number.isFinite(c0)?c0:cash;
 try{if(k>=2&&typeof fc27569==='object'&&fc27569?.on?.inj)start+=fin97(fc27569.on.inj[k]);}catch(e){}
 if(s.age<18||start-fin97(at27514(k+1,reserve97))>=due)return {pay:Math.max(0,due-X),m:0,n:0};
 for(const x of ex)x.due=0;
 return {pay:0,m:due/KT97.months,n:KT97.months};
}
if(B27597.monthlyBudget)monthlyBudget=function(...a){
 const b=B27597.monthlyBudget.apply(this,a);
 try{
  if(b&&s&&!s.dead&&typeof at27514==='function'){
   if(s.tax266?.plan97&&s.age>=18){const v=fin97(at27514(1,taxDue97));if(v>=.5){b.cost=fin97(b.cost)+v;if(Number.isFinite(b.free))b.free-=v;b.tax27597=v;}}
   // 333: на службе (275.95) проценты по вкладу — с казённым бытом: запас на три месяца меньше.
   if(fin97(b.svc95)>0&&typeof depMonth294==='function'&&typeof baseLines294==='function'&&!(typeof quiet282!=='undefined'&&quiet282>0)&&s.age>=18&&typeof depOn294==='function'&&depOn294()){
    const v=fin97(at27514(1,()=>depMonth294(baseLines294(),s.cash)?.v||0)),was=fin97(b.deposit294),d=(v>=.5?v:0)-was;
    if(Math.abs(d)>=.01){b.income=fin97(b.income)+d;b.free=fin97(b.free)+d;b.deposit294=v>=.5?v:0;}
   }
  }
 }catch(e){console.error(e);}
 return b;
};
// «Долги и залоги»: недоимка строкой.
if(B27597.budgetHTML27514)budgetHTML27514=function(P,F,...r){
 let html=B27597.budgetHTML27514.call(this,P,F,...r);
 try{
  const t=s?.tax266;const A=fin97(t?.arrears);
  if(A>=.5){
   const P2=t.plan97,live=P2&&t97()<P2.to;
   const n=live?Math.max(1,P2.to-Math.max(P2.from,fin97(P2.last,P2.from-1)+1)+1):0;
   const li='<li>'+esc(live?fill97(T97.taxDebt,{X:money(tax266().arrears),D:money(tax266().arrears/n),W:until97(P2.to)}):fill97(T97.taxDebtLate,{X:money(tax266().arrears)}))+'</li>';
   html=html.replace('<p class="none27514">Долгов и залогов нет.</p>','');
   if(html.includes('<ul class="dep27514">'))html=html.replace('<ul class="dep27514">','<ul class="dep27514">'+li);
   else html=html.replace('<div class="options debts27514"></div>','<div class="options debts27514"></div><ul class="dep27514">'+li+'</ul>');
  }
 }catch(e){console.error(e);}
 return html;
};
// Смерть: недоимка — долг наследства.
if(B27597.estateDebts58)estateDebts58=function(id,country,...r){
 const out=B27597.estateDebts58.call(this,id,country,...r);
 try{
  if(id==='player'&&s?.tax266&&fin97(s.tax266.arrears)>=.5&&Array.isArray(out)){
   const t=tax266();out.push({id:'tax27597',amount:fin97(t.arrears)*(typeof fxRate86==='function'?fxRate86(t.country||s.country,country||s.country):1)});
  }
 }catch(e){console.error(e);}
 return out;
};
if(B27597.settleEstateDebts58)settleEstateDebts58=function(q,...a){
 const mine=q&&!q.debtsSettled&&q.person==='player';
 const out=B27597.settleEstateDebts58.call(this,q,...a);
 try{if(mine&&s?.tax266){s.tax266.estate97=fin97(s.tax266.arrears);s.tax266.arrears=0;delete s.tax266.plan97;delete s.tax266.arrP97;}}catch(e){console.error(e);}
 return out;
};
// Старое сохранение: недоимка, выросшая сложным процентом, — не больше oldCap годовых расходов; рассрочка с ближайшего
// месяца. Один раз на жизнь (s.fix27597.tax).
function taxOpen97(){
 if(!s||s.dead||!s.clock||!s.tax266)return;
 const z=st97();if(z.tax)return;
 const t=tax266(),A=fin97(t.arrears);
 z.tax={t:t97()};
 if(!(A>=.5)||t.plan97)return;
 let cap=Infinity;try{cap=fin97(c().cost)*KT97.oldCap;}catch(e){}
 if(cap>0&&A>cap){z.tax.was=A;z.tax.now=cap;t.arrears=cap;t.arrP97=1/(1+KT97.cap);}
 else t.arrP97=1/1.1;
 if(s.age>=18){const T=t97();t.plan97={from:T+1,to:T+KT97.months,last:T,y:s.year,old:1};}
}

// ---------- 2. 333: служба ставит учёбу на паузу — и в прогнозе ----------
// Учёба встаёт месяцем после начала службы (studyHold333 в конце месяца) и снова идёт месяцем после её конца.
function svcPlan97(){try{const dr=typeof st333r==='function'?st333r()?.dr:null;return dr?(dr.serve||dr.plan||null):null;}catch(e){return null;}}
if(B27597.at27514)at27514=function(k,fn,...r){
 let x=null,prev=null;
 try{
  const t=typeof path16==='function'?path16().study:null;
  if(t&&typeof full333svc==='function'&&s&&!s.dead){
   const tick=t97()+fin97(k),on=!!full333svc(tick-1);
   if(on&&t.status!=='paused'){x=t;prev=t.status;t.status='paused';}
   else if(!on&&t.status==='paused'&&t.draft333){const S=svcPlan97();if(S&&tick>S.t0+S.m){x=t;prev=t.status;t.status='active';}}
  }
 }catch(e){console.error(e);}
 try{return B27597.at27514.call(this,k,fn,...r);}finally{if(x)x.status=prev;}
};
// 345: часы учёбы — с дорогой из городка или деревни 288 (неделя считает её же).
if(B27597.studyHours276)studyHours276=function(p,part=false,...r){
 const h=B27597.studyHours276.call(this,p,part,...r);
 try{
  if(p&&fin97(h)>0&&p.level!=='school'&&typeof uniRoad288==='function'&&typeof homeArea288==='function'&&s&&p.country===s.country&&(!p.city||p.city===residenceCity())){
   const a=homeArea288();if(a&&a.kind!=='district'){const road=Math.round(uniRoad288(a)*(part?.3:1)*10)/10;if(road>0)return Math.round((h+road)*10)/10;}
  }
 }catch(e){console.error(e);}
 return h;
};

// ---------- 3. Старые счета ----------
// Отложили «×» или «Напомнить через три месяца» — пункт возвращается (так задумано в 270), но без новой записи, если
// сумма та же; иначе (отказались, оплатили, пропустили) — та же сумма ждёт, пока не изменится (или again месяцев).
function billsSame97(amount){
 const m=st97().bills;
 if(m)return m.cc===s.country&&t97()-fin97(m.t)<C97.bills.again&&Math.abs(amount-fin97(m.a))<=C97.bills.same*fin97(m.a);
 const last=(life61().notices||[]).filter(q=>q&&q.type==='bills').at(-1);
 return !!last&&String(last.note||last.text||'').includes(money(amount))&&t97()-fin97(last.created)<C97.bills.again;
}
if(B27597.checkBills61)checkBills61=function(...a){
 let same=false;
 try{
  if(s&&!s.dead&&s.clock&&s.age>=18&&typeof life61==='function'&&typeof safeRepayment61==='function'){
   const z=life61();
   if(!(z.nextBills>s.clock.ticks)&&!(z.notices||[]).some(q=>q&&q.type==='bills'&&q.status==='offered')){
    const amount=safeRepayment61();
    if(amount>0&&billsSame97(amount)){
     const last=(z.notices||[]).filter(q=>q&&q.type==='bills').at(-1);
     if(last?.status==='paid'){/* погасили часть — счета висят: напоминание как обычно */}
     else if(last?.status!=='later')return null;
     else same=true;
    }
   }
  }
 }catch(e){console.error(e);}
 const q=same?withLog97(t=>t==='Можно начать закрывать старые счета',()=>B27597.checkBills61.apply(this,a)):B27597.checkBills61.apply(this,a);
 try{if(q&&q.type==='bills'&&typeof safeRepayment61==='function'&&!same)st97().bills={a:safeRepayment61(),cc:s.country,t:t97()};}catch(e){console.error(e);}
 return q;
};
// «Погасить»: одна запись — сколько счетов закрыто, без пачки «Долг закрыт · Личный заем».
if(B27597.payOldBills61)payOldBills61=function(...a){
 let n=0;
 const out=withLog97((title)=>{if(title==='Долг закрыт'){n++;return true;}return false;},()=>B27597.payOldBills61.apply(this,a));
 try{const e=s?.log?.[0];if(n>0&&e&&e.title==='Старые счета частично погашены')e.text=String(e.text||'')+fill97(T97.billsClosed,{N:n});}catch(err){console.error(err);}
 return out;
};
// Счёт bill32 закрыт — подпись кредитором, а не «Личный заем».
if(B27597.payDebt)payDebt=function(d,...a){
 if(d?.type!=='bill32')return B27597.payDebt.call(this,d,...a);
 const name=(()=>{try{return debtName27514(d);}catch(e){return 'Счёт';}})();
 return withLog97((title,text)=>title==='Долг закрыт'&&/^Личный заем:/.test(text)?name+text.slice('Личный заем'.length):false,()=>B27597.payDebt.call(this,d,...a));
};

// ---------- 4. Учёба, которая застыла ----------
const KS97=C97.study;
function inProg97(t){try{const p=prog16(t.program);return !!p&&s.country===p.country&&residenceCity()===p.city&&permission16(p.country,'study');}catch(e){return false;}}
function farProg97(t){try{const p=prog16(t.program);return !!p&&(s.country!==p.country||residenceCity()!==p.city);}catch(e){return false;}}
// Почему учёба стоит: 'fin' — финансовый перерыв, 'away' — живёте не в городе программы, 'leave' — академический
// отпуск; '' — учёба идёт или стоит по своей причине (служба 333, возвращение 29 в городе программы).
function frozen97(t){
 if(!t||t.draft333)return '';
 if(t.status==='paused'){
  if(t.financePause44)return 'fin';
  if(t.away97||farProg97(t))return 'away';
  if(t.leave29)return 'leave';
  return '';
 }
 return '';
}
function frozenFrom97(t,k){
 if(k==='away')return fin97(t.away97?.t,fin97(t.leave29?.started,t97()));
 return fin97(t.leave29?.started,t97());
}
function frozenEnd97(t,k){
 const z=s?.fix27597?.study,seen=z&&z.id===t.id?fin97(z.seen,t97()):t97()+1; // ещё не замечена месяцем — заметит ближайший
 return Math.max(frozenFrom97(t,k)+(KS97[k]??12),seen+KS97.notice);
}
function uni97(t){try{return uni16(prog16(t.program)).name;}catch(e){return 'Вуз';}}
function progCity97(t){try{return prog16(t.program).city||'';}catch(e){return '';}}
function pauseTasks97(t,on){
 for(const q of s.clock.tasks.filter(q=>q.kind==='pathResearch'&&q.studyId===t.id)){
  if(on&&q.state!=='paused'){q.pause97=true;q.state='paused';}else if(!on&&q.pause97){q.pause97=false;q.state='running';}
 }
}
function expel97(t,why){
 const x=path16();if(!t||x.study!==t)return false;
 const U=uni97(t),p=prog16(t.program),P=Math.round(fin97(t.progress)),Q=fin97(p?.months,P);
 withLog97((title)=>title==='Учёба прекращена',()=>endStudy16(false));
 if(path16().study===t)return false;
 const z=st97();if(z.study?.id===t.id)delete z.study;
 log(fill97(T97.expelRec[0],{U}),fill97(T97.expelRec[1],{Y:T97.expelWhy[why]||'',P,Q}),'Образование');
 return true;
}
function studyMonth97(){
 if(!s||s.dead||!s.clock)return;
 const x=path16(),t=x.study;
 const z=st97();
 // Когда учебное разрешение одобрено впервые замечено (going345: месяц на начало переезда).
 {const ap={};for(const q of x.permitApplications||[])if(q&&q.kind==='study'&&q.status==='approved')ap[q.id]=fin97(z.appr?.[q.id],t97());if(Object.keys(ap).length)z.appr=ap;else delete z.appr;}
 if(!t){delete z.study;return;}
 // 395.5: учёба идёт — прежняя отметка отпуска или перерыва устарела (pauseStudy16 и tuitionConsume44 её не снимают); иначе выезд и возвращение считали её отпуском и отчисляли.
 if(t.status!=='paused'&&t.leave29&&!t.financePause44)delete t.leave29;
 // Уехали из города программы — учёба на паузе (а не «идёт»), вернулись — снова идёт.
 if(t.status!=='paused'&&!t.draft333&&String(t.blocked||'').startsWith('Нужны проживание')&&farProg97(t)&&!(typeof courtCustody94==='function'&&courtCustody94())){
  t.status='paused';t.away97={t:t97(),city:progCity97(t),leave:!!t.leave29};t.leave29??={started:t97(),review:t97()+KS97.away};pauseTasks97(t,true);
  log(fill97(T97.awayRec[0],{U:uni97(t)}),fill97(T97.awayRec[1],{C:progCity97(t),W:until97(frozenEnd97(t,'away'))}),'Образование');
 }else if(t.status==='paused'&&t.away97?.leave&&inProg97(t)){
  // 395.2: уехали в академическом отпуске и вернулись — отпуск продолжается (раньше кончался сам)
  delete t.away97;
 }else if(t.status==='paused'&&t.away97&&!t.financePause44&&inProg97(t)){
  t.status='active';delete t.away97;delete t.leave29;t.blocked=null;pauseTasks97(t,false);
  if(z.study?.id===t.id)delete z.study;
  log(fill97(T97.backRec[0],{U:uni97(t)}),T97.backRec[1],'Образование');
  return;
 }
 const k=frozen97(t);
 if(!k){if(z.study?.id===t.id)delete z.study;return;}
 // Пауза после возвращения 29 или выезда — срок от первого месяца, когда её заметили (не сдвигается каждый месяц).
 if(k==='away'&&!t.away97)t.away97={t:t97(),city:progCity97(t),leave:!!t.leave29}; /* 395.2: в отпуске — запомнить */
 if(z.study?.id!==t.id||z.study.k!==k)z.study={id:t.id,k,seen:t97()};
 if(t97()>=frozenEnd97(t,k))expel97(t,k);
}
// Пункт «Ожидают ответа».
function studyItem97(){
 try{
  if(!s||s.dead||s.age<16)return null;
  const t=path16().study,k=frozen97(t);if(!k)return null;
  const end=frozenEnd97(t,k);
  return {ref:{kind:'study97',id:t.id},q:{status:'offered'},title:fill97(T97.frozenTitle,{U:uni97(t)}),note:T97.frozenNote[k],expires:end};
 }catch(e){return null;}
}
function frozenMenu97(){
 const t=path16().study,k=frozen97(t);
 if(!k){if(typeof closeModal==='function')closeModal();return;}
 const U=uni97(t),W=until97(frozenEnd97(t,k)),p=prog16(t.program),opts=[];
 let left=0;
 if(k==='fin'){try{const i=tuitionInvoice44(t);left=i?Math.max(0,tuitionQuote44(t,i).left):0;}catch(e){left=0;}}
 const far=farProg97(t),noRight=!far&&!inProg97(t);
 const text=fill97(T97.frozenText[k==='away'&&!far?'right':k],{X:money(left),W,C:p?.city||''});
 const placeWhy=far?fill97(T97.frozenNoCity,{C:p?.city||''}):noRight?T97.frozenNoRight:'';
 if(k==='fin'){
  const lab=left>=1?fill97(T97.frozenPay,{X:money(left)}):T97.frozenBack;
  const why=placeWhy||(left>fin97(s.cash)?fill97(T97.frozenNoMoney,{X:money(left)}):'');
  opts.push({label:lab,disabled:!!why,why,hint:why,fn:()=>{
   try{const offer=tuitionOffer44();if(left>0&&offer)tuitionPayNow44(offer,left);}catch(e){console.error(e);}
   const i=tuitionInvoice44(t);
   if(i&&i.status!=='funded'){toast(T97.frozenNoMoney.replace('{X}',money(left)));return frozenMenu97();}
   if(path16().study===t&&t.status==='paused')pauseStudy16();
   save();render();if(typeof closeModal==='function'&&path16().study?.status!=='paused')closeModal();
  }});
 }else if(k==='leave'){
  const why=placeWhy;
  opts.push({label:T97.frozenBack,disabled:!!why,why,hint:why,fn:()=>{if(path16().study===t&&t.status==='paused')pauseStudy16();save();render();}});
 }
 opts.push({label:T97.frozenTransfer,hint:T97.frozenTransferHint,fn:()=>{endStudy16(true);save();render();if(typeof closeModal==='function')closeModal();}});
 opts.push({label:T97.frozenQuit,fn:()=>show(T97.frozenQuitAsk,fill97(T97.frozenQuitText,{P:Math.round(fin97(t.progress)),Q:fin97(p?.months)}),[
  {label:T97.frozenQuitYes,fn:()=>{expel97(t,'self');save();render();if(typeof closeModal==='function')closeModal();}},
  {label:T97.frozenClose,fn:frozenMenu97}])});
 opts.push({label:T97.frozenClose,fn:()=>{if(typeof closeModal==='function')closeModal();}});
 return show(fill97(T97.frozenTitle,{U}),text,opts);
}
window.frozenMenu97=frozenMenu97;
// Новая программа при застывшей учёбе: сначала все проверки старта, как будто прежней нет (город, право, деньги, кредит,
// набор 345, неделя 276); прежняя закрывается переводом — только если новая действительно началась.
function frozenNow97(){const t=path16().study;return t&&frozen97(t)&&!s.studyTrack&&!s.study?t:null;}
if(B27597.startWhy2733)startWhy2733=function(...a){
 const t=frozenNow97();
 if(!t)return B27597.startWhy2733.apply(this,a);
 const x=path16();x.study=null;
 try{return B27597.startWhy2733.apply(this,a);}finally{if(x.study===null)x.study=t;}
};
function closeOld97(t,nw){
 const x=path16(),U=uni97(t),p=prog16(t.program),P=Math.round(fin97(t.progress)),Q=fin97(p?.months,P),C=Math.round(fin97(nw.progress));
 // Кредит новой программы endStudy16 (activateLoans16) не трогает; разрешение на учёбу в той же стране — тоже.
 const loans=(s.debts||[]).filter(d=>d&&d.pathStudy&&!d.activated).map(d=>[d,{activated:d.activated,student:d.student,rate:d.rate,payment:d.payment}]);
 const np=prog16(nw.program),permits=(x.permits||[]).filter(q=>q&&q.source===t.application&&np&&q.country===np.country).map(q=>[q,q.expires]);
 x.study=t;
 try{withLog97(title=>title==='Начат перевод'||title==='Учёба прекращена',()=>endStudy16(true));}
 finally{
  x.study=nw;x.transfer=null;
  for(const [d,o] of loans)if(d.studyId!==t.id)Object.assign(d,o);
  for(const [q,e] of permits)q.expires=e;
 }
 const z=s.fix27597;if(z?.study?.id===t.id)delete z.study;
 log(fill97(T97.moveRec[0],{U}),fill97(C>=1?T97.moveRec[1]:T97.moveRec[2],{P,Q,C}),'Образование');
}
if(B27597.studyStart16)studyStart16=function(id,...r){
 const x=path16(),t=frozenNow97();
 if(!t||t.application===id)return B27597.studyStart16.call(this,id,...r);
 const tr0=x.transfer;
 x.study=null;x.transfer={program:t.program,progress:t.progress};
 let out,nw=null;
 try{out=B27597.studyStart16.call(this,id,...r);nw=x.study;}
 finally{
  if(nw&&nw!==t){try{closeOld97(t,nw);}catch(e){console.error(e);x.study=nw;}}
  else{x.study=t;x.transfer=tr0;}
 }
 return out;
};
// Отчисление — дата, которую прогноз видит: учёба снята после неё (кредит — со следующего месяца), незачтённый взнос
// возвращается в месяц отчисления (только в прогнозе — месяц возвращает его сам), пометка «отчисление».
function expelAt97(){
 try{
  const t=path16().study,k=frozen97(t);if(!k||!s||s.dead)return null;
  return Math.max(frozenEnd97(t,k),fin97(s.clock.ticks)+1);
 }catch(e){return null;}
}
if(typeof studyEnd27514==='function'){
 const b=studyEnd27514;
 studyEnd27514=function(...a){const e=expelAt97();return e!=null?e:b.apply(this,a);};
}
function refund97(){
 try{const t=path16().study,i=t&&typeof tuitionInvoice44==='function'?tuitionInvoice44(t):null;return i&&i.status==='open'?fin97(i.personal)*(typeof fxRate86==='function'?fxRate86(i.country):1):0;}catch(e){return 0;}
}
let expelFc97=null;
if(typeof lines27514==='function'){
 const b=lines27514;
 lines27514=function(...a){
  const L=b.apply(this,a);
  try{if(L&&!L.minor&&expelFc97!=null&&t97()===expelFc97.e&&expelFc97.v>=.5&&typeof at27514Cash!=='undefined'&&Number.isFinite(at27514Cash))L.inc.push({id:'refund27597',label:T97.refundLine,v:expelFc97.v});}catch(e){console.error(e);}
  return L;
 };
}
if(typeof forecast27514==='function'){
 const b=forecast27514;
 forecast27514=function(...a){
  const keep=expelFc97;const e=expelAt97();expelFc97=e!=null?{e,v:refund97()}:null;
  let out;try{out=b.apply(this,a);}finally{expelFc97=keep;}
  try{if(e!=null&&Array.isArray(out)){const row=out.find(r=>r.tick===e);if(row&&!row.notes.includes(T97.expelNote))row.notes.push(T97.expelNote);}}catch(err){console.error(err);}
  return out;
 };
}

// ---------- 5. «Ожидают ответа»: «×» у 347 и 348, пункт застывшей учёбы ----------
const snooze97=new Set(['col347','vol348','marrow348']);
if(B27597.decisionItems24)decisionItems24=function(...a){
 let list=B27597.decisionItems24.apply(this,a);
 try{
  if(Array.isArray(list)&&typeof snoozed270==='function')list=list.filter(i=>!(i&&i.ref&&snooze97.has(i.ref.kind)&&snoozed270(i.ref,i.q)));
  const it=studyItem97();
  if(it&&Array.isArray(list)&&!(typeof snoozed270==='function'&&snoozed270(it.ref,it.q)))list=typeof merge27571==='function'?merge27571(list,[it]):[...list,it];
 }catch(e){console.error(e);}
 return list;
};
if(B27597.decisionRecord24)decisionRecord24=function(ref,...a){return ref?.kind==='study97'?{status:'offered'}:B27597.decisionRecord24.call(this,ref,...a);};
if(B27597.decisionActive24)decisionActive24=function(ref,...a){return ref?.kind==='study97'?!!studyItem97():B27597.decisionActive24.call(this,ref,...a);};
if(B27597.openDecision24)openDecision24=function(kind,id,...a){return kind==='study97'?frozenMenu97():B27597.openDecision24.call(this,kind,id,...a);};
if(B27597.dismissKind59)dismissKind59=function(ref,...a){return ref?.kind==='study97'?(decisionActive24(ref)?'snooze':null):B27597.dismissKind59.call(this,ref,...a);};
if(B27597.topic270)topic270=function(ref,q,...a){return ref?.kind==='study97'?'study97':B27597.topic270.call(this,ref,q,...a);};

// ---------- 6. 345: место, которое не дождалось ответа; виза есть, переезда нет ----------
if(B27597.monthPath16)monthPath16=function(...a){
 let off=[],busy=false;
 try{
  const x=path16();
  busy=x.applications.some(q=>['accepted','enrolled'].includes(q.status))||!!x.study;
  off=x.applications.filter(q=>q&&q.v345&&q.status==='offered'&&Number.isFinite(q.expires)&&q.expires<t97()+1);
 }catch(e){off=[];}
 const out=B27597.monthPath16.apply(this,a);
 try{
  if(!busy&&typeof adm345T==='object'&&typeof fill345==='function')
   for(const q of off)if(q.status==='expired'&&!q.lapse97){q.lapse97=1;log(fill345(adm345T.lapseOfferTitle,{U:uniName345(q)}),adm345T.lapseOffer,'Образование');}
 }catch(e){console.error(e);}
 return out;
};
if(B27597.going345)going345=function(a,p,...r){
 const g=B27597.going345.call(this,a,p,...r);
 try{
  if(g){
   const x=path16();
   const sub=x.permitApplications.some(q=>q.kind==='study'&&q.source===a.id&&q.status==='submitted');
   const mv=s.clock.tasks.some(t=>t.kind==='pathMove'&&t.source===a.id&&!['completed','cancelled'].includes(t.state));
   const ok=x.permitApplications.some(q=>q.kind==='study'&&q.source===a.id&&q.status==='approved');
   const seen=Math.min(...x.permitApplications.filter(q=>q.kind==='study'&&q.source===a.id&&q.status==='approved').map(q=>fin97(s.fix27597?.appr?.[q.id],Infinity)));
   // Разрешение одобрено раньше этого месяца, а переезд так и не начат — место не держат (в месяц одобрения — держат).
   if(ok&&!sub&&!mv&&!(s.age<18)&&seen<t97()){a.v345&&(a.v345.nomove97=1);return false;}
  }
 }catch(e){console.error(e);}
 return g;
};
if(B27597.month345)month345=function(...a){
 // Стипендия за успехи у учёбы, начатой прежней сборкой (откат): продление раз в год — от начала учёбы.
 try{
  const x=path16(),t=x.study,ap=t&&x.applications.find(q=>q.id===t.application),sc=ap?.scholarship;
  if(t&&sc?.v345&&sc.kind345==='merit'&&sc.status==='awarded'&&!Number.isFinite(sc.rev345))sc.rev345=Math.max(t97()+1,Number.isFinite(t.start345)?t.start345+12:t97()+12);
 }catch(e){console.error(e);}
 const L=log;
 // Место пропало потому, что виза есть, а переезда нет: честный текст вместо «Семестр начался без вас».
 log=function(title,text,...r){
  try{
   if(typeof adm345T==='object'&&text===adm345T.lapse){const ap=path16().applications.find(q=>q.v345?.nomove97&&q.status==='expired'&&fill345(adm345T.lapseTitle,{U:uniName345(q)})===title);if(ap){delete ap.v345.nomove97;text=T97.noMove;}}
  }catch(e){}
  return L.call(this,title,text,...r);
 };
 try{return B27597.month345.apply(this,a);}finally{log=L;}
};

// ---------- 7. 337 × 348: «Перерыв в работе» с волонтёрством ----------
if(B27597.gapMenu337&&B27597.eff337){
 gapMenu337=function(...a){
  let k=0;try{k=typeof cvK348==='function'?fin97(cvK348(s.country)):0;}catch(e){k=0;}
  if(!(k>0))return B27597.gapMenu337.apply(this,a);
  const ef=eff337,sh=show;
  eff337=function(...q){const E=ef.apply(this,q);if(E&&E.src==='gap'&&E.pen>0)return {...E,pen:E.pen*(1-k),vol97:k};return E;};
  show=function(title,text,opts,...r){
   show=sh;
   try{
    const nc=typeof nextCard273!=='undefined'?nextCard273:null;
    if(nc&&nc.kind==='gap337'&&typeof nc.build==='function'){const b=nc.build;nc.build=(...x)=>{const card=b(...x);try{const i=card.rows.findIndex(r=>r.label===T337.rowOdds);card.rows.splice(i<0?card.rows.length:i+1,0,{label:T97.gapVol,value:fill97(T97.gapVolV,{X:Math.round(k*100)})});}catch(e){}return card;};}
   }catch(e){console.error(e);}
   return sh.call(this,title,text,opts,...r);
  };
  try{return B27597.gapMenu337.apply(this,a);}finally{eff337=ef;show=sh;}
 };
 try{window.gapMenu337=gapMenu337;}catch(e){}
}

// ---------- 8. Продолжение 274 за мужа: его сеть 347 остаётся его ----------
if(B27597.transformLife274)transformLife274=function(F,O,R,deceasedId,...rest){
 const mine=new Map();
 try{for(const p of O?.people||[])if(p&&R&&p.via347===R.id&&p.id!==R.id)mine.set(p.id,{role:p.role,bond:p.bond,inner:p.inner?{...p.inner}:null});}catch(e){console.error(e);}
 const out=B27597.transformLife274.call(this,F,O,R,deceasedId,...rest);
 try{
  for(const p of F?.people||[]){
   if(!p)continue;
   if(Array.isArray(p.knows347))p.knows347=p.knows347.filter(id=>id!=='player');
   const o=mine.get(p.id);
   if(o&&p.alive!==false){
    delete p.inherited274;delete p.via347;delete p.introducedBy19;
    if(['Знакомый','Друг','Коллега','Знакомство'].includes(o.role))p.role=o.role;
    p.bond=fin97(o.bond,p.bond);if(o.inner)p.inner={...o.inner,desire:0};
   }
  }
 }catch(e){console.error(e);}
 return out;
};

// ---------- 9. Записи: что обязательно, что обычно ----------
const permit97=new Set(['Документы приняты к рассмотрению','Разрешение одобрено','Разрешение истекло','Отказ в разрешении']);
let subj97=null,low97=false;
if(B27597.marrySoc270)marrySoc270=function(host,...a){const k=subj97;subj97=host?.id||null;try{return B27597.marrySoc270.call(this,host,...a);}finally{subj97=k;}};
function near97(p){
 if(!p)return true;
 if(['Партнер','Бывший партнер','Друг'].includes(p.role))return true;
 if(fin97(p.bond)>=C97.far.bond)return true;
 try{if(typeof near2781_96==='function')return near2781_96(p);}catch(e){}
 return true;
}
function deadByName97(name){
 const L=(s.people||[]).filter(p=>p&&p.alive===false&&p.name===name);
 return L.length===1?L[0]:null;
}
if(B27597.decide277)decide277=function(cls,title,direct,tag,text,own,...rest){
 try{
  if(s&&['must','important'].includes(cls)){
   const t=String(title||'');let low=false;
   if(permit97.has(t)){const Y=fin97(s.year);low=(s.log||[]).some(e=>e&&e.title===t&&Y-fin97(e.year,-99)<C97.permit.gap/12);}
   else if(/^Свадьба · /.test(t)&&subj97){const p=(s.people||[]).find(x=>x.id===subj97);low=!!p&&!near97(p);}
   else if(String(tag)==='Утрата'){const m=/^Умерл?а? (.+)$/.exec(t);const p=m?deadByName97(m[1]):null;low=!!p&&!near97(p)&&(p.role==='Родственник'||p.role==='Партнёр близкого'||/партн/i.test(String(typeof kinLabel2757==='function'?kinLabel2757(p):'')));}
   if(low){low97=true;try{return B27597.decide277.call(this,'ordinary',title,direct,tag,text,own,...rest);}finally{low97=false;}}
  }
 }catch(e){console.error(e);}
 return B27597.decide277.call(this,cls,title,direct,tag,text,own,...rest);
};
if(B27597.mustFree277)mustFree277=function(...a){if(low97)return false;return B27597.mustFree277.apply(this,a);};
// «Практика завершена · …» и «Навык обновлён · …» без прибавки — без записи.
if(B27597.log)log=function(title,text,...r){
 try{
  if(/^(Практика завершена|Навык обновлён) · /.test(String(title||''))){
   const m=/было (\d+(?:[.,]\d+)?), стало (\d+(?:[.,]\d+)?)/.exec(String(text||''))||/(\d+(?:[.,]\d+)?) → (\d+(?:[.,]\d+)?)/.exec(String(text||''))||/снова (\d+(?:[.,]\d+)?) \(было (\d+(?:[.,]\d+)?)\)/.exec(String(text||''));
   if(m&&m[1]===m[2])return;
  }
 }catch(e){}
 return B27597.log.call(this,title,text,...r);
};

// ---------- 10. Мелочи длинных жизней ----------
if(B27597.adoptWhy27519)adoptWhy27519=function(...a){
 const w=B27597.adoptWhy27519.apply(this,a);
 if(w)return w;
 try{if(s&&fin97(s.age)>C97.adopt.max)return fill97(T97.adoptOld,{N:C97.adopt.max});}catch(e){}
 return w;
};
if(B27597.rec298)rec298=function(key,...a){
 if(key==='pvp-07'){
  try{
   const W=C97.winter,z=st97(),w=z.win??={n:0,t:-999};
   if(W.hot.includes(s.country)||w.n>=W.max||t97()-w.t<W.gap)return false;
   const ok=B27597.rec298.call(this,key,...a);
   if(ok){w.n++;w.t=t97();}
   return ok;
  }catch(e){console.error(e);}
 }
 return B27597.rec298.call(this,key,...a);
};
if(B27597.askCands334)askCands334=function(A,...r){
 const keep=s.people;
 try{
  s.people=(keep||[]).filter(p=>!(p&&(p.parentHealth143?.status==='active'||fin97(p.aging58?.need)>=5)));
  return B27597.askCands334.call(this,A,...r);
 }finally{s.people=keep;}
};
if(B27597.close348)close348=function(...a){
 try{const m=document.getElementById('modal');if(m&&!m.open)return;}catch(e){}
 return B27597.close348.apply(this,a);
};

// Остаток к началу месяца (для решения «целиком или рассрочкой» в день рождения этого месяца).
if(typeof advanceMonth==='function'){const b=advanceMonth;advanceMonth=function(...a){try{if(s&&s.clock)cash097={t:t97()+1,v:fin97(s.cash),s};}catch(e){}return b.apply(this,a);};}
// ---------- месяц и открытие ----------
if(B27597.autonomousMonth)autonomousMonth=function(...a){
 const out=B27597.autonomousMonth.apply(this,a);
 try{studyMonth97();}catch(e){console.error(e);}
 return out;
};
function open97(){try{taxOpen97();}catch(e){console.error(e);}}
try{
 if(typeof open27569!=='undefined'&&Array.isArray(open27569)){
  const i=open27569.findIndex(x=>x[0]==='bootstrap61.js');
  open27569.splice(i<0?open27569.length:i,0,['fixes27597.js',()=>open97()]);
 }
}catch(e){console.error(e);}
try{if(typeof s!=='undefined'&&s&&s.clock&&Array.isArray(s.people)&&s.people.length)open97();}catch(e){console.error(e);}
