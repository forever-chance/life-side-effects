'use strict';
// Сборка 281.1 «Зависимости, выгорание, переработка» (бэклог п. 37). Числа и тексты — habits2811-data.js.
//
//  1. Склонность к привычкам 277.2 (habitBent2772, раньше скрыта и без эффекта) работает при «Характер · влияет»:
//     «устойчивый» — повтор цепляет только с долей stick (h2752 по месяцу), привычка в среднем после 5–6 раз, запись
//     «Не моё · Курение» один раз; «склонный» — повтор засчитывается до 6 мес. (у всех 4), до привычки — два раза, запись
//     «Затягивает · …». «Привычка сама» 277.1 и срыв habits261 — ×bent. Подсказки 273.9 (habitPlan2739) — те же правила.
//  2. Партнёр, с которым живёте, курит или много пьёт — по стране, полу и его склонности (h2752, без записи): пассивное
//     курение (потолок здоровья −1, пока сами не курите регулярно), тянет начать и сорваться, напряжение у некурящего
//     (причина «быт» 275.47 → ссоры 275.86), зарисовка «Дым на балконе · Имя», мысль и окно «Попросить бросить · Имя» —
//     уговор persuade27586 (число на кнопке = исход). Партнёр-некурящий против вашей привычки — напряжение «привычка».
//  3. Ставки — своя привычка: начало в тяжёлый период (hard2771), сила как у habits78, регулярно — строка «Ставки» в
//     «Финансах» (lines27514 через lifestyleBase282, monthlyBudget — at27514(1)), списание после месяца: прогноз = факт;
//     разовые эпизоды тяжёлого периода — вне прогноза (как «привычка сама», правило 275.44). Пауза, срыв, «Закрыть доступ».
//  4. Выгорание: месяцы перегрузки на работе (неделя 276 не сходится или от 55 ч, усталость от 70) копят счёт; с порога
//     (6–10 по зерну жизни) — выгорание: база настроения ниже, результаты работы падают, кружки радуют вдвое меньше; мысль
//     «Я выгорел…» и окно «Выгорание и помощь» (отпуск 302, меньше часов ask302, психолог — 1 ч/нед. через gate276, оплата
//     сразу, отмена — возврат 275.73); проходит, когда перегрузки нет (с помощью — быстрее).
//  5. Привыкание к хорошему: прибавка за час (не индексация 294) радует сразу и уходит за 6 мес.; урезание — минус
//     сразу и привыкание за 12; покупка жилья и машины — так же, временно.
//  6. Смысл: база настроения 275.45 + цели 296, ценности 277.2 (семья, карьера, свобода, стабильность, творчество — сбылось
//     или нет), одиночество, выгорание.
//  7. Переработка (от 50 ч или неделя не сходится 3 мес. подряд): партнёру и детям тепла меньше, напряжение «работа»,
//     зарисовка «Ужин без вас · Имя», мысль «Давно не ужинали вместе».
//  8. Курильщик: множитель внешней части 258.1 за силу курения (mortality2581Mul.smoke, точечно в mortality2581-data.js)
//     — CHANGES-281.1.txt, замер до/после.
// Случайные числа игры не тратятся (h2752; rel и company18 — под calm282); отрисовка и окна не пишут; продолжение 274 —
// заново (s.habits2811 снимается); старое сохранение — снимок в первом месяце.

const B2811={useHabit78,autonomousMonth,healthCeiling259,moodBase27545,
 relapseChance261:typeof relapseChance261==='function'?relapseChance261:null,
 autoHabit2771:typeof autoHabit2771==='function'?autoHabit2771:null,
 habitPlan2739:typeof habitPlan2739==='function'?habitPlan2739:null,
 habitsMenu78:typeof habitsMenu78==='function'?habitsMenu78:null,
 clubMonth19:typeof clubMonth19==='function'?clubMonth19:null,
 monthlyBudget:typeof monthlyBudget==='function'?monthlyBudget:null,
 lines27514:typeof lines27514==='function'?lines27514:null,
 monthlyFinance:typeof monthlyFinance==='function'?monthlyFinance:null,
 candidateList2771:typeof candidateList2771==='function'?candidateList2771:null,
 acts2771:typeof acts2771==='function'?acts2771:null,
 still2771:typeof still2771==='function'?still2771:null,
 actionCatalog24:typeof actionCatalog24==='function'?actionCatalog24:null,
 finishTask:typeof finishTask==='function'?finishTask:null,
 transformLife274:typeof transformLife274==='function'?transformLife274:null};

const C2811=habits2811Cfg,T2811=habits2811T;
const fin2811=v=>Number.isFinite(v)?v:0;
function h2811(k){return typeof h2752==='function'?h2752('2811|'+k):.5;}
function t2811(){return s?.clock?.ticks??0;}
function rs2811(){return s?.habits2811||null;}
function st2811(){
 const z=s.habits2811??={v:1,bet:{strength:0},burn:{sc:0,on:null},joy:[],told:{},ask:{}};
 z.bet??={strength:0};z.burn??={sc:0,on:null};z.joy??=[];z.told??={};z.ask??={};
 return z;
}
function calm2811(fn){return typeof calm282==='function'?calm282(fn):fn();}
function own2811(f){if(typeof ctx277==='undefined')return f();ctx277.push('finishTask');try{return f();}finally{ctx277.pop();}}
function traitsOn2811(){try{return typeof traitsOn2772==='function'&&traitsOn2772();}catch(e){return false;}}
function name2811(p){try{return typeof given27536==='function'?given27536(p):p?.name||'';}catch(e){return p?.name||'';}}
// [м|ж] — герой, <м|ж> — человек g, {X} — поля o (N — человек: личное имя).
function fill2811(t,o={},g=null){
 return String(t||'').replace(/\[([^|\]]*)\|([^\]]*)\]/g,(m,a,b)=>s?.gender==='f'?b:a)
  .replace(/<([^|>]*)\|([^>]*)>/g,(m,a,b)=>g?.gender==='f'?b:a)
  .replace(/\{(\w+)\}/g,(m,k)=>o[k]!=null?(k==='N'&&typeof o[k]==='object'?name2811(o[k]):o[k]):m);
}
function pick2811(list,key){return list[Math.floor(h2811(key)*list.length)%list.length];}
function logged2811(fn){const head=s.log?.[0];fn();return s.log?.[0]!==head;}
function rel2811(p,d,cause){
 if(!p)return;
 calm2811(()=>{
  if(cause&&typeof withCause27547==='function')withCause27547(cause,rel,null,[p,d]);else rel(p,d);
 });
}

// ---------- 1. Склонность ----------
function bent2811(p,kind){
 if(!traitsOn2811()||!p||typeof habitBent2772!=='function')return null;
 try{return habitBent2772(p)?.[kind]||null;}catch(e){return null;}
}
// Сила после ещё одного эпизода (не регулярного): то, что поставит useHabit78 с этой сборкой.
// Окно повтора «склонного» после эпизода в месяц u: до первого месяца u+k (k = 4…6), кратного 3, минус 1 — в тот месяц
// habits78 снимает единицу силы (так же считает untilTick2739), но не меньше прежних 4 мес.
function proneWin2811(u){let k=4;while(k<C2811.bent.prone.window&&(u+k)%3!==0)k++;return Math.max(4,k-1);}
function proneUntil2811(u){let k=4;while(k<C2811.bent.prone.window&&(u+k)%3!==0)k++;return u+k-1;}
function rep2811(kind,h,t){
 const u=h?.used,gap=u!=null?t-u:Infinity;
 if(gap<=4)return true;
 return bent2811(s,kind)==='prone'&&gap<=proneWin2811(u);
}
function next2811(kind,h,t){
 const st=h?.strength||0,b=bent2811(s,kind),B=C2811.bent;
 const rep=rep2811(kind,h,t);
 if(!rep)return 1;
 if(b==='resist'&&st>=1&&h2811('stick|'+kind+'|'+t)>=B.resist.stick)return st;
 if(b==='prone'&&st>=1&&st<3)return Math.min(3,st+B.prone.step);
 return Math.min(6,st+1);
}
useHabit78=function(kind,...a){
 const h=s&&typeof habits78==='function'?habits78()[kind]:null,t=t2811();
 if(!h||s.age<18||s.dead||h.used===t||(h.strength>=3&&!h.mode)||!bent2811(s,kind))return B2811.useHabit78.call(this,kind,...a);
 const st0=h.strength||0,u0=h.used,rep=rep2811(kind,h,t),target=next2811(kind,h,t),plain=u0!=null&&t-u0<=4?Math.min(6,st0+1):1;
 let pre=null,post=null;
 // Прежняя функция ставит «повтор +1». Сила от 3 («Сокращение», «Пауза») и не прицепилось — цена эпизода по прежней
 // силе, сила возвращается после (post); иначе — подставить силу на единицу ниже нужной и «прошлый раз — месяц назад».
 if(target!==plain&&target>=1){
  if(st0>=3&&target===st0)post=st0;
  else{pre={strength:h.strength,used:h.used};h.strength=target-1;h.used=t-1;}
 }
 const ok=B2811.useHabit78.call(this,kind,...a);
 if(!ok&&pre){h.strength=pre.strength;h.used=pre.used;}
 if(ok&&post!=null)h.strength=post;
 if(ok){
  try{
   const z=st2811(),b=bent2811(s,kind);
   if(b==='resist'&&rep&&st0>=1&&target===st0&&!z.told['resist:'+kind]){z.told['resist:'+kind]=t;log(T2811.resist.title[kind],T2811.resist.text[kind],'Привычки');}
   if(b==='prone'&&target>=3&&st0<2&&!z.told['prone:'+kind]){z.told['prone:'+kind]=t;log(T2811.prone.title[kind],T2811.prone.text[kind],'Привычки');}
  }catch(e){console.error(e);}
 }
 return ok;
};
if(B2811.habitPlan2739)habitPlan2739=function(kind,...a){
 const P=B2811.habitPlan2739.call(this,kind,...a);
 try{
  if(P&&!P.recurring&&!P.used&&bent2811(s,kind)){
   P.next=next2811(kind,P.h,P.t);
   if(bent2811(s,kind)==='prone')P.until=proneUntil2811(P.t);
  }
 }catch(e){console.error(e);}
 return P;
};
// Подсказка «склонного»: привычка со второго раза.
if(typeof habitHint2739==='function'){
 const hb=habitHint2739;
 habitHint2739=function(kind,...a){
  try{
   if(bent2811(s,kind)==='prone'&&typeof habitPlan2739==='function'&&typeof fill2739==='function'){
    const P=habitPlan2739(kind);
    if(P&&!P.used&&!P.recurring&&!P.mode&&P.next<3)
     return fill2739(T2811.prone.hint,{cost:money(P.cost),mood:P.mood,reg:money(P.reg),until:typeof until2739==='function'?until2739(P.until):''});
   }
  }catch(e){console.error(e);}
  return hb.call(this,kind,...a);
 };
}
function relMul2811(kind){
 let m=1;const b=bent2811(s,kind),B=C2811.bent;
 if(b==='prone')m*=B.prone.relapse;else if(b==='resist')m*=B.resist.relapse;
 if(partnerHome2811(kind))m*=C2811.partner.tempt.relapse;
 if(psyOn2811())m*=.8;
 return m;
}
if(B2811.relapseChance261)relapseChance261=function(h,...a){
 const p=B2811.relapseChance261.call(this,h,...a);
 try{
  const hs=habits78(),kind=hs.smoke===h?'smoke':hs.drink===h?'drink':null;
  if(kind)return Math.min(.8,p*relMul2811(kind));
 }catch(e){console.error(e);}
 return p;
};
// «Привычка сама» 277.1: вид — так же, как выберет прежняя функция; шанс × склонность × партнёр.
function autoKind2811(){
 const hs=habits78(),t=typeof tick2771==='function'?tick2771():t2811();
 const kinds=['smoke','drink'].filter(k=>{const h=hs[k];return h&&!h.mode&&h.strength<3&&h.used!==t;});
 if(!kinds.length)return null;
 const past=k=>(hs[k].strength||0)+(hs[k].years261||0)+(hs[k].used!=null?.5:0);
 kinds.sort((a,b)=>past(b)-past(a));
 return past(kinds[0])>(kinds[1]?past(kinds[1]):-1)?kinds[0]:(typeof pickH2771==='function'?pickH2771(kinds,'autoKind|'+t):kinds[0]);
}
function autoMul2811(kind){
 let m=1;const b=bent2811(s,kind),B=C2811.bent;
 if(b==='prone')m*=B.prone.auto;else if(b==='resist')m*=B.resist.auto;
 if(partnerHome2811(kind))m*=C2811.partner.tempt.auto;
 return m;
}
if(B2811.autoHabit2771)autoHabit2771=function(why,...a){
 let m=1;
 try{if(s&&!s.dead&&s.age>=18&&Array.isArray(why)&&why.length){const k=autoKind2811();if(k)m=autoMul2811(k);}}catch(e){console.error(e);m=1;}
 if(m===1||typeof thought277==='undefined')return B2811.autoHabit2771.call(this,why,...a);
 const A=thought277.auto,b=A.base;A.base=b*m;
 try{return B2811.autoHabit2771.call(this,why,...a);}finally{A.base=b;}
};

// ---------- 2. Привычки партнёра ----------
function partnerOf2811(){
 const P=typeof currentPartner==='function'?currentPartner():null;
 if(!P||P.alive===false||!(P.age>=18))return null;
 if(typeof livesWith75==='function'){try{return livesWith75(P)?P:null;}catch(e){}}
 return P.cohabit&&(P.country||s.country)===s.country?P:null;
}
// Курит / много пьёт ли человек (по стране, полу, склонности; бросил по вашей просьбе — нет). Только чтение.
function npcHabit2811(P,kind){
 if(!P||!(P.age>=18))return false;
 if(P.quit2811&&P.quit2811[kind]!=null)return false;
 const R=habits2811Country[P.country||s.country]||habits2811Country.de,C=C2811.partner;
 let share=(R[kind]||[0,0])[P.gender==='f'?1:0];
 const b=bent2811(P,kind);
 if(b==='prone')share*=C.prone;else if(b==='resist')share*=C.resist;
 return h2811('npc|'+kind+'|'+P.id)<Math.min(.9,share);
}
function partnerHome2811(kind){const P=s?partnerOf2811():null;return !!P&&npcHabit2811(P,kind);}
function regular2811(kind){const h=s?.habits78?.[kind];return !!h&&h.strength>=3&&!h.mode;}
// Пассивное курение: живёте с курильщиком, сами регулярно не курите (обещал курить меньше — вполовину).
function passive2811(){
 if(!s||s.dead||s.age<18||regular2811('smoke'))return 0;
 const P=partnerOf2811();
 if(!P||!npcHabit2811(P,'smoke'))return 0;
 return C2811.partner.passive*(P.cut2811?.smoke!=null?.5:1);
}
// Пассивное курение — в общей сумме habitPenalty261 (healthCeiling259 261 вычитает её до округления).
if(typeof habitPenalty261==='function'){
 const hp=habitPenalty261;
 habitPenalty261=function(...a){
  const out=hp.apply(this,a);
  try{const p=passive2811();if(p>0&&out&&Number.isFinite(out.total)){out.passive2811=p;out.total+=p;}}catch(e){console.error(e);}
  return out;
 };
}
// Давление 281.1 на отношения: раз в квартал, по источнику (key) — не больше cap напряжения и aCap тепла сверх
// прежнего; источник пропал — отдаётся назад (back за квартал). z.rel[id][key] = {s, a} — сколько уже добавлено.
function press2811(z,P,key,on,d,cause){
 if(!P||P.alive===false)return;
 const X=C2811.press,r=(z.rel??={})[P.id]??={},a=r[key]??={s:0,a:0};
 if(t2811()%3!==0)return;
 if(on){
  const ds=Math.max(0,Math.min(fin2811(d.strain)*3,(d.cap??X.cap)-a.s)),da=Math.max(0,Math.min(fin2811(d.affection)*3,(d.aCap??X.aCap)-a.a));
  if(ds<=0&&da<=0)return;
  a.s+=ds;a.a+=da;
  const dl={};if(ds>0)dl.strain=ds;if(da>0)dl.affection=-da;
  rel2811(P,dl,cause);
 }else if(a.s>0||a.a>0){
  const ds=Math.min(a.s,X.back),da=Math.min(a.a,X.backA);
  a.s-=ds;a.a-=da;
  calm2811(()=>rel(P,{strain:-ds,affection:da}));
  if(a.s<=0&&a.a<=0)delete r[key];
 }
}
// Источники, которых сейчас нет, отдают назад (у всех, у кого что-то копилось).
function pressIdle2811(z,live){
 for(const [id,r] of Object.entries(z.rel||{})){
  const P=(s.people||[]).find(p=>p.id===id);
  if(!P||P.alive===false){delete z.rel[id];continue;}
  for(const key of Object.keys(r))if(!live.has(id+'|'+key))press2811(z,P,key,false);
 }
}
function partnerMonth2811(z,t,live){
 const P=partnerOf2811();if(!P)return;
 const C=C2811.partner;let rate=0;
 for(const kind of ['smoke','drink']){
  if(!npcHabit2811(P,kind))continue;
  if(regular2811(kind))continue;
  const cut=P.cut2811?.[kind]!=null?.5:1;
  rate=Math.max(rate,C.strain*cut);
  const last=z.sk??-99;
  if(t-last>=C.sketchGap&&h2811('sk|'+kind+'|'+P.id+'|'+t)<C.sketch*cut){
   const L=T2811.partner;
   if(logged2811(()=>log(fill2811(kind==='smoke'?L.sketchTitle:L.drinkTitle,{N:P},P),fill2811(pick2811(kind==='smoke'?L.smokeSketch:L.drinkSketch,'skt|'+P.id+'|'+t),{N:P},P),'Привычки')))z.sk=t;
  }
 }
 // Курит и пьёт — один источник с одним потолком.
 if(rate>0){live.add(P.id+'|phab');press2811(z,P,'phab',true,{strain:rate,cap:C.cap},'home');}
 // Партнёр не курит, а вы — да: напряжение «привычка» (275.47), разговор — прежний concern261.
 if(['smoke','drink'].some(kind=>regular2811(kind)&&!npcHabit2811(P,kind))){live.add(P.id+'|hhab');press2811(z,P,'hhab',true,{strain:C.heroStrain,cap:C.heroCap},'habit');}
}
function askQuote2811(P,kind){
 if(typeof persuade27586!=='function')return null;
 return persuade27586(P,'quit2811',{key:kind});
}
function askWhy2811(P,kind){
 const z=rs2811(),t=t2811();
 return z?.ask?.[P.id+':'+kind]!=null&&t-z.ask[P.id+':'+kind]<C2811.partner.ask?T2811.partner.again:'';
}
function askMenu2811(P,kind){
 if(!P||!s)return;
 const L=T2811.partner,res=askQuote2811(P,kind);
 if(!res)return;
 const why=askWhy2811(P,kind);
 const Y=Math.round(res.yes*100),W=Math.round(res.comp*100),Z=Math.max(0,100-Y-W);
 show(fill2811(L.title[kind],{N:P},P),fill2811(L.text[kind],{N:P},P),[
  {label:L.go,disabled:!!why,why:why||undefined,hint:why||fill2811(L.goHint,{Y,W,Z}),fn:()=>{
   const z=st2811(),t=t2811();
   z.ask[P.id+':'+kind]=t;
   try{commitPersuade27586(P,res);}catch(e){console.error(e);}
   if(res.out==='yes'){P.quit2811={...(P.quit2811||{}),[kind]:t};log(fill2811(L.rec.yes[kind],{N:P},P),fill2811(L.recText.yes[kind],{N:P},P),'Привычки');}
   else if(res.out==='comp'){P.cut2811={...(P.cut2811||{}),[kind]:t};log(fill2811(L.rec.comp[kind],{N:P},P),fill2811(L.recText.comp[kind],{N:P},P),'Привычки');}
   else{rel2811(P,{strain:2},'home');log(fill2811(L.rec.no,{N:P},P),fill2811(L.recText.no,{N:P},P),'Привычки');}
   save();
  }},
  {label:L.back,fn:()=>{}}
 ]);
}
window.askMenu2811=askMenu2811;
if(typeof cfg27586==='object'&&cfg27586?.persuade){cfg27586.persuade.imp.quit2811=C2811.partner.imp;cfg27586.persuade.comp.quit2811=C2811.partner.comp;}

// ---------- 3. Ставки ----------
function betOf2811(){return rs2811()?.bet||{strength:0};}
function betRegular2811(){const b=betOf2811();return s&&!s.dead&&s.age>=18&&b.strength>=3&&!b.mode;}
function betShare2811(st){const R=C2811.bet.reg;return R[Math.min(R.length-1,Math.max(0,st-3))];}
function betAmt2811(){const b=betOf2811();return Math.max(1,Math.round(fin2811(c().wage)/12*betShare2811(b.strength||3)));}
function betEp2811(){return Math.max(1,Math.round(fin2811(c().wage)/12*C2811.bet.ep));}
function betDue2811(){return betRegular2811()?betAmt2811():0;}
function betBent2811(){
 const k=['smoke','drink'].map(x=>bent2811(s,x));
 return k.includes('prone')?'prone':k.includes('resist')?'resist':null;
}
function betEpisode2811(z,t){
 const b=z.bet,amt=betEp2811();
 if(!(fin2811(s.cash)>=amt))return false;
 if(!payExpense23(amt,T2811.bet.label,'bet2811:'+t))return false;
 const rep=b.used!=null&&t-b.used<=4;
 b.strength=Math.min(6,rep?(b.strength||0)+1:1);b.used=t;
 const B=T2811.bet;
 if(b.strength>=3)log(B.regTitle,fill2811(B.regText,{M:money(betAmt2811())}),'Привычки');
 else if(!z.told.bet){z.told.bet=t;log(B.ep,fill2811(B.epText,{M:money(amt)}),'Привычки');}
 return true;
}
function betMonth2811(z,t,live){
 const b=z.bet,C=C2811.bet,B=T2811.bet;
 const why=typeof hard2771==='function'?hard2771():[];
 if(betRegular2811()){
  if(b.paid===t){
   b.years=fin2811(b.years)+1/12;
   b.strength=Math.min(6,(b.strength||3)+1);
   s.mood=clamp(s.mood+C.mood);
   const P=partnerOf2811();if(P){live.add(P.id+'|bet');press2811(z,P,'bet',true,{strain:C.strain,cap:C.cap},'money');}
   if(t-(z.win??-99)>=12&&h2811('win|'+t)<C.win){if(logged2811(()=>log(B.win,B.winText,'Привычки')))z.win=t;s.mood=clamp(s.mood+3);}
  }
  return;
 }
 // Ломка после начала паузы при зависимости.
 if(b.mode&&b.mode!==b.lm&&b.strength>=4&&!b.wd){b.wd=C.withdraw;log(B.pause,B.pauseText,'Привычки');}
 b.lm=b.mode||null;
 if(b.wd>0){s.mood=clamp(s.mood-2);b.wd--;}
 // Срыв в тяжёлый месяц.
 if(b.mode&&b.strength>=4&&why.length&&h2811('slip|'+t)<C.relapse*(psyOn2811()?.8:1)){delete b.mode;b.wd=0;log(B.slip,B.slipText,'Привычки');return;}
 // Эпизод в тяжёлый период.
 if(!b.mode&&why.length&&b.used!==t){
  // Привязано к «привычке самой» 277.1: тесты, которые её выключают (thought277.auto.base = 0), выключают и ставки.
  const ab=typeof thought277==='object'&&thought277?.auto?fin2811(thought277.auto.base)/.05:1;
  let p=C.start*why.length*ab;
  if((b.strength||0)>0||b.used!=null&&t-b.used<=24)p*=2.5;
  const bb=betBent2811();if(bb)p*=C2811.bent[bb].auto;
  p=Math.min(C.cap,p);
  if(h2811('bet|'+t)<p&&betEpisode2811(z,t))return;
 }
 // Сила тает: на паузе каждый месяц (с силы 4 — через месяц), без ставок 4 мес. — раз в квартал.
 if(b.strength&&b.used!==t&&(b.mode==='pause'?(b.strength<4||t%2===1):(t-b.used>=4&&t%3===0)))b.strength--;
}
function chargeBet2811(){
 if(!s||s.dead||!betRegular2811())return;
 const z=st2811(),b=z.bet,t=t2811();
 if(b.paid===t)return;
 const amt=betAmt2811();
 if(!(fin2811(s.cash)>=amt)){b.mode='limit';log(T2811.bet.noMoney,T2811.bet.noMoneyText,'Привычки');return;}
 s.cash-=amt;s.clock.spent=fin2811(s.clock.spent)+amt;
 if(Number.isFinite(s.clock.receiptFinance))s.clock.receiptFinance-=amt;
 b.paid=t;b.used=t;
}
function lines2811(L){
 try{if(L&&!L.minor&&Array.isArray(L.out)){const v=betDue2811();if(v>=.5)L.out.push({id:'bet2811',label:T2811.bet.label,v});}}catch(e){console.error(e);}
 return L;
}
if(typeof lifestyleBase282==='object'&&lifestyleBase282&&typeof lifestyleBase282.lines27514==='function'){
 const b=lifestyleBase282.lines27514;
 lifestyleBase282.lines27514=function(...a){return lines2811(b.apply(this,a));};
}else if(B2811.lines27514)lines27514=function(...a){return lines2811(B2811.lines27514.apply(this,a));};
if(typeof lifestyleBase282==='object'&&lifestyleBase282&&typeof lifestyleBase282.monthlyFinance==='function'){
 const b=lifestyleBase282.monthlyFinance;
 lifestyleBase282.monthlyFinance=function(...a){const out=b.apply(this,a);try{chargeBet2811();}catch(e){console.error(e);}return out;};
}else if(B2811.monthlyFinance)monthlyFinance=function(...a){const out=B2811.monthlyFinance.apply(this,a);try{chargeBet2811();}catch(e){console.error(e);}return out;};
if(B2811.monthlyBudget)monthlyBudget=function(...a){
 const b=B2811.monthlyBudget.apply(this,a);
 try{
  if(b&&rs2811()&&typeof at27514==='function'){
   const v=at27514(1,()=>betDue2811());
   if(v>=.5){b.cost=fin2811(b.cost)+v;if(Number.isFinite(b.free))b.free-=v;b.bet2811=v;}
  }
 }catch(e){console.error(e);}
 return b;
};
function betMenu2811(){
 if(!s||s.dead||s.age<18)return;
 const z=st2811(),b=z.bet,B=T2811.bet,t=t2811();
 const S=b.mode?B.state[b.mode]:!b.strength?B.state.none:b.strength>=3?B.state.regular:B.state.rare;
 show(B.menuTitle,fill2811(B.menuText,{S,M:money(betAmt2811())}),[
  {label:B.btnBack,hidden:!b.mode,fn:()=>{delete b.mode;save();}},
  {label:B.btnLimit,disabled:!b.strength||b.mode==='limit',fn:()=>{b.mode='limit';save();}},
  {label:B.btnPause,disabled:!b.strength||b.mode==='pause',fn:()=>{b.mode='pause';save();}},
  {label:B.btnClose,hint:B.closeHint,disabled:!b.strength||t-(b.closed??-99)<3,fn:()=>{
   b.closed=t;b.mode='pause';b.strength=Math.max(0,b.strength-1);log(B.closeRec,B.closeText,'Привычки');save();}}
 ]);
}
window.betMenu2811=betMenu2811;
if(B2811.habitsMenu78)habitsMenu78=function(...a){
 const b=rs2811()?.bet;
 if(!b||!(b.strength>0||b.used!=null)||typeof menu65!=='function')return B2811.habitsMenu78.apply(this,a);
 const m=menu65;
 menu65=function(title,list,...r){menu65=m;return m.call(this,title,[...(list||[]),[T2811.bet.label,()=>betMenu2811()]],...r);};
 try{return B2811.habitsMenu78.apply(this,a);}finally{menu65=m;}
};

// ---------- 4. Выгорание ----------
function working2811(){
 if(!s||s.dead||s.age<16)return false;
 if(s.job&&!s.job.suspended28)return true;
 try{return typeof owner283==='function'&&!!owner283();}catch(e){return false;}
}
function burnOn2811(){return !!rs2811()?.burn?.on;}
function burnTh2811(){const B=C2811.burn;return B.th[0]+Math.floor(h2811('th|'+(s?.visualSeed33||''))*(B.th[1]-B.th[0]+1));}
function psyOn2811(){return !!(s?.clock?.tasks||[]).some(x=>x&&x.kind==='psy2811'&&!['completed','cancelled'].includes(x.state));}
function overNow2811(){
 if(!working2811())return false;
 let short=false;
 try{const st=typeof timeState276==='function'?timeState276():null;short=!!st&&fin2811(st.strain)>0&&(st.strainCool||0)===0;}catch(e){}
 return short||fin2811(s.workHours)>=C2811.burn.over.hours;
}
function leaveNow2811(t){try{return typeof leaveNow302==='function'&&leaveNow302(t);}catch(e){return false;}}
// Счёт не выше порога + top; пока выгорание — не копится. Выход — calm месяцев без перегрузки подряд (3–6 по зерну
// выгорания; в отпуске или у психолога месяц засчитывается за два), счёт тогда — до endAt.
function burnMonth2811(z,t){
 const B=C2811.burn,u=z.burn,th=burnTh2811(),help=leaveNow2811(t)||psyOn2811();
 const over=overNow2811()&&fin2811(s.clock.fatigue)>=B.over.fatigue&&!leaveNow2811(t);
 if(over&&!u.on)u.sc=Math.min(th+B.top,fin2811(u.sc)+B.up);
 else if(!over)u.sc=Math.max(0,fin2811(u.sc)-(working2811()?B.decay:B.idle)-(help?B.help:0));
 u.sc=+u.sc.toFixed(3);
 if(!u.on&&u.sc>=th){
  u.on={t0:t,calm:0,need:B.calm[0]+Math.floor(h2811('calm|'+t)*(B.calm[1]-B.calm[0]+1))};u.n=(u.n||0)+1;
  s.mood=clamp(s.mood-3);
  log(T2811.burn.title,fill2811(T2811.burn.text),'Здоровье');
 }else if(u.on){
  u.on.calm=over?0:fin2811(u.on.calm)+(help?2:1);
  if(s.job&&typeof company18==='function')calm2811(()=>{const c=company18();if(c&&Number.isFinite(c.performance)&&c.performance>B.perfFloor)c.performance=Math.max(B.perfFloor,clamp(c.performance-B.perf));});
  if(u.on.calm>=(u.on.need||B.calm[0])&&t-u.on.t0>=B.minMonths){u.on=null;u.last=t;u.sc=Math.min(u.sc,B.endAt);log(T2811.burn.end,T2811.burn.endText,'Здоровье');}
 }
}
function psyFee2811(){return Math.max(1,Math.round(fin2811(c().cost)*C2811.psy.fee));}
function psyWhy2811(){
 const W=T2811.burn.psyWhy,tot=psyFee2811()*C2811.psy.months;
 if(psyOn2811())return W.going;
 if(fin2811(s.cash)<tot)return fill2811(W.money,{N:C2811.psy.months});
 return '';
}
function startPsy2811(back){
 if(!s||s.dead||s.age<16)return false;
 const why=psyWhy2811();if(why){toast(why);return false;}
 const fee=psyFee2811(),tot=fee*C2811.psy.months,B=T2811.burn;
 const go=()=>{
  if(psyOn2811())return;
  if(!spend231(tot,B.psyPay))return;
  task16('psy2811',B.psyTask,C2811.psy.months,{fee2811:tot},C2811.psy.hours);
 };
 if(typeof gate276==='function'&&!gate276({label:B.psyTask,hours:C2811.psy.hours,area:'plans',go,back:back||burnMenu2811}))return false;
 go();save();render();
 return true;
}
window.startPsy2811=startPsy2811;
function burnMenu2811(){
 if(!s||s.dead)return;
 const B=T2811.burn,on=burnOn2811(),fee=psyFee2811(),why=psyWhy2811();
 const opts=[];
 if(s.job&&typeof leaveMenu302==='function')opts.push({label:B.leave,fn:()=>leaveMenu302()});
 if(s.job&&typeof hoursMenu==='function')opts.push({label:B.hours,fn:()=>hoursMenu()});
 opts.push({label:fill2811(B.psy,{M:money(fee)}),disabled:!!why,why:why||undefined,
  hint:why||fill2811(B.psyHint,{H:C2811.psy.hours,N:C2811.psy.months,T:money(fee*C2811.psy.months)}),fn:()=>startPsy2811(burnMenu2811)});
 opts.push({label:B.close,fn:()=>{}});
 show(B.menuTitle,on?B.menuText:B.menuOff,opts);
}
window.burnMenu2811=burnMenu2811;
if(typeof prepaid27573==='object'&&prepaid27573&&!prepaid27573.psy2811)prepaid27573.psy2811={back:true,pay:[T2811.burn.psyPay]};
if(B2811.finishTask)finishTask=function(t,...rest){
 if(t&&t.kind==='psy2811'){
  if(['completed','cancelled','paused'].includes(t.state)||(typeof startTask05==='function'&&!startTask05(t)))return;
  if(typeof archiveTask05==='function')archiveTask05(t,'completed');else t.state='completed';
  s.mood=clamp(s.mood+3);
  const z=st2811();z.burn.sc=Math.max(0,fin2811(z.burn.sc)-2);z.psy=(z.psy||0)+1;
  own2811(()=>log(T2811.burn.psyEnd,fill2811(T2811.burn.psyEndText,{N:C2811.psy.months}),'Здоровье'));
  save();
  return;
 }
 return B2811.finishTask.call(this,t,...rest);
};
if(B2811.clubMonth19)clubMonth19=function(...a){
 const m0=s?.mood;
 const out=B2811.clubMonth19.apply(this,a);
 try{if(burnOn2811()&&Number.isFinite(m0)&&s.mood>m0)s.mood=clamp(m0+(s.mood-m0)*C2811.burn.club);}catch(e){console.error(e);}
 return out;
};

// ---------- 5. Привыкание к хорошему ----------
// Оплата часа. Индексация 294 (j.idx294.t сменился) — не прибавка: в такой месяц только новая точка отсчёта.
function hourly2811(){
 const j=s?.job;if(!j||j.suspended28||!(fin2811(j.salary)>0))return 0;
 return j.salary/(fin2811(s.workHours)||40);
}
function jobKey2811(){const j=s?.job;return j?[j.company||j.employer||'',j.title||'',j.profession||''].join('|'):'';}
function ownSnap2811(){
 const homes=(s.properties||[]).filter(x=>x&&!x.share274&&!x.inherited58&&!x.inherited).map(x=>String(x.id||''));
 const cars=(s.transport56?.vehicles||[]).filter(v=>v&&v.status==='owned'&&v.owner==='player'&&!v.gift).map(v=>String(v.id||''));
 return {h:homes,c:cars};
}
function joyAdd2811(z,v,n){if(!v)return;s.mood=clamp(s.mood+v);z.joy.push({t:t2811(),v,n,d:0});if(z.joy.length>12)z.joy.splice(0,z.joy.length-12);}
function joyMonth2811(z,t,first){
 const J=C2811.joy;
 // Прежние радости уходят.
 for(const j of z.joy){if(j.t<t&&j.d<j.n){s.mood=clamp(s.mood-j.v/j.n);j.d++;}}
 z.joy=z.joy.filter(j=>j.d<j.n);
 const r=hourly2811(),cc=s.country,o=z.sal;
 if(!first&&r>0&&o&&o.cc===cc&&o.r>0){
  const q=r/o.r;
  if(o.job===jobKey2811()&&(s.job?.idx294?.t??null)!==(o.it??null)){}
  else if(q>=J.min)joyAdd2811(z,Math.min(J.max,Math.round(J.k*Math.log(q))),J.fade);
  else if(q<=1/J.min)joyAdd2811(z,Math.max(-J.max,Math.round(J.k*Math.log(q))),J.loss);
 }
 z.sal=r>0?{cc,r,it:s.job?.idx294?.t??null,job:jobKey2811()}:null;
 const own=ownSnap2811();
 if(!first&&z.own){
  if(own.h.some(id=>!z.own.h.includes(id)))joyAdd2811(z,J.home,J.fade);
  if(own.c.some(id=>!z.own.c.includes(id)))joyAdd2811(z,J.car,J.fade);
 }
 z.own=own;
}

// ---------- 6. Смысл: база настроения ----------
function valueMet2811(k){
 const kids=()=>(s.people||[]).some(p=>p.alive&&(p.bio27?.parents||[]).includes('player'));
 const P=typeof currentPartner==='function'?currentPartner():null;
 switch(k){
  case 'family':return P||kids()?true:s.age>=28?false:null;
  case 'career':return s.job?((fin2811(s.job.rank27524)||1)>=2?true:null):(s.age>=25&&s.age<64&&!s.path16?.study?false:null);
  case 'stability':{const home=(s.properties||[]).some(x=>x&&!x.share274);return home?true:!s.job&&s.age>=25&&s.age<64?false:null;}
  case 'creativity':return Object.keys(s.hobbies||{}).length?true:s.age>=25?false:null;
  case 'freedom':{let t=null;try{t=typeof tripEnd2771==='function'?tripEnd2771():null;}catch(e){}return Number.isFinite(t)&&t2811()-t<=24?true:null;}
 }
 return null;
}
function lonely2811(){
 if(s.age<18)return false;
 const P=typeof currentPartner==='function'?currentPartner():null;
 if(P)return false;
 return !(s.people||[]).some(p=>p.alive&&p.id!=='player'&&(p.bond||0)>=60);
}
function meaning2811(){
 if(!s||s.dead||!(s.age>=16))return 0;
 const M=C2811.meaning;let v=0;
 try{v+=Math.min(M.goalMax,(typeof active296==='function'?active296().length:0)*M.goal);}catch(e){}
 if(traitsOn2811()&&typeof values2772==='function'){
  try{values2772(s).forEach((k,i)=>{const ok=valueMet2811(k);if(ok===true)v+=M.value;else if(ok===false&&i===0)v+=M.miss;});}catch(e){}
 }
 if(lonely2811())v+=M.lonely;
 if(burnOn2811())v+=C2811.burn.mood;
 return Math.max(M.min,Math.min(M.max,v));
}
moodBase27545=function(...a){
 const T=B2811.moodBase27545.apply(this,a);
 try{return T+meaning2811();}catch(e){console.error(e);return T;}
};

// ---------- 7. Переработка ----------
// Доля переработки: часы работы сверх over.hours (до +share.hours — 1) или нехватка недели 276 (до share.miss ч — 1).
function overShare2811(){
 const C=C2811.over;let w=0;
 if(s.job&&!s.job.suspended28)w=Math.max(w,Math.min(1,(fin2811(s.workHours)-C.hours+1)/C.share.hours));
 if(working2811()){try{const st=timeState276(),m=typeof monthNow276==='function'?monthNow276():null;
  if(fin2811(st.strain)>0&&(st.strainCool||0)===0)w=Math.max(w,Math.min(1,Math.max(.1,fin2811(m?.missing)/C.share.miss)));}catch(e){}}
 return Math.max(0,w);
}
function overMonth2811(z,t,live){
 const C=C2811.over,w=overShare2811();
 z.ow=w>0?(z.ow||0)+1:0;
 if(z.ow<C.months)return;
 const P=partnerOf2811();
 if(P){
  live.add(P.id+'|over');press2811(z,P,'over',true,{affection:C.affection*w,strain:C.strain*w,cap:C.cap,aCap:C.aCap},'work');
  if(t-(z.os??-99)>=C.gap&&h2811('ow|'+P.id+'|'+t)<C.sketch){
   if(logged2811(()=>log(fill2811(T2811.over.title,{N:P},P),fill2811(pick2811(T2811.over.text,'owt|'+t),{N:P},P),'Семья')))z.os=t;
  }
 }
 try{if(typeof children54==='function')for(const k of calm2811(()=>children54()))if(!k.city18||k.city18===residenceCity()){live.add(k.id+'|over');press2811(z,k,'over',true,{affection:C.kids*w,strain:0,aCap:C.kidsCap});}}catch(e){console.error(e);}
}

// ---------- Мысли 277.1 ----------
if(B2811.candidateList2771)candidateList2771=function(...a){
 const out=B2811.candidateList2771.apply(this,a);
 try{
  const z=rs2811(),t=t2811();
  if(s&&!s.dead&&s.age>=18&&z){
   if(z.burn?.on)out.push({src:'burn2811',key:'burn2811:'+z.burn.on.t0,w:3,make:()=>({text:fill2811(T2811.burn.thought),b0:z.burn.on.t0})});
   const b=z.bet;
   if(b&&b.strength>=3&&!b.mode)out.push({src:'bet2811',key:'bet2811',w:2,make:()=>({text:T2811.bet.thought})});
   const P=partnerOf2811();
   if(P)for(const kind of ['smoke','drink'])if(npcHabit2811(P,kind)&&!regular2811(kind)&&P.cut2811?.[kind]==null&&!askWhy2811(P,kind))
    out.push({src:'smoke2811',key:'smoke2811:'+P.id+':'+kind,w:1,make:()=>({text:fill2811(T2811.partner.thought[kind],{N:P},P),pid:P.id,kind})});
   if(P&&(z.ow||0)>=C2811.over.months)out.push({src:'over2811',key:'over2811:'+P.id,w:1,make:()=>({text:fill2811(T2811.over.thought,{N:P},P),pid:P.id})});
  }
 }catch(e){console.error(e);}
 return out;
};
const src2811=['burn2811','bet2811','smoke2811','over2811'];
if(B2811.still2771)still2771=function(cur,...a){
 if(!src2811.includes(cur?.src))return B2811.still2771.call(this,cur,...a);
 const z=rs2811();if(!z)return false;
 if(cur.src==='burn2811')return !!z.burn?.on;
 if(cur.src==='bet2811')return betRegular2811();
 const P=partnerOf2811();
 if(!P||P.id!==cur.pid)return false;
 if(cur.src==='smoke2811')return npcHabit2811(P,cur.kind)&&P.cut2811?.[cur.kind]==null;
 return (z.ow||0)>=C2811.over.months;
};
if(B2811.acts2771)acts2771=function(cur,...a){
 if(!src2811.includes(cur?.src))return B2811.acts2771.call(this,cur,...a);
 const B=T2811.burn;
 if(cur.src==='burn2811'){
  const out=[];
  if(s.job&&typeof leaveMenu302==='function')out.push({label:B.leave,fn:()=>leaveMenu302()});
  out.push({label:B.menuTitle,fn:()=>burnMenu2811()});
  return out;
 }
 if(cur.src==='bet2811')return [{label:T2811.bet.thoughtBtn,fn:()=>betMenu2811()}];
 const P=(s.people||[]).find(p=>p.id===cur.pid);
 if(!P)return [];
 if(cur.src==='smoke2811')return [{label:fill2811(T2811.partner.askBtn[cur.kind],{N:P},P),fn:()=>askMenu2811(P,cur.kind)}];
 const out=[];
 if(typeof meetingsMenu53==='function')out.push({label:fill2811(T2811.over.btnMeet,{N:P},P),fn:()=>meetingsMenu53(P)});
 if(s.job&&typeof hoursMenu==='function')out.push({label:T2811.over.btnHours,fn:()=>hoursMenu()});
 return out;
};
if(B2811.actionCatalog24)actionCatalog24=function(...a){
 const list=B2811.actionCatalog24.apply(this,a);
 try{if(Array.isArray(list)&&s&&!s.dead&&s.age>=16&&(burnOn2811()||working2811()))
  list.push({id:'burn2811',group:'Здоровье',label:T2811.burn.menuTitle,keywords:T2811.burn.search,reason:'',fn:()=>burnMenu2811()});}catch(e){console.error(e);}
 return list;
};

// «Психолог · начало» — когда встречи начались (дело пошло), а не при оплате.
function psyStart2811(z){
 const task=(s.clock.tasks||[]).find(x=>x&&x.kind==='psy2811'&&!['completed','cancelled','planned','paused'].includes(x.state));
 if(task&&!task.told2811){task.told2811=1;log(T2811.burn.psyStart,T2811.burn.psyStartText,'Здоровье');}
}
// ---------- Месяц ----------
function month2811(){
 if(!s||s.dead||!s.clock)return;
 const z=st2811(),t=t2811();
 if(z.t===t)return;
 const first=z.t==null;z.t=t;
 joyMonth2811(z,t,first);
 if(s.age<18)return;
 if(!first){
  const live=new Set();
  partnerMonth2811(z,t,live);
  betMonth2811(z,t,live);
  burnMonth2811(z,t);
  overMonth2811(z,t,live);
  pressIdle2811(z,live);
  psyStart2811(z);
 }
}
autonomousMonth=function(...a){
 const out=B2811.autonomousMonth.apply(this,a);
 try{month2811();}catch(e){console.error(e);}
 return out;
};
// Продолжение жизни: всё заново; за курящего или пьющего человека новый герой получает привычку умеренной силы.
if(B2811.transformLife274)transformLife274=function(F,O,R,...rest){
 let had=null;
 try{if(R&&R.age>=18)had=['smoke','drink'].filter(k=>npcHabit2811(R,k));}catch(e){had=null;}
 const out=B2811.transformLife274.call(this,F,O,R,...rest);
 try{
  if(F&&F!==O&&F.habits2811)delete F.habits2811;
  if(F&&F!==O&&had&&had.length){
   const H=F.habits78??={smoke:{strength:0},drink:{strength:0}},tk=F.clock?.ticks??0;
   for(const k of had){H[k]??={strength:0};if((H[k].strength||0)<C2811.heir.strength){H[k].strength=C2811.heir.strength;H[k].used=tk;}}
  }
 }catch(e){console.error(e);}
 return out;
};
