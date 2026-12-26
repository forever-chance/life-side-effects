'use strict';
// 566 «Хвосты: валюта, чтение, наследник» (числа и тексты — fixes566-data.js).
//  1. Польша после перехода на евро (557): с года перехода цены страны идут за еврозоной — тот же якорь anchor2942, что у
//     стран евро 294.2, но уровень цен к еврозоне считается от января перехода (скачка нет), цель — инфляция еврозоны,
//     курс закреплён на курсе перехода (польские суммы на экране делит курс 557, плавающий курс больше не нужен).
//     Правка в inflation294.js (series294 — шестой аргумент b5, ser294 и dep294 — b566Of294); год перехода — euroYear566
//     (тот же расчёт, что у future557, без курса — иначе ser294 звал бы сам себя). Год правил s.inf294.b566: новая жизнь —
//     с начала рядов (create294), старое сохранение — с года открытия, продолжение 274 переносит (как b2942/b2943/b429).
//     Переход раньше года правил — ряды прежние (он уже был, менять прошлое нельзя).
//  2. Чтение в дороге 559: строка дороги в неделе 276 — «… и дорога N ч · читаете»; школьник из городка или деревни
//     читает в школьном автобусе (studyRoad288 — единственная школьная дорога, которую игра хранит; в городе школьной
//     дороги нет — и чтения по ней тоже).
//  3. Наследник 274 до 18 лет: бабушки и дедушки 559 появляются до того, как решается, где он живёт (minorHome274 в
//     finishTransform274), — живая новая бабушка может взять опеку вместо приёмной семьи; в списке продолжения — честная
//     строка «опеку может взять бабушка или дедушка…».
// Под navigator.webdriver ход жизни меняется только с window.__fix566On; отрисовка не пишет в s, Math.random не тратится,
// верхних let/var нет.
const B566={};
for(const k of ['start','loadCharacter','transformLife274','ride559','readText559','actionCatalog24','week276','finishTransform274','minorHome274'])if(typeof window[k]==='function')B566[k]=window[k];
const C566=cfg566,X566=T566;
const WD566=(()=>{try{return typeof navigator!=='undefined'&&!!navigator.webdriver;}catch(e){return false;}})();
function flag566(){return !WD566||!!window.__fix566On;}
function fin566(v,d=0){v=Number(v);return Number.isFinite(v)?v:d;}
function fill566(t,o){t=String(t??'');for(const k of Object.keys(o||{}))t=t.split('{'+k+'}').join(String(o[k]));return t;}

/* ---------- 1. Польша после перехода на евро ---------- */
// Год перехода на евро — чистая функция мира (тот же расчёт, что у future557 в cur557.js, без курса): Infinity — нет.
const M566={k:'',v:{}};
function euroYear566(st,cc){
 try{
  if(!st||st.seed==null||typeof cfg557==='undefined'||typeof u294!=='function')return Infinity;
  const E=cfg557.euro&&cfg557.euro[cc];
  let forced=null;
  try{if(WD566&&window.__cur557Force)forced=(Array.isArray(window.__cur557Force)?window.__cur557Force:[window.__cur557Force]).filter(f=>f&&f.cc===cc);}catch(e){}
  if(forced&&forced.length){const f=forced.find(x=>x.k==='euro');return f&&Number.isFinite(f.ey)?f.ey:Infinity;}
  if(!E)return Infinity;
  let runs=typeof s!=='undefined'&&s&&s.news333?s.news333.runs:null;
  /* 566 по проверке: итоги 309 другой жизни (finaleH309) — «Будущее» 333 той жизни, а не открытой */
  try{if(typeof finaleH309!=='undefined'&&finaleH309&&finaleH309!==s&&finaleH309.inf294===st)runs=finaleH309.news333?finaleH309.news333.runs:null;}catch(e){}
  const key=String(st.seed)+'|'+JSON.stringify(runs||null);
  if(M566.k!==key){M566.k=key;M566.v={};}
  if(cc in M566.v)return M566.v[cc];
  let Y=Infinity;
  if(typeof own557==='function'&&own557(cc)){
   const sd=String(st.seed);
   if(u294(sd+'|557|euro|'+cc)<E.p){
    const y=E.from+Math.floor(u294(sd+'|557|euroY|'+cc)*(E.to-E.from+1));
    const inRun=!Array.isArray(runs)||typeof inRuns333!=='function'||inRuns333({ay:y-1},runs);
    if(inRun)Y=y;
   }
  }
  return M566.v[cc]=Y;
 }catch(e){return Infinity;}
}
// С какого года ряды страны идут за еврозоной (b5 series294): переход не раньше года правил 566.
function euroFrom566(st,cc){
 if(!st||!Number.isFinite(st.b566)||!flag566())return Infinity;
 const Y=euroYear566(st,cc);
 return Number.isFinite(Y)&&Y>=st.b566?Y:Infinity;
}
function mark566(mode){
 try{
  if(!flag566()||typeof s==='undefined'||!s||!s.inf294||Number.isFinite(s.inf294.b566))return;
  s.inf294.b566=mode==='new'?(Number.isFinite(s.inf294.a)?s.inf294.a:2022):(Number.isFinite(s.year)?s.year:s.inf294.a);
 }catch(e){console.error(e);}
}
if(B566.start)start=function(...a){
 const out=B566.start.apply(this,a);
 // Продолжение 274 (start внутри continueAs274): год правил — прежней жизни (create294), если его не было — нынешний год.
 try{let cont=false;try{cont=typeof carry294!=='undefined'&&!!carry294&&carry294.seed!=null;}catch(e){}if(s&&!s.dead)mark566(cont?'open':'new');}catch(e){console.error(e);}
 return out;
};
if(B566.loadCharacter)loadCharacter=function(...a){
 const out=B566.loadCharacter.apply(this,a);
 try{if(s&&!s.dead)mark566('open');}catch(e){console.error(e);}
 return out;
};
if(B566.transformLife274)transformLife274=function(...a){
 const out=B566.transformLife274.apply(this,a);
 // inflation294 переносит s.inf294 прежней жизни целиком; прежняя жизнь до 566 — правила с года продолжения.
 try{if(s&&!s.dead)mark566('open');}catch(e){console.error(e);}
 return out;
};

/* ---------- 2. Чтение в дороге: школа и строка недели ---------- */
// Школьный автобус из городка или деревни: минут в одну сторону или 0 (только чтение).
function schoolRide566(){
 try{
  if(typeof s==='undefined'||!s||s.dead||!s.clock)return 0;
  const R=typeof cfg559!=='undefined'?cfg559.read:{min:15,age:12};
  if(fin566(s.age)<R.age||fin566(s.age)>=C566.school.maxAge||!s.school||s.school.left452)return 0;
  if(typeof path16==='function'&&path16().study)return 0;
  if(typeof heroAway416==='function'&&heroAway416(s.clock.ticks))return 0;
  const h=typeof studyRoad288==='function'?fin566(studyRoad288()):0;
  const m=Math.round(h*60/C566.school.trips);
  return m>=R.min?m:0;
 }catch(e){return 0;}
}
if(B566.ride559)ride559=function(...a){
 const m=B566.ride559.apply(this,a);
 if(m||!flag566())return m;
 return schoolRide566();
};
// Чтение идёт и откуда дорога: 'work' (дорога на работу), 'study' (учёба), 'school' (школьный автобус) или ''.
function readSrc566(){
 try{
  const z=typeof st559r==='function'?st559r():null;
  if(!z||!z.read||!flag566())return '';
  const base=B566.ride559?fin566(B566.ride559()):0;
  if(base){
   const j=s.job,R=typeof cfg559!=='undefined'?cfg559.read:{min:15};
   const off=typeof leaveNow302==='function'&&leaveNow302(); /* 566 по проверке: как ride559 — в отпуске 302 дорога на работу не считается */
   if(j&&j.workplace&&j.format!=='remote'&&!off&&typeof commuteFor16==='function'){
    const w=j.workplace,m=fin566(commuteFor16({...j,country:w.country,city:w.city,area:w.area}));
    if(m>=R.min)return 'work';
   }
   return 'study';
  }
  return schoolRide566()?'school':'';
 }catch(e){return '';}
}
if(B566.week276)week276=function(...a){
 const W=B566.week276.apply(this,a);
 try{
  const src=W&&Array.isArray(W.lines)?readSrc566():'';
  if(src==='work'){
   const L=W.lines.find(l=>l&&l.key==='work');
   if(L&&L.road>.05){const re=/( и дорога \d+ ч)/;L.label=re.test(L.label)?L.label.replace(re,'$1'+X566.read.work):L.label+X566.read.workAlt;}
  }else if(src){
   const L=W.lines.find(l=>l&&l.key==='study');
   if(L){const q=typeof schedule23==='function'?schedule23():null,h=Math.round(fin566(q&&q.road288));L.label+=h>0?fill566(X566.read.study,{H:h}):X566.read.studyAlt;}
  }
 }catch(e){console.error(e);}
 return W;
};
if(B566.readText559)readText559=function(...a){
 try{
  if(flag566()&&!(B566.ride559&&B566.ride559())){
   const m=schoolRide566();
   if(m){
    const z=typeof st559r==='function'?st559r():null;
    let bus=true;try{const A=typeof homeArea288==='function'?homeArea288():null;bus=!A||!!A.bus;}catch(e){}
    let t=fill566(bus||!X566.read.schoolFar?X566.read.school:X566.read.schoolFar,{M:m}); /* 566 по проверке: без автобуса — «в соседнем посёлке» */
    if(z&&z.read&&typeof T559!=='undefined'){const b=z.rd&&typeof bookById559==='function'?bookById559(z.rd.id):null;t+=' '+(b?fill566(T559.read.book,{B:b.title,A:b.author||''}):T559.read.noBook);}
    return t;
   }
  }
 }catch(e){console.error(e);}
 return B566.readText559.apply(this,a);
};
if(B566.actionCatalog24)actionCatalog24=function(...a){
 const list=B566.actionCatalog24.apply(this,a);
 try{
  if(flag566()&&Array.isArray(list)&&schoolRide566()){const it=list.find(x=>x&&x.id==='read559');if(it)it.reason='';}
 }catch(e){console.error(e);}
 return list;
};

/* ---------- 3. Наследник до 18: бабушки и дедушки 559 до решения «где жить» ---------- */
function grandOn566(){return flag566()&&typeof grand559==='function'&&(typeof flag559!=='function'||flag559());}
if(B566.finishTransform274)finishTransform274=function(F,...rest){
 try{
  // До всех прежних обёрток: base решает, где живёт ребёнок (minorHome274), — бабушка и дедушка уже должны быть в древе.
  // grand559 ставит F.grand559 — обёртка 559 после base второй раз ничего не добавит; родители, которых заведёт 274.2
  // (у героя их не было), — по-прежнему после base, как в 559.
  if(F&&fin566(F.age,99)<18&&grandOn566()){const keep=s;s=F;try{grand559(F);}finally{s=keep;}}
 }catch(e){console.error(e);}
 // 566 по проверке: союз бабушки и дедушки 559 помечен legacy, а base (continue274) берёт «союз родителей героя» как
 // первый союз с legacy — без своих родителей в союзе он принял бы за него союз бабушки и дедушки (separation132 при
 // овдовевшей бабушке). На время base пометку прячем — как было, когда 559 заводил их после base.
 const hid=[];
 try{for(const u of (F&&F.family27&&F.family27.unions)||[])if(u&&u.legacy&&String(u.id).startsWith('union559-')&&F.grand559&&Array.isArray(F.grand559.ids)&&F.grand559.ids.includes(u.a)){u.legacy=false;hid.push(u);}}catch(e){console.error(e);}
 try{return B566.finishTransform274.call(this,F,...rest);}
 finally{for(const u of hid)u.legacy=true;}
};
// Список продолжения (только чтение): ребёнку «приёмная семья», а у родителя в древе нет родителей — их заведёт 559.
if(B566.minorHome274)minorHome274=function(st,g,p,...rest){
 const r=B566.minorHome274.call(this,st,g,p,...rest);
 try{
  if(r&&r.kind==='foster'&&p&&p.id!=='player'&&grandOn566()&&g&&g.parents){
   const pars=[...(g.parents.get(p.id)||[])];
   if(pars.length&&!pars.some(id=>String(id).startsWith('virtual:'))&&pars.some(id=>!(g.parents.get(id)||new Set()).size))
    return {...r,kind:'foster',grand566:1,text:X566.grand.text};
  }
 }catch(e){console.error(e);}
 return r;
};
try{if(typeof s!=='undefined'&&s&&s.inf294&&!s.dead)mark566('open');}catch(e){}
