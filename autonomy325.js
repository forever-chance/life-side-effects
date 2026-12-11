'use strict';
// 325 «Самостоятельность» (бэклог п. 26; просьба владелицы №6, решения 25.11; остаток 277.2). План —
// docs/plans/autonomy/plan-325.md, числа и слова — autonomy325-data.js.
//
// Герой без работы не сидит без дела: сам берётся за увлечение (своё дело «Свободный вечер», без денег), соглашается на
// приглашение друга (social49), на которое вы месяц не ответили, знакомится на занятиях. На «заметно» — чаще, и при
// работе, если вечера свободны; прибавку зарплаты без новых часов принимает сам. Настройка — «Помощь» → «Настройки» →
// «Самостоятельность · нет / немного / заметно»: новая жизнь — «немного», старое сохранение — «нет».
//
// Правила:
//  • сам герой только соглашается — не отказывается, окон не открывает, время не останавливает;
//  • на «немного» денег не тратит (вечер с увлечением бесплатный, приглашения — только без расходов);
//  • броски — h2752; итог вечера и новый человек — под своим генератором calm325 (случайные числа игры не тратятся);
//  • записи — через шлюз 277 со своим классом (контекст источника 'auto325' — строки в director277-data.js), log и render
//    не оборачиваются;
//  • прибавка «заметно» принимается в начале месяца до денег (обёртка monthlyFinance), прогноз и monthlyBudget видят
//    её с того же тика (обёртка at27514) — прогноз = факт;
//  • состояние s.auto325 заводят только месяц, кнопка настройки, новая жизнь и продолжение; отрисовка его не пишет.
//  • Тесты под navigator.webdriver: новая жизнь — «нет», если тест не задал window.__auto325Def (сидированные тесты
//    прежних сборок проживают те же месяцы, что до 325); window.__auto325Lvl — уровень на любой жизни.
const B325={};
for(const k of ['autonomousMonth','finishTask','start','transformLife274','settings277','monthlyFinance','advanceMonth','at27514'])
 B325[k]=typeof window[k]==='function'?window[k]:null;
const C325=auto325Cfg,T325=auto325T;

// ---------- помощники ----------
function h325(k){return typeof h2752==='function'?h2752('325|'+k):.5;}
function tick325(){return s?.clock?.ticks??0;}
function wd325(){try{return !!navigator.webdriver;}catch(e){return false;}}
function calm325(key,fn){
 const keep=Math.random;let a=(Math.floor(h325('calm|'+key)*4294967296)^0x325)>>>0;
 Math.random=function(){a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return((t^(t>>>14))>>>0)/4294967296;};
 try{return fn();}finally{Math.random=keep;}
}
// Записи 325 идут в шлюз 277 со своим источником: правила director277-data.js {fn:'auto325'}.
function ctx325(fn){
 const on=typeof ctx277!=='undefined'&&Array.isArray(ctx277);
 if(on)ctx277.push('auto325');
 try{return fn();}finally{if(on){const i=ctx277.lastIndexOf('auto325');if(i>=0)ctx277.splice(i,1);}}
}
function log325(...a){return ctx325(()=>log(...a));}
// [м|ж] — по полу героя, {м|ж} — по полу человека p, потом {X}.
function fill325(t,o={},p=null){
 const hf=s?.gender==='f',pf=p?.gender==='f';
 return String(t??'').replace(/\[([^\[\]|]*)\|([^\[\]]*)\]/g,(m,a,b)=>hf?b:a)
  .replace(/\{([^{}|]*)\|([^{}]*)\}/g,(m,a,b)=>pf?b:a)
  .replace(/\{([A-Za-z])\}/g,(m,k)=>o[k]??'');
}
function trait325(key){try{return typeof trait2772==='function'?trait2772(s,key):1;}catch(e){return 1;}}
// Уровень — только чтение: нет состояния — «нет» (старое сохранение). Тест может задать уровень под webdriver.
function lvl325(){
 if(!s)return 'off';
 try{if(wd325()&&window.__auto325Lvl&&C325.levels.includes(window.__auto325Lvl))return window.__auto325Lvl;}catch(e){}
 const v=s.auto325?.lvl;
 return C325.levels.includes(v)?v:'off';
}
// Уровень новой жизни: «немного»; в тестах (webdriver) — «нет», пока тест не попросил своё.
function def325(){
 try{if(wd325())return C325.levels.includes(window.__auto325Def)?window.__auto325Def:'off';}catch(e){}
 return C325.def;
}
// Состояние: только месяц, кнопка, новая жизнь, продолжение.
function st325(){
 const st=s.auto325??={v:325,lvl:'off',t0:tick325()};
 if(!C325.levels.includes(st.lvl))st.lvl='off';
 st.y??=null;
 return st;
}
function year325(st){if(!st.y||st.y.a!==s.age)st.y={a:s.age,h:0,i:0,m:0,r:0};return st.y;}

// ---------- кто сейчас «без дела» ----------
// Без работы: 18+, нет работы, своего дела, учёбы и регулярных гонораров (пенсионер — тоже).
function idle325(){
 if(!s||s.dead||s.age<C325.idle.age||s.job)return false;
 try{if(typeof path16==='function'&&path16().study)return false;}catch(e){return false;}
 try{if(typeof owner283==='function'&&owner283())return false;}catch(e){}
 try{if(typeof irrWork299==='function'&&irrWork299())return false;}catch(e){}
 return true;
}
// Дома и в силах: не в отъезде, не под стражей, не болеете, без травмы (incidents56) и обострения старой травмы (315),
// не вымотаны. Только чтение: incidents56 и injury315 не заводятся.
function home325(){
 if(!s||s.dead)return false;
 try{if(typeof heroAt278==='function'&&heroAt278().at!=='home')return false;}catch(e){}
 try{if(typeof courtCustody94==='function'&&courtCustody94())return false;}catch(e){}
 if(s.illness)return false;
 const inj=s.incidents56?.injury;
 if(inj&&!(Number.isFinite(inj.ends)&&inj.ends<=tick325()))return false;
 if((s.injury315?.chronic?.fl||0)>0)return false;
 if((s.clock?.fatigue||0)>=C325.idle.fatigue)return false;
 return true;
}
// 'idle' — без работы, 'work' — работаете («заметно»), null — сейчас не до того.
function mode325(lv){
 if(lv==='off'||!home325())return null;
 if(idle325())return 'idle';
 if(lv==='much'&&s.job&&s.age>=C325.idle.age)return 'work';
 return null;
}
function free325(){try{return Math.max(0,capacity()-totalHours());}catch(e){return 0;}}
function retired325(){try{return typeof retired283==='function'&&!!retired283();}catch(e){return false;}}

// ---------- 1. Свободный вечер с увлечением ----------
// Своё дело kind 'hobby325' (не 'hobby'): прежние «Чем хочется заняться?», кино и концерт по-прежнему можно
// запланировать — их проверка «Одно занятие уже запланировано» вечер не видит. Итог — прежний finishTask увлечения.
function hobbyBusy325(){return (s.clock?.tasks||[]).some(x=>x&&['hobby','hobby325'].includes(x.kind)&&!['completed','cancelled'].includes(x.state));}
function pickHobby325(lv,t){
 const all=Object.keys(typeof hobbies==='object'?hobbies:{});
 if(!all.length)return null;
 const have=Object.entries(s.hobbies||{}).filter(([k,v])=>v&&all.includes(k));
 const fresh=all.filter(k=>!s.hobbies?.[k]);
 const tryNew=fresh.length&&(!have.length||h325('new|'+t)<C325.hobby.newTry[lv==='much'?'much':'some']*trait325('auto.hobby'));
 if(tryNew)return fresh[Math.floor(h325('pick|'+t)*fresh.length)%fresh.length];
 if(!have.length)return null;
 // Любимое чаще: вес — интерес сверх 40.
 const w=have.map(([k,v])=>[k,Math.max(5,(+v.interest||50)-40)]),sum=w.reduce((n,x)=>n+x[1],0);
 let r=h325('w|'+t)*sum;
 for(const [k,x] of w){r-=x;if(r<0)return k;}
 return w.at(-1)[0];
}
function hobby325(st,lv,mode){
 if(typeof hobbies!=='object'||!s.clock)return false;
 if(hobbyBusy325())return false;
 if(free325()<2+(mode==='work'?C325.hobby.workFree:C325.hobby.free))return false;
 const t=tick325();
 const base=mode==='work'?C325.hobby.work:C325.hobby[lv==='much'?'much':'some'];
 const p=Math.min(C325.hobby.cap,base*trait325('auto.hobby')*trait325('auto.idle'));
 if(!(h325('hob|'+t)<p))return false;
 const id=pickHobby325(lv,t);if(!id||!hobbies[id])return false;
 const acts=hobbies[id].slice(1),a=acts[Math.floor(h325('act|'+t)*acts.length)%acts.length]||hobbies[id][0];
 s.clock.tasks.push({startCostRatio:0,id:'hobby325-'+t,kind:'hobby325',state:'planned',hobby:id,label:fill325(T325.task,{A:a}),act325:a,duration:1,progress:0,hours:2,auto325:{t,mode,ret:retired325()}});
 return true;
}
// Итог вечера: прежний finishTask увлечения (настроение, усталость, занятие +1, кино 269, форма 259) — копией дела
// с kind 'hobby', под calm325 и источником 'auto325'; новое увлечение получает интерес по зерну до прежней функции
// (иначе она бросила бы rnd), потом запись и, может быть, знакомство.
function finishHobby325(t){
 if(typeof everydayState==='function')everydayState();
 s.hobbies??={};
 const id=t.hobby,isNew=!s.hobbies[id];
 if(isNew){const [lo,hi]=C325.hobby.interest;s.hobbies[id]={interest:Math.round(lo+h325('int|'+id+'|'+t.id)*(hi-lo)),sessions:0};}
 const n0=s.hobbies[id].sessions||0;
 const copy={...t,kind:'hobby'};
 const out=calm325('fin|'+t.id,()=>ctx325(()=>B325.finishTask(copy)));
 t.state='completed';
 const h=s.hobbies[id];
 if(!h||(h.sessions||0)<=n0)return out; // вечер не состоялся
 const st=st325(),y=year325(st);y.h++;
 const name=hobbies[id]?.[0]||'',A=t.act325||t.label;
 if(isNew){
  const kind=t.auto325?.mode==='work'?'work':t.auto325?.ret?'ret':'idle',list=T325.newText[kind]||T325.newText.idle;
  const lead=list[Math.floor(h325('nt|'+t.id)*list.length)%list.length];
  log325(fill325(T325.newTitle,{H:name}),fill325(lead,{A})+(h.interest>65?T325.newWarm:T325.newCold),'Хобби');
 }
 try{meet325(st,id,t.auto325?.mode||'idle',A);}catch(e){console.error(e);}
 return out;
}

// ---------- 2. Приглашение друга, на которое вы не ответили ----------
function invite325(st,lv,mode){
 if(typeof social49!=='function'||typeof socialRespond49!=='function'||typeof socialAvailable49!=='function')return false;
 const t=tick325(),hide=s.director277?.g?.hide||{},free=free325();
 const list=(s.social49?.invitations||[]).filter(q=>q&&q.status==='offered'&&q.expires>t&&t-(q.created??t)>=C325.invite.waited&&
  hide['social49:'+q.id]==null&&(lv==='much'||!(q.feeRatio>0)));
 for(const q of list){
  // Встреча займёт 1–2 ч в неделю (как socialRespond49) — после неё должен остаться запас.
  const need=(q.kind==='call'?1:2)+(mode==='work'?C325.invite.workFree:C325.invite.free);
  if(free<need)continue;
  if(!socialAvailable49(q))continue;
  const p=Math.min(C325.invite.cap,C325.invite[lv==='much'?'much':'some']*trait325('auto.out')*trait325('auto.home')*(mode==='work'?C325.invite.work:1));
  if(!(h325('inv|'+q.id)<p))continue;
  const fee=q.feeRatio>0?countries[q.country||s.country].cost*q.feeRatio:0;
  if(fee>0&&typeof canPay23==='function'&&!canPay23(fee))continue;
  if(!socialRespond49(q.id,true)||q.status!=='active')continue;
  q.auto325=t;year325(st).i++;
  const host=living(q.host),K=(typeof socialKinds49==='object'&&socialKinds49[q.kind])||'';
  if(host)log325(fill325(T325.invTitle,{N:host.name},host),fill325(T325.invText[q.kind]||T325.invText.walk,{N:host.name,K},host),'Общение');
  return true;
 }
 return false;
}

// ---------- 3. Знакомство на занятиях ----------
// Только после занятия на людях (`auto325Cfg.meet.out` — номера занятий увлечения: прогулка с фотоаппаратом, бассейн,
// клуб, репетиция с друзьями…), не после домашнего хлеба и рассады.
function meetOut325(id,act){const i=(typeof hobbies==='object'&&hobbies[id]||[]).indexOf(act);return i>0&&(C325.meet.out?.[id]||[]).includes(i);}
function meet325(st,id,mode,act){
 const lv=lvl325(),t=tick325();
 if(lv==='off'||mode==='work'&&lv!=='much')return false;
 if(!meetOut325(id,act))return false;
 if(t-(st.met??-999)<C325.meet.gap)return false;
 const pr=Math.min(C325.meet.cap,C325.meet[lv==='much'?'much':'some']*trait325('auto.out')*trait325('auto.home'));
 if(!(h325('meet|'+t)<pr))return false;
 // Знакомых и друзей в стране немного (архив 275.27 не считается) — счёт только тогда, когда шанс выпал.
 let n=0;
 for(const p of s.people||[]){
  if(!p||!p.alive||!['Друг','Знакомый','Знакомство'].includes(p.role)||p.country!==s.country)continue;
  try{if(typeof archived27527==='function'&&archived27527(p))continue;}catch(e){}
  if(++n>=C325.meet.few)return false;
 }
 const [a0,a1]=C325.meet.age,age=Math.max(18,s.age+Math.round(a0+h325('age|'+t)*(a1-a0)));
 const name=hobbies[id]?.[0]||'';
 const p=calm325('person|'+t,()=>{
  // Человек вашего города, с происхождением как у местных знакомых (socialPerson115).
  const city=residenceCity();
  const p=typeof socialPerson115==='function'?socialPerson115('Знакомство',age,s.country,city):person('Знакомство',age);
  s.people.push(p);
  try{enrichPerson(p);}catch(e){console.error(e);}
  p.role='Знакомство';p.country=s.country;p.city18=city;p.met325={h:id,t};
  try{remember(p,fill325(T325.meetMemory,{h:name.toLowerCase()}));}catch(e){}
  return p;
 });
 if(!p)return false;
 st.met=t;year325(st).m++;
 log325(fill325(T325.meetTitle,{N:p.name},p),fill325(T325.meetText,{H:name,N:p.name},p),'Общение');
 return true;
}

// ---------- 4. «Заметно»: прибавка без новых часов ----------
// Предложение работодателя «Повышение зарплаты» (careerOffer18 kind 'salary': та же должность, сумма больше, условия
// не менялись), которое ждёт ответа не меньше waited мес., принимается само в начале месяца до денег. Принятие — как
// в acceptCareer18 для kind 'salary' (у этого вида там нет обёрток, кроме журнала 306, — его сравнение снимка
// увидит новую зарплату само), без окна, render и прежней записи; своя запись «Прибавка · Должность» (обязательная).
// Одна функция для месяца и прогноза: raiseDue325(t) — предложение и тик, с которого оно будет принято.
function raiseOffer325(){
 if(!s||s.dead||lvl325()!=='much')return null;
 const j=s.job,c=j?.company18;
 if(!j||!c||!Array.isArray(c.offers))return null;
 const o=c.offers.find(o=>o&&o.kind==='salary'&&o.status==='offered'&&Number.isFinite(o.expires)&&o.employerId===c.id&&
  o.oldTitle===j.title&&o.oldSalary===j.salary&&o.oldGrade===c.grade&&o.title===j.title&&o.salary>o.oldSalary);
 if(!o)return null;
 try{if(typeof permission16==='function'&&!permission16(s.country,'work'))return null;}catch(e){return null;}
 try{if(typeof workRightLost2756==='function'&&workRightLost2756())return null;}catch(e){}
 return o;
}
// Тик принятия: первый месяц, когда предложение ждёт не меньше waited и ещё не истекло.
function raiseTick325(o){const at=(o.expires-6)+C325.raise.waited;return at<=o.expires?at:null;}
function acceptRaise325(o){
 const j=s.job,c=j.company18,t=tick325(),from=j.salary;
 const before={title:j.title,salary:j.salary,department:j.department||'Основная команда',grade:c.grade};
 j.salary=o.salary;j.department=o.department;c.grade=o.grade;s.hoursJob=j.title;
 const entry={tick:t,type:o.kind,employerId:c.id,before,title:j.title,salary:j.salary,department:j.department,grade:c.grade,auto325:1};
 (c.history??=[]).push(entry);
 try{path16().experience.employment.push(entry);}catch(e){}
 o.status='accepted';o.auto325=t;c.lastInitiative=t;if(c.review)c.review[o.kind]=t+12;
 year325(st325()).r++;
 const title=typeof jobTitle27516==='function'?jobTitle27516(j.title):j.title;
 log325(fill325(T325.raiseTitle,{J:title}),fill325(T325.raiseText,{A:money(from),B:money(o.salary)}),'Карьера');
}
let adv325=0;
function raiseBegin325(){
 if(!adv325||!s||s.dead)return;
 const st=st325(),t=tick325();
 if(st.rt===t)return;
 st.rt=t;
 const o=raiseOffer325(),at=o&&raiseTick325(o);
 if(o&&at!=null&&t>=at)acceptRaise325(o);
}
if(B325.advanceMonth)advanceMonth=function(...a){
 adv325++;
 try{return B325.advanceMonth.apply(this,a);}finally{adv325--;}
};
if(B325.monthlyFinance)monthlyFinance=function(...a){
 try{raiseBegin325();}catch(e){window.__err325=String(e&&e.stack||e);console.error(e);}
 return B325.monthlyFinance.apply(this,a);
};
// Прогноз и monthlyBudget: месяц T+k, в начале которого прибавка будет принята, — зарплата × (новая / прежняя)
// (индексация 294 и шаги часов 302 множат её так же, как в настоящем месяце).
let fc325=0;
if(B325.at27514)at27514=function(k,fn,...rest){
 if(fc325||!s?.job||!s.clock)return B325.at27514.call(this,k,fn,...rest);
 let o=null,at=null;
 try{o=raiseOffer325();at=o&&raiseTick325(o);}catch(e){o=null;}
 if(!o||at==null||s.clock.ticks+k<at)return B325.at27514.call(this,k,fn,...rest);
 const j=s.job,sal=j.salary;
 fc325=1;
 try{j.salary=sal*o.salary/o.oldSalary;return B325.at27514.call(this,k,fn,...rest);}
 finally{j.salary=sal;fc325=0;}
};

// ---------- месяц ----------
function month325(){
 if(!s||s.dead||!s.clock)return;
 const st=st325(),t=tick325();
 if(st.mt===t)return;
 st.mt=t;year325(st);
 const lv=lvl325();
 if(lv==='off'||s.age<C325.idle.age)return;
 const mode=mode325(lv);
 if(!mode)return;
 invite325(st,lv,mode);
 hobby325(st,lv,mode);
}
if(B325.autonomousMonth)autonomousMonth=function(...a){
 const out=B325.autonomousMonth.apply(this,a);
 try{month325();}catch(e){window.__err325=String(e&&e.stack||e);console.error(e);}
 return out;
};
if(B325.finishTask)finishTask=function(t,...a){
 if(!t||t.kind!=='hobby325')return B325.finishTask.call(this,t,...a);
 if(!s||s.dead)return;
 try{return finishHobby325(t);}catch(e){window.__err325=String(e&&e.stack||e);console.error(e);}
};

// ---------- новая жизнь и продолжение ----------
if(B325.start)start=function(...a){
 const out=B325.start.apply(this,a);
 try{if(s&&!s.dead)s.auto325={v:325,lvl:def325(),t0:tick325()};}catch(e){console.error(e);}
 return out;
};
// Продолжение 274: настройка игрока переходит (старая жизнь без неё — «нет»), счёт за год — заново.
if(B325.transformLife274)transformLife274=function(F,O,...rest){
 const out=B325.transformLife274.call(this,F,O,...rest);
 try{if(F&&typeof F==='object'){const v=O?.auto325?.lvl;F.auto325={v:325,lvl:C325.levels.includes(v)?v:'off',t0:F.clock?.ticks??0};}}catch(e){console.error(e);}
 return out;
};

// ---------- черты: ключи trait2772 ----------
if(typeof traitKeys2772==='object'&&typeof traitFx2772==='object'){
 for(const [k,v] of Object.entries(auto325Traits)){
  traitKeys2772[k]??={type:v.type,lim:v.lim};
  for(const [id,x] of Object.entries(v.fx))(traitFx2772[id]??={})[k]=x;
 }
}

// ---------- «Помощь» → «Настройки» ----------
function yearLine325(){
 const y=s?.auto325?.y;
 if(!y||y.a!==s.age)return fill325(T325.yearNone);
 const parts=['h','i','m','r'].filter(k=>y[k]>0).map(k=>fill325(T325.yearParts[k],{X:y[k]}));
 return parts.length?fill325(T325.year,{X:parts.join(', ')}):fill325(T325.yearNone);
}
function autoMenu325(){
 if(!s)return;
 const cur=lvl325();
 const text=fill325(T325.text)+'\n'+(cur==='off'?fill325(T325.off):yearLine325());
 show(T325.title,text,C325.levels.map(k=>({label:(cur===k?'✓ ':'')+T325.opts[k][0],hint:fill325(T325.opts[k][1]),
  fn:()=>{const st=st325();st.lvl=k;save();setTimeout(settings277,0);}})));
}
if(B325.settings277)settings277=function(...a){
 const sh=show;
 show=function(title,text,opts,...rest){
  if(title==='Настройки'&&Array.isArray(opts)&&s){
   const i=opts.findIndex(o=>o?.label==='Закрыть'),o={label:fill325(T325.row,{X:T325.names[lvl325()]}),fn:()=>setTimeout(autoMenu325,0)};
   opts=i>=0?[...opts.slice(0,i),o,...opts.slice(i)]:[...opts,o];
  }
  return sh.call(this,title,text,opts,...rest);
 };
 try{return B325.settings277.apply(this,a);}finally{show=sh;}
};
// «Найти действие» → «Настройки»: и по слову «самостоятельность».
try{if(typeof searchWords27536==='object'&&searchWords27536.settings27536&&!/самостоятельн/.test(searchWords27536.settings27536))searchWords27536.settings27536+=' самостоятельность свободное время';}catch(e){}
