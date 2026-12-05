'use strict';
// Сборка 310 «Эмиграция: путь вместо тупика». Числа и слова — emigr310-data.js.
// Прогон 305 (jobs305_lives): уехавшие за границу в 45–54 без работы около половины лет (дома — 4%). Стенд 310
// (tools/emigr310_lives.js) разложил причины: вакансии за границей почти все закрыты языком (B1 у всех профессий), а
// пока язык растёт сам (A1 за два года, B1 за восемь), разрешение кончается (семейное — 36 мес.), его никто не продлевает,
// и человека возвращают домой. Пути в игре были (курсы, продление, ПМЖ, гражданство), их не было видно. Что сделано:
// 1. Язык. Места «почти без языка»: часть вакансий склада, уборки, доставки, выгула собак, озеленения, сцены и
//    операторов станков берут с A1–A2 (доля и уровень — emigr310Country[cc].low; v.lang310); часть вакансий ИТ и
//    науки — на английском (en, v.language 'en' и v.en310). Отметка ставится вакансии при создании, по зерну id
//    (h2752), случайные числа игры не тратятся. Языковая практика (practiceMonth310, в месяце): работа на языке страны,
//    место «без языка», работа на английском, очная учёба на языке программы, школа у героя-ребёнка — рост уровня до cap
//    (emigr310Cfg.practice); дети героя за границей учат язык быстрее (p.lang310), запись «Имя переводит» — один раз.
//    Строка «Не хватает» про язык в вакансии — сколько курсов до нужного уровня.
// 2. Признание диплома (только в жизнях, начатых с 310, — s.emigr310.life): профессия с обязательным дипломом за
//    границей открыта, если диплом этой страны или признан в ней (x.recog310), иначе «Диплом другой страны нужно
//    признать …» с кнопкой «Подтвердить диплом». Признание — recogQuote310 (цена, срок, шанс — то, что спишет и бросит
//    startRecog310; бросок по h2752 при подаче), не признали полностью — признают на ступень ниже. Учитель, воспитатель,
//    соцработник, ассистент аптеки с дипломом другой страны — ещё допуск по стране (regQuote310, через gate276).
//    Допуск 275.6/295 (врач, юрист и др.) не тронут. У кого место уже есть — не ужесточается.
// 3. Право работать. Живёте в стране законно, но работать основание не даёт (r.hours 0, не учитесь) — откликаться можно,
//    разрешение по офферу оформляется после него (documentRoute45 'after-offer'; startJob16 по-прежнему ждёт разрешения).
// 4. Видимый путь — окно «Работа здесь: что мешает» (emigrMenu310) и пункт «Ожидают ответа» (emigr310): право,
//    основание жить, срок разрешения, язык, места без языка, признание, допуск, поиск, ПМЖ и гражданство — с кнопками в
//    прежние окна (applyPermit16, settlementMenu124, naturalizationMenu45, languageTask16, crisisMenu29, searchOn305).
//    Те же шаги отдаёт emigrSteps310() — стенд выполняет их как игрок, который делает то, что показано.
// Деньги — только то, что списывают прежние функции и startRecog310/startReg310 разово при подаче; прогноз их не ждёт
// (как license16). Отрисовка ничего не пишет.

const B310={jobEligibility16,makeVacancies16,startJob16,autonomousMonth,finishTask,start,decisionItems24,decisionRecord24,decisionActive24,openDecision24,topic270,actionCatalog24,
 jobNeed273:typeof jobNeed273==='function'?jobNeed273:null,
 vacancyBuild273:typeof vacancyBuild273==='function'?vacancyBuild273:null,
 documentRoute45:typeof documentRoute45==='function'?documentRoute45:null,
 langNeed273:typeof langNeed273==='function'?langNeed273:null,
 transformLife274:typeof transformLife274==='function'?transformLife274:null};
const ord310={certificate:0,vocational:1,bachelor:2,master:3,phd:4};
const lvlNames310=['certificate','vocational','bachelor','master','phd'];

// Хук тестов (только под navigator.webdriver): window.__emigr310Off — поведение до 310 в той же странице.
function off310(){return typeof window!=='undefined'&&!!window.__emigr310Off&&typeof navigator!=='undefined'&&!!navigator.webdriver;}
function on310(){return typeof s!=='undefined'&&s&&!s.dead&&s.clock&&!off310();}
function local310(cc){return (country16[cc||s.country]||[])[0];}
function cdata310(cc){return emigr310Country[cc||s.country]||{};}
function life310(){return !!(s&&s.emigr310&&s.emigr310.life);}
function st310(){return s.emigr310??={life:false};}
function T310(k,v={}){let t=String(emigr310T[k]||'');for(const [a,b] of Object.entries(v))t=t.split('{'+a+'}').join(String(b));return t;}
function inC310(cc){return typeof inCountry27536==='function'?inCountry27536(cc):'в '+(countries[cc]?.name||cc);}
function langLow310(l){return String(lang16[l]||l).toLowerCase();}
// «на нидерландском», «на хинди»
function langPrep310(l){const n=langLow310(l);return /ий$/.test(n)?n.replace(/ий$/,'ом'):/ый$/.test(n)?n.replace(/ый$/,'ом'):n;}
function citizen310(cc){try{return citizenRight31(cc||s.country);}catch(e){return false;}}
// Живёте не в стране рождения (или в ней без гражданства) — эмиграция в смысле этой сборки.
function abroad310(){return on310()&&s.age>=18&&!!s.birthCountry&&(s.country!==s.birthCountry||!citizen310(s.country));}
function arrived310(){const h=(path16().residenceHistory||[]).filter(h=>h.country===s.country).at(-1);return h&&Number.isFinite(h.from)?h.from:null;}

// ---------- 1. Язык: места почти без языка и работа на английском ----------
function mark310(v){
 if(!v||v.mark310||off310())return v;
 v.mark310=1;
 const d=cdata310(v.country),loc=local310(v.country),key='310|'+v.id+'|'+v.country;
 if(d.low&&emigr310Cfg.lowProfs.includes(v.profession)&&v.language===loc&&h2752(key+'|low')<d.low[0])v.lang310=d.low[1];
 if(d.en&&loc!=='en'&&emigr310Cfg.enProfs.includes(v.profession)&&v.language===loc&&v.format!=='remote'&&h2752(key+'|en')<d.en[0]){v.language='en';v.en310=1;}
 return v;
}
makeVacancies16=function(...a){
 const r=B310.makeVacancies16.apply(this,a);
 try{for(const v of path16().vacancies||[])mark310(v);}catch(e){console.error(e);}
 return r;
};
// Место «почти без языка» — и у работы: практика на нём медленнее (practiceMonth310).
startJob16=function(id,...rest){
 const a=(path16().jobApplications||[]).find(a=>a.id===id),before=s.job;
 const r=B310.startJob16.call(this,id,...rest);
 try{if(s.job&&s.job!==before&&a&&a.vacancy){if(a.vacancy.lang310)s.job.lang310=a.vacancy.lang310;if(a.vacancy.en310)s.job.en310=1;}}catch(e){console.error(e);}
 return r;
};
function langWhy310(v,need){return lang16[v.language]+' '+cefr16[need];}

// ---------- 2. Признание диплома ----------
function dipKey310(d,cc){return (d.id||[d.country,d.field,d.level,d.year].join('|'))+':'+cc;}
function recog310(d,cc){return (path16().recog310||{})[dipKey310(d,cc)]||null;}
// Ступень, на которой диплом считается в стране cc: своя страна, старый (legacy, без страны) — как есть; иначе признанная.
function dipLevel310(d,cc){
 if(!d)return -1;
 if(d.legacy||!d.country||!countries[d.country]||d.country===cc)return ord310[d.level]??-1;
 const r=recog310(d,cc);return r?(ord310[r.lv]??-1):null;
}
// Дипломы другой страны, которые что-то открывают: в их направлении есть профессия с обязательным дипломом (без допуска 275.6).
function foreignDips310(cc){return (path16().diplomas||[]).filter(d=>d&&!d.legacy&&d.country&&countries[d.country]&&d.country!==cc&&(ord310[d.level]??-1)>=1&&
 professions16.some(p=>p.required&&!p.license&&p.field===d.field&&(ord310[p.required]??9)<=(ord310[d.level]??-1)));}
function regKey310(pid,cc){return 'reg:'+pid+':'+cc;}
// Работает по этой профессии в этой стране (или есть допуск) — новые требования его не касаются.
function exempt310(pid,cc){
 const x=path16(),j=s.job;
 if(j&&j.professionId===pid&&(j.workplace?.country||s.country)===cc)return true;
 return (x.licenses||[]).includes(pid+':'+cc);
}
// null — диплом не мешает; {kind:'recog', dips} — нужен признанный; {kind:'reg'} — признан, нужен допуск по стране.
function dipNeed310(p,cc){
 if(!life310()||!p||!p.required||p.license||exempt310(p.id,cc))return null;
 const need=ord310[p.required]??0,x=path16(),dips=(x.diplomas||[]).filter(d=>d&&(ord310[d.level]??-1)>=need);
 if(!dips.length)return null; // диплома нет вовсе — это прежняя причина «Обязателен диплом»
 const ok=dips.some(d=>{const l=dipLevel310(d,cc);return l!==null&&l>=need;});
 const home=dips.some(d=>d.legacy||!d.country||!countries[d.country]||d.country===cc);
 if(!ok)return {kind:'recog',dips:dips.filter(d=>dipLevel310(d,cc)===null||dipLevel310(d,cc)<need)};
 if(!home&&emigr310Cfg.regProfs.includes(p.id)&&!(x.recog310||{})[regKey310(p.id,cc)])return {kind:'reg'};
 return null;
}

// ---------- 3. Право работать: отклик до разрешения у живущих здесь без права работать ----------
function sponsorOk310(v){
 if(!on310()||!v||v.country!==s.country||v.format==='remote'||citizen310(v.country))return false;
 const x=path16();if(x.study)return false;
 try{const r=rights31(v.country,v);return r.reside&&!(r.hours>0);}catch(e){return false;}
}
const zeroHours310=/^Для этой вакансии разрешено 0 ч\/нед\./;

jobEligibility16=function(v,...rest){
 const r=B310.jobEligibility16.call(this,v,...rest);
 try{
  if(!r||!Array.isArray(r.why)||!v||!on310())return r;
  const p=profession16(v.profession);
  if(v.lang310&&p){
   for(let k=v.lang310+1;k<=6;k++){
    const w=langWhy310(v,k),i=r.why.indexOf(w);
    if(i<0)continue;
    if(level16(v.language)>=v.lang310)r.why.splice(i,1);else r.why[i]=langWhy310(v,v.lang310);
    break;
   }
  }
  if(sponsorOk310(v))r.why=r.why.filter(w=>!zeroHours310.test(w));
  if(p&&!r.why.some(w=>/^Обязателен диплом/.test(w))){
   const n=dipNeed310(p,v.country);
   if(n)r.why.push(n.kind==='recog'?T310('recogWhy',{W:inC310(v.country)}):T310('regWhy'));
  }
 }catch(e){console.error(e);}
 return r;
};
if(B310.documentRoute45)documentRoute45=function(v,...rest){
 const r=B310.documentRoute45.call(this,v,...rest);
 try{if(r==='permit'&&sponsorOk310(v))return 'after-offer';}catch(e){console.error(e);}
 return r;
};

// Признание: те же числа, что спишет и бросит startRecog310.
function recogQuote310(dipId,cc){
 cc=cc||s.country;
 const x=path16(),d=(x.diplomas||[]).find(d=>d&&d.id===dipId),R=cdata310(cc).recog;
 if(!d||!R||!countries[cc])return null;
 const key=dipKey310(d,cc),fee=c().cost*R.fee,retryAt=(x.retry||{})['recog310-'+key]||0;
 const live=(s.clock.tasks||[]).find(t=>t.kind==='recog310'&&t.key310===key&&!['completed','cancelled'].includes(t.state))||null;
 const done=recog310(d,cc),n=((x.recogTry310||{})[key]||0);
 const roll=h2752('recog310|'+key+'|'+n),q={d,cc,key,R,fee,months:R.months,hours:emigr310Cfg.hours.recog,chance:R.chance,roll,live,done,retryAt};
 q.home=d.country===cc;q.young=s.age<16;q.wait=s.clock.ticks<retryAt;q.money=expenseAvailable231()+1e-6<fee;
 q.ready=!q.home&&!q.done&&!q.live&&!q.young&&!q.wait&&!q.money&&!s.dead;
 q.why=q.home?'Диплом этой страны признавать не нужно':q.done?'Уже признан':q.live?'Документы уже рассматриваются':q.young?'С 16 лет':q.wait?'Новая попытка — '+sinceMonth273(retryAt):q.money?'Не хватает '+money(fee):'';
 return q;
}
function startRecog310(dipId,cc,back=null){
 const q=recogQuote310(dipId,cc);
 if(!q)return false;
 if(!q.ready){toast(q.why||'Сейчас подать нельзя.');return false;}
 const go=()=>{
  const r=recogQuote310(dipId,cc);if(!r||!r.ready)return;
  if(!spend231(r.fee,'Признание диплома'))return toast('Не хватает '+money(r.fee)+'.');
  const x=path16();(x.recogTry310??={})[r.key]=((x.recogTry310[r.key])||0)+1;
  x.retry['recog310-'+r.key]=s.clock.ticks+emigr310Cfg.retry;
  task16('recog310','Признание диплома · '+(countries[r.cc]?.name||r.cc),r.months,{key310:r.key,dip310:r.d.id,cc310:r.cc,roll310:r.roll,chance310:r.chance},r.hours);
 };
 if(typeof gate276==='function'&&!gate276({label:'Признание диплома',hours:q.hours,area:'plans',go,back}))return false;
 go();
 return true;
}
function dipName310(d){return (d.title||levels16[d.level]||'Диплом')+(countries[d.country]?' · '+countries[d.country].name:'');}
function recogMenu310(dipId,cc,back=null){
 const q=recogQuote310(dipId,cc);if(!q)return;
 const again=()=>recogMenu310(dipId,cc,back),R=q.R,where=inC310(q.cc);
 const lower=lvlNames310[Math.max(0,(ord310[q.d.level]??1)-1)];
 const text='Чтобы '+where+' диплом другой страны считался своим, его признают: проверяют программу, часы и оценки'+(R.who?' ('+R.who+')':'')+'. '+
  'Срок — '+q.months+' мес., оформление — '+money(q.fee)+' сразу. Обычно признают на той же ступени (примерно '+Math.round(q.chance*100)+' из 100); '+
  'если программа сильно отличается — на ступень ниже ('+lower273(levels16[lower]||lower)+'). После признания работодатели читают диплом как местный.';
 const need=[];
 if(!q.done&&!q.live){
  if(q.wait)need.push({text:'Новая попытка',when:sinceMonth273(q.retryAt)});
  if(q.money)need.push({text:'На оформление нужно '+money(q.fee),when:'на счёте '+money(Math.max(0,s.cash))});
 }
 if(typeof nextCard273!=='undefined')nextCard273={kind:'recog310',area:'Работа',title:'Признание диплома · '+(countries[q.cc]?.name||q.cc),h2:'sub',build:()=>{
  const card={rows:[],need,more:[],main:['Подать на признание'],text:false};
  card.rows.push({label:'Диплом',value:dipName310(q.d)});
  if(q.done)card.status={text:q.done.full?'Признан на той же ступени':'Признан частично: '+lower273(levels16[q.done.lv]||q.done.lv),tone:'ok'};
  else if(q.live)card.status={text:'Документы рассматриваются · '+answerIn273(taskLeft273(q.live),'итог'),tone:'wait'};
  else{
   card.rows.push({label:'Получите',value:'диплом как местный',note:'вакансии с обязательным дипломом '+where});
   card.rows.push({label:'Срок',value:q.months+' мес. · '+q.hours+' ч/нед.'});
   card.rows.push({label:'Цена',value:money(q.fee)+' сразу'});
   card.chance={label:'Признают на той же ступени',p:q.chance};
  }
  card.more.push({title:'Как это устроено',text});card.moreHint='как это устроено';
  return card;
 }};
 try{
  show('Признание диплома',text,[
   {label:'Подать на признание',hint:q.months+' мес. · '+money(q.fee)+' · шанс '+Math.round(q.chance*100)+'%',disabled:!q.ready,why:q.why,
    fn:()=>{const n=(s.clock.tasks||[]).length;startRecog310(dipId,cc,again);if((s.clock.tasks||[]).length>n){save();if(back)back();else again();}}},
   {label:back?'Назад':'Закрыть',fn:()=>{if(back)back();}}
  ]);
 }finally{if(typeof nextCard273!=='undefined')nextCard273=null;}
}
// Допуск по стране для учителя, воспитателя, соцработника, ассистента аптеки.
function regQuote310(pid,cc){
 cc=cc||s.country;
 const p=profession16(pid),R=cdata310(cc).reg,x=path16();
 if(!p||!R||!emigr310Cfg.regProfs.includes(pid))return null;
 const key=regKey310(pid,cc),fee=c().cost*R.fee,retryAt=(x.retry||{})['reg310-'+key]||0,n=((x.recogTry310||{})[key]||0);
 const live=(s.clock.tasks||[]).find(t=>t.kind==='reg310'&&t.key310===key&&!['completed','cancelled'].includes(t.state))||null;
 const q={p,pid,cc,key,R,fee,months:R.months,hours:emigr310Cfg.hours.reg,chance:R.chance,roll:h2752('reg310|'+key+'|'+n),live,done:!!(x.recog310||{})[key],retryAt};
 const dn=dipNeed310(p,cc);q.noRecog=!!(dn&&dn.kind==='recog');
 q.lang=local310(cc);q.langShort=level16(q.lang)<(p.language||3);
 q.young=s.age<18;q.wait=s.clock.ticks<retryAt;q.money=expenseAvailable231()+1e-6<fee;
 q.ready=!q.done&&!q.live&&!q.noRecog&&!q.langShort&&!q.young&&!q.wait&&!q.money&&!s.dead;
 q.why=q.done?'Допуск уже есть':q.live?'Документы уже рассматриваются':q.noRecog?'Сначала признание диплома':q.langShort?'Сначала '+langLow310(q.lang)+' '+cefr16[p.language||3]:q.young?'С 18 лет':q.wait?'Новая попытка — '+sinceMonth273(retryAt):q.money?'Не хватает '+money(fee):'';
 return q;
}
function startReg310(pid,cc,back=null){
 const q=regQuote310(pid,cc);
 if(!q)return false;
 if(!q.ready){toast(q.why||'Сейчас подать нельзя.');return false;}
 const go=()=>{
  const r=regQuote310(pid,cc);if(!r||!r.ready)return;
  if(!spend231(r.fee,'Допуск к профессии'))return toast('Не хватает '+money(r.fee)+'.');
  const x=path16();(x.recogTry310??={})[r.key]=((x.recogTry310[r.key])||0)+1;
  x.retry['reg310-'+r.key]=s.clock.ticks+emigr310Cfg.retry;
  task16('reg310','Допуск · '+r.p.title,r.months,{key310:r.key,pid310:r.pid,cc310:r.cc,roll310:r.roll,chance310:r.chance},r.hours);
 };
 if(typeof gate276==='function'&&!gate276({label:'Допуск · '+q.p.title,hours:q.hours,area:'plans',go,back}))return false;
 go();
 return true;
}
function regMenu310(pid,cc,back=null){
 const q=regQuote310(pid,cc);if(!q)return;
 const again=()=>regMenu310(pid,cc,back),where=inC310(q.cc);
 const text='С дипломом другой страны профессия «'+q.p.title+'» '+where+' открывается допуском: после признания диплома — проверка программы и экзамен '+
  langPrep310(q.lang)+' (часто с практикой под присмотром). Срок — '+q.months+' мес. по '+q.hours+' ч в неделю, оформление — '+money(q.fee)+' сразу. '+
  'С первого раза проходят примерно '+Math.round(q.chance*100)+' из 100; не вышло — новая попытка через полгода после подачи.';
 const need=[];
 if(!q.done&&!q.live){
  if(q.noRecog)need.push({text:'Сначала признание диплома',short:'сначала признание'});
  if(q.langShort)need.push(typeof langNeed273==='function'?langNeed273(q.lang,q.p.language||3,again):{text:lang16[q.lang]+' '+cefr16[q.p.language||3]});
  if(q.wait)need.push({text:'Новая попытка',when:sinceMonth273(q.retryAt)});
  if(q.money)need.push({text:'На оформление нужно '+money(q.fee),when:'на счёте '+money(Math.max(0,s.cash))});
 }
 if(typeof nextCard273!=='undefined')nextCard273={kind:'reg310',area:'Работа',title:'Допуск · '+q.p.title,h2:'sub',build:()=>{
  const card={rows:[],need,more:[],main:['Подать на допуск'],text:false};
  if(q.done)card.status={text:'Допуск есть',tone:'ok'};
  else if(q.live)card.status={text:'Экзамен и проверка идут · '+answerIn273(taskLeft273(q.live),'итог'),tone:'wait'};
  else{
   card.rows.push({label:'Получите',value:'профессия «'+q.p.title+'» '+where});
   card.rows.push({label:'Срок',value:q.months+' мес. · '+q.hours+' ч/нед.'});
   card.rows.push({label:'Цена',value:money(q.fee)+' сразу'});
   card.chance={label:'С первого раза',p:q.chance};
  }
  card.more.push({title:'Как это устроено',text});card.moreHint='как это устроено';
  return card;
 }};
 try{
  show('Допуск к профессии',text,[
   {label:'Подать на допуск',hint:q.months+' мес. · '+money(q.fee)+' · шанс '+Math.round(q.chance*100)+'%',disabled:!q.ready,why:q.why,
    fn:()=>{const n=(s.clock.tasks||[]).length;startReg310(pid,cc,again);if((s.clock.tasks||[]).length>n){save();if(back)back();else again();}}},
   {label:back?'Назад':'Закрыть',fn:()=>{if(back)back();}}
  ]);
 }finally{if(typeof nextCard273!=='undefined')nextCard273=null;}
}
if(typeof time276!=='undefined'&&time276.always)time276.always.add('recog310');
finishTask=function(t,...rest){
 try{
  if(t&&(t.kind==='recog310'||t.kind==='reg310')&&!['cancelled','paused','completed'].includes(t.state)){
   const x=path16();x.recog310??={};
   if(t.kind==='recog310'){
    const d=(x.diplomas||[]).find(d=>d&&d.id===t.dip310);
    if(d&&!x.recog310[t.key310]){
     const full=t.roll310<t.chance310,lv=full?d.level:lvlNames310[Math.max(0,(ord310[d.level]??1)-1)];
     x.recog310[t.key310]={lv,full,tick:s.clock.ticks};
     log(full?emigr310T.recogDone:emigr310T.recogPart,T310(full?'recogText':'recogPartText',{D:dipName310(d),W:inC310(t.cc310),LV:lower273(levels16[lv]||lv)}),'Квалификация',true);
    }
   }else{
    const p=profession16(t.pid310);
    if(p&&!x.recog310[t.key310]){
     if(t.roll310<t.chance310){x.recog310[t.key310]={tick:s.clock.ticks};log(emigr310T.regDone,T310('regText',{P:p.title,W:inC310(t.cc310)}),'Квалификация',true);}
     else log(emigr310T.regFail,T310('regFailText',{P:p.title,W:inC310(t.cc310),WHEN:lower273(sinceMonth273(x.retry['reg310-'+t.key310]||s.clock.ticks))}),'Квалификация',true);
    }
   }
  }
 }catch(e){console.error(e);}
 return B310.finishTask.call(this,t,...rest);
};

// ---------- Окно вакансии: строки «Не хватает» ----------
if(B310.jobNeed273)jobNeed273=function(w,v,p,...rest){
 try{
  if(v&&p&&typeof w==='string'){
   const back=()=>jobDetails16(v.id);
   if(v.lang310&&w===langWhy310(v,v.lang310))return langNeed273(v.language,v.lang310,back);
   if(w===T310('recogWhy',{W:inC310(v.country)})){
    const n=dipNeed310(p,v.country),d=n&&n.dips&&n.dips[0];
    const q=d&&recogQuote310(d.id,v.country);
    if(q&&q.live)return {text:w,when:'документы рассматриваются, '+answerIn273(taskLeft273(q.live),'итог')};
    if(q)return {text:w,short:'сначала признание диплома',fix:{label:'Подтвердить диплом',hint:q.months+' мес. · '+money(q.fee),fn:()=>recogMenu310(d.id,v.country,back)}};
   }
   if(w===T310('regWhy')){
    const q=regQuote310(p.id,v.country);
    if(q&&q.live)return {text:w,when:'экзамен идёт, '+answerIn273(taskLeft273(q.live),'итог')};
    if(q)return {text:w,short:'сначала допуск',fix:{label:'Допуск · '+p.title,hint:q.months+' мес. · '+money(q.fee),fn:()=>regMenu310(p.id,v.country,back)}};
   }
  }
 }catch(e){console.error(e);}
 return B310.jobNeed273.call(this,w,v,p,...rest);
};
// Курс языка: сколько курсов до нужного уровня.
function courses310(lang,need){
 const L=languageLesson16('course'),have=path16().languages[lang]||0,gap=Math.max(0,need-have);
 const k=Math.max(1,Math.ceil(gap/L.gain-1e-9));
 return {k,months:k*L.months,L};
}
if(B310.langNeed273)langNeed273=function(lang,need,back,...rest){
 const r=B310.langNeed273.call(this,lang,need,back,...rest);
 try{
  if(r&&r.fix&&level16(lang)<need){
   const c=courses310(lang,need);
   r.fix.hint=r.fix.hint+' · до '+cefr16[need]+' — '+(c.k===1?'один курс':c.k+' '+plural273(c.k,'курс','курса','курсов')+' (около '+c.months+' мес.)');
  }
 }catch(e){console.error(e);}
 return r;
};
if(B310.vacancyBuild273)vacancyBuild273=function(v,...rest){
 const card=B310.vacancyBuild273.call(this,v,...rest);
 try{
  if(card&&v&&Array.isArray(card.rows)){
   if(v.lang310)card.rows.push({label:'Язык',value:langLow310(v.language)+' '+cefr16[v.lang310],note:'место почти без языка — практика на работе'});
   else if(v.en310)card.rows.push({label:'Язык',value:'английский',note:'рабочий язык команды'});
  }
 }catch(e){console.error(e);}
 return card;
};

// ---------- 4. Практика языка ----------
function grow310(obj,lang,rate,cap){
 if(!lang||!(rate>0))return 0;
 const v=Number(obj[lang])||0;if(v>=cap)return 0;
 const nv=Math.min(cap,Math.round((v+rate)*1e6)/1e6);obj[lang]=nv;return nv-v;
}
function practiceMonth310(){
 const z=st310();if(z.pm===s.clock.ticks)return;z.pm=s.clock.ticks;
 const x=path16(),P=emigr310Cfg.practice,loc=local310(),L=x.languages,before=Math.floor(L[loc]||0);let why='';
 const j=s.job;
 if(j&&s.age>=16&&j.format!=='remote'&&(j.workplace?.country||s.country)===s.country&&!(typeof workRightLost2756==='function'&&workRightLost2756())){
  if(j.language===loc){const low=j.lang310;if(grow310(L,loc,low?P.low.rate:P.work.rate,low?P.low.cap:P.work.cap))why='работа';}
  else if(j.language==='en'&&loc!=='en'){grow310(L,'en',P.en.rate,P.en.cap);if(grow310(L,loc,P.en.local,P.en.localCap))why='коллеги';}
 }
 const st=x.study;
 if(st&&st.status!=='paused'){
  const pr=prog16(st.program);
  if(pr&&pr.country===s.country&&pr.language){if(grow310(L,pr.language,P.study.rate,P.study.cap)&&pr.language===loc)why=why||'учёба';}
 }
 if(s.age<18&&s.age>=5&&s.birthCountry&&s.country!==s.birthCountry&&s.school&&(s.school.country||s.country)===s.country&&!(x.native||[]).includes(loc)){
  if(grow310(L,loc,P.school.rate,P.school.cap))why=why||'школа';
 }
 if(why&&Math.floor(L[loc]||0)>before)log('Язык стал привычнее',lang16[loc]+' · '+cefr16[level16(loc)]+'. Помогает '+(why==='работа'?'работа':why==='учёба'?'учёба':why==='школа'?'школа':'общение с коллегами')+'.','Адаптация');
 kidsMonth310();
}
// Дети героя за границей учат язык страны быстрее взрослых; когда ребёнок обогнал героя — запись один раз.
function kidsMonth310(){
 if(!s.birthCountry||s.country===s.birthCountry)return;
 const loc=local310(),at=arrived310(),P=emigr310Cfg.practice.child,z=st310();
 if(at===null)return;
 for(const p of s.people||[]){
  if(!p||!p.alive||p.age<3||p.age>=18||p.country!==s.country)continue;
  if(!(typeof ownChild53==='function'?ownChild53(p):p.role==='Ребенок'))continue;
  const born=s.clock.ticks-Math.round((Number(p.age)||0)*12);
  if(born>at-24)continue; // родился здесь или приехал совсем маленьким — язык страны для него свой
  p.lang310??={};
  grow310(p.lang310,loc,P.rate,P.cap);
  if((p.lang310[loc]||0)>=3&&level16(loc)<3&&!(z.kid||{})[p.id]){
   const f=p.gender==='f',top=s.log[0];
   log(T310('kidLang',{N:p.name}),T310('kidLangText',{N:p.name,a:f?'а':'',LP:langPrep310(loc),on:f?'она':'он'}),'Семья');
   // Зарисовку режиссёр может не пустить (лимит зарисовок) — тогда попробуем в другой месяц.
   if(s.log[0]!==top)(z.kid??={})[p.id]=s.clock.ticks;
  }
 }
}
autonomousMonth=function(...a){
 const r=B310.autonomousMonth.apply(this,a);
 try{if(on310())practiceMonth310();}catch(e){console.error(e);}
 return r;
};
start=function(...a){
 const r=B310.start.apply(this,a);
 try{if(typeof s!=='undefined'&&s){s.emigr310={life:true};}}catch(e){console.error(e);}
 return r;
};

// Семейное разрешение продлевают за полгода до конца, а не за три месяца (relocation68: permitCovered128 считал его
// действующим до последних трёх месяцев — окно продления легко было пропустить, и человека возвращали домой).
if(typeof permitCovered128==='function'){
 const pc310=permitCovered128;
 permitCovered128=function(kind,country,...rest){
  const v=pc310.call(this,kind,country,...rest);
  try{
   if(v&&kind==='family'&&on310()&&country===s.country&&!citizen310(country))
    return path16().permits.some(p=>validPermit31(p,country)&&(p.permanent||p.basis==='family'&&(p.expires===null||p.expires>s.clock.ticks+emigr310Cfg.item.expire)));
  }catch(e){console.error(e);}
  return v;
 };
}
// ---------- 5. Что мешает и что сделать ----------
function lastProf310(){
 const j=s.job;if(j&&j.professionId)return j.professionId;
 const e=(path16().experience.employment||[]).filter(e=>e&&e.profession).at(-1);return e?e.profession:null;
}
function familyAnchors310(cc){
 const x=path16(),ids=new Set();
 for(const p of x.permits||[])if(p&&p.country===cc&&p.basis==='family'&&p.source)ids.add(p.source);
 const P=typeof currentPartner==='function'?currentPartner():null;if(P)ids.add(P.id);
 for(const p of (typeof parents17==='function'?parents17():[]))ids.add(p.id);
 return [...ids].map(id=>s.people.find(p=>p&&p.id===id&&p.alive)).filter(p=>p&&p.country===cc&&permitSource16('family',p.id,cc));
}
function permitEnd310(cc){
 const x=path16();let best=null;
 for(const p of x.permits||[]){if(!validPermit31(p,cc))continue;if(p.expires===null||p.permanent)return {p,until:null};if(!best||p.expires>best.until)best={p,until:p.expires};}
 return best;
}
function pending310(cc){return (path16().permitApplications||[]).find(a=>a.country===cc&&a.status==='submitted')||null;}
// Состояние — только чтение.
function emigrState310(){
 if(!abroad310())return null;
 const cc=s.country,x=path16(),loc=local310(cc),citizen=citizen310(cc);
 let r={reside:true,hours:80};try{r=rights31(cc);}catch(e){}
 const right=citizen||permission16(cc,'work');
 const lv=level16(loc),need=emigr310Cfg.lang,end=citizen?null:permitEnd310(cc);
 const o={cc,loc,citizen,reside:citizen||r.reside,right,lv,need,end,pending:pending310(cc),search:!!x.search,job:!!s.job,study:!!x.study};
 o.expSoon=!citizen&&end&&end.until!==null&&end.until-s.clock.ticks<=emigr310Cfg.item.expire;
 o.recog=life310()?foreignDips310(cc).filter(d=>dipLevel310(d,cc)===null):[];
 o.reg=[];
 if(life310())for(const pid of emigr310Cfg.regProfs){const p=profession16(pid);if(!p)continue;const n=dipNeed310(p,cc);if(n&&n.kind==='reg'&&(x.diplomas||[]).some(d=>d&&d.field===p.field&&(ord310[d.level]??-1)>=(ord310[p.required]??0)))o.reg.push(pid);}
 return o;
}
// Срок для ПМЖ и гражданства — по прежним функциям только если их состояние уже заведено (settlementQuote124 и
// naturalizationQuote45 заводят его сами — отрисовка писать не должна).
function citReady310(){return !!(s.family17&&s.family17.citizenship231&&s.family17.citizenship231.country===s.country&&typeof citizenshipRules231!=='undefined'&&citizenshipRules231[s.country]);}
// ui — для окна (там можно звать проверки, которые заводят своё состояние: permitWhy2756 → migration30); без ui —
// только чтение (пункт «Ожидают ответа», стенд).
function emigrSteps310(ui=false){
 const o=emigrState310();if(!o)return [];
 const x=path16(),cc=o.cc,out=[],fee=c().cost*.004;
 const again=()=>emigrMenu310();
 // Право и основание
 if(!o.citizen&&(!o.right||!o.reside||o.expSoon)){
  for(const p of familyAnchors310(cc)){
   if(typeof permitCovered128==='function'&&permitCovered128('family',cc))break;
   const why=ui&&typeof permitWhy2756==='function'?permitWhy2756('family',p.id):'';
   const act=()=>applyPermit16('family',p.id,cc);
   out.push({key:'family',text:'Семейное основание · '+p.name,label:'Семейное разрешение · '+p.name,hint:money(fee)+' · 3 мес.',disabled:!!why,why,act,fn:()=>{if(!act())toast(why||'Подать не получилось.');save();again();}});
   break;
  }
  for(const a of (x.jobApplications||[]).filter(a=>a.status==='accepted'&&a.vacancy&&a.vacancy.country===cc)){
   if(permission16(cc,'work'))break;
   const why=ui&&typeof permitWhy2756==='function'?permitWhy2756('work',a.id):'';
   const act=()=>applyPermit16('work',a.id,cc);
   out.push({key:'offer',text:'Разрешение по офферу · '+jobTitle270(a.vacancy.title),label:'Разрешение по офферу',hint:money(fee)+' · 3 мес.',disabled:!!why,why,act,fn:()=>{if(!act())toast(why||'Подать не получилось.');save();again();}});
   break;
  }
  if(!o.reside&&typeof crisisMenu29==='function')out.push({key:'crisis',label:'Кризис и возвращение',fn:crisisMenu29});
 }
 if(!o.citizen&&typeof settlementQuote124==='function'&&(ui||citReady310())){
  try{const q=settlementQuote124();if(!q.reasons.length&&expenseAvailable231()>=q.fee)out.push({key:'pmj',label:'Оформить постоянное проживание',hint:money(q.fee),act:()=>settle124(q.country),fn:settlementMenu124});}catch(e){}
 }
 // Признание и допуск
 for(const d of o.recog){
  const q=recogQuote310(d.id,cc);if(!q||q.done)continue;
  if(q.live){out.push({key:'recogLive',text:'Признание диплома идёт',note:answerIn273(taskLeft273(q.live),'итог')});continue;}
  out.push({key:'recog',label:'Подтвердить диплом · '+(levels16[d.level]||d.level),hint:q.months+' мес. · '+money(q.fee)+' · шанс '+Math.round(q.chance*100)+'%',disabled:!q.ready,why:q.why,act:()=>startRecog310(d.id,cc,again),fn:()=>recogMenu310(d.id,cc,again)});
 }
 for(const pid of o.reg){
  const q=regQuote310(pid,cc);if(!q||q.done)continue;
  if(q.live){out.push({key:'regLive',text:'Допуск · '+q.p.title,note:answerIn273(taskLeft273(q.live),'итог')});continue;}
  out.push({key:'reg',label:'Допуск · '+q.p.title,hint:q.months+' мес. · '+money(q.fee),disabled:!q.ready,why:q.why,act:()=>startReg310(pid,cc,again),fn:()=>regMenu310(pid,cc,again)});
 }
 // Язык
 if(o.lv<o.need&&lang16[o.loc]){
  const t=(s.clock.tasks||[]).find(t=>t.kind==='pathLanguage'&&t.language===o.loc&&!['completed','cancelled'].includes(t.state));
  if(t)out.push({key:'langLive',text:'Курс · '+lang16[o.loc],note:answerIn273(taskLeft273(t),'идёт, закончится','стоит — в неделе нет свободных часов')});
  else{
   const C=courses310(o.loc,o.need),why=expenseAvailable231()<C.L.cost?'Не хватает '+money(C.L.cost):'';
   const act=()=>languageTask16(o.loc,'course');
   out.push({key:'lang',label:'Курс · '+lang16[o.loc],hint:C.L.months+' мес. · '+C.L.hours+' ч/нед. · '+money(C.L.cost)+' · до '+cefr16[o.need]+' — '+(C.k===1?'один курс':C.k+' '+plural273(C.k,'курс','курса','курсов')),disabled:!!why,why,act,fn:()=>{act();save();again();}});
  }
  const d=cdata310(o.cc);
  if(d.low&&!s.job)out.push({key:'low',label:'Места почти без языка',hint:'склад, уборка, доставка · с '+cefr16[d.low[1]],fn:()=>{Object.assign(x.view,{field:'service',format:'near',country:cc,page:0});x.marketKey=null;openPath16('jobs');}});
 }
 // Поиск
 if(!s.job&&!o.study&&!o.search&&s.age<67&&o.right){
  const lp=lastProf310(),act=()=>{if(typeof searchOn305==='function')return searchOn305(lp,null);if(!x.search)toggleSearch16();return true;};
  out.push({key:'search',label:'Включить фоновый поиск',hint:lp&&profession16(lp)?fields16[profession16(lp).field]?.name||'':'',act,fn:()=>{act();save();again();}});
 }
 return out;
}
function monthsLeft310(n){return n+' '+plural273(n,'месяц','месяца','месяцев');}
function emigrMenu310(){
 const o=emigrState310();
 if(!o)return toast('Вы живёте в своей стране — особых препятствий нет.');
 const steps=emigrSteps310(true),where=inC310(o.cc),need=[],rows=[];
 const fixOf=k=>{const st=steps.find(q=>q.key===k&&q.fn);return st?{label:st.label,hint:st.hint||'',fn:st.fn}:null;};
 if(!o.reside)need.push({word310:'основание жить',text:T310('stay',{W:where}),short:'нет основания',fix:fixOf('family')||fixOf('crisis')});
 else if(!o.right)need.push({word310:'право работать',text:T310('right',{W:where}),short:'нет права работать',fix:fixOf('family')||fixOf('offer')||null,...(fixOf('family')||fixOf('offer')?{}:{when:T310('sponsor')})});
 else if(o.expSoon)need.push({word310:'срок разрешения',text:T310('expire',{U:untilMonth273(o.end.until-1)}),fix:fixOf('family'),...(fixOf('family')?{}:{when:o.pending?'заявка рассматривается':T310('expireNote')})});
 if(o.lv<o.need){
  const C=courses310(o.loc,o.need),live=steps.find(q=>q.key==='langLive');
  need.push({word310:'язык',text:T310('lang',{LL:lang16[o.loc],NEED:cefr16[o.need],HAVE:cefr16[o.lv]}),short:'сначала язык',...(live?{when:'курс '+live.note}:{fix:fixOf('lang')})});
  const d=cdata310(o.cc);
  if(d.low)rows.push({label:'Пока язык слабый',value:'места почти без языка',note:'склад, уборка, доставка, озеленение — с '+cefr16[d.low[1]]});
 }
 for(const st of steps.filter(q=>q.key==='recog'))need.push({word310:'признание диплома',text:T310('recog',{W:where}),short:'сначала признание',fix:{label:st.label,hint:st.hint,fn:st.fn}});
 for(const st of steps.filter(q=>q.key==='recogLive'))rows.push({label:'Признание диплома',value:'документы рассматриваются',note:st.note});
 for(const st of steps.filter(q=>q.key==='reg'))need.push({word310:'допуск',text:T310('reg',{P:st.label.replace(/^Допуск · /,'')}),fix:{label:st.label,hint:st.hint,fn:st.fn}});
 const d=cdata310(o.cc);
 if(d.en&&level16('en')>=3)rows.push({label:'Работа на английском',value:'часть вакансий в ИТ и науке',note:'английский у вас '+cefr16[level16('en')]});
 if(!o.job&&!o.study&&!o.search&&o.right)need.push({word310:'поиск выключен',text:T310('search'),short:'поиск выключен',fix:fixOf('search')});
 else if(o.search)rows.push({label:'Поиск работы',value:'идёт сам'});
 if(!o.citizen){
  try{const q=settlementQuote124();if(!(s.age<18)){const left=Math.max(0,q.required-q.months);rows.push({label:T310('pmj'),value:q.reasons.length?(left?T310('pmjLeft',{M:left}):lower273(q.reasons[0])):T310('pmjReady')});}}catch(e){}
  try{const q=naturalizationQuote45();const left=Math.max(0,q.required-q.months);rows.push({label:T310('cit'),value:left?T310('citLeft',{M:left}):(q.reasons[0]?lower273(q.reasons[0]):'можно подавать')});}catch(e){}
 }
 const text=need.length?T310('lead',{W:where}):T310('leadOk');
 // Кнопка шага, которая уже стоит строкой «Не хватает», второй раз не дублируется.
 const inNeed=new Set(need.map(n=>n.fix&&n.fix.label).filter(Boolean));
 const opts=[];
 for(const st of steps)if(st.fn&&st.label&&!inNeed.has(st.label))opts.push({label:st.label,hint:st.hint||'',disabled:!!st.disabled,why:st.why||'',fn:st.fn});
 opts.push({label:'Вакансии',fn:()=>{Object.assign(path16().view,{country:o.cc,page:0});path16().marketKey=null;openPath16('jobs');}});
 opts.push({label:'Языки',fn:()=>openPath16('languages')});
 opts.push({label:'Документы и переезд',fn:()=>openPath16('mobility')});
 if(!o.citizen&&typeof settlementMenu124==='function')opts.push({label:'Постоянное проживание',fn:settlementMenu124});
 if(!o.citizen&&typeof naturalizationMenu45==='function')opts.push({label:'Гражданство',fn:naturalizationMenu45});
 opts.push({label:'Закрыть',fn:()=>{}});
 if(typeof nextCard273!=='undefined')nextCard273={kind:'emigr310',area:'Работа',title:T310('title').replace('здесь',where),h2:'hide',build:()=>{
  const card={rows,need,more:[],main:steps.filter(q=>q.fn&&q.label&&!q.disabled).slice(0,2).map(q=>q.label),text:false};
  const at=arrived310();card.sub=[countries[o.cc]?.name,at!==null&&at<=s.clock.ticks?'здесь '+lower273(sinceMonth273(at)):''].filter(Boolean).join(' · ');
  card.status=need.length?{text:'Мешает: '+need.map(n=>n.word310).filter(Boolean).slice(0,3).join(', '),tone:'bad'}:{text:T310('leadOk'),tone:'ok'};
  card.more.push({title:'Как это устроено',text:text+' Язык растёт и сам — от жизни в стране, работы и учёбы, но курс быстрее. Диплом другой страны признают один раз. Через пять лет жизни с разрешением можно оформить постоянное проживание, потом гражданство.'});
  card.moreHint='как это устроено';
  return card;
 }};
 try{show(T310('title'),text,opts);}finally{if(typeof nextCard273!=='undefined')nextCard273=null;}
}

// «Ожидают ответа»: нет работы за границей и что-то мешает; или кончается разрешение.
function item310(){
 const o=emigrState310();if(!o)return null;
 const ret=typeof retired283==='function'&&retired283();
 if(o.expSoon&&!o.pending&&familyAnchors310(o.cc).length&&!(typeof permitCovered128==='function'&&permitCovered128('family',o.cc)))
  return {ref:{kind:'emigr310',id:'permit'},q:{expires:o.end.until},title:emigr310T.titlePermit,note:untilMonth273(o.end.until-1)+' · продлить можно сейчас',expires:o.end.until};
 if(s.job||o.study||ret||s.age>=67)return null;
 const at=arrived310();if(at!==null&&s.clock.ticks-at<emigr310Cfg.item.idle)return null;
 const steps=emigrSteps310().filter(q=>q.fn&&q.label&&!q.disabled&&q.key!=='low');
 const blocked=!o.right||!o.reside||o.lv<o.need||o.recog.length||o.reg.length||!o.search;
 if(!blocked||!steps.length)return null;
 const what=[!o.right||!o.reside?'право работать':'',o.lv<o.need?'язык':'',o.recog.length?'диплом':'',o.reg.length?'допуск':'',!o.search&&o.right?'поиск выключен':''].filter(Boolean).join(', ');
 return {ref:{kind:'emigr310',id:'work'},q:{},title:emigr310T.title,note:'Мешает: '+what};
}
decisionItems24=function(...a){
 const list=B310.decisionItems24.apply(this,a);
 try{
  if(!on310())return list;
  const i=item310();
  if(i&&!(typeof snoozed270==='function'&&snoozed270(i.ref,i.q)))list.push(i);
 }catch(e){console.error(e);}
 return list;
};
decisionRecord24=function(ref,...rest){
 if(ref?.kind==='emigr310'){const i=on310()&&item310();return i&&i.ref.id===ref.id?{...i.q}:null;}
 return B310.decisionRecord24.call(this,ref,...rest);
};
decisionActive24=function(ref,...rest){
 if(ref?.kind==='emigr310'){const i=on310()&&item310();return !!i&&i.ref.id===ref.id;}
 return B310.decisionActive24.call(this,ref,...rest);
};
openDecision24=function(kind,id,...rest){
 if(kind==='emigr310')return emigrMenu310();
 return B310.openDecision24.call(this,kind,id,...rest);
};
topic270=function(ref,q,...rest){
 if(ref?.kind==='emigr310')return 'emigr310:'+ref.id;
 return B310.topic270.call(this,ref,q,...rest);
};
actionCatalog24=function(...a){
 const list=B310.actionCatalog24.apply(this,a);
 try{
  list.push({id:'emigr310',group:'Работа',label:'Работа за границей: что мешает',keywords:'эмиграция переезд язык диплом признание нострификация допуск разрешение виза пмж гражданство работа без языка',
   reason:abroad310()?'':'Вы живёте в своей стране',fn:emigrMenu310});
 }catch(e){console.error(e);}
 return list;
};
// Продолжение жизни: новая жизнь начинается через start() — отметка жизни 310 ставится там; признание у человека не
// хранится (x.recog310 — в path16 героя), его дипломы другой страны признаются заново.
