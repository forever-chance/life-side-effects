'use strict';
// 446 «Опека» (бэклог «Опека: что осталось», п. 5 CHANGES-422). Данные и тексты — custody446-data.js, окна очереди —
// custody446-win.js (до gate277b.js).
// 1. Переезд с детьми. Вы переезжаете в другой город или страну, а несовершеннолетние дети, которые живут с вами, —
//    общие со вторым родителем (жив, в той же стране, не ваш партнёр, не под стражей, живёт не там, куда вы едете).
//    Одна проверка на все пути переезда — обёртки familyWithMove270 и familyAfterMove270 (moveHome, rentHouse41,
//    acceptStay42, relocateWithFamily, finishMove16, enterDorm68, finishReturn29 и всё, что зовёт их): такие дети с
//    вами не едут, а остаются у второго родителя (страна, город и школа — как до переезда, город — второго родителя);
//    дело 275.81 становится «дети живут у второго родителя» (how 'move446', график 341 — каникулы), прежнее дело
//    хранится в s.cust446.mv[id].had. Окно «Переезд с детьми · Имя» и пункт «Ожидают ответа» на cfg446.wait месяцев:
//    «Спросить согласия» (chance436, число на кнопке = исход; да — дело возвращается к прежнему, дети едут к вам),
//    «Решить через суд» (spend231 сразу, решение через 3–6 месяцев, исход — бросок при подаче, число на кнопке = исход),
//    «Пусть дети живут у …», «Подумать». Без ответа — дети остаются у второго родителя (ничего не меняется).
//    Алименты — прежними функциями 275.81 (alimCase27581 по делу): прогноз = факт сразу после нажатия; решение суда
//    в пользу героя прогноз видит заранее (обёртка at27514 на тиках после срока ставит дело и место детей, как поставит месяц).
// 2. Зеркально: второй родитель, у которого дети живут по делу 275.81, переехал (снимок места s.cust446.loc) —
//    дети за ним сами не едут (обёртка month27581 возвращает их место), окно «Переезд детей · Имя»: «Отпустить детей»,
//    «Не давать согласия» (останутся с вами — N%), «Решить через суд»; без ответа — дети уезжают.
// 3. Новый партнёр второго родителя (agency55.partner или союз family27 — прежние механики людей мира, 347/335) —
//    отчим или мачеха вашего ребёнка: подпись kinLabel2757 («Отчим вашей дочери»), строка в карточке ребёнка
//    (where2731), запись «Отчим · Имя»; сцены ребёнка («Новый взрослый», «Как звать», «Тяжело дома»).
// Под navigator.webdriver без window.__custody446On всё выключено (тест сверяет s побайтово). Отрисовка и окна не пишут,
// случайные числа игры не тратятся (h2752; rel — под calm446). Продолжение 274 снимает s.cust446.
const B446={};
for(const k of ['familyWithMove270','familyAfterMove270','autonomousMonth','at27514','kinLabel2757','where2731','transformLife274',
 'decisionItems24','decisionRecord24','decisionActive24','openDecision24','dismissKind59','topic270','month27581'])
 B446[k]=typeof window[k]==='function'?window[k]:null;
const C446=cfg446;
const Z446={held:null,ap:0,memo:null,in:0};

// ---------- помощники ----------
function wd446(){try{return !!navigator.webdriver;}catch(e){return false;}}
function lab446(){try{return !wd446()||!!window.__custody446On;}catch(e){return false;}}
function on446(){return typeof s!=='undefined'&&!!s&&!s.dead&&!!s.clock&&lab446();}
function t446(){return s?.clock?.ticks??0;}
function fin446(x,d=0){const n=Number(x);return Number.isFinite(n)?n:d;}
function clamp446(x,a,b){return Math.max(a,Math.min(b,x));}
function h446(k){return typeof h2752==='function'?h2752('446|'+k):.5;}
function calm446(key,fn){
 const keep=Math.random;let a=Math.floor(h446('calm|'+key)*4294967296)>>>0;
 Math.random=function(){a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return((t^(t>>>14))>>>0)/4294967296;};
 try{return fn();}finally{Math.random=keep;}
}
function rd446(){return s?.cust446||null;}
function st446(){
 const z=s.cust446??={v:446,t0:t446(),init:0,loc:{},sp:{},mv:{},out:{},sc:{},last:-99};
 for(const k of ['loc','sp','mv','out','sc'])z[k]??={};
 return z;
}
function living446(id){return (s?.people||[]).find(p=>p&&p.id===id&&p.alive!==false)||null;}
function money446(v){return typeof money==='function'?money(v):String(Math.round(v));}
function g446(E,k){return {e:E?.gender,n:k?.gender};}
// Разметка: [м|ж] — герой, <м|ж> — второй родитель, {м|ж} — ребёнок; потом подстановки {P}, {K}…
function fill446(t,o={},g={}){
 return String(t??'')
  .replace(/\[([^\[\]|]*)\|([^\[\]|]*)\]/g,(_,a,b)=>s?.gender==='f'?b:a)
  .replace(/<([^<>|]*)\|([^<>|]*)>/g,(_,a,b)=>g.e==='f'?b:a)
  .replace(/\{([^{}|]*)\|([^{}|]*)\}/g,(_,a,b)=>g.n==='f'?b:a)
  .replace(/\{([A-Z])\}/g,(m,k)=>o[k]!==undefined?o[k]:m);
}
function num446(v,kids){return v&&typeof v==='object'?(kids.length>1?v.many:v.one):v;}
function pick446(v,key){return Array.isArray(v)?v[Math.floor(h446(key)*v.length)%v.length]:v;}
function names446(kids){const n=kids.map(k=>k.name);return n.length<2?(n[0]||''):n.slice(0,-1).join(', ')+T446.and+n[n.length-1];}
function cityOf446(p){
 let c=p?.city18||'';
 try{if(!c&&typeof personCity62==='function')c=personCity62(p)||'';}catch(e){}
 return c;
}
function placeText446(cc,city){const n=countries?.[cc]?.name||'';return cc&&cc!==s.country?[city,n].filter(Boolean).join(', '):(city||n);}
// Запись с классом режиссёра 277 (a — ответ, o — обычное). true — запись попала в «Историю».
function rec446(c,title,text){
 const tok='cust446'+c,head=s.log?.[0],on=typeof ctx277!=='undefined'&&Array.isArray(ctx277);
 if(on)ctx277.push(tok);
 try{log(title,text,'Семья',c==='a');}catch(e){console.error(e);}
 finally{if(on){const i=ctx277.lastIndexOf(tok);if(i>=0)ctx277.splice(i,1);}}
 return !!s.log?.length&&s.log[0]!==head;
}
function rel446(p,d,key){if(p&&d&&Object.keys(d).length)calm446('rel|'+key+'|'+p.id,()=>{try{rel(p,d);}catch(e){}});}
// Изменения отношений: ребёнок t/a/s, второй родитель pt/ps.
function fx446(k,E,e,key){
 if(!e)return;
 const d={};if(e.t)d.trust=e.t;if(e.a)d.affection=e.a;if(e.s)d.strain=e.s;
 if(k)rel446(k,d,key+'|k');
 const q={};if(e.pt)q.trust=e.pt;if(e.ps)q.strain=e.ps;
 if(E)rel446(E,q,key+'|e');
}
function jailed446(p){
 try{if(typeof jailed301==='function'&&jailed301(p))return true;}catch(e){}
 try{if(typeof custodyActive145==='function'&&custodyActive145(p))return true;}catch(e){}
 return false;
}
function own446(k){try{return typeof ownChild53==='function'&&ownChild53(k);}catch(e){return false;}}
// Второй родитель ребёнка (не вы).
function otherParent446(k){
 if(!k)return null;
 const ids=[...(k.bio27?.parents||[]),...(k.birth49?.parents||[]),k.parentId].filter(id=>id&&id!=='player');
 for(const id of ids){const E=living446(id);if(E)return E;}
 return null;
}
// Второй родитель живёт с вами или он ваш партнёр — согласие не нужно.
function homeWith446(E){
 try{if(typeof currentPartner==='function'&&currentPartner()?.id===E.id)return true;}catch(e){}
 return E.role==='Партнер'||!!E.cohabit||s.housing?.occupant===E.id;
}
function cases446(){return s?.div27581?.c||null;}
function kidsList446(ids){return (ids||[]).map(living446).filter(p=>p&&fin446(p.age,99)<18);}
function idxW446(cc){try{return typeof idxW27581==='function'?idxW27581(cc):1;}catch(e){return 1;}}
function inc446(E){try{return typeof income308==='function'?fin446(income308(E).I):0;}catch(e){return 0;}}
function courtFee446(){try{if(typeof courtFee27581==='function')return courtFee27581();}catch(e){}return Math.round(fin446(c()?.cost)*.15);}
function heroHome446(){try{return typeof heroAt278!=='function'||heroAt278().at==='home';}catch(e){return true;}}
function freq446(){try{return typeof freq277==='function'?freq277('cust446'):1;}catch(e){return 1;}}
function busyRe446(){return /(289|291|298|300|303|311|324|334|338|2781|339|342|361|363|446)$/;}
function busy446(){
 const re=busyRe446();
 return (s.pending||[]).some(q=>re.test(String(q?.type||'')))||(s.director277?.g?.held||[]).some(h=>re.test(String(h?.q?.type||'')));
}
function set341_446(c){
 try{if(typeof on341==='function'&&on341()&&typeof st341r==='function'&&st341r()?.t0!=null&&!c.v341){c.v341=1;c.sch341='hol';c.t341=t446();}}catch(e){}
}

// ---------- шансы (чистые: то же число на кнопке и в исходе) ----------
function abroad446(m){return !!m&&!!m.from&&!!m.to&&m.from.cc!==m.to.cc;}
function askP446(E,m){
 const A=C446.ask,i=E?.inner||{};
 const x=A.base+(fin446(E?.bond,50)-50)/A.bond+(fin446(i.trust,50)-50)/A.trust-fin446(i.strain)/A.strain-(abroad446(m)?A.abroad:A.city);
 return clamp446(x,A.min,A.max);
}
function lawM446(cc){try{if(typeof law27581==='function')return fin446(law27581(cc||s.country).m,.5);}catch(e){}return .5;}
function courtP446(kind,E,kids,m){
 const K=C446.court,L=lawM446(m?.from?.cc);let x=s.gender==='f'?L:1-L; // суд — в стране детей
 if(kind==='mv')x+=K.lived+(abroad446(m)?K.moveAbroad:K.moveCity);
 else x+=K.away+(abroad446(m)?K.abroad:0);
 const old=kids.filter(k=>fin446(k.age)>=10);
 if(old.length)x+=old.reduce((n,k)=>n+(fin446(k.inner?.affection,60)-60),0)/old.length/K.kids;
 try{if(jailed446(E))x=K.max;}catch(e){}
 return clamp446(x,K.min,K.max);
}
function refuseP446(E,m){
 const R=C446.refuse,i=E?.inner||{};
 return clamp446(R.base+(fin446(i.trust,50)-50)/R.trust-fin446(i.strain)/R.strain-(abroad446(m)?R.abroad:0),R.min,R.max);
}
function scP446(kind,E,kids){
 const S=C446.sc[kind],i=E?.inner||{};
 let x=S.base+(fin446(i.trust,50)-50)/S.trust-fin446(i.strain)/S.strain;
 if(kind==='take'&&kids?.length){const old=kids.filter(k=>fin446(k.age)>=10);if(old.length)x+=old.reduce((n,k)=>n+(fin446(k.inner?.affection,60)-60),0)/old.length/S.kids;}
 return clamp446(x,S.min,S.max);
}
function courtMonths446(kind,id,t){const [a,b]=C446.court.months;return a+Math.floor(h446('mo|'+kind+'|'+id+'|'+t)*(b-a+1));}

// ---------- 1. Переезд с детьми: одна проверка на все пути ----------
// Ребёнок, которого нельзя увезти без согласия второго родителя: несовершеннолетний, живёт с вами (не у второго
// родителя 275.81, не у бабушки 289), второй родитель жив, взрослый, в стране, откуда вы уезжаете, не живёт с вами,
// не под стражей и живёт не там, куда вы переехали.
function needAsk446(p,from){
 if(!p||p.alive===false||fin446(p.age,99)>=18||!own446(p))return null;
 try{if(typeof with27581==='function'&&with27581(p))return null;}catch(e){}
 try{if(typeof awayLong289==='function'&&awayLong289(p))return null;}catch(e){}
 const E=otherParent446(p);if(!E||fin446(E.age)<18)return null;
 if(E.country!==from.country||homeWith446(E)||jailed446(E))return null;
 try{if(typeof episode410==='function'&&episode410(E))return null;}catch(e){} // на контракте за границей — не «в стране»
 if(s.country===E.country&&cityOf446(E)===residenceCity())return null;
 return E;
}
if(B446.familyAfterMove270)familyAfterMove270=function(from,stay,before,...a){
 try{
  Z446.held=null;
  if(Z446.in&&on446()&&fin446(s.age)>=18&&from&&before instanceof Map&&(s.country!==from.country||residenceCity()!==from.city)){
   const m=new Map(before),held=[];
   for(const [id,b] of before){
    if(!b||b.country!==from.country||b.city&&b.city!==from.city)continue;
    const p=living446(id),E=needAsk446(p,from);if(!E)continue;
    held.push({p,E});m.delete(id);
   }
   if(held.length){before=m;Z446.held=held;}
  }
 }catch(e){console.error(e);Z446.held=null;}
 return B446.familyAfterMove270.call(this,from,stay,before,...a);
};
if(B446.familyWithMove270)familyWithMove270=function(run,...a){
 if(!on446()||typeof familyMoveDepth270!=='undefined'&&familyMoveDepth270)return B446.familyWithMove270.call(this,run,...a);
 let snap=null;const from={cc:s.country,city:residenceCity()};
 try{snap=new Map((typeof ownChildren55==='function'?ownChildren55():[]).map(p=>[p.id,{cc:p.country,city:p.city18,has:'school' in p,sc:p.school&&typeof p.school==='object'?JSON.parse(JSON.stringify(p.school)):p.school}]));}catch(e){snap=new Map();}
 const keep=Z446.held;Z446.held=null;Z446.in++;
 try{return B446.familyWithMove270.call(this,run,...a);}
 finally{Z446.in--;const held=Z446.held;Z446.held=keep;if(held&&held.length)try{hold446(held,snap,from);}catch(e){console.error(e);}}
};
function hold446(held,snap,from){
 const z=st446(),t=t446(),by=new Map();
 for(const h of held){if(!by.has(h.E.id))by.set(h.E.id,{E:h.E,kids:[]});by.get(h.E.id).kids.push(h.p);}
 const C=(s.div27581??={c:{}}).c;
 for(const {E,kids} of by.values()){
  const ec=cityOf446(E);
  for(const k of kids){
   const o=snap.get(k.id);
   if(o){if(o.has)k.school=o.sc;else delete k.school;}
   k.country=E.country;k.city18=ec||o?.city||k.city18;
  }
  const ids=kids.map(k=>k.id),c=C[E.id],had=c?JSON.parse(JSON.stringify(c)):null;
  if(c){c.st='done';c.w=E.id;c.how='move446';c.done=t;c.kids=[...new Set([...(c.kids||[]),...ids])];delete c.refused;}
  else C[E.id]={t,st:'done',w:E.id,how:'move446',kids:ids,n:0,prev:null,done:t};
  set341_446(C[E.id]);
  // Питомец ребёнка остаётся с ребёнком: у второго родителя (уход платит он).
  const pets=[];
  for(const pet of s.pets||[]){const h=pet?.alive!==false&&pet?.household183;if(!h||!ids.includes(h.owner)||h.keeper!=='player')continue;pets.push({id:pet.id,keeper:h.keeper,payer:h.payer});h.keeper=E.id;h.payer=E.id;h.country=E.country;h.city=ec||h.city;}
  z.mv[E.id]={t,until:t+C446.wait,kids:ids,pets,had,from:{cc:from.cc,city:from.city},to:{cc:s.country,city:residenceCity()},n:0};
  z.loc[E.id]={cc:E.country,city:ec};
  delete z.out[E.id];
  const o={P:E.name,K:names446(kids),C:placeText446(s.country,residenceCity()),W:from.cc!==s.country?T446.mv.wCountry:T446.mv.wCity},gg=g446(E,kids[0]);
  rec446('a',fill446(T446.mv.recHold,o,gg),fill446(num446(T446.mv.recHoldText,kids),o,gg));
  queue446({type:'cust446',k:'mv',n:E.id,t});
 }
}
function queue446(q){
 if(!Array.isArray(s.pending))return;
 if(s.pending.some(x=>x?.type==='cust446'&&x.k===q.k&&x.n===q.n))return;
 s.pending.push(q);
}
function unqueue446(k,id){
 if(Array.isArray(s.pending))s.pending=s.pending.filter(x=>!(x?.type==='cust446'&&x.k===k&&x.n===id));
 const g=s.director277?.g;if(g&&Array.isArray(g.held))g.held=g.held.filter(h=>!(h?.q?.type==='cust446'&&h.q.k===k&&h.q.n===id));
}
// Дело и место детей «как после согласия или решения суда»: возвращает функцию отката (для прогноза).
function joinState446(id,m){
 const C=(s.div27581??={c:{}}).c,cur=C[id],undo=[];
 if(cur){
  // На месте, тем же объектом: прогноз 275.81 держит ссылку на дело.
  const keep=JSON.parse(JSON.stringify(cur));undo.push(()=>{for(const k of Object.keys(cur))delete cur[k];Object.assign(cur,keep);});
  if(m.had){const n=JSON.parse(JSON.stringify(m.had));for(const f of ['owed','exOwed','paid','owed341','enf341','enfTot341','oc96'])if(cur[f]!=null)n[f]=cur[f]; /* валюта и долги — живого дела: 275.96 уже пересчитал их по курсу */for(const k of Object.keys(cur))delete cur[k];Object.assign(cur,n);}
  else cur.st='over'; // дела не было: «закрыто» (долг, если набежал, остаётся в деле)
 }
 for(const k of kidsList446(m.kids)){const a=k.country,b=k.city18;undo.push(()=>{k.country=a;k.city18=b;});k.country=s.country;k.city18=residenceCity();}
 for(const x of m.pets||[]){const pet=(s.pets||[]).find(q=>q&&q.id===x.id&&q.alive!==false),h=pet?.household183;if(!h)continue;const o={...h};undo.push(()=>{for(const k of Object.keys(h))delete h[k];Object.assign(h,o);});h.keeper=x.keeper;h.payer=x.payer;h.country=s.country;h.city=residenceCity();}
 return ()=>{for(const u of undo.reverse())u();};
}
// Дети остаются с вами (второй родитель переезжает без них): дело 275.81 «живут с вами», алименты от него.
function stayState446(id,m,d){
 const C=(s.div27581??={c:{}}).c,cur=C[id],undo=[];
 if(!cur)return ()=>{};
 const keep=JSON.parse(JSON.stringify(cur));undo.push(()=>{for(const k of Object.keys(cur))delete cur[k];Object.assign(cur,keep);});
 cur.st='done';cur.w='player';cur.how='move446';cur.done=t446();
 cur.inc0=fin446(d?.inc0);cur.cc=d?.cc||cur.cc;cur.w0=fin446(d?.w0,1)||1;
 for(const k of kidsList446(m.kids)){const a=k.country,b=k.city18;undo.push(()=>{k.country=a;k.city18=b;});k.country=s.country;k.city18=residenceCity();}
 return ()=>{for(const u of undo.reverse())u();};
}
// Ребёнок переехал в другую страну: школа новой страны, государственная, оценки ниже (как relocateWithFamily).
function schoolMove446(kids,cc0){
 for(const k of kids){
  if(cc0.get(k.id)===k.country||!k.school||typeof k.school!=='object')continue;
  k.school.country=k.country;k.school.type='public';
  if(Number.isFinite(k.school.grades))k.school.grades=Math.max(0,Math.min(100,k.school.grades-5));
 }
}
function mvLive446(id){
 const z=rd446(),m=z?.mv?.[id];if(!m||!on446())return null;
 const E=living446(id),c=cases446()?.[id];
 if(!E||!c||c.st!=='done'||c.w!==id)return null;
 const kids=kidsList446(m.kids);if(!kids.length)return null;
 return {m,E,c,kids};
}
function outLive446(id){
 const z=rd446(),m=z?.out?.[id];if(!m||!on446())return null;
 const E=living446(id),c=cases446()?.[id];
 if(!E||!c||c.st!=='done'||c.w!==id)return null;
 const kids=kidsList446(m.kids);if(!kids.length)return null;
 return {m,E,c,kids};
}
function after446(){try{save();}catch(e){}try{render();}catch(e){}}
function join446(id,how){
 const z=rd446(),m=z?.mv?.[id];if(!m)return;
 const E=living446(id),kids=kidsList446(m.kids),cc0=new Map(kids.map(k=>[k.id,k.country]));
 joinState446(id,m);delete z.mv[id];unqueue446('mv',id);
 schoolMove446(kids,cc0);
 const o={P:E?.name||'',K:names446(kids),C:placeText446(s.country,residenceCity())},gg=g446(E,kids[0]),T=T446.mv;
 if(how==='yes')rec446('a',fill446(T.recYes,o,gg),fill446(num446(T.recYesText,kids),o,gg));
 else if(how==='court')rec446('a',fill446(T.recWin,o,gg),fill446(num446(T.recWinText,kids),o,gg));
 else if(how==='back')rec446('a',fill446(T.recBack,o,gg),fill446(num446(T.recBackText,kids),o,gg));
 try{for(const k of kids)if(typeof childNote55==='function')childNote55(k,'Переезд к вам · '+residenceCity());}catch(e){}
}
function leave446(id,how){
 const z=rd446(),m=z?.mv?.[id];if(!m)return;
 const E=living446(id),kids=kidsList446(m.kids);
 delete z.mv[id];unqueue446('mv',id);
 const o={P:E?.name||'',K:names446(kids)},gg=g446(E,kids[0]),T=T446.mv;
 const [h,x]=how==='court'?[T.recLose,T.recLoseText]:how==='late'?[T.recLate,T.recLateText]:[T.recLeave,T.recLeaveText];
 rec446('a',fill446(h,o,gg),fill446(num446(x,kids),o,gg));
}
function goOut446(id,how){
 const z=rd446(),m=z?.out?.[id];if(!m)return;
 const E=living446(id),kids=kidsList446(m.kids);
 delete z.out[id];unqueue446('out',id);
 if(E){const ec=cityOf446(E);for(const k of kids){try{if(typeof awayLong289==='function'&&awayLong289(k))continue;}catch(e){}k.country=E.country;if(ec)k.city18=ec;}z.loc[id]={cc:E.country,city:ec};}
 const o={P:E?.name||'',K:names446(kids),C:placeText446(E?.country,E?cityOf446(E):'')},gg=g446(E,kids[0]),T=T446.out;
 const [h,x]=how==='court'?[T.recLose,T.recLoseText]:how==='late'?[T.recLate,T.recLateText]:how==='lost'?[T.recLost,T.recLostText]:[T.recGo,T.recGoText];
 rec446('a',fill446(h,o,gg),fill446(num446(x,kids),o,gg));
}
function stay446(id,how,d){
 const z=rd446(),m=z?.out?.[id];if(!m)return;
 const E=living446(id),kids=kidsList446(m.kids);
 const cc0=new Map(kids.map(k=>[k.id,k.country]));
 stayState446(id,m,d||{inc0:inc446(E),cc:E?.country,w0:idxW446(E?.country)});
 delete z.out[id];unqueue446('out',id);
 schoolMove446(kids,cc0);
 const o={P:E?.name||'',K:names446(kids)},gg=g446(E,kids[0]),T=T446.out;
 const [h,x]=how==='court'?[T.recWin,T.recWinText]:[T.recStay,T.recStayText];
 rec446('a',fill446(h,o,gg),fill446(num446(x,kids),o,gg));
}
function file446(kind,id){
 const L=kind==='mv'?mvLive446(id):outLive446(id);if(!L||L.m.court)return;
 const {m,E,kids}=L,fee=courtFee446(),t=t446();
 if(!(fin446(s.cash)>=fee))return;
 const p=courtP446(kind,E,kids,m),mo=courtMonths446(kind,id,t);
 if(!spend231(fee,'Суд о переезде детей'))return;
 const r=chance436('446|court|'+kind+'|'+id+'|'+t,p);
 m.court={t,due:t+mo,p,ok:r.ok,fee};
 if(kind==='out')Object.assign(m.court,{inc0:inc446(E),cc:E.country,w0:idxW446(E.country)});
 fx446(null,E,C446.fx.courtFile,'court|'+kind+'|'+id+'|'+t);
 const T=kind==='mv'?T446.mv:T446.out,when=typeof month273==='function'&&typeof monthOf273==='function'?month273(t+mo,monthOf273):String(mo);
 rec446('a',fill446(T.recCourt,{P:E.name}),fill446(T.recCourtText,{P:E.name,D:when},g446(E)));
 unqueue446(kind,id);
 after446();
}

// ---------- окна ----------
function card446(kind,rows,opts,main){
 const spec={kind:'cust446',area:'Семья',build:()=>({rows,need:[],more:[{title:T446.more,text:kind}],main,foot:opts.map(x=>x.label).filter(l=>!main.includes(l))})};
 if(typeof nextCard273!=='undefined')nextCard273=spec;
}
function pctD446(p){try{return typeof pct436==='function'?pct436(p):Math.round(p*100)+'%';}catch(e){return Math.round(p*100)+'%';}}
function whenD446(t){try{return typeof month273==='function'&&typeof monthOf273==='function'?month273(t,monthOf273):'';}catch(e){return '';}}
function mvMenu446(id){
 const L=mvLive446(id);if(!L)return;
 const {m,E,kids}=L,T=T446.mv,gg=g446(E,kids[0]),o={P:E.name,K:names446(kids),C:placeText446(s.country,residenceCity()),W:abroad446(m)?T.wCountry:T.wCity},f=x=>fill446(x,o,gg);
 const fee=courtFee446(),short=Math.max(0,fee-Math.max(0,fin446(s.cash)));
 let out=0;try{out=fin446(alimCase27581(id,cases446()[id]).out);}catch(e){out=0;} // та же функция, что спишет (с минимумом 341)
 const opts=[];
 if(!m.court){
  if(m.no)opts.push({label:f(T.ask),hint:f(T.askNo),disabled:true,why:f(T.askNo),fn:()=>{}});
  else opts.push(chanceOpt436(f(T.ask),'446|ask|'+id+'|'+m.t+'|'+fin446(m.n),askP446(E,m),ok=>askDo446(id,ok),{word:T.askWord}));
  const p=courtP446('mv',E,kids,m),mo=courtMonths446('mv',id,t446());
  const why=short>0?fill446(T.courtCash,{S:money446(short)}):'';
  opts.push({label:fill446(T.court,{S:money446(fee)}),hint:why||fill446(T.courtHint,{D:pctD446(p),M:String(mo)}),noTry351:true,disabled:!!why,why:why||undefined,fn:()=>file446('mv',id)});
 }
 opts.push({label:kids.length>1?f(T.leave):f(T.leaveOne),hint:out>=.5?fill446(T.leaveHint,{S:money446(out)}):T.leaveHintNone,fn:()=>{leave446(id,'leave');after446();}});
 opts.push({label:T.later,fn:()=>{}});
 const rows=[{label:T.rowKids,value:kids.map(k=>k.name+', '+(typeof years==='function'?years(k.age):k.age)).join(' · ')},
  {label:T.rowNow,value:fill446(T.rowNowV,{P:E.name,C:placeText446(E.country,cityOf446(E))},gg)}];
 if(m.court)rows.push({label:fill446(T.recCourt,{P:E.name}),value:whenD446(m.court.due)});
 rows.push({label:T.rowStay,value:out>=.5?fill446(T.rowStayV,{S:money446(out)}):T.leaveHintNone});
 let inQ=0;try{if(m.had&&m.had.st==='done'&&m.had.w==='player'&&typeof quoteIn27581==='function')inQ=fin446(m.had.inc0)>0?fin446(m.had.inc0)*idxW446(m.had.cc||E.country)/(fin446(m.had.w0,1)||1)*share27581(kids.length)*(fin446(typeof fxRate86==='function'?fxRate86(m.had.cc||E.country):1)||1):0;}catch(e){inQ=0;}
 rows.push({label:T.rowGo,value:inQ>=.5?fill446(T.rowGoIn,{P:E.name,S:money446(inQ)},gg):T.rowGoNone});
 const main=opts.filter(x=>!x.disabled).slice(0,2).map(x=>x.label);
 card446(fill446(T.more,o,gg),rows,opts,main);
 try{return show(f(T.title),f(num446(T.text,kids)),opts);}finally{if(typeof nextCard273!=='undefined')nextCard273=null;}
}
function askDo446(id,ok){
 const L=mvLive446(id);if(!L)return;
 const {m,E,kids}=L;
 m.n=fin446(m.n)+1;
 if(ok){join446(id,'yes');return after446();}
 m.no=1;fx446(null,E,C446.fx.askNo,'ask|'+id+'|'+m.t);
 rec446('a',fill446(T446.mv.recNo,{P:E.name}),fill446(num446(T446.mv.recNoText,kids),{P:E.name},g446(E,kids[0])));
 after446();
 return mvMenu446(id);
}
function outMenu446(id){
 const L=outLive446(id);if(!L)return;
 const {m,E,kids}=L,T=T446.out,gg=g446(E,kids[0]),o={P:E.name,K:names446(kids),C:placeText446(m.to.cc,m.to.city)},f=x=>fill446(x,o,gg);
 const fee=courtFee446(),short=Math.max(0,fee-Math.max(0,fin446(s.cash)));
 const opts=[{label:kids.length>1?f(T.go):f(T.goOne),hint:f(T.goHint),fn:()=>{goOut446(id,'go');after446();}}];
 if(!m.court){
  opts.push(chanceOpt436(T.refuse,'446|refuse|'+id+'|'+m.t,refuseP446(E,m),ok=>{if(!outLive446(id))return;if(ok)stay446(id,'refuse');else{fx446(null,E,C446.fx.refuseNo,'refuse|'+id+'|'+m.t);goOut446(id,'lost');}after446();},{word:T.refuseWord}));
  const p=courtP446('out',E,kids,m),mo=courtMonths446('out',id,t446()),why=short>0?fill446(T.courtCash,{S:money446(short)}):'';
  opts.push({label:fill446(T.court,{S:money446(fee)}),hint:why||fill446(T.courtHint,{D:pctD446(p),M:String(mo)}),noTry351:true,disabled:!!why,why:why||undefined,fn:()=>file446('out',id)});
 }
 opts.push({label:T.later,fn:()=>{}});
 let inQ=0;try{inQ=inc446(E)*(typeof share27581==='function'?share27581(kids.length):0)*(fin446(typeof fxRate86==='function'?fxRate86(E.country):1)||1);}catch(e){inQ=0;}
 const rows=[{label:T.rowKids,value:kids.map(k=>k.name+', '+(typeof years==='function'?years(k.age):k.age)).join(' · ')},{label:T.rowTo,value:o.C},
  {label:T.rowIf,value:inQ>=.5?fill446(T.rowIfV,{P:E.name,S:money446(inQ)},gg):T.rowIfNone}];
 if(m.court)rows.push({label:fill446(T.recCourt,{P:E.name}),value:whenD446(m.court.due)});
 const main=opts.filter(x=>!x.disabled).slice(0,2).map(x=>x.label);
 card446(f(T.more),rows,opts,main);
 try{return show(f(T.title),f(num446(T.text,kids)),opts);}finally{if(typeof nextCard273!=='undefined')nextCard273=null;}
}

// ---------- 2. Второй родитель переезжает ----------
function detectOut446(){
 const z=rd446(),C=cases446();if(!z||!C||fin446(s.age)<18)return;
 for(const id of Object.keys(C)){
  const c=C[id];if(c.st!=='done'||!c.w||c.w==='player'||c.w!==id)continue;
  if(z.out[id]||z.mv[id])continue;
  const E=living446(id),loc=z.loc[id];if(!E||!loc)continue;
  // Вы в другой стране, чем дети, под стражей, или второй родитель переехал в ваш город — дети едут за ним (275.81/275.83).
  if(loc.cc!==s.country||(typeof courtCustody94==='function'&&courtCustody94()))continue;
  try{if(typeof together27581==='function'&&together27581(id))continue;}catch(e){}
  const cur={cc:E.country,city:cityOf446(E)};
  if(loc.cc===cur.cc&&loc.city===cur.city)continue;
  if(cur.cc===s.country&&cur.city===residenceCity())continue;
  const kids=kidsList446(c.kids).filter(k=>{try{if(typeof awayLong289==='function'&&awayLong289(k))return false;}catch(e){}return k.country===loc.cc&&(k.city18||'')===(loc.city||'');});
  if(!kids.length)continue;
  const t=t446();
  z.out[id]={t,until:t+C446.wait,kids:kids.map(k=>k.id),from:{cc:loc.cc,city:loc.city},to:cur,n:0};
  queue446({type:'cust446',k:'out',n:id,t});
 }
}
if(B446.month27581)month27581=function(...a){
 if(!on446()||!rd446())return B446.month27581.apply(this,a);
 try{detectOut446();}catch(e){console.error(e);}
 const keep=[];
 try{for(const w of ['out','mv'])for(const id of Object.keys(rd446()[w]||{}))for(const k of kidsList446(rd446()[w][id].kids))keep.push([id,k,k.country,k.city18]);}catch(e){}
 try{return B446.month27581.apply(this,a);}
 finally{
  // Пока вы не ответили, дети за вторым родителем не едут (если дело то же и он жив).
  for(const [id,k,cc,city] of keep){const c=cases446()?.[id];if(c&&c.st==='done'&&c.w===id&&living446(id)){k.country=cc;k.city18=city;}}
 }
};

// ---------- прогноз: решение суда, которое придёт в окне прогноза ----------
if(B446.at27514)at27514=function(k,fn,...r){
 if(Z446.ap||!on446()||!rd446())return B446.at27514.call(this,k,fn,...r);
 const z=rd446(),T=t446()+fin446(k),undo=[];
 try{
  for(const id of Object.keys(z.mv||{})){const m=z.mv[id];if(m.court&&m.court.ok&&T>m.court.due&&mvLive446(id))undo.push(joinState446(id,m));}
  for(const id of Object.keys(z.out||{})){const m=z.out[id];if(m.court&&m.court.ok&&T>m.court.due&&outLive446(id))undo.push(stayState446(id,m,m.court));}
 }catch(e){console.error(e);}
 if(!undo.length)return B446.at27514.call(this,k,fn,...r);
 Z446.ap=1;
 try{return B446.at27514.call(this,k,fn,...r);}
 finally{Z446.ap=0;for(const u of undo.reverse()){try{u();}catch(e){console.error(e);}}}
};

// ---------- 3. Новый партнёр второго родителя ----------
function mate446(E){
 if(!E)return null;
 const a=E.agency55?.partner,q=a&&living446(a);if(q&&q.id!=='player')return q;
 const u=(s.family27?.unions||[]).find(u=>u&&u.status==='together'&&[u.a,u.b].includes(E.id));
 if(u){const o=living446(u.a===E.id?u.b:u.a);if(o&&o.id!=='player')return o;}
 return null;
}
// Вторые родители ваших несовершеннолетних детей (не ваш партнёр): {E, kids}.
function others446(){
 const out=new Map();
 for(const k of s?.people||[]){
  if(!k||k.alive===false||fin446(k.age,99)>=18||!own446(k))continue;
  const E=otherParent446(k);if(!E||homeWith446(E))continue;
  if(!out.has(E.id))out.set(E.id,{E,kids:[]});
  out.get(E.id).kids.push(k);
 }
 return [...out.values()];
}
function stepMemo446(){
 const key=t446()+'|'+(s?.people?.length||0)+'|'+(s?.family27?.unions?.length||0);
 if(Z446.memo&&Z446.memo.key===key&&Z446.memo.s===s)return Z446.memo.map;
 const map=new Map();
 try{for(const {E,kids} of others446()){const X=mate446(E);if(X&&!map.has(X.id))map.set(X.id,{E,kids});}}catch(e){}
 Z446.memo={key,s,map};
 return map;
}
function stepOf446(X){if(!X||!lab446()||!s)return null;return stepMemo446().get(X.id)||null;}
if(B446.kinLabel2757)kinLabel2757=function(p,...a){
 const L=B446.kinLabel2757.call(this,p,...a);
 try{
  const x=stepOf446(p);
  if(x&&!(typeof relative2757==='function'&&relative2757(p))){
   const T=T446.label[p.gender==='f'?'f':'m'];
   return x.kids.length>1?T.many:x.kids[0]?.gender==='f'?T.daughter:T.son;
  }
 }catch(e){}
 return L;
};
if(B446.where2731)where2731=function(p,...a){
 const w=B446.where2731.call(this,p,...a);
 try{
  if(!lab446()||!p||typeof with27581!=='function')return w;
  const E=with27581(p),X=E?mate446(E):null;
  if(X&&typeof w==='string')return w+fill446(T446.whereStep,{Y:T446.step[X.gender==='f'?'f':'m'],X:X.name});
 }catch(e){}
 return w;
};
function spVars446(E,X,kids){
 const gx=X?.gender==='f'?'f':'m';
 return {P:E.name,X:X.name,K:names446(kids),Y:T446.step[gx],G:T446.stepAcc[gx],H:T446.he[gx]};
}
function spMonth446(first){
 const z=st446(),t=t446();
 const seen=new Set();
 for(const {E,kids} of others446()){
  seen.add(E.id);
  const X=mate446(E),prev=z.sp[E.id];
  if(!X){if(prev)delete z.sp[E.id];continue;}
  if(prev&&prev.x===X.id)continue;
  z.sp[E.id]={x:X.id,t:first?t-999:t}; // пара до снимка — давняя: сцен «новый взрослый» о ней нет
  if(first)continue;
  const gx=X.gender==='f'?'f':'m',o=spVars446(E,X,kids),gg=g446(E,kids[0]);
  const withE=kids.some(k=>{try{return typeof with27581==='function'&&with27581(k)?.id===E.id;}catch(e){return false;}});
  rec446('a',fill446(T446.sp.rec,{Y:T446.stepCap[gx],X:X.name}),fill446(num446(withE?T446.sp.textWith:T446.sp.textAway,kids),o,gg));
 }
 for(const id of Object.keys(z.sp))if(!seen.has(id))delete z.sp[id];
}
function sceneFor446(k,E,X,sp){
 const S=C446.scene,a=fin446(k.age),n=t446()-fin446(sp.t),sc=rd446()?.sc?.[k.id]||{},f=freq446();
 const inA=r=>a>=r[0]&&a<=r[1],list=[];
 if(inA(S.meet.age)&&n>=S.meet.after&&n<=S.meet.within&&sc.meet!==sp.x)list.push('meet');
 if(inA(S.call.age)&&n>=S.call.after&&n<=S.call.within&&sc.call!==sp.x)list.push('call');
 let withE=false;try{withE=typeof with27581==='function'&&with27581(k)?.id===E.id;}catch(e){}
 if(withE&&inA(S.home.age)&&n>=S.home.after&&(sc.home==null||t446()-fin446(sc.home)>=S.home.again)&&h446('home|'+k.id+'|'+t446())<S.home.p)list.push('home');
 for(const kind of list)if(h446('sc|'+kind+'|'+k.id+'|'+t446())<S.p*f)return kind;
 return null;
}
function scMonth446(){
 const z=st446(),t=t446();
 if(busy446()||!heroHome446()||t-fin446(z.last,-99)<C446.scene.gap)return;
 for(const {E,kids} of others446()){
  const sp=z.sp[E.id],X=sp?living446(sp.x):null;
  if(!X||mate446(E)?.id!==X.id)continue;
  for(const k of kids){
   const kind=sceneFor446(k,E,X,sp);
   if(kind){queue446({type:'cust446',k:'sc',s:kind,n:k.id,pid:E.id,x:X.id,t});z.last=t;return;}
  }
 }
}

// ---------- месяц ----------
function month446(){
 if(!on446()||fin446(s.age)<18&&!s.cust446)return;
 const z=st446(),t=t446(),first=!z.init;
 z.init=1;z.mt=t;
 // Решения по сроку и суды
 for(const id of Object.keys(z.mv)){
  const m=z.mv[id];
  if(!mvLive446(id)){delete z.mv[id];unqueue446('mv',id);continue;}
  // Вернулись туда, где дети: снова живут с вами.
  const kids=kidsList446(m.kids);
  if(kids.length&&m.from&&s.country===m.from.cc&&residenceCity()===m.from.city&&kids.every(k=>k.country===s.country&&(k.city18||'')===residenceCity())){join446(id,'back');continue;}
  if(m.court){if(t>=m.court.due){if(m.court.ok)join446(id,'court');else leave446(id,'court');}continue;}
  if(t>=m.until)leave446(id,'late');
 }
 for(const id of Object.keys(z.out)){
  const m=z.out[id];
  if(!outLive446(id)){delete z.out[id];unqueue446('out',id);continue;}
  if(m.court){if(t>=m.court.due){if(m.court.ok)stay446(id,'court',m.court);else goOut446(id,'court');}continue;}
  if(t>=m.until)goOut446(id,'late');
 }
 // Место второго родителя, у которого живут дети (для «переезжает»).
 const C=cases446()||{};
 for(const id of Object.keys(C)){const c=C[id];if(c.st==='done'&&c.w===id&&!z.out[id]){const E=living446(id);if(E)z.loc[id]={cc:E.country,city:cityOf446(E)};else delete z.loc[id];}}
 for(const id of Object.keys(z.loc))if(!C[id]||C[id].w!==id)delete z.loc[id];
 if(fin446(s.age)<18)return;
 spMonth446(first);
 if(!first)scMonth446();
}
if(B446.autonomousMonth)autonomousMonth=function(...a){
 const out=B446.autonomousMonth.apply(this,a);
 try{month446();}catch(e){console.error(e);}
 return out;
};

// ---------- сцены ребёнка ----------
function scValid446(q){
 if(!on446()||q?.type!=='cust446'||q.k!=='sc')return null;
 const k=living446(q.n),E=living446(q.pid),X=living446(q.x);
 if(!k||fin446(k.age,99)>=18||!E||!X||mate446(E)?.id!==X.id||otherParent446(k)?.id!==E.id)return null;
 return {k,E,X};
}
function skip446(q){
 if(s.pending[0]===q)s.pending.shift();
 try{save();}catch(e){}
 if(s.pending.length)return resolvePending();
 if(!$('#modal').open&&typeof settleChoice==='function'){window.__gateRestore277=1;try{settleChoice();}finally{window.__gateRestore277=0;}return;}
 try{render();}catch(e){}
}
function done446(q,fn){return ()=>{if(s.pending[0]===q)s.pending.shift();try{fn?.();}catch(e){console.error(e);}after446();};}
function openWin446(q){
 if(q.k==='mv'){if(!mvLive446(q.n))return skip446(q);if(s.pending[0]===q)s.pending.shift();return mvMenu446(q.n);}
 if(q.k==='out'){if(!outLive446(q.n))return skip446(q);if(s.pending[0]===q)s.pending.shift();return outMenu446(q.n);}
 const v=scValid446(q);if(!v)return skip446(q);
 const {k,E,X}=v,S=T446.sc[q.s];if(!S)return skip446(q);
 const z=st446();(z.sc[k.id]??={})[q.s]=q.s==='home'?t446():X.id;z.last=t446();
 const gx=X.gender==='f'?'f':'m',o={N:k.name,P:E.name,X:X.name,Y:T446.step[gx],G:T446.stepAcc[gx],H:T446.he[gx],K:k.name};
 const gg=g446(E,k),f=x=>fill446(x,o,gg),key=q.s+'|'+k.id+'|'+q.t,F=C446.fx;
 const rec=t=>rec446('a',f(S.title),f(t));
 let opts=[];
 if(q.s==='meet')opts=[
  {label:S.talk,hint:S.talkHint,fn:done446(q,()=>{fx446(k,null,F.meetTalk,key+'|talk');rec(S.talkRec);})},
  {label:f(S.aside),hint:S.asideHint,fn:done446(q,()=>{fx446(k,null,F.meetAside,key+'|aside');rec(S.asideRec);})},
  chanceOpt436(f(S.call),'446|sc|'+key+'|call',scP446('call',E),ok=>done446(q,()=>{fx446(k,E,ok?F.meetCallOk:F.meetCallNo,key+'|call');rec(ok?S.callOk:S.callNo);})(),{word:S.callWord})];
 else if(q.s==='call')opts=[
  {label:S.free,hint:f(S.freeHint),fn:done446(q,()=>{fx446(k,null,F.callFree,key+'|free');rec(S.freeRec);})},
  {label:f(S.one),hint:S.oneHint,fn:done446(q,()=>{fx446(k,null,F.callOne,key+'|one');rec(S.oneRec);})},
  {label:S.name,hint:S.nameHint,fn:done446(q,()=>{fx446(k,null,F.callName,key+'|name');rec(S.nameRec);})}];
 else if(q.s==='home'){
  const c=cases446()?.[E.id],ckids=c?kidsList446(c.kids):[k],ko={...o,K:names446(ckids)};
  const far=E.country!==s.country?fill446(S.takeWhy,o,gg):'';
  const take=chanceOpt436(ckids.length>1?S.takeMany:S.take,'446|sc|'+key+'|take',scP446('take',E,ckids),ok=>done446(q,()=>{
    if(ok&&c){const m={kids:ckids.map(x=>x.id)};stayState446(E.id,m,{inc0:inc446(E),cc:E.country,w0:idxW446(E.country)});rec446('a',f(S.title),fill446(num446(S.takeOk,ckids),ko,gg));}
    else{fx446(k,E,F.homeTakeNo,key+'|take');rec(S.takeNo);}
   })(),{word:S.takeWord,why:far});
  opts=[
   {label:S.listen,hint:S.listenHint,fn:done446(q,()=>{fx446(k,null,F.homeListen,key+'|listen');rec(S.listenRec);})},
   chanceOpt436(f(S.talk),'446|sc|'+key+'|talk',scP446('talk',E),ok=>done446(q,()=>{fx446(k,E,ok?F.homeTalkOk:F.homeTalkNo,key+'|talk');rec(ok?S.talkOk:S.talkNo);})(),{word:S.talkWord}),
   take];
 }
 const main=opts.filter(x=>!x.disabled).slice(0,2).map(x=>x.label);
 const spec={kind:'cust446',area:'Семья',build:()=>({rows:[{label:T446.stepCap[gx],value:X.name},{label:k.name,value:typeof years==='function'?years(k.age):String(k.age)}],need:[],more:[{title:T446.more,text:T446.moreSc}],main,foot:opts.map(x=>x.label).filter(l=>!main.includes(l))})};
 if(typeof nextCard273!=='undefined')nextCard273=spec;
 try{return show(f(S.title),f(pick446(S.text,'txt|'+key)),opts);}finally{if(typeof nextCard273!=='undefined')nextCard273=null;}
}

// ---------- «Ожидают ответа» ----------
function items446(){
 const z=rd446();if(!z||!on446()||fin446(s.age)<18)return [];
 const out=[];
 for(const id of Object.keys(z.mv||{})){
  const L=mvLive446(id);if(!L||L.m.court)continue;
  out.push({ref:{kind:'cust446',id:'mv|'+id},q:{person:id,kind:'cust446',status:'offered'},title:fill446(T446.mv.item,{P:L.E.name}),note:T446.mv.itemNote,expires:L.m.until});
 }
 for(const id of Object.keys(z.out||{})){
  const L=outLive446(id);if(!L||L.m.court)continue;
  out.push({ref:{kind:'cust446',id:'out|'+id},q:{person:id,kind:'cust446',status:'offered'},title:fill446(T446.out.item,{P:L.E.name}),note:fill446(T446.out.itemNote,{P:L.E.name}),expires:L.m.until});
 }
 return out.filter(it=>!(typeof snoozed270==='function'&&snoozed270(it.ref,it.q)));
}
if(B446.decisionItems24)decisionItems24=function(...a){
 const list=B446.decisionItems24.apply(this,a);
 try{
  const add=items446();
  if(!Array.isArray(list)||!add.length)return list;
  const i=list.findIndex(x=>x?.ref?.kind==='thought2771');
  return i>=0?[...list.slice(0,i),...add,...list.slice(i)]:[...list,...add];
 }catch(e){console.error(e);return list;}
};
if(B446.decisionRecord24)decisionRecord24=function(ref,...a){return ref?.kind==='cust446'?{person:String(ref.id).split('|')[1],kind:'cust446',status:'offered'}:B446.decisionRecord24.call(this,ref,...a);};
if(B446.decisionActive24)decisionActive24=function(ref,...a){return ref?.kind==='cust446'?items446().some(i=>i.ref.id===ref.id):B446.decisionActive24.call(this,ref,...a);};
if(B446.openDecision24)openDecision24=function(kind,id,...a){
 if(kind!=='cust446')return B446.openDecision24.call(this,kind,id,...a);
 const [k,pid]=String(id).split('|');
 return k==='mv'?mvMenu446(pid):outMenu446(pid);
};
if(B446.dismissKind59)dismissKind59=function(ref,...a){return ref?.kind==='cust446'?(decisionActive24(ref)?'snooze':null):B446.dismissKind59.call(this,ref,...a);};
if(B446.topic270)topic270=function(ref,q,...a){return ref?.kind==='cust446'?'cust446:'+ref.id:B446.topic270.call(this,ref,q,...a);};

// ---------- починка 270 и родительный ----------
// Дети у второго родителя (275.81) и ждущие ответа 446 — не «потерянные»: 270 не переносит их к вам сам.
if(typeof familyStrayChildren270==='function'){
 const b=familyStrayChildren270;
 familyStrayChildren270=function(...a){
  const r=b.apply(this,a);
  try{
   if(!lab446()||!Array.isArray(r)||!s)return r;
   const z=rd446(),wait=new Set();
   for(const w of ['out','mv'])for(const id of Object.keys(z?.[w]||{}))for(const k of z[w][id].kids||[])wait.add(k);
   return r.filter(p=>!wait.has(p.id)&&!(typeof with27581==='function'&&with27581(p)));
  }catch(e){console.error(e);return r;}
 };
}
if(typeof kinGenitive2757==='function'){
 const b=kinGenitive2757;
 kinGenitive2757=function(label,...a){
  const m=/^(Отчим|Мачеха) (ваш\S+ \S+)$/.exec(String(label||''));
  if(m&&lab446()){const g=T446.labelGen[m[1]==='Отчим'?'m':'f'],tail=m[2];return g+' '+(T446.labelGenTail[tail]||tail);}
  return b.call(this,label,...a);
 };
}

// ---------- продолжение 274 ----------
if(B446.transformLife274)transformLife274=function(F,O,...rest){
 const out=B446.transformLife274.call(this,F,O,...rest);
 try{if(F&&F!==O)delete F.cust446;}catch(e){console.error(e);}
 return out;
};
