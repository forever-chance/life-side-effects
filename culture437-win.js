'use strict';
// 437 «Культурный шок и адаптация»: окно очереди 'cult437' — сцена столкновения (q.k — вид сцены, q.ak — переезд;
// не id: pendingValid05 читает q.id как человека и выбрасывает событие). Подключается до gate277b.js: шлюз решает,
// когда придёт окно, а это звено его открывает. Само окно строит culture437.js (openWin437); устаревшее — тихо снимается.
{
 const base=resolvePending;
 resolvePending=function(...args){
  const q=s?.pending?.[0];
  if(q&&q.type==='cult437'&&typeof openWin437==='function')return openWin437(q);
  return base.apply(this,args);
 };
}
