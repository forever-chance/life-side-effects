'use strict';
// 554 «Творчество — тоже работа». Жалоба владелицы: «портфолио тоже может быть работой, а не навязывать, что надо найти
// что-то ещё, когда я по кастингам хожу».
//  1. creative554(t) — герой живёт творческой карьерой (только чтение): творческий заказ или проект в работе (47, 327, 328),
//     заявки на кастинги, пробы и заказы за cfg554.apps мес., оплаченная работа портфолио за cfg554.paid мес. (или регулярные
//     гонорары irrWork299), агент 328 в своей стране, фоновые кастинги, своё медиа 510, альбом 509, книга 326 при имени.
//  2. Кто считал героя «без работы», при творческой карьере — не считает: автопоиск 305 (первая работа, после потери работы,
//     после переезда), свой план 385 «поиск работы», тяжёлый период «без работы» 277.1, «без дела» 325, перерыв 299/337
//     (gapMonths299 — 0, как у своего дела и гонораров), профиль «Профессия» 415 и строка «Трудовой истории». Деньги, пособие
//     283 и стаж — прежние.
//  3. Давление семьи — окно 497 вида 'art' («это не работа»): мама, папа или партнёр, раз в год-полтора, строгий родитель 289
//     чаще, спокойный и равнодушный реже. «Объяснить · поймёт — N%» (chanceOpt436), «Пообещать найти подработку» (фоновый
//     поиск, как прежде), «Это моё дело».
//  4. Кастинг в полный метр в подборке «Заказы и кастинги» (makeFull327 — этапы, аванс, гонорар fee327 со всеми обёртками),
//     у актёра без имени — шанс = пробы probeOdds327.
//  5. Фоновые кастинги (как фоновый поиск 299): раз в cycle мес. сами подают заявку прежним applyCreative47 (тот же бросок).
//  6. Агент 328 сам приносит кастинги пунктом «Ожидают ответа»; в окне агента — что он сделал за полгода; шанс с агентом
//     и без в карточке кастинга; множитель агента чуть выше.
// Под navigator.webdriver без window.__art554On — всё выключено. Отрисовка не пишет в s, Math.random не тратится.
const B554={};
for(const k of ['autonomousMonth','idleNow305','lostCheck305','movedCheck305','job385','mode325','track2771','gapMonths299',
 'occ415','workHistory415','searchBlock2732','openWin497','creativeMarket47','creativeCheck47','castMul328','offerMenu47',
 'agentMenu328','decisionItems24','decisionRecord24','decisionActive24','openDecision24','dismissKind59','topic270'])
 B554[k]=typeof window[k]==='function'?window[k]:null;
const C554=cfg554;

function on554(){try{if(navigator.webdriver)return !!window.__art554On;}catch(e){}return true;}
function h554(k){return typeof h2752==='function'?h2752('554|'+k):.5;}
function fin554(v,d=0){v=Number(v);return Number.isFinite(v)?v:d;}
function now554(){return fin554(s?.clock?.ticks);}
function fill554(t,o={},g){
 let x=String(t||'').replace(/\{([A-Z])\}/g,(_,k)=>o[k]!==undefined?o[k]:'');
 x=x.replace(/\[([^\[\]|]*)\|([^\[\]|]*)\]/g,(_,a,b)=>s?.gender==='f'?b:a);
 return x.replace(/\{([^{}|]*)\|([^{}|]*)\}/g,(_,a,b)=>g==='f'?b:a);
}
function qt554(t){return typeof qt2752==='function'?qt2752(t):'«'+String(t??'')+'»';}
function pc554(p){return Math.round(Math.max(0,Math.min(1,fin554(p)))*100)+'%';}
function money554(v){try{return money(v);}catch(e){return String(Math.round(fin554(v)));}}
function st554(){return s.art554??={v:554,fam:{next:0,n:0},bg:{on:false,track:'all',lvl:0,full:false,last:-99},ag:{},seen:[]};}
function rd554(){return s?.art554||null;}
function own554(fn){
 const on=typeof ctx277!=='undefined'&&Array.isArray(ctx277);
 if(on)ctx277.push('art554');
 try{return fn();}finally{if(on){const i=ctx277.lastIndexOf('art554');if(i>=0)ctx277.splice(i,1);}}
}
function rec554(title,text){own554(()=>log(title,text,'Работа'));}
try{if(typeof recordRules277!=='undefined'&&Array.isArray(recordRules277))recordRules277.unshift(['answer',{fn:'art554'}]);}catch(e){}
function stageTr554(t){return ['theatre','cinema','music'].includes(t);}
function x47_554(){return s?.creative47||null;}
function home554(){try{if(typeof heroAway416==='function'&&heroAway416(now554()))return false;}catch(e){}try{if(s.illness||typeof sickNow92==='function'&&sickNow92())return false;}catch(e){}return true;}

// ---------- 1. Творческая карьера (только чтение) ----------
function creative554(t){
 if(!s||s.dead||!on554()||fin554(s.age)<16)return null;
 const T=Number.isFinite(t)?t:now554(),x=x47_554(),acts=new Set(),tr={};
 const add=(a,track,w=1)=>{acts.add(a);if(track)tr[track]=(tr[track]||0)+w;};
 for(const q of s.clock?.tasks||[])if(q&&q.kind==='creativeWork47'&&!['completed','cancelled'].includes(q.state))add('work',q.track,3);
 if(x){
  for(const a of x.applications||[]){
   const o=a?.offer;if(!o||!Number.isFinite(+a.tick))continue;
   if(T-a.tick<=C554.apps&&a.tick<=T)add(o.kind==='casting'||o.v327||stageTr554(o.track)?'casting':'paid',o.track,2);
  }
  for(const w of x.works||[])if(w&&w.kind==='paid'&&Number.isFinite(+w.tick)&&T-w.tick<=C554.paid&&w.tick<=T)add('paid',w.track,2);
 }
 try{if(typeof irrWork299==='function'&&irrWork299())acts.add('paid');}catch(e){}
 if(agHere554())add('agent',null);
 if(rd554()?.bg?.on)add('bg',null);
 try{const m=s.media510?.cur;if(m&&m.st==='on')add('media','journalism');}catch(e){}
 try{const al=s.album509?.cur;if(al&&['work','ready','rec'].includes(al.st))add('album','music',2);}catch(e){}
 try{
  const lit=fin554(s.reputation262?.literature?.value,1);
  if(lit>=C554.bookRep&&(s.creative27?.projects||[]).some(p=>p&&p.status==='active'))add('book','literature',2);
 }catch(e){}
 if(!acts.size)return null;
 const track=Object.entries(tr).sort((a,b)=>b[1]-a[1])[0]?.[0]||(acts.has('media')?'journalism':'theatre');
 return {acts:[...acts],track};
}
window.creative554=creative554;
function artNow554(){return !s?.job&&!!creative554();}
function role554(c){
 const R=T554.roles;let r=R[c.track];
 if(c.track==='cinema'){
  let k='acting';try{k=(typeof cinema327Cfg!=='undefined'&&cinema327Cfg.prof[s.job?.professionId])||(typeof topKey327==='function'&&topKey327())||'acting';}catch(e){}
  r=R.cinema[k]||R.cinema.acting;
 }
 return fill554(r||R.other);
}
function occText554(c){
 const A=['casting','work','paid','agent','bg','media','album','book'].filter(a=>c.acts.includes(a)).slice(0,2).map(a=>T554.acts[a]);
 return A.length?fill554(T554.occ,{R:role554(c),A:A.join(', ')}):fill554(T554.occShort,{R:role554(c)});
}
window.occText554=occText554;

// ---------- 2. Кто считал «без работы» ----------
if(B554.idleNow305)idleNow305=function(x,...r){if(artNow554())return false;return B554.idleNow305.call(this,x,...r);};
if(B554.lostCheck305)lostCheck305=function(...r){if(artNow554())return;return B554.lostCheck305.apply(this,r);};
if(B554.movedCheck305)movedCheck305=function(...r){if(artNow554())return;return B554.movedCheck305.apply(this,r);};
if(B554.job385)job385=function(z,...r){if(artNow554())return false;return B554.job385.call(this,z,...r);};
if(B554.mode325)mode325=function(lv,...r){const m=B554.mode325.call(this,lv,...r);return m==='idle'&&artNow554()?'work':m;};
if(B554.track2771)track2771=function(st,t,...r){const out=B554.track2771.call(this,st,t,...r);try{if(st&&artNow554())st.jobless=null;}catch(e){}return out;};
if(B554.gapMonths299)gapMonths299=function(...r){if(artNow554())return 0;return B554.gapMonths299.apply(this,r);};
if(B554.occ415)occ415=function(...r){
 const o=B554.occ415.apply(this,r);
 try{if(!o&&!s.job){const c=creative554();if(c)return occText554(c);}}catch(e){}
 return o;
};
if(B554.workHistory415)workHistory415=function(...r){
 const c=!s?.job&&creative554();
 if(!c)return B554.workHistory415.apply(this,r);
 const old=show;
 show=function(title,text,...m){show=old;const A=c.acts.slice(0,3).map(a=>T554.acts[a]).join(', ');return old.call(this,title,fill554(T554.histLine,{R:role554(c),A})+'\n'+String(text||''),...m);};
 try{return B554.workHistory415.apply(this,r);}finally{show=old;}
};

// ---------- 3. Давление семьи: окно 497 вида 'art' ----------
function partner554(){
 let P=null;try{P=typeof currentPartner==='function'?currentPartner():null;}catch(e){}
 if(!P||P.alive===false)return null;
 let home=!!P.cohabit;try{if(!home&&typeof livesWith75==='function')home=!!livesWith75(P);}catch(e){}
 return home?P:null;
}
function busy554(p){try{return typeof busy278==='function'&&!!busy278(p,now554());}catch(e){return false;}}
function pressers554(){
 const L=[];const P=partner554();if(P&&!busy554(P))L.push({p:P,w:'p',k:C554.fam.partner});
 let par=[];try{par=typeof parents17==='function'?parents17():[];}catch(e){}
 for(const p of par){
  if(!p||p.alive===false||(p.country||s.country)!==s.country||busy554(p))continue;
  let ty='calm';try{ty=typeof parentType289==='function'?parentType289(p):'calm';}catch(e){}
  L.push({p,w:'m',k:C554.fam.type[ty]??1,ty});
 }
 return L;
}
function famWait554(){
 try{if(typeof famWait478==='function'&&famWait478())return true;}catch(e){}
 return (s.pending||[]).some(q=>q&&q.type==='fam497')||(s.director277?.g?.held||[]).some(h=>(h?.q||h)?.type==='fam497');
}
function famMonth554(z,T){
 const F=C554.fam;
 if(s.job||fin554(s.age)<F.age[0]||fin554(s.age)>F.age[1])return;
 if(!creative554(T))return;
 if(z.fam.since==null){z.fam.since=T;z.fam.next=Math.max(fin554(z.fam.next),T+F.firstWait);return;}
 if(T<fin554(z.fam.next))return;
 if((s.pending||[]).length||famWait554())return;
 if(s.illness)return;
 const L=pressers554();if(!L.length)return;
 const top=L.slice().sort((a,b)=>b.k-a.k)[0];
 const fq=typeof freq277==='function'?fin554(freq277('fam497'),1)||1:1;
 if(h554('fam|'+T)>=F.p*top.k*fq)return;
 const gap=F.gap[0]+Math.floor(h554('gap|'+T)*(F.gap[1]-F.gap[0]+1));
 s.pending.push({type:'fam497',k:'art',n:top.p.id,w:top.w,since:T,gap});
}
function famOdds554(p){
 const E=C554.fam.explain,i=p?.inner||{};
 const v=E.base+(fin554(i.trust,50)-50)*E.trust+(fin554(i.affection,50)-50)*E.aff-fin554(i.strain)*E.strain;
 return Math.max(E.lo,Math.min(E.hi,v));
}
function rel554(p,d,cause){
 const go=()=>{try{if(typeof calm282==='function')calm282(()=>rel(p,d));else rel(p,d);}catch(e){console.error(e);}};
 if(cause&&typeof withCause27547==='function'&&p&&p.role==='Партнер')withCause27547(cause,go);else go();
}
function skip554(q){
 if(s.pending[0]===q)s.pending.shift();
 if(s.pending.length)return resolvePending();
 if(!$('#modal').open&&typeof settleChoice==='function'){window.__gateRestore277=1;try{settleChoice();}finally{window.__gateRestore277=0;}return;}
 render();
}
function done554(q,fn){return (...a)=>{if(s.pending[0]===q)s.pending.shift();try{return fn?.(...a);}catch(e){console.error(e);}};}
function famWin554(q){
 const z=st554(),p=(s.people||[]).find(x=>x&&x.id===q.n);
 if(!on554()||!p||p.alive===false||s.job||!creative554())return skip554(q);
 if(q.w==='p'&&partner554()!==p)return skip554(q);
 if(!q.shown554){q.shown554=1;z.fam.next=Math.max(fin554(z.fam.next),fin554(q.since)+fin554(q.gap,12));z.fam.n=fin554(z.fam.n)+1;}
 const W=T554.fam,N=p.name,g=p.gender,F=C554.fam,isP=q.w==='p',key='554|fam|'+p.id+'|'+q.since;
 let on=false;try{on=!!path16().search;}catch(e){}
 const opts=[];
 opts.push(chanceOpt436(W.explain,key,famOdds554(p),done554(q,ok=>{
  if(ok){rel554(p,{strain:-F.calm,affection:1});rec554(fill554(W.recOk,{N}),fill554(W.recOkText,{N},g));}
  else{rel554(p,{strain:F.strain},isP?'money':null);rec554(fill554(W.recNo,{N}),fill554(W.recNoText,{N},g));}
  save();render();}),{word:W.word}));
 opts.push({label:W.promise,hint:on?W.promiseHintOn:W.promiseHint,noTry351:true,fn:done554(q,()=>{
  try{if(typeof searchOn305==='function')searchOn305(null,'service');}catch(e){}
  rel554(p,{strain:-F.calm});rec554(fill554(W.recPromise,{N}),fill554(W.recPromiseText,{N},g));save();render();})});
 opts.push({label:W.mine,hint:W.mineHint,noTry351:true,fn:done554(q,()=>{
  rel554(p,{strain:F.strain},isP?'money':null);z.fam.next=Math.max(fin554(z.fam.next),now554()+F.gap[1]);
  rec554(fill554(W.recMine,{N}),fill554(W.recMineText,{N},g));save();render();})});
 const txt=fill554(isP?W.partner:(h554('txt|'+q.since)<.5?W.parent:W.parent2),{N},g);
 return show(fill554(W.title,{N}),txt,opts);
}
if(B554.openWin497){
 openWin497=function(q,...r){if(q&&q.type==='fam497'&&q.k==='art')return famWin554(q);return B554.openWin497.call(this,q,...r);};
 window.openWin497=openWin497;
}

// ---------- 4. Кастинг в полный метр в подборке ----------
function liveFull554(){
 try{if(typeof ownFull327==='function'&&ownFull327())return true;}catch(e){}
 return (x47_554()?.applications||[]).some(a=>a?.offer?.v327&&['offered','submitted'].includes(a.status));
}
function fullRole554(){
 try{return (typeof cinema327Cfg!=='undefined'&&cinema327Cfg.prof[s.job?.professionId])||(typeof topKey327==='function'&&topKey327())||'acting';}catch(e){return 'acting';}
}
function fullP554(){
 const F=C554.full,rep=typeof rep327==='function'?rep327():1;
 if(rep<F.rep)return 0;
 return Math.min(F.cap,F.base+F.k*(rep-1))*(agHere554('cinema')?F.agent:1);
}
window.fullP554=fullP554;
function fullBrief554(key,force,exp){
 if(!on554()||!s||fin554(s.age)<18||typeof makeFull327!=='function'||typeof storyFull327!=='function')return null;
 if(liveFull554())return null;
 if(!force){const p=fullP554();if(!(p>0)||h554('full|'+key)>=p)return null;}
 const story=storyFull327('c554|'+key);if(!story)return null;
 const F=C554.full,T=now554(),role=fullRole554();
 let lv=3;try{lv=typeof lvFor327==='function'?lvFor327({from:'rep'}):3;}catch(e){}
 const o={id:id16('brief47'),track:'cinema',kind:'casting',title:story.title,country:s.country,created:T,expires:exp??T+3,
  specialty184:role,level184:lv,language:F.language,skill:F.skill,samples:F.samples,quality:F.quality,project269:story,cast554:1};
 makeFull327(o,{from:'cast554',probe:false});
 const star=typeof cinema327Cfg!=='undefined'?cinema327Cfg.invite.star:2.2;
 o.probe554=role==='acting'&&(typeof rep327==='function'?rep327():1)<star?1:0;
 try{if(typeof useStory327==='function')useStory327(story.id);}catch(e){}
 return o;
}
if(B554.creativeMarket47)creativeMarket47=function(track,...r){
 const x=s?creative47():null,key=s?s.country+':'+Math.floor(s.clock.ticks/3):'',had=!!x?.markets?.[key];
 const out=B554.creativeMarket47.call(this,track,...r);
 if(had||!on554()||!x?.markets?.[key])return out;
 try{
  const o=fullBrief554(key,false,(Math.floor(s.clock.ticks/3)+1)*3);
  if(o){x.markets[key].push(o);x.offers=x.markets[key];}
 }catch(e){console.error(e);}
 return x.offers.filter(o=>!track||o.track===track);
};
// У актёра без имени кастинг в полный метр — это пробы: шанс заявки = probeOdds327 (с агентом и кризисом 328).
if(B554.creativeCheck47)creativeCheck47=function(o,...r){
 const q=B554.creativeCheck47.call(this,o,...r);
 try{if(on554()&&q&&o?.cast554&&o.probe554&&typeof probeOdds327==='function')q.probability=probeOdds327(o);}catch(e){}
 return q;
};

// ---------- 6. Агенты по направлениям: хранение, множитель, шанс без агента ----------
// s.stage328.ag — главный агент (его читает прежняя сборка как единственного; у него поле tr — направление), остальные
// агенты — s.stage328.ags554[направление]. Старый агент без tr — агент направления, которым герой занимается.
const Z554={noAg:0,tr:null};
const TRS554=['theatre','cinema','music'];
function mainTr554(){
 const g=s?.stage328?.ag;if(!g)return null;
 if(TRS554.includes(g.tr))return g.tr;
 const p=C554.prof[s.job?.professionId];if(p)return p;
 let best=null,v=1.0001;
 for(const t of TRS554){const r=fin554(s.reputation262?.[t]?.value,1);if(r>v){v=r;best=t;}}
 if(best)return best;
 try{if(typeof portfolio47==='function'&&s.creative47){const t=TRS554.slice().sort((a,b)=>portfolio47(b).count-portfolio47(a).count)[0];if(portfolio47(t).count>0)return t;}}catch(e){}
 return 'theatre';
}
function ag554(tr){
 const st=s?.stage328;if(!st)return null;
 if(st.ag&&mainTr554()===tr)return st.ag;
 return st.ags554?.[tr]||null;
}
function agAt554(tr){const g=ag554(tr);return !!g&&g.cc===s.country&&!s.dead;}
function agAny554(){return TRS554.some(agAt554);}
function agHere554(tr){try{return tr?agAt554(tr):agAny554();}catch(e){return false;}}
function withTr554(tr,fn){const o=Z554.tr;Z554.tr=tr||null;try{return fn();}finally{Z554.tr=o;}}
if(typeof agent328==='function'){
 const b=agent328;
 agent328=function(...r){
  if(!on554()||!s)return b.apply(this,r);
  if(Z554.tr)return TRS554.includes(Z554.tr)?ag554(Z554.tr):null;
  /* 554 (проверка): без направления — сначала агент в вашей стране (главный уехал — работает тот, кто здесь) */
  const st=s.stage328,all=[st?.ag,...(st?.ags554?TRS554.map(t=>st.ags554[t]):[])].filter(Boolean);
  return all.find(g=>g.cc===s.country)||all[0]||b.apply(this,r);
 };
}
// Прежние места 328 с направлением — в контексте направления (комиссия и шанс — агента этого направления).
for(const k of ['applyCreative47','agentFor328','cand327']){
 const b=typeof window[k]==='function'?window[k]:null;if(!b)continue;
 window[k]=function(...r){
  if(!on554()||!s)return b.apply(this,r);
  let tr=null;
  try{
   if(k==='cand327')tr='cinema';
   else if(k==='agentFor328')tr=r[0]?.offer?.track;
   else tr=(s.creative47?.offers||[]).find(o=>o.id===r[0])?.track;
  }catch(e){}
  return tr&&TRS554.includes(tr)?withTr554(tr,()=>b.apply(this,r)):b.apply(this,r);
 };
}
if(typeof markAgent328==='function'){
 const b=markAgent328;
 markAgent328=function(...r){
  if(!on554()||!s?.creative47)return b.apply(this,r);
  for(const a of creative47().applications){
   const tr=a?.offer?.track;if(!a||'ag328' in a||!TRS554.includes(tr))continue;
   const g=ag554(tr);if(g&&fin554(a.tick,-1)>=fin554(g.t0)&&a.offer?.country===g.cc)a.ag328=g.pct;
  }
 };
}
if(typeof agentTrack328==='function'){
 const b=agentTrack328;
 agentTrack328=function(...r){if(!on554()||!s)return b.apply(this,r);const t=TRS554.find(agAt554);return t||b.apply(this,r);};
}
if(B554.castMul328)castMul328=function(track,o,...r){
 if(!on554()||!stageTr554(track))return B554.castMul328.call(this,track,o,...r);
 return withTr554(track,()=>{
  let k=B554.castMul328.call(this,track,o,...r);
  try{if(agAt554(track)){if(Z554.noAg)k/=fin554(stage328Cfg?.agent?.cast,1)||1;else k*=C554.agent.castK;}}catch(e){}
  return k;
 });
};
function noAg554(fn){Z554.noAg++;try{return fn();}finally{Z554.noAg--;}}
function odds554(o){
 const w=fin554(creativeCheck47(o)?.probability),wo=fin554(noAg554(()=>creativeCheck47(o)?.probability));
 return {w,wo};
}
window.odds554=odds554;
if(B554.offerMenu47)offerMenu47=function(id,application=false,...rest){
 const x=s?.creative47?creative47():null,a=application?x?.applications.find(a=>a.id===id):null,o=a?.offer||x?.offers?.find(o=>o.id===id);
 if(!on554()||!o||!stageTr554(o.track)||!agAt554(o.track)||a)return B554.offerMenu47.call(this,id,application,...rest);
 const old=show;
 show=function(...m){
  show=old;
  try{
   const nc=typeof nextCard273!=='undefined'?nextCard273:null;
   if(nc&&nc.kind==='creative27310'&&typeof nc.build==='function'){
    const b=nc.build;
    nc.build=function(...q){
     const c=b.apply(this,q);
     try{if(c?.chance){const O=odds554(o);c.chance.note=(c.chance.note?c.chance.note+' · ':'')+fill554(T554.cardAgent,{P:pc554(O.w),Q:pc554(O.wo)});}}catch(e){}
     return c;
    };
   }
  }catch(e){console.error(e);}
  return old.apply(this,m);
 };
 try{return B554.offerMenu47.call(this,id,application,...rest);}finally{show=old;}
};

// ---------- 5. Фоновые кастинги ----------
function applied554(o){
 const A=x47_554()?.applications||[];
 return A.some(a=>a?.offer&&(a.offer.id===o.id||a.offer.title===o.title&&a.offer.track===o.track&&now554()-fin554(a.tick)<6));
}
function fits554(o){
 let need=fin554(o.hours,2);try{if(o.v327&&typeof maxH327==='function')need=maxH327(o.v327.st);}catch(e){}
 try{return capacity()-totalHours()>=need;}catch(e){return true;}
}
function bgPick554(z){
 const B=z.bg,list=market554(),T=now554(),busy=findTitles554(z);
 return list.filter(o=>o&&stageTr554(o.track)&&(B.track==='all'||o.track===B.track)&&fin554(o.level184)>=fin554(B.lvl)&&(!B.full||o.v327)&&
  !o.agent554&&o.expires>T&&!applied554(o)&&!busy.includes(o.title)&&!creativeCheck47(o).why.length)
  .sort((a,b)=>fin554(b.level184)-fin554(a.level184)||fin554(b.fee)-fin554(a.fee));
}
function bgLive554(){return (x47_554()?.applications||[]).filter(a=>a?.bg554&&['submitted','offered'].includes(a.status)).length;}
function bgState554(z){
 const B=z.bg,S=T554.bg.state;
 if(fin554(s.age)<C554.bg.age)return S.age;
 try{if(typeof heroAway416==='function'&&heroAway416(now554()))return S.away;}catch(e){}
 try{if(s.illness||typeof sickNow92==='function'&&sickNow92())return S.sick;}catch(e){}
 if(bgLive554()>=C554.bg.k)return S.wait;
 const next=Math.max(now554()+1,fin554(B.last,-99)+C554.bg.cycle);
 return fill554(S.next,{D:typeof inMonth273==='function'?inMonth273(next):''});
}
function bgMonth554(z,T){
 const B=z.bg;if(!B?.on||fin554(s.age)<C554.bg.age||s.dead)return;
 if(T-fin554(B.last,-99)<C554.bg.cycle)return;
 if(!home554())return;
 if(bgLive554()>=C554.bg.k)return;
 B.last=T;
 const L=bgPick554(z).filter(fits554);
 if(!L.length)return;
 const o=L[0],x=creative47(),n=x.applications.length;
 if(!applyCreative47(o.id))return;
 const a=x.applications.slice(n).find(a=>a.offer?.id===o.id);if(a)a.bg554=1;
 seen554(z,o);
}
// 554 (проверка): подборку месяц заводит под calm282 — Math.random игры не тратится на её гонорары.
function market554(){if(typeof creativeMarket47!=='function')return [];return typeof calm282==='function'?calm282(()=>creativeMarket47()):creativeMarket47();}
function seen554(z,o){z.seen.push(o.title);if(z.seen.length>40)z.seen.shift();}
function bgSum554(B){
 const N=T554.bg;
 return fill554(N.sum,{T:N.trackNames[B.track]||N.trackNames.all,L:N.levelNames[B.lvl]||N.levelNames[0],F:B.full?N.fullTail:''});
}
function bgMenu554(){
 const z=st554(),B=z.bg,N=T554.bg,lv=C554.bg.levels,tr=C554.bg.tracks;
 const text=N.text+'\n'+fill554('{A}: {B}.',{A:N.title,B:B.on?N.on:N.off})+(B.on?' '+bgState554(z)+'.':'')+'\n'+bgSum554(B)+'.';
 show(N.settings,text,[
  {label:B.on?N.turnOff:N.turnOn,keep:true,fn:()=>{B.on=!B.on;if(B.on)B.last=Math.min(fin554(B.last,-99),now554()-C554.bg.cycle);save();bgMenu554();}},
  {label:fill554(N.track,{X:N.trackNames[B.track]||N.trackNames.all}),keep:true,fn:()=>{B.track=tr[(tr.indexOf(B.track)+1)%tr.length];save();bgMenu554();}},
  {label:fill554(N.level,{X:N.levelNames[B.lvl]||N.levelNames[0]}),keep:true,fn:()=>{B.lvl=lv[(lv.indexOf(B.lvl)+1)%lv.length];save();bgMenu554();}},
  {label:fill554(N.full,{X:B.full?N.yes:N.no}),keep:true,fn:()=>{B.full=!B.full;save();bgMenu554();}},
  {label:N.close,fn:()=>{render();}}
 ]);
}
window.bgMenu554=bgMenu554;
function bgToggle554(){const z=st554();z.bg.on=!z.bg.on;if(z.bg.on)z.bg.last=Math.min(fin554(z.bg.last,-99),now554()-C554.bg.cycle);save();render();}
window.bgToggle554=bgToggle554;
function bgBlock554(){
 const z=rd554(),B=z?.bg||{on:false,track:'all',lvl:0,full:false},N=T554.bg,e=v=>typeof esc==='function'?esc(v):String(v);
 const state=B.on&&z?' · '+e(bgState554(z)):'';
 const btn=(l,f)=>typeof button16==='function'?button16(l,f):'<button onclick="'+f+'">'+e(l)+'</button>';
 return '<div class="search2732 bg554"><p><b>'+e(N.title)+': '+e(B.on?N.on:N.off)+'</b>'+state+'<br>'+e(bgSum554(B))+'</p>'+
  btn(B.on?N.turnOff:N.turnOn,'bgToggle554()')+btn(N.settings,'bgMenu554()')+'<p class="sub2732">'+e(N.text)+'</p></div>';
}
if(B554.searchBlock2732)searchBlock2732=function(...r){
 const h=B554.searchBlock2732.apply(this,r);
 try{if(on554()&&s&&!s.dead&&fin554(s.age)>=C554.bg.age&&typeof h==='string')return h+bgBlock554();}catch(e){console.error(e);}
 return h;
};

// ---------- 6. Агенты приносят кастинги своего направления ----------
function agSt554(z,tr){z.ag??={};if(!z.ag[tr]||typeof z.ag[tr]!=='object'||Array.isArray(z.ag[tr]))z.ag[tr]={next:0,find:null,findO:null,f:[]};return z.ag[tr];}
function agRep554(tr){return Math.max(1,fin554(s.reputation262?.[tr]?.value,1));}
function agNext554(T,tr){
 const E=C554.agent.every,rep=agRep554(tr),span=Math.max(E[0],E[1]-(rep-1)*C554.agent.repK);
 return T+Math.max(E[0],Math.round(E[0]+h554('agn|'+tr+'|'+T)*(span-E[0])));
}
function findTitles554(z){return TRS554.map(t=>z?.ag?.[t]?.find?.title).filter(Boolean);}
// Подборка исчерпана (фоновые кастинги уже подали на всё) — агент находит свой кастинг того же вида, что в подборке.
function genBrief554(tr,T){
 if(typeof formats47==='undefined'||!formats47[tr])return null;
 const mk=tier=>{
  const casting=['theatre','music'].includes(tr),h=h554('genfee|'+tr+'|'+T+'|'+tier);
  const b={id:id16('brief47'),track:tr,kind:casting?'casting':'commission',title:formats47[tr][tier+1],country:s.country,created:T,expires:T+3,
   skill:tier?45:15,samples:tier?2:0,quality:tier?40:0,language:casting?3:2,hours:tier?8:4,duration:tier?3:2,fee:Math.round(fin554(c().wage)*(tier?.035:.012)*(.9+h*.2))};
  if(typeof creativeBrief184!=='function')return b;
  const run=()=>creativeBrief184(b,tier);
  return typeof calm282==='function'?calm282(run):run();
 };
 for(const tier of [1,0]){const b=mk(tier);if(b&&!creativeCheck47(b).why.length)return b;}
 return null;
}
function agMonth554(z,T,tr){
 const A=agSt554(z,tr),F=A.find;
 if(F&&(T>F.until||(x47_554()?.applications||[]).some(a=>a?.offer?.id===F.id)||!agAt554(tr))){A.find=null;A.findO=null;}
 if(!agAt554(tr)||fin554(s.age)<18||s.dead||A.find||T<fin554(A.next))return;
 if(!home554())return;
 A.next=agNext554(T,tr);
 let o=null;
 if(tr==='cinema'&&h554('agfull|'+T)<C554.agent.fullP&&(typeof rep327==='function'?rep327():1)>=C554.full.rep)o=fullBrief554('ag|'+T,true,T+C554.agent.until+1);
 if(o&&creativeCheck47(o).why.length)o=null;
 if(!o){
  const market=market554(),busy=findTitles554(z);
  /* 554 (проверка): полный метр из подборки агент не копирует — копия делила бы o.v327 с подборкой, а гонорар ×fee агента обходил потолок 275.92 */
  const L=market.filter(b=>b&&b.track===tr&&!b.agent554&&!b.v327&&b.expires>T&&!applied554(b)&&!z.seen.includes(b.title)&&!busy.includes(b.title)&&!creativeCheck47(b).why.length)
   .sort((a,b)=>fin554(b.level184)-fin554(a.level184)||fin554(b.fee)-fin554(a.fee));
  const b=L[0]||genBrief554(tr,T);if(!b)return;
  o={...b,id:id16('brief47'),expires:T+C554.agent.until+1,created:T};
  delete o.plan293;delete o.st328;
  try{if(typeof offerPlan293==='function'){const f=()=>offerPlan293(o,null);typeof calm282==='function'?calm282(f):f();}}catch(e){}
  const k=fin554(stage328Cfg?.agent?.fee,1);if(k>0)o.fee=Math.round(fin554(o.fee)*k);
 }
 o.agent554=1;o.agent328=1;
 const x=creative47(),mk=x.market;
 if(mk&&x.markets?.[mk]){x.markets[mk].push(o);x.offers=x.markets[mk];}
 A.findO=o;
 A.find={id:o.id,title:o.title,track:o.track,t:T,until:T+C554.agent.until};
 A.f.push(T);if(A.f.length>20)A.f.shift();
 seen554(z,o);
}
function agItem554(){
 const z=rd554(),out=[];
 if(!on554()||!z?.ag)return out;
 for(const tr of TRS554){
  const F=z.ag[tr]?.find;
  if(!F||now554()>F.until||!agAt554(tr))continue;
  try{if(typeof snoozed270==='function'&&snoozed270({kind:'art554',id:F.id},{status:'offered',expires:F.until}))continue;}catch(e){}
  const U=typeof untilMonth273==='function'?untilMonth273(F.until):'';
  out.push({ref:{kind:'art554',id:F.id},q:{status:'offered',expires:F.until},title:fill554(T554.ag.item,{Q:qt554(String(F.title).split(' · ')[0])}),note:fill554(T554.ag.note,{U}),expires:F.until});
 }
 return out;
}
function findById554(id){const z=rd554();for(const tr of TRS554){const A=z?.ag?.[tr];if(A?.find&&A.find.id===id)return {tr,A};}return null;}
function agWin554(id){
 const z=st554(),R=findById554(id),W=T554.ag;
 const o=R&&R.A.findO&&R.A.findO.id===id?R.A.findO:null;
 if(!R||!o){render();return;}
 const g=ag554(R.tr),O=odds554(o),Q=qt554(String(o.title).split(' · ')[0]);
 const K=o.v327?W.full:o.kind==='casting'?W.casting:W.work;
 let role='';try{role=o.plan293?.role?fill554(W.role,{X:o.plan293.role}):'';}catch(e){}
 const text=fill554(W.text,{T:T554.agM.name[R.tr],A:g?.name||'',K,Q,R:role,F:fill554(W.fee,{M:money554(o.fee)})});
 const why=creativeCheck47(o).why;
 show(fill554(W.title),text,[
  {label:o.v327?W.goFull:W.go,hint:fill554(W.chance,{P:pc554(O.w),Q:pc554(O.wo)}),noTry351:true,disabled:!!why.length,why:why[0]||'',fn:()=>{
   const x=creative47();creativeMarket47();
   if(!x.offers.some(b=>b.id===o.id))x.offers.push(o);
   const ok=applyCreative47(o.id);
   if(ok){const a=x.applications.find(a=>a.offer?.id===o.id);if(a)a.agent554=1;R.A.find=null;R.A.findO=null;}
   else toast(creativeCheck47(o).why.join('; ')||W.no);
   save();render();}},
  {label:W.no,hint:W.noHint,noTry351:true,fn:()=>{R.A.find=null;R.A.findO=null;rec554(fill554(W.recNo,{Q}),fill554(W.recNoText,{Q}));save();render();}}
 ]);
}
window.agWin554=agWin554;
if(B554.decisionItems24)decisionItems24=function(...a){
 const list=B554.decisionItems24.apply(this,a);
 try{const add=agItem554();if(!Array.isArray(list)||!add.length)return list;return typeof merge27571==='function'?merge27571(list,add):[...list,...add];}catch(e){console.error(e);return list;}
};
if(B554.decisionRecord24)decisionRecord24=function(ref,...a){if(ref?.kind!=='art554')return B554.decisionRecord24.call(this,ref,...a);const R=findById554(ref.id);return R?{status:'offered',expires:R.A.find.until}:null;};
if(B554.decisionActive24)decisionActive24=function(ref,...a){if(ref?.kind!=='art554')return B554.decisionActive24.call(this,ref,...a);const R=findById554(ref.id);return !!(on554()&&R&&now554()<=R.A.find.until);};
if(B554.openDecision24)openDecision24=function(kind,id,...a){return kind==='art554'?agWin554(id):B554.openDecision24.call(this,kind,id,...a);};
if(B554.dismissKind59)dismissKind59=function(ref,...a){return ref?.kind==='art554'?(decisionActive24(ref)?'snooze':null):B554.dismissKind59.call(this,ref,...a);};
if(B554.topic270)topic270=function(ref,q,...a){return ref?.kind==='art554'?'art554:'+(findById554(ref.id)?.tr||''):B554.topic270.call(this,ref,q,...a);};
// Отчёт агента направления за полгода.
function agStats554(tr){
 const T=now554(),S=C554.agent.stats,A=rd554()?.ag?.[tr],g=ag554(tr);
 if(!g)return '';
 if(g.cc!==s.country)return T554.ag.away;
 const finds=(A?.f||[]).filter(t=>T-t<=S).length;
 let yes=0,cut=0;
 for(const a of x47_554()?.applications||[]){
  if(!a||a.offer?.track!==tr||T-fin554(a.tick)>S||!(a.agent554||fin554(a.ag328)>0||a.agent328))continue;
  if(['offered','active','completed'].includes(a.status))yes++;
  cut+=fin554(a.agentCut328);
 }
 return finds||yes||cut?fill554(T554.ag.stats,{N:finds,Y:yes,M:money554(cut)}):T554.ag.statsNone;
}
window.agStats554=agStats554;
// Найм и отказ — по направлению. Главный агент (s.stage328.ag) — первый нанятый; уходит он — главным становится другой.
function agWorks554(tr){try{return typeof portfolio47==='function'&&s.creative47?portfolio47(tr).count:0;}catch(e){return 0;}}
function agWhy554(tr){
 const A=stage328Cfg.agent,W=T554.agM.why,r0=s.stage328?.r554?.[tr];
 if(s.age<A.age)return W.age;
 if(agWorks554(tr)<A.works&&agRep554(tr)<A.rep&&C554.prof[s.job?.professionId]!==tr)return fill554(W.works,{N:A.works});
 if(r0&&now554()<fin554(r0.retry))return fill554(W.retry,{D:typeof sinceMonth273==='function'?sinceMonth273(r0.retry):''});
 return '';
}
function agOdds554(tr){
 const A=stage328Cfg.agent,sk=typeof profileScore46==='function'?fin554(profileScore46(tr)):0;
 return Math.max(A.lo,Math.min(A.hi,A.base+A.perWork*Math.min(A.maxWorks,agWorks554(tr))+A.perRep*(agRep554(tr)-1)+A.skill*sk));
}
function agName554(tr,n){const L=agencies554[tr]||stage328Agencies;return L[Math.floor(h554('agname|'+tr+'|'+s.country+'|'+n)*L.length)%L.length];}
function agHire554(tr){
 agFix554(); /* 554 (проверка): направление главного агента — до найма другого, иначе оно могло «переехать» и спрятать нового */
 if(s.dead||agAt554(tr)||agWhy554(tr))return false;
 const st=st328(),r=(st.r554??={})[tr]??={n:0,retry:0},n=fin554(r.n),p=agOdds554(tr),A=agName554(tr,n),M=T554.agM;
 const ok=h554('agent|'+tr+'|'+n)<p;
 r.n=n+1;r.retry=ok?0:now554()+stage328Cfg.agent.retry;
 if(ok){
  const P=stage328Cfg.agent.pct,pct=Math.round((P[0]+(P[1]-P[0])*h554('agpct|'+tr+'|'+n))*100)/100;
  const g={name:A,pct,cc:s.country,t0:now554(),tr};
  if(st.ag&&mainTr554()!==tr){st.ags554??={};st.ags554[tr]=g;}else st.ag=g;
  rec554(fill554(M.yesTitle,{T:M.name[tr],A}),fill554(M.yes,{A,P:pc554(pct)}));
 }else rec554(fill554(M.noTitle,{A}),fill554(M.no,{A}));
 save();return ok;
}
function agFire554(tr){
 const st=s.stage328,g=ag554(tr),M=T554.agM;if(!g||!st)return;
 if(st.ag===g){
  delete st.ag;
  const nx=TRS554.find(t=>st.ags554?.[t]);
  if(nx){st.ag={...st.ags554[nx],tr:nx};delete st.ags554[nx];}
 }else if(st.ags554)delete st.ags554[tr];
 rec554(fill554(M.offTitle,{A:g.name}),fill554(M.off,{A:g.name}));
 save();
}
window.agHire554=agHire554;window.agFire554=agFire554;
function agMenu554(){
 const M=T554.agM,P=stage328Cfg.agent.pct,L=[M.text],opts=[];
 for(const tr of TRS554){
  const g=ag554(tr),T=M.name[tr];
  if(g){L.push(fill554(g.cc===s.country?M.now:M.away,{T,A:g.name,P:pc554(g.pct)}));const st=agStats554(tr);if(st&&g.cc===s.country)L.push(st);}
  else L.push(fill554(M.none,{T}));
  if(!g||g.cc!==s.country){const why=agWhy554(tr);opts.push({label:fill554(M.hire,{T,P:pc554(agOdds554(tr))}),hint:fill554(M.hireHint,{P:pc554(P[0])+'–'+pc554(P[1])}),disabled:!!why,why,noTry351:true,fn:()=>{agHire554(tr);agMenu554();}});}
  if(g)opts.push({label:fill554(M.fire,{T}),noTry351:true,fn:()=>{agFire554(tr);agMenu554();}});
 }
 opts.push({label:M.close,fn:()=>{}});
 show(M.title,L.join('\n'),opts);
}
window.agMenu554=agMenu554;
if(B554.agentMenu328)agentMenu328=function(...r){if(!on554()||!s)return B554.agentMenu328.apply(this,r);return agMenu554();};
// Старый агент без направления — направление записывается в ходе месяца (только у главного).
function agFix554(){const g=s.stage328?.ag;if(g&&!TRS554.includes(g.tr))g.tr=mainTr554();}

// ---------- Месяц ----------
function month554(){
 if(!on554()||!s||s.dead)return;
 const z=st554(),T=now554();
 if(z.mt===T)return;
 z.mt=T;
 try{famMonth554(z,T);}catch(e){console.error(e);}
 try{bgMonth554(z,T);}catch(e){console.error(e);}
 try{agFix554();for(const tr of TRS554)agMonth554(z,T,tr);}catch(e){console.error(e);}
}
if(B554.autonomousMonth)autonomousMonth=function(...args){
 const out=B554.autonomousMonth.apply(this,args);
 try{month554();}catch(e){console.error(e);}
 return out;
};
// Продолжение жизни: своё состояние 554 заново.
if(typeof transformLife274==='function'){
 const b=transformLife274;
 transformLife274=function(F,O,...r){const out=b.call(this,F,O,...r);try{if(F&&F!==O&&typeof F==='object')delete F.art554;}catch(e){}return out;};
}
