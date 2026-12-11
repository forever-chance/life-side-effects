'use strict';
// 326 «Книги» (после проверки): окно очереди `film326` — «Права на экранизацию» (правило 275.71: предложение с ответом —
// окно через шлюз и пункт «Ожидают ответа» до срока). Подключается до gate277b.js (после mirror324-win.js): шлюз встаёт
// перед resolvePending и решает, придёт ли окно, а это звено открывает его. Само окно строит books326.js (openWin326).
{
 const base=resolvePending;
 resolvePending=function(...args){
  const q=s?.pending?.[0];
  if(q&&q.type==='film326'&&typeof openWin326==='function')return openWin326(q);
  return base.apply(this,args);
 };
}
