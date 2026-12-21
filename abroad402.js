'use strict';
// 402 «Предложение работы из другой страны» (владелица согласилась 20.12). Входящее предложение 297 может прийти от
// работодателя из другой страны:
// • удалённо, из дома — если работа удалённая по долям 336 страны работодателя и типу профессии; зарплата — как у 336:
//   местная ставка работодателя по курсу и с пересчётом по месту жизни (та же формула, что geoMul336). Вакансия — в
//   стране героя (валюта работы — страна жительства, как у работы, уехавшей с вами по 336), при выходе у работы
//   s.job.remote336 {emp, wp, mul, t, cc} — дальше её ведут обёртки 336 (переезд к работодателю, круг коллег и т. д.);
// • с переездом — вакансия в стране работодателя (формат «За рубежом · релокация»); принятое предложение — заявка на
//   рабочее разрешение по офферу, которую подаёт работодатель (сбор — его): срок и шанс по стране (abroad402Permit),
//   бросок h2752 — число на карточке = исход; решение — прежний конец дела pathPermit (trajectory16); отказ —
//   предложение отозвано. Переезд — прежним путём «Работа» (moveOptions68 → moveConfirm68: жильё, машина 273.7, дети,
//   партнёр 275.78, питомцы, потери), выход — прежний startJob16.
// Кому: 21–60 лет, работающим (по своей профессии) и без работы (по профессии последней работы), если такую вакансию
// там вам дали бы — jobEligibility16 со всеми обёртками: диплом и признание 310, допуск, язык работы страны или
// английский там, где его принимает 310. Страны — только готовые (liveCountries357), по весам: соседи, язык, право
// работать, богаче; путь невозможен (запрет выезда 341, служба 333, под стражей, запрет въезда) — без переезда.
// Частота — свой бросок месяца (h2752), не от броска 297, не чаще раза в 36 мес. и через 12 мес. после любого входящего.
// Отрисовка и окна не пишут в s; случайные числа игры не тратятся (сборка вакансии — под calm282, броски — h2752).
// Под navigator.webdriver без window.__abroad402On всё новое выключено.
const B402={};
for(const k of ['inboundOffer','acceptJob16','startJob16','vacancyBuild273','decisionItems24','advanceMonth',
 'transformLife274','relocationCard68','cancelTask','cancelRows27576','applyPermit16'])B402[k]=typeof window[k]==='function'?window[k]:null;
const C402=abroad402Cfg,T402=abroad402T;

// ---------- общее ----------
function wd402(){try{return !!navigator.webdriver;}catch(e){return false;}}
function on402(){
 if(typeof s==='undefined'||!s||s.dead||!s.clock||!s.path16)return false;
 try{if(wd402())return !!window.__abroad402On;}catch(e){return false;}
 return true;
}
function h402(k){return typeof h2752==='function'?h2752('402|'+k):.5;}
function fin402(x,d=0){x=Number(x);return Number.isFinite(x)?x:d;}
function clamp402(x,a,b){return Math.max(a,Math.min(b,x));}
function t402(){return fin402(s?.clock?.ticks);}
function fill402(str,o={}){
 str=String(str??'');
 const f=s?.gender==='f';
 str=str.replace(/\[([^\[\]|]*)\|([^\[\]]*)\]/g,(m,a,b)=>f?b:a);
 for(const [k,v] of Object.entries(o))str=str.split('{'+k+'}').join(String(v??''));
 return str;
}
function cname402(cc){return countries[cc]?.name||cc;}
function gen402(cc){return (typeof migr332Gen!=='undefined'&&migr332Gen[cc])||cname402(cc);}
function in402(cc){return typeof inCountry27536==='function'?inCountry27536(cc):'в '+cname402(cc);}
function inM402(t){return typeof inMonth273==='function'?inMonth273(t):'через '+Math.max(0,t-t402())+' мес.';}
function since402(t){return typeof sinceMonth273==='function'?sinceMonth273(t):'через '+Math.max(0,t-t402())+' мес.';}
function moneyIn402(v,cc){return Math.round(fin402(v)).toLocaleString('ru-RU')+'\u00a0'+(countries[cc]?.currency||'');}
function title402(t){return typeof jobTitle270==='function'?jobTitle270(t):String(t||'');}
function z402(){s.abroad402??={v:402,n:0,last:null};return s.abroad402;}
function rec402(title,text,major=true){
 const on=typeof ctx277!=='undefined'&&Array.isArray(ctx277);
 if(on)ctx277.push('abroad402');
 try{log(title,text,'Работа',major);}finally{if(on){const i=ctx277.lastIndexOf('abroad402');if(i>=0)ctx277.splice(i,1);}}
}
function calm402(fn){return typeof calm282==='function'?calm282(fn):fn();}
function permit402(cc){const r=abroad402Permit[cc]||abroad402PermitDef;return {m:Math.max(1,Math.round(fin402(r[0],3))),p:clamp402(fin402(r[1],.8),.05,.99),c:r[2]||'C',src:r[3]||''};}
function isA402(a){return !!(a&&a.vacancy&&a.vacancy.abroad402);}

// ---------- кто и откуда ----------
// Путь с переездом невозможен: возраст, запрет выезда 341, служба 333, под стражей, запрет въезда после выезда 30.
function moveBlock402(cc){
 if(s.age<18)return true;
 try{if(typeof banNow341==='function'&&banNow341())return true;}catch(e){}
 try{if(typeof svc333==='function'&&svc333(t402()))return true;}catch(e){}
 try{if(typeof courtCustody94==='function'&&courtCustody94())return true;}catch(e){}
 const ban=s.crisis29?.reentry30?.[cc];
 if(Number.isFinite(ban)&&t402()<ban&&!(typeof citizenRight31==='function'&&citizenRight31(cc)))return true;
 return false;
}
// Свободен ли сейчас: служба, стража, пенсия — предложения нет.
function busy402(){
 try{if(typeof svc333==='function'&&svc333(t402()))return true;}catch(e){}
 try{if(typeof courtCustody94==='function'&&courtCustody94())return true;}catch(e){}
 try{if(typeof retired283==='function'&&retired283())return true;}catch(e){}
 return false;
}
// Профессия: своя (работает) или последней работы (без работы). Нет — предложения нет.
function prof402(){
 if(s.job){
  if(typeof curPay297!=='function'||!(curPay297()>0))return null;
  const p=typeof ownProf297==='function'?ownProf297(s.job):null;
  return p&&p.id?p:null;
 }
 const ids=typeof idleProf297==='function'?idleProf297().profs:[];
 for(const id of ids){const p=profession16(id);if(p)return p;}
 return null;
}
function region402(cc){return (typeof countryRegistry356!=='undefined'&&countryRegistry356.meta?.[cc]?.region)||(typeof travelRegions52!=='undefined'&&travelRegions52[cc])||'';}
function near402(a,b){return typeof near364!=='undefined'&&Array.isArray(near364)&&near364.some(([x,y])=>x===a&&y===b||x===b&&y===a);}
function wageE402(cc){
 if(typeof wageE336==='function')return wageE336(cc);
 try{return fin402(countries[cc].wage)*fin402(fxRate86(cc,'nl'),1);}catch(e){return 1;}
}
// Вес страны работодателя: соседи, язык, право работать там, богаче — привлекательнее.
function weight402(E,H){
 const W=C402.w;let w=1;
 const rh=region402(H);
 if(near402(H,E))w*=W.near;else if(rh&&region402(E)===rh)w*=W.region;
 const L=country16?.[E]?.[0];
 const lv=l=>{try{return level16(l);}catch(e){return 0;}};
 const alt=typeof workAlt27912!=='undefined'?workAlt27912[E]:null;
 if(L&&lv(L)>=3)w*=W.lang;
 else if(lv('en')>=3&&(L==='en'||alt==='en'))w*=W.en;
 else w*=W.none;
 try{if(typeof citizenRight31==='function'&&citizenRight31(E))w*=W.free;}catch(e){}
 const R=wageE402(E)/Math.max(1e-9,wageE402(H));
 w*=clamp402(Math.pow(R>0?R:1,W.richPow),W.richMin,W.richMax);
 return w;
}
// Страны по весам: «гонка экспонент» по h2752 — порядок без повторов, тяжёлые чаще впереди.
function order402(H,key){
 const all=typeof liveCountries357==='function'?liveCountries357(Object.keys(countries)):Object.keys(countries);
 return all.filter(E=>E!==H&&countries[E]&&cities[E]?.length&&country16?.[E])
  .map(E=>({E,r:-Math.log(Math.max(1e-12,h402('ord|'+key+'|'+E)))/Math.max(1e-9,weight402(E,H))}))
  .sort((a,b)=>a.r-b.r).map(o=>o.E);
}
// Доля «удалённо из дома» у работодателя страны E для профессии p (как 336: доля полностью удалённой × тип × k).
function remoteShare402(E,p){
 try{
  if(typeof fmtAllowed336!=='function'||!fmtAllowed336(p.id,'remote'))return 0;
  const sh=typeof share336==='function'?share336(E):{r:.03};
  return clamp402(fin402(sh.r)*fin402(mul336(p.id))*C402.remote.k,C402.remote.min,C402.remote.max);
 }catch(e){return 0;}
}
// Пересчёт по месту жизни: та же формула, что geoMul336 (доля работодателей, коэффициент, пол).
function geo402(E,H,key){
 const A=typeof remote336Cfg!=='undefined'?remote336Cfg.abroad:{geo:.4,geoK:.5,geoMin:.65};
 const R=wageE402(H)/Math.max(1e-9,wageE402(E));
 // 402: при найме из дома (а не у переехавшего с работой, как 336) ставку пересчитывает каждый такой работодатель.
 if(R>=1)return 1;
 return clamp402(1-A.geoK*(1-R),A.geoMin,1);
}

// ---------- сборка предложения (чистая: s не меняет, кроме path16 на время рынка, — как 297) ----------
function src402(key,E){
 const list=['recruiter','recruiter'];
 if((path16().experience?.projects||[]).length)list.push('work');
 try{if(s.people.some(p=>p&&p.alive&&!(typeof archived27527==='function'&&archived27527(p))&&p.country===E&&p.contexts48&&Object.keys(p.contexts48).some(k=>/^work:/.test(k))))list.push('colleague');}catch(e){}
 const k=list[Math.floor(h402('src|'+key)*list.length)%list.length];
 return {key:k,text:fill402(T402.src[k],{G:gen402(E),IN:in402(E)})};
}
function try402(E,p,key){
 const H=s.country;
 const remote=remoteShare402(E,p)>0&&h402('rm|'+key+'|'+E)<remoteShare402(E,p);
 if(!remote&&moveBlock402(E))return null;
 const list=typeof market297==='function'?market297(p.field,'abroad',E):[];
 const own=list.filter(v=>v&&v.country===E&&v.profession===p.id&&!v.entry45&&!v.campus31);
 const t=own.find(v=>(v.fraction28??1)===1)||own[0];
 if(!t)return null;
 const j=s.job,F=j&&typeof jobFrac297==='function'?Math.min(1,jobFrac297(j).f):1;
 const fullE=t.fullHours28||40,full=fin402(t.salaryFull28,t.salary/(t.fraction28||1));
 const u=C402.up[0]+(C402.up[1]-C402.up[0])*h402('up|'+key);
 const SE=full*F*(1+u);
 const ecity=t.city;
 let v={...t,city:ecity,area:'center',format:'abroad',allowedCountries:[E]};
 if(j&&v.experience45)v.experience45=0;
 if(typeof setHours297==='function')setHours297(v,Math.max(1,Math.round(fullE*F)));
 let geo=1,SH=SE*fxRate86(E,H);
 if(remote){
  geo=geo402(E,H,key);SH=SE*fxRate86(E,H)*geo;
  v={...v,country:H,city:residenceCity(),area:s.housing?.area||'center',format:'remote',allowedCountries:[H]};
  if(typeof setPay297==='function')setPay297(v,SH);else v.salary=Math.round(SH);
 }else if(typeof setPay297==='function')setPay297(v,SE);else v.salary=Math.round(SE);
 // Работающему — не хуже нынешнего: удалённо — по курсу, с переездом — с поправкой на цены стран.
 const cur=j&&typeof curPay297==='function'?curPay297():null;
 if(cur>0){
  if(remote){if(v.salary<cur*C402.better)return null;}
  else{
   const cE=fin402(countries[E]?.cost),cH=fin402(c()?.cost);
   if(!(cE>0&&cH>0)||v.salary/cE<cur/cH*C402.better)return null;
  }
 }
 // Требования вакансии — со всеми обёртками (диплом и признание 310, допуск, язык работы).
 if(typeof eligible297==='function'?!eligible297(v):(jobEligibility16(v).why||[]).length)return null;
 let emp=v.employer;
 try{if(typeof employerFor271==='function'){const n=employerFor271(E,ecity,p.id,'402|'+key);if(n)emp=n;}}catch(e){}
 if(emp&&s.job&&[s.job.employer,s.job.company18?.name].includes(emp))emp=null;
 if(emp)v.employer=emp;
 const src=src402(key,E);
 v.id='vac-abroad402-'+String(key).replace(/\|/g,'-');
 v.source=src.text.charAt(0).toUpperCase()+src.text.slice(1).replace(/\.$/,'');
 v.expires=t402()+C402.expires;
 const P=permit402(E);
 const need=!remote&&!(typeof permission16==='function'&&permission16(E,'work'));
 const reason=!remote&&cur>0&&localAmount16(v.salary,v.country)<cur?fill402(T402.cheaper,{IN:in402(E)}):'';
 v.inbound297={kind:'abroad',reason,change:'',cur:cur>0?Math.round(cur):null,pct:cur>0?Math.round((localAmount16(v.salary,v.country)/cur-1)*100):null,rank:1,from:null,src:src.key,person:null};
 v.abroad402={v:402,cc:E,city:ecity,how:remote?'remote':'move',salE:Math.round(SE),geo,need,w0:wIdx402(remote?H:E),m:need?P.m:0,p:need?P.p:1,roll:need?h402('perm|'+v.id):0,src:src.key};
 return v;
}
// Индекс зарплат 294 страны на сегодня (без индекса — null): предложение держит сумму в деньгах дня, когда пришло.
function wIdx402(cc){try{const w=typeof idx294==='function'?idx294(cc,'w'):null;return Number.isFinite(w)&&w>0?w:null;}catch(e){return null;}}
function build402(tick=t402()){
 if(!s||s.dead||!countries[s.country])return null;
 if(s.age<C402.age[0]||s.age>=C402.age[1]||busy402())return null;
 const p=prof402();if(!p)return null;
 const key=tick+'|'+(s.job?.professionId||'-');
 const order=order402(s.country,key).slice(0,C402.tries);
 for(const E of order){
  let v=null;try{v=try402(E,p,key);}catch(e){console.error(e);}
  if(v)return v;
 }
 return null;
}

// ---------- месяц ----------
function live402(){return (path16().jobApplications||[]).some(a=>isA402(a)&&['interview','interviewing','offered','accepted'].includes(a.status));}
function month402(){
 const t=t402(),x=path16();
 if(s.age<C402.age[0]||s.age>=C402.age[1])return;
 // Отметку 297 (x.lastInbound) только читаем: своя пауза — s.abroad402.last; 297 своё бросает как раньше.
 if(x.lastInbound===t)return;                       // 297 уже прислало предложение в этом месяце
 if(t-fin402(x.lastInbound,-999)<C402.inGap)return;
 const z=s.abroad402;
 if(z&&Number.isFinite(z.last)&&t-z.last<C402.gap)return;
 if(live402())return;
 const r=s.job&&typeof rank27524==='function'?Math.max(1,rank27524(s.job)):0;
 const p=C402.base*(s.job?1:C402.idle)*(C402.rank[r]||1);
 if(!(h402('m|'+t)<p))return;
 let v=null;try{v=calm402(()=>build402(t));}catch(e){console.error(e);}
 if(!v)return;
 const e=jobEligibility16(v);if(e.why.length)return;
 const Z=z402();Z.last=t;Z.n=fin402(Z.n)+1;
 x.jobApplications.push({id:id16('inbound'),vacancy:v,status:'interview',probability:e.probability,interviewRoll:h402('iv|'+v.id),expires:t+C402.expires,abroad402:1});
 const A=v.abroad402,E=A.cc,cur=typeof curMonth297==='function'?curMonth297():null;
 const how=A.how==='remote'?T402.howRemote:fill402(A.need?T402.howMove:T402.howMoveFree,{CITY:A.city,C:cname402(E)});
 rec402(fill402(T402.rec,{C:cname402(E)}),fill402(T402.recText,{X:title402(v.title),E:v.employer||'',SRC:lower402(v.source)+'.',HOW:how,M:money(localAmount16(v.salary,v.country)/12),
  NOW:s.job&&Number.isFinite(cur)?fill402(T402.now,{M:money(cur)}):''}));
}
function lower402(t){t=String(t||'');return /^[А-ЯЁ][а-яё]/.test(t)?t.charAt(0).toLocaleLowerCase('ru')+t.slice(1):t;}
if(B402.inboundOffer)inboundOffer=function(...a){
 const out=B402.inboundOffer.apply(this,a);
 try{if(on402())month402();}catch(e){console.error(e);}
 return out;
};

// ---------- принятие с переездом: разрешение оформляет работодатель ----------
function sponsorApp402(a){return (path16().permitApplications||[]).find(q=>q&&q.sponsor402===a.id)||null;}
function permitTask402(q){return q?(s.clock.tasks||[]).find(t=>t&&t.kind==='pathPermit'&&t.application===q.id&&!['completed','cancelled'].includes(t.state)):null;}
function permitEnd402(q){
 const k=permitTask402(q);
 if(k)return (Number.isFinite(k.calendarStart68)?k.calendarStart68:t402()-Math.floor(k.progress||0))+(k.duration||3);
 return fin402(q?.started68,t402())+fin402(q?.m402,3);
}
function sponsor402(a){
 const x=path16(),v=a.vacancy,A=v.abroad402,E=A.cc,t=t402();
 if(A.how!=='move')return;
 if(typeof permission16==='function'&&permission16(E,'work')){
  a.expires=Math.max(fin402(a.expires),t+C402.hold);
  rec402(fill402(T402.permitFreeRec,{C:cname402(E)}),fill402(T402.permitFreeRecText,{X:title402(v.title)}));
  return;
 }
 if(sponsorApp402(a))return;
 // Ваша заявка в эту страну уже рассматривается — работодатель ждёт её решения (а не подаёт вторую).
 const ex=(x.permitApplications||[]).find(q=>q&&q.country===E&&q.status==='submitted');
 if(ex){
  a.adopt402=ex.id;a.expires=Math.max(fin402(a.expires),Math.max(t,permitEnd402(ex))+C402.hold);
  rec402(fill402(T402.permitRec,{C:cname402(E)}),fill402(T402.permitWaitRecText,{D:inM402(Math.max(t,permitEnd402(ex)))}));
  return;
 }
 delete a.adopt402;
 const q={id:id16('permit'),kind:'work',source:a.id,country:E,probability:A.p,roll:A.roll,status:'submitted',started68:t,sponsor402:a.id,m402:A.m};
 x.permitApplications.push(q);
 x.retry??={};x.retry['permit-work-'+E]=Math.max(fin402(x.retry['permit-work-'+E]),t+A.m);
 task16('pathPermit','Разрешение · '+cname402(E),A.m,{application:q.id},0);
 a.expires=Math.max(fin402(a.expires),t+A.m+C402.hold);
 rec402(fill402(T402.permitRec,{C:cname402(E)}),fill402(T402.permitRecText,{E:v.employer||'Работодатель',D:inM402(t+A.m),P:Math.round(A.p*100)}));
}
// Отзыв предложения: отказ в разрешении или вы отменили оформление.
function withdraw402(a,cc,text,noRetry=false){
 const x=path16(),t=t402();
 a.status='withdrawn402';
 if(!noRetry){x.retry??={};x.retry['permit-work-'+cc]=Math.max(fin402(x.retry['permit-work-'+cc]),t+C402.retry);}
 rec402(fill402(T402.withdrawn,{C:cname402(cc)}),fill402(text,{IN:in402(cc),X:title402(a.vacancy.title),D:since402(t+C402.retry),C0:in402(a.vacancy.country)}));
}
if(B402.acceptJob16)acceptJob16=function(id,...rest){
 const a=(s?.path16?.jobApplications||[]).find(q=>q&&q.id===id),before=a?.status;
 const out=B402.acceptJob16.call(this,id,...rest);
 try{if(on402()&&isA402(a)&&before!=='accepted'&&a.status==='accepted')sponsor402(a);}catch(e){console.error(e);}
 return out;
};
// Решение по разрешению пришло (прежний конец дела pathPermit): отказ — предложение отозвано. И ещё каждый месяц:
// индексация суммы предложения с переездом, удалённое предложение после вашего переезда, заявка, которую ждал работодатель.
function permits402(){
 const x=path16(),t=t402();
 for(const q of x.permitApplications||[]){
  if(!q||!q.sponsor402||q.done402||!['approved','rejected'].includes(q.status))continue;
  q.done402=t;
  const a=(x.jobApplications||[]).find(j=>j&&j.id===q.sponsor402);if(!a)continue;
  if(q.status==='rejected'&&a.status==='accepted')withdraw402(a,q.country,T402.withdrawnText);
  else if(q.status==='approved')hours402(a,q.country);
 }
 for(const a of x.jobApplications||[]){
  if(!isA402(a)||!['interview','interviewing','offered','accepted'].includes(a.status))continue;
  const v=a.vacancy,A=v.abroad402;
  // а) уехали из страны до выхода на удалённую работу — работодатель нанимал живущих там.
  if(A.how==='remote'&&v.country!==s.country){withdraw402(a,A.cc,T402.goneText,true);continue;}
  // б) сумма — в деньгах дня предложения: индекс зарплат 294 страны вакансии вырос — сумма тоже (не меньше показанного).
  const w=wIdx402(v.country);
  if(w&&Number.isFinite(A.w0)&&A.w0>0&&w>A.w0){const k=w/A.w0;v.salary=Math.round(fin402(v.salary)*k);if(Number.isFinite(v.salaryFull28))v.salaryFull28=Math.round(v.salaryFull28*k);if(A.how==='remote')A.salE=Math.round(fin402(A.salE)*k);A.w0=w;}
  // в) работодатель ждал вашу заявку: решение пришло — разрешения на работу нет, подаёт сам.
  if(a.adopt402&&a.status==='accepted'){
   const q=(x.permitApplications||[]).find(z=>z&&z.id===a.adopt402);
   if(!q||q.status!=='submitted'){delete a.adopt402;if(typeof permission16==='function'&&permission16(A.cc,'work'))hours402(a,A.cc);else sponsor402(a);}
  }
 }
}
// Разрешение по найму — на часы этой работы (прежний конец дела даёт 40 ч/нед., а неделя страны бывает длиннее: ЮАР 45, ОАЭ 48).
function hours402(a,cc){
 const x=path16(),t=t402(),h=fin402(a.vacancy.hours28,40);
 a.expires=Math.max(fin402(a.expires),t+C402.hold);
 for(const p of x.permits||[])if(p&&p.country===cc&&p.basis==='work'&&p.source===a.id&&fin402(p.workHours,40)<h)p.workHours=h;
}
// Отменили дело «Разрешение · Страна» — работодатель отзывает предложение (иначе прежняя заявка без лотереи обходила
// бы шанс на карточке).
if(B402.cancelTask)cancelTask=function(id,...rest){
 let hit=null;
 try{
  if(on402()){
   const tk=(s.clock?.tasks||[]).find(q=>q&&q.id===id);
   if(tk&&tk.kind==='pathPermit'){
    const q=(path16().permitApplications||[]).find(z=>z&&z.id===tk.application&&z.sponsor402&&z.status==='submitted');
    if(q)hit=q;
   }
  }
 }catch(e){console.error(e);}
 const out=B402.cancelTask.call(this,id,...rest);
 try{
  if(hit&&!hit.done402){
   hit.done402=t402();
   const a=(path16().jobApplications||[]).find(j=>j&&j.id===hit.sponsor402);
   if(a&&a.status==='accepted')withdraw402(a,hit.country,T402.cancelText);
  }
 }catch(e){console.error(e);}
 return out;
};
// Окно отмены: сбор платил работодатель, потеряется само предложение, «Снова подать» — нет.
if(B402.cancelRows27576)cancelRows27576=function(t,...rest){
 const r=B402.cancelRows27576.call(this,t,...rest);
 try{
  if(on402()&&t&&t.kind==='pathPermit'&&r&&Array.isArray(r.rows)){
   const q=(path16().permitApplications||[]).find(z=>z&&z.id===t.application&&z.sponsor402);
   const a=q&&(path16().jobApplications||[]).find(j=>j&&j.id===q.sponsor402);
   if(a){
    const L=typeof T76!=='undefined'?T76:null,back=L?L.ifBack.replace(/^Если выйти: в/,'В'):'Вернётся';
    r.rows=r.rows.filter(w=>w&&w.label!==(L?L.retry:'Снова подать'));
    for(const w of r.rows){
     if(w.label===back)w.value=T402.rows.cancelBack;
     if(w.label===(L?L.ifLost:'Потеряется'))w.value=fill402(T402.rows.cancelLost,{X:title402(a.vacancy.title),IN:in402(q.country),D:since402(t402()+C402.retry)});
    }
   }
  }
 }catch(e){console.error(e);}
 return r;
};
// Пока принятое предложение с переездом ждёт разрешения, прежняя заявка по найму в эту страну (без лотереи) не подаётся:
// документы подаёт работодатель.
function pending402(cc){
 return (path16().jobApplications||[]).some(a=>isA402(a)&&a.status==='accepted'&&a.vacancy.abroad402.how==='move'&&a.vacancy.abroad402.cc===cc&&!(typeof permission16==='function'&&permission16(cc,'work')));
}
if(B402.applyPermit16)applyPermit16=function(kind,id,country,...rest){
 try{if(on402()&&kind==='work'&&pending402(country)){if(typeof toast==='function')toast(fill402(T402.noApply,{IN:in402(country)}));return false;}}catch(e){console.error(e);}
 return B402.applyPermit16.call(this,kind,id,country,...rest);
};
if(B402.advanceMonth)advanceMonth=function(...a){
 const out=B402.advanceMonth.apply(this,a);
 try{if(on402())permits402();}catch(e){console.error(e);}
 return out;
};
try{if(typeof status16==='object'&&status16)status16.withdrawn402=T402.status;}catch(e){}

// ---------- выход на удалённую работу: работодатель — в другой стране ----------
if(B402.startJob16)startJob16=function(id,...rest){
 const a=(s?.path16?.jobApplications||[]).find(q=>q&&q.id===id),before=s?.job;
 try{
  if(on402()&&isA402(a)&&a.status==='accepted'){
   const v=a.vacancy,A=v.abroad402,w=wIdx402(v.country);
   if(w&&Number.isFinite(A.w0)&&A.w0>0&&w>A.w0){v.salary=Math.round(fin402(v.salary)*w/A.w0);if(Number.isFinite(v.salaryFull28))v.salaryFull28=Math.round(v.salaryFull28*w/A.w0);A.w0=w;}
  }
 }catch(e){console.error(e);}
 const out=B402.startJob16.call(this,id,...rest);
 try{
  if(on402()&&isA402(a)&&a.status==='employed'&&s.job&&s.job!==before){
   const A=a.vacancy.abroad402;
   s.job.abroad402={cc:A.cc,how:A.how,t:t402()};
   if(A.how==='remote'){
    s.job.format='remote';
    s.job.remote336={emp:A.cc,wp:{country:A.cc,city:A.city,area:'center'},mul:fin402(A.geo,1)||1,t:t402(),cc:s.country};
    s.job.workplace={country:s.country,city:residenceCity(),area:s.housing?.area||'center'};
   }
  }
 }catch(e){console.error(e);}
 return out;
};

// ---------- карточка предложения (только чтение) ----------
function loses402(a){
 const v=a.vacancy,A=v.abroad402;
 if(A.how==='remote')return s.job?T402.rows.losesRemote:'';
 let L=[];
 try{if(typeof moveLoss27578==='function')L=calm402(()=>moveLoss27578('work',a.id,{country:A.cc,city:A.city}))||[];}catch(e){L=[];}
 return L.map(o=>o&&o.short).filter(Boolean).join(', ');
}
function permitRow402(a){
 const A=a.vacancy.abroad402;
 if(!A.need)return fill402(T402.rows.permitFree,{IN:in402(A.cc)});
 if(a.adopt402){
  const z=(path16().permitApplications||[]).find(q=>q&&q.id===a.adopt402);
  if(z&&z.status==='submitted')return fill402(T402.rows.permitWait,{D:inM402(Math.max(t402(),permitEnd402(z)))});
 }
 const q=sponsorApp402(a);
 if(q){
  if(q.status==='approved')return T402.rows.permitYes;
  if(q.status==='rejected')return T402.rows.permitNo;
  if(q.status==='submitted')return fill402(T402.rows.permitLive,{D:inM402(Math.max(t402(),permitEnd402(q)))});
 }
 return fill402(T402.rows.permitText,{N:A.m,P:Math.round(A.p*100)});
}
if(B402.vacancyBuild273)vacancyBuild273=function(v,a,ctx){
 const card=B402.vacancyBuild273.call(this,v,a,ctx);
 try{
  if(!card||!v?.abroad402||!on402())return card;
  const A=v.abroad402,E=A.cc,R=T402.rows,rows=card.rows||(card.rows=[]),add=[];
  add.push({label:R.where,value:A.how==='remote'?fill402(R.whereRemote,{E:v.employer||'',CITY:A.city,C:cname402(E)}):fill402(R.whereMove,{CITY:A.city,C:cname402(E)})});
  const there=A.how==='remote'?fin402(A.salE)/12:fin402(v.salary)/12;
  const note=A.how==='remote'?fill402(R.payNote,{M:money(fin402(A.salE)*fxRate86(E)/12)})
   :fill402(R.payReal,{M:money(fin402(v.salary)/Math.max(1e-9,fin402(countries[E]?.cost))*fin402(c()?.cost)/12)});
  add.push({label:R.pay,value:moneyIn402(there,E)+'/мес.',note});
  if(A.how==='remote'&&A.geo<1)add.push({label:R.geo,value:fill402(R.geoText,{P:Math.round((1-A.geo)*100)})});
  if(A.how==='move')add.push({label:R.permit,value:permitRow402(a||{vacancy:v})});
  try{const p=profession16(v.profession);if(p&&lang16[v.language])add.push({label:R.lang,value:lang16[v.language]+' '+(cefr16[p.language]||'')});}catch(e){}
  if(a&&!['employed','withdrawn402','rejected','expired','cancelled'].includes(a.status)){
   const L=loses402(a);if(L)add.push({label:R.loses,value:L});
  }
  if(A.how==='move'&&a&&['offered','accepted'].includes(a.status)){const m=rows.find(r=>r&&r.label===R.move);if(m)m.value=R.moveText;else add.push({label:R.move,value:R.moveText});}
  const at=rows.findIndex(r=>r.label==='Получите');
  rows.splice(at<0?rows.length:at+1,0,...add);
  card.more=card.more||[];
  card.more.unshift({title:R.moreTitle,text:A.how==='remote'?R.moreRemote:R.more});
 }catch(e){console.error(e);}
 return card;
};
// «Ожидают ответа»: страна работодателя.
if(B402.decisionItems24)decisionItems24=function(...args){
 const items=B402.decisionItems24.apply(this,args);
 try{
  if(on402())for(const it of items||[]){
   if(it?.ref?.kind!=='job'||!isA402(it.q))continue;
   const A=it.q.vacancy.abroad402;
   it.note=(it.note?it.note+' · ':'')+fill402(T402.note,{G:gen402(A.cc)});
  }
 }catch(e){console.error(e);}
 return items;
};
// «Документы и переезд»: разрешение оформляет работодатель — без сбора и с его шансом.
if(B402.relocationCard68)relocationCard68=function(r,...rest){
 let html=B402.relocationCard68.call(this,r,...rest);
 try{
  if(on402()&&r&&r.kind==='work'&&typeof html==='string'){
   const a=(path16().jobApplications||[]).find(q=>q&&q.id===r.id),q=a&&isA402(a)?sponsorApp402(a):null;
   if(q&&q.status==='submitted'){
    const was='Оформление разрешения: '+money(c().cost*.004)+', три календарных месяца.';
    html=html.split(was).join(fill402(T402.relocate,{P:Math.round(fin402(q.probability)*100),D:inM402(Math.max(t402(),permitEnd402(q)))}));
   }
  }
 }catch(e){console.error(e);}
 return html;
};

// ---------- продолжение 274 ----------
if(B402.transformLife274)transformLife274=function(F,O,...rest){
 const out=B402.transformLife274.call(this,F,O,...rest);
 try{if(F&&typeof F==='object')delete F.abroad402;}catch(e){}
 return out;
};
