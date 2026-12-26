'use strict';
// 548 «Деньги и работа III» (данные и тексты — money548-data.js).
// 1. Доля в деле знакомого. s.money548 {v, n, st: [{id, pid, name, g, kind, cc, amt — вложено (в деньгах cc), t0, y,
//    end — тик закрытия дела или null, res — доля вложенного, что вернётся, st on|closed|sold|dead, got — пришло
//    (в деньгах страны жительства на день выплаты), out}], no: {id: тик, когда снова можно спросить}, ask: {id: попыток}}.
//    Всё о доле решается при вложении по зерну (h2752): выплаты месяца — divAt548(d, t), закрытие — d.end; прогноз =
//    факт: строка «Доля в деле · Имя» во внешних lines27514 (образ жизни 282 не считает её регулярной), monthlyBudget —
//    at27514(1, dueSum548) (банк — нет, quiet282), зачисление — внутри lifestyleBase282.monthlyFinance после месяца.
//    Человек умер — наследники выкупают долю в этом месяце (в прогнозе этого нет — смерть заранее не известна).
//    Продать долю — человек выкупает её из своего кошелька (308), сразу по кнопке.
// 2. Банк одним окном — вход к прежним окнам (кредит, вклад 455, кредитная история 344, вложения 378) и долям.
// 3. Кошельки людей мира: privateCash в валюте p.country; отметка p.cc548 — валюта, в которой лежат деньги. Конец хода
//    месяца: страна сменилась мимо пересчёта — деньги по курсу. Пути, которые пересчитывают сами (переезд семьи 17,
//    переезд к вам 61 — дело inviteMove, переезд за границу 431), — обёртки ставят отметку сразу после себя.
// Под navigator.webdriver без window.__money548On всё выключено (s побайтово). Отрисовка и окна не пишут в s,
// Math.random не тратится, верхних let/var нет (Z548 — память страницы).
const B548={};
for(const k of ['lines27514','monthlyBudget','forecast27514','actionCatalog24','financeOpts2734','finalizePlayerEstate58',
 'estateNow27582','transformLife274','advanceMonth','completeFamilyMove17','moveOne431','finishTask','joinMate27578',
 'finishMove16','rollYear'])
 B548[k]=typeof window[k]==='function'?window[k]:null;
const C548=cfg548,T548x=T548;
const Z548={inM:null,put:{}};

function on548(){try{return !(typeof navigator!=='undefined'&&navigator.webdriver)||!!window.__money548On;}catch(e){return true;}}
function fin548(v,d=0){v=Number(v);return Number.isFinite(v)?v:d;}
function t548(){return s?.clock?.ticks??0;}
function adult548(){return !!(s&&!s.dead&&s.age>=18&&s.clock);}
function E548(){return Math.max(1,fin548(typeof c==='function'&&countries[s.country]?c().cost:0)/12);}
function rd548(){return s?.money548||null;}
function st548(){const z=s.money548??={v:548,n:0,st:[],no:{},ask:{}};z.st??=[];z.no??={};z.ask??={};return z;}
function h548(k){return typeof h2752==='function'?h2752('548|'+k):.5;}
function fx548(a,b=s.country){return !a||a===b?1:fin548(typeof fxRate86==='function'?fxRate86(a,b):1,1);}
function money548(v){return typeof money==='function'?money(v):String(Math.round(v));}
function fill548(text,o={},g){
 return String(text||'').replace(/\{([A-Z])\}/g,(m,k)=>o[k]==null?m:String(o[k]))
  .replace(/\{([^{}|]*)\|([^{}|]*)\}/g,(m,a,b)=>g==='f'?b:a);
}
function who548(id){return (s?.people||[]).find(p=>p.id===id)||null;}
function tax548(){return Math.max(0,Math.min(.6,fin548(typeof taxRate266==='function'?taxRate266(s.country):.13,.13)));}
// Ревью 548: записи о деньгах в ходе месяца (дело закрылось, наследники выкупили долю) — обязательные (money548m): иначе
// две такие записи за полгода — вторая молча пропадала (ключ «раз в полгода» — заголовок до « · »). Ключ — весь заголовок.
function rec548(title,text,must){
 const head=s.log?.[0],on=typeof ctx277!=='undefined'&&Array.isArray(ctx277),k=must?'money548m':'money548';
 if(on)ctx277.push(k);
 try{log(title,text,'Деньги',true);}catch(e){console.error(e);}
 finally{if(on){const i=ctx277.lastIndexOf(k);if(i>=0)ctx277.splice(i,1);}}
 return s.log?.[0]!==head;
}
try{if(typeof recordRules277!=='undefined'&&Array.isArray(recordRules277))recordRules277.unshift(['must',{fn:'money548m'}],['answer',{fn:'money548'}]);}catch(e){}
try{if(typeof cfg478==='object'&&Array.isArray(cfg478.key))for(const k of ['money548','money548m'])if(!cfg478.key.includes(k))cfg478.key.push(k);}catch(e){}
function nice548(v){v=fin548(v);if(v<=0)return 0;const p=Math.pow(10,Math.max(0,Math.floor(Math.log10(v))-1));return Math.max(1,Math.round(v/p)*p);}
// Тик покоя: в ходе месяца — снимок начала хода, в прогнозе — rest294 (at27514), в покое — нынешний.
function restT548(){
 const I=Z548.inM;if(I&&I.s===s)return I.T;
 if(typeof rest294!=='undefined'&&rest294&&Number.isFinite(rest294.T))return rest294.T;
 return t548();
}
function date548(t){try{if(typeof month273==='function')return month273(t,typeof monthOf273==='function'?monthOf273:undefined);}catch(e){}return String(t);}
// Ревью 548: «Вы вложили … в марте 2040» (month273 с monthOf273 — родительный: «марта 2040»).
function dateIn548(t){
 try{if(typeof dIn385==='function')return dIn385(t);}catch(e){}
 try{if(typeof ymLabel333==='function'&&typeof tickYM333==='function')return 'в '+ymLabel333(tickYM333(t),'in');}catch(e){}
 return '';
}

// =====================================================================================================================
// 1. Доля в деле знакомого
// =====================================================================================================================
function kind548(pid){const L=T548x.kinds;return L[Math.floor(h548('kind|'+pid)*L.length)%L.length];}
function canPerson548(p){
 const A=C548.stake;
 if(!p||p.alive===false||p.id==='player'||!(p.age>=A.age[0]&&p.age<=A.age[1]))return false;
 if(!p.country||!countries[p.country])return false;
 if(typeof currentPartner==='function'&&currentPartner()===p)return false;
 try{if(typeof livesWith75==='function'&&livesWith75(p))return false;}catch(e){}
 const rel=typeof relative2757==='function'?relative2757(p):false;
 if(!rel&&p.role!=='Друг')return false;
 return fin548(p.bond)>=A.bond;
}
function cands548(){
 const z=rd548(),have=new Set((z?.st||[]).filter(d=>d.st==='on').map(d=>d.pid));
 return (s?.people||[]).filter(p=>canPerson548(p)&&!have.has(p.id)).sort((a,b)=>fin548(b.bond)-fin548(a.bond)).slice(0,6);
}
function askP548(p){
 const A=C548.stake.ask,tr=fin548(p.inner?.trust,50),bd=fin548(p.bond,50);
 return Math.max(A.min,Math.min(A.max,A.base+(tr-50)/100*A.trust+(bd-50)/100*A.bond));
}
// Когда дело закроется: по годам, шанс года — 1 − s5^(1/5) страны дела × closeK. null — не в пределах years лет.
function closeAt548(id,cc,t0){
 const A=C548.stake,r=typeof biz312Country!=='undefined'?biz312Country[cc]:null,s5=fin548(r?.s5,A.closeDef);
 const p=(1-Math.pow(Math.max(.01,s5),1/5))*A.closeK;
 for(let j=0;j<A.years;j++)if(h548('close|'+id+'|'+j)<p)return t0+12*j+1+Math.floor(h548('cm|'+id+'|'+j)*12);
 return null;
}
// Ревью 548: дело живёт ценами своей страны (294) — выплаты, возврат и цена выкупа растут с индексом цен страны дела
// от дня вложения (p0); иначе при высокой инфляции (ar, tr, eg) доля за пару лет обесценивалась до нуля. Год — s.year
// (at27514 сдвигает его в прогнозе): прогноз = факт. Доля без p0 — без индекса.
function ix548(cc){try{if(typeof idx294==='function'){const v=idx294(cc,'p');return Number.isFinite(v)&&v>0?v:1;}}catch(e){}return 1;}
function grow548(d){const p0=fin548(d?.p0,0);return p0>0?ix548(d.cc)/p0:1;}
function yearMul548(d,yr){const A=C548.stake;return A.yearLo+(A.yearHi-A.yearLo)*h548('y|'+d.id+'|'+yr);}
// Месяц, в который дело закрывается для выплаты: срок прошёл без хода (откат) — ближайший месяц.
function endEff548(d){return d.end==null?null:Math.max(fin548(d.end),restT548()+1);}
// Часть прибыли на тике t (в деньгах страны жительства, налог удержан).
function divAt548(d,t){
 if(!d||d.st!=='on')return 0;
 const e=endEff548(d);if(e!=null&&t>=e)return 0;
 if(t<=fin548(d.t0)+C548.stake.warm)return 0;
 const yr=Math.floor((t-fin548(d.t0)-1)/12);
 return fin548(d.amt)*fin548(d.y)/12*yearMul548(d,yr)*grow548(d)*fx548(d.cc)*(1-tax548());
}
function backAt548(d,t){return d&&d.st==='on'&&endEff548(d)===t?fin548(d.amt)*fin548(d.res)*grow548(d)*fx548(d.cc):0;}
function dueSum548(t=t548()){let v=0;for(const d of rd548()?.st||[])v+=divAt548(d,t)+backAt548(d,t);return v;}
function stakeOpen548(pid,amt,ok){
 const p=who548(pid);amt=fin548(amt);
 if(!on548()||!adult548()||!p||!canPerson548(p)||!(amt>0)||fin548(s.cash)+.001<amt)return false;
 const z0=rd548();
 // Ревью 548: те же проверки, что у кнопки окна (отказ — пауза, одна доля на человека, не больше трёх).
 if(fin548(z0?.no?.[pid])>t548()||(z0?.st||[]).some(d=>d.st==='on'&&d.pid===pid)||(z0?.st||[]).filter(d=>d.st==='on').length>=C548.stake.max)return false;
 const z=st548();
 z.ask[pid]=fin548(z.ask[pid])+1;
 const g=p.gender==='f'?'f':'m',kind=kind548(pid);
 if(!ok){
  z.no[pid]=t548()+C548.stake.retry;
  rec548(fill548(T548x.stake.no,{N:p.name},g),fill548(T548x.stake.noText,{N:p.name},g));
  try{save();}catch(e){}
  return false;
 }
 const t=t548(),id='st548-'+(++z.n),A=C548.stake;
 const d={id,pid,name:p.name,g,kind,cc:p.country,amt:amt/fx548(p.country),t0:t,y:A.y,res:A.res[0]+(A.res[1]-A.res[0])*h548('res|'+id),st:'on',got:0,p0:ix548(p.country)};
 d.end=closeAt548(id,d.cc,t);
 z.st.push(d);s.cash-=amt;
 rec548(fill548(T548x.stake.yes,{N:p.name},g),fill548(T548x.stake.yesText,{N:p.name,K:kind,S:money548(amt)},g));
 try{save();}catch(e){}
 return true;
}
function deadPrice548(d){return fin548(d.amt)*C548.stake.dead*grow548(d)*fx548(d.cc);}
function sellPrice548(d){return fin548(d.amt)*C548.stake.sell*grow548(d)*fx548(d.cc);}
function sellWhy548(d){
 // Ревью 548: человека нет — выкупать не из чего (долю в ближайший месяц выкупят наследники); раньше продажа шла
 // из кошелька умершего.
 const p=who548(d.pid);if(!p||p.alive===false)return T548x.stake.sellGone;
 const need=fin548(d.amt)*C548.stake.sell*grow548(d)*fx548(d.cc,p.country);
 return fin548(p.privateCash)+.001<need?fill548(T548x.stake.sellWhy,{N:p.name},d.g):'';
}
function stakeSell548(id){
 const d=rd548()?.st?.find(x=>x.id===id);if(!d||d.st!=='on'||!on548())return false;
 const p=who548(d.pid);if(!p||p.alive===false||sellWhy548(d))return false;
 const v=sellPrice548(d);
 p.privateCash=Math.max(0,fin548(p.privateCash)-fin548(d.amt)*C548.stake.sell*grow548(d)*fx548(d.cc,p.country));
 s.cash+=v;d.st='sold';d.out=v;
 rec548(fill548(T548x.stake.sold,{N:d.name},d.g),fill548(T548x.stake.soldText,{N:d.name,K:d.kind,S:money548(v)},d.g),true);
 try{save();}catch(e){}
 return true;
}
// Месяц: выплаты, закрытие дела, выкуп после смерти. Зовётся внутри lifestyleBase282.monthlyFinance после месяца.
function stakeMonth548(){
 const z=rd548();if(!z||!z.st?.length||!adult548())return;
 const t=t548();
 for(const d of z.st){
  if(d.st!=='on')continue;
  const p=who548(d.pid);
  if(!p||p.alive===false){
   const v=deadPrice548(d);
   d.st='dead';d.out=v;s.cash+=v;if(Number.isFinite(s.clock.receiptFinance))s.clock.receiptFinance+=v;
   rec548(fill548(T548x.stake.dead,{N:d.name},d.g),fill548(T548x.stake.deadText,{N:d.name,K:d.kind,B:money548(v)},d.g),true);
   continue;
  }
  const v=divAt548(d,t),b=backAt548(d,t);
  if(v>0){s.cash+=v;d.got=fin548(d.got)+v;if(Number.isFinite(s.clock.receiptFinance))s.clock.receiptFinance+=v;}
  if(endEff548(d)!=null&&endEff548(d)<=t){
   d.st='closed';d.out=b;s.cash+=b;if(Number.isFinite(s.clock.receiptFinance))s.clock.receiptFinance+=b;
   rec548(fill548(T548x.stake.close,{N:d.name},d.g),fill548(T548x.stake.closeText,{N:d.name,K:d.kind,S:money548(fin548(d.amt)*fx548(d.cc)),B:money548(b)},d.g),true);
  }
 }
 // В сохранении — только идущие и последние десять закрытых.
 const live=z.st.filter(d=>d.st==='on'),old=z.st.filter(d=>d.st!=='on').slice(-10);
 if(live.length+old.length<z.st.length)z.st=[...old,...live];
}
function outerLines548(L){
 try{
  if(!L||L.minor||!Array.isArray(L.inc)||!on548()||!adult548())return L;
  const t=t548();
  for(const d of rd548()?.st||[]){
   const v=divAt548(d,t),b=backAt548(d,t);
   if(v>=.5)L.inc.push({id:'stake548',label:fill548(T548x.stake.line,{N:d.name}),v,note:fill548(T548x.stake.lineNote,{K:d.kind})});
   if(b>=.5)L.inc.push({id:'stake548',label:fill548(T548x.stake.closeLine,{N:d.name}),v:b,note:T548x.stake.closeNote});
  }
 }catch(e){console.error(e);}
 return L;
}
if(B548.lines27514)lines27514=function(...a){return outerLines548(B548.lines27514.apply(this,a));};
if(typeof lifestyleBase282==='object'&&lifestyleBase282&&typeof lifestyleBase282.monthlyFinance==='function'){
 const b=lifestyleBase282.monthlyFinance;
 lifestyleBase282.monthlyFinance=function(...a){
  const out=b.apply(this,a);
  try{if(on548()&&s&&!s.dead)stakeMonth548();}catch(e){console.error(e);}
  return out;
 };
}
if(B548.monthlyBudget)monthlyBudget=function(...a){
 const b=B548.monthlyBudget.apply(this,a);
 try{
  if(b&&on548()&&adult548()&&rd548()?.st?.length&&typeof at27514==='function'&&!(typeof quiet282!=='undefined'&&quiet282>0)){
   const v=at27514(1,()=>dueSum548());
   if(v>=.01){b.income=fin548(b.income)+v;if(Number.isFinite(b.free))b.free+=v;b.money548=v;}
  }
 }catch(e){console.error(e);}
 return b;
};
if(B548.forecast27514)forecast27514=function(n=6,...rest){
 const out=B548.forecast27514.call(this,n,...rest);
 try{
  if(on548()&&adult548()&&rd548()?.st?.length&&Array.isArray(out))for(const row of out){
   if(!Array.isArray(row.notes))continue;
   const r=at27514(row.k,()=>{let v=0,b=0;const t=t548();for(const d of rd548()?.st||[]){v+=divAt548(d,t);b+=backAt548(d,t);}return {v,b};});
   if(r.b>=.5)row.notes.push(fill548(T548x.stake.noteClose,{S:money548(r.b)}));
  }
 }catch(e){console.error(e);}
 return out;
};

// Окна
function stakeMenu548(){
 if(!s||!on548())return;
 const T=T548x.stake,z=rd548(),live=(z?.st||[]).filter(d=>d.st==='on'),opts=[];
 const young=s.age<18?T.young:'';
 for(const d of live)opts.push({label:fill548(T.row,{K:d.kind[0].toUpperCase()+d.kind.slice(1),N:d.name}),hint:fill548(T.rowHint,{S:money548(fin548(d.amt)*fx548(d.cc)),G:money548(d.got)}),fn:()=>myMenu548(d.id)});
 const C=cands548();
 for(const p of C){
  const g=p.gender==='f'?'f':'m',left=fin548(z?.no?.[p.id])>t548()?z.no[p.id]:0;
  const why=young||(live.length>=C548.stake.max?T.max:left?fill548(T.retry,{N:p.name,D:typeof since436==='function'?since436(left):date548(left)},g):'');
  opts.push({label:fill548(T.ask,{N:p.name}),hint:why||fill548(T.askHint,{K:kind548(p.id)}),disabled:!!why,why,fn:()=>putMenu548(p.id)});
 }
 opts.push({label:T.back,fn:()=>bankMenu548()});
 show(T.title,T.text+(C.length||live.length?'':' '+T.none),opts);
}
function putMenu548(pid){
 const p=who548(pid),T=T548x.stake;if(!p||!on548())return;
 const g=p.gender==='f'?'f':'m',kind=kind548(pid),E=E548(),cash=fin548(s.cash),P=askP548(p),n=fin548(rd548()?.ask?.[pid]);
 const opts=[];
 for(const k of C548.stake.put){
  const v=nice548(E*k),why=cash+.001<v?fill548(T.noCash,{S:money548(cash)}):'';
  const key='548|ask|'+pid+'|'+n+'|'+k;
  if(typeof chanceOpt436==='function')opts.push(chanceOpt436(fill548(T.put,{S:money548(v)}),key,P,ok=>{stakeOpen548(pid,v,ok);stakeMenu548();},{word:'согласится',why}));
 }
 opts.push({label:T.back,fn:()=>stakeMenu548()});
 const yp=Math.round(C548.stake.y*100)+'%';
 show(fill548(T.putTitle,{N:p.name}),fill548(T.putText,{N:p.name,K:kind,Y:yp,W:C548.stake.warm},g),opts);
}
function myMenu548(id){
 const d=rd548()?.st?.find(x=>x.id===id),T=T548x.stake;if(!d){stakeMenu548();return;}
 const nx=typeof at27514==='function'?at27514(1,()=>divAt548(d,t548())+backAt548(d,t548())):0;
 const why=sellWhy548(d),v=sellPrice548(d);
 const text=fill548(T.myText,{K:d.kind[0].toUpperCase()+d.kind.slice(1),S:money548(fin548(d.amt)*fx548(d.cc)),D:dateIn548(d.t0),G:money548(d.got)},d.g).replace(/ +\./g,'.')+' '+(nx>=.5?fill548(T.next,{S:money548(nx)}):T.nextZero)+'.';
 show(fill548(T.myTitle,{N:d.name}),text,[
  {label:fill548(T.sell,{S:money548(v)}),hint:why||fill548(T.sellHint,{N:d.name}),disabled:!!why,why,fn:()=>{stakeSell548(id);stakeMenu548();}},
  {label:T.back,fn:()=>stakeMenu548()}]);
}

// =====================================================================================================================
// 2. Банк одним окном
// =====================================================================================================================
function bankMenu548(){
 if(!s||!on548())return;
 const T=T548x.bank,n=(rd548()?.st||[]).filter(d=>d.st==='on').length,opts=[];
 const young=s.age<18?T548x.stake.young:'';
 if(typeof bankMenu==='function')opts.push({label:T.credit,hint:young||T.creditHint,disabled:!!young,why:young,fn:()=>bankMenu()});
 if(typeof depMenu455==='function')opts.push({label:T.dep,hint:T.depHint,fn:()=>depMenu455()});
 if(typeof creditMenu344==='function')opts.push({label:T.hist,hint:T.histHint,fn:()=>creditMenu344()});
 if(typeof investMenu378==='function')opts.push({label:T.inv,hint:T.invHint,fn:()=>investMenu378()});
 opts.push({label:n?fill548(T.stakeN,{N:n}):T.stake,hint:T.stakeHint,fn:()=>stakeMenu548()});
 opts.push({label:T.close,fn:()=>{if(typeof closeModal==='function')closeModal();}});
 show(T.title,T.text,opts);
}
if(B548.actionCatalog24)actionCatalog24=function(...a){
 const list=B548.actionCatalog24.apply(this,a);
 try{if(on548()&&Array.isArray(list))list.push({id:'bank548',group:'Деньги',label:T548x.bank.title,keywords:T548x.bank.find,reason:s&&s.age<18?T548x.bank.young:'',fn:bankMenu548});}catch(e){console.error(e);}
 return list;
};
if(B548.financeOpts2734)financeOpts2734=function(opts,...rest){
 const list=B548.financeOpts2734.call(this,opts,...rest);
 try{if(on548()&&adult548()&&Array.isArray(list))list.push({label:T548x.bank.finBtn,fn:bankMenu548});}catch(e){console.error(e);}
 return list;
};

// =====================================================================================================================
// 3. Кошельки людей мира при переезде в другую страну
// =====================================================================================================================
// Конец хода: у кого страна сменилась мимо пересчёта — деньги по курсу; у кого отметки нет — ставится (без пересчёта).
function wallets548(){
 if(!s||!Array.isArray(s.people))return;
 for(const p of s.people){
  if(!p||p.alive===false||p.id==='player'||!p.country||!countries[p.country])continue;
  const from=p.cc548;
  if(from&&from!==p.country&&countries[from]&&fin548(p.privateCash)>=C548.wallet.min)
   p.privateCash=fin548(p.privateCash)*fx548(from,p.country);
  if(p.cc548!==p.country)p.cc548=p.country;
 }
}
// Путь пересчитал деньги сам — отметка у тех, чья страна сменилась за вызов.
function retag548(fn){
 if(!on548()||!s||!Array.isArray(s.people))return fn();
 const before=new Map();for(const p of s.people)if(p&&p.cc548)before.set(p,p.country);
 try{return fn();}
 finally{try{for(const [p,cc] of before)if(p.country!==cc&&p.country)p.cc548=p.country;}catch(e){}}
}
// Переезд, где деньги пересчитаны не у всех: у кого страна сменилась, а деньги ровно пересчитаны по курсу (переезд
// с героем 68 — его дети, relocation68 finishMove16), — отметка; страна сменилась без пересчёта — пересчёт в конце месяца.
// Ребёнок, которого переезд увёз и пересчитал, а 446 или 275.81 вернули ко второму родителю (страна прежняя), — деньги
// снова в валюте его страны.
function retagMove548(fn){
 if(!on548()||!s||!Array.isArray(s.people))return fn();
 const hero0=s.country,before=new Map();
 for(const p of s.people)if(p&&p.cc548&&p.alive!==false)before.set(p,{cc:p.country,v:fin548(p.privateCash)});
 try{return fn();}
 finally{try{
  const hero1=s.country,near=(a,b)=>Math.abs(a-b)<=Math.max(.01,Math.abs(b)*1e-6);
  for(const [p,b] of before){
   const v=fin548(p.privateCash);
   if(p.country&&p.country!==b.cc){if(near(v,b.v*fx548(b.cc,p.country)))p.cc548=p.country;}
   else if(p.country===b.cc&&hero1!==hero0&&b.cc!==hero1&&b.v>=C548.wallet.min){
    const r=fx548(b.cc,hero1);
    if(Math.abs(r-1)>1e-6&&near(v,b.v*r))p.privateCash=b.v;
   }
  }
 }catch(e){}}
}
if(B548.completeFamilyMove17)completeFamilyMove17=function(...a){return retag548(()=>B548.completeFamilyMove17.apply(this,a));};
if(B548.moveOne431)moveOne431=function(...a){return retag548(()=>B548.moveOne431.apply(this,a));};
// Ревью 548: партнёр едет с вами (275.78 joinMate27578) — деньги пересчитывает сам; без отметки конец месяца
// пересчитывал их второй раз (418 955 ₽ → 2 350 € → 13 €).
if(B548.joinMate27578)joinMate27578=function(...a){return retag548(()=>B548.joinMate27578.apply(this,a));};
if(B548.finishMove16)finishMove16=function(...a){return retagMove548(()=>B548.finishMove16.apply(this,a));};
if(B548.finishTask)finishTask=function(t,...a){
 if(t&&t.kind==='inviteMove')return retag548(()=>B548.finishTask.call(this,t,...a));
 return B548.finishTask.call(this,t,...a);
};

// =====================================================================================================================
// Ход месяца, наследство, продолжение
// =====================================================================================================================
// Ревью 548: и в начале хода — переезды между месяцами (кнопкой, переезд партнёра chapter npcMove в rollYear): иначе
// доход месяца в новой валюте ложился к деньгам в прежней, и конец месяца пересчитывал по курсу и его.
if(B548.advanceMonth)advanceMonth=function(...a){
 try{if(on548()&&s&&!s.dead)wallets548();}catch(e){console.error(e);}
 const keep=Z548.inM,go=!!(s&&!s.dead&&s.clock);
 if(go)Z548.inM={s,T:s.clock.ticks};
 let out;
 try{out=B548.advanceMonth.apply(this,a);}
 finally{Z548.inM=keep;}
 try{if(on548()&&s&&!s.dead)wallets548();}catch(e){console.error(e);}
 return out;
};
// Наследство героя: доля — по цене выкупа (человека уже нет — по цене выкупа наследниками).
function price548(d){const p=who548(d.pid);return !p||p.alive===false?deadPrice548(d):sellPrice548(d);}
if(B548.rollYear)rollYear=function(...a){
 const out=B548.rollYear.apply(this,a);
 try{if(on548()&&s&&!s.dead)wallets548();}catch(e){console.error(e);}
 return out;
};
function value548(){let v=0;for(const d of rd548()?.st||[])if(d.st==='on')v+=price548(d);return v;}
if(B548.finalizePlayerEstate58)finalizePlayerEstate58=function(...a){
 try{
  const z=rd548();
  if(on548()&&s&&z?.st?.some(d=>d.st==='on')&&!(s.estates58&&s.estates58.finalized)){
   const v=value548();for(const d of z.st)if(d.st==='on'){d.out=price548(d);d.st='sold';}
   if(v>0){s.cash+=v;z.estate=v;}
  }
 }catch(e){console.error(e);}
 return B548.finalizePlayerEstate58.apply(this,a);
};
if(B548.estateNow27582)estateNow27582=function(...a){
 const v=on548()&&s?value548():0;
 if(!(v>0))return B548.estateNow27582.apply(this,a);
 const keep=s.cash;s.cash=keep+v;
 try{return B548.estateNow27582.apply(this,a);}finally{s.cash=keep;}
};
if(B548.transformLife274)transformLife274=function(F,O,...rest){
 const out=B548.transformLife274.call(this,F,O,...rest);
 try{if(F&&F!==O&&typeof F==='object')delete F.money548;}catch(e){}
 return out;
};
