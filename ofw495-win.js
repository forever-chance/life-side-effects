'use strict';
// 495 «Сам на заработках»: окно очереди 'ofw495' — сцена (q.k — вид, q.n — человек; не id: pendingValid05 читает q.id
// как человека). Подключается до gate277b.js (после trips477-win.js): шлюз решает, когда придёт окно, а это звено его
// открывает. Само окно строит ofw495.js (openWin495); устаревшее — тихо снимается.
{
 const base=resolvePending;
 resolvePending=function(...args){
  const q=s?.pending?.[0];
  if(q&&q.type==='ofw495'&&typeof openWin495==='function')return openWin495(q);
  return base.apply(this,args);
 };
}
