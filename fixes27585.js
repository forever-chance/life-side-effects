'use strict';
// 275.85 «Тайное и последствия» (пункт 19 бэклога 05.12, просьба владелицы #95). Числа и тексты — fixes27585-data.js,
// план и тексты для владелицы — docs/plans/secrets/texts-secrets.md. Окна очереди открывает fixes27585-win.js (до шлюза).
//  1. P1 «случайную связь не раскрыть никогда»: вместо одного слота s.familyLife.affair (каждая близость сдвигала срок
//     на три месяца вперёд) — журнал близости s.secret27585.fl, каждая встреча сама по себе.
//  2. Подозрение → раскрытие → реакция по характеру вместо «ровно через три месяца»: подозрение партнёра P.sus27585
//     копится по заметности ваших тайн (vis27585), порог вопроса — окно «Вопрос · Имя», полное — раскрытие; общий
//     знакомый или тайный партнёр могут рассказать. Раскрытие — одно окно на всё, что всплыло, у каждой связи свой удар,
//     все имена в записи; реакция — по чертам (ярость, холод, разговор, ультиматум, не забудет, боль).
//  3. P1 «дипломатический вакуум»: пока известная связь продолжается, партнёр не предлагает детей, брак, «съехаться»,
//     напряжение не ниже cfg.hit.block, и приходит ультиматум со сроком.
//  4. P1 «тайный партнёр стал основным»: связь, чей человек стал вашим партнёром, снимается; связь, чей партнёр уже не
//     партнёр, — окно «Больше не тайна · Имя»; ревность social255 (jealousyMonth255) больше не считает людей дважды —
//     её заменяет подозрение.
//  5. Ультиматумы: от партнёра (связь, привычка, работа, свадьба), ваши («Поставить условие»), тайного партнёра.
//  6. Связи партнёра (по чертам и состоянию пары, через fate277): признаки, мысли, «Прямой вопрос», телефон,
//     признание, сплетня; окно «Правда · Имя».
//  7. Договорённость о верности и открытые отношения по согласию (P.pact27585).
//  8. Беременность на стороне: шанс за близость 4% / 0,2% (× возраст женщины), h2752; решение женщины; ребёнок живёт у
//     мамы, алименты — делом 275.81; героиня — «Растить как общего», кровь child.blood27585.
//  9. Ребёнок из прошлого (s.secret27585.past): человек заводится, только когда о нём узнали.
// 10. Тест на отцовство по стране (pat27585), семейный психолог.
// Отрисовка ничего не пишет; случайные числа игры не тратятся (h2752; новые люди — под своим calm27585).
const B27585={};
for(const k of ['finishTask','pregnancyChance','autonomousMonth','initiativeWhy68','queueOnce','personDetail','childOverview55',
 'transformLife274','decisionItems24','decisionRecord24','decisionActive24','openDecision24','dismissKind59','topic270',
 'candidateList2771','still2771','acts2771','proposeSideRelationship63','sideRelationshipMenu63','casualMenu','settings277',
 'compatible','romanceEligible18','acceptSideRelationship63','with27581'])
 B27585[k]=typeof window[k]==='function'?window[k]:null;
const C27585=cfg27585,TX85=T27585;
function t85(){return s?.clock?.ticks??0;}
function h85(k){return typeof h2752==='function'?h2752('27585|'+k):.5;}
function cl85(x,a,b){return Math.max(a,Math.min(b,x));}
function r485(x){return Math.round(x*1e4)/1e4;}
function fin85(v){v=Number(v);return Number.isFinite(v)?v:0;}
// Свой «тихий» генератор: новые люди и rel не трогают случайные числа игры, у каждого ключа — своя последовательность.
function calm27585(key,fn){
 const keep=Math.random;let a=(Math.floor(h85('calm|'+key)*4294967296))>>>0;
 Math.random=function(){a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return((t^(t>>>14))>>>0)/4294967296;};
 try{return fn();}finally{Math.random=keep;}
}
function rel85(p,d,why){
 if(!p||p.alive===false)return;
 calm27585('rel|'+p.id+'|'+t85(),()=>{
  if(why&&typeof withCause27547==='function')withCause27547(why,rel,null,[p,d]);else rel(p,d);
 });
}
// Разметка: [м|ж] — герой, <м|ж> — N, {м|ж} — K; потом подстановки {N} {K} {P} и прочие.
function tx85(str,v={}){
 const N=v.N&&typeof v.N==='object'?v.N:null,K=v.K&&typeof v.K==='object'?v.K:null,P=v.P&&typeof v.P==='object'?v.P:null;
 return String(str??'')
  .replace(/\[([^\[\]|]*)\|([^\[\]|]*)\]/g,(m,a,b)=>s?.gender==='f'?b:a)
  .replace(/<([^<>|]*)\|([^<>|]*)>/g,(m,a,b)=>N?.gender==='f'?b:a)
  .replace(/\{([^{}|]*)\|([^{}|]*)\}/g,(m,a,b)=>K?.gender==='f'?b:a)
  .replace(/\{([A-Z]{1,2})\}/g,(m,k)=>{
   const x=v[k];
   if(x&&typeof x==='object')return x.name||'';
   return x??'';
  });
}
function pick85(list,key){return Array.isArray(list)&&list.length?list[Math.floor(h85(key)*list.length)%list.length]:(list||'');}
function partner85(){try{return currentPartner()||null;}catch(e){return null;}}
function person85(id){return (s?.people||[]).find(p=>p&&p.id===id)||null;}
function until85(t){return typeof untilMonth273==='function'?untilMonth273(t-1):'через '+Math.max(1,t-t85())+' мес.';}
function since85(t){return typeof sinceMonth273==='function'?sinceMonth273(t):'через '+Math.max(1,t-t85())+' мес.';}
function in85(cc){return typeof inCountry27536==='function'?inCountry27536(cc||s.country):'в стране';}
function money85(x){return typeof money==='function'?money(Math.round(fin85(x))):String(Math.round(fin85(x)));}
function months85(m){
 m=Math.max(1,Math.round(m));
 if(m<12){const w=m%10===1&&m%100!==11?'месяц':m%10>=2&&m%10<=4&&(m%100<12||m%100>14)?'месяца':'месяцев';return m+' '+w;}
 const y=Math.round(m/12);return typeof years==='function'?years(y):y+' лет';
}
function speech85(m){return m<=1?'через месяц':m===2?'через два месяца':'через '+months85(m);}
function trait85(p){try{return typeof traitsOn2772==='function'&&traitsOn2772()&&Array.isArray(p?.character43?.ids)?p.character43.ids:[];}catch(e){return [];}}
function tmul85(p,table){let x=1;for(const id of trait85(p))if(table[id]!=null)x*=table[id];return x;}
function tadd85(p,table){let x=0;for(const id of trait85(p))if(table[id]!=null)x+=table[id];return x;}
function hasT85(p,id){return trait85(p).includes(id);}
function split85(yes,wait){const y=Math.round(yes*100),w=Math.max(0,Math.round((1-yes)*wait*100));return {Y:String(y),W:String(w),X:String(Math.max(0,100-y-w))};}
function rec85(pair,v,tag='Отношения',major=true){if(!Array.isArray(pair))return;log(tx85(pair[0],v),tx85(pair[1],v),tag,major);}
function nameList85(ids){
 const n=ids.map(id=>person85(id)?.name).filter(Boolean);
 return n.length<=1?(n[0]||''):n.slice(0,-1).join(', ')+' и '+n[n.length-1];
}

// ---------- Состояние ----------
// s.secret27585 заводит только месяц или кнопка; отрисовка читает st85r().
const EMPTY85={fl:[],ult:[],past:[],kb:[],test:[],sus:{},th:null,think:null,mode:'life'};
function st85(){
 if(!s)return EMPTY85;
 const st=s.secret27585??={v:1,fl:[],ult:[],past:[],kb:[],test:[],sus:{},th:null,think:null,mode:'life',seq:0};
 for(const k of ['fl','ult','past','kb','test'])if(!Array.isArray(st[k]))st[k]=[];
 if(!st.sus||typeof st.sus!=='object')st.sus={};
 return st;
}
function st85r(){const x=s?.secret27585;return x&&Array.isArray(x.fl)&&Array.isArray(x.ult)&&Array.isArray(x.kb)&&Array.isArray(x.test)&&Array.isArray(x.past)?x:{...EMPTY85,...(x||{}),fl:x?.fl||[],ult:x?.ult||[],kb:x?.kb||[],test:x?.test||[],past:x?.past||[],sus:x?.sus||{}};}
function seq85(){const st=st85();st.seq=(st.seq||0)+1;return st.seq;}

// ---------- Договорённость ----------
function pact85(P){
 const k=P?.pact27585?.k;
 if(k==='open'||k==='mono')return k;
 return P?.married?'wed':'none';
}
function open85(P){return pact85(P)==='open';}
function pairMonths85(P){return Math.max(0,(s.year-(P?.partnerSince??s.year))*12);}

// ---------- 1. Журнал близости (P1-1) ----------
let fling85=null;
function addFling85(p,kind){
 const P=partner85(),st=st85(),t=t85();
 const pid=P&&P.id!==p.id?P.id:null;
 const e=st.fl.find(x=>x.id===p.id&&x.t===t);
 if(e){e.n=(e.n||1)+1;return e;}
 const x={id:p.id,t,k:kind,pid,n:1};
 if(pid&&open85(P))x.op=1;
 st.fl.push(x);
 if(st.fl.length>60)st.fl.splice(0,st.fl.length-60);
 return x;
}
if(B27585.finishTask)finishTask=function(t,...a){
 const cfg=t?.kind==='meeting53'&&typeof meetingKinds53==='object'?meetingKinds53[t.meeting53]:null;
 const intim=!!cfg?.intimate,live=intim&&!['completed','cancelled','paused'].includes(t.state);
 const aff0=s?.familyLife?.affair??null;
 const prev=fling85;fling85=intim?t:null;
 let out;
 try{out=B27585.finishTask.call(this,t,...a);}finally{fling85=prev;}
 try{
  if(intim&&live&&t.state==='completed'){
   if(s.familyLife&&s.familyLife.affair!==aff0)s.familyLife.affair=aff0; // один слот больше не пишется
   const p=living(t.person53);
   if(p&&partner85()?.id!==p.id)addFling85(p,t.meeting53==='ons'?'ons':'benefits');
  }
 }catch(e){console.error(e);}
 return out;
};
// Старый механизм раскрытия (через 3 месяца, всегда) больше не работает: его заменяет подозрение. Старый слот и
// очередь раскрытий переходят в журнал при первом месяце (migrate85).
resolveAffairConsequences63=function(f){};
// Ревность «внимание приходится делить» (social255) — тоже: её заменяет подозрение (и людей она считала дважды).
jealousyMonth255=function(){};

// ---------- 2. Тайны героя и подозрение партнёра ----------
function links85(P){
 try{return activeSideRelationships63().filter(l=>l&&P&&l.partnerId===P.id&&person85(l.otherId)?.alive);}catch(e){return [];}
}
function secrets85(P){
 if(!P)return [];
 const out=[];
 for(const l of links85(P))if(!l.k27585)out.push({k:'link',id:l.otherId,t:l.startedTick??t85(),l});
 for(const f of st85r().fl)if(f.pid===P.id&&!f.kn&&!f.op&&person85(f.id))out.push({k:'once',id:f.id,t:f.t,f});
 return out;
}
function circle85(q,P){
 if(!q||!P)return false;
 try{
  const a=[...(q.bio27?.parents||[])],b=[...(P.bio27?.parents||[])];
  if(a.length&&a.some(x=>b.includes(x)))return true; // брат или сестра партнёра
  if(typeof kinRelation274==='function'){const r=kinRelation274(q.id,P.id);if(r&&r!=='none')return true;}
 }catch(e){}
 return q.role==='Друг'&&!!P.cohabit;
}
function visParts85(P){
 const S=C27585.sus,t=t85(),out={g:0,why:[]};
 for(const x of secrets85(P)){
  const q=person85(x.id);if(!q)continue;
  let g=0;
  if(x.k==='link'){g=S.link;if(Number.isFinite(q.contactTick05)&&t-q.contactTick05<=1)g+=S.date;}
  else if(t-x.t<=1)g=S.once*(x.f?.n||1);
  if(!g)continue;
  let m=1;
  if(P.cohabit){m*=S.home;out.why.push('home');}
  if(circle85(q,P)){m*=S.circle;out.why.push('circle');}
  if(x.k==='link'&&t-x.t>=12){m*=S.long;out.why.push('long');}
  if(tadd85(q,C27585.traits.loose)>0){m*=S.loose;out.why.push('loose');}
  if(P.country!==s.country||P.city18&&typeof residenceCity==='function'&&P.city18!==residenceCity()){m*=S.far;out.why.push('far');}
  out.g+=g*m;
 }
 out.g*=tmul85(P,C27585.traits.notice);
 return out;
}
function vis85(P){return visParts85(P).g;}
function visWord85(P){const v=fin85(P?.sus27585?.v),g=vis85(P);return g>=10||v>=60?'high':g>=5||v>=30?'mid':'low';}
function susOf85(P){return P?.sus27585||{v:0};}
function block85(P){
 if(!P||!P.know27585||open85(P))return false;
 return links85(P).some(l=>l.k27585);
}
function hit85(P,items,how){
 const H=C27585.hit,n=items.length;
 let mul=1;
 if(pact85(P)==='none'&&pairMonths85(P)<H.looseMonths)mul*=H.looseShort;
 if(how==='confess')mul*=H.confess;
 if(how==='caught')mul*=H.caught;
 if(how==='child')mul*=H.child;
 if(items.some(x=>circle85(person85(x.id),P)))mul*=H.circle;
 if(P.know27585)mul*=H.again;
 mul*=tmul85(P,C27585.traits.hurt);
 let tr=0,sr=0;
 items.forEach((x,i)=>{
  const w=H.extra[Math.min(i,H.extra.length-1)];
  const long=x.k==='link'?Math.min(1,(t85()-x.t)/24):0;
  tr+=w*(H.trust[0]+(H.trust[1]-H.trust[0])*(x.k==='link'?.4+.6*long:.2));
  sr+=w*(H.strain[0]+(H.strain[1]-H.strain[0])*(x.k==='link'?.4+.6*long:.2));
 });
 if(!n){tr=H.trust[0];sr=H.strain[0];}
 return {trust:Math.round(tr*mul),strain:Math.round(sr*mul)};
}
function react85(P,how,key){
 if(pact85(P)==='none'&&pairMonths85(P)<C27585.hit.looseMonths)return 'loose';
 const R=C27585.traits.react,w={rage:1,cold:1,talk:1.5,ult:1,grudge:.6,hurt:1};
 for(const [k,ids] of Object.entries(R))for(const id of ids)if(hasT85(P,id))w[k]+=3;
 const I=P.inner||{};
 if((I.trust??50)<30)w.rage+=1;
 if((I.strain??0)>60)w.rage+=1;
 try{if(typeof kidsOf27547==='function'&&kidsOf27547(P).length)w.talk+=1;}catch(e){}
 if(how==='confess')w.rage*=.4;
 const sum=Object.values(w).reduce((a,b)=>a+b,0);
 let x=h85('react|'+key)*sum,out='talk';
 for(const [k,v] of Object.entries(w)){x-=v;if(x<0){out=k;break;}}
 return how==='confess'&&out==='rage'?'cold':out; // признались сами — без ярости
}
function stay85(P,react,extra=0){
 const S=C27585.stay,I=P.inner||{},K=P.know27585||{};
 let x=(S[react]??.6)+extra;
 if(K.how==='confess')x+=S.confess;
 try{if(typeof kidsOf27547==='function'&&kidsOf27547(P).length)x+=S.kids;}catch(e){}
 if(P.married)x+=S.wed;
 x-=(I.strain??0)/S.strainDiv;
 if((K.n||0)>1)x+=S.again;
 return r485(cl85(x,S.min,S.max));
}
function howLine85(P,how,ids){
 const H=TX85.reveal.how;
 if(ids.length>1)return tx85(H.many,{N:P,L:nameList85(ids)});
 const K=person85(ids[0]);
 return tx85(H[how]||H.noticed,{N:P,K});
}
// Партнёр узнаёт: удар сразу, окно решения — в очередь (ярость — уход сразу, без окна).
function reveal85(P,how,only=null){
 if(!P||P.alive===false||s.dead)return null;
 let items=secrets85(P);
 if(only)items=items.filter(x=>only.includes(x.id));
 if(!items.length&&how!=='child')return null;
 const t=t85(),key=P.id+'|'+t+'|'+(P.know27585?.n||0);
 for(const x of items){if(x.l){x.l.k27585=1;x.l.discovered=true;}if(x.f)x.f.kn=1;} // discovered — для affair2772 (сцена ревнивого 277.2)
 const ids=[...new Set([...items.map(x=>x.id),...(how==='child'&&only?only.filter(id=>person85(id)):[])])]; // 275.85 по проверке: ребёнок от уже известной связи
 const hit=hit85(P,items,how);
 rel85(P,{trust:-hit.trust,strain:hit.strain},'affair');
 try{remember(P,'стало известно о связи на стороне');}catch(e){}
 const react=react85(P,how,key);
 const prev=P.know27585;
 P.know27585={t,how,ids:[...new Set([...(prev?.ids||[]),...ids])],n:(prev?.n||0)+1,react};
 if(hasT85(P,'trait-24'))P.grudge27585={until:t+C27585.hit.grudgeMonths,floor:C27585.hit.grudgeFloor};
 if(P.sus27585)P.sus27585.v=0;
 const kids=(()=>{try{return typeof kidsOf27547==='function'&&kidsOf27547(P).length>0;}catch(e){return false;}})();
 const qk=react==='ult'?'ult':how==='confess'?'confess':react;
 const lover=person85(ids[0]);
 const Q=tx85(pick85(TX85.reveal.react[qk],'rq|'+key),{N:P,K:lover,O:speech85(1)})+(kids?' '+tx85(TX85.reveal.kids,{N:P}):'');
 const H=howLine85(P,how,ids);
 rec85(TX85.reveal.rec.one,{N:P,H,Q});
 if(react==='rage'&&h85('rage|'+key)>=stay85(P,'rage')){leave85(P,'affair85',pick85(TX85.reveal.after.leave,'rl|'+key));return {react,left:true};}
 if(!s.pending.some(q=>q.type==='reveal27585'&&q.id===P.id))s.pending.push({type:'reveal27585',id:P.id,how,ids,react,t,H,Q});
 return {react};
}
// Партнёр уходит.
function leave85(P,how,q,noRec=false){
 if(!P)return;
 let pl=null;
 try{pl=typeof endPair27579==='function'?endPair27579(P,how):null;}catch(e){console.error(e);}
 if(!pl){P.role='Бывший партнер';P.cohabit=false;if(P.married&&!(typeof annulKeep3971==='function'&&annulKeep3971(P))/* 397.1: брак без развода остаётся */){P.married=false;P.divorced=true;}}
 try{if((pl?.wed)&&typeof queueOnce==='function'&&typeof pendingLabels24==='object'&&pendingLabels24.divorceName271)queueOnce({type:'divorceName271',id:P.id});}catch(e){}
 try{remember(P,'расстались после того, как всё открылось');}catch(e){}
 if(!noRec)rec85(q?TX85.reveal.rec.leave:TX85.reveal.rec.leave2,{N:P,Q:q||''},'Отношения',true);
 for(const u of st85().ult)if(u.pid===P.id&&['open','yes','bluff'].includes(u.st))u.st='over';
}
function endLinks85(ids){
 try{
  const keep=activeSideRelationships63().filter(l=>!ids.includes(l.otherId));
  saveSideRelationships63(keep);
  for(const id of ids){const q=person85(id);if(q)try{remember(q,'тайные отношения закончились');}catch(e){}}
 }catch(e){console.error(e);}
}

// ---------- 3. Окна ----------
function wrapQ85(q,opts){
 return opts.map(o=>o&&typeof o.fn==='function'&&!o.disabled?{...o,fn:(...x)=>{if(q&&s.pending[0]===q)s.pending.shift();return o.fn(...x);}}:o);
}
function skip85(){
 s.pending.shift();if(typeof save==='function')save();
 if(s.pending.length)return resolvePending();
 if(!$('#modal').open&&typeof settleChoice==='function'){window.__gateRestore277=1;try{settleChoice();}finally{window.__gateRestore277=0;}return;}
 if(typeof render==='function')render();
}
function openWin27585(q){
 if(!s||s.dead)return skip85();
 const P=person85(q.id);
 try{
  switch(q.type){
   case 'sus27585':return P&&partner85()?.id===P.id&&(q.fake||secrets85(P).length)?susMenu85(q,P):skip85();
   case 'reveal27585':return P&&partner85()?.id===P.id?revealMenu85(q,P):skip85();
   case 'heard27585':return P&&partner85()?.id===P.id?heardMenu85(q,P):skip85();
   case 'ult27585':{const u=st85r().ult.find(x=>x.id===q.uid);return u&&u.st==='open'&&P?.alive?ultMenu85(q,u):skip85();}
   case 'lover27585':return P?.alive&&sideRelationship63(P.id)?loverMenu85(q,P):skip85();
   case 'free27585':return P?.alive&&sideRelationship63(P.id)&&!partner85()?freeMenu85(q,P):skip85();
   case 'preg27585':return P?pregMenu85(q,P):skip85();
   case 'past27585':return P?pastMenu85(q,P):skip85();
   case 'test27585':return P?testResult85(q,P):skip85();
   case 'unexpectedPregnancy':return P?.alive?upMenu85(q,P):skip85();
  }
 }catch(e){console.error(e);}
 return skip85();
}

// ---------- Вопрос партнёра ----------
function lieOdds85(P){
 const L=C27585.sus.lie,I=P.inner||{};
 let x=L.base+((I.trust??50)-50)/L.trust-(I.strain??0)/L.strain;
 x/=tmul85(P,C27585.traits.notice);
 return r485(cl85(x,L.min,L.max));
}
function susMenu85(q,P){
 const T=TX85.sus,fake=!!q.fake,key=P.id+'|'+q.t;
 const text=tx85(pick85(fake?T.qFalse:T.q,'sq|'+key),{N:P});
 const odds=lieOdds85(P),roll=h85('lie|'+key);
 const opts=fake?[
  {label:T.btn.calm,hint:T.hint.calm,fn:()=>{rec85(T.rec.calm,{N:P});save();}},
  {label:T.btn.hurt,hint:T.hint.hurt,fn:()=>{rel85(P,{strain:C27585.sus.falseJ.strain},'jealous');rec85(T.rec.hurt,{N:P});save();}}
 ]:[
  {label:T.btn.truth,hint:T.hint.truth,fn:()=>{const r=reveal85(P,'confess');save();if(r&&!r.left)openNext85();}},
  {label:T.btn.lie,hint:tx85(T.hint.lie,{Y:String(Math.round(odds*100))}),fn:()=>{
   const v=susOf85(P);
   if(roll<odds){P.sus27585={...v,v:Math.max(0,fin85(v.v)-C27585.sus.believed)};rec85(T.rec.believed,{N:P});}
   else{P.sus27585={...v,v:fin85(v.v)+C27585.sus.doubt};rel85(P,{trust:-5},'jealous');rec85(T.rec.doubt,{N:P});}
   save();
  }},
  {label:T.btn.joke,hint:T.hint.joke,fn:()=>{rec85(T.rec.joke,{N:P});save();}}
 ];
 return show(tx85(T.title,{N:P}),text,wrapQ85(q,opts));
}
// Окно, которое кнопка только что поставила в очередь (признание), — сразу.
function openNext85(){
 const i=s.pending.findIndex(x=>x&&/27585$/.test(x.type));
 if(i<0)return;
 const q=s.pending.splice(i,1)[0];s.pending.unshift(q);
 setTimeout(()=>{try{if(s.pending[0]===q&&!$('#modal').open)openWin27585(q);}catch(e){console.error(e);}},0);
}

// ---------- Раскрытие ----------
function openWhy85(P){
 const W=TX85.pact.why,o=P.open27585;
 if(hasT85(P,'trait-16'))return tx85(W.loyal,{N:P});
 if(pairMonths85(P)<C27585.open.young)return W.young;
 if((P.inner?.strain??0)>60)return W.strain;
 if(o&&t85()<o.until)return tx85(o.ans==='wait'?W.wait:W.no,{N:P,D:since85(o.until)});
 if(open85(P))return W.same;
 return '';
}
function openOdds85(P){
 const O=C27585.open,I=P.inner||{};
 let x=O.base+((I.trust??50)-50)/O.trust-(I.strain??0)/O.strain+tadd85(P,C27585.traits.open);
 return r485(cl85(x,O.min,O.max));
}
// Предложить открытые отношения: «да» / «давай подумаем» / «нет»; число на кнопке = бросок.
function askOpen85(P,key){
 const o=openOdds85(P),r=h85('open|'+P.id+'|'+key),O=C27585.open,t=t85(),T=TX85.pact;
 if(r<o){P.pact27585={k:'open',t,by:'player'};delete P.open27585;const Q=tx85(pick85(T.openYes,'oy|'+key),{N:P});rec85(T.rec.open,{N:P});save();return {ans:'yes',Q};}
 if(r<o+(1-o)*O.wait){P.open27585={ans:'wait',t,until:t+O.pause.wait};const Q=tx85(pick85(T.openWait,'ow|'+key),{N:P});rec85(T.rec.openWait,{N:P,Q,D:since85(t+O.pause.wait)});save();return {ans:'wait',Q};}
 P.open27585={ans:'no',t,until:t+O.pause.no};rel85(P,{strain:3});
 const Q=tx85(pick85(T.openNo,'on|'+key),{N:P});rec85(T.rec.openNo,{N:P,Q});save();return {ans:'no',Q};
}
function ok85(title,text){show(title,text,[{label:TX85.ok,fn:()=>{}}]);}
function revealMenu85(q,P){
 const T=TX85.reveal,key=P.id+'|'+q.t,react=q.react||'talk';
 const active=(q.ids||[]).filter(id=>sideRelationship63(id));
 const lover=person85(active[0]||q.ids?.[0]);
 const decide=(btn,extra,after)=>{
  const pr=stay85(P,react,extra),r=h85('stay|'+key+'|'+btn);
  if(after)after();
  if(r<pr){rec85(T.rec.stay,{N:P,Q:tx85(pick85(T.after.stay,'as|'+key),{N:P})});}
  else leave85(P,'affair85',tx85(pick85(T.after.leave,'al|'+key),{N:P}));
  save();
 };
 const pct=(btn,extra)=>String(Math.round(stay85(P,react,extra)*100));
 const ow=openWhy85(P),oo=openOdds85(P),sp=split85(oo,C27585.open.wait);
 const opts=[
  {label:T.btn.sorry,hint:tx85(active.length?T.hint.sorry:T.hint.sorryPast,{N:P,Y:pct('sorry',0)}),fn:()=>decide('sorry',0,()=>endLinks85(active))},
  ...(active.length?[{label:T.btn.promise,hint:T.hint.promise,fn:()=>{P.know27585.promise=t85();decide('promise',C27585.stay.promise);}}]:[]),
  {label:T.btn.open,disabled:!!ow,why:ow||undefined,hint:ow||tx85(T.hint.open,sp),fn:()=>{
   const a=askOpen85(P,key);
   if(a.ans!=='yes')decide('open',-.1);
   else{rec85(T.rec.stay,{N:P,Q:a.Q});save();}
  }},
  ...(active.length===1?[{label:tx85(T.btn.choose,{K:lover}),hint:tx85(T.hint.choose,{K:lover}),fn:()=>choose85(P,lover)}]:[]),
  {label:T.btn.nothing,hint:tx85(T.hint.nothing,{N:P}),fn:()=>{
   if(react==='ult'&&active.length)makeUlt85(P,'affair',{k:active[0],from:'partner',quiet:true});
   else decide('nothing',-.05);
   save();
  }}
 ];
 return show(tx85(T.title,{N:P}),[q.H,q.Q].filter(Boolean).join('\n'),wrapQ85(q,opts));
}
function choose85(P,lover){
 if(!lover)return;
 leave85(P,'player','');
 endLinks85([lover.id]);
 lover.role='Партнер';lover.partnerSince=s.year;lover.cohabit=false;lover.rejected=false;
 try{remember(lover,'после всего решили быть вместе открыто');}catch(e){}
 rec85(TX85.reveal.rec.choose,{N:P,K:lover});
 save();
}

// ---------- Ультиматумы ----------
function habitNow85(){
 try{const H=habits78();for(const k of ['drink','smoke'])if((H[k]?.strength||0)>=3&&!H[k].mode)return k;}catch(e){}
 return null;
}
function ultOpen85(P){return st85r().ult.find(u=>u.pid===P?.id&&['open','yes','bluff'].includes(u.st))||null;}
function makeUlt85(P,kind,o={}){
 const st=st85(),t=t85(),U=C27585.ult;
 if(ultOpen85(P))return null;
 let m=o.months??(U.months[0]+Math.floor(h85('um|'+P.id+'|'+t)*(U.months[1]-U.months[0]+1)));
 if(kind==='work'){let ans=1;try{ans=fin85(jobs299?.[s.country]?.flex?.ans)||1;}catch(e){}m=Math.max(m,ans+1);} // ответ руководителя 302 — до срока
 const u={id:'u'+t+'-'+seq85(),from:o.from||'partner',pid:P.id,kind,k:o.k||null,t,until:t+m,st:'open',g:o.g||null,f:o.f||null};
 st.ult.push(u);
 P.ult27585=t;
 const K=person85(u.k);
 const qs=TX85.ult.q[o.again?'again':kind]||TX85.ult.q.affair;
 const Z=months85(Math.max(12,pairMonths85(P)));
 u.Q=tx85(pick85(qs,'uq|'+u.id),{N:P,K,O:speech85(m),F:u.f==='smoke'?'курить':'пить',Z});
 if(!o.quiet)rec85(TX85.ult.rec.made,{N:P,Q:u.Q});
 s.pending.push({type:'ult27585',id:P.id,uid:u.id});
 return u;
}
function ultNeed85(u){
 const K=person85(u.k);
 return tx85(TX85.ult.need[u.kind]||'',{K,G:String(u.g||C27585.ult.workHours)});
}
function ultDone85(u){
 const P=person85(u.pid);
 switch(u.kind){
  case 'affair':return !sideRelationship63(u.k);
  case 'habit':{try{const h=habits78()[u.f];return h?.mode==='pause'&&!(h.used>=u.t);}catch(e){return false;}}
  case 'work':return !s.job||(s.workHours||40)<=(u.g||C27585.ult.workHours);
  case 'marry':return !!P?.married;
 }
 return false;
}
function marry85(P){
 if(!P||P.married)return;
 P.married=true;
 try{remember(P,'поженились');}catch(e){}
 log('Теперь в браке',P.name+': вы поженились.','Семья',true);
 try{if(typeof pendingLabels24==='object'&&pendingLabels24.marriageName271)queueOnce({type:'marriageName271',id:P.id});}catch(e){}
}
function ultMenu85(q,u,fromItem=false){
 const P=person85(u.pid),T=TX85.ult,K=person85(u.k),U=C27585.ult;
 if(!P)return q?skip85():null;
 const fail=String(Math.round(U.leave.fail*100)),no=String(Math.round(U.leave.no*100)),seen=String(Math.round(U.leave.bluff*100));
 const S=ultNeed85(u),T0=until85(u.until);
 const text=[u.Q,tx85(T.needLine,{S}),tx85(T.term,{T:T0}),tx85(T.risk,{N:P,Y:fail})].filter(Boolean).join('\n');
 const set=st0=>{u.st=st0;u.at=t85();};
 const direct=[];
 if(u.kind==='affair'&&K&&sideRelationship63(K.id))direct.push({label:tx85(T.btn.doAffair,{K}),fn:()=>{endLinks85([K.id]);set('done');rec85(T.rec.done,{N:P,Q:tx85(pick85(T.rec.doneQ,'ud|'+u.id),{N:P})});save();}});
 if(u.kind==='habit')direct.push({label:T.btn.doHabit,fn:()=>{try{habits78()[u.f].mode='pause';}catch(e){}set('yes');save();}});
 if(u.kind==='work'&&typeof hoursMenu==='function')direct.push({label:T.btn.doWork,fn:()=>{set('yes');save();setTimeout(()=>{try{hoursMenu();}catch(e){}},0);}});
 if(u.kind==='marry'&&!P.married)direct.push({label:T.btn.doMarry,fn:()=>{marry85(P);set('done');rec85(T.rec.done,{N:P,Q:tx85(pick85(T.rec.doneQ,'ud|'+u.id),{N:P})});save();}});
 const opts=[...direct,
  {label:T.btn.yes,hint:tx85(T.hint.yes,{T:T0}),fn:()=>{set('yes');save();}},
  {label:T.btn.bluff,hint:tx85(T.hint.bluff,{N:P,Y:seen}),fn:()=>{set('bluff');save();}},
  {label:T.btn.no,hint:tx85(T.hint.no,{N:P,Y:no}),fn:()=>{
   set('no');
   if(h85('un|'+u.id)<U.leave.no)leave85(P,'affair85',tx85(pick85(T.rec.leftQ,'ul|'+u.id),{N:P}));
   else{rel85(P,{strain:8});rec85(T.rec.refusedStay,{N:P});}
   save();
  }}];
 return show(tx85(T.title,{N:P}),text,q?wrapQ85(q,opts):opts);
}
function ultCheck85(){
 const t=t85(),U=C27585.ult;
 for(const u of st85().ult){
  if(!['open','yes','bluff'].includes(u.st))continue;
  const P=person85(u.pid);
  if(!P||P.alive===false||partner85()?.id!==P.id){u.st='over';continue;}
  if(t<u.until)continue;
  if(ultDone85(u)){u.st='done';rel85(P,{strain:-10});rec85(TX85.ult.rec.done,{N:P,Q:tx85(pick85(TX85.ult.rec.doneQ,'ud|'+u.id),{N:P})});continue;}
  const bluff=u.st==='bluff',pr=bluff?U.leave.bluff:U.leave.fail;
  u.st='fail';
  if(h85('uf|'+u.id)<pr){
   const q=bluff?tx85(pick85([TX85.ult.rec.bluff[1]],'ub|'+u.id),{N:P}):tx85(pick85(TX85.ult.rec.leftQ,'ul|'+u.id),{N:P});
   if(bluff)rec85(TX85.ult.rec.bluff,{N:P});
   leave85(P,u.kind==='affair'?'affair85':'ult85',bluff?'':q);
  }else{rel85(P,{strain:10});rec85(TX85.ult.rec.stayed,{N:P});}
 }
 st85().ult=st85().ult.filter(u=>['open','yes','bluff'].includes(u.st)||t-u.until<36);
}
// Ультиматумы партнёра по главной причине напряжения (275.47): привычка, работа; свадьба — после долгой пары.
function ultMonth85(P){
 const U=C27585.ult,t=t85(),I=P.inner||{};
 if(ultOpen85(P)||t-(P.ult27585??-999)<U.gap)return;
 let why='other';try{if(typeof mainWhy27547==='function')why=mainWhy27547(P);}catch(e){}
 const fq=typeof freq277==='function'?freq277('secrets85'):1;
 const hb=habitNow85();
 if(hb&&why==='habit'&&(I.strain??0)>=U.strainFrom&&h85('uh|'+P.id+'|'+t)<.08*fq)return makeUlt85(P,'habit',{f:hb});
 if(s.job&&(s.workHours||40)>=U.workFrom&&why==='work'&&(I.strain??0)>=U.strainFrom&&h85('uw|'+P.id+'|'+t)<.06*fq)return makeUlt85(P,'work',{g:U.workHours});
 let law='marry';try{if(typeof pairLaw27580==='function')law=pairLaw27580(P);}catch(e){}
 if(!P.married&&['marry','union'].includes(law)&&s.year-(P.partnerSince??s.year)>=U.marryYears&&(P.rom316?.marry||hasT85(P,'trait-16')||hasT85(P,'trait-37'))
  &&h85('ug|'+P.id+'|'+t)<(1-Math.pow(1-U.marryChance,1/12))*fq)return makeUlt85(P,'marry');
 return null;
}

// ---------- Тайный партнёр ----------
function loverMenu85(q,L){
 const T=TX85.ult.lover,TL=TX85.lover.learn,P=partner85(),key=L.id+'|'+q.t;
 if(q.kind==='learn'){
  const pr=C27585.lover.stay,r=h85('ll|'+key);
  return show(tx85(TL.title,{N:L}),tx85(q.Q||'',{N:L}),wrapQ85(q,[
   {label:TL.sorry,hint:tx85(TL.sorryHint,{N:L,Y:String(Math.round(pr*100))}),fn:()=>{
    const l=sideRelationship63(L.id);
    if(r<pr){if(l)l.told27585=true;rel85(L,{trust:-10,strain:10});}
    else{endLinks85([L.id]);rec85(TX85.side.rec.endTheirs,{N:L,Q:tx85(pick85(TX85.side.endQ,'le|'+key),{N:L})});}
    save();
   }},
   {label:TL.let,fn:()=>{endLinks85([L.id]);rec85(TX85.lover.free.rec.end,{N:L});save();}}
  ]));
 }
 const pw=C27585.lover.waitYes,r=h85('lw|'+key);
 return show(tx85(T.title,{N:L}),tx85(q.Q||'',{N:L}),wrapQ85(q,[
  ...(P?[{label:T.go,hint:tx85(T.goHint,{P}),fn:()=>{choose85(P,L);}}]:[]),
  {label:T.end,fn:()=>{endLinks85([L.id]);rec85(TX85.lover.free.rec.end,{N:L});save();}},
  {label:T.wait,hint:tx85(T.waitHint,{N:L,Y:String(Math.round(pw*100))}),fn:()=>{
   const l=sideRelationship63(L.id);
   if(r<pw){if(l)l.wait27585=t85();rec85(T.rec,{N:L,Q:tx85(pick85(T.waitYes,'lwy|'+key),{N:L})});}
   else{endLinks85([L.id]);rec85(TX85.side.rec.endTheirs,{N:L,Q:tx85(pick85(T.waitNo,'lwn|'+key),{N:L})});}
   save();
  }}
 ]));
}
function loverMonth85(P){
 const t=t85(),C=C27585.lover,fq=typeof freq277==='function'?freq277('secrets85'):1;
 for(const l of links85(P)){
  const L=person85(l.otherId);if(!L||s.pending.some(q=>q.type==='lover27585'&&q.id===L.id))continue;
  if(l.told27585===false&&h85('learn|'+L.id+'|'+t)<C.learn){
   l.told27585=true;
   s.pending.push({type:'lover27585',id:L.id,kind:'learn',t,Q:pick85(TX85.lover.learn.q,'lq|'+L.id+'|'+t)});
   continue;
  }
  const age=t-(l.startedTick??t),last=Math.max(l.wait27585??-999,l.ult27585??-999);
  if(age>=C.months&&t-last>=12&&h85('lu|'+L.id+'|'+t)<(1-Math.pow(1-C.year,1/12))*fq){
   l.ult27585=t;
   s.pending.push({type:'lover27585',id:L.id,kind:'ult',t,Q:pick85(TX85.ult.lover.q,'luq|'+L.id+'|'+t)});
  }
 }
}

// ---------- P1-3: связь без основного партнёра ----------
function sideClean85(quiet=false){
 let list;try{list=savedSideRelationships63(s.familyLife);}catch(e){return;}
 if(!Array.isArray(list)||!list.length)return;
 const P=partner85();
 const keep=[];
 for(const l of list){
  const q=person85(l.otherId);
  if(!q||q.alive===false)continue;
  if(P&&P.id===q.id){ // стал вашим партнёром любым путём
   if(!quiet)rec85(TX85.lover.free.rec.auto,{N:q});
   continue;
  }
  if(P&&l.partnerId!==P.id)continue; // 275.85 по проверке: у вас уже новый партнёр — прежняя связь снимается тихо
  if(!P){
   if(quiet)continue;
   if(!l.free27585){l.free27585=t85();if(!s.pending.some(x=>x.type==='free27585'&&x.id===q.id))s.pending.push({type:'free27585',id:q.id,t:t85()});}
  }
  keep.push(l);
 }
 if(keep.length!==list.length)saveSideRelationships63(keep);
}
function freeMenu85(q,L){
 const T=TX85.lover.free,key=L.id+'|'+q.t;
 let o={yes:.5,wait:.35};try{if(typeof pairOdds316==='function'){const x=pairOdds316(L);o={yes:r485(cl85(x.yes+.2,.05,.95)),wait:x.wait??.35};}}catch(e){}
 const r=h85('free|'+key),sp=split85(o.yes,o.wait);
 return show(tx85(T.title,{N:L}),tx85(T.text,{N:L}),wrapQ85(q,[
  {label:T.pair,hint:tx85(T.pairHint,sp),fn:()=>{
   endLinks85([L.id]);
   if(r<o.yes){L.role='Партнер';L.partnerSince=s.year;L.cohabit=false;L.rejected=false;rec85(T.rec.pair,{N:L});}
   else if(r<o.yes+(1-o.yes)*o.wait)rec85(T.rec.slow,{N:L});
   else rec85(T.rec.no,{N:L,Q:tx85(pick85(TX85.side.endQ,'fq|'+key),{N:L})});
   save();
  }},
  {label:T.slow,hint:T.slowHint,fn:()=>{endLinks85([L.id]);rec85(T.rec.slow,{N:L});save();}},
  {label:T.end,fn:()=>{endLinks85([L.id]);rec85(T.rec.end,{N:L});save();}}
 ]));
}

// ---------- 6. Связи партнёра ----------
function settingMul85(){const m=st85r().mode;return m==='off'?0:m==='rare'?.4:1;}
function cheatMonth85(P){
 const C=C27585.cheat,t=t85(),I=P.inner||{},st=st85();
 const a=P.aff27585;
 if(a&&a.known!==2){
  const live=t<a.end;
  const sv=fin85(st.sus[P.id]);
  st.sus[P.id]=cl85(sv+(live?(a.kind==='once'?(t===a.t0?C.susOnce:0):C.susLong):-C.susDecay),0,120);
  if(t-a.t0>24&&!live){if(a.known===0)delete P.aff27585;return;}
  const conf=tadd85(P,C27585.traits.confess)>0?C.confess.hi:C.confess.base;
  if(h85('cc|'+P.id+'|'+t)<conf)return heard85(P,'confess');
  if(live&&h85('cg|'+P.id+'|'+t)<C.gossip)return heard85(P,'gossip');
  if(fin85(st.sus[P.id])>=C.full)return heard85(P,'noticed');
  return;
 }
 if(a){if(t>=a.end&&t-(a.kt??t)>24)delete P.aff27585;return;} // узнали и прошло два года — история
 st.sus[P.id]=Math.max(0,fin85(st.sus[P.id])-C.susDecay);
 if(open85(P))return;
 let y=C.year*tmul85(P,C27585.traits.cheat);
 if((I.strain??0)>50)y*=C.strain;
 if(P.country!==s.country||P.city18&&typeof residenceCity==='function'&&P.city18!==residenceCity())y*=C.apart;
 if((I.affection??50)<40)y*=C.cold;
 if(P.know27585&&t-P.know27585.t<=24)y*=C.revenge;
 try{if(typeof kidsOf27547==='function'&&kidsOf27547(P).some(k=>(k.age??9)<2))y*=C.baby;}catch(e){}
 if((P.age??30)>=60)y*=C.old;
 y*=(typeof freq277==='function'?freq277('secrets85','cheat'):1)*settingMul85();
 const pm=1-Math.pow(1-Math.min(.9,y),1/12);
 if(h85('cheat|'+P.id+'|'+t)>=pm)return;
 const once=h85('co|'+P.id+'|'+t)<C.once;
 const len=once?1:C.long[0]+Math.floor(h85('cl|'+P.id+'|'+t)*(C.long[1]-C.long[0]+1));
 const W=Object.keys(TX85.theirs.where);
 P.aff27585={t0:t,end:t+len,kind:once?'once':'long',where:W[Math.floor(h85('cw|'+P.id+'|'+t)*W.length)%W.length],known:0};
 st.sus[P.id]=fin85(st.sus[P.id])+(once?C.susOnce:C.susLong);
}
function heard85(P,how){
 const a=P.aff27585;if(!a||a.known===2)return;
 a.known=2;a.kt=t85();
 st85().sus[P.id]=0;
 rel85(P,{trust:-12,strain:15},'other'); // 275.85 по проверке: его измена — не ваша «та связь» (причина 275.47 'affair' — о вас)
 s.mood=Math.max(0,fin85(s.mood)-6);
 const T=TX85.theirs.truth,live=t85()<a.end;
 const who=tx85(T.who,{N:P,B:tx85(TX85.theirs.where[a.where]||'',{N:P})});
 const dur=a.kind==='once'?T.once:tx85(T.long,{Z:months85(Math.max(1,Math.min(t85(),a.end)-a.t0))});
 const H=[how==='gossip'?tx85(TX85.theirs.gossip,{N:P}):'',who,dur,live?T.still:''].filter(Boolean).join(' ');
 const qk=hasT85(P,'trait-19')||hasT85(P,'trait-42')?'defend':tadd85(P,C27585.traits.confess)>0?'relief':'sorry';
 const Q=how==='confess'?tx85(pick85(TX85.theirs.confess.q,'hq|'+P.id+'|'+a.kt),{N:P}):tx85(pick85(T.partner[qk],'hp|'+P.id+'|'+a.kt),{N:P});
 rec85(T.rec.heard,{N:P,H,Q});
 if(!s.pending.some(q=>q.type==='heard27585'&&q.id===P.id))s.pending.push({type:'heard27585',id:P.id,t:a.kt,H,Q});
}
function heardMenu85(q,P,fromItem=false){
 const T=TX85.theirs.truth,a=P.aff27585||{},key=P.id+'|'+(q?.t??a.kt);
 const live=t85()<(a.end??0);
 const ow=openWhy85(P),sp=split85(openOdds85(P),C27585.open.wait),fee=therapyFee85();
 const think=()=>{const st=st85();st.think={pid:P.id,until:t85()+2,t:t85()};rec85(T.rec.think,{N:P,T:until85(t85()+2)});save();};
 const opts=[
  {label:T.btn.leave,hint:T.hint.leave,fn:()=>{st85().think=null;leave85(P,'player','',true);rec85(T.rec.leave,{N:P});save();}},
  ...(st85r().think?.pid===P.id?[]:[{label:T.btn.think,hint:tx85(T.hint.think,{T:until85(t85()+2)}),fn:think}]),
  ...(live?[{label:T.btn.cond,hint:T.hint.cond,fn:()=>{st85().think=null;myUlt85(P,'affair');}}]:[]),
  {label:T.btn.therapy,hint:tx85(T.hint.therapy,{M:money85(fee)}),fn:()=>{st85().think=null;therapyMenu85(P);}},
  {label:T.btn.forgive,hint:T.hint.forgive,fn:()=>{st85().think=null;if(live)a.end=t85();rel85(P,{strain:-5});rec85(T.rec.forgive,{N:P});save();}},
  {label:T.btn.open,disabled:!!ow,why:ow||undefined,hint:ow||tx85(T.hint.open,sp),fn:()=>{st85().think=null;const x=askOpen85(P,'h'+key);if(x.ans==='yes'&&live)a.end=t85();ok85(tx85(TX85.pact.title,{N:P}),x.Q);}}
 ];
 return show(tx85(T.title,{N:P}),[q?.H,q?.Q].filter(Boolean).join('\n')||tx85(T.who,{N:P,B:tx85(TX85.theirs.where[a.where]||'',{N:P})}),q?wrapQ85(q,opts):opts);
}
function askMenu85(P){
 const a=P.aff27585,T=TX85.theirs.ask,t=t85(),key=P.id+'|'+t;
 if(a&&a.known!==2&&h85('ask|'+key)<C27585.cheat.askTrue){heard85(P,'confess');save();return openNext85();}
 const hurt=!a&&tadd85(P,{'trait-23':1,'trait-28':1})>0;
 const Q=tx85(pick85(hurt?T.hurt:T.deny,'aq|'+key),{N:P});
 if(hurt)rel85(P,{strain:4});
 rec85(hurt?T.rec.hurt:T.rec.deny,{N:P,Q});save();
 ok85(tx85(T.title,{N:P}),Q);
}
function phone85(P){
 const a=P.aff27585,T=TX85.theirs.phone,t=t85(),key=P.id+'|'+t;
 if(a&&a.known!==2&&t<a.end+3){rec85(T.found,{N:P});heard85(P,'phone');save();return openNext85();}
 if(h85('ph|'+key)<.3){rel85(P,{trust:-5,strain:4});rec85(T.caught,{N:P});}
 else rec85(T.none,{N:P});
 save();
}

// ---------- Ваш ультиматум ----------
function myUltWhy85(P,kind){
 const W=TX85.ult.mine.why;
 if(ultOpen85(P))return tx85(W.going,{T:until85(ultOpen85(P).until)});
 if(P.weak27585&&t85()<P.weak27585)return tx85(W.weak,{N:P,D:since85(P.weak27585)});
 if(kind==='affair'){const a=P.aff27585;return a&&a.known===2&&t85()<a.end?'':W.none;}
 if(P.married)return W.wed;
 let law='marry';try{if(typeof pairLaw27580==='function')law=pairLaw27580(P);}catch(e){}
 if(!['marry','union'].includes(law))return tx85(W.law,{IN:in85()});
 if(s.year-(P.partnerSince??s.year)<3)return W.young;
 return '';
}
function myUltOdds85(P,kind){
 const I=P.inner||{};
 if(kind==='marry'){let y=.4;try{if(typeof marryOdds316==='function')y=marryOdds316(P).yes;}catch(e){}return r485(cl85(y+.15,.05,.9));}
 return r485(cl85(.35+(P.bond??50)/200+((I.affection??40)-40)/250-(I.strain??0)/200+(hasT85(P,'trait-16')?.2:0),.05,.9));
}
function myUlt85(P,kind){
 const M=TX85.ult.mine,K=null,t=t85(),key=P.id+'|'+t+'|'+kind;
 const why=myUltWhy85(P,kind);if(why)return toast(why);
 const pr=myUltOdds85(P,kind),r=h85('mu|'+key);
 const S=M.need[kind];
 if(r<pr){
  const Q=tx85(pick85(M.ans[kind+'Yes'],'my|'+key),{N:P});
  if(kind==='affair'&&P.aff27585)P.aff27585.end=t;
  rec85(M.rec.made,{N:P,S,Q});
  if(kind==='marry')marry85(P);
  save();return ok85(tx85(M.title,{N:P}),Q);
 }
 const Q=tx85(pick85(M.ans[kind+'No'],'mn|'+key),{N:P});
 rec85(M.rec.made,{N:P,S,Q});
 const R=M.refused;
 show(tx85(R.title,{N:P}),Q+'\n'+tx85(R.text,{N:P}),[
  {label:tx85(R.go,{}),fn:()=>{leave85(P,'player','');save();}},
  {label:R.stay,hint:R.stayHint,fn:()=>{P.weak27585=t85()+24;rec85(M.rec.stay,{N:P});save();}}
 ]);
}
function myUltMenu85(P){
 const M=TX85.ult.mine,K=P.aff27585?null:null;
 const wa=myUltWhy85(P,'affair'),wm=myUltWhy85(P,'marry');
 const odds=k=>{const y=myUltOdds85(P,k);return tx85(M.hint,{Y:String(Math.round(y*100)),X:String(100-Math.round(y*100))});};
 show(tx85(M.title,{N:P}),M.text,[
  {label:M.affair,disabled:!!wa,why:wa||undefined,hint:wa||odds('affair'),fn:()=>myUlt85(P,'affair')},
  {label:M.marry,disabled:!!wm,why:wm||undefined,hint:wm||odds('marry'),fn:()=>myUlt85(P,'marry')},
  {label:TX85.pact.btn.back,fn:()=>pactMenu85(P.id)}
 ]);
}

// ---------- Договорённость: окно в карточке партнёра ----------
function pactMenu85(id){
 const P=living(id);if(!P||s.dead||partner85()?.id!==P.id)return;
 const T=TX85.pact,k=pact85(P),t=t85(),key=P.id+'|'+t;
 const ow=openWhy85(P),sp=split85(openOdds85(P),C27585.open.wait),sec=secrets85(P);
 const opts=[];
 if(k!=='mono'&&k!=='open')opts.push({label:T.btn.mono,hint:T.hint.mono,fn:()=>{P.pact27585={k:'mono',t,by:'player'};const Q=tx85(pick85(T.monoYes,'my|'+key),{N:P});rec85(T.rec.mono,{N:P});save();ok85(tx85(T.title,{N:P}),Q);}});
 if(k==='open')opts.push({label:T.btn.close,hint:T.hint.close,fn:()=>{P.pact27585={k:'mono',t,by:'player'};rec85(T.rec.close,{N:P});save();}});
 else opts.push({label:T.btn.open,disabled:!!ow,why:ow||undefined,hint:ow||tx85(T.hint.open,sp),fn:()=>{const x=askOpen85(P,key);ok85(tx85(T.title,{N:P}),x.Q);}});
 opts.push({label:T.btn.confess,disabled:!sec.length,why:sec.length?undefined:TX85.why.nothing,hint:sec.length?T.hint.confess:TX85.why.nothing,fn:()=>{const r=reveal85(P,'confess');save();if(r&&!r.left)openNext85();}});
 opts.push({label:T.btn.ask,hint:T.hint.ask,fn:()=>askMenu85(P)});
 opts.push({label:TX85.theirs.phone.btn,hint:tx85(TX85.theirs.phone.hint,{N:P}),fn:()=>phone85(P)});
 opts.push({label:T.btn.ult,fn:()=>myUltMenu85(P)});
 opts.push({label:T.btn.therapy,fn:()=>therapyMenu85(P)});
 opts.push({label:T.btn.back,fn:()=>{try{personDetail(id);}catch(e){}}});
 show(tx85(T.title,{N:P}),tx85(T.now[k],{N:P}),opts);
}

// ---------- Семейный психолог ----------
function therapyFee85(){return Math.round(fin85(c()?.cost)*C27585.therapy.fee);}
function therapyMenu85(P){
 const T=TX85.therapy,fee=therapyFee85(),tot=fee*C27585.therapy.months,th=st85r().th,t=t85(),key=P.id+'|'+t;
 const agree=r485(cl85(C27585.therapy.agree+((P.inner?.trust??50)-50)/200-(hasT85(P,'trait-04')||hasT85(P,'trait-12')?.2:0)+(hasT85(P,'trait-20')||hasT85(P,'trait-09')?.15:0),.05,.95));
 const why=th&&t<th.until?tx85(T.why.going,{T:until85(th.until)}):fin85(s.cash)<tot?T.why.money:'';
 show(T.title,T.text+'\n'+tx85(T.price,{M:money85(fee)}),[
  {label:T.btn,disabled:!!why,why:why||undefined,hint:why||tx85(T.agree,{Y:String(Math.round(agree*100))}),fn:()=>{
   if(h85('th|'+key)<agree){
    if(!spend231(tot,'therapy27585'))return;
    st85().th={pid:P.id,t0:t,until:t+C27585.therapy.months,fee};
    rec85(T.rec.start,{N:P});
   }else rec85(T.rec.refused,{N:P});
   save();
  }},
  {label:T.back,fn:()=>{}}
 ]);
}
function therapyMonth85(){
 const st=st85(),th=st.th;if(!th||t85()<th.until)return;
 st.th=null;
 const P=person85(th.pid);if(!P||P.alive===false)return;
 const I=P.inner||{},C=C27585.therapy,key=P.id+'|'+th.t0;
 const g=cl85(C.good+((I.trust??50)-50)/250-(I.strain??0)/300,.05,.9),r=h85('tho|'+key);
 const T=TX85.therapy.rec;
 if(r<g){rel85(P,{strain:-20,trust:10});if(P.grudge27585)P.grudge27585.floor=Math.round(P.grudge27585.floor/2);rec85(T.good,{N:P});}
 else if(r<g+C.mid){rel85(P,{strain:-8});rec85(T.mid,{N:P});}
 else rec85(T.bad,{N:P});
}

// ---------- 8. Беременность ----------
function ageF85(age){let f=1;for(const [a,v] of C27585.preg.age)if(age>=a)f=v;return f;}
function wantKid85(p){
 try{if(typeof prefs2772==='function'&&typeof traitsOn2772==='function'&&traitsOn2772()){const k=prefs2772(p)?.kids;if(typeof k==='number')return k>=1?'yes':'no';if(k===null)return 'later';}}catch(e){}
 const w=p?.childrenWish;return w==='no'?'no':w==='later'?'later':'yes';
}
function keepOdds85(p,shift=0){
 const K=C27585.preg.keep;
 let x=K[wantKid85(p)]??.5;
 if((p.age??30)>=35)x+=K.old;
 if(fin85(p.privateCash)<fin85(countries[p.country]?.cost)/4)x+=K.poor;
 return cl85(x+shift,.03,.97);
}
function abortLaw85(cc=s.country){
 let code='broad';try{if(typeof lawTeen289==='function')code=String(lawTeen289(cc,s.year).abort||'ban');}catch(e){}
 if(code==='ban'||code==='life')return 'ban';
 if(code==='health'||/^indic/.test(code))return 'health';
 return 'ok';
}
function pregRoll85(p,kind){
 const P=s;
 if(!p||!s||s.dead||s.age<18||!(p.age>=18)||p.gender===s.gender||!p.gender||!s.gender)return false;
 const woman=s.gender==='f'?s:p;
 const f=s.familyLife||{};
 if(s.gender==='f'&&(f.birth||s.flags?.childPending))return false;
 if(s.pending.some(q=>(q.type==='preg27585'||q.type==='unexpectedPregnancy')&&q.id===p.id))return false;
 if(st85r().kb.some(b=>b.mother===p.id&&b.due>t85()))return false;
 const af=ageF85(woman.age??30);if(!(af>0))return false;
 const pr=(f.contraception===false?C27585.preg.none:C27585.preg.with)*af*(kind==='side'?C27585.preg.side:1);
 const r=h85('preg|'+p.id+'|'+t85()+'|'+kind);
 if(r>=pr)return false;
 pregnant85(p,kind);
 return true;
}
function pregnant85(p,kind){
 const t=t85(),key=p.id+'|'+t,P=partner85();
 // 275.85 по проверке: близость со своим партнёром — прежняя беременность пары, не «на стороне» (у обоих полов).
 if(P&&P.id===p.id){if(!s.familyLife?.birth&&!s.flags?.childPending)queueOnce({type:'unexpectedPregnancy',id:p.id});return;}
 if(s.gender==='f'){
  const two=!!(P&&P.gender!==s.gender&&P.country===s.country&&(!P.city18||typeof residenceCity!=='function'||P.city18===residenceCity()));
  const blood=two&&h85('pb|'+key)>=C27585.preg.loverShare?P.id:p.id;
  s.pending.push({type:'preg27585',id:p.id,side:'f',kind,t,two,blood,pid:P?.id||null});
  return;
 }
 // Герой — мужчина: решает она.
 const tell=h85('pt|'+key)<(C27585.preg.tell[kind]??.8);
 const keep=h85('pk|'+key)<keepOdds85(p);
 if(!tell){
  if(keep&&h85('pp|'+key)<C27585.preg.past.share){
   const A=C27585.preg.past,kid=h85('pa|'+key)<A.kidShare,R=kid?A.kid:A.adult;
   const age=R[0]+Math.floor(h85('pg|'+key)*(R[1]-R[0]+1));
   st85().past.push({mother:p.id,t,born:t+9,g:h85('px|'+key)<.5?'m':'f',at:t+9+age*12,st:'wait'});
  }
  return;
 }
 const dec=h85('pu|'+key)<.22?'unsure':keep?'keep':'no';
 s.pending.push({type:'preg27585',id:p.id,side:'m',kind,t,dec,pid:P&&P.id!==p.id?P.id:null});
}
if(B27585.pregnancyChance)pregnancyChance=function(p,explicit=false,...a){
 if(!explicit)return B27585.pregnancyChance.call(this,p,explicit,...a);
 try{pregRoll85(p,fling85?.meeting53==='ons'?'ons':'benefits');}catch(e){console.error(e);}
};
function alimHint85(){let own=0;try{own=fin85(own27514());}catch(e){}let sh=.15;try{if(typeof share27581==='function')sh=share27581(1);}catch(e){}return Math.round(own*sh);}
function testFee85(court){return Math.round(fin85(c()?.cost)*(court?C27585.test.court:C27585.test.fee));}
function pat85(cc=s.country){return pat27585[cc]||{priv:'ok',kid:true};}
function pregMenu85(q,p){
 if(q.side==='f')return pregF85(q,p);
 const T=TX85.preg.told,key=p.id+'|'+q.t;
 const Q0=tx85(pick85(T.q,'tq|'+key),{N:p});
 const P=person85(q.pid);
 const told=(rv=true)=>{if(!q.told){q.told=1;rec85(TX85.preg.rec.told,{N:p,Q:Q0},'Семья',true);if(P&&partner85()?.id===P.id&&!open85(P)){const f=st85r().fl.find(x=>x.id===p.id&&x.pid===P.id);if(rv){if(f)f.kn=0;reveal85(P,'child',[p.id]);}}}};
 if(q.dec==='unsure'){
  const say=(k,shift)=>({label:tx85(T.say[k],{}),fn:()=>{
   const keep=h85('pk2|'+key)<keepOdds85(p,shift);
   told(keep);
   if(keep){
    rec85(TX85.preg.rec.decided,{N:p,Q:tx85(pick85(T.after[k],'pa|'+key),{N:p})});
    // Выбор — окном из очереди: закрыли без ответа — окно вернётся, ребёнок не потеряется.
    s.pending.unshift({type:'preg27585',id:p.id,side:'m',kind:q.kind,t:q.t,dec:'keep',pid:q.pid,told:1,said:1});
    openNext85();
   }
   else rec85(TX85.preg.rec.decided,{N:p,Q:tx85(pick85(T.notKeep,'pn|'+key),{N:p})});
   save();
  }});
  return show(tx85(T.title,{N:p}),Q0+'\n'+tx85(pick85(T.unsure,'pus|'+key),{N:p}),wrapQ85(q,[say('near',C27585.preg.keep.near),say('notReady',C27585.preg.keep.notReady),say('yours',0)]));
 }
 if(q.dec==='no'){
  const Q=tx85(pick85(T.notKeep,'pn|'+key),{N:p});
  return show(tx85(T.title,{N:p}),Q0+'\n'+Q,wrapQ85(q,[{label:T.ok,fn:()=>{told(false);rec85(TX85.preg.rec.decided,{N:p,Q});save();}}]));
 }
 const Q=q.said?'':tx85(pick85(T.keep,'pkq|'+key),{N:p});
 return planMenu85(p,q.t,q,[q.said?'':Q0,Q].filter(Boolean).join('\n'),()=>told());
}
function planMenu85(p,t0,q=null,head='',onPick=null){
 const T=TX85.preg.plan,A=TX85.preg.ans,R=TX85.preg.rec,key=p.id+'|'+t0,due=t0+9,am=alimHint85();
 const P=partner85();
 const court=r485(C27585.preg.court.go*(pat85(p.country).kid?1:0));
 const fee=testFee85(pat85(p.country).priv==='ban');
 const set=(plan,Qs,recKey,extra={})=>{
  if(onPick)onPick();
  const st=st85();
  if(!st.kb.some(b=>b.mother===p.id&&b.t0===t0))st.kb.push({mother:p.id,t0,due,plan,g:h85('kg|'+key)<.5?'m':'f',...extra});
  const Q=tx85(pick85(Qs,'pq|'+key+'|'+plan),{N:p});
  if(recKey==='money')rec85(R.money,{N:p,M:money85(am)},'Семья');
  else if(recKey==='co')rec85(R.co,{N:p},'Семья');
  else rec85(R.deny,{N:p,Q},'Семья');
  save();
  ok85(tx85(TX85.preg.told.title,{N:p}),Q);
 };
 const text=[head,tx85(T.text,{T:until85(due+1)})+(P&&P.id!==p.id&&!open85(P)?'\n'+tx85(T.partner,{P}):'')].filter(Boolean).join('\n');
 const opts=[
  {label:T.co,hint:tx85(T.coHint,{M:money85(am)}),fn:()=>set('co',A.co,'co')},
  {label:T.money,hint:tx85(T.moneyHint,{M:money85(am)}),fn:()=>set('money',A.money,'money')},
  {label:T.test,disabled:fin85(s.cash)<fee,why:fin85(s.cash)<fee?TX85.why.money:undefined,hint:tx85(T.testHint,{M:money85(fee),Z:months85(C27585.test.months)}),fn:()=>{
   if(!spend231(fee,'test27585'))return;set('test',A.test,'test');}},
  {label:T.deny,hint:tx85(T.denyHint,{N:p,Y:String(Math.round(court*100))}),fn:()=>set('deny',A.deny,'deny',{court:h85('kc|'+key)<court})}
 ];
 return show(tx85(TX85.preg.told.title,{N:p}),text,q?wrapQ85(q,opts):opts);
}
// Ребёнок рождается у мамы. Человек заводится, только если вы признаны отцом (co, money, тест или суд).
function makeKid85(mom,b,recognized){
 const k=calm27585('kid|'+mom.id+'|'+b.t0,()=>{const x=person('Ребенок',Math.max(0,Math.floor((t85()-b.due)/12)),b.g,mom.country);try{enrichPerson(x);}catch(e){}return x;});
 k.role=recognized?'Ребенок':'Знакомство';k.age=Math.max(0,Math.floor((t85()-b.due)/12));
 k.country=mom.country;k.city18=mom.city18||(typeof residenceCity==='function'?residenceCity():'');
 if(mom.surname)k.surname=mom.surname;
 k.parentId=mom.id;
 const par=recognized?['player',mom.id]:[mom.id];
 k.birth49={method:'birth',parents:par};k.bio27=k.bio27||{};k.bio27.parents=[...par];
 if(!recognized)k.blood27585='player';
 k.side27585={mom:mom.id,t:t85()};
 if(k.inner){k.inner.trust=50;k.inner.strain=0;}
 k.bond=recognized?40:20;
 s.people.push(k);
 return k;
}
function caseFor85(mom,k){
 if(!k||(k.age??0)>=18)return;
 s.div27581??={c:{}};
 const C=s.div27581.c,c=C[mom.id];
 // У мамы уже есть дело 275.81, где дети живут с вами, — новорождённый в него не входит (иначе переехал бы к вам):
 // живёт у мамы отдельно (обёртка with27581), без алиментов (известное ограничение). Дело ещё решается — входит в него,
 // решение 275.81 одно на всех детей.
 if(c&&c.st==='done'&&c.w==='player'){k.side27585.own=1;return;}
 if(c){if(!c.kids.includes(k.id))c.kids.push(k.id);return;}
 C[mom.id]={t:t85(),st:'done',kids:[k.id],n:0,w:mom.id,how:'deal',done:t85(),side27585:1};
}
function recognize85(k,mom){
 if(!k)return;
 k.role='Ребенок';
 for(const f of ['birth49','bio27']){k[f]=k[f]||{};const L=k[f].parents||(k[f].parents=[]);if(!L.includes('player'))L.unshift('player');}
 if(k.birth49&&!k.birth49.method)k.birth49.method='birth';
 delete k.blood27585;k.bloodKnown27585=t85();
 if(mom)caseFor85(mom,k);
}
function kbMonth85(){
 const st=st85(),t=t85();
 for(const b of st.kb){
  if(b.done)continue;
  const mom=person85(b.mother);
  if(t<b.due)continue;
  if(!mom){b.done='gone';continue;}
  if(b.plan==='co'||b.plan==='money'){
   const k=makeKid85(mom,b,true);caseFor85(mom,k);b.done='born';b.kid=k.id;
   rec85(TX85.preg.rec.born,{N:mom,C:k.name},'Семья',true);
   continue;
  }
  if(b.plan==='test'){
   b.done='test';
   const other=h85('ko|'+b.mother+'|'+b.t0)<C27585.preg.other;
   const k=makeKid85(mom,b,false);if(other)k.blood27585='other';
   st.test.push({cid:k.id,mom:mom.id,t,due:t+C27585.test.months,mode:'priv',kb:1});
   continue;
  }
  if(b.plan==='deny'){
   if(!b.court){b.done='nocourt';rec85(TX85.preg.rec.noCourt,{N:mom},'Семья');continue;}
   if(t<b.due+C27585.preg.court.months)continue;
   b.done='court';
   const R=TX85.preg.rec;
   if(!pat85(mom.country).kid){rec85(R.court,{N:mom,R:tx85(R.courtNone,{IN:in85(mom.country)})},'Семья');continue;}
   const k=makeKid85(mom,b,false);
   if(h85('ko|'+b.mother+'|'+b.t0)<C27585.preg.other){k.blood27585='other';rec85(R.court,{N:mom,R:R.courtNo},'Семья');continue;}
   recognize85(k,mom);k.side27585.court=1;
   const c=s.div27581?.c?.[mom.id];if(c)c.how='court';
   const fee=typeof courtFee27581==='function'?courtFee27581():testFee85(true);
   s.cash=fin85(s.cash)-Math.min(fee,Math.max(0,fin85(s.cash)));
   rec85(R.court,{N:mom,R:tx85(R.courtYes,{M:money85(alimHint85())})},'Семья');
  }
 }
 st.kb=st.kb.filter(b=>!b.done||t-b.due<24);
}
// Героиня.
function pregF85(q,K){
 const T=TX85.preg.hero,R=T.rec,P=person85(q.pid),cur=partner85(),key=K.id+'|'+q.t;
 const law=abortLaw85();
 const endWhy=law==='ban'?tx85(T.why.ban,{IN:in85()}):law==='health'?tx85(T.why.health,{IN:in85()}):'';
 const end={label:T.btn.end,disabled:!!endWhy,why:endWhy||undefined,hint:endWhy||undefined,fn:()=>{rec85(R.end,{},'Здоровье',false);save();}};
 const start=(fa,blood,tell)=>{
  if(typeof startBirth==='function')startBirth(fa,'birth');
  const b=s.familyLife?.birth;if(b){if(blood&&blood!==fa)b.blood27585=blood;if(tell)b.fa27585=tell;}
 };
 if(q.two&&P&&cur?.id===P.id){
  return show(T.title,tx85(T.twoFathers,{P,K}),wrapQ85(q,[
   {label:tx85(T.btn.truth,{P}),fn:()=>{
    const Q=tx85(pick85(TX85.reveal.react.confess,'ht|'+key),{N:P});
    rec85(R.truth,{P,Q});
    const f=st85r().fl.find(x=>x.id===K.id&&x.pid===P.id);if(f)f.kn=0;
    start(P.id,q.blood,null);
    reveal85(P,'child',[K.id]);save();openNext85();
   }},
   {label:tx85(T.btn.ours,{P}),hint:T.btn.oursHint,fn:()=>{start(P.id,q.blood,null);rec85(R.ours,{P});save();}},
   end
  ]));
 }
 const fa=()=>{const x=h85('hf|'+key);const F=C27585.preg.father;return x<F.near?'near':x<F.near+F.money?'money':'gone';};
 return show(T.title,tx85(cur?T.partner:T.single,{K}),wrapQ85(q,[
  {label:tx85(T.btn.tell,{K}),fn:()=>{
   const a=fa();start(K.id,null,a);
   rec85(R.father,{K,Q:tx85(pick85(T.father[a],'hfq|'+key),{K,N:K})},'Семья');
   if(cur&&cur.id!==K.id&&!open85(cur)){const f=st85r().fl.find(x=>x.id===K.id&&x.pid===cur.id);if(f)f.kn=0;reveal85(cur,'child',[K.id]);openNext85();}
   save();
  }},
  {label:tx85(T.btn.noTell,{K}),fn:()=>{start(null,K.id,null);
   if(cur&&cur.id!==K.id&&!open85(cur)){reveal85(cur,'child',[K.id]);openNext85();}
   save();}},
  end
 ]));
}
// Окна беременности в паре (relationships.js) — без «этой модели»; беременность партнёрши при её тайной связи.
function upMenu85(q,p){
 const T=TX85.preg.pair,key=p.id+'|'+t85();
 if(s.gender==='f'){
  const H=TX85.preg.hero,law=abortLaw85(),endWhy=law==='ban'?tx85(H.why.ban,{IN:in85()}):law==='health'?tx85(H.why.health,{IN:in85()}):'';
  return show(H.title,tx85(H.partner,{K:p}),wrapQ85(q,[
   {label:H.btn.keep,fn:()=>{if(typeof startBirth==='function')startBirth(p.id,'birth');save();}},
   {label:H.btn.end,disabled:!!endWhy,why:endWhy||undefined,hint:endWhy||undefined,fn:()=>{rec85(H.rec.end,{},'Здоровье',false);save();}}
  ]));
 }
 const keep=p.childrenWish!=='no';
 return show(tx85(T.title,{N:p}),tx85(keep?T.keep:T.notKeep,{N:p}),wrapQ85(q,[
  keep?{label:T.yes,fn:()=>{
   if(typeof startBirth==='function')startBirth(p.id,'birth');
   const a=p.aff27585,b=s.familyLife?.birth;
   if(a&&b&&t85()-a.t0<=12&&t85()<=a.end+1&&h85('pb|'+key)<.5)b.blood27585='other';
   save();
  }}:{label:T.ok,fn:()=>{rec85(T.notKeepRec,{N:p},'Семья');save();}}
 ]));
}
// После рождения (relationships.js autonomousMonth): кровь и отец вне пары.
function birthMark85(b0,n0){
 if(!b0||s.familyLife?.birth===b0)return;
 const k=(s.people||[]).slice(n0).find(x=>x&&x.birth49&&x.age===0&&(x.birth49.parents||[]).includes('player'));
 if(!k)return;
 if(b0.blood27585&&b0.blood27585!==b0.parentId)k.blood27585=b0.blood27585;
 if(b0.fa27585==='money'){
  const E=person85(b0.parentId);
  if(E&&(k.age??0)<18){
   s.div27581??={c:{}};
   let I=0;try{I=typeof income308==='function'?fin85(income308(E).I):0;}catch(e){}
   const w0=typeof idxW27581==='function'?idxW27581(E.country):1;
   const c=s.div27581.c[E.id];
   if(c){if(!c.kids.includes(k.id))c.kids.push(k.id);}
   else s.div27581.c[E.id]={t:t85(),st:'done',kids:[k.id],n:0,w:'player',how:'deal',done:t85(),inc0:I,cc:E.country,w0,side27585:1};
  }
 }
}

// ---------- 9. Ребёнок из прошлого ----------
function pastMonth85(){
 const st=st85(),t=t85();
 if(s.gender==='f')return;
 for(const e of st.past){
  if(e.st!=='wait'||t<e.at)continue;
  const mom=person85(e.mother);
  if(!mom){e.st='gone';continue;}
  const age=Math.max(0,Math.floor((t-e.born)/12));
  const k=calm27585('past|'+e.mother+'|'+e.t,()=>{const x=person('Знакомство',age,e.g,mom.country);try{enrichPerson(x);}catch(err){}return x;});
  k.role='Знакомство';k.age=age;k.country=mom.country;k.city18=mom.city18||k.city18;
  if(mom.surname)k.surname=mom.surname;
  k.parentId=mom.id;k.birth49={method:'birth',parents:[mom.id]};k.bio27=k.bio27||{};k.bio27.parents=[mom.id];
  k.blood27585='player';k.side27585={mom:mom.id,t,past:1};
  s.people.push(k);
  e.st='shown';e.cid=k.id;
  const kind=age>=18?'adult':mom.alive!==false&&(age<13||h85('pk|'+e.mother+'|'+e.t)<.5)?'mom':'teen';
  const T=TX85.past[kind];
  const Q=tx85(T.q,{N:k,K:mom,A:typeof years==='function'?years(age):age+' лет'});
  rec85(TX85.past.rec.letter,{N:k,Q},'Семья',true);
  s.pending.push({type:'past27585',id:k.id,kind,t,Q,mom:mom.id});
 }
}
function pastMenu85(q,k){
 const T=TX85.past,mom=person85(q.mom),minor=(k.age??0)<18,key=k.id+'|'+q.t,am=alimHint85(),fee=testFee85(pat85(k.country).priv==='ban');
 const title=tx85(T[q.kind]?.title||T.teen.title,{N:k,K:mom});
 const meet=()=>{
  recognize85(k,minor?mom:null);
  rel85(k,{affection:10,trust:5});
  rec85(T.rec.meet,{N:k,Q:tx85(pick85(T.meet,'pm|'+key),{N:k})},'Семья',true);
  const P=partner85();
  if(P&&!open85(P)){
   const f=mom&&st85r().fl.find(x=>x.id===mom.id&&x.pid===P.id&&!x.kn);
   if(f){reveal85(P,'child',[mom.id]);openNext85();}
   else{rel85(P,{strain:5});rec85(T.rec.partner,{P,Q:tx85(pick85(T.partner.before,'pp|'+key),{N:P})});}
  }
  save();
 };
 return show(title,q.Q,wrapQ85(q,[
  {label:minor?T.btn.meetMinor:T.btn.meet,hint:minor?tx85(T.btn.meetMinorHint,{M:money85(am)}):T.btn.meetHint,fn:meet},
  {label:T.btn.test,disabled:fin85(s.cash)<fee,why:fin85(s.cash)<fee?TX85.why.money:undefined,hint:tx85(T.btn.testHint,{M:money85(fee),Z:months85(C27585.test.months)}),fn:()=>{
   if(!spend231(fee,'test27585'))return;
   st85().test.push({cid:k.id,mom:q.mom,t:t85(),due:t85()+C27585.test.months,mode:'priv',past:1});
   rec85(TX85.test.rec.start,{N:k,T:until85(t85()+C27585.test.months+1)},'Семья',false);save();
  }},
  {label:T.btn.silent,hint:T.btn.silentHint,fn:()=>{rec85(T.rec.silent,{N:k},'Семья',false);save();}}
 ]));
}

// ---------- 10. Тест на отцовство ----------
function testWhy85(k){
 const W=TX85.test.why;
 if(k.test27585)return W.done;
 const run=st85r().test.find(x=>x.cid===k.id&&!x.done);
 if(run)return tx85(W.going,{T:until85(run.due+1)});
 return '';
}
function testMenu85(cid){
 const k=person85(cid);if(!k||s.dead)return;
 const T=TX85.test,mom=person85(k.parentId)||person85((k.birth49?.parents||[]).find(x=>x!=='player')),law=pat85();
 const fp=testFee85(false),fc=testFee85(true),why=testWhy85(k),key=k.id+'|'+t85();
 const lines=[tx85(T.cost,{M:money85(law.priv==='ban'?fc:fp),Z:months85(law.priv==='ban'?C27585.test.courtMonths:C27585.test.months)}),tx85(T.law[law.priv]||T.law.ok,{IN:in85()}),tx85(T.law.court,{M:money85(fc),Z:months85(C27585.test.courtMonths)})];
 const go=(mode,fee,months,secret)=>{
  if(fin85(s.cash)<fee)return toast(TX85.why.money);
  if(!spend231(fee,'test27585'))return;
  st85().test.push({cid:k.id,mom:mom?.id||null,t:t85(),due:t85()+months,mode,secret:secret?1:0});
  rec85(T.rec.start,{N:k,T:until85(t85()+months+1)},'Семья',false);save();
 };
 const cons=r485(cl85(C27585.test.consent+((mom?.inner?.trust??50)-50)/200,.05,.95));
 const opts=[];
 if(law.priv==='ok'){
  opts.push({label:T.btn.go,disabled:!!why||fin85(s.cash)<fp,why:why||(fin85(s.cash)<fp?T.why.money:undefined),fn:()=>go('priv',fp,C27585.test.months,false)});
  if(mom&&partner85()?.id===mom.id)opts.push({label:T.btn.secret,hint:tx85(T.btn.secretHint,{K:mom}),disabled:!!why,why:why||undefined,fn:()=>go('priv',fp,C27585.test.months,true)});
 }else if(law.priv==='consent'&&mom){
  opts.push({label:tx85(T.btn.consent,{K:mom}),disabled:!!why||fin85(s.cash)<fp,why:why||(fin85(s.cash)<fp?T.why.money:undefined),hint:tx85(T.btn.consentHint,{Y:String(Math.round(cons*100))}),fn:()=>{
   if(h85('tc|'+key)<cons){ok85(tx85(T.title,{N:k}),tx85(pick85(T.consentAns.yes,'tcy|'+key),{N:mom}));go('priv',fp,C27585.test.months,false);}
   else{rel85(mom,{strain:5});ok85(tx85(T.title,{N:k}),tx85(pick85(T.consentAns.no,'tcn|'+key),{N:mom}));}
  }});
 }
 opts.push({label:T.btn.court,disabled:!!why||fin85(s.cash)<fc,why:why||(fin85(s.cash)<fc?T.why.money:undefined),fn:()=>go('court',fc,C27585.test.courtMonths,false)});
 opts.push({label:T.btn.no,fn:()=>{}});
 show(tx85(T.title,{N:k}),lines.join('\n'),opts);
}
function testMonth85(){
 const st=st85(),t=t85();
 for(const x of st.test){
  if(x.done||t<x.due)continue;
  x.done=t;
  const k=person85(x.cid);if(!k)continue;
  k.test27585=t;
  const yes=!k.blood27585||k.blood27585==='player';
  x.yes=yes?1:0;
  rec85(TX85.test.rec.done,{N:k,R:yes?TX85.test.rec.yes:TX85.test.rec.no},'Семья',true);
  const mom=person85(x.mom);
  if(x.secret&&mom&&h85('ts|'+x.cid+'|'+x.t)<C27585.test.secretSeen){rel85(mom,{trust:-10,strain:6});rec85(TX85.test.rec.secret,{K:mom,Q:tx85(pick85(TX85.test.react.secret,'tsq|'+x.cid),{})});}
  else if(!x.secret&&yes&&mom&&partner85()?.id===mom.id){rel85(mom,{strain:8});rec85(TX85.test.rec.insult,{K:mom,Q:tx85(pick85(TX85.test.react.insult,'tiq|'+x.cid),{})});}
  if(yes&&(x.kb||x.past)&&mom)recognize85(k,(k.age??0)<18?mom:null);
  s.pending.push({type:'test27585',id:k.id,tid:x.t,yes:yes?1:0,mom:x.mom});
 }
 st.test=st.test.filter(x=>!x.done||t-x.done<24);
}
function testResult85(q,k){
 const T=TX85.test,mom=person85(q.mom);
 if(q.yes)return show(tx85(T.result.title,{N:k}),T.result.yes,wrapQ85(q,[{label:T.no.ok,fn:()=>{}}]));
 const lives=typeof with27581==='function'?with27581(k):null;
 const own=(k.birth49?.parents||[]).includes('player');
 const fc=testFee85(true);
 const opts=[];
 if(own){
  opts.push({label:tx85(T.no.stay,{N:k}),hint:T.no.stayHint,fn:()=>{rec85(T.rec.stay,{N:k},'Семья');save();}});
  if(mom)opts.push({label:tx85(T.no.talk,{K:mom}),hint:T.no.talkHint,fn:()=>{
   if(partner85()?.id===mom.id&&mom.aff27585&&mom.aff27585.known!==2){heard85(mom,'test');save();openNext85();}
   else{rel85(mom,{trust:-10,strain:10});save();}
  }});
  const why=lives?'':T.no.contestWhy.home;
  opts.push({label:T.no.contest,disabled:!!why,why:why||undefined,hint:why||tx85(T.no.contestHint,{M:money85(fc)}),fn:()=>{
   s.cash=fin85(s.cash)-Math.min(fc,Math.max(0,fin85(s.cash)));
   for(const f of ['birth49','bio27'])if(k[f]?.parents)k[f].parents=k[f].parents.filter(x=>x!=='player');
   k.role='Знакомство';
   const c=s.div27581?.c?.[lives?.id];if(c){c.kids=c.kids.filter(x=>x!==k.id);if(!c.kids.length)c.st='over';}
   rec85(T.rec.contest,{N:k},'Семья',true);save();
  }});
 }else opts.push({label:T.no.ok,fn:()=>{}});
 return show(tx85(T.result.title,{N:k}),T.result.no,wrapQ85(q,opts));
}

// ---------- Миграция старых сохранений (первым месяцем) ----------
function migrate85(){
 const st=st85();if(st.mig)return;
 st.mig=1;
 const f=s.familyLife,P=partner85(),t=t85();
 if(f?.affair){
  const a=f.affair;
  if(P&&a.partnerId===P.id&&person85(a.otherId))st.fl.push({id:a.otherId,t:Math.max(0,(a.due??t)-3),k:'old',pid:P.id,n:1});
  f.affair=null;
 }
 if(Array.isArray(f?.sideDiscoveries63)){
  // «Раскрыть через 3 месяца» (тайные отношения) — в подозрение; записи со сроком сейчас (сцена 277.2) разберёт discoveries85.
  if(P&&f.sideDiscoveries63.some(x=>x.partnerId===P.id&&x.due>t))P.sus27585={v:15};
  // Старые «через 3 месяца» от начала тайных отношений, чей срок как раз наступил, — не раскрытие (их заменило подозрение).
  f.sideDiscoveries63=f.sideDiscoveries63.filter(x=>{
   if(!x||x.due>t)return false;
   let l=null;try{l=savedSideRelationships63(f).find(y=>y.partnerId===x.partnerId&&y.otherId===x.otherId);}catch(e){}
   return !(l&&Number.isFinite(l.startedTick)&&l.startedTick+3===x.due);
  });
 }
 let list=[];try{list=savedSideRelationships63(f);}catch(e){}
 const keep=[];
 for(const l of list){
  const q=person85(l.otherId);
  if(!q||q.alive===false)continue;
  if(P&&P.id===q.id)continue;              // стал партнёром — тайны нет (P1-3)
  if(!P||l.partnerId!==P.id)continue;      // пара, от которой скрывали, кончилась — тихо
  if(l.discovered)l.k27585=1;
  keep.push(l);
 }
 try{saveSideRelationships63(keep);}catch(e){}
 // P1-2: партнёр давно знает, а связь идёт — отложенный разговор с ультиматумом.
 if(P&&keep.some(l=>l.k27585)){
  P.know27585={t,how:'old',ids:keep.filter(l=>l.k27585).map(l=>l.otherId),n:1,react:'ult'};
  rec85(TX85.reveal.rec.delayed,{N:P});
  makeUlt85(P,'affair',{k:keep.find(l=>l.k27585).otherId,from:'partner'});
 }
}

// ---------- Месяц ----------
function susMonth85(P){
 if(open85(P)){if(P.sus27585)P.sus27585.v=0;return;}
 const S=C27585.sus,t=t85(),v0=susOf85(P);
 const items=secrets85(P);
 if(!items.length){
  if(v0.v)P.sus27585={...v0,v:Math.max(0,fin85(v0.v)-S.decay)};
  // Ревнивый без повода.
  if(hasT85(P,'trait-15')&&t-(v0.f??-999)>=S.falseJ.gap&&!s.pending.some(q=>q.type==='sus27585')
   &&h85('fj|'+P.id+'|'+t)<S.falseJ.chance*(typeof freq277==='function'?freq277('secrets85'):1)){
   P.sus27585={...susOf85(P),f:t};s.pending.push({type:'sus27585',id:P.id,t,fake:1});
  }
  return;
 }
 for(const x of items){
  const q=person85(x.id);if(!q)continue;
  if(x.k==='link'){
   const g=circle85(q,P)?S.gossip.circle:S.gossip.base;
   if(h85('gos|'+P.id+'|'+q.id+'|'+t)<g)return reveal85(P,'gossip');
   const lt=tadd85(q,C27585.traits.loose)>0?S.loverTell.loose:S.loverTell.base;
   if(h85('lt|'+P.id+'|'+q.id+'|'+t)<lt)return reveal85(P,'lover',[q.id]);
  }
 }
 const v=cl85(fin85(v0.v)+vis85(P)-(vis85(P)>0?0:S.decay),0,130);
 P.sus27585={...v0,v:r485(v)};
 if(v>=S.full)return reveal85(P,h85('how|'+P.id+'|'+t)<.3?'phone':'noticed');
 if(v>=S.ask&&t-(v0.a??-999)>=S.askGap&&!s.pending.some(q=>q.type==='sus27585'&&q.id===P.id)){
  P.sus27585.a=t;s.pending.push({type:'sus27585',id:P.id,t});
 }
}
function blockMonth85(P){
 if(!block85(P))return;
 const H=C27585.hit;
 if(P.inner&&(P.inner.strain??0)<H.block)P.inner.strain=H.block;
 const K=P.know27585,t=t85();
 const active=links85(P).filter(l=>l.k27585);
 if(!active.length)return;
 // Обещали закончить — а связь идёт: заметит.
 if(K.promise!=null&&t-K.promise>=1&&h85('pr|'+P.id+'|'+t)<.35){
  K.promise=null;
  rec85(TX85.reveal.rec.promiseBroken,{N:P});
  if(h85('prl|'+P.id+'|'+t)<C27585.ult.leave.bluff){leave85(P,'affair85','');return;}
 }
 if(K.promise==null&&!ultOpen85(P)&&!K.ult){K.ult=t;makeUlt85(P,'affair',{k:active[0].otherId});}
}
function grudge85(P){
 const g=P.grudge27585;if(!g)return;
 if(t85()>=g.until){delete P.grudge27585;return;}
 if(P.inner&&(P.inner.strain??0)<g.floor)P.inner.strain=g.floor;
}
function openMonth85(P){
 if(!open85(P))return;
 const O=C27585.open,t=t85();
 if(t%12!==(P.pact27585?.t??0)%12)return;
 if(hasT85(P,'trait-15')&&h85('oj|'+P.id+'|'+t)<O.jealYear){rel85(P,{strain:3},'jealous');rec85(TX85.pact.rec.openJealous,{N:P},'Отношения',false);}
 else if(h85('ot|'+P.id+'|'+t)<O.theirsYear)rec85(TX85.pact.rec.openTheirs,{N:P},'Отношения',false);
}
function sideMonthPreg85(){
 const P=partner85();
 let list=[];try{list=activeSideRelationships63();}catch(e){}
 for(const l of list){const q=person85(l.otherId);if(q&&q.alive&&q.gender!==s.gender&&q.country===s.country)pregRoll85(q,'side');}
}
// Запись «раскрыть» со сроком (сцена ревнивого партнёра 277.2 кладёт её в sideDiscoveries63) — раскрытие сейчас;
// записи «через 3 месяца» от acceptSideRelationship63 больше не нужны.
function discoveries85(){
 const f=s.familyLife,L=f?.sideDiscoveries63;if(!Array.isArray(L)||!L.length)return;
 f.sideDiscoveries63=[];
 const t=t85(),P=partner85(),ids=[];
 for(const x of L)if(x&&x.due<=t&&P&&x.partnerId===P.id&&x.otherId)ids.push(x.otherId);
 if(!ids.length)return;
 const r=reveal85(P,'caught',ids);
 if(!r)rel85(P,{strain:2,trust:2}); // раскрывать нечего (связь уже известна или кончилась) — как обещает кнопка сцены
}
// Ребёнок, живший у мамы вне дела 275.81 (side27585.own), — мама умерла: переезжает к вам.
function ownKids85(){
 for(const k of s.people||[]){
  if(!k||k.alive===false||!k.side27585?.own)continue;
  const M=person85(k.side27585.mom);
  if(M&&M.alive!==false)continue;
  k.side27585.own=0;k.country=s.country;k.city18=typeof residenceCity==='function'?residenceCity():k.city18;
  if((k.age??0)<18&&typeof T27581==='object'&&M)log(fill27581(T27581.deadTitle,M),fill27581(T27581.deadText,M),'Семья',true);
 }
}
function month85(){
 if(!s||s.dead)return;
 migrate85();
 discoveries85();
 ownKids85();
 sideClean85();
 ultCheck85();
 kbMonth85();testMonth85();pastMonth85();therapyMonth85();
 if(st85().think&&t85()>=st85().think.until)st85().think=null;
 if(s.age<18)return;
 const P=partner85();
 sideMonthPreg85();
 if(P){
  susMonth85(P);
  if(P.role==='Партнер'&&P.alive){blockMonth85(P);grudge85(P);cheatMonth85(P);loverMonth85(P);ultMonth85(P);openMonth85(P);}
 }
 // Связь партнёра, который перестал быть партнёром, больше никого не держит.
 for(const q of s.people||[])if(q&&q.aff27585&&q.role!=='Партнер'&&q.aff27585.known!==2)delete q.aff27585;
}
if(B27585.autonomousMonth)autonomousMonth=function(...a){
 const b0=s?.familyLife?.birth||null,n0=s?.people?.length||0;
 const out=B27585.autonomousMonth.apply(this,a);
 try{birthMark85(b0,n0);}catch(e){console.error(e);}
 try{month85();}catch(e){console.error(e);}
 return out;
};

// ---------- P1-2: пока известная связь продолжается ----------
if(B27585.initiativeWhy68)initiativeWhy68=function(p,kind,...a){
 const w=B27585.initiativeWhy68.call(this,p,kind,...a);
 if(w||!['children','marry','cohabit'].includes(kind))return w;
 try{if(block85(p))return TX85.why.block;}catch(e){}
 return w;
};
if(B27585.queueOnce)queueOnce=function(event,...rest){
 try{if(event?.type==='npcChildren'&&block85(partner85()))return;}catch(e){}
 return B27585.queueOnce.call(this,event,...rest);
};

// ---------- Карточки и меню ----------
function btn85(label,hint,call,k){
 return '<button class="secret27585" data-k27585="'+k+'" onclick="'+call+'"><strong>'+esc(label)+'</strong>'+(hint?'<small>'+esc(hint)+'</small>':'')+'</button>';
}
if(B27585.personDetail)personDetail=function(id,...a){
 const out=B27585.personDetail.call(this,id,...a);
 try{
  const p=living(id),m=$('#modal');
  if(p&&m&&s.age>=18&&!s.dead){
   if(partner85()?.id===p.id)m.innerHTML+=btn85(tx85(TX85.pact.title,{N:p}),tx85(TX85.pact.now[pact85(p)],{N:p}),"pactMenu85('"+esc(id)+"')",'pact');
   if(s.gender!=='f'&&(p.birth49?.parents||[]).includes('player')&&p.birth49?.method!=='adoption'&&!p.adopted49&&!p.test27585&&!m.querySelector('[data-k27585="test"]'))m.innerHTML+=btn85(tx85(TX85.test.title,{N:p}),'',"testMenu85('"+esc(id)+"')",'test');
  }
 }catch(e){console.error(e);}
 return out;
};
if(B27585.childOverview55)childOverview55=function(id,...a){
 const out=B27585.childOverview55.call(this,id,...a);
 try{
  const p=person85(id),m=$('#modal');
  if(p&&m&&s.age>=18&&!s.dead&&s.gender!=='f'&&(p.birth49?.parents||[]).includes('player')&&p.birth49?.method!=='adoption'&&!p.adopted49&&!p.test27585&&!m.querySelector('[data-k27585="test"]'))
   m.innerHTML+=btn85(tx85(TX85.test.title,{N:p}),'',"testMenu85('"+esc(id)+"')",'test');
 }catch(e){console.error(e);}
 return out;
};
function withShow85(match,edit,fn){
 const old=show;let done=false;
 show=function(title,text,opts,...r){
  if(!done&&match(String(title||''))){done=true;try{const x=edit(String(title||''),text,opts||[]);if(x){text=x.text;opts=x.opts;}}catch(e){console.error(e);}}
  return old.call(this,title,text,opts,...r);
 };
 try{return fn();}finally{show=old;}
}
if(B27585.sideRelationshipMenu63)sideRelationshipMenu63=function(id,...a){
 const l=sideRelationship63(id),L=living(id),P=partner85();
 if(!l||!L||!P||l.partnerId!==P.id)return B27585.sideRelationshipMenu63.call(this,id,...a);
 const M=TX85.side.menu;
 return withShow85(t=>/^Отдельные отношения · /.test(t),(t,text,opts)=>{
  const lines=[open85(P)?tx85(M.open,{P}):tx85(M.vis,{V:TX85.casual.vis[visWord85(P)]}),
   tx85(l.told27585===false?M.hidden:M.told,{N:L}),l.k27585?tx85(M.known,{P}):''].filter(Boolean);
  const pr=C27585.lover.stay;
  const add=[];
  if(!l.k27585&&!open85(P))add.push({label:tx85(M.confess,{P}),hint:M.confessHint,fn:()=>{const r=reveal85(P,'confess');save();if(r&&!r.left)openNext85();}});
  add.push({label:tx85(M.together,{N:L}),hint:tx85(M.togetherHint,{P}),fn:()=>choose85(P,L)});
  if(l.told27585===false)add.push({label:M.tell,hint:tx85(M.tellHint,{N:L,Y:String(Math.round((1-pr)*100))}),fn:()=>{
   const key=L.id+'|'+t85();l.told27585=true;
   if(h85('tell|'+key)<pr){const Q=tx85(pick85(TX85.side.tellAns.stay,'ts|'+key),{N:L});rec85(TX85.side.rec.told,{N:L,Q});}
   else{const Q=tx85(pick85(TX85.side.tellAns.go,'tg|'+key),{N:L});endLinks85([L.id]);rec85(TX85.side.rec.endTheirs,{N:L,Q});}
   save();
  }});
  const i=opts.findIndex(o=>o&&/^Закончить/.test(o.label||''));
  return {text:(text||'')+'\n'+lines.join(' '),opts:i>=0?[...opts.slice(0,i),...add,...opts.slice(i)]:[...opts,...add]};
 },()=>B27585.sideRelationshipMenu63.call(this,id,...a));
};
// «Тайные отношения · Имя»: второй вариант — не говорить о партнёре (шанс 316 без поправки «у вас есть партнёр»).
function askHide85(id,partnerId){
 const p=living(id);if(!p||s.dead||partner85()?.id!==partnerId)return false;
 let yes=.4;try{yes=pairOdds316(p).yes;}catch(e){}
 const t=t85(),n=(p.rom27584?.side?.n||0)+(p.rom316?.pair?.n||0),r=h85('hide|'+p.id+'|'+t+'|'+n);
 if(r<yes){
  const ok=acceptSideRelationship63(id,partnerId);
  const l=sideRelationship63(id);if(l){l.told27585=false;}
  if(ok)rec85(TX85.side.rec.startHidden,{N:p});
  return ok;
 }
 (p.rom27584??={}).side={ans:'no',t,until:t+(typeof cfg27584==='object'?cfg27584.side.pause:12),n:n+1,pr:yes};
 const q=typeof T27584==='object'?tx85(pick85(T27584.sideNo,'hn|'+p.id+'|'+t),{N:p}):'';
 try{if(typeof rec27584==='function')rec27584('sideNo',p,q,t+cfg27584.side.pause);}catch(e){}
 save();try{if(typeof answer316==='function')answer316(p,q);}catch(e){}
 return true;
}
if(B27585.proposeSideRelationship63)proposeSideRelationship63=function(id,...a){
 const p=living(id),P=partner85();
 if(!p||!P||typeof pairOdds316!=='function')return B27585.proposeSideRelationship63.call(this,id,...a);
 return withShow85(t=>/^Тайные отношения · /.test(t),(t,text,opts)=>{
  let y=.4,w=.35;try{const o=pairOdds316(p);y=o.yes;w=o.wait??.35;}catch(e){}
  const add={label:TX85.side.btnHide,hint:tx85(TX85.side.hintHide,{N:p})+' · '+tx85(TX85.pact.hint.open,split85(y,0)).replace(/ · «давай подумаем» — 0%/,''),fn:()=>askHide85(id,P.id)};
  const i=opts.findIndex(o=>o&&o.label==='Начать тайные отношения');
  return {text,opts:i>=0?[...opts.slice(0,i+1),add,...opts.slice(i+1)]:[...opts,add]};
 },()=>B27585.proposeSideRelationship63.call(this,id,...a));
};
if(B27585.casualMenu)casualMenu=function(...a){
 const P=partner85();
 return withShow85(t=>t==='Связь на стороне'||t==='Близость без отношений',(t,text,opts)=>{
  const T=TX85.casual;
  const intro=!P?T.introSingle:open85(P)?tx85(T.introOpen,{P}):T.introPartner;
  return {text:intro,opts:opts.map(o=>{
   if(!P||open85(P)||!o||o.disabled||typeof o.label!=='string')return o;
   const q=(s.people||[]).find(x=>x&&x.alive&&x.name===o.label);if(!q)return o;
   const why=[];if(P.cohabit)why.push(T.visWhy.home);if(circle85(q,P))why.push(tx85(T.visWhy.circle,{K:q,P}));if(tadd85(q,C27585.traits.loose)>0)why.push(tx85(T.visWhy.loose,{K:q}));
   const lvl=why.length>=2?'high':why.length?'mid':'low';
   return {...o,hint:tx85(T.visLine,{V:T.vis[lvl]})+(why.length?' · '+why.join(', '):'')};
  })};
 },()=>B27585.casualMenu.apply(this,a));
};
// Настройки: «Тайное у партнёра · как в жизни / реже / нет».
function modeMenu85(){
 const M=TX85.mode,m=st85r().mode||'life';
 show(M.title,M.text,['life','rare','off'].map(k=>({label:(m===k?'✓ ':'')+M[k],fn:()=>{st85().mode=k;save();setTimeout(settings277,0);}})));
}
if(B27585.settings277)settings277=function(...a){
 return withShow85(t=>t==='Настройки',(t,text,opts)=>{
  if(!s)return null;
  const i=opts.findIndex(o=>o?.label==='Закрыть'),o={label:TX85.mode.label+' · '+TX85.mode[st85r().mode||'life'].toLowerCase(),fn:()=>setTimeout(modeMenu85,0)};
  return {text,opts:i>=0?[...opts.slice(0,i),o,...opts.slice(i)]:[...opts,o]};
 },()=>B27585.settings277.apply(this,a));
};

// ---------- «Ожидают ответа»: ультиматум и «что дальше» ----------
function items85(){
 if(!s||s.dead||s.age<18)return [];
 const out=[],t=t85(),st=st85r();
 for(const u of st.ult){
  if(!['open','yes','bluff'].includes(u.st)||t>=u.until)continue;
  const P=person85(u.pid);if(!P||P.alive===false)continue;
  if(s.pending.some(q=>q.type==='ult27585'&&q.uid===u.id))continue;
  const it={ref:{kind:'ult27585',id:u.id},q:{person:P.id,kind:'ult27585',status:'offered'},title:tx85(TX85.ult.item[0],{N:P}),note:tx85(TX85.ult.item[1],{S:ultNeed85(u),T:until85(u.until)}),expires:u.until};
  if(typeof snoozed270==='function'&&snoozed270(it.ref,it.q))continue;
  out.push(it);
 }
 const th=st.think;
 if(th&&t<th.until){
  const P=person85(th.pid);
  if(P&&P.alive!==false&&partner85()?.id===P.id){
   const it={ref:{kind:'think27585',id:P.id},q:{person:P.id,kind:'think27585',status:'offered'},title:tx85(TX85.think.item[0],{N:P}),note:tx85(TX85.think.item[1],{T:until85(th.until)}),expires:th.until};
   if(!(typeof snoozed270==='function'&&snoozed270(it.ref,it.q)))out.push(it);
  }
 }
 return out;
}
if(B27585.decisionItems24)decisionItems24=function(...a){
 const list=B27585.decisionItems24.apply(this,a);
 try{
  const add=items85();
  if(!Array.isArray(list)||!add.length)return list;
  const i=list.findIndex(x=>x?.ref?.kind==='thought2771');
  return i>=0?[...list.slice(0,i),...add,...list.slice(i)]:[...list,...add];
 }catch(e){console.error(e);return list;}
};
const kinds85=['ult27585','think27585'];
if(B27585.decisionRecord24)decisionRecord24=function(ref,...a){return kinds85.includes(ref?.kind)?{person:ref.id,kind:ref.kind,status:'offered'}:B27585.decisionRecord24.call(this,ref,...a);};
if(B27585.decisionActive24)decisionActive24=function(ref,...a){return kinds85.includes(ref?.kind)?items85().some(i=>i.ref.kind===ref.kind&&i.ref.id===ref.id):B27585.decisionActive24.call(this,ref,...a);};
if(B27585.openDecision24)openDecision24=function(kind,id,...a){
 if(kind==='ult27585'){const u=st85r().ult.find(x=>x.id===id);return u?ultMenu85(null,u,true):undefined;}
 if(kind==='think27585'){const P=person85(id);return P?heardMenu85(null,P,true):undefined;}
 return B27585.openDecision24.call(this,kind,id,...a);
};
if(B27585.dismissKind59)dismissKind59=function(ref,...a){return kinds85.includes(ref?.kind)?(decisionActive24(ref)?'snooze':null):B27585.dismissKind59.call(this,ref,...a);};
if(B27585.topic270)topic270=function(ref,q,...a){return kinds85.includes(ref?.kind)?ref.kind+':'+ref.id:B27585.topic270.call(this,ref,q,...a);};

// ---------- Мысли 277.1 ----------
const srcs85=['sus27585','side27585','heard27585','kid27585'];
function given85(p){try{return typeof given27536==='function'?given27536(p):p?.name;}catch(e){return p?.name;}}
function nm85(p){return p?{name:given85(p),gender:p.gender}:null;}
function thoughtCands85(){
 const out=[];if(!s||s.dead||s.age<18)return out;
 const P=partner85(),T=TX85.thoughts,t=t85();
 const add=(src,key,make)=>out.push({src,key:src+':'+key,w:1,make});
 if(P){
  if(fin85(st85r().sus?.[P.id])>=30&&P.aff27585&&P.aff27585.known!==2)add('sus27585',P.id,()=>({text:tx85(pick85(T.sus,'ts|'+P.id+'|'+t),{N:nm85(P)}),pid:P.id}));
  for(const x of secrets85(P).filter(x=>x.k==='link'))add('side27585',x.id,()=>({text:tx85(pick85(T.side,'tsd|'+x.id+'|'+t),{N:nm85(person85(x.id)),P:nm85(P)}),pid:x.id,par:P.id}));
  const a=P.aff27585;if(a&&a.known===2&&t-(a.kt??t)<=12&&t-(a.kt??t)>=1)add('heard27585',P.id,()=>({text:tx85(pick85(T.heard,'th|'+P.id+'|'+t),{N:nm85(P)}),pid:P.id}));
 }
 for(const k of s.people||[]){
  if(!k||k.alive===false||!k.side27585||!(k.birth49?.parents||[]).includes('player'))continue;
  if(k.city18&&typeof residenceCity==='function'&&k.city18===residenceCity()&&k.country===s.country)continue;
  add('kid27585',k.id,()=>({text:tx85(pick85(T.kid,'tk|'+k.id+'|'+t),{N:nm85(k)}),pid:k.id}));
 }
 return out;
}
function acts85(cur){
 const B=TX85.thoughts.btn,out=[],p=person85(cur.pid);
 try{
  switch(cur.src){
   case 'sus27585':if(p)out.push({label:B.ask,fn:()=>askMenu85(p)},{label:B.phone,fn:()=>phone85(p)});break;
   case 'side27585':{const P=person85(cur.par);if(p&&P)out.push({label:tx85(B.confess,{P}),fn:()=>{const r=reveal85(P,'confess');save();if(r&&!r.left)openNext85();}},{label:tx85(B.end,{N:p}),fn:()=>{try{endSideRelationship63(p.id);}catch(e){}}});break;}
   case 'heard27585':if(p)out.push({label:tx85(B.pact,{P:p}),fn:()=>pactMenu85(p.id)});break;
   case 'kid27585':if(p&&typeof write27543==='function')out.push({label:B.write,fn:()=>write27543(p.id)});else if(p&&typeof meetingsMenu53==='function')out.push({label:B.write,fn:()=>meetingsMenu53(p.id)});break;
  }
 }catch(e){console.error(e);}
 return out;
}
function still85(cur){
 const p=person85(cur.pid),P=partner85(),t=t85();if(!p||p.alive===false||s.dead)return false;
 switch(cur.src){
  case 'sus27585':return P?.id===p.id&&!!p.aff27585&&p.aff27585.known!==2;
  case 'side27585':{const l=sideRelationship63(p.id);return !!l&&!l.k27585&&P?.id===cur.par;}
  case 'heard27585':return P?.id===p.id&&t-(p.aff27585?.kt??-99)<=12;
  case 'kid27585':return true;
 }
 return true;
}
if(B27585.candidateList2771)candidateList2771=function(...args){
 const out=B27585.candidateList2771.apply(this,args);
 try{if(Array.isArray(out))out.push(...thoughtCands85().filter(c=>{try{return acts85({...c.make(),src:c.src,key:c.key}).length>0;}catch(e){return false;}}));}catch(e){console.error(e);}
 return out;
};
if(B27585.still2771)still2771=function(cur,...a){
 if(!srcs85.includes(cur?.src))return B27585.still2771.call(this,cur,...a);
 try{return still85(cur);}catch(e){return true;}
};
if(B27585.acts2771)acts2771=function(cur,...a){
 if(!srcs85.includes(cur?.src))return B27585.acts2771.call(this,cur,...a);
 return acts85(cur);
};

// ---------- Продолжение 274: тайны прежнего героя новому не переходят ----------
if(B27585.transformLife274)transformLife274=function(F,O,...rest){
 const out=B27585.transformLife274.call(this,F,O,...rest);
 try{
  if(F&&F!==O){
   const mode=O?.secret27585?.mode;
   delete F.secret27585;
   if(mode&&mode!=='life')F.secret27585={mode}; // настройка «Тайное у партнёра» переходит, как темп
   for(const p of F.people||[])if(p)for(const k of ['know27585','sus27585','aff27585','pact27585','grudge27585','ult27585','open27585','weak27585'])if(p[k]!=null)delete p[k];
  }
 }catch(e){console.error(e);}
 return out;
};

// ---------- По проверке ----------
// Непризнанный ребёнок (из прошлого, до теста) — не романтический кандидат.
if(B27585.compatible)compatible=function(p,...a){if(p?.blood27585==='player'||p?.side27585&&p.side27585.mom)return false;return B27585.compatible.call(this,p,...a);};
if(B27585.romanceEligible18)romanceEligible18=function(p,...a){if(p?.blood27585==='player'||p?.side27585&&p.side27585.mom)return false;return B27585.romanceEligible18.call(this,p,...a);};
// Тайные отношения: прежняя запись «раскрыть через 3 месяца» не ставится.
if(B27585.acceptSideRelationship63)acceptSideRelationship63=function(id,partnerId,...a){
 const out=B27585.acceptSideRelationship63.call(this,id,partnerId,...a);
 try{const f=s.familyLife;if(Array.isArray(f?.sideDiscoveries63))f.sideDiscoveries63=f.sideDiscoveries63.filter(x=>!(x.partnerId===partnerId&&x.otherId===id&&x.due>t85()));}catch(e){}
 return out;
};
// Новорождённый, которому не нашлось места в деле 275.81 мамы, живёт у мамы.
if(B27585.with27581)with27581=function(p,...a){
 const w=B27585.with27581.call(this,p,...a);
 if(w||!p?.side27585?.own||(p.age??0)>=18)return w;
 const M=person85(p.side27585.mom);
 if(!M||M.alive===false||partner85()?.id===M.id)return w;
 return M;
};
