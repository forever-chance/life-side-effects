'use strict';
// 275.92 «Сверка №14»: находки пяти направлений сверки по 326, 327, 275.91, 328, 329, 330, 281.
// Числа и тексты — fixes27592-data.js. Подключается после illness281*.js, перед fixes27590*.js, fixes27591.js и forks306.js.
// Точечно «275.92» — taxes266.js, fixes27514.js, fixes27512.js, books326.js (налог), parents303.js (hol-03), biz329*.js,
// biz330*.js, business272.js, business-events254.js, catalog245.js, stage328*.js, cinema327-data.js, books326-data.js,
// fixes27590-q.js (тик), director277-data.js (строки).
// Что здесь:
//  1. Деньги: вычет 327 — поле базы налога (taxes266 taxBase266), остаток s.cinema327.taxBack переходит туда же;
//     стабилизация 281 в прогнозе с месяца после курса; событие дела 254 держит время через список stop27563.
//  2. «Тяжело болен сейчас» — sickNow92(): лечение или паллиатив 281. Его видят самостоятельность 325, приглашения 327,
//     кастинги и агент 328, сезон штатного актёра 328 (там же больничный 284, арест, нет права работать), «на месте» 263/330,
//     где герой 278 («на лечении» на время курса).
//  3. Своё дело: закрытие по сроку за ничтожный долг — нет; недостачу сначала покрывает личный счёт; пункт «На счёте дела N»;
//     перенос премьеры 330 продлевает дело своей постановки 328; срок ответа 254 — датой.
//  4. Творческие гонорары театра, кино и музыки: потолок ставки проекта к зарплате страны, после 60 — меньше заказов.
//  5. Финал 309: строка отвергнутых вариантов «Диагноза», порог «что было бы», творческая жизнь (факты, титулы, развилки
//     экранизации 326 и опциона 327).
//  6. Повторы записей: «Подвернули ногу», «Вечер с увлечением», «старые счета» с той же суммой, «стало трудно по хозяйству»;
//     вечный пункт «Гражданство».
//  7. Экран: окна 281, сезон в труппе, отмена полного метра с авансом, «Продать дело», главные кнопки — над таблицей.
// Случайные числа игры не тратятся (h2752), отрисовка не пишет, прогноз = факт.

const B27592={};
for(const k of ['payBack327','taxBackMonth327','maint281','home325','cand327','creativeMarket47','agentWhy328','staffMonth328',
 'seasonMenu328','heroAt278','heroAway278','businessPresent263','why330','finishTask','startSick284','decisionDeadline24',
 'bzCloseDebt272','forecastDebt312','creativeBrief184','makeFull327','forkView309','facts309','filmAnswer326','sellOpt327',
 'optMenu327','createIncident56','checkBills61','hobbyNote2739','log','adminItems45','win281','diagnose281','illMenu281',
 'cancelRows27576','closeLines330','bookMenu27','workDetail60','decisionItems24','decisionRecord24','decisionActive24',
 'openDecision24','dismissKind59','topic270','autonomousMonth','businessOffer254'])B27592[k]=typeof window[k]==='function'?window[k]:null;

const C92=cfg27592,T92=T27592;
function fin92(v,d=0){v=Number(v);return Number.isFinite(v)?v:d;}
function safe92(fn,d=null){try{return fn();}catch(e){console.error(e);return d;}}
function h92(k){return typeof h2752==='function'?h2752('27592|'+k):.5;}
function fill92(t,o={}){return String(t??'').replace(/\{([A-Za-z0-9]+)\}/g,(m,k)=>o[k]!=null?String(o[k]):m);}
function T92now(){return s?.clock?.ticks??0;}
function month92(){return countries?.[s?.country]?.cost>0?countries[s.country].cost/12:0;}

// ---------- 1. Деньги ----------
// Вычет 327: аванс, который вернули студии, — поле базы налога back327 (creative не урезается: его видят образ жизни 282
// и прогноз авторских 326 как есть). Валюта — та же, что у базы (275.12 пересчитывает её при переезде).
if(B27592.payBack327)payBack327=function(back,o,...rest){
 let cr=null,tb=null;
 try{if(typeof tax266==='function'){cr=tax266().creative;tb=s.cinema327?.taxBack;}}catch(e){}
 const out=B27592.payBack327.call(this,back,o,...rest);
 safe92(()=>{
  if(cr==null||typeof tax266!=='function')return;
  const t=tax266();t.creative=cr;
  if(s.cinema327){if(tb==null)delete s.cinema327.taxBack;else s.cinema327.taxBack=tb;}
  const v=fin92(back);if(v>0)t.back327=fin92(t.back327)+v;
 });
 return out;
};
// Вычет прежней сборки (s.cinema327.taxBack) — один раз в базу.
if(B27592.taxBackMonth327)taxBackMonth327=function(){
 safe92(()=>{
  const st=s?.cinema327,v=fin92(st?.taxBack);
  if(!(v>0)||typeof tax266!=='function')return;
  const t=tax266();t.back327=fin92(t.back327)+v;delete st.taxBack;
 });
};
// 281: стабилизация в прогнозе — с месяца после курса, если исход уже известен (P.win) и болезнь хроническая.
if(B27592.maint281)maint281=function(t,...rest){
 const z=typeof rs281==='function'?rs281():s?.ill281,P=z?.plan,tt=t??T92now();
 let added=false;
 try{
  const D=P&&typeof dis281==='function'?dis281(P.id):null;
  if(P&&P.st==='treat'&&P.win&&D&&['organ','vessel'].includes(D.kind)&&tt>fin92(P.end)&&Array.isArray(z.chronic)&&!z.chronic.some(c=>c.id===P.id)){
   z.chronic.push({id:P.id,t:fin92(P.end),v27592:1});added=true;
  }
 }catch(e){}
 try{return B27592.maint281.call(this,t,...rest);}
 finally{if(added){const i=z.chronic.findIndex(c=>c.v27592);if(i>=0)z.chronic.splice(i,1);}}
};
// Событие дела 254 останавливает время, как пункт 275.63: ответили — ход возвращается.
if(typeof KIND27563==='object'&&KIND27563&&typeof keepRun27563==='function'&&B27592.businessOffer254){
 KIND27563.businessOffer254='business254';
 keepRun27563('businessOffer254');
}

// ---------- 2. «Тяжело болен сейчас» ----------
function sickNow92(){
 try{const P=s?.ill281?.plan;if(P&&!s.dead&&['treat','pal'].includes(P.st))return P.st;}catch(e){}
 return '';
}
window.sickNow92=sickNow92;
// Сезон штатного актёра: больничный этого месяца, лечение 281, под стражей, нет права работать — сезон ждёт.
function hold328_92(){
 try{
  if(sickNow92())return T92.ill.season;
  if(typeof courtCustody94==='function'&&courtCustody94())return T92.ill.seasonJail;
  if(s.workRight2756?.status==='suspended')return T92.ill.seasonRight;
  if(typeof sickMonth284==='function'&&sickMonth284(T92now()).days>0)return T92.ill.season;
 }catch(e){}
 return '';
}
if(B27592.home325)home325=function(...a){if(sickNow92())return false;return B27592.home325.apply(this,a);};
if(B27592.cand327)cand327=function(...a){
 if(sickNow92())return null;
 const c=B27592.cand327.apply(this,a);
 safe92(()=>{if(c&&Number.isFinite(c.chance))c.chance*=ageK92();});
 return c;
};
if(B27592.agentWhy328)agentWhy328=function(...a){return sickNow92()?T92.ill.agent:B27592.agentWhy328.apply(this,a);};
if(B27592.staffMonth328)staffMonth328=function(...a){
 if(typeof staffNow328==='function'&&staffNow328()&&hold328_92()){const tr=s.stage328?.tr;if(tr?.cur)tr.cur.last=T92now();return;}
 return B27592.staffMonth328.apply(this,a);
};
// «Сезон в труппе»: после распределения просить роль нельзя — кнопок нет; сезон ждёт — серые с причиной.
if(B27592.seasonMenu328)seasonMenu328=function(...a){
 const sb=show,why=hold328_92();
 show=function(title,text,opts,...r){
  show=sb;
  safe92(()=>{
   if(title!==T328.seasonTitle||!Array.isArray(opts))return;
   opts=opts.filter(o=>!(o&&o.disabled&&o.why===T328.askWhy.late));
   if(why)opts=opts.map(o=>o&&/^Попросить роль/.test(String(o.label))&&!o.disabled?{...o,disabled:true,why,hint:''}:o);
  });
  return sb.call(this,title,text,opts,...r);
 };
 try{return lift92(()=>B27592.seasonMenu328.apply(this,a));}finally{show=sb;}
};
// Где герой: на время курса лечения — «на лечении» (приглашения людей его не ждут).
if(B27592.heroAt278)heroAt278=function(tick,...a){
 const h=B27592.heroAt278.call(this,tick,...a);
 try{
  if(h&&h.at==='home'&&(tick==null||tick===T92now())&&sickNow92()==='treat'){
   const P=s.ill281.plan;return {at:'hospital',until:fin92(P.end,null),text:T92.ill.heroAt};
  }
 }catch(e){}
 return h;
};
if(B27592.heroAway278)heroAway278=function(tick,...a){
 const v=B27592.heroAway278.call(this,tick,...a);
 if(v)return v;
 try{const h=heroAt278(tick);return h&&h.at==='hospital'?h.text:'';}catch(e){return '';}
};
// Своё дело «на месте»: не во время лечения 281 и не под стражей.
if(B27592.businessPresent263)businessPresent263=function(b,...a){
 if(sickNow92())return false;
 try{if(typeof courtCustody94==='function'&&courtCustody94())return false;}catch(e){}
 return B27592.businessPresent263.call(this,b,...a);
};
if(B27592.why330)why330=function(b,q,i,...a){
 const w=B27592.why330.call(this,b,q,i,...a);
 return w==='Вас нет на месте'&&sickNow92()?T92.ill.present:w;
};

// ---------- 3. Своё дело ----------
// Своя постановка 328: премьеру перенесли (330) — дело репетиций идёт до новой даты.
if(B27592.finishTask)finishTask=function(t,...a){
 try{
 }catch(e){console.error(e);}
 let n=null;try{n=s?.creative47?.works?.length??null;}catch(e){}
 const out=B27592.finishTask.call(this,t,...a);
 // Новая работа портфолио: сведения карточки (workMeta60) — сразу, а не первой отрисовкой окна.
 safe92(()=>{
  const W=s?.creative47?.works;if(n==null||!Array.isArray(W)||W.length<=n||typeof workMeta60!=='function')return;
  for(const w of W.slice(n))if(w&&!w.details60)workMeta60(w);
 });
 return out;
};
// Своя постановка 328: премьеру перенесли (330) — в начале месяца, до цикла дел (clock.js убирает законченное дело из
// расписания раньше finishTask), дело репетиций продлевается до новой даты.
function dirExtend92(){
 if(typeof dirShow328!=='function'||!s?.clock)return;
 for(const t of s.clock.tasks||[]){
  if(t?.kind!=='direct328'||['completed','cancelled'].includes(t.state)||!Number.isFinite(t.start328))continue;
  const x=dirShow328(t);if(!x)continue;
  const need=fin92(x.prem)-t.start328;
  if(need>fin92(t.duration))t.duration=need;
 }
}
if(typeof monthlyFinance==='function'){
 const mf=monthlyFinance;
 monthlyFinance=function(...a){try{dirExtend92();}catch(e){console.error(e);}return mf.apply(this,a);};
}
// Больничный поверх идущего (281, травма 315): место держат от первого начала, а не от нового.
if(B27592.startSick284)startSick284=function(...a){
 const prev=s?.health284?.sick,T=T92now();
 const live=!!prev&&prev.stop==null&&prev.mode==='leave'&&!prev.own&&prev.cc===s.country&&typeof sickMonth284==='function'&&
  (sickMonth284(T).days>0||sickMonth284(T+1).days>0);
 const rec=B27592.startSick284.apply(this,a);
 safe92(()=>{
  if(!live||!rec||rec===prev||rec.own||rec.job!==prev.job)return;
  rec.days=Math.max(fin92(rec.days),(rec.first-prev.first)*30+fin92(rec.days));
  rec.first=prev.first;rec.start=prev.start;
  const st=s.health284;if(Array.isArray(st.sickHist))st.sickHist=st.sickHist.filter(h=>h.start!==prev.start);
 });
 return rec;
};
// Срок ответа на событие дела — датой.
if(B27592.decisionDeadline24)decisionDeadline24=function(q,...a){
 try{
  if(q&&q.business&&q.event&&Number.isFinite(q.expires)&&typeof untilMonth273==='function')
   return fill92(T92.deadline,{D:untilMonth273(Math.max(T92now(),q.expires-1))});
 }catch(e){}
 return B27592.decisionDeadline24.call(this,q,...a);
};
// Закрытие по сроку: ничтожная недостача — списать; хватает личных денег — покрыть. Решается в начале месяца дела, до
// проверки 272: месяц дела идёт обычно (выручка, расходы) со счётом 0. Ваша доля — как у долга 312 (за вычетом доли
// совладельца); своё помещение гасит долг само (330) — тогда прежний путь.
function debtFx92(b){return typeof fxRate86==='function'?fin92(fxRate86(b.country),1):1;}
function share92(b){return typeof share312==='function'?share312(b):0;}
function debtPlan92(b,cash,debt){
 debt=debt??Math.max(0,-fin92(b.cash));
 const need=debt*(1-share92(b))*debtFx92(b);
 if(!(debt>0))return null;
 if(need<C92.debt.tiny*month92())return {how:'tiny',need:0,debt};
 if(fin92(cash)>=need)return {how:'cover',need:Math.round(need),debt};
 return null;
}
function coverDue92(b){return !!b&&b.status==='active'&&!b.ownPremises266&&!!b.final272&&s.clock.ticks>=b.final272.until&&fin92(b.cash)<0;}
if(typeof enterpriseLocationMonth168==='function'){
 const base=enterpriseLocationMonth168;
 enterpriseLocationMonth168=function(b,...a){
  try{
   if(b&&s&&!s.dead&&b.last<s.clock.ticks&&coverDue92(b)){
    const p=debtPlan92(b,s.cash);
    if(p){
     const X=typeof bzMoney272==='function'?bzMoney272(b,p.debt):money(p.debt);
     if(p.how==='cover'&&!(typeof payExpense23==='function'&&payExpense23(p.need,T92.debt.coverT,'debt27592:'+b.id+':'+T92now())))s.cash=fin92(s.cash)-p.need;
     b.cash=0;delete b.final272;delete b.loss272;
     log(p.how==='tiny'?T92.debt.tinyT:T92.debt.coverT,fill92(p.how==='tiny'?T92.debt.tiny:T92.debt.cover,{B:b.title,X}),'Своё дело');
    }
   }
  }catch(e){console.error(e);}
  return base.call(this,b,...a);
 };
}
// Прогноз 312 знает то же: в месяц срока при покрытии — одной строкой из ваших денег (недостача на начало месяца срока,
// без расхода этого месяца — его дело тратит уже после покрытия), ничтожное — без строки, рассрочки дальше нет.
function coverEst92(b,t){
 const fin=b.final272,T0=b.history?.at(-1)?.tick??T92now(),hl=typeof bzH272==='function'?bzH272(b):null;
 return Math.max(0,-fin92(b.cash)+fin92(hl?.burn)*Math.max(0,fin.until-T0-1));
}
function coverAt92(b,t,cash){
 const fin=b.final272;if(!fin||b.status!=='active'||b.ownPremises266)return null;
 const memo=fcDebt92?fcDebt92[b.id+'|'+fin.until]:undefined;
 if(memo!==undefined)return memo;
 if(t!==fin.until)return null;
 const p=debtPlan92(b,cash,coverEst92(b,t))||{how:'debt'};
 if(fcDebt92)fcDebt92[b.id+'|'+fin.until]=p;
 return p;
}
function cash92(){return typeof at27514Cash!=='undefined'&&Number.isFinite(at27514Cash)?at27514Cash:s.cash;}
function coverLines92(){
 const out=[],t=T92now();
 for(const b of (typeof ownedEnterprises168==='function'?ownedEnterprises168():[])){
  const p=coverAt92(b,t,cash92());
  if(p&&p.how==='cover'&&t===b.final272?.until&&p.need>=.5)out.push({id:'bizdebt312:'+b.id,label:fill92(T92.debt.forecast,{B:b.title}),v:p.need});
 }
 return out;
}
if(B27592.forecastDebt312)forecastDebt312=function(...a){
 const out=B27592.forecastDebt312.apply(this,a);
 try{
  const t=T92now();
  for(const b of (typeof ownedEnterprises168==='function'?ownedEnterprises168():[])){
   const p=coverAt92(b,t,cash92());
   if(p&&(p.how==='tiny'||p.how==='cover'))for(let i=out.length-1;i>=0;i--)if(out[i]?.id==='bizdebt312:'+b.id)out.splice(i,1);
  }
  out.push(...coverLines92());
 }catch(e){console.error(e);}
 return out;
};
// monthlyBudget: ближайший месяц — та же строка покрытия.
if(typeof monthlyBudget==='function'){
 const mb=monthlyBudget;
 monthlyBudget=function(...a){
  const r=mb.apply(this,a);
  try{
   if(r&&typeof at27514==='function'&&s&&!s.dead){
    const v=at27514(1,()=>coverLines92().reduce((n,x)=>n+x.v,0));
    if(v>=.5){r.cost=fin92(r.cost)+v;if(Number.isFinite(r.free))r.free-=v;}
   }
  }catch(e){console.error(e);}
  return r;
 };
}
// Память на один прогноз: решение месяца срока переносится на следующие месяцы того же прогноза.
let fcDebt92=null;
if(typeof forecast27514==='function'){
 const base=forecast27514;
 forecast27514=function(...a){const keep=fcDebt92;if(!keep)fcDebt92={};try{return base.apply(this,a);}finally{fcDebt92=keep;}};
}
// Деньги владельца на счёте дела: пункт «Ожидают ответа», когда у вас пусто или долги, а на счёте дела много.
function reserve92(b){
 const branch=b.branch159&&typeof enterpriseSpaces157!=='undefined'&&enterpriseSpaces157[b.branch159.space];
 const market=enterpriseMarket165(b);
 const bm=branch&&enterpriseMarket165(b,branch);
 const extra=bm?bm.rent+bm.overhead:branch?enterpriseBaseCost157(b)*(.6*branch.rent+.22):0;
 return Math.round((extra+(market?.overhead??enterpriseBaseCost157(b)*.4)*(b.equipment156?1.04:1)+enterpriseRent157(b))*2)+enterpriseWage155(b)*enterpriseStaff155(b).length*2;
}
function ownerCash92(b){
 try{
  if(!b||b.status!=='active'||s.dead||s.age<18||!(b.cash>0))return null;
  if(b.country!==s.country||b.city!==residenceCity()||(typeof enterpriseBlock152==='function'&&enterpriseBlock152()))return null;
  const fx=debtFx92(b),surplus=Math.max(0,b.cash-reserve92(b))*fx,m=month92();
  if(!(m>0)||surplus<C92.owner.surplusMonths*m)return null;
  const owe=(s.debts||[]).some(d=>d&&fin92(d.balance)>0&&(d.status32==='overdue'||fin92(d.missed)>0));
  if(!(fin92(s.cash)<C92.owner.cashMonths*m||owe))return null;
  return {b,surplus,cash:b.cash*fx};
 }catch(e){return null;}
}
function items92(){
 const out=[];if(!s||s.dead||typeof ownedEnterprises168!=='function')return out;
 for(const b of ownedEnterprises168()){
  const o=ownerCash92(b);if(!o)continue;
  const it={ref:{kind:'bzcash27592',id:b.id},q:{business:b.id,status:'offered'},title:fill92(T92.owner.title,{X:money(o.cash)}),note:fill92(T92.owner.note,{Y:money(Math.max(0,fin92(s.cash)))})+' · '+b.title};
  if(typeof snoozed270==='function'&&snoozed270(it.ref,it.q))continue;
  out.push(it);
 }
 return out;
}
function ownerMenu92(id){
 const b=(typeof ownedEnterprises168==='function'?ownedEnterprises168():[]).find(x=>x.id===id),o=ownerCash92(b);
 if(!o)return toast('Это уже не нужно.');
 const Z=money(o.surplus);
 show(T92.owner.win,fill92(T92.owner.text,{B:b.title,X:money(o.cash),Y:money(Math.max(0,fin92(s.cash))),Z}),[
  {label:fill92(T92.owner.go,{Z}),fn:()=>{if(typeof selectEnterprise168==='function'&&s.enterprise152?.id!==b.id)selectEnterprise168(b.id);drawEnterprise152(b.id);if(typeof render==='function')render();}},
  {label:T92.owner.later,fn:()=>{}}]);
}
if(B27592.decisionItems24)decisionItems24=function(...a){
 const list=B27592.decisionItems24.apply(this,a);
 try{
  const add=items92();if(!Array.isArray(list)||!add.length)return list;
  const i=list.findIndex(x=>x?.ref?.kind==='thought2771');
  return i>=0?[...list.slice(0,i),...add,...list.slice(i)]:[...list,...add];
 }catch(e){console.error(e);return list;}
};
if(B27592.decisionRecord24)decisionRecord24=function(ref,...a){return ref?.kind==='bzcash27592'?{business:ref.id,status:'offered'}:B27592.decisionRecord24.call(this,ref,...a);};
if(B27592.decisionActive24)decisionActive24=function(ref,...a){return ref?.kind==='bzcash27592'?items92().some(i=>i.ref.id===ref.id):B27592.decisionActive24.call(this,ref,...a);};
if(B27592.openDecision24)openDecision24=function(kind,id,...a){return kind==='bzcash27592'?ownerMenu92(id):B27592.openDecision24.call(this,kind,id,...a);};
if(B27592.dismissKind59)dismissKind59=function(ref,...a){return ref?.kind==='bzcash27592'?(decisionActive24(ref)?'snooze':null):B27592.dismissKind59.call(this,ref,...a);};
if(B27592.topic270)topic270=function(ref,q,...a){return ref?.kind==='bzcash27592'?'bzcash27592:'+ref.id:B27592.topic270.call(this,ref,q,...a);};
// «Продать дело»: откуда «вам придёт».
if(B27592.closeLines330)closeLines330=function(b,sell=false,...a){
 const out=B27592.closeLines330.call(this,b,sell,...a);
 try{
  if(sell&&Array.isArray(out)&&out.length&&typeof closeQuote330==='function'){
   const q=closeQuote330(b,true);
   if(q.payout>.5&&q.cash>.5&&q.price>.5&&!(q.partner>.5)&&!(q.prem>.5)){
    const fx=debtFx92(b);
    const line=fill92(T92.sale,{X:money(q.you),P:money(q.price*fx),C:money(q.cash*fx)})+(q.tax>=.5&&typeof biz330T==='object'?fill92(biz330T.closeYouTax,{T:money(q.tax)}):'')+'.';
    out[0]=line;
   }
  }
 }catch(e){console.error(e);}
 return out;
};

// ---------- 4. Творческие гонорары: потолок ставки и возраст ----------
function ageK92(){
 const A=C92.fee.age,age=fin92(s?.age);
 return age<=A.from?1:Math.max(A.min,1-(age-A.from)*A.step);
}
function feeCap92(o){
 if(!o||!C92.fee.tracks.includes(o.track)||o.cap27592)return o;
 const cc=o.country||s?.country,w=fin92(countries?.[cc]?.wage);if(!(w>0))return o;
 const cap=C92.fee.rate*w/12*Math.max(1,fin92(o.duration,2))*Math.max(1,fin92(o.hours,4))/40;
 if(fin92(o.fee)>cap){o.fee=Math.round(cap);o.cap27592=1;}
 return o;
}
if(B27592.creativeBrief184)creativeBrief184=function(...a){const out=B27592.creativeBrief184.apply(this,a);safe92(()=>feeCap92(out));return out;};
if(B27592.makeFull327)makeFull327=function(o,...a){const out=B27592.makeFull327.call(this,o,...a);safe92(()=>feeCap92(out));return out;};
for(const k of ['clientInvitation50','cinemaInvitation191','creativeBridge193']){
 const base=typeof window[k]==='function'?window[k]:null;if(!base)continue;
 window[k]=function(...r){
  const x=s?.creative47?creative47():null,n=x?x.applications.length:0,head=s?.log?.[0],pn=s?.pending?.length??0;
  const out=base.apply(this,r);
  safe92(()=>{
   if(!x)return;
   for(const a of x.applications.slice(n)){
    if(!a?.offer||!C92.fee.tracks.includes(a.offer.track))continue;
    // После 60 лет зовут реже (только сцена): приглашение, которое выпало, отпадает по h2752 — броски самой функции те же.
    if(ageK92()<1&&h92('inv|'+k+'|'+a.id)>=ageK92()){
     x.applications.splice(x.applications.indexOf(a),1);
     if(head!==undefined)while(s.log.length&&s.log[0]!==head)s.log.shift();
     if(Array.isArray(s.pending))for(let i=s.pending.length-1;i>=pn;i--)if(JSON.stringify(s.pending[i]).includes(a.id))s.pending.splice(i,1);
     continue;
    }
    if(a.status==='offered')feeCap92(a.offer);
   }
  });
  return out;
 };
}
// Подборка «Заказы и кастинги»: после 60 лет ролей и заказов сцены меньше; во время лечения — ни одной.
if(B27592.creativeMarket47)creativeMarket47=function(track,...a){
 const out=B27592.creativeMarket47.call(this,track,...a);
 try{
  if(!Array.isArray(out))return out;
  const k=ageK92(),ill=!!sickNow92();
  if(k>=1&&!ill)return out;
  return out.filter(o=>!o||!C92.fee.tracks.includes(o.track)||!ill&&h92('mk|'+o.id)<k);
 }catch(e){return out;}
};

// ---------- 5. Финал 309 ----------
if(typeof finaleTitles309!=='undefined'&&Array.isArray(finaleTitles309))for(const t of T92.titles)if(!finaleTitles309.some(x=>x.t===t.t))finaleTitles309.push(t);
function late92(L,age){
 try{const N=finaleNorm309[L.cc],life=N?.life?.[L.male?0:1];return Number.isFinite(life)&&age>=life;}catch(e){return false;}
}
if(B27592.forkView309)forkView309=function(L,r,...a){
 if(r?.kind==='film326'||r?.kind==='opt327')return safe92(()=>forkCre92(L,r),null);
 const v=B27592.forkView309.call(this,L,r,...a);
 if(r?.kind!=='ill281'||!v)return v;
 try{
  // Отвергнутое — одной строкой: «Могли выбрать: лечение по страховке — 15%; только облегчить.»
  if(Array.isArray(v.alt)&&v.alt.length)v.alt=[fill92(T92.illAlt,{L:v.alt.join('; ')})];
  // «Что было бы» — только если выбор заметно менял шанс (после нормы жизни страны — заметнее).
  const age=r.a??L.ageAt(r.t),pr0=+r.pick?.pr||0;
  const best=(r.alt||[]).filter(x=>x&&x.how!=='pal').sort((x,y)=>(+y.pr||0)-(+x.pr||0))[0];
  const lim=late92(L,age)?C92.ill.lateDiff:C92.ill.diff;
  if(r.pick?.how!=='pal'&&(!best||Math.abs((+best.pr||0)-pr0)<lim))return null;
  if(r.pick?.how==='pal'&&(!best||(+best.pr||0)<lim))return null;
 }catch(e){console.error(e);}
 return v;
};
function forkCre92(L,r){
 const H=L.H,p=r.pick||{},F=r.kind==='film326'?T92.forks.film:T92.forks.opt,cc=p.cc||L.cc;
 const age=r.a??L.ageAt(r.t);if(!(age>=16))return null;
 const M=typeof f309money==='function'?f309money(fin92(p.fee),cc):money(fin92(p.fee));
 const head=typeof f309fill==='function'?f309fill(finaleForkTexts309.head,{Y:r.y??L.yearAt(r.t),A:typeof f309yrs==='function'?f309yrs(age):age}):'';
 const v={head,pick:'',alt:[],what:'',label:typeof finaleUi309==='object'?finaleUi309.whatIf:'',who:null,r:!!r.r,money:true};
 let st='';
 if(r.kind==='film326'){
  const b=(H.creative27?.projects||[]).find(x=>x.id===p.id);st=b?.film326?.st||'';
  if(p.yes){v.pick=fill92(F.pick,{T:p.T,S:p.S,M});v.alt=[F.alt];v.what=st==='film'?F.made:['lapsed','expired','declined'].includes(st)?F.lapsed:F.wait;}
  else{v.pick=fill92(F.no,{T:p.T});v.alt=[fill92(F.altNo,{S:p.S,M})];v.what=fill92(F.noWhat,{M,R:typeof f309money==='function'?f309money(fin92(p.rest),cc):money(fin92(p.rest))});}
 }else{
  const w=(H.creative47?.works||[]).find(x=>x.id===p.id);st=w?.own327?.st||'';
  if(p.yes){v.pick=fill92(F.pick,{T:p.T,S:p.S,M});v.alt=[F.alt];v.what=['made','nohero'].includes(st)?F.made:['option','prod'].includes(st)?F.wait:F.lapsed;}
  else{v.pick=fill92(F.no,{T:p.T});v.alt=[fill92(F.altNo,{S:p.S,M})];v.what=fill92(F.noWhat,{M});}
 }
 return v;
}
function put92(kind,k,pick){try{if(typeof put306==='function')put306(kind,{k,pick,by:'player',w:3});}catch(e){console.error(e);}}
if(B27592.filmAnswer326)filmAnswer326=function(id,yes,...a){
 let pre=null;
 try{const p=book326(id),fm=p?.film326;if(p&&fm?.st==='offer'&&T92now()<fm.until)pre={id,T:String(p.title||'').slice(0,58),S:String(fm.studio||'').slice(0,58),fee:fin92(fm.fee)*(typeof fx326==='function'?fx326(fm.cc):1),rest:fin92(fm.fee)*(typeof fx326==='function'?fx326(fm.cc):1)*fin92(C326?.film?.rest),cc:s.country,yes:yes?1:0};}catch(e){}
 const out=B27592.filmAnswer326.call(this,id,yes,...a);
 if(out&&pre)put92('film326','film326|'+id,pre);
 return out;
};
function optPre92(wid,yes){
 try{const w=work327(wid),o=w?.own327;if(!o||o.st!=='optOffer'||T92now()>=o.until)return null;
  return {id:wid,T:String(title327(w)).slice(0,58),S:String(o.studio||'').slice(0,58),fee:fin92(o.opt?.fee),cc:s.country,yes:yes?1:0};}catch(e){return null;}
}
if(B27592.sellOpt327)sellOpt327=function(wid,...a){
 const pre=optPre92(wid,true);
 const out=B27592.sellOpt327.call(this,wid,...a);
 if(out&&pre)put92('opt327','opt327|'+wid+'|'+T92now(),pre);
 return out;
};
if(B27592.optMenu327)optMenu327=function(wid,...a){
 const sb=show,pre=optPre92(wid,false);
 show=function(title,text,opts,...r){
  show=sb;
  if(pre&&Array.isArray(opts)&&opts[1]&&typeof opts[1].fn==='function'){const fn=opts[1].fn;opts=opts.slice();opts[1]={...opts[1],fn:()=>{const res=fn();put92('opt327','opt327|'+wid+'|'+T92now(),pre);return res;}};}
  return sb.call(this,title,text,opts,...r);
 };
 try{return lift92(()=>B27592.optMenu327.call(this,wid,...a));}finally{show=sb;}
};
// Творческая жизнь: книги, роли, свой фильм.
if(B27592.facts309)facts309=function(L,...a){
 const out=B27592.facts309.call(this,L,...a);
 try{
  const H=L?.H;if(!H||L.child||!Array.isArray(out))return out;
  const mk=(k,v,text,score)=>({k,v,score:Math.round(score*100)/100,text:typeof f309cap==='function'?f309cap(text):text});
  const pick=(list,key)=>typeof f309pick==='function'?f309pick(H,list,key):list[0];
  const pub=(H.creative27?.projects||[]).filter(p=>p&&p.status==='published');
  if(pub.length>=3){
   const tr=pub.reduce((n,p)=>n+(p.seg326||[]).filter(g=>g&&g.k==='tr').length,0);
   const films=pub.filter(p=>p.film326?.st==='film');
   const parts=[tr?fill92(T92.facts.booksTr,{N:tr}):'',films.length===1?fill92(T92.facts.booksFilm,{T:films[0].title}):films.length>1?fill92(T92.facts.booksFilms,{N:films.length}):''].filter(Boolean);
   out.push(mk('books92',pub.length,fill92(pick(T92.facts.books,'f92|books'),{N:pub.length,X:parts.length?' ('+parts.join(', ')+')':''}),.8+Math.min(2.2,pub.length/12)+(films.length?.6:0)));
  }
  const roles=(H.creative47?.works||[]).filter(w=>w&&['theatre','cinema'].includes(w.track)&&(w.kind==='paid'||w.kind==='staff328')&&!w.kind327);
  if(roles.length>=5){
   const full=roles.filter(w=>w.v327).length,best=roles.slice().sort((x,y)=>fin92(y.quality)-fin92(x.quality))[0];
   const T=best?.story189?.title||best?.details60?.title||'';
   const parts=[full?fill92(T92.facts.rolesFull,{N:full}):'',T?fill92(T92.facts.rolesBest,{T}):''].filter(Boolean);
   out.push(mk('roles92',roles.length,fill92(pick(T92.facts.roles,'f92|roles'),{N:roles.length,X:parts.length?' ('+parts.join(', ')+')':''}),.8+Math.min(2,roles.length/20)+(full?.4:0)));
  }
  const own=(H.creative47?.works||[]).find(w=>w&&['made','nohero'].includes(w.own327?.st));
  if(own){const T=own.story189?.title||own.details60?.title||own.title||'';if(T)out.push(mk('ownFilm92',1,fill92(pick(T92.facts.ownFilm,'f92|own'),{T}),1.6));}
  out.sort((a,b)=>b.score-a.score||String(a.k).localeCompare(String(b.k)));
 }catch(e){console.error(e);}
 return out;
};

// ---------- 6. Повторы записей ----------
function st92(){return s.fix27592??={};}
// «Подвернули ногу»: не чаще раза в два года и каждый раз по-своему.
// Пул происшествий: «ногу» — не чаще раза в gap месяцев (выбор kind у createIncident56 — из этого же пула).
if(typeof incidentPool56==='function'){
 const pool0=incidentPool56;
 incidentPool56=function(...a){
  const out=pool0.apply(this,a);
  try{const last=s?.fix27592?.ankle;if(Array.isArray(out)&&Number.isFinite(last)&&T92now()-last<C92.ankle.gap)return out.filter(k=>k!=='ankle');}catch(e){}
  return out;
 };
}
if(B27592.createIncident56)createIncident56=function(kind,...a){
 const head=s?.log?.[0];
 const q=B27592.createIncident56.call(this,kind,...a);
 try{
  if(q&&q.kind==='ankle'){
   const old=q.text,txt=T92.ankle[Math.floor(h92('ankle|'+q.id+'|'+T92now())*T92.ankle.length)%T92.ankle.length]+' Можно организовать осмотр или обойтись доступной помощью — тогда восстановление дольше.';
   q.text=txt;st92().ankle=T92now();
   const e=s.log[0];if(e&&e!==head&&e.text===old)e.text=txt;
   else{const f=s.log.find(e=>e&&e.title===q.title&&e.text===old);if(f)f.text=txt;}
  }
 }catch(e){console.error(e);}
 return q;
};
// «Можно начать закрывать старые счета» с той же суммой, что в прошлый раз, — не приходит (ждёт новой суммы).
if(B27592.checkBills61)checkBills61=function(...a){
 try{
  if(s&&!s.dead&&s.clock&&typeof life61==='function'&&typeof safeRepayment61==='function'){
   const z=life61(),last=(z.notices||[]).filter(q=>q&&q.type==='bills'&&q.status!=='offered').at(-1);
   if(last&&!(z.nextBills>s.clock.ticks)&&!(z.notices||[]).some(q=>q.type==='bills'&&q.status==='offered')){
    const amount=safeRepayment61();
    if(amount>0&&String(last.text||'').includes(money(amount))){z.nextBills=s.clock.ticks+12;return null;}
   }
  }
 }catch(e){console.error(e);}
 return B27592.checkBills61.apply(this,a);
};
// «Вечер с увлечением»: шире набор и память показанного — тот же текст за жизнь не повторяется, пока есть другие.
if(typeof T2739==='object'&&T2739?.hobby)for(const [k,list] of Object.entries(T92.hobby)){if(Array.isArray(T2739.hobby[k]))for(const x of list)if(!T2739.hobby[k].includes(x))T2739.hobby[k].push(x);}
function hk92(t){let h=0;for(const ch of String(t))h=(h*31+ch.charCodeAt(0))|0;return (h>>>0).toString(36);}
if(B27592.hobbyNote2739)hobbyNote2739=function(k,...a){
 const n=B27592.hobbyNote2739.call(this,k,...a);
 try{
  const seen=new Set(s.fix27592?.hob||[]);
  if(!n||!seen.has(hk92(n.text)))return n;
  // Тот же текст уже был: другой из того же увлечения, потом общий; всё показано — вечер без записи.
  const name=String(n.title).split(' · ')[1]||'',key=name&&typeof hobbies!=='undefined'?Object.keys(hobbies).find(x=>hobbies[x]?.[0]===name):null;
  const pools=[[key&&T2739.hobby[key],n.title],[s.age<14?T2739.hobby.kid:T2739.hobby.any,T2739.hobbyTitle]];
  for(const [list,title] of pools){
   const free=(list||[]).filter(x=>!seen.has(hk92(x)));
   if(free.length)return {title,text:free[Math.floor(h92('hob|'+k)*free.length)%free.length]};
  }
  return null;
 }catch(e){return n;}
};
if(B27592.log)log=function(title,text,tag='',major=false,...rest){
 try{
  // «Имя: стало трудно по хозяйству» (друг, знакомый) — одному человеку не чаще раза в пять лет.
  const m=/^(.+): стало трудно по хозяйству$/.exec(String(title));
  if(m&&s?.clock){const R=st92().elder??={},last=R[m[1]];if(Number.isFinite(last)&&T92now()-last<C92.elderNote.gap)return;}
 }catch(e){}
 const head=s?.log?.[0];
 const out=B27592.log.call(this,title,text,tag,major,...rest);
 try{
  const e=s?.log?.[0];
  if(e&&e!==head){
   const m=/^(.+): стало трудно по хозяйству$/.exec(String(e.title));
   if(m){const R=st92().elder??={};R[m[1]]=T92now();}
   if(/^Вечер с увлечением/.test(String(e.title))){const L=st92().hob??=[];const h=hk92(e.text);if(!L.includes(h)){L.push(h);if(L.length>80)L.shift();}}
  }
 }catch(e){}
 return out;
};
// «Гражданство · … · Можно начать процедуру»: не дольше года после того, как появился.
if(B27592.adminItems45)adminItems45=function(...a){
 const list=B27592.adminItems45.apply(this,a);
 try{
  if(!Array.isArray(list))return list;
  return list.filter(q=>{
   if(q?.type!=='citizenship'||documents45?.().naturalization?.status==='processing')return true;
   const n=citizenshipState231(),need=naturalizationQuote45().required;
   return s.clock.ticks-n.since<need+C92.citizen.months;
  });
 }catch(e){return list;}
};

// ---------- 7. Экран ----------
// Окна, где главные кнопки уходили за первый экран: кнопки — над таблицей (текст окна остаётся сверху).
function liftNow92(){
 try{
  const d=document.getElementById('modal');if(!d||!d.open||d.querySelector('.top273'))return;
  const det=[...d.children].find(e=>e.classList?.contains('detail20')),o=[...d.children].find(e=>e.classList?.contains('options'));
  if(det&&o&&(det.compareDocumentPosition(o)&Node.DOCUMENT_POSITION_FOLLOWING))det.before(o);
 }catch(e){}
}
function lift92(fn){
 const out=fn();
 liftNow92();
 try{queueMicrotask(liftNow92);}catch(e){}
 return out;
}
for(const k of ['bookMenu27','workDetail60']){
 const base=B27592[k];if(!base)continue;
 window[k]=function(...a){return lift92(()=>base.apply(this,a));};
}
// Окно «Диагноз» 281: подпись строки шанса — словом шанса; сумма не повторяется под кнопкой, где она в названии.
if(B27592.win281)win281=function(P,...a){
 const v=B27592.win281.call(this,P,...a);
 try{
  if(!v)return v;
  const T=T281.card,D=typeof dis281==='function'?dis281(P.id):null,cw=T.chanceWord?.[D?.kind]||'';
  v.opts=(v.opts||[]).map(o=>{
   if(!o||typeof o.hint!=='string')return o;
   const i=String(o.label).lastIndexOf(' · ');if(i<0)return o;
   const sum=String(o.label).slice(i+3),pay=fill281(T.pay.pay,{sum});if(!/\d/.test(sum))return o;
   return o.hint.includes(pay)?{...o,hint:o.hint.replace(' · '+pay,'').replace(pay+' · ','')}:o;
  });
  if(v.card&&typeof v.card.build==='function'&&cw){
   const b0=v.card.build;
   v.card.build=function(...r){const c=b0.apply(this,r);try{for(const row of c.rows||[])if(row.label===T.chance&&row.note===cw){row.label=cw.charAt(0).toUpperCase()+cw.slice(1);row.note='';}}catch(e){}return c;};
  }
 }catch(e){console.error(e);}
 return v;
};
// «Старческая слабость»: без «нашли поздно» — это не болезнь, которую находят.
if(B27592.diagnose281)diagnose281=function(P,...a){
 let keep=null;
 try{if(typeof dis281==='function'&&dis281(P?.id)?.kind==='frail'){keep=T281.stage;T281.stage={late:'',mid:'',early:''};}}catch(e){}
 try{return B27592.diagnose281.call(this,P,...a);}finally{if(keep)T281.stage=keep;}
};
// Лечение, которое уже идёт: область «Здоровье», шанс и неделя.
if(B27592.illMenu281)illMenu281=function(...a){
 try{
  const P=typeof rs281==='function'?rs281()?.plan:null;
  if(P&&['treat','pal'].includes(P.st)&&typeof nextCard273!=='undefined'){
   const D=dis281(P.id),T=T281.card,L=T281.labels,cw=T.chanceWord?.[D?.kind]||'';
   const st=P.st==='treat'?fill281(T.status.treat,{date:typeof month273==='function'?month273(P.end,monthOf273):''}):T.status[P.st]||'';
   const H=typeof hours281==='function'?hours281():0;
   nextCard273={kind:'ill281t',area:T.area,title:D?.name||'',h2:'hide',build:()=>{
    const rows=[{label:T92.treat.now,value:st}];
    if(P.st==='treat'&&cw&&Number.isFinite(+P.pr))rows.push({label:cw.charAt(0).toUpperCase()+cw.slice(1),value:pct281(+P.pr)});
    if(H>0)rows.push({label:T92.treat.care,value:fill92(T92.treat.careV,{H})});
    return {rows,need:[],more:[],main:[],foot:[L.back],text:false};
   }};
   try{return B27592.illMenu281.apply(this,a);}finally{nextCard273=null;}
  }
 }catch(e){console.error(e);}
 return B27592.illMenu281.apply(this,a);
};
// Отмена полного метра с авансом: «Вернётся» не противоречит строке «Аванс», потеря — гонорар.
if(B27592.cancelRows27576)cancelRows27576=function(t,...a){
 const out=B27592.cancelRows27576.call(this,t,...a);
 try{
  if(t?.kind==='creativeWork47'&&t.v327&&Array.isArray(out?.rows)&&out.rows.some(r=>r?.label===T327.refundRow)){
   const a2=typeof app327==='function'?app327(t.application47):null,back=typeof refund327==='function'?refund327(t):0;
   if(back>0){
    out.rows=out.rows.filter(r=>r?.label!=='Вернётся');
    const fee=fin92(a2?.offer?.fee);
    const lost=out.rows.find(r=>r?.label===T76?.ifLost);if(lost&&fee>0)lost.value=fill92(T92.cancelLost,{M:money(fee)});
   }
  }
 }catch(e){console.error(e);}
 return out;
};
