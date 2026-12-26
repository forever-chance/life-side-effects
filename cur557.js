'use strict';
// Сборка 557 «Смена валюты» (данные — cur557-data.js).
// Путь — «единица счёта»: внутренние суммы (счёт, долги, зарплаты, аренда, кошельки людей, дела, вклады, налоговые базы,
// прогноз) не меняются никогда. Смена валюты — чистая функция мира (зерно 294 и год): events557(cc). После смены всё,
// что видно на экране в валюте этой страны («12 000 000 ₽»), делится на коэффициент и получает новую подпись
// («12 000 ₽» или «2 790 €»). Отсюда: покупательная сила та же, прогноз = факт, переезд ничего не пересчитывает
// (суммы привязаны к валюте страны, а не к месту жительства), прежняя сборка показывает прежние числа.
// Объявление — новостью страны 333 (обёртка all333/ttl333), день смены — запись, через 1–3 мес. — «Новые деньги»,
// полгода — мысль 277.1; «Жизнь в стране» 391 — раздел «Деньги».
// Под navigator.webdriver без window.__cur557On — выключено целиком.
const C557=cfg557,X557=T557,B557={};
try{if(typeof cfg478==='object'&&Array.isArray(cfg478.key))for(const k of ['cur557','cur557s'])if(!cfg478.key.includes(k))cfg478.key.push(k);}catch(e){}
for(const k of ['all333','ttl333','yoScreen269','toast','facts391','autonomousMonth','candidateList2771','still2771','acts2771','transformLife274'])
 if(typeof window[k]==='function')B557[k]=window[k];
function wd557(){try{return typeof navigator!=='undefined'&&!!navigator.webdriver;}catch(e){return false;}}
function on557(){try{return !wd557()||!!window.__cur557On;}catch(e){return true;}}
function live557(){return typeof s!=='undefined'&&!!s&&!!s.clock&&on557();}
function fin557(v,d=0){v=Number(v);return Number.isFinite(v)?v:d;}
function seed557(){return s?.inf294?.seed!=null?String(s.inf294.seed):'294';}
function u557(...k){return typeof u294==='function'?u294(seed557()+'|557|'+k.join('|')):.5;}
function h557(k){return typeof h2752==='function'?h2752('557|'+k):.5;}
function nowYM557(){return s?.clock?fin557(s.year)*12+fin557(s.clock.month):2026*12;}
function ph557(){try{if(typeof phaseNow278==='function'&&phaseNow278())return 1;if(typeof inMonth307==='function'&&inMonth307())return 1;}catch(e){}return 0;}
function tickOf557(ym){return fin557(s?.clock?.ticks)+(ym-nowYM557());}
function since557(ym){try{return typeof ymLabel333==='function'?ymLabel333(ym,'since'):String(Math.floor(ym/12));}catch(e){return String(Math.floor(ym/12));}}
function fill557(str,o={}){return String(str??'').replace(/\{([A-Za-z]+)\}/g,(m,k)=>o[k]!=null?o[k]:m);}
function pick557(L,k){return Array.isArray(L)&&L.length?L[Math.floor(h557(k)*L.length)%L.length]:'';}
function W557(cc){try{return typeof capW333==='function'?capW333(cc):'В стране';}catch(e){return 'В стране';}}
function sym557(cc){try{return countries[cc]?.currency||'';}catch(e){return '';}}
// Валюта страны — своя (не у другой страны того же знака) и не привязана.
function own557(cc){
 const y=sym557(cc);if(!y||C557.skip.includes(cc))return false;
 try{if(inflation294Scenario?.euro?.includes(cc))return false;}catch(e){}
 for(const o of Object.keys(countries||{}))if(o!==cc&&countries[o]?.currency===y)return false;
 return true;
}
function zeros557(D){return X557.zeros[D]||String(D);}
function num557(v,dec){const n=fin557(v);return dec?n.toFixed(dec).replace('.',',').replace(/,?0+$/,''):Math.round(n).toLocaleString('ru-RU');}

// ---------- События (чистые, память страницы по зерну) ----------
const M557={k:'',ev:{}};
function memoKey557(){
 const I=s?.inf294||{},N=s?.news333;
 let f='';try{if(wd557()&&window.__cur557Force)f=JSON.stringify(window.__cur557Force);}catch(e){}
 return [seed557(),I.b2942,I.b2943,I.b429,I.a,JSON.stringify(N?.runs||null),f,typeof window!=='undefined'&&window.__inf294Off?1:0].join('|');
}
function future557(cc){
 const out=[];
 if(!s?.inf294||!own557(cc)||typeof idx294!=='function')return out;
 const runs=s.news333?.runs,inRun=ev=>!Array.isArray(runs)||typeof inRuns333!=='function'||inRuns333(ev,runs);
 // Переход на евро.
 let euroY=Infinity;const E=C557.euro[cc];
 if(E&&u557('euro',cc)<E.p){
  const Y=E.from+Math.floor(u557('euroY',cc)*(E.to-E.from+1)),R=fin557(typeof fx294==='function'?fx294(cc,Y):0);
  if(R>0){const ev={id:'cur557|euro|'+cc+'|'+Y,src:'cur557',kind:'cur557',cc,k:'euro',R,sym:C557.euroSym,ay:Y-1,am:5+Math.floor(u557('euroM',cc)*5),ey:Y,em:0};
   if(inRun(ev)){out.push(ev);euroY=Y;}}
 }
 // Деноминация: цены выросли в K раз с 2022 года или с прошлой.
 const Dn=C557.denom;let base=2022,b0=fin557(idx294(cc,'p',base),1);
 for(let Y=Dn.from;Y<=Dn.to&&Y<euroY;Y++){
  const p=fin557(idx294(cc,'p',Y),b0),r=b0>0?p/b0:1;
  if(!(r>=Dn.K))continue;
  const D=Dn.D,lead=Dn.lead[0]+Math.floor(u557('lead',cc,Y)*(Dn.lead[1]-Dn.lead[0]+1));
  const aym=Y*12-lead,ev={id:'cur557|denom|'+cc+'|'+Y,src:'cur557',kind:'cur557',cc,k:'denom',D,ay:Math.floor(aym/12),am:aym%12,ey:Y,em:0};
  if(inRun(ev))out.push(ev);
  base=Y;b0=p;
 }
 return out;
}
function real557(cc){
 return cur557Real.filter(r=>r.cc===cc).map(r=>({id:'cur557|real|'+cc+'|'+r.y,src:'cur557',kind:'cur557',real:1,cc,k:r.k,D:r.D,ay:r.a[0],am:r.a[1],ey:r.y,em:r.m,yo:1,c:r.c}));
}
function forced557(cc){
 try{const F=wd557()&&window.__cur557Force;if(!F)return [];
  return (Array.isArray(F)?F:[F]).filter(f=>f.cc===cc).map(f=>({id:'cur557|test|'+cc+'|'+f.ey+'|'+f.k,src:'cur557',kind:'cur557',cc,k:f.k,D:f.D||1000,R:f.R||1,sym:f.k==='euro'?C557.euroSym:undefined,ay:f.ay,am:f.am,ey:f.ey,em:f.em}));
 }catch(e){return [];}
}
// Все смены валюты страны: настоящие (до игры, только новость) и по зерну мира.
function events557(cc){
 if(!cc||!countries[cc])return [];
 const key=memoKey557();
 if(M557.k!==key){M557.k=key;M557.ev={};}
 if(M557.ev[cc])return M557.ev[cc];
 let L=[];
 try{const f=forced557(cc);L=[...real557(cc),...(f.length?f:future557(cc))];}catch(e){console.error(e);}
 L.sort((a,b)=>(a.ey*12+a.em)-(b.ey*12+b.em));
 return M557.ev[cc]=L;
}
// Что видно на экране в месяце ym: во сколько раз меньше и какой знак.
function disp557(cc,ym){
 let d=1,sym=sym557(cc),ev=null;
 for(const e of events557(cc)){
  if(e.real||e.ey*12+e.em>ym)continue;
  if(e.k==='euro'){d*=fin557(e.R,1);sym=e.sym||C557.euroSym;}else d*=fin557(e.D,1);
  ev=e;
 }
 return {d,sym,ev};
}
window.events557=events557;window.disp557=disp557;

// ---------- Экран: суммы в валюте страны после смены ----------
const R557={k:'',list:[]};
function esc557(x){return String(x).replace(/[.*+?^${}()|[\]\\]/g,'\\$&');}
function rules557(){
 if(!live557())return [];
 const ym=nowYM557(),key=memoKey557()+'|'+ym;
 if(R557.k===key)return R557.list;
 const list=[];
 for(const cc of Object.keys(countries||{})){
  if(!own557(cc))continue;
  const D=disp557(cc,ym);if(!(D.d>0)||D.d===1)continue;
  const old=sym557(cc);
  const re=new RegExp('(^|[^\\d,.\\u2060])([-−+]?)(\\d{1,3}(?:[ \\u00a0\\u202f]\\d{3})+|\\d+)(?:,(\\d+))?(?:[ \\u00a0\\u202f](тыс\\.|млн|млрд))?([ \\u00a0\\u202f])'+esc557(old)+'(?![\\u2060$£A-Za-zА-Яа-яЁё])','g');
  list.push({cc,re,d:D.d,sym:D.sym,mark:D.sym===old});
 }
 R557.k=key;R557.list=list;return list;
}
const UNIT557={'тыс.':1e3,'млн':1e6,'млрд':1e9};
function fmt557(v){
 const a=Math.abs(v);
 if(a>=1e9)return num557(v/1e9,1)+'\u00a0млрд';
 if(a>=C557.small||Number.isInteger(v))return num557(v);
 return num557(v,2)||'0';
}
function convText557(text,list){
 let out=String(text);
 for(const R of list){
  R.re.lastIndex=0;if(!R.re.test(out)){R.re.lastIndex=0;continue;}R.re.lastIndex=0;
  out=out.replace(R.re,(m,pre,sign,int,frac,unit,sp)=>{
   let v=Number(int.replace(/[ \u00a0\u202f]/g,'')+(frac?'.'+frac:''));
   if(!Number.isFinite(v))return m;
   if(unit)v*=UNIT557[unit]||1;
   return pre+sign+fmt557(v/R.d)+sp+R.sym+'\u2060'; /* 557 по проверке: метка и у евро — по ней cost382 и подписи находят пересчитанное */
  });
 }
 return out;
}
function quietScreen557(){try{return typeof quiet403==='function'&&quiet403();}catch(e){return false;}}
// 557 по проверке: у пересчитанного текстового узла помним прежний текст (ORIG557) — подписи кнопок для сравнения
// с данными (optLabel273: главные кнопки карточки 273, кнопки долгов 27514, решения 382) читают прежние суммы.
const ORIG557=new WeakMap();
function origNode557(n){const e=ORIG557.get(n);return e&&n.nodeValue===e.c?e.o:n.nodeValue;}
function origText557(el){
 if(!el)return '';if(el.nodeType===3)return origNode557(el);
 let out='';const w=document.createTreeWalker(el,NodeFilter.SHOW_TEXT);
 for(let n=w.nextNode();n;n=w.nextNode())out+=origNode557(n);
 return out;
}
function convNode557(n,list){
 const v=n.nodeValue;if(!v||v.length<3||!/\d/.test(v))return;
 if(/^(SCRIPT|STYLE|TEXTAREA)$/.test(n.parentNode?.nodeName))return;
 const w=convText557(v,list);if(w===v)return;
 const o=origNode557(n);n.nodeValue=w;ORIG557.set(n,{o,c:w});
}
const ATTR557=['title','aria-label','placeholder'];
function convAttrs557(el,list){
 for(const a of ATTR557){const v=el.getAttribute?.(a);if(v&&/\d/.test(v)){const w=convText557(v,list);if(w!==v)el.setAttribute(a,w);}}
}
function convScreen557(root){
 const list=rules557();if(!list.length||!root||quietScreen557())return;
 if(root.nodeType===3){convNode557(root,list);return;}
 if(root.nodeType!==1&&root.nodeType!==9&&root.nodeType!==11)return;
 const walk=document.createTreeWalker(root,NodeFilter.SHOW_TEXT,{acceptNode:n=>/^(SCRIPT|STYLE|TEXTAREA)$/.test(n.parentNode?.nodeName)?NodeFilter.FILTER_REJECT:NodeFilter.FILTER_ACCEPT});
 const todo=[];
 for(let n=walk.nextNode();n;n=walk.nextNode()){const v=n.nodeValue;if(v&&v.length>2&&/\d/.test(v))todo.push(n);}
 for(const n of todo)convNode557(n,list);
 if(root.nodeType===1)convAttrs557(root,list);
 if(root.querySelectorAll){for(const el of root.querySelectorAll('[title],[aria-label],[placeholder]'))convAttrs557(el,list);for(const el of root.querySelectorAll('input[type="number"]'))scaleInput557(el);}
}
window.conv557=t=>convText557(t,rules557());
if(B557.yoScreen269)yoScreen269=function(root,...rest){
 const out=B557.yoScreen269.call(this,root,...rest);
 try{convScreen557(root||document.body);}catch(e){console.error(e);}
 return out;
};
if(B557.toast)toast=function(message,...rest){
 try{if(typeof message==='string'&&!quietScreen557()){const L=rules557();if(L.length)message=convText557(message,L);}}catch(e){}
 return B557.toast.call(this,message,...rest);
};

// ---------- После проверки: что ещё видит игрок ----------
// Обратный пересчёт (приблизительный: на экране суммы округлены) — для разбора сумм с экрана: cost382.
function unconv557(text){
 let out=String(text??'');if(out.indexOf('\u2060')<0)return out;
 for(const R of rules557()){
  const re=new RegExp('([-−+]?)(\\d{1,3}(?:[ \\u00a0\\u202f]\\d{3})+|\\d+)(?:,(\\d+))?(?:[ \\u00a0\\u202f](млрд))?([ \\u00a0\\u202f])'+esc557(R.sym)+'\\u2060','g');
  out=out.replace(re,(m,sign,int,frac,unit,sp)=>{
   let v=Number(int.replace(/[ \u00a0\u202f]/g,'')+(frac?'.'+frac:''));if(!Number.isFinite(v))return m;
   if(unit)v*=1e9;
   return sign+Math.round(v*R.d).toLocaleString('ru-RU')+sp+sym557(R.cc);
  });
 }
 return out;
}
window.unconv557=unconv557;window.origText557=origText557;
// Подписи кнопок — прежним текстом: с ними сравнивают подписи из данных (карточка 273 is273, долги 27514, 382, 503…).
if(typeof optLabel273==='function'){
 B557.optLabel273=optLabel273;
 optLabel273=function(b){
  if(!b?.childNodes)return B557.optLabel273.call(this,b);
  return [...b.childNodes].filter(n=>n.nodeType===3).map(n=>origNode557(n)).join('').replace(/\s+/g,' ').trim();
 };
}
// Решение героя 382 и подсказка «Если не ответите…» — по суммам во внутренних единицах.
if(typeof cost382==='function'){
 B557.cost382=cost382;
 cost382=function(label,hint='',...a){return B557.cost382.call(this,unconv557(label),unconv557(hint),...a);};
}
if(typeof domOpts382==='function'){
 B557.domOpts382=domOpts382;
 domOpts382=function(...a){
  const out=B557.domOpts382.apply(this,a);
  try{
   const m=document.querySelector('#modal');if(!m||!Array.isArray(out))return out;
   for(const o of out){
    const b=m.querySelector('button[onclick^="choose('+o.i+')"]');if(!b)continue;
    o.hint=[...b.querySelectorAll('small')].map(n=>origText557(n)).join('\n');
   }
  }catch(e){}
  return out;
 };
}
// Поля ввода сумм: на экране — в новых деньгах, код читает и пишет value в прежних единицах.
const IDESC557=(()=>{try{return Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value');}catch(e){return null;}})();
const INP557=[
 [/^limit40-/,()=>{try{return finance40().manual.country;}catch(e){return null;}}],
 [/^extra43-/,()=>{try{return finance43().limits.country;}catch(e){return null;}}],
 [/^(allocate40-\d+|prepay43|tuitionAmount44)$/,()=>null]
];
function rnd557(x){return Math.round(x*100)/100;}
function dOf557(cc){try{return cc&&own557(cc)?fin557(disp557(cc,nowYM557()).d,1)||1:1;}catch(e){return 1;}}
function scaleInput557(el){
 if(!IDESC557||!el||el.dataset?.d557||!live557()||quietScreen557())return;
 const id=String(el.id||'');let cc;
 for(const [re,f] of INP557)if(re.test(id)){cc=f()||s.country;break;}
 if(!cc)return;
 const d=dOf557(cc);if(!(d>0)||d===1)return;
 el.dataset.d557=String(d);
 const raw=IDESC557.get.call(el),show=String(raw).trim()===''?raw:String(rnd557(Number(raw)/d));
 IDESC557.set.call(el,show);
 const st={show,raw};
 for(const a of ['min','max']){const v=el.getAttribute(a);if(v!=null&&v!==''&&Number.isFinite(+v))el.setAttribute(a,String(Math.floor(+v/d*100)/100));}
 Object.defineProperty(el,'value',{configurable:true,
  get(){const v=IDESC557.get.call(el);if(v===st.show)return st.raw;const t=String(v).trim();if(t==='')return v;const n=Number(t.replace(',','.'));return Number.isFinite(n)?String(rnd557(n*d)):v;},
  set(v){const t=String(v??'');if(t.trim()===''){IDESC557.set.call(el,t);return;}const n=Number(t);IDESC557.set.call(el,Number.isFinite(n)?String(rnd557(n/d)):t);}});
}
if(typeof petInsert38==='function'){
 B557.petInsert38=petInsert38;
 petInsert38=function(...a){
  const out=B557.petInsert38.apply(this,a);
  try{if(rules557().length)for(const el of document.querySelectorAll('#modal input[type="number"]'))scaleInput557(el);}catch(e){console.error(e);}
  return out;
 };
}
// Конвертер валют «Финансов»: по деньгам на экране; злотые после евро — уже евро.
if(typeof updateCurrency86==='function'){
 B557.updateCurrency86=updateCurrency86;
 updateCurrency86=function(control,edited){
  if(!live557()||!rules557().length)return B557.updateCurrency86.call(this,control,edited);
  const converter=control.closest('.currency-converter86');
  const amounts=converter.querySelectorAll('input'),currencies=converter.querySelectorAll('select');
  if(edited!==undefined)converter.dataset.source=edited;
  const from=Number(converter.dataset.source),to=1-from;
  const raw=amounts[from].value.replace(/\s/g,'').replace(',','.');
  const value=/^-?(?:\d+\.?\d*|\.\d+)$/.test(raw)?Number(raw):NaN;
  const a=currencies[from].value,b=currencies[to].value;
  const result=value*dOf557(a)*fxRate86(a,b)/dOf557(b);
  amounts[to].value=Number.isFinite(result)?result.toLocaleString('ru-RU',{maximumFractionDigits:4,useGrouping:false}):'';
 };
}
if(typeof currencyConverter86==='function'){
 B557.currencyConverter86=currencyConverter86;
 currencyConverter86=function(...a){
  let html=B557.currencyConverter86.apply(this,a);
  try{
   if(!live557())return html;
   const gone=new Set(Object.keys(countries||{}).filter(cc=>own557(cc)&&disp557(cc,nowYM557()).sym!==sym557(cc)));
   if(!gone.size)return html;
   html=String(html).replace(/<select([^>]*)>([\s\S]*?)<\/select>/g,(m,attr,body)=>{
    let sel=false;
    body=body.replace(/<option value="([a-z]{2})"( selected)?>[^<]*<\/option>/g,(o,cc,s1)=>{if(!gone.has(cc))return o;if(s1)sel=true;return '';});
    if(sel)body=body.replace(/<option value="([a-z]{2})">(EUR )/,'<option value="$1" selected>$2');
    return '<select'+attr+'>'+body+'</select>';
   });
  }catch(e){console.error(e);}
  return html;
 };
}
// Карточка-картинка итогов 309 (canvas) — те же правила экрана.
if(typeof lines309==='function'){
 B557.lines309=lines309;
 lines309=function(g,text,...a){try{if(!quietScreen557())text=window.conv557(text);}catch(e){}return B557.lines309.call(this,g,text,...a);};
}
// Текст, который дописывают в окно и на экран уже после отрисовки (обёртки show и render позже display269:
// «Финансы» 27514, подсказки 351, 382, строка у часов) — тем же правилом, как только он появился.
function mo557(){
 if(typeof MutationObserver!=='function'||!document.body||B557.mo)return;
 B557.mo=new MutationObserver(list=>{
  try{
   const L=rules557();if(!L.length||quietScreen557())return;
   for(const m of list){
    if(m.type==='characterData')convNode557(m.target,L);
    else if(m.type==='attributes'){if(m.target.nodeType===1)convAttrs557(m.target,L);}
    else for(const n of m.addedNodes)convScreen557(n);
   }
  }catch(e){console.error(e);}
 });
 B557.mo.observe(document.body,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:ATTR557});
}
if(typeof document!=='undefined'){if(document.body)mo557();else document.addEventListener('DOMContentLoaded',mo557);}

// ---------- Новости страны 333 ----------
function newsText557(e){
 const N=X557.news,o={W:W557(e.cc),D:since557(e.ey*12+e.em),Z:zeros557(e.D),N:num557(e.D),R:num557(e.R,2)+'\u00a0'+sym557(e.cc)+'\u2060'} /* 557 по проверке: курс в старых деньгах экран не пересчитывает */;
 if(e.real){const p=e.cc==='br'?N.realBr:N.realDenom;return [fill557(p[0],o),fill557(p[1],o)];}
 const p=e.k==='euro'?N.euro:N.denom;
 return [fill557(p[0],o),fill557(p[1],o)];
}
if(B557.all333)all333=function(cc,...a){
 const L=B557.all333.call(this,cc,...a);
 if(!on557()||!s)return L;
 try{
  const E=events557(cc);if(!E.length)return L;
  const F=typeof C333!=='undefined'?fin557(C333.from,1990):1990;
  const out=[...L,...E.filter(e=>!e.real||e.ay>=F)];
  return out.sort((a,b)=>(a.ay*12+a.am)-(b.ay*12+b.am)||String(a.id).localeCompare(String(b.id)));
 }catch(e){console.error(e);return L;}
};
if(B557.ttl333)ttl333=function(e,...a){
 if(e?.kind!=='cur557')return B557.ttl333.call(this,e,...a);
 try{return newsText557(e);}catch(err){return ['',''];}
};

// ---------- Месяц: день смены, «Новые деньги», мысль ----------
function st557(){
 if(!s.cur557||s.cur557.v!==557)s.cur557={v:557,t0:fin557(s.clock.ticks),seen:{},sc:null,th:null,mt:-1};
 return s.cur557;
}
function rec557(title,text,src='cur557'){
 const head=s.log?.[0],on=typeof ctx277!=='undefined'&&Array.isArray(ctx277);
 if(on)ctx277.push(src);
 try{log(title,text,C557.tag);}finally{if(on){const i=ctx277.lastIndexOf(src);if(i>=0)ctx277.splice(i,1);}}
 return !!s.log?.length&&s.log[0]!==head;
}
function cname557(cc){return countries[cc]?.name||cc;}
function month557(){
 if(!live557()||s.dead)return;
 const fresh=!s.cur557||s.cur557.v!==557,z=st557(),T=fin557(s.clock.ticks);
 if(z.mt===T)return;z.mt=T;
 const ym=nowYM557()+ph557(),cc=s.country;
 const due=events557(cc).filter(e=>!e.real&&e.ey*12+e.em<=ym&&!z.seen[e.id]);
 for(const e of due){
  z.seen[e.id]=1;
  if(fresh||ym-(e.ey*12+e.em)>2)continue; // старое сохранение и пропуск — без записей задним числом
  if(fin557(s.age)>=C557.age.rec){
   const R=X557.rec,t=fill557(e.k==='euro'?R.euroT:R.denomT,{C:cname557(cc)});
   rec557(t,pick557(e.k==='euro'?R.euro:R.denom,'rec|'+e.id));
  }
  const S=C557.scene;z.sc={id:e.id,k:e.k,cc,at:T+S[0]+Math.floor(h557('sc|'+e.id)*(S[1]-S[0]+1))};
  z.th={id:e.id,cc,until:T+C557.think.months};
 }
 if(z.sc&&T>=z.sc.at){
  const sc=z.sc;z.sc=null;
  if(sc.cc===cc&&fin557(s.age)>=C557.age.scene)rec557(X557.scene.t,pick557(sc.k==='euro'?X557.scene.euro:X557.scene.denom,'scene|'+sc.id),'cur557s');
 }
 if(z.th&&(T>z.th.until||z.th.cc!==cc))z.th=null;
}
window.month557=month557;
if(B557.autonomousMonth)autonomousMonth=function(...a){
 const out=B557.autonomousMonth.apply(this,a);
 try{month557();}catch(e){console.error(e);}
 return out;
};
if(B557.transformLife274)transformLife274=function(...a){
 const out=B557.transformLife274.apply(this,a);
 try{if(s)delete s.cur557;}catch(e){}
 return out;
};

// ---------- Мысль 277.1 ----------
function thoughtCands557(){
 const out=[];
 if(!live557()||s.dead||fin557(s.age)<14)return out;
 const th=s.cur557?.th;if(!th||th.cc!==s.country||fin557(s.clock.ticks)>th.until)return out;
 if(typeof countryLife391!=='function')return out;
 out.push({src:'cur557',key:'cur557:'+th.id,w:C557.think.w,make:()=>({cc:th.cc,text:pick557(X557.think,'th|'+th.id+'|'+s.clock.ticks)})});
 return out;
}
if(B557.candidateList2771)candidateList2771=function(...a){
 const out=B557.candidateList2771.apply(this,a);
 try{if(Array.isArray(out))out.push(...thoughtCands557());}catch(e){console.error(e);}
 return out;
};
if(B557.still2771)still2771=function(cur,...a){
 if(cur?.src!=='cur557')return B557.still2771.call(this,cur,...a);
 try{const th=s.cur557?.th;return live557()&&!!th&&th.cc===s.country&&fin557(s.clock.ticks)<=th.until;}catch(e){return false;}
};
if(B557.acts2771)acts2771=function(cur,...a){
 if(cur?.src!=='cur557')return B557.acts2771.call(this,cur,...a);
 return typeof countryLife391==='function'?[{label:X557.thinkBtn,fn:()=>countryLife391(s.country)}]:[];
};

// ---------- «Жизнь в стране» 391 ----------
function rows557(cc,o={}){
 const r=[],R=X557.row,ym=o.start?2026*12:nowYM557(),now=live557()&&!o.start;
 for(const e of events557(cc)){
  if(e.real){r.push(fill557(R.real,{Y:e.ey,X:e.cc==='br'?R.realBr:fill557(R.realDenom,{Z:zeros557(e.D)})}));continue;}
  if(!now)continue;
  const eym=e.ey*12+e.em,aym=e.ay*12+e.am;
  if(aym>ym)continue;
  const v={D:since557(eym),N:num557(e.D),Z:zeros557(e.D),R:num557(e.R,2)+'\u00a0'+sym557(cc)+'\u2060'};
  r.push(fill557(e.k==='euro'?(eym<=ym?R.euro:R.euroSoon):(eym<=ym?R.denom:R.denomSoon),v));
 }
 return r;
}
if(B557.facts391)facts391=function(cc,o={},...a){
 const F=B557.facts391.call(this,cc,o,...a);
 try{
  if(!F||!Array.isArray(F.secs)||!on557())return F;
  const r=rows557(cc,o||{});
  if(r.length)F.secs.push({key:'cur557',title:X557.sec,text:r.join('\n')});
 }catch(e){console.error(e);}
 return F;
};
