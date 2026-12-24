'use strict';
// 443 «Слава I»: окно очереди 'fame443' — сцена известности (q.k — вид сцены; не id: pendingValid05 читает q.id как
// человека). Подключается до gate277b.js: шлюз решает, когда придёт окно, а это звено его открывает. Окно строит
// fame443.js (openWin443); повод проверяется при показе, устаревшее окно тихо снимается.
{
 const base=resolvePending;
 resolvePending=function(...args){
  const q=s?.pending?.[0];
  if(q&&q.type==='fame443'&&typeof openWin443==='function')return openWin443(q);
  return base.apply(this,args);
 };
}
