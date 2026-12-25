'use strict';
// 513 «Серый заработок: последствия»: окно очереди 'grey513' — «Обвинение · Вид» и «На свободе» (q.k — вид, q.c — дело;
// не id: pendingValid05 читает q.id как человека). Подключается до gate277b.js: шлюз решает, когда придёт окно, а это
// звено его открывает. Само окно строит grey513.js (openWin513); устаревшее — тихо снимается.
{
 const base=resolvePending;
 resolvePending=function(...args){
  const q=s?.pending?.[0];
  if(q&&q.type==='grey513'&&typeof openWin513==='function')return openWin513(q);
  return base.apply(this,args);
 };
}
