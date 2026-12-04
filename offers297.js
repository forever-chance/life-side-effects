// 297: предложения, которые приходят сами (просьба владелицы 78, docs/plans/jobs/plan-0212.md, 1.7 и 3.2).
// Раньше inboundOffer (trajectory16.js) брал первую подходящую вакансию из последних фильтров вакансий игрока, и
// зарплата считалась с нуля (vacancySalary97): работающему могли «сами» предложить место втрое дешевле нынешнего.
// Теперь:
// • Работающему — по его профессии, ступени 275.24 и стажу: зарплата за те же часы +5…25% (offers297.up по ступени,
//   стаж до +3 п. п., h2752), не ниже нижней границы вилки этой ступени и не выше верхней границы вилки следующей
//   (band27524Of) — но всегда не меньше +5% к нынешней. Раз в пять примерно — на ступень выше (offers297.stepUp).
// • Ниже нынешней — только с причиной, и она на карточке: меньше часов (за час — больше), другой город (там зарплаты
//   ниже), другая профессия (опыт в ней с нуля). Такие предложения редки (offers297.kinds).
// • Без работы (безработный, студент) — как раньше, по формуле вакансии, но по профессии последней работы, диплому
//   или учёбе; ничего такого нет — по прежним фильтрам, как было.
// • Карточка предложения: «Сейчас вы получаете N» (то же, что в «Моей работе»), откуда предложение и что меняется.
// • Принять предложение дешевле 85% нынешней месячной — через окно-подтверждение (и у висящих с прежних сборок).
// • Частота — прежняя (раз в 24 мес. и 2% в месяц), у ступени 3 ×1,25 и 4 ×1,5 (тот же один бросок chance).
// • Наём на ту же ступень (или выше): j.rank27524 ставится при выходе, часы ответственности — через окно
//   «Неделя не сходится» (gate276); зарплата при выходе — ровно та, что была на карточке (seen27524 ставит вилку).
// Случайные числа игры новый код не тратит (h2752); броски заявки (interviewRoll) — как были. Отрисовка не пишет в s.
const offers297={
 // Прибавка к нынешней по ступени (1–4): [от, до].
 up:[[.05,.15],[.07,.18],[.09,.22],[.10,.25]],
 // Стаж в профессии: до +3 п. п. за 10 лет; итог не больше .25.
 tenure:{max:.03,months:120,cap:.25},
 // Доля предложений на ступень выше (если профессия ещё растёт).
 stepUp:.2,
 // Доли предложений «с причиной» работающему; остальное — та же профессия за те же часы.
 kinds:{hours:.05,city:.04,field:.05},
 // Меньше часов: за час больше на 5…15%.
 hourUp:[.05,.15],
 // Другая профессия: −15…+5% к нынешней.
 field:[.85,1.05],
 // Шанс месяца: прежние 2% × множитель по ступени нынешней работы (0 — без работы).
 base:.02,rate:[1,1,1,1.25,1.5],
 // Подтверждение: предложено меньше этой доли нынешней месячной.
 drop:.85,
 // Возраст.
 age:[18,67]
};
const offers297Base={inboundOffer,acceptJob16,startJob16,decisionItems24,
 vacancyBuild273:typeof vacancyBuild273==='function'?vacancyBuild273:null};
let offers297Pass=false;

function h297(key){return typeof h2752==='function'?h2752('297|'+key):0.5;}
function lerp297(a,t){return a[0]+(a[1]-a[0])*t;}
function isInbound297(a){return !!(a&&(a.vacancy?.inbound297||/^inbound-/.test(String(a.id||''))));}
function jobFrac297(j){
 const full=j?.fullHours28||40,h=Number.isFinite(s?.workHours)&&s.workHours>0?s.workHours:(j?.hours28??full);
 return {full,hours:h,f:Math.max(.05,h/full)};
}
// Нынешняя зарплата в год — в валюте страны героя (у работы она та же: startJob16 требует страну вакансии).
function curPay297(){const j=s?.job;if(!j||!Number.isFinite(j.salary))return null;const wc=j.workplace?.country||s.country;return wc===s.country?j.salary:localAmount16(j.salary,wc);}
// «Сейчас вы получаете» — то же, что «Моя работа» (employerBuild2732: j.salary/12), в валюте страны героя; карточка,
// подтверждение, «Ожидают ответа» и запись берут эту одну функцию.
function curMonth297(){const y=curPay297();return Number.isFinite(y)?y/12:null;}
function curText297(){return money(curMonth297())+'/мес. на руки';}
// Работа для расчёта вилки другой должности: без отметок нынешней (ступень, зарплата найма), иначе band27524Of
// посчитает её «своей» и поднимет верх до нынешней зарплаты найма.
function fakeJob297(j,profId,city,area){
 const f={...j,professionId:profId,workplace:{country:s.country,city,area}};
 for(const k of ['rank27524','rankSince27524','hireFull27524','legacy27524','v27524','over27524','company18','idx294'])delete f[k];
 return f;
}
// Своя профессия героя: алиас 290 («Видеооператор») — основная профессия (её вакансии есть на рынке).
function ownProf297(j){
 let p=j?.professionId?profession16(j.professionId):null;
 if(j&&!p)p=professions16.find(q=>q.title===(typeof jobTitle270==='function'?jobTitle270(j.title):j.title))||null;
 if(p&&typeof alias290!=='undefined'&&alias290[p.id]){const m=profession16(alias290[p.id]);if(m)p=m;}
 return p;
}
// Работа без профессии в игре (старое сохранение): направление по прежней карьере, если оно известно.
function legacyField297(j){
 const id=j?.careerId;if(!id)return null;
 return Object.keys(fields16).find(f=>(fields16[f].legacy||[]).includes(id))||null;
}

// Рынок другого просмотра: те же функции и обёртки, что у экрана вакансий (часы, работодатели, договоры, опыт),
// после — состояние path16 как было (вакансии и фильтры игрока не меняются).
function market297(field,format,country=s.country){
 const x=path16(),keep={...x};
 try{
  x.view={...(x.view||{}),country,field,format};
  x.marketKey=null;x.careerMarket45=null;x.marketVersion28=null;
  makeVacancies16();
  return (x.vacancies||[]).slice();
 }catch(e){console.error(e);return [];}
 finally{for(const k of Object.keys(x))if(!(k in keep))delete x[k];Object.assign(x,keep);}
}
// Вакансия своей профессии на ваши часы: первая, которая проходит требования. Учителю — его предмет (teacherVacancy26
// раздаёт предметы по хешу id). Требование опыта (careers45) у своей профессии — снято: вы на этой работе уже работаете.
function ownVacancy297(list,j,p,hours,city){
 const own=list.filter(v=>v&&v.profession===p.id&&!v.entry45&&!v.campus31);
 const order=[...own.filter(v=>(v.fraction28??1)===1),...own.filter(v=>(v.fraction28??1)!==1)];
 const fit=(t,waive)=>{
  const v={...t,city};
  if(j.subject26&&v.profession==='teacher'&&typeof teachingSubjects26!=='undefined'&&teachingSubjects26[j.subject26]){v.subject26=j.subject26;v.title=teachingSubjects26[j.subject26].title;}
  setHours297(v,hours);
  if(waive&&v.experience45)v.experience45=0;
  return v;
 };
 for(const waive of [false,true])for(const t of order){const v=fit(t,waive);if(eligible297(v))return v;}
 return null;
}
// Часы: та же должность на ваши часы (а не на ближайшую ставку из сетки).
function setHours297(v,hours){
 const full=v.fullHours28||40;
 v.hours28=Math.max(1,Math.round(hours));v.fullHours28=full;v.fraction28=v.hours28/full;
}
function setPay297(v,S){v.salary=Math.max(1,Math.round(S));v.salaryFull28=Math.round(v.salary/(v.fraction28||1));}
function employer297(v,key){
 const now=[s.job?.employer,s.job?.company18?.name].filter(Boolean);
 if(typeof employerFor271==='function')for(let k=0;k<6;k++){
  let n=null;try{n=employerFor271(v.country,v.city,v.profession,'o297|'+key+'|'+k);}catch(e){}
  if(n&&!now.includes(n)){v.employer=n;v.employer271=true;return;}
 }
 if(v.employer&&now.includes(v.employer))delete v.employer;
}
// Откуда предложение: бывший коллега или знакомый по профессии — по имени, иначе рекрутер или работодатель.
function source297(key,field){
 const x=path16(),co=s.job?s.job.company18?.id:null;
 const live=p=>p.alive&&p.country===s.country&&!(typeof archived27527==='function'&&archived27527(p));
 // Бывший коллега — круг работы не нынешнего места. Работа есть, а компании ещё нет — нынешний круг не отличить: без них.
 const former=s.job&&!co?[]:s.people.filter(p=>live(p)&&p.contexts48&&Object.keys(p.contexts48).some(k=>/^work:/.test(k)&&(!co||k!=='work:'+co)));
 const known=s.people.filter(p=>live(p)&&(p.role==='Друг'||p.role==='Знакомый')&&(p.inner?.trust??0)>=50);
 const list=[];
 if(former.length)list.push('colleague','colleague');
 if(known.length)list.push('friend');
 list.push('recruiter','recruiter');
 if((x.experience?.projects||[]).some(q=>q.field===field))list.push('work');
 const k=pickH2752(list,'297|src|'+key);
 if(k==='colleague'){const p=pickH2752(former,'297|who|'+key),f=p.gender==='f';return {key:k,text:(f?'Рекомендовала бывшая коллега — ':'Рекомендовал бывший коллега — ')+p.name,person:p.id};}
 if(k==='friend'){const p=pickH2752(known,'297|who|'+key),f=p.gender==='f';return {key:k,text:(f?'Рассказала о месте знакомая — ':'Рассказал о месте знакомый — ')+p.name,person:p.id};}
 if(k==='work')return {key:k,text:'Работодатель видел ваши работы'};
 return {key:'recruiter',text:'Рекрутер нашёл ваш профиль'};
}
function eligible297(v){try{return !jobEligibility16(v).why.length;}catch(e){return false;}}
function pct297(a,b){return b>0?Math.round((a/b-1)*100):0;}
function signed297(d){return d>0?'+'+d+'%':d<0?'−'+Math.abs(d)+'%':'0%';}

// Профессия без работы: последняя работа, диплом, учёба.
function idleProf297(){
 const x=path16(),out=[];
 for(const e of [...(x.experience?.employment||[])].reverse())if(e?.profession&&profession16(e.profession))out.push(e.profession);
 const order=['phd','master','bachelor','vocational','certificate'];
 const dips=[...(x.diplomas||[])].filter(d=>fields16[d.field]).sort((a,b)=>order.indexOf(a.level)-order.indexOf(b.level));
 const st=x.study&&prog16(x.study.program);
 return {profs:[...new Set(out)],fields:[...new Set([...dips.map(d=>d.field),...(st?[st.field]:[])])]};
}

// Предложение (вакансия) на тике: чистая сборка, без записи в s. null — предложить нечего.
function inboundBuild297(tick=s.clock.ticks){
 if(!s||s.dead)return null;
 const x=path16(),key=tick+'|'+(s.job?.professionId||'-');
 const j=s.job,cur=j?curPay297():null;
 // Работающему — только своя профессия (или «другая профессия» с пометкой); не вышло — предложения нет.
 if(j&&cur>0){
  let p=ownProf297(j);
  if(!p){const f=legacyField297(j);if(!f)return null;p={id:null,field:f,title:typeof jobTitle270==='function'?jobTitle270(j.title):String(j.title||'')};}
  return working297(j,p,cur,key);
 }
 return idle297(j,cur,key);
}
function working297(j,p,cur,key){
 const {full,hours,f}=jobFrac297(j),r0=Math.max(1,rank27524(j)),maxR=Math.min(4,maxRank27524[p.id]||4);
 if(!p.id)return field297(j,p,cur,key,hours,'near');
 const fmt=['hybrid','remote'].includes(j.format)&&(j.format!=='remote'||p.remote)?j.format:'near';
 const roll=h297('kind|'+key),K=offers297.kinds;
 let kind='same';
 if(roll<K.hours)kind='hours';
 else if(roll<K.hours+K.city)kind='city';
 else if(roll<K.hours+K.city+K.field)kind='field';
 if(kind==='hours'&&hours<full*.75-1e-9)kind='same';
 if(kind==='city'&&!((cities[s.country]||[]).filter(c=>c!==residenceCity()).length))kind='same';
 const tries=[...new Set([kind,'same','field'])];
 for(const k of tries){
  const o=k==='field'?field297(j,p,cur,key,hours,fmt):build297(j,p,cur,key,k,{full,hours,f,r0,maxR,fmt});
  if(o)return o;
 }
 return null;
}
function build297(j,p,cur,key,kind,{hours,f,r0,maxR,fmt}){
 const country=s.country;
 let city=residenceCity(),format=fmt;
 if(kind==='city'){const list=(cities[country]||[]).filter(c=>c!==residenceCity());city=pickH2752(list,'297|city|'+key);format='city';}
 const newHours=kind==='hours'?Math.max(1,hours-Math.round(((j.fullHours28||40))*.25)):hours;
 const v=ownVacancy297(market297(p.field,format,country),j,p,newHours,city);
 if(!v)return null;
 if(kind==='city'){v.area='center';v.format='city';}
 let R=r0;
 if(kind==='same'&&r0<maxR&&h297('up|'+key)<offers297.stepUp)R=r0+1;
 const months=Math.max(path16().experience?.jobs?.[p.id]||0,(j.tenure||0)*12);
 const T=offers297.tenure,u=Math.min(T.cap,lerp297(offers297.up[R-1],h297('u|'+key))+Math.min(T.max,months/T.months*T.max));
 const fake=fakeJob297(j,p.id,city,v.area);
 let S,reason='';
 const bandOf=r=>{try{return band27524Of(fake,Math.min(4,r),p);}catch(e){return null;}};
 if(kind==='hours'){
  const up=lerp297(offers297.hourUp,h297('hu|'+key));
  S=cur*newHours/hours*(1+up);
  reason='Меньше часов: '+newHours+' ч/нед. вместо '+Math.round(hours)+' — за час на '+Math.round(up*100)+'% больше';
 }else{
  let mult=1;
  if(kind==='city'){const a=wage27524(country,residenceCity()),b=wage27524(country,city);mult=a>0&&b>0?b/a:1;}
  S=cur*mult*(1+u);
  const same=bandOf(R),next=bandOf(R+1);
  // Вилки — уже по городу предложения (fake.workplace).
  if(same&&same.min>0)S=Math.max(S,Math.min(same.min,cur*mult*1.4));
  if(next&&next.max>0)S=Math.min(S,next.max);
  if(kind!=='city')S=Math.max(S,cur*(1+offers297.up[0][0]));
  if(kind==='city'&&S<cur)reason='Другой город — '+city+': зарплаты там ниже, чем в вашем городе; нужен переезд';
 }
 setPay297(v,S);
 if(R>baseRankOf27524(p))v.title=ladderTitle27524(fake,R);
 if(!eligible297(v))return null;
 return finish297(v,{kind:kind==='same'&&R>r0?'up':kind,reason,cur,rank:R,from:r0},key);
}
function field297(j,p,cur,key,hours,fmt){
 const rel=new Set([p.field,...(fields16[p.field]?.related||[])]);
 const order=[...rel];
 for(let i=0;i<order.length;i++){
  const fld=order[(i+Math.floor(h297('ff|'+key)*order.length))%order.length];
  const list=market297(fld,fmt==='remote'?'near':fmt).filter(v=>v.profession!==p.id&&!(typeof alias290!=='undefined'&&alias290[v.profession])&&!v.entry45&&!v.campus31&&(v.fraction28??1)===1);
  const seen=new Set(),cands=[];
  for(const t of list){if(seen.has(t.profession))continue;seen.add(t.profession);const v={...t,city:residenceCity()};setHours297(v,hours);if(eligible297(v))cands.push(v);}
  if(!cands.length)continue;
  const v={...pickH2752(cands,'297|fp|'+key)};
  const q=profession16(v.profession);
  let S=cur*lerp297(offers297.field,h297('fu|'+key));
  // Сумма — в вилке новой профессии на её начальной ступени (с вашими часами).
  let b=null;try{b=band27524Of(fakeJob297(j,q.id,v.city,v.area),baseRankOf27524(q),q);}catch(e){}
  if(b&&b.min>0&&b.max>=b.min)S=Math.min(Math.max(S,b.min),b.max);
  setPay297(v,S);
  const change='«'+q.title+'» вместо «'+p.title+'» — опыт в ней начнётся с нуля';
  const reason=v.salary<cur?'Другая профессия: '+change:'';
  return finish297(v,{kind:'field',reason,change,cur,rank:baseRankOf27524(q),from:p.id?rank27524(j):null},key);
 }
 return null;
}
function idle297(j,cur,key){
 const {profs,fields}=idleProf297(),cands=[];
 const tryList=(field,only)=>{
  const list=market297(field,'near').filter(v=>!v.entry45&&!v.campus31&&(!only||v.profession===only));
  // Самая полная ставка, которая подходит (студенту статус разрешает меньше).
  const by=new Map();
  for(const v of list.sort((a,b)=>(b.fraction28??1)-(a.fraction28??1)))if(!by.has(v.profession)&&eligible297(v))by.set(v.profession,v);
  return [...by.values()];
 };
 for(const id of profs){const q=profession16(id);if(q)cands.push(...tryList(q.field,id));if(cands.length)break;}
 if(!cands.length)for(const f of fields){cands.push(...tryList(f));if(cands.length)break;}
 let v=cands.length?{...pickH2752(cands,'297|ip|'+key)}:null,kind='idle';
 if(!v){
  // Нет ни работы, ни диплома, ни учёбы — как раньше: прежние фильтры вакансий игрока.
  const view=path16().view||{};
  const w=market297(view.field,view.format,view.country||s.country).find(v=>(typeof matchesCareer45!=='function'||matchesCareer45(v))&&eligible297(v));
  if(!w)return null;
  v={...w};kind='view';
 }
 return finish297(v,{kind,reason:'',cur:cur||null,rank:baseRankOf27524(profession16(v.profession)),from:null},key);
}
function finish297(v,o,key){
 v.id='vac-inbound297-'+key.replace(/\|/g,'-');
 employer297(v,key);
 const src=source297(key,profession16(v.profession)?.field);
 v.source=src.text;
 v.expires=s.clock.ticks+6;
 v.inbound297={kind:o.kind,reason:o.reason||'',change:o.change||'',cur:o.cur?Math.round(o.cur):null,pct:o.cur?pct297(v.salary,o.cur):null,rank:o.rank||1,from:o.from||null,src:src.key,person:src.person||null};
 return v;
}

// ---------- месяц ----------
inboundOffer=function(){
 const x=path16();
 if(s.age<offers297.age[0]||s.age>=offers297.age[1]||s.clock.ticks-(x.lastInbound??-999)<24)return;
 // Один бросок, как раньше; у ступени 3–4 порог чуть выше.
 const r=s.job?Math.max(1,rank27524(s.job)):0;
 if(!chance(offers297.base*(offers297.rate[r]||1)))return;
 x.lastInbound=s.clock.ticks;
 let v=null;try{v=inboundBuild297(s.clock.ticks);}catch(e){console.error(e);}
 if(!v)return;
 const e=jobEligibility16(v);if(e.why.length)return;
 x.jobApplications.push({id:id16('inbound'),vacancy:v,status:'interview',probability:e.probability,interviewRoll:Math.random(),expires:s.clock.ticks+6});
 const i=v.inbound297,now=s.job&&Number.isFinite(curMonth297())?' Сейчас — '+money(curMonth297())+'/мес.':'';
 log('Вас зовут на работу',/* 275.67: вместо «Редкий входящий контакт» */jobTitle270(v.title)+(v.employer?' · '+v.employer:'')+': '+lowerFirst297(v.source)+'. Предлагают '+money(localAmount16(v.salary,v.country)/12)+'/мес.'+now+(i.reason?' '+i.reason+'.':''),'Работа',true);
};
function lowerFirst297(t){t=String(t||'');return /^[А-ЯЁ][а-яё]/.test(t)?t.charAt(0).toLocaleLowerCase('ru')+t.slice(1):t;}

// ---------- карточка ----------
function shortWhy297(i){
 if(!i)return '';
 if(i.kind==='hours')return 'меньше часов';
 if(i.kind==='city')return 'другой город';
 if(i.kind==='field')return 'другая профессия';
 return '';
}
if(offers297Base.vacancyBuild273)vacancyBuild273=function(v,a,ctx){
 const card=offers297Base.vacancyBuild273.call(this,v,a,ctx);
 try{
  if(!card||!isInbound297(a))return card;
  const i=v.inbound297,stage=a?.status,rows=card.rows||(card.rows=[]);
  const add=[];
  if(s.job&&stage!=='employed'){
   add.push({label:'Сейчас вы получаете',value:curText297()});
   const got=rows.find(r=>r.label==='Получите'),m=localAmount16(v.salary,v.country)/12,d=pct297(m,curMonth297());
   const sw=(i?.reason||i?.kind==='field')&&d<0?shortWhy297(i):''; /* 275.67: без висящего « · », когда причины нет */
   if(got)got.note=(d===0?'столько же, сколько сейчас':(d>0?'+'+d+'% к нынешней':'на '+Math.abs(d)+'% меньше нынешней'))+(sw?' · '+sw:'');
  }
  if(v.source)add.push({label:'Откуда',value:v.source});
  if(i?.kind==='up')add.push({label:'Должность',value:'ступенью выше нынешней · '+rankName27524(i.rank,{professionId:v.profession})});
  // Смена профессии — пометка всегда (и выше, и ниже нынешней); остальные причины — когда сумма ниже.
  if(i?.kind==='field')add.push({label:'Другая профессия',value:i.change||String(i.reason||'').replace(/^Другая профессия: /,'')});
  else if(i?.reason)add.push({label:'Почему меньше',value:i.reason});
  const at=Math.max(0,rows.findIndex(r=>r.label==='Получите'));
  rows.splice(at,0,...add.filter(r=>r.label==='Сейчас вы получаете'));
  const after=rows.findIndex(r=>r.label==='Получите')+1;
  rows.splice(after,0,...add.filter(r=>r.label!=='Сейчас вы получаете'));
 }catch(e){console.error(e);}
 return card;
};

// ---------- подтверждение ----------
acceptJob16=function(id,...rest){
 const x=path16(),a=x.jobApplications.find(q=>q.id===id);
 try{
  if(!offers297Pass&&a&&a.status==='offered'&&a.expires>=s.clock.ticks&&isInbound297(a)&&s.job&&Number.isFinite(curMonth297())&&!jobEligibility16(a.vacancy).why.length){
   const now=curMonth297(),m=localAmount16(a.vacancy.salary,a.vacancy.country)/12;
   if(m<now*offers297.drop){
    const why=a.vacancy.inbound297?.reason;
    show('Принять предложение дешевле?','Сейчас вы получаете '+money(now)+'/мес. на руки, здесь — '+money(m)+'/мес. ('+signed297(pct297(m,now))+').'+(why?' '+why+'.':'')+' Прежняя работа закончится, когда вы выйдете на новую.',[
     {label:'Принять всё равно',fn:()=>{offers297Pass=true;try{acceptJob16(id,...rest);}finally{offers297Pass=false;}}},
     {label:'Вернуться к предложению',fn:()=>jobDetails16(id,true)}
    ]);
    return;
   }
  }
 }catch(e){console.error(e);}
 return offers297Base.acceptJob16.call(this,id,...rest);
};

// ---------- выход на работу: ступень предложения ----------
// Ступень на новую работу пишется, только если она выше начальной у этой профессии (или у прежней работы ступень
// была записана) и профессия та же: наём на начальную ступень, как в 275.24, — без часов ответственности.
function rankFor297(v,prev=s?.job){
 const i=v?.inbound297,R=i?.rank;
 if(!i||!(R>=1)||!['same','up','hours','city'].includes(i.kind))return 0;
 const base=baseRankOf27524(profession16(v.profession));
 return R>base||(prev&&Number.isFinite(prev.rank27524))?R:0;
}
startJob16=function(id,...args){
 const x=path16(),a=x.jobApplications.find(q=>q.id===id),v=a?.vacancy,R=rankFor297(v);
 if(a?.status==='accepted'&&R>1&&typeof gate276==='function'&&typeof week276==='function'){
  const dh=respHours27524(R);
  if(dh>0){
   const L=week276(),h=v.hours28??40,road=(commuteFor16(v)||0)*10/60*Math.min(1,h/40);
   const now=L.lines.filter(l=>l.key==='work'||l.key==='resp27524').reduce((n,l)=>n+l.hours,0);
   if(!gate276({label:'Работа · '+cleanTitle276(jobTitle270(v.title))+' · '+h+' ч + '+dh+' ч ответственности',hours:h+road+dh-now,area:'work',skip:{work:true},
    blocked:()=>typeof jobBlocked276==='function'&&jobBlocked276(id),go:()=>startJob16(id,...args)}))return false;
  }
 }
 const before=s.job,out=offers297Base.startJob16.call(this,id,...args);
 try{
  if(s.job&&s.job!==before&&a?.status==='employed'&&v?.inbound297){
   if(R>=1)s.job.rank27524=R;
   s.job.inbound297=1;
  }
 }catch(e){console.error(e);}
 return out;
};

// ---------- «Ожидают ответа» ----------
decisionItems24=function(...args){
 const items=offers297Base.decisionItems24.apply(this,args);
 try{
  for(const it of items||[]){
   if(it?.ref?.kind!=='job'||!isInbound297(it.q))continue;
   const v=it.q.vacancy,i=v.inbound297;
   let t='предлагают сами';
   if(s.job&&Number.isFinite(curMonth297())){const d=pct297(localAmount16(v.salary,v.country)/12,curMonth297());const sw=(i?.reason||i?.kind==='field')&&d<0?shortWhy297(i):'';t+=' · '+signed297(d)+(sw?' · '+sw:'');}
   it.note=(it.note?it.note+' · ':'')+t;
  }
 }catch(e){console.error(e);}
 return items;
};
