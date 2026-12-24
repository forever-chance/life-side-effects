'use strict';
// 361 «Дни рождения детей и подарки» (то, что 359 «Свадьба и свои праздники» оставила: день рождения детей героя и
// подарки от людей в ответ).
// 1. День рождения вашего ребёнка до 18 — пункт «Ожидают ответа» в его месяц. Живёт с вами: праздник дома с друзьями,
//    детский центр или кафе, поездка на день, тихо в семье, только подарок, подростку — деньги на праздник, «Не отмечать»;
//    «Спросить, чего хочется», если вы этого не знаете. Цена — то, что спишется сейчас (spend231); часы подготовки —
//    делом на месяц через окно «Неделя не сходится» (gate276); отмена дела в расписании возвращает деньги (275.73).
//    Живёт у второго родителя (275.81) или не с вами — позвонить, отправить подарок, по графику встреч 341 — «Забрать на
//    выходные». Реакция — по возрасту, чертам и тому, чего ребёнок хотел (увлечения child55, черты 277.2), h2752.
//    Не ответили за месяц — «Забыли»: обида по возрасту (не младенцу), запись о том же ребёнке не чаще раза в 2 года.
// 2. Ваш день рождения в детстве (3–17, у родителей): родители решают сами — по деньгам семьи (ступень 298) и типу
//    родителя 289; платят родители (payExpense23). Иногда за месяц — окно «Скоро день рождения»: просьба с числом на
//    кнопке (= исход, h2752). Запись — зарисовка, не каждый год (круглые для детства годы, иначе раз в 2–4 года).
// 3. Подарки людей вам: на день рождения (359: гости, с близкими, кто вспомнил) и на свадьбу 359 (гости и родные, кто не
//    приехал) — деньгами из кошелька человека 308 (по курсу, с запасом ему самому) или вещью (только текст); кто далеко —
//    переводом или посылкой. Дописка к записи праздника. Деньги разовые: заранее неизвестны, в прогнозе их нет.
// 4. Дни рождения близких (братья и сёстры, взрослые дети, друзья от близости 70; партнёра и родителей ведёт 359):
//    поздравить, подарок, «Не в этот раз»; не больше двух пунктов в месяц; забыли — обида по чертам, редко.
// Отрисовка и окна не пишут, случайные числа игры не тратятся (h2752; rel — под calm282). Под navigator.webdriver без
// window.__bday361On всё выключено. Старое сохранение — снимок в первом месяце. Продолжение 274 состояние снимает.
const B361={
 log:typeof log==='function'?log:null,
 autonomousMonth:typeof autonomousMonth==='function'?autonomousMonth:null,
 rollYear:typeof rollYear==='function'?rollYear:null,
 finishTask:typeof finishTask==='function'?finishTask:null,
 decisionItems24:typeof decisionItems24==='function'?decisionItems24:null,
 decisionRecord24:typeof decisionRecord24==='function'?decisionRecord24:null,
 decisionActive24:typeof decisionActive24==='function'?decisionActive24:null,
 openDecision24:typeof openDecision24==='function'?openDecision24:null,
 dismissKind59:typeof dismissKind59==='function'?dismissKind59:null,
 topic270:typeof topic270==='function'?topic270:null,
 transformLife274:typeof transformLife274==='function'?transformLife274:null,
 wedDay359:typeof wedDay359==='function'?wedDay359:null
};
function on361(){try{return !(typeof navigator!=='undefined'&&navigator.webdriver)||!!window.__bday361On;}catch(e){return false;}}
function t361(){return s?.clock?.ticks??0;}
function fin361(v,d=0){const n=Number(v);return Number.isFinite(n)?n:d;}
function rd361(){return s?.bday361||null;}
function st361(){
 const z=s.bday361??={v:361,t0:t361(),kd:{},cd:{},kn:{},fg:{},hk:{},rk:{},gv:{},rcv:{}};
 for(const k of ['kd','cd','kn','fg','hk','rk','gv','rcv'])z[k]??={};
 return z;
}
function h361(k){return typeof h2752==='function'?h2752('361|'+k):.5;}
function calm361(fn){return typeof calm282==='function'?calm282(fn):fn();}
function cost361(cc){return fin361(countries[cc||s.country]?.cost);}
function nice361(v){v=fin361(v);if(v<=0)return 0;const p=Math.pow(10,Math.max(0,Math.floor(Math.log10(v))-1));return Math.max(1,Math.round(v/p)*p);}
function cal361(t){
 if(typeof cal278==='function')return cal278(t);
 const n=fin361(s.year)*12+fin361(s.clock?.month)+t-t361();return {year:Math.floor(n/12),month:((n%12)+12)%12};
}
function yrs361(n){return typeof years==='function'?years(n):n+' лет';}
function fill361(str,p,v={}){
 return String(str??'').replace(/\{([A-Za-z])\}/g,/* 479: и {q} — «мама» строчной */(m,k)=>k==='N'?(v.N??p?.name??''):(v[k]??''))
  .replace(/<([^|<>]*)\|([^|<>]*)>/g,(m,a,b)=>(v.g??p?.gender)==='f'?b:a)
  .replace(/\[([^|[\]]*)\|([^|[\]]*)\]/g,(m,a,b)=>s?.gender==='f'?b:a)
  .replace(/\{([^{}|]*)\|([^{}|]*)\}/g,(m,a,b)=>v.pg==='f'?b:a);
}
// Подарок в таблице — «именительный/винительный», если формы разные.
function gN361(x){return String(x??'').split('/')[0];}
function gA361(x){const a=String(x??'').split('/');return a[1]??a[0];}
function money361(){return s&&s.age<18&&typeof expenseAvailable231==='function'?fin361(expenseAvailable231()):fin361(s?.cash);}
// Последняя запись «Забыли» (359 о партнёре и родителях, 361 о детях и близких) — общий потолок раз в 12 мес.
function forgotLast361(){
 if(typeof forgotLast359==='function')return forgotLast359();
 const a=[s?.bday361?.fg?.kAll,s?.bday361?.fg?.cAll].filter(Number.isFinite);return a.length?Math.max(...a):-1e9;
}
function forgotOk361(){return t361()-forgotLast361()>=fin361(typeof wed359Cfg==='object'?wed359Cfg?.pd?.recAll:12,12);}
// Вариант текста по h2752, не тот же, что в прошлый раз о том же (память last — строка).
function pick361(list,key,last){
 list=Array.isArray(list)?list:[list];if(!list.length)return '';
 let i=Math.floor(h361(key)*list.length)%list.length;
 if(list.length>1&&list[i]===last)i=(i+1)%list.length;
 return list[i];
}
function rel361(p,d){calm361(()=>{try{rel(p,d);}catch(e){}});}
function mem361(p,t){try{if(p&&t)remember(p,t);}catch(e){}}
function mood361(d){if(Number.isFinite(d)&&d)s.mood=Math.max(0,Math.min(100,fin361(s.mood,50)+d));}
function traits361(p){
 try{if(typeof traitsOn2772==='function'&&!traitsOn2772())return [];}catch(e){}
 return Array.isArray(p?.character43?.ids)?p.character43.ids:[];
}
function hasT361(p,list){const ids=traits361(p);return (list||[]).some(i=>ids.includes(i));}
// Запись с классом режиссёра 277 (a — ответ, s — зарисовка, o — обычное). true — запись попала в «Историю».
function rec361(c,title,text){
 const tok='bday361'+c,head=s.log?.[0],on=typeof ctx277!=='undefined'&&Array.isArray(ctx277);
 if(on)ctx277.push(tok);
 try{log(title,text,'Семья',c==='a');}catch(e){console.error(e);}
 finally{if(on){const i=ctx277.lastIndexOf(tok);if(i>=0)ctx277.splice(i,1);}}
 return !!s.log?.length&&s.log[0]!==head;
}
function card361(spec,fn){
 if(typeof nextCard273!=='undefined')nextCard273=spec;
 try{return fn();}finally{if(typeof nextCard273!=='undefined')nextCard273=null;}
}
function heroHome361(){try{return typeof heroAt278!=='function'||heroAt278().at==='home';}catch(e){return true;}}
function far361(p){return (p.country||s.country)!==s.country||!!(p.city18&&p.city18!==residenceCity());}
function trim361(o){const k=Object.keys(o||{}),n=bday361Cfg.keep;if(k.length>n)for(const x of k.slice(0,k.length-n))delete o[x];}
// Месяц рождения человека: родился в игре — по тику рождения, иначе тот же, что у 359 (зерно жизни и id).
function bm361(p){
 const b=p?.bio27?.born;
 if(Number.isFinite(b))return cal361(b).month;
 if(typeof bm359==='function')return bm359(p);
 return Math.floor((typeof h2752==='function'?h2752('359|bm|'+p?.id):0)*12)%12;
}
function turn361(p,T){const b=p?.bio27?.born;return Number.isFinite(b)?Math.floor((T-b+.5)/12):fin361(p?.age);}

// ======================= 1. День рождения вашего ребёнка =======================
function kids361(){return (s.people||[]).filter(p=>p&&p.alive&&p.id!=='player'&&typeof ownChild53==='function'&&ownChild53(p)&&Number.isFinite(p.age)&&p.age<18);}
function where361(p){
 let E=null;try{E=typeof with27581==='function'?with27581(p):null;}catch(e){E=null;}
 if(E)return {w:'ex',E};
 try{if(typeof awayLong289==='function'&&awayLong289(p))return {w:'gran'};}catch(e){}
 if(far361(p))return {w:'far'};
 if((s.family54?.camps||[]).some(c=>c&&c.child===p.id&&c.status==='away'&&c.ends>t361()))return {w:'camp'};
 return {w:'home'};
}
function kidList361(T){
 if(!s||s.dead||!on361()||!rd361()||fin361(s.age)<bday361Cfg.kid.minAge)return [];
 const cal=cal361(T),out=[];
 for(const p of kids361()){
  if(bm361(p)!==cal.month)continue;
  const k=turn361(p,T);if(k<1||k>=18)continue;
  out.push({key:'k|'+p.id+'|'+cal.year,p,k,y:cal.year});
 }
 return out;
}
function kidNow361(){const z=rd361();return z?kidList361(t361()).filter(e=>!z.kd?.[e.key]):[];}
function wish361(p,k,y){
 if(k<3)return null;
 let w=null;for(const [a,x] of bday361Wish)if(k>=a)w=x;
 if(!w)return null;
 w={...w};
 const Tr=bday361Traits,mul=(keys,m)=>{for(const x of keys)if(w[x])w[x]*=m;};
 if(hasT361(p,Tr.social))mul(['home','out'],1.6);
 if(hasT361(p,Tr.quiet)){mul(['family','gift'],1.8);mul(['home','out'],.5);}
 if(hasT361(p,Tr.trip))mul(['trip'],1.8);
 if(hasT361(p,Tr.fun))mul(['out'],1.4);
 if(hasT361(p,Tr.money))mul(['money','gift'],1.5);
 const list=Object.entries(w).filter(([,v])=>v>0),sum=list.reduce((n,[,v])=>n+v,0);
 let r=h361('wish|'+p.id+'|'+y)*sum;
 for(const [x,v] of list){if(r<v)return x;r-=v;}
 return list[list.length-1]?.[0]||null;
}
function hobbyOf361(p){
 const list=Array.isArray(p?.child55?.interests)?p.child55.interests:[];
 for(const t of list){const h=typeof clubsCatalog19!=='undefined'?clubsCatalog19[t]?.hobby:null;if(h&&T361.gifts.hobby[h])return h;}
 return null;
}
function kidGift361(p,k,y){
 const G=T361.gifts,h=hobbyOf361(p);
 if(k<3)return fill361(pick361(G.baby,'gb|'+p.id+'|'+y),p);
 if(h&&k<16)return G.hobby[h];
 return fill361(pick361(k>=13?G.teen:G.kid,'gk|'+p.id+'|'+y),p);
}
// Подарок наугад, когда ребёнок хотел другое: не тот, о котором мечтал.
function kidGiftOther361(p,k,y){
 const G=T361.gifts,want=kidGift361(p,k,y);
 const list=(k<3?G.baby:k>=13?G.teen:G.kid).map(x=>fill361(x,p)).filter(x=>x!==want);
 return list.length?pick361(list,'gw|'+p.id+'|'+y):want;
}
function wishText361(p,k,y,w){
 const T=T361.wish;
 if(!w)return '';
 if(w==='gift')return gA361(kidGift361(p,k,y));
 if(w==='out')return k>=11?T.outTeen:T.outKid;
 return fill361(T[w]||'',p);
}
function known361(e){
 const z=rd361(),C=bday361Cfg.kid;
 return e.k<6||fin361(e.p.inner?.trust)>=C.know||!!z?.kn?.[e.key];
}
function guests361(k){const [a,b]=bday361Cfg.kid.guests;return Math.min(b,a+Math.floor(k/2));}
function kidPrice361(how,k){
 const P=bday361Cfg.kid.price,g=guests361(k);
 const v={home:P.home+P.homeGuest*g,out:P.out+P.outGuest*g,trip:P.trip,family:P.family,kin:P.kin,gift:k>=14?P.giftTeen:P.gift,money:P.money,parcel:P.parcel,weekend:P.weekend}[how];
 return v?nice361(cost361()*v):0;
}
function weekendOk361(E){
 try{
  const c=s.div27581?.c?.[E.id];
  const k=c&&typeof effSched341==='function'?effSched341(c,E):null;
  return k==='alt'||k==='week';
 }catch(e){return false;}
}
// Варианты окна: {how, label, hint, v, h, why}. Чистая функция.
function kidOpts361(e){
 const T=T361.kid,C=bday361Cfg.kid,p=e.p,k=e.k,W=where361(p),home=W.w==='home',here=heroHome361();
 const X=kidGift361(p,k,e.y),out=[];
 const add=(how,label,hint,need)=>{
  const v=kidPrice361(how,k),h=fin361(C.hours[how]);
  let why='';
  if(need&&!here)why=T.away;
  else if(v>0&&money361()<v)why=fill361(T.short,p,{S:money(v-money361())});
  out.push({how,v,h,why,label:fill361(label,p,{S:money(v)}),hint:why||fill361(hint,p,{K:String(guests361(k)),H:String(h),X:gA361(X),Y:gN361(X)})});
 };
 if(home){
  if(k<3){add('family',T.family,T.familyHint,true);add('kin',T.kin,T.kinHint,true);add('gift',T.gift,T.giftHint,false);}
  else{
   if(k<=13)add('home',T.home,T.homeHint,true);
   add('out',k>=11?T.outTeen:T.outKid,T.outHint,true);
   if(k>=5)add('trip',T.trip,T.tripHint,true);
   add('family',T.family,T.familyHint,true);
   add('gift',T.gift,T.giftHint,false);
   if(k>=14)add('money',T.money,T.moneyHint,false);
  }
 }else{
  out.push({how:'call',v:0,h:0,why:'',label:T.call,hint:T.callHint});
  add('parcel',T.parcel,T.parcelHint,false);
  if(W.w==='ex'&&weekendOk361(W.E))add('weekend',T.weekend,T.weekendHint,true);
 }
 if(home&&k>=4&&!known361(e))out.push({how:'ask',v:0,h:0,why:'',label:T.ask,hint:T.askHint});
 out.push({how:'skip',v:0,h:0,why:'',label:T.skip,hint:k<C.baby?fill361(T.skipHintBaby,p):fill361(T.skipHint,p)});
 return out;
}
function kidMenu361(key){
 const e=kidNow361().find(x=>x.key===key);if(!e)return;
 const T=T361.kid,p=e.p,W=where361(p),A=yrs361(e.k);
 const opts=kidOpts361(e),w=wish361(p,e.k,e.y),known=known361(e);
 const shown=opts.map(o=>({label:o.label,hint:o.hint,disabled:!!o.why,why:o.why||undefined,fn:()=>kidPick361(key,o.how)}));
 shown.push({label:T.later,fn:()=>{}});
 const wishOpt=known&&w?opts.find(o=>o.how===w||(w==='gift'&&o.how==='gift')):null;
 const main=[wishOpt,...opts.filter(o=>o!==wishOpt&&o.how!=='skip'&&o.how!=='ask')].filter(o=>o&&!o.why).slice(0,2).map(o=>o.label);
 const L=E=>E?.gender==='f'?'мамы':'папы';
 const text=W.w==='ex'?fill361(T.winFar,p,{A,E:W.E.name,L:L(W.E)}):W.w!=='home'?fill361(T.winElse,p,{A}):e.k<3?fill361(T.winBaby,p,{A}):fill361(T.winText,p,{A});
 const rows=[{label:T.rowAge,value:A}];
 if(e.k>=3)rows.push({label:T.rowWish,value:known&&w?wishText361(p,e.k,e.y,w):T.rowWishNo});
 if(W.w!=='home')rows.push({label:T.rowLives,value:W.w==='ex'?fill361(T.livesE,p,{E:W.E.name,L:L(W.E)}):W.w==='gran'?T.livesGran:T.livesElse});
 const spec={kind:'bday361',area:'Семья',build:()=>({rows,need:[],more:[],main,foot:shown.map(o=>o.label).filter(l=>!main.includes(l))})};
 return card361(spec,()=>show(fill361(T.win,p),text,shown));
}
function kidPick361(key,how){
 const e=kidNow361().find(x=>x.key===key);if(!e)return false;
 const z=st361(),p=e.p,T=T361.kid;
 if(how==='ask'){z.kn[e.key]=1;trim361(z.kn);try{save();}catch(err){}return kidMenu361(key);}
 const o=kidOpts361(e).find(x=>x.how===how);if(!o||o.why)return false;
 const W=where361(p);
 if(how==='skip'){z.kd[key]={how,t:t361(),k:e.k};trim361(z.kd);kidHurt361(e,'skip');try{save();}catch(err){}return true;}
 if(how==='call'){
  z.kd[key]={how,t:t361(),k:e.k};trim361(z.kd);
  if(e.k>=4)rel361(p,{affection:bday361Cfg.kid.aff.call});
  try{if(typeof touchContact27527==='function')touchContact27527(p,true);}catch(err){}
  try{if(typeof toast==='function')toast(fill361(T.callToast,p));}catch(err){}
  try{save();}catch(err){}
  return true;
 }
 const go=()=>{
  if(st361().kd[key])return;
  if(o.v>0&&!(money361()>=o.v))return;
  if(o.v>0&&!spend231(o.v,'День рождения ребёнка'))return;
  let tid=null;
  if(o.h>0){const t=task16('bday361','День рождения · '+p.name,1,{bd361:key,bdp361:p.id},o.h);tid=t.id;}
  st361().kd[key]={how,t:t361(),k:e.k,y:e.y,amt:o.v,tid,w:W.w};trim361(st361().kd);
  if(how==='money')p.privateCash=fin361(p.privateCash)+o.v*(p.country&&p.country!==s.country&&typeof fxRate86==='function'?fin361(fxRate86(s.country,p.country),1):1);
  if(!o.h)kidDone361(key);
 };
 if(o.h>0&&typeof gate276==='function'&&!gate276({label:'День рождения · '+p.name,hours:o.h,area:'plans',go,back:()=>kidMenu361(key)}))return false;
 go();
 try{save();}catch(err){}
 try{render();}catch(err){}
 return true;
}
function level361(how,w,gotIt){
 if(how==='gift'||how==='parcel')return !gotIt?'meh':w==='gift'?'match':'near';
 if(!w)return 'match';
 if(how===w)return 'match';
 if(['home','out'].includes(how)&&['home','out'].includes(w))return 'near';
 if(how==='weekend')return 'near';
 if(how==='money')return 'near';
 if(how==='family'&&['gift','trip'].includes(w))return 'near';
 if(how==='trip'&&['home','out','money'].includes(w))return 'near';
 return 'meh';
}
// Праздник прошёл (дело подготовки закончено или выбор без часов): реакция ребёнка и запись.
function kidDone361(key){
 const z=st361(),D=z.kd[key];if(!D||D.done)return;
 D.done=t361();
 const [,id,y]=String(key).split('|'),p=(s.people||[]).find(x=>x.id===id&&x.alive);if(!p)return;
 const C=bday361Cfg.kid,T=T361.kid,k=fin361(D.k),how=D.how,A=yrs361(k);
 const w=wish361(p,k,+y),known=!!z.kn[key]||k<6||fin361(p.inner?.trust)>=C.know;
 const gotIt=(how==='gift'||how==='parcel')?(w==='gift'&&known||h361('guess|'+key)<C.guessGift||w!=='gift'):true;
 const lv=k<3?'match':level361(how,w,gotIt);
 const A0=C.aff,aff=how==='weekend'?A0.weekend:how==='parcel'?A0.parcel:lv==='match'?A0.match:lv==='near'?A0.near:A0.meh;
 rel361(p,{affection:aff+(gotIt&&(how==='gift'||how==='parcel')&&w==='gift'?A0.giftMatch:0),trust:lv==='match'&&k>=6?1:0});
 mood361(lv==='match'?C.mood.match:C.mood.ok);
 mem361(p,fill361(T.mem[how],p));
 const giftHow=how==='gift'||how==='parcel',X=giftHow&&w==='gift'&&!gotIt?kidGiftOther361(p,k,+y):kidGift361(p,k,+y),W=wishText361(p,k,+y,w);
 let list=k<3?(how==='kin'?T.t.kin.match:how==='gift'?T.t.gift.match:T.t.baby):(T.t[how]?.[lv]||T.t[how]?.near||T.t[how]?.match||[]);
 if(k<3&&how==='gift')list=['{N} — {A}. Подарили {X}.'];
 const last=z.rk[p.id]?.x;
 const text=fill361(pick361(list,'kt|'+key,last),p,{A,X:gA361(X),Y:gN361(X),W});
 if(rec361('a',fill361(T.title,p,{A}),text))z.rk[p.id]={x:pick361(list,'kt|'+key,last),t:t361()};
}
function hurt361(k){let r=null;for(const x of bday361Cfg.kid.hurt)if(k>=x[0])r=x;return r;}
function kidHurt361(e,kind){
 const C=bday361Cfg.kid,T=T361.kid,p=e.p,k=e.k,A=yrs361(k),z=st361();
 const H=hurt361(k);if(!H||k<C.baby)return false;
 const m=where361(p).w==='home'?1:C.hurtFar,calm=hasT361(p,bday361Traits.calm)?.5:1;
 rel361(p,{strain:Math.round(H[1]*m*calm),affection:-Math.round(H[2]*m*calm),trust:k>=7?-1:0});
 mem361(p,fill361(kind==='skip'?T.mem.skip:T.mem.miss,p));
 if(kind==='cx')return true;
 if(kind==='skip')return rec361('a',fill361(T.skipTitle,p,{A}),fill361(pick361(T.skipText,'ks|'+e.key),p,{A}));
 const t=t361(),last=z.fg['k'+p.id];
 if(last!=null&&t-last<C.missGap||z.fg.kAll!=null&&t-z.fg.kAll<C.missAll||!forgotOk361())return true;
 const body=pick361(where361(p).w==='home'?T.missText:T.missTextFar,'km|'+e.key,z.rk['m'+p.id]);
 const ok=rec361('a',fill361(T.missTitle,p),fill361(body,p,{A}));
 if(ok){z.fg['k'+p.id]=t;z.fg.kAll=t;z.rk['m'+p.id]=body;}
 return true;
}
function kidMonth361(z){
 const T=t361();
 for(const e of kidList361(T-1)){
  const D=z.kd[e.key];
  if(!D){z.kd[e.key]={how:'miss',t:T};kidHurt361(e,'miss');continue;}
  // Дело подготовки отменили (деньги вернул 275.73) — праздника не было.
  if(D.tid&&!D.done&&!D.cx&&!(s.clock.tasks||[]).some(t=>t.id===D.tid)){D.cx=T;kidHurt361(e,'cx');}
 }
 trim361(z.kd);
}

// ======================= 4. Дни рождения близких =======================
function closeCat361(p){
 const C=bday361Cfg.close,b=fin361(p.bond);
 if(['Брат','Сестра'].includes(p.role))return b>=C.sib?'sib':null;
 if(typeof ownChild53==='function'&&ownChild53(p)&&fin361(p.age)>=18)return b>=C.kid?'kid':null;
 if(['Друг','Близкий друг'].includes(p.role)&&b>=C.friend&&!(typeof archived27527==='function'&&archived27527(p)))return 'friend';
 return null;
}
function closeList361(T){
 if(!s||s.dead||!on361()||!rd361()||fin361(s.age)<18)return [];
 const cal=cal361(T);let P=null;try{P=currentPartner();}catch(e){P=null;}
 const inv=new Set((s.events54?.invitations||[]).filter(q=>q&&q.status==='offered').map(q=>q.host));
 const out=[];
 for(const p of s.people||[]){
  if(!p||!p.alive||p.id==='player'||p.id===P?.id||['Мать','Отец','Партнер','Бывший партнер'].includes(p.role))continue;
  const cat=closeCat361(p);if(!cat)continue;
  if(bm361(p)!==cal.month||inv.has(p.id))continue;
  try{if(typeof jailed303==='function'&&jailed303(p))continue;}catch(e){}
  out.push({key:'c|'+p.id+'|'+cal.year,p,cat,y:cal.year});
 }
 return out.sort((a,b)=>fin361(b.p.bond)-fin361(a.p.bond)).slice(0,bday361Cfg.close.max);
}
// Список месяца (не больше close.max по близости) запоминается в начале месяца: близость за месяц меняется, а пункты и
// проверка «забыли» в конце месяца — про тех же людей.
function closeCur361(T){
 const z=rd361(),L=z?.cl;
 if(L&&L.T===T)return (L.list||[]).map(x=>({key:x.key,p:(s.people||[]).find(p=>p&&p.id===x.id&&p.alive),cat:x.cat,y:x.y})).filter(e=>e.p);
 return closeList361(T);
}
function closeNow361(){const z=rd361();return z&&!s.dead&&on361()&&fin361(s.age)>=18?closeCur361(t361()).filter(e=>!z.cd?.[e.key]):[];}
function adultGift361(p,key){return fill361(pick361(T361.gifts.adult,'ga|'+key),p);} /* «им./вин.» — gN361 / gA361 */
function closeFar361(p){let b='';try{b=typeof busy278==='function'?busy278(p):'';}catch(e){b='';}return far361(p)||!!b;}
function closeMenu361(key){
 const e=closeNow361().find(x=>x.key===key);if(!e)return;
 const T=T361.close,p=e.p,C=bday361Cfg.close,v=nice361(cost361()*C.gift),far=closeFar361(p),X=adultGift361(p,key);
 const why=fin361(s.cash)<v?fill361(T.short,p,{S:money(v-fin361(s.cash))}):'';
 const gl=fill361(T.gift,p,{S:money(v)});
 const opts=[{label:T.call,hint:T.callHint,fn:()=>closePick361(key,'call')},
  {label:gl,hint:why||fill361(far?T.giftHintFar:T.giftHint,p,{X:gA361(X)}),disabled:!!why,why:why||undefined,fn:()=>closePick361(key,'gift')},
  {label:T.skip,fn:()=>closePick361(key,'skip')}];
 /* 373.2: кто это — роль, возраст, близость, когда виделись, и карточка человека */
 const rows=[],nm373='Карточка · '+p.name;
 try{const role=(typeof friendLabel27527==='function'&&/Друг|Подруг|Приятел/.test(p.role||'')?friendLabel27527(p):null)||(typeof kinLabel2757==='function'?kinLabel2757(p):p.role);if(role)rows.push({label:'Кто это',value:role});}catch(err){}
 if(typeof p.age==='number')rows.push({label:'Возраст',value:(n=>typeof years==='function'?years(n):n+' лет')(typeof on413==='function'&&on413()?age413(p):p.age+1/* 413: у кого записан месяц рождения — возраст уже новый */)+' в этом месяце'});
 if(typeof p.bond==='number'){const b=Math.round(p.bond);rows.push({label:'Близость',value:b+' · '+(b>=75?'очень близки':b>=55?'близки':b>=35?'хорошо знакомы':'не очень близки')});}
 try{const ct=typeof contactTick27527==='function'?contactTick27527(p):null;if(ct!=null&&ct>=0&&typeof month273==='function'&&typeof monthOf273==='function')rows.push({label:'Последний раз на связи',value:month273(ct,monthOf273)});}catch(err){}
 opts.splice(2,0,{label:nm373,noTry351:true,fn:()=>{try{personDetail(p.id);}catch(err){}}});
 const spec={kind:'bday361c',area:'Семья',build:()=>({rows,need:[],more:[],main:[T.call,gl],foot:[nm373,T.skip]})};
 return card361(spec,()=>show(fill361(T.win,p),fill361(far?T.textFar:T.text,p),opts));
}
function closePick361(key,how){
 const e=closeNow361().find(x=>x.key===key);if(!e)return false;
 const z=st361(),T=T361.close,C=bday361Cfg.close,p=e.p;
 if(how==='gift'){
  const v=nice361(cost361()*C.gift);
  if(!(fin361(s.cash)>=v)||!spend231(v,'Подарок'))return false;
  z.cd[key]={how,t:t361(),amt:v};z.gv[p.id]=t361();
  rel361(p,{affection:C.giftAff});mem361(p,fill361(T.memGift,p));
  rec361('s',fill361(T.giftTitle,p),fill361(T.giftText,p,{X:gA361(adultGift361(p,key))}));
 }else if(how==='call'){
  z.cd[key]={how,t:t361()};
  rel361(p,{affection:C.callAff});mem361(p,fill361(T.mem,p));
  try{if(typeof touchContact27527==='function')touchContact27527(p,true);}catch(err){}
  try{if(typeof toast==='function')toast(fill361(T.callToast,p));}catch(err){}
 }else{z.cd[key]={how:'skip',t:t361()};closeMiss361(e,true);}
 trim361(z.cd);trim361(z.gv);
 try{save();}catch(err){}
 return true;
}
function closeHurtK361(e){
 const p=e.p,Tr=bday361Traits;
 const C=bday361Cfg.close;
 if(hasT361(p,Tr.calm))return 0;
 const z=rd361(),back=z?.rcv?.[p.id]!=null&&t361()-z.rcv[p.id]<=12?C.back:0;
 return (hasT361(p,Tr.hurt)?C.hurtTrait:fin361(C.base[e.cat],.1))+back;
}
function closeMiss361(e,chosen){
 const z=st361(),C=bday361Cfg.close,T=T361.close,p=e.p,t=t361();
 if(!chosen)z.cd[e.key]={how:'miss',t};
 if(!(h361('cm|'+e.key)<closeHurtK361(e)))return false;
 if(z.fg['c'+p.id]!=null&&t-z.fg['c'+p.id]<C.hurtGap)return false;
 z.fg['c'+p.id]=t;
 rel361(p,{strain:C.hurt});mem361(p,fill361(T.missMem,p));
 // Запись — реже обиды: о том же человеке раз в recGap мес., о любом из близких — раз в recAll.
 const lr=z.fg['cr'+p.id];
 if(lr!=null&&t-lr<C.recGap||z.fg.cAll!=null&&t-z.fg.cAll<C.recAll||!forgotOk361())return true;
 const body=pick361(T.missText,'cmt|'+e.key,z.rk['c'+p.id]);
 if(rec361('a',fill361(T.missTitle,p),fill361(body,p))){z.fg['cr'+p.id]=t;z.fg.cAll=t;z.rk['c'+p.id]=body;}
 return true;
}
function closeMonth361(z){
 const T=t361();
 for(const e of closeCur361(T-1))if(!z.cd[e.key])closeMiss361(e,false);
 trim361(z.cd);
 z.cl={T,list:closeList361(T).map(e=>({key:e.key,id:e.p.id,cat:e.cat,y:e.y}))};
}

// ======================= 3. Подарки людей вам =======================
function role361(g){
 let P=null;try{P=currentPartner();}catch(e){P=null;}
 if(P&&P.id===g.id)return 'partner';
 if(typeof ownChild53==='function'&&ownChild53(g))return fin361(g.age)<18?'little':'kid';
 if(['Мать','Отец'].includes(g.role))return 'parent';
 if(['Бабушка','Дедушка'].includes(g.role))return 'grand';
 if(['Брат','Сестра'].includes(g.role))return fin361(g.age)<16?'little':'sib';
 if(['Друг','Близкий друг'].includes(g.role))return 'friend';
 return 'other';
}
function traitMul361(g){
 const Tr=bday361Traits;
 return hasT361(g,Tr.selfish)?.5:hasT361(g,Tr.generous)?1.6:hasT361(g,Tr.stingy)?.7:1;
}
// Кто может дарить: жив, не под стражей, не в архиве знакомых 275.27.
function ok361(g){
 if(!g||!g.alive)return false;
 try{if(typeof jailed303==='function'&&jailed303(g))return false;}catch(e){}
 try{if(typeof archived27527==='function'&&archived27527(g))return false;}catch(e){}
 return true;
}
// Вещь из списка, которой ещё нет у других дарителей этого праздника (used — память одного вызова).
function item361(list,key,g,used){
 const L=list.map(x=>fill361(x,g)),i0=Math.floor(h361(key)*L.length)%L.length;
 for(let j=0;j<L.length;j++){const x=L[(i0+j)%L.length];if(!used.has(x)){used.add(x);return x;}}
 return L[i0];
}
// Подарок человека: деньги (из его кошелька, по курсу) или вещь. Чистая: ничего не пишет (used — память вызова).
function giveOf361(g,ev,key,used=new Set()){
 const C=bday361Cfg.gift,role=role361(g),far=far361(g),cc=g.country||s.country;
 const G=T361.gifts;
 if(role==='little')return {g,item:item361(G.little,'gl|'+key+'|'+g.id,g,used),far};
 if(role==='partner')return {g,item:item361(G.partner,'gp|'+key,g,used),far};
 const row=bday361Country[s.country]||bday361Def;
 const share=fin361(row[ev==='wed'?'w':'m'])+(['parent','grand'].includes(role)?C.moneyBoost:0);
 if(h361('gm|'+key+'|'+g.id)<share){
  const need=cost361(cc)/12,cash=fin361(g.privateCash);
  const fx=cc!==s.country&&typeof fxRate86==='function'?fin361(fxRate86(cc,s.country),1):1;
  // Не больше доли месяца расходов дарителя и вдвое этой доли ваших расходов (в его деньгах): богатый родственник в
  // дешёвой стране не дарит месячный бюджет.
  const k=fin361(C[ev]?.[role])*traitMul361(g);
  const amt=Math.min(need*k,cost361()/12*k*2/fx,cash*(ev==='wed'?C.capWed:C.capBd));
  if(amt>=need*.01&&cash-amt>=need*C.reserve){
   const H=nice361(amt*fx);
   if(H>0)return {g,money:H,own:H/fx,far};
  }
 }
 // Подарок по вашему увлечению — у одного дарителя (первого, кто о нём вспомнил), у взрослых — свои варианты.
 const ownHobby=Object.keys(s.hobbies||{}).find(h=>G.adultHobby?.[h]),hk='hobby:'+ownHobby;
 if(ownHobby&&!used.has(hk)&&h361('gh|'+key+'|'+g.id)<.5){used.add(hk);const x=fill361(G.adultHobby[ownHobby],g);used.add(x);return {g,item:x,far};}
 return {g,item:item361(G.adult,'gi|'+key+'|'+g.id,g,used),far};
}
function applyGifts361(list){
 const z=st361(),t=t361();
 let sum=0;
 for(const x of list){
  if(x.money>0){x.g.privateCash=fin361(x.g.privateCash)-x.own;s.cash=fin361(s.cash)+x.money;sum+=x.money;}
  z.rcv[x.g.id]=t;
 }
 trim361(z.rcv);
 return sum;
}
function giftsText361(list,sum){
 const T=T361.give,C=bday361Cfg.gift;
 if(!list.length)return '';
 const parts=list.slice(0,C.max).map(x=>x.money>0?fill361(x.far?T.moneyFar:T.money,x.g,{S:money(x.money)}):fill361(x.far?T.thingFar:T.thing,x.g,{Y:gN361(x.item)}));
 let out=T.head+parts.join(', ');
 if(list.length>C.max)out+=fill361(T.more,null,{K:String(list.length-C.max)});
 out+=sum>0&&list.filter(x=>x.money>0).length>1?fill361(T.total,null,{S:money(sum)}):T.dot;
 return out;
}
function newRec361(head,re){
 for(const e of s.log||[]){if(e===head)break;if(re.test(String(e?.title||'')))return e;}
 return null;
}
// Ваш день рождения с 18: кто подарит — гости праздника 359, близкие дома, кто вспомнил (remembers359); плюс те, кому вы
// дарили подарок за последний год.
function heroGifts361(age,head,plan){
 if(typeof remembers359!=='function'||typeof on359==='function'&&!on359())return;
 const t=t361(),key='hb|'+age;
 let P=null;try{P=currentPartner();}catch(e){P=null;}
 let base=[];
 if(plan?.how==='party')base=(plan.guests||[]).map(living).filter(g=>g&&!(typeof guestWhy359==='function'&&guestWhy359(g,t).block));
 else if(plan?.how==='family'){const city=residenceCity();base=(s.people||[]).filter(p=>p.alive&&p.id!=='player'&&(P?.id===p.id||['Ребенок','Сын','Дочь','Мать','Отец'].includes(p.role))&&(p.city18||'')===city&&(p.country||s.country)===s.country);}
 else base=remembers359(age);
 if(!base.length)return;
 if(P&&!base.includes(P)&&(plan?.how==='party'||plan?.how==='family')&&(P.cohabit||P.married))base.push(P);
 const z=st361();
 base=base.filter(ok361);
 for(const p of s.people||[])if(ok361(p)&&!base.includes(p)&&z.gv[p.id]!=null&&t-z.gv[p.id]<=bday361Cfg.gift.back&&h361('gb|'+age+'|'+p.id)<bday361Cfg.gift.backP)base.push(p);
 const used=new Set(),list=base.filter(g=>ok361(g)&&fin361(g.age)>=4).map(g=>giveOf361(g,'bd',key,used));
 list.sort((a,b)=>fin361(b.money)-fin361(a.money));
 const sum=applyGifts361(list);
 const R=newRec361(head,/^(Ваш день рождения|Тихий день рождения) · /);
 if(R){R.text=String(R.text||'')+giftsText361(list,sum);return;}
 const top=list.find(x=>x.money>0),C=bday361Cfg.gift;
 if(top&&sum>=cost361()/12*C.solo&&!(z.fg.solo!=null&&t-z.fg.solo<C.soloGap)){z.fg.solo=t;const T=T361.give;rec361('s',fill361(T.soloTitle,top.g),fill361(T.soloText,top.g,{S:money(top.money)})+(list.length>1?giftsText361(list.filter(x=>x!==top),sum-top.money):''));}
}
// Свадьба 359: подарки гостей и переводы родных, кто не приехал.
function wedGifts361(W,head){
 const t=t361(),key='wd|'+t,P=living(W.pid);
 const came=(s.wed27580?.guests||[]).map(living).filter(Boolean);
 // Не приехали: позванные гости — переводом; при росписи вдвоём (гостей не звали) — родные от близости wedKin.
 const sign=(s.wed27580?.fmt||W.fmt)==='sign',asked=new Set(W.guests||[]);
 const rest=(s.people||[]).filter(p=>ok361(p)&&p.id!=='player'&&p.id!==P?.id&&!came.includes(p)&&fin361(p.age)>=18
  &&(asked.has(p.id)||sign&&fin361(p.bond)>=bday361Cfg.gift.wedKin&&(typeof relative2757==='function'?relative2757(p):['Мать','Отец','Брат','Сестра','Бабушка','Дедушка'].includes(p.role))));
 const used=new Set(),list=[...came.filter(g=>fin361(g.age)>=4).map(g=>giveOf361(g,'wed',key,used)),...rest.map(g=>giveOf361(g,'wed',key,used)).filter(x=>x.money>0).map(x=>({...x,far:true}))];
 if(!list.length)return;
 list.sort((a,b)=>fin361(b.money)-fin361(a.money));
 const sum=applyGifts361(list),txt=giftsText361(list,sum);
 const titles=[T27580?.wed?.recTitle,T27580?.law?.unionTitle].filter(Boolean);
 const R=(()=>{for(const e of s.log||[]){if(e===head)break;if(titles.includes(e?.title))return e;}return null;})();
 if(R)R.text=String(R.text||'')+txt;
 else rec361('a','Подарки на свадьбу',txt.trim());
}
if(B361.wedDay359)wedDay359=function(W,...a){
 const on=on361()&&!!s,head=s?.log?.[0],t=t361();
 const r=B361.wedDay359.call(this,W,...a);
 try{if(on&&W&&W.st==='done'&&W.done===t)wedGifts361(W,head);}catch(e){console.error(e);}
 return r;
};

// ======================= 2. Ваш день рождения в детстве =======================
function parentLost361(){
 const t=t361();
 return (s.people||[]).some(p=>p&&p.alive===false&&['Мать','Отец'].includes(p.role)&&Number.isFinite(p.died54?.tick)&&t-p.died54.tick<12);
}
function heroBm361(){return Number.isInteger(s.birthMonth)?s.birthMonth:0;}
function heroHobby361(){return Object.keys(s.hobbies||{}).find(h=>T361.gifts.hobby[h])||null;}
function heroGift361(age){
 const h=heroHobby361(),G=T361.gifts;
 if(h)return G.hobby[h];
 return fill361(pick361(age>=13?G.teen:G.kid,'hg|'+age),{gender:s.gender});
}
function step361(){try{return typeof pov298==='function'?fin361(pov298().step):0;}catch(e){return 0;}}
function ptype361(P){try{return typeof parentType289==='function'&&P?parentType289(P):'calm';}catch(e){return 'calm';}}
function heroPrice361(how){return how==='none'?nice361(cost361()*bday361Cfg.hero.price.none):nice361(cost361()*fin361(bday361Cfg.hero.price[how]));}
function def361(age,step,type){
 if(age<=2)return 'family';
 if(step>=3)return 'none';
 if(step===2)return 'family';
 const r=h361('hd|'+age);
 if(type==='indiff')return r<.5?'none':'family';
 let w=age<=10?{party:.5,out:step===0?.2:.05,family:.3,trip:age>=7&&step===0?.1:0}:age<=13?{out:.35,family:.3,gift:.35,trip:step===0?.1:0}:{money:.35,out:.3,family:.35};
 if(type==='strict'){if(w.party)w.party*=.6;if(w.out)w.out*=.6;}
 if(type==='anxious'){if(w.trip)w.trip*=.5;if(w.out)w.out*=.7;}
 const list=Object.entries(w).filter(([,v])=>v>0),sum=list.reduce((n,[,v])=>n+v,0);
 let x=r*sum;for(const [k,v] of list){if(x<v)return k;x-=v;}
 return 'family';
}
function askOdds361(kind,age){
 const C=bday361Cfg.hero,P=typeof main298==='function'?main298():null,step=step361(),type=ptype361(P);
 let x=fin361(C.odds[kind])*fin361(C.stepK[Math.max(0,Math.min(3,step))],1)*fin361(C.typeK[type]?.[kind],1);
 x*=1+(fin361(P?.bond,50)-50)/200;
 const how=kind==='party'&&age>=11?'out':kind;
 if(typeof expenseAvailable231==='function'&&expenseAvailable231()<heroPrice361(how))x=.05;
 return Math.round(Math.max(.05,Math.min(.95,x))*100);
}
function askKinds361(age){return ['party',age>=8?'trip':null,'gift',age>=14?'money':null].filter(Boolean);}
function askValid361(q){
 if(!on361()||!s||s.dead||!rd361())return false;
 if(fin361(q?.n)!==fin361(s.age)+1||fin361(s.age)>=17)return false;
 if(!(typeof homeParents298==='function'&&homeParents298().length))return false;
 if(rd361().hk?.ask?.age===q.n)return false;
 return cal361(t361()+1).month===heroBm361();
}
function askMenu361(q){
 const z=st361(),age=fin361(q.n),T=T361.ask,P=typeof main298==='function'?main298():null;
 z.hk.al=age; /* отметка — при показе */
 const drop=()=>{s.pending=(s.pending||[]).filter(x=>x!==q);};
 const R=P?.role==='Отец'?'Папа':'Мама',X=heroGift361(age),step=step361();
 const pick=(kind,pct)=>()=>{
  drop();
  const ok=pct==null?true:h361('ask|'+age+'|'+kind)<pct/100;
  st361().hk.ask={age,want:kind,ok,t:t361()};
  try{save();}catch(e){}
 };
 const opts=askKinds361(age).map(k=>{const pct=askOdds361(k,age);
  const label=fill361(k==='party'&&age>=11?T.partyTeen:T[k],null,{P:String(pct),X:gA361(X),Y:gN361(X)});
  return {label,hint:T.hint,noTry351:true,fn:pick(k,pct)};});
 opts.push({label:T.none,hint:T.noneHint,fn:pick('none',null)});
 const spec={kind:'ask361',area:'Детство',build:()=>({rows:[{label:T.rowMoney,value:T.money4[Math.max(0,Math.min(3,step))]}],need:[],more:[],main:opts.slice(0,2).map(o=>o.label),foot:opts.slice(2).map(o=>o.label)})};
 return card361(spec,()=>show(T.win,fill361(T.text,null,{R,A:yrs361(age)}),opts));
}
function askMonth361(z){
 if(s.age>=17||!(typeof homeParents298==='function'&&homeParents298().length))return;
 const age=fin361(s.age)+1,C=bday361Cfg.hero.ask,t=t361();
 if(age<C.from||age>C.to||cal361(t+1).month!==heroBm361())return;
 if(z.hk.aq===age||z.hk.ask?.age===age)return;
 if(z.hk.al!=null&&age-z.hk.al<C.gap)return;
 if(!(h361('askp|'+age)<C.p))return;
 z.hk.aq=age;
 if(!(s.pending||[]).some(q=>q?.type==='ask361'))s.pending.push({type:'ask361',n:age});
}
// Что сделают родители — чистая: тот же выбор, что исполнит день рождения (прогноз видит его). «Смогут ли заплатить» —
// условие payExpense23 (expenseParts23 по деньгам взрослых, которые платят за ребёнка).
function heroPlan361(age){
 const ps=typeof homeParents298==='function'?homeParents298():[];
 if(!ps.length||parentLost361())return null;
 const z=rd361(),P=ps[0],step=step361(),type=ptype361(P);
 const ask=z?.hk?.ask?.age===age?z.hk.ask:null;
 let how=ask&&ask.ok&&ask.want!=='none'?(ask.want==='party'&&age>=11?'out':ask.want):ask?.want==='none'?'family':def361(age,step,type);
 const can=v=>typeof expenseParts23!=='function'||!!expenseParts23(v);
 let v=heroPrice361(how);
 if(v>0&&!can(v)){
  const was=how;how=how==='none'?'none':'family';v=heroPrice361(how);
  if(how!=='none'&&!can(v)){how='none';v=0;}
  else if(was==='none')v=0;
 }
 return {how,v,P,ps,type,step,ask};
}
// Бабушки и дедушки дарят деньгами из своих денег. Чистая; за полгода до дня рождения список фиксируется (z.hk.env) —
// прогноз и сам день рождения берут одно и то же.
function grands361(){
 const C=bday361Cfg.hero;
 return (s.people||[]).filter(p=>ok361(p)&&['Бабушка','Дедушка'].includes(p.role)).map(g=>{
  const cc=g.country||s.country,need=cost361(cc)/12,cash=fin361(g.privateCash),amt=need*C.gran;
  if(cash-amt<need*bday361Cfg.gift.reserve)return null;
  const fx=cc!==s.country&&typeof fxRate86==='function'?fin361(fxRate86(cc,s.country),1):1,H=nice361(amt*fx);
  return H>0?{id:g.id,money:H,own:H/fx}:null;
 }).filter(Boolean);
}
function env361(age){const e=rd361()?.hk?.env;return e&&e.age===age?e.list:null;}
// Через сколько ходов день рождения (0 — в этом ходе месяца): ход, после которого месяц станет месяцем рождения.
function heroBdIn361(max){
 const bm=heroBm361();
 for(let k=0;k<=max;k++)if(cal361(t361()+k).month===bm)return k;
 return null;
}
function envMonth361(z){
 if(fin361(s.age)+1>=18||!(typeof homeParents298==='function'&&homeParents298().length))return;
 const k=heroBdIn361(bday361Cfg.hero.envAhead),age=fin361(s.age)+1;
 if(k==null||z.hk.env?.age===age)return;
 z.hk.env={age,t:t361(),list:grands361()};
}
function heroKid361(age){
 const C=bday361Cfg.hero,T=T361.hero,z=st361(),t=t361();
 const plan=heroPlan361(age);
 if(!plan)return;
 const {P,ps,type,ask}=plan;
 let {how,v}=plan;
 if(v>0&&!(typeof payExpense23==='function'&&payExpense23(v,'День рождения','bday361:'+t+':'+how))){how='none';v=0;}
 if(how==='money')s.cash=fin361(s.cash)+v;
 mood361(fin361(C.mood[how]));
 const friends=(s.people||[]).filter(p=>p.alive&&['Друг','Знакомый'].includes(p.role)&&Math.abs(fin361(p.age)-age)<=2&&!far361(p)&&!(typeof kin27==='function'&&kin27(p))).sort((a,b)=>fin361(b.bond)-fin361(a.bond)).slice(0,4);
 if(how==='party'||how==='out')for(const f of friends)rel361(f,{affection:2});
 rel361(P,{affection:ask?.ok?2:1});
 // Подарки бабушек и дедушек — список, зафиксированный за полгода (его видел прогноз); у кого денег стало меньше — сколько есть.
 const fixed=env361(age)||grands361();
 const gifts=fixed.map(x=>{
  const g=(s.people||[]).find(p=>p&&p.id===x.id);
  if(!ok361(g))return null;
  const own=Math.min(fin361(x.own),Math.max(0,fin361(g.privateCash)));
  if(!(own>0))return null;
  return {g,own,money:own>=fin361(x.own)?fin361(x.money):own*fin361(x.money)/fin361(x.own,1),far:far361(g)};
 }).filter(Boolean);
 const sum=applyGifts361(gifts);
 if(z.hk.env)delete z.hk.env;
 // Запись — зарисовка, не каждый год; просьба (окно) — ответ, всегда.
 if(age<C.minAge)return;
 const gap=C.recGap[0]+Math.floor(h361('hrg|'+fin361(z.hk.rq))*(C.recGap[1]-C.recGap[0]+1));
 const write=!!ask||C.rec.includes(age)||z.hk.rq==null||age-z.hk.rq>=gap;
 if(!write)return;
 const one=ps.length<2,Q=P.role==='Отец'?'Папа':'Мама',pv={pg:P.gender==='m'||P.role==='Отец'?'m':'f',Q,q:Q.toLowerCase()};
 const X=how==='gift'?heroGift361(age):'',G=friends.map(f=>f.name).join(', ');
 const granny=(s.people||[]).some(p=>p.alive&&p.role==='Бабушка');
 let list=how==='party'?(G?T.t.party:T.t.partyNone):how==='out'?(age>=11?(one?T.t.outTeen1:T.t.outTeen):T.t.out):how==='money'?(one?T.t.money1:T.t.money):how==='none'?(type==='indiff'?T.t.noneIndiff:T.t.none):T.t[how]||T.t.family;
 if(!granny)list=list.filter(x=>!/бабушки/.test(x));
 const body=pick361(list,'ht|'+age,z.hk.lt);
 let text=fill361(body,{gender:s.gender},{A:yrs361(age),G,X:gA361(X),Y:gN361(X),S:money(v),...pv});
 if(ask&&ask.want!=='none'){
  if(ask.ok&&ask.want==='gift'&&how==='gift')text+=T.askOkGift;
  else{const W=fill361(T.want[ask.want]||'',{gender:s.gender},{X:gA361(heroGift361(age))});text+=fill361(ask.ok?(one?T.askOk1:T.askOk):(one?T.askNo1:T.askNo),null,{W,...pv});}
 }
 text+=giftsText361(gifts,sum);
 if(rec361(ask?'a':'s',fill361(T.title,null,{A:yrs361(age)}),text)){z.hk.rq=age;z.hk.lt=body;}
}
// Прогноз 27514: в месяц дня рождения — деньги, которые придут вам (подростку — «деньги вместо подарка», подарки бабушек и
// дедушек), разово через depositBack27514 (как «деньги к 18» 275.99). План — та же heroPlan361 на возраст и месяц дня
// рождения (at27514 на k+1) по деньгам родителей после месяца k (fcPocket67 275.67).
const fc361={P:null};
function heroWhen361(n){
 if(!s||s.dead||!on361()||!rd361()||fin361(s.age)+1>=18||typeof at27514!=='function')return null;
 if(!(typeof homeParents298==='function'&&homeParents298().length))return null;
 const m0=fin361(s.clock?.month),bm=heroBm361();
 for(let k=1;k<=n;k++)if((m0+k)%12===bm)return {k,tick:t361()+k,g:0};
 return null;
}
function heroCalc361(P){
 const m=typeof fcPocket67!=='undefined'&&fcPocket67?.cash?fcPocket67.cash[P.tick+1]:null;
 const ad=(typeof minorExpenseAdults137==='function'?minorExpenseAdults137():[]).filter(p=>p&&p.alive),keep=ad.map(p=>[p,p.privateCash]);
 try{
  if(m)for(const p of ad)if(Object.prototype.hasOwnProperty.call(m,p.id))p.privateCash=m[p.id];
  const age=fin361(s.age)+1,env=env361(age)||grands361();
  const pl=calm361(()=>at27514(P.k+1,()=>heroPlan361(fin361(s.age))));
  const g=(pl&&pl.how==='money'?fin361(pl.v):0)+env.reduce((n,x)=>n+fin361(x.money),0);
  return g>=1?g:0;
 }finally{for(const [p,v] of keep)p.privateCash=v;}
}
if(typeof depositBack27514==='function'){
 const b=depositBack27514;
 depositBack27514=function(tick,...rest){
  let v=b.call(this,tick,...rest);
  try{const P=fc361.P;if(P&&P.tick===tick){P.g=heroCalc361(P);v=fin361(v)+P.g;}}catch(e){console.error(e);}
  return v;
 };
}
if(typeof forecast27514==='function'){
 const b=forecast27514;
 forecast27514=function(n=6,...rest){
  const keep=fc361.P;let P=null;
  try{P=heroWhen361(n);}catch(e){P=null;}
  fc361.P=P;
  let out;
  try{out=b.call(this,n,...rest);}finally{fc361.P=keep;}
  try{
   if(P&&P.g>=1&&Array.isArray(out)){
    const r=out.find(x=>x&&x.tick===P.tick);
    if(r){
     const dep=fin361(r.once)-P.g;r.once=Math.max(0,dep);r.bday361=P.g;
     r.notes=(r.notes||[]).filter(x=>!/^вернут залог /.test(x));
     if(dep>=1)r.notes.push('вернут залог '+money(dep));
     r.notes.push(fill361(T361.hero.fcNote,null,{S:money(P.g)}));
    }
   }
  }catch(e){console.error(e);}
  return out;
 };
}
// monthlyBudget: поле bday361 (не доход), если день рождения — после ближайшего хода; не внутри хода месяца.
if(typeof monthlyBudget==='function'){
 const b=monthlyBudget;
 monthlyBudget=function(...a){
  const r=b.apply(this,a);
  try{
   if(r&&heroWhen361(1)&&!(typeof inMonth344!=='undefined'&&inMonth344>0)&&!(typeof quiet282!=='undefined'&&quiet282>0)){
    const g=fin361(forecast27514(1)?.[0]?.bday361);if(g>=1)r.bday361=g;
   }
  }catch(e){console.error(e);}
  return r;
 };
}

// ======================= Месяц, год, дела =======================
function month361(){
 const fresh=!s.bday361,z=st361();
 if(fresh)return; /* старое сохранение или новая жизнь: снимок, задним числом ничего */
 kidMonth361(z);
 closeMonth361(z);
 askMonth361(z);
 envMonth361(z);
}
if(B361.autonomousMonth)autonomousMonth=function(...a){
 const out=B361.autonomousMonth.apply(this,a);
 try{if(on361()&&s&&!s.dead)month361();}catch(e){console.error(e);}
 return out;
};
if(B361.rollYear)rollYear=function(...a){
 const on=on361()&&!!s&&!s.dead&&!!rd361(),age0=s?.age,head=s?.log?.[0];
 const bd=on?s.wed359?.bd:null,plan=bd&&bd.age===fin361(age0)+1?{...bd,guests:(bd.guests||[]).slice()}:null;
 const r=B361.rollYear.apply(this,a);
 try{
  if(on&&s&&!s.dead&&Number.isFinite(age0)&&s.age===age0+1){
   if(s.age<18)heroKid361(s.age);else heroGifts361(s.age,head,plan);
  }
 }catch(e){console.error(e);}
 return r;
};
if(B361.finishTask)finishTask=function(t,...r){
 if(t&&t.kind==='bday361'){
  if(['completed','cancelled','paused'].includes(t.state)||fin361(t.progress)<fin361(t.duration,1))return;
  try{kidDone361(t.bd361);}catch(e){console.error(e);}
  try{if(typeof archiveTask05==='function')archiveTask05(t,'completed');}catch(e){}
  return;
 }
 return B361.finishTask.call(this,t,...r);
};
// Подготовка праздника идёт по календарю (праздник — в свой месяц), часы стоят в неделе; отмена до начала — деньги назад.
try{if(typeof time276==='object'&&time276?.always instanceof Set)time276.always.add('bday361');}catch(e){}
// Наследник 274: решения по зерну жизни (желания детей, подарки, просьбы) — свои, не повтор прежнего героя.
try{if(typeof heroKeys27568!=='undefined'&&Array.isArray(heroKeys27568)&&!heroKeys27568.includes('2752|361|'))heroKeys27568.push('2752|361|');}catch(e){}
try{if(typeof prepaid27573!=='undefined'&&prepaid27573&&!prepaid27573.bday361)prepaid27573.bday361={back:true,pay:['День рождения ребёнка']};}catch(e){}

// ======================= «Ожидают ответа» =======================
function items361(){
 if(!s||s.dead||!on361()||!rd361())return [];
 const out=[],T=T361;
 for(const e of kidNow361()){
  const far=where361(e.p).w!=='home';
  out.push({ref:{kind:'b361',id:e.key},q:{person:e.p.id,kind:'b361',status:'offered'},title:fill361(T.kid.item,e.p),note:fill361(far?T.kid.noteFar:T.kid.note,e.p,{A:yrs361(e.k)}),expires:t361()+1});
 }
 for(const e of closeNow361()){
  let R='';try{R=typeof kinLabel2757==='function'?kinLabel2757(e.p):'';}catch(err){R='';}
  out.push({ref:{kind:'b361',id:e.key},q:{person:e.p.id,kind:'b361',status:'offered'},title:fill361(T.close.item,e.p),note:fill361(T.close.note,e.p,{R:R||e.p.role||''}),expires:t361()+1});
 }
 return out.filter(it=>!(typeof snoozed270==='function'&&snoozed270(it.ref,it.q)));
}
if(B361.decisionItems24)decisionItems24=function(...a){
 const list=B361.decisionItems24.apply(this,a);
 try{
  const add=items361();
  if(!Array.isArray(list)||!add.length)return list;
  const i=list.findIndex(x=>x?.ref?.kind==='thought2771');
  return i>=0?[...list.slice(0,i),...add,...list.slice(i)]:[...list,...add];
 }catch(e){console.error(e);return list;}
};
if(B361.decisionRecord24)decisionRecord24=function(ref,...a){return ref?.kind==='b361'?{person:items361().find(i=>i.ref.id===ref.id)?.q.person??'player',kind:'b361',status:'offered'}:B361.decisionRecord24.call(this,ref,...a);};
if(B361.decisionActive24)decisionActive24=function(ref,...a){return ref?.kind==='b361'?items361().some(i=>i.ref.id===ref.id):B361.decisionActive24.call(this,ref,...a);};
if(B361.openDecision24)openDecision24=function(kind,id,...a){
 if(kind!=='b361')return B361.openDecision24.call(this,kind,id,...a);
 return String(id).startsWith('k|')?kidMenu361(id):closeMenu361(id);
};
if(B361.dismissKind59)dismissKind59=function(ref,...a){return ref?.kind==='b361'?(decisionActive24(ref)?'snooze':null):B361.dismissKind59.call(this,ref,...a);};
if(B361.topic270)topic270=function(ref,q,...a){return ref?.kind==='b361'?'b361:'+String(ref.id).split('|').slice(0,2).join('|'):B361.topic270.call(this,ref,q,...a);};

// Продолжение 274: решения и даты — прежнего героя.
if(B361.transformLife274)transformLife274=function(F,O,...rest){
 const out=B361.transformLife274.call(this,F,O,...rest);
 try{if(F&&F!==O&&F.bday361)delete F.bday361;}catch(e){console.error(e);}
 return out;
};
