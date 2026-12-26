'use strict';
// 540 «Политика как карьера и кухня по вере»: окно очереди pol540 (q.k: inv — зовут выдвинуться, q.el — выборы;
// vote — голосование в совете, q.v — тема; ask — просьба избирателя; scandal — скандал). Подключается до gate277b.js:
// шлюз решает, придёт ли окно, а это звено открывает его. Само окно строит politics540.js (openWin540).
{
 const base=resolvePending;
 resolvePending=function(...args){
  const q=s?.pending?.[0];
  if(q&&q.type==='pol540'&&typeof openWin540==='function')return openWin540(q);
  return base.apply(this,args);
 };
}
