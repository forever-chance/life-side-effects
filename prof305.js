'use strict';
// Сборка 305 «Профессии, шаг 2.1–2.2» (обещано в 295 как 295.1 и 295.2; план docs/plans/prof279/proposal.md, раздел 2
// «Как стать врачом, юристом…», решение владелицы — сроки настоящие, по странам; данные — prof305-data.js).
//
// 295.1. Ординатура и стажировка — работа-ступень. У профессий с ординатурой или стажем по стране (resid305: врач,
//   хирург, адвокат, учитель в трёх странах) вакансия для того, кто ещё не прошёл срок, — место стажёра: «Врач-
//   ординатор», «Стажёр адвоката», «Учитель-стажёр» с зарплатой стажёра (доля зарплаты вакансии), в России у хирурга —
//   «Ординатура · хирургия»: учёба со стипендией (доля средней зарплаты города). Срок — месяцы в этой профессии
//   (path16().experience.jobs, как «стаж в профессии»); прошли — в тот же месяц место становится обычным: название
//   профессии, зарплата ÷ доля (с той же индексацией 294), запись «Ординатура окончена» / «Стажировка окончена». Где
//   допуск — после срока (адвокат почти везде, хирург — экзамен по специальности), экзамен открывается после срока,
//   а место становится самостоятельным с допуском. Хирургу-ординатору нужен допуск врача. Пока идёт срок —
//   без повышений, прибавок, сокращения и «предложений, которые приходят сами» (297).
//   Кому: только новым правилам — диплом по заявке с 305 (v305) или старый диплом, который открыл профессию только
//   по смягчению 305 (хирург и адвокат с бакалавриатом). Старые дипломы (открывали профессию по прежним правилам),
//   дипломы 295 нужной прежде ступени, кто уже работал в профессии — сразу самостоятельно, как раньше.
//   Хирург — «Лечебное дело» бакалавриата и ординатура (а не магистратура); адвокат — бакалавриат там, где юристом
//   становятся с первым дипломом (dip305). В США и Канаде на «Лечебное дело» — только с первым дипломом (firstDegree305).
//   Стаж в профессии (290: «Оператор кино и телевидения» — год ассистентом оператора, «Оператор-постановщик» — два
//   года оператором) и возраст (country-paths minAge) — в воротах вакансии, только в жизнях, начатых с 305.
// 295.2. Зарплата вакансии — множитель работодателя по зерну (профессия, работодатель, квартал), а не по номеру
//   профессии в направлении (новая профессия больше не сдвигает зарплату соседних), в вилке 275.24 начальной ступени.
//   Доска — выборка: в направлении больше board305.k профессий — показываются k за квартал (по зерну), всегда —
//   нынешняя, прежние (от keepExp мес.) и те, что открывает ваш диплом.
// В сохранение: a.v305 у заявок, d.v305 у дипломов, v.trainee305 у вакансий, s.job.trainee305 у места стажёра,
// s.prof305 {life} у жизни, начатой с 305. Случайные числа игры не тратятся (h2752).

const prof305On=typeof resid305!=='undefined'&&typeof prof295On!=='undefined'&&prof295On&&typeof route295==='function';
const B305={};
for(const k of ['makeVacancies16','replaceVacancy23','jobEligibility16','jobNeed273','vacancyBuild273','jobDetailData20','startJob16',
 'monthlyFinance','salarySim294','band27524Of','careerChance18','careerOffer18','careerIncident18','inboundBuild297','licQuote295',
 'licNotReady295','entry295','admission16','apply16','monthPath16','vacancySalary97','start','raiseWhy2732'])B305[k]=typeof window[k]==='function'?window[k]:null;
const ord305={certificate:0,vocational:1,bachelor:2,master:3,phd:4};
function h305(k){return typeof h2752==='function'?h2752('305|'+k):.5;}

// ---------- данные ----------
function rd305(pid,cc){const r=resid305[pid]?.[cc];return r?{pid,cc,m:r[0],kind:r[1],pay:r[2],lic:r[3],conf:r[4],src:r[5]}:null;}
function word305(pid){return residWords305[pid]||'стажировка';}
function cap305(t){t=String(t||'');return t.charAt(0).toUpperCase()+t.slice(1);}
function lowF305(t){t=String(t||'');return /^.[А-ЯЁA-Z]/.test(t)?t:t.charAt(0).toLowerCase()+t.slice(1);}
// «3 года», «18 мес.»
function span305(m){m=Math.max(0,Math.round(m));return m>=12&&m%12===0?years(m/12):m+' мес.';}
function hasLic305(pid,cc){try{return path16().licenses.includes(pid+':'+cc);}catch(e){return false;}}

// ---------- ступень диплома: хирург — бакалавриат «Лечебного дела», адвокат — по стране ----------
if(prof305On&&B305.entry295)entry295=function(pid,cc,...rest){
 const E=B305.entry295.call(this,pid,cc,...rest);
 try{
  const t=dip305[pid],d=t&&(t[cc]||t._);
  if(E&&d&&E.dip&&ord305[d]<ord305[E.dip]&&!E.any)return {...E,dip:d,soft305:E.dip};
 }catch(e){console.error(e);}
 return E;
};

// ---------- кому нужна ординатура ----------
// Пройденная ординатура / стажировка — запись path16().resid305done {профессия: {страна: тик}}: ставится в конце срока
// (неполная ставка и отпуск 302 срок не растягивают — он календарный), засчитывается в любой стране.
function doneOf305(pid){try{const d=path16().resid305done?.[pid];return d&&Object.keys(d).length?d:null;}catch(e){return null;}}
function markDone305(pid,cc){const x=path16();((x.resid305done??={})[pid]??={})[cc]??=s.clock.ticks;}
// Стаж в профессии: месяцы работы в ней (как experience.jobs) — и у нынешнего места стажёра по календарю.
function have305(pid){
 let ex=0;try{ex=path16().experience.jobs?.[pid]||0;}catch(e){}
 const T=s?.job?.trainee305;
 if(T&&T.pid===pid&&Number.isFinite(T.start))ex=Math.max(ex,(T.have0||0)+(s.clock.ticks-T.start));
 return ex;
}
// Можно ли сразу самостоятельно: старый диплом открывал профессию по прежним правилам; диплом 295 (до 305) нужной
// прежде ступени; уже работаете в профессии самостоятельно.
// Ворота до 305: тот же route295 с прежней ступенью (entry295 без dip305) по дипломам без v305 — открывал ли он
// профессию. Временная подмена только на время вызова (в сохранении ничего не меняется).
function pre305(p,cc){
 const x=path16(),ds=x.diplomas,e=entry295;
 try{x.diplomas=(ds||[]).filter(d=>d&&!d.v305);entry295=B305.entry295||e;return route295(p,cc);}
 catch(err){return null;}
 finally{x.diplomas=ds;entry295=e;}
}
function skip305(p,cc,R){
 if(s?.job&&s.job.professionId===p.id&&!s.job.trainee305)return true;
 if(!R)return true;
 if(R.path==='old'||R.path==='free')return true;
 const R0=pre305(p,cc);
 return !!(R0&&R0.ok);
}
// Нужна ли ординатура (null — нет): данные страны, нет права сразу, срок ещё не пройден.
function need305(p,cc){
 if(!prof305On||!p||!s)return null;
 const r=rd305(p.id,cc);if(!r)return null;
 if(doneOf305(p.id))return null;
 let R=null;try{R=route295(p,cc);}catch(e){return null;}
 if(!R||!R.ok||skip305(p,cc,R))return null;
 const have=have305(p.id);
 if(have>=r.m)return null;
 return {...r,have,left:Math.max(1,Math.ceil(r.m-have))};
}
function title305(p,cc,r,base){
 const T=residTitles305[p.id]||{},t=T[cc]||T[r.kind]||T.job||('Стажёр · '+p.title);
 // Учитель с предметом: «Учитель математики» → «Учитель-стажёр · математики» не пишем — «Учитель-стажёр математики».
 if(p.id==='teacher'&&/^Учитель /.test(String(base||''))&&!T[cc])return String(base).replace(/^Учитель /,t+' ');
 return t;
}
// Зарплата стажёра: доля зарплаты вакансии; учёба — доля средней зарплаты города (за год, с долей ставки).
function wage305(cc,city){try{return vacancyWage97(cc,city);}catch(e){return countries[cc]?.wage||0;}}
function mark305(v){
 if(!v||!prof305On)return;
 const p=profession16(v.profession);if(!p)return;
 let n=null;try{n=need305(p,v.country);}catch(e){console.error(e);}
 const T=v.trainee305;
 if(n&&!T){
  const fr=v.fraction28||1;
  let sal,full,mul;
  if(n.kind==='study'){const w=wage305(v.country,v.city);sal=Math.round(w*n.pay*fr);full=v.salaryFull28!=null?Math.round(w*n.pay):sal;mul=(p.salary||1)/n.pay;}
  else{sal=Math.round(v.salary*n.pay);full=v.salaryFull28!=null?Math.round(v.salaryFull28*n.pay):sal;mul=1/n.pay;}
  v.trainee305={pid:p.id,m:n.m,kind:n.kind,pay:n.pay,lic:n.lic,mul,t0:v.title,s0:v.salary,f0:v.salaryFull28??null,c0:v.contract45||null,e0:v.experience45??null,word:word305(p.id)};
  v.title=title305(p,v.country,n,v.title);
  v.salary=sal;if(v.salaryFull28!=null)v.salaryFull28=full;
  // Место стажёра — на весь срок, без «срочного договора» на год.
  v.contract45={type:'permanent',months:null,trainee305:1};
  if(v.experience45)v.experience45=0;
 }else if(!n&&T){
  v.title=T.t0;v.salary=T.s0;if(T.f0!=null)v.salaryFull28=T.f0;
  if(T.c0)v.contract45=T.c0;else delete v.contract45;
  if(T.e0!=null)v.experience45=T.e0;
  delete v.trainee305;
 }else if(n&&T&&T.m!==n.m)T.m=n.m;
}

// ---------- 295.2: зарплата вакансии ----------
let gen305=0;
if(prof305On&&B305.vacancySalary97)vacancySalary97=function(country,city,profession,marketFactor,employerKey,...rest){
 if(!gen305||!profession)return B305.vacancySalary97.call(this,country,city,profession,marketFactor,employerKey,...rest);
 try{
  const x=path16(),q=Math.floor(s.clock.ticks/3);
  const f=salary305.lo+(salary305.hi-salary305.lo)*h305('sal|'+profession.id+'|'+country+'|'+city+'|'+String(employerKey||'')+'|'+q);
  const prem=typeof vacancyExperience97==='function'?vacancyExperience97(profession,String(employerKey||country+'|'+city+'|'+profession.id)):1;
  const B=typeof band27524!=='undefined'?band27524:{lo:.8,hi:1.5};
  const k=Math.max(B.lo,Math.min(B.hi,f*prem));
  const out=Math.round(vacancyWage97(country,city)*profession.salary*k);
  if(Number.isFinite(out)&&out>0)return out;
 }catch(e){console.error(e);}
 return B305.vacancySalary97.call(this,country,city,profession,marketFactor,employerKey,...rest);
};

// ---------- 295.2: доска — выборка ----------
// Профессия прежней работы по записи без e.profession (уволились, сокращение, переезд): по названию — с хвостом часов
// 275.16, ступенью 275.24 и стажёром 305.
function profOfTitle305(title){
 const t=typeof jobTitle27516==='function'?jobTitle27516(String(title||'')):String(title||'');
 const p=professions16.find(q=>q.title===t)||professions16.find(q=>typeof ladder27524!=='undefined'&&(ladder27524[q.id]||[]).includes(t));
 if(p)return p.id;
 for(const [pid,T] of Object.entries(residTitles305))if(Object.values(T).includes(t))return pid;
 return null;
}
function keepProfs305(){
 const out=new Set(),x=path16();
 if(s.job?.professionId)out.add(s.job.professionId);
 for(const e of (x.experience.employment||[]).slice(-2)){const id=e&&(e.profession||profOfTitle305(e.title));if(id)out.add(id);}
 for(const [pid,m] of Object.entries(x.experience.jobs||{}))if(m>=board305.keepExp)out.add(pid);
 for(const p of professions16)if(p.required&&hasDiploma16(p.field,p.required))out.add(p.id);
 return out;
}
function sample305(){
 const x=path16(),K=board305.k;
 const profs=[...new Set((x.vacancies||[]).filter(v=>v&&!v.campus31&&!v.twin299).map(v=>v.profession))];
 if(profs.length<=K)return;
 const keep=keepProfs305(),key=String(x.marketKey||'');
 const chosen=new Set(profs.filter(id=>keep.has(id)));
 const rest=profs.filter(id=>!chosen.has(id)).sort((a,b)=>h305('board|'+key+'|'+a)-h305('board|'+key+'|'+b));
 for(const id of rest){if(chosen.size>=K)break;chosen.add(id);}
 x.vacancies=x.vacancies.filter(v=>!v||v.campus31||v.twin299||chosen.has(v.profession));
}
if(prof305On&&B305.makeVacancies16)makeVacancies16=function(...args){
 gen305++;
 let out;
 try{out=B305.makeVacancies16.apply(this,args);}finally{gen305--;}
 try{if(s&&!gen305){const x=path16();for(const v of x.vacancies||[])mark305(v);sample305();}}catch(e){console.error(e);}
 return out;
};
if(prof305On&&B305.replaceVacancy23)replaceVacancy23=function(v,...rest){
 const x=path16(),ids=new Set((x.vacancies||[]).map(q=>q.id));
 const out=B305.replaceVacancy23.call(this,v,...rest);
 /* новая публикация (life23) — копия прежней вакансии с новой профессией, названием и зарплатой: отметку стажёра
    прежней вакансии не берём */
 try{for(const q of x.vacancies||[])if(!ids.has(q.id)){if(q.trainee305){delete q.trainee305;if(q.contract45?.trainee305){delete q.contract45;if(typeof vacancyContract45==='function')vacancyContract45(q);}}mark305(q);}}catch(e){console.error(e);}
 return out;
};

// ---------- ворота вакансии ----------
function startLicWhy305(p,cc){
 const sp=residStart305[p.id];if(!sp||hasLic305(sp,cc))return null;
 let how='';try{how=lowF305(licData295(sp,cc).how);}catch(e){}
 return 'Сначала допуск врача'+(how?': '+how:'');
}
function expGate305(p,cc){
 if(!exp305||!s||!(s.prof305&&s.prof305.life)&&exp305.livesOnly)return [];
 const why=[],x=path16(),E=prof290Data.profs[p.id]||{},X=E.x;
 if((x.experience.jobs?.[p.id]||0)>0||s.job?.professionId===p.id)return why;
 if(X&&X.years>0){
  const from=(X.from||[]).filter(id=>profession16(id));
  const m=from.length?from.reduce((n,id)=>n+(x.experience.jobs?.[id]||0),0):(x.experience.fields?.[p.field]||0);
  if(m+.001<X.years*12)why.push('Нужен стаж: '+years(X.years)+(from.length?' — '+from.map(id=>lowF305(profession16(id).title)).join(' или '):' в профессии'));
 }
 const age=prof290Data.paths[p.id]?.[cc]?.minAge;
 if(age&&s.age<age)why.push('С '+years(age));
 return why;
}
if(prof305On&&B305.jobEligibility16)jobEligibility16=function(v,...rest){
 const r=B305.jobEligibility16.call(this,v,...rest);
 try{
  const p=v&&profession16(v.profession);
  if(p&&r&&Array.isArray(r.why)){
   const T=v.trainee305;
   if(T&&T.lic==='after'){
    // Экзамен — после срока: стажёру он не нужен.
    r.why=r.why.filter(w=>w!==licenseWhy2756&&!/^После (диплома|курса) — /.test(String(w)));
   }
   if(T){const w=startLicWhy305(p,v.country);if(w)r.why.push(w);}
   r.why.push(...expGate305(p,v.country));
  }
 }catch(e){console.error(e);}
 return r;
};
if(prof305On&&B305.jobNeed273)jobNeed273=function(w,v,p,...rest){
 try{
  if(typeof w==='string'&&/^Сначала допуск врача/.test(w)&&v){
   const sp=residStart305[p?.id]||'doctor',q=licQuote295(sp,v.country),back=()=>jobDetails16(v.id);
   if(q&&q.live)return {text:w,when:'документы рассматриваются, '+answerIn273(taskLeft273(q.live),'итог')};
   if(q)return {text:w,short:'сначала нужен допуск врача',fix:{label:'Подать на допуск',hint:q.months+' мес. · '+money(q.fee),fn:()=>licenseMenu295(sp,v.country,back,'Назад к вакансии')}};
   return {text:w,short:'сначала нужен допуск врача'};
  }
 }catch(e){console.error(e);}
 return B305.jobNeed273.call(this,w,v,p,...rest);
};
// Карточка вакансии: строка «Ординатура» / «Стажировка» под «Получите».
function residNote305(T,p,cc){
 const lic=T.lic==='after'&&p.license?' и экзамен':'';
 return 'потом — '+lowF305(p.title)+lic;
}
if(prof305On&&B305.vacancyBuild273)vacancyBuild273=function(v,a,ctx,...rest){
 const card=B305.vacancyBuild273.call(this,v,a,ctx,...rest);
 try{
  const T=v&&v.trainee305,p=T&&profession16(v.profession);
  if(card&&T&&p&&Array.isArray(card.rows)){
   const left=Math.max(1,Math.ceil(T.m-have305(p.id,v.country)/* 321: стаж — в стране вакансии */)),full=localAmount16(Math.round(v.salary*T.mul),v.country)/12;
   const row={label:cap305(T.word),value:(T.kind==='study'?'учёба со стипендией · ':'')+span305(left),note:residNote305(T,p,v.country)+' · около '+money(full)+'/мес.'};
   const i=card.rows.findIndex(r=>r&&r.label==='Получите');
   card.rows.splice(i>=0?i+1:0,0,row);
   card.more=card.more||[];
   card.more.push({title:cap305(T.word),text:residText305(T,p,v.country,left)});
  }
 }catch(e){console.error(e);}
 return card;
};
function residText305(T,p,cc,left){
 const where=typeof inCountry27536==='function'?inCountry27536(cc):'в этой стране';
 const what=T.kind==='study'?'Это учёба со стипендией: '+span305(left)+', потом — самостоятельная работа, «'+p.title+'».':
  cap305(T.word)+' '+where+' — '+span305(T.m)+(left<T.m?' (осталось '+span305(left)+')':'')+'. Вы работаете на месте стажёра за меньшую зарплату, повышений пока нет.';
 const lic=T.lic==='after'&&p.license?' После срока — '+lowF305(licData295(p.id,cc).how)+'; с допуском место становится самостоятельным.':' Когда срок пройдёт, место станет обычным: «'+p.title+'», зарплата — как у самостоятельного.';
 return what+lic;
}
if(prof305On&&B305.jobDetailData20)jobDetailData20=function(v,...rest){
 const d=B305.jobDetailData20.call(this,v,...rest);
 try{
  const T=v&&v.trainee305,p=T&&profession16(v.profession);
  if(T&&p&&d&&Array.isArray(d.sections)){
   const left=Math.max(1,Math.ceil(T.m-have305(p.id,v.country)/* 321: стаж — в стране вакансии */));
   d.sections.unshift(section20(cap305(T.word),[fact20('Срок',span305(left)+(T.kind==='study'?' · учёба со стипендией':' · место стажёра')),fact20('Потом',p.title+(T.lic==='after'&&p.license?' — после экзамена':'')),fact20('Как это устроено',residText305(T,p,v.country,left))]));
  }
 }catch(e){console.error(e);}
 return d;
};

// ---------- место стажёра ----------
// Выход на работу: отметка на s.job по вакансии отклика (любой путь — отклик, подтверждение «дешевле», входящее).
function sync305(){
 const j=s?.job;if(!j||j.t305)return;
 j.t305=1;
 let a=null;try{const x=path16();a=x.jobApplications.find(q=>q.id===j.application45)||x.jobApplications.find(q=>q.status==='employed'&&q.vacancy?.profession===j.professionId&&q.vacancy?.title===j.title);}catch(e){}
 const V=a?.vacancy?.trainee305;
 if(!V||j.professionId!==V.pid)return;
 const p=profession16(j.professionId),have=Math.max(0,have305(p.id)),left=Math.max(0,Math.ceil(V.m-have));
 if(left<=0){j.salary=Math.round(j.salary*V.mul);j.title=V.t0;return;}
 j.trainee305={pid:p.id,cc:a.vacancy.country,m:V.m,kind:V.kind,pay:V.pay,lic:V.lic,mul:V.mul,t0:V.t0,word:V.word,start:s.clock.ticks,have0:have,until:s.clock.ticks+left};
}
if(prof305On&&B305.startJob16)startJob16=function(...args){
 const j0=s?.job;
 const out=B305.startJob16.apply(this,args);
 try{if(s?.job&&s.job!==j0)sync305();}catch(e){console.error(e);}
 return out;
};
function licOk305(j,T){const p=profession16(j.professionId);return T.lic!=='after'||!p?.license||hasLic305(p.id,T.cc||j.workplace?.country||s.country);}
function due305(j,t){const T=j?.trainee305;return !!T&&t>=T.until&&licOk305(j,T);}
function converted305(j){const T=j.trainee305;return {...j,salary:Math.round(j.salary*T.mul),trainee305:undefined};}
// Конец срока: в начале месяца (до денег), как ступени 294 — прогноз видит то же (salarySim294 ниже).
function convert305(){
 const j=s?.job,T=j?.trainee305;if(!T)return;
 if(s.clock.ticks<T.until)return;
 const p=profession16(j.professionId);if(!p)return;
 const cc=T.cc||j.workplace?.country||s.country,word=cap305(T.word);
 markDone305(p.id,cc);
 if(!licOk305(j,T)){
  if(!T.told){T.told=1;log(word+' окончена',j.title+' · '+word.toLowerCase()+' пройдена. Самостоятельно работать по профессии «'+p.title+'» можно с допуском: '+lowF305(licData295(p.id,cc).how)+'. Пока вы остаётесь на месте стажёра.','Работа',true);}
  return;
 }
 const before=j.salary;
 j.salary=Math.round(j.salary*T.mul);
 j.title=T.t0||p.title;
 const told=T.told;
 delete j.trainee305;
 j.resid305={pid:p.id,end:s.clock.ticks};
 const pay=money(j.salary/12)+'/мес.';
 if(told)log('Самостоятельная практика','Допуск есть — теперь вы '+lowF305(p.title)+'. Зарплата — '+pay+' вместо '+money(before/12)+'.','Работа',true);
 else log(word+' окончена',(T.kind==='study'?'Учёба со стипендией позади. ':'')+'Теперь вы '+lowF305(j.title)+' на том же месте. Зарплата — '+pay+' вместо '+money(before/12)+'.','Работа',true);
}
if(prof305On&&B305.monthlyFinance)monthlyFinance=function(...args){
 try{if(s&&!s.dead){sync305();convert305();}}catch(e){console.error(e);}
 return B305.monthlyFinance.apply(this,args);
};
// Прогноз и monthlyBudget: тот же переход на тике t (зарплата ÷ доля стажёра, дальше — индексация 294 как была).
if(prof305On&&B305.salarySim294)salarySim294=function(j,t,...rest){
 try{if(j&&j===s?.job&&due305(j,t))return B305.salarySim294.call(this,converted305(j),t,...rest);}catch(e){console.error(e);}
 return B305.salarySim294.call(this,j,t,...rest);
};
// withSteps294 (monthlyBudget, прогноз): переход ставится один раз — на время вызова место уже самостоятельное (зарплата
// × mul, без отметки стажёра), иначе вложенный at27514 внутри monthlyBudget переводил бы зарплату второй раз.
if(prof305On&&typeof withSteps294==='function'){
 const base=withSteps294;
 withSteps294=function(t,fn,...rest){
  const j=s?.job,T=j?.trainee305;
  let due=false;try{due=!!T&&due305(j,t);}catch(e){}
  if(!due)return base.call(this,t,fn,...rest);
  const sal=j.salary;
  try{j.salary=Math.round(sal*T.mul);delete j.trainee305;return base.call(this,t,fn,...rest);}
  finally{j.salary=sal;j.trainee305=T;}
 };
}
// Вилка стажёра — доля вилки профессии.
if(prof305On&&B305.band27524Of)band27524Of=function(j,rank=null,p=undefined,...rest){
 const b=B305.band27524Of.call(this,j,rank,p,...rest);
 try{
  const T=j?.trainee305;
  if(b&&T&&(p===undefined||p?.id===j.professionId)&&T.mul>0){const k=1/T.mul;return {...b,min:Math.round(b.min*k),max:Math.round(b.max*k),base:b.base*k,trainee305:1};}
 }catch(e){console.error(e);}
 return b;
};
// Пока идёт срок: ни повышения, ни прибавки, ни сокращения, ни предложений «сами».
function leftNow305(){const T=s?.job?.trainee305;return T?Math.max(0,T.until-s.clock.ticks):0;}
if(prof305On&&B305.careerChance18)careerChance18=function(kind,v,...rest){
 const e=B305.careerChance18.call(this,kind,v,...rest);
 try{const T=s?.job?.trainee305;if(e&&T&&leftNow305()>0&&['promotion','salary','transfer'].includes(kind)){const n=leftNow305();e.why.push('Во время '+(T.word==='ординатура'?'ординатуры':'стажировки')+' — по ставке стажёра'+(n>0?': ещё '+span305(n):''));}}catch(err){console.error(err);}
 return e;
};
if(prof305On&&B305.raiseWhy2732)raiseWhy2732=function(w,...rest){
 if(/^Во время (ординатуры|стажировки) — /.test(String(w||''))){const n=leftNow305();return {text:String(w).replace(/: ещё .*$/,''),when:n>0?'после '+(s.job.trainee305.word==='ординатура'?'ординатуры':'стажировки'):''};}
 return B305.raiseWhy2732.call(this,w,...rest);
};
if(prof305On&&B305.careerOffer18)careerOffer18=function(kind,q=null,...rest){
 if(!q&&leftNow305()>0)return;
 return B305.careerOffer18.call(this,kind,q,...rest);
};
if(prof305On&&B305.careerIncident18)careerIncident18=function(...args){
 if(leftNow305()>0)return;
 return B305.careerIncident18.apply(this,args);
};
if(prof305On&&B305.inboundBuild297)inboundBuild297=function(...args){
 if(leftNow305()>0)return null;
 return B305.inboundBuild297.apply(this,args);
};

// «Моя работа»: строка под названием — сколько осталось и что потом (только чтение).
if(prof305On&&typeof workCard2732==='function'){
 const base=workCard2732;
 workCard2732=function(sec,...rest){
  const out=base.call(this,sec,...rest);
  try{
   const j=s?.job,T=j?.trainee305;
   if(T&&sec&&!sec.querySelector('.resid305')){
    const p=profession16(j.professionId),n=Math.max(0,T.until-s.clock.ticks),line=document.createElement('p');
    line.className='resid305 sub2732';
    const lic=T.lic==='after'&&p?.license&&!licOk305(j,T);
    line.textContent=cap305(T.word)+': '+(n>0?'ещё '+span305(n)+' · ':'срок пройден · ')+(lic?'для самостоятельной работы нужен допуск: '+lowF305(licData295(p.id,T.cc||s.country).how):'потом — «'+(T.t0||p?.title)+'»');
    const at=sec.querySelector('.sub2732');
    if(at)at.after(line);else{const t=sec.querySelector('.title2732');if(t)t.after(line);}
   }
  }catch(e){console.error(e);}
  return out;
 };
}

// ---------- экзамен после срока ----------
if(prof305On&&B305.licQuote295)licQuote295=function(id,cc,...rest){
 const q=B305.licQuote295.call(this,id,cc,...rest);
 try{
  const p=q&&profession16(id),r=p&&rd305(id,cc);
  if(q&&r&&r.lic==='after'&&!q.has){
   const n=need305(p,cc),T=s.job?.trainee305;
   const left=T&&T.pid===id?Math.max(0,T.until-s.clock.ticks):n?n.left:0;
   if(n||left>0){q.resid305={left:Math.max(1,left),word:word305(id)};q.ready=false;}
  }
 }catch(e){console.error(e);}
 return q;
};
if(prof305On&&B305.licNotReady295)licNotReady295=function(q,...rest){
 if(q&&q.resid305&&!q.has&&!q.live)return 'Сначала '+(q.resid305.word==='ординатура'?'ординатура':'стажировка')+': ещё '+span305(q.resid305.left);
 return B305.licNotReady295.call(this,q,...rest);
};

// ---------- «сначала бакалавриат»: «Лечебное дело» в США и Канаде ----------
function firstWhy305(p){
 if(!p||p.level!=='bachelor')return null;
 let sp=null;
 // Живая заявка или учёба: её специальность; поданная до 305 — по прежним правилам (без «сначала бакалавриат»).
 const a=typeof liveApp295==='function'?liveApp295(p.id):null;
 if(a){if(!a.v305)return null;sp=a.v295&&a.spec295||null;}
 else try{sp=applySpec295(p);}catch(e){}
 const list=sp&&firstDegree305[sp];
 if(!list||!list.includes(p.country))return null;
 if(hasDiploma16(null,'bachelor'))return null;
 return 'Сначала нужен первый диплом: на «'+specName295(sp)+'» '+(typeof inCountry27536==='function'?inCountry27536(p.country):'')+' принимают после бакалавриата по любому направлению';
}
if(prof305On&&B305.admission16)admission16=function(p,...rest){
 const r=B305.admission16.call(this,p,...rest);
 try{const w=firstWhy305(p);if(w&&r&&Array.isArray(r.why))r.why.push(w);}catch(e){console.error(e);}
 return r;
};

// ---------- отметки заявок и дипломов ----------
if(prof305On&&B305.apply16)apply16=function(programId,...rest){
 const x=s&&!s.dead?path16():null,before=new Set(x?x.applications.map(a=>a.id):[]);
 const out=B305.apply16.call(this,programId,...rest);
 try{if(x)for(const a of x.applications)if(a&&!before.has(a.id))a.v305=1;}catch(e){console.error(e);}
 return out;
};
if(prof305On&&B305.monthPath16)monthPath16=function(...args){
 const x=s?path16():null,t=x&&x.study,a=t&&x.applications.find(q=>q.id===t.application),n=x?x.diplomas.length:0;
 const out=B305.monthPath16.apply(this,args);
 try{if(a&&a.v305&&x.diplomas.length>n)for(const d of x.diplomas.slice(n))if(d&&d.program46===t.program)d.v305=1;}catch(e){console.error(e);}
 return out;
};
// Жизнь, начатая с 305: стаж в профессии и возраст — в воротах.
if(prof305On&&B305.start)start=function(...args){
 const out=B305.start.apply(this,args);
 try{if(s&&!s.dead&&!s.prof305)s.prof305={v:305,life:1};}catch(e){console.error(e);}
 return out;
};
