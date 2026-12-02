'use strict';
// Сборка 275.36 — по сверке №3 (CHANGES-275.txt, раздел 275.36). Подключается последним перед bootstrap61.js, после
// lifestyle282.js и thoughts2771.js: оборачивает их функции. Правила записей — строками в director277-data.js.
// Случайные числа игры здесь не тратятся.
//
// Деньги (282):
//  1. Пенсия в чужой валюте: pension27512() (пересчёт s.flags.lastSalary по курсу после переезда) — перед расчётом
//     образа жизни (life282) и дохода героя (own27514), а не только внутри monthlyFinance: иначе месяц пенсионера,
//     переехавшего без отрисовки между переездом и месяцем, считал иены как евро. Внутри at27514 (прогноз меняет
//     s.flags.lastSalary на время расчёта и возвращает) не зовётся — только снаружи.
//  2. Возврат залога (settleDeposits43) в месяц, когда его спишут: строка «Образ жизни» и monthlyBudget знают о нём
//     (r.once27536, как forecast27514), — строка равна списанному.
//  3. «Экономить максимально» (finance40) — образ жизни не выше «Скромно», с пометкой в строке и в окне; настроения
//     «С размахом» в такой месяц нет (charge282).
//  4. Кэш расчёта на отрисовку не сделан: замер — next282 1–2 раза на render(), 0,06 мс (см. ниже).
//  5. «Остаётся»: если без образа жизни месяц в плюсе, а по привычке — в минусе, пишется «−N/мес.» и «траты на жизнь
//     снижаются постепенно», не «не хватает»; «Уходит» — «расходы и образ жизни»; под прогнозом при гонорарах и деле —
//     «без гонораров и выплат из дела».
//  6. Окно «Образ жизни» — карточка 273: одна фраза и три уровня главными кнопками на первом экране, остальное —
//     в «Подробнее». Подписи вариантов прежние.
// Мысли (277.1):
//  7. «Первая настоящая зарплата!» — кнопка ведёт в «Образ жизни» (lifestyleMenu282).
//  8. Сохранение до 277.1: s.thoughts2771 создаётся сразу при открытии — безработица, счета и усталость, которые уже
//     есть, считаются давними (-9999), без свежего «тяжёлого периода» после обновления. Только если жизнь уже шла:
//     новая жизнь и продолжение, открытые заново до первого месяца, — не старые (preThoughts27536).
//  9. В мыслях о людях — только личное имя (givenName166 или первое слово), не «Святослав Калинин».
// 10. Повторы: мысль того же ключа, которую пропустили (истекла, «×», «Отмахнуться»), ждёт вдвое дольше (до ×4);
//     ответили кнопкой, повод ушёл или с человеком связались после появления мысли — срок прежний. Годовщины —
//     1, 2, 3, 5, 10, 15, 20, 25, 30 лет, без удвоения. До 18 — только друг, секции, язык, питомец.
// 11. Мысли о людях и годовщины — не о партнёрах родни и близких (партнёрша дедушки, муж подруги: по древу kind
//     'inlaw' или роль «Партнёр близкого»), кроме близости от 70. Бывшие партнёры (все связи 'former') — как обычный
//     человек (и для «Встреч», п. 19).
// 12. Продолжение жизни: умершему прежнему герою — died54 (годовщина и утрата).
// 13. «Как там N на новом месте?» — только если переехал ребёнок, а не вы.
// Записи и шлюз:
// 15. life61().notices — незакрытые и последние 100 закрытых (как trimInvites27530).
// 16. Переезд семьи ребёнком: без ложной записи «Жилищная договоренность закончилась» (ensureHome внутри
//     completeFamilyMove17 при s.age<18).
// 18. «Предложить другое» в приглашении на свидание: если ни одна встреча сейчас недоступна — серая кнопка с причиной;
//     в окне вариантов — «Назад».
// Тексты и экран:
// 19. «Встречи» с роднёй — без «Свиданий» и «Близости и времени пары».
// 23. «Найти действие»: ключевые слова (финансы, траты, образ жизни, район, оборудование…) и действия «Настройки»,
//     «Важные изменения».
// 27. Неразрывный пробел перед « — » в тексте мысли.

const fixes27536Base={
 life282:typeof life282==='function'?life282:null,
 own27514:typeof own27514==='function'?own27514:null,
 at27514:typeof at27514==='function'?at27514:null,
 month282:typeof month282==='function'?month282:null,
 cap282:typeof cap282==='function'?cap282:null,
 note282:typeof note282==='function'?note282:null,
 financeBuild2734:typeof financeBuild2734==='function'?financeBuild2734:null,
 budgetHTML27514:typeof budgetHTML27514==='function'?budgetHTML27514:null,
 thoughts2771:typeof thoughts2771==='function'?thoughts2771:null,
 fill2771:typeof fill2771==='function'?fill2771:null,
 candidateList2771:typeof candidateList2771==='function'?candidateList2771:null,
 thoughtMonth2771:typeof thoughtMonth2771==='function'?thoughtMonth2771:null,
 wave2771:typeof wave2771==='function'?wave2771:null,
 acts2771:typeof acts2771==='function'?acts2771:null,
 track2771:typeof track2771==='function'?track2771:null,
 transformLife274:typeof transformLife274==='function'?transformLife274:null,
 autonomousMonth,
 completeFamilyMove17:typeof completeFamilyMove17==='function'?completeFamilyMove17:null,
 ensureHome:typeof ensureHome==='function'?ensureHome:null,
 romanceWindow2755:typeof romanceWindow2755==='function'?romanceWindow2755:null,
 initiativeMenu68:typeof initiativeMenu68==='function'?initiativeMenu68:null,
 meetingsMenu53:typeof meetingsMenu53==='function'?meetingsMenu53:null,
 actionCatalog24:typeof actionCatalog24==='function'?actionCatalog24:null
};
const fin27536=v=>Number.isFinite(v)?v:0;

// ---------- 1. Пенсия в валюте страны перед расчётом ----------
let at27536=0; // глубина at27514: внутри прогноз меняет s.flags.lastSalary и возвращает — пересчитывать там нельзя
function pensionNow27536(){if(!at27536&&typeof pension27512==='function'&&typeof s!=='undefined'&&s)try{pension27512();}catch(e){console.error(e);}}
if(fixes27536Base.at27514)at27514=function(...args){
 pensionNow27536();
 at27536++;
 try{return fixes27536Base.at27514.apply(this,args);}finally{at27536--;}
};
if(fixes27536Base.own27514)own27514=function(...args){pensionNow27536();return fixes27536Base.own27514.apply(this,args);};
if(fixes27536Base.life282)life282=function(...args){pensionNow27536();return fixes27536Base.life282.apply(this,args);};

// ---------- 2. Залог, который вернут в месяц списания ----------
// Те же условия, что settleDeposits43 (finance43.js) и forecast27514: расчёт в ожидании, срок — не позже тика месяца;
// удержанное в оплату старой аренды не возвращается. В валюте страны героя.
function depositBack27536(){
 if(typeof finance43!=='function'||!s?.clock)return 0;
 const t=s.clock.ticks;let back=0;
 try{
  for(const c of finance43().deposits||[]){
   if(c.status!=='pending'||c.due>t)continue;
   const held=(s.debts||[]).filter(d=>d.type==='bill32'&&d.billKind32==='rent'&&d.creditor32===c.creditor&&d.country===c.country&&d.balance>.01).reduce((m,d)=>m+d.balance,0);
   back+=Math.max(0,c.amount-held)*fin27536(fxRate86(c.country));
  }
 }catch(e){console.error(e);return 0;}
 return back>=1?back:0;
}
// ---------- 3. «Экономить максимально» — не выше «Скромно» ----------
function frugal27536(){return s?.finance40?.strategy==='frugal';}
if(fixes27536Base.month282)month282=function(L,level,from,...rest){
 let lv=level,capped=false;
 try{
  const cur=level||s?.lifestyle282?.level||lifestyleDefault282;
  if(frugal27536()&&cur!=='modest'){lv='modest';capped=true;}
 }catch(e){console.error(e);}
 const r=fixes27536Base.month282.call(this,L,lv,from,...rest);
 if(r){r.once27536=depositBack27536();if(capped)r.frugal27536=true;}
 return r;
};
if(fixes27536Base.cap282)cap282=function(r,cash,after,...rest){
 // До месяца (after=false) к счёту прибавляется поток месяца — и залог, который вернут на этом тике.
 if(r&&!after&&r.once27536>0)return fixes27536Base.cap282.call(this,{...r,flow:fin27536(r.flow)+r.once27536},cash,after,...rest);
 return fixes27536Base.cap282.call(this,r,cash,after,...rest);
};
// Тратится как «Скромно» — и настроения «С размахом» нет (lifestyleMood282 — по выбранному уровню, а не по доле).
if(typeof charge282==='function'){
 const chargeBase27536=charge282;
 charge282=function(st,r,...rest){
  const m0=s?.mood;
  const out=chargeBase27536.call(this,st,r,...rest);
  if(r?.frugal27536&&Number.isFinite(m0)&&s)s.mood=m0;
  return out;
 };
}
if(fixes27536Base.note282)note282=function(r,...rest){
 const out=fixes27536Base.note282.call(this,r,...rest);
 if(!r?.frugal27536||typeof out!=='string')return out;
 return out.replace(/^скромно/,'скромно, пока экономите максимально');
};

// ---------- 4. Кэш на отрисовку — не нужен ----------
// Замер (de, 22 и 34 года; главная, «Финансы», «Люди», «Работа»): next282 без уровня — 1–2 вызова на render(),
// 0,06 мс каждый; render() с кэшем и без — 6–7 мс одинаково. Остальные вызовы monthlyBudget идут под quiet282/busy282
// и образ жизни не считают. Кэш не сделан.

// ---------- 5. «Остаётся», «Уходит» и подпись прогноза ----------
if(fixes27536Base.financeBuild2734)financeBuild2734=function(ctx,...rest){
 const card=fixes27536Base.financeBuild2734.call(this,ctx,...rest);
 try{
  const P=ctx?.plan27514;
  if(!card||!P||!s||s.age<18||s.dead||typeof next282!=='function')return card;
  const life=(P.L?.out||[]).find(l=>l.id==='lifestyle'),lv=fin27536(life?.v);
  if(lv<.5)return card;
  const r=next282(),irr=r&&r.irr>=.5?r.irr:0,v=P.left+irr;
  const row=l=>card.rows.find(x=>x.label===l),left=row('Остаётся'),out=row('Уходит');
  if(left&&v<-.5&&v+lv>=0){
   left.value='−'+money(-v)+'/мес.';
   const note=String(left.note||'').split(' · ').filter(x=>x&&x!=='траты на жизнь снижаются постепенно');
   left.note=['траты на жизнь снижаются постепенно',...note].join(' · ');
  }
  if(out&&typeof out.note==='string'){
   if(out.note==='обычные расходы')out.note='расходы и образ жизни';
   else out.note=out.note.replace(/^расходы /,'расходы и образ жизни ');
  }
 }catch(e){console.error(e);}
 return card;
};
if(fixes27536Base.budgetHTML27514)budgetHTML27514=function(P,F,...rest){
 const html=fixes27536Base.budgetHTML27514.call(this,P,F,...rest);
 try{
  const r=typeof next282==='function'?next282():null;
  if(!r||!(r.irr>=.5)||typeof html!=='string')return html;
  return html.replace('При нынешнем бюджете, без случайных событий и разовых трат.','При нынешнем бюджете, без случайных событий, разовых трат, гонораров и выплат из дела.')
   .replace(/(<p class="fcnote27514">При нынешнем бюджете денег не хватит [^<.]*)\./,'$1 (без гонораров и выплат из дела).');
 }catch(e){console.error(e);return html;}
};

// ---------- 6. Окно «Образ жизни» — карточка 273 ----------
if(typeof lifestyleMenu282==='function')lifestyleMenu282=function(){
 const st=life282();if(!st)return;
 const cur=next282(),frugal=frugal27536();
 const opts=lifestyleOrder282.map(key=>{
  const lv=lifestyleLevels282[key],r=next282(key);
  const later=r&&r.target>=.5?money(r.target)+'/мес.':'свободных денег нет';
  const first=r&&Math.abs(r.paid-r.target)>=1?' · в ближайший месяц — '+(r.paid>=.5?money(r.paid):'ничего'):'';
  const cap=frugal&&key!=='modest'?' · пока экономите максимально — как «Скромно»':'';
  return {label:lv.name+(st.level===key?' · выбрано':''),hint:(first?'со временем — '+later:later)+first+cap,
   fn:()=>{setLifestyle282(key);financeMenu();}};
 });
 const free=cur?Math.max(0,cur.free):0;
 const short='Сколько свободных денег уходит на жизнь: кафе, вещи, отдых. В ближайший месяц свободно '+money(free)+'.';
 const how=['Свободные деньги — то, что остаётся от дохода после жилья, еды, счетов, детей, учёбы, транспорта, платежей по долгам и налога.',
  'Если доход вырастет, траты вырастут сразу; если упадёт — снизятся постепенно, примерно за полгода. Если выбрать «Скромно», траты снизятся месяца за два. Новые обязательные расходы (аренда, ребёнок, кредит) урезают их сразу.',
  'На образ жизни не тратятся деньги, которые нужны на два месяца обязательных расходов и на просроченные счета. Выбор действует с ближайшего месяца.'];
 const levels=lifestyleOrder282.map(k=>lifestyleLevels282[k].name+' — '+lifestyleLevels282[k].what.charAt(0).toLowerCase()+lifestyleLevels282[k].what.slice(1)).join(' ');
 const habit=cur&&typeof habit282==='function'&&habit282(cur);
 const frugalText='Пока в «Распределении денег» выбрано «Экономить максимально», образ жизни не выше «Скромно».';
 const text=[short,habit?'Доход упал или уровень снижен, а привычки остались: траты снижаются постепенно.':'',frugal?frugalText:''].filter(Boolean).join(' ');
 const card=typeof nextCard273!=='undefined';
 if(card)nextCard273={kind:'lifestyle27536',area:'Деньги',title:'Образ жизни',h2:'hide',build:()=>{
  const c={rows:[],need:[],more:[],main:[/^Скромно( · |$)/,/^Как все( · |$)/,/^С размахом( · |$)/],foot:[/^Назад к финансам$/],text:false,
   mainSecondary:true /* 275.44: три уровня одного вида — тёмной была первая («Скромно»), будто выбранная; выбранный выделяет fixes27544.js */};
  c.sub=short;
  const now=cur&&cur.paid>=.5?money(cur.paid)+'/мес.':'ничего';
  c.rows.push({label:'Сейчас',value:(lifestyleLevels282[st.level]?.name||'Как все')+' · '+now,note:habit?'траты снижаются постепенно':''});
  if(frugal)c.rows.push({label:'Экономия',value:'не выше «Скромно»',note:'пока в «Распределении денег» выбрано «Экономить максимально»'});
  c.more.push({title:'Как это считается',text:how.join(' ')});
  c.more.push({title:'Уровни',text:levels});
  c.moreHint='как считается, уровни';
  return c;
 }};
 try{show('Образ жизни',card?text:[text,...how,levels,'Выберите, как жить.'].join(' '),[...opts,{label:'Назад к финансам',fn:financeMenu}]);}
 finally{if(card)nextCard273=null;}
};

// ---------- 7–13. Мысли ----------
// 8. Сохранение до 277.1 (при открытии s.thoughts2771 ещё нет): поле создаётся сразу при открытии, и то, что уже
// есть, — давнее (как away и died2771 у питомцев). Новая жизнь создаёт поле в первом месяце, как раньше.
// Старое — только сохранение, созданное до 277.1: жизнь уже шла (тик больше тика старта жизни). Новая жизнь
// (тик 0) и продолжение (тик продолжения — feed267.since, его ставит continueAs274), открытые заново до первого
// месяца (перезагрузка, loadCharacter), — не старые: поле создаст первый месяц, как раньше.
let oldLife27536=0;
function lifeStart27536(){
 if(s.continuedFrom274)return Number.isFinite(s.feed267?.since)?s.feed267.since:null;
 return 0;
}
function preThoughts27536(){
 const t=s.clock?.ticks??0,start=lifeStart27536();
 return start==null||t>start;
}
function adoptOld27536(){
 if(typeof s==='undefined'||!s||s.dead||s.thoughts2771||!fixes27536Base.thoughts2771)return;
 if(!preThoughts27536())return;
 oldLife27536++;try{thoughts2771();}finally{oldLife27536--;}
}
if(fixes27536Base.thoughts2771)thoughts2771=function(...args){
 const fresh=oldLife27536>0&&typeof s!=='undefined'&&s&&!s.thoughts2771;
 const st=fixes27536Base.thoughts2771.apply(this,args);
 if(fresh&&st&&s)try{
  const studying=typeof path16==='function'&&!!path16().study;
  if(s.age>=20&&s.age<65&&!s.job&&!studying)st.jobless=-9999;
  let owe=s.cash<0;try{owe=owe||typeof activeDebts==='function'&&activeDebts().some(d=>d.type==='bill32');}catch(e){}
  if(owe)st.bills=-9999;
  if((s.clock?.fatigue??0)>=85)st.tired=-9999;
  st.v27536=1;
 }catch(e){console.error(e);}
 return st;
};
if(typeof loadCharacter==='function'){
 const base=loadCharacter;
 loadCharacter=function(...args){
  const out=base.apply(this,args);
  try{adoptOld27536();}catch(e){console.error(e);}
  return out;
 };
}
try{adoptOld27536();}catch(e){console.error(e);} // активную жизнь saves.js открывает раньше этого файла
// 9. Личное имя человека в мысли (у питомца — кличка).
function given27536(p){
 const g=String(p?.givenName166||'').trim();
 return g||String(p?.name||'').trim().split(/\s+/)[0]||'';
}
if(fixes27536Base.fill2771)fill2771=function(text,o={},...rest){
 let x=o;
 if(o&&o.p&&!o.pet)x={...o,p:{...o.p,name:given27536(o.p)}};
 const out=fixes27536Base.fill2771.call(this,text,x,...rest);
 return typeof out==='string'?out.replace(/ — /g,' — '):out;
};
// 11. Партнёр родни или близкого (по древу — kind 'inlaw', или роль «Партнёр близкого»): мысли о нём нет, кроме
// близости от 70.
// Бывший партнёр родни или близкого (все связи в g.partners — 'former') — уже не «партнёр родни»: мысли и встречи
// как у обычного человека. kin=true — только связи с кровной роднёй героя (как ищет kinRelation274), иначе — все, кроме вас.
function formerLinks27536(p,kin){
 try{
  if(!p?.id||typeof kinGraph2757!=='function')return false;
  const g=kinGraph2757(),m=g?.partners?.get(p.id);if(!m)return false;
  let any=false;
  for(const [y,link] of m){
   if(y==='player')continue;
   if(kin&&!(typeof kinBlood274==='function'&&kinBlood274(g,'player',y)))continue;
   any=true;
   if(link?.status!=='former')return false;
  }
  return any;
 }catch(e){return false;}
}
const pgen27536=new Set(['Партнёр близкого','Партнер близкого']);
function exInlaw27536(p){
 if(!p)return false;
 if(pgen27536.has(p.role))return formerLinks27536(p,false);
 try{return typeof kinRelation2757==='function'&&kinRelation2757(p)?.kind==='inlaw'&&formerLinks27536(p,true);}catch(e){return false;}
}
function inlaw27536(p){
 if(!p||(p.bond||0)>=70)return false;
 if(exInlaw27536(p))return false;
 if(pgen27536.has(p.role))return true;
 try{return typeof kinRelation2757==='function'&&kinRelation2757(p)?.kind==='inlaw';}catch(e){return false;}
}
const anniv27536=new Set([1,2,3,5,10,15,20,25,30]);
const teenSrc27536=new Set(['friend','hobby','language','pet']);
const personSrc27536=new Set(['grandchild','child','parent','friend','anniversary']);
if(fixes27536Base.candidateList2771)candidateList2771=function(...args){
 const list=fixes27536Base.candidateList2771.apply(this,args);
 if(!Array.isArray(list)||!s)return list;
 const t=typeof tick2771==='function'?tick2771():s.clock.ticks;
 return list.filter(c=>{
  try{
   if(s.age<18&&!teenSrc27536.has(c.src))return false;
   if(!personSrc27536.has(c.src))return true;
   const id=String(c.key).slice(c.src.length+1),p=s.people.find(x=>x.id===id);
   if(!p)return true;
   if(inlaw27536(p))return false;
   if(c.src==='anniversary'){
    const n=Math.round((t-p.died54.tick)/12);if(!anniv27536.has(n))return false;
    // Бывший партнёр родни — как не родня: годовщина только о близком (close2771: близость от 70).
    if(exInlaw27536(p)&&!(typeof close2771==='function'&&close2771(p)))return false;
   }
  }catch(e){console.error(e);}
  return true;
 });
};
// 10. Пропустили — вдвое дольше (до ×4); ответили — как было.
function ign27536(st){return st.ign27536??={};}
// Мысли о людях, которые снимает связь с человеком (still2771: contactAfter2771).
const contactSrc27536=new Set(['grandchild','child','parent','friend']);
function personOf27536(key,src){const id=String(key).slice(String(src).length+1);return (s.people||[]).find(x=>x.id===id)||null;}
// Была ли связь: точные тики (social17.last, contactTick05, personalLast27527, return27527) и год lastVisit. Не
// contact2771: у человека, о котором есть только lastVisit (год), contactTick27527 оценивает контакт как
// «сейчас − (год − lastVisit)·12», и эта оценка растёт на месяц каждый месяц — «связались» выходило без связи.
function mark27536(p){
 let t=-Infinity;for(const v of [p?.social17?.last,p?.contactTick05,p?.personalLast27527,p?.return27527])if(Number.isFinite(v))t=Math.max(t,v);
 return {t:Number.isFinite(t)?t:null,y:Number.isFinite(p?.lastVisit)?p.lastVisit:null};
}
function contactSince27536(p,m){
 const n=mark27536(p);
 return n.t!=null&&(m?.t==null||n.t>m.t)||n.y!=null&&(m?.y==null||n.y>m.y);
}
function ignored27536(cur){
 const st=s?.thoughts2771;if(!st||!cur?.key||st.own?.[cur.key]==null)return;
 // Годовщины идут по своему расписанию (1, 2, 3, 5, 10…): пропущенная годовщина не гасит следующие.
 if(cur.src==='anniversary')return;
 const ig=ign27536(st),n=Math.min(2,(ig[cur.key]||0)+1),own=(typeof thought277!=='undefined'&&thought277.own?.[cur.src])??12;
 ig[cur.key]=n;
 // Месяц показа и связь с человеком на тот момент: связались позже — срок снова обычный (contact27536).
 if(Number.isFinite(cur.t)){
  const at=st.ignAt27536??={},p=contactSrc27536.has(cur.src)?personOf27536(cur.key,cur.src):null;
  at[cur.key]={t:cur.t,m:p?mark27536(p):null};
  // own[key] — месяц показа; следующий раз — через own·2^n.
  st.own[cur.key]=cur.t+own*((1<<n)-1);
 }
}
function answered27536(cur){const st=s?.thoughts2771;if(!cur?.key)return;if(st?.ign27536)delete st.ign27536[cur.key];if(st?.ignAt27536)delete st.ignAt27536[cur.key];}
// Пропущенная мысль о человеке, а потом с ним связались (позже последнего появления мысли): удвоение снимается,
// следующий раз — через обычный срок от того появления.
function contact27536(st){
 const ig=st?.ign27536,at=st?.ignAt27536;if(!ig||!at)return;
 for(const key of Object.keys(ig)){
  const a=at[key],src=String(key).split(':')[0];
  if(!a||!contactSrc27536.has(src))continue;
  const p=personOf27536(key,src);if(!p||!a.m)continue;
  if(contactSince27536(p,a.m)){delete ig[key];delete at[key];if(st.own)st.own[key]=a.t;}
 }
}
// Мысль о человеке помнит связь на момент появления (cur.m27536): «связались после мысли» — по ней, а не по оценке
// contact2771 (см. mark27536). У мыслей без отметки (появились до 275.36) — как было.
if(typeof open2771==='function'){
 const openBase27536=open2771;
 open2771=function(st,th,...rest){
  const cur=openBase27536.call(this,st,th,...rest);
  try{
   if(cur&&contactSrc27536.has(cur.src)&&cur.pid!=null){const p=(s.people||[]).find(x=>x.id===cur.pid);if(p)cur.m27536=mark27536(p);}
  }catch(e){console.error(e);}
  return cur;
 };
}
if(typeof contactAfter2771==='function'){
 const afterBase27536=contactAfter2771;
 contactAfter2771=function(p,cur,...rest){
  if(cur?.m27536)try{return contactSince27536(p,cur.m27536);}catch(e){console.error(e);}
  return afterBase27536.call(this,p,cur,...rest);
 };
}
if(fixes27536Base.thoughtMonth2771)thoughtMonth2771=function(...args){
 try{
  const st=s&&!s.dead?s.thoughts2771:null,cur=st?.cur,t=typeof tick2771==='function'?tick2771():0;
  if(cur&&st.mt!==t){
   if(t>=cur.exp){let still=true;try{still=still2771(cur);}catch(e){}if(still)ignored27536(cur);else answered27536(cur);}
   else if(!valid2771(cur))answered27536(cur);
  }
  if(st&&st.mt!==t)contact27536(st);
 }catch(e){console.error(e);}
 return fixes27536Base.thoughtMonth2771.apply(this,args);
};
if(fixes27536Base.wave2771)wave2771=function(id,...rest){
 let cur=null;try{cur=current2771(id);}catch(e){}
 const ok=fixes27536Base.wave2771.call(this,id,...rest);
 if(ok&&cur)try{ignored27536(cur);}catch(e){console.error(e);}
 return ok;
};
if(fixes27536Base.acts2771)acts2771=function(cur,...rest){
 let list=fixes27536Base.acts2771.call(this,cur,...rest);
 if(!Array.isArray(list))return list;
 // 7. Первая зарплата: «отложить часть» — это образ жизни, а не порядок платежей.
 if(cur?.src==='firstPay'&&typeof lifestyleMenu282==='function'&&s?.age>=18)
  list=[{label:thoughtLabels2771.firstPay,hint:'Скромно, как все или с размахом',fn:()=>lifestyleMenu282()}];
 return list.map(o=>o&&typeof o.fn==='function'?{...o,fn:(...a)=>{try{answered27536(cur);}catch(e){}return o.fn(...a);}}:o);
};
// 13. «На новом месте» — только если переехал ребёнок: место ребёнка прошлого месяца — st.loc27536.
function place27536(p){
 let city='';try{city=typeof personCity62==='function'?personCity62(p):'';}catch(e){city='';}
 return (p.country||'')+'|'+(city||'');
}
if(fixes27536Base.track2771)track2771=function(st,t,...rest){
 const before=new Set(Object.keys(st?.away||{}));
 const out=fixes27536Base.track2771.call(this,st,t,...rest);
 try{
  st.loc27536??={};
  const kids=(s.people||[]).filter(p=>p?.alive&&childRoles2771.includes(p.role)&&p.age>=17);
  for(const p of kids){
   const now=place27536(p);
   if(st.away?.[p.id]===t&&!before.has(p.id)){const prev=st.loc27536[p.id];if(prev===undefined||prev===now)st.away[p.id]=-9999;}
   st.loc27536[p.id]=now;
  }
  const ids=new Set(kids.map(p=>p.id));
  for(const id of Object.keys(st.loc27536))if(!ids.has(id))delete st.loc27536[id];
 }catch(e){console.error(e);}
 return out;
};
// 12. Продолжение: прежний герой умер — у него есть день смерти (годовщина, утрата первые полгода).
if(fixes27536Base.transformLife274)transformLife274=function(F,O,R,deceasedId,...rest){
 const out=fixes27536Base.transformLife274.call(this,F,O,R,deceasedId,...rest);
 try{
  const D=F?.people?.find(p=>p.id===deceasedId);
  if(D&&!D.alive&&!D.died54)D.died54={tick:F.clock?.ticks??O?.clock?.ticks??0,year:O?.year??F.year,age:O?.age??D.age};
 }catch(e){console.error(e);}
 return out;
};

// ---------- 15. Пункты notice61: незакрытые и последние 100 закрытых ----------
function trimNotices27536(){
 if(typeof life61!=='function')return;
 const z=life61(),list=z.notices;
 if(!Array.isArray(list)||list.length<=150)return;
 const used=new Set((s.clock?.tasks||[]).filter(t=>t&&t.notice&&!['completed','cancelled'].includes(t.state)).map(t=>t.notice));
 const open=q=>!q||q.status==='reserved'||used.has(q.id)||(typeof liveNotice61==='function'?liveNotice61(q):q.status==='offered');
 const closed=list.filter(q=>!open(q));
 const drop=new Set(closed.slice(0,Math.max(0,closed.length-100)));
 if(drop.size)z.notices=list.filter(q=>!drop.has(q));
}
autonomousMonth=function(...args){
 const out=fixes27536Base.autonomousMonth.apply(this,args);
 try{if(s&&!s.dead)trimNotices27536();}catch(e){console.error(e);}
 return out;
};

// ---------- 16. Переезд семьи ребёнком: жильё у родителей не «закончилось» ----------
let familyMove27536=0;
if(fixes27536Base.completeFamilyMove17)completeFamilyMove17=function(...args){
 familyMove27536++;
 try{return fixes27536Base.completeFamilyMove17.apply(this,args);}finally{familyMove27536--;}
};
if(fixes27536Base.ensureHome)ensureHome=function(...args){
 // Родители уже «в новой стране» (completeFamilyMove17 меняет им страну раньше, чем переносит ребёнка): ребёнок
 // переезжает с ними, relocateWithFamily сразу поселит его у них — договорённость не кончается.
 if(familyMove27536&&s&&s.age<18&&s.housing){
  const h=s.housing,o=h.occupant?living(h.occupant):null;
  if(o&&o.country!==s.country&&['parents','host'].includes(h.mode))h.occupant=null;
 }
 return fixes27536Base.ensureHome.apply(this,args);
};

// ---------- 18. «Предложить другое»: серая с причиной, если нечего предложить; «Назад» ----------
function otherWhy27536(p,current){
 if(typeof dateKinds2755==='undefined'||typeof kindWhy2755!=='function')return '';
 const teen=typeof teenDate2755==='function'&&teenDate2755(p);
 const kinds=(teen?teenKinds2755:dateKinds2755).filter(k=>k!==current&&(!/icnic/.test(k)||(typeof warm2755==='function'&&warm2755())));
 if(!kinds.length)return 'Других встреч сейчас нет';
 const why=kinds.map(k=>{try{return kindWhy2755(p,k,teen)||'';}catch(e){return 'x';}});
 if(why.some(w=>!w))return '';
 // Причина, общая для всех видов («Встреча уже назначена…»), иначе — общими словами.
 const parts=why.map(w=>w.split('; ').filter(Boolean)),common=parts[0].filter(x=>parts.every(l=>l.includes(x)));
 return common.length?common.join('; '):'Другие встречи сейчас недоступны';
}
// Окно вариантов открывается кнопкой; «Назад» — к приглашению.
function otherOpt27536(o,p,k,back){
 if(!o||o.label!=='Предложить другое'||o.disabled)return o;
 const why=otherWhy27536(p,k);
 if(why)return {...o,disabled:true,hint:why,why};
 return {...o,fn:(...a)=>{
  const sh=show;
  show=function(title,text,opts,...rest){
   if(typeof title==='string'&&title.startsWith('Предложить другое · ')&&Array.isArray(opts)){show=sh;opts=[...opts,{label:'Назад',fn:back}];}
   return sh.call(this,title,text,opts,...rest);
  };
  try{return o.fn(...a);}finally{if(show!==sh)show=sh;}
 }};
}
if(fixes27536Base.romanceWindow2755)romanceWindow2755=function(q,p,opts,...rest){
 const v=fixes27536Base.romanceWindow2755.call(this,q,p,opts,...rest);
 try{
  const k=dateKindOf2755(p,q);
  v.opts=v.opts.map(o=>otherOpt27536(o,p,k,()=>{if(s?.pending?.[0]===q&&!$('#modal').open)resolvePending();}));
 }catch(e){console.error(e);}
 return v;
};
if(fixes27536Base.initiativeMenu68)initiativeMenu68=function(id,...rest){
 let q=null,p=null;
 try{q=initiatives68().offers.find(x=>x.id===id);p=q&&living(q.person);}catch(e){}
 if(!p||q.kind!=='date'||typeof dateKindOf2755!=='function')return fixes27536Base.initiativeMenu68.call(this,id,...rest);
 const sh=show,k=dateKindOf2755(p,q),want=typeof dateTitle2755==='function'?dateTitle2755(p,q):null;
 show=function(title,text,opts,...more){
  if(want!=null&&title!==want)return sh.call(this,title,text,opts,...more);
  show=sh;
  if(Array.isArray(opts))try{opts=opts.map(o=>otherOpt27536(o,p,k,()=>initiativeMenu68(id)));}catch(e){console.error(e);}
  return sh.call(this,title,text,opts,...more);
 };
 try{return fixes27536Base.initiativeMenu68.call(this,id,...rest);}finally{if(show!==sh)show=sh;}
};

// ---------- 19. Встречи с роднёй — без свиданий ----------
function kinNoDates27536(p){
 if(!p||p.married||p.role==='Партнер')return false;
 try{if(currentPartner()?.id===p.id)return false;}catch(e){}
 // Бывший партнёр родни (все связи с роднёй в g.partners — 'former') — как обычный человек.
 if(exInlaw27536(p))return false;
 // «Партнёр близкого»: партнёр кровной родни по древу (муж тёти) — родня; партнёр друга или коллеги — как был.
 if(pgen27536.has(p.role))try{return typeof kinRelation2757==='function'&&kinRelation2757(p)?.kind==='inlaw';}catch(e){return false;}
 try{return typeof relative2757==='function'&&relative2757(p);}catch(e){return false;}
}
const dateLabels27536=new Set(['Свидания','Близость и время пары','Свидания и симпатия']);
if(fixes27536Base.meetingsMenu53)meetingsMenu53=function(id,...rest){
 const p=typeof living==='function'?living(id):null;
 if(!kinNoDates27536(p))return fixes27536Base.meetingsMenu53.call(this,id,...rest);
 const sh=show,title='Встречи · '+p.name;
 show=function(t,text,opts,...more){
  if(t===title&&Array.isArray(opts)){show=sh;opts=opts.filter(o=>!dateLabels27536.has(o?.label));}
  return sh.call(this,t,text,opts,...more);
 };
 try{return fixes27536Base.meetingsMenu53.call(this,id,...rest);}finally{if(show!==sh)show=sh;}
};

// ---------- 23. «Найти действие» ----------
const searchWords27536={
 finance32:'финансы расходы траты образ жизни накопления сбережения отложить экономия зарплата',
 housing:'район переезд снять купить',
 enterprise152:'оборудование реклама цены управляющий',
 travel52:'путёвка',
 settings27536:'настройки темп удары судьбы желания людей частота событий',
 changes27536:'важные изменения перемены переезд работа дети'
};
if(fixes27536Base.actionCatalog24)actionCatalog24=function(...args){
 const list=fixes27536Base.actionCatalog24.apply(this,args).map(a=>a&&searchWords27536[a.id]?{...a,keywords:(a.keywords||'')+' '+searchWords27536[a.id]}:a);
 if(typeof settings277==='function'&&!list.some(a=>a?.id==='settings27536'))
  list.push({id:'settings27536',group:'Досуг',label:'Настройки: темп, удары судьбы, желания людей',keywords:searchWords27536.settings27536,reason:'',fn:()=>settings277()});
 if(typeof changesMenu68==='function'&&!list.some(a=>a?.id==='changes27536'))
  list.push({id:'changes27536',group:'Семья',label:'Важные изменения',keywords:searchWords27536.changes27536,reason:'',fn:()=>changesMenu68()});
 return list;
};
