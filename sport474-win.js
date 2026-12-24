'use strict';
// 474 «Спорт и школы по районам»: окно очереди 'sport474' — q.k 'inv' (спортшкола зовёт героя-ребёнка), 'invk'
// (ребёнка героя; человек — q.n, не id: pendingValid05 читает q.id как человека), 'trial' (просмотр в клубе).
// Подключается до gate277b.js: шлюз решает, когда придёт окно, это звено его открывает. Окно строит sport474.js
// (openWin474); устаревшее — тихо снимается.
{
 const base=resolvePending;
 resolvePending=function(...args){
  const q=s?.pending?.[0];
  if(q&&q.type==='sport474'&&typeof openWin474==='function')return openWin474(q);
  return base.apply(this,args);
 };
}
