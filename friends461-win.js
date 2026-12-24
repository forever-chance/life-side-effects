'use strict';
// 461 «Дружба как живая система»: окно очереди 'fr461' — q.k 'ask' (друг просит о помощи, q.w — что случилось),
// 'meet' (встреча старой компании, q.g — круг), 'q' (размолвка, q.r — тема); человек — q.n (не id: pendingValid05
// читает q.id как человека и выбрасывает событие). Подключается до gate277b.js: шлюз решает, когда придёт окно, а это
// звено его открывает. Само окно строит friends461.js (openWin461); устаревшее — тихо снимается.
{
 const base=resolvePending;
 resolvePending=function(...args){
  const q=s?.pending?.[0];
  if(q&&q.type==='fr461'&&typeof openWin461==='function')return openWin461(q);
  return base.apply(this,args);
 };
}
