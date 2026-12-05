'use strict';
// 307 «Лагеря»: окна очереди (виды q.type с окончанием 307 — camps307.js): звонок из лагеря, родители нашли смену,
// звонок домой. Подключается до gate277b.js (после parents303-win.js): шлюз встаёт перед resolvePending и решает,
// придёт ли окно, а это звено открывает его. Само окно строит camps307.js (openWin307) — к первому ходу времени он загружен.
{
 const base=resolvePending;
 resolvePending=function(...args){
  const q=s?.pending?.[0];
  if(q&&typeof q.type==='string'&&/307$/.test(q.type)&&typeof openWin307==='function')return openWin307(q);
  return base.apply(this,args);
 };
}
