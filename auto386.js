'use strict';
// 386 «Личная жизнь сама и живёт сам» (решение владелицы 19–20.12). Числа и слова — auto386-data.js.
//
// На «Самостоятельности» 325 «немного» и «заметно» взрослый герой сам:
//  • в личной жизни (раз в несколько месяцев, h2752 × черты auto.out/auto.home × настроение): включает поиск знакомств
//    (кнопка «Включить романтический поиск», romance18), идёт на встречу с кандидатом из поиска (startDate18), зовёт на
//    свидание знакомого, которого к нему тянет (want87 275.87; planMeeting53), после двух свиданий с искрой предлагает
//    встречаться (окно «Обсудить отношения» — askPair316), в паре — жить вместе к себе (requestHousehold54 323; к партнёру —
//    только «Свои планы» 385, там прогноз), через несколько лет — предложение брака (окно «Предложить брак» — askMarry316;
//    на «немного» помолвка 359 сразу росписью вдвоём);
//  • в быту: при усталости от 85 и свободной неделе — «Восстановить силы» (assign('rest')), при болезни без выбранного
//    лечения — окно 284 (по страховке; со счётом и платная клиника — только «заметно» и по карману), раз в несколько
//    месяцев — пишет близкому, с кем давно не было связи (write27543), не больше одной такой записи в месяц.
// Каждый шаг — та же функция, что кнопка, с её проверками и её числом (шанс = исход): окно открывается тихо (show
// перехвачен), вариант находится по подписи и нажимается его fn; прежний Math.random — под calm386 (h2752).
// Не делает: при окне в очереди, при предложении партнёра того же вида, при плане 385 о том же, в отъезде, на службе,
// под стражей, в трауре (партнёр умер меньше года назад), с ребёнком до года, при болезни (кроме врача), до 18 лет.
// Состояние s.auto386 заводит только месяц; отрисовка не пишет; продолжение 274 его снимает.
// Под navigator.webdriver без window.__auto386On всё выключено.
const B386={};
for(const k of ['autonomousMonth','transformLife274','gate276','toast','autoMenu325','cc359'])
 B386[k]=typeof window[k]==='function'?window[k]:null;
const C386=auto386Cfg,T386=auto386T;
const Z386={dec:0,nofit:0,sign:0};

function wd386(){try{return !!navigator.webdriver;}catch(e){return false;}}
function on386(){
 if(!s||s.dead||!s.clock)return false;
 try{if(wd386()&&!window.__auto386On)return false;}catch(e){}
 return true;
}
function h386(k){return typeof h2752==='function'?h2752('386|'+k):.5;}
function t386(){return s?.clock?.ticks??0;}
function fin386(v,d=0){v=Number(v);return Number.isFinite(v)?v:d;}
function lvl386(){try{return typeof lvl325==='function'?lvl325():'off';}catch(e){return 'off';}}
function lvOk386(kind){return (C386.levels[kind]||[]).includes(lvl386());}
function monthCost386(){try{return Math.max(1,c().cost/12);}catch(e){return 1;}}
function calm386(key,fn){
 const keep=Math.random;let a=(Math.floor(h386('calm|'+key)*4294967296)^0x386)>>>0;
 Math.random=function(){a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return((t^(t>>>14))>>>0)/4294967296;};
 try{return fn();}finally{Math.random=keep;}
}
function fill386(t,o={}){
 const f=s?.gender==='f';
 return String(t??'').replace(/\[([^\[\]|]*)\|([^\[\]]*)\]/g,(m,a,b)=>f?b:a).replace(/\{([A-Z])\}/g,(m,k)=>o[k]??'');
}
function rd386(){return s?.auto386||null;}
function st386(){
 const z=s.auto386??={v:386,t0:t386(),n:{},hist:[],y:null,loveNext:null,restT:null,contactT:null,srchOn:null,srchOff:null};
 z.n??={};z.hist??=[];
 return z;
}
// Запись «Вы решили сами · …» — контекст режиссёра (auto386 — ответ, auto386o — обычное).
function log386(z,k,o,src='auto386'){
 const X=fill386(T386.what[k],o),W=fill386(T386.why[k]),tk=o.ok===false&&T386.text[k+'No']?k+'No':k;
 const on=typeof ctx277!=='undefined'&&Array.isArray(ctx277);
 if(on)ctx277.push(src);
 try{log(fill386(T386.title,{X}),fill386(T386.text[tk],{...o,W}),'Решение');}
 finally{if(on){const i=ctx277.lastIndexOf(src);if(i>=0)ctx277.splice(i,1);}}
 z.n[k]=fin386(z.n[k])+1;
 if(!z.y||z.y.a!==s.age)z.y={a:s.age,n:0};
 z.y.n++;
 z.hist.push({k,t:t386(),id:o.id||null});
 if(z.hist.length>C386.keepHist)z.hist.splice(0,z.hist.length-C386.keepHist);
}
function trait386(k){try{return typeof trait2772==='function'?fin386(trait2772(s,k),1):1;}catch(e){return 1;}}
// Дома ли (не в отъезде, не на службе, не под стражей, не в отпуске за свой счёт).
function home386(){
 try{if(typeof heroAt278==='function'&&heroAt278(t386()).at!=='home')return false;}catch(e){}
 try{if(typeof courtCustody94==='function'&&courtCustody94())return false;}catch(e){}
 return true;
}
function ill386(){
 if(s.illness)return true;
 try{if(typeof sickNow92==='function'&&sickNow92())return true;}catch(e){}
 const inj=s.incidents56?.injury;
 return !!(inj&&!(Number.isFinite(inj.ends)&&inj.ends<=t386()));
}
function weekFits386(hours){
 if(!(hours>0))return true;
 try{return typeof gateNumbers276!=='function'||typeof week276!=='function'||gateNumbers276(week276(),{hours}).fits;}catch(e){return false;}
}

// ---------- тихий шаг: без окон недели, тостов и отрисовки ----------
if(B386.gate276)gate276=function(item,...rest){
 if(Z386.dec>0&&item&&item.hours>0){
  if(!weekFits386(item.hours)){Z386.nofit=1;return false;}
  return true;
 }
 return B386.gate276.call(this,item,...rest);
};
if(B386.toast)toast=function(...a){if(Z386.dec>0)return;return B386.toast.apply(this,a);};
// На «немного» помолвка 359 — сразу роспись вдвоём (как 382).
if(B386.cc359)cc359=function(...a){const C=B386.cc359.apply(this,a);return Z386.sign&&C?{...C,fmt:'sign'}:C;};
function quiet386(key,fn){
 const r0=typeof render==='function'?render:null;
 if(r0)render=function(){};
 Z386.dec++;Z386.nofit=0;
 let out,was=false;
 try{was=typeof $==='function'&&!!$('#modal')?.open;}catch(e){}
 try{out=calm386(key,fn);}
 catch(e){console.error(e);out=false;}
 finally{
  Z386.dec--;if(r0)render=r0;
  try{if(!was&&typeof $==='function'&&$('#modal')?.open&&!(s.pending||[]).length)closeModal();}catch(e){}
 }
 return out;
}
// Окно, которое открывает кнопка игрока: show перехвачен, вариант с подписью re (не серый) нажимается — его fn.
function press386(open,re){
 const sh=show;let got=null;
 show=function(title,text,opts){
  if(got===null)got=(opts||[]).find(o=>o&&!o.disabled&&re.test(String(o.label||'')))||false;
 };
 try{open();}finally{show=sh;}
 if(!got||typeof got.fn!=='function')return false;
 return got.fn()!==false;
}

// ---------- личная жизнь ----------
function mourn386(){
 const t=t386();
 return (s.people||[]).some(p=>p&&p.alive===false&&p.died54&&(p.married||p.role==='Партнер')&&t-fin386(p.died54.tick,-1e9)<C386.love.mourn);
}
function baby386(){
 return (s.people||[]).some(p=>p&&p.alive!==false&&p.role==='Ребенок'&&fin386(p.age,99)*12<C386.love.baby);
}
function loveOk386(){
 if(!lvOk386('love')||fin386(s.age)<C386.age||s.orientation==='ace')return false;
 if((s.pending||[]).length||!home386()||ill386()||mourn386()||baby386())return false;
 return true;
}
function moodMul386(){const [a,b]=C386.love.mood;return a+(b-a)*Math.max(0,Math.min(1,fin386(s.mood,50)/100));}
function iniOpen386(P,kind){return (s.initiatives68?.offers||[]).some(q=>q&&q.status==='offered'&&q.person===P.id&&(!kind||q.kind===kind));}
function plan385of386(k){try{return rd385?.()?.plan?.k===k;}catch(e){return false;}}
function want386(p){try{return typeof want87==='function'?fin386(want87(p)):50;}catch(e){return 0;}}
function elig386(p){try{return typeof romanceEligible18==='function'&&romanceEligible18(p);}catch(e){return false;}}

function together386(P){
 if(P.cohabit||s.housing?.occupant===P.id||iniOpen386(P))return false;
 if(plan385of386('together')||s.lease27576?.to==='partner377'||s.move377?.far)return false;
 if((s.year-fin386(P.partnerSince,s.year))*12<C386.together.months)return false;
 if(typeof heroCohabitWhy323!=='function'||heroCohabitWhy323(P))return false;
 const v0=P.cohabit;
 quiet386('tog|'+P.id+'|'+t386(),()=>requestHousehold54('cohabit',true));
 return {k:'together',id:P.id,N:P.name,ok:P.cohabit!==v0};
}
function marry386(P){
 if(P.married||iniOpen386(P,'marry'))return false;
 if(s.wed359?.eng&&s.wed359.eng.st==='eng')return false;
 if(s.year-fin386(P.partnerSince,s.year)<C386.marry.years)return false;
 try{
  const R=typeof romance316Country!=='undefined'?romance316Country[s.country]:null,w=R?.wed;
  if(w&&fin386(s.age)<fin386(w[s.gender==='f'?1:0],25)-C386.marry.early)return false;
 }catch(e){}
 try{if(typeof marryWhy316==='function'&&marryWhy316(P))return false;}catch(e){}
 if(typeof marriageDialog!=='function')return false;
 Z386.sign=lvl386()==='much'?0:1;
 let ok;
 try{ok=quiet386('marry|'+P.id+'|'+t386(),()=>press386(()=>marriageDialog(P.id),/^Сделать предложение/));}
 finally{Z386.sign=0;}
 return ok?{k:'marry',id:P.id,N:P.name}:false;
}
function pair386(){
 if(typeof proposeRelationship18!=='function'||typeof romanceState18!=='function'||romanceState18().format!=='relationship')return false;
 const L=(s.people||[]).filter(p=>p&&p.alive!==false&&elig386(p)&&p.romance18?.mutual&&fin386(p.romance18.dates)>=C386.love.dates);
 for(const p of L){
  try{if(typeof why316==='function'&&why316(p,'pair'))continue;}catch(e){}
  const ok=quiet386('pair|'+p.id+'|'+t386(),()=>press386(()=>proposeRelationship18(p.id),/^Предложить (встречаться|отношения)/));
  if(ok)return {k:'pair',id:p.id,N:p.name};
 }
 return false;
}
function date386(){
 if(typeof planMeeting53!=='function'||typeof meetingWhy53!=='function')return false;
 const much=lvl386()==='much';
 const L=(s.people||[]).filter(p=>p&&p.alive!==false&&elig386(p)&&want386(p)>=C386.love.want)
  .sort((a,b)=>want386(b)-want386(a)||String(a.id).localeCompare(String(b.id)));
 for(const p of L){
  let kind=C386.date.some;
  if(much){
   const K=meetingKinds53[C386.date.much],fee=K?c().cost*K.fee:0;
   let free=0;try{free=expenseAvailable231();}catch(e){}
   if(K&&!meetingWhy53(p,C386.date.much).length&&free>=fee+C386.date.reserve*monthCost386())kind=C386.date.much;
  }
  if(meetingWhy53(p,kind).length)continue;
  if(!weekFits386(fin386(meetingKinds53[kind]?.hours,2)))continue;
  const n0=(s.clock.tasks||[]).length;
  quiet386('date|'+p.id+'|'+t386(),()=>planMeeting53(p.id,kind));
  return {k:'date',id:p.id,N:p.name,ok:(s.clock.tasks||[]).length>n0};
 }
 return false;
}
function search386(z){
 if(typeof romanceState18!=='function'||typeof startDate18!=='function')return false;
 const r=romanceState18(),t=t386();
 // Вы выключили поиск, который включил герой, — он его больше не включает.
 if(z.srchOn!=null&&!r.search){z.srchOff=t;z.srchOn=null;}
 if(r.search){
  const p=(r.pool||[]).find(p=>p&&elig386(p)&&!(p.expires18<t)&&!(t<fin386(p.romance18?.after))&&!(s.clock.tasks||[]).some(q=>['romanceDate18','date'].includes(q.kind)&&[q.candidateId,q.targetId].includes(p.id)));
  if(!p||!weekFits386(3))return false;
  const n0=(s.clock.tasks||[]).length;
  quiet386('meet|'+p.id+'|'+t,()=>startDate18(p.id));
  return (s.clock.tasks||[]).length>n0?{k:'meet',id:p.id,N:p.name}:false;
 }
 if(z.srchOff!=null||currentPartner())return false;
 quiet386('srch|'+t,()=>{r.search=true;if(typeof refreshRomance18==='function')refreshRomance18();});
 z.srchOn=t;
 return {k:'search'};
}
function love386(z){
 if(!loveOk386())return;
 const t=t386();
 if(z.loveNext!=null&&t<z.loveNext)return;
 const p=Math.min(.9,C386.love.p*trait386('auto.out')*trait386('auto.home')*moodMul386());
 if(!(h386('love|'+t)<p))return;
 const P=typeof currentPartner==='function'?currentPartner():null;
 let r=false;
 if(P){if(P.alive===false||fin386(P.age)<18)return;r=together386(P)||marry386(P);}
 else r=pair386()||date386()||search386(z);
 if(!r)return;
 const [g0,g1]=C386.love.gap;
 z.loveNext=t+g0+Math.floor(h386('gap|'+t)*(g1-g0+1));
 log386(z,r.k,{N:r.N||'',id:r.id,ok:r.ok});
}

// ---------- быт ----------
function rest386(z){
 const t=t386();
 if(fin386(s.clock.fatigue)<C386.rest.fatigue||(z.restT!=null&&t-z.restT<C386.rest.gap))return;
 if(!home386()||(s.pending||[]).length)return;
 if((s.clock.tasks||[]).some(q=>q&&q.kind==='rest'&&!['completed','cancelled'].includes(q.state)))return;
 const d=typeof duties!=='undefined'&&duties.rest||{hours:2};
 if(!weekFits386(fin386(d.hours,2)))return;
 quiet386('rest|'+t,()=>assign('rest'));
 if(!(s.clock.tasks||[]).some(q=>q&&q.kind==='rest'&&!['completed','cancelled'].includes(q.state)))return;
 z.restT=t;
 log386(z,'rest',{},'auto386o');
}
function doctor386(z){
 const a=s.illness,t=t386();
 if(!a||a.treated||typeof illnessWindow284!=='function'||!home386())return;
 if(t-fin386(s.lastIllnessTick,t)<1)return; // месяц — вам решить самим
 let W;try{W=illnessWindow284(a);}catch(e){return;}
 const opts=(W?.opts||[]).filter(o=>o&&!o.disabled&&typeof o.fn==='function');
 let Q=null;try{Q=quote284(careOf284(a.name,a.severity));}catch(e){}
 const much=lvl386()==='much',cash=fin386(s.cash),res=C386.ill.reserve*monthCost386();
 let pick=null;
 const clinic=opts.find(o=>/^Платная клиника · /.test(o.label)),ins=opts.find(o=>/^(Обратиться к врачу · по страховке|Государственная больница)$/.test(o.label)),
  noIns=opts.find(o=>/^Обратиться к врачу · /.test(o.label)&&o!==ins);
 const insPay=fin386(Q?.ins?.pay);
 if(much&&clinic&&Q?.paid&&cash>=fin386(Q.paid.pay)+res)pick=clinic;
 else if(ins&&(insPay<.5||(much&&cash>=insPay)))pick=ins;
 else if(much&&noIns&&Q&&cash>=fin386(Q.P)+res)pick=noIns;
 if(!pick)return;
 quiet386('doc|'+t,()=>pick.fn());
 if(!s.illness?.treated)return;
 log386(z,'doctor',{},'auto386o');
}
function contact386(z){
 const t=t386();
 if(z.contactT!=null&&t-z.contactT<C386.contact.gap)return;
 if(!home386()||typeof write27543!=='function'||typeof contactTick27527!=='function')return;
 if(!(h386('contact|'+t)<C386.contact.p))return;
 const L=(s.people||[]).filter(p=>{
  if(!p||p.alive===false||!p.id)return false;
  try{if(typeof close350==='function'&&!close350(p))return false;}catch(e){return false;}
  try{if(typeof archived27527==='function'&&archived27527(p))return false;}catch(e){}
  try{if(typeof busy278==='function'&&busy278(p,t))return false;}catch(e){}
  if(p.id===currentPartner()?.id||p.cohabit||s.housing?.occupant===p.id)return false;
  return t-fin386(contactTick27527(p),-1e9)>=C386.contact.months;
 }).sort((a,b)=>fin386(contactTick27527(a),-1e9)-fin386(contactTick27527(b),-1e9));
 const p=L[0];if(!p)return;
 const ok=quiet386('con|'+p.id+'|'+t,()=>write27543(p.id));
 if(!ok)return;
 z.contactT=t;
 log386(z,'contact',{N:p.name,id:p.id},'auto386o');
}
function life386(z){
 if(!lvOk386('life')||fin386(s.age)<C386.age)return;
 try{doctor386(z);}catch(e){console.error(e);}
 try{rest386(z);}catch(e){console.error(e);}
 try{contact386(z);}catch(e){console.error(e);}
}

// ---------- месяц ----------
function month386(){
 if(!on386())return;
 if(lvl386()==='off'||fin386(s.age)<C386.age)return;
 const z=st386(),t=t386();
 if(z.mt===t)return;
 z.mt=t;
 life386(z);
 try{love386(z);}catch(e){console.error(e);}
}
if(B386.autonomousMonth)autonomousMonth=function(...a){
 const out=B386.autonomousMonth.apply(this,a);
 try{month386();}catch(e){window.__err386=String(e&&e.stack||e);console.error(e);}
 return out;
};

// ---------- продолжение ----------
if(B386.transformLife274)transformLife274=function(F,O,...rest){
 const out=B386.transformLife274.call(this,F,O,...rest);
 try{if(F&&typeof F==='object')delete F.auto386;}catch(e){}
 return out;
};

// ---------- «Настройки» → «Самостоятельность» ----------
if(B386.autoMenu325)autoMenu325=function(...a){
 const sh=show;
 show=function(title,text,opts,...rest){
  try{
   if(s&&typeof T325==='object'&&title===T325.title&&on386()){
    const y=s.auto386?.y,n=y&&y.a===s.age?fin386(y.n):0;
    text=String(text??'')+'\n'+T386.settings+' '+(n?fill386(T386.year,{X:n}):T386.yearNone);
   }
  }catch(e){}
  return sh.call(this,title,text,opts,...rest);
 };
 try{return B386.autoMenu325.apply(this,a);}finally{show=sh;}
};
