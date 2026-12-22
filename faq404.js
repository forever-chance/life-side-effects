'use strict';
// Сборка 404: «Вопросы и проводник» (план — docs/plans/tutorial/plan-403.md, раздел 3.5). Вопросы и тексты — faq404-data.js.
// • Вопросы живут в «Найти действие» (переключатель «Действия · Вопросы», и в «Действиях» — «Похоже на вопрос») и в
//   «Помощь → Вопросы и ответы». Поиск — по вопросу, синонимам и разделу (ё = е, окончания слов не мешают).
// • Нажатие на вопрос запускает проводник на движке 403 (слой #learn403, L403.cur kind 'faq'): подсвечивает кнопку,
//   после нажатия — следующую, до цели. Шаг — это «где мы»: проводник берёт самый дальний шаг, чьё at уже на экране,
//   поэтому можно идти своим путём, короче или вернуться. Клики не перехватываются.
// • Нельзя сейчас (возраст, нет работы, пары, детей) — проверки по тому, что хранит игра; серая кнопка — её причина из
//   <small>. «Как это исправить» запускает другой вопрос, текущий кладётся в стек («Назад к вопросу»).
//   «Перейти сразу» — нажимает те же кнопки за игрока (только переходы; решающую кнопку цели — никогда).
// • Профессии (pick) — дальше шаги «Как стать» (steps321): следующая кнопка пути; гражданство (path '332') —
//   «Путь к гражданству» (pathData332).
// • Пройденные вопросы — window.localStorage 'life403-learn' (поле faq), в s ничего. Под navigator.webdriver без
//   window.__learn403On выключено. Отрисовка не пишет в s, Math.random нет, верхних let/var нет (проба 351).
const B404={guideView403,click403,draw403,shortcuts23:typeof shortcuts23==='function'?shortcuts23:null,
 updateActionSearch24:typeof updateActionSearch24==='function'?updateActionSearch24:null,
 helpMenu180:typeof helpMenu180==='function'?helpMenu180:null};
const L404={mode:'act',max:3};

function q404(id){return faq404Q.find(q=>q.id===id)||null;}
function on404(){try{return on403();}catch(e){return false;}}
function n404(t){return norm403(t).toLocaleLowerCase('ru');}
function rx404(t){return '^'+norm403(t).replace(/[.*+?^${}()|[\]\\]/g,'\\$&');}

// ---------- можно ли сейчас (только чтение) ----------
function kids404(min){
 try{return (s.people||[]).filter(p=>p.alive&&typeof ownChild53==='function'&&ownChild53(p)&&p.age<18&&p.age>=min);}catch(e){return [];}
}
const CHK404={
 job:()=>s.job?'':faq404T.why.job,
 partner:()=>{try{return typeof currentPartner==='function'&&currentPartner()?'':faq404T.why.partner;}catch(e){return '';}},
 kid3:()=>kids404(3).length?'':kids404(0).length?fill403(faq404T.why.kidAge,{n:3}):faq404T.why.kid,
 kid6:()=>kids404(6).length?'':kids404(0).length?fill403(faq404T.why.kidAge,{n:6}):faq404T.why.kid,
 parents:()=>{try{return typeof homeParents298!=='function'||homeParents298().length?'':faq404T.why.parents;}catch(e){return '';}}
};
function ageWhy404(q){
 const a=q.age||[];
 if(a[0]!=null&&!(s.age>=a[0]))return fill403(faq404T.why.age,{n:a[0]});
 if(a[1]!=null&&s.age>a[1])return fill403(faq404T.why.until,{n:a[1]+1});
 return '';
}
function block404(q){
 if(!s||s.dead)return {why:faq404T.why.dead};
 const w=ageWhy404(q);if(w)return {why:w,age:1};
 for(const [k,fix] of q.need||[]){const f=CHK404[k];const why=f?f():'';if(why)return {why,fix};}
 return null;
}

// ---------- шаги ----------
function steps404(c){
 const q=c.q;
 if(c.st)return c.st;
 let st=(q.steps||[]).slice();
 if(q.pick){
  const p=profession16(q.pick);
  st=[F404.tr,F404.sec('jobs',learn403T.guides.jobs.steps[1]),
   {t:{fn:'professionCatalog180',in:'.center'},at:{win:['^Каталог профессий']}},
   {t:{sel:'#modal button.path321[onclick*="pathMenu321(\''+q.pick+'\'"]'},at:{win:['path321'],has:p?p.title:''},
    x:fill403(faq404T.p321.catalog,{p:p?p.title:''}),k321:1},
   {dyn:'p321'}];
 }
 if(q.path==='332'){st=st.map(x=>x.at&&x.at.win&&x.at.win.includes('citizen332')?{...x,k332:1}:x);st.push({dyn:'p332'});}
 c.st=st;
 return st;
}
function at404(a){
 if(!a)return false;
 if(a.win){
  if(!winIs403(a.win))return false;
  if(a.has){const d=document.getElementById('modal');if(!n404(d&&d.textContent).includes(n404(a.has)))return false;}
  return true;
 }
 if(a.tab){if(tab!==a.tab)return false;if(a.sec&&!a.sec.includes(sec403()))return false;return true;}
 return false;
}
// Самый дальний шаг, который уже на экране; дальше него — текущий.
function cur404(c,st){
 let i=-1;
 for(let k=0;k<st.length;k++){
  const S=st[k];let ok;
  // шаг «Как стать» / «Путь к гражданству» сделан, когда нажали его кнопку и окно пути сменилось другим
  if(S.dyn==='p321')ok=!!(c.f.p321&&c.hit[k])&&!winIs403(['path321','^Каталог профессий']);
  else if(S.dyn==='p332')ok=!!(c.f.p332&&c.hit[k])&&!winIs403(['citizen332']);
  else ok=at404(S.at);
  if(ok){i=k;if(S.k321)c.f.p321=1;if(S.k332)c.f.p332=1;}
 }
 return i+1;
}
// Цель шага, который ведёт по «Как стать» / «Путь к гражданству».
function dyn404(c,S){
 if(S.dyn==='p321'){
  const pid=c.q.pick,P=faq404T.p321;let L=null;
  try{L=steps321(pid,s.country);}catch(e){console.error(e);}
  const list=L&&L.list||[];
  const next=list.find(x=>x.state==='todo');
  const p=profession16(pid);
  if(!next)return {done:1,text:fill403(P.all,{p:p?p.title.toLocaleLowerCase('ru'):''})};
  const fix=next.fix||next.alt;
  const head=fill403(P.next,{s:next.label,v:String(next.value||'').replace(/\.\s*$/,'')}); /* 408: «₽/мес.» без второй точки */
  if(!fix)return {stuck:1,text:fill403(P.stuck,{s:next.label,v:next.value||''})};
  return {t:{label:rx404(fix.label)},text:head+' '+fill403(P.press,{b:norm403(fix.label)})};
 }
 if(S.dyn==='p332'){
  let d=null;try{d=pathData332(s.country);}catch(e){console.error(e);}
  const P=faq404T.p332;
  if(!d||d.citizen)return {done:1,text:P.citizen};
  const b=typeof T332!=='undefined'?T332.btnPmj:'';
  return {t:{label:rx404(b)},text:fill403(P.next,{b})};
 }
 return null;
}
function btnLabel404(el){
 if(!el)return '';
 const st=el.querySelector&&el.querySelector('strong');
 let t=st?st.textContent:label403(el);
 t=norm403(String(t).split('\n')[0]);
 return t.length>60?t.slice(0,58)+'…':t;
}
// Цель — в поле зрения: и в экране, и в прокрутке окна (иначе клик по рамке попадёт мимо окна и закроет его).
function scroll404(el){
 try{
  const H=window.innerHeight-(mob403()?200:16);let r=el.getBoundingClientRect(),up=r.top<8,out=up||r.bottom>H;
  for(let p=el.parentElement;p&&!out&&p!==document.body;p=p.parentElement){
   const cs=getComputedStyle(p);if(!/(auto|scroll|hidden)/.test(cs.overflowY+cs.overflowX)&&p.id!=='modal')continue;
   const m=p.getBoundingClientRect();if(r.top<m.top+4){out=up=true;}else if(r.bottom>m.bottom-4)out=true;
  }
  // закрыта другим слоем (липкая полоса вкладок, шапка) — тоже прокрутить, к середине
  let hid=false;
  if(!out){const x=r.left+r.width/2,y=r.top+Math.min(r.height/2,12),h=document.elementFromPoint(x,y);
   hid=!!h&&!el.contains(h)&&!h.contains(el)&&!(h.closest&&h.closest('#learn403'));}
  // сверху у панелей липкие полосы — туда прокручиваем к середине
  if(out||hid)el.scrollIntoView({block:mob403()||hid||up?'center':'nearest',inline:'nearest'});
 }catch(e){}
 soon403();
}
// Цель — в закрытой раскрывашке («Подробнее», «Ещё»): сначала показываем её заголовок.
function shut404(el){
 const dd=el&&el.closest&&el.closest('details:not([open])');
 if(!dd)return null;
 const sm=dd.querySelector(':scope > summary');
 if(!sm||sm.contains(el))return null;
 return sm;
}
function grayWhy404(el){
 if(!el||!(el.disabled||el.getAttribute('aria-disabled')==='true'))return '';
 return norm403([...el.querySelectorAll('small,.why273')].map(x=>x.textContent).join(' '))||' ';
}
function modalSpec404(t){const list=Array.isArray(t)?t:[t];return list.some(x=>x&&(x.label||/#modal/.test((x.sel||'')+(x.in||''))));}

// ---------- вид пузыря ----------
function fixBtn404(c,fix){
 const f=fix&&q404(fix);
 if(!f||f.id===c.q.id||c.stack.includes(f.id)||c.stack.length>=L404.max)return null;
 return ['fix404',faq404T.ui.fix];
}
function fixLine404(c,fix){const f=fix&&q404(fix);return f&&fixBtn404(c,fix)?' '+fill403(faq404T.ui.fixTo,{q:f.q}):'';}
function tail404(c,btns){
 const U=faq404T.ui;
 if(c.stack.length)btns.push(['back404',U.back]);
 btns.push(['close404',U.close]);
 return btns;
}
function faqView404(c,m){
 const U=faq404T.ui,q=c.q;
 c.fixId=null;c.el=null;
 const b=block404(q);
 if(b){
  c.fixId=b.fix||null;
  const btns=[];const fb=fixBtn404(c,b.fix);if(fb)btns.push([fb[0],fb[1],1]);
  if(!b.age&&!s.dead)btns.push(['jump404',U.jump]);
  return {head:U.head,title:q.q,text:q.ans,extra:fill403(U.now,{why:b.why})+fixLine404(c,b.fix),btns:tail404(c,btns)};
 }
 const st=steps404(c);
 let i=cur404(c,st);
 if(c.i0==null)c.i0=i;
 let dyn=null;
 if(!c.reached&&i<st.length&&st[i].dyn){
  dyn=dyn404(c,st[i]);
  if(dyn&&dyn.done){c.reached=1;c.endText=dyn.text;}
 }
 if(c.reached||i>=st.length){
  c.reached=1;
  const E=q.end||{};
  let el=E.t?find403(E.t):null,extra='',gray='';
  if(!el&&E.t){const nav=navFor403(find403(E.t,true));if(nav){el=nav.el;extra=nav.text;c.se=0;}}
  if(el&&m&&!el.closest('#modal'))el=null;
  const sm=el&&!extra?shut404(el):null;
  if(sm){el=sm;extra=fill403(U.openMore,{b:btnLabel404(sm)});c.se=0;}
  else if(el&&!extra&&c.se!==1){c.se=1;scroll404(el);}
  if(el&&!extra){gray=grayWhy404(el);if(gray){extra=fill403(U.now,{why:gray.trim()||U.missing})+fixLine404(c,E.fix);c.fixId=E.fix||null;}}
  const btns=[];
  if(gray){const fb=fixBtn404(c,E.fix);if(fb)btns.push(fb);}
  if(c.stack.length){const back=q404(c.stack[c.stack.length-1]);btns.push(['ret404',U.ret,1]);if(back)extra=(extra?extra+' ':'')+fill403(U.retTo,{q:back.q});}
  else btns.push(['done404',U.done,1]);
  btns.push(['more404',U.more]);
  return {el,head:U.head,title:q.q,text:U.goal+' '+(c.endText||E.x||(q.pick?faq404T.p321.end:q.path==='332'?faq404T.p332.end:'')),extra,btns};
 }
 const S=st[i];
 let t=S.t,text='';
 if(S.dyn){
  if(dyn&&dyn.stuck)return {head:U.head,title:q.q,text:dyn.text,btns:tail404(c,[])};
  t=dyn&&dyn.t;text=dyn?dyn.text:'';
 }
 let el=t?find403(t):null,extra='';
 const inM=!!t&&modalSpec404(t);
 if(m&&(!el||!el.closest('#modal'))&&!inM){
  const queue=!!(s.pending||[]).length;
  return {strip:1,text:queue?U.waitQueue:U.waitModal,btns:[...(queue?[]:[['shut404',U.shut,1]]),['close404',U.close]]};
 }
 let navd=0,hid=null;
 if(!el&&t){hid=find403(t,true);const nav=navFor403(hid);if(nav){el=nav.el;extra=nav.text;navd=1;}}
 const real=navd?hid:el,sm=el&&!extra?shut404(el):null;
 if(sm){el=sm;extra=fill403(U.openMore,{b:btnLabel404(sm)});}
 c.el=extra&&!sm?null:el;c.vi=i;
 const sk=i+(sm?'m':'')+(navd?'n':'');
 if(el&&c.si!==sk){c.si=sk;scroll404(el);}
 if(!text)text=S.x||(real?fill403(U.press,{b:btnLabel404(real)}):'');
 if(i===c.i0&&!c.moved)text=q.ans+' '+text;else c.moved=1;
 const btns=[];
 const gray=el&&!extra?grayWhy404(el):'';
 if(gray){extra=fill403(U.now,{why:gray.trim()||U.missing})+fixLine404(c,S.fix);c.fixId=S.fix||null;const fb=fixBtn404(c,S.fix);if(fb)btns.push([fb[0],fb[1],1]);}
 else if(!S.dyn)btns.push(['jump404',U.jump,el?0:1]);
 if(!el&&!extra)extra=U.missing;
 return {el,head:U.head,title:q.q,text,extra,n:[i+1,st.length],btns:tail404(c,btns)};
}

// ---------- кнопки пузыря ----------
// «Перейти сразу»: те же нажатия, что сделал бы игрок, — пока шаги ведут вперёд; решающую кнопку цели и шаги
// «Как стать» не нажимаем.
function jump404(c){
 for(let n=0;n<14&&L403.cur===c;n++){
  const st=steps404(c),i=cur404(c,st);
  if(i>=st.length)break;
  const S=st[i];if(S.dyn)break;
  const el=find403(S.t,true);
  if(!el||el.disabled||el.getAttribute('aria-disabled')==='true')break;
  const sm=shut404(el);if(sm){try{sm.click();}catch(e){break;}if(shut404(el))break;}
  if(modalOpen403()&&!el.closest('#modal')){if((s.pending||[]).length)break;closeM403();}
  const p=panel403(el);if(p)toPanel403(p);
  try{el.click();}catch(e){console.error(e);break;}
  if(cur404(c,steps404(c))<=i)break;
 }
 c.moved=1;
 soon403();
}
function done404(c){
 if(!c||!c.reached)return;
 const o=st403();o.faq=o.faq||{};o.faq.done=o.faq.done||{};o.faq.done[c.key]=1;put403(o);
}
function startFaq404(id,opt={}){
 if(!live403())return false;
 const q=q404(id);if(!q)return false;
 const prev=L403.cur;let run0;
 if(prev&&prev.kind==='faq'&&opt.keep){run0=prev.run0;L403.cur=null;L403.strip=0;document.querySelectorAll('#learn403').forEach(e=>e.remove());}
 else{if(prev)end403();run0=pause403(false);}
 L403.plate=null;
 L403.cur={kind:'faq',key:id,q,stack:opt.stack||[],run0,f:{},hit:{},i0:null};
 soon403();
 return true;
}
function faqClick404(a){
 const c=L403.cur;if(!c||c.kind!=='faq')return;
 if(a==='jump404')return jump404(c);
 if(a==='fix404'){const f=c.fixId;if(f&&q404(f))startFaq404(f,{keep:1,stack:[...c.stack,c.key]});return;}
 if(a==='ret404'||a==='back404'){done404(a==='ret404'?c:null);const st=c.stack.slice(),id=st.pop();if(id)startFaq404(id,{keep:1,stack:st});return;}
 if(a==='shut404'){if(!(s.pending||[]).length)closeM403();soon403();return;}
 if(a==='more404'){done404(c);end403();faqMenu404();return;}
 if(a==='done404')done404(c);
 end403();
}
// Нажали ли подсвеченную кнопку (только смотрим, клик не останавливаем).
// После любого нажатия и раскрытия «Подробнее» — пересчитать пузырь (раскрывашку наблюдатель #modal не видит).
document.addEventListener('click',e=>{
 const c=L403.cur;if(!c||c.kind!=='faq')return;
 try{if(c.el&&c.el.contains(e.target))c.hit[c.vi]=1;}catch(err){}
 setTimeout(soon403,40);
},true);
document.addEventListener('toggle',()=>{const c=L403.cur;if(c&&c.kind==='faq')soon403();},true);
// Раскладка может сдвинуться после отрисовки (прокрутка панелей, шрифты): рамка проверяется ещё раз.
draw403=function(...a){
 const r=B404.draw403.apply(this,a);
 const c=L403.cur;
 if(c&&c.kind==='faq'&&on404()){
  const fr=document.querySelector('#learn403 .fr403'),el=c.vis;
  if(fr&&el){const b=el.getBoundingClientRect(),f=fr.getBoundingClientRect();c.box=[b.left,b.top];
   clearTimeout(c.chk);c.chk=setTimeout(()=>{if(L403.cur!==c||!el.isConnected)return;const n=el.getBoundingClientRect();
    if(Math.abs(n.left-c.box[0])>2||Math.abs(n.top-c.box[1])>2)soon403();},180);}
 }
 return r;
};
guideView403=function(c,m){
 if(c&&c.kind==='faq'){const v=faqView404(c,m);c.vis=v&&!v.strip?v.el||null:null;return v;}
 return B404.guideView403.apply(this,arguments);
};
click403=function(a){
 const c=L403.cur;
 if(c&&c.kind==='faq'&&/404$/.test(String(a)))return faqClick404(a);
 return B404.click403.apply(this,arguments);
};

// ---------- поиск и списки ----------
function hay404(q){return n404([q.q,q.syn,faq404Cats[q.cat]].join(' ')).replace(/[«»,.?!—:;()]/g,' ');}
function match404(q,query){
 const terms=n404(query).replace(/[«»,.?!—:;()]/g,' ').split(/\s+/).filter(Boolean);
 if(!terms.length)return true;
 const h=hay404(q);
 return terms.every(t=>h.includes(t)||(t.length>=5&&h.includes(t.slice(0,-2)))||(t.length>=4&&h.includes(t.slice(0,-1))));
}
function search404(query){return faq404Q.filter(q=>match404(q,query));}
function note404(q,done){
 const N=faq404T.note,a=q.age||[];
 if(s&&a[0]!=null&&!(s.age>=a[0]))return fill403(N.age,{n:a[0]});
 if(s&&a[1]!=null&&s.age>a[1])return fill403(N.until,{n:a[1]+1});
 return done[q.id]?N.done:'';
}
function item404(q,done,cat){
 const n=note404(q,done),age=!!(s&&ageWhy404(q));
 return '<button type="button" class="faq404-q'+(age?' age404':'')+'" data-faq404="'+esc403(q.id)+'" onclick="faqGo404(\''+esc403(q.id)+'\')"><strong>'+esc403(q.q)+'</strong>'+
  ((n||cat)?'<small>'+esc403(n||cat)+'</small>':'')+'</button>';
}
function list404(query,limit){
 const o=st403(),done=o.faq&&o.faq.done||{},found=search404(query);
 if(!found.length)return '<p class="sub faq404-none">'+esc403(faq404T.none)+'</p>';
 if(limit)return found.slice(0,limit).map(q=>item404(q,done,faq404Cats[q.cat])).join('');
 const by={};for(const q of found)(by[q.cat]=by[q.cat]||[]).push(q);
 return Object.keys(faq404Cats).filter(k=>by[k]).map(k=>'<div class="grp404">'+esc403(faq404Cats[k])+'</div>'+by[k].map(q=>item404(q,done,'')).join('')).join('');
}
function faqGo404(id){
 if(!live403())return;
 try{if(modalOpen403())closeModal();}catch(e){}
 startFaq404(id);
}
function faqFilter404(v){const b=document.getElementById('faq404-list');if(b)b.innerHTML=list404(v||'');}
function faqMenu404(){
 if(!live403())return;
 const T=faq404T;
 show(T.title,T.text,[{label:T.ui.close,fn:()=>{}}]);
 const d=document.getElementById('modal'),opt=d&&d.querySelector('.options');
 if(!opt)return;
 opt.insertAdjacentHTML('beforebegin','<div class="faq404-menu" data-card273="1"><label class="faq404-search">'+esc403(T.search)+
  '<input id="faq404-q" type="search" autocomplete="off" placeholder="'+esc403(T.placeholder)+'" oninput="faqFilter404(this.value)"></label>'+
  '<div id="faq404-list" class="faq404-list">'+list404('')+'</div></div>');
}
// «Найти действие»: переключатель «Действия · Вопросы» и вопросы по тому же запросу.
function findQuery404(){const i=document.getElementById('action-query24');return i?i.value:'';}
function faqFind404(){
 const d=document.getElementById('modal');if(!d||!d.open)return;
 const res=document.getElementById('action-results24'),srch=d.querySelector('.action-search24');
 if(!res||!srch)return;
 if(!d.querySelector('.seg404')){
  const T=faq404T;
  // под строкой поиска: на телефоне над ней липкая полоса закрывает соседей
  srch.insertAdjacentHTML('afterend','<div class="seg404" data-card273="1">'+
   ['act','faq'].map(k=>'<button type="button" data-seg404="'+k+'" onclick="faqSeg404(\''+k+'\')">'+esc403(T.seg[k])+(k==='faq'?' · '+faq404Q.length:'')+'</button>').join('')+'</div>');
  res.insertAdjacentHTML('afterend','<div id="faq404-find" class="faq404-list" data-card273="1"></div>');
 }
 faqFindDraw404();
}
function faqFindDraw404(){
 const d=document.getElementById('modal'),box=document.getElementById('faq404-find'),res=document.getElementById('action-results24');
 if(!d||!box||!res)return;
 const faq=L404.mode==='faq',q=findQuery404();
 for(const b of d.querySelectorAll('.seg404 button')){const on=b.dataset.seg404===L404.mode;b.classList.toggle('on404',on);b.setAttribute('aria-pressed',on?'true':'false');}
 res.hidden=faq;
 const g=document.getElementById('action-group24');if(g&&g.closest('label'))g.closest('label').hidden=faq;
 if(faq){box.innerHTML=list404(q);return;}
 const found=q.trim()?search404(q):[];
 box.innerHTML=found.length?'<div class="grp404">'+esc403(faq404T.alsoHead)+'</div>'+list404(q,3):'';
}
function faqSeg404(k){L404.mode=k==='faq'?'faq':'act';faqFindDraw404();}
if(B404.shortcuts23)shortcuts23=function(...a){
 const r=B404.shortcuts23.apply(this,a);
 if(on404()&&s&&!s.dead){try{faqFind404();}catch(e){console.error(e);}}
 return r;
};
if(B404.updateActionSearch24)updateActionSearch24=function(...a){
 const r=B404.updateActionSearch24.apply(this,a);
 if(on404()){try{faqFindDraw404();}catch(e){console.error(e);}}
 return r;
};
// «Помощь» → «Вопросы и ответы» (после «С чего начать»).
if(B404.helpMenu180)helpMenu180=function(...a){
 if(!on404()||!s)return B404.helpMenu180.apply(this,a);
 const sh=show;let used=false;
 show=function(title,text,opts,...more){
  if(!used&&title==='Помощь'&&Array.isArray(opts)){
   used=true;show=sh;
   const H=faq404T.help,it={label:H.label,hint:H.hint,fn:()=>faqMenu404()};
   const j=opts.findIndex(x=>x&&x.label===learn403T.help.start);
   const k=j>=0?j+1:Math.max(0,opts.findIndex(x=>x&&/^Закрыть$/.test(String(x.label))));
   opts=[...opts.slice(0,k),it,...opts.slice(k)];
   return sh.call(this,title,text,opts,...more);
  }
  return sh.call(this,title,text,opts,...more);
 };
 try{return B404.helpMenu180.apply(this,a);}finally{show=sh;}
};
