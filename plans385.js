'use strict';
// 385 «Свои планы» (решение владелицы 20.12). Числа и слова — plans385-data.js.
//
// На «Самостоятельности» (325) «немного» и «заметно» герой сам добивается своих целей 296 — поставленных вами и
// мечтаний-паттернов (мысль вернулась три раза): ищет работу, подаёт на учёбу, переезжает к партнёру или от родителей,
// копит на своё дело и открывает его. Только то, что вы могли бы сделать кнопкой, теми же функциями и с теми же
// числами: поиск — прежний фоновый поиск 299 (отклики applyJob16, шанс и бросок прежние); учёба — apply16 (сезон 345);
// переезд к партнёру — прежний toPartnerAsk377 (его согласие — его же бросок h2752); своё жильё — rentHouse41 со всеми
// обёртками (неделя 276, переезд 288, питомцы 291, транспорт 273.7); своё дело — startEnterprise152 (неделя 276).
//
// Правила:
//  • «немного» — только бесплатное (поиск) и заявка на учёбу со сбором; «заметно» — и переезд, и своё дело;
//  • всё, кроме поиска, — план: решает в одном месяце, делает через plans385Cfg.lead (6) месяцев. План виден пунктом
//    «Ожидают ответа» «Свой план · …» (можно отменить), его цена — строкой «Финансов» в своём месяце (прогноз 27514
//    видит её тем же правилом: деньги к началу месяца и те же проверки — прогноз = факт); всё, что задумано позже,
//    в прогноз не попадает: он смотрит на полгода;
//  • ничего — пока висит ваше окно о том же (оффер, заявка, разговор о жизни вместе, своё дело), в отъезде, на службе,
//    под стражей, на больничном и в отпуске за свой счёт, при болезни и лечении 281; до 18 лет — только поступление:
//    решает с 16, подаёт с 17;
//  • не чаще одного плана за plans385Cfg.gap (6) месяцев, поиск — не чаще раза в jobGap; выключили поиск, который
//    включил герой, — он сам его не включает again (24) месяцев;
//  • решения — записью «Вы решили сами · …» (источник plans385 в контексте режиссёра: ответ);
//  • случайные числа игры не тратятся: выбор и шанс — h2752, прежний Math.random функций — под calm385;
//  • отрисовка, окно плана и прогноз не пишут; состояние s.plans385 заводят только месяц и кнопка «Отменить план».
//  • Под navigator.webdriver без window.__plans385On всё выключено.
const B385={};
for(const k of ['autonomousMonth','advanceMonth','start','transformLife274','lines27514','forecast27514','gate276','toast',
 'decisionItems24','decisionRecord24','decisionActive24','openDecision24','dismissKind59','topic270','autoMenu325','actionCatalog24'])
 B385[k]=typeof window[k]==='function'?window[k]:null;
const C385=plans385Cfg,T385=plans385T;
const Z385={inM:null,dec:0,nofit:0,toasts:[],fcK:0,fcT:null};

// ---------- помощники ----------
function wd385(){try{return !!navigator.webdriver;}catch(e){return false;}}
function on385(){
 if(!s||s.dead||!s.clock)return false;
 try{if(wd385()&&!window.__plans385On)return false;}catch(e){}
 return true;
}
function h385(k){return typeof h2752==='function'?h2752('385|'+k):.5;}
function t385(){return s?.clock?.ticks??0;}
function fin385(v,d=0){v=Number(v);return Number.isFinite(v)?v:d;}
// Сколько месяцев прошло с тика v; не было — бесконечно давно.
function ago385(v){return v==null||!Number.isFinite(Number(v))?Infinity:t385()-Number(v);}
function lvl385(){try{return typeof lvl325==='function'?lvl325():'off';}catch(e){return 'off';}}
function lvOk385(kind){return (C385.levels[kind]||[]).includes(lvl385());}
function calm385(key,fn){
 const keep=Math.random;let a=(Math.floor(h385('calm|'+key)*4294967296)^0x385)>>>0;
 Math.random=function(){a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return((t^(t>>>14))>>>0)/4294967296;};
 try{return fn();}finally{Math.random=keep;}
}
function ctx385(fn){
 const on=typeof ctx277!=='undefined'&&Array.isArray(ctx277);
 if(on)ctx277.push('plans385');
 try{return fn();}finally{if(on){const i=ctx277.lastIndexOf('plans385');if(i>=0)ctx277.splice(i,1);}}
}
function fill385(t,o={}){
 const f=s?.gender==='f';
 return String(t??'').replace(/\[([^\[\]|]*)\|([^\[\]]*)\]/g,(m,a,b)=>f?b:a).replace(/\{([A-Z])\}/g,(m,k)=>o[k]??'');
}
function log385(title,text){
 const head=s.log?.[0];
 ctx385(()=>log(title,text,'Решение'));
 return s.log?.[0]!==head;
}
function dIn385(t){
 try{if(typeof ymLabel333==='function'&&typeof tickYM333==='function')return 'в '+ymLabel333(tickYM333(t),'in');}catch(e){}
 try{return 'в '+month273(t,monthOf273);}catch(e){return '';}
}
function monthCost385(){try{return Math.max(1,c().cost/12);}catch(e){return 1;}}
function adult385(){return fin385(s?.age)>=18;}
// Деньги к началу месяца: в прогнозе — at27514Cash, в ходе месяца — снимок начала хода, иначе s.cash.
function cashStart385(){
 if(typeof at27514Cash!=='undefined'&&at27514Cash!=null&&Number.isFinite(at27514Cash))return at27514Cash;
 const I=Z385.inM;
 if(I&&I.s===s&&t385()===I.T+1&&Number.isFinite(I.cash))return I.cash;
 return fin385(s.cash);
}
function rd385(){return s?.plans385||null;}
function st385(){
 const z=s.plans385??={v:385,t0:t385(),n:{},ok:{},no:{},plan:null,last:null,jobT:null,jobOn:null,jobOff:null,hist:[],y:null};
 z.n??={};z.ok??={};z.hist??=[];
 return z;
}
function count385(z,kind,ok){
 z.n[kind]=fin385(z.n[kind])+1;if(ok)z.ok[kind]=fin385(z.ok[kind])+1;
 if(!z.y||z.y.a!==s.age)z.y={a:s.age,n:0};
 z.y.n++;
}
function trait385(key){try{return typeof trait2772==='function'?trait2772(s,key):1;}catch(e){return 1;}}
function axes385(){
 try{if(typeof heroAxes383==='function'&&s.view383&&!(wd385()&&!window.__view383On))return heroAxes383()||{};}catch(e){}
 return {};
}
// Черты и взгляды: множитель шанса и самая сильная из причин.
function mul385(kind){
 const M=C385.mul[kind]||{};let m=1,top=null,best=1.05;
 for(const k of M.traits||[]){const v=fin385(trait385(k),1);m*=v;if(v>best){best=v;top=k==='char.bold'?'bold':k==='char.care'?'care':k==='char.work'?'work':null;}}
 const ax=axes385();
 for(const [a,k] of Object.entries(M.axes||{})){const v=1+k*fin385(ax[a]);m*=Math.max(.5,v);if(v>best){best=v;top=a==='work'?'work':a==='save'?(k<0?'now':'thrift'):a==='trad'&&k<0?'free':a==='trad'?'care':top;}}
 return {m,top};
}

// ---------- повод: цель или мечта 296 ----------
const goal385={job:'work',study:'work',together:'together',home:'home',biz:'business'};
function want385(kind,pid){
 const g=s?.goals296;if(!g)return null;
 const want=goal385[kind],ok=key=>{const k=String(key||'');if(k.split(':')[0]!==want)return false;return want!=='together'||!pid||k===want+':'+pid||k===want;};
 const goal=(g.list||[]).find(x=>x&&x.status==='active'&&x.kind===want&&(want!=='together'||!pid||!x.ctx?.pid||x.ctx.pid===pid));
 if(goal)return 'goal';
 for(const k of Object.keys(g.pats||{}))if(ok(k)&&g.pats[k])return 'pat';
 return null;
}

// ---------- дома и в силах ----------
// '' — можно, иначе причина: 'away' (в отъезде, на службе, под стражей, отпуск за свой счёт), 'ill' (болезнь, лечение).
// t — тик (по умолчанию нынешний). В прогнозе (at27514 — Z385.fcT, настоящий тик) болезнь — по сроку: s.illness.left
// месяцев от настоящего тика (как sick343), а не «больны сейчас»: болезнь, которая пройдёт до шага, шаг не срывает.
function free385(t=t385()){
 if(!s||s.dead)return 'away';
 try{if(typeof heroAt278==='function'&&heroAt278(t).at!=='home')return 'away';}catch(e){}
 try{if(typeof courtCustody94==='function'&&courtCustody94())return 'away';}catch(e){}
 try{if(typeof leaveNow302==='function'&&leaveNow302(t))return 'away';}catch(e){}
 const T0=Z385.fcT!=null?Z385.fcT:t385(),kk=t-T0;
 if(s.illness&&(kk<=0||fin385(s.illness.left,1)>=kk+C385.illOff))return 'ill';
 try{if(typeof sickNow92==='function'&&sickNow92())return 'ill';}catch(e){}
 const inj=s.incidents56?.injury;
 if(inj&&!(Number.isFinite(inj.ends)&&inj.ends<=t))return 'ill';
 return '';
}
function retired385(){try{return typeof retired283==='function'&&!!retired283();}catch(e){return false;}}
function owner385(){try{return typeof owner283==='function'&&!!owner283();}catch(e){return false;}}
function study385(){try{return !!(typeof path16==='function'&&path16().study);}catch(e){return true;}}
function idle385(){return adult385()&&!s.job&&!study385()&&!owner385();}

// ---------- окна и неделя на время своего шага ----------
// Неделя 276: шаг, который не помещается, окна «Неделя не сходится» не открывает — просто не идёт (Z385.nofit).
if(B385.gate276)gate276=function(item,...rest){
 if(Z385.dec>0&&item&&item.hours>0){
  let fits=true;
  try{if(typeof gateNumbers276==='function'&&typeof week276==='function')fits=gateNumbers276(week276(),item).fits;}catch(e){fits=false;}
  if(!fits){Z385.nofit=1;return false;}
  return true;
 }
 return B385.gate276.call(this,item,...rest);
};
if(B385.toast)toast=function(...a){
 if(Z385.dec>0){Z385.toasts.push(String(a[0]??''));return;}
 return B385.toast.apply(this,a);
};
// Свой шаг: тихая отрисовка, без окон недели и тостов; окно, которое шаг всё-таки открыл, закрывается.
function quiet385(key,fn){
 const r0=typeof render==='function'?render:null;
 if(r0)render=function(){};
 Z385.dec++;Z385.nofit=0;Z385.toasts=[];
 let out,was=false;
 try{was=typeof $==='function'&&!!$('#modal')?.open;}catch(e){}
 try{out=calm385(key,fn);}
 catch(e){console.error(e);out=false;}
 finally{
  Z385.dec--;if(r0)render=r0;
  try{if(!was&&typeof $==='function'&&$('#modal')?.open&&!(s.pending||[]).length)closeModal();}catch(e){}
 }
 return out;
}
function weekFits385(hours,area){
 if(!(hours>0))return true;
 try{return typeof gateNumbers276!=='function'||typeof week276!=='function'||gateNumbers276(week276(),{hours,area}).fits;}catch(e){return false;}
}

// ---------- 1. Поиск работы (сразу, бесплатно) ----------
function lastProf385(){
 if(s.job?.professionId)return s.job.professionId;
 try{const e=(path16().experience.employment||[]).filter(e=>e&&e.profession).at(-1);return e?.profession||null;}catch(e){return null;}
}
function job385(z){
 const x=typeof path16==='function'?path16():null,t=t385();
 if(!x||!lvOk385('job'))return false;
 // Вы выключили поиск, который включил герой, — его решение больше не трогаем again месяцев.
 // Поиск выключил выход на работу (trajectory16) — это не ваше «выключить».
 if(z.jobOn!=null&&!x.search){if(!s.job&&!z.jobWork)z.jobOff=t;z.jobOn=null;z.jobWork=0;}
 if(z.jobOn!=null&&s.job)z.jobWork=1;
 if(x.search||ago385(z.jobOff)<C385.again||ago385(z.jobT)<C385.jobGap)return false;
 if(!adult385()||s.age>=67||retired385()||study385()||owner385())return false;
 if(s.job&&lvl385()!=='much')return false;
 if(free385())return false;
 if((x.jobApplications||[]).some(a=>a&&['offered','accepted'].includes(a.status)))return false;
 try{if(typeof permission16==='function'&&!permission16(s.country,'work'))return false;}catch(e){return false;}
 const w=want385('job');if(!w)return false;
 const mu=mul385('job'),p=Math.min(C385.cap,C385.p.job*mu.m);
 if(!(h385('job|'+t)<p))return false;
 const pid=lastProf385(),pr=pid&&typeof profession16==='function'?profession16(pid):null;
 const dip=(x.diplomas||[]).filter(q=>q&&q.field&&fields16[q.field]).at(-1);
 const v={...(x.view||{}),country:s.country,field:pr?.field||dip?.field||'service',format:'near',page:0,section:'career'};
 delete v.level;
 for(const k of ['fte28','contract45','experience45','documents45'])if(k in v)v[k]='all';
 x.search=true;x.searchView78=v;if(s.jobSearch)s.jobSearch.enabled=true;
 z.jobOn=t;z.jobT=t;count385(z,'job',true);
 const C=residenceCity();
 hist385(z,{k:'job',t,ok:1});
 log385(fill385(T385.title,{X:T385.what.job}),fill385(T385.text.job,{C:C?fill385(T385.text.jobCity,{C}):'',W:why385(w,mu.top)}));
 return true;
}
function why385(w,top){
 const a=w==='school'?T385.why.school:w==='goal'?T385.why.goal:T385.why.pat;
 return top&&T385.why[top]?a+' '+T385.why[top]:a;
}
function hist385(z,e){z.hist.push(e);if(z.hist.length>C385.keepHist)z.hist.splice(0,z.hist.length-C385.keepHist);}

// ---------- 2. Кандидаты в план ----------
// Каждый — {k, x, cost} или null; только чтение (businessNames271 — под calm385).
function liveApps385(){try{return (path16().applications||[]).some(a=>a&&['submitted','offered','accepted','enrolled','waitlist'].includes(a.status));}catch(e){return true;}}
// Насколько направление по душе: сильные предметы школы 320 (student320Field) и увлечения (plans385Cfg.study.hobby).
function fit385(field){
 let v=0;
 try{
  const keys=typeof student320Field==='object'?student320Field[field]||[]:[];
  if(keys.length&&typeof subjVal320==='function'&&s.school){const g=fin385(s.school.grades,50);v+=keys.reduce((n,k)=>n+(fin385(subjVal320(s,k),g)-g),0)/keys.length/25;}
 }catch(e){}
 for(const [h,f] of Object.entries(C385.study.hobby||{}))if(f.includes(field)&&s.hobbies?.[h])v+=Math.max(0,fin385(s.hobbies[h].interest,50)-40)/100;
 return v;
}
function studyCand385(){
 if(!lvOk385('study')||study385()||liveApps385()||fin385(rd385()?.n?.study)>=C385.study.max)return null;
 const age=fin385(s.age),teen=age>=C385.study.teen&&age<18;
 let w=null;
 if(teen)w='school';
 else{
  if(age<18||age>C385.study.maxAge||!idle385()||lvl385()!=='much')return null; // взрослому — сбор из своих денег: только «заметно»
  try{if(hasDiploma16(null,'bachelor'))return null;}catch(e){return null;}
  w=want385('study');if(!w)return null;
 }
 const city=residenceCity(),x=path16();
 let list=(typeof programs16!=='undefined'?programs16:[]).filter(p=>p&&p.country===s.country&&C385.study.levels.includes(p.level)&&(teen?p.level==='bachelor':true));
 const local=list.filter(p=>p.city===city);if(local.length)list=local;
 const scored=[];
 for(const p of list){
  if(s.clock.ticks<(x.retry?.[p.id]||0)||p.retired2791)continue;
  let r;try{r=admission16(p);}catch(e){continue;}
  if(r.why.some(q=>!/возраст/i.test(q)))continue;
  scored.push([p,fit385(p.field)+r.probability*C385.study.odds+(p.field===x.view?.field?.15:0)]);
 }
 if(!scored.length)return null;
 if(adult385()&&cashStart385()<(()=>{try{return c().cost*.003;}catch(e){return 0;}})()+monthCost385())return null; // сбор и ещё месяц расходов
 scored.sort((a,b)=>b[1]-a[1]||(a[0].id<b[0].id?-1:1));
 const top=scored.slice(0,3),p=top[Math.floor(h385('prog|'+t385())*top.length)%top.length][0];
 return {k:'study',w,cc:s.country,x:{prog:p.id,label:(typeof programName26==='function'?programName26(p):fields16[p.field]?.name||p.id)+' · '+(uni16(p)?.name||p.city)}};
}
// Партнёр уже сам переезжает к вам (дело inviteMove 323/61).
function moving385(P){return (s.clock?.tasks||[]).some(q=>q&&q.kind==='inviteMove'&&q.personId===P.id&&!['completed','cancelled'].includes(q.state));}
function togetherCand385(){
 if(!lvOk385('together')||!adult385()||typeof toPartnerWhy377!=='function')return null;
 // Из дома родителей 377 переезжает сразу — прогноз этого переезда пока не видит (до 385.1).
 if(s.housing?.mode==='parents')return null;
 const P=typeof currentPartner==='function'?currentPartner():null;if(!P||P.cohabit||moving385(P))return null;
 const w=want385('together',P.id);if(!w)return null;
 if(toPartnerWhy377(P))return null;
 if(cashStart385()<C385.together.keep*monthCost385())return null;
 return {k:'together',w,cc:s.country,x:{pid:P.id,name:P.name}};
}
function pets385(){try{return (s.pets||[]).some(p=>p&&p.alive!==false&&(typeof familyPetMine270==='function'?familyPetMine270(p):true));}catch(e){return true;}}
function homeCand385(){
 if(!lvOk385('home')||fin385(s.age)<C385.home.age||!s.job)return null;
 if(s.housing?.mode!=='parents'||s.lease27576||pets385())return null;
 const w=want385('home');if(!w)return null;
 if(cashStart385()<(C385.home.keep+2)*monthCost385())return null;
 return {k:'home',w,cc:s.country,x:{city:residenceCity()}};
}
/* 385.1: объявление выбирается в месяц решения (после броска plan385) и хранится в плане — pl.x.q: самое дешёвое в
   пределах «по карману» 275.25 в городе героя (квартира, потом комната), на переезд и залог которого хватает с запасом
   C385.home.keep месяцев расходов. Так прогноз 27514 видит и цену шага, и новую аренду после него. */
function homeMove385(q){
 try{const x=houseMoveQuote41(q);return fin385(x.moving)+fin385(x.deposit);}catch(e){return Infinity;}
}
function homePick385(){
 let cap=0;try{cap=typeof rentCap27525==='function'?rentCap27525():0;}catch(e){cap=0;}
 const room=cashStart385()-C385.home.keep*monthCost385();
 for(const kind of ['flat','room']){
  const m=typeof market41==='function'?calm385('mk|'+kind+'|'+t385(),()=>market41('rent',kind)):null;
  const used=s.housingMarket41?.used||[];
  const L=(m?.listings||[]).filter(q=>q&&!used.includes(q.id)&&!String(q.area||'').includes('~')&&q.rent<=cap*C385.home.share);
  L.sort((a,b)=>a.rent-b.rent||(a.id<b.id?-1:1));
  for(const q of L)if(homeMove385(q)<=room)return {q:JSON.parse(JSON.stringify(q)),city:q.city};
 }
 return null;
}
function homeDesc385(q){
 if(!q)return '';
 let d='';try{d=districts[q.area]?.name||'';}catch(e){d='';}
 return [q.city,d,String(homeKinds41?.[q.kind]||'').toLowerCase()+(q.areaM2!=null?', '+q.areaM2+' м²':'')].filter(Boolean).join(' · ');
}
function bizOpts385(){
 const out=[];
 if(typeof enterpriseTypes152!=='object'||typeof enterpriseEntries253!=='function')return out;
 for(const type of Object.keys(enterpriseTypes152)){
  let list=[];try{list=enterpriseEntries253(type)||[];}catch(e){list=[];}
  for(const [spec,label] of list){
   if(spec==='school196')continue;
   try{if(typeof enterpriseAvailable253==='function'&&!enterpriseAvailable253(spec))continue;}catch(e){continue;}
   let q;try{q=enterpriseQuote152(type,spec);}catch(e){continue;}
   const cost=fin385(q.fee)+fin385(q.reserve);if(cost>0)out.push({type,spec,label:String(label),cost});
  }
 }
 return out.sort((a,b)=>a.cost-b.cost||(a.spec<b.spec?-1:1));
}
function bizHours385(type,name){try{return typeof bizTotal276==='function'?bizTotal276({add:'self',title:name})-bizTotal276():0;}catch(e){return 0;}}
function benefit385(){try{return typeof ownBenefit283==='function'?fin385(ownBenefit283()):0;}catch(e){return 0;}}
function bizCand385(){
 if(!lvOk385('biz')||fin385(s.age)<C385.biz.age)return null;
 // Живёте на пособие 283 — своё дело его сняло бы (владельцу пособия нет), прогноз этого не видит: пока не задумывает.
 if(benefit385()>0)return null;
 try{if(typeof ownedEnterprises168==='function'&&ownedEnterprises168().length)return null;if(enterpriseBlock152())return null;}catch(e){return null;}
 const w=want385('biz');if(!w)return null;
 const room=cashStart385()-C385.biz.save*monthCost385();
 const ok=bizOpts385().filter(o=>o.cost<=room).slice(0,C385.biz.pick);
 if(!ok.length)return null; // копим: денег пока не хватает
 const o=ok[Math.floor(h385('biz|'+t385())*ok.length)%ok.length];
 let name='';
 try{
  const taken=typeof takenBusinessNames271==='function'?takenBusinessNames271():[];
  const L=calm385('name|'+t385(),()=>typeof businessNames271==='function'?businessNames271(s.country,o.type,o.spec,0,3,taken):[]);
  name=L.length?L[Math.floor(h385('bizn|'+t385())*L.length)%L.length].name:'';
 }catch(e){name='';}
 if(!name)name=o.label;
 if(!weekFits385(bizHours385(o.type,name),'business'))return null;
 return {k:'biz',w,cc:s.country,x:{type:o.type,spec:o.spec,name,label:o.label,city:residenceCity()}};
}
const cands385={biz:bizCand385,together:togetherCand385,home:homeCand385,study:studyCand385};

// ---------- 3. Цена и готовность плана ----------
// Цена — то, что спишет сам шаг в своём месяце (по ценам этого месяца: в прогнозе — at27514). null — цену заранее не
// назвать (переезд: жильё и залог выбираются в месяц шага) — тогда в прогнозе пометка.
function cost385(pl){
 if(!pl)return 0;
 if(pl.k==='biz'){try{const q=enterpriseQuote152(pl.x.type,pl.x.spec);return fin385(q.fee)+fin385(q.reserve);}catch(e){return 0;}}
 if(pl.k==='study'){
  if(!adult385())return 0;
  try{const g=s.family17?.educationPlans231?.[pl.x.prog];if(g&&living(g.parentId))return 0;}catch(e){}
  try{return c().cost*.003;}catch(e){return 0;}
 }
 if(pl.k==='home')return pl.x?.q?homeMove385(pl.x.q):null; // 385.1: переезд и залог — houseMoveQuote41, как спишет rentHouse41
 return null;
}
// '' — шаг пройдёт, иначе причина (ключ T385.fail). cash — деньги к началу месяца.
function gone385(pl){
 if(!pl||!lvOk385(pl.k))return true;
 if(pl.cc&&pl.cc!==s.country)return true;
 // Повод ещё есть: цель не отпущена, мечта жива (у школьника повод — сама школа).
 if(pl.w!=='school'&&!want385(pl.k,pl.x?.pid))return true;
 if(pl.k==='biz'){if(pl.x?.city&&pl.x.city!==residenceCity())return true;if(benefit385()>0)return true;}
 if(pl.k==='study'&&adult385()&&pl.w!=='school'&&(!idle385()||fin385(s.age)>C385.study.maxAge||lvl385()!=='much'))return true;
 if(pl.k==='together'){const P=typeof currentPartner==='function'?currentPartner():null;if(!P||P.id!==pl.x.pid||P.cohabit||moving385(P)||s.housing?.mode==='parents')return true;}
 // 385.1: уже живёте не у родителей (переехали сами) или в другом городе — план не нужен.
 if(pl.k==='home'&&(s.housing?.mode!=='parents'||pl.x?.city&&pl.x.city!==residenceCity()))return true;
 return false;
}
function ready385(pl,cash,t=t385()){
 if(gone385(pl))return 'gone';
 const f=free385(t);if(f)return f;
 if(pl.k==='biz'){
  try{if(typeof ownedEnterprises168==='function'&&ownedEnterprises168().length)return 'gone';if(enterpriseBlock152())return 'gone';}catch(e){return 'other';}
  const c0=cost385(pl);if(!(c0>0))return 'other';
  if(cash<c0+C385.biz.keep*monthCost385())return 'money';
  if(!weekFits385(bizHours385(pl.x.type,pl.x.name),'business'))return 'week';
  return '';
 }
 if(pl.k==='study'){
  if(study385()||liveApps385())return 'gone';
  const p=typeof prog16==='function'?prog16(pl.x.prog):null;if(!p)return 'noPlace';
  try{if(admission16(p).why.length)return 'noPlace';}catch(e){return 'noPlace';}
  const c0=cost385(pl);if(c0>0&&cash<c0)return 'money';
  if(!adult385()){try{if(typeof expenseAvailable231==='function'&&expenseAvailable231()<c().cost*.003)return 'money';}catch(e){}}
  return '';
 }
 if(pl.k==='together'){
  const P=typeof currentPartner==='function'?currentPartner():null;
  if(!P||P.id!==pl.x.pid||P.cohabit||typeof toPartnerWhy377!=='function')return 'gone';
  if(toPartnerWhy377(P))return 'gone';
  if(cash<C385.together.keep*monthCost385())return 'money';
  return '';
 }
 if(pl.k==='home'){
  if(s.housing?.mode!=='parents'||!s.job||s.lease27576||pets385())return 'gone';
  // 385.1: объявление из плана; его уже сняли (тот же id занят) — жилья нет.
  const q=pl.x?.q;if(!q||(s.housingMarket41?.used||[]).includes(q.id)||q.country!==s.country||fin385(s.age)<18)return 'noHome';
  const c0=cost385(pl);if(!(c0>=0)||cash<c0+C385.home.keep*monthCost385())return 'money';
  return '';
 }
 return 'other';
}

// ---------- 4. Выполнить план ----------
function doStudy385(pl){
 const x=path16(),n0=(x.applications||[]).length;
 quiet385('study|'+pl.id,()=>apply16(pl.x.prog));
 return (x.applications||[]).length>n0&&x.applications.at(-1)?.program===pl.x.prog;
}
function doBiz385(pl){
 const ok=quiet385('biz|'+pl.id,()=>startEnterprise152(pl.x.type,pl.x.name,pl.x.spec));
 if(!ok&&Z385.nofit)return 'week';
 return ok?'':'other';
}
function doTogether385(pl){
 const P=typeof living==='function'?living(pl.x.pid):null;if(!P)return 'gone';
 const r=quiet385('tog|'+pl.id,()=>toPartnerAsk377(P.id,{auto:true}));
 // Отказ партнёра (или «переезд — по кнопке окна питомцев») 377 записывает сам — своей записи «Не вышло» нет.
 return r?'':'asked';
}
/* 385.1: снимается то объявление, что выбрано в месяц решения (pl.x.q). Рынок 41 к этому времени обновился (объявление
   живёт 3 месяца), поэтому оно кладётся на время шага отдельным рынком (договорились с хозяином заранее) — те же
   условия, та же проверка validListing41 и та же rentHouse41: аренда, залог и переезд — ровно как в плане. */
function doHome385(pl){
 const q0=pl.x?.q;if(!q0)return 'noHome';
 const f=housingState41(),t=t385();
 if(f.used.includes(q0.id))return 'noHome';
 const L={...JSON.parse(JSON.stringify(q0)),created:t,expires:t+3};
 const key=[s.country,L.city,L.kind,'rent','385'].join('|');
 f.markets[key]={key,country:s.country,city:L.city,kind:L.kind,operation:'rent',created:t,expires:t+3,listings:[L]};
 try{quiet385('home|'+pl.id,()=>rentHouse41(L));}
 finally{delete f.markets[key];}
 if(Z385.nofit)return 'week';
 return s.housing?.mode==='rent'&&s.housing.active&&s.housing.listing41?.id===q0.id?'':'other';
}
function exec385(z){
 const pl=z.plan,t=t385();
 if(!pl)return;
 // Срок прошёл без шага (откат на прежнюю сборку, пропущенные месяцы) — план тихо снимается.
 if(pl.at<t){hist385(z,{k:pl.k,t,ok:0,why:'stale'});z.plan=null;return;}
 if(pl.at!==t)return;
 const cash=cashStart385();
 let why=ready385(pl,cash),ok=false;
 // Повод ушёл — план тихо снимается (без записи и без паузы: после расставания «Жить вместе» можно задумать снова).
 if(why==='gone'){hist385(z,{k:pl.k,t,ok:0,why});z.plan=null;return;}
 // Болезнь или отъезд в месяц шага — шаг откладывается на месяц (не больше plans385Cfg.shift раз).
 if((why==='ill'||why==='away')&&fin385(pl.sh)<C385.shift){pl.sh=fin385(pl.sh)+1;pl.at=t+1;return;}
 if(!why){
  if(pl.k==='biz')why=doBiz385(pl);
  else if(pl.k==='study'){ok=doStudy385(pl);why=ok?'':'noPlace';}
  else if(pl.k==='together')why=doTogether385(pl);
  else if(pl.k==='home')why=doHome385(pl);
  ok=!why;
 }
 z.plan=null;
 if(ok)z.ok[pl.k]=fin385(z.ok[pl.k])+1;
 hist385(z,{k:pl.k,t,ok:ok?1:0,why:why||undefined});
 const X=T385.what[pl.k];
 // Получилось — запись пишет сама прежняя функция («Документы отправлены», переезд, «Открыто своё дело»).
 // Не вышло — этот вид герой сам не задумывает again месяцев (без «Не вышло» каждые полгода).
 if(!ok)(z.no??={})[pl.k]=t;
 if(!ok&&why!=='asked'){
  log385(fill385(T385.failTitle,{X}),fill385(T385.fail[why]||T385.fail.other));
 }
}
function plan385(z){
 const t=t385();
 if(z.plan||ago385(z.last)<C385.gap)return false;
 if(free385())return false;
 for(const k of ['biz','together','home','study']){
  if(!lvOk385(k)||ago385(z.no?.[k])<C385.again)continue;
  let c0=null;try{c0=cands385[k]();}catch(e){console.error(e);c0=null;}
  if(!c0)continue;
  const mu=mul385(k),p=Math.min(C385.cap,C385.p[k]*mu.m);
  if(!(h385('plan|'+k+'|'+t)<p))continue;
  if(k==='home'){const hx=homePick385();if(!hx)continue;c0.x={...c0.x,...hx};} // 385.1
  let at=t+C385.lead;
  if(k==='study'&&fin385(s.age)<17){const mo=((fin385(s.birthMonth)-fin385(s.clock.month))%12+12)%12||12;at=Math.max(at,t+mo+1);}
  const pl={id:'pl385-'+t,k,at,t0:t,w:c0.w,top:mu.top,cc:c0.cc||s.country,x:c0.x};
  z.plan=pl;z.last=t;count385(z,k,false);
  const X=T385.what[k],D=dIn385(at),W=why385(c0.w,mu.top);
  const cost=costAt385(pl);
  const tx=k==='biz'?fill385(T385.text.biz,{X:'«'+pl.x.name+'» ('+String(pl.x.label).toLowerCase()+')',D,M:money(fin385(cost)),W})
   :k==='study'?fill385(T385.text.study,{X:pl.x.label,D,W})
   :k==='together'?fill385(T385.text.together,{N:pl.x.name,D,W})
   :fill385(T385.text.home,{X:homeDesc385(pl.x.q),M:money(fin385(pl.x.q?.rent)),S:money(fin385(cost)),D,W});
  log385(fill385(T385.title,{X}),tx);
  return true;
 }
 return false;
}

// ---------- месяц ----------
function month385(){
 if(!on385())return;
 const z=st385(),t=t385();
 if(z.mt===t)return;
 z.mt=t;
 try{exec385(z);}catch(e){console.error(e);}
 if(lvl385()==='off')return;
 try{job385(z);}catch(e){console.error(e);}
 try{plan385(z);}catch(e){console.error(e);}
}
if(B385.advanceMonth)advanceMonth=function(...a){
 const keep=Z385.inM,go=!!(s&&!s.dead&&s.clock);
 if(go)Z385.inM={s,T:s.clock.ticks,cash:s.cash};
 try{return B385.advanceMonth.apply(this,a);}finally{Z385.inM=keep;}
};
if(B385.autonomousMonth)autonomousMonth=function(...a){
 const out=B385.autonomousMonth.apply(this,a);
 try{month385();}catch(e){window.__err385=String(e&&e.stack||e);console.error(e);}
 return out;
};
// ---------- прогноз и «Финансы» ----------
// В месяце плана — его цена строкой «Уходит» (если шаг пройдёт по деньгам к началу месяца); прогноз 27514 и
// monthlyBudget считают её так же, как спишет месяц.
// Месяц, на который придётся шаг, если смотреть с тика t: в месяцы раньше t, когда герой болен или в отъезде, шаг
// откладывается на месяц (как exec385), не больше plans385Cfg.shift раз. free385 в прогнозе — по сроку болезни.
function effAt385(pl,t){
 let a=pl.at,sh=fin385(pl.sh);
 while(a<t&&sh<C385.shift){const f=free385(a);if(f!=='ill'&&f!=='away')break;a++;sh++;}
 return a;
}
function due385(){
 const z=rd385(),pl=z?.plan,t=t385();
 if(!pl||!on385()||effAt385(pl,t)!==t)return 0;
 const c0=cost385(pl);if(!(c0>0))return 0;
 return ready385(pl,cashStart385(),t)?0:c0;
}
// Цена шага по ценам его месяца (как спишет шаг), а не дня решения.
function costAt385(pl){
 const T=t385();
 try{if(pl.at>T&&typeof at27514==='function'&&Z385.fcT==null)return at27514(pl.at-T,()=>cost385(pl));}catch(e){}
 return cost385(pl);
}
// Прогноз: настоящий тик для free385 (болезнь — по сроку от него).
if(typeof at27514==='function'){
 const b=at27514;
 at27514=function(k,...rest){
  const keep=Z385.fcT;
  if(keep==null&&s?.clock)Z385.fcT=s.clock.ticks;
  try{return b.call(this,k,...rest);}finally{Z385.fcT=keep;}
 };
}
// ---------- 385.1: прогноз после шага «своё жильё» ----------
// Месяц шага a0 (с отсрочкой effAt385): шаг пройдёт, если ready385 пуст по деньгам к началу этого месяца — решение
// запоминается в строке прогноза этого месяца (Z385.fcH), дальше прогноз считает месяцы после шага при новом жилье
// (asHome385 — копия s.housing с объявлением плана, всё возвращается). Без строки прогноза (monthlyBudget и т. п.) —
// решение на тике шага по нынешнему счёту.
function homePl385(){const pl=rd385()?.plan;return pl&&pl.k==='home'&&pl.x?.q&&on385()?pl:null;}
function homeOk385(pl,T,a0){
 const m=Z385.fcH;
 if(m&&m.T===T&&m.a0===a0&&m.id===pl.id)return m.ok;
 try{return typeof B385at27514==='function'&&a0>T?!B385at27514(a0-T,()=>ready385(pl,s.cash,a0)):!ready385(pl,s.cash,a0);}catch(e){return false;}
}
// Строки месяца после переезда: s.housing — как оставит rentHouse41 (съёмное по объявлению плана, договор с месяца шага),
// партнёр не живёт с вами (leaveHome); договорённость с родителями (parentLiving17) и журнал договоров — как были.
function asHome385(pl,a0,fn){
 const q=pl.x.q,h=s.housing,f=s.family17,had=f&&Object.prototype.hasOwnProperty.call(f,'household'),hh=f?.household;
 const fin=s.finance40,leases=fin?.leases,serial=fin?.leaseSerial;
 const P=typeof currentPartner==='function'?currentPartner():null,pc=P?P.cohabit:undefined;
 const occ=h.occupant&&typeof living==='function'?living(h.occupant):null,oc=occ?occ.cohabit:undefined;
 let dep=0;try{dep=fin385(houseMoveQuote41(q).deposit);}catch(e){dep=fin385(q.rent);}
 const nh={...h};delete nh.listing41;delete nh.maintenance41;delete nh.deposit43;
 Object.assign(nh,{mode:'rent',active:true,room40:q.kind==='room',city:q.city,area:q.area,propertyId:null,occupant:null,deposit:dep,depositCountry:s.country,
  listing41:{...JSON.parse(JSON.stringify(q)),created:a0,expires:a0+3},maintenance41:{since:a0,next:a0+18,lastCheck:-1,lastMajor:-1000,issue:null,history:[]}});
 try{
  s.housing=nh;if(P)P.cohabit=false;if(occ)occ.cohabit=false;if(fin&&Array.isArray(leases))fin.leases=leases.map(x=>x&&typeof x==='object'?{...x}:x);
  return fn();
 }finally{
  s.housing=h;if(P)P.cohabit=pc;if(occ)occ.cohabit=oc;
  if(fin){if(Array.isArray(leases))fin.leases=leases;fin.leaseSerial=serial;}
  if(f){if(had)f.household=hh;else delete f.household;}
 }
}
const B385at27514=typeof at27514==='function'?at27514:null;
if(B385at27514){
 at27514=function(k,fn,cash,...rest){
  const pl=homePl385();
  if(!pl||!s?.clock||typeof fn!=='function')return B385at27514.call(this,k,fn,cash,...rest);
  const T=s.clock.ticks,tk=T+k,a0=effAt385(pl,tk);
  if(tk===a0&&Number.isFinite(cash))return B385at27514.call(this,k,function(...a){
   try{Z385.fcH={T,a0,id:pl.id,ok:!ready385(pl,cashStart385(),a0)};}catch(e){}
   return fn.apply(this,a);
  },cash,...rest);
  if(tk>a0&&homeOk385(pl,T,a0))return B385at27514.call(this,k,function(...a){return asHome385(pl,a0,()=>fn.apply(this,a));},cash,...rest);
  return B385at27514.call(this,k,fn,cash,...rest);
 };
}
if(B385.lines27514)lines27514=function(...a){
 const L=B385.lines27514.apply(this,a);
 try{
  if(L&&!L.minor&&Array.isArray(L.out)&&adult385()){
   const v=due385();
   if(v>=.5){const pl=rd385().plan;L.out.push({id:'plans385',label:fill385(T385.line,{X:T385.what[pl.k]}),v,note:T385.lineNote});}
  }
 }catch(e){console.error(e);}
 return L;
};
if(B385.forecast27514)forecast27514=function(...a){
 const out=B385.forecast27514.apply(this,a);
 try{
  const pl=rd385()?.plan;
  if(pl&&on385()&&Array.isArray(out)){
   // 385.1: у жилья — месяц шага с учётом отсрочки и правда ли он пройдёт (решение месяца шага в этом прогнозе).
   const T=t385(),a0=pl.k==='home'?effAt385(pl,T+out.length+1):pl.at,okH=pl.k==='home'?homeOk385(pl,T,a0):true;
   const note=okH?T385.note[pl.k]:T385.noteNo[pl.k];
   for(const r of out)if(r&&r.tick===a0&&note&&!r.notes.includes(note))r.notes.push(note);
  }
 }catch(e){console.error(e);}
 return out;
};

// ---------- «Ожидают ответа»: свой план ----------
function item385(){
 const pl=rd385()?.plan;
 if(!pl||!on385()||pl.at<t385()||gone385(pl))return [];
 return [{ref:{kind:'plan385',id:pl.id},q:{status:'offered'},title:fill385(T385.item,{X:T385.what[pl.k]}),note:fill385(T385.itemNote,{D:dIn385(pl.at)}),expires:pl.at}];
}
function planMenu385(id){
 const pl=rd385()?.plan;if(!pl||pl.id!==id){try{closeModal();}catch(e){}return;}
 const X=T385.what[pl.k],c0=costAt385(pl);
 const what=pl.k==='biz'?'«'+pl.x.name+'» · '+pl.x.label:pl.k==='study'?pl.x.label:pl.k==='together'?pl.x.name:pl.x.q?homeDesc385(pl.x.q):pl.x.city;
 const rows=[{label:T385.rowWhat,value:what},{label:T385.rowWhen,value:dIn385(pl.at)}];
 if(pl.k==='home'&&pl.x.q)rows.push({label:T385.rowRent,value:money(fin385(pl.x.q.rent))+'/мес.'});
 if(c0>0)rows.push({label:T385.rowCost,value:money(c0)});
 rows.push({label:T385.rowWhy,value:why385(pl.w,pl.top)});
 const title=fill385(T385.menuTitle,{X});
 if(typeof nextCard273!=='undefined')nextCard273={kind:'plans385',area:T385.what[pl.k],title,h2:'hide',build:()=>({text:false,sub:T385.menuText,rows,main:[T385.keep,T385.cancel],foot:[]})};
 try{
  show(title,T385.menuText,[
   {label:T385.keep,fn:()=>closeModal()},
   {label:T385.cancel,fn:()=>{const z=st385();if(z.plan?.id===id){hist385(z,{k:pl.k,t:t385(),ok:0,why:'cancel'});z.plan=null;(z.no??={})[pl.k]=t385();log(fill385(T385.cancelRec,{X}),T385.cancelText,'Решение');}save();closeModal();render();}}
  ]);
 }finally{if(typeof nextCard273!=='undefined')nextCard273=null;}
}
window.planMenu385=planMenu385;
if(B385.decisionItems24)decisionItems24=function(...a){
 const list=B385.decisionItems24.apply(this,a);
 try{const add=item385();if(!Array.isArray(list)||!add.length)return list;return typeof merge27571==='function'?merge27571(list,add):[...list,...add];}catch(e){console.error(e);return list;}
};
if(B385.decisionRecord24)decisionRecord24=function(ref,...a){return ref?.kind==='plan385'?{status:'offered'}:B385.decisionRecord24.call(this,ref,...a);};
if(B385.decisionActive24)decisionActive24=function(ref,...a){return ref?.kind==='plan385'?item385().some(i=>i.ref.id===ref.id):B385.decisionActive24.call(this,ref,...a);};
if(B385.openDecision24)openDecision24=function(kind,id,...a){return kind==='plan385'?planMenu385(id):B385.openDecision24.call(this,kind,id,...a);};
if(B385.dismissKind59)dismissKind59=function(ref,...a){return ref?.kind==='plan385'?(decisionActive24(ref)?'snooze':null):B385.dismissKind59.call(this,ref,...a);};
if(B385.topic270)topic270=function(ref,q,...a){return ref?.kind==='plan385'?'plan385':B385.topic270.call(this,ref,q,...a);};

// ---------- новая жизнь и продолжение ----------
if(B385.transformLife274)transformLife274=function(F,O,...rest){
 const out=B385.transformLife274.call(this,F,O,...rest);
 try{if(F&&typeof F==='object')delete F.plans385;}catch(e){}
 return out;
};

// ---------- «Настройки» → «Самостоятельность»: свои планы за год ----------
if(B385.autoMenu325)autoMenu325=function(...a){
 const sh=show;
 show=function(title,text,opts,...rest){
  try{
   if(s&&typeof T325==='object'&&title===T325.title&&on385()){
    const y=s.plans385?.y,n=y&&y.a===s.age?fin385(y.n):0;
    text=String(text??'')+'\n'+(n?fill385(T385.year,{X:n}):T385.yearNone);
   }
  }catch(e){}
  return sh.call(this,title,text,opts,...rest);
 };
 try{return B385.autoMenu325.apply(this,a);}finally{show=sh;}
};

// ---------- «Что изменилось» 351 ----------
// Цена шага тратится вне monthlyFinance (в autonomousMonth) и подписана «Свои планы»; в «Обычный месяц» (plan351 — строки
// lines27514) её строка не идёт — иначе трата видна дважды.
if(typeof plan351==='function'){
 const b=plan351;
 plan351=function(...a){
  const o=b.apply(this,a);
  try{const pre=String(T385.line).split('{X}')[0];if(o&&Array.isArray(o.out))o.out=o.out.filter(x=>!String(x?.[0]||'').startsWith(pre));}catch(e){}
  return o;
 };
}
