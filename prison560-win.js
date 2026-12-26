'use strict';
// 560 «Срок II»: окно очереди prison560 (q.k — сцена главы срока или 'free', q.cs — какое дело суда, не id). Подключается
// до gate277b.js: шлюз встаёт перед resolvePending и решает, придёт ли окно, а это звено открывает его. Само окно строит
// prison560.js (openWin560) — к первому ходу времени он загружен.
{
 const base=resolvePending;
 resolvePending=function(...args){
  const q=s?.pending?.[0];
  if(q&&q.type==='prison560'&&typeof openWin560==='function')return openWin560(q);
  return base.apply(this,args);
 };
}
