'use strict';
// 494 «Госэкзамен как судьба»: окно очереди 'exam494' — q.k 'sc' (сцена последнего года перед экзаменом, q.sc),
// 'fail' (после неудачного экзамена), 'civ' (экзамен на госслужбу в этом году). Подключается до gate277b.js: шлюз
// решает, когда придёт окно, это звено его открывает. Окно строит exam494.js (openWin494); устаревшее — снимается.
{
 const base=resolvePending;
 resolvePending=function(...args){
  const q=s?.pending?.[0];
  if(q&&q.type==='exam494'&&typeof openWin494==='function')return openWin494(q);
  return base.apply(this,args);
 };
}
