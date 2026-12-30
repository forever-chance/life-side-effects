'use strict';

const offlineAbout122 = about;
about = function () {
 const originalShow = show;
 show = function (title,text,options=[],...rest) {
  return originalShow(title,text,[...options,{label:'Скачать игру для офлайна',fn:prepareOffline122}],...rest);
 };
 try { return offlineAbout122(); }
 finally { show = originalShow; }
};

async function prepareOffline122() {
 if (!navigator.serviceWorker || !window.caches) {
  toast('Этот браузер не поддерживает офлайн-режим игры.');
  return;
 }
 try {
  const registration = await navigator.serviceWorker.register('./offline-worker.js',{updateViaCache:'none'});
  if (registration.active && !registration.installing && !registration.waiting) await registration.update();
  await navigator.serviceWorker.ready;
  // При обновлении ready может указывать на прежний активный воркер.
  const worker = registration.installing || registration.waiting || registration.active;
  if (!worker) throw new Error('Offline worker unavailable');
  // После повторного открытия вкладки WebKit иногда оставляет у активного
  // воркера состояние activating. Готовность подтвердят ответ и маркер кэша.
  const canMessage = () => worker.state === 'activated' ||
   (worker.state === 'activating' && registration.active === worker);
  if (!canMessage()) {
   await new Promise((resolve,reject) => {
    const timer = setTimeout(() => {
     worker.removeEventListener('statechange',changed);
     reject(new Error('Offline activation timeout'));
    },60000);
    const changed = () => {
     if (!canMessage() && worker.state !== 'redundant') return;
     worker.removeEventListener('statechange',changed);
     clearTimeout(timer);
     if (canMessage()) resolve();
     else reject(new Error('Offline worker replaced'));
    };
    worker.addEventListener('statechange',changed);
    changed();
   });
  }
  const channel = new MessageChannel();
  const result = new Promise(resolve => {
   const timer = setTimeout(() => resolve(false), 600000);
   channel.port1.onmessage = ({data}) => { clearTimeout(timer); resolve(data); };
  });
  toast('Скачиваю игру и иллюстрации. Оставьте вкладку открытой.');
  worker.postMessage('prepare-offline',[channel.port2]);
  const downloaded = await result;
  channel.port1.close();
  // Ответ прежнего воркера не означает, что скачана текущая версия.
  const ready = downloaded && await caches.match('./offline-ready',{cacheName:'life-offline-'+build414.cache});
  // WebKit может поддерживать кэш и сервис-воркер без StorageManager.
  // Отказ в постоянном хранении не отменяет завершённую установку.
  if (ready) {
   try { await navigator.storage?.persist?.(); } catch {}
  }
  toast(ready?'Игра готова к запуску без интернета.':'Скачивание прервалось. Нажмите кнопку ещё раз, чтобы продолжить.');
 } catch {
  toast('Не удалось подготовить игру для офлайна. Попробуйте снова с интернетом.');
 }
}
