'use strict';
// 337 «Карьера после перерыва»: окна очереди 'cv337' (поле q.from — начало перерыва), 'iv337' (q.app — отклик), 'back337'
// (q.leave — декрет), 'lost337' (q.end). Не id: pendingValid05 читает q.id как человека. Подключается до gate277b.js:
// шлюз встаёт перед resolvePending и решает, когда придёт окно, а это звено открывает его. Само окно строит career337.js
// (openWin337) — к первому ходу времени он загружен.
{
 const base=resolvePending;
 const kinds=['cv337','iv337','back337','lost337'];
 resolvePending=function(...args){
  const q=s?.pending?.[0];
  if(q&&kinds.includes(q.type)&&typeof openWin337==='function')return openWin337(q);
  return base.apply(this,args);
 };
}
