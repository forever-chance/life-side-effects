'use strict';
// 336 «Удалёнка и география»: окно очереди 'rto336' («Вас просят вернуться в офис», поле q.n — номер, не id:
// pendingValid05 читает q.id как человека). Подключается до gate277b.js: шлюз встаёт перед resolvePending и решает, когда
// придёт окно, а это звено открывает его. Само окно строит remote336.js (openWin336) — к первому ходу времени он загружен.
{
 const base=resolvePending;
 resolvePending=function(...args){
  const q=s?.pending?.[0];
  if(q&&q.type==='rto336'&&typeof openWin336==='function')return openWin336(q);
  return base.apply(this,args);
 };
}
