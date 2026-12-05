'use strict';
// 275.73 «Пачка P1: деньги и работа» (данные и тексты — fixes27573-data.js; тест tools/verify27573_money.js).
// Последним перед forks306.js (после fixes27571.js, romance316*.js и troupe317*.js): все обёртки внешние.
//  1. Предоплата при отмене. Дело, за которое платят при записи (курс, допуск, признание диплома, автошкола…), отменённое
//     до начала («Запланировано»), возвращает деньги тем, кто платил (prepaid27573.back), а где деньги не вернуть (сбор,
//     госпошлина, взнос) — это сказано заранее: «Отменить» в расписании открывает подтверждение с суммой; запись об отмене
//     говорит, вернули ли и сколько. Сумма — запомненная в момент оплаты (t.paid27573: обёртки spend231 и payExpense23 и
//     дело, появившееся сразу после оплаты — task16 сразу, push в расписание — микрозадачей) или поле дела (amt);
//     на экране — ровно то, что вернётся. Уже начатое дело — как было («уже понесённые расходы не отменяются»).
//  2. Конец хода месяца: ни одно число в s не NaN/Infinity (s.cash, кошельки людей, зарплата, долги, дела, бюджет — весь
//     s, кроме журналов); не число — последнее известное (деньги, кошельки, зарплата) или 0, в консоль — путь поля
//     (один раз на поле), без записи в «Историю». Отрисовка ничего не пишет.
//  3. Праздник близких: подростка (до 18) не просят платить свою часть — угощает приглашающий (q.paid, q.fee = 0).
//  4. Сокращение в декрете: в стране, где в отпуске по уходу за ребёнком сокращать нельзя (leave27573 — везде, кроме
//     США после 3 мес.), бросок прежний (тот же Math.random), но сокращения нет; выпал бы — по h2752 (без случайных
//     чисел игры) отметка s.job.lay27573, и должность сокращают в начале первого месяца после защищённого срока (до денег
//     месяца; прогноз и monthlyBudget видят это через contractEnds27530, пособие 283 — «не по своей воле»).
//     «Декрет закончен» говорит правду: прежнее место ждёт или работы, на которую вернуться, нет — и почему.
//  5. Удалённые вакансии другой страны, где работодатель берёт только живущих там (allowedCountries), не показываются;
//     пустой список это объясняет. Переехали туда — вакансии квартала возвращаются (память страницы, в s не пишется).
const B27573={};
for(const k of ['spend231','payExpense23','task16','cancelTask','taskList05','advanceMonth','monthlyFinance','layoffRisk231',
 'careerIncident18','endParentalLeave54','offerOccasion54','occasionMenu54','occasionsMenu54','respondOccasion54','startTask05',
 'makeVacancies16','vacResults2732','jobsView16','familyMoveMenu61','contractEnds27530','lossReason283','forecast27514','salarySim294'])
 B27573[k]=typeof window[k]==='function'?window[k]:null;
function fin73(v){v=Number(v);return Number.isFinite(v)?v:0;}
function fx73(from,to){try{if(!from||from===to)return 1;const r=typeof fxRate86==='function'?fxRate86(from,to):1;return Number.isFinite(r)&&r>0?r:1;}catch(e){return 1;}}
function fill73(t,o){return String(t||'').replace(/\{([A-Z])\}/g,(m,k)=>o[k]!=null?String(o[k]):'');}
function newLogs73(L0){const L=s?.log||[];const i=L0?L.indexOf(L0):-1;return L.slice(0,i<0?Math.min(4,L.length):i);}

// ---------- 1. Предоплата при отмене ----------
// Оплата привязывается только к своему делу: то же назначение платежа (prepaid27573[вид].pay) и дело создано сразу
// после этой оплаты (до любой следующей); чужая сумма делу не достаётся никогда.
let pay27573=null;
function payFits27573(rec,kind){const P=prepaid27573[kind];return !!(P&&rec&&Array.isArray(P.pay)&&P.pay.includes(rec.purpose));}
function adopt27573(rec){
 if(!rec||pay27573!==rec)return;
 pay27573=null;
 try{
  if(rec.s!==s||!s?.clock||rec.tick!==s.clock.ticks)return;
  const fresh=s.clock.tasks.filter(t=>t&&!rec.ids.has(t.id)&&!t.paid27573&&payFits27573(rec,t.kind));
  if(fresh.length===1)fresh[0].paid27573={p:rec.parts,cc:rec.cc,t:rec.tick,...(rec.led?{led:rec.led}:{})};
 }catch(e){console.error(e);}
}
function notePay27573(parts,purpose,led){
 if(!s?.clock||!Array.isArray(s.clock.tasks)||!parts?.length)return;
 if(pay27573)adopt27573(pay27573);
 const rec={s,purpose:String(purpose??''),led:led||null,parts:parts.map(a=>({payer:a.payer,amount:fin73(a.amount)})).filter(a=>a.amount>0),cc:s.country,tick:s.clock.ticks,ids:new Set(s.clock.tasks.map(t=>t?.id))};
 if(!rec.parts.length)return;
 pay27573=rec;
 Promise.resolve().then(()=>adopt27573(rec));
}
if(B27573.spend231)spend231=function(amount,purpose,key=null,...rest){
 const adult=!!s&&s.age>=18;
 const out=B27573.spend231.call(this,amount,purpose,key,...rest);
 try{if(out&&adult&&Number.isFinite(amount)&&amount>0)notePay27573([{payer:'player',amount}],purpose);}catch(e){console.error(e);}
 return out;
};
if(B27573.payExpense23)payExpense23=function(amount,purpose,key,...rest){
 let last=null;
 try{const led=s?.family17?.ledger;last=Array.isArray(led)?led[led.length-1]:null;}catch(e){last=null;}
 const out=B27573.payExpense23.call(this,amount,purpose,key,...rest);
 try{
  const L=s?.family17?.ledger,e=Array.isArray(L)?L[L.length-1]:null;
  if(out&&e&&e!==last&&e.key==='expense23:'+key)notePay27573(e.parts,purpose,e.key);
 }catch(e){console.error(e);}
 return out;
};
if(B27573.task16)task16=function(kind,...rest){
 const t=B27573.task16.call(this,kind,...rest);
 try{
  const rec=pay27573;
  if(t&&rec&&rec.s===s&&rec.tick===s.clock.ticks&&!rec.ids.has(t.id)&&!t.paid27573&&payFits27573(rec,kind)){t.paid27573={p:rec.parts,cc:rec.cc,t:rec.tick,...(rec.led?{led:rec.led}:{})};pay27573=null;}
 }catch(e){console.error(e);}
 return t;
};
// Что известно об оплате дела: сколько (в нынешней валюте), кто платил, вернут ли при отмене сейчас. Без оплаты (дело
// бесплатное или записано до 275.73) — null: ни подтверждения, ни строки о деньгах.
function prepayInfo27573(t){
 const P=t&&prepaid27573[t.kind];if(!P)return null;
 let parts=t.paid27573?.p||null,cc=t.paid27573?.cc||null;
 if(!parts&&P.amt){
  const v=Number(String(P.amt).split('.').reduce((o,k)=>o?.[k],t));
  if(Number.isFinite(v)&&v>0){parts=[{payer:'player',amount:v}];cc=t.country195||t.event197?.country||(typeof t.country==='string'?t.country:null)||s.country;}
 }
 const sum=parts?parts.reduce((n,a)=>n+fin73(a.amount)*fx73(cc,s.country),0):0;
 if(!(sum>0))return null;
 // до начала: «Запланировано» или поставлено на паузу, не начавшись
 const planned=(t.state==='planned'||t.state==='paused')&&!(t.progress>0)&&t.startedAtTick==null;
 return {P,parts,cc,sum,planned,back:!!P.back&&planned};
}
// Кому вернут: «вам» (платили вы или платил умерший), «тому, кто платил: мама — Имя» — роль по древу (kinLabel2757).
function backTo27573(info){
 let me=false;const who=[];
 for(const a of info.parts||[]){
  const p=a.payer!=='player'&&typeof living==='function'?living(a.payer):null;
  if(!p){me=true;continue;}
  let r='';try{r=typeof kinLabel2757==='function'?kinLabel2757(p):(p.role||'');}catch(e){r=p.role||'';}
  const w=(r?String(r).charAt(0).toLowerCase()+String(r).slice(1)+' — ':'')+p.name;
  if(!who.includes(w))who.push(w);
 }
 const T=prepaid27573T;
 return (me?T.toYou:'')+(me&&who.length?T.and:'')+(who.length?fill73(who.length>1?T.toThem:T.toOne,{N:who.join(', ')}):'');
}
function refund27573(info){
 for(const a of info.parts||[]){
  const amt=fin73(a.amount);if(!(amt>0))continue;
  const p=a.payer!=='player'&&typeof living==='function'?living(a.payer):null;
  if(p)p.privateCash=fin73(p.privateCash)+amt*fx73(info.cc,p.country);
  else s.cash=fin73(s.cash)+amt*fx73(info.cc,s.country);
 }
}
// Возвращённая заявка не считается попыткой: срок повтора и номер попытки — как до неё; запись в журнале семьи
// (payExpense23) уходит — иначе повторная оплата с тем же ключом в этом месяце не списалась бы, а «Деньги семьи» и
// итоги 309 видели бы возвращённый расход.
function undo27573(t){
 try{
  const x=path16();
  if(t.kind==='pathLicense'&&x.retry)delete x.retry['license-'+t.profession+'-'+t.country];
  if((t.kind==='recog310'||t.kind==='reg310')&&x.recogTry310&&t.key310!=null&&x.recogTry310[t.key310]>0)x.recogTry310[t.key310]--;
  const k=t.paid27573?.led,f=s.family17;
  if(k&&f&&Array.isArray(f.ledger))f.ledger=f.ledger.filter(e=>e?.key!==k);
 }catch(e){console.error(e);}
}
function why73(info){return info.P.why||'';}
if(B27573.cancelTask)cancelTask=function(id,...rest){
 let t=null,info=null;
 try{t=s?.clock?.tasks?.find(q=>q.id===id)||null;info=t?prepayInfo27573(t):null;}catch(e){info=null;}
 const L0=s?.log?.[0];
 const out=B27573.cancelTask.call(this,id,...rest);
 try{
  if(!info||!s||!info.planned)return out;
  if(s.clock.tasks.includes(t)&&t.state!=='cancelled')return out; // не отменилось
  const T=prepaid27573T,M=money(info.sum);let add;
  if(info.back){
   const W=backTo27573(info);refund27573(info);undo27573(t);
   t.refund27573=info.sum;
   add=fill73(T.logBack,{M,W});
  }else add=fill73(T.logKeep,{M,Y:why73(info)});
  const e=newLogs73(L0).find(e=>e&&typeof e.text==='string'&&e.text.indexOf(t.label)===0);
  if(e)e.text+=add;
  if(typeof save==='function')save();
  if(typeof render==='function')render();
 }catch(e){console.error(e);}
 return out;
};
// Подтверждение отмены (из расписания): сумма на кнопке — ровно то, что вернётся.
function cancelAsk27573(id){
 const t=s?.clock?.tasks?.find(q=>q.id===id),info=t?prepayInfo27573(t):null;
 if(!info||!info.planned)return cancelTask(id);
 const T=prepaid27573T,M=money(info.sum);
 const text=info.back?fill73(T.back,{M,W:backTo27573(info)}):fill73(T.keep,{M,Y:why73(info)});
 const yes=info.back?fill73(T.yesBack,{M}):T.yes;
 show(fill73(T.title,{L:t.label}),text,[{label:yes,fn:()=>cancelTask(id)},{label:T.no,fn:()=>{}}]);
}
if(B27573.taskList05)taskList05=function(...args){
 let html=B27573.taskList05.apply(this,args);
 try{
  for(const t of s?.clock?.tasks||[]){
   if(!prepaid27573[t?.kind])continue;
   const info=prepayInfo27573(t);if(!info?.planned)continue;
   html=html.split('onclick="cancelTask(\''+t.id+'\')"').join('onclick="cancelAsk27573(\''+t.id+'\')"');
  }
 }catch(e){console.error(e);}
 return html;
};
// «Переезд с семьёй» → дело «Переезд · Имя» → «Отменить подготовку»: подсказка, что деньги на сборы не вернут.
function hintShow73(match,hint,fn){
 const old=show;let done=false;
 show=function(title,text,opts=[],...more){
  if(!done){done=true;show=old;try{opts=(opts||[]).map(o=>{const h=o&&match(o)?hint(o):null;return h?{...o,hint:h}:o;});}catch(e){console.error(e);}}
  return old.call(this,title,text,opts,...more);
 };
 try{return fn();}finally{if(!done)show=old;}
}
if(B27573.familyMoveMenu61)familyMoveMenu61=function(...args){
 // строка дела в окне: её действие откроет окно дела — там у «Отменить подготовку» будет подсказка
 const old=show;let first=true;
 show=function(title,text,opts=[],...more){
  if(first){first=false;show=old;
   try{opts=(opts||[]).map(o=>{
    const t=o&&s?.clock?.tasks?.find(t=>t.kind==='inviteMove'&&t.label===o.label&&!['completed','cancelled'].includes(t.state));
    if(!t||typeof o.fn!=='function')return o;
    const info=prepayInfo27573(t),fn0=o.fn;
    if(!info||!(info.sum>0))return o;
    return {...o,fn:()=>hintShow73(q=>q.label==='Отменить подготовку',()=>fill73(prepaid27573T.familyHint,{M:money(info.sum)}),fn0)};
   });}catch(e){console.error(e);}
  }
  return old.call(this,title,text,opts,...more);
 };
 try{return B27573.familyMoveMenu61.apply(this,args);}finally{if(first)show=old;}
};

// ---------- 2. Конец хода месяца: числа без NaN ----------
const finWarn27573=new Map(); // жизнь (saveId) → пути, о которых уже предупредили (память страницы)
function finWarned27573(){const k=s?.saveId||'';let w=finWarn27573.get(k);if(!w){w=new Set();finWarn27573.set(k,w);}return w;}
// Под тестами и прогонщиком (navigator.webdriver) — счётчик починок: tools/harness.js считает их ошибкой «не число».
function finCount27573(path){try{if(navigator.webdriver){const c=window.__nan27573??={n:0,paths:[]};c.n++;c.paths.push(path);if(c.paths.length>200)c.paths.splice(0,c.paths.length-200);}}catch(e){}}
const finLast27573={s:null,cash:null,pc:new Map(),sal:null};
const finSkip27573=new Set(['log','eventAudit05','taskArchive05']);
const finMoney27573=/cash|salary|balance|amount|(^p|P)ay|(^f|F)ee|cost|price|budget|debt|wage|income|(^r|R)ent|(^s|S)um|total|money|saving|deposit|wallet|capital|revenue|profit|(^t|T)ax|(^b|B)ill|pension|benefit/;
function finCheck27573(){
 if(!s||typeof s!=='object')return 0;
 const L=finLast27573;let n=0;
 if(L.s!==s){L.s=s;L.cash=null;L.pc=new Map();L.sal=null;}
 const fix=(obj,key,path,v)=>{
  obj[key]=v;n++;finCount27573(path);
  const W=finWarned27573();
  if(!W.has(path)){W.add(path);try{console.warn('275.73: '+path+' — не число, исправлено на '+v);}catch(e){}}
 };
 const own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
 if(!Number.isFinite(s.cash))fix(s,'cash','s.cash',L.cash!=null?L.cash:0);
 for(const p of Array.isArray(s.people)?s.people:[])
  if(p&&typeof p==='object'&&own(p,'privateCash')&&!Number.isFinite(p.privateCash))fix(p,'privateCash','s.people['+p.id+'].privateCash',L.pc.has(p.id)?L.pc.get(p.id):0);
 if(s.job&&typeof s.job==='object'&&own(s.job,'salary')&&!Number.isFinite(s.job.salary))fix(s.job,'salary','s.job.salary',L.sal!=null?L.sal:0);
 for(const d of Array.isArray(s.debts)?s.debts:[])
  if(d&&typeof d==='object')for(const k of ['balance','payment'])if(own(d,k)&&!Number.isFinite(d[k]))fix(d,k,'s.debts['+(d.id??'?')+'].'+k,0);
 // весь s, кроме журналов: NaN → 0; ±Infinity → 0 только у денежных полей (у прочих Infinity бывает «никогда»)
 const seen=new WeakSet(),P=['s'],moneyKey=k=>finMoney27573.test(String(k));
 const bad=(v,k)=>Number.isNaN(v)||!Number.isFinite(v)&&moneyKey(k);
 const walk=(o,depth)=>{
  if(!o||typeof o!=='object'||seen.has(o)||depth>60)return;
  seen.add(o);
  if(Array.isArray(o)){
   for(let i=0;i<o.length;i++){const v=o[i];
    if(typeof v==='number'){if(bad(v,P[P.length-1]))fix(o,i,P.join('')+'['+i+']',0);}
    else if(v&&typeof v==='object'){P.push('['+(v.id!=null?v.id:i)+']');walk(v,depth+1);P.pop();}}
   return;
  }
  for(const k in o){
   if(!own(o,k)||depth===0&&finSkip27573.has(k))continue;
   const v=o[k];
   if(typeof v==='number'){if(bad(v,k))fix(o,k,P.join('')+'.'+k,0);}
   else if(v&&typeof v==='object'){P.push('.'+k);walk(v,depth+1);P.pop();}
  }
 };
 walk(s,0);
 L.cash=Number.isFinite(s.cash)?s.cash:L.cash;
 for(const p of Array.isArray(s.people)?s.people:[])if(p&&Number.isFinite(p.privateCash))L.pc.set(p.id,p.privateCash);
 if(s.job&&Number.isFinite(s.job.salary))L.sal=s.job.salary;
 return n;
}
// Последнее известное — с открытия жизни (только память страницы).
function finSeed27573(){try{if(s&&finLast27573.s!==s){finLast27573.s=s;finLast27573.pc=new Map();finLast27573.cash=Number.isFinite(s.cash)?s.cash:null;finLast27573.sal=s.job&&Number.isFinite(s.job.salary)?s.job.salary:null;for(const p of s.people||[])if(p&&Number.isFinite(p.privateCash))finLast27573.pc.set(p.id,p.privateCash);}}catch(e){}}
if(B27573.advanceMonth)advanceMonth=function(...args){
 finSeed27573();
 const t0=s?.clock?.ticks;
 const out=B27573.advanceMonth.apply(this,args);
 try{
  if(s&&s.clock&&s.clock.ticks!==t0){
   const n=finCheck27573();
   if(n){if(typeof save==='function')save();if(typeof render==='function')render();}
  }
 }catch(e){console.error(e);}
 return out;
};

// ---------- 3. Праздник близких: подросток не платит свою часть ----------
function teen27573(q){return !!(q&&s&&s.age<18&&q.local&&!q.paid&&!q.paid54);}
function teenFree27573(q){if(!teen27573(q))return false;q.paid=true;q.fee=0;q.teen27573=true;return true;}
if(B27573.offerOccasion54)offerOccasion54=function(...args){
 const L0=s?.log?.[0];
 const q=B27573.offerOccasion54.apply(this,args);
 try{
  if(q&&typeof q==='object'){
   const fee=q.fee;
   if(teenFree27573(q)){
    const old='Ваша часть: '+money(fee)+'.';
    for(const e of newLogs73(L0))if(e&&typeof e.text==='string'&&e.text.includes(old))e.text=e.text.replace(old,occasion27573T.paidLog);
   }
  }
 }catch(e){console.error(e);}
 return q;
};
// Прощание (fixes27523) зовёт прежний offerOccasion54 мимо обёртки выше — то же правило после него.
if(typeof createFuneral27523==='function'){
 const b=createFuneral27523;
 createFuneral27523=function(...args){
  const L0=s?.log?.[0];
  const q=b.apply(this,args);
  try{if(q&&typeof q==='object'){const fee=q.fee;if(teenFree27573(q)){const old='Ваша часть: '+money(fee)+'.';for(const e of newLogs73(L0))if(e&&typeof e.text==='string'&&e.text.includes(old))e.text=e.text.replace(old,occasion27573T.paidLog);}}}catch(e){console.error(e);}
  return q;
 };
}
// «Ожидают ответа»: подростку — «Приглашающий угощает» (при ответе так и будет), а не «Своя часть».
if(typeof decisionItems24==='function'){
 const b=decisionItems24;
 decisionItems24=function(...args){
  const out=b.apply(this,args);
  try{if(Array.isArray(out)&&s&&s.age<18)for(const it of out)if(it?.ref?.kind==='occasion54'&&it.note==='Своя часть'&&teen27573(it.q||events54().invitations.find(q=>q.id===it.ref.id)))it.note=occasion27573T.paid.replace(/\.$/,'');}catch(e){console.error(e);}
  return out;
 };
}
// Приглашение, пришедшее подростку до 275.73: на экране — «угощает» (только на время показа), при ответе — так и есть.
function asTeen27573(fn,self,args){
 const qs=[];
 try{for(const q of events54().invitations||[])if(teen27573(q)){qs.push([q,q.paid,q.fee]);q.paid=true;q.fee=0;}}catch(e){}
 try{return fn.apply(self,args);}finally{for(const [q,p,f] of qs){q.paid=p;q.fee=f;}}
}
if(B27573.occasionMenu54)occasionMenu54=function(...args){return asTeen27573(B27573.occasionMenu54,this,args);};
if(B27573.occasionsMenu54)occasionsMenu54=function(...args){return asTeen27573(B27573.occasionsMenu54,this,args);};
if(B27573.respondOccasion54)respondOccasion54=function(id,accept,...rest){
 try{if(accept){const q=events54().invitations.find(q=>q.id===id);teenFree27573(q);}}catch(e){console.error(e);}
 return B27573.respondOccasion54.call(this,id,accept,...rest);
};
if(B27573.startTask05)startTask05=function(t,...rest){
 try{if(t?.kind==='occasion54'&&t.state==='planned'){const q=events54().invitations.find(q=>q.id===t.occasion54);teenFree27573(q);}}catch(e){console.error(e);}
 return B27573.startTask05.call(this,t,...rest);
};

// ---------- 4. Сокращение в декрете ----------
let force27573=null;
function leave73(){try{return typeof parentalLeave54==='function'?parentalLeave54('player')||null:null;}catch(e){return null;}}
// Защищено ли сейчас (на s.clock.ticks — прогноз сдвигает тик) место работника в декрете.
function shielded27573(){
 const l=leave73();if(!l)return false;
 const m=(leave27573[s.country]||[Infinity])[0];
 return s.clock.ticks-fin73(l.started)<m;
}
let held27573=null; // работа, которую прогноз убрал на время расчёта (withoutJob27530)
function lay27573(job){
 const j=job||s?.job,D=j?.lay27573;if(!D)return null;
 const c=j.company18; // не company18(): та заводит компанию и тратит случайные числа
 return c&&c.id===D.co?D:null;
}
function due27573(job){try{return !!lay27573(job)&&!shielded27573();}catch(e){return false;}}
if(B27573.layoffRisk231)layoffRisk231=function(...args){
 if(force27573!=null)return force27573;
 return B27573.layoffRisk231.apply(this,args);
};
if(B27573.careerIncident18)careerIncident18=function(...args){
 try{
  // company18() — как первой строкой прежней функции (компания заводится тем же броском, в том же порядке)
  const c=s?.job&&shielded27573()&&typeof company18==='function'?company18():null;
  if(c){
   const trainee=typeof leftNow305==='function'&&leftNow305()>0;
   if(!trainee&&!lay27573()){
    let r=0;try{r=fin73(layoffRisk231(c));}catch(e){r=0;}
    if(r>0&&h2752('lay27573|'+c.id+'|'+s.clock.ticks)<r)s.job.lay27573={t:s.clock.ticks,co:c.id};
   }
   force27573=0;
   try{return B27573.careerIncident18.apply(this,args);}finally{force27573=null;}
  }
 }catch(e){force27573=null;console.error(e);}
 return B27573.careerIncident18.apply(this,args);
};
// Пока сокращение отложено, руководитель не предлагает ни повышения, ни прибавки.
if(typeof careerOffer18==='function'){
 const b=careerOffer18;
 careerOffer18=function(...args){try{if(lay27573())return;}catch(e){console.error(e);}return b.apply(this,args);};
}
// Отложенное сокращение — в начале месяца, до денег (как конец срочного договора): зарплаты этого месяца уже нет.
function begin27573(){
 if(!s||s.dead||!s.job||!due27573())return;
 const job=s.job,c=job.company18;
 c.history=Array.isArray(c.history)?c.history:[];
 c.history.push({tick:s.clock.ticks,type:'redundancy',title:job.title,salary:job.salary,leave27573:true});
 path16().experience.employment.push({type:'redundancy',employerId:c.id,title:job.title,end:s.clock.ticks,companyHistory:c.history,leave27573:true});
 s.flags=s.flags||{};s.flags.lastSalary=job.salary;s.flags.lastSalaryCountry=s.country;
 const m=(leave27573[s.country]||[Infinity])[0],still=!!leave73();
 log('Должность сокращена',job.title+': компания закрыла позицию. Опыт и история сохранены.'+(still?fill73(leave27573T.laidShield,{M:m}):leave27573T.laid),'Работа',true);
 s.job=null;s.workHours=null;/* 275.75: без часов прежней работы */
 try{if(typeof reviewRedundancy174==='function')reviewRedundancy174(job);}catch(e){console.error(e);}
 try{if(typeof heavy277==='function')heavy277('layoff');}catch(e){console.error(e);}
}
if(B27573.monthlyFinance)monthlyFinance=function(...args){
 try{begin27573();}catch(e){console.error(e);}
 return B27573.monthlyFinance.apply(this,args);
};
if(B27573.contractEnds27530)contractEnds27530=function(...args){return B27573.contractEnds27530.apply(this,args)||due27573();};
if(typeof withoutJob27530==='function'){
 const b=withoutJob27530;
 withoutJob27530=function(fn,self,args){const h=held27573;held27573=s?.job||h;try{return b.call(this,fn,self,args);}finally{held27573=h;}};
}
// Пособие 283: отложенное сокращение — «не по своей воле» и в прогнозе, где работу убрали на время расчёта.
if(B27573.lossReason283)lossReason283=function(since,...rest){
 try{
  const j=s?.job||held27573,q=j?.contract45;
  const e=typeof employment283==='function'?employment283().filter(e=>e&&Number.isFinite(e.end)&&e.end>=since).at(-1):null;
  if(j&&!e&&due27573(j)&&!(q?.type==='fixed'&&Number.isFinite(q.until)&&s.clock.ticks>=q.until))return 'fired';
 }catch(e){console.error(e);}
 return B27573.lossReason283.call(this,since,...rest);
};
if(B27573.forecast27514)forecast27514=function(...args){
 const out=B27573.forecast27514.apply(this,args);
 try{
  const D=lay27573();
  if(D&&Array.isArray(out)){
   const x=s.clock,T=x.ticks;
   for(const row of out){let hit=false;try{x.ticks=row.tick;hit=due27573();}finally{x.ticks=T;}if(hit){row.notes?.push('сокращение');break;}}
  }
 }catch(e){console.error(e);}
 return out;
};
// Индексация 294 в прогнозе: работа, которую сократят, после этого не дорожает.
if(B27573.salarySim294)salarySim294=function(j,t,...rest){
 try{
  if(j&&j===s?.job&&lay27573()){
   const x=s.clock,T=x.ticks;let k=null;
   for(let u=T+1;u<=t;u++){let hit=false;try{x.ticks=u;hit=due27573();}finally{x.ticks=T;}if(hit){k=u;break;}}
   if(k!=null)return B27573.salarySim294.call(this,j,k-1,...rest);
  }
 }catch(e){console.error(e);}
 return B27573.salarySim294.call(this,j,t,...rest);
};
// «Декрет закончен» — правда о том, куда возвращаетесь.
function leaveText27573(l){
 const T=leave27573T;
 if(l.person!=='player'){const p=typeof living==='function'?living(l.person):null;return p?fill73(T.partner,{N:p.name}):T.none;}
 if(!l.employer)return T.none;
 const c=s.job?.company18||null;
 if(c&&c.id===l.employer)return fill73(T.back,{J:typeof jobTitle27516==='function'?jobTitle27516(s.job.title):s.job.title})+(lay27573()?T.backLay:'');
 let e=null;try{e=(path16().experience.employment||[]).filter(e=>e&&Number.isFinite(e.end)&&e.end>=fin73(l.started)).at(-1)||null;}catch(err){e=null;}
 const r=!e?T.why.other:e.type==='redundancy'||e.reason==='illness284'?T.why.redundancy:/contract/.test(String(e.reason||''))?T.why.contract:e.reason==='quit'?T.why.quit:e.reason==='relocation'?T.why.move:T.why.other;
 return fill73(T.lost,{R:r})+(s.job?fill73(T.now,{J:typeof jobTitle27516==='function'?jobTitle27516(s.job.title):s.job.title}):'');
}
if(B27573.endParentalLeave54)endParentalLeave54=function(id,...rest){
 let l=null;try{l=family54().leaves.find(l=>l.id===id&&l.status==='active')||null;}catch(e){l=null;}
 const text=l?leaveText27573(l):null;
 const L0=s?.log?.[0];
 const out=B27573.endParentalLeave54.call(this,id,...rest);
 try{
  if(out&&text){
   const e=newLogs73(L0).find(e=>e&&e.title==='Декрет закончен');
   if(e){e.text=text;if(typeof save==='function')save();}
  }
 }catch(e){console.error(e);}
 return out;
};

// ---------- 5. Удалённые вакансии другой страны ----------
const remoteHidden27573=new WeakMap(); // path16() → {key, list} — память страницы, в сохранение не пишется
function remoteBlocked27573(v){return !!(v&&v.format==='remote'&&Array.isArray(v.allowedCountries)&&!v.allowedCountries.includes(s.country));}
function remoteFilter27573(){
 const x=path16();if(!x||!Array.isArray(x.vacancies))return;
 let H=remoteHidden27573.get(x);
 if(!H||H.key!==x.marketKey){H={key:x.marketKey,list:[]};remoteHidden27573.set(x,H);}
 const back=H.list.filter(v=>!remoteBlocked27573(v)&&!x.vacancies.some(o=>o.id===v.id));
 if(back.length){H.list=H.list.filter(v=>remoteBlocked27573(v));x.vacancies.push(...back);}
 if(x.vacancies.some(remoteBlocked27573)){
  const hide=x.vacancies.filter(remoteBlocked27573);
  x.vacancies=x.vacancies.filter(v=>!remoteBlocked27573(v));
  for(const v of hide)if(!H.list.some(o=>o.id===v.id))H.list.push(v);
 }
}
if(B27573.makeVacancies16)makeVacancies16=function(...args){
 const out=B27573.makeVacancies16.apply(this,args);
 try{if(s)remoteFilter27573();}catch(e){console.error(e);}
 return out;
};
function remoteNone27573(){
 try{const v=path16().view;if(v?.format==='remote'&&v.country&&v.country!==s.country)return fill73(remote27573T.none,{W:typeof inCountry27536==='function'?inCountry27536(v.country):'в '+(countries[v.country]?.name||v.country)});}catch(e){}
 return null;
}
if(B27573.vacResults2732)vacResults2732=function(...args){
 const html=B27573.vacResults2732.apply(this,args),t=remoteNone27573();
 return t?html.replace('Под выбранные фильтры вакансий пока нет.',esc(t)):html;
};
if(B27573.jobsView16)jobsView16=function(...args){
 const html=B27573.jobsView16.apply(this,args),t=remoteNone27573();
 return t?html.replace('Для этого направления нет вакансий выбранного формата.',esc(t)):html;
};
