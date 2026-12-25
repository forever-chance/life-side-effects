'use strict';
// 504 «Найденное животное как история»: окно очереди 'find504' (q.k — search / adapt / family / owner / decide; находка —
// q.fid, не id: pendingValid05 читает id как человека). Подключается до gate277b.js: шлюз решает, когда придёт окно,
// а это звено его открывает (openWin504 — find504.js); устаревшее окно тихо снимается.
{
 const base=resolvePending;
 resolvePending=function(...args){
  const q=s?.pending?.[0];
  if(q&&q.type==='find504'&&typeof openWin504==='function')return openWin504(q);
  return base.apply(this,args);
 };
}
