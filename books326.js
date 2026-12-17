'use strict';
// 326 «Книги: приоритет, архив, судьба» (бэклог 0512, пункт 28; просьба владелицы 63). План — docs/plans/books/plan-326.md.
//  • Приоритет рукописи (2/4/8 ч/нед.) меняет срок и качество: темп письма × books326Cfg.pri[h].v (подмена planPace276 на
//    время месяца рукописей — один вызов на рукопись), прибавка качества × .q. Срок и качество на кнопках — те же функции
//    (fc326). Прибавка часов — через окно «Неделя не сходится» (gate276).
//  • Архив не тупик: убрать можно любую неизданную рукопись (p.arch326 — откуда), «Достать из архива» возвращает туда же
//    (рукопись в работе — на паузу), если незавершённых меньше пяти; «Доработать рукопись» — готовую и отклонённую:
//    p.rev326 {from, add, q0, qT}, масштаб растёт на add, качество идёт от q0 к qT по прогрессу, итог — «Доработка закончена».
//  • Одна репутация: creative27().reputation — вид от reputation262.literature (rep27View326; своя прибавка базы при выходе
//    отменяется — книгу двигают отзывы 313 один раз), вышедшая книга — 1 работа в кривой 262 (рукопись — 0,5), старые очки
//    один раз переходят в 262 (migrate326).
//  • Доход: у новых книг договор пересчитывается при выходе (total326); «хвост» продаж после договора, переиздания и
//    переводы — отрезки p.seg326 [{k, t0, m, total, cc, paid, last}], они платят равными долями в месяц, как договор.
//    Регулярное (договор, хвост, издания, переводы) — строка «Авторские · «…»» в lines27514 (не в строках образа жизни 282:
//    авторские уже идут в его «нерегулярное» через базу налога 266), прогнозе и monthlyBudget — прогноз = факт; разовое
//    (аванс за перевод, опцион, права на фильм) — в момент события, как прежние выплаты, с базой tax266().creative.
//  • Судьба книги — строка в «Рукописях и публикациях» и в «Законченных работах», раздел «Судьба книги» в карточке.
//  • События — h2752 по книге и месяцу (случайные числа игры не тратятся): допечатка, мягкая обложка, юбилейное, перевод,
//    экранизация (пункт «Ожидают ответа» film326 → окно «Права на экранизацию»).
//  • Книжный клуб: «На обсуждении · пойти / вести разговор / пропустить» в «Программе и участии» (m.club326),
//    «Прочитанное в клубах» — список (только чтение).
// Отрисовка не пишет (читает s.creative27 напрямую), старое сохранение — снимок в первом месяце (migrate326), продолжение 274
// — s.books326 у новой жизни заново (книги умершего героя не переходят: у новой жизни свой s.creative27).
const C326=books326Cfg,T326=books326T;
const B326={creativeMonth27,bookMenu27,workCount262:typeof workCount262==='function'?workCount262:null,
 lines27514:typeof lines27514==='function'?lines27514:null,monthlyBudget:typeof monthlyBudget==='function'?monthlyBudget:null,
 completedWorks60:typeof completedWorks60==='function'?completedWorks60:null,
 decisionItems24,decisionRecord24,decisionActive24,openDecision24,
 dismissKind59:typeof dismissKind59==='function'?dismissKind59:null,topic270:typeof topic270==='function'?topic270:null,
 clubProgramMonth245:typeof clubProgramMonth245==='function'?clubProgramMonth245:null,
 clubProgramMenu245:typeof clubProgramMenu245==='function'?clubProgramMenu245:null,
 transformLife274:typeof transformLife274==='function'?transformLife274:null};
function fin326(v){v=Number(v);return Number.isFinite(v)?v:0;}
function h326(key){return typeof h2752==='function'?h2752('326|'+key):.5;}
function fill326(t,o={}){return String(t??'').replace(/\{(\w+)\}/g,(m,k)=>o[k]!=null?String(o[k]):m);}
function safe326(fn,fb=null){try{return fn();}catch(e){(window.__errors326??=[]).push(String(e?.stack||e));console.error(e);return fb;}}
function cl326(v,a=0,b=100){return Math.max(a,Math.min(b,v));}
function projects326(){return Array.isArray(s?.creative27?.projects)?s.creative27.projects:[];}
function book326(id){return projects326().find(p=>p.id===id)||null;}
function quote326(t){return '«'+String(t??'').replace(/[«»]/g,'')+'»';}
function when326(t,form){try{return form==='in'?inMonth273(t):form==='since'?sinceMonth273(t):form==='until'?untilMonth273(t):month273(t,{});}catch(e){return T326.noYear;}}
function span326(n){n=Math.max(1,Math.round(n));return n+' мес.';}
function nice326(n){if(n<100)return Math.round(n);const k=Math.pow(10,Math.floor(Math.log10(n))-1);return Math.round(n/k)*k;}
function int326(n){return Math.round(n).toLocaleString('ru-RU');}

// ---------- репутация: одна, 262 ----------
function repV326(){return fin326(s?.reputation262?.literature?.value)||1;}
// После проверки 326: старые очки своей репутации книг (s.books326.old) в 262 не переходят — иначе у старого сохранения
// гонорары литературных заказов подскакивали на 40–50%; они остаются полом для книг (шанс издателя, аудитория).
function rep27View326(){return Math.round(Math.max(cl326((repV326()-1)/2*100),fin326(s?.books326?.old))*10)/10;}
if(B326.workCount262)workCount262=function(track,...a){
 const n=B326.workCount262.call(this,track,...a);
 if(track!=='literature')return n;
 // Вышедшая после 326 книга — работа, как заказ (рукопись и книги до 326 — по-прежнему 0,5: без скачка гонораров).
 const pub=new Set(projects326().filter(p=>p.status==='published'&&p.contract?.v326).map(p=>p.id));
 return n+(s.creative47?.works||[]).filter(w=>w.kind==='book'&&pub.has(w.source)).length*.5;
};

// ---------- приоритет: срок и качество ----------
function pri326(h){return C326.pri[h]||C326.pri[4];}
function media326(){return fin326(s?.path16?.experience?.skills?.media)||fin326(s.skill);}
function rate326(){return media326()*.6+fin326(s.mood)*.2+20;}
function pace326(){try{return typeof planPace276==='function'?planPace276('plans',.5):1;}catch(e){return 1;}}
// Сколько ещё писать и каким выйдет качество при h ч/нед. (те же формулы, что месяц). paused — как будто вернулись.
function fc326(p,h=p.hours){
 const pr=pri326(h),left=Math.max(0,p.scale-p.progress),pace=Math.max(.15,pace326())*pr.v;
 const months=Math.max(1,Math.ceil(left/pace-1e-9));
 if(p.rev326){const r=p.rev326;return {months,q:Math.round(r.qT)};}
 return {months,q:Math.round(cl326(fin326(p.quality)+rate326()*(left/Math.max(1,p.scale))*pr.q))};
}
function unfinished326(){return projects326().filter(p=>['active','paused','ready','review','rejected'].includes(p.status)).length;}

// ---------- деньги книги ----------
function W326(cc){return fin326(countries[cc]?.wage)||fin326(c().wage);}
function total326(p){
 const M=C326.money,a=cl326(fin326(p.audience),0,100)/100;
 const route=p.house272?'pub':p.route==='self'?'self':'pub';
 return Math.round(W326(p.contract?.country||s.country)*(M.base+M.k*Math.pow(a,M.pow))*(route==='self'?M.self:1)*(1+M.rep*(repV326()-1)));
}
function per326(p){
 const M=C326.money,cc=p.contract?.country||s.country,route=p.route==='self'&&!p.house272?'self':'pub';
 return Math.max(.01,(fin326(countries[cc]?.cost)||fin326(c().cost))*M.price*M.rate[route]);
}
function fx326(cc){try{const v=typeof fxRate86==='function'?fxRate86(cc):1;return Number.isFinite(v)&&v>0?v:1;}catch(e){return 1;}}
function houseLive326(p){return !!(p.house272&&typeof bzById272==='function'&&bzById272(p.house272));}
// Договор: сколько придёт в месяц тика t (в валюте страны сейчас). Месяц уже прошёл — то, что заплатили.
function contractAt326(p,t){
 const k=p.contract;if(p.status!=='published'||!k||!(k.months>0)||houseLive326(p))return 0;
 const last=fin326(s.creative27?.last),one=fin326(k.total)/k.months*fx326(k.country);
 if(t<=last)return (p.payments||[]).includes(p.id+':'+t)?one:0;
 const R=k.months-fin326(p.paidMonths);
 return t>p.released&&t-last<=R?one:0;
}
function segAt326(g,t){
 if(!(g.m>0)||t<g.t0||t>=g.t0+g.m)return 0;
 if(t<=g.last&&g.last-t>=fin326(g.paid))return 0;
 return fin326(g.total)/g.m*fx326(g.cc);
}
function royaltyAt326(p,t=s.clock.ticks){
 let v=contractAt326(p,t);
 if(p.status==='published'&&!houseLive326(p))for(const g of p.seg326||[])v+=segAt326(g,t);
 return v;
}
function royalties326(){
 if(!s||s.dead)return [];
 const out=[];
 for(const p of projects326()){const v=royaltyAt326(p);if(v>=.5)out.push({p,v});}
 return out;
}
// Разовое: на счёт, в доход месяца, в доход книги и в базу налога 266 (как авторские 275.15).
function pay326(p,v){
 v=fin326(v);if(!(v>=.5))return 0;
 s.cash=fin326(s.cash)+v;s.clock.income=fin326(s.clock.income)+v;p.income=fin326(p.income)+v;
 try{if(typeof tax266==='function')tax266().creative+=v;}catch(e){}
 return v;
}
// Сколько продано (экземпляров) в своей стране — по тому, что уже заплатили договор и издания, по цене экземпляра.
function sold326(p){
 const f=p.fate326;if(!f||!(f.per>0))return 0;
 const k=p.contract;let paid=k?fin326(k.total)/Math.max(1,k.months)*fin326(p.paidMonths):0;
 for(const g of p.seg326||[])if(g.k!=='tr')paid+=fin326(g.total)/Math.max(1,g.m)*fin326(g.paid);
 return paid/f.per;
}
function succ326(p){return cl326((fin326(p.audience)*.6+fin326(p.critics)*.4-40)/50,0,1)*(1+.1*(repV326()-1));}

// ---------- выход книги и снимок старых ----------
function fate326Of(p){
 const per=per326(p),exp=fin326(p.contract?.total)/per,R=C326.money.run;
 return {v:326,per,cc:p.contract?.country||s.country,run:p.route==='self'&&!p.house272?0:Math.round(cl326(nice326(exp*R.share),R.min,R.max)/100)*100};
}
function onPublish326(p,T){
 if(!p.contract||p.contract.v326)return;
 // Своё издательство (272.1): выручка — у дела, его экономика посчитана стендом дела по прежней формуле — её и оставляем.
 if(!p.house272)p.contract.total=total326(p);
 p.contract.v326=1;
 p.fate326=fate326Of(p);
 const a=fin326(p.audience),L=C326.tail;
 if(a>=L.aud&&!p.house272){
  const sh=L.share[0]+(L.share[1]-L.share[0])*cl326((a-L.aud)/(100-L.aud),0,1);
  (p.seg326??=[]).push({k:'tail',t0:p.released+p.contract.months+1,m:L.months,total:Math.round(p.contract.total*sh),cc:p.contract.country,paid:0,last:p.released+p.contract.months});
 }
 try{if(typeof reputation262==='function')reputation262('literature').last=T;}catch(e){}
}
function state326(){return s.books326??={v:326,t0:s.clock.ticks};}
function migrate326(x){
 const st=state326();
 if(st.mig)return;
 st.mig=s.clock.ticks;
 // Старые очки своей репутации книг — пол для книг (rep27View326), 262 не трогается.
 const old=fin326(x.reputation);
 if(old>0)st.old=Math.round(old*10)/10;
 // Вышедшие книги — снимок судьбы (договор прежний); тираж, который уже разошёлся, — без записи «Допечатка».
 for(const p of x.projects||[])if(p.status==='published'&&p.contract&&!p.fate326){p.fate326=fate326Of(p);p.fate326.old=1;if(p.fate326.run>0&&sold326(p)>=p.fate326.run)p.fate326.re=s.clock.ticks;}
}

// ---------- события книги ----------
function lang326(cc){return books326Lang[cc]||['en','английский',1];}
function trMax326(p){let n=0;for(const [a,k] of C326.tr.max)if(fin326(p.audience)>=a)n=k;if(!n&&fin326(p.critics)>=C326.tr.crit)n=1;return n;}
function trPick326(p,T){
 const src=lang326(p.contract?.country||s.country)[0],done=new Set((p.seg326||[]).filter(g=>g.k==='tr').map(g=>g.lang));
 const langs=new Map();
 for(const [cc,[l,,w]] of Object.entries(books326Lang))if(l!==src&&!done.has(l)&&countries[cc]&&!countryHidden357(cc)/* 357 */)langs.set(l,(langs.get(l)||[]).concat([[cc,w]]));
 const list=[...langs.entries()].map(([l,arr])=>({l,arr,w:arr[0][1]}));
 if(!list.length)return null;
 const sum=list.reduce((n,x)=>n+x.w,0);let r=h326('trl|'+p.id+'|'+T)*sum,pick=list[list.length-1];
 for(const x of list){if((r-=x.w)<0){pick=x;break;}}
 const cc=pick.arr[Math.floor(h326('trc|'+p.id+'|'+T)*pick.arr.length)%pick.arr.length][0];
 return {lang:pick.l,cc};
}
function ed326(p,k,T,months,share,rec){
 const total=Math.round(fin326(p.contract.total)*share);
 (p.seg326??=[]).push({k,t0:T+1,m:months,total,cc:p.contract.country,paid:0,last:T});
 if(rec)log326(rec[0],rec[1],{T:p.title});
}
function log326(title,text,o={},tag='Творчество'){
 try{return log(fill326(title,o),fill326(text,o),tag);}catch(e){console.error(e);}
}
function eventsBook326(p,T){
 if(p.status!=='published'||!p.fate326||!p.contract||p.house272)return;
 const age=T-p.released,a=fin326(p.audience),cr=fin326(p.critics),S=succ326(p),key=p.id+'|'+T,E=C326.ed,f=p.fate326;
 const has=k=>(p.seg326||[]).some(g=>g.k===k);
 // Допечатка: первый тираж разошёлся.
 if(f.run>0&&!f.re&&sold326(p)>=f.run){f.re=T;const more=Math.round(nice326(f.run*.5)/100)*100||500;log326(T326.recReprint[0],T326.recReprint[1],{T:p.title,R:int326(f.run),M:int326(more)});}
 // Мягкая обложка.
 if(!has('paper')&&p.route!=='self'&&a>=E.paper.aud&&age>=E.paper.from&&age<=E.paper.to&&h326('paper|'+key)<E.paper.p*S)ed326(p,'paper',T,E.paper.months,E.paper.share,T326.recEd.paper);
 // Юбилейное — к десятилетию.
 if(!has('anniv')&&age===E.anniv.at&&(a>=E.anniv.aud||cr>=E.anniv.crit)&&h326('anniv|'+p.id)<E.anniv.p)ed326(p,'anniv',T,E.anniv.months,E.anniv.share,T326.recEd.anniv);
 // Перевод.
 const R=C326.tr,trs=(p.seg326||[]).filter(g=>g.k==='tr').length,filmed=p.film326?.st==='film';
 if(trs<trMax326(p)&&age>=R.from&&age<=R.to&&h326('tr|'+key)<R.p*S*(filmed?2:1)){
  const w=trPick326(p,T);
  if(w){
   const cc0=p.contract.country,ratio=W326(w.cc)*fx326(w.cc)/Math.max(1,W326(cc0)*fx326(cc0)),mr=cl326(Math.sqrt(ratio),.4,2);
   const all=fin326(p.contract.total)*R.share*(.5+S)*mr,adv=all*R.adv;
   (p.seg326??=[]).push({k:'tr',lang:w.lang,tc:w.cc,t0:T+1,m:R.months,total:Math.round(all-adv),cc:cc0,paid:0,last:T});
   const got=pay326(p,adv*fx326(cc0));
   log326(T326.recTr[0],T326.recTr[1],{T:p.title,L:lang326(w.cc)[1],C:typeof inCountry27536==='function'?inCountry27536(w.cc):'',M:money(got)});
  }
 }
 // Экранизация: предложение — пункт «Ожидают ответа».
 const F=C326.film;
 if(!p.film326&&(a>=F.aud||cr>=F.crit&&a>=F.aud2)&&age>=F.from&&age<=F.to&&h326('film|'+key)<F.p*(.5+S)){
  const cc0=p.contract.country||s.country,W=W326(cc0),fee=Math.round(W*(F.option[0]+(F.option[1]-F.option[0])*S));
  p.film326={st:'offer',t:T,until:T+F.item,studio:books326Studios[Math.floor(h326('studio|'+p.id)*books326Studios.length)%books326Studios.length],
   fee,cc:cc0,made:h326('made|'+p.id)<F.made[0]+(F.made[1]-F.made[0])*S};
  // Предложение с ответом — окном через шлюз 277b (правило 275.71) и пунктом «Ожидают ответа» до срока.
  if(Array.isArray(s.pending)&&!s.pending.some(q=>q?.type==='film326'&&q.book===p.id))s.pending.push({type:'film326',book:p.id});
 }
 // Экранизация: срок опциона.
 const fm=p.film326;
 if(fm?.st==='offer'&&T>=fm.until){fm.st='expired';log326(T326.recExpired[0],T326.recExpired[1],{T:p.title,S:fm.studio});}
 if(fm?.st==='option'&&T>=fm.until){
  const fee=fin326(fm.fee)*fx326(fm.cc);
  if(fm.made){fm.st='film';fm.ft=T;const got=pay326(p,fee*F.rest);
   log326(T326.recFilm[0],T326.recFilm[1],{T:p.title,S:fm.studio,M:money(got)});
   if(!has('film'))ed326(p,'film',T,E.film.months,E.film.share,T326.recEd.film);
  }else if(!fm.renew&&h326('renew|'+p.id)<F.renew){fm.renew=T;fm.until=T+F.renewTerm;fm.made=h326('made2|'+p.id)<(F.made[0]+(F.made[1]-F.made[0])*S)*.8;
   const got=pay326(p,fee*.5);log326(T326.recRenew[0],T326.recRenew[1],{T:p.title,S:fm.studio,M:money(got)});
  }else{fm.st='lapsed';fm.lt=T;log326(T326.recLapsed[0],T326.recLapsed[1],{T:p.title});}
 }
}
function paySegs326(p,T){
 if(p.status!=='published'||houseLive326(p))return;
 for(const g of p.seg326||[]){
  if(T<g.t0||T>=g.t0+g.m||g.last>=T)continue;
  g.last=T;g.paid=fin326(g.paid)+1;pay326(p,fin326(g.total)/g.m*fx326(g.cc));
 }
}

// ---------- месяц рукописей ----------
creativeMonth27=function(...a){
 const x=s?.creative27;
 if(!s||s.dead||!x||!(x.last<s.clock.ticks))return B326.creativeMonth27.apply(this,a);
 const T=s.clock.ticks;
 safe326(()=>migrate326(x));
 const before=new Map(x.projects.map(p=>[p.id,{st:p.status,q:fin326(p.quality)}]));
 const revising=new Set(x.projects.filter(p=>p.status==='active'&&p.rev326).map(p=>p.id));
 x.reputation=rep27View326();
 const ppBase=typeof planPace276==='function'?planPace276:null,logBase=log,used=new Map();let i=0;
 if(ppBase)planPace276=function(area,...r){
  const v=ppBase.call(this,area,...r);if(area!=='plans')return v;
  while(i<x.projects.length&&x.projects[i].status!=='active')i++;
  const p=x.projects[i++];if(!p)return v;const u=v*pri326(p.hours).v;used.set(p.id,{u,pr:fin326(p.progress)});return u;
 };
 log=function(title,text,...rest){
  const tx=String(text??'');
  if(title==='Рукопись завершена'&&x.projects.some(p=>revising.has(p.id)&&tx.startsWith(p.title+'.')))return;
  if(title==='Книга опубликована'&&tx.includes(T326.pubOld))text=tx.replace(T326.pubOld,T326.pubTail);
  return logBase.call(this,title,text,...rest);
 };
 let out;
 try{out=B326.creativeMonth27.apply(this,a);}
 finally{if(ppBase)planPace276=ppBase;log=logBase;}
 safe326(()=>{
  // Своей прибавки репутации у книги больше нет: одна репутация — 262 (её двигают отзывы 313).
  x.reputation=rep27View326();
  for(const p of x.projects){
   const b=before.get(p.id);if(!b)continue;
   if(b.st==='active'&&revising.has(p.id)&&p.rev326){
    const r=p.rev326,f=cl326((fin326(p.progress)-r.from)/Math.max(.1,r.add),0,1);
    p.quality=Math.round((r.q0+(r.qT-r.q0)*f)*10)/10;
    if(p.status==='ready'){
     p.quality=r.qT;p.history.push({tick:T,text:'Доработка закончена'});
     log326(T326.recRevised[0],T326.recRevised[1],{T:p.title,A:Math.round(r.q0),B:Math.round(r.qT)});
     const w=(s.creative47?.works||[]).find(w=>w.source===p.id);if(w)w.quality=p.quality;
     p.revs326=fin326(p.revs326)+1;delete p.rev326;
    }
   }else if(b.st==='active'){
    // Прибавка базы — за весь темп месяца; в последний месяц рукопись дописана раньше: только за написанное.
    const dq=fin326(p.quality)-b.q,u=used.get(p.id),part=u&&u.u>0?cl326((fin326(p.progress)-u.pr)/u.u,0,1):1;
    if(dq>0)p.quality=cl326(b.q+dq*part*pri326(p.hours).q);
    if(p.status==='ready'){const w=(s.creative47?.works||[]).find(w=>w.source===p.id);if(w)w.quality=p.quality;}
   }
   if(p.status==='published'&&b.st!=='published'&&p.released===T)onPublish326(p,T);
  }
  for(const p of x.projects){eventsBook326(p,T);paySegs326(p,T);}
 });
 return out;
};

// ---------- архив, доработка, приоритет: кнопки ----------
function setPri326(id,h){
 const p=book326(id);if(!p||!['active','paused'].includes(p.status)||!C326.pri[h]||p.hours===h)return false;
 const go=()=>{p.hours=h;save();};
 if(p.status==='active'&&h>p.hours&&typeof gate276==='function'){
  if(!gate276({label:fill326(T326.priGate,{T:p.title}),hours:h-p.hours,area:'plans',go,after:()=>bookMenu27(id)}))return false;
 }
 go();bookMenu27(id);return true;
}
// «Вернуться к рукописи» (пауза → в работе): часы рукописи снова в неделе — через «Неделя не сходится».
function resume326(id){
 const p=book326(id);if(!p||p.status!=='paused')return false;
 const go=()=>{if(p.status!=='paused')return;p.status='active';save();};
 if(typeof gate276==='function'&&!gate276({label:fill326(T326.priGate,{T:p.title}),hours:p.hours,area:'plans',go,after:()=>bookMenu27(id)}))return false;
 go();bookMenu27(id);return true;
}
function archive326(id){
 const p=book326(id);if(!p||!['active','paused','ready','rejected'].includes(p.status))return false;
 p.arch326={from:p.status,t:s.clock.ticks};
 if(p.rev326){p.scale=p.rev326.from;p.progress=Math.min(p.progress,p.scale);p.quality=p.rev326.q0;p.arch326.from=p.rev326.st0||'ready';delete p.rev326;}
 p.status='abandoned';p.history.push({tick:s.clock.ticks,text:'Рукопись убрана в архив'});
 save();bookMenu27(id);return true;
}
function restoreTo326(p){
 const from=p.arch326?.from||(p.progress>=p.scale?'ready':'paused');
 return from==='active'?'paused':from;
}
function restore326(id){
 const p=book326(id);if(!p||p.status!=='abandoned'||unfinished326()>=C326.limit)return false;
 p.status=restoreTo326(p);delete p.arch326;
 p.history.push({tick:s.clock.ticks,text:'Рукопись снова в работе'});
 save();bookMenu27(id);return true;
}
function revPlan326(p){
 const R=C326.rev,add=Math.round(cl326(p.scale*R.share,R.min,R.max)),q0=fin326(p.quality);
 const top=Math.min(R.cap,rate326()*R.lift),gain=Math.max(0,(top-q0)*R.gain);
 return {add,q0,qT:Math.round(Math.min(R.cap,q0+gain)*10)/10,ok:gain>=R.minGain};
}
function revise326(id){
 const p=book326(id);if(!p||!['ready','rejected'].includes(p.status))return false;
 const r=revPlan326(p);if(!r.ok)return false;
 const go=()=>{
  if(!['ready','rejected'].includes(p.status))return;
  p.rev326={from:p.progress,add:r.add,q0:r.q0,qT:r.qT,st0:p.status,t:s.clock.ticks};
  p.scale=p.progress+r.add;p.status='active';
  p.history.push({tick:s.clock.ticks,text:'Начата доработка рукописи'});
  save();
 };
 if(typeof gate276==='function'&&!gate276({label:fill326(T326.priGate,{T:p.title}),hours:p.hours,area:'plans',go,after:()=>bookMenu27(id)}))return false;
 go();bookMenu27(id);return true;
}

// ---------- судьба книги (только чтение) ----------
function revWords326(p){
 const r=p.rev313?.done?p.rev313:null;if(!r)return '';
 try{return typeof label313==='function'?label313(r,{track:'literature',nk:r.nk}):'';}catch(e){return '';}
}
function trLangs326(p){return [...new Set((p.seg326||[]).filter(g=>g.k==='tr').map(g=>lang326(g.tc)[1]))];}
function nextPay326(p){
 const T=s.clock.ticks,v=royaltyAt326(p,T+1);if(!(v>=.5))return '';
 let end=T+1;while(end<T+240&&royaltyAt326(p,end+1)>=.5)end++;
 return fill326(T326.nextPay,{M:money(v),D:when326(end,'until')});
}
function fateParts326(p){
 const S=T326.st,T=s.clock.ticks,out=[];
 if(p.status==='active'){out.push(fill326(S.active,{M:span326(fc326(p).months)}));return out;}
 if(p.status==='paused'){out.push(fill326(S.paused,{P:Math.round(fin326(p.progress)/Math.max(1,p.scale)*100)+'%'}));return out;}
 if(p.status==='ready'){out.push(S.ready);return out;}
 if(p.status==='review'){out.push(fill326(p.route==='self'&&!p.house272?S.reviewSelf:S.review,{D:when326(p.due,'in')}));return out;}
 if(p.status==='rejected'){out.push((p.retry||0)>T?fill326(S.rejected,{D:when326(p.retry,'since')}):S.rejectedNow);return out;}
 if(p.status==='abandoned'){out.push(S.abandoned);return out;}
 if(p.status!=='published')return out;
 out.push(fill326(S.published,{D:when326(p.released,'in')}));
 if(houseLive326(p)){try{out.push(fill326(T326.house,{B:bzById272(p.house272).title}));}catch(e){}}
 const n=sold326(p);
 if(p.fate326)out.push(n>=100?fill326(T326.sold,{N:int326(nice326(n))}):T326.soldFew);
 const rv=revWords326(p);if(rv)out.push(rv.charAt(0).toLowerCase()+rv.slice(1));
 if(p.fate326?.re)out.push(T326.reprint);
 for(const g of p.seg326||[])if(T326.eds[g.k]&&T>=g.t0-1)out.push(T326.eds[g.k]);
 const L=trLangs326(p);if(L.length)out.push(fill326(T326.trs,{L:L.join(', ')}));
 const fm=p.film326,FW=T326.film;
 if(fm&&FW[fm.st])out.push(fill326(FW[fm.st],{D:when326(fm.until-1,'until')}));
 return out;
}
function fateLine326(p){return safe326(()=>fateParts326(p).join(' · '),'');}
function fateSection326(p){
 const R=T326.fateRows,rows=[],T=s.clock.ticks;
 rows.push(fact20(R.state,fateParts326(p)[0]||''));
 if(p.status==='published'){
  if(p.fate326?.run)rows.push(fact20(R.run,int326(p.fate326.run)+' экз.'+(p.fate326.re?' · '+T326.reprint:'')));
  if(p.fate326){const n=sold326(p);rows.push(fact20(R.sold,n>=100?'около '+int326(nice326(n))+' экз.':T326.soldFew));}
  const eds=(p.seg326||[]).filter(g=>T326.eds[g.k]&&T>=g.t0-1).map(g=>T326.eds[g.k]);if(eds.length)rows.push(fact20(R.eds,eds.join(', ')));
  const L=trLangs326(p);if(L.length)rows.push(fact20(R.trs,L.join(', ')));
  const fm=p.film326;if(fm&&T326.film[fm.st])rows.push(fact20(R.film,fill326(T326.film[fm.st],{D:when326(fm.until-1,'until')})+(fm.studio?' · '+fm.studio:'')));
  rows.push(fact20(R.earned,money(fin326(p.income))));
  if(!houseLive326(p))rows.push(fact20(R.next,nextPay326(p)||T326.nextNone));
 }
 return section20(T326.fateSection,rows);
}

// ---------- карточка рукописи ----------
function priOpts326(p){
 return [2,4,8].map(h=>{
  const f=fc326(p,h),now=p.hours===h,hint=fill326(p.status==='paused'?T326.priHintPaused:T326.priHint,{M:span326(f.months),Q:f.q});
  return {label:fill326(T326.pri,{H:h}),hint:now?T326.priNow+': '+hint:hint,disabled:now,fn:()=>setPri326(p.id,h)};
 });
}
bookMenu27=function(id,...a){
 const p=book326(id);
 if(!p)return B326.bookMenu27.call(this,id,...a);
 const showBase=show;
 show=function(title,text,opts=[],...rest){
  show=showBase;
  safe326(()=>{
   opts=(opts||[]).slice();
   const sec=nextDetail20?.sections;
   if(Array.isArray(sec))sec.splice(sec.length?1:0,0,fateSection326(p));
   const j=opts.findIndex(o=>/^Приоритет: /.test(o?.label||''));
   if(j>=0)opts.splice(j,1,...priOpts326(p));
   const back0=opts.findIndex(o=>o?.label==='Вернуться к рукописи');
   if(back0>=0)opts[back0]={...opts[back0],fn:()=>resume326(id)};
   const k=opts.findIndex(o=>o?.label==='Убрать в архив');
   const arch={label:T326.archive,hint:T326.archiveHint,fn:()=>archive326(id)};
   if(k>=0)opts[k]=arch;
   const back=opts.findIndex(o=>o?.label==='Все проекты'),at=back>=0?back:opts.length,add=[];
   if(['ready','rejected'].includes(p.status)){
    const r=revPlan326(p);
    add.push({label:T326.revise,disabled:!r.ok,hint:r.ok?fill326(T326.reviseHint,{M:span326(Math.ceil(r.add/Math.max(.15,pace326()*pri326(p.hours).v)-1e-9)),H:p.hours,Q:Math.round(r.qT)}):T326.reviseTop,fn:()=>revise326(id)});
    add.push(arch);
   }
   if(p.status==='abandoned'){
    const full=unfinished326()>=C326.limit;
    add.push({label:T326.restore,disabled:full,hint:full?T326.restoreFull:fill326(T326.restoreHint,{W:T326.restoreWhere[restoreTo326(p)]||T326.restoreWhere.paused}),fn:()=>restore326(id)});
   }
   opts.splice(at,0,...add);
  });
  return showBase.call(this,title,text,opts,...rest);
 };
 try{return B326.bookMenu27.call(this,id,...a);}finally{show=showBase;}
};
booksMenu27=function(){
 const x=s.creative27||{projects:[]},v=repV326();
 const live=x.projects.filter(p=>p.status!=='abandoned'),arch=x.projects.filter(p=>p.status==='abandoned'),read=read326();
 show(T326.listTitle,fill326(T326.listText,{R:Math.round(rep27View326()),W:typeof reputationWord262==='function'?reputationWord262(v):''}),[
  {label:'Начать книгу',fn:newBookMenu27},
  ...live.map(p=>({label:p.title,hint:p.genre+' · '+fateLine326(p),fn:()=>bookMenu27(p.id)})),
  ...(arch.length?[{label:fill326(T326.listArch,{N:arch.length}),fn:archMenu326}]:[]),
  ...(read.length?[{label:fill326(T326.listRead,{N:read.length}),fn:readMenu326}]:[])]);
};
function archMenu326(){
 const arch=projects326().filter(p=>p.status==='abandoned');
 show(T326.listArchTitle,T326.listArchText,[...arch.map(p=>({label:p.title,hint:p.genre+' · '+Math.round(fin326(p.progress)/Math.max(1,p.scale)*100)+'% · качество '+Math.round(fin326(p.quality)),fn:()=>bookMenu27(p.id)})),
  {label:'Все проекты',fn:booksMenu27}]);
}

// ---------- «Законченные работы»: строка судьбы у книги ----------
if(B326.completedWorks60)completedWorks60=function(...a){
 const out=B326.completedWorks60.apply(this,a);
 safe326(()=>{
  for(const b of document.querySelectorAll('#modal .completed-work60')){
   const m=/workDetail60\('([^']+)'\)/.exec(b.getAttribute('onclick')||''),w=m&&(s.creative47?.works||[]).find(w=>w.id===m[1]);
   const p=w?.kind==='book'?book326(w.source):null;if(!p)continue;
   const e=document.createElement('small');e.className='fate326';e.textContent=fateLine326(p);b.append(e);
  }
 });
 return out;
};

// ---------- деньги: строка «Авторские», monthlyBudget ----------
// Не в строках образа жизни 282 (lifestyleBase282.lines27514): авторские уже идут в его «нерегулярное» через базу 266.
if(B326.lines27514)lines27514=function(...args){
 const L=B326.lines27514.apply(this,args);
 safe326(()=>{for(const {p,v} of royalties326())L.inc.push({id:'book326:'+p.id,label:'Авторские · '+quote326(p.title),v,note:p.route==='self'&&!p.house272?'самостоятельное издание':'по договору с издателем'});});
 return L;
};
function royaltySum326(){return royalties326().reduce((n,r)=>n+r.v,0);}
// ---------- прогноз: налог 266 с авторских и «нерегулярное» образа жизни 282 (после проверки 326) ----------
// Налог за год в день рождения считает и авторские, которые придут до него (fixes27514 видит только базу на сегодня):
// due — с месяцев прогноза до месяца дня рождения включительно; строка дня рождения и остаток дальше — без него
// (до урезания образа жизни 282: обёртка на lifestyleBase282.forecast27514, как налог с процентов 294).
let tx326=null;
const B326f={forecast27514:typeof forecast27514==='function'?forecast27514:null,at27514:typeof at27514==='function'?at27514:null,
 amountAt282:typeof amountAt282==='function'?amountAt282:null};
if(B326f.forecast27514)forecast27514=function(n=6,...rest){
 if(!s||s.dead||tx326||!s.clock)return B326f.forecast27514.call(this,n,...rest);
 const T=s.clock.ticks,m0=s.clock.month,bm=s.birthMonth??0;let bk=null;
 for(let k=1;k<=n;k++)if((m0+k)%12===bm){bk=k;break;}
 let due=0;
 if(bk!=null&&projects326().some(p=>p.status==='published'))safe326(()=>{
  let acc=0;for(let k=1;k<=bk;k++)acc+=fin326(at27514(k,royaltySum326));
  const r=typeof taxRate266==='function'?fin326(taxRate266()):0;
  /* 275.92: налог с будущих авторских — сверх базы на сегодня, с вычетом 327 (taxBase266) */
  due=typeof taxBase266==='function'?Math.round((taxBase266(null,acc)-taxBase266(null,0))*r):Math.round(acc*r);
 });
 if(!(due>0))return B326f.forecast27514.call(this,n,...rest);
 tx326={T,bd:T+bk,due,done:new WeakSet()}; /* 343: каждый проход fixes27569 — своя таблица */
 try{return B326f.forecast27514.call(this,n,...rest);}finally{tx326=null;}
};
if(B326f.at27514)at27514=function(k,fn,...rest){
 if(tx326&&s?.clock&&Number.isFinite(rest[0])&&tx326.T+k>tx326.bd){rest=rest.slice();rest[0]-=tx326.due;}
 return B326f.at27514.call(this,k,fn,...rest);
};
if(typeof lifestyleBase282==='object'&&lifestyleBase282&&typeof lifestyleBase282.forecast27514==='function'){
 const inner=lifestyleBase282.forecast27514;
 lifestyleBase282.forecast27514=function(...args){
  const out=inner.apply(this,args);
  safe326(()=>{
   if(!tx326||!Array.isArray(out)||tx326.done.has(out))return; /* 343: в каждую таблицу прохода — один раз (было: только в первую) */
   tx326.done.add(out);let shift=0;
   for(const row of out){
    if(row.tick===tx326.bd){
     shift=tx326.due;row.tax=fin326(row.tax)+shift;row.tax326=shift;
     const i=row.notes.findIndex(x=>/^налог за год /.test(x));
     if(i>=0)row.notes[i]='налог за год '+money(row.tax);else row.notes.push('налог за год '+money(row.tax));
    }
    row.cash-=shift;
   }
  });
  return out;
 };
}
// Образ жизни 282 в прогнозе: «нерегулярное» месяца t прибавляет авторские месяца t−1 (в жизни они приходят после списания
// образа жизни своего месяца и попадают в его «нерегулярное» следующим месяцем).
if(B326f.amountAt282)amountAt282=function(L,level,...a){
 try{
  if(typeof fc282!=='undefined'&&fc282&&!level&&s?.clock){
   const t=s.clock.ticks;
   if(t===fc282.tick+1&&t>fc282.T0+1&&fc282.add326!==t){
    fc282.add326=t;let v=0;for(const p of projects326())v+=royaltyAt326(p,t-1);
    fc282.add=fin326(fc282.add)+v;
   }
  }
 }catch(e){console.error(e);}
 return B326f.amountAt282.call(this,L,level,...a);
};
if(B326.monthlyBudget)monthlyBudget=function(...args){
 const b=B326.monthlyBudget.apply(this,args);
 safe326(()=>{
  if(b&&s&&!s.dead&&!(typeof quiet282!=='undefined'&&quiet282>0)&&typeof at27514==='function'){
   const v=at27514(1,royaltySum326);if(v>=.5){b.income+=v;b.free+=v;b.books326=v;}
  }
 });
 return b;
};

// ---------- «Ожидают ответа»: права на экранизацию ----------
function items326(){
 const out=[];if(!s||s.dead)return out;
 const T=s.clock.ticks;
 for(const p of projects326()){
  const fm=p.film326;if(fm?.st!=='offer'||T>=fm.until||p.status!=='published')continue;
  const it={ref:{kind:'film326',id:p.id},q:{book:p.id,status:'offered'},title:fill326(T326.item,{T:p.title}),note:fill326(T326.itemNote,{S:fm.studio,D:when326(fm.until-1,'until')}),expires:fm.until};
  if(typeof snoozed270==='function'&&snoozed270(it.ref,it.q))continue;
  out.push(it);
 }
 return out;
}
decisionItems24=function(...a){
 let list=B326.decisionItems24.apply(this,a);
 try{
  // Окно в очереди — тот же вопрос, что и пункт: в списке одной строкой.
  if(Array.isArray(list))list=list.filter(i=>!(i?.ref?.kind==='pending'&&i.q?.type==='film326'));
  const add=items326();if(!Array.isArray(list)||!add.length)return list;
  const i=list.findIndex(x=>x?.ref?.kind==='thought2771');
  return i>=0?[...list.slice(0,i),...add,...list.slice(i)]:[...list,...add];
 }catch(e){console.error(e);return list;}
};
decisionRecord24=function(ref,...a){
 if(ref?.kind!=='film326')return B326.decisionRecord24.call(this,ref,...a);
 // Срок — чтобы «×» вернул пункт за месяц до него (notices270 snoozeUntil270), а не спрятал на три месяца.
 const fm=book326(ref.id)?.film326;return {book:ref.id,status:'offered',expires:fm?.until??null};
};
decisionActive24=function(ref,...a){return ref?.kind==='film326'?items326().some(i=>i.ref.id===ref.id):B326.decisionActive24.call(this,ref,...a);};
openDecision24=function(kind,id,...a){return kind==='film326'?filmMenu326(id):B326.openDecision24.call(this,kind,id,...a);};
if(B326.dismissKind59)dismissKind59=function(ref,...a){return ref?.kind==='film326'?(decisionActive24(ref)?'snooze':null):B326.dismissKind59.call(this,ref,...a);};
if(B326.topic270)topic270=function(ref,q,...a){return ref?.kind==='film326'?'film326:'+ref.id:B326.topic270.call(this,ref,q,...a);};
function filmMenu326(id){
 const p=book326(id),fm=p?.film326;
 if(!p||fm?.st!=='offer'||s.clock.ticks>=fm.until)return toast('Это решение уже не нужно.');
 const fee=fin326(fm.fee)*fx326(fm.cc);
 show(fill326(T326.filmTitle,{T:p.title}),fill326(T326.filmText,{S:fm.studio,T:p.title}),[
  {label:fill326(T326.filmYes,{M:money(fee)}),hint:fill326(T326.filmYesHint,{R:money(fee*C326.film.rest)}),fn:()=>filmAnswer326(id,true)},
  {label:T326.filmNo,hint:T326.filmNoHint,fn:()=>filmAnswer326(id,false)},
  {label:T326.filmLater,hint:fill326(T326.filmLaterHint,{D:when326(fm.until-1,'until')}),fn:()=>{}}]);
}
// Окно из очереди (books326-win.js). Устарело (ответили пунктом, срок вышел, «×») — не приходит.
function skip326(){
 s.pending.shift();if(typeof save==='function')save();
 if(s.pending.length)return resolvePending();
 if(!$('#modal').open&&typeof settleChoice==='function'){window.__gateRestore277=1;try{settleChoice();}finally{window.__gateRestore277=0;}return;}
 if(typeof render==='function')render();
}
function openWin326(q){
 const p=book326(q?.book),fm=p?.film326;
 if(!s||s.dead||!p||fm?.st!=='offer'||s.clock.ticks>=fm.until||(typeof snoozed270==='function'&&snoozed270({kind:'film326',id:p.id},{expires:fm.until})))return skip326();
 const showBase=show;
 show=function(title,text,opts=[],...rest){
  show=showBase;
  opts=(opts||[]).map(x=>({...x,fn:()=>{if(s.pending[0]!==q)return;s.pending.shift();try{x.fn();}catch(e){console.error(e);}}}));
  return showBase.call(this,title,text,opts,...rest);
 };
 try{return filmMenu326(p.id);}finally{show=showBase;}
}
if(typeof pendingLabels24!=='undefined')pendingLabels24.film326='Права на экранизацию';
function filmAnswer326(id,yes){
 const p=book326(id),fm=p?.film326,T=s.clock.ticks;
 if(!p||fm?.st!=='offer'||T>=fm.until)return false;
 if(yes){
  const got=pay326(p,fin326(fm.fee)*fx326(fm.cc));
  Object.assign(fm,{st:'option',at:T,until:T+C326.film.term});
  log326(T326.recOption[0],T326.recOption[1],{T:p.title,S:fm.studio,M:money(got)});
 }else{fm.st='declined';fm.at=T;log326(T326.recDecline[0],T326.recDecline[1],{T:p.title,S:fm.studio});}
 save();render();return true;
}

// ---------- книжный клуб ----------
function read326(){
 const out=[],seen=new Set(),books=typeof catalog245!=='undefined'?catalog245.books||[]:[];
 for(const m of s?.clubs19?.memberships||[]){
  if(typeof clubKind245==='function'&&clubKind245(m)!=='book')continue;
  for(const h of m.programHistory245||[]){
   const w=books.find(b=>b.id===h.work);if(!w||seen.has(w.id))continue;
   seen.add(w.id);out.push({w,t:h.finished,skip:!!h.skip326,lead:!!h.lead326});
  }
 }
 return out.sort((a,b)=>fin326(b.t)-fin326(a.t));
}
function readMenu326(){
 const list=read326();
 show(T326.readTitle,list.length?T326.readText:T326.readNone,[
  ...list.map(r=>({label:r.w.title,hint:(r.w.author||'')+' · '+when326(r.t,'')+(r.lead?' · вы вели обсуждение':''),fn:()=>show(r.w.title,(r.w.author?r.w.author+'\n':'')+(r.w.summary||''),[{label:'Назад',fn:readMenu326}])})),
  {label:'Все проекты',fn:booksMenu27}]);
}
function stance326(m){return ['lead','skip'].includes(m?.club326)?m.club326:'go';}
function clubStanceMenu326(id){
 const m=(s.clubs19?.memberships||[]).find(m=>m.id===id);if(!m)return;
 const cur=stance326(m);
 show(T326.clubTitle,T326.clubText,['go','lead','skip'].map(k=>({label:(k===cur?'✓ ':'')+T326.clubW[k].charAt(0).toUpperCase()+T326.clubW[k].slice(1) /* 275.92: кнопки с заглавной */,hint:T326.clubWHint[k],fn:()=>{if(k==='go')delete m.club326;else m.club326=k;save();clubProgramMenu245(id);}})),
  {title:clubsCatalog19[m.type]?.name||'',open:()=>clubProgramMenu245(id)});
}
if(B326.clubProgramMenu245)clubProgramMenu245=function(id,...a){
 const m=(s.clubs19?.memberships||[]).find(m=>m.id===id);
 if(!m||typeof clubKind245!=='function'||clubKind245(m)!=='book')return B326.clubProgramMenu245.call(this,id,...a);
 const showBase=show;
 show=function(title,text,opts=[],...rest){
  show=showBase;
  safe326(()=>{
   opts=(opts||[]).slice();
   const k=opts.findIndex(o=>o?.label==='Настройки участия'),at=k>=0?k:opts.length,n=read326().length;
   opts.splice(at,0,{label:fill326(T326.clubStance,{W:T326.clubW[stance326(m)]}),hint:T326.clubStanceHint,fn:()=>clubStanceMenu326(id)},
    ...(n?[{label:fill326(T326.listRead,{N:n}),fn:readMenu326}]:[]));
  });
  return showBase.call(this,title,text,opts,...rest);
 };
 try{return B326.clubProgramMenu245.call(this,id,...a);}finally{show=showBase;}
};
if(B326.clubProgramMonth245)clubProgramMonth245=function(m,...a){
 const book=typeof clubKind245==='function'&&clubKind245(m)==='book',p0=book?m.program245:null,was=p0?.progress,last=p0?.lastTick;
 const out=B326.clubProgramMonth245.call(this,m,...a);
 safe326(()=>{
  if(!book||!p0||was!==1||last===s.clock.ticks||p0.progress!==2)return;
  const st=stance326(m),h=(m.programHistory245||[]).at(-1);if(!h||h.work!==p0.work)return;
  if(st==='skip')h.skip326=true;
  if(st==='lead'){
   h.lead326=true;s.mood=cl326(fin326(s.mood)+C326.club.mood);
   const w=(typeof catalog245!=='undefined'?catalog245.books:[]).find(b=>b.id===h.work);
   if(w)log326(T326.recLead[0],T326.recLead[1],{T:w.title},'Занятия');
  }
 });
 return out;
};

// ---------- продолжение 274 ----------
if(B326.transformLife274)transformLife274=function(F,...a){
 const out=B326.transformLife274.call(this,F,...a);
 try{if(F)delete F.books326;}catch(e){}
 return out;
};
