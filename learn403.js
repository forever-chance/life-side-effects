'use strict';
// Сборка 403: обучение — движок подсветки, новый старт, туры по разделам, «С чего начать» (план — docs/plans/tutorial/plan-403.md).
// Тексты, туры и проводники — learn403-data.js; стиль — learn403.css.
// • Один движок для тура (шаги «Далее/Назад») и проводника (ведёт к цели и понимает по экрану, какой шаг уже сделан):
//   слой #learn403 — рамка вокруг цели, четыре затемнения (прозрачны для кликов) и пузырь с кнопками. Окно открыто —
//   слой кладётся внутрь #modal (top layer), иначе в body. Клики не перехватываются: можно уйти куда угодно,
//   экранный тур тогда ставится на паузу («Вернуться к обучению»), тур окна кончается вместе с окном.
// • Цель — описание (селектор, имя функции в onclick, начало подписи кнопки окна), ищется заново при каждой
//   перерисовке: render пересоздаёт экран целиком. Пересчёт — rAF после render, при изменении #modal, scroll и resize.
// • Телефон: видна одна панель. Шаг тура, начатый нажатием «Далее», сам открывает нужную панель (panelSelect — как
//   кнопка игрока); если игрок ушёл в другую панель, рамка показывает кнопку этой панели («Откройте «Действия»»).
// • Старт: beginTutorial180 (после окна «На собственный риск» / «У этой истории появилось имя») вместо 13 шагов 180
//   запускает тур main18 / main0 и в конце — карточку «С чего начать». finishStartup180, endTutorial180,
//   tutorialActive180, startupNotice180 остаются прежними (их зовут ~290 тестов), s.onboarding180 — status 'finished'.
// • Туры по разделам: после нажатия игрока (click, isTrusted) движок смотрит, где он; раздел незнакомый — тур сам
//   (первые три — сразу, дальше — плашка «Впервые здесь? Пройти обучение»; режим можно поменять в «Помощи»).
//   Решения героя 382, шаги 385/386 и проба 351 окон «по нажатию» не открывают — проверка ещё и по их счётчикам.
// • Пройденное и настройка — window.localStorage 'life403-learn' (на игрока, а не на жизнь); в s ничего нового.
//   Тур на экране ставит время на паузу (как кнопка паузы) и возвращает ход, если оно шло.
// • «Показывать игровые подсказки» (s.hintsDisabled180, раньше никто не читал) теперь прячет «?» у панелей (351)
//   и в окнах (187 и справку 351) — класс nohints403 у <html>, только оформление.
// • Под navigator.webdriver без window.__learn403On всё новое выключено. Отрисовка не пишет в s, Math.random нет,
//   верхних let/var нет (проба 351).
const B403={render,beginTutorial180:typeof beginTutorial180==='function'?beginTutorial180:null,
 helpMenu180:typeof helpMenu180==='function'?helpMenu180:null};
const L403={cur:null,plate:null,raf:0,scanT:0,inst:0,strip:0};

function on403(){try{if(navigator.webdriver&&!window.__learn403On)return false;}catch(e){}return true;}
function live403(){
 try{return on403()&&typeof s!=='undefined'&&!!s&&!s.dead&&!!document.getElementById('app')?.classList.contains('playing');}
 catch(e){return false;}
}
function quiet403(){
 try{
  if(typeof dry351!=='undefined'&&dry351>0)return true;
  if(typeof D382!=='undefined'&&D382.dec>0)return true;
  if(typeof Z385!=='undefined'&&Z385.dec>0)return true;
  if(typeof Z386!=='undefined'&&Z386.dec>0)return true;
 }catch(e){}
 return false;
}
function mob403(){try{return typeof mobile270==='function'&&!!mobile270();}catch(e){return false;}}
function esc403(t){return String(t??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
function fill403(t,o){return String(t??'').replace(/\{(\w+)\}/g,(m,k)=>o&&o[k]!=null?String(o[k]):m);}
function norm403(t){return String(t??'').replace(/ё/g,'е').replace(/Ё/g,'Е').replace(/\u00a0/g,' ').replace(/\s+/g,' ').trim();}

// ---------- память обучения (браузер, не жизнь) ----------
function st403(){
 try{const o=JSON.parse(window.localStorage.getItem(learn403T.key)||'null');
  if(o&&o.v===1){o.seen=o.seen||{};o.later=o.later||{};o.n=o.n||0;return o;}}catch(e){}
 return {v:1,mode:null,seen:{},later:{},n:0};
}
function put403(o){try{o.last=Date.now();window.localStorage.setItem(learn403T.key,JSON.stringify(o));}catch(e){}}
function mode403(o){return o.mode||(o.n<3?'auto':'offer');}

// ---------- цели ----------
function modalOpen403(){const d=document.getElementById('modal');return !!(d&&d.open);}
function own403(el){return !(el&&el.closest&&el.closest('#learn403,.plate403'));}
function vis403(el){
 if(!el||!el.isConnected)return false;
 try{if(el.closest('[hidden]'))return false;const b=el.getBoundingClientRect();return el.getClientRects().length>0&&b.width>0&&b.height>0;}
 catch(e){return false;}
}
function label403(b){
 try{if(typeof optLabel273==='function'){const l=optLabel273(b);if(l)return l;}}catch(e){}
 return String(b.textContent||'');
}
function cands403(t){
 if(!t)return [];
 const root=t.label?document.getElementById('modal'):t.in?document.querySelector(t.in):document;
 if(!root)return [];
 let list=[];
 try{
  if(t.sel)list=[...root.querySelectorAll(t.sel)];
  else if(t.fn)list=[...root.querySelectorAll('[onclick]')].filter(e=>String(e.getAttribute('onclick')||'').includes(t.fn));
  else if(t.label){const re=new RegExp(norm403(t.label));list=[...root.querySelectorAll('button')].filter(b=>re.test(norm403(label403(b))));}
  if(t.text){const re=new RegExp(norm403(t.text));list=list.filter(e=>re.test(norm403(e.textContent)));}
 }catch(e){return [];}
 return list.filter(own403);
}
// Первая видимая цель; any — и невидимую (в закрытой панели телефона), если видимой нет.
function find403(spec,any){
 const specs=Array.isArray(spec)?spec:[spec];let hidden=null;
 for(const t of specs){for(const el of cands403(t)){if(vis403(el))return el;if(!hidden)hidden=el;}}
 return any?hidden:null;
}
function panel403(el){try{return el?.closest?.('[data-panel]')?.dataset?.panel||null;}catch(e){return null;}}
// Цель в другой панели телефона — показываем кнопку этой панели.
function navFor403(el){
 if(!el||!mob403())return null;
 const p=panel403(el);if(!p||p===s?.ui05?.panel)return null;
 const b=document.querySelector('nav.mobile-panels button[onclick*="\''+p+'\'"]');
 if(!vis403(b))return null;
 return {el:b,text:fill403(learn403T.ui.openPanel,{p:learn403T.ui.panels[p]||''})};
}
function modalKind403(){
 const d=document.getElementById('modal');if(!d)return '';
 return d.querySelector('details.more273[data-kind]')?.dataset?.kind||'';
}
function winIs403(list){
 if(!modalOpen403())return false;
 const d=document.getElementById('modal'),kind=modalKind403(),h=norm403(d.querySelector('h2')?.textContent);
 return (list||[]).some(x=>/^[a-z0-9]+$/.test(x)?x===kind:new RegExp(norm403(x)).test(h));
}
function sec403(){return s?.path16?.view?.section||'';}
function where403(w,loose){
 if(!w)return true;
 if(w.win)return winIs403(w.win);
 if(modalOpen403())return false;
 if(w.tab){
  if(tab!==w.tab)return false;
  if(w.sec&&!w.sec.includes(sec403()))return false;
  if(!vis403(document.querySelector('.center nav.path-nav')))return false;
 }
 if(w.box){
  if(!vis403(document.querySelector(w.box)))return false;
  if(w.need&&!loose&&!vis403(document.querySelector(w.need)))return false;
 }
 return true;
}
function done403(d){
 if(!d)return false;
 if(d.win)return winIs403(d.win);
 if(d.tab&&tab!==d.tab)return false;
 if(d.sec&&!d.sec.includes(sec403()))return false;
 return true;
}
// Раздел, где игрок сейчас, — ключ тура (окна раньше экрана).
function ctx403(){
 if(!live403())return null;
 for(const key of learn403Order){
  const d=learn403Tours[key];
  if(!d||!(s.age>=(d.age||0)))continue;
  if(where403(d.where))return key;
 }
 return null;
}
function autoText403(){
 const tt=learn403T.tours.attention58;
 let lvl='off';try{if(typeof lvl325==='function')lvl=lvl325();}catch(e){}
 return lvl==='off'?tt.autoOff:tt.autoOn;
}

// ---------- действия кнопок «Перейти сразу», «Вернуться», открытие раздела из «Помощи» ----------
function closeM403(){try{if(modalOpen403())closeModal();}catch(e){}}
function toPanel403(p){try{if(mob403()&&s.ui05&&s.ui05.panel!==p&&typeof panelSelect==='function')panelSelect(p);}catch(e){console.error(e);}}
const ACT403={
 tabTrajectory:()=>{closeM403();toPanel403('center');setTab('trajectory');},
 jobs:()=>{closeM403();openPath16('jobs');},
 vacancies:()=>{closeM403();openPath16('vacancies58');},
 education:()=>{closeM403();openPath16('education');},
 admission:()=>{closeM403();openPath16('admission58');},
 mobility:()=>{closeM403();openPath16('mobility');},
 attention:()=>{closeM403();toPanel403('right');},
 finance:()=>financeMenu(),
 housing:()=>housingMenu(),
 rental:()=>rentalMenu(),
 contacts:()=>contactsHub65(),
 romance:()=>romanceMenu(),
 romanceSearch:()=>romanceSearch18()
};
function act403(name){try{const f=ACT403[name];if(f)f();}catch(e){console.error(e);}soon403();}

// ---------- тур и проводник ----------
// Пауза, как кнопкой: «шло ли время» — и ход, и ход после окна (resumeAfterChoice), иначе выбор в карточке вернул бы
// ход (settleChoice) посреди проводника.
function pause403(win){
 if(win||!s.clock)return false;
 const was=!!(s.clock.running||s.clock.resumeAfterChoice);
 try{if(s.clock.running&&typeof toggleClock==='function')toggleClock();}catch(e){console.error(e);}
 s.clock.running=false;s.clock.resumeAfterChoice=false;
 return was;
}
function startTour403(key,{auto=false,force=false}={}){
 if(!live403())return false;
 const def=learn403Tours[key],tx=learn403T.tours[key];
 if(!def||!tx)return false;
 if(L403.cur)end403();
 const list=def.steps.map((st,i)=>i).filter(i=>!def.steps[i].opt||find403(def.steps[i].t,true));
 if(!list.length)return false;
 const o=st403();o.seen[key]=1;if(auto)o.n=(o.n||0)+1;
 if(key==='main18')o.seen.attention58=1; // «Ожидают ответа» уже показали в первых шагах
 if(o.later)delete o.later[key];
 put403(o);
 L403.plate=null;
 const win=!!def.where?.win;
 L403.cur={kind:'tour',key,def,tx,list,j:0,main:!!def.main,win,force,panel0:s.ui05?.panel||null,run0:pause403(win)};
 goStep403(0);
 return true;
}
function goStep403(j){
 const c=L403.cur;if(!c||c.kind!=='tour')return;
 c.j=Math.max(0,Math.min(j,c.list.length-1));
 const st=c.def.steps[c.list[c.j]];
 if(mob403()&&!c.win){const p=panel403(find403(st.t,true));if(p)toPanel403(p);}
 draw403();
 const el=find403(st.t);
 if(el)scroll403(el);
}
function scroll403(el){
 try{const r=el.getBoundingClientRect(),H=window.innerHeight;
  if(r.top<8||r.bottom>H-(mob403()?200:16))el.scrollIntoView({block:mob403()?'center':'nearest',inline:'nearest'});}catch(e){}
 soon403();
}
function startGuide403(key){
 if(!live403())return false;
 const def=learn403Guides[key],tx=learn403T.guides[key];
 if(!def||!tx||!(s.age>=(def.age||0)))return false;
 if(L403.cur)end403();
 L403.plate=null;
 L403.cur={kind:'guide',key,def,tx,run0:pause403(false)};
 soon403();
 return true;
}
function end403(){
 const c=L403.cur;if(!c)return;
 L403.cur=null;L403.strip=0;
 document.querySelectorAll('#learn403').forEach(e=>e.remove());
 if(c.kind==='guide'){const o=st403();o.seen['guide:'+c.key]=1;put403(o);}
 try{
  if(c.main&&c.panel0&&mob403())toPanel403(c.panel0);
  if(c.run0&&s&&!s.dead&&s.clock&&!s.clock.running&&!modalOpen403()&&!(s.pending||[]).length&&typeof toggleClock==='function')toggleClock();
 }catch(e){console.error(e);}
}
function click403(a){
 const c=L403.cur;
 if(a==='go'||a==='later'||a==='never')return plateAct403(a);
 if(!c)return;
 if(a==='next'){if(c.j<c.list.length-1)goStep403(c.j+1);else end403();return;}
 if(a==='back'){if(c.j>0)goStep403(c.j-1);return;}
 if(a==='skip'){const o=st403();if(!o.mode){o.mode='offer';put403(o);}end403();return;}
 if(a==='start'){end403();startCard403();return;}
 if(a==='resume'){act403(c.def.go);return;}
 if(a==='jump'){const st=c.def.steps[c.i];if(st&&st.open)act403(st.open);return;}
 end403();
}

// ---------- вид пузыря ----------
function tourView403(c,m){
 const U=learn403T.ui,d=c.def;
 if(c.win){if(!winIs403(d.where.win)){end403();return null;}}
 else{
  if(m)return {strip:1,text:(s.pending||[]).length?U.waitQueue:U.waitModal,btns:[['close',U.stop]]};
  if(d.where&&!where403(d.where,c.force))return {strip:1,text:U.away,btns:[...(d.go?[['resume',U.resume]]:[]),['close',U.stop]]};
 }
 const i=c.list[c.j],st=d.steps[i],tx=c.tx.steps[i];
 let el=find403(st.t),extra='';
 if(!el){const nav=navFor403(find403(st.t,true));if(nav){el=nav.el;extra=nav.text;}}
 const last=c.j===c.list.length-1;
 const btns=[];
 if(c.j>0)btns.push(['back',U.back]);
 btns.push(last&&st.last==='start'?['start',U.start,1]:['next',last?U.done:U.next,1]);
 btns.push(c.main?['skip',U.skip]:['close',U.close]);
 return {el,head:c.tx.title,title:tx[0],text:fill403(tx[1],{auto:autoText403()}),extra:extra||(el?'':U.missing),n:[c.j+1,c.list.length],btns};
}
function guideView403(c,m){
 const U=learn403T.ui,steps=c.def.steps;
 const i=steps.findIndex(st=>!done403(st.done));
 c.i=i;
 if(i<0)return {free:1,title:c.tx.title,text:U.guideDone+' '+c.tx.end,btns:[['close',U.done,1]]};
 const st=steps[i],inModal=!!st.t.label||/#modal/.test(st.t.sel||'');
 let el=find403(st.t),extra='';
 if(!el&&m&&!inModal)return {strip:1,text:(s.pending||[]).length?U.waitQueue:U.waitModal,btns:[['close',U.stop]]};
 if(!el){const nav=navFor403(find403(st.t,true));if(nav){el=nav.el;extra=nav.text;}}
 if(el&&c.si!==i){c.si=i;scroll403(el);}
 if(el&&!extra&&(el.disabled||el.getAttribute('aria-disabled')==='true')){
  const why=norm403([...el.querySelectorAll('small')].map(x=>x.textContent).join(' '));
  if(why)extra=fill403(U.gray,{why});
 }
 return {el,title:c.tx.title,text:c.tx.steps[i]||'',extra:extra||(el?'':U.missing),n:[i+1,steps.length],
  btns:[...(st.open?[['jump',U.jump,el?0:1]]:[]),['close',U.close]]};
}
function draw403(){
 if(!on403())return;
 document.querySelectorAll('#learn403').forEach(e=>e.remove());
 L403.strip=0;
 plateDraw403();
 const c=L403.cur;if(!c)return;
 if(!live403()){L403.cur=null;return;}
 const m=modalOpen403();
 const v=c.kind==='tour'?tourView403(c,m):guideView403(c,m);
 if(v)paint403(v,m);
}
function paint403(v,m){
 const U=learn403T.ui,mob=mob403();
 const root=document.createElement('div');
 root.id='learn403';root.className='learn403'+(m?' in403':'')+(mob?' mob403':'')+(v.strip?' strip403':'');
 L403.strip=v.strip?1:0;
 let box=null;
 if(v.el&&!v.strip){const r=v.el.getBoundingClientRect();box={l:r.left-5,t:r.top-5,r:r.right+5,b:r.bottom+5};}
 const W=window.innerWidth,H=window.innerHeight;
 if(box&&!m){
  const l=Math.max(0,box.l),r=Math.min(W,box.r),t=Math.max(0,box.t),b=Math.min(H,box.b);
  if(r>l&&b>t)for(const [x,y,w,h] of [[0,0,W,t],[0,b,W,H-b],[0,t,l,b-t],[r,t,W-r,b-t]]){
   if(w<=0||h<=0)continue;
   const sh=document.createElement('div');sh.className='sh403';Object.assign(sh.style,{left:x+'px',top:y+'px',width:w+'px',height:h+'px'});root.append(sh);
  }
 }
 if(box){const fr=document.createElement('div');fr.className='fr403';Object.assign(fr.style,{left:box.l+'px',top:box.t+'px',width:(box.r-box.l)+'px',height:(box.b-box.t)+'px'});root.append(fr);}
 const tip=document.createElement('div');tip.className='tip403';tip.setAttribute('role','region');tip.setAttribute('aria-label',U.label);
 const head=[v.head||'',v.n&&v.n[1]>1?fill403(U.step,{i:v.n[0],n:v.n[1]}):''].filter(Boolean).join(' · ');
 tip.innerHTML=(head?'<div class="n403">'+esc403(head)+'</div>':'')+
  (v.title?'<strong>'+esc403(v.title)+'</strong>':'')+
  '<p aria-live="polite">'+esc403(v.text)+'</p>'+(v.extra?'<p class="x403">'+esc403(v.extra)+'</p>':'')+
  '<div class="b403">'+v.btns.map(([a,l,pri])=>'<button type="button" data-a403="'+a+'"'+(pri?' class="pri403"':'')+'>'+esc403(l)+'</button>').join('')+'</div>';
 root.append(tip);
 root.addEventListener('click',e=>{
  const b=e.target.closest&&e.target.closest('[data-a403]');if(!b)return;
  e.preventDefault();e.stopPropagation();click403(b.dataset.a403);
 });
 const host=m?document.getElementById('modal'):document.body;
 host.append(root);
 place403(tip,box,m,mob);
}
function place403(tip,box,m,mob){
 const W=window.innerWidth,H=window.innerHeight,pad=8;
 let A={l:0,t:0,r:W,b:H};
 if(m){const r=document.getElementById('modal').getBoundingClientRect();A={l:Math.max(0,r.left),t:Math.max(0,r.top),r:Math.min(W,r.right),b:Math.min(H,r.bottom)};}
 const aw=A.r-A.l,narrow=mob||aw<620;
 let fab=0;
 if(!m){const f=document.querySelector('.fab39317');if(vis403(f))fab=Math.max(0,H-f.getBoundingClientRect().top)+4;}
 if(narrow){
  tip.style.width=Math.max(160,aw-2*pad)+'px';tip.style.left=(A.l+pad)+'px';
  const th=tip.offsetHeight;
  let top=A.b-th-pad-fab;
  if(box&&box.b>top-4&&box.t-A.t>th+2*pad)top=A.t+pad;
  else if(box&&box.b>top-4)top=Math.max(A.t+pad,Math.min(top,box.b+pad));
  tip.style.top=Math.max(A.t+pad,top)+'px';
  return;
 }
 const tw=Math.min(360,aw-2*pad);tip.style.width=tw+'px';
 const th=tip.offsetHeight;
 let left,top;
 if(!box){left=A.l+(aw-tw)/2;top=A.b-th-pad*3-fab;}
 else if(box.b+pad+th<=A.b-fab){top=box.b+pad;left=box.l;}
 else if(box.t-pad-th>=A.t){top=box.t-pad-th;left=box.l;}
 else{left=box.r+pad+tw<=A.r?box.r+pad:box.l-pad-tw;top=box.t;}
 left=Math.max(A.l+pad,Math.min(A.r-tw-pad,left));
 top=Math.max(A.t+pad,Math.min(A.b-th-pad,top));
 tip.style.left=left+'px';tip.style.top=top+'px';
}
function soon403(){
 if(!on403()||L403.raf)return;
 const f=()=>{L403.raf=0;try{draw403();}catch(e){console.error(e);}};
 L403.raf=typeof requestAnimationFrame==='function'?requestAnimationFrame(f):setTimeout(f,16);
}

// ---------- плашка «Впервые здесь?» ----------
function plateDraw403(){
 const p=L403.plate;
 for(const e of document.querySelectorAll('.plate403'))if(!p||e.dataset.key!==p.key)e.remove();
 if(!p)return;
 if(L403.cur||!live403()||ctx403()!==p.key){L403.plate=null;document.querySelectorAll('.plate403').forEach(e=>e.remove());return;}
 if(document.querySelector('.plate403'))return;
 const P=learn403T.plate,w=learn403Tours[p.key].where,tx=learn403T.tours[p.key];
 let anchor=null;
 if(w.win){const h=document.querySelector('#modal h2');anchor=h&&(h.closest('.hint-heading187')||h);}
 else if(w.tab)anchor=document.querySelector('.center nav.path-nav');
 else if(w.box)anchor=document.querySelector(w.box+' h3');
 if(!anchor||!anchor.parentNode)return;
 const el=document.createElement('div');el.className='plate403';el.dataset.key=p.key;el.setAttribute('data-card273','1');el.setAttribute('role','note');
 el.innerHTML='<p><strong>'+esc403(P.q)+'</strong> '+esc403(fill403(P.more,{name:tx.name||tx.title}))+'</p><div class="b403">'+
  [['go',P.go,1],['later',P.later],['never',P.never]].map(([a,l,pri])=>'<button type="button" data-a403="'+a+'"'+(pri?' class="pri403"':'')+'>'+esc403(l)+'</button>').join('')+'</div>';
 el.addEventListener('click',e=>{
  const b=e.target.closest&&e.target.closest('[data-a403]');if(!b)return;
  e.preventDefault();e.stopPropagation();plateAct403(b.dataset.a403);
 });
 anchor.parentNode.insertBefore(el,anchor.nextSibling);
}
function plateAct403(a){
 const p=L403.plate;if(!p)return;
 L403.plate=null;document.querySelectorAll('.plate403').forEach(e=>e.remove());
 const o=st403();
 if(a==='go'){startTour403(p.key);return;}
 if(a==='later'){o.later[p.key]=Date.now();put403(o);return;}
 if(a==='never'){o.mode='off';put403(o);try{if(typeof toast==='function')toast(learn403T.plate.off);}catch(e){}}
}

// ---------- после нажатия игрока: где он и не пора ли показать тур ----------
function scan403(){
 L403.scanT=0;
 if(!live403()||L403.cur||quiet403())return;
 try{if(typeof startupNotice180==='function'&&startupNotice180())return;if(typeof tutorialActive180==='function'&&tutorialActive180())return;}catch(e){return;}
 const key=ctx403();
 if(!key){if(L403.plate){L403.plate=null;soon403();}return;}
 const o=st403();
 if(o.seen[key])return;
 if(L403.plate&&L403.plate.key===key)return;
 const later=o.later[key];
 if(later&&Date.now()-later<864e5)return;
 const mode=mode403(o);
 if(mode==='off')return;
 if(mode==='auto'){startTour403(key,{auto:true});return;}
 L403.plate={key};o.later[key]=Date.now();put403(o);
 soon403();
}
function gesture403(e){
 if(!e||!e.isTrusted||!on403())return;
 install403();
 if(e.target&&e.target.closest&&e.target.closest('#learn403,.plate403'))return;
 if(L403.scanT)clearTimeout(L403.scanT);
 L403.scanT=setTimeout(scan403,140);
}
function key403(e){
 if(!on403()||!L403.cur||e.key!=='Escape'||L403.strip)return;
 e.preventDefault();e.stopPropagation();end403();
}
function hints403(){
 try{document.documentElement.classList.toggle('nohints403',!!(on403()&&typeof s!=='undefined'&&s&&s.hintsDisabled180));}catch(e){}
}
function install403(){
 if(L403.inst||!on403())return;
 L403.inst=1;
 const d=document.getElementById('modal');
 if(d&&typeof MutationObserver==='function'){
  new MutationObserver(list=>{
   const ours=n=>n.nodeType===1&&(n.id==='learn403'||n.classList?.contains('plate403'));
   if(list.every(m=>m.type==='childList'&&[...m.addedNodes,...m.removedNodes].every(ours)))return;
   soon403();
  }).observe(d,{attributes:true,attributeFilter:['open'],childList:true});
 }
}
document.addEventListener('click',gesture403,false);
document.addEventListener('keydown',key403,true);
window.addEventListener('scroll',()=>{if(L403.cur&&on403())soon403();},true);
window.addEventListener('resize',()=>{if((L403.cur||L403.plate)&&on403())soon403();});
render=function(...a){
 const r=B403.render.apply(this,a);
 if(on403()){try{hints403();install403();if(L403.cur||L403.plate)soon403();}catch(e){console.error(e);}}
 return r;
};

// ---------- новый старт ----------
function startMain403(force){
 if(!live403())return false;
 const key=s.age>=16?'main18':'main0',o=st403();
 if(!force&&o.seen[key])return false;
 return startTour403(key,{force:true});
}
if(B403.beginTutorial180)beginTutorial180=function(previous=null){
 if(!on403()||!s)return B403.beginTutorial180.apply(this,arguments);
 const st=s.onboarding180??={};
 st.status='finished';st.step=0;
 // как beginTutorial180: время стоит, пока идёт тур; было запущено — пойдёт после (end403).
 const was=!!(previous?previous.running:(s.clock&&(s.clock.running||s.clock.resumeAfterChoice)));
 if(s.clock){s.clock.running=false;s.clock.resumeAfterChoice=false;s.clock.choiceActive=false;}
 const ok=startMain403(false);
 if(ok&&L403.cur)L403.cur.run0=was;
 else if(!ok&&was&&!s.dead&&s.clock&&!(s.pending||[]).length&&!modalOpen403()&&typeof toggleClock==='function')toggleClock();
 if(typeof save==='function')save();
};
function startCard403(){
 if(!live403())return;
 const T=learn403T.start,O=T.opts,kid=s.age<16;
 let lvl='off';try{if(typeof lvl325==='function')lvl=lvl325();}catch(e){}
 const mode=s.housing?.mode||'none';
 const home=T.home[mode]||T.home[mode==='own'?'own':'rent']||'';
 const busy=[s.job?T.work:'',s.study||s.path16?.study?T.study:''].filter(Boolean);
 let months=0;try{const per=countries[s.country].cost/12;months=per>0?Math.floor((s.cash||0)/per):0;}catch(e){}
 const rows=[{label:T.now,value:[home,busy.length?busy.join(', '):kid?'':T.noWork].filter(Boolean).join(' · ')}];
 if(!kid)rows.push({label:T.money,value:months>=1?fill403(T.months,{n:months}):T.few},{label:T.auto,value:lvl==='off'?T.autoOff:(T.autoOn[lvl]||T.autoOn.some)});
 const age=(n,lab)=>s.age>=n?{}:{disabled:true,hint:fill403(T.ageNote,{n})};
 const opt=(k,fn,extra={})=>({label:O[k][0],hint:O[k][1],fn,...extra});
 const opts=kid?[
  ...(s.clock&&!s.clock.running?[opt('go',()=>{if(!s.clock.running)toggleClock();})]:[]),
  opt('country',()=>countryLife391(s.country)),
  {label:O.close[0],fn:()=>{}}
 ]:[
  opt('jobs',()=>startGuide403('jobs'),age(16)),
  opt('study',()=>startGuide403('study'),age(16)),
  opt(mode==='parents'?'move':'home',()=>startGuide403('move'),age(18)),
  opt('love',()=>startGuide403('love'),age(18)),
  ...(typeof goalsMenu296==='function'?[opt('goal',()=>goalsMenu296())]:[]),
  ...(typeof countryLife391==='function'?[opt('country',()=>countryLife391(s.country))]:[]),
  ...(typeof autoMenu325==='function'?[opt('auto',()=>autoMenu325())]:[]),
  {label:O.close[0],fn:()=>{}}
 ];
 const text=kid?T.textKid:lvl==='off'?T.textOff:T.textOn;
 let card=false;
 try{if(typeof nextCard273!=='undefined'){card=true;nextCard273={kind:'start403',area:T.title,rows,
  main:kid?[O.go[0],O.country[0]]:[O.jobs[0],O.study[0],O.move[0],O.home[0],O.love[0]],
  settings:kid?[]:[O.goal[0],O.country[0],O.auto[0]],settingsTitle:T.more};}}catch(e){}
 show(T.title,card?'':text,opts);
 // Главное — «можно ничего не нажимать» — на виду, над кнопками, а не в «Подробнее» (свой блок карточки 273).
 if(card){const put=()=>{const d=document.getElementById('modal');if(!d||!d.open||d.querySelector('.lead403'))return;
  const at=d.querySelector('.main273')||d.querySelector('.options');if(!at)return;
  const p=document.createElement('p');p.className='lead403';p.setAttribute('data-card273','1');p.textContent=text;at.before(p);};
  put();if(typeof queueMicrotask==='function')queueMicrotask(put);}
}

// ---------- «Помощь» ----------
function toursMenu403(){
 if(!live403())return;
 const M=learn403T.toursMenu,o=st403();
 const keys=[s.age>=16?'main18':'main0',...learn403Order];
 show(M.title,M.text,[...keys.map(key=>{
  const d=learn403Tours[key],tx=learn403T.tours[key],young=!(s.age>=(d.age||0));
  return {label:tx.name||tx.title,hint:young?fill403(M.age,{n:d.age}):o.seen[key]?M.seen:M.fresh,disabled:young,fn:()=>runTour403(key)};
 }),{label:learn403T.ui.close,fn:()=>{}}]);
}
function runTour403(key){
 const d=learn403Tours[key];
 if(!d||!live403())return;
 if(d.main)return startMain403(true);
 if(key==='gate276'){show(learn403T.tours.gate276.title,learn403T.toursMenu.gateText,[{label:learn403T.ui.done,fn:()=>{}}]);return;}
 if(d.open)act403(d.open);else if(d.go)act403(d.go);
 setTimeout(()=>{if(live403()&&!L403.cur)startTour403(key,{force:true});},160);
}
function helpOpts403(opts){
 const H=learn403T.help,o=st403(),out=[];
 const M=H.modes,mode=o.mode;
 const cycle={null:'auto',auto:'offer',offer:'off',off:'auto'};
 for(const x of opts){
  const l=String(x?.label||'');
  if(/^Пройти обучение заново/.test(l)){
   out.push({label:H.start,hint:H.startHint,fn:()=>startCard403()},
    {label:H.tours,hint:H.toursHint,fn:()=>toursMenu403()},
    {label:H.again,hint:H.againHint,fn:()=>startMain403(true)});
   continue;
  }
  if(/^Показывать игровые подсказки/.test(l)){out.push({...x,hint:H.hintsHint});continue;}
  if(/^Закрыть$/.test(l)&&s){
   out.push({label:H.mode+(mode?M[mode]:M.def),hint:H.modeHint,fn:()=>{const q=st403();q.mode=cycle[String(q.mode)]||'auto';put403(q);helpMenu180();}},
    {label:H.reset,hint:H.resetHint,fn:()=>{const q=st403();put403({v:1,mode:q.mode,seen:{},later:{},n:0});try{toast(H.resetDone);}catch(e){}}});
  }
  out.push(x);
 }
 return out;
}
if(B403.helpMenu180)helpMenu180=function(...a){
 if(!on403()||!s)return B403.helpMenu180.apply(this,a);
 const sh=show;let used=false;
 show=function(title,text,opts,...more){
  if(!used&&title==='Помощь'&&Array.isArray(opts)){used=true;show=sh;return sh.call(this,title,text?text+' '+learn403T.help.text:learn403T.help.text,helpOpts403(opts),...more);}
  return sh.call(this,title,text,opts,...more);
 };
 try{return B403.helpMenu180.apply(this,a);}finally{show=sh;}
};
