'use strict';
// 512 «Серый заработок»: окно очереди 'grey512' — предложение, «Ещё полгода?», ультиматум партнёра (q.k — вид, q.n —
// человек; не id: pendingValid05 читает q.id как человека). Подключается до gate277b.js: шлюз решает, когда придёт
// окно, а это звено его открывает. Само окно строит grey512.js (openWin512); устаревшее — тихо снимается.
{
 const base=resolvePending;
 resolvePending=function(...args){
  const q=s?.pending?.[0];
  if(q&&q.type==='grey512'&&typeof openWin512==='function')return openWin512(q);
  return base.apply(this,args);
 };
}
