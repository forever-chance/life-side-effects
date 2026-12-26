'use strict';
// 538 «Прогноз = факт: поездка по приглашению и приговор» (тексты — fixes538-data.js). Месяц не меняется — только прогноз
// «Финансов» (forecast27514, at27514, monthlyBudget):
//  1. Приглашение в поездку (family-travel53, «Ожидают ответа» tripInvite53), на которое к сроку отвечает сам герой (382,
//     вид trip): прогноз решений героя 411 его не видел — поездку бронировали в месяц решения, платили при отъезде, а
//     прогноз её не знал. Теперь вид trip — в развилках прогноза 411 (те же подписи окна travelInviteMenu53), «да» — в
//     месяцах после решения поездка, какой её заведёт bookTravel52 (те же поля: отъезд, согласование отпуска, доли), стоит
//     среди поездок на время расчёта месяца: её строку «Поездка · Город» и доплаты 275.77 считает прежний tripDue421 тем
//     же правилом, что месяц.
//  2. Деньги партнёра в прогнозе. Месяц сначала пополняет его кошелёк (familyBeginMonth54 → partnerIncome54), потом
//     поездка, которая уезжает в этом месяце, берёт его долю (travelPay53), потом он платит долю общих расходов. Прогноз
//     проверял, хватит ли партнёру на поездку, по деньгам до пополнения (tripDue421) и не вычитал его долю из денег,
//     которыми он платит за быт (partnerStep27514). Теперь — в том же порядке, что месяц (только в прогнозе).
//  3. 513: прогноз приговора (plan513_532) не видел детей — при сроке без взрослого дома дети уходят ко второму родителю
//     (applyGo498, дело 275.81 how 'jail513'), с месяца после суда — алименты, быт без детей. Теперь в месяцах после суда
//     дело стоит на время расчёта тем же applyGo498 — строки алиментов 275.81 и быта считают прежние функции.
//  4. 513: окно обвинения, которое держит шлюз (chargeHeld513), — суд ждёт ответа (не дольше cfg513.wait): прогноз
//     ставит приговор в месяц, когда окно уже придёт (по стакану шлюза 277b) и будет отвечено.
// Под navigator.webdriver всё — только с window.__fix538On (без флага s побайтово как без файлов). Отрисовка и прогноз
// не пишут в s (подмены на время расчёта возвращаются), Math.random не тратится, верхних let/var нет.
const B538={};
for(const k of ['at27514','forecast27514','partnerStep27514','opts411','predictRow411','vt513_532'])B538[k]=typeof window[k]==='function'?window[k]:null;
function lab538(){try{return !(typeof navigator!=='undefined'&&navigator.webdriver)||!!window.__fix538On;}catch(e){return true;}}
function on538(){return typeof s!=='undefined'&&!!s&&!s.dead&&!!s.clock&&lab538();}
function t538(){return s?.clock?.ticks??0;}
function fin538(v,d=0){v=Number(v);return Number.isFinite(v)?v:d;}
function fill538(t,o={}){return String(t??'').replace(/\{([A-Z])\}/g,(m,k)=>o[k]!=null?String(o[k]):m);}
const Z538={depth:0,dep:null};

// ======================= 1. Поездка по приглашению в прогнозе решений героя =======================
try{if(lab538()&&typeof PK411!=='undefined'&&PK411 instanceof Set)PK411.add('trip');}catch(e){}
// Только приглашение в поездку (не прощание и не повод родни 275.23/54 — у них своё окно и свои деньги).
function invite538(P){
 try{
  if(P?.it?.ref?.kind!=='tripInvite53'||typeof invite53!=='function')return null;
  const q=invite53(P.it.ref.id);
  if(!q||!q.draft||q.funeral27523||q.occasion54||q.support27523||q.noTrip27523||!['gift','split'].includes(q.pay))return null;
  return q;
 }catch(e){return null;}
}
function pure538(fn){return typeof pure421==='function'?pure421(fn):fn();}
// Подписи окна travelInviteMenu53: «Согласиться и запланировать» серая, когда приглашение закрыто или travelWhy52 не пуст.
function tripOpts538(P){
 const q=invite538(P);if(!q)return [];
 let why=['?'],avail=false;
 // 538 ревью: и проверка приглашения — в песочнице (обёртки invitationAvailable53 читают travel52(), который заводит s.travel52).
 try{avail=!!pure538(()=>typeof invitationAvailable53==='function'&&invitationAvailable53(q));}catch(e){avail=false;}
 try{const d=t538();why=pure538(()=>{aged538(d);return typeof travelWhy52==='function'?travelWhy52({...q.draft,invite53:q.id}):[];});}catch(e){why=['?'];}
 return [{i:0,label:'Согласиться и запланировать',hint:'',dis:!avail||!!(why&&why.length)},{i:1,label:'Отказаться без расходов',hint:'',dis:false}];
}
// Прогноз зовёт at27514 месяца несколько раз (пересчёт fc27569, доля партнёра) — проверка travelWhy52 одна на прогноз
// (память memo532 по версии состояния, иначе — память прогноза Z411.fc; ключ — приглашение и тик решения).
if(B538.opts411)opts411=function(P,...a){
 if(lab538()&&P?.K?.key==='trip'){
  let M=null;try{M=typeof Z411==='object'&&Z411.fc?Z411.fc:null;}catch(e){M=null;}
  if(!M)return tripOpts538(P);
  // 538 ревью: и деньги к началу месяца (travelWhy52 сверяет их; пересчёт fc27569 и доля партнёра зовут месяц с другими).
  const k=(P.it?.ref?.id||'')+'|'+t538()+'|'+Math.round(fin538(s.cash));
  if(typeof memo532==='function')return memo532('538opts|'+k,()=>tripOpts538(P));
  const C=(M.opts538??={});return C[k]??=tripOpts538(P);
 }
 return B538.opts411.call(this,P,...a);
};
// В песочнице на тике решения d: своя поездка, которая к d уже вернулась (отъезд + месяцы поездки ≤ d), — завершена, как
// её завершит месяц (прогноз статусов поездок не двигает; иначе travelWhy52 отвечал бы «Сначала завершите…»).
function aged538(d){
 try{for(const x of s.travel52?.trips||[])if(x&&['planned','requested','approved','away'].includes(x.status)&&Number.isFinite(x.departure)&&x.departure+Math.max(1,Math.ceil(fin538(x.days,7)/30))<=d)x.status='completed';}catch(e){}
}
// Поездка, какую заведёт ответ «Согласиться и запланировать» (respondTravel53 → bookTravel52 со всеми обёртками: отпуск,
// уход за питомцами 57, отъезд 86) в ход месяца с тиком d (382 решает до x.ticks++): тот же вызов в песочнице pure421,
// копия поездки и счёта отпуска её работы; id — свой (отметка v538).
function tripAt538(q,d){
 return pure538(()=>{
  aged538(d);
  const n0=(s.travel52?.trips||[]).length;
  // Окна и отрисовка внутри ответа (уход за питомцами и т. п.) в прогнозе не открываются.
  const sh=typeof show==='function'?show:null,rd=typeof render==='function'?render:null;let ok=false;
  try{if(sh)show=function(){};if(rd)render=function(){};ok=typeof respondTravel53==='function'&&!!respondTravel53(q.id,true);}
  finally{if(sh)show=sh;if(rd)render=rd;}
  if(!ok)return null;
  const L=s.travel52?.trips||[],tr=L.slice(n0).find(x=>x&&x.invite53===q.id)||L.slice(n0).at(-1);if(!tr)return null;
  const x=JSON.parse(JSON.stringify(tr));x.id='v538:'+q.id;x.v538=1;
  try{x.lv538=tr.employer&&s.travel52.leave?.[tr.employer]?JSON.parse(JSON.stringify(s.travel52.leave[tr.employer])):null;}catch(e){x.lv538=null;}
  return x;
 });
}
// 538 ревью: переезд, о котором прогноз уже знает, — назначение дипломата 539 (переезд в автономном месяце, при отъезде
// сдвигается на месяц, как exec539) и свой план переезда 484 (если шаг пройдёт: решение месяца шага Z484.fcH, в месяц шага —
// ready484 по деньгам к его началу). Переезд раньше месяца отъезда: приглашение после него закрыто (invitationAvailable53 —
// дом не тот), а уже назначенную поездку месяц отменит («Домашний адрес изменился») — денег она не возьмёт.
function moveBy538(dep,T){
 if(!Number.isFinite(dep))return false;
 try{
  const z=typeof rd539==='function'?rd539():null,o=z?.offer;
  if(o&&['open','go'].includes(o.st)&&(typeof on539!=='function'||on539())&&(typeof dip539!=='function'||dip539())&&Number.isFinite(o.at)){
   let a=o.at,sh=fin538(o.sh);const mx=fin538(typeof C539!=='undefined'?C539.shift:3,3);
   while(a<dep&&sh<mx&&typeof heroAway416==='function'&&heroAway416(a)){a++;sh++;}
   if(a<dep)return true;
  }
 }catch(e){}
 try{
  const pl=typeof planLive484==='function'?planLive484():null;
  if(pl){
   const m=typeof Z484==='object'?Z484.fcH:null,tk=t538();
   if(m&&m.id===pl.id&&m.T===T&&Number.isFinite(m.a0)&&m.a0<tk)return m.a0<dep&&!!m.ok;
   const a0=typeof effAt484==='function'?effAt484(pl,tk):pl.at;
   if(a0===tk&&a0<dep&&typeof ready484==='function'&&typeof cash484==='function')return !ready484(pl,cash484(),a0);
  }
 }catch(e){}
 return false;
}
function memoTrips538(T){
 try{const M=typeof Z411==='object'?Z411.memo:null;return M&&M.T===T&&M.s===s?(M.trip538||null):null;}catch(e){return null;}
}
// Поставить поездку среди поездок на время расчёта месяца (снимает обёртка at27514).
function pushTrip538(tr){
 if(!s.travel52)s.travel52={trips:[],leave:{},v538:1};
 if(!Array.isArray(s.travel52.trips))return;
 if(s.travel52.trips.some(x=>x&&x.id===tr.id))return;
 const x=JSON.parse(JSON.stringify(tr));delete x.lv538;
 s.travel52.trips=[...s.travel52.trips,x];
 if(tr.lv538&&tr.employer&&!s.travel52.leave?.[tr.employer])s.travel52.leave={...(s.travel52.leave||{}),[tr.employer]:JSON.parse(JSON.stringify(tr.lv538))};
}
if(B538.predictRow411)predictRow411=function(ctx,...a){
 const r=B538.predictRow411.call(this,ctx,...a);
 try{
  if(!on538()||!ctx||typeof memo411!=='function')return r;
  const d=ctx.T+ctx.k-1,M=memo411(ctx.T);
  for(const P of ctx.items||[]){
   if(P.d!==d||P.K?.key!=='trip')continue;
   const key=P.it.ref.kind+':'+P.it.ref.id,p=M.pick[key]?.p;
   // 538 ревью: пересчёт месяца (fc27569) с другими деньгами мог дать другое решение — прежняя поездка не остаётся.
   if(M.trip538)delete M.trip538[key];
   if(!p||p.i!==0)continue;
   const q=invite538(P);if(!q)continue;
   const x=s.clock,tk=x.ticks,c0=s.cash;let tr=null;
   const C=(typeof Z411==='object'&&Z411.fc)?(Z411.fc.at538??={}):{},ck=q.id+'|'+d+'|'+Math.round(fin538(ctx.cash));
   if(ck in C)tr=C[ck];
   else{try{x.ticks=d;if(Number.isFinite(ctx.cash))s.cash=ctx.cash;tr=typeof memo532==='function'?memo532('538at|'+ck,()=>tripAt538(q,d)):tripAt538(q,d);}catch(e){tr=null;}finally{x.ticks=tk;s.cash=c0;}C[ck]=tr;}
   if(!tr||moveBy538(fin538(tr.departure,NaN),ctx.T))continue;
   (M.trip538??={})[key]={d,tr};
   pushTrip538(tr);
   if(typeof note411==='function')note411(tr.departure,fill538(T538.trip,{C:tr.city||''}));
  }
 }catch(e){console.error(e);}
 return r;
};

// ======================= 2. Деньги партнёра: доля поездки при отъезде =======================
// Поездка, которая уезжает на тике t: строку «Поездка · Город» ставит tripDue421 только при вашей доле от 0,5 — здесь та же
// проверка без неё (доля партнёра бывает и при вашей нулевой: «за счёт приглашающего», «попросить оплатить»).
function leaves538(t){
 try{
  if(typeof tripDue421!=='function'||!s.travel52||s.age<18)return null;
  const tr=(s.travel52.trips||[]).find(x=>x&&['planned','requested','approved','away'].includes(x.status));
  if(!tr||!tr.party53||tr.status==='away'||tr.paid||tr.partyPaid53||tr.departed!=null)return null;
  const ch=tr.quote53?.charges||{};
  if(!Object.keys(ch).some(id=>id!=='player'&&fin538(ch[id])>=.5))return null;
  // Своя доля — как у tripDue421: на время проверки она не меньше 1, остальное (согласование, деньги всех) — его правило.
  const keep=ch.player;
  try{ch.player=Math.max(1,fin538(keep));const L={inc:[],out:[]};return tripDue421(L)?{tr,ch:{...ch,player:keep}}:null;}
  finally{if(keep===undefined)delete ch.player;else ch.player=keep;}
 }catch(e){return null;}
}
// Месяц: familyBeginMonth54 начисляет партнёру доход (partnerIncome54, кошелёк 308) раньше, чем travelBeginMonth52 берёт
// доли поездки. Прогноз (tripDue421) сверял его деньги к началу месяца — без этого начисления (у партнёра без дохода
// кошелёк до поездки тает, и поездку месяц отменял: «К отъезду не хватает доступных средств»).
function withIncome538(fn){
 const p=typeof currentPartner==='function'?currentPartner():null,a=typeof householdDeal54==='function'?householdDeal54():null;
 if(!p||!a||a.lastIncome===t538()||typeof partnerIncome54!=='function')return fn(p,a);
 const keep=[p.privateCash,a.lastIncome,a.partnerSalary];
 try{partnerIncome54(p,a);return fn(p,a);}finally{[p.privateCash,a.lastIncome,a.partnerSalary]=keep;}
}
function partnerIn538(){
 try{
  const p=typeof currentPartner==='function'?currentPartner():null;if(!p||!s.travel52)return false;
  const tr=(s.travel52.trips||[]).find(x=>x&&['planned','requested','approved','away'].includes(x.status));
  return !!(tr&&tr.party53&&fin538(tr.quote53?.charges?.[p.id])>0);
 }catch(e){return false;}
}
if(typeof tripDue421==='function'){const b421=tripDue421;tripDue421=function(...a){
 if(!on538()||!Z538.depth||!partnerIn538())return b421.apply(this,a);
 return withIncome538(()=>b421.apply(this,a));
};}
// Доля партнёра общих расходов (settleHousehold39) — после поездки: сначала доход месяца, потом его доля поездки, потом
// min(доля, что осталось).
if(B538.partnerStep27514)partnerStep27514=function(...a){
 if(!on538()||!Z538.depth)return B538.partnerStep27514.apply(this,a);
 const p=typeof currentPartner==='function'?currentPartner():null;
 // Поездка этого тика — один раз на тик расчёта (снимает обёртка at27514).
 const tk=t538();
 if(!Z538.dep||Z538.dep.t!==tk){Z538.dep={t:tk,ch:null};if(p){const x=leaves538(tk);if(x)Z538.dep.ch=x.ch;}}
 const v=p&&Z538.dep.ch?fin538(Z538.dep.ch[p.id]):0;
 if(!(v>=.5))return B538.partnerStep27514.apply(this,a);
 const keep=p.privateCash;
 try{
  return withIncome538(()=>{
   let fx=1;try{fx=fxRate86(s.country,p.country);}catch(e){fx=1;}
   p.privateCash=Math.max(0,fin538(p.privateCash)-v*fx);
   return B538.partnerStep27514.apply(this,a);
  });
 }finally{p.privateCash=keep;}
};

// ======================= 3–4. 513: дети после приговора и окно обвинения у шлюза =======================
// Стакан шлюза 277b на месяц m без чужих окон (как view277): есть ли место для «ответа».
function room538(m){
 try{
  const g=s.director277?.g,T=typeof tempoOf277==='function'?tempoOf277():null;if(!g||!T)return true;
  let w=g.w??T.cap;if(g.mt!==m)w+=T.rate*(g.mt==null?1:Math.max(0,Math.min(12,m-g.mt)));
  w=Math.min(T.cap,w);
  const imp=(g.imp||[]).filter(x=>m-x<12).length;
  return w>=1&&imp<T.year;
 }catch(e){return true;}
}
// Последний месяц, когда month513 ещё видит окно обвинения у шлюза (окно отдают в конце хода, после month513 — в следующем
// ходу на него уже ответили). Окно открыто сейчас — ответите до хода; окна нет — -Infinity.
function heldTo538(q,T){
 try{
  if(typeof chargeHeld513!=='function'||!chargeHeld513(q.id))return -Infinity;
  if((s.pending||[]).some(x=>x?.type==='grey513'&&x.k==='charge'&&x.c===q.id))return -Infinity;
  const h=(s.director277?.g?.held||[]).find(h=>h?.q?.type==='grey513'&&h.q.k==='charge'&&h.q.c===q.id);
  if(!h)return -Infinity;
  const last=fin538(h.t,T)+2;
  for(let m=T+1;m<last;m++)if(room538(m))return m;
  return Math.max(T+1,last);
 }catch(e){return -Infinity;}
}
if(B538.vt513_532)vt513_532=function(q,T){
 if(!on538())return B538.vt513_532(q,T);
 const D=heldTo538(q,T);
 if(!(D>-Infinity))return B538.vt513_532(q,T);
 // Как month513 месяц за месяцем: окно у шлюза — суд ждёт (не дольше wait), потом — переносы, пока вас нет дома.
 let due=fin538(q.g513.due),mv=fin538(q.g513.moved),v=Math.max(due,T+1);
 const W=fin538(cfg513?.wait,2),A=fin538(cfg513?.away,0);
 for(let i=0;i<120;i++){
  if(v<=D&&v<due+W){v++;continue;}
  let away=false;try{away=mv<A&&typeof awayNow513==='function'&&awayNow513(v);}catch(e){away=false;}
  if(away){mv++;due=v+1;v++;continue;}
  return v;
 }
 return v;
};
// Кто из детей уйдёт ко второму родителю (как verdict513): срок, без «условно вместо срока»; дома не остаётся взрослого.
function goKids538(P){
 try{
  if(!P||P.ok||P.x?.kind!=='custody'||P.mercy)return [];
  const R=typeof partner513==='function'?partner513():null,H=(typeof Z532==='object'&&Z532.h513)||s.housing,C=cfg513;
  let stays=!!(R&&R.cohabit&&R.role==='Партнер')||['parents','host'].includes(H?.mode);
  if(R&&R.cohabit){
   const L=C.leave,lp=Math.round(Math.max(L.min,Math.min(L.max,L.base+fin538(R.inner?.strain)*L.strain+fin538(R.inner?.trust,50)*L.trust+(R.married?L.wed:0)))*100)/100;
   const gone=typeof chance436==='function'?chance436('513|leave|'+R.id+'|'+(P.qid??''),lp).ok:false;
   if(gone)stays=H?.mode==='parents'||(H?.mode==='host'&&H?.occupant!==R.id);
  }
  if(stays||typeof kidsHome513!=='function'||typeof otherParent446!=='function')return [];
  return kidsHome513().map(k=>({k,E:otherParent446(k)})).filter(x=>x.E&&x.E.country===s.country&&x.E.age>=18);
 }catch(e){return [];}
}
function cases538(){try{return typeof cases532==='function'?cases532():[];}catch(e){return [];}}
// Дети у второго родителя на время расчёта месяца после суда (applyGo498 со своим откатом); вернуть — функции из списка.
function kidsAfter538(list,T,tk,undo){
 for(const q of list){
  const vt=vt513_532(q,T);if(!(tk>vt))continue;
  let P=null;try{P=(typeof Z532==='object'&&Z532.p513&&Z532.p513.get(q.id))||plan513_532(q);}catch(e){P=null;}
  if(!P||P.ok)continue;
  for(const {k,E} of goKids538({...P,qid:q.id})){
   if(typeof applyGo498!=='function')break;
   try{
    const u=applyGo498(k,E);undo.push(u);
    const cs=s.div27581?.c?.[E.id];if(cs){cs.how='jail513';cs.done=vt;cs.t341=vt;}
   }catch(e){console.error(e);}
  }
 }
}

// ======================= at27514: подмены на время расчёта месяца =======================
if(B538.at27514)at27514=function(k,fn,cash,...rest){
 if(Z538.depth||!on538()||typeof fn!=='function'||!(k>=1))return B538.at27514.call(this,k,fn,cash,...rest);
 const T=t538(),hadTr=!!s.travel52,trips0=hadTr?s.travel52.trips:null,lv0=hadTr?s.travel52.leave:null,dep0=Z538.dep;
 const list=cases538();
 Z538.depth++;Z538.dep=null;
 try{
  return B538.at27514.call(this,k,function(...a){
   const undo=[];
   try{
    // Поездки, о которых герой решил в прошлых месяцах прогноза (месяц решения ставит predictRow411), — до месяца отъезда:
    // после него поездку завершит месяц, а «живая» поездка в прогнозе мешала бы другим планам.
    const V=memoTrips538(T);
    if(V){const tk=t538();for(const x of Object.values(V))if(x&&x.d<T+k-1&&tk<=fin538(x.tr?.departure,-1)&&!moveBy538(fin538(x.tr?.departure,NaN),T))pushTrip538(x.tr);}
    if(list.length)kidsAfter538(list,T,t538(),undo);
    return fn.apply(this,a);
   }finally{for(const u of undo.reverse()){try{u();}catch(e){console.error(e);}}}
  },cash,...rest);
 }finally{
  Z538.depth--;Z538.dep=dep0;
  try{
   if(!hadTr){
    if(s.travel52?.v538)delete s.travel52;
    // 538 ревью: s.travel52 завёл кто-то другой во время расчёта — своих поездок в нём не оставлять.
    else if(Array.isArray(s.travel52?.trips)&&s.travel52.trips.some(x=>x?.v538))s.travel52.trips=s.travel52.trips.filter(x=>!x?.v538);
   }else if(s.travel52){s.travel52.trips=trips0;if(s.travel52.leave!==lv0){if(lv0===undefined)delete s.travel52.leave;else s.travel52.leave=lv0;}}
  }catch(e){}
 }
};
if(B538.forecast27514)forecast27514=function(...a){
 const out=B538.forecast27514.apply(this,a);
 try{
  if(!on538()||!Array.isArray(out))return out;
  const list=cases538();if(!list.length)return out;
  const T=t538();
  for(const q of list){
   const vt=vt513_532(q,T),row=out.find(r=>r&&r.tick===vt);if(!row||!Array.isArray(row.notes))continue;
   if(B538.vt513_532&&vt!==B538.vt513_532(q,T)&&!row.notes.includes(T538.held))row.notes.push(T538.held);
   let P=null;try{P=plan513_532(q);}catch(e){P=null;}
   if(goKids538({...P,qid:q.id}).length&&!row.notes.includes(T538.kids))row.notes.push(T538.kids);
  }
 }catch(e){console.error(e);}
 return out;
};
window.fix538={tripOpts:tripOpts538,tripAt:tripAt538,heldTo:heldTo538,goKids:goKids538,leaves:leaves538,Z:Z538};
