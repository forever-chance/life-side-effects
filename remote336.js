'use strict';
// Сборка 336 «Удалёнка и география». Данные — remote336-data.js, окно очереди «Вас просят вернуться в офис» открывает
// remote336-win.js (до gate277b.js). План — docs/plans/remote/plan-336.md.
//
// Что было: форматы «Удалённо» и «Гибрид» у вакансий (фильтр), дорога 0 / 40% (commuteFor16), удалёнка в своём городе
// переживала переезд по стране, «Попросить гибрид / удалёнку» в «Нагрузке» (askFormat276: Math.random, один шанс во всех
// странах). Переезд в другую страну всегда обрывал работу.
//
//  1. Доля удалёнки по стране (remote336Country) × тип профессии (remote336Types): удалённые и гибридные вакансии в фильтре
//     появляются с этой долей (по хешу id вакансии — квартал рынка); у работы «на месте» (медицина, уход, сервис,
//     ремёсла) гибрида нет, если у профессии нет флага remote.
//  2. Просьба руководителю: canAskFormat276 / askFormat276 / formatAsk276 переопределены — шанс по стране, типу,
//     результатам, стажу и ступени, бросок h2752 при просьбе (число на кнопке = исход), ответ сразу, после отказа — через
//     год. «Вернуться в офис» — всегда да. Окно «Формат работы» (formatMenu336, карточка 273).
//  3. Работать из другой страны (abroadMenu336 → abCard336): как там можно жить (гражданство, ЕС/ЕЭЗ, разрешение,
//     виза удалённой работы, визит), согласие руководителя (шанс = исход), зарплата там (курс и, у части работодателей,
//     пересчёт по месту жизни 1 − 0,5·(1 − R), не ниже −35%). Согласие держится год (s.remote336.ab). Переезд в эту страну
//     любым прежним путём (finishMove16, relocateWithFamily) работу не обрывает: обёртка возвращает её после переезда,
//     убирает запись «ушли из-за переезда», зарплата — в валюте новой страны с пересчётом, место работы прежнее,
//     формат «Удалённо» (s.job.remote336 {emp, mul, t, cc}). В страну работодателя — без согласия, пересчёт снимается.
//  4. Виза удалённой работы (nomad336): заявка — прежняя запись path16().permitApplications {kind:'nomad336', source и
//     country — страна}, решение — в месяц due (бросок h2752 при подаче); виза — разрешение {basis:'nomad336', work, study,
//     expires}: жить и работать на работодателя из другой страны. Местная вакансия разрешение не видит (обёртка rights31),
//     выйти на местную работу по нему нельзя (startJob16) — нужно рабочее разрешение по офферу. К ПМЖ не ведёт
//     (settlementQuote124). Переезд — вид 'nomad336' в прежней механике relocation68 (moveTarget68, permitSource16).
//     За end мес. до конца — пункт «Ожидают ответа» (продление, если ещё можно).
//  5. «Вас просят вернуться в офис» (rto336) — окно через шлюз 277b (ответ) и пункт до срока; без ответа — новый формат
//     со следующего месяца после срока; прогноз видит это заранее (обёртка at27514 — формат на месяцы после срока).
//  6. Записи-сцены: «183 дня» (налоги — пояснением), «Соседи по коворкингу», «Тихая неделя».
// Случайные числа игры не тратятся (h2752), отрисовка и окна не пишут. Старое сохранение и новая жизнь — первый месяц
// только снимок. Продолжение 274 — s.remote336 не переходит. Под navigator.webdriver без window.__remote336On всё
// выключено (тесты прежних сборок живут как до 336).

const B336={};
for(const k of ['makeVacancies16','canAskFormat276','askFormat276','formatAsk276','lightenOptions276','employerOpts2732',
 'actionCatalog24','rights31','startJob16','permitSource16','moveTarget68','finishMove16','relocateWithFamily','moveLoss27578',
 'mobilityPlan24','settlementQuote124','autonomousMonth','at27514','decisionItems24','decisionRecord24','decisionActive24',
 'queueMove68','finishReturn29','requestReturn29','permitCovered128','applyPermit16','workCause2756',
 'cc302','outcome305','layoffRisk231','jobPerk284','slotOpen299','circleScopes48','company18',
 'openDecision24','topic270','transformLife274','mustFree277'])
 B336[k]=typeof window[k]==='function'?window[k]:null;
const C336=remote336Cfg,T336=remote336T;

// ---------- общее ----------
function fin336(x,d=0){x=Number(x);return Number.isFinite(x)?x:d;}
function clamp336(x,a,b){return Math.max(a,Math.min(b,x));}
function t336(){return fin336(s?.clock?.ticks);}
function wd336(){try{return !!navigator.webdriver;}catch(e){return false;}}
function on336(){
 if(typeof s==='undefined'||!s||s.dead||!s.clock)return false;
 try{if(wd336())return !!window.__remote336On;}catch(e){return false;}
 return true;
}
function h336(k){return typeof h2752==='function'?h2752('336|'+k):.5;}
function fill336(str,o={}){
 str=String(str??'');
 for(const [k,v] of Object.entries(o))str=str.split('{'+k+'}').join(String(v));
 return str;
}
function pick336(a,key){return Array.isArray(a)?a[Math.floor(h336('pick|'+key)*a.length)%a.length]:a;}
function pct336(p){return Math.round(clamp336(fin336(p),0,1)*100)+'%';}
function cap336(x){x=String(x||'');return x.charAt(0).toUpperCase()+x.slice(1);}
function in336(cc){return typeof inCountry27536==='function'?inCountry27536(cc):'в '+(countries[cc]?.name||cc);}
function to336(cc){return typeof intoCountry27536==='function'?intoCountry27536(cc):'в '+(countries[cc]?.name||cc);}
function until336(t){return typeof untilMonth273==='function'?untilMonth273(t):'до '+t;}
function since336(t){return typeof sinceMonth273==='function'?sinceMonth273(t):'с '+t;}
function inM336(t){return typeof inMonth273==='function'?inMonth273(t):'в '+t;}
function of336(t){return typeof month273==='function'&&typeof monthOf273!=='undefined'?month273(t,monthOf273):String(t);}
function hrs336(h){return typeof hours276==='function'?hours276(h):Math.round(h)+' ч';}
function z336(){
 s.remote336??={v:336,t0:null,mt:null,n:0,fmtN:0,fmtT:null,abN:0,ab:null,abNo:{},nvN:0,rto:null,rtoLast:null,mv:null,qT:null};
 const z=s.remote336;z.abNo??={};return z;
}
function rec336(title,text,tag='Работа',major=false){const before=s.log?.[0];log(title,text,tag,major);return !!s.log?.length&&s.log[0]!==before;}
function step336(v,year){
 if(Array.isArray(v)&&Array.isArray(v[0])){let out=null;for(const [y,x] of v)if(year>=y)out=x;return out;}
 return v;
}

// ---------- 1. Доля удалёнки ----------
function share336(cc){return remote336Country[cc]||{h:.1,r:.03,rto:.07,c:'C'};}
function prof336(id){try{return typeof profession16==='function'?profession16(id):null;}catch(e){return null;}}
function type336(id){
 const p=prof336(id);if(!p)return 'office';
 const own=remote336Types.prof?.[id];if(own)return own; // работа на месте у офисных направлений (танцор, учитель, лаборант…)
 const t=remote336Types.fields[p.field]||'office';
 return t==='none'&&p.remote?'office':t;
}
function mul336(id){return fin336(remote336Types.mul[type336(id)],0);}
// Есть ли удалёнка или гибрид у профессии вообще.
function fmtAllowed336(id,target){
 const p=prof336(id);if(!p)return false;
 if(target==='remote')return !!p.remote;
 return !!p.remote||mul336(id)>0;
}
function vacOk336(v){
 if(!v||!['remote','hybrid'].includes(v.format))return true;
 if(!fmtAllowed336(v.profession,v.format))return false;
 const sh=share336(v.country),V=C336.vac[v.format],m=mul336(v.profession);
 const p=clamp336((v.format==='remote'?sh.r:sh.h)*m*V.k,V.min,V.max);
 return h336('vac|'+v.id)<p;
}
if(B336.makeVacancies16)makeVacancies16=function(...a){
 const out=B336.makeVacancies16.apply(this,a);
 try{
  if(on336()){
   const x=path16();
   if(['remote','hybrid'].includes(x.view?.format)&&Array.isArray(x.vacancies)){
    const keep=x.vacancies.filter(vacOk336);
    if(keep.length!==x.vacancies.length)x.vacancies=keep;
   }
  }
 }catch(e){console.error(e);}
 return out;
};

// ---------- 2. Просьба руководителю о формате ----------
function job336(){return s?.job||null;}
// Страна работодателя: у работы, уехавшей с вами, место работы — страна жительства (валюта зарплаты), работодатель — remote336.emp.
function emp336(j=job336()){return j?.remote336?.emp||j?.workplace?.country||s.country;}
function fmtNow336(j=job336()){return !j?null:j.format==='remote'?'remote':j.format==='hybrid'?'hybrid':'office';}
function perf336(){return fin336(job336()?.company18?.performance,60);}
function rank336(){try{return typeof rank27524==='function'?fin336(rank27524(job336()),1):1;}catch(e){return 1;}}
function bonus336(A){
 const j=job336(),ten=fin336(j?.tenure);
 return (perf336()-60)/A.perf+Math.min(A.stay,ten*A.tenure)+(A.rank?A.rank*Math.max(0,rank336()-1):0)-(A.fresh&&ten<.5?A.fresh:0);
}
function fmtOdds336(target){
 const j=job336();if(!j)return 0;
 const A=C336.ask,R=A[target],sh=share336(emp336(j));
 return clamp336(R.base+(target==='remote'?sh.r:sh.h)*mul336(j.professionId)*R.k+bonus336(A),A.min,A.max);
}
// Почему нельзя попросить: '' — можно.
function fmtWhy336(target){
 const j=job336();if(!j)return T336.whyNoJob;
 const now=fmtNow336(j);
 if(target==='office'){if(now==='office')return '-';return emp336(j)!==s.country?T336.whyAbroadOffice:'';}
 if(now===target)return '-';
 if(target==='hybrid'&&emp336(j)!==s.country)return T336.whyHybridAbroad;
 if(!fmtAllowed336(j.professionId,target))return target==='remote'?T336.whyRemoteJob:T336.whyNone;
 return '';
}
// Отказ за последний год (по той же работе).
function refused336(){
 const f=s?.time276?.format,j=job336();
 return f&&!f.yes&&t336()-f.tick<C336.ask.again&&f.job===j?.title?f:null;
}
// Движение к офису (удалёнка → гибрид, всё → офис) — без вопроса.
function free336(target){const now=fmtNow336();return target==='office'||target==='hybrid'&&now==='remote';}
function roadH336(fmt){
 const j=job336();if(!j||typeof workRoad276!=='function')return 0;
 const keep=j.format;
 try{j.format=fmt==='office'?(keep==='remote'||keep==='hybrid'?'near':keep):fmt;return fin336(workRoad276(s.workHours||40));}
 catch(e){return 0;}finally{j.format=keep;}
}
function setFmt336(target){
 const j=job336();if(!j)return;
 j.format=target==='office'?'near':target;
 z336().fmtT=t336();
}
function askFmt336(target){
 const j=job336();if(!j||fmtWhy336(target))return false;
 const z=z336(),t=t336(),H0=roadH336(fmtNow336());
 if(free336(target)){
  // Дорога растёт — через окно «Неделя не сходится» (gate276), как любое новое обязательство.
  const go=()=>{setFmt336(target);rec336(target==='office'?T336.recOffice:T336.recHybridBack,fill336(target==='office'?T336.recOfficeT:T336.recHybridBackT,{H:hrs336(roadH336(target))}));try{save();}catch(e){}};
  const add=roadH336(target)-H0;
  if(add>0&&typeof gate276==='function'&&!gate276({label:target==='office'?T336.office:T336.recHybridBack,hours:add,area:'work',go,back:formatMenu336}))return false;
  go();
  return true;
 }
 if(refused336())return false;
 const p=fmtOdds336(target),n=++z.fmtN,yes=h336('fmt|'+t+'|'+target+'|'+n)<p;
 const st=typeof timeState276==='function'?timeState276():(s.time276??={});
 st.format={tick:t,job:j.title,target,yes};
 if(yes){
  setFmt336(target);
  rec336(T336.recYes[target],fill336(T336.recYesT[target],{H:hrs336(roadH336(target)),H0:hrs336(H0)}));
 }else rec336(T336.recNo,perf336()<55?T336.recNoPerf:pick336(T336.recNoT,'no|'+t+'|'+n));
 try{save();}catch(e){}
 return yes;
}
if(B336.canAskFormat276)canAskFormat276=function(target,...a){
 if(!on336())return B336.canAskFormat276.call(this,target,...a);
 return !fmtWhy336(target)&&!free336(target); // в «Нагрузке» — только то, что делает дорогу короче
};
if(B336.formatAsk276)formatAsk276=function(...a){
 if(!on336())return B336.formatAsk276.apply(this,a);
 return refused336();
};
if(B336.askFormat276)askFormat276=function(target,...a){
 if(!on336())return B336.askFormat276.call(this,target,...a);
 return askFmt336(target);
};
// «Нагрузка» и «Неделя не сходится»: у просьбы — шанс, срок повтора — датой.
if(B336.lightenOptions276)lightenOptions276=function(...a){
 const out=B336.lightenOptions276.apply(this,a);
 try{
  if(on336()&&Array.isArray(out))for(const o of out){
   const target=o?.label==='Попросить гибрид'?'hybrid':o?.label==='Попросить удалёнку'?'remote':null;
   if(!target)continue;
   const r=refused336();
   o.hint=r?fill336(T336.noAsk,{U:since336(r.tick+C336.ask.again)}):free336(target)?fill336(T336.officeHint,{H:hrs336(roadH336(target))}):fill336(T336.askHint,{Q:pct336(fmtOdds336(target)),H:hrs336(Math.max(0,roadH336(fmtNow336())-roadH336(target)))});
  }
 }catch(e){console.error(e);}
 return out;
};

// ---------- окно «Формат работы» ----------
function fmtLabel336(t){return T336.fmt[t]||t;}
function formatMenu336(){
 const j=job336();if(!j)return toast(T336.whyNoJob);
 const now=fmtNow336(j),sh=share336(emp336(j)),again=()=>formatMenu336();
 const rows=[],opts=[],main=[];
 {const v=cap336(fmtLabel336(now));let n=typeof jobFormatNow270==='function'?String(jobFormatNow270(j)||''):'';
  /* 275.95: «Офис · Офис · рядом с домом» — без повтора формата */if(n.toLowerCase().startsWith(v.toLowerCase()+' · '))n=n.slice(v.length+3);else if(n.toLowerCase()===v.toLowerCase())n='';
  rows.push({label:'Сейчас',value:v,note:n});}
 rows.push({label:'Дорога',value:hrs336(roadH336(now))+' в неделю'});
 rows.push({label:cap336(in336(emp336(j))),value:'из дома хотя бы иногда около '+Math.round(sh.h*100)+'%',note:'полностью удалённо — около '+Math.round(sh.r*100)+'%'});
 rows.push({label:'Ваша работа',value:remote336Types.word[type336(j.professionId)]||''});
 const r=refused336();
 for(const target of ['hybrid','remote','office']){
  const why=fmtWhy336(target);if(why==='-')continue;
  const L=target==='office'?T336.office:target==='hybrid'?T336.askHybrid:T336.askRemote;
  const free=free336(target),blocked=!free&&!!r;
  const hint=why||(blocked?fill336(T336.noAsk,{U:since336(r.tick+C336.ask.again)}):free?fill336(T336.officeHint,{H:hrs336(roadH336(target))}):fill336(T336.askHint,{Q:pct336(fmtOdds336(target)),H:hrs336(Math.max(0,roadH336(now)-roadH336(target)))}));
  const dis=!!why||blocked;
  opts.push({label:L,hint,disabled:dis,why:dis?hint:'',fn:()=>{askFmt336(target);again();}});
  if(!dis&&main.length<2&&target!=='office')main.push(L);
 }
 if(now==='remote'){opts.push({label:T336.abroad,hint:'как там жить, что скажет руководитель, какой станет зарплата',fn:abroadMenu336});if(main.length<2)main.push(T336.abroad);}
 opts.push({label:'Закрыть',fn:()=>{}});
 const text=fill336(T336.lead,{F:fmtLabel336(now),IN:cap336(in336(emp336(j))),P:Math.round(sh.h*100),R:Math.round(sh.r*100),T:remote336Types.word[type336(j.professionId)]||''});
 card336('remote336',T336.menuTitle,text,opts,{rows,main},'Работа');
}
function card336(kind,title,text,opts,c,area){
 if(typeof nextCard273!=='undefined')nextCard273={kind,area:area||'Работа',title,h2:'hide',/* 275.95: заголовок один раз */build:()=>({rows:c.rows||[],need:c.need||[],more:c.more||[],main:c.main||[],text:false,...(c.status?{status:c.status}:{}),...(c.sub?{sub:c.sub}:{})})};
 try{show(title,text,opts);}finally{if(typeof nextCard273!=='undefined')nextCard273=null;}
}

// ---------- 3. Работать из другой страны ----------
// Ключ работы: без company18 — его заводит первая отрисовка «Моей работы», и ключ бы сменился.
// Ни должность (повышение, часы 302), ни company18 (его заводит первая отрисовка) в ключ не входят.
function jobKey336(j=job336()){return j?[j.employer||'',emp336(j),(j.remote336?.wp||j.workplace)?.city||''].join('|'):'';}
function wageE336(cc){try{return fin336(countries[cc].wage)*fin336(fxRate86(cc,'nl'),1);}catch(e){return 1;}}
function geoR336(from,to){const a=wageE336(from),b=wageE336(to);return a>0&&b>0?b/a:1;}
function nomadPermit336(cc){return (s.path16?.permits||[]).filter(p=>p&&p.basis==='nomad336'&&typeof validPermit31==='function'&&validPermit31(p,cc)).sort((a,b)=>b.expires-a.expires)[0]||null;}
/* 360: ЕАЭС — своя подпись */function ab360(b,cc){return b==='eu'&&typeof inGroup==='function'&&inGroup(cc,'eaeu')&&inGroup(s.country,'eaeu')&&(T336.abRow.eaeu)?T336.abRow.eaeu:T336.abRow[b];}
function citizen336(cc){return (s.citizenships||[]).includes(cc)||s.citizenship===cc;}
// Как жить в стране: citizen / eu / permit / nomad / visit / none.
function basis336(cc,year=s.year){
 if(citizen336(cc))return 'citizen';
 if(typeof citizenRight31==='function'&&citizenRight31(cc))return 'eu';
 const any=(s.path16?.permits||[]).some(p=>p&&typeof validPermit31==='function'&&validPermit31(p,cc));
 if(nomadPermit336(cc)||any&&fullHours336(cc))return 'permit';
 const r=nomad336[cc];
 if(r&&step336(r.s,year))return r.visit?'visit':'nomad';
 return any?'permit':'none';
}
// Даёт ли разрешение в стране работать столько, сколько у вас часов (учебное на 20 ч — нет).
function fullHours336(cc){
 try{const j=job336(),H=s.workHours||40;return !j||fin336(rights31(cc,{...j,profession:j.professionId}).hours)>=H;}catch(e){return true;}
}
// Жить можно: гражданство, ЕС/ЕЭЗ, любое действующее разрешение (в том числе виза удалённой работы).
function canLive336(cc){
 if(citizen336(cc)||typeof citizenRight31==='function'&&citizenRight31(cc))return true;
 return (s.path16?.permits||[]).some(p=>p&&typeof validPermit31==='function'&&validPermit31(p,cc));
}
function abOdds336(cc){
 const j=job336();if(!j)return 0;
 const A=C336.abroad,emp=emp336(j),sh=share336(emp);
 const eu=typeof freeMovement95!=='undefined'&&freeMovement95.includes(emp)&&freeMovement95.includes(cc)?A.eu:0;
 return clamp336(A.base+sh.r*mul336(j.professionId)*A.k+eu+bonus336(A),A.min,A.max);
}
// Пересчёт по месту жизни у этого работодателя (по хешу работы и страны) — то, что будет при согласии.
function geoMul336(cc,j=job336()){
 if(!j)return 1;const emp=emp336(j);if(cc===emp)return 1;
 const R=geoR336(emp,cc),A=C336.abroad;
 if(R>=1||!(h336('geo|'+jobKey336(j)+'|'+cc)<A.geo))return 1;
 return clamp336(1-A.geoK*(1-R),A.geoMin,1);
}
// Согласие руководителя на страну to: {mul} или null. В страну работодателя — всегда.
function abFor336(j,to){
 if(!j||j.format!=='remote')return null;
 if(to===emp336(j))return {mul:1};
 const A=abRec336(to);
 if(A&&A.key===jobKey336(j))return {mul:A.mul};
 return null;
}
// Согласие по стране (своё на каждую страну, новое не затирает прежнее); null — нет или срок вышел.
function abRec336(cc){const A=s.remote336?.abs?.[cc];return A&&t336()<=A.until?A:null;}
// Годовая зарплата там (в валюте страны to).
function salTo336(to,mul,j=job336()){
 if(!j)return 0;const old=fin336(j.remote336?.mul,1)||1;
 return fin336(j.salary)*fin336(fxRate86(s.country,to),1)*mul/old;
}
function abNo336(cc){const v=s.remote336?.abNo?.[cc];return Number.isFinite(v)&&t336()-v<C336.abroad.again?v:null;}
function abAsk336(cc){
 const j=job336();if(!j||j.format!=='remote'||abFor336(j,cc)||abNo336(cc)!=null)return false;
 const z=z336(),t=t336(),p=abOdds336(cc),n=++z.abN,yes=h336('ab|'+cc+'|'+t+'|'+n)<p;
 const K0=salTo336(cc,1)/12*fin336(fxRate86(cc,s.country),1);
 if(yes){
  const mul=geoMul336(cc);
  (z.abs??={})[cc]={cc,t,until:t+C336.abroad.keep,mul,key:jobKey336(j)};
  const K=salTo336(cc,mul)/12*fin336(fxRate86(cc,s.country),1);
  rec336(T336.recAbYes,fill336(mul<1?T336.recAbGeoT:T336.recAbYesT,{IN:in336(cc),K:money(K),K0:money(K0)}));
 }else{
  z.abNo[cc]=t;
  rec336(T336.recAbNo,pick336(T336.recAbNoT,'abno|'+t+'|'+n));
 }
 try{save();}catch(e){}
 return yes;
}
function abroadMenu336(){
 const j=job336();
 if(!j||j.format!=='remote')return toast(T336.whyRemoteJob);
 const opts=[];
 for(const cc of liveCountries357(Object.keys(countries))){ // 357: без неготовых стран
  if(cc===s.country)continue;
  const b=basis336(cc),A=abFor336(j,cc);
  const parts=[ab360(b,cc)];
  if(A)parts.push('руководитель согласен');else if(abNo336(cc)!=null)parts.push('руководитель отказал');
  opts.push({label:countries[cc].name,hint:parts.join(' · '),fn:()=>abCard336(cc)});
 }
 opts.push({label:'Назад',fn:formatMenu336});
 card336('remote336ab',T336.abTitle,T336.abLead,opts,{rows:[]},'Работа');
}
function moveId336(cc,i){return cc+'~'+i;}
function abCard336(cc){
 const j=job336();if(!j)return toast(T336.whyNoJob);
 const again=()=>abCard336(cc),rows=[],opts=[],main=[],need=[],more=[];
 const b=basis336(cc),A=abFor336(j,cc),no=abNo336(cc),emp=emp336(j);
 const back=fin336(fxRate86(cc,s.country),1);
 if(A){rows.push({label:'Руководитель',value:cc===emp?'это страна работодателя':fill336(T336.abAgreed,{U:until336(abRec336(cc)?.until??t336())})});}
 else if(no!=null)rows.push({label:'Руководитель',value:fill336(T336.abRefused,{U:since336(no+C336.abroad.again)})});
 else rows.push({label:'Руководитель',value:'согласится — '+pct336(abOdds336(cc)),note:'решение за ним, ответ сразу'});
 const mul=A?A.mul:geoMul336(cc),K=salTo336(cc,mul)/12*back;
 rows.push({label:'Зарплата там',value:money(K)+' в месяц',note:mul<1?'пересчитают по месту жизни: −'+Math.round((1-mul)*100)+'%':'по курсу, без пересчёта'});
 const r=nomad336[cc],nb=b==='nomad'||b==='visit',prog=!!nvRule336(cc)&&!citizen336(cc)&&!(typeof citizenRight31==='function'&&citizenRight31(cc));
 const P=nomadPermit336(cc);
 rows.push({label:'Жить там',value:P?T336.abRow.nomad:ab360(b,cc),note:P?until336(P.expires-1):nb?(r.prog||''):b==='none'?(r?.why||''):''});
 if(b==='permit'&&!P){
  // Разрешение есть, но работать по нему можно меньше, чем у вас часов — работа встанет.
  try{const R31=rights31(cc,{...j,profession:j.professionId}),H=s.workHours||40;if(fin336(R31.hours)<H)need.push({text:fill336(T336.abFewHours,{IN:in336(cc),H:fin336(R31.hours)}),when:'',fix:{label:'Документы и переезд',fn:()=>openPath16('mobility')}});}catch(e){}
 }
 if(fmtWhy336('remote')==='-'&&j.format==='remote'){
  if(!A&&no==null&&cc!==emp){const L=T336.abAsk;opts.push({label:L,hint:fill336(T336.abAskHint,{Q:pct336(abOdds336(cc))}),fn:()=>{abAsk336(cc);again();}});main.push(L);}
 }
 if(prog){const L=T336.abVisa;opts.push({label:L,hint:r.prog||'',fn:()=>nomadMenu336(cc)});if((!canLive336(cc)||b!=='permit')&&main.length<2)main.push(L);}
 if(A&&canLive336(cc)){
  (cities[cc]||[]).forEach((city,i)=>{const L=fill336(T336.abMove,{N:city});opts.push({label:L,hint:'переезд — как обычно: жильё, кто платит, дорога',fn:()=>move336(cc,i)});if(main.length<2)main.push(L);});
 }else if(A&&!prog)need.push({text:fill336(T336.abNoBasis,{IN:in336(cc)}),when:r?.why||'',fix:{label:'Документы и переезд',fn:()=>openPath16('mobility')}});
 const tax=remote336Tax[cc]?remote336Tax[cc]+' ':'';
 more.push({title:'Налоги',text:remote336Tax.all+' '+tax+(typeof freeMovement95!=='undefined'&&freeMovement95.includes(cc)&&freeMovement95.includes(emp)?remote336Tax.eu:'')});
 opts.push({label:'Назад',fn:abroadMenu336});
 card336('remote336cc',fill336(T336.abCard,{C:countries[cc].name}),fill336(T336.abCardLead,{X:typeof jobTitle27516==='function'?jobTitle27516(j.title):j.title,TO:to336(cc)}),opts,{rows,main,need,more},'Работа');
}
function move336(cc,i){
 const id=moveId336(cc,i);
 if(typeof move16==='function')return move16('nomad336',id);
 if(typeof moveOptions68==='function')return moveOptions68('nomad336',id);
}
// Переезд вида 'nomad336' в прежней механике relocation68.
if(B336.moveTarget68)moveTarget68=function(kind,id,...a){
 if(kind==='nomad336'){
  const [cc,i]=String(id||'').split('~');
  if(!countries[cc]||!cities[cc])return null;
  return {country:cc,city:cities[cc][Number(i)||0]||cities[cc][0]};
 }
 return B336.moveTarget68.call(this,kind,id,...a);
};
if(B336.permitSource16)permitSource16=function(kind,id,country,...a){
 if(kind==='nomad336'){
  const cc=String(id||'').split('~')[0];
  return !!countries[cc]&&cc===country&&(canLive336(cc));
 }
 return B336.permitSource16.call(this,kind,id,country,...a);
};
if(B336.mobilityPlan24)mobilityPlan24=function(kind,id,...a){
 if(kind==='nomad336'){const cc=String(id||'').split('~')[0];return job336()?.format==='remote'?abCard336(cc):nomadMenu336(cc);}
 return B336.mobilityPlan24.call(this,kind,id,...a);
};

// Работа уезжает с вами: переезд прежним путём, s.job обнулили внутри — возвращаем.
// Валюта работы — страна жительства: место работы становится страной жительства (его читают вилка 275.24, «нынешняя»
// 297, бюджет руководителя), работодатель и прежнее место — в j.remote336 {emp, wp}; деньги работы пересчитываются.
function scale336(j,f){
 if(!(f>0)||f===1)return;
 const sc=v=>Number.isFinite(v)?Math.round(v*f):v;
 j.salary=sc(fin336(j.salary));
 if(Number.isFinite(j.hireFull27524))j.hireFull27524=sc(j.hireFull27524);
 const co=j.company18;
 if(co){
  if(Number.isFinite(co.budget))co.budget=co.budget*f;
  for(const v of co.vacancies||[])if(v&&Number.isFinite(v.salary))v.salary=sc(v.salary);
  for(const o of co.offers||[])if(o&&o.status==='offered'){if(Number.isFinite(o.salary))o.salary=sc(o.salary);if(Number.isFinite(o.oldSalary))o.oldSalary=sc(o.oldSalary);}
 }
}
function keepRun336(fn){
 const j=s?.job||null,from=s?.country,x=s?.path16,n=x?.experience?.employment?.length??0;
 const out=fn();
 try{
  if(j&&!s.job&&s.country!==from&&on336()){
   const to=s.country,A=abFor336(j,to);
   if(A){
    const emp=emp336(j),old=fin336(j.remote336?.mul,1)||1,list=x.experience.employment;
    for(let i=list.length-1;i>=n;i--)if(list[i]&&['relocation','Возвращение'].includes(list[i].reason)&&list[i].title===j.title){list.splice(i,1);break;} // 336.2: и возвращение crisis29
    scale336(j,fin336(fxRate86(from,to),1)*A.mul/old);
    j.format='remote';
    j.allowedCountries=[...new Set([...(Array.isArray(j.allowedCountries)?j.allowedCountries:[]),to])];
    const z=z336(),t=t336(),wp=j.remote336?.wp||{...(j.workplace||{country:emp})};
    if(to===emp){j.workplace={...wp};delete j.remote336;}
    else{j.remote336={emp,wp,mul:A.mul,t,cc:to};j.workplace={country:to,city:residenceCity(),area:s.housing?.area||'center'};}
    s.job=j;
    const R0=z.abs?.[to];if(R0)R0.used=t;
    z.mv=to===emp?null:{t,cc:to,tax:0,cow:0};
    const X=typeof jobTitle27516==='function'?jobTitle27516(j.title):j.title;
    rec336(to===emp?T336.recBack:T336.recMoved,fill336(to===emp?T336.recBackT:T336.recMovedT,{X,IN:in336(to),K:money(j.salary/12)}),'Работа',true);
   }
  }
 }catch(e){console.error(e);}
 return out;
}
function keep336(base,self,args){return keepRun336(()=>base.apply(self,args));}
if(B336.finishMove16)finishMove16=function(...a){return keep336(B336.finishMove16,this,a);};
// Переезд вслед за семьёй с питомцами (pet-household183) делает кнопка «Взять с собой · …» окна «Питомцы и переезд» —
// мимо этой обёртки: её действие тоже идёт через keepRun336 (как 27578).
if(B336.relocateWithFamily)relocateWithFamily=function(...a){
 const old=show,self=this;
 const mine=function(title,text,opts,...more){
  if(title==='Питомцы и переезд'&&Array.isArray(opts))opts=opts.map(o=>o&&/^Взять с собой · /.test(String(o.label||''))&&typeof o.fn==='function'?{...o,fn:(...b)=>keepRun336(()=>o.fn(...b))}:o);
  return old.call(this,title,text,opts,...more);
 };
 show=mine;
 try{return keepRun336(()=>B336.relocateWithFamily.apply(self,a));}finally{if(show===mine)show=old;}
};
// Возвращение в страну гражданства (crisis29): в страну работодателя удалённая работа возвращается с вами.
if(B336.finishReturn29)finishReturn29=function(...a){return keep336(B336.finishReturn29,this,a);};
if(B336.requestReturn29)requestReturn29=function(country,...a){
 const old=show,self=this;
 const mine=function(title,text,...more){
  show=old;
  try{if(on336()&&s.job&&abFor336(s.job,country)&&typeof text==='string'){const X=typeof jobTitle27516==='function'?jobTitle27516(s.job.title):s.job.title;text=text.replace('Работа за рубежом закончится',fill336(T336.backKeep,{X}));}}catch(e){}
  return old.call(this,title,text,...more);
 };
 show=mine;
 try{return B336.requestReturn29.call(self,country,...a);}finally{if(show===mine)show=old;}
};
// Переезд, поставленный при живом согласии, исполнится и после его срока.
if(B336.queueMove68)queueMove68=function(...a){
 const ok=B336.queueMove68.apply(this,a);
 try{
  if(ok&&on336()){
   const tk=(s.clock.tasks||[]).filter(t=>t&&t.kind==='pathMove').at(-1),A=tk&&abRec336(tk.country);
   if(A)A.until=Math.max(A.until,t336()+C336.abroad.hold);
  }
 }catch(e){console.error(e);}
 return ok;
};
// 336.2: место работы — страна жительства (валюта, вилка), но читателям про работодателя нужна его страна: круг коллег 48,
// право на часы 302, договор и сокращения 305, ДМС 284, место выше 299, название работодателя 271 (company18 при заведении).
// На время их вызова место работы — прежнее (j.remote336.wp).
function empView336(j,fn){
 if(!j||!j.remote336||!j.remote336.wp||!on336())return fn();
 const keep=j.workplace;j.workplace={...j.remote336.wp};
 try{return fn();}finally{j.workplace=keep;}
}
for(const k of ['cc302','outcome305','slotOpen299']){
 const b=B336[k];if(!b)continue;
 window[k]=function(j,...a){const J=j===undefined?s?.job:j;return empView336(J,()=>b.call(this,j,...a));};
}
for(const k of ['layoffRisk231','jobPerk284','circleScopes48']){
 const b=B336[k];if(!b)continue;
 window[k]=function(...a){return empView336(s?.job,()=>b.apply(this,a));};
}
if(B336.company18)company18=function(...a){
 const j=s?.job;
 if(j&&!j.company18&&j.remote336)return empView336(j,()=>B336.company18.apply(this,a));
 return B336.company18.apply(this,a);
};
// «Что изменится» в окне переезда (27578): работа уедет с вами.
if(B336.moveLoss27578)moveLoss27578=function(kind,id,d,...a){
 const out=B336.moveLoss27578.call(this,kind,id,d,...a);
 try{
  if(on336()&&Array.isArray(out)&&d&&d.country!==s.country&&s.job){
   const A=abFor336(s.job,d.country);
   if(A){
    const X=typeof jobTitle27516==='function'?jobTitle27516(s.job.title):s.job.title;
    const i=out.findIndex(o=>o&&typeof o.text==='string'&&o.text.includes('«'+X+'»'));
    const K=salTo336(d.country,A.mul)/12*fin336(fxRate86(d.country,s.country),1);
    const item={short:'',text:fill336(T336.moveKeep,{X,K:money(K)})};
    if(i>=0)out[i]=item;else out.unshift(item);
   }
  }
 }catch(e){console.error(e);}
 return out;
};

// ---------- 4. Виза удалённой работы ----------
function nvRule336(cc,year=s.year){const r=nomad336[cc];return r&&step336(r.s,year)?r:null;}
function nvChain336(cc){
 const list=(s.path16?.permits||[]).filter(p=>p&&p.basis==='nomad336'&&p.country===cc&&Number.isFinite(p.expires)).sort((a,b)=>fin336(a.start)-fin336(b.start));
 if(!list.length)return null;
 let last=list.at(-1),start=fin336(last.start);
 for(let i=list.length-2;i>=0;i--){if(fin336(list[i].expires)>=start){start=Math.min(start,fin336(list[i].start));}else break;}
 return {start,end:last.expires,used:last.expires-start,last};
}
function nvQuote336(cc){
 const r=nomad336[cc]||null,R=nvRule336(cc),t=t336(),W=T336.nvWhy,j=job336();
 const q={r,open:!!R,why:'',fee:0,p:R?R.p:0,wait:R?R.wait:0,months:R?R.m:0,thr:0,have:0,sav:false,renew:false,start:t};
 if(!r)return {...q,why:W.year};
 if(citizen336(cc)||typeof citizenRight31==='function'&&citizenRight31(cc))return {...q,why:W.citizen};
 if(!R)return {...q,why:r.s.length?W.year:(r.why||W.year)};
 q.fee=fin336(countries[cc].cost)*fin336(R.fee)*fin336(fxRate86(cc,s.country),1);
 q.decide=t+fin336(R.wait);
 const chain=nvChain336(cc),cur=nomadPermit336(cc);
 const pend=(s.path16?.permitApplications||[]).find(a=>a&&a.kind==='nomad336'&&a.country===cc&&a.status==='submitted');
 if(pend)return {...q,why:W.pending};
 if(cur&&cur.expires-t>C336.end)return {...q,why:W.has};
 if(chain&&chain.end>=t-1){
  const pause=fin336(R.pause,12),rest=fin336(R.max,R.m)-chain.used;
  if(rest<=0){
   const at=chain.end+pause;
   if(t<at)return {...q,why:fill336(cur?W.max:W.left,{U:since336(at)})};
  }else if(cur){q.renew=true;q.start=Math.max(q.decide,cur.expires);q.months=Math.min(R.m,rest);} // продление — на сколько ещё можно подряд
 }else if(chain&&t<chain.end+fin336(R.pause,0)&&chain.used>=fin336(R.max,R.m))return {...q,why:fill336(W.left,{U:since336(chain.end+fin336(R.pause,0))})};
 q.start=Math.max(q.start,q.decide);
 if(R.age&&(s.age<R.age[0]||s.age>R.age[1]))return {...q,why:fill336(W.age,{A:R.age[0]+'–'+R.age[1]+' лет'})};
 if(!j||j.format!=='remote')return {...q,why:W.job};
 if(emp336(j)===cc)return {...q,why:W.local};
 const A=abFor336(j,cc);
 if(s.country!==cc&&!A)return {...q,why:W.agree};
 const mul=s.country===cc?1:A.mul;
 const back=fin336(fxRate86(cc,s.country),1);
 const inc=fin336(step336(R.inc,s.year));
 if(inc>0){
  q.thr=inc*fin336(countries[cc].wage)/12*back;   // в нынешней валюте
  q.have=(s.country===cc?fin336(j.salary):salTo336(cc,mul))/12*(s.country===cc?1:back);
  if(q.have+1e-6<q.thr)return {...q,why:fill336(W.income,{K:money(q.thr-q.have)})};
 }
 if(R.sav){
  q.sav=true;q.thr=fin336(R.sav)*fin336(countries[cc].cost)*back;q.have=fin336(s.cash);
  if(q.have+1e-6<q.thr)return {...q,why:fill336(W.sav,{K:money(q.thr-q.have)})};
 }
 if(q.fee>0&&typeof expenseAvailable231==='function'&&expenseAvailable231()+1e-6<q.fee)return {...q,why:fill336(W.money,{K:money(q.fee-expenseAvailable231())})};
 return q;
}
function nvApply336(cc){
 const q=nvQuote336(cc);if(q.why||!q.open)return false;
 if(q.fee>0&&!spend231(q.fee,'Виза удалённой работы'))return false;
 const z=z336(),t=t336(),n=++z.nvN,R=nvRule336(cc);
 const a={id:'nomad336-'+n,kind:'nomad336',source:cc,country:cc,status:'submitted',probability:q.p,roll:h336('nv|'+cc+'|'+n+'|'+t),due:q.decide,started:t,n336:{months:q.months,start:q.start,renew:q.renew}};
 s.path16.permitApplications.push(a);
 rec336(T336.recNvApply,fill336(T336.recNvApplyT,{C:countries[cc].name,V:R.prog||'',D:inM336(q.decide)}),'Документы');
 if(a.due<=t)nvDecide336(a);
 try{save();}catch(e){}
 return true;
}
function nvDecide336(a){
 const t=t336(),cc=a.country,j=job336();
 const still=!!j&&j.format==='remote'&&emp336(j)!==cc&&(s.country===cc||!!abFor336(j,cc));
 a.status=still&&a.roll<a.probability?'approved':'rejected';
 if(a.status==='approved'){
  const start=Math.max(t,fin336(a.n336?.start,t)),until=start+fin336(a.n336?.months,12);
  s.path16.permits.push({id:'nomad336p-'+a.id,country:cc,basis:'nomad336',source:cc,work:true,workHours:80,study:true,start,expires:until,nomad336:1});
  rec336(T336.recNvOk,fill336(T336.recNvOkT,{C:countries[cc].name,U:until336(until-1)}),'Документы');
 }else rec336(T336.recNvNo,fill336(T336.recNvNoT,{C:countries[cc].name}),'Документы');
}
function nomadMenu336(cc){
 const r=nomad336[cc];if(!r)return;
 const again=()=>nomadMenu336(cc),R=nvRule336(cc),q=nvQuote336(cc),rows=[],opts=[],main=[],more=[],need=[];
 let text;
 if(!R){
  text=fill336(T336.nvNone,{C:countries[cc].name,W:r.s.length?'программа появится в '+(r.s[0][0])+' году.':r.why});
 }else{
  text=fill336(T336.nvLead,{C:countries[cc].name,V:R.prog,M:typeof span273==='function'?span273(R.m):R.m+' мес.'});
  if(q.thr>0)rows.push({label:q.sav?'Сбережения':'Доход',value:'от '+money(q.thr)+(q.sav?'':' в месяц'),note:q.have>0?'у вас — '+money(q.have):''});
  rows.push({label:'Срок',value:typeof span273==='function'?span273(R.m):R.m+' мес.',note:R.max>R.m?'подряд до '+(typeof span273==='function'?span273(R.max):R.max+' мес.'):'без продления'});
  rows.push({label:'Решение',value:R.wait?inM336(t336()+R.wait):'сразу',note:'шанс '+pct336(R.p)});
  rows.push({label:'Цена',value:money(q.fee)});
  const cur=nomadPermit336(cc);
  if(cur)rows.push({label:'Виза',value:until336(cur.expires-1)});
  const L=q.renew?T336.nvRenew:T336.nvApply;
  if(q.why!==T336.nvWhy.has&&q.why!==T336.nvWhy.citizen){
   opts.push({label:L,hint:q.why||fill336(T336.nvApplyHint,{K:money(q.fee),Q:pct336(R.p),D:R.wait?inM336(q.decide):'сразу'}),disabled:!!q.why,why:q.why,fn:()=>{nvApply336(cc);again();}});
   if(!q.why)main.push(L);
   // 275.95: нет согласия руководителя — кнопка-исправление «Спросить руководителя» (окно «Работать из другой страны»)
   else if(q.why===T336.nvWhy.agree&&typeof abCard336==='function')need.push({text:q.why,fix:{label:'Спросить руководителя',hint:'согласие работать из этой страны',fn:()=>abCard336(cc)}});
  }
  more.push({title:'Как это устроено',text:T336.noLocal});
 }
 if(q.why===T336.nvWhy.citizen)rows.push({label:'Виза',value:q.why});
 more.push({title:'Налоги',text:remote336Tax.all+(remote336Tax[cc]?' '+remote336Tax[cc]:'')});
 if(job336()?.format==='remote')opts.push({label:'Назад',fn:()=>abCard336(cc)});
 opts.push({label:'Закрыть',fn:()=>{}});
 card336('nomad336',fill336(T336.nvTitle,{C:countries[cc].name}),text,opts,{rows,main,more,need,sub:R?R.prog:''},'Документы');
}
// Местная вакансия: разрешение кочевника не в счёт (маршрут документов — как у всех).
if(B336.rights31)rights31=function(country,v=null,...a){
 if(on336()&&v&&v.country===country)return noNomadWork336(()=>B336.rights31.call(this,country,v,...a));
 return B336.rights31.call(this,country,v,...a);
};
// На время расчёта виза удалённой работы даёт только право жить: местная работа — через рабочее разрешение по офферу.
function noNomadWork336(fn){
 const x=s?.path16,keep=x?.permits;
 if(!Array.isArray(keep)||!keep.some(p=>p&&p.basis==='nomad336'))return fn();
 x.permits=keep.map(p=>p&&p.basis==='nomad336'?{...p,work:false,workHours:0}:p);
 try{return fn();}finally{x.permits=keep;}
}
if(B336.permitCovered128)permitCovered128=function(kind,...a){
 if(on336()&&kind==='work')return noNomadWork336(()=>B336.permitCovered128.call(this,kind,...a));
 return B336.permitCovered128.call(this,kind,...a);
};
if(B336.applyPermit16)applyPermit16=function(kind,...a){
 if(on336()&&kind==='work')return noNomadWork336(()=>B336.applyPermit16.call(this,kind,...a));
 return B336.applyPermit16.call(this,kind,...a);
};
// «Нет права работать»: подпись визы, а не «nomad336».
if(B336.workCause2756)workCause2756=function(...a){
 const r=B336.workCause2756.apply(this,a);
 try{if(r&&typeof r.text==='string')r.text=r.text.replace('закончилось разрешение «nomad336»',T336.visaEnded);}catch(e){}
 return r;
};
if(B336.startJob16)startJob16=function(id,...a){
 try{
  if(on336()){
   const ap=s.path16?.jobApplications?.find(q=>q&&q.id===id),v=ap?.vacancy;
   if(v&&v.country===s.country&&nomadPermit336(s.country)&&!(typeof citizenRight31==='function'&&citizenRight31(s.country))){
    const r=rights31(s.country,v);
    if(!(r.hours>0))return toast(T336.noLocal);
   }
  }
 }catch(e){console.error(e);}
 return B336.startJob16.call(this,id,...a);
};
if(B336.settlementQuote124)settlementQuote124=function(...a){
 const q=B336.settlementQuote124.apply(this,a);
 try{
  if(on336()&&q&&Array.isArray(q.reasons)&&s.path16){
   const cc=q.country,ok=s.path16.permits.some(p=>p&&validPermit31(p,cc)&&p.work&&p.study&&!studyPermit31(p)&&p.basis!=='nomad336');
   const nv=s.path16.permits.some(p=>p&&p.basis==='nomad336'&&validPermit31(p,cc));
   if(nv&&!ok&&!q.reasons.some(x=>/разрешение на проживание/.test(x)))q.reasons.push('Виза удалённой работы к постоянному проживанию не ведёт');
  }
 }catch(e){console.error(e);}
 return q;
};

// ---------- 5. «Вас просят вернуться в офис» ----------
function rtoTarget336(j=job336()){
 const now=fmtNow336(j);
 if(now==='remote')return fmtAllowed336(j.professionId,'hybrid')?'hybrid':'office';
 return 'office';
}
function rtoOdds336(){
 const j=job336();if(!j)return 0;
 const K=C336.rto.keep,sh=share336(emp336(j));
 return clamp336(K.base+(perf336()-60)/K.perf+Math.min(K.stay,fin336(j.tenure)*K.tenure)+(type336(j.professionId)==='it'?K.it:0)+sh.r*K.share,K.min,K.max);
}
function rtoLive336(){const R=s?.remote336?.rto;return R&&!R.done&&job336()&&R.key===jobKey336()?R:null;}
function rtoStart336(z,t){
 const j=job336(),R=C336.rto;
 if(!j||fin336(s.age)<R.adult||!['remote','hybrid'].includes(j.format)||emp336(j)!==s.country)return;
 if(z.rto&&!z.rto.done)return;
 if(z.fmtT!=null&&t-z.fmtT<R.after)return;
 if(z.rtoLast!=null&&t-z.rtoLast<R.gap)return;
 if(t-z.t0<R.after)return;
 let rate=fin336(share336(s.country).rto);
 const pf=perf336();
 rate*=pf<55?R.perfLow:pf>75?R.perfHigh:1;
 if(type336(j.professionId)==='it')rate*=R.it;
 if(!(h336('rto|'+t)<1-Math.pow(1-clamp336(rate,0,.9),1/12)))return;
 const n=++z.n;
 z.rto={n,t,until:t+R.term,from:fmtNow336(j),target:rtoTarget336(j),key:jobKey336(j)};
 z.rtoLast=t;
 if(!s.pending.some(q=>q?.type==='rto336'&&q.n===n))s.pending.push({type:'rto336',n,since:t});
}
function rtoApply336(R,how){
 R.done=how;
 setFmt336(R.target);
 const H=hrs336(roadH336(R.target)),U=of336(t336());
 if(how==='no')rec336(T336.recRtoNo,fill336(T336.recRtoNoT,{U,F:T336.fmtIn[R.target]}));
 else rec336(T336.recRto,fill336(T336.recRtoT,{U,F:T336.fmtIn[R.target],H}));
}
function rtoOpts336(R,close){
 const out=[];
 out.push({label:fill336(T336.rtoYes,{F:fmtLabel336(R.target)}),hint:fill336(T336.rtoYesHint,{H:hrs336(roadH336(R.target))}),fn:()=>{
  close();
  const go=()=>{rtoApply336(R,'yes');try{save();}catch(e){}},add=roadH336(R.target)-roadH336(fmtNow336());
  if(add>0&&typeof gate276==='function'&&!gate276({label:fill336(T336.rtoYes,{F:fmtLabel336(R.target)}),hours:add,area:'work',go,back:()=>rtoMenu336(null)}))return;
  go();
 }});
 if(!R.asked)out.push({label:T336.rtoKeep,hint:fill336(T336.rtoKeepHint,{Q:pct336(rtoOdds336())}),fn:()=>{
  close();R.asked=1;
  if(h336('rk|'+R.n+'|'+R.t)<rtoOdds336()){R.done='keep';z336().fmtT=t336();rec336(T336.recRtoKeep,T336.recRtoKeepT);}
  else rtoApply336(R,'no');
  try{save();}catch(e){}
 }});
 out.push({label:T336.rtoSearch,hint:fill336(T336.rtoSearchHint,{U:until336(R.until)}),fn:()=>{close();try{Object.assign(path16().view,{format:'remote',country:s.country,page:0});openPath16('vacancies58');}catch(e){console.error(e);}}});
 out.push({label:T336.rtoLater,hint:fill336(T336.rtoLaterHint,{U:cap336(inM336(R.until+1))}),fn:()=>{close();}});
 return out;
}
function rtoMenu336(q){
 const R=rtoLive336();if(!R)return;
 const close=()=>{if(q&&s.pending[0]===q)s.pending.shift();};
 const opts=rtoOpts336(R,close);
 card336('rto336',T336.rtoTitle,T336.rtoText[R.target],opts,{rows:[
  {label:'Сейчас',value:cap336(fmtLabel336(R.from)),note:'дорога '+hrs336(roadH336(R.from))+' в неделю'},
  {label:'Будет',value:cap336(fmtLabel336(R.target)),note:'дорога '+hrs336(roadH336(R.target))+' в неделю'},
  {label:'Срок',value:until336(R.until),note:'дальше — новый формат'}],main:opts.slice(0,2).map(o=>o.label)},'Работа');
}
function skip336(){
 s.pending.shift();try{save();}catch(e){}
 if(s.pending.length)return resolvePending();
 if(!$('#modal').open&&typeof settleChoice==='function'){window.__gateRestore277=1;try{settleChoice();}finally{window.__gateRestore277=0;}return;}
 render();
}
function openWin336(q){
 const R=rtoLive336();
 if(!on336()||!R||R.n!==q.n)return skip336();
 // Окно снимается с очереди сразу: закрыли крестиком — остаётся пункт «Ожидают ответа» до срока.
 if(s.pending[0]===q)s.pending.shift();
 return rtoMenu336(null);
}
// Прогноз: срок окна прошёл — со следующего месяца новый формат (правило 275.93).
if(B336.at27514)at27514=function(k,fn,...rest){
 const R=on336()?rtoLive336():null;
 if(!R||typeof fn!=='function')return B336.at27514.call(this,k,fn,...rest);
 const g=function(...b){
  const j=s.job;
  if(!j||s.clock.ticks<=R.until+1)return fn.apply(this,b);
  const keep=j.format;j.format=R.target==='office'?'near':R.target;
  try{return fn.apply(this,b);}finally{j.format=keep;}
 };
 return B336.at27514.call(this,k,g,...rest);
};

// ---------- 6. «Ожидают ответа» (только чтение) ----------
function items336(){
 const out=[];if(!on336())return out;
 const t=t336(),R=rtoLive336();
 if(R&&t<=R.until)out.push({ref:{kind:'remote336',id:'rto'},q:{expires:R.until+1,until:R.until+1},title:T336.itemRto,note:fill336(T336.itemRtoNote,{U:cap336(inM336(R.until+1))}),expires:R.until+1});
 const P=nomadPermit336(s.country);
 if(P&&P.expires-t<=C336.end&&!(s.path16?.permitApplications||[]).some(a=>a&&a.kind==='nomad336'&&a.country===s.country&&a.status==='submitted')){
  const q=nvQuote336(s.country);
  out.push({ref:{kind:'remote336',id:'nv'},q:{expires:P.expires,until:P.expires},title:T336.itemEnd,note:fill336(T336.itemEndNote,{U:until336(P.expires-1),R:q.renew&&!q.why?'можно продлить':'дальше — другое основание или выезд'}),expires:P.expires});
 }
 return out;
}
if(B336.decisionItems24)decisionItems24=function(...a){
 const list=B336.decisionItems24.apply(this,a);
 try{for(const i of items336())if(!(typeof snoozed270==='function'&&snoozed270(i.ref,i.q)))list.push(i);}catch(e){console.error(e);}
 return list;
};
if(B336.decisionRecord24)decisionRecord24=function(ref,...r){
 if(ref?.kind==='remote336'){const i=items336().find(i=>i.ref.id===ref.id);return i?{...i.q}:null;}
 return B336.decisionRecord24.call(this,ref,...r);
};
if(B336.decisionActive24)decisionActive24=function(ref,...r){
 if(ref?.kind==='remote336')return items336().some(i=>i.ref.id===ref.id);
 try{
  if(ref?.kind==='permit'){
   const q=(s.path16?.permitApplications||[]).find(a=>a&&a.id===ref.id);
   if(q&&q.kind==='nomad336'&&(s.clock.tasks||[]).some(t=>t&&t.kind==='pathMove'&&!['completed','cancelled'].includes(t.state)&&String(t.source||'').split('~')[0]===q.country))return false;
  }
 }catch(e){}
 return B336.decisionActive24.call(this,ref,...r);
};
if(B336.openDecision24)openDecision24=function(kind,id,...r){
 if(kind==='remote336')return id==='rto'?rtoMenu336(null):nomadMenu336(s.country);
 return B336.openDecision24.call(this,kind,id,...r);
};
if(B336.topic270)topic270=function(ref,q,...r){
 if(ref?.kind==='remote336')return 'remote336:'+ref.id;
 return B336.topic270.call(this,ref,q,...r);
};

// ---------- вход: окно работодателя и «Найти действие» ----------
if(B336.employerOpts2732)employerOpts2732=function(...a){
 const out=B336.employerOpts2732.apply(this,a);
 try{if(on336()&&s.job&&Array.isArray(out)&&(fmtNow336()!=='office'||['hybrid','remote'].some(x=>fmtWhy336(x)==='')))out.push({label:'Формат работы · '+fmtLabel336(fmtNow336()),hint:'удалёнка, гибрид, работа из другой страны',fn:formatMenu336});}catch(e){console.error(e);}
 return out;
};
if(B336.actionCatalog24)actionCatalog24=function(...a){
 const list=B336.actionCatalog24.apply(this,a);
 try{
  if(on336()&&Array.isArray(list)){
   const j=s.job;
   list.push({id:'remote336',group:'Работа',label:T336.actFmt,keywords:'удалёнка удаленно гибрид из дома офис формат работы',reason:j?'':T336.whyNoJob,fn:formatMenu336});
   list.push({id:'remote336ab',group:'Работа',label:T336.actAbroad,keywords:'работать из другой страны удалённо переезд кочевник релокация',reason:j?.format==='remote'?'':T336.whyRemoteJob,fn:abroadMenu336});
   list.push({id:'remote336nv',group:'Документы',label:T336.actVisa,keywords:'виза цифрового кочевника удалённой работы nomad dnv',reason:j?.format==='remote'?'':T336.whyRemoteJob,fn:()=>nomadPermit336(s.country)?nomadMenu336(s.country):abroadMenu336()});
  }
 }catch(e){console.error(e);}
 return list;
};

// ---------- 7. Месяц ----------
function scenes336(z,t){
 const j=job336();if(!j||fin336(s.age)<C336.adult)return;
 const M=z.mv;
 if(M&&j.remote336&&s.country===M.cc){
  const d=t-M.t;
  if(!M.tax&&d>=C336.tax.after){
   M.tax=1;
   const T=remote336Tax[M.cc]||remote336Tax.all;
   rec336(T336.recTax,fill336(T336.recTaxT,{IN:in336(M.cc),T}),'Работа');
  }
  if(!M.cow&&d>=C336.cowork.from&&d<=C336.cowork.to){
   if(h336('cow|'+M.t+'|'+d)<C336.cowork.p/(C336.cowork.to-C336.cowork.from+1)*2||d===C336.cowork.to&&h336('cowl|'+M.t)<C336.cowork.p){
    M.cow=1;rec336(T336.recCowork,fill336(pick336(T336.recCoworkT,'cow|'+M.t),{IN:in336(M.cc)}),'Общение');
   }
  }
 }
 if(j.format==='remote'&&!j.remote336&&(z.qT==null||t-z.qT>=C336.quiet.gap)&&t-z.t0>=6){
  if(h336('quiet|'+t)<1-Math.pow(1-C336.quiet.p,1/12)){
   z.qT=t;
   if(rec336(T336.recQuiet,pick336(T336.recQuietT,'q|'+t),'Общение'))s.mood=clamp336(fin336(s.mood,50)-1,0,100);
  }
 }
}
function month336(){
 if(!on336())return;
 const z=z336(),t=t336();
 if(z.mt===t)return;
 z.mt=t;
 // Виза: решения в срок (и заявка, поданная до первого месяца 336).
 for(const a of s.path16?.permitApplications||[])if(a&&a.kind==='nomad336'&&a.status==='submitted'&&a.due<=t)nvDecide336(a);
 if(z.t0==null){z.t0=t;return;}
 // Срок «Вернуться в офис» — без ответа сменится формат.
 const R=z.rto;
 if(R&&!R.done){
  if(!job336()||R.key!==jobKey336())R.done='gone';
  else if(t>R.until)rtoApply336(R,'late');
 }
 for(const [cc,A] of Object.entries(z.abs||{}))if(t>A.until+12)delete z.abs[cc];
 rtoStart336(z,t);
 scenes336(z,t);
}
if(B336.autonomousMonth)autonomousMonth=function(...a){
 const out=B336.autonomousMonth.apply(this,a);
 try{month336();}catch(e){window.__err336=String(e&&e.stack||e);console.error(e);}
 return out;
};

// ---------- 8. Продолжение 274 ----------
if(B336.transformLife274)transformLife274=function(F,...rest){
 const out=B336.transformLife274.call(this,F,...rest);
 try{if(F)delete F.remote336;}catch(e){console.error(e);}
 return out;
};
