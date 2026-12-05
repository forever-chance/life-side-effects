'use strict';
// 304 «Хранилище»: жизни, их резервные копии и служебные записи сохранений лежат в IndexedDB, а не в localStorage.
//
// Подключается ПЕРВЫМ скриптом страницы (до save-recovery17.js): объявляет глобальное имя `localStorage`, и весь код
// игры, написанный под localStorage (saves.js, save275.js, saves17.js, continue274.js, fixes27566.js …), без правок
// работает через этот слой. Настоящий localStorage — `window.localStorage`.
//
// Почему так: на телефоне (Safari) localStorage — около 5 МБ на сайт, и «хранилище заполнилось» уже на трёх жизнях.
// IndexedDB вмещает сотни мегабайт. Но IndexedDB асинхронна, а игра читает сохранения синхронно (readLife, parseLife,
// «Персонажи», продолжение 274). Поэтому:
// 1. Ключи сохранений (`store304Key`: life-character-*, их -backup, life-plain275-*, life-vault-v1, life-saves275,
//    life-space27566, life-delete-journal17 и старый life-side-effects-v1) живут в памяти (Map ключ → строка). Чтение —
//    из памяти, синхронно. Запись — в память сразу и в IndexedDB следом: всё, что записано за одну задачу, уходит одной
//    транзакцией (одна микрозадача), транзакции идут по очереди. Остальные ключи (раскрытые блоки, настройки) — в
//    настоящем localStorage, как раньше.
// 2. Пока IndexedDB не прочитана, сохранений «нет»: страница грузится без жизни (s пуст, экран спрятан под
//    «Загрузка…»), а после DOMContentLoaded и чтения базы открывается активная жизнь — тем же loadCharacter, что
//    «Персонажи» (`boot304`). Так открытие страницы всегда идёт одним путём и не зависит от того, успела ли база.
// 3. Перенос: при первом запуске всё, что лежит в localStorage под ключами сохранений, пишется в IndexedDB, читается
//    обратно для сверки и только тогда удаляется из localStorage. Лежит в обоих местах по-разному (старая вкладка
//    или прежняя сборка писала в localStorage после переноса) — версия из localStorage, если она новее, добавляется
//    отдельной жизнью (`conflicts`), ничего не затирается.
// 4. Две вкладки: основная запись жизни пишется с проверкой — в базе должно лежать то, на чём основана запись этой
//    вкладки; другая вкладка успела записать свою — запись не идёт, вкладка узнаёт об этом так же, как в 275 («Эта
//    вкладка больше не может обновить сохранение»). Список жизней и отпечатки 275/275.66 сливаются по изменениям.
//    Записи других вкладок приходят через BroadcastChannel и обновляют память.
// 5. Нет IndexedDB (старый Safari в приватном режиме, ошибка открытия) — всё как раньше на localStorage: имя
//    `localStorage` — сам настоящий localStorage (режим 'ls'), открытие страницы — прежним путём. Базу не открыть, а
//    жизни уже перенесены — режим 'fallback': работа на localStorage и предупреждение (жизни в базе не тронуты).
// Тест: tools/verify304_storage.js. STORE=off в тестах (`window.__store304Off` под navigator.webdriver) — режим 'ls'.

const STORE304={
 db:'life-side-effects',store:'saves',version:1,mark:'life-store304',
 exact:['life-vault-v1','life-saves275','life-space27566','life-delete-journal17','life-side-effects-v1'],
 prefixes:['life-character-','life-plain275-','life-point27574-'] /* 275.74: ранние копии */,
 waitMs:10000,waitMovedMs:45000,inDb:'life-idb304' /* 275.69 */
};
// 275.74: ранние копии (годовые точки) — большие и не нужные для восстановления: в аварийную копию и копию при уходе
// (маленький localStorage) не идут, в памяти слоя их значения не держатся — только ключи (`lazy`); значение читается из
// базы по запросу (`store304.getAsync`). Диапазон ключей сплошной: от 'life-point27574-' до 'life-point27574.'.
const BULKY304='life-point27574-',BULKY304_END='life-point27574.';
function bulky304(k){return String(k).startsWith(BULKY304);}
function store304Key(k){
 k=String(k);
 if(STORE304.exact.includes(k))return true;
 for(const p of STORE304.prefixes)if(k.startsWith(p))return true;
 return false;
}

const store304=(()=>{
 const api={mode:'ls',hidden:false,ready:false,booted:false,conflicts:[],moved:0,errors:[],writes:0,lastOk:0,failing:null};
 let real=null;
 try{real=window.localStorage;}catch{real=null;}
 api.real=real;
 let hasIDB=false;
 try{hasIDB=!!window.indexedDB&&typeof window.indexedDB.open==='function';}catch{hasIDB=false;}
 const off=(()=>{try{return !!window.__store304Off;}catch{return false;}})();
 if(off||!hasIDB){api.mode='ls';api.why=off?'off':'no-idb';api.binding=null;return api;}

 // ---------- Память ----------
 const mem=new Map();          // ключ → строка (то, что видит игра)
 const disk=new Map();         // ключ → строка, подтверждённо лежащая в базе (насколько известно этой вкладке)
 const dirty=new Map();        // ключ → основа: значение в базе, на котором основана запись этой вкладки
 let issued=new Map();         // ключ → значение, отправленное в базу и ещё не подтверждённое
 let pre=[];                   // записи до чтения базы: [ключ, значение|null] или ['*clear']
 let keysCache=null,db=null,scheduled=false,inflight=false,again=false,unloading=false,retries=0,retryTimer=null,streak=0;
 api.mirror=false;
 const migrated=new Map(),lsRemove=new Set();
 const lazy=new Set();         /* 275.74: ключи ранних копий в базе, значения которых не в памяти */
 let reads=0;                  /* 275.74: чтения getAsync в полёте (их ждёт idle) */
 api.mode='idb';api.hidden=true;

 const realGet=k=>{try{return real?real.getItem(k):null;}catch{return null;}};
 const realKeys=()=>{const out=[];try{if(real)for(let i=0;i<real.length;i++){const k=real.key(i);if(k!=null)out.push(k);}}catch{}return out;};
 const lifeOf=k=>{
  if(k.startsWith('life-character-')){const r=k.slice(15);return r.endsWith('-backup')?r.slice(0,-7):r;}
  if(k.startsWith('life-plain275-'))return k.slice(14);
  return null;
 };
 const mainOf=k=>k.startsWith('life-character-')&&!k.endsWith('-backup')?k.slice(15):null;

 // Незавершённое удаление (saves17.js) в localStorage — как save-recovery17.js, до снимка.
 try{
  const raw=realGet('life-delete-journal17');
  if(raw){const j=JSON.parse(raw);for(const [k,v] of j.entries){if(v===null)real.removeItem(k);else real.setItem(k,v);}real.removeItem('life-delete-journal17');}
 }catch(e){console.warn('304: не удалось восстановить незавершённое удаление.');}
 // Снимок ключей сохранений из localStorage (до переноса или оставленное прежней сборкой).
 const L=new Map();
 for(const k of realKeys())if(store304Key(k)){const v=realGet(k);if(v!=null)L.set(k,v);}
 api.lsSeen=L.size;

 // ---------- Слияние при записи ----------
 const parse=v=>{try{return v==null?null:JSON.parse(v);}catch{return null;}};
 function mergeVault(base,ours,theirs){
  const B=parse(base)||{ids:[]},O=parse(ours),T=parse(theirs);
  if(!O||!Array.isArray(O.ids))return ours;
  if(!T||!Array.isArray(T.ids))return ours;
  const bIds=new Set(Array.isArray(B.ids)?B.ids:[]),oIds=new Set(O.ids);
  const removed=new Set([...bIds].filter(x=>!oIds.has(x)));
  const ids=T.ids.filter(x=>!removed.has(x));
  for(const x of O.ids)if(!bIds.has(x)&&!ids.includes(x))ids.push(x);
  const active=O.active!=null&&!removed.has(O.active)?O.active:(T.active!=null&&!removed.has(T.active)?T.active:null);
  return JSON.stringify({...T,...O,ids,active});
 }
 function mergeBook(base,ours,theirs){
  const B=parse(base),O=parse(ours),T=parse(theirs);
  if(!O||typeof O.lives!=='object'||!O.lives||!T||typeof T.lives!=='object'||!T.lives)return ours;
  const bl=B&&typeof B.lives==='object'&&B.lives?B.lives:{};
  const lives={...T.lives};
  for(const id of new Set([...Object.keys(bl),...Object.keys(O.lives)])){
   if(JSON.stringify(O.lives[id])===JSON.stringify(bl[id]))continue;
   if(O.lives[id]===undefined)delete lives[id];else lives[id]=O.lives[id];
  }
  return JSON.stringify({...T,...O,lives});
 }
 const mergers={'life-vault-v1':mergeVault,'life-saves275':mergeBook,'life-space27566':mergeBook};

 // ---------- База ----------
 let chan=null;
 try{if(typeof BroadcastChannel==='function'){chan=new BroadcastChannel('life-store304');chan.onmessage=e=>received(e.data);}}catch{chan=null;}
 const early=[];
 function received(m){
  if(!m||m.t!=='w'||!Array.isArray(m.e))return;
  if(!api.ready){early.push(m);return;}
  for(const [k,v] of m.e){
   if(!store304Key(k))continue;
   if(bulky304(k)){disk.delete(k);if(v==null)lazy.delete(k);else lazy.add(k);if(!dirty.has(k)&&!issued.has(k))mem.delete(k);keysCache=null;continue;} /* 275.74 */
   if(v==null)disk.delete(k);else disk.set(k,v);
   if(dirty.has(k)||issued.has(k))continue;
   if(v==null)mem.delete(k);else mem.set(k,v);
   keysCache=null;
  }
  if(typeof api.onRemote==='function')try{api.onRemote(m.e.map(x=>x[0]));}catch(e){console.error(e);}
 }
 function safari14Fix(){
  // Safari 14: первый indexedDB.open после загрузки иногда не отвечает, пока не спросить databases().
  try{
   if(navigator.userAgentData||typeof indexedDB.databases!=='function')return Promise.resolve();
   let timer=null;
   return new Promise(res=>{const ping=()=>{try{indexedDB.databases().finally(res);}catch{res();}};timer=setInterval(ping,100);ping();setTimeout(res,1500);}).finally(()=>clearInterval(timer));
  }catch{return Promise.resolve();}
 }
 function openDb(){
  return new Promise((res,rej)=>{
   let req;
   try{req=indexedDB.open(STORE304.db,STORE304.version);}catch(e){rej(e);return;}
   req.onupgradeneeded=()=>{const d=req.result;if(!d.objectStoreNames.contains(STORE304.store))d.createObjectStore(STORE304.store);};
   req.onsuccess=()=>{
    const d=req.result;
    d.onversionchange=()=>{try{d.close();}catch{}if(db===d)db=null;};
    d.onclose=()=>{if(db===d)db=null;};
    res(d);
   };
   req.onerror=()=>rej(req.error||new Error('open'));
   req.onblocked=()=>{};
  });
 }
 // 275.74: без full значения ранних копий не читаются — только их ключи (out.lazy).
 function loadAll(d,full=false){
  return new Promise((res,rej)=>{
   const out=new Map();
   out.lazy=[];
   let tx;
   try{tx=d.transaction(STORE304.store,'readonly');}catch(e){rej(e);return;}
   const st=tx.objectStore(STORE304.store);
   let R=null;
   try{if(!full&&typeof IDBKeyRange!=='undefined')R={lo:IDBKeyRange.upperBound(BULKY304,true),hi:IDBKeyRange.lowerBound(BULKY304_END),mid:IDBKeyRange.bound(BULKY304,BULKY304_END,false,true)};}catch{R=null;}
   if(R&&typeof st.getAll==='function'&&typeof st.getAllKeys==='function'){
    const parts=[R.lo,R.hi].map(r=>({k:st.getAllKeys(r),v:st.getAll(r)})),mk=st.getAllKeys(R.mid);
    tx.oncomplete=()=>{for(const p of parts){const ks=p.k.result||[],vs=p.v.result||[];for(let i=0;i<ks.length;i++)if(typeof vs[i]==='string')out.set(String(ks[i]),vs[i]);}for(const k of mk.result||[])out.lazy.push(String(k));res(out);};
   }else if(typeof st.getAll==='function'&&typeof st.getAllKeys==='function'){
    const kr=st.getAllKeys(),vr=st.getAll();
    tx.oncomplete=()=>{const ks=kr.result||[],vs=vr.result||[];for(let i=0;i<ks.length;i++)if(typeof vs[i]==='string')out.set(String(ks[i]),vs[i]);res(out);};
   }else{
    const cur=st.openCursor();
    cur.onsuccess=()=>{const c=cur.result;if(!c)return;if(typeof c.value==='string'){const k=String(c.key);if(!full&&bulky304(k))out.lazy.push(k);else out.set(k,c.value);}c.continue();};
    tx.oncomplete=()=>res(out);
   }
   tx.onerror=tx.onabort=()=>rej(tx.error||new Error('read'));
  });
 }
 let dbOpening=null;
 function getDb(){
  if(db)return Promise.resolve(db);
  dbOpening??=openDb().then(d=>{db=d;return d;}).finally(()=>{dbOpening=null;});
  return dbOpening;
 }

 // ---------- Запись в базу ----------
 function schedule(){
  if(api.mode!=='idb'||!api.ready||scheduled)return;
  scheduled=true;
  queueMicrotask(()=>{scheduled=false;flush(unloading);});
 }
 function flush(force=false){
  if(api.mode!=='idb'||!api.ready)return;
  if(force){
   // Уход со страницы (и вкладка скрыта): проверка «что лежит в базе» — это ответ базы, а его страница может уже не
   // дождаться. Поэтому всё неподтверждённое (в очереди и в полёте) пишется сразу, одной транзакцией, без чтения.
   // С BroadcastChannel память этой вкладки знает записи других вкладок, и saves.js сам не даёт устаревшей вкладке
   // записать жизнь; без него — прежняя запись с проверкой (как получится).
   const keys=new Set([...dirty.keys(),...issued.keys()]);
   if(!keys.size||!db)return;
   // known — что, насколько знает вкладка, будет лежать в базе: своя запись в полёте или подтверждённое (с записями
   // других вкладок через BroadcastChannel). По нему — та же проверка чужой записи и слияние, что в обычной записи.
   const batch=[...keys].map(k=>({k,v:mem.has(k)?mem.get(k):null,base:dirty.has(k)?dirty.get(k):issued.get(k),known:issued.has(k)?issued.get(k):(disk.has(k)?disk.get(k):null)}));
   dirty.clear();
   write(db,batch,!!chan);
   return;
  }
  if(!dirty.size)return;
  if(inflight){again=true;return;}
  const batch=[...dirty].map(([k,base])=>({k,v:mem.has(k)?mem.get(k):null,base}));
  dirty.clear();
  if(db)write(db,batch,false);
  else{
   // 275.69: пока база открывается заново (iOS «Connection lost», onclose, onversionchange), пачка уже «в полёте»: следующая
   // запись того же ключа должна основываться на ней, а не на прежнем disk — иначе в базе лежит эта пачка, а основа другая,
   // и запись ложно считается чужой («Эта вкладка больше не может обновить сохранение»).
   issueBatch(batch);
   inflight=true;getDb().then(d=>{inflight=false;write(d,batch,false);},e=>{inflight=false;unissue(batch);failed(batch,e);});
  }
 }
 function issueBatch(batch){for(const e of batch)issued.set(e.k,e.v);}
 function unissue(batch){for(const e of batch)if(issued.get(e.k)===e.v)issued.delete(e.k);}
 function write(d,batch,blind){
  let tx;
  try{tx=d.transaction(STORE304.store,'readwrite',{durability:'strict'});}
  catch(e){
   // Соединение закрыто (iOS после фона): открыть заново и повторить один раз.
   if(db===d)db=null;
   if(!batch.reopened&&!unloading){batch.reopened=true;issueBatch(batch);inflight=true;getDb().then(x=>{inflight=false;write(x,batch,blind);},err=>{inflight=false;unissue(batch);failed(batch,err);});return;} /* 275.69: issueBatch */
   unissue(batch);failed(batch,e);return;
  }
  inflight=true;
  const mine=new Map(batch.map(e=>[e.k,e.v]));
  for(const [k,v] of mine)issued.set(k,v);
  const st=tx.objectStore(STORE304.store),cur=new Map(),bad=new Set(),fin=new Map();
  let n=0,thrown=null;
  const decide=()=>{
   for(const e of batch){const id=mainOf(e.k),c=cur.get(e.k);if(id!=null&&c!==e.base&&c!==e.v&&!sameJson(c,e.base))bad.add(id);}
   for(const e of batch){
    const id=lifeOf(e.k);
    if(id!=null&&bad.has(id))continue;
    let v=e.v;
    const c=cur.get(e.k);
    if(c!==e.base&&mergers[e.k]&&v!=null&&c!=null)v=mergers[e.k](e.base,v,c);
    try{if(v==null)st.delete(e.k);else st.put(v,e.k);}
    catch(err){thrown=err;try{tx.abort();}catch{}return;}
    fin.set(e.k,v);
   }
   try{tx.commit?.();}catch{}
  };
  if(blind){for(const e of batch)cur.set(e.k,e.known);decide();}
  else for(const e of batch){
   const r=st.get(e.k);
   r.onsuccess=()=>{cur.set(e.k,typeof r.result==='string'?r.result:null);if(++n===batch.length)decide();};
  }
  tx.oncomplete=()=>{
   for(const k of mine.keys())if(issued.get(k)===mine.get(k))issued.delete(k);
   inflight=false;
   const sent=[];
   for(const [k,v] of fin){
    // 275.74: ранняя копия записана — значение из памяти уходит, остаётся ключ; другим вкладкам — только ключ.
    if(bulky304(k)){disk.delete(k);if(v==null)lazy.delete(k);else lazy.add(k);if(!dirty.has(k)&&!issued.has(k)){mem.delete(k);keysCache=null;}sent.push([k,v==null?null:1]);continue;}
    if(v==null)disk.delete(k);else disk.set(k,v);
    if(!dirty.has(k)&&!issued.has(k)&&mem.get(k)!==(v??undefined)){if(v==null)mem.delete(k);else mem.set(k,v);keysCache=null;}
    sent.push([k,v]);
   }
   // Другая вкладка записала эту жизнь раньше: её версия остаётся, эта вкладка видит её.
   for(const id of bad){
    for(const e of batch){
     if(lifeOf(e.k)!==id)continue;
     const c=cur.has(e.k)?cur.get(e.k):null;
     if(c==null)disk.delete(e.k);else disk.set(e.k,c);
     dirty.delete(e.k);
     if(c==null)mem.delete(e.k);else mem.set(e.k,c);
     keysCache=null;
    }
   }
   api.writes++;api.lastOk=Date.now();retries=0;streak=0;
   try{unloadDone(fin);markInDb(fin.keys());}catch(e){console.error(e);} /* 275.69 */
   if(sent.length&&chan)try{chan.postMessage({t:'w',e:sent});}catch{}
   if(!dirty.size){api.failing=null;if(api.mirror)endMirror();}
   for(const id of bad)if(typeof api.onConflict==='function')try{api.onConflict(id);}catch(e){console.error(e);}
   if(typeof api.onWritten==='function')try{api.onWritten(fin);}catch(e){console.error(e);}
   if(dirty.size||again){again=false;schedule();}
   else if(waiters.length){const w=waiters;waiters=[];for(const r of w)r();}
  };
  tx.onabort=()=>{
   for(const k of mine.keys())if(issued.get(k)===mine.get(k))issued.delete(k);
   inflight=false;
   const err=thrown||tx.error||new Error('abort');
   // Соединение потеряно (iOS: «Connection to Indexed Database server lost») — следующая попытка откроет базу заново.
   if(/UnknownError|InvalidStateError/.test(err?.name||'')&&db===d)db=null;
   failed(batch,err);
  };
 }
 // Тот же JSON в другой строке (другая вкладка пересжала запись, 275.66) — не чужая запись.
 function sameJson(a,b){
  if(typeof a!=='string'||typeof b!=='string'||typeof unpack275!=='function')return false;
  try{return unpack275(a)===unpack275(b);}catch{return false;}
 }
 // Ждущие удачной записи, после которой очередь пуста.
 let waiters=[];
 function whenWritten(){return new Promise(res=>{if(api.mode!=='idb'||!dirty.size&&!inflight&&!scheduled)res();else waiters.push(res);});}
 function isQuota(e){return !!e&&(e.name==='QuotaExceededError'||e.name==='NS_ERROR_DOM_QUOTA_REACHED'||e.code===22);}
 function failed(batch,error){
  // Ничего из пачки не записано (транзакция целиком): вернуть в очередь с прежней основой.
  for(const e of batch)dirty.set(e.k,e.base);
  api.failing={name:error?.name||'Error',quota:isQuota(error),at:Date.now()};
  api.errors.push(api.failing.name);
  if(api.errors.length>20)api.errors.shift();
  console.warn('304: запись в IndexedDB не прошла',error);
  if(!api.failing.quota&&++streak>=3&&!api.mirror)startMirror();
  if(typeof api.onFailed==='function')try{api.onFailed(api.failing,batch.map(e=>e.k));}catch(e){console.error(e);}
  if(unloading)return;
  clearTimeout(retryTimer);
  if(retries<3){retries++;retryTimer=setTimeout(()=>{retryTimer=null;flush();},1500*retries);}
 }

 // ---------- Аварийная копия в localStorage ----------
 // База открылась, а запись в неё не проходит три раза подряд (не нехватка места: iOS «Connection lost», приватный режим
 // Safari): иначе после перезагрузки сыгранное пропало бы. Тогда открытая жизнь (основная, копия), список жизней и всё,
 // что не записалось, пишутся и в настоящий localStorage, и каждая следующая запись — тоже (сначала туда: нет места —
 // исключение, как раньше, его ловит 275). Метка life-rescue304 — какие жизни там лежат: при следующем открытии их
 // версия, если новее записи в базе, заменяет её (а не становится отдельной жизнью). Попытки записать в базу идут дальше;
 // прошла — копии, совпавшие с базой, из localStorage убираются.
 const RESCUE='life-rescue304';
 const rescueIds=new Set();     // жизни, которые в localStorage положила ЭТА вкладка
 // 275.69: метка общая для вкладок — у каждой вкладки свой список ({v:2, ids — все, tabs: {вкладка: {at, ids}}}); вкладка
 // снимает только свои id, а id, разобранные при открытии (версия перенесена в базу или убрана), — у всех.
 const TAB304=(()=>{try{const a=new Uint32Array(2);crypto.getRandomValues(a);return a[0].toString(36)+a[1].toString(36);}catch{return 't'+String(performance.now()).replace('.','');}})();
 function rescueRead(){
  const m=parse(realGet(RESCUE));
  if(!m)return {tabs:{}};
  if(!m.tabs||typeof m.tabs!=='object')return {tabs:{old:{at:m.at||'',ids:Array.isArray(m.ids)?m.ids:[]}}};
  return m;
 }
 function rescueWrite(m){
  const ids=new Set();
  for(const k of Object.keys(m.tabs)){const e=m.tabs[k];if(!e||!Array.isArray(e.ids)||!e.ids.length)delete m.tabs[k];else for(const x of e.ids)ids.add(x);}
  if(!Object.keys(m.tabs).length){real.removeItem(RESCUE);return;}
  real.setItem(RESCUE,JSON.stringify({v:2,at:new Date().toISOString(),ids:[...ids],tabs:m.tabs}));
 }
 function rescueMark(){try{const m=rescueRead();m.tabs[TAB304]={at:new Date().toISOString(),ids:[...rescueIds]};rescueWrite(m);}catch{}}
 function rescueDrop(ids){try{const m=rescueRead();for(const k of Object.keys(m.tabs))m.tabs[k].ids=(m.tabs[k].ids||[]).filter(x=>!ids.includes(x));rescueWrite(m);}catch{}}
 function mirrorSet(k,v){
  if(v==null)real.removeItem(k);else real.setItem(k,v);
  const id=lifeOf(k);
  if(id!=null&&!rescueIds.has(id)){rescueIds.add(id);rescueMark();}
 }
 function startMirror(){
  if(!real)return;
  api.mirror=true;api.mirrorQuota=false;
  const keys=new Set(dirty.keys());
  try{
   const id=typeof s!=='undefined'&&s?s.saveId:null;
   if(id)for(const k of ['life-character-'+id,'life-character-'+id+'-backup'])keys.add(k);
  }catch{}
  for(const k of ['life-vault-v1','life-saves275'])keys.add(k);
  for(const k of keys){
   if(bulky304(k))continue; /* 275.74 */
   const v=mem.has(k)?mem.get(k):null;
   if(v==null&&!dirty.has(k))continue;
   try{mirrorSet(k,v);}catch(e){api.mirrorQuota=true;console.warn('304: аварийная копия не поместилась',k,e);}
  }
  keysCache=null;
  console.warn('304: запись в базу не проходит — копия открытой жизни в localStorage.');
  if(typeof api.onMirror==='function')try{api.onMirror();}catch(e){console.error(e);}
 }
 function endMirror(){
  api.mirror=false;
  let left=0;
  for(const k of realKeys()){
   if(!store304Key(k))continue;
   const v=realGet(k);
   if(disk.has(k)&&disk.get(k)===v){try{real.removeItem(k);}catch{}}
   else left++;
  }
  if(!left){rescueIds.clear();rescueMark();} /* 275.69: только свой список */
  keysCache=null;
 }

 // 275.69: уход со страницы (перезагрузка, закрытие, вкладка скрыта), а последняя запись ещё не подтверждена базой.
 // Транзакцию закрывающейся страницы браузер может оборвать (замер: перезагрузка сразу после записи открывала прежнюю
 // версию в 3 случаях из 20), а localStorage пишется сразу. Неподтверждённое кладётся туда же, как аварийная копия
 // (метка life-rescue304): при следующем открытии версия новее базы заменяет запись в базе, та же — просто убирается.
 // Запись дошла (страница осталась жить) — копия, совпавшая с записанным, убирается сразу.
 const unloadKeys=new Map();
 function rescueUnload(){
  if(!real||api.mode!=='idb'||api.mirror)return;
  let n=0;
  for(const k of new Set([...dirty.keys(),...issued.keys()])){
   if(!store304Key(k)||k==='life-delete-journal17'||bulky304(k))continue; /* 275.74 */
   const v=mem.has(k)?mem.get(k):null;
   if(v==null)continue;
   try{real.setItem(k,v);unloadKeys.set(k,v);n++;const id=lifeOf(k);if(id!=null)rescueIds.add(id);}
   catch(e){console.warn('304: копия при уходе не поместилась',k);}
  }
  if(n){keysCache=null;rescueMark();}
 }
 function unloadDone(fin){
  if(!unloadKeys.size)return;
  for(const [k,v] of fin){
   if(!unloadKeys.has(k)||unloadKeys.get(k)!==v)continue;
   unloadKeys.delete(k);
   try{if(realGet(k)===v)real.removeItem(k);}catch{}
  }
  if(unloadKeys.size||api.mirror)return;
  for(const id of [...rescueIds]){
   const left=['life-character-'+id,'life-character-'+id+'-backup','life-plain275-'+id].some(k=>realGet(k)!=null);
   if(!left)rescueIds.delete(id);
  }
  rescueMark();
  keysCache=null;
 }
 api.unloadKeys=()=>[...unloadKeys.keys()];
 // 275.69: в localStorage — отметка «жизни лежат в базе» (и у тех, кто начал играть уже с 304 и ничего не переносил):
 // по ней открытие страницы ждёт медленную базу дольше, а не открывает игру без жизни.
 function markInDb(keys){
  if(!real)return;
  for(const k of keys)if(String(k).startsWith('life-character-')){try{if(realGet(STORE304.inDb)==null)real.setItem(STORE304.inDb,'1');}catch{}return;}
 }

 // ---------- Интерфейс localStorage ----------
 function setKey(k,v){
  if(v==null&&lazy.has(k))lazy.delete(k); /* 275.74 */
  if(!dirty.has(k))dirty.set(k,issued.has(k)?issued.get(k):(disk.has(k)?disk.get(k):null));
  if(v==null)mem.delete(k);else mem.set(k,v);
  keysCache=null;
  schedule();
 }
 function keyList(){
  if(keysCache)return keysCache;
  const out=[];
  if(api.mode==='idb'||!api.ready){for(const k of realKeys())if(!store304Key(k))out.push(k);if(!api.hidden){for(const k of mem.keys())out.push(k);for(const k of lazy)if(!mem.has(k))out.push(k);}} /* 275.74: и ключи ранних копий */
  else out.push(...realKeys());
  keysCache=out;
  queueMicrotask(()=>{keysCache=null;});
  return out;
 }
 const passThrough=()=>api.mode==='fallback';
 // 275.74: ключ ранней копии есть в базе, значения в памяти нет (видно там же, где keyList).
 const lazyOnly=k=>(api.mode==='idb'||!api.ready)&&!api.hidden&&lazy.has(k)&&!mem.has(k);
 const methods={
  getItem(k){
   k=String(k);
   if(passThrough()||!store304Key(k)){if(!real)return window.localStorage.getItem(k);return real.getItem(k);}
   if(api.hidden)return null;
   return mem.has(k)?mem.get(k):null;
  },
  setItem(k,v){
   k=String(k);v=String(v);
   if(passThrough()||!store304Key(k)){keysCache=null;if(passThrough()&&store304Key(k))api.fbWrites++; /* 275.69 */if(!real)return window.localStorage.setItem(k,v);return real.setItem(k,v);}
   if(!api.ready){pre.push([k,v]);if(!api.hidden){mem.set(k,v);}keysCache=null;return;}
   if(api.mirror&&real&&!bulky304(k))mirrorSet(k,v); /* 275.74 */
   setKey(k,v);
  },
  removeItem(k){
   k=String(k);
   if(passThrough()||!store304Key(k)){keysCache=null;if(!real)return window.localStorage.removeItem(k);return real.removeItem(k);}
   if(!api.ready){pre.push([k,null]);mem.delete(k);keysCache=null;return;}
   if(api.mirror&&real&&!bulky304(k))try{mirrorSet(k,null);}catch{} /* 275.74 */
   if(!mem.has(k)&&!disk.has(k)&&!dirty.has(k)&&!lazy.has(k))return; /* 275.74: lazy */
   setKey(k,null);
  },
  clear(){
   keysCache=null;
   if(passThrough()){if(!real)return window.localStorage.clear();return real.clear();}
   try{real?.clear();}catch{}
   if(!api.ready){pre.push(['*clear']);mem.clear();return;}
   for(const k of new Set([...mem.keys(),...disk.keys(),...lazy]))setKey(k,null); /* 275.74: и ранние копии в базе */
  },
  key(i){const l=keyList();i=Number(i);return Number.isInteger(i)&&i>=0&&i<l.length?l[i]:null;},
  // 275.74: ранняя копия, значения которой нет в памяти, — ключ есть (key(i), length, Object.keys, 'k' in), а getItem
  // отдаёт null: синхронно значение не прочитать, его читает store304.getAsync(k) из базы.
  get length(){return keyList().length;}
 };
 const target={};
 api.binding=new Proxy(target,{
  get(t,p){
   if(p==='length')return methods.length;
   if(typeof p==='string'&&Object.prototype.hasOwnProperty.call(methods,p))return methods[p];
   if(p===Symbol.toStringTag)return 'Storage';
   if(typeof p==='string'){const v=methods.getItem(p);return v==null?undefined:v;}
   return undefined;
  },
  set(t,p,v){if(typeof p==='string')methods.setItem(p,v);return true;},
  deleteProperty(t,p){if(typeof p==='string')methods.removeItem(p);return true;},
  has(t,p){return typeof p==='string'&&(Object.prototype.hasOwnProperty.call(methods,p)||methods.getItem(p)!=null||lazyOnly(p));},
  ownKeys(){return [...keyList()];},
  getOwnPropertyDescriptor(t,p){
   if(typeof p!=='string')return undefined;
   const v=methods.getItem(p);
   if(v==null&&lazyOnly(p))return {value:undefined,writable:true,enumerable:true,configurable:true}; /* 275.74 */
   return v==null?undefined:{value:v,writable:true,enumerable:true,configurable:true};
  }
 });

 // ---------- Чтение базы и перенос ----------
 function applyPre(){
  const ops=pre;pre=[];
  for(const op of ops){
   if(op[0]==='*clear'){for(const k of new Set([...mem.keys(),...disk.keys(),...lazy]))setKey(k,null);continue;} /* 275.74: и ранние копии */
   if(api.mode==='fallback'){try{op[1]==null?real.removeItem(op[0]):real.setItem(op[0],op[1]);}catch(e){console.warn(e);}}
   else setKey(op[0],op[1]);
  }
 }
 function loaded(D){
  const rescueRaw=parse(realGet(RESCUE)),rescued=new Set(rescueRaw?.ids||[]);
  // 275.69: аварийная копия или копия при уходе — отпечатки 275 её жизней и открытая жизнь — из неё.
  if(rescueRaw)api.rescueBook=parse(L.get('life-saves275'));
  api.rescuedIds=rescued;
  for(const [k,v] of D){disk.set(k,v);mem.set(k,v);}
  for(const k of D.lazy||[])lazy.add(k); /* 275.74 */
  const cleared=pre.some(op=>op[0]==='*clear');
  if(!cleared){
   const vaultL=L.get('life-vault-v1');
   for(const [k,v] of L){
    if(k==='life-delete-journal17'){lsRemove.add(k);continue;}
    if(lazy.has(k)){lsRemove.add(k);continue;} /* 275.74: ранняя копия уже в базе */
    if(!D.has(k)){
     if(k==='life-vault-v1')continue;
     mem.set(k,v);dirty.set(k,null);migrated.set(k,v);continue;
    }
    if(D.get(k)===v){lsRemove.add(k);continue;}
    const id=mainOf(k);
    if(id!=null){api.conflicts.push({id,ls:v,lsBackup:L.get(k+'-backup')??null,rescue:rescued.has(id)});continue;}
    if(lifeOf(k)!=null){if(!api.conflicts.some(c=>c.id===lifeOf(k)))lsRemove.add(k);continue;}
    // Список жизней, отпечатки, отметки: база главнее, жизни из localStorage добавляются в список ниже.
    if(k!=='life-vault-v1')lsRemove.add(k);
   }
   // Конфликтные бэкапы без основной записи в localStorage — не трогать (ниже основная решит).
   for(const c of api.conflicts){lsRemove.delete('life-character-'+c.id+'-backup');}
   if(vaultL!=null){
    // Объединение: всё из базы и всё из localStorage; открытая жизнь — из базы.
    const D0=D.get('life-vault-v1'),T=parse(D0),O=parse(vaultL);
    let value=D0==null?vaultL:D0;
    if(T&&Array.isArray(T.ids)&&O&&Array.isArray(O.ids)){
     const ids=[...T.ids];for(const x of O.ids)if(!ids.includes(x))ids.push(x);
     value=JSON.stringify({...O,...T,ids,active:(api.late?O.active??T.active:T.active??O.active)??null});
     // 275.69: открытая жизнь из копии в localStorage (уход со страницы, аварийная копия) — если её запись новее (boot304).
     if(rescueRaw&&O.active!=null&&O.active!==T.active)api.rescueActive=O.active;
    }
    if(value!==D0){mem.set('life-vault-v1',value);dirty.set('life-vault-v1',D0??null);}
    migrated.set('life-vault-v1',vaultL);
   }
  }
  api.moved=migrated.size;
  api.mode='idb';api.ready=true;keysCache=null;
  markInDb([...D.keys(),...migrated.keys()]); /* 275.69 */
  // Совпадающие с базой копии в localStorage больше не нужны.
  for(const k of lsRemove)try{if(realGet(k)===L.get(k))real.removeItem(k);}catch{}
  // 275.69: метка аварийной копии — только пока в localStorage лежат её жизни (совпавшие с базой убраны выше).
  if(rescueRaw){
   const done=[...rescued].filter(id=>!api.conflicts.some(c=>c.id===id)&&!['life-character-'+id,'life-character-'+id+'-backup','life-plain275-'+id].some(k=>realGet(k)!=null));
   if(done.length)rescueDrop(done);
  }
  for(const m of early.splice(0))received(m);
  applyPre();
  if(migrated.size)afterMigration();
  schedule();
 }
 // Перенесённое прочитать обратно из базы и только тогда убрать из localStorage.
 function afterMigration(){
  const keys=[...migrated.keys()];
  const check=()=>{
   // Записи переноса ещё не подтверждены — ждать удачной записи (база не пишет — ждём, не опрашивая).
   if(dirty.size&&keys.some(k=>dirty.has(k))||inflight){whenWritten().then(check);return;}
   getDb().then(d=>new Promise((res,rej)=>{
    const tx=d.transaction(STORE304.store,'readonly'),st=tx.objectStore(STORE304.store),got=new Map();
    for(const k of keys){const r=st.get(k);r.onsuccess=()=>got.set(k,r.result);}
    tx.oncomplete=()=>res(got);tx.onerror=tx.onabort=()=>rej(tx.error);
   })).then(got=>{
    let removed=0;
    for(const k of keys){
     const want=migrated.get(k),inDb=got.get(k);
     // Список жизней в базе — объединённый: достаточно, что в нём есть всё из localStorage.
     const ok=k==='life-vault-v1'?vaultCovers(inDb,want):inDb===want||inDb===mem.get(k);
     if(!ok||typeof inDb!=='string')continue;
     try{if(realGet(k)===want){real.removeItem(k);removed++;}}catch{}
    }
    try{real.setItem(STORE304.mark,JSON.stringify({v:1,at:new Date().toISOString(),n:removed}));}catch{}
    api.migratedRemoved=(api.migratedRemoved||0)+removed;
    if(typeof api.onMigrated==='function')try{api.onMigrated(removed);}catch(e){console.error(e);}
   }).catch(e=>console.warn('304: сверка переноса не прошла — копии в localStorage оставлены.',e));
  };
  setTimeout(check,0);
 }
 function vaultCovers(inDb,want){
  const a=parse(inDb),b=parse(want);
  return !!a&&Array.isArray(a.ids)&&!!b&&Array.isArray(b.ids)&&b.ids.every(x=>a.ids.includes(x));
 }
 function fallback(error){
  if(api.ready)return;
  api.mode='fallback';api.ready=true;api.hidden=false;api.why=String(error?.name||error||'error');keysCache=null;
  console.warn('304: IndexedDB недоступна — сохранения в localStorage.',error);
  applyPre();
 }
 // 275.69: база не ответила за waitMs. Если жизни уже перенесены в неё (метка переноса), запасное место пустое: открылась
 // бы игра без жизни. Тогда ждём дольше (до waitMovedMs: под нагрузкой база отвечает медленно), и если база всё же
 // ответила после перехода на запасное место, а в нём ещё ничего не записано и жизнь не открыта, — открываем её.
 api.fbWrites=0;
 api.readyPromise=new Promise(res=>{
  let done=false,t=null;
  // performance.now, а не Date.now: тесты считают вызовы Date.now (зерно жизни), лишний вызов при загрузке меняет жизнь.
  const now=()=>{try{return performance.now();}catch{return 0;}},t0=now();
  const finish=fn=>(...a)=>{if(done)return;done=true;clearTimeout(t);try{fn(...a);}catch(e){console.error(e);if(!api.ready)fallback(e);}res();};
  const late=D=>{
   if(!done||api.mode!=='fallback'||!api.timedOut)return;
   try{
    // На запасном месте уже играют (начата новая жизнь): то, что там записано, — как прежняя сборка в localStorage: новые
    // ключи переносятся в базу, список жизней — объединение (открытая — эта), расходящиеся версии — отдельной жизнью.
    if(api.fbWrites||(typeof s!=='undefined'&&s)){L.clear();for(const k of realKeys())if(store304Key(k)){const v=realGet(k);if(v!=null)L.set(k,v);}}
    api.ready=false;api.late=true;loaded(D);
   }catch(e){console.error(e);if(!api.ready)fallback(e);return;}
   if(api.mode==='idb')api.bootedPromise.then(()=>{try{boot304(api);}catch(e){console.error(e);}});
  };
  const wait=()=>{
   if(done)return;
   if((realGet(STORE304.mark)||realGet(STORE304.inDb))&&now()-t0<(STORE304.waitMovedMs||STORE304.waitMs)){
    try{document.documentElement.classList.add('boot304-slow');}catch{} /* «Ждём хранилище браузера…» вместо «Загрузка…» */
    t=setTimeout(wait,1000);return;
   }
   finish(()=>{api.timedOut=true;fallback(new Error('timeout'));})();
  };
  t=setTimeout(wait,STORE304.waitMs);
  safari14Fix().then(getDb).then(loadAll).then(D=>{if(done)late(D);else finish(loaded)(D);},finish(fallback));
 });

 // ---------- Открытие страницы ----------
 api.boot=[];
 let dcl=document.readyState!=='loading';
 const dclPromise=new Promise(res=>{if(dcl)res();else document.addEventListener('DOMContentLoaded',()=>{dcl=true;res();},{once:true});});
 api.bootedPromise=Promise.all([dclPromise,api.readyPromise]).then(()=>boot304(api));
 // Уход со страницы. Первые обработчики (этот файл — первый скрипт) только отмечают уход: запись, которую сделают
 // обработчики save264/saves.js, сразу пойдёт без чтения. Последние (после всех) — отправляют оставшееся.
 const leaving=()=>{unloading=true;};
 window.addEventListener('pagehide',leaving);
 window.addEventListener('beforeunload',leaving);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)leaving();});
 dclPromise.then(()=>{
  const now=()=>{unloading=true;flush(true);try{rescueUnload();}catch(e){console.error(e);}setTimeout(()=>{unloading=false;},0);}; /* 275.69: и копия неподтверждённого */
  window.addEventListener('pagehide',now);
  window.addEventListener('beforeunload',now);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)now();else{unloading=false;if(dirty.size){retries=0;flush();}}});
 });
 api.flushNow=()=>flush(true);
 api.rescueDone=id=>{rescueIds.delete(id);rescueDrop([id]);};
 api.pending=()=>dirty.size+(inflight?1:0);
 api.whenWritten=whenWritten;
 api.idle=()=>new Promise(res=>{const t=()=>{if(!dirty.size&&!inflight&&!scheduled&&!reads)res();else setTimeout(t,20);};t();}); /* 275.74: и чтения getAsync */
 // 275.74: значение ключа, в том числе ранней копии, которой нет в памяти (читается из базы).
 api.getAsync=k=>{
  k=String(k);
  if(api.mode!=='idb'||!bulky304(k)||mem.has(k)||!lazy.has(k))return Promise.resolve(methods.getItem(k));
  reads++;
  return getDb().then(d=>new Promise((res,rej)=>{
   const tx=d.transaction(STORE304.store,'readonly'),r=tx.objectStore(STORE304.store).get(k);
   r.onsuccess=()=>res(typeof r.result==='string'?r.result:null);
   tx.onerror=tx.onabort=()=>rej(tx.error||new Error('read'));
  })).finally(()=>{reads--;});
 };
 api.lazyKeys=()=>[...lazy];
 // 275.74: idle ждёт и эту работу (возврат ранней копии: чтение из базы, потом запись).
 api.track=p=>{reads++;const done=()=>{reads--;};Promise.resolve(p).then(done,done);return p;};
 api.memKeys=()=>[...mem.keys()];
 api.peek=k=>mem.has(k)?mem.get(k):null;
 api.diskKeys=()=>[...disk.keys()];
 api.lsGet=realGet;
 api.dbRead=()=>getDb().then(d=>loadAll(d,true)); /* 275.74: целиком, с ранними копиями */
 return api;
})();

// Имя, через которое весь код игры обращается к хранилищу. Режим 'ls' — сам настоящий localStorage.
const localStorage=(()=>{
 try{if(store304.binding)return store304.binding;}catch{}
 try{return window.localStorage;}catch{}
 return new Proxy({},{get:(t,p)=>{const r=window.localStorage;const v=r[p];return typeof v==='function'?v.bind(r):v;}});
})();

// Пока база читается, экран спрятан под «Загрузка…» (обычно это доли секунды, пока грузятся скрипты).
if(store304.mode==='idb'){
 try{
  document.documentElement.classList.add('boot304');
  const st=document.createElement('style');
  st.id='boot304-style';
  st.textContent='html.boot304 #app{visibility:hidden}html.boot304 body::after{content:"Загрузка…";position:fixed;inset:0;display:flex;align-items:center;justify-content:center;font:16px/1.4 system-ui,sans-serif;color:#777}html.boot304.boot304-slow body::after{content:"Ждём хранилище браузера…"}';
  (document.head||document.documentElement).append(st);
 }catch{}
}

// Открыть активную жизнь, когда скрипты загружены и база прочитана. Тот же выбор, что в конце saves.js.
function boot304(api){
 api.hidden=false;
 try{
  if(api.mode==='idb'){
   // Незавершённое удаление (saves17.js) — в базе оно не может остаться наполовину, но на всякий случай.
   const raw=localStorage.getItem('life-delete-journal17');
   if(raw)try{const j=JSON.parse(raw);for(const [k,v] of j.entries){if(v===null)localStorage.removeItem(k);else localStorage.setItem(k,v);}localStorage.removeItem('life-delete-journal17');}catch{}
   conflicts304(api);
   // 275.69: открытая жизнь из копии в localStorage — только если её запись новее открытой в базе (копия закрытой давно
   // вкладки не перебивает того, что открывали после).
   if(api.rescueActive!=null&&typeof vaultIndex==='function'&&typeof readLife==='function')try{
    const index=vaultIndex(),a=readLife(api.rescueActive),b=index.active?readLife(index.active):null;
    if(a&&index.active!==api.rescueActive&&(!b||String(a.savedAt||'')>String(b.savedAt||''))){index.active=api.rescueActive;localStorage.setItem('life-vault-v1',JSON.stringify(index));}
   }catch(e){console.error(e);}
  }
  if(api.mode!=='ls'){
   if(typeof plainCopies275!=='undefined')for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k?.startsWith('life-plain275-'))plainCopies275.add(k.slice(14));}
  }
  // Жизнь, записанная без записи в списке (список не дописался): вернуть в список.
  if(api.mode!=='ls'&&typeof vaultIndex==='function'){
   const index=vaultIndex(),add=[];
   for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(!k?.startsWith('life-character-')||k.endsWith('-backup'))continue;const id=k.slice(15);if(!index.ids.includes(id)&&readLife(id))add.push(id);}
   if(add.length){index.ids.push(...add);localStorage.setItem('life-vault-v1',JSON.stringify(index));}
  }
  if(api.mode!=='ls'&&typeof s!=='undefined'&&!s&&typeof vaultIndex==='function'){
   const index=vaultIndex();
   let id=index.active&&readLife(index.active)?index.active:null;
   if(!id){
    const found=[];
    for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k?.startsWith(LIFE_PREFIX)&&!k.endsWith('-backup')){const life=readLife(k.slice(LIFE_PREFIX.length));if(life)found.push({id:k.slice(LIFE_PREFIX.length),life});}}
    found.sort((a,b)=>String(b.life.savedAt||'').localeCompare(String(a.life.savedAt||'')));
    id=found[0]?.id||null;
   }
   if(id)openLife304(id);
   else{
    let data=null;
    try{data=JSON.parse(localStorage.getItem(KEY));}catch{}
    if(data?.v===1&&validLife(data)){s=data;ensureClock();s.clock.running=false;s.clock.resumeAfterChoice=false;s.clock.choiceActive=false;/* 275.69: починки «при загрузке файла», как loadCharacter */if(typeof lifeOpened27569==='function')try{lifeOpened27569();}catch(e){console.error(e);}save();render();}
    else if(typeof intro==='function'&&!$('#modal')?.open)intro();
   }
  }
 }catch(e){console.error('304: открытие жизни',e);}
 api.booted=true;
 try{api.bootAt=performance.now();}catch{}
 try{document.documentElement.classList.remove('boot304','boot304-slow');}catch{}
 for(const fn of api.boot.splice(0))try{fn();}catch(e){console.error(e);}
}
// Открыть жизнь при запуске. Прежний путь открывал её во время загрузки скриптов, и часть состояний заводилась раньше
// первой отрисовки; здесь первая отрисовка идёт уже со всеми обёртками, и прогноз 27514 (он считает следующий месяц)
// мог бы первым завести состояние с тиком на месяц вперёд. Поэтому перед первой отрисовкой — те же заготовки, что
// прежде появлялись раньше неё (здоровье 284, пустые заготовки романов подростков 54 и поездок 57), а после — то, что прежний путь делал при каждом открытии страницы
// (careers45: рынок вакансий собирается заново). Сверка — verify304 раздел 1 (состояние то же, что прежним путём).
function openLife304(id){
 const renderBase=render;
 let first=true;
 render=function(...args){
  if(first){first=false;for(const f of ['st284','teenState54','journeys57'])try{if(typeof window[f]==='function')window[f]();}catch(e){console.error(e);}}
  return renderBase.apply(this,args);
 };
 try{loadCharacter(id);}
 finally{render=renderBase;}
 try{if(s&&typeof path16==='function'){path16().marketKey=null;save();}}catch(e){console.error(e);}
}
// Версия жизни из localStorage, которая расходится с базой (писала прежняя сборка или старая вкладка): новее — отдельной
// жизнью, старее — убрать. Ничего не затирается.
function conflicts304(api){
 const list=api.conflicts.splice(0);
 for(const c of list){
  const key='life-character-'+c.id;
  const lsLife=readable304(c.ls)||readable304(c.lsBackup),dbLife=readable304(localStorage.getItem(key))||readable304(localStorage.getItem(key+'-backup'));
  const newer=!!lsLife&&(!dbLife||String(lsLife.savedAt||'')>String(dbLife.savedAt||''));
  if(newer&&c.rescue){
   // Аварийная копия (база не записывала): она и есть последняя версия этой жизни.
   localStorage.setItem(key,c.ls);
   if(c.lsBackup!=null)localStorage.setItem(key+'-backup',c.lsBackup);
   // 275.69: отпечатки последней записи 275 — тех же версий (иначе save275 сочтёт резервную копию чужой).
   try{const rb=api.rescueBook?.lives?.[c.id],bk=rb?JSON.parse(localStorage.getItem('life-saves275')||'null'):null;if(bk&&typeof bk.lives==='object'&&bk.lives){bk.lives[c.id]=rb;localStorage.setItem('life-saves275',JSON.stringify(bk));}}catch{}
   api.rescued=(api.rescued||0)+1;
  }
  else if(newer){
   const copy=JSON.parse(JSON.stringify(lsLife));
   copy.saveId=typeof charId==='function'?charId():c.id+'-'+Date.now().toString(36);
   if(copy.clock){copy.clock.running=false;copy.clock.resumeAfterChoice=false;copy.clock.choiceActive=false;}
   const raw=JSON.stringify(copy),stored=(typeof packChecked275==='function'&&packChecked275(raw))||raw;
   localStorage.setItem('life-character-'+copy.saveId,stored);
   localStorage.setItem('life-character-'+copy.saveId+'-backup',stored);
   const index=vaultIndex();
   if(!index.ids.includes(copy.saveId))index.ids.push(copy.saveId);
   localStorage.setItem('life-vault-v1',JSON.stringify(index));
   api.copied=(api.copied||0)+1;
   setTimeout(()=>{try{toast(`В браузере нашлась ещё одна версия жизни «${copy.name} ${copy.surname}» — она добавлена в «Персонажи» отдельной жизнью.`);}catch{}},0);
  }
  // Убрать из localStorage после того, как копия записана в базу (или сразу, если версия из базы новее).
  const drop=()=>{for(const k of [key,key+'-backup'])try{const v=store304.lsGet(k);if(v===c.ls||v===c.lsBackup)store304.real.removeItem(k);}catch{}};
  const done=()=>{drop();if(c.rescue)api.rescueDone(c.id);};
  if(newer)store304.whenWritten().then(()=>{if(!store304.failing&&!store304.mirror)done();});else done();
 }
}
function readable304(raw){
 if(typeof raw!=='string')return null;
 try{
  let json=raw;
  if(raw.startsWith('deflate-v1:')){
   if(typeof unpack275==='function')json=unpack275(raw);
   else{const b=Uint8Array.from(atob(raw.slice(11)),ch=>ch.charCodeAt(0));json=globalThis.pako.inflate(b,{to:'string'});}
  }
  const life=JSON.parse(json);
  return typeof validLife==='function'?(validLife(life)?life:null):life;
 }catch{return null;}
}
