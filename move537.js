'use strict';
// 537 «Переезд: на «немного» и маршрут». Числа и слова — move537-data.js. Поверх своего плана переезда 484 (move484.js):
//  1) «Самостоятельность» «немного» — герой сам задумывает переезд, но только по безопасному поводу: принятое место работы
//     или учёбы в другом городе СВОЕЙ страны, мама или папа в своей стране (помощь в быту или цель «Чаще видеться»).
//     Тот же план 484: те же blockers484 и ready484, шаг — тем же finishMove16 через полгода, прогноз = факт через месяц
//     переезда. На «немного» запас больше (keepSome), план за границу снимается (gone484). Решение героя 382 на
//     предложение с переездом — как было: только «заметно» (relocWhy484 не тронут).
//  2) Маршрут переезда, который идёт сам (план 484 — и после «да» героя 382), — правдой по деньгам (route537):
//     жильё — у мамы или папы, к которым переезжаете помогать, если едете один (без партнёра, который живёт с вами, и без
//     своих детей); иначе как 484 (общежитие у учёбы или недорогая комната). Кто платит: свои, если к началу месяца на
//     счёте хватает «нужно иметь» и запаса; иначе мама или папа (герой до maxAge, доверие от trust), у которых свободных
//     денег с запасом на все разовые расходы — тогда они платят дорогу и залог целиком (moveQuote68 family = upfront).
//     Решение — по деньгам к началу месяца (cashStart385): строка «Переезд · Город» прогноза (due484 → cost484 →
//     quote484) и сам переезд (doMove484 → finishMove16 с parent68) считают один и тот же маршрут.
// Под navigator.webdriver — только с window.__move537On (без флага всё как 484). Отрисовка не пишет, Math.random игры не
// тратится, верхних let/var нет.
const B537={};
for(const k of ['lvOk484','gone484','ready484','home484','quote484','doMove484','amend484','plan484','planMenu484','finishMove16'])
 B537[k]=typeof window[k]==='function'?window[k]:null;
const C537=move537Cfg,T537=move537T;
const Z537={par:null};

function wd537(){try{return !!navigator.webdriver;}catch(e){return false;}}
function on537(){
 if(typeof on484!=='function'||!on484())return false;
 try{if(wd537()&&!window.__move537On)return false;}catch(e){}
 return true;
}
function fin537(v,d=0){v=Number(v);return Number.isFinite(v)?v:d;}
function lvl537(){try{return typeof lvl325==='function'?lvl325():'off';}catch(e){return 'off';}}
function some537(){return on537()&&C537.levels.includes(lvl537());}
function keep537(){return some537()?C537.keepSome:fin537(move484Cfg.keep,2);}
function fem537(p){return p?.role==='Мать'||p?.gender==='f';}
function fill537(t,p,o={}){
 const f=fem537(p);
 return String(t??'').replace(/\{([^{}|]*)\|([^{}]*)\}/g,(m,a,b)=>f?b:a).replace(/\{([A-Z])\}/g,(m,k)=>o[k]??'');
}
function who537(p){return typeof who484==='function'?who484(p):(p?.name||'');}
function gen537(p){
 let r='';
 try{const l=typeof kinLabel2757==='function'?kinLabel2757(p):(p.role||'');r=typeof kinGenitive2757==='function'?kinGenitive2757(l):l;}catch(e){r='';}
 r=String(r||'').toLowerCase();return (r?r+' — ':'')+(p?.name||'');
}

// ---------- маршрут ----------
function quoteAt537(pl,home,parent){
 const f=()=>{try{return typeof moveQuote68==='function'?moveQuote68(pl.basis,pl.src,home,parent,[]):null;}catch(e){return null;}};
 return typeof pure484==='function'?pure484('q537|'+pl.id+'|'+home+'|'+(parent||''),f):f();
}
// Едете один: нет партнёра, который живёт с вами и поедет (mate27578), и нет своих детей до 18.
function alone537(d){
 try{if(typeof mate27578==='function'&&mate27578({country:d.country,city:d.city,host:null}))return false;}catch(e){return false;}
 try{if(typeof kidsHere484==='function'&&kidsHere484().length)return false;}catch(e){return false;}
 return true;
}
function payers537(){
 let L=[];try{L=typeof parents17==='function'?parents17():[];}catch(e){L=[];}
 return L.filter(p=>p&&p.alive!==false&&fin537(p.inner?.trust)>=C537.payer.trust&&!(typeof jailed303==='function'&&(()=>{try{return jailed303(p);}catch(e){return false;}})()))
  .map(p=>({p,a:(typeof parentAvailable17==='function'?parentAvailable17(p):0)-c().cost*.1}))
  .sort((x,y)=>y.a-x.a||String(x.p.id).localeCompare(String(y.p.id)));
}
// {home, parent} — тот маршрут, который возьмёт переезд при нынешних деньгах к началу месяца.
function route537(pl){
 const home0=B537.home484?B537.home484(pl):'room',def={home:home0,parent:null};
 if(!pl||!on537())return def;
 const d=typeof target484==='function'?target484(pl):null;if(!d)return def;
 let home=home0;
 if(pl.basis==='family'&&d.host&&['Мать','Отец'].includes(d.host.role)&&d.country===s.country&&alone537(d))home='family';
 const q0=quoteAt537(pl,home,null);
 if(!q0){if(home===home0)return def;home=home0;}
 const q1=q0||quoteAt537(pl,home,null);if(!q1)return def;
 const cash=typeof cash484==='function'?cash484():fin537(s.cash),mc=typeof mc484==='function'?mc484():Math.max(1,c().cost/12);
 const need=q=>fin537(q.needed)+keep537()*mc;
 if(cash>=need(q1))return {home,parent:null};
 if(fin537(s.age)<=C537.payer.maxAge){
  for(const x of payers537()){
   if(!(x.a>=fin537(q1.upfront)*C537.payer.margin))continue;
   const q=quoteAt537(pl,home,x.p.id);
   if(q&&fin537(q.family)>=fin537(q.upfront)-.01&&cash>=need(q))return {home,parent:x.p.id};
  }
 }
 return {home,parent:null};
}
window.route537=route537;

// ---------- 484: маршрут ----------
if(B537.home484)home484=function(pl,...a){return on537()?route537(pl).home:B537.home484.call(this,pl,...a);};
if(B537.quote484)quote484=function(pl,...a){
 if(!on537())return B537.quote484.call(this,pl,...a);
 const r=route537(pl);return quoteAt537(pl,r.home,r.parent);
};
if(B537.finishMove16)finishMove16=function(t,...a){
 const z=Z537.par;
 if(z&&t&&t.id===z.id&&on537()){t.parent68=z.parent||null;if(z.home)t.home68=z.home;}
 return B537.finishMove16.call(this,t,...a);
};
if(B537.doMove484)doMove484=function(pl,...a){
 if(!on537())return B537.doMove484.call(this,pl,...a);
 const r=route537(pl),keep=Z537.par;
 Z537.par={id:'mv484-'+pl.id,parent:r.parent,home:r.home};
 pl.route537=r;
 try{return B537.doMove484.call(this,pl,...a);}finally{Z537.par=keep;}
};
if(B537.amend484)amend484=function(pl,head,...a){
 const out=B537.amend484.call(this,pl,head,...a);
 try{
  const r=pl?.route537;
  if(on537()&&r&&r.parent){
   const p=typeof living==='function'?living(r.parent):null;
   const e=(s.log||[]).find(x=>x&&x.self484);
   if(p&&e&&!e.v537){e.text=String(e.text||'').replace(/\s+$/,'')+' '+fill537(T537.donePay,p,{R:who537(p)});e.v537=1;}
  }
 }catch(e){console.error(e);}
 return out;
};
// Запись о плане: приписка о жилье у мамы или папе и о том, кто платит.
if(B537.plan484)plan484=function(z,...a){
 const head=s?.log?.[0],had=z?.plan;
 const out=B537.plan484.call(this,z,...a);
 try{
  if(out&&on537()&&z.plan&&z.plan!==had&&s.log?.[0]&&s.log[0]!==head){
   const r=route537(z.plan),add=[];
   if(r.home==='family'){const p=target484(z.plan)?.host;if(p)add.push(fill537(T537.planHome,p,{G:gen537(p)}));}
   if(r.parent){const p=living(r.parent);if(p)add.push(fill537(T537.planPay,p,{R:who537(p)}));}
   if(add.length){const e=s.log[0];e.text=String(e.text||'').replace(/\s+$/,'')+' '+add.join(' ');}
  }
 }catch(e){console.error(e);}
 return out;
};
// Окно плана: строки «Жильё» и «Платит».
if(B537.planMenu484)planMenu484=function(id,...a){
 if(!on537())return B537.planMenu484.call(this,id,...a);
 const pl=rd484()?.plan;
 if(!pl||pl.id!==id)return B537.planMenu484.call(this,id,...a);
 const sh=show;
 show=function(...args){
  show=sh;
  try{
   const card=typeof nextCard273!=='undefined'?nextCard273:null;
   if(card&&card.kind==='move484'&&typeof card.build==='function'){
    const b=card.build,r=route537(pl),d=target484(pl);
    card.build=function(...x){
     const o=b.apply(this,x);
     try{
      const host=d?.host,hw=r.home==='family'&&host?fill537(T537.home.family,host,{G:gen537(host)}):T537.home[r.home]||T537.home.room;
      const P=r.parent?living(r.parent):null;
      const extra=[{label:T537.rowHome,value:hw},{label:T537.rowPay,value:P?fill537(T537.payParent,P,{R:who537(P)}):T537.paySelf}];
      if(o&&Array.isArray(o.rows)){const i=o.rows.findIndex(x=>x&&x.label===move484T.rowWhy);o.rows.splice(i<0?o.rows.length:i,0,...extra);}
     }catch(e){}
     return o;
    };
   }
  }catch(e){}
  return sh.apply(this,args);
 };
 try{return B537.planMenu484.call(this,id,...a);}finally{show=sh;}
};

// ---------- 484: «немного» ----------
if(B537.lvOk484)lvOk484=function(...a){return B537.lvOk484.apply(this,a)||some537();};
// На «немного» — только своя страна (и не удалённая работа 402 с переездом из-за границы).
function domestic537(c0){return !!c0&&c0.d&&c0.d.country===s.country;}
if(typeof cands484==='object'&&cands484){
 for(const k of ['work','study','family']){
  const b=cands484[k];if(typeof b!=='function')continue;
  cands484[k]=function(...a){const c0=b.apply(this,a);if(c0&&some537()&&!domestic537(c0))return null;return c0;};
 }
}
if(B537.gone484)gone484=function(pl,...a){
 if(B537.gone484.call(this,pl,...a))return true;
 try{if(pl&&some537()&&(pl.cc!==s.country||pl.cc0!==s.country))return true;}catch(e){}
 return false;
};
if(B537.ready484)ready484=function(pl,cash,...a){
 const r=B537.ready484.call(this,pl,cash,...a);
 if(r||!some537())return r;
 try{const q=quote484(pl);if(!q)return 'other';if(fin537(cash)<fin537(q.needed)+C537.keepSome*mc484())return 'money';}catch(e){return 'other';}
 return r;
};
