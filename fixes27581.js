// 275.81 «Развод: договорённости и опека» (пункт 15 бэклога 05.12, просьба владелицы #94).
// Опора — 275.79: конец пары один (endPair27579). Если у вас с бывшим партнёром есть несовершеннолетние общие дети,
// после конца пары появляется пункт «Ожидают ответа» «Дети после расставания · Имя» (3 мес.), окно-карточка 273:
// с кем живут дети (договориться — согласие второго родителя по h2752, шанс на кнопке = исход; или суд — по закону
// страны, alim27581.m, тот же h2752), алименты (доля дохода плательщика по стране и числу детей), график одной строкой,
// жильё и питомцы — как уже решено в 275.79/275.75. Без решения — остаётся как есть.
// «С кем живёт» — одна функция with27581(p): дети у второго родителя не живут с вами, даже в вашем городе
// (childLocal55, childBudget150 — еда и пособие, children54 — уход в неделе 276, childKinds55 — просьбы, переезд
// familyAfterMove270 их не берёт); карточка ребёнка говорит «живёт у мамы — Имя», у бабушки (289) — «у бабушки».
// Алименты: вы платите долю своего дохода (own27514) — строка «Алименты · Имя» в «Финансах»; получаете — долю дохода
// второго родителя на день решения (income308), с индексом зарплат 294 его страны — строка «Алименты от Имя».
// Строки, monthlyBudget и прогноз — одна функция alimCase27581 на тике расчёта; списание и зачисление — сразу после
// monthlyFinance (как подработка 298). Второй родитель платит из своего кошелька, расходы на детей у него — тоже.
// Второй родитель умер — дети переезжают к вам (запись). Снова вместе — договорённость спит.
// Старые сохранения: дел нет — всё как было. Продолжение 274 — заново. Отрисовка не пишет, случайные числа игры
// не тратятся (h2752, rel — под calm282).
const B27581={
 endPair27579:typeof endPair27579==='function'?endPair27579:null,
 lines27514:typeof lines27514==='function'?lines27514:null,
 monthlyBudget:typeof monthlyBudget==='function'?monthlyBudget:null,
 monthlyFinance:typeof monthlyFinance==='function'?monthlyFinance:null,
 autonomousMonth:typeof autonomousMonth==='function'?autonomousMonth:null,
 childLocal55:typeof childLocal55==='function'?childLocal55:null,
 childBudget150:typeof childBudget150==='function'?childBudget150:null,
 children54:typeof children54==='function'?children54:null,
 childKinds55:typeof childKinds55==='function'?childKinds55:null,
 familyAfterMove270:typeof familyAfterMove270==='function'?familyAfterMove270:null,
 familyWithMove270:typeof familyWithMove270==='function'?familyWithMove270:null,
 schedule23:typeof schedule23==='function'?schedule23:null,
 local303:typeof local303==='function'?local303:null,
 forecast27514:typeof forecast27514==='function'?forecast27514:null,
 where2731:typeof where2731==='function'?where2731:null,
 decisionItems24:typeof decisionItems24==='function'?decisionItems24:null,
 decisionRecord24:typeof decisionRecord24==='function'?decisionRecord24:null,
 decisionActive24:typeof decisionActive24==='function'?decisionActive24:null,
 openDecision24:typeof openDecision24==='function'?openDecision24:null,
 dismissKind59:typeof dismissKind59==='function'?dismissKind59:null,
 topic270:typeof topic270==='function'?topic270:null,
 transformLife274:typeof transformLife274==='function'?transformLife274:null
};
if(typeof T27579==='object'&&T27579)T27579.kids=T27581.breakupKids; // «Общие дети останутся жить с вами» — больше не обещание
function t27581(){return s?.clock?.ticks??0;}
function fin27581(v){v=Number(v);return Number.isFinite(v)?v:0;}
function h27581(key){return typeof h2752==='function'?h2752('27581|'+key):.5;}
function calm27581(fn){return typeof calm282==='function'?calm282(fn):fn();}
function fill27581(str,P,v={}){
 return String(str??'').replace(/\{([A-Z])\}/g,(m,k)=>k==='N'?(P?.name||''):k==='R'&&v.R==null?(P?.gender==='f'?'мамы':'папы'):(v[k]??''))
  .replace(/<([^|<>]*)\|([^|<>]*)>/g,(m,a,b)=>P?.gender==='f'?b:a);
}
function money27581(v){return typeof money==='function'?money(v):String(Math.round(v));}
function cases27581(){return s?.div27581?.c||null;}

// ---------- Кто где живёт ----------
function caseOf27581(p){
 const C=cases27581();if(!C||!p)return null;
 for(const id of Object.keys(C))if((C[id].kids||[]).includes(p.id))return [id,C[id]];
 return null;
}
function kidsOfCase27581(c){
 return (c?.kids||[]).map(id=>(s.people||[]).find(p=>p&&p.id===id)).filter(p=>p&&p.alive!==false&&(p.age??0)<18);
}
function together27581(id){let cur=null;try{cur=currentPartner();}catch(e){}return !!cur&&cur.id===id;}
// Второй родитель, у которого живёт ребёнок (по договорённости или решению суда); иначе null.
function with27581(p){
 if(!p||!s||p.alive===false||(p.age??0)>=18)return null;
 const x=caseOf27581(p);if(!x)return null;
 const [id,c]=x;
 const w=c.st==='done'?c.w:c.st==='open'?c.prev:null; // открытое дело после нового расставания — где жили до него
 if(!w||w==='player'||together27581(id))return null;
 const E=(s.people||[]).find(q=>q&&q.id===id&&q.alive!==false);
 return E||null;
}
// «С кем живёт» для экрана: второй родитель, бабушка (289), вы.
function livesWith27581(p){
 const E=with27581(p);if(E)return {who:E.id,p:E};
 try{if(typeof awayLong289==='function'&&awayLong289(p))return {who:'gran'};}catch(e){}
 return {who:'player'};
}
function parentWord27581(E){return E?.gender==='f'?'мамы':'папы';}

if(B27581.childLocal55)childLocal55=function(p,...a){
 if(with27581(p))return false;
 return B27581.childLocal55.call(this,p,...a);
};
if(B27581.childBudget150)childBudget150=function(...a){
 const r=B27581.childBudget150.apply(this,a);
 try{
  if(!r||!cases27581())return r;
  const city=residenceCity(),away=(s.people||[]).filter(p=>p.alive&&(p.age??0)<18&&p.country===s.country&&(!p.city18||p.city18===city)&&
   (typeof ownChild53==='function'?ownChild53(p):p.role==='Ребенок')&&with27581(p)&&!(typeof awayLong289==='function'&&awayLong289(p))&&!(typeof awayAt307==='function'&&typeof tick307==='function'&&awayAt307(p,tick307())));
  if(!away.length)return r;
  const unit=c().cost/12,cost=away.reduce((n,p)=>n+unit*(p.age<3?.21:p.age<6?.17:p.age<12?.18:.23),0);
  return {...r,count:Math.max(0,r.count-away.length),cost:r.cost-cost,benefit:r.benefit-away.length*unit*(childAllowance150[s.country]||0),adjustment:r.adjustment-cost};
 }catch(e){console.error(e);return r;}
};
if(B27581.children54)children54=function(...a){
 const r=B27581.children54.apply(this,a);
 try{if(Array.isArray(r)&&cases27581()&&r.some(with27581))return r.filter(p=>!with27581(p));}catch(e){console.error(e);}
 return r;
};
if(B27581.childKinds55)childKinds55=function(p,...a){
 const k=B27581.childKinds55.call(this,p,...a);
 try{if(with27581(p))return [];}catch(e){console.error(e);}
 return k;
};
// Переезд героя: дети, которые живут у второго родителя, остаются с ним.
if(B27581.familyAfterMove270)familyAfterMove270=function(from,stay,before,...a){
 try{
  if(before instanceof Map&&cases27581()){
   const m=new Map(before);
   for(const id of before.keys()){const p=(s.people||[]).find(q=>q&&q.id===id);if(p&&with27581(p))m.delete(id);}
   before=m;
  }
 }catch(e){console.error(e);}
 return B27581.familyAfterMove270.call(this,from,stay,before,...a);
};
// Переезд героя (за границу — finishMove16, relocateWithFamily): страна, город и школа детей, которые живут у второго
// родителя, не меняются.
if(B27581.familyWithMove270)familyWithMove270=function(run,...a){
 let keep=[];
 try{if(cases27581())keep=(s.people||[]).filter(p=>p&&with27581(p)).map(p=>[p,p.country,p.city18,'school' in p,p.school&&typeof p.school==='object'?{...p.school}:p.school]);}catch(e){console.error(e);keep=[];}
 try{return B27581.familyWithMove270.call(this,run,...a);}
 finally{for(const [p,cc,city,has,sc] of keep){p.country=cc;p.city18=city;if(has)p.school=sc;else delete p.school;}}
};
// Неделя 276: если все дети у второго родителя (children54 пуст), прежний уход life23 (7 ч на ребёнка до 7 лет в вашем
// городе, fixes27512) их тоже не считает.
if(B27581.schedule23)schedule23=function(...a){
 const q=B27581.schedule23.apply(this,a);
 try{
  if(q&&cases27581()&&!children54().length){
   const city=residenceCity(),n=(s.people||[]).filter(p=>p.alive&&p.role==='Ребенок'&&p.age<7&&p.country===s.country&&(!p.city18||p.city18===city)&&with27581(p)).length;
   if(n){const d=Math.min(7*n,Math.max(0,q.care||0));q.care=(q.care||0)-d;q.total-=d;}
  }
 }catch(e){console.error(e);}
 return q;
};
// 303: взрослый ребёнок, который жил у второго родителя, с вами не жил — «Сборы» и «Вернулся» не про него.
if(B27581.local303)local303=function(p,...a){
 try{
  if(p&&(p.age??0)>=18&&cases27581()){const x=caseOf27581(p);if(x){const w=x[1].st==='open'?x[1].prev:x[1].w;if(w&&w!=='player')return false;}}
 }catch(e){console.error(e);}
 return B27581.local303.call(this,p,...a);
};
if(B27581.where2731)where2731=function(p,...a){
 try{
  const E=with27581(p);
  if(E)return fill27581(T27581.withEx,E);
  if(typeof ownChild53==='function'&&ownChild53(p)&&(p.age??0)<18&&typeof awayLong289==='function'&&awayLong289(p))return T27581.withGran;
 }catch(e){console.error(e);}
 return B27581.where2731.call(this,p,...a);
};

// ---------- Алименты ----------
function law27581(cc=s?.country){return alim27581[cc]||alim27581.es;}
function share27581(n,cc){return n<=0?0:law27581(cc).k[Math.min(n,3)-1];}
function idxW27581(cc){
 try{if(typeof idx294==='function'){const v=Number(idx294(cc,'w'));if(Number.isFinite(v)&&v>0)return v;}}catch(e){}
 return 1;
}
// Деньги одного дела на текущем тике: in — вам от второго родителя, out — вы ему (в вашей валюте).
// Дело ещё открыто, а срок прошёл: месяц решения (тик c.t+wait) решит «как есть» после расчёта денег — со следующего
// тика прогноз считает алименты так, как решит месяц (nowWho27581, доход второго родителя на этом тике).
function pseudo27581(c,E){
 if(c.st!=='open'||!E||E.alive===false||!(t27581()>c.t+div27581Cfg.wait))return null;
 const w=nowWho27581(E,c);
 return w==='player'?{w,inc0:typeof income308==='function'?fin27581(income308(E).I):0,cc:E.country,w0:idxW27581(E.country)}:{w};
}
// Сколько может заплатить второй родитель: не больше, чем в его кошельке (в прогнозе — смоделированный кошелёк).
let fcPc27581=null;
function pcOf27581(E){
 const k=fcPc27581&&fcPc27581.get(E.id+'|'+t27581());
 return k!=null?k:fin27581(E.privateCash);
}
function alimCase27581(id,c){
 const z={in:0,out:0,n:0,share:0,E:null,due:0};
 if(!c||!s||s.age<18||together27581(id))return z;
 const E=(s.people||[]).find(q=>q&&q.id===id&&q.alive!==false);if(!E)return z;
 const d=c.st==='done'?c:pseudo27581(c,E);if(!d)return z;
 const kids=kidsOfCase27581(c);z.E=E;z.n=kids.length;z.share=share27581(kids.length);
 if(!kids.length)return z;
 if(d.w==='player'){
  const fx=fin27581(typeof fxRate86==='function'?fxRate86(d.cc||E.country):1)||1;
  z.due=Math.max(0,fin27581(d.inc0)*idxW27581(d.cc||E.country)/(fin27581(d.w0)||1)*z.share*fx);
  const fxE=fin27581(typeof fxRate86==='function'?fxRate86(E.country):1)||1; // как списывает charge27581
  z.in=Math.min(z.due,Math.max(0,pcOf27581(E))*fxE); // платит, сколько может; недоплата — долг в деле
 }else{
  let own=0;try{own=fin27581(own27514());}catch(e){own=0;}
  z.out=Math.max(0,own*z.share);
 }
 return z;
}
function alimAll27581(){
 const C=cases27581(),out=[];if(!C)return out;
 for(const id of Object.keys(C)){const z=alimCase27581(id,C[id]);if(z.in>=.5||z.out>=.5||z.due>=.5)out.push({id,c:C[id],...z});}
 return out;
}
function lines27581(L){
 try{
  if(L&&!L.minor&&cases27581()){
   for(const z of alimAll27581()){
    if(z.in>=.5)L.inc.push({id:'alim27581',pid:z.id,label:fill27581(T27581.lineIn,z.E),v:z.in,note:fill27581(T27581.lineNoteIn,z.E,{W:z.c.how==='court'?T27581.wCourt:T27581.wDeal,K:String(z.n)})});
    if(z.out>=.5)L.out.push({id:'alim27581:'+z.id,label:fill27581(T27581.lineOut,z.E),v:z.out,note:fill27581(T27581.lineNote,z.E,{P:String(Math.round(z.share*100)),K:String(z.n)})});
   }
  }
 }catch(e){console.error(e);}
 return L;
}
// Строки — туда, где их видит образ жизни 282 (как пенсия 283.1, лечение 284); входящие алименты — на детей, не на
// привычный заработок (offsetLines282).
if(typeof lifestyleBase282==='object'&&lifestyleBase282&&typeof lifestyleBase282.lines27514==='function'){
 const b=lifestyleBase282.lines27514;
 lifestyleBase282.lines27514=function(...a){return lines27581(b.apply(this,a));};
 if(typeof offsetLines282!=='undefined'&&Array.isArray(offsetLines282)&&!offsetLines282.includes('alim27581'))offsetLines282.push('alim27581');
}else if(B27581.lines27514)lines27514=function(...a){return lines27581(B27581.lines27514.apply(this,a));};
if(B27581.monthlyBudget)monthlyBudget=function(...a){
 const b=B27581.monthlyBudget.apply(this,a);
 try{
  if(b&&cases27581()&&typeof at27514==='function'){
   const v=at27514(1,()=>alimAll27581().reduce((m,z)=>({i:m.i+z.in,o:m.o+z.out}),{i:0,o:0}));
   if(v.i>=.5){b.income=fin27581(b.income)+v.i;if(Number.isFinite(b.free))b.free+=v.i;}
   if(v.o>=.5){b.cost=fin27581(b.cost)+v.o;if(Number.isFinite(b.free))b.free-=v.o;}
  }
 }catch(e){console.error(e);}
 return b;
};
// Списание и зачисление — сразу после месяца, той же функцией, что строка «Финансов».
function charge27581(){
 const C=cases27581();if(!C||!s||s.dead)return;
 const t=t27581();
 for(const z of alimAll27581()){
  const c=z.c;if(c.paid===t||c.st!=='done')continue;
  c.paid=t;
  const fx=fin27581(typeof fxRate86==='function'?fxRate86(z.E.country):1)||1;
  if(z.in>=.5){
   s.cash+=z.in;s.clock.income=fin27581(s.clock.income)+z.in;s.clock.receiptFinance=fin27581(s.clock.receiptFinance)+z.in;
   z.E.privateCash=Math.max(0,fin27581(z.E.privateCash)-z.in/fx);
  }
  if(z.due-z.in>=.5)c.exOwed=fin27581(c.exOwed)+(z.due-z.in);
  if(z.out>=.5){
   const pay=Math.min(z.out,Math.max(0,fin27581(s.cash)));
   s.cash-=pay;s.clock.spent=fin27581(s.clock.spent)+pay;
   if(Number.isFinite(s.clock.receiptFinance))s.clock.receiptFinance-=pay;
   z.E.privateCash=fin27581(z.E.privateCash)+pay/fx;
   if(z.out-pay>=.5)c.owed=fin27581(c.owed)+(z.out-pay);
  }
 }
}
if(typeof lifestyleBase282==='object'&&lifestyleBase282&&typeof lifestyleBase282.monthlyFinance==='function'){
 const b=lifestyleBase282.monthlyFinance;
 lifestyleBase282.monthlyFinance=function(...a){const out=b.apply(this,a);try{charge27581();}catch(e){console.error(e);}return out;};
}else if(B27581.monthlyFinance)monthlyFinance=function(...a){
 const out=B27581.monthlyFinance.apply(this,a);
 try{charge27581();}catch(e){console.error(e);}
 return out;
};
// Кошелёк второго родителя знает о своих алиментах: spend308 не тратит то, что уйдёт вам следующим месяцем (как доля
// партнёра partnerDue308 и дети kidsPay308).
function owes27581(p){
 const C=cases27581();if(!C||!p||!C[p.id])return 0;
 try{const z=alimCase27581(p.id,C[p.id]);return z.due>0?z.due/(fin27581(typeof fxRate86==='function'?fxRate86(p.country):1)||1):0;}catch(e){return 0;}
}
if(typeof wallet308==='function'){
 const b=wallet308;
 wallet308=function(p,cash,I,need,more=0,...a){
  let x=0;try{x=owes27581(p);}catch(e){x=0;}
  return b.call(this,p,cash,I,need,fin27581(more)+x,...a);
 };
}
// Прогноз: кошелёк второго родителя, который платит вам, — из месяца в месяц, как его пополнит месяц (adultWallet55 →
// wallet308) после алиментов. Только чтение: кошельки возвращаются.
function walletStep27581(E,pc){
 if(typeof wallet308!=='function'||E.bio27||typeof adultEligible55==='function'&&!adultEligible55(E))return pc;
 try{if(typeof householdDeal54==='function'&&householdDeal54()?.person===E.id)return pc;}catch(e){}
 const a=E.agency55||{},j=a.job,C=countries[E.country];if(!C)return pc;
 const inc=E.age>=67?(a.pension||C.wage*.3):(j?C.wage*(j.incomeRatio||.8):E.occupation&&!/поиск|не работа|учит/i.test(E.occupation)?C.wage*.8:0);
 return wallet308(E,pc,inc*(a.plan?.kind==='study'?.5:1)/12,C.cost*.65/12);
}
if(B27581.forecast27514)forecast27514=function(n=6,...a){
 const C=cases27581();
 if(!C||fcPc27581||typeof at27514!=='function')return B27581.forecast27514.call(this,n,...a);
 const T=t27581(),map=new Map();
 try{
  for(const id of Object.keys(C)){
   const E=(s.people||[]).find(q=>q&&q.id===id&&q.alive!==false);if(!E)continue;
   const c=C[id];if(c.st!=='done'&&c.st!=='open')continue;
   let pc=fin27581(E.privateCash);
   for(let k=1;k<=n;k++){
    map.set(id+'|'+(T+k),pc);
    fcPc27581=map;
    const step=at27514(k,()=>{const z=alimCase27581(id,c);const fx=fin27581(typeof fxRate86==='function'?fxRate86(E.country):1)||1;let v=Math.max(0,pc-z.in/fx);
     const keep=E.privateCash;try{v=calm27581(()=>walletStep27581(E,v));}finally{E.privateCash=keep;}return v;});
    fcPc27581=null;
    pc=fin27581(step);
   }
  }
 }catch(e){console.error(e);fcPc27581=null;}
 fcPc27581=map;
 try{return B27581.forecast27514.call(this,n,...a);}finally{fcPc27581=null;}
};

// ---------- Новое дело при конце пары ----------
function newCase27581(P){
 if(!P||!s||s.dead||s.age<18)return;
 let kids=[];try{kids=(typeof kids27579==='function'?kids27579(P):[]).filter(k=>k&&k.alive!==false&&(k.age??0)<18);}catch(e){kids=[];}
 if(!kids.length)return;
 s.div27581??={c:{}};
 const old=s.div27581.c[P.id];
 s.div27581.c[P.id]={t:t27581(),st:'open',kids:kids.map(k=>k.id),n:0,prev:old?.st==='done'?old.w:null};
 if(old?.owed)s.div27581.c[P.id].owed=old.owed;
 if(old?.exOwed)s.div27581.c[P.id].exOwed=old.exOwed;
}
if(B27581.endPair27579)endPair27579=function(P,...a){
 const pl=B27581.endPair27579.call(this,P,...a);
 try{if(pl)newCase27581(P);}catch(e){console.error(e);}
 return pl;
};

// ---------- Окно договорённостей ----------
function openCase27581(id){
 const c=cases27581()?.[id];if(!c||c.st!=='open'||!s||s.dead)return null;
 const E=(s.people||[]).find(q=>q&&q.id===id);
 if(!E||E.alive===false||together27581(id))return null;
 if(!kidsOfCase27581(c).length)return null;
 return {E,c};
}
function jailed27581(E){
 try{if(typeof jailed301==='function'&&jailed301(E))return true;}catch(e){}
 return false;
}
// Где сейчас живут дети: в вашем городе — с вами (как было до 275.81), иначе у второго родителя.
function nowWho27581(E,c){
 const city=residenceCity(),kids=kidsOfCase27581(c);
 if(E.country!==s.country&&!kids.some(k=>k.country===E.country)||jailed27581(E))return 'player';
 if(c.prev&&c.prev!=='player')return c.prev;
 return kids.some(k=>k.country===s.country&&(!k.city18||k.city18===city))?'player':E.id;
}
function agreeChance27581(E){
 const A=div27581Cfg.agree,i=E.inner||{};
 let x=A.base+((E.bond??50)-50)/A.bond+((i.trust??50)-50)/A.trust-(i.strain||0)/A.strain+(s.gender==='f'?A.mother:A.father);
 return Math.max(A.min,Math.min(A.max,x));
}
function courtChance27581(E,c){
 const K=div27581Cfg.court,L=law27581();
 try{if(typeof courtCustody94==='function'&&courtCustody94())return 0;}catch(e){}
 if(jailed27581(E))return 1;
 let x=s.gender==='f'?L.m:1-L.m;
 try{if(typeof parentalLeave54==='function'&&parentalLeave54('player'))x+=K.care;}catch(e){}
 try{if(fin27581(own27514())<1)x+=K.noIncome;}catch(e){}
 const kids=kidsOfCase27581(c).filter(k=>(k.age??0)>=10);
 if(kids.length)x+=kids.reduce((n,k)=>n+((k.inner?.affection??60)-60),0)/kids.length/K.kids;
 return Math.max(K.min,Math.min(K.max,x));
}
function courtFee27581(){return Math.round(c().cost*div27581Cfg.courtFee);}
function pct27581(x){return Math.round(x*100);}
// Сколько будет платить второй родитель (в вашей валюте) и сколько вы — по нынешнему доходу.
function quoteIn27581(E,c){
 let I=0;try{I=typeof income308==='function'?fin27581(income308(E).I):0;}catch(e){I=0;}
 const fx=fin27581(typeof fxRate86==='function'?fxRate86(E.country):1)||1;
 return I*share27581(kidsOfCase27581(c).length)*fx;
}
function quoteOut27581(c){let own=0;try{own=fin27581(own27514());}catch(e){}return own*share27581(kidsOfCase27581(c).length);}
function sched27581(E){
 const city=E.city18||'';
 return E.country!==s.country?T27581.sched.abroad:city&&city!==residenceCity()?T27581.sched.far:T27581.sched.near;
}
function petsLine27581(E){
 const L=[];
 for(const p of s.pets||[]){
  if(!p.alive||p.sep27575?.p!==E.id)continue;
  L.push(p.sep27575.who==='player'?fill27581(T27581.petMine,E,{X:p.name}):fill27581(T27581.petTheirs,E,{X:p.name}));
 }
 return L.join(', ');
}
function divMenu27581(id){
 const o=openCase27581(id);if(!o)return;
 const {E,c}=o,kids=kidsOfCase27581(c),T=T27581,fee=courtFee27581();
 const pa=agreeChance27581(E),pc=courtChance27581(E,c),inQ=quoteIn27581(E,c),outQ=quoteOut27581(c);
 let custody=false;try{custody=typeof courtCustody94==='function'&&courtCustody94();}catch(e){}
 const whyMine=custody?T.whyCustody:c.refused?fill27581(T.mineRefused,E):'';
 const whyTheirs=E.alive===false?'':E.country!==s.country?fill27581(T.whyAbroad,E):jailed27581(E)?fill27581(T.whyJail,E):'';
 const short=Math.max(0,fee-Math.max(0,fin27581(s.cash)));
 const whyCourt=short>0?fill27581(T.whyCash,E,{S:money27581(short)}):'';
 const opts=[
  {label:T.mine,hint:whyMine||fill27581(T.mineHint,E,{P:String(pct27581(pa)),S:money27581(inQ)}),disabled:!!whyMine,why:whyMine,fn:()=>askMine27581(id)},
  {label:fill27581(T.theirs,E),hint:whyTheirs||fill27581(T.theirsHint,E,{S:money27581(outQ)}),disabled:!!whyTheirs,why:whyTheirs,fn:()=>dealTheirs27581(id)},
  {label:fill27581(T.court,E,{S:money27581(fee)}),hint:whyCourt||fill27581(T.courtHint,E,{P:String(pct27581(pc))}),disabled:!!whyCourt,why:whyCourt,fn:()=>court27581(id)},
  {label:T.later,fn:()=>{}}
 ];
 if(typeof nextCard273!=='undefined')nextCard273={kind:'div27581',area:'Семья',build:()=>{
  const card={rows:[],need:[],more:[],main:[T.mine,fill27581(T.theirs,E)],foot:[fill27581(T.court,E,{S:money27581(fee)}),T.later]};
  card.rows.push({label:T.rowKids,value:kids.map(k=>k.name+', '+(typeof years==='function'?years(k.age):k.age)).join(' · ')});
  card.rows.push({label:T.rowNow,value:nowWho27581(E,c)==='player'?T.rowNowMine:fill27581(T.rowNowTheirs,E)});
  card.rows.push({label:T.rowAlim,value:inQ>=.5?fill27581(T.rowAlimMine,E,{S:money27581(inQ)}):fill27581(T.rowAlimNone,E),
   note:fill27581(T.rowAlimNote,E,{P:String(pct27581(share27581(kids.length)))})});
  card.rows.push({label:T.rowSched,value:sched27581(E)});
  const home=E.pair27579?.home;
  card.rows.push({label:T.rowHome,value:fill27581(home==='host'?T.homeHost:home==='out'?T.homeOut:T.homeApart,E)});
  const pets=petsLine27581(E);if(pets)card.rows.push({label:T.rowPets,value:pets});
  card.more.push({title:'Как это устроено',text:T.more});
  return card;
 }};
 try{return show(fill27581(T.title,E),fill27581(T.text,E),opts);}finally{if(typeof nextCard273!=='undefined')nextCard273=null;}
}
function askMine27581(id){
 const o=openCase27581(id);if(!o)return;
 const {E,c}=o,p=agreeChance27581(E);
 const ok=h27581('agree|'+id+'|'+c.t+'|'+(c.n||0))<p;
 c.n=(c.n||0)+1;
 if(ok)return finish27581(id,'player','deal');
 c.refused=1;
 log(fill27581(T27581.refTitle,E),fill27581(T27581.refText,E),'Семья');
 save();
 return divMenu27581(id);
}
function dealTheirs27581(id){const o=openCase27581(id);if(o)finish27581(id,id,'deal');}
function court27581(id){
 const o=openCase27581(id);if(!o)return;
 const {E,c}=o,fee=courtFee27581();
 if(!(fin27581(s.cash)>=fee)){if(typeof toast==='function')toast(fill27581(T27581.whyCash,E,{S:money27581(fee-Math.max(0,fin27581(s.cash)))}));return;}
 const p=courtChance27581(E,c);
 if(!spend231(fee,'Суд об опеке'))return;
 const w=h27581('court|'+id+'|'+c.t)<p?'player':id;
 finish27581(id,w,'court');
}
function react27581(k,home,court){
 const R=T27581.react,a=k.age??0;
 let x=a<4?R.small:a<10?(home?R.homeKid:R.awayKid):a<15?(home?R.homeTeen:R.awayTeen):(home?R.homeOld:R.awayOld);
 x=fill27581(x,k,{K:k.name});
 if(court&&a>=10)x+=' '+fill27581(R.court,k,{K:k.name});
 return x;
}
function finish27581(id,w,how){
 const c=cases27581()?.[id];if(!c)return;
 const E=(s.people||[]).find(q=>q&&q.id===id);if(!E)return;
 const kids=kidsOfCase27581(c),home=w==='player',T=T27581,K=div27581Cfg.react;
 c.st='done';c.w=w;c.how=how;c.done=t27581();delete c.refused;
 if(home){
  let I=0;try{I=typeof income308==='function'?fin27581(income308(E).I):0;}catch(e){I=0;}
  c.inc0=I;c.cc=E.country;c.w0=idxW27581(E.country);
  // 275.83: дети, которые жили со вторым родителем за границей, переезжают к вам — без взрослого там не остаются.
  for(const k of kids){k.country=s.country;k.city18=residenceCity();}
 }else{
  let city=E.city18||'';try{if(typeof personCity62==='function')city=personCity62(E)||city;}catch(e){}
  for(const k of kids)if(city&&k.country===E.country)k.city18=city;
 }
 const lines=[];
 calm27581(()=>{
  for(const k of kids){
   lines.push(react27581(k,home,how==='court'));
   try{if((k.age??0)>=4)rel(k,{affection:home?K.home:K.away});if(how==='court'&&(k.age??0)>=10)rel(k,{strain:K.court});}catch(e){}
   try{if(typeof childNote55==='function')childNote55(k,home?'После расставания родителей живёт с вами':'После расставания родителей живёт у '+parentWord27581(E)+' — '+E.name);}catch(e){}
  }
 });
 const z=alimCase27581(id,c);
 const head=how==='court'?(home?T.courtMine:T.courtTheirs):how==='auto'?(home?T.autoMine:T.autoTheirs):(home?T.dealMine:T.dealTheirs);
 const money1=home?(z.in>=.5?fill27581(T.recAlimIn,E,{S:money27581(z.in)}):fill27581(T.recAlimZero,E)):(z.out>=.5?fill27581(T.recAlimOut,E,{S:money27581(z.out)}):'');
 const text=[fill27581(head,E),money1,fill27581(T.recSched,E,{X:sched27581(E)}),...lines].filter(Boolean).join(' ');
 log(fill27581(how==='court'?T.recCourt:T.recDeal,E),text,'Семья',true);
 if(how==='auto')return; // ход месяца сам сохранит и отрисует
 save();
 try{if(typeof render==='function')render();}catch(e){}
}

// ---------- Месяц: решения по сроку, смерть второго родителя, кошелёк второго родителя ----------
function month27581(){
 const C=cases27581();if(!C||!s||s.dead)return;
 const t=t27581();
 for(const id of Object.keys(C)){
  const c=C[id],E=(s.people||[]).find(q=>q&&q.id===id),kids=kidsOfCase27581(c);
  if(!kids.length){if(c.st!=='over')c.st='over';continue;}
  if(c.st==='open'){
   if(!E||together27581(id)){c.st='over';continue;}
   // Второй родитель умер, пока решали: дети у вас (следующим месяцем — запись «Дети теперь с вами»).
   if(E.alive===false){c.st='done';c.w=id;c.how='deal';continue;}
   if(t>=c.t+div27581Cfg.wait)finish27581(id,nowWho27581(E,c),'auto');
   continue;
  }
  if(c.st!=='done'||c.w==='player')continue;
  if(!E||E.alive===false){
   c.w='player';c.how='dead';c.inc0=0;
   for(const k of kids){k.country=s.country;k.city18=residenceCity();} /* 275.83: и из другой страны */
   if(E)log(fill27581(T27581.deadTitle,E),fill27581(T27581.deadText,E),'Семья',true);
   continue;
  }
  if(together27581(id))continue;
  // Дети живут у второго родителя: их расходы — из его кошелька; график — встречи с вами держат близость.
  const unit=fin27581(countries[E.country]?.cost)/12;
  E.privateCash=Math.max(0,fin27581(E.privateCash)-kids.reduce((n,k)=>n+unit*(k.age<3?.21:k.age<6?.17:k.age<12?.18:.23),0));
  if(t%3===0&&E.country===s.country)calm27581(()=>{for(const k of kids){try{rel(k,{affection:div27581Cfg.visit});}catch(e){}}});
  // Второй родитель переехал в другой город своей страны — дети едут с ним.
  // 275.83: и в другую страну — дети живут с ним, а не остаются одни в прежнем городе.
  {let ec=E.city18||'';try{if(!ec&&typeof personCity62==='function')ec=personCity62(E)||'';}catch(e){}
   if(ec)for(const k of kids){if(typeof awayLong289==='function'&&awayLong289(k))continue;if(k.country!==E.country||k.city18!==ec){k.country=E.country;k.city18=ec;}}}
 }
}
if(B27581.autonomousMonth)autonomousMonth=function(...a){
 const out=B27581.autonomousMonth.apply(this,a);
 try{month27581();}catch(e){console.error(e);}
 return out;
};

// ---------- «Ожидают ответа» ----------
function items27581(){
 const C=cases27581();if(!C||!s||s.dead||s.age<18)return [];
 const out=[];
 for(const id of Object.keys(C)){
  const o=openCase27581(id);if(!o)continue;
  const it={ref:{kind:'div27581',id},q:{person:id,kind:'div27581',status:'offered'},title:fill27581(T27581.item,o.E),note:T27581.itemNote,expires:o.c.t+div27581Cfg.wait};
  if(typeof snoozed270==='function'&&snoozed270(it.ref,it.q))continue;
  out.push(it);
 }
 return out;
}
if(B27581.decisionItems24)decisionItems24=function(...a){
 const list=B27581.decisionItems24.apply(this,a);
 try{
  const add=items27581();
  if(!Array.isArray(list)||!add.length)return list;
  const i=list.findIndex(x=>x?.ref?.kind==='thought2771');
  return i>=0?[...list.slice(0,i),...add,...list.slice(i)]:[...list,...add];
 }catch(e){console.error(e);return list;}
};
if(B27581.decisionRecord24)decisionRecord24=function(ref,...a){return ref?.kind==='div27581'?{person:ref.id,kind:'div27581',status:'offered'}:B27581.decisionRecord24.call(this,ref,...a);};
if(B27581.decisionActive24)decisionActive24=function(ref,...a){return ref?.kind==='div27581'?items27581().some(i=>i.ref.id===ref.id):B27581.decisionActive24.call(this,ref,...a);};
if(B27581.openDecision24)openDecision24=function(kind,id,...a){return kind==='div27581'?divMenu27581(id):B27581.openDecision24.call(this,kind,id,...a);};
if(B27581.dismissKind59)dismissKind59=function(ref,...a){return ref?.kind==='div27581'?(decisionActive24(ref)?'snooze':null):B27581.dismissKind59.call(this,ref,...a);};
if(B27581.topic270)topic270=function(ref,q,...a){return ref?.kind==='div27581'?'div27581:'+ref.id:B27581.topic270.call(this,ref,q,...a);};

// Продолжение 274: договорённости — дела прежнего героя.
if(B27581.transformLife274)transformLife274=function(F,O,...rest){
 const out=B27581.transformLife274.call(this,F,O,...rest);
 try{if(F&&F!==O&&F.div27581)delete F.div27581;}catch(e){console.error(e);}
 return out;
};
