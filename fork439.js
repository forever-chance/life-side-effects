// 439: «Вернуться к развилке» — прожить заново одно из решений журнала 306 с ранней копии 275.74 до него.
// Возврат — тем же путём, что «Вернуть более раннюю копию»: pointRestore27574 → applyVersion27574 (новая ветка,
// нынешняя версия — копией «перед возвратом», журнал отката, store304.track). Ничего не удаляется.
// В новой ветке — пометка s.fork439 {i, k, kind, t, at, what, pick, name, told}: запись «Возврат к развилке» при
// открытии и подсказка «В прошлый раз вы выбрали …» в окне того же вида, пока решение не принято снова.
// Прежняя сборка поле fork439 не читает. Отрисовка s не пишет, Math.random не тратится.
// Под navigator.webdriver всё — только с window.__fork439On (без флага s и хранилище побайтово).
const B439={},Z439={mark:null,prot:new Map()};
function on439(){try{return !navigator.webdriver||!!window.__fork439On;}catch(e){return false;}}
function life439(id){
 if(typeof s!=='undefined'&&s&&s.saveId===id)return s;
 try{return typeof readLife==='function'?readLife(id):null;}catch(e){return null;}
}
function rec439(life,i){return (life?.forks306?.list||[]).find(q=>q&&q.i===i)||null;}
function mon439(n){
 const f=T439.month,a=Math.abs(n)%100,b=a%10;
 return n+' '+(a>10&&a<20?f[2]:b===1?f[0]:b>=2&&b<=4?f[1]:f[2]);
}
// Месяц и год тика t в этой жизни.
function when439(life,t){
 const cur=Math.floor(+life?.year||0)*12+Math.floor(+(life?.clock?.month??0)),m=cur-(Math.floor(+life?.clock?.ticks||0)-Math.floor(+t||0));
 return typeof monthYear27574==='function'?monthYear27574({year:Math.floor(m/12),clock:{month:((m%12)+12)%12}}):String(Math.floor(m/12));
}
function kind439(k){return T439.kind[k]||T439.kindAny;}
function group439(k){return cfg439.group[k]||k;}
function personOf439(life,id){return id==null?null:(life?.people||[]).find(q=>q&&q.id===id)||null;}
// Личное имя (в jp, kr, cn первое слово — фамилия): given27536, иначе имя целиком.
function person439(life,id){
 const p=personOf439(life,id);if(!p)return '';
 try{if(typeof given27536==='function'){const g=given27536(p);if(g)return String(g);}}catch(e){}
 return String(p.name||'');
}
// Человек в заголовке окна: кусок между « · » — его полное или личное имя целиком, или заголовок начинается с имени.
function nameIn439(title,p){
 if(!p)return false;
 const names=[String(p.name||'').trim()];
 try{if(typeof given27536==='function'){const g=String(given27536(p)||'').trim();if(g)names.push(g);}}catch(e){}
 const ok=names.filter(Boolean),segs=String(title||'').split(' · ').map(x=>x.trim());
 return segs.some(x=>ok.includes(x))||ok.some(n=>String(title||'').startsWith(n+' '));
}
function country439(cc){try{return (countries[cc]&&countries[cc].name)||'';}catch(e){return '';}}
// Что выбрали — только сам выбор, без того, что было потом.
function pick439(life,r){
 const P=r.pick||{},k=r.kind,t=T439.pick[k],name=person439(life,(r.who||[])[0]);
 if(k==='job'&&P.t)return P.t+(P.e?' · '+P.e:'');
 if(/^(move|moveCity|back|leave)$/.test(k)){const x=[P.city,P.cc&&P.cc!==r.ctx?.cc?country439(P.cc):''].filter(Boolean).join(', ');if(x)return x;}
 if(k==='study'&&(P.u||P.pr))return P.u||String(P.pr);
 if(typeof t==='function')return name?t(name):'';
 return t||'';
}
function what439(life,r){
 const k=kind439(r.kind).toLowerCase(),p=pick439(life,r);
 return p?k+': '+p:k;
}
// Решение игрока, где правда можно выбрать иначе.
function mine439(r){return !!r&&r.by==='player'&&!cfg439.skip.includes(r.kind);}
// Отступ по виду: тик развилки — когда решение исполнилось.
function lead439(life,r){
 const v=cfg439.lead[r.kind];
 if(v==='wed359'){
  const cc=r.ctx?.cc||life?.country;let L=null;
  try{L=(typeof wed359Country!=='undefined'&&wed359Country[cc]?.lead)??(typeof wed359Def!=='undefined'?wed359Def.lead:null);}catch(e){L=null;}
  return (Number.isFinite(+L)?+L:9)+1;
 }
 return Number.isFinite(+v)?+v:0;
}
// Ближайшая годовая копия этой ветки до решения (строго раньше тика развилки), живая.
// Не позже r.t − lead; такой нет — ближайшая раньше развилки с пометкой late (решение могло быть уже принято).
function point439(id,life,r,list){
 if(!r||!Number.isFinite(+r.t)||typeof points27574!=='function'||typeof line27574!=='function')return null;
 const inLine=line27574(life),edge=+r.t-lead439(life,r);
 let best=null,near=null;
 const better=(a,p)=>!a||p.t>a.t||p.t===a.t&&p.c>a.c;
 for(const p of list||points27574(id)){
  if(p.kind!=='y'||p.dead||!inLine(p)||!(p.t<+r.t))continue;
  if(p.t<=edge){if(better(best,p))best=p;}
  else if(better(near,p))near=p;
 }
 if(best)return best;
 return near?{...near,late:true}:null;
}
// Можно ли вернуться к развилке: {ok, why, p, when, n}.
function state439(id,life,r){
 if(!life||!r)return {ok:false,why:T439.noPoint};
 if(life.dead&&life.continued274)return {ok:false,why:T439.continued};
 if(!mine439(r))return {ok:false,why:T439.notYou};
 const p=point439(id,life,r);
 if(!p)return {ok:false,why:T439.noPoint};
 const when=typeof monthYear27574==='function'?monthYear27574({year:p.y,clock:{month:p.m}}):String(p.y);
 return {ok:true,p,when,n:mon439(Math.max(1,+r.t-p.t)),late:!!p.late};
}
// Главные развилки жизни (как в итогах 309 и «Траектории»).
function top439(life,n){
 let L=[];
 try{L=typeof forkSummary306==='function'?forkSummary306(life,cfg439.pool)||[]:[];}catch(e){L=[];}
 return L.filter(x=>mine439(rec439(life,x.i))).slice(0,n||cfg439.list);
}
function forkLine439(id,life,x){
 const r=rec439(life,x.i);if(!r)return null;
 const st=state439(id,life,r);
 const y=r.y!=null?r.y:'';
 return {r,st,label:(y?y+' · ':'')+kind439(r.kind),pick:pick439(life,r)};
}

// ---------- окно «Вернуться к развилке» (список) ----------
function forksMenu439(id,from){
 if(!on439())return;
 const life=life439(id);
 const back=from==='lives'?()=>{try{openLives();}catch(e){}}:()=>{};
 if(!life){back();return;}
 const who=`${life.name||''} ${life.surname||''}`.trim();
 if(life.dead&&life.continued274){show(T439.listTitle,who+'. '+T439.continued,[{label:from==='lives'?T439.back:T439.close,fn:back}]);return;}
 const lines=top439(life).map(x=>forkLine439(id,life,x)).filter(Boolean).sort((a,b)=>a.r.t-b.r.t);
 if(!lines.length){show(T439.listTitle,who+'. '+T439.noForks,[{label:from==='lives'?T439.back:T439.close,fn:back}]);return;}
 show(T439.listTitle,T439.listText(who),[
  ...lines.map(L=>L.st.ok
   ?{label:L.label,hint:[L.pick,T439.goWhen(L.st.when,L.st.n,L.st.late)].filter(Boolean).join(' · '),fn:()=>forkAsk439(id,L.r.i,from)}
   :{label:L.label,hint:L.pick,disabled:true,why:L.st.why,fn:()=>{}}),
  {label:from==='lives'?T439.back:T439.close,fn:back}]);
}

// ---------- подтверждение ----------
function forkAsk439(id,i,from,agreed=false){
 if(!on439())return;
 const life=life439(id),r=rec439(life,i);
 const st=state439(id,life,r);
 if(!st.ok){toast(st.why);return;}
 if(!agreed&&typeof s!=='undefined'&&s?.saveId===id&&typeof unsavedHere275==='function'&&unsavedHere275()&&typeof trySaveNow275==='function'&&!trySaveNow275()){
  const T=saves27574T;
  unsavedAsk275(T.unsavedWhat,T.unsavedGo,()=>forkAsk439(id,i,from,true),()=>{});
  return;
 }
 const who=`${life.name||''} ${life.surname||''}`.trim(),what=what439(life,r);
 const alive=life.dead&&!st.p.dead?T439.askAlive(life.gender==='f'):'';
 const back=from==='lives'||from==='list'?()=>forksMenu439(id,from==='lives'?'lives':'list'):()=>{};
 show(T439.askTitle,T439.askText(who,what,st.when,st.n,when439(life,r.t),alive,st.late),[
  {label:T439.askGo(st.when),fn:()=>{forkGo439(id,i);}},
  {label:T439.askCancel,fn:back}]);
}
function forkGo439(id,i){
 if(!on439())return null;
 const life=life439(id),r=rec439(life,i),st=state439(id,life,r);
 if(!st.ok){toast(st.why);return null;}
 Z439.mark={v:439,i:r.i,k:r.k,kind:r.kind,t:+r.t,at:st.p.t,what:what439(life,r),pick:pick439(life,r),pid:(r.who||[])[0]??null,late:st.late?1:0,told:0};
 let job;
 try{job=pointRestore27574(id,st.p.key);}
 catch(e){Z439.mark=null;throw e;}
 const clear=()=>{Z439.mark=null;};
 if(job&&typeof job.then==='function')job.then(clear,clear);else clear();
 return job;
}
// Новая ветка получает пометку о развилке (только при возврате отсюда).
if(typeof withBranch27574==='function'){
 B439.withBranch27574=withBranch27574;
 withBranch27574=function(life,branch,...a){
  // seq — последний номер журнала 306 в копии: решение, принятое в новой ветке, — с номером больше.
  if(Z439.mark&&life&&typeof life==='object')life={...life,fork439:{...Z439.mark,seq:+life.forks306?.seq||0}};
  return B439.withBranch27574.call(this,life,branch,...a);
 };
}

// ---------- запись при открытии ветки ----------
try{if(typeof recordRules277!=='undefined'&&Array.isArray(recordRules277))recordRules277.unshift(['important',{fn:'fork439',re:/^Возврат к развилке · /}]);}catch(e){console.error(e);}
function told439(){
 if(!on439()||typeof s==='undefined'||!s||!s.fork439||s.fork439.told)return;
 const F=s.fork439;
 F.told=1;
 const push=typeof ctx277!=='undefined'&&Array.isArray(ctx277);
 if(push)ctx277.push('fork439');
 try{log(T439.recTitle(kind439(F.kind)),T439.recText(F.what||kind439(F.kind).toLowerCase()),'Жизнь');}
 finally{if(push){const j=ctx277.lastIndexOf('fork439');if(j>=0)ctx277.splice(j,1);}}
 try{save();}catch(e){}
}
if(typeof loadCharacter==='function'){
 B439.loadCharacter=loadCharacter;
 loadCharacter=function(...a){
  const r=B439.loadCharacter.apply(this,a);
  try{told439();}catch(e){console.error(e);}
  return r;
 };
}

// ---------- подсказка «В прошлый раз вы выбрали …» ----------
function hint439(){
 if(!on439()||typeof s==='undefined'||!s||s.dead||!s.fork439)return null;
 const F=s.fork439,now=+s.clock?.ticks||0;
 if(!F.pick||now>F.t+cfg439.slack||now<F.at)return null;
 const g=group439(F.kind);
 if((s.forks306?.list||[]).some(q=>q&&+q.i>(+F.seq||0)&&+q.t>=F.at&&group439(q.kind)===g))return null; // решение уже принято снова
 return F;
}
function put439(){
 const d=document.getElementById('modal');
 if(!d||!d.open||d.querySelector('.fork439-hint'))return false;
 const F=hint439();if(!F)return false;
 const g=group439(F.kind),h=d.querySelector('h2');if(!h)return false;
 let match=false;
 try{match=typeof winIs403==='function'&&winIs403(cfg439.win[g]||[]);}catch(e){match=false;}
 // У решений о людях — ещё и этот человек: по id развилки, имя целиком.
 if(match&&cfg439.people.includes(g)&&F.pid!=null){const p=personOf439(s,F.pid);if(p&&!nameIn439(h.textContent,p))match=false;}
 if(!match)return false;
 h.insertAdjacentHTML('afterend',`<p class="fork439-hint" data-card273 role="note"><b>${esc(T439.hintHead)}.</b> ${esc(T439.hint(F.pick))}</p>`);
 style439();
 return true;
}
if(typeof show==='function'){
 B439.show=show;
 show=function(title,...a){
  let go=false;
  try{go=on439()&&!!hint439()&&!(typeof quiet403==='function'&&quiet403());}catch(e){go=false;}
  const r=B439.show.call(this,title,...a);
  if(go){
   const put=()=>{try{put439();}catch(e){console.error(e);}};
   try{queueMicrotask(put);setTimeout(put,0);}catch(e){}
  }
  return r;
 };
}

// ---------- кнопки: итоги 309, «Траектория», «Персонажи» ----------
function style439(){
 if(document.getElementById('fork439css'))return;
 const st=document.createElement('style');st.id='fork439css';
 st.textContent='.fork439-row{margin:.4em 0 0;display:flex;flex-wrap:wrap;gap:.3em .6em;align-items:baseline}.fork439-row small{color:var(--muted);font-size:.85em}'+
  '.fork439-hint{margin:.4em 0;padding:.45em .7em;border-left:3px solid var(--accent);background:var(--surface,rgba(0,0,0,.04));color:var(--ink)}'+
  '.fork439-traj{margin:.8em 0}.fork439-traj p{margin:.2em 0 .4em;color:var(--muted)}';
 document.head.append(st);
}
function goRow439(id,life,f){
 const r=rec439(life,f.i);
 const st=r?state439(id,life,r):{ok:false,why:T439.noPoint};
 const e=typeof esc==='function'?esc:(x=>String(x));
 return st.ok
  ?`<div class="fork439-row"><button type="button" class="fork439-go" onclick="forkAsk439('${e(id)}',${+f.i},'finale')">${e(T439.go)}</button><small>${e(T439.goWhen(st.when,st.n,st.late))}</small></div>`
  :`<div class="fork439-row"><button type="button" class="fork439-go" disabled aria-disabled="true">${e(T439.go)}</button><small>${e(st.why)}</small></div>`;
}
if(typeof finaleHTML309==='function'){
 B439.finaleHTML309=finaleHTML309;
 finaleHTML309=function(d,opt={},...a){
  const html=B439.finaleHTML309.call(this,d,opt,...a);
  try{
   if(!on439()||!d||opt?.noCard||typeof s==='undefined'||!s?.dead||!s.saveId||!Array.isArray(d.forks)||!d.forks.length)return html;
   const parts=html.split('<div class="finale309-fork">');
   if(parts.length-1!==d.forks.length)return html;
   style439();
   for(let j=1;j<parts.length;j++){
    const w=parts[j].indexOf('finale309-what'),end=w>=0?parts[j].indexOf('</div>',w):-1;
    if(end<0)continue;
    parts[j]=parts[j].slice(0,end)+goRow439(s.saveId,s,d.forks[j-1])+parts[j].slice(end);
   }
   return parts.join('<div class="finale309-fork">');
  }catch(e){console.error(e);return html;}
 };
}
if(typeof trajectoryView16==='function'){
 B439.trajectoryView16=trajectoryView16;
 trajectoryView16=function(...a){
  const h=B439.trajectoryView16.apply(this,a);
  try{
   if(!on439()||typeof s==='undefined'||!s||s.dead||!s.saveId||!(s.forks306?.list||[]).length)return h;
   style439();
   return h+`<section class="fork439-traj"><h3>${esc(T439.trajHead)}</h3><p>${esc(T439.trajText)}</p><button type="button" class="fork439-list" onclick="forksMenu439('${esc(s.saveId)}','list')">${esc(T439.listButton)}</button></section>`;
  }catch(e){console.error(e);return h;}
 };
}
if(typeof openLives==='function'){
 B439.openLives=openLives;
 openLives=function(...args){
  const seen=[],rl=typeof readLife==='function'?readLife:null;
  if(rl&&on439())readLife=function(id,...rest){const life=rl.call(this,id,...rest);if(life&&!seen.some(x=>x.id===id))seen.push({id,life});return life;};
  let r;
  try{r=B439.openLives.apply(this,args);}
  finally{if(rl)readLife=rl;}
  try{if(on439())lives439(seen);}catch(e){console.error(e);}
  return r;
 };
}
function lives439(seen){
 const dialog=document.getElementById('modal');
 if(!dialog?.open||dialog.querySelector('.life-fork439'))return;
 const cards=[...dialog.querySelectorAll('.life-card21')];if(!cards.length)return;
 const lives=[...(seen||[])].sort((a,b)=>String(b.life.savedAt||'').localeCompare(String(a.life.savedAt||'')));
 if(lives.length!==cards.length)return;
 style439();
 cards.forEach((card,k)=>{
  const {id,life}=lives[k];
  if(!life?.dead||life.continued274)return;
  if(!top439(life).some(x=>{const r=rec439(life,x.i);return r&&point439(id,life,r);}))return;
  card.insertAdjacentHTML('beforeend',`<button type="button" class="life-fork439" onclick="forksMenu439('${esc(id)}','lives')">${esc(T439.listButton)}</button>`);
 });
}

// ---------- копии перед главными развилками не прореживаются ----------
// 275.74 у завершённой жизни оставляет две последние годовые копии, у живой — по одной на пять лет. Копия перед каждой
// из главных развилок (не больше cfg439.protect) остаётся. Нехватка места (trimPoints27574) — по-прежнему первым делом.
// Пороги защиты (тики развилок с отступом и линия ветки) помнятся по отпечатку основной записи (fingerprint275):
// завершённую жизнь не нужно распаковывать на каждом проходе sweep27566. Открытая жизнь — по тику и журналу 306.
function plan439(id){
 let key=null,life=null;
 if(typeof s!=='undefined'&&s&&s.saveId===id){key='s:'+(s.clock?.ticks??0)+':'+(s.forks306?.seq??0)+':'+(s.branch27574||'');life=s;}
 else{
  let raw=null;try{raw=localStorage.getItem(LIFE_PREFIX+id);}catch(e){raw=null;}
  if(typeof raw!=='string')return null;
  key='f:'+(typeof fingerprint275==='function'?fingerprint275(raw):raw.length);
 }
 const c=Z439.prot.get(id);
 if(c&&c.key===key)return c.plan;
 if(!life)life=life439(id);
 let plan=null;
 if(life&&!(life.dead&&life.continued274)){
  const fork=top439(life,cfg439.protect).map(x=>rec439(life,x.i)).filter(Boolean);
  plan={line:{branch27574:life.branch27574,branchUp27574:life.branchUp27574},country:life.country,rs:fork.map(r=>({t:r.t,kind:r.kind,ctx:r.ctx?{cc:r.ctx.cc}:null}))};
 }
 Z439.prot.set(id,{key,plan});
 return plan;
}
function protect439(id){
 const keep=new Set(),plan=plan439(id);
 if(!plan||!plan.rs.length)return keep;
 const list=points27574(id);
 const L={...plan.line,country:plan.country};
 for(const r of plan.rs){const p=point439(id,L,r,list);if(p)keep.add(p.key);}
 return keep;
}
if(typeof thin27574==='function'){
 B439.thin27574=thin27574;
 thin27574=function(id,...a){
  let keep=null;
  try{if(on439())keep=protect439(id);}catch(e){keep=null;}
  if(!keep||!keep.size||typeof del27574!=='function')return B439.thin27574.call(this,id,...a);
  const del=del27574;
  del27574=function(k){return keep.has(k)?false:del.apply(this,arguments);};
  try{return B439.thin27574.call(this,id,...a);}
  finally{del27574=del;}
 };
}
// room27574 (место перед новой годовой копией) удаляет свои самые старые копии — защищённые уходят последними.
if(typeof room27574==='function'){
 B439.room27574=room27574;
 room27574=function(id,...a){
  let keep=null;
  try{if(on439())keep=protect439(id);}catch(e){keep=null;}
  if(!keep||!keep.size||typeof points27574!=='function')return B439.room27574.call(this,id,...a);
  const pts=points27574;
  points27574=function(x,...b){const L=pts.call(this,x,...b);return x===id?L.map(p=>keep.has(p.key)?{...p,y:1e9+p.y}:p):L;};
  try{return B439.room27574.call(this,id,...a);}
  finally{points27574=pts;}
 };
}
// Открытие страницы прежним путём (жизнь уже восстановлена saves.js): запись о возврате.
try{if(typeof s!=='undefined'&&s&&s.fork439&&!s.fork439.told)setTimeout(()=>{try{told439();}catch(e){}},0);}catch(e){}
