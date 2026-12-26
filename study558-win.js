'use strict';
// 558 «Учёба и занятия II»: окно очереди 'study558' — развилка в школе (q.k 'track', q.y — год; не id: pendingValid05
// читает q.id как человека). Подключается до gate277b.js: шлюз решает, когда придёт окно, а это звено его открывает.
// Само окно строит study558.js (openWin558); устаревшее — тихо снимается.
{
 const base=resolvePending;
 resolvePending=function(...args){
  const q=s?.pending?.[0];
  if(q&&q.type==='study558'&&typeof openWin558==='function')return openWin558(q);
  return base.apply(this,args);
 };
}
