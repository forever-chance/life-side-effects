'use strict';
/* 393 «Масло»: новое оформление по утверждённому прототипу владелицы. Только вид: стили — oil393.css (всё под html.oil393),
   здесь — класс темы, фильтр «наклейки» портретов, переключатель день/ночь и «…» в шапке, разбор окон после показа.
   Ничего не пишет в s, не тратит Math.random; выбор темы — window.localStorage 'life393-theme' (в сохранение не идёт).
   Подписи кнопок, порядок вариантов, choose(i), заголовки show() не меняются: разбор окна только ставит классы
   (плитка на всю ширину, пустая раскрывашка) и группирует результаты «Найти действие» по разделам. */
const oil393={menu:false,obs:null,q:false};
function oilTheme393(){try{return window.localStorage.getItem('life393-theme')==='day'?'day':'night';}catch(e){return 'night';}}
function oilApply393(t){const r=document.documentElement;r.classList.add('oil393');r.classList.toggle('day',t==='day');
 const m=document.querySelector('meta[name="theme-color"]');if(m)m.setAttribute('content',t==='day'?'#e6dfd2':'#0f1011');
 for(const b of document.querySelectorAll('.thm393 button'))b.setAttribute('aria-pressed',String(b.dataset.th===t));}
function oilSetTheme393(t){try{window.localStorage.setItem('life393-theme',t);}catch(e){}oilApply393(t);}
const oilSun393='<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v2.4M12 19.1v2.4M2.5 12h2.4M19.1 12h2.4M5.3 5.3l1.7 1.7M17 17l1.7 1.7M5.3 18.7 7 17M17 7l1.7-1.7"/></svg>';
const oilMoon393='<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"><path d="M19.5 15.2A8 8 0 0 1 8.8 4.5a8 8 0 1 0 10.7 10.7Z"/></svg>';
function oilDefs393(){if(document.getElementById('oil393-defs')||!document.body)return;const d=document.createElement('div');d.id='oil393-defs';d.setAttribute('aria-hidden','true');d.style.cssText='position:absolute;width:0;height:0;overflow:hidden';
 d.innerHTML='<svg width="0" height="0"><defs><filter id="stick393" color-interpolation-filters="sRGB"><feMorphology in="SourceAlpha" operator="dilate" radius="2.6" result="d"/><feGaussianBlur in="d" stdDeviation="1" result="db"/><feComponentTransfer in="db" result="dt"><feFuncA type="discrete" tableValues="0 1"/></feComponentTransfer><feFlood flood-color="#efe9df" result="fl"/><feComposite in="fl" in2="dt" operator="in" result="pad"/><feMerge><feMergeNode in="pad"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs></svg>';
 document.body.appendChild(d);}
/* шапка: солнце и луна слева от «Персонажи», «…» на телефоне (Сохранить и «?» — в нём) */
function oilHeader393(){const nav=document.querySelector('#app header .toplinks');if(!nav)return;
 if(!nav.querySelector('.thm393')){const t=document.createElement('span');t.className='thm393';t.setAttribute('role','group');t.setAttribute('aria-label','Тема');
  t.innerHTML=`<button type="button" data-th="day" title="Светлая тема" aria-label="Светлая тема">${oilSun393}</button><button type="button" data-th="night" title="Тёмная тема" aria-label="Тёмная тема">${oilMoon393}</button>`;
  for(const b of t.querySelectorAll('button'))b.addEventListener('click',e=>{e.stopPropagation();oilSetTheme393(b.dataset.th);});
  nav.insertBefore(t,nav.firstChild);}
 {const hp=nav.querySelector(':scope>.help-icon181'),tt=nav.querySelector('.thm393');if(hp&&tt&&tt.previousElementSibling!==hp)nav.insertBefore(hp,tt);} /* 393.36: «?» (Помощь, обучение заново) — снова на виду, слева от солнца и луны */
 if(!nav.querySelector('.more393')&&nav.querySelector('.save-box275')){/* 393.36: «…» — только ради «Сохранить» */const m=document.createElement('button');m.type='button';m.className='more393';m.setAttribute('aria-label','Ещё');m.textContent='…';
  m.addEventListener('click',e=>{e.stopPropagation();oil393.menu=!oil393.menu;nav.classList.toggle('open393',oil393.menu);m.setAttribute('aria-expanded',String(oil393.menu));});nav.appendChild(m);}
 nav.classList.toggle('open393',oil393.menu);
 const th=oilTheme393();for(const b of nav.querySelectorAll('.thm393 button'))b.setAttribute('aria-pressed',String(b.dataset.th===th));}
document.addEventListener('click',e=>{if(!oil393.menu)return;if(e.target.closest&&e.target.closest('.more393'))return;oil393.menu=false;const n=document.querySelector('#app header .toplinks');if(n)n.classList.remove('open393');},true);
/* «Личное дело»: короткие папки вперёд, длинные — на всю ширину (по числу строк, без замеров раскладки) */
function oilDossier393(){const d=document.querySelector('#app .dossier87');if(!d)return;for(const c of d.querySelectorAll(':scope>.dossier-card87')){const n=c.querySelectorAll('dt,li,tr,p').length;const wide=n>16;c.classList.toggle('wide393',wide);c.style.order=String(wide?100+n:n);}}
/* окно: плитки с длинным значением — на всю ширину; пустая «Подробнее» и та, что повторяет видимый текст, — не показывается */
function oilNorm393(t){return String(t||'').replace(/\s+/g,' ').trim();}
function oilModal393(){const m=document.getElementById('modal');if(!m||!m.open)return;
 for(const r of m.querySelectorAll('dl.top273 .row273')){const dd=r.querySelector('dd');let main='';if(dd)for(const n of dd.childNodes)if(!(n.nodeType===1&&n.tagName==='SMALL'))main+=n.textContent;const long=oilNorm393(main).length>34;r.classList.toggle('wide393',long);}
 for(const d of m.querySelectorAll('details.more273')){const body=d.querySelector('.more-body273');if(!body)continue;
  const txt=oilNorm393([...body.querySelectorAll('p,li,dd,button,h4,section')].map(x=>x.textContent).join(' '));
  let empty=!txt;
  if(!empty&&!body.querySelector('button,input,select,a')){const vis=oilNorm393([...m.children].filter(x=>x!==d).map(x=>x.textContent).join(' '));
   const parts=[...body.querySelectorAll('p,li')].map(x=>oilNorm393(x.textContent)).filter(Boolean);empty=parts.length>0&&parts.every(p=>vis.includes(p));}
  if(d.open)empty=false;d.classList.toggle('empty393',empty);}}
function oilWatch393(){const m=document.getElementById('modal');if(!m||oil393.obs||typeof MutationObserver!=='function')return;
 oil393.obs=new MutationObserver(()=>{if(oil393.q)return;oil393.q=true;Promise.resolve().then(()=>{oil393.q=false;oilModal393();});});
 oil393.obs.observe(m,{childList:true,subtree:true,attributes:true,attributeFilter:['open']});}
/* «Найти действие»: результаты — по разделам, недоступные — в конце раздела с причиной */
if(typeof actionResults24==='function'){const base=actionResults24;
 actionResults24=function(query='',group=''){let cat=null;const keep=typeof actionCatalog24==='function'?actionCatalog24:null;
  if(keep)actionCatalog24=function(){const r=keep.apply(this,arguments);cat=r;return r;};
  let html;try{html=base.call(this,query,group);}finally{if(keep)actionCatalog24=keep;}
  if(!cat||!html||html.indexOf('action-result24')<0)return html;
  const by=new Map(cat.map(a=>[a.id,a.group]));const box=document.createElement('div');box.innerHTML=html;const order=[],groups=new Map();
  for(const b of box.querySelectorAll('.action-result24')){const id=(String(b.getAttribute('onclick')||'').match(/launchAction24\('([^']*)'\)/)||[])[1];const g=by.get(id)||'Другое';
   if(!groups.has(g)){groups.set(g,{on:[],off:[]});order.push(g);}if(b.disabled)b.classList.add('off393');groups.get(g)[b.disabled?'off':'on'].push(b.outerHTML);}
  if(order.length<2&&!group)return html;
  return order.map(g=>`<div class="grp393">${esc(g)}</div>`+groups.get(g).on.join('')+groups.get(g).off.join('')).join('');};}
if(typeof render==='function'){const base=render;render=function(){const r=base.apply(this,arguments);try{oilDefs393();oilHeader393();oilWatch393();oilDossier393();}catch(e){}return r;};}
if(typeof intro==='function'){const base=intro;intro=function(){const r=base.apply(this,arguments);try{oilDefs393();oilHeader393();}catch(e){}return r;};}
oilApply393(oilTheme393());
if(document.body)oilDefs393();else document.addEventListener('DOMContentLoaded',oilDefs393);
