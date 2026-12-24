'use strict';
// 445 «Взгляды I»: окно очереди 'views445' — «Новый закон · Тема» (q.k 'law', q.e — id новости 333) и «Спор за столом ·
// Имя» (q.k 'table', q.n — человек; не id: pendingValid05 читает q.id как человека и выбрасывает событие).
// Подключается до gate277b.js: шлюз решает, когда придёт окно, а это звено его открывает. Само окно строит views445.js
// (openWin445); устаревшее — тихо снимается.
{
 const base=resolvePending;
 resolvePending=function(...args){
  const q=s?.pending?.[0];
  if(q&&q.type==='views445'&&typeof openWin445==='function')return openWin445(q);
  return base.apply(this,args);
 };
}
