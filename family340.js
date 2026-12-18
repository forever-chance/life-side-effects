'use strict';
// 340 «События семьи без игрока» (бэклог Д11). Повод близких был только приглашением: нет приглашения — нет и события,
// ребёнку до 15 не было ни прощания, ни юбилея бабушки, отказ ничего не стоил («Отказ не портит отношения»), сказать
// «не звать» было нельзя, а о том, что прошло без вас, игра молчала.
// Теперь:
//  1. события мира — журнал s.fam340.ev: прощание (смерть близкого по 275.23), свадьба (270 marrySoc270), юбилей родни
//     (50, 60, 70…), рождение и развод у родни; у события — месяц, город, хозяин, кто пришёл, где были вы;
//  2. ребёнок до 15 (и 15–17, когда событие не в его городе) едет на прощание и юбилей родни со взрослым, с которым живёт;
//  3. отказ по уважительной причине (болезнь, служба, отъезд, далеко, деньги, ждёте ребёнка, младенец, работа) — без
//     обиды; без причины у самых близких — обида у хозяина; звонок её смягчает, подарок снимает;
//  4. «Отказаться и больше не звать» — по человеку и по виду повода; «Снова звать» — в «События близких»;
//  5. новость после прощания и юбилея без вас: кто пришёл, кто рассказал, вспоминали ли; свадьба 270 — гости в её записи.
// Своих окон в очереди нет: записи, окна по кнопке. Случайные числа игры не тратятся (h2752, calm340). Отрисовка не пишет.
// Под navigator.webdriver без window.__fam340On всё выключено (тесты прежних сборок живут как раньше).
const B340={};
for(const k of ['autonomousMonth','mortalityMonth54','marrySoc270','birthKin27','offerOccasion54','occasionHosts54',
 'respondOccasion54','respondTravel53','occasionMenu54','travelInviteMenu53','occasionsMenu54','transformLife274'])
 B340[k]=typeof window[k]==='function'?window[k]:null;
const C340=fam340Cfg,T340=fam340T;

// ---------- помощники ----------
function wd340(){try{return !!navigator.webdriver;}catch(e){return false;}}
function on340(){
 if(typeof s==='undefined'||!s||s.dead||!s.clock)return false;
 try{return !wd340()||!!window.__fam340On;}catch(e){return false;}
}
function h340(k){return typeof h2752==='function'?h2752('340|'+k):.5;}
function t340(){return s?.clock?.ticks??0;}
function fin340(x,d=0){return Number.isFinite(x)?x:d;}
function pers340(id){return id&&(s.people||[]).find(p=>p.id===id)||null;}
function say340(t,o={},g={}){
 return String(t||'')
  .replace(/\[([^\[\]|]*)\|([^\[\]|]*)\]/g,(_,a,b)=>g.h==='f'?b:a)
  .replace(/<([^<>|]*)\|([^<>|]*)>/g,(_,a,b)=>g.n==='f'?b:a)
  .replace(/\{([^{}|]*)\|([^{}|]*)\}/g,(_,a,b)=>g.m==='f'?b:a)
  .replace(/\{([A-Za-z]+)\}/g,(m,k)=>o[k]!==undefined?o[k]:m);
}
function pickV340(v,k){return Array.isArray(v)?v[Math.floor(h340(k)*v.length)%v.length]:v;}
// Случайные числа прежних функций (rel, remember, offerOccasion54) — по своему зерну на время вызова.
function calm340(key,fn){
 const keep=Math.random;let a=Math.floor(h340('calm|'+key)*4294967296)>>>0;
 Math.random=function(){a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return((t^(t>>>14))>>>0)/4294967296;};
 try{return fn();}finally{Math.random=keep;}
}
function st340(){const z=s.fam340??={v:1};z.ev??=[];z.no??={p:{},k:{}};z.no.p??={};z.no.k??={};z.sl??={};return z;}
// Только чтение: состояние, если оно есть (окна и отрисовка ничего не заводят).
function st340r(){return s?.fam340||null;}
function graph340(){try{return typeof kinGraph2757==='function'?kinGraph2757():kinGraph274(s);}catch(e){return null;}}
function relFrom340(g,from,to){try{return g&&typeof kinRelation274==='function'?kinRelation274(g,from,to):null;}catch(e){return null;}}
function tier340(p){
 if(!p||p.id==='player')return null;
 try{if(typeof funeralTier27523==='function')return funeralTier27523(p);}catch(e){}
 return typeof kin27==='function'&&kin27(p)?'family':null;
}
function city340(p,cc){return p?.city18||(cities[cc]||[])[0]||'';}
function here340(cc,city){return cc===s.country&&city===(typeof residenceCity==='function'?residenceCity():s.housing?.city);}
function custody340(p){try{return typeof custodyActive145==='function'&&!!custodyActive145(p);}catch(e){return false;}}
function busy340(p,T){try{return typeof busy278==='function'&&!!busy278(p,T);}catch(e){return false;}}
function date340(t){try{const d=String(dateLabel86(t));return d.charAt(0).toLowerCase()+d.slice(1);}catch(e){return '';}}
function plural340(n){const a=Math.abs(n)%100,b=a%10,M=T340.many;return a>10&&a<20?M.many:b===1?M.one:b>=2&&b<=4?M.few:M.many;}
function rel340(p,d,key){if(!p||!p.alive)return;calm340('rel|'+key+'|'+p.id,()=>rel(p,d));}
function remember340(p,text,key){if(!p||!p.alive||typeof remember!=='function')return;calm340('mem|'+key+'|'+p.id,()=>remember(p,text));}
// Записи, появившиеся после L0 (s.log — новые первыми).
function newLogs340(L0){const out=[];for(const x of s.log||[]){if(x===L0)break;out.push(x);if(out.length>=12)break;}return out;}
// Запись в «Историю»; true — если она попала (режиссёр мог не пустить).
function log340(title,text,tag='Семья'){const L0=s.log?.[0];log(title,text,tag);return s.log?.[0]!==L0&&s.log?.[0]?.title===title;}

// ---------- 3. Причины отказа ----------
// Что мешает прийти (ключ T340.why) — '' если ничего. Читает состояние, ничего не пишет.
function why340(q){
 if(!q)return '';
 try{if(typeof sickNow92==='function'&&sickNow92())return 'treat';}catch(e){}
 if(s.illness)return 'ill';
 try{if(typeof svcNow333==='function'&&svcNow333())return 'service';}catch(e){}
 try{if(typeof heroAway278==='function'&&heroAway278())return 'away';}catch(e){}
 if(!q.local)return 'far';
 try{if(!q.paid&&fin340(q.fee)>0&&fin340(q.fee)>fin340(typeof expenseAvailable231==='function'?expenseAvailable231():s.cash))return 'money';}catch(e){}
 try{if(typeof carrying2581==='function'&&carrying2581())return 'carry';}catch(e){}
 if((s.people||[]).some(p=>p.alive&&['Ребенок','Сын','Дочь'].includes(p.role)&&fin340(p.age,9)<1&&(!p.city18||p.city18===residenceCity())))return 'baby';
 try{if(s.job&&typeof week276==='function'){const w=week276();if(Number.isFinite(w?.free)&&w.free<C340.work.free)return 'work';}}catch(e){}
 return '';
}
// Самые близкие: свадьба вашего ребёнка, брата или сестры; прощание с родителем, братом, сестрой, ребёнком; юбилей родителя.
function closest340(q){
 if(!q)return false;
 const g=graph340(),host=pers340(q.host);
 const r=(p)=>p?relFrom340(g,'player',p.id):null;
 const is=(x,u,d)=>x&&x.kind==='blood'&&x.u===u&&x.d===d;
 if(q.kind==='wedding'){const x=r(host);if(x)return is(x,0,1)||is(x,1,1);return ['Сын','Дочь','Ребенок','Брат','Сестра'].includes(host?.role);}
 if(q.kind==='funeral'){const d=pers340(q.deceased),x=r(d);if(x)return is(x,1,0)||is(x,1,1)||is(x,0,1);return ['Мать','Отец','Брат','Сестра','Сын','Дочь','Ребенок'].includes(d?.role);}
 if(q.kind==='birthday'&&q.jub340){const x=r(host);if(x)return is(x,1,0);return ['Мать','Отец'].includes(host?.role);}
 return false;
}
function kindOf340(q){return q?.jub340?'jub':q?.kind;}
function done340(q){return T340.done[kindOf340(q)]||T340.done.birthday;}
// Перед отказом: причина и обида ставятся на приглашение (их читает запись режиссёра о отказе).
function mark340(q,mode){
 if(!q||q.dec340!=null)return;
 q.why340=why340(q)||null;
 q.mode340=mode||null;
 const hard=closest340(q)&&!q.why340&&s.age>=18; /* 340 по проверке: обида — только взрослому за явный отказ */
 q.sl340=hard?(mode==='gift'?0:mode==='call'?C340.slight.call:1):0;
}
function unmark340(q){if(q&&q.dec340==null){delete q.why340;delete q.mode340;delete q.sl340;}}
// После отказа: обида и звонок или подарок.
function after340(q,L0){
 if(!q||q.dec340!=null)return;
 const T=t340(),host=living(q.host);
 q.dec340=T;
 if(!host)return;
 // Обида — только если вы о ней узнали: запись режиссёра «Вы не пришли · Имя» дошла до «Истории».
 if(q.sl340>0&&!newLogs340(L0).some(x=>x.title==='Вы не пришли · '+host.name))q.sl340=0;
 if(q.sl340>0)slight340(host,kindOf340(q),q.sl340,q.id);
 if(q.mode340==='call'){rel340(host,{affection:C340.call.aff,trust:C340.call.trust},'call|'+q.id);touch340(host);}
 if(q.mode340==='gift'){rel340(host,{affection:C340.gift.aff,strain:-C340.gift.strain},'gift|'+q.id);touch340(host);}
}
function slight340(p,kind,f,key){
 const z=st340();
 rel340(p,{strain:Math.round(C340.slight.strain*f),affection:-Math.round(C340.slight.aff*f)},'sl|'+key);
 remember340(p,done340({kind,jub340:kind==='jub'})+'.',key);
 z.sl[p.id]={t:t340(),k:kind};
}
function touch340(p){try{if(typeof touchContact27527==='function')touchContact27527(p,true);}catch(e){}}

// Запись режиссёра об отказе: причина, обида, звонок.
if(typeof declineTexts277!=='undefined'){
 const D0=declineTexts277.occasion54,D1=declineTexts277.travel53;
 const dec340=(o,p,r)=>{
  if(!r||!o||!on340())return r;
  const g={n:p.gender,h:s.gender},o2={N:p.name,K:done340(o)};
  const tail=o.mode340==='call'?T340.dec.call:o.mode340==='gift'?T340.dec.gift:'';
  if(o.why340)return [say340(T340.dec.excused,{...o2,W:T340.why[o.why340]||''},g)+tail,say340(T340.dec.title,o2,g)];
  if(o.sl340>0)return [r[0]+(o.mode340==='call'?'':tail)+say340(o.mode340==='call'?T340.dec.slightCall:T340.dec.slight,o2,g),r[1]];
  return tail?[r[0]+tail,r[1]]:r;
 };
 declineTexts277.occasion54=function(q,p,...rest){return dec340(q,p,D0.call(this,q,p,...rest));};
 declineTexts277.travel53=function(q,p,...rest){
  const r=D1.call(this,q,p,...rest);
  try{const o=q?.occasion54&&typeof events54==='function'?events54().invitations.find(x=>x.id===q.occasion54):null;
   if(o&&o.kind==='funeral')return dec340(o,p,r);}catch(e){console.error(e);}
  return r;
 };
}

// ---------- обёртки ответа ----------
let mode340=null;
if(B340.respondOccasion54)respondOccasion54=function(id,accept,...rest){
 if(accept!==false||!on340())return B340.respondOccasion54.call(this,id,accept,...rest);
 const q=events54().invitations.find(x=>x.id===id),st=q?.status,L0=s.log?.[0];
 if(q&&st==='offered')mark340(q,mode340);
 let ok;
 try{ok=B340.respondOccasion54.call(this,id,accept,...rest);}
 finally{if(!(ok&&q&&st==='offered'&&q.status==='declined'))unmark340(q);}
 if(ok&&q&&st==='offered'&&q.status==='declined')after340(q,L0);
 return ok;
};
if(B340.respondTravel53)respondTravel53=function(id,accept,...rest){
 if(accept!==false||!on340())return B340.respondTravel53.call(this,id,accept,...rest);
 const inv=typeof invite53==='function'?invite53(id):null,st=inv?.status;
 const q=inv?.occasion54?events54().invitations.find(x=>x.id===inv.occasion54):null,L0=s.log?.[0];
 if(q&&st==='offered')mark340(q,mode340);
 let ok;
 try{ok=B340.respondTravel53.call(this,id,accept,...rest);}
 finally{if(!(ok&&inv&&st==='offered'&&inv.status==='declined'))unmark340(q);}
 if(ok&&q&&st==='offered'&&inv.status==='declined')after340(q,L0);
 return ok;
};

// ---------- 4. «Больше не звать» ----------
let offering340=0;
function blockedP340(id){const z=st340r();return !!(z?.no?.p&&z.no.p[id]!=null);}
function blockedK340(k){const z=st340r();return !!(z?.no?.k&&z.no.k[k]!=null);}
if(B340.occasionHosts54)occasionHosts54=function(...a){
 const r=B340.occasionHosts54.apply(this,a);
 if(!offering340||!Array.isArray(r))return r;
 return r.filter(p=>!blockedP340(p?.id));
};
if(B340.offerOccasion54)offerOccasion54=function(host=null,kind=null,paid=null,deceased=null,...rest){
 if(!on340()||kind==='funeral'||deceased)return B340.offerOccasion54.call(this,host,kind,paid,deceased,...rest);
 if(host&&blockedP340(host.id))return null;
 if(kind&&blockedK340(kind))return null;
 // Вид, на который не зовут, — без подписи на время вызова: прежний выбор вида (pick) тот же, приглашение не создаётся.
 const keep=Object.entries(occasionNames54),hid=Object.keys(st340r()?.no?.k||{}).filter(k=>k!=='funeral'&&occasionNames54[k]);
 for(const k of hid)delete occasionNames54[k];
 offering340++;
 try{return B340.offerOccasion54.call(this,host,kind,paid,deceased,...rest);}
 finally{offering340--;if(hid.length){for(const k of Object.keys(occasionNames54))delete occasionNames54[k];for(const [k,v] of keep)occasionNames54[k]=v;}}
};
function noCall340(q,how){
 const z=st340(),T=t340();
 if(how==='p'&&q.host)z.no.p[q.host]=T;
 if(how==='k'&&T340.inv.kinds[q.kind])z.no.k[q.kind]=T;
}

// ---------- окно приглашения: причина, «не звать», звонок и подарок ----------
function giftPrice340(){return Math.max(1,Math.round(fin340(c().cost)*C340.gift.share));}
function invOpts340(q){
 const host=living(q.host);
 if(!host||q.status!=='offered')return [];
 const g={n:host.gender,h:s.gender},o={N:host.name};
 const decline=(mode,after)=>()=>{
  mode340=mode;let ok=false;
  try{ok=respondOccasion54(q.id,false);}finally{mode340=null;}
  if(ok){if(mode==='gift')spend231(giftPrice340(),'Подарок · '+host.name);after?.();}
  save();render();
 };
 const out=[];
 if(q.kind!=='funeral'){
  out.push({label:say340(T340.inv.call,o,g),hint:say340(T340.inv.callHint,o,g),fn:decline('call')});
  if(s.age>=18){const M=giftPrice340();out.push({label:say340(T340.inv.gift,o,g),hint:say340(T340.inv.giftHint,{...o,M:money(M)},g),disabled:s.cash<M,why:s.cash<M?T340.greet.noMoney:'',fn:decline('gift')});}
  out.push({label:say340(T340.inv.noP,o,g),hint:say340(T340.inv.noPHint,o,g),fn:decline(null,()=>noCall340(q,'p'))});
  const K=T340.inv.kinds[q.kind];
  if(K&&!q.jub340)out.push({label:say340(T340.inv.noK,{K},g),hint:say340(T340.inv.noKHint,{K},g),fn:decline(null,()=>noCall340(q,'k'))});
 }
 return out;
}
function invLine340(q){
 const host=living(q.host);if(!host||q.status!=='offered')return '';
 const g={n:host.gender,h:s.gender},w=why340(q);
 if(w)return say340(T340.inv.whyLine,{N:host.name,W:T340.whyHint[w]},g);
 if(closest340(q)&&s.age>=16)return say340(T340.inv.slightLine,{N:host.name},g);
 return '';
}
function withInv340(q,fn){
 const old=show;let once=false;
 show=function(title,text,opts,...rest){
  if(!once){once=true;
   try{
    let line=invLine340(q);
    if(q.jub340&&q.status==='offered')line=say340(T340.inv.jubLine,{A:years(q.jub340)})+(line?' '+line:'');
    if(line)text=String(text||'').replace(/\s*Отказ не портит отношения\.?/,'')+(text?' ':'')+line;
    if(Array.isArray(opts)){const add=invOpts340(q);if(add.length)opts=[...opts,...add];}
   }catch(e){console.error(e);}
  }
  return old.call(this,title,text,opts,...rest);
 };
 try{return fn();}finally{show=old;}
}
if(B340.occasionMenu54)occasionMenu54=function(id,...rest){
 if(!on340())return B340.occasionMenu54.call(this,id,...rest);
 const q=events54().invitations.find(x=>x.id===id);
 if(!q||q.travelInvite&&typeof invite53==='function'&&invite53(q.travelInvite))return B340.occasionMenu54.call(this,id,...rest);
 return withInv340(q,()=>B340.occasionMenu54.call(this,id,...rest));
};
if(B340.travelInviteMenu53)travelInviteMenu53=function(id,...rest){
 if(!on340())return B340.travelInviteMenu53.call(this,id,...rest);
 const inv=typeof invite53==='function'?invite53(id):null,q=inv?.occasion54?events54().invitations.find(x=>x.id===inv.occasion54):null;
 if(!q||inv.status!=='offered')return B340.travelInviteMenu53.call(this,id,...rest);
 // Приглашение в поездку на повод: статус повода — по приглашению (events54 обновляет его в месяце).
 const st=q.status;q.status='offered';
 let opts=[],line='';try{opts=invOpts340(q);line=invLine340(q);if(q.jub340)line=say340(T340.inv.jubLine,{A:years(q.jub340)})+(line?' '+line:'');}finally{q.status=st;}
 const old=show;let once=false;
 show=function(title,text,o,...r){
  if(!once){once=true;try{if(line)text=String(text||'')+(text?' ':'')+line;if(Array.isArray(o)&&opts.length)o=[...o,...opts];}catch(e){console.error(e);}}
  return old.call(this,title,text,o,...r);
 };
 try{return B340.travelInviteMenu53.call(this,id,...rest);}finally{show=old;}
};

// «Ожидают ответа»: у приглашения на юбилей — сколько лет.
if(typeof decisionItems24==='function'){
 const D=decisionItems24;
 decisionItems24=function(...a){
  const out=D.apply(this,a);
  try{
   if(on340()&&Array.isArray(out))for(const it of out){
    const k=it?.ref?.kind;let o=null;
    if(k==='occasion54')o=it.q||events54().invitations.find(x=>x.id===it.ref.id);
    else if(k==='tripInvite53'&&it.q?.occasion54)o=events54().invitations.find(x=>x.id===it.q.occasion54);
    if(o?.jub340)it.note=say340(T340.inv.jubNote,{A:years(o.jub340)})+(it.note?' · '+it.note:'');
   }
  }catch(e){console.error(e);}
  return out;
 };
}

// ---------- 1. События мира ----------
function addEv340(e){
 const z=st340();
 e.id='fe340-'+e.k+'-'+(e.who||'')+'-'+e.t0;
 if(z.ev.some(x=>x.id===e.id))return null;
 z.ev.push(e);
 if(z.ev.length>C340.max){const drop=z.ev.findIndex(x=>x.h!=null);if(drop>=0)z.ev.splice(drop,1);}
 return e;
}
// Кто пришёл: живые люди в стране события, родня по древу виновника торжества (до третьего колена), его партнёр,
// свойственники; не под стражей и не в отъезде (278). Ближние — первыми. Только чтение.
function guests340(ev,T){
 const g=graph340(),subj=[ev.who,ev.host,ev.p2].filter(Boolean),out=[];
 for(const c of s.people||[]){
  if(!c.alive||subj.includes(c.id)||c.country!==ev.cc||!(fin340(c.age,-1)>=4)||custody340(c)||busy340(c,T))continue;
  let best=null;
  for(const id of subj){
   const r=relFrom340(g,id,c.id);if(!r)continue;
   let k=null;
   if(r.kind==='blood'&&r.u<=2&&r.d<=2&&r.u+r.d<=3)k=r.u+r.d;
   else if(r.kind==='partner'&&r.status!=='former')k=0;
   else if(r.kind==='inlaw'||r.kind==='spouseKin')k=4;
   if(k!=null&&(best==null||k<best))best=k;
  }
  if(best!=null)out.push([c,best]);
 }
 out.sort((a,b)=>a[1]-b[1]||fin340(b[0].bond)-fin340(a[0].bond));
 return out.slice(0,12).map(x=>x[0].id);
}
function extraN340(ev){const r=C340.extra[ev.k]||[3,10];return r[0]+Math.floor(h340('ex|'+ev.id)*(r[1]-r[0]+1));}
function guestText340(ev){
 // 369: провожатый ребёнка («взяла вас с собой») — уже назван, в списке гостей его нет.
 const names=(ev.g||[]).map(pers340).filter(p=>p&&p.id!==ev.esc).map(p=>p.name);
 const shown=names.slice(0,C340.named),more=names.length-shown.length+fin340(ev.x);
 if(!shown.length)return more>0?T340.fewPeople:'';
 const tail=more>C340.moreMax?T340.moreMany:more>0?say340(T340.more,{X:more,P:plural340(more)}):'';
 const parts=tail?[...shown,tail]:shown;
 return parts.length===1?parts[0]:parts.slice(0,-1).join(', ')+' и '+parts[parts.length-1];
}
// Кто расскажет: близкий вам гость, иначе хозяин.
function teller340(ev){
 const cand=(ev.g||[]).map(pers340).filter(p=>p&&p.alive&&p.age>=12&&['family','kin','close'].includes(tier340(p)));
 cand.sort((a,b)=>fin340(b.bond)-fin340(a.bond));
 const host=living(ev.host);
 if(cand[0])return cand[0];
 if(host&&host.id!==ev.who&&tier340(host))return host;
 // Родители узнают о семейном первыми — расскажут они.
 return (typeof parents17==='function'?parents17():[]).filter(p=>p.id!==ev.who&&p.age>=18&&!custody340(p)).sort((a,b)=>fin340(b.bond)-fin340(a.bond))[0]||null;
}
// Ребёнка берут со взрослым, с которым он живёт: хозяин жилья, опекун, родитель или бабушка в его городе.
function escort340(T,skip){
 const h=s.housing||{},care=s.family17?.care136;
 if(care?.kind==='residential')return null;
 const c=[],add=p=>{if(p&&p.alive&&fin340(p.age)>=18&&!c.includes(p))c.push(p);};
 add(living(h.occupant));add(living(care?.caregiverId));
 const city=typeof residenceCity==='function'?residenceCity():h.city;
 for(const p of s.people||[])if(p.alive&&['Мать','Отец','Бабушка','Дедушка'].includes(p.role)&&p.country===s.country&&p.city18===city)add(p);
 return c.find(p=>p.id!==skip&&!custody340(p)&&!busy340(p,T))||null;
}
// Закреплённый при постановке провожатый, если он жив и не под стражей; иначе — тот, кто есть сейчас.
function esc340(e,T){const p=living(e.esc0);return p&&p.id!==e.who&&!custody340(p)?p:escort340(T,e.who);}
function minor340(ev){return s.age<18;} /* 340 по проверке: и 15–17 в своём городе — со взрослым, без приглашения */
function kidCan340(ev){
 if(!['family','kin'].includes(ev.tier)||ev.cc!==s.country||s.illness)return false;
 try{if(typeof sickNow92==='function'&&sickNow92())return false;}catch(e){}
 try{if(typeof heroAt278==='function'&&heroAt278().at!=='home')return false;}catch(e){}
 return !(typeof heroAway278==='function'&&heroAway278());
}

// Прощание: смерть, которую разбирает mortalityMonth54.
if(B340.mortalityMonth54)mortalityMonth54=function(...a){
 let fresh=[];
 try{if(on340()&&s.fam340?.t0!=null){const z=events54();fresh=s.people.filter(p=>z.known[p.id]===true&&!p.alive&&!z.deaths.includes(p.id));}}catch(e){}
 const r=B340.mortalityMonth54.apply(this,a);
 for(const p of fresh)try{funeralEv340(p);}catch(e){console.error(e);}
 return r;
};
function funeralEv340(dead){
 const tier=tier340(dead);if(!tier)return null;
 const T=t340(),cc=dead.country||s.country,city=city340(dead,cc);
 const inv=[...events54().invitations].reverse().find(q=>q.deceased===dead.id&&q.created===T)||null;
 let host=inv?living(inv.host):null;
 if(!host&&typeof funeralHost27523==='function')try{host=funeralHost27523(dead,tier)?.host||null;}catch(e){host=null;}
 const e={k:'funeral',who:dead.id,host:host?.id||null,t0:T,cc,city,tier,inv:inv?.id||null};
 if(s.age<18&&!inv){const x=escort340(T,dead.id);if(x)e.esc0=x.id;}
 // Прощание с партнёром: «вы были рядом» — если вы дома (не за границей, не под стражей), иначе — без вас.
 if(tier==='self'){e.h=T;e.hero=(typeof heroAway278==='function'&&heroAway278())?'no':'own';e.g=[];}
 return addEv340(e);
}
// Прощание не в городе героя 15–17 лет, которого родня возьмёт с собой: без пункта «поехать не получится».
if(typeof createFuneral27523==='function'){
 const B=createFuneral27523;
 createFuneral27523=function(dead,...r){
  try{
   if(on340()&&s.fam340?.t0!=null&&dead&&!dead.funeral27523&&s.age>=15&&s.age<18){
    const cc=dead.country||s.country,e={cc,city:city340(dead,cc),tier:tier340(dead)};
    if(kidCan340(e)&&escort340(t340(),dead.id)){dead.funeral27523=true;return null;}
   }
  }catch(err){console.error(err);}
  return B.call(this,dead,...r);
 };
}
// Свадьба 270 — событие сразу; ребёнку, которого взяли, и о гостях — в её записи.
if(B340.marrySoc270)marrySoc270=function(host,partner,w=null,q=null,...rest){
 if(!on340()||s.fam340?.t0==null)return B340.marrySoc270.call(this,host,partner,w,q,...rest);
 const L0=s.log?.[0];
 const r=B340.marrySoc270.call(this,host,partner,w,q,...rest);
 try{weddingEv340(host,partner,q,L0);}catch(e){console.error(e);}
 return r;
};
function weddingEv340(host,partner,q,L0){
 const tA=tier340(host),tB=tier340(partner),rank={self:0,family:1,kin:2,close:3};
 const tier=[tA,tB].filter(Boolean).sort((a,b)=>rank[a]-rank[b])[0]||null;
 if(!tier||tier==='self')return;
 const T=t340(),cc=host.country||s.country,city=city340(host,cc);
 const e=addEv340({k:'wedding',who:host.id,p2:partner.id,host:host.id,t0:T,cc,city,tier,inv:q?.id||null});
 if(!e)return;
 e.h=T;e.g=guests340(e,T);e.x=extraN340(e);
 let esc=null;
 if(q)e.hero=heroOf340(q)||'no';
 else if(minor340(e)&&kidCan340(e)&&s.age>=C340.kidMin&&(esc=escort340(T,host.id))&&esc.id!==partner.id){e.hero='child';e.esc=esc.id;}
 else e.hero=s.age<C340.kidMin?'small':'no';
 // Запись 270 о свадьбе — та, что появилась за вызов.
 const rec=newLogs340(L0).find(x=>x.title==='Свадьба · '+host.name);
 if(!rec)return;
 const G=guestText340(e);
 if(e.hero==='child')rec.text+=say340(T340.kid.wed,{E:esc.name},{n:esc.gender,h:s.gender});
 if(G&&e.hero!=='came')rec.text+=say340(T340.news.wed,{G});
}
// Как было с героем по приглашению: came / declined / excused / support / expired / cancelled; null — ещё не решилось.
function heroOf340(q){
 if(!q)return null;
 if(q.status==='completed')return 'came';
 if(q.status==='accepted'){
  const inv=q.travelInvite&&typeof invite53==='function'?invite53(q.travelInvite):null;
  const tr=inv&&(s.travel52?.trips||[]).find(t=>t.id===inv.trip||t.invite53===inv.id);
  if(!tr)return null;
  if(tr.status==='completed')return 'came';
  if(['cancelled','declined','interrupted'].includes(tr.status))return 'cancelled';
  return null;
 }
 if(q.status==='declined')return q.condolence27523?'support':q.why340||q.noTrip27523?'excused':'declined'; /* noTrip27523: «поехать не получится» — уважительно */
 if(q.status==='expired')return 'expired';
 if(q.status==='cancelled')return 'cancelled';
 return null;
}
// Рождение у родни — строка в «События близких» (запись о рождении пишет прежний код).
if(B340.birthKin27)birthKin27=function(union,...rest){
 const p=B340.birthKin27.call(this,union,...rest);
 try{
  if(p&&on340()&&s.fam340?.t0!=null){
   const a=living(union?.a),b=living(union?.b),tier=[a,b].map(tier340).find(t=>t==='family'||t==='kin');
   if(tier){const T=t340();addEv340({k:'birth',who:p.id,host:a?.id||null,p2:b?.id||null,t0:T,h:T,hero:'-',cc:p.country,city:city340(p,p.country),tier,g:[]});}
  }
 }catch(e){console.error(e);}
 return p;
};
// Развод у родни — по снимку браков: был в браке с тем же живым человеком, теперь нет.
function wedSnap340(){
 const out={};
 for(const p of s.people||[]){
  if(!p.alive||!p.npcMarried54||p.id==='player')continue;
  let sp=null;try{sp=typeof spouseSoc270==='function'?spouseSoc270(p):null;}catch(e){}
  if(sp)out[p.id]=sp.id;
 }
 return out;
}
function divorces340(z,T){
 const now=wedSnap340(),was=z.wd||{};
 for(const [id,sp] of Object.entries(was)){
  if(now[id]===sp||now[sp]===id)continue;
  const a=living(id),b=living(sp);
  if(!a||!b)continue;
  const tier=[a,b].map(tier340).find(t=>t==='family'||t==='kin');
  if(!tier||id>sp&&was[sp]===id)continue;
  addEv340({k:'divorce',who:a.id,p2:b.id,host:a.id,t0:T,h:T,hero:'-',cc:a.country,city:city340(a,a.country),tier,g:[]});
 }
 z.wd=now;
}
// Юбилей: в месяц, когда людям прибавился год (nextYear), — родне 50, 60, 70…
function jubs340(z,T){
 const list=(s.people||[]).filter(p=>p.alive&&p.id!=='player'&&C340.jub.includes(p.age)&&['family','kin'].includes(tier340(p))&&!custody340(p));
 list.sort((a,b)=>fin340(b.bond)-fin340(a.bond));
 for(const p of list.slice(0,C340.jubYear))jubEv340(p,T);
}
function jubEv340(p,T){
 const cc=p.country||s.country,city=city340(p,cc);
 const e=addEv340({k:'jub',who:p.id,host:p.id,age:p.age,t0:T,cc,city,tier:tier340(p),inv:null});
 if(!e)return;
 if(s.age<18){const x=escort340(T,p.id);if(x)e.esc0=x.id;}
 // Приглашение — прежним путём (день рождения), если можно звать; иначе юбилей пройдёт без вас.
 if(s.age>=18&&!s.dead&&!busy340(p,T)){
  const z=events54(),last=z.lastOffer,L1=s.log?.[0];
  let q=null;
  jubHost340=p;
  try{z.lastOffer=-100;q=calm340('jub|'+e.id,()=>offerOccasion54(p,'birthday',h340('paid|'+e.id)<.5));}
  catch(err){console.error(err);}
  finally{jubHost340=null;z.lastOffer=last;} /* 340 по проверке: юбилей обычные поводы не откладывает */
  if(q){
   q.jub340=p.age;e.inv=q.id;
   const rec=newLogs340(L1).find(x=>x.title===q.title);
   if(rec)rec.text+=say340(T340.inv.jub,{A:years(p.age)});
  }
 }
}
// Юбиляр зовёт, даже если по роли или близости его нет в списке «пригласителей» events54 (бабушка, дедушка).
let jubHost340=null;
if(B340.occasionHosts54){
 const inner=occasionHosts54;
 occasionHosts54=function(...a){
  const r=inner.apply(this,a);
  if(jubHost340&&Array.isArray(r)&&!r.includes(jubHost340)&&!blockedP340(jubHost340.id))r.push(jubHost340);
  return r;
 };
}

// Разбор событий месяца: событие с приглашением ждёт ответа; без — проходит в следующий месяц.
function resolve340(z,T,quiet){
 for(const e of z.ev){
  if(e.h!=null)continue;
  const q=e.inv?events54().invitations.find(x=>x.id===e.inv):null;
  let hero=null,esc=null;
  if(q){
   hero=heroOf340(q);
   if(!hero&&T-e.t0<C340.wait)continue;
   hero??='no';
  }else{
   if(T<e.t0+1)continue;
   if(minor340(e)&&kidCan340(e)&&s.age>=C340.kidMin&&(esc=esc340(e,T)))hero='child';
   else hero=s.age<C340.kidMin?'small':'no';
  }
  e.h=T;e.hero=hero;if(esc)e.esc=esc.id;
  e.g=guests340(e,T);e.x=extraN340(e);
  if(!quiet&&T-e.t0<=C340.wait+2)try{told340(z,e,q,esc,T);}catch(err){console.error(err);}
 }
}
// 340 по проверке: неответ (срок вышел) — без обиды и без записи (правило 275.30): пункт повода время не держит.
function parentOf340(D){
 if(!D||typeof kidScene300!=='function')return false;
 const a=s.child300?.lost?.[D.id];
 if(a)return !a.old;
 const x=relFrom340(graph340(),'player',D.id);
 return x?x.kind==='blood'&&x.u===1&&x.d===0:['Мать','Отец'].includes(D.role);
}
// Записи: ребёнок был там; новость, если вас не было.
function told340(z,e,q,esc,T){
 const D=pers340(e.who);if(!D)return;
 const G=guestText340(e);
 const gD={m:D.gender,h:s.gender};
 if(e.hero==='child'){
  const E=pers340(e.esc);if(!E)return;
  const g={...gD,n:E.gender},o={E:E.name,D:D.name,G:G||T340.fewPeople,A:years(fin340(e.age))};
  // Смерть родителя у героя-ребёнка: прощание показывает сцена 300 (ls-03) — своей записи нет.
  if(e.k==='funeral'&&parentOf340(D))return;
  if(e.k==='funeral')log340('Прощание · '+D.name,say340(T340.kid.funeral,o,g));
  else if(e.k==='jub')log340(say340(T340.kid.jubTitle,o,g),say340(T340.kid.jub,o,g));
  return;
 }
 const absent=['no','expired','declined','excused','support','cancelled'].includes(e.hero);
 if(!absent||s.age<C340.newsMin||z.nm===T)return;
 if(e.k==='funeral'&&!(['no','expired','cancelled'].includes(e.hero)||e.tier==='family'))return;
 if(e.k==='jub'&&!['family','kin'].includes(e.tier))return;
 if(!['funeral','jub'].includes(e.k))return;
 const tel=teller340(e);if(!tel)return;
 const g={...gD,n:tel.gender},o={D:D.name,N:tel.name,G:G||T340.fewPeople,A:years(fin340(e.age))};
 const M=T340.news.mem;
 let mem;
 if(q?.sl340>0)mem=M.slight;
 else if(e.hero==='support')mem=M.words;
 else if(e.hero==='excused')mem=M.excused;
 else mem=pickV340(h340('mem|'+e.id)<(fin340(tel.bond)>=60?C340.remember.close:C340.remember.other)?M.yes:M.no,'mv|'+e.id);
 const title=say340(e.k==='funeral'?T340.news.funeralTitle:T340.news.jubTitle,o,g);
 const text=say340(pickV340(e.k==='funeral'?T340.news.funeral:T340.news.jub,'nv|'+e.id),o,g)+say340(mem,o,g);
 if(log340(title,text))z.nm=T;
}

// ---------- месяц ----------
function month340(){
 if(!on340())return;
 const z=st340(),T=t340();
 if(z.mt===T)return;
 // Пропуск больше двух месяцев (откат на прежнюю сборку): старые события закрываются без записей.
 const gap=Number.isFinite(z.mt)&&T-z.mt>C340.gap;
 z.mt=T;
 if(z.t0==null){z.t0=T;z.ha=s.age;z.wd=wedSnap340();return;}
 if(z.ha!==s.age){z.ha=s.age;try{jubs340(z,T);}catch(e){console.error(e);}}
 try{divorces340(z,T);}catch(e){console.error(e);}
 resolve340(z,T,gap);
}
if(B340.autonomousMonth)autonomousMonth=function(...args){
 const out=B340.autonomousMonth.apply(this,args);
 try{month340();}catch(e){window.__err340=String(e&&e.stack||e);console.error(e);}
 return out;
};

// ---------- окно «События близких» ----------
function evTitle340(e){
 const D=pers340(e.who);
 return (T340.kind[e.k]||e.k)+' · '+(D?.name||'—');
}
function evYou340(e){
 const g={h:s.gender};
 if(e.h==null)return T340.you.wait;
 return e.hero==='-'?'':say340(T340.you[e.hero]||'',{},g);
}
function evHint340(e){return [date340(e.h??e.t0),e.city,evYou340(e)].filter(Boolean).join(' · ');}
function greetWho340(e){return living(e.k==='jub'?e.who:e.host)||null;}
function greetOk340(e){
 if(!e||e.h==null||e.gr||!['no','expired','declined','excused','cancelled'].includes(e.hero))return false;
 if(!['funeral','jub','wedding'].includes(e.k))return false;
 if(t340()-e.h>C340.greet.months)return false;
 const p=greetWho340(e);return !!p&&p.id!=='player';
}
function famMenu340(){
 const z=st340r(),evs=(z?.ev||[]).filter(e=>e.h!=null||e.inv).slice(-12).reverse();
 const off=events54().invitations.filter(q=>typeof occasionAvailable54==='function'&&occasionAvailable54(q)).length;
 const noN=Object.keys(z?.no?.p||{}).filter(id=>living(id)).length+Object.keys(z?.no?.k||{}).filter(k=>T340.inv.kinds[k]).length;
 const opts=evs.map(e=>({label:evTitle340(e),hint:evHint340(e),fn:()=>evMenu340(e.id)}));
 opts.push({label:T340.menu.inv,hint:say340(T340.menu.invHint,{X:off}),fn:invBack340});
 opts.push({label:T340.menu.no,hint:noN?say340(T340.menu.noHint,{X:noN}):T340.menu.noNone,fn:noMenu340});
 show(T340.menu.title,evs.length?T340.menu.text:T340.menu.empty,opts);
}
// Прежний список приглашений — с «Назад» в «События близких».
function invBack340(){
 const old=show;let once=false;
 show=function(title,text,opts,...rest){
  if(!once){once=true;if(Array.isArray(opts))opts=[...opts,{label:T340.menu.back,fn:famMenu340}];}
  return old.call(this,title,text,opts,...rest);
 };
 try{return B340.occasionsMenu54();}finally{show=old;}
}
function evMenu340(id){
 const z=st340r(),e=(z?.ev||[]).find(x=>x.id===id);if(!e)return famMenu340();
 const D=pers340(e.who),H=living(e.host)||pers340(e.host),E=T340.ev;
 const lines=[];
 if(e.k==='divorce'){const B=pers340(e.p2);lines.push(say340(E.divorce,{D:D?.name||'—',N:B?.name||'—'}));}
 else if(e.k==='birth'){const ps=[pers340(e.host),pers340(e.p2)].filter(Boolean).map(p=>p.name).join(' и ');lines.push(say340(E.birth,{D:D?.name||'—',N:ps},{m:D?.gender}));}
 else{
  lines.push(E.when+': '+date340(e.h??e.t0)+'.');
  lines.push(E.where+': '+e.city+(e.cc!==s.country&&countries[e.cc]?' · '+countries[e.cc].name:'')+'.');
  if(H&&H.id!==e.who)lines.push(E.host+': '+H.name+'.');
  const G=e.h!=null?guestText340(e):'';
  if(G)lines.push(E.who+': '+G+'.');
  const y=evYou340(e);if(y)lines.push(E.you+': '+y+'.');
 }
 const opts=[];
 if(greetOk340(e)){
  const p=greetWho340(e),g={n:p.gender,h:s.gender},o={N:p.name};
  if(e.k==='funeral')opts.push({label:say340(T340.greet.support,o,g),hint:T340.greet.supportHint,fn:()=>greet340(id,'call')});
  else{
   opts.push({label:say340(T340.greet.call,o,g),hint:T340.greet.callHint,fn:()=>greet340(id,'call')});
   if(s.age>=18){const M=giftPrice340();opts.push({label:say340(T340.greet.gift,o,g),hint:say340(T340.greet.giftHint,{M:money(M)}),disabled:s.cash<M,why:s.cash<M?T340.greet.noMoney:'',fn:()=>greet340(id,'gift')});}
  }
 }
 opts.push({label:T340.menu.back,fn:famMenu340});
 show(evTitle340(e),lines.join(' '),opts);
}
function greet340(id,how){
 const z=st340(),e=z.ev.find(x=>x.id===id);
 if(!greetOk340(e))return;
 const p=greetWho340(e);if(!p)return;
 const g={n:p.gender,h:s.gender},o={N:p.name};
 if(how==='gift'){const M=giftPrice340();if(s.cash<M||!spend231(M,'Подарок · '+p.name))return;}
 e.gr=how;
 if(how==='gift'){
  rel340(p,{affection:C340.gift.aff,strain:-C340.gift.strain},'g|'+id);
  const sl=z.sl[p.id];
  if(sl&&t340()-sl.t<=C340.slightMemo){rel340(p,{strain:-Math.round(C340.slight.strain/2)},'gs|'+id);delete z.sl[p.id];}
  log340(say340(T340.greet.giftTitle,o,g),say340(T340.greet.giftText,o,g),'Общение');
 }else{
  rel340(p,{affection:C340.call.aff,trust:C340.call.trust},'c|'+id);
  const fun=e.k==='funeral';
  log340(say340(fun?T340.greet.supportTitle:T340.greet.callTitle,o,g),say340(fun?T340.greet.supportText:T340.greet.callText,o,g),'Общение');
 }
 touch340(p);
 save();
 evMenu340(id);
}
function noMenu340(){
 const z=st340r(),opts=[];
 for(const id of Object.keys(z?.no?.p||{})){const p=pers340(id);if(!p||!p.alive)continue;opts.push({label:say340(T340.menu.againP,{N:p.name}),fn:()=>{delete st340().no.p[id];save();noMenu340();}});}
 for(const k of Object.keys(z?.no?.k||{})){const K=T340.inv.kinds[k];if(!K)continue;opts.push({label:say340(T340.menu.againK,{K}),fn:()=>{delete st340().no.k[k];save();noMenu340();}});}
 opts.push({label:T340.menu.back,fn:famMenu340});
 show(T340.menu.noTitle,opts.length>1?T340.menu.noText:T340.menu.noEmpty,opts);
}
if(B340.occasionsMenu54)occasionsMenu54=function(...a){
 if(!on340())return B340.occasionsMenu54.apply(this,a);
 return famMenu340();
};

// ---------- продолжение 274 ----------
if(B340.transformLife274)transformLife274=function(F,O,...rest){
 const out=B340.transformLife274.call(this,F,O,...rest);
 try{if(F&&F!==O)delete F.fam340;}catch(e){console.error(e);}
 return out;
};
// Для проверок.
window.fam340={why:why340,closest:closest340,guests:guests340,escort:escort340,month:month340,menu:famMenu340,ev:evMenu340,greet:greet340};
