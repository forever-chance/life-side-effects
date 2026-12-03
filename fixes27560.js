'use strict';
// Сборка 275.60 — две жалобы владелицы (03.12). Подключается последним перед bootstrap61.js.
//
// 1. «Выбор из одного». При продолжении за взрослого потомка в «Ожидают ответа» сразу висел пункт «Обсудить ежемесячную
//    помощь родителей» (students68). Предложение заводится один раз, когда помощь возможна, — а в продолжении это
//    случалось ещё на заготовке новой жизни, до того как ей дали работу (start() → transformLife274). Дальше пункт висел,
//    хотя помогать уже нечем или незачем, и окно «Помощь родителей на жизнь» предлагало одну живую кнопку —
//    «Справлюсь сам», а «Договориться о ежемесячной помощи» стояла серой с причиной «Родителям сейчас нечем помочь»,
//    даже когда у мамы миллионы, а дело в том, что заработка героя хватает на обычные нужды.
//    Теперь: пункт есть, только пока помощь возможна (livingOffer68 — null при сумме помощи меньше 1); окно, открытое из
//    «Финансов», остаётся, а серая кнопка говорит настоящую причину (livingWhy27560): заработка хватает / у мамы — Имя
//    сейчас нет свободных денег / мама — Имя пока не готова помогать деньгами (доверие ниже 45). Деньги родителей и
//    формулы помощи не менялись (supportParents68: privateCash родителя с наследством, его finance17).
//    То же правило «окно с одной доступной кнопкой не спрашивает» — у соседних окон съезда от родителей:
//    «Поехать вслед за семьей?» (family-school.js, родители переехали за границу, на дорогу к ним не хватает денег —
//    остаётесь сами, в записи «Своя география» сказано почему) и «Питомцы и съезд» (pets291, все питомцы остаются у
//    родителей — съезд идёт сразу, как кнопка «Съехать»).
//
// 2. «Поддержать переезд партнёра — он всё равно уезжает один». Окно решения партнёра (autonomy55, «Имя хочет переехать:
//    Город», partnermove2722) предлагало «Поддержать и обсудить общий план», но ни один вариант не переносил героя:
//    партнёр в срок уезжал один. Теперь у партнёра в той же стране главная кнопка «Переехать вместе · Город»: она
//    открывает объявления аренды и покупки в этом городе (housingOffers41 — те же окна, цены, «Неделя не сходится»,
//    дети и питомцы через familyWithMove270), на карточке — «Переезжаете вдвоём: Имя», и партнёр переезжает вместе с вами
//    в тот же день (rentMate288Of / buyTogether27510 узнают город плана). Пока вы ищете жильё, партнёр не уезжает раньше
//    (срок плана держится до q.wait27560 — полгода); не переехали за полгода — решение спрашивается снова (ещё 3 месяца, как новое). Переехали в
//    этот город любым путём — план партнёра закрывается: он живёт с вами (settleTogether27560). «Поддержать и обсудить
//    общий план» → «Поддержать, но остаться здесь» с подсказкой, что Имя уедет один (одна). Недоступно — серая с причиной.
//    Переезд в другую страну (chapter.js npcMove) и так честный: «Начать готовить свой переезд следом» — своя цель
//    переезда с подсказкой «партнёр уедет через год»; его не трогали.
// Случайные числа игры не тратятся; деньги — прежними функциями.

const base27560={livingOffer68,livingMenu68,resolvePending,adultDecisionMenu55,finishAdultPlan55,decisionItems24,
 rentHouse41,mortgageBuy43,executeCommand05,finishMove16,moveHome,
 rentMate288Of:typeof rentMate288Of==='function'?rentMate288Of:null,
 buyTogether27510:typeof buyTogether27510==='function'?buyTogether27510:null,
 leaveMenu291:typeof leaveMenu291==='function'?leaveMenu291:null};

// ---------- 1. Помощь родителей на жизнь ----------

const parentWord27560={'Мать':'Мама','Отец':'Папа'};
function livingWhy27560(){
 if(!s)return '';
 if(typeof youngSupport68==='function'&&!youngSupport68())return s.age<18?'Помощь на жизнь — с 18 лет':'Помощь на жизнь — до 25 лет, при учёбе до 30';
 let q;try{q=livingQuote68();}catch(e){return '';}
 if(!q||q.amount>=1)return '';
 if(q.income+.5>=q.need)return 'Вашего заработка хватает на обычные нужды';
 const ps=typeof parents17==='function'?parents17():[];
 if(!ps.length)return 'Родителей нет в живых';
 const out=ps.map(p=>{
  const trust=p.inner?.trust??p.bond??0;
  if(trust<45)return (parentWord27560[p.role]||'Родитель')+' — '+p.name+' пока не '+(p.gender==='f'?'готова':'готов')+' помогать деньгами';
  return 'у '+roleGenitive268(p)+' — '+p.name+' сейчас нет свободных денег';
 }).join('; ');
 return out.charAt(0).toUpperCase()+out.slice(1);
}
// Пункт «Обсудить ежемесячную помощь родителей» — только когда помощь возможна. Само предложение не снимается: при
// потере работы или когда у родителей появятся деньги пункт вернётся.
livingOffer68=function(...args){
 const q=base27560.livingOffer68.apply(this,args);
 if(!q||!s||q.status!=='offered')return q;
 try{if(livingQuote68().amount<1)return null;}catch(e){}
 return q;
};
livingMenu68=function(...args){
 const old=show,why=livingWhy27560();
 show=function(title,text,opts,...rest){
  show=old;
  if(why&&title==='Помощь родителей на жизнь'){
   text=String(text??'').replace(/Помощь при нынешних доходах: до [^\n]*?\/мес\./,(/^Вашего заработка/.test(why)?'Помощь сейчас не нужна: ':'Помощи сейчас нет: ')+why.charAt(0).toLowerCase()+why.slice(1)+'.').replace(/\n?Нужно один раз принять регулярную помощь\./,'');
   opts=(opts||[]).map(o=>o&&o.disabled&&!o.why&&['Договориться о ежемесячной помощи','Попросить помочь закрыть старые счета'].includes(o.label)&&
    !(o.label==='Попросить помочь закрыть старые счета'&&typeof billDebts61==='function'&&!billDebts61().length)?{...o,why}:o);
  }
  return old.call(this,title,text,opts,...rest);
 };
 try{return base27560.livingMenu68.apply(this,args);}finally{if(show!==old)show=old;}
};

// ---------- Общее правило: окно с одной доступной кнопкой не спрашивает ----------

// Окна (по заголовку), которым это правило включено; note — что дописать к записи выбранного варианта.
const oneChoice27560={
 'Поехать вслед за семьей?':{title:'Своя география',note:()=>'На дорогу к ним сейчас не хватает денег.'}
};
function oneChoiceRun27560(run){
 const old=show;let done=null;
 show=function(title,text,opts,...rest){
  show=old;
  const rule=oneChoice27560[title],live=(opts||[]).filter(o=>o&&!o.disabled&&typeof o.fn==='function');
  if(!rule||live.length!==1||(opts||[]).length<2)return old.call(this,title,text,opts,...rest);
  done={rule,o:live[0],i:opts.indexOf(live[0])};
 };
 const q=s?.pending?.[0];
 try{run();}finally{if(show!==old)show=old;}
 if(!done)return false;
 const keepLog=log,note=done.rule.note?.()||'';
 log=function(title,text,...rest){if(note&&title===done.rule.title)text=String(text||'')+' '+note;return keepLog.call(this,title,text,...rest);};
 try{done.o.fn();}catch(e){console.error(e);}finally{log=keepLog;}
 // Как engine05 при выборе кнопкой: событие в журнале очереди закрыто.
 try{if(q&&!s.pending.includes(q)&&q.ledgerKey05&&s.eventLedger05?.[q.ledgerKey05]){const e=s.eventLedger05[q.ledgerKey05];e.status='resolved';e.choice=done.i;e.resolvedAt=s.clock.ticks;}}catch(e){}
 return true;
}
resolvePending=function(...args){
 const q=s?.pending?.[0];
 if(!q||q.type!=='familyMove')return base27560.resolvePending.apply(this,args);
 let r;
 const silent=oneChoiceRun27560(()=>{r=base27560.resolvePending.apply(this,args);});
 if(!silent)return r;
 save();
 if(s.pending.length)return resolvePending(...args);
 render();
 return r;
};
// «Питомцы и съезд»: все питомцы остаются у родителей (родитель не отпускает, общежитие) — выбирать нечего.
if(base27560.leaveMenu291&&typeof takeWhy291==='function'&&typeof petsAtParents291==='function'){
 leaveMenu291=function(home,go,...rest){
  // Как кнопка «Съехать» окна: никого не берёте, запись «Остался у родителей» пишет finishLeave291.
  let none=false;
  try{const pets=petsAtParents291();none=pets.length>0&&pets.every(p=>takeWhy291(p,home));}catch(e){console.error(e);}
  if(!none)return base27560.leaveMenu291.call(this,home,go,...rest);
  leaveChoice291={tick:tick291(),home,take:[]};leaveDraft291=null;pets291Busy++;
  try{return go();}finally{pets291Busy--;leaveChoice291=null;}
 };
}

// ---------- 2. Переезд партнёра: «Переехать вместе» ----------

function moveDecision27560(q){
 if(!q||q.kind!=='move'||typeof adultState55!=='function')return null;
 const p=living(q.person);if(!p)return null;
 const plan=adultState55(p).plan;
 if(!plan||plan.id!==q.plan||plan.kind!=='home'||plan.status!=='active')return null;
 const to=q.city2722||(typeof partnerMoveCity2722==='function'?partnerMoveCity2722(p,plan):null);
 return to?{p,plan,to}:null;
}
// Партнёр в этом решении — ваш нынешний партнёр, и переезд — не к вам.
function togetherFor27560(q){
 const d=moveDecision27560(q);
 if(!d||d.p.id!==currentPartner()?.id)return null;
 return d;
}
function togetherWhy27560(d){
 if(!s||s.dead)return 'Жизнь закончилась';
 if(s.age<18)return 'Переехать — с 18 лет';
 if(d.p.country!==s.country)return d.p.name+' живёт в другой стране — так вместе не переехать';
 if(residenceCity()===d.to)return 'Вы уже живёте в этом городе';
 if(typeof courtCustody94==='function'){try{if(courtCustody94())return 'Пока вы под стражей, переезд невозможен';}catch(e){}}
 return '';
}
function togetherOpen27560(){
 if(!s||typeof autonomy55!=='function')return [];
 return autonomy55().decisions.filter(q=>q.together27560&&q.status==='offered');
}
function startTogether27560(id){
 const q=autonomy55().decisions.find(q=>q.id===id),d=togetherFor27560(q);
 if(!d||togetherWhy27560(d)||q.status!=='offered')return false;
 if(!q.together27560){
  q.together27560=true;q.wait27560=s.clock.ticks+6;
  // Партнёр не уезжает раньше вас: срок плана — пока вы ищете жильё.
  d.plan.due=Math.max(d.plan.due,q.wait27560);q.expires=Math.max(q.expires,q.wait27560+1);
  rel(d.p,{trust:3,strain:-1});
  remember(d.p,'решили переехать вместе: '+d.to);
  save();
 }
 housingOffers41('rent',null,d.to);
 return true;
}
// Вы живёте в городе плана — партнёр переезжает с вами, план закрыт.
function settleTogether27560(){
 if(!s||s.dead)return false;
 let any=false;
 for(const q of togetherOpen27560()){
  const d=moveDecision27560(q);
  if(!d){if(!living(q.person))q.status='expired';continue;}
  if(d.p.country!==s.country||residenceCity()!==d.to)continue;
  const p=d.p,a=adultState55(p),from=p.city18||'';
  if(from!==d.to){p.city18=d.to;p.lastMove={initiator:'together',from,to:d.to,year:s.year};}
  if(['rent','own'].includes(s.housing?.mode)||s.housing?.occupant===p.id){
   p.cohabit=true;p.separateHome61=false;
   try{const z=typeof family54==='function'?family54():null,ag=z?.agreements?.[p.id];if(ag){ag.country=s.country;ag.city=d.to;}else if(z&&typeof householdDefault54==='function')z.agreements[p.id]=householdDefault54(p);}catch(e){console.error(e);}
  }
  d.plan.status='completed';
  a.history.push({tick:s.clock.ticks,text:'Переезд вместе с вами: '+d.to+'.'});a.history=a.history.slice(-60);
  a.plan=null;a.nextReview=s.clock.ticks+12+Math.floor(visualHash49(d.plan.id)*12);
  q.status='answered';q.choice='together';
  remember(p,'переехали вместе: '+d.to);
  any=true;
 }
 return any;
}
// Партнёр, который переезжает вместе с вами, в объявлениях его города (аренда — rentTogether288, покупка — moveTogether2759).
function mateFor27560(q){
 if(!q||!s||s.dead||s.age<18||q.country!==s.country)return null;
 for(const x of togetherOpen27560()){
  const d=togetherFor27560(x);
  if(d&&d.to===q.city&&d.p.country===s.country&&d.p.age>=18)return d.p;
 }
 return null;
}
if(base27560.rentMate288Of){
 rentMate288Of=function(q,...rest){return base27560.rentMate288Of.call(this,q,...rest)||mateFor27560(q);};
}
if(base27560.buyTogether27510){
 buyTogether27510=function(q,live,...rest){return base27560.buyTogether27510.call(this,q,live,...rest)||(live?mateFor27560(q)?.id||null:null);};
}
// Подборка объявлений в городе общего переезда — на двоих («вы вдвоём»), даже если сейчас вы живёте порознь.
if(typeof household27525==='function'){
 const hhBase=household27525;
 household27525=function(...args){
  const h=hhBase.apply(this,args);
  try{if(h&&h.adults===1&&typeof view27525!=='undefined'&&view27525?.city&&mateFor27560({country:s.country,city:view27525.city}))return {...h,adults:2};}catch(e){}
  return h;
 };
}
// moveTogether2759 узнаёт только партнёра, с которым живёте: тот, кто жил отдельно, становится «живёт вместе» сам
// (settleTogether27560 после переезда). Окна-ворота («Неделя не сходится», «Питомцы и съезд») зовут переезд позже,
// поэтому план закрывается и там, где переезд действительно идёт (rentTogether288, moveTogether2759), и в начале месяца.
{
 const after=fn=>typeof fn!=='function'?fn:function(...args){const r=fn.apply(this,args);try{if(settleTogether27560())save();}catch(e){console.error(e);}return r;};
 rentHouse41=after(base27560.rentHouse41);
 mortgageBuy43=after(base27560.mortgageBuy43);
 executeCommand05=after(base27560.executeCommand05);
 finishMove16=after(base27560.finishMove16);
 moveHome=after(base27560.moveHome);
 if(typeof rentTogether288==='function')rentTogether288=after(rentTogether288);
 if(typeof moveTogether2759==='function')moveTogether2759=after(moveTogether2759);
 const monthBase=autonomousMonth;
 autonomousMonth=function(...args){try{settleTogether27560();}catch(e){console.error(e);}return monthBase.apply(this,args);};
}
finishAdultPlan55=function(p,...rest){
 const plan=p&&typeof adultState55==='function'?adultState55(p).plan:null;
 if(plan?.kind==='home'&&plan.status==='active'){
  const q=autonomy55().decisions.find(q=>q.plan===plan.id&&q.kind==='move');
  if(q?.together27560&&q.status==='offered'){
   if(settleTogether27560())return true;
   // Ещё ищете жильё: партнёр ждёт. Полгода прошло — решение спрашивается снова.
   if(s.clock.ticks<(q.wait27560||0)){plan.due=s.clock.ticks+1;return false;}
   q.together27560=false;q.asked27560=(q.asked27560||0)+1;
   plan.due=s.clock.ticks+3;q.expires=plan.due;
   return false;
  }
 }
 return base27560.finishAdultPlan55.call(this,p,...rest);
};
adultDecisionMenu55=function(id,...rest){
 const q=autonomy55().decisions.find(q=>q.id===id),d=q&&moveDecision27560(q);
 if(!d||d.p.id!==currentPartner()?.id)return base27560.adultDecisionMenu55.call(this,id,...rest);
 const p=d.p,f=p.gender==='f',open=q.status==='offered'&&q.expires>s.clock.ticks,mine=residenceCity()===d.to&&p.country===s.country;
 const off=!open?'Решение уже принято':'';
 const answer=choice=>()=>{respondAdult55(id,choice);};
 if(mine){
  // Партнёр переезжает к вам: вместе — значит просто поддержать.
  return show(q.title,p.name+' хочет переехать в ваш город: '+d.to+'. Ваш адрес не меняется.',[
   {label:'Поддержать переезд',hint:'Переезд: '+d.to,disabled:!!off,why:off,fn:answer('support')},
   {label:'Попросить время на обсуждение',hint:'Переезд отложится на 2 месяца',disabled:!!off,why:off,fn:answer('discuss')}]);
 }
 const why=off||togetherWhy27560(d),going=!!q.together27560;
 const text=going?'Вы договорились переехать вместе: '+d.to+'. Выберите там жильё — '+p.name+' переедет с вами в тот же день. Пока вы ищете, '+p.name+' ждёт.':
  p.name+' хочет переехать: '+d.to+'. Можно переехать вместе — выберите там жильё, и вы переедете вдвоём. Если вы остаётесь, '+p.name+' уедет '+(f?'одна':'один')+', и отношения пойдут на расстоянии.';
 const opts=[{label:'Переехать вместе · '+d.to,hint:going?'Осталось выбрать жильё':'Жильё в этом городе — переезжаете вдвоём',disabled:!!why,why,fn:()=>startTogether27560(id)},
  {label:'Поддержать, но остаться здесь',hint:p.name+' уедет '+(f?'одна':'один')+', вы остаётесь — отношения на расстоянии',disabled:!!off,why:off,fn:()=>{q.together27560=false;answer('support')();}},
  {label:'Попробовать отношения на расстоянии',hint:p.name+' уедет, вы остаётесь',disabled:!!off,why:off,fn:()=>{q.together27560=false;answer('distance')();}}];
 if(!going)opts.push({label:'Попросить время на обсуждение',hint:'Переезд отложится на 2 месяца',disabled:!!off,why:off,fn:answer('discuss')});
 if(typeof nextCard273!=='undefined')nextCard273={kind:'move27560',main:[opts[0].label,opts[1].label]};
 return show(q.title,text,opts);
};
// В «Ожидают ответа» — что осталось сделать.
decisionItems24=function(...args){
 const list=base27560.decisionItems24.apply(this,args);
 try{
  for(const it of list){
   if(it?.ref?.kind!=='agency55'||!it.q?.together27560)continue;
   const d=moveDecision27560(it.q);
   if(d)it.note='Переезжаете вместе · '+d.to+' — осталось выбрать жильё';
  }
 }catch(e){console.error(e);}
 return list;
};
// Запись при появлении решения: без «совместного плана», которого не было.
{
 const startBase=startAdultPlan55;
 startAdultPlan55=function(p,...rest){
  const keep=log;
  log=function(title,text,tag,major,ref,...more){
   if(ref?.kind==='agency55'&&/^Можно обсудить совместный план/.test(String(text||'')))
    text='Можно переехать вместе или остаться и жить на расстоянии. Ваш адрес сам не меняется.';
   return keep.call(this,title,text,tag,major,ref,...more);
  };
  try{return startBase.call(this,p,...rest);}finally{log=keep;}
 };
}
