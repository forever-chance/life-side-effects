'use strict';
/* 503 «Черты от выборов»: черта героя меняется от повторяющихся решений. Данные — traits503-data.js; правила —
   CLAUDE.md, абзац «Черты от выборов с 503».
   1. Журнал решений по смыслу s.traits503.log [{t, g — метки, s — источник '382'|'win'|'306', k — вид}]: пишет ход
      месяца (решения героя 382 — подпись варианта сверяется с таблицей 382; ваши развилки 306) и нажатие (ваш ответ
      в окне пункта «Ожидают ответа», который знает 382). Первый месяц — снимок, задним числом ничего.
   2. Раз в месяц (после хода) правила cfg503.rules: нужное число решений с меткой за окно (и не раньше прошлой
      смены), противоположных в ratio раз меньше — черта приходит (s.character43.ids), противоположные уходят.
      Несочетаемое не выдаётся: compatibleTraits43 со всеми обёртками (275.65, 277.2, 438). Смена — не чаще gap
      месяцев, не больше max за жизнь, с 18 лет. Запись «Характер меняется · …» и строка в «Характер и предпочтения».
   3. Черты людей мира не трогаются. «Характер · только подписи» — черта всё равно меняется (это подпись), чисел у
      черт в этом режиме и так нет; при «влияет» числа trait2772 читают ids сами.
   Под navigator.webdriver — только с window.__traits503On. Отрисовка не пишет, случайных чисел игры сборка не тратит. */
const B503={};
for(const k of ['autonomousMonth','openDecision24','choose','heroRows27542','transformLife274'])
 B503[k]=typeof window[k]==='function'?window[k]:null;
const C503=cfg503;
const Z503={win:null};

function wd503(){try{return !!navigator.webdriver;}catch(e){return false;}}
function on503(){
 if(!s||s.dead||!s.clock)return false;
 try{if(wd503()&&!window.__traits503On)return false;}catch(e){return false;}
 return true;
}
function tick503(){return s?.clock?.ticks??0;}
function quiet503(){try{return typeof quiet403==='function'&&quiet403();}catch(e){return false;}}
function yo503(t){return String(t??'').replace(/ё/g,'е').replace(/Ё/g,'Е').replace(/[\s\u00a0\u202f]+/g,' ').trim();}
function cap503(t){t=String(t||'');return t?t[0].toUpperCase()+t.slice(1):t;}
function lc503(t){return String(t||'').toLocaleLowerCase('ru');}

// Метки варианта окна 382 по подписи (только те, что знают правила).
function tagsOf503(key,label){
 try{
  const K=typeof K382==='object'?K382[key]:null;if(!K)return [];
  const L=yo503(label),row=K.opts.find(r=>r.re.test(L));if(!row)return [];
  return [...row.tags].filter(g=>C503.tags.includes(g));
 }catch(e){return [];}
}
// Вес решения: мелкие (тихие виды 382) — вполовину.
function w503(key,own){try{const q=typeof K382==='object'&&K382[key]?.quiet;return own?(q?C503.quietW:1):(q?C503.quiet382:C503.own382);}catch(e){return 1;}}
function forkTags503(kind){return String(C503.fork[kind]||'').split(/\s+/).filter(g=>C503.tags.includes(g));}

// Состояние заводят только ход месяца и нажатие.
function st503(){
 const T=tick503();
 // Решения героя 382 в начале хода записаны с тиком до прибавки — снимок берёт уже сделанные, а не следующий тик.
 const c=Math.max(T-1,...(s.char382?.h||[]).map(h=>Number(h.t)||0));
 return s.traits503??={v:503,t0:T,c,f:Number(s.forks306?.seq)||0,log:[],hist:[],n:0,last:-1e9};
}
function push503(z,e){
 if(!e.g.length)return;
 // Цепочка одного решения (собеседование → оффер → выход) — одна запись: метки сливаются.
 const ch=C503.chain[e.k];
 if(ch){
  const prev=[...z.log].reverse().find(x=>x.ch===ch&&e.t-x.t<=C503.chainGap&&e.t>=x.t);
  if(prev){for(const g of e.g)if(!prev.g.includes(g))prev.g.push(g);prev.w=Math.max(prev.w??1,e.w??1);prev.t=e.t;return;}
  e.ch=ch;
 }
 z.log.push(e);
 const T=tick503();
 z.log=z.log.filter(x=>x.t>=T-C503.win-1).slice(-C503.keep);
}

// ---------- 1. Журнал ----------
function import503(z){
 const T=tick503();
 // Решения героя 382.
 const H=s.char382?.h||[];let c=z.c;
 for(const h of H){
  if(!(h.t>z.c))continue;
  c=Math.max(c,h.t);
  if((s.age||0)<C503.rec)continue;
  const g=tagsOf503(h.k,h.o);
  const w=w503(h.k);
  if(g.length&&w>0)push503(z,{t:h.t,g,s:'382',k:h.k,w});
 }
 z.c=Math.max(c,z.c);
 // Ваши развилки 306.
 const F=s.forks306;
 if(F&&Array.isArray(F.list)){
  for(const r of F.list){
   if(!(r.i>z.f))continue;
   if(r.by!=='player'||r.r)continue;
   if((Number(r.a)||s.age||0)<C503.rec)continue;
   let g=forkTags503(r.kind);
   // Тот же ответ, что уже записан нажатием в окне, — метки не повторяются.
   const won=z.log.filter(x=>x.s==='win'&&Math.abs(x.t-r.t)<=C503.near);
   if(won.length)g=g.filter(x=>!won.some(w=>w.g.includes(x)));
   if(g.length)push503(z,{t:r.t,g,s:'306',k:r.kind});
  }
  z.f=Math.max(z.f,Number(F.seq)||0);
 }
 z.log=z.log.filter(x=>x.t>=T-C503.win-1).slice(-C503.keep);
}

// ---------- 2. Правила ----------
function counts503(z,T){
 const from=Math.max(T-C503.win,z.last);
 const L=z.log.filter(e=>e.t>from);
 const out={};
 for(const r of C503.rules){
  const M=L.filter(e=>r.tags.some(g=>e.g.includes(g)));
  const n=M.reduce((a,e)=>a+(e.w??1),0);
  const o=r.opp.length?L.filter(e=>r.opp.some(g=>e.g.includes(g))).reduce((a,e)=>a+(e.w??1),0):0;
  const span=M.length?Math.max(...M.map(e=>e.t))-Math.min(...M.map(e=>e.t)):0;
  const src={};for(const e of M)src[e.s]=(src[e.s]||0)+1;
  const need=r.need*(1+C503.more*(Number(z.n)||0));
  out[r.k]={n,o,cnt:M.length,span,src,ok:n>=need&&span>=C503.span&&(!r.ratio||n>=r.ratio*o)};
 }
 return out;
}
function known503(id){return typeof characterCatalog43!=='undefined'&&characterCatalog43.some(r=>r.id===id);}
function compat503(ids,id){try{return typeof compatibleTraits43!=='function'||compatibleTraits43(ids,id);}catch(e){return false;}}
// Что изменится по правилу (только чтение): {add, drop, ids} или null.
function plan503(r,ids){
 const has=ids.includes(r.gain),dropHave=ids.filter(x=>r.drop.includes(x));
 const kept=ids.filter(x=>!r.drop.includes(x));
 if(!has){
  if(known503(r.gain)&&kept.length<C503.cap&&compat503(kept,r.gain))return {add:r.gain,drop:dropHave,ids:[...kept,r.gain]};
  if(dropHave.length&&kept.length)return {add:null,drop:dropHave,ids:kept};
  return null;
 }
 if(dropHave.length)return {add:null,drop:dropHave,ids:kept};
 return null;
}
// Какое правило сработает сейчас (только чтение).
function pick503(z,T){
 const x=s.character43;if(!x||!Array.isArray(x.ids))return null;
 const C=counts503(z,T);
 const cand=[];
 for(const r of C503.rules){
  const c=C[r.k];if(!c.ok)continue;
  const p=plan503(r,x.ids);if(!p)continue;
  cand.push({r,p,n:c.cnt,src:c.src,sc:c.n/r.need});
 }
 cand.sort((a,b)=>b.sc-a.sc||C503.rules.indexOf(a.r)-C503.rules.indexOf(b.r));
 return cand[0]||null;
}
// С какого возраста черта может смениться у этой жизни: 23 + 0…3 по зерну (h2752, без случайных чисел игры).
function age503(){const u=typeof h2752==='function'?h2752('503|age'):0;return C503.age+Math.floor(Math.max(0,Math.min(.999,u))*C503.ageJit);}
function ready503(z,T){
 if((s.age||0)<age503())return false;
 if(z.n>=C503.max)return false;
 if(T-z.last<C503.gap)return false;
 return true;
}

// ---------- запись и цитата ----------
function label503(id){
 try{if(typeof labelOf27565==='function')return labelOf27565(id,s.gender);}catch(e){}
 try{return characterLabels43({gender:s.gender==='f'?'f':'m',traitsOpen2772:1,character43:{ids:[id]}})[0]||'';}
 catch(e){return characterCatalog43.find(r=>r.id===id)?.name||'';}
}
function num503(n){return n<=20?T503.nums[n]:T503.many;}
function text503(c){
 const L=c.p.add?lc503(label503(c.p.add)):'',D=c.p.drop.map(x=>lc503(label503(x))).join(', ');
 let t=(c.p.add?T503.rec[c.r.k]:T503.only[c.r.k])||'';
 t=t.replace('{C}',num503(c.n)).replace('{L}',L);
 if(c.p.drop.length)t+=T503.drop.replace('{D}',D);
 return cap503(t);
}
function title503(c){
 const name=c.p.add?cap503(label503(c.p.add)):cap503(T503.headOnly.replace('{D}',lc503(label503(c.p.drop[0]))));
 return T503.head+' · '+name;
}
function quote503(x,add,n){
 if(!x.quote||x.ids.includes(x.quote.traitId))return;
 const id=add&&x.ids.includes(add)?add:x.ids[0];
 const row=characterCatalog43.find(r=>r.id===id);
 if(!row?.quotes?.length){return;}
 const h=typeof characterHash43==='function'?characterHash43((s.visualSeed33||s.saveId||'')+'|q503|'+n):0;
 const i=h%row.quotes.length;
 x.history=[...(x.history||[]),{age:s.age,...x.quote}].slice(-12);
 x.quote={traitId:id,index:i,text:row.quotes[i]};
}
function log503(title,text){
 const on=typeof ctx277!=='undefined'&&Array.isArray(ctx277);
 if(on)ctx277.push('traits503');
 try{log(title,text,'Характер',true);}finally{if(on){const i=ctx277.lastIndexOf('traits503');if(i>=0)ctx277.splice(i,1);}}
}
function apply503(z,c,T){
 const x=s.character43;
 x.ids=c.p.ids.slice();
 quote503(x,c.p.add,z.n+1);
 z.hist.push({t:T,y:s.year,a:s.age,k:c.r.k,add:c.p.add,drop:c.p.drop.slice(),n:c.n,src:c.src});
 z.last=T;z.n++;
 log503(title503(c),text503(c));
}
function month503(){
 const z=s.traits503;
 if(!z){st503();return;}
 import503(z);
 const T=tick503();
 if(!ready503(z,T))return;
 const c=pick503(z,T);
 if(c)apply503(z,c,T);
}

if(B503.autonomousMonth)autonomousMonth=function(...a){
 const r=B503.autonomousMonth.apply(this,a);
 try{if(on503())month503();}catch(e){console.error(e);}
 return r;
};

// ---------- 1б. Ваш ответ в окне ----------
function title503w(){try{const m=document.querySelector('#modal');return m?.open?String(m.querySelector('h2')?.textContent||''):'';}catch(e){return '';}}
if(B503.openDecision24)openDecision24=function(kind,id,...a){
 const r=B503.openDecision24.call(this,kind,id,...a);
 Z503.win=null;
 try{
  if(on503()&&!quiet503()&&typeof itemOf382==='function'&&typeof kindOf382==='function'){
   const it=itemOf382({kind,id}),K=it?kindOf382(it):null;
   if(K)Z503.win={k:K.key,title:title503w()};
  }
 }catch(e){Z503.win=null;}
 return r;
};
if(B503.choose)choose=function(i,...a){
 let g=null,key=null,wt=1;
 try{
  const w=Z503.win;
  if(w&&on503()&&!quiet503()&&title503w()===w.title&&(s.age||0)>=C503.rec){
   const b=document.querySelector('#modal button[onclick^="choose('+Number(i)+')"]');
   const label=b?((typeof optLabel273==='function'?optLabel273(b):'')||b.childNodes[0]?.textContent||b.textContent||''):'';
   g=tagsOf503(w.k,label);key=w.k;wt=w503(w.k,true);
  }
 }catch(e){g=null;}
 Z503.win=null;
 const T=tick503();
 const r=B503.choose.call(this,i,...a);
 try{if(g&&g.length&&s&&!s.dead)push503(st503(),{t:T,g,s:'win',k:key,w:wt});}catch(e){console.error(e);}
 return r;
};

// ---------- 2б. Строка в «Характер и предпочтения» (только чтение) ----------
function rowText503(){
 const H=s?.traits503?.hist;if(!Array.isArray(H)||!H.length)return '';
 return H.map(h=>{
  const D=(h.drop||[]).map(x=>label503(x));
  if(h.add)return T503.rowAdd.replace('{L}',cap503(label503(h.add))).replace('{Y}',h.y)+(D.length?T503.rowDrop.replace('{D}',D.join('», «')):'');
  return cap503(T503.rowOnly.replace('{D}',D.map(lc503).join(', ')).replace('{Y}',h.y));
 }).join(T503.sep);
}
if(B503.heroRows27542)heroRows27542=function(...a){
 const rows=B503.heroRows27542.apply(this,a);
 try{const t=rowText503();if(t&&Array.isArray(rows))rows.push([esc(T503.row),esc(t)]);}catch(e){}
 return rows;
};

// ---------- продолжение 274: у нового героя — заново ----------
if(B503.transformLife274)transformLife274=function(F,O,...rest){
 const out=B503.transformLife274.call(this,F,O,...rest);
 try{if(F&&typeof F==='object')delete F.traits503;}catch(e){}
 return out;
};

// ---------- запись — «важное» (источник traits503) ----------
if(typeof recordRules277!=='undefined'&&Array.isArray(recordRules277))recordRules277.unshift(['important',{fn:'traits503'}]);
