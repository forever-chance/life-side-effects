'use strict';
// Сборка 314 «Своя цель: накопить сумму» (решение владелицы, owner-requests #104, п. 296). Подключается после elder311.js,
// перед forks306.js (файлы 310, 312, 313 — там же, кто сливается позже, ставит свои после чужих): оборачивает цели 296
// (goals296.js) поверх всех прежних обёрток. Числа и тексты — goals314-data.js.
//
// 1. Цель «с нуля» — вид 'save' в тех же целях 296: тот же лимит 3 (goal296.max), те же исходы и записи («Цель достигнута · …»,
//    «Цель не сбылась · …», «Цель отпущена · …»), то же настроение (+8 / −3 один раз), те же окна («Цели», профиль, «Найти действие»).
//    Ставится не мыслью, а кнопкой «Поставить свою цель · Накопить сумму» в окне «Цели».
// 2. Сумма — в деньгах дня постановки и в ценах: ctx.amt и индекс цен на тот день (idx294(страна, ctx.ik) → ctx.p0); достигнута,
//    когда деньги на счёте (s.cash) не меньше amt × индекс сейчас / индекс тогда. Варианты: запас на 3 / 6 / 12 месяцев
//    обязательных расходов (строки «Уходит» lines27514 без образа жизни, не меньше половины прожиточных расходов страны),
//    первый взнос за жильё (типовая квартира по housingQuote97 и взнос ипотеки mortgageQuote43 — те же числа, по которым потом
//    спишет mortgageBuy43; индекс — жилья), новая машина (carNewPrice2759 модели «Городская» или «Семейная», если дома дети).
//    Срок — 1, 2, 3 или 5 лет. Переезд в другую страну: запас пересчитывается по курсу, цели на жильё и машину — «стала невозможной».
// 3. Цель ничего не откладывает и не списывает. Шаг к ней — окно «Как отложить»: «Экономить максимально» (setStrategy40),
//    «Образ жизни · Скромно» (setLifestyle282), «Финансы». Прогресс — «Накоплено N из M» в блоке «Цели» профиля, в окне «Цели»
//    и строкой «Цель · …» в «Финансах» (только чтение).
// 4. Отрисовка ничего не пишет в s, случайные числа не тратятся. Продолжение жизни (274) цели не переносит (это делает 296).

const goalsBase314={goalState296,why296,word296,step296,textKey296,goalsMenu296,
 financeBuild2734:typeof financeBuild2734==='function'?financeBuild2734:null};

const fin314=v=>Number.isFinite(v)?v:0;
function fill314(text,o={}){
 return String(text||'').replace(/\{([A-Z])\}/g,(_,k)=>o[k]!==undefined?o[k]:'');
}
function have314(){return Math.max(0,fin314(s?.cash));}
// Две значащие цифры: сумма на экране не «123 456 ₽», а «130 000 ₽». up — округление вверх (чтобы цели хватало на покупку).
function nice314(x,up){
 x=Math.max(0,fin314(x));
 if(x<100)return Math.ceil(x);
 const e=Math.pow(10,Math.floor(Math.log10(x))-1),r=x/e;
 return (up?Math.ceil(r-1e-9):Math.round(r))*e;
}
function priceIdx314(cc,ik){
 try{if(typeof idx294==='function'){const v=idx294(cc,ik||'p');return Number.isFinite(v)&&v>0?v:1;}}catch(e){}
 return 1;
}

// ---------- 1. Что можно накопить ----------
// Месяц обязательных расходов: строки «Уходит» без образа жизни (жильё, еда, счета, учёба, прочее); не меньше половины
// прожиточных расходов страны — иначе у живущего на всём готовом «6 месяцев» были бы копейками.
// 275.75: неразрывный пробел перед валютой; строка о месяце расходов — одна, над кнопками (честно, если взята половина
// обычных расходов страны).
function nb314(t){return String(t).replace(/ (?=[^\s\d]+$)/,'\u00a0');}
function reserveLine314(){
 let sum=0;try{sum=(lines27514().out||[]).filter(l=>l.id!=='lifestyle'&&!l.once) /* 275.90: разовые строки («Занятия по записи») — не месяц расходов */.reduce((n,l)=>n+fin314(l.v),0);}catch(e){}
 const floor=fin314(c().cost)/12*.5,L=goalLines314;
 return fill314(sum<floor?L.reserveFloor:L.reserveLine,{A:nb314(money(Math.max(sum,floor)))});
}
function monthCost314(){
 let sum=0;
 try{sum=(lines27514().out||[]).filter(l=>l.id!=='lifestyle'&&!l.once) /* 275.90: разовые строки («Занятия по записи») — не месяц расходов */.reduce((n,l)=>n+fin314(l.v),0);}catch(e){}
 return Math.max(sum,fin314(c().cost)/12*.5);
}
// Сколько в месяц остаётся: «Приходит» − «Уходит» по строкам «Финансов» (вместе с образом жизни).
function leftMonth314(){
 try{const L=lines27514();return (L.inc||[]).reduce((n,l)=>n+fin314(l.v),0)-(L.out||[]).reduce((n,l)=>n+fin314(l.v),0);}catch(e){return 0;}
}
function homeQuote314(){
 try{
  if(typeof housingQuote97!=='function')return null;
  const H=goals314Cfg.home,need=typeof household27525==='function'?household27525().need:1;
  const m2=Math.min(H.m2max,Math.round(H.m2base+H.m2per*Math.max(1,need)));
  const q=housingQuote97(s.country,residenceCity(),H.area,m2,H.quality);
  if(!q||!(q.purchase>0))return null;
  let up=0;
  try{
   const x=mortgageQuote43({id:'goal314',kind:'flat',country:s.country,operation:'buy',purchase:q.purchase},H.down,H.years,true,null);
   up=x&&Number.isFinite(x.upfront)?x.upfront:0;
  }catch(e){up=0;}
  if(!(up>0))up=q.purchase*(H.down+.03)+fin314(c().cost)*.015;
  return {m2,purchase:q.purchase,upfront:up};
 }catch(e){return null;}
}
function carQuote314(){
 try{
  if(typeof vehicleCatalog56==='undefined'||typeof carNewPrice2759!=='function')return null;
  const kids=typeof household27525==='function'?household27525().kids:0;
  for(const role of kids>0?[2,1,0]:[1,2,0]){
   const m=vehicleCatalog56.find(m=>m.kind==='car'&&m.roles?.[s.country]===role);
   const p=m?carNewPrice2759(m,s.country):0;
   if(p>0)return {model:m.name,price:p};
  }
 }catch(e){}
 return null;
}
// Все варианты на сегодня: {what, name, amt, ik, hint, why}. Чтение.
function options314(){
 const L=goalLines314,out=[],cost=monthCost314(),cash=have314();
 for(const k of goals314Cfg.months){
  const amt=nice314(cost*k);
  out.push({what:'m'+k,name:L.reserveName[k],amt,ik:'p',hint:fill314(L.reserveHint,{A:nb314(money(cost)),N:k})/* 275.75: короче, без повтора одной фразы */});
 }
 const h=homeQuote314();
 out.push(h?{what:'home',name:goalTexts296.saveHome.name,amt:nice314(h.upfront,true),ik:'h',m2:h.m2,hint:fill314(L.homeHint,{S:h.m2,D:Math.round(goals314Cfg.home.down*100)})}
  :{what:'home',name:goalTexts296.saveHome.name,amt:0,ik:'h',bad:L.noHome,hint:''});
 const car=carQuote314();
 out.push(car?{what:'car',name:goalTexts296.saveCar.name,amt:nice314(car.price,true),ik:'p',model:car.model,hint:fill314(L.carHint,{X:car.model})}
  :{what:'car',name:goalTexts296.saveCar.name,amt:0,ik:'p',bad:L.noCar,hint:''});
 for(const o of out){
  o.why=o.bad||(active296().some(x=>x.key==='save:'+o.what)?L.dup:cash+.001>=o.amt?L.have:'');
 }
 return out;
}

// ---------- 2. Нужная сумма сейчас и прогресс ----------
function need314(goal){
 const x=goal?.ctx||{};
 if(!(x.amt>0))return {need:0,gone:true};
 const from=x.cc||s.country,now=priceIdx314(from,x.ik)/(x.p0>0?x.p0:1);
 let need=x.amt*(Number.isFinite(now)&&now>0?now:1);
 if(from!==s.country){
  if(x.what==='home'||x.what==='car')return {need,gone:true};
  let r=1;try{r=typeof fxRate86==='function'?fxRate86(from,s.country):1;}catch(e){r=1;}
  need*=Number.isFinite(r)&&r>0?r:1;
 }
 return {need,gone:false};
}
function progress314(goal){
 const r=need314(goal),have=have314();
 return fill314(goalLines314.progress,{A:money(have),B:money(r.need)});
}
function pct314(goal){
 const r=need314(goal);
 return r.need>0?Math.min(99,Math.floor(have314()/r.need*100)):0;
}
function state314(goal){
 const r=need314(goal);
 if(r.gone)return {how:'gone'};
 return have314()+.5>=r.need?{how:'done'}:null;
}

// ---------- 3. Обёртки целей 296 ----------
function textKey314(ctx){return ctx?.what==='home'?'saveHome':ctx?.what==='car'?'saveCar':'saveReserve';}
textKey296=function(kind,ctx,...rest){
 return kind==='save'?textKey314(ctx):goalsBase314.textKey296.call(this,kind,ctx,...rest);
};
word296=function(kind,ctx,field,...rest){
 if(kind==='save'){
  if(field==='name')return ctx?.name||goalTexts296[textKey314(ctx)].name;
  if(field==='goal'){
   const g=active296().find(x=>x.ctx===ctx);
   return g?progress314(g):goalTexts296[textKey314(ctx)].goal;
  }
 }
 return goalsBase314.word296.call(this,kind,ctx,field,...rest);
};
why296=function(kind,ctx,o,...rest){
 const r=goalsBase314.why296.call(this,kind,ctx,o,...rest);
 if(r||kind!=='save')return r;
 const x=ctx||{};
 if(!(x.amt>0))return x.what==='car'?goalLines314.noCar:goalLines314.noHome;
 if(active296().some(g=>g.key==='save:'+x.what))return goalLines314.dup;
 return have314()+.001>=x.amt?goalLines314.have:'';
};
goalState296=function(goal,...rest){
 return goal&&goal.kind==='save'?state314(goal):goalsBase314.goalState296.call(this,goal,...rest);
};
step296=function(goal,...rest){
 if(goal&&goal.kind==='save')return {label:goalTexts296[textKey314(goal.ctx)].step,fn:()=>saveStepMenu314(goal.id)};
 return goalsBase314.step296.call(this,goal,...rest);
};

// ---------- 4. Окна ----------
function goalById314(id){return active296().find(x=>x.id===id)||null;}
function saveStepMenu314(id){
 const goal=goalById314(id);
 if(!goal){goalsMenu296();return;}
 const L=goalLines314,fr=s.finance40?.strategy==='frugal',lowLevel=typeof lifestyleLevel282==='function'&&lifestyleLevel282()==='modest';
 const opts=[];
 if(typeof setStrategy40==='function')opts.push({label:L.frugal+(fr?L.selected:''),hint:L.frugalHint,disabled:fr,
  fn:()=>{try{setStrategy40('frugal');}catch(e){console.error(e);}save();setTimeout(()=>saveStepMenu314(id),0);}});
 if(typeof setLifestyle282==='function'&&typeof life282==='function'&&life282())opts.push({label:L.modest+(lowLevel?L.selected:''),hint:L.modestHint,disabled:lowLevel,
  fn:()=>{try{setLifestyle282('modest');}catch(e){console.error(e);}save();setTimeout(()=>saveStepMenu314(id),0);}});
 if(typeof financeMenu==='function')opts.push({label:L.finance,hint:L.financeHint,fn:()=>financeMenu()});
 opts.push({label:L.backGoals,fn:()=>goalsMenu296()});
 const r=need314(goal);
 show(fill314(L.stepTitle,{X:name296(goal)}),fill314(L.stepText,{A:money(have314()),B:money(r.need)}),opts);
}
function termMenu314(o){
 const L=goalLines314,cash=have314(),left=leftMonth314();
 const opts=goals314Cfg.terms.map(m=>{
  const per=Math.max(0,o.amt-cash)/m,bits=[fill314(L.termPer,{A:money(nice314(per,true))})];
  bits.push(left>=1?fill314(L.termLeft,{A:money(left)}):L.termNone);
  return {label:L.term[m],hint:bits.join(' · '),fn:()=>setSave314(o,m)};
 });
 opts.push({label:L.back,fn:()=>saveMenu314()});
 show(fill314(L.termTitle,{X:o.name}),fill314(L.termText,{A:money(o.amt),B:money(cash),M:goal296.mood.done}),opts);
}
function saveMenu314(){
 if(!s||s.dead)return;
 const L=goalLines314,list=options314(),cash=have314();
 const opts=list.map(o=>({label:o.name+(o.amt>0?' · '+money(o.amt):''),hint:o.why||o.hint,disabled:!!o.why,fn:()=>termMenu314(o)}));
 opts.push({label:L.backGoals,fn:()=>goalsMenu296()});
 show(L.title,(cash>=1?fill314(L.pick,{A:nb314(money(cash))}):L.pickNoCash)+' '+reserveLine314()/* 275.75 */,opts);
}
function setSave314(o,months){
 if(!s||s.dead)return false;
 const ctx={what:o.what,name:o.name,amt:o.amt,cc:s.country,ik:o.ik,p0:priceIdx314(s.country,o.ik),cash0:Math.round(have314())};
 if(o.model)ctx.model=o.model;
 if(o.m2)ctx.m2=o.m2;
 const goal=setGoal296('save:'+o.what,'save',ctx);
 if(!goal)return false;
 goal.until=goal.t+months;
 save();setTimeout(goalsMenu296,0);
 return true;
}
// Кнопка в окне «Цели»: перед «Закрыть»; в карточке 273 — главной, пока главных меньше двух.
goalsMenu296=function(...a){
 const sh=show;
 show=function(title,text,opts,...rest){
  show=sh;
  try{
   if(title===goalLines296.window&&Array.isArray(opts)&&s&&!s.dead){
    const full=active296().length>=goal296.max;
    const why=s.age<goal296.ageMin.save?goalWhy296.age:full?fill296(goalLines296.full,{N:goal296.max}):'';
    const o={label:goalLines314.open,hint:why||goalLines314.openHint,disabled:!!why,fn:()=>saveMenu314()};
    const i=Math.max(0,opts.length-1);
    opts=[...opts.slice(0,i),o,...opts.slice(i)];
    if(typeof nextCard273!=='undefined'&&nextCard273&&nextCard273.kind==='goals296'&&typeof nextCard273.build==='function'){
     const b=nextCard273.build;
     nextCard273={...nextCard273,build:(...x)=>{const r=b.apply(this,x);if(r&&Array.isArray(r.main)&&r.main.length<2)r.main=[...r.main,o.label];return r;}};
    }
   }
  }catch(e){console.error(e);}
  return sh.call(this,title,text,opts,...rest);
 };
 try{return goalsBase314.goalsMenu296.apply(this,a);}finally{show=sh;}
};

// ---------- 5. «Финансы»: строка «Цель · …» ----------
if(goalsBase314.financeBuild2734)financeBuild2734=function(ctx,...rest){
 const card=goalsBase314.financeBuild2734.call(this,ctx,...rest);
 try{
  if(!card||!s||s.dead||s.age<18||!Array.isArray(card.rows))return card;
  const goals=active296().filter(g=>g.kind==='save');
  if(!goals.length)return card;
  let at=card.rows.findIndex(r=>r&&r.label==='Остаётся');
  at=at<0?card.rows.length:at+1;
  const rows=goals.map(g=>{
   const r=need314(g);
   return {label:fill314(goalLines314.rowLabel,{X:name296(g)}),value:money(have314())+' из '+money(r.need),
    note:pct314(g)+'% · '+(typeof untilMonth273==='function'?untilMonth273(g.until-1):'')};
  });
  card.rows.splice(at,0,...rows);
 }catch(e){console.error(e);}
 return card;
};
