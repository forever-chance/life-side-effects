'use strict';
// 549 «Страны и языки II»: окно очереди 'rto549' («Работодатель просит вернуться»; поле q.n — номер, не id:
// pendingValid05 читает q.id как человека). До gate277b.js: шлюз решает, когда придёт окно, это звено открывает его.
// Само окно строит lands549.js (openWin549) — к первому ходу времени он загружен.
{
 const base=resolvePending;
 resolvePending=function(...args){
  const q=s?.pending?.[0];
  if(q&&q.type==='rto549'&&typeof openWin549==='function')return openWin549(q);
  return base.apply(this,args);
 };
}
