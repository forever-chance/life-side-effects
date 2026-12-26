'use strict';
// 574 «Время не встаёт» (отчёт прогона 50 жизней — docs/plans/diversity/report-568.md; разбор — CHANGES-574.txt).
//  • Сторож хода. Время стоит, а ждать нечего: окна нет, очереди нет, пункта, который держит время (stop27563, пункты
//    stopKinds277, в «насыщенно» — обычные пункты каталога), нет. Это случалось раз за жизнь: десятки мест ставят
//    s.clock.running=false (show и choose в clock.js на каждом окне, источники каталога 245/246, поездки 57, «Важное» 68
//    и другие), а вернуть ход умеет только settleChoice по флагу resumeAfterChoice — его съедали окна, открытые из ответа
//    (choiceActive оставался поднятым, и следующее окно уже не запоминало, что время шло), и источники, которые
//    останавливают время посреди месяца без записи в stop27563. Одно общее правило вместо починки каждого места:
//    игра помнит, хотел ли игрок, чтобы время шло (want — память страницы: «Продолжить», пробел; новая жизнь — по своим часам, на паузе), и
//    сбрасывает это только паузой игрока, открытием жизни, «До следующего важного», остановкой после сбоя (381, 275.98)
//    и началом обучения. Хотел, а время стоит без причины — оно идёт само: сразу после ответа на окно (settleChoice,
//    закрытие окна) и в часах (pulse) после двух проверок подряд.
//  • Окна, которые приходили слишком часто (прогон: «Город» 552 — 32 окна за жизнь, доклады и аренда — по 33 в одной
//    жизни): ярмарка 552 окном — не чаще раза в 5 лет, забастовка — раз в 3 года (иначе запись, как без удалённой
//    работы); новое приглашение с докладом 197 — не раньше, чем через 3 года после прошлого; «Предупреждение» и «Срок
//    для решения вопроса с арендой» 42 окном — раз в год на договор и стадию (запись — как была).
// Под navigator.webdriver — только с window.__fix574On. Отрисовка не пишет в s, Math.random не тратится, верхних
// let/var нет (Z574 — память страницы).
const B574={};
for(const k of ['toggleClock','start','loadCharacter','homeMenu37','skipToImportant277','stop381','stop27598','beginTutorial180',
 'continueAs274','settleChoice','closeModal','pulse','conferenceMonth197','housingNotice42','resume'])B574[k]=typeof window[k]==='function'?window[k]:null;
const Z574={want:false,idle:0,n:0};
function on574(){try{return !(typeof navigator!=='undefined'&&navigator.webdriver)||!!window.__fix574On;}catch(e){return false;}}
window.on574=on574;
function tick574(){return s&&s.clock?s.clock.ticks||0:0;}
function st574(){if(!s)return null;return s.fix574??={v:574};}

// ---------- Сторож хода ----------
// Что сейчас законно держит время (только чтение).
// Пункты «Ожидают ответа» берутся одним вызовом decisionItems24 на проверку (часы зовут её 4 раза в секунду, пока время
// стоит, — на большой жизни список недёшев): на время проверки decisionItems24 отдаёт тот же список.
function holdWhy574(){
 if(typeof decisionItems24!=='function')return holdWhyRaw574();
 const di=decisionItems24;let memo=null;
 decisionItems24=function(...a){return a.length?di.apply(this,a):(memo??=di.apply(this,a));};
 try{return holdWhyRaw574();}finally{if(decisionItems24!==di)decisionItems24=di;}
}
function holdWhyRaw574(){
 if(!s||s.dead||!s.clock)return 'dead';
 if(s.clock.running)return 'running';
 try{if($('#modal').open)return 'modal';}catch(e){return 'modal';}
 if((s.pending||[]).length)return 'pending';
 if(typeof selectingChoice!=='undefined'&&selectingChoice)return 'choice';
 if(typeof skip277!=='undefined'&&skip277)return 'skip';
 try{if(typeof tutorialActive180==='function'&&tutorialActive180())return 'tutorial';}catch(e){}
 // стартовое окно 180 (как startupNotice180, но без life61(): она заводит состояние)
 try{const ob=s.onboarding180,L=s.life61&&s.life61.notices;if(ob&&ob.status==='new'&&Array.isArray(L)&&L.some(n=>n&&n.type==='milestone166'&&n.milestoneAge===ob.startAge&&n.status!=='read'))return 'startup';}catch(e){}
 try{if(typeof L403!=='undefined'&&L403&&L403.cur)return 'tour';}catch(e){}
 try{if(typeof holds27563==='function'&&holds27563())return 'stop27563';}catch(e){return 'err';}
 try{if(typeof openStops27567==='function'&&openStops27567())return 'stopKind';}catch(e){return 'err';}
 // Поездка ждёт решения (journey57, в stopKinds277): holdOne27563 смотрит статус записи, а у поездки он 'planned' или
 // 'approved' — пункт держит время, пока поездка правда ждёт (decisionActive24) и пункт не отложен «×» (проверка 574).
 try{
  if(typeof decisionItems24==='function'&&typeof decisionActive24==='function')for(const i of decisionItems24()||[]){
   const r=i&&i.ref;if(!r||r.kind!=='journey57')continue;
   if(decisionActive24(r)&&!(typeof snoozed270==='function'&&snoozed270(r,i.q)))return 'journey';
  }
 }catch(e){return 'err';}
 // «Насыщенно»: обычные пункты (каталог 245, имя ребёнка, роль в постановке) сами держат время, пока на них не ответили.
 try{
  const ord=typeof tempoOf277==='function'?!!(tempoOf277()||{}).ordStops:false;
  if(ord&&typeof decisionItems24==='function')for(const i of decisionItems24()||[]){
   const r=i&&i.ref;if(!r||!['catalog245','childName256','club245'].includes(r.kind))continue;
   if(typeof holdOne27563==='function'?holdOne27563({kind:r.kind,id:r.id}):typeof decisionActive24==='function'&&decisionActive24(r))return 'ordinary';
  }
 }catch(e){return 'err';}
 return '';
}
window.holdWhy574=holdWhy574;
// Время стоит без причины, а игрок хотел, чтобы оно шло?
function stalled574(){
 if(!on574()||!s||!Z574.want)return false;
 return holdWhy574()==='';
}
function resume574(where){
 const x=s.clock;
 x.running=true;x.resumeAfterChoice=false;x.choiceActive=false;delete x.gone27567;
 try{if(typeof clockCarry!=='undefined')clockCarry=0;}catch(e){}
 try{if(typeof clockStamp!=='undefined')clockStamp=Date.now();}catch(e){}
 Z574.idle=0;Z574.n++;
 try{if(navigator.webdriver){const W=window.__stall574||(window.__stall574={n:0,where:[]});W.n++;if(W.where.length<40)W.where.push(where+'@'+tick574());}}catch(e){}
 try{if(typeof save==='function')save();}catch(e){}
 try{if(typeof render==='function')render();}catch(e){}
}
function check574(where){
 try{if(stalled574()){resume574(where);return true;}}catch(e){console.error(e);}
 return false;
}
window.check574=check574;
const wantOff574=name=>{if(!B574[name])return;window[name]=function(...a){const out=B574[name].apply(this,a);Z574.want=false;Z574.idle=0;return out;};};
for(const k of ['loadCharacter','homeMenu37','skipToImportant277','stop381','stop27598','beginTutorial180','continueAs274','resume'])wantOff574(k);
// Пауза и пуск игрока («Продолжить», «Пауза», пробел 275.48, проводник 403): время идёт — значит, хотел, чтобы шло;
// при очереди toggleClock открывает окно и ставит resumeAfterChoice — тоже «пусть идёт после ответа».
if(B574.toggleClock)toggleClock=function(...a){
 const out=B574.toggleClock.apply(this,a);
 try{if(s&&s.clock)Z574.want=!!(s.clock.running||s.clock.resumeAfterChoice);Z574.idle=0;}catch(e){}
 return out;
};
// Новая жизнь начинается на паузе (ensureClock: running:false) и ждёт «Продолжить», как до 574: «хотел» — по её часам,
// а не всегда «да» (иначе после окна рождения или без стартового окна 180 время шло само). start, остановленный окном
// «Сыгранное не сохранено» 275 (s — прежний объект), не трогает «хотел» прежней жизни (проверка 574).
if(B574.start)start=function(...a){const s0=s;const out=B574.start.apply(this,a);try{if(s&&s!==s0&&s.clock){Z574.want=!s.dead&&!!(s.clock.running||s.clock.resumeAfterChoice);Z574.idle=0;}}catch(e){}return out;};
// Конец ответа на окно — время сразу идёт, если ждать нечего.
if(B574.settleChoice)settleChoice=function(...a){const out=B574.settleChoice.apply(this,a);check574('settle');return out;};
if(B574.closeModal)closeModal=function(...a){const out=B574.closeModal.apply(this,a);check574('close');return out;};
// Часы: две проверки подряд — и время идёт. Видно, что время идёт, — значит, игрок этого хотел.
function pulse574(...a){
 const out=B574.pulse?B574.pulse.apply(this,a):undefined;
 try{
  if(on574()&&s&&s.clock&&!s.dead){
   // «До следующего важного» 277b двигает месяцы сам и между ними может пустить время (resume27563) — это не «хотел»:
   // его конец оставляет время стоять, как было (проверка 574).
   if(s.clock.running){if(!(typeof skip277!=='undefined'&&skip277))Z574.want=true;Z574.idle=0;}
   else if(stalled574()){if(++Z574.idle>=cfg574.watch.pulses)resume574('pulse');}
   else Z574.idle=0;
  }
 }catch(e){console.error(e);}
 return out;
}
if(B574.pulse)pulse=pulse574;

// ---------- Окна слишком часто ----------
// Ярмарка и забастовка 552: окном не чаще cfg574.city[вид] месяцев (точечно в city552.js, «574»).
function win552ok574(kind){
 if(!on574()||!s)return true;
 const z=s.city552;if(!z)return true;
 const t=tick574(),w=z.w574??={},gap=cfg574.city[kind]||0;
 if(Number.isFinite(w[kind])&&t-w[kind]<gap)return false;
 w[kind]=t;return true;
}
window.win552ok574=win552ok574;
// Приглашение с докладом 197: новое — не раньше cfg574.conf.gap месяцев после прошлого.
if(B574.conferenceMonth197)conferenceMonth197=function(...a){
 if(!on574()||!s||typeof path16!=='function')return B574.conferenceMonth197.apply(this,a);
 let z=null;try{z=path16().conferences197||null;}catch(e){}
 const t=tick574();
 if(z&&Number.isFinite(z.cf574)&&t-z.cf574<cfg574.conf.gap)return;
 const o0=z?z.offer:null;
 const out=B574.conferenceMonth197.apply(this,a);
 try{const z2=path16().conferences197;if(z2&&z2.offer&&z2.offer!==o0&&z2.offer.status==='available')z2.cf574=t;}catch(e){}
 return out;
};
// «Предупреждение» и «Срок для решения вопроса с арендой» 42: окном раз в cfg574.house.lease месяцев на договор и стадию.
// Ключ — договор и стадия (проверка 574): «Срок …» приходит через два месяца после «Предупреждения» о том же договоре
// и называет срок выселения — по одному договору он съедался записью. Повторы «Срока …» (договорённость сорвалась
// снова — их было до 33 за жизнь) — по-прежнему не чаще раза в год.
if(B574.housingNotice42)housingNotice42=function(stage,lease,message,...rest){
 if(!on574()||!s||!['warning','notice'].includes(stage))return B574.housingNotice42.call(this,stage,lease,message,...rest);
 const z=st574(),H=z.hn??={},k=String(lease)+':'+String(stage),t=tick574();
 if(!(Number.isFinite(H[k])&&t-H[k]<cfg574.house.lease)){
  const n0=(s.pending||[]).length;
  const out=B574.housingNotice42.call(this,stage,lease,message,...rest);
  if((s.pending||[]).length>n0)H[k]=t;
  for(const x of Object.keys(H))if(t-H[x]>cfg574.house.lease*3)delete H[x];
  return out;
 }
 const q0=queueOnce;
 queueOnce=function(ev,...r2){if(ev&&ev.type==='housingNotice42')return;return q0.call(this,ev,...r2);};
 try{return B574.housingNotice42.call(this,stage,lease,message,...rest);}finally{queueOnce=q0;}
};
