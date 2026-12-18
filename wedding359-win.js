'use strict';
// 359 «Свадьба и свои праздники»: окна очереди 'fun359' (прощание с партнёром) и 'mix359' (праздники в семье), поле q.n —
// человек окна (не id: pendingValid05 читает q.id как живого человека, а партнёра уже нет). Подключается до gate277b.js:
// шлюз встаёт перед resolvePending и решает, когда придёт окно, а это звено открывает его. Окна строит wedding359.js.
{
 const base=resolvePending;
 resolvePending=function(...args){
  const q=s?.pending?.[0];
  if(q&&(q.type==='fun359'||q.type==='mix359')){
   const ok=q.type==='fun359'?(typeof funValid359==='function'&&funValid359(q)):(typeof mixValid359==='function'&&mixValid359(q));
   if(!ok){s.pending.shift();return resolvePending(...args);}
   return q.type==='fun359'?funMenu359(q):mixMenu359(q);
  }
  return base.apply(this,args);
 };
}
