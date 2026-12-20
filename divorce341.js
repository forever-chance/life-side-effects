'use strict';
// 341 «Развод II / наследство II». Доделывает то, что 275.79, 275.81 и 275.82 сознательно отложили (план —
// docs/plans/divorce/plan-341.md):
//  1. Раздел жилья при разводе: жильё, купленное, пока вы в браке (метка p.w341 — супруг в месяц, когда жильё
//     появилось; всё, что было до 341, и наследство — не общее), делится по закону страны (div341Prop): пункт
//     «Раздел жилья · Имя» — выплатить сразу, договориться о рассрочке (h2752 = шанс), суд; без решения — суд.
//     Рассрочка — счёт bill32 с графиком (прогноз и «Долги» видят его сами), выплаченное — в кошелёк бывшего.
//  2. График встреч с детьми, которые живут у второго родителя (дела 275.81 после 341): часы в неделе 276
//     («Дети · встречи по графику»), больше часов — через «Неделя не сходится»; пропущенные встречи — обида.
//  3. Алименты II: минимум без дохода (div341Alim.min, дела после 341), аванс государства, когда второй родитель
//     недоплачивает (adv), свой долг после 341 — взыскание по графику и запрет выезда (ban); «Погасить долг»,
//     «Взыскать долг», «Пересмотреть алименты» — окно «Дети и алименты · Имя».
//  4. Налог на наследство по стране и родству (tax341) — дела о наследстве, открытые после 341.
//  5. Авторские по наследству: продолжение 274 за наследника — оставшиеся выплаты книг умершего героя (326) по доле.
// Прогноз = факт: строки «Финансов», monthlyBudget и списание — одни функции на тике расчёта. Случайные числа игры не
// тратятся (h2752; rel — под calm341). Отрисовка ничего не пишет. Старое сохранение — снимок первого месяца (t0).
// Под navigator.webdriver без window.__div341On всё выключено (тесты прежних сборок живут как раньше).
const B341={};
for(const k of ['endPair27579','alimCase27581','finish27581','autonomousMonth','monthlyBudget','schedule23','week276',
 'travelWhy52','openEstate58','claimEstate58','estateCaseMenu58','transformLife274','actionCatalog24','personDetail',
 'decisionItems24','decisionRecord24','decisionActive24','openDecision24','dismissKind59','topic270'])
 B341[k]=typeof window[k]==='function'?window[k]:null;
const C341=div341Cfg,T341=div341T;

// ---------- помощники ----------
function wd341(){try{return !!navigator.webdriver;}catch(e){return false;}}
function lab341(){try{return !wd341()||!!window.__div341On;}catch(e){return false;}}
function on341(){return typeof s!=='undefined'&&!!s&&!s.dead&&!!s.clock&&lab341();}
function t341(){return s?.clock?.ticks??0;}
function fin341(v,d=0){v=Number(v);return Number.isFinite(v)?v:d;}
function h341(k){return typeof h2752==='function'?h2752('341|'+k):.5;}
function st341(){return s.div341??={v:1};}
function st341r(){return s?.div341||null;}
function money341(v){return typeof money==='function'?money(v):String(Math.round(v));}
function pct341(x){return Math.round(fin341(x)*100);}
// Разметка: [м|ж] — герой, <м|ж> — человек P; {N} — имя P, остальные подстановки — из v.
function fill341(str,P,v={}){
 return String(str??'').replace(/\[([^\[\]|]*)\|([^\[\]|]*)\]/g,(m,a,b)=>s?.gender==='f'?b:a)
  .replace(/<([^|<>]*)\|([^|<>]*)>/g,(m,a,b)=>P?.gender==='f'?b:a)
  .replace(/\{([A-Z])\}/g,(m,k)=>k==='N'?(P?.name||''):(v[k]??''));
}
// Случайные числа прежних функций (rel) — по своему зерну на время вызова.
function calm341(key,fn){
 const keep=Math.random;let a=Math.floor(h341('calm|'+key)*4294967296)>>>0;
 Math.random=function(){a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return((t^(t>>>14))>>>0)/4294967296;};
 try{return fn();}finally{Math.random=keep;}
}
function rel341(p,d,key){if(!p||p.alive===false)return;try{calm341('rel|'+key+'|'+p.id,()=>rel(p,d));}catch(e){}}
function who341(id){return (s.people||[]).find(q=>q&&q.id===id)||null;}
function fxTo341(cc){const v=typeof fxRate86==='function'?fin341(fxRate86(cc),1):1;return v>0?v:1;}
function unit341(cc=s.country){return fin341(countries[cc]?.cost)/12;}
function lawP341(cc=s.country){return div341Prop[cc]||{sh:.5,kid:0};}
function lawA341(cc=s.country){return div341Alim[cc]||{min:0,adv:0,ban:0};}
function together341(id){let cur=null;try{cur=currentPartner();}catch(e){}return !!cur&&cur.id===id;}
function rec341(title,text,imp=false){try{log(title,text,'Семья',imp);}catch(e){console.error(e);}}
function sameCity341(E){
 if(!E||E.country!==s.country)return false;
 let ec=E.city18||'';try{if(!ec&&typeof personCity62==='function')ec=personCity62(E)||'';}catch(e){}
 return !ec||ec===residenceCity();
}

// ---------- Первый месяц: снимок ----------
function propOwned341(p){return !!p&&!p.familyRecord58&&!p.share274;}
function spouseNow341(){let P=null;try{P=currentPartner();}catch(e){}return P&&P.married&&P.alive!==false?P.id:0;}
// Жильё получает метку один раз: в первый месяц 341 — «до 341» (0), потом — супруг в месяц, когда жильё появилось.
function mark341(init){
 for(const p of s.properties||[]){if(!p||'w341' in p)continue;p.w341=init||!propOwned341(p)?0:spouseNow341();}
}
function init341(){
 const z=st341();
 if(z.t0==null){z.t0=t341();mark341(true);return true;}
 return false;
}

// ---------- 1. Раздел жилья ----------
function debtOf341(p){
 const d=p?.mortgageId43&&(s.debts||[]).find(d=>d&&d.id===p.mortgageId43);
 if(!d)return 0;
 try{return fin341(mortgageTotal43(d))*fin341(debtRatio(d),1);}catch(e){return 0;}
}
function eqOf341(p){let v=0;try{v=fin341(propertyValue(p));}catch(e){}return Math.max(0,v-debtOf341(p));}
function propsOf341(id){return (s.properties||[]).filter(p=>p&&p.w341===id);}
function newProp341(P){
 if(!on341()||!P||st341r()?.t0==null)return;
 const items=propsOf341(P.id);if(!items.length)return;
 const L=lawP341();
 for(const p of items)p.w341=0; // доля определена этим разводом
 if(!(L.sh>0))return;
 const eq=items.reduce((n,p)=>n+eqOf341(p),0),val=items.reduce((n,p)=>{try{return n+fin341(propertyValue(p));}catch(e){return n;}},0);
 const amt=Math.round(eq*L.sh);
 const z=st341();z.p??={};
 if(amt<.5){z.p[P.id]={t:t341(),st:'done',how:'none',amt:0,cc:s.country};rec341(fill341(T341.propRec,P),fill341(T341.propRecNone,P));return;}
 z.p[P.id]={t:t341(),st:'open',amt,cc:s.country,sh:L.sh,val:Math.round(val),debt:Math.round(val-eq),ids:items.map(p=>p.id),n:0};
}
// Раздел — по метке жилья (был в браке с P, когда жильё появилось), а не по браку в момент вызова: инициатива
// «… хочет обсудить развод» и «Развестись» снимают брак раньше (по проверке 341, P2-1).
// Долг по алиментам 341 и взыскание переходят в новое дело при повторном расставании (newCase27581 их не знает).
if(B341.endPair27579)endPair27579=function(P,...a){
 let keep=null,old=null;
 try{
  if(on341()&&st341r()?.t0!=null)mark341(false);
  old=s?.div27581?.c?.[P?.id]||null;
  if(old&&(old.owed341||old.enf341))keep={owed341:old.owed341,enf341:old.enf341,enfTot341:old.enfTot341};
 }catch(e){console.error(e);}
 const pl=B341.endPair27579.call(this,P,...a);
 try{
  if(pl)newProp341(P);
  const nw=s?.div27581?.c?.[P?.id];
  if(keep&&nw&&nw!==old)for(const k of Object.keys(keep))if(keep[k]!=null)nw[k]=keep[k];
 }catch(e){console.error(e);}
 return pl;
};
// «Развестись» (брак снят, пара осталась) — раздел в ближайший месяц; жильё умершего супруга — не делится.
function divorceCheck341(){
 const ids=new Set((s.properties||[]).map(p=>p?.w341).filter(Boolean));
 for(const id of ids){
  const P=who341(id);
  if(!P||P.alive===false){for(const p of s.properties||[])if(p?.w341===id)p.w341=0;continue;}
  if(!P.married)newProp341(P);
 }
}
function propOpen341(id){
 const z=st341r()?.p?.[id];if(!z||z.st!=='open'||!on341())return null;
 const E=who341(id);if(!E||E.alive===false||together341(id)&&E.married)return null; // «Развестись» — пара осталась, раздел идёт
 return {E,z};
}
function amtNow341(z){return Math.round(fin341(z.amt)*(z.cc&&z.cc!==s.country?fxTo341(z.cc):1));}
function kidsHome341(E){
 try{return (typeof kids27579==='function'?kids27579(E):[]).some(k=>k&&k.alive!==false&&(k.age??0)<18&&!(typeof with27581==='function'&&with27581(k)));}catch(e){return false;}
}
function courtAmt341(z,E){
 const L=lawP341(z.cc);let a=amtNow341(z);
 if(L.kid>0&&kidsHome341(E))a=Math.round(a*(1-L.kid));
 return a;
}
function courtFee341(){return typeof courtFee27581==='function'?fin341(courtFee27581()):Math.round(fin341(c().cost)*.04);}
function agreeProp341(E){
 const A=C341.prop.agree,i=E.inner||{};
 let x=A.base+((E.bond??50)-50)/A.bond+((i.trust??50)-50)/A.trust-(i.strain||0)/A.strain+(kidsHome341(E)?A.kids:0);
 return Math.max(A.min,Math.min(A.max,x));
}
// Счёт с графиком (как bill334): прогноз и «Долги» видят его сами; выплаченное месяц переводит бывшему.
function bill341(amount,months,E,title,kind){
 const T=t341(),amt=Math.round(amount);if(!(amt>0))return null;
 const d={id:'bill341-'+kind+'-'+(E?.id||'x')+'-'+T,type:'bill32',billKind32:'divorce341',creditor32:title,country:s.country,
  balance:amt,principal:amt,rate:0,payment:0,paid:0,missed:0,started:T,due:T,history32:[{tick:T,due:amt,paid:0,added:amt}],ex341:E?.id||null,prev341:amt};
 d.repayment35={id:'plan341-'+kind+'-'+(E?.id||'x')+'-'+T,status:'active',remaining:amt,monthly:amt/months,next:T+1,expectedEnd:T+months,missed:0,history:[]};
 d.status32='scheduled';
 (s.debts??=[]).push(d);
 return d;
}
function payEx341(E,amount){if(E&&E.alive!==false&&amount>0)E.privateCash=fin341(E.privateCash)+amount/fxTo341(E.country);}
function propDone341(id,how,text){
 const o=st341r()?.p?.[id];if(!o)return;
 o.st='done';o.how=how;o.done=t341();
 const E=who341(id);
 rec341(fill341(T341.propRec,E),text,true);
}
function propMenu341(id){
 const o=propOpen341(id);if(!o)return;
 const {E,z}=o,T=T341,P=C341.prop;
 const now=amtNow341(z),court=courtAmt341(z,E),fee=courtFee341(),pa=agreeProp341(E),cash=Math.max(0,fin341(s.cash));
 const whyPay=cash+.001<now?fill341(T.propWhyCash,E,{S:money341(now-cash)}):'';
 const whyAgree=z.refused?fill341(T.propAgreeNo,E):'';
 const kid=lawP341(z.cc).kid>0&&kidsHome341(E);
 const opts=[
  {label:fill341(T.propPay,E,{S:money341(now)}),hint:whyPay||fill341(T.propPayHint,E),disabled:!!whyPay,why:whyPay,fn:()=>propPay341(id)},
  {label:fill341(T.propAgree,E,{P:String(pct341(pa))}),hint:whyAgree||fill341(T.propAgreeHint,E,{P:String(pct341(pa)),S:money341(now/P.agreeMonths),M:String(P.agreeMonths)}),disabled:!!whyAgree,why:whyAgree,fn:()=>propAgree341(id)},
  {label:T.propCourt,hint:fill341(T.propCourtHint,E,{S:money341(court),F:money341(fee),M:String(P.courtMonths)})+(kid?' · '+T.propCourtKids:''),fn:()=>propCourt341(id,false)},
  {label:T.propLater,fn:()=>{}}
 ];
 if(typeof nextCard273!=='undefined')nextCard273={kind:'prop341',area:'Семья',build:()=>{
  const card={rows:[],need:[],more:[],main:[opts[0].label,opts[1].label],foot:[T.propCourt,T.propLater]};
  const homes=(z.ids||[]).map(i=>(s.properties||[]).find(p=>p.id===i)).filter(Boolean);
  card.rows.push({label:T.propRowHome,value:homes.length?homes.map(p=>(p.kind==='house'?'Дом':'Квартира')+' · '+p.city).join(', '):'—'});
  card.rows.push({label:T.propRowValue,value:money341(fin341(z.val)*(z.cc!==s.country?fxTo341(z.cc):1))});
  if(z.debt>=.5)card.rows.push({label:T.propRowDebt,value:money341(fin341(z.debt)*(z.cc!==s.country?fxTo341(z.cc):1))});
  card.rows.push({label:fill341(T.propRowLaw,E),value:fill341(T.propRowLawV,E,{P:String(pct341(z.sh)),S:money341(now)})});
  card.more.push({title:'Как это устроено',text:fill341(T.propMore,E)});
  return card;
 }};
 try{return show(fill341(T.propTitle,E),fill341(T.propText,E),opts);}finally{if(typeof nextCard273!=='undefined')nextCard273=null;}
}
function propPay341(id){
 const o=propOpen341(id);if(!o)return;
 const {E,z}=o,now=amtNow341(z);
 if(!(fin341(s.cash)+.001>=now)){if(typeof toast==='function')toast(fill341(T341.propWhyCash,E,{S:money341(now-Math.max(0,fin341(s.cash)))}));return;}
 if(typeof spend231==='function'?!spend231(now,'Раздел жилья'):false)return;
 payEx341(E,now);
 propDone341(id,'pay',fill341(T341.propRecPay,E,{S:money341(now)}));
 save();try{render();}catch(e){}
}
function propAgree341(id){
 const o=propOpen341(id);if(!o)return;
 const {E,z}=o,p=agreeProp341(E),M=C341.prop.agreeMonths;
 const ok=h341('prop|agree|'+id+'|'+z.t+'|'+(z.n||0))<p;
 z.n=(z.n||0)+1;
 if(!ok){
  z.refused=1;
  rec341(fill341(T341.propRefTitle,E),fill341(T341.propRefText,E));
  save();return propMenu341(id);
 }
 const now=amtNow341(z);
 bill341(now,M,E,fill341(T341.propBill,E),'agree');
 propDone341(id,'agree',fill341(T341.propRecAgree,E,{S:money341(now),M:String(M)}));
 save();try{render();}catch(e){}
}
function propCourt341(id,auto){
 const o=propOpen341(id);if(!o)return;
 const {E,z}=o,M=C341.prop.courtMonths,amt=courtAmt341(z,E),fee=courtFee341();
 // Расходы суда — не бывшему: доля бывшего в счёте — amt/(amt+fee).
 const d=bill341(amt+fee,M,E,fill341(T341.propBill,E),'court');if(d)d.share341=amt/(amt+fee);
 propDone341(id,auto?'auto':'court',fill341(T341.propRecCourt,E,{S:money341(amt),M:String(M)}));
 if(auto)return;
 save();try{render();}catch(e){}
}
// Прогноз: пока пункт ждёт, срок решит суд — рассрочка с месяца после срока (правило 275.93, как иск 334).
function propLine341(L){
 try{
  if(!L||L.minor||typeof base93==='undefined'||base93==null||!on341())return L;
  const Z=st341r()?.p;if(!Z||!Array.isArray(L.out))return L;
  const t=t341(),M=C341.prop.courtMonths;
  for(const id of Object.keys(Z)){
   const o=propOpen341(id);if(!o)continue;
   const until=o.z.t+C341.prop.wait;
   if(t>until&&t<=until+M)L.out.push({id:'prop341f',label:fill341(T341.propBill,o.E),v:(courtAmt341(o.z,o.E)+courtFee341())/M});
  }
 }catch(e){console.error(e);}
 return L;
}
if(typeof lifestyleBase282==='object'&&lifestyleBase282&&typeof lifestyleBase282.lines27514==='function'){
 const lb=lifestyleBase282.lines27514;
 lifestyleBase282.lines27514=function(...a){return propLine341(lb.apply(this,a));};
}
if(typeof depMonth294==='function'){
 const dm=depMonth294;
 depMonth294=function(L,...a){
  if(L&&Array.isArray(L.out)&&L.out.some(l=>l&&l.id==='prop341f'))L={...L,out:L.out.filter(l=>!l||l.id!=='prop341f')};
  return dm.call(this,L,...a);
 };
}
// Месяц: выплаченное по счетам — бывшему; суд по сроку.
function propMonth341(){
 for(const d of s.debts||[]){
  if(d?.billKind32!=='divorce341'||!d.ex341)continue;
  const prev=fin341(d.prev341,fin341(d.principal)),now=Math.max(0,fin341(d.balance)),paid=prev-now;
  // 275.96: выплачено — в деньгах страны счёта; payEx341 ждёт деньги страны, где вы живёте (по сверке №17, B P2-4).
  if(paid>0)payEx341(who341(d.ex341),paid*fin341(d.share341,1)*fxTo341(d.country||s.country));
  d.prev341=now;
 }
 const Z=st341r()?.p;if(!Z)return;
 for(const id of Object.keys(Z)){
  const z=Z[id];if(z.st!=='open')continue;
  const E=who341(id);
  if(E&&E.alive===false){z.st='over';z.how='dead';rec341(fill341(T341.propRec,E),fill341(T341.propRecDead,E));continue;}
  if(!E||together341(id)&&E.married){z.st='over';continue;}
  if(t341()>=z.t+C341.prop.wait)propCourt341(id,true);
 }
}

// ---------- 2. График встреч ----------
function cases341(){return s?.div27581?.c||null;}
function kidsAway341(id,c){
 if(typeof kidsOfCase27581!=='function')return [];
 return kidsOfCase27581(c).filter(k=>typeof with27581==='function'&&with27581(k)?.id===id);
}
// Дело, где дети у второго родителя и вы видитесь по графику (только у дел, где график задан).
function visitCase341(id,c){
 if(!c||c.st!=='done'||!c.w||c.w==='player'||together341(id))return null;
 const E=who341(id);if(!E||E.alive===false)return null;
 const kids=kidsAway341(id,c);if(!kids.length)return null;
 return {E,kids};
}
function effSched341(c,E){
 const k=c.sch341;if(!k)return null;
 return (k==='alt'||k==='week')&&!sameCity341(E)?'hol':k;
}
function hoursOf341(c,E){const k=effSched341(c,E);return k?fin341(C341.sched[k]?.h):0;}
function visitHours341(){
 const C=cases341();if(!C||!on341()||s.age<18)return 0;
 let h=0;
 for(const id of Object.keys(C)){const v=visitCase341(id,C[id]);if(v)h+=hoursOf341(C[id],v.E);}
 return h;
}
if(B341.schedule23)schedule23=function(...a){
 const q=B341.schedule23.apply(this,a);
 try{
  const h=q&&cases341()?visitHours341():0;
  if(h>0){q.visit341=h;if(Number.isFinite(q.total))q.total+=h;}
 }catch(e){console.error(e);}
 return q;
};
if(B341.week276)week276=function(...a){
 const w=B341.week276.apply(this,a);
 try{
  const h=w&&Array.isArray(w.lines)&&cases341()?visitHours341():0;
  if(h>0){
   const i=w.lines.findIndex(l=>l.key==='other');
   if(i>=0){const rest=fin341(w.lines[i].hours)-h;if(Math.abs(rest)<.05)w.lines.splice(i,1);else w.lines[i].hours=rest;}
   const j=w.lines.findIndex(l=>l.kind!=='commitment');
   w.lines.splice(j<0?w.lines.length:j,0,{key:'visit341',label:T341.weekLine,hours:h,kind:'commitment',lighten:T341.weekLighten,area:'family'});
  }
 }catch(e){console.error(e);}
 return w;
};
// Где герой в месяц встречи: 'away' — пропуск по своей вине (поездка, языковая программа, лагерь, под стражей),
// 'ok' — уважительно, без встречи и без штрафа (командировка, служба 333, лечение 281), '' — дома (отпуск дома — тоже).
function heroAway341(){
 try{if(typeof courtCustody94==='function'&&courtCustody94())return 'away';}catch(e){}
 try{
  if(typeof heroAt278==='function'){
   const t=t341(),h=heroAt278(t);if(!h||!h.at||h.at==='home')return '';
   if(['service','hospital'].includes(h.at))return 'ok';
   if(h.at==='trip'){
    const tr=(s.travel52?.trips||[]).find(x=>typeof heroTripAt278==='function'&&heroTripAt278(x,t));
    if(tr?.stayHome86)return '';
    if(tr?.business54)return 'ok';
   }
   return 'away';
  }
 }catch(e){}
 return '';
}
function visitsMonth341(){
 const C=cases341();if(!C||s.age<18)return;
 const t=t341();let L=null;
 for(const id of Object.keys(C)){
  const c=C[id],v=visitCase341(id,c);if(!v||!c.sch341)continue;
  const {E,kids}=v,k=effSched341(c,E),S=C341.sched[k]||{},H=fin341(S.h);
  const old=kids.filter(x=>(x.age??0)>=4);
  let miss='';
  if(H>0){
   const aw=heroAway341();
   if(aw==='ok')continue;
   if(aw)miss='away';
   else{if(!L)L=week276();if(-fin341(L.free)>H*C341.miss.share)miss='week';}
  }
  if(miss){
   c.missN341=(c.missN341||0)+1;
   for(const x of old)rel341(x,{affection:C341.miss.kid},'miss|'+t);
   rel341(E,{strain:C341.miss.ex},'miss|'+t);
   if(c.missRec341==null||t-c.missRec341>=C341.miss.rec){
    c.missRec341=t;
    rec341(fill341(T341.missTitle,E),fill341(T341.missText[miss],E));
   }
   continue;
  }
  if(S.n>0&&S.d&&(t-fin341(c.t341,fin341(c.done)))%S.n===0)for(const x of old)rel341(x,{affection:S.d},'sch|'+t);
 }
}
function setSched341(id,k){
 const c=cases341()?.[id],E=who341(id);if(!c||!E)return;
 c.sch341=k;c.t341=t341();
 rec341(fill341(T341.schedRec,E),fill341(T341.schedRecText,E,{X:T341.schedIn[k]}));
}
function chooseSched341(id,k){
 const c=cases341()?.[id],v=c&&visitCase341(id,c);if(!v)return;
 const E=v.E,H0=hoursOf341(c,E),H1=fin341(C341.sched[k]?.h),T=T341;
 const go=()=>{
  if(k==='week'&&c.sch341!=='week'){
   const p=Math.min(.95,(typeof agreeChance27581==='function'?agreeChance27581(E):.5)+C341.weekAgree);
   const ok=h341('week|'+id+'|'+t341()+'|'+(c.wN341||0))<p;c.wN341=(c.wN341||0)+1;
   if(!ok){rec341(fill341(T.schedRec,E),fill341(T.schedRecNo,E,{X:T.schedIn[c.sch341]||T.schedInOld}));return;}
  }
  setSched341(id,k);
 };
 if(H1>H0&&typeof gate276==='function'&&!gate276({label:T.weekLine+' · '+T.sched[k],hours:H1-H0,area:'family',go,back:()=>kidsMenu341(id)}))return;
 go();save();try{render();}catch(e){}
 kidsMenu341(id);
}
function fits341(h){
 try{if(typeof gateNumbers276==='function'&&typeof week276==='function')return !!gateNumbers276(week276(),{hours:h}).fits;}catch(e){}
 return true;
}
// «Нагрузка» и «Неделя не сходится»: встречи реже — «каникулы и праздники».
if(typeof lightenOptions276==='function'){
 const lo=lightenOptions276;
 lightenOptions276=function(L,back,...a){
  const out=lo.call(this,L,back,...a);
  try{
   const C=Array.isArray(out)&&on341()?cases341():null;
   if(C)for(const id of Object.keys(C)){
    const c=C[id],v=visitCase341(id,c);if(!v||!c.sch341)continue;
    const H=hoursOf341(c,v.E),H0=fin341(C341.sched.hol.h);if(!(H>H0))continue;
    out.push({label:fill341(T341.lighten,v.E),hint:fill341(T341.lightenHint,v.E,{H:String(Math.round(H-H0))}),fn:()=>{setSched341(id,'hol');if(typeof back==='function')back();}});
   }
  }catch(e){console.error(e);}
  return out;
 };
}
// Дело решено после 341: график по умолчанию — по расстоянию.
if(B341.finish27581)finish27581=function(id,w,how,...a){
 const out=B341.finish27581.call(this,id,w,how,...a);
 try{
  const c=cases341()?.[id];
  if(on341()&&st341r()?.t0!=null&&c&&c.st==='done'&&!c.v341){
   c.v341=1;
   if(c.w&&c.w!=='player'){
    const E=who341(id),k=E&&sameCity341(E)?'alt':'hol',H=fin341(C341.sched[k].h),H0=fin341(C341.sched.hol.h);
    c.sch341='hol';c.t341=t341();
    if(k!=='hol'){
     // Своё решение — через «Неделя не сходится»; в ходе месяца — «каникулы и праздники», если неделя не вмещает.
     if(how==='auto'){if(fits341(H))c.sch341=k;}
     else if(typeof gate276!=='function'||gate276({label:T341.weekLine+' · '+T341.sched[k],hours:H-H0,area:'family',go:()=>{c.sch341=k;c.t341=t341();}}))c.sch341=k;
    }
   }
  }
 }catch(e){console.error(e);}
 return out;
};

// ---------- 3. Алименты II ----------
// Минимум: доля месячных расходов на ребёнка (min) или, как в России, доля алиментов от средней зарплаты (minW).
function minOf341(n,L=lawA341(),u=unit341()){
 let m=fin341(L.min)*n*u;
 if(L.minW>0&&typeof share27581==='function')m=Math.max(m,L.minW*share27581(n)*fin341(countries[s.country]?.wage)/12);
 return m;
}
// Взыскание своего долга: по графику, сколько осталось на тике t (прогноз = факт при полной оплате).
function enfAt341(c,t){
 const e=c?.enf341;if(!e||t<e.t0)return 0;
 const rem=fin341(e.left)-fin341(e.per)*(t-e.t0);
 return Math.max(0,Math.min(fin341(e.per),rem));
}
if(B341.alimCase27581)alimCase27581=function(id,c,...a){
 const z=B341.alimCase27581.call(this,id,c,...a);
 try{
  if(!z||!on341()||!c)return z;
  // Взыскание своего долга — и после закрытия дела (детям 18, брак 275.88): по проверке 341, P1-1.
  const e=enfAt341(c,t341());if(e>=.5){z.enf341=e;if(!z.E)z.E=who341(id)||{id,name:''};}
  if(!z.E||z.E.alive===false||!(z.n>0))return z;
  // Открытое дело после срока: прогноз считает так, как решит месяц (pseudo27581), — решённое после снимка.
  let w=c.w,v=c.v341;
  if(c.st==='open'){
   const d=typeof pseudo27581==='function'?pseudo27581(c,z.E):null;if(!d)return z;
   w=d.w;v=st341r()?.t0!=null;
  }else if(c.st!=='done')return z;
  const L=lawA341(),u=unit341();
  if(w!=='player'){
   if(v&&(L.min>0||L.minW>0)){const m=minOf341(z.n,L,u);if(m>z.out){z.out=m;z.min341=m;}}
  }else{
   // Снимок ставит первый месяц; прогноз до него (старое сохранение) знает, что снимок будет в ближайший месяц.
   let t0=st341r()?.t0;if(t0==null&&typeof base93!=='undefined'&&base93!=null)t0=base93+1;
   if(L.adv>0&&t0!=null&&t341()>t0){const adv=Math.max(0,L.adv*z.n*u-fin341(z.in));if(adv>=.5)z.adv341=adv;}
  }
 }catch(e){console.error(e);}
 return z;
};
function each341(fn){
 const C=cases341();if(!C||!on341()||s.age<18)return;
 for(const id of Object.keys(C)){const c=C[id];if(!c)continue;let z=null;try{z=alimCase27581(id,c);}catch(e){z=null;}if(z)fn(id,c,z);}
}
function lines341(L){
 try{
  if(L&&on341()){
   if(!L.minor)each341((id,c,z)=>{
    if(z.adv341>=.5)L.inc.push({id:'adv341',pid:id,label:T341.lineAdv,v:z.adv341,note:fill341(T341.lineAdvNote,z.E)});
    if(z.enf341>=.5)L.out.push({id:'enf341:'+id,label:fill341(T341.lineEnf,z.E),v:z.enf341,note:fill341(T341.lineEnfNote,z.E,{S:money341(fin341(c.enf341?.left)-fin341(c.enf341?.per)*Math.max(0,t341()-fin341(c.enf341?.t0)))})});
   });
   for(const r of royAt341(t341()))L.inc.push(r);
  }
 }catch(e){console.error(e);}
 return L;
}
if(typeof lifestyleBase282==='object'&&lifestyleBase282&&typeof lifestyleBase282.lines27514==='function'){
 const b=lifestyleBase282.lines27514;
 lifestyleBase282.lines27514=function(...a){return lines341(b.apply(this,a));};
 if(typeof offsetLines282!=='undefined'&&Array.isArray(offsetLines282)&&!offsetLines282.includes('adv341'))offsetLines282.push('adv341');
}
function sums341(){
 const v={i:0,o:0};
 each341((id,c,z)=>{v.i+=fin341(z.adv341);v.o+=fin341(z.enf341);});
 for(const r of royAt341(t341()))v.i+=r.v;
 return v;
}
if(B341.monthlyBudget)monthlyBudget=function(...a){
 const b=B341.monthlyBudget.apply(this,a);
 try{
  if(b&&on341()&&typeof at27514==='function'&&(cases341()||st341r()?.roy)){
   const v=at27514(1,sums341);
   // 275.96: авторские и аванс по наследству банк не видит (как свои авторские 326 и вклад 294 — quiet282).
   if(v.i>=.5&&!(typeof quiet282!=='undefined'&&quiet282>0)){b.income=fin341(b.income)+v.i;if(Number.isFinite(b.free))b.free+=v.i;}
   if(v.o>=.5){b.cost=fin341(b.cost)+v.o;if(Number.isFinite(b.free))b.free-=v.o;}
  }
 }catch(e){console.error(e);}
 return b;
};
// Списание и зачисление — сразу после месяца, в той же цепочке, что алименты 275.81 (до образа жизни 282).
// pre — до списания 275.81: долг, долг второго родителя и аванс (по кошельку второго родителя до его платежа — как
// строка и прогноз; по проверке 341, P1-2).
function charge341(pre){
 const C=cases341(),t=t341(),z0=st341r();
 if(C)for(const id of Object.keys(C)){
  const c=C[id],x=pre.get(id);if(!c||!x)continue;
  const d=fin341(c.owed)-x.owed;
  if(d>=.5&&z0?.t0!=null){c.owed341=fin341(c.owed341)+d;if(c.enf341)c.enf341.left=fin341(c.enf341.left)+d;}
 }
 each341((id,c,z)=>{
  const E=z.E,x=pre.get(id),adv=x?x.adv:0;
  if(adv>=.5&&c.advPaid341!==t){
   c.advPaid341=t;
   s.cash+=adv;s.clock.income=fin341(s.clock.income)+adv;s.clock.receiptFinance=fin341(s.clock.receiptFinance)+adv;
   // Недоплату второго родителя, которую покрыл аванс, взыскивает уже государство — не вы.
   const dx=fin341(c.exOwed)-fin341(x.ex);if(dx>0)c.exOwed=Math.max(0,fin341(c.exOwed)-Math.min(dx,adv));
   if(!c.advRec341){c.advRec341=t;rec341(T341.advRec,fill341(T341.advRecText,E,{S:money341(adv)}));}
  }
  if(z.enf341>=.5&&c.enfPaid341!==t){
   c.enfPaid341=t;
   const pay=Math.min(z.enf341,Math.max(0,fin341(s.cash)));
   if(pay>0){
    s.cash-=pay;s.clock.spent=fin341(s.clock.spent)+pay;if(Number.isFinite(s.clock.receiptFinance))s.clock.receiptFinance-=pay;
    payEx341(E,pay);
    c.owed=Math.max(0,fin341(c.owed)-pay);c.owed341=Math.max(0,fin341(c.owed341)-pay);c.enfTot341=fin341(c.enfTot341)+pay;
   }
   const e=c.enf341;e.left=Math.max(0,fin341(e.left)-pay);e.t0=t+1;
   if(e.left<.5||fin341(c.owed341)<.5){const tot=fin341(c.enfTot341);delete c.enf341;delete c.enfTot341;c.owed341=0;rec341(fill341(T341.payRec,E),fill341(T341.payRecText,E,{S:money341(tot)}));}
  }
  // Долг вырос до трёх месяцев алиментов — взыскание по графику; алиментов больше нет (детям 18, дело закрыто), а долг
  // остался — взыскание сразу.
  const due=c.st==='done'&&c.w!=='player'?fin341(z.out):0;
  if(!c.enf341&&fin341(c.owed341)>=.5&&(due<.5||fin341(c.owed341)>=C341.enf.start*due)){
   const left=fin341(c.owed341);
   c.enf341={left,per:left/C341.enf.months,t0:t+1};
   rec341(fill341(T341.enfRec,E),fill341(T341.enfRecText,E,{S:money341(left),P:money341(left/C341.enf.months)})+(lawA341().ban?T341.enfRecBan:''),true);
  }
 });
 royCharge341(t);
}
if(typeof lifestyleBase282==='object'&&lifestyleBase282&&typeof lifestyleBase282.monthlyFinance==='function'){
 const b=lifestyleBase282.monthlyFinance;
 lifestyleBase282.monthlyFinance=function(...a){
  const pre=new Map();
  try{
   const C=on341()?cases341():null;
   if(C){for(const id of Object.keys(C))pre.set(id,{owed:fin341(C[id]?.owed),ex:fin341(C[id]?.exOwed),adv:0});
    each341((id,c,z)=>{const x=pre.get(id);if(x)x.adv=fin341(z.adv341);});}
  }catch(e){console.error(e);}
  const out=b.apply(this,a);
  try{if(on341())charge341(pre);}catch(e){console.error(e);}
  return out;
 };
}
function banNow341(){
 if(!on341()||!lawA341().ban)return false;
 const C=cases341();if(!C)return false;
 return Object.keys(C).some(id=>fin341(C[id]?.owed341)>=1);
}
function banOthers341(id){const C=cases341();return !!C&&Object.keys(C).some(x=>x!==id&&fin341(C[x]?.owed341)>=1);}
function banToast341(){if(typeof toast==='function')toast(T341.banWhy);return false;}
// Запрет выезда — и на языковую программу, командировку за границу, переезд в другую страну.
if(typeof languageStayWhy53==='function'){
 const b=languageStayWhy53;
 languageStayWhy53=function(...a){const why=b.apply(this,a);try{if(Array.isArray(why)&&banNow341()&&!why.includes(T341.banWhy))why.push(T341.banWhy);}catch(e){}return why;};
}
if(typeof respondBusiness54==='function'){
 const b=respondBusiness54;
 respondBusiness54=function(id,accept,...a){
  try{if(accept&&banNow341()){const q=events54().business.find(q=>q.id===id);if(q&&q.country&&q.country!==s.country)return banToast341();}}catch(e){}
  return b.call(this,id,accept,...a);
 };
}
for(const k of ['queueMove68','moveConfirm68']){
 if(typeof window[k]!=='function')continue;
 const b=window[k];
 window[k]=function(kind,id,...a){
  try{if(banNow341()){const d=typeof moveTarget68==='function'?moveTarget68(kind,id):null;if(d&&d.country&&d.country!==s.country)return banToast341();}}catch(e){}
  return b.call(this,kind,id,...a);
 };
}
if(B341.travelWhy52)travelWhy52=function(d,...a){
 const why=B341.travelWhy52.call(this,d,...a);
 try{if(Array.isArray(why)&&d&&d.country&&d.country!==s.country&&banNow341()&&!why.includes(T341.banWhy))why.push(T341.banWhy);}catch(e){console.error(e);}
 return why;
};
// Пересмотр: алименты вам по нынешнему доходу второго родителя.
function incNow341(E){let I=0;try{I=typeof income308==='function'?fin341(income308(E).I):0;}catch(e){I=0;}return I;}
function reviseQuote341(id){
 const c=cases341()?.[id],E=who341(id);if(!c||!E||c.st!=='done'||c.w!=='player'||E.alive===false||together341(id))return null;
 const kids=typeof kidsOfCase27581==='function'?kidsOfCase27581(c):[];if(!kids.length)return null;
 const share=typeof share27581==='function'?share27581(kids.length):0,fx=fxTo341(E.country);
 const idx=typeof idxW27581==='function'?idxW27581:()=>1;
 const was=fin341(c.inc0)*idx(c.cc||E.country)/(fin341(c.w0)||1)*share*fx,will=incNow341(E)*share*fx;
 const gap=t341()-fin341(c.rev341,fin341(c.done));
 const why=gap<C341.revise.gap?T341.reviseWhyGap:Math.abs(will-was)<C341.revise.diff*Math.max(was,will,1)?fill341(T341.reviseWhy,E):'';
 return {c,E,was,will,why,fee:courtFee341()};
}
function revise341(id){
 const q=reviseQuote341(id);if(!q||q.why)return;
 if(fin341(s.cash)+.001<q.fee){if(typeof toast==='function')toast(fill341(T341.payOwedWhy,q.E,{S:money341(q.fee-Math.max(0,fin341(s.cash)))}));return;}
 if(typeof spend231==='function'&&!spend231(q.fee,'Суд об алиментах'))return;
 const {c,E}=q;
 c.inc0=incNow341(E);c.cc=E.country;c.w0=typeof idxW27581==='function'?idxW27581(E.country):1;c.rev341=t341();
 rec341(fill341(T341.reviseRec,E),fill341(T341.reviseRecText,E,{S:money341(q.will)}));
 save();try{render();}catch(e){}
 kidsMenu341(id);
}
function collectQuote341(id){
 const c=cases341()?.[id],E=who341(id);if(!c||!E||E.alive===false)return null;
 const owed=fin341(c.exOwed);if(owed<.5)return null;
 const get=Math.min(owed,Math.max(0,fin341(E.privateCash))*fxTo341(E.country));
 const why=c.coll341!=null&&t341()-c.coll341<C341.collect.gap?T341.collectWhyGap:get<.5?fill341(T341.collectWhy,E):'';
 return {c,E,owed,get,why,fee:courtFee341()};
}
function collect341(id){
 const q=collectQuote341(id);if(!q||q.why)return;
 if(fin341(s.cash)+.001<q.fee){if(typeof toast==='function')toast(fill341(T341.payOwedWhy,q.E,{S:money341(q.fee-Math.max(0,fin341(s.cash)))}));return;}
 if(typeof spend231==='function'&&!spend231(q.fee,'Суд об алиментах'))return;
 const {c,E,get}=q;
 E.privateCash=Math.max(0,fin341(E.privateCash)-get/fxTo341(E.country));
 s.cash+=get;s.clock.income=fin341(s.clock.income)+get;
 c.exOwed=Math.max(0,fin341(c.exOwed)-get);c.coll341=t341();
 rec341(fill341(T341.collectRec,E),fill341(fin341(c.exOwed)>=.5?T341.collectRecPart:T341.collectRecText,E,{S:money341(get),R:money341(c.exOwed)}));
 save();try{render();}catch(e){}
 kidsMenu341(id);
}
function payOwed341(id){
 const c=cases341()?.[id],E=who341(id);if(!c||!E)return;
 const owed=fin341(c.owed);if(owed<.5)return;
 if(fin341(s.cash)+.001<owed){if(typeof toast==='function')toast(fill341(T341.payOwedWhy,E,{S:money341(owed-Math.max(0,fin341(s.cash)))}));return;}
 s.cash-=owed;s.clock.spent=fin341(s.clock.spent)+owed;
 payEx341(E.alive===false?null:E,owed);
 c.owed=0;c.owed341=0;delete c.enf341;delete c.enfTot341;
 rec341(fill341(T341.payRec,E),fill341(T341.payRecText,E,{S:money341(owed)}));
 save();try{render();}catch(e){}
 kidsMenu341(id);
}
// Окно «Дети и алименты · Имя».
function kidsCase341(id){
 const c=cases341()?.[id],E=who341(id);
 if(!on341()||s.age<18||!c||!E)return null;
 const kids=c.st==='done'&&typeof kidsOfCase27581==='function'?kidsOfCase27581(c):[];
 if(!kids.length&&!(fin341(c.owed)>=.5)&&!(fin341(c.exOwed)>=.5))return null;
 return {c,E,kids};
}
function kidsMenu341(id){
 const o=kidsCase341(id);if(!o)return;
 const {c,E,kids}=o,T=T341;
 let z=null;try{z=alimCase27581(id,c);}catch(e){z=null;}
 const v=visitCase341(id,c),cur=v?effSched341(c,E):null,opts=[],main=[];
 if(v)for(const k of ['alt','week','hol','free']){
  const H=fin341(C341.sched[k].h),label=fill341(T.schedBtn,E,{X:T.sched[k],H:String(H)});
  const why=(k==='alt'||k==='week')&&!sameCity341(E)?T.schedWhyNear:'';
  const hint=k===cur?T.schedNow:k==='week'&&cur!=='week'?fill341(T.schedAgree,E,{P:String(pct341(Math.min(.95,(typeof agreeChance27581==='function'?agreeChance27581(E):.5)+C341.weekAgree)))}):k==='free'?T.schedFree:'';
  opts.push({label,hint:why||hint,disabled:!!why||k===cur,why,fn:()=>chooseSched341(id,k)});
 }
 const rq=reviseQuote341(id);
 if(rq){const l=fill341(T.revise,E,{F:money341(rq.fee)});opts.push({label:l,hint:rq.why||fill341(T.reviseHint,E,{A:money341(rq.was),B:money341(rq.will)}),disabled:!!rq.why,why:rq.why,fn:()=>revise341(id)});if(!rq.why)main.push(l);}
 const cq=collectQuote341(id);
 if(cq){const l=fill341(T.collect,E,{S:money341(cq.get)});opts.push({label:l,hint:cq.why||fill341(T.collectHint,E,{F:money341(cq.fee)}),disabled:!!cq.why,why:cq.why,fn:()=>collect341(id)});if(!cq.why)main.push(l);}
 const owed=fin341(c.owed);
 if(owed>=.5){const l=fill341(T.payOwed,E,{S:money341(owed)}),short=Math.max(0,owed-Math.max(0,fin341(s.cash)));const why=short>.5?fill341(T.payOwedWhy,E,{S:money341(short)}):'';opts.push({label:l,hint:why||(banNow341()&&!banOthers341(id)?T.payOwedHint:''),disabled:!!why,why,fn:()=>payOwed341(id)});if(!why)main.push(l);}
 opts.push({label:T.close,fn:()=>{}});
 if(typeof nextCard273!=='undefined')nextCard273={kind:'kids341',area:'Семья',build:()=>{
  const card={rows:[],need:[],more:[],main:main.slice(0,2),foot:[T.close]};
  if(kids.length)card.rows.push({label:T.kRowKids,value:kids.map(k=>k.name+', '+(typeof years==='function'?years(k.age):k.age)).join(' · ')});
  if(kids.length)card.rows.push({label:T.kRowWhere,value:c.w==='player'?(typeof T27581==='object'?T27581.rowNowMine:'с вами'):fill341(typeof T27581==='object'?T27581.withEx:'у {R} — {N}',E,{R:E.gender==='f'?'мамы':'папы'})});
  if(v)card.rows.push({label:T.kRowSched,value:cur?T.sched[cur]+' · '+fin341(C341.sched[cur]?.h)+' ч/нед.':T.schedOld});
  if(fin341(c.missN341)>0)card.rows.push({label:T.kRowMiss,value:String(c.missN341)});
  if(z&&z.in>=.5)card.rows.push({label:T.kRowIn,value:money341(z.in)+'/мес.'});
  if(z&&z.out>=.5)card.rows.push({label:T.kRowOut,value:money341(z.out)+'/мес.'});
  if(z&&z.min341)card.rows.push({label:T.kRowMin,value:fill341(T.kRowMinV,E,{S:money341(z.min341)})});
  if(z&&z.adv341>=.5)card.rows.push({label:T.kRowAdv,value:money341(z.adv341)+'/мес.'});
  if(owed>=.5)card.rows.push({label:T.kRowOwed,value:money341(owed)});
  if(c.enf341)card.rows.push({label:T.kRowEnf,value:fill341(T.kRowEnfV,E,{S:money341(c.enf341.per)})});
  if(banNow341())card.rows.push({label:T.kRowBan,value:T.kRowBanV});
  if(fin341(c.exOwed)>=.5)card.rows.push({label:fill341(T.kRowExOwed,E),value:money341(c.exOwed)});
  return card;
 }};
 try{return show(fill341(T.kidsTitle,E),T.kidsText,opts);}finally{if(typeof nextCard273!=='undefined')nextCard273=null;}
}
function kidsIds341(){
 const C=cases341();if(!C)return [];
 return Object.keys(C).filter(id=>!!kidsCase341(id));
}
if(B341.personDetail)personDetail=function(id,...a){
 const out=B341.personDetail.call(this,id,...a);
 try{
  const m=typeof $==='function'?$('#modal'):document.querySelector('#modal');
  if(m&&kidsCase341(id)&&!m.querySelector('[data-k341]')){
   const E=who341(id),h=v=>String(v??'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[ch]);
   m.insertAdjacentHTML('beforeend','<button class="secret27585" data-k341="1" onclick="kidsMenu341(\''+h(id)+'\')"><strong>'+h(T341.kidsBtn)+'</strong><small>'+h(T341.kidsBtnHint)+'</small></button>');
  }
 }catch(e){console.error(e);}
 return out;
};
if(B341.actionCatalog24)actionCatalog24=function(...a){
 const list=B341.actionCatalog24.apply(this,a);
 try{
  const ids=on341()?kidsIds341():[];
  if(ids.length)list.push({id:'kids341',group:'Семья',label:T341.find,keywords:T341.findKw,reason:'',fn:()=>ids.length===1?kidsMenu341(ids[0]):kidsListMenu341()});
 }catch(e){console.error(e);}
 return list;
};
function kidsListMenu341(){
 const ids=kidsIds341();
 return show(T341.find,'',[...ids.map(id=>({label:fill341(T341.kidsTitle,who341(id)),fn:()=>kidsMenu341(id)})),{label:T341.close,fn:()=>{}}]);
}

// ---------- 4. Налог на наследство ----------
function parentsOf341(id){
 if(id==='player'){try{return typeof heroParents58==='function'?heroParents58():[];}catch(e){return [];}}
 const p=who341(id);return p?.bio27?.parents||[];
}
function desc341(dead,heir,depth=3){
 if(depth<=0||typeof familyChildren58!=='function')return false;
 const kids=familyChildren58(dead);
 if(kids.includes(heir))return true;
 return kids.some(k=>desc341(k,heir,depth-1));
}
function wife341(a,b){
 // Супруг: spouse58 и жёны 275.88 (все в браке).
 try{if(typeof spouse58==='function'&&spouse58(a)===b)return true;}catch(e){}
 const x=a==='player'?who341(b):b==='player'?who341(a):null;
 return !!x&&x.role==='Партнер'&&!!x.married;
}
function cat341(dead,heir){
 if(!heir||heir==='community'||heir!=='player'&&!who341(heir))return null;
 if(wife341(dead,heir))return 'sp';
 if(desc341(dead,heir)||desc341(heir,dead,1)||parentsOf341(dead).includes(heir))return 'ch';
 const pa=parentsOf341(dead),pb=parentsOf341(heir);
 if(pa.length&&pb.some(x=>pa.includes(x)))return 'sib';
 return 'ot';
}
function taxFor341(q,heir,value){
 const T=tax341[q?.country],k=T&&cat341(q.person,heir);if(!k)return 0;
 const [r,free]=T[k]||[0,0];if(!(r>0))return 0;
 const W=fin341(countries[q.country]?.wage);
 return Math.max(0,fin341(value)-fin341(free)*W)*r;
}
function billTax341(amount,name){
 const T=t341(),amt=Math.round(amount),N=C341.taxMonths;if(!(amt>0))return null;
 const d={id:'bill341-tax-'+T+'-'+(s.debts||[]).length,type:'bill32',billKind32:'tax341',creditor32:fill341(T341.taxBill,{name}),country:s.country,
  balance:amt,principal:amt,rate:0,payment:0,paid:0,missed:0,started:T,due:T,history32:[{tick:T,due:amt,paid:0,added:amt}]};
 d.repayment35={id:'plan341-tax-'+T+'-'+(s.debts||[]).length,status:'active',remaining:amt,monthly:amt/N,next:T+1,expectedEnd:T+N,missed:0,history:[]};
 d.status32='scheduled';
 (s.debts??=[]).push(d);return d;
}
function chargeTax341(q,h,tax){
 const cashPart=Math.min(tax,Math.max(0,fin341(h.cash)));
 h.tax341=Math.round(tax);
 const pay=(q.payments||[]).filter(x=>x.person===h.person).pop();
 if(pay)pay.cash=Math.max(0,fin341(pay.cash)-cashPart);
 h.cash=Math.max(0,fin341(h.cash)-cashPart);
 if(h.person==='player'){
  const local=typeof localAmount16==='function'?localAmount16(tax,q.country):tax;
  const now=Math.min(local,Math.max(0,fin341(s.cash))),rest=local-now;
  s.cash-=now;s.clock.spent=fin341(s.clock.spent)+now;
  if(rest>=.5)billTax341(rest,q.name);
  rec341(fill341(T341.taxTitle,{name:q.name}),fill341(T341.taxText,null,{S:money341(local)})+(rest>=.5?fill341(T341.taxTextBill,null,{B:money341(rest),M:String(C341.taxMonths)}):''));
 }else{
  const p=who341(h.person);
  if(p&&p.alive!==false)p.privateCash=Math.max(0,fin341(p.privateCash)-cashPart*(typeof fxRate86==='function'?fin341(fxRate86(q.country,p.country),1):1));
 }
}
if(B341.openEstate58)openEstate58=function(id,...a){
 const q=B341.openEstate58.call(this,id,...a);
 try{if(q&&lab341()&&st341r()?.t0!=null)q.v341=1;}catch(e){}
 return q;
};
if(B341.claimEstate58)claimEstate58=function(q,h,...a){
 if(!q?.v341||!h||!lab341())return B341.claimEstate58.call(this,q,h,...a);
 const before=new Map();
 try{for(const cl of q.claims||[]){const A=estateAsset58(cl.asset);if(A)before.set(A.id,fin341(A.owners?.[h.person]));}}catch(e){}
 const ok=B341.claimEstate58.call(this,q,h,...a);
 try{
  if(ok){
   let val=fin341(h.cash);
   for(const [aid,b0] of before){const A=estateAsset58(aid);if(!A)continue;const d=fin341(A.owners?.[h.person])-b0;if(d>1e-9)val+=fin341(assetValue58(A,q.country))*d;}
   const tax=taxFor341(q,h.person,val);
   if(tax>=.5)chargeTax341(q,h,tax);
  }
 }catch(e){console.error(e);}
 return ok;
};
// Герой умер с рассрочкой по разделу жилья: дело о наследстве гасит долги (settleEstateDebts58), бывшему — его часть
// погашенного (по проверке 341).
if(typeof settleEstateDebts58==='function'){
 const b=settleEstateDebts58;
 settleEstateDebts58=function(q,...a){
  const bills=q&&!q.debtsSettled&&q.person==='player'&&lab341()?(s.debts||[]).filter(d=>d?.billKind32==='divorce341'&&d.ex341&&fin341(d.balance)>0).map(d=>({d,bal:fin341(d.balance)})):[];
  const out=b.call(this,q,...a);
  try{
   const tot=fin341(q?.debtTotal),k=tot>0?Math.min(1,fin341(q.debtPaid)/tot):0;
   for(const x of bills){const E=who341(x.d.ex341);if(E&&E.alive!==false&&k>0)E.privateCash=fin341(E.privateCash)+x.bal*k*fin341(x.d.share341,1)*(typeof fxRate86==='function'?fin341(fxRate86(x.d.country||q.country,E.country),1):1);}
  }catch(e){console.error(e);}
  return out;
 };
}
// Перед «Принять свою долю» — сколько налога.
function taxPreview341(q){
 const h=q?.heirs?.find(h=>h.person==='player');if(!q?.v341||!h)return null;
 let val=fin341(q.distributable)*fin341(h.share);
 try{for(const cl of q.claims||[]){const A=estateAsset58(cl.asset);if(A)val+=fin341(assetValue58(A,q.country))*fin341(cl.share)*fin341(h.share);}}catch(e){}
 const tax=taxFor341(q,'player',val);
 return typeof localAmount16==='function'?localAmount16(tax,q.country):tax;
}
if(B341.estateCaseMenu58)estateCaseMenu58=function(id,...a){
 let q=null;try{q=estates58().cases.find(x=>x.id===id);}catch(e){}
 const tax=q&&lab341()&&q.status==='ready'?taxPreview341(q):null;
 if(tax==null)return B341.estateCaseMenu58.call(this,id,...a);
 const old=show;
 show=function(t,text,opts,...more){
  show=old;
  try{if(Array.isArray(opts)){const o=opts.find(o=>o&&o.label==='Принять свою долю');if(o)o.hint=tax>=.5?fill341(T341.taxHint,null,{S:money341(tax)}):T341.taxNone;}}catch(e){}
  return old.call(this,t,text,opts,...more);
 };
 try{return B341.estateCaseMenu58.call(this,id,...a);}finally{show=old;}
};

// ---------- 5. Авторские по наследству ----------
function royRows341(O,R){
 const q=(O?.estates58?.cases||[]).find(q=>q?.person==='player'),h=q?.heirs?.find(h=>h.person===R?.id);
 const sh=fin341(h?.share);if(!(sh>0))return [];
 const T=fin341(O.clock?.ticks),last=fin341(O.creative27?.last,T),out=[];
 for(const p of O.creative27?.projects||[]){
  if(!p||p.status!=='published'||p.house272)continue;
  const k=p.contract;
  if(k&&k.months>0){const n=Math.round(k.months-fin341(p.paidMonths));if(n>0)out.push({b:p.id,t:p.title,cc:k.country||O.country,per:fin341(k.total)/k.months*sh,from:Math.max(T,last)+1,n});}
  for(const g of p.seg326||[]){
   if(!(g?.m>0))continue;
   const from=Math.max(T+1,fin341(g.t0)),n=fin341(g.t0)+g.m-from;
   if(n>0)out.push({b:p.id,t:p.title,cc:g.cc||O.country,per:fin341(g.total)/g.m*sh,from,n});
  }
 }
 return out.filter(r=>r.per>0);
}
function royRate341(){try{return typeof taxRate266==='function'?fin341(taxRate266()):0;}catch(e){return 0;}}
// Строки на тике t: книга — одна строка (договор и издания вместе), за вычетом налога страны.
function royAt341(t){
 const R=st341r()?.roy;if(!R||!R.length||!on341())return [];
 const rate=royRate341(),by=new Map();
 for(const r of R){
  if(t<r.from||t>=r.from+r.n)continue;
  const v=fin341(r.per)*fxTo341(r.cc)*(1-rate);
  const x=by.get(r.b)||{t:r.t,v:0,left:0};x.v+=v;x.left=Math.max(x.left,r.from+r.n-t);by.set(r.b,x);
 }
 const out=[];
 for(const [b,x] of by)if(x.v>=.5)out.push({id:'roy341:'+b,label:fill341(T341.royLine,null,{T:'«'+String(x.t||'').replace(/[«»]/g,'')+'»'}),v:x.v,note:fill341(rate>0?T341.royNote:T341.royNote0,null,{P:String(Math.round(rate*100)),M:String(x.left)}) /* 388: без «налога 0%» */});
 return out;
}
function royCharge341(t){
 const z=st341r();if(!z?.roy||z.royPaid===t)return;
 const v=royAt341(t).reduce((n,r)=>n+r.v,0);
 z.royPaid=t;
 if(v>=.5){s.cash+=v;s.clock.income=fin341(s.clock.income)+v;s.clock.receiptFinance=fin341(s.clock.receiptFinance)+v;}
 if(z.roy.every(r=>t>=r.from+r.n-1))delete z.roy;
}
if(B341.transformLife274)transformLife274=function(F,O,R,...rest){
 const out=B341.transformLife274.call(this,F,O,R,...rest);
 try{
  if(F&&F!==O){
   delete F.div341;
   if(lab341()){
    const roy=royRows341(O,R);
    if(roy.length){
     F.div341={v:1,roy};
     const names=[...new Set(roy.map(r=>'«'+String(r.t||'').replace(/[«»]/g,'')+'»'))].join(', ');
     F.div341.note=fill341(T341.royHist,null,{T:names});
    }
   }
  }
 }catch(e){console.error(e);}
 return out;
};

// ---------- Месяц ----------
if(B341.autonomousMonth)autonomousMonth=function(...a){
 const out=B341.autonomousMonth.apply(this,a);
 try{
  if(on341()){
   const first=init341();
   if(!first){mark341(false);divorceCheck341();}
   const z=st341();
   if(z.note){rec341(T341.royLine.replace(' · {T}',''),z.note);delete z.note;}
   propMonth341();
   if(!first)visitsMonth341();
  }
 }catch(e){console.error(e);}
 return out;
};

// ---------- «Ожидают ответа»: раздел жилья ----------
function items341(){
 const Z=st341r()?.p;if(!Z||!on341()||s.age<18)return [];
 const out=[];
 for(const id of Object.keys(Z)){
  const o=propOpen341(id);if(!o)continue;
  const it={ref:{kind:'prop341',id},q:{person:id,kind:'prop341',status:'offered'},title:fill341(T341.propItem,o.E),note:T341.propNote,expires:o.z.t+C341.prop.wait};
  if(typeof snoozed270==='function'&&snoozed270(it.ref,it.q))continue;
  out.push(it);
 }
 return out;
}
if(B341.decisionItems24)decisionItems24=function(...a){
 const list=B341.decisionItems24.apply(this,a);
 try{
  const add=items341();
  if(!Array.isArray(list)||!add.length)return list;
  const i=list.findIndex(x=>x?.ref?.kind==='thought2771');
  return i>=0?[...list.slice(0,i),...add,...list.slice(i)]:[...list,...add];
 }catch(e){console.error(e);return list;}
};
if(B341.decisionRecord24)decisionRecord24=function(ref,...a){return ref?.kind==='prop341'?{person:ref.id,kind:'prop341',status:'offered'}:B341.decisionRecord24.call(this,ref,...a);};
if(B341.decisionActive24)decisionActive24=function(ref,...a){return ref?.kind==='prop341'?items341().some(i=>i.ref.id===ref.id):B341.decisionActive24.call(this,ref,...a);};
if(B341.openDecision24)openDecision24=function(kind,id,...a){return kind==='prop341'?propMenu341(id):B341.openDecision24.call(this,kind,id,...a);};
if(B341.dismissKind59)dismissKind59=function(ref,...a){return ref?.kind==='prop341'?(decisionActive24(ref)?'snooze':null):B341.dismissKind59.call(this,ref,...a);};
if(B341.topic270)topic270=function(ref,q,...a){return ref?.kind==='prop341'?'prop341:'+ref.id:B341.topic270.call(this,ref,q,...a);};

window.propMenu341=propMenu341;window.kidsMenu341=kidsMenu341;
