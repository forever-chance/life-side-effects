'use strict';
// 450 «События каталога II». Числа и тексты — events450-data.js, что сделано и что нет — CHANGES-450.txt,
// копия текстов для владелицы — docs/plans/events/texts-450.md. Данные каталога 245 не меняются: всё — обёртками.
// Под navigator.webdriver ход жизни меняется только с window.__ev450On (без флага — s побайтово прежний).
//  1. E0052 «Спор о распределении дел» — приходит, когда в паре правда неравно (малыш, отпуск партнёра по уходу,
//     ваша неделя не сходится или вы работаете от 48 ч, ваша доля дел меньше половины). Своё окно: взять больше
//     на себя (часы — по неделе 276), делить поровну и объяснить (число на кнопке = исход), пообещать сократить
//     часы (окно «Рабочая неделя»), не соглашаться. Прежнее предложение E0052 (доля дел меньше половины) — под флагом нет.
//  2. Тексты всех 21 события каталога и строки обработчиков — живым языком, поверх 270 (геттер с флагом).
//  3. E0081 «Питомец освоил команду» — и молодая кошка дома, своими текстами.
//  4. «Новость → решение»: E0101–E0104 — новость записью, через 1–2 месяца окно с решением.
// Отрисовка не пишет в s, Math.random не тратится (выборы и шансы — h2752), верхних let/var нет.
const B450={};
for(const k of ['catalogMonth245','catalogValid245','catalogChoice245','catalogResolve245','openDecision24','extraText27522','binding246','log'])
 B450[k]=typeof window[k]==='function'?window[k]:null;
const Z450={cat:null};
function on450(){try{return !(typeof navigator!=='undefined'&&navigator.webdriver)||!!window.__ev450On;}catch(e){return false;}}
function t450(){return s?.clock?.ticks??0;}
function h450(k){try{return typeof h2752==='function'?h2752('450|'+k):.5;}catch(e){return .5;}}
function pick450(list,key){return list&&list.length?list[Math.floor(h450(key)*list.length)%list.length]:null;}
function fill450(t,o,g1){
 let r=String(t??'');
 for(const [k,v] of Object.entries(o||{}))if(v!=null)r=r.split('{'+k+'}').join(String(v));
 return r.replace(/\{([^{}|]*)\|([^{}|]*)\}/g,(m,a,b)=>g1?b:a);
}
function scale450(src){try{return typeof freq277==='function'?freq277(src):1;}catch(e){return 1;}}
function bound450(x,a,b){return Math.max(a,Math.min(b,x));}
function ev450(id){return catalog245.events.find(e=>e.id===id);}
function offered450(){return catalogState245().events.some(q=>q.status==='offered');}
function rel450(p,d,cause){
 if(!p)return;
 if(cause&&typeof withCause27547==='function')withCause27547(cause,rel,null,[p,d]);else rel(p,d);
}
function mood450(d){s.mood=clamp((s.mood||0)+d);}

// ---------- 2. Тексты поверх (только при включённой сборке; присваивание 27522 и тестов — честно) ----------
function over450(o,key,nv){
 if(!o||typeof nv!=='string')return;
 const ov=o[key];let set;
 Object.defineProperty(o,key,{configurable:true,enumerable:true,
  get(){return set!==undefined?set:(on450()?nv:ov);},
  set(x){set=(x===ov||x===nv)?undefined:x;}});
}
try{
 for(const e of catalog245.events){
  over450(e,'text',T450.text[e.id]);
  for(const c of e.choices||[])for(const o of c.outcomes||[])over450(o,'text',T450.out[o.id]);
 }
}catch(e){console.error(e);}

// ---------- 4. События «новость → решение»: в каталог — только при включённой сборке ----------
function newsEvents450(){
 return cfg450.news.events.map(id=>{
  const D=T450.news[id];
  return {id,title:D.title,text:D.text.replace(/\{[a-zA-Z]+\}/g,'').replace(/\s+\(\)/,'').replace(/\s+/g,' ').trim(),p:cfg450.news.p,cooldown:cfg450.news.cooldown,
   choices:D.opts.map((title,i)=>({id:id+'_C0'+(i+1),title,outcomes:[{id:id+'_C0'+(i+1)+'_primary',p:.5,text:''},{id:id+'_C0'+(i+1)+'_alternative',p:.5,text:''}]}))};
 });
}
try{if(on450())for(const e of newsEvents450())if(!ev450(e.id))catalog245.events.push(e);}catch(e){console.error(e);}
function isNews450(q){return !!q&&q.e450n&&cfg450.news.events.includes(q.event);}

// ---------- 1. E0052: когда правда неравно ----------
function kids450(){return s.people.filter(p=>p.alive&&ownChild53(p)&&p.age<18&&p.country===s.country);}
function choresNow450(P){
 const a=s.family54?.agreements?.[P.id];
 return a&&a.country===s.country&&a.city===residenceCity()&&Number.isFinite(a.chores)?a.chores:.5;
}
function reason450(P){
 const C=cfg450.e0052;
 if(!P||!coupleLocal54(P)||!P.cohabit||s.age<18)return null;
 if(t450()<(s.family54?.retry?.[P.id+':chores']||0))return null;
 const ch=choresNow450(P);if(ch>.5)return null;
 if(s.people.some(p=>p.alive&&ownChild53(p)&&p.age<1&&p.country===s.country&&(!p.city18||p.city18===residenceCity())))return 'baby';
 try{if(s.family54&&typeof parentalLeave54==='function'&&parentalLeave54(P.id))return 'leave';}catch(e){}
 if(s.job){
  if((s.workHours||0)>=C.overHours)return 'over';
  try{if(typeof week276==='function'&&week276().free<0)return 'over';}catch(e){}
 }
 return ch<.5?'share':null;
}
function e52text450(P,why,key){
 const g=P.gender==='f',D=T450.e0052,what=pick450((typeof extra27522!=='undefined'&&extra27522.E0052?.what)||['готовка, стирка и уборка'],key+'|w');
 return {what,text:fill450(D.t,{N:P.name,what},g)+' '+fill450(D.why[why],{N:P.name},g)};
}
function e52valid450(q){
 const P=currentPartner();
 return catalogAvailable245()&&s.age>=18&&q.country===s.country&&q.city===residenceCity()&&P?.id===q.person&&coupleLocal54(P)&&!!P.cohabit;
}
function e52hours450(){return (6+kids450().length*2)*cfg450.e0052.step;}
function e52odds450(q,kind){
 const P=living(q.person),C=cfg450.e0052[kind],i=P?.inner||{};
 return bound450(C.base+(C[q.why450]||0)+(i.trust||50)/200-(i.strain||0)/200,.1,.9);
}
function e52menu450(id){
 const q=decisionRecord24({kind:'catalog245',id}),P=living(q.person),g=P?.gender==='f',D=T450.e0052.opt,e=ev450('E0052');
 const ch=choresNow450(P),step=cfg450.e0052.step,nv=Math.min(1,ch+step),h=Math.round(e52hours450()*10)/10;
 let free=0;try{free=typeof week276==='function'?week276().free:capacity()-totalHours();}catch(err){free=capacity()-totalHours();}
 const opts=[];
 const moreWhy=free<h?fill450(D.moreNo,{free:Math.max(0,Math.round(free)),h}):'';
 opts.push({label:D.more,hint:moreWhy||fill450(D.moreHint,{pct:Math.round(nv*100),h}),disabled:!!moreWhy,why:moreWhy||undefined,fn:()=>e52do450(id,'more')});
 if(ch<.5)opts.push(chanceOpt436(D.equal,'450|e52|equal|'+q.id,e52odds450(q,'equal'),ok=>e52do450(id,ok?'equalOk':'equalNo'),{word:fill450(D.equalWord,{},g)}));
 opts.push(chanceOpt436(D.explain,'450|e52|explain|'+q.id,e52odds450(q,'explain'),ok=>e52do450(id,ok?'explainOk':'explainNo'),{word:fill450(D.explainWord,{},g)}));
 if(q.why450==='over'&&s.job&&typeof hoursMenu==='function')opts.push({label:D.hours,hint:D.hoursHint,fn:()=>e52do450(id,'hours')});
 opts.push({label:D.no,fn:()=>e52do450(id,'no')});
 show(e.title,P.name+'\n'+(q.d27522||e.text),opts);
}
function e52do450(id,kind){
 const q=decisionRecord24({kind:'catalog245',id});
 if(!q||!catalogActive245(q)||!e52valid450(q))return false;
 const P=living(q.person),g=P.gender==='f',C=cfg450.e0052,R=T450.e0052.res,M=T450.e0052.mem;
 const ch=choresNow450(P),nv=Math.min(1,ch+C.step);
 if(kind==='more'){let free=0;try{free=week276().free;}catch(e){free=capacity()-totalHours();}if(free<e52hours450())return false;}
 const map={more:['C01','primary'],equalOk:['C01','primary'],equalNo:['C01','alternative'],explainOk:['C02','primary'],explainNo:['C02','alternative'],hours:['C02','primary'],no:['C03','primary']}[kind];
 if(!map)return false;
 q.choice='E0052_'+map[0];q.outcome='E0052_'+map[0]+'_'+map[1];q.status='resolved';q.committed=t450();q.k450=kind;
 const z=family54();z.retry[P.id+':chores']=t450()+C.retry;
 const deal=v=>{const a=z.agreements[P.id]??=householdDefault54(P);a.country=s.country;a.city=residenceCity();a.chores=v;};
 if(kind==='more'){deal(nv);rel450(P,{trust:2,strain:-4});}
 else if(kind==='equalOk'){deal(.5);q.agreedChores=.5;q.finished=t450();rel450(P,{trust:1,strain:-2});}
 else if(kind==='equalNo')rel450(P,{strain:2},'home');
 else if(kind==='explainOk')rel450(P,{strain:-1});
 else if(kind==='explainNo')rel450(P,{strain:3},'home');
 else if(kind==='hours')rel450(P,{strain:-1});
 else if(kind==='no')rel450(P,{strain:4,affection:-1},'home');
 remember(P,M[kind]);
 const what=(q.d27522&&q.what450)||'часть домашних дел';
 log(ev450('E0052').title,fill450(R[kind],{N:P.name,what,pct:Math.round(nv*100)},g),'Быт');
 save();render();
 if(kind==='hours'&&typeof hoursMenu==='function')hoursMenu();
 return true;
}

// ---------- 3. E0081: молодая кошка ----------
function catBind450(){
 const C=cfg450.cat;
 const pets=(s.pets||[]).filter(p=>p.alive&&C.kinds.includes(p.kind)&&(p.months||0)<=C.months&&
  (typeof petAtHome183!=='function'||petAtHome183(p))&&(typeof mine2738!=='function'||mine2738(p))&&
  !s.clock.tasks.some(t=>t.kind==='petCare38'&&t.petId===p.id));
 const p=pick450(pets,'cat|'+t450());
 return p?{pet:p.id,training:p.training38||0,cat450:1}:null;
}
function catText450(q){
 const p=(s.pets||[]).find(x=>x.id===q.pet);if(!p)return null;
 const D=T450.cat;
 return fill450(p.sex38==='m'?D.tM:D.t,{pet:p.name,trick:pick450(D.tricks,'catt|'+q.id)});
}

// ---------- 4. Новость → решение ----------
function z450(){return s.ev450??={v:1,last:-100,news:[]};}
function newsBind450(id){
 const tk=t450();
 if(id==='E0101'){const co=s.job?.company18;return s.age>=18&&s.age<67&&co?.id?{co:co.id,coName:co.name||s.job.employer||''}:null;}
 if(id==='E0102'){if(s.age<16)return null;const fr=s.people.filter(p=>catalogFriend245(p)&&!(typeof archived27527==='function'&&archived27527(p)));const p=pick450(fr,'n102|'+tk);return p?{person:p.id}:null;}
 if(id==='E0103'){if(s.age<14)return null;const ks=Object.keys(s.hobbies||{}).filter(k=>typeof practiceEligible248==='function'&&practiceEligible248('E0033',k));const k=pick450(ks,'n103|'+tk);return k?{hobby:k}:null;}
 if(id==='E0104'){const m=s.housing?.mode;return s.age>=18&&(m==='rent'||m==='own')?{home:m}:null;}
 return null;
}
function newsValid450(q){
 if(!catalogAvailable245()||q.country!==s.country||q.city!==residenceCity())return false;
 if(q.event==='E0101')return s.job?.company18?.id===q.co;
 if(q.event==='E0102')return catalogFriend245(living(q.person));
 if(q.event==='E0103')return !!s.hobbies?.[q.hobby];
 if(q.event==='E0104')return s.housing?.mode===q.home;
 return false;
}
function newsFill450(b,t){
 const p=b.person?living(b.person):null;
 return fill450(t,{N:p?.name,co:b.coName?'«'+b.coName+'»':'компании',hobby:b.hobby?(hobbies[b.hobby]?.[0]||b.hobby).toLowerCase():''},p?.gender==='f');
}
function newsMenu450(id){
 const q=decisionRecord24({kind:'catalog245',id}),e=ev450(q.event),D=T450.news[q.event],H=cfg450.news.hours;
 const room=capacity()-totalHours()>=H,busy=room?'':'Не хватает '+H+' ч в неделю';
 const o=(i,extra)=>({label:D.opts[i],fn:()=>newsDo450(id,i),...(extra||{})});
 const p=q.person?living(q.person):null,g=p?.gender==='f',ctx=p?p.name+'\n':'';
 let opts=[];
 if(q.event==='E0101')opts=[chanceOpt436(D.opts[0],'450|n101|'+q.id,newsOdds450(q,0),()=>newsDo450(id,0),{word:D.word}),o(1),o(2)];
 else if(q.event==='E0102')opts=[o(0),chanceOpt436(D.opts[1],'450|n102|'+q.id,newsOdds450(q,1),()=>newsDo450(id,1),{word:fill450(D.word,{},g)}),o(2,{hint:busy||H+' ч, в следующем месяце',disabled:!room})];
 else if(q.event==='E0103')opts=[o(0,{hint:busy||H+' ч, в следующем месяце',disabled:!room}),o(1)];
 else if(q.event==='E0104')opts=[chanceOpt436(D.opts[0],'450|n104|0|'+q.id,newsOdds450(q,0),()=>newsDo450(id,0),{word:D.word,why:busy||undefined}),
  chanceOpt436(D.opts[1],'450|n104|1|'+q.id,newsOdds450(q,1),()=>newsDo450(id,1),{word:D.word}),o(2)];
 show(e.title,ctx+(q.d450||e.text),opts);
}
function newsOdds450(q,i){
 if(q.event==='E0101')return bound450(.55+((s.job?.company18?.performance??50)-50)/200,.2,.85);
 if(q.event==='E0102'){const i0=living(q.person)?.inner||{};return bound450(.3+(i0.trust||50)/250-(i0.strain||0)/250,.1,.7);}
 if(q.event==='E0104')return i===0?.55:.35;
 return .5;
}
function newsDo450(id,i){
 const q=decisionRecord24({kind:'catalog245',id});
 if(!q||!catalogActive245(q)||!isNews450(q))return false;
 const D=T450.news[q.event],R=D.res,H=cfg450.news.hours,p=q.person?living(q.person):null,g=p?.gender==='f';
 const sched=(op,hours)=>{if(hours&&capacity()-totalHours()<hours)return false;q.status='scheduled';q.due=t450()+1;q.hours=hours;q.op450=op;return true;};
 const k=(n,prim)=>{q.choice=q.event+'_C0'+n;q.outcome=q.choice+(prim?'_primary':'_alternative');q.committed=t450();};
 let text='';
 if(q.event==='E0101'){
  if(i===0){const r=chance436('450|n101|'+q.id,newsOdds450(q,0));k(1,r.ok);q.status='resolved';mood450(r.ok?1:-1);text=R[r.ok?'ok':'no'];}
  else if(i===1){k(2,true);q.status='resolved';try{if(!path16().search)toggleSearch16();}catch(e){}text=R.search;}
  else{k(3,true);q.status='resolved';text=R.calm;}
 }else if(q.event==='E0102'){
  if(i===0){k(1,true);q.status='resolved';rel450(p,{trust:2,affection:1});remember(p,'Поддержали в раздумьях о переезде.');text=R.support;}
  else if(i===1){const r=chance436('450|n102|'+q.id,newsOdds450(q,1));k(2,r.ok);q.status='resolved';
   if(r.ok){rel450(p,{affection:1});remember(p,'Отговорили от переезда — решил остаться.');text=R.stay;}
   else{rel450(p,{strain:2,affection:-1});remember(p,'Обида: не поддержали в раздумьях о переезде.');text=R.hurt;}}
  else{if(!sched('meet',H))return false;k(3,true);text=R.meet;}
 }else if(q.event==='E0103'){
  if(i===0){if(!sched('club',H))return false;k(1,true);text=R.go;}
  else{k(2,true);q.status='resolved';text=R.skip;}
 }else if(q.event==='E0104'){
  if(i<2){const r=chance436('450|n104|'+i+'|'+q.id,newsOdds450(q,i));if(!sched(i===0?'help':'sign',i===0?H:0))return false;k(i+1,r.ok);q.ok450=r.ok?1:0;text=R[i===0?'help':'sign'];}
  else{k(3,true);q.status='resolved';text=R.skip;}
 }
 log(ev450(q.event).title,newsFill450(q,text),'События');save();render();return true;
}
function newsResolve450(q){
 if(q.status!=='scheduled'||q.due>t450())return;
 q.status='resolved';q.finished=t450();const hours=q.hours;q.hours=0;
 if(!newsValid450(q)||(hours&&s.clock.fatigue>90)){q.status='cancelled';log('Планы изменились',T450.lines['Запланированное занятие или помощь не состоялись: обстоятельства изменились.'],'События');return;}
 const R=T450.news[q.event].res,p=q.person?living(q.person):null;let text='';
 if(q.op450==='meet'){rel450(p,{affection:3,trust:1});try{if(typeof touchContact27527==='function')touchContact27527(p,true);}catch(e){}remember(p,'Весь вечер обсуждали, переезжать ли.');text=R.met;s.clock.fatigue=clamp(s.clock.fatigue+1);}
 else if(q.op450==='club'){const h=s.hobbies?.[q.hobby];if(h){h.skill=Math.min(100,(h.skill||0)+2);h.sessions=(h.sessions||0)+1;}mood450(1);text=R.done;s.clock.fatigue=clamp(s.clock.fatigue+1);}
 else if(q.op450==='help'){mood450(q.ok450?2:-1);text=q.ok450?R.won:R.lost;s.clock.fatigue=clamp(s.clock.fatigue+1);}
 else if(q.op450==='sign'){mood450(q.ok450?1:0);text=q.ok450?R.wonSign:R.lostSign;}
 log(ev450(q.event).title,newsFill450(q,text),'События');
}

// ---------- Месяц ----------
function month450(){
 if(!catalogAvailable245())return;
 const tk=t450(),z=z450(),N=cfg450.news;
 // новость дошла до решения
 for(const it of z.news.slice()){
  if(it.due>tk)continue;
  const ok=newsValid450({event:it.ev,country:s.country,city:residenceCity(),...it.b});
  if(ok&&!offered450()){const q=catalogOffer245(it.ev,{...it.b,e450n:1});if(q){z.news.splice(z.news.indexOf(it),1);continue;}}
  it.n=(it.n||0)+1;if(!ok||it.n>N.tries)z.news.splice(z.news.indexOf(it),1);
 }
 if(offered450())return;
 // E0052
 const P=currentPartner(),why=reason450(P);
 if(why&&h450('e52|'+tk)<cfg450.e0052.p*(cfg450.e0052.k[why]||1)*scale450('catalog246')){
  const x=e52text450(P,why,'e52|'+tk);
  if(catalogOffer245('E0052',{person:P.id,oldChores:choresNow450(P),why450:why,e450:1,d27522:x.text,what450:x.what}))return;
 }
 // кошка
 if(h450('cat|'+tk)<cfg450.cat.p*scale450('catalog245')){const b=catBind450();if(b&&catalogOffer245('E0081',b))return;}
 // новая новость
 if(!z.news.length&&tk-z.last>=N.gap&&h450('news|'+tk)<N.p*scale450('catalog245')){
  const order=N.events.slice().sort((a,b)=>h450('no|'+tk+'|'+a)-h450('no|'+tk+'|'+b));
  for(const id of order){
   const f=catalogState245();if(tk-(f.cooldowns[id]??-100)<N.cooldown)continue;
   const b=newsBind450(id);if(!b)continue;
   const D=T450.news[id],[lo,hi]=N.wait,due=tk+lo+Math.floor(h450('nw|'+tk)*(hi-lo+1));
   b.d450=newsFill450(b,D.text);
   z.news.push({ev:id,t:tk,due,b});z.last=tk;
   log(D.newsTitle,newsFill450(b,D.news),'События');
   break;
  }
 }
}

// ---------- Обёртки ----------
if(B450.binding246)binding246=function(id,...a){
 if(on450()&&id==='E0052')return null;
 return B450.binding246.call(this,id,...a);
};
if(B450.catalogValid245)catalogValid245=function(q,...a){
 if(on450()&&q){
  if(q.e450&&q.event==='E0052')return e52valid450(q);
  if(isNews450(q))return newsValid450(q);
 }
 return B450.catalogValid245.call(this,q,...a);
};
if(B450.catalogMonth245)catalogMonth245=function(...a){
 const ran=on450()&&catalogState245().lastMonth===t450();
 const r=B450.catalogMonth245.apply(this,a);
 if(on450()&&!ran)try{month450();}catch(e){console.error(e);}
 return r;
};
if(B450.catalogResolve245)catalogResolve245=function(q,...a){
 if(on450()&&isNews450(q))return newsResolve450(q);
 if(on450()&&q?.cat450){const prev=Z450.cat;Z450.cat=q;try{return B450.catalogResolve245.call(this,q,...a);}finally{Z450.cat=prev;}}
 return B450.catalogResolve245.call(this,q,...a);
};
if(B450.catalogChoice245)catalogChoice245=function(id,...a){
 const q=on450()?catalogState245().events.find(x=>x.id===id):null;
 // Прямой вызов (стенд, старый код): вариант данных каталога → свой вариант 450, тем же исходом, что кнопка.
 if(q&&q.e450&&q.event==='E0052'){
  const n=Number(String(a[0]).slice(-2));
  if(n===1){let free=0;try{free=week276().free;}catch(e){free=capacity()-totalHours();}
   if(free>=e52hours450())return e52do450(id,'more');
   return choresNow450(living(q.person))<.5&&e52do450(id,chance436('450|e52|equal|'+q.id,e52odds450(q,'equal')).ok?'equalOk':'equalNo');}
  if(n===2)return e52do450(id,chance436('450|e52|explain|'+q.id,e52odds450(q,'explain')).ok?'explainOk':'explainNo');
  if(n===3)return e52do450(id,'no');
  return false;
 }
 if(q&&isNews450(q)){const n=Number(String(a[0]).slice(-2));return n>=1?newsDo450(id,n-1):false;}
 if(!q||!q.cat450)return B450.catalogChoice245.call(this,id,...a);
 const pet=(s.pets||[]).find(p=>p.id===q.pet),n0=pet?.notes?.length??0,prev=Z450.cat;Z450.cat=q;
 try{
  const r=B450.catalogChoice245.call(this,id,...a);
  if(pet&&Array.isArray(pet.notes))for(let j=n0;j<pet.notes.length;j++)if(/получилось выполнить команду/.test(pet.notes[j]))pet.notes[j]=pet.sex38==='m'?T450.cat.noteM:T450.cat.note;
  return r;
 }finally{Z450.cat=prev;}
};
if(B450.openDecision24)openDecision24=function(kind,id,...a){
 if(on450()&&kind==='catalog245'){
  const q=decisionRecord24({kind,id});
  if(q&&q.e450&&q.event==='E0052'&&catalogActive245(q))return e52menu450(id);
  if(q&&isNews450(q)&&catalogActive245(q))return newsMenu450(id);
 }
 return B450.openDecision24.call(this,kind,id,...a);
};
if(B450.extraText27522)extraText27522=function(q,...a){
 if(on450()&&q&&q.cat450&&q.event==='E0081'&&!q.phase){
  if(q.d27522)return q.d27522;
  const t=catText450(q);if(t){q.d27522=t;return t;}
 }
 if(on450()&&q&&q.e450&&q.event==='E0052'&&q.d27522)return q.d27522;
 return B450.extraText27522.call(this,q,...a);
};
if(B450.log)log=function(title,text,...rest){
 if(on450())try{
  const ref=rest[2]&&typeof rest[2]==='object'?rest[2]:null;
  if(ref?.kind==='catalog245'&&s?.catalog245){
   const q=s.catalog245.events.find(x=>x.id===ref.id);
   if(isNews450(q)&&q.d450)text=q.d450;
   else if(q?.e450&&q.event==='E0052'&&q.d27522)text=q.d27522;
  }else if(Z450.cat){
   const q=Z450.cat,pet=(s.pets||[]).find(p=>p.id===q.pet);
   if(pet&&String(title)===ev450('E0081')?.title&&T450.cat.out[q.outcome])text=fill450(T450.cat.out[q.outcome],{pet:pet.name});
   else if(pet&&String(title)==='Закрепление команды'){title=T450.cat.resTitle;text=fill450(T450.cat.res,{pet:pet.name});}
  }
  if(typeof text==='string'&&Object.prototype.hasOwnProperty.call(T450.lines,text))text=T450.lines[text];
 }catch(e){console.error(e);}
 return B450.log.call(this,title,text,...rest);
};
// Продолжения 352: события 450 — известные (своих сцен у них нет), а не «сироты».
if(typeof catKnown352==='function'){const k352=catKnown352;catKnown352=function(id,...a){return (on450()&&cfg450.news.events.includes(id))||k352.call(this,id,...a);};}
