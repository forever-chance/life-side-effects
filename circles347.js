'use strict';
// 347 «Круги общения». Люди вокруг героя давно хранятся по кругам (коллеги и одногруппники circles48, кружки и соседи
// clubs19, касания social17, архив 275.27), но круги жили сами по себе:
//  • «Друзья друзей» и «Круг партнёра» каждый раз давали нового случайного человека;
//  • у каждого знакомого появлялся свой новый партнёр — мир разрастался чужими людьми;
//  • рекомендацию давали только родня и близкие друзья; в своё дело нанимали только незнакомцев;
//  • после вашего ухода с работы коллеги исчезали без следа, а ушедший коллега продолжал «пересекаться по делам».
// Теперь:
//  1. Сеть знакомящего (`net347`): у друга, партнёра, наставника — свои люди (его партнёр, те, с кем он уже вас знакомил,
//     с кем вы его познакомили); новые появляются, пока сеть меньше предела, и остаются его людьми. «Друзья друзей»,
//     «Круг партнёра», компания партнёра и знакомство через наставника берут из неё.
//  2. Пары людей (`match347`): свободный знакомый чаще сходится со свободным человеком вашего мира; новый человек-партнёр
//     появляется только у близких (друзья от 55, родня — как было, 335).
//  3. Круг знает о жизни человека: коллега сменил работу, переехал, ушёл на пенсию — уходит из круга (`sync347`),
//     заметному — зарисовка «Ушла с работы · Имя»; в карточке и архиве 275.27 — как есть.
//  4. Прежние коллеги: вы ушли с работы — пункт «Прежние коллеги · Компания»: с кем остаться на связи (`keep347`);
//     они не уходят в архив по «закрытому кругу», иногда встречаетесь, могут дать рекомендацию.
//  5. Рекомендации коллег, наставников, бывших коллег (обёртка referralMenu) и «Позвать знакомого» в своё дело —
//     число на кнопке = исход (h2752).
//  6. Компания партнёра, общие друзья после расставания, знакомства на конференции и через наставника,
//     «Познакомить своих», дружба тает без контакта, «Не встречались» на экране «Люди», окно «Круги общения».
// Случайные числа игры не тратятся (h2752; новые люди и rel — под calm347). Отрисовка и окна ничего не пишут.
// Под navigator.webdriver без window.__circ347On всё выключено (тесты прежних сборок живут как раньше).
const B347={};
for(const k of ['socialEncounter17','autonomousMonth','adultSocial55','referralMenu','bzCardOpts272','endPair27579',
 'finishTask','familyRelationGroups166','personSections42','npcCard','circleState27527','circleCats27527','actionCatalog24',
 'activitiesView','transformLife274','decisionItems24','decisionRecord24','decisionActive24','openDecision24','dismissKind59','topic270'])
 B347[k]=typeof window[k]==='function'?window[k]:null;
const C347=circ347Cfg,T347=circ347T;

// ---------- помощники ----------
function wd347(){try{return !!navigator.webdriver;}catch(e){return false;}}
function flag347(){try{return !wd347()||!!window.__circ347On;}catch(e){return false;}}
function on347(){return typeof s!=='undefined'&&!!s&&!s.dead&&!!s.clock&&flag347();}
function h347(k){return typeof h2752==='function'?h2752('347|'+k):.5;}
function t347(){return s?.clock?.ticks??0;}
function fin347(x,d=0){return Number.isFinite(x)?x:d;}
function cl347(x,a,b){return Math.max(a,Math.min(b,x));}
function st347(){return s.circ347??={v:1};}
function rd347(){return s?.circ347||{};}
// Разметка: [м|ж] — герой, <м|ж> — человек {N}, {м|ж} — второй человек {I}; потом подстановки {N}, {I}…
function say347(t,o={},g={}){
 return String(t||'')
  .replace(/\[([^\[\]|]*)\|([^\[\]|]*)\]/g,(_,a,b)=>(g.h??s?.gender)==='f'?b:a)
  .replace(/<([^<>|]*)\|([^<>|]*)>/g,(_,a,b)=>g.n==='f'?b:a)
  .replace(/\{([^{}|]*)\|([^{}|]*)\}/g,(_,a,b)=>g.i==='f'?b:a)
  .replace(/\{([A-Za-z]+)\}/g,(m,k)=>o[k]!==undefined?o[k]:m);
}
// Случайные числа прежних функций (person, enrichPerson, rel) — по своему зерну на время вызова.
function calm347(key,fn){
 const keep=Math.random;let a=Math.floor(h347('calm|'+key)*4294967296)>>>0;
 Math.random=function(){a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return((t^(t>>>14))>>>0)/4294967296;};
 try{return fn();}finally{Math.random=keep;}
}
function rel347(p,d,key){if(!p||!p.alive)return;try{calm347('rel|'+key+'|'+p.id,()=>rel(p,d));}catch(e){console.error(e);}}
// Запись с источником 'circ347' (правила в director277-data.js). Вернёт true, если запись попала в «Историю».
function log347(...a){
 const before=s.log?.[0],on=typeof ctx277!=='undefined'&&Array.isArray(ctx277);
 if(on)ctx277.push('circ347');
 try{log(...a);}finally{if(on){const i=ctx277.lastIndexOf('circ347');if(i>=0)ctx277.splice(i,1);}}
 return s.log?.[0]!==before;
}
function lc347(x){x=String(x||'');return /^.[A-ZА-ЯЁ]/.test(x)?x:x.charAt(0).toLowerCase()+x.slice(1);} /* 275.97: «QA-тестировщик» — как есть */
function q347(x){x=String(x||'');return /«/.test(x)?x:'«'+x+'»';}
function given347(p){try{return typeof given27536==='function'?given27536(p):String(p?.name||'').split(' ')[0];}catch(e){return String(p?.name||'');}}
function kin347(p){
 if(!p||p.id==='player')return true;
 try{if(typeof kinTree27590==='function')return !!kinTree27590(p);}catch(e){}
 try{if(typeof relative2757==='function')return !!relative2757(p);}catch(e){}
 return ['Мать','Отец','Брат','Сестра','Ребенок','Бабушка','Дедушка','Внук','Внучка','Тетя','Дядя','Родственник'].includes(p.role);
}
const ACQ347=['Знакомый','Знакомство','Друг'];
function contact347(p){try{return typeof contactTick27527==='function'?contactTick27527(p):fin347(p?.social17?.last,t347());}catch(e){return t347();}}
function archived347(p){try{return typeof archived27527==='function'&&archived27527(p);}catch(e){return false;}}
function jailed347(p){try{return typeof custodyActive145==='function'&&!!custodyActive145(p);}catch(e){return false;}}
function city347(){try{return residenceCity();}catch(e){return '';}}
function partner347(){try{return typeof currentPartner==='function'?currentPartner():null;}catch(e){return null;}}
function met347(p){return (p?.social17?.meetings||0)>0;}
// Герой дома: не на языковой программе, не в поездке, не в лагере, не под стражей (where278).
function home347(){try{return typeof heroAt278!=='function'||heroAt278(t347()).at==='home';}catch(e){return true;}}
function lang347(){try{return level16(country16[s.country][0])>=2;}catch(e){return true;}}
function since347(t){try{return typeof sinceMonth273==='function'?sinceMonth273(t):'';}catch(e){return '';}}
function freq347(){try{return typeof freq277==='function'?freq277('circ347'):1;}catch(e){return 1;}}
function pickW347(list,w,key){
 if(!list.length)return null;const ws=list.map(w),sum=ws.reduce((a,b)=>a+b,0);if(!(sum>0))return list[0];
 let r=h347(key)*sum;for(let i=0;i<list.length;i++){r-=ws[i];if(r<0)return list[i];}return list[list.length-1];
}

// ---------- 1. Сеть знакомящего ----------
// Партнёр человека (не герой): agency55 или союз family27.
function partnerOf347(p){
 const a=p?.agency55?.partner,q=a&&living(a);if(q&&q.id!=='player')return q;
 const u=(s.family27?.unions||[]).find(u=>u.status==='together'&&[u.a,u.b].includes(p.id));
 if(u){const o=living(u.a===p.id?u.b:u.a);if(o&&o.id!=='player')return o;}
 return null;
}
// Свои люди знакомящего: его партнёр, те, кого он уже приводил (via347, introducedBy19), с кем вы его познакомили.
function net347(I){
 if(!I)return [];
 const out=new Map(),add=q=>{if(q&&q.alive!==false&&q.id!=='player'&&q.id!==I.id&&!out.has(q.id))out.set(q.id,q);};
 const P=partner347();
 if(!P||P.id!==I.id)add(partnerOf347(I));
 for(const q of s.people||[])if(q.alive&&(q.via347===I.id||q.introducedBy19===I.id))add(q);
 for(const id of I.knows347||[])add(living(id));
 return [...out.values()].filter(q=>!kin347(q)&&!(P&&q.id===P.id));
}
function meetOk347(q){return !!q&&q.alive&&q.country===s.country&&!jailed347(q)&&(s.age<18?q.age<21:q.age>=16)&&ACQ347.concat('Партнёр близкого').includes(q.role);}
function own347(I){return (s.people||[]).filter(q=>q.via347===I.id).length;}
// Новый человек сети: возраст вокруг знакомящего, его город, «как знает его» — по зерну.
function newMember347(I,kind,key){
 const z=st347(),n=z.made=(z.made||0)+1,k=key+'|'+n,city=city347();
 const base=s.age<18?s.age:fin347(I.age,s.age),age=Math.max(s.age<18?Math.max(6,s.age-2):18,Math.round(base+(h347(k+'|age')*2-1)*C347.intro.ageSd));
 const list=T347.how[kind]||T347.how.friend;
 return calm347(k,()=>{
  const p=socialPerson115('Знакомый',age,s.country,city,kind==='mentor'?'work':'local');
  p.country=s.country;p.city18=city;p.bond=30+Math.round(h347(k+'|b')*12);
  p.via347=I.id;p.introducedBy19=I.id;p.net347=kind;p.how347=Math.floor(h347(k+'|how')*list.length);
  s.people.push(p);try{enrichPerson(p);}catch(e){console.error(e);}
  return p;
 });
}
// Кого из сети встретить: ещё не знакомые — первыми; сеть меньше предела — новый человек; иначе знакомый из сети.
function fromNet347(I,kind,key,noNew=false,force=false){
 const all=net347(I),net=all.filter(meetOk347),unmet=net.filter(q=>!met347(q));
 if(unmet.length)return {p:unmet[Math.floor(h347(key+'|u')*unmet.length)],fresh:true};
 if(!noNew&&own347(I)<(C347.intro.cap[kind]||3)&&(force||h347(key+'|n')<C347.intro.newP))return {p:newMember347(I,kind,key),fresh:true};
 if(net.length)return {p:net[Math.floor(h347(key+'|k')*net.length)],fresh:false};
 return null;
}
function howText347(p,I){
 const H=T347.how,g={n:p.gender,i:I?.gender};
 const mate=I&&partnerOf347(I);
 if(mate&&mate.id===p.id){const wed=!!(p.npcMarried54||I.npcMarried54||I.married&&p.married||(s.family27?.unions||[]).some(u=>u.status==='together'&&[u.a,u.b].includes(p.id)&&[u.a,u.b].includes(I.id)&&u.married));return say347(wed?H.wed:H.mate,{},g);}
 const list=H[p.net347]||null;
 if(!list||p.via347!==I?.id||!Number.isFinite(p.how347))return say347(H.none,{},g);
 return say347(list[p.how347%list.length],{},g);
}
function meet347(p,source,I,manual){
 socialTouch17(p,source);
 try{if(typeof circleAdd19==='function')circleAdd19(p,source);}catch(e){}
 try{remember(p,I?I.name+(I.gender==='f'?' познакомила':' познакомил')+' вас':'познакомились через своих');}catch(e){}
}
function pickFriend347(key){
 const city=city347(),list=(s.people||[]).filter(p=>p.alive&&p.role==='Друг'&&p.country===s.country&&(!p.city18||p.city18===city)&&(p.bond||0)>=C347.intro.minBond&&!archived347(p)&&!jailed347(p));
 return pickW347(list,p=>Math.max(1,(p.bond||0)-40),key);
}
// «Друзья друзей» и «Круг партнёра» — через сеть знакомящего. Без знакомящего — как раньше (никого).
function intro347(source,manual){
 const f=socialState17(),T=t347();
 if(s.age<6||s.dead||f.lastEncounter===T)return;
 const kind=source==='Круг партнера'?'partner':'friend',I=kind==='partner'?partner347():pickFriend347('intro|'+T);
 if(!I||I.alive===false||!home347())return;
 f.lastEncounter=T;f.attempts=(f.attempts||0)+(manual?1:0);
 if(!lang347()){if(manual)log347(T347.intro.bar,T347.intro.barText,'Общение');return;}
 const got=fromNet347(I,kind,'enc|'+I.id+'|'+T);
 if(!got)return;
 const p=got.p,o={N:p.name,I:I.name,H:howText347(p,I)};
 meet347(p,source,I,manual);
 if(got.fresh)log347(say347(T347.intro.rec,o),say347(T347.intro.text,o,{n:p.gender,i:I.gender}),'Общение',true);
 else if(manual)log347(T347.intro.face,say347(T347.intro.faceText,{...o,S:socialStage17(p)},{n:p.gender,i:I.gender}),'Общение');
 return p;
}

// ---------- 2. Пары людей ----------
function wants347(a,b){
 const o=a.orientation||'hetero';
 if(o==='asexual'||o==='ace')return false;
 if(o==='gay')return a.gender===b.gender;
 if(o==='bi')return true;
 return a.gender!==b.gender;
}
function single347(q){
 if(!q||!q.alive||q.id==='player'||q.married||q.cohabit||q.npcMarried54||q.unavailable18)return false;
 if(q.romance18||q.secret27585||q.sus27585||(typeof sideRelationship63==='function'&&sideRelationship63(q.id)))return false; // романтические кандидаты героя — не трогаем
 if(q.agency55?.partner&&living(q.agency55.partner))return false;
 if((s.family27?.unions||[]).some(u=>u.status==='together'&&[u.a,u.b].includes(q.id)))return false;
 return true;
}
function matchCands347(p){
 const P=partner347(),gap=Math.max(C347.match.ageMin,Math.min(p.age,99)*C347.match.ageGap),city=p.city18||null;
 return (s.people||[]).filter(q=>q!==p&&q.age>=18&&ACQ347.concat('Партнёр близкого').includes(q.role)&&!(P&&q.id===P.id)
  &&q.country===p.country&&!!city&&q.city18===city&&!q.meta27588&&Math.abs(q.age-p.age)<=gap&&single347(q)&&!kin347(q)&&!jailed347(q)
  &&wants347(p,q)&&wants347(q,p)&&q.via347!==p.id&&p.via347!==q.id);
}
function near347(p){return kin347(p)||(p.role==='Друг'&&(p.bond||0)>=C347.match.near)||(p.bond||0)>=C347.match.near+10;}
function pair347(p,q){
 const a=adultState55(p),b=adultState55(q),T=t347();
 a.partner=q.id;a.pairedAt=T;b.partner=p.id;b.pairedAt=T;p.unavailable18=true;q.unavailable18=true;
 const o={N:p.name,I:q.name};
 try{adultNote55(p,say347(T347.pair.note,o));}catch(e){}
 const z=st347();
 if(met347(p)&&met347(q)&&T-fin347(z.pairT,-99)>=C347.match.gap){
  if(log347(say347(T347.pair.rec,o),say347(T347.pair.text,o),'Общение'))z.pairT=T;
 }
}
function social347(p,rest){
 if(!on347()||!p||kin347(p)||p.married||p.npcMarried54||p.meta27588)return null;
 const a=p.agency55;if(!a||a.partner&&living(a.partner))return null;
 if((s.family27?.unions||[]).some(u=>u.status==='together'&&[u.a,u.b].includes(p.id)))return null;
 const T=t347(),key='match|'+p.id+'|'+T;
 if(h347(key)<C347.match.p){
  const list=matchCands347(p);
  const q=pickW347(list,q=>((p.knows347||[]).includes(q.id)?C347.match.know:1)*(met347(q)?1.5:1),key+'|q');
  if(q){pair347(p,q);return true;}
 }
 if(!near347(p)){try{adultNote55(p,say347(T347.pair.none,{N:p.name}));}catch(e){}return true;}
 return null;
}

// ---------- 3. Круг знает, что человек ушёл ----------
// Круги героя без заведения нового: работодателя (company18) в первый месяц новой работы заводит career18 со своими
// случайными числами — пока его нет, круги не читаем (null: «этот месяц пропустить»).
function scopes347(){
 if(s.job&&!s.job.company18)return null;
 try{return typeof circleScopes48==='function'?circleScopes48():[];}catch(e){return [];}
}
function noticed347(p){return (p.social17?.meetings||0)>=C347.leave.touch||(p.bond||0)>=C347.leave.bond;}
function sync347(z){
 const x=s.social48;if(!x?.scopes)return;
 const all=scopes347();if(!all)return;
 const cur=new Map(all.filter(sc=>sc.active).map(sc=>[sc.key,sc]));
 z.occ??={};
 for(const [key,rec] of Object.entries(x.scopes)){
  const sc=cur.get(key);if(!sc||!Array.isArray(rec.roster))continue;
  const keep=[];
  for(const id of rec.roster){
   const p=living(id);if(!p){keep.push(id);continue;}
   if(z.occ[id]===undefined){z.occ[id]=String(p.occupation||'');keep.push(id);continue;}
   if(jailed347(p)){keep.push(id);continue;}
   const city=sc.city||(sc.country===s.country?city347():null);
   let why=null;
   const occ=String(p.occupation||'');
   // Курсы: у круга нет своего города — переезд не считается. Пенсия — когда её поставил aging58 (занятие), не по возрасту.
   if(p.country!==sc.country||sc.kind!=='course'&&!sc.international&&city&&p.city18&&p.city18!==city)why='moved';
   else if(sc.kind==='work'&&occ!==z.occ[id]&&!occ.includes(rec.title))why=/пенси/i.test(occ)?'retired':'job';
   if(!why){keep.push(id);continue;}
   leave347(p,key,rec,why,sc);
  }
  rec.roster=keep;
 }
}
function leave347(p,key,rec,why,sc){
 const T=t347();
 (rec.left347??=[]).push({id:p.id,t:T,why});rec.left347=rec.left347.slice(-30);
 p.left347={key,t:T,why,title:rec.title,occ:why==='job'?String(p.occupation||''):''};
 for(const q of s.social48?.invitations||[])if(q.person===p.id&&q.scope===key&&q.status==='offered')q.status='interrupted';
 if(!noticed347(p))return;
 const L=T347.leave[why],o={N:p.name,W:q347(rec.title),O:why==='job'&&p.occupation?' — теперь '+lc347(p.occupation):'',C:why==='moved'?(p.country!==sc.country?' — '+(countries[p.country]?.name||''):p.city18?' — '+p.city18:''):''};
 log347(say347(L.rec,o,{n:p.gender}),say347(L.text,o,{n:p.gender}),'Общение');
}
// Бывший коллега: был в круге работы, который у вас закрыт, или сам ушёл из него.
function openKeys347(){try{return typeof ctx27527==='function'?ctx27527().open:new Set();}catch(e){return new Set();}}
function former347(p){
 if(!p)return null;
 const open=openKeys347();
 const sc=s?.social48?.scopes||{};
 if(p.left347&&/^work:/.test(p.left347.key)&&sc[p.left347.key])return p.left347.title||'';
 // Только круги работы самого героя (после продолжения 274 у нового героя свой s.social48 — круги умершего не в счёт).
 for(const k of Object.keys(p.contexts48||{}))if(/^work:/.test(k)&&!open.has(k)&&sc[k])return sc[k].title||'';
 return null;
}
function colleagueNow347(p){
 const open=openKeys347();
 return !p?.left347&&Object.keys(p?.contexts48||{}).some(k=>/^work:/.test(k)&&open.has(k));
}

// ---------- 4. Прежние коллеги ----------
function workKeys347(){const a=scopes347();return a?a.filter(sc=>sc.kind==='work').map(sc=>sc.key):null;}
function formerItem347(z,key){
 const rec=s.social48?.scopes?.[key];if(!rec)return;
 const ids=(rec.roster||[]).map(id=>living(id)).filter(p=>p&&!p.left347&&(met347(p)||(p.bond||0)>=C347.leave.bond))
  .sort((a,b)=>(b.bond||0)-(a.bond||0)||String(a.id).localeCompare(String(b.id))).slice(0,C347.former.max).map(p=>p.id);
 if(!ids.length)return;
 (z.items??=[]).push({id:'col|'+key+'|'+t347(),key,t:t347(),until:t347()+C347.former.months,title:rec.title,ids,kept:[],st:'open'});
 z.items=z.items.slice(-10);
}
function itemLive347(it){return !!it&&it.st==='open'&&t347()<=it.until&&!s.dead&&it.ids.some(id=>living(id)&&!it.kept.includes(id));}
function keep347(it,id){
 const p=living(id);if(!p||!itemLive347(it)||it.kept.includes(id))return;
 it.kept.push(id);p.keep347={key:it.key,t:t347()};
 try{if(typeof touchContact27527==='function')touchContact27527(p,true);else if(p.social17)p.social17.last=t347();}catch(e){}
 try{remember(p,say347(T347.former.mem,{W:q347(it.title)}));}catch(e){}
}
function closeItem347(it){
 if(!it||it.st!=='open')return;
 it.st='done';
 const names=it.kept.map(id=>living(id)?.name).filter(Boolean);
 if(names.length)log347(say347(T347.former.rec,{W:q347(it.title)}),say347(T347.former.recText,{L:names.join(', ')}),'Общение');
}
function formerMenu347(id){
 const it=(rd347().items||[]).find(i=>i.id===id);if(!it)return;
 const F=T347.former,o={W:q347(it.title)};
 const left=it.ids.map(id=>living(id)).filter(p=>p&&!it.kept.includes(p.id));
 const opts=left.map(p=>({label:say347(F.keep,{N:p.name}),hint:say347(F.hint,{S:socialStage17(p),T:Math.round(p.inner?.trust||0)}),
  fn:()=>{keep347(it,p.id);save();if(itemLive347(it))formerMenu347(id);else{closeItem347(it);save();closeModal();render();}}}));
 if(left.length>1)opts.push({label:F.keepAll,fn:()=>{for(const p of left)keep347(it,p.id);closeItem347(it);save();closeModal();render();}});
 opts.push({label:it.kept.length?F.done:F.bye,fn:()=>{closeItem347(it);save();closeModal();render();}});
 return show(say347(F.title,o),say347(F.text,o),opts);
}
window.formerMenu347=formerMenu347;
function items347(){
 if(!s||s.dead||!flag347())return [];
 return (rd347().items||[]).filter(itemLive347).map(it=>({ref:{kind:'col347',id:it.id},q:{status:'offered'},title:say347(T347.former.item,{W:q347(it.title)}),note:T347.former.note,expires:it.until}));
}
// Встреча с бывшими коллегами: раз в год (в среднем — former.meet), зарисовка.
function formerMeet347(z,T){
 if(!home347())return;
 const list=(s.people||[]).filter(p=>p.alive&&p.keep347&&p.country===s.country&&(!p.city18||p.city18===city347())&&!archived347(p)&&!jailed347(p)
  &&T-fin347(z.fm?.[p.id],-99)>=C347.former.gap&&T-fin347(p.keep347.t,T)>=6);
 for(const p of list){
  if(h347('fm|'+p.id+'|'+T)>=C347.former.meet/12*freq347())continue;
  (z.fm??={})[p.id]=T;
  const title=former347(p)||s.social48?.scopes?.[p.keep347.key]?.title||'';
  socialTouch17(p,'Бывшие коллеги');rel347(p,{affection:1},'fm|'+T);
  log347(say347(T347.former.meetRec,{N:p.name}),say347(T347.former.meetText,{N:p.name,W:q347(title)}),'Общение');
  return;
 }
}

// ---------- 5. Рекомендации и «Позвать знакомого» ----------
function refRole347(p){
 const own=s?.social48?.scopes||{},ctx=Object.entries(p.contexts48||{}).filter(([k])=>own[k]).map(([,v])=>v),f=p.gender==='f',R=T347.ref.role;
 if(ctx.includes('mentor'))return {k:'mentor',w:f?R.mentorF:R.mentor};
 if(colleagueNow347(p))return {k:'colleague',w:R.colleague};
 if(former347(p)!==null)return {k:'former',w:f?R.formerF:R.former};
 return null;
}
function refOdds347(p,r){
 const R=C347.ref,field=(()=>{try{return profession16(s.job?.professionId)?.field||null;}catch(e){return null;}})();
 let x=R.base+fin347(p.inner?.trust,40)*R.trust+fin347(p.bond,40)*R.bond+(r.k==='mentor'?R.mentor:0)+(r.k==='former'?R.former:0);
 if(field&&Object.keys(p.contexts48||{}).some(k=>s.social48?.scopes?.[k]?.kind==='work'))x+=R.field;
 return cl347(x,R.min,R.max);
}
function refCands347(){
 const base=new Set(['Партнер','Мать','Отец','Брат','Сестра','Ребенок','Внук','Внучка','Друг']);
 return (s.people||[]).filter(p=>p.alive&&p.age>=18&&p.country===s.country&&!jailed347(p)&&!(base.has(p.role)&&(p.inner?.trust||0)>=60&&(p.inner?.affection||0)>=55))
  .map(p=>({p,r:refRole347(p)})).filter(x=>x.r&&(x.r.k!=='former'||x.p.keep347||(x.p.bond||0)>=50));
}
function refOpt347(p,r){
 const R=C347.ref,T=t347(),n=p.ref347||0,pr=refOdds347(p,r),pct=Math.round(pr*100);
 const lowTrust=(p.inner?.trust||0)<R.trust0,wait=T<fin347(p.referralAfter,0);
 return {label:say347(T347.ref.label,{N:p.name,R:r.w}),hint:wait?say347(T347.ref.again,{D:since347(p.referralAfter)}):say347(T347.ref.hint,{P:pct}),
  disabled:lowTrust||wait,why:lowTrust?say347(T347.ref.why,{T:R.trust0}):wait?say347(T347.ref.again,{D:since347(p.referralAfter)}):'',
  fn:()=>{
   const ok=h347('ref|'+p.id+'|'+n)<pr;p.ref347=n+1;
   if(ok){
    p.referralAfter=T+R.after;s.referral={id:p.id,expires:T+R.months};
    try{remember(p,say347(T347.ref.mem,{},{n:p.gender}));}catch(e){}
    for(const t of s.clock.tasks.filter(t=>t.kind==='search')){delete t.source;try{sourceSearch(t);}catch(e){}}
    log(T347.ref.yes,say347(T347.ref.yesText,{N:p.name}),'Работа',true);
   }else{
    p.referralAfter=T+R.again;
    log347(say347(T347.ref.no,{N:p.name}),say347(T347.ref.noText,{N:p.name},{n:p.gender}),'Работа');
   }
   save();closeModal();render();
  }};
}
// Своё дело: кого можно позвать.
function hireCands347(b){
 const [a0,a1]=C347.hire.age,P=partner347(),own=(typeof bzOwned272==='function'?bzOwned272():[]).concat(s.enterprise152||[]);
 const staff=new Set(own.flatMap(x=>x?.staff155||[]));
 return (s.people||[]).filter(p=>p.alive&&p.age>=a0&&p.age<=a1&&p.country===b.country&&p.city18===b.city&&!staff.has(p.id)&&!(P&&p.id===P.id)
  &&!jailed347(p)&&(ACQ347.includes(p.role)||kin347(p)&&!['Ребенок','Внук','Внучка'].includes(p.role)||p.role==='Ребенок'&&p.age>=18)&&p.id!=='player')
  .sort((a,b)=>Number(jobless347(b))-Number(jobless347(a))||(b.bond||0)-(a.bond||0)||String(a.id).localeCompare(String(b.id)));
}
function jobless347(p){const j=p.bio27?.job||p.agency55?.job;return !j&&!/[А-Яа-яЁё]/.test(String(p.occupation||''))||/без работы|ищет работу|поиск работы|не работает/i.test(String(p.occupation||''));}
function hireOdds347(p){
 const H=C347.hire;
 return cl347(H.base+fin347(p.bond,40)*H.bond+fin347(p.inner?.trust,40)*H.trust+(jobless347(p)?H.jobless:0)+(kin347(p)?H.kin:0),H.min,H.max);
}
function hireWhy347(b){
 const wage=enterpriseWage155(b),staff=enterpriseStaff155(b),lim=typeof staffLimit330==='function'?staffLimit330(b):3;
 if(b.status!=='active'||b.country!==s.country||b.city!==city347()||(typeof travelActive52==='function'&&travelActive52())||(typeof enterpriseBlock152==='function'&&enterpriseBlock152()))return T347.hire.closed;
 if(staff.length>=lim)return T347.hire.full;
 if(b.cash<wage*(staff.length+1)*2)return T347.hire.money;
 return '';
}
// Наём прежним путём (hireEnterprise155 со всеми обёртками: журнал 272, проверки, зарплата): вместо нового человека —
// этот. person на один вызов отдаёт его, s.people.push его не дублирует, запись «Сотрудник принят» — своя (ниже).
function hireVia347(b,p){
 if(typeof hireEnterprise155!=='function')return false;
 const keepP=person,keepLog=log,arr=s.people;let ok=false;
 person=function(){person=keepP;return p;};
 arr.push=function(...x){return Array.prototype.push.apply(this,x.filter(q=>!this.includes(q)));};
 log=function(title,...r){if(title==='Сотрудник принят')return;return keepLog.call(this,title,...r);};
 try{ok=calm347('hire|'+b.id+'|'+p.id,()=>!!hireEnterprise155(b.id));}
 catch(e){console.error(e);ok=false;}
 finally{person=keepP;log=keepLog;delete arr.push;}
 return ok&&(b.staff155||[]).includes(p.id);
}
function hireMenu347(id){
 const b=s.enterprise152;if(!b||b.id!==id)return;
 const H=T347.hire,T=t347(),wage=enterpriseWage155(b),why=hireWhy347(b);
 const opts=hireCands347(b).slice(0,12).map(p=>{
  const n=p.hire347||0,pr=hireOdds347(p),wait=T<fin347(p.hireNo347,0);
  const role=(()=>{try{return typeof kinLabel2757==='function'?kinLabel2757(p):p.role;}catch(e){return p.role;}})();
  return {label:say347(H.label,{N:p.name,R:role}),hint:wait?say347(H.again,{D:since347(p.hireNo347)}):say347(H.hint,{P:Math.round(pr*100),M:money(wage)}),
   disabled:!!why||wait,why:why||(wait?say347(H.again,{D:since347(p.hireNo347)}):''),
   fn:()=>{
    if(hireWhy347(b)||!(typeof hireEnterprise155==='function'))return;
    const ok=h347('hire|'+b.id+'|'+p.id+'|'+n)<pr;p.hire347=n+1;
    if(ok&&!hireVia347(b,p))return toast(hireWhy347(b)||T347.hire.closed);
    if(ok){
     p.staff347=b.id;
     log347(say347(H.yes,{N:p.name}),say347(H.yesText,{N:p.name,W:q347(b.title),M:money(wage)},{n:p.gender}),'Своё дело');
    }else{
     p.hireNo347=T+C347.hire.again;
     log347(say347(H.no,{N:p.name}),say347(H.noText,{N:p.name}),'Своё дело');
    }
    save();
    try{enterpriseMenu152();}catch(e){closeModal();render();}
   }};
 });
 opts.push({label:H.back,fn:()=>{try{enterpriseMenu152();}catch(e){closeModal();}}});
 return show(H.title,H.text,opts);
}
window.hireMenu347=hireMenu347;

// ---------- 6. Компания партнёра, общие друзья, конференции, «Познакомить своих» ----------
function partnerCompany347(z,T){
 const P=partner347();if(!home347()||!lang347()||!P||!P.alive||s.age<18||P.country!==s.country||(P.city18&&P.city18!==city347()))return;
 (z.ps??={})[P.id]??=T;
 if(z.pc?.[P.id]!=null||T-z.ps[P.id]<C347.pc.after)return;
 if(h347('pc|'+P.id+'|'+T)>=C347.pc.p*freq347())return;
 const got=[];
 for(let i=0;i<C347.pc.n;i++){const r=fromNet347(P,'partner','pc|'+P.id+'|'+T+'|'+i,false,true);if(r&&r.fresh&&!got.includes(r.p)){got.push(r.p);meet347(r.p,'Круг партнера',P,false);}}
 (z.pc??={})[P.id]=T;
 if(!got.length)return;
 log347(say347(T347.pc.rec,{I:P.name}),say347(T347.pc.text,{I:P.name,L:got.map(p=>p.name).join(', ')}),'Общение');
}
function split347(P){
 if(!P)return;
 const z=st347();if(t347()-fin347(z.sp?.[P.id],-99)<12)return;(z.sp??={})[P.id]=t347();
 const ppl=(s.people||[]).filter(q=>q.alive&&q.id!==P.id&&!kin347(q)&&met347(q)&&(q.via347===P.id||q.introducedBy19===P.id||(q.circles19||[]).some(c=>c.key==='partner:'+P.id)));
 if(!ppl.length)return;
 const S=C347.split,keep=[],drift=[];
 for(const q of ppl){
  const pr=(q.bond||0)>=S.bond?S.hi:S.lo;
  if(h347('split|'+P.id+'|'+q.id)<pr)keep.push(q);
  else{drift.push(q);rel347(q,S.drift,'split|'+P.id);q.side347={ex:P.id,t:t347()};} // rel пересчитывает близость и lastBond — без второго спада от enrichPerson
 }
 const parts=[];
 if(keep.length)parts.push(say347(T347.split.keep,{L:keep.map(q=>q.name).join(', ')}));
 if(drift.length)parts.push(say347(T347.split.drift,{I:P.name,L:drift.map(q=>q.name).join(', ')}));
 log347(say347(T347.split.rec,{I:P.name}),parts.join(' '),'Общение');
}
function confMeet347(t){
 const e=t.event197;if(!e||h347('conf|'+t.id)>=C347.conf.p)return;
 const key='conf|'+t.id,age=Math.max(22,s.age+Math.round((h347(key+'|a')*2-1)*8));
 const p=calm347(key,()=>{const p=socialPerson115('Знакомый',age,e.country||s.country,e.city||city347(),'work');p.country=e.country||s.country;if(e.city)p.city18=e.city;p.bond=34;p.met347='conf';s.people.push(p);try{enrichPerson(p);}catch(x){}return p;});
 socialTouch17(p,'Конференция');try{remember(p,'познакомились на конференции «'+e.title+'»');}catch(x){}
 log347(say347(T347.conf.rec,{N:p.name}),say347(T347.conf.text,{N:p.name,W:e.title}),'Работа');
}
function mentorMeet347(t){
 const M=living(t.person194);if(!M||h347('mentor|'+t.id)>=C347.mentor.p)return;
 const got=fromNet347(M,'mentor','mentor|'+t.id);if(!got||!got.fresh)return;
 const p=got.p;meet347(p,'Наставник',M,false);
 log347(say347(T347.mentor.rec,{N:p.name}),say347(T347.mentor.text,{N:p.name,I:M.name,H:howText347(p,M)},{n:p.gender,i:M.gender}),'Работа');
}
function intrCands347(){
 const city=city347();
 return (s.people||[]).filter(p=>p.alive&&p.age>=(s.age<18?6:16)&&p.country===s.country&&(!p.city18||p.city18===city)&&!archived347(p)&&!jailed347(p)
  &&(p.role==='Друг'||ACQ347.includes(p.role)&&(p.social17?.meetings||0)>=3));
}
function intrOdds347(a,b){
 const I=C347.intr,ha=(a.agency55?.interests||[]),hb=(b.agency55?.interests||[]);
 const common=ha.some(x=>hb.includes(x))?I.hobby:0,dage=Math.max(0,Math.abs(a.age-b.age)-I.ageFree);
 return cl347(I.base+common-dage*I.age+((a.bond||0)+(b.bond||0)-120)*.002,I.min,I.max);
}
function intrWait347(){const z=rd347();return fin347(z.intrT,-99)+C347.intr.gap;}
function introMenu347(aId){
 const I=T347.intr,list=intrCands347(),T=t347(),wait=T<intrWait347();
 if(!aId){
  if(list.length<2)return show(I.menu,I.none,[{label:I.back,fn:circlesMenu347}]);
  return show(I.first,wait?say347(I.wait,{D:since347(intrWait347())}):I.firstText,[
   ...list.slice(0,14).map(p=>({label:p.name,hint:socialStage17(p),disabled:wait,why:wait?say347(I.wait,{D:since347(intrWait347())}):'',fn:()=>introMenu347(p.id)})),
   {label:I.back,fn:circlesMenu347}]);
 }
 const A=living(aId);if(!A)return circlesMenu347();
 const z=rd347(),n=fin347(z.intrN,0);
 return show(say347(I.second,{N:A.name}),I.secondText,[
  ...list.filter(p=>p.id!==A.id).slice(0,14).map(B=>{
   const known=(A.knows347||[]).includes(B.id)||(B.knows347||[]).includes(A.id)||A.via347===B.id||B.via347===A.id,pr=intrOdds347(A,B);
   return {label:say347(I.label,{N:B.name}),hint:known?I.known:say347(I.hint,{P:Math.round(pr*100)}),disabled:known||wait,why:known?I.known:'',
    fn:()=>{
     const zz=st347(),ok=h347('intr|'+A.id+'|'+B.id+'|'+n)<pr;zz.intrN=n+1;zz.intrT=t347();
     if(ok){(A.knows347??=[]).push(B.id);(B.knows347??=[]).push(A.id);rel347(A,{affection:2},'intr|'+B.id);rel347(B,{affection:2},'intr|'+A.id);}
     log347(say347(I.rec,{N:A.name,I:B.name}),say347(ok?I.yes:I.no,{N:A.name,I:B.name}),'Общение');
     save();closeModal();render();
    }};
  }),
  {label:I.back,fn:()=>introMenu347()}]);
}
window.introMenu347=introMenu347;

// Дружба тает без контакта: между годом и тремя годами тишины (дальше — прежний спад social17) раз в квартал −1 к
// близости, не ниже fade.floor. Тепло, доверие и напряжение подтягивает прежний enrichPerson (как любой сдвиг близости).
function fade347(T){
 if(T%3!==0)return;
 const F=C347.fade;
 for(const p of s.people||[]){
  if(!p.alive||p.role!=='Друг'||kin347(p)||p.social17?.inactive)continue;
  const quiet=T-contact347(p);
  if(quiet<F.after||quiet>=F.until)continue;
  if((p.bond||0)<=F.floor)continue;
  calm347('fade|'+p.id+'|'+T,()=>{try{enrichPerson(p);p.bond=Math.max(F.floor,(p.bond||0)-1);enrichPerson(p);}catch(e){console.error(e);}});
 }
}

// ---------- месяц ----------
function pre347(){
 if(!on347())return;
 const z=st347();if(z.t0==null||z.mt===t347())return;
 try{sync347(z);}catch(e){console.error(e);}
}
function month347(){
 if(!on347())return;
 const z=st347(),T=t347();
 if(z.mt===T)return;
 z.mt=T;
 if(z.t0==null){
  // Мягкий вход: снимок кругов и занятий; событий задним числом нет.
  z.t0=T;z.ws=workKeys347()||[];z.occ={};
  for(const rec of Object.values(s.social48?.scopes||{}))for(const id of rec.roster||[]){const p=living(id);if(p)z.occ[id]=String(p.occupation||'');}
  return;
 }
 const ws=workKeys347();
 if(ws){for(const key of z.ws||[])if(!ws.includes(key)&&s.age>=16)formerItem347(z,key);z.ws=ws;}
 for(const it of z.items||[])if(it.st==='open'&&T>it.until){it.st='expired';const names=it.kept.map(id=>living(id)?.name).filter(Boolean);if(names.length)log347(say347(T347.former.rec,{W:q347(it.title)}),say347(T347.former.recText,{L:names.join(', ')}),'Общение');}
 fade347(T);
 try{partnerCompany347(z,T);}catch(e){console.error(e);}
 try{formerMeet347(z,T);}catch(e){console.error(e);}
}

// ---------- обёртки ----------
if(B347.socialEncounter17)socialEncounter17=function(source='Местные мероприятия',manual=true,city=null,...rest){
 if(!on347()||!['Друзья друзей','Круг партнера'].includes(source))return B347.socialEncounter17.call(this,source,manual,city,...rest);
 try{return intro347(source,manual);}catch(e){console.error(e);return;}
};
if(B347.adultSocial55)adultSocial55=function(p,...rest){
 try{if(social347(p,rest))return;}catch(e){console.error(e);}
 return B347.adultSocial55.call(this,p,...rest);
};
if(B347.autonomousMonth)autonomousMonth=function(...args){
 try{pre347();}catch(e){console.error(e);}
 const out=B347.autonomousMonth.apply(this,args);
 try{month347();}catch(e){window.__err347=String(e&&e.stack||e);console.error(e);}
 return out;
};
if(B347.referralMenu)referralMenu=function(...args){
 if(!on347())return B347.referralMenu.apply(this,args);
 const old=show;let done=false;
 show=function(title,text,opts,...more){
  if(done)return old.call(this,title,text,opts,...more);done=true;
  try{
   const add=refCands347().slice(0,10).map(x=>refOpt347(x.p,x.r));
   if(add.length){
    let list=(opts||[]).filter(o=>!(o.disabled&&!o.fn));
    const tail=list.filter(o=>/^(Назад|Закрыть)/.test(String(o.label||'')));list=list.filter(o=>!tail.includes(o));
    opts=[...list,...add,...tail];
   }
  }catch(e){console.error(e);}
  return old.call(this,title,text,opts,...more);
 };
 try{return B347.referralMenu.apply(this,args);}finally{show=old;}
};
if(B347.bzCardOpts272)bzCardOpts272=function(b,opts,...rest){
 const out=B347.bzCardOpts272.call(this,b,opts,...rest);
 try{
  if(!on347()||!b||b.id!==s.enterprise152?.id||(typeof bzKind272==='function'&&bzKind272(b)==='theatre'))return out;
  const k=hireCands347(b).length;if(!k)return out;
  const i=out.findIndex(o=>o&&/^Нанять/.test(String(o.label||'')));
  const why=hireWhy347(b);
  const opt={label:say347(T347.hire.opt,{K:k}),hint:T347.hire.optHint,disabled:!!why,why,fn:()=>hireMenu347(b.id)};
  if(i>=0)out.splice(i+1,0,opt);else out.push(opt);
 }catch(e){console.error(e);}
 return out;
};
if(B347.endPair27579)endPair27579=function(P,...rest){
 const was=on347()&&P?P.id:null;
 const out=B347.endPair27579.call(this,P,...rest);
 try{if(was)split347(living(was)||P);}catch(e){console.error(e);}
 return out;
};
if(B347.finishTask)finishTask=function(t,...rest){
 // Состояние читаем только у своих видов: чтение t.state до базы сдвигает контекст шлюза (verify277b).
 const watch=!!t&&(t.kind==='conference197'||t.kind==='mentoring194'),was=watch?t.state:null;
 const out=B347.finishTask.call(this,t,...rest);
 try{
  if(watch&&on347()&&was!=='completed'&&t.state==='completed'){
   if(t.kind==='conference197')confMeet347(t);
   else if(t.kind==='mentoring194'&&t.role194==='learn')mentorMeet347(t);
  }
 }catch(e){console.error(e);}
 return out;
};
// Архив 275.27: ушедший из круга — круг для него закрыт; оставшийся на связи бывший коллега — без «закрытого круга».
if(B347.circleState27527)circleState27527=function(p,...rest){
 const r=B347.circleState27527.call(this,p,...rest);
 try{
  if(!flag347()||!p)return r;
  const open=openKeys347();
  if(p.left347&&open.has(p.left347.key)&&r.open>0){r.open--;r.closed++;}
  if(p.keep347&&r.closed>0)r.closed--;
 }catch(e){}
 return r;
};
if(B347.circleCats27527)circleCats27527=function(p,...rest){
 const out=B347.circleCats27527.call(this,p,...rest);
 try{
  if(!flag347()||!p)return out;
  const add=[];
  if(former347(p)!==null)add.push(p.gender==='f'?'Бывшие коллеги':'Бывшие коллеги');
  const I=p.via347&&living(p.via347);if(I)add.push('Компания · '+given347(I));
  const res=[...out.filter(x=>x!=='Другое'||!add.length),...add];
  return [...new Set(res)];
 }catch(e){return out;}
};
if(B347.npcCard)npcCard=function(p,...rest){
 let html=B347.npcCard.call(this,p,...rest);
 try{
  if(!flag347()||!p||!p.alive||p.id==='player'||!['Знакомый','Знакомство'].includes(p.role))return html;
  const F=T347.former,f=p.gender==='f',lab=former347(p)!==null?(f?F.label.f:F.label.m):colleagueNow347(p)?(f?F.now.f:F.now.m):null;
  if(!lab)return html;
  html=html.replace(/<div class="eyebrow">([^<]*)<\/div>/,(m,inner)=>{const parts=inner.split(' · ');parts[0]=esc(lab);return '<div class="eyebrow">'+parts.join(' · ')+'</div>';});
 }catch(e){console.error(e);}
 return html;
};
if(B347.personSections42)personSections42=function(p,...rest){
 const out=B347.personSections42.call(this,p,...rest);
 try{
  if(!flag347()||!p||p.id==='player')return out;
  const C=T347.card,rows=[];
  const I=p.via347&&s.people.find(q=>q.id===p.via347);
  if(I)rows.push(fact20(C.via,say347(C.viaText,{I:I.name,H:howText347(p,I)})));
  const w=former347(p);
  if(w!==null&&w)rows.push(fact20(C.former,say347(C.formerText,{W:q347(w)})));
  if(p.left347){const L=p.left347,o={W:q347(L.title),O:L.occ||'',C:p.city18?' — '+p.city18:''};rows.push(fact20(say347(C.left,{},{n:p.gender})/* 275.97: по полу */,say347(C.leftText[L.why]||'',o,{n:p.gender})));}
  if(p.keep347)rows.push(fact20(C.keep,C.keepText));
  if(p.side347){const X=s.people.find(q=>q.id===p.side347.ex);if(X)rows.push(fact20(C.side,say347(C.sideText,{I:X.name},{n:p.gender})));}
  const kn=(p.knows347||[]).map(id=>s.people.find(q=>q.id===id)).filter(q=>q&&q.alive).map(q=>q.name);
  if(kn.length)rows.push(fact20(C.knows,kn.join(', ')));
  if(p.staff347&&s.enterprise152?.id===p.staff347&&(s.enterprise152.staff155||[]).includes(p.id))rows.push(fact20(C.staff,s.enterprise152.title||''));
  if(rows.length)out.push(section20(C.title,rows));
 }catch(e){console.error(e);}
 return out;
};
// «Не встречались»: знакомые, которых вы ни разу не видели (партнёры знакомых и т. п.), — отдельной группой.
function unseen347(p){
 if(!p||!p.alive||p.id==='player'||kin347(p)||p.married||p.cohabit)return false;
 if(!['Знакомый','Знакомство','Партнёр близкого'].includes(p.role))return false;
 if(met347(p)||p.contactTick05!=null||p.personal27527||(p.memories||[]).length||(p.contexts48&&Object.keys(p.contexts48).length)||(p.circles19||[]).length)return false;
 return true;
}
if(B347.familyRelationGroups166)familyRelationGroups166=function(...a){
 const gs=B347.familyRelationGroups166.apply(this,a);
 try{
  if(!flag347()||!s)return gs;
  const out=[],un=[];
  for(const g of gs){
   if(g.id==='contacts'){const keep=[];for(const p of g.list)(unseen347(p)?un:keep).push(p);out.push({...g,list:keep});}
   else out.push(g);
  }
  if(un.length){const i=out.findIndex(g=>g.id==='archive27527');out.splice(i>=0?i:out.length,0,{id:'unseen347',label:T347.menu.unseen,list:un});}
  return out;
 }catch(e){console.error(e);return gs;}
};

// ---------- окно «Круги общения» ----------
function circleList347(){
 const M=T347.menu,out=[],seen=new Set(),open=openKeys347(),city=city347();
 const add=(label,list)=>{list=list.filter(p=>p&&p.alive!==false);if(list.length)out.push({label,list});};
 const sc48=s.social48?.scopes||{};
 for(const [key,rec] of Object.entries(sc48)){
  const ids=[...(rec.roster||[]),...(rec.left347||[]).map(x=>x.id)].filter((v,i,a)=>a.indexOf(v)===i),list=ids.map(id=>s.people.find(p=>p.id===id)).filter(Boolean);
  const k=rec.kind||String(key).split(':')[0];
  const label=open.has(key)?say347(M[k]||M.work,{W:rec.title}):k==='work'?say347(M.formerW,{W:rec.title}):say347(M[k]||M.study,{W:rec.title});
  add(label,open.has(key)?list:list.filter(p=>p.keep347||p.alive&&!archived347(p)));
 }
 for(const m of s.clubs19?.memberships||[]){
  if(m.status==='left')continue;const name=(typeof clubsCatalog19!=='undefined'&&clubsCatalog19[m.type]?.name)||'';
  add(say347(M.club,{W:name}),(m.roster||[]).map(r=>s.people.find(p=>p.id===r.personId)));
 }
 const nb='neighbors:'+s.country+':'+city;
 add(M.neighbors,(s.people||[]).filter(p=>(p.circles19||[]).some(c=>c.key===nb)));
 const P=partner347();
 if(P)add(say347(M.partner,{I:P.name}),net347(P).filter(met347));
 for(const F of (s.people||[]).filter(p=>p.alive&&p.role==='Друг')){const l=net347(F).filter(met347);if(l.length)add(say347(M.friend,{I:F.name}),l);}
 add(M.parents,(s.people||[]).filter(p=>p.alive&&p.role==='Родитель воспитанника'));
 return out;
}
function circleView347(i){
 const c=circleList347()[i];if(!c)return circlesMenu347();
 return show(c.label,'',[...c.list.slice(0,30).map(p=>({label:p.name,hint:(()=>{try{return socialStage17(p);}catch(e){return '';}})(),fn:()=>{personDetail(p.id);if(typeof modalParent38!=='undefined'){modalParent38={title:c.label,open:()=>circleView347(i)};try{modalBar38();}catch(e){}}}})),{label:T347.menu.back,fn:circlesMenu347}]);
}
function circlesMenu347(){
 if(!s)return;
 const M=T347.menu,list=circleList347();
 return show(M.title,M.text,[
  ...list.map((c,i)=>({label:c.label,hint:say347(M.count,{K:c.list.length}),fn:()=>circleView347(i)})),
  ...(typeof circlesMenu48==='function'&&s.age>=6?[{label:'Люди на работе и учёбе',fn:circlesMenu48}]:[]),
  {label:T347.intr.menu,fn:()=>introMenu347()},
  {label:M.close,fn:()=>closeModal()}]);
}
window.circlesMenu347=circlesMenu347;
if(B347.actionCatalog24)actionCatalog24=function(...a){
 const list=B347.actionCatalog24.apply(this,a);
 try{if(flag347()&&s&&s.age>=6)list.push({id:'circles347',group:'Люди',label:T347.menu.find,keywords:T347.menu.findKw,reason:'',fn:circlesMenu347});}catch(e){console.error(e);}
 return list;
};
if(B347.activitiesView)activitiesView=function(...a){
 const html=B347.activitiesView.apply(this,a);
 try{if(flag347()&&s&&!s.dead&&s.age>=6)return html+'<section class="activity-box"><h3>'+esc(T347.menu.title)+'</h3><button onclick="circlesMenu347()">'+esc(T347.menu.title)+'</button></section>';}catch(e){}
 return html;
};

// ---------- «Ожидают ответа»: прежние коллеги ----------
if(B347.decisionItems24)decisionItems24=function(...a){
 const list=B347.decisionItems24.apply(this,a);
 try{const add=items347();if(!Array.isArray(list)||!add.length)return list;return typeof merge27571==='function'?merge27571(list,add):[...list,...add];}catch(e){console.error(e);return list;}
};
if(B347.decisionRecord24)decisionRecord24=function(ref,...a){return ref?.kind==='col347'?{status:'offered'}:B347.decisionRecord24.call(this,ref,...a);};
if(B347.decisionActive24)decisionActive24=function(ref,...a){return ref?.kind==='col347'?items347().some(i=>i.ref.id===ref.id):B347.decisionActive24.call(this,ref,...a);};
if(B347.openDecision24)openDecision24=function(kind,id,...a){return kind==='col347'?formerMenu347(id):B347.openDecision24.call(this,kind,id,...a);};
if(B347.dismissKind59)dismissKind59=function(ref,...a){return ref?.kind==='col347'?(decisionActive24(ref)?'snooze':null):B347.dismissKind59.call(this,ref,...a);};
if(B347.topic270)topic270=function(ref,q,...a){return ref?.kind==='col347'?'col347':B347.topic270.call(this,ref,q,...a);};

// ---------- продолжение 274 ----------
if(B347.transformLife274)transformLife274=function(F,O,...rest){
 const out=B347.transformLife274.call(this,F,O,...rest);
 try{
  if(F&&F!==O){
   delete F.circ347;
   for(const p of F.people||[]){delete p.keep347;delete p.left347;delete p.side347;delete p.hireNo347;delete p.hire347;delete p.ref347;delete p.staff347;}
  }
 }catch(e){console.error(e);}
 return out;
};
