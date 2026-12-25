'use strict';
// 525 «События каталога IV: дом и город». Числа и тексты — events525-data.js, что сделано и что нет — CHANGES-525.txt.
// Общий движок своих событий каталога 245 по образцу 451 и 500: набор событий регистрируется reg525({tag, flag, cfg, T});
// 525 — дом и соседи, быт, здоровье, мелкие деньги, город (E0134–E0144), 526 — люди и отношения (events526.js).
// Свой месяц после catalogMonth245, прежний catalogOffer245 (одно событие каталога за раз, шлюз, пауза события), окно —
// обёртка openDecision24, исход — chance436 (число на кнопке = исход, ключ '525|событие|вариант|id'), часы — gate276,
// итог часов — в следующем месяце (catalogResolve245), деньги — только кнопкой (spend231, на счёт, человеку).
// Привязка (кому) — только чтение. Под navigator.webdriver набор включается своим флагом (window.__ev525On, __ev526On):
// без флага событий нет даже в каталоге — s побайтово прежний.
// Отрисовка не пишет в s, Math.random не тратится (h2752, chance436, rel — под calm282), верхних let/var нет.
const B525={};
for(const k of ['catalogMonth245','catalogValid245','catalogChoice245','catalogResolve245','openDecision24','log'])
 B525[k]=typeof window[k]==='function'?window[k]:null;
const SETS525=[];
// Кому событие о человеке: имя функции → (tk, set, id) → человек или null. 526 дописывает своих.
const WHO525={};
function t525(){return s?.clock?.ticks??0;}
function h525(k){try{return typeof h2752==='function'?h2752('525|'+k):.5;}catch(e){return .5;}}
function fin525(v,d=0){v=Number(v);return Number.isFinite(v)?v:d;}
function bound525(x,a,b){return Math.max(a,Math.min(b,x));}
function cl525(x){return bound525(Math.round(x),0,100);}
function pick525(list,key){return list&&list.length?list[Math.floor(h525(key)*list.length)%list.length]:null;}
function web525(){try{return typeof navigator!=='undefined'&&!!navigator.webdriver;}catch(e){return false;}}
function setOn525(S){try{return !web525()||!!window['__'+S.flag+'On'];}catch(e){return false;}}
function scale525(){try{return typeof freq277==='function'?freq277('catalog245'):1;}catch(e){return 1;}}
function ev525(id){return catalog245.events.find(e=>e.id===id);}
function setOf525(id){return SETS525.find(S=>S.ids.includes(id))||null;}
function is525(q){if(!q||!q.e525)return null;const S=setOf525(q.event);return S&&S.tag===q.e525&&setOn525(S)?S:null;}
function free525(){try{return typeof week276==='function'?week276().free:capacity()-totalHours();}catch(e){try{return capacity()-totalHours();}catch(e2){return 0;}}}
function forced525(){return typeof time276!=='undefined'&&time276.force>0;}
function room525(h){return !(h>0)||forced525()||free525()>=h;}
function v525(k){try{return Math.round(c().cost*fin525(k));}catch(e){return 0;}}
// {a|b} — по полу человека, [a|b] — по полу героя.
function fill525(t,o,gp,gh){
 let r=String(t??'');
 for(const [k,v] of Object.entries(o||{}))if(v!=null)r=r.split('{'+k+'}').join(String(v));
 return r.replace(/\{([^{}|]*)\|([^{}|]*)\}/g,(m,a,b)=>gp?b:a).replace(/\[([^\[\]|]*)\|([^\[\]|]*)\]/g,(m,a,b)=>gh?b:a);
}
function co525(){const j=s?.job;return j&&j.company18&&j.company18.id?j.company18:null;}
function month525(t){try{if(typeof cal278==='function')return cal278(t).month;}catch(e){}return ((fin525(s?.clock?.month)+t-t525())%12+12)%12;}

// Регистрация набора: события встают в каталог при загрузке, только если набор включён.
function reg525(S){
 S.ids=Object.keys(S.cfg.ev);
 SETS525.push(S);
 try{
  if(setOn525(S))for(const id of S.ids){
   if(ev525(id))continue;
   const D=S.T.ev[id];
   catalog245.events.push({id,title:D.title,text:fill525(D.text,{N:'—'},false,false).replace(/\s+/g,' ').trim(),p:S.cfg.ev[id].p||0,cooldown:S.cfg.ev[id].cd||24,
    choices:D.opts.map((title,i)=>({id:id+'_C0'+(i+1),title,outcomes:[{id:id+'_C0'+(i+1)+'_primary',p:.5,text:''},{id:id+'_C0'+(i+1)+'_alternative',p:.5,text:''}]}))});
  }
 }catch(e){console.error(e);}
 if(typeof catKnown352==='function'&&!S.k352){S.k352=1;const k352=catKnown352;catKnown352=function(id,...a){return (setOn525(S)&&S.ids.includes(id))||k352.call(this,id,...a);};}
 return S;
}
window.reg525=reg525;window.WHO525=WHO525;

// ---------- Кому ----------
function needOk525(N,tk){
 if(!N)return true;
 const [a,b]=N.age||[18,90];
 if(!(s.age>=a&&s.age<=b))return false;
 if(N.house){const m=s.housing?.mode;if(N.house==='own'?m!=='own':!['own','rent'].includes(m))return false;}
 if(N.job&&!co525())return false;
 if(N.cc&&!N.cc.includes(s.country))return false;
 if(N.health!=null&&fin525(s.health)<N.health)return false;
 if(N.cash!=null&&fin525(s.cash)<v525(N.cash))return false;
 if(N.noBiz&&s.enterprise152?.status==='active')return false;
 if(N.bday&&month525(tk)!==fin525(s.birthMonth,-1))return false;
 return true;
}
function bind525(S,id,tk){
 const E=S.cfg.ev[id];if(!E||!needOk525(E.need,tk))return null;
 const b={};
 if(E.who){const f=WHO525[E.who];const p=f?f(tk,S,id):null;if(!p)return null;b.person=p.id;}
 return b;
}
function valid525(S,q){
 if(!catalogAvailable245()||q.country!==s.country||q.city!==residenceCity())return false;
 const E=S.cfg.ev[q.event];if(!E)return false;
 if(q.status==='offered'&&!needOk525({...E.need,cash:undefined,bday:undefined},t525()))return false;
 if(E.who){const p=living(q.person);if(!p||p.alive===false)return false;}
 return true;
}
function names525(S,q){const p=q.person?living(q.person):null;return {p,o:{N:p?.name},gp:p?.gender==='f',gh:s.gender==='f'};}
function text525(S,q,t){const n=names525(S,q);return fill525(t,n.o,n.gp,n.gh);}
function title525(S,q){const n=names525(S,q),T=S.T.ev[q.event].title;return n.p?T+' · '+n.p.name:T;}

// ---------- Окно ----------
function p525(S,q,O){
 if(O.pf==='fit'){const F=S.cfg.fit||cfg525.fit,f=fin525(s.health259?.fitness,30);return bound525(F.base+f/F.k,F.min,F.max);}
 if(O.pf==='trust'){const p=living(q.person),tr=fin525(p?.inner?.trust,50);return bound525(fin525(O.p,.5)+(tr-50)/200,.15,.9);}
 return O.p;
}
function money525(O){return O.cost!=null?v525(O.cost):O.give!=null?v525(O.give):0;}
function why525(S,q,O){
 const H=O.h||0,m=money525(O);
 if(m>0&&(s.age<18||fin525(s.cash)+.001<m))return S.T.money||T525.money;
 if(O.nojob&&!co525())return S.T.nojob||T525.nojob;
 if(O.needP&&!(typeof currentPartner==='function'&&currentPartner()))return S.T.needP||'';
 if(O.noP&&typeof currentPartner==='function'&&currentPartner())return S.T.noP||'';
 if(H&&!room525(H))return fill525(S.T.hours||T525.hours,{h:H});
 return '';
}
function opt525(S,id,i){
 const q=decisionRecord24({kind:'catalog245',id}),D=S.T.ev[q.event],O=S.cfg.ev[q.event].o[i],H=O.h||0;
 const go=()=>go525(id,i),why=why525(S,q,O),m=money525(O);
 const label=D.opts[i]+(m>0?' · '+money(m):'');
 const hh=H?fill525(S.T.hoursHint||T525.hoursHint,{h:H}):'';
 const p=p525(S,q,O);
 if(p!=null){
  const key='525|'+q.event+'|'+i+'|'+q.id,r=chance436(key,p);
  return chanceOpt436(label,key,p,go,{why:why||undefined,hint:r.say(D.word?.[i]||'выйдет')+(hh?' · '+hh:'')});
 }
 return {label,hint:why||hh||undefined,disabled:!!why,why:why||undefined,fn:go,noTry351:true};
}
function menu525(S,id){
 const q=decisionRecord24({kind:'catalog245',id}),e=ev525(q.event),D=S.T.ev[q.event],n=names525(S,q);
 show(title525(S,q),(n.p?n.p.name+'\n':'')+text525(S,q,D.text),D.opts.map((_,i)=>opt525(S,id,i)));
}
function go525(id,i){
 const q=decisionRecord24({kind:'catalog245',id}),S=is525(q);
 if(!q||!S||!catalogActive245(q))return false;
 const O=S.cfg.ev[q.event].o[i];
 if(why525(S,q,O))return false;
 if(O.h>0&&typeof gate276==='function'&&!forced525()){
  if(!gate276({label:S.T.ev[q.event].title,hours:O.h,area:O.area||'plans',go:()=>do525(id,i)}))return false;
 }
 return do525(id,i);
}

// ---------- Последствия ----------
function rel525(p,d){
 if(!p||!d||!Object.keys(d).length)return;
 try{if(typeof calm282==='function')calm282(()=>rel(p,d));else rel(p,d);}catch(e){console.error(e);}
}
function fx525(S,q,f){
 if(!f)return;
 const co=co525(),p=q.person?living(q.person):null;
 if(co){if(f.perf)co.performance=cl525(fin525(co.performance,50)+f.perf);if(f.mgr)co.manager=cl525(fin525(co.manager,55)+f.mgr);}
 if(f.fat)s.clock.fatigue=clamp(fin525(s.clock.fatigue)+f.fat);
 if(f.mood)s.mood=clamp(fin525(s.mood)+f.mood);
 if(f.hp)s.health=clamp(fin525(s.health,50)+f.hp);
 if(f.fit&&s.health259)s.health259.fitness=bound525(fin525(s.health259.fitness,30)+f.fit,0,100);
 if(f.gain){const v=v525(f.gain);if(v>0){s.cash=fin525(s.cash)+v;s.clock.income=fin525(s.clock.income)+v;}}
 if(p){
  const d={};for(const k of ['affection','trust','strain'])if(f[k])d[k]=f[k];
  rel525(p,d);
  if(f.mem&&S.T.mem?.[f.mem])try{remember(p,fill525(S.T.mem[f.mem],{N:p.name},p.gender==='f',s.gender==='f'));}catch(e){}
  if(f.touch&&typeof touchContact27527==='function')try{touchContact27527(p,true);}catch(e){}
 }
 if(f.pstrain){
  const P=typeof currentPartner==='function'?currentPartner():null;
  if(P){const fn=()=>rel525(P,{strain:f.pstrain});if(typeof withCause27547==='function')withCause27547('jealous',fn,null,[]);else fn();}
 }
}
function record525(S,q,t){log(title525(S,q),text525(S,q,t),'События');}
function do525(id,i){
 const q=decisionRecord24({kind:'catalog245',id}),S=is525(q);
 if(!q||!S||!catalogActive245(q))return false;
 const O=S.cfg.ev[q.event].o[i],R=S.T.ev[q.event].res[i],tk=t525();
 if(why525(S,q,O))return false;
 if(O.cost!=null){const v=v525(O.cost);if(typeof spend231!=='function'||!spend231(v,S.T.ev[q.event].title,'ev525:'+q.id))return false;}
 if(O.give!=null){const v=v525(O.give),p=living(q.person);if(!p||v<=0||fin525(s.cash)<v)return false;s.cash-=v;p.privateCash=fin525(p.privateCash)+v;}
 const p=p525(S,q,O),ok=p!=null?chance436('525|'+q.event+'|'+i+'|'+q.id,p).ok:true;
 q.choice=q.event+'_C0'+(i+1);q.outcome=q.choice+(ok?'_primary':'_alternative');q.committed=tk;q.k525=i;
 let text;
 if(O.h>0){q.status='scheduled';q.due=tk+1;q.hours=O.h;q.ok525=ok?1:0;text=R.go;fx525(S,q,O.now);}
 else{q.status='resolved';q.finished=tk;if(p!=null){fx525(S,q,ok?O.ok:O.no);text=ok?R.ok:R.no;}else{fx525(S,q,O.fx);text=R.t;}}
 const P=typeof currentPartner==='function'?currentPartner():null;
 if(P&&R.tp&&O.fx?.pstrain&&!O.h)text=R.tp;
 record525(S,q,text);save();render();return true;
}
function resolve525(S,q){
 if(q.status!=='scheduled'||q.due>t525())return;
 q.status='resolved';q.finished=t525();q.hours=0;
 if(!valid525(S,{...q,status:'scheduled'})){q.status='cancelled';log(title525(S,q),S.T.cancel||T525.cancel,'События');return;}
 const O=S.cfg.ev[q.event].o[q.k525||0],R=S.T.ev[q.event].res[q.k525||0];
 let text;
 if(p525(S,q,O)!=null){const ok=!!q.ok525;fx525(S,q,ok?O.ok:O.no);text=ok?R.ok:R.no;}
 else{fx525(S,q,O.fx);text=R.done;}
 record525(S,q,text);
}

// ---------- Месяц ----------
function monthEv525(){
 const tk=t525(),f=catalogState245();
 if(!catalogAvailable245()||f.events.some(q=>q.status==='offered'))return;
 const sc=scale525(),list=[];
 for(const S of SETS525)if(setOn525(S))for(const id of S.ids)list.push([S,id]);
 list.sort((a,b)=>h525('o|'+tk+'|'+a[1])-h525('o|'+tk+'|'+b[1]));
 for(const [S,id] of list){
  const E=S.cfg.ev[id];
  if(tk-(f.cooldowns[id]??-100)<(E.cd||24))continue;
  if(h525('p|'+id+'|'+tk)>=(E.p||0)*sc)continue;
  const b=bind525(S,id,tk);if(!b)continue;
  b.e525=S.tag;
  const n=b.person?living(b.person):null;
  b.d525=fill525(S.T.ev[id].text,{N:n?.name},n?.gender==='f',s.gender==='f');
  b.t525=n?S.T.ev[id].title+' · '+n.name:S.T.ev[id].title;
  if(catalogOffer245(id,b))break;
 }
}
function anyOn525(){return SETS525.some(setOn525);}

// ---------- Обёртки каталога ----------
if(B525.catalogValid245)catalogValid245=function(q,...a){
 const S=is525(q);if(S)return valid525(S,q);
 return B525.catalogValid245.call(this,q,...a);
};
if(B525.catalogMonth245)catalogMonth245=function(...a){
 const on=anyOn525(),ran=on&&catalogState245().lastMonth===t525();
 const r=B525.catalogMonth245.apply(this,a);
 if(on&&!ran&&s&&!s.dead)try{monthEv525();}catch(e){console.error(e);}
 return r;
};
if(B525.catalogResolve245)catalogResolve245=function(q,...a){
 const S=is525(q);if(S)return resolve525(S,q);
 return B525.catalogResolve245.call(this,q,...a);
};
if(B525.catalogChoice245)catalogChoice245=function(id,...a){
 const q=anyOn525()?catalogState245().events.find(x=>x.id===id):null;
 if(q&&is525(q)){const n=Number(String(a[0]).slice(-2));return n>=1?do525(id,n-1):false;}
 return B525.catalogChoice245.call(this,id,...a);
};
if(B525.openDecision24)openDecision24=function(kind,id,...a){
 if(kind==='catalog245'&&anyOn525()){
  const q=decisionRecord24({kind,id}),S=is525(q);
  if(q&&S&&catalogActive245(q))return menu525(S,id);
 }
 return B525.openDecision24.call(this,kind,id,...a);
};
if(B525.log)log=function(title,text,...rest){
 if(anyOn525())try{
  const ref=rest[2]&&typeof rest[2]==='object'?rest[2]:null;
  if(ref?.kind==='catalog245'&&s?.catalog245){const q=s.catalog245.events.find(x=>x.id===ref.id);if(is525(q)){if(q.d525)text=q.d525;if(q.t525)title=q.t525;}}
 }catch(e){console.error(e);}
 return B525.log.call(this,title,text,...rest);
};

reg525({tag:'525',flag:'ev525',cfg:cfg525,T:T525});
