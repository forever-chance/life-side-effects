'use strict';
// Сборка 277b «Шлюз и темп» — второй шаг режиссёра событий (docs/plans/277/plan.md, разделы 2.2–2.6 и 3; решения
// владелицы 30.11 в разделе 7). Подключается после meet277.js, последним перед bootstrap61.js: видит всё, что накопили
// прежние обёртки. Таблицы — director277-data.js (pendingClass277, noticeClass277, tempo277, freqTable277, hideable277,
// stopKinds277, heavyNow277, windowCooldown277).
//
// Шлюз решает только, КОГДА и ПРИДЁТ ЛИ событие: заголовки окон, подписи и порядок вариантов не трогает.
// 1. Очередь окон s.pending. Новое окно хода времени (месяц, год) — по классу: обязательное — сразу; ответ и важное —
//    если есть место в бюджете («стакан»: доливается каждый месяц, вмещает 1–3 — пачка после тихих месяцев), иначе
//    целиком, без изменений полей, — в отложенные s.director277.g.held (не больше 20, у каждого срок): ответ ждёт до
//    2 месяцев и приходит сверх бюджета, важное — до 3 месяцев и тихо пропадает. Возврат — через ту же проверку,
//    что у очереди (pendingValid05: живой q.id), питомцы и прочее — по своим полям (petId, personId, businessId).
//    Обычное окно в «спокойно» и «обычно» время не останавливает (решение владелицы 01.12): животное на улице и
//    соболезнование — пунктом «Ожидают ответа» со сроком (parkTerm277), «Тяжёлый месяц» — окном, не больше одного в
//    месяц, не в месяц важного и не чаще раза в полгода (до 277.1). В «насыщенно» — окнами, как раньше. Одно окно (вид) — не чаще раза в полгода. Окна, которые положил
//    сам игрок (действие, дело из расписания, поездка), и всё, что уже лежит в очереди старого сохранения, — как раньше.
// 2. «Ожидают ответа». Новые приглашения (hideable277) — не больше 1/2/3 в месяц по темпу («спокойно» — только от
//    близких), одно и то же — не чаще раза в полгода; лишнее прячется своей отметкой g.hide (не «×») и истекает само.
//    Пункты с последствием по сроку не прячутся никогда. Каталог (обычное) в «спокойно» и «обычно» время не останавливает.
//    Пункты, которые сами останавливают время (stopKinds277), считаются в бюджет важных.
// 3. Затишье 2–3 месяца после тяжёлого (только обязательное и ответы). Тихий год — каталог, события дела и инициативы
//    близких до ×1,5 (тяжёлое не трогается).
// 4. Одна таблица частоты freq277 (каталог, друзья, мастер-классы, события дела, инициативы близких).
// 5. Настройки (в «Помощи» → «Настройки»): «Темп жизни», «Удары судьбы» (пониже — тяжёлое ×0,6: происшествия, кражи,
//    расставание по инициативе партнёра, проблемы в деле, сокращение; болезни и смерть — нет), «До следующего важного».
// Режиссёр не тратит случайные числа игры: свои решения — по зерну жизни (h2752).

const gate277Base={advanceMonth,rollYear,decisionItems24,
 helpMenu:typeof helpMenu180==='function'?helpMenu180:null,show};
let own277=new WeakSet(); // окна, положенные делом из расписания или поездкой в этом ходе времени (итог вашего плана)
let skip277=null;          // «До следующего важного»: идёт ли перемотка
let skipWhy277='';         // почему перемотка встала (для проверок)
let gateBusy277=0;

function gate277(){
 const d=director277();
 const g=d.g??={v:1};
 g.w??=null;g.mt??=null;g.mi??=0;g.mo??=0;g.inv??=0;g.imp??=[];g.calm??=-1;g.last??={};g.held??=[];g.seen??={};g.hide??={};
 g.st??={};for(const k of ['held','back','gone','lost','forced','drop','hide','heavy','imp','dup','rep','park'])g.st[k]??=0;g.park??=[];
 g.fate??='normal';g.evt??=0;
 return g;
}
function tempoKey277(){const f=s?.catalog245?.frequency;return tempo277[f]?f:'normal';}
function tempoOf277(){return tempo277[tempoKey277()];}
// Читающие функции (удары судьбы, место, тихий год, частота) состояние не меняют: их зовут и экраны (риск сокращения
// в карточке работы), а отрисовка не должна менять сохранение. Меняют его только ход времени и выбор в настройках.
function fate277(){return s?.director277?.g?.fate==='low'?fateLow277:1;}
function hg277(key){return typeof h2752==='function'?h2752('277b|'+key):(hash277('277b|'+(s?.visualSeed33||'')+'|'+key)%100000)/100000;}
function trace277(ch,key,cls,act){if(Array.isArray(window.__gate277))window.__gate277.push([s.age,tick277(),ch,String(key),cls,act]);}

// ---------- Бюджет: «стакан» ----------
function month277(){
 const g=gate277(),t=tick277(),T=tempoOf277();
 g.since??=t;
 if(g.w==null)g.w=T.cap;
 if(g.mt!==t){
  const dt=g.mt==null?1:Math.max(0,Math.min(12,t-g.mt));
  g.w=Math.min(T.cap,g.w+T.rate*dt);g.mt=t;g.mi=0;g.mo=0;g.inv=0;
 }
 g.w=Math.min(T.cap,g.w);
 g.imp=g.imp.filter(x=>t-x<12);
 return g;
}
// Стакан на этот месяц — как его увидит month277, но без записи.
function view277(){
 const g=s?.director277?.g,t=tick277(),T=tempoOf277();
 if(!g)return {w:T.cap,mi:0,imp:[],calm:-1,since:t};
 let w=g.w??T.cap,mi=g.mi||0;
 if(g.mt!==t){w+=T.rate*(g.mt==null?1:Math.max(0,Math.min(12,t-g.mt)));mi=0;}
 return {w:Math.min(T.cap,w),mi,imp:(g.imp||[]).filter(x=>t-x<12),calm:g.calm??-1,since:g.since??t};
}
function room277(){
 const v=view277(),T=tempoOf277();
 return tick277()>=v.calm&&v.w>=1&&v.mi<T.cap&&v.imp.length<T.year;
}
// Ответ: в затишье тоже приходит, если в стакане есть место.
function roomAnswer277(){const v=view277(),T=tempoOf277();return v.w>=1&&v.mi<T.cap&&v.imp.length<T.year;}
function spend277(){const g=month277(),t=tick277();g.w=Math.max(-1,g.w-1);g.mi++;g.imp.push(t);g.st.imp++;g.evt++;}
function heavy277(key){
 const g=month277(),t=tick277();
 g.st.heavy++;g.evt++;
 // Затишье: два-три следующих месяца — только обязательное и ответы.
 g.calm=Math.max(g.calm,t+3+(hg277('calm|'+t+'|'+key)<.5?1:0));
 trace277('heavy',key,'heavy','heavy');
}
// Тихий год: важных за последние 12 месяцев меньше нижней границы темпа — каталог и ответы до ×1,5.
function quiet277(){
 const g=view277(),t=tick277(),T=tempoOf277(),span=Math.min(12,t-g.since);
 if(span<6)return 1;
 const need=T.floor*span/12,n=g.imp.length;
 return n>=need?1:Math.min(1.5,1+.5*(need-n)/need);
}
// Одна таблица частоты: источник спрашивает, во сколько раз чаще или реже ему приходить.
function freq277(src,e){
 if(!s)return 1;
 const r=freqTable277[src]||{},T=tempoOf277();
 if(r.heavy&&r.heavy(e))return fate277();
 let f=r.tempo===false?1:T.freq;
 if(r.quiet)f*=quiet277();
 if(r.room&&!room277())f=0;
 return f;
}

// ---------- Окна очереди ----------
function qClass277(q){return pendingClass277[q?.type]||'important';}
// То же событие: тот же вид, те же устойчивые id и то же содержание. У окон без устойчивого id (оффер — только job,
// подросток — только name, переезд — страна) различает содержание: «Оффер А» и «Оффер Б» — два разных окна.
const sameKeys277=['id','personId','petId','businessId','storyId','findId','kind','node','goalId','litterId','stage'];
const sameBody277=['job','name','country','from','message','petName','ids'];
function same277(a,b){
 if(a===b)return true;
 if(a.type!==b.type||!sameKeys277.every(k=>a[k]===b[k]))return false;
 try{return sameBody277.every(k=>JSON.stringify(a[k])===JSON.stringify(b[k]));}catch(e){return false;}
}
function heldValid277(q){
 try{if(typeof pendingValid05==='function'&&!pendingValid05(q))return false;}catch(e){return false;}
 if(q.personId!=null&&!living(q.personId))return false;
 if(q.petId!=null&&!(s.pets||[]).some(p=>p.id===q.petId&&p.alive!==false))return false;
 if(q.businessId!=null&&typeof ownedEnterprises168==='function'&&!ownedEnterprises168().some(b=>b.id===q.businessId))return false;
 if(s.pending.some(x=>same277(x,q)))return false;
 return true;
}
function expire277(q){if(q?.ledgerKey05&&s.eventLedger05?.[q.ledgerKey05])s.eventLedger05[q.ledgerKey05].status='expired';}
// Ответы выше: ответ; важное от человека, с которым сейчас натянуто или который болеет, — сразу за ответами.
function prio277(x){
 if(x.forced)return 5;
 if(x.c==='answer')return 4;
 if(x.c==='ordinary')return 1;
 const p=x.q.id?living(x.q.id):x.q.personId?living(x.q.personId):null;
 return p&&((p.inner?.strain||0)>=40||(p.health??100)<40)?3:2;
}
// Одно окно — не чаще раза в полгода: вид окна и человек (свидание с Ниной и свидание с Олегом — разные окна).
function wkey277(q){const who=q.id??q.personId;return String(q.type)+(who!=null?':'+who:'');}
function cooled277(q){
 const g=gate277(),t=tick277(),m=windowCooldown277[q.type]??6,k=wkey277(q);
 return m>0&&g.last[k]!=null&&t-g.last[k]<m;
}
function windows277(before){
 const g=month277(),t=tick277(),T=tempoOf277();
 const fresh=s.pending.filter(q=>!before.has(q)&&!own277.has(q));
 const out=new Set(),back=[],cand=[];
 let changed=false;
 // Отложенные: смысл и сроки.
 for(const h of g.held.splice(0)){
  if(!h?.q||!heldValid277(h.q)){g.st.lost++;expire277(h?.q);trace277('held',h?.q?.type,h?.c,'lost');changed=true;continue;}
  const waited=t-h.t;
  if(h.c==='answer'&&waited>=2){cand.push({q:h.q,c:'answer',h,forced:true});continue;}
  if(h.c!=='answer'&&waited>=3){g.st.gone++;expire277(h.q);trace277('held',h.q.type,h.c,'gone');changed=true;continue;}
  cand.push({q:h.q,c:h.c,h});
 }
 for(const q of fresh){
  const c=qClass277(q);
  if(c==='must'){trace277('win',q.type,c,'deliver');g.evt++;continue;}
  out.add(q);
  if(cand.some(x=>x.h&&same277(x.q,q))){g.st.dup++;trace277('win',q.type,c,'dup');continue;}
  cand.push({q,c});
 }
 cand.sort((a,b)=>prio277(b)-prio277(a)||(a.h?.t??t)-(b.h?.t??t));
 const deliver=(x,pay=true)=>{
  if(x.h){back.push(x.q);g.st.back++;}else out.delete(x.q);
  if(pay)spend277();else g.evt++;
  if(x.forced)g.st.forced++;
  if(x.c!=='answer')g.last[wkey277(x.q)]=t;
  trace277('win',x.q.type,x.c,x.forced?'forced':x.h?'back':'deliver');
 };
 const hold=x=>{
  if(x.h){g.held.push(x.h);return;}
  g.held.push({q:x.q,c:x.c==='answer'?'answer':'important',t});g.st.held++;changed=true;
  trace277('win',x.q.type,x.c,'held');
 };
 for(const x of cand){
  const type=x.q.type;
  // Последствие уже наступило (конкурент, аренда, уход сотрудника): окно — только ваш ответ. Приходит сразу.
  if(heavyNow277.has(type)){deliver(x);heavy277(type);continue;}
  if(x.forced){deliver(x);continue;}
  if(x.c==='answer'){if(roomAnswer277())deliver(x);else hold(x);continue;}
  if(x.c==='ordinary'){
   // Обычное не ждёт: не нашлось места — не приходит (сверх темпа, в месяц важного, тот же вид за полгода).
   // «Спокойно» и «обычно»: животное на улице и соболезнование — пунктом «Ожидают ответа» (время не стоит).
   if(!T.ordStops&&parkTerm277[type]){
    if(!cooled277(x.q)){park277(x.q);g.last[wkey277(x.q)]=t;trace277('win',type,'ordinary','park');}
    else{g.st.drop++;expire277(x.q);trace277('win',type,'ordinary','drop');}
    changed=true;continue;
   }
   if(!cooled277(x.q)&&(T.ordStops||g.mo<T.ordWin&&g.mi===0)){g.mo++;deliver(x,false);}
   else{g.st.drop++;expire277(x.q);trace277('win',type,'ordinary','drop');changed=true;}
   continue;
  }
  // Повтор того же окна раньше полугода не ждёт — не приходит (ждать ему дольше трёх месяцев).
  if(cooled277(x.q)){if(x.h)g.st.gone++;else g.st.rep++;expire277(x.q);trace277('win',type,x.c,'rep');changed=true;continue;}
  if(!room277())hold(x);else deliver(x);
 }
 // Не больше 20 отложенных: сначала уходит самое старое важное, ответ — приходит.
 while(g.held.length>20){
  const i=g.held.findIndex(h=>h.c!=='answer');
  if(i>=0){const [h]=g.held.splice(i,1);g.st.gone++;expire277(h.q);trace277('held',h.q.type,h.c,'gone');}
  else{const [h]=g.held.splice(0,1);back.push(h.q);g.st.back++;g.st.forced++;spend277();trace277('win',h.q.type,'answer','forced');}
 }
 if(out.size){s.pending=s.pending.filter(q=>!out.has(q));changed=true;}
 if(back.length){s.pending.push(...back);changed=true;}
 return changed;
}

// ---------- «Ожидают ответа» ----------
function itemKey277(i){return i?.ref?i.ref.kind+':'+i.ref.id:null;}
function keysNow277(){try{return new Set(gate277Base.decisionItems24().map(itemKey277).filter(Boolean));}catch(e){return new Set();}}
function closeTo277(p){return !!p&&p.alive&&((typeof kin27==='function'&&kin27(p))||(p.bond||0)>=50||['Партнер','Друг'].includes(p.role)&&(p.bond||0)>=45);}
function itemHeavy277(i){
 const k=i.ref.kind,q=i.q||{};
 // Кража (заявление о краже) — тяжёлое; предложения и штрафы (justice91 opportunities) — нет.
 if(k==='justice91')return typeof justiceThefts91!=='undefined'&&Object.hasOwn(justiceThefts91,q.kind);
 if(noticeHeavy277.has(k))return true;
 if(k==='initiative68')return ['breakup','divorce'].includes(q.kind);
 if(k==='business254'){const e=typeof businessIndex254!=='undefined'?businessIndex254[q.event]:null;return !!(e&&freqTable277.business254.heavy(e));}
 return false;
}
// Прощание (у него срок — месяц) и поводы родни (свадьба брата, юбилей мамы) — не приглашение «по случаю»: не прячутся,
// в лимит приглашений и правило «тот же заголовок раз в полгода» не идут.
function kinPerson277(id){
 const p=id&&id!=='player'?s.people.find(x=>x.id===id):null;
 if(!p)return false;
 try{return typeof relative2757==='function'?relative2757(p):typeof kin27==='function'&&kin27(p);}catch(e){return false;}
}
function familyItem277(i){
 if(i?.ref?.kind!=='occasion54')return false;
 const q=i.q||{};
 return q.kind==='funeral'||kinPerson277(q.host)||kinPerson277(q.deceased);
}
let ordStop277=false; // каталог остановил идущее время в этом ходе
function notices277(before,was){
 const g=month277(),t=tick277(),T=tempoOf277();
 let items=[];try{items=gate277Base.decisionItems24();}catch(e){return false;}
 let changed=false,hidCatalog=false,stopNew=false;
 for(const i of items){
  const k=itemKey277(i);if(!k||g.seen[k]!=null)continue;
  g.seen[k]=t;changed=true;
  const kind=i.ref.kind;
  if(kind==='pending'||before.has(k))continue; // окно очереди; или пункт был до хода (ваше действие, старое сохранение)
  const c=noticeClass277[kind]||'important';
  if(itemHeavy277(i))heavy277(kind);
  if(stopKinds277[kind]){stopNew=true;spend277();trace277('stop',kind,stopKinds277[kind],'stop');}
  else if(classRank277[c]>=classRank277.answer){g.evt++;trace277('notice',kind,c,'show');}
  if(!hideable277.has(kind))continue;
  if(familyItem277(i)){trace277('notice',kind,'must','show');continue;} // прощание и поводы родни не прячутся
  const q=i.q||{},who=q.person==='player'?'player':q.host||q.person||q.personId||null,p=who&&who!=='player'?living(who):null;
  const tk='n:'+kind+'|'+String(i.title||'').split(' · ')[0].slice(0,60);
  const hide=who!=='player'&&(g.inv>=T.inv||T.close&&!closeTo277(p)||g.last[tk]!=null&&t-g.last[tk]<6);
  if(hide){g.hide[k]=t;g.st.hide++;if(kind==='catalog245')hidCatalog=true;trace277('notice',kind,c,'hide');}
  else{g.inv++;g.last[tk]=t;trace277('notice',kind,c,'show');}
 }
 // Каталог, который всё же спрятан, время не держит (в «насыщенно» обычное останавливает время, но не спрятанное).
 if(hidCatalog&&ordStop277&&was&&!stopNew&&s.clock&&!s.clock.running&&!s.pending.length&&!$('#modal').open){
  window.__gateRestore277=1;s.clock.running=true;window.__gateRestore277=0;
 }
 // Память пунктов — 3 года.
 for(const [k,v] of Object.entries(g.seen))if(t-v>36)delete g.seen[k];
 for(const [k,v] of Object.entries(g.hide))if(t-v>36)delete g.hide[k];
 for(const [k,v] of Object.entries(g.last))if(t-v>24)delete g.last[k];
 return changed;
}

// ---------- Ход времени ----------
// inside — шлюз встал перед resolvePending внутри хода (transact сам перерисует экран в конце).
function step277(before,keys,was,inside=false){
 if(!s)return;
 if(s.dead){const g=s.director277?.g;if(g?.held?.length||g?.park?.length){g.held=[];g.park=[];save();}return;}
 gateBusy277++;
 let changed=false,vis=false;
 try{
  const p0=s.pending.slice(),h0=gate277().st.hide;
  changed=parkPrune277()|windows277(before)|notices277(keys,was);
  vis=gate277().st.hide!==h0||p0.length!==s.pending.length||p0.some((q,i)=>s.pending[i]!==q);
 }
 catch(e){window.__err277b=String(e&&e.stack||e);console.error(e);}
 finally{gateBusy277--;ordStop277=false;own277=new WeakSet();}
 if(changed||vis)save();
 if(vis&&!inside)render();
}
// Шлюз разбирает ход времени до того, как очередь откроет окно: месяц (advanceMonth) и год (nextYear в rollYear) в
// конце сами зовут resolvePending — шлюз встаёт перед ним. Не дошло до окна — после хода.
let inMonth277=0;   // год, который месяц проводит сам (очередь пуста), шлюз разбирает вместе с месяцем
let stepCtx277=null;
function runStep277(inside=false){const c=stepCtx277;if(!c||c.done)return;c.done=true;step277(c.before,c.keys,c.was,inside);}
function timeStep277(base,self,args){
 const t0=tick277();
 stepCtx277={before:new Set(s.pending),keys:keysNow277(),was:!!s.clock?.running,done:false};
 ordStop277=false;
 try{return base.apply(self,args);}
 finally{
  const c=stepCtx277;stepCtx277=null;
  if(c&&!c.done&&(base!==gate277Base.advanceMonth||tick277()!==t0)){stepCtx277=c;try{runStep277();}finally{stepCtx277=null;}}
 }
}
advanceMonth=function(...args){
 if(!s||s.dead||s.pending.length||$('#modal').open||gateBusy277||inMonth277||stepCtx277)return gate277Base.advanceMonth.apply(this,args);
 inMonth277++;
 try{return timeStep277(gate277Base.advanceMonth,this,args);}finally{inMonth277--;}
};
rollYear=function(...args){
 if(!s||gateBusy277||inMonth277||stepCtx277)return gate277Base.rollYear.apply(this,args);
 return timeStep277(gate277Base.rollYear,this,args);
};
{
 const base=resolvePending;
 resolvePending=function(...args){
  if(stepCtx277&&!stepCtx277.done&&s){
   runStep277(true);
   // Всё пришедшее отложено: окна нет — время идёт, как шло до конца месяца (как после выбора, settleChoice).
   if(!s.pending.length){if(s.clock&&!s.clock.running&&s.clock.resumeAfterChoice){/* 275.36: возврат хода помечен, как в остальных местах шлюза */window.__gateRestore277=1;try{s.clock.running=true;}finally{window.__gateRestore277=0;}s.clock.resumeAfterChoice=false;}return;}
  }
  return base.apply(this,args);
 };
}
// Итог вашего плана (дело из расписания, поездка) — не откладывается.
function ownWrap277(name){
 const base=window[name];if(typeof base!=='function')return;
 window[name]=function(...args){
  const b=new Set(s?.pending||[]);
  try{return base.apply(this,args);}
  finally{if(s?.pending)for(const q of s.pending)if(!b.has(q))own277.add(q);}
 };
}
for(const name of ownContext277)ownWrap277(name);
// Спрятанное шлюзом — не в списке (и не в верхней полосе).
decisionItems24=function(...args){
 let out=gate277Base.decisionItems24.apply(this,args);
 if(!Array.isArray(out)||!s)return out;
 const h=s.director277?.g?.hide;
 if(h)out=out.filter(i=>!(i?.ref&&h[i.ref.kind+':'+i.ref.id]!=null&&!familyItem277(i))); // спрятанное прощание (сохранение 277b до правки) — снова видно
 const park=parkItems277();
 return park.length?[...out,...park].sort((a,b)=>(a.expires??Infinity)-(b.expires??Infinity)):out;
};

// ---------- Обычные окна пунктом «Ожидают ответа» (решение владелицы 01.12) ----------
// В «спокойно» и «обычно» животное на улице и соболезнование время не останавливают: окно целиком (те же поля)
// ждёт в s.director277.g.park со сроком (parkTerm277: 1 и 2 мес.); пункт открывает то же окно с теми же вариантами;
// не ответили к сроку — тихо истекает (кошка ушла, соболезнование не сказано). «Тяжёлый месяц» — окном, раз в полгода.
function park277(q){
 const g=gate277(),t=tick277();
 g.park??=[];g.ser=(g.ser||0)+1;
 g.park.push({id:'g277-'+g.ser,q,t,expires:t+(parkTerm277[q.type]||1)});
 g.st.park=(g.st.park||0)+1;
 while(g.park.length>10)g.park.shift();
}
function parkValid277(e){
 if(!s||s.dead||!e?.q||tick277()>e.expires)return false;
 const q=e.q;
 if(q.personId!=null&&!living(q.personId))return false;
 try{if(typeof pendingValid05==='function'&&!pendingValid05(q))return false;}catch(err){return false;}
 return true;
}
function parkTitle277(q){
 const p=q.personId!=null?living(q.personId):null;
 if(q.type==='street79')return ['На улице замечено животное',q.kind==='dog'?'Во дворе собака без видимого хозяина':'Во дворе кошка без видимого хозяина'];
 if(q.type==='petCondolence260')return ['Сообщение · '+(p?.name||''),'Умер питомец — '+q.petName];
 return ['Событие с выбором','Открыть варианты ответа'];
}
function parkItems277(){
 const list=s?.director277?.g?.park;
 if(!list?.length)return [];
 const z=typeof notices59==='function'?notices59().snoozed||{}:{},t=tick277();
 return list.filter(e=>parkValid277(e)&&!((z['gate277:'+e.id]??-1)>t)).map(e=>{const [title,note]=parkTitle277(e.q);return {ref:{kind:'gate277',id:e.id},q:e,title,note,expires:e.expires};});
}
// Срок вышел или смысл пропал — тихо, без записи.
function parkPrune277(){const g=s?.director277?.g;if(!g?.park?.length)return false;const n=g.park.length;g.park=g.park.filter(parkValid277);return g.park.length!==n;}
{
 const rec=decisionRecord24,act=decisionActive24,open=openDecision24;
 decisionRecord24=function(ref,...a){return ref?.kind==='gate277'?(s?.director277?.g?.park||[]).find(e=>e.id===ref.id)||null:rec.call(this,ref,...a);};
 decisionActive24=function(ref,...a){return ref?.kind==='gate277'?parkValid277(decisionRecord24(ref)):act.call(this,ref,...a);};
 openDecision24=function(kind,id,...a){
  if(kind!=='gate277')return open.call(this,kind,id,...a);
  const g=gate277(),e=g.park?.find(x=>x.id===id);
  if(!e||!parkValid277(e))return toast('Это решение уже закрыто или потеряло актуальность.');
  g.park=g.park.filter(x=>x!==e);
  s.pending.unshift(e.q);save();
  return resolvePending();
 };
}
// Каталог — обычное: в «спокойно» и «обычно» не останавливает идущее время.
if(typeof catalogOffer245==='function'){
 const base=catalogOffer245;
 catalogOffer245=function(...args){
  const was=!!s?.clock?.running;
  const q=base.apply(this,args);
  if(q&&was&&s?.clock&&!s.clock.running){
   if(!tempoOf277().ordStops){window.__gateRestore277=1;s.clock.running=true;window.__gateRestore277=0;}
   else ordStop277=true;
  }
  return q;
 };
}

// ---------- Инициативы близких: тихий год, место в бюджете, удары судьбы ----------
if(typeof offerInitiative68==='function'){
 const base=offerInitiative68;
 offerInitiative68=function(p,kind,...rest){
  if(s&&!s.dead&&p){
   const t=tick277(),heavy=['breakup','divorce'].includes(kind);
   if(heavy){
    // Тяжёлое не учащается: шанс источника поднят тихим годом — здесь он возвращается к прежнему; «пониже» — ×0,6.
    const q=freq277('social68');
    if(q>1&&hg277('i68q|'+t+'|'+p.id)<1-1/q)return null;
    if(fate277()<1&&hg277('i68f|'+t+'|'+p.id)>=fate277())return null;
   }else if(!room277())return null;
  }
  return base.call(this,p,kind,...rest);
 };
}
// Сокращение, кражи, происшествия — «Удары судьбы · пониже».
if(typeof layoffRisk231==='function'){
 const base=layoffRisk231;
 layoffRisk231=function(...args){return base.apply(this,args)*fate277();};
}
if(typeof theftFactor112==='function'){
 const base=theftFactor112;
 theftFactor112=function(...args){return base.apply(this,args)*fate277();};
}
if(typeof createIncident56==='function'){
 const base=createIncident56;
 createIncident56=function(kind=null,...rest){
  if(s&&kind==null&&fate277()<1&&hg277('inc|'+tick277())>=fate277())return null;
  return base.call(this,kind,...rest);
 };
}
if(typeof careerIncident18==='function'){
 const base=careerIncident18;
 careerIncident18=function(...args){
  const job=s?.job,co=typeof company18==='function'?company18():null,n=co?.history?.length||0;
  const out=base.apply(this,args);
  if(s&&job&&co&&(co.history?.length||0)>n&&co.history.at(-1)?.type==='redundancy')heavy277('layoff');
  return out;
 };
}

// ---------- Настройки ----------
function tempoMenu277(){
 const cur=tempoKey277();
 show('Темп жизни','Сколько всего происходит само: приглашения, мелкие события, важные решения. Тяжёлые события и болезни темп не меняет.',[
  ['rare','Спокойно','Меньше приглашений и мелочей, важное — реже и по одному'],
  ['normal','Обычно','Как в жизни: важное — несколько раз в год, приглашений в меру'],
  ['frequent','Насыщенно','Больше событий и приглашений — отвечать придётся чаще']
 ].map(([k,label,hint])=>({label:(cur===k?'✓ ':'')+label,hint,fn:()=>{catalogState245().frequency=k;const g=gate277();g.w=Math.min(g.w??0,tempo277[k].cap);save();settings277();}})));
}
function fateMenu277(){
 const low=gate277().fate==='low';
 show('Удары судьбы','Как часто случаются неприятности: происшествия и кражи, расставание по инициативе партнёра, проблемы в своём деле, сокращение. Болезни и возраст это не меняет.',[
  {label:(low?'':'✓ ')+'Обычно',hint:'Как в жизни',fn:()=>{gate277().fate='normal';save();settings277();}},
  {label:(low?'✓ ':'')+'Пониже',hint:'Неприятности случаются реже',fn:()=>{gate277().fate='low';save();settings277();}}
 ]);
}
function settings277(){
 if(!s)return;
 show('Настройки','Действуют для текущего персонажа.',[
  {label:'Темп жизни · '+tempoOf277().name,fn:tempoMenu277},
  {label:'Удары судьбы · '+(gate277().fate==='low'?'пониже':'обычно'),fn:fateMenu277},
  {label:'До следующего важного',hint:s.dead?'Жизнь завершена':'Спокойные месяцы пролетят быстро — до первого решения, которое нельзя пропустить',disabled:!!s.dead,fn:()=>setTimeout(skipToImportant277,0)},
  {label:'Закрыть',fn:()=>{}}
 ]);
}
// Прежняя «Частота новых событий» — теперь «Темп жизни».
if(typeof catalogMenu245==='function')catalogMenu245=tempoMenu277;
let helpOpen277=0;
show=function(title,text,opts,...rest){
 if(s&&Array.isArray(opts)){
  // «Ожидают ответа»: настройка частоты больше не последняя строка списка — она в «Настройках».
  if(title==='Ожидают ответа и внимания')opts=opts.filter(o=>o?.label!=='Частота новых событий');
  if(helpOpen277&&title==='Помощь'){const i=opts.findIndex(o=>o?.label==='Об игре');if(i>=0&&!opts.some(o=>o?.label==='Настройки'))opts=[...opts.slice(0,i+1),{label:'Настройки',fn:()=>setTimeout(settings277,0)},...opts.slice(i+1)];}
 }
 return gate277Base.show.call(this,title,text,opts,...rest);
};
if(gate277Base.helpMenu){
 helpMenu180=function(...args){helpOpen277++;try{return gate277Base.helpMenu.apply(this,args);}finally{helpOpen277--;}};
}

// ---------- «До следующего важного» ----------
// Будни проматываются быстро — до первого окна, обязательного, ответа или важного пункта; скорость часов не меняется.
function skipToImportant277(){
 if(!s||s.dead||skip277)return;
 if($('#modal').open)return;
 if(s.pending.length){s.clock.running=false;resolvePending();return;}
 skip277={from:tick277(),evt:gate277().evt};
 s.clock.running=false;s.clock.resumeAfterChoice=false;
 setTimeout(skipStep277,20);
}
function skipStep277(){
 const k=skip277;
 if(!k||!s||s.dead){skip277=null;return;}
 const stop=(why,r)=>{skip277=null;skipWhy277=r||why;s.clock.running=false;save();render();if(why)toast(why);};
 if($('#modal').open)return stop('','modal');
 if(s.pending.length){skip277=null;skipWhy277='pending';s.clock.running=false;s.clock.resumeAfterChoice=false;resolvePending();return;}
 if(gate277().evt!==k.evt)return stop('','evt');
 if(tick277()-k.from>=24)return stop('Два года прошли спокойно.');
 s.clock.running=false;
 if(s.clock.yearDue)transact('year',rollYear);else advanceMonth();
 setTimeout(skipStep277,40);
}
