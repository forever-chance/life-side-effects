'use strict';
// 275.74 «Сохранения: импорт и ранние копии». Тексты и числа — fixes27574-data.js. Тест — tools/verify27574_saves.js.
//
// 1. Импорт («Восстановить из файла» → `pickSaveFile`): перед записью — окно «Что в файле» (`importMenu27574`): жизни
//    файла (имя, страна, возраст, жива/завершена, дата игры), какие уже есть у вас, сколько места нужно и сколько
//    свободно. Та же жизнь узнаётся по saveId, по «личности» (зерно портрета, имя, фамилия, год рождения, пол — копии,
//    импортированные прежними сборками, получили новый id) и по содержимому: то же — пропуск; у вас новее — пропуск;
//    в файле новее — замена, а ваша версия остаётся ранней копией. Новая жизнь получает id из файла, если он свободен
//    (повторный импорт того же файла её узнаёт). `importLives(data)` (программный путь: тесты, перенос 304) — прежний:
//    всегда отдельные копии с новыми id.
// 2. Ранние копии: кроме резервной копии прошлого месяца (275) — копия на начало каждого игрового года
//    (`life-point27574-<id>@y…`, значение — запись того же формата «deflate-v1:», что и сама жизнь): последние
//    points27574Cfg.recent лет подряд и старше — не больше old копий, по одной на every лет. В «Персонажах» у жизни —
//    «Вернуть более раннюю копию» (список: месяц и год игры, возраст), возврат — с подтверждением, нынешняя версия
//    остаётся копией «перед возвратом» (`…@r…`, их restored). Мета — в ключе (тик, год, месяц, возраст, время записи):
//    список читается без распаковки. Место (275.66): точка ложится, только если занято не больше lsShare/idbShare;
//    при нехватке точки уходят первыми — до резервных копий завершённых жизней; у продолженной за близкого жизни
//    (274) точек нет; при удалении жизни — тоже удаляются, «осиротевшие» убираются после открытия страницы.
//    Ключи — в STORE304 (IndexedDB; storage304-boot.js, «275.74»), в аварийную копию и копию при уходе (localStorage)
//    не идут. Прежняя сборка ключи не видит (getItem для неизвестного ей префикса идёт в localStorage).
// 3. Копия всех жизней (`exportLives`, iPhone — `copyText304`): номер сборки (наибольший ?v= скриптов страницы),
//    оглавление (имя, страна, возраст, год, месяц, жива ли, размер, отпечаток fingerprint275 каждой жизни),
//    контрольная сумма оглавления; жизнь — строкой JSON на своей строке файла; самопроверка до скачивания. Формат —
//    прежний {format, version:1, lives} (читается прежними сборками). Импорт сверяет суммы и честно говорит, если файл
//    обрезан или повреждён; читаемые жизни из обрезанного файла спасаются (`salvage27574`).
// 4. «Персонажи»: записи жизней без строки в списке — «Найдены жизни вне списка» → «Вернуть в список»; строки списка
//    без сохранения — «Убрать из списка». Только чтение при показе, пишет кнопка.
// Случайные числа игры не тратятся, отрисовка не пишет.

const POINT27574='life-point27574-';
const has275_27574=typeof fingerprint275==='function'&&typeof unpack275==='function'&&typeof readable275==='function'&&typeof packChecked275==='function';
function get27574(k){try{return localStorage.getItem(k);}catch{return null;}}
function del27574(k){try{localStorage.removeItem(k);return true;}catch{return false;}}
function idb27574(){return typeof store304!=='undefined'&&store304.mode==='idb';}
function bytes27574(k,v){return typeof bytes27566==='function'?bytes27566(k,v):2*(String(k).length+(v==null?0:String(v).length));}
function mb27574(b){return typeof mb27566==='function'?mb27566(b):(Math.round(b/104857.6)/10).toLocaleString('ru-RU')+'\u00a0МБ';}
function monthYear27574(life){return typeof monthYear275==='function'?monthYear275(life):String(life?.year||'');}
function cap27574(t){t=String(t||'');return t.charAt(0).toUpperCase()+t.slice(1);}
function when27574(at){return typeof savedAtText275==='function'?savedAtText275(at):'';}

// ---------- Ранние копии: ключи ----------
// Ключ: life-point27574-<id>@<вид><тик>.<год>.<месяц>.<возраст>.<время записи, мс base36>; вид y — начало года, r — перед
// возвратом или заменой.
function pointKey27574(id,kind,life){
 const at=Date.parse(life?.savedAt||'');
 return `${POINT27574}${id}@${kind}${Math.max(0,Math.floor(+life?.clock?.ticks||0))}.${Math.floor(+life?.year||0)}.${Math.floor(+(life?.clock?.month??0))}.${Math.floor(+life?.age||0)}.${(Number.isFinite(at)?at:0).toString(36)}`;
}
function pointParse27574(k){
 if(typeof k!=='string'||!k.startsWith(POINT27574))return null;
 const rest=k.slice(POINT27574.length),at=rest.lastIndexOf('@');
 if(at<1)return null;
 const kind=rest[at+1],n=rest.slice(at+2).split('.');
 if(kind!=='y'&&kind!=='r'||n.length<5)return null;
 const ms=parseInt(n[4],36);
 return {key:k,id:rest.slice(0,at),kind,t:+n[0],y:+n[1],m:+n[2],age:+n[3],savedAt:ms?new Date(ms).toISOString():null};
}
// Все ранние копии: id жизни → [точки], новые первыми.
function allPoints27574(){
 const out=new Map();
 try{
  for(let i=0;i<localStorage.length;i++){
   const p=pointParse27574(localStorage.key(i));
   if(!p)continue;
   if(!out.has(p.id))out.set(p.id,[]);
   out.get(p.id).push(p);
  }
 }catch{}
 for(const list of out.values())list.sort((a,b)=>b.t-a.t||(a.kind===b.kind?0:a.kind==='r'?-1:1));
 return out;
}
function points27574(id){return allPoints27574().get(id)||[];}
function pointBytes27574(p){return bytes27574(p.key,get27574(p.key));}
// Запись может идти: база не в аварийном режиме (иначе точки пошли бы в маленький localStorage).
function pointsOk27574(){return typeof store304==='undefined'||!(store304.failing||store304.mirror);}

// ---------- Ранние копии: место ----------
function spaceNow27574(){try{return typeof space27566==='function'?space27566():null;}catch{return null;}}
// Освободить место под новую точку жизни id за счёт её же старых точек. true — точка поместится.
function room27574(id,bytes){
 const sp=spaceNow27574();
 if(!sp||!(sp.quota>0)||!Number.isFinite(sp.quota))return true;
 const limit=(typeof store304!=='undefined'&&store304.mode==='idb'?points27574Cfg.idbShare:points27574Cfg.lsShare)*sp.quota;
 let over=sp.total+bytes-limit;
 if(over<=0)return true;
 const own=points27574(id).filter(p=>p.kind==='y').sort((a,b)=>a.y-b.y||a.t-b.t);
 // Освобождать имеет смысл, только если хватит: иначе старые точки ушли бы зря.
 const can=own.reduce((n,p)=>n+pointBytes27574(p),0);
 if(can<over)return false;
 for(const p of own){if(over<=0)break;const b=pointBytes27574(p);if(del27574(p.key))over-=b;}
 return over<=0;
}
// Нехватка места: точки уходят первыми (завершённые жизни, потом старые годы; открытая жизнь — последней), пока занято
// не меньше target доли квоты; target < 0 — все. Возвращает, сколько освободилось.
function trimPoints27574(target){
 const all=[...allPoints27574().values()].flat();
 if(!all.length)return 0;
 const sp=spaceNow27574();
 if(target>=0&&(!sp||!(sp.quota>0)||!Number.isFinite(sp.quota)))return 0;
 const book=typeof spaceBook27566==='function'?spaceBook27566().lives:{};
 const rank=p=>(s&&s.saveId===p.id?2:book[p.id]?.d?0:1);
 all.sort((a,b)=>rank(a)-rank(b)||a.y-b.y||a.t-b.t);
 let total=sp?sp.total:0,freed=0;
 for(const p of all){
  if(target>=0&&total<target*sp.quota)break;
  const b=pointBytes27574(p);
  if(del27574(p.key)){total-=b;freed+=b;}
 }
 return freed;
}
function dropPoints27574(id){for(const p of points27574(id))del27574(p.key);}

// ---------- Ранние копии: запись ----------
// Год жизни, для которого точка уже есть (память вкладки: не перебирать ключи на каждой записи).
const pointYear27574=new Map();
// Прореживание: последние recent лет подряд, старше — не больше old, по одной на every лет; «перед возвратом» — restored.
function thin27574(id){
 const C=points27574Cfg,list=points27574(id);
 const ys=list.filter(p=>p.kind==='y').sort((a,b)=>b.y-a.y||b.t-a.t),keep=new Set();
 const seen=new Set();
 const uniq=ys.filter(p=>{if(seen.has(p.y))return false;seen.add(p.y);return true;});
 const recent=uniq.slice(0,C.recent);
 for(const p of recent)keep.add(p.key);
 // Старше — по одной на «пятилетку» (год // every), самая ранняя в ней: выбор не меняется, когда приходят новые годы.
 const first=new Map();
 for(const p of uniq.slice(C.recent)){const b=Math.floor(p.y/C.every);if(!first.has(b)||first.get(b).y>p.y)first.set(b,p);}
 for(const p of [...first.values()].sort((a,b)=>b.y-a.y).slice(0,C.old))keep.add(p.key);
 for(const p of list.filter(p=>p.kind==='r').slice(0,C.restored))keep.add(p.key);
 for(const p of list)if(!keep.has(p.key))del27574(p.key);
}
// Отдельной задачей: в базе — своей транзакцией (не утяжеляет запись жизни), в localStorage — после неё.
function pointMaybe27574(id,stored,life){
 const y=Math.floor(+life.year);
 if(!Number.isFinite(y)||pointYear27574.get(id)===y)return;
 pointYear27574.set(id,y);
 if(points27574(id).some(p=>p.kind==='y'&&p.y===y))return;
 const key=pointKey27574(id,'y',life);
 setTimeout(()=>{
  try{
   if(!pointsOk27574()||get27574(LIFE_PREFIX+id)==null)return;
   if(points27574(id).some(p=>p.kind==='y'&&p.y===y))return;
   if(!room27574(id,bytes27574(key,stored)))return;
   try{localStorage.setItem(key,stored);}catch{return;}
   thin27574(id);
  }catch(e){console.error(e);}
 },0);
}
// Версия перед возвратом или заменой: сразу, в той же задаче. false — не поместилась (версия всё равно уходит в
// резервную копию 275).
function pointBefore27574(id,raw){
 const life=readable275(raw);
 if(!life)return false;
 const key=pointKey27574(id,'r',life);
 if(get27574(key)===raw)return true;
 if(!pointsOk27574())return false;
 try{localStorage.setItem(key,raw);}catch{return false;}
 thin27574(id);
 return true;
}

if(has275_27574&&typeof writeLife==='function'){
 const writeBase27574=writeLife;
 writeLife=function(key,raw,previous,backup){
  const stored=writeBase27574.call(this,key,raw,previous,backup);
  try{
   const id=String(key).slice(LIFE_PREFIX.length);
   if(s&&s.saveId===id&&!s.dead&&typeof stored==='string'&&stored.startsWith(PACKED_LIFE))pointMaybe27574(id,stored,s);
  }catch(e){console.error(e);}
  return stored;
 };
}
// Нехватка места при записи: сперва ранние копии всех жизней, потом прежние шаги 275 и 275.66.
if(has275_27574&&typeof setWithRoom275==='function'){
 const roomBase27574=setWithRoom275;
 setWithRoom275=function(key,value,id){
  try{return roomBase27574.call(this,key,value,id);}
  catch(error){
   if(!isQuota275(error)||!trimPoints27574(-1))throw error;
   return roomBase27574.call(this,key,value,id);
  }
 };
}
if(typeof sweep27566==='function'){
 const sweepBase27574=sweep27566;
 sweep27566=function(except=null,pressure){
  const hard=arguments.length>1&&pressure===true;
  if(arguments.length<2)pressure=typeof pressure27566==='function'?pressure27566():false;
  let freed=0;
  if(pressure)try{freed=trimPoints27574(hard?-1:points27574Cfg.dropTo);}catch(e){console.error(e);}
  return freed+sweepBase27574.call(this,except,hard||!!pressure&&(!freed||pressure27566()));
 };
}
if(typeof compact27566==='function'){
 const compactBase27574=compact27566;
 compact27566=function(id,pressure=false){
  if(pressure)try{if(trimPoints27574(points27574Cfg.dropTo))pressure=pressure27566();}catch(e){console.error(e);}
  const r=compactBase27574.call(this,id,pressure);
  // Продолжена за близкого: её мир живёт в продолжении, ранние копии не нужны (как резервная копия 275.66).
  try{if(r&&typeof spaceBook27566==='function'&&spaceBook27566().lives[id]?.c===1)dropPoints27574(id);}catch(e){console.error(e);}
  return r;
 };
}
// Учёт места: точки — в строке своей жизни («ранние копии»), не в «Других данных этого сайта».
if(typeof space27566==='function'){
 const spaceBase27574=space27566;
 space27566=function(...args){
  const sp=spaceBase27574.apply(this,args);
  try{
   let moved=0;
   for(const [id,list] of allPoints27574()){
    const x=sp.lives[id]||(sp.lives[id]={id,main:0,backup:0,plain:0,total:0});
    const b=list.reduce((n,p)=>n+pointBytes27574(p),0);
    x.points=(x.points||0)+b;x.total=(x.total||0)+b;moved+=b;
   }
   sp.other=Math.max(0,sp.other-moved);
  }catch(e){console.error(e);}
  return sp;
 };
}
if(typeof spaceRows27566==='function'){
 const rowsBase27574=spaceRows27566;
 spaceRows27566=function(sp,lives){
  const rows=rowsBase27574.call(this,sp,lives);
  for(const r of rows){
   const x=r.id?sp.lives[r.id]:null;
   if(!x||!x.points)continue;
   const parts=[`сама жизнь ${mb27574(x.main)}`];
   if(x.backup||x.plain)parts.push(`резервная копия ${mb27574(x.backup+x.plain)}`);
   parts.push(`ранние копии ${mb27574(x.points)}`);
   r.text=r.text.replace(/ \(сама жизнь [^)]*\)$/,'')+` (${parts.join(', ')})`;
  }
  return rows;
 };
}

// ---------- «Вернуть более раннюю копию» ----------
let pointsIds27574=[];
function pointsMenu27574(k){
 const id=pointsIds27574[k];
 if(!id)return;
 const main=get27574(LIFE_PREFIX+id),life=readable275(main)||readLife(id);
 const list=points27574(id);
 if(!life||!list.length){openLives();return;}
 const T=saves27574T;
 show(T.pointsTitle,T.pointsText(`${life.name} ${life.surname}`,lifeLine275(life)),[
  ...list.map(p=>({label:T.pointLabel(cap27574(monthYear27574({year:p.y,clock:{month:p.m}})),years(p.age)),hint:[p.kind==='r'?T.pointBefore:T.pointYear,p.savedAt&&when27574(p.savedAt)?T.pointSaved(when27574(p.savedAt)):''].filter(Boolean).join(' · '),fn:()=>pointAsk27574(id,p.key,k)})),
  {label:T.pointsBack,fn:()=>openLives()}]);
}
function pointAsk27574(id,key,k,agreed=false){
 const T=saves27574T;
 if(!agreed&&s?.saveId===id&&typeof unsavedHere275==='function'&&unsavedHere275()&&!trySaveNow275()){
  unsavedAsk275(T.unsavedWhat,T.unsavedGo,()=>pointAsk27574(id,key,k,true),()=>openLives());
  return;
 }
 const raw=get27574(key),then=readable275(raw);
 if(raw==null){toast(T.pointGone);openLives();return;}
 if(!then){toast(T.pointBad);openLives();return;}
 const main=get27574(LIFE_PREFIX+id),now=readable275(main);
 if(now?.dead&&now.continued274){show(T.askTitle,T.pointContinued,[{label:T.pointsBack,fn:()=>openLives()}]);return;}
 const alive=now?.dead&&!then.dead?T.askAlive(then.name,then.gender==='f'):'';
 show(T.askTitle,T.askText(`${then.name} ${then.surname}`,now?lifeLine275(now):T.mainBad,lifeLine275(then),now?monthYear27574(now):'',monthYear27574(then),alive),
  [{label:T.askGo(monthYear27574(then)),fn:()=>pointRestore27574(id,key,main,!!now)},
   {label:T.askCancel,fn:()=>pointsMenu27574(k)}]);
}
// Нынешняя версия — копией «перед возвратом», дальше — как «Восстановить предыдущую версию» 275 (резервная копия ←
// нынешняя, основная ← ранняя копия; открытая жизнь открывается заново).
function pointRestore27574(id,key,mainSeen,mainSeenOk){
 const T=saves27574T,raw=get27574(key),then=readable275(raw);
 if(!then||then.saveId!==undefined&&then.saveId!==id){toast(T.pointBad);openLives();return;}
 const main=get27574(LIFE_PREFIX+id);
 if(main!=null&&main!==raw&&(main===mainSeen?mainSeenOk:!!readable275(main)))pointBefore27574(id,main);
 pointYear27574.delete(id);
 restoreBackup275(id,raw,mainSeen,mainSeenOk);
}

// ---------- Копия всех жизней ----------
// Номер сборки: наибольший ?v= среди скриптов страницы (275.74, 317.8 …).
function build27574(){
 let best=null,bestN=[];
 try{
  for(const el of document.querySelectorAll('script[src]')){
   const m=/[?&]v=(\d+(?:\.\d+)*)/.exec(el.getAttribute('src')||'');
   if(!m)continue;
   const n=m[1].split('.').map(Number);
   let cmp=0;
   for(let i=0;i<Math.max(n.length,bestN.length)&&!cmp;i++)cmp=(n[i]||0)-(bestN[i]||0);
   if(!best||cmp>0){best=m[1];bestN=n;}
  }
 }catch{}
 return best;
}
// Контрольная сумма оглавления — по всему оглавлению (имена, размеры, отпечатки жизней).
function tocSum27574(toc){return fingerprint275(JSON.stringify(toc));}
// Текст копии: прежний формат с оглавлением и суммой; жизнь — одной строкой JSON (обрезанный файл спасается по ним).
function exportText27574(){
 if(typeof flushSave264==='function')flushSave264();
 save();
 if(typeof flushSave264==='function')flushSave264();
 const index=vaultIndex();
 const lives=index.ids.map(id=>s?.saveId===id?s:readLife(id)).filter(Boolean);
 if(s&&!lives.includes(s)&&validLife(s))lives.push(s);
 const jsons=lives.map(l=>JSON.stringify(l));
 const toc=lives.map((l,i)=>({n:i+1,id:l.saveId??null,name:l.name,surname:l.surname,country:l.country,age:l.age,year:l.year,month:l.clock?.month??null,dead:!!l.dead,size:jsons[i].length,sum:fingerprint275(jsons[i])}));
 const head={format:'life-side-effects',version:1,build:build27574(),exportedAt:new Date().toISOString(),count:lives.length};
 const text='{\n'+Object.entries(head).map(([k,v])=>JSON.stringify(k)+':'+JSON.stringify(v)).join(',\n')+
  ',\n"toc":[\n'+toc.map(x=>JSON.stringify(x)).join(',\n')+'\n],\n"sum":'+JSON.stringify(tocSum27574(toc))+
  ',\n"lives":[\n'+jsons.join(',\n')+'\n]\n}\n';
 // Самопроверка: файл читается обратно, суммы сходятся.
 let ok=false;
 try{const back=JSON.parse(text);ok=back.lives.length===toc.length&&back.lives.every((l,i)=>fingerprint275(JSON.stringify(l))===toc[i].sum)&&back.sum===tocSum27574(back.toc);}catch{ok=false;}
 return {n:lives.length,text,ok,toc};
}
function exportName27574(){
 const d=new Date(),p=n=>String(n).padStart(2,'0');
 return `life-side-effects-backup-${d.getFullYear()}-${p(d.getMonth()+1)}-${p(d.getDate())}.json`;
}
if(has275_27574){
 exportLives=function(){
  const copy=exportText27574();
  if(!copy.ok){console.warn('275.74: копия не прошла самопроверку');toast(saves27574T.exportCheckFail);}
  const blob=new Blob([copy.text],{type:'application/json'}),url=URL.createObjectURL(blob),a=document.createElement('a');
  a.href=url;a.download=exportName27574();document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
 };
}

// ---------- Чтение файла ----------
// Массив JSON с позиции i (сразу после «[»): элементы, которые читаются целиком; обрыв — конец.
function scanArray27574(text,i){
 const out=[],n=text.length;
 let cut=false;
 for(;;){
  while(i<n){const c=text.charCodeAt(i);if(c===32||c===10||c===13||c===9||c===44)i++;else break;}
  if(i>=n){cut=true;break;}
  const c=text[i];
  if(c===']')break;
  let end=-1;
  if(c==='{'||c==='['){
   let depth=0,str=false;
   for(let j=i;j<n;j++){
    const ch=text.charCodeAt(j);
    if(str){if(ch===92)j++;else if(ch===34)str=false;continue;}
    if(ch===34)str=true;
    else if(ch===123||ch===91)depth++;
    else if(ch===125||ch===93){if(--depth===0){end=j+1;break;}}
   }
  }else if(c==='"'){
   for(let j=i+1;j<n;j++){const ch=text.charCodeAt(j);if(ch===92)j++;else if(ch===34){end=j+1;break;}}
  }else{
   const m=/^[^,\]\s]+/.exec(text.slice(i,i+40));
   end=m?i+m[0].length:-1;
   if(end>=n)end=-1;
  }
  if(end<0){cut=true;break;}
  try{out.push(JSON.parse(text.slice(i,end)));}catch{out.push(undefined);}
  i=end;
 }
 return {items:out,cut};
}
// Обрезанный или повреждённый файл копии: что читается — оглавление, жизни, номер сборки.
function salvage27574(text){
 const str=re=>{const m=re.exec(text.slice(0,4096));if(!m)return undefined;try{return JSON.parse(m[1]);}catch{return undefined;}};
 const lm=/"lives"\s*:\s*\[/.exec(text);
 if(!lm)return null;
 const head=text.slice(0,lm.index),tm=/"toc"\s*:\s*\[/.exec(head);
 const toc=tm?scanArray27574(text,tm.index+tm[0].length):null;
 const sm=/"sum"\s*:\s*("[^"\\]*")/.exec(head);
 const lives=scanArray27574(text,lm.index+lm[0].length);
 return {format:'life-side-effects',version:1,build:str(/"build"\s*:\s*("(?:[^"\\]|\\.)*")/),exportedAt:str(/"exportedAt"\s*:\s*("(?:[^"\\]|\\.)*")/),
  toc:toc&&!toc.cut?toc.items:toc?toc.items:undefined,sum:sm?JSON.parse(sm[1]):undefined,lives:lives.items,salvaged27574:true,cut:lives.cut};
}
// Разбор текста файла в {meta, items}. items: {life|null, raw — элемент как в файле, sum — ожидаемый отпечаток}.
function fileRead27574(text){
 text=String(text||'').trim();
 let data=null,salvaged=false;
 if(text.startsWith(PACKED_LIFE))data=text;
 else{
  try{data=JSON.parse(text);}
  catch{data=salvage27574(text);salvaged=true;}
 }
 if(data==null)return null;
 data=lifeFrom275(data);
 let elements=null,meta={};
 if(Array.isArray(data))elements=data;
 else if(data?.format==='life-side-effects'&&Array.isArray(data.lives)){elements=data.lives;meta=data;}
 else if(validLife(data))elements=[data];
 if(!elements)return null;
 const toc=Array.isArray(meta.toc)?meta.toc.filter(x=>x&&typeof x==='object'):null;
 const tocOk=!!toc&&typeof meta.sum==='string'&&toc.length===meta.toc.length&&tocSum27574(toc)===meta.sum;
 const items=elements.map((el,i)=>{
  const life=lifeFrom275(el),ok=validLife(life);
  let sumOk=null;
  if(ok&&tocOk&&typeof el==='object'&&toc[i]?.sum)sumOk=fingerprint275(JSON.stringify(el))===toc[i].sum;
  return {i,life:ok?life:null,sumOk};
 });
 return {items,meta:{build:typeof meta.build==='string'?meta.build:null,exportedAt:meta.exportedAt||null,toc:toc||null,tocOk,hasToc:!!toc,salvaged,cut:salvaged||(tocOk&&toc.length>items.length)}};
}

// ---------- Что уже есть ----------
function identity27574(l){return l&&l.visualSeed33!=null&&l.birthYear!=null?[l.visualSeed33,l.name,l.surname,l.birthYear,l.gender].join('|'):null;}
// Содержимое жизни без id, времени записи и флагов часов (их сбрасывает открытие).
function cmpJson27574(life){
 const clock=life.clock;
 return JSON.stringify(life,function(k,v){
  if(this===life&&(k==='savedAt'||k==='saveId'))return undefined;
  if(clock&&this===clock&&(k==='running'||k==='resumeAfterChoice'||k==='choiceActive'))return undefined;
  return v;
 });
}
function existing27574(){
 const ids=new Set();
 try{for(const id of vaultIndex().ids)ids.add(id);}catch{}
 try{for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k?.startsWith(LIFE_PREFIX))ids.add(k.endsWith('-backup')?k.slice(LIFE_PREFIX.length,-7):k.slice(LIFE_PREFIX.length));}}catch{}
 const out=[];
 for(const id of ids){
  const life=s&&s.saveId===id?s:readLife(id);
  if(life)out.push({id,life,who:identity27574(life),fp:fingerprint275(cmpJson27574(life))});
 }
 return {ids,lives:out};
}
// Новее: больше прожито (тик), при равном — позже записана.
function newer27574(a,b){
 const ta=+a.clock?.ticks,tb=+b.clock?.ticks;
 if(Number.isFinite(ta)&&Number.isFinite(tb)&&ta!==tb)return ta>tb;
 return String(a.savedAt||'')>String(b.savedAt||'');
}
const id27574=/^[A-Za-z0-9_-]{1,80}$/;
// План импорта: что с каждой жизнью файла, под каким id, сколько займёт.
function plan27574(file){
 const have=existing27574(),byId=new Map(have.lives.map(x=>[x.id,x])),used=new Set(have.ids),taken=new Set(),seenFile=new Set();
 const items=[];
 for(const it of file.items){
  const x={i:it.i,life:it.life,status:'bad',sum:it.sumOk};
  items.push(x);
  if(!it.life)continue;
  if(it.sumOk===false){x.status='sum';continue;}
  const life=it.life,fp=fingerprint275(cmpJson27574(life)),who=identity27574(life);
  // Та же жизнь в файле второй раз (тот же id, то же содержимое или та же «личность») — повтор.
  if(seenFile.has('f'+fp)||typeof life.saveId==='string'&&seenFile.has('i'+life.saveId)||who&&seenFile.has('w'+who)){x.status='dup';continue;}
  seenFile.add('f'+fp);if(typeof life.saveId==='string')seenFile.add('i'+life.saveId);if(who)seenFile.add('w'+who);
  let match=typeof life.saveId==='string'?byId.get(life.saveId):null;
  if(!match)match=have.lives.find(h=>h.fp===fp)||(who?have.lives.find(h=>h.who===who):null)||null;
  if(match&&taken.has(match.id)){x.status='dup';continue;}
  if(match){
   x.match=match;taken.add(match.id);
   if(match.fp===fp)x.status='same';
   else if(newer27574(life,match.life)){
    x.status=s&&s.saveId===match.id&&typeof unsavedHere275==='function'&&unsavedHere275()?'open':'newer';
    x.id=match.id;
   }else x.status='older';
  }else{
   x.status='new';
   x.id=typeof life.saveId==='string'&&id27574.test(life.saveId)&&!used.has(life.saveId)?life.saveId:charId();
   used.add(x.id);taken.add(x.id);
  }
  if(x.status==='new'||x.status==='newer'){
   const copy={...life,saveId:x.id};
   if(life.clock)copy.clock={...life.clock,running:false,resumeAfterChoice:false,choiceActive:false};
   const raw=JSON.stringify(copy);
   x.stored=packChecked275(raw)||raw;
   const key=LIFE_PREFIX+x.id;
   x.bytes=x.status==='new'?2*bytes27574(key,x.stored):bytes27574(key,x.stored)+bytes27574(key,get27574(key));
  }
 }
 return items;
}

// ---------- Окно «Что в файле» ----------
function lifeRow27574(life){
 const c=countries[life.country]?.name||'';
 return [`${life.name} ${life.surname}`,c,years(life.age),life.dead?saves27574T.lineDead:saves27574T.lineAlive,monthYear27574(life)].filter(Boolean).join(' · ');
}
function mark27574(x){
 const T=saves27574T;
 return {new:T.markNew,same:T.markSame,older:T.markOlder,newer:T.markNewer,open:T.markOpenUnsaved,dup:T.markDup,bad:T.markBad,sum:T.markSum}[x.status]||'';
}
function importMenu27574(file,plan,free){
 const T=saves27574T,n=file.items.length;
 const adds=plan.filter(x=>x.status==='new'),reps=plan.filter(x=>x.status==='newer');
 const need=[...adds,...reps].reduce((a,x)=>a+x.bytes,0);
 const at=file.meta.exportedAt?when27574(file.meta.exportedAt):'';
 const parts=[T.fileHead(`${n} ${livesWord275(n)}`,file.meta.build,at)];
 if(file.meta.cut){
  const got=plan.filter(x=>x.life).length;
  parts.push(file.meta.toc&&file.meta.toc.length>got?T.fileCut(`${file.meta.toc.length} ${livesWord275(file.meta.toc.length)}`,`${got} ${livesWord275(got)}`):T.fileCutNoToc(`${got} ${livesWord275(got)}`));
 }else if(file.meta.hasToc&&!file.meta.tocOk)parts.push(T.fileTocBad);
 else if(!file.meta.hasToc)parts.push(T.fileOld);
 if(adds.length+reps.length){
  const f=free==null?null:mb27574(Math.max(0,free));
  parts.push(free!=null&&need>free?T.needShort(mb27574(need),f):T.need(mb27574(need),f));
 }else parts.push(T.nothing);
 const total=adds.length+reps.length;
 show(T.importTitle,parts.join(' '),[
  total?{label:T.go(total),hint:T.goHint(adds.length,reps.length),fn:()=>importRun27574(plan,true)}:{label:T.goNone,hint:T.goNoneHint,disabled:true,fn:()=>{}},
  ...(reps.length&&adds.length?[{label:T.goKeep(adds.length),hint:T.goKeepHint,fn:()=>importRun27574(plan,false)}]:[]),
  {label:T.cancel,fn:()=>{}}]);
 try{
  const dialog=$('#modal'),p=dialog?.querySelector(':scope > p');
  if(p)p.insertAdjacentHTML('afterend','<ul class="import27574-list">'+plan.map(x=>{
   const name=x.life?lifeRow27574(x.life):T.lifeN(x.i+1);
   return `<li class="import27574-${x.status}">${esc(name)} — <span class="import27574-mark">${esc(mark27574(x))}</span></li>`;
  }).join('')+'</ul>');
 }catch(e){console.error(e);}
}
// Запись: новые — основная и резервная копия (одна и та же); замена — нынешняя версия ранней копией и резервной,
// основная — версия из файла. Не прошло — всё возвращается как было.
function importRun27574(plan,replace){
 const T=saves27574T,index=vaultIndex();
 // Отпечатки 275 — тоже вернуть, если запись не пройдёт.
 const touched=[[RECORD275,get27574(RECORD275)]];
 let added=0,replaced=0,reopen=null;
 const set=(k,v,id)=>{touched.push([k,get27574(k)]);setWithRoom275(k,v,id);};
 try{
  for(const x of plan){
   if(x.status==='new'){
    const key=LIFE_PREFIX+x.id;
    set(key,x.stored,x.id);
    try{set(key+'-backup',x.stored,x.id);}catch(e){if(!isQuota275(e))throw e;}
    rememberWrite275(x.id,x.stored,get27574(key+'-backup'));
    if(!index.ids.includes(x.id))index.ids.push(x.id);
    added++;
   }else if(x.status==='newer'&&replace){
    const key=LIFE_PREFIX+x.id,main=get27574(key);
    if(main!=null&&readable275(main))pointBefore27574(x.id,main);
    if(main!=null)try{set(key+'-backup',main,x.id);}catch(e){if(!isQuota275(e))throw e;}
    set(key,x.stored,x.id);
    rememberWrite275(x.id,x.stored,get27574(key+'-backup'));
    if(typeof lastWrite275!=='undefined')lastWrite275.delete(x.id);
    pointYear27574.delete(x.id);
    if(!index.ids.includes(x.id))index.ids.push(x.id);
    if(s&&s.saveId===x.id)reopen=x.id;
    replaced++;
   }
  }
  if(added||replaced)localStorage.setItem(ARCHIVE,JSON.stringify(index));
 }catch(error){
  for(const [k,v] of touched.reverse())try{if(v==null)localStorage.removeItem(k);else localStorage.setItem(k,v);}catch{}
  toast(isQuota275(error)?T.failQuota:T.failOther);
  return false;
 }
 const skipped=plan.length-added-replaced;
 if(reopen){
  if(typeof saveTarget264!=='undefined'&&saveTarget264?.saveId===reopen){clearTimeout(saveTimer264);saveTimer264=null;saveTarget264=null;}
  s=null;loadCharacter(reopen);
  try{skipReceipt275=true;queueMicrotask(()=>{skipReceipt275=false;});}catch{}
 }
 try{if(typeof sweep27566==='function')sweep27566();}catch(e){console.error(e);}
 toast(T.done(added,replaced,skipped));
 openLives();
 return true;
}
// Сколько свободно: база — по estimate(), localStorage — от осторожных 5 МБ (275.66). null — неизвестно.
async function free27574(){
 try{
  if(idb27574()&&navigator.storage?.estimate){
   const e=await navigator.storage.estimate();
   if(typeof ui304!=='undefined'){ui304.est={usage:+e.usage||0,quota:+e.quota||0};ui304.estAt=Date.now();}
   return e.quota?Math.max(0,(+e.quota)-(+e.usage||0)):null;
  }
 }catch{}
 const sp=spaceNow27574();
 return sp&&Number.isFinite(sp.quota)?Math.max(0,sp.quota-sp.total):null;
}
async function importFile27574(text){
 const file=fileRead27574(text);
 if(!file||!file.items.some(x=>x.life)){toast(saves27574T.readFail);return;}
 const plan=plan27574(file);
 const free=await free27574();
 importMenu27574(file,plan,free);
}
if(has275_27574){
 pickSaveFile=function(){
  if(typeof flushSave264==='function')flushSave264();
  const input=document.createElement('input');
  input.type='file';
  input.accept='.json,.gz,.txt,application/json,application/gzip,text/plain';
  input.onchange=async()=>{
   const file=input.files?.[0];
   if(!file)return;
   try{
    if(file.size>IMPORT_LIMIT275){toast(saves27574T.tooBig);return;}
    let bytes=new Uint8Array(await (file.arrayBuffer?file.arrayBuffer():new Response(file).arrayBuffer()));
    if(bytes[0]===0x1f&&bytes[1]===0x8b)try{bytes=globalThis.pako.ungzip(bytes);}catch{}
    const text=utf8Decoder275?utf8Decoder275.decode(bytes):new TextDecoder().decode(bytes);
    await importFile27574(text);
   }catch(e){console.error(e);toast(saves27574T.readFail);}
  };
  input.style.display='none';
  document.body.append(input);
  input.addEventListener('change',()=>input.remove(),{once:true});
  input.addEventListener('cancel',()=>input.remove(),{once:true});
  input.click();
 };
}

// ---------- Жизни вне списка ----------
function strays27574(){
 const index=vaultIndex(),inList=new Set(index.ids),found=new Set(),out=[];
 try{for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(!k?.startsWith(LIFE_PREFIX))continue;const id=k.endsWith('-backup')?k.slice(LIFE_PREFIX.length,-7):k.slice(LIFE_PREFIX.length);if(!inList.has(id))found.add(id);}}catch{}
 for(const id of found){const life=readLife(id);if(life)out.push({id,life});}
 const empty=index.ids.filter(id=>get27574(LIFE_PREFIX+id)==null&&get27574(LIFE_PREFIX+id+'-backup')==null&&!(s&&s.saveId===id));
 return {out,empty};
}
function straysBack27574(){
 const {out}=strays27574();
 if(out.length){
  const index=vaultIndex();
  for(const x of out)if(!index.ids.includes(x.id))index.ids.push(x.id);
  try{localStorage.setItem(ARCHIVE,JSON.stringify(index));toast(saves27574T.straysDone(out.length));}catch{toast(saves27574T.failOther);}
 }
 openLives();
}
function emptyDrop27574(){
 const {empty}=strays27574();
 if(empty.length){
  const index=vaultIndex();
  index.ids=index.ids.filter(id=>!empty.includes(id));
  if(empty.includes(index.active))index.active=null;
  try{localStorage.setItem(ARCHIVE,JSON.stringify(index));toast(saves27574T.emptyDone);}catch{}
 }
 openLives();
}

// ---------- «Персонажи» ----------
function decorateLives27574(seen){
 const dialog=$('#modal');
 if(!dialog?.open||dialog.querySelector('.strays27574,.life-points27574'))return;
 const T=saves27574T;
 // Ранние копии — кнопка в карточке жизни (порядок карточек — по времени записи, как у 275 и 275.66).
 const order=[...seen].sort((a,b)=>String(b.life.savedAt||'').localeCompare(String(a.life.savedAt||'')));
 const cards=[...dialog.querySelectorAll('.life-card21')];
 if(cards.length&&cards.length===order.length){
  const all=allPoints27574();
  pointsIds27574=order.map(x=>x.id);
  cards.forEach((card,k)=>{
   const {id,life}=order[k];
   if(life.dead&&life.continued274||!all.get(id)?.length)return;
   card.insertAdjacentHTML('beforeend',`<button type="button" class="life-points27574" onclick="pointsMenu27574(${k})">${esc(T.pointsButton)}</button>`);
  });
 }
 const {out,empty}=strays27574();
 if(!out.length&&!empty.length)return;
 const parts=[];
 if(out.length)parts.push(`<p><b>${esc(T.straysHead)}</b>. ${esc(T.straysText(out.map(x=>`${x.life.name} ${x.life.surname}, ${years(x.life.age)}`).join('; ')))} <button type="button" class="strays27574-go" onclick="straysBack27574()">${esc(T.straysButton)}</button></p>`);
 if(empty.length)parts.push(`<p>${esc(T.emptyText(empty.length))} <button type="button" class="strays27574-go" onclick="emptyDrop27574()">${esc(T.emptyButton)}</button></p>`);
 const p=dialog.querySelector(':scope > p');
 if(p)p.insertAdjacentHTML('afterend',`<div class="strays27574" role="note">${parts.join('')}</div>`);
}
function style27574(){
 if(document.getElementById('saves27574-style'))return;
 const st=document.createElement('style');
 st.id='saves27574-style';
 st.textContent=`.life-options21 .life-card21 .life-points27574{grid-column:1/-1;border:0;border-top:1px solid var(--line);border-radius:0;margin:0;padding:9px 16px;background:transparent;font-size:12px;line-height:1.4;color:var(--muted);text-align:left}
.life-options21 .life-card21 .life-points27574:hover{background:var(--hover);color:var(--ink)}
.strays27574{margin:0 0 14px;padding:10px 12px;border:1px solid var(--line);border-left:3px solid var(--red);border-radius:8px;font-size:14px;line-height:1.4}
.strays27574 p{margin:4px 0}.strays27574-go{margin-left:4px;padding:3px 10px;font-size:13px;line-height:1.4}
.import27574-list{margin:0 0 12px;padding-left:18px;font-size:13px;line-height:1.45}
.import27574-list li{margin:3px 0;overflow-wrap:anywhere}
.import27574-mark{color:var(--muted)}
.import27574-new .import27574-mark,.import27574-newer .import27574-mark{color:var(--ink);font-weight:600}`;
 document.head.append(st);
}

// ---------- После загрузки ----------
// Точки жизней, которых больше нет (удалила прежняя сборка или другая вкладка), — убрать.
function orphanPoints27574(){
 for(const [id,list] of allPoints27574()){
  if(get27574(LIFE_PREFIX+id)!=null||get27574(LIFE_PREFIX+id+'-backup')!=null)continue;
  for(const p of list)del27574(p.key);
 }
}
function afterLoad27574(){
 if(!has275_27574)return;
 style27574();
 if(typeof openLives==='function'){
  const openLivesBase27574=openLives;
  openLives=function(...args){
   const seen=[],readLifeBase=readLife;
   readLife=function(id,...rest){const life=readLifeBase.call(this,id,...rest);if(life&&!seen.some(x=>x.id===id))seen.push({id,life});return life;};
   let result;
   try{result=openLivesBase27574.apply(this,args);}
   finally{readLife=readLifeBase;}
   try{decorateLives27574(seen);}catch(e){console.error(e);}
   return result;
  };
 }
 if(typeof deleteLife17==='function'){
  const deleteBase27574=deleteLife17;
  deleteLife17=function(id,...args){
   const ok=deleteBase27574.call(this,id,...args);
   if(ok)try{dropPoints27574(id);pointYear27574.delete(id);}catch(e){console.error(e);}
   return ok;
  };
 }
 if(typeof deleteUnread27566==='function'){
  const unreadBase27574=deleteUnread27566;
  deleteUnread27566=function(id,...args){
   const ok=unreadBase27574.call(this,id,...args);
   if(ok)try{dropPoints27574(id);}catch(e){console.error(e);}
   return ok;
  };
 }
 // iPhone/iPad: окно копии (storage304) берёт текст отсюда же — с оглавлением и суммой.
 if(typeof copyText304==='function')copyText304=function(){const c=exportText27574();return {n:c.n,text:c.text};};
 const tidy=()=>setTimeout(()=>{try{orphanPoints27574();}catch(e){console.error(e);}},1500);
 if(typeof store304!=='undefined'&&store304.mode!=='ls'&&!store304.booted)store304.boot.push(tidy);
 else tidy();
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',afterLoad27574,{once:true});
else afterLoad27574();
