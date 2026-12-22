'use strict';
// Сборка 321 «Профессии, шаг 3: как стать … в этой стране» (П4 бэклога 05.12; данные — prof321-data.js).
//
// 1. Окно «Как стать · <профессия>» (карточка 273, kind 'path321'): шаги пути по стране — возраст, первый диплом,
//    диплом и специальность (295) или курс, признание диплома (310), допуск врача у хирурга, допуск (295/275.6),
//    ординатура или стажировка (305) со сроком и зарплатой стажёра, обязательная служба (321), стаж (305), самостоятельная
//    работа. У каждого шага — что у вас уже есть и что впереди; сроки, цены и шансы — из тех же функций, по которым
//    потом списывают и бросают (courseQuote295, licQuote295, recogQuote310, regQuote310, rd305, buyQuote321); кнопка
//    шага — прежнее окно. Входы: «Каталог профессий» (кнопка «Как стать» у профессии), окно вакансии («Подробнее» →
//    «Как стать · …»), «Где учиться» (первая строка). Страна — «Страна · …» в «Что поменять» (без записи).
// 2. Ординатура за границей (врач, хирург; только жизни, начатые с 321): срок 305 считается по месяцам в профессии
//    В ЭТОЙ стране и в тех, чью подготовку она засчитывает (residAbroad321: ЕС и ЕЭЗ — друг у друга, Канада — США, uk,
//    au, ca — половину). Месяцы по странам — s.prof321.mo {профессия: {страна: месяцы}}, копит обёртка monthPath16;
//    месяцы без страны (до 321, продолжение 274) засчитываются везде, как в 305.
// 3. Обязательная служба (service321; только жизни, начатые с 321): после ординатуры (или сразу после диплома, если её
//    нет) — место службы на государственной ставке; пока служба не пройдена, по профессии берут только на место
//    службы. Там, где 305 считал службу частью ординатуры (za, mx — in305), ординатура короче на столько же — общий
//    срок прежний. Машина — та же, что у 305: место стажёра (v.trainee305 / s.job.trainee305) со словом
//    «обязательная служба» и отметкой svcSt; ординатура, за которой служба (T.svc321), в конце срока сама становится
//    службой на том же месте (svcBegin321 — в начале месяца, до денег); прогноз и monthlyBudget видят оба перехода
//    (обёртки salarySim294 и withSteps294). Выкуп (th, in) — buyQuote321 = списание buy321.
// В сохранение: s.prof321 {v, life, mo, svc, buy}, T.svc321 / T.svcSt у места стажёра. Отрисовка и окна не пишут,
// случайные числа игры не тратятся.

const prof321On=typeof prof305On!=='undefined'&&prof305On&&typeof service321!=='undefined'&&typeof rd305==='function';
const B321={};
for(const k of ['rd305','need305','have305','mark305','sync305','monthlyFinance','salarySim294','withSteps294','monthPath16','start',
 'transformLife274','careerChance18','raiseWhy2732','jobDetailData20','trainingMenu68','professionRows180','mustFree277','vacancyBuild273','workCard2732','forecast27514'])
 B321[k]=typeof window[k]==='function'?window[k]:null;

function life321(){return !!(typeof s!=='undefined'&&s&&s.prof321&&s.prof321.life);}
function st321(){return s.prof321??={v:321,life:false};}
function fill321(t,v={}){t=String(t||'');for(const [a,b] of Object.entries(v))t=t.split('{'+a+'}').join(String(b));return t;}
function T321(k,v){return fill321(prof321T[k],v);}
function in321(cc){return typeof inCountry27536==='function'?inCountry27536(cc):'в '+(countries[cc]?.name||cc);}
function low321(t){return typeof lowF305==='function'?lowF305(t):String(t||'').toLowerCase();}
function span321(m){return typeof span305==='function'?span305(m):Math.round(m)+' мес.';}
const SVCW321='обязательная служба';
function norm321(l){return String(l||'').replace(/\s+/g,' ').trim();}
function svcTitle321(p,t0){return String(t0||p?.title||'')+' · '+SVCW321;}

// ---------- данные ----------
function svcRow321(pid,cc){
 const t=service321[cc],r=t&&t.profs&&t.profs[pid];if(!r)return null;
 return {pid,cc,m:r[0],share:r[1],who:r[2],conf:r[3],src:r[4],buy:t.buy&&t.buy[pid]||null,cut:t.in305&&t.in305[pid]||0};
}
// Диплом, по которому вы идёте в профессию (route295), и его страна; без диплома — null.
function dipOf321(p,cc){
 try{const R=typeof route295==='function'?route295(p,cc):null;if(R&&R.diploma)return R.diploma;}catch(e){}
 try{const ds=(path16().diplomas||[]).filter(d=>d&&d.field===p.field);return ds.at(-1)||null;}catch(e){return null;}
}
function foreign321(p,cc){const d=p&&dipOf321(p,cc);return !!(d&&!d.legacy&&d.country&&countries[d.country]&&d.country!==cc);}
// Касается ли служба героя: 'local' — только с дипломом этой страны (без диплома — будете учиться здесь), 'foreign' — только
// с дипломом другой страны.
function svcApplies321(p,cc,sv){
 if(!sv||!p)return false;
 if(sv.who==='all')return true;
 const f=foreign321(p,cc);
 return sv.who==='foreign'?f:!f;
}
function svcKey321(pid,cc){return pid+':'+cc;}
function svcDone321(pid,cc){const st=s&&s.prof321;return !!(st&&((st.svc||{})[svcKey321(pid,cc)]||(st.buy||{})[svcKey321(pid,cc)]));}
function tracked321(pid){return residAbroad321.profs.includes(pid)||Object.values(service321).some(t=>t.profs&&t.profs[pid]);}
// Доля месяцев в профессии в стране from, которую засчитывает страна to.
function credit321(pid,from,to){
 if(from===to)return 1;
 if(residAbroad321.profs.includes(pid)){
  for(const g of residAbroad321.groups)if(g.ids.includes(from)&&g.ids.includes(to))return g.k;
  return (residAbroad321.to[to]||{})[from]||0;
 }
 return service321[to]?.profs?.[pid]?0:1;
}
function jobCc321(j){return j?(j.trainee305?.cc||j.workplace?.country||s.country):s.country;}
// Стаж в профессии для срока 305 в стране cc (жизни 321): месяцы этой страны и засчитанные, месяцы без страны — везде.
function have321(pid,cc){
 const x=path16(),tot=x.experience?.jobs?.[pid]||0,mo=(s.prof321&&s.prof321.mo||{})[pid]||{};
 let attr=0,ex=0;
 for(const [k,m] of Object.entries(mo)){attr+=m;ex+=m*credit321(pid,k,cc);}
 ex+=Math.max(0,tot-attr);
 const T=s.job?.trainee305;
 if(T&&T.pid===pid&&(T.cc||jobCc321(s.job))===cc&&Number.isFinite(T.start))ex=Math.max(ex,(T.have0||0)+(s.clock.ticks-T.start));
 return ex;
}
// Засчитанные месяцы в профессии в других странах (без месяцев без страны).
function other321(pid,cc){
 const mo=(s.prof321&&s.prof321.mo||{})[pid]||{};let n=0;
 for(const [k,m] of Object.entries(mo))if(k!==cc)n+=m*credit321(pid,k,cc);
 return n;
}
function residDone321(pid,cc){
 let d=null;try{d=path16().resid305done?.[pid];}catch(e){}
 if(!d)return false;
 return Object.keys(d).some(k=>credit321(pid,k,cc)>=1);
}

// ---------- 305 в жизнях 321: стаж по странам, служба ----------
if(prof321On&&B321.have305)have305=function(pid,cc,...rest){
 if(!life321()||!tracked321(pid))return B321.have305.call(this,pid,cc,...rest);
 try{return have321(pid,cc||(s.job&&(s.job.professionId===pid||s.job.trainee305?.pid===pid)?jobCc321(s.job):s.country));}
 catch(e){console.error(e);return B321.have305.call(this,pid,cc,...rest);}
};
// Строка срока: ординатура 305 без месяцев службы; служба — после неё (или вместо неё).
function row321(pid,cc,r){
 const p=profession16(pid),sv=svcRow321(pid,cc);
 let r0=r?{...r}:null;
 if(r0&&sv&&sv.cut){r0.m-=sv.cut;if(r0.m<=0)r0=null;}
 if(!sv||!p||!svcApplies321(p,cc,sv)||svcDone321(pid,cc))return r0;
 if(r0&&!residDone321(pid,cc)&&have321(pid,cc)<r0.m)return {...r0,svc321:{m:sv.m,share:sv.share}};
 // Засчитанные месяцы других стран закрывают только ординатуру: служба — всегда sv.m месяцев в этой стране.
 const m0=Math.max(r0?r0.m:0,other321(pid,cc));
 return {pid,cc,m:m0+sv.m,kind:'job',pay:sv.share,lic:'before',conf:sv.conf,src:sv.src,svcStage321:{m:sv.m,m0}};
}
if(prof321On&&B321.rd305)rd305=function(pid,cc,...rest){
 const r=B321.rd305.call(this,pid,cc,...rest);
 if(!life321()||!s)return r;
 try{return row321(pid,cc,r);}catch(e){console.error(e);return r;}
};
function skip321(p,cc,R){
 const j=s.job;
 if(j&&j.professionId===p.id&&!j.trainee305&&jobCc321(j)===cc)return true;
 if(!R)return true;
 if(R.path==='old'||R.path==='free')return true;
 const R0=typeof pre305==='function'?pre305(p,cc):null;
 return !!(R0&&R0.ok);
}
if(prof321On&&B321.need305)need305=function(p,cc,...rest){
 if(!life321())return B321.need305.call(this,p,cc,...rest);
 if(!p||!s)return null;
 const r=rd305(p.id,cc);if(!r)return null;
 if(!r.svcStage321&&residDone321(p.id,cc))return null;
 let R=null;try{R=route295(p,cc);}catch(e){return null;}
 if(!R||!R.ok||(tracked321(p.id)?skip321(p,cc,R):skip305(p,cc,R)))return null;
 const have=have305(p.id,cc);
 if(have>=r.m)return null;
 return {...r,have,left:Math.max(1,Math.ceil(r.m-have))};
};
// Вакансия: место службы — своё название и слово; смена ступени (ординатура → служба) — отметка заново.
function unmark321(v){
 const T=v.trainee305;if(!T)return;
 v.title=T.t0;v.salary=T.s0;if(T.f0!=null)v.salaryFull28=T.f0;
 if(T.c0)v.contract45=T.c0;else delete v.contract45;
 if(T.e0!=null)v.experience45=T.e0;
 delete v.trainee305;
}
if(prof321On&&B321.mark305)mark305=function(v,...rest){
 if(!life321()||!v)return B321.mark305.call(this,v,...rest);
 let p=null,n=null;
 try{p=profession16(v.profession);n=p?need305(p,v.country):null;
  if(v.trainee305&&!!v.trainee305.svcSt!==!!(n&&n.svcStage321))unmark321(v);}catch(e){console.error(e);}
 const out=B321.mark305.call(this,v,...rest);
 try{
  const T=v.trainee305;
  if(T&&n){
   if(n.svcStage321){if(!T.svcSt){T.svcSt=1;T.word=SVCW321;v.title=svcTitle321(p,T.t0);}T.svcM=n.svcStage321.m;delete T.svc321;}
   else if(n.svc321)T.svc321={...n.svc321};
   else delete T.svc321;
  }
 }catch(e){console.error(e);}
 return out;
};
// Выход на место: отметки службы — по строке срока страны места.
if(prof321On&&B321.sync305)sync305=function(...args){
 const out=B321.sync305.apply(this,args);
 try{
  const j=s?.job,T=j?.trainee305;
  if(life321()&&T&&!T.c321){
   T.c321=1;
   const r=rd305(T.pid,T.cc||jobCc321(j));
   if(r&&r.svcStage321){T.svcSt=1;T.word=SVCW321;T.svcM=r.svcStage321.m;}
   else if(r&&r.svc321&&!T.svcSt)T.svc321={...r.svc321};
  }
 }catch(e){console.error(e);}
 return out;
};
// Конец ординатуры, за которой служба: то же место становится местом службы (до денег месяца).
function svcSalary321(j,T){return Math.round(j.salary*T.mul*T.svc321.share);}
function svcBegin321(){
 const j=s?.job,T=j?.trainee305;
 if(!T||!T.svc321||s.clock.ticks<T.until)return;
 if(typeof licOk305==='function'&&!licOk305(j,T))return;
 const p=profession16(j.professionId);if(!p)return;
 const cc=T.cc||jobCc321(j),sv=T.svc321,word=cap305(T.word),before=j.salary;
 if(typeof markDone305==='function')markDone305(p.id,cc);
 j.salary=svcSalary321(j,T);
 const have=have305(p.id,cc);
 Object.assign(T,{mul:1/sv.share,pay:sv.share,kind:'job',lic:'before',until:s.clock.ticks+sv.m,start:s.clock.ticks,have0:have,word:SVCW321,svcSt:1,svcM:sv.m});
 delete T.svc321;delete T.told;
 j.title=svcTitle321(p,T.t0);
 log(prof321T.recStart,T321('recStartText',{R:word,M:span321(sv.m),T:j.title,X:money(j.salary/12)+'/мес.',Y:money(before/12)}),'Работа',true);
}
// Конец службы: отметка «пройдена» (место переводит прежний convert305 — запись «Обязательная служба окончена»).
function svcEnd321(){
 const j=s?.job,T=j?.trainee305;
 if(!T||!T.svcSt||s.clock.ticks<T.until)return;
 if(typeof licOk305==='function'&&!licOk305(j,T))return;
 const st=st321();(st.svc??={})[svcKey321(j.professionId,T.cc||jobCc321(j))]??=s.clock.ticks;
}
if(prof321On&&B321.monthlyFinance)monthlyFinance=function(...args){
 try{if(s&&!s.dead&&life321()){sync305();svcBegin321();svcEnd321();}}catch(e){console.error(e);}
 return B321.monthlyFinance.apply(this,args);
};
// Прогноз: ординатура → служба → самостоятельно (тот же расчёт, что svcBegin321 и convert305).
function stage321(j,t){
 const T=j?.trainee305;
 if(!T||!T.svc321||j!==s?.job||t<T.until)return null;
 if(typeof licOk305==='function'&&!licOk305(j,T))return null;
 const svc=svcSalary321(j,T),end=T.until+T.svc321.m;
 if(t>=end)return {salary:Math.round(svc*(1/T.svc321.share)),T:null};
 return {salary:svc,T:{...T,mul:1/T.svc321.share,pay:T.svc321.share,until:end,word:SVCW321,svcSt:1,svc321:undefined}};
}
if(prof321On&&B321.salarySim294)salarySim294=function(j,t,...rest){
 try{const g=stage321(j,t);if(g)return B321.salarySim294.call(this,{...j,salary:g.salary,trainee305:g.T||undefined},t,...rest);}catch(e){console.error(e);}
 return B321.salarySim294.call(this,j,t,...rest);
};
if(prof321On&&B321.withSteps294)withSteps294=function(t,fn,...rest){
 const j=s?.job;let g=null;try{g=stage321(j,t);}catch(e){}
 if(!g)return B321.withSteps294.call(this,t,fn,...rest);
 const sal=j.salary,T=j.trainee305;
 try{j.salary=g.salary;if(g.T)j.trainee305=g.T;else delete j.trainee305;return B321.withSteps294.call(this,t,fn,...rest);}
 finally{j.salary=sal;j.trainee305=T;}
};
// Пока служба — без повышений: слово службы вместо «стажировки».
if(prof321On&&B321.careerChance18)careerChance18=function(...args){
 const e=B321.careerChance18.apply(this,args);
 try{
  const T=s?.job?.trainee305;
  if(e&&Array.isArray(e.why)&&T?.svcSt)e.why=e.why.map(w=>/^Во время стажировки — /.test(String(w))?prof321T.inWord.svcFor:w);
  else if(e&&Array.isArray(e.why)&&T?.svc321)e.why=e.why.map(w=>/^Во время ординатуры — .*: ещё /.test(String(w))?String(w)+T321('careerSvc',{M:span321(T.svc321.m)}):w);
 }catch(err){console.error(err);}
 return e;
};
if(prof321On&&B321.raiseWhy2732)raiseWhy2732=function(w,...rest){
 if(String(w||'')===prof321T.inWord.svcFor)return {text:String(w),when:'после службы'};
 return B321.raiseWhy2732.call(this,w,...rest);
};
// ---------- тексты 305 о месте стажёра, за которым служба ----------
function svcPayMonth321(v,T){return localAmount16(Math.round(v.salary*T.mul*T.svc321.share),v.country)/12;}
function fullMonth321(v,T){return localAmount16(Math.round(v.salary*T.mul),v.country)/12;}
function vacText321(v,T,p){
 const left=Math.max(1,Math.ceil(T.m-have305(p.id,v.country))),W=in321(v.country);
 const L=left<T.m?T321('left',{L:span321(left)}):'';
 if(T.svc321){const sv=svcRow321(p.id,v.country);
  return T321('residSvcText',{R:cap305(T.word),W,M:span321(T.m),L,S:span321(T.svc321.m),X:money(svcPayMonth321(v,T)),D:sv?sv.src:'',P:p.title,Y:money(fullMonth321(v,T))});}
 const sv=svcRow321(p.id,v.country);
 return T321('svcVacText',{W,M:span321(T.svcM||T.m),L,D:sv?sv.src:'',P:p.title,Y:money(fullMonth321(v,T))});
}
if(prof321On&&B321.vacancyBuild273)vacancyBuild273=function(v,...rest){
 const card=B321.vacancyBuild273.call(this,v,...rest);
 try{
  const T=v&&v.trainee305,p=T&&profession16(v.profession);
  if(card&&p&&(T.svc321||T.svcSt)&&Array.isArray(card.rows)){
   const row=card.rows.find(r=>r&&r.label===cap305(T.word));
   if(row&&T.svc321)row.note=T321('svcNext',{M:span321(T.svc321.m),X:money(svcPayMonth321(v,T))});
   const m=(card.more||[]).find(q=>q&&q.title===cap305(T.word));
   if(m)m.text=vacText321(v,T,p);
  }
 }catch(e){console.error(e);}
 return card;
};
if(prof321On&&B321.jobDetailData20)jobDetailData20=(function(prev){return function(v,...rest){
 const d=prev.call(this,v,...rest);
 try{
  const T=v&&v.trainee305,p=T&&profession16(v.profession);
  const sec=p&&(T.svc321||T.svcSt)&&d&&Array.isArray(d.sections)?d.sections.find(q=>q&&q.title===cap305(T.word)):null;
  if(sec&&Array.isArray(sec.rows))for(const r of sec.rows){
   if(r.label==='Потом'&&T.svc321)r.value=T321('svcThen',{M:span321(T.svc321.m),P:p.title});
   if(r.label==='Как это устроено')r.value=vacText321(v,T,p);
  }
 }catch(e){console.error(e);}
 return d;
};})(jobDetailData20);
if(prof321On&&B321.workCard2732)workCard2732=function(sec,...rest){
 const out=B321.workCard2732.call(this,sec,...rest);
 try{
  const T=s?.job?.trainee305,line=T&&T.svc321&&sec&&sec.querySelector('.resid305');
  if(line&&!line.dataset.p321)line.textContent=line.textContent.replace(/потом — «[^»]*»$/,T321('svcWork',{M:span321(T.svc321.m)})),line.dataset.p321='1';
 }catch(e){console.error(e);}
 return out;
};
// Прогноз: на месяце конца ординатуры или службы — не «индексация зарплаты».
if(prof321On&&B321.forecast27514)forecast27514=function(...args){
 const out=B321.forecast27514.apply(this,args);
 try{
  const T=s?.job?.trainee305;
  if(T&&Array.isArray(out)){
   const marks={};
   marks[T.until]=T.svc321?prof321T.fc.svcStart:T.svcSt?prof321T.fc.svcEnd:T.word==='ординатура'?prof321T.fc.resid:prof321T.fc.stage;
   if(T.svc321)marks[T.until+T.svc321.m]=prof321T.fc.svcEnd;
   for(const row of out){
    const w=row&&marks[row.tick];
    if(w&&Array.isArray(row.notes)){const i=row.notes.findIndex(n=>/^индексация зарплаты/.test(String(n)));if(i>=0)row.notes[i]=w;}
   }
  }
 }catch(e){console.error(e);}
 return out;
};
// Месяцы в профессии по странам (врач, хирург, профессии со службой).
if(prof321On&&B321.monthPath16)monthPath16=function(...args){
 if(!life321()||!s||s.dead)return B321.monthPath16.apply(this,args);
 let before=null;try{before={...(path16().experience?.jobs||{})};}catch(e){}
 const out=B321.monthPath16.apply(this,args);
 try{
  const after=path16().experience?.jobs||{},cc=s.job?jobCc321(s.job):s.country;
  if(before)for(const [pid,m] of Object.entries(after)){
   const d=(m||0)-(before[pid]||0);
   if(d>0&&tracked321(pid)){const mo=((st321().mo??={})[pid]??={});mo[cc]=(mo[cc]||0)+d;}
  }
 }catch(e){console.error(e);}
 return out;
};
if(prof321On&&B321.start)start=function(...args){
 const out=B321.start.apply(this,args);
 try{if(s&&!s.dead)s.prof321={v:321,life:true};}catch(e){console.error(e);}
 return out;
};
if(prof321On&&B321.transformLife274)transformLife274=function(F,O,...rest){
 const r=B321.transformLife274.call(this,F,O,...rest);
 try{if(F&&typeof F==='object')F.prof321={v:321,life:!!(O&&O.prof321&&O.prof321.life)};}catch(e){console.error(e);}
 return r;
};
const titles321=new Set([prof321T.recStart,'Обязательная служба окончена',prof321T.recBuy]);
if(prof321On&&B321.mustFree277)mustFree277=function(title,...args){return titles321.has(String(title))||B321.mustFree277.call(this,title,...args);};

// ---------- выкуп обязательства ----------
function fee321(cc,share){
 if(typeof feeIn310==='function')return feeIn310(cc,share);
 const fx=typeof fxRate86==='function'&&cc!==s.country?fxRate86(cc,s.country):1;
 return (countries[cc]?.cost||c().cost)*share*(Number.isFinite(fx)?fx:1);
}
function buyQuote321(pid,cc){
 if(!life321())return null;
 const sv=svcRow321(pid,cc),p=profession16(pid);
 if(!sv||!sv.buy||!p||!svcApplies321(p,cc,sv))return null;
 // Выкупать нечего, пока нет диплома, который ведёт в профессию.
 let R=null;try{R=route295(p,cc);}catch(e){}
 if(!R||!R.ok||!dipOf321(p,cc))return null;
 const fee=fee321(cc,sv.buy),q={pid,cc,p,sv,fee};
 q.done=svcDone321(pid,cc);q.young=s.age<18;q.money=expenseAvailable231()+1e-6<fee;
 q.ready=!q.done&&!q.young&&!q.money&&!s.dead;
 q.why=q.done?prof321T.buyDone:q.young?prof321T.buyYoung:q.money?T321('buyMoney',{F:money(fee)}):'';
 return q;
}
function buy321(pid,cc){
 const q=buyQuote321(pid,cc);if(!q||!q.ready)return false;
 if(!spend231(q.fee,prof321T.recBuy))return false;
 const st=st321();(st.buy??={})[svcKey321(pid,cc)]=s.clock.ticks;
 const j=s.job,T=j?.trainee305;let now='',resid=false;
 if(T&&T.pid===pid&&(T.cc||jobCc321(j))===cc){
  if(T.svcSt){T.until=Math.min(T.until,s.clock.ticks);now=prof321T.recBuyNow;}
  else if(T.svc321){delete T.svc321;resid=true;}
 }
 log(prof321T.recBuy,(resid?T321('recBuyResid',{W:in321(cc),F:money(q.fee)}):T321('recBuyText',{W:in321(cc),F:money(q.fee),P:low321(q.p.title)})+now),'Работа',true);
 return true;
}
function buyMenu321(pid,cc,back=null){
 const q=buyQuote321(pid,cc);if(!q)return;
 const again=()=>buyMenu321(pid,cc,back),text=T321('buyText',{W:in321(cc),F:money(q.fee)})+' '+q.sv.src+'.';
 if(typeof nextCard273!=='undefined')nextCard273={kind:'buy321',area:'Работа',title:prof321T.buyTitle+' · '+countries[cc].name,h2:'sub',build:()=>{
  const card={rows:[],need:[],more:[],main:[norm321(T321('btnBuy',{F:money(q.fee)}))],text:false};
  card.rows.push({label:prof321T.svc,value:span321(q.sv.m),note:q.sv.src});
  card.rows.push({label:'Цена',value:money(q.fee)+' сразу'});
  if(q.done)card.status={text:prof321T.svcBought,tone:'ok'};
  else if(q.money)card.need.push({text:T321('buyMoney',{F:money(q.fee)}),when:'на счёте '+money(Math.max(0,expenseAvailable231()))});
  return card;
 }};
 try{
  show(prof321T.buyTitle,text,[
   {label:T321('btnBuy',{F:money(q.fee)}),disabled:!q.ready,why:q.why,fn:()=>{if(buy321(pid,cc)){save();if(back)back();else again();}}},
   {label:back?prof321T.back:prof321T.close,fn:()=>{if(back)back();}}
  ]);
 }finally{if(typeof nextCard273!=='undefined')nextCard273=null;}
}

// ---------- окно «Как стать · …» ----------
function wageMonth321(p,cc,share=1){
 const city=cc===s.country?residenceCity():(cities[cc]||[])[0];
 let w=0;try{w=vacancyWage97(cc,city);}catch(e){w=countries[cc]?.wage||0;}
 const y=w*(p.salary||1)*share;
 return (typeof localAmount16==='function'?localAmount16(y,cc):y)/12;
}
function studyYears321(p,cc,lv){
 try{
  const list=trainingPrograms68(p.id,cc).filter(q=>!lv||q.level===lv).map(q=>(typeof prog16==='function'&&prog16(q.id)||q).months).filter(m=>m>0);
  if(!list.length)return null;
  list.sort((a,b)=>a-b);return list[Math.floor(list.length/2)];
 }catch(e){return null;}
}
function studyLive321(p){try{const t=path16().study,pr=t&&typeof prog16==='function'?prog16(t.program):null;return !!(t&&pr&&pr.field===p.field&&t.status!=='paused');}catch(e){return false;}}
function openJobs321(p,cc){
 try{
  if($('#modal')?.open)closeModal();
  const x=path16();
  Object.assign(x.view,{field:p.field,page:0,country:cc,format:cc===s.country?(x.view.format==='abroad'?'near':x.view.format||'near'):'abroad'});
  if(typeof vacancySearch180==='function'){vacancySearch180();vacancyQuery180.text='';}
  openPath16('jobs');
 }catch(e){console.error(e);}
}
// Шаги пути: {k, label, value, note, state: done|live|todo|skip, fix: {label, hint, fn}}. Только чтение.
function steps321(pid,cc,again){
 const p=profession16(pid);if(!p)return null;
 const P=low321(p.title),W=in321(cc),list=[],x=path16();
 const E=typeof entry295==='function'?entry295(pid,cc):null;
 let R=null;try{R=E?route295(p,cc):null;}catch(e){}
 const path=prof290Data?.paths?.[pid]?.[cc]||null;
 const back=again,bl='Назад к пути';
 // возраст
 if(path&&path.minAge&&s.age<path.minAge)list.push({k:'age',label:prof321T.age,value:T321('ageVal',{A:years(path.minAge)}),state:'todo'});
 // первый диплом (США, Канада — медицина)
 let specs=[];try{specs=E&&E.dip&&!E.any?needSpecs295(p,E):[];}catch(e){}
 const fd=specs.find(sp=>(firstDegree305[sp]||[]).includes(cc));
 if(fd)list.push({k:'first',label:prof321T.first,value:prof321T.firstVal,note:T321('firstNote',{S:specName295(fd),W}),state:hasDiploma16(null,'bachelor')?'done':'todo'});
 // диплом / курс
 const dipStep={k:'dip',label:prof321T.dip};
 const dipFix=()=>({label:T321('btnStudy',{P:p.title}),fn:()=>trainingMenu68(pid,cc)});
 if(!E){
  if(p.required){
   Object.assign(dipStep,{value:levels16[p.required]+' · '+(fields16[p.field]?.name||''),state:hasDiploma16(p.field,p.required)?'done':studyLive321(p)?'live':'todo',fix:dipFix()});
   const y=dipStep.state==='done'?null:studyYears321(p,cc,p.required);if(y)dipStep.note=T321('dipYears',{Y:span321(y)});
  }else Object.assign(dipStep,{value:prof321T.dipNone,state:'done',free89:1}); /* 275.89: без «есть» у «не обязателен» */
  list.push(dipStep);
 }else if(E.dip===null){Object.assign(dipStep,{value:prof321T.dipFree,state:'done',free89:1});list.push(dipStep);}
 else{
  const names=specs.slice(0,2).map(specName295).join(' или ');
  dipStep.value=E.any?T321('dipAny',{L:levels16[E.any]}):T321('dipSpec',{L:levels16[E.dip],S:names||fields16[p.field]?.name||''});
  dipStep.state=R&&R.ok?'done':studyLive321(p)?'live':'todo';
  dipStep.fix=dipFix();
  const notes=[];
  if(dipStep.state==='done'&&R.via==='course')notes.push('курс «'+specName295(courseSpec295(p))+'» пройден');
  else if(dipStep.state==='done'&&R.diploma)notes.push(typeof licenseDiplomaText2756==='function'?licenseDiplomaText2756(R.diploma):R.diploma.title||'');
  else{const y=studyYears321(p,cc,E.any||E.dip);if(y)notes.push(T321('dipYears',{Y:span321(y)}));}
  const cq=E.course&&typeof courseQuote295==='function'?courseQuote295(pid,cc):null;
  if(cq&&dipStep.state!=='done'){
   notes.push(T321('dipCourse',{S:cq.name,M:cq.months,F:money(cq.fee)}));
   if(cq.live)dipStep.state='live';
   dipStep.alt={label:T321('btnCourse',{S:cq.name}),hint:cq.months+' мес. · '+cq.hours+' ч/нед. · '+money(cq.fee),fn:()=>courseMenu295(pid,cc,back,bl)};
  }
  dipStep.note=notes.filter(Boolean).join(' · ');
  list.push(dipStep);
 }
 // признание диплома (310: профессии с обязательным дипломом без допуска 275.6)
 if(!p.license&&typeof dipNeed310==='function'){
  let dn=null;try{dn=dipNeed310(p,cc);}catch(e){}
  if(dn&&dn.kind==='recog'){
   const q=recogQuote310(dn.dips[0].id,cc);
   if(q)list.push({k:'recog',label:prof321T.recog,value:T321('recogVal',{M:q.months,F:money(q.fee),P:Math.round(q.chance*100)}),note:dipName310(q.d),state:q.live?'live':'todo',
    fix:{label:prof321T.btnRecog,hint:q.months+' мес. · '+money(q.fee),fn:()=>recogMenu310(q.d.id,cc,back)}});
  }else if(dn&&dn.kind==='partial')list.push({k:'recog',label:prof321T.recog,value:T321('recogPart',{L:lower273(levels16[dn.lv]||dn.lv)}),state:'todo',fix:dipFix()});
  else if(dn&&dn.kind==='reg'){
   const q=regQuote310(pid,cc);
   if(q)list.push({k:'reg',label:prof321T.reg,value:q.months+' мес. · '+money(q.fee),note:q.R?.who||'',state:q.live?'live':q.done?'done':'todo',
    fix:{label:prof321T.btnReg,hint:q.months+' мес. · '+money(q.fee),fn:()=>regMenu310(pid,cc,back)}});
  }
 }
 // допуск врача у хирурга
 const sp=residStart305[pid];
 if(sp){
  const dq=licQuote295(sp,cc),dp=profession16(sp);
  const has=x.licenses.includes(sp+':'+cc)||!!dq?.has;
  list.push({k:'doclic',label:prof321T.docLic,value:dq?dq.how:low321(dp?.title||''),note:dq&&!has?licNote321(dq):'',state:has?'done':dq?.live?'live':'todo',
   fix:dq?{label:T321('btnLic',{P:dp.title}),hint:dq.months+' мес. · '+money(dq.fee),fn:()=>licenseMenu295(sp,cc,back,bl)}:null});
 }
 // ординатура и служба
 const raw=B321.rd305?B321.rd305(pid,cc):null,sv=life321()?svcRow321(pid,cc):null;
 let r0=raw?{...raw}:null;
 if(life321()&&r0&&sv&&sv.cut){r0.m-=sv.cut;if(r0.m<=0)r0=null;}
 let skip=false;try{skip=!!(R&&R.ok&&(life321()&&tracked321(pid)?skip321(p,cc,R):skip305(p,cc,R)));}catch(e){}
 const T=s.job?.trainee305,here=T&&T.pid===pid&&(T.cc||jobCc321(s.job))===cc;
 const licStep=licStep321(p,cc,R,E,back,bl);
 if(licStep&&!(r0&&r0.lic==='after'))list.push(licStep);
 if(r0){
  const word=word305(pid),label=word==='ординатура'?prof321T.resid:prof321T.stage;
  const done=life321()?residDone321(pid,cc):!!(typeof doneOf305==='function'&&doneOf305(pid));
  const have=have305(pid,cc);
  const st=skip?'skip':done||(have>=r0.m&&!(here&&!T.svcSt))?'done':here&&!T.svcSt?'live':'todo';
  const notes=[];
  if(st==='skip')notes.push(prof321T.doneFor);
  else if(st==='live')notes.push(T321('residLeft',{L:span321(Math.max(0,T.until-s.clock.ticks))}));
  else if(st==='todo'&&have>0)notes.push(T321('residHave',{H:span321(have),M:span321(r0.m)}));
  if(st!=='skip')notes.push(T321('residPay',{X:money(r0.kind==='study'?wageMonth321({salary:1},cc,r0.pay):wageMonth321(p,cc,r0.pay)),N:Math.round(r0.kind==='study'?r0.pay/(p.salary||1)*100:r0.pay*100)}));
  if(life321()&&residAbroad321.profs.includes(pid)&&st==='todo'){
   const mo=(s.prof321.mo||{})[pid]||{},other=Object.entries(mo).filter(([k,m])=>k!==cc&&m>0);
   if(other.length)notes.push(other.some(([k])=>credit321(pid,k,cc)>0)?T321('residAbroadPart',{H:span321(other.reduce((n,[k,m])=>n+m*credit321(pid,k,cc),0))}):prof321T.residAbroad);
  }
  if(r0.lic==='after'&&p.license)notes.push('потом — экзамен');
  const rt=(residTitles305[pid]||{}),tt=rt[cc]||rt[r0.kind]||rt.job||p.title;
  list.push({k:'resid',label,value:T321(r0.kind==='study'?'residStudy':'residJob',{M:span321(r0.m)}),note:notes.join(' · '),state:st,
   fix:st==='todo'?{label:T321('btnJobs',{P:tt}),fn:()=>openJobs321(p,cc)}:null});
 }
 if(licStep&&r0&&r0.lic==='after'){licStep.note=[licStep.note,T321('licAfter',{R:word305(pid)==='ординатура'?'ординатуры':'стажировки'})].filter(Boolean).join(' · ');list.push(licStep);}
 if(sv&&svcApplies321(p,cc,sv)){
  const bought=!!(s.prof321?.buy||{})[svcKey321(pid,cc)],done=svcDone321(pid,cc);
  const st=skip?'skip':done?'done':here&&T.svcSt?'live':'todo';
  const notes=[];
  if(bought)notes.push(prof321T.svcBought);
  else if(st==='skip')notes.push(prof321T.doneFor);
  else if(st==='live')notes.push(T321('residLeft',{L:span321(Math.max(0,T.until-s.clock.ticks))}));
  if(st!=='skip'&&!done)notes.push(T321('svcPay',{X:money(wageMonth321(p,cc,sv.share)),N:Math.round(sv.share*100)}));
  const bq=buyQuote321(pid,cc);
  list.push({k:'svc',label:prof321T.svc,value:T321('svcVal',{M:span321(sv.m)}),note:notes.join(' · '),state:st,
   fix:st==='todo'&&!here?{label:T321('btnJobs',{P:svcTitle321(p)}),fn:()=>openJobs321(p,cc)}:null, /* то же место станет местом службы само */
   alt:bq&&!bq.done&&st!=='skip'?{label:T321('btnBuy',{F:money(bq.fee)}),hint:bq.why||'',fn:()=>buyMenu321(pid,cc,back)}:null});
 }
 // стаж (305: только жизни, начатые с 305)
 const X=prof290Data?.profs?.[pid]?.x;
 if(X&&X.years>0&&typeof exp305!=='undefined'&&(!exp305.livesOnly||s.prof305?.life)){
  const from=(X.from||[]).filter(id=>profession16(id));
  const m=from.length?from.reduce((n,id)=>n+(x.experience.jobs?.[id]||0),0):(x.experience.fields?.[p.field]||0);
  list.push({k:'exp',label:prof321T.exp,value:from.length?T321('expVal',{Y:years(X.years),F:from.map(id=>low321(profession16(id).title)).join(' или ')}):T321('expField',{Y:years(X.years)}),
   state:m+.001>=X.years*12||(x.experience.jobs?.[pid]||0)>0?'done':'todo',
   fix:from.length?{label:T321('btnJobs',{P:profession16(from[0]).title}),fn:()=>openJobs321(profession16(from[0]),cc)}:null});
 }
 const fin={k:'final',label:prof321T.final,value:T321('finalVal',{P:p.title,X:money(wageMonth321(p,cc))}),note:path&&path.age?T321('finalAge',{A:years(Math.round(path.age))}):'',state:'todo'};
 const workHere=s.job&&s.job.professionId===pid&&!s.job.trainee305&&jobCc321(s.job)===cc;
 /* 275.89: «Профессия» пройдена, только когда вы работаете по ней здесь; всё остальное пройдено — главная «Вакансии» */
 if(workHere)fin.state='done';
 fin.work89=!!workHere;
 fin.fix=fin.state==='todo'&&!here?{label:T321('btnJobs',{P:p.title}),fn:()=>openJobs321(p,cc)}:null; /* место стажёра станет самостоятельным само */
 list.push(fin);
 return {p,cc,E,R,sv,list};
}
function licNote321(q){return fill321(q.chance<1?prof321T.licNote:prof321T.licNoteSure,{M:q.months,F:money(q.fee),P:Math.round(q.chance*100)});}
function licStep321(p,cc,R,E,back,bl){
 const x=path16(),has=x.licenses.includes(p.id+':'+cc);
 const lq=typeof licQuote295==='function'?licQuote295(p.id,cc):null;
 if(lq){
  const f=R&&R.diploma&&foreign321(p,cc);
  return {k:'lic',label:prof321T.lic,value:lq.how,note:[lq.has?'':licNote321(lq),f?prof321T.licForeign:''].filter(Boolean).join(' · '),state:lq.has?'done':lq.live?'live':'todo',
   fix:lq.has?null:{label:T321('btnLic',{P:p.title}),hint:lq.months+' мес. · '+money(lq.fee),fn:()=>licenseMenu295(p.id,cc,back,bl)}};
 }
 if(p.license){
  return {k:'lic',label:prof321T.lic,value:has?prof321T.done:prof321T.licOld,state:has?'done':'todo',
   fix:has||typeof licenseMenu2756!=='function'?null:{label:T321('btnLic',{P:p.title}),fn:()=>licenseMenu2756(p.id,cc,back)}};
 }
 return null;
}
function stateWord321(q){return q.free89?'':q.state==='done'?prof321T.done:q.state==='live'?prof321T.now:q.state==='skip'?prof321T.doneFor:prof321T.todo;}
function pathMenu321(pid,cc=null,back=null,backLabel=null){
 if(!s||s.dead)return;
 cc=cc&&countries[cc]?cc:s.country;
 if(typeof prof290Data!=='undefined'&&prof290Data.aliases&&prof290Data.aliases[pid])pid=prof290Data.aliases[pid];
 const p=profession16(pid);if(!p)return;
 const again=()=>pathMenu321(pid,cc,back,backLabel);
 const S=steps321(pid,cc,again);if(!S)return;
 const W=in321(cc),list=S.list;
 const live=list.find(q=>q.state==='live'),next=list.find(q=>q.state==='todo');
 /* 275.89: пройдено всё, кроме самой профессии — путь пройден, дальше — вакансии */
 const only89=!!next&&next.k==='final'&&list.every(q=>q.k==='final'||q.state==='done'||q.state==='skip');
 const work89=list.some(q=>q.k==='final'&&q.work89);
 const opts=[],seen=new Set(),add=o=>{if(o&&o.label&&!seen.has(o.label)){seen.add(o.label);opts.push(o);}};
 for(const q of list){if(q.fix)add({label:q.fix.label,hint:q.fix.hint||'',fn:q.fix.fn});if(q.alt)add({label:q.alt.label,hint:q.alt.hint||'',fn:q.alt.fn});}
 const cLabel=T321('country',{C:countries[cc].name});
 add({label:cLabel,fn:()=>pathCountry321(pid,cc,back,backLabel)});
 add({label:back?backLabel||prof321T.back:prof321T.close,fn:()=>{if(back)back();}});
 const text=T321('intro',{W:W});
 const more=[{title:prof321T.more,text:prof321T.moreText}];
 if(S.sv&&svcApplies321(p,cc,S.sv)){
  const after=list.some(q=>q.k==='resid')?(word305(pid)==='ординатура'?'ординатуры':'стажировки'):'диплома';
  more.push({title:prof321T.moreSvc,text:T321('svcText',{W:cap305(W),A:after,M:span321(S.sv.m),S:S.sv.src,N:Math.round(S.sv.share*100)})+(S.sv.buy?T321('svcBuyText',{F:money(fee321(cc,S.sv.buy))}):'')});
 }
 if(life321()&&residAbroad321.profs.includes(pid)&&list.some(q=>q.k==='resid')){
  const g=residAbroad321.groups.find(g=>g.ids.includes(cc)),to=residAbroad321.to[cc]||{};
  const names=[...(g?g.ids.filter(k=>k!==cc):[]),...Object.keys(to)].map(k=>countries[k]?.name).filter(Boolean);
  more.push({title:prof321T.moreAbroad,text:T321('abroadText',{W:cap305(W),G:names.length?T321('abroadGroup',{L:names.join(', ')}):''})+(residAbroad321.note[cc]?' '+cap305(residAbroad321.note[cc])+'.':'')});
 }
 const mainOpt=next&&(next.fix||next.alt);
 if(typeof nextCard273!=='undefined')nextCard273={kind:'path321',area:'Работа',title:T321('title',{P:p.title}),h2:'sub',build:()=>{
  const card={rows:[],need:[],more,main:mainOpt?[norm321(mainOpt.label)]:[],settings:[norm321(cLabel)],text:false};
  for(const q of list)card.rows.push({label:q.label,value:cap305(q.value),note:[stateWord321(q),q.note].filter(Boolean).join(' · ')});
  card.status=work89&&!live?{text:fill321(prof321T.status.work||prof321T.status.all,{P:p.title,W}),tone:'ok'}:(!next||only89)&&!live?{text:fill321(typeof T408==='object'&&list.length&&list.slice(0,-1).every(q=>q.state==='skip'||q.free89)?T408.freePath:prof321T.status.all,{P:p.title,W}),tone:'ok'} /* 408: требований нет — не «путь пройден» */:live?{text:fill321(prof321T.status.live,{S:low321(live.label)}),tone:'wait'}:{text:fill321(prof321T.status.next,{S:low321(next.label)}),tone:'wait'};
  card.moreHint=low321(prof321T.more);
  return card;
 }};
 try{show(T321('head',{W}),text,opts);}
 finally{if(typeof nextCard273!=='undefined')nextCard273=null;}
}
function pathCountry321(pid,cc,back=null,backLabel=null){
 const list=Object.entries(countries).filter(([id])=>!countryHidden357(id)).sort((a,b)=>a[1].name.localeCompare(b[1].name,'ru'));
 show(prof321T.countryTitle,prof321T.countryText,[
  ...list.map(([id,c])=>({label:c.name,hint:id===cc?'сейчас':'',fn:()=>pathMenu321(pid,id,back,backLabel)})),
  {label:prof321T.back,fn:()=>pathMenu321(pid,cc,back,backLabel)}
 ]);
}

// ---------- входы ----------
// Окно вакансии: «Подробнее» → «Как стать · …».
if(prof321On&&B321.jobDetailData20)jobDetailData20=(function(prev){return function(v,...rest){
 const d=prev.call(this,v,...rest);
 try{
  const p=v&&profession16(v.profession);
  if(p&&d&&Array.isArray(d.actions)&&!s.dead){
   const label=T321('open',{P:p.title});
   if(!d.actions.some(a=>a&&a.label===label))d.actions.push({label,fn:()=>pathMenu321(p.id,v.country,()=>jobDetails16(v.id),'Назад к вакансии')});
  }
 }catch(e){console.error(e);}
 return d;
};})(jobDetailData20);
// «Где учиться»: первой строкой — путь в профессию.
if(prof321On&&B321.trainingMenu68)trainingMenu68=function(role,country,...rest){
 const old=show;let cc=country;
 try{cc=country||path16().view.country||s.country;}catch(e){}
 const main=typeof prof290Data!=='undefined'&&prof290Data.aliases&&prof290Data.aliases[role]||role,p=profession16(main);
 if(!p||!s||s.dead)return B321.trainingMenu68.call(this,role,country,...rest);
 const tmp=function(title,text,opts,...more){
  show=old;
  try{if(Array.isArray(opts))opts=[{label:T321('open',{P:p.title}),hint:countries[cc]?.name||'',fn:()=>pathMenu321(p.id,cc,()=>trainingMenu68(role,cc),'Назад к списку')},...opts];}catch(e){console.error(e);}
  return old.call(this,title,text,opts,...more);
 };
 show=tmp;
 try{return B321.trainingMenu68.call(this,role,country,...rest);}finally{if(show===tmp)show=old;}
};
// «Каталог профессий»: у профессии — кнопка «Как стать».
if(prof321On&&B321.professionRows180)professionRows180=function(query,...rest){
 const html=B321.professionRows180.call(this,query,...rest);
 try{
  if(!s||s.dead)return html;
  let out=String(html);
  for(const p of professions16){
   const row='<p><strong>'+esc(p.title)+'</strong><br><small>'+esc(fields16[p.field]?.name||'')+'</small></p>';
   const i=out.indexOf(row);if(i<0)continue;
   const btn=' <button type="button" class="path321" style="min-height:0;padding:2px 10px;margin-left:6px;font-size:.85em" onclick="pathMenu321(\''+p.id+'\',null,professionCatalog180,\'Назад к каталогу\')">'+esc(prof321T.catalogBtn)+'</button></p>';
   out=out.slice(0,i)+row.slice(0,-4)+btn+out.slice(i+row.length);
  }
  return out;
 }catch(e){console.error(e);return html;}
};
