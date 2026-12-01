'use strict';
// Сборка 277c «Управляющий» (docs/plans/277/plan.md, раздел 3). Подключается после director277-data.js и перед
// director277.js: режиссёр оборачивает функции-источники записей (recordContext277) в момент своей загрузки, и запись
// внутри manager277c(...) получает класс «рутина» по правилу fn:'manager277c' в director277-data.js.
//
// Когда дело ведёт управляющий (режим 263 «Через управляющего», b.mode263==='manager'), обычные события своего дела
// (виды managerKinds277c в director277-data.js: поставки, запасы, урожай, спрос, посещаемость, брони, мелкие
// происшествия точки, лишняя группа или спецпоказ) решаются сами: без окна, без пункта «Ожидают ответа», время не
// останавливается, в «Историю» не пишется. Отчёт кинотеатра по фильмам (сводка) при управляющем не приходит — сеансы
// остаются как были. Всё остальное (продажа и закрытие, «Дело может закрыться», платежи и долги, аренда и помещение,
// сотрудники, конкурент, проверки и прочее тяжёлое) — по-прежнему вам, окном или пунктом.
//
// Правило управляющего: если вы уже отвечали на такое событие (то же событие; иначе — тот же вид и то же действие),
// он решает так же, если это сейчас возможно. Иначе — первый по порядку вариант без расходов со счёта дела и без смены
// цен. Нет такого — событие ваше, как без управляющего (по таблице видов такого не бывает: у обычного вида всегда есть
// бесплатный вариант, managerHandles277c это проверяет заранее).
// Деньги и последствия — только через те же функции, что вызывает подтверждение в окне (businessCommit254, дальше
// businessApply254 в срок); случайных чисел — столько же, сколько при том же выборе в окне (выбор правила их не тратит).
// Итог — в «Делах предприятия» («Управляющий решил: …») и строкой в карточке дела, а не в «Истории».

const manager277cBase={offer:businessOffer254,apply:businessApply254,journal:businessJournal254,
 month:enterpriseLocationMonth168,menu:enterpriseMenu152};
// Действия, которые открывают отдельное окно условий (найм, оборудование, аренда, точка, помещение, совладелец,
// финансирование, закрытие, продажа) — управляющий их не выбирает.
const managerNative277c=new Set(['hire','equipment','rent','rentAccept','branch','premises','partner','finance','close','sale']);

// Контекст записей: всё, что пишется внутри, — рутина (director277-data.js, правило fn:'manager277c').
function manager277c(fn,...args){return fn(...args);}

function managerOn277c(b){return !!b&&b.status==='active'&&b.mode263==='manager';}
// Бесплатный вариант по шаблону события (без счёта дела): есть ли у события что выбрать без расходов и без смены цен.
function managerFreeOp277c(p){return !!p&&!managerNative277c.has(p.op)&&!(p.cost>0)&&!['price','refund','return'].includes(p.op);}
function managerHandles277c(b,e){
 if(!managerOn277c(b)||!e||typeof managerKinds277c==='undefined'||!managerKinds277c.has(e.kind))return false;
 try{if(freqTable277.business254.heavy(e))return false;}catch(x){}
 const probe={event:e.id,unit:1000,salesBacking:0,costBacking:0};
 return e.choices.some((c,i)=>managerFreeOp277c(businessPlan254(b,probe,i)));
}
// Источник частоты для businessMonth254 (business-events254.js): обычное событие дела при управляющем — свой.
function managerSource277c(b,e){try{return managerHandles277c(b,e)?'manager277c':'business254';}catch(x){return 'business254';}}

// «Как вы решали раньше»: последнее событие, на которое ответили вы (не управляющий), — то же событие, иначе тот же вид.
function managerPast277c(q){
 const e=businessIndex254[q.event];let same=null,kind=null;
 for(const bb of ownedEnterprises168())for(const c of bb.cases254?.cases||[]){
  if(c===q||c.choiceIndex==null||c.manager277c)continue;
  const ce=businessIndex254[c.event];if(!ce)continue;
  const op=c.plan?.op??businessPlan254(bb,c,c.choiceIndex)?.op;
  const x={event:c.event,index:c.choiceIndex,op,tick:c.tick??-1};
  if(c.event===q.event){if(!same||x.tick>=same.tick)same=x;}
  else if(ce.kind===e.kind){if(!kind||x.tick>=kind.tick)kind=x;}
 }
 return same||kind;
}
function managerPick277c(b,q){
 const e=businessIndex254[q.event];if(!e)return null;
 const plan=i=>{const p=businessPlan254(b,q,i);return p&&!managerNative277c.has(p.op)&&!businessWhy254(b,q,p)?p:null;};
 const past=managerPast277c(q);
 if(past){
  const i=past.event===q.event?past.index:e.choices.findIndex((c,j)=>past.op&&businessPlan254(b,q,j)?.op===past.op);
  if(i>=0&&plan(i))return {index:i,how:'past'};
 }
 for(let i=0;i<e.choices.length;i++){const p=plan(i);if(p&&!(p.cost>0)&&!['price','refund'].includes(p.op))return {index:i,how:'free'};}
 return null;
}

// Событие дела: у дела с управляющим обычное решается сразу, в том же месяце, тем же подтверждением, что в окне.
businessOffer254=function(b,event,...args){
 const e=businessIndex254[event];
 if(!managerHandles277c(b,e))return manager277cBase.offer.call(this,b,event,...args);
 const run=!!s.clock?.running;
 return manager277c(()=>{
  const q=manager277cBase.offer.call(this,b,event,...args);
  if(!q)return q;
  const pick=managerPick277c(b,q);
  if(!pick)return q; // решать вам — окно и пункт, как без управляющего
  q.manager277c={tick:s.clock.ticks,index:pick.index,how:pick.how};
  if(!businessCommit254(q.id,pick.index)){delete q.manager277c;return q;}
  (b.manager277c??={}).last={tick:s.clock.ticks,case:q.id};
  if(s.clock)s.clock.running=run; // offer останавливает время ради окна; окна нет
  return q;
 });
};
// Итог в срок (businessMonth254) — тоже рутина: он виден в «Делах предприятия».
businessApply254=function(b,q,...args){
 if(!q?.manager277c)return manager277cBase.apply.call(this,b,q,...args);
 return manager277c(()=>manager277cBase.apply.call(this,b,q,...args));
};

// Сводка: отчёт кинотеатра по фильмам при управляющем не приходит (сеансы остаются как были).
enterpriseLocationMonth168=function(b,...args){
 const before=s?.pending?new Set(s.pending):null;
 const out=manager277cBase.month.call(this,b,...args);
 if(before&&managerOn277c(b)&&typeof managerPending277c!=='undefined'){
  const mine=s.pending.filter(q=>q&&!before.has(q)&&q.businessId===b.id&&managerPending277c.has(q.type));
  for(const q of mine){const i=s.pending.indexOf(q);if(i>=0)s.pending.splice(i,1);}
  if(mine.length)(b.manager277c??={}).report={tick:s.clock.ticks,type:mine[0].type};
 }
 return out;
};

// ---------- Где виден итог ----------
function managerChoice277c(q){const e=businessIndex254[q?.event];return e?.choices[q.manager277c?.index]?.label||'';}
// Карточка дела: решения управляющего за последние три месяца.
function managerLine277c(b){
 if(!managerOn277c(b)||!b.manager277c)return '';
 const t=s.clock.ticks,m=b.manager277c,parts=[];
 const q=m.last&&(b.cases254?.cases||[]).find(c=>c.id===m.last.case);
 if(q?.manager277c&&t-q.manager277c.tick<=3)parts.push(businessIndex254[q.event].title+' — «'+managerChoice277c(q)+'»');
 if(m.report&&t-m.report.tick<=3)parts.push('отчёт по фильмам — сеансы как были');
 return parts.length?' Управляющий решил: '+parts.join('; ')+'.':'';
}
enterpriseMenu152=function(...args){
 const b=s?.enterprise152;
 let line='';try{line=managerLine277c(b);}catch(x){}
 if(!line)return manager277cBase.menu.apply(this,args);
 const showBase=show;
 show=function(title,text,...rest){show=showBase;return showBase.call(this,title,String(text??'')+line,...rest);};
 try{return manager277cBase.menu.apply(this,args);}finally{show=showBase;}
};
// «Дела предприятия»: у решённого управляющим — «Управляющий решил: «…»» вместо «Решение выполнено».
businessJournal254=function(id,...args){
 const b=businessFind254(id),cases=b?.cases254?.cases;
 if(!Array.isArray(cases)||!cases.some(q=>q.manager277c))return manager277cBase.journal.call(this,id,...args);
 const list=cases.slice(-20).reverse();
 const showBase=show;
 show=function(title,text,opts=[],...rest){
  show=showBase;
  const out=(opts||[]).map((o,i)=>{
   const q=list[i];if(!o||!q?.manager277c)return o;
   const e=businessIndex254[q.event],label=managerChoice277c(q);
   const due=q.status==='scheduled'&&typeof inMonth273==='function'?'итог — '+inMonth273(q.due):'';
   return {...o,hint:'Управляющий решил: «'+label+'»'+(due?' · '+due:''),
    fn:()=>show(e.title,'Управляющий решил: «'+label+'».'+(q.status==='scheduled'?(due?' '+due[0].toUpperCase()+due.slice(1)+'.':''):q.result?' '+q.result:''),
     [{label:'Назад',fn:()=>businessJournal254(id)}])};
  });
  return showBase.call(this,title,text,out,...rest);
 };
 try{return manager277cBase.journal.call(this,id,...args);}finally{show=showBase;}
};
