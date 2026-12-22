'use strict';
// 410 «Родня на заработках»: окно очереди 'ofw410' — сцена (q.k — вид, q.n — человек; не id: pendingValid05 читает q.id
// как человека и выбрасывает событие). Подключается до gate277b.js (после nk390-win.js): шлюз решает, когда придёт
// окно, а это звено его открывает. Само окно строит ofw410.js (openWin410); устаревшее — тихо снимается.
{
 const base=resolvePending;
 resolvePending=function(...args){
  const q=s?.pending?.[0];
  if(q&&q.type==='ofw410'&&typeof openWin410==='function')return openWin410(q);
  return base.apply(this,args);
 };
}
