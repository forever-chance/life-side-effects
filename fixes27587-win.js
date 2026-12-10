'use strict';
// 275.87 «Отношения II: чувства и повторы»: окна очереди «Больше, чем дружба? · Имя» (love27587), «Не отпускает · Имя»
// (crush27587) и «Год на расстоянии · Имя» (dist27587) — fixes27587.js (openWin27587). Подключается до gate277b.js: шлюз
// встаёт перед resolvePending и решает, придёт ли окно, а это звено открывает его. Само окно строит fixes27587.js —
// к первому ходу времени он загружен.
{
 const base=resolvePending;
 resolvePending=function(...args){
  const q=s?.pending?.[0];
  if(q&&typeof q.type==='string'&&/27587$/.test(q.type)&&typeof openWin27587==='function')return openWin27587(q);
  return base.apply(this,args);
 };
}
