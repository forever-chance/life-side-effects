'use strict';
// 559 «Хвосты техники» (числа и тексты — fixes559-data.js).
//  1. Чтение в дороге: кто ездит на работу или учёбу общественным транспортом (public552, commuteFor16 — только чтение)
//     и включил «Читать в дороге», каждый месяц понемногу получает интерес к книгам (s.hobbies.literature, не выше
//     cfg559.read.cap от одного чтения) и раз в несколько месяцев дочитывает книгу — книгу клуба 245, если вы в клубе,
//     иначе книгу каталога по зерну. Денег и часов нет: дорога остаётся дорогой. Переключатель — окно «Чтение в дороге»
//     («Найти действие», строка в «Рабочей неделе»). s пишут только кнопка и ход месяца (s.fix559).
//  2. Продолжение 274: у нового героя бабушки и дедушки по линии родителя, у которого в древе нет родителей (своя родня
//     274.2 и партнёр умершего, за чьего ребёнка продолжили, — их никто не заводил). Обёртка finishTransform274, новые
//     люди — под calm559 (свой генератор по h2752), только чтение остального мира.
//  3. Скорость отрисовки: restorePanels не ставит scrollTop = 0 панелям, которые render только что пересоздал (они и так в
//     начале) — на большой жизни меньше вынужденных раскладок на клик; lab532 не читает navigator.webdriver на каждом
//     вызове (он не меняется). s не трогается, Math.random не тратится.
// Под navigator.webdriver ход жизни (1 и 2) меняется только с window.__fix559On; отрисовка не пишет в s, верхних let/var
// нет.
const B559={};
for(const k of ['autonomousMonth','actionCatalog24','show','finishTransform274','restorePanels','transformLife274'])if(typeof window[k]==='function')B559[k]=window[k];
const C559=cfg559,X559=T559;
const WD559=(()=>{try{return typeof navigator!=='undefined'&&!!navigator.webdriver;}catch(e){return false;}})();
function flag559(){return !WD559||!!window.__fix559On;}
function on559(){return typeof s!=='undefined'&&!!s&&!s.dead&&!!s.clock&&flag559();}
function fin559(v,d=0){v=Number(v);return Number.isFinite(v)?v:d;}
function h559(k){return typeof h2752==='function'?h2752('559|'+k):.5;}
function fill559(t,o){t=String(t??'');for(const k of Object.keys(o||{}))t=t.split('{'+k+'}').join(String(o[k]));return t;}
function calm559(key,fn){
 const keep=Math.random;let a=(Math.floor(h559('calm|'+key)*4294967296))>>>0;
 Math.random=function(){a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return((t^(t>>>14))>>>0)/4294967296;};
 try{return fn();}finally{Math.random=keep;}
}
function st559r(){return s&&s.fix559&&typeof s.fix559==='object'?s.fix559:null;}
function st559(){if(!s.fix559||typeof s.fix559!=='object')s.fix559={v:559,read:false,rd:null,n:0};return s.fix559;}

/* ---------- 1. чтение в дороге ---------- */
// Минут в дороге в одну сторону общественным транспортом или 0 (только чтение).
function ride559(){
 if(!s||s.age<C559.read.age)return 0;
 try{if(typeof heroAway416==='function'&&heroAway416(s.clock.ticks))return 0;}catch(e){}
 let pub=true;
 try{pub=typeof public552==='function'?public552():!s.transport56;}catch(e){pub=true;}
 if(!pub)return 0;
 let m=0;
 try{
  const j=s.job;
  const off=typeof leaveNow302==='function'&&leaveNow302();
  if(j&&j.workplace&&j.format!=='remote'&&!off&&typeof commuteFor16==='function'){const w=j.workplace;/* 559 (проверка): commuteFor16 читает страну, город и район вакансии — у работы они в workplace (как life23); без этого любая работа давала 180 минут «другой страны» */m=Math.max(m,fin559(commuteFor16({...j,country:w.country,city:w.city,area:w.area})));}
 }catch(e){}
 try{
  const st=s.path16&&s.path16.study;
  if(!m&&st&&st.status!=='paused'&&!st.part&&!st.partTime&&(!st.city||st.city===(s.housing&&s.housing.city)))m=Math.max(m,25);
 }catch(e){}
 return m>=C559.read.min?m:0;
}
function bookById559(id){try{return (catalog245.books||[]).find(b=>b.id===id)||null;}catch(e){return null;}}
// Книга в дорогу: книга вашего клуба, иначе книга каталога по зерну (только чтение).
function pickBook559(n){
 try{
  for(const m of (s.clubs19&&s.clubs19.memberships)||[]){
   const w=m&&m.status==='active'&&m.program245&&m.program245.work;
   if(typeof w==='string'&&w[0]==='B'){const b=bookById559(w);if(b)return b;}
  }
 }catch(e){}
 try{
  const age=fin559(s.age,18);
  const L=(catalog245.books||[]).filter(b=>b&&b.country==='Любая'&&fin559(b.minAge,0)<=age&&(age<18||!b.children));
  if(!L.length)return null;
  return L[Math.min(L.length-1,Math.floor(h559('book|'+n)*L.length))];
 }catch(e){return null;}
}
function readMonth559(){
 const z=st559r();if(!z||!z.read)return;
 if(!ride559())return;
 s.hobbies??={};
 const h=s.hobbies.literature??={interest:C559.read.start,sessions:0};
 const v=fin559(h.interest,C559.read.start);
 if(v<C559.read.cap)h.interest=Math.min(C559.read.cap,v+C559.read.gain);
 if(!z.rd){const b=pickBook559(z.n||0);if(!b)return;z.rd={id:b.id,m:0,t0:s.clock.ticks};}
 z.rd.m=fin559(z.rd.m)+1;
 if(z.rd.m>=C559.read.bookMonths){
  const b=bookById559(z.rd.id);
  z.n=fin559(z.n)+1;z.rd=null;
  if(b)rec559(fill559(X559.read.done,{B:b.title}),fill559(X559.read.doneText[Math.floor(h559('txt|'+z.n)*X559.read.doneText.length)%X559.read.doneText.length],{B:b.title,A:b.author||''}));
 }
}
function rec559(title,text){
 const on=typeof ctx277!=='undefined'&&Array.isArray(ctx277);
 if(on)ctx277.push('fix559');
 try{log(title,text,'Досуг');}
 finally{if(on){const i=ctx277.lastIndexOf('fix559');if(i>=0)ctx277.splice(i,1);}}
}
try{if(typeof recordRules277!=='undefined'&&Array.isArray(recordRules277))recordRules277.unshift(['ordinary',{fn:'fix559',re:/^Дочитали в дороге · /}]);}catch(e){console.error(e);}
function readText559(){
 const m=ride559(),z=st559r();
 let t=m?fill559(X559.read.textOk,{M:m}):fill559(X559.read.textNo,{M:C559.read.min});
 if(z&&z.read){const b=z.rd?bookById559(z.rd.id):null;t+=' '+(b?fill559(X559.read.book,{B:b.title,A:b.author||''}):X559.read.noBook);}
 return t;
}
function readOpt559(after){
 const z=st559r(),on=!!(z&&z.read);
 return {label:on?X559.read.on:X559.read.off,hint:on?X559.read.hintOn:X559.read.hintOff,noTry351:true,keep:true,
  fn:()=>{st559().read=!on;if(typeof save==='function')save();(after||read559Menu)();}};
}
function read559Menu(){
 if(!s)return;
 show(X559.read.title,readText559(),[readOpt559(),{label:X559.read.back,fn:()=>{}}]);
}
if(B559.show)show=function(title,text,opts,...rest){
 try{
  if(on559()&&title==='Рабочая неделя'&&Array.isArray(opts)&&s.job&&!opts.some(o=>o&&String(o.label||'').startsWith('Читать в дороге')))
   opts=[...opts,readOpt559(()=>read559Menu())];
 }catch(e){console.error(e);}
 return B559.show.call(this,title,text,opts,...rest);
};
if(B559.actionCatalog24)actionCatalog24=function(...a){
 const list=B559.actionCatalog24.apply(this,a);
 try{
  if(on559()&&s.age>=C559.read.age&&Array.isArray(list)){
   const has=!!(s.job||(s.path16&&s.path16.study));
   list.push({id:'read559',group:'Работа',label:X559.read.action,keywords:X559.read.actionKw,reason:has?'':X559.read.actionNo,fn:()=>read559Menu()});
  }
 }catch(e){console.error(e);}
 return list;
};
if(B559.autonomousMonth)autonomousMonth=function(...a){
 const r=B559.autonomousMonth.apply(this,a);
 try{if(on559())readMonth559();}catch(e){console.error(e);}
 return r;
};

/* ---------- 2. бабушки и дедушки у наследника 274 ---------- */
function birthYear559(P,F){
 if(Number.isFinite(P.birthYear))return P.birthYear;
 if(P.alive===false&&P.died54&&Number.isFinite(P.died54.year)&&Number.isFinite(P.died54.age))return P.died54.year-P.died54.age;
 return fin559(F.year)-fin559(P.age);
}
function grand559(F){
 if(!F||!Array.isArray(F.people)||!F.family27||typeof kinGraph274!=='function'||typeof person!=='function')return [];
 if(F.grand559)return [];
 const g=kinGraph274(F),made=[];
 const all=[...(g.parents.get('player')||[])];
 // 559 (проверка): древо со старыми записями без связей (kinGraph274 даёт «virtual:parent» — бабушка, дедушка или брат
 // без связей) — не трогаем: иначе рядом с прежней «Бабушкой» без связей появилась бы вторая.
 if(all.some(id=>String(id).startsWith('virtual:')))return [];
 const pars=all;
 for(const pid of pars){
  const P=F.people.find(p=>p.id===pid);if(!P)continue;
  if((g.parents.get(pid)||new Set()).size)continue;
  calm559('grand|'+pid,()=>{
   if(typeof familyState27==='function')familyState27();
   const cc=countries[P.birthCountry]?P.birthCountry:(countries[P.country]?P.country:F.country);
   const by=birthYear559(P,F),pNow=fin559(F.year)-by;
   const mAt=rnd(C559.grand.mAt[0],C559.grand.mAt[1]),fAt=Math.max(18,mAt+rnd(C559.grand.fAt[0],C559.grand.fAt[1]));
   const pair=[];
   for(const [role,gender,at] of [['Бабушка','f',mAt],['Дедушка','m',fAt]]){
    const now=pNow+at;
    const gp=person(role,Math.min(now,110),gender,cc);
    gp.role=role;gp.birthCountry=cc;gp.birthYear=by-at;
    try{if(typeof assignFamilyName166==='function')assignFamilyName166(gp,cc,P.origins&&P.origins[0]);}catch(e){}
    gp.origins=[...(P.origins||[])];gp.citizenships=[...new Set([cc,...(P.citizenships||[])])];
    try{enrichPerson(gp);}catch(e){}
    gp.privateCash=fin559(countries[cc]&&countries[cc].cost)*C559.grand.cash;
    F.people.push(gp);
    if(typeof familyState27==='function')familyState27();
    if(gp.bio27)gp.bio27.born=fin559(F.clock&&F.clock.ticks)-now*12;
    const dies=now>=105?Math.min(104,at+60):(typeof kinDeathAge2742==='function'?kinDeathAge2742(at,now):null);
    if(dies!==null&&typeof kinDie2742==='function')kinDie2742(gp,dies,now);
    else if(typeof kinRetire2742==='function')kinRetire2742(gp);
    if(P.bio27){P.bio27.parents=Array.isArray(P.bio27.parents)?P.bio27.parents:[];P.bio27.parents.push(gp.id);}
    else P.bio27={parents:[gp.id]};
    pair.push(gp);made.push(gp);
   }
   const [gm,gf]=pair,both=gm.alive!==false&&gf.alive!==false;
   const u={id:'union559-'+gf.id,a:gm.id,b:gf.id,status:both?'together':'widowed',since:fin559(F.clock&&F.clock.ticks)-(pNow+mAt-rnd(0,6))*12,legacy:true};
   F.family27.unions.push(u);
   if(both)gm.npcMarried54=gf.npcMarried54=true;
  });
 }
 if(!made.length)return made;
 const g2=kinGraph274(F);
 for(const p of made){
  const rel=typeof kinRelation274==='function'?kinRelation274(g2,'player',p.id):null;
  delete p.kin274;delete p.inherited274;
  calm559('rel|'+p.id,()=>{
   if(rel){
    p.role=rel.role;if(rel.label&&rel.label!==rel.role)p.kin274=rel.label;
    const close=typeof kinCloseness274==='function'?kinCloseness274(rel):40;
    p.bond=Math.round(Math.max(10,Math.min(95,close+rnd(-8,8))));
    p.inner={...(p.inner||{}),trust:Math.max(10,Math.min(95,close+rnd(-10,6))),affection:Math.max(10,Math.min(95,close+rnd(-6,8))),desire:0,strain:rnd(2,12)};
   }
  });
  p.lastBond=p.bond;p.lastVisit=F.year;
  const met=Number.isFinite(F.birthYear)?F.birthYear:fin559(F.year)-fin559(F.age);
  p.metYear=p.joinedYear=met;p.ownKin2742={since:met};p.grand559=1;
  if(p.alive!==false){
   if(F.events54&&F.events54.known)F.events54.known[p.id]=true;
   if(F.generations58&&F.generations58.known)F.generations58.known[p.id]=true;
  }
 }
 F.grand559={v:559,ids:made.map(p=>p.id)};
 return made;
}
if(B559.finishTransform274)finishTransform274=function(F,...rest){
 const r=B559.finishTransform274.call(this,F,...rest);
 try{
  if(F&&flag559()){const keep=s;s=F;try{grand559(F);}finally{s=keep;}}
 }catch(e){console.error(e);}
 return r;
};

// Продолжение 274: чтение — привычка прежнего героя, у нового оно выключено.
if(B559.transformLife274)transformLife274=function(...a){
 const r=B559.transformLife274.apply(this,a);
 try{const F=a&&a[0];if(F&&typeof F==='object'&&F.fix559)delete F.fix559;}catch(e){}
 return r;
};

/* ---------- 3. скорость отрисовки ---------- */
// render пересоздаёт панели (#app.innerHTML) — у новых scrollTop и так 0. Записи памяти прокрутки с 0 и без якоря на
// время restorePanels прячутся: не будет присваивания scrollTop, которое заставляет браузер разложить страницу заново.
if(B559.restorePanels)restorePanels=function(...a){
 const hid=[];
 try{
  if(typeof scrollMemory==='object'&&scrollMemory)for(const k of Object.keys(scrollMemory)){const p=scrollMemory[k];if(p&&!(p.top>0)&&!p.anchor){hid.push([k,p]);delete scrollMemory[k];}}
 }catch(e){}
 try{return B559.restorePanels.apply(this,a);}
 finally{try{for(const [k,p] of hid)if(!(k in scrollMemory))scrollMemory[k]=p;}catch(e){}}
};
// lab532 зовут на каждой отрисовке десятки раз; navigator.webdriver за жизнь страницы не меняется.
if(typeof lab532==='function')lab532=function(){return !WD559||!!window.__fix532On;};
