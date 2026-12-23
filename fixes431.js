'use strict';
// 431 «Родня и отношения: хвосты». Числа и тексты — fixes431-data.js. Что сделано и что нет — CHANGES-431.txt.
// Под navigator.webdriver ход жизни меняется только с window.__fix431On (без флага — s побайтово прежний).
// 1. Генетический тест — «Найти действие» → «Генетический тест»: цена на кнопке = списание (spend231), результат сразу:
//    откуда предки (происхождения родителей и ваши, доли — h2752, «неизвестно откуда» 3–14%), сколько дальней родни
//    в базе, родня, которая живёт в других странах, и неожиданное — только из того, что игра хранит: ребёнок по крови,
//    которого вы не признали (275.85 blood27585 'player'), ребёнок из прошлого (275.85 past — пишет вам раньше срока),
//    единокровные братья и сёстры вашего ребёнка от донора (275.19 origin27519). Тест один на жизнь (s.fix431.dna).
// 2. Двойной учёт близости после встречи: meeting53 прибавлял близость и через rel (тепло и доверие), и сверху +2 напрямую.
//    Теперь после законченной встречи близость = 0,6 тепла + 0,4 доверия (как считает rel) — одна мера.
// 3. Родня уезжает жить за границу насовсем: раз в год (в свой месяц, h2752) родственник 22–45 лет с шансом
//    familyMoveRate27529 страны × возраст уезжает в страну по весам 275.29 (pickFamilyCountry — тем же правилом,
//    без Math.random) вместе с партнёром и несовершеннолетними детьми; деньги — по курсу, работа — заново, как 61.
//    Не уезжает, если за кем-то из семьи держится ваше (жильё, уход, опека, дела, питомцы, имущество, дети, брак).
// 4. «Живут одной семьёй» (generationPairs58) у пары мужчины и женщины — больше не брак без свадьбы: брак снимается,
//    свадьба — по доле страны 359 (kinUnion359 → planWeddingSoc270 → marrySoc270), иначе пара живёт вместе без брака.
// 5. «Нет развода» 397.1: жильё, купленное, пока вы живёте порознь с супругом, помечается для раздела 341 с ним
//    (spouseNow341); финал 309 — факт «так и не развелись».
// Отрисовка не пишет в s, Math.random не тратится (h2752, calm359 у свадьбы), верхних let/var нет.
const B431={};
for(const k of ['finishTask','autonomousMonth','actionCatalog24','generationPairs58','spouseNow341','facts309'])
 B431[k]=typeof window[k]==='function'?window[k]:null;
function on431(){try{return !(typeof navigator!=='undefined'&&navigator.webdriver)||!!window.__fix431On;}catch(e){return false;}}
function t431(){return s?.clock?.ticks??0;}
function h431(k){try{return typeof h2752==='function'?h2752('431|'+k):.5;}catch(e){return .5;}}
function fin431(v,d=0){v=+v;return Number.isFinite(v)?v:d;}
function st431(){return s.fix431??={v:431};}
function rd431(){return s?.fix431||null;}
function fill431(t,o){return String(t||'').replace(/\{(\w+)\}/g,(m,k)=>o&&o[k]!=null?String(o[k]):m);}
function pick431(list,key){return Array.isArray(list)&&list.length?list[Math.floor(h431(key)*list.length)%list.length]:'';}
function name431(p){try{return typeof given27536==='function'?given27536(p):(p?.name||'').split(' ')[0];}catch(e){return p?.name||'';}}
function money431(v){try{return typeof money==='function'?money(v):String(Math.round(v));}catch(e){return String(Math.round(v));}}
function low431(t){t=String(t||'');return t?t[0].toLowerCase()+t.slice(1):t;}
function log431(title,text,tag,major){
 if(typeof ctx277==='undefined'||!Array.isArray(ctx277))return log(title,text,tag,major);
 ctx277.push('fix431');
 try{return log(title,text,tag,major);}finally{const i=ctx277.lastIndexOf('fix431');if(i>=0)ctx277.splice(i,1);}
}
// Правило записей ('ordinary', источник fix431) — строкой в director277-data.js.

// ---------- 1. Генетический тест ----------
function dnaPrice431(){try{return Math.max(1,Math.round(fin431(c().cost)*cfg431.dna.price));}catch(e){return 1;}}
function dnaWhy431(){
 const W=T431.dna.why;
 if(!s||s.dead)return W.age;
 if(fin431(s.age)<cfg431.dna.age)return W.age;
 if(rd431()?.dna)return W.done;
 const free=typeof expenseAvailable231==='function'?fin431(expenseAvailable231()):fin431(s.cash);
 if(free<dnaPrice431())return W.money;
 return '';
}
function parents431(){return (s.people||[]).filter(p=>p&&['Мать','Отец'].includes(p.role));}
// Доли происхождений: каждый родитель — половина, делится поровну между его происхождениями; без родителя — ваши.
function dnaOrigins431(key){
 const w=new Map(),add=(o,v)=>{if(o)w.set(o,(w.get(o)||0)+v);};
 const mine=Array.isArray(s.origins)&&s.origins.length?s.origins:[s.nationality||'местное'];
 const P=parents431(),half=[P.find(p=>p.gender==='f'),P.find(p=>p.gender!=='f')];
 for(const p of half){
  const L=Array.isArray(p?.origins)&&p.origins.length?p.origins:mine;
  for(const o of L)add(o,.5/L.length);
 }
 const U=cfg431.dna.unk,unk=U[0]+Math.floor(h431(key+'|u')*(U[1]-U[0]+1));
 let list=[...w.entries()].map(([o,v],i)=>[o,v*(.85+.3*h431(key+'|o|'+o))]);
 const sum=list.reduce((a,x)=>a+x[1],0)||1,rest=100-unk;
 list=list.map(([o,v])=>[o,v/sum*rest]).sort((a,b)=>b[1]-a[1]);
 const out=list.map(([o,v])=>[o,Math.floor(v)]);let miss=rest-out.reduce((a,x)=>a+x[1],0);
 for(let i=0;miss>0&&out.length;i=(i+1)%out.length,miss--)out[i][1]++;
 return {o:out.filter(x=>x[1]>0),u:unk};
}
// Кровная родня (древо 274): не усыновлённые, не свойственники, не партнёр, не отчим и не опекун.
function blood431(p){
 if(p.adopted49||p.birth49?.method==='adoption'||p.origin27519?.via==='adoption'||p.step363||p.blood27585)return false;
 let r=null;try{r=typeof kinRelation2757==='function'?kinRelation2757(p):null;}catch(e){r=null;}
 return !!r&&r.kind==='blood';
}
function dnaKin431(){
 const P=(s.people||[]).filter(p=>p&&p.alive!==false&&p.id!=='player'&&p.country&&p.country!==s.country&&blood431(p));
 return P.sort((a,b)=>fin431(b.bond)-fin431(a.bond)||String(a.id).localeCompare(String(b.id))).slice(0,cfg431.dna.kin).map(p=>p.id);
}
function dnaDonor431(key){
 const out=[];
 for(const p of s.people||[]){
  const o=p?.origin27519;if(!p||p.alive===false||!o||!o.via||o.via==='adoption')continue;
  if(!(p.bio27?.parents||p.birth49?.parents||[]).includes('player')&&!(o.legal||[]).some(x=>String(x).startsWith('player')))continue;
  out.push([p.id,Math.floor(h431(key+'|d|'+p.id)*(cfg431.dna.donor+1))]);
 }
 return out;
}
// Сдать тест: деньги — сразу (кнопка = списание), результат хранится и открывается снова.
function dnaTake431(){
 if(dnaWhy431())return false;
 const v=dnaPrice431();
 if(typeof spend231==='function'?!spend231(v,'Генетический тест'):(s.cash<v))return false;
 if(typeof spend231!=='function')s.cash-=v;
 const t=t431(),key='dna|'+t,T=T431.dna,R={t,cost:v,cc:s.country,...dnaOrigins431(key),far:0,kin:dnaKin431(),kids:[],past:0,donor:dnaDonor431(key)};
 const F=cfg431.dna.far;R.far=F[0]+Math.floor(h431(key+'|far')*(F[1]-F[0]));
 // Неожиданное: ребёнок по крови, которого вы не признали (275.85).
 for(const p of s.people||[]){
  if(!p||p.alive===false||p.blood27585!=='player'||(p.birth49?.parents||[]).includes('player'))continue;
  R.kids.push(p.id);p.dna431=t;
  try{remember(p,T.memo);}catch(e){}
 }
 // Ребёнок из прошлого (275.85): видит совпадение и пишет раньше срока — его письмо придёт в следующем месяце.
 try{for(const e of s.secret27585?.past||[])if(e&&e.st==='wait'&&fin431(e.at)>t+1&&fin431(e.born,t+1)<=t){e.at=t+1;e.dna431=1;R.past++;}}catch(e){}
 st431().dna=R;
 const O=R.o.slice(0,3).map(([o,n])=>low431(o)+' '+n+'%').join(', ');
 log431(T.rec,fill431(T.recText,{O}),'Семья',true);
 for(const id of R.kids){const p=(s.people||[]).find(x=>x.id===id);if(!p)continue;
  log431(fill431(T.recKid,{N:p.name}),fill431(T.recKidText,{N:p.name,R:T.kidR[p.gender==='f'?'f':'m']}),'Семья',true);}
 try{if(typeof save==='function')save();}catch(e){}
 dnaResult431();
 return true;
}
function plural431(n,f){n=Math.abs(n)%100;const n1=n%10;return n>10&&n<20?f[2]:n1>1&&n1<5?f[1]:n1===1?f[0]:f[2];}
function dnaLines431(R){
 const T=T431.dna,L=[T.origins];
 for(const [o,n] of R.o)L.push('· '+o[0].toUpperCase()+o.slice(1)+' — '+n+'%');
 L.push(fill431(T.unknown,{N:R.u}));
 L.push(fill431(T.far,{N:R.far}));
 const kin=(R.kin||[]).map(id=>(s.people||[]).find(p=>p.id===id)).filter(p=>p&&p.alive!==false);
 if(kin.length){L.push('');L.push(T.kin);for(const p of kin){let r='';try{r=low431(typeof kinLabel2757==='function'?kinLabel2757(p):p.role);}catch(e){r=low431(p.role);}
  L.push('· '+fill431(T.kinLine,{N:p.name,R:r,IN:typeof inCountry27536==='function'?inCountry27536(p.country):p.country}));}}
 const odd=[];
 for(const id of R.kids||[]){const p=(s.people||[]).find(x=>x.id===id);if(p)odd.push(fill431(T.kid,{N:p.name,R:T.kidR[p.gender==='f'?'f':'m']}));}
 if(R.past)odd.push(T.past);
 for(const [id,n] of R.donor||[]){const p=(s.people||[]).find(x=>x.id===id);if(!p)continue;
  odd.push(n===1?fill431(T.donor1,{N:p.name}):n>0?fill431(T.donor,{N:p.name,K:n+' '+plural431(n,T.donorK)}):fill431(T.donorNone,{N:p.name}));}
 L.push('');L.push(odd.length?odd.join('\n'):T.none);
 return L.join('\n');
}
function dnaResult431(){const R=rd431()?.dna;if(!R)return dnaMenu431();show(T431.dna.head,dnaLines431(R),[{label:T431.dna.close,fn:()=>{}}]);}
function dnaMenu431(){
 const T=T431.dna;if(rd431()?.dna)return dnaResult431();
 const P=money431(dnaPrice431()),why=dnaWhy431();
 show(T.title,T.intro+'\n'+fill431(T.price,{P}),[
  {label:fill431(T.btn,{P}),disabled:!!why,why:why||undefined,hint:why||undefined,noTry351:true,fn:()=>{dnaTake431();}},
  {label:T.close,fn:()=>{}}]);
}
window.dnaMenu431=dnaMenu431;
if(B431.actionCatalog24)actionCatalog24=function(...a){
 const list=B431.actionCatalog24.apply(this,a);
 try{if(on431()&&s&&fin431(s.age)>=cfg431.dna.age)list.push({id:'dna431',group:'Семья',label:T431.dna.action,keywords:T431.dna.actionKw,reason:'',fn:dnaMenu431});}catch(e){console.error(e);}
 return list;
};

// ---------- 2. Одна мера близости после встречи ----------
if(B431.finishTask)finishTask=function(t,...a){
 if(t?.kind!=='meeting53')return B431.finishTask.call(this,t,...a);
 const was=t.state;
 const out=B431.finishTask.call(this,t,...a);
 try{
  if(on431()&&was!=='completed'&&t.state==='completed'){
   const p=typeof living==='function'?living(t.person53):null;
   if(p&&p.inner){
    // Прибавка черты «meet.bond» (277.2 шла прямо в близость) — в тепло, чтобы не потерялась: близость +x = тепло +x/0,6.
    let x=0;try{if(typeof traitsOn2772==='function'&&traitsOn2772()&&typeof trait2772==='function')x=fin431(trait2772(s,'meet.bond'));}catch(e){x=0;}
    if(x)p.inner.affection=Math.max(0,Math.min(100,fin431(p.inner.affection)+x/.6));
    const b=Math.max(0,Math.min(100,Math.round(fin431(p.inner.affection)*.6+fin431(p.inner.trust)*.4)));p.bond=b;p.lastBond=b;
   }
  }
 }catch(e){console.error(e);}
 return out;
};

// ---------- 3. Родня уезжает жить за границу ----------
const ROLES431=new Set(['Мать','Отец','Партнер','Бывший партнер','Приёмный опекун','Приемный опекун']);
function refs431(list,id){if(!Array.isArray(list))return false;for(const x of list){if(!x||typeof x!=='object')continue;for(const v of Object.values(x))if(v===id)return true;}return false;}
// Держится ли за человеком что-то ваше: тогда он в этом году не уезжает.
// Почему человек в этом году не уезжает ('' — может): только живое и открытое — закрытые дела о наследстве, прошлые
// события, умершие питомцы и возвращённые займы не держат. Своё жильё и ипотека (308) не держат: жильё остаётся за ним,
// платёж по ипотеке — по курсу (loanPay308); держит жильё, где есть ваша доля.
function why431(q){
 if(!q||q.alive===false||q.id==='player')return 'none';
 if(ROLES431.has(q.role))return 'role';
 if(q.emig431)return 'emigrated';
 if(q.lastMove&&fin431(q.lastMove.year)>s.year-cfg431.emig.again)return 'moved';
 if(q.npcMove||q.step363||q.side27585||q.blood27585||q.wife27588||q.married)return 'flags';
 try{if(currentPartner()?.id===q.id)return 'partner';}catch(e){}
 if(s.housing?.occupant===q.id)return 'occupant';
 if(s.family17?.care136?.caregiverId===q.id)return 'care136';
 try{if(typeof careInterruption145==='function'&&careInterruption145(q))return 'interrupt';}catch(e){return 'interrupt';}
 try{if(typeof episode410==='function'&&episode410(q))return 'ofw';}catch(e){}
 if(q.aging58?.care||fin431(q.aging58?.need)>0||q.elder27561||q.care338)return 'aging';
 if(s.div27581?.c?.[q.id]||s.div3971?.sep?.[q.id])return 'div';
 for(const p of s.people||[]){
  if(!p||p.alive===false||p.id===q.id)continue;
  const c=p.aging58?.care;if(c&&(c.helper===q.id||c.away27577?.helper===q.id))return 'helper';
  if(Array.isArray(p.care338?.kin)&&p.care338.kin.some(k=>k&&k.id===q.id))return 'kin338';
 }
 for(const pet of s.pets||[]){const h=pet?.household183;if(pet?.alive!==false&&h&&(h.owner===q.id||h.keeper===q.id||h.payer===q.id||(h.with291||[]).includes?.(q.id)))return 'pet';}
 const E=s.estates58;
 if(E){
  if(Array.isArray(E.assets)&&E.assets.some(a=>a&&a.owners&&fin431(a.owners[q.id])>0&&fin431(a.owners.player)>0&&a.status!=='sold'))return 'asset';
  if((E.pets||[]).some(r=>r&&r.status==='owned'&&r.pet&&r.pet.alive!==false&&!r.pet.dead&&(r.owner===q.id||r.pet.household183?.keeper===q.id)))return 'npcPet';
  if((E.cases||[]).some(c=>c&&OPEN431.has(c.status)&&JSON.stringify(c).includes('"'+q.id+'"')))return 'estateCase';
 }
 if(refs431((s.debts||[]).filter(d=>d&&fin431(d.balance??d.amount??1)>0),q.id))return 'debts';
 return live431(q.id);
}
function held431(q){return !!why431(q);}
const OPEN431=new Set(['preparing','ready','pending','offered','active']);
const TRIP431=new Set(['planned','requested','approved','active','visa','ready','away']);
// Живые связи героя с человеком: дела, окна, свадьба, отъезд, ваше дело, присмотр за детьми, поездки, приглашения,
// займы 344, планы 278.1 и 275.77, события близких 340, которые ещё не прошли.
function live431(id){
 const T=t431();
 if(refs431(s.clock?.tasks,id)||refs431(s.pending,id)||refs431(s.director277?.g?.held,id))return 'tasks';
 try{if(typeof weddingOpenSoc270==='function'&&s.social270&&weddingOpenSoc270(id))return 'wedding';}catch(e){}
 const q=(s.people||[]).find(p=>p&&p.id===id);
 try{if(q&&typeof busy278==='function'&&busy278(q,T))return 'busy278';}catch(e){}
 try{for(const b of (typeof ownedEnterprises168==='function'?ownedEnterprises168():[]))if((b.staff155||[]).includes(id)||b.partner158?.id===id)return 'business';}catch(e){}
 if((s.family54?.helpers||[]).some(a=>a&&a.status==='active'&&a.person===id))return 'childcare';
 for(const tr of s.travel52?.trips||[])if(tr&&TRIP431.has(tr.status)&&(tr.companion===id||(tr.party53||[]).includes(id)||tr.host53===id))return 'trip';
 for(const v of s.familyTravel53?.invitations||[])if(v&&(v.status==='offered'||v.status==='accepted')&&(v.host===id||(v.draft?.party53||[]).includes(id)))return 'travelInvite';
 for(const v of s.events54?.invitations||[])if(v&&OPEN431.has(v.status)&&(v.host===id||v.partner132===id||v.deceased===id))return 'occasion';
 const M=s.money344;
 if(M&&((M.lent||[]).some(l=>l&&l.pid===id&&l.st==='open')||M.req&&M.req.pid===id))return 'loan';
 const W=s.where2781;
 if(W&&(Object.values(W.kids||{}).some(k=>k&&k.gid===id)||W.mv&&!W.mv.ans&&(W.mv.pid===id||W.mv.gid===id)&&T-fin431(W.mv.t)<24))return 'where2781';
 const K=s.trips27577?.kids;if(K&&JSON.stringify(K).includes('"'+id+'"'))return 'trips27577';
 if((s.fam340?.ev||[]).some(e=>e&&e.h==null&&[e.who,e.host,e.p2].includes(id)))return 'fam340';
 return '';
}
function parentsOf431(k){const L=new Set([...(k.bio27?.parents||[]),...(k.birth49?.parents||[])]);if(k.parentId)L.add(k.parentId);return [...L].filter(x=>typeof x==='string');}
// Кто едет: сам человек, партнёр в той же стране и несовершеннолетние дети, все живые родители которых едут.
function unit431(p){
 const U=[p];let P=null;
 try{P=typeof npcPartner55==='function'?npcPartner55(p):null;}catch(e){P=null;}
 if(P&&P.alive!==false&&P.country===p.country){if(held431(P)||fin431(P.age)<18)return null;U.push(P);}
 const ids=new Set(U.map(x=>x.id));
 for(const k of s.people||[]){
  if(!k||k.alive===false||fin431(k.age,99)>=18||ids.has(k.id))continue;
  const par=parentsOf431(k);if(!par.some(x=>ids.has(x)))continue;
  if(par.includes('player'))return null;
  const left=par.filter(x=>!ids.has(x)).map(x=>(s.people||[]).find(y=>y.id===x)).filter(y=>y&&y.alive!==false);
  if(left.length||held431(k))return null;
  if(k.country!==p.country)continue;
  U.push(k);
 }
 return U;
}
function rate431(p){
 const A=cfg431.emig.age,a=fin431(p.age);if(a<A[0]||a>A[1])return 0;
 let r=typeof familyMoveRate27529==='function'?familyMoveRate27529(p.country):.01;
 return r*(a<=cfg431.emig.k.split?cfg431.emig.k.young:cfg431.emig.k.old);
}
function dest431(p,key){
 let list=[];
 try{list=typeof familyMoveWeights27529==='function'?familyMoveWeights27529(p.country,p):[];}catch(e){list=[];}
 list=list.filter(([cc,w])=>cc&&cc!==p.country&&w>0&&Array.isArray(cities?.[cc])&&cities[cc].length);
 const total=list.reduce((a,x)=>a+x[1],0);if(!total)return null;
 let roll=h431(key+'|cc')*total;
 for(const [cc,w] of list){roll-=w;if(roll<0)return cc;}
 return list[list.length-1][0];
}
function cityOf431(cc,key){const L=cities[cc];return h431(key+'|cap')<cfg431.emig.capital?L[0]:L[Math.floor(h431(key+'|city')*L.length)%L.length];}
function moveOne431(q,to,city,t,adult){
 const from=q.country;
 try{q.privateCash=fin431(q.privateCash)*(typeof fxRate86==='function'?fxRate86(from,to):1);}catch(e){}
 q.country=to;q.city18=city;
 q.lastMove={initiator:'self',from,to,year:s.year};
 q.emig431={t,from,to};
 delete q.home59;
 if(adult){
  // Работу ищет на новом месте (3–9 мес.), потом выходит на прежнюю профессию; стаж не теряется (накопления 275.45).
  q.emig431.prev={occ:q.occupation||null,b:q.bio27?.job||null,a:q.agency55?.job||null};
  q.emig431.find=t+cfg431.emig.find[0]+Math.floor(h431('find|'+q.id+'|'+t)*(cfg431.emig.find[1]-cfg431.emig.find[0]+1));
  q.occupation=T431.emig.search;
  if(q.bio27){q.bio27.job=null;q.bio27.study=null;}
  if(q.agency55){q.agency55.job=null;q.agency55.plan=null;}
 }
}
function emigrate431(p){
 const t=t431(),key='em|'+p.id+'|'+s.year;
 const U=unit431(p);if(!U)return false;
 const to=dest431(p,key);if(!to)return false;
 const city=cityOf431(to,key),T=T431.emig,TO=typeof intoCountry27536==='function'?intoCountry27536(to):to,IN=typeof inCountry27536==='function'?inCountry27536(to):to;
 const adults=U.filter(q=>fin431(q.age)>=18),kids=U.filter(q=>fin431(q.age)<18);
 for(const q of U)moveOne431(q,to,city,t,fin431(q.age)>=18);
 for(const q of adults){try{const a=typeof adultState55==='function'?adultState55(q):null;if(a){a.history.push({tick:t,text:fill431(T.note,{TO,C:city})});a.history=a.history.slice(-60);}}catch(e){}}
 const close=U.some(q=>typeof close350==='function'&&close350(q));
 if(close&&s.age>=12&&!s.dead){
  const N=name431(adults[0]||p),M=adults[1]?name431(adults[1]):null;
  let text=M?fill431(pick431(T.two,key+'|t2'),{N,M,TO,IN,C:city}):fill431(pick431(T.one,key+'|t1'),{N,TO,IN,C:city});
  if(kids.length)text+=kids.length>1?T.kids:T.kid1;
  log431(fill431(T.title,{N:p.name}),text,'Жизнь близких',false);
 }
 return true;
}
// Нашли работу на новом месте — прежняя профессия, доля заработка от средней зарплаты новой страны (incomeRatio).
function found431(t){
 for(const q of s.people||[]){
  const E=q?.emig431;if(!E||!E.prev||E.done||q.alive===false||t<fin431(E.find))continue;
  E.done=t;
  if(q.occupation!==T431.emig.search)continue;
  const P=E.prev;
  if(P.occ&&!/поиск|не работа/i.test(P.occ))q.occupation=P.occ;else q.occupation=T431.emig.found;
  if(q.bio27&&P.b&&!q.bio27.job)q.bio27.job={...P.b};
  if(q.agency55&&P.a&&!q.agency55.job)q.agency55.job={...P.a};
 }
}
function emigMonth431(){
 if(!on431()||!s||s.dead)return;
 const z=st431(),t=t431();
 if(z.mt===t)return;z.mt=t;
 if(z.t0==null){z.t0=t;return;}
 found431(t);
 if(t-z.t0<12)return;
 if(fin431(z.n)>=cfg431.emig.max)return;
 const moved=new Set();
 for(const p of [...(s.people||[])]){
  if(!p||p.alive===false||moved.has(p.id)||fin431(p.age)<cfg431.emig.age[0]||fin431(p.age)>cfg431.emig.age[1])continue;
  if(t%12!==Math.floor(h431('m|'+p.id)*12)%12)continue;
  if(typeof kinTree27590!=='function'||!kinTree27590(p)||held431(p))continue;
  if(!(h431('go|'+p.id+'|'+s.year)<rate431(p)))continue;
  if(emigrate431(p)){z.n=fin431(z.n)+1;for(const q of s.people)if(q.emig431?.t===t)moved.add(q.id);if(z.n>=cfg431.emig.max)return;}
 }
}
if(B431.autonomousMonth)autonomousMonth=function(...a){
 const out=B431.autonomousMonth.apply(this,a);
 try{emigMonth431();}catch(e){console.error(e);}
 return out;
};

// ---------- 4. «Живут одной семьёй» — не брак без свадьбы ----------
if(B431.generationPairs58)generationPairs58=function(...a){
 if(!on431()||!s?.family27)return B431.generationPairs58.apply(this,a);
 const U=s.family27.unions,before=new Set(Array.isArray(U)?U.map(u=>u.id):[]);
 const was=new Map((s.people||[]).map(p=>[p.id,p.npcMarried54]));
 const r=B431.generationPairs58.apply(this,a);
 try{
  for(const u of s.family27.unions||[]){
   if(before.has(u.id)||!u.generation58)continue;
   const x=living(u.a),y=living(u.b);
   if(!x||!y||!x.gender||!y.gender||x.gender===y.gender)continue;
   for(const p of [x,y]){const w=was.get(p.id);if(w===undefined)delete p.npcMarried54;else p.npcMarried54=w;}
   u.v431=1;
   if(typeof kinUnion359==='function'&&(typeof on359!=='function'||on359()))kinUnion359(x,y,u);
  }
 }catch(e){console.error(e);}
 return r;
};

// ---------- 5. «Нет развода»: жильё и финал ----------
if(B431.spouseNow341)spouseNow341=function(...a){
 const id=B431.spouseNow341.apply(this,a);
 try{if(!id&&on431()&&typeof sepOther3971==='function'){const P=sepOther3971(null);if(P)return P.id;}}catch(e){}
 return id;
};
if(B431.facts309)facts309=function(L,...a){
 const out=B431.facts309.call(this,L,...a);
 try{
  const H=L?.H;if(!on431()||!H||L.child||!Array.isArray(out)||out.some(x=>x?.k==='nodiv431'))return out;
  const sep=H.div3971?.sep||{},T=T431.nodiv,end=fin431(H.clock?.ticks);
  for(const [id,e] of Object.entries(sep)){
   const P=(H.people||[]).find(p=>p&&p.id===id);if(!P||!P.married||P.role==='Партнер'||!e)continue;
   const stop=Number.isFinite(e.dead)?e.dead:end,mo=stop-fin431(e.t,stop);if(mo<cfg431.nodiv.months)continue;
   const y=Math.max(1,Math.round(mo/12)),Y=typeof f309yrs==='function'?f309yrs(y):y+' лет',g=P.gender==='f'?'f':'m';
   const list=T.fact,tx=typeof f309pick==='function'?f309pick(H,list,'f431|nd'):list[0];
   let text=fill431(tx,{N:P.name,O:T.o[g],O2:T.o2[g],Y});text=typeof f309cap==='function'?f309cap(text):text;
   out.push({k:'nodiv431',v:y,score:Math.round((1.1+Math.min(1.2,y/15))*100)/100,text});
   break;
  }
  out.sort((x,y)=>y.score-x.score||String(x.k).localeCompare(String(y.k)));
 }catch(e){console.error(e);}
 return out;
};

// Пока уехавший ищет работу, накопления продолжения 274 (savingsEstimate27545, heirCap27567) считаются по прежней работе.
if(typeof savingsRatio27545==='function'){
 const sr=savingsRatio27545;
 savingsRatio27545=function(R,...a){
  try{
   const P=R?.emig431?.prev;
   if(P&&!R.emig431.done&&R.occupation===T431.emig.search)
    return sr.call(this,{...R,occupation:P.occ,bio27:{...(R.bio27||{}),job:P.b},agency55:{...(R.agency55||{}),job:P.a}},...a);
  }catch(e){}
  return sr.call(this,R,...a);
 };
}
