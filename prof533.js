'use strict';
// 533 «Предельный возраст службы, рейсы моряка и пилота». Числа и тексты — prof533-data.js, что сделано и что нет —
// CHANGES-533.txt.
// 1. Предельный возраст: у силовых 488 и у пилота и бортпроводника 489 работа кончается сама в начале месяца после дня
//    рождения, в который исполнилось limit533[страна места работы][профессия] лет (begin533 снаружи monthlyFinance, до
//    денег) — запись в experience.employment {type:'redundancy', reason:'age533'} (поиск 305, пособие 283, «Трудовая
//    история» 415), запись «Конец службы · …» / «Последний рейс · …». Срок — чистая due533(): «якорь» — тик, в который
//    герою было бы 0 месяцев (life-константа, s.prof533.a — пишет только месяц, до него — по часам), + 12·предел + 1.
//    Прогноз и monthlyBudget — обёртка contractEnds27530 (как 315 и 353), индексация 294 — до срока, пособие 283 —
//    lossReason283. Нанять старше предела нельзя — причина у вакансии (jobEligibility16, jobs299Base).
// 2. Рейсы: моряк торгового флота — по кругу месяцы в море и дома (sea533(t) — чистая, по образцу вахты 500): где герой —
//    heroAt278 (at 'sea533'), heroBlock278, heroAway278, away0_416 (why 'sea533'), heroAway341; без городских событий 99 и
//    заметок 105 в море; неделя 276 — подпись строки работы и jobHours27516, усталость месяца (monthWeek276); командировок
//    275.77 «Дальний рейс» у моряка нет — его рейсы и так в этом круге. Пилот и бортпроводник — подпись недели и усталость
//    ночёвок (их дальние рейсы — прежние командировки 275.77). Зарплата, часы и деньги не меняются.
// Под navigator.webdriver всё — только с window.__prof533On (без флага s побайтово как без файлов).
// Отрисовка не пишет в s, Math.random не тратится, верхних let/var нет.
const B533={};
for(const k of ['monthlyFinance','contractEnds27530','lossReason283','forecast27514','salarySim294','jobEligibility16',
 'whyWork415','heroAt278','heroBlock278','heroAway278','heroAway341','away0_416','lineLabelWork276','jobHours27516',
 'monthWeek276','localEvent99','lifeNote105','businessEligible54'])
 B533[k]=typeof window[k]==='function'?window[k]:null;
B533.jobs299=typeof jobs299Base!=='undefined'&&jobs299Base&&typeof jobs299Base.jobEligibility16==='function'?jobs299Base.jobEligibility16:null;
function on533(){try{return !(typeof navigator!=='undefined'&&navigator.webdriver)||!!window.__prof533On;}catch(e){return false;}}
function t533(){return s?.clock?.ticks??0;}
function fin533(v,d=0){v=Number(v);return Number.isFinite(v)?v:d;}
function fill533(t,o){let r=String(t??'');for(const [k,v] of Object.entries(o||{}))if(v!=null)r=r.split('{'+k+'}').join(String(v));return r;}
function cap533(t){t=String(t||'');return t?t[0].toUpperCase()+t.slice(1):t;}
function yrs533(n){try{return years(n);}catch(e){return n+' лет';}}
function inCc533(cc){try{return typeof inCountry27536==='function'?inCountry27536(cc):'в '+(countries[cc]?.name||cc);}catch(e){return 'в '+cc;}}
const Z533={endT:null};

// ---------- 1. Предельный возраст ----------
// 533 ревью: предел — закон страны работодателя; у удалённой работы 336 место работы — страна жительства, работодатель —
// remote336.emp (emp336 — только чтение).
function jobCc533(j){try{if(j&&typeof emp336==='function')return emp336(j);}catch(e){}return j?.workplace?.country||s?.country;}
function lim533(pid,cc){try{const r=limit533[cc];const v=r?r[pid]:null;return Number.isFinite(v)&&v>0?v:null;}catch(e){return null;}}
function kind533(pid){return cfg533.fly.includes(pid)?'fly':cfg533.svc.includes(pid)?'svc':null;}
// 533 ревью: день рождения, который ждёт окна (yearDue), — возраст ещё прежний, а месяц уже месяц рождения (как ageM334).
function ageMOf533(S){
 let k=((fin533(S?.clock?.month)-fin533(S?.birthMonth??0))%12+12)%12;
 if(k===0&&S?.clock?.yearDue)k=12;
 return fin533(S?.age)*12+k;
}
function ageM533(){return ageMOf533(s);}
// Тик «как в покое», которому соответствует s.clock.month: в покое — сам тик; внутри хода месяца (тик уже новый, месяц
// прежний — mark307 307) и внутри прогноза at27514 (тик T+k, месяц m0+k−1 — base93 275.93) — на один меньше.
function ref533(){
 let r=t533();
 try{if(typeof base93!=='undefined'&&base93!=null)r--;}catch(e){}
 try{if(typeof inMonth307==='function'&&inMonth307())r--;}catch(e){}
 return r;
}
// Якорь — тик, в который герою было бы ровно 0 месяцев: месяц пишет точное значение (s.prof533.a), до первого месяца —
// по часам (ref533). Возраст в месяцах на тике t = t − якорь.
function anchor533(){const a=s?.prof533?.a;return Number.isFinite(a)?a:ref533()-ageM533();}
// 533 ревью: якорь заводится и при открытии жизни (шаг open27569, режим 'ls' — в конце файла) и в продолжении 274
// (обёртка transformLife274 — по новой жизни F), а не только первым месяцем. Без него до первого месяца якорь считался по
// часам — а monthlyBudget (fixes27530: s.clock.ticks = T + 1 без месяца) и прогноз пенсии 488 (proj488: тик за тиком)
// сдвигают тик без месяца и возраста: срок выходил на месяц позже, и в первый месяц старого сохранения monthlyBudget не
// видел конца службы. В покое тик и месяц согласованы — считаем прямо по ним.
function seed533(S){
 try{
  if(!on533()||!S||S.dead||!S.clock||!Number.isFinite(Number(S.clock.ticks)))return;
  if(Number.isFinite(S.prof533?.a))return;
  S.prof533={...(S.prof533&&typeof S.prof533==='object'?S.prof533:{}),v:533,a:fin533(S.clock.ticks)-ageMOf533(S)};
 }catch(e){console.error(e);}
}
try{
 if(typeof open27569!=='undefined'&&Array.isArray(open27569)){
  const i=open27569.findIndex(x=>x[0]==='bootstrap61.js');
  open27569.splice(i<0?open27569.length:i,0,['prof533.js',()=>seed533(s)]);
 }
}catch(e){console.error(e);}
if(typeof transformLife274==='function'){
 const b=transformLife274;
 transformLife274=function(F,...rest){
  const out=b.call(this,F,...rest);
  try{if(on533()&&F&&typeof F==='object'){delete F.prof533;seed533(F);}}catch(e){console.error(e);}
  return out;
 };
}
// Тик, с которого работы нет: ход месяца, который идёт после дня рождения (день рождения — в конце хода, месяц на экране
// становится месяцем рождения). Как «Другой ритм» 283: последняя зарплата — за месяц, в конце которого исполнилось L лет;
// месяц рождения, который на экране после дня рождения, — уже без неё (533 ревью: прежний комментарий говорил обратное).
function due533(j){
 j=j||s?.job;if(!j)return null;
 const L=lim533(j.professionId,jobCc533(j));if(!L)return null;
 return anchor533()+12*L+1;
}
function ends533(){
 try{if(!on533()||!s||s.dead||!s.job)return false;const d=due533(s.job);return d!=null&&t533()>=d;}catch(e){return false;}
}
function pension533(){
 try{
  if(typeof grant488!=='function'||!(typeof svc488!=='undefined'&&svc488.has))return false;
  // 533 ревью: пенсию 488 платит только включённая 488 (live488, prof488On) — иначе строка обещала бы пенсию, которой нет.
  if(typeof prof488On!=='undefined'&&!prof488On)return false;
  if(typeof live488==='function'&&!live488())return false;
  return !!grant488();
 }catch(e){return false;}
}
function endJob533(){
 const j=s.job,T=t533(),pid=j.professionId,cc=jobCc533(j),k=kind533(pid)||'svc',L=lim533(pid,cc),co=j.company18||null;
 try{path16().experience.employment.push({employerId:co?.id,title:j.title,profession:pid||null,end:T,type:'redundancy',reason:'age533',companyHistory:co?.history});}catch(e){console.error(e);}
 try{s.flags.lastSalary=j.salary;s.flags.lastSalaryCountry=s.country;}catch(e){}
 s.job=null;s.workHours=null;
 // 533 ревью: заявление 353 «Уволиться в конце месяца» об этой работе больше не нужно — служба и так кончилась (иначе
 // в тот же месяц приходила вторая запись «Заявление об уходе больше не нужно»).
 try{const q=s.w353?.quit;if(q&&typeof jk353==='function'&&jk353(j)===q.jk)delete s.w353.quit;}catch(e){}
 // 533 ревью: старое сохранение или продолжение 274, где вы уже старше предела (срок прошёл до 533), — не «вам
 // исполнилось 50», если вам 58: свои тексты с нынешним возрастом.
 const R=T533.rec,C=inCc533(cc),late=fin533(s.age)>L,A=yrs533(late?fin533(s.age):L),LL=yrs533(L);
 let text;
 if(k==='fly')text=pid==='pilot'?fill533(late?R.pilotLate:R.pilotText,{A,L:LL,C:cap533(C)}):fill533(late?R.faLate:R.faText,{A,L:LL,C});
 else text=fill533(late?R.svcLate:R.svcText,{A,L:LL,C});
 if(k==='svc'&&pension533())text+=R.pension;
 let ttl=j.title||profession16(pid)?.title||'';try{if(typeof jobTitle27516==='function')ttl=jobTitle27516(ttl);}catch(e){}
 try{log((k==='fly'?R.fly:R.svc)+' · '+ttl,text,'Работа');}catch(e){console.error(e);}
}
// Начало месяца, до денег: якорь (тик уже новый, месяц прежний — точный «покой» на тике−1) и конец работы.
function begin533(){
 if(!on533()||!s||s.dead||!s.clock)return;
 s.prof533??={v:533};
 s.prof533.a=(t533()-1)-ageM533();
 if(s.job&&ends533())endJob533();
}
try{if(typeof recordRules277!=='undefined'&&Array.isArray(recordRules277))recordRules277.unshift(['must',{g:'Работа',re:/^(Конец службы|Последний рейс) · /}]);}catch(e){}
try{if(typeof lost305!=='undefined'&&lost305 instanceof Set)lost305.add('age533');}catch(e){}

if(B533.monthlyFinance)monthlyFinance=function(...args){
 try{begin533();}catch(e){console.error(e);}
 return B533.monthlyFinance.apply(this,args);
};
if(B533.contractEnds27530)contractEnds27530=function(...args){
 if(B533.contractEnds27530.apply(this,args))return true;
 const e=ends533();if(e)Z533.endT=t533();
 return e;
};
// Пособие 283: месяц без работы, которую прогноз убрал (withoutJob27530), — «не по своей воле».
if(B533.lossReason283)lossReason283=function(since,...rest){
 try{
  const e=typeof employment283==='function'?employment283().filter(e=>e&&Number.isFinite(e.end)&&e.end>=since).at(-1):null;
  if(on533()&&!e&&!s.job&&Z533.endT===t533())return 'fired';
 }catch(err){console.error(err);}
 return B533.lossReason283.call(this,since,...rest);
};
if(B533.forecast27514)forecast27514=function(...args){
 const out=B533.forecast27514.apply(this,args);
 try{
  if(on533()&&s?.job&&Array.isArray(out)){
   const d=due533(s.job);
   if(d!=null)for(const row of out)if(row.tick===Math.max(d,t533()+1)){row.notes?.push(T533.forecast[kind533(s.job.professionId)||'svc']);break;}
  }
 }catch(e){console.error(e);}
 return out;
};
// Индексация 294 в прогнозе — до месяца конца работы (как 315 и 353).
if(B533.salarySim294)salarySim294=function(j,t,...rest){
 try{if(on533()&&j&&j===s?.job){const d=due533(j);if(d!=null&&t>=d)return B533.salarySim294.call(this,j,d-1,...rest);}}catch(e){console.error(e);}
 return B533.salarySim294.call(this,j,t,...rest);
};
// Нанять на работу с пределом, когда возраст его уже достиг, — нельзя.
function hire533(r,v){
 try{
  if(!on533()||!r||!Array.isArray(r.why)||!v||!s)return r;
  const cc=v.country||v.workplace?.country||s.country,L=lim533(v.profession,cc);
  // 533 ревью: своя работа той же профессии — без причины, но только в той же стране (предел у стран разный).
  if(s.job&&s.job.professionId===v.profession&&jobCc533(s.job)===cc)return r;
  if(L&&fin533(s.age)>=L){const w=fill533(T533.why,{C:inCc533(cc),A:yrs533(L)});if(!r.why.includes(w))r.why.push(w);}
 }catch(e){console.error(e);}
 return r;
}
if(B533.jobEligibility16)jobEligibility16=function(v,...rest){return hire533(B533.jobEligibility16.call(this,v,...rest),v);};
if(B533.jobs299)jobs299Base.jobEligibility16=function(v,...rest){return hire533(B533.jobs299.call(this,v,...rest),v);};
if(B533.whyWork415)whyWork415=function(e,...rest){
 try{if(e&&e.reason==='age533')return T533.workWhy;}catch(err){}
 return B533.whyWork415.call(this,e,...rest);
};

// ---------- 2. Рейсы моряка, пилота и бортпроводника ----------
function off533(t){
 try{
  if(typeof leaveNow302==='function'&&leaveNow302(t))return true;
  if(typeof parentalLeave54==='function'&&parentalLeave54('player'))return true;
  if(typeof sickMonth284==='function'&&fin533(sickMonth284(t)?.days)>0)return true;
 }catch(e){}
 return false;
}
function atWork533(t){return !!s&&!s.dead&&!!s.job&&fin533(s.age)>=16&&!off533(t);}
function h533(k){try{return typeof h2752==='function'?h2752('533|'+k):.5;}catch(e){return .5;}}
// Моряк: null — не моряк или не на работе (или и без того не дома в этот месяц: поездка, служба, стража, лечение —
// прежняя heroAt278 до 533); иначе {k:'sea', on — в море, until — тик, когда вернётся}.
function sea533(t){
 if(!on533()||!s||s.dead||!s.job||!cfg533.sea.prof.includes(s.job.professionId))return null;
 const T=Number.isFinite(t)?t:t533();
 if(!atWork533(T))return null;
 try{const b=B533.heroAt278?B533.heroAt278(T):null;if(b&&b.at&&b.at!=='home')return null;}catch(e){}
 // 533 ревью: сдвиг круга — по работодателю и профессии, без company18.id: компанию заводит первый месяц после найма
 // (company18()), и круг сдвигался — «в рейсе» и «дома» менялись местами.
 const C=cfg533.sea.cycle,O=cfg533.sea.on,ph=Math.floor(h533('sea|'+(s.job.employer||'')+'|'+(s.job.professionId||''))*C)%C;
 const inS=x=>((x+ph)%C+C)%C<O;
 if(!inS(T))return {k:'sea',on:false,until:null};
 let u=T+1;while(u<T+C&&inS(u))u++;
 return {k:'sea',on:true,until:u};
}
function seaNow533(t){const v=sea533(t);return v&&v.on?v:null;}
function fly533(){return on533()&&!!s&&!!s.job&&cfg533.fly.includes(s.job.professionId)&&atWork533(t533());}
window.sea533=sea533;window.due533=due533;window.lim533=lim533;window.seed533=seed533;

if(B533.heroAt278)heroAt278=function(tick,...a){
 const b=B533.heroAt278.call(this,tick,...a);
 try{
  if(on533()&&b&&b.at==='home'){
   const t=tick==null?t533():tick,v=seaNow533(t);
   if(v)return {at:'sea533',kind:'sea',until:v.until,text:fill533(T533.at.sea,{W:typeof when278==='function'?when278(v.until):''})};
  }
 }catch(e){console.error(e);}
 return b;
};
function atSea533(tick){try{const h=heroAt278(tick);return h&&h.at==='sea533'?h:null;}catch(e){return null;}}
if(B533.heroBlock278)heroBlock278=function(tick,...a){const h=on533()?atSea533(tick):null;return h?h.text:B533.heroBlock278.call(this,tick,...a);};
if(B533.heroAway278)heroAway278=function(tick,...a){const h=on533()?atSea533(tick):null;return h?h.text:B533.heroAway278.call(this,tick,...a);};
if(B533.away0_416){
 away0_416=function(t,...a){
  const A=B533.away0_416.call(this,t,...a);
  if(A)return A;
  try{const v=on533()?seaNow533(Number.isFinite(t)?t:t533()):null;if(v)return {why:'sea533',until:v.until,k:'sea'};}catch(e){console.error(e);}
  return A;
 };
 window.away0_416=away0_416;
}
try{
 if(typeof T416==='object'&&T416){
  if(T416.where&&!('sea533' in T416.where))Object.defineProperty(T416.where,'sea533',{configurable:true,enumerable:false,get(){return T533.where.sea;}});
  if(T416.bd?.winText&&!('sea533' in T416.bd.winText))Object.defineProperty(T416.bd.winText,'sea533',{configurable:true,enumerable:false,get(){return T533.bdWin.sea;}});
 }
}catch(e){console.error(e);}
// Встречи с детьми по графику 341: рейс — уважительная причина.
if(B533.heroAway341)heroAway341=function(...a){
 const r=B533.heroAway341.apply(this,a);
 try{if(r==='away'&&on533()&&atSea533(t533()))return 'ok';}catch(e){}
 return r;
};
function seaMonth533(){return on533()&&!!s&&!s.dead&&!!atSea533(t533());}
if(B533.localEvent99)localEvent99=function(...a){if(seaMonth533())return;return B533.localEvent99.apply(this,a);};
if(B533.lifeNote105)lifeNote105=function(...a){if(seaMonth533())return;return B533.lifeNote105.apply(this,a);};
// Командировок «Дальний рейс» 275.77 у моряка нет: его рейсы — этот круг.
if(B533.businessEligible54)businessEligible54=function(...a){
 try{if(on533()&&s?.job&&cfg533.sea.prof.includes(s.job.professionId))return false;}catch(e){}
 return B533.businessEligible54.apply(this,a);
};
function tail533(t){
 const v=sea533(t);
 if(v)return v.on?T533.line.sea:T533.line.home;
 return fly533()?T533.line.fly:'';
}
if(B533.lineLabelWork276)lineLabelWork276=function(...a){
 const r=B533.lineLabelWork276.apply(this,a);
 try{return r+tail533(t533());}catch(e){return r;}
};
if(B533.jobHours27516)jobHours27516=function(...a){
 const r=B533.jobHours27516.apply(this,a);
 try{return typeof r==='string'&&r?r+tail533(t533()):r;}catch(e){return r;}
};
if(B533.monthWeek276)monthWeek276=function(...a){
 const r=B533.monthWeek276.apply(this,a);
 try{
  if(!on533())return r;
  const m=typeof timeState276==='function'?timeState276().month:null;
  if(r&&Number.isFinite(r.fatigue)&&!(r.short||m?.short)){
   const v=sea533(t533());
   const k=v?(v.on?cfg533.sea.fat.sea:cfg533.sea.fat.home):fly533()?cfg533.flyFat:0;
   if(k){r.fatigue=+(r.fatigue+k).toFixed(3);if(m&&m.tick===t533())m.fat533=k;}
  }
 }catch(e){console.error(e);}
 return r;
};

// ---------- 533 ревью: окно «Уволиться?» 353 ----------
// В последний месяц перед концом службы по возрасту «Уволиться в конце месяца» — серая, как при конце срочного договора
// (353 смотрит прежний contractEnds27530 — без 533).
if(typeof quitAsk2732==='function'){
 const b=quitAsk2732;
 quitAsk2732=function(...a){
  let soon=false;
  try{soon=on533()&&!!s?.job&&typeof at27514==='function'&&!!at27514(1,()=>ends533());}catch(e){soon=false;}
  if(!soon||typeof T353!=='object'||!T353?.quit)return b.apply(this,a);
  const Q=T353.quit,old=show;
  const tmp=function(title,text,opts,...m){
   try{if(Array.isArray(opts))opts=opts.map(o=>o&&o.label===Q.later&&!o.disabled?{...o,disabled:true,why:Q.endsWhy,hint:Q.endsWhy,fn:()=>{}}:o);}catch(e){console.error(e);}
   return old.call(this,title,text,opts,...m);
  };
  show=tmp;
  try{return b.apply(this,a);}finally{if(show===tmp)show=old;}
 };
}

// ---------- 533 ревью: свои планы 385, 412 и пары 482 — не на шаг, который целиком в рейсе ----------
// Шаг плана в месяц рейса откладывается на месяц (free385 видит «не дома»), не больше shift раз; рейс — четыре месяца
// подряд, и шаг в первые месяцы рейса кончался «Не вышло · …» с паузой на два года. Такой план не задумывается (как 500
// у рыбака и 420 у службы).
function seaAll533(at,shift){for(let j=0;j<=shift;j++)if(!seaNow533(at+j))return false;return true;}
function wrapSea533(obj,lead,shift){
 if(!obj||typeof obj!=='object')return;
 for(const k of Object.keys(obj)){
  const f=obj[k];if(typeof f!=='function'||k==='quit')continue;
  obj[k]=function(...a){
   const c0=f.apply(this,a);
   try{if(c0&&on533()&&s?.job&&seaAll533(t533()+fin533(c0.lead,lead()),shift()))return null;}catch(e){console.error(e);}
   return c0;
  };
 }
}
window.wrapSea533=wrapSea533;window.seaAll533=seaAll533;
// У 500 те же обёртки уже стоят (cands385, cands412, plan482 зовут sea500 по имени) — рейс моряка дописывается в sea500,
// а не вторым слоем обёрток (их проверяет verify500). Без 500 — свои обёртки.
if(typeof sea500==='function'){
 const b=sea500;
 sea500=function(at,shift,...r){
  if(b.call(this,at,shift,...r))return true;
  try{return on533()&&seaAll533(at,shift);}catch(e){return false;}
 };
 window.sea500=sea500;
}else{
 try{if(typeof cands385==='object')wrapSea533(cands385,()=>fin533(typeof plans385Cfg==='object'?plans385Cfg.lead:6,6),()=>fin533(typeof plans385Cfg==='object'?plans385Cfg.shift:2,2));}catch(e){console.error(e);}
 try{if(typeof cands412==='object')wrapSea533(cands412,()=>6,()=>fin533(typeof plans412Cfg==='object'?plans412Cfg.shift:2,2));}catch(e){console.error(e);}
 if(typeof plan482==='function'){
  const b=plan482;
  plan482=function(z,...a){
   try{if(on533()&&s?.job&&typeof plans385Cfg==='object'&&seaAll533(t533()+fin533(plans385Cfg.lead,6),fin533(plans385Cfg.shift,2)))return false;}catch(e){console.error(e);}
   return b.call(this,z,...a);
  };
 }
}
// Режим без IndexedDB (storage304 'ls'): жизнь уже открыта до этого файла — якорь сразу.
try{if(typeof s!=='undefined'&&s&&s.clock&&Array.isArray(s.people)&&s.people.length)seed533(s);}catch(e){console.error(e);}
