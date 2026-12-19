'use strict';
// 351 «Что изменилось и почему» (тема Д14). Тексты и числа — fixes351-data.js.
//  1. Карточка «Что изменилось» за месяц: деньги, настроение, здоровье, усталость, люди — со стрелками и причинами.
//     Ход месяца (внешняя обёртка advanceMonth) на время месяца ставит на s.mood, s.health, s.cash и s.clock.fatigue
//     наблюдателей (свойства-аксессоры, после месяца — снова обычные поля, порядок полей тот же): каждое изменение
//     записывается с файлом, который его сделал (стек вызова → подпись src351). Деньги, списанные расчётом месяца
//     (внешняя обёртка monthlyFinance), раскладываются по строкам «Финансов» (lines27514 и debts27514(1) — те же, что
//     списывает месяц, считаются до месяца под calm282). Люди — разница тепла, доверия и напряжения за месяц, причина —
//     тот, кто звал rel. Итог — маленькое поле s.chg351, его пишет только ход месяца; продолжение 274 его снимает.
//     Вход — кнопка у часов («Июль: +12 400 ₽ · настроение ↑2»), «Найти действие».
//  2. «Почему настроение такое» — раскладка обычного уровня (moodBase27545) по слагаемым из тех же функций:
//     60 + черта mood.target + смысл (meaning2811: цели, ценности, одиночество, выгорание, волонтёрство 348, предел)
//     + деньги (moodMoney344: запас, заработок, просрочки, платежи, привычный уровень трат, предел). Сумма = база.
//     Вход — полоска «Настроение» в профиле, кнопка в карточке «Что изменилось».
//  3. Справка «?» в разделах: у заголовков панелей и в окнах «Финансы», «Моя работа», «Моя учёба», «Жильё и дорога»,
//     «Здоровье и страховка» — короткое пояснение правил (T351.helps).
//  4. Подсказка с эффектом у вариантов окон очереди без подсказки: вариант проигрывается на пробу (состояние s
//     снимается целиком и возвращается на место — те же объекты, тот же порядок полей; окна, отрисовка, сохранение,
//     таймеры заглушены, Math.random — свой генератор), разница и есть подсказка. Без случайных чисел — точно
//     («Настроение +2 · Нина: тепло +3 · −1 200 ₽ · 3 ч/нед.»), со случайными — три пробы: «Скорее всего: …» или
//     «Рискованно: …». Подписи вариантов не меняются.
//  5. Интерфейс по возрасту: ребёнку не показываются нагрузка, работа, своё жильё, деньги взрослого; панель, которая
//     появилась с возрастом, первые месяцы помечена «новое» (по s, без записи).
// Под navigator.webdriver без window.__chg351On всё выключено. Отрисовка и окна не пишут в s, случайные числа игры
// не тратятся.
const B351={};
for(const k of ['advanceMonth','monthlyFinance','show','render','resolvePending','transformLife274','actionCatalog24'])
 B351[k]=typeof window[k]==='function'?window[k]:null;
function on351(){
 if(!s)return false;
 try{if(navigator.webdriver&&!window.__chg351On)return false;}catch(e){}
 return true;
}
function fin351(v,d=0){v=Number(v);return Number.isFinite(v)?v:d;}
function fill351(t,o){return String(t||'').replace(/\{(\w+)\}/g,(m,k)=>o&&o[k]!=null?o[k]:m);}
function esc351(t){return typeof esc==='function'?esc(String(t??'')):String(t??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));}
function money351(v){try{return typeof money==='function'?money(v):String(Math.round(v));}catch(e){return String(Math.round(v));}}
function num351(v){
 const a=Math.abs(v),r=a<1?Math.round(a*10)/10:Math.round(a);
 return String(r).replace('.',',');
}
function sgn351(v){return (v>0?'+':v<0?'−':'')+num351(v);}
function arrow351(v){return v>0?'↑':v<0?'↓':'→';}
function monthName351(m,y){try{return months[((m%12)+12)%12]+' '+y;}catch(e){return String(y);}}
function monthShort351(m){try{return months[((m%12)+12)%12];}catch(e){return '';}}
function calm351(fn){return typeof calm282==='function'?calm282(fn):fn();}

// ---------- кто сдвинул число ----------
function stem351(stack){
 const lines=String(stack||'').split('\n');
 for(const l of lines){
  const m=/\/([\w.-]+?)\.js\b/.exec(l);if(!m)continue;
  const f=m[1];if(srcSkip351.some(x=>f.startsWith(x)))continue;
  return f;
 }
 return '';
}
function label351(stem){
 if(!stem)return T351.rest;
 for(const [p,l] of src351)if(stem.startsWith(p))return l;
 return T351.rest;
}
function here351(){
 const keep=Error.stackTraceLimit;
 try{Error.stackTraceLimit=14;return label351(stem351(new Error().stack));}
 catch(e){return T351.rest;}
 finally{Error.stackTraceLimit=keep;}
}

// ---------- 1. месяц ----------
let trk351=null;
function watch351(obj,key,bucket){
 const d=obj&&Object.getOwnPropertyDescriptor(obj,key);
 if(!d||!('value' in d)||!d.configurable||!d.writable)return null;
 let val=d.value;
 const get=function(){return val;};
 Object.defineProperty(obj,key,{configurable:true,enumerable:d.enumerable,get,
  set(v){const old=val;val=v;try{if(trk351&&typeof old==='number'&&typeof v==='number'&&Number.isFinite(old)&&Number.isFinite(v)&&v!==old)note351(bucket,v-old);}catch(e){}}});
 // Откат: если поле за месяц пересоздали (не наш get), берём то, что в нём сейчас, а не значение из замыкания.
 return ()=>{
  const cur=Object.getOwnPropertyDescriptor(obj,key);
  if(!cur)return;
  if(cur.get!==get){if(!('value' in cur))Object.defineProperty(obj,key,{value:obj[key],writable:true,configurable:true,enumerable:cur.enumerable});return;}
  Object.defineProperty(obj,key,{value:val,writable:true,configurable:true,enumerable:d.enumerable});
 };
}
function note351(bucket,d){
 const t=trk351;if(!t)return;
 if(bucket==='cash'&&t.mf>0){t.cashMF+=d;return;}
 const l=here351(),b=t.src[bucket];
 b[l]=(b[l]||0)+d;
}
function relWatch351(){
 const r0=typeof rel==='function'?rel:null;if(!r0)return null;
 const mine=function(p,delta,...rest){
  const t=trk351;let b=null;
  if(t&&p&&p.inner)b=[p.inner.affection,p.inner.trust,p.inner.strain];
  const out=r0.call(this,p,delta,...rest);
  try{
   if(t&&b&&p.inner&&p.id!=null){
    const mv=Math.abs(fin351(p.inner.affection)-fin351(b[0]))+Math.abs(fin351(p.inner.trust)-fin351(b[1]))+Math.abs(fin351(p.inner.strain)-fin351(b[2]));
    if(mv>0){const l=here351(),z=t.rel[p.id]??={};z[l]=(z[l]||0)+mv;}
   }
  }catch(e){}
  return out;
 };
 rel=mine;
 return ()=>{if(rel===mine)rel=r0;};
}
function plan351(){
 const out={inc:[],out:[],debt:0,minor:false};
 try{
  const L=calm351(()=>typeof at27514==='function'?at27514(1,lines27514):lines27514()); // 275.99: строки — на тике, который спишет месяц (T+1)
  if(L){out.minor=!!L.minor;
   for(const l of L.inc||[])if(fin351(l.v)>=.5)out.inc.push([l.label,fin351(l.v)]);
   for(const l of L.out||[])if(fin351(l.v)>=.5)out.out.push([l.label,fin351(l.v)]);}
 }catch(e){}
 try{
  if(!out.minor&&typeof debts27514==='function'){
   const D=calm351(()=>debts27514(1));
   for(const q of D||[]){const v=fin351(q.pays?.[0]);if(v>=.5){out.debt+=v;out.out.push([T351.debt+' · '+(q.name||''),v]);}}
  }
 }catch(e){}
 return out;
}
function peopleSnap351(){
 const m=new Map();
 for(const p of s.people||[])if(p&&p.id!=null)m.set(p.id,{a:fin351(p.inner?.affection),t:fin351(p.inner?.trust),st:fin351(p.inner?.strain),alive:p.alive!==false,role:p.role,inner:!!p.inner});
 return m;
}
function freeWeek351(){try{return typeof week276==='function'?fin351(week276().free):null;}catch(e){return null;}}
function trackMonth351(run){
 if(!on351()||trk351||!s.clock||s.dead||s.pending?.length||document.getElementById('modal')?.open)return run();
 const S0=s,C0=s.clock;
 const pre={cash:fin351(s.cash),mood:fin351(s.mood),health:fin351(s.health),fat:fin351(s.clock.fatigue),t:s.clock.ticks,
  y:s.year,m:s.clock.month,age:s.age,cc:s.country,log:s.log?.[0]||null};
 let plan=null,free=null,ppl=null;
 try{if(s.age>=6)plan=plan351();free=freeWeek351();ppl=peopleSnap351();}catch(e){}
 trk351={mf:0,cashMF:0,src:{cash:{},mood:{},health:{},fat:{}},rel:{}};
 const undo=[];
 try{
  for(const [o,k,b] of [[S0,'cash','cash'],[S0,'mood','mood'],[S0,'health','health'],[C0,'fatigue','fat']]){const u=watch351(o,k,b);if(u)undo.push(u);}
  const r=relWatch351();if(r)undo.push(r);
 }catch(e){console.error(e);}
 let out,t=trk351;
 try{out=run();}
 finally{
  for(const u of undo.reverse())try{u();}catch(e){console.error(e);}
  trk351=null;
  try{if(s===S0&&!s.dead&&s.clock&&s.clock.ticks!==pre.t){finish351(pre,t,plan,free,ppl);chip351();}}catch(e){console.error(e);}
 }
 return out;
}
function sortSrc351(o){
 return Object.entries(o||{}).filter(([,v])=>Math.abs(v)>=.05).sort((a,b)=>Math.abs(b[1])-Math.abs(a[1])).map(([l,v])=>[l,Math.round(v*100)/100]);
}
function finish351(pre,t,plan,free,ppl){
 const C=cfg351,z={v:1,t:s.clock.ticks,y:pre.y,m:pre.m,age:s.age,cc:s.country};
 const prev=s.chg351;
 // Деньги
 const post={cash:fin351(s.cash),mood:fin351(s.mood),health:fin351(s.health),fat:fin351(s.clock.fatigue)};
 const dc=post.cash-pre.cash,moved=s.country!==pre.cc;
 const M={d:Math.round(dc*100)/100,a:pre.cash,b:post.cash,moved};
 if(!moved){
  const other=sortSrc351(t.src.cash);
  if(plan&&!plan.minor&&(plan.inc.length||plan.out.length)){
   const net=plan.inc.reduce((n,x)=>n+x[1],0)-plan.out.reduce((n,x)=>n+x[1],0);
   const gap=t.cashMF-net;
   M.inc=plan.inc.sort((a,b)=>b[1]-a[1]).slice(0,C.lines).map(x=>[x[0],Math.round(x[1])]);
   M.out=plan.out.sort((a,b)=>b[1]-a[1]).slice(0,C.lines+1).map(x=>[x[0],Math.round(x[1])]);
   const extraIn=plan.inc.slice(C.lines).reduce((n,x)=>n+x[1],0),extraOut=plan.out.slice(C.lines+1).reduce((n,x)=>n+x[1],0);
   if(extraIn>=.5)M.inc.push([T351.rest,Math.round(extraIn)]);
   if(extraOut>=.5)M.out.push([T351.rest,Math.round(extraOut)]);
   if(Math.abs(gap)>=1)other.push([T351.calc,Math.round(gap*100)/100]);
  }else if(Math.abs(t.cashMF)>=.5)other.unshift([T351.calc,Math.round(t.cashMF*100)/100]);
  M.other=other.slice(0,8);
  if(other.length>8){const r=other.slice(8).reduce((n,x)=>n+x[1],0);if(Math.abs(r)>=.5)M.other.push([T351.rest,Math.round(r*100)/100]);}
  // пришло и ушло: строки месяца и разовое, сумма = разница
  let inS=(M.inc||[]).reduce((n,x)=>n+x[1],0),outS=(M.out||[]).reduce((n,x)=>n+x[1],0);
  for(const [,v] of M.other)if(v>0)inS+=v;else outS-=v;
  const fix=dc-(inS-outS);if(Math.abs(fix)>=.5){if(fix>0)inS+=fix;else outS-=fix;}
  M.in=Math.round(inS);M.out2=Math.round(outS);
 }
 z.cash=M;
 const part=(k,src)=>{
  const d=post[k]-pre[k],list=sortSrc351(src);
  const sum=list.reduce((n,x)=>n+x[1],0);if(Math.abs(d-sum)>=.05)list.push([T351.rest,Math.round((d-sum)*100)/100]);
  return {d:Math.round(d*100)/100,a:Math.round(pre[k]*100)/100,b:Math.round(post[k]*100)/100,src:list.slice(0,8)};
 };
 z.mood=part('mood',t.src.mood);z.health=part('health',t.src.health);z.fat=part('fat',t.src.fat);
 if(free!=null)z.fat.free=Math.round(free);
 // Люди
 const rows=[];
 if(ppl){
  for(const p of s.people||[]){
   if(!p||p.id==null)continue;
   const b=ppl.get(p.id);
   if(!b){if(p.alive!==false&&rows.filter(r=>r.k==='new').length<2&&s.age>=6)rows.push({id:p.id,k:'new',w:20});continue;}
   if(b.alive&&p.alive===false){rows.push({id:p.id,k:'lost',w:100});continue;}
   if(p.alive===false||!p.inner||!b.inner)continue;
   const da=fin351(p.inner.affection)-b.a,dt=fin351(p.inner.trust)-b.t,dst=fin351(p.inner.strain)-b.st;
   const w=Math.max(Math.abs(da),Math.abs(dt),Math.abs(dst));
   if(w<C.relMin)continue;
   const why=sortSrc351(t.rel[p.id])[0]?.[0]||'';
   rows.push({id:p.id,k:'rel',w,d:[Math.round(da),Math.round(dt),Math.round(dst)],why});
  }
 }
 z.ppl=rows.sort((a,b)=>b.w-a.w).slice(0,C.people);
 // Между месяцами: то, что изменили решения после прошлого месяца
 if(prev&&prev.end&&prev.end.t===pre.t&&prev.cc===pre.cc){
  const b={cash:Math.round((pre.cash-fin351(prev.end.cash))*100)/100,mood:Math.round((pre.mood-fin351(prev.end.mood))*100)/100,health:Math.round((pre.health-fin351(prev.end.health))*100)/100};
  if(Math.abs(b.cash)>=1||Math.abs(b.mood)>=.5||Math.abs(b.health)>=.5)z.between=b;
 }
 z.end={t:s.clock.ticks,cash:Math.round(post.cash*100)/100,mood:Math.round(post.mood*100)/100,health:Math.round(post.health*100)/100};
 s.chg351=z;
}
if(B351.advanceMonth)advanceMonth=function(...a){return trackMonth351(()=>B351.advanceMonth.apply(this,a));};
if(B351.monthlyFinance)monthlyFinance=function(...a){
 const t=trk351;if(t)t.mf++;
 try{return B351.monthlyFinance.apply(this,a);}finally{if(t)t.mf--;}
};
if(B351.transformLife274)transformLife274=function(F,O,...rest){
 const out=B351.transformLife274.call(this,F,O,...rest);
 try{if(F&&F!==O)delete F.chg351;}catch(e){console.error(e);}
 return out;
};

// ---------- карточка «Что изменилось» ----------
function relText351(r){
 if(r.k==='new')return T351.newPerson;
 if(r.k==='lost')return T351.lost;
 const L=T351.rel,parts=[];
 [['affection',r.d[0]],['trust',r.d[1]],['strain',r.d[2]]].forEach(([k,v])=>{if(Math.abs(v)>=1)parts.push(L[k]+' '+arrow351(v)+num351(v));});
 return parts.join(', ');
}
function personName351(id){
 const p=(s.people||[]).find(x=>x.id===id);if(!p)return '';
 let role='';try{role=typeof kinLabel2757==='function'?kinLabel2757(p):'';}catch(e){}
 return p.name+(role?' · '+String(role).toLowerCase():'');
}
function moneyRow351(M){
 if(!M)return null;
 const v=M.d;
 if(M.moved)return {label:T351.rows.money,value:money351(M.b),note:T351.moneyCountry}; /* валюты не смешиваем: было — в прежней */
 return {label:T351.rows.money,value:money351(M.a)+' → '+money351(M.b)+' · '+(v>0?'+':v<0?'−':'')+money351(Math.abs(v)),
  note:M.in!=null?fill351(T351.moneyNote,{X:money351(M.in),Y:money351(M.out2)}):''};
}
function numRow351(label,P,unit=''){
 if(!P)return null;
 const top=(P.src||[]).filter(x=>Math.abs(x[1])>=.5).slice(0,2).map(x=>x[0].toLowerCase()+' '+sgn351(x[1])).join(', ');
 /* 275.99: значения и разница — с одной точностью: мелкий сдвиг — с десятыми («68,6 → 68,2 · ↓0,4»), остальное — целыми, разница — округлённых */
 const one=Math.abs(P.d)<1,f=v=>one?String(Math.round(fin351(v)*10)/10).replace('.',','):String(Math.round(fin351(v)));
 const d=one?Math.round(fin351(P.d)*10)/10:Math.round(fin351(P.b))-Math.round(fin351(P.a));
 return {label,value:f(P.a)+' → '+f(P.b)+' · '+(Math.abs(d)<.05?T351.same:arrow351(d)+num351(d))+unit,note:top};
}
function chgCardData351(){
 const z=s.chg351;if(!z)return null;
 const rows=[],more=[];
 if((s.age>=6||Math.abs(z.cash?.d||0)>=1)&&z.cc===s.country)rows.push(moneyRow351(z.cash));
 const fr=numRow351(T351.rows.fat,z.fat);if(fr&&z.fat.free!=null)fr.note=z.fat.free>=0?fill351(T351.free,{X:z.fat.free}):fill351(T351.short,{X:-z.fat.free});
 rows.push(numRow351(T351.rows.mood,z.mood),numRow351(T351.rows.health,z.health),fr);
 for(const r of z.ppl||[]){const n=personName351(r.id);if(n)rows.push({label:n,value:relText351(r),note:r.why?r.why.toLowerCase():''});}
 if(z.between){
  const b=z.between,parts=[];
  if(Math.abs(b.cash)>=1)parts.push((b.cash>0?'+':'−')+money351(Math.abs(b.cash)));
  if(Math.abs(b.mood)>=.5)parts.push(T351.rows.mood.toLowerCase()+' '+arrow351(b.mood)+num351(b.mood));
  if(Math.abs(b.health)>=.5)parts.push(T351.rows.health.toLowerCase()+' '+arrow351(b.health)+num351(b.health));
  if(parts.length)rows.push({label:T351.rows.between,value:parts.join(', '),note:''});
 }
 const M=z.cash;
 if(M&&!M.moved&&z.cc===s.country&&(M.inc||M.other)){
  const t=[];
  if(M.inc?.length)t.push(T351.inc+': '+M.inc.map(x=>x[0]+' +'+money351(x[1])).join(', ')+'.');
  if(M.out?.length)t.push(T351.out+': '+M.out.map(x=>x[0]+' −'+money351(x[1])).join(', ')+'.');
  if(M.other?.length)t.push(T351.other+': '+M.other.map(x=>x[0]+' '+(x[1]>0?'+':'−')+money351(Math.abs(x[1]))).join(', ')+'.');
  if(t.length)more.push({title:T351.more.money,text:t.join(' ')});
 }
 const srcText=P=>(P?.src||[]).map(x=>x[0]+' '+sgn351(x[1])).join(', ');
 if(z.mood?.src?.length)more.push({title:T351.more.mood,text:srcText(z.mood)+'.'});
 if(z.health?.src?.length)more.push({title:T351.more.health,text:srcText(z.health)+'.'});
 if(z.fat?.src?.length)more.push({title:T351.more.fat,text:srcText(z.fat)+'.'});
 return {z,rows:rows.filter(Boolean),more};
}
function chgMenu351(){
 if(!s)return;
 const d=chgCardData351();
 const opts=[
  {label:T351.btnMood,fn:()=>moodMenu351()},
  ...(s.age>=6&&typeof financeMenu==='function'?[{label:T351.btnFin,fn:()=>financeMenu()}]:[]),
  {label:T351.btnClose,fn:()=>{}}
 ];
 if(!d)return show(fill351(T351.title,{M:''}).replace(/ · $/,''),T351.empty,opts);
 const title=fill351(T351.title,{M:monthName351(d.z.m,d.z.y)});
 if(typeof nextCard273!=='undefined'){
  nextCard273={kind:'chg351',area:'Жизнь',title,h2:'hide',build:()=>({rows:d.rows,need:[],more:d.more,main:[T351.btnMood],foot:[T351.btnClose],text:false,sub:T351.sub,mainSecondary:true,moreHint:''})};
  try{return show(title,'',opts);}finally{nextCard273=null;}
 }
 return show(title,T351.sub+' '+d.rows.map(r=>r.label+': '+r.value).join('; '),opts);
}
function chipText351(){
 const z=s?.chg351;if(!z)return '';
 const bits=[];
 if(z.cash&&!z.cash.moved&&z.cc===s.country&&Math.abs(z.cash.d)>=1&&s.age>=6)bits.push((z.cash.d>0?'+':'−')+money351(Math.abs(z.cash.d)));
 if(z.mood&&Math.abs(z.mood.d)>=.5)bits.push(T351.rows.mood.toLowerCase()+' '+arrow351(z.mood.d)+num351(z.mood.d));
 else if(z.health&&Math.abs(z.health.d)>=.5)bits.push(T351.rows.health.toLowerCase()+' '+arrow351(z.health.d)+num351(z.health.d));
 if(!bits.length)return monthShort351(z.m)+': '+T351.same;
 return fill351(T351.chip,{M:monthShort351(z.m),X:bits.join(' · ')});
}

// ---------- 2. «Почему настроение такое» ----------
function traitNames351(){
 try{
  const ids=(s.character43?.ids||[]).filter(id=>fin351(traitFx2772?.[id]?.['mood.target'])!==0);
  return ids.map(id=>(characterCatalog43.find(t=>t.id===id)||{}).name).filter(Boolean).join(', ');
 }catch(e){return '';}
}
function moodParts351(){
 const P=T351.mood.parts,rows=[];
 const add=(k,label,v)=>{if(Number.isFinite(v)&&Math.abs(v)>1e-9)rows.push({k,label,v});};
 let T=null;try{T=moodBase27545();}catch(e){return null;}
 const base=typeof mood27545==='object'?fin351(mood27545.base,60):60;
 rows.push({k:'base',label:P.base,v:base});
 try{if(typeof traitsOn2772==='function'&&traitsOn2772()&&typeof trait2772==='function')add('trait',fill351(P.trait,{L:traitNames351()||'—'}),fin351(trait2772(s,'mood.target')));}catch(e){}
 // смысл: те же слагаемые, что meaning2811 (и прибавка волонтёрства 348), потом — предел
 try{
  if(typeof meaning2811==='function'){
   const total=fin351(meaning2811()),M=typeof habits2811Cfg==='object'?habits2811Cfg.meaning:null;
   let raw=0;const pre=rows.length;
   if(M&&s.age>=16&&!s.dead){
    const g=Math.min(M.goalMax,(typeof active296==='function'?active296().length:0)*M.goal);add('goals',P.goals,g);raw+=g;
    if(typeof traitsOn2811==='function'&&traitsOn2811()&&typeof values2772==='function'&&typeof valueMet2811==='function'){
     values2772(s).forEach((k,i)=>{const ok=valueMet2811(k),nm=(typeof valueNames2772==='object'&&valueNames2772[k])||k;
      if(ok===true){add('value',fill351(P.value,{L:nm}),M.value);raw+=M.value;}
      else if(ok===false&&i===0){add('miss',fill351(P.miss,{L:nm}),M.miss);raw+=M.miss;}});
    }
    if(typeof lonely2811==='function'&&lonely2811()){add('lonely',P.lonely,M.lonely);raw+=M.lonely;}
    if(typeof burnOn2811==='function'&&burnOn2811()){const b=fin351(habits2811Cfg.burn?.mood);add('burn',P.burn,b);raw+=b;}
    if(typeof meaning348==='function'){const v=fin351(meaning348());add('vol',P.vol,v);raw+=v;}
   }
   const cap=total-raw;if(Math.abs(cap)>1e-9)add(Math.abs(cap)>=.05?'meanCap':'round',cap>0?P.meanFloor:P.meanCap,cap);
   void pre;
  }
 }catch(e){}
 // деньги: moodMoney344 отдаёт свои части
 try{
  if(typeof moodMoney344==='function'){
   const r=moodMoney344(),p=r?.parts||{};let raw=0;
   for(const k of ['cush','inc','late','heavy','below']){const v=fin351(p[k]);add(k,P[k],v);raw+=v;}
   const cap=fin351(r?.v)-raw;if(Math.abs(cap)>1e-9)add(Math.abs(cap)>=.05?'moneyCap':'round',cap>0?P.moneyFloor:P.moneyCap,cap);
  }
 }catch(e){}
 const sum=rows.reduce((n,r)=>n+r.v,0);
 if(Number.isFinite(T)&&Math.abs(T-sum)>1e-9)rows.push({k:'rest',label:P.rest,v:T-sum});
 return {T,rows};
}
function moodMenu351(){
 if(!s)return;
 const W=T351.mood,R=moodParts351();
 const opts=[...(s.chg351?[{label:fill351(T351.title,{M:monthName351(s.chg351.m,s.chg351.y)}),fn:()=>chgMenu351()}]:[]),{label:T351.btnClose,fn:()=>{}}];
 if(!R)return show(W.title,W.sub,opts);
 const k=typeof mood27545==='object'?fin351(mood27545.k,.04):.04,m=fin351(s.mood),step=(R.T-m)*k;
 const rows=[{label:W.now,value:num351(m)},{label:W.base,value:num351(R.T)},
  {label:W.pull,value:fill351(W.pullText,{X:num351(k*100),Y:sgn351(step)})}];
 const vis=R.rows.filter(r=>r.k!=='base'&&r.k!=='round'&&Math.abs(r.v)>=.05);
 const up=vis.filter(r=>r.v>0).sort((a,b)=>b.v-a.v),down=vis.filter(r=>r.v<0).sort((a,b)=>a.v-b.v);
 const list=a=>a.map(r=>r.label.charAt(0).toLowerCase()+r.label.slice(1)+' '+sgn351(r.v)).join(', ');
 rows.push({label:W.down,value:down.length?list(down):W.none});
 rows.push({label:W.up,value:up.length?list(up):W.none});
 const parts=R.rows.filter(r=>r.k==='base'||r.k!=='round'&&Math.abs(r.v)>=.05).map(r=>r.label+' '+(r.k==='base'?num351(r.v):sgn351(r.v))).join('; ');
 const more=[{title:W.base,text:parts+'. Итого '+num351(R.T)+'.'}];
 const z=s.chg351;
 if(z&&z.mood?.src?.length)more.push({title:W.last+' · '+monthName351(z.m,z.y),text:z.mood.src.map(x=>x[0]+' '+sgn351(x[1])).join(', ')+'.'});
 if(typeof nextCard273!=='undefined'){
  nextCard273={kind:'mood351',area:'Жизнь',title:W.title,h2:'hide',build:()=>({rows,need:[],more,main:[],foot:[T351.btnClose],text:false,sub:W.sub,mainSecondary:true,moreHint:''})};
  try{return show(W.title,'',opts);}finally{nextCard273=null;wide351();}
 }
 return show(W.title,W.sub+' '+parts,opts);
}
/* 275.99: колонка подписей не рвёт слова («Как возвращается») — шире по самому длинному слову */
function wide351(){
 const put=()=>{try{for(const r of document.querySelectorAll('#modal .row273'))r.classList.add('w351');}catch(e){}};
 put();try{queueMicrotask(put);}catch(e){}
}
if(B351.actionCatalog24)actionCatalog24=function(...a){
 const list=B351.actionCatalog24.apply(this,a);
 try{if(on351()){
  list.push({id:'chg351',group:'Жизнь',label:'Что изменилось за месяц',keywords:'изменения месяц итоги деньги настроение здоровье',reason:s.chg351?'':T351.empty,fn:chgMenu351});
  list.push({id:'mood351',group:'Жизнь',label:'Почему настроение такое',keywords:'настроение почему причины смысл',reason:'',fn:moodMenu351});
 }}catch(e){console.error(e);}
 return list;
};

// ---------- 4. подсказка с эффектом: пробный прогон варианта ----------
let inQ351=0,dry351=0;
if(B351.resolvePending)resolvePending=function(...a){inQ351++;try{return B351.resolvePending.apply(this,a);}finally{inQ351--;}};
function snap351(root){
 const seen=new Map(),st=[root];
 while(st.length){
  const o=st.pop();if(seen.has(o))continue;
  const a=Array.isArray(o),keys=a?null:Object.keys(o),vals=a?o.slice():keys.map(k=>o[k]);
  seen.set(o,{a,keys,vals});
  for(const v of vals)if(v&&typeof v==='object'&&!seen.has(v))st.push(v);
 }
 return seen;
}
function back351(seen){
 for(const [o,r] of seen){
  if(r.a){if(o.length!==r.vals.length)o.length=r.vals.length;for(let i=0;i<r.vals.length;i++)if(o[i]!==r.vals[i])o[i]=r.vals[i];continue;}
  const now=Object.keys(o);let same=now.length===r.keys.length;
  if(same)for(let i=0;i<now.length;i++)if(now[i]!==r.keys[i]){same=false;break;}
  if(!same){
   // Набор полей изменился: поля пересоздаются по порядку; поле-наблюдатель месяца (аксессор) — тем же дескриптором.
   const ds=Object.getOwnPropertyDescriptors(o);
   for(const k of now)delete o[k];
   for(let i=0;i<r.keys.length;i++){const k=r.keys[i],dk=ds[k];if(dk&&dk.get)Object.defineProperty(o,k,dk);o[k]=r.vals[i];}
  }
  else for(let i=0;i<r.keys.length;i++)if(o[r.keys[i]]!==r.vals[i])o[r.keys[i]]=r.vals[i];
 }
}
function meas351(){
 return {mood:fin351(s.mood),health:fin351(s.health),cash:fin351(s.cash),fat:fin351(s.clock?.fatigue),grades:s.school?fin351(s.school.grades):null,
  tasks:new Set((s.clock?.tasks||[]).map(t=>t.id)),
  ppl:new Map((s.people||[]).filter(p=>p&&p.inner).map(p=>[p.id,[fin351(p.inner.affection),fin351(p.inner.trust),fin351(p.inner.strain)]]))};
}
/* 275.99: у родни — роль словом, как в разговоре, и имя: «Мама — Нина», «Брат — Олег» (не «Мать») */
const who351Words={'Мать':'Мама','Отец':'Папа'};
function who351(p){
 try{if(typeof relative2757==='function'&&relative2757(p)&&typeof kinLabel2757==='function'){let l=String(kinLabel2757(p)||'');if(l){l=l.charAt(0).toUpperCase()+l.slice(1);l=who351Words[l]||l;const g=(typeof given27536==='function'?given27536(p):'')||String(p.name||'').split(' ')[0];return g?l+' — '+g:l;}}}catch(e){}
 return p.name;
}
function diff351(a){
 const d={};
 const r=v=>Math.round(v);
 if(Math.abs(s.mood-a.mood)>=.5)d.mood=r(fin351(s.mood)-a.mood);
 if(Math.abs(s.health-a.health)>=.5)d.health=r(fin351(s.health)-a.health);
 if(Math.abs(fin351(s.clock?.fatigue)-a.fat)>=.5)d.fat=r(fin351(s.clock.fatigue)-a.fat);
 if(Math.abs(fin351(s.cash)-a.cash)>=1)d.cash=Math.round(fin351(s.cash)-a.cash);
 if(a.grades!=null&&s.school&&Math.abs(fin351(s.school.grades)-a.grades)>=.5)d.grades=r(fin351(s.school.grades)-a.grades);
 let h=0,dur=0;
 for(const t of s.clock?.tasks||[])if(!a.tasks.has(t.id)&&t.state!=='cancelled'&&fin351(t.hours)>0){h+=fin351(t.hours);dur=Math.max(dur,fin351(t.duration));}
 if(h>0){d.hours=Math.round(h*10)/10;if(dur>0)d.dur=Math.round(dur);}
 const rel=[];
 for(const p of s.people||[]){
  if(!p||!p.inner)continue;const b=a.ppl.get(p.id);if(!b)continue;
  const v=[fin351(p.inner.affection)-b[0],fin351(p.inner.trust)-b[1],fin351(p.inner.strain)-b[2]];
  let k=-1,w=0;v.forEach((x,i)=>{if(Math.abs(x)>=.5&&Math.abs(x)>Math.abs(w)){k=i;w=x;}});
  if(k>=0)rel.push([who351(p),k,Math.round(w)]);
 }
 rel.sort((x,y)=>Math.abs(y[2])-Math.abs(x[2]));
 if(rel.length)d.rel=rel.slice(0,2);
 return d;
}
function seeded351(seed){
 let a=(seed*2654435761+351)>>>0;const g=function(){a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return((t^(t>>>14))>>>0)/4294967296;};
 // Пробы со случайностью: «везёт» (все броски малые), «не везёт» (большие), середина — так видны крайние исходы
 // порогов «Math.random()<p». После 200 бросков — обычный поток (циклы вида while(Math.random()<x) кончаются).
 const fix={low:.03,high:.97,mid:.5}[seed];if(fix==null)return g;
 let n=0;return function(){n++;return n>200?g():Math.min(.999,Math.max(.001,fix+(n%7)*.001));};
}
// Состояние страницы (верхние let/var файлов игры на 351): проба возвращает их значения — иначе, например,
// queuedDecisionLog24 (navigation24) «съедался» пробной записью, а nextCard273 — пробным окном-карточкой.
// Список — node tools/pagevars351.js (все верхние let/var страницы, verify351 сверяет); новая переменная — пересобрать.
const pageVars351='s tab modalFns toastTimer receiptDepth clockStamp clockCarry selectingChoice storageWarning manualSave loadedSave skipBackupParse275 watchMain275 saveIssue275 compressionOff275 compressionWarned275 writes275 unsavedId275 loading275 deferredSave275 paintQueued275 startupBackup275 switchAllowed275 restoreIds275 skipReceipt275 importWithoutBackup275 nameReservations namesLife executingCommand05 renderedLife renderedTab scrollMemory financeWorkRestricted16 nextDetail20 queuedDecisionLog24 creatingLife33 visualSerial33 creationPortrait36 petArtSerial38 debtAllowance40 allocationRow40 billsChecking61 repairingAddress62 contactView64 pinQuery64 modalFrames38 modalChoosing38 modalCandidate38 modalRestoring38 modalParent38 dossierSection88 timelineFilter88 atlasCountry89 atlasCity89 treeRoot90 treeLife90 treeZoom90 treeDepth90 treeHidden90 tutorialLayoutFrame180 vacancyQuery180 storyDraft189 saveTarget264 saveTimer264 UNIT_K265 futurePlan269 filmTitles269 familyPathKind270 familyMoveDepth270 talkCtxSoc270 storyLegacy271 storyDraft271 premiereCatalog271 premierePlan271 teen271 startCtx271 stripPlaced272 tripHook272 kidsStageCache2722 continuing274 continueCache274 quiet27913 progCount2791 uniCount2791 byCountryCount2791 catalogFiltersOpen2791 memo27371 gift27371 dateNote2755 teenTick2755 moveHere27512 graphCache2757 option27522 choice27522 projChoice27522 resolving27522 circleCtx27522 finishing27522 draft27519 guestState27517 ctxCache27527 chipMem27527 touchCtx27527 kidForce27526 extraHost27523 nextCard273 card273 ctx273 seq273 begin2753 auto2753 panelFns2732 vacFiltersOpen2732 at27514Cash view27525 more27525 keep27525 taskNow2752 changesTime27532 renderWeek276 ctx277 suppressed277 time277 declining277 absorbJob277 museumIndex277m dishIndex277m who277m lastInvite277m own277 skip277 skipWhy277 gateBusy277 ordStop277 inMonth277 stepCtx277 helpOpen277 busy27534 actions2771 noThought2771 busy282 quiet282 fc282 at27536 oldLife27536 familyMove27536 charge283 aug283 stay284 inMonth284 year2772 inIncident2772 quarrel27547 plays286Cache playIndex286 pets291Busy pets291InMonth leaveDraft291 leaveChoice291 ctx27545 rentMate288 small27553 cacheSeed294 cache294 eurCache294 raw294 starting294 carry294 rest294 fc294 month294 pen294 depCashFix294 cash294 cur27561 fcPar27563 busy2831 sim2831 in2831 fc2831 offers297Pass ensuring300 slack300 jobsAvg299 bg299 pass299 init299 on301 fcLiv301 space27566Ready fcStudy67 fcHost67 fcPocket67 in302_27567 holdHome27569 gen305 mark307 draft307 ctx307 again307 kidsMemo308 finaleMemo309 finaleH309 inv316 pay27573 force27573 held27573 langPlan2738 langSkipMenu2738 mute27570 lastC27574 pointsIds27574 fcMemo27576 fc27576 mb27576 last2581 noK2943 kYear2943 noNu2943 depth2737 month2737 draft2737 ctx2737 old27577 month27578 draft27578 cur27578 grades27578 pend27578 render75 real75 win75 teachN75 estate75 bridge75 month27579 jeal27579 draft27580 fcPc27581 active27582 draft27582 fund27582 own27583 home27583 note27584 month27584 skip27584 fieldSpecsCache318 nb318Cache memo318 fling85 fc322 cp88 noSplit88 accept88 phase278 occ278 ask2781 care2781 adv325 fc325 tx326 quiet327 lastBack327 ctx329 calc329 base329 closing330 sell330 forced330 roll281 flare281 fcDebt92 phase333 genCache333 shockCache333 base93 fc93 ask93kind cur337 farMemo339 farOn339 noSvc95 tired95 blow95 far95m subj95 farOn95 mode340 offering340 jubHost340 draft343 tx343 ign343 mortDepth344 moodMemo344 busy344 taxMemo344 inMonth344 noInv96 draft348 cv348 fcTax97 cash097 expelFc97 subj97 low97 in347_350 cap359 draft359 in359 fcd359 petSexCache3691 pend375 wedMute375 forgot375 k90 life306 hint306 busy306'.split(' '); /* 359: + cap359 draft359 in359 fcd359 */ /* 370: + petSexCache3691 (fixes3691.js, 369.1) */
let pageList351=null;
function pageAcc351(){
 if(pageList351)return pageList351;
 pageList351=[];
 for(const n of pageVars351){
  try{const get=new Function('return '+n),set=new Function('v',n+'=v');get();pageList351.push([n,get,set]);}catch(e){}
 }
 return pageList351;
}
// Черновики окон (объекты, которые меняют на месте) — копией JSON: проба кнопки настройки сдвигает их (draft315).
const drafts351=['draft315','draft345','draft329','draft27519','draft287','draft328','draft27582','view27525'];
let draftList351=null,winList351=null;
function draftAcc351(){
 if(draftList351)return draftList351;
 draftList351=[];
 for(const n of drafts351)try{const get=new Function('return '+n);get();draftList351.push(get);}catch(e){}
 return draftList351;
}
// Ключи window с «__» — один раз на окно (Object.keys(window) — заметная доля пробы на телефоне); новые ключи,
// появившиеся за пробы, снимает winSweep351 в конце окна.
function winKeys351(fresh){if(fresh||!winList351)winList351=Object.keys(window).filter(k=>k.startsWith('__'));return winList351;}
function winSweep351(){const known=new Set(winList351||[]);for(const k of Object.keys(window))if(k.startsWith('__')&&!known.has(k))try{delete window[k];}catch(e){}}
function pageSnap351(){
 const v=[];for(const [,get] of pageAcc351())try{v.push(get());}catch(e){v.push(undefined);}
 const w={};for(const k of winKeys351())w[k]=window[k];
 const dr=draftAcc351().map(get=>{try{const o=get();return o&&typeof o==='object'?[o,JSON.stringify(o)]:null;}catch(e){return null;}});
 return {v,w,dr};
}
function pageBack351(P){
 const A=pageAcc351();
 for(let i=0;i<A.length;i++)try{if(A[i][1]()!==P.v[i])A[i][2](P.v[i]);}catch(e){}
 for(const k in P.w)if(window[k]!==P.w[k])try{window[k]=P.w[k];}catch(e){}
 for(const x of P.dr||[]){
  if(!x)continue;const [o,j]=x;
  try{if(JSON.stringify(o)!==j){const v=JSON.parse(j);if(Array.isArray(o)){o.length=0;o.push(...v);}else{for(const k of Object.keys(o))delete o[k];Object.assign(o,v);}}}catch(e){}
 }
}
const quietFns351=['show','render','save','toast','closeModal','resolvePending','settleChoice','flushSave264','setTimeout','setInterval','requestAnimationFrame','queueMicrotask','confirm','alert','prompt','open'];
function tryFn351(fn,seed){
 const S0=s,seen=snap351(S0),a=meas351(),keep={},rnd=Math.random,page=pageSnap351();let calls=0,nav=0,err=null,d=null;
 for(const k of quietFns351)keep[k]=window[k];
 const keepAM=window.advanceMonth,keepRY=window.rollYear;
 const g=seeded351(seed),T=trk351;
 dry351++;trk351=null; // проба не пишет в учёт месяца
 try{
  for(const k of quietFns351)window[k]=k==='show'?function(){nav++;}:function(){return k==='confirm'?false:k==='setTimeout'||k==='setInterval'?0:undefined;};
  window.advanceMonth=window.rollYear=function(){throw new Error('dry351');};
  Math.random=function(){calls++;return g();};
  try{fn();}catch(e){err=e;}
  if(s===S0&&!err)d=diff351(a);
 }finally{
  Math.random=rnd;
  for(const k of quietFns351)window[k]=keep[k];
  window.advanceMonth=keepAM;window.rollYear=keepRY;
  try{
   if(s!==S0)s=S0;
   back351(seen);
  }catch(e){console.error(e);}
  finally{
   try{pageBack351(page);}catch(e){console.error(e);}
   trk351=T;dry351--;
  }
 }
 return {d,calls,nav,err};
}
function fmtHint351(list,rnd=false){
 // list — результаты проб; одинаковые — точно, разные — «скорее всего» или «рискованно»
 const H=T351.hint,keys=['mood','health','fat','grades','cash','hours','rel'];
 const same=list.every(x=>JSON.stringify(x)===JSON.stringify(list[0]));
 const part=(k,v)=>{
  if(k==='mood')return fill351(H.mood,{X:sgn351(v)});
  if(k==='health')return fill351(H.health,{X:sgn351(v)});
  if(k==='fat')return fill351(H.fat,{X:sgn351(v)});
  if(k==='grades')return fill351(H.grades,{X:sgn351(v)});
  if(k==='cash')return (v>0?'+':'−')+money351(Math.abs(v));
  return '';
 };
 const first=list[0];
 const one=d=>{
  const out=[];
  for(const k of keys){
   if(d[k]==null)continue;
   if(k==='hours')out.push(d.dur?fill351(H.hoursFor,{X:num351(d.hours),Y:d.dur}):fill351(H.hours,{X:num351(d.hours)}));
   else if(k==='rel')for(const [n,i,v] of d.rel)out.push(fill351(H.rel,{N:n,L:T351.rel[['affection','trust','strain'][i]],X:sgn351(v)}));
   else out.push(part(k,d[k]));
  }
  return out;
 };
 if(same){const o=one(first);return o.length?(rnd?T351.hint.likely:'')+o.join(' · '):'';}
 // случайный исход: по каждому числу — диапазон; знак везде один — «скорее всего», иначе — «рискованно»
 let risky=false;const out=[];
 for(const k of ['mood','health','fat','grades','cash']){
  const v=list.map(x=>x[k]??0);if(v.every(x=>x===0))continue;
  const lo=Math.min(...v),hi=Math.max(...v);
  if(lo<0&&hi>0||v.some(x=>x===0))risky=true;
  if(lo===hi)out.push(part(k,lo));
  else if(k==='cash')out.push(part(k,lo)+'…'+part(k,hi));
  else out.push(part(k,lo)+'…'+sgn351(hi));
 }
 const r0=one(first).filter((x,i,arr)=>/ч\/нед/.test(x)||/: /.test(x));
 out.push(...r0);
 if(!out.length)return '';
 return (risky?T351.hint.risky:T351.hint.likely)+out.join(' · ');
}
const navRe351=/^(Закрыть|Назад|Позже|Отложить|Подумать|Не сейчас|Подробнее|Карточка|Открыть|Перейти)/;
function hints351(opts){
 // без подсказки или с подсказкой словами (без чисел) — к словам допишутся числа
 const words=o=>o.hint&&typeof o.hint==='string'&&!/\d/.test(o.hint);
 // Кнопки настройки (keep:true, «Что поменять» карточки 273) меняют черновик окна — их не проигрываем.
 let settings=[];
 try{if(typeof nextCard273!=='undefined'&&nextCard273&&typeof nextCard273.build==='function')settings=nextCard273.build()?.settings||[];}catch(e){settings=[];}
 const isSet=l=>settings.length&&(typeof is273==='function'?is273(l,settings):settings.includes(l));
 const cand=opts.filter(o=>o&&(!o.hint||words(o))&&!o.disabled&&!o.hidden&&!o.keep&&!o.noTry351/* 354: вариант с броском — проба показала бы исход */&&typeof o.fn==='function'&&!navRe351.test(String(o.label||''))&&!isSet(String(o.label||'')));
 if(!cand.length||cand.length>cfg351.hintMax)return opts;
 const t0=Date.now(),res=new Map(),over=()=>Date.now()-t0>cfg351.hintBudget;
 winKeys351(true);
 try{
  for(const o of cand){
   if(over())break;
   let r=tryFn351(o.fn,1);
   if(r.err||!r.d||r.nav)continue;
   const list=[r.d];
   if(r.calls>0){for(const sd of ['low','high','mid']){if(over()){list.length=0;break;}const q=tryFn351(o.fn,sd);if(q.err||!q.d){list.length=0;break;}list.push(q.d);}}
   if(!list.length)continue;
   const h=fmtHint351(list,r.calls>0);if(h)res.set(o,h);
  }
 }finally{winSweep351();}
 if(!res.size)return opts;
 return opts.map(o=>res.has(o)?{...o,hint:o.hint?o.hint+' · '+res.get(o):res.get(o)}:o);
}
if(B351.show)show=function(title,text,opts,...more){
 let help=null;
 try{
  if(on351()&&!dry351&&s&&!s.dead){
   if(inQ351>0&&Array.isArray(opts))opts=hints351(opts);
   help=helpFor351(title);
  }
 }catch(e){console.error(e);}
 const out=B351.show.call(this,title,text,opts,...more);
 if(help)try{const put=()=>putHelp351(help);put();if(typeof queueMicrotask==='function')queueMicrotask(put);}catch(e){}
 return out;
};

// ---------- 3. справка «?» ----------
const helpAlias351={'Ожидают ответа и внимания':'Ожидают ответа','Животные дома':'Животные'};
const helpAge351={'Финансы':14,'Моя работа':14,'Жильё и дорога':16};
function helpFor351(title){
 const t=String(title||'');const H=T351.helps;
 let k=H[t]?t:helpAlias351[t]||Object.keys(H).find(x=>t.startsWith(x+' ·'));
 if(!k||!H[k]||fin351(s?.age)<(helpAge351[k]||0))return null;
 return {key:k,text:H[k]};
}
function putHelp351(h){
 const d=document.getElementById('modal');if(!d||!d.open)return;
 /* 275.99: одна справка — прежний «?» 187 (onboarding180, дописывается после окна) прячется, когда есть новая */
 try{for(const o of d.querySelectorAll('.context-hint180'))o.hidden=true;}catch(e){}
 if(d.querySelector('.help351'))return;
 const el=document.createElement('details');el.className='help351';el.setAttribute('data-card273','1');
 el.innerHTML='<summary>'+esc351(T351.help)+'</summary><p>'+esc351(h.text)+'</p>';
 const h2=d.querySelector('h2');
 if(h2&&h2.parentNode)h2.parentNode.insertBefore(el,h2.nextSibling);else d.appendChild(el);
}
function helpMenu351(key){
 const t=T351.helps[key];if(!t)return;
 show(T351.help+' · '+key,t,[{label:T351.btnClose,fn:()=>{}}]);
 /* 275.99: подпись над заголовком — «Справка», а не «Момент выбора» */
 try{const e=document.querySelector('#modal .eyebrow');if(e)e.textContent=T351.helpEyebrow||'Справка';}catch(e){}
}

// ---------- 5. отрисовка: интерфейс по возрасту, «?», кнопка у часов, «Настроение» ----------
function startedAge351(){return fin351(s.age)-fin351(s.clock?.ticks)/12;}
function isNew351(A){
 if(!s||!(s.age>=A)||!(startedAge351()<A-.5))return false;
 const m=(s.age-A)*12+((fin351(s.clock?.month)-fin351(s.birthMonth)+12)%12);
 return m>=0&&m<cfg351.newMonths;
}
function mark351(el,A){
 if(!el||!isNew351(A)||el.querySelector('.new351'))return;
 const b=document.createElement('span');b.className='new351';b.textContent=T351.newMark;
 const h=el.querySelector('h3')||el;h.appendChild(b);
}
function hide351(el,hide){if(el){if(hide){el.hidden=true;el.classList.add('age351');}else if(el.classList.contains('age351')){el.hidden=false;el.classList.remove('age351');}}}
function decorate351(){
 const app=document.getElementById('app');if(!app||!s||!on351())return;
 const A=cfg351.age,age=fin351(s.age);
 // панели по возрасту
 const boxes=[...app.querySelectorAll('section.activity-box')];
 const byTitle=re=>boxes.find(b=>re.test(b.querySelector('h3')?.textContent||''));
 const sched=app.querySelector('section.schedule-panel59'),work=byTitle(/^Работа и учёба/),home=app.querySelector('section.home-panel59');
 hide351(sched,age<A.sched);mark351(sched,A.sched);
 hide351(work,age<A.work);mark351(work,A.work);
 const plus=home?.querySelector('.panel-plus70');hide351(plus,age<A.home);if(home&&age>=A.home)mark351(home,A.home);
 const bal=app.querySelector('.profile-balance188');hide351(bal,age<A.money);
 if(bal&&isNew351(A.money)&&!bal.querySelector('.new351')){const b=document.createElement('span');b.className='new351';b.textContent=T351.newMark;bal.querySelector('span')?.appendChild(b);}
 for(const b of app.querySelectorAll('.action-hub65 button')){
  const on=b.getAttribute('onclick')||'';
  if(/financeHub65/.test(on))hide351(b,age<A.fin);
  if(/travelHub65/.test(on))hide351(b,age<A.travel);
 }
 for(const div of app.querySelectorAll('dl.biography > div')){
  const dt=div.querySelector('dt')?.textContent||'';
  if(/^Профессия/.test(dt))hide351(div,age<A.prof);
 }
 // «?» у заголовков панелей
 /* 275.99: и у «Ожидают ответа» (section.attention58, подпись — через helpAlias351); нажатие — обработчиком-функцией:
    строка onclick с &quot; через setAttribute не разбиралась (кавычки оставались сущностями) */
 for(const h of app.querySelectorAll('section.activity-box h3, h3.section-title, section.pinned59 strong, section.attention58 h3')){
  if(h.querySelector('.help-q351'))continue;
  const raw=(h.firstChild?.textContent||h.textContent||'').trim().replace(/\s*·.*$/,'').replace(/\s+\d+$/,'');
  const text=T351.helps[raw]?raw:helpAlias351[raw];
  if(!text||!T351.helps[text])continue;
  const b=document.createElement('button');b.type='button';b.className='help-q351';b.textContent='?';
  b.setAttribute('aria-label',T351.help+': '+text);b.title=T351.help;
  b.onclick=e=>{try{e.stopPropagation();e.preventDefault();}catch(x){}helpMenu351(text);};
  h.appendChild(b);
 }
 // «Настроение» в профиле — «Почему настроение такое»
 for(const d of app.querySelectorAll('.profile-meters188 > div')){
  const l=d.querySelector('span')?.textContent||'';
  if(l==='Настроение'&&!d.classList.contains('mood351')){d.classList.add('mood351');d.setAttribute('role','button');d.tabIndex=0;d.title=T351.mood.title;d.setAttribute('onclick','moodMenu351()');d.setAttribute('onkeydown',"if(event.key==='Enter'||event.key===' '){event.preventDefault();moodMenu351();}");}
 }
 chip351();
}
// Кнопка у часов. Месяц кончается после отрисовки хода (transact), поэтому её текст обновляется и сразу после месяца.
function chip351(){
 const app=document.getElementById('app');if(!app||!s||!on351()||!s.chg351)return;
 const bar=app.querySelector('section.clock-bar > div');if(!bar)return;
 let b=bar.querySelector('.chg351-chip');
 if(!b){b=document.createElement('button');b.type='button';b.className='chg351-chip';b.title=T351.chipTitle;b.setAttribute('onclick','chgMenu351()');bar.appendChild(b);}
 const txt=chipText351()+' →';if(b.textContent!==txt)b.textContent=txt;
}
if(B351.render)render=function(...a){
 const out=B351.render.apply(this,a);
 try{decorate351();}catch(e){console.error(e);}
 return out;
};
(function style351(){
 try{
  if(document.getElementById('style351'))return;
  const st=document.createElement('style');st.id='style351';
  st.textContent='.chg351-chip{display:block;margin-top:4px;padding:2px 8px;font-size:12px;line-height:1.3;border-radius:10px;background:transparent;border:1px solid currentColor;color:inherit;opacity:.85;max-width:100%;white-space:normal;text-align:left;overflow-wrap:anywhere;min-height:0}'+
   '.chg351-chip:hover{opacity:1}'+
   '.clock-bar .chg351-chip,button.chg351-chip{display:inline-block;width:auto;margin-top:3px;padding:1px 7px;font-size:11px;line-height:1.25;min-height:0;border-radius:7px;border:1px solid #97786e;opacity:.8}'+ /* 373.1: тоньше — не выше кнопок скорости */
   '.attention58 h3{flex-wrap:nowrap;justify-content:flex-start;align-items:center;white-space:nowrap}'+ /* 373.1: «Ожидают ответа» в одну строку */
   'h3 button.help-q351,.attention58 h3 button.help-q351{box-sizing:border-box;width:22px;height:22px;min-width:22px;min-height:0;flex:0 0 22px;display:inline-flex;align-items:center;justify-content:center;text-align:center;margin:0 0 0 8px;padding:0;border:1px solid rgb(176,158,151);border-radius:50%;background:transparent;color:rgb(176,158,151);font-size:11px;line-height:1;opacity:1;order:1}'+ /* 373.2: один «?» на всех панелях; 373.3: меньше и серый в цвет рамки */
   '.attention58 h3 .attention-count70{order:2;margin-left:auto;display:inline-flex;align-items:center;justify-content:center;box-sizing:border-box;min-width:28px;height:28px;padding:0 9px;border-radius:14px;background:rgba(53,43,41,.08);color:var(--ink);font-size:14px;line-height:1}'+ /* 373.2: число ожидающих — справа, по размеру «?» */
   '.help-q351{display:inline-flex;align-items:center;justify-content:center;width:22px;height:22px;min-height:0;margin-left:6px;padding:0;border-radius:50%;font-size:12px;line-height:1;vertical-align:middle;opacity:.7}'+
   '.help-q351:hover{opacity:1}'+
   '.new351{display:inline-block;margin-left:6px;padding:1px 6px;border-radius:8px;font-size:11px;line-height:1.4;vertical-align:middle;background:#8a5a52;color:#fff;font-family:inherit}'+
   '.mood351{cursor:pointer}'+
   '.age351[hidden],#modal .context-hint180[hidden]{display:none!important}'+
   '#modal .row273.w351{grid-template-columns:fit-content(10em) minmax(0,1fr)}#modal .row273.w351 dt{overflow-wrap:normal;word-break:normal;hyphens:none;min-width:min-content}'+ /* 275.99: класс панели с display задаёт свой — hidden его не перебивал */
   '.help351{margin:6px 0 10px;font-size:14px}.help351 summary{cursor:pointer;opacity:.8}.help351 p{margin:6px 0 0}'+
   '@media (max-width:560px){.help-q351{width:28px;height:28px}}';
  (document.head||document.documentElement).appendChild(st);
 }catch(e){}
})();
