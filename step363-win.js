'use strict';
// 363 «Дети партнёра»: окно очереди 'step363' — сцена отчима или мачехи (q.k — вид сцены, q.n — ребёнок партнёра; не
// id: pendingValid05 читает q.id как человека и выбрасывает событие). Подключается до gate277b.js: шлюз решает, когда
// придёт окно, а это звено его открывает. Само окно строит step363.js (openWin363); устаревшее — тихо снимается.
{
 const base=resolvePending;
 resolvePending=function(...args){
  const q=s?.pending?.[0];
  if(q&&q.type==='step363'&&typeof openWin363==='function')return openWin363(q);
  return base.apply(this,args);
 };
}
