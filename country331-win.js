'use strict';
// 331 «Профиль страны и нормы»: окно «Пожар дома / Дом затопило / …» (q.type 'dis331' — country331.js, поле q.n — номер
// бедствия, не id). Подключается до gate277b.js: шлюз встаёт перед resolvePending и решает, когда придёт окно, а это звено
// открывает его. Само окно строит country331.js (openWin331) — к первому ходу времени он загружен.
{
 const base=resolvePending;
 resolvePending=function(...args){
  const q=s?.pending?.[0];
  if(q&&q.type==='dis331'&&typeof openWin331==='function')return openWin331(q);
  return base.apply(this,args);
 };
}
