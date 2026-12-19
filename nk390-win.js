'use strict';
// 390 «Семьи с Севера»: окно очереди 'nk390' — сцена (q.k — вид сцены, q.n — человек; не id: pendingValid05 читает q.id
// как человека и выбрасывает событие). Подключается до gate277b.js (после turn379-win.js): шлюз решает, когда придёт
// окно, а это звено его открывает. Само окно строит nk390.js (openWin390); устаревшее — тихо снимается.
{
 const base=resolvePending;
 resolvePending=function(...args){
  const q=s?.pending?.[0];
  if(q&&q.type==='nk390'&&typeof openWin390==='function')return openWin390(q);
  return base.apply(this,args);
 };
}
