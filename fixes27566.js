'use strict';
// 275.66 «Место для жизней»: завершённые жизни хранятся компактно, «Персонажи» показывают, что сколько занимает.
//
// Жалоба владелицы (телефон, Safari): «хранилище персонажей заполнилось, хотя там две жизни вообще пройденные уже».
// Каждая жизнь лежит двумя записями — основная и резервная копия (save275.js), обе сжаты. У завершённой жизни резервная
// копия — версия до смерти, а у продолжённой за близкого (274) — та же последняя версия, что и основная: вторая копия
// мира, который давно живёт в продолжении. Квота localStorage в Safari — около 5 МБ на сайт в знаках UTF-16, а жизнь
// 50–80 лет — 0,5–1 МБ на запись. Три жизни с резервными копиями туда уже не помещаются.
//
// Что делает файл:
// 1. Завершённая жизнь (`compact27566(id, pressure)`):
//    - продолжена за близкого (274 — её мир живёт в продолжении): резервная копия не нужна, удаляется всегда;
//      save275 её больше не пишет (обёртки mirrorBackup275 и writeLife);
//    - не продолжена: копия (версия до смерти — «Восстановить предыдущую версию») остаётся, пока места хватает, и
//      удаляется, когда занято от 80% (`pressure27566`) или запись не помещается; убранная копия запись не возвращает;
//    - временная несжатая копия 275 удаляется всегда;
//    - при нехватке места основная запись жизни, не открытой в этой вкладке, переписывается тем же форматом с deflate 9
//      вместо 3 (−17…−20%, со сверкой; не вышло — прежняя запись).
//    Мир не урезается: «Продолжить за близкого» и экран завершённой жизни (весь обычный экран) читают всё. Основная
//    запись не читается — ничего не трогается (копия тогда единственная целая).
//    Когда: при открытии страницы (по одной жизни за тик, отметки life-space27566 — проверенная жизнь не разбирается),
//    после «Продолжить за близкого», открытия другой жизни, начала новой, восстановления из файла и при нехватке места
//    во время записи (обёртка setWithRoom275). Открытая жизнь, завершившаяся в этой вкладке, держит копию, пока вы на
//    ней. Живая жизнь и её резервная копия не трогаются никогда — только кнопкой «Удалить» с подтверждением.
// 2. Учёт места: `space27566()` — размер каждого ключа (знаки × 2 байта, как Safari считает UTF-16), по жизням
//    (основная, резервная, несжатая копия), служебное и прочее; квота — осторожные 5 МБ (`quota27566`), точную браузер
//    не сообщает. От 80% (`warn27566`) — мягкое предупреждение вверху «Персонажей» со списком «что сколько занимает»
//    и размер у каждой жизни.
// 3. Нет места при записи: сначала завершённые жизни и запись повторяется. Не помогло — окно «Не удалось сохранить»
//    (saveTrouble275) показывает, сколько занимает каждая жизнь, с «Удалить «…»…» (requestDelete17; нечитаемая —
//    по id, `deleteUnreadAsk27566`) и «Скачать копию всех жизней»; после удаления — сразу новая попытка записи.
// 4. Две вкладки: другая вкладка пересжала основную запись открытой здесь жизни — обёртка flushSave264 узнаёт тот же
//    JSON и не считает это чужой записью.
//
// Отметки — ключ life-space27566 {v, lives: {id: {f — отпечаток основной записи (fingerprint275), d — 1 завершена,
// c — 1 продолжена, z — 9, если запись пересжата}}}. Формат сохранения прежний («deflate-v1:»): старые сборки и
// офлайн-кэш читают компактную жизнь как обычную без резервной копии.

const SPACE27566='life-space27566';
const quota27566=5*1024*1024,warn27566=.8;
// Жизни, которые в этой вкладке записывались живыми: завершилась здесь и открыта — резервную копию держим.
const aliveSeen27566=new Set();

function spaceBook27566(){
 try{const v=JSON.parse(localStorage.getItem(SPACE27566));if(v&&v.v===1&&v.lives&&typeof v.lives==='object')return v;}catch{}
 return {v:1,lives:{}};
}
// rec: {d — завершена, c — продолжена за близкого, z — 9, если запись пересжата}.
function spaceMark27566(id,main,rec){
 const book=spaceBook27566(),f=fingerprint275(main);
 if(f==null){if(!book.lives[id])return;delete book.lives[id];}
 else{
  const now=book.lives[id],next={f,d:rec.d?1:0};
  if(rec.c)next.c=1;
  if(rec.z)next.z=rec.z;
  if(now&&now.f===next.f&&now.d===next.d&&(now.c||0)===(next.c||0)&&(now.z||0)===(next.z||0))return;
  book.lives[id]=next;
 }
 try{localStorage.setItem(SPACE27566,JSON.stringify(book));}catch{}
}
function spaceForget27566(id){
 const book=spaceBook27566();
 if(!book.lives[id])return;
 delete book.lives[id];
 try{localStorage.setItem(SPACE27566,JSON.stringify(book));}catch{}
}
function get27566(key){try{return localStorage.getItem(key);}catch{return null;}}

// ---------- Компактная завершённая жизнь ----------
// Сжатие посильнее (deflate уровня 9 вместо 3): тот же формат «deflate-v1:», его читают все сборки с 225. Строка,
// которая распаковывается ровно в json, или null. Только в разборе (sweep27566) и только когда места мало: на телефоне
// это доли секунды на жизнь, а запись открытой жизни должна оставаться быстрой.
function pack9_27566(json){
 if(!globalThis.pako||typeof json!=='string')return null;
 try{
  const zipped=globalThis.pako.deflate(utf8Encoder275?utf8Encoder275.encode(json):json,{level:9});
  let binary='';
  for(let offset=0;offset<zipped.length;offset+=8192)binary+=String.fromCharCode.apply(null,zipped.subarray(offset,offset+8192));
  const packed=PACKED_LIFE+btoa(binary);
  return unpack275(packed)===json?packed:null;
 }catch{return null;}
}
// Переписать основную запись завершённой жизни сильнее сжатой. Не помещается или не сверилось — запись прежняя
// (setItem при ошибке значение не меняет). Возвращает то, что теперь лежит в основной записи.
function repack27566(id,main,json){
 const packed=json!=null?pack9_27566(json):null;
 if(!packed||packed.length>=main.length)return main;
 try{localStorage.setItem(LIFE_PREFIX+id,packed);}catch{return main;}
 if(get27566(LIFE_PREFIX+id)!==packed)return main;
 // Вкладка помнит, что записала эту жизнь последней, — только если помнила именно прежнюю запись: иначе saves.js
 // решит, что запись сменила другая вкладка (а если она и правда другая — так и есть).
 if(typeof loadedSave!=='undefined'&&loadedSave?.id===id&&loadedSave.raw===main)loadedSave={id,raw:packed};
 if(typeof lastWrite275!=='undefined'){
  const last=lastWrite275.get(id);
  if(last){if(last.stored===main)last.stored=packed;else lastWrite275.delete(id);}
 }
 return packed;
}
// Открытая жизнь, которая завершилась в этой вкладке: резервная копия (версия до смерти) пока нужна.
function keepNow27566(id){return !!s&&s.saveId===id&&aliveSeen27566.has(id);}
// Места мало: от 80% осторожной квоты.
function pressure27566(){try{return space27566().share>=warn27566;}catch{return false;}}
// Завершённая жизнь: продолжена за близкого (её мир живёт в продолжении) — резервная копия не нужна никогда; не
// продолжена — копия (версия до смерти) остаётся, пока места хватает, и удаляется при нехватке (pressure).
// Основная запись пересжимается уровнем 9 только при нехватке и только у жизни, не открытой в этой вкладке.
// Возвращает true, если жизнь завершена (что-то могло измениться), false — не тронута.
function compact27566(id,pressure=false){
 if(!id||keepNow27566(id))return false;
 const open=!!s&&s.saveId===id;
 if(open&&!s.dead)return false;
 const key=LIFE_PREFIX+id,backup=key+'-backup',plain=PLAIN_PREFIX275+id;
 let main=get27566(key);
 if(main==null)return false;
 // Живая жизнь, с которой ушли в этой вкладке и которую с тех пор не записывали: разбирать незачем.
 const last=typeof lastWrite275!=='undefined'?lastWrite275.get(id):null;
 if(!open&&last&&last.stored===main&&last.finished==='')return false;
 const known=spaceBook27566().lives[id],fp=fingerprint275(main);
 let dead,cont,z,json=null;
 if(known&&known.f===fp){dead=known.d===1;cont=known.c===1;z=known.z||0;}
 else{
  let life=null;
  try{json=unpack275(main);life=JSON.parse(json);}catch{life=null;}
  // Основная не читается: резервная копия может быть единственной целой — ничего не трогать.
  if(!validLife(life)||life.saveId!==undefined&&life.saveId!==id)return false;
  dead=!!life.dead;cont=!!life.continued274;z=0;
  spaceMark27566(id,main,{d:dead,c:cont});
 }
 if(!dead)return false;
 if(open)cont=!!s.continued274;
 if(pressure&&!open&&z!==9){
  if(json==null)try{json=unpack275(main);}catch{json=null;}
  const packed=repack27566(id,main,json);
  if(packed!==main){main=packed;z=9;}
  spaceMark27566(id,main,{d:true,c:cont,z});
 }
 let dropped=false;
 const drop=[plain];
 if(cont||pressure)drop.push(backup);
 for(const k of drop){
  if(get27566(k)==null)continue;
  try{localStorage.removeItem(k);if(k===backup)dropped=true;}catch{}
 }
 if(typeof plainCopies275!=='undefined')plainCopies275.delete(id);
 if(typeof rememberWrite275==='function'){
  const rec=typeof records275Read==='function'?records275Read().lives[id]:null;
  if(dropped||rec&&rec.m!==fingerprint275(main))rememberWrite275(id,main,get27566(backup));
 }
 return true;
}
// Все жизни из списка и найденные в хранилище (кроме except). Возвращает, сколько знаков освободилось.
function lifeIds27566(){
 const ids=new Set();
 try{for(const id of vaultIndex().ids)ids.add(id);}catch{}
 try{for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k?.startsWith(LIFE_PREFIX)&&!k.endsWith('-backup'))ids.add(k.slice(LIFE_PREFIX.length));}}catch{}
 return [...ids];
}
function lifeSize27566(id){return [LIFE_PREFIX+id,LIFE_PREFIX+id+'-backup',PLAIN_PREFIX275+id].reduce((n,k)=>n+(get27566(k)?.length||0),0);}
function sweep27566(except=null,pressure=pressure27566()){
 let freed=0;
 for(const id of lifeIds27566()){
  if(id===except)continue;
  const before=lifeSize27566(id);
  try{compact27566(id,pressure);}catch(e){console.error(e);}
  freed+=Math.max(0,before-lifeSize27566(id));
 }
 return freed;
}
// Первый разбор после обновления (и каждое открытие страницы): по одной жизни за тик, чтобы на телефоне не было
// заминки; место пересчитывается перед каждой жизнью — освободилось достаточно, дальше пересжимать не нужно.
function sweepSlow27566(done){
 const ids=lifeIds27566();
 let i=0;
 const step=()=>{
  if(i>=ids.length){done();return;}
  const id=ids[i++];
  try{compact27566(id,pressure27566());}catch(e){console.error(e);}
  setTimeout(step,20);
 };
 step();
}

// ---------- Запись ----------
if(typeof fingerprint275==='function'){
 const writeLifeBase27566=writeLife;
 writeLife=function(key,raw,previous,backup){
  const id=key.slice(LIFE_PREFIX.length),life=s&&s.saveId===id?s:null;
  if(life&&!life.dead)aliveSeen27566.add(id);
  const quiet=!!life&&life.dead&&!keepNow27566(id);
  // Была ли копия до записи: у завершённой жизни, которой копию уже убрали, запись её не возвращает.
  const hadBackup=quiet?get27566(backup)!=null:true;
  const stored=writeLifeBase27566.call(this,key,raw,previous,backup);
  try{
   // Живая открытая жизнь пишется дважды за месяц: отметку не обновлять, только снять устаревшую.
   if(life&&!life.dead){if(spaceBook27566().lives[id])spaceForget27566(id);}
   // Завершённая, не «только что умершая здесь»: без пересжатия (запись должна быть быстрой), копию — убрать.
   else if(quiet){
    const cont=!!life.continued274,known=spaceBook27566().lives[id];
    if(!(known&&known.f===fingerprint275(stored)))spaceMark27566(id,stored,{d:true,c:cont});
    if((cont||!hadBackup||pressure27566())&&get27566(backup)!=null){
     localStorage.removeItem(backup);
     if(typeof rememberWrite275==='function')rememberWrite275(id,stored,null);
    }
   }
  }catch(e){console.error(e);}
  return stored;
 };
}
// Копия-«зеркало» у продолженной жизни (save275): если её всё равно уберут — не писать.
if(typeof mirrorBackup275==='function'){
 const mirrorBase27566=mirrorBackup275;
 mirrorBackup275=function(backup,value){
  const id=String(backup).slice(LIFE_PREFIX.length,-'-backup'.length);
  if(s&&s.saveId===id&&s.dead&&!keepNow27566(id))return get27566(backup);
  return mirrorBase27566.call(this,backup,value);
 };
}
// Нет места: сначала завершённые жизни (кроме той, что пишется), потом прежние шаги 275.
if(typeof setWithRoom275==='function'){
 const setWithRoomBase27566=setWithRoom275;
 setWithRoom275=function(key,value,id){
  try{return setWithRoomBase27566.call(this,key,value,id);}
  catch(error){
   if(!isQuota275(error))throw error;
   if(!sweep27566(id,true))throw error;
   return setWithRoomBase27566.call(this,key,value,id);
  }
 };
}

// ---------- Учёт места ----------
function bytes27566(key,value){return 2*(String(key).length+(value==null?0:String(value).length));}
function space27566(){
 const lives={},other={};
 let total=0,service=0;
 const life=id=>lives[id]||(lives[id]={id,main:0,backup:0,plain:0});
 try{
  for(let i=0;i<localStorage.length;i++){
   const k=localStorage.key(i),v=get27566(k),b=bytes27566(k,v);
   total+=b;
   if(k.startsWith(LIFE_PREFIX))k.endsWith('-backup')?life(k.slice(LIFE_PREFIX.length,-7)).backup+=b:life(k.slice(LIFE_PREFIX.length)).main+=b;
   else if(k.startsWith(PLAIN_PREFIX275))life(k.slice(PLAIN_PREFIX275.length)).plain+=b;
   else if(k===ARCHIVE||k===RECORD275||k===SPACE27566||k===KEY||k==='life-delete-journal17')service+=b;
   else other[k]=b;
  }
 }catch{}
 for(const x of Object.values(lives))x.total=x.main+x.backup+x.plain;
 return {total,quota:quota27566,share:total/quota27566,lives,service,other:Object.values(other).reduce((a,b)=>a+b,0)};
}
function mb27566(b){
 const v=b/1048576;
 return (v>=10?Math.round(v):v>=.1?Math.round(v*10)/10:Math.round(v*100)/100||(b>0?.01:0)).toLocaleString('ru-RU')+'\u00a0МБ';
}
// Строки «что сколько занимает»: жизни по размеру, служебное — одной строкой. lives — [{id, life}] из readLife.
function spaceRows27566(sp,lives){
 const names=new Map(lives.map(x=>[x.id,x.life]));
 const rows=Object.values(sp.lives).filter(x=>x.total>0).sort((a,b)=>b.total-a.total).map(x=>{
  // Жизни не из списка (life-vault-v1) — по своей записи или копии; «не удалось прочитать» — только если правда так.
  let life=names.get(x.id);
  if(!life&&x.id)life=readable275(get27566(LIFE_PREFIX+x.id))||readable275(get27566(LIFE_PREFIX+x.id+'-backup'));
  const who=life?`${life.name} ${life.surname}, ${years(life.age)}`:'Жизнь, которую не удалось прочитать';
  const state=life?(life.dead?'завершена':x.id===s?.saveId?'открыта сейчас':'идёт'):'';
  const parts=x.backup||x.plain?` (сама жизнь ${mb27566(x.main)}, резервная копия ${mb27566(x.backup+x.plain)})`:'';
  return {id:x.id,life,bytes:x.total,text:`${who}${state?' · '+state:''} — ${mb27566(x.total)}${parts}`};
 });
 // Служебные ключи игры (список жизней, отпечатки, отметки) и всё остальное на этом сайте (запомненные вкладки и
 // раскрытые блоки — несколько байт; большое здесь — чужое или будущее, его видно отдельной строкой).
 if(sp.service>=1024)rows.push({id:null,life:null,bytes:sp.service,text:`Список жизней и служебные отметки — ${mb27566(sp.service)}`});
 if(sp.other>=1024)rows.push({id:null,life:null,bytes:sp.other,text:`Другие данные этого сайта — ${mb27566(sp.other)}`});
 return rows;
}
function spaceHead27566(sp){
 return `Место для сохранений в этом браузере почти занято: около ${mb27566(sp.total)} из ${mb27566(sp.quota)}. Когда оно кончится, игра перестанет сохраняться. Место освободится, если удалить ненужную жизнь, — перед этим можно скачать копию всех жизней: из неё жизнь восстанавливается через «Восстановить из файла».`;
}
function spaceListHTML27566(rows){
 return '<ul class="space27566-list">'+rows.map(r=>`<li>${esc(r.text)}</li>`).join('')+'</ul>';
}

// ---------- «Персонажи» ----------
function decorateSpace27566(seen){
 const dialog=$('#modal');
 if(!dialog?.open||dialog.querySelector('.space27566'))return;
 const sp=space27566();
 if(sp.share<warn27566)return;
 const rows=spaceRows27566(sp,seen);
 // 275.67: одна строка, остальное — в свёрнутом «Что сколько занимает».
 const box=`<div class="space27566" role="note"><b>Место почти занято</b>: около ${esc(mb27566(sp.total))} из ${esc(mb27566(sp.quota))}.<details class="space27566-more"><summary>Что сколько занимает</summary><p>${esc(spaceHead27566(sp))}</p>${spaceListHTML27566(rows)}</details></div>`;
 const p=dialog.querySelector(':scope > p');
 if(p)p.insertAdjacentHTML('afterend',box);
 // Размер у каждой жизни — в подписи карточки.
 const bytes=new Map(rows.filter(r=>r.id).map(r=>[r.id,r.bytes]));
 const order=[...seen].sort((a,b)=>String(b.life.savedAt||'').localeCompare(String(a.life.savedAt||'')));
 const cards=[...dialog.querySelectorAll('.life-card21')];
 if(cards.length!==order.length)return;
 cards.forEach((card,k)=>{
  const b=bytes.get(order[k].id),small=card.querySelector('.life-open21 small');
  if(b&&small&&!small.querySelector('.size27566'))small.insertAdjacentHTML('beforeend',`<span class="size27566"> · ${esc(mb27566(b))}</span>`);
 });
}

// ---------- Нет места ----------
function saveTroubleSpace27566(){
 const last=s?savedAtText275(s.savedAt):'';
 const seen=[];
 try{for(const id of vaultIndex().ids){const life=readLife(id);if(life)seen.push({id,life});}}catch{}
 const sp=space27566(),rows=spaceRows27566(sp,seen);
 const others=rows.filter(r=>r.id&&r.id!==s?.saveId);
 show('Не удалось сохранить',
  `В браузере не осталось места для сохранений: занято около ${mb27566(sp.total)}. `+
  (last?`Последнее удачное сохранение — ${last}, оно на месте. `:'Прежнее сохранение на месте. ')+
  'Чтобы не потерять то, что сыграно после него, скачайте копию всех жизней: из неё всё восстанавливается через «Персонажи» → «Восстановить из файла». '+
  (others.length?'Место освободится, если удалить ненужную жизнь — после удаления игра сразу сохранится снова.':'Других жизней, кроме открытой, в браузере нет.'),
  [{label:'Скачать копию всех жизней',fn:()=>exportLives()},
   ...others.map(r=>r.life?{label:`Удалить «${r.life.name} ${r.life.surname}»…`,hint:`${mb27566(r.bytes)} · ${r.life.dead?'жизнь завершена':'жизнь идёт'} · потребуется подтверждение`,fn:()=>requestDelete17(r.id)}
    :{label:'Удалить жизнь, которую не удалось прочитать…',hint:`${mb27566(r.bytes)} · потребуется подтверждение`,fn:()=>deleteUnreadAsk27566(r.id)}),
   {label:'Попробовать сохранить ещё раз',fn:()=>saveManually()},
   {label:'Персонажи',fn:()=>openLives()},
   {label:'Закрыть',fn:()=>{}}]);
 const dialog=$('#modal'),p=dialog?.querySelector(':scope > p');
 if(p&&rows.length)p.insertAdjacentHTML('afterend',`<div class="space27566"><p class="space27566-sub">Что сколько занимает:</p>${spaceListHTML27566(rows)}</div>`);
}

// Запись, которую не прочитать ни основной, ни копией: requestDelete17 её не видит (readLife пуст) — удаляется по id.
function deleteUnreadAsk27566(id){
 show('Удалить нечитаемую запись?',`Эту жизнь не удалось прочитать ни из основной записи, ни из резервной копии: открыть её нельзя. Запись занимает ${mb27566(lifeSize27566(id)*2)}. Удаление освободит место, другие жизни не изменятся. Действие необратимо.`,
  [{label:'Удалить навсегда',fn:()=>deleteUnread27566(id)},{label:'Отмена',fn:()=>saveTrouble275()}]);
}
function deleteUnread27566(id){
 if(!id||s?.saveId===id||readLife(id))return false;
 try{
  const index=vaultIndex();
  if(index.ids.includes(id)){index.ids=index.ids.filter(x=>x!==id);if(index.active===id)index.active=null;localStorage.setItem(ARCHIVE,JSON.stringify(index));}
 }catch{}
 for(const k of [LIFE_PREFIX+id,LIFE_PREFIX+id+'-backup',PLAIN_PREFIX275+id])try{localStorage.removeItem(k);}catch{}
 if(typeof plainCopies275!=='undefined')plainCopies275.delete(id);
 if(typeof forgetWrite275==='function')forgetWrite275(id);
 spaceForget27566(id);
 if(typeof unsavedHere275==='function'&&unsavedHere275()&&trySaveNow275())toast('Место освободилось: игра сохранена.');
 else toast('Нечитаемая запись удалена.');
 return true;
}

function style27566(){
 if(document.getElementById('space27566-style'))return;
 const st=document.createElement('style');
 st.id='space27566-style';
 st.textContent=`.space27566{margin:0 0 14px;padding:10px 12px;border:1px solid var(--line);border-left:3px solid var(--red);border-radius:8px;font-size:14px;line-height:1.4}
.space27566 p{margin:4px 0}
.space27566 .space27566-sub{margin-top:8px;color:var(--muted);font-size:13px}
.space27566 details{margin-top:4px}.space27566 summary{cursor:pointer;color:var(--muted);font-size:13px}
.space27566-list{margin:4px 0 0;padding-left:18px;font-size:13px}
.space27566-list li{margin:2px 0;overflow-wrap:anywhere}
.size27566{white-space:nowrap}`;
 document.head.append(st);
}

// ---------- Подключение после всех скриптов (после обёрток 275 в afterLoad275) ----------
// Без save275.js (старые тесты его вырезают) файлу нечего делать: компактная запись, отпечатки и окно нехватки места — его.
const has275_27566=typeof setWithRoom275==='function'&&typeof fingerprint275==='function'&&typeof unpack275==='function';
function afterLoad27566(){
 if(!has275_27566){space27566Ready=true;return;}
 style27566();
 if(s&&!s.dead)aliveSeen27566.add(s.saveId);
 if(typeof openLives==='function'){
  const openLivesBase27566=openLives;
  openLives=function(...args){
   const seen=[],readLifeBase=readLife;
   readLife=function(id,...rest){const life=readLifeBase.call(this,id,...rest);if(life&&!seen.some(x=>x.id===id))seen.push({id,life});return life;};
   let result;
   try{result=openLivesBase27566.apply(this,args);}
   finally{readLife=readLifeBase;}
   try{decorateSpace27566(seen);}catch(e){console.error(e);}
   return result;
  };
 }
 if(typeof saveTrouble275==='function'){
  const troubleBase27566=saveTrouble275;
  saveTrouble275=function(...args){
   if(status275.issue==='quota')try{return saveTroubleSpace27566();}catch(e){console.error(e);}
   return troubleBase27566.apply(this,args);
  };
 }
 if(typeof deleteLife17==='function'){
  const deleteBase27566=deleteLife17;
  deleteLife17=function(id,...args){
   const ok=deleteBase27566.call(this,id,...args);
   if(ok){
    spaceForget27566(id);
    // Место освободилось — несохранённое открытой жизни записать сразу.
    if(typeof unsavedHere275==='function'&&unsavedHere275()&&trySaveNow275())toast('Место освободилось: игра сохранена.');
   }
   return ok;
  };
 }
 // Уход из завершённой жизни: продолжение за близкого, другая жизнь, новая жизнь, восстановление из файла.
 const after=name=>{
  if(typeof window[name]!=='function')return;
  const base=window[name];
  window[name]=function(...args){
   const result=base.apply(this,args);
   // Внутри продолжения start() создаёт заготовку новой жизни: прежнюю (завершённую) уже можно сжать до одной
   // записи — место под новую жизнь освобождается до её первой записи.
   try{sweep27566();}catch(e){console.error(e);}
   return result;
  };
 };
 for(const name of ['continueAs274','loadCharacter','start','importLives'])after(name);
 // Две вкладки: другая вкладка пересжала основную запись этой жизни (тот же JSON, другая строка) — это не чужая запись.
 // Без этого saves.js решил бы, что жизнь сменила другая вкладка: «Не удалось сохранить» и «Сыгранное не сохранено».
 if(typeof flushSave264==='function'){
  const flushBase27566=flushSave264;
  flushSave264=function(...args){
   try{
    const t=typeof saveTarget264!=='undefined'?saveTarget264:null;
    if(t&&typeof loadedSave!=='undefined'&&loadedSave?.id===t.saveId&&loadedSave.raw!=null){
     const main=get27566(LIFE_PREFIX+t.saveId);
     if(main!=null&&main!==loadedSave.raw&&unpack275(main)===unpack275(loadedSave.raw)){
      loadedSave={id:t.saveId,raw:main};
      if(typeof lastWrite275!=='undefined')lastWrite275.delete(t.saveId);
     }
    }
   }catch{}
   return flushBase27566.apply(this,args);
  };
 }
 // Разбор жизней — после первой отрисовки и по одной жизни за тик (дальше отметки life-space27566 говорят, что
 // жизнь уже проверена).
 setTimeout(()=>sweepSlow27566(()=>{space27566Ready=true;}),600);
}
let space27566Ready=false;
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',afterLoad27566,{once:true});
else afterLoad27566();
