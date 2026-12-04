'use strict';
// 299: «Поиск работы и шансы» (просьбы 71, 79 — часть «поиск»; решения владелицы 04.12, пункт 104; план
// docs/plans/jobs/plan-0212.md, раздел 3.1 A–D). Числа и слова — jobs299-data.js.
//
// A. Рынок по стране. jobEligibility16 по-прежнему — «насколько вы подходите» (fit: навык, опыт, диплом, конкуренция);
//    шанс отклика считает odds299: резюме = база страны × (fit / 0,6) × перерыв × возраст × «устали искать» ×
//    короткие работы × рекомендация (×2), собеседование = 0,2 + 0,35 × fit. База страны подобрана так, чтобы у fit 0,6
//    половина безработных находила работу за seek месяцев (us 2,5 … za 18; × jobs299Cfg.mult) — с учётом того, что
//    перерыв и усталость растут с поиском. Отклик хранит свои числа (a.v299, a.pr299, a.pi299; a.probability — шанс
//    резюме): бросок — прежний a.roll / a.interviewRoll (Math.random при отклике, как было), отклики до 299 доигрывают
//    прежние числа. Карточка вакансии и список берут шанс из тех же чисел. Фоновый поиск — раз в 2 мес. до 3 откликов,
//    руками — не больше 3 живых откликов сразу.
// B. След неудачи (s.search299): отказ после собеседования — настроение −1 (черты: невозмутимый ×0,5 … тревожный ×1,5),
//    каждые 3 отказа подряд за 4 мес. — «устали искать» +1 (до 6, −4% к резюме за пункт) и −1 настроения; месяц без
//    поиска — −2, предложение и выход на работу — снимают. Перерыв в работе после 3 мес. — −3% в месяц (до −45%),
//    короткие работы за 3 года — −3% каждая (до −9%), возраст после 45 — −2% в год (до −40%). Причина отказа после
//    собеседования — к записи (по зерну, из того, чего не хватило).
// C. Повышения: место выше открывается в году с шансом promo страны × размер организации × ступень (h2752 по
//    компании и году); нет места — «Пока нет места выше» и в разговоре, и в инициативе руководителя. Прибавка в
//    разговоре — +8% (часть — +5%) в пределах вилки; руководитель сам предлагает прибавку не каждый год (+3…6%):
//    индексацию даёт инфляция 294. Отказ в разговоре — руководитель −3, настроение −2; две неудачи за 18 мес. —
//    входящие предложения 297 чаще (×1,5) полгода.
// D. Поступление (бакалавриат, магистратура, аспирантура): доля принятых страны — от обычных программ к самым
//    конкурсным по отбору вуза, × оценки и подготовка; язык — только условие. Отказ — настроение −3 (kr, cn, jp: −6,
//    экзамен раз в год), к записи — «≈ N человек на место». В странах пересдачи (uni.retry: kr jp cn tr in eg br za) —
//    кнопка «Год подготовки» в карточке программы: 12 мес. по 6 ч/нед., оплата сразу; потом 24 мес. +8 к оценкам в заявке.
//    Стипендия: где решает экзамен — +0,1 при оценках от 85. Заявки до 299 — с прежним шансом.
// E. Кастинг и творческие заявки (creativeCheck47): база 0,10 + навык × 0,003 + качество × 0,002 + работы × 0,02 −
//    насыщенность рынка страны; отказ — настроение −1. Заявки до 299 — с прежним шансом.
// Плюс из 297: «Принять оффер» и «Выйти на работу» по своему отклику, если там меньше 85% нынешней месячной
// (curMonth297), — через окно-подтверждение.
// Не тронуто: случайные броски заявок (Math.random при подаче), деньги и прогноз (поиск ничего не списывает; «Год
// подготовки» — разово при нажатии), смертность, привычки, вилка 275.24, E0020, входящие 297 (кроме частоты после
// двух неудач). Новый код случайных чисел игры не тратит (h2752).

// ---------- чистые функции (работают и в стенде tools/jobs_bench.js, без игры) ----------
function clamp299(v,a,b){return Math.max(a,Math.min(b,v));}
let jobsAvg299=null;
function jobsRow299(cc){
 if(jobs299[cc])return jobs299[cc];
 if(!jobsAvg299){
  const rows=Object.values(jobs299),n=rows.length,avg=f=>rows.reduce((t,r)=>t+f(r),0)/n;
  const pair=f=>[avg(r=>f(r)[0]),avg(r=>f(r)[1])];
  jobsAvg299={seek:[avg(r=>r.seek[0]),'Н'],apps:pair(r=>r.apps),net:pair(r=>r.net),promo:pair(r=>r.promo),raise:pair(r=>r.raise),
   surv:[0,1,2].map(i=>avg(r=>r.surv[i])),uni:{broad:avg(r=>r.uni.broad),top:avg(r=>r.uni.top),exam:false,retry:false},pt:avg(r=>r.pt),
   flex:{right:'none',since:0,size:0,ans:1,ok:avg(r=>r.flex.ok)},hunt:avg(r=>r.hunt),avg299:true};
 }
 return jobsAvg299;
}
function seek299(cc){return Math.max(.5,jobsRow299(cc).seek[0]*(Number.isFinite(jobs299Cfg.mult)&&jobs299Cfg.mult>0?jobs299Cfg.mult:1));}
function piOf299(fit){const P=jobs299Cfg.pi;return clamp299(P.a+P.b*(Number.isFinite(fit)?fit:jobs299Cfg.fitRef),P.lo,P.hi);}
function gapF299(m){const G=jobs299Cfg.gap;return m<=G.free?1:1-Math.min(G.max,(m-G.free)*G.per);}
function ageF299(age){const A=jobs299Cfg.age;return !(age>A.from)?1:1-Math.min(A.max,(age-A.from)*A.per);}
function burnF299(b){const B=jobs299Cfg.burn;return 1-B.step*clamp299(b||0,0,B.max);}
function shortF299(n){const S=jobs299Cfg.short;return 1-Math.min(S.max,(n||0)*S.per);}
// Месяц, к которому половина ищущих нашла работу: F[c] — доля нашедших к концу цикла c (месяц cycle·(c+1)); между
// концами циклов — по прямой (предложение приходит в конце цикла, «месяц» внутри — для сравнения со страной).
function halfMonth299(F,cycle=jobs299Cfg.cycle){
 let m0=0,f0=0;
 const lag=jobs299Cfg.lag||0;
 for(let c=0;c<F.length;c++){const m=cycle*(c+1)+lag,f=F[c];if(f>=.5)return m0+(m-m0)*(.5-f0)/Math.max(1e-9,f-f0);m0=m;f0=f;}
 return Infinity;
}
// Модель стенда для подбора базы: безработный (перерыв с первого отклика), 30 лет, fit 0,6, без рекомендации, в цикле —
// k откликов; к циклу c «устали искать» = ⌊c·k/per⌋ (почти всё — отказы).
function searchCurve299(pApp,{cycles=240,gap=true,burn=true,inbound=true}={}){
 const C=jobs299Cfg,F=[],piRef=piOf299(C.fitRef),cap=C.pr.hi*piRef;let S=1;
 for(let c=0;c<cycles;c++){
  const m=Math.max(C.floor??0,(burn?burnF299(Math.floor(c*C.k/C.burn.per)):1)*(gap?gapF299(C.cycle*c+(C.lag||0)):1));
  const q=Math.min(cap,pApp*m);S*=Math.pow(1-q,C.k)*(inbound?Math.pow(1-(C.inbound||0),C.cycle):1);F.push(1-S);
 }
 return F;
}
const base299Memo={};
// База страны: шанс одного отклика (резюме × собеседование) у fit 0,6 без поправок, при котором половина находит
// работу за seek месяцев. Резюме страны = база / собеседование(0,6).
function base299(cc){
 const seek=seek299(cc),key=cc+'|'+seek;
 if(base299Memo[key])return base299Memo[key];
 const C=jobs299Cfg,piRef=piOf299(C.fitRef);let lo=1e-5,hi=C.pr.hi*piRef;
 for(let i=0;i<60;i++){const mid=(lo+hi)/2;if(halfMonth299(searchCurve299(mid))>seek)lo=mid;else hi=mid;}
 const pApp=(lo+hi)/2;
 return base299Memo[key]={seek,pApp,pr:pApp/piRef,pi:piRef};
}
// Шанс отклика: fit — jobEligibility16().probability; ctx {gap, age, burn, short, ref}.
function odds299(cc,fit,ctx={}){
 const C=jobs299Cfg,b=base299(cc),f=Number.isFinite(fit)?fit:C.fitRef;
 const parts={gap:gapF299(ctx.gap||0),age:ageF299(ctx.age),burn:burnF299(ctx.burn),short:shortF299(ctx.short),ref:ctx.ref?C.ref:1};
 const mul=Math.max(C.floor??0,parts.gap*parts.burn*parts.short)*parts.age*parts.ref;
 const resume=clamp299(b.pr*(f/C.fitRef)*mul,C.pr.lo,C.pr.hi),interview=piOf299(f);
 return {fit:f,resume,interview,total:resume*interview,mul,parts,seek:b.seek};
}
// Поступление: доля принятых по стране и отбору × оценки и подготовка.
function admit299(cc,level,sel,grades,prep,medicine=false){
 const U=jobs299Cfg.uni,u=jobsRow299(cc).uni,top=Math.min(u.broad,Math.max(u.top,U.topFloor[level]||0));
 const t=clamp299(((sel||0)-(U.levelAdd[level]||0)-U.sel[0])/U.sel[1],0,1);
 const base=u.broad-(u.broad-top)*Math.pow(t,U.pow);
 const fit=clamp299(.55+((grades??50)-40)/80+((prep??50)-40)/400,U.fit[0],U.fit[1]);
 return {base,fit,p:clamp299(base*fit,U.lo,U.hi)};
}
// Место выше в году: шанс по стране, размеру организации, ступени и результатам.
function slotChance299(cc,size,rank,perf){
 const S=jobs299Cfg.slot,r=jobsRow299(cc).promo,mid=(r[0]+r[1])/2;
 return clamp299(mid*(S.scale??1)*(S.size[size]??1)*(S.rank[clamp299(rank||1,1,4)]??1)*((perf||0)>=S.perf?S.boost:1),0,1);
}
// Кастинг и творческая заявка.
function cast299(cc,skill,quality,count){
 const K=jobs299Cfg.cast,h=jobsRow299(cc).hunt;
 return clamp299(K.base+(skill||0)*K.skill+(quality||0)*K.quality+Math.min(K.maxWorks,count||0)*K.works-(1-Math.min(1,h))*K.sat,K.lo,K.hi);
}

// ---------- игра ----------
// Без игры (стенд tools/jobs_bench.js) ниже ничего не оборачивается: jobs299On ложно.
const jobs299On=typeof jobEligibility16==='function'&&typeof path16==='function'&&typeof finishTask==='function';
const jobs299Base=!jobs299On?{}:{applyJob16,finishTask,autonomousMonth,acceptJob16,startJob16,admission16,apply16,scholarship16,
 careerChance18:typeof careerChance18==='function'?careerChance18:null,careerOffer18:typeof careerOffer18==='function'?careerOffer18:null,
 careerIncident18:typeof careerIncident18==='function'?careerIncident18:null,finishNegotiation18:typeof finishNegotiation18==='function'?finishNegotiation18:null,
 inboundOffer:typeof inboundOffer==='function'?inboundOffer:null,
 vacancyBuild273:typeof vacancyBuild273==='function'?vacancyBuild273:null,vacFit2732:typeof vacFit2732==='function'?vacFit2732:null,
 searchBlock2732:typeof searchBlock2732==='function'?searchBlock2732:null,jobDetailData20:typeof jobDetailData20==='function'?jobDetailData20:null,raiseWhy2732:typeof raiseWhy2732==='function'?raiseWhy2732:null,
 programDetails16:typeof programDetails16==='function'?programDetails16:null,creativeCheck47:typeof creativeCheck47==='function'?creativeCheck47:null};
function h299(key){return typeof h2752==='function'?h2752('299|'+key):.5;}
const live299=['submitted','interview','interviewing'];
let bg299=false;
function search299(){return s.search299??={burn:0,streak:0,rejects:[],v:1};}
function addMood299(d){if(d&&Number.isFinite(s.mood))s.mood=clamp(s.mood+d);}
// Черты 277.2: насколько тяжело даются отказы.
if(typeof traitKeys2772!=='undefined'&&typeof traitFx2772!=='undefined'){
 traitKeys2772['search.rejection']={type:'mul'};
 for(const [id,v] of [['trait-22',.5],['trait-25',.75],['trait-21',1.5],['trait-26',1.25],['trait-23',1.25]])(traitFx2772[id]??={})['search.rejection']=v;
}
function moodMul299(){try{if(typeof trait2772==='function'&&(typeof traitsOn2772!=='function'||traitsOn2772()))return trait2772(s,'search.rejection');}catch(e){}return 1;}

// Перерыв в работе: месяцев от последней работы после 18 лет (подростковые подработки не в счёт); своё дело и
// регулярные гонорары — работа; учёба идёт — перерыва нет; кто ни разу не работал — от конца учёбы или от 18 лет.
function heroAgeAt299(tick){return (s.age||0)-(s.clock.ticks-tick)/12;}
function irrWork299(){try{const r=s.pension283?.irr?.rate,W=c().wage/12;return Number.isFinite(r)&&Number.isFinite(W)&&W>0&&r>=W*.2;}catch(e){return false;}}
function gapMonths299(x=path16()){
 if(s.job||x.study&&x.study.status!=='withdrawn')return 0;
 try{if(typeof owner283==='function'&&owner283())return 0;}catch(e){}
 if(irrWork299())return 0;
 const T=s.clock.ticks,adult=T-Math.max(0,(s.age||0)-18)*12;
 const ends=(x.experience?.employment||[]).map(q=>q?.end).filter(e=>Number.isFinite(e)&&heroAgeAt299(e)>=18);
 const study=[...(x.educationHistory||[]).map(q=>q?.ended),...(x.diplomas||[]).map(d=>Number.isFinite(d?.tick)?d.tick:Number.isFinite(d?.year)?T-(s.year-d.year)*12:null)].filter(Number.isFinite);
 const from=ends.length?Math.max(...ends,...study):Math.max(adult,...study);
 return Math.max(0,T-from);
}
// Короткие работы: длина — months299 (ставит jobSeen299 по месяцам в компании) или months прежних записей, если они
// больше нуля (startJob16 пишет tenure × 12, а tenure растёт раз в год: 0 — «неизвестно», а не «ноль месяцев»).
function jobLen299(q){return Number.isFinite(q?.months299)?q.months299:Number.isFinite(q?.months)&&q.months>0?q.months:null;}
function shortJobs299(x=path16()){
 const S=jobs299Cfg.short,t=s.clock.ticks;
 return (x.experience?.employment||[]).filter(q=>{const m=jobLen299(q);return q&&Number.isFinite(q.end)&&m!=null&&m<S.months&&!['salary','promotion','transfer','training'].includes(q.type)&&t-q.end<=S.years*12;}).length;
}
// Сколько месяцев шла работа, которая только что кончилась: снимок нынешней работы (название и месяцы в компании) —
// в ходе месяца и при выходе на новую; записи об уходе с тем же названием получают months299. Отрисовка не пишет.
function jobSeen299(){
 const x=path16(),L=s.jobSeen299,T=s.clock.ticks;
 if(L)for(const q of x.experience?.employment||[])if(q&&q.months299==null&&Number.isFinite(q.end)&&q.end>=L.tick-1&&q.end<=T&&q.title===L.title&&!['salary','promotion','transfer','training'].includes(q.type))q.months299=Math.max(0,L.months+(q.end-L.tick));
 if(s.job){const c=s.job.company18,m=Number.isFinite(c?.months)?c.months:Math.round((s.job.tenure||0)*12);s.jobSeen299={title:s.job.title,months:m,tick:T};}
 else delete s.jobSeen299;
}
function ctx299(v){
 let ref=false;try{ref=!!(typeof referralPerson==='function'&&referralPerson()&&v.country===s.country);}catch(e){}
 return {gap:gapMonths299(),age:s.age,burn:s.search299?.burn||0,short:shortJobs299(),ref};
}
// Шанс вакансии для героя сейчас (без отклика) — то, что запишется в отклик при подаче.
function vacOdds299(v,fit){
 if(!Number.isFinite(fit))fit=jobs299Base.jobEligibility16?jobs299Base.jobEligibility16(v).probability:jobEligibility16(v).probability;
 return odds299(v.country||s.country,fit,ctx299(v));
}
if(jobs299On)jobs299Base.jobEligibility16=jobEligibility16;
// Числа отклика: новый — свои; до 299 — прежние (резюме = probability, собеседование = min(0,95, probability + 0,15)).
function appOdds299(a){
 if(a?.v299)return {resume:a.pr299,interview:a.pi299,total:a.pr299*a.pi299};
 const p=a?.probability??0;return {resume:p,interview:Math.min(.95,p+.15),total:p*Math.min(.95,p+.15)};
}
function liveCount299(x=path16()){return (x.jobApplications||[]).filter(a=>live299.includes(a.status)&&!/^inbound-|^legacy-offer/.test(String(a.id||''))).length;}
// Три живых отклика руками: если среди них приглашения без ответа — сначала ответить на них.
function limit299(x=path16()){
 const inv=(x.jobApplications||[]).filter(a=>a.status==='interview'&&!/^inbound-|^legacy-offer/.test(String(a.id||''))).length;
 return inv?{text:jobs299Texts.limitInv,when:jobs299Texts.limitInvWhen}:{text:jobs299Texts.limit,when:jobs299Texts.limitWhen};
}
// Почему шанс такой — словами, только то, что его режет.
function oddsWhy299(o){
 const out=[],p=o.parts,pc=x=>Math.round((1-x)*100);
 if(p.gap<1)out.push('перерыв в работе −'+pc(p.gap)+'%');
 if(p.burn<1)out.push('вы устали искать −'+pc(p.burn)+'%');
 if(p.short<1)out.push('короткие работы −'+pc(p.short)+'%');
 if(p.age<1)out.push('возраст −'+pc(p.age)+'%');
 return out;
}
function marketText299(cc){
 const m=Math.round(seek299(cc)*2)/2;
 /* 275.67: словом, без «мес.» — за ним шла точка фразы («мес..») */
 const w=m%1?'месяца':(m%10===1&&m%100!==11?'месяц':m%10>=2&&m%10<=4&&(m%100<10||m%100>=20)?'месяца':'месяцев');
 return (typeof inCountry27536==='function'?inCountry27536(cc):'в стране')+' работу обычно ищут '+String(m).replace('.',',')+' '+w;
}
// Временная подмена: шанс резюме вместо «подходите» и собеседование по этой вакансии — на один вызов отрисовки.
function withOdds299(v,a,fn){
 const je=jobEligibility16,ic=typeof interviewChance273==='function'?interviewChance273:null;
 let o=null;
 try{
  if(a)o=appOdds299(a);
  jobEligibility16=function(q,...rest){
   const r=je.call(this,q,...rest);
   if(!r||q!==v&&q?.id!==v?.id||a)return r;
   const n=vacOdds299(q,r.probability);o=n;
   return {...r,probability:n.resume,factors299:r.factors,factors:unpoint299(r.factors)+', '+marketText299(q.country||s.country)};
  };
  if(ic)interviewChance273=function(p){return o?o.interview:ic(p);};
  if(!a){try{o=vacOdds299(v);}catch(e){}}
  return fn(o);
 }finally{jobEligibility16=je;if(ic)interviewChance273=ic;}
}

// ---------- отклик ----------
if(jobs299On)applyJob16=function(id,...rest){
 const x=path16(),v=(x.vacancies||[]).find(q=>q.id===id);
 if(v&&liveCount299(x)>=jobs299Cfg.k&&!bg299){const L=limit299(x);return toast(L.text+' — '+L.when+'.');}
 // Повторный отклик на ту же профессию в стране — через cycle месяцев (раньше 3): тот же срок у фонового поиска.
 const key=v?'job-'+v.profession+'-'+v.country:null;
 if(key&&s.clock.ticks<(x.retry[key]||0)&&!jobEligibility16(v).why.length)return toast('Повторный отклик на эту профессию в стране — '+(typeof sinceMonth273==='function'?sinceMonth273(x.retry[key]):'позже')+'.');
 const before=new Set((x.jobApplications||[]).map(a=>a.id));
 const out=jobs299Base.applyJob16.call(this,id,...rest);
 try{
  const a=(x.jobApplications||[]).find(q=>!before.has(q.id)&&q.status==='submitted');
  if(a&&!a.v299){
   const o=vacOdds299(a.vacancy,a.probability);
   Object.assign(a,{v299:1,fit299:a.probability,pr299:o.resume,pi299:o.interview,probability:o.resume,why299:oddsWhy299(o)});
   if(key&&x.retry[key]>s.clock.ticks)x.retry[key]=s.clock.ticks+jobs299Cfg.cycle;
  }
 }catch(e){console.error(e);}
 return out;
};

// ---------- итоги отклика и собеседования; поступление; кастинг ----------
function reason299(a){
 const T=jobs299Texts.why,x=path16(),p=profession16(a.vacancy?.profession);let list=T.other;
 try{
  const rel=(x.experience.fields[p.field]||0),skill=x.experience.skills[p.field]||s.skill;
  if(rel<12)list=T.exp;else if(skill<(a.vacancy.minSkill23??p.minSkill)+10)list=T.skill;
 }catch(e){}
 return list[Math.floor(h299('why|'+a.id)*list.length)%list.length];
}
function reject299(a,interview){
 const st=search299(),B=jobs299Cfg.burn,t=s.clock.ticks;
 st.rejects=[...(st.rejects||[]).filter(k=>t-k<B.window),t].slice(-12);
 /* 275.67: серия отказов — только без работы и не копится, когда выгорание уже на максимуме */
 if(!s.job&&(st.burn||0)<B.max)st.streak=(st.streak||0)+1;else st.streak=0;st.last=t;
 const k=moodMul299();
 if(interview)addMood299(jobs299Cfg.mood.interview*k);
 if(!s.job&&st.streak>=B.per&&st.rejects.length>=B.per&&(st.burn||0)<B.max){
  st.streak=0;st.burn=(st.burn||0)+1;addMood299(jobs299Cfg.mood.burn*k);
  if(st.burn===3&&!st.told3){const n=s.log?.[0];log(jobs299Texts.tiredLog,jobs299Texts.tiredLogText,'Работа');if(s.log?.[0]!==n)st.told3=t;}
 }
}
function clearBurn299(){const st=s.search299;if(st){st.burn=0;st.streak=0;st.rejects=[];delete st.told3;}}
if(jobs299On)finishTask=function(t,...rest){
 if(t?.kind==='prep299'){
  if(['cancelled','paused','completed'].includes(t.state))return;
  const x=path16();x.prep299={field:t.field299,country:t.country299,until:s.clock.ticks+jobs299Cfg.prep.keep};
  if(typeof archiveTask05==='function')archiveTask05(t,'completed');else t.state='completed';
  log(jobs299Texts.prepDone,(fields16[t.field299]?.name||'Направление')+': к следующей заявке вы готовы лучше — оценки в заявке +'+jobs299Cfg.prep.bonus+' на два года.','Образование');
  return;
 }
 const x=t?.kind&&/^(pathJob|pathInterview|pathAdmission|creativeReview47)$/.test(t.kind)?path16():null;
 const a=t?.kind==='pathJob'||t?.kind==='pathInterview'?x.jobApplications.find(q=>q.id===t.application):t?.kind==='pathAdmission'?x.applications.find(q=>q.id===t.application):
  t?.kind==='creativeReview47'&&typeof creative47==='function'?creative47().applications.find(q=>q.id===t.application47):null;
 const st0=a?.status,n0=s.log?.[0],swap=t?.kind==='pathInterview'&&a?.v299&&st0==='interviewing';
 if(swap)a.probability=a.pi299-.15;
 let out;
 try{out=jobs299Base.finishTask.call(this,t,...rest);}finally{if(swap)a.probability=a.pr299;}
 try{
  if(a&&a.status!==st0){
   const fresh=s.log?.[0]!==n0?s.log[0]:null;
   if(t.kind==='pathJob'&&a.v299&&a.status==='rejected')reject299(a,false);
   if(t.kind==='pathInterview'&&a.v299){
    if(a.status==='rejected'){reject299(a,true);const why=reason299(a);a.reason299=why;if(fresh&&fresh.title==='Отказ после собеседования')fresh.text=(fresh.text||'').replace(/\.?$/,'. ')+why;}
    else if(a.status==='offered')clearBurn299();
   }
   if(t.kind==='pathAdmission'&&a.v299&&a.status==='rejected'){
    const U=jobs299Cfg.uniMood,cc=a.cc299,once=U.onceCc.includes(cc);
    addMood299((once?U.once:U.base)*moodMul299());
    if(fresh&&fresh.title==='Отказ в поступлении'){
     const n=a.base299>0?Math.max(1,Math.round(1/a.base299)):0;
     fresh.text=(fresh.text||'').replace(/\.?\s*Результат в разделе заявок\.?$/,'.')+(n>1?' Конкурс — около '+n+' человек на место.':'')+(once?' '+jobs299Texts.uniOnce:'')+' Результат в разделе заявок.';
    }
   }
   if(t.kind==='creativeReview47'&&a.v299&&a.status==='rejected')addMood299(jobs299Cfg.cast.mood*moodMul299());
  }
 }catch(e){console.error(e);}
 return out;
};

// ---------- фоновый поиск: раз в cycle мес. до k откликов ----------
// Живые отклики фонового поиска: приглашение, на которое вы не ответили («interview»), место не держит — оно в
// «Ожидают ответа», а поиск идёт дальше.
function bgLive299(x=path16()){return (x.jobApplications||[]).filter(a=>['submitted','interviewing'].includes(a.status)&&!/^inbound-|^legacy-offer/.test(String(a.id||''))).length;}
// Похожая вакансия другой компании: в рынке направления каждая профессия встречается один раз, и в узком направлении
// (инженер, врач с допуском) отдельных вакансий на три отклика не хватало — поиск шёл в полтора раза дольше. Копия
// той же вакансии у другого работодателя (имя — employerFor271 по зерну), только для отклика: в список вакансий не
// попадает.
function twinVacancy299(v,n,used=new Set()){
 let name=null;
 const field=typeof profession16==='function'?profession16(v.profession)?.field:null;
 // Организации той же сферы города (реестр 271); выбор — по зерну (h2752), без повторов в пачке.
 let list=[];try{const r=typeof orgRoster271==='function'?orgRoster271(v.country,v.city):null;if(r){list=(r.byField[field]||[]).map(e=>e.name);/* 275.67: без «любой сферы» — «Няня в семье» в «Торговом доме»; в городе нет другой организации той же сферы — та же сфера в других городах страны (названия по типу 271), иначе прежний работодатель */if(list.filter(x=>x!==v.employer&&!used.has(x)).length<1&&typeof cities!=='undefined')for(const c of cities[v.country]||[]){if(c===v.city)continue;const r2=orgRoster271(v.country,c);for(const e of r2?.byField?.[field]||[])list.push(e.name);}}}catch(e){}
 const free=[...new Set(list)].filter(x=>x&&x!==v.employer&&!used.has(x));
 if(free.length)name=free[Math.floor(h299('twin|'+v.profession+'|'+s.clock.ticks+'|'+n)*free.length)%free.length];
 return {...v,id:v.id+'-t299-'+s.clock.ticks+'-'+n,employer:name||v.employer,employer271:!!name||v.employer271,source:v.source||'Опубликована работодателем',twin299:1};
}
if(jobs299On)backgroundJobSearch78=function(){
 const x=path16(),C=jobs299Cfg;
 if(!x.search||s.age<16||s.age>=67||s.dead||capacity()<=totalHours()||s.clock.ticks-(x.lastSearch??-99)<C.cycle||
    x.jobApplications.some(a=>['offered','accepted'].includes(a.status)))return;
 let slots=C.k-bgLive299(x);if(slots<=0)return;
 x.lastSearch=s.clock.ticks;
 const {view,marketKey,vacancies,careerMarket45,marketVersion28}=x;
 x.view={...(x.searchView78||view)};
 const sameMarket=marketKey===[x.view.country,x.view.field,x.view.format,Math.floor(s.clock.ticks/3)].join('|');
 if(!sameMarket)x.marketKey=x.careerMarket45=x.marketVersion28=null;
 const sent=[],hours=typeof jobSteps273!=='undefined'?jobSteps273.resume.hours:2;
 try{
  makeVacancies16();
  bg299=true;
  const ok=v=>(v.profession!==s.job?.professionId||v.country!==s.country)&&matchesCareer45(v)&&!jobEligibility16(v).why.length;
  const pool=x.vacancies.filter(ok);
  let n=0;
  while(slots>0&&capacity()-totalHours()>=hours){
   let vacancy=x.vacancies.find(v=>ok(v)&&s.clock.ticks>=(x.retry['job-'+v.profession+'-'+v.country]||0)),twin=null;
   if(!vacancy){
    const src=pool[n%Math.max(1,pool.length)];if(!src)break;
    twin=twinVacancy299(src,n,new Set(sent.map(q=>q.employer)));x.vacancies.push(twin);vacancy=twin;
   }
   n++;
   const k0=x.jobApplications.length,key='job-'+vacancy.profession+'-'+vacancy.country,keep=x.retry[key];
   if(twin)delete x.retry[key];
   const ids=new Set(x.vacancies.map(q=>q.id)),rv=replaceVacancy23;
   // Копия — не вакансия рынка: замену ей не ставим (и случайных чисел на неё не тратим), саму — убираем.
   if(twin)replaceVacancy23=function(){};
   try{applyJob16(vacancy.id);}finally{if(twin)replaceVacancy23=rv;}
   if(twin){
    x.vacancies=x.vacancies.filter(q=>q.id!==twin.id&&ids.has(q.id));
    x.retry[key]=Math.max(keep||0,x.retry[key]||0);
   }
   if(x.jobApplications.length===k0)break;
   sent.push(vacancy);slots--;
  }
 }finally{
  bg299=false;
  x.view=view;x.marketKey=marketKey;
  if(!sameMarket){x.vacancies=vacancies;x.careerMarket45=careerMarket45;x.marketVersion28=marketVersion28;}
 }
 if(sent.length)log('Отклик в фоновом поиске',sent.map(v=>v.title+' · '+(v.employer?v.employer+' · ':'')+v.city).join('; '),'Работа');
};
if(jobs299Base.searchBlock2732)searchBlock2732=function(...args){
 let html=jobs299Base.searchBlock2732.apply(this,args);
 try{
  const x=path16(),C=jobs299Cfg;
  if(x.search){
   const live=bgLive299(x),offer=x.jobApplications.some(a=>['offered','accepted'].includes(a.status)),inv=x.jobApplications.filter(a=>a.status==='interview').length;
   const state=s.age<16?'начнёт откликаться с 16 лет':s.age>=67?'не идёт: после 67 лет фоновый поиск не откликается':
    offer?'ждёт, пока вы ответите на предложение':live>=C.k?'ждёт: '+C.k+' отклика уже в работе':capacity()<=totalHours()?'стоит: в неделе нет свободных часов':
    'следующая проверка '+inMonth273(Math.max(s.clock.ticks+1,(x.lastSearch??-99)+C.cycle))+(inv?'; ждут ответа приглашения на собеседование: '+inv:'');
   html=html.replace(/(<b>Фоновый поиск: включён<\/b>) · [^<]*(<br>)/,'$1 · '+esc(state)+'$2');
  }
  html=html.replace('Раз в три месяца откликается на первую подходящую вакансию, пока нет других откликов.','Раз в два месяца откликается на подходящие вакансии — до трёх откликов сразу.');
 }catch(e){console.error(e);}
 return html;
};

// ---------- карточка вакансии и список ----------
if(jobs299Base.vacancyBuild273)vacancyBuild273=function(v,a,ctx,...rest){
 return withOdds299(v,a,o=>{
  const card=jobs299Base.vacancyBuild273.call(this,v,a,ctx,...rest);
  try{
   if(!a&&card){
    if(liveCount299()>=jobs299Cfg.k)card.need.push(limit299());
    const why=o?oddsWhy299(o):[];
    if(why.length)card.more.push({title:'Что мешает',text:cap273(why.join(', '))+'.'+(o.parts.burn<1?' '+jobs299Texts.tired:'')});
    if(o&&o.parts.ref>1)card.more.push({title:'Помогает',text:jobs299Texts.helpsRef});
    portfolioBlock299(card,v,ctx,o);
   }else if(a?.v299&&a.why299?.length)card.more.push({title:'Что мешало',text:cap273(a.why299.join(', '))+'.'});
   if(a?.reason299&&a.status==='rejected')card.more.push({title:'Почему отказали',text:a.reason299});
  }catch(e){console.error(e);}
  return card;
 });
};
// «Как поднять шанс»: работы портфолио двигают «подходите», а не шанс оффера напрямую — без пунктов, словами.
function portfolioBlock299(card,v,ctx,o){
 if(card.more.some(m=>m.title==='Как поднять шанс'))return;
 const port=typeof rowValue273==='function'?rowValue273(ctx?.detail,'Подходящие работы','Портфолио'):'';
 const parts=String(port||'').split(' · ').map(t=>/^(.+): (\d+)$/.exec(t.trim())).filter(Boolean);
 if(!parts.length||!o)return;
 const have=parts.reduce((n,m)=>n+ +m[2],0);
 card.more.push({title:'Как поднять шанс',text:jobs299Texts.portfolio.replace('{L}',parts.map(m=>lower273(m[1])).join(', '))+' '+(have?'Сейчас их '+have+'.':'Сейчас таких работ нет.')});
}
// «Подходите» по-прежнему считается в процентных пунктах (диплом, рекомендация, портфолио) — на экране это не шанс
// оффера: такие числа заменяются словами.
function unpoint299(t){
 return String(t||'').replace(/диплом \+10 п\. п\./g,'диплом повышает шанс').replace(/рекомендация \+10 п\. п\./g,'рекомендация').replace(/повышают шанс до \d+ процентных пунктов/g,'повышают шанс отбора резюме');
}
// Таблица «Подробнее» вакансии (readability20): «Отбор резюме» и «Собеседование» — те же числа, что бросятся.
if(jobs299Base.jobDetailData20)jobDetailData20=function(v,a,...rest){
 const d=jobs299Base.jobDetailData20.call(this,v,a,...rest);
 try{
  const g=d?.sections?.find(x=>x.title==='Шансы и преимущества'),R=g?.rows||[],cv=R.find(x=>x.label==='Отбор резюме'),iv=R.find(x=>x.label==='Собеседование');
  for(const sec of d?.sections||[])for(const row of sec.rows||[])if(typeof row.value==='string'&&/п\. п\.|процентн/.test(row.value))row.value=unpoint299(row.value);
  if(cv&&/%$/.test(cv.value)){
   const o=a?appOdds299(a):vacOdds299(v);
   cv.value=pct(o.resume);if(iv)iv.value=pct(o.interview);
   R.splice(R.indexOf(iv||cv)+1,0,fact20('Рынок',cap273(marketText299(v.country||s.country))));
  }
 }catch(e){console.error(e);}
 return d;
};
if(jobs299Base.vacFit2732)vacFit2732=function(q,...rest){return withOdds299(q,null,()=>jobs299Base.vacFit2732.call(this,q,...rest));};

// Текст окна вакансии («Все условия»): прежнее «Шанс пройти отбор резюме N%; собеседование M%» — числами 299.
function oddsText299(text,v,a){
 let o=null;try{o=a?appOdds299(a):vacOdds299(v);}catch(e){}
 let t=unpoint299(text);
 if(o)t=t.replace(/Шанс пройти отбор резюме \d+%; собеседование \d+%\./,'Шанс пройти отбор резюме '+pct(o.resume)+'; собеседование '+pct(o.interview)+'; '+marketText299(v.country||s.country));
 return t;
}
if(jobs299On&&typeof jobDetails16==='function'){
 const base=jobDetails16;
 jobDetails16=function(id,application=false,...rest){
  const x=path16(),a=application&&x.jobApplications.find(q=>q.id===id),v=a?a.vacancy:x.vacancies.find(q=>q.id===id);
  if(!v)return base.call(this,id,application,...rest);
  const old=show;let done=false;
  show=function(title,text,...more){if(done)return old(title,text,...more);done=true;let t=text;try{t=oddsText299(text,v,a||null);}catch(e){console.error(e);}return old(title,t,...more);};
  try{return base.call(this,id,application,...rest);}finally{show=old;}
 };
}
// «Попросить рекомендацию»: прежнее «+10 процентных пунктов, максимум 90%» — словами 299.
if(jobs299On&&typeof referralMenu==='function'){
 const base=referralMenu;
 referralMenu=function(...args){
  const old=show;let done=false;
  show=function(title,text,...more){if(done)return old(title,text,...more);done=true;return old(title,String(text||'').replace('Бонус +10 процентных пунктов на шесть месяцев, максимум 90%.',jobs299Texts.refMenu),...more);};
  try{return base.apply(this,args);}finally{show=old;}
 };
}

// ---------- месяц: «устали искать» сходит без поиска ----------
if(jobs299On)autonomousMonth=function(...args){
 const out=jobs299Base.autonomousMonth.apply(this,args);
 try{
  // Закрытые отклики 299 старше двух лет — из списка (их стало втрое больше); живые и прежние не трогаются.
  const X=path16(),T=s.clock.ticks;
  if(Array.isArray(X.jobApplications)&&X.jobApplications.length>30)X.jobApplications=X.jobApplications.filter(a=>!(a?.v299&&['rejected','cancelled','declined','expired'].includes(a.status)&&Number.isFinite(a.expires)&&a.expires<T-24));
 }catch(e){console.error(e);}
 try{if(!s.dead)jobSeen299();}catch(e){console.error(e);}
 try{
  const st=s.search299;
  // «Устали искать» — только без работы: на работе (любым путём — 297, продолжение, возврат) сходит.
  if(st&&st.burn>0&&!s.dead&&s.job)clearBurn299();
  else if(st&&st.burn>0&&!s.dead){const x=path16();if(!x.search&&!liveCount299(x)&&st.last!==s.clock.ticks&&st.decay299!==s.clock.ticks){st.decay299=s.clock.ticks;st.burn=Math.max(0,st.burn-jobs299Cfg.burn.decay);st.streak=0;}}
 }catch(e){console.error(e);}
 return out;
};

// ---------- подтверждение: свой отклик дешевле 85% нынешней ----------
function dropAsk299(a){
 if(!a||a.drop299||a.id==='continue274-job'||typeof curMonth297!=='function'||typeof offers297==='undefined')return null;
 if(typeof isInbound297==='function'&&isInbound297(a))return null;
 const now=curMonth297();if(!s.job||!Number.isFinite(now)||now<=0)return null;
 const m=localAmount16(a.vacancy.salary,a.vacancy.country)/12;
 return m<now*offers297.drop?{now,m,d:Math.round((m/now-1)*100)}:null;
}
function dropText299(q,tail){return 'Сейчас вы получаете '+money(q.now)+'/мес. на руки, здесь — '+money(q.m)+'/мес. (−'+Math.abs(q.d)+'%). '+tail;}
let pass299=false;
if(jobs299On)acceptJob16=function(id,...rest){
 const a=path16().jobApplications.find(q=>q.id===id);
 try{
  if(!pass299&&a?.status==='offered'&&a.expires>=s.clock.ticks&&!jobEligibility16(a.vacancy).why.length){
   const q=dropAsk299(a);
   if(q)return show('Принять предложение дешевле?',dropText299(q,'Прежняя работа закончится, когда вы выйдете на новую.'),[
    {label:'Принять всё равно',fn:()=>{pass299=true;try{a.drop299=1;acceptJob16(id,...rest);}finally{pass299=false;}}},
    {label:'Вернуться к предложению',fn:()=>jobDetails16(id,true)}]);
  }
 }catch(e){console.error(e);}
 return jobs299Base.acceptJob16.call(this,id,...rest);
};
if(jobs299On)startJob16=function(id,...args){
 const x=path16(),a=x.jobApplications.find(q=>q.id===id),before=s.job;
 try{if(before)jobSeen299();}catch(e){}
 try{
  if(!pass299&&a?.status==='accepted'){
   const q=dropAsk299(a);
   if(q){show(jobs299Texts.dropTitle,dropText299(q,'Прежняя работа закончится в день выхода.'),[
    {label:'Выйти всё равно',fn:()=>{a.drop299=1;startJob16(id,...args);}},
    {label:'Вернуться к предложению',fn:()=>jobDetails16(id,true)}]);return false;}
  }
 }catch(e){console.error(e);}
 const out=jobs299Base.startJob16.call(this,id,...args);
 try{if(s.job&&s.job!==before){jobSeen299();clearBurn299();}}catch(e){}
 return out;
};

// ---------- поступление ----------
function prepBonus299(p){const pr=path16().prep299;return pr&&pr.field===p.field&&s.clock.ticks<pr.until?jobs299Cfg.prep.bonus:0;}
function admitOf299(p){
 const x=path16(),grades=(s.school?.grades||50)+prepBonus299(p),prep=x.experience.skills[p.field]||s.skill;
 return admit299(p.country,p.level,p.selectivity,grades,prep,p.field==='medicine');
}
if(jobs299On)admission16=function(p,...rest){
 const r=jobs299Base.admission16.call(this,p,...rest);
 try{
  if(r&&p&&jobs299Cfg.uni.levels.includes(p.level)){
   const A=admitOf299(p),bonus=prepBonus299(p);
   r.probability=A.p;r.base299=A.base;
   const n=A.base>0?Math.round(A.base*100):0;
   r.factors=String(r.factors||'')+(bonus?', год подготовки +'+bonus:'')+', '+(n>=1?'на такие места в стране берут около '+n+' из 100 подавших':'на такие места в стране берут меньше одного из 100 подавших');
  }
 }catch(e){console.error(e);}
 return r;
};
if(jobs299On)apply16=function(programId,...rest){
 const x=path16(),before=new Set(x.applications.map(a=>a.id));
 const out=jobs299Base.apply16.call(this,programId,...rest);
 try{
  for(const a of x.applications.filter(q=>!before.has(q.id))){
   const p=prog16(a.program);
   if(p&&jobs299Cfg.uni.levels.includes(p.level)){a.v299=1;a.cc299=p.country;a.base299=admitOf299(p).base;}
  }
 }catch(e){console.error(e);}
 return out;
};
if(jobs299On)scholarship16=function(p,...rest){
 const v=jobs299Base.scholarship16.call(this,p,...rest);
 try{const G=jobs299Cfg.uni.grant;if(p&&jobsRow299(p.country).uni.exam&&(s.school?.grades||50)>=G.grades)return Math.min(.85,v+G.add);}catch(e){}
 return v;
};
// «Год подготовки»: в странах, где принято пересдавать, после отказа по этой программе.
function prepWhy299(p){
 const x=path16(),pr=x.prep299;
 if(!jobsRow299(p.country).uni.retry)return null;
 if(!x.applications.some(a=>a.program===p.id&&a.status==='rejected'))return null;
 if(s.clock.tasks.some(t=>t.kind==='prep299'&&!['cancelled','completed'].includes(t.state)))return 'Подготовка уже идёт';
 if(pr&&pr.field===p.field&&s.clock.ticks<pr.until)return 'Подготовка уже пройдена — бонус действует';
 if(x.study&&x.study.status!=='withdrawn')return 'Сейчас идёт учёба';
 if(s.age<15)return 'С 15 лет';
 return '';
}
function prepPrice299(){return c().cost*jobs299Cfg.prep.price;}
function startPrep299(programId){
 const p=prog16(programId);if(!p)return;
 const why=prepWhy299(p);if(why)return toast(why);
 const P=jobs299Cfg.prep,price=prepPrice299();
 if(expenseAvailable231()+1e-6<price)return toast('На подготовку нужно '+money(price)+'.');
 if(typeof gate276==='function'&&!gate276({label:jobs299Texts.prepLabel+' · '+(fields16[p.field]?.name||''),hours:P.hours,area:'study',go:()=>startPrep299(programId)}))return;
 if(!spend231(price,'jobs299'))return toast('Не получилось оплатить подготовку.');
 task16('prep299',jobs299Texts.prepLabel+' · '+(fields16[p.field]?.name||''),P.months,{field299:p.field,country299:p.country},P.hours);
 log('Год подготовки начался',(fields16[p.field]?.name||'')+': курсы на год, '+P.hours+' ч/нед. Потом — новая заявка.','Образование');
 save();render();
}
if(jobs299Base.programDetails16)programDetails16=function(id,...rest){
 const p=prog16(id),why=p?prepWhy299(p):null;
 if(why===null)return jobs299Base.programDetails16.call(this,id,...rest);
 const old=show;let done=false;
 show=function(title,text,opts=[],...more){
  if(done)return old(title,text,opts,...more);
  done=true;
  const P=jobs299Cfg.prep,o={label:jobs299Texts.prepLabel+' · '+money(prepPrice299()),hint:P.months+' мес. по '+P.hours+' ч/нед. · оценки в заявке +'+P.bonus+' · '+jobs299Texts.prepNote,disabled:!!why,why:why||'',fn:()=>startPrep299(id)};
  const list=[...opts],i=list.findIndex(q=>q?.label==='Подать заявку');
  list.splice(i<0?list.length:i+1,0,o);
  return old(title,text,list,...more);
 };
 try{return jobs299Base.programDetails16.call(this,id,...rest);}finally{show=old;}
};

// «Год подготовки» — в неделе 276 как учёба (обязательство, область study), а не дело из планов: тесная неделя не
// урезает его первым; темп — как у учёбы.
if(jobs299On&&typeof week276==='function'){
 const base=week276;
 week276=function(...args){
  const L=base.apply(this,args);
  try{
   for(const l of L?.lines||[]){
    const k=/^task:(.+)$/.exec(l.key||''),t=k&&(s.clock.tasks||[]).find(q=>q.id===k[1]);
    if(t?.kind!=='prep299'||l.area==='study')continue;
    l.area='study';l.kind='commitment';l.lighten='';L.plans-=l.hours;L.commitments+=l.hours;
   }
  }catch(e){console.error(e);}
  return L;
 };
}
if(jobs299On&&typeof taskPace276==='function'){
 const base=taskPace276;
 taskPace276=function(t,planPace,custody,...rest){
  if(t?.kind==='prep299'&&!((t.wait276??-1)>s.clock.ticks)){if(custody)return 0;try{return Math.max(0,1-(typeof areaF276==='function'?areaF276('study'):0));}catch(e){return planPace;}}
  return base.call(this,t,planPace,custody,...rest);
 };
}

// Карточка программы 273: «Год подготовки» — главной кнопкой рядом с «Подать заявку».
if(jobs299On&&typeof programBuild273==='function'){
 const base=programBuild273;
 programBuild273=function(p,ctx,...rest){
  const card=base.call(this,p,ctx,...rest);
  try{if(card&&Array.isArray(card.main)&&p&&prepWhy299(p)!==null)card.main=[...card.main,/^Год подготовки · /];}catch(e){console.error(e);}
  return card;
 };
}

// ---------- повышения и прибавки ----------
if(typeof raise2732!=='undefined'){raise2732.full=jobs299Cfg.raise.full;raise2732.part=jobs299Cfg.raise.part;}
function slotOpen299(j=s?.job,c=j?.company18){
 if(!j||!c)return true;
 // Тесты прежних сборок (вилка 275.24, лестницы) проверяют срок и результаты, а не место: хук — только под webdriver.
 if(typeof window!=='undefined'&&window.__slot299===true&&typeof navigator!=='undefined'&&navigator.webdriver)return true;
 if(c.slot299===s.year)return false;
 let r=1;try{r=typeof rank27524==='function'?rank27524(j,c):1;}catch(e){}
 const p=slotChance299(j.workplace?.country||s.country,c.size,r,c.performance);
 return h299('slot|'+(c.id||j.employer||'')+'|'+s.year)<p;
}
let init299=false;
if(jobs299Base.careerChance18)careerChance18=function(kind,v,...rest){
 const e=jobs299Base.careerChance18.call(this,kind,v,...rest);
 try{if(e&&kind==='promotion'&&s.job?.company18&&!slotOpen299())e.why.push(jobs299Texts.slotWhy+' — '+jobs299Texts.slotNote);}catch(err){console.error(err);}
 return e;
};
if(jobs299Base.raiseWhy2732)raiseWhy2732=function(w,...rest){
 if(String(w||'').startsWith(jobs299Texts.slotWhy))return {text:jobs299Texts.slotWhy,when:'посмотрите снова с января '+(s.year+1)};
 return jobs299Base.raiseWhy2732.call(this,w,...rest);
};
if(jobs299Base.careerOffer18)careerOffer18=function(kind,q=null,...rest){
 const j=s?.job,c=j?.company18,R=jobs299Cfg.raise;
 if(init299&&!q&&j&&c){
  if(kind==='promotion'&&!slotOpen299())kind='salary';
  // 275.24 сам заменит повышение прибавкой, если результатов мало для ступени 3–4: тогда — то же правило прибавки.
  if(kind==='promotion'&&typeof promotion178==='function'&&typeof band27524!=='undefined'){try{const n=promotion178(j,c),need=n?.generic27524?band27524.perf[n.rank27524]||0:0;if(need&&c.performance<need)kind='salary';}catch(e){}}
  if(kind==='salary'){
   const I=R.init,p=clamp299(I.base+((c.performance||0)-I.perf)*I.per,I.lo,I.hi);
   if(h299('init|'+(c.id||'')+'|'+s.clock.ticks)>=p)return;
  }
 }
 const o=jobs299Base.careerOffer18.call(this,kind,q,...rest);
 try{
  if(o&&(o.kind||kind)==='salary'&&j){
   const k=q?(q.resultRoll<.3?R.part:R.full):1+R.init.gain[0]+(R.init.gain[1]-R.init.gain[0])*h299('gain|'+(c?.id||'')+'|'+s.clock.ticks);
   o.salary=Math.max(j.salary,Math.min(o.salary,Math.round(j.salary*k)));
  }
 }catch(e){console.error(e);}
 return o;
};
if(jobs299Base.careerIncident18)careerIncident18=function(...args){
 init299=true;try{return jobs299Base.careerIncident18.apply(this,args);}finally{init299=false;}
};
// Принятое повышение занимает место года.
if(typeof acceptCareer18==='function'){
 const base=acceptCareer18;
 acceptCareer18=function(id,...rest){
  const c=s?.job?.company18,o=c?.offers?.find(q=>q.id===id);
  const out=base.call(this,id,...rest);
  try{if(o&&o.kind==='promotion'&&o.status==='accepted'&&s.job?.company18)s.job.company18.slot299=s.year;}catch(e){}
  return out;
 };
}
if(jobs299Base.finishNegotiation18)finishNegotiation18=function(t,...rest){
 const c=s?.job?.company18,q=c?.requests?.find(r=>r.id===t?.requestId),st0=q?.status;
 const out=jobs299Base.finishNegotiation18.call(this,t,...rest);
 try{
  if(q&&st0==='pending'&&q.status==='resolved'&&['refused','conditions'].includes(q.outcome)&&['salary','promotion','transfer'].includes(q.kind)){
   const F=jobs299Cfg.refuse,cur=s.job?.company18;
   if(cur===c){c.manager=clamp((c.manager||50)+F.manager);}
   addMood299(F.mood);
   const st=s.career299??={fails:[]},now=s.clock.ticks;
   st.fails=[...(st.fails||[]).filter(k=>now-k<F.months),now];
   if(st.fails.length>=2){st.hunt=now+F.keep;st.fails=[];}
  }
 }catch(e){console.error(e);}
 return out;
};
// Две неудачи за 18 мес. — входящие предложения чаще полгода (тот же бросок 297, шанс ×1,5).
if(jobs299Base.inboundOffer&&typeof offers297!=='undefined')inboundOffer=function(...args){
 const on=s?.career299?.hunt>s?.clock?.ticks,b=offers297.base;
 if(on)offers297.base=b*jobs299Cfg.refuse.hunt;
 try{return jobs299Base.inboundOffer.apply(this,args);}finally{offers297.base=b;}
};

// ---------- кастинг и творческие заявки ----------
if(jobs299Base.creativeCheck47){
 creativeCheck47=function(o,...rest){
  const r=jobs299Base.creativeCheck47.call(this,o,...rest);
  try{
   if(r&&o){const p=portfolio47(o.track);r.probability=cast299(o.country||s.country,profileScore46(o.track),p.quality,p.count);r.v299=1;}
  }catch(e){console.error(e);}
  return r;
 };
 if(typeof applyCreative47==='function'){
  const base=applyCreative47;
  applyCreative47=function(id,...rest){
   const x=creative47(),before=new Set(x.applications.map(a=>a.id));
   const out=base.call(this,id,...rest);
   try{for(const a of x.applications.filter(q=>!before.has(q.id)))a.v299=1;}catch(e){}
   return out;
  };
 }
}
