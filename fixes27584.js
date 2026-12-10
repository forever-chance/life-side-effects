'use strict';
// 275.84 «Отношения I: свидания и бывшие» (пункт 18 бэклога 05.12). Числа и тексты — fixes27584-data.js.
//  1. Ваш отказ — не отказ человека. «Оставить общение дружеским» в окне приглашения (romance18) ставил p.rejected:
//     карточка писала «Раньше человек выбрал остаться знакомыми», романтика закрывалась навсегда. Теперь это ваш ответ:
//     p.no27584 {t, until, n} — человек не зовёт снова cfg27584.decline мес., а вы можете позвать сами. Отказ человека
//     после знакомства из поиска («Остаться знакомыми», finishDate18) — как «останемся друзьями» 316: на 24 мес., не навсегда.
//  2. Приглашения при живом партнёре (и любые, которые очередь не берёт: engine05 queueOnce — партнёр, возраст, cooldown,
//     romance18 — город, язык) больше не пишутся в «Историю», раз окна не будет: обёртка queueOnce запоминает, что событие
//     не встало, обёртка log пропускает следующую за ним запись-приглашение (`note27584`).
//  3. Бывший зовёт на свидание (очередь romance, инициатива 'date'), только если сам согласился бы сойтись — шанс
//     `backOdds27584` не ниже cfg.back.call, доверие и напряжение в пределах, с расставания прошло полгода (`exCall27584`).
//  4. Прайд у подростка: новые знакомые — сразу подростки (socialPerson115 получает возраст 15–17 рядом с героем),
//     а не взрослые, которым потом переписывали возраст.
//  5. «Первый шаг с другой стороны» (everyday.js), «Приглашение» (clock.js) и social255 в ходе месяца зовут не первого
//     в списке: выбор по весу — близость, шанс симпатии 316, привязанность (`firstPick27584`, h2752); запись называет того,
//     кто позвал.
//  6. Встречи считаются визитом: законченная встреча meeting53, подростковая встреча, знакомство из поиска с человеком
//     из круга и встреча social49 ставят p.lastVisit = год — годовой рост напряжения «давно не виделись» (chapter.js) и
//     «Разговор о расстоянии» (engine05) их видят.
//  7. Шансы 316 доходят до подростков, тайных связей и бывших:
//     • подростковое свидание — шанс симпатии spark316 на кнопках («симпатия N%») и бросок h2752 при планировании
//       (t.rom27584, t.roll54 = 0/1 — прежняя формула итога даёт ровно этот исход); Math.random этого места не тратится;
//     • «Предложить встречаться» у подростков — askPair316 (три ответа), числа на кнопке;
//     • «Предложить тайные отношения» — pairOdds316 минус «у вас есть партнёр»: «да» / «не торопиться» / «нет»
//       (p.rom27584.side, 12 мес.);
//     • «Попробовать снова · Имя» с бывшим — `backOdds27584` по образцу pairOdds316: доверие, обиды, привязанность,
//       время после расставания, главная причина напряжения перед ним (why27547) и кто ушёл (pair27579.how), остались
//       ли друзьями, общие дети; «да» — снова пара (pair27579 уходит в p.rom27584.back.prev; следующий конец пары —
//       снова endPair27579), «давай не торопиться» (3–6 мес.) и «нет» (12 мес.). Число на кнопке = бросок h2752.
// Отрисовка ничего не пишет; случайные числа игры не тратятся.
const B27584={};
for(const k of ['queueOnce','log','resolvePending','autonomousMonth','initiativeWhy68','respondInitiative68','finishTask','finishDate18',
 'task16','planTeenDate54','teenDateMenu54','proposeTeenPair54','relationshipReasons63','teenWhy68','proposeSideRelationship63',
 'sideRelationshipReasons63','reconcile','pendingValid05','transformLife274'])B27584[k]=typeof window[k]==='function'?window[k]:null;
const C27584=cfg27584,TX27584=T27584;
let note27584=null,month27584=0,skip27584=0;
function t27584(){return s?.clock?.ticks??0;}
function h27584(k){return typeof h2752==='function'?h2752('27584|'+k):.5;}
function cl27584(x,a,b){return Math.max(a,Math.min(b,x));}
function r4_27584(x){return Math.round(x*1e4)/1e4;}
function g27584(p,t){return String(t??'').replace(/<([^|<>]*)\|([^<>]*)>/g,(_,a,b)=>p?.gender==='f'?b:a);}
function fill27584(t,v){return String(t??'').replace(/\{([A-Z])\}/g,(_,k)=>v?.[k]??'');}
function pick27584(list,key){return list?.length?list[Math.floor(h27584(key)*list.length)%list.length]:'';}
function since27584(t){return typeof sinceMonth273==='function'?sinceMonth273(t):'через '+Math.max(1,t-t27584())+' мес.';}
function partner27584(){try{return currentPartner();}catch(e){return null;}}

// ---------- 1. Ваш отказ ----------
function declined27584(p){const d=p?.no27584;return !!(d&&t27584()<d.until);}
function decline27584(p){const t=t27584();p.no27584={t,until:t+C27584.decline,n:((p.no27584&&p.no27584.n)||0)+1};}

// ---------- 3 и 7. Бывший ----------
function isEx27584(p){return !!p&&p.role==='Бывший партнер';}
function taken27584(p){
 // Только чтение: npcPartner55 заводит p.agency55 (adultState55), а окно и расчёт ничего не пишут.
 const id=p?.agency55?.partner;
 if(id&&id!=='player'&&(s.people||[]).some(q=>q&&q.id===id&&q.alive))return true;
 return !!p?.npcMarried54;
}
function endT27584(p){
 if(Number.isFinite(p?.pair27579?.t))return p.pair27579.t;
 const L=Array.isArray(p?.why27547)?p.why27547:[];
 return L.length?Math.max(...L.map(r=>r[0])):null;
}
// Главная причина напряжения за год до расставания (записи 275.47 замирают, когда человек перестаёт быть партнёром).
function cause27584(p){
 const t=endT27584(p),L=Array.isArray(p?.why27547)?p.why27547:[],sums={};
 if(t!=null)for(const r of L)if(r[0]<=t&&t-r[0]<12)sums[r[1]]=(sums[r[1]]||0)+(+r[2]||0);
 const order=typeof order27547!=='undefined'&&Array.isArray(order27547)?order27547:Object.keys(C27584.back.cause);
 let best=null,bv=0;
 for(const k of order)if((sums[k]||0)>bv+1e-9){best=k;bv=sums[k];}
 if(best)return best;
 return p?.pair27579?.how==='jealous'?'jealous':'other';
}
function months27584(p){const t=Number.isFinite(p?.pair27579?.t)?p.pair27579.t:null;return t==null?null:t27584()-t;}
function backOdds27584(p){
 const C=C27584.back,I=p?.inner||{},f=[],add=(k,v)=>{if(v)f.push([k,v]);};
 add('trust',((I.trust??50)-50)/C.trust);
 add('strain',-Math.max(0,(I.strain??0)-C.strainFrom)/C.strain);
 add('aff',((I.affection??40)-40)/C.aff);
 const m=months27584(p);
 if(m!=null){if(m<C.fresh[0])add('fresh',C.fresh[1]);else if(m>=C.heal[0]&&m<=C.heal[1])add('heal',C.heal[2]);else if(m>C.old[0])add('old',C.old[1]);}
 if(p?.pair27579?.fr==='yes')add('fr',C.fr);
 try{if(typeof kidsOf27547==='function'&&kidsOf27547(p).length)add('kids',C.kids);}catch(e){}
 add('cause',C.cause[cause27584(p)]||0);
 add('how',C.how[p?.pair27579?.how]||0);
 try{if(typeof tr316==='function')add('traits',tr316(p,'love.pair')-tr316(p,'love.slow'));}catch(e){}
 try{if(typeof cc316==='function')add('country',cc316().pair||0);}catch(e){}
 const yes=r4_27584(cl27584(C.base+f.reduce((a,[,v])=>a+v,0),C.min,C.max));
 const wait=r4_27584(cl27584(C.wait.base+((I.affection??40)-40)/C.wait.aff,C.wait.min,C.wait.max));
 return {yes,wait,f};
}
function split27584(o){const y=Math.round(o.yes*100),w=Math.round((1-o.yes)*o.wait*100);return {Y:String(y),W:String(Math.max(0,w)),X:String(Math.max(0,100-y-w))};}
function oddsLine27584(o){return fill27584(TX27584.backOdds,split27584(o));}
function factors27584(p,f){
 const pick=sign=>{const out=[];for(const [k] of f.filter(([,v])=>sign>0?v>.019:v<-.019).sort((a,b)=>sign>0?b[1]-a[1]:a[1]-b[1])){const x=TX27584.factor[k]?.[sign>0?0:1];if(x&&!out.includes(x))out.push(x);if(out.length>=2)break;}return out;};
 const pos=pick(1),neg=pick(-1),out=[];
 if(pos.length)out.push(fill27584(TX27584.helps,{L:pos.join(', ')}));
 if(neg.length)out.push(fill27584(TX27584.hurts,{L:neg.join(', ')}));
 return g27584(p,out.join(' '));
}
function backPause27584(p){const st=p?.rom27584?.back;return st&&(st.ans==='wait'||st.ans==='no')&&t27584()<st.until?st:null;}
// Причина, по которой попытку сойтись сейчас не предложить (без проверки «у вас уже есть партнёр» — её ставит окно).
function backBlock27584(p){
 if(!p?.alive||s.dead)return 'Сейчас недоступно';
 if(s.age<18||!(p.age>=18))return TX27584.why.age;
 if(p.country!==s.country||p.city18&&typeof residenceCity==='function'&&p.city18!==residenceCity())return g27584(p,fill27584(TX27584.why.far,{N:p.name}));
 if(taken27584(p))return g27584(p,fill27584(TX27584.why.taken,{N:p.name}));
 const st=backPause27584(p);
 if(st)return g27584(p,fill27584(TX27584.why[st.ans],{N:p.name,D:since27584(st.until)}));
 if((p.reunionAfter||0)>t27584())return g27584(p,fill27584(TX27584.why.no,{N:p.name,D:since27584(p.reunionAfter)}));
 return '';
}
function backWhy27584(p){return partner27584()?TX27584.why.partner:backBlock27584(p);}
// Бывший зовёт сам — только если сам согласился бы сойтись.
function exCall27584(p){
 if(!isEx27584(p))return true;
 if(backBlock27584(p))return false;
 const I=p.inner||{},C=C27584.back,m=months27584(p);
 if((I.trust??50)<C.callTrust||(I.strain??0)>C.callStrain)return false;
 if(m!=null&&m<C.callMonths)return false;
 return backOdds27584(p).yes>=C.call;
}

// ---------- 2 и 5. Кто зовёт ----------
const titles27584=new Set(['Приглашение','Приглашение на свидание','Первый шаг с другой стороны','Встреча не закончилась на кофе']);
function inviteOk27584(p){
 if(!p||!p.alive||!s||s.dead||s.age<18||!(p.age>=18))return false;
 if(partner27584())return false;
 if(declined27584(p))return false;
 if(isEx27584(p)&&!exCall27584(p))return false;
 try{if(typeof romanceEligible18==='function'&&!romanceEligible18(p))return false;}catch(e){return false;}
 return true;
}
function weight27584(p){
 const F=C27584.first,I=p.inner||{};
 let sp=.4;try{if(typeof spark316==='function')sp=spark316(p,{}).p;}catch(e){}
 return (F.floor+Math.max(0,(p.bond||0)-F.from))*sp*(1+Math.max(0,(I.affection??30)-30)/F.aff);
}
function firstPick27584(key){
 const list=(s.people||[]).filter(p=>p&&inviteOk27584(p)&&['Друг','Знакомство','Знакомый','Бывший партнер'].includes(p.role));
 if(!list.length)return null;
 const w=list.map(weight27584),sum=w.reduce((a,b)=>a+b,0);
 if(!(sum>0))return list[0];
 let x=h27584(key)*sum;
 for(let i=0;i<list.length;i++){x-=w[i];if(x<0)return list[i];}
 return list[list.length-1];
}
if(B27584.queueOnce)queueOnce=function(event,...rest){
 note27584=null;
 if(event?.type!=='romance'||!s||!Array.isArray(s.people))return B27584.queueOnce.call(this,event,...rest);
 const p=living(event.id),from=p?.name||null;
 let ok=true,to=null;
 try{
  if(month27584>0){const q=firstPick27584('first|'+t27584()+'|'+(s.pending?.length||0));if(!q)ok=false;else{to=q;event.id=q.id;}}
  else ok=inviteOk27584(p);
 }catch(e){console.error(e);}
 const out=ok?B27584.queueOnce.call(this,event,...rest):undefined;
 const added=ok&&Array.isArray(s.pending)&&s.pending.includes(event);
 if(from)note27584={from,to:added&&to&&to.name!==from?to.name:null,drop:!added,t:t27584()};
 return out;
};
if(B27584.log)log=function(title,text,...rest){
 const n=note27584;note27584=null;
 if(n&&n.t===t27584()&&titles27584.has(String(title))&&String(text??'').includes(n.from)){
  if(n.drop)return;
  if(n.to){const x=String(text);text=x.startsWith(n.from)?n.to+x.slice(n.from.length):x.split(n.from).join(n.to);}
 }
 return B27584.log.call(this,title,text,...rest);
};
if(B27584.autonomousMonth)autonomousMonth=function(...a){
 month27584++;
 try{return B27584.autonomousMonth.apply(this,a);}finally{month27584--;note27584=null;}
};

// ---------- 1. Окно приглашения: ваш ответ ----------
function withShow27584(match,edit,fn){
 const old=show;let done=false;
 show=function(title,text,opts,...r){
  if(!done&&match(String(title||''),opts||[])){done=true;try{const x=edit(String(title||''),text,opts||[]);if(x){text=x.text;opts=x.opts;}}catch(e){console.error(e);}}
  return old.call(this,title,text,opts,...r);
 };
 try{return fn();}finally{show=old;}
}
// Не придёт окно romance от того, кто сейчас звать не стал бы (ваш недавний ответ, бывший): так и для отложенного
// шлюзом 277b (heldValid277 смотрит pendingValid05), и для очереди.
function stale27584(q){
 if(q?.type!=='romance')return false;
 const p=living(q.id);
 return !!(p&&(declined27584(p)||isEx27584(p)&&!exCall27584(p)));
}
if(B27584.pendingValid05)pendingValid05=function(q,...a){
 try{if(stale27584(q))return false;}catch(e){}
 return B27584.pendingValid05.call(this,q,...a);
};
if(B27584.resolvePending)resolvePending=function(...a){
 const q=s?.pending?.[0];
 if(stale27584(q)){s.pending.shift();return resolvePending(...a);}
 if(!s||!Array.isArray(s.pending)||!s.pending.length)return B27584.resolvePending.apply(this,a);
 const LBL='Оставить общение дружеским';
 // Человека — в момент показа: окно romance, отложенное шлюзом, приходит за другим окном в том же вызове.
 return withShow27584((t,opts)=>opts.some(o=>o&&o.label===LBL),(t,text,opts)=>{
  const q1=s.pending[0],p=q1?.type==='romance'?living(q1.id):null;
  if(!p)return null;
  return {text,opts:opts.map(o=>{
   if(!o||o.label!==LBL||typeof o.fn!=='function')return o;
   const fn=o.fn;
   return {...o,hint:g27584(p,fill27584(TX27584.declineHint,{N:p.name})),fn:(...x)=>{
    const r0=!!p.rejected;
    const out=fn(...x);
    try{p.rejected=r0;decline27584(p);}catch(e){console.error(e);}
    return out;
   }};
  })};
 },()=>B27584.resolvePending.apply(this,a));
};
// Отказ человека после знакомства из поиска («Остаться знакомыми») — на 24 мес., как «останемся друзьями» 316.
if(B27584.finishDate18)finishDate18=function(t,...a){
 let p0=null;try{p0=typeof candidate18==='function'?candidate18(t?.candidateId):null;}catch(e){}
 const r0=!!p0?.rejected;
 const out=B27584.finishDate18.call(this,t,...a);
 try{
  const p=living(t?.candidateId);
  if(p&&!r0&&p.rejected&&!p.rom316?.pair){
   const tt=t27584(),m=typeof romance316Cfg==='object'?romance316Cfg.pause.pairFriends:24;
   (p.rom316??={}).pair={ans:'friends',t:tt,until:tt+m,n:0,w:0,pr:null,rej:1};
  }
 }catch(e){console.error(e);}
 return out;
};

// ---------- 3. Инициатива: бывший и ваш недавний ответ ----------
if(B27584.initiativeWhy68)initiativeWhy68=function(p,kind,...a){
 const w=B27584.initiativeWhy68.call(this,p,kind,...a);
 if(w||!['date','pair'].includes(kind)||!p)return w;
 try{
  if(partner27584()?.id===p.id)return w;
  if(declined27584(p)||isEx27584(p)&&!exCall27584(p))return 'Нет романтического основания';
 }catch(e){}
 return w;
};
if(B27584.respondInitiative68)respondInitiative68=function(...a){
 skip27584++;try{return B27584.respondInitiative68.apply(this,a);}finally{skip27584--;}
};

// ---------- 4 и 6. Прайд у подростка; встречи — визит ----------
function visit27584(p){if(p&&p.alive&&Number.isFinite(s?.year)&&!(p.lastVisit>=s.year))p.lastVisit=s.year;}
function visited27584(t){
 const k=t.kind;
 if(k==='meeting53')return [t.person53];
 if(k==='teenDate54'||k==='teenMoment68')return [t.person54];
 if(k==='romanceDate18')return [t.candidateId];
 if(k==='socialVisit49'){try{const q=social49().invitations.find(x=>x.id===t.socialInvite49);return Array.isArray(q?.attended)?q.attended:[];}catch(e){return [];}}
 return [];
}
if(B27584.finishTask)finishTask=function(t,...a){
 // state читается только у своих видов дел: у чужих чтение до прежнего finishTask может само что-то сделать (тест 277b).
 const watch=!!(t&&['meeting53','teenDate54','teenMoment68','romanceDate18','socialVisit49'].includes(t.kind)),st0=watch?t.state:null;
 let orig=null;
 if(t?.kind==='community54'&&!t.bar54&&s&&s.age<18&&typeof socialPerson115==='function'){
  const P=C27584.pride,lo=Math.max(P.min,Math.floor(s.age)-P.gap),hi=Math.min(P.max,Math.floor(s.age)+P.gap);
  orig=socialPerson115;
  socialPerson115=function(role,age,...r){return orig.call(this,role,cl27584(Math.round(Number(age)||lo),lo,hi),...r);};
 }
 let out;
 try{out=B27584.finishTask.call(this,t,...a);}finally{if(orig)socialPerson115=orig;}
 try{if(watch&&st0!=='completed'&&t.state==='completed')for(const id of visited27584(t))visit27584(living(id));}catch(e){console.error(e);}
 return out;
};

// ---------- 7. Подростки ----------
function teen27584(p){return !!p&&(s.age<18||p.age<18);}
function teenSpark27584(p){
 let inv=false;try{inv=typeof invited316==='function'&&invited316(p);}catch(e){}
 try{return typeof spark316==='function'?spark316(p,{invited:inv}).p:.5;}catch(e){return .5;}
}
if(B27584.task16)task16=function(kind){
 const t=B27584.task16.apply(this,arguments);
 try{
  const T=t&&t.kind===kind?t:s?.clock?.tasks?.at(-1);
  if(T&&(T.kind==='teenDate54'||T.kind==='teenMoment68')&&!T.rom27584){
   const p=typeof teenPerson54==='function'?teenPerson54(T.person54):null;
   if(p&&!(typeof teenExisting54==='function'&&teenExisting54(p))){
    let inv=false;try{inv=typeof invited316==='function'&&invited316(p);}catch(e){}
    const pr=teenSpark27584(p),roll=r4_27584(h27584('teen|'+p.id+'|'+t27584()+'|'+((p.teen54&&p.teen54.dates)||0)));
    T.rom27584={pr,roll,ok:roll<pr};T.roll54=roll<pr?0:1;
    if(inv)try{inv316=null;}catch(e){}
   }
  }
 }catch(e){console.error(e);}
 return t;
};
function teenFriends27584(p){try{return typeof friends316==='function'&&friends316(p);}catch(e){return false;}}
if(B27584.planTeenDate54)planTeenDate54=function(id,kind,...a){
 const p=typeof teenPerson54==='function'?teenPerson54(id):null;
 const pair=!!(p&&typeof teenExisting54==='function'&&teenExisting54(p));
 if(p&&!pair&&teenFriends27584(p))return false;
 if(!p||pair||typeof once316!=='function')return B27584.planTeenDate54.call(this,id,kind,...a);
 // Прежний Math.random (roll54) не тратится: исход ставит обёртка task16 (h2752).
 return once316([.5],()=>B27584.planTeenDate54.call(this,id,kind,...a));
};
if(B27584.teenWhy68)teenWhy68=function(p,kind,...a){
 const w=B27584.teenWhy68.call(this,p,kind,...a);
 if(w||!p||(typeof teenExisting54==='function'&&teenExisting54(p))||!teenFriends27584(p))return w;
 try{return why316(p,'pair')||w;}catch(e){return w;}
};
if(B27584.relationshipReasons63)relationshipReasons63=function(p,...a){
 const why=B27584.relationshipReasons63.call(this,p,...a);
 try{
  if(p&&p.alive&&teen27584(p)&&Array.isArray(why)&&typeof why316==='function'){const w=why316(p,'pair');if(w&&!why.includes(w))return [...why,w];}
 }catch(e){}
 return why;
};
if(B27584.proposeTeenPair54)proposeTeenPair54=function(id,...a){
 if(skip27584>0||typeof askPair316!=='function')return B27584.proposeTeenPair54.call(this,id,...a);
 const p=living(id);
 if(!p||!(typeof teenEligible54==='function'&&teenEligible54(p))||partner27584()||!p.teen54?.mutual||(p.teen54.dates||0)<2)return B27584.proposeTeenPair54.call(this,id,...a);
 // Три ответа 316; «да» — прежний путь (acceptRelationship63 → сюда же, мимо броска).
 const t0=t27584();
 let out;
 skip27584++;try{out=askPair316(id);}finally{skip27584--;}
 // «Останемся друзьями»: подростковая симпатия тоже сходит (askPair316 обнуляет только romance18).
 try{const st=p.rom316?.pair;if(st&&st.ans==='friends'&&st.t===t0&&p.teen54){p.teen54.mutual=false;p.teen54.dates=0;}}catch(e){console.error(e);}
 return out;
};
const teenDateLabels27584=['Позвать погулять','Сходить в кино','Заниматься вместе'];
function patch27584(re,labels,tail){
 try{
  const d=document.querySelector('#modal');if(!d?.open||!re.test(d.querySelector('h2')?.textContent||''))return;
  for(const b of d.querySelectorAll('.options button:not([disabled])')){
   const label=(b.firstChild?.textContent||'').trim();if(!labels.has(label))continue;
   let sm=b.querySelector('small');if(!sm){sm=document.createElement('small');b.appendChild(sm);}
   if(!sm.textContent.includes(tail))sm.textContent=(sm.textContent||'').replace(/\s+$/,'')+(sm.textContent?' · ':'')+tail;
  }
 }catch(e){}
}
if(B27584.teenDateMenu54)teenDateMenu54=function(id,...a){
 const p=typeof teenPerson54==='function'?teenPerson54(id):null;
 if(!p||s.dead||(typeof teenExisting54==='function'&&teenExisting54(p)))return B27584.teenDateMenu54.call(this,id,...a);
 const sp=teenSpark27584(p);
 const out=withShow27584(t=>/^Встречи · /.test(t),(t,text,opts)=>{
  let pair=null;
  try{if(living(p.id)&&typeof pairOdds316==='function'&&!relationshipReasons63(p).length&&!partner27584())pair=pairOdds316(p);}catch(e){}
  const fx=pair&&typeof factors316==='function'?factors316(p,pair.f):'';
  return {text:(text||'')+(fx?'\n'+fx:''),opts:opts.map(o=>o&&o.label==='Предложить встречаться'&&!o.disabled&&pair?{...o,hint:oddsLine316('pair',pair)}:o)};
 },()=>B27584.teenDateMenu54.call(this,id,...a));
 const labels=new Set([...teenDateLabels27584,...(typeof teenDates68==='object'?Object.values(teenDates68).map(c=>c[0]):[])]);
 patch27584(/^Встречи · /,labels,fill27584(TX27584.hintDate,{S:String(Math.round(sp*100))}));
 return out;
};

// ---------- 7. Тайные отношения ----------
function sideOdds27584(p){
 const o=pairOdds316(p);
 if(o.ini)return o;
 const C=typeof romance316Cfg==='object'?romance316Cfg.pair:{min:.08,max:.9};
 return {...o,yes:r4_27584(cl27584(o.yes-C27584.side.cut,C.min,C.max)),f:[...o.f,['side',-C27584.side.cut]]};
}
function sidePause27584(p){const st=p?.rom27584?.side;return st&&st.ans==='no'&&t27584()<st.until?st:null;}
if(B27584.sideRelationshipReasons63)sideRelationshipReasons63=function(p,...a){
 const why=B27584.sideRelationshipReasons63.call(this,p,...a);
 try{const st=sidePause27584(p);if(st&&Array.isArray(why)){const w=g27584(p,fill27584(TX27584.why.sideNo,{N:p.name,D:since27584(st.until)}));if(!why.includes(w))return [...why,w];}}catch(e){}
 return why;
};
function askSide27584(id,partnerId){
 const p=living(id);
 if(!p||s.dead||sideRelationshipReasons63(p).length||partner27584()?.id!==partnerId)return false;
 const o=sideOdds27584(p),st=(p.rom316??={}).pair||{},sd=(p.rom27584??={}).side||{},n=(st.n||0)+(sd.n||0),t=t27584();
 const r=h27584('side|'+p.id+'|'+t+'|'+n);
 if(r<o.yes){delete p.rom316.pair;delete p.rom27584.side;return acceptSideRelationship63(id,partnerId);}
 if(r<o.yes+(1-o.yes)*o.wait){
  const P=romance316Cfg.pause.pairWait,until=t+P[0]+Math.floor(h27584('sw|'+p.id+'|'+t)*(P[1]-P[0]+1));
  p.rom316.pair={ans:'wait',t,until,n:(st.n||0)+1,w:(st.w||0)+1,pr:o.yes};
  const q=g316(p,pick316(romance316Texts.pairWait,'swq|'+p.id+'|'+t));
  rec316('pairWait',p,q,until);save();answer316(p,q);return true;
 }
 const until=t+C27584.side.pause;
 p.rom27584.side={ans:'no',t,until,n:(sd.n||0)+1,pr:o.yes};
 const q=g27584(p,pick27584(TX27584.sideNo,'snq|'+p.id+'|'+t));
 moodHit316(mood316(C27584.mood,p.inner?.affection));
 rec27584('sideNo',p,q,until);save();answer316(p,q);return true;
}
if(B27584.proposeSideRelationship63)proposeSideRelationship63=function(id,...a){
 const p=living(id);
 if(!p||typeof pairOdds316!=='function'||sideRelationshipReasons63(p).length)return B27584.proposeSideRelationship63.call(this,id,...a);
 const partnerId=partner27584()?.id;
 return withShow27584(t=>/^Тайные отношения · /.test(t),(t,text,opts)=>{
  const o=sideOdds27584(p),fx=typeof factors316==='function'?factors316(p,o.f):'';
  const side=g27584(p,fill27584(TX27584.sideFactor,{N:p.name}))+'.';
  return {text:(text||'')+'\n'+[side,fx].filter(Boolean).join(' '),opts:opts.map(o2=>o2&&o2.label==='Начать тайные отношения'?{...o2,hint:fill27584(TX27584.sideOdds,split27584(o)),fn:()=>askSide27584(id,partnerId)}:o2)};
 },()=>B27584.proposeSideRelationship63.call(this,id,...a));
};

// ---------- 7. Попытка сойтись с бывшим ----------
function rec27584(key,p,q,until){
 const [title,text]=TX27584.rec[key];
 log(fill27584(title,{N:p.name}),fill27584(text,{N:p.name,Q:q,D:until==null?'':since27584(until)}),'Отношения',false);
}
function backQuote27584(p,ans,key){
 if(ans==='no'){
  const m=months27584(p),C=C27584.back,c=cause27584(p),W=TX27584.backNoWhy;
  const k=m!=null&&m<C.fresh[0]?'fresh':W[c]?c:null;
  if(k&&h27584('bny|'+key)<.7)return g27584(p,W[k]);
  return g27584(p,pick27584(TX27584.backNo,'bnq|'+key));
 }
 return g27584(p,pick27584(ans==='yes'?TX27584.backYes:TX27584.backWait,'bq|'+ans+'|'+key));
}
function askBack27584(id){
 const p=living(id);
 if(!p||!isEx27584(p)||backWhy27584(p))return false;
 const o=backOdds27584(p),st=(p.rom27584??={}).back||{},n=st.n||0,t=t27584(),key=p.id+'|'+t+'|'+n;
 const r=h27584('back|'+key);
 if(r<o.yes){
  const prev=p.pair27579||null;
  p.role='Партнер';p.partnerSince=s.year;p.rejected=false;p.cohabit=false;
  if(p.rom316?.pair)delete p.rom316.pair;
  p.rom27584.back={ans:'yes',t,n:n+1,pr:o.yes,prev};
  if(p.pair27579)delete p.pair27579;
  if(p.cert27580)delete p.cert27580;
  try{const R=typeof romanceState18==='function'?romanceState18():null;if(R){R.search=false;R.pool=[];}}catch(e){}
  try{rel(p,{affection:5});}catch(e){}
  try{remember(p,'решили попробовать отношения снова');}catch(e){}
  const q=backQuote27584(p,'yes',key);
  const [title,text]=TX27584.rec.yes;
  log(fill27584(title,{N:p.name}),fill27584(text,{N:p.name,Q:q}),'Отношения',true);
  save();answer316(p,q);return true;
 }
 const aff=p.inner?.affection;
 if(r<o.yes+(1-o.yes)*o.wait){
  const P=C27584.back.pause.wait,until=t+P[0]+Math.floor(h27584('bw|'+key)*(P[1]-P[0]+1));
  p.rom27584.back={ans:'wait',t,until,n:n+1,pr:o.yes};
  const q=backQuote27584(p,'wait',key);
  moodHit316(1);
  rec27584('wait',p,q,until);save();answer316(p,q);return true;
 }
 const until=t+C27584.back.pause.no;
 p.rom27584.back={ans:'no',t,until,n:n+1,pr:o.yes};
 const q=backQuote27584(p,'no',key);
 moodHit316(mood316(C27584.mood,aff));
 try{if(p.inner)p.inner.strain=Math.min(100,(p.inner.strain||0)+C27584.strainNo);}catch(e){}
 try{remember(p,'вы предложили начать заново — ответ был «нет»');}catch(e){}
 rec27584('no',p,q,until);save();answer316(p,q);return true;
}
function backMenu27584(id){
 const p=living(id);if(!p||s.dead)return;
 const why=backWhy27584(p),o=backOdds27584(p),fx=why?'':factors27584(p,o.f);
 show(fill27584(TX27584.backTitle,{N:p.name}),TX27584.backText+(fx?'\n'+fx:''),[
  {label:TX27584.backBtn,disabled:!!why,why:why||undefined,hint:why||oddsLine27584(o),fn:()=>askBack27584(id)},
  {label:TX27584.backLater,fn:()=>{}}
 ]);
}
if(B27584.reconcile)reconcile=function(id,...a){
 const p=living(id);
 if(!p||!isEx27584(p)||partner27584()||typeof answer316!=='function')return B27584.reconcile.call(this,id,...a);
 return backMenu27584(id);
};

// ---------- Продолжение 274: ответы прежнего героя новому не переходят (как rom316) ----------
if(B27584.transformLife274)transformLife274=function(F,O,...rest){
 const out=B27584.transformLife274.call(this,F,O,...rest);
 try{if(F&&F!==O)for(const p of F.people||[])if(p){if(p.no27584)delete p.no27584;if(p.rom27584)delete p.rom27584;}}catch(e){console.error(e);}
 return out;
};
