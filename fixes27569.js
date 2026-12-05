'use strict';
// Сборка 275.69 «Сверка №8» — после fixes27568.js, перед forks306.js, storage304.js и bootstrap61.js.
//
// 1. Открытие жизни после 304. С 304 жизнь при открытии страницы открывает boot304 (storage304-boot.js) после загрузки
//    всех скриптов — тем же loadCharacter, что «Персонажи». Починки «при загрузке файла» в конце файлов
//    (`if(s){ensureX();save();render();}`, `if(s)siblingState274()` и т. п.) жизнь больше не застают: s ещё пуст.
//    Большая часть из них и так выполняется — у файла своя обёртка loadCharacter (fixes257, business265, films269,
//    texts270, bills270, fixes27524, time276, fixes27536, lifestyle282, pensions283, health284, fixes27544,
//    inflation294, pensions2831, fixes27567, forks306, bootstrap61), обёртка parseLife (unis2791, fixes27537) или
//    первая отрисовка (render → ensureUX и его обёртки). Не выполнялись вовсе до первого месяца — заготовка братьев и
//    сестёр 274 у старого сохранения (siblingState274 тратит случайное число: при открытии прежним путём — при открытии,
//    после 304 — в первом месяце, и дальше вся жизнь шла по другим случайным числам), право работать по своему диплому
//    (homeLicenses2756). Таблица всех таких мест — CHANGES-275.txt, раздел 275.69.
//    Теперь все верхнеуровневые починки, у которых нет своей обёртки, выполняются при открытии жизни (loadCharacter) в
//    том же порядке, что шли файлы, перед первой отрисовкой — как при прежнем открытии страницы. «Персонажи» тоже
//    открывают через loadCharacter: один раз (код в конце файлов при этом s не застаёт — жизнь уже открыта, а не
//    открывается). Прежний путь (режим 'ls', STORE=off) — как был: жизнь открывает saves.js во время загрузки, код в
//    конце файлов её видит, loadCharacter не вызывается. Все шаги — те же функции, что в конце файлов, повторный вызов
//    ничего не меняет.
// 2. «Поехать вслед за семьёй?»: без разрешения на проживание «Присоединиться к семье» — серая с причиной (было:
//    кнопка снимала окно, тост «Сначала необходимо разрешение…», запись «Вы снова рядом», а героя уже выселили).
//    Переезд не удался (деньги) — окно остаётся. Пока окно ждёт решения, жильё у родителей не «заканчивается»:
//    выселяет только ответ «Остаться и объяснить свой выбор» (как и написано в окне).
// Случайные числа игры не тратятся, отрисовка не пишет в s.

const B27569={
 loadCharacter:typeof loadCharacter==='function'?loadCharacter:null,
 resolvePending:typeof resolvePending==='function'?resolvePending:null,
 ensureHome:typeof ensureHome==='function'?ensureHome:null
};

// ======================= 1. Открытие жизни =======================
// [файл, шаг] — в порядке файлов в index.html; шаг — то, что файл делает в конце при открытии страницы прежним путём
// (без save() и render(): их делает loadCharacter). Без своей обёртки loadCharacter/parseLife.
const open27569=[
 ['chapter.js',()=>enrichLife()],
 ['events.js',()=>{s.receipts??=[];}],
 ['stories.js',()=>ensureStories()],
 ['individual.js',()=>ensureIndividual()],
 ['housing.js',()=>ensureHome()],
 ['education.js',()=>educationState()],
 ['outcomes.js',()=>outcomeState()],
 ['family-school.js',()=>familySchoolState()],
 ['ux05.js',()=>ensureUX()],
 ['trajectory-ui16.js',()=>path16()],
 ['family17.js',()=>ensureFamily17()],
 ['career18.js',()=>{romanceState18();company18();}],
 ['clubs19.js',()=>clubState19()],
 ['agreements21.js',()=>{agreements21();company18();}],
 ['development22.js',()=>{development22();company18();}],
 ['family231.js',()=>citizenshipState231()],
 ['portraits33.js',()=>ensurePortraits33()],
 ['finance36.js',()=>finance36()],
 ['pets38.js',()=>ensurePets38()],
 ['finance39.js',()=>finance39()],
 ['finance40.js',()=>finance40()],
 ['housing42.js',()=>housingState42()],
 ['finance43.js',()=>finance43()],
 ['characters43.js',()=>ensureCharacters43()],
 ['tuition44.js',()=>tuitionState44()],
 ['documents45.js',()=>documents45()],
 ['specializations46.js',()=>ensureSpecialties46()],
 ['creative47.js',()=>creative47()],
 ['circles48.js',()=>circles48()],
 ['social49.js',()=>social49()],
 ['clients50.js',()=>clients50()],
 ['settling51.js',()=>settling51()],
 ['travel52.js',()=>travel52()],
 ['family-travel53.js',()=>familyTravel53()],
 ['immersion53.js',()=>immersion53()],
 ['romance54.js',()=>{family54();events54();teenState54();community54();}],
 ['child-health55.js',()=>{autonomy55();childhood55();for(const p of ownChildren55())childState55(p);}],
 ['vehicles56.js',()=>transportState56()],
 ['incidents56.js',()=>incidents56()],
 ['journeys57.js',()=>journeys57()],
 ['aging58.js',()=>generations58()],
 ['estates58.js',()=>estates58()],
 ['club-skills72.js',()=>{syncClubSkills72();for(const m of clubState19().memberships)m.languageTick72??=s.clock.ticks;}],
 ['school-languages73.js',()=>{initSchoolLanguages73();for(const p of schoolLanguageStudents73())initSchoolLanguages73(p);}],
 ['continue274.js',()=>siblingState274()],
 ['fixes27515.js',()=>migrateBooks27515()],
 ['fixes2756.js',()=>{if(s.clock)homeLicenses2756();}],
 ['districts288.js',()=>{if(s.housing)normalizeHome288();}],
 ['bootstrap61.js',()=>ensureUX()]
];
// Сколько раз шаги выполнялись (для теста: при открытии страницы и через «Персонажи» — по одному разу).
const open27569Stat={runs:0,errors:[]};
function lifeOpened27569(){
 if(typeof s==='undefined'||!s)return;
 open27569Stat.runs++;
 for(const [file,step] of open27569){
  try{step();}catch(e){
   // Шаг файла, которого нет (ReferenceError у функции), — пропуск, как пропустил бы его отсутствующий файл.
   if(!(e instanceof ReferenceError)){open27569Stat.errors.push(file+': '+(e&&e.message));console.error('275.69 '+file,e);}
  }
 }
}
// Шаги — перед первой отрисовкой открытой жизни (loadCharacter: s = новая жизнь → save() → render()), как прежде:
// saves.js открывал жизнь, и код в конце следующих файлов шёл раньше их обёрток отрисовки.
if(B27569.loadCharacter)loadCharacter=function(...args){
 const before=typeof s!=='undefined'?s:null,renderBase=render;
 let ran=false;
 const mine=function(...a){
  if(!ran&&typeof s!=='undefined'&&s&&s!==before){ran=true;if(render===mine)render=renderBase;lifeOpened27569();}
  return renderBase.apply(this,a);
 };
 render=mine;
 let out;
 try{out=B27569.loadCharacter.apply(this,args);}
 finally{if(render===mine)render=renderBase;}
 // Жизнь открылась без отрисовки внутри (её не было) — шаги после.
 if(!ran&&typeof s!=='undefined'&&s&&s!==before){ran=true;lifeOpened27569();}
 if(ran)try{save();}catch(e){console.error(e);}
 return out;
};

// Прежний путь (режим 'ls': жизнь открыта saves.js во время загрузки). Код в конце ранних файлов отрисовывал жизнь ещё
// старыми функциями: отрисовка «Адрес и маршрут» (housing.js → homeCost → parentLiving17) заводила ребёнку у родителей
// договорённость о жилье (s.family17.household) — до обёртки 275.67, по которой у ребёнка её нет. Заводилась не всегда
// (у подростка 16 лет из сборки 289 ранняя отрисовка до неё не доходила), и через базу (304) её нет никогда. Здесь — как
// через базу: у ребёнка, у которого в записанной жизни договорённости не было, она снимается (записанная — остаётся).
try{
 if(typeof s!=='undefined'&&s&&!s.dead&&s.age<18&&s.family17?.household&&typeof loadedSave!=='undefined'&&loadedSave&&loadedSave.id===s.saveId&&typeof parseLife==='function'){
  const was=parseLife(loadedSave.raw);
  if(was&&was.saveId===s.saveId&&!was.family17?.household)s.family17.household=was.family17?.household??null;
 }
}catch(e){console.error(e);}

// ======================= 2. «Поехать вслед за семьёй?» =======================
function familyMoveWhy27569(q){
 try{
  if(s.age>=18&&q.country!==s.country&&typeof permission16==='function'&&!permission16(q.country,'study'))
   return 'Нужно разрешение на проживание '+(typeof inCountry27536==='function'?inCountry27536(q.country):countries[q.country]?.name||q.country);
 }catch(e){console.error(e);}
 return '';
}
// Пока окно ждёт ответа, жильё у родителя, который уехал, не кончается: ensureHome (housing.js) выселил бы раньше
// решения. Выселяет ответ «Остаться…» (он сам переводит жильё на аренду).
let holdHome27569=0;
function heldOccupant27569(){
 if(typeof s==='undefined'||!s||s.age<18||!s.housing)return null;
 const h=s.housing;
 if(!h.occupant||!['parents','host'].includes(h.mode))return null;
 if(!holdHome27569&&!(s.pending||[]).some(q=>q&&q.type==='familyMove'))return null;
 const o=typeof living==='function'?living(h.occupant):null;
 if(!o||o.country===s.country)return null;
 if(!holdHome27569&&!(s.pending||[]).some(q=>q&&q.type==='familyMove'&&q.country===o.country))return null;
 return o;
}
if(B27569.ensureHome)ensureHome=function(...args){
 const o=heldOccupant27569();
 if(!o)return B27569.ensureHome.apply(this,args);
 const cc=o.country;
 o.country=s.country;
 try{return B27569.ensureHome.apply(this,args);}finally{o.country=cc;}
};
// Согласие переехать, а переезд ждёт окна «Питомцы и переезд» (pet-household183: relocateWithFamily вернул false) —
// окно семьи остаётся в очереди с отметкой join27569; переехали («Взять с собой») — решение завершается здесь: одна запись
// «Вы снова рядом» и близость, как у кнопки (иначе pendingValid05 молча снимал окно). «×» в окне питомцев — окно семьи
// приходит снова, жильё у родителей держится (heldOccupant27569).
function joinDone27569(){
 if(typeof s==='undefined'||!s||!Array.isArray(s.pending))return;
 for(const q of s.pending.slice()){
  if(!q||q.type!=='familyMove'||!q.join27569||q.country!==s.country)continue;
  s.pending.splice(s.pending.indexOf(q),1);
  const p=living(q.id);
  if(p){rel(p,{affection:5,trust:3});log('Вы снова рядом',p.name+': вы решили жить в одной стране.','Семья',true);}
 }
}
if(typeof cleanPending05==='function'){
 const cpBase27569=cleanPending05;
 cleanPending05=function(...args){try{joinDone27569();}catch(e){console.error(e);}return cpBase27569.apply(this,args);};
}
if(B27569.resolvePending)resolvePending=function(...args){
 try{joinDone27569();}catch(e){console.error(e);}
 const q=typeof s!=='undefined'&&s?s.pending?.[0]:null;
 if(!q||q.type!=='familyMove')return B27569.resolvePending.apply(this,args);
 const old=show;
 // Пока решается окно (и когда правило 275.60 «одна кнопка» исполняет «Остаться» без окна) — жильё не кончается раньше
 // ответа: выселяет сам ответ «Остаться…», переезд к семье переселяет.
 const mine=function(title,text,opts,...rest){
  show=old;
  if(title==='Поехать вслед за семьей?'&&Array.isArray(opts))opts=opts.map(o=>{
   if(!o||typeof o.fn!=='function')return o;
   if(o.label==='Присоединиться к семье'){
    const why=familyMoveWhy27569(q);
    if(why)return {...o,disabled:true,why};
    // Как прежняя кнопка (family-school.js): переезд не прошёл (не хватило денег у плательщиков) — окно остаётся, записи
    // «Вы снова рядом» нет; ждёт окна питомцев — см. joinDone27569.
    return {...o,fn:()=>{
     const p=living(q.id);
     const i=s.pending.indexOf(q);if(i>=0)s.pending.splice(i,1);
     holdHome27569++;
     try{relocateWithFamily(q.country,p?p.id:null,c().cost*.05);}finally{holdHome27569--;}
     if(s.country!==q.country){
      if($("#modal")?.open)q.join27569={tick:s.clock.ticks};
      if(!s.pending.includes(q))s.pending.unshift(q);
      return;
     }
     if(p){rel(p,{affection:5,trust:3});log('Вы снова рядом',p.name+': вы решили жить в одной стране.','Семья',true);}
    }};
   }
   if(o.label==='Остаться и объяснить свой выбор'){
    const fn=o.fn;
    return {...o,fn:()=>{holdHome27569++;try{fn();}finally{holdHome27569--;}}};
   }
   return o;
  });
  return old.call(this,title,text,opts,...rest);
 };
 show=mine;
 holdHome27569++;
 try{return B27569.resolvePending.apply(this,args);}finally{holdHome27569--;if(show===mine)show=old;}
};

// ======================= 3. Прогноз: деньги к началу месяца =======================
// forecast27514 считает месяц k строками на тике T+k (at27514(k, fn, cash)), cash — остаток к началу месяца k, по нему
// проценты вклада 294 (depMonth294), нуждаемость 283 (needy283) и всё, что смотрит на деньги героя. Остаток шёл из
// внутреннего цикла прогноза, а образ жизни 282 обрезается «только сверх запаса на два месяца расходов» (charge282: при
// малом остатке списывается меньше) уже после него, в своей обёртке. Месяц k+1 видел остаток без этой разницы — в jp и
// de с постоянной работой и небольшими деньгами проценты по вкладу в прогнозе были ниже, чем потом зачислял месяц
// (−20…−100 за полгода; проверяющие 305). Теперь, если образ жизни в прогнозе обрезан (lifestyle282 пишет в строку
// прогноза shift282 — сколько недосписано к концу месяца), прогноз считается ещё раз, и остаток к началу месяца k для
// строк — с этой разницей (до сходимости, не больше 4 раз; без обрезки — один раз, как было). Только вызов месяца k из
// цикла прогноза; обёртки после цикла (pensions283, pensions2831) передают остаток своего слоя — его не трогаем.
const fc27569={on:null,passes:0};
if(typeof at27514==='function'){
 const atBase27569=at27514;
 at27514=function(k,fn,cash,...rest){
  const st=fc27569.on;
  if(st&&k>=2&&Number.isFinite(cash)){
   if(!(k in st.seen))st.seen[k]=cash;
   const d=st.inj[k];
   if(d&&cash===st.seen[k])cash+=d;
  }
  return atBase27569.call(this,k,fn,cash,...rest);
 };
}
if(typeof forecast27514==='function'){
 const fcBase27569=forecast27514;
 forecast27514=function(...args){
  if(fc27569.on)return fcBase27569.apply(this,args);
  let inj={},out=null;
  for(let pass=0;pass<4;pass++){
   const st={inj,seen:{}};
   fc27569.on=st;fc27569.passes++;
   try{out=fcBase27569.apply(this,args);}finally{fc27569.on=null;}
   if(!Array.isArray(out))return out;
   const next={};let moved=false;
   for(let k=2;k<=out.length;k++){
    const d=+out[k-2]?.shift282||0;
    if(Math.abs(d)>=.5)next[k]=d;
    if(Math.abs((next[k]||0)-(inj[k]||0))>=.5)moved=true;
   }
   if(!moved)break;
   inj=next;
  }
  return out;
 };
}
// Живёте у родителей: родитель, которому 67 (или исполнится в месяцах прогноза), выходит на пенсию в начале месяца
// (aging58 retireNPC58 из familyBeginMonth54 и familyMonthly17) — его доход месяца уже пенсия. Доля родителей за жильё
// (household27514: зачисление familyMonthly17 в fixes27530, деньги родителя из месяца в месяц parentCredit27563)
// считала доход по работе: прогноз обещал долю, которую родитель с пенсией не потянет (de: +74…+834 за полгода).
// Теперь в этих расчётах родитель, которому пора на пенсию, — уже с пенсией (та же доля, что назначит retireNPC58);
// в сохранение ничего не пишется.
function retireDue27569(p){
 if(!p||!p.alive||!(p.age>=67)||p.aging58?.retired)return null;
 const j=p.bio27?.job||p.agency55?.job||null;
 const r=p.bio27?.pension??(j?.incomeRatio??p.finance17?.incomeRatio??.65)*.38;
 return Number.isFinite(r)?r:null;
}
if(typeof household27514==='function'){
 const hhBase27569=household27514;
 household27514=function(...args){
  let p=null,r=null;
  try{
   // Тот же родитель, что parentLiving17 (family17.js), но без записи f.household.
   const h=s&&!s.dead&&s.age>=18?s.housing:null;
   p=h&&h.mode==='parents'&&h.active&&typeof parents17==='function'?(living(h.occupant)||parents17().find(q=>q.country===s.country)||null):null;
   r=p&&typeof parents17==='function'&&parents17().includes(p)?retireDue27569(p):null;
  }catch(e){r=null;}
  if(r==null)return hhBase27569.apply(this,args);
  const b=p.bio27,a=p.finance17,keep=b?{job:b.job,had:Object.prototype.hasOwnProperty.call(b,'pension'),pension:b.pension}:null,kr=a?a.incomeRatio:undefined;
  try{
   if(b){b.job=null;b.pension=r;}
   if(a)a.incomeRatio=r;
   return hhBase27569.apply(this,args);
  }finally{
   if(b){b.job=keep.job;if(keep.had)b.pension=keep.pension;else delete b.pension;}
   if(a)a.incomeRatio=kr;
  }
 };
}
