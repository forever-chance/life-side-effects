'use strict';
// 563 «Скорость клика II»: только экран — s не пишется, Math.random не тратится, верхних let/var нет.
//  1. capturePanels (ux05) в начале каждой отрисовки читал прокрутку панелей и, в «Истории», прямоугольники записей —
//     после окна или любого изменения страницы это вынужденная раскладка всей страницы (на жизни 70 лет — сотни записей).
//     Теперь те же числа записываются заранее: в кадре после отрисовки (раскладка там нужна для показа всё равно) и после
//     прокрутки панели, а сразу после restorePanels — там, где она ставила прокрутку (раскладка только что сделана) или
//     где панель новая. Запись годится, пока внутри панели ничего не менялось (MutationObserver), окно браузера и классы
//     html/body прежние, картинки не догрузились (тогда — заново в следующем кадре). Иначе — прежнее чтение.
//  2. restorePanels в ux05 render ставил прокрутку сразу после innerHTML, а обёртки render (ё, подписи, «Масло» и др.)
//     меняли страницу после — две раскладки на отрисовку. Прокрутка ставится в конце самой внешней render (обёртка
//     ставится на DOMContentLoaded — поверх всех); раскрытые блоки [data-ui-key] — сразу, как раньше.
//  3. Окно (#modal): прокрутку окна читали modalFrame38 (на каждый клик), scrollNote2755 (на каждое окно) и писали
//     scrollApply2755 (тоже на каждое окно) — каждый раз раскладка всей страницы. У открытого окна своё свойство
//     scrollTop: читает запомненное (обновляется по событию scroll и после записи), пишет в браузер только другое
//     значение. Закрытое окно прокрутку хранит (после showModal она та же, обрезка — событием scroll): закрытое читается
//     как раньше.
//  4. modalSignature38: та же подпись (JSON без служебных ключей), но без нового массива на каждый ключ жизни.
//  window.__fix563Off = 1 — всё прежнее (для сравнения в тесте).
(function(){
if(typeof window==='undefined'||typeof document==='undefined')return;
const B563={capturePanels:typeof capturePanels==='function'?capturePanels:null,restorePanels:typeof restorePanels==='function'?restorePanels:null};
const Z563={depth:0,due:false,args:null,rec:new WeakMap(),raf:0,mo:null,root:null,stat:{hit:0,miss:0,defer:0,rec:0,dmut:0,dscroll:0,dload:0,mread:0,mskip:0,mwrite:0}};
window.__speed563=Z563.stat;
const on563=()=>!window.__fix563Off;
const KEYS563=['left','center','right'];
const panel563=k=>document.querySelector('[data-panel="'+k+'"]');
// Ровно то, что читает capturePanels ux05 у одной панели.
function measure563(key,el){
 const data={top:el.scrollTop||0};
 if(key==='center'&&renderedTab==='story'&&data.top>20&&el.querySelectorAll&&el.getBoundingClientRect){
  const top=el.getBoundingClientRect().top;
  const anchor=Array.from(el.querySelectorAll('[data-event-id]')).find(n=>n.getBoundingClientRect().bottom>top+50);
  if(anchor)data.anchor={id:anchor.dataset.eventId,offset:anchor.getBoundingClientRect().top-top};
 }
 return data;
}
function drop563(){for(const k of KEYS563){const el=panel563(k);if(el)Z563.rec.delete(el);}}
// Изменение класса панели, где сменился только under426 (полоса «есть продолжение», 426: высоты не меняет), — не в счёт.
function soft563(m){
 if(m.type!=='attributes'||m.attributeName!=='class'||!m.target||!m.target.dataset||!m.target.dataset.panel)return false;
 const a=String(m.oldValue||'').split(/\s+/).filter(x=>x&&x!=='under426').sort().join(' ');
 const b=String(m.target.getAttribute('class')||'').split(/\s+/).filter(x=>x&&x!=='under426').sort().join(' ');
 return a===b;
}
// Страница изменилась после записи (обёртки, догоняющие отрисовку в микрозадачах и таймерах) — запись снимается и
// делается заново в следующем кадре.
function sync563(list){
 const L=list||(Z563.mo?Z563.mo.takeRecords():[]);
 for(const m of L)if(!soft563(m)){Z563.stat.dmut++;drop563();later563();return;}
}
// data(k, el) → то, что записать, или null (не записывать эту панель).
function store563(data){
 if(typeof s==='undefined'||!s||typeof renderedLife==='undefined'||renderedLife!==s.saveId)return;
 if(Z563.mo){sync563();Z563.mo.disconnect();}
 else if(typeof MutationObserver==='function')Z563.mo=new MutationObserver(L=>sync563(L));
 if(!Z563.mo)return;
 const opt={subtree:true,childList:true,attributes:true,characterData:true,attributeOldValue:true};
 for(const k of KEYS563){
  const el=panel563(k);if(!el)continue;
  const d=data(k,el);
  if(d){guard563(el);Z563.rec.set(el,{data:d,tab:renderedTab,life:renderedLife});Z563.stat.rec++;}
  Z563.mo.observe(el,opt);
 }
 Z563.mo.observe(document.documentElement,{attributes:true});
 if(document.body)Z563.mo.observe(document.body,{attributes:true});
}
function record563(){Z563.raf=0;store563(measure563);}
// Сразу после прокрутки (ux05 restorePanels): где она что-то ставила, раскладка только что сделана — чтение дёшево;
// панель, созданная этой же отрисовкой и без памяти прокрутки, — в начале (до конца внешней render её никто не
// прокручивает). Остальное — в следующем кадре.
function fresh563(own){
 if(typeof click27564==='object'&&click27564&&click27564.due)return;
 store563((k,el)=>{
  const pos=typeof scrollMemory==='object'&&scrollMemory?scrollMemory[k==='center'?k+':'+tab:k]:null;
  if(pos&&(pos.top>0||pos.anchor))return measure563(k,el);
  if(own&&Z563.old&&!Z563.old.has(el))return {top:0};
  return null;
 });
}
// Прокрутку панели можно поменять и без события scroll в этом же задании: записью scrollTop (openHistory270, тесты),
// scrollIntoView и scrollTo у детей, focus, клавишами и колесом — тогда запись снимается сразу.
const PT563=Object.getOwnPropertyDescriptor(Element.prototype,'scrollTop');
function guard563(el){
 if(!PT563||!PT563.get||!PT563.set||Object.prototype.hasOwnProperty.call(el,'scrollTop'))return;
 Object.defineProperty(el,'scrollTop',{configurable:true,enumerable:true,get(){return PT563.get.call(this);},set(v){Z563.rec.delete(this);PT563.set.call(this,v);}});
}
for(const [O,k] of [[Element.prototype,'scrollIntoView'],[Element.prototype,'scrollIntoViewIfNeeded'],[Element.prototype,'scrollTo'],[Element.prototype,'scrollBy'],[Element.prototype,'scroll'],[typeof HTMLElement==='function'?HTMLElement.prototype:null,'focus']]){
 if(!O)continue;const f=O[k];if(typeof f!=='function')continue;
 O[k]=function(...a){if(inPanel563(this))drop563();return f.apply(this,a);};
}
function inPanel563(el){for(const k of KEYS563){const p=panel563(k);if(p&&p.contains&&p.contains(el))return true;}return false;}
for(const k of ['wheel','touchmove'])document.addEventListener(k,()=>drop563(),{capture:true,passive:true});
document.addEventListener('keydown',e=>{if(/^(Arrow|Page|Home|End| )/.test(e.key)||e.key===' ')drop563();},{capture:true,passive:true});
function later563(){if(!Z563.raf&&typeof requestAnimationFrame==='function')Z563.raf=requestAnimationFrame(record563);}
document.addEventListener('scroll',e=>{const t=e.target;if(t&&t.dataset&&t.dataset.panel){Z563.stat.dscroll++;Z563.rec.delete(t);later563();}},{capture:true,passive:true});
document.addEventListener('load',e=>{const t=e.target;if(t&&t.closest&&t.closest('[data-panel]')){Z563.stat.dload++;drop563();later563();}},true);
window.addEventListener('resize',()=>{drop563();later563();});
try{if(document.fonts&&document.fonts.addEventListener)document.fonts.addEventListener('loadingdone',()=>{drop563();later563();});}catch(e){}

function flush563(){
 if(!Z563.due)return;
 Z563.due=false;const a=Z563.args||[];Z563.args=null;
 // Раскрытые блоки уже поставлены в начале (второй раз — нельзя: внешняя обёртка render могла их открыть, и прежний
 // цикл закрыл бы их обратно). Здесь — только прокрутка, ровно как вторая половина ux05 restorePanels и правило 559.
 const c=typeof click27564==='object'&&click27564&&!click27564.off?click27564:null;
 if(c&&c.hold){c.due=true;return;}
 if(c)c.due=false;
 if(!on563()){if(B563.restorePanels)B563.restorePanels.apply(window,a);return;}
 scrollOnly563();fresh563(true);
}
function scrollOnly563(){
 if(typeof scrollMemory!=='object'||!scrollMemory)return;
 for(const key of KEYS563){
  const el=panel563(key);if(!el)continue;
  const pos=scrollMemory[key==='center'?key+':'+tab:key];
  if(!pos||(!(pos.top>0)&&!pos.anchor))continue;
  el.scrollTop=pos.top;
  if(pos.anchor&&el.querySelector){const an=el.querySelector('[data-event-id="'+pos.anchor.id+'"]');if(an)el.scrollTop+=an.getBoundingClientRect().top-el.getBoundingClientRect().top-pos.anchor.offset;}
 }
}
if(B563.capturePanels)capturePanels=function(...a){
 if(Z563.due)flush563();
 Z563.old=new Set(KEYS563.map(panel563).filter(Boolean));
 if(!on563())return B563.capturePanels.apply(this,a);
 // 275.64: при отложенной прокрутке клика — не читать (как обёртка fixes27564).
 if(typeof click27564==='object'&&click27564&&click27564.due)return B563.capturePanels.apply(this,a);
 if(typeof s==='undefined'||!s||typeof renderedLife==='undefined'||renderedLife!==s.saveId)return B563.capturePanels.apply(this,a);
 sync563();
 const got=[];
 for(const k of KEYS563){
  const el=panel563(k);if(!el)continue;
  const r=Z563.rec.get(el);
  if(!r||r.tab!==renderedTab||r.life!==renderedLife){Z563.stat.miss++;return B563.capturePanels.apply(this,a);}
  got.push([k==='center'?k+':'+renderedTab:k,r.data]);
 }
 Z563.stat.hit++;
 for(const [id,d] of got)scrollMemory[id]=d.anchor?{top:d.top,anchor:{id:d.anchor.id,offset:d.anchor.offset}}:{top:d.top};
};
if(B563.restorePanels)restorePanels=function(...a){
 // 275.64: первую отрисовку клика fixes27564 и так докручивает в конце клика (после закрытия окна) — ей не мешать.
 const held=typeof click27564==='object'&&click27564&&click27564.hold&&!click27564.off;
 if(Z563.depth>0&&!held&&on563()&&typeof s!=='undefined'&&s&&s.ui05){
  // раскрытые блоки — сразу (как первый цикл ux05 restorePanels), прокрутка — в конце внешней render
  for(const el of document.querySelectorAll('[data-ui-key]')){el.open=!!s.ui05.open[el.dataset.uiKey];el.ontoggle=()=>{s.ui05.open[el.dataset.uiKey]=el.open;save();};}
  Z563.due=true;Z563.args=a;Z563.stat.defer++;return;
 }
 if(Z563.due){Z563.due=false;Z563.args=null;}
 const r=B563.restorePanels.apply(this,a);
 if(on563())fresh563(false);
 return r;
};
function wrapRender563(){
 if(typeof render!=='function'||render.__w563)return;
 const R=render;
 const W=function(...a){
  Z563.depth++;
  try{return R.apply(this,a);}
  finally{
   Z563.depth--;
   if(Z563.depth===0){try{flush563();}catch(e){console.error(e);}later563();}
  }
 };
 W.__w563=1;render=W;
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',wrapRender563,{once:true});else wrapRender563();

/* ---------- 3. прокрутка окна ---------- */
(function(){
 const d=document.getElementById('modal');
 if(!d||typeof Element!=='function'||!(d instanceof Element))return;
 const P=Object.getOwnPropertyDescriptor(Element.prototype,'scrollTop');
 if(!P||!P.get||!P.set)return;
 let known=null;
 const H563={get known(){return known;},reset(){known=null;}};
 window.__modal563=H563;
 Object.defineProperty(d,'scrollTop',{configurable:true,enumerable:true,
  get(){
   if(!on563()||!this.open){if(!on563())known=null;return P.get.call(this);}
   if(known===null){known=P.get.call(this);Z563.stat.mread++;}
   return known;
  },
  set(v){
   if(!on563()||!this.open){known=null;P.set.call(this,v);return;}
   // Запись идёт всегда: после замены содержимого браузер мог сам сдвинуть прокрутку, и «то же значение» — не то же.
   P.set.call(this,v);Z563.stat.mwrite++;
   known=P.get.call(this);
  }});
 // Прокрутка окна (и колесом, и браузером при обрезке) — запомнить сразу: в обработчике раскладка уже готова.
 d.addEventListener('scroll',()=>{known=P.get.call(d);},{capture:true,passive:true});
 window.addEventListener('resize',()=>{known=null;});
 // Содержимое окна сменилось — запомненное больше не годится (и в этом же задании — обёртка show).
 if(typeof MutationObserver==='function')new MutationObserver(()=>{known=null;}).observe(d,{childList:true,subtree:true,characterData:true});
 if(typeof show==='function'){const S563=show;show=function(...a){known=null;try{return S563.apply(this,a);}finally{known=null;}};}
})();

/* ---------- 4. подпись окна ---------- */
if(typeof modalSignature38==='function'){
 const X563=new Set(['savedAt','running','resumeAfterChoice','choiceActive','view','tab','showAllPeople','serial']);
 const sig563=function(key,value){
  if(key.length>2&&key.length<18){
   if(X563.has(key))return undefined;
   if(key==='pet38')return {...value,offers:undefined};
  }
  return value;
 };
 const B38=modalSignature38;
 modalSignature38=function(){if(!on563())return B38();return s?JSON.stringify(s,sig563):'menu';};
}
})();
