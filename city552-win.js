'use strict';
// 552 «Город II»: окно очереди 'city552' — «Забастовка транспорта» и «Городская ярмарка» (q.k — вид, q.key — эпизод, не id:
// pendingValid05 читает q.id как человека и выбрасывает событие). Подключается до gate277b.js: шлюз решает, когда придёт
// окно, а это звено его открывает. Само окно строит city552.js (openWin552); устаревшее — тихо снимается.
{
 const base=resolvePending;
 resolvePending=function(...args){
  const q=s?.pending?.[0];
  if(q&&q.type==='city552'&&typeof openWin552==='function')return openWin552(q);
  return base.apply(this,args);
 };
}
