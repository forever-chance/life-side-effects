'use strict';
// 275.77 «Командировки и поездки: кто платит» (таблицы и тексты — fixes27577-data.js; тест tools/verify27577_trips.js).
// Последним перед forks306.js: все обёртки внешние.
//  1. Командировка — карточка 273 (businessOfferMenu54, kind 'business27577'): что это и зачем (по профессии — busProfs27577,
//     у профессий без выездов, у репетитора, продавца, медсестры, командировок нет — businessEligible54), сколько дней и когда
//     отъезд, кто платит (работодатель — дорога, жильё и питание; из своего кармана — уход за питомцами 275.59, помощник по
//     уходу за родными), что даст (busGain27577 — те же числа, что ставит возвращение: результаты, руководитель; усталость
//     и настроение — как travel52), кто дома и что будет с детьми, партнёром и тем, кто помогает. Подписи кнопок прежние.
//  2. Поездка с другими — «Кто платит» (paymentMenu53): «Я оплачиваю всю поездку», «Поровну · по N», «Взрослые за себя…»,
//     «Попросить оплатить · Имя» (партнёр, родители, бабушки и дедушки). Ответ — по отношениям, деньгам и тому, что зовёте
//     вы (h2752 по человеку, способу, поездке и полугодию — не меняется от нажатий); на кнопке — ответ и суммы, они же
//     спишутся (payShape27577 в groupQuote53 и quoteJourney57 → t.quote53 → travelPay53). Отказ — серая с причиной.
//  3. Кто остаётся дома: дети младше 12 — с партнёром, с которым живёте (по умолчанию, без просьбы), с тем, кто согласился
//     (прежний childcare86), или с няней на время поездки (nannyFee54 × дни; оплата при отъезде, строка в «Финансах»
//     на месяц отъезда). Возвращение — по длине поездки: дети скучают, партнёр устаёт, помощник выручил (и устал), родной
//     без ухода обижается; дописка к записи о возвращении (away27577 — пороги).
//  4. Уход за родными (aging58) больше не держит поездку: на время поездки и языковой программы «уход сам» переходит
//     к родне (elderHelpers58), помощнику за ваш счёт или встаёт на паузу — выбор «Уход, пока вас нет · Имя» (по умолчанию —
//     первая родня, иначе пауза); после возвращения уход снова ваш. Языковая программа больше не ставит его на паузу
//     навсегда (elderCareMonth58: на месяц — замена, своя договорённость не трогается).
//  5. Языковая программа: детей младше 12 без партнёра дома не оставить — серая «договоритесь, кто останется с ними» и окно
//     «С кем останутся дети» (родня — ответ заранее по близости и длине программы; няня на каждый месяц программы, строка
//     в «Финансах»); без присмотра к отъезду программа отменяется. Клубы, поставленные программой на паузу, после
//     возвращения идут снова (и в старых сохранениях — один раз).
// Случайные числа игры не тратятся; отрисовка и окна ничего не пишут (пишут кнопки и месяц); прогноз = факт.
const B27577={};
for(const k of ['businessEligible54','offerBusiness54','businessOfferMenu54','travelEndMonth52','travelBeginMonth52','travelDepartureWhy52',
 'journeyWhy57','childcareMenu86','elderCareMonth58','languageStayWhy53','languageStayMonth53','cancelLanguageStay53','applyLanguageStay53',
 'languageStayMenu53','paymentMenu53','groupQuote53','quoteJourney57','groupStructureWhy53','tripFix272','lines27514','monthlyBudget',
 'travelDraftMenu52'])B27577[k]=typeof window[k]==='function'?window[k]:null;
const T77=trips27577T;
const LANG_BLOCK27577='Языковая поездка: клуб дома на паузе';
function fin77(v){v=Number(v);return Number.isFinite(v)?v:0;}
function tick77(){return s?.clock?.ticks||0;}
function fill77(t,o={},p=null){
 const f=p&&p.gender==='f';
 return String(t||'').replace(/\{([^{}|A-Z]*)\|([^{}|]*)\}/g,(m,a,b)=>f?b:a).replace(/\{([A-Z])\}/g,(m,k)=>o[k]!=null?String(o[k]):'');
}
function step77(table,days){let v=0;for(const [d,x] of table||[])if(days>=d)v=x;return v;}
function names77(list){const n=list.map(p=>p.name);return n.length<2?n.join(''):n.slice(0,-1).join(', ')+' и '+n.at(-1);}
function roleOf77(p){try{return typeof kinLabel2757==='function'?kinLabel2757(p):(p.role||'');}catch(e){return p.role||'';}}
function who77(p){const r=roleOf77(p);return (r?r+' — ':'')+p.name;}
function dayWord77(n){return typeof days273==='function'?days273(n):n+' дн.';}
function dep77(t){return typeof inMonth273==='function'?inMonth273(t):typeof dateLabel86==='function'?String(dateLabel86(t)).toLowerCase():'';}
function st77(){return s.trips27577??={kids:null,helped:{}};}
// Свежая запись с таким заголовком среди тех, что появились после head (за записью о поездке бывают другие).
function recent77(head,re){for(const e of (s?.log||[]).slice(0,8)){if(e===head)break;if(e&&re.test(String(e.title||'')))return e;}return null;}

// ======================= люди дома =======================
// Свои дети младше 12 в вашем городе и не в лагере. Без familyState27 (он пишет) — отрисовка ничего не меняет.
function kids77(party=[]){
 const camps=s.family54?.camps||[];
 return (s.people||[]).filter(p=>p.alive&&p.age<12&&(typeof ownChild53==='function'?ownChild53(p):p.role==='Ребенок')&&
  (typeof childLocal55==='function'?childLocal55(p):true)&&!party.includes(p.id)&&
  !camps.some(c=>c.child===p.id&&c.status==='away'&&c.ends>tick77()));
}
// Партнёр, с которым живёте в одном городе, остаётся с детьми сам — просить не нужно.
function partnerHome27577(party=[]){
 const P=typeof currentPartner==='function'?currentPartner():null;
 if(!P||!P.alive||P.age<18||party.includes(P.id))return null;
 const home=typeof familyCohabitant270==='function'?familyCohabitant270()===P:!!P.cohabit;
 if(!home||P.country!==s.country||P.city18&&P.city18!==residenceCity())return null;
 return P;
}
// Кто остаётся с ребёнком в поездке (черновик d) — правило family270 (familyCareFor270): дома остаётся взрослый
// (партнёр, родитель), согласившийся, няня на время поездки, лагерь. 'partner' | 'nanny' | человек | 'camp' | null.
function kidCover27577(d,p){
 let c=null;try{c=typeof familyCareFor270==='function'?familyCareFor270(p,d):null;}catch(e){c=null;}
 if(!c)return null;
 if(c.kind==='camp')return 'camp';
 if(c.kind==='sitter')return 'nanny';
 const P=typeof currentPartner==='function'?currentPartner():null;
 if(c.who&&P&&c.who.id===P.id)return 'partner';
 return c.who||'nanny';
}
// Дети, которым нужен присмотр на время поездки (как family270: до 12 лет и заболевшие, не в составе поездки).
function tripKids27577(d){try{return typeof familyCareKids270==='function'?familyCareKids270(d):kids77(typeof partyIds53==='function'?partyIds53(d):[]);}catch(e){return [];}}
// Свой уход за родными (aging58: «помогаю сам»).
function selfCare27577(){return (s.people||[]).filter(p=>p.alive&&p.aging58?.care?.mode==='self'&&p.aging58.care.status==='active');}
// Кто подменит вас в уходе, пока вас нет: выбор (care.away27577), иначе первая родня рядом, иначе пауза.
function awayCover27577(p,party=[]){
 const pref=p.aging58?.care?.away27577||null;
 let helpers=[];try{helpers=elderHelpers58(p).filter(q=>!party.includes(q.id));}catch(e){helpers=[];}
 if(pref?.mode==='relative'){const h=helpers.find(q=>q.id===pref.helper);if(h)return {mode:'relative',helper:h};}
 if(pref?.mode==='servicePlayer')return {mode:'servicePlayer',fee:localAmount16(elderCareFee58(p),p.country)};
 if(pref?.mode==='pause')return {mode:'pause'};
 if(helpers.length)return {mode:'relative',helper:helpers[0],auto:true};
 return {mode:'pause',auto:true};
}
// Что будет дома, пока вас нет. o: {days, party, cover(kid) → 'partner' | 'nanny' | человек | null}.
// Одна функция и для строки карточки, и для возвращения (те же числа).
function awayPlan27577(o){
 const days=fin77(o.days),party=o.party||[],kids=o.kids||kids77(party),out={kids:[],elders:[],fx:[],partner:null,helpers:[]};
 for(const k of kids){const w=o.cover?o.cover(k):null;if(w!=='camp')out.kids.push({p:k,who:w});}
 for(const p of selfCare27577()){if(party.includes(p.id))continue;out.elders.push({p,cov:awayCover27577(p,party)});}
 out.party=party;
 return awayPlan27577Fx(out,days);
}
// Строка «Дома, пока вас нет» (кто с детьми, кто с уходом, кто будет скучать).
function homeText27577(plan){
 const parts=[];
 const by=new Map();
 for(const x of plan.kids){const key=x.who==='partner'?T77.kidsPartner:x.who==='nanny'?T77.kidsNanny:x.who&&typeof x.who==='object'?x.who.name:'';if(!by.has(key))by.set(key,[]);by.get(key).push(x.p);}
 for(const [key,list] of by)parts.push(key?fill77(T77.kidsWith,{K:names77(list),W:key}):fill77(T77.kidsNone,{K:names77(list)}));
 for(const x of plan.elders)parts.push(x.cov.mode==='pause'?fill77(T77.elderPause,{N:who77(x.p)}):fill77(T77.elderWith,{N:who77(x.p),W:x.cov.mode==='relative'?x.cov.helper.name:T77.elderPaid}));
 const miss=[];
 if(plan.fx.some(f=>f.kind==='kid'))miss.push(T77.missKids);
 if(plan.fx.some(f=>f.kind==='partner'))miss.push(T77.missPartner);
 if(plan.fx.some(f=>f.kind==='helper'&&f.strain))miss.push(T77.missHelper);
 for(const f of plan.fx)if(f.kind==='elder')miss.push(fill77(T77.missElder,{N:f.p.name}));
 return [parts.join('; '),miss.join(', ')].filter(Boolean).join(' · ');
}
// Возвращение: напряжение и память по плану, текст дописки к записи.
function applyAway27577(plan,where){
 const back=[],st=st77();
 const kidsFx=plan.fx.filter(f=>f.kind==='kid');
 for(const f of plan.fx){
  try{
   if(f.kind==='helper'){rel(f.p,{trust:f.trust||0,strain:f.strain||0});remember(f.p,(f.p.gender==='f'?'Выручила':'Выручил')+', пока вы были: '+where);(st.helped[f.p.id]??=[]).push(tick77());st.helped[f.p.id]=st.helped[f.p.id].filter(t=>t>tick77()-24);}
   else if(f.strain)rel(f.p,{strain:f.strain});
   if(f.kind==='kid'&&typeof childNote55==='function')childNote55(f.p,(f.p.gender==='f'?'Скучала':'Скучал')+', пока вас не было');
  }catch(e){console.error(e);}
 }
 if(kidsFx.length)back.push(kidsFx.length>1?fill77(T77.backKids,{K:names77(kidsFx.map(f=>f.p))}):fill77(T77.backKid,{K:kidsFx[0].p.name},kidsFx[0].p));
 for(const f of plan.fx){
  if(f.kind==='partner')back.push(fill77(T77.backPartner,{N:f.p.name},f.p));
  if(f.kind==='helper')back.push(fill77(T77.backHelper,{N:f.p.name},f.p));
  if(f.kind==='elder')back.push(fill77(T77.backElder,{N:f.p.name},f.p));
 }
 return back.length?fill77(T77.back,{T:back.join(', ')}):'';
}

// ======================= 1. Командировки =======================
function busKind27577(pid){
 if(!pid)return null;
 if(Object.prototype.hasOwnProperty.call(busProfs27577,pid))return busProfs27577[pid]||null;
 const p=typeof profession16==='function'?profession16(pid):null;
 return p&&busFields27577[p.field]||null;
}
let old27577=false;
if(B27577.businessEligible54)businessEligible54=function(...args){
 if(old27577)return B27577.businessEligible54.apply(this,args);
 try{
  const p=typeof profession16==='function'?profession16(s.job?.professionId):null;
  return !!(s.age>=18&&!s.dead&&p&&busKind27577(p.id)&&permission16(s.country,'work')&&!parentalLeave54('player'));
 }catch(e){console.error(e);return B27577.businessEligible54.apply(this,args);}
};
// Что даст командировка: те же числа, что ставит возвращение.
function busGain27577(q){
 const k=busKinds27577[q?.kind27577||busKind27577(s.job?.professionId)]||busKinds27577.conf;
 return {perf:k.perf+(fin77(q?.days)>=7?1:0),mgr:k.mgr};
}
// Предложение: вид по профессии (у trade-профессий прежний код цели не знал), запись — что и зачем.
if(B27577.offerBusiness54)offerBusiness54=function(...args){
 const head=s?.log?.[0];
 const q=B27577.offerBusiness54.apply(this,args);
 try{
  if(q&&!q.kind27577){
   const kind=busKind27577(s.job?.professionId)||'conf',K=busKinds27577[kind];
   q.kind27577=kind;q.purpose=K.what;
   const e=recent77(head,/^Предложена командировка$/);
   if(e)e.text=K.what+' · '+q.city+', '+dayWord77(q.days)+'. '+K.why+'. Дорогу, жильё и питание оплачивает работодатель; зарплата сохраняется.';
   save();
  }
 }catch(e){console.error(e);}
 return q;
};
function busDraft27577(q){return {country:q.country,city:q.city,days:q.days,party53:[],departure86:tick77()+(q.country===s.country?1:2)};}
// Из своего кармана: уход за питомцами (тот же план, что встанет в поездку — 275.59) и помощник по уходу за родными.
function busOwn27577(q){
 const parts=[];let sum=0;
 try{
  if(typeof livePets57==='function'&&livePets57().length&&typeof businessDraft27559==='function'){
   const d=businessDraft27559(q),fee=(d.journey57?.pets||[]).reduce((n,p)=>n+journeyPetFee57(d,p),0);
   if(fee>=.5){parts.push(fill77(T77.busPets,{M:money(fee)}));sum+=fee;}
  }
 }catch(e){console.error(e);}
 for(const x of elderDue27577(q.days))if(x.v>=.5){parts.push(fill77(T77.busElder,{M:money(x.v)}));sum+=x.v;}
 return {text:parts.join(', ')||T77.busOwnNone,sum};
}
function busCard27577(q){
 const K=busKinds27577[q.kind27577||busKind27577(s.job?.professionId)]||{what:q.purpose,why:''},g=busGain27577(q);
 const dep=q.trip&&s.travel52?.trips?.find(t=>t.id===q.trip)?.departure||tick77()+(q.country===s.country?1:2);
 const rows=[];
 if(K.why)rows.push({label:T77.busWhy,value:K.why});
 rows.push({label:T77.busWhen,value:fill77(T77.busDays,{D:dayWord77(q.days),W:dep77(dep)})});
 rows.push({label:T77.busEmployer,value:fill77(T77.busEmployerV,{M:money(q.fee)})});
 rows.push({label:T77.busOwn,value:busOwn27577(q).text});
 rows.push({label:T77.busGives,value:fill77(T77.busGivesV,{P:g.perf,G:g.mgr}),note:T77.busGivesN});
 const d=busDraft27577(q),plan=awayPlan27577({days:q.days,party:[],kids:tripKids27577(d),cover:k=>kidCover27577(d,k)}),home=homeText27577(plan);
 if(home)rows.push({label:T77.homeRow,value:home});
 const need=[];
 const bare=plan.kids.filter(x=>!x.who).map(x=>x.p);
 if(bare.length&&q.status==='offered')need.push({text:fill77(T77.busKids,{K:names77(bare)}),when:T77.busKidsWhen});
 const live=q.status==='offered';
 const card={sub:K.what+' · '+q.city+', '+(countries[q.country]?.name||''),rows,need,more:[],
  main:live?['Согласиться','Отказаться без штрафа']:q.trip?['Открыть поездку']:[],side:['Отказаться без штрафа'],
  settings:selfCare27577().map(p=>fill77(T77.elOpt,{N:p.name}))};
 if(!live)card.status={text:({accepted:'Вы согласились',declined:'Вы отказались',expired:'Срок ответа вышел',cancelled:'Командировка отменена',completed:'Командировка состоялась'})[q.status]||'',tone:q.status==='accepted'||q.status==='completed'?'ok':'bad'};
 return card;
}
// После согласия, если дети остаются без присмотра, — сразу окно «С кем останутся дети» этой командировки (план дороги
// и ухода заводится до окна: без него карточка поездки рисовалась с ошибкой).
function busKidsAfter27577(q){
 const t=q?.trip&&s.travel52?.trips?.find(x=>x.id===q.trip);
 if(!t||q.status!=='accepted')return;
 if(!t.journey57&&typeof ensureJourneyTrip57==='function')ensureJourneyTrip57(t);
 save();
 if(typeof childcareMenu86==='function')childcareMenu86(tripDraft57(t));else travelTripMenu52(t.id);
}
if(B27577.businessOfferMenu54)businessOfferMenu54=function(id,...rest){
 const q=s?.events54?.business?.find(x=>x.id===id);
 if(!q||typeof nextCard273==='undefined'||nextCard273)return B27577.businessOfferMenu54.call(this,id,...rest);
 let card=null;try{card=busCard27577(q);}catch(e){console.error(e);}
 if(!card)return B27577.businessOfferMenu54.call(this,id,...rest);
 const bare=card.need.length>0,old=show;let done=false;
 show=function(title,text,opts=[],...more){
  if(!done){done=true;show=old;
   try{
    opts=(opts||[]).map(o=>o?.label==='Согласиться'&&bare&&typeof o.fn==='function'?{...o,fn:(...a)=>{const r=o.fn(...a);try{busKidsAfter27577(q);}catch(e){console.error(e);}return r;}}:o);
    for(const p of selfCare27577())opts.push({label:fill77(T77.elOpt,{N:p.name}),hint:elderNow27577(p),fn:()=>elderAwayMenu27577(p.id,()=>businessOfferMenu54(id))});
   }catch(e){console.error(e);}
  }
  return old.call(this,title,text,opts,...more);
 };
 nextCard273={kind:'business27577',area:T77.busArea,h2:'sub',build:()=>card};
 try{return B27577.businessOfferMenu54.call(this,id,...rest);}finally{nextCard273=null;if(!done)show=old;}
};

// ======================= 3–4. Отъезд и возвращение (поездки) =======================
// Уход за родными больше не держит поездку: на время поездки он переходит к замене (awayCover27577).
if(B27577.journeyWhy57)journeyWhy57=function(...args){
 const why=B27577.journeyWhy57.apply(this,args);
 return Array.isArray(why)?why.filter(w=>w!=='Перед поездкой договоритесь о замене в уходе за пожилым близким'):why;
};
// Свои деньги на отъезд сверх поездки: помощник по уходу за родными (за дни поездки). Няня на время поездки — прежняя
// family270 (familySitterFee270, оплата при отъезде), её строка в «Финансах» — sitterDue27577.
function elderDue27577(days,party=[]){
 const out=[];
 for(const p of selfCare27577()){if(party.includes(p.id))continue;const c=awayCover27577(p,party);if(c.mode==='servicePlayer')out.push({key:'elder:'+p.id,v:Math.round(c.fee*Math.min(1,fin77(days)/30)*100)/100,label:T77.elderLine,p});}
 return out;
}
function tripDue27577(t){
 if(!t||t.stayHome86||!t.home)return [];
 const out=[],party=typeof partyIds53==='function'?partyIds53(t):[];
 out.push(...elderDue27577(t.days,party));
 return out.filter(x=>x.v>=.5);
}
if(B27577.travelDepartureWhy52)travelDepartureWhy52=function(t,...rest){
 // Командировка, принятая до 275.77, доезжает по прежнему правилу (профессия «без выездов» её не отменяет).
 const q=t?.business54&&s.events54?.business?.find(x=>x.id===t.business54),was=old27577;
 if(q&&!q.kind27577)old27577=true;
 let w;try{w=B27577.travelDepartureWhy52.call(this,t,...rest);}finally{old27577=was;}
 if(w)return w;
 try{
  const due=tripDue27577(t),extra=due.reduce((n,x)=>n+x.v,0);
  if(extra>0){
   const own=(t.paid?0:t.business54?fin77(t.journey57?.quote?.extra57):t.party53?fin77(t.quote53?.player):fin77(t.fee))+sitterDue27577(t);
   if(expenseAvailable231()+1e-6<own+extra)return 'К отъезду не хватает доступных средств';
  }
 }catch(e){console.error(e);}
 return w;
};
if(B27577.travelBeginMonth52)travelBeginMonth52=function(...args){
 const r=B27577.travelBeginMonth52.apply(this,args);
 try{
  const t=s.travel52?.trips?.find(t=>t.status==='away'&&t.departed===tick77()&&!t.stayHome86);
  if(t&&t.paid27577==null){
   t.paid27577=0;
   for(const x of tripDue27577(t))if(payExpense23(x.v,x.label,t.id+':'+x.key))t.paid27577+=x.v;
   // Кто остаётся дома — снимок на отъезд: по нему возвращение считает последствия.
   const d=tripDraft57(t),party=partyIds53(t);
   t.home27577={kids:tripKids27577(d).map(k=>{const c=kidCover27577(d,k);return [k.id,c&&typeof c==='object'?c.id:c];}).filter(x=>x[1]!=='camp'),
    elders:selfCare27577().filter(p=>!party.includes(p.id)).map(p=>{const c=awayCover27577(p,party);return [p.id,c.mode,c.helper?.id||null];})};
  }
 }catch(e){console.error(e);}
 return r;
};
// План по снимку отъезда (поездка) — живые люди, те же правила.
function planFromSnap27577(snap,days,miss=null){
 const kidsMap=new Map(snap?.kids||[]),eld=new Map((snap?.elders||[]).map(x=>[x[0],x]));
 const plan=awayPlan27577({days,party:[],kids:(s.people||[]).filter(p=>p.alive&&kidsMap.has(p.id)),cover:k=>{const w=kidsMap.get(k.id);return w==='partner'||w==='nanny'||w==null?w??null:living(w)||null;}});
 plan.kids=plan.kids.filter(x=>kidsMap.has(x.p.id));
 plan.elders=plan.elders.filter(x=>eld.has(x.p.id)).map(x=>{const e=eld.get(x.p.id);return {p:x.p,cov:e[1]==='relative'&&living(e[2])?{mode:'relative',helper:living(e[2])}:{mode:e[1]==='relative'?'pause':e[1]}};});
 // Последствия заново — по отфильтрованным спискам; родной, кому помощник не пришёл (не хватило денег), — как пауза
 // на столько месяцев.
 const out=awayPlan27577Fx(plan,days);
 for(const x of plan.elders)if(x.cov.mode==='servicePlayer'&&miss?.[x.p.id]){const es=step77(away27577.elder,miss[x.p.id]*30);if(es)out.fx.push({p:x.p,strain:es,kind:'elder'});}
 return out;
}
function awayPlan27577Fx(plan,days){
 plan.fx=[];plan.helpers=[];
 const ks=step77(away27577.kids,days);if(ks)for(const x of plan.kids)plan.fx.push({p:x.p,strain:ks,kind:'kid'});
 const P=plan.kids.some(x=>x.who==='partner')?currentPartner():null;plan.partner=P&&P.alive?P:null;
 const ps=step77(away27577.partner,days);if(plan.partner&&ps)plan.fx.push({p:plan.partner,strain:ps,kind:'partner'});
 const hs=step77(away27577.helper,days),seen=new Set();
 for(const h of [...plan.kids.map(x=>x.who),...plan.elders.map(x=>x.cov.mode==='relative'?x.cov.helper:null)])
  if(h&&typeof h==='object'&&!seen.has(h.id)){seen.add(h.id);plan.helpers.push(h);plan.fx.push({p:h,strain:hs,trust:1,kind:'helper'});}
 const es=step77(away27577.elder,days);if(es)for(const x of plan.elders)if(x.cov.mode==='pause')plan.fx.push({p:x.p,strain:es,kind:'elder'});
 return plan;
}
if(B27577.travelEndMonth52)travelEndMonth52=function(...args){
 const t=(s.travel52?.lastEnd??-1)<tick77()?s.travel52?.trips?.find(t=>t.status==='away'&&t.departed===tick77()):null;
 const head=s.log?.[0];
 const r=B27577.travelEndMonth52.apply(this,args);
 try{
  if(t&&t.status==='completed'&&t.done27577==null&&!t.stayHome86){
   t.done27577=tick77();
   let extra='';
   if(t.business54){
    const q=s.events54?.business?.find(x=>x.id===t.business54),co=company18();
    if(co&&co.id===t.employer){
     const g=busGain27577(q||t);
     co.performance=clamp(fin77(co.performance)+g.perf);co.manager=clamp(fin77(co.manager)+g.mgr);
     t.gain27577=g;extra+=fill77(T77.busDone,{P:g.perf,G:g.mgr});
    }
   }
   if(t.home27577)extra+=applyAway27577(planFromSnap27577(t.home27577,t.days),t.city);
   const e=recent77(head,/^(Командировка завершена|Поездка осталась в памяти)$/);
   if(extra&&e&&!/Дома: /.test(e.text||''))e.text=String(e.text||'').replace(/\s*$/,'')+extra;
  }
 }catch(e){console.error(e);}
 return r;
};

// ======================= 4. Уход за родными, пока вас нет =======================
function elderNow27577(p){
 const c=awayCover27577(p);
 return fill77(T77.elNow,{W:c.mode==='relative'?c.helper.name:c.mode==='servicePlayer'?T77.elderPaid:fill77(T77.elPause,{},p).toLowerCase()});
}
function elderAwayMenu27577(id,back){
 const p=living(id),care=p?.aging58?.care;
 if(!p||!care||care.mode!=='self'){if(typeof back==='function')back();return;}
 const set=(mode,helper=null)=>{care.away27577={mode,helper,t:tick77()};save();if(typeof back==='function')back();else closeModal();};
 let helpers=[];try{helpers=elderHelpers58(p);}catch(e){}
 const cur=awayCover27577(p),fee=localAmount16(elderCareFee58(p),p.country);
 const opts=helpers.map(h=>({label:fill77(T77.elRel,{N:h.name}),hint:fill77(T77.elRelHint,{R:roleOf77(h)})+(cur.mode==='relative'&&cur.helper.id===h.id?' · выбрано':''),fn:()=>set('relative',h.id)}));
 opts.push({label:fill77(T77.elPaid,{M:money(fee)}),hint:T77.elPaidHint+(cur.mode==='servicePlayer'?' · выбрано':''),fn:()=>set('servicePlayer')});
 opts.push({label:fill77(T77.elPause,{},p),hint:T77.elPauseHint+(cur.mode==='pause'?' · выбрано':''),fn:()=>set('pause')});
 if(typeof back==='function')opts.push({label:T77.back2,fn:back});
 show(fill77(T77.elTitle,{N:p.name}),fill77(T77.elText,{H:fin77(care.hours)}),opts);
}
// Пока программа только запланирована (виза, сборы), вы дома и уход ваш: прежняя проверка снимала его сразу при заявке.
if(typeof elderCareAvailable58==='function'){
 const base27577=elderCareAvailable58;
 elderCareAvailable58=function(p,...rest){
  const care=rest.length?rest[0]:p?.aging58?.care;
  try{
   if(p?.alive&&care?.mode==='self'&&care.status==='active'){
    const st=langStayOf27577();
    if(st&&st.status!=='away')return !!(s.age>=18&&!s.dead&&elderLocal58(p)&&(typeof travelActive52!=='function'||travelActive52()?.status!=='away'));
   }
  }catch(e){console.error(e);}
  return base27577.call(this,p,...rest);
 };
}
// Языковая программа: пока вы за границей, уход за родным идёт заменой на месяц (своя договорённость не трогается).
function langAway27577(){const t=(s.languageStays53?.trips||[]).find(t=>t.status==='away');return t||null;}
if(B27577.elderCareMonth58)elderCareMonth58=function(p,...rest){
 const a=p?.aging58,care=a?.care;
 if(!care||care.mode!=='self'||care.status!=='active'||!langAway27577())return B27577.elderCareMonth58.call(this,p,...rest);
 const cov=awayCover27577(p),lr=a.lastRequest,city=p.city18||cities[p.country]?.[0];
 let tmp=null;
 if(cov.mode==='relative')tmp={mode:'relative',helper:cov.helper.id,hours:care.hours,fee:care.fee,country:p.country,city,status:'active',until:tick77()+6,lastPaid:-1,away27577:true};
 else if(cov.mode==='servicePlayer'&&expenseAvailable231()+1e-6<localAmount16(elderCareFee58(p),p.country)){
  const st=langAway27577();
  if(st){st.miss27577??={};st.miss27577[p.id]=(st.miss27577[p.id]||0)+1;
   if(st.miss27577[p.id]===1&&typeof ageNote58==='function')ageNote58(p,T77.elMiss);}
 }
 else if(cov.mode==='servicePlayer')tmp={mode:'servicePlayer',helper:null,hours:care.hours,fee:elderCareFee58(p),country:p.country,city,status:'active',until:tick77()+6,lastPaid:-1,away27577:true};
 a.care=tmp;if(!tmp)a.lastRequest=tick77();
 try{return B27577.elderCareMonth58.call(this,p,...rest);}
 finally{a.care=care;if(!tmp)a.lastRequest=lr;}
};

// ======================= 5. Языковая программа: дети, няня, клубы =======================
// Взрослый, который живёт с вами (партнёр, родитель), остаётся с детьми сам (как family270 в поездке).
function homeAdult27577(){
 try{const P=partnerHome27577([]);if(P)return P;return typeof homeHelpers59==='function'?(homeHelpers59({party53:[]})||[]).find(p=>p.age>=18)||null:null;}catch(e){return null;}
}
function langKidsCover27577(months,stay=null){
 const home=homeAdult27577();
 if(home)return home===currentPartner()?{who:'partner',p:home}:{who:home.id,p:home};
 const k=stay?.kids27577||s.trips27577?.kids;
 if(!k)return null;
 if(k.who==='nanny')return {who:'nanny'};
 const h=living(k.who);
 if(!h||!kidsHelpers27577().includes(h))return null;
 if(!stay?.kids27577&&fin77(k.max)<months)return null;
 return {who:h.id,p:h};
}
// Ответ родни заранее: близость, длина программы, выручал ли недавно (h2752 — не меняется от нажатий).
function kidsAnswer27577(h,months){
 const trust=fin77(h.inner?.trust??h.bond??0),strain=fin77(h.inner?.strain);
 const old=['Мать','Отец','Бабушка','Дедушка'].includes(h.role)?.15:0,again=(s.trips27577?.helped?.[h.id]||[]).filter(t=>t>tick77()-24).length;
 const p=Math.max(.03,Math.min(.95,.25+(trust-40)*.012-strain*.006-(months-1)*.09-again*away27577.helperAgain+old));
 const ok=h2752('kids27577|'+h.id+'|'+Math.floor(tick77()/6))<p;
 return {ok,why:ok?'':again?T77.kNoAgain:months>=3&&p>.2?T77.kNoBusy:T77.kNoTrust};
}
// Выбор «С кем останутся дети» — один источник: s.trips27577.kids и запланированная (ещё не уехавшая) программа.
function setKids27577(k){
 st77().kids=k;
 const t=langStayOf27577();
 if(t&&t.status!=='away')t.kids27577={who:k.who};
 save();
}
function langNannyFee27577(){return Math.round(nannyFee54(away27577.nannyHours)*100)/100;}
// Кого можно попросить остаться с детьми: взрослые рядом с доверием от 40 (helpers86), кроме тех, кому самим нужна помощь.
function kidsHelpers27577(){return (typeof helpers86==='function'?helpers86({party53:[]}):[]).filter(h=>!(h.aging58?.need>0)&&h.age<80);}
function kidsLangMenu27577(back){
 const helpers=kidsHelpers27577(),opts=[];
 for(const h of helpers){
  const ans=[1,3,6].map(m=>[m,kidsAnswer27577(h,m)]),max=ans.filter(([m,a])=>a.ok).reduce((n,[m])=>Math.max(n,m),0);
  const no=ans.find(([m,a])=>!a.ok);
  opts.push({label:fill77(T77.kAsk,{N:h.name}),hint:roleOf77(h)+' · '+(max?T77.kYes+(max<6?' на '+max+' мес.':''):fill77(T77.kNo,{W:no?.[1].why||T77.kNoTrust})),
   disabled:!max,why:!max?fill77(T77.kNo,{W:no?.[1].why||T77.kNoTrust}):'',fn:()=>{setKids27577({who:h.id,max,t:tick77()});if(typeof back==='function')back();}});
 }
 opts.push({label:fill77(T77.kNanny,{M:money(langNannyFee27577())}),hint:fill77(T77.kNannyHint,{H:away27577.nannyHours}),fn:()=>{setKids27577({who:'nanny',max:6,t:tick77()});if(typeof back==='function')back();}});
 if(typeof back==='function')opts.push({label:T77.back2,fn:back});
 show(T77.kTitle,fill77(T77.kText,{M:'1, 3 или 6 месяцев'}),opts);
}
function kidsLangLabel27577(){
 const c=langKidsCover27577(1);
 return fill77(T77.kOpt,{W:!c?T77.kOptNone:c.who==='partner'?T77.kidsPartner:c.who==='nanny'?T77.kidsNanny:c.p.name});
}
if(B27577.languageStayWhy53)languageStayWhy53=function(country,months,...rest){
 const why=B27577.languageStayWhy53.call(this,country,months,...rest);
 try{
  if(Array.isArray(why)&&s.age>=18&&!s.dead&&kids77().length){
   const kc=langKidsCover27577(months);
   if(!kc)why.push(T77.kWhy);
   else if(kc.who==='nanny'&&expenseAvailable231()<languageStayPrice53(country,months)+c().cost*.002+langNannyFee27577())why.push(T77.kNannyMoney);
  }
 }catch(e){console.error(e);}
 return why;
};
if(B27577.applyLanguageStay53)applyLanguageStay53=function(country,months,...rest){
 const ok=B27577.applyLanguageStay53.call(this,country,months,...rest);
 try{
  if(ok){const t=(s.languageStays53?.trips||[]).at(-1),c=kids77().length?langKidsCover27577(months):null;if(t&&c){t.kids27577={who:c.who};save();}}
 }catch(e){console.error(e);}
 return ok;
};
if(B27577.languageStayMenu53)languageStayMenu53=function(...args){
 if(!s||s.dead||s.age<18)return B27577.languageStayMenu53.apply(this,args);
 const old=show;let done=false;
 show=function(title,text,opts=[],...more){
  if(!done&&title==='Курсы в стране языка'){done=true;show=old;
   try{
    const add=[];
    if(kids77().length&&!langAway27577())add.push({label:kidsLangLabel27577(),hint:homeAdult27577()?T77.kHome:'',fn:()=>kidsLangMenu27577(()=>languageStayMenu53())});
    for(const p of selfCare27577())add.push({label:fill77(T77.elOpt,{N:p.name}),hint:elderNow27577(p),fn:()=>elderAwayMenu27577(p.id,()=>languageStayMenu53())});
    opts=[...(opts||[]),...add];
   }catch(e){console.error(e);}
  }
  return old.call(this,title,text,opts,...more);
 };
 try{return B27577.languageStayMenu53.apply(this,args);}finally{if(!done)show=old;}
};
function clubBackOk27577(m){
 return m.status==='paused'&&m.blocked===LANG_BLOCK27577&&clubLocal19(m)&&clubLanguage19(m)&&(typeof clubAge23!=='function'||clubAge23(m.type))&&
  (typeof clubParticipation245!=='function'||clubParticipation245(m));
}
// Клубы, поставленные программой на паузу, идут снова (только местные и по языку, как changeClub19).
function clubsBack27577(){
 const out=[];
 for(const m of s.clubs19?.memberships||[])if(clubBackOk27577(m)){m.status='active';m.blocked=null;m.back27577=tick77();out.push(clubsCatalog19[m.type]?.name||m.type);}
 return out;
}
// Когда клубы пойдут снова: месяц возвращения (или — у старых сохранений — ближайший месяц). Взнос — со следующего.
function next27577(){return fin77(s.languageStays53?.last??-1)+1;}
function clubsBackAt27577(){
 const t=(s.languageStays53?.trips||[]).find(t=>['visa','ready','away'].includes(t.status));
 if(!t)return next27577();
 const span=langSpan27577(t);return span?Math.max(span.end,next27577()):Infinity;
}
// Месяцы программы: [начало, конец) — по статусу (готова — отъезд в месяц ответа, если виза будет).
function langSpan27577(t){
 if(!t)return null;
 if(t.status==='away')return {start:t.departed,end:t.ends};
 if(t.status==='ready'||t.status==='visa'&&fin77(t.roll)<.88){const R=Math.max(fin77(t.review),next27577());return {start:R,end:R+fin77(t.months)};}
 return null;
}
function langStayOf27577(){return (s.languageStays53?.trips||[]).find(t=>['visa','ready','away'].includes(t.status))||null;}
// Свои деньги, пока идёт программа: няня (месяцы программы) и помощник по уходу (месяцы, когда вы там в начале месяца).
function langDue27577(T){
 const t=langStayOf27577(),sp=langSpan27577(t),out=[];
 if(!sp)return out;
 const nanny=(t.kids27577?.who==='nanny')&&kids77().length;
 if(nanny&&T>=sp.start&&T<sp.end)out.push({key:'nanny-lang',v:langNannyFee27577(),label:T77.nannyLang});
 if(T>sp.start&&T<=sp.end)for(const p of selfCare27577()){const c=awayCover27577(p);if(c.mode==='servicePlayer')out.push({key:'elder-lang:'+p.id,v:c.fee,label:T77.elderLine});}
 return out.filter(x=>x.v>=.5);
}
if(B27577.languageStayMonth53)languageStayMonth53=function(...args){
 const z=s.languageStays53,fresh=!z||z.last<tick77();
 const t0=fresh?langStayOf27577():null,was=t0?.status;
 // Перед отъездом: дети младше 12 без присмотра — программа отменяется (как при смене работы или бюджета).
 try{
  if(fresh&&t0&&['visa','ready'].includes(t0.status)&&tick77()>=t0.review&&kids77().length&&!s.dead){
   const c=langKidsCover27577(t0.months,t0)||(!t0.kids27577&&langKidsCover27577(t0.months));
   const visaNo=t0.status==='visa'&&fin77(t0.roll)>=.88;
   if(c&&c.who==='nanny'&&!visaNo&&expenseAvailable231()+1e-6<fin77(t0.fee)+langNannyFee27577()){
    t0.status='cancelled';t0.ended=tick77();t0.reason27577='money';
    log('Языковая поездка отменена',T77.kNannyMoney+'. Стоимость программы не списана.','Учёба');
   }else if(!c&&!visaNo){
    const who=t0.kids27577?.who&&living(t0.kids27577.who);
    t0.status='cancelled';t0.ended=tick77();t0.reason27577='kids';
    log('Языковая поездка отменена',(who?fill77(T77.kGone,{N:who.name}):T77.kWhy)+'. Стоимость программы не списана.','Учёба');
   }else if(c&&!t0.kids27577)t0.kids27577={who:c.who};
  }
 }catch(e){console.error(e);}
 const head=s.log?.[0];
 const r=B27577.languageStayMonth53.apply(this,args);
 try{
  if(fresh&&!s.dead){
   const t=t0;
   // Няня — каждый месяц программы; нечем платить — возвращение домой.
   if(t&&t.status==='away'&&t.kids27577?.who==='nanny'&&kids77().length&&t.nanny27577!==tick77()){
    t.nanny27577=tick77();
    if(!payExpense23(langNannyFee27577(),T77.nannyLang,t.id+':nanny:'+tick77())){
     t.nannyFail27577=tick77();
     cancelLanguageStay53(t.id);
    }
   }
   if(t&&was==='away'&&t.status==='returned'&&t.ended===tick77()&&t.done27577==null)langReturn27577(t,head);
   else if(t&&['visa','ready'].includes(was)&&t.status==='away'&&t.departed===tick77())langLeave27577(t);
   // Старые сохранения: программа давно закончилась, а клубы так и стоят на паузе.
   if(!langStayOf27577()&&!s.trips27577?.clubsOld&&(s.clubs19?.memberships||[]).some(m=>m.status==='paused'&&m.blocked===LANG_BLOCK27577)){
    st77().clubsOld=tick77();
    const list=clubsBack27577();
    if(list.length)log('Возвращение в клуб',list.join(', ')+': языковая программа закончилась, занятия снова идут. Взносы — со следующего месяца.','Хобби');
   }
  }
 }catch(e){console.error(e);}
 return r;
};
// Отъезд на программу: снимок того, кто остаётся дома (по нему — последствия при возвращении).
function langLeave27577(t){
 const c=t.kids27577;
 t.home27577={kids:kids77().map(k=>[k.id,!c?null:c.who==='partner'||c.who==='nanny'?c.who:c.who]),
  elders:selfCare27577().map(p=>{const v=awayCover27577(p);return [p.id,v.mode,v.helper?.id||null];})};
}
function langReturn27577(t,head){
 t.done27577=tick77();
 const days=Math.max(1,fin77(t.ended)-fin77(t.departed))*30;
 let extra='';
 if(t.home27577)extra+=applyAway27577(planFromSnap27577(t.home27577,days,t.miss27577),countries[t.country]?.name||'');
 const list=clubsBack27577();
 if(list.length)extra+=fill77(T77.clubBack,{L:list.join(', ')});
 if(t.nannyFail27577===tick77())extra=' '+T77.kNannyPay+'.'+extra;
 const e=recent77(head,/^(Возвращение с языковых курсов|Языковая программа завершена)$/);
 if(extra&&e)e.text=String(e.text||'').replace(/\s*$/,'')+extra;
 else if(extra&&list.length)log('Возвращение в клуб',list.join(', ')+': занятия снова идут. Взносы — со следующего месяца.','Хобби');
}
if(B27577.cancelLanguageStay53)cancelLanguageStay53=function(id,...rest){
 const t=(s.languageStays53?.trips||[]).find(x=>x.id===id),was=t?.status,head=s.log?.[0];
 const ok=B27577.cancelLanguageStay53.call(this,id,...rest);
 try{if(ok&&t&&was==='away'&&t.status==='returned'&&t.done27577==null)langReturn27577(t,head);}catch(e){console.error(e);}
 return ok;
};

// ======================= 2. Кто платит (поездка с другими) =======================
function isMine27577(m){m=String(m||'');return m==='even27577'||m.startsWith('ask27577:');}
function adults27577(d){return ['player',...(typeof partyIds53==='function'?partyIds53(d):[]).filter(id=>living(id)?.age>=18)];}
// Доли по способу: «поровну» — сама поездка делится на взрослых (уход и машина — ваши, как и раньше), «попросить» — всё
// платит он. Строки (кто едет и сколько стоит) не меняются — только кто платит.
function payShape27577(d,q){
 if(!q||!d||!isMine27577(d.pay53)||!Array.isArray(q.rows))return q;
 const R=q.rows.reduce((n,r)=>n+fin77(r.amount),0),extra=fin77(q.extra57),mode=String(d.pay53);
 if(mode==='even27577'){
  const ad=adults27577(d),share=Math.round(R/ad.length),charges={};
  for(const id of ad)if(id!=='player')charges[id]=share;
  charges.player=R-share*(ad.length-1)+extra;
  q.charges=charges;q.even27577=share;
 }else{
  const id=mode.slice(9);
  for(const r of q.rows)r.payer=id;
  q.charges={[id]:R,player:extra};
 }
 q.player=q.charges.player||0;
 return q;
}
if(B27577.groupQuote53)groupQuote53=function(d,...rest){return payShape27577(d,B27577.groupQuote53.call(this,d,...rest));};
if(B27577.quoteJourney57)quoteJourney57=function(d,...rest){return payShape27577(d,B27577.quoteJourney57.call(this,d,...rest));};
// Ответ человека: деньги, близость, напряжение и то, что зовёте вы (h2752: по человеку, способу, поездке и полугодию).
function payAnswer27577(p,mode,amount,d){
 if(!p)return {ok:false,why:''};
 const avail=parentAvailable17(p);
 if(avail+1e-6<amount)return {ok:false,why:fill77(T77.payNoMoney,{N:p.name})};
 const trust=fin77(p.inner?.trust??p.bond??50),strain=fin77(p.inner?.strain),P=currentPartner(),mate=P&&P.id===p.id,old=['Мать','Отец','Бабушка','Дедушка'].includes(p.role);
 let prob;
 if(mode==='even')prob=.45+(trust-40)*.012-strain*.006+(mate?.25:0);
 else prob=.08+(trust-50)*.012-strain*.008-Math.min(1,amount/Math.max(1,avail))*.4+(old?.25:mate?.15:0);
 prob=Math.max(.03,Math.min(.95,prob));
 const ok=h2752('pay27577|'+p.id+'|'+mode+'|'+d.city+'|'+d.days+'|'+Math.floor(tick77()/6))<prob;
 return ok?{ok:true,why:fill77(T77.payYes,{N:p.name},p)}:{ok:false,why:fill77(T77.payWhyNo,{N:p.name},p)};
}
// Почему способ не проходит ('' — проходит): первый отказ.
function payWhy27577(d){
 const m=String(d?.pay53||'');
 if(!isMine27577(m)||d.editTrip57)return '';
 const q=groupQuote53(d);
 if(m==='even27577'){for(const id of adults27577(d))if(id!=='player'){const a=payAnswer27577(living(id),'even',fin77(q.charges[id]),d);if(!a.ok)return a.why;}return '';}
 const id=m.slice(9),p=living(id);
 if(!p||!partyIds53(d).includes(id)||p.age<18)return 'Выберите способ оплаты';
 const a=payAnswer27577(p,'ask',fin77(q.charges[id]),d);
 return a.ok?'':a.why;
}
if(B27577.groupStructureWhy53)groupStructureWhy53=function(d,quote=null,...rest){
 const mine=isMine27577(d?.pay53);
 const why=B27577.groupStructureWhy53.call(this,mine?{...d,pay53:'all'}:d,quote,...rest);
 if(mine&&!quote)try{const w=payWhy27577(d);if(w)why.push(w);}catch(e){console.error(e);}
 return [...new Set(why)];
};
if(B27577.tripFix272)tripFix272=function(w,ctx,...rest){
 const f=B27577.tripFix272.call(this,w,ctx,...rest);
 if(f)return f;
 try{
  const d=ctx?.d;
  if(ctx?.kind==='draft'&&d&&!d.invite53&&/: (не (согласен|согласна) так платить|не хватает денег)$/.test(w))return {label:'Кто платит',fn:()=>paymentMenu53(d)};
 }catch(e){console.error(e);}
 return f;
};
function payCands27577(d){
 const P=currentPartner();
 return partyIds53(d).map(living).filter(p=>p&&p.age>=18&&(P&&P.id===p.id||['Мать','Отец','Бабушка','Дедушка'].includes(p.role)));
}
if(B27577.paymentMenu53)paymentMenu53=function(d,...rest){
 if(!d||d.invite53||!Array.isArray(d.party53)||!d.party53.length)return B27577.paymentMenu53.call(this,d,...rest);
 const opts=[];
 try{
  const all=groupQuote53({...d,pay53:'all'});
  opts.push({label:T77.payAll,hint:fill77(T77.payAllHint,{M:money(all.player)}),fn:()=>travelDraftMenu52({...d,pay53:'all'})});
  const ad=adults27577(d);
  if(ad.length>1){
   const dd={...d,pay53:'even27577'},q=groupQuote53(dd),ans=ad.filter(id=>id!=='player').map(id=>payAnswer27577(living(id),'even',fin77(q.charges[id]),dd));
   const no=ans.find(a=>!a.ok);
   opts.push({label:fill77(T77.payEven,{M:money(q.even27577)}),hint:ans.map(a=>a.why).join('; '),disabled:!!no,why:no?.why||'',fn:()=>travelDraftMenu52(dd)});
  }
  const sp={...d,pay53:'split'},qs=groupQuote53(sp),short=typeof groupFundsWhy53==='function'?groupFundsWhy53(qs).filter(w=>!w.startsWith('Не хватает средств на ва')):[];
  opts.push({label:T77.paySplit,hint:Object.entries(qs.charges).filter(([,v])=>v>0).map(([id,v])=>payerLabel53(id)+' '+money(v)).join(', ')+(short.length?' · '+short.join('; '):''),fn:()=>travelDraftMenu52(sp)});
  for(const p of payCands27577(d)){
   const dd={...d,pay53:'ask27577:'+p.id},q=groupQuote53(dd),a=payAnswer27577(p,'ask',fin77(q.charges[p.id]),dd);
   opts.push({label:fill77(T77.payAsk,{N:p.name}),hint:fill77(T77.payAskHint,{M:money(q.charges[p.id])})+' · '+a.why,disabled:!a.ok,why:a.ok?'':a.why,fn:()=>travelDraftMenu52(dd)});
  }
 }catch(e){console.error(e);return B27577.paymentMenu53.call(this,d,...rest);}
 travelNav52(()=>show('Оплата поездки',T77.payText,opts),'Поездка · '+d.city,()=>travelDraftMenu52(d));
};
// Черновик поездки: строка «Оплата» по способу, «Дома, пока вас нет» и «Уход, пока вас нет · Имя».
if(B27577.travelDraftMenu52)travelDraftMenu52=function(d,...rest){
 if(!d||d.invite53||d.stayHome86||!s||s.dead)return B27577.travelDraftMenu52.call(this,d,...rest);
 let home='';const elders=s.age>=18?selfCare27577():[];
 try{const dd=typeof extraTravel86==='function'?extraTravel86(d):d,party=typeof partyIds53==='function'?partyIds53(dd):[];home=homeText27577(awayPlan27577({days:dd.days,party,kids:tripKids27577(dd),cover:k=>kidCover27577(dd,k)}));}catch(e){console.error(e);}
 const old=show;let done=false;
 show=function(title,text,opts=[],...more){
  if(!done){done=true;show=old;
   try{
    const m=String(d.pay53||'');
    if(isMine27577(m)&&nextDetail20?.sections)for(const sec of nextDetail20.sections)for(const row of sec.rows||[])if(row.label==='Оплата')row.value=m==='even27577'?T77.payRowEven:fill77(T77.payRowAsk,{N:living(m.slice(9))?.name||''});
    for(const p of elders)opts=[...(opts||[]),{label:fill77(T77.elOpt,{N:p.name}),hint:elderNow27577(p),fn:()=>elderAwayMenu27577(p.id,()=>travelDraftMenu52(d))}];
    if(typeof nextCard273!=='undefined'&&nextCard273&&typeof nextCard273.build==='function'&&(home||elders.length)){
     const b=nextCard273.build,labels=elders.map(p=>fill77(T77.elOpt,{N:p.name}));
     nextCard273={...nextCard273,build:(...x)=>{const c=b(...x)||{};if(home)c.rows=[...(c.rows||[]),{label:T77.homeRow,value:home}];if(labels.length)c.settings=[...(c.settings||[]),...labels];return c;}};
    }
   }catch(e){console.error(e);}
  }
  return old.call(this,title,text,opts,...more);
 };
 try{return B27577.travelDraftMenu52.call(this,d,...rest);}finally{if(!done)show=old;}
};

// ======================= прогноз = факт =======================
// Отложенная поездка (hold57) или та, чей план дороги и ухода не сходится, в свой месяц не уедет — её строк нет, пока
// она не уедет (familyReviewHold270 сдвигает отъезд на месяц, когда причина отпала).
function held27577(t){
 if(t.hold57)return true;
 try{return typeof journeyWhy57==='function'&&typeof tripDraft57==='function'&&journeyWhy57(tripDraft57(t)).length>0;}catch(e){return false;}
}
// Няня на время поездки (family270): оплата при отъезде — строка на месяц отъезда.
function sitterDue27577(t){
 if(!t||t.sitterPaid270||t.stayHome86||typeof familySitterFee270!=='function')return 0;
 try{return fin77(familySitterFee270(tripDraft57(t)));}catch(e){return 0;}
}
function due27577(T){
 const out=[];
 for(const t of s.travel52?.trips||[])if(['planned','requested','approved'].includes(t.status)&&t.departure===T&&!held27577(t)){
  for(const x of tripDue27577(t))out.push({...x,id:'trip27577:'+t.id+':'+x.key});
  const v=sitterDue27577(t);if(v>=.5)out.push({key:'sitter',v,label:T77.nannyLine,id:'sitter270:'+t.id});
 }
 for(const x of langDue27577(T))out.push({...x,id:'lang27577:'+x.key});
 return out;
}
function dueSum27577(T=tick77()){return due27577(T).reduce((n,x)=>n+x.v,0);}
// Клубы после языковой программы: в месяцы после возвращения взнос снова идёт.
function clubsDue27577(T=tick77()){
 if(T<=clubsBackAt27577())return 0;
 if(!langStayOf27577()&&s.trips27577?.clubsOld)return 0;
 return (s.clubs19?.memberships||[]).filter(clubBackOk27577).reduce((n,m)=>n+clubFee19(m),0);
}
if(B27577.lines27514)lines27514=function(...args){
 const L=B27577.lines27514.apply(this,args);
 try{
  if(L&&!L.minor&&Array.isArray(L.out)&&s.age>=18&&!s.dead){
   for(const x of due27577(tick77()))L.out.push({id:x.id,label:x.label,v:x.v,note:x.p?x.p.name:''});
   const cl=clubsDue27577(tick77());
   if(cl>0){const row=L.out.find(l=>l.id==='clubs');if(row)row.v=fin77(row.v)+cl;else L.out.push({id:'clubs',label:'Клубы',v:cl});}
  }
 }catch(e){console.error(e);}
 return L;
};
if(B27577.monthlyBudget)monthlyBudget=function(...args){
 const b=B27577.monthlyBudget.apply(this,args);
 try{
  if(b&&s&&s.age>=18&&!s.dead&&typeof at27514==='function'){
   const v=at27514(1,()=>dueSum27577(tick77())+clubsDue27577(tick77()));
   if(v>0){b.cost+=v;b.free-=v;b.trips27577=v;}
  }
 }catch(e){console.error(e);}
 return b;
};

// ======================= 6. «Ожидают ответа»: программу отменят из-за присмотра =======================
// Запланированная программа уезжает в течение двух месяцев, дети младше 12 остаются, а присмотра нет — пункт заранее
// (иначе к отъезду её просто отменят). Только чтение; открывает «С кем останутся дети». Класс — noticeClass277.lang27577.
function langNotice27577(){
 try{
  const t=langStayOf27577();
  if(!t||t.status==='away'||s.dead||s.age<18||fin77(t.review)-tick77()>2)return null;
  if(t.status==='visa'&&fin77(t.roll)>=.88)return null;
  if(!kids77().length||langKidsCover27577(t.months,t))return null;
  return t;
 }catch(e){return null;}
}
for(const k of ['decisionItems24','decisionRecord24','decisionActive24','openDecision24'])B27577[k]=typeof window[k]==='function'?window[k]:null;
if(B27577.decisionItems24)decisionItems24=function(...args){
 const list=B27577.decisionItems24.apply(this,args);
 try{
  const t=langNotice27577();
  if(!Array.isArray(list)||!t)return list;
  const ref={kind:'lang27577',id:t.id};
  if(typeof snoozed270==='function'&&snoozed270(ref,t))return list;
  const item={ref,q:t,title:T77.lnTitle,note:T77.lnNote,expires:t.review};
  const i=list.findIndex(x=>x?.ref?.kind==='thought2771');
  return i>=0?[...list.slice(0,i),item,...list.slice(i)]:[...list,item];
 }catch(e){console.error(e);return list;}
};
if(B27577.decisionRecord24)decisionRecord24=function(ref,...a){return ref?.kind==='lang27577'?langNotice27577():B27577.decisionRecord24.call(this,ref,...a);};
if(B27577.decisionActive24)decisionActive24=function(ref,...a){return ref?.kind==='lang27577'?!!langNotice27577():B27577.decisionActive24.call(this,ref,...a);};
if(B27577.openDecision24)openDecision24=function(kind,id,...a){return kind==='lang27577'?kidsLangMenu27577(()=>languageStayMenu53()):B27577.openDecision24.call(this,kind,id,...a);};
