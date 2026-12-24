'use strict';
// 446 «Опека»: окно очереди 'cust446' — переезд с детьми (q.k 'mv'), переезд второго родителя с детьми ('out') и сцены
// ребёнка о новом взрослом у второго родителя ('sc'); q.n — второй родитель или ребёнок (не id: pendingValid05 читает
// q.id как человека). Подключается до gate277b.js: шлюз решает, когда придёт окно, а это звено его открывает. Само окно
// строит custody446.js (openWin446); устаревшее — тихо снимается.
{
 const base=resolvePending;
 resolvePending=function(...args){
  const q=s?.pending?.[0];
  if(q&&q.type==='cust446'&&typeof openWin446==='function')return openWin446(q);
  return base.apply(this,args);
 };
}
