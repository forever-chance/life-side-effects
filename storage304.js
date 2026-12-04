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
function estimate304(){
 try{
  if(!navigator.storage?.estimate)return;
  navigator.storage.estimate().then(e=>{ui304.est={usage:+e.usage||0,quota:+e.quota||0};ui304.estAt=Date.now();}).catch(()=>{});
 }catch{}
}
if(idb304()&&typeof space27566==='function'){
 // Сжатая жизнь — base64, байт на знак; несжатый JSON — как прежде, два.
 if(typeof bytes27566==='function')bytes27566=function(key,value){const v=value==null?'':String(value);return String(key).length+(v.startsWith('deflate-v1:')?v.length:2*v.length);};
 const spaceBase304=space27566;
 space27566=function(...args){
  const sp=spaceBase304.apply(this,args);
  const e=ui304.est;
  if(!e||!e.quota)return {...sp,quota:Infinity,share:0};
  const lives=Object.values(sp.lives).reduce((n,x)=>n+x.main+x.backup+x.plain,0);
  const total=Math.max(e.usage,lives+sp.service);
  return {...sp,total,quota:e.quota,share:total/e.quota,other:Math.max(0,total-lives-sp.service)};
 };
}

// ---------- Статус записи ----------
function mine304(keys){
 const id=typeof s!=='undefined'&&s?s.saveId:null;
 return !!id&&keys.some(k=>k==='life-character-'+id||k==='life-character-'+id+'-backup');
}
if(idb304()){
 if(typeof setSaveStatus275==='function'){
  const statusBase304=setSaveStatus275;
  setSaveStatus275=function(state,...rest){
   // Запись в память прошла, а в базу — пока нет: «Сохранено» не показывать.
   if(state==='saved'&&store304.failing)return;
   return statusBase304.call(this,state,...rest);
  };
 }
 if(typeof writeLife==='function'){
  const writeBase304=writeLife;
  writeLife=function(key,...rest){
   const stored=writeBase304.call(this,key,...rest);
   if(store304.failing&&typeof unsavedId275!=='undefined'&&s&&key==='life-character-'+s.saveId)unsavedId275=s.saveId;
   return stored;
  };
 }
 let swept304=0;
 store304.onFailed=(f,keys)=>{
  if(typeof setSaveStatus275!=='function')return;
  if(mine304(keys)&&typeof unsavedId275!=='undefined')unsavedId275=s.saveId;
  if(mine304(keys)||status275.state==='failed')setSaveStatus275('failed',f.quota?'quota':'other');
  // Нет места: завершённые жизни компактнее (не чаще раза в минуту) — их записи уйдут с новой попыткой.
  if(f.quota&&typeof sweep27566==='function'&&Date.now()-swept304>6e4){swept304=Date.now();try{sweep27566(s?.saveId||null,true);}catch(e){console.error(e);}}
  estimate304();
 };
 store304.onWritten=fin=>{
  if(!store304.failing&&typeof status275!=='undefined'&&status275.state==='failed'&&typeof unsavedId275!=='undefined'&&s&&unsavedId275===s.saveId&&fin.has('life-character-'+s.saveId)){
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
if(typeof exportLives==='function'){
 const exportBase304=exportLives;
 exportLives=function(...args){
  const result=exportBase304.apply(this,args);
  lsSet304('life-copy304',new Date().toISOString());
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
function ios304(){
 try{
  const ua=navigator.userAgent||'';
  const apple=/iPhone|iPad|iPod/.test(ua)||/Macintosh/.test(ua)&&navigator.maxTouchPoints>1;
  const standalone=navigator.standalone===true||window.matchMedia?.('(display-mode: standalone)').matches;
  return apple&&!standalone;
 }catch{return false;}
}
function storeLine304(){
 const mode=typeof store304!=='undefined'?store304.mode:'ls';
 const p=lsGet304('life-persist304');
 const kept=p==='yes'?' Браузер обещал не стирать их сам.':p==='no'?' Браузер может стереть их, если ему не хватит места, — время от времени скачивайте копию.':'';
 if(mode==='fallback')return 'Хранилище жизней сейчас не открылось, и игра пишет в запасное место браузера — оно маленькое. Жизни из хранилища не пропали: перезагрузите страницу.';
 return (mode==='idb'?'Жизни хранятся в этом браузере, места для них хватит надолго.':'Жизни хранятся в этом браузере.')+kept;
}
function storeBox304(){
 const parts=[`<p class="store304-line">${esc(storeLine304())}</p>`];
 if(ios304()&&lsGet304('life-ios304')!=='1')parts.push(`<p class="store304-tip">${esc('На iPhone и iPad добавьте игру на экран «Домой» (в Safari — «Поделиться» → «На экран „Домой“»): Safari стирает данные сайта, который не открывали семь дней, а у игры с экрана «Домой» жизни хранятся надёжнее.')} <button type="button" class="store304-x" onclick="closeTip304(this)">Понятно</button></p>`);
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
function decorateLives304(){
 const dialog=$('#modal');
 if(!dialog?.open||dialog.querySelector('.store304'))return;
 const p=dialog.querySelector(':scope > p');
 if(!p)return;
 p.insertAdjacentHTML('afterend',storeBox304());
 offlineOld304().then(old=>{
  const el=dialog.querySelector('.store304-offline');
  if(!old||!el)return;
  el.textContent='Офлайн-версия игры на этом устройстве старше нынешней: без интернета она откроется без ваших жизней — они теперь лежат в новом хранилище. Чтобы она их видела, нажмите «Об игре» → «Скачать игру для офлайна».';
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
.store304 .store304-x{margin-left:4px;padding:2px 8px;font-size:12px;line-height:1.4}`;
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
 const ready=()=>{
  if(idb304())estimate304();
  if(typeof store304!=='undefined'&&store304.mode==='fallback'&&store304.lsGet?.(STORE304.mark))
   setTimeout(()=>toast('Хранилище жизней сейчас не открылось — жизни не пропали. Перезагрузите страницу; если не поможет, закройте браузер и откройте игру снова.'),500);
  remind304();
  // Просьба не стирать — и тем, у кого жизни уже есть (первая запись могла пройти до загрузки этого файла).
  if(livesCount304())persist304();
 };
 if(typeof store304!=='undefined'&&store304.mode!=='ls'&&!store304.booted)store304.boot.push(ready);
 else ready();
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',after304,{once:true});
else after304();
