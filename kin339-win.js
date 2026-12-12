'use strict';
// 339 «Родня и свойственники»: окна очереди 'hol339', 'adv339', 'aunt339', 'step339', 'news339' (поле q.n — человек окна;
// не id: pendingValid05 читает q.id как человека и выбрасывает событие). Подключается до gate277b.js: шлюз встаёт перед
// resolvePending и решает, когда придёт окно, а это звено открывает его. Само окно строит kin339.js (openWin339).
{
 const base=resolvePending;
 const kinds=['hol339','adv339','aunt339','step339','news339'];
 resolvePending=function(...args){
  const q=s?.pending?.[0];
  if(q&&kinds.includes(q.type)&&typeof openWin339==='function')return openWin339(q);
  return base.apply(this,args);
 };
}
