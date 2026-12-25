'use strict';
// 508 «Общая беда»: окно очереди 'crisis508' — «Карантин» (q.k — ключ карантина, не id: pendingValid05 читает q.id как
// человека и выбрасывает событие). Подключается до gate277b.js: шлюз решает, когда придёт окно, а это звено его
// открывает. Само окно строит crisis508.js (openWin508); устаревшее — тихо снимается.
{
 const base=resolvePending;
 resolvePending=function(...args){
  const q=s?.pending?.[0];
  if(q&&q.type==='crisis508'&&typeof openWin508==='function')return openWin508(q);
  return base.apply(this,args);
 };
}
