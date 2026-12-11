'use strict';
// Сборка 330 «Своё дело: события видов и театра» (бэклог п. 32, остаток просьбы владелицы 99). Числа и тексты —
// biz330-data.js, копия текстов — docs/plans/business/texts-330.md. Подключается после biz329.js, перед fixes27590*.js,
// fixes27591.js и forks306.js: все обёртки внешние.
//
// 1. События вида и театра (biz330Events): своё событие идёт тем же путём, что событие каталога 254 — дело в
//    b.cases254, пункт «Ожидают ответа», окно «Дела предприятия», управляющий 277c, шанс 329, деньги —
//    businessCommit254/businessApply254. В общий список businessEvents254 они не попадают (иначе прежний месяц 254
//    бросал бы кубик на них и сдвигал случайные числа): только в businessIndex254 по id, а предлагает их свой проход
//    после прежнего (businessMonth254), когда прежний ничего не предложил, — по h2752, × темп 277b. Создание дела и
//    бросок ответа — под своим генератором (calm330): случайные числа игры не тратятся. Сверх прежнего у события —
//    fx: спрос и цена на несколько месяцев после итога, перенос премьеры 286.
// 2. Постоянные клиенты и зрители (b.clients154, до трёх): доверие от 70 — «свой человек», приводит знакомых
//    (спрос × 1,015 за каждого, у театра × 1,02 — абонементы; при конкуренте 266 рядом — × 1,5 от прибавки), ходит на
//    премьеры (строка в записи «Премьера спектакля»); плохой сервис (очередь, жалоба без ответа) — доверие ниже, ниже 40
//    — уходит и говорит об этом (спрос × 0,97 на три месяца). Карточка «Постоянный зритель · Имя» вместо голой
//    карточки человека. Спрос — модификатором 254 на время месяца (как 286 и 329).
// 3. Закрытие с цифрами: «Закрыть дело?», «Дело может закрыться», «Продать дело» — сколько придёт вам и совладельцу,
//    налог, судьба помещения и людей; числа — closeQuote330, то же, что зачислит closeEnterprise152. Своё помещение
//    (266) больше не пропадает: при закрытии, продаже и закрытии по сроку оно продаётся по цене выкупа
//    (premisesPrice266) — деньги на счёт дела до раздела по долям; вложенное в помещение — без налога.
// 4. Больше трёх сотрудников: сколько людей — по помещению (staffLimit330); прежнее «3» — точечно в enterprise152.js,
//    business272.js, fixes27575.js, troupe317.js (пометка «330»).
// 5. Вклад владельца и налог: в делах, открытых с 330 (b.v330), обычные выплаты себе не облагаются, пока вложенное
//    (старт + «Вклад владельца», bzCapital27512) не вернулось — как было только при закрытии и продаже (27512).
// Отрисовка и окна не пишут; прогноз не меняется (события и клиенты — модификаторы 254, разовое — по счёту дела).

const B330={
 month:enterpriseLocationMonth168,
 bm254:typeof businessMonth254==='function'?businessMonth254:null,
 plan254:typeof businessPlan254==='function'?businessPlan254:null,
 commit254:typeof businessCommit254==='function'?businessCommit254:null,
 apply254:typeof businessApply254==='function'?businessApply254:null,
 open254:typeof businessOpen254==='function'?businessOpen254:null,
 offer254:typeof businessOffer254==='function'?businessOffer254:null,
 cardOpts:typeof bzCardOpts272==='function'?bzCardOpts272:null,
 close:closeEnterprise152,
 closeDebt:typeof bzCloseDebt272==='function'?bzCloseDebt272:null,
 sell:typeof bzSell272==='function'?bzSell272:null,
 sellMenu:typeof bzSellMenu272==='function'?bzSellMenu272:null,
 warnMenu:typeof bzWarnMenu272==='function'?bzWarnMenu272:null,
 capital:typeof bzCapital27512==='function'?bzCapital27512:null,
 distribute:distributeEnterprise158,
 start:startEnterprise152,
 prem:typeof premieres286==='function'?premieres286:null,
 menu:enterpriseMenu152
};
let closing330=null;     // { id, prem } — пока идёт закрытие дела (помещение без налога, выплата — по правилу закрытия)

// ---------- помощники ----------
function kind330(b){return typeof bzKind272==='function'?bzKind272(b):'repair';}
function money330(b,n){return typeof bzMoney272==='function'?bzMoney272(b,n):money((Number(n)||0)*fxRate86(b.country));}
function fill330(t,o={},g){
 t=String(t||'').replace(/\{([A-Za-z]+)\}/g,(m,k)=>o[k]!=null?String(o[k]):m);
 return t.replace(/\[([^\]|]*)\|([^\]]*)\]/g,(m,a,c)=>g==='f'?c:a);
}
function h330(key){return typeof h2752==='function'?h2752('330|'+key):.5;}
// Свой генератор на время вызова: случайные числа игры не тратятся (создание человека-клиента, бросок ответа).
function calm330(key,fn){
 const keep=Math.random;let a=Math.floor(h330(key)*4294967296)>>>0;
 Math.random=function(){a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return((t^(t>>>14))>>>0)/4294967296;};
 try{return fn();}finally{if(Math.random!==keep)Math.random=keep;}
}
const ev330=Object.fromEntries(biz330Events.map(e=>[e.id,e]));
function mine330(id){return !!ev330[id];}
// Событие в общем указателе 254: заголовок, текст, вид, варианты с p каталога (поправка шанса 329 вокруг среднего).
for(const e of biz330Events){
 if(typeof businessIndex254==='undefined')break;
 businessIndex254[e.id]={id:e.id,title:e.title,text:e.text,kind:e.kind,businesses:[],p:e.p,cooldown:e.cd,v330:true,
  choices:e.ch.map((c,i)=>({id:e.id+'_C0'+(i+1),label:c[0],p:c[1]}))};
}

// ---------- театр: условия и подстановки ----------
function rep330(b){try{return typeof rep286State==='function'&&kind330(b)==='theatre'?rep286State(b):null;}catch(e){return null;}}
function title330(x){return typeof qt286==='function'?qt286(x?.title||''):'«'+(x?.title||'')+'»';}
function play330(x){return typeof playOf286==='function'?playOf286(x):{};}
function actor330(b){
 try{
  const ms=typeof members317==='function'?members317(b):[];
  const m=ms.find(m=>m.r==='actor')||ms[0];
  if(m?.p)return m.p;
 }catch(e){}
 return (typeof enterpriseStaff155==='function'?enterpriseStaff155(b):[])[0]||null;
}
function regs330(b,min=biz330Cfg.reg.reg){
 return (b?.clients154||[]).map(id=>typeof living==='function'?living(id):s.people.find(p=>p.id===id))
  .filter(p=>p&&p.alive!==false&&p.country===b.country&&(!p.city18||p.city18===b.city)&&(p.inner?.trust??0)>=min);
}
// Условие события и подстановки текста ({T}, {N}, {S}); null — событие сейчас не подходит.
function need330(b,e,t=s.clock.ticks){
 const n=e.need,st=rep330(b),shows=st?.shows||[];
 if(!n)return {};
 if(n==='staff')return (typeof enterpriseStaff155==='function'?enterpriseStaff155(b):[]).length?{}:null;
 if(n==='present')return typeof businessPresent263==='function'&&businessPresent263(b)?{}:null;
 if(n==='show'){const x=shows.filter(x=>x.prem<=t)[Math.floor(h330(b.id+'|show|'+t)*99)%Math.max(1,shows.filter(x=>x.prem<=t).length)];return x?{T:title330(x),show:x.id}:null;}
 if(n==='next'){const x=shows.find(x=>x.prem>t&&x.prem-t<=1&&!x.back2861);const a=actor330(b);return x&&a?{T:title330(x),N:a.name,g:a.gender,show:x.id,pid:a.id}:null;}
 if(n==='modern'){const x=shows.find(x=>x.prem<=t&&play330(x).era!=='c'&&!play330(x).kids);return x?{T:title330(x),show:x.id}:null;}
 if(n==='recent'){const x=shows.find(x=>x.prem<=t&&t-x.prem<=3&&!play330(x).kids&&play330(x).genre!=='c');
  return x?{T:title330(x),show:x.id,S:biz330Cfg.strict.has(b.country)?biz330T.scandal.strict:biz330T.scandal.soft}:null;}
 if(n==='troupe'){const x=shows.find(x=>x.prem<=t&&!play330(x).kids)||shows[0];return x&&(typeof enterpriseStaff155==='function'?enterpriseStaff155(b):[]).length>=2?{T:title330(x),show:x.id}:null;}
 if(n==='regular'){const p=regs330(b)[0];return p?{N:p.name,g:p.gender,pid:p.id}:null;}
 return {};
}
function tender330(b,e){return e?.id==='E33304'&&!biz330Cfg.grant.has(b.country);}
function text330(e,ctx,b){return fill330(b&&tender330(b,e)&&e.alt?e.alt.text:e.text,ctx||{},ctx?.g);}

// ---------- план варианта ----------
function tpl330(b,q,index){
 const e=ev330[q.event],c=e?.ch[index];if(!c)return null;
 const fx=c[7]||{};
 let label=c[0],rev=c[4],dp=fx.dp||0,ok=c[5],fail=c[6];
 if(tender330(b,e)&&index===0){label=biz330T.tender;rev=1;dp-=.1;if(e.alt){ok=e.alt.ok;fail=e.alt.fail;}}
 if(e.id==='E33306'&&index===0&&biz330Cfg.strict.has(b.country))dp-=.08;
 return {label,op:c[2],cost:c[3],rev,ok,fail,fx,dp};
}
// Спад спроса или цены после итога (fx) — управляющий такой вариант нейтральным не считает.
function bad330(fx){return [fx.ok,fx.fail].some(r=>r&&((r.d&&r.d<1)||(r.p&&r.p<1)));}
if(B330.plan254)businessPlan254=function(b,q,index,...a){
 if(!q||!mine330(q.event))return B330.plan254.call(this,b,q,index,...a);
 const t=tpl330(b,q,index);if(!t)return null;
 const plan={op:t.op,cost:Math.round(t.cost*q.unit),revenue:Math.round(t.rev*q.unit),success:t.ok,failure:t.fail,
  p:ev330[q.event].ch[index][1],months:t.op==='contract'?2:1,v330:true,i330:index,bad330:bad330(t.fx)};
 if(plan.op==='refund'){plan.cost=q.salesBacking;plan.revenue=0;}
 if(plan.op==='return')plan.revenue=q.costBacking;
 try{if(typeof rolled329!=='undefined'&&rolled329.has(plan.op)&&q.status!=='scheduled'&&typeof chance329==='function')plan.p=chance329(b,q,index,plan).p;}catch(e){console.error(e);}
 if(t.dp)plan.p=Math.max(.05,Math.min(.95,plan.p+t.dp));
 return plan;
};
// Вариант с условием — серый с причиной (её видят окно 254, подтверждение и управляющий 277c: businessWhy254).
function mgr330(b){return typeof managerOn277c==='function'&&managerOn277c(b);}
function why330(b,q,index){
 const e=ev330[q.event],fx=e?.ch[index]?.[7]||{};
 if(fx.need==='staff'&&!(typeof enterpriseStaff155==='function'&&enterpriseStaff155(b).length))return 'Нужны сотрудники';
 if(fx.need==='present'&&mgr330(b))return 'Дело ведёт управляющий';
 if(fx.need==='present'&&!(typeof businessPresent263==='function'&&businessPresent263(b)))return 'Вас нет на месте';
 if(fx.post){const x=rep330(b)?.shows?.find(x=>x.id===q.v330?.show);if(!x||!(x.prem>s.clock.ticks))return 'Премьера уже прошла';}
 return '';
}
if(typeof businessWhy254==='function'){
 const base=businessWhy254;
 businessWhy254=function(b,q,plan,...a){
  if(plan?.v330&&q&&mine330(q.event)){const w=why330(b,q,plan.i330);if(w)return w;}
  return base.call(this,b,q,plan,...a);
 };
}
if(typeof managerNeutral277c==='function'){
 const base=managerNeutral277c;
 managerNeutral277c=function(p,...a){return p?.v330&&p.bad330?false:base.call(this,p,...a);};
}

// ---------- предложить событие ----------
// Месяц хода: внутри хода месяца тик уже новый, а s.clock.month ещё прежний (phaseNow278, как в 278 и 307).
function month330(){return ((s.clock.month??0)+(typeof phaseNow278==='function'?phaseNow278():0))%12;}
// Частота: сумма шансов событий 330 у дела — не больше rate × сумма шансов его событий 254.
function scale330(b){
 const k=kind330(b);
 const base=(typeof businessEvents254!=='undefined'?businessEvents254:[]).filter(e=>!e.businesses.length||e.businesses.includes(b.specialty)).reduce((n,e)=>n+(e.p||0),0);
 const mine=biz330Events.filter(e=>e.kinds.includes(k)).reduce((n,e)=>n+e.p,0);
 return mine>0?Math.min(1,biz330Cfg.rate*base/mine):1;
}
function eligible330(b,e,t){
 if(!e.kinds.includes(kind330(b)))return null;
 const st=b.cases254;if((t-(st?.cooldowns?.[e.id]??-1000))<e.cd)return null;
 if(e.mo){const m=(month330()+(biz330Cfg.south.has(b.country)?6:0))%12;if(!e.mo.includes(m))return null;}
 return need330(b,e,t);
}
function offer330(b,e,ctx){
 const idx=businessIndex254[e.id],keep=idx.text,tick=s.clock.ticks;
 idx.text=text330(e,ctx,b);
 try{
  return calm330('offer|'+b.id+'|'+e.id+'|'+tick,()=>{
   const q=businessOffer254(b,e.id);
   if(q){q.v330={t:idx.text};if(ctx.show)q.v330.show=ctx.show;if(ctx.pid)q.v330.pid=ctx.pid;
    if(ctx.pid&&e.need==='regular'){q.customer=ctx.pid;if(q.entity)q.entity.customer=ctx.pid;}}
   return q;
  });
 }finally{idx.text=keep;}
}
function pass330(){
 const tick=s.clock.ticks,list=typeof ownedEnterprises168==='function'?ownedEnterprises168():[];
 if(list.some(b=>b.cases254?.cases?.some(q=>['offered','proposal','saleProposal'].includes(q.status))))return;
 for(const b of list){
  if(b.status!=='active'||!b.history?.length||typeof businessLocal254==='function'&&!businessLocal254(b))continue;
  const mark=b.e330??={};if(mark.t===tick)continue;mark.t=tick;
  const cands=biz330Events.map(e=>[e,eligible330(b,e,tick)]).filter(x=>x[1]);
  if(!cands.length)continue;
  const off=Math.floor(h330(b.id+'|rot|'+tick)*cands.length)%cands.length,k=scale330(b);
  for(const [e,ctx] of cands.slice(off).concat(cands.slice(0,off))){
   const src=typeof managerSource277c==='function'?managerSource277c(b,businessIndex254[e.id]):'business254';
   const f=typeof freq277==='function'?freq277(src,businessIndex254[e.id]):1;
   if(h330(b.id+'|'+e.id+'|'+tick)<e.p*k*f&&offer330(b,e,ctx))return;
  }
 }
}
// Свой слот: на время прежнего месяца 254 дела 330 спрятаны — прежний месяц видит ту же «занятость» и бросает те же
// кубики, что без 330. Свои дела (срок ответа, итог в срок) — здесь же, своим генератором.
function cases330(b,mine){
 const tick=s.clock.ticks;
 for(const q of mine){
  if(['offered','proposal','saleProposal','scheduled'].includes(q.status)&&!businessValid254(b,q)){businessCancel254(b,q);continue;}
  if(['offered','proposal','saleProposal'].includes(q.status)&&tick>=q.expires){q.status='expired';q.entity.status='expired';}
  if(q.status==='scheduled'&&q.due<=tick)calm330('apply|'+q.id,()=>businessApply254(b,q,q.roll<q.plan.p));
 }
}
if(B330.bm254)businessMonth254=function(...a){
 const hid=[];
 try{
  for(const b of (typeof ownedEnterprises168==='function'?ownedEnterprises168():[])){
   const all=b.cases254?.cases;if(!Array.isArray(all)||!all.some(q=>mine330(q.event)))continue;
   hid.push([b,all]);b.cases254.cases=all.filter(q=>!mine330(q.event));
  }
 }catch(e){console.error(e);}
 let out;
 try{out=B330.bm254.apply(this,a);}
 finally{
  for(const [b,all] of hid){const now=b.cases254.cases;b.cases254.cases=all.concat(now.filter(q=>!all.includes(q)));}
 }
 try{
  if(s&&!s.dead)for(const [b,all] of hid){const mark=b.e330??={};if(mark.c===s.clock.ticks)continue;mark.c=s.clock.ticks;cases330(b,all.filter(q=>mine330(q.event)));}
  if(s&&!s.dead)pass330();
 }catch(e){console.error(e);}
 return out;
};
// Ответ на своё событие — бросок своим генератором (тот же, что увидит итог): число на кнопке = исход.
if(B330.commit254)businessCommit254=function(id,index,...a){
 const f=typeof businessCase254==='function'?businessCase254(id):null;
 if(!f||!mine330(f.q.event))return B330.commit254.call(this,id,index,...a);
 if(why330(f.b,f.q,index))return false;
 return calm330('roll|'+id+'|'+index,()=>B330.commit254.call(this,id,index,...a));
};
// Итог: сверх прежнего — спрос и цена на несколько месяцев, перенос премьеры; счёт к оплате — только там, где текст
// итога о нём говорит (fx.inv).
if(B330.apply254)businessApply254=function(b,q,success,...a){
 const out=B330.apply254.call(this,b,q,success,...a);
 try{
  if(out&&b&&q&&mine330(q.event)&&q.status==='resolved'&&q.choiceIndex!=null){
   const fx=ev330[q.event].ch[q.choiceIndex]?.[7]||{},r=success?fx.ok:fx.fail,tick=s.clock.ticks,st=businessState254(b);
   if(!success&&!fx.inv&&Array.isArray(st.receivables))st.receivables=st.receivables.filter(x=>x.id!==q.id+':invoice');
   if(r&&(r.d||r.p)){const m={case:q.id+':330',until:tick+(r.m||1)};if(r.d)m.demand=r.d;if(r.p)m.price=r.p;st.modifiers.push(m);}
   if(fx.post&&q.v330?.show){const x=rep330(b)?.shows?.find(x=>x.id===q.v330.show);if(x&&x.prem>tick){x.prem++;x.post330=tick;}}
  }
 }catch(e){console.error(e);}
 return out;
};
// Окно события: текст с именами и спектаклем (как пришло), подпись варианта по стране — на один показ (и на нажатие).
if(B330.open254)businessOpen254=function(id,...a){
 const f=typeof businessCase254==='function'?businessCase254(id):null;
 if(!f||!mine330(f.q.event))return B330.open254.call(this,id,...a);
 const {b,q}=f,idx=businessIndex254[q.event],keep=idx.text,labels=idx.choices.map(c=>c.label);
 const mine=idx.choices.map((c,i)=>tpl330(b,q,i)?.label||c.label);
 const put=()=>{idx.text=q.v330?.t||keep;idx.choices.forEach((c,i)=>{c.label=mine[i];});};
 const back=()=>{idx.text=keep;idx.choices.forEach((c,i)=>{c.label=labels[i];});};
 const showBase=show;
 show=function(title,text,opts=[],...rest){
  show=showBase;
  const out=(opts||[]).map(o=>o&&typeof o.fn==='function'?{...o,fn:(...x)=>{put();try{return o.fn(...x);}finally{back();}}}:o);
  return showBase.call(this,title,text,out,...rest);
 };
 put();
 try{return B330.open254.call(this,id,...a);}finally{show=showBase;back();}
};

// ---------- постоянные клиенты ----------
function regMult330(b){
 const C=biz330Cfg.reg,n=Math.min(C.max,regs330(b).length);
 if(!n)return 1;
 const add=(kind330(b)==='theatre'?C.addTheatre:C.add)*n*(comp330(b)?C.comp:1);
 return 1+add;
}
function comp330(b){return b?.competitor266!=null&&s.clock.ticks-b.competitor266<=60;}
function trust330(p,d){if(!p.inner)return;p.inner.trust=Math.max(0,Math.min(100,(Number(p.inner.trust)||0)+d));}
function regState330(b){return b.reg330&&typeof b.reg330==='object'?b.reg330:null;}
function regMonth330(b,T,first){
 const C=biz330Cfg.reg,st=b.reg330??={v:1,t:T,m:{}};st.m??={};
 const h=b.history?.at(-1),slow=h&&h.tick===T&&h.capacity263>0&&h.demand263>h.capacity263*C.slow;
 // Жалоба без ответа: «Не обращать внимания» ставят между месяцами (тик прошлого месяца) — разбор в ближайшем месяце,
 // метка на самом деле (q.ign330), чтобы один ответ не задел дважды.
 let ignored=false;
 for(const q of b.cases254?.cases||[])if(q.status==='resolved'&&q.plan?.op==='ignore'&&q.ign330==null){q.ign330=T;if(!first&&(q.finished??T)>=T-1)ignored=true;}
 for(const id of [...(b.clients154||[])]){
  const p=typeof living==='function'?living(id):null;if(!p||p.alive===false)continue;
  const m=st.m[id]??={t0:T,n:0};
  if(p.country!==b.country||p.city18&&p.city18!==b.city)continue;
  if(!first){
   // Доверие клиента — прямо в inner (rel по пути заводит у человека лениво поля и сдвигал бы случайные числа игры).
   if(slow&&h330(b.id+'|wait|'+id+'|'+T)<C.waitHit)trust330(p,C.waitTrust);
   if(ignored)trust330(p,C.ignoreTrust);
  }
  const tr=p.inner?.trust??0;
  if(tr>=C.reg){
   if(m.reg==null){m.reg=T;if(!first)log(fill330(biz330T.regTitle,{N:p.name}),fill330(biz330T.regText[kind330(b)==='theatre'?'theatre':'other'],{T:b.title,N:p.name}),'Своё дело');}
   if(!first&&h330(b.id+'|bring|'+id+'|'+T)<C.bring)m.n=(m.n||0)+1;
  }else if(m.reg!=null&&tr<C.leave&&!first){
   // Место ушедшего занимает новый человек — своим генератором: у дела столько же клиентов, рассказы 154 бросают те же
   // кубики, что без 330.
   const i=b.clients154.indexOf(id);delete st.m[id];
   calm330('newc|'+b.id+'|'+id+'|'+T,()=>{const c=person('Клиент',rnd(22,65),undefined,b.country,b.city);c.city18=b.city;s.people.push(c);b.clients154.splice(i,1,c.id);st.m[c.id]={t0:T,n:0};});
   const cs=businessState254(b);cs.modifiers.push({case:'biz330leave',until:T+C.leaveM,demand:C.leaveD});
   log(fill330(biz330T.leaveTitle,{N:p.name}),fill330(biz330T.leaveText,{T:b.title,N:p.name},p.gender),'Своё дело');
  }
 }
 for(const id of Object.keys(st.m))if(!(b.clients154||[]).includes(id))delete st.m[id];
}
enterpriseLocationMonth168=function(b,...a){
 if(!b||!s||s.dead||b.status!=='active'||!(b.last<s.clock.ticks))return B330.month.call(this,b,...a);
 const T=s.clock.ticks,first=!regState330(b);
 const mult=first?1:regMult330(b);
 let mod=null;
 if(mult!==1&&typeof businessState254==='function'){const cs=businessState254(b);mod={case:'biz330',until:T,demand:mult};cs.modifiers.push(mod);}
 let out;
 try{out=B330.month.call(this,b,...a);}
 finally{if(mod&&b.cases254?.modifiers)b.cases254.modifiers=b.cases254.modifiers.filter(m=>m!==mod);}
 try{const h=b.history?.at(-1);if(h&&h.tick===T&&mult!==1)h.reg330=+mult.toFixed(4);if(b.status==='active')regMonth330(b,T,first);}catch(e){console.error(e);}
 return out;
};
// Премьера своего театра: постоянные зрители в зале.
if(B330.prem)premieres286=function(b,st,tick,...a){
 const ppl=regs330(b),names=ppl.map(p=>p.name);
 if(!names.length)return B330.prem.call(this,b,st,tick,...a);
 const line=names.length===1?fill330(biz330T.premiere1,{L:names[0]},ppl[0].gender):fill330(biz330T.premiere,{L:names.join(', ')});
 const lg=log;
 log=function(title,text,...r){
  if(String(title).startsWith('Премьера спектакля · '))text=String(text)+line;
  return lg.call(this,title,text,...r);
 };
 try{return B330.prem.call(this,b,st,tick,...a);}finally{log=lg;}
};
// Подпись по полу человека: «Постоянный зритель · Лев», «Постоянная зрительница · Вера».
const regNouns330={'Зритель':['зритель','зрительница'],'Гость':['гость','гостья'],'Покупатель':['покупатель','покупательница'],
 'Клиент':['клиент','клиентка'],'Заказчик':['заказчик','заказчица'],'Автор':['автор','автор']};
function regTitle330(b,p){
 const role=(typeof bzProfile272==='function'?bzProfile272(b).role:null)||'Клиент';
 const reg=(p.inner?.trust??0)>=biz330Cfg.reg.reg,f=p.gender==='f',w=regNouns330[role];
 return (reg&&w?(f&&role!=='Автор'?'Постоянная ':'Постоянный ')+w[f?1:0]:role)+' · '+p.name;
}
function regLikes330(b,p){
 const k=kind330(b);
 if(k==='theatre'&&typeof playGenres286!=='undefined'){const g=Object.values(playGenres286).filter(x=>x!=='сказка');return g[Math.floor(h330('like|'+p.id)*g.length)%g.length];}
 try{const items=biz329Kinds?.[k]?.items||[];if(items.length){const it=items[Math.floor(h330('like|'+p.id)*items.length)%items.length];return String(it[1]||it.name||'').toLowerCase();}}catch(e){}
 return '';
}
function regMenu330(id,pid){
 const b=typeof bzById272==='function'?bzById272(id):null,p=typeof living==='function'?living(pid):null;
 if(!b||!p)return typeof enterpriseMenu152==='function'?enterpriseMenu152():undefined;
 const C=biz330Cfg.reg,st=regState330(b)?.m?.[pid],tr=Math.round(p.inner?.trust??0),reg=tr>=C.reg;
 const since=st&&st.t0>(regState330(b).t||0)&&typeof sinceMonth273==='function'?fill330(biz330T.since,{D:sinceMonth273(st.t0).replace(/^с /,'')}):biz330T.sinceOld;
 const like=regLikes330(b,p),n=st?.n||0;
 const rows=[since+'.','Доверие — '+tr+' из 100.'];
 if(like)rows.push(biz330T.likes+': '+like+'.');
 rows.push(fill330(biz330T.brought,{},p.gender)+': '+(n?n:biz330T.broughtNone)+'.');
 rows.push((tr>=80?biz330T.review.hi:tr>=55?biz330T.review.mid:biz330T.review.lo));
 const add=(kind330(b)==='theatre'?C.addTheatre:C.add);
 rows.push(biz330T.gives+': '+(reg?fill330(biz330T.givesOn,{X:(Math.round(add*1000)/10).toString().replace('.',',')+'%'})+(comp330(b)?biz330T.givesComp:''):fill330(biz330T.givesOff,{X:C.reg})));
 show(regTitle330(b,p),b.title+'\n'+rows.join('\n'),[
  {label:biz330T.personBtn,fn:()=>personDetail(p.id)},
  {label:'Назад',fn:()=>{if(typeof selectEnterprise168==='function')selectEnterprise168(b.id);enterpriseMenu152();}}
 ]);
}

// ---------- сотрудники ----------
function staffLimit330(b){
 const C=biz330Cfg.staff,sp=b?.space157||'standard';
 return (C[sp]??C.standard)+(b?.branch159?C.branch:0)+(b&&kind330(b)==='theatre'?C.theatre:0);
}
function staffWhy330(b){
 const n=typeof enterpriseStaff155==='function'?enterpriseStaff155(b).length:0,lim=staffLimit330(b);
 return n>=lim?fill330(biz330T.staffFull,{N:n}):'';
}

// ---------- закрытие и продажа: цифры ----------
function capPure330(b){
 if(!b)return 0;
 let base=b.capital27512;
 if(!Number.isFinite(base)){try{base=typeof bzStart27512==='function'?Math.round(bzStart27512(b)):0;}catch(e){base=0;}}
 let dep=0;try{dep=(b.cases254?.ledger||[]).filter(r=>r&&r.note==='Вклад владельца'&&r.amount>0).reduce((n,r)=>n+r.amount,0);}catch(e){}
 return Math.max(0,base+dep-(b.capitalBack27512||0));
}
function prem330(b){return b?.ownPremises266&&typeof premisesPrice266==='function'?premisesPrice266(b):0;}
// Что даст закрытие (sell — продажа покупателю по оценке 272): деньги в валюте дела, вам — в вашей.
function closeQuote330(b,sell=false){
 const share=b.partner158?.share??0,prem=prem330(b),price=sell&&typeof bzSalePrice272==='function'?bzSalePrice272(b):0;
 // Закрыть самому: помещение сначала покрывает минус кассы. Продать: долг до цены уходит покупателю (272: касса →
 // max(0, касса + цена), непокрытое — ваш счёт 312), помещение — сверху.
 const cash=Number(b.cash)||0,total=sell?Math.max(0,cash+price)+prem:cash+prem,payout=Math.max(0,total);
 const partner=Math.floor(payout*share),you=(payout-partner)*fxRate86(b.country);
 const free=Math.min(you,(capPure330(b)+prem)*fxRate86(b.country));
 const tax=Math.max(0,you-free)*(typeof taxRate266==='function'?taxRate266(s.country):.25);
 const debt=sell?Math.max(0,-(cash+price)):total<0?-total:0;
 return {cash,prem,price,payout,partner,you,tax,debt,share};
}
function closeLines330(b,sell=false){
 const q=closeQuote330(b,sell),out=[];
 if(q.payout>.5){
  out.push(fill330(biz330T.closeYou,{X:money(q.you)})+(q.tax>=.5?fill330(biz330T.closeYouTax,{T:money(q.tax)}):'')+(q.partner>.5?', '+fill330(biz330T.closePartner,{X:money330(b,q.partner)}):'')+'.');
 }else if(!(q.debt>.5))out.push(biz330T.closeNothing);
 if(q.prem>0&&!sell)out.push(fill330(biz330T.closePrem,{X:money330(b,q.prem)}));
 else if(!q.prem&&!sell)out.push(biz330T.closeRent);
 if(typeof enterpriseStaff155==='function'&&enterpriseStaff155(b).length)out.push(sell?biz330T.closeStaffSale:biz330T.closeStaff);
 return out;
}
function closeHint330(b,sell=false){
 const q=closeQuote330(b,sell);
 if(!(q.payout>.5))return '';
 return q.partner>.5?fill330(biz330T.closeHintP,{X:money(q.you),Y:money330(b,q.partner)}):fill330(biz330T.closeHint,{X:money(q.you)});
}
function byTitle330(text){
 text=String(text||'');
 return (typeof ownedEnterprises168==='function'?ownedEnterprises168():[]).filter(b=>b.status==='active'&&b.title&&(text.startsWith(b.title)||text.includes('«'+b.title+'»'))).sort((x,y)=>y.title.length-x.title.length)[0]||null;
}
// Помещение и долг 312 в тексте окна: на время вызова прежнего показа на счёте дела — уже с ценой помещения.
function withPrem330(b,fn){
 const p=prem330(b);
 if(!p)return fn();
 b.cash+=p;
 try{return fn();}finally{b.cash-=p;}
}
{
 const sh=show;
 show=function(title,text,opts,...r){
  try{
   if(title==='Закрыть дело?'&&typeof text==='string'){
    const b=byTitle330(text);
    if(b){const add=closeLines330(b,false);text=text.replace(/\.?\s*$/,'.')+'\n'+add.join(' ');return withPrem330(b,()=>sh.call(this,title,text,opts,...r));}
   }
  }catch(e){console.error(e);}
  return sh.call(this,title,text,opts,...r);
 };
}
if(B330.sellMenu)bzSellMenu272=function(b,...a){
 if(!b||b.status!=='active')return B330.sellMenu.call(this,b,...a);
 const q=closeQuote330(b,true),sb=show;
 show=function(title,text,...r){
  show=sb;
  if(title==='Продать дело'){
   text='Покупатель готов забрать дело «'+b.title /* 275.92 */+'» как есть'+(b.cash<0?', вместе с долгами,':'')+' и заплатить '+money330(b,q.price)+'.'+
    (q.prem?fill330(biz330T.saleWithPrem,{X:money330(b,q.prem)}):'')+'\n'+closeLines330(b,true).join(' ');
   return sb.call(this,title,text,...r);
  }
  return sb.call(this,title,text,...r);
 };
 try{return B330.sellMenu.call(this,b,...a);}finally{show=sb;}
};
if(B330.warnMenu)bzWarnMenu272=function(b,...a){
 if(!b||b.status!=='active')return B330.warnMenu.call(this,b,...a);
 const sb=show;
 show=function(title,text,opts,...r){
  show=sb;
  try{
   if(Array.isArray(opts))opts=opts.map(o=>{
    if(o?.label==='Закрыть дело самому'){const h=closeHint330(b,false);return h?{...o,hint:h}:o;}
    if(o?.label==='Продать дело'){const p=prem330(b);return p?{...o,hint:(o.hint||'')+' · помещение — ещё '+money330(b,p)}:o;}
    return o;
   });
  }catch(e){console.error(e);}
  return sb.call(this,title,text,opts,...r);
 };
 try{return B330.warnMenu.call(this,b,...a);}finally{show=sb;}
};
// Закрытие: своё помещение продаётся, деньги — на счёт дела до раздела; вложенное в него — без налога.
closeEnterprise152=function(id,...a){
 const b=s?.enterprise152&&s.enterprise152.id===id?s.enterprise152:null;
 if(!b||b.status!=='active'||s.dead)return B330.close.call(this,id,...a);
 const p=prem330(b),prev=closing330;
 if(p){b.cash+=p;b.ownPremises266=false;}
 closing330={id,prem:p||(prev&&prev.id===id?prev.prem:0)};
 const lg=log;
 if(p)log=function(title,text,...r){
  if((title==='Своё дело закрыто'||title==='Своё дело продано')&&String(text).startsWith(b.title))text=String(text).replace(/\.?$/,'.')+(sell330===b.id?'':forced330===b.id?' '+fill330(biz330T.forced,{X:money330(b,p)}):' Своё помещение продано за '+money330(b,p)+'.');
  return lg.call(this,title,text,...r);
 };
 let ok=false;
 try{ok=B330.close.call(this,id,...a);}
 finally{log=lg;closing330=prev;if(!ok&&p&&b.status==='active'){b.cash-=p;b.ownPremises266=true;}}
 if(ok&&p)b.prem330={price:p,tick:s.clock.ticks,sold:sell330===b.id,forced:forced330===b.id};
 return ok;
};
if(B330.capital)bzCapital27512=function(b,...a){
 const v=B330.capital.call(this,b,...a);
 return v+(closing330&&b&&closing330.id===b.id?closing330.prem||0:0);
};
// Продажа: помещение остаётся своим до раздела — его добавляет закрытие (closeEnterprise152) поверх max(0, касса + цена).
let sell330=null,forced330=null;
if(B330.sell)bzSell272=function(id,...a){
 const b=typeof bzById272==='function'?bzById272(id):null,p=prem330(b),prev=sell330,lg=log;
 sell330=id;
 if(p)log=function(title,text,...r){
  if(title==='Своё дело продано'&&String(text).startsWith(b.title))text=String(text).replace(/\.?$/,'.')+' Своё помещение покупатель взял вместе с делом — '+money330(b,p)+'.';
  return lg.call(this,title,text,...r);
 };
 try{return B330.sell.call(this,id,...a);}finally{sell330=prev;log=lg;}
};
// Закрытие по сроку (долг): помещение сначала гасит долг; покрыло — дело закрывается как обычно, с разделом остатка.
if(B330.closeDebt)bzCloseDebt272=function(b,...a){
 const p=prem330(b);
 if(!b||!p||b.status!=='active')return B330.closeDebt.call(this,b,...a);
 if(b.cash+p<0){
  b.cash+=p;b.ownPremises266=false;b.prem330={price:p,tick:s.clock.ticks,debt:true};
  const lg=log;
  log=function(title,text,...r){if(title==='Своё дело закрыто'&&String(text).startsWith(b.title))text=String(text).replace(/\.?$/,'.')+' Своё помещение продано за '+money330(b,p)+' — это ушло в долг.';return lg.call(this,title,text,...r);};
  try{return B330.closeDebt.call(this,b,...a);}finally{log=lg;}
 }
 // Помещение покрыло долг: закрытие с разделом остатка, но по сроку — как у 312: причина в записи, след 'forced'
 // (настроение, фоновый поиск работы 305), а не «закрыли сами».
 const cur=s.enterprise152,c=typeof cause312==='function'?cause312(b):null,lg=log,prevF=forced330;
 if(typeof selectEnterprise168==='function')selectEnterprise168(b.id);
 if(typeof trace312==='function')trace312(b,'forced',0);
 if(c)b.close312cause=c.kind;
 log=function(title,text,...r){if(title==='Своё дело закрыто'&&String(text).startsWith(b.title)&&c)text=String(text).replace(/\.?$/,'.')+' '+(typeof bzText272==='function'?bzText272(b,c.text):c.text);return lg.call(this,title,text,...r);};
 forced330=b.id;
 let ok=false;
 try{ok=closeEnterprise152(b.id);}
 finally{log=lg;forced330=prevF;if(cur&&cur!==b&&cur.status==='active'&&typeof selectEnterprise168==='function')selectEnterprise168(cur.id);}
 if(ok){delete b.final272;delete b.loss272;}
 else{delete b.close312;delete b.close312cause;}
 return ok;
};

// ---------- вклад владельца и налог ----------
distributeEnterprise158=function(b,...a){
 const out=B330.distribute.call(this,b,...a);
 try{
  if(s&&!s.dead&&b&&b.v330&&!closing330&&Number.isFinite(out)&&out>0&&B330.capital){
   const fx=fxRate86(b.country),free=Math.min(out,B330.capital(b)*fx);
   // Без налога — отдельной строкой t.free330 (база налога 266 её вычитает): t.business остаётся доходом для образа
   // жизни 282 и стажа 283.
   if(free>0){const t=tax266();t.free330=(t.free330||0)+free;b.capitalBack27512=(b.capitalBack27512||0)+free/fx;}
  }
 }catch(e){console.error(e);}
 return out;
};
startEnterprise152=function(...args){
 const had=new Set((typeof ownedEnterprises168==='function'?ownedEnterprises168():[]).map(b=>b.id));
 const ok=B330.start.apply(this,args);
 try{const b=s?.enterprise152;if(ok&&b&&!had.has(b.id))b.v330=biz330Cfg.tax.since;}catch(e){console.error(e);}
 return ok;
};
// ---------- карточка дела ----------
if(B330.cardOpts)bzCardOpts272=function(b,opts,...rest){
 const out=B330.cardOpts.call(this,b,opts,...rest);
 try{
  const role=(typeof bzProfile272==='function'?bzProfile272(b).role:null)||'Клиент';
  const clients=(b.clients154||[]).map(id=>typeof living==='function'?living(id):null).filter(Boolean);
  return out.map(o=>{
   if(!o)return o;
   const label=String(o.label||'');
   const p=clients.find(p=>label===role+' · '+p.name||label==='Клиент · '+p.name);
   if(p){const reg=(p.inner?.trust??0)>=biz330Cfg.reg.reg;return {...o,label:regTitle330(b,p),hint:(reg?'свой человек · ':'')+'доверие '+Math.round(p.inner?.trust??0),fn:()=>regMenu330(b.id,p.id)};}
   if(label==='Закрыть дело…'){const h=closeHint330(b,false);return h?{...o,hint:h}:o;}
   if(label==='Перевести остаток сверх резерва себе'&&b.v330){const c=capPure330(b);return c>.5?{...o,hint:(o.hint?o.hint+' · ':'')+'без налога ещё '+money330(b,c)}:o;}
   return o;
  });
 }catch(e){console.error(e);return out;}
};
enterpriseMenu152=function(...args){
 const b=s?.enterprise152;
 if(b?.status!=='active')return B330.menu.apply(this,args);
 const sb=show;
 show=function(title,text,...r){
  show=sb;
  try{
   if(typeof text==='string'){
    text=text.replace(/Команда: (\d+)\/3\./,(m,n)=>fill330(biz330T.team,{N:n,M:staffLimit330(b)})+'.');
    // Людей больше предела (переехали в помещение меньше, закрыли вторую точку): никого не увольняем, новых не нанять.
    const n=enterpriseStaff155(b).length,lim=staffLimit330(b);
    if(n>lim)text+='\n'+fill330(biz330T.over,{N:n,M:lim});
   }
  }catch(e){}
  return sb.call(this,title,text,...r);
 };
 try{return B330.menu.apply(this,args);}finally{show=sb;}
};
