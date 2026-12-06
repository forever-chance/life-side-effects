'use strict';
// 275.76 «Обязательства: что держит и как выйти» (тексты и таблица сроков — fixes27576-data.js; тест tools/verify27576_commit.js).
// Последним перед forks306.js: все обёртки внешние.
//  1. Панель «Обязательства» (commitMenu27576): из «Нагрузки», панели «Расписание и нагрузка», «Найти действие» и прежней
//     вкладки «Планы» (setTab('plans')). Все обязательства героя одним списком — работа, учёба, своё дело, дети, уход за
//     близкими, дом, питомцы, жильё, клубы, рукописи, подработка, договорённости, долги по графику, машина и всё, что
//     стоит в расписании (в том числе заявки по календарю и встречи каталога). Часы — из week276 (та же неделя, что
//     «Нагрузка»), деньги — из lines27514 на тике, который спишет месяц (те же строки, что «Финансы»), долги — debts27514.
//     У каждого — карточка (commitItem27576): что даёт, сколько стоит, и если выйти — что вернётся, что потеряется, кого
//     заденет; кнопка выхода ведёт в прежнее окно (увольнение, учёба, дело, клуб…) или в подтверждение отмены.
//  2. Общая «Отменить»/«Прекратить» в расписании и «Отменить» у встреч каталога открывают подтверждение (cancelAsk27576):
//     освободится, вернётся (сумма — prepayInfo27573, ровно то, что вернёт cancelTask), потеряется, снова подать (срок
//     повтора программы и отклика — x.retry, который поставила подача), кого заденет (друг — social49, встреча каталога —
//     cancelCatalog27570, близкий в деле). Подтверждение исполняет прежнее действие: подписи и логика отмены те же.
//  3. «Съехать / расторгнуть аренду» (leaseExitMenu27576): срок уведомления по стране (leaseNotice27576), аренда платится
//     ещё столько месяцев, в начале следующего — выезд к родителям (прежний moveHome('parents')) или «пока без жилья»
//     (прежний loseAddress42), залог — по договору (finance43: сразу или через 1–2 мес.). s.lease27576 {sig, t0, at, to,
//     pid, n, cc}; договор сменили другим путём — уведомление тихо снимается. Прогноз видит конец аренды: на месяцы с at
//     at27514 считает строки при новом жилье (asMoved27576 — подмена на время расчёта, всё возвращается), залог и переезд —
//     depositBack27514 (только в прогнозе — переезд), пометки — forecast27514; строка «Аренда» в «Финансах» — срок.
//  4. Отмена учёбы (studyExitMenu16) — карточка с числами: пройдено, что вернут (tuition44), когда начнутся выплаты
//     учебного кредита (activateLoans16), до какого месяца право на учёбу (crisis29), общежитие, стипендия, родители,
//     когда можно поступить снова. Отзыв заявки в расписании — срок повтора на подтверждении и в записи.
// Случайные числа игры не тратятся; отрисовка и окна ничего не пишут (пишут только кнопки и месяц); прогноз = факт.
const B27576={};
for(const k of ['taskList05','cancelTask','setTab','loadMenu29','schedulePanel59','actionCatalog24','studyExitMenu16','housingMenu',
 'housingBuild2734','at27514','depositBack27514','forecast27514','lines27514','monthlyFinance'])B27576[k]=typeof window[k]==='function'?window[k]:null;
const T76=commit27576T;
function fin76(v){v=Number(v);return Number.isFinite(v)?v:0;}
function fill76(t,o){return String(t||'').replace(/\{([A-Z])\}/g,(m,k)=>o[k]!=null?String(o[k]):'');}
function h76(h){return Math.round(fin76(h)*10)/10;}
function hTxt76(h){const r=h76(h);return (Number.isInteger(r)?String(r):String(r).replace('.',','));}
function name76(p){return p?.name||'';}
function role76(p){
 if(!p)return '';
 let r='';try{r=typeof kinLabel2757==='function'?kinLabel2757(p):(p.role||'');}catch(e){r=p.role||'';}
 r=String(r||'');return (r?r.charAt(0).toLowerCase()+r.slice(1)+' — ':'')+p.name;
}
function sinceM76(t){return typeof sinceMonth273==='function'?sinceMonth273(t):String(dateLabel86(t));}
function inM76(t){return typeof inMonth273==='function'?inMonth273(t):'в '+String(dateLabel86(t)).toLowerCase();}
function untilM76(t){return typeof untilMonth273==='function'?untilMonth273(t):String(dateLabel86(t));}
function monthOf76(t){return typeof month273==='function'&&typeof monthOf273!=='undefined'?month273(t,monthOf273):String(dateLabel86(t));}
function lines76(){try{return typeof at27514==='function'&&typeof lines27514==='function'?at27514(1,lines27514):{inc:[],out:[]};}catch(e){console.error(e);return {inc:[],out:[]};}}
function lineV76(L,id){const a=[...(L.inc||[]),...(L.out||[])].find(l=>l.id===id);return a?fin76(a.v):0;}

// ======================= 3. Аренда: уведомление и выезд =======================
function noticeMonths27576(cc){const r=leaseNotice27576[cc];return r?r[0]:leaseNoticeDefault27576;}
// Подпись договора найма — без жильца (275.76 по проверке: партнёр съехал, въехал или умер — договор тот же, уведомление в силе).
function leaseSig27576(){const h=s.housing||{};return ['v2',h.country||'',h.city||'',h.area||'',h.mode||'',h.room40?1:0,h.propertyId||'',h.listing41?.id||''].join('#');}
// Почему уведомление больше не действует (договор действительно другой) — для записи «Уведомление о выезде снято».
function dropWhy27576(n){
 const h=s.housing||{};
 if(h.country!==n.cc||s.country!==n.cc)return T76.dropCountry;
 if(!h.active||h.mode!=='rent'||h.listing41?.dorm68)return T76.dropLeft;
 return T76.dropOther;
}
function stale27576(n){return !!n&&s.clock.ticks>n.at+leaseStale27576;}
// Почему съехать по уведомлению нельзя ('' — можно).
function leaseWhy27576(){
 if(!s||s.dead)return T76.lsWhyNot;
 if(s.age<18)return T76.lsWhy18;
 const h=s.housing;
 if(!h?.active||h.mode!=='rent'||h.country!==s.country)return T76.lsWhyNot;
 if(h.listing41?.dorm68)return T76.lsWhyDorm;
 return '';
}
// Действующее уведомление (договор тот же) или null. Только чтение.
function active27576(){
 const n=s?.lease27576;
 if(!n||!s.clock||s.dead)return null;
 try{if(leaseWhy27576()||leaseSig27576()!==n.sig||stale27576(n))return null;}catch(e){return null;}
 return n;
}
function parentHome76(p){
 const city=p.home59?.country===p.country&&p.home59.city||p.city18||(typeof cities!=='undefined'?cities[p.country]?.[0]:'')||'';
 const area=p.home59?.country===p.country&&p.home59.city===city&&p.home59.listing?.area||s.housing.area;
 return {city,area};
}
// Родители, к которым можно съехать по уведомлению: в вашей стране и городе, доверие от 45 (как moveHome), не под стражей.
function leaseParents27576(){
 const list=typeof parents17==='function'?parents17():(s.people||[]).filter(p=>p.alive&&['Мать','Отец'].includes(p.role));
 return list.filter(p=>p.alive&&p.country===s.country&&parentHome76(p).city===residenceCity()&&(p.inner?.trust||0)>=45&&!(typeof jailed303==='function'&&jailed303(p)));
}
function moveQ76(area){
 try{if(typeof moveQuote40==='function')return moveQuote40('parents',area);}catch(e){console.error(e);}
 const moving=c().cost*.015;return {moving,deposit:0,refund:0,needed:moving};
}
// Куда выйдет на тике выезда: к родителям, если договорённость в силе и хватает на переезд (проверка moveHome), иначе —
// без своего жилья. Одна функция для месяца и прогноза.
function dest27576(n,cash){
 if(n.to==='parents'){
  const p=typeof living==='function'?living(n.pid):null;
  const ok=p&&p.alive&&p.country===s.country&&(p.inner?.trust||0)>=45&&!(typeof jailed303==='function'&&jailed303(p));
  if(!ok)return {to:'none',why:T76.lsFbParent};
  const home=parentHome76(p);
  if(home.city!==residenceCity())return {to:'none',why:fill76(T76.lsFbCity,{N:p.name})};
  const q=moveQ76(home.area);
  if(Math.max(0,fin76(cash))+.001<q.needed)return {to:'none',why:T76.lsFbMoney};
  return {to:'parents',p,city:home.city,area:home.area,moving:fin76(q.moving)};
 }
 return {to:'none'};
}
// Решение для прогноза (275.76 по проверке): на месяц выезда — по остатку прогноза к его началу (cash, который прогноз передал в
// at27514; у ближайшего месяца — нынешний счёт), цена переезда и порог — на тике и годе месяца выезда (зовётся внутри сдвига
// at27514). Дальше — то же решение. Память — по (тик, месяц выезда, остаток); вызов без остатка (налог со сдачи и т. п.)
// решения не перезаписывает. Прогноз начинается с чистой памяти.
let fcMemo27576=null;
function fcDest27576(n,k,cash,T){
 const m=fcMemo27576,has=Number.isFinite(cash),first=k===n.at-T;
 if(m&&m.T===T&&m.at===n.at&&m.sig===n.sig&&(!first||!has||m.cash===cash))return m.d;
 if(first){const c0=has?cash:(k===1?s.cash:null);if(c0!=null){const d=dest27576(n,c0);fcMemo27576={T,at:n.at,sig:n.sig,cash:c0,d};return d;}}
 return dest27576(n,s.cash);
}
// Решение месяца выезда вне прогноза (залог, пометки): по памяти прогноза или на тике выезда по нынешнему счёту.
function destAt27576(n){
 const T=s.clock.ticks,m=fcMemo27576;
 if(m&&m.T===T&&m.at===n.at&&m.sig===n.sig)return m.d;
 try{return B27576.at27514(n.at-T,()=>dest27576(n,s.cash));}catch(e){return dest27576(n,s.cash);}
}
// Строки месяца при новом жилье: s.housing — копия с адресом после выезда, партнёр больше не живёт с вами (leaveHome);
// договорённость с родителями (parentLiving17) и журнал договоров (ensureLease40) после расчёта возвращаются как были.
function asMoved27576(d,fn){
 const h=s.housing,f=s.family17,had=f&&Object.prototype.hasOwnProperty.call(f,'household'),hh=f?.household;
 const fin=s.finance40,leases=fin?.leases,serial=fin?.leaseSerial;
 const P=typeof currentPartner==='function'?currentPartner():null,pc=P?P.cohabit:undefined;
 const occ=h.occupant&&typeof living==='function'?living(h.occupant):null,oc=occ?occ.cohabit:undefined;
 const nh={...h};delete nh.listing41;delete nh.maintenance41;delete nh.deposit43;
 Object.assign(nh,d.to==='parents'?{mode:'parents',active:true,occupant:d.p.id,city:d.city,area:d.area,propertyId:null,room40:false,deposit:0}
  :{mode:'unstable42',active:true,occupant:null,propertyId:null,room40:false,deposit:0});
 try{
  s.housing=nh;if(P)P.cohabit=false;if(occ)occ.cohabit=false;if(fin&&Array.isArray(leases))fin.leases=leases.slice();
  return fn();
 }finally{
  s.housing=h;if(P)P.cohabit=pc;if(occ)occ.cohabit=oc;
  if(fin){if(Array.isArray(leases))fin.leases=leases;fin.leaseSerial=serial;}
  if(f){if(had)f.household=hh;else delete f.household;}
 }
}
// Залог при выезде: прежний договор — сразу (leaveHome), новый (deposit43) — через delay мес., за вычетом долга по аренде
// этого договора (settleDeposits43). Возвращает {amount (в нынешней валюте), due, held}.
function deposit27576(n){
 const h=s.housing,amt=fin76(h.deposit);if(amt<=0)return null;
 const cc=h.depositCountry||s.country,fx=typeof fxRate86==='function'?fxRate86(cc):1;
 if(!h.deposit43)return {amount:amt*fx,due:n.at,held:0};
 const lease=(s.finance40?.leases||[]).find(q=>q.id===h.lease40);
 const held=lease?(s.debts||[]).filter(d=>d.type==='bill32'&&d.billKind32==='rent'&&d.creditor32===lease.creditor&&d.country===cc&&d.balance>.01).reduce((m,d)=>m+d.balance,0):0;
 return {amount:Math.max(0,amt-held)*fx,due:n.at+fin76(h.deposit43.delay||1),held:held*fx};
}
let fc27576=0; // идёт прогноз forecast27514: в месяц выезда — ещё и расход на переезд
function leaseOnce27576(n,tick){
 let v=0;const dep=deposit27576(n);
 if(dep&&dep.due===tick)v+=dep.amount;
 if(fc27576>0&&tick===n.at){const d=destAt27576(n);if(d.to==='parents')v-=d.moving;}
 return v;
}
let mb27576=0; // идёт monthlyBudget вне прогноза: месяц выезда он видит целиком «как было»
if(B27576.at27514)at27514=function(k,fn,cash,...rest){
 const n=mb27576>0&&fc27576===0?null:active27576(),T=s?.clock?.ticks;
 if(!n||T+k<n.at)return B27576.at27514.call(this,k,fn,cash,...rest);
 return B27576.at27514.call(this,k,function(...a){const d=fcDest27576(n,k,cash,T);return asMoved27576(d,()=>fn.apply(this,a));},cash,...rest);
};
if(B27576.depositBack27514)depositBack27514=function(tick,first,...rest){
 let v=B27576.depositBack27514.call(this,tick,first,...rest);
 try{const n=active27576();if(n)v+=leaseOnce27576(n,tick);}catch(e){console.error(e);}
 return v;
};
if(B27576.forecast27514)forecast27514=function(...args){
 const n=active27576();
 if(!n)return B27576.forecast27514.apply(this,args);
 let out;fc27576++;if(fc27576===1)fcMemo27576=null;
 try{out=B27576.forecast27514.apply(this,args);}finally{fc27576--;}
 try{
  for(const r of out||[]){
   const dep=deposit27576(n);
   if(r.tick===n.at){
    const other=fin76(B27576.depositBack27514(r.tick,r.k===1))+(dep&&dep.due===n.at?dep.amount:0);
    r.notes=(r.notes||[]).filter(x=>!/^вернут залог /.test(x));
    r.notes.push(T76.lsFcEnd);
    const d=destAt27576(n);
    r.notes.push(d.to==='parents'?fill76(T76.lsFcParents,{M:money(d.moving)}):d.why?T76.lsFcNone+' ('+d.why+')':T76.lsFcNone);
    if(other>=1)r.notes.push('вернут залог '+money(other));
   }
  }
 }catch(e){console.error(e);}
 return out;
};
if(typeof monthlyBudget==='function'){const mbBase27576=monthlyBudget;monthlyBudget=function(...args){mb27576++;try{return mbBase27576.apply(this,args);}finally{mb27576--;}};}
if(B27576.lines27514)lines27514=function(...args){
 const L=B27576.lines27514.apply(this,args);
 try{
  const n=active27576();
  if(n&&s.clock.ticks<n.at){const r=(L.out||[]).find(l=>l.id==='rent');if(r)r.note=[r.note,fill76(T76.lsRentNote,{D:monthOf76(n.at-1)})].filter(Boolean).join(' · ');}
 }catch(e){console.error(e);}
 return L;
};
// Месяц выезда: в начале monthlyFinance, до денег — переезд прежним путём, одна запись.
function quiet27576(drop,fn){
 const L0=log,R0=render,got=[];
 log=function(title,...a){if(drop.includes(title)){got.push([title,...a]);return;}return L0.call(this,title,...a);};
 render=function(){};
 try{fn();}finally{log=L0;render=R0;}
 return got;
}
function leaseMonth27576(){
 const n=s?.lease27576;if(!n||s.dead)return;
 if(leaseWhy27576()||leaseSig27576()!==n.sig){delete s.lease27576;log(T76.dropTitle,fill76(T76.dropText,{Y:dropWhy27576(n)}),'Жильё',true);return;}
 if(s.clock.ticks<n.at)return;
 // Откат и возврат: срок выезда прошёл давно (старая сборка не исполнила) — без подтверждения не переезжаем.
 if(stale27576(n)){delete s.lease27576;log(T76.staleTitle,fill76(T76.staleText,{D:monthOf76(n.at)}),'Жильё',true);return;}
 const d=dest27576(n,s.cash),dep=deposit27576(n);
 // Где на самом деле живёт родитель (тот же адрес, что возьмёт moveHome): не в вашем городе — не едем за ним.
 if(d.to==='parents'&&typeof npcHome59==='function'){try{const home=npcHome59(d.p);if(home?.city&&home.city!==residenceCity()){d.to='none';d.why=fill76(T76.lsFbCity,{N:d.p.name});}}catch(e){console.error(e);}}
 delete s.lease27576;
 let ok=false,why=d.why||'';
 quiet27576(['Новый адрес','Нужно найти новый адрес'],()=>{
  if(d.to==='parents'){
   try{moveHome('parents',d.city,d.area,null,d.p.id);}catch(e){console.error(e);}
   ok=s.housing.mode==='parents'&&s.housing.occupant===d.p.id;
   if(!ok&&!why)why=T76.lsFbMoney;
  }
  if(!ok&&typeof loseAddress42==='function')loseAddress42(T76.lsEndNone);
 });
 let text=ok?fill76(T76.lsEndParents,{N:d.p.name})+' Переезд — '+money(d.moving)+'.':why?fill76(T76.lsEndFallback,{Y:why}):T76.lsEndNone;
 if(!ok&&kids76())text+=' '+T76.lsEndKids;
 if(dep&&dep.amount>=1)text+=' Залог '+money(dep.amount)+(dep.due===n.at?' вернули.':' вернут '+inM76(dep.due)+'.');
 log(T76.lsEndTitle,text,'Жильё',true);
}
if(B27576.monthlyFinance)monthlyFinance=function(...args){
 try{if(s?.lease27576)leaseMonth27576();}catch(e){console.error(e);}
 return B27576.monthlyFinance.apply(this,args);
};
function giveNotice27576(to,pid){
 if(leaseWhy27576())return;
 const N=noticeMonths27576(s.country),T=s.clock.ticks,at=T+N+1;
 s.lease27576={sig:leaseSig27576(),t0:T,at,to,pid:pid||null,n:N,cc:s.country};
 const p=pid&&living(pid);
 log(T76.lsLogTitle,fill76(T76.lsLog,{D:monthOf76(at),M:money(homeCost())})+(to==='parents'&&p?fill76(T76.lsLogParents,{N:p.name}):T76.lsLogNone),'Жильё',true);
 save();render();
}
function cancelNotice27576(){
 if(!s?.lease27576)return;
 delete s.lease27576;
 log(T76.lsLogCancelTitle,T76.lsLogCancel,'Жильё',true);
 save();render();
}
// Что будет при выезде: строки карточки и людей.
function leaseRows27576(n0){
 const h=s.housing,N=n0?n0.n:noticeMonths27576(s.country),T=s.clock.ticks,at=n0?n0.at:T+N+1,n=n0||{at};
 const src=leaseNotice27576[s.country],rows=[];
 const place=typeof place2734==='function'?place2734(h.city,h.area):h.city;
 rows.push({label:T76.lsNow,value:fill76(T76.lsNowV,{P:place,M:money(homeCost())})});
 rows.push({label:T76.lsNotice,value:fill76(T76.lsNoticeV,{N,D:monthOf76(at-1)}),note:src?fill76(T76.lsNoticeNote,{C:inCountry76(s.country)}):''});
 rows.push({label:T76.lsMove,value:fill76(T76.lsMoveV,{D:monthOf76(at)})});
 const dep=deposit27576(n);
 rows.push({label:T76.lsDeposit,value:dep?fill76(T76.lsDepositV,{M:money(fin76(h.deposit)*(typeof fxRate86==='function'?fxRate86(h.depositCountry||s.country):1)),D:dep.due===at?T76.lsDepositNow:inM76(dep.due)}):T76.lsDepositNone,
  note:dep&&dep.held>=1?T76.lsDepositHeld:''});
 const who=[];
 const occ=h.occupant&&living(h.occupant),P=typeof currentPartner==='function'?currentPartner():null;
 if(occ)who.push(fill76(T76.lsWhoMate,{N:occ.name}));
 else if(P?.cohabit&&P.country===s.country)who.push(fill76(T76.lsWhoMate,{N:P.name}));
 return {rows,who,at,N};
}
function kids76(){return (s.people||[]).filter(p=>p.alive&&p.role==='Ребенок'&&p.age<18&&(typeof childLocal55!=='function'||childLocal55(p))).length;}
function inCountry76(cc){return typeof inCountry27536==='function'?inCountry27536(cc):'';}
function leaseExitMenu27576(back){
 const why=leaseWhy27576();
 if(why){toast(why);return;}
 const n=active27576(),info=leaseRows27576(n),list=leaseParents27576();
 const rows=[...info.rows];
 if(n){
  const p=n.to==='parents'&&living(n.pid);
  rows.push({label:T76.lsWhere,value:p?fill76(T76.lsParents,{N:role76(p),M:money(moveQ76(parentHome76(p).area).moving)}):T76.lsNone});
 }
 const kids=kids76();
 const pets=(s.pets||[]).filter(p=>p.alive&&(typeof petAtHome183!=='function'||petAtHome183(p))).length;
 const who=[...info.who];
 if(kids)who.push(n?(n.to==='parents'?T76.lsWhoKids:T76.lsWhoKidsNone):T76.lsWhoKidsBoth);
 if(pets)who.push(n?(n.to==='parents'?T76.lsWhoPets:T76.lsWhoPetsNone):T76.lsWhoPetsBoth);
 if(who.length)rows.push({label:T76.lsWho,value:who.join('; ')});
 const opts=[],main=[];
 if(n){
  opts.push({label:T76.lsCancel,hint:T76.lsCancelHint,fn:()=>{cancelNotice27576();}});main.push(T76.lsCancel);
 }else{
  for(const p of list){
   const l=fill76(T76.lsToParents,{N:p.name});
   opts.push({label:l,hint:fill76(T76.lsParentsHint,{R:role76(p).replace(/ — .*$/,''),M:money(moveQ76(parentHome76(p).area).moving)}),fn:()=>giveNotice27576('parents',p.id)});main.push(l);
  }
  if(!list.length&&(typeof parents17==='function'?parents17():[]).some(p=>p.country===s.country))
   opts.push({label:fill76(T76.lsToParents,{N:'родители'}),disabled:true,why:T76.lsParentsWhy,fn:()=>{}});
  opts.push({label:T76.lsToNone,hint:kids?T76.lsNoneKids:T76.lsNone,fn:()=>giveNotice27576('none',null)});main.push(T76.lsToNone);
  opts.push({label:T76.lsNewHome,hint:T76.lsNewHomeHint,fn:()=>{if(typeof housingSearch41==='function')housingSearch41('rent');else if(typeof rentalMenu==='function')rentalMenu();}});
 }
 const backFn=typeof back==='function'?back:null;
 opts.push({label:backFn?T76.back:T76.close,fn:()=>{if(backFn)backFn();}});
 if(typeof nextCard273!=='undefined')nextCard273={kind:'lease27576',area:'Жильё',title:T76.lsTitle,h2:'sub',build:()=>({
  rows,main:main.slice(0,3),foot:[backFn?T76.back:T76.close,T76.lsNewHome],status:n?{text:fill76(T76.lsActive,{D:monthOf76(n.at)}),tone:'wait'}:null})};
 try{show('Аренда','',opts);}finally{if(typeof nextCard273!=='undefined')nextCard273=null;}
}
// «Жильё и дорога»: «Съехать / расторгнуть аренду» внизу карточки, срок выезда — строкой.
if(B27576.housingMenu)housingMenu=function(...args){
 if(leaseWhy27576())return B27576.housingMenu.apply(this,args);
 const old=show;let done=false;
 show=function(t,text,opts=[],...more){
  if(!done){done=true;show=old;try{opts=[...(opts||[]),{label:T76.rentExit,hint:active27576()?fill76(T76.lsActive,{D:monthOf76(s.lease27576.at)}):fill76(T76.lsNoticeV,{N:noticeMonths27576(s.country),D:monthOf76(s.clock.ticks+noticeMonths27576(s.country))}),fn:()=>leaseExitMenu27576(()=>housingMenu())}];}catch(e){console.error(e);}}
  return old.call(this,t,text,opts,...more);
 };
 try{return B27576.housingMenu.apply(this,args);}finally{if(!done)show=old;}
};
if(B27576.housingBuild2734)housingBuild2734=function(...args){
 const card=B27576.housingBuild2734.apply(this,args);
 try{
  if(card&&!leaseWhy27576()){
   card.foot=[...(card.foot||[]),T76.rentExit];
   const n=active27576();
   if(n)card.rows=[...(card.rows||[]),{label:T76.lsMove,value:fill76(T76.lsMoveV,{D:monthOf76(n.at)}),note:n.to==='parents'&&living(n.pid)?fill76(T76.lsParents,{N:role76(living(n.pid)),M:money(moveQ76(parentHome76(living(n.pid)).area).moving)}):T76.lsNone}];
  }
 }catch(e){console.error(e);}
 return card;
};

// ======================= 2. Подтверждение отмены в расписании =======================
function taskPeople27576(t){
 const ids=[t.targetId,t.personId,t.person53,t.person].filter(Boolean);
 try{if(t.kind==='socialVisit49'&&t.socialInvite49){const q=(s.social49?.invitations||[]).find(q=>q.id===t.socialInvite49);if(q?.host)ids.push(q.host);}}catch(e){}
 try{if(t.kind==='circleTask48'&&t.event48){const q=(s.circles48?.invitations||[]).find(q=>q.id===t.event48);if(q?.person)ids.push(q.person);}}catch(e){}
 return [...new Set(ids)].map(id=>typeof living==='function'?living(id):null).filter(Boolean);
}
function taskWho27576(t){
 const out=[];
 for(const p of taskPeople27576(t)){
  if(t.kind==='socialVisit49'){
   const ok=p.role==='Друг'&&!(s.clock.ticks-(p.lastDisappointment239??-100)<9);
   out.push(fill76(ok?T76.whoFriend:T76.whoFriendLess,{N:p.name}));
  }else if(t.kind==='inviteMove')out.push(fill76(T76.whoMove,{N:p.name}));
  else out.push(fill76(T76.whoMeet,{N:p.name}));
 }
 // учёба, которую оплачивают родители: отзыв заявки — договорённость об оплате закончится (funding17 — в заявке)
 try{
  if(t.kind==='pathAdmission'){const a=(s.path16?.applications||[]).find(a=>a.id===t.application);
   if(a?.funding17){const p=living(a.funding17.parentId||a.funding17.parent||'');out.push(fill76(T76.whoParents,{N:p?role76(p):'родители'}));}}
 }catch(e){}
 return out;
}
// Строки подтверждения отмены дела (только чтение).
function cancelRows27576(t){
 const rows=[],T=s.clock.ticks,planned=t.state==='planned'||t.state==='paused'&&!(t.progress>0)&&t.startedAtTick==null;
 const cal=!(t.hours>0);
 rows.push({label:T76.freed,value:t.state==='paused'?T76.freedPaused:cal?T76.freedCal:fill76(T76.freedV,{H:hTxt76(t.hours)})});
 const info=typeof prepayInfo27573==='function'?prepayInfo27573(t):null;
 let back='';
 if(info){
  if(info.back)back=fill76(T76.backV,{M:money(info.sum),W:typeof backTo27573==='function'?backTo27573(info).replace(/^ /,' — '):''});
  else if(info.planned)back=fill76(T76.backKeep,{M:money(info.sum),Y:info.P?.why||''});
  else back=T76.backRun;
 }else back=planned?T76.backNone:T76.backRun;
 rows.push({label:T76.ifBack.replace(/^Если выйти: в/,'В'),value:back});
 const x=s.path16||null;let lost=planned?T76.lostPlanned:(t.duration>0&&t.duration<1e6?fill76(T76.lostRun,{D:Math.floor(fin76(t.progress)),N:t.duration}):T76.lostCal);
 let retry=null;
 if(x&&t.kind==='pathAdmission'){
  const a=(x.applications||[]).find(a=>a.id===t.application),p=a&&typeof prog16==='function'?prog16(a.program):null;
  if(p){lost=fill76(T76.lostApp,{P:typeof programName26==='function'?programName26(p):p.id});const r=x.retry?.[p.id]||0;retry=fill76(T76.retryApp,{D:r>T?sinceM76(r):T76.retryNow});}
 }else if(x&&['pathJob','pathInterview'].includes(t.kind)){
  const a=(x.jobApplications||[]).find(a=>a.id===t.application),v=a?.vacancy;
  if(v){lost=fill76(T76.lostJob,{P:typeof jobTitle270==='function'?jobTitle270(v.title):v.title});const r=x.retry?.['job-'+v.profession+'-'+v.country]||0;retry=fill76(T76.retryJob,{D:r>T?sinceM76(r):T76.retryNow});}
 }else if(t.kind==='pathPermit')lost=T76.lostPermit;
 rows.push({label:T76.ifLost,value:lost});
 if(retry)rows.push({label:T76.retry,value:retry});
 const who=taskWho27576(t);
 if(who.length)rows.push({label:T76.ifWho,value:who.join('; ')});
 return {rows,planned,info};
}
function cancelAsk27576(id,go){
 if(!s||s.dead)return;
 const t=s.clock?.tasks?.find(q=>q.id===id);
 if(!t){
  // встреча каталога (275.70): то же подтверждение
  const q=(s.catalog245?.events||[]).find(x=>x.id===id&&x.status==='scheduled');
  if(!q)return;
  return catalogAsk27576(q,go);
 }
 if(t.kind==='business263')return typeof go==='function'?go():cancelTask(id);
 const {rows,planned,info}=cancelRows27576(t);
 const P73=typeof prepaid27573T!=='undefined'?prepaid27573T:null;
 const yes=info?.back&&info.planned&&P73?fill76(P73.yesBack,{M:money(info.sum)}):info&&info.planned&&!info.back&&P73?P73.yes:planned?T76.yesCancel:T76.yesStop;
 const title=fill76(planned?T76.askTitle:T76.askTitleStop,{L:t.label||''});
 if(typeof nextCard273!=='undefined')nextCard273={kind:'cancel27576',area:'Расписание',title,h2:'sub',build:()=>({rows,main:[yes,T76.no]})};
 try{show('Что изменится','',[{label:yes,fn:()=>cancelTask(id)},{label:T76.no,fn:()=>{}}]);}
 finally{if(typeof nextCard273!=='undefined')nextCard273=null;}
}
function catalogAsk27576(q,go){
 const rows=[];
 rows.push({label:T76.freed,value:fill76(T76.freedV,{H:hTxt76(q.hours)})});
 rows.push({label:T76.ifBack.replace(/^Если выйти: в/,'В'),value:T76.backNone});
 rows.push({label:T76.ifLost,value:T76.lostPlanned});
 const p=typeof friend27570==='function'?friend27570(q):null;
 if(p)rows.push({label:T76.ifWho,value:fill76(T76.whoBond,{N:p.name})});
 let label='';try{label=typeof catalogLabel27570==='function'?catalogLabel27570(q):'';}catch(e){}
 const title=fill76(T76.askTitle,{L:label});
 const act=()=>{if(typeof go==='function')go();else if(typeof cancelCatalog27570==='function')cancelCatalog27570(q.id);};
 if(typeof nextCard273!=='undefined')nextCard273={kind:'cancel27576',area:'Расписание',title,h2:'sub',build:()=>({rows,main:[T76.yesCancel,T76.no]})};
 try{show('Что изменится','',[{label:T76.yesCancel,fn:act},{label:T76.no,fn:()=>{}}]);}
 finally{if(typeof nextCard273!=='undefined')nextCard273=null;}
}
// В списке расписания — подтверждение вместо мгновенной отмены. Прежний вызов остаётся вторым аргументом (что сделать
// по «Да»), поэтому строка кнопки по-прежнему содержит cancelTask('…') / cancelAsk27573('…') / cancelCatalog27570('…').
if(B27576.taskList05)taskList05=function(...args){
 let html=B27576.taskList05.apply(this,args);
 try{
  html=String(html).replace(/onclick="(cancelTask|cancelAsk27573|cancelCatalog27570)\('([\w-]+)'\)"/g,(m,fn,id)=>'onclick="cancelAsk27576(\''+id+'\',()=>'+fn+'(\''+id+'\'))"');
 }catch(e){console.error(e);}
 return html;
};
// Отзыв заявки: в записи об отмене — когда можно подать снова.
if(B27576.cancelTask)cancelTask=function(id,...rest){
 let t=null,retry='';
 try{
  t=s?.clock?.tasks?.find(q=>q.id===id)||null;const x=s?.path16,T=s?.clock?.ticks;
  if(t&&x&&t.kind==='pathAdmission'){const a=(x.applications||[]).find(a=>a.id===t.application);const r=a?x.retry?.[a.program]||0:0;if(r>T)retry=fill76(T76.logRetryApp,{D:sinceM76(r)});}
  if(t&&x&&['pathJob','pathInterview'].includes(t.kind)){const v=(x.jobApplications||[]).find(a=>a.id===t.application)?.vacancy;const r=v?x.retry?.['job-'+v.profession+'-'+v.country]||0:0;if(r>T)retry=fill76(T76.logRetryJob,{D:sinceM76(r)});}
 }catch(e){retry='';}
 const L0=s?.log?.[0];
 const out=B27576.cancelTask.call(this,id,...rest);
 try{
  if(retry&&t&&!s.clock.tasks.includes(t)){
   const L=s.log||[],i=L0?L.indexOf(L0):-1,fresh=L.slice(0,i<0?Math.min(4,L.length):i);
   const e=fresh.find(e=>e&&typeof e.text==='string'&&e.text.indexOf(t.label)===0);
   if(e)e.text+=retry;
  }
 }catch(e){console.error(e);}
 return out;
};

// ======================= 4. Отмена учёбы: числа =======================
function studyRows27576(t,p){
 const rows=[],T=s.clock.ticks,x=path16();
 rows.push({label:T76.stDone,value:fill76(T76.stDoneV,{D:Math.floor(fin76(t.progress)),N:p.months})});
 let refund='';
 try{const i=typeof tuitionInvoice44==='function'?tuitionInvoice44(t):null;if(i&&i.status==='open'){const v=fin76(i.personal)*(typeof fxRate86==='function'?fxRate86(i.country):1);if(v>=1)refund=fill76(T76.stRefundV,{M:money(v)});}}catch(e){}
 rows.push({label:T76.stRefund,value:refund||T76.stRefundNone});
 const loans=(s.debts||[]).filter(d=>d.pathStudy&&!d.activated&&d.balance>.01);
 if(loans.length){
  const pay=loans.reduce((n,d)=>n+d.balance*(.05/12)/(1-Math.pow(1+.05/12,-60))*(typeof debtRatio==='function'?debtRatio(d):1),0);
  rows.push({label:T76.stLoan,value:fill76(T76.stLoanV,{M:money(pay),D:sinceM76(T+1)})});
 }
 if(!(s.citizenships||[]).includes(s.country)){
  const leave=typeof countryRights31==='object'&&countryRights31[s.country]?.leave!=null?countryRights31[s.country].leave:2;
  const pm=(x.permits||[]).filter(q=>q.basis==='study'&&q.source===t.application);
  if(pm.length){const e=Math.min(...pm.map(q=>Math.min(q.expires??Infinity,T+leave)));if(Number.isFinite(e))rows.push({label:T76.stPermit,value:fill76(T76.stPermitV,{D:untilM76(e)})});}
 }
 if(s.housing?.listing41?.dorm68)rows.push({label:T76.stDorm,value:T76.stDormV});
 const a=(x.applications||[]).find(a=>a.id===t.application);
 let st=0;try{st=typeof stipend27514==='function'?stipend27514():0;}catch(e){}
 if(st>=1)rows.push({label:T76.stStipend,value:fill76(T76.stStipendV,{M:money(st)})});
 else if(a?.scholarship?.status==='awarded')rows.push({label:T76.stStipend,value:T76.stScholar});
 if(a?.funding17)rows.push({label:T76.stParents,value:T76.stParentsV});
 const r=x.retry?.[p.id]||0;
 rows.push({label:T76.stAgain,value:fill76(T76.stAgainV,{D:r>T?sinceM76(r):T76.retryNow})});
 return rows;
}
if(B27576.studyExitMenu16)studyExitMenu16=function(...args){
 let t=null,p=null;
 try{t=s?.path16?.study||null;p=t&&typeof prog16==='function'?prog16(t.program):null;}catch(e){}
 if(!t||!p||typeof nextCard273==='undefined'||nextCard273)return B27576.studyExitMenu16.apply(this,args);
 let rows=[];try{rows=studyRows27576(t,p);}catch(e){console.error(e);}
 const sub=[typeof levels16!=='undefined'?levels16[p.level]:'',typeof programName26==='function'?programName26(p):p.id].filter(Boolean).join(' · ');
 nextCard273={kind:'study-exit27576',area:'Учёба',title:T76.stTitle,h2:'sub',build:()=>({sub,rows,main:['Прекратить учёбу','Начать перевод','Остаться'],more:[{title:T76.stTransfer,text:T76.stTransferV}]})};
 try{return B27576.studyExitMenu16.apply(this,args);}finally{nextCard273=null;}
};

// ======================= 1. Панель «Обязательства» =======================
function quit27576(){
 try{
  if(typeof capture2732==='function'&&typeof work2732Base!=='undefined'&&typeof quitAsk2732==='function'){
   const hub=[...(capture2732(()=>work2732Base.careerMenu18())?.opts||[]),...(capture2732(()=>work2732Base.salary())?.opts||[])];
   const o=hub.find(o=>o?.label==='Уволиться');
   if(o&&!o.disabled)return quitAsk2732(o.fn,commitMenu27576);
  }
 }catch(e){console.error(e);}
 if(typeof careerMenu18==='function')return careerMenu18();
}
// Все обязательства: только чтение. {key, label, hint, rows, back, lost, who, exit:{label, fn, why}}.
function items27576(){
 if(!s||!s.clock||s.dead)return [];
 const out=[],L=typeof week276==='function'?week276():{lines:[]},M=lines76(),T=s.clock.ticks;
 const line=key=>(L.lines||[]).find(l=>l.key===key);
 const add=it=>{it.parts=[it.hours>=.05?fill76(T76.hours,{H:hTxt76(it.hours)}):'',it.inc>=.5?fill76(T76.plus,{M:money(it.inc)}):'',it.out>=.5?fill76(T76.minus,{M:money(it.out)}):''].filter(Boolean);
  it.hint=[...it.parts,it.exit?.label?'выход: '+String(it.exit.label).toLowerCase():''].filter(Boolean).join(' · ');out.push(it);};
 // Работа
 if(s.job){
  const w=line('work'),du=line('duties'),inc=lineV76(M,'own'),road=lineV76(M,'commute');
  add({key:'work',label:T76.work+' · '+(typeof jobTitle27516==='function'?jobTitle27516(s.job.title):s.job.title),hours:fin76(w?.hours)+fin76(du?.hours),inc,out:road,
   gives:fill76(T76.workGives,{M:money(inc)}),
   lost:[fill76(T76.workLost,{M:money(inc)}),road>=.5?fill76(T76.workRoad,{M:money(road)}):'',du?fill76(T76.duties,{H:hTxt76(du.hours)}):''].filter(Boolean),
   keep:T76.workKeep,exit:{label:T76.workExit,fn:quit27576,why:s.age<16?'Сначала 16 лет':''}});
 }
 // Учёба
 const x=s.path16,t=x?.study,p=t&&typeof prog16==='function'?prog16(t.program):null,stl=line('study');
 if(p){
  const name=typeof programName26==='function'?programName26(p):p.id,fee=lineV76(M,'study'),st=lineV76(M,'stipend');
  let rows=[];try{rows=studyRows27576(t,p);}catch(e){}
  add({key:'study',label:T76.study+' · '+name,hours:fin76(stl?.hours),inc:st,out:fee,gives:fill76(T76.studyGives,{P:name}),
   studyRows:rows,exit:{label:T76.studyExit,fn:()=>studyExitMenu16()}});
 }else if(stl&&s.age<18)add({key:'school',label:T76.school,hours:fin76(stl.hours),gives:T76.schoolGives,exit:null});
 // Своё дело
 for(const l of (L.lines||[]).filter(l=>l.area==='business')){
  const b=typeof bizList276==='function'?bizList276().find(b=>b.id===l.businessId):null;if(!b)continue;
  const staff=Array.isArray(b.staff155)?b.staff155.length:0;
  add({key:'biz:'+b.id,label:T76.biz+' · '+b.title,hours:fin76(l.hours),gives:T76.bizGives,lost:[T76.bizLost],who:staff?[fill76(T76.bizStaff,{N:staff})]:[],
   exit:{label:T76.bizExit,fn:()=>{if(typeof selectEnterprise168==='function'&&selectEnterprise168(b.id))enterpriseMenu152();}}});
 }
 // Дети
 const kidH=['children','childHealth','childTransport'].reduce((n,k)=>n+fin76(line(k)?.hours),0);
 const kidM=lineV76(M,'nanny')+lineV76(M,'school')+lineV76(M,'kidclubs')+lineV76(M,'kidstudy');
 if(kidH>=.05||kidM>=.5)add({key:'kids',label:T76.kids,hours:kidH,out:kidM,gives:T76.kidsGives,lost:[T76.kidsLost],who:[T76.kidsWho],
  exit:typeof childcareMenu54==='function'?{label:T76.kidsExit,fn:childcareMenu54}:null});
 // Уход за близкими
 const el=line('elder'),elM=lineV76(M,'elder');
 if(el||elM>=.5){
  const people=(s.people||[]).filter(q=>q.alive&&q.aging58?.care&&['self','serviceSelf','servicePlayer','relative'].includes(q.aging58.care.mode)&&q.aging58.care.status==='active').map(q=>q.name);
  add({key:'elder',label:T76.elder,hours:fin76(el?.hours),out:elM,gives:T76.elderGives,lost:[T76.elderLost],who:people.length?[fill76(T76.elderWho,{N:people.join(', ')})]:[],
   exit:typeof generationsMenu58==='function'?{label:T76.elderExit,fn:generationsMenu58}:null});
 }
 const ch=line('chores');
 if(ch)add({key:'chores',label:T76.chores,hours:fin76(ch.hours),gives:T76.choresGives,lost:[T76.choresLost],exit:typeof householdMenu54==='function'?{label:T76.choresExit,fn:householdMenu54}:null});
 const pe=line('pets'),peM=lineV76(M,'pets');
 if(pe||peM>=.5)add({key:'pets',label:T76.pets,hours:fin76(pe?.hours),out:peM,gives:T76.petsGives,lost:[T76.petsLost],exit:typeof petMenu==='function'?{label:T76.petsExit,fn:petMenu}:null});
 // Жильё
 const h=s.housing;
 if(h?.active&&s.age>=18){
  const rent=lineV76(M,'rent');
  if(h.mode==='rent'&&!h.listing41?.dorm68){
   const n=active27576(),info=leaseRows27576(n);
   add({key:'rent',label:T76.rent+(n?' · '+fill76(T76.lsMoveV,{D:monthOf76(n.at)}):''),hours:0,out:rent,gives:T76.rentGives,leaseRows:info.rows,who:info.who,
    exit:{label:T76.rentExit,fn:()=>leaseExitMenu27576(commitMenu27576)}});
  }else if(h.mode==='own'){
   const prop=(s.properties||[]).find(q=>q.id===h.propertyId);
   if(prop)add({key:'own',label:T76.own,hours:0,out:rent,gives:T76.ownGives,lost:[T76.ownLost],exit:typeof propertyMenu==='function'?{label:T76.ownExit,fn:()=>propertyMenu(prop.id)}:null});
  }
 }
 // Клубы
 for(const m of s.clubs19?.memberships||[]){
  if(m.status!=='active')continue;
  const l=line('club:'+m.id),fee=typeof clubFee19==='function'&&(typeof clubLocal19!=='function'||clubLocal19(m))?fin76(clubFee19(m)):0;
  const name=typeof clubsCatalog19!=='undefined'?clubsCatalog19[m.type]?.name||m.type:m.type;
  add({key:'club:'+m.id,label:T76.club+' · '+name,hours:fin76(l?.hours),out:fee,gives:T76.clubGives,lost:[fee>=.5?fill76(T76.clubLost,{M:money(fee)}):T76.clubLostFree],
   exit:typeof clubDetail19==='function'?{label:T76.clubExit,fn:()=>clubDetail19(m.id)}:null});
 }
 // Рукописи
 for(const l of (L.lines||[]).filter(l=>String(l.key).startsWith('book:')))
  add({key:l.key,label:l.label,hours:fin76(l.hours),gives:T76.bookGives,lost:[T76.bookLost],exit:typeof booksMenu27==='function'?{label:T76.bookExit,fn:booksMenu27}:null});
 // Подработка ребёнка (298)
 if(s.child298?.gig&&typeof gigMenu298==='function'){
  const v=lineV76(M,'own')||0;
  add({key:'gig',label:T76.gig,hours:0,inc:s.age<18?v:0,gives:fill76(T76.gigGives,{M:money(s.age<18?v:0)}),exit:{label:T76.gigExit,fn:gigMenu298}});
 }
 // Договорённости о поддержке (agreements21)
 for(const a of s.agreements21?.agreements||[]){
  if(a.status!=='active')continue;
  let v=0;try{v=typeof supportAmount21==='function'?fin76(supportAmount21(a)):0;}catch(e){}
  const mine=a.payer==='player',who=!mine&&living(a.parentId);
  const kind=typeof supportTypes21!=='undefined'?supportTypes21[a.type]||'':'';
  add({key:'deal:'+a.id,label:T76.deal+(kind?' · '+String(kind).toLowerCase():''),hours:0,inc:mine?0:v,out:mine?v:0,gives:T76.dealGives+(who?' · '+role76(who):''),
   exit:typeof manageSupport21==='function'?{label:T76.dealExit,fn:()=>manageSupport21(a.id)}:null});
 }
 // Долги по графику
 if(s.age>=18&&typeof debts27514==='function'){
  let ds=[];try{ds=debts27514(6);}catch(e){ds=[];}
  for(const q of ds)if(q.month>=.5)add({key:'debt:'+q.d.id,label:T76.debt+' · '+q.name,hours:0,out:q.month,gives:T76.debtGives,lost:[T76.debtLost],
   exit:typeof financeMenu==='function'?{label:T76.debtExit,fn:financeMenu}:null});
 }
 // Машина
 const car=lineV76(M,'vehicles');
 if(car>=.5&&typeof transportMenu56==='function')add({key:'vehicle',label:T76.vehicle,hours:0,out:car,gives:T76.vehicleGives,lost:[fill76(T76.vehicleLost,{M:money(car)})],exit:{label:T76.vehicleExit,fn:transportMenu56}});
 // Расписание: дела, заявки по календарю, встречи каталога
 for(const t2 of s.clock.tasks||[]){
  if(t2.kind==='business263'||['cancelled','completed'].includes(t2.state))continue;
  const planned=t2.state==='planned';
  add({key:'task:'+t2.id,label:T76.task+' · '+(t2.label||''),hours:['paused'].includes(t2.state)?0:fin76(t2.hours),task:t2.id,
   exit:{label:planned?T76.taskCancel:T76.taskStop,fn:()=>cancelAsk27576(t2.id)}});
 }
 for(const q of s.catalog245?.events||[]){
  if(q.status!=='scheduled'||!(q.due>=T))continue;
  let label='';try{label=typeof catalogLabel27570==='function'?catalogLabel27570(q):'';}catch(e){}
  add({key:'event:'+q.id,label:T76.event+' · '+label,hours:fin76(q.hours),event:q.id,exit:{label:T76.taskCancel,fn:()=>cancelAsk27576(q.id)}});
 }
 return out;
}
function commitMenu27576(){
 if(!s||s.dead)return;
 const items=items27576();
 let L={commitments:0,plans:0,free:0};try{L=week276();}catch(e){}
 const M=lines76(),I=(M.inc||[]).reduce((n,l)=>n+fin76(l.v),0),O=(M.out||[]).reduce((n,l)=>n+fin76(l.v),0);
 const text=[T76.intro,fill76(T76.week,{A:hTxt76(L.commitments)+' ч',B:hTxt76(L.plans)+' ч',F:Math.round(fin76(L.free))+' ч'}),
  s.age>=18?fill76(T76.month,{I:money(I),O:money(O)}):'',items.length?'':T76.none].filter(Boolean).join('\n');
 const opts=items.map(it=>({label:it.label,hint:it.hint,fn:()=>commitItem27576(it.key)}));
 opts.push({label:T76.close,fn:()=>{}});
 show(T76.title,text,opts);
}
function commitItem27576(key){
 const it=items27576().find(i=>i.key===key);
 if(!it)return commitMenu27576();
 // Дело в расписании и встреча — сразу подтверждение отмены (там всё про выход).
 if(it.task||it.event)return cancelAsk27576(it.task||it.event);
 const rows=[{label:T76.gives,value:it.gives||''}];
 if(it.hours>=.05)rows.push({label:T76.costH,value:fill76(T76.hours,{H:hTxt76(it.hours)})});
 const money2=[it.inc>=.5?fill76(T76.plus,{M:money(it.inc)}):'',it.out>=.5?fill76(T76.minus,{M:money(it.out)}):''].filter(Boolean).join(' · ');
 if(money2)rows.push({label:T76.costM,value:money2});
 if(it.studyRows)rows.push(...it.studyRows);
 else if(it.leaseRows)rows.push(...it.leaseRows);
 else{
  if(it.lost?.length)rows.push({label:T76.ifLost,value:it.lost.join('; '),note:it.keep||''});
 }
 if(it.who?.length&&!it.studyRows)rows.push({label:T76.ifWho,value:it.who.join('; ')});
 const opts=[];
 if(it.exit)opts.push({label:it.exit.label,disabled:!!it.exit.why,why:it.exit.why||'',fn:it.exit.fn});
 opts.push({label:T76.back,fn:commitMenu27576});
 if(typeof nextCard273!=='undefined')nextCard273={kind:'commit27576',area:T76.title,title:it.label,h2:'hide',build:()=>({rows,main:it.exit?[it.exit.label]:[T76.back],foot:[T76.back]})};
 try{show(T76.title,'',opts);}finally{if(typeof nextCard273!=='undefined')nextCard273=null;}
}

// ======================= входы =======================
// Прежняя вкладка «Планы» (setTab('plans') — «Приостановить дополнительные планы» в старой «Нагрузке», переход к планам)
// открывала «Личное дело» без подсветки вкладки. Теперь — панель «Обязательства».
/* 275.76.1: панель — окно, а окно ставит время на паузу (s.clock.choiceActive). Открываем его только по нажатию (кнопка,
   вариант окна, клавиша); вызов setTab('plans') из отрисовки или кода — прежняя вкладка, без записи в s. */
function userAct27576(){try{const e=typeof window!=='undefined'?window.event:null;return !!e&&/^(click|pointer|mouse|touch|key)/.test(String(e.type||''));}catch(e){return false;}}
if(B27576.setTab)setTab=function(t,...args){
 if(t==='plans'&&s&&!s.dead&&s.clock&&userAct27576()){try{if(typeof closeModal==='function'&&document.getElementById('modal')?.open)closeModal();}catch(e){}commitMenu27576();return;}
 return B27576.setTab.call(this,t,...args);
};
if(B27576.loadMenu29)loadMenu29=function(...args){
 const old=show;let done=false;
 show=function(t,text,opts=[],...more){
  if(!done){done=true;show=old;try{if(t==='Нагрузка и восстановление'&&Array.isArray(opts))opts=[...opts,{label:T76.loadBtn,hint:T76.loadHint,fn:commitMenu27576}];}catch(e){console.error(e);}}
  return old.call(this,t,text,opts,...more);
 };
 try{return B27576.loadMenu29.apply(this,args);}finally{if(!done)show=old;}
};
if(B27576.schedulePanel59)schedulePanel59=function(...args){
 const html=B27576.schedulePanel59.apply(this,args);
 try{
  const btn='<button class="small" onclick="loadMenu29()">Нагрузка</button>';
  if(s&&s.clock&&!s.dead&&String(html).includes(btn)&&!String(html).includes('commitMenu27576'))
   return String(html).replace(btn,btn+'<button class="small" onclick="commitMenu27576()">'+esc(T76.loadBtn)+'</button>');
 }catch(e){console.error(e);}
 return html;
};
if(B27576.actionCatalog24)actionCatalog24=function(...args){
 const list=B27576.actionCatalog24.apply(this,args);
 try{
  list.push({id:'commit27576',group:'Работа',label:T76.findLabel,keywords:T76.findWords,reason:s?.dead?' ':'',fn:commitMenu27576});
  list.push({id:'lease27576',group:'Жильё',label:T76.findLease,keywords:T76.findLeaseWords,reason:leaseWhy27576(),fn:()=>leaseExitMenu27576()});
 }catch(e){console.error(e);}
 return list;
};
