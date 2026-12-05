'use strict';
// Сборка 275.70 «Пачка P1: люди и записи» (тест tools/verify27570_people.js, BASE=1 — без файла).
// 1. Общая память (p.memories) — только то, что было у вас с человеком. Своя жизнь человека (ageNote58, adultNote55,
//    childNote55: «Переезд отложен…», «Регулярную помощь остановили», «Новый возрастной этап…»; новость близкого moments59)
//    в неё больше не пишется — у неё есть своя история (aging58/agency55/child55.history, moments59.history). В старых сохранениях при открытии из памяти убираются
//    ровно те строки, что дублируют эту историю; настоящие общие записи не трогаются. Запись о смерти и «Последняя общая
//    запись» читают память — теперь в них нет служебных строк (у умершего с такой строкой deathNote пересчитывается).
// 2. Запланированные события каталога (245/246: помощь другу с переездом, дополнительное занятие с питомцем,
//    проект или консультация по учёбе) — в «Расписании» отдельными строками с кнопкой «Отменить», в «Нагрузке» и в окне
//    «Неделя не сходится» — вариант «Отменить · …» с освобождаемыми часами. Отмена помощи другу — близость −2, как отказ.
// 3. Хозяин приглашения (день рождения, новоселье, свадьба, премьера) — не первый подходящий в списке, а выбор по
//    весу (близость; кто звал за два года — реже) из всех, кто может позвать (h2752, случайные числа игры не тратятся).
// 4. Бабушка и дедушка по одной линии — пара: союз family27 (как у ваших родителей) при появлении. В старых
//    сохранениях — один раз при открытии и только живые, без пары на стороне, без союза и в одной стране; без записей.
// 5. Коллеги и однокурсники после 24-го: прежний счётчик «24 за жизнь» (circles48) больше не закрывает новые круги.
//    Потолок — живые, не ушедшие в архив 275.27 люди кругов (24) и не больше 8 новых за 12 месяцев; в круге по-прежнему
//    не больше четырёх. s.people не растёт без меры: ушедшие с прошлых мест уходят в архив и в потолок не входят.
// 6. (P2) «Родители готовы оплачивать университет» при умерших родителях: с 275.67 текст пишет только при живых
//    родителях (дают деньги опекун или никто — свой текст); здесь не меняется, тест держит.
// Отрисовка не пишет в s; случайные числа игры не тратятся (h2752).

const B27570={
 remember:typeof remember==='function'?remember:null,
 ageNote58:typeof ageNote58==='function'?ageNote58:null,
 adultNote55:typeof adultNote55==='function'?adultNote55:null,
 childNote55:typeof childNote55==='function'?childNote55:null,
 smallMoment59:typeof smallMoment59==='function'?smallMoment59:null,
 marrySoc270:typeof marrySoc270==='function'?marrySoc270:null,
 npcNames271:typeof npcNames271==='function'?npcNames271:null,
 transformLife274:typeof transformLife274==='function'?transformLife274:null,
 advanceMonth:typeof advanceMonth==='function'?advanceMonth:null,
 rollYear:typeof rollYear==='function'?rollYear:null,
 taskList05:typeof taskList05==='function'?taskList05:null,
 week276:typeof week276==='function'?week276:null,
 lightenOptions276:typeof lightenOptions276==='function'?lightenOptions276:null,
 offerOccasion54:typeof offerOccasion54==='function'?offerOccasion54:null,
 createGrandparents145:typeof createGrandparents145==='function'?createGrandparents145:null,
 circleMember48:typeof circleMember48==='function'?circleMember48:null,
 start:typeof start==='function'?start:null
};
const cfg27570={
 host:{base:.5,recent:24,recentMul:.5},
 circle:{active:24,perYear:8}
};
function h27570(key){return typeof h2752==='function'?h2752('27570|'+key):.5;}

// ======================= 1. Общая память =======================
let mute27570=0;
// Строка, где есть вы сами («вы навещаете…», «Родитель выслушал…»), — общая: остаётся и в заметке о жизни человека.
const hero27570=/(^|[^А-Яа-яЁё])(вы|вас|вам|вами|ваш[а-яё]*|родител[а-яё]*)([^А-Яа-яЁё]|$)/i;
function heroLine27570(t){return hero27570.test(String(t||''));}
if(B27570.remember)remember=function(p,t,...rest){if(mute27570>0&&!heroLine27570(t))return;return B27570.remember.call(this,p,t,...rest);};
for(const name of ['ageNote58','adultNote55','childNote55']){
 const base=B27570[name];if(!base)continue;
 const fn=function(...args){mute27570++;try{return base.apply(this,args);}finally{mute27570--;}};
 if(name==='ageNote58')ageNote58=fn;else if(name==='adultNote55')adultNote55=fn;else childNote55=fn;
}
// Новость из жизни близкого (moments59, вид 'news') — его жизнь; ваш ответ на неё («вы порадовались новости…») пишется сам.
if(B27570.smallMoment59)smallMoment59=function(actor,card,kind,...rest){
 const mute=actor!=='player'&&kind==='news';
 if(mute)mute27570++;
 try{return B27570.smallMoment59.call(this,actor,card,kind,...rest);}finally{if(mute)mute27570--;}
};
// Свадьба близкого, на которой вас не было, и смена фамилии у людей (npcNames271) — их жизнь.
if(B27570.marrySoc270)marrySoc270=function(host,partner,w=null,q=null,...rest){
 const mute=!(q&&q.status==='completed');
 if(mute)mute27570++;
 try{return B27570.marrySoc270.call(this,host,partner,w,q,...rest);}finally{if(mute)mute27570--;}
};
if(B27570.npcNames271)npcNames271=function(...args){mute27570++;try{return B27570.npcNames271.apply(this,args);}finally{mute27570--;}};
// Своя жизнь человека — тексты его историй (то, что прежние сборки дублировали в общую память).
function ownTexts27570(p){
 const out=new Set();
 for(const h of [p?.agency55?.history,p?.aging58?.history,p?.child55?.history])for(const x of h||[])if(x&&x.text)out.add(String(x.text));
 const pre=(p?.name||'')+' · ';
 for(const q of s?.moments59?.history||[])if(q&&q.actor===p?.id&&q.kind==='news'&&String(q.title||'').startsWith(pre))out.add(String(q.title).slice(pre.length));
 return out;
}
function memText27570(m){return String(m||'').replace(/^-?\d+: /,'');}
// Только чтение: какая память осталась бы без чужих строк.
function cleanMemList27570(p){
 const mem=Array.isArray(p?.memories)?p.memories:[];if(!mem.length)return mem;
 const own=ownTexts27570(p);
 const wed=new Set();
 for(const q of s?.events54?.invitations||[])if(q&&q.kind==='wedding'&&q.host===p.id&&q.status==='completed')wed.add(q.host);
 return mem.filter(m=>{
  const x=memText27570(m);
  if(heroLine27570(x))return true;
  if(own.has(x))return false;
  if(/^(сменила|сменил) фамилию после свадьбы: /.test(x))return false;
  if(/^Поженились: /.test(x)&&!wed.has(p.id))return false;
  return true;
 });
}
// Родному человеку «вы так и не записали ничего о ваших встречах» — неправда: общих записей нет, а жизнь рядом была.
// Тогда без строки (карточка пишет «Остались воспоминания.»).
const noMem27570='вы так и не записали ничего о ваших встречах';
function kin27570(p){try{return typeof kin27==='function'?kin27(p):false;}catch(e){return false;}}
function deathNote27570(p){
 if(!p.memories.length&&kin27570(p))return undefined;
 return `Последняя общая запись: ${String(p.memories.at(-1)||noMem27570).replace(/[.!?…]+$/,'')}.`;
}
function fixNotes27570(){
 for(const p of s?.people||[])if(!p.alive&&typeof p.deathNote==='string'&&p.deathNote.includes(noMem27570)&&!(p.memories||[]).length&&kin27570(p))delete p.deathNote;
}
function cleanMem27570(p){
 if(!p||!Array.isArray(p.memories))return 0;
 const keep=cleanMemList27570(p),n=p.memories.length-keep.length;if(!n)return 0;
 const gone=p.memories.filter(m=>!keep.includes(m)).map(memText27570);
 p.memories=keep;
 if(!p.alive&&typeof p.deathNote==='string'&&gone.some(t=>t&&p.deathNote.includes(t.replace(/[.!?…]+$/,'')))){const d=deathNote27570(p);if(d===undefined)delete p.deathNote;else p.deathNote=d;}
 return n;
}

// ======================= 2. Запланированные события каталога =======================
function catalogPlanned27570(){
 if(!s?.clock)return [];
 return (s.catalog245?.events||[]).filter(q=>q&&q.status==='scheduled'&&q.due>=s.clock.ticks&&q.hours>0);
}
const catalogOps27570={consultation:'Консультация вместо отменённого занятия',studyProject:'Проект с преподавателем',studyCatchup:'Нагнать пропущенное по учёбе',studyConsult:'Консультация по учёбе'};
// Дела с другом (245/247): помощь с переездом, совместный проект, занятие, совместная работа — с именем.
const friendDeeds27570={E0091:'Помощь с переездом',E0098:'Совместный проект',E0033:'Занятие с другом',E0040:'Совместная работа'};
function friend27570(q){return q&&q.person&&typeof living==='function'?living(q.person):null;}
function catalogLabel27570(q){
 if(friendDeeds27570[q.event]){const p=friend27570(q);return friendDeeds27570[q.event]+(p?' · '+p.name:'');}
 if(q.event==='E0081'){const p=(s.pets||[]).find(x=>x.id===q.pet);return 'Дополнительное занятие с питомцем'+(p?' · '+p.name:'');}
 if(catalogOps27570[q.operation])return catalogOps27570[q.operation];
 const e=typeof catalog245!=='undefined'?catalog245.events?.find(x=>x.id===q.event):null;
 return e?.title||'Запланированное событие';
}
function catalogWhen27570(q){
 try{if(typeof month273==='function'&&typeof monthOf273==='function')return month273(q.due,monthOf273);}catch(e){}
 const n=Math.max(0,q.due-s.clock.ticks);return n?'через '+n+' мес.':'в этом месяце';
}
function catalogCost27570(q){const p=friend27570(q);return p?p.name+' расстроится: близость −2':'';}
function cancelCatalog27570(id){
 const run=()=>{
  const q=(s.catalog245?.events||[]).find(x=>x.id===id);if(!q||q.status!=='scheduled')return false;
  const label=catalogLabel27570(q);
  q.status='cancelled';q.hours=0;q.cancelled27570=s.clock.ticks;
  let tail='';
  const p=friend27570(q);
  if(p){
   p.bond=clamp((p.bond||0)-2);
   if(typeof remember==='function')remember(p,'Вы отменили: '+(friendDeeds27570[q.event]||label).toLowerCase()+'.');
   tail=' '+p.name+' '+(p.gender==='f'?'расстроилась':'расстроился')+'.';
  }
  log('Освободилось время','Вы отменили «'+label+'».'+tail,'Расписание');
  return true;
 };
 return typeof transact==='function'?transact('cancel',run):run();
}
function catalogItems27570(){
 return catalogPlanned27570().map(q=>{
  const cost=catalogCost27570(q);
  return `<div class="task-item catalog27570"><strong>${esc(catalogLabel27570(q))}</strong><span class="task-state">Запланировано</span><small>${esc(q.hours+' ч/нед. · '+catalogWhen27570(q)+(cost?' · если отменить: '+cost:''))}</small><div class="task-controls"><button class="small" onclick="cancelCatalog27570('${String(q.id).replace(/[^\w-]/g,'')}')">Отменить</button></div></div>`;
 }).join('');
}
if(B27570.taskList05)taskList05=function(...args){
 const html=B27570.taskList05.apply(this,args);
 let add='';try{add=catalogItems27570();}catch(e){console.error(e);}
 if(!add)return html;
 return /Нет запланированных действий/.test(String(html||''))||!String(html||'').trim()?add:html+add;
};
if(B27570.week276)week276=function(...args){
 const L=B27570.week276.apply(this,args);
 try{for(const l of L?.lines||[])if(String(l.key).startsWith('event:')&&!l.lighten){
  const q=(s.catalog245?.events||[]).find(x=>'event:'+x.id===l.key);
  if(q){l.label=catalogLabel27570(q);l.lighten='Отменить';l.catalog27570=q.id;}
 }}catch(e){console.error(e);}
 return L;
};
if(B27570.lightenOptions276)lightenOptions276=function(L,back,gate=false,skip={},...rest){
 const out=B27570.lightenOptions276.call(this,L,back,gate,skip,...rest);
 try{
  for(const l of (L?.lines||[]).filter(l=>l.catalog27570)){
   const q=(s.catalog245?.events||[]).find(x=>x.id===l.catalog27570);if(!q||q.status!=='scheduled')continue;
   const cost=catalogCost27570(q);
   out.push({label:'Отменить · '+catalogLabel27570(q),hint:'освободит '+(typeof hours276==='function'?hours276(l.hours):Math.round(l.hours)+' ч')+(cost?' · '+cost:''),
    fn:()=>{cancelCatalog27570(q.id);if(typeof back==='function')back();}});
  }
 }catch(e){console.error(e);}
 return out;
};

// ======================= 3. Кто зовёт на праздник =======================
function hostWeight27570(p,z){
 const now=s.clock.ticks,last=z.hosts?.[p.id];
 let w=cfg27570.host.base+Math.max(0,Math.min(100,p.bond||0))/100;
 if(Number.isFinite(last)&&now-last<cfg27570.host.recent)w*=cfg27570.host.recentMul;
 return w;
}
// Только чтение: кого позвать (тот же пул и «не чаще раза в год», что у events54).
function pickHost27570(){
 if(typeof occasionHosts54!=='function'||typeof events54!=='function'||!s?.clock)return null;
 const z=events54(),now=s.clock.ticks;
 const pool=occasionHosts54().filter(p=>now-(z.hosts?.[p.id]??-100)>=12);
 if(!pool.length)return null;
 const w=pool.map(p=>hostWeight27570(p,z)),sum=w.reduce((a,b)=>a+b,0);
 let r=h27570('host|'+now+'|'+pool.map(p=>p.id).join(','))*sum;
 for(let i=0;i<pool.length;i++){r-=w[i];if(r<0)return pool[i];}
 return pool[pool.length-1];
}
if(B27570.offerOccasion54)offerOccasion54=function(host=null,kind=null,paid=null,deceased=null,...rest){
 if(host==null&&kind!=='funeral'&&!deceased){try{host=pickHost27570();}catch(e){console.error(e);host=null;}}
 return B27570.offerOccasion54.call(this,host,kind,paid,deceased,...rest);
};

// ======================= 4. Бабушка и дедушка — пара =======================
function marryGrand27570(){
 for(const u of s?.family27?.unions||[]){
  if(!u||!u.grand27570||u.status!=='together')continue;
  for(const id of [u.a,u.b]){const p=s.people.find(x=>x.id===id);if(p&&p.alive&&!p.npcMarried54)p.npcMarried54=true;}
 }
}
function together27570(id){return (s.family27?.unions||[]).some(u=>u.status==='together'&&(u.a===id||u.b===id));}
function partnered27570(p){
 if(p.npcMarried54||together27570(p.id))return true;
 const pid=p.agency55?.partner;if(!pid)return false;
 const q=s.people.find(x=>x.id===pid);return !!(q&&q.alive);
}
// Пары бабушки и дедушки по линиям: два родителя одного человека с ролями «Бабушка» и «Дедушка».
function grandPairs27570(){
 const by=new Map(s.people.map(p=>[p.id,p])),seen=new Set(),out=[];
 for(const c of s.people){
  const ids=c.bio27?.parents||[];if(ids.length<2)continue;
  const gs=ids.map(id=>by.get(id)).filter(p=>p&&['Бабушка','Дедушка'].includes(p.role));
  const f=gs.find(p=>p.gender==='f'),m=gs.find(p=>p.gender==='m');
  if(!f||!m)continue;
  const key=[f.id,m.id].sort().join('|');if(seen.has(key))continue;seen.add(key);
  out.push([f,m]);
 }
 return out;
}
// У кого уже был любой союз (вместе, врозь, вдовство) — его история своя, не сводим.
function anyUnion27570(id){return (s.family27?.unions||[]).some(u=>u&&(u.a===id||u.b===id));}
function city27570(p){return p.city18||cities[p.country]?.[0]||null;}
// Только чтение s.family27 (familyState27 заводит людям bio27 и тратит случайные числа — здесь не зовём).
// id союза — без id16 (тот двигает счётчик path16 и все решения по id); w308 — свадьба не списывается (308).
// open — при открытии старого сохранения: только союз. Новое поле человеку (npcMarried54) при открытии давало разный
// порядок полей у открытия через базу 304 и прежним путём (поздние обёртки loadCharacter дописывают свои поля после
// шага open27569) — его ставит первый месяц (marryGrand27570).
function pairGrand27570(open=false){
 const f=s?.family27;if(!s?.people||!f||!Array.isArray(f.unions))return 0;
 let n=0;
 for(const [a,b] of grandPairs27570()){
  if(!a.alive||!b.alive||a.country!==b.country||city27570(a)!==city27570(b))continue;
  if(anyUnion27570(a.id)||anyUnion27570(b.id)||partnered27570(a)||partnered27570(b))continue;
  f.unions.push({id:'union27570-'+a.id+'-'+b.id,a:a.id,b:b.id,status:'together',since:s.clock?.ticks??0,legacy:true,grand27570:true,w308:1});
  if(!open)a.npcMarried54=b.npcMarried54=true;
  n++;
 }
 return n;
}
if(B27570.createGrandparents145)createGrandparents145=function(...args){
 const r=B27570.createGrandparents145.apply(this,args);
 try{pairGrand27570();}catch(e){console.error(e);}
 return r;
};

// ======================= 5. Коллеги и однокурсники после 24-го =======================
function circleActive27570(){
 return (s.people||[]).filter(p=>p.alive&&p.contexts48&&Object.keys(p.contexts48).length&&!(typeof archived27527==='function'&&archived27527(p))).length;
}
function circleRoom27570(){
 const x=typeof circles48==='function'?circles48():null;if(!x)return false;
 const now=s.clock.ticks,made=(x.made27570||[]).filter(t=>now-t<12);
 return made.length<cfg27570.circle.perYear&&circleActive27570()<cfg27570.circle.active;
}
if(B27570.circleMember48)circleMember48=function(sc,mentor=false,...rest){
 const x=circles48(),was=x.created,n0=(s.people||[]).length;
 const lift=was>=24&&circleRoom27570();
 if(lift)x.created=23;
 let r;
 try{r=B27570.circleMember48.call(this,sc,mentor,...rest);}
 finally{
  const made=(s.people||[]).length>n0&&x.created!==(lift?23:was);
  if(lift)x.created=made?was+1:was;
  if(made){x.made27570=(x.made27570||[]).filter(t=>s.clock.ticks-t<24);x.made27570.push(s.clock.ticks);}
 }
 return r;
};

// ======================= Открытие жизни и новая жизнь =======================
function migrate27570(){
 if(typeof s==='undefined'||!s||!Array.isArray(s.people))return;
 const st=s.fix27570??={};
 if(!st.mem){st.mem=1;let n=0;for(const p of s.people)n+=cleanMem27570(p);st.memN=n;}
 if(!st.gp&&s.clock){st.gp=1;try{st.gpN=pairGrand27570(true);}catch(e){console.error(e);}}
 try{fixNotes27570();}catch(e){console.error(e);}
}
if(B27570.start)start=function(...args){
 const r=B27570.start.apply(this,args);
 try{if(s&&!s.fix27570)s.fix27570={mem:1,gp:1,fresh:1};}catch(e){}
 return r;
};
// Продолжение 274: общая память людей была с умершим героем, а не с новым — её не переносим
// (continue274 оставлял последние записи без «вы»: свидания, «написал впервые за …», «Пересеклись по делам…»).
// Записи, которые появились при самом переносе, остаются; у умершего — как решил continue274/2741.
if(B27570.transformLife274)transformLife274=function(F,O,R,deceasedId,...rest){
 const old=new Map();
 try{for(const p of O?.people||[])old.set(p.id,new Set(p.memories||[]));}catch(e){}
 const r=B27570.transformLife274.call(this,F,O,R,deceasedId,...rest);
 try{
  for(const p of F?.people||[]){
   if(!p||p.id===deceasedId||!Array.isArray(p.memories)||!p.memories.length)continue;
   const was=old.get(p.id);if(!was||!was.size)continue;
   p.memories=p.memories.filter(m=>!was.has(m));
  }
  if(F&&!F.fix27570)F.fix27570={mem:1,gp:1,fresh:1};
 }catch(e){console.error(e);}
 return r;
};
// Умер родной человек без общих записей — не «вы так и не записали…» (ход месяца и года).
if(B27570.advanceMonth)advanceMonth=function(...args){try{marryGrand27570();}catch(e){console.error(e);}const r=B27570.advanceMonth.apply(this,args);try{fixNotes27570();}catch(e){console.error(e);}return r;};
if(B27570.rollYear)rollYear=function(...args){const r=B27570.rollYear.apply(this,args);try{fixNotes27570();}catch(e){console.error(e);}return r;};
// Шаг открытия жизни (275.69: перед первой отрисовкой; при открытии страницы и через «Персонажи»).
try{
 if(typeof open27569!=='undefined'&&Array.isArray(open27569)){
  const i=open27569.findIndex(x=>x[0]==='bootstrap61.js');
  open27569.splice(i<0?open27569.length:i,0,['fixes27570.js',()=>migrate27570()]);
 }
}catch(e){console.error(e);}
// Попутно (найдено verify304, мигало и в main): прежним путём careers45.js в конце файла ставит path16().marketKey=null
// раньше, чем fixes2756 (homeLicenses2756) заводит path16().licenseFrom2756; через базу 304 marketKey ставит openLife304
// уже после шагов open27569 — у жизни без marketKey в сохранении поля path16 шли в другом порядке. Шаг на месте
// careers45.js в списке: только завести поле (значение то же — null, его и так ставит openLife304), если его нет.
try{
 if(typeof open27569!=='undefined'&&Array.isArray(open27569)){
  const i=open27569.findIndex(x=>x[0]==='documents45.js');
  open27569.splice(i<0?open27569.length:i,0,['careers45.js',()=>{const x=path16();if(x&&!('marketKey' in x))x.marketKey=null;}]);
 }
}catch(e){console.error(e);}
// Режим 'ls': активную жизнь saves.js открыл раньше этого файла.
try{if(typeof s!=='undefined'&&s&&s.clock)migrate27570();}catch(e){console.error(e);}
