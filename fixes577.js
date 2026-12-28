'use strict';
// 577 «Богатая старость» (CHANGES-577.txt). Основание — прогон 568 (docs/plans/diversity/report-568.md): у половины
// героев к 70 годам больше 300 месяцев расходов. Причина (прогон, CHANGES-577): образ жизни 282 тратит долю свободных
// денег месяца (0,78 у «Как все», перед пенсией до ×0,6), остальное ложится на счёт — всю жизнь, без предела; на сам
// запас не смотрит никто, кроме «Трат из накоплений» 378 с 67 лет. Двадцать–тридцать процентов заработка сорок лет
// подряд, проценты по вкладу и наследство родителей — к пенсии двадцать–сорок лет расходов.
// • Запас сверх нужного понемногу уходит на жизнь: с cfg577.age лет, если деньги (счёт к началу месяца, вложения 378 по
//   цене месяца, вклады 455) больше нужного запаса keep (по возрасту, в месяцах корзины страны), — доля rate излишка за
//   год, в месяц. Со счёта — не ниже reserve месяцев корзины; вложения и вклады не продаются. С 67 лет (C378.spend.age)
//   запас тратят «Траты из накоплений» 378 — эта строка молчит (выключатель тех трат её не возвращает).
// • Есть взрослые дети — себе не больше 1 − kids.share бюджета, до kids.share — тем из них, у кого своих денег меньше
//   kids.low месяцев корзины (не больше нужного), им в кошелёк по курсу; так же делится бюджет 378 с 67 лет.
// • Строка «Сверх обычного — из накоплений» и «Помощь детям · Имя» — во внешних lines27514 (образ жизни 282 их не
//   считает обязательными; банк, настроение 344, бедность 298 их не видят — Z378.quiet и quiet282), monthlyBudget —
//   at27514(1, …), списание — после месяца внутри lifestyleBase282.monthlyFinance (после 378), по деньгам к началу
//   месяца (cashStart378) — прогноз = факт.
// • Бедные и те, у кого запас меньше нужного, — без изменений.
// Под navigator.webdriver — только с window.__fix577On. Отрисовка не пишет в s, случайные числа игры не тратятся.
const wd577=(()=>{try{return typeof navigator!=='undefined'&&!!navigator.webdriver;}catch(e){return false;}})();
function lab577(){return !wd577||!!window.__fix577On;}
const fin577=(v,d=0)=>Number.isFinite(v)?v:d;
const B577={};
for(const k of ['monthlyBudget','transformLife274'])B577[k]=typeof window[k]==='function'?window[k]:null;
const Z577={busy:0,held:null,fc:null};

function adult577(){return !!(s&&!s.dead&&s.clock&&s.age>=cfg577.age&&countries[s.country]);}
function E577(){return Math.max(1,fin577(typeof c==='function'&&countries[s.country]?c().cost:0)/12);}
function tbl577(T,x){
 if(x<=T[0][0])return T[0][1];
 for(let i=1;i<T.length;i++)if(x<=T[i][0]){const [a,va]=T[i-1],[b,vb]=T[i];return va+(vb-va)*(x-a)/(b-a);}
 return T[T.length-1][1];
}
function keep577(age){return tbl577(cfg577.keep,age);}
function rate577(age){return tbl577(cfg577.rate,age);}
// С 67 лет (378) — траты из накоплений 378.
function old577(){
 const on=typeof on378==='function'&&on378()&&typeof C378!=='undefined'&&C378.spend;
 return !!on&&s.age>=C378.spend.age;
}
function tick577(){return s?.clock?.ticks??0;}
// «Дополнительные траты» (выключатель в «Вложениях», 378): выключены — не тратит и не помогает ни 577, ни 378.
function extra577(){return typeof spendOn378!=='function'||spendOn378();}
function cash577(){return typeof cashStart378==='function'?fin577(cashStart378(),fin577(s.cash)):fin577(s.cash);}
// 577 и 578: деньги без того, что причитается другим; старый долг 578 (left578 внутри cashStart378) — один раз.
function raw577(){return typeof cashRaw378==='function'?fin577(cashRaw378(),fin577(s.cash)):cash577();}
function own578cash577(){return Math.min(cash577(),raw577()-owed577());}
// Вклады 455 на сегодня — без тех, чей срок прошёл раньше этого месяца (577 по проверке): в прогнозе закрытый вклад
// остаётся в списке, а его деньги уже на счёте (строка dep455) — без отбора запас считался бы дважды и прогноз
// расходился с месяцем (у месяца вклад к этому времени уже снят).
function dep577(){
 const z=s.money455,L=z&&Array.isArray(z.dep)?z.dep:null;
 if(typeof depNow455!=='function'||!L||!L.length)return 0;
 const t=tick577(),live=typeof depEff455==='function'?L.filter(d=>depEff455(d)>=t):L;
 if(live.length===L.length)return fin577(depNow455());
 if(!live.length)return 0;
 z.dep=live;try{return fin577(depNow455());}finally{z.dep=L;}
}
// Уже причитается другим (577, ревью): просроченные счета без графика и недоимка налога 266 с пеней — не запас.
function owed577(){
 let v=0;
 try{if(typeof overdue282==='function')v+=fin577(overdue282());}catch(e){console.error(e);}
 try{if(typeof arrears282==='function')v+=fin577(arrears282())*12;}catch(e){console.error(e);}
 return v;
}
// Чего доход этого месяца не покроет (577, ревью): обязательные строки (в них и автопополнение 378, и свадьба 359),
// платежи по долгам по графику и шаги своих планов 385, 412, 484, 535 (они вне обязательных строк) минус приходы;
// life — ещё и «Образ жизни» 282: после потери дохода привычка месяцами берёт из запаса, и списывается она после.
// Без этого те же деньги на счёте уходили бы дважды и запас reserve проседал.
function short577(life){
 if(typeof baseLines282!=='function')return 0;
 const sum=l=>(l||[]).reduce((n,x)=>n+fin577(x?.v),0);
 const L=calm282(()=>baseLines282());
 let need=sum(L.out)+fin577(debtPay282()),have=sum(L.inc);
 if(life&&typeof amountAt282==='function'){const r=amountAt282(L);if(r){need+=fin577(r.amount);have+=fin577(r.irr);}}
 for(const f of ['due385','due412','tripDue412','due535'])try{if(typeof window[f]==='function')need+=fin577(window[f]());}catch(e){console.error(e);}
 try{if(typeof due484==='function'){const d=due484();if(d){need+=fin577(d.out);have+=fin577(d.dep);}}}catch(e){console.error(e);}
 return Math.max(0,need-have);
}
// Платежи по кредитам, ипотеке и займам за loanMonths месяцев после текущего (текущий — в short577, дважды не берётся):
// по графику «Долгов и залогов», с настоящим остатком и сроком. Счета bill32 сюда не входят (просроченные — в owed577,
// они же — долги 578). В прогнозе график снят один раз на его начале (Z577.fc): остаток долга по месяцам там не меняется.
function loans577(){
 if(!lab577()||!s||s.dead||typeof debts27514!=='function')return 0;
 if(!(s.debts||[]).some(d=>d.balance>.01&&(d.type==='bank'||d.type==='friend')))return 0;
 const n=cfg577.loanMonths,t=tick577(),F=Z577.fc;
 let list=null,from=1;
 try{
  if(F&&F.s===s&&t>F.T){list=F.list;from=t-F.T;}
  else{const x=s.clock,T=x.ticks;x.ticks=T-1;try{list=debts27514(n+1);}finally{x.ticks=T;}}
 }catch(e){console.error(e);return 0;}
 let v=0;
 for(const q of list||[])if(q.d&&(q.d.type==='bank'||q.d.type==='friend'))for(let i=from;i<from+n;i++)v+=fin577(q.pays?.[i]);
 return v;
}
// Что в запасе занято: уже причитающееся и будущие платежи.
function guard577(){return lab577()?{owed:owed577(),loans:loans577()}:{owed:0,loans:0};}
// То же для «Трат из накоплений» 378 (они идут с 67 лет и списываются после месяца — считать надо по его началу).
function held577(){
 const none={owed:0,short:0,loans:0};
 if(!lab577()||!s||s.dead||Z577.busy)return none;
 const H=Z577.held;
 if(H&&H.s===s&&H.t===tick577())return H.v;
 Z577.busy++;
 try{return {owed:owed577(),short:short577(false),loans:loans577()};}catch(e){console.error(e);return none;}finally{Z577.busy--;}
}
// Деньги, что считаются запасом: счёт к началу месяца, вложения 378, вклады 455, минус то, что уже причитается. Всё — как
// к началу месяца: месяц считает план до своих дел (до покупок автопополнения 378 и закрытия вкладов 455), прогноз — на
// тике месяца.
function wealth577(){
 let w=own578cash577();
 try{if(typeof value378==='function'&&s.invest378)w+=fin577(value378(tick577()));}catch(e){}
 try{if(s.money455)w+=dep577();}catch(e){}
 return w;
}
// Свой заработок месяца (зарплата, пенсия, пособие — own27514 на текущем тике): у кого он больше incK средних месячных
// зарплат страны, у того и нужный запас больше — в его мерке (богатым — больше, обычным — как в таблице). Мерка —
// средняя зарплата, а не корзина: зарплаты за жизнь растут быстрее цен (294), и к шестидесяти «три корзины» —
// обычный заработок.
function own577(){try{return typeof own27514==='function'?fin577(own27514()):0;}catch(e){return 0;}}
function scale577(own){
 const W=Math.max(1,fin577(typeof c==='function'&&countries[s.country]?c().wage:0)/12);
 const o=own==null?own577():own;
 return Math.max(1,fin577(o)/(cfg577.incK*W));
}
// Нужный запас в деньгах: по возрасту (× мерка заработка) и суммы своих целей «Накопить» 314.
function keepE577(own){
 let k=keep577(s.age)*E577()*scale577(own);
 try{
  if(typeof need314==='function'&&typeof active296==='function')for(const g of active296())if(g&&g.kind==='save'){const n=need314(g);if(!n.gone)k+=fin577(n.need);}
 }catch(e){}
 return k;
}
function jailed577(){
 try{const A=typeof heroAway416==='function'?heroAway416(tick577()):null;return !!(A&&A.why==='jail');}catch(e){return false;}
}
// ---------- помощь взрослым детям ----------
// Есть взрослые дети — из бюджета месяца (577 до 67 лет, 378 после) себе не больше 1 − share, детям — до share и не
// больше, чем не хватает до low месяцев их корзины. Невыданное никуда не тратится: остаётся в накоплениях.
function own577kids(){
 const out=[];
 for(const p of s.people||[]){
  if(!p||p.alive===false||!(fin577(p.age)>=cfg577.kids.age))continue;
  if(!(typeof ownChild53==='function'?ownChild53(p):p.bio27?.parents?.includes('player')))continue;
  const cc=p.cc548||p.country;if(cc&&countries[cc])out.push({p,cc});
 }
 return out;
}
function limit577(cc){return cfg577.kids.low*Math.max(1,fin577(countries[cc]?.cost)/12);}
// Кошелёк ребёнка после обычного месяца на тике t — та же wallet308, что у самого месяца (family27 — у родни с bio27,
// autonomy55 — у остальных); случайные поступления и траты сюда не входят. Чистая: память платежа 308 возвращается.
function flow577(p,w,t){
 if(typeof wallet308!=='function')return w;
 const C=countries[p.country],x=s.clock,T=x.ticks,key=p.id+'|'+t,memo=typeof paid308!=='undefined'?paid308:null,old=memo?.get(key);
 let I,more=0;
 try{
  x.ticks=t;
  if(p.bio27){I=C.wage*(p.bio27.job?.incomeRatio??p.bio27.pension??0)/12;more=typeof kidsPay308==='function'?kidsPay308(p):0;}
  else{
   const a=p.agency55;if(!a||(typeof householdDeal54==='function'&&householdDeal54()?.person===p.id))return w;
   const work=p.occupation&&!/поиск|не работа|учит/i.test(p.occupation);
   I=(p.age>=67?a.pension||C.wage*.3:a.job?C.wage*(a.job.incomeRatio||.8):work?C.wage*.8:0)*(a.plan?.kind==='study'?.5:1)/12;
  }
  return fin577(wallet308(p,w,I,C.cost*.65/12,more),w);
 }catch(e){console.error(e);return w;}
 finally{x.ticks=T;if(memo){if(old)memo.set(key,old);else memo.delete(key);}}
}
// Кошелёк к началу месяца на тике t: в прогнозе — от начала прогноза через обычные месяцы и уже посчитанную помощь.
function wallet577(p,t){
 let w=Math.max(0,fin577(p.privateCash));
 const F=Z577.fc;
 if(F&&F.s===s)for(let u=F.T+1;u<t;u++)w=flow577(p,w,u)+fin577(F.gifts[u]?.[p.id]);
 return w;
}
// Кому и сколько не хватает в этом месяце: need — в деньгах страны жительства героя.
function kids577(){
 const out=[],t=tick577();
 for(const {p,cc} of own577kids()){
  const need=limit577(cc)-flow577(p,wallet577(p,t),t);
  if(need>0)out.push({p,cc,need:need*(fin577(typeof fxRate86==='function'?fxRate86(cc,s.country):1,1)||1)});
 }
 return out;
}
// Бюджет месяца → себе (self), детям (kids: v — в деньгах героя, add — в деньгах ребёнка), всего уйдёт (total).
// cap — потолок себе: сумма, после которой у траты нет игрового эффекта; сверх неё деньги остаются в накоплениях.
function split577(budget,cap=Infinity){
 const all=own577kids();
 if(!all.length||!(budget>0)){const v=Math.min(budget,cap);return {self:v,total:v,kids:[]};}
 const K=jailed577()?[]:kids577(),self=Math.min(budget*(1-cfg577.kids.share),cap),kids=[];
 for(const k of K){
  const v=Math.min(budget*cfg577.kids.share/K.length,k.need);
  if(v>=.5)kids.push({p:k.p,cc:k.cc,v,add:v*(fin577(typeof fxRate86==='function'?fxRate86(s.country,k.cc):1,1)||1)});
 }
 return {self,total:self+kids.reduce((n,k)=>n+k.v,0),kids};
}
// В прогнозе запоминаем помощь месяца: от неё зависит кошелёк ребёнка в следующих.
function note577(kids){
 const F=Z577.fc;
 if(F&&F.s===s)F.gifts[tick577()]=Object.fromEntries((kids||[]).map(k=>[k.p.id,k.add]));
}
// Помощь в месяце: не выше low месяцев и при нежданных поступлениях ребёнку. Возвращает отданное в деньгах героя.
function give577(kids,part){
 let sum=0;const t=tick577();
 for(const kd of kids||[]){
  const p=kd.p;if(!p||p.alive===false)continue;
  const w=Math.max(0,fin577(p.privateCash)),done=p.bio27?p.bio27.walletTick===t:fin577(p.agency55?.lastCash,-1)>=t;
  const add=Math.max(0,Math.min(kd.add*part,limit577(kd.cc)-(done?w:flow577(p,w,t))));
  if(!(add>0))continue;
  p.privateCash=fin577(p.privateCash)+add;
  const spent=add*(fin577(typeof fxRate86==='function'?fxRate86(kd.cc,s.country):1,1)||1),z=st577();
  sum+=spent;z.kidTot=fin577(z.kidTot)+spent;
  if(!z.kids[p.id]&&spent>=.5&&rec577(fill577(T577.rec.kid,{N:p.name}),fill577(T577.rec.kidText,{G:gen577(p),N:p.name,S:money577(spent)})))z.kids[p.id]=t;
 }
 return sum;
}
function st577(){return s.fix577??={v:577,said:0,kids:{},paidT:-1,tot:0,kidTot:0};}
// План месяца на текущем тике (чистая): v — всё, что уходит, self — себе, kids — помощь (split577).
function plan577(own){
 const none={v:0,self:0,kids:[],ex:0};
 if(!lab577()||!adult577()||old577()||jailed577()||!extra577())return none;
 const E=E577(),held=cfg577.reserve*E+loans577(),ex=wealth577()-Math.max(keepE577(own)*cfg577.top,held);
 if(!(ex>0))return none;
 const want=ex*rate577(s.age)/12;
 let free=own578cash577()-held;
 if(free>0&&want>=cfg577.min*E)free=Math.min(free,raw577()-owed577()-held-short577(true));
 const budget=Math.min(want,Math.max(0,free));
 if(!(budget>=cfg577.min*E))return {...none,ex};
 const S=split577(budget,cfg577.moodMin*E);
 return {v:S.total,self:S.self,kids:S.kids,ex};
}
function quiet577(){
 return (typeof Z378!=='undefined'&&Z378&&Z378.quiet>0)||(typeof quiet282!=='undefined'&&quiet282>0);
}
function fill577(t,o){return String(t).replace(/\{(\w+)\}/g,(m,k)=>o[k]!=null?o[k]:m);}
function yearsTxt577(n){return typeof years==='function'?years(n):n+' лет';}
function kidLines577(L,kids){for(const k of kids||[])if(k.v>=.5)L.out.push({id:'kid577:'+k.p.id,label:fill577(T577.kid,{N:k.p.name}),v:k.v,note:fill577(T577.kidNote,{G:gen577(k.p)})});}
function gen577(p){
 try{const l=typeof kinLabel2757==='function'?kinLabel2757(p):'';const g=l&&typeof kinGenitive2757==='function'?kinGenitive2757(l):'';if(g)return g;}catch(e){}
 return p.gender==='f'?'дочери':'сына';
}
function money577(v){return typeof money==='function'?money(v):String(Math.round(v));}
// Нужный запас словами: «на 8 лет вперёд» — по нужному запасу этого месяца (с меркой заработка и целями 314).
function keepYears577(){return yearsTxt577(Math.max(1,Math.round(keepE577()/E577()/12)));}

// ---------- строки ----------
{const b=lines27514;lines27514=function(...a){
 const L=b.apply(this,a);
 try{
  if(!L||L.minor||!Array.isArray(L.out)||quiet577())return L;
  const P=plan577();
  if(!old577())note577(P.kids);
  if(P.self>=.5)L.out.push({id:'spend577',label:T577.line,v:P.self,note:fill577(T577.note,{Y:keepYears577()})});
  kidLines577(L,P.kids);
 }catch(e){console.error(e);}
 return L;
};}

// ---------- месяц ----------
function rec577(title,text){
 const on=typeof ctx277!=='undefined'&&Array.isArray(ctx277);
 if(on)ctx277.push('fix577');
 try{const head=s.log?.[0];log(title,text,'Деньги');return s.log?.[0]!==head;}finally{if(on){const i=ctx277.lastIndexOf('fix577');if(i>=0)ctx277.splice(i,1);}}
}
try{if(typeof recordRules277!=='undefined'&&Array.isArray(recordRules277))recordRules277.unshift(['answer',{fn:'fix577'}]);}catch(e){}
// План месяца считается в начале месяца (577 по проверке: раньше — после всех дел месяца, когда автопополнение 378
// уже купило единицы, закрытый вклад 455 уже снят, а заявка на вывод исполнена, — запас месяца не совпадал с тем, что
// видел прогноз на тике месяца), списывается — после месяца, как строка прогноза. Переезд между расчётом и списанием —
// суммы в валюту новой страны (как charge282).
function month577(P,cc0){
 if(!lab577()||!adult577())return;
 const t=tick577();
 if(s.fix577&&s.fix577.paidT===t)return;
 if(!P){P=plan577();cc0=s.country;}
 if(!P||!(P.v>=.5))return;
 const k=cc0&&cc0!==s.country?fin577(typeof fxRate86==='function'?fxRate86(cc0,s.country):1,1)||1:1;
 // Неожиданная трата внутри месяца (577, ревью): больше, чем есть на счёте, не списываем — в минус не уводим.
 const cut=Math.min(1,Math.max(0,fin577(s.cash))/(P.v*k));
 const self=P.self*k*cut,v=self+give577(P.kids,cut);
 if(!(v>=.5))return;
 const z=st577();
 z.paidT=t;
 s.cash-=v;
 if(Number.isFinite(s.clock.receiptFinance))s.clock.receiptFinance-=v;
 s.clock.spent=fin577(s.clock.spent)+v;
 z.tot=fin577(z.tot)+v;
 if(v>=cfg577.moodMin*E577()-1e-6)s.mood=typeof clamp==='function'?clamp(s.mood+cfg577.mood):s.mood+cfg577.mood;
 if(!z.said&&self>=.5&&rec577(T577.rec.first,fill577(T577.rec.firstText,{Y:keepYears577(),S:money577(self)})))z.said=t;
}
if(typeof lifestyleBase282==='object'&&lifestyleBase282&&typeof lifestyleBase282.monthlyFinance==='function'){
 const b=lifestyleBase282.monthlyFinance;
 lifestyleBase282.monthlyFinance=function(...a){
  // План — на начале месяца (тот же тик и то же состояние, что видели образ жизни 282 и прогноз).
  let P=null,cc0=null;
  try{if(s&&!s.dead&&lab577()&&adult577()&&!(s.fix577&&s.fix577.paidT===tick577())){P=plan577();cc0=s.country;}}catch(e){console.error(e);P=null;}
  const keep=Z577.held;
  try{if(s&&!s.dead&&old577())Z577.held={s,t:tick577(),v:held577()};}catch(e){console.error(e);}
  let out;try{out=b.apply(this,a);}finally{Z577.held=keep;}
  try{if(P&&P.v>=.5&&s&&!s.dead)month577(P,cc0);}catch(e){console.error(e);}
  return out;
 };
}

// ---------- «Финансы»: почему «Остаётся» в минусе ----------
// 275.36 подписывает минус «траты на жизнь снижаются постепенно»; если его целиком дают траты накопленного, это неверно.
if(typeof financeBuild2734==='function'){
 const b=financeBuild2734;
 financeBuild2734=function(ctx,...rest){
  const card=b.call(this,ctx,...rest);
  try{
   const P=ctx?.plan27514;
   const from=(P?.L?.out||[]).filter(l=>/^(spend577|spend378|kid577:)/.test(String(l.id))).reduce((n,l)=>n+fin577(l.v),0);
   const row=lab577()&&from>=.5&&card?.rows?.find(x=>x.label==='Остаётся');
   if(row&&fin577(P.left)<-.5&&fin577(P.left)+from>=-.5)
    row.note=[T577.left,...String(row.note||'').split(' · ').filter(x=>x&&x!=='траты на жизнь снижаются постепенно')].join(' · ');
  }catch(e){console.error(e);}
  return card;
 };
}

// ---------- прогноз: график долгов на его начале ----------
if(typeof forecast27514==='function'){
 const b=forecast27514;
 forecast27514=function(n=6,...rest){
  const keep=Z577.fc;
  try{
   if(s?.clock&&lab577()&&typeof debts27514==='function'&&!(typeof Z378!=='undefined'&&Z378&&Z378.inM))Z577.fc={s,T:s.clock.ticks,list:debts27514(n+cfg577.loanMonths+1),gifts:{}};
  }catch(e){console.error(e);}
  try{return b.call(this,n,...rest);}finally{Z577.fc=keep;}
 };
}

// ---------- monthlyBudget ----------
if(B577.monthlyBudget)monthlyBudget=function(...a){
 const b=B577.monthlyBudget.apply(this,a);
 try{
  const inM=typeof Z378!=='undefined'&&Z378&&Z378.inM;
  if(b&&lab577()&&!quiet577()&&!inM&&s&&!s.dead&&typeof at27514==='function'){
   const v=fin577(at27514(1,()=>plan577().v));
   if(v>=.5){b.cost=fin577(b.cost)+v;if(Number.isFinite(b.free))b.free-=v;b.fix577=v;}
  }
 }catch(e){console.error(e);}
 return b;
};

// ---------- продолжение 274 ----------
if(B577.transformLife274)transformLife274=function(F,O,...rest){
 const out=B577.transformLife274.call(this,F,O,...rest);
 try{if(F&&F!==O&&typeof F==='object')delete F.fix577;}catch(e){}
 return out;
};
