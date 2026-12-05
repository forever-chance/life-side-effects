'use strict';
// 275.71 «Предложения — окном, а не строкой в истории» (жалоба владелицы: «Приглашение с докладом … ответ доступен в
// разделе «Конференции и выступления»» — «а можно всё же окно выводить… я даже не понимаю где это»).
// Принцип: предложение, на которое нужно ответить, приходит окном (через шлюз 277b, класс «ответ») и висит пунктом
// «Ожидают ответа» до срока («×» — по теме), а в «Истории» нет строки «ответ доступен в разделе …».
// 1. Приглашение с докладом (conferences197.js): окно «Приглашение с докладом» с условиями (что, где, подготовка
//    2 мес. по 3 ч/нед., расходы, гонорар, срок ответа) — «Принять — подготовить доклад» (planConference197(true),
//    через «Неделя не сходится» gate276), «Отказаться», «Позже»; пункт «Ожидают ответа» до срока; запись о самом
//    приглашении — рутина (строка в director277-data.js), в «Историю» идёт итог ответа: «Доклад в подготовке» /
//    «Без доклада». Окно очереди — вид `conf27571` (открывает fixes27571-win.js, шлюз встаёт перед ним). Висящее
//    приглашение старой жизни получает пункт сразу (он считается на лету), окна задним числом нет.
// 2. Пункты «Ожидают ответа» там, где решение было, а пункта не было: просьба о передержке животного (pets38; запись —
//    рутина, просьбу было не найти), предложение о вязке (pet-family79), «нужно ваше согласие» на гражданство семьи
//    (family231), актёр просится в труппу (troupe317). Кнопка пункта открывает прежнее окно ответа.
// 3. Тексты записей о предложениях — без «в разделе …», «Откройте …», «Условия нужно принять отдельно»: переписываются
//    в конце хода месяца (`tidy27571`, внешняя обёртка advanceMonth/rollYear — после всех прежних переписываний,
//    включая creative293 и jobs299); к записи без кнопки ответа добавляется ссылка на решение (кнопка «Рассмотреть
//    решение» и срок под записью — navigation24).
// Подписи прежних окон, choose(i), заголовки записей и сохранённые поля не меняются; отрисовка ничего не пишет,
// случайные числа игры не тратятся. Подключается последним перед forks306.js; окна очереди — fixes27571-win.js.

const base27571={decisionItems24,decisionRecord24,decisionActive24,openDecision24,topic270,snoozeUntil270,
 advanceMonth,rollYear,conferenceMonth197:typeof conferenceMonth197==='function'?conferenceMonth197:null,
 planConference197:typeof planConference197==='function'?planConference197:null};
const conf27571Here={from:false,depth:0};
const kinds27571={conf:'conf27571',cit:'citizen27571',breed:'breed27571',sit:'sitting27571',walk:'walk27571'};
const confLabels27571={yes:'Принять — подготовить доклад',no:'Отказаться',later:'Позже'};
const confHours27571=3,confMonths27571=2;
if(typeof pendingLabels24!=='undefined')pendingLabels24.conf27571='Приглашение с докладом';

// ---------- 1. Приглашение с докладом ----------
// Приглашение — прежний path16().conferences197.offer; id выводится из него (в сохранение ничего не пишется).
function confId27571(o){return o?'conf197:'+o.ends+':'+o.field:null;}
function confOffer27571(){
 if(!s||s.dead||s.age<18||!s.clock)return null;
 let o=null;try{o=path16()?.conferences197?.offer||null;}catch(e){return null;}
 return o&&o.status==='available'&&o.ends>s.clock.ticks&&o.country===s.country&&o.city===residenceCity()?o:null;
}
function confFee27571(o){return o&&typeof permission16==='function'&&permission16(s.country,'work')?o.fee:0;}
// Без права работать в стране — без гонорара: так и пишется, а не «гонорар 0».
function feeWord27571(o){const f=confFee27571(o);return f?'гонорар '+money(f):'без гонорара — нет права работать в стране';}
function confBusy27571(){return (s.clock?.tasks||[]).some(t=>t.kind==='conference197'&&!['completed','cancelled'].includes(t.state));}
// Почему «Принять» серая — то же, что проверит planConference197 (кроме часов: их решает «Неделя не сходится»).
function confWhy27571(o){
 if(!o)return 'Приглашение уже закрыто';
 if(confBusy27571())return 'Вы уже готовите доклад';
 let p=null;try{p=conferenceProfile197();}catch(e){}
 if(!p)return 'Нужен год опыта в профильной профессии или исследовательская подготовка';
 if(s.age>=18&&o.cost>Math.max(0,s.cash))return 'Не хватает денег на подготовку: нужно '+money(o.cost);
 return '';
}
function confText27571(o){
 const fee=confFee27571(o);
 return 'Организаторы приглашают вас выступить с докладом: '+o.title+', '+o.city+'. Подготовка займёт '+confMonths27571+
  ' месяца по '+confHours27571+' ч в неделю, расходы на неё — '+money(o.cost)+'. '+
  (fee?'Гонорар после выступления — '+money(fee)+'.':'Без гонорара: у вас нет права работать в этой стране.')+
  ' Ответить можно '+untilMonth273(o.ends-1)+'.';
}
function confMenu27571(q=null){
 const o=confOffer27571();
 if(!o)return q?confSkip27571():toast('Приглашение уже закрыто.');
 const fee=confFee27571(o),why=confWhy27571(o),L=confLabels27571;
 let opts=[
  {label:L.yes,hint:'Подготовка '+money(o.cost)+' · '+feeWord27571(o),disabled:!!why,why,fn:()=>acceptConf27571()},
  {label:L.no,fn:()=>declineConf27571()},
  {label:L.later,hint:'Ответить '+untilMonth273(o.ends-1),fn:()=>{}}];
 if(q)opts=opts.map(x=>({...x,fn:()=>{if(s.pending[0]!==q)return;s.pending.shift();try{x.fn();}catch(e){console.error(e);}}}));
 const card=typeof nextCard273!=='undefined'?{kind:'conf27571',area:'Работа',sub:'Организаторы приглашают вас выступить с докладом.',
  rows:[{label:'Что',value:o.title},{label:'Город',value:o.city},
   {label:'Подготовка',value:confMonths27571+' мес. по '+confHours27571+' ч/нед.'},{label:'Расходы на подготовку',value:money(o.cost)},
   {label:'Гонорар',value:fee?money(fee)+' после выступления':'нет — без права работать в стране'},
   {label:'Ответить',value:untilMonth273(o.ends-1)}],
  main:[L.yes,L.no,L.later]}:null;
 if(card)nextCard273=card;
 try{return show('Приглашение с докладом',card?'':confText27571(o),opts);}finally{if(card)nextCard273=null;}
}
function confSkip27571(){
 s.pending.shift();if(typeof save==='function')save();
 if(s.pending.length)return resolvePending();
 if(!$('#modal').open&&typeof settleChoice==='function'){window.__gateRestore277=1;try{settleChoice();}finally{window.__gateRestore277=0;}return;}
 if(typeof render==='function')render();
}
// Окно из очереди (fixes27571-win.js). Устарело (ответили пунктом, срок вышел, переехали, «×») — не приходит.
function openWin27571(q){
 if(!s||s.dead)return confSkip27571();
 if(q.type==='conf27571'){
  const o=confOffer27571(),id=confId27571(o),ref={kind:kinds27571.conf,id};
  if(!o||id!==q.conf27571||snoozed27571(ref,o))return confSkip27571();
  return confMenu27571(q);
 }
 return confSkip27571();
}
function acceptConf27571(){
 const o=confOffer27571();if(!o)return toast('Приглашение уже закрыто.');
 let ok;
 conf27571Here.from=true;try{ok=planConference197(true);}finally{conf27571Here.from=false;}
 if(ok===false&&!(typeof time276!=='undefined'&&time276.swallow))toast(confWhy27571(o)||'Проверьте подготовку, расписание и бюджет.');
 return ok;
}
function declineConf27571(){
 const o=confOffer27571();if(!o)return;
 o.status='declined';
 log('Без доклада',o.title+', '+o.city+': вы отказались от приглашения.','Работа');
 save();render();
}
// Новое приглашение в ходе месяца — окно в очередь (шлюз решает, когда оно придёт).
if(base27571.conferenceMonth197)conferenceMonth197=function(...args){
 let o0=null;try{o0=path16()?.conferences197?.offer||null;}catch(e){}
 const out=base27571.conferenceMonth197.apply(this,args);
 try{
  const o=path16()?.conferences197?.offer,id=confId27571(o);
  if(o&&o!==o0&&o.status==='available'&&!s.pending.some(q=>q.type==='conf27571'&&q.conf27571===id))s.pending.push({type:'conf27571',conf27571:id});
 }catch(e){console.error(e);}
 return out;
};
// Подготовка доклада — новое обязательство недели: через «Неделя не сходится» (time276). Решение окна — окончательное:
// прежняя проверка свободных часов внутри planConference197 его не перебивает (forceRun276, как «Взять всё равно»).
function confBlocked27571(invited){
 try{
  if(s.age<18||s.dead||confBusy27571()||!conferenceProfile197())return true;
  const o=invited?confOffer27571():conferenceTerms197(conferenceProfile197());
  return !o||s.age>=18&&o.cost>Math.max(0,s.cash);
 }catch(e){return true;}
}
// «Отказаться» в «Неделя не сходится» — туда, откуда пришли: окно приглашения или прежнее «Конференции и выступления».
function back27571(){
 const from=conf27571Here.from;
 return ()=>{if(from&&confOffer27571())return confMenu27571();if(typeof conferenceMenu197==='function')return conferenceMenu197();};
}
if(base27571.planConference197)planConference197=function(invited,...args){
 const B=base27571.planConference197;
 if(typeof gate276!=='function'||typeof forceRun276!=='function')return B.call(this,invited,...args);
 if(!gate276({label:'Доклад · '+((invited?confOffer27571()?.title:'')||'заявка'),hours:confHours27571,area:'plans',
  blocked:()=>confBlocked27571(invited),go:()=>planConference197(invited,...args),back:back27571()}))return false;
 const o=invited?confOffer27571():null,blocked=confBlocked27571(invited);
 const ok=blocked?B.call(this,invited,...args):forceRun276(()=>B.call(this,invited,...args));
 try{
  if(ok&&o&&o.status==='accepted'){
   const fee=confFee27571(o);
   log('Доклад в подготовке',o.title+', '+o.city+'. Два месяца подготовки по '+confHours27571+' ч в неделю'+
    (fee?', гонорар после выступления — '+money(fee):', без гонорара')+'.','Работа');
   save();
  }
 }catch(e){console.error(e);}
 return ok;
};

// ---------- 2. Пункты «Ожидают ответа» без прежнего пункта ----------
// Только чтение: состояния не заводятся (s.pet38, s.petFamily79, s.family17 — как есть).
// Только семейное оформление (переехали ребёнком): гражданства страны ещё нет, согласия ещё не давали, родитель живёт
// в этой стране (у 'consent' — тот, кто подавал документы). Своё рабочее разрешение и натурализация — пункт documents45.
function citizenApp27571(){
 const n=s?.family17?.citizenship231,q=n?.application;
 if(!q||!['consent','adult'].includes(q.status)||q.country!==s.country||s.age<18||s.dead||q.adultConsent)return null;
 if(!(n.arrivalAge<18)||(s.citizenships||[]).includes(s.country))return null;
 if(q.status==='adult'&&(n.nextAttempt||0)>s.clock.ticks)return null;
 const here=p=>!!p&&p.alive&&p.country===s.country;
 if(q.status==='consent'&&!here(living(q.parentId)))return null;
 if(q.status==='adult'&&!s.people.some(p=>['Мать','Отец'].includes(p.role)&&here(p)))return null;
 return q;
}
function sittings27571(){
 if(!s||s.dead||s.age<18)return [];
 return (s.pet38?.sitting||[]).filter(q=>q.status==='offered'&&q.expires>=s.clock.ticks&&q.country===s.country&&q.city===residenceCity()&&living(q.owner)?.alive);
}
function breeds27571(){
 if(!s||s.dead||s.age<18||typeof breedingOffer80!=='function')return [];
 const out=[];
 for(const p of s.pets||[]){
  const o=p?.breeding80?.offer;if(!o)continue;
  try{if(breedingOffer80(p)&&canBreed79(p)&&!(s.petFamily79&&activeLitter79(p.id)))out.push({p,o});}catch(e){}
 }
 return out;
}
function walks27571(){
 if(!s||s.dead||typeof bzOwned272!=='function')return [];
 const out=[];
 for(const b of bzOwned272()){
  const w=b?.troupe317?.walk;
  try{if(w&&w.p&&w.until>=s.clock.ticks&&!(b.staff155||[]).includes(w.p.id)&&typeof theatre317==='function'&&theatre317(b))out.push({b,w});}catch(e){}
 }
 return out;
}
// Запись решения: q для «×» (срок — последний месяц, когда ещё можно ответить) и кнопки под записью «Истории».
function record27571(ref){
 const k=ref?.kind;
 if(k===kinds27571.conf){const o=confOffer27571();return o&&confId27571(o)===ref.id?{...o,expires:o.ends-1}:null;}
 if(k===kinds27571.cit){const q=citizenApp27571();return q&&'cit:'+q.country===ref.id?q:null;}
 if(k===kinds27571.sit)return sittings27571().find(q=>q.id===ref.id)||null;
 if(k===kinds27571.breed){const x=breeds27571().find(x=>x.o.id===ref.id);return x?{...x.o,petId:x.p.id,expires:x.o.expires-1}:null;}
 if(k===kinds27571.walk){const x=walks27571().find(x=>x.b.id===ref.id);return x?{...x.w,businessId:x.b.id,expires:x.w.until}:null;}
 return undefined;
}
function own27571(ref){return !!ref&&Object.values(kinds27571).includes(ref.kind);}
function snoozed27571(ref,q){try{return typeof snoozed270==='function'&&snoozed270(ref,q);}catch(e){return false;}}
decisionRecord24=function(ref,...rest){return own27571(ref)?record27571(ref)||null:base27571.decisionRecord24.call(this,ref,...rest);};
decisionActive24=function(ref,...rest){return own27571(ref)?!!record27571(ref):base27571.decisionActive24.call(this,ref,...rest);};
function items27571(){
 const out=[],add=(ref,q,title,note)=>{if(!snoozed27571(ref,q))out.push({ref,q,title,note,expires:q.expires});};
 const o=confOffer27571();
 if(o){const ref={kind:kinds27571.conf,id:confId27571(o)};add(ref,record27571(ref),'Приглашение с докладом',o.title+' · '+feeWord27571(o)+' · '+confMonths27571+' мес. по '+confHours27571+' ч/нед.');}
 const c=citizenApp27571();
 if(c)add({kind:kinds27571.cit,id:'cit:'+c.country},c,'Гражданство семьи · '+(countries[c.country]?.name||c.country),
  c.status==='consent'?'Документы готовы — нужно ваше согласие':'Родители могут оформить его вместе с вами');
 for(const q of sittings27571()){const p=living(q.owner);add({kind:kinds27571.sit,id:q.id},q,'Передержка · '+q.pet.name,
  (p?.name||'Знакомый')+' уезжает на '+q.duration+' мес. · вам '+money(q.fee)+'/мес.');}
 for(const x of breeds27571()){const ref={kind:kinds27571.breed,id:x.o.id};add(ref,record27571(ref),'Вязка · '+x.p.name,'Кандидат той же породы');}
 for(const x of walks27571()){const ref={kind:kinds27571.walk,id:x.b.id};add(ref,record27571(ref),'Просится в труппу · '+x.w.p.name,'«'+x.b.title+'»');}
 return out;
}
// Свои пункты встают в прежний список по сроку, ничего в нём не переставляя; мысли 277.1 остаются в конце.
function merge27571(list,add){
 const out=list.slice(),late=i=>i?.ref?.kind==='thought2771'||i?.ref?.kind==='thought';
 const exp=i=>Number.isFinite(i?.expires)?i.expires:Infinity;
 for(const a of add.slice().sort((x,y)=>exp(x)-exp(y))){
  let k=out.findIndex(i=>late(i)||exp(i)>exp(a));
  if(k<0)k=out.length;
  out.splice(k,0,a);
 }
 return out;
}
decisionItems24=function(...args){
 let list=base27571.decisionItems24.apply(this,args);
 if(!s||s.dead)return list;
 // Окно приглашения в очереди — не отдельный пункт «Событие с выбором»: пункт приглашения уже есть.
 list=list.filter(i=>!(i.ref?.kind==='pending'&&i.q?.type==='conf27571'));
 let add=[];try{add=items27571();}catch(e){console.error(e);}
 return add.length?merge27571(list,add):list;
};
openDecision24=function(kind,id,...rest){
 const ref={kind,id};
 if(!own27571(ref))return base27571.openDecision24.call(this,kind,id,...rest);
 const q=record27571(ref);
 if(!q)return toast('Это решение уже закрыто или потеряло актуальность.');
 if(kind===kinds27571.conf)return confMenu27571();
 if(kind===kinds27571.cit)return citizenshipMenu231();
 if(kind===kinds27571.sit)return sittingDetails38(id);
 if(kind===kinds27571.breed)return breedingOfferMenu80(q.petId);
 if(kind===kinds27571.walk)return hireMenu317(q.businessId);
};
// «×» — по теме: приглашение на доклад и гражданство бывают по одному; передержка — по владельцу; вязка и труппа
// пересоздаются с новым id (по питомцу и по театру).
topic270=function(ref,q,...rest){
 const k=ref?.kind;
 if(k===kinds27571.conf||k===kinds27571.cit)return k;
 if(k===kinds27571.sit)return q?.owner?k+':'+q.owner:null;
 if(k===kinds27571.breed)return q?.petId?k+':'+q.petId:null;
 if(k===kinds27571.walk)return q?.businessId?k+':'+q.businessId:null;
 return base27571.topic270.call(this,ref,q,...rest);
};
snoozeUntil270=function(ref,q,item=null,...rest){
 if(own27571(ref)&&!Number.isFinite(item?.expires)&&Number.isFinite(q?.expires))item={...(item||{}),expires:q.expires};
 return base27571.snoozeUntil270.call(this,ref,q,item,...rest);
};

// ---------- 3. Тексты записей о предложениях ----------
// Правило: заголовок (строка или регулярка), что заменить (строка или регулярка) и на что; ref(e) — ссылка на решение,
// если у записи её нет. Применяется к записям, появившимся за ход месяца, после всех прежних переписываний.
function app27571(test){
 try{const a=(s.creative47?.applications||[]).filter(a=>a.status==='offered'&&a.until>s.clock.ticks&&test(a));
  const x=a.sort((p,q)=>(q.tick||0)-(p.tick||0))[0];return x?{kind:'creative47',id:x.id}:null;}catch(e){return null;}
}
const tidy27571=[
 {t:'Работодатель предлагает новые условия',from:' Можно принять или отклонить в разделе текущей работы.',to:''},
 {t:'Есть предложение об условиях работы',from:'Откройте «Обязанности и условия». ',to:'Руководитель согласен изменить условия работы. '},
 {t:'Родители предлагают временную помощь',from:' Ответьте в разделе семейных соглашений; без согласия перевода не будет.',to:' Без вашего согласия перевода не будет.'},
 {t:'Семья предложила условия',from:' Примите или отклоните в семейных соглашениях. До согласия платежей нет.',to:' До вашего согласия платежей нет.'},
 {t:'Компания предлагает оплату образования',from:' Требуется принять условия в разделе «Образование за счёт компании».',to:' Оплата начнётся только с вашего согласия.'},
 {t:'Предложено продление договора',from:' Примите предложение в напоминаниях до окончания договора.',to:' Ответить нужно до окончания договора.'},
 {t:'Предложение по творческому проекту',from:/([.:])\s*[Уу]словия доступны в разделе «Портфолио и заказы»\./,to:'.',
  ref:e=>app27571(a=>String(e.text).startsWith(a.offer?.title||'\u0000'))},
 {t:['Заказчик вернулся','Рекомендация новому заказчику'],from:' Условия нужно принять отдельно.',to:' Принять можно в течение трёх месяцев.'},
 {t:'Приглашение в новый проект',from:/\s*Ответить можно в разделе «Портфолио и заказы»\./,to:' Принять можно в течение трёх месяцев.',
  ref:()=>app27571(a=>a.offer?.sourceWork191&&!a.offer.bridge193&&a.tick===s.clock.ticks)},
 {t:'Приглашение в смежный проект',from:'В «Портфолио и заказах» появилось предложение «',to:'Вам предлагают «',
  ref:()=>app27571(a=>a.offer?.bridge193&&a.tick===s.clock.ticks)},
 {t:['Предложение о зачислении','Отказ в поступлении'],from:/\s*Результат в разделе заявок\./,to:''},
 {t:['Приглашение на собеседование','Отказ на резюме'],from:/\s*Ответ в разделе работы\./,to:''},
 {t:'Семейные документы готовы',from:'Вы уже совершеннолетний персонаж. Подтвердите оформление в разделе «Гражданство семьи».',
  to:'Вам уже 18: оформление завершится только с вашего согласия.',ref:()=>{const q=citizenApp27571();return q?{kind:kinds27571.cit,id:'cit:'+q.country}:null;}},
 {t:'Предложение о вязке',from:' Ответить можно в меню животных.',to:'',
  ref:e=>{const x=breeds27571().find(x=>String(e.text).startsWith(x.p.name+' · '));return x?{kind:kinds27571.breed,id:x.o.id}:null;}},
 {t:/^Просится в труппу · /,from:/ Ответить можно в окне «Труппа» до ([^.]+)\./,to:' Ответить — до $1.',
  ref:e=>{const n=String(e.title).replace(/^Просится в труппу · /,''),x=walks27571().find(x=>x.w.p.name===n);return x?{kind:kinds27571.walk,id:x.b.id}:null;}},
 {t:'Приглашение с докладом',from:' · ответ доступен в разделе «Конференции и выступления».',to:'.'}
];
function tidyRule27571(title){
 return tidy27571.find(r=>r.t instanceof RegExp?r.t.test(title):Array.isArray(r.t)?r.t.includes(title):r.t===title)||null;
}
function tidyEntry27571(e){
 const r=e&&typeof e.title==='string'&&typeof e.text==='string'?tidyRule27571(e.title):null;
 if(!r)return false;
 let text=e.text;
 text=r.from instanceof RegExp?text.replace(r.from,r.to):text.split(r.from).join(r.to);
 let changed=text!==e.text;
 if(changed)e.text=text.replace(/\s{2,}/g,' ').trim();
 if(r.ref&&!e.decision24&&!e.offer23){const ref=r.ref(e);if(ref){e.decision24=ref;changed=true;}}
 return changed;
}
// Записи, которых не было до хода: старые (и те, что режиссёр переставил) не переписываются и ссылок не получают.
function tidyNew27571(before){
 let n=0;
 for(const e of s?.log||[]){if(!e||before.has(e))continue;try{if(tidyEntry27571(e))n++;}catch(err){console.error(err);}}
 return n;
}
for(const name of ['advanceMonth','rollYear']){
 const B=base27571[name];
 if(typeof B!=='function')continue;
 window[name]=function(...args){
  // rollYear внутри хода месяца — разбирает внешний вызов: один раз, одна запись и одна отрисовка.
  if(conf27571Here.depth>0)return B.apply(this,args);
  const before=new Set(s?.log||[]);
  let out;
  conf27571Here.depth++;
  try{out=B.apply(this,args);}finally{conf27571Here.depth--;}
  try{if(s&&tidyNew27571(before)){if(typeof save==='function')save();if(typeof render==='function'&&!(typeof click27564!=='undefined'&&click27564.flushing))render();}}catch(e){console.error(e);}
  return out;
 };
}
