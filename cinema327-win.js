'use strict';
// 327 «Кино» (после проверки): окно очереди `cinema327` — приглашение в полный метр, «Студия хочет опцион», «Студия
// просит правки», «Неделя не сходится · «…»» на новом этапе съёмок, «Фестивальный показ» (правило 275.71: предложение с
// ответом — окно через шлюз и пункт «Ожидают ответа» до срока). Подключается до gate277b.js (после books326-win.js): шлюз
// встаёт перед resolvePending и решает, придёт ли окно, а это звено открывает его. Само окно строит cinema327.js (openWin327).
{
 const base=resolvePending;
 resolvePending=function(...args){
  const q=s?.pending?.[0];
  if(q&&q.type==='cinema327'&&typeof openWin327==='function')return openWin327(q);
  return base.apply(this,args);
 };
}
