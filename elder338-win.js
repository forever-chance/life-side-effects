'use strict';
// 338 «Забота о пожилых II»: окна сцен (q.type 'el338', поле q.n — elder338.js). Подключается до gate277b.js (после career337-win.js и
// remote336-win.js): шлюз встаёт перед resolvePending и решает, придёт ли окно, а это звено открывает его. Само окно
// строит elder338.js (openWin338) — к первому ходу времени он загружен.
{
 const base=resolvePending;
 resolvePending=function(...args){
  const q=s?.pending?.[0];
  if(q&&q.type==='el338'&&typeof openWin338==='function')return openWin338(q);
  return base.apply(this,args);
 };
}
