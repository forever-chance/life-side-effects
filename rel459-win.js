'use strict';
// 459 «Отношения людей между собой»: окно очереди 'rel459' — q.k 'mend' («Помирить · А и Б»), пара — q.pair, кто
// просит — q.n (не id: pendingValid05 читает q.id как человека и выбрасывает событие). Подключается до gate277b.js:
// шлюз решает, когда придёт окно, а это звено его открывает. Само окно строит rel459.js (openWin459); устаревшее —
// тихо снимается.
{
 const base=resolvePending;
 resolvePending=function(...args){
  const q=s?.pending?.[0];
  if(q&&q.type==='rel459'&&typeof openWin459==='function')return openWin459(q);
  return base.apply(this,args);
 };
}
