'use strict';
// 424 «Сохранения и техника: хвосты». Числа и слова — fixes424-data.js.
// 1. Копия одной жизни: в «Персонажах» у каждой жизни — «Скачать копию». Формат копии 275.74 (номер сборки, оглавление,
//    сумма оглавления, жизнь одной строкой, самопроверка, дата в имени файла) с одной жизнью; «Восстановить из файла»
//    (план 27574) принимает её как любую копию. Открытая жизнь перед копией записывается (flushSave264).
//    Только экран и файл: s не пишется.
// 2. Журналы своего дела (b.cases254) не растут без конца: закрытые случаи старше cfg424.biz.keep месяцев, их операции
//    по счёту и оплаченные счета, отработавшие модификаторы и старое распределение выручки уходят. Остаётся то, что
//    читают игра, прогноз, итоги и тесты: идущие случаи (ждут ответа, в работе), всё за keep месяцев, последние 20
//    случаев и 30 операций (окно «Дела предприятия»), «Вклад владельца» (bzCapital27512 — налог при закрытии),
//    операции без случая, неоплаченные счета и их случаи, случаи, на которые ждут продолжения 352 (s.fu352.arm),
//    последнее решение управляющего 277c и последнее ваше решение по каждому событию и виду (managerPast277c),
//    непрочитанное «проигнорировали» 330. Подрезка — в конце хода месяца и при открытии (шаг open27569; режим 'ls' —
//    в конце файла). Под navigator.webdriver — только с window.__fix424On.
// Отрисовка не пишет в s, Math.random не тратится, верхних let/var нет.
const B424={};
for(const k of ['openLives','advanceMonth'])B424[k]=typeof window[k]==='function'?window[k]:null;
const Z424={ids:[]};
function on424(){try{return !(typeof navigator!=='undefined'&&navigator.webdriver)||!!window.__fix424On;}catch(e){return false;}}
function fill424(t,o={}){return String(t??'').replace(/\{([A-Za-z]+)\}/g,(m,k)=>o[k]!=null?String(o[k]):m);}
function esc424(t){return String(t??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}

// ---------- 1. Копия одной жизни ----------
// Текст копии одной жизни — тот же формат, что exportText27574 (и lifeText414), для любой жизни из списка.
function lifeText424(L){
 if(!L||typeof fingerprint275!=='function'||typeof tocSum27574!=='function')return null;
 const json=JSON.stringify(L);
 const toc=[{n:1,id:L.saveId??null,name:L.name,surname:L.surname,country:L.country,age:L.age,year:L.year,month:L.clock?.month??null,dead:!!L.dead,size:json.length,sum:fingerprint275(json)}];
 // Номер игры (build414), а не номер формата 275.74: формат тот же, импорт номер только показывает.
 const build=typeof build414!=='undefined'&&build414?.name?String(build414.name):'424';
 const head={format:'life-side-effects',version:1,build,exportedAt:new Date().toISOString(),count:1};
 const text='{\n'+Object.entries(head).map(([k,v])=>JSON.stringify(k)+':'+JSON.stringify(v)).join(',\n')+
  ',\n"toc":[\n'+toc.map(x=>JSON.stringify(x)).join(',\n')+'\n],\n"sum":'+JSON.stringify(tocSum27574(toc))+
  ',\n"lives":[\n'+json+'\n]\n}\n';
 // Самопроверка: файл читается обратно, сумма жизни и оглавления сходятся.
 let ok=false;
 try{const back=JSON.parse(text);ok=back.count===1&&back.lives.length===1&&fingerprint275(JSON.stringify(back.lives[0]))===toc[0].sum&&back.sum===tocSum27574(back.toc);}catch(e){ok=false;}
 return {text,ok,toc};
}
function lifeFile424(L){
 const d=new Date(),p=n=>String(n).padStart(2,'0');
 const tail=String(L?.saveId||'').replace(/[^A-Za-z0-9]/g,'').slice(-6);
 return `life-side-effects-life-${d.getFullYear()}-${p(d.getMonth()+1)}-${p(d.getDate())}${tail?'-'+tail:''}.json`;
}
// Жизнь по id: открытая — сама s (сначала записывается), остальные — из хранилища.
function lifeOf424(id){
 if(typeof s!=='undefined'&&s&&s.saveId===id){
  try{if(typeof flushSave264==='function')flushSave264();if(typeof save==='function')save();if(typeof flushSave264==='function')flushSave264();}catch(e){}
  return s;
 }
 try{return typeof readLife==='function'?readLife(id):null;}catch(e){return null;}
}
function lifeCopy424(k){
 const id=typeof k==='number'?Z424.ids[k]:k;
 const L=id!=null?lifeOf424(id):null;
 const nm=L?`${L.name||''} ${L.surname||''}`.trim():'';
 if(!L||typeof validLife==='function'&&!validLife(L)){try{toast(T424.lifeNone);}catch(e){}return false;}
 const copy=lifeText424(L);
 if(!copy||!copy.ok){try{console.warn('424: копия жизни не прошла самопроверку');toast(T424.lifeFail);}catch(e){}return false;}
 const name=lifeFile424(L),blob=new Blob([copy.text],{type:'application/json'});
 const download=()=>{const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);};
 // iPhone и iPad: файл по ссылке иногда не появляется — окно с запасными путями, как у копии всех жизней (copyMenu304).
 let apple=false;try{apple=typeof apple304==='function'&&apple304();}catch(e){}
 if(apple){appleMenu424(nm,name,blob,copy.text,download);return true;}
 download();
 try{toast(fill424(T424.lifeDone,{N:nm}));}catch(e){}
 return true;
}
function appleMenu424(nm,name,blob,text,download){
 const A=T424.apple;
 let file=null;try{file=new File([blob],name,{type:'application/json'});}catch(e){}
 let canShare=false;try{canShare=!!(file&&navigator.share&&navigator.canShare&&navigator.canShare({files:[file]}));}catch(e){}
 show(fill424(A.title,{N:nm}),(canShare?A.leadShare:'')+A.lead,[
  ...(canShare?[{label:A.share,fn:()=>{navigator.share({files:[file],title:A.shareTitle}).catch(()=>{});}}]:[]),
  {label:A.download,fn:()=>{download();}},
  {label:A.tab,fn:()=>{const url=URL.createObjectURL(blob);const w=window.open(url,'_blank');if(!w)location.assign(url);else setTimeout(()=>URL.revokeObjectURL(url),6e4);}},
  {label:A.copy,fn:()=>{try{navigator.clipboard.writeText(text).then(()=>toast(A.copied),()=>toast(A.copyFail));}catch(e){toast(A.copyFail);}}},
  {label:A.close,fn:()=>{}}
 ]);
}
function style424(){
 if(document.getElementById('fixes424-style'))return;
 const st=document.createElement('style');st.id='fixes424-style';
 st.textContent=`.life-options21 .life-card21 .life-copy424{grid-column:1/-1;border:0;border-top:1px solid var(--line);border-radius:0;margin:0;padding:9px 16px;background:transparent;font-size:12px;line-height:1.4;color:var(--muted);text-align:left}
.life-options21 .life-card21 .life-copy424:hover{background:var(--hover);color:var(--ink)}
html.oil393 #modal.lv39313 .life-card21 .life-copy424{width:100%;margin:6px 0 0;padding:6px 2px;background:none!important;border:0;border-top:1px solid var(--line);clip-path:none;text-align:left;font:400 13px/1.35 Lora,serif;color:var(--dim)!important}
html.oil393 #modal.lv39313 .life-card21 .life-copy424:hover{color:var(--a2)!important}`;
 document.head.append(st);
}
function decorateLives424(seen){
 const dialog=document.getElementById('modal');
 if(!dialog?.open)return;
 // Кнопка — последней в карточке (после «Восстановить предыдущую версию» и «Вернуть более раннюю копию»).
 if(dialog.querySelector('.life-copy424')){for(const b of dialog.querySelectorAll('.life-card21 > .life-copy424'))if(b.nextElementSibling)b.parentNode.append(b);return;}
 const order=[...(seen||[])].sort((a,b)=>String(b.life.savedAt||'').localeCompare(String(a.life.savedAt||'')));
 const cards=[...dialog.querySelectorAll('.life-card21')];
 if(!cards.length||cards.length!==order.length)return;
 style424();
 Z424.ids=order.map(x=>x.id);
 cards.forEach((card,k)=>{
  const life=order[k].life,nm=`${life.name||''} ${life.surname||''}`.trim();
  card.insertAdjacentHTML('beforeend',`<button type="button" class="life-copy424" title="${esc424(T424.lifeHint)}" aria-label="${esc424(fill424(T424.lifeAria,{N:nm}))}" onclick="lifeCopy424(${k})">${esc424(T424.lifeBtn)}</button>`);
 });
}
if(B424.openLives){
 openLives=function(...args){
  const seen=[],rb=typeof readLife==='function'?readLife:null;
  if(rb)readLife=function(id,...rest){const life=rb.call(this,id,...rest);if(life&&!seen.some(x=>x.id===id))seen.push({id,life});return life;};
  let r;
  try{r=B424.openLives.apply(this,args);}
  finally{if(rb)readLife=rb;}
  try{decorateLives424(seen);}catch(e){console.error(e);}
  // Обёртки снаружи (275.66, 275.74) дописывают свои кнопки после этой — ещё раз в конце задачи.
  try{queueMicrotask(()=>{try{decorateLives424(seen);}catch(e){console.error(e);}});}catch(e){}
  return r;
 };
}

// ---------- 2. Журналы своего дела ----------
const ACT424=new Set(['offered','proposal','saleProposal','scheduled']);
function bizList424(S){
 const out=[];try{for(const b of [S?.enterprise152,...(Array.isArray(S?.otherEnterprises168)?S.otherEnterprises168:[])])if(b&&typeof b==='object'&&!out.includes(b))out.push(b);}catch(e){}
 return out;
}
function ev424(id){try{return typeof businessIndex254!=='undefined'&&businessIndex254&&Object.prototype.hasOwnProperty.call(businessIndex254,id)?businessIndex254[id]:null;}catch(e){return null;}}
function caseT424(q){return Number.isFinite(q?.finished)?q.finished:Number.isFinite(q?.committed)?q.committed:Number.isFinite(q?.tick)?q.tick:-1e9;}
// Подрезает b.cases254; возвращает число убранных записей. Чистая по смыслу: читает s только ради ссылок 352.
function trimBiz424(b,T,S){
 const st=b&&b.cases254;if(!st||typeof st!=='object'||!Number.isFinite(T))return 0;
 const C=cfg424.biz,lo=T-C.keep;let cut=0;
 const cases=Array.isArray(st.cases)?st.cases:null;
 const keepIds=new Set();
 if(cases){
  const refs=new Set();
  try{for(const a of (S?.fu352?.arm||[]))if(a&&a.r!=null)refs.add(a.r);}catch(e){}
  const mlast=b.manager277c?.last?.case??null;
  const openRecv=new Set((Array.isArray(st.receivables)?st.receivables:[]).filter(r=>r&&r.status!=='paid').map(r=>r.case));
  const keep=new Set(),n=cases.length;
  const lastEv={},lastKind={};
  cases.forEach((q,i)=>{
   if(!q||typeof q!=='object'){keep.add(q);return;}
   if(ACT424.has(q.status)||caseT424(q)>=lo||i>=n-C.cases||refs.has(q.id)||q.id===mlast||openRecv.has(q.id)||
    q.status==='resolved'&&q.plan?.op==='ignore'&&q.ign330==null)keep.add(q);
   // Память управляющего 277c: последнее ваше решение по событию и по виду.
   if(q.choiceIndex!=null&&!q.manager277c){
    const tk=Number.isFinite(q.tick)?q.tick:-1;
    if(!lastEv[q.event]||tk>=(lastEv[q.event].tick??-1))lastEv[q.event]=q;
    const e=ev424(q.event);if(e&&e.kind){if(!lastKind[e.kind]||tk>=(lastKind[e.kind].tick??-1))lastKind[e.kind]=q;}
   }
  });
  for(const q of Object.values(lastEv))keep.add(q);
  for(const q of Object.values(lastKind))keep.add(q);
  if(keep.size<n){st.cases=cases.filter(q=>keep.has(q));cut+=n-st.cases.length;}
  for(const q of st.cases)if(q&&q.id!=null)keepIds.add(q.id);
 }
 if(Array.isArray(st.ledger)){
  const L=st.ledger,n=L.length;
  const next=L.filter((r,i)=>!r||typeof r!=='object'||r.note==='Вклад владельца'||r.case==null||keepIds.has(r.case)||(Number.isFinite(r.tick)?r.tick:-1e9)>=lo||i>=n-C.ledger);
  if(next.length<n){st.ledger=next;cut+=n-next.length;}
 }
 if(Array.isArray(st.receivables)){
  const n=st.receivables.length;
  const next=st.receivables.filter(r=>!r||typeof r!=='object'||r.status!=='paid'||keepIds.has(r.case));
  if(next.length<n){st.receivables=next;cut+=n-next.length;}
 }
 if(Array.isArray(st.modifiers)){
  const n=st.modifiers.length;
  const next=st.modifiers.filter(m=>!m||typeof m!=='object'||!Number.isFinite(m.until)||m.until>=T-C.mod);
  if(next.length<n){st.modifiers=next;cut+=n-next.length;}
 }
 if(st.allocations&&typeof st.allocations==='object'&&!Array.isArray(st.allocations)){
  for(const k of Object.keys(st.allocations)){const t=Number(k);if(Number.isFinite(t)&&t<T-C.alloc){delete st.allocations[k];cut++;}}
 }
 return cut;
}
function trimAll424(){
 if(typeof s==='undefined'||!s||!s.clock)return 0;
 const T=s.clock.ticks;let n=0;
 for(const b of bizList424(s))try{n+=trimBiz424(b,T,s);}catch(e){console.error(e);}
 return n;
}
// ---------- 3. Крупная трата: откуда (только чтение) ----------
// Месяц, в котором деньги упали больше чем на cfg424.big.months месяцев расходов, — console.warn с тем, что изменилось в
// долгах и счетах (вид, страна, остаток до и после в деньгах страны жительства), под navigator.webdriver — в
// window.__big424 (харнес — 'big-spend'). s не пишется: это след для поиска виновника (бэклог, ke:18:21).
function keys424(){
 try{return [(s.properties||[]).length,bizList424(s).length,(s.vehicles56?.list||s.transport56?.vehicles||[]).length].join('|');}catch(e){return '';}
}
function debtSnap424(){
 const out={};
 try{for(const d of (Array.isArray(s?.debts)?s.debts:[])){if(!d||d.id==null)continue;let r=1;try{r=typeof debtRatio==='function'?debtRatio(d):1;}catch(e){}out[d.id]={t:d.type||'',k:d.billKind32||'',cc:d.country||'',b:Number(d.balance)||0,v:(Number(d.balance)||0)*(Number.isFinite(r)?r:1),m:d.repayment35?Number(d.repayment35.monthly)||0:null};}}catch(e){}
 return out;
}
function bigCheck424(c0,d0,t0,k0){
 try{
  if(!s||s.dead||!Number.isFinite(c0)||!Number.isFinite(s.cash))return;
  // Месяц переезда в другую страну (деньги пересчитаны по курсу) и месяц покупки (жильё, дело, транспорт) — не загадка.
  if(!k0||k0.cc!==s.country||keys424()!==k0.k)return;
  const cost=Math.max(1,c().cost/12),drop=c0-s.cash;
  if(!(drop>cfg424.big.months*cost))return;
  const d1=debtSnap424(),moved=[];
  for(const id of new Set([...Object.keys(d0),...Object.keys(d1)])){
   const a=d0[id],b=d1[id];const va=a?a.v:0,vb=b?b.v:0;
   if(Math.abs(va-vb)>cost)moved.push({id,t:(a||b).t,k:(a||b).k,cc:(a||b).cc,before:Math.round(va),after:Math.round(vb),monthly:(b||a).m});
  }
  let other=null;try{other=s.chg351&&s.chg351.t===s.clock.ticks?JSON.parse(JSON.stringify(s.chg351.cash?.other||null)):null;}catch(e){}
  const rec={t0,t:s.clock.ticks,age:s.age,cc:s.country,drop:Math.round(drop),cost:Math.round(cost),moved,other};
  console.warn('424: крупная трата за месяц',JSON.stringify(rec).slice(0,1500));
  if(typeof navigator!=='undefined'&&navigator.webdriver){const B=window.__big424??={n:0,list:[]};B.n++;if(B.list.length<20)B.list.push(rec);}
 }catch(e){}
}
if(B424.advanceMonth)advanceMonth=function(...a){
 const c0=typeof s!=='undefined'&&s?Number(s.cash):NaN,d0=typeof s!=='undefined'&&s?debtSnap424():{},t0=s?.clock?.ticks,k0=typeof s!=='undefined'&&s?{cc:s.country,k:keys424()}:null;
 const out=B424.advanceMonth.apply(this,a);
 try{if(on424()&&s&&!s.dead)trimAll424();}catch(e){console.error(e);}
 bigCheck424(c0,d0,t0,k0);
 return out;
};
// Открытие жизни: шаг open27569 (и через «Персонажи», и при открытии страницы).
try{
 if(typeof open27569!=='undefined'&&Array.isArray(open27569)){
  const i=open27569.findIndex(x=>x[0]==='bootstrap61.js');
  open27569.splice(i<0?open27569.length:i,0,['fixes424.js',()=>{if(on424())trimAll424();}]);
 }
}catch(e){console.error(e);}
// Режим 'ls' (жизнь открыта saves.js раньше этого файла).
try{if(typeof s!=='undefined'&&s&&s.clock&&on424())trimAll424();}catch(e){console.error(e);}
