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
   return pre+sign+fmt557(v/R.d)+sp+R.sym+(R.mark?'\u2060':'');
  });
 }
 return out;
}
function quietScreen557(){try{return typeof quiet403==='function'&&quiet403();}catch(e){return false;}}
function convScreen557(root){
 const list=rules557();if(!list.length||!root||quietScreen557())return;
 const walk=document.createTreeWalker(root,NodeFilter.SHOW_TEXT,{acceptNode:n=>/^(SCRIPT|STYLE|TEXTAREA)$/.test(n.parentNode?.nodeName)?NodeFilter.FILTER_REJECT:NodeFilter.FILTER_ACCEPT});
 const todo=[];
 for(let n=walk.nextNode();n;n=walk.nextNode()){const v=n.nodeValue;if(v&&v.length>2&&/\d/.test(v))todo.push(n);}
 for(const n of todo){const v=n.nodeValue,w=convText557(v,list);if(w!==v)n.nodeValue=w;}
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

// ---------- Новости страны 333 ----------
function newsText557(e){
 const N=X557.news,o={W:W557(e.cc),D:since557(e.ey*12+e.em),Z:zeros557(e.D),R:num557(e.R,2)+'\u00a0'+sym557(e.cc)};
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
  const v={D:since557(eym),N:num557(e.D),Z:zeros557(e.D),R:num557(e.R,2)+'\u00a0'+sym557(cc)};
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
