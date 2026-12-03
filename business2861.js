'use strict';
// 286.1 «Рецензии на премьеры своего театра» (просьба владелицы 98) и «хиты можно продлевать и возвращать» (дополнение
// к ней). Только свой театр (theatre286), кинотеатр не тронут. Таблицы и тексты — business2861-data.js.
//
// 1. Рецензии. В месяц премьеры своей постановки (by owner/manager; стенд — auto) спектаклю ставится план x.rev2861
//    {at, app, vr}: через 1–2 мес. (h2752) выйдут рецензии; app — интерес спектакля в месяц премьеры (appeal286), vr —
//    доля занятых мест афиши тогда же. В месяц at рецензии считаются (reviewsFor2861) и ложатся в тот же x.rev2861
//    {done, n, items:[{k, who, q, t}], tone, shift}: число — по масштабу (помещение, вторая сцена, ярус города:
//    count2861), источники — газета / критик / зрительский блог (kinds2861, названия по стране — reviewOutlets2861),
//    тон каждой — зерно + поправки на известность и классичность пьесы, разнообразие афиши и интерес на премьере
//    (score2861), цитата — по жанру и тону (quote2861). Запись «Рецензии · «…»» (одна — «Рецензия · «…»»; класс
//    «ответ» — строка в director277-data.js); у стенда (auto) записи нет, как и о премьере. Дописки к записи о премьере
//    нет: рецензии всегда приходят в другом месяце.
// 2. Общий тон (среднее по рецензиям) сдвигает свежесть спектакля: восторг +5…10%, разгромно −5…10%, сдержанно — 0;
//    три месяца с выхода в полную силу, ещё три — сходит на нет. Сдвиг — полем x.rev2861.shift и обёрткой fresh286
//    (формула 286 не правится); его видят спрос (repMult286), «выдохся», строка афиши.
// 3. «Продлить «…»» — у идущего спектакля-хита (восторг или полный зал на премьере без разгрома; hit2861), один раз за
//    прокат: свежесть не падает ext.months мес. (x.ext2861 — обёртка fresh286 сдвигает возраст спектакля на паузу).
//    Цена — доля cost286, со счёта дела сразу, в историю — тем же st.due → h.stage286 (прогноз 272 её не крутит).
// 4. «Вернуть в афишу «…»» — снятый хит (st.past, отметка hit2861 при снятии) через год и позже: месяц вводов, доля
//    постановки, свежесть — k от обычной без премьерного всплеска (x.back2861). Запись «Снова в афише · «…»» с одной
//    короткой рецензией (класс «ответ»). Управляющий 277c (и стенд REP286=auto) сам возвращает хит, когда заменил бы
//    спектакль новой пьесой и на счёте хватает на возвращение и месяц расходов (правило auto286).
// 5. Экран: в «Репертуаре» у спектакля — «Рецензии: восторженные» (note строки), полный текст — в «Подробнее»; кнопки
//    «Продлить «…»» и «Вернуть в афишу «…»» — главными после «Поставить спектакль»; в строке афиши карточки дела —
//    «рецензии: …», «продлён до …», «возобновлён». Новых окон нет. Случайные числа игры не тратятся (h2752).

const rev2861Base={fresh:fresh286,fill:fill286,afisha:afisha286,month:enterpriseLocationMonth168,menu:repertoireMenu286,
 drop:drop286,auto:auto286,line:typeof managerLine277c==='function'?managerLine277c:null};
function h2861(key){return typeof h2752==='function'?h2752('2861|'+key):(typeof visualHash49==='function'?visualHash49('2861|'+key):.5);}
function pick2861(list,key){return list?.length?list[Math.floor(h2861(key)*list.length)%list.length]:undefined;}
function inq2861(t){return '„'+String(t??'').replace(/[«»„“]/g,'')+'“';}

// ---------- масштаб и источники ----------
function cityTierOf2861(b){const c=String(b?.city||'');return cityTier2861.big.includes(c)?'big':cityTier2861.small.includes(c)?'small':'mid';}
function scale2861(b){const r=reviews2861.scale;return (r.space[b?.space157??'standard']??1)+(b?.branch159?r.branch:0)+(r.tier[cityTierOf2861(b)]??1);}
function count2861(b){const p=scale2861(b);for(const [max,n] of reviews2861.n)if(p<=max)return n;return 3;}
// Одна рецензия: в небольшом и среднем городе — газета или блог (по зерну), в крупном — газета. Больше — в крупном
// городе первым пишет критик.
function kinds2861(b,key){
 const n=count2861(b),big=cityTierOf2861(b)==='big';
 if(n===1)return [!big&&h2861(key+'|one')<.5?'blog':'paper'];
 return (big?['critic','paper','blog']:['paper','blog','critic']).slice(0,n);
}
function outlet2861(b,kind,key){
 const o=reviewOutlets2861[b?.country]||reviewOutlets2861.default;
 if(kind==='critic')return pick2861(o.names,key+'|who')+', '+pick2861(o.critic,key+'|crit');
 if(kind==='blog')return 'Блог '+pick2861(o.blog,key+'|blog');
 const city=b?.city||(typeof cities!=='undefined'&&cities[b?.country]?.[0])||'';
 return 'Газета '+String(pick2861(o.paper,key+'|paper')).replace('{city}',city);
}
// Автор для цитаты: один человек, именительный (не «традиционный репертуар…», не «Неизвестный автор», не соавторы).
function author2861(p){const a=author286(p?.author);return a&&!/[,;]| и |^[а-яё]|Неизвестн|\(/.test(a)?a:'';}
function quote2861(p,kind,tone,key,used){
 const g=reviewQuotes2861[p.genre]||reviewQuotes2861.d,A=author2861(p),era=p.era==='m'?'m':'c';
 const all=[...(g[tone]||[]),...(kind==='blog'?reviewQuotes2861.blog[tone]||[]:[])].map(q=>typeof q==='string'?{q}:q);
 const ok=all.filter(o=>(!o.q.includes('{A}')||A)&&(!o.era||o.era===era)&&(!o.who||o.who===kind));
 const free=ok.filter(o=>!used.has(o.q));
 const o=pick2861(free.length?free:ok,key+'|q')||{q:'Спектакль стоит увидеть'};
 used.add(o.q);
 return o.q.replace(/\{T\}/g,inq2861(p.title)).replace(/\{A\}/g,A);
}
function line2861(it){return it.who+': «'+it.q+'»'+(/[.!?…]$/.test(it.q)?'':'.');}

// ---------- тон ----------
const toneVal2861={rave:1,mixed:0,pan:-1};
function toneOf2861(v){const t=reviews2861.tone;return v>=t.rave?'rave':v<t.pan?'pan':'mixed';}
function key2861(b,x){return b.id+'|'+x.id+'|'+x.prem;}
function score2861(b,x,plan){
 const p=playOf286(x),t=reviews2861.tone;
 return h2861(key2861(b,x)+'|tone')+t.fame*((p.fame||1)-2)+(p.era==='m'?0:t.classic)+
  t.variety*((plan?.vr??.6)-.6)+t.app*((plan?.app??1.2)-1.2);
}
// План в месяц премьеры: когда выйдут рецензии, интерес и разнообразие афиши на премьере.
function plan2861(b,st,x){
 const run=st.shows.filter(y=>y.prem<=x.prem).length;
 const d=reviews2861.delay,at=x.prem+d[0]+Math.floor(h2861(key2861(b,x)+'|delay')*(d[1]-d[0]+1));
 const app=appeal286(b,x,x.prem);
 return {at,app:Number.isFinite(app)?+app.toFixed(3):1.2,vr:+Math.min(1,run/Math.max(1,slots286(b))).toFixed(3)};
}
// Рецензии спектакля — чистая функция от театра, спектакля и плана (стабильна при перезагрузке).
function reviewsFor2861(b,x,plan){
 const key=key2861(b,x),p=playOf286(x),t=reviews2861.tone,base=score2861(b,x,plan),used=new Set();
 const items=kinds2861(b,key).map((k,i)=>{
  const tone=toneOf2861(base+(h2861(key+'|'+i+'|v')-.5)*t.spread);
  return {k,t:tone,who:outlet2861(b,k,key+'|'+i),q:quote2861(p,k,tone,key+'|'+i,used)};
 });
 const m=items.reduce((a,it)=>a+toneVal2861[it.t],0)/items.length;
 const tone=m>1/3?'rave':m<-1/3?'pan':'mixed',sh=reviews2861.shift;
 const g=sh.min+(sh.max-sh.min)*h2861(key+'|mag');
 const shift=tone==='rave'?+g.toFixed(3):tone==='pan'?-g.toFixed(3):0;
 return {n:items.length,items,tone,shift};
}
function reviewTitle2861(x,r){return (r.n>1?'Рецензии':'Рецензия')+' · '+qt286(x.title);}
function reviewText2861(b,x,r){return b.title+'. '+r.items.map(line2861).join(' ')+' '+pick2861(reviewEnds2861[r.tone],key2861(b,x)+'|end');}
// «восторженные», «восторженная и две сдержанные» — для строки «Рецензии: …».
function toneShort2861(r){
 if(!r?.done||!r.items?.length)return '';
 const w=toneWords2861,c={};
 for(const it of r.items)c[it.t]=(c[it.t]||0)+1;
 const parts=['rave','mixed','pan'].filter(k=>c[k]);
 if(parts.length===1)return r.items.length>1?w.many[parts[0]]:w.one[parts[0]];
 const word=k=>c[k]>1?(w.count[c[k]]||c[k])+' '+w.many[k]:w.one[k];
 const list=parts.map(word);
 return list.length>1?list.slice(0,-1).join(', ')+' и '+list.at(-1):list[0];
}
function reviewLabel2861(r){const t=toneShort2861(r);return t?(r.items.length>1?'Рецензии: ':'Рецензия: ')+t:'';}
// Вес сдвига в месяц tick. Рецензии считаются в конце месяца at (после спроса этого месяца), поэтому сдвиг — со
// следующего: полная сила full мес. (at+1…at+full), потом линейно к нулю за fade мес.
function shiftW2861(r,tick){
 if(!r?.done||!r.shift||!(tick>r.at))return 0;
 const a=tick-r.at-1,sh=reviews2861.shift;
 return a<sh.full?1:Math.max(0,1-(a-sh.full+1)/(sh.fade+1));
}

// ---------- свежесть: рецензии, продление, возвращение ----------
fresh286=function(b,x,tick=s.clock.ticks){
 if(!x)return rev2861Base.fresh.call(this,b,x,tick);
 let v;
 if(x.back2861){
  if(tick<x.prem)return 0;
  // Возобновление: как спектакль после второго месяца (без премьерного всплеска), × k.
  v=reviews2861.back.k*rev2861Base.fresh.call(this,b,{...x,by:'back2861',prem:x.prem-2},tick);
 }else{
  const e=x.ext2861,pause=e?Math.max(0,Math.min(e.n,tick-e.from)):0;
  v=rev2861Base.fresh.call(this,b,pause?{...x,prem:x.prem+pause}:x,tick);
 }
 const w=shiftW2861(x.rev2861,tick);
 return w?v*(1+x.rev2861.shift*w):v;
};

// ---------- хит, продление, возвращение ----------
function hit2861(b,x){
 if(x?.back2861)return true;
 const r=x?.rev2861;
 if(r?.done&&r.tone==='rave')return true;
 if(r?.done&&r.tone==='pan')return false;
 return playBase286(b,playOf286(x))>=reviews2861.hitBase;
}
function extCost2861(b,x){return Math.round(cost286(b,playOf286(x))*reviews2861.ext.share);}
// Можно ли предложить «Продлить»: идёт третий месяц и дальше, хит, ещё не продлевали, не выдохся, не возобновлён и
// ещё стареет (классика и сказки у своего пола свежести не стареют — продлевать нечего; без сдвига рецензий).
function ages2861(b,x,tick){
 const f=t=>rev2861Base.fresh.call(null,b,x,t);
 return f(tick+reviews2861.ext.months)<f(tick)-1e-9;
}
function extOffer2861(b,x,tick=s.clock.ticks){
 return !!x&&!x.back2861&&!x.ext2861&&tick-x.prem>=2&&hit2861(b,x)&&!tired286(b,x,tick)&&ages2861(b,x,tick);
}
function extWhy2861(b,st,x){
 const cost=extCost2861(b,x);
 if(!(b.cash>=cost))return 'На счёте театра '+money286(b,Math.max(0,b.cash))+', продление стоит '+money286(b,cost);
 return '';
}
function extend2861(id,pid){
 const b=bzById272(id),st=rep286State(b),x=st?.shows.find(y=>y.id===pid),tick=s.clock.ticks;
 if(!x||!extOffer2861(b,x,tick)||extWhy2861(b,st,x))return false;
 const cost=extCost2861(b,x);
 b.cash-=cost;st.due=(st.due||0)+cost;
 x.ext2861={from:tick,n:reviews2861.ext.months,cost};
 save();render();
 return true;
}
function backCost2861(b,y){return Math.round(cost286(b,playOf286(y))*reviews2861.back.share);}
// Снятые хиты, которые можно вернуть: последнее снятие не ближе wait мес., спектакль не идёт. Лучшие — первыми.
function backList2861(b,st,tick=s.clock.ticks){
 const busy=new Set(st.shows.map(x=>x.id)),seen=new Set(),out=[];
 for(const y of [...(st.past||[])].reverse()){
  if(!y||seen.has(y.id))continue;seen.add(y.id);
  if(busy.has(y.id)||!y.hit2861||tick-y.to<reviews2861.back.wait)continue;
  if(!offered286(b,playOf286(y)))continue;
  out.push(y);
 }
 return out.map(y=>[playBase286(b,playOf286(y))+.1*h2861(b.id+'|'+y.id+'|back|'+Math.floor(tick/12)),y]).sort((a,c)=>c[0]-a[0]).map(r=>r[1]);
}
function backWhy2861(b,st,y){
 const why=slotWhy286(b,st,playOf286(y));if(why)return why;
 const cost=backCost2861(b,y);
 if(!(b.cash>=cost))return 'На счёте театра '+money286(b,Math.max(0,b.cash))+', возвращение стоит '+money286(b,cost);
 return '';
}
function backRaw2861(b,st,y,by){
 const tick=s.clock.ticks,cost=backCost2861(b,y);
 b.cash-=cost;st.due=(st.due||0)+cost;
 st.shows.push({id:y.id,title:y.title,start:tick,prem:tick+reviews2861.back.prep,cost,by,told:true,back2861:{from:y.from,to:y.to,told:false}});
 return cost;
}
function revive2861(id,pid){
 const b=bzById272(id),st=rep286State(b),tick=s.clock.ticks;
 const y=st&&backList2861(b,st,tick).find(z=>z.id===pid);
 if(!y||backWhy2861(b,st,y))return false;
 backRaw2861(b,st,y,'owner');
 save();render();
 return true;
}
// Снятие: запомнить, был ли спектакль хитом (по нему — «Вернуть в афишу» через год).
drop286=function(b,st,x,...a){
 // Постановку, отменённую до премьеры, хитом не считать.
 const played=!!x&&(x.back2861||x.prem<=s.clock.ticks);
 const hit=played&&(()=>{try{return hit2861(b,x);}catch(e){return false;}})();
 const out=rev2861Base.drop.call(this,b,st,x,...a);
 const y=st?.past?.at(-1);
 if(y&&y.id===x?.id&&hit)y.hit2861=true;
 return out;
};
// Управляющий (и стенд): когда заменил бы спектакль новой пьесой — сначала снятый хит, если на счёте хватает на
// возвращение и месяц расходов (то же правило, что у auto286).
auto286=function(b,st,tick,...a){
 const mgr=b?.mode263==='manager',bench=bench286();
 if((mgr||bench)&&!st.shows.some(x=>x.prem>tick)){
  const slots=slots286(b);
  const tired=st.shows.filter(x=>tired286(b,x,tick)).sort((x,y)=>appeal286(b,x,tick)-appeal286(b,y,tick))[0];
  const y=!(st.shows.length>=slots&&!tired)&&backList2861(b,st,tick).find(z=>z.id!==tired?.id);
  if(y){
   const cost=backCost2861(b,y),month=monthCosts286(b);
   if(month!=null&&b.cash-cost>=month){
    let off=null;
    if(st.shows.length>=slots){drop286(b,st,tired);off=tired.title;}
    backRaw2861(b,st,y,mgr?'manager':'auto');
    if(mgr)st.mgr={tick,off,on:y.title,back:true};
    return;
   }
  }
 }
 return rev2861Base.auto.call(this,b,st,tick,...a);
};
if(rev2861Base.line){
 managerLine277c=function(b,...a){
  const out=rev2861Base.line.call(this,b,...a),m=b?.rep286?.mgr;
  if(!out||!m?.back||b.mode263!=='manager'||s.clock.ticks-m.tick>3)return out;
  return out.replace('ставит '+qt286(m.on),'возвращает в афишу '+qt286(m.on));
 };
}

// ---------- месяц ----------
function backText2861(b,x){
 const key=key2861(b,x)+'|back',v=h2861(key+'|tone'),tone=v<.45?'rave':v<.85?'mixed':'pan';
 const kind=h2861(key+'|kind')<.5?'paper':'blog';
 const it={who:outlet2861(b,kind,key),q:pick2861(revivalQuotes2861[tone],key+'|q')};
 return b.title+'. '+pick2861(revivalLines2861,key+'|line')+' '+line2861(it)+(x.by==='manager'?' Спектакль вернул управляющий.':'');
}
function reviewsMonth2861(b,st,tick){
 for(const x of st.shows){
  if(x.back2861){
   if(!x.back2861.told&&x.prem<=tick){
    x.back2861.told=true;
    if(x.by==='owner'||x.by==='manager')log('Снова в афише · '+qt286(x.title),backText2861(b,x),'Своё дело');
   }
   continue;
  }
  if(!['owner','manager','auto'].includes(x.by))continue;
  if(!x.rev2861){
   if(x.told&&x.prem<=tick&&tick-x.prem<=1)x.rev2861=plan2861(b,st,x);
   continue;
  }
  const r=x.rev2861;
  if(r.done||!(tick>=r.at))continue;
  Object.assign(r,reviewsFor2861(b,x,r),{done:true});
  if(x.by!=='auto')log(reviewTitle2861(x,r),reviewText2861(b,x,r),'Своё дело');
 }
}
enterpriseLocationMonth168=function(b,...args){
 const go=!!s&&!s.dead&&theatre286(b)&&!(b.last>=s.clock.ticks);
 const out=rev2861Base.month.call(this,b,...args);
 if(go&&b.status==='active'&&b.rep286&&Array.isArray(b.rep286.shows)){
  try{reviewsMonth2861(b,b.rep286,s.clock.ticks);}catch(e){console.error(e);}
 }
 return out;
};

// ---------- что показать ----------
fill286=function(b,x,tick=s.clock.ticks){
 if(x?.back2861){
  if(x.prem>tick)return 'вводы · снова в афише '+bzWhen272(x.prem);
  if(x.prem===tick)return 'снова в афише с этого месяца';
  // Первые месяцы после возвращения — без «интерес спадает» (свежесть возобновления ниже премьерной с первого дня).
  if(tick-x.prem<3&&!tired286(b,x,tick))return 'снова в афише · идёт '+(typeof bzMonths272==='function'?bzMonths272(tick-x.prem):(tick-x.prem)+' мес.');
 }
 let out=rev2861Base.fill.call(this,b,x,tick);
 if(x?.back2861)out+=' · возобновлён';
 const e=x?.ext2861;
 if(e&&tick<e.from+e.n)out+=' · продлён до '+month273(e.from+e.n,monthOf273);
 return out;
};
afisha286=function(b,...a){
 const st=b?.rep286;if(!st?.shows?.length)return rev2861Base.afisha.call(this,b,...a);
 const tick=s.clock.ticks;
 return 'В репертуаре: '+st.shows.map(x=>{const r=reviewLabel2861(x.rev2861);return qt286(x.title)+' — '+fill286(b,x,tick)+(r?', '+r.toLowerCase():'');}).join('; ')+'.';
};
function howMore2861(){
 const m=reviews2861.ext.months,w=reviews2861.back.wait;
 return ' Спектакль, который хорошо приняли, можно продлить — интерес к нему '+(m===6?'полгода':m+' мес.')+' не падает, — а снятый хит '+
  (w===12?'через год':'через '+w+' мес.')+' и позже вернуть в афишу: месяц вводов и примерно треть цены постановки.';
}
repertoireMenu286=function(id,...a){
 const b=bzById272(id);let st=null;
 try{st=b&&rep286State(b);}catch(e){console.error(e);}
 if(!st)return rev2861Base.menu.call(this,id,...a);
 const tick=s.clock.ticks,showBase=show;
 const extra=[];
 for(const x of st.shows){
  if(!extOffer2861(b,x,tick))continue;
  const why=extWhy2861(b,st,x);
  extra.push({label:'Продлить '+qt286(x.title),hint:'ещё '+reviews2861.ext.months+' мес. без спада интереса · '+money286(b,extCost2861(b,x)),
   disabled:!!why,why,fn:()=>{if(!extend2861(id,x.id))toast('Сейчас продлить не получится.');repertoireMenu286(id);}});
 }
 for(const y of backList2861(b,st,tick).slice(0,reviews2861.back.list)){
  const why=backWhy2861(b,st,y);
  extra.push({label:'Вернуть в афишу '+qt286(y.title),hint:'месяц вводов · '+money286(b,backCost2861(b,y)),
   disabled:!!why,why,fn:()=>{if(!revive2861(id,y.id))toast('Сейчас вернуть не получится.');repertoireMenu286(id);}});
 }
 show=function(title,text,opts=[],...rest){
  show=showBase;
  const list=Array.isArray(opts)?opts.slice():[];
  const i=list.findIndex(o=>o?.label==='Назад');
  list.splice(i<0?list.length:i,0,...extra);
  if(typeof nextCard273!=='undefined'&&nextCard273?.kind==='rep286'&&typeof nextCard273.build==='function'){
   const build=nextCard273.build;
   nextCard273.build=(...z)=>{const c=build(...z);try{card2861(b,st,c);}catch(e){console.error(e);}return c;};
  }
  return showBase.call(this,title,text,list,...rest);
 };
 try{return rev2861Base.menu.call(this,id,...a);}finally{show=showBase;}
};
function deposit2861(id,gap){
 const b=bzById272(id);if(!b)return;
 const amount=Math.max(1,Math.ceil(gap));
 if(!(s.cash>=amount*fxRate86(b.country)))toast('Не хватает личных денег.');
 else bzDeposit272(id,amount);
 repertoireMenu286(id);
}
function card2861(b,st,c){
 if(!c)return;
 const tick=s.clock.ticks,free=st.shows.length<slots286(b);
 // «Вернуть в афишу» — главными, только когда в афише есть место; иначе — в «Других действиях» (серые, с причиной).
 c.main=[...(c.main||[]),/^Продлить «/,...(free?[/^Вернуть в афишу «/]:[])];
 // Место есть, не хватает только денег — «Вложить деньги в дело» ровно на недостающее (как карточка пьесы 286).
 const y=free&&backList2861(b,st,tick).slice(0,reviews2861.back.list).find(z=>!slotWhy286(b,st,playOf286(z)));
 if(y&&typeof bzDeposit272==='function'){
  const cost=backCost2861(b,y);
  if(!(b.cash>=cost)){
   const gap=Math.ceil(cost-Math.max(0,b.cash));
   (c.need??=[]).push({text:'На возвращение '+qt286(y.title)+' на счёте театра не хватает '+money286(b,gap),short:'не хватает денег на счёте театра',
    fix:{label:'Вложить деньги в дело',hint:money286(b,gap)+' из личных · у вас '+money(s.cash),fn:()=>deposit2861(b.id,gap)}});
  }
 }
 const more=[];
 for(const x of st.shows){
  const r=x.rev2861,lab=reviewLabel2861(r);if(!lab)continue;
  const row=(c.rows||[]).find(w=>w?.label===qt286(x.title));
  if(row)row.note=lab+(row.note?' · '+row.note:'');
  more.push({title:reviewTitle2861(x,r),text:r.items.map(line2861).join(' ')});
 }
 const how=(c.more||[]).find(m=>m?.title==='Как идут спектакли');
 const add=howMore2861();
 if(how&&!how.text.includes(add.trim()))how.text+=add;
 if(more.length){
  const i=(c.more||[]).indexOf(how);
  c.more.splice(i<0?c.more.length:i,0,...more);
  c.moreHint='рецензии, как стареют спектакли';
 }
}
