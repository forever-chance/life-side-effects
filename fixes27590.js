// 275.90 «Сверка №13» — находки проверяющих по сборкам 278, 278.1, 323, 324, 325 (одной точечной сборкой).
// Точечно «275.90» — mirror323.js, mirror323-data.js, mirror324.js, mirror324-data.js, where2781.js, where2781-data.js,
// where278.js, where278-data.js, autonomy325-data.js, director277-data.js, display269.js, offline-worker.js.
// Здесь (номера — по отчётам: 1 — сохранения, 2 — деньги и время, 3 — экран, 4 — стыки):
//  1.1 — окно очереди, которое никто не открыл, снимается: fixes27590-q.js (сервис-воркер подставляет его и прежним
//        сборкам из офлайн-кэша);
//  1.3 — продолжение 274 возвращает людям деньги незавершённых дел 323 (сбор за переезд издалека, дорога гостя);
//  1.4 — отрисовка не пишет: «Общение · Имя» не двигает счётчик id (s.path16.serial), новая жизнь сразу получает
//        состояние пенсии 283 и подростковых знакомств 54 (как при открытии), а не при первом показе «Планов»;
//  2.2 — прогноз 27514 и monthlyBudget видят занятия в расписании, за которые платят при начале (кофе 325 и прочее):
//        строка «Занятия по записи» в ближайший месяц — то, что спишет startTask05;
//  3.8 — «Встречи · Имя» у человека в отъезде, больнице, под стражей: причина наверху, встречи — серые;
//  3.9 — пустое «Подробнее» в карточке 273 не показывается;
//  4.P2-1 — родитель под стражей не начинает переезд семьи; ребёнок, который живёт не с родителями (опека бабушки,
//        приёмная семья, детский дом), с ними не уезжает;
//  4.P3-1 — помощь с уроками 320: кто в отъезде или в больнице, не помогает; журнал 278 видит дела помощи и визитов;
//  4.P3-4 — окна 298/300/303/311 ждут окон 278.1 (ребёнок перед программой, переезд семьи героя-ребёнка);
//  4.P3-5 — родитель, которому нужен уход или который болеет, в отпуск и командировки журнала 278 не уезжает;
//  4.P4 — прибавка 325 не принимается в месяц, когда работа кончается (договор, сокращение, травма, больничный).
// Отрисовка не пишет, случайные числа игры не тратятся, прогноз = факт.
'use strict';
const B27590={};
for(const k of ['transformLife274','start','at27514','lines27514','beginFamilyMove','completeFamilyMove17','nearMe320','committed278',
 'odds278','raiseOffer325','meetingsMenu53','adopt273','tripHint27543'])
 B27590[k]=typeof window[k]==='function'?window[k]:null;
function t90(){return s?.clock?.ticks??0;}
function fin90(x,d=0){x=Number(x);return Number.isFinite(x)?x:d;}
function fx90(a,b){try{return a&&b&&a!==b&&typeof fxRate86==='function'?fin90(fxRate86(a,b),1):1;}catch(e){return 1;}}
// Подмена show на один вызов: окно по заголовку (как в 323, 278.1).
function patchShow90(test,fn,run){
 const old=show;let done=false;
 show=function(title,text,opts,...more){
  if(!done&&test(title,opts)){
   done=true;show=old;
   try{const r=fn(title,text,opts||[]);if(r){if(r.opts)opts=r.opts;if(r.text!=null)text=r.text;}}catch(e){console.error(e);}
  }
  return old.call(this,title,text,opts,...more);
 };
 try{return run();}finally{if(!done)show=old;}
}

// ---------- 1.3. Продолжение 274: деньги людей в незавершённых делах 323 ----------
// Сбор за переезд издалека (far323: fee323 из денег партнёра) и дорога гостя (guest323: gfare323) возвращаются только
// отменой или «не состоялся». Продолжение очищает дела нового героя — возвращаем людям прежнего мира (O — копия) до
// того, как продолжение посчитает их деньги (наследник берёт свои сбережения из них же).
function refund90(O){
 const ppl=O?.people||[],find=id=>ppl.find(p=>p&&p.id===id&&p.alive!==false);
 for(const t of O?.clock?.tasks||[]){
  if(!t||['completed','cancelled'].includes(t.state))continue;
  if(t.kind==='inviteMove'&&t.far323&&!t.feeBack323&&fin90(t.fee323)>0){
   const p=find(t.personId);if(p){p.privateCash=fin90(p.privateCash)+fin90(t.fee323)*fx90(t.feeCc323,p.country);t.feeBack323=1;}
  }
  // По проверке: дорогу гостю — только если визит не начался (как отмена 2.1).
  if(t.kind==='guest323'&&!t.back323&&fin90(t.gfare323)>0&&!(fin90(t.progress)>0)&&t.startedAtTick==null){
   const p=find(t.guest323);if(p){p.privateCash=fin90(p.privateCash)+fin90(t.gfare323)*fx90(t.gcc323,p.country);t.back323=1;}
  }
 }
}
if(B27590.transformLife274)transformLife274=function(F,O,...rest){
 try{if(F&&O&&F!==O)refund90(O);}catch(e){console.error(e);}
 return B27590.transformLife274.call(this,F,O,...rest);
};

// ---------- 1.4. Отрисовка не пишет ----------
// Новая жизнь — состояние пенсии 283 и подростковых знакомств 54 сразу (при открытии сохранения их заводят loadCharacter
// и шаг открытия 275.69); раньше их заводил первый показ «Планов» (прогноз) и «Личной жизни» подростка.
if(B27590.start)start=function(...a){
 const out=B27590.start.apply(this,a);
 try{if(s&&!s.dead&&s.clock){if(typeof st283==='function')st283();if(typeof teenState54==='function')teenState54();}}catch(e){console.error(e);}
 return out;
};
// «Общение · Имя»: цена поездки в подсказке «Съездить в гости» считается по черновику — его id не должен двигать счётчик.
if(B27590.tripHint27543)tripHint27543=function(...a){
 const x=s?.path16,v=x?.serial;
 try{return B27590.tripHint27543.apply(this,a);}
 finally{try{if(x&&s?.path16===x&&v!==undefined)x.serial=v;}catch(e){}}
};

// ---------- 2.2. Прогноз: занятия по записи ----------
// startTask05 списывает c().cost × startCostRatio, когда дело начинается, — в ближайшем месяце (все дела проходят через
// него каждый месяц после денег). Строка — в месяц k = 1 (и вне прогноза: «Финансы», расчёт месяца — тот же месяц).
let k90=0;
if(B27590.at27514)at27514=function(k,fn,...rest){
 const o=k90;k90=o+fin90(k);
 try{return B27590.at27514.call(this,k,fn,...rest);}finally{k90=o;}
};
// По проверке 275.90: дело, которое startTask05 не начнёт (встреча недоступна, участник изменился, вы под стражей), денег
// не спишет — его строка не считается (те же проверки, что в обёртках startTask05); билет концерта 292 — доля
// выбранного концерта (t.concert292.r), «решить на месте» — концерт, который выберет startTask05 (autoConcert292).
function starts90(t){
 const ok=f=>{try{return !!f();}catch(e){return true;}};
 if(!ok(()=>!(typeof courtCustody94==='function'&&courtCustody94())))return false;
 switch(t.kind){
  case 'socialVisit49':return ok(()=>typeof socialTaskValid49!=='function'||socialTaskValid49(t).valid);
  case 'meeting53':return ok(()=>typeof meetingValid53!=='function'||meetingValid53(t));
  case 'circleTask48':return ok(()=>typeof circleTaskValid48!=='function'||circleTaskValid48(t).valid);
  case 'childEvent67':return ok(()=>typeof taskValid67!=='function'||taskValid67(t));
  case 'teenDate54':case 'teenMoment68':return ok(()=>typeof teenTaskValid54!=='function'||teenTaskValid54(t));
  case 'settlingAction51':return ok(()=>typeof settlingTaskValid51!=='function'||settlingTaskValid51(t));
  case 'creativeWork47':return ok(()=>!(t.offer47&&typeof creativeRights47==='function'&&creativeRights47(t.offer47,t.id).length));
  case 'occasion54':return ok(()=>{const q=(s.events54?.invitations||[]).find(q=>q.id===t.occasion54);return q?.status==='active';});
 }
 if(t.studyActivity252)return ok(()=>typeof validStudyActivity252!=='function'||validStudyActivity252(t));
 return true;
}
function ratio90(t){
 let r=fin90(t.startCostRatio);
 try{
  if(t.concert292&&r>0){
   if(t.concert292.a){if(fin90(t.concert292.r)>0)r=fin90(t.concert292.r);}
   else if(typeof autoConcert292==='function'){const con=autoConcert292(t);if(con&&fin90(con.r)>0)r=fin90(con.r);}
  }
 }catch(e){}
 return r;
}
function startDue90(){
 if(!s||s.dead||s.age<18||k90>1)return 0;
 let v=0;
 for(const t of s.clock?.tasks||[])if(t&&t.state==='planned'&&fin90(t.startCostRatio)>0&&starts90(t))v+=fin90(c().cost)*ratio90(t);
 return v;
}
function row90(L){
 try{
  if(L&&!L.minor&&Array.isArray(L.out)&&!L.out.some(x=>x&&x.id===cfg27590.startRow.id)){const v=startDue90();if(v>=.5)L.out.push({id:cfg27590.startRow.id,label:cfg27590.startRow.label,v,note:T27590.startNote,once:1});}
 }catch(e){console.error(e);}
 return L;
}
// По проверке 275.90: строка — в основе строк образа жизни 282 (lifestyleBase282.lines27514, как 275.81/82/88): образ
// жизни видит её как обязательную и в прогнозе, и в настоящем месяце; без 282 — обёрткой lines27514. once — разовая
// (цель 314 «Накопить запас» её не умножает).
if(typeof lifestyleBase282==='object'&&lifestyleBase282&&typeof lifestyleBase282.lines27514==='function'){
 const b=lifestyleBase282.lines27514;
 lifestyleBase282.lines27514=function(...a){return row90(b.apply(this,a));};
}else if(B27590.lines27514)lines27514=function(...a){return row90(B27590.lines27514.apply(this,a));};

// ---------- 3.8. «Встречи · Имя»: человек в отъезде ----------
const meetCats90=['Дружеские встречи','Свидания','Близость и время пары','Свидания и симпатия'];
if(B27590.meetingsMenu53)meetingsMenu53=function(id,...rest){
 const p=typeof living==='function'?living(id):null;
 let b='';
 try{
  if(p&&s&&!s.dead&&typeof busy278==='function'&&!(typeof far27543==='function'&&far27543(p)))
   b=busy278(p)||busy278(p,t90()+1)||'';
 }catch(e){b='';}
 if(!b)return B27590.meetingsMenu53.call(this,id,...rest);
 return patchShow90(t=>String(t)==='Встречи · '+p.name,(t,text,opts)=>({
  text:b+'\n'+(text||''),
  opts:opts.map(o=>o&&meetCats90.includes(String(o.label||''))?{...o,disabled:true,why:b,hint:b}:o)
 }),()=>B27590.meetingsMenu53.call(this,id,...rest));
};

// ---------- 3.9. Пустое «Подробнее» в карточке 273 ----------
if(B27590.adopt273)adopt273=function(card,ctx,d,...rest){
 const out=B27590.adopt273.call(this,card,ctx,d,...rest);
 try{
  const more=d&&d.querySelector('details.more273');
  if(more){
   const infos=more.querySelector('.infos273'),oh=more.querySelector('.others-h273'),all=more.querySelector('.all273');
   more.hidden=!(infos&&infos.textContent.trim())&&(!oh||oh.hidden)&&(!all||all.hidden);
  }
 }catch(e){console.error(e);}
 return out;
};

// ---------- 4.P2-1. Переезд семьи: родитель под стражей, ребёнок не с родителями ----------
function jail90(p){
 try{if(typeof custodyActive145==='function'&&custodyActive145(p))return true;}catch(e){}
 if(p?.custody145?.status==='serving')return true;
 try{return typeof where278==='function'&&where278(p)?.at==='jail';}catch(e){return false;}
}
if(B27590.beginFamilyMove)beginFamilyMove=function(parent,country,...a){
 if(parent&&s&&!s.dead&&jail90(parent))return;
 const before=s?.family17?.familyMove?.id;
 const out=B27590.beginFamilyMove.call(this,parent,country,...a);
 // Второй родитель под стражей с семьёй не уезжает.
 try{const m=s?.family17?.familyMove;if(m&&m.id!==before&&Array.isArray(m.participants))m.participants=m.participants.filter(id=>{const p=living(id);return !p||!jail90(p);});}catch(e){console.error(e);}
 return out;
};
function withFamily90(m){const h=s.housing||{};return h.mode==='parents'&&(m.participants||[]).includes(h.occupant);}
if(B27590.completeFamilyMove17)completeFamilyMove17=function(t,...a){
 const m=s?.family17?.familyMove;
 if(!m||!t||t.moveId!==m.id||!s||s.dead||s.age>=18||s.country!==m.from||withFamily90(m))return B27590.completeFamilyMove17.call(this,t,...a);
 // Ребёнок живёт не с переезжающими родителями: семья уезжает без него (как «остаться у бабушки» 278.1).
 let moved=false;
 const R=typeof base17==='object'?base17.relocateWithFamily:null,HD=typeof housingDeal17==='function'?housingDeal17:null,L=log;
 if(R)base17.relocateWithFamily=function(){moved=true;};
 if(HD)housingDeal17=function(){return s.family17?.household??null;};
 log=function(title,...r){if(moved&&title==='Семья переехала')return;return L.call(this,title,...r);};
 let out;
 try{out=B27590.completeFamilyMove17.call(this,t,...a);}
 finally{if(R)base17.relocateWithFamily=R;if(HD)housingDeal17=HD;log=L;}
 if(moved){
  try{
   const C=typeof intoCountry27536==='function'?intoCountry27536(m.country):countries[m.country]?.name||'';
   log('Семья уехала',T27590.famStayText.replace('{C}',C),'Семья');
  }catch(e){console.error(e);}
 }
 return out;
};

// ---------- 4.P3-1. Помощь с уроками: кто в отъезде, не помогает; журнал 278 видит дела ----------
function away90(p){try{return !!p&&typeof busy278==='function'&&!!busy278(p);}catch(e){return false;}}
if(B27590.nearMe320)nearMe320=function(p,...a){return B27590.nearMe320.call(this,p,...a)&&!away90(p);};
if(B27590.committed278)committed278=function(p,a,b,...r){
 if(B27590.committed278.call(this,p,a,b,...r))return true;
 try{
  const id=p?.id;if(!id)return false;
  for(const t of s.clock?.tasks||[])if(t&&!['completed','cancelled','archived'].includes(t.state)&&(t.helper320===id||t.targetId===id))return true;
 }catch(e){}
 return false;
};

// ---------- 4.P3-4. Окна 298/300/303/311 ждут окон 278.1 ----------
function waits90(){
 const re=/^(kid|move)2781$/;
 return !!s&&((s.pending||[]).some(q=>re.test(String(q?.type||'')))||(s.director277?.g?.held||[]).some(h=>re.test(String(h?.q?.type||''))));
}
for(const k of ['busy298','busy300','busy303','busy311']){
 try{
  const f=globalThis[k];if(typeof f!=='function')continue;
  const w=function(...a){return f.apply(this,a)||waits90();};
  if(k==='busy298')busy298=w;else if(k==='busy300')busy300=w;else if(k==='busy303')busy303=w;else busy311=w;
 }catch(e){console.error(e);}
}

// ---------- 4.P3-5. Журнал 278: родитель, которому нужен уход ----------
function careNeed90(p){
 if(!p)return false;
 if(fin90(p.aging58?.need)>0||p.parentHealth143?.status==='active')return true;
 try{return typeof diagNeed27578==='function'&&fin90(diagNeed27578(p))>0;}catch(e){return false;}
}
if(B27590.odds278)odds278=function(p,u,kids,...r){
 const out=B27590.odds278.call(this,p,u,kids,...r);
 try{if(Array.isArray(out)&&careNeed90(p))return out.map(([k,v])=>cfg27590.careNoTrip.includes(k)?[k,0]:[k,v]);}catch(e){console.error(e);}
 return out;
};

// ---------- 4.P4. Прибавка 325 и конец работы в том же месяце ----------
// Внутри месяца (начало monthlyFinance) тик уже новый: работа кончается в этом месяце (срочный договор, сокращение 27573,
// травма 315, больничный 284) — прибавку не принимаем. Прогноз тот же: в месяц конца работы зарплаты и так нет.
if(B27590.raiseOffer325)raiseOffer325=function(...a){
 const o=B27590.raiseOffer325.apply(this,a);
 try{if(o&&typeof contractEnds27530==='function'&&contractEnds27530())return null;}catch(e){}
 return o;
};

// ======================= Пятый отчёт (длинные жизни до 80) =======================
// 5.1. Родня в 278, 278.1 и 323 — только по древу. relative2757 считает роднёй любого «Партнёра близкого» (партнёров
// друзей и знакомых) и всякого женатого: «Вернулся · Имя» с подарком писалось о малознакомых людях (25% зарисовок),
// журнал 278 брал их в круг, гость 323 получал «родственные» тексты и прибавку к шансу. Здесь: роли кровной родни и
// своей семьи — как раньше; «Партнёр близкого» и прочие — только если древо называет его роднёй (партнёр сестры — да,
// партнёр подруги — нет); остальные — по своему порогу близости.
// Кровная родня и своя семья — kinRoles27 (family27.js); ещё тётя, дядя (хранимое «Тетя» — без ё) и ваш партнёр.
const kinRoles90=new Set(['Тётя','Дядя','Партнер','Приёмный опекун']);
function kinTree27590(p){
 if(!p||p.id==='player'||p.alive===false)return false;
 try{if(typeof NOTKIN2757!=='undefined'&&NOTKIN2757.has(p.role))return false;}catch(e){}
 if(kinRoles90.has(String(p.role).replace(/^Тет/,'Тёт'))||typeof kinRoles27!=='undefined'&&Array.isArray(kinRoles27)&&kinRoles27.includes(p.role))return true;
 let rel=null;
 try{rel=typeof kinRelation2757==='function'?kinRelation2757(p):null;}catch(e){rel=null;}
 return !!rel&&rel.kind!=='self'&&!(rel.kind==='partner'&&rel.status==='former');
}

// 5.2. 274: «фамилия при рождении» нового героя — от заготовки start(), а не его (развод: «Вернуть фамилию при рождении ·
// Грей»; финал 309 — чужая фамилия). Продолжение берёт её у выбранного человека (p.birthSurname271), иначе снимает —
// birthSurname271() найдёт её сама (birthSurname256, родители). Старые продолжения — при открытии (шаг open27569):
// продолженная жизнь, у которой записанная фамилия при рождении не совпадает с birthSurname256 (её продолжение
// переносило верно), — запись снимается.
if(B27590.transformLife274)(function(){
 const tl=transformLife274;
 transformLife274=function(F,O,R,...rest){
  const out=tl.call(this,F,O,R,...rest);
  try{
   if(F&&F!==O){
    const b=R&&R.birthSurname271;
    if(b&&typeof b==='object'&&b.surname)F.birthSurname271=JSON.parse(JSON.stringify(b));else delete F.birthSurname271;
    F.bs27590=1; // продолжение 275.90 и новее: фамилия при рождении уже взята у человека — шаг открытия её не трогает
   }
  }catch(e){console.error(e);}
  return out;
 };
})();
function birthFix27590(){
 if(typeof s==='undefined'||!s||!s.continuedFrom274||s.bs27590||!s.birthSurname271||!s.birthSurname256)return;
 if(s.birthSurname271.surname!==s.birthSurname256)delete s.birthSurname271;
}
try{
 if(typeof open27569!=='undefined'&&Array.isArray(open27569)){
  const i=open27569.findIndex(x=>x[0]==='bootstrap61.js');
  open27569.splice(i<0?open27569.length:i,0,['fixes27590.js',()=>birthFix27590()]);
 }
}catch(e){console.error(e);}
try{if(typeof s!=='undefined'&&s&&s.clock)birthFix27590();}catch(e){console.error(e);}

// 5.4. 325: приглашение, принятое самим героем (q.auto325), — итог встречи («Созвон · Имя — Удалось провести время
// вместе») рутиной: запись «Согласились · Имя» уже есть; иначе итог «ответом» шёл мимо «раз в полгода» (14 раз за жизнь).
// 5.8. Итог ночёвки у друга (childhood67) — не один и тот же текст.
const B90b={finishTask:typeof finishTask==='function'?finishTask:null};
try{if(typeof recordRules277!=='undefined'&&Array.isArray(recordRules277))recordRules277.unshift(['routine',{fn:'auto27590soc'}]);}catch(e){}
if(B90b.finishTask)finishTask=function(t,...rest){
 let q=null,sleep=null;
 try{
  if(t&&t.kind==='socialVisit49'&&t.socialInvite49)q=(s.social49?.invitations||[]).find(x=>x&&x.id===t.socialInvite49&&x.auto325!=null)||null;
  if(t&&t.kind==='childEvent67'&&t.event67)sleep=(s.childhood67?.offers||[]).find(x=>x&&x.id===t.event67&&x.kind==='sleepover')||null;
 }catch(e){q=null;sleep=null;}
 if(!q&&!sleep)return B90b.finishTask.call(this,t,...rest);
 const L=log,head=s.log?.[0],on=typeof ctx277!=='undefined'&&Array.isArray(ctx277);
 if(q)log=function(title,...r){
  if(String(title)!==String(q.title)||!on)return L.call(this,title,...r);
  ctx277.push('auto27590soc');
  try{return L.call(this,title,...r);}finally{const i=ctx277.lastIndexOf('auto27590soc');if(i>=0)ctx277.splice(i,1);}
 };
 let out;
 try{out=B90b.finishTask.call(this,t,...rest);}finally{log=L;}
 try{
  const e=s.log?.[0];
  if(sleep&&e&&e!==head&&/^Настолки затянулись/.test(String(e.text||''))){
   const list=T27590.sleep,f=living(sleep.friend);
   const k=typeof h2752==='function'?h2752('27590|sleep|'+sleep.id):0;
   e.text=String(list[Math.floor(k*list.length)%list.length]).replace(/\{N\}/g,f?.name||'').replace(/\{([^{}|]*)\|([^{}|]*)\}/g,(m,a,b)=>f?.gender==='f'?b:a);
  }
 }catch(e){console.error(e);}
 return out;
};

// 5.5. 323: приезд гостей и «не приехали» — прямой итог оплаченного: пишется всегда (лимит 12 записей в год его терял).
if(typeof free277==='function'){
 const fr=free277;
 free277=function(title,tag,...r){return /^(Гости|Гости не приехали) · /.test(String(title))||fr.call(this,title,tag,...r);};
}

// 5.9. Мечты близких (dream324): один общий ключ на всех — пропуск удваивал срок для всех сразу (мечты — раз в 12 лет).
// Удвоение 275.36 к ним не применяется: следующая мечта — через обычный срок thought277.own.dream324.
if(typeof ignored27536==='function'){
 const ig=ignored27536;
 ignored27536=function(cur,...r){if(cur&&cur.src==='dream324')return;return ig.call(this,cur,...r);};
}
