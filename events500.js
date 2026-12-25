'use strict';
// 500 «События профессий». Числа и тексты — events500-data.js, что сделано и что нет — CHANGES-500.txt.
// 1. Рабочие события E0120–E0133 у сервиса 440, рабочих 441 и силовых 488 — по образцу 451: свой месяц после catalogMonth245,
//    прежний catalogOffer245 (одно событие каталога за раз, шлюз, пауза), окно — обёртка openDecision24, исходы — результаты
//    и отношение руководителя (сохранённый s.job.company18, company18() не зовётся), настроение, усталость, здоровье;
//    деньги — только кнопкой (spend231). Шанс на кнопке = исход (chance436, ключ '500|событие|вариант|id').
// 2. Вахта и промысел: vakhta500(t) — чистая (шахтёр и нефтяник — месяц на вахте, месяц дома; рыбак — в море в сезон).
//    Где герой — обёртки heroAt278 (at 'shift500'), heroBlock278, heroAway278, away0_416 (heroAway416 — why 'shift'), heroAway341;
//    неделя 276 — подпись строки работы и jobHours27516, усталость месяца (monthWeek276). Зарплата и часы те же.
// 3. «Где учиться» у профессий с путём «курс», когда колледжа с нужной специальностью в данных 279.1 нет, — только курс.
// 4. Организации 271: свой тип по корням страны у профессий, которым набор города давал чужое место (как cfg442.org).
// Под navigator.webdriver всё — только с window.__ev500On (без флага s побайтово прежний).
// Отрисовка не пишет в s, Math.random не тратится (h2752, chance436), верхних let/var нет.
const B500={};
for(const k of ['catalogMonth245','catalogValid245','catalogChoice245','catalogResolve245','openDecision24','log',
 'heroAt278','heroBlock278','heroAway278','heroAway341','lineLabelWork276','jobHours27516','monthWeek276',
 'trainingMenu68','employerFor271','away0_416','plan482','localEvent99','lifeNote105'])
 B500[k]=typeof window[k]==='function'?window[k]:null;
function on500(){try{return !(typeof navigator!=='undefined'&&navigator.webdriver)||!!window.__ev500On;}catch(e){return false;}}
function t500(){return s?.clock?.ticks??0;}
function h500(k){try{return typeof h2752==='function'?h2752('500|'+k):.5;}catch(e){return .5;}}
function fin500(v,d=0){v=Number(v);return Number.isFinite(v)?v:d;}
function fill500(t,o){let r=String(t??'');for(const [k,v] of Object.entries(o||{}))if(v!=null)r=r.split('{'+k+'}').join(String(v));return r;}
function bound500(x,a,b){return Math.max(a,Math.min(b,x));}
function cl500(x){return bound500(Math.round(x),0,100);}
function scale500(){try{return typeof freq277==='function'?freq277('catalog246'):1;}catch(e){return 1;}}
const IDS500=cfg500.order.slice();
function is500(q){return !!q&&!!q.e500&&IDS500.includes(q.event);}
function ev500(id){return catalog245.events.find(e=>e.id===id);}
function free500(){try{return typeof week276==='function'?week276().free:capacity()-totalHours();}catch(e){try{return capacity()-totalHours();}catch(e2){return 0;}}}
function forced500(){return typeof time276!=='undefined'&&time276.force>0;}
function room500(h){return !(h>0)||forced500()||free500()>=h;}

// ---------- События в каталоге — только при включённой сборке ----------
try{
 if(on500())for(const id of IDS500){
  if(ev500(id))continue;
  const D=T500.ev[id];
  catalog245.events.push({id,title:D.title,text:D.text,p:cfg500.ev[id].p||0,cooldown:cfg500.ev[id].cd||12,
   choices:D.opts.map((title,i)=>({id:id+'_C0'+(i+1),title,outcomes:[{id:id+'_C0'+(i+1)+'_primary',p:.5,text:''},{id:id+'_C0'+(i+1)+'_alternative',p:.5,text:''}]}))});
 }
}catch(e){console.error(e);}

// ---------- Кто, где, когда ----------
function pid500(){return s?.job?.professionId||null;}
function group500(pid){for(const [g,l] of Object.entries(cfg500.groups))if(l.includes(pid))return g;return null;}
function co500(){const j=s?.job;return j&&j.company18&&j.company18.id?j.company18:null;}
function workCc500(){return s?.job?.workplace?.country||s?.country;}
function south500(cc){try{return typeof inGroup==='function'&&inGroup(cc,'south');}catch(e){return false;}}
// Календарный месяц тика (как 278) и «северный» месяц: у юга сезоны сдвинуты на полгода.
function month500(t){try{if(typeof cal278==='function')return cal278(t).month;}catch(e){}return ((fin500(s?.clock?.month)+t-t500())%12+12)%12;}
function nmonth500(t,cc){const m=month500(t);return south500(cc)?(m+6)%12:m;}
// Работа идёт: не отпуск 302 (и служба 333 через него), не декрет, не больничный 284.
function off500(t){
 try{
  if(typeof leaveNow302==='function'&&leaveNow302(t))return true;
  if(typeof parentalLeave54==='function'&&parentalLeave54('player'))return true;
  if(typeof sickMonth284==='function'&&fin500(sickMonth284(t)?.days)>0)return true;
 }catch(e){}
 return false;
}
function atWork500(t){return !!s&&!s.dead&&!!s.job&&s.age>=16&&!off500(t);}

// ---------- Вахта и промысел (чистая функция тика) ----------
// null — не вахтовая работа; иначе {k:'vakhta'|'fish', on — сейчас там, until — тик, когда вернётся домой}.
// Рецензия: сначала профессия (остальным работающим off500 и heroAt278 не зовутся); вахты нет и тогда, когда герой и без
// неё не дома в этот месяц (поездка, отпуск дома — нет, языковая программа, лагерь, под стражей, служба, лечение) —
// прежняя heroAt278 до 500 (B500, без вахты: рекурсии нет). Иначе поездка в месяц вахты считалась и поездкой, и вахтой:
// усталость вахты в отпуске, «на вахте» в неделе, встреча с детьми 341 — «уважительно».
function vrule500(pid,cc){const V=cfg500.vakhta,r=V.prof[pid];if(r&&(r==='*'||r.includes(cc)))return 'vakhta';return V.fish.prof.includes(pid)?'fish':null;}
function vakhta500(t){
 if(!on500()||!s||s.dead||!s.job)return null;
 const T=Number.isFinite(t)?t:t500(),pid=pid500(),V=cfg500.vakhta,cc=workCc500();
 const kind=vrule500(pid,cc);if(!kind)return null;
 if(!atWork500(T))return null;
 try{const b=B500.heroAt278?B500.heroAt278(T):null;if(b&&b.at&&b.at!=='home')return null;}catch(e){}
 if(kind==='vakhta'){
  const par=h500('vk|'+(s.job.employer||'')+'|'+pid)<.5?0:1,on=((T+par)%2+2)%2===0;
  return {k:'vakhta',on,until:on?T+1:null};
 }
 if(V.fish.prof.includes(pid)){
  const inS=x=>V.fish.months.includes(nmonth500(x,cc));
  if(!inS(T))return {k:'fish',on:false,until:null};
  let u=T+1;while(u<T+12&&inS(u))u++;
  return {k:'fish',on:true,until:u};
 }
 return null;
}
function vkNow500(t){const v=vakhta500(t);return v&&v.on?v:null;}
window.vakhta500=vakhta500;

if(B500.heroAt278)heroAt278=function(tick,...a){
 const b=B500.heroAt278.call(this,tick,...a);
 try{
  if(on500()&&b&&b.at==='home'){
   const t=tick==null?t500():tick,v=vkNow500(t);
   if(v)return {at:'shift500',kind:v.k,until:v.until,text:fill500(T500.at[v.k],{W:typeof when278==='function'?when278(v.until):''})};
  }
 }catch(e){console.error(e);}
 return b;
};
if(B500.heroBlock278)heroBlock278=function(tick,...a){try{const h=heroAt278(tick);if(h&&h.at==='shift500')return h.text;}catch(e){}return B500.heroBlock278.call(this,tick,...a);};
if(B500.heroAway278)heroAway278=function(tick,...a){try{const h=heroAt278(tick);if(h&&h.at==='shift500')return h.text;}catch(e){}return B500.heroAway278.call(this,tick,...a);};
// Рецензия: «не дома» — обёрткой away0_416 (её зовёт heroAway416 из fixes416.js по имени), а не heroAway416: свой день
// рождения, новоселье, личные даты 359, праздник ребёнка 361 и «Праздничный стол» 339 в fixes416.js спрашивают
// away416 — копию heroAway416, снятую при загрузке fixes416.js, и обёртки heroAway416 не видят. Текст «на вахте»/«на
// промысле» — геттер T416.where.shift (heroAway416 ставит A.text = T416.where[A.why]) и строка окна дня рождения.
function vkind500(){try{return vrule500(pid500(),workCc500())||'vakhta';}catch(e){return 'vakhta';}}
if(B500.away0_416){
 away0_416=function(t,...a){
  const A=B500.away0_416.call(this,t,...a);
  if(A)return A;
  try{const v=on500()?vkNow500(Number.isFinite(t)?t:t500()):null;if(v)return {why:'shift',until:v.until,k:v.k};}catch(e){console.error(e);}
  return A;
 };
 window.away0_416=away0_416;
}
try{
 if(typeof T416==='object'&&T416){
  if(T416.where&&!('shift' in T416.where))Object.defineProperty(T416.where,'shift',{configurable:true,enumerable:false,get(){return T500.where[vkind500()]||T500.where.vakhta;}});
  if(T416.bd?.winText&&!('shift' in T416.bd.winText))Object.defineProperty(T416.bd.winText,'shift',{configurable:true,enumerable:false,get(){return T500.bdWin[vkind500()]||T500.bdWin.vakhta;}});
 }
}catch(e){console.error(e);}
// Встречи с детьми по графику 341: вахта — уважительная причина, не «пропуск по своей вине». Рецензия: только когда
// «не дома» — именно вахта (heroAt278 'shift500'), а не поездка или стража в тот же месяц.
if(B500.heroAway341)heroAway341=function(...a){
 const r=B500.heroAway341.apply(this,a);
 try{if(r==='away'&&on500()&&heroAt278(t500())?.at==='shift500')return 'ok';}catch(e){}
 return r;
};
// Рецензия: на вахте и в море — без городских событий 99 и заметок 105 (как в поездке — withTripNow278 278): праздник в
// городе и «вы заметили во дворе…» герою, который за тысячу километров на промысле, не приходят. Каталог 245 не глушится:
// в нём рабочие события 500 («Вахта затянулась» — только на вахте).
function vkMonth500(){try{return on500()&&!!s&&!s.dead&&heroAt278(t500())?.at==='shift500';}catch(e){return false;}}
if(B500.localEvent99)localEvent99=function(...a){if(vkMonth500())return;return B500.localEvent99.apply(this,a);};
if(B500.lifeNote105)lifeNote105=function(...a){if(vkMonth500())return;return B500.lifeNote105.apply(this,a);};
// Неделя 276: подпись строки работы и часов.
function lineTail500(t){
 const v=vakhta500(t);if(!v)return '';
 return v.k==='fish'?(v.on?T500.line.fish:''):(v.on?T500.line.vakhta:T500.line.home);
}
if(B500.lineLabelWork276)lineLabelWork276=function(...a){
 const r=B500.lineLabelWork276.apply(this,a);
 try{return r+lineTail500(t500());}catch(e){return r;}
};
if(B500.jobHours27516)jobHours27516=function(...a){
 const r=B500.jobHours27516.apply(this,a);
 try{return typeof r==='string'&&r?r+lineTail500(t500()):r;}catch(e){return r;}
};
if(B500.monthWeek276)monthWeek276=function(...a){
 const r=B500.monthWeek276.apply(this,a);
 try{
  const m=typeof timeState276==='function'?timeState276().month:null;
  const v=r&&Number.isFinite(r.fatigue)&&!(r.short||m?.short)?vakhta500(t500()):null;
  if(v){
   const F=cfg500.vakhta.fat,k=v.k==='fish'?(v.on?F.sea:0):(v.on?F.on:F.off);
   if(k){r.fatigue=+(r.fatigue+k).toFixed(3);if(m&&m.tick===t500())m.vk500=k;}
  }
 }catch(e){console.error(e);}
 return r;
};

// ---------- События: кому и когда ----------
function bind500(id,tk){
 const E=cfg500.ev[id],pid=pid500(),g=group500(pid),co=co500();
 if(!E||!g||!E.g.includes(g)||!co||!atWork500(tk))return null;
 try{if(typeof permission16==='function'&&!permission16(s.country,'work'))return null;}catch(e){}
 if(workCc500()!==s.country)return null;
 if(E.mo&&!cfg500.season[E.mo].includes(nmonth500(tk,workCc500())))return null;
 if(E.need==='vakhta'&&!vkNow500(tk))return null;
 // Рецензия: месяц дома между вахтами — работы нет, и рабочих событий тоже («Авария на объекте», «Новое оборудование»).
 {const v=vakhta500(tk);if(v&&v.k==='vakhta'&&!v.on)return null;}
 if(E.tenure&&fin500(co.months)<E.tenure)return null;
 return {co:co.id,coName:co.name||s.job.employer||'',pid};
}
function valid500(q){
 if(!catalogAvailable245()||q.country!==s.country||q.city!==residenceCity())return false;
 if(co500()?.id!==q.co||pid500()!==q.pid)return false;
 const E=cfg500.ev[q.event];
 if(q.status==='offered'&&E?.need==='vakhta'&&!vkNow500(t500()))return false;
 return true;
}
function head500(q){return [s.job?.employer||q.coName,s.job?.title&&(typeof jobTitle27516==='function'?jobTitle27516(s.job.title):s.job.title)].filter(Boolean).join(' · ');}

// ---------- Окно ----------
function opt500(id,i){
 const q=decisionRecord24({kind:'catalog245',id}),D=T500.ev[q.event],O=cfg500.ev[q.event].o[i],H=O.h||0;
 const go=()=>go500(id,i);
 if(O.cost!=null){
  const v=cost500(O.cost),why=(typeof expenseAvailable231==='function'?expenseAvailable231():s.cash||0)+.001<v?T500.money:'';
  return {label:D.opts[i]+' · '+money(v),hint:why||undefined,disabled:!!why,why:why||undefined,fn:go,noTry351:true};
 }
 const why=H&&!room500(H)?fill500(T500.hours,{h:H}):'';
 if(O.p!=null){
  const key='500|'+q.event+'|'+i+'|'+q.id,r=chance436(key,O.p),w=i===2&&D.word2?D.word2:D.word;
  return chanceOpt436(D.opts[i],key,O.p,go,{why:why||undefined,hint:r.say(w)+(H?' · '+fill500(T500.hoursHint,{h:H}):'')});
 }
 return {label:D.opts[i],hint:why||(H?fill500(T500.hoursHint,{h:H}):undefined),disabled:!!why,why:why||undefined,fn:go,noTry351:true};
}
function cost500(k){try{return Math.round(c().cost*k);}catch(e){return 0;}}
function menu500(id){
 const q=decisionRecord24({kind:'catalog245',id}),e=ev500(q.event),D=T500.ev[q.event];
 const h=head500(q);
 show(e.title,(h?h+'\n':'')+D.text,D.opts.map((_,i)=>opt500(id,i)));
}
function go500(id,i){
 const q=decisionRecord24({kind:'catalog245',id});
 if(!q||!catalogActive245(q)||!is500(q))return false;
 const O=cfg500.ev[q.event].o[i];
 if(O.h>0&&typeof gate276==='function'&&!forced500()){
  if(!gate276({label:T500.ev[q.event].title,hours:O.h,area:'work',go:()=>do500(id,i)}))return false;
 }
 return do500(id,i);
}

// ---------- Решение ----------
function fx500(f){
 if(!f)return;
 const co=co500();
 if(co){if(f.perf)co.performance=cl500(fin500(co.performance,50)+f.perf);if(f.mgr)co.manager=cl500(fin500(co.manager,55)+f.mgr);}
 if(f.fat)s.clock.fatigue=clamp(fin500(s.clock.fatigue)+f.fat);
 if(f.mood)s.mood=clamp(fin500(s.mood)+f.mood);
 if(f.hp)s.health=clamp(fin500(s.health,50)+f.hp);
}
function do500(id,i){
 const q=decisionRecord24({kind:'catalog245',id});
 if(!q||!catalogActive245(q)||!is500(q))return false;
 const O=cfg500.ev[q.event].o[i],R=T500.ev[q.event].res[i],tk=t500();
 if(!room500(O.h))return false;
 if(O.cost!=null){const v=cost500(O.cost);if(typeof spend231!=='function'||!spend231(v,T500.ev[q.event].title,'ev500:'+q.id))return false;}
 const ok=O.p!=null?chance436('500|'+q.event+'|'+i+'|'+q.id,O.p).ok:true;
 q.choice=q.event+'_C0'+(i+1);q.outcome=q.choice+(ok?'_primary':'_alternative');q.committed=tk;q.k500=i;
 let text;
 if(O.h>0){q.status='scheduled';q.due=tk+1;q.hours=O.h;q.ok500=ok?1:0;text=R.go;}
 else{q.status='resolved';q.finished=tk;if(O.p!=null){fx500(ok?O.ok:O.no);text=ok?R.ok:R.no;}else{fx500(O.fx);text=R.t;}}
 log(ev500(q.event).title,text,'События');save();render();return true;
}
function resolve500(q){
 if(q.status!=='scheduled'||q.due>t500())return;
 q.status='resolved';q.finished=t500();q.hours=0;
 if(co500()?.id!==q.co||pid500()!==q.pid){q.status='cancelled';log(ev500(q.event).title,T500.cancel,'События');return;}
 const O=cfg500.ev[q.event].o[q.k500||0],R=T500.ev[q.event].res[q.k500||0],ok=!!q.ok500;
 fx500(ok?O.ok:O.no);
 log(ev500(q.event).title,ok?R.ok:R.no,'События');
}

// ---------- Месяц ----------
function monthEv500(){
 const tk=t500(),f=catalogState245();
 if(!catalogAvailable245()||f.events.some(q=>q.status==='offered'))return;
 if(!group500(pid500())||!co500())return;
 const order=IDS500.slice().sort((a,b)=>h500('o|'+tk+'|'+a)-h500('o|'+tk+'|'+b)),sc=scale500();
 for(const id of order){
  if(tk-(f.cooldowns[id]??-100)<(cfg500.ev[id].cd||12))continue;
  if(h500('p|'+id+'|'+tk)>=(cfg500.ev[id].p||0)*sc)continue;
  const b=bind500(id,tk);if(!b)continue;
  b.e500=1;b.d500=T500.ev[id].text;
  if(catalogOffer245(id,b))break;
 }
}

// ---------- Обёртки каталога ----------
if(B500.catalogValid245)catalogValid245=function(q,...a){
 if(on500()&&is500(q))return valid500(q);
 return B500.catalogValid245.call(this,q,...a);
};
if(B500.catalogMonth245)catalogMonth245=function(...a){
 const ran=on500()&&catalogState245().lastMonth===t500();
 const r=B500.catalogMonth245.apply(this,a);
 if(on500()&&!ran&&s&&!s.dead)try{monthEv500();}catch(e){console.error(e);}
 return r;
};
if(B500.catalogResolve245)catalogResolve245=function(q,...a){
 if(on500()&&is500(q))return resolve500(q);
 return B500.catalogResolve245.call(this,q,...a);
};
if(B500.catalogChoice245)catalogChoice245=function(id,...a){
 const q=on500()?catalogState245().events.find(x=>x.id===id):null;
 if(q&&is500(q)){const n=Number(String(a[0]).slice(-2));return n>=1?do500(id,n-1):false;}
 return B500.catalogChoice245.call(this,id,...a);
};
if(B500.openDecision24)openDecision24=function(kind,id,...a){
 if(on500()&&kind==='catalog245'){
  const q=decisionRecord24({kind,id});
  if(q&&is500(q)&&catalogActive245(q))return menu500(id);
 }
 return B500.openDecision24.call(this,kind,id,...a);
};
if(B500.log)log=function(title,text,...rest){
 if(on500())try{
  const ref=rest[2]&&typeof rest[2]==='object'?rest[2]:null;
  if(ref?.kind==='catalog245'&&s?.catalog245){const q=s.catalog245.events.find(x=>x.id===ref.id);if(is500(q)&&q.d500)text=q.d500;}
 }catch(e){console.error(e);}
 return B500.log.call(this,title,text,...rest);
};
// Продолжения 352: события 500 — известные (своих сцен нет), а не «сироты».
if(typeof catKnown352==='function'){const k352=catKnown352;catKnown352=function(id,...a){return (on500()&&IDS500.includes(id))||k352.call(this,id,...a);};}

// ---------- «Где учиться»: колледжа нет — курс ----------
const PROFS500=new Set([...(typeof prof440Profs!=='undefined'?prof440Profs:[]),...(typeof prof441Profs!=='undefined'?prof441Profs:[]),...(typeof prof488Profs!=='undefined'?prof488Profs:[])].map(r=>r[0]));
function noCollege500(role,cc){
 try{
  if(!PROFS500.has(role)||typeof entry295!=='function'||typeof trainingPrograms68!=='function')return null;
  const E=entry295(role,cc);if(!E||!E.dip||!E.course)return null;
  const list=trainingPrograms68(role,cc)||[];
  if(list.some(q=>q&&q.spec295For))return null;
  return list;
 }catch(e){return null;}
}
if(B500.trainingMenu68)trainingMenu68=function(role,country,...rest){
 let cc=country;
 try{cc=country||path16().view.country||s.country;}catch(e){}
 const list=on500()&&s&&!s.dead?noCollege500(role,cc):null;
 if(!list||typeof show!=='function')return B500.trainingMenu68.call(this,role,country,...rest);
 const old=show,drop=new Set(list.slice(0,12).map(p=>{try{return programName26(p);}catch(e){return '';}}));
 const tmp=function(title,text,opts,...more){
  show=old;
  try{
   if(Array.isArray(opts))opts=opts.filter(o=>!(o&&drop.has(o.label)));
   text=fill500(T500.study,{C:countries[cc]?.name||''});
  }catch(e){console.error(e);}
  return old.call(this,title,text,opts,...more);
 };
 show=tmp;
 try{return B500.trainingMenu68.call(this,role,country,...rest);}finally{if(show===tmp)show=old;}
};

// ---------- Организации 271 ----------
// Рецензия: зерно — как у прежней employerFor271 (seed, по умолчанию — профессия). Входящее предложение 297, 402 и
// замена банкрота 427 перебирают зёрна, чтобы найти другого работодателя той же профессии; без зерна все попытки
// давали тот же «Ресторан «…»», что и ваш, и предложение оставалось без названия.
function orgOwn500(country,city,pid,seed=pid){
 const o=cfg500.org[pid];
 if(!o||typeof orgCountry271!=='function')return null;
 const c0=orgCountry271(country);if(!c0||!Array.isArray(c0.roots)||!c0.roots.length)return null;
 const has=r=>o.tags.some(t=>r.fit&&r.fit.has&&r.fit.has(t));
 let list=c0.roots.filter(has);
 if(!list.length)list=c0.roots.filter(r=>r.fit&&r.fit.has&&r.fit.has('any'));
 if(!list.length)return null;
 let used=new Set();
 try{const R=typeof orgRoster271==='function'?orgRoster271(country,city):null;used=new Set((R?.all||[]).map(e=>e.root));}catch(e){}
 const fresh=list.filter(r=>!used.has(r.root)),pool=fresh.length?fresh:list;
 const h=typeof orgHash271==='function'?orgHash271('500|'+country+'|'+city+'|'+pid+(seed!=null&&String(seed)!==String(pid)?'|'+seed:'')):0;
 return o.type+' «'+pool[h%pool.length].root+'»';
}
window.orgOwn500=orgOwn500;
if(B500.employerFor271)employerFor271=function(country,city,professionId,...a){
 try{if(on500()&&cfg500.org[professionId]){const n=orgOwn500(country,city,professionId,a.length&&a[0]!=null?a[0]:professionId);if(n)return n;}}catch(e){console.error(e);}
 return B500.employerFor271.call(this,country,city,professionId,...a);
};

// ---------- Рецензия: свои планы 385, 412 и пары 482 — не на шаг, который целиком в море ----------
// Шаг плана в месяц вахты откладывается на месяц (free385 видит «не дома»), не больше plans385Cfg.shift раз. У шахтёра
// вахта через месяц — сдвиг на месяц помогает. У рыбака сезон — пять месяцев подряд: шаг в мае–июле все сдвиги проводил
// в море и кончался «Не вышло · …» с паузой на два года. Такой план не задумывается (как 420 для службы).
function sea500(at,shift){for(let j=0;j<=shift;j++)if(!vkNow500(at+j))return false;return true;}
function wrapSea500(obj,lead,shift){
 if(!obj||typeof obj!=='object')return;
 for(const k of Object.keys(obj)){
  const f=obj[k];if(typeof f!=='function'||k==='quit')continue;
  obj[k]=function(...a){
   const c0=f.apply(this,a);
   try{if(c0&&on500()&&s?.job&&sea500(t500()+fin500(c0.lead,lead()),shift()))return null;}catch(e){console.error(e);}
   return c0;
  };
 }
}
try{if(typeof cands385==='object')wrapSea500(cands385,()=>fin500(typeof plans385Cfg==='object'?plans385Cfg.lead:6,6),()=>fin500(typeof plans385Cfg==='object'?plans385Cfg.shift:2,2));}catch(e){console.error(e);}
try{if(typeof cands412==='object')wrapSea500(cands412,()=>6,()=>fin500(typeof plans412Cfg==='object'?plans412Cfg.shift:2,2));}catch(e){console.error(e);}
if(B500.plan482)plan482=function(z,...a){
 try{if(on500()&&s?.job&&typeof plans385Cfg==='object'&&sea500(t500()+fin500(plans385Cfg.lead,6),fin500(plans385Cfg.shift,2)))return false;}catch(e){console.error(e);}
 return B500.plan482.call(this,z,...a);
};
