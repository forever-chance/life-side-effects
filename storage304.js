'use strict';
// 304 «Хранилище»: статус записи в IndexedDB, место, «Персонажи» (где лежат жизни, просьба не стирать, экран «Домой»,
// напоминание о копии). Сам слой хранения — storage304-boot.js (первый скрипт страницы).
//
// Подключается последним перед bootstrap61.js: оборачивает функции 275 и 275.66; обёртки «Персонажей» ставятся на
// DOMContentLoaded — после обёрток afterLoad275 и afterLoad27566, то есть снаружи.
// 1. Запись в базу не прошла (асинхронно, после save()): статус «Не удалось сохранить» 275 (нет места — 'quota', окно со
//    списком жизней 275.66), открытая жизнь — «Сыгранное не сохранено» перед уходом с неё; пока ошибка не ушла, запись
//    в память статус не возвращает к «Сохранено». Нет места — сначала завершённые жизни компактнее (sweep27566), потом
//    новая попытка. Другая вкладка записала эту жизнь раньше — как в 275: «Эта вкладка больше не может обновить
//    сохранение».
// 2. Место: квота IndexedDB большая, предупреждение 80% — по navigator.storage.estimate() (`est304`); размеры жизней —
//    по записям в памяти, сжатые строки — байт на знак (`bytes27566`).
// 3. navigator.storage.persist() — при первой удачной записи (один раз на браузер; ответ — `life-persist304`).
// 4. «Персонажи»: строка о том, где лежат жизни и обещал ли браузер их не стирать; на iPhone и iPad вне экрана
//    «Домой» — подсказка добавить игру туда (закрывается, `life-ios304`); копию всех жизней не скачивали 30 дней —
//    напоминание (дата последней копии — `life-copy304`, первое открытие — `life-first304`; тост — не чаще раза в
//    30 дней, `life-remind304`); офлайн-версия старше 304 — сказано, что без интернета она жизней не увидит.
// Мелкие отметки — в настоящем localStorage (не ключи сохранений).

const ui304={persistAsked:false,est:null,estAt:0,writes:0,day:864e5};
function lsGet304(k){try{return localStorage.getItem(k);}catch{return null;}}
function lsSet304(k,v){try{localStorage.setItem(k,v);}catch{}}
function idb304(){return typeof store304!=='undefined'&&store304.mode==='idb';}

// ---------- Место ----------
// Режим проверяется в момент вызова: база может не открыться позже загрузки этого файла (через 10 с — 'fallback').
function base304(){return typeof store304!=='undefined'&&store304.mode!=='ls';}
function estimate304(){
 try{
  if(!navigator.storage?.estimate)return;
  navigator.storage.estimate().then(e=>{ui304.est={usage:+e.usage||0,quota:+e.quota||0};ui304.estAt=Date.now();}).catch(()=>{});
 }catch{}
}
if(base304()&&typeof space27566==='function'){
 // Сжатая жизнь — base64, байт на знак; несжатый JSON — как прежде, два.
 if(typeof bytes27566==='function'){
  const bytesBase304=bytes27566;
  bytes27566=function(key,value){
   if(!idb304())return bytesBase304.call(this,key,value);
   const v=value==null?'':String(value);return String(key).length+(v.startsWith('deflate-v1:')?v.length:2*v.length);
  };
 }
 const spaceBase304=space27566;
 space27566=function(...args){
  const sp=spaceBase304.apply(this,args);
  if(!idb304())return sp;
  const e=ui304.est;
  if(!e||!e.quota)return {...sp,quota:Infinity,share:0};
  const lives=Object.values(sp.lives).reduce((n,x)=>n+x.main+x.backup+x.plain+(x.points||0),0); /* 275.74: и ранние копии */
  const total=Math.max(e.usage,lives+sp.service);
  return {...sp,total,quota:e.quota,share:total/e.quota,other:Math.max(0,total-lives-sp.service)};
 };
}

// ---------- Статус записи ----------
function mine304(keys){
 const id=typeof s!=='undefined'&&s?s.saveId:null;
 return !!id&&keys.some(k=>k==='life-character-'+id||k==='life-character-'+id+'-backup');
}
// Запись не дошла до базы и не легла в аварийную копию в localStorage.
function unsafe304(){return idb304()&&!!store304.failing&&!(store304.mirror&&!store304.mirrorQuota);}
if(base304()){
 if(typeof setSaveStatus275==='function'){
  const statusBase304=setSaveStatus275;
  setSaveStatus275=function(state,...rest){
   // Запись в память прошла, а в базу — пока нет: «Сохранено» не показывать.
   if(state==='saved'&&unsafe304())return;
   return statusBase304.call(this,state,...rest);
  };
 }
 if(typeof writeLife==='function'){
  const writeBase304=writeLife;
  writeLife=function(key,...rest){
   const stored=writeBase304.call(this,key,...rest);
   if(unsafe304()&&typeof unsavedId275!=='undefined'&&s&&key==='life-character-'+s.saveId)unsavedId275=s.saveId;
   persist304();
   return stored;
  };
 }
 let swept304=0;
 store304.onFailed=(f,keys)=>{
  if(typeof setSaveStatus275!=='function')return;
  if(unsafe304()){
   if(mine304(keys)&&typeof unsavedId275!=='undefined')unsavedId275=s.saveId;
   if(mine304(keys)||status275.state==='failed')setSaveStatus275('failed',f.quota?'quota':'other');
  }
  // Нет места: завершённые жизни компактнее (не чаще раза в минуту) — их записи уйдут с новой попыткой.
  if(f.quota&&typeof sweep27566==='function'&&Date.now()-swept304>6e4){swept304=Date.now();try{sweep27566(s?.saveId||null,true);}catch(e){console.error(e);}}
  estimate304();
 };
 // База не записывает — открытая жизнь пишется и в localStorage (storage304-boot.js): сыгранное не пропадёт.
 store304.onMirror=()=>{
  if(store304.mirrorQuota)return;
  if(typeof unsavedId275!=='undefined'&&s&&unsavedId275===s.saveId)unsavedId275=null;
  if(typeof setSaveStatus275==='function'&&s)setSaveStatus275('saved');
  toast('Хранилище жизней сейчас не записывает, поэтому игра сохраняется в запасное место браузера. Ничего не потеряно; при следующем открытии всё вернётся в хранилище.');
 };
 store304.onWritten=fin=>{
  if(!unsafe304()&&typeof status275!=='undefined'&&status275.state==='failed'&&typeof unsavedId275!=='undefined'&&s&&unsavedId275===s.saveId&&fin.has('life-character-'+s.saveId)){
   unsavedId275=null;
   setSaveStatus275('saved');
  }
  if(++ui304.writes%20===1)estimate304();
  persist304();
 };
 store304.onConflict=id=>{
  if(!s||s.saveId!==id)return;
  try{storageWarning=true;}catch{}
  if(typeof unsavedId275!=='undefined')unsavedId275=id;
  if(typeof setSaveStatus275==='function')setSaveStatus275('failed','other');
  toast('Эта вкладка больше не может обновить сохранение. Скачайте копию через «Персонажи» перед перезагрузкой.');
 };
}else if(typeof writeLife==='function'){
 const writeLs304=writeLife;
 writeLife=function(...args){const stored=writeLs304.apply(this,args);persist304();return stored;};
}

// ---------- Просьба не стирать ----------
function persist304(){
 if(ui304.persistAsked)return;
 ui304.persistAsked=true;
 try{
  const st=navigator.storage;
  if(!st?.persisted)return;
  st.persisted().then(yes=>{
   if(yes){lsSet304('life-persist304','yes');return;}
   // Спросить один раз на браузер (Firefox показывает вопрос); дальше — только узнавать ответ.
   if(lsGet304('life-persist304')||!st.persist)return;
   return st.persist().then(ok=>lsSet304('life-persist304',ok?'yes':'no'));
  }).catch(()=>{});
 }catch{}
}

// ---------- Копия ----------
const copyDays304=30;
function daysSince304(iso){const t=Date.parse(iso||'');return Number.isFinite(t)?(Date.now()-t)/ui304.day:null;}
function copyDue304(){
 const last=lsGet304('life-copy304')||lsGet304('life-first304');
 const d=daysSince304(last);
 return d!=null&&d>=copyDays304;
}
function livesCount304(){try{return vaultIndex().ids.filter(id=>localStorage.getItem('life-character-'+id)!=null).length;}catch{return 0;}}
// На iPhone и iPad (особенно в игре с экрана «Домой») скачивание файла через ссылку исторически ненадёжно: файл может не
// появиться. Там «Скачать копию всех жизней» открывает окно с запасными путями: «Поделиться файлом» (navigator.share —
// «Сохранить в Файлы», письмо, мессенджер), скачать, открыть копию в новой вкладке, скопировать текст (его можно сохранить
// файлом .txt — «Восстановить из файла» его примет). Текст копии тот же, что у saves.js exportLives.
function copyText304(){
 save();
 const index=vaultIndex();
 const lives=index.ids.map(id=>s?.saveId===id?s:readLife(id)).filter(Boolean);
 if(s&&!lives.includes(s)&&validLife(s))lives.push(s);
 return {n:lives.length,text:JSON.stringify({format:'life-side-effects',version:1,exportedAt:new Date().toISOString(),lives},null,2)};
}
function copied304(){lsSet304('life-copy304',new Date().toISOString());}
function copyMenu304(downloadBase){
 let copy=null;
 try{copy=copyText304();}catch(e){console.error(e);}
 if(!copy||!copy.n){downloadBase();copied304();return;}
 const name='life-side-effects-backup.json',blob=new Blob([copy.text],{type:'application/json'});
 let file=null;
 try{file=new File([blob],name,{type:'application/json'});}catch{}
 const canShare=!!(file&&navigator.share&&navigator.canShare?.({files:[file]}));
 show('Копия всех жизней',
  'На iPhone и iPad файл иногда не скачивается, особенно в игре с экрана «Домой». '+
  (canShare?'Надёжнее всего — «Поделиться файлом» → «Сохранить в Файлы» (или отправить себе письмом). ':'')+
  'Если после «Скачать файл» его нет в «Файлах», откройте копию в новой вкладке и сохраните оттуда или скопируйте текст и сохраните его в «Файлы» как .txt — «Восстановить из файла» примет и его.',
  [...(canShare?[{label:'Поделиться файлом',fn:()=>{copied304();navigator.share({files:[file],title:'Побочные эффекты жизни — копия'}).catch(()=>{});}}]:[]),
   {label:'Скачать файл',fn:()=>{downloadBase();copied304();}},
   {label:'Открыть копию в новой вкладке',fn:()=>{const url=URL.createObjectURL(blob);const w=window.open(url,'_blank');if(!w)location.assign(url);else setTimeout(()=>URL.revokeObjectURL(url),6e4);copied304();}},
   {label:'Скопировать текст копии',fn:()=>{try{navigator.clipboard.writeText(copy.text).then(()=>{copied304();toast('Копия скопирована. Вставьте её в «Заметки» или в письмо себе и сохраните файлом .txt.');},()=>toast('Не удалось скопировать — попробуйте «Открыть копию в новой вкладке».'));}catch{toast('Не удалось скопировать — попробуйте «Открыть копию в новой вкладке».');}}},
   {label:'Закрыть',fn:()=>{}}]);
}
if(typeof exportLives==='function'){
 const exportBase304=exportLives;
 exportLives=function(...args){
  if(apple304())return copyMenu304(()=>exportBase304.apply(this,args));
  const result=exportBase304.apply(this,args);
  copied304();
  return result;
 };
}
function remind304(){
 if(!lsGet304('life-first304'))lsSet304('life-first304',new Date().toISOString());
 if(!copyDue304()||!livesCount304())return;
 const last=daysSince304(lsGet304('life-remind304'));
 if(last!=null&&last<copyDays304)return;
 lsSet304('life-remind304',new Date().toISOString());
 setTimeout(()=>{if(!$('#modal')?.open)toast('Копию всех жизней давно не скачивали — она в «Персонажах».');},3000);
}

// ---------- «Персонажи» ----------
function apple304(){
 try{const ua=navigator.userAgent||'';return /iPhone|iPad|iPod/.test(ua)||/Macintosh/.test(ua)&&navigator.maxTouchPoints>1;}catch{return false;}
}
function standalone304(){
 try{return navigator.standalone===true||!!window.matchMedia?.('(display-mode: standalone)').matches;}catch{return false;}
}
// iPhone/iPad в браузере (не с экрана «Домой»).
function ios304(){return apple304()&&!standalone304();}
// Игра с экрана «Домой» на iPhone/iPad, а жизней нет: у неё своё хранилище, отдельное от Safari.
function homeEmpty304(){return apple304()&&standalone304()&&!livesCount304()&&!(typeof s!=='undefined'&&s);}
const homeText304='Это игра с экрана «Домой»: у неё своё хранилище, отдельное от Safari, и жизни из Safari сюда сами не переходят. Если вы играли в Safari, откройте игру там, нажмите «Персонажи» → «Скачать копию всех жизней», а здесь — «Персонажи» → «Восстановить из файла».';
function storeLine304(){
 const mode=typeof store304!=='undefined'?store304.mode:'ls';
 const p=lsGet304('life-persist304');
 const kept=p==='yes'?' Браузер обещал не стирать их сам.':p==='no'?' Браузер может стереть их, если ему не хватит места, — время от времени скачивайте копию.':'';
 if(mode==='fallback')return 'Хранилище жизней сейчас не открылось, и игра пишет в запасное место браузера — оно маленькое. Жизни из хранилища не пропали: перезагрузите страницу.';
 return (mode==='idb'?'Жизни хранятся в этом браузере, места для них хватит надолго.':'Жизни хранятся в этом браузере.')+kept;
}
function storeBox304(){
 const parts=[`<p class="store304-line">${esc(storeLine304())}</p>`];
 if(ios304()&&lsGet304('life-ios304')!=='1')parts.push(`<p class="store304-tip">${esc('На iPhone и iPad добавьте игру на экран «Домой» (в Safari — «Поделиться» → «На экран „Домой“»): Safari стирает данные сайта, который не открывали семь дней, а у игры с экрана «Домой» жизни хранятся надёжнее. Жизни туда сами не перейдут: сначала здесь «Скачать копию всех жизней», потом в игре с экрана «Домой» — «Восстановить из файла».')} <button type="button" class="store304-x" onclick="closeTip304(this)">Понятно</button></p>`);
 if(homeEmpty304())parts.push(`<p class="store304-tip">${esc(homeText304)}</p>`);
 if(copyDue304()&&livesCount304())parts.push(`<p class="store304-tip">${esc('Копию всех жизней вы не скачивали больше месяца. Она выручит, если браузер сотрёт данные или вы смените телефон.')} <button type="button" class="store304-x" onclick="exportLives()">Скачать копию</button></p>`);
 parts.push('<p class="store304-tip store304-offline" hidden></p>');
 return `<div class="store304" role="note">${parts.join('')}</div>`;
}
function closeTip304(btn){lsSet304('life-ios304','1');btn.closest('.store304-tip')?.remove();}
// Офлайн-версия игры (кэш сервис-воркера) старше 304: без интернета откроется она и жизней в базе не увидит.
function offlineOld304(){
 try{
  if(!idb304()||!window.caches?.keys)return Promise.resolve(false);
  return caches.keys().then(keys=>{
   const ours=keys.filter(k=>/^life-offline-\d/.test(k)).map(k=>({k,v:parseFloat(k.slice(13))}));
   if(!ours.length)return false;
   const url=new URL('offline-ready',location.href).href;
   return Promise.all(ours.map(o=>caches.open(o.k).then(c=>c.match(url)).then(r=>({...o,ready:!!r})))).then(list=>{
    const ready=list.filter(o=>o.ready);
    return ready.length>0&&!ready.some(o=>o.v>=304);
   });
  }).catch(()=>false);
 }catch{return Promise.resolve(false);}
}
const offlineText304='Офлайн-версия игры на этом устройстве старше нынешней. Жизни теперь лежат в новом хранилище — чтобы без интернета они точно открывались, обновите её: «Об игре» → «Скачать игру для офлайна».';
function decorateLives304(){
 const dialog=$('#modal');
 if(!dialog?.open||dialog.querySelector('.store304'))return;
 const p=dialog.querySelector(':scope > p');
 if(!p)return;
 p.insertAdjacentHTML('afterend',storeBox304());
 offlineOld304().then(old=>{
  const el=dialog.querySelector('.store304-offline');
  if(!old||!el)return;
  el.textContent=offlineText304;
  el.hidden=false;
 });
}
function style304(){
 if(document.getElementById('store304-style'))return;
 const st=document.createElement('style');
 st.id='store304-style';
 st.textContent=`.store304{margin:0 0 12px;font-size:12px;line-height:1.4;color:var(--muted)}
.store304 p{margin:3px 0}
.store304 .store304-tip{padding:6px 8px;border:1px solid var(--line);border-radius:6px;color:var(--ink)}
.store304 .store304-x{margin-left:4px;padding:2px 8px;font-size:12px;line-height:1.4}
.store304-home{margin:0 0 14px;padding:10px 12px;border:1px solid var(--line);border-radius:8px;font-size:14px;line-height:1.45}`;
 document.head.append(st);
}

function after304(){
 style304();
 if(typeof openLives==='function'){
  const openLivesBase304=openLives;
  openLives=function(...args){
   const result=openLivesBase304.apply(this,args);
   try{decorateLives304();}catch(e){console.error(e);}
   if(idb304())estimate304();
   return result;
  };
 }
 if(typeof intro==='function'){
  const introBase304=intro;
  intro=function(...args){
   const result=introBase304.apply(this,args);
   try{
    const main=document.querySelector('#app main.intro');
    if(main&&homeEmpty304()&&!main.querySelector('.store304-home'))main.insertAdjacentHTML('afterbegin',`<p class="store304-home" role="note">${esc(homeText304)}</p>`);
   }catch(e){console.error(e);}
   return result;
  };
 }
 const ready=()=>{
  if(idb304())estimate304();
  if(homeEmpty304()&&document.querySelector('#app main.intro')&&typeof intro==='function'&&!$('#modal')?.open)intro();
  // Перенос прошёл, а офлайн-версия старше 304 — сказать один раз.
  if(idb304()&&lsGet304(STORE304.mark)&&!lsGet304('life-offline304'))offlineOld304().then(old=>{
   if(!old)return;
   lsSet304('life-offline304','1');
   setTimeout(()=>toast(offlineText304),1500);
  });
  if(typeof store304!=='undefined'&&store304.mode==='fallback'&&(store304.lsGet?.(STORE304.mark)||store304.lsGet?.(STORE304.inDb||'life-idb304'))) /* 275.69: и жизни, начатые уже с 304 */
   setTimeout(()=>store304.mode==='fallback'&&toast('Хранилище жизней сейчас не открылось — жизни не пропали. Перезагрузите страницу; если не поможет, закройте браузер и откройте игру снова.'),500);
  remind304();
  // Просьба не стирать — и тем, у кого жизни уже есть (первая запись могла пройти до загрузки этого файла).
  if(livesCount304())persist304();
 };
 if(typeof store304!=='undefined'&&store304.mode!=='ls'&&!store304.booted)store304.boot.push(ready);
 else ready();
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',after304,{once:true});
else after304();
