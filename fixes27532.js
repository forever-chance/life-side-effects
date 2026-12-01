'use strict';
// Сборка 275.32 «Важные изменения — пунктом» (решение владелицы 02.12). «Важное» (changes68.js, тексты с 275.18 —
// classify27518) при переезде, новой или потерянной работе и ребёнке в семье ставило игру на паузу
// (observeChanges68 → s.clock.running=false) и зажигало «! N» у часов. Окна в очереди s.pending у «Важного» не было
// никогда: окно «Важные изменения» (changesMenu68) открывалось только по кнопке у часов.
// Теперь время не останавливается, а изменения приходят одним пунктом «Ожидают ответа»:
//   • только перемены, случившиеся с ходом времени (месяц, год, перемотка); сделанное вами кликом (сняли квартиру,
//     приняли оффер) — запись в окне у часов и «! N», без пункта и без паузы;
//   • подпись — «Важные изменения · Переезд в другой город» (одно) или «Важные изменения · 2 перемены» (несколько,
//     в подсказке — заголовки через «;», новые первыми, у повторяющегося заголовка — текст записи); новое изменение,
//     пока пункт висит, дописывается в него же;
//   • рождение — «Имя · родилась» вместо «Имя · 0 лет»;
//   • клик открывает то же окно changesMenu68 (все записи «Важного», как по кнопке у часов) — записи прочитаны, пункт уходит;
//   • пункт уходит сам через 3 месяца после последнего изменения (changesTerm27532); записи остаются в окне у часов;
//   • «×» — «Убрать из списка»: записи пункта считаются прочитанными; следующее изменение — новый пункт;
//   • класс в шлюзе 277b — noticeClass277.changes68 ('ordinary', director277-data.js): не прячется, не в stopKinds277.
// Снимок baseline changes68 обновляется при каждом observeChanges68, как и раньше (окно его не трогало): изменение не
// повторяется в следующем месяце. Запись в «Историю» «Важное» не писало и не пишет.
// Старые сохранения: непрочитанные записи последних 3 месяцев один раз переходят в пункт (z.v27532).
// Подключается после fixes2756.js, перед time276.js: шлюз gate277b.js (позже) видит пункт в своей базе decisionItems24.
// Случайные числа игры, деньги и очередь окон не трогаются.
const changesBase27532={observeChanges68,decisionItems24,decisionRecord24,decisionActive24,openDecision24,dismissKind59,quickDismiss59,
 dismissLabel270:typeof dismissLabel270==='function'?dismissLabel270:null,
 topic270:typeof topic270==='function'?topic270:null};
const changesTerm27532=3; // месяцев: пункт висит после последнего изменения

function changesTick27532(){return s?.clock?.ticks??0;}
function changesSerial27532(q){return +String(q?.id||'').split('-').pop()||0;}
// Пункт: {id, t0, last, ids, closed}. Живой — не закрыт, срок не вышел и есть непрочитанная запись.
function changesBox27532(){
 const z=s?.changes68;const b=z?.box27532;
 if(!s||s.dead||!b||b.closed!=null||changesTick27532()-b.last>=changesTerm27532)return null;
 const list=changesList27532(b);
 return list.length?b:null;
}
function changesList27532(b){
 const z=s?.changes68;if(!z||!b)return [];
 const ids=new Set(b.ids||[]);
 return z.items.filter(q=>ids.has(q.id)&&!q.read);
}
function changesAdd27532(z,q){
 const t=changesTick27532();
 let b=changesBox27532();
 if(!b){b=z.box27532={id:'c'+q.id,t0:t,last:t,ids:[],closed:null};}
 if(!b.ids.includes(q.id))b.ids.push(q.id);
 b.ids=b.ids.slice(-30);
 b.last=t;q.n27532=t;
}
// Старое сохранение: непрочитанные записи последних месяцев — в пункт (один раз).
function changesAdopt27532(z){
 if(z.v27532)return;
 z.v27532=1;
 const t=changesTick27532();
 for(const q of z.items)if(!q.read&&Number.isFinite(q.tick)&&t-q.tick<changesTerm27532)changesAdd27532(z,q);
 if(z.box27532){const ticks=z.items.filter(q=>z.box27532.ids.includes(q.id)).map(q=>q.tick);z.box27532.last=Math.max(...ticks);z.box27532.t0=Math.min(...ticks);}
}

// Время стоит только на окнах: как шлюз 277b (gate277b.js), возврат хода помечен window.__gateRestore277 — стенд
// event_bench.js не считает такую «остановку».
function changesRun27532(running0){
 if(s?.clock&&s.clock.running!==running0){window.__gateRestore277=1;try{s.clock.running=running0;}finally{window.__gateRestore277=0;}}
}
// Ребёнок только что родился: «Имя · родилась», а не «Имя · 0 лет» (усыновлённый постарше — с возрастом, как было).
function changesBorn27532(q,kids){
 if(q.type!=='child')return;
 const p=kids.find(x=>x&&String(q.text||'').startsWith(x.name+' · '));
 if(p&&(p.age||0)<1)q.text=p.name+' · '+(p.gender==='f'?'родилась':'родился');
}
// Пункт — только для перемен, которые случились с ходом времени (месяц, год, перемотка): обёртки advanceMonth и rollYear
// ниже разбирают «Важное» до хода (то, что вы сделали сами кликом, — запись у часов и «! N», без пункта) и после него
// (внутри хода, changesTime27532>0 — пункт). Снять квартиру, принять оффер — без пункта, как и раньше.
let changesTime27532=0;
observeChanges68=function(...args){
 if(!s||s.dead)return changesBase27532.observeChanges68.apply(this,args);
 const z=changes68(),serial0=z.serial,running0=s.clock?.running,kids0=new Set(z.baseline?.children||[]);
 changesAdopt27532(z);
 const r=changesBase27532.observeChanges68.apply(this,args);
 const fresh=z.items.filter(q=>changesSerial27532(q)>serial0);
 if(fresh.length){
  const kids=(z.baseline?.children||[]).filter(id=>!kids0.has(id)).map(id=>living(id));
  for(const q of fresh){
   try{changesBorn27532(q,kids);}catch(e){console.error(e);}
   if(changesTime27532>0)changesAdd27532(z,q);
  }
  // Время не останавливается: пункт «Ожидают ответа» (или запись у часов) вместо паузы.
  changesRun27532(running0);
 }
 // Закрытый или истёкший пункт больше не держим.
 if(z.box27532&&!changesBox27532())z.box27532=null;
 return r;
};
function changesStep27532(base){
 return function(...args){
  if(!s||s.dead||changesTime27532)return base.apply(this,args);
  try{observeChanges68();}catch(e){console.error(e);} // сделанное до хода — вашими руками
  changesTime27532++;
  try{return base.apply(this,args);}
  finally{
   try{if(s&&!s.dead)observeChanges68();}catch(e){console.error(e);}
   finally{changesTime27532--;}
  }
 };
}
advanceMonth=changesStep27532(advanceMonth);
rollYear=changesStep27532(rollYear);

function changesWord27532(n){const a=n%10,b=n%100;return a===1&&b!==11?'перемена':a>=2&&a<=4&&(b<12||b>14)?'перемены':'перемен';}
function changesItem27532(){
 const b=changesBox27532();if(!b)return null;
 const z=s.notices59?.snoozed||{},t=changesTick27532();
 if((z['changes68:'+b.id]??-1)>t||(z.changes68??-1)>t)return null;
 const list=changesList27532(b).slice().reverse();
 const one=list.length===1?list[0]:null;
 const title='Важные изменения · '+(one?one.title:list.length+' '+changesWord27532(list.length));
 // Заголовки, новые первыми; у повторяющегося заголовка («Новое место работы» дважды) — текст записи.
 const lines=list.map(q=>list.filter(x=>x.title===q.title).length>1&&q.text?String(q.text):q.title).filter((x,i,a)=>a.indexOf(x)===i);
 const note=one?String(one.text||''):lines.slice(0,3).join('; ')+(lines.length>3?'; …':'');
 return {ref:{kind:'changes68',id:b.id},q:b,title,note};
}

decisionItems24=function(...args){
 const out=changesBase27532.decisionItems24.apply(this,args);
 if(!Array.isArray(out)||!s||s.dead)return out;
 let i=null;try{i=changesItem27532();}catch(e){console.error(e);}
 return i?[...out,i]:out;
};
decisionRecord24=function(ref,...a){
 if(ref?.kind!=='changes68')return changesBase27532.decisionRecord24.call(this,ref,...a);
 const b=s?.changes68?.box27532;return b&&b.id===ref.id?b:null;
};
decisionActive24=function(ref,...a){
 if(ref?.kind!=='changes68')return changesBase27532.decisionActive24.call(this,ref,...a);
 const b=changesBox27532();return !!b&&b.id===ref.id;
};
openDecision24=function(kind,id,...a){
 if(kind!=='changes68')return changesBase27532.openDecision24.call(this,kind,id,...a);
 if(!decisionActive24({kind,id}))return toast('Это решение уже закрыто или потеряло актуальность.');
 return changesMenu68();
};
dismissKind59=function(ref,...a){
 if(ref?.kind!=='changes68')return changesBase27532.dismissKind59.call(this,ref,...a);
 return decisionActive24(ref)?'snooze':null;
};
// «×» — «Убрать из списка»: записи пункта прочитаны, пункт закрыт; новое изменение придёт новым пунктом.
quickDismiss59=function(kind,id,...a){
 if(kind!=='changes68')return changesBase27532.quickDismiss59.call(this,kind,id,...a);
 const b=changesBox27532();
 if(!b||b.id!==id)return false;
 for(const q of changesList27532(b))q.read=true;
 b.closed=changesTick27532();s.changes68.box27532=null;
 const n=notices59();n.dismissed.push({kind,id,tick:changesTick27532(),mode:'remove'});n.dismissed=n.dismissed.slice(-80);
 save();render();return true;
};
if(changesBase27532.dismissLabel270)dismissLabel270=function(ref,...a){
 return ref?.kind==='changes68'?'Убрать из списка':changesBase27532.dismissLabel270.call(this,ref,...a);
};
// Ключ темы для «×» notices270 (на случай, если пункт отложат общим путём): своя тема на все изменения.
if(changesBase27532.topic270)topic270=function(ref,...a){
 return ref?.kind==='changes68'?'changes68':changesBase27532.topic270.call(this,ref,...a);
};
