'use strict';
// Сборка 275.64: скорость нажатий.
//
// Замер (профиль CPU, герой 43, 53 — наследница 274, и 70 лет): клик по варианту окна — это четыре полные отрисовки
// подряд, все уже после того, как вариант отработал: game.js choose, transact (events.js), clock.js choose и settleChoice
// (saves.js), при новой работе — ещё outcomes.js. Каждая строит весь экран заново (людей, полосу, «Ожидают ответа»,
// прогноз) и заставляет браузер пересчитать раскладку (restorePanels ставит прокрутку). На телефоне (CPU ×4–6) клик
// шёл 0,4–1 с. Между этими отрисовками состояние меняется только в часах и в итогах действия (s.receipts), а экран
// никто не читает — поэтому первая отрисовка после варианта идёт как раньше (её видит итог действия: запись о
// транспорте при переезде и т. п. попадает в него, как было), а остальные сводятся в одну — в конце клика.
// Перед окном очереди (resolvePending) и перед новым окном (show) отложенная отрисовка делается сразу — в том же
// порядке, что раньше. Отрисовка внутри самого варианта (setTab, openHistory270 и т. п.) не откладывается.
// Числа, записи, сохранение и ход времени не меняются; последний кадр — то же состояние, что рисовала последняя из
// четырёх отрисовок.
// Раскладка: restorePanels ставит прокрутку панелей — браузер тут же пересчитывает раскладку всего экрана (на телефоне
// это больше половины клика). У первой отрисовки после варианта прокрутка откладывается до последней (или до конца
// клика, если других нет); последняя не перечитывает прокрутку (capturePanels) с экрана, где её ещё не ставили, —
// значения в памяти те, что были до клика. Одна раскладка на клик вместо двух-четырёх.

// Внутри одной отрисовки: ensurePortraits33 (portraits33.js) зовётся из каждой карточки человека (npcCard) и каждый раз
// проходит всех людей (assignPortrait33 → поиск по каталогу портретов) — на 60 людях это 60×60 проходов за отрисовку.
// После первого прохода повторный ничего не меняет (портрет назначен, appearance49 совпадает), поэтому в пределах
// одной отрисовки второй и следующие вызовы пропускаются, пока не сменились жизнь и список людей. Вне отрисовки —
// как раньше. Только память страницы, в s ничего не пишется. memo27564.off — проверка без пропусков.
const memo27564={render:0,off:false,portraits:null};
{
 const renderBase=render;
 render=function(...args){
  memo27564.render++;
  try{return renderBase.apply(this,args);}
  finally{if(--memo27564.render<=0){memo27564.render=0;memo27564.portraits=null;}}
 };
 if(typeof ensurePortraits33==='function'){
  const ensureBase=ensurePortraits33;
  ensurePortraits33=function(...args){
   const m=memo27564;
   if(m.off||!m.render||!s)return ensureBase.apply(this,args);
   const people=s.people||[],key=people.length+'|'+(people[people.length-1]?.id||'');
   if(m.portraits&&m.portraits.s===s&&m.portraits.people===people&&m.portraits.key===key)return;
   const out=ensureBase.apply(this,args);
   m.portraits={s,people,key};
   return out;
  };
 }
}

const B27564={choose,render,resolvePending,show,restorePanels,capturePanels};
const click27564={depth:0,token:0,post:false,passed:false,dirty:false,off:false,hold:false,due:false,flushing:false};

restorePanels=function(...args){
 const c=click27564;
 if(c.hold){c.due=true;return;}
 c.due=false;
 return B27564.restorePanels.apply(this,args);
};
capturePanels=function(...args){
 if(click27564.due)return;
 return B27564.capturePanels.apply(this,args);
};

// Отложенную отрисовку — сейчас (перед окном очереди, новым окном и в конце клика). Через нынешний глобальный render
// (с флагом, чтобы он не отложился снова): обёртки render из файлов после этого срабатывают и на сведённой отрисовке.
function flushRender27564(){
 const c=click27564;
 if(!c.dirty)return;
 c.dirty=false;c.flushing=true;
 try{render.call(window);}
 finally{c.flushing=false;}
}
// Перед окном очереди и новым окном: ошибка отложенной отрисовки не должна оставить событие без окна.
function flushSafe27564(){try{flushRender27564();}catch(e){setTimeout(()=>{throw e;});}}

render=function(...args){
 const c=click27564;
 if(!c.off&&!c.flushing&&c.depth>0&&c.post&&s){
  if(!c.passed){c.passed=true;c.hold=true;try{return B27564.render.apply(this,args);}finally{c.hold=false;}}
  c.dirty=true;
  return;
 }
 return B27564.render.apply(this,args);
};

choose=function(i,...rest){
 const c=click27564;
 if(c.depth>0||c.off)return B27564.choose.call(this,i,...rest);
 const token=++c.token,list=modalFns,fn=Array.isArray(list)?list[i]:null;
 let wrapped=null;
 if(typeof fn==='function'){
  wrapped=function(...a){try{return fn.apply(this,a);}finally{if(c.token===token&&c.depth>0)c.post=true;}};
  list[i]=wrapped;
 }
 c.depth=1;c.post=false;c.passed=false;c.dirty=false;
 try{return B27564.choose.call(this,i,...rest);}
 finally{
  if(wrapped&&list[i]===wrapped)list[i]=fn;
  c.depth=0;c.post=false;c.passed=false;c.hold=false;
  try{flushRender27564();}
  finally{if(c.due&&s)restorePanels();c.due=false;}
 }
};

if(typeof B27564.resolvePending==='function')resolvePending=function(...args){
 flushSafe27564();
 return B27564.resolvePending.apply(this,args);
};
show=function(...args){
 flushSafe27564();
 return B27564.show.apply(this,args);
};
