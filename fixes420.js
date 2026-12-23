'use strict';
// 420 «Сверка №27». Числа и слова — fixes420-data.js. Отчёты проверяющих — CHANGES-420.txt.
// A. Ход жизни и деньги (под navigator.webdriver — только с window.__fix420On):
//  1. Свои планы 385/412 видят «где герой» 416 (план призыва 333 без ответа, отложенный приговор, языковая программа):
//     free385 — heroAway416; шаг на месяц службы или стражи не задумывается; в месяц перед службой и на службе шаг
//     тихо уходит (без «Не вышло» и паузы на 24 мес.); решения 382/385/386 в месяц перед службой не начинают дел с часами.
//  2. Решение героя 382 не принимает оффер, на который по неделе 276 не выйти (canStart382 — как startJob16).
//  3. Прогноз 411 видит ещё решения 382: подарок транспорта (содержание с месяца решения), «Нанять помощника» (плата
//     каждый месяц), свой день рождения, новоселье и поздравления 359 (разовая трата).
//  4. «Свой план · Подать на учёбу» в 16–17: проверка — та же оплата, что спишет (expenseParts23); родителям не хватает —
//     сбор из своих денег героя.
//  5. «Присоединиться к семье» на службе — серая с причиной 417.
//  6. Переезд семьи не начинает родитель, который на заработках 410.
//  7. Перевод 410, отложенный к следующему месяцу, при продолжении 274 возвращается отправителю (откат — fixes27590-q.js).
//  8. Разовая трата больше cfg420.bigMonths месяцев расходов — запись «Крупный расход · …».
//  9. Свой день рождения, решённый героем 382, — припиской к записи праздника, а не отдельной записью; поздравление 359
//     без записи — без голой «Вы решили сами».
// 10. «Часть обязательного счёта не оплачена» — одна запись в месяц, та же сумма — не чаще раза в cfg420.billGap мес.
// 11. «Отпуск дома» — дома для «где герой» 278 (как у 416).
// 12. Проводник 404/405/406 на службе: вопросы, чьи цели закрывает 417, — причина «Вы на службе до …».
// 13. Подарок своему ребёнку 401, пока вы не дома: «можно спросить» не показывается, ребёнок — не «дома».
// B. Экран и тексты: неразрывный пробел перед валютой в окнах 41x; одна подпись срока службы для 416 и 417; «Сообщить о
//    проблеме» — кнопки на первом экране; короче кнопка у часов на узком экране; подпись над заголовком; мелочи CSS.
// Отрисовка не пишет в s, Math.random игры не тратится, верхних let/var нет.
const B420={};
for(const k of ['free385','ready385','cost385','ready412','canStart382','predictRow411','at27514','payApplication231','beginFamilyMove',
 'transformLife274','advanceMonth','write382','bday359','log','heroTripAt278','block404','giftMenu401','giftPick401','show','why417',
 'reportMenu414','chipText351','ageMenu405','faqSeg404','requestPet38','joinClub19','startEnterprise152','startDate18','start343'])
 B420[k]=typeof window[k]==='function'?window[k]:null;
const Z420={cap:0};
function on420(){try{return !(typeof navigator!=='undefined'&&navigator.webdriver)||!!window.__fix420On;}catch(e){return false;}}
function t420(){return s?.clock?.ticks??0;}
function fin420(v,d=0){v=Number(v);return Number.isFinite(v)?v:d;}
function fill420(t,o={}){return String(t??'').replace(/\{([A-Za-z]+)\}/g,(m,k)=>o[k]!=null?String(o[k]):m);}
function st420(){const z=s.fix420??={v:420};z.bill??={};return z;}
function away420(t){try{return typeof heroAway416==='function'?heroAway416(t):null;}catch(e){return null;}}
function svc420(t){const A=away420(t);return A&&A.why==='service'?A:null;}
function autoDec420(){
 try{return (typeof D382==='object'&&D382.dec>0)||(typeof Z385==='object'&&Z385.dec>0)||(typeof Z386==='object'&&Z386.dec>0);}catch(e){return false;}
}

// ======================= 1. Свои планы и «где герой» =======================
if(B420.free385)free385=function(t,...a){
 const r=B420.free385.call(this,t,...a);
 if(r||!on420())return r;
 try{const T=Number.isFinite(t)?t:t420();if(away420(T))return 'away';}catch(e){}
 return r;
};
// Шаг на месяц службы или стражи не задумывается: план не ставится, если в окне до шага (с запасом на сдвиги) герой не дома.
function blockedWin420(lead,shift){
 const T=t420();
 for(let k=1;k<=lead+shift;k++){const A=away420(T+k);if(A&&cfg420.awayWhy.includes(A.why))return true;}
 return false;
}
function wrapCands420(obj,lead,shift){
 if(!obj||typeof obj!=='object')return;
 for(const k of Object.keys(obj)){
  const f=obj[k];if(typeof f!=='function'||k==='quit')continue;
  obj[k]=function(...a){
   const c0=f.apply(this,a);
   try{if(c0&&on420()&&blockedWin420(fin420(c0.lead,lead()),shift()))return null;}catch(e){console.error(e);}
   return c0;
  };
 }
}
try{if(typeof cands385==='object')wrapCands420(cands385,()=>fin420(plans385Cfg?.lead,6),()=>fin420(plans385Cfg?.shift,2));}catch(e){console.error(e);}
try{if(typeof cands412==='object')wrapCands420(cands412,()=>6,()=>fin420(plans412Cfg?.shift,2));}catch(e){console.error(e);}
// На службе или со следующего месяца — шаг тихо уходит (без «Не вышло · …» и паузы на 24 месяца).
function dutyStep420(pl,t){
 if(!pl||pl.k==='quit'||!on420())return false;
 const T=Number.isFinite(t)?t:t420();
 return !!(svc420(T)||svc420(T+1));
}
if(B420.ready385)ready385=function(pl,cash,t,...a){
 try{if(dutyStep420(pl,t))return 'gone';}catch(e){}
 // 4. Подача на учёбу в 16–17: та же оплата, что спишет apply16.
 try{
  if(on420()&&pl?.k==='study'&&fin420(s.age)<18){
   const r=B420.ready385.call(this,pl,cash,t,...a);
   if(r!=='money')return r;
   return payable420(fee420())?'':'money';
  }
 }catch(e){console.error(e);}
 return B420.ready385.call(this,pl,cash,t,...a);
};
if(B420.ready412)ready412=function(pl,cash,t,...a){
 try{if(dutyStep420(pl,t))return 'gone';}catch(e){}
 return B420.ready412.call(this,pl,cash,t,...a);
};
// Решения 382, шаги 385/386: в месяц перед службой и на службе дела с часами не начинаются (игроку та же кнопка серая).
for(const k of ['requestPet38','joinClub19','startEnterprise152','startDate18','start343']){
 if(!B420[k])continue;
 window[k]=function(...a){
  try{if(on420()&&autoDec420()&&(svc420(t420())||svc420(t420()+1)))return false;}catch(e){}
  return B420[k].apply(this,a);
 };
}

// ======================= 2. Оффер, на который не выйти по неделе =======================
function weekOk420(v){
 try{
  if(typeof week276!=='function'||typeof gateNumbers276!=='function'||typeof workHoursNow276!=='function')return true;
  const h=fin420(v.hours28,40)||40,road=fin420(typeof commuteFor16==='function'?commuteFor16(v):0)*10/60*Math.min(1,h/40),L=week276();
  const add=h+road-fin420(workHoursNow276(L));
  return !(add>0)||gateNumbers276(L,{label:'',hours:add,area:'work',skip:{work:true}}).fits;
 }catch(e){return true;}
}
// Почему не идёт: своя причина «неделя не сходится», а не «выйти на это место сейчас нельзя».
function weekWhy420(v){
 try{
  const h=fin420(v.hours28,40)||40,road=fin420(typeof commuteFor16==='function'?commuteFor16(v):0)*10/60*Math.min(1,h/40),L=week276();
  const add=h+road-fin420(workHoursNow276(L)),g=gateNumbers276(L,{label:'',hours:add,area:'work',skip:{work:true}});
  const top=(L.lines||[]).filter(l=>l&&l.kind==='commitment'&&l.area!=='work'&&l.hours>=1).sort((a,b)=>b.hours-a.hours).slice(0,2)
   .map(l=>String(l.label||'').split(' · ')[0].toLowerCase()+' '+Math.round(l.hours)+' ч');
  return fill420(top.length?T420.weekWhy:T420.weekWhy0,{L:top.join(', '),N:Math.max(1,Math.round(fin420(g.miss)))});
 }catch(e){return T420.weekWhy0.replace('{N}','');}
}
if(typeof yesWhy382==='function'){const B=yesWhy382;yesWhy382=function(K,it,...a){
 const r=B.call(this,K,it,...a);
 try{
  const v=it?.q?.vacancy;
  if(r==='x.cant'&&on420()&&K?.ctx==='job'&&v&&B420.canStart382&&B420.canStart382(v)&&!weekOk420(v)&&typeof char382T==='object'){
   char382T.why['x.week420']=weekWhy420(v);return 'x.week420';
  }
 }catch(e){console.error(e);}
 return r;
};}
if(B420.canStart382)canStart382=function(v,...a){
 const r=B420.canStart382.call(this,v,...a);
 if(!r||!on420())return r;
 return weekOk420(v);
};

// ======================= 3. Прогноз 411: ещё решения героя =======================
// Окно развилки — те же подписи и серые, что на экране (только чтение): show на время вызова — ловушка, Math.random —
// своя заглушка, карточка 273 и таблица «Подробнее» — как были.
// 420 (проверка): опенеры окон (обёртки elderMenu58, vehicleGiftMenu56 и др.) пишут прямо в #modal и в s — на время
// снимка #modal для них — пустое отсоединённое окно, s и состояние страницы возвращаются (snap351/back351, pageSnap351),
// render, save, тосты, таймеры и микрозадачи — заглушки (как у пробы 351).
const QUIET420=['render','save','toast','closeModal','resolvePending','settleChoice','flushSave264','setTimeout','setInterval','requestAnimationFrame','queueMicrotask','confirm','alert','prompt'];
function domSwap420(){
 if(typeof document==='undefined')return null;
 const D=document,gi=D.getElementById,qs=D.querySelector,qa=D.querySelectorAll,dummy=D.createElement('dialog');dummy.id='modal';
 const sub=sel=>{const r=String(sel).replace(/(^|[\s,>])(dialog)?#modal\b/g,'$1').trim();return r;};
 D.getElementById=function(id){return id==='modal'?dummy:gi.call(D,id);};
 D.querySelector=function(sel){if(typeof sel==='string'&&sel.includes('#modal')){const r=sub(sel);return r?dummy.querySelector(r):dummy;}return qs.call(D,sel);};
 D.querySelectorAll=function(sel){if(typeof sel==='string'&&sel.includes('#modal')){const r=sub(sel);return r?dummy.querySelectorAll(r):[dummy];}return qa.call(D,sel);};
 return ()=>{D.getElementById=gi;D.querySelector=qs;D.querySelectorAll=qa;};
}
function cap420(run){
 const sh=show,mr=Math.random,hc=typeof nextCard273!=='undefined',hd=typeof nextDetail20!=='undefined';
 const nc=hc?nextCard273:null,nd=hd?nextDetail20:null,S0=s;
 const seen=typeof snap351==='function'?snap351(S0):null,page=typeof pageSnap351==='function'?pageSnap351():null;
 const keep={};for(const k of QUIET420)keep[k]=window[k];
 const hasDry=typeof dry351!=='undefined',hasTrk=typeof trk351!=='undefined',T351=hasTrk?trk351:null;
 let got=null,undoDom=null;
 show=function(title,text,opts){if(!got)got={title:String(title||''),opts:Array.isArray(opts)?opts:[]};};
 Math.random=()=>.5;Z420.cap++;
 try{
  for(const k of QUIET420)try{window[k]=k==='confirm'?()=>false:k==='setTimeout'||k==='setInterval'?()=>0:function(){};}catch(e){}
  if(hasDry)dry351++;if(hasTrk)trk351=null;
  undoDom=domSwap420();
  try{run();}catch(e){}
 }finally{
  try{if(undoDom)undoDom();}catch(e){}
  show=sh;Math.random=mr;Z420.cap--;
  for(const k of QUIET420)try{if(window[k]!==keep[k])window[k]=keep[k];}catch(e){}
  try{if(s!==S0)s=S0;if(seen)back351(seen);}catch(e){console.error(e);}
  try{if(page)pageBack351(page);}catch(e){console.error(e);}
  if(hasDry)dry351--;if(hasTrk)trk351=T351;
  if(hc)nextCard273=nc;if(hd)nextDetail20=nd;
 }
 if(!got)return null;
 let o=got.opts.filter(x=>x&&!x.hidden);
 try{if(typeof gray417==='function'&&(typeof on417!=='function'||on417()))o=gray417(got.title,o);}catch(e){}
 return o.map((x,i)=>({i,label:String(x.label||''),hint:String(x.hint||''),dis:!!x.disabled}));
}
function at420(d,cash,fn){
 const x=s.clock,tk=x.ticks,c0=s.cash;
 try{x.ticks=d;if(Number.isFinite(cash))s.cash=cash;return fn();}
 finally{x.ticks=tk;s.cash=c0;}
}
function open420(it){
 const r=it.ref,id=r.id;
 if(r.kind==='vehicle56')return ()=>vehicleGiftMenu56(id);
 if(r.kind==='elder58')return ()=>elderMenu58(it.q?.person);
 if(r.kind==='w359'){
  if(id==='bd')return typeof bdMenu359==='function'?()=>bdMenu359():null;
  if(id==='hw')return typeof hwMenu359==='function'?()=>hwMenu359():null;
  if(id==='eng')return null;
  return typeof pdMenu359==='function'?()=>pdMenu359(id):null;
 }
 return null;
}
function cost420(label){try{return typeof cost382==='function'?cost382(label,''):{one:0,month:0};}catch(e){return {one:0,month:0};}}
function given420(p){try{return typeof given27536==='function'?given27536(p)||p.name:String(p?.name||'').split(' ')[0];}catch(e){return p?.name||'';}}
function decide420(M,key,it,K,d,cash,k){
 const D=M.p420.dec;
 if(D[key])return D[key];
 const op=open420(it);if(!op)return D[key]={p:null,k};
 const opts=at420(d,cash,()=>cap420(op))||[];
 let p=null;try{p=typeof choose411==='function'?choose411(K,it,opts,d,cash):null;}catch(e){p=null;}
 return D[key]={p,k,it,d};
}
function w359Line420(it,p,ctx,rowT){
 const v=cost420(p.label).one;if(!(v>0))return;
 let T=T420.line.bday;
 if(it.ref.id!=='bd'&&it.ref.id!=='hw'){try{const x=at420(it.expires-1,null,()=>pdNow359().find(y=>y.key===it.ref.id));if(x)T=pdTitle359(x);}catch(e){}}
 else if(it.ref.id==='hw')T=(typeof T359==='object'&&T359.hw?.item)||T;
 const O=typeof clean382==='function'?clean382(p.label):p.label;
 ctx.lines.push({id:'pick420',label:fill420(T420.line.pd,{T}),v,note:fill420(T420.line.note,{O})});
}
function predict420(ctx){
 const d=ctx.T+ctx.k-1,rowT=ctx.T+ctx.k,cash=ctx.cash;
 const M=typeof memo411==='function'?memo411(ctx.T):null;if(!M)return;
 M.p420??={dec:{},car:null,elder:{}};
 const t0=Number.isFinite(s.char382?.t0)?s.char382.t0:ctx.T;
 if(d<t0)return;
 const have=new Set();
 for(const P of ctx.items||[]){
  const r=P.it?.ref;if(!r)continue;
  have.add(r.kind+':'+r.id);
  if(P.d!==d)continue;
  const K=P.K;if(!K||!['car','elder','birthday'].includes(K.key))continue;
  if(K.key==='birthday'&&r.kind!=='w359')continue;
  const key=r.kind+':'+r.id,D=decide420(M,key,P.it,K,d,cash,ctx.k),p=D.p;
  if(!p)continue;
  if(K.key==='car'){
   if(p.grp==='yes'&&!M.p420.car){
    M.p420.car={k:ctx.k,gid:r.id};
    let N='';try{const q=s.transport56?.gifts?.find(g=>g.id===r.id);N=q?vehicleModel56(q.model)?.name||'':'';}catch(e){}
    if(typeof note411==='function')note411(rowT,fill420(T420.note.car,{N}));
   }
  }else if(K.key==='elder'){
   const pid=P.it.q?.person,pp=typeof living==='function'?living(pid):null;
   if(pp&&/^Нанять помощника/.test(String(p.label))&&!M.p420.elder[pid]){
    let fee=0;try{fee=fin420(elderCareFee58(pp));}catch(e){}
    let need=0;try{need=fin420(typeof need27561==='function'?need27561(pp):pp.aging58?.need);}catch(e){} /* 420: чистое чтение, без updateAging58 */
    M.p420.elder[pid]={k:ctx.k,fee,need};
    if(typeof note411==='function')note411(rowT,fill420(T420.note.elder,{N:given420(pp),X:money(cost420(p.label).month||fee)}));
   }
  }else if(D.k===ctx.k)w359Line420(P.it,p,ctx,rowT);
 }
 // Будущие месяцы: свой день рождения и поздравления 359 — по календарю (пункт появится в свой месяц и решится в нём же).
 if(ctx.k<2||!K382?.birthday||typeof pdList359!=='function')return;
 const z=typeof rd359==='function'?rd359():null;
 at420(d,cash,()=>{
  const list=[];
  try{
   if(typeof bdOpen359==='function'&&bdOpen359()&&!(z?.bd?.age===s.age+1)){
    const dist=((fin420(typeof heroBm359==='function'?heroBm359():s.birthMonth)-fin420(s.clock.month))%12+12)%12;
    if(dist===1)list.push({ref:{kind:'w359',id:'bd'},q:{person:'player',kind:'w359',status:'offered'},title:'',expires:d+1});
   }
   for(const x of pdList359(d,fin420(s.clock.month),s.year))if(!z?.dt?.[x.key])list.push({ref:{kind:'w359',id:x.key},q:{person:x.p.id,kind:'w359',status:'offered'},title:'',expires:d+1});
  }catch(e){}
  for(const it of list){
   const key=it.ref.kind+':'+it.ref.id;if(have.has(key))continue;
   try{if(typeof snoozed270==='function'&&snoozed270(it.ref,it.q))continue;}catch(e){}
   const D=decide420(M,key,it,K382.birthday,d,cash,ctx.k);
   if(D.p&&D.k===ctx.k)w359Line420(it,D.p,ctx,rowT);
  }
 });
}
if(B420.predictRow411)predictRow411=function(ctx,...a){
 const r=B420.predictRow411.call(this,ctx,...a);
 try{if(on420()&&typeof pickOn411==='function'&&pickOn411())predict420(ctx);}catch(e){console.error(e);}
 return r;
};
// Месяцы после решения: подаренный транспорт — ваш (содержание — строкой «Машина и транспорт»), помощник — договорённость
// (строка «Уход за родными»): на время расчёта месяца прогноза, потом всё как было.
function apply420(k){
 const M=typeof Z411==='object'?Z411.memo:null,P=M?.p420;
 if(!P||M.s!==s)return null;
 const undo=[];
 try{
  const c=P.car;
  if(c&&k>=c.k&&s.transport56){
   const q=s.transport56.gifts?.find(g=>g.id===c.gid);
   if(q){
    let v=q.vehicle?s.transport56.vehicles.find(x=>x.id===q.vehicle):null;
    if(v&&v.owner!=='player'){const o=v.owner;v.owner='player';undo.push(()=>{v.owner=o;});}
    else if(!v){
     const m=vehicleModel56(q.model);
     if(m){const nv={id:'pred420',model:m.id,kind:m.kind,owner:'player',country:q.country,city:q.city,area:'suburb',priceCountry:q.country,paidPrice:q.price,boughtCondition:100,condition:100,year:s.year,acquired:t420(),status:'owned',history:[]};
      s.transport56.vehicles.push(nv);undo.push(()=>{const i=s.transport56.vehicles.indexOf(nv);if(i>=0)s.transport56.vehicles.splice(i,1);});}
    }
   }
  }
  for(const [pid,e] of Object.entries(P.elder||{})){
   if(!(k>=e.k))continue;
   const p=typeof living==='function'?living(pid):null;if(!p||!p.aging58)continue;
   const c0=p.aging58.care;if(c0&&c0.mode==='servicePlayer'&&c0.status==='active')continue;
   p.aging58.care={mode:'servicePlayer',status:'active',fee:e.fee,country:p.country,city:p.city18||(cities?.[p.country]||[])[0],hours:e.need,lastPaid:-1,pred420:1};
   undo.push(()=>{p.aging58.care=c0;});
  }
 }catch(e){console.error(e);}
 return undo;
}
if(B420.at27514)at27514=function(k,fn,...rest){
 if(!on420()||typeof fn!=='function')return B420.at27514.call(this,k,fn,...rest);
 const w=function(...a){
  let undo=null;
  try{undo=apply420(k);}catch(e){undo=null;}
  try{return fn.apply(this,a);}finally{if(undo)for(let i=undo.length-1;i>=0;i--)try{undo[i]();}catch(e){}}
 };
 return B420.at27514.call(this,k,w,...rest);
};

// ======================= 4. Сбор за заявку в 16–17 =======================
function fee420(){try{return c().cost*.003;}catch(e){return 0;}}
function parts420(v){try{return typeof expenseParts23==='function'?expenseParts23(v):null;}catch(e){return null;}}
// Можно ли заплатить так же, как спишет apply16: деньгами взрослых, а не хватает — своими (с 16 лет).
function own420(v){return fin420(s.age)>=16&&fin420(s.age)<18&&fin420(s.cash)>=v&&!parts420(v);}
function payable420(v){return !!parts420(v)||own420(v);}
if(B420.payApplication231)payApplication231=function(fee,programId,...a){
 try{
  if(on420()&&s&&s.age<18&&own420(fee)){
   const g=s.family17?.educationPlans231?.[programId];
   if(!(g&&typeof living==='function'&&living(g.parentId))){s.cash-=fee;s.clock.spent=fin420(s.clock.spent)+fee;return true;}
  }
 }catch(e){console.error(e);}
 return B420.payApplication231.call(this,fee,programId,...a);
};
// Прогноз: сбор из своих денег — строкой месяца шага (как у взрослого).
if(B420.cost385)cost385=function(pl,...a){
 const r=B420.cost385.call(this,pl,...a);
 try{if(on420()&&pl?.k==='study'&&fin420(s.age)<18&&own420(fee420()))return fee420();}catch(e){}
 return r;
};

// ======================= 5. «Присоединиться к семье» на службе =======================
try{if(typeof R417!=='undefined'&&Array.isArray(R417))R417.push({t:/^Поехать вслед за семь/,l:/^Присоединиться/,now:1});}catch(e){console.error(e);}

// ======================= 6. Переезд семьи — не с родителем на заработках =======================
if(B420.beginFamilyMove)beginFamilyMove=function(parent,country,...a){
 try{
  if(on420()&&parent&&typeof episode410==='function'){
   const T=t420(),from=parent.country;
   const group=(s.people||[]).filter(p=>p&&p.alive&&p.country===from&&(['Мать','Отец'].includes(p.role)||['Брат','Сестра'].includes(p.role)&&p.age<18));
   if(group.some(p=>episode410(p,T)))return;
  }
 }catch(e){console.error(e);}
 return B420.beginFamilyMove.call(this,parent,country,...a);
};

// ======================= 7. Перевод 410 при продолжении 274 =======================
if(B420.transformLife274)transformLife274=function(F,O,...r){
 try{
  if(F&&O&&F!==O&&O.ofw410?.c){
   for(const c of Object.values(O.ofw410.c)){
    const v=fin420(c?.hold);if(!(v>0))continue;
    const p=(O.people||[]).find(x=>x&&x.id===c.id);
    if(p&&p.alive!==false){let k=1;try{k=fin420(fxRate86(c.o,p.country),1)||1;}catch(e){}p.privateCash=fin420(p.privateCash)+v*k;}
    c.hold=0;
   }
  }
 }catch(e){console.error(e);}
 return B420.transformLife274.call(this,F,O,...r);
};

// ======================= 8, 9, 10: после хода месяца, записи =======================
function monthCost420(){try{return Math.max(1,c().cost/12);}catch(e){return 1;}}
function big420(){
 const z=s?.chg351,T=t420();
 if(!z||z.t!==T||z.cc!==s.country||!z.cash||z.cash.moved)return;
 const lim=cfg420.bigMonths*monthCost420();
 const skip=[...cfg420.bigSkip];try{if(typeof T351==='object')skip.push(T351.calc,T351.rest);}catch(e){}
 for(const [L,v] of z.cash.other||[]){
  if(!(v<-lim)||skip.includes(L))continue;
  const st=st420();if(st.big===T)return;
  st.big=T;
  try{log(fill420(T420.bigTitle,{L}),fill420(T420.bigText,{L,X:money(-v),N:cfg420.bigMonths}),'Финансы',true);}catch(e){console.error(e);}
  return;
 }
}
if(B420.advanceMonth)advanceMonth=function(...a){
 const out=B420.advanceMonth.apply(this,a);
 try{if(on420()&&s&&!s.dead)big420();}catch(e){console.error(e);}
 return out;
};
// 9. Свой день рождения, решённый героем: приписка ждёт записи праздника; поздравление без записи — без голой записи.
if(B420.write382)write382=function(title,text,tag,...a){
 try{
  const c=on420()&&typeof D408==='object'?D408.cur:null,r=c?.it?.ref;
  if(r&&r.kind==='w359'&&c.K?.key==='birthday'){
   if(r.id==='bd'){const w=typeof why408==='function'?why408():'';st420().bd={age:fin420(s.age)+1,w,key:r.kind+':'+r.id};}
   return;
  }
 }catch(e){console.error(e);}
 return B420.write382.call(this,title,text,tag,...a);
};
if(B420.bday359)bday359=function(age,...a){
 const z=on420()&&s?.fix420?.bd,head=s?.log?.[0];
 const out=B420.bday359.call(this,age,...a);
 try{
  if(z){
   if(z.age===age){
    const e=s.log?.[0];
    if(e&&e!==head&&/^Ваш день рождения/.test(String(e.title||''))&&typeof amend408==='function')amend408(e,z.w,z.key);
   }
   if(z.age<=age)delete s.fix420.bd;
  }
 }catch(e){console.error(e);}
 return out;
};
// 10. Неоплаченный обязательный счёт: одна запись в месяц, та же сумма по тому же счёту — не чаще раза в billGap мес.
if(B420.log)log=function(title,text,...a){
 try{
  if(title==='Часть обязательного счёта не оплачена'&&on420()&&s&&!s.dead){
   const T=t420(),z=st420(),tx=String(text||''),kind=tx.split(':')[0],due=(tx.match(/ из ([^.]+)\./)||[])[1]||'';
   const prev=z.bill[kind];
   if(prev&&T-prev.t<cfg420.billGap&&prev.due===due)return;
   const e0=s.log?.[0];
   if(z.billT===T&&e0&&e0.title===title){e0.text=String(e0.text||'').replace(/\s+$/,'')+' '+tx;z.bill[kind]={t:T,due};return;}
   const out=B420.log.call(this,title,text,...a);
   if(s.log?.[0]&&s.log[0]!==e0&&s.log[0].title===title){z.billT=T;z.bill[kind]={t:T,due};}
   return out;
  }
 }catch(e){console.error(e);}
 return B420.log.call(this,title,text,...a);
};

// ======================= 11. «Отпуск дома» — дома =======================
if(B420.heroTripAt278)heroTripAt278=function(tr,t,...a){
 if(tr&&tr.stayHome86&&on420())return false;
 return B420.heroTripAt278.call(this,tr,t,...a);
};

// ======================= 12. Проводник на службе =======================
if(B420.block404)block404=function(q,...a){
 const r=B420.block404.call(this,q,...a);
 if(r)return r;
 try{
  if(on420()&&q&&cfg420.duty404.includes(q.id)&&typeof dutyAt417==='function'&&typeof why417==='function'){
   const A=dutyAt417();if(A)return {why:why417(A)};
  }
 }catch(e){console.error(e);}
 return r;
};

// ======================= 13. Подарок своему ребёнку, пока вас нет дома =======================
for(const k of ['giftMenu401','giftPick401']){
 if(!B420[k])continue;
 window[k]=function(c,...a){
  if(on420()&&c&&c.m==='kid'&&typeof withKid416==='function')return withKid416(()=>B420[k].call(this,c,...a));
  return B420[k].call(this,c,...a);
 };
}

// ======================= B. Экран =======================
// 15. Срок службы — последний месяц службы, одной подписью (417 «до конца сентября», 416 «служба до конца сентября»).
function svcEnd420(A,note){
 try{
  if(!A||!Number.isFinite(A.until))return '';
  const M=typeof month273==='function'&&typeof monthOf273!=='undefined'?month273(A.until-1,monthOf273):'';
  return M?fill420(note?T420.svcNote:T420.svcTill,{M}):'';
 }catch(e){return '';}
}
window.svcEnd420=svcEnd420;
if(B420.why417)why417=function(A,...a){
 try{
  const X=A||(typeof dutyAt417==='function'?dutyAt417():null);if(!X)return '';
  const D=svcEnd420(X);if(!D)return B420.why417.call(this,A,...a);
  const T=t420(),now=typeof duty417==='function'?duty417(T):null;
  if(!now)return T417.whySoon.replace('{S}',ym417(T+1,'since')).replace('{D}',D);
  return T417.why.replace('{D}',D);
 }catch(e){return B420.why417.call(this,A,...a);}
};
// 14. Сумма не отрывается от валюты, 19. подпись над заголовком у окон, где нечего выбирать.
const NB420=/^(Что подарить|Агентство · |Помощь · |Свой план · |Наследство · |Животные дома|Вы на службе|Общение · )/;
function nbsp420(L){
 try{const cur=c().currency;if(!cur)return L;const e=cur.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');return String(L).replace(new RegExp('(\\d) ('+e+')','g'),'$1\u00a0$2');}catch(e){return L;}
}
function kick420(lab){
 try{const e=document.querySelector('#modal .eyebrow');if(e&&e.textContent.trim()==='Момент выбора')e.textContent=lab;}catch(e){}
}
if(B420.show)show=function(title,text,opts,...a){
 const T=String(title||'');
 if(Z420.cap)return B420.show.call(this,title,text,opts,...a);
 try{if(NB420.test(T)&&Array.isArray(opts))opts=opts.map(o=>o&&typeof o.label==='string'?{...o,label:nbsp420(o.label)}:o);}catch(e){console.error(e);}
 const out=B420.show.call(this,title,text,opts,...a);
 try{for(const [re,lab] of T420.kick)if(re.test(T)){kick420(lab);break;}}catch(e){}
 return out;
};
if(B420.ageMenu405)ageMenu405=function(...a){const r=B420.ageMenu405.apply(this,a);kick420(T420.kickAge);return r;};
// 16. «Сообщить о проблеме»: кнопки сразу под вступлением, остальное — под раскрывашкой.
if(B420.reportMenu414)reportMenu414=function(...a){
 const r=B420.reportMenu414.apply(this,a);
 try{
  const d=document.getElementById('modal'),body=d&&d.querySelector('.report414-body'),opt=d&&d.querySelector('.options'),lead=body&&body.querySelector('.lead414');
  if(body&&opt&&lead&&!body.querySelector('.more420')){
   const det=document.createElement('details');det.className='more420';
   const sm=document.createElement('summary');sm.textContent=T420.reportMore;det.appendChild(sm);
   for(const n of [...body.childNodes])if(n!==lead)det.appendChild(n);
   body.appendChild(det);
   body.insertBefore(opt,det);
  }
 }catch(e){console.error(e);}
 return r;
};
// 17. Кнопка у часов на узком экране — короче сумма («+1,5 млн ₩»).
if(B420.chipText351)chipText351=function(...a){
 let narrow=false;try{narrow=typeof window!=='undefined'&&window.innerWidth<=cfg420.chipNarrow;}catch(e){}
 if(!narrow||typeof money351!=='function')return B420.chipText351.apply(this,a);
 const m0=money351;
 money351=function(v,...r){
  const n=Math.abs(fin420(v));let cur='';try{cur=c().currency;}catch(e){}
  if(n>=1e6)return fill420(T420.mln,{X:String(Math.round(n/1e5)/10).replace('.',',')})+'\u00a0'+cur;
  if(n>=1e5)return fill420(T420.thou,{X:String(Math.round(n/1e3))})+'\u00a0'+cur;
  return m0.call(this,v,...r);
 };
 try{return B420.chipText351.apply(this,a);}finally{money351=m0;}
};
// 20. «Найти действие» → «Вопросы»: при смене режима — к началу окна.
if(B420.faqSeg404)faqSeg404=function(...a){
 const r=B420.faqSeg404.apply(this,a);
 try{const d=document.getElementById('modal');if(d)d.scrollTop=0;}catch(e){}
 return r;
};
// 18, 20. Мелочи вида — стилем страницы.
try{
 if(typeof document!=='undefined'&&!document.getElementById('fixes420css')){
  const st=document.createElement('style');st.id='fixes420css';
  st.textContent=[
   /* 20: тур 403 — плавающая пауза не закрывает подсвеченный блок */
   'html.oil393:has(#learn403) .fab39317{visibility:hidden!important}',
   /* 20: «Бюджет» в объявлениях на телефоне — подпись целиком */
   '@media(max-width:600px){html.oil393 #modal .list27525 .main27525>label{flex:1 1 calc(50% - 10px)}html.oil393 #modal .list27525 .main27525 select{max-width:100%;width:100%;text-overflow:clip}}',
   /* 20: пустой блок карточки 273 — без пустой полосы */
   'html.oil393 #modal :is(.options.main273,.need273,.chips273,.top273):empty{display:none!important}',
   /* 16: «Сообщить о проблеме» — раскрывашка */
   '#modal .report414-body details.more420{margin-top:10px}#modal .report414-body details.more420>summary{cursor:pointer;font-weight:600}'
  ].join('\n');
  (document.head||document.documentElement).appendChild(st);
 }
}catch(e){}
