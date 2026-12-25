'use strict';
// 501 «Экология и контраст стран»: окно очереди 'eco501' — сцена экологии (q.k — вид сцены, q.cc — страна; не id:
// pendingValid05 читает q.id как человека и выбрасывает событие). Подключается до gate277b.js: шлюз решает, когда придёт
// окно, а это звено его открывает. Само окно строит eco501.js (openWin501); устаревшее — тихо снимается.
{
 const base=resolvePending;
 resolvePending=function(...args){
  const q=s?.pending?.[0];
  if(q&&q.type==='eco501'&&typeof openWin501==='function')return openWin501(q);
  return base.apply(this,args);
 };
}
