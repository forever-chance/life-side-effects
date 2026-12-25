'use strict';
// 534 «Цели: пенсия и помощь близким» (BACKLOG «деньги и работа»; числа и тексты — goals534-data.js; тест —
// tools/verify534_goals.js). Подключается после fixes531.js, перед fixes27590*.js: оборачивает цели 296 и 314 (и 455)
// поверх всех прежних обёрток.
//  1. «На пенсию» — ещё один вариант окна «Накопить сумму» 314 (цель 'save', ctx.what 'pension'). Сумма — сколько не
//     хватит пенсии страны (283), чтобы до cfg534.pension.age лет тратить, как сейчас (строки «Уходит» «Финансов» без
//     разовых, не меньше обязательного месяца 314): (расходы − пенсия) × месяцев от пенсии до этого возраста. Пенсия —
//     pensionCalc283 на копии стажа, где к нему прибавлены месяцы до пенсии на нынешней работе (если работа есть), — на
//     время вызова s.pension283 подменяется копией и возвращается. Пенсии хватает — цель «запас на первый год». Срок —
//     до пенсионного возраста страны (retireAge283). Накоплено — have314: счёт, вложения 378 и вклады 455. Шаг —
//     «Вложения» 378, «Образ жизни» 282, «Финансы».
//  2. «Помочь · Имя» — вид целей 296 help534 (как see342): мама или папа, взрослый ребёнок, брат или сестра; первый
//     взнос за жильё (housingQuote97 там, где человек живёт), помощь на жизнь год (доля расходов его страны), закрыть его
//     долг (p.debts58). Сумма — в ценах дня постановки (idx294). Достигнута — когда отдали: кнопкой «Отдать …»
//     (spend231 сразу, человеку в кошелёк по курсу) и переводами домой 457 этому человеку (обёртка charge457). Цель сама
//     ничего не списывает; прогноз не меняется (подарок — по кнопке, переводы 457 — как были).
// Под navigator.webdriver без window.__goals534On всё выключено. Отрисовка и окна не пишут в s; случайные числа игры не
// тратятся (h2752, rel — под calm282); верхних let/var нет. Продолжение 274 цели не переносит (это делает 296).
const B534={};
for(const k of ['options314','termMenu314','textKey314','step296','word296','why296','goalState296','textKey296','goalsMenu296','charge457'])
 B534[k]=typeof window[k]==='function'?window[k]:null;
const C534=cfg534;

function on534(){try{return !(typeof navigator!=='undefined'&&navigator.webdriver)||!!window.__goals534On;}catch(e){return true;}}
function fin534(v,d=0){v=Number(v);return Number.isFinite(v)?v:d;}
function t534(){return s?.clock?.ticks??0;}
function fill534(text,o={}){return String(text||'').replace(/\{([A-Z])\}/g,(_,k)=>o[k]!==undefined?String(o[k]):'');}
function nb534(t){return String(t).replace(/ (?=[^\s\d]+$)/,'\u00a0');}
function m534(v){return typeof money==='function'?nb534(money(v)):String(Math.round(v));}
function h534(k){return typeof h2752==='function'?h2752('534|'+k):.5;}
function pick534(list,k){return list?.length?list[Math.floor(h534(k)*list.length)%list.length]:'';}
function fx534(a,b){if(a===b)return 1;try{const r=typeof fxRate86==='function'?fxRate86(a,b):1;return Number.isFinite(r)&&r>0?r:1;}catch(e){return 1;}}
function idx534(cc,ik){try{if(typeof idx294==='function'){const v=idx294(cc,ik||'p');return Number.isFinite(v)&&v>0?v:1;}}catch(e){}return 1;}
function nice534(v){return typeof nice314==='function'?nice314(v,true):Math.ceil(fin534(v));}
function have534(){return typeof have314==='function'?fin534(have314()):Math.max(0,fin534(s?.cash));}
function yrs534(n){return typeof years==='function'?years(n):n+' лет';}
function date534(t){try{return typeof untilMonth273==='function'?untilMonth273(t):'';}catch(e){return '';}}
// 534 по проверке: месяц и год в именительном («июнь 2059») — для подписи «До пенсии · …» без «до конца».
function month534(t){try{if(typeof month273==='function')return month273(t,{});if(typeof dateLabel86==='function')return String(dateLabel86(t)).toLowerCase();}catch(e){}return '';}
// 534 по проверке: роль посреди фразы — со строчной («Нина — мать», не «Нина — Мать»).
function low534(t){t=String(t||'');return t.charAt(0).toLowerCase()+t.slice(1);}

// =====================================================================================================================
// 1. На пенсию
// =====================================================================================================================
// Расходы месяца сейчас: все строки «Уходит» «Финансов» (с образом жизни) без разовых; не меньше обязательного месяца 314.
// 534 по проверке: без того, чего на пенсии не будет, — дороги на работу и автопополнения вложений 378 (это не траты,
// а сбережения: с ними цель выходила больше, чем нужно).
const noOld534=new Set(['commute','invest378']);
function spend534(){
 let sum=0;
 try{sum=(lines27514().out||[]).filter(l=>l&&!l.once&&!noOld534.has(l.id)).reduce((n,l)=>n+fin534(l.v),0);}catch(e){sum=0;}
 const base=typeof monthCost314==='function'?fin534(monthCost314()):0;
 return Math.max(sum,base);
}
// Пенсионный возраст страны и сколько до него месяцев (только чтение).
function retire534(){
 try{
  if(typeof retireAge283!=='function'||typeof heroAgeM283!=='function')return null;
  const ram=Math.round(fin534(retireAge283(s.country,s.year,s.gender),67)*12),am=heroAgeM283();
  return {ram,am,left:ram-am,age:ram/12};
 }catch(e){return null;}
}
// Пенсия, которую дадут в пенсионный возраст: на копии стажа 283 — месяцы до пенсии на нынешней работе (если она есть,
// с нынешним заработком к средней зарплате страны, как копит end283). s.pension283 подменяется копией на время вызова.
function pension534(){
 const st=s?.pension283,R=retire534();
 if(!st||st.v!==1||!R||typeof pensionCalc283!=='function')return null;
 const keep=s.pension283;
 let out=null;
 try{
  const copy=JSON.parse(JSON.stringify(st));copy.ret=null;
  const cc=s.country,add=s.job&&fin534(s.job.salary)>0?Math.max(0,R.left):0;
  copy.rec??={};copy.res??={};
  if(add>0){
   const W=typeof wage283==='function'?Math.max(1,fin534(wage283(cc))):1;
   const r=copy.rec[cc]??={m:0,p:0,x:0};
   r.m=fin534(r.m)+add;r.p=fin534(r.p)+add;r.x=fin534(r.x)+add*fin534(s.job.salary)/W;
  }
  copy.res[cc]=fin534(copy.res[cc])+Math.max(0,R.left);
  s.pension283=copy;
  const c=pensionCalc283({early:false,cut:0});
  out={amount:Math.max(0,fin534(c?.amount)),work:add>0};
 }catch(e){out=null;}
 finally{s.pension283=keep;}
 return out;
}
// Вариант «На пенсию» — {what, name, amt, ik, hint, why, left, full}.
function penOpt534(){
 const L=T534,R=retire534(),o={what:'pension',name:L.penName,amt:0,ik:'p',hint:''};
 if(s.age<18){o.bad=L.whyAge;return o;}
 if(s.pension283?.ret){o.bad=L.whyRetired;return o;}
 if(!R||R.left<C534.pension.minLeft){o.bad=R&&R.left<=0?L.whyPast:L.whyLate;return o;} /* 534 по проверке: пенсионный возраст наступил, а пенсии ещё нет (работаете) — не «уже на пенсии» */
 const cost=spend534(),pen=pension534(),P=pen?pen.amount:0;
 const yrs=Math.max(1,C534.pension.age-Math.ceil(R.age)),months=yrs*12,gap=Math.max(0,cost-P);
 let amt=gap*months,full=false;
 if(amt<cost*C534.pension.floorMonths){amt=cost*C534.pension.floorMonths;full=true;}
 o.amt=nice534(amt);o.left=R.left;o.full=full;o.yrs=C534.pension.age;
 const how=pen?(pen.work?L.penWork:L.penNoWork):'';
 o.hint=!pen?fill534(L.penHintNone,{C:m534(cost),Y:yrs534(yrs)})
  :full?fill534(L.penHintFull,{P:m534(P),C:m534(cost)})+' · '+how
  :fill534(L.penHint,{P:m534(P),C:m534(cost),Y:yrs534(yrs)})+' · '+how;
 return o;
}
if(B534.options314)options314=function(...a){
 const out=B534.options314.apply(this,a);
 try{
  if(on534()&&s&&!s.dead&&Array.isArray(out)){
   const o=penOpt534(),act=typeof active296==='function'?active296():[];
   o.why=o.bad||(act.some(x=>x.key==='save:pension')?goalLines314.dup:have534()+.001>=o.amt?goalLines314.have:'');
   out.push(o);
  }
 }catch(e){console.error(e);}
 return out;
};
// Срок — до пенсии: одна кнопка.
function penTerm534(o){
 const L=T534,cash=have534(),R=retire534(),left=Math.max(C534.pension.minLeft,R?R.left:o.left||12);
 const per=Math.max(0,o.amt-cash)/left;
 const opts=[{label:fill534(L.termBtn,{D:month534(t534()+left-1)}),hint:fill534(L.termHint,{A:m534(nice534(per))}),
  fn:()=>{if(typeof setSave314==='function')setSave314(o,left);}},
  {label:L.back,fn:()=>{if(typeof saveMenu314==='function')saveMenu314();}}];
 show(fill534(L.termTitle,{X:m534(o.amt)}),fill534(o.full?L.termTextFull:L.termText,{A:m534(o.amt),B:m534(cash),Y:o.yrs||C534.pension.age,M:goal296.mood.done}),opts);
}
if(B534.termMenu314)termMenu314=function(o,...a){
 if(on534()&&o&&o.what==='pension')return penTerm534(o);
 return B534.termMenu314.call(this,o,...a);
};
if(B534.textKey314)textKey314=function(ctx,...a){return ctx?.what==='pension'?'savePension':B534.textKey314.call(this,ctx,...a);};
function penStep534(id){
 const L=T534,goal=(typeof active296==='function'?active296():[]).find(x=>x.id===id);
 if(!goal){goalsMenu296();return;}
 const opts=[];
 if(typeof investMenu378==='function')opts.push({label:L.invest,hint:L.investHint,fn:()=>investMenu378()});
 if(typeof lifestyleMenu282==='function')opts.push({label:L.modest,hint:L.modestHint,fn:()=>lifestyleMenu282()});
 if(typeof financeMenu==='function')opts.push({label:L.finance,hint:L.financeHint,fn:()=>financeMenu()});
 opts.push({label:L.backGoals,fn:()=>goalsMenu296()});
 const r=typeof need314==='function'?need314(goal):{need:0};
 show(L.stepTitle,fill534(L.stepText,{A:m534(have534()),B:m534(fin534(r.need))}),opts);
}

// =====================================================================================================================
// 2. Помочь близким — цель help534
// =====================================================================================================================
function person534(ctx){return (s.people||[]).find(p=>p&&p.id===ctx?.pid)||null;}
function role534(p){try{return typeof kinLabel2757==='function'?kinLabel2757(p):p.role;}catch(e){return p?.role||'';}}
function kin534(p){
 if(!p||p.alive===false||p.id==='player')return false;
 if(!(fin534(p.age)>=18))return false; /* 534 по проверке: только взрослые — младшему брату или сестре деньги в кошелёк не дают */
 try{if(typeof currentPartner==='function'&&currentPartner()?.id===p.id)return false;}catch(e){}
 if(['Мать','Отец'].includes(p.role))return true;
 if(typeof ownChild53==='function'&&ownChild53(p)&&fin534(p.age)>=18)return true;
 if(['Брат','Сестра'].includes(p.role))return true;
 try{if(typeof heroSib419==='function'&&heroSib419(p))return true;}catch(e){}
 return false;
}
function cands534(){return (s.people||[]).filter(kin534).sort((a,b)=>fin534(b.bond)-fin534(a.bond)).slice(0,C534.help.max);}
function ownsHome534(p){return (s.estates58?.assets||[]).some(a=>a&&a.type==='property'&&fin534(a.owners?.[p.id])>0);}
// 534 по проверке: долг — в деньгах страны, где вы живёте, каждый по своему курсу (долг 308 — в валюте страны покупки,
// человек мог переехать); закрытый наследством (estate58) — не в счёт.
function debts534(p){return (Array.isArray(p?.debts58)?p.debts58:[]).filter(d=>d&&fin534(d.balance)>0&&!d.estate58);}
function debt534(p){return debts534(p).reduce((n,d)=>n+fin534(d.balance)*fx534(d.country||p.country||s.country,s.country),0);}
// Сумма каждого вида — в деньгах страны героя сегодня (только чтение): {k, amt, ik, hint, why}.
function helpKinds534(p){
 const L=T534,H=C534.help,out=[],cc=p.country||s.country,fx=fx534(cc,s.country);
 {
  const o={k:'home',amt:0,ik:'h'};
  const age=fin534(p.age);
  if(age<H.homeAge[0]||age>H.homeAge[1])o.why=L.kindWhy.homeAge;
  else if(ownsHome534(p))o.why=L.kindWhy.home;
  else{
   try{
    const city=p.city18||(cities[cc]||[])[0];
    const q=typeof housingQuote97==='function'?housingQuote97(cc,city,H.home.area,H.home.m2,H.home.quality):null;
    if(q&&q.purchase>0){o.amt=nice534(q.purchase*(H.home.down+H.home.extra)*fx);o.hint=fill534(L.kindHint.home,{S:H.home.m2,N:p.name});}
    else o.why=L.kindWhy.noQuote;
   }catch(e){o.why=L.kindWhy.noQuote;}
  }
  out.push(o);
 }
 {
  const per=fin534(countries[cc]?.cost)/12*H.month.share*fx;
  out.push({k:'month',amt:nice534(per*H.month.months),ik:'p',hint:fill534(L.kindHint.month,{A:m534(nice534(per))})});
 }
 {
  const d=debt534(p),o={k:'debt',amt:0,ik:'p'};
  if(d>=1){o.amt=nice534(d);o.hint=fill534(L.kindHint.debt,{A:m534(o.amt)});}else o.why=L.kindWhy.debt;
  out.push(o);
 }
 return out;
}
function key534(pid){return 'help534:'+pid;}
// Сколько нужно сейчас и сколько отдали — в деньгах страны, где вы живёте.
// 534 по проверке: долг и первый взнос — пока они правда нужны. Нужно не больше, чем отдано и ещё осталось долга
// (человек выплачивает его сам, подарок «Закрыть долг» идёт прямо в долг); жильё человек купил — нужно столько, сколько
// уже отдали.
function capCc534(x,p){
 if(!p)return Infinity;
 if(x.k==='debt')return debt534(p)*fx534(s.country,x.cc||s.country);
 if(x.k==='home'&&ownsHome534(p))return 0;
 return Infinity;
}
function needHelp534(goal){
 const x=goal?.ctx||{},cc=x.cc||s.country,given=fin534(x.given);
 let need=fin534(x.amt)*idx534(cc,x.ik)/(x.p0>0?x.p0:1);
 need=Math.min(need,given+capCc534(x,person534(x)));
 const k=fx534(cc,s.country);
 return {need:need*k,given:given*k,needCc:need,givenCc:given};
}
try{
 if(typeof goalTexts296==='object'&&!goalTexts296.help534)goalTexts296.help534={name:'',about:'',goal:'',done:[''],fail:[''],gone:[''],step:''};
}catch(e){}
if(B534.textKey296)textKey296=function(kind,ctx,...r){return kind==='help534'?'help534':B534.textKey296.call(this,kind,ctx,...r);};
if(B534.word296)word296=function(kind,ctx,field,...r){
 if(kind==='help534'){
  const p=person534(ctx),N=ctx?.name||p?.name||'';
  if(field==='name')return fill534(T534.name,{N});
  if(field==='goal'){
   const g=(typeof active296==='function'?active296():[]).find(x=>x.ctx===ctx);
   if(g){const r=needHelp534(g);return fill534(T534.progress,{A:m534(r.given),B:m534(r.need)});}
   return T534.kind[ctx?.k]||'';
  }
  if(field==='step')return goalTexts296.help534.step+' · '+N;
 }
 return B534.word296.call(this,kind,ctx,field,...r);
};
if(B534.why296)why296=function(kind,ctx,o,...r){
 const w=B534.why296.call(this,kind,ctx,o,...r);
 if(w||kind!=='help534')return w;
 const p=person534(ctx);
 if(!p||p.alive===false)return T534.dead;
 try{if(active296().some(g=>g.key===key534(p.id)))return T534.dup;}catch(e){}
 if(ctx&&ctx.k&&!(fin534(ctx.amt)>0))return T534.kindWhy[ctx.k]||'';
 return '';
};
if(B534.goalState296)goalState296=function(goal,...r){
 if(!goal||goal.kind!=='help534')return B534.goalState296.call(this,goal,...r);
 const p=person534(goal.ctx),N=goal.ctx?.name||p?.name||'';
 if(!p||p.alive===false)return {how:'gone',N,quiet:!!p&&p.alive===false};
 const v=needHelp534(goal);
 if(v.givenCc+.5<v.needCc)return null;
 return v.givenCc>=.5?{how:'done',N}:{how:'gone',N}; /* 534 по проверке: долг выплачен или жильё куплено без вас */
};
if(B534.step296)step296=function(goal,...r){
 if(goal&&goal.kind==='help534'){
  const p=person534(goal.ctx);
  return {label:word296('help534',goal.ctx,'step'),disabled:!p||p.alive===false,fn:()=>giveMenu534(goal.id)};
 }
 if(goal&&goal.kind==='save'&&goal.ctx?.what==='pension'&&on534())return {label:goalTexts296.savePension.step,fn:()=>penStep534(goal.id)};
 return B534.step296.call(this,goal,...r);
};

// ---------- окна ----------
function helpMenu534(){
 if(!s||s.dead)return;
 const L=T534,list=cands534();
 const opts=list.map(p=>{
  const w=why296('help534',{pid:p.id});
  return {label:p.name,hint:w||role534(p),disabled:!!w,why:w||undefined,fn:()=>kindMenu534(p.id)};
 });
 if(!opts.length)opts.push({label:L.none,disabled:true});
 opts.push({label:L.backGoals,fn:()=>goalsMenu296()});
 show(L.pickTitle,L.pickText,opts);
}
function kindMenu534(pid){
 const L=T534,p=(s.people||[]).find(x=>x.id===pid);
 if(!p||p.alive===false){helpMenu534();return;}
 const opts=helpKinds534(p).map(o=>{
  const why=o.why||'';
  return {label:L.kind[o.k]+(o.amt>0?' · '+m534(o.amt):''),hint:why||o.hint,disabled:!!why,why:why||undefined,fn:()=>termHelp534(p.id,o)};
 });
 opts.push({label:L.back,fn:()=>helpMenu534()});
 show(fill534(L.kindTitle,{N:p.name}),fill534(L.kindText,{N:p.name,R:low534(role534(p)),M:goal296.mood.done}),opts);
}
function termHelp534(pid,o){
 const L=T534,p=(s.people||[]).find(x=>x.id===pid);
 if(!p){helpMenu534();return;}
 const opts=C534.help.terms.map(m=>({label:L.term[m],hint:fill534(L.termHint,{A:m534(nice534(o.amt/m))}),fn:()=>setHelp534(pid,o,m)}));
 opts.push({label:L.back,fn:()=>kindMenu534(pid)});
 show(fill534(L.termTitle2,{N:p.name,X:L.kind[o.k]}),fill534(L.termText2,{A:m534(o.amt)}),opts);
}
function setHelp534(pid,o,months){
 const p=(s.people||[]).find(x=>x.id===pid);
 if(!p||!s||s.dead||typeof setGoal296!=='function')return false;
 const ctx={pid:p.id,name:p.name,k:o.k,amt:o.amt,cc:s.country,ik:o.ik,p0:idx534(s.country,o.ik),given:0};
 const goal=setGoal296(key534(p.id),'help534',ctx);
 if(!goal)return false;
 goal.until=goal.t+months;
 save();setTimeout(goalsMenu296,0);
 return true;
}
function giveMenu534(id){
 const L=T534,goal=(typeof active296==='function'?active296():[]).find(x=>x.id===id);
 if(!goal){goalsMenu296();return;}
 const p=person534(goal.ctx);
 if(!p||p.alive===false){goalsMenu296();return;}
 const r=needHelp534(goal),left=Math.max(0,r.need-r.given),cash=Math.max(0,fin534(s.cash)),opts=[];
 const all=Math.ceil(left);
 // 534 по проверке: отдавать больше нечего — кнопок «Отдать …» нет (было «Отдать всё, что осталось · 0»), цель закроет месяц.
 if(all>=1){
  opts.push({label:fill534(L.giveAll,{A:m534(all)}),hint:cash>=all?(goal.ctx.k==='debt'?L.giveHintDebt:L.giveHint):L.noCash,disabled:!(cash>=all),why:cash>=all?undefined:L.noCash,fn:()=>give534(id,all)});
  const part=Math.ceil(Math.min(left/2,typeof monthCost314==='function'?fin534(monthCost314()):left/2));
  if(part>=1&&part<all)opts.push({label:fill534(L.givePart,{A:m534(part)}),hint:cash>=part?(goal.ctx.k==='debt'?L.giveHintDebt:L.giveHint):L.noCash,disabled:!(cash>=part),why:cash>=part?undefined:L.noCash,fn:()=>give534(id,part)});
 }
 try{
  if(typeof remitMenu457==='function'&&typeof cands457==='function'&&(cands457().some(x=>x.id===p.id)||(s.work457?.rm||[]).some(x=>x.id===p.id)))
   opts.push({label:L.remit,hint:L.remitHint,fn:()=>remitMenu457()});
 }catch(e){}
 opts.push({label:L.backGoals,fn:()=>goalsMenu296()});
 const text=all>=1?L.giveText:r.given>=.5?L.giveEnough:L.giveNoNeed;
 show(fill534(L.giveTitle,{N:p.name}),fill534(text,{A:m534(r.given),B:m534(r.need)}),opts);
}
// Подарок кнопкой: со счёта сразу (spend231), человеку в кошелёк по курсу, в счёт цели.
function give534(id,v){
 const goal=(typeof active296==='function'?active296():[]).find(x=>x.id===id);
 if(!goal||!s||s.dead||s.age<18)return false;
 const p=person534(goal.ctx);
 v=Math.round(fin534(v));
 if(!p||p.alive===false||!(v>0)||fin534(s.cash)<v)return false;
 if(typeof spend231==='function'){if(!spend231(v,'Помощь близким'))return false;}else s.cash-=v;
 // 534 по проверке: «Закрыть долг» — деньги идут прямо в долг (p.debts58, в валюте долга); без этого они ложились в
 // кошелёк, кошелёк 308 тратил излишек, а человек выплачивал долг дальше по графику. Остаток (долг меньше подарка) — в кошелёк.
 let rest=v,debt=0;
 if(goal.ctx.k==='debt'){
  for(const d of debts534(p)){
   if(!(rest>=.5))break;
   const k=fx534(s.country,d.country||p.country||s.country),x=Math.min(fin534(d.balance),rest*k);
   d.balance=Math.max(0,Math.round(fin534(d.balance)-x));
   rest-=x/k;debt+=x/k;
  }
 }
 if(rest>=.5)p.privateCash=fin534(p.privateCash)+rest*fx534(s.country,p.country||s.country);
 goal.ctx.given=fin534(goal.ctx.given)+v*fx534(s.country,goal.ctx.cc||s.country);
 try{if(typeof rel==='function'){const f=()=>rel(p,{affection:2,trust:1});typeof calm282==='function'?calm282(f):f();}}catch(e){}
 try{log(fill534(T534.rec,{N:p.name}),fill534(pick534(debt>=.5?T534.recDebt:T534.recText,'rec|'+goal.id+'|'+t534()),{A:m534(v),N:p.name,R:low534(role534(p))}),'Цели');}catch(e){console.error(e);}
 save();setTimeout(()=>giveMenu534(id),0);
 return true;
}
// Переводы домой 457 этому человеку — в счёт цели.
if(B534.charge457)charge457=function(...a){
 const before={};
 try{for(const r of s?.work457?.rm||[])before[r.id]=fin534(r.tot);}catch(e){}
 const out=B534.charge457.apply(this,a);
 try{
  if(on534()&&s&&!s.dead&&typeof active296==='function'){
   for(const r of s.work457?.rm||[]){
    const d=fin534(r.tot)-fin534(before[r.id]);if(!(d>0))continue;
    const g=active296().find(x=>x.key===key534(r.id));
    if(g&&g.ctx)g.ctx.given=fin534(g.ctx.given)+d*fx534(r.cc||s.country,g.ctx.cc||s.country);
   }
  }
 }catch(e){console.error(e);}
 return out;
};
// Кнопка в окне «Цели»: перед «Закрыть».
if(B534.goalsMenu296)goalsMenu296=function(...a){
 if(!on534()||!s||s.dead)return B534.goalsMenu296.apply(this,a);
 const sh=show;
 show=function(title,text,opts,...rest){
  show=sh;
  try{
   if(title===goalLines296.window&&Array.isArray(opts)){
    const full=active296().length>=goal296.max;
    const why=s.age<goal296.ageMin.help534?goalWhy296.age:full?fill296(goalLines296.full,{N:goal296.max}):'';
    const o={label:T534.open,hint:why||T534.openHint,disabled:!!why,why:why||undefined,fn:()=>helpMenu534()};
    const i=Math.max(0,opts.length-1);
    opts=[...opts.slice(0,i),o,...opts.slice(i)];
    // 534 по проверке: в карточке 273 — главной, пока главных меньше двух (как «Накопить сумму» 314); иначе кнопка
    // пряталась в закрытом «Подробнее» даже в пустом окне «Цели».
    if(typeof nextCard273!=='undefined'&&nextCard273&&nextCard273.kind==='goals296'&&typeof nextCard273.build==='function'){
     const b=nextCard273.build;
     nextCard273={...nextCard273,build:(...x)=>{const r=b.apply(this,x);if(r&&Array.isArray(r.main)&&r.main.length<2)r.main=[...r.main,o.label];return r;}};
    }
   }
  }catch(e){console.error(e);}
  return sh.call(this,title,text,opts,...rest);
 };
 try{return B534.goalsMenu296.apply(this,a);}finally{show=sh;}
};
