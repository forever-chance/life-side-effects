'use strict';
// 278.1 «Отъезды, возвращения, переезд родителей»: окна очереди «Пока вас не будет · Имя» (kid2781 — ребёнок 6–17 перед
// вашей языковой программой) и «Семья переезжает · Страна» (move2781 — герой-ребёнок перед переездом семьи 275.29) —
// where2781.js (openWin2781). Подключается до gate277b.js: шлюз встаёт перед resolvePending и решает, придёт ли окно,
// а это звено открывает его. Само окно строит where2781.js — к первому ходу времени он загружен.
{
 const base=resolvePending;
 resolvePending=function(...args){
  const q=s?.pending?.[0];
  if(q&&(q.type==='kid2781'||q.type==='move2781')&&typeof openWin2781==='function')return openWin2781(q);
  return base.apply(this,args);
 };
}
