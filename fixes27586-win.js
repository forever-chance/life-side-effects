'use strict';
// 275.86 «Отношения II: ссоры и уговоры»: окна очереди «Ссора · Имя» (quarrel27586) и «… хочет уйти» (stay27586) —
// fixes27586.js (openWin27586). Подключается до gate277b.js: шлюз встаёт перед resolvePending и решает, придёт ли
// окно, а это звено открывает его. Само окно строит fixes27586.js — к первому ходу времени он загружен.
{
 const base=resolvePending;
 resolvePending=function(...args){
  const q=s?.pending?.[0];
  if(q&&typeof q.type==='string'&&/27586$/.test(q.type)&&typeof openWin27586==='function')return openWin27586(q);
  return base.apply(this,args);
 };
}
