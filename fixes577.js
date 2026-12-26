'use strict';
// 577 «Богатая старость» (CHANGES-577.txt). Основание — прогон 568 (docs/plans/diversity/report-568.md): у половины
// героев к 70 годам больше 300 месяцев расходов. Причина (прогон, CHANGES-577): образ жизни 282 тратит долю свободных
// денег месяца (0,78 у «Как все», перед пенсией до ×0,6), остальное ложится на счёт — всю жизнь, без предела; на сам
// запас не смотрит никто, кроме «Трат из накоплений» 378 с 67 лет. Двадцать–тридцать процентов заработка сорок лет
// подряд, проценты по вкладу и наследство родителей — к пенсии двадцать–сорок лет расходов.
// • Запас сверх нужного понемногу уходит на жизнь: с cfg577.age лет, если деньги (счёт к началу месяца, вложения 378 по
//   цене месяца, вклады 455) больше нужного запаса keep (по возрасту, в месяцах корзины страны), — доля rate излишка за
//   год, в месяц. Со счёта — не ниже reserve месяцев корзины; вложения и вклады не продаются. С 67 лет (C378.spend.age)
//   запас тратят «Траты из накоплений» 378 — эта строка молчит, пока 378 включён.
// • Часть трат (kids.share) — помощь взрослым детям, у которых своих денег меньше kids.low месяцев их корзины: им в
//   кошелёк, поровну, по курсу их страны.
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
const Z577={lv:null,f:0};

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
function cash577(){return typeof cashStart378==='function'?fin577(cashStart378(),fin577(s.cash)):fin577(s.cash);}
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
// Деньги, что считаются запасом: счёт к началу месяца, вложения 378, вклады 455. Всё — как к началу месяца: месяц
// считает план до своих дел (до покупок автопополнения 378 и закрытия вкладов 455), прогноз — на тике месяца.
function wealth577(){
 let w=cash577();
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
// Насколько запас больше нужного: 0 — не больше нужного, 1 — top × нужного и больше.
function full577(own){
 if(!lab577()||!adult577())return 0;
 const K=keepE577(own),w=wealth577();
 if(!(K>0))return 0;
 return Math.max(0,Math.min(1,(w-K)/(K*(cfg577.top-1))));
}
function jailed577(){
 try{const A=typeof heroAway416==='function'?heroAway416(tick577()):null;return !!(A&&A.why==='jail');}catch(e){return false;}
}
// Взрослые дети, которым мало своих денег.
function kids577(){
 const K=cfg577.kids,out=[];
 for(const p of s.people||[]){
  if(!p||p.alive===false||!(fin577(p.age)>=K.age))continue;
  if(!(typeof ownChild53==='function'?ownChild53(p):p.bio27?.parents?.includes('player')))continue;
  const cc=p.cc548||p.country;if(!cc||!countries[cc])continue;
  const e=Math.max(1,fin577(countries[cc].cost)/12);
  if(fin577(p.privateCash)<K.low*e)out.push({p,cc});
 }
 return out;
}
// План месяца на текущем тике (чистая): v — всё, что уходит, kids — [{p, cc, v (в деньгах страны жительства героя)}].
function plan577(own){
 const none={v:0,self:0,kids:[],ex:0};
 if(!lab577()||!adult577()||old577()||jailed577())return none;
 const E=E577(),ex=wealth577()-keepE577(own)*cfg577.top;
 if(!(ex>0))return none;
 const want=ex*rate577(s.age)/12;
 const v=Math.min(want,Math.max(0,cash577()-cfg577.reserve*E));
 if(!(v>=cfg577.min*E))return {...none,ex};
 const K=kids577(),kids=[];
 if(K.length){const each=v*cfg577.kids.share/K.length;for(const k of K)kids.push({p:k.p,cc:k.cc,v:each});}
 const toKids=kids.reduce((n,k)=>n+k.v,0);
 return {v,self:v-toKids,kids,ex};
}
function quiet577(){
 return (typeof Z378!=='undefined'&&Z378&&Z378.quiet>0)||(typeof quiet282!=='undefined'&&quiet282>0);
}
function fill577(t,o){return String(t).replace(/\{(\w+)\}/g,(m,k)=>o[k]!=null?o[k]:m);}
function yearsTxt577(n){return typeof years==='function'?years(n):n+' лет';}
function gen577(p){
 try{const l=typeof kinLabel2757==='function'?kinLabel2757(p):'';const g=l&&typeof kinGenitive2757==='function'?kinGenitive2757(l):'';if(g)return g;}catch(e){}
 return p.gender==='f'?'дочери':'сына';
}
function money577(v){return typeof money==='function'?money(v):String(Math.round(v));}
// Нужный запас словами: «на 8 лет вперёд» — по нужному запасу этого месяца (с меркой заработка и целями 314).
function keepYears577(){return yearsTxt577(Math.max(1,Math.round(keepE577()/E577()/12)));}

// ---------- образ жизни 282: запас больше нужного — откладывают меньше ----------
// Доля уровня × возрастной множитель (lifestyleAgeShare282) поднимается к 1 на долю full577: при запасе top × нужного
// свободные деньги уходят на жизнь целиком. Только внутри month282 (месяц, строка, прогноз и monthlyBudget считают его
// одинаково: запас — по деньгам к началу месяца, cashStart378).
if(typeof month282==='function'&&typeof lifestyleAgeShare282==='function'){
 // Обёртка — самая внутренняя (у исходной функции): уровень, который ей передали (27536 подменяет его на «Скромно»
 // при «Экономить максимально»), — тот, чью долю она умножит.
 const inner=typeof fixes27536Base==='object'&&fixes27536Base&&typeof fixes27536Base.month282==='function';
 const bm=inner?fixes27536Base.month282:month282,ba=lifestyleAgeShare282;
 const wm=function(L,level,from,...rest){
  const keep=Z577.lv,kf=Z577.f;
  let lv=level;try{lv=level||(typeof life282==='function'?life282()?.level:null)||'usual';}catch(e){}
  Z577.lv=lv;Z577.f=0;
  try{const r=bm.call(this,L,level,from,...rest);if(r)r.full577=Z577.f;return r;}finally{Z577.lv=keep;Z577.f=kf;}
 };
 if(inner)fixes27536Base.month282=wm;else month282=wm;
 lifestyleAgeShare282=function(age,...rest){
  const m=ba.call(this,age,...rest);
  if(Z577.lv==null)return m;
  try{
   const ls=fin577(lifestyleLevels282[Z577.lv]?.share,0);
   const f=full577();Z577.f=f;
   if(!(ls>0)||!(f>0))return m;
   const sh=Math.min(1,ls*m);
   return (sh+(1-sh)*f)/ls;
  }catch(e){console.error(e);return m;}
 };
}
if(typeof note282==='function'){
 const bn=note282;
 note282=function(r,...rest){
  const t=bn.call(this,r,...rest);
  try{const f=fin577(r?.full577);if(f>=.05)return t+' · '+(f>=.999?T577.lsFull:T577.ls);}catch(e){}
  return t;
 };
}

// ---------- строки ----------
{const b=lines27514;lines27514=function(...a){
 const L=b.apply(this,a);
 try{
  if(!L||L.minor||!Array.isArray(L.out)||quiet577())return L;
  const P=plan577();
  if(P.self>=.5)L.out.push({id:'spend577',label:T577.line,v:P.self,note:fill577(T577.note,{Y:keepYears577()})});
  for(const k of P.kids)if(k.v>=.5)L.out.push({id:'kid577:'+k.p.id,label:fill577(T577.kid,{N:k.p.name}),v:k.v,note:fill577(T577.kidNote,{G:gen577(k.p)})});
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
 const v=P.v*k,self=P.self*k;
 const z=s.fix577??={v:577,said:0,kids:{},paidT:-1,tot:0,kidTot:0};
 z.paidT=t;
 s.cash-=v;
 if(Number.isFinite(s.clock.receiptFinance))s.clock.receiptFinance-=v;
 s.clock.spent=fin577(s.clock.spent)+v;
 z.tot=fin577(z.tot)+v;
 for(const kd of P.kids){
  // Доля ребёнка — в его кошелёк по курсу его страны; ребёнка уже нет — доля осталась тратой на жизнь.
  if(!kd.p||kd.p.alive===false)continue;
  const r=fin577(typeof fxRate86==='function'?fxRate86(cc0||s.country,kd.cc):1,1)||1;
  kd.p.privateCash=fin577(kd.p.privateCash)+kd.v*r;
  z.kidTot=fin577(z.kidTot)+kd.v*k;
  if(!z.kids[kd.p.id]&&rec577(fill577(T577.rec.kid,{N:kd.p.name}),fill577(T577.rec.kidText,{G:gen577(kd.p),N:kd.p.name,S:money577(kd.v*k)})))z.kids[kd.p.id]=t;
 }
 if(v>=cfg577.moodMin*E577())s.mood=typeof clamp==='function'?clamp(s.mood+cfg577.mood):s.mood+cfg577.mood;
 if(!z.said&&self>=.5&&rec577(T577.rec.first,fill577(T577.rec.firstText,{Y:keepYears577(),S:money577(v)})))z.said=t;
}
if(typeof lifestyleBase282==='object'&&lifestyleBase282&&typeof lifestyleBase282.monthlyFinance==='function'){
 const b=lifestyleBase282.monthlyFinance;
 lifestyleBase282.monthlyFinance=function(...a){
  // План — на начале месяца (тот же тик и то же состояние, что видели образ жизни 282 и прогноз).
  let P=null,cc0=null;
  try{if(s&&!s.dead&&lab577()&&adult577()&&!(s.fix577&&s.fix577.paidT===tick577())){P=plan577();cc0=s.country;}}catch(e){console.error(e);P=null;}
  const out=b.apply(this,a);
  try{if(P&&P.v>=.5&&s&&!s.dead)month577(P,cc0);}catch(e){console.error(e);}
  return out;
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
