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
// 1. Завершённая жизнь (герой умер — продолжена или нет) хранится одной записью: резервная копия и временная несжатая
//    копия 275 удаляются (`compact27566(id)`), основная запись переписывается тем же форматом, но сжатая сильнее
//    (deflate 9 вместо 3, −17…−20%). Мир не урезается — «Персонажи», итог, «История», древо, люди и «Продолжить за
//    близкого» работают как раньше (это весь обычный экран, а продолжению нужен весь мир). Удаляется
//    только то, без чего жизнь читается: основная запись читаемая и это та же завершённая жизнь; не читается —
//    ничего не трогается (резервная копия тогда единственная). Дальше save275 не пишет таким жизням резервную копию
//    (обёртка writeLife стирает её сразу после записи).
//    Когда: при открытии страницы (все завершённые, в том числе открытая), после «Продолжить за близкого», после
//    открытия другой жизни или начала новой, после восстановления из файла и при нехватке места во время записи.
//    Жизнь, которая завершилась в этой вкладке и сейчас открыта, держит резервную копию, пока вы на ней: в ней
//    версия до смерти («Восстановить предыдущую версию» в «Персонажах»), до перезагрузки страницы или ухода из жизни.
//    Живая жизнь и её резервная копия не трогаются никогда — только кнопкой «Удалить» с подтверждением.
// 2. Учёт места: `space27566()` — размер каждого ключа (знаки × 2 байта, как Safari считает UTF-16), по жизням
//    (основная, резервная, несжатая копия), служебное и прочее; квота — осторожные 5 МБ (`quota27566`), точную браузер
//    не сообщает. От 80% (`warn27566`) — мягкое предупреждение вверху «Персонажей» со списком «что сколько занимает»
//    и размер у каждой жизни.
// 3. Нет места при записи: сначала компактятся завершённые жизни и запись повторяется. Не помогло — окно «Не удалось
//    сохранить» (saveTrouble275) показывает, сколько занимает каждая жизнь, с «Удалить «…»…» (через прежнее
//    подтверждение requestDelete17) и «Скачать копию всех жизней»; после удаления — сразу новая попытка записи.
//
// Отметки — ключ life-space27566 {v, lives: {id: {f — отпечаток основной записи (fingerprint275), d — 1 завершена,
// 0 жива, z — 9, если запись уже пересжата}}}: по нему при открытии страницы жизнь, которую уже проверили и с тех пор не записывали, не разбирается.
// Формат сохранения прежний («deflate-v1:»), старые сборки и офлайн-кэш читают компактную жизнь как обычную без
// резервной копии.

const SPACE27566='life-space27566';
const quota27566=5*1024*1024,warn27566=.8;
// Жизни, которые в этой вкладке записывались живыми: завершилась здесь и открыта — резервную копию держим.
const aliveSeen27566=new Set();

function spaceBook27566(){
 try{const v=JSON.parse(localStorage.getItem(SPACE27566));if(v&&v.v===1&&v.lives&&typeof v.lives==='object')return v;}catch{}
 return {v:1,lives:{}};
}
function spaceMark27566(id,main,dead,z=0){
 const book=spaceBook27566(),f=fingerprint275(main);
 if(f==null){if(!book.lives[id])return;delete book.lives[id];}
 else{
  const now=book.lives[id],rec={f,d:dead?1:0};
  if(z)rec.z=z;
  if(now&&now.f===rec.f&&now.d===rec.d&&(now.z||0)===(rec.z||0))return;
  book.lives[id]=rec;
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
// Сжатие посильнее (deflate уровня 9 вместо 3): тот же формат «deflate-v1:», его читают все сборки с 225. Жизнь больше
// не меняется, поэтому лишние доли секунды на сжатие тратятся один раз. Строка, которая распаковывается ровно в json,
// или null.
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
 // Вкладка помнит, что записала эту жизнь последней: иначе saves.js решит, что запись сменила другая вкладка.
 if(typeof loadedSave!=='undefined'&&loadedSave?.id===id)loadedSave={id,raw:packed};
 const last=typeof lastWrite275!=='undefined'?lastWrite275.get(id):null;
 if(last)last.stored=packed;
 return packed;
}
// Открытая жизнь, которая завершилась в этой вкладке: резервная копия (версия до смерти) пока нужна.
function keepNow27566(id){return !!s&&s.saveId===id&&aliveSeen27566.has(id);}
// true — жизнь завершена и хранится одной записью; false — не тронута (жива, не читается, завершилась здесь и открыта).
function compact27566(id){
 if(!id||keepNow27566(id))return false;
 if(s&&s.saveId===id&&!s.dead)return false;
 const key=LIFE_PREFIX+id,backup=key+'-backup',plain=PLAIN_PREFIX275+id;
 let main=get27566(key);
 if(main==null)return false;
 const known=spaceBook27566().lives[id],fp=fingerprint275(main);
 let dead,z=0,json=null;
 if(known&&known.f===fp){dead=known.d===1;z=known.z||0;}
 else{
  let life=null;
  try{json=unpack275(main);life=JSON.parse(json);}catch{life=null;}
  // Основная не читается: резервная копия может быть единственной целой — ничего не трогать.
  if(!validLife(life)||life.saveId!==undefined&&life.saveId!==id)return false;
  dead=!!life.dead;
  if(!dead){spaceMark27566(id,main,false);return false;}
 }
 if(!dead)return false;
 if(z!==9){
  if(json==null)try{json=unpack275(main);}catch{json=null;}
  main=repack27566(id,main,json);
 }
 spaceMark27566(id,main,true,9);
 for(const k of [backup,plain]){
  if(get27566(k)==null)continue;
  try{localStorage.removeItem(k);}catch{}
 }
 if(typeof plainCopies275!=='undefined')plainCopies275.delete(id);
 if(typeof rememberWrite275==='function'){
  const rec=typeof records275Read==='function'?records275Read().lives[id]:null;
  if(!rec||rec.b!=null||rec.m!==fingerprint275(main))rememberWrite275(id,main,null);
 }
 return true;
}
// Все завершённые жизни из списка и найденные в хранилище. Возвращает, сколько знаков освободилось.
function sweep27566(except=null){
 const ids=new Set();
 try{for(const id of vaultIndex().ids)ids.add(id);}catch{}
 try{for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k?.startsWith(LIFE_PREFIX)&&!k.endsWith('-backup'))ids.add(k.slice(LIFE_PREFIX.length));}}catch{}
 const size=id=>[LIFE_PREFIX+id,LIFE_PREFIX+id+'-backup',PLAIN_PREFIX275+id].reduce((n,k)=>n+(get27566(k)?.length||0),0);
 let freed=0;
 for(const id of ids){
  if(id===except)continue;
  const before=size(id);
  try{compact27566(id);}catch(e){console.error(e);}
  freed+=Math.max(0,before-size(id));
 }
 return freed;
}

// ---------- Запись ----------
if(typeof fingerprint275==='function'){
 const writeLifeBase27566=writeLife;
 writeLife=function(key,raw,previous,backup){
  const id=key.slice(LIFE_PREFIX.length),life=s&&s.saveId===id?s:null;
  if(life&&!life.dead)aliveSeen27566.add(id);
  let stored=writeLifeBase27566.call(this,key,raw,previous,backup);
  try{
   if(life){
    // Живая открытая жизнь пишется дважды за месяц: отметку не обновлять, только снять устаревшую (при открытии
    // страницы её всё равно разберут, если она уже не открыта).
    if(!life.dead){if(spaceBook27566().lives[id])spaceForget27566(id);}
    // Завершённая жизнь, которую держим одной записью: save275 только что снова положил резервную копию — убрать,
    // запись сжать посильнее.
    else if(!keepNow27566(id)){
     const book=spaceBook27566().lives[id];
     if(!(book&&book.z===9&&book.f===fingerprint275(stored)))stored=repack27566(id,stored,raw);
     spaceMark27566(id,stored,true,9);
     if(get27566(backup)!=null)localStorage.removeItem(backup);
     if(typeof rememberWrite275==='function')rememberWrite275(id,stored,null);
    }
   }
  }catch(e){console.error(e);}
  return stored;
 };
}
// Нет места: сначала завершённые жизни (кроме той, что пишется), потом прежние шаги 275.
if(typeof setWithRoom275==='function'){
 const setWithRoomBase27566=setWithRoom275;
 setWithRoom275=function(key,value,id){
  try{return setWithRoomBase27566.call(this,key,value,id);}
  catch(error){
   if(!isQuota275(error))throw error;
   if(!sweep27566(id))throw error;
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
  const life=names.get(x.id);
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
 const box=`<div class="space27566" role="note"><b>Место почти занято</b><p>${esc(spaceHead27566(sp))}</p><p class="space27566-sub">Что сколько занимает:</p>${spaceListHTML27566(rows)}</div>`;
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
 const others=rows.filter(r=>r.id&&r.life&&r.id!==s?.saveId);
 show('Не удалось сохранить',
  `В браузере не осталось места для сохранений: занято около ${mb27566(sp.total)}. `+
  (last?`Последнее удачное сохранение — ${last}, оно на месте. `:'Прежнее сохранение на месте. ')+
  'Чтобы не потерять то, что сыграно после него, скачайте копию всех жизней: из неё всё восстанавливается через «Персонажи» → «Восстановить из файла». '+
  (others.length?'Место освободится, если удалить ненужную жизнь — после удаления игра сразу сохранится снова.':'Других жизней, кроме открытой, в браузере нет.'),
  [{label:'Скачать копию всех жизней',fn:()=>exportLives()},
   ...others.map(r=>({label:`Удалить «${r.life.name} ${r.life.surname}»…`,hint:`${mb27566(r.bytes)} · ${r.life.dead?'жизнь завершена':'жизнь идёт'} · потребуется подтверждение`,fn:()=>requestDelete17(r.id)})),
   {label:'Попробовать сохранить ещё раз',fn:()=>saveManually()},
   {label:'Персонажи',fn:()=>openLives()},
   {label:'Закрыть',fn:()=>{}}]);
 const dialog=$('#modal'),p=dialog?.querySelector(':scope > p');
 if(p&&rows.length)p.insertAdjacentHTML('afterend',`<div class="space27566"><p class="space27566-sub">Что сколько занимает:</p>${spaceListHTML27566(rows)}</div>`);
}

function style27566(){
 if(document.getElementById('space27566-style'))return;
 const st=document.createElement('style');
 st.id='space27566-style';
 st.textContent=`.space27566{margin:0 0 14px;padding:10px 12px;border:1px solid var(--line);border-left:3px solid var(--red);border-radius:8px;font-size:14px;line-height:1.4}
.space27566 p{margin:4px 0}
.space27566 .space27566-sub{margin-top:8px;color:var(--muted);font-size:13px}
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
 // Разбор завершённых жизней — после первой отрисовки, чтобы не задерживать открытие страницы (один раз: дальше
 // отметки life-space27566 говорят, что жизнь уже проверена).
 setTimeout(()=>{try{sweep27566();}catch(e){console.error(e);}space27566Ready=true;},600);
}
let space27566Ready=false;
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',afterLoad27566,{once:true});
else afterLoad27566();
