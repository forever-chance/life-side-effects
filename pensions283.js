'use strict';
// Сборка 283 «Пенсии и пособия» (CHANGES-283.txt). Первый кусок «Профиля страны»: пенсия, пособие по безработице,
// социальная помощь и вдовья пенсия — по стране (таблица pensionTable283 в pensions283-data.js). Подключается после
// fixes27536.js, перед bootstrap61.js: оборачивает бюджет поверх 27514, 27530, 282 и 27536.
//
// • Одна функция дохода без работы — ownBenefit283() (пенсия + пособие + социальная помощь) вместо формулы «0,38
//   последней зарплаты с 67 лет» и «0,55 расходов в Нидерландах любому без работы»: её зовут clock.js (monthlyFinance),
//   individual.js (monthlyBudget), fixes27514.js (own27514 — строки «Финансов», прогноз), game.js (годовой путь). Банк
//   (fixes2759.js mortgageIncome2759, finance43.js) видит только пенсию — bankPension283(). Вдовья пенсия — widow283(),
//   отдельно от работы (clock.js прибавляет её к доходу месяца, строки и monthlyBudget — здесь).
// • Возраст выхода — retireAge283(страна, год, пол) по таблице. Работа сама кончается в workEndAge283() = не раньше 67 и
//   не раньше пенсионного возраста страны (game.js, «Другой ритм»; раньше — ровно в 67): кто работает, работает дальше,
//   пенсия начинается, когда работы нет. Без работы пенсия приходит сама, как только исполнится возраст.
// • Стаж и средняя за карьеру копятся по месяцам работы (s.pension283.rec[страна]: месяцы стажа m, оплачиваемые месяцы
//   p, сумма заработка x в долях средней зарплаты страны — так курс и переезд не мешают). Месяц работы — месяц стажа
//   при любых часах: неполная ставка видна в заработке. Месяцы с пособием по безработице и (где страна засчитывает,
//   поле care) месяцы без работы с маленьким ребёнком — стаж, но не заработок.
// • Пенсия = по каждой стране, где работали: чистая замена nrr (по уровню заработка) × средний заработок × min(1,
//   стаж/полный стаж), если стаж не меньше минимального; страны ЕС/ЕЭЗ суммируют стаж (тотализация, по-простому: стаж
//   ЕС засчитывается в каждой стране ЕС, а платит каждая свою долю). Не ниже минимальной или социальной пенсии страны,
//   где живёте (если по её правилу она вам положена). Досрочно — меньше на cut за каждый год, навсегда.
// • Пособие по безработице — с месяца после потери работы: доля прежней зарплаты (не выше потолка) или фиксированное,
//   срок по стажу; нужен стаж за последние месяцы; ушедшему самому — по правилу страны; студенту, на пенсии, после
//   переезда в другую страну — нет. После срока или вместо — социальная помощь (assist × расходы страны), если на
//   счёте меньше полугода расходов и нет партнёра с доходом; она доплачивает до своего уровня.
// • Старое сохранение: стаж и средняя — оценка по нынешней или последней работе (est), уже получающим пенсию сумма не
//   уменьшается (ret.legacy). Пособие назначается только по работе, потерянной после обновления.
// Случайные числа игры здесь не тратятся.

const fin283=v=>Number.isFinite(v)?v:0;
const pensions283Base={
 lines27514:typeof lifestyleBase282==='object'&&typeof lifestyleBase282.lines27514==='function'?null:(typeof lines27514==='function'?lines27514:null),
 at27514:typeof at27514==='function'?at27514:null,
 forecast27514:typeof forecast27514==='function'?forecast27514:null,
 monthlyFinance,monthlyBudget,
 month282:typeof month282==='function'?month282:null,
 financeBuild2734:typeof financeBuild2734==='function'?financeBuild2734:null,
 financeOpts2734:typeof financeOpts2734==='function'?financeOpts2734:null,
 transformLife274:typeof transformLife274==='function'?transformLife274:null,
 loadCharacter:typeof loadCharacter==='function'?loadCharacter:null
};

// ---------- возраст ----------

function table283(cc){return typeof pensionTable283!=='undefined'?pensionTable283[cc]||null:null;}
function retireAge283(cc,year,gender){
 const t=table283(cc);if(!t)return 67;
 let a=t.age[0];for(const st of t.age)if(st[0]<=year)a=st;
 return gender==='f'?a[2]:a[1];
}
const bySex283=v=>Array.isArray(v)?(s?.gender==='f'?v[1]:v[0]):v;
/* 571 по проверке: порог лет жительства, который закон меняет по году, — need:{y65:[[год, лет], …]}: по году, когда герою
   исполняется 65 (NZ Super: 10 лет, с июля 2024 — на год больше каждый год, 20 лет — у тех, кому 65 с 2033). Число — как было. */
function needRes283(v){
 if(!v||typeof v!=='object'||!Array.isArray(v.y65))return v||0;
 const Y=(s?.year||0)-(s?.age||0)+65;let n=v.y65[0][1];for(const st of v.y65)if(st[0]<=Y)n=st[1];return n;
}
// Возраст героя в месяцах (день рождения — в месяц s.birthMonth, как rollYear).
function heroAgeM283(){return (s.age||0)*12+((s.clock.month-(s.birthMonth??0)+12)%12);}
function heroRetire283(){return retireAge283(s.country,s.year,s.gender);}
function ageReached283(){return heroAgeM283()>=Math.round(heroRetire283()*12);}
// Работа кончается сама в 67 или в пенсионный возраст страны, если он позже (с точностью до месяца: 67 лет и 3 мес.).
// Целый возраст — в день рождения (game.js nextYear, «Другой ритм»), дробный — в начале месяца (begin283).
function workEndM283(){return Math.max(67*12,Math.round(heroRetire283()*12));}
function workEndAge283(){return workEndM283()/12;}
function workEndReached283(){return heroAgeM283()>=workEndM283();}

// ---------- состояние ----------

function cost283(cc){return fin283(countries[cc]?.cost);}
function wage283(cc){return fin283(countries[cc]?.wage);}
function fx283(from,to){if(from===to)return 1;const r=typeof fxRate86==='function'?fxRate86(from,to):1;return Number.isFinite(r)&&r>0?r:1;}
function employment283(){try{return path16()?.experience?.employment||[];}catch(e){return [];}}
function st283(){
 if(typeof s==='undefined'||!s||!s.clock||!s.country)return null;
 let st=s.pension283;
 if(!st||st.v!==1)st=s.pension283=init283();
 st.rec??={};st.res??={};st.wt??=[];st.care??={};st.irr??={last:null,acc:0,rate:0};if(!Number.isFinite(st.idle))st.idle=0;
 return st;
}
// Старое сохранение, продолжение жизни: стаж и средняя — оценка, годы жизни в стране — по истории проживания.
function init283(){
 const now=s.clock.ticks,ageM=heroAgeM283(),adultM=Math.max(0,ageM-216),st={v:1,rec:{},res:{},wt:[],care:{},job:null,claim:null,ret:null,widow:null,pt:null,est:false,estY:null,since:now,tick:null,am:null,idle:s.job?0:3,irr:{last:null,acc:0,rate:0}};
 // Годы жизни в стране с 18 лет: по истории проживания (path16().residenceHistory), иначе — нынешняя страна.
 const from18=now-adultM,share={};
 try{
  const hist=(path16()?.residenceHistory||[]).filter(h=>h&&countries[h.country]&&Number.isFinite(h.from)).slice().sort((a,b)=>a.from-b.from);
  for(let i=0;i<hist.length;i++){const a=Math.max(from18,hist[i].from),b=i+1<hist.length?hist[i+1].from:now;if(b>a)share[hist[i].country]=(share[hist[i].country]||0)+(b-a);}
 }catch(e){}
 let known=Object.values(share).reduce((n,v)=>n+v,0);
 if(known<adultM)share[s.country]=(share[s.country]||0)+adultM-known;
 known=Object.values(share).reduce((n,v)=>n+v,0);
 for(const [cc,m] of Object.entries(share))if(m>0)st.res[cc]=Math.round(m);
 // Стаж: работали — с 19 лет (с дипломом — с 22) по сей день (или до конца работы), 85% времени при нынешней работе,
 // 60% — без неё; средняя — по нынешней зарплате, иначе по последней (lastSalary), иначе 0,8 средней.
 const f=s.flags||{},hist=employment283(),worked=!!s.job||hist.length>0||f.lastSalary>0;
 if(worked&&s.age>=19){
  let degree=false;try{degree=(path16()?.diplomas||[]).some(d=>d&&d.level&&d.level!=='certificate')||!!s.degree;}catch(e){}
  const startM=(degree?22:19)*12,endM=Math.min(ageM,workEndM283()),cover=s.job?.85:.6;
  const months=Math.max(0,Math.round((endM-startM)*cover));
  if(f.lastSalary>0&&typeof pension27512==='function')try{pension27512();}catch(e){}
  const sal=s.job?.salary>0?s.job.salary:f.lastSalary>0?f.lastSalary:null;
  const x=sal?Math.max(.3,Math.min(4,sal/Math.max(1,wage283(s.country)))):.8;
  if(months>0){
   for(const [cc,m] of Object.entries(share)){const k=Math.round(months*m/Math.max(1,known));if(k>0)st.rec[cc]={m:k,p:k,x:k*x};}
   st.est=true;st.estY=s.year;
  }
 }
 if(s.job&&s.age>=18){
  st.job={sal:s.job.salary,cc:s.country,tick:now,title:s.job.title||''};
  const n=Math.min(72,Math.max(12,Math.round((s.job.tenure||1)*12)));
  for(let k=n;k>=1;k--)st.wt.push(now-k);
 }
 // Уже получают пенсию по прежнему правилу (67 лет, без работы): сумма не меньше прежней.
 if(!s.job&&s.age>=67){
  if(typeof pension27512==='function')try{pension27512();}catch(e){}
  st.ret={tick:now,cut:0,old:true,legacy:{amt:(f.lastSalary||wage283(s.country))*.38/12,cc:s.country}};
 }
 const p=typeof currentPartner==='function'?currentPartner():null;
 if(p)st.pt={id:p.id,married:!!p.married};
 return st;
}
// Ушедший на пенсию по обновлению (ret.legacy) получает не меньше прежнего — в валюте страны, где живёт.
function legacy283(st){const l=st?.ret?.legacy;return l&&l.amt>0?l.amt*fx283(l.cc,s.country):0;}

// ---------- стаж и пенсия ----------

function eu283(cc){return !!table283(cc)?.eu;}
function euMonths283(st){return Object.entries(st.rec).filter(([cc])=>eu283(cc)).reduce((n,[,r])=>n+fin283(r.m),0);}
// Стаж, который считает страна cc (в ЕС — весь стаж в странах ЕС), в месяцах.
function stazhM283(st,cc){return eu283(cc)?euMonths283(st):fin283(st.rec[cc]?.m);}
function nrr283(t,x){
 if(x<=.5)return t.nrrLow;
 if(x>=1)return t.nrr;
 return t.nrrLow+(t.nrr-t.nrrLow)*(x-.5)/.5;
}
// Минимальная или социальная пенсия страны cc в месяц (её валюта) — по её правилу; 0 — не положена.
function floor283(st,cc){
 const t=table283(cc),m=t?.min;if(!m||!(m.v>0))return 0;
 if(m.mt&&!needy283())return 0;
 if(m.by==='all'&&!m.mt&&cc===s.country&&!resident283())return 0; /* 275.44: «всем» — после года жизни в стране */
 const W=wage283(cc)/12;let k=1;
 if(m.by==='work'){const y=stazhM283(st,cc)/12;if(y<bySex283(m.need||0))return 0;if(m.scale&&m.full)k=Math.min(1,y/m.full);}
 else if(m.by==='res'){const y=fin283(st.res[cc])/12;if(y<needRes283(m.need))return 0; /* 571 по проверке: шаги по году */if(m.scale&&m.full)k=Math.min(1,y/m.full);}
 return m.v*W*k;
}
// Пенсия в месяц в валюте страны, где живёте. o.cut — досрочно (доля навсегда), o.early — раньше нормального
// возраста (минимальная и социальная — только с нормального).
function pensionCalc283(o={}){
 const st=st283(),cc=s.country,out={amount:0,contrib:0,floor:0,parts:[],cut:0,months:0,full:0,x:0,legacy:0};
 if(!st)return out;
 const early=o.early??(!!st.ret?.early&&!ageReached283());
 const euM=euMonths283(st);
 for(const [k,r] of Object.entries(st.rec)){
  const t=table283(k),m=fin283(r.m),p=fin283(r.p);
  if(!t||m<=0||!countries[k])continue;
  const x=p>0?fin283(r.x)/p:0,y=(t.eu?euM:m)/12;
  const ok=y>=bySex283(t.need||0)&&x>0;
  const frac=t.eu&&euM>0?Math.min(1,euM/(t.full*12))*m/euM:Math.min(1,m/(t.full*12));
  const v=ok?nrr283(t,x)*x*wage283(k)/12*frac*fx283(k,cc):0;
  out.parts.push({cc:k,amount:v,months:m,x,ok,need:bySex283(t.need||0),years:y});
  out.contrib+=v;
 }
 /* 275.44: решение владелицы — базовая пенсия по годам жизни (min by:'res' без проверки нуждаемости: nl AOW, no, ca)
    платится и за границей: доля такой страны — не меньше её базовой пенсии по годам жизни там (floor283 по st.res),
    где бы вы ни жили. Минимальная пенсия по стажу, «всем» и с проверкой нуждаемости — только страны, где живёте.
    Досрочно — без неё (как минимальная).
    275.44 (по проверке): и дома — тоже только пол своей доли, а не всей пенсии (раньше дома AOW «съедала» иностранный
    стаж, и при переезде пенсия росла). Базовая доля не урезается за досрочный выход (cut — только доли по стажу);
    out.base — сумма базовых долей, out.net — пенсия до минимальной и прежней суммы. */
 const cut=Math.max(0,Math.min(.6,fin283(o.cut??st.ret?.cut)));
 out.base=0;
 if(!early)for(const k of Object.keys(st.res||{})){
  const t=table283(k),m=t?.min;
  if(!countries[k]||!m||m.by!=='res'||m.mt)continue;
  const f=floor283(st,k)*fx283(k,cc);if(!(f>0))continue;
  const part=out.parts.find(x=>x.cc===k);
  if(!part){out.parts.push({cc:k,amount:f,months:0,x:0,ok:true,base:true,need:0,years:fin283(st.res[k])/12});out.contrib+=f;out.base+=f;}
  else if(f>part.amount*(1-cut)){out.contrib+=f-part.amount;part.amount=f;part.base=true;part.years=fin283(st.res[k])/12;out.base+=f;}
 }
 const t=table283(cc);
 out.cut=cut;
 out.months=t?stazhM283(st,cc):0;out.full=t?t.full:0;
 const own=st.rec[cc];out.x=own&&own.p>0?own.x/own.p:0;
 out.net=(out.contrib-out.base)*(1-cut)+out.base;
 /* 275.44 (по проверке): базовая пенсия страны, где живёте, уже стоит долей выше — не минимальная на всю пенсию */
 const mc=t?.min,baseHere=!!(mc&&mc.by==='res'&&!mc.mt);
 out.floor=early||baseHere?0:floor283(st,cc);
 out.amount=Math.max(out.net,out.floor);
 out.legacy=legacy283(st);
 if(out.legacy>out.amount)out.amount=out.legacy;
 out.amount=fin283(out.amount);
 return out;
}

// ---------- кто работает, учится, нуждается ----------

// Работа есть (в том числе без права работать — trajectory16 убирает её на время расчёта месяца).
// Срочный договор кончился: в месяц конца fixes27530 уже не считает зарплату (строки, прогноз), contractEnd45 снимает
// работу в начале месяца — для пенсий и пособий работы в этот месяц нет.
function contractOver283(){try{return !!s.job&&typeof contractEnds27530==='function'&&!!contractEnds27530();}catch(e){return false;}}
function jobHeld283(){return (!!s.job&&!contractOver283())||(typeof financeWorkRestricted16!=='undefined'&&!!financeWorkRestricted16);}
function paidJob283(){return !!s.job&&!contractOver283()&&typeof permission16==='function'&&permission16(s.country,'work');}
// Владелец действующего своего дела: месяцы — стаж, пособия по безработице нет (самозанятые не застрахованы — упрощение).
function owner283(){try{return typeof ownedEnterprises168==='function'&&ownedEnterprises168().some(b=>b&&b.status==='active');}catch(e){return false;}}
function studying283(){
 try{const t=path16()?.study;if(t&&t.status!=='paused')return true;}catch(e){}
 return !!(s.studyTrack&&!s.studyTrack.paused)||!!s.study;
}
// Нуждаемость: на счёте меньше полугода расходов страны.
function needy283(){const v=typeof at27514Cash!=='undefined'&&Number.isFinite(at27514Cash)?at27514Cash:s.cash;return fin283(v)<cost283(s.country)/2;}
/* 275.44: решение владелицы — социальная помощь и минимальная пенсия «всем» (by:'all' без mt) — только после 12 месяцев
   жизни в стране. С какого месяца живёте в нынешней стране: родились в ней или живёте с начала жизни (старое
   сохранение) — давно; иначе — с последнего переезда в неё по истории проживания (path16().residenceHistory), без
   записи — по месяцу приезда, который помнят мысли 277.1 (s.thoughts2771.arrived). Тик берётся текущий: в прогнозе
   (at27514) помощь появляется в тот месяц, когда исполнится год. */
function arrived283(){
 try{
  if(s.country===s.birthCountry)return -Infinity;
  const h=(path16()?.residenceHistory||[]).filter(x=>x&&x.country&&Number.isFinite(x.from)).slice().sort((a,b)=>a.from-b.from);
  if(h.length&&h.at(-1).country===s.country){
   let i=h.length-1;while(i>0&&h[i-1].country===s.country)i--;
   return i===0?-Infinity:h[i].from;
  }
  const a=s.thoughts2771?.arrived;
  return a&&a.c===s.country&&Number.isFinite(a.t)?a.t:-Infinity;
 }catch(e){return -Infinity;}
}
function resident283(){return s.clock.ticks-arrived283()>=12;}
function partnerEarns283(){
 const p=typeof currentPartner==='function'?currentPartner():null;
 if(!p||!p.cohabit||p.country!==s.country)return false;
 const a=p.agency55;
 return !!(a?.job||a?.pension>0||p.aging58?.retired||p.bio27?.job);
}
function retired283(){
 if(!s||s.dead||s.age<18)return false;
 const st=st283();if(!st)return false;
 return !!st.ret||retireDue283(st);
}
// Пенсия назначается сама (begin283): без работы, в пенсионный возраст страны — сразу, если возраст конца работы
// (67 или позже) уже наступил, иначе после 3 месяцев подряд без работы и без пособия: месяц между работами в 55 лет в
// Таиланде — не выход на пенсию. Раньше — кнопкой в «Пенсии и пособиях».
function retireDue283(st){
 if(st.ret||jobHeld283()||!ageReached283())return false;
 if(heroAgeM283()>=workEndM283())return true;
 return idleAt283(st)>=3;
}
// Месяцев подряд без работы и без пособия к началу нынешнего тика (st.idle — на конец месяца st.tick; между ними, в
// прогнозе, — месяцы вне срока пособия).
function idleAt283(st){
 const t=s.clock.ticks,from=Number.isFinite(st.tick)?st.tick:t-1;let n=fin283(st.idle);
 if(t-from>1){
  const c=st.claim&&!st.claim.closed?st.claim:st.job&&!jobHeld283()?makeClaim283(st):null;
  for(let u=from+1;u<t;u++)if(!(c&&!c.no&&u<=claimEnd283(c)))n++;
 }
 return n;
}

// ---------- пособие по безработице ----------

// Почему кончилась работа: по истории работ (path16().experience.employment) после последнего месяца с работой.
function lossReason283(since){
 const e=employment283().filter(e=>e&&Number.isFinite(e.end)&&e.end>=since).at(-1);
 if(!e)return 'quit'; // 283 по проверке: без записи — ушли сами («Уволиться без нового места» записывает quit; переезды отсекает страна)
 if(e.type==='redundancy'||e.reason==='employment-ended')return 'fired';
 // Ушли сами из-за того, что права работать нет (endJob2756('quit')) — как без права работать.
 if(e.reason==='quit'&&s.workRight2756?.status==='ended'&&s.workRight2756.ended===e.end)return 'right';
 if(e.reason==='fixed-contract-ended')return 'contract';
 if(e.reason==='no-work-right2756')return 'right';
 if(e.reason==='retired283')return 'retired';
 if(e.reason==='relocation'||e.reason==='Возвращение')return 'moved';
 return 'quit';
}
function durOf283(u,win,years){
 const d=u.dur;if(typeof d==='number')return d;
 const base=d.by==='years'?years:win;
 if(d.steps){let m=0;for(const [th,mm] of d.steps)if(base>=th)m=mm;return m;}
 return Math.max(d.min||0,Math.min(d.max??99,Math.round((d.k??1)*base)));
}
function worked283(st,from,to){return st.wt.filter(t=>t>=from&&t<to).length;}
// Пособие по потерянной работе st.job (последний месяц с ней — st.job.tick): с месяца после него.
function makeClaim283(st){
 const j=st.job,cc=j.cc,t=table283(cc),u=t?.ub,start=j.tick+1;
 const c={start,cc,sal:fin283(j.sal),title:j.title||'',reason:j.until!=null&&start>=j.until?'contract':lossReason283(j.tick),months:0,wait:0,pause:0,no:null};
 if(!u){c.no='none';return c;}
 const need=u.need||[0,12],win=worked283(st,start-need[1],start);
 if(c.reason==='right'){c.no='right';return c;}
 // Уехали в другую страну: пособие той страны там не платят (ubPay283), записи о нём не нужно.
 if(c.reason==='moved'||cc!==s.country){c.no='moved';return c;}
 if(owner283()){c.no='business';return c;}
 if(win<need[0]){c.no='stazh';c.need=need;c.win=win;return c;}
 const winD=typeof u.dur==='object'&&u.dur.win?worked283(st,start-u.dur.win,start):win;
 const years=(eu283(cc)?euMonths283(st):fin283(st.rec[cc]?.p))/12;
 c.months=durOf283(u,winD,years);
 if(u.flat!=null)c.flat=u.flat;else{c.rate=u.rate;if(u.cap!=null)c.cap=u.cap;}
 if(c.reason==='quit'){
  const q=u.quit;
  if(!q){c.no='quit';c.months=0;return c;}
  if(q.wait)c.wait=q.wait;
  if(q.rate!=null){c.rate=q.rate;delete c.flat;}
  if(q.dur!=null)c.months=Math.min(c.months,q.dur);
 }
 if(c.months<=0)c.no='stazh';
 return c;
}
// Пособие действует (сохранённое или по работе, потерянной с прошлого месяца).
function claim283(){
 const st=st283();if(!st)return null;
 if(st.job&&!jobHeld283()&&!st.ret&&heroAgeM283()<workEndM283())return makeClaim283(st);
 return st.claim&&!st.claim.closed?st.claim:null;
}
// Номер месяца пособия на тике t: месяцы учёбы (c.pause) срок не тратят.
function ubIndex283(c,t){return t-c.start-c.wait-fin283(c.pause);}
function ubPay283(c,t){
 if(!c||c.no||c.cc!==s.country)return 0;
 return ubAmt283(c,ubIndex283(c,t));
}
function ubAmt283(c,i){
 if(!c||c.no||i<0||i>=c.months)return 0;
 const W=wage283(c.cc)/12;let v;
 const pick=a=>Array.isArray(a)?(i<a[2]?a[0]:a[1]):a;
 if(c.flat!=null)v=pick(c.flat)*W;
 else{v=pick(c.rate)*c.sal/12;if(c.cap!=null)v=Math.min(v,c.cap*W);}
 return fin283(v);
}
function claimEnd283(c){return c.start+c.wait+fin283(c.pause)+c.months-1;} // последний месяц с пособием

// ---------- вдовья пенсия ----------

// Пенсия умершего супруга в год, в валюте его страны: если был на пенсии — она (aging58), если работал — по его доле
// средней зарплаты и годам после 22 по таблице его страны.
function npcPension283(p){
 const cc=countries[p.country]?p.country:s.country,w=wage283(cc),t=table283(cc);
 if(p.aging58?.retired)return w*fin283(p.aging58.pensionRatio||.3);
 const a=p.agency55,x=fin283(a?.job?.incomeRatio||p.finance17?.incomeRatio||p.bio27?.job?.incomeRatio||0);
 if(a?.pension>0&&!x)return fin283(a.pension);
 if(!t||!(x>0))return 0;
 const yrs=Math.max(0,Math.min(p.age||0,67)-22);
 return nrr283(t,x)*x*w*Math.min(1,yrs/t.full);
}
// Вдовья пенсия: назначенная или по супругу, который умер после прошлого месяца (её назначит begin283).
function widowInfo283(st){
 if(st.pt?.married){
  const p=s.people.find(q=>q.id===st.pt.id);
  if(p&&!p.alive&&!(st.widow&&st.widow.id===p.id))return widowCalc283(p);
 }
 return st.widow;
}
function widow283(){
 if(!s||s.dead||s.age<18)return 0;
 const st=st283(),w=st?widowInfo283(st):null;if(!w||!(w.amt>0))return 0;
 if(w.until!=null&&s.clock.ticks>w.until)return 0;
 if(w.stop!=null||currentPartner()?.married)return 0; // новый брак: и после развода не возобновляется
 return fin283(w.amt*fx283(w.cc,s.country));
}

// ---------- доход месяца без работы ----------

// Всё, что приходит без работы, на текущем тике: пенсия, пособие, социальная помощь, вдовья.
function ben283(){
 const z={pension:0,ub:0,assist:0,widow:0,own:0,claim:null,calc:null};
 if(typeof s==='undefined'||!s||s.dead||!s.clock||s.age<18)return z;
 const st=st283();if(!st)return z;
 z.widow=widow283();
 if(paidJob283())return z;
 const t=s.clock.ticks;
 if(retired283()){z.calc=pensionCalc283();z.pension=z.calc.amount;}
 else if(!jobHeld283()){
  const c=claim283();
  if(c&&!studying283()&&!owner283()){z.ub=ubPay283(c,t);if(z.ub>0)z.claim=c;}
 }
 // Социальная помощь доплачивает до своего уровня: без работы, не на учёбе, нуждаемость, нет партнёра с доходом.
 const tb=table283(s.country);
 // Живёте с родителями — помощь считают по доходу семьи: её нет (как при партнёре с доходом).
 if(tb&&tb.assist>0&&!jobHeld283()&&!owner283()&&s.age>=(tb.aMin||18)&&!studying283()&&needy283()&&!partnerEarns283()&&s.housing?.mode!=='parents'&&resident283()/* 275.44: после года жизни в стране */){
  const A=tb.assist*cost283(s.country)/12;
  const rent=typeof rentOut27514==='function'?fin283(rentOut27514()):0;
  z.assist=Math.max(0,A-z.pension-z.ub-z.widow-rent);
  if(z.assist<.5)z.assist=0;
 }
 z.own=z.pension+z.ub+z.assist;
 return z;
}
function ownBenefit283(){try{return ben283().own;}catch(e){console.error(e);return 0;}}
function ownLabel283(){
 if(paidJob283())return parentalLeave54?.('player')?'Зарплата · декрет':'Зарплата';
 const b=ben283();
 return b.pension>0?'Пенсия':b.ub>0?'Пособие по безработице':b.assist>0?'Социальная помощь':retired283()?'Пенсия':'Пособие';
}
// Банк: только пенсия (не пособие и не социальная помощь).
function bankPension283(){
 if(!s||s.age<18||paidJob283()||!retired283())return 0;
 return fin283(pensionCalc283().amount);
}

// ---------- месяц: назначение, стаж ----------

/* 275.44: «Другой ритм» — запись о конце работы по возрасту (и game.js nextYear). */
const ritmText283='Постоянная работа завершена по возрасту. Искать работу снова по-прежнему можно.';
function yearsWord283(m){const y=Math.floor(m/12+1e-9);return y>0?years(y):'меньше года';}
function xWord283(x){const r=Math.round(x*10)/10;return r===1?'на уровне средней зарплаты страны' /* 275.44: не «1 средней» */:r.toLocaleString('ru-RU')+' средней зарплаты страны';}
/* 275.44: «44 года, для полной хватает 30 лет» вместо «44 года из 30 для полной пенсии». */
function stazh283(m,full){const f=Math.round(fin283(full));return f>0&&m>=f*12?yearsWord283(m)+', для полной хватает '+years(f):yearsWord283(m)+' из '+f+' для полной пенсии';}
/* 275.44: точка в конце — не после «мес.» («с 67 лет и 3 мес.»). */
function dot283(x){x=String(x);return /\.$/.test(x)?x:x+'.';}
/* 275.44: одна дата «до конца …» для пособия и вдовьей пенсии на всех экранах. Тик выплаты X — месяц, который спишет
   ход времени на тике X. В покое (часы стоят на тике T, на экране месяц m) этот месяц — m + (X − T − 1); при расчёте
   месяца (monthlyFinance) и в прогнозе (at27514: тик и месяц сдвинуты вместе) — m + (X − T). Отсюда сдвиг на один
   тик в покое; charge283 считает, что сейчас идёт расчёт. */
let charge283=0;
function untilMonth283(tick){return untilMonth273(charge283?tick:tick-1);}
function claimText283(c){
 const W=wage283(c.cc)/12,first=ubAmt283(c,0);
 const parts=[[money(first)+' в месяц',untilMonth283(claimEnd283(c))].join(' ')];
 if(c.flat==null){
  const r=Array.isArray(c.rate)?c.rate[0]:c.rate,capped=c.cap!=null&&r*c.sal/12>c.cap*W+.5;
  parts.push(Math.round(r*100)+'% прежней зарплаты'+(capped?', но не больше потолка':''));
  if(Array.isArray(c.rate))parts.push('с '+(c.rate[2]+1)+'-го месяца — '+Math.round(c.rate[1]*100)+'%');
 }else if(Array.isArray(c.flat))parts[0]+=', с '+(c.flat[2]+1)+'-го месяца — '+money(c.flat[1]*W);
 let text=parts.length>1?parts[0]+': '+parts.slice(1).join(', ')+'.':parts[0]+'.';
 if(c.wait)text+=' Первые '+c.wait+' мес. — без пособия: вы ушли сами.';
 return text;
}
// Что остаётся без пособия и пенсии. Меньше 8% расходов страны — «почти нет» (Таиланд, ЮАР, Россия; в Мексике нет).
function assistLine283(lead='Дальше'){
 const tb=table283(s.country);
 if(!tb||!(tb.assist>=.08))return 'Социальной помощи '+inCountry27536(s.country)+' почти нет — остаются накопления и помощь близких.';
 return lead+' — социальная помощь: до '+money(tb.assist*cost283(s.country)/12)+' в месяц, пока на счёте меньше полугода расходов'+(tb.aMin>18?' ('+ageText283(tb.aMin)+')':'')+(resident283()?'':', после года жизни в стране')/* 275.44: новичку помощь — только через год */+'.';
}
// Стаж до начала учёта (старое сохранение, продолжение жизни) — оценка; год — тот, с которого стаж считается по месяцам.
function estText283(st){return 'Стаж до '+(st.estY||s.year)+' года посчитан приблизительно, по прежней работе.';}
function pensionText283(c){
 const st=st283(),parts=[];
 parts.push(money(c.amount)+' в месяц.');
 const y=yearsWord283(c.months);
 const abroad=c.parts.filter(p=>p.cc!==s.country&&p.amount>=.5),here=c.parts.some(p=>p.cc===s.country&&p.amount>=.5);
 const hb=c.parts.find(p=>p.cc===s.country&&p.base&&p.amount>=.5),x=c.x||c.parts.find(p=>p.x>0)?.x||0;
 /* 275.44 (по проверке): базовая пенсия по годам жизни в стране, где живёте, — своей строкой (доля, а не пол всей пенсии) */
 if(hb)parts.push((abroad.length?'Из неё '+money(hb.amount)+' — базовая':'Это базовая')+' пенсия за '+yearsWord283(hb.years*12)+' жизни '+inCountry27536(s.country)+'.');
 else if(c.net>=c.floor-.5&&c.contrib>0){if(here||!abroad.length)parts.push('Стаж '+inCountry27536(s.country)+' — '+stazh283(c.months,c.full)+(x>0?', средний заработок — '+xWord283(x):'')+'.');} /* 275.44: стаж сверх полного; пенсия только из-за границы — без строки о стаже здесь; без заработка — без оборота о нём */
 else if(c.floor>0)parts.push('Это минимальная пенсия: на большую своего стажа не хватило (стаж — '+y+').');
 if(c.cut>0)parts.push('Досрочно: пенсия меньше на '+Math.round(c.cut*100)+'% навсегда.');
 if(abroad.length)parts.push((abroad.some(p=>p.base)?'Из неё платят другие страны, за стаж и годы жизни там: ':'Из неё за работу в других странах — ')+money(abroad.reduce((n,p)=>n+p.amount,0))+'.'); /* 275.44: базовая пенсия по годам жизни — и за границей */
 if(st?.est)parts.push(estText283(st));
 return parts.join(' ');
}
// Пособие по работе, которой с прошлого месяца нет (st.job): назначить и записать — с первого месяца пособия.
function startClaim283(st){
 const c=makeClaim283(st);st.claim=c;st.job=null;
 const W=c.cc;
 if(!c.no&&studying283())log('Без пособия по безработице','Пока учитесь, пособия по безработице нет. Когда учёба закончится или встанет на паузу — '+money(ubAmt283(c,0))+' в месяц, '+c.months+' мес.','Работа',true);
 else if(!c.no)log('Пособие по безработице',claimText283(c),'Работа',true);
 else if(c.no==='quit')log('Без пособия по безработице',inCountry27536(W).replace(/^./,ch=>ch.toUpperCase())+' тому, кто ушёл с работы сам, пособие не платят. '+assistLine283('Остаётся'),'Работа',true);
 else if(c.no==='stazh')log('Без пособия по безработице','Для пособия нужно '+c.need[0]+' мес. работы за последние '+c.need[1]+', у вас '+c.win+'. '+assistLine283('Остаётся'),'Работа',true);
 return c;
}
// В начале месяца — до расчёта: назначить пенсию, пособие и вдовью пенсию, которые уже действуют (их суммы считают
// те же функции, что строки «Финансов» и прогноз), и записать об этом.
function begin283(st){
 const t=s.clock.ticks,am=heroAgeM283(),endM=workEndM283(),prev=Number.isFinite(st.am)?st.am:am-1;
 // Работа кончается сама в месяц, когда возраст конца работы перейдён (67 лет и 3 мес. — в день рождения game.js её не
 // снял). Кто работает и после — новая работа в 70 лет, работа из старого сохранения в 68, — её не теряет.
 if(s.job&&prev<endM&&am>=endM){
  const j=s.job;
  try{path16().experience.employment.push({title:j.title,profession:j.professionId||null,end:t,reason:'retired283'});}catch(e){}
  s.flags.lastSalary=j.salary;s.flags.lastSalaryCountry=s.country;s.job=null;s.workHours=null;
  log('Другой ритм',ritmText283 /* 275.44: о пенсии скажут «Пенсия назначена» или «Пенсии нет» */,'Пенсия',true);
 }
 // Вдовья пенсия: супруг, с которым жили в браке прошлый месяц, умер.
 if(st.pt?.married){
  const p=s.people.find(q=>q.id===st.pt.id);
  if(p&&!p.alive&&!(st.widow&&st.widow.id===p.id))widowStart283(st,p);
 }
 // Работа кончилась до возраста конца работы — пособие, если положено (и в пенсионный возраст страны, если он раньше).
 if(st.job&&!jobHeld283()&&!st.ret&&am<endM)startClaim283(st);
 if(retireDue283(st)){
  st.ret={tick:t,cut:0,ageM:am};
  st.job=null;if(st.claim)st.claim.closed=t;
  const c=pensionCalc283();
  if(c.amount>=.5)log('Пенсия назначена',pensionText283(c),'Пенсия',true);
  else log('Пенсии нет','Стажа '+inCountry27536(s.country)+' не хватает на пенсию'+(table283(s.country)?.need?': нужно '+years(Math.ceil(bySex283(table283(s.country).need)))+', у вас '+yearsWord283(c.months):'')+'. '+assistLine283('Остаётся'),'Пенсия',true);
 }
 const c=st.claim;
 if(c&&!c.no&&!c.closed&&!c.ended&&c.months>0&&t>claimEnd283(c)){
  c.ended=t;
  if(c.cc===s.country)log('Пособие закончилось','Пособие по безработице больше не платят. '+assistLine283(),'Работа',true);
 }
}
// Своё дело и гонорары за месяц: выплаты владельцу и гонорары из базы налога 266 (taxes266) — скользящее среднее, как
// у образа жизни 282 (каждый месяц 1/12 нового); итоги года обнуляют базу — до обнуления в накопленное (rollYear ниже),
// закрытие дела — разовое, в среднее не идёт.
function irrNow283(){try{if(typeof tax266!=='function')return 0;const x=tax266();return fin283(x.business)+fin283(x.creative);}catch(e){return 0;}}
function irrPending283(st){const now=irrNow283(),I=st.irr;return {now,add:fin283(I.acc)+(I.last==null?0:Math.max(0,now-I.last))};}
// После расчёта месяца: стаж, годы в стране, последняя работа, супруг.
function end283(st){
 const t=s.clock.ticks,cc=s.country,r=()=>st.rec[cc]??={m:0,p:0,x:0};
 // Работа кончилась внутри месяца (после begin283): пособие — с этого месяца, запись — в этот же месяц.
 if(st.job&&!jobHeld283()&&!st.ret&&st.job.tick<t&&heroAgeM283()<workEndM283())startClaim283(st);
 const pend=irrPending283(st),I=st.irr;
 I.rate=fin283(I.rate)*11/12+pend.add/12;I.acc=0;I.last=pend.now;
 const own=owner283(),irrOn=own||pend.add>0;
 if(paidJob283()){
  const R=r();R.m++;R.p++;R.x+=fin283(s.job.salary)/Math.max(1,wage283(cc));
  st.wt.push(t);
  const q=s.job.contract45;
  st.job={sal:fin283(s.job.salary),cc,tick:t,title:s.job.title||'',until:q?.type==='fixed'&&Number.isFinite(q.until)?q.until:null};
  if(st.claim&&!st.claim.closed)st.claim.closed=t;
  st.idle=0;
 }else if(irrOn&&!jobHeld283()){
  // Своё дело (действующее) или гонорар в этом месяце — месяц стажа; заработок — среднее выплат и гонораров.
  const R=r();R.m++;R.p++;R.x+=fin283(I.rate)*12/Math.max(1,wage283(cc));
  st.idle=0;
 }else if(!jobHeld283()&&!st.ret){
  // Месяц с пособием — стаж (без заработка); месяц учёбы срок пособия не тратит. Месяц без работы с маленьким
  // ребёнком — стаж там, где страна засчитывает.
  const c=st.claim,on=!!(c&&!c.no&&!c.closed&&c.cc===cc&&t<=claimEnd283(c));
  const i=on?ubIndex283(c,t):-1;
  if(on&&studying283()&&i>=0&&i<c.months)c.pause=fin283(c.pause)+1;
  else if(on&&ubAmt283(c,i)>0)r().m++;
  else{
   const tb=table283(cc),limit=fin283(tb?.care);
   if(limit>0&&typeof ownChild53==='function'){
    const kid=s.people.filter(p=>p.alive&&ownChild53(p)&&p.age*12<limit&&(typeof childLocal55!=='function'||childLocal55(p))&&fin283(st.care[p.id])<limit).sort((a,b)=>a.age-b.age)[0];
    if(kid){st.care[kid.id]=fin283(st.care[kid.id])+1;r().m++;}
   }
  }
  st.idle=on?0:fin283(st.idle)+1;
 }
 st.res[cc]=fin283(st.res[cc])+1;
 st.wt=st.wt.filter(x=>x>t-72);
 const p=currentPartner();
 st.pt=p?{id:p.id,married:!!p.married}:null;
 // Новый брак прекращает вдовью пенсию навсегда.
 if(st.widow&&st.widow.stop==null&&p?.married&&p.id!==st.widow.id)st.widow.stop=t;
 st.am=heroAgeM283();
 st.tick=t;
}
// Итоги года обнуляют базу налога: что пришло до обнуления — в накопленное за месяц. Закрытие дела — не заработок.
if(typeof rollYear==='function'){
 const rollBase283=rollYear;
 rollYear=function(...args){
  let st=null;try{st=s&&!s.dead&&s.pension283?.v===1?s.pension283:null;if(st){st.irr??={last:null,acc:0,rate:0};const p=irrPending283(st);st.irr.acc=p.add;st.irr.last=p.now;}}catch(e){console.error(e);}
  const out=rollBase283.apply(this,args);
  try{if(st&&s?.pension283===st)st.irr.last=irrNow283();}catch(e){console.error(e);}
  return out;
 };
}
if(typeof closeEnterprise152==='function'){
 const closeBase283=closeEnterprise152;
 closeEnterprise152=function(...args){
  let st=null,p=null;try{st=s&&!s.dead&&s.pension283?.v===1?s.pension283:null;if(st){st.irr??={last:null,acc:0,rate:0};p=irrPending283(st);}}catch(e){console.error(e);}
  try{return closeBase283.apply(this,args);}
  finally{try{if(st&&p&&s?.pension283===st){st.irr.acc=p.add;st.irr.last=irrNow283();}}catch(e){console.error(e);}}
 };
}
// Вдовья пенсия по умершему супругу p, без записи; null — не положена.
function widowCalc283(p){
 const t=s.clock.ticks,cc=countries[p.country]?p.country:s.country,tb=table283(s.country),w=tb?.widow;
 if(!w||!(w.v>0))return null;
 const kids=s.people.filter(q=>q.alive&&(typeof ownChild53==='function'?ownChild53(q):q.role==='Ребенок')&&q.age<18);
 if(w.kids&&!kids.length)return null;
 const amt=w.v*npcPension283(p)/12;
 if(!(amt>=.5))return null;
 let until=null;
 if(w.kids)until=t+Math.max(...kids.map(q=>(18-q.age)*12));
 else if(s.age<45&&!kids.length)until=t+24;
 return {id:p.id,name:p.name,amt,cc,from:t,until,m:p.gender==='m'};
}
function widowStart283(st,p){
 st.pt=null;
 const w=widowCalc283(p);if(!w)return;
 st.widow=w;
 const amt=w.amt,cc=w.cc,until=w.until;
 const who=p.gender==='m'?'мужа':'жены';
 log('Вдовья пенсия','По пенсии '+who+' — '+p.name+' — '+money(amt*fx283(cc,s.country))+' в месяц'+(until!=null?' '+untilMonth283(until):'')+'. Если снова вступите в брак, её перестанут платить.','Пенсия',true);
}

// Месяц: назначения — до расчёта, стаж — после. Один раз за тик.
monthlyFinance=function(...args){
 charge283++;try{return monthlyFinance283.apply(this,args);}finally{charge283--;}
};
function monthlyFinance283(...args){
 let st=null;
 try{
  if(s&&!s.dead&&s.clock&&s.age>=18){st=st283();if(st&&st.tick===s.clock.ticks)st=null;}
  if(st)begin283(st);
 }catch(e){console.error(e);st=null;}
 const out=pensions283Base.monthlyFinance.apply(this,args);
 try{if(st&&s&&!s.dead&&s.pension283===st)end283(st);}catch(e){console.error(e);}
 return out;
}

// ---------- строки «Финансов», monthlyBudget, прогноз ----------

function benLines283(L){
 if(!L||L.minor||!s||s.dead||s.age<18)return L;
 try{
  const b=ben283(),i=L.inc.findIndex(l=>l.id==='own');
  if(!paidJob283()&&i>=0){
   const list=[];
   if(b.pension>=.5){const c=b.calc;list.push({label:'Пенсия',v:b.pension,kind283:'pension',note:c?.cut>0?'досрочная: −'+Math.round(c.cut*100)+'%':c&&c.legacy>=c.contrib&&c.legacy>=c.floor&&c.legacy>0?'прежняя сумма':c&&c.floor>c.net?'минимальная':''});}
   if(b.ub>=.5)list.push({label:'Пособие по безработице',v:b.ub,kind283:'ub',note:b.claim?untilMonth283(claimEnd283(b.claim)):''});
   if(b.assist>=.5)list.push({label:'Социальная помощь',v:b.assist,kind283:'assist',note:'пока на счёте меньше полугода расходов'});
   const ids=['own','ub283','assist283'];
   L.inc.splice(i,1,...list.map((l,k)=>({id:k?ids[['pension','ub','assist'].indexOf(l.kind283)]||'own'+k:'own',...l})));
  }
  if(b.widow>=.5){const w=widowInfo283(st283());L.inc.push({id:'widow283',label:'Вдовья пенсия',v:b.widow,kind283:'widow',note:'по пенсии '+(w.m?'мужа':'жены')+(w.until!=null?' · '+untilMonth283(w.until):'')});}
 }catch(e){console.error(e);}
 return L;
}
// Строки: lifestyle282 считает образ жизни по lifestyleBase282.lines27514 — пенсионные строки встают туда же, чтобы
// образ жизни их видел (без lifestyle282 — в lines27514).
if(typeof lifestyleBase282==='object'&&typeof lifestyleBase282.lines27514==='function'){
 const b=lifestyleBase282.lines27514;
 lifestyleBase282.lines27514=function(...args){return benLines283(b.apply(this,args));};
}else if(pensions283Base.lines27514){
 lines27514=function(...args){return benLines283(pensions283Base.lines27514.apply(this,args));};
}
// Прогноз меняет возраст и тик на время расчёта: состояние создаём заранее, снаружи. На месяц k прибавляем то, что
// накопит end283 до него: месяцы работы (пока работа есть — до её конца в прогнозе) и годы жизни в стране, — иначе
// пенсия в прогнозе была бы меньше факта на стаж последних месяцев.
let aug283=0;
function prevAm283(st){return Number.isFinite(st?.am)?st.am:heroAgeM283()-1;}
if(pensions283Base.at27514)at27514=function(k,fn,...rest){
 const base=pensions283Base.at27514;
 let st=null;
 try{if(s&&!s.dead){st=st283();}}catch(e){console.error(e);}
 // Работа кончается в месяц, когда возраст конца работы перейдён внутри прогноза (begin283); база снимает её только в
 // день рождения. Перейдён раньше (работает в 70 лет) — работа остаётся.
 /* 275.44: «прошлый месяц» — как в begin283 (st.am — возраст на конец прошлого расчёта): порог, перейдённый в ближайший
    месяц (k=1), тоже снимает работу (раньше am0 брался на нынешнем месяце, и на k=1 работа оставалась). */
 const am0=st&&s.age>=18?prevAm283(st):Infinity;
 const end=f=>typeof f!=='function'?f:function(){charge283++;try{if(s.job&&am0<workEndM283()&&heroAgeM283()>=workEndM283())s.job=null;return f.apply(this,arguments);}finally{charge283--;}};
 if(!st||aug283||!(k>1)||s.age<18)return base.call(this,k,end(fn),...rest);
 const cc=s.country,T=s.clock.ticks,sal=paidJob283()?fin283(s.job.salary):0,ws=[];
 // Месяцы работы до месяца k (срочный договор и конец работы по возрасту — внутри прогноза).
 aug283++;
 try{if(sal>0)for(let j=1;j<k;j++)if(base.call(this,j,end(()=>paidJob283())))ws.push(T+j);}finally{aug283--;}
 const w=ws.length,had=Object.prototype.hasOwnProperty.call(st.rec,cc),keep=had?{...st.rec[cc]}:null,hadRes=Object.prototype.hasOwnProperty.call(st.res,cc),res0=st.res[cc];
 const keepSt={wt:st.wt,job:st.job,idle:st.idle,tick:st.tick};
 aug283++;
 try{
  if(w>0){
   // То, что накопит end283 до месяца k: стаж, окно работы для пособия, последняя работа (с неё — пособие после конца
   // срочного договора), месяцы без работы — с последнего рабочего.
   const R=st.rec[cc]??={m:0,p:0,x:0};R.m+=w;R.p+=w;R.x+=w*sal/Math.max(1,wage283(cc));
   const q=s.job.contract45;
   st.wt=[...st.wt,...ws];st.job={sal,cc,tick:ws[w-1],title:s.job.title||'',until:q?.type==='fixed'&&Number.isFinite(q.until)?q.until:null};
   st.idle=0;st.tick=ws[w-1];
  }
  st.res[cc]=fin283(res0)+(k-1);
  return base.call(this,k,end(fn),...rest);
 }finally{
  aug283--;
  if(had)st.rec[cc]=keep;else delete st.rec[cc];
  if(hadRes)st.res[cc]=res0;else delete st.res[cc];
  st.wt=keepSt.wt;st.job=keepSt.job;st.idle=keepSt.idle;st.tick=keepSt.tick;
 }
};
// monthlyBudget: вдовья пенсия (доход героя — own27514 в fixes27514). На тике, который спишет месяц.
monthlyBudget=function(...args){
 const b=pensions283Base.monthlyBudget.apply(this,args);
 try{
  if(b&&s&&!s.dead&&s.age>=18&&s.clock){
   const x=s.clock,T=x.ticks;let w=0;
   try{x.ticks=T+1;w=widow283();}finally{x.ticks=T;}
   if(w>=.5){b.income+=w;b.free+=w;}
   b.widow283=w;
  }
 }catch(e){console.error(e);}
 return b;
};
// Прогноз: пометки «пенсия», «пособие закончится», «социальная помощь».
if(pensions283Base.forecast27514)forecast27514=function(n=6,...rest){
 const out=pensions283Base.forecast27514.call(this,n,...rest);
 try{
  if(!s||s.dead||s.age<18||!Array.isArray(out)||typeof at27514!=='function')return out;
  const kind=()=>{const b=ben283();return {p:b.pension>=.5,u:b.ub>=.5,a:b.assist>=.5};};
  let prev=kind(),said=out.some(r=>r.notes?.includes('пенсия'));
  for(const row of out){
   const k=at27514(row.k,kind,row.k>1?out[row.k-2].cash:s.cash);
   if(k.p&&!prev.p&&!said){row.notes.push('пенсия');said=true;}
   if(prev.u&&!k.u)row.notes.push('пособие закончится');
   if(k.a&&!prev.a)row.notes.push('социальная помощь');
   prev=k;
  }
 }catch(e){console.error(e);}
 return out;
};

// ---------- образ жизни 282 ----------

// Пособие и социальная помощь — регулярный доход, но привычный доход (s.lifestyle282.inc) они не поднимают: на них не
// привыкают жить шире. Пенсия и вдовья — как зарплата.
if(pensions283Base.month282)month282=function(L,level,from,...rest){
 const r=pensions283Base.month282.call(this,L,level,from,...rest);
 try{
  if(!r||!L)return r;
  const ub=(L.inc||[]).filter(l=>l.kind283==='ub'||l.kind283==='assist').reduce((n,l)=>n+fin283(l.v),0);
  if(ub>0){
   const st=s.lifestyle282,prev=fin283(from?from.inc:st?.inc),cap=Math.max(prev,r.reg-ub);
   if(r.habitInc>cap){
    const must=r.reg+r.irr-r.free;
    r.habitInc=cap;
    const raw=Math.max(0,r.share*Math.max(0,cap+r.irr-must));
    r.amount=raw>=.5?raw:0;
   }
  }
 }catch(e){console.error(e);}
 return r;
};
// Перед пенсией откладывают больше (282): до того возраста, когда у героя кончится заработок, — конец работы, если
// работает, или пенсионный возраст страны; на пенсии — прежняя доля.
if(typeof lifestyleAge282==='object')try{
 Object.defineProperty(lifestyleAge282,'retire',{configurable:true,enumerable:true,get(){
  try{if(!s||!s.clock)return 67;if(retired283())return 0;return s.job||ageReached283()?workEndAge283():heroRetire283();}catch(e){return 67;}
 }});
}catch(e){console.error(e);}

// ---------- окно «Пенсия и пособия» ----------

// Возраст у мужчин и женщин разный (в нынешнем году).
function sexDiff283(){return retireAge283(s.country,s.year,'m')!==retireAge283(s.country,s.year,'f');}
function earlyRule283(){
 const t=table283(s.country),e=t?.early;if(!e)return null;
 const ra=heroRetire283(),age=e.rel!=null?ra-e.rel:e.age;
 return {age:Math.max(0,Math.min(ra,age)),years:bySex283(e.years||0),cut:e.cut||0};
}
// Выйти на пенсию сейчас: можно ли, на сколько меньше, сколько.
function retireQuote283(){
 const st=st283();if(!st)return {ok:false,why:''};
 if(st.ret)return {ok:false,why:'Вы уже на пенсии'};
 const ra=heroRetire283(),am=heroAgeM283(),ram=Math.round(ra*12);
 let cut=0,early=false;
 if(am<ram){
  const e=earlyRule283();
  if(!e)return {ok:false,why:'Досрочно '+inCountry27536(s.country)+' на пенсию не выходят: пенсия '+ageText283(ra)};
  const y=stazhM283(st,s.country)/12;
  if(am<Math.round(e.age*12)||y<e.years)return {ok:false,why:'Досрочно — '+(e.age>0?ageText283(e.age):'в любом возрасте')+(e.years>0?' при стаже '+years(Math.ceil(e.years))+' (у вас '+yearsWord283(stazhM283(st,s.country))+')':'')};
  cut=Math.min(.6,e.cut*(ram-am)/12);early=true;
 }
 const c=pensionCalc283({cut,early});
 if(!(c.amount>=.5))return {ok:false,why:'Пенсии по стажу пока нет: '+yearsWord283(c.months)+' стажа',calc:c};
 return {ok:true,cut,early,calc:c,amount:c.amount};
}
// «с 65 лет», «с 61 года», «с 66 лет и 10 мес.» (родительный падеж после «с»).
function ageText283(a){
 let y=Math.floor(a+1e-9),m=Math.round((a-y)*12);if(m>=12){y++;m=0;}
 return 'с '+y+(y%10===1&&y%100!==11?' года':' лет')+(m?' и '+m+' мес.':'');
}
function retireNow283(){
 const q=retireQuote283();
 if(!q.ok){toast(q.why);return false;}
 const st=st283(),j=s.job,t=s.clock.ticks;
 if(j){
  const x=path16(),c=typeof company18==='function'?company18():null;
  x.experience.employment.push({title:j.title,profession:j.professionId||null,employerId:c?.id,end:t,reason:'retired283'});
  const a=x.jobApplications?.find(a=>a.id===j.application45);if(a&&a.status==='employed')a.status='ended';
  s.job=null;s.workHours=null;
 }
 st.ret={tick:t,cut:q.cut,early:q.early,ageM:heroAgeM283()};
 st.job=null;if(st.claim)st.claim.closed=t;
 log('Вы вышли на пенсию',(j?jobTitle270(j.title)+' — последний рабочий месяц. ':'')+pensionText283(pensionCalc283()),'Пенсия',true);
 return true;
}
function ubRule283(){
 const t=table283(s.country),u=t?.ub;
 if(!u)return 'Пособия по безработице '+inCountry27536(s.country)+' нет.';
 const W=wage283(s.country)/12,parts=[];
 if(u.flat!=null)parts.push('пособие по безработице — '+money((Array.isArray(u.flat)?u.flat[0]:u.flat)*W)+' в месяц');
 else parts.push('пособие по безработице — '+Math.round((Array.isArray(u.rate)?u.rate[0]:u.rate)*100)+'% зарплаты'+(u.cap!=null?', не больше '+money(u.cap*W)+' в месяц':''));
 const d=u.dur,max=typeof d==='number'?d:d.steps?d.steps.at(-1)[1]:d.max;
 parts.push((typeof d==='number'?'на '+d:'до '+max)+' мес., если за последние '+u.need[1]+' мес. работали не меньше '+u.need[0]+' мес.'); /* 275.44: «не меньше 12 мес.» */
 const q=u.quit;
 parts.push(!q?'тому, кто ушёл сам, — нет':q.rate!=null?'ушедшему самому — меньше и короче':q.wait?'ушедшему самому — через '+q.wait+' мес. ожидания':'и тому, кто ушёл сам');
 return 'Если потеряете работу: '+parts.join('; ')+'.';
}
/* 275.44: «По нынешнему стажу …»: без стажа — «Это минимальная пенсия: стажа пока нет» (не «0 средней зарплаты»),
   стаж сверх полного — «44 года, для полной хватает 30 лет». */
function pensionNowText283(c){
 const tb=table283(s.country);
 if(!(c.amount>=.5))return 'По нынешнему стажу пенсии пока нет'+(tb?.need?': нужно '+years(Math.ceil(bySex283(tb.need)))+' стажа, у вас '+yearsWord283(c.months):'')+'.';
 const head='По нынешнему стажу — около '+money(c.amount)+' в месяц';
 if(c.floor>0&&c.floor>=c.net&&c.contrib<.5)return head+'. Это минимальная пенсия: '+(c.months<12?'стажа пока нет':'на большую стажа не хватает (стаж — '+yearsWord283(c.months)+')')+'.';
 /* 275.44 (по проверке): средний заработок — по своему стажу или, если его здесь нет, по иностранному; нет заработка —
    без оборота о нём; базовая пенсия по годам жизни в стране — своей фразой. */
 const x=c.x||c.parts.find(p=>p.x>0)?.x||0,hb=c.parts.find(p=>p.cc===s.country&&p.base&&p.amount>=.5);
 if(hb)return head+(hb.amount<c.amount-.5?', из неё '+money(hb.amount)+' — базовая':': базовая')+' пенсия за '+yearsWord283(hb.years*12)+' жизни '+inCountry27536(s.country)+'.';
 return head+': стаж '+stazh283(c.months,c.full)+(x>0?', средний заработок — '+xWord283(x):'')+'.'+(c.floor>=c.contrib&&c.floor>0?' Это минимальная пенсия.':'');
}
function pensionMenu283(){
 const st=st283();if(!st)return;
 const b=ben283(),lines=[];
 if(retired283()){
  const c=pensionCalc283();
  lines.push(c.amount>=.5?'Пенсия — '+pensionText283(c):'Пенсии нет: стажа не хватает. '+assistLine283('Остаётся'));
  if(paidJob283())lines.push('Пока работаете, пенсия не приходит.');
 }else{
  const ra=heroRetire283(),c=pensionCalc283({early:false}),e=earlyRule283();
  lines.push(dot283('Пенсия '+inCountry27536(s.country)+' — '+ageText283(ra)+(sexDiff283()?(s.gender==='f'?' (для женщин)':' (для мужчин)'):''))+(s.job?' '+dot283('Если работать дальше, работа сама закончится '+ageText283(workEndAge283()).replace(/^с /,'в ').replace(/ года( и|$)/,' год$1')):''));
  lines.push(pensionNowText283(c));
  lines.push(e?'Досрочно — '+(e.age>0?ageText283(e.age):'в любом возрасте')+(e.years>0?' при стаже '+years(Math.ceil(e.years)):'')+(e.cut>0?', пенсия меньше на '+(Math.round(e.cut*1000)/10).toLocaleString('ru-RU')+'% за каждый год раньше — навсегда':', без снижения')+'.':'Досрочного выхода нет.');
  if(st.est)lines.push(estText283(st));
 }
 if(b.ub>=.5)lines.push('Пособие по безработице — '+claimText283(b.claim));
 else if(!retired283())lines.push(ubRule283());
 if(b.assist>=.5)lines.push('Социальная помощь — '+money(b.assist)+' в месяц, пока на счёте меньше полугода расходов.');
 if(b.widow>=.5)lines.push('Вдовья пенсия — '+money(b.widow)+' в месяц.');
 const q=retireQuote283(),opts=[];
 if(!st.ret)opts.push({label:'Выйти на пенсию'+(q.ok?' · '+money(q.amount)+'/мес.':''),disabled:!q.ok,hint:q.ok?(q.early?'досрочно: −'+Math.round(q.cut*100)+'% навсегда':'')+(s.job?(q.early?' · ':'')+'работа закончится':''):q.why,
  fn:()=>{if(retireNow283())pensionMenu283();}});
 opts.push({label:'Назад к финансам',fn:financeMenu});
 show('Пенсия и пособия',lines.join(' '),opts);
}
function pensionHint283(){
 try{
  const b=ben283();
  if(b.pension>=.5)return 'пенсия '+money(b.pension)+'/мес.';
  if(b.ub>=.5)return 'пособие '+money(b.ub)+'/мес. '+untilMonth283(claimEnd283(b.claim));
  return 'пенсия '+ageText283(heroRetire283())+' · сейчас вышло бы ≈ '+money(pensionCalc283({early:false}).amount)+'/мес.';
 }catch(e){return '';}
}
if(pensions283Base.financeOpts2734)financeOpts2734=function(opts,...rest){
 const list=pensions283Base.financeOpts2734.call(this,opts,...rest);
 if(!s||s.age<18||s.dead||!Array.isArray(list))return list;
 try{
  const o={label:'Пенсия и пособия',hint:pensionHint283(),fn:pensionMenu283},out=[...list];
  const i=out.findIndex(x=>x&&x.label==='Автоплатежи: приоритеты и лимиты');
  if(i>=0)out.splice(i,0,o);else out.push(o);
  return out;
 }catch(e){console.error(e);return list;}
};
if(pensions283Base.financeBuild2734)financeBuild2734=function(ctx,...rest){
 const card=pensions283Base.financeBuild2734.call(this,ctx,...rest);
 if(!s||s.age<18||s.dead||!card)return card;
 try{
  card.settings=[...(card.settings||[]),'Пенсия и пособия'];
  // «Приходит»: не «пенсия»/«пособие» по возрасту, а что приходит на деле.
  const b=ben283(),row=card.rows?.find(x=>x.label==='Приходит');
  if(row&&!paidJob283()&&typeof row.note==='string'){
   const what=[b.pension>=.5?'пенсия':'',b.ub>=.5?'пособие по безработице':'',b.assist>=.5?'социальная помощь':'',b.widow>=.5?'вдовья пенсия':''].filter(Boolean);
   const rest=row.note.split(' · ').filter(x=>x&&x!=='пенсия'&&x!=='пособие'&&!what.includes(x));
   row.note=[...what,...rest].join(' · ');
  }
  card.more=card.more||[];
  card.more.push({title:'Пенсия',text:retired283()?(b.pension>=.5?'Пенсия — '+money(b.pension)+' в месяц.':'Пенсии нет: стажа не хватило.')+' Подробнее — «Пенсия и пособия».':
   dot283('Пенсия '+inCountry27536(s.country)+' — '+ageText283(heroRetire283()))+' По нынешнему стажу — около '+money(pensionCalc283({early:false}).amount)+' в месяц (стаж '+stazh283(pensionCalc283({early:false}).months,table283(s.country)?.full||40).replace(' для полной пенсии','')+'). Подробнее и досрочный выход — «Пенсия и пособия».'});
 }catch(e){console.error(e);}
 return card;
};

// ---------- продолжение жизни, открытие сохранения ----------

// Новая жизнь в продолжении (continue274): стаж нового героя — оценка, как у старого сохранения, по его возрасту и работе.
// Работал человек в прежней жизни (agency55.job, finance17) или был на пенсии (aging58) — стаж с 22 лет по его доле
// средней зарплаты (из пенсии 0,38 — обратно), его пенсия остаётся не меньше прежней.
function npcCareer283(st,R){
 if(!R||s.age<19)return;
 const x0=fin283(R.agency55?.job?.incomeRatio||R.finance17?.incomeRatio||R.bio27?.job?.incomeRatio||0);
 const pr=fin283(R.aging58?.retired?R.aging58.pensionRatio:R.bio27?.pension||0);
 if(!st.est&&(x0>0||pr>0)){
  const m=Math.max(0,Math.round((Math.min(heroAgeM283(),workEndM283())-264)*.85));
  const x=Math.max(.3,Math.min(4,x0>0?x0:pr/.38));
  if(m>0){st.rec[s.country]={m,p:m,x:m*x};st.est=true;st.estY=s.year;}
 }
}
if(pensions283Base.transformLife274)transformLife274=function(F,O,R,...rest){
 const out=pensions283Base.transformLife274.call(this,F,O,R,...rest);
 // Прежняя пенсия «0,38» (ret.legacy) — только у старого сохранения: новый герой получает пенсию по правилам 283 со стажем
 // из своей прежней жизни (npcCareer283); назначит её begin283 со своей записью.
 try{if(s){s.pension283=null;const st=st283();if(st){st.ret=null;npcCareer283(st,R);}}}catch(e){console.error(e);}
 return out;
};
if(pensions283Base.loadCharacter)loadCharacter=function(...args){
 const out=pensions283Base.loadCharacter.apply(this,args);
 try{if(s&&!s.dead)st283();}catch(e){console.error(e);}
 return out;
};
try{if(typeof s!=='undefined'&&s&&!s.dead)st283();}catch(e){}
