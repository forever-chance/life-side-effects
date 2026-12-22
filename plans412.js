'use strict';
// 412 «Свои планы II». Числа и слова — plans412-data.js. Продолжение 385 (plans385.js: оттуда — free385, quiet385,
// cashStart385, dIn385, weekFits385, lastProf385; их окна недели и тосты молчат, пока идёт свой шаг).
//
// На «Самостоятельности» (325) «немного» и «заметно» герой сам идёт к своим целям 296 и мечтам (мысль вернулась три
// раза) тех видов, которых 385 не умеет, — прежними функциями кнопок, с их проверками и числами:
//  • поездка (цель или мечта travel: travel, adventure2772, climate2772) — bookTravel52 по стране (уход за питомцами —
//    journeyDraft57, зоогостиница, 275.59), оплата при отъезде, как у вас; «немного» — недорогая, «заметно» — по запасу;
//  • занятие (hobby, curious2772) — клуб по увлечению joinClub19 (взнос со следующего месяца, неделя 276);
//  • язык страны (language) — languageTask16: «немного» — бесплатная практика, «заметно» — курс (предоплата 275.73);
//  • снова питомец (pet) — completePet38: «немного» — у прежних хозяев (бесплатно), «заметно» — из приюта; предел дома
//    275.46, партнёр против (petView291 forbid/quarrel) — нельзя;
//  • «год без сигарет/алкоголя» (мечта quit) — режим привычки habits78: «немного» — «Сократить», «заметно» — «Пауза»;
//  • «чаще видеться» (цель see342) — дело «Чаще видеться» с этим человеком (assign('visit'), бесплатно в своей стране);
//  • работа (только «заметно») — практика или курс-обновление навыка 318, если без него не берут (need318: тот же выбор);
//  • ребёнок (kids) — «Предложить год подготовки» партнёру (kidsAsk323, его ответ — h2752), без зачатия.
// Каждый шаг — план (пункт «Ожидают ответа» «Свой план · …» с «Отменить план»), запись «Вы решили сами · …» в месяц
// решения; в месяц шага — приписка к записи, которую написала прежняя функция (408: одна запись), иначе своя короткая.
// Прогноз 27514 = факт: шаги с деньгами — план через полгода (plans412Cfg.lead), цена — строкой «Свой план · …» в месяц
// траты по деньгам к началу месяца (те же проверки, что у шага); после шага — его взнос (клуб, питомец) или экономия
// (привычка) с месяца после шага, поездка — оплата в месяц отъезда.
// Ничего: при «нет», если вы отменили план или то, что сделал герой (клуб, пауза, поездка) — again месяцев, в отъезде,
// на службе, под стражей, при болезни и лечении, при окне о том же.
// Состояние s.plans412 заводят только месяц и кнопка «Отменить план»; отрисовка, окно и прогноз не пишут; случайные
// числа игры не тратятся (h2752; прежний Math.random — под quiet385); продолжение 274 снимает s.plans412.
// Под navigator.webdriver без window.__plans412On всё выключено.
const B412={};
for(const k of ['autonomousMonth','transformLife274','lines27514','forecast27514','decisionItems24','decisionRecord24','decisionActive24',
 'openDecision24','dismissKind59','topic270','autoMenu325'])B412[k]=typeof window[k]==='function'?window[k]:null;
const C412=plans412Cfg,T412=plans412T;
const Z412={fcH:null,fcT:null};

// ---------- помощники ----------
function wd412(){try{return !!navigator.webdriver;}catch(e){return false;}}
function on412(){
 if(!s||s.dead||!s.clock)return false;
 try{if(wd412()&&!window.__plans412On)return false;}catch(e){}
 return true;
}
function h412(k){return typeof h2752==='function'?h2752('412|'+k):.5;}
function t412(){return s?.clock?.ticks??0;}
function fin412(v,d=0){v=Number(v);return Number.isFinite(v)?v:d;}
function ago412(v){return v==null||!Number.isFinite(Number(v))?Infinity:t412()-Number(v);}
function lvl412(){try{return typeof lvl325==='function'?lvl325():'off';}catch(e){return 'off';}}
function lvOk412(k){return (C412.levels[k]||[]).includes(lvl412());}
function much412(){return lvl412()==='much';}
function fill412(t,o={}){
 const f=s?.gender==='f';
 return String(t??'').replace(/\[([^\[\]|]*)\|([^\[\]]*)\]/g,(m,a,b)=>f?b:a).replace(/\{([A-Z])\}/g,(m,k)=>o[k]??'');
}
function mc412(){try{return Math.max(1,c().cost/12);}catch(e){return 1;}}
function cash412(){return typeof cashStart385==='function'?cashStart385():fin412(s.cash);}
function free412(t=t412()){return typeof free385==='function'?free385(t):'';}
function dIn412(t){return typeof dIn385==='function'?dIn385(t):'';}
function week412(h,area){return typeof weekFits385==='function'?weekFits385(h,area):true;}
function adult412(){return fin412(s?.age)>=18;}
function ctx412(fn){
 const on=typeof ctx277!=='undefined'&&Array.isArray(ctx277);
 if(on)ctx277.push('plans412');
 try{return fn();}finally{if(on){const i=ctx277.lastIndexOf('plans412');if(i>=0)ctx277.splice(i,1);}}
}
function log412(title,text){const head=s.log?.[0];ctx412(()=>log(title,text,'Решение'));return s.log?.[0]!==head;}
function rd412(){return s?.plans412||null;}
function st412(){
 const z=s.plans412??={v:412,t0:t412(),n:{},ok:{},no:{},plan:null,last:null,lastSee:null,lastTrip:null,made:{},hist:[],y:null};
 z.n??={};z.ok??={};z.no??={};z.made??={};z.hist??=[];
 return z;
}
function hist412(z,e){z.hist.push(e);if(z.hist.length>C412.keepHist)z.hist.splice(0,z.hist.length-C412.keepHist);}
function trait412(k){try{return typeof trait2772==='function'?fin412(trait2772(s,k),1):1;}catch(e){return 1;}}
function axes412(){
 try{if(typeof heroAxes383==='function'&&s.view383&&!(wd412()&&!window.__view383On))return heroAxes383()||{};}catch(e){}
 return {};
}
// Черты и взгляды: множитель шанса и самая сильная причина (ключ T412.why).
function mul412(k){
 const M=C412.mul[k]||{};let m=1,top=null,best=1.05;
 for(const tk of M.traits||[]){const v=trait412(tk);m*=v;if(v>best){best=v;top=M.why?.[tk]||null;}}
 const ax=axes412();
 for(const [a,q] of Object.entries(M.axes||{})){const v=1+q*fin412(ax[a]);m*=Math.max(.5,v);if(v>best){best=v;top=M.why?.[a]||top;}}
 return {m,top};
}
function why412(w,top){const a=w==='goal'?T412.why.goal:T412.why.pat;return top&&T412.why[top]?a+' '+T412.why[top]:a;}

// ---------- повод: цель или мечта 296 ----------
function g412(){return s?.goals296||null;}
function goalOf412(kind,ok=()=>true){return (g412()?.list||[]).find(x=>x&&x.status==='active'&&x.kind===kind&&ok(x))||null;}
function pat412(key){const p=g412()?.pats?.[key];return p?p:null;}
// 'goal' | 'pat' | null
function want412(k,c={}){
 const lang=c.lang,hb=c.habit,pid=c.pid;
 switch(k){
  case 'travel':return goalOf412('travel')?'goal':pat412('travel')?'pat':null;
  case 'hobby':return goalOf412('hobby')?'goal':pat412('hobby')?'pat':null;
  case 'language':return goalOf412('language',x=>x.ctx?.lang===lang)?'goal':pat412('language:'+lang)?'pat':null;
  case 'pet':return goalOf412('pet')?'goal':pat412('pet')?'pat':null;
  // «Год без» как цель уже ставит паузу сам (setGoal296); свой план — только у мечты.
  case 'quit':return !goalOf412('quit',x=>x.ctx?.habit===hb)&&pat412('quit:'+hb)?'pat':null;
  case 'see':return goalOf412('see342',x=>x.ctx?.pid===pid)?'goal':null;
  case 'work':return goalOf412('work')?'goal':pat412('work')?'pat':null;
  case 'kids':return goalOf412('kids')?'goal':pat412('kids')?'pat':null;
 }
 return null;
}
function quitX412(x){return T412.quitX[x.mode==='pause'?'pause':'limit']?.[x.habit==='drink'?'drink':'smoke']||'';}
function whatOf412(pl){
 if(pl.k==='quit')return pl.x.habit==='drink'?T412.what.quitDrink:T412.what.quitSmoke;
 return fill412(T412.what[pl.k]||pl.k,{N:pl.x?.name||''});
}

// ---------- кандидаты в план (только чтение) ----------
function langOf412(){try{return country16[s.country]?.[0]||null;}catch(e){return null;}}
function clubOn412(){return (s.clubs19?.memberships||[]).some(m=>m&&m.status==='active');}
function petsMine412(){return (s.pets||[]).filter(p=>p&&p.alive!==false&&(typeof familyPetMine270!=='function'||familyPetMine270(p)));}
function costAt412(lead,fn){
 try{if(lead>0&&typeof at27514==='function'&&Z412.fcT==null&&(typeof Z385==='undefined'||Z385.fcT==null))return at27514(lead,fn);}catch(e){}
 return fn();
}
// Поездка: черновик с планом ухода за питомцами (зоогостиница; на один день — дома), без id16 — только чтение.
function petPlans412(days){
 const L=typeof livePets57==='function'?livePets57():[];
 return L.map(p=>({pet:p.id,mode:days===1?'home':'hotel',helper:null,agreement:null}));
}
function draft412(x){return {country:x.cc,city:x.city,days:x.days,comfort:x.comfort,companion:null,journey57:{id:x.jid,route:'public',car:null,pets:petPlans412(x.days)}};}
const MONEY412=/не хватает доступных средств|Не хватает средств/;
// Только чтение для чужих проверок, которые заводят состояние (travelWhy52 → travelLeave52, company18, languageStays53;
// id16 сдвигает path16().serial): всё новое убирается, Math.random — свой поток.
function pure412(key,fn){
 const keys=new Set(Object.keys(s)),tr=s.travel52,lk=tr&&tr.leave?new Set(Object.keys(tr.leave)):null,j=s.job;
 const co=!!j&&Object.prototype.hasOwnProperty.call(j,'company18'),x=s.path16,ser=x?x.serial:undefined;
 const keep=Math.random;let a=(Math.floor(h412('pure|'+key)*4294967296)^0x412)>>>0;
 Math.random=function(){a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return((t^(t>>>14))>>>0)/4294967296;};
 try{return fn();}finally{
  Math.random=keep;
  for(const k of Object.keys(s))if(!keys.has(k))delete s[k];
  if(tr&&tr.leave&&lk)for(const k of Object.keys(tr.leave))if(!lk.has(k))delete tr.leave[k];
  if(j&&!co&&Object.prototype.hasOwnProperty.call(j,'company18'))delete j.company18;
  if(x&&ser!==undefined)x.serial=ser;
 }
}
function travelWhy412(d){
 try{return pure412('tw|'+d.city,()=>typeof travelWhy52==='function'?travelWhy52(d):[]).filter(w=>!MONEY412.test(String(w)));}catch(e){return ['?'];}
}
// Поездка понарошку (план до брони) — для доплат 275.77: помощник по уходу за родными и няня на время отъезда.
function fakeTrip412(x){return {...draft412(x),id:'trip412-'+x.jid,home:s.country,homeCity:residenceCity(),status:'planned',fee:fin412(x.fee)};}
function tripExtra412(t){
 try{return pure412('tx',()=>(typeof tripDue27577==='function'?tripDue27577(t).reduce((n,q)=>n+fin412(q.v),0):0)+(typeof sitterDue27577==='function'?fin412(sitterDue27577(t)):0));}catch(e){return 0;}
}
// Отпуск согласуют (как travelBeginMonth52 в месяц согласования) — по нынешним условиям, без company18() и travelLeave52().
function leaveOk412(days){
 try{
  const co=s.job?.company18,lv=co?s.travel52?.leave?.[co.id]:null;
  if(!co||!permission16(s.country,'work')||fin412(co.performance)<35)return false;
  return fin412(lv?.balance)+1e-6>=travelWorkDays52(days)*travelFraction52();
 }catch(e){return false;}
}
// Поездка уже есть (только чтение: travel52() заводит состояние).
function tripLive412(){return (s.travel52?.trips||[]).some(t=>t&&['planned','requested','approved','away'].includes(t.status));}
// Отъезд через месяц, а с работой и рабочими днями в поездке — через два (как departureMin86: по s.job).
function needLeave412(days){
 try{return !!(s.job&&typeof travelWorkDays52==='function'&&travelWorkDays52(days));}catch(e){return false;}
}
function travelCand412(z){
 if(!adult412()||fin412(s.age)<C412.travel.age||ago412(z.lastTrip)<C412.travel.tripGap)return null;
 if(tripLive412())return null;
 const w=want412('travel');if(!w)return null;
 const cc=s.country,home=residenceCity(),t=t412(),lv=much412()?'much':'some';
 let places=[];try{places=(typeof travelPlaces102==='function'?travelPlaces102(cc):cities[cc]||[]).filter(c=>c&&c!==home);}catch(e){places=[];}
 if(!places.length)return null;
 const city=places[Math.floor(h412('trip|'+t)*places.length)%places.length];
 const days=C412.travel.days[lv],comfort=C412.travel.comfort[lv];
 const x={cc,city,days,comfort,jid:'journey-plan412-'+t};
 const d=draft412(x);
 if(travelWhy412(d).length)return null;
 const lead=C412.lead.travel,fee=fin412(costAt412(lead,()=>travelQuote52(draft412(x))));
 if(!(fee>0))return null;
 const cash=cash412(),M=mc412(),all=fee+tripExtra412(fakeTrip412({...x,fee}));
 if(lv==='some'?(all>C412.travel.cheap*M||cash<all+C412.travel.keep.some*M):all>C412.travel.share*(cash-C412.travel.keep.much*M))return null;
 return {k:'travel',w,lead,x:{...x,fee,dl:needLeave412(days)?2:1}};
}
function clubTypes412(){
 if(typeof clubsCatalog19!=='object')return [];
 const mem=s.clubs19?.memberships||[];
 const L=Object.entries(clubsCatalog19).filter(([type,cfg])=>cfg&&cfg.hobby&&!cfg.language53&&type!=='language'
  &&(typeof clubAge23!=='function'||clubAge23(type))&&!mem.some(m=>m&&m.type===type&&m.status!=='left'&&(typeof clubLocal19!=='function'||clubLocal19(m))));
 return L.filter(([type])=>{
  try{const lang=typeof activityLanguage86==='function'?activityLanguage86(type):country16[s.country][0];return typeof clubLanguage19!=='function'||clubLanguage19({type,language:lang});}catch(e){return false;}
 }).map(([type,cfg])=>({type,cfg,i:fin412(s.hobbies?.[cfg.hobby]?.interest,-1)}))
  .sort((a,b)=>b.i-a.i||(h412('club|'+a.type+'|'+t412())-h412('club|'+b.type+'|'+t412())));
}
function hobbyCand412(){
 if(!adult412()||clubOn412())return null;
 try{if(typeof stayBusy53==='function'&&stayBusy53())return null;}catch(e){}
 const w=want412('hobby');if(!w)return null;
 const lv=much412()?'much':'some',M=mc412();
 for(const o of clubTypes412()){
  const fee=c().cost*o.cfg.fee;
  if(!week412(o.cfg.hours,'clubs'))continue;
  if(cash412()<fee+C412.hobby.keep[lv]*M)continue;
  return {k:'hobby',w,lead:C412.lead.hobby,x:{type:o.type,name:o.cfg.name}};
 }
 return null;
}
function langLive412(l){return (s.clock?.tasks||[]).some(t=>t&&t.kind==='pathLanguage'&&t.language===l&&!['completed','cancelled'].includes(t.state));}
function languageCand412(){
 if(!adult412())return null;
 const l=langOf412();if(!l||typeof languageLesson16!=='function'||typeof level16!=='function')return null;
 const w=want412('language',{lang:l});if(!w)return null;
 if(level16(l)>=3||langLive412(l))return null;
 const mode=much412()?'course':'practice',L=languageLesson16(mode);
 if(!week412(L.hours,'plans'))return null;
 if(mode==='course'&&cash412()<L.cost+C412.language.keep*mc412())return null;
 return {k:'language',w,lead:mode==='course'?C412.lead.language:C412.lead.languageFree,x:{lang:l,mode}};
}
function petKind412(){
 const dead=(s.pets||[]).filter(p=>p&&p.alive===false&&petKinds[p.kind]).sort((a,b)=>fin412(b.died2771,fin412(b.diedTick,0))-fin412(a.died2771,fin412(a.diedTick,0)));
 if(dead[0])return dead[0].kind;
 try{const v=prefs2772(s)?.pets;if(petKinds[v])return v;}catch(e){}
 return 'cat';
}
function petPrice412(kind,src){
 try{return typeof petSetupFraction98==='function'?petSetupFraction98({kind,source38:src}):src==='rehoming'?0:petKinds[kind].adopt;}catch(e){return 0;}
}
function petMonthly412(kind){try{return typeof petMonthly98==='function'?petMonthly98(kind):c().cost*petKinds[kind].monthly/12;}catch(e){return 0;}}
// Партнёр, с которым живёте, против этого вида животного (291) — нельзя; предел дома (275.46), часы, места (petReason38).
function petHours412(kind){try{return fin412(petKinds[kind].hours,2);}catch(e){return 2;}}
function petWhy412(kind,cost){
 if(!week412(petHours412(kind),'family'))return 'week'; // неделя — правилом окна «Неделя не сходится» (кнопка: окна нет — не помещается)
 try{const P=typeof currentPartner==='function'?currentPartner():null;if(P&&P.cohabit&&typeof petView291==='function'&&['forbid','quarrel'].includes(petView291(P,kind)))return 'partner';}catch(e){}
 try{if(typeof petCapReason46==='function'&&petCapReason46(kind))return 'full';}catch(e){}
 try{if(typeof petReason38==='function'){const r=typeof forceRun276==='function'?forceRun276(()=>petReason38(kind,cost)):petReason38(kind,cost);if(r)return /средств/.test(r)?'money':/врем/.test(r)?'week':'full';}}catch(e){return 'other';}
 return '';
}
function petCand412(){
 if(fin412(s.age)<C412.pet.age||petsMine412().length)return null;
 const w=want412('pet');if(!w)return null;
 const kind=petKind412(),src=much412()?'shelter':'rehoming',lv=much412()?'much':'some';
 const price=petPrice412(kind,src),cost=c().cost*price,M=mc412();
 if(petWhy412(kind,cost))return null;
 if(cash412()<cost+C412.pet.keep[lv]*M+2*petMonthly412(kind))return null;
 return {k:'pet',w,lead:C412.lead.pet,x:{kind,src,price}};
}
function habitNow412(k){try{return typeof habitNow296==='function'?habitNow296(k):false;}catch(e){return false;}}
function quitCand412(){
 if(!adult412())return null;
 for(const k of ['smoke','drink']){
  const h=s.habits78?.[k];
  if(!h||!(h.strength>0)||h.mode||!habitNow412(k))continue;
  const w=want412('quit',{habit:k});if(!w)continue;
  return {k:'quit',w,lead:C412.lead.quit,x:{habit:k,mode:much412()?'pause':'limit'}};
 }
 return null;
}
function seeOk412(p){
 if(!p||p.alive===false||p.country!==s.country||p.city18&&p.city18!==residenceCity())return false;
 try{if(typeof livesWith342==='function'&&livesWith342(p))return false;}catch(e){return false;}
 try{if(typeof busy278==='function'&&busy278(p,t412()))return false;}catch(e){}
 try{if(typeof jailed303==='function'&&jailed303(p))return false;}catch(e){}
 if((s.clock?.tasks||[]).some(q=>q&&!['completed','cancelled'].includes(q.state)&&(['visit','talk'].includes(q.kind)&&q.targetId===p.id||q.kind==='meeting53'&&q.person53===p.id)))return false;
 return true;
}
function seeCand412(z){
 if(!adult412()||ago412(z.lastSee)<C412.gapSee)return null;
 for(const g of (g412()?.list||[]).filter(x=>x&&x.status==='active'&&x.kind==='see342')){
  const p=typeof living==='function'?living(g.ctx?.pid):null;
  if(!seeOk412(p))continue;
  if(!week412(fin412(typeof duties!=='undefined'?duties.visit?.hours:3,3),'plans'))return null;
  return {k:'see',w:'goal',lead:C412.lead.see,x:{pid:p.id,name:p.name}};
 }
 return null;
}
// Навык профессии: требование «Профессиональная подготовка от N» у места в вашем городе и тот же выбор, что need318.
function workNeed412(pid){
 try{
  const p=typeof profession16==='function'?profession16(pid):null;if(!p||typeof fakeVac318!=='function'||typeof profSpec318!=='function')return null;
  const sp=profSpec318(pid);if(!sp)return null;
  // Мешает только навык (место «не нанимает» — не в счёт): иначе практика не поможет — нужен диплом, язык, допуск.
  const why=(jobEligibility16(fakeVac318(p))?.why||[]).filter(w=>!/^Работодатель не нанимает/.test(String(w)));
  const m=why.length===1?/^Профессиональная подготовка от (\d+)/.exec(String(why[0])):null;
  if(!m)return null;
  const need=+m[1];
  if(practiceTask318(sp)||refreshTask318(sp))return null;
  const R=refreshQuote318(sp,p.field),P=practiceQuote318(sp,p.field);
  if(!R.why&&R.after>=need&&R.after>P.after-.5)return {pid,sp,pf:p.field,mode:'refresh',need,hours:R.hours};
  if(P.why)return null;
  return {pid,sp,pf:p.field,mode:'practice',need,hours:P.hours};
 }catch(e){return null;}
}
function workProf412(){
 const g=goalOf412('work');
 return g?.ctx?.prof||s.job?.professionId||(typeof lastProf385==='function'?lastProf385():null);
}
function workCand412(){
 if(!adult412())return null;
 const w=want412('work');if(!w)return null;
 const pid=workProf412();if(!pid)return null;
 const n=workNeed412(pid);if(!n)return null;
 if(!week412(n.hours,'plans'))return null;
 if(n.mode==='refresh'){const fee=Math.round(c().cost*skills318Cfg.refresh.fee);if(cash412()<fee+C412.work.keep*mc412())return null;}
 const name=typeof specName318==='function'?specName318(n.sp):pid;
 return {k:'work',w,lead:n.mode==='refresh'?C412.lead.work:C412.lead.workFree,x:{...n,name}};
}
function kidsCand412(){
 if(!adult412()||typeof kidsWhy323!=='function'||typeof kidsAsk323!=='function')return null;
 const w=want412('kids');if(!w)return null;
 const P=typeof currentPartner==='function'?currentPartner():null;if(!P)return null;
 try{if(kidsWhy323(P))return null;}catch(e){return null;}
 return {k:'kids',w,lead:C412.lead.kids,x:{pid:P.id,name:P.name}};
}
const cands412={travel:travelCand412,hobby:hobbyCand412,language:languageCand412,pet:petCand412,quit:quitCand412,see:seeCand412,work:workCand412,kids:kidsCand412};

// ---------- цена и готовность плана ----------
// Разовая цена в месяц шага (то, что спишет сам шаг: курс языка, обустройство питомца, курс-обновление). Поездка
// платится при отъезде (tripLine412), клуб и питомец — каждый месяц после шага (monthly412).
function cost412(pl){
 if(!pl)return 0;
 try{
  if(pl.k==='language'&&pl.x.mode==='course')return languageLesson16('course').cost;
  if(pl.k==='pet')return c().cost*fin412(pl.x.price);
  if(pl.k==='work'&&pl.x.mode==='refresh')return Math.round(c().cost*skills318Cfg.refresh.fee);
 }catch(e){}
 return 0;
}
function monthly412(pl){
 try{
  if(pl.k==='hobby')return c().cost*clubsCatalog19[pl.x.type].fee;
  if(pl.k==='pet')return petMonthly412(pl.x.kind);
 }catch(e){}
 return 0;
}
// Повод ушёл — true (план тихо снимается).
function gone412(pl){
 if(!pl||!lvOk412(pl.k))return true;
 if(pl.cc&&pl.cc!==s.country)return true;
 if(!want412(pl.k,{lang:pl.x?.lang,habit:pl.x?.habit,pid:pl.x?.pid}))return true;
 switch(pl.k){
  case 'travel':return tripLive412();
  case 'hobby':return clubOn412();
  case 'language':return typeof level16!=='function'||level16(pl.x.lang)>=3||langLive412(pl.x.lang);
  case 'pet':return petsMine412().length>0;
  case 'quit':{const h=s.habits78?.[pl.x.habit];return !h||!(h.strength>0)||!!h.mode;}
  case 'see':{const p=typeof living==='function'?living(pl.x.pid):null;return !p||p.alive===false;}
  case 'work':{const n=workNeed412(pl.x.pid);return !n||n.sp!==pl.x.sp;}
  case 'kids':{const P=typeof currentPartner==='function'?currentPartner():null;return !P||P.id!==pl.x.pid;}
 }
 return false;
}
// '' — шаг пройдёт, иначе причина (ключ T412.fail). cash — деньги к началу месяца, t — тик шага.
function ready412(pl,cash,t=t412()){
 if(gone412(pl))return 'gone';
 const f=free412(t);if(f)return f;
 const M=mc412(),lv=much412()?'much':'some';
 switch(pl.k){
  case 'travel':{
   const fee=fin412(pl.x.fee)+tripExtra412(fakeTrip412(pl.x));
   if(cash<fee+C412.travel.keep[lv]*M)return 'money';
   return travelWhy412(draft412(pl.x)).length?'other':''; // отпускные дни, присмотр за детьми, болезнь, повтор согласования
  }
  case 'hobby':{
   const cfg=clubsCatalog19[pl.x.type];if(!cfg)return 'noPlace';
   if(cash<c().cost*cfg.fee+C412.hobby.keep[lv]*M)return 'money';
   return week412(cfg.hours,'clubs')?'':'week';
  }
  case 'language':{
   const L=languageLesson16(pl.x.mode);
   if(pl.x.mode==='course'&&cash<L.cost+C412.language.keep*M)return 'money';
   return week412(L.hours,'plans')?'':'week';
  }
  case 'pet':{
   const cost=cost412(pl);
   if(cash<cost+C412.pet.keep[lv]*M)return 'money';
   const w=petWhy412(pl.x.kind,0);return w==='money'?'':w;
  }
  case 'quit':return '';
  // Человек уехал, занят, встреча уже назначена или неделя не сходится — план тихо уходит (без «Не вышло»).
  case 'see':{const p=living(pl.x.pid);return seeOk412(p)&&week412(fin412(typeof duties!=='undefined'?duties.visit?.hours:3,3),'plans')?'':'gone';}
  case 'work':{
   if(pl.x.mode==='refresh'&&cash<cost412(pl)+C412.work.keep*M)return 'money';
   return week412(pl.x.hours,'plans')?'':'week';
  }
  case 'kids':{const P=living(pl.x.pid);try{return P&&!kidsWhy323(P)?'':'gone';}catch(e){return 'gone';}}
 }
 return 'other';
}
// Месяц шага с учётом отсрочки при болезни и отъезде (как exec412), если смотреть с тика t.
function effAt412(pl,t){
 let a=pl.at,sh=fin412(pl.sh);
 while(a<t&&sh<C412.shift){const f=free412(a);if(f!=='ill'&&f!=='away')break;a++;sh++;}
 return a;
}

// ---------- шаг ----------
function quiet412(key,fn){return typeof quiet385==='function'?quiet385('412|'+key,fn):fn();}
function nofit412(){return typeof Z385!=='undefined'&&Z385.nofit;}
function doTravel412(pl){
 const d=draft412(pl.x);
 const why=travelWhy52(d);
 if(why.length)return why.some(w=>MONEY412.test(String(w)))?'money':'other';
 const before=new Set((travel52().trips||[]).map(t=>t.id));
 quiet412('trip|'+pl.id,()=>bookTravel52(d));
 const tr=(travel52().trips||[]).find(t=>!before.has(t.id));
 if(!tr)return nofit412()?'week':'other';
 tr.plans412=pl.id;
 st412().lastTrip=t412();
 return '';
}
function doHobby412(pl){
 quiet412('club|'+pl.id,()=>joinClub19(pl.x.type));
 const m=(s.clubs19?.memberships||[]).find(m=>m&&m.type===pl.x.type&&m.status==='active'&&clubLocal19(m));
 if(!m)return nofit412()?'week':'other';
 st412().made.hobby={id:m.id,t:t412()};
 return '';
}
function taskOf412(re){return (s.clock?.tasks||[]).find(q=>q&&re(q)&&!['completed','cancelled'].includes(q.state))||null;}
function doLanguage412(pl){
 quiet412('lang|'+pl.id,()=>languageTask16(pl.x.lang,pl.x.mode));
 const t=taskOf412(q=>q.kind==='pathLanguage'&&q.language===pl.x.lang);
 if(!t)return 'other';
 st412().made.language={id:t.id,t:t412()};
 return '';
}
function doPet412(pl){
 const kind=pl.x.kind;
 if(!week412(petHours412(kind),'family'))return 'week';
 const run=typeof forceRun276==='function'?forceRun276:f=>f();
 const ok=quiet412('pet|'+pl.id,()=>run(()=>{
  const q=petOffer38(kind,null,pl.x.src);if(!q)return false;
  const sex38=q.sex38||(h412('petsex|'+pl.id)<.5?'f':'m');
  const name=q.name||(typeof suggestPetName182==='function'?suggestPetName182(kind,sex38):petKinds[kind].names[0]);
  return completePet38({id:pl.id,kind:'queuedAction',action:'pet',payload:{...q,name,sex38,price:fin412(pl.x.price)},country:s.country});
 }));
 const pet=(s.pets||[]).find(p=>p&&p.command38===pl.id);
 if(!ok||!pet)return 'other';
 st412().made.pet={id:pet.id,t:t412()};
 return '';
}
function doQuit412(pl){
 const h=s.habits78?.[pl.x.habit];if(!h)return 'gone';
 h.mode=pl.x.mode; // то же, что кнопка «Сделать паузу» / «Сократить» в «Курение» / «Алкоголь» (habitDetail78)
 st412().made.quit={k:pl.x.habit,t:t412()};
 return '';
}
function doSee412(pl){
 quiet412('see|'+pl.id,()=>assign('visit',pl.x.pid));
 const t=taskOf412(q=>q.kind==='visit'&&q.targetId===pl.x.pid);
 if(!t)return 'other';
 st412().made.see={id:t.id,t:t412()};
 return '';
}
// Режим (курс-обновление или практика) — тот, что задуман в плане.
function doWork412(pl){
 const x=pl.x;
 quiet412('work|'+pl.id,()=>x.mode==='refresh'?startRefresh318(x.sp,x.pf,()=>{}):startPractice318(x.sp,x.pf,()=>{}));
 const t=taskOf412(q=>(q.kind==='refresh318'||q.kind==='practice318')&&q.spec318===x.sp);
 if(!t)return nofit412()?'week':'other';
 st412().made.work={id:t.id,t:t412()};
 return '';
}
function doKids412(pl){
 const P=living(pl.x.pid);if(!P)return 'gone';
 quiet412('kids|'+pl.id,()=>kidsAsk323(P.id));
 return ''; // ответ партнёра (да / не сейчас / нет) прежняя функция записала сама
}
const do412={travel:doTravel412,hobby:doHobby412,language:doLanguage412,pet:doPet412,quit:doQuit412,see:doSee412,work:doWork412,kids:doKids412};
// Приписка к записи прежней функции (самой первой из новых — это запись события); записей нет — своя короткая.
function amend412(pl,head){
 const i=head?s.log.indexOf(head):s.log.length;
 const added=i>0?s.log.slice(0,i):[];
 const e=added[added.length-1];
 if(e){
  const L=T412.note;e.text=String(e.text||'').replace(/\s+$/,'')+' '+L[Math.floor(h412('note|'+pl.id)*L.length)%L.length];
  e.self412=1;return;
 }
 const X=whatOf412(pl),D=T412.done[pl.k]||T412.done.other,x=pl.x||{};
 const Y=pl.k==='quit'?quitX412(x):pl.k==='language'?(x.mode==='course'?T412.langCourse:T412.langPractice)
  :pl.k==='work'?(x.mode==='refresh'?T412.workRefresh:T412.workPractice)+' · '+x.name:'';
 log412(fill412(T412.title,{X}),fill412(D,{X:Y,N:x.name||''}));
}
function exec412(z){
 const pl=z.plan,t=t412();
 if(!pl)return;
 if(pl.at<t){hist412(z,{k:pl.k,t,ok:0,why:'stale'});z.plan=null;return;}
 if(pl.at!==t)return;
 let why=ready412(pl,cash412());
 if(why==='gone'){hist412(z,{k:pl.k,t,ok:0,why});z.plan=null;return;}
 if((why==='ill'||why==='away')&&fin412(pl.sh)<C412.shift){pl.sh=fin412(pl.sh)+1;pl.at=t+1;return;}
 const head=s.log?.[0];
 if(!why){try{why=do412[pl.k](pl);}catch(e){console.error(e);why='other';}}
 const ok=!why;
 z.plan=null;
 if(ok)z.ok[pl.k]=fin412(z.ok[pl.k])+1;
 hist412(z,{k:pl.k,t,ok:ok?1:0,why:why||undefined});
 if(ok){amend412(pl,head);return;}
 z.no[pl.k]=t;
 if(why!=='asked')log412(fill412(T412.failTitle,{X:whatOf412(pl)}),T412.fail[why]||T412.fail.other);
}
// Вы отменили то, что сделал герой (вышли из клуба, вернули привычку, отменили поездку) — он сам к этому не
// возвращается again месяцев.
// Дело, начатое героем (курс языка, практика или курс-обновление, «Чаще видеться»), отменили вы — кнопкой «Отменить»
// (cancelTask; система снимает дела мимо неё — archiveTask05). Ушло из расписания иначе — просто забываем.
function taskGone412(id){return (s.clock?.tasks||[]).some(q=>q&&q.id===id)?null:'done';}
const B412cancel=typeof cancelTask==='function'?cancelTask:null;
if(B412cancel)cancelTask=function(id,...rest){
 try{
  const z=on412()?rd412():null;
  if(z&&z.made)for(const k of ['language','work','see'])if(z.made[k]&&z.made[k].id===id){(z.no??={})[k]=t412();delete z.made[k];}
 }catch(e){console.error(e);}
 return B412cancel.call(this,id,...rest);
};
// Привычка: вы вернули обычный режим — сам паузу не ставит; срыв 261 (употребили после шага: окно тяги, «привычка сама»)
// — не ваша отмена. Проверяется в начале хода, до того как месяц сам употребит привычку без режима.
function undoQuit412(z){
 const m=z.made;if(!m.quit)return;
 const h=s.habits78?.[m.quit.k];
 if(!h||!h.mode){if(h&&h.strength>0&&!(fin412(h.used,-1)>=m.quit.t))z.no.quit=t412();delete m.quit;}
}
function undo412(z){
 const t=t412(),m=z.made;
 // Клуб: вы вышли или поставили на паузу сами; пауза не по вашей воле (нет денег, переезд, языковая поездка — у неё
 // своя причина m.blocked) — не в счёт.
 if(m.hobby){const x=(s.clubs19?.memberships||[]).find(q=>q&&q.id===m.hobby.id);
  if(!x||x.status==='left'||x.status==='paused'&&!x.blocked){z.no.hobby=t;delete m.hobby;}}
 undoQuit412(z);
 for(const k of ['language','work','see'])if(m[k]&&taskGone412(m[k].id))delete m[k];
 // Питомец: отдали (его нет среди ваших, а не умер) — сам не заводит again месяцев.
 if(m.pet){const p=(s.pets||[]).find(q=>q&&q.id===m.pet.id);
  if(!p||p.alive===false){if(!p)z.no.pet=t;delete m.pet;}
  else{let keeper='player';try{keeper=typeof petHousehold183==='function'?petHousehold183(p).keeper:'player';}catch(e){}if(keeper!=='player'){z.no.pet=t;delete m.pet;}}}
 for(const tr of s.travel52?.trips||[])if(tr&&tr.plans412&&!tr.no412&&tr.status==='cancelled'&&/^Вы отменили/.test(String(tr.reason||''))){tr.no412=1;z.no.travel=t;}
}
function plan412(z){
 const t=t412();
 if(z.plan)return false;
 if(free412())return false;
 if((s.pending||[]).some(q=>q&&q.type))return false;
 // В месяц, когда 385 задумал своё, — не задумываем (две записи «Вы решили сами» в месяц ни к чему).
 try{if(typeof rd385==='function'&&rd385()?.last===t)return false;}catch(e){}
 for(const k of C412.order){
  if(!lvOk412(k)||ago412(z.no[k])<C412.again)continue;
  if(k!=='see'&&ago412(z.last)<C412.gap)continue;
  let c0=null;try{c0=cands412[k](z);}catch(e){console.error(e);c0=null;}
  if(!c0)continue;
  const mu=mul412(k),p=Math.min(C412.cap,fin412(C412.p[k])*mu.m);
  if(!(h412('plan|'+k+'|'+t)<p))continue;
  const at=t+fin412(c0.lead,6);
  const pl={id:'pl412-'+k+'-'+t,k,at,t0:t,w:c0.w,top:mu.top,cc:s.country,x:c0.x};
  z.plan=pl;if(k==='see')z.lastSee=t;else z.last=t;
  z.n[k]=fin412(z.n[k])+1;
  if(!z.y||z.y.a!==s.age)z.y={a:s.age,n:0};
  z.y.n++;
  log412(fill412(T412.title,{X:whatOf412(pl)}),planText412(pl));
  return true;
 }
 return false;
}
function planText412(pl){
 const x=pl.x,D=dIn412(pl.at),W=why412(pl.w,pl.top),T=T412.text;
 switch(pl.k){
  case 'travel':return fill412(T.travel,{X:fill412(T412.tripX,{C:x.city,N:x.days}),D,M:money(fin412(x.fee)),W});
  case 'hobby':return fill412(T.hobby,{X:x.name,M:money(monthly412(pl)),D,W});
  case 'language':{
   const L=(typeof lang16==='object'&&String(lang16[x.lang]||'').toLowerCase())||x.lang;
   return x.mode==='course'?fill412(T.languageFee,{L,X:T412.langCourse,M:money(costAtPlan412(pl)),D,W}):fill412(T.language,{L,X:T412.langPractice,D,W});
  }
  case 'pet':{
   const X=(T412.petKinds[x.kind]||x.kind)+' '+(T412.petSrc[x.src]||'');
   const c0=costAtPlan412(pl);
   return c0>=1?fill412(T.petFee,{X,M:money(c0),D,W}):fill412(T.pet,{X,D,W});
  }
  case 'quit':return fill412(T.quit,{X:quitX412(x),D,W});
  case 'see':return fill412(T.see,{N:x.name,D,W});
  case 'work':return x.mode==='refresh'?fill412(T.workFee,{X:x.name,M:money(costAtPlan412(pl)),D,W}):fill412(T.work,{X:x.name,D,W});
  case 'kids':return fill412(T.kids,{N:x.name,D,W});
 }
 return '';
}
// Цена по ценам месяца шага (а не дня решения), как спишет шаг.
function costAtPlan412(pl){return fin412(costAt412(pl.at-t412(),()=>cost412(pl)));}

// ---------- месяц ----------
function month412(){
 if(!on412())return;
 if(lvl412()==='off'&&!rd412()?.plan)return;
 const z=st412(),t=t412();
 if(z.mt===t)return;
 z.mt=t;
 try{undo412(z);}catch(e){console.error(e);}
 try{exec412(z);}catch(e){console.error(e);}
 if(lvl412()==='off')return;
 try{plan412(z);}catch(e){console.error(e);}
}
const B412adv=typeof advanceMonth==='function'?advanceMonth:null;
if(B412adv)advanceMonth=function(...a){
 try{const z=on412()?rd412():null;if(z&&z.made)undoQuit412(z);}catch(e){console.error(e);}
 return B412adv.apply(this,a);
};
if(B412.autonomousMonth)autonomousMonth=function(...a){
 const out=B412.autonomousMonth.apply(this,a);
 try{month412();}catch(e){window.__err412=String(e&&e.stack||e);console.error(e);}
 return out;
};

// ---------- прогноз и «Финансы» ----------
// Месяц шага a0: шаг пройдёт, если ready412 пуст по деньгам к началу этого месяца — решение запоминается в строке
// прогноза этого месяца (Z412.fcH); дальше прогноз считает после шага взнос (клуб, питомец), экономию (привычка) и оплату
// поездки при отъезде. Без строки прогноза (monthlyBudget) — решение на тике шага по нынешнему счёту.
function planLive412(){const pl=rd412()?.plan;return pl&&on412()?pl:null;}
function okAt412(pl,T,a0){
 const m=Z412.fcH;
 if(m&&m.T===T&&m.a0===a0&&m.id===pl.id)return m.ok;
 return false;
}
const B412at27514=typeof at27514==='function'?at27514:null;
if(B412at27514){
 at27514=function(k,fn,cash,...rest){
  const keep=Z412.fcT;
  if(keep==null&&s?.clock)Z412.fcT=s.clock.ticks;
  try{
   const pl=planLive412();
   if(!pl||!s?.clock||typeof fn!=='function'||keep!=null)return B412at27514.call(this,k,fn,cash,...rest);
   const T=s.clock.ticks,tk=T+k,a0=effAt412(pl,tk);
   // Месяц шага: и при k=1 без cash (forecast27514 считает первый месяц так — деньги к началу месяца = нынешний счёт).
   if(tk===a0&&(Number.isFinite(cash)||k===1))return B412at27514.call(this,k,function(...a){
    try{Z412.fcH={T,a0,id:pl.id,ok:!ready412(pl,cash412(),a0)};}catch(e){}
    return fn.apply(this,a);
   },cash,...rest);
   return B412at27514.call(this,k,fn,cash,...rest);
  }finally{Z412.fcT=keep;}
 };
}
// Тик строки и настоящий тик прогноза.
function rowT412(){return {t:t412(),T:Z412.fcT!=null?Z412.fcT:t412()};}
// Разовая трата в месяц шага (курс, питомец, курс-обновление).
function due412(){
 const pl=planLive412();if(!pl)return 0;
 const {t}=rowT412();
 if(effAt412(pl,t)!==t)return 0;
 const c0=cost412(pl);if(!(c0>0))return 0;
 return ready412(pl,cash412(),t)?0:c0;
}
// Поездка: оплата в месяц отъезда (как travelBeginMonth52 — если отпуск согласуют и денег хватит).
function approve412(tr){
 if(tr.status!=='requested')return true;
 try{
  const co=s.job?.company18,lv=co?s.travel52?.leave?.[co.id]:null;
  if(!co||co.id!==tr.employer||(s.workHours??40)!==tr.hours||!permission16(s.country,'work'))return false;
  if(fin412(co.performance)<35)return false;
  return !!tr.unpaid86||fin412(lv?.balance)+1e-6>=fin412(tr.leaveNeed);
 }catch(e){return false;}
}
function tripDue412(){
 const {t,T}=rowT412();let v=0;
 const pl=planLive412(),cash=cash412();
 if(pl&&pl.k==='travel'){
  const dl=fin412(pl.x.dl,1),a0=effAt412(pl,t-dl),dep=a0+dl;
  // До брони: цена поездки и доплаты 275.77 (помощник, няня) — у брони их строки свои, а до неё — здесь.
  if(dep===t&&a0>T&&okAt412(pl,T,a0)&&(dl!==2||leaveOk412(pl.x.days))){
   const all=fin412(pl.x.fee)+tripExtra412(fakeTrip412(pl.x));
   if(cash+1e-6>=all)v+=all;
  }
 }
 for(const tr of s.travel52?.trips||[]){
  if(!tr||!tr.plans412||!['planned','requested','approved'].includes(tr.status)||tr.departure!==t||tr.paid)continue;
  try{if(typeof held27577==='function'&&held27577(tr))continue;}catch(e){continue;}
  if(!approve412(tr))continue;
  if(cash+1e-6>=fin412(tr.fee)+tripExtra412(tr))v+=fin412(tr.fee);
 }
 return v;
}
if(B412.lines27514)lines27514=function(...a){
 const L=B412.lines27514.apply(this,a);
 try{
  if(on412()&&L&&!L.minor&&Array.isArray(L.out)&&adult412()){
   const pl=planLive412(),v=due412();
   if(v>=.5)L.out.push({id:'plans412',label:fill412(T412.line,{X:whatOf412(pl)}),v,note:T412.lineNote});
   const tv=tripDue412();
   if(tv>=.5)L.out.push({id:'plans412trip',label:fill412(T412.line,{X:T412.what.travel}),v:tv,note:T412.lineNote});
  }
 }catch(e){console.error(e);}
 return L;
};
// После шага — каждый месяц (обязательное для образа жизни 282, как настоящий взнос клуба и уход за питомцем) и
// экономия на привычке: в строки 282 (lifestyleBase282.lines27514), чтобы прогноз = факт и у образа жизни.
function after412(L){
 try{
  const pl=planLive412();
  if(!pl||!L||L.minor||!Array.isArray(L.out)||!adult412())return L;
  const {t,T}=rowT412(),a0=effAt412(pl,t);
  if(!(t>a0)||!okAt412(pl,T,a0))return L;
  const v=monthly412(pl);
  if(v>=.5)L.out.push({id:'plans412m',label:fill412(T412.line,{X:whatOf412(pl)}),v,note:T412.lineNote});
  if(pl.k==='quit'){
   const h=s.habits78?.[pl.x.habit],row=L.out.find(r=>r&&r.id==='habits');
   if(row&&h&&h.strength>=3&&!h.mode&&typeof habitCost78==='function'){row.v=Math.max(0,fin412(row.v)-habitCost78(pl.x.habit));if(row.v<.5)L.out=L.out.filter(r=>r!==row);}
  }
 }catch(e){console.error(e);}
 return L;
}
if(typeof lifestyleBase282==='object'&&lifestyleBase282&&typeof lifestyleBase282.lines27514==='function'){
 const lb=lifestyleBase282.lines27514;
 lifestyleBase282.lines27514=function(...a){const L=lb.apply(this,a);return on412()?after412(L):L;};
}
if(B412.forecast27514)forecast27514=function(...a){
 const out=B412.forecast27514.apply(this,a);
 try{
  const pl=planLive412();
  if(pl&&Array.isArray(out)){
   const T=t412(),note=T412.note2[pl.k];
   if(note){
    // Пометка — только если шаг пройдёт (решение месяца шага в этом прогнозе); у привычки — с месяца экономии.
    const a0=effAt412(pl,T+out.length+1),tk=pl.k==='travel'?a0+fin412(pl.x.dl,1):pl.k==='quit'?a0+1:a0;
    const ok=okAt412(pl,T,a0)&&(pl.k!=='travel'||fin412(pl.x.dl,1)!==2||leaveOk412(pl.x.days));
    if(ok)for(const r of out)if(r&&r.tick===tk&&!r.notes.includes(note))r.notes.push(note);
   }
  }
 }catch(e){console.error(e);}
 return out;
};

// ---------- «Ожидают ответа»: свой план ----------
function item412(){
 const pl=rd412()?.plan;
 if(!pl||!on412()||pl.at<t412()||gone412(pl))return [];
 return [{ref:{kind:'plan412',id:pl.id},q:{status:'offered'},title:fill412(T412.item,{X:whatOf412(pl)}),note:fill412(T412.itemNote,{D:dIn412(pl.at)}),expires:pl.at}];
}
function planMenu412(id){
 const pl=rd412()?.plan;if(!pl||pl.id!==id){try{closeModal();}catch(e){}return;}
 const X=whatOf412(pl),c0=costAtPlan412(pl),x=pl.x;
 const what=pl.k==='travel'?fill412(T412.tripX,{C:x.city,N:x.days}):pl.k==='hobby'?x.name:pl.k==='language'?(x.mode==='course'?T412.langCourse:T412.langPractice)
  :pl.k==='pet'?(T412.petKinds[x.kind]||x.kind)+' '+(T412.petSrc[x.src]||''):pl.k==='quit'?quitX412(x):pl.k==='work'?x.name+' · '+(x.mode==='refresh'?T412.workRefresh:T412.workPractice):x.name||'';
 const rows=[{label:T412.rowWhat,value:what},{label:T412.rowWhen,value:dIn412(pl.at)}];
 const cost=pl.k==='travel'?fin412(x.fee):c0;
 if(cost>=1)rows.push({label:T412.rowCost,value:money(cost)});
 const mo=monthly412(pl);if(mo>=1)rows.push({label:T412.rowMonthly,value:money(mo)});
 rows.push({label:T412.rowWhy,value:why412(pl.w,pl.top)});
 const title=fill412(T412.menuTitle,{X});
 if(typeof nextCard273!=='undefined')nextCard273={kind:'plans412',area:X,title,h2:'hide',build:()=>({text:false,sub:T412.menuText,rows,main:[T412.keep,T412.cancel],foot:[]})};
 try{
  show(title,T412.menuText,[
   {label:T412.keep,fn:()=>closeModal()},
   {label:T412.cancel,fn:()=>{const z=st412();if(z.plan?.id===id){hist412(z,{k:pl.k,t:t412(),ok:0,why:'cancel'});z.plan=null;z.no[pl.k]=t412();log412(fill412(T412.cancelRec,{X}),T412.cancelText);}save();closeModal();render();}}
  ]);
 }finally{if(typeof nextCard273!=='undefined')nextCard273=null;}
}
window.planMenu412=planMenu412;
if(B412.decisionItems24)decisionItems24=function(...a){
 const list=B412.decisionItems24.apply(this,a);
 try{const add=item412();if(!Array.isArray(list)||!add.length)return list;return typeof merge27571==='function'?merge27571(list,add):[...list,...add];}catch(e){console.error(e);return list;}
};
if(B412.decisionRecord24)decisionRecord24=function(ref,...a){return ref?.kind==='plan412'?{status:'offered'}:B412.decisionRecord24.call(this,ref,...a);};
if(B412.decisionActive24)decisionActive24=function(ref,...a){return ref?.kind==='plan412'?item412().some(i=>i.ref.id===ref.id):B412.decisionActive24.call(this,ref,...a);};
if(B412.openDecision24)openDecision24=function(kind,id,...a){return kind==='plan412'?planMenu412(id):B412.openDecision24.call(this,kind,id,...a);};
if(B412.dismissKind59)dismissKind59=function(ref,...a){return ref?.kind==='plan412'?(decisionActive24(ref)?'snooze':null):B412.dismissKind59.call(this,ref,...a);};
if(B412.topic270)topic270=function(ref,q,...a){return ref?.kind==='plan412'?'plan412':B412.topic270.call(this,ref,q,...a);};

// ---------- продолжение ----------
if(B412.transformLife274)transformLife274=function(F,O,...rest){
 const out=B412.transformLife274.call(this,F,O,...rest);
 try{if(F&&typeof F==='object')delete F.plans412;}catch(e){}
 return out;
};

// ---------- «Настройки» → «Самостоятельность» ----------
if(B412.autoMenu325)autoMenu325=function(...a){
 const sh=show;
 show=function(title,text,opts,...rest){
  try{
   if(s&&typeof T325==='object'&&title===T325.title&&on412()){
    const y=s.plans412?.y,n=y&&y.a===s.age?fin412(y.n):0;
    if(n)text=String(text??'')+'\n'+fill412(T412.year,{X:n});
   }
  }catch(e){}
  return sh.call(this,title,text,opts,...rest);
 };
 try{return B412.autoMenu325.apply(this,a);}finally{show=sh;}
};
