'use strict';
// 275.88 «Открытые отношения и многобрачие»: окно очереди «Пересмотреть договорённость · Имя» (rev27588) —
// fixes27588.js (openWin27588). Подключается до gate277b.js: шлюз встаёт перед resolvePending и решает, придёт ли окно,
// а это звено открывает его. Само окно строит fixes27588.js — к первому ходу времени он загружен.
{
 const base=resolvePending;
 resolvePending=function(...args){
  const q=s?.pending?.[0];
  if(q&&q.type==='rev27588'&&typeof openWin27588==='function')return openWin27588(q);
  return base.apply(this,args);
 };
}
