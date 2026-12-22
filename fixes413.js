'use strict';
// 413 «Тихие поздравления» (решение владелицы 22.12): записи о днях рождения и годовщинах близких занимали около трети
// «Истории». В «Истории» остаются только:
//  - круглые и «полукруглые» даты: возраст человека (или годы пары) кратен 5;
//  - годовщины свадьбы — все;
//  - «Забыли · Имя» (забытая дата с обидой) — как было;
//  - первый день рождения партнёра после начала отношений.
// Остальные поздравления — тихие: выбор, деньги, обида, отношения, память — всё как было, нет только строки. Это
// личные даты 359 (день рождения партнёра и родителей, годовщина пары не в браке), дни рождения близких 361 (подарок
// «Подарок · Имя», в том числе выбор 401) и встреча на дне рождения друга или родни (occasion54). Дни рождения своих
// детей до 18 и свой — не тронуты.
// Тихо — это класс «рутина» режиссёра 277 на время записи (источник quiet413 в контексте, правило — только для этих
// заголовков). У героя 382 «Вы решили сами» о тихом поздравлении не пишется вместо убранной строки.
// Под navigator.webdriver всё выключено, пока тест не задал window.__fix413On. Отрисовка не пишет, случайные числа игры
// не тратятся, верхних let/var нет. Состояние — только s.fix413.first {id партнёра: тик его первого дня рождения}.
const cfg413={step:5};
const B413={};
for(const k of ['pdDo359','pdMiss359','closePick361','giftPick401','finishTask','decide382','transformLife274'])B413[k]=typeof window[k]==='function'?window[k]:null;
function on413(){try{return !(typeof navigator!=='undefined'&&navigator.webdriver)||!!window.__fix413On;}catch(e){return false;}}
function t413(){return s?.clock?.ticks??0;}
function round413(n){return Number.isInteger(n)&&n>0&&n%cfg413.step===0;}
// Возраст на день рождения близкого (361): у кого записан месяц рождения (bio27.born) — возраст в карточке (он растёт в ваш
// день рождения и к своему месяцу уже новый); без него — тот же, что показывает окно «Общение»: возраст + 1.
function age413(p){return Number.isFinite(p?.bio27?.born)?p.age:(p?.age??0)+1;}
// Первый день рождения партнёра после начала отношений: пара началась не раньше года назад (s.wed359.pt — тик начала,
// -1 — пара была ещё до снимка) и его день рождения ещё не был.
function first413(p){
 if(!p||s.fix413?.first?.[p.id]!=null)return false;
 const pt=s.wed359?.pt?.[p.id];
 return pt==null||(pt>=0&&t413()-pt<=12);
}
function partner413(p){try{return !!p&&currentPartner()?.id===p.id;}catch(e){return false;}}
function mark413(p){if(!p)return;const z=s.fix413??={first:{}};z.first??={};z.first[p.id]??=t413();}
// Личная дата 359: 'an' — свадьба, все; 'mt' — пара не в браке; 'pb' — день рождения партнёра или родителя.
function pdQuiet413(x){
 if(!x||x.kind==='an')return false;
 if(x.kind==='mt')return !round413(x.n);
 if(x.kind==='pb'){if(partner413(x.p)&&first413(x.p))return false;return !round413(x.p?.age);}
 return false;
}
function closeQuiet413(e){return !!e?.p&&!round413(age413(e.p));}
function occasion413(t){
 if(t?.kind!=='occasion54')return false;
 const q=s.events54?.invitations?.find(q=>q.id===t.occasion54);
 if(!q||q.kind!=='birthday'||q.jub340)return false; // юбилей 340 — круглый сам
 const p=(s.people||[]).find(p=>p.id===q.host);
 return !!p&&!round413(p.age);
}
// Запись внутри fn с этими заголовками — рутина (в «Историю» не идёт).
function quiet413(fn){
 if(typeof ctx277==='undefined'||!Array.isArray(ctx277))return fn();
 ctx277.push('quiet413');
 try{return fn();}finally{const i=ctx277.lastIndexOf('quiet413');if(i>=0)ctx277.splice(i,1);}
}
try{if(typeof recordRules277!=='undefined'&&Array.isArray(recordRules277))recordRules277.unshift(['routine',{fn:'quiet413',re:/^(День рождения|Годовщина|Подарок) · /}]);}catch(e){console.error(e);}

// ---------- 359: личные даты ----------
if(B413.pdDo359)pdDo359=function(key,how,...a){
 if(!on413())return B413.pdDo359.call(this,key,how,...a);
 let x=null,q=false;
 try{x=pdNow359().find(y=>y.key===key)||null;q=pdQuiet413(x);}catch(e){console.error(e);}
 const run=()=>B413.pdDo359.call(this,key,how,...a);
 const r=q?quiet413(run):run();
 try{if(r&&x?.kind==='pb'&&partner413(x.p))mark413(x.p);}catch(e){console.error(e);}
 return r;
};
// Первый день рождения прошёл и без поздравления (забыли) — следующий уже не первый.
if(B413.pdMiss359)pdMiss359=function(x,chosen,...a){
 const r=B413.pdMiss359.call(this,x,chosen,...a);
 try{if(on413()&&x?.kind==='pb'&&partner413(x.p))mark413(x.p);}catch(e){console.error(e);}
 return r;
};

// ---------- 361 и 401: дни рождения близких ----------
if(B413.closePick361)closePick361=function(key,how,...a){
 if(!on413()||how!=='gift')return B413.closePick361.call(this,key,how,...a);
 let q=false;try{q=closeQuiet413(closeNow361().find(x=>x.key===key));}catch(e){console.error(e);}
 const run=()=>B413.closePick361.call(this,key,how,...a);
 return q?quiet413(run):run();
};
if(B413.giftPick401)giftPick401=function(c,kind,...a){
 if(!on413()||c?.m!=='close')return B413.giftPick401.call(this,c,kind,...a);
 let q=false;try{q=closeQuiet413(find401(c));}catch(e){console.error(e);}
 const run=()=>B413.giftPick401.call(this,c,kind,...a);
 return q?quiet413(run):run();
};

// ---------- День рождения друга или родни (occasion54) ----------
if(B413.finishTask)finishTask=function(t,...a){
 let q=false;try{q=on413()&&occasion413(t);}catch(e){console.error(e);}
 if(!q)return B413.finishTask.call(this,t,...a);
 delete t.self408; // приписка 408 «Решили сами» — к записи, которой нет: отдельной записи вместо неё не нужно
 return quiet413(()=>B413.finishTask.call(this,t,...a));
};

// ---------- 382: «Вы решили сами» о тихом поздравлении ----------
// Что решает герой — тихое ли поздравление (до нажатия: после пункта уже нет).
function itemQuiet413(it){
 const k=it?.ref?.kind,id=String(it?.ref?.id??'');
 if(k==='w359')return pdQuiet413(pdNow359().find(y=>y.key===id));
 if(k==='b361'&&id.startsWith('c|'))return closeQuiet413(closeNow361().find(x=>x.key===id));
 if(k==='occasion54')return occasion413({kind:'occasion54',occasion54:it.ref.id});
 return false;
}
if(B413.decide382)decide382=function(it,K,...a){
 let q=false;try{q=on413()&&itemQuiet413(it);}catch(e){console.error(e);}
 const res=B413.decide382.call(this,it,K,...a);
 // Развилка тихая (quiet): без записи варианта 382 написал бы «Вы решили сами» о тратах и часах. Для тихого
 // поздравления — считаем, что запись была.
 if(q&&res?.tr&&!res.tr.logged)res.tr={...res.tr,logged:true,spent:0,hours:0};
 return res;
};

// Продолжение 274: дни рождения партнёров прежнего героя.
if(B413.transformLife274)transformLife274=function(F,O,...rest){
 const out=B413.transformLife274.call(this,F,O,...rest);
 try{if(F&&F!==O&&F.fix413)delete F.fix413;}catch(e){console.error(e);}
 return out;
};
