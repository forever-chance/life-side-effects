// 422 «Уход, семья, языки: хвосты» — точечные хвосты бэклога 3.10 и 3.15 (числа и тексты — fixes422-data.js).
// 1. Непокрытый уход ощущается: здоровье пожилого — минус cfg422.care.perHour за каждый непокрытый час в месяц (с 2 ч;
//    прежде только −0,08 при 5 ч); если вас просили о помощи (просьба aging58 за 24 мес.) и это ваш близкий (close350 и
//    родня) — каждый месяц напряжение +1 (с 5 ч — и доверие −1), не больше cap за период; полгода подряд — запись
//    «Без помощи · Имя» и настроение −1, мысль 277.1 с кнопкой «Возраст и помощь», смерть без помощи — настроение −1 и память.
//    Точка — uncov422 в aging58.js elderCareMonth58 (вместо строки −0,08).
// 2. Доверие и тепло от ухода (rel trust +1, strain −1 раз в квартал) — только когда участвуете вы: уход «сам» или
//    помощник за ваш счёт (servicePlayer); платит сам пожилой или помогает родственник — здоровье прибавляется, вам — нет.
//    Точка — careRel422 в aging58.js.
// 3. Языки детей — одним чтением: kidLangs422(p) = большее из p.languages54 (лагеря 307, 275.75) и p.lang310 (дети за
//    границей, 310; раньше его не читал никто). Продолжение 274 читает его (continue274.js). Поля в сохранении прежние.
// 4. Канада: гражданство — английский или французский (как в жизни, по всей стране; citLevel422 в documents45.js и
//    «Путь к гражданству» 332); погружение 310 и волонтёрство 348 в Монреале и Квебеке — французский (local310 без страны).
// Под navigator.webdriver ход жизни меняется только с window.__fix422On (без флага s побайтово).
// Отрисовка не пишет в s, Math.random игры не тратится (rel — под calm282), верхних let/var нет.
const B422={};
for(const k of ['local310','pathData332','autonomousMonth','candidateList2771','still2771','acts2771','transformLife274'])if(typeof window[k]==='function')B422[k]=window[k];
function on422(){try{return typeof navigator!=='undefined'&&navigator.webdriver?!!window.__fix422On:true;}catch(e){return true;}}
function st422(){s.fix422??={v:422,e:{}};s.fix422.e??={};return s.fix422;}
function pick422(list,key){if(!Array.isArray(list)||!list.length)return '';const h=typeof h2752==='function'?h2752('422|'+key):.5;return list[Math.min(list.length-1,Math.floor(h*list.length))];}
function name422(p){try{const g=typeof given27536==='function'?given27536(p):'';return g||String(p?.name||'').split(' ')[0]||'';}catch(e){return p?.name||'';}}
function fill422(t,p){return String(t||'').replace(/\{N\}/g,name422(p));}

// ---------- 2. Кто участвует в уходе ----------
function careRel422(p,care){
 if(!on422())return true;
 return !!care&&(care.mode==='self'||care.mode==='servicePlayer');
}

// ---------- 1. Непокрытый уход ----------
// Это ваш близкий, о помощи которому вас просили, и вы можете помочь (взрослый, не на службе и не под стражей).
function heroFor422(p){
 if(!p||!s||s.dead||s.age<18)return false;
 try{if(typeof heroAway416==='function'){const A=heroAway416(s.clock.ticks);if(A&&(A.why==='service'||A.why==='jail'))return false;}}catch(e){}
 try{if(typeof close350==='function'&&!close350(p))return false;}catch(e){return false;}
 try{if(typeof relative2757==='function'&&!relative2757(p))return false;}catch(e){}
 const C=cfg422.care,t=s.clock.ticks;
 try{return (generations58().requests||[]).some(q=>q&&q.person===p.id&&t-(q.created||0)<=C.ask);}catch(e){return false;}
}
function uncov422(p,a){
 if(!on422())return false;
 const C=cfg422.care,u=Number(a?.uncovered)||0;
 if(u>=C.min&&p.bio27)p.bio27.health=Math.max(C.floor,(p.bio27.health??90)-C.perHour*u);
 try{social422(p,u);}catch(e){console.error(e);}
 return true;
}
function social422(p,u){
 const C=cfg422.care,t=s.clock.ticks,z=st422();let e=z.e[p.id];
 if(u>=C.min&&heroFor422(p)){
  e=z.e[p.id]??={m:0,st:0,g:0,ok:0};
  if(e.lt===t)return;e.lt=t;e.m++;e.ok=0;e.u=u;
  if(e.st<C.cap){
   const d={strain:C.strain};if(u>=C.trustAt)d.trust=-1;
   try{calm282(()=>rel(p,d));}catch(x){}
   e.st+=C.strain;
  }
  if(e.m>=C.guilt&&!e.g){
   e.g=1;
   const R=p.gender==='m'?T422.recM:T422.rec,list=u>=C.trustAt?R.text5:R.text2;
   log(fill422(T422.rec.title,p),fill422(pick422(list,'rec|'+p.id+'|'+t),p),'Семья');
   s.mood=Math.max(0,(Number(s.mood)||0)-C.mood);
  }
 }else if(e&&e.lt!==t){
  e.lt=t;e.m=0;e.ok++;
  if(e.ok>=C.reset)delete z.e[p.id];
 }
}
// Умер, а помощи не было — настроение и память (один раз).
function deaths422(){
 const z=s.fix422;if(!z||!z.e)return;
 for(const id of Object.keys(z.e)){
  const e=z.e[id],p=(s.people||[]).find(x=>x&&x.id===id);
  if(!p){delete z.e[id];continue;}
  if(p.alive!==false)continue;
  if(e.m>=cfg422.care.death&&!e.d){
   s.mood=Math.max(0,(Number(s.mood)||0)-cfg422.care.mood);
   try{if(typeof remember==='function'&&Array.isArray(p.memories))remember(p,p.gender==='m'?T422.memM:T422.memF);}catch(x){}
  }
  delete z.e[id];
 }
}
if(B422.autonomousMonth)autonomousMonth=function(...a){
 const r=B422.autonomousMonth.apply(this,a);
 try{if(on422()&&s&&!s.dead)deaths422();}catch(e){console.error(e);}
 return r;
};
// Мысль 277.1: близкий справляется без помощи.
function cands422(){
 const out=[],z=s?.fix422;if(!z||!z.e||s.age<18)return out;
 for(const id of Object.keys(z.e)){
  const e=z.e[id];if(!e||e.m<cfg422.care.thought)continue;
  const p=(s.people||[]).find(x=>x&&x.id===id);if(!p||!p.alive)continue;
  out.push({src:'care422',key:'care422:'+id,w:1,make:()=>({text:fill422(pick422(p.gender==='m'?T422.thM:T422.th,'th|'+id+'|'+s.clock.ticks),p),pid:id})});
 }
 return out;
}
if(B422.candidateList2771)candidateList2771=function(...a){
 const out=B422.candidateList2771.apply(this,a);
 try{if(Array.isArray(out)&&on422()&&s&&!s.dead)out.push(...cands422());}catch(e){console.error(e);}
 return out;
};
if(B422.still2771)still2771=function(cur,...a){
 if(cur?.src!=='care422')return B422.still2771.call(this,cur,...a);
 try{const e=s.fix422?.e?.[cur.pid],p=(s.people||[]).find(x=>x&&x.id===cur.pid);return !!(e&&e.m>=1&&p&&p.alive&&(p.aging58?.uncovered||0)>=cfg422.care.min);}catch(e){return false;}
};
if(B422.acts2771)acts2771=function(cur,...a){
 if(cur?.src!=='care422')return B422.acts2771.call(this,cur,...a);
 const p=(s.people||[]).find(x=>x&&x.id===cur.pid);
 if(!p||!p.alive||typeof elderMenu58!=='function')return [];
 return [{label:fill422(T422.btn,p),fn:()=>{try{if(typeof answered27536==='function')answered27536(cur);}catch(e){}elderMenu58(p.id);}}];
};

// ---------- 3. Языки детей ----------
function kidLangs422(p){
 if(!p)return {};
 if(!on422())return p.languages54||{};
 const out={};
 for(const src of [p.languages54,p.lang310])if(src&&typeof src==='object')for(const [l,v] of Object.entries(src)){const n=Number(v)||0;if(n>(out[l]||0))out[l]=n;}
 return out;
}

// ---------- 4. Канада: английский или французский ----------
function quebec422(){try{return s&&s.country==='ca'&&cfg422.langs.quebec.includes(residenceCity());}catch(e){return false;}}
if(B422.local310)local310=function(cc){
 if(!cc&&on422()&&quebec422())return 'fr';
 return B422.local310.call(this,cc);
};
function citLevel422(cc){
 const main=(country16[cc]||[])[0];
 if(!on422()||cc!=='ca')return level16(main);
 return Math.max(...cfg422.langs.caLangs.map(l=>level16(l)));
}
if(B422.pathData332)pathData332=function(cc,...a){
 const d=B422.pathData332.call(this,cc,...a);
 try{
  const c=cc||s.country;
  if(d&&c==='ca'&&on422()&&typeof lvl332==='function'){
   let best=d.lang,lv=d.lv;
   for(const l of cfg422.langs.caLangs){const v=lvl332(l);if(v>lv||(v===lv&&l==='fr'&&quebec422())){best=l;lv=v;}}
   d.lang=best;d.lv=lv;
  }
 }catch(e){console.error(e);}
 return d;
};

// Продолжение 274: s.fix422 о прежнем герое не переносится.
if(B422.transformLife274)transformLife274=function(...a){
 const r=B422.transformLife274.apply(this,a);
 try{const F=a&&a[0];if(F&&typeof F==='object'&&F.fix422)delete F.fix422;}catch(e){}
 return r;
};
