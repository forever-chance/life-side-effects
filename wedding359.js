'use strict';
// 359 «Свадьба и свои праздники» (тема №4 бэклога 12.12: Д18 + помолвка; решение владелицы 12.12 — помолвка с датой).
// 1. Помолвка → дата. Согласие на предложение (ваше «Сделать предложение» 316, «Согласиться» на предложение партнёра
//    respondInitiative68, «Пожениться» ультиматума 275.85) больше не делает брак сразу: s.wed359.eng — помолвка с датой,
//    форматом, гостями и оплатой (сейчас или в месяц свадьбы). Брак заключается в день свадьбы (союз и закон — 275.80);
//    фамилия — прежним окном marriageName271. Оплата в месяц свадьбы — строка «Свадьба» в «Финансах», прогноз и
//    monthlyBudget видят её (хватит ли денег — решение конца прошлого месяца, в прогнозе — остаток на начало месяца, как
//    пожертвования 275.82); не хватило — роспись вдвоём без праздника. Перенести, «Свадьбы не будет, остаёмся вместе»,
//    «Расторгнуть помолвку и расстаться» (окно 275.79). Уже заключённые браки и идущая свадьба 275.80 — как были.
// 2. Союз родни — одной дорожкой со свадьбой: новая семья 335 (fert335Unite) с долей страны сразу получает свадьбу 270
//    в свой срок (planWeddingSoc270: приглашение, событие мира 340), близким — запись «Помолвка в семье».
// 3. Свои праздники: день рождения (гости / с близкими / тихо; не выбрали — кто вспомнит, никто — «в одиночестве»),
//    новоселье после переезда в своё или съёмное жильё, прощание с партнёром (вы организуете, пополам с родными, родные
//    сами, скромно без расходов), личные даты — годовщина свадьбы, годовщина пары, день рождения партнёра и родителей.
// 4. Смешанные праздники: у пары разные главные праздники (страна рождения, kin339Holiday) — окно «Праздники в семье».
// 5. Пропущенная дата — по чертам человека: обида (rel под calm), запись «Забыли · Имя».
// 6. Гости свадьбы из другой страны — where278 и визы 86/349: без визы и без времени на неё — серая с причиной.
// Отрисовка и окна не пишут (черновики гостей — память страницы draft359), случайные числа игры не тратятся (h2752,
// rel и чужие функции — под calm282). Под navigator.webdriver без window.__wed359On всё выключено.
const B359={
 marriageDialog:typeof marriageDialog==='function'?marriageDialog:null,
 respondInitiative68:typeof respondInitiative68==='function'?respondInitiative68:null,
 initiativeWhy68:typeof initiativeWhy68==='function'?initiativeWhy68:null,
 log:typeof log==='function'?log:null,
 autonomousMonth:typeof autonomousMonth==='function'?autonomousMonth:null,
 advanceMonth:typeof advanceMonth==='function'?advanceMonth:null,
 rollYear:typeof rollYear==='function'?rollYear:null,
 monthlyBudget:typeof monthlyBudget==='function'?monthlyBudget:null,
 decisionItems24:typeof decisionItems24==='function'?decisionItems24:null,
 decisionRecord24:typeof decisionRecord24==='function'?decisionRecord24:null,
 decisionActive24:typeof decisionActive24==='function'?decisionActive24:null,
 openDecision24:typeof openDecision24==='function'?openDecision24:null,
 dismissKind59:typeof dismissKind59==='function'?dismissKind59:null,
 topic270:typeof topic270==='function'?topic270:null,
 transformLife274:typeof transformLife274==='function'?transformLife274:null,
 bioRows:typeof bioRows==='function'?bioRows:null,
 fert335Unite:typeof fert335Unite==='function'?fert335Unite:null,
 marry85:typeof marry85==='function'?marry85:null,
 endPair27579:typeof endPair27579==='function'?endPair27579:null,
 forecast27514:typeof forecast27514==='function'?forecast27514:null,
 ultDone85:typeof ultDone85==='function'?ultDone85:null
};
let cap359=null,draft359=null,in359=0,fcd359=null;
function on359(){try{return !(typeof navigator!=='undefined'&&navigator.webdriver)||!!window.__wed359On;}catch(e){return false;}}
function t359(){return s?.clock?.ticks??0;}
function fin359(v){return Number.isFinite(Number(v))?Number(v):0;}
function rd359(){return s?.wed359||null;}
function st359(){return s.wed359??={v:359,t0:t359(),eng:null,bd:null,hw:null,hk:null,hwT:null,fun:{},mix:{},hy:{},dt:{},pt:{}};}
function cc359(cc=s?.country){return (typeof wed359Country==='object'&&wed359Country&&wed359Country[cc])||wed359Def;}
function h359(k){return typeof h2752==='function'?h2752('359|'+k):.5;}
function calm359(fn){return typeof calm282==='function'?calm282(fn):fn();}
function cost359(){return fin359(countries[s.country]?.cost);}
function nice359(v){v=fin359(v);if(v<=0)return 0;const p=Math.pow(10,Math.max(0,Math.floor(Math.log10(v))-1));return Math.max(1,Math.round(v/p)*p);}
function nom359(t){try{return typeof dateLabel86==='function'?lower359(dateLabel86(t)):mon359(t);}catch(e){return mon359(t);}}
function mon359(t){return typeof inMonth273==='function'?inMonth273(t):'через '+Math.max(0,t-t359())+' мес.';}
function fill359(str,P,v={}){
 return String(str??'').replace(/\{([A-Z])\}/g,(m,k)=>k==='N'?(v.N??P?.name??''):(v[k]??''))
  .replace(/<([^|<>]*)\|([^|<>]*)>/g,(m,a,b)=>(v.g??P?.gender)==='f'?b:a)
  .replace(/\[([^|[\]]*)\|([^|[\]]*)\]/g,(m,a,b)=>s?.gender==='f'?b:a);
}
function lower359(x){x=String(x||'');return x.charAt(0).toLowerCase()+x.slice(1);}
function names359(ids){
 const n=(ids||[]).map(id=>(s.people||[]).find(p=>p.id===id)?.name).filter(Boolean);
 return n.length>6?n.slice(0,6).join(', ')+' и ещё '+(n.length-6):n.join(', ');
}
function withShow359(match,edit,fn){
 if(typeof withShow27580==='function')return withShow27580(match,edit,fn);
 const old=show;let done=false;
 const tmp=function(title,text,opts,...r){
  if(!done&&match(String(title||''))){done=true;try{const x=edit(String(title||''),text,opts||[]);if(x){text=x.text;opts=x.opts;}}catch(e){console.error(e);}}
  return old.call(this,title,text,opts,...r);
 };
 show=tmp;
 try{return fn();}finally{if(show===tmp)show=old;}
}
function card359(spec,fn){
 if(typeof nextCard273!=='undefined')nextCard273=spec;
 try{return fn();}finally{if(typeof nextCard273!=='undefined')nextCard273=null;}
}
function relp359(p,d,cause){
 calm359(()=>{
  try{if(cause&&typeof withCause27547==='function'&&p.role==='Партнер')withCause27547(cause,rel,null,[p,d]);else rel(p,d);}catch(e){}
 });
}
function mem359(p,t){try{remember(p,t);}catch(e){}}
// Окно 359 ждёт в очереди или у шлюза (отложенные 277b) — тогда не ставим второе.
function queued359(type,n){
 const is=q=>q&&q.type===type&&q.n===n;
 if((s.pending||[]).some(is))return true;
 return (s.director277?.g?.held||[]).some(h=>is(h)||is(h?.q));
}
function draft359For(kind,extra){
 const sid=s.saveId||s.name,key=kind+'|'+sid+'|'+(extra??'');
 if(!draft359||draft359.key!==key)draft359={key,guests:null};
 return draft359;
}

// ---------- Гости: кто может прийти (6 — из другой страны, виза и where278) ----------
function guestPool359(P,abroad){
 const out=(s.people||[]).filter(p=>p&&p.alive&&p.id!=='player'&&p.id!==P?.id&&p.role!=='Бывший партнер'&&p.role!=='Партнер'
  &&!(typeof archived27527==='function'&&archived27527(p))
  &&(()=>{const rel=typeof relative2757==='function'&&relative2757(p),fr=['Друг','Близкий друг'].includes(p.role);
   if((p.country||s.country)!==s.country)return abroad&&(rel||(p.bond||0)>=60);
   return rel||fr||(p.bond||0)>=50;})());
 return out.sort((a,b)=>(b.bond||0)-(a.bond||0)).slice(0,80);
}
function visaKind359(p,at){
 const pass=typeof passports86==='function'?passports86(p):[p.country];
 if(!pass.length)return 'none';
 const rank={free:0,eta:1,esta:1,keta:1,voa:1,evisa:2,visa:3};
 let best=null;
 for(const pp of pass){
  let k='visa';
  try{k=typeof visaRule86==='function'?visaRule86(pp,s.country,'public',typeof travelDate86==='function'?travelDate86(at):undefined):'free';}catch(e){k='visa';}
  if(best==null||(rank[k]??3)<(rank[best]??3))best=k;
 }
 return best||'visa';
}
function guestWhy359(p,at,day){
 let b='';try{b=typeof busy278==='function'?busy278(p,at):'';}catch(e){b='';}
 if(b)return {block:true,why:b};
 if((p.country||s.country)===s.country)return {block:false,why:''};
 const k=visaKind359(p,at),T=T359.guest;
 if(k==='none')return {block:true,why:T.noPass};
 if(k!=='visa')return {block:false,why:T.abroad};
 if(!day&&at-t359()<wed359Cfg.visaLead)return {block:true,why:T.visaLate};
 return {block:false,why:T.visaOk};
}

// ---------- 1. Помолвка ----------
function engP359(){
 const W=rd359()?.eng;if(!W||W.st!=='eng'||s?.dead)return null;
 const P=living(W.pid);
 return P&&currentPartner()?.id===P.id&&!P.married?P:null;
}
function fmtName359(f){return T27580?.wed?.fmt?.[f]||f;}
function wedMax359(f){return fin359(wedCfg27580?.[f]?.max);}
function price359(fmt,n){return typeof wedQuote27580==='function'?wedQuote27580(fmt,n).total:0;}
function defGuests359(P,fmt,at){
 const max=wedMax359(fmt);if(!max||fmt==='sign')return [];
 const pool=guestPool359(P,false).filter(p=>{
  const near=typeof close350==='function'?close350(p):['Мать','Отец','Брат','Сестра'].includes(p.role);
  return near&&!guestWhy359(p,at).block;
 });
 return pool.slice(0,Math.min(max,8)).map(p=>p.id);
}
function engage359(P,by){
 if(!P||P.married||s.dead)return false;
 const z=st359(),t=t359(),C=cc359(),fmt=wedCfg27580?.[C.fmt]?C.fmt:'dinner';
 const at=t+Math.max(wed359Cfg.minLead,C.lead|0),guests=defGuests359(P,fmt,at);
 const price=price359(fmt,guests.length);
 z.eng={pid:P.id,t,at,fmt,guests,pay:'month',st:'eng',n:0,by:by||'hero',cc:s.country,price,ok:true};
 decide359();
 // Отложенный разговор «Подождать · год» 275.80 о браке и пауза 316 «снова о свадьбе» больше не нужны.
 const I=s.initiatives68;if(Array.isArray(I?.wait27580))I.wait27580=I.wait27580.filter(w=>!(w&&w.id===P.id&&w.kind==='marry'));
 if(P.rom316?.marry)delete P.rom316.marry;
 relp359(P,{affection:wed359Cfg.engAff});
 mem359(P,T359.eng.mem);
 const law=typeof pairLaw27580==='function'?pairLaw27580(P):'marry';
 log(fill359(T359.eng.title,P),fill359(law==='union'?T359.eng.textUnion:T359.eng.text,P,{D:mon359(at),F:lower359(fmtName359(fmt))}),'Семья',true);
 return true;
}
// Ловим заключение брака внутри прежних путей и превращаем его в помолвку: окно фамилии — уже в день свадьбы.
function capture359(P,fn,by){
 const cap={pid:P.id,hit:false},run0=s.clock?.running,pend0=new Set(s.pending||[]);
 const MN=typeof marriageNameOptions256==='function'?marriageNameOptions256:null;
 cap359=cap;
 if(MN)marriageNameOptions256=function(p,finish){return finish();};
 let r;
 try{r=fn();}
 finally{cap359=null;if(MN&&marriageNameOptions256!==MN)marriageNameOptions256=MN;}
 if(cap.hit&&P.married){
  P.married=false;
  const m=P.memories;
  if(Array.isArray(m)&&m.length&&/(вы заключили брак|приняли предложение о браке|поженились)$/.test(String(m[m.length-1])))m.pop();
  s.pending=(s.pending||[]).filter(q=>pend0.has(q)||!(q?.type==='marriageName271'&&q.id===P.id));
  if(typeof queuedDecisionLog24!=='undefined')queuedDecisionLog24=null; /* окно фамилии снято — запись «Помолвка» не ссылается на него */
  if(s.clock)s.clock.running=run0;
  engage359(P,by);
  try{save();}catch(e){}
  try{render();}catch(e){}
 }
 return r;
}
if(B359.log)log=function(title,text,...r){
 if(cap359&&(title==='Теперь в браке'||title==='Вы приняли предложение')){cap359.hit=true;return;}
 return B359.log.call(this,title,text,...r);
};
if(B359.marriageDialog)marriageDialog=function(id,...a){
 const P=living(id);
 if(!on359()||!P||P.married||currentPartner()?.id!==P.id)return B359.marriageDialog.call(this,id,...a);
 if(engP359()?.id===P.id)return wedMenu359();
 return withShow359(t=>/^Предложить брак · /.test(t),(t,text,opts)=>({text,opts:opts.map(o=>o&&o.label==='Сделать предложение'&&!o.disabled&&typeof o.fn==='function'
  ?{...o,noTry351:true,fn:(...x)=>capture359(P,()=>o.fn(...x),'hero')}:o)}),()=>B359.marriageDialog.call(this,id,...a));
};
if(B359.respondInitiative68)respondInitiative68=function(id,accept,...a){
 const q=accept&&on359()&&typeof initiatives68==='function'?initiatives68().offers.find(x=>x.id===id):null;
 const P=q&&q.kind==='marry'?living(q.person):null;
 if(!P||P.married)return B359.respondInitiative68.call(this,id,accept,...a);
 if(engP359()?.id===P.id){q.status='accepted';try{save();}catch(e){}return true;}
 return capture359(P,()=>B359.respondInitiative68.call(this,id,accept,...a),'partner');
};
if(B359.initiativeWhy68)initiativeWhy68=function(p,kind,...a){
 if(kind==='marry'&&on359()&&p&&engP359()?.id===p.id)return fill359(T359.eng.already,p,{D:mon359(rd359().eng.at)});
 return B359.initiativeWhy68.call(this,p,kind,...a);
};
if(B359.marry85)marry85=function(P,...a){
 if(on359()&&P&&!P.married&&currentPartner()?.id===P.id){if(!engP359())engage359(P,'ult');return;}
 return B359.marry85.call(this,P,...a);
};
if(B359.ultDone85)ultDone85=function(u,...a){
 if(on359()&&u?.kind==='marry'&&engP359()?.id===u.pid)return true;
 return B359.ultDone85.call(this,u,...a);
};

// Окно свадьбы (карточка 273): дата, формат, гости, оплата.
function setEng359(fn){
 const W=rd359()?.eng;if(!W)return;
 fn(W);
 if(W.pay!=='now')W.price=price359(W.fmt,W.guests.length);
 decide359();
 try{save();}catch(e){}
 wedMenu359();
}
function wedMenu359(){
 const P=engP359();if(!P)return;
 const W=rd359().eng,T=T359.eng,t=t359(),paid=W.pay==='now',max=wedMax359(W.fmt);
 const D=mon359(W.at),short=Math.max(0,W.price-fin359(s.cash));
 const why=!paid&&short>0?fill359(T.short,P,{S:money(short)}):'';
 const pool=guestPool359(P,true),ids=new Set(pool.map(p=>p.id));
 const reopen=()=>wedMenu359();
 const dateOpts=wed359Cfg.dates.map(k=>{const at=t+k;return {label:fill359(T.date,P,{D:nom359(at)}),hint:fill359(T.dateHint,P,{K:String(k)}),disabled:at===W.at,
  fn:()=>moveEng359(at)};});
 const fmtOpts=paid?[]:['sign','dinner','party'].map(f=>({label:(W.fmt===f?'✓ ':'')+fmtName359(f),
  hint:(T27580.wed.fmtHint[f]||'')+' · '+money(price359(f,Math.min(W.guests.filter(id=>ids.has(id)).length,wedMax359(f)))),
  fn:()=>setEng359(E=>{E.fmt=f;E.guests=E.guests.slice(0,wedMax359(f));})}));
 let guests=[];
 if(!paid&&W.fmt!=='sign'){
  const spec={pool,isOn:p=>W.guests.includes(p.id),
   toggle:p=>{const E=rd359().eng;if(E.guests.includes(p.id))E.guests=E.guests.filter(x=>x!==p.id);else if(guestWhy359(p,E.at).block)return;else if(E.guests.length<max)E.guests.push(p.id);
    else if(typeof toast==='function')toast(fill359(T27580.wed.full,P,{K:String(max)}));
    E.price=price359(E.fmt,E.guests.length);decide359();try{save();}catch(e){}},
   disabled:p=>!W.guests.includes(p.id)&&guestWhy359(p,W.at).block,
   extra:p=>guestWhy359(p,W.at).why,
   label:p=>(W.guests.includes(p.id)?'✓ ':'Позвать · ')+p.name,reopen,
   othersTitle:T27580.wed.othersTitle,othersText:()=>fill359(T27580.wed.othersText,P,{G:names359(W.guests)||T27580.wed.nobody})};
  try{if(typeof guestPicker27517==='function')guests=guestPicker27517(spec).opts;}catch(e){console.error(e);}
 }
 const payLabel=fill359(T.payBtn,P,{S:money(W.price)});
 const opts=[
  ...(paid?[]:[{label:payLabel,hint:why||T.payHint,disabled:short>0,why,fn:()=>payEng359()}]),
  ...dateOpts,...fmtOpts,...guests,
  {label:T.cancel,hint:fill359(T.cancelHint,P),fn:()=>offEng359()},
  {label:T.breakBtn,hint:T.breakHint,fn:()=>{if(typeof breakup==='function')breakup(P.id);}},
  {label:T.later,fn:()=>{}}];
 const spec={kind:'wed359',area:'Семья',build:()=>{
  const card={rows:[],need:[],more:[],main:paid?[]:[payLabel],foot:[T.cancel,T.breakBtn,T.later],
   settings:[/^Дата · /,/^(✓ )?(Роспись вдвоём|Ужин с близкими|Праздник)$/,/^(✓ |Позвать · )/,'Другие…'],settingsTitle:'Дата, формат и гости'};
  card.rows.push({label:T.rowWhen,value:D});
  card.rows.push({label:T.rowFmt,value:fmtName359(W.fmt)});
  card.rows.push({label:T.rowGuests,value:names359(W.guests)||T27580.wed.nobody,note:W.fmt==='sign'?'':W.guests.length+' из '+max});
  card.rows.push({label:T.rowPrice,value:money(W.price)});
  card.rows.push({label:T.rowPay,value:paid?T.payNow:T.payMonth,note:paid?T.dateLocked:T.payMonthNote});
  card.more.push({title:'Как это устроено',text:T.more});
  return card;
 }};
 return card359(spec,()=>show(fill359(T.win,P),fill359(T.winText,P,{D}),opts));
}
function payEng359(){
 const P=engP359(),W=rd359()?.eng;if(!P||!W||W.pay==='now')return false;
 const v=W.price;
 if(!(fin359(s.cash)>=v)){if(typeof toast==='function')toast(fill359(T359.eng.short,P,{S:money(v-fin359(s.cash))}));return false;}
 if(!spend231(v,'Свадьба'))return false;
 W.pay='now';W.paidT=t359();W.amt=v;W.ok=true;
 try{save();}catch(e){}
 wedMenu359();
 return true;
}
function moveEng359(at){
 const P=engP359(),W=rd359()?.eng;if(!P||!W||at===W.at)return;
 const later=at>W.at;
 W.at=at;
 if(later){
  W.n=(W.n||0)+1;
  const hurt=W.n>wed359Cfg.postpone.free;
  if(hurt){relp359(P,{strain:wed359Cfg.postpone.strain},'other');mem359(P,T359.move.mem);}
  log(fill359(T359.move.title,P),fill359(hurt?T359.move.textHurt:T359.move.text,P,{D:mon359(at)}),'Семья',true);
 }
 setEng359(()=>{});
}
function offEng359(){
 const P=engP359(),W=rd359()?.eng;if(!P||!W)return;
 W.st='off';W.off=t359();
 let back=0;
 if(W.pay==='now'&&W.amt>0){back=Math.round(W.amt*wed359Cfg.cancel.refund);s.cash+=back;}
 relp359(P,{strain:wed359Cfg.cancel.strain},'other');
 mem359(P,T359.off.mem);
 log(fill359(T359.off.title,P),fill359(T359.off.text,P)+(back?fill359(T359.off.refund,P,{S:money(back)}):''),'Семья',true);
 try{save();}catch(e){}
 try{render();}catch(e){}
}
// Деньги в месяц свадьбы — на тике, который спишет месяц (как строки lines27514), всё или ничего. Хватит ли — решено
// в конце прошлого месяца (W.ok): остаток после месяца свадьбы (приходы − обязательные уходы − долги) не меньше цены и
// месяца расходов в запас. В прогнозе дальше первого месяца — то же правило от прогнозного остатка на начало месяца
// (at27514Cash), строки этого месяца и долги — из того же прогноза (fcd359). Нет помолвки с живым партнёром — нет и строки.
function reserve359(){return cost359()/12*wed359Cfg.reserve;}
function netMonth359(){ /* приходы − обязательные уходы месяца на нынешнем (сдвинутом) тике, без самой свадьбы */
 // Строки — те, что образ жизни 282 считает обязательными (lifestyleBase282.lines27514): сам образ жизни — доля
 // свободных денег, при свадьбе он сожмётся сам (и не кэшируется здесь с исключённой свадьбой).
 const f=typeof lifestyleBase282==='object'&&lifestyleBase282&&typeof lifestyleBase282.lines27514==='function'?lifestyleBase282.lines27514:lines27514;
 in359++;
 try{const L=f();return sum359(L.inc)-sum359(L.out);}finally{in359--;}
}
function sum359(list){return (list||[]).reduce((n,l)=>n+fin359(l?.v),0);}
function debtAt359(k){
 if(fcd359&&k>=1)return fcd359.d.reduce((n,q)=>n+fin359(q.pays[k-1]),0);
 return 0;
}
function enough359(cash,net,debt,W){return fin359(cash)+fin359(net)-fin359(debt)>=fin359(W.price)+reserve359();}
function due359(){
 const W=rd359()?.eng;if(!W||W.st!=='eng'||W.pay!=='month'||s.dead||!on359()||in359)return 0;
 if(!engP359())return 0;
 const t=t359();if(t!==W.at||W.chg?.t===t)return 0;
 if(typeof at27514Cash!=='undefined'&&Number.isFinite(at27514Cash)){
  const k=fcd359?t-fcd359.T0:0;
  return enough359(at27514Cash,netMonth359(),debtAt359(k),W)?W.price:0;
 }
 return W.ok===false?0:W.price;
}
function lines359(L){
 try{if(L&&!L.minor){const v=due359();if(v>=.5)L.out.push({id:'wed359',label:'Свадьба',v,note:'в месяц свадьбы'});}}catch(e){console.error(e);}
 return L;
}
if(typeof lifestyleBase282==='object'&&lifestyleBase282&&typeof lifestyleBase282.lines27514==='function'){
 const b=lifestyleBase282.lines27514;
 lifestyleBase282.lines27514=function(...a){return lines359(b.apply(this,a));};
}else if(typeof lines27514==='function'){const b=lines27514;lines27514=function(...a){return lines359(b.apply(this,a));};}
if(B359.forecast27514)forecast27514=function(n=6,...a){
 const W=rd359()?.eng,need=W&&W.st==='eng'&&W.pay==='month'&&on359()&&!fcd359;
 if(!need)return B359.forecast27514.call(this,n,...a);
 const T0=t359();
 try{fcd359={T0,d:typeof debts27514==='function'?debts27514(n):[]};}catch(e){fcd359=null;}
 try{return B359.forecast27514.call(this,n,...a);}finally{fcd359=null;}
};
if(B359.monthlyBudget)monthlyBudget=function(...a){
 const b=B359.monthlyBudget.apply(this,a);
 try{
  if(b&&rd359()?.eng&&typeof at27514==='function'){
   const v=at27514(1,due359);
   if(v>=.5){b.cost=fin359(b.cost)+v;if(Number.isFinite(b.free))b.free-=v;b.wed359=v;}
  }
 }catch(e){console.error(e);}
 return b;
};
function charge359(){
 const W=rd359()?.eng;if(!W||W.st!=='eng'||W.pay!=='month'||s.dead)return;
 const t=t359();if(t!==W.at||W.chg?.t===t)return;
 const v=due359();
 let pay=0;
 if(v>=.5&&fin359(s.cash)>=v){ /* всё или ничего: не хватило — роспись вдвоём, ничего не списано */
  pay=v;s.cash-=pay;s.clock.spent=fin359(s.clock.spent)+pay;if(Number.isFinite(s.clock.receiptFinance))s.clock.receiptFinance-=pay;
 }
 W.chg={t,v:pay};
}
if(typeof lifestyleBase282==='object'&&lifestyleBase282&&typeof lifestyleBase282.monthlyFinance==='function'){
 const b=lifestyleBase282.monthlyFinance;
 lifestyleBase282.monthlyFinance=function(...a){const out=b.apply(this,a);try{charge359();}catch(e){console.error(e);}return out;};
}
// Решение «хватит ли» — после всего хода (и при смене формата): остаток после следующего месяца, как прогноз.
function decide359(){
 const W=rd359()?.eng;if(!W||W.st!=='eng'||W.pay!=='month'||s.dead)return;
 if(typeof at27514!=='function'||typeof lines27514!=='function'){W.ok=fin359(s.cash)>=fin359(W.price)+reserve359();return;}
 let debt=0;
 try{debt=(typeof debts27514==='function'?debts27514(1):[]).reduce((n,q)=>n+fin359(q.pays[0]),0);}catch(e){debt=0;}
 const net=at27514(1,netMonth359),res=at27514(1,reserve359);
 W.ok=fin359(s.cash)+fin359(net)-debt>=fin359(W.price)+fin359(res);
}
// Помолвка без живого партнёра, с которым вы вместе, закрывается сразу: расстались или <его|её> не стало — запись
// с правдой о деньгах; пара уже в браке (откат на прежнюю сборку и обратно) — тихо, без списания.
function check359(){
 const W=rd359()?.eng;if(!W||W.st!=='eng'||s.dead)return;
 if(engP359())return;
 const t=t359(),X=(s.people||[]).find(p=>p?.id===W.pid);
 if(X&&X.alive!==false&&X.married&&currentPartner()?.id===X.id){W.st='closed';W.closed=t;return;}
 W.st='lost';W.lost=t;
 if(!X)return;
 const T=T359.lost,paid=W.pay==='now'&&fin359(W.amt)>0;
 log(fill359(T.title,X),fill359(X.alive===false?T.dead:T.text,X)+fill359(paid?T.paidMoney:T.noMoney,X,{S:money(fin359(W.amt))}),'Семья',true);
}
if(B359.endPair27579)endPair27579=function(P,...a){
 const r=B359.endPair27579.call(this,P,...a);
 try{const W=rd359()?.eng;if(on359()&&W&&W.st==='eng'&&P&&W.pid===P.id)check359();}catch(e){console.error(e);}
 return r;
};
if(B359.advanceMonth)advanceMonth=function(...a){const r=B359.advanceMonth.apply(this,a);try{if(on359()){check359();decide359();}}catch(e){console.error(e);}return r;};

// День свадьбы — в autonomousMonth тика W.at (после списания месяца).
function wedDay359(W){
 const t=t359();
 check359();if(W.st!=='eng')return;
 const P=engP359();
 const law=typeof pairLaw27580==='function'?pairLaw27580(P):'marry';
 if(law==='none'||law==='cert'){
  W.st='lost';W.lost=t;
  log(fill359(T359.off.title,P),String(typeof lawLine27580==='function'?lawLine27580(P):''),'Семья',true);
  return;
 }
 const cut=W.pay==='month'&&!(fin359(W.chg?.v)>0)&&W.price>0;
 const fmt=cut?'sign':W.fmt,C=wedCfg27580[fmt]||wedCfg27580.sign;
 const came=[],miss=[];
 for(const id of cut?[]:W.guests||[]){
  const g=living(id);if(!g)continue;
  const w=guestWhy359(g,t,true); /* в день свадьбы виза уже оформлена — мешает только отъезд */
  if(w.block)miss.push(g.name+' — '+w.why);else came.push(g);
 }
 P.married=true;
 mem359(P,law==='union'?T27580.law.unionMem:T27580.law.marryMem);
 if(law==='union')P.union27580={t};
 P.wed359={t};
 s.wed27580={pid:P.id,t,until:t,st:'done',fmt,guests:came.map(g=>g.id),amt:W.pay==='now'?fin359(W.amt):fin359(W.chg?.v),paid:t,at:t,done:t,v359:1};
 W.st='done';W.done=t;W.fmt0=W.fmt;W.cut=cut?1:0;
 s.mood=Math.max(0,Math.min(100,fin359(s.mood??50)+fin359(C.mood)));
 calm359(()=>{
  try{rel(P,{affection:wedCfg27580.affection});}catch(e){}
  mem359(P,T27580.wed.partnerMem);
  for(const g of came){try{rel(g,{affection:wedCfg27580.guestAff});}catch(e){}mem359(g,fill359(T27580.wed.guestMem,g));}
  if(fmt!=='sign'&&typeof parents27580==='function')for(const p of parents27580())if(!came.includes(p)&&!W.guests.includes(p.id)){try{rel(p,{strain:wedCfg27580.hurt});}catch(e){}mem359(p,T27580.wed.hurtMem);}
 });
 const G=names359(came.map(g=>g.id)),R=T27580.wed.rec;
 let text=fill359(fmt==='sign'?R.sign:fmt==='dinner'?(G?R.dinner:R.sign):(came.length>=8?R.party:G?R.partyFew:R.sign),P,{G,K:String(came.length)});
 if(cut)text+=T359.wed.cut;
 const far=came.filter(g=>(g.country||s.country)!==s.country);
 if(far.length)text+=fill359(T359.wed.abroad,P,{G:names359(far.map(g=>g.id))});
 if(miss.length)text+=fill359(T359.wed.miss,P,{X:miss.slice(0,4).join('; ')});
 log(law==='union'?T27580.law.unionTitle:T27580.wed.recTitle,text,'Семья',true);
 try{if(typeof pendingLabels24==='object'&&pendingLabels24.marriageName271)queueOnce({type:'marriageName271',id:P.id});}catch(e){}
}
function engMonth359(z){
 const W=z.eng;if(!W||W.st!=='eng')return;
 const t=t359();
 check359();if(W.st!=='eng')return;
 // Переехали в другую страну до свадьбы: цена — по ценам новой страны (до оплаты).
 if(W.cc!==s.country&&W.pay!=='now'){W.cc=s.country;W.price=price359(W.fmt,W.guests.length);}
 if(t>=W.at)wedDay359(W);
}

// ---------- 2. Союз родни — одной дорожкой со свадьбой ----------
function kinUnion359(p,P,u){
 if(!p||!P||!u||u.w359!=null||p.npcMarried54||P.npcMarried54||!(p.age>=18)||!(P.age>=18))return null;
 if(typeof planWeddingSoc270!=='function'||typeof npcPartner55!=='function'||npcPartner55(p)?.id!==P.id)return null;
 if(!(h359('ku|'+u.id)<cc359(p.country||s.country).marry))return null;
 const w=calm359(()=>planWeddingSoc270(p));
 if(!w)return null;
 u.w359=w.id;
 const near=typeof close350==='function'?close350(p)||close350(P):typeof relative2757==='function'&&relative2757(p);
 // Запись — под лимитом пар 350 (не больше pairs.year за 12 мес.): в месяц, когда уже была «Одна семья» / «Новая
 // пара», вторая запись о тех же людях не нужна.
 const lim=typeof pairOk350==='function'&&typeof st350==='function'&&(typeof on350!=='function'||on350());
 if(near&&s.age>=12&&!s.dead&&(!lim||pairOk350())){
  const n0=s.log?.length,top=s.log?.[0];
  log(fill359(T359.kin.title,p,{M:P.name}),fill359(T359.kin.text,p,{M:P.name,D:mon359(w.due)}),'Жизнь близких',false);
  if(lim&&(s.log?.[0]!==top||s.log?.length!==n0))st350().pr.push(typeof t350==='function'?t350():t359());
 }
 return w;
}
if(B359.fert335Unite)fert335Unite=function(p,...a){
 const r=B359.fert335Unite.call(this,p,...a);
 try{
  if(r&&on359()&&p&&s.family27?.unions){
   const u=[...s.family27.unions].reverse().find(u=>u.status==='together'&&(u.a===p.id||u.b===p.id));
   const P=u&&living(u.a===p.id?u.b:u.a);
   if(u&&P)kinUnion359(p,P,u);
  }
 }catch(e){console.error(e);}
 return r;
};

// ---------- 3. Свой день рождения ----------
function bm359(p){return Number.isInteger(p?.birthMonth)?p.birthMonth:Math.floor(h359('bm|'+p?.id)*12)%12;}
function heroBm359(){return Number.isInteger(s.birthMonth)?s.birthMonth:0;}
function bdOpen359(){
 if(!s||s.dead||!on359()||s.clock?.yearDue)return false;
 const d=((heroBm359()-fin359(s.clock?.month))%12+12)%12;
 return (d===1||d===2)&&s.age+1>=wed359Cfg.bday.age;
}
function bdPool359(){
 const city=residenceCity();
 return guestPool359(null,false).filter(p=>(p.city18||'')===city||p.cohabit||(typeof homeWith303==='function'&&homeWith303(p)));
}
function bdPrice359(how,n){
 const C=wed359Cfg.bday,c=cost359(),m=wedCountry27580?.[s.country]?.[0]||1;
 if(how==='party')return nice359(c*(C.base+C.guest*n)*m);
 if(how==='family')return nice359(c*C.family);
 return 0;
}
function bdMenu359(){
 if(!bdOpen359())return;
 const age=s.age+1,z=rd359(),plan=z?.bd?.age===age?z.bd:null,T=T359.bd,C=wed359Cfg.bday;
 const d=draft359For('bd',age);
 const pool=bdPool359(),ids=new Set(pool.map(p=>p.id));
 if(!d.guests)d.guests=pool.filter(p=>typeof close350==='function'?close350(p):(p.bond||0)>=60).slice(0,8).map(p=>p.id);
 d.guests=d.guests.filter(id=>ids.has(id));
 const at=t359()+((heroBm359()-fin359(s.clock.month))%12+12)%12;
 const pp=bdPrice359('party',d.guests.length),fp=bdPrice359('family',0);
 const short=v=>Math.max(0,v-fin359(s.cash));
 const reopen=()=>bdMenu359();
 let guests=[];
 if(!plan){
  const spec={pool,isOn:p=>d.guests.includes(p.id),
   toggle:p=>{if(d.guests.includes(p.id))d.guests=d.guests.filter(x=>x!==p.id);else if(!guestWhy359(p,at).block&&d.guests.length<C.max)d.guests.push(p.id);},
   disabled:p=>!d.guests.includes(p.id)&&guestWhy359(p,at).block,extra:p=>guestWhy359(p,at).why,
   label:p=>(d.guests.includes(p.id)?'✓ ':'Позвать · ')+p.name,reopen,
   othersTitle:T.othersTitle,othersText:()=>fill359(T.othersText,null,{G:names359(d.guests)||T.nobody})};
  try{if(typeof guestPicker27517==='function')guests=guestPicker27517(spec).opts;}catch(e){console.error(e);}
 }
 const pl=fill359(T.party,null,{S:money(pp)}),fl=fill359(T.family,null,{S:money(fp)});
 const opts=plan?[{label:'Закрыть',fn:()=>{}}]:[
  {label:pl,hint:short(pp)>0?fill359(T.short,null,{S:money(short(pp))}):fill359(T.partyHint,null,{K:String(d.guests.length)}),disabled:short(pp)>0||!d.guests.length,why:short(pp)>0?fill359(T.short,null,{S:money(short(pp))}):'',fn:()=>bdPick359('party',age,d.guests.slice(),pp)},
  {label:fl,hint:short(fp)>0?fill359(T.short,null,{S:money(short(fp))}):T.familyHint,disabled:short(fp)>0,why:short(fp)>0?fill359(T.short,null,{S:money(short(fp))}):'',fn:()=>bdPick359('family',age,[],fp)},
  {label:T.quiet,hint:T.quietHint,fn:()=>bdPick359('quiet',age,[],0)},
  ...guests,
  {label:T.later,fn:()=>{}}];
 const spec={kind:'bd359',area:'Семья',build:()=>({rows:[{label:T.rowAge,value:years(age),note:mon359(at)},
   ...(plan?[{label:'Как',value:fill359(T.chosen,null,{F:T['how'+plan.how.charAt(0).toUpperCase()+plan.how.slice(1)]||plan.how})}]:[{label:T.rowGuests,value:names359(d.guests)||T.nobody},{label:T.rowPrice,value:money(pp)}])],
   need:[],more:[],main:plan?[]:[pl,fl],foot:plan?['Закрыть']:[T.quiet,T.later],settings:plan?[]:[/^(✓ |Позвать · )/,'Другие…'],settingsTitle:'Гости'})};
 return card359(spec,()=>show(T.win,fill359(T.winText,null,{A:years(age)}),opts));
}
function bdPick359(how,age,guests,v){
 if(!bdOpen359()||s.age+1!==age)return false;
 if(v>0){if(!(fin359(s.cash)>=v))return false;if(!spend231(v,'День рождения'))return false;}
 st359().bd={age,how,guests,amt:v,t:t359()};
 draft359=null;
 try{save();}catch(e){}
 return true;
}
function remembers359(age){
 const P=currentPartner(),out=[];
 for(const p of s.people||[]){
  if(!p?.alive||p.id==='player'||(p.age||0)<10)continue;
  const near=P?.id===p.id||['Мать','Отец','Брат','Сестра','Ребенок','Сын','Дочь'].includes(p.role)||(['Друг','Близкий друг'].includes(p.role)&&(p.bond||0)>=55);
  if(!near)continue;
  const pr=Math.min(.97,.25+(p.bond||0)/110+(P?.id===p.id?.2:['Мать','Отец'].includes(p.role)?.15:0));
  if(h359('bdr|'+p.id+'|'+age)<pr)out.push(p);
 }
 return out.sort((a,b)=>(b.bond||0)-(a.bond||0));
}
function bday359(age){
 if(age<wed359Cfg.bday.age||s.dead)return;
 const z=st359(),t=t359(),C=wed359Cfg.bday,T=T359.bd,plan=z.bd?.age===age?z.bd:null,A=years(age);
 if(z.bdy===age)return;
 z.bdy=age;z.bd=null;
 const P=currentPartner();
 const mood=d=>{s.mood=Math.max(0,Math.min(100,fin359(s.mood??50)+d));};
 if(plan?.how==='party'){
  const came=(plan.guests||[]).map(living).filter(g=>g&&!guestWhy359(g,t).block);
  calm359(()=>{for(const g of came){try{rel(g,{affection:C.aff});}catch(e){}mem359(g,fill359(T.guestMem,g));}});
  mood(C.mood);
  log(fill359(T.titleParty,null,{A}),fill359(came.length?T.textParty:T.textPartyEmpty,null,{A,G:names359(came.map(g=>g.id))}),'Семья',true);
  return;
 }
 if(plan?.how==='family'){
  const city=residenceCity(),home=(s.people||[]).filter(p=>p.alive&&p.id!=='player'&&(P?.id===p.id||['Ребенок','Сын','Дочь','Мать','Отец'].includes(p.role))&&(p.city18||'')===city&&(p.country||s.country)===s.country);
  calm359(()=>{for(const g of home){try{rel(g,{affection:1});}catch(e){}}});
  mood(C.familyMood);
  log(fill359(T.titleFamily,null,{A}),fill359(home.length?T.textFamily:T.textFamilyAlone,null,{A,G:names359(home.map(g=>g.id))}),'Семья',true);
  return;
 }
 const who=remembers359(age);
 const forgot=P&&!who.includes(P);
 // Тихий день рождения и «в одиночестве» — запись не каждый год: круглая дата или раз в 3–5 лет (h2752).
 const gap=C.recGap[0]+Math.floor(h359('bdg|'+fin359(z.bdq))*(C.recGap[1]-C.recGap[0]+1));
 const rec=age%10===0||z.bdq==null||age-z.bdq>=gap;
 if(!who.length){
  mood(C.alone);
  if(rec){const top=s.log?.[0];log(fill359(T.titleAlone,null,{A}),fill359(T.textAlone,null,{A}),'Семья',true);if(s.log?.[0]!==top)z.bdq=age;}
  return;
 }
 mood(forgot?0:C.quiet);
 if(!rec)return;
 const top=s.log?.[0];
 log(fill359(T.titleQuiet,null,{A}),fill359(T.textQuiet,null,{A,G:names359(who.map(p=>p.id))})+(forgot?fill359(T.forgot,P):''),'Семья',true);
 if(s.log?.[0]!==top)z.bdq=age; /* отметка — только если запись дошла до «Истории» */
}
if(B359.rollYear)rollYear=function(...a){
 const age0=s?.age,dead0=s?.dead;
 const r=B359.rollYear.apply(this,a);
 try{if(on359()&&s&&!dead0&&!s.dead&&Number.isFinite(age0)&&s.age===age0+1)bday359(s.age);}catch(e){console.error(e);}
 try{if(on359()){check359();decide359();}}catch(e){console.error(e);}
 return r;
};

// ---------- 3. Новоселье ----------
function homeKey359(){
 if(typeof heroKey303==='function')return heroKey303();
 const h=s.housing||{};return [s.country,residenceCity(),h.mode,h.listing41?.id||'',h.propertyId||''].join('|');
}
function ownHome359(){
 if(typeof ownHome303==='function')return ownHome303();
 const h=s.housing||{};return !!h.active&&['rent','own'].includes(h.mode);
}
function hwOpen359(){
 const z=rd359(),H=z?.hw;
 return !!(on359()&&H&&H.st==='open'&&t359()<H.until&&homeKey359()===H.key&&!s.dead);
}
function hwPrice359(n){const C=wed359Cfg.hw;return nice359(cost359()*(C.base+C.guest*n));}
function hwMenu359(){
 if(!hwOpen359())return;
 const T=T359.hw,C=wed359Cfg.hw,at=t359()+1;
 const d=draft359For('hw',rd359().hw.t);
 const pool=guestPool359(null,false).filter(p=>(p.city18||'')===residenceCity()),ids=new Set(pool.map(p=>p.id));
 if(!d.guests)d.guests=pool.slice(0,6).map(p=>p.id);
 d.guests=d.guests.filter(id=>ids.has(id));
 const v=hwPrice359(d.guests.length),short=Math.max(0,v-fin359(s.cash));
 let guests=[];
 const spec={pool,isOn:p=>d.guests.includes(p.id),
  toggle:p=>{if(d.guests.includes(p.id))d.guests=d.guests.filter(x=>x!==p.id);else if(!guestWhy359(p,at).block&&d.guests.length<C.max)d.guests.push(p.id);},
  disabled:p=>!d.guests.includes(p.id)&&guestWhy359(p,at).block,extra:p=>guestWhy359(p,at).why,
  label:p=>(d.guests.includes(p.id)?'✓ ':'Позвать · ')+p.name,reopen:()=>hwMenu359(),
  othersTitle:T.othersTitle,othersText:()=>fill359(T.othersText,null,{G:names359(d.guests)||T.nobody})};
 try{if(typeof guestPicker27517==='function')guests=guestPicker27517(spec).opts;}catch(e){console.error(e);}
 const pl=fill359(T.party,null,{S:money(v)}),why=short>0?fill359(T.short,null,{S:money(short)}):'';
 const opts=[{label:pl,hint:why||fill359(T.partyHint,null,{K:String(d.guests.length)}),disabled:short>0||!d.guests.length,why,fn:()=>hwPick359(d.guests.slice(),v)},
  {label:T.none,fn:()=>{const H=rd359()?.hw;if(H&&H.st==='open'){H.st='none';try{save();}catch(e){}}}},...guests,{label:T.later,fn:()=>{}}];
 const spec2={kind:'hw359',area:'Семья',build:()=>({rows:[{label:T.rowGuests,value:names359(d.guests)||T.nobody},{label:T.rowPrice,value:money(v)},{label:T.rowWhen,value:mon359(at)}],
  need:[],more:[],main:[pl],foot:[T.none,T.later],settings:[/^(✓ |Позвать · )/,'Другие…'],settingsTitle:'Гости'})};
 return card359(spec2,()=>show(T.win,T.winText,opts));
}
function hwPick359(guests,v){
 if(!hwOpen359())return false;
 if(!(fin359(s.cash)>=v)||!spend231(v,'Новоселье'))return false;
 Object.assign(rd359().hw,{st:'paid',guests,amt:v,at:t359()+1});
 draft359=null;
 try{save();}catch(e){}
 return true;
}
function hwMonth359(z){
 const t=t359(),key=homeKey359(),C=wed359Cfg.hw;
 if(z.hk==null){z.hk=key;return;}
 if(key!==z.hk){
  z.hk=key;
  if(ownHome359()&&s.age>=18&&(z.hwT==null||t-z.hwT>=C.gap)){z.hw={key,t,until:t+C.months,st:'open'};z.hwT=t;}
 }
 const H=z.hw;if(!H)return;
 if(H.st==='open'&&(t>=H.until||key!==H.key))H.st='expired';
 if(H.st==='paid'&&t>=H.at){
  H.st='done';
  const came=(H.guests||[]).map(living).filter(g=>g&&!guestWhy359(g,t).block);
  calm359(()=>{for(const g of came){try{rel(g,{affection:C.aff});}catch(e){}mem359(g,fill359(T359.hw.guestMem,g));}});
  s.mood=Math.max(0,Math.min(100,fin359(s.mood??50)+C.mood));
  log(T359.hw.title,fill359(came.length?T359.hw.text:T359.hw.textEmpty,null,{G:names359(came.map(g=>g.id))}),'Семья',true);
 }
}

// ---------- 3. Прощание с партнёром ----------
function inlaws359(P){
 const par=P?.bio27?.parents||[];
 return (s.people||[]).filter(x=>x&&x.alive&&x.id!=='player'&&x.id!==P.id&&(x.age||0)>=18&&(x.country||s.country)===s.country
  &&(par.includes(x.id)||(x.bio27?.parents||[]).some(id=>par.includes(id))||(x.bio27?.parents||[]).includes(P.id)))
  .sort((a,b)=>(b.bond||0)-(a.bond||0));
}
function funGuests359(P){
 const t=t359();
 const fam=inlaws359(P),own=(s.people||[]).filter(x=>x&&x.alive&&x.id!=='player'&&x.id!==P.id&&(x.country||s.country)===s.country
  &&(['Мать','Отец','Брат','Сестра'].includes(x.role)||(['Друг','Близкий друг'].includes(x.role)&&(x.bond||0)>=55)));
 return [...new Set([...fam,...own])].filter(g=>!guestWhy359(g,t).block).slice(0,12);
}
function funPrice359(k){return nice359(cost359()*wed359Cfg.fun[k]*fin359(cc359().fun||1));}
function funMonth359(z){
 if(s.age<18)return;
 for(const p of s.people||[]){
  if(!p||p.alive!==false||!p.died54)continue;
  const F=z.fun[p.id];if(F&&F.st!=='q')continue;
  if(!(p.role==='Партнер'||p.married))continue;
  const dt=fin359(p.died54.tick);
  if(dt<z.t0||t359()-dt>wed359Cfg.fun.months){if(F)F.st='expired';continue;}
  if(F&&queued359('fun359',p.id))continue; /* окно ещё ждёт; не пришло (очередь очистили) — переспросим */
  if(!F)z.fun[p.id]={t:t359(),st:'q'};
  s.pending.push({type:'fun359',n:p.id});
 }
}
function funValid359(q){const z=rd359(),P=(s.people||[]).find(p=>p.id===q?.n);return !!(P&&P.alive===false&&['q','shown'].includes(z?.fun?.[P.id]?.st));}
function funMenu359(q){
 const P=(s.people||[]).find(p=>p.id===q.n),T=T359.fun;
 const drop=()=>{s.pending=(s.pending||[]).filter(x=>x!==q);};
 {const F=rd359()?.fun?.[P.id];if(F&&F.st==='q')F.st='shown';} /* окно показано — без ответа больше не переспрашиваем */
 const kin=inlaws359(P)[0]||null,R=kin?(typeof kinLabel2757==='function'?kinLabel2757(kin)+' — ':'')+kin.name:'';
 const full=funPrice359('full'),small=funPrice359('small'),half=Math.round(full/2);
 const sh=v=>Math.max(0,v-fin359(s.cash)),why=v=>sh(v)>0?fill359(T.short,P,{S:money(sh(v))}):'';
 const go=(how,v)=>()=>{drop();funDo359(P,how,v,kin);};
 // «Вместе»: вторую половину платят родные из своих денег (кошелёк 308) — если у них её нет, вариант серый.
 const kinCan=kin&&fin359(kin.privateCash)>=half,kinWhy=kin&&!kinCan?fill359(T.halfNo,kin,{R:kin.name}):'';
 const L={full:fill359(T.full,P,{S:money(full)}),small:fill359(T.small,P,{S:money(small)}),half:kin?fill359(T.half,P,{R,S:money(half)}):'',kin:kin?fill359(T.kin,P,{R}):''};
 const opts=[
  {label:L.full,hint:why(full)||T.fullHint,disabled:sh(full)>0,why:why(full),fn:go('full',full)},
  {label:L.small,hint:why(small)||T.smallHint,disabled:sh(small)>0,why:why(small),fn:go('small',small)},
  ...(kin?[{label:L.half,hint:why(half)||kinWhy||T.halfHint,disabled:sh(half)>0||!kinCan,why:why(half)||kinWhy,fn:go('half',half)},{label:L.kin,hint:T.kinHint,fn:go('kin',0)}]
   :[{label:T.city,hint:T.cityHint,fn:go('city',0)}])];
 const main=[sh(full)>0?null:L.full,sh(small)>0?null:L.small].filter(Boolean);
 if(main.length<2)main.push(kin?L.kin:T.city);
 const mainL=main.slice(0,2),spec={kind:'fun359',area:'Семья',build:()=>({rows:[],need:[],more:[],main:mainL,foot:opts.map(o=>o.label).filter(l=>!mainL.includes(l))})};
 return card359(spec,()=>show(fill359(T.win,P),fill359(T.winText,P),opts));
}
function funDo359(P,how,v,kin){
 const z=st359(),T=T359.fun;
 if(how==='half'&&!(kin&&fin359(kin.privateCash)>=v)){how='kin';v=0;}
 if(v>0){if(!(fin359(s.cash)>=v)||!spend231(v,'Прощание')){how=kin?'kin':'city';v=0;}}
 if(how==='half'&&kin)kin.privateCash=fin359(kin.privateCash)-v; /* вторая половина — из денег родных */
 z.fun[P.id]={t:t359(),st:'done',how,amt:v};
 const guests=funGuests359(P),fam=new Set(inlaws359(P).map(x=>x.id));
 calm359(()=>{for(const g of guests)if(fam.has(g.id)){try{rel(g,{affection:wed359Cfg.fun.aff});}catch(e){}mem359(g,T.mem);}});
 const R=kin?kin.name:'',G=names359(guests.map(g=>g.id))||T.nobody;
 const text={full:T.textFull,small:T.textSmall,half:T.textHalf,kin:T.textKin,city:T.textCity}[how]||T.textSmall;
 log(fill359(T.title,P),fill359(text,P,{G,R}),'Семья',true);
 try{save();}catch(e){}
}

// ---------- 4. Смешанные праздники ----------
function cult359(p){return p===s?(s.birthCountry||s.country):(p?.birthCountry||p?.country||s.country);}
function hol359(cc){return typeof kin339Holiday==='object'&&kin339Holiday?kin339Holiday[cc]||'':'';}
function holM359(cc){return typeof holidayM303==='function'?holidayM303(cc,s.year):11;}
function mixPair359(){
 const P=currentPartner();if(!P||!(P.cohabit||P.married)||s.age<18)return null;
 const hc=cult359(s),pc=cult359(P),H=hol359(hc),Q=hol359(pc);
 return H&&Q&&H!==Q?{P,hc,pc,H,Q}:null;
}
function mixMonth359(z){
 const m=mixPair359();
 // Пока на окно не ответили, пара помечена «ждём» (st 'q'); окна нет ни в очереди, ни у шлюза — переспрашиваем.
 if(m&&(!z.mix[m.P.id]||z.mix[m.P.id].st==='q')){
  if(!z.mix[m.P.id])z.mix[m.P.id]={t:t359(),st:'q',hc:m.hc,pc:m.pc};
  if(!queued359('mix359',m.P.id))s.pending.push({type:'mix359',n:m.P.id});
  return;
 }
 // Раз в год — праздник партнёра в его месяц (месяц ещё прежний: внутри хода месяца тик уже новый).
 if(!m)return;
 const X=z.mix[m.P.id];if(!X||!['mine','theirs','both'].includes(X.st))return;
 const key=m.P.id+'|'+s.year;
 if(z.hy[key]||fin359(s.clock.month)!==holM359(X.pc))return;
 z.hy[key]=1;
 const C=wed359Cfg.mix,Q=hol359(X.pc),T=T359.mix;
 if(X.st==='mine'){relp359(m.P,{strain:C.yearStrain},'home');mem359(m.P,fill359(T.quietMem,m.P,{P:Q}));return;}
 relp359(m.P,{affection:C.yearAff});
 if(typeof sketchOpen277!=='function'||sketchOpen277())log(fill359(T.yearTitle,m.P,{P:Q}),fill359(T.yearText,m.P,{P:Q}),'Семья',false);
}
function mixValid359(q){const m=mixPair359();return !!(m&&m.P.id===q?.n&&['q','shown'].includes(rd359()?.mix?.[m.P.id]?.st));}
function mixMenu359(q){
 const m=mixPair359(),T=T359.mix,P=m.P;
 const drop=()=>{s.pending=(s.pending||[]).filter(x=>x!==q);};
 {const X=rd359()?.mix?.[P.id];if(X&&X.st==='q')X.st='shown';} /* отметка — при показе: окно, которое не открылось, переспросим */
 const pick=st=>()=>{
  drop();
  const z=st359(),C=wed359Cfg.mix;z.mix[P.id]={t:t359(),st,hc:m.hc,pc:m.pc};
  if(st==='mine')relp359(P,{strain:C.strain},'home');else relp359(P,{affection:C.aff});
  if(st==='both')s.mood=Math.max(0,Math.min(100,fin359(s.mood??50)+C.mood));
  log(fill359(T.title,P),fill359({mine:T.textMine,theirs:T.textTheirs,both:T.textBoth}[st],P,{H:m.H,P:m.Q}),'Семья',true);
  try{save();}catch(e){}
 };
 const L={mine:fill359(T.mine,P,{H:m.H}),theirs:fill359(T.theirs,P,{P:m.Q}),both:T.both};
 const spec={kind:'mix359',area:'Семья',build:()=>({rows:[],need:[],more:[],main:[L.both,L.theirs],foot:[L.mine]})};
 return card359(spec,()=>show(fill359(T.win,P),fill359(T.winText,P,{H:m.H,P:m.Q}),
  [{label:L.both,hint:T.bothHint,fn:pick('both')},{label:L.theirs,fn:pick('theirs')},{label:L.mine,fn:pick('mine')}]));
}

// ---------- 3, 5. Личные даты и пропущенный праздник ----------
function wedTick359(P){
 if(Number.isFinite(P?.wed359?.t))return P.wed359.t;
 const W=s.wed27580;return W&&W.pid===P?.id&&W.st==='done'&&Number.isFinite(W.done)?W.done:null;
}
function pdList359(T,month,year){
 if(!s||s.dead||s.age<18)return [];
 const out=[],P=currentPartner(),z=rd359();
 if(P){
  if(P.married){const wt=wedTick359(P);if(wt!=null&&T>wt&&(T-wt)%12===0)out.push({key:'an|'+P.id+'|'+(T-wt)/12,kind:'an',p:P,n:(T-wt)/12});}
  else{const pt=z?.pt?.[P.id];if(Number.isFinite(pt)&&pt>=0&&T>pt&&(T-pt)%12===0&&wed359Cfg.pd.met.includes((T-pt)/12))out.push({key:'mt|'+P.id+'|'+(T-pt)/12,kind:'mt',p:P,n:(T-pt)/12});}
  if(bm359(P)===month)out.push({key:'pb|'+P.id+'|'+year,kind:'pb',p:P});
 }
 for(const p of s.people||[])if(p?.alive&&['Мать','Отец'].includes(p.role)&&(p.country||s.country)===s.country&&(p.bond||0)>=40&&bm359(p)===month)out.push({key:'pb|'+p.id+'|'+year,kind:'pb',p});
 return out;
}
function pdNow359(){return on359()?pdList359(t359(),fin359(s.clock?.month),s.year).filter(x=>!rd359()?.dt?.[x.key]):[];}
function pdTitle359(x,T=T359.pd){
 const A=x.n!=null?years(x.n):'';
 return x.kind==='an'?fill359(T.anItem,x.p,{A}):x.kind==='mt'?fill359(T.mtItem,x.p,{A}):fill359(T.pbItem,x.p);
}
function pdPrice359(k){const m=wedCountry27580?.[s.country]?.[0]||1;return nice359(cost359()*wed359Cfg.pd[k]*m);}
function pdMenu359(key){
 const x=pdNow359().find(y=>y.key===key);if(!x)return;
 const T=T359.pd,P=x.p,A=x.n!=null?years(x.n):'',partner=currentPartner()?.id===P.id;
 const gift=pdPrice359('gift'),dinner=pdPrice359('dinner');
 const sh=v=>Math.max(0,v-fin359(s.cash)),why=v=>sh(v)>0?fill359(T.short,P,{S:money(sh(v))}):'';
 const L={gift:fill359(T.gift,P,{S:money(gift)}),dinner:fill359(x.kind==='pb'?T.party:T.dinner,P,{S:money(dinner)})};
 const opts=[{label:L.gift,hint:why(gift)||T.giftHint,disabled:sh(gift)>0,why:why(gift),fn:()=>pdDo359(key,'gift',gift)},
  ...(partner||x.kind!=='pb'?[{label:L.dinner,hint:why(dinner)||(x.kind==='pb'?T.partyHint:T.dinnerHint),disabled:sh(dinner)>0,why:why(dinner),fn:()=>pdDo359(key,'dinner',dinner)}]:[]),
  ...(!partner?[{label:T.call,hint:T.callHint,fn:()=>pdDo359(key,'call',0)}]:[]),
  {label:T.skip,fn:()=>pdDo359(key,'skip',0)}];
 const text=fill359(x.kind==='an'?T.anText:x.kind==='mt'?T.mtText:T.pbText,P,{A});
 const mainL=[L.gift,partner||x.kind!=='pb'?L.dinner:T.call],spec={kind:'pd359',area:'Семья',build:()=>({rows:[],need:[],more:[],main:mainL,foot:opts.map(o=>o.label).filter(l=>!mainL.includes(l))})};
 return card359(spec,()=>show(pdTitle359(x),text,opts));
}
function pdDo359(key,how,v){
 const x=pdNow359().find(y=>y.key===key);if(!x)return false;
 if(v>0&&(!(fin359(s.cash)>=v)||!spend231(v,x.kind==='pb'?'Подарок':'Годовщина')))return false;
 const z=st359(),P=x.p,T=T359.pd,C=wed359Cfg.pd,A=x.n!=null?years(x.n):'';
 z.dt[key]=how;pdTrim359(z);
 if(how==='skip'){pdMiss359(x,true);try{save();}catch(e){}return true;}
 relp359(P,{affection:how==='dinner'?C.aff:how==='gift'?C.giftAff:C.callAff});
 const title=x.kind==='an'?fill359(T.anTitle,P,{A}):x.kind==='mt'?fill359(T.mtTitle,P,{A}):fill359(T.pbTitle,P);
 const text=how==='gift'?T.textGift:how==='call'?T.textCall:x.kind==='pb'?T.textParty:T.textDinner;
 log(title,fill359(text,P),'Семья',true);
 try{save();}catch(e){}
 return true;
}
function pdTrim359(z){const k=Object.keys(z.dt);if(k.length>wed359Cfg.keep)for(const x of k.slice(0,k.length-wed359Cfg.keep))delete z.dt[x];}
// Забыли или решили не отмечать: обида — по чертам человека (277.2), иначе по доле.
function hurtK359(p,kind){
 const ids=(typeof traitsOn2772!=='function'||traitsOn2772())?(p.character43?.ids||[]):[];
 if(ids.some(i=>wed359Traits.hurt.includes(i)))return 1;
 if(ids.some(i=>wed359Traits.calm.includes(i)))return 0;
 const partner=currentPartner()?.id===p.id;
 return kind==='mt'?.3:partner?.55:.25;
}
function pdMiss359(x,chosen){
 const z=st359(),P=x.p,T=T359.pd,C=wed359Cfg.pd;
 if(!chosen)z.dt[x.key]='miss';
 pdTrim359(z);
 if(!(h359('miss|'+x.key)<hurtK359(P,x.kind)))return false;
 const partner=currentPartner()?.id===P.id,t=t359(),fg=z.fg??={};
 // Партнёр обижается за забытую дату не чаще раза в год, родитель — раз в три года: иначе это шум.
 if(fg[P.id]!=null&&t-fg[P.id]<(partner?C.gapPartner:C.gapKin))return false;
 fg[P.id]=t;
 relp359(P,{strain:partner?C.hurt:C.hurtSoft},partner?'cold':null);
 mem359(P,fill359(T.missMem,P,{E:T.ev[x.kind]}));
 // 361: обида — как была, запись реже: о партнёре раз в recPartner мес., о родителе раз в recKin, любая «Забыли» (359 и
 // 361) — не чаще раза в recAll; вариант текста не тот же, что в прошлый раз о том же человеке.
 const lr=fg['r'+P.id];
 if(lr!=null&&t-lr<(partner?fin359(C.recPartner):fin359(C.recKin))||t-forgotLast359()<fin359(C.recAll))return true;
 const L=x.kind==='an'?T.missAn:x.kind==='mt'?T.missMt:T.missPb,list=Array.isArray(L)?L:[L];
 let i=Math.floor(h359('mt|'+x.key)*list.length)%list.length;if(list.length>1&&list[i]===fg['t'+P.id])i=(i+1)%list.length;
 const top=s.log?.[0];
 log(fill359(T.missTitle,P),fill359(list[i],P),'Семья',false);
 if(s.log?.[0]!==top){fg['r'+P.id]=t;fg['t'+P.id]=list[i];fg.rAll=t;}
 return true;
}
// 361: когда последний раз писали «Забыли» (359 — о партнёре и родителях, 361 — о детях и близких): общий потолок.
function forgotLast359(){
 const a=[s?.wed359?.fg?.rAll,s?.bday361?.fg?.kAll,s?.bday361?.fg?.cAll].filter(Number.isFinite);
 return a.length?Math.max(...a):-1e9;
}
function pdMonth359(z){
 const t=t359();
 // Пара: месяц начала — для годовщины пары (с этой сборки; у давних пар — неизвестно).
 const P=currentPartner();
 if(P&&z.pt[P.id]==null)z.pt[P.id]=t-1<=z.t0?-1:t-1;
 if(t-1<=z.t0)return;
 for(const x of pdList359(t-1,fin359(s.clock.month),s.year))if(!z.dt[x.key])pdMiss359(x,false);
}

// ---------- Месяц ----------
function month359(){
 const z=st359();
 engMonth359(z);
 hwMonth359(z);
 funMonth359(z);
 mixMonth359(z);
 pdMonth359(z);
}
if(B359.autonomousMonth)autonomousMonth=function(...a){
 const out=B359.autonomousMonth.apply(this,a);
 try{if(on359()&&s&&!s.dead)month359();}catch(e){console.error(e);}
 return out;
};

// ---------- «Ожидают ответа» ----------
function items359(){
 if(!s||s.dead||!on359())return [];
 const out=[],z=rd359();
 const P=engP359();
 if(P){const W=z.eng;out.push({ref:{kind:'w359',id:'eng'},q:{person:P.id,kind:'w359',status:'offered'},title:fill359(T359.eng.item,P),note:fill359(T359.eng.note,P,{D:mon359(W.at),F:lower359(fmtName359(W.fmt))}),expires:W.at});}
 if(bdOpen359()&&!(z?.bd?.age===s.age+1)){const d=((heroBm359()-fin359(s.clock.month))%12+12)%12;out.push({ref:{kind:'w359',id:'bd'},q:{person:'player',kind:'w359',status:'offered'},title:T359.bd.item,note:fill359(T359.bd.note,null,{D:mon359(t359()+d)}),expires:t359()+d});}
 if(hwOpen359())out.push({ref:{kind:'w359',id:'hw'},q:{person:'player',kind:'w359',status:'offered'},title:T359.hw.item,note:T359.hw.note,expires:z.hw.until});
 for(const x of pdNow359())out.push({ref:{kind:'w359',id:x.key},q:{person:x.p.id,kind:'w359',status:'offered'},title:pdTitle359(x),note:x.kind==='mt'?fill359(T359.pd.mtNote,x.p,{A:years(x.n)}):x.kind==='an'?T359.pd.anNote:T359.pd.pbNote,expires:t359()+1});
 return out.filter(it=>!(typeof snoozed270==='function'&&snoozed270(it.ref,it.q)));
}
if(B359.decisionItems24)decisionItems24=function(...a){
 const list=B359.decisionItems24.apply(this,a);
 try{
  const add=items359();
  if(!Array.isArray(list)||!add.length)return list;
  const i=list.findIndex(x=>x?.ref?.kind==='thought2771');
  return i>=0?[...list.slice(0,i),...add,...list.slice(i)]:[...list,...add];
 }catch(e){console.error(e);return list;}
};
if(B359.decisionRecord24)decisionRecord24=function(ref,...a){return ref?.kind==='w359'?{person:items359().find(i=>i.ref.id===ref.id)?.q.person??'player',kind:'w359',status:'offered'}:B359.decisionRecord24.call(this,ref,...a);};
if(B359.decisionActive24)decisionActive24=function(ref,...a){return ref?.kind==='w359'?items359().some(i=>i.ref.id===ref.id):B359.decisionActive24.call(this,ref,...a);};
if(B359.openDecision24)openDecision24=function(kind,id,...a){
 if(kind!=='w359')return B359.openDecision24.call(this,kind,id,...a);
 return id==='eng'?wedMenu359():id==='bd'?bdMenu359():id==='hw'?hwMenu359():pdMenu359(id);
};
if(B359.dismissKind59)dismissKind59=function(ref,...a){return ref?.kind==='w359'?(decisionActive24(ref)?'snooze':null):B359.dismissKind59.call(this,ref,...a);};
if(B359.topic270)topic270=function(ref,q,...a){return ref?.kind==='w359'?'w359:'+String(ref.id).split('|').slice(0,2).join('|'):B359.topic270.call(this,ref,q,...a);};

// «в союзе» вместо «в браке» в профиле; помолвка — строкой «Отношения».
if(B359.bioRows)bioRows=function(...a){
 const rows=B359.bioRows.apply(this,a);
 try{
  if(on359()&&Array.isArray(rows)){
   const r=rows.find(x=>x?.[0]==='marital'),sp=(s.people||[]).find(p=>p.married&&p.alive),P=engP359();
   if(r&&sp?.union27580)r[2]=fill359(T359.profile.union,sp);
   else if(r&&!sp&&P)r[2]=fill359(T359.profile.eng,P);
  }
 }catch(e){console.error(e);}
 return rows;
};

// Продолжение 274: помолвка и свои даты — дела прежнего героя.
if(B359.transformLife274)transformLife274=function(F,O,...rest){
 const out=B359.transformLife274.call(this,F,O,...rest);
 try{if(F&&F!==O&&F.wed359)delete F.wed359;}catch(e){console.error(e);}
 return out;
};
