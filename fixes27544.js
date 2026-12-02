'use strict';
/* Сборка 275.44 — по сверке №4 (CHANGES-275.txt, раздел 275.44). Подключается последним перед bootstrap61.js (после
   prefs2772.js, fixes27543.js, fixes27539.js, fixes27542.js и fixes27541.js): обёртки снаружи 277.2, 283 и 275.36.
   Точечные правки старых файлов помечены «275.44» (pensions283.js, traits2772.js, traits2772-data.js, prefs2772.js,
   fixes27514.js, fixes27536.js, game.js, life-milestones166.js, director277-data.js).
   Здесь:
   • характер: состояние s.traits2772 заводится при открытии сохранения (а не первым месяцем); лимиты сцен — за
     показанные окна (сцену, которую шлюз отбросил или которая устарела, лимиты не тратит); мысли черт — через правила
     275.36 (до 18 лет — только о секциях и учёбе, партнёры родни — от близости 70, ответ кнопкой снимает удвоение);
   • «привычка сама» (277.1): ×had только если прошлый раз не ближе 5 месяцев, не больше двух раз за тяжёлый период;
   • деньги: долг щедрому родственнику — строкой в «Долгах и залогах»;
   • экран: выбор черт при старте (вёрстка, женские подписи), черты героя-ребёнка без взрослых подсказок, веха 67 вместе
     с концом работы — одной записью, выбранный уровень «Образа жизни», «Пенсия и пособия» — карточкой 273.
   Случайные числа игры не тратятся. */

const fixes27544Base={
 loadCharacter:typeof loadCharacter==='function'?loadCharacter:null,
 candidateList2771:typeof candidateList2771==='function'?candidateList2771:null,
 acts2771:typeof acts2771==='function'?acts2771:null,
 autoHabit2771:typeof autoHabit2771==='function'?autoHabit2771:null,
 pushScene2772:typeof pushScene2772==='function'?pushScene2772:null,
 openScene2772:typeof openScene2772==='function'?openScene2772:null,
 sceneMonth2772:typeof sceneMonth2772==='function'?sceneMonth2772:null,
 debts27514:typeof debts27514==='function'?debts27514:null,
 financeOpts2734:typeof financeOpts2734==='function'?financeOpts2734:null,
 queueMilestone166:typeof queueMilestone166==='function'?queueMilestone166:null,
 heroRows27542:typeof heroRows27542==='function'?heroRows27542:null,
 lifestyleMenu282:typeof lifestyleMenu282==='function'?lifestyleMenu282:null,
 intro:typeof intro==='function'?intro:null
};

// ---------- 7. Характер: состояние при открытии сохранения ----------
// Старое сохранение (до 277.2) заводило s.traits2772 первым месяцем: знакомый, появившийся до него, считался «старым»
// и сразу показывал все черты. Как pensions283.js — при открытии.
function open27544(){try{if(s&&!s.dead&&s.clock&&typeof traits2772==='function')traits2772();}catch(e){console.error(e);}}
if(fixes27544Base.loadCharacter)loadCharacter=function(...args){
 const out=fixes27544Base.loadCharacter.apply(this,args);
 open27544();
 return out;
};
open27544(); // активную жизнь saves.js открывает раньше этого файла

// ---------- 5. Мысли черт — через правила 275.36 ----------
// До 18 лет из мыслей черт — только о секциях и учёбе (как teenSrc27536: друг, секции, язык, питомец); партнёр родни и
// близкого — только от близости 70 (inlaw27536); ответ кнопкой — answered27536 (удвоение срока после пропуска снимается).
const teen27544=new Set(['curious2772','fickle2772']);
if(fixes27544Base.candidateList2771)candidateList2771=function(...args){
 const list=fixes27544Base.candidateList2771.apply(this,args);
 if(!Array.isArray(list)||!s)return list;
 return list.filter(c=>{
  try{
   const src=String(c?.src||'');if(!/2772$/.test(src))return true;
   if(s.age<18&&!teen27544.has(src))return false;
   const id=String(c.key||'').slice(src.length+1);if(!id)return true;
   const p=(s.people||[]).find(x=>x&&x.id===id);
   if(p&&typeof inlaw27536==='function'&&inlaw27536(p))return false;
  }catch(e){console.error(e);}
  return true;
 });
};
if(fixes27544Base.acts2771)acts2771=function(cur,...rest){
 const list=fixes27544Base.acts2771.call(this,cur,...rest);
 if(!Array.isArray(list)||!/2772$/.test(String(cur?.src||''))||typeof answered27536!=='function')return list;
 return list.map(o=>o&&typeof o.fn==='function'?{...o,fn:(...a)=>{try{answered27536(cur);}catch(e){}return o.fn(...a);}}:o);
};

// ---------- 11. «Привычка сама» (277.1) ----------
// lives №1: за год без работы привычка сама доходила до силы 3 (×2,5 «уже было» на каждый следующий месяц, а повтор в
// пределах 4 месяцев — сила +1). Теперь ×had — только если прошлый раз (сам или по выбору) не ближе gap месяцев, и
// не больше perPeriod раз за один тяжёлый период (месяцы подряд, когда hard2771 не пуст — st.hard в thoughts2771).
const auto27544={gap:5,perPeriod:2};
if(fixes27544Base.autoHabit2771)autoHabit2771=function(why,...rest){
 if(!s||s.dead||!Array.isArray(why)||!why.length)return fixes27544Base.autoHabit2771.call(this,why,...rest);
 let st=null,t=0,A=null;
 try{
  st=thoughts2771();t=tick2771();
  const from=t-Math.max(0,(st.hard||1)-1);
  A=st.auto27544??={p:null,n:0};
  if(A.p!==from){A.p=from;A.n=0;}
  if(A.n>=auto27544.perPeriod)return null;
 }catch(e){console.error(e);return fixes27544Base.autoHabit2771.call(this,why,...rest);}
 const hs=typeof habits78==='function'?habits78():{},T=thought277.auto,had=T.had;
 const recent=['smoke','drink'].some(k=>Number.isFinite(hs[k]?.used)&&t-hs[k].used<auto27544.gap);
 if(recent)T.had=1;
 let kind=null;
 try{kind=fixes27544Base.autoHabit2771.call(this,why,...rest);}finally{T.had=had;}
 if(kind&&A)A.n++;
 return kind;
};

// ---------- 4. Лимиты сцен — за показанные окна ----------
// pushScene2772 ставит отметки (у героя ≤ 4 в год, на человека раз в полгода, «конверт раз в 4 года», одноразовые
// cons:/ego:/fickle) при постановке в очередь. Сцену, которую шлюз 277b отбросил или тихо снял, или которая устарела к
// показу, игрок не видел: её отметки возвращаются в следующем месяце (s.traits2772.book27544 — запись о постановке).
function book27544(){const st=traits2772();return st.book27544??=[];}
if(fixes27544Base.pushScene2772)pushScene2772=function(kind,p,extra={},now=false){
 let st=null,prev=null,id=null;
 try{st=traits2772();prev={last:st.last[p?.id],kind:st.kinds[kind]};st.nb27544=(st.nb27544||0)+1;id='b'+tick2772()+'-'+st.nb27544;}catch(e){st=null;}
 const q=fixes27544Base.pushScene2772.call(this,kind,p,id?{...extra,b27544:id}:extra,now);
 try{
  if(st&&q&&id)book27544().push({id,kind,pid:p.id,t:tick2772(),prevLast:prev.last??null,prevKind:prev.kind??null,
   tripId:extra?.tripId??null,partnerId:extra?.partnerId??null,parentId:extra?.parentId??null,why:extra?.why??null});
 }catch(e){console.error(e);}
 return q;
};
if(fixes27544Base.openScene2772)openScene2772=function(q,...rest){
 const out=fixes27544Base.openScene2772.call(this,q,...rest);
 // Окно открылось — сцена стоит в очереди, пока не выбран вариант; устаревшую openScene2772 сама убирает из очереди.
 try{if(q?.b27544&&s?.pending?.includes(q)){const b=(s.traits2772?.book27544||[]).find(x=>x.id===q.b27544);if(b)b.shown=1;}}catch(e){console.error(e);}
 return out;
};
function undoScene27544(st,b){
 const i=st.scenes.lastIndexOf(b.t);if(i>=0)st.scenes.splice(i,1);
 if(st.last[b.pid]===b.t){if(b.prevLast==null)delete st.last[b.pid];else st.last[b.pid]=b.prevLast;}
 if(st.kinds[b.kind]===b.t){if(b.prevKind==null)delete st.kinds[b.kind];else st.kinds[b.kind]=b.prevKind;}
 if(st.st&&st.st.scenes>0)st.st.scenes--;
 const p=(s.people||[]).find(x=>x&&x.id===b.pid);
 if(b.kind==='gift'){if(p&&p.gift2772===b.t)delete p.gift2772;if(b.why==='cash'&&st.kinds.giftCash===b.t)delete st.kinds.giftCash;}
 else if(b.kind==='fickle'){const trip=typeof travel52==='function'?travel52().trips.find(x=>x.id===b.tripId):null;if(trip)delete trip.fickle2772;}
 else if(b.kind==='conservative'){if(b.partnerId!=null&&st.kinds['cons:'+b.partnerId]===b.t)delete st.kinds['cons:'+b.partnerId];}
 else if(b.kind==='egoSibling'){if(typeof generations58==='function')for(const r of generations58().requests||[])if(r.person===b.parentId&&st.kinds['ego:'+r.id]===b.t)delete st.kinds['ego:'+r.id];}
 else if(b.kind==='jealous'||b.kind==='jealousTrip'){const j=st.jealous.lastIndexOf(b.t);if(j>=0)st.jealous.splice(j,1);}
 else if(b.kind==='kidsTalk'){const k=st.prefs?.kidsTalk;if(k&&k[b.pid]===b.t)delete k[b.pid];}
}
function sceneBook27544(){
 const st=s?.traits2772;if(!st?.book27544?.length)return;
 const t=tick2772(),ids=new Set([...(s.pending||[]).map(q=>q?.b27544),...(s.director277?.g?.held||[]).map(h=>h?.q?.b27544)].filter(Boolean));
 st.book27544=st.book27544.filter(b=>{
  if(b.shown)return false;
  if(ids.has(b.id))return t-b.t<24;
  try{undoScene27544(st,b);}catch(e){console.error(e);}
  return false;
 });
}
if(fixes27544Base.sceneMonth2772)sceneMonth2772=function(...args){
 try{sceneBook27544();}catch(e){console.error(e);}
 return fixes27544Base.sceneMonth2772.apply(this,args);
};

// ---------- 9. Долг щедрому родственнику — в «Долгах и залогах» ----------
// Без графика: «вернуть до …» (срок займа), сумма — в валюте страны, где живёте (loanAmount2772). Платежей месяца нет:
// прогноз и образ жизни его не видят, как и раньше; кнопка открывает то же окно «Вернуть долг».
function loans27544(){
 const st=s?.traits2772;if(!st?.loans||!s||s.dead)return [];
 return st.loans.filter(l=>l&&l.status==='open'&&typeof living==='function'&&living(l.pid));
}
function loanDebt27544(l){
 const p=living(l.pid),amt=typeof loanAmount2772==='function'?loanAmount2772(l):l.amount;
 return {type:'loan2772',loan2772:l.id,personId:l.pid,balance:amt,country:s.country,name:p?.name||''};
}
function loanHint27544(l){return l.due>s.clock.ticks?'вернуть до '+month273(l.due,monthOf273):'срок вышел — вернуть сейчас';}
if(fixes27544Base.debts27514)debts27514=function(n=6,...rest){
 const list=fixes27544Base.debts27514.call(this,n,...rest);
 try{
  if(Array.isArray(list))for(const l of loans27544()){
   const d=loanDebt27544(l);
   list.push({d,name:'Долг · '+(typeof given27536==='function'?given27536(living(l.pid)):d.name),left:d.balance,pays:Array.from({length:n},()=>0),month:0,last:null,first:null,old:false,loan27544:l.id});
  }
 }catch(e){console.error(e);}
 return list;
};
if(fixes27544Base.financeOpts2734)financeOpts2734=function(opts,...rest){
 const list=fixes27544Base.financeOpts2734.call(this,opts,...rest);
 if(!s||s.dead||s.age<18||!Array.isArray(list))return list;
 try{
  const add=loans27544().map(l=>({label:debtLabel2734(loanDebt27544(l)),hint:loanHint27544(l),fn:()=>loanMenu2772(l.id)}));
  if(!add.length)return list;
  const out=[...list],i=out.findIndex(x=>x&&x.label==='Автоплатежи: приоритеты и лимиты');
  if(i>=0)out.splice(i,0,...add);else out.push(...add);
  return out;
 }catch(e){console.error(e);return list;}
};

// ---------- 14. Веха 67 и конец работы — одной записью ----------
// В день рождения, когда работа кончилась по возрасту (game.js «Другой ритм»), веха 67 с картинкой — та же запись:
// «Постоянная работа завершена. …» в её тексте, отдельного «Другого ритма» нет. О пенсии скажет «Пенсия назначена»
// или «Пенсии нет» в начале следующего месяца.
if(fixes27544Base.queueMilestone166)queueMilestone166=function(age,title,body,...rest){
 try{
  if(age===67&&s&&!s.dead&&!s.milestones166?.[67]&&Array.isArray(s.log)){
   const i=s.log.slice(0,6).findIndex(e=>e&&e.title==='Другой ритм'&&e.age===s.age&&e.year===s.year);
   if(i>=0){s.log.splice(i,1);body='Постоянная работа завершена. '+body+' Искать работу снова по-прежнему можно.';}
  }
 }catch(e){console.error(e);}
 return fixes27544Base.queueMilestone166.call(this,age,title,body,...rest);
};

// ---------- 19. Черты героя-ребёнка ----------
// 275.42 показывает черты в любом возрасте; подсказки о работе, своём деле, деньгах, паре и привычках — с 16 лет
// (раньше они ни на что не влияют). До 16 у таких черт — одна строка: «Скажется во взрослой жизни.» Предпочтения
// «Дети» и «Хочется» — с 18 (ценности, «Животные», «Климат» — как в 275.42).
const adultTrait27544=new Set(['trait-01','trait-02','trait-05','trait-06','trait-07','trait-13','trait-15','trait-17','trait-18',
 'trait-20','trait-27','trait-31','trait-32','trait-33','trait-34','trait-35','trait-38','trait-40','trait-42','trait-43','trait-44']);
const adultTraitText27544='Скажется во взрослой жизни.';
if(fixes27544Base.heroRows27542)heroRows27542=function(...args){
 const rows=fixes27544Base.heroRows27542.apply(this,args);
 try{
  const age=+s?.age||0,ids=s?.character43?.ids||[],on=typeof traitsOn2772==='function'?traitsOn2772():true;
  if(on&&age<16&&Array.isArray(rows))ids.forEach((id,i)=>{if(adultTrait27544.has(id)&&rows[i])rows[i]=[rows[i][0],esc(adultTraitText27544)];});
  // «Дети» и «Хочется» (жильё) — с 18, как у людей (prefsRows2772); 275.42 показывал их с 16.
  if(age<18&&Array.isArray(rows)&&typeof prefLine2772==='object')return rows.filter(r=>!(r&&(r[0]===esc(prefLine2772.kids)||r[0]===esc(prefLine2772.home))));
 }catch(e){console.error(e);}
 return rows;
};

// ---------- 13. Выбор черт при старте ----------
// Глобальное input{width:100%;padding:12px} растягивало галочки (название уезжало вправо); подписи — по полу героя.
function pickLabels27544(){
 const box=document.querySelector('.traits-pick2772');if(!box)return;
 const g=document.getElementById('gender')?.value;
 for(const inp of box.querySelectorAll('input[type=checkbox]')){
  const r=characterCatalog43.find(x=>x.id===inp.value);if(!r)continue;
  let name=r.name;
  try{if(g==='f'||g==='m')name=characterLabels43({gender:g,traitsOpen2772:1,character43:{ids:[r.id]}})[0]||r.name;}catch(e){name=r.name;}
  const lab=inp.closest('label');if(!lab)continue;
  let span=lab.querySelector('.tp-name27544');
  if(!span){for(const n of [...lab.childNodes])if(n.nodeType===3)n.remove();span=document.createElement('span');span.className='tp-name27544';lab.append(span);}
  span.textContent=name;
 }
 const ch=[...box.querySelectorAll('input:checked')].map(x=>x.closest('label')?.querySelector('.tp-name27544')?.textContent).filter(Boolean);
 const state=box.querySelector('.tp-state2772');if(state&&ch.length)state.textContent=ch.join(', ');
}
function picker27544(){
 try{
  const box=document.querySelector('.traits-pick2772');if(!box)return;
  pickLabels27544();
  if(!box.dataset.p27544){
   box.dataset.p27544='1';
   box.addEventListener('change',()=>setTimeout(pickLabels27544,0));
   document.getElementById('gender')?.addEventListener('change',pickLabels27544);
  }
 }catch(e){console.error(e);}
}
if(fixes27544Base.intro)intro=function(...args){
 const out=fixes27544Base.intro.apply(this,args);
 picker27544();
 return out;
};
picker27544();

// ---------- 22. «Образ жизни»: выбранный уровень — тёмной кнопкой ----------
function lifestyleMark27544(){
 const st=typeof life282==='function'?life282():null,name=st&&lifestyleLevels282[st.level]?.name;
 if(!name)return;
 for(const b of document.querySelectorAll('#modal .main273 button')){
  const l=typeof optLabel273==='function'?optLabel273(b):b.textContent;
  b.classList.toggle('sel27544',l===name+' · выбрано');
 }
}
if(fixes27544Base.lifestyleMenu282)lifestyleMenu282=function(...args){
 const out=fixes27544Base.lifestyleMenu282.apply(this,args);
 try{lifestyleMark27544();setTimeout(()=>{try{lifestyleMark27544();}catch(e){}},0);}catch(e){console.error(e);}
 return out;
};

// ---------- 23. «Пенсия и пособия» — карточка 273 ----------
// Строки «Пенсия / Стаж / Досрочно / Если потеряете работу» (и то, что приходит сейчас), полный текст — в «Подробнее»;
// кнопки и их подписи прежние («Выйти на пенсию · …», «Назад к финансам»). Числа — те же функции, что окно 283.
function ubShort27544(){
 const t=table283(s.country),u=t?.ub;
 if(!u)return {value:'пособия нет',note:''};
 const W=wage283(s.country)/12;
 const value=u.flat!=null?money((Array.isArray(u.flat)?u.flat[0]:u.flat)*W)+'/мес.':Math.round((Array.isArray(u.rate)?u.rate[0]:u.rate)*100)+'% зарплаты'+(u.cap!=null?', до '+money(u.cap*W)+'/мес.':'');
 const d=u.dur,max=typeof d==='number'?d:d.steps?d.steps.at(-1)[1]:d.max;
 const q=u.quit;
 const note=[(typeof d==='number'?d:'до '+max)+' мес.','если за последние '+u.need[1]+' мес. работали не меньше '+u.need[0]+' мес.' /* 275.44: «12 мес.» */,
  !q?'тому, кто ушёл сам, — нет':q.rate!=null?'ушедшему самому — меньше и короче':q.wait?'ушедшему самому — через '+q.wait+' мес.':'и тому, кто ушёл сам'].join(' · ');
 return {value,note};
}
function pensionCard27544(){
 const st=st283(),b=ben283(),c={rows:[],need:[],more:[],main:[/^Выйти на пенсию( · |$)/],foot:[/^Назад к финансам$/],text:false};
 const ret=retired283();
 if(ret){
  /* 275.44 (по проверке): у пенсионера главной кнопки нет — без статуса windows273 счёл окно тупиком и рисовал старое */
  c.status={text:'Вы на пенсии',tone:'ok'};
  const p=pensionCalc283();
  c.rows.push({label:'Пенсия',value:p.amount>=.5?money(p.amount)+'/мес.':'нет',note:p.amount>=.5?(p.cut>0?'досрочная: −'+Math.round(p.cut*100)+'% навсегда':p.legacy>=p.contrib&&p.legacy>=p.floor&&p.legacy>0?'прежняя сумма':p.floor>p.net?'минимальная':'')+(paidJob283()?(p.cut>0||p.floor>p.contrib?' · ':'')+'пока работаете, не приходит':''):'стажа не хватило'});
  c.rows.push({label:'Стаж',value:yearsWord283(p.months),note:p.full?'для полной — '+years(Math.round(p.full)):''});
 }else{
  const ra=heroRetire283(),p=pensionCalc283({early:false}),e=earlyRule283();
  c.rows.push({label:'Пенсия',value:ageText283(ra)+(sexDiff283()?(s.gender==='f'?' (для женщин)':' (для мужчин)'):''),
   note:p.amount>=.5?'по нынешнему стажу ≈ '+money(p.amount)+'/мес.'+(p.floor>=p.net&&p.floor>0?' · минимальная':''):'по нынешнему стажу пока нет'});
  c.rows.push({label:'Стаж',value:yearsWord283(p.months),note:p.full?(p.months>=p.full*12?'для полной хватает '+years(Math.round(p.full)):'для полной — '+years(Math.round(p.full))):''});
  c.rows.push({label:'Досрочно',value:e?(e.age>0?ageText283(e.age):'в любом возрасте'):'нельзя',
   note:e?[e.years>0?'при стаже '+years(Math.ceil(e.years)):'',e.cut>0?'−'+(Math.round(e.cut*1000)/10).toLocaleString('ru-RU')+'% за каждый год раньше, навсегда':'без снижения'].filter(Boolean).join(' · '):''});
  if(!(b.ub>=.5)){const u=ubShort27544();c.rows.push({label:'Если потеряете работу',value:u.value,note:u.note});}
 }
 if(b.ub>=.5)c.rows.push({label:'Пособие по безработице',value:money(b.ub)+'/мес.',note:untilMonth283(claimEnd283(b.claim))});
 if(b.assist>=.5)c.rows.push({label:'Социальная помощь',value:money(b.assist)+'/мес.',note:'пока на счёте меньше полугода расходов'});
 if(b.widow>=.5)c.rows.push({label:'Вдовья пенсия',value:money(b.widow)+'/мес.',note:''});
 return c;
}
if(typeof pensionMenu283==='function'){
 const pensionMenuBase27544=pensionMenu283;
 pensionMenu283=function(...args){
  const card=typeof nextCard273!=='undefined'&&s&&!s.dead&&s.age>=18;
  let c=null;
  if(card)try{c=pensionCard27544();}catch(e){console.error(e);c=null;}
  if(!c)return pensionMenuBase27544.apply(this,args);
  // Полный текст окна — тот же, что строит 283: перехватываем show на один вызов, текст — в «Подробнее».
  const sh=show;let full='';
  show=function(title,text,opts,...rest){
   show=sh;full=String(text||'');
   nextCard273={kind:'pension27544',area:'Деньги',title:'Пенсия и пособия',h2:'hide',build:()=>{
    const x={...c,rows:c.rows.slice(),more:[]};
    if(full)x.more.push({title:'Как считается',text:full});
    x.moreHint='как считается';
    return x;
   }};
   try{return sh.call(this,title,text,opts,...rest);}finally{nextCard273=null;}
  };
  try{return pensionMenuBase27544.apply(this,args);}finally{if(show!==sh)show=sh;}
 };
}

(function style27544(){
 if(typeof document==='undefined'||document.getElementById('fixes27544-style'))return;
 const st=document.createElement('style');st.id='fixes27544-style';
 st.textContent='.traits-pick2772 .tp-grid2772 input{width:auto;padding:0;margin:0;flex:none}.traits-pick2772 .tp-grid2772 label{justify-content:flex-start;text-align:left}'
  +'#modal .main273.second273 button.sel27544,#modal .main273 button.sel27544{background:var(--ink);color:var(--paper);border-color:var(--ink)}';
 (document.head||document.documentElement).appendChild(st);
})();
