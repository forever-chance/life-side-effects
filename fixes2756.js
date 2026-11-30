'use strict';
// Сборка 275.6 «Право на работу» (просьбы владелицы 20 и 32).
// 1. Профессиональный допуск. Вакансия врача, медсестры, адвоката, хирурга или электромонтажника требовала допуск
//    («Нужен профессиональный допуск в стране вакансии») даже у того, кто получил диплом в этой стране. Теперь диплом
//    нужной ступени по направлению, полученный в стране, сам даёт допуск в ней (homeLicenses2756: запись в
//    path16().licenses, откуда её читают и проверка вакансии, и таблица условий readability20). Иностранный диплом
//    подтверждают прежним путём license16 (trajectory16.js): проверка документов и экзамен на языке страны, 3 месяца,
//    оформление — c().cost × 0,015 сразу, экзамен сдают с первого раза в 4 случаях из 5, новая попытка — через полгода после подачи (x.retry license16).
//    Окно «Профессиональный допуск» (licenseMenu2756) называет диплом и страну, путь, срок, цену и шанс — те же числа,
//    что потом списывает и бросает license16; кнопка «Подать на допуск» в окне вакансии открывает это окно.
// 2. Право работать при живой работе. Раньше, когда истекало рабочее разрешение (или учебный статус переставал
//    разрешать работу), зарплата молча переставала приходить, работа оставалась
//    без срока, руководитель продолжал предлагать повышение, а «Принять» отвечало «Нет права на работу». Теперь:
//    окно «Нет права работать» и пункт в «Ожидают ответа» (ключ темы — workRight2756): что случилось, «Зарплата
//    приостановлена», место держат 3 месяца (пока документы рассматривают — до решения), что можно сделать — продлить
//    разрешение (documents45, с подачей право возвращается сразу), подать на разрешение по этой работе или на семейное
//    основание по браку (relocation68 applyPermit16), уйти с работы. Предложения руководителя
//    на это время отложены, новых нет, дополнительных смен и проектов тоже (начатый закрывается без оплаты); право вернулось — зарплата идёт, отложенные предложения
//    возвращаются с тем же запасом времени. Права так и не появилось — работодатель расторгает договор.
//    Брак с гражданином или постоянным жителем страны, где вы живёте, — основание для семейного разрешения (с правом
//    работать) и без порога доверия (permitSource16); приехавший к вам из другой страны гражданином не считается.
//    Только у того, кто здесь не гражданин и у кого нет основания, разрешающего работу: часы выше потолка статуса —
//    отдельная тема, как до 275.6.
//    Деньги: зарплата во время приостановки — 0 и в месяце (trajectory16 monthlyFinance), и в бюджете (finance39);
//    дорога на работу не списывается в месяце — теперь её нет и в бюджете («Финансы» = месяц).
//    Старые сохранения: жизнь, где право уже потеряно, при первом месяце после обновления получает окно и те же
//    3 месяца, отсчитанные от него; прежняя история не пересчитывается.

const base2756={jobEligibility16,license16,permitSource16,monthlyFinance,monthlyBudget,careerOffer18,overtime,finishTask,
 projectMenu32:typeof projectMenu32==='function'?projectMenu32:null,beginProject32:typeof beginProject32==='function'?beginProject32:null,
 decisionItems24,decisionRecord24,decisionActive24,openDecision24,topic270,resolvePending,actionCatalog24,
 jobNeed273:typeof jobNeed273==='function'?jobNeed273:null,
 employerBuild2732:typeof employerBuild2732==='function'?employerBuild2732:null,
 financeBuild2734:typeof financeBuild2734==='function'?financeBuild2734:null};
const kind2756='workRight2756';
const hold2756=3; // столько месяцев работодатель держит место без права работать
const levelOrder2756={certificate:0,vocational:1,bachelor:2,master:3,phd:4};

// ---------- 1. Профессиональный допуск ----------

// Диплом нужной ступени по направлению профессии; country — только полученный в этой стране.
function licenseDiplomas2756(p,country=null){
 const need=levelOrder2756[p.required||'certificate']??0;
 return path16().diplomas.filter(d=>d&&d.field===p.field&&(levelOrder2756[d.level]??-1)>=need&&(!country||!d.legacy&&d.country===country));
}
// Диплом страны даёт допуск в ней: запись в path16().licenses (её читают jobEligibility16 и readability20).
function homeLicenses2756(){
 if(!s||typeof professions16==='undefined')return;
 const x=path16();
 const own=x.diplomas.filter(d=>d&&!d.legacy&&countries[d.country]);
 if(!own.length)return;
 for(const p of professions16){
  if(!p.license)continue;
  for(const d of licenseDiplomas2756(p)){
   if(d.legacy||!countries[d.country])continue;
   const key=p.id+':'+d.country;
   if(x.licenses.includes(key))continue;
   x.licenses.push(key);
   (x.licenseFrom2756??={})[key]={diploma:d.id||null,tick:s.clock.ticks};
  }
 }
}
const licenseWhy2756='Нужен профессиональный допуск в стране вакансии';
jobEligibility16=function(v,...rest){
 const r=base2756.jobEligibility16.call(this,v,...rest);
 try{
  if(r?.why?.includes(licenseWhy2756)){
   homeLicenses2756();
   if(path16().licenses.includes(v.profession+':'+v.country))r.why=r.why.filter(w=>w!==licenseWhy2756);
  }
 }catch(e){console.error(e);}
 return r;
};
license16=function(id,country,...rest){
 try{homeLicenses2756();}catch(e){console.error(e);}
 return base2756.license16.call(this,id,country,...rest);
};
// Те же условия и числа, что в license16 (trajectory16.js): диплом, язык страны (в Монреале и Квебеке — и французский,
// licenseLanguage27912), срок повторной попытки, деньги; оформление c().cost × 0,015, дело на 3 мес. по 4 ч/нед.,
// экзамен сдают при броске < 0,8, повторная попытка — через 6 мес.
function licenseQuote2756(id,country){
 const p=profession16(id);
 if(!p||!p.license||!countries[country])return null;
 homeLicenses2756();
 const x=path16(),lang=typeof licenseLanguage27912==='function'?licenseLanguage27912(country,p):country16[country][0];
 const fee=c().cost*.015,key='license-'+id+'-'+country,retryAt=x.retry[key]||0;
 const own=licenseDiplomas2756(p,country)[0]||null,any=licenseDiplomas2756(p);
 const diploma=own||any.find(d=>!d.legacy&&countries[d.country])||any[0]||null;
 const live=(s.clock.tasks||[]).find(t=>t.kind==='pathLicense'&&t.profession===id&&t.country===country&&!['completed','cancelled'].includes(t.state))||null;
 const q={p,country,lang,fee,months:3,hours:4,chance:.8,retry:6,retryAt,own,diploma,live,has:x.licenses.includes(id+':'+country)};
 q.noDiploma=!hasDiploma16(p.field,p.required);
 q.langShort=level16(lang)<p.language;
 q.wait=s.clock.ticks<retryAt;
 q.money=expenseAvailable231()<fee;
 q.ready=!q.has&&!q.live&&!q.noDiploma&&!q.langShort&&!q.wait&&!q.money;
 return q;
}
function licenseDiplomaText2756(d){
 if(!d)return '';
 const where=countries[d.country]?.name;
 return (d.title||levels16[d.level]||'Диплом')+(where?' · '+where:'');
}
function licenseMenu2756(id,country,back=null){
 const q=licenseQuote2756(id,country);
 if(!q)return;
 const p=q.p,where=countries[country].name,again=()=>licenseMenu2756(id,country,back);
 const exam=lang16[q.lang]+' '+cefr16[p.language];
 const text=q.own?'Диплом получен здесь ('+where+'): допуск в этой стране он даёт сам.':
  q.has?'Допуск в стране ('+where+') уже есть.':
  'Чтобы работать по профессии «'+p.title+'» в стране вакансии ('+where+'), диплом другой страны подтверждают: проверяют документы, потом экзамен — '+lower273(exam)+'. '+
  'Это займёт '+q.months+' мес. по '+q.hours+' ч в неделю, оформление — '+money(q.fee)+' сразу. С первого раза экзамен сдают примерно четверо из пяти; '+
  'если не сдали, новая попытка — через полгода после подачи ('+lower273(sinceMonth273(s.clock.ticks+q.retry))+'), оформление снова платное.';
 const need=[];
 if(!q.has&&!q.live){
  if(q.noDiploma)need.push({text:'Диплом: '+levels16[p.required]+' · '+fields16[p.field].name,short:'сначала нужен диплом',
   fix:{label:'Где получить диплом',hint:levels16[p.required]+' · '+fields16[p.field].name,fn:()=>educationRoute20(p.field,p.required)}});
  if(q.langShort)need.push(langNeed273(q.lang,p.language,again));
  if(q.wait)need.push({text:'Новая попытка экзамена',when:sinceMonth273(q.retryAt)});
  if(q.money)need.push({text:'На оформление нужно '+money(q.fee),when:'на счёте '+money(Math.max(0,s.cash))});
 }
 if(typeof nextCard273!=='undefined')nextCard273={kind:'license2756',area:'Работа',title:p.title+' · '+where,h2:'sub',build:()=>{
  const card={rows:[],need,more:[],main:['Подать документы на допуск'],text:false};
  card.rows.push({label:'Ваш диплом',value:q.diploma?licenseDiplomaText2756(q.diploma):'нужного пока нет',note:q.diploma?'':levels16[p.required]+' · '+fields16[p.field].name});
  if(q.has)card.status={text:q.own?'Допуск есть: диплом этой страны':'Допуск в этой стране уже есть',tone:'ok'};
  else if(q.live)card.status={text:'Документы на допуск рассматриваются · '+answerIn273(taskLeft273(q.live),'итог'),tone:'wait'};
  if(!q.has){
   card.rows.push({label:'Как получить',value:'подтвердить диплом и сдать экзамен',note:'экзамен — '+lower273(exam)});
   card.rows.push({label:'Срок',value:q.months+' мес. · '+q.hours+' ч/нед.'});
   card.rows.push({label:'Цена',value:money(q.fee)+' сразу',note:'не сдали — новая попытка '+sinceMonth273(s.clock.ticks+q.retry)+' (полгода после подачи), оформление снова'});
   card.chance={label:'Экзамен с первого раза',p:q.chance};
  }
  card.more.push({title:'Как это устроено',text});
  card.moreHint='как это устроено';
  return card;
 }};
 try{
  show('Профессиональный допуск',text,[
   {label:'Подать документы на допуск',hint:q.months+' мес. · '+money(q.fee)+' · шанс '+Math.round(q.chance*100)+'%',disabled:!q.ready,
    why:q.has?'Допуск уже есть':q.live?'Документы уже рассматриваются':q.noDiploma?'Сначала нужен диплом':q.langShort?'Сначала '+lower273(exam):q.wait?'Новая попытка — '+sinceMonth273(q.retryAt):q.money?'Не хватает '+money(q.fee):'',
    fn:()=>{const before=(s.clock.tasks||[]).length;license16(id,country);if((s.clock.tasks||[]).length>before)save();if(back)back();else again();}},
   {label:back?'Назад к вакансии':'Закрыть',fn:()=>{if(back)back();}}
  ]);
 }finally{if(typeof nextCard273!=='undefined')nextCard273=null;}
}
// Окно вакансии: строка «Не хватает» про допуск говорит, откуда диплом, и открывает окно с путём, сроком и ценой.
if(base2756.jobNeed273)jobNeed273=function(w,v,p,...rest){
 if(typeof w==='string'&&w===licenseWhy2756&&p?.license&&v){
  try{
   const q=licenseQuote2756(p.id,v.country),back=()=>jobDetails16(v.id);
   if(q){
    const from=q.diploma&&countries[q.diploma.country]?.name;
    const text=from?'Нужен профессиональный допуск: диплом получен в другой стране ('+from+')':w;
    if(q.live)return {text,when:'документы рассматриваются, '+answerIn273(taskLeft273(q.live),'итог')};
    return {text,short:'сначала нужен допуск',fix:{label:'Подать на допуск',hint:q.months+' мес. · '+money(q.fee),fn:()=>licenseMenu2756(p.id,v.country,back)}};
   }
  }catch(e){console.error(e);}
 }
 return base2756.jobNeed273.call(this,w,v,p,...rest);
};

// ---------- 2. Право работать при живой работе ----------

// Та же проверка, по которой trajectory16 (monthlyFinance) не начисляет зарплату, — у того, кто здесь не гражданин
// и у кого нет основания, разрешающего работу. Часы выше потолка статуса (rights31: учебный лимит, 80 ч) — не потеря
// права, а отдельная тема: как было до 275.6.
function workRightLost2756(){
 if(!(s&&!s.dead&&s.job&&s.clock)||citizenRight31(s.country)||permission16(s.country,'work'))return false;
 const r=rights31(s.country,{...s.job,profession:s.job.professionId});
 return !(r.reside&&r.hours>0);
}
function workKey2756(){return String(s.job?.application45||s.job?.vacancyId31||s.job?.title||'job');}
function heldOffers2756(){return (company18()?.offers||[]).filter(o=>o.status==='held2756');}
// Состояние приостановки. Создаётся, когда права нет (в том числе в старом сохранении — с отсчётом от этого месяца).
function workRightState2756(){
 if(!workRightLost2756())return null;
 const key=workKey2756();let st=s.workRight2756;
 if(!st||st.status!=='suspended'||st.job!==key){
  st=s.workRight2756={status:'suspended',job:key,title:s.job.title,since:s.clock.ticks,until:s.clock.ticks+hold2756,announced:false};
  for(const o of company18()?.offers||[])if(o.status==='offered')o.status='held2756';
 }
 return st;
}
function workPending2756(){
 return path16().permitApplications.find(a=>a.country===s.country&&a.status==='submitted')||null;
}
function workCause2756(){
 const x=path16(),r=rights31(s.country,{...s.job,profession:s.job.professionId});
 const last=x.permits.filter(p=>p.country===s.country&&Number.isFinite(p.expires)&&p.expires<=s.clock.ticks).sort((a,b)=>b.expires-a.expires)[0];
 if(r.reside&&r.permit&&studyPermit31(r.permit))return {text:'учебный статус сейчас не даёт права работать',note:r.reason.join('; ')};
 if(last)return {text:last.basis==='work'?'закончилось рабочее разрешение':studyPermit31(last)?'закончился учебный статус':'закончилось разрешение «'+(({family:'семья'})[last.basis]||last.basis)+'»',note:'срок вышел '+inMonth273(last.expires),permit:last};
 return {text:'нет действующего разрешения на работу в стране'};
}
function workRightMonth2756(){
 const st0=s.workRight2756;
 if(!s.job){
  if(st0?.status==='suspended')s.workRight2756={...st0,status:'ended',ended:s.clock.ticks};
  return;
 }
 if(!workRightLost2756()){
  // Предложения, отложенные при другой приостановке (её состояние сменилось), тоже возвращаются.
  if(!(st0?.status==='suspended'&&st0.job===workKey2756()))for(const o of heldOffers2756())o.status=Number.isFinite(o.expires)&&o.expires>=s.clock.ticks?'offered':'expired';
  if(st0?.status==='suspended'&&st0.job===workKey2756()){
   const shift=Math.max(0,s.clock.ticks-st0.since);
   for(const o of heldOffers2756()){o.expires=(Number.isFinite(o.expires)?o.expires:s.clock.ticks)+shift;o.status=o.expires>=s.clock.ticks?'offered':'expired';}
   s.workRight2756={...st0,status:'restored',restored:s.clock.ticks};
   log('Право работать восстановлено',jobTitle270(s.job.title)+'. Зарплата снова начисляется.','Работа',true);
  }
  return;
 }
 const st=workRightState2756();
 if(workPending2756())st.until=Math.max(st.until,s.clock.ticks+2);
 if(!st.announced){
  st.announced=true;
  const cause=workCause2756();
  log('Зарплата приостановлена',jobTitle270(s.job.title)+': права работать в стране больше нет — '+cause.text+'. Место за вами '+untilMonth273(st.until-1)+
   ', потом работодатель расторгнет договор. Что можно сделать — в «Ожидают ответа».','Работа',true);
  if(!s.pending.some(q=>q.type===kind2756))s.pending.push({type:kind2756});
  return;
 }
 if(s.clock.ticks>=st.until)endJob2756('lost');
}
function endJob2756(reason){
 const j=s.job;if(!j)return;
 const x=path16(),c=company18();
 for(const o of c?.offers||[])if(o.status==='held2756')o.status='expired';
 x.experience.employment.push({title:j.title,profession:j.professionId,employerId:c?.id,end:s.clock.ticks,reason:reason==='quit'?'quit':'no-work-right2756'});
 const a=x.jobApplications.find(a=>a.id===j.application45);
 if(a&&a.status==='employed')a.status='ended';
 s.job=null;s.workHours=null;
 const st=s.workRight2756;if(st)s.workRight2756={...st,status:'ended',ended:s.clock.ticks,reason};
 if(reason==='quit')log('Вы ушли с работы',jobTitle270(j.title)+'. Права работать здесь не было, зарплата не шла. Опыт и история работы сохранены.','Работа',true);
 else log('Работа закончилась',jobTitle270(j.title)+'. Права работать в стране так и не появилось, и работодатель расторг договор. Опыт и история работы сохранены.','Работа',true);
}
monthlyFinance=function(...args){
 const r=base2756.monthlyFinance.apply(this,args);
 try{if(s&&!s.dead&&s.clock&&s.workRight2756?.checked!==s.clock.ticks){workRightMonth2756();if(s.workRight2756)s.workRight2756.checked=s.clock.ticks;}}catch(e){console.error(e);}
 return r;
};
// Месяц не платит за дорогу на работу, пока права нет (trajectory16 monthlyFinance); бюджет — так же.
monthlyBudget=function(...args){
 const b=base2756.monthlyBudget.apply(this,args);
 try{
  if(b&&s.job?.professionId&&s.job.workplace&&workRightLost2756()){
   const t=transport16({...s.job,country:s.job.workplace.country,city:s.job.workplace.city,area:s.job.workplace.area});
   if(Number.isFinite(t)&&t>0){b.cost-=t;b.free+=t;}
  }
 }catch(e){console.error(e);}
 return b;
};
// Пока права нет, руководитель новых предложений не делает.
careerOffer18=function(...args){
 if(workRightLost2756())return;
 return base2756.careerOffer18.apply(this,args);
};

// Дополнительные смены и проекты у работодателя — тоже работа: без права их не взять, а начатый проект закрывается
// без оплаты (chapter.js overtime: +12% годовой сразу; content32 projectMenu32/beginProject32 → clock.js finishTask).
const extraWhy2756='Пока нет права работать, дополнительной работы нет: зарплата приостановлена.';
overtime=function(...args){
 if(workRightLost2756())return toast(extraWhy2756);
 return base2756.overtime.apply(this,args);
};
if(base2756.projectMenu32)projectMenu32=function(...args){
 if(workRightLost2756())return toast(extraWhy2756);
 return base2756.projectMenu32.apply(this,args);
};
if(base2756.beginProject32)beginProject32=function(...args){
 if(workRightLost2756())return toast(extraWhy2756);
 return base2756.beginProject32.apply(this,args);
};
finishTask=function(t,...args){
 if(t?.kind!=='overtime'||!workRightLost2756())return base2756.finishTask.call(this,t,...args);
 const ratio=t.rewardRatio32;t.rewardRatio32=0;
 const top=s.log[0];
 try{return base2756.finishTask.call(this,t,...args);}
 finally{
  if(t.state!=='completed'&&!['cancelled','paused'].includes(t.state))t.rewardRatio32=ratio;
  const e=s.log[0];
  if(e&&e!==top&&e.title==='Дополнительный проект закрыт'){e.title='Проект сдан без оплаты';e.text='Права работать сейчас нет, и работодатель не платит за дополнительную работу.';}
 }
};

// Брак с гражданином или постоянным жителем страны, где вы живёте, — основание для семейного разрешения.
function spouseAnchor2756(p,country){
 if(!p||!p.alive||p.role!=='Партнер'||!p.married||p.country!==country)return false;
 const r=p.residence17;
 if(p.permanentResident||!!r&&r.country===country&&(r.expires===null||r.expires>s.clock.ticks))return true;
 // Гражданство у близких обычно не записано, и passports86 берёт страну, где человек живёт. Приехавший к вам
 // (family61: residence61) или переехавший из другой страны (lastMove.from — страна) гражданином здесь не считается.
 const recorded=Array.isArray(p.citizenships)||!!p.citizenship||!!p.birthCountry17;
 if(!recorded&&(p.residence61||countries[p.lastMove?.from]&&p.lastMove.from!==country))return false;
 const passports=typeof passports86==='function'?passports86(p):[p.country];
 return passports.includes(country);
}
permitSource16=function(kind,id,country,...rest){
 if(kind==='family'&&s&&country===s.country){const p=s.people.find(q=>q.id===id);if(spouseAnchor2756(p,country))return true;}
 return base2756.permitSource16.call(this,kind,id,country,...rest);
};

// Почему нельзя подать на основание (applyPermit16 в relocation68.js возвращает false без объяснения).
function permitWhy2756(kind,id){
 const x=path16(),country=s.country,fee=c().cost*.004,key='permit-'+kind+'-'+country;
 if(s.age<18)return 'Подать можно с 18 лет';
 if(!permitSource16(kind,id,country))return kind==='work'?'Нет записи о найме в этой стране':'Основание не подтверждено';
 if(typeof permitCovered128==='function'&&permitCovered128(kind,country))return 'Такое основание уже есть';
 const reentry=typeof migration30==='function'?migration30().reentry30?.[country]||0:0;
 if(s.clock.ticks<reentry&&!citizenRight31(country))return 'Новые заявки — '+sinceMonth273(reentry);
 if(x.permitApplications.some(a=>a.country===country&&a.status==='submitted'))return 'Заявка уже рассматривается';
 if(s.clock.ticks<(x.retry[key]||0))return 'Повторная подача — '+sinceMonth273(x.retry[key]);
 if(expenseAvailable231()<fee)return 'Не хватает '+money(fee)+' на оформление';
 return '';
}
// Варианты окна: продлить, подать по этой работе, по браку, уйти.
function workRightOptions2756(again){
 const x=path16(),cause=workCause2756(),opts=[],country=s.country,fee=c().cost*.004;
 const work=x.permits.filter(p=>p.basis==='work'&&p.country===country&&Number.isFinite(p.expires)&&p.expires<=s.clock.ticks).sort((a,b)=>b.expires-a.expires)[0];
 const source=typeof currentWorkSource45==='function'?currentWorkSource45(country):null;
 const pending=workPending2756();
 if(work&&!citizenRight31(country)){
  work.documentId45??=id16('document');
  const why=pending?'Заявка уже рассматривается':typeof renewalReasons62==='function'?renewalReasons62(work).join('. '):'';
  const soon=s.clock.ticks<=work.expires+6;
  opts.push({label:'Продлить разрешение',hint:money(fee)+' · '+(soon?'зарплата снова пойдёт со следующего месяца, решение через 3 мес.':'решение через 3 мес., до него зарплаты нет'),
   disabled:!!why,why,fn:()=>{if(!submitRenewal45(work.documentId45))toast('Условия изменились — причина в окне.');save();again();}});
 }else if(source){
  const why=permitWhy2756('work',source.id);
  opts.push({label:'Разрешение по этой работе',hint:money(fee)+' · 3 мес.; пока рассматривают, зарплаты нет, место держат',
   disabled:!!why,why,fn:()=>{if(!applyPermit16('work',source.id,country))toast('Подать не получилось — причина в окне.');save();again();}});
 }
 const spouse=currentPartner();
 if(spouse&&spouseAnchor2756(spouse,country)&&!citizenRight31(country)){
  const why=permitWhy2756('family',spouse.id);
  opts.push({label:'Семейное основание · '+spouse.name,hint:'брак · '+money(fee)+' · 3 мес.; пока рассматривают, зарплаты нет, место держат',
   disabled:!!why,why,fn:()=>{if(!applyPermit16('family',spouse.id,country))toast('Подать не получилось — причина в окне.');save();again();}});
 }
 opts.push({label:'Документы и переезд',fn:()=>openPath16('mobility')});
 if(!rights31(country).reside&&typeof crisisMenu29==='function')opts.push({label:'Кризис и возвращение',fn:crisisMenu29});
 opts.push({label:'Уйти с работы',fn:()=>quitAsk2756(again)});
 return opts;
}
function workRightMenu2756(){
 const st=workRightState2756();
 if(!st)return toast(s?.job?'Право работать есть — зарплата начисляется.':'Работы сейчас нет.');
 const j=s.job,c=company18(),cause=workCause2756(),pending=workPending2756(),again=()=>workRightMenu2756();
 const opts=workRightOptions2756(again),held=heldOffers2756();
 const place=pending?'держат, пока рассматривают документы':'за вами '+untilMonth273(st.until-1);
 const text='Права работать в стране больше нет — '+cause.text+'. Зарплата не начисляется с '+month273(st.since,monthOf273)+', место '+place+
  '. Если право не вернётся, работодатель расторгнет договор. '+(held.length?'Предложение руководителя отложено, пока права нет. ':'')+
  'Продлить разрешение или подать на другое основание можно здесь.';
 if(typeof nextCard273!=='undefined')nextCard273={kind:kind2756,area:'Работа',title:jobTitle270(j.title),h2:'sub',build:()=>{
  const card={rows:[],need:[],more:[],main:['Продлить разрешение','Разрешение по этой работе',/^Семейное основание · /],foot:['Уйти с работы'],text:false};
  card.sub=[c?.name,countries[s.country]?.name].filter(Boolean).join(' · ');
  card.status={text:pending?'Документы рассматриваются · зарплата приостановлена':'Зарплата приостановлена',tone:pending?'wait':'bad'};
  card.rows.push({label:'Что случилось',value:cause.text,note:cause.note||''});
  card.rows.push({label:'Зарплата',value:'не начисляется, пока права нет',note:'обычно '+money(j.salary/12)+'/мес. на руки'});
  card.rows.push({label:'Место',value:place,note:pending?'':'поданные документы продлевают срок до решения'});
  if(held.length)card.rows.push({label:'Повышение',value:'предложение руководителя отложено, пока права нет'});
  if(!rights31(s.country).reside)card.rows.push({label:'Жить в стране',value:'основания тоже нет',note:'миграционное дело — «Кризис и возвращение»'});
  card.more.push({title:'Что будет дальше',text});
  card.moreHint='что будет дальше, документы';
  return card;
 }};
 try{show('Нет права работать',text,opts);}
 finally{if(typeof nextCard273!=='undefined')nextCard273=null;}
}
function quitAsk2756(back){
 const j=s.job;if(!j)return;
 if(typeof nextCard273!=='undefined')nextCard273={kind:'workRightQuit2756',area:'Работа',title:'Уйти с работы?',h2:'sub',build:()=>{
  const card={rows:[],need:[],more:[],main:['Да, уйти','Остаться и решать с документами'],foot:[]};
  card.sub=jobTitle270(j.title);
  card.rows.push({label:'Зарплата',value:'и так не начисляется — права работать нет'});
  card.rows.push({label:'Время',value:'+'+(s.workHours??40)+' ч/нед. свободного времени'});
  card.rows.push({label:'Сохранится',value:'опыт, история работы и дипломы'});
  return card;
 }};
 try{show('Что изменится','',[{label:'Да, уйти',fn:()=>{endJob2756('quit');save();}},{label:'Остаться и решать с документами',fn:()=>back&&back()}]);}
 finally{if(typeof nextCard273!=='undefined')nextCard273=null;}
}

// Окно при первой потере права (очередь окон).
resolvePending=function(...args){
 const q=s?.pending?.[0];
 if(q?.type===kind2756){
  s.pending.shift();save();
  if(workRightLost2756())return workRightMenu2756();
  if(s.pending.length)return resolvePending();
  return;
 }
 return base2756.resolvePending.apply(this,args);
};

// «Ожидают ответа»: один пункт, ключ темы — сам вид (пересоздаётся с новым id при смене работы).
function workRightItem2756(){
 const st=workRightState2756();
 if(!st)return null;
 const ref={kind:kind2756,id:st.job};
 const pending=workPending2756();
 return {ref,q:{...st,expires:st.until},title:'Нет права работать · '+jobTitle270(s.job.title),
  note:'Зарплата приостановлена · '+(pending?'документы рассматриваются':'место за вами '+untilMonth273(st.until-1)),expires:st.until};
}
decisionItems24=function(...args){
 const list=base2756.decisionItems24.apply(this,args);
 try{
  if(!s||s.dead)return list;
  const i=workRightItem2756();
  if(!i)return list;
  // Истёкшее рабочее разрешение продлевается из этого же окна: прежний пункт documents45 «Продлить рабочее
  // разрешение · срок истёк» не повторяет его.
  const rest=list.filter(q=>!(q.ref?.kind==='admin45'&&/^renew:/.test(q.ref.id)&&path16().permits.some(p=>'renew:'+p.documentId45===q.ref.id&&p.country===s.country&&p.expires<=s.clock.ticks)));
  if(!(typeof snoozed270==='function'&&snoozed270(i.ref,i.q)))return [...rest,i].sort((a,b)=>(a.expires??Infinity)-(b.expires??Infinity));
  return rest;
 }catch(e){console.error(e);}
 return list;
};
decisionRecord24=function(ref,...rest){
 if(ref?.kind===kind2756){const st=workRightState2756();return st&&st.job===ref.id?{...st,expires:st.until}:null;}
 return base2756.decisionRecord24.call(this,ref,...rest);
};
decisionActive24=function(ref,...rest){
 if(ref?.kind===kind2756){const st=workRightState2756();return !!st&&st.job===ref.id;}
 return base2756.decisionActive24.call(this,ref,...rest);
};
openDecision24=function(kind,id,...rest){
 if(kind===kind2756)return workRightMenu2756();
 return base2756.openDecision24.call(this,kind,id,...rest);
};
topic270=function(ref,q,...rest){
 if(ref?.kind===kind2756)return kind2756;
 return base2756.topic270.call(this,ref,q,...rest);
};
actionCatalog24=function(...args){
 const list=base2756.actionCatalog24.apply(this,args);
 try{
  list.push({id:kind2756,group:'Работа',label:'Нет права работать: что делать',keywords:'право работать разрешение виза внж продлить зарплата приостановлена брак семейное основание',
   reason:!s?.job?'Сейчас нет работы':workRightLost2756()?'':'Право работать есть — зарплата начисляется',fn:workRightMenu2756});
 }catch(e){console.error(e);}
 return list;
};

// Окно работодателя (work2732) и «Финансы» (money2734): зарплата приостановлена — так и написано.
if(base2756.employerBuild2732)employerBuild2732=function(ctx,...rest){
 const card=base2756.employerBuild2732.call(this,ctx,...rest);
 try{
  const st=card&&workRightState2756();
  if(st){
   card.status={text:'Зарплата приостановлена: нет права работать',tone:'bad'};
   const r=(card.rows||[]).find(r=>r.label==='Получите'||r.label==='Сейчас');
   if(r){r.value='не начисляется';r.note='обычно '+money(s.job.salary/12)+'/мес. · место за вами '+(workPending2756()?'до решения по документам':untilMonth273(st.until-1));}
   card.need=(card.need||[]).map(n=>n&&/^Нет права на работу/.test(n.text||'')?{...n,fix:{label:'Что можно сделать',hint:'продлить, другое основание, часы',fn:workRightMenu2756}}:n);
  }
 }catch(e){console.error(e);}
 return card;
};
if(base2756.financeBuild2734)financeBuild2734=function(...args){
 const card=base2756.financeBuild2734.apply(this,args);
 try{
  if(card&&workRightLost2756()){
   const r=(card.rows||[]).find(r=>r.label==='Приходит');
   if(r)r.note=[r.note,'зарплата приостановлена — нет права работать'].filter(Boolean).join(' · ');
  }
 }catch(e){console.error(e);}
 return card;
};

// Открытая жизнь: допуск по диплому этой страны записывается сразу.
if(typeof s!=='undefined'&&s&&s.clock)try{homeLicenses2756();}catch(e){console.error(e);}
