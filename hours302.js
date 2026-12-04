'use strict';
// 302: «Часы через согласование» (просьба владелицы 79, решение 104 — отпуск за свой счёт оставить; план
// docs/plans/jobs/plan-0212.md 3.3). Числа и слова — hours302-data.js; страна — jobs299[cc].flex и .pt.
//
// Было: часы работы менялись сразу и как угодно (окно «Рабочая неделя», кнопки «Работа: 30 ч/нед. (75% ставки)» в окне
// «Неделя не сходится») — после отказа на полную ставку можно было устроиться на половину и в тот же месяц сменить её на
// полную.
// Стало:
// • Любая смена часов — просьба руководителю (ask302). Ответ — в начале следующего месяца (uk, fr — через месяц;
//   flex.ans), в ходе месяца, до расчёта денег (begin302 — внешняя обёртка monthlyFinance). Шанс — odds302: право страны
//   (flex.right, после flex.since месяцев и от flex.size человек), норма неполной ставки (pt), повод (ребёнок до 12 рядом,
//   уход за родным, здоровье, учёба), первые полгода, наняли на неполную и просите больше, размер организации, ступень
//   275.24, результаты, «завал» в отделе (h2752 по компании и месяцу), деньги компании. Бросок и исход ставятся при
//   просьбе (h2752, случайные числа игры не тратятся) и хранятся: на карточке шанс = бросок.
// • Ответы: «да»; «да, но на полгода» (возврат сам — план z.plan); «да, но ступенью ниже» (ступень 3+, меньше 75% ставки:
//   rank27524 − 1, зарплата × множитель ступени, название лестницы на ступень ниже); «нет, завал — возьмите отпуск за свой
//   счёт» (пункт «Ожидают ответа» на 2 мес.); «нет» (настроение −2). Повтор — через полгода после ответа.
// • Отпуск за свой счёт 1–3 мес. (просьба или предложение руководителя): место держат, зарплаты нет (own27514 и
//   settleLiving32), дороги нет (transport16 своей работы, commuteMinutes), неделя 276 без работы (schedule23), стаж 283 —
//   месяц без заработка (end283), пособия нет (работа есть), больничного 284 в отпуске нет (startSick284, sickMonth284,
//   sickEnds284), образ жизни 282 видит доход 0 (строки).
// • Деньги — одна функция payMul302(tick): множитель зарплаты на тике (ждущий ответ, возврат через полгода, отпуск) для
//   строки «Финансов», monthlyBudget (at27514), прогноза и месяца (в месяце шаги уже применены — множитель 1, у отпуска 0).
//   Индекс 294 (j.idx294) множит ту же зарплату — порядок не важен.
// Хук стенда window.__hours302Now (только под navigator.webdriver) — прежнее мгновенное поведение для старых тестов.
// В сохранении: s.hours302 {ask, last, plan, leave, offer, hist, tick}, у работы hire302 {h, t}.

const B302={hoursMenu,own27514,monthlyFinance,monthlyBudget,schedule23,transport16,startJob16,decisionItems24,decisionRecord24,
 decisionActive24,openDecision24,
 settleLiving32:typeof settleLiving32==='function'?settleLiving32:null,
 forecast27514:typeof forecast27514==='function'?forecast27514:null,
 lineLabelWork276:typeof lineLabelWork276==='function'?lineLabelWork276:null,
 jobHours27516:typeof jobHours27516==='function'?jobHours27516:null,
 commuteMinutes:typeof commuteMinutes==='function'?commuteMinutes:null,
 end283:typeof end283==='function'?end283:null,
 startSick284:typeof startSick284==='function'?startSick284:null,
 sickMonth284:typeof sickMonth284==='function'?sickMonth284:null,
 sickEnds284:typeof sickEnds284==='function'?sickEnds284:null,
 lightenOptions276:typeof lightenOptions276==='function'?lightenOptions276:null,
 overtime:typeof overtime==='function'?overtime:null,
 projectMenu32:typeof projectMenu32==='function'?projectMenu32:null,
 beginProject32:typeof beginProject32==='function'?beginProject32:null,
 finishTask:typeof finishTask==='function'?finishTask:null,
 jobResp27524:typeof jobResp27524==='function'?jobResp27524:null,
 mustFree277:typeof mustFree277==='function'?mustFree277:null,
 topic270:typeof topic270==='function'?topic270:null,
 transformLife274:typeof transformLife274==='function'?transformLife274:null};
const C302=hours302Cfg,T302=hours302Texts;

// ---------- мелочи ----------

function now302(){try{return !!(window.__hours302Now&&navigator.webdriver);}catch(e){return false;}}
function fin302(v){v=+v;return Number.isFinite(v)?v:0;}
function clamp302(p){return Math.max(C302.min,Math.min(C302.max,p));}
function full302(j=s?.job){return j?.fullHours28||40;}
function cur302(){return s?.workHours||full302();}
function co302(j=s?.job){if(!j)return null;return j.company18?.id||('job|'+(j.employer||'')+'|'+(j.professionId||''));}
function cc302(j=s?.job){return j?.workplace?.country||s.country;}
function flex302(cc){const r=typeof jobs299==='object'&&jobs299?jobs299[cc]:null;return r?.flex||{right:'none',since:0,size:0,ans:1,ok:.4};}
function pt302(cc){const r=typeof jobs299==='object'&&jobs299?jobs299[cc]:null;return Number.isFinite(r?.pt)?r.pt:C302.pt.mid;}
function rd302(){return s?.hours302||null;}
function st302(){const z=s.hours302??={};z.plan??=[];z.hist??=[];if(!('ask' in z))z.ask=null;return z;}
// Месяц, который сейчас покажут: внутри хода времени — нынешний тик, на экране — ближайший месяц (как больничный 284).
function shown302(){return typeof shownTick284==='function'?shownTick284():s.clock.ticks+1;}
function sign302(d){const n=Math.round(d*100);return (n>0?'+':'−')+Math.abs(n);}
function pctTxt302(p){return typeof pct273==='function'?pct273(p):Math.round(p*100)+'%';}
function inM302(t){return typeof inMonth273==='function'?inMonth273(t):'через '+(t-s.clock.ticks)+' мес.';}
function sinceM302(t){return typeof sinceMonth273==='function'?sinceMonth273(t):'через '+(t-s.clock.ticks)+' мес.';}
function untilM302(t){return typeof untilMonth273==='function'?untilMonth273(t):'ещё '+(t-s.clock.ticks+1)+' мес.';}
function month302(t){return typeof dateLabel86==='function'?String(dateLabel86(t)).toLowerCase():inM302(t);}
function span302(n){return typeof span273==='function'?span273(n):n+' мес.';}
function perMonth302(v){return money(fin302(v)/12)+'/мес.';}
function workOk302(){return !!s?.job&&(typeof permission16!=='function'||permission16(s.country,'work'));}
function company302(j=s?.job){
 const c=j?.company18||{};
 return {months:Number.isFinite(c.months)?c.months:Math.round((j?.tenure||0)*12),size:c.size||'medium',perf:Number.isFinite(c.performance)?c.performance:60,fin:Number.isFinite(c.finance)?c.finance:60};
}
function rank302(j=s?.job){try{return typeof rank27524==='function'?rank27524(j):1;}catch(e){return 1;}}
// Множитель зарплаты при понижении ступени (275.24: множители ступеней band27524.rank).
function rankMul302(j=s?.job){
 const r=rank302(j);
 if(r<2||typeof band27524!=='object')return 1;
 const R=band27524.rank;return R[r-2]/R[r-1];
}
function peak302(co,t){return typeof h2752==='function'&&h2752('302|peak|'+co+'|'+t)<C302.peak.share;}
// Поводы, которые есть сейчас (по тому, что игра хранит), — по силе.
function reasons302(){
 const out=[];
 try{if(typeof ownChildren55==='function'&&ownChildren55().some(p=>p.age<12&&(typeof childLocal55!=='function'||childLocal55(p))))out.push('child');}catch(e){}
 try{if(typeof elderSelfHours58==='function'&&elderSelfHours58()>0)out.push('care');}catch(e){}
 try{if(s.illness||fin302(s.health)<40)out.push('health');}catch(e){}
 try{const t=typeof path16==='function'?path16().study:null;if(t&&t.status!=='paused'||s.studyTrack&&!s.studyTrack.paused)out.push('study');}catch(e){}
 return out.sort((a,b)=>C302.reason[b]-C302.reason[a]);
}

// ---------- шанс ----------

// kind: 'hours' (h — сколько часов просите) или 'leave'. Чистая: ничего не пишет.
function odds302(kind,h,t=s.clock.ticks){
 const j=s?.job;if(!j)return null;
 const cc=cc302(j),F=flex302(cc),full=full302(j),cur=cur302(),co=co302(j),c=company302(j),P=T302.parts;
 const parts=[],notes=[],add=(k,d,label)=>{if(Math.abs(d)>=.005)parts.push({k,d,label});};
 const peak=peak302(co,t),rs=reasons302(),dir=kind==='leave'?'leave':h>cur?'up':'down';
 let base=0,right=F.right,law=false;
 if(dir==='down'){
  if(right==='law'&&F.since>0&&c.months<F.since){right='req';notes.push(P.rightLate.replace('{N}',F.since));}
  if(right==='law'&&F.size>0&&c.size==='small'){right='req';notes.push(P.rightSmall);}
  base=((C302.right[right]??C302.right.none)+fin302(F.ok))/2;
  const d=(pt302(cc)-C302.pt.mid)*C302.pt.k;add('pt',d,d>0?P.pt:P.ptRare);
  if(c.months<C302.newbie.months)add('newbie',C302.newbie.down,P.newbie);
  if(rs[0])add(rs[0],C302.reason[rs[0]],P[rs[0]]);
  if(C302.size[c.size])add(c.size,C302.size[c.size],P[c.size]);
  const r=rank302(j);if(r>=3)add('rank',C302.rank*(r-2),P.rank);
  add('perf',(c.perf-60)/C302.perf,P.perf.replace('{N}',Math.round(c.perf)));
  if(peak)add('peak',C302.peak.down,P.peak);
  if(h<=full*.5)add('half',C302.half,P.half);
  law=right==='law'&&rs[0]==='child';
 }else if(dir==='up'){
  base=C302.up;
  if(c.months<C302.newbie.months){add('newbie',C302.newbie.up,P.newbie);if(j.hire302&&j.hire302.h<full)add('hiredPart',C302.hiredPart,P.hiredPart);}
  if(c.fin<C302.poor.below)add('poor',C302.poor.up,P.poor);
  if(peak)add('peakUp',C302.peak.up,P.peakUp);
  if(C302.sizeUp[c.size])add(c.size+'Up',C302.sizeUp[c.size],P[c.size]);
  add('perf',(c.perf-60)/C302.perf,P.perf.replace('{N}',Math.round(c.perf)));
 }else{
  base=C302.leave+(fin302(F.ok)-.5)/2;
  if(c.months<C302.newbie.months)add('newbie',C302.newbie.leave,P.newbie);
  if(rs[0])add(rs[0],C302.leaveReason,P[rs[0]]);
  if(C302.sizeLeave[c.size])add(c.size,C302.sizeLeave[c.size],P[c.size]);
  add('perf',(c.perf-60)/C302.perf,P.perf.replace('{N}',Math.round(c.perf)));
  if(peak)add('peak',C302.peak.leave,P.peak);
 }
 let p=clamp302(base+parts.reduce((n,x)=>n+x.d,0));
 if(law&&p<C302.childLaw){p=Math.min(C302.max,C302.childLaw);notes.push(P.childLaw);}
 return {p,base,parts,notes,dir,right,peak,reason:rs[0]||null,cc,ans:Math.max(1,Math.round(fin302(F.ans))||1),rank:rank302(j),full,cur,h:kind==='leave'?cur:h,co};
}
// Исход — при просьбе, по зерну (h2752): тот же бросок, что обещал шанс на карточке.
function decide302(o,kind,t){
 const key='302|'+o.co+'|'+t+'|'+kind+'|'+o.h,roll=h2752(key+'|roll'),sub=h2752(key+'|sub'),yes=roll<o.p;
 let out;
 if(kind==='leave')out=yes?'yes':'no';
 else if(yes){
  if(o.dir==='down'&&o.rank>=3&&o.h/o.full<.75&&sub<C302.rankShare)out='rank';
  else if(o.dir==='down'&&o.right!=='law'&&sub>1-C302.tempShare)out='temp';
  else if(o.dir==='up'&&o.peak&&sub<C302.tempUp)out='temp';
  else out='yes';
 }else out=o.dir==='down'&&s.age>=18&&(o.peak||sub<C302.offerShare)?'offer':'no';
 return {roll,out};
}
// Почему кнопка серая (пусто — можно просить).
function why302(kind,h){
 const j=s?.job;if(!j)return 'Сначала нужна работа';
 if(typeof parentalLeave54==='function'&&parentalLeave54('player'))return 'Рабочие часы можно обсудить после декрета';
 try{if(typeof workRightLost2756==='function'&&workRightLost2756())return 'Пока нет права работать';}catch(e){}
 const z=rd302(),co=co302(j),t=s.clock.ticks;
 if(z?.ask&&z.ask.co===co)return 'Руководитель ответит '+inM302(z.ask.due);
 const L=z?.leave;
 if(L&&L.co===co&&t<L.from+L.n)return 'Вы в отпуске за свой счёт '+untilM302(L.from+L.n-1);
 if(z?.last&&z.last.co===co&&t<z.last.t+C302.again)return 'Руководитель уже отвечал · снова — '+sinceM302(z.last.t+C302.again);
 if(kind==='leave'&&s.age<18)return 'До 18 лет отпуска за свой счёт нет';
 if(kind==='hours'){
  if(h===cur302())return 'Сейчас столько';
  const limit=typeof workLimit28==='function'?workLimit28(s.country):80;
  if(h>limit)return limit>0?'С вашими документами можно работать не больше '+Math.floor(limit)+' ч/нед.':'С вашими документами работать нельзя'; /* 275.67: по-человечески */
 }
 return '';
}
function whyText302(o){
 const P=T302.parts,cn=typeof inCountry27536==='function'?inCountry27536(o.cc):'в стране';
 const up=o.parts.filter(x=>x.d>0),dn=o.parts.filter(x=>x.d<0);
 const list=a=>a.map(x=>x.label.charAt(0).toLowerCase()+x.label.slice(1)+' ('+sign302(x.d)+')').join(', ');
 const out=['Как обычно '+cn+': '+pctTxt302(clamp302(o.base))+'.'];
 if(up.length)out.push('Выше: '+list(up)+'.');
 if(dn.length)out.push('Ниже: '+list(dn)+'.');
 for(const n of o.notes)out.push(n+'.');
 return out.join(' ');
}
function rightText302(o){
 const cn=typeof inCountry27536==='function'?inCountry27536(o.cc):'в стране';
 const t=T302.right[flex302(o.cc).right]||T302.right.none;
 return cn.charAt(0).toUpperCase()+cn.slice(1)+' '+t+'.';
}

// ---------- деньги: один множитель на тик ----------

// Декрет героя (family54): идёт на тиках < l.ends. Ответ руководителя, пришедший в декрет, ждёт его конца (due302);
// отпуск за свой счёт, на который пришёлся декрет, декретные не обнуляет (leaveEff302).
function decreeEnd302(){try{const l=typeof parentalLeave54==='function'?parentalLeave54('player'):null;return l&&Number.isFinite(l.ends)?l.ends:null;}catch(e){return null;}}
function decreeAt302(t){const e=decreeEnd302();return e!=null&&t<e;}
function due302(A){const e=decreeEnd302();return e!=null&&A.due<e?e:A.due;}
// Отпуск за свой счёт на тике t — для денег и прогноза: идущий или одобренный ответом, который придёт до t.
function leaveAt302(t){
 const z=rd302(),j=s?.job;if(!z||!j)return false;
 if(leaveNow302(t))return true;
 const A=z.ask,d=A?due302(A):0;
 return !!(A&&A.kind==='leave'&&A.out==='yes'&&A.co===co302(j)&&t>=d&&t<d+A.n);
}
// Только наступивший (ответ получен или отпуск взят по предложению) — для экрана и недели: ждущий ответ не подсказывает исход.
function leaveNow302(t){
 const z=rd302(),j=s?.job;if(!z||!j)return false;
 const L=z.leave;
 return !!(L&&L.co===co302(j)&&t>=L.from&&t<L.from+L.n);
}
// Отпуск, который действует на деньги: в декрет — декрет.
function leaveEff302(t){return leaveAt302(t)&&!decreeAt302(t);}
function leaveEnd302(t){
 const z=rd302(),j=s?.job;if(!z||!j)return null;
 const L=z.leave;
 return L&&L.co===co302(j)&&t>=L.from&&t<L.from+L.n?L.from+L.n-1:null;
}
// Шаги часов, которые ещё не применены и наступят к тику t (ответ «да», возврат через полгода), — по порядку.
function steps302(t){
 const z=rd302(),j=s?.job;if(!z||!j)return [];
 const co=co302(j),ev=[];
 for(const p of z.plan||[])if(p.co===co&&p.t<=t)ev.push({t:p.t,h:p.h,kind:'back'});
 const A=z.ask;
 if(A&&A.kind==='hours'&&A.co===co&&['yes','rank','temp'].includes(A.out)){
  const d=due302(A);
  if(d<=t){
   ev.push({t:d,h:A.to,rank:A.out==='rank',kind:'ask'});
   if(A.out==='temp'&&d+C302.temp<=t)ev.push({t:d+C302.temp,h:null,kind:'back',rel:true});
  }
 }
 return ev.sort((a,b)=>a.t-b.t);
}
function chain302(t){
 let h=cur302(),mul=1,before=null;
 for(const e of steps302(t)){
  const to=e.rel?before:e.h;
  if(e.kind==='ask')before=h;
  if(to>0&&h>0)mul*=to/h;
  if(e.rank)mul*=rankMul302();
  if(to>0)h=to;
 }
 return {mul,h};
}
// Множитель зарплаты месяца t относительно нынешней s.job.salary.
function payMul302(t){
 if(!s?.job||!s.hours302)return 1;
 if(leaveEff302(t))return 0;
 return chain302(t).mul;
}

// ---------- просьба ----------

function ask302(kind,h,n=0){
 if(!s?.job)return false;
 if(now302()&&kind==='hours'){if(typeof setWorkHours276==='function')return setWorkHours276(h);return false;}
 if(typeof company18==='function')company18();
 const why=why302(kind,h);if(why){toast(why+'.');return false;}
 const t=s.clock.ticks,o=odds302(kind,h,t);if(!o)return false;
 const d=decide302(o,kind,t),z=st302();
 z.ask={id:'h302-'+t,kind,t,due:t+o.ans,co:o.co,from:o.cur,to:kind==='leave'?o.cur:h,n:kind==='leave'?Math.max(1,Math.min(3,n|0)):0,
  p:o.p,roll:d.roll,out:d.out,dir:o.dir,nk:negKey302(o),peak:!!o.peak,v:302};
 save();
 toast((kind==='leave'?'Просьба об отпуске отправлена':'Просьба отправлена')+': руководитель ответит '+inM302(z.ask.due)+'.');
 return true;
}
// Применить часы (и понижение ступени) к работе — так же, как прежнее окно: зарплата пропорционально часам.
function apply302(h,rank){
 const j=s.job;if(!j)return;
 const full=full302(j),cur=cur302();
 if(h>0&&h!==cur){j.salary*=h/cur;s.workHours=j.hours28=h;j.fraction28=h/full;}
 if(rank){
  const r=rank302(j);
  if(r>=2&&typeof band27524==='object'){
   j.salary*=rankMul302(j);
   if(typeof ladderTitle27524==='function'&&j.title===ladderTitle27524(j,r))j.title=r-1>=2?ladderTitle27524(j,r-1):(prof27524(j)?.title||j.title);
   const had=Number.isFinite(j.rank27524);
   j.rank27524=r-1;j.rankSince27524=j.company18?.months??0;
   if(!had||j.noResp302!=null)j.noResp302=r-1;
  }
 }
 s.hoursJob=j.title;
}
function mood302(d){if(Number.isFinite(s.mood))s.mood=Math.max(0,Math.min(100,s.mood+d));}
function title302(j=s.job){return typeof jobTitle270==='function'?jobTitle270(j.title):j.title;}
// Самая большая помеха из тех, о которых руководитель может сказать словами (ключ T302.no).
function negKey302(o){
 const neg=(o?.parts||[]).filter(x=>x.d<0&&T302.no[x.k]).sort((a,b)=>a.d-b.d)[0];
 return neg?.k||'base';
}
function answer302(A,t){
 const z=st302(),j=s.job,W=T302.titles;
 z.ask=null;z.last={t,co:A.co};
 z.hist.push({t,kind:A.kind,to:A.to,n:A.n,out:A.out,p:A.p});z.hist=z.hist.slice(-12);
 // Слова руководителя при отказе — по самой большой помехе на карточке в момент просьбы (A.nk).
 const no=T302.no[A.nk]||T302.no.base;
 if(A.kind==='leave'){
  if(A.out==='yes'){
   z.leave={co:A.co,from:t,n:A.n,t};
   log(W.leave,'Руководитель отпускает вас на '+span302(A.n)+' — '+untilM302(t+A.n-1)+'. Место за вами, зарплаты эти месяцы нет.','Работа');
  }else{
   mood302(C302.mood.no);
   log(W.leaveNo,'Просьба об отпуске за свой счёт: '+no+' Снова попросить можно '+sinceM302(t+C302.again)+'.','Работа');
  }
  return;
 }
 if(['yes','rank','temp'].includes(A.out)){
  const before=cur302(),old=title302(j),r0=rank302(j);
  apply302(A.to,A.out==='rank');
  const pay='Зарплата — '+perMonth302(j.salary);
  if(A.out==='temp'){
   z.plan.push({t:t+C302.temp,h:before,co:A.co,id:'hb302-'+t});
   log(W.temp,'Руководитель согласился на '+A.to+' ч/нед., но только на полгода — '+untilM302(t+C302.temp-1)+', потом снова '+before+' ч/нед. '+pay,'Работа');
  }else if(A.out==='rank'){
   const now=title302(j);
   log(W.rank,'Руководитель согласился на '+A.to+' ч/нед., но вместе с часами — ступенью ниже'+(now!==old?': «'+now+'» вместо «'+old+'»':'')+(r0-1<=1?', команды больше нет':'')+'. '+pay,'Работа');
  }else log(W.yes,'Руководитель согласился: '+sinceM302(t)+' — '+A.to+' ч/нед. '+pay,'Работа');
  return;
 }
 if(A.out==='offer'){
  z.offer={id:'ho302-'+t,co:A.co,t,expires:t+C302.offerKeep};
  mood302(-1);
  log(W.no,'Просьба о '+A.to+' ч/нед.: '+(A.peak?T302.offerLine:T302.offerLineCalm)+' Отпуск можно взять '+untilM302(t+C302.offerKeep)+'.','Работа');
  return;
 }
 mood302(C302.mood.no);
 log(W.no,'Просьба о '+A.to+' ч/нед.: '+no+' Снова попросить можно '+sinceM302(t+C302.again)+'.','Работа');
}
// Начало месяца (внешняя обёртка monthlyFinance, до денег): ответы, возврат часов, конец отпуска.
function begin302(){
 const z=s.hours302;if(!z)return;
 const t=s.clock.ticks;if(z.tick===t)return;z.tick=t;
 const j=s.job,co=co302(j);
 if(!j){z.ask=null;z.plan=[];z.leave=null;z.offer=null;return;}
 if(z.ask&&z.ask.co!==co)z.ask=null;
 z.plan=(z.plan||[]).filter(p=>p.co===co);
 if(z.leave&&z.leave.co!==co)z.leave=null;
 if(z.offer&&(z.offer.co!==co||t>z.offer.expires))z.offer=null;
 if(z.leave&&t>=z.leave.from+z.leave.n){
  z.leave=null;
  log(T302.titles.leaveEnd,'Отпуск кончился — вы снова на работе: '+cur302()+' ч/нед. Зарплата — '+perMonth302(j.salary),'Работа');
 }
 const ev=[];
 for(const p of z.plan)if(p.t<=t)ev.push({t:p.t,p});
 if(z.ask&&due302(z.ask)<=t)ev.push({t:due302(z.ask),a:z.ask});
 ev.sort((a,b)=>a.t-b.t);
 for(const e of ev){
  if(e.p){
   z.plan=z.plan.filter(x=>x!==e.p);
   apply302(e.p.h,false);
   log(T302.titles.back,'Полгода прошли: снова '+e.p.h+' ч/нед. Зарплата — '+perMonth302(s.job.salary),'Работа');
  }else answer302(e.a,t);
 }
}
function takeLeave302(n){
 const z=rd302(),o=z?.offer,j=s?.job;
 if(!o||!j||o.co!==co302(j)||s.clock.ticks>o.expires)return toast('Предложение уже не в силе.'); /* 275.67 */
 if(s.age<18||decreeAt302(s.clock.ticks))return toast(s.age<18?'До 18 лет отпуска за свой счёт нет.':'Во время декрета отпуск за свой счёт не нужен.');
 n=Math.max(1,Math.min(3,n|0));
 const from=s.clock.ticks+1;
 z.leave={co:o.co,from,n,t:s.clock.ticks,offer:1};z.offer=null;
 log(T302.titles.leave,'Вы берёте отпуск за свой счёт на '+span302(n)+' — '+untilM302(from+n-1)+'. Место за вами, зарплаты эти месяцы нет.','Работа');
 save();render();
 return true;
}

// ---------- окна ----------

function hoursOpts302(){
 const j=s.job,full=full302(j),cur=cur302(),limit=typeof workLimit28==='function'?workLimit28(s.country):80;
 const set=new Set([.25,.5,.75,1].map(f=>Math.round(full*f)));
 const capped=Math.floor(limit);if(capped>0&&capped<full)set.add(capped);
 return [...set].sort((a,b)=>a-b).map(h=>{
  const why=why302('hours',h),o=why?null:odds302('hours',h);
  return {label:h+' ч/нед. · '+money(j.salary*h/cur)+'/год',disabled:!!why,why:h===cur?'сейчас':why,
   hint:h===cur?'сейчас':why?'':money(j.salary*h/cur/12)+'/мес. · шанс '+pctTxt302(o.p),fn:()=>askMenu302(h)};
 });
}
function co18_302(){try{if(s?.job&&!s.job.company18&&typeof company18==='function')company18();}catch(e){console.error(e);}}
function hoursWin302(){
 const j=s?.job;if(!j)return;
 co18_302();
 const z=rd302(),co=co302(j),t=s.clock.ticks;
 const opts=hoursOpts302();
 const lw=why302('leave',0);
 opts.push({label:T302.leaveOpt,disabled:!!lw&&!z?.offer,why:z?.offer?'':lw,hint:z?.offer&&z.offer.co===co?'руководитель сам предлагает · '+untilM302(z.offer.expires):lw?'':'1–3 мес. без зарплаты · место держат',fn:leaveMenu302});
 const text=T302.how;
 const card=typeof nextCard273!=='undefined';
 if(card)nextCard273={kind:'hours302',area:'Работа',title:T302.window,h2:'hide',build:()=>{
  const c={rows:[],need:[],more:[],main:[/^\d+ ч\/нед\. · /],settings:[T302.leaveOpt],settingsTitle:'Ещё',foot:[],text:false,mainSecondary:true};
  c.sub='Сколько часов работать, решает руководитель: выберите, о чём попросить.';
  c.rows.push({label:'Сейчас',value:(typeof jobHours27516==='function'?jobHours27516():cur302()+' ч/нед.')+' · '+perMonth302(j.salary)});
  const A=z?.ask;
  if(A&&A.co===co)c.rows.push({label:'Просьба',value:A.kind==='leave'?'отпуск на '+span302(A.n):A.to+' ч/нед.',note:'руководитель ответит '+inM302(A.due)});
  const P=(z?.plan||[]).find(p=>p.co===co);
  if(P)c.rows.push({label:'Временно',value:untilM302(P.t-1),note:'потом снова '+P.h+' ч/нед.'});
  const L=z?.leave;
  if(L&&L.co===co&&t<L.from+L.n)c.rows.push({label:'Отпуск за свой счёт',value:(L.from>t?sinceM302(L.from)+' ':'')+untilM302(L.from+L.n-1),note:'без зарплаты'});
  if(z?.last&&z.last.co===co&&t<z.last.t+C302.again&&!(A&&A.co===co))c.need.push({text:'Руководитель уже отвечал',when:'снова — '+sinceM302(z.last.t+C302.again)});
  try{c.more.push({title:'Право в стране',text:rightText302({cc:cc302(j)})});}catch(e){}
  c.more.push({title:'Как это устроено',text:T302.how+' '+T302.leaveHow});
  c.moreHint='право в стране, как устроено';
  return c;
 }};
 try{show(T302.window,card?text:text+' '+T302.leaveHow,opts);}finally{if(card)nextCard273=null;}
}
function askMenu302(h){
 const j=s?.job;if(!j)return;
 co18_302();
 const why=why302('hours',h),o=odds302('hours',h),t=s.clock.ticks,cur=cur302(),up=h>cur;
 const go=()=>{if(ask302('hours',h)){hoursWin302();}};
 const opts=[
  {label:T302.ask,disabled:!!why,why,hint:why?'':'ответ '+inM302(t+o.ans)+' · шанс '+pctTxt302(o.p),fn:()=>{
   if(up&&typeof gate276==='function'&&typeof workRoad276==='function'){
    const add=(h-cur)+(workRoad276(h)-workRoad276(cur));
    if(!gate276({label:'Работа · '+h+' ч/нед.',hours:add,area:'work',skip:{work:true},go}))return;
   }
   go();
  }},
  {label:T302.back,fn:hoursWin302}
 ];
 const sub='Попросить '+h+' ч/нед. вместо '+cur+'. Ответ '+inM302(t+o.ans)+'; если согласятся, часы и зарплата поменяются с того же месяца.';
 const card=typeof nextCard273!=='undefined';
 if(card)nextCard273={kind:'hoursAsk302',area:'Работа',title:'Попросить '+h+' ч/нед.',h2:'hide',build:()=>{
  const c={rows:[],need:[],more:[],main:[T302.ask],foot:[/^Назад$/],text:false};
  c.sub=sub;
  c.rows.push({label:'Сейчас',value:cur+' ч/нед. · '+perMonth302(j.salary)});
  c.rows.push({label:'Хотите',value:h+' ч/нед. · '+perMonth302(j.salary*h/cur),note:(up?'+':'−')+money(Math.abs(j.salary*(h-cur)/cur/12))+' в месяц'});
  c.rows.push({label:'Ответ',value:month302(t+o.ans),note:'руководитель ответит сам'});
  c.chance={label:'Шанс согласия',p:o.p,note:o.reason&&!up?T302.parts[o.reason].toLowerCase():''};
  if(why)c.need.push({text:why,short:why});
  c.more.push({title:'Почему '+pctTxt302(o.p),text:whyText302(o)});
  c.more.push({title:'Какие бывают ответы',text:up?T302.answersUp:T302.answers});
  if(!up)c.more.push({title:'Право в стране',text:rightText302(o)});
  c.moreHint='почему '+pctTxt302(o.p)+', какие бывают ответы';
  return c;
 }};
 try{show('Попросить '+h+' ч/нед.',card?sub:sub+' '+whyText302(o),opts);}finally{if(card)nextCard273=null;}
}
function leaveMenu302(){
 const j=s?.job;if(!j)return;
 co18_302();
 const z=rd302(),offer=z?.offer&&z.offer.co===co302(j)&&s.clock.ticks<=z.offer.expires?z.offer:null,t=s.clock.ticks;
 const opts=[];
 const loss=n=>money(j.salary/12*n);
 if(offer){
  for(const n of C302.leaveMonths)opts.push({label:'Взять отпуск · '+span302(n),hint:sinceM302(t+1)+' '+untilM302(t+n)+' · без зарплаты: −'+loss(n),fn:()=>{if(takeLeave302(n))hoursWin302();}});
  opts.push({label:'Не нужно',hint:'предложение руководителя уйдёт',fn:()=>{const zz=rd302();if(zz)zz.offer=null;save();hoursWin302();}});
 }else{
  const why=why302('leave',0),o=why?null:odds302('leave',0);
  for(const n of C302.leaveMonths)opts.push({label:'Попросить отпуск · '+span302(n),disabled:!!why,why,
   hint:why?'':'шанс '+pctTxt302(o.p)+' · без зарплаты: −'+loss(n),fn:()=>{if(ask302('leave',0,n))hoursWin302();}});
 }
 opts.push({label:T302.back,fn:hoursWin302});
 const o=offer?null:(why302('leave',0)?null:odds302('leave',0));
 const sub=offer?'Руководитель сам предлагает отпуск за свой счёт: на месяц, два или три. Место за вами, зарплаты эти месяцы нет.':'Отпуск за свой счёт — по согласованию: ответ '+inM302(t+(odds302('leave',0)?.ans||1))+', отпуск — с месяца ответа.';
 const card=typeof nextCard273!=='undefined';
 if(card)nextCard273={kind:'leave302',area:'Работа',title:T302.leaveOpt,h2:'hide',build:()=>{
  const c={rows:[],need:[],more:[],main:offer?[/^Взять отпуск · /]:[/^Попросить отпуск · /],foot:[/^Назад$/,/^Не нужно$/],text:false,mainSecondary:true};
  c.sub=sub;
  c.rows.push({label:'Зарплата',value:perMonth302(j.salary),note:'в отпуске — ничего'});
  if(o)c.chance={label:'Шанс согласия',p:o.p};
  const w=offer?'':why302('leave',0);
  if(w)c.need.push({text:w,short:w});
  if(o)c.more.push({title:'Почему '+pctTxt302(o.p),text:whyText302(o)});
  c.more.push({title:'Как это устроено',text:T302.leaveHow});
  c.moreHint=o?'почему '+pctTxt302(o.p)+', как устроено':'как устроено';
  return c;
 }};
 try{show(T302.leaveOpt,card?sub:sub+' '+T302.leaveHow,opts);}finally{if(card)nextCard273=null;}
}

// ---------- обёртки ----------

hoursMenu=function(...args){
 if(now302())return B302.hoursMenu.apply(this,args);
 if(!s?.job)return;
 if(typeof parentalLeave54==='function'&&parentalLeave54('player'))return toast('Рабочие часы можно обсудить после декрета.');
 return hoursWin302();
};
// «Неделя не сходится» и «Нагрузка»: «Работа: 30 ч/нед. (75% ставки)» — подпись прежняя, это просьба руководителю.
if(B302.lightenOptions276)lightenOptions276=function(L,back,gate=false,skip={},...rest){
 const out=B302.lightenOptions276.call(this,L,back,gate,skip,...rest);
 if(now302()||!s?.job||!Array.isArray(out))return out;
 const re=/^Работа: (\d+) ч\/нед\. \(\d+% ставки\)$/;
 // «Неделя не сходится» (gate): там только то, что освобождает часы сразу, — просьба руководителю их не освобождает.
 if(gate)return out.filter(o=>!re.test(o?.label||''));
 co18_302();
 try{
  for(const o of out){
   const m=/^Работа: (\d+) ч\/нед\. \(\d+% ставки\)$/.exec(o?.label||'');if(!m)continue;
   const h=+m[1],why=why302('hours',h),od=why?null:odds302('hours',h);
   o.disabled=!!why;o.why=why;
   o.hint=(why?why:'просьба руководителю · шанс '+pctTxt302(od.p)+', ответ '+inM302(s.clock.ticks+od.ans))+' · '+o.hint;
   o.fn=()=>{ask302('hours',h);if(typeof back==='function')back();};
  }
 }catch(e){console.error(e);}
 return out;
};
// Деньги: зарплата на тике — payMul302 (строки, прогноз, monthlyBudget через at27514).
own27514=function(...args){
 const v=B302.own27514.apply(this,args);
 try{if(s&&s.age>=18&&workOk302()&&s.hours302&&v>0){const m=payMul302(s.clock.ticks);if(m!==1&&Number.isFinite(m))return v*m;}}catch(e){console.error(e);}
 return v;
};
// Помощь родителей на жизнь (students68 livingQuote68 считает заработок по s.job.salary; 301 — строка «Помощь родителей»
// и monthlyBudget через at27514): заработок месяца — с тем же множителем, в отпуске — 0. Месяц и прогноз видят одно.
if(typeof livingQuote68==='function'){
 const b=livingQuote68;
 livingQuote68=function(...args){
  const j=s?.job;
  if(!j||!s.hours302)return b.apply(this,args);
  let m=1;try{m=payMul302(s.clock.ticks);}catch(e){m=1;}
  if(m===1||!Number.isFinite(m))return b.apply(this,args);
  const keep=j.salary;j.salary=keep*m;
  try{return b.apply(this,args);}finally{j.salary=keep;}
 };
}
// Сам месяц: шаги уже применены (begin302) — остаётся отпуск: зарплаты нет.
if(B302.settleLiving32)settleLiving32=function(income,expense,...rest){
 try{
  if(s&&s.age>=18&&workOk302()&&s.hours302&&leaveEff302(s.clock.ticks)){
   const w=typeof widow283==='function'?fin302(widow283()):0;
   income=Math.min(fin302(income),w);
  }
 }catch(e){console.error(e);}
 return B302.settleLiving32.call(this,income,expense,...rest);
};
monthlyFinance=function(...args){
 try{if(s&&!s.dead&&s.clock&&s.hours302)begin302();}catch(e){console.error(e);}
 return B302.monthlyFinance.apply(this,args);
};
// Дорога на работу в отпуске не нужна (месяц — trajectory16, строки — commute27514: тот же transport16 своей работы).
function ownJob302(v){const j=s?.job;return !!(j&&v&&(v===j||v.title===j.title&&v.professionId===j.professionId&&v.employer===j.employer&&v.salary===j.salary));}
transport16=function(v,...args){
 const r=B302.transport16.call(this,v,...args);
 try{if(r>0&&s?.hours302&&ownJob302(v)&&leaveEff302(s.clock.ticks))return 0;}catch(e){console.error(e);}
 return r;
};
// monthlyBudget берёт дорогу на тике T, месяц — на T+1: на границе отпуска — разница.
monthlyBudget=function(...args){
 const b=B302.monthlyBudget.apply(this,args);
 try{
  if(b&&s&&!s.dead&&s.age>=18&&s.hours302&&s.job?.professionId&&s.job.workplace&&workOk302()){
   const T=s.clock.ticks,l0=leaveEff302(T),l1=leaveEff302(T+1);
   if(l0!==l1){
    const w=s.job.workplace,raw=fin302(B302.transport16({...s.job,country:w.country,city:w.city,area:w.area}));
    const d=(l1?0:raw)-(l0?0:raw);
    b.cost+=d;if(Number.isFinite(b.free))b.free-=d;
   }
   b.hours302={leave:l1};
  }
 }catch(e){console.error(e);}
 return b;
};
if(B302.forecast27514)forecast27514=function(n=6,...rest){
 const out=B302.forecast27514.call(this,n,...rest);
 try{
  if(!s?.job||!s.hours302||!Array.isArray(out))return out;
  const T=s.clock.ticks;
  for(const row of out)if(Array.isArray(row?.notes)&&leaveEff302(T+row.k))row.notes.push('отпуск за свой счёт');
 }catch(e){console.error(e);}
 return out;
};
// Неделя 276: в отпуске работы, дороги и часов ответственности нет.
schedule23=function(...args){
 const q=B302.schedule23.apply(this,args);
 try{
  if(q&&s?.job&&s.hours302&&leaveNow302(shown302())&&!decreeAt302(shown302())){
   const cut=fin302(q.work)+fin302(q.road)+fin302(q.resp27524);
   q.work=0;q.road=0;if(q.resp27524)q.resp27524=0;
   if(Number.isFinite(q.total))q.total-=cut;
   q.leave302=true;
  }
 }catch(e){console.error(e);}
 return q;
};
if(B302.commuteMinutes)commuteMinutes=function(...args){
 try{if(s?.job&&s.hours302&&leaveNow302(shown302()))return 0;}catch(e){}
 return B302.commuteMinutes.apply(this,args);
};
if(B302.jobHours27516)jobHours27516=function(...args){
 try{if(s?.job&&s.hours302){const e=leaveEnd302(shown302());if(e!=null)return 'отпуск за свой счёт '+untilM302(e);}}catch(e){}
 return B302.jobHours27516.apply(this,args);
};
// Стаж 283: месяц отпуска — стаж без заработка (как месяц с пособием), без «оплаченного» месяца.
if(B302.end283)end283=function(st,...args){
 const t=s?.clock?.ticks,cc=s?.country,lv=!!(s?.job&&s.hours302&&leaveEff302(t));
 const R0=lv&&st?.rec?.[cc]?{p:st.rec[cc].p,x:st.rec[cc].x}:null;
 const out=B302.end283.call(this,st,...args);
 try{
  if(lv&&st?.rec?.[cc]){const R=st.rec[cc];R.p=R0?R0.p:0;R.x=R0?R0.x:0;if(Array.isArray(st.wt))st.wt=st.wt.filter(x=>x!==t);}
 }catch(e){console.error(e);}
 return out;
};
// Больничный 284: в отпуске за свой счёт его нет.
// В отпуске (наступившем) или с ближайшего месяца — для дополнительной работы.
function leaveNear302(){return !!(s?.job&&s.hours302&&(leaveNow302(s.clock.ticks)||leaveNow302(s.clock.ticks+1)));}
// Больничный 284: болезнь в месяц, когда идёт отпуск, — без больничного; отпуск со следующего месяца больничному не мешает.
if(B302.startSick284)startSick284=function(...args){
 try{if(s?.job&&s.hours302&&leaveNow302(s.clock.ticks))return null;}catch(e){}
 return B302.startSick284.apply(this,args);
};
if(B302.sickMonth284)sickMonth284=function(tick=s.clock.ticks,...rest){
 try{if(s?.job&&s.hours302&&leaveEff302(tick))return {days:0,factor:1,paidDays:0,unpaid:0,own:0,rec:null};}catch(e){}
 return B302.sickMonth284.call(this,tick,...rest);
};
if(B302.sickEnds284)sickEnds284=function(...args){
 try{if(s?.job&&s.hours302&&leaveEff302(s.clock.ticks))return false;}catch(e){}
 return B302.sickEnds284.apply(this,args);
};
// Дополнительная работа в отпуске — нет.
const extraWhy302='В отпуске за свой счёт дополнительной работы нет.';
if(B302.overtime)overtime=function(...args){
 if(leaveNear302())return toast(extraWhy302);
 return B302.overtime.apply(this,args);
};
if(B302.projectMenu32)projectMenu32=function(...args){
 if(leaveNear302())return toast(extraWhy302);
 return B302.projectMenu32.apply(this,args);
};
if(B302.beginProject32)beginProject32=function(...args){
 if(leaveNear302())return toast(extraWhy302);
 return B302.beginProject32.apply(this,args);
};
// Проект, начатый до отпуска и закрытый в отпуске, — без оплаты (как без права работать, fixes2756).
if(B302.finishTask)finishTask=function(t,...args){
 if(t?.kind!=='overtime'||!s?.hours302||!leaveNow302(s.clock.ticks))return B302.finishTask.call(this,t,...args);
 const ratio=t.rewardRatio32;t.rewardRatio32=0;
 const top=s.log[0];
 try{return B302.finishTask.call(this,t,...args);}
 finally{
  if(t.state!=='completed'&&!['cancelled','paused'].includes(t.state))t.rewardRatio32=ratio;
  const e=s.log[0];
  if(e&&e!==top&&e.title==='Дополнительный проект закрыт'){e.title='Проект сдан без оплаты';e.text='Вы в отпуске за свой счёт, и работодатель не платит за дополнительную работу.';}
 }
};
// Ступень ниже по ответу на работе без сохранённой ступени: часов ответственности не прибавляется.
if(B302.jobResp27524)jobResp27524=function(j=s?.job,...args){
 if(j&&j.noResp302!=null&&j.rank27524===j.noResp302)return 0;
 return B302.jobResp27524.call(this,j,...args);
};
// Ответ руководителя на просьбу о часах всегда в «Истории»: часы и зарплата не меняются молча (класс must).
if(B302.mustFree277)mustFree277=function(title,...args){
 return T302.titleSet.has(String(title))||B302.mustFree277.call(this,title,...args);
};
// Наём: с какими часами взяли (увеличение в первые полгода после найма на неполную — с пометкой).
startJob16=function(...args){
 const before=s?.job;
 const out=B302.startJob16.apply(this,args);
 try{if(s?.job&&s.job!==before){s.job.hire302={h:cur302(),t:s.clock.ticks};const z=rd302();if(z){z.ask=null;z.plan=[];z.leave=null;z.offer=null;}}}catch(e){console.error(e);}
 return out;
};
// Продолжение жизни: просьбы и отпуск прежнего героя не переходят.
if(B302.transformLife274)transformLife274=function(F,...rest){
 const out=B302.transformLife274.call(this,F,...rest);
 try{if(F&&typeof F==='object')delete F.hours302;}catch(e){}
 return out;
};

// ---------- «Ожидают ответа»: руководитель предлагает отпуск ----------

function offerItem302(){
 const z=rd302(),o=z?.offer,j=s?.job;
 if(!o||!j||s.dead||o.co!==co302(j)||s.clock.ticks>o.expires)return null;
 const it={ref:{kind:'hours302',id:o.id},q:o,title:T302.item,note:T302.itemNote,expires:o.expires};
 if(typeof snoozed270==='function'&&snoozed270(it.ref,o))return null;
 return it;
}
decisionItems24=function(...args){
 const list=B302.decisionItems24.apply(this,args);
 try{
  const it=offerItem302();
  if(!Array.isArray(list)||!it)return list;
  const i=list.findIndex(x=>x?.ref?.kind==='thought2771');
  return i>=0?[...list.slice(0,i),it,...list.slice(i)]:[...list,it];
 }catch(e){console.error(e);return list;}
};
decisionRecord24=function(ref,...a){return ref?.kind==='hours302'?(rd302()?.offer?.id===ref.id?rd302().offer:null):B302.decisionRecord24.call(this,ref,...a);};
decisionActive24=function(ref,...a){return ref?.kind==='hours302'?offerItem302()?.ref.id===ref.id:B302.decisionActive24.call(this,ref,...a);};
openDecision24=function(kind,id,...a){return kind==='hours302'?leaveMenu302():B302.openDecision24.call(this,kind,id,...a);};
if(B302.topic270)topic270=function(ref,q,...a){return ref?.kind==='hours302'?'hours302':B302.topic270.call(this,ref,q,...a);};
