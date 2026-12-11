'use strict';
// 275.93 «Сверка №15» — находки сверки по 281.1, 331, 332 и длинным жизням. Числа и тексты — fixes27593-data.js.
//
//  1. Окно бедствия 331 — главные кнопки на первом экране (было: все варианты в «Подробнее»); у съёмщика с временным
//     жильём — «Вещи и временное жильё · N»; строка срока говорит, что будет без ответа (как решит disExpire331).
//  2. Деньги: прогноз регулярных ставок 281.1 — сила на месяц k = min(6, сила + k − 1), как её поднимает месяц;
//     monthlyBudget на границе «жить нельзя» 331 — аренда на тике списания (разница homeCost T+1 и T); прогноз видит,
//     что решит срок окна бедствия (рассрочка — строкой «Уходит» образа жизни, страховка «как есть» — доходом месяца
//     срока); продолжение 274 у наследника по тому же адресу — «жить нельзя» остаётся (outNow331 сверяет адрес сам).
//  3. Выгорание 281.1: в декрете, на больничном 284 (от sickDays дней) и в отпуске 302 не копится и проходит (месяц —
//     «передышка»), часы s.workHours тогда не считаются; переработка тоже. Пока выгорание — настроение не ниже floor
//     (время 276 при перегрузке снимает до 4 в месяц, база 275.45 возвращает 4% — пол был нулём). Мысль «Я выгорел[а]» —
//     один раз за эпизод. Год выгорания под нагрузкой — пункт «Ожидают ответа» с помощью (отпуск, часы, психолог).
//  4. Творческий договор, который стоит из-за переезда («Нужно находиться в стране заказа»), через contract.months
//     расторгается: запись «Договор расторгнут», место освобождается, аванс 327 — как при уходе до съёмок. Старое
//     сохранение — по дате приезда в нынешнюю страну (давно — в первом же месяце).
//  5. Мысли 303 «жизни у родителей»: один текст — не больше th303.max за жизнь и не чаще раза в gap; «на пятом десятке» —
//     только в 34–39, «я не маленький» — до 35, «накопил[а] на залог» — один раз до следующего съезда.
//  6. Напряжение от курящего (пьющего) партнёра — своя причина 275.47 'smoke' / 'drink' (а не 'home': ссора 275.86 о
//     посуде). Ссоры 275.86 на эту тему нет (TOPICS86 её не знает), реплика в разговоре о расставании — своя.
//  7. Бедствие 331 — не у героя без адреса (unstable42) и не младше dis.age.
//  8. Мелочи: «Попросить бросить» — повтор с датой, мысль снимается, пока кнопка серая; «Близкие дома» 332 — без тех, кто
//     в отъезде, больнице, под стражей (busy278), родня — по древу (kinTree27590); давление родни 331 — одна мысль на
//     пару родителей, вес не выше прочих; «когда внуки» — по возрасту женщины в паре; «Мдаа… это уже привычка» — раз за
//     эпизод привычки; «Ужин без вас» — не чаще раза в год и не больше 5 за жизнь; предложение руководителя, на которое не
//     ответили, — следующее всё реже, после трёх подряд — нет; натурализация снимает только гражданства стран, которые
//     не допускают двух (если двух не допускает новая страна — все, как было); финал 309 — факт и титул о долгом курении
//     и выгорании.
// Случайные числа игры не тратятся (h2752), отрисовка и окна не пишут: состояние s.fix27593 заводит только месяц.

const B27593={
 disWin331:typeof disWin331==='function'?disWin331:null,disOpts331:typeof disOpts331==='function'?disOpts331:null,
 homeKind331:typeof homeKind331==='function'?homeKind331:null,monthlyBudget:typeof monthlyBudget==='function'?monthlyBudget:null,
 transformLife274:typeof transformLife274==='function'?transformLife274:null,autonomousMonth,
 at27514:typeof at27514==='function'?at27514:null,lines27514:typeof lines27514==='function'?lines27514:null,
 candidateList2771:typeof candidateList2771==='function'?candidateList2771:null,still2771:typeof still2771==='function'?still2771:null,
 open2771:typeof open2771==='function'?open2771:null,habitDue2771:typeof habitDue2771==='function'?habitDue2771:null,
 thoughtCands331:typeof thoughtCands331==='function'?thoughtCands331:null,pressKind331:typeof pressKind331==='function'?pressKind331:null,
 homePeople332:typeof homePeople332==='function'?homePeople332:null,
 naturalize231:typeof naturalize231==='function'?naturalize231:null,
 naturalizationQuote45:typeof naturalizationQuote45==='function'?naturalizationQuote45:null,
 naturalizationMenu45:typeof naturalizationMenu45==='function'?naturalizationMenu45:null,
 careerIncident18:typeof careerIncident18==='function'?careerIncident18:null,facts309:typeof facts309==='function'?facts309:null,
 rel2811:typeof rel2811==='function'?rel2811:null,overNow2811:typeof overNow2811==='function'?overNow2811:null,
 overShare2811:typeof overShare2811==='function'?overShare2811:null,
 decisionItems24:typeof decisionItems24==='function'?decisionItems24:null,decisionRecord24:typeof decisionRecord24==='function'?decisionRecord24:null,
 decisionActive24:typeof decisionActive24==='function'?decisionActive24:null,openDecision24:typeof openDecision24==='function'?openDecision24:null,
 dismissKind59:typeof dismissKind59==='function'?dismissKind59:null,topic270:typeof topic270==='function'?topic270:null};
const C93=cfg27593,T93=T27593;
const fin93=(v,d=0)=>{v=Number(v);return Number.isFinite(v)?v:d;};
function t93(){return fin93(s?.clock?.ticks);}
function h93(k){return typeof h2752==='function'?h2752('27593|'+k):.5;}
function fill93(t,o={}){return String(t||'').replace(/\[([^|\]]*)\|([^\]]*)\]/g,(m,a,b)=>s?.gender==='f'?b:a).replace(/\{([A-Za-z]+)\}/g,(m,k)=>o[k]!=null?o[k]:m);}
function fix93(){return s.fix27593??={v:1};}
function ok93(f,d){try{return f();}catch(e){return d;}}

// ---------- 1. Окно бедствия 331 ----------
function dueHow93(P){
 if(!P)return null;
 if(P.mode==='own')return P.sev===2?'parts':'keep';
 return 'make';
}
// Что будет без ответа — строка срока (у своего тяжёлого — прежняя «ремонт в рассрочку»).
function dueHint93(P,D){
 if(P.mode==='own')return P.sev===2?null:fill93(T93.dis.hintKeep,{D});
 if(P.months)return P.rel!=null?fill93(T93.dis.hintRel,{D}):P.temp>0?fill93(T93.dis.hintTemp,{D}):fill93(T93.dis.hintKeep,{D});
 return fill93(T93.dis.hintKeep,{D});
}
if(B27593.disOpts331)disOpts331=function(P,...a){
 const out=B27593.disOpts331.call(this,P,...a);
 try{if(P&&P.mode!=='own'&&fin93(P.temp)>0&&Array.isArray(out)&&out[0])out[0]={...out[0],label:fill93(T93.dis.buyTemp,{K:money(fin93(P.cost)+fin93(P.temp))})};}catch(e){console.error(e);}
 return out;
};
if(B27593.disWin331)disWin331=function(P,...a){
 const v=B27593.disWin331.call(this,P,...a);
 try{
  const b=v?.card?.build;if(typeof b!=='function')return v;
  const later=T331.opt.later;
  // Подписи — как их сравнивает карточка 273 (пробелы, в том числе неразрывные в суммах, — одним пробелом).
  const norm=o=>String(o.label).replace(/\s+/g,' ').trim();
  // Главные — первые два рабочих варианта (серые — ниже, с причиной); рабочих нет — «Решить позже».
  let main=(v.opts||[]).filter(o=>o&&o.label!==later&&!o.hidden&&!o.disabled).slice(0,2).map(norm);
  if(!main.length)main=[norm({label:later})];
  const D=typeof month273==='function'&&typeof monthOf273!=='undefined'?month273(P.until,monthOf273):'';
  const hint=dueHint93(P,D);
  v.card.build=function(...r){
   const c=b.apply(this,r);
   if(c){
    if(main.length)c.main=main;
    const row=Array.isArray(c.rows)?c.rows[c.rows.length-1]:null;
    if(hint&&row&&row.label==='')row.value=hint;
   }
   return c;
  };
 }catch(e){console.error(e);}
 return v;
};
// 7. Без адреса (275.42 unstable42) — нечему гореть; маленькому ребёнку — тоже без записи.
if(B27593.homeKind331)homeKind331=function(...a){
 if(!s||s.housing?.mode==='unstable42'||fin93(s.age)<C93.dis.age)return null;
 return B27593.homeKind331.apply(this,a);
};

// ---------- 2. Деньги ----------
// Тик, с которого прогноз сдвигает время (внешний вызов at27514).
let base93=null;
if(B27593.at27514)at27514=function(k,fn,...r){
 if(base93!=null)return B27593.at27514.call(this,k,fn,...r);
 base93=t93();
 try{return B27593.at27514.call(this,k,fn,...r);}finally{base93=null;}
};
// Ставки: в месяц оплаты сила растёт на 1 (betMonth2811) — на месяц k прогноза платят по силе + k − 1.
if(typeof betDue2811==='function'&&typeof betShare2811==='function'){
 betDue2811=function(){
  if(!betRegular2811())return 0;
  // Месяц, когда 281.1 только делает снимок (s.habits2811.t ещё нет), силу не поднимает.
  const b=betOf2811(),first=rs2811()?.t==null?1:0,sh=base93==null?0:Math.max(0,t93()-base93-1-first);
  const st=Math.min(6,(b.strength||3)+sh);
  return Math.max(1,Math.round(fin93(c().wage)/12*betShare2811(st)));
 };
}
// monthlyBudget: аренда за месяц, который спишут (T+1). Граница «жить нельзя» 331 — разница homeCost T+1 и T.
if(B27593.monthlyBudget)monthlyBudget=function(...a){
 const b=B27593.monthlyBudget.apply(this,a);
 try{
  if(b&&s?.country331?.out&&typeof outNow331==='function'&&typeof at27514==='function'&&typeof homeCost==='function'){
   const now=outNow331(t93()),nx=at27514(1,()=>outNow331(t93()));
   if(now!==nx){
    const d=at27514(1,()=>fin93(homeCost()))-fin93(homeCost());
    if(Math.abs(d)>=.5){b.cost=fin93(b.cost)+d;if(Number.isFinite(b.free))b.free-=d;b.out27593=d;}
   }
  }
 }catch(e){console.error(e);}
 return b;
};
// Что решит срок окна бедствия (disExpire331): рассрочка с месяца после срока, страховка «как есть» — в месяц срока.
function disDue93(){
 const P=s?.country331?.dis;if(!P||s.dead||!Number.isFinite(P.until))return null;
 const how=dueHow93(P);let bill=0,cover=0;
 if(how==='parts')bill=fin93(P.cost)+fin93(P.temp);
 else if(how==='make'&&P.months&&P.rel==null&&fin93(P.temp)>0)bill=fin93(P.temp);
 else if(how==='keep')cover=fin93(P.cover);
 return {P,bill:Math.round(bill),cover};
}
function disLine93(L,kind){
 try{
  if(!L||L.minor||base93==null)return L; // только прогноз: на экране месяца срок ещё не наступил
  const d=disDue93();if(!d)return L;
  const t=t93(),M=fin93(C331.dis.months,12);
  if(kind==='out'&&d.bill>0&&t>d.P.until&&t<=d.P.until+M&&Array.isArray(L.out))L.out.push({id:'dis27593',label:T93.dis.fcBill,v:d.bill/M});
  if(kind==='inc'&&fc93&&d.cover>0&&t===d.P.until&&Array.isArray(L.inc))L.inc.push({id:'disIns27593',label:T93.dis.fcIns,v:d.cover,once:1});
 }catch(e){console.error(e);}
 return L;
}
// «Оставить как есть»: после срока жильё дешевле (apply331) — его содержание в прогнозе считается по новой цене.
function keepPrice93(){
 if(base93==null)return null;
 const d=disDue93();if(!d||dueHow93(d.P)!=='keep'||!(fin93(d.P.frac)>0)||t93()<=d.P.until)return null;
 const p=(s.properties||[]).find(p=>p.id===d.P.prop);if(!p||!Number.isFinite(p.price))return null;
 const old=p.price;p.price=Math.round(old*(1-Math.min(.9,d.P.frac*fin93(C331.dis.keep,1))));
 return ()=>{p.price=old;};
}
if(typeof lifestyleBase282==='object'&&lifestyleBase282&&typeof lifestyleBase282.lines27514==='function'){
 const lb=lifestyleBase282.lines27514;
 lifestyleBase282.lines27514=function(...a){
  let back=null;try{back=keepPrice93();}catch(e){back=null;}
  try{return disLine93(lb.apply(this,a),'out');}finally{if(back)back();}
 };
}
// Вклад 294.1 считает запас по строкам «Уходит»: рассрочки, которой ещё нет, там нет и в жизни (долг — не строка).
if(typeof depMonth294==='function'){
 const dm=depMonth294;
 depMonth294=function(L,...a){
  if(L&&Array.isArray(L.out)&&L.out.some(l=>l&&l.id==='dis27593'))L={...L,out:L.out.filter(l=>!l||l.id!=='dis27593')};
  return dm.call(this,L,...a);
 };
}
if(B27593.lines27514)lines27514=function(...a){return disLine93(B27593.lines27514.apply(this,a),'inc');};
// Страховка «как есть» — только в прогнозе на полгода (в «Финансах» месяца её нет: окно ещё можно ответить иначе).
let fc93=0;
if(typeof forecast27514==='function'){
 const fb=forecast27514;
 forecast27514=function(...a){fc93++;try{return fb.apply(this,a);}finally{fc93--;}};
}
// Продолжение 274: «жить нельзя» прежнего героя остаётся — outNow331 сверит адрес наследника сам.
if(B27593.transformLife274)transformLife274=function(F,O,...rest){
 const o=ok93(()=>O&&O.country331?{out:O.country331.out?{...O.country331.out}:null,last:O.country331.last}:null,null);
 const out=B27593.transformLife274.call(this,F,O,...rest);
 try{if(F&&F!==O&&o&&o.out&&!F.country331)F.country331={v:331,t0:null,last:fin93(o.last,-999),n:0,dis:null,hist:[],div:null,out:o.out};}catch(e){console.error(e);}
 return out;
};

// ---------- 3. Выгорание ----------
// Работа стоит: декрет, больничный (от sickDays дней в месяце), отпуск за свой счёт 302.
function off93(t){
 if(!s?.job)return false;
 if(ok93(()=>typeof parentalLeave54==='function'&&!!parentalLeave54('player'),false))return true;
 if(ok93(()=>typeof sickMonth284==='function'&&fin93(sickMonth284(t).days)>=C93.burn.sickDays,false))return true;
 if(ok93(()=>typeof leaveNow302==='function'&&!!leaveNow302(t),false))return true;
 return false;
}
if(B27593.overNow2811)overNow2811=function(...a){return off93(t93())?false:B27593.overNow2811.apply(this,a);};
if(B27593.overShare2811)overShare2811=function(...a){return off93(t93())?0:B27593.overShare2811.apply(this,a);};
if(typeof burnMonth2811==='function'){
 burnMonth2811=function(z,t){
  const B=C2811.burn,u=z.burn,th=burnTh2811(),off=off93(t),help=leaveNow2811(t)||psyOn2811()||off;
  const over=!off&&overNow2811()&&fin93(s.clock.fatigue)>=B.over.fatigue&&!leaveNow2811(t);
  if(over&&!u.on)u.sc=Math.min(th+B.top,fin93(u.sc)+B.up);
  else if(!over)u.sc=Math.max(0,fin93(u.sc)-(working2811()&&!off?B.decay:B.idle)-(help?B.help:0));
  u.sc=+u.sc.toFixed(3);
  if(!u.on&&u.sc>=th){
   u.on={t0:t,calm:0,need:B.calm[0]+Math.floor(h2811('calm|'+t)*(B.calm[1]-B.calm[0]+1))};u.n=(u.n||0)+1;
   s.mood=clamp(s.mood-3);
   log(T2811.burn.title,fill2811(T2811.burn.text),'Здоровье');
  }else if(u.on){
   u.on.calm=over?0:fin93(u.on.calm)+(help?2:1);
   if(over){u.on.load93=fin93(u.on.load93)+1;if(u.on.load93>=C93.burn.ask&&!u.on.ask93)u.on.ask93={t,until:t+C93.burn.item};}
   if(s.job&&!off&&typeof company18==='function')calm2811(()=>{const c=company18();if(c&&Number.isFinite(c.performance)&&c.performance>B.perfFloor)c.performance=Math.max(B.perfFloor,clamp(c.performance-B.perf));});
   if(u.on.calm>=(u.on.need||B.calm[0])&&t-u.on.t0>=B.minMonths){u.on=null;u.last=t;u.sc=Math.min(u.sc,B.endAt);log(T2811.burn.end,T2811.burn.endText,'Здоровье');}
  }
 };
}
// Пункт «Ожидают ответа»: год выгорания под нагрузкой — помощь (окно «Выгорание и помощь»).
function burnItems93(){
 const on=s?.habits2811?.burn?.on,a=on?.ask93,t=t93();
 if(!s||s.dead||!a||t>a.until||(typeof psyOn2811==='function'&&psyOn2811()))return [];
 return [{ref:{kind:'burn27593',id:'burn:'+on.t0},q:{status:'offered'},title:T93.burn.item,note:T93.burn.note,expires:a.until}];
}
if(B27593.decisionItems24)decisionItems24=function(...a){
 const list=B27593.decisionItems24.apply(this,a);
 try{const add=burnItems93();if(!Array.isArray(list)||!add.length)return list;return typeof merge27571==='function'?merge27571(list,add):[...list,...add];}catch(e){console.error(e);return list;}
};
if(B27593.decisionRecord24)decisionRecord24=function(ref,...a){return ref?.kind==='burn27593'?{status:'offered'}:B27593.decisionRecord24.call(this,ref,...a);};
if(B27593.decisionActive24)decisionActive24=function(ref,...a){return ref?.kind==='burn27593'?burnItems93().some(i=>i.ref.id===ref.id):B27593.decisionActive24.call(this,ref,...a);};
if(B27593.openDecision24)openDecision24=function(kind,id,...a){return kind==='burn27593'?(typeof burnMenu2811==='function'?burnMenu2811():null):B27593.openDecision24.call(this,kind,id,...a);};
if(B27593.dismissKind59)dismissKind59=function(ref,...a){return ref?.kind==='burn27593'?(decisionActive24(ref)?'snooze':null):B27593.dismissKind59.call(this,ref,...a);};
if(B27593.topic270)topic270=function(ref,q,...a){return ref?.kind==='burn27593'?'burn27593':B27593.topic270.call(this,ref,q,...a);};

// «Ужин без вас»: не чаще раза в dinner.gap мес. и не больше dinner.max за жизнь.
if(typeof overMonth2811==='function'){
 overMonth2811=function(z,t,live){
  const C=C2811.over,w=overShare2811();
  z.ow=w>0?(z.ow||0)+1:0;
  if(z.ow<C.months)return;
  const P=partnerOf2811();
  if(P){
   live.add(P.id+'|over');press2811(z,P,'over',true,{affection:C.affection*w,strain:C.strain*w,cap:C.cap,aCap:C.aCap},'work');
   const D=C93.dinner,F=fix93();
   if(fin93(F.din)<D.max&&t-(z.os??-99)>=Math.max(C.gap,D.gap)&&h2811('ow|'+P.id+'|'+t)<C.sketch){
    if(logged2811(()=>log(fill2811(T2811.over.title,{N:P},P),fill2811(pick2811(T2811.over.text,'owt|'+t),{N:P},P),'Семья'))){z.os=t;F.din=fin93(F.din)+1;}
   }
  }
  try{if(typeof children54==='function')for(const k of calm2811(()=>children54()))if(!k.city18||k.city18===residenceCity()){live.add(k.id+'|over');press2811(z,k,'over',true,{affection:C.kids*w,strain:0,aCap:C.kidsCap});}}catch(e){console.error(e);}
 };
}

// ---------- 6. Курящий партнёр — своя причина ----------
if(B27593.rel2811)rel2811=function(p,d,cause,...r){
 if(cause==='home'&&p)try{cause=ask93kind?(ask93kind==='drink'?'drink':'smoke'):npcHabit2811(p,'smoke')?'smoke':npcHabit2811(p,'drink')?'drink':cause;}catch(e){}
 return B27593.rel2811.call(this,p,d,cause,...r);
};
try{
 if(typeof order27547!=='undefined'&&Array.isArray(order27547))for(const k of ['smoke','drink'])if(!order27547.includes(k))order27547.splice(Math.max(0,order27547.indexOf('home')),0,k);
 if(typeof partnerWhy27547==='object'&&partnerWhy27547){partnerWhy27547.smoke??=T93.why.smoke;partnerWhy27547.drink??=T93.why.drink;}
 if(typeof cfg27584==='object'&&cfg27584?.back?.cause){cfg27584.back.cause.smoke??=-.05;cfg27584.back.cause.drink??=-.05;}
}catch(e){console.error(e);}

// «Попросить пить меньше · Имя» — отказ записывается причиной 'drink' (вид — из окна, на время нажатия).
let ask93kind=null;
if(typeof askMenu2811==='function'){
 const am=askMenu2811;
 askMenu2811=function(P,kind,...a){
  const sb=show;
  show=function(title,text,opts,...r){show=sb;
   const o2=Array.isArray(opts)?opts.map(o=>o&&typeof o.fn==='function'?{...o,fn:(...x)=>{const k0=ask93kind;ask93kind=kind;try{return o.fn(...x);}finally{ask93kind=k0;}}}:o):opts;
   return sb.call(this,title,text,o2,...r);};
  try{return am.call(this,P,kind,...a);}finally{if(show!==sb)show=sb;}
 };
 window.askMenu2811=askMenu2811;
}
// ---------- 8. «Попросить бросить»: повтор с датой ----------
if(typeof askWhy2811==='function'){
 askWhy2811=function(P,kind){
  const z=rs2811(),a=P?z?.ask?.[P.id+':'+kind]:null,G=fin93(C2811.partner.ask,6);
  if(a==null||t2811()-a>=G)return '';
  const D=typeof sinceMonth273==='function'?sinceMonth273(a+G):'';
  return D?fill93(T93.askAgain,{D}):T2811.partner.again;
 };
}

// ---------- 5, 8. Мысли ----------
function th303ok93(c){
 const F=s.fix27593?.th?.[c.key],C=C93.th303,t=t93();
 if(F&&(F.n>=C.max||t-F.t<C.gap))return false;
 const id=String(c.key||'');
 if(id==='home303:th-02'&&(s.age<C.age02[0]||s.age>C.age02[1]))return false;
 if(id==='home303:th-03'&&s.age>=C.age03)return false;
 if(id==='home303:th-01'&&F){const L=s.parents303?.left;if(!(L&&fin93(L.t,-1)>F.t))return false;}
 return true;
}
if(B27593.candidateList2771)candidateList2771=function(...a){
 const out=B27593.candidateList2771.apply(this,a);
 try{
  if(!Array.isArray(out)||!s)return out;
  const own=s.thoughts2771?.own||{};
  return out.filter(c=>{
   if(!c)return false;
   if(c.src==='home303')return th303ok93(c);
   if(c.src==='burn2811')return own[c.key]==null; // «Я выгорел[а]» — раз за эпизод (ключ — начало эпизода)
   return true;
  });
 }catch(e){console.error(e);return out;}
};
if(B27593.open2771)open2771=function(st,th,t,...r){
 const out=B27593.open2771.call(this,st,th,t,...r);
 try{if(th&&th.src==='home303'&&th.key){const F=(fix93().th??={})[th.key]??={n:0,t:-999};F.n++;F.t=Number.isFinite(t)?t:t93();}}catch(e){console.error(e);}
 return out;
};
if(B27593.still2771)still2771=function(cur,...a){
 const ok=B27593.still2771.call(this,cur,...a);
 if(!ok||cur?.src!=='smoke2811')return ok;
 try{const P=(s.people||[]).find(p=>p.id===cur.pid);return !!P&&!askWhy2811(P,cur.kind);}catch(e){return ok;}
};
// «Мдаа… это уже привычка» — раз за эпизод привычки (эпизод — с месяца, когда привычка стала регулярной).
if(B27593.habitDue2771)habitDue2771=function(){
 if(!s||s.age<18||typeof habits78!=='function')return null;
 const st=thoughts2771(),t=tick2771(),hs=habits78(),ep=s.fix27593?.hep||{};
 for(const k of ['smoke','drink']){
  const h=hs[k],last=st.habit?.[k];
  if(!h||h.strength<3||h.mode)continue;
  if(last!=null&&(t-last<thought277.own.habit||ep[k]!=null&&last>=ep[k]))continue;
  return k;
 }
 return null;
};
// Давление родни 331: одна мысль на пару родителей (ключ — вид), вес не выше press.w.
if(B27593.thoughtCands331)thoughtCands331=function(...a){
 const out=B27593.thoughtCands331.apply(this,a);
 try{
  const pr=out.filter(c=>c&&c.src==='press331');
  if(pr.length){let best=pr[0];for(const c of pr)if(c.w>best.w+1e-9)best=c;return [...out.filter(c=>c&&c.src!=='press331'),{...best,key:'press331',w:Math.min(C93.press.w,fin93(best.w,1))}];}
 }catch(e){console.error(e);}
 return out;
};
// «Когда внуки»: по возрасту женщины в паре (у пары мужчин — по возрасту героя).
if(B27593.pressKind331)pressKind331=function(P,...a){
 const k=B27593.pressKind331.call(this,P,...a);
 if(k!=='kids')return k;
 try{
  const m=typeof currentPartner==='function'?currentPartner():null,w=s.gender==='f'?s:m?.gender==='f'?m:null;
  if(w?fin93(w.age)>=C93.press.woman:fin93(s.age)>=C93.press.men)return null;
 }catch(e){}
 return k;
};
// «Близкие дома» 332: не те, кто в отъезде, больнице, под стражей; родня — по древу.
if(B27593.homePeople332)homePeople332=function(...a){
 const out=B27593.homePeople332.apply(this,a);
 try{
  const t=t93();
  return out.filter(p=>{
   if(typeof busy278==='function'&&busy278(p,t))return false;
   if(typeof jailed303==='function'&&jailed303(p))return false;
   if(p.role!=='Друг'&&typeof kinTree27590==='function'&&!kinTree27590(p))return false;
   return true;
  });
 }catch(e){console.error(e);return out;}
};

// ---------- 8. Предложения руководителя без ответа ----------
// Месяц career18 переводит просроченные в 'expired'; придержанные правом работать (held2756) и истёкшие с ним — не в счёт.
function ignored93(c){
 const L=(c?.offers||[]).filter(o=>o&&(o.kind==='salary'||o.kind==='promotion'));
 let n=0;
 for(let i=L.length-1;i>=0;i--){const o=L[i];if((o.status==='offered'||o.status==='expired')&&!o.held93&&fin93(o.expires)<t93())n++;else break;}
 return n;
}
function markHeld93(c){for(const o of c?.offers||[])if(o&&o.status==='held2756')o.held93=1;}
if(typeof endJob2756==='function'){
 const ej=endJob2756;
 endJob2756=function(...a){try{if(s?.job&&typeof company18==='function')markHeld93(company18());}catch(e){}return ej.apply(this,a);};
}
if(B27593.careerIncident18)careerIncident18=function(...a){
 let c=null,keep=null;
 try{
  if(s?.job&&typeof company18==='function'){
   c=company18();
   const n=c?ignored93(c):0;
   if(n>0&&(n>=C93.career.stop||t93()-fin93(c.lastInitiative,-999)<C93.career.step*(1+n))){keep=c.lastInitiative;c.lastInitiative=t93();}
  }
 }catch(e){console.error(e);}
 try{return B27593.careerIncident18.apply(this,a);}
 finally{if(c&&keep!==null&&c.lastInitiative===t93())c.lastInitiative=keep;}
};

// ---------- 8. Натурализация: двойное гражданство ----------
function newDual93(country,isChild){const R=citizenshipRules231[country];return country==='nl'?!!isChild:!!R?.dual;}
function drops93(person,country,isChild){
 const old=[...new Set(person?.citizenships||(person===s&&s.citizenship?[s.citizenship]:[]))].filter(k=>k!==country);
 if(!newDual93(country,isChild))return {all:true,drop:old,keep:[]};
 const drop=old.filter(k=>!citizenshipRules231[k]?.dual);
 return {all:false,drop,keep:old.filter(k=>!drop.includes(k))};
}
if(B27593.naturalize231)naturalize231=function(person,country,isChild,...r){
 let d=null;try{d=person?drops93(person,country,isChild):null;}catch(e){d=null;}
 const out=B27593.naturalize231.call(this,person,country,isChild,...r);
 try{
  if(d&&!d.all&&d.drop.length&&d.keep.length){
   person.citizenships=[...new Set([...d.keep,country])];
   const h=person.citizenshipHistory231?.[person.citizenshipHistory231.length-1];if(h)h.to=[...person.citizenships];
  }
 }catch(e){console.error(e);}
 return out;
};
function gen93(cc){return typeof gen332==='function'?gen332(cc):countries[cc]?.name||cc;}
function natText93(d){
 const G=d.drop.map(gen93).join(' и ');
 return fill93(d.keep.length?(d.drop.length>1?T93.nat.many:T93.nat.one):(d.drop.length>1?T93.nat.manyOnly:T93.nat.oneOnly),{G});
}
if(B27593.naturalizationQuote45)naturalizationQuote45=function(...a){
 const q=B27593.naturalizationQuote45.apply(this,a);
 try{if(q&&q.country){const d=drops93(s,q.country,false);if(!d.all){q.replace=false;q.drop93=d.drop.length?d:null;}}}catch(e){console.error(e);}
 return q;
};
// Окно: «Прежние гражданства сохранятся» → какие прекратятся (и в подтверждении).
if(B27593.naturalizationMenu45)naturalizationMenu45=function(...a){
 let d=null;try{d=naturalizationQuote45().drop93;}catch(e){d=null;}
 if(!d)return B27593.naturalizationMenu45.apply(this,a);
 const line=natText93(d),low=line.charAt(0).toLocaleLowerCase('ru')+line.slice(1);
 const map=x=>String(x??'').replace('При одобрении прежние гражданства сохранятся.','При одобрении '+low).replace('Прежние гражданства сохранятся.',line);
 const sb=show;
 const wrap=function(title,text,opts,...r){
  const o2=Array.isArray(opts)?opts.map(o=>o&&typeof o.fn==='function'?{...o,fn:(...x)=>{const s0=show;show=wrap;try{return o.fn(...x);}finally{if(show===wrap)show=s0;}}}:o):opts;
  return sb.call(this,title,map(text),o2,...r);
 };
 show=wrap;
 try{return B27593.naturalizationMenu45.apply(this,a);}finally{if(show===wrap)show=sb;}
};

// ---------- 8. Финал 309: курение и выгорание ----------
if(B27593.facts309)facts309=function(L,...a){
 const out=B27593.facts309.call(this,L,...a);
 try{
  const H=L?.H;if(!H||L.child||!Array.isArray(out))return out;
  const F=H.fix27593||{},mk=(k,v,text,score)=>({k,v,score:Math.round(score*100)/100,text:typeof f309cap==='function'?f309cap(text):text});
  const pick=(list,key)=>typeof f309pick==='function'?f309pick(H,list,key):list[0];
  const yrs=n=>typeof f309yrs==='function'?f309yrs(n):n+' лет';
  const sm=Math.round(Math.min(fin93(F.sm),Math.max(0,(fin93(H.age)-14)*12))/12);
  if(sm>=C93.finale.smoke){
   const h=H.habits78?.smoke,now=!!h&&h.strength>=3&&!h.mode;
   out.push(mk('smoke93',sm,fill93(pick(now?T93.facts.smoke:T93.facts.smokeQuit,'f93|smoke'),{N:yrs(sm)}),.8+Math.min(1.5,sm/25)));
  }
  const bm=Math.round(fin93(F.bm)/12);
  if(bm>=C93.finale.burn)out.push(mk('burn93',bm,fill93(pick(T93.facts.burn,'f93|burn'),{N:yrs(bm)}),.9+Math.min(1.5,bm/8)));
  out.sort((x,y)=>y.score-x.score||String(x.k).localeCompare(String(y.k)));
 }catch(e){console.error(e);}
 return out;
};
if(typeof finaleTitles309!=='undefined'&&Array.isArray(finaleTitles309))for(const t of T93.titles)if(!finaleTitles309.some(x=>x.t===t.t))finaleTitles309.push(t);

// ---------- 4. Творческий договор, остановленный переездом ----------
if(typeof statusNames47==='object'&&statusNames47&&!statusNames47.ended)statusNames47.ended=T93.contract.status; // заявки, расторгнутые до проверки 275.93
// Начало нынешнего непрерывного проживания в стране (история проживания) — с этого месяца вы не в стране заказа.
function arrivalTick93(){
 const h=s?.path16?.residenceHistory;if(!Array.isArray(h)||!h.length)return null;
 let i=h.length-1;while(i>=0&&h[i]?.country!==s.country)i--;
 if(i<0)return null;
 while(i>0&&h[i-1]?.country===s.country)i--;
 return Number.isFinite(h[i]?.from)?h[i].from:null;
}
function endContract93(task,t){
 const x=typeof creative47==='function'?creative47():null,a=x?.applications?.find(q=>q.id===task.application47);
 let back=0;
 try{if(task.v327&&typeof refund327==='function')back=fin93(refund327(task));}catch(e){back=0;}
 s.clock.tasks=s.clock.tasks.filter(q=>q!==task);
 if(typeof archiveTask05==='function')archiveTask05(task,'cancelled');else task.state='cancelled';
 if(a&&['active','submitted'].includes(a.status)){a.status='cancelled';a.ended93=t;} // откат видит обычное «Отменено»
 let tail='';
 if(back>0&&typeof payBack327==='function'){try{const r=payBack327(back,task.offer47||a?.offer);if(a)a.advBack327=back;tail=fill93(T93.contract.back,{M:money(back)});
  if(r&&fin93(r.debt)>0)tail+=fill93(T93.contract.debt,{M:money(r.debt),N:fin93(typeof C327!=='undefined'?C327.refundMonths:12,12)});}catch(e){console.error(e);}}
 const T=task.title47||task.offer47?.title||task.label||'';
 log(T93.contract.title,fill93(T93.contract.text,{T,M:C93.contract.months})+tail,'Работа');
}
function contracts93(t){
 for(const task of [...(s.clock?.tasks||[])]){
  if(!task||task.kind!=='creativeWork47'||!task.offer47||['completed','cancelled'].includes(task.state))continue;
  const cc=task.offer47.country;
  if(!cc||cc===s.country){delete task.blk93;continue;}
  if(task.blk93==null){const a=arrivalTick93();task.blk93=a!=null&&a<=t?a:t;}
  if(t-task.blk93>=C93.contract.months)endContract93(task,t);
 }
}

// ---------- Месяц ----------
function month93(){
 if(!s||s.dead||!s.clock)return;
 const t=t93(),F=fix93();
 if(F.mt===t)return;
 F.mt=t;
 try{contracts93(t);}catch(e){console.error(e);}
 try{if(s.job&&s.job.company18)markHeld93(s.job.company18);}catch(e){}
 // Эпизоды привычки (для «Мдаа…»), месяцы курения и выгорания (финал 309).
 const hs=s.habits78||{};
 F.hep??={};
 for(const k of ['smoke','drink']){const h=hs[k],reg=!!h&&h.strength>=3&&!h.mode;if(reg){if(F.hep[k]==null)F.hep[k]=t;}else delete F.hep[k];}
 const sm=hs.smoke,regS=!!sm&&sm.strength>=3&&!sm.mode;
 if(F.sm==null)F.sm=Math.min(Math.round(fin93(sm?.years261)*12),Math.max(0,(fin93(s.age)-14)*12));else if(regS)F.sm++; // старое сохранение: не дольше, чем с 14 лет
 const on=s.habits2811?.burn?.on;
 if(F.bm==null)F.bm=on?Math.max(0,t-fin93(on.t0,t)):0;else if(on)F.bm++;
 // Пол настроения в выгорании.
 if(on&&Number.isFinite(s.mood)&&s.mood<C93.burn.floor)s.mood=C93.burn.floor;
}
autonomousMonth=function(...a){
 const out=B27593.autonomousMonth.apply(this,a);
 try{month93();}catch(e){window.__err27593=String(e&&e.stack||e);console.error(e);}
 return out;
};
