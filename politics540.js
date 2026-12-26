'use strict';
// 540 «Политика как карьера и кухня по вере» (числа и слова — politics540-data.js, окно очереди — politics540-win.js,
// тест — tools/verify540_politics.js). Отложено в 493 «Взгляды II».
//  1. Местные выборы — одна чистая elAfter540(cc, ym): день выборов в совет у страны (раз в term лет по зерну мира u294,
//     свой у каждой страны). Выдвинуться (polMenu540, «Найти действие» → «Местные выборы», окно-приглашение) — с 21 года,
//     гражданину страны, где совет выбирают сами (cfg540.cc.free), за win.open…win.close месяцев до выборов. Кампания —
//     часы через gate276 (area 'plans'), деньги — spend231 сразу, шанс — chanceOpt436 по одному ключу на выборы
//     (число на кнопке = исход): «как вас знают в городе» stand540 (443, 486, 445, 348), взгляды против нормы страны
//     (gap383 к normAll383), размах кампании, доверие избирателей при переизбрании. Итог — в месяц выборов (month540).
//  2. В совете — общественная должность (не профессия, без зарплаты): часы недели (schedule23, строка недели 276),
//     сцены окном очереди 'pol540' (голосование по теме с осями 383, просьба избирателя, скандал — chance436), доверие
//     избирателей seat.rep, переизбрание, известность 443 (часть pol540 через fameAdd509, не выше «города»), партнёру,
//     с которым живёте, при нагрузке от press.hours — напряжение с причиной 'pol540' (275.47).
//  3. Кухня по вере 277m — diet540: dishesFor277m и dish527 на время вызова видят кухни без блюд, которые герой (и
//     человек встречи) по вере не ест (происхождение + ось faith 383; пост — по Пасхе easter178).
// Деньги — только кнопкой (прогноз не тронут). Под navigator.webdriver без window.__pol540On всё выключено. Отрисовка не
// пишет в s; случайные числа игры не тратятся (h2752, u294, chance436, calm282); верхних let/var нет.
const B540={};
for(const k of ['autonomousMonth','schedule23','week276','actionCatalog24','transformLife274','fame443','dishesFor277m','dish527'])B540[k]=typeof window[k]==='function'?window[k]:null;
const C540=cfg540,X540=T540,DI540=diet540;
const Z540={noFame:0,swap:0};

function wd540(){try{return typeof navigator!=='undefined'&&!!navigator.webdriver;}catch(e){return false;}}
function on540(){return !wd540()||!!window.__pol540On;}
function live540(){return typeof s!=='undefined'&&!!s&&!s.dead&&!!s.clock&&on540();}
function t540(){return s?.clock?.ticks??0;}
function fin540(v,d=0){v=Number(v);return Number.isFinite(v)?v:d;}
function cl540(v,a,b){return Math.max(a,Math.min(b,v));}
function h540(k){return typeof h2752==='function'?h2752('540|'+k):.5;}
function u540(k){
 try{const sd=s?.inf294?.seed;if(sd!=null&&typeof u294==='function')return u294(sd+'|540|'+k);}catch(e){}
 return h540('w|'+k);
}
function pick540(L,k){return Array.isArray(L)?L[Math.floor(h540(k)*L.length)%L.length]:L;}
function fill540(text,o={}){
 return String(text??'').replace(/\{([A-Z])\}/g,(m,k)=>o[k]==null?m:String(o[k]))
  .replace(/\{([^{}|]*)\|([^{}|]*)\}/g,(m,a,b)=>o.g==='f'?b:a)
  .replace(/\[([^\[\]|]*)\|([^\[\]|]*)\]/g,(m,a,b)=>s?.gender==='f'?b:a);
}
function money540(v){try{return typeof money==='function'?money(v):String(v);}catch(e){return String(v);}}
function city540(){try{return typeof residenceCity==='function'?residenceCity():null;}catch(e){return null;}}
function ym540(){try{if(typeof nowYM333==='function')return nowYM333();}catch(e){}return fin540(s?.year,2026)*12+fin540(s?.clock?.month);}
function dateP540(ym){return X540.monP[((ym%12)+12)%12]+' '+Math.floor(ym/12);}
function dateG540(ym){return X540.monG[((ym%12)+12)%12]+' '+Math.floor(ym/12);}
function st540(){const z=s.pol540??={v:540,t0:t540()};z.hist??=[];z.ask??={};return z;}
function rd540(){return s?.pol540||null;}
function calm540(fn){return typeof calm282==='function'?calm282(fn):fn();}
function rel540(p,d){if(!p||p.alive===false||typeof rel!=='function')return;calm540(()=>rel(p,d));}
function mood540(d){if(d&&s)s.mood=cl540(fin540(s.mood,50)+d,0,100);}
function rec540(title,text){
 if(!s)return false;
 const head=s.log?.[0],on=typeof ctx277!=='undefined'&&Array.isArray(ctx277);
 if(on)ctx277.push('pol540');
 try{log(title,text,X540.tag,false);}catch(e){console.error(e);}
 finally{if(on){const i=ctx277.lastIndexOf('pol540');if(i>=0)ctx277.splice(i,1);}}
 return !!s.log?.length&&s.log[0]!==head;
}
function away540(t=t540()){
 try{if(typeof heroAway416==='function'&&heroAway416(t))return true;}catch(e){}
 try{if(typeof sickNow92==='function'&&sickNow92())return true;}catch(e){}
 return false;
}
function jail540(t=t540()){try{const a=typeof heroAway416==='function'?heroAway416(t):null;return !!a&&a.why==='jail';}catch(e){return false;}}
function citizen540(cc=s.country){return (s.citizenships||[]).includes(cc)||s.citizenship===cc;}
function freq540(){try{return typeof freq277==='function'?freq277('pol540'):1;}catch(e){return 1;}}

// ======================= 1. Выборы =======================
function law540(cc=s.country){const r=C540.cc[cc];return r?{term:Math.max(2,fin540(r.term,C540.termDef)),free:!!r.free}:{term:C540.termDef,free:false};}
// Первые выборы в совет страны не раньше ym (месяц года — свой у страны).
function elAfter540(cc,ym){
 const L=law540(cc),T=L.term;
 const y0=2000+Math.floor(u540('y|'+cc)*T),m=Math.floor(u540('m|'+cc)*12);
 let y=Math.floor(ym/12);
 const off=((y-y0)%T+T)%T;y-=off;
 let el=y*12+m;
 while(el<ym)el+=T*12;
 return el;
}
window.elAfter540=elAfter540;
// Ближайшие выборы, на которые ещё можно выдвинуться (или следующие).
function nextEl540(cc=s.country,ym=ym540()){
 let el=elAfter540(cc,ym);
 if(el-ym<C540.win.close)el=elAfter540(cc,el+1);
 return el;
}
// «Как вас знают в городе»: 0…cap.
function stand540(){
 const S=C540.stand;let v=0;
 try{if(typeof fame443==='function'){Z540.noFame++;try{v+=fin540(fame443(t540())?.score)*S.fame;}finally{Z540.noFame--;}}}catch(e){}
 try{if(typeof civic486==='function')v+=fin540(civic486(t540())?.total)*S.civic;}catch(e){}
 v+=Math.min(S.actCap,(s.views445?.acts||[]).filter(a=>a&&a.how!=='quiet').length*S.act);
 try{let n=0;for(const r of s.vol348?.runs||[])n+=Math.max(0,fin540(r[1])-fin540(r[0])+1);v+=Math.min(S.volCap,n*S.vol);}catch(e){}
 return Math.round(cl540(v,0,S.cap)*10)/10;
}
window.stand540=stand540;
function gap540(){
 try{
  if(typeof heroAxes383!=='function'||typeof normAll383!=='function'||typeof gap383!=='function')return 0;
  return fin540(gap383(heroAxes383(),normAll383(s.country,s.year)));
 }catch(e){return 0;}
}
function odds540(lv){
 const O=C540.odds,z=rd540(),seat=z?.seat;
 let p=O.base+stand540()*O.stand+fin540(C540.lv[lv]?.add)-Math.max(0,gap540()-O.gapFree)*O.gap;
 if(seat&&seat.cc===s.country)p+=O.seat+(fin540(seat.rep,50)-50)*O.rep;
 return Math.round(cl540(p,O.min,O.max)*1000)/1000;
}
window.odds540=odds540;
function cost540(lv){try{return Math.max(10,Math.round(fin540(c().cost)*C540.lv[lv].money/10)*10);}catch(e){return 0;}}
// Почему выдвинуться сейчас нельзя ('' — можно).
function why540(){
 if(!s||s.dead)return ' ';
 if(fin540(s.age)<C540.age)return X540.no.age;
 if(!law540().free)return X540.no.free;
 if(!citizen540())return X540.no.citizen;
 const z=rd540();
 if(z?.run)return X540.no.run;
 if(away540())return X540.no.away;
 const ym=ym540(),el=nextEl540(s.country,ym);
 if(el-ym>C540.win.open)return fill540(X540.no.early,{D:dateG540(el-C540.win.open)});
 return '';
}
window.why540=why540;
function key540(el){return '540|win|'+s.country+'|'+el;}
function runH540(){const r=rd540()?.run;return r&&r.cc===s.country?fin540(r.h):0;}
function seatH540(){const z=rd540()?.seat;return z&&z.cc===s.country?fin540(C540.seat.h):0;}
// 540 (проверка): часы — на тик, который показывает неделя (shownTick284), как 354: месяц, когда вас не будет дома, — 0.
function hours540(t){if(!live540())return 0;if(away540(t??tick540()))return 0;return runH540()+seatH540();}
window.hours540=hours540;
function startRun540(lv,ok){
 const w=why540();if(w)return false;
 const L=C540.lv[lv],S=cost540(lv),el=nextEl540();
 if(fin540(s.cash)<S){try{if(typeof toast==='function')toast(fill540(X540.no.money,{S:money540(S)}));}catch(e){}return false;}
 let made=false;
 const C=city540()||'';
 const go=()=>{
  if(made||why540())return;
  if(fin540(s.cash)<S){try{if(typeof toast==='function')toast(fill540(X540.no.money,{S:money540(S)}));}catch(e){}return;}
  if(typeof spend231==='function'&&!spend231(S,'Предвыборная кампания'))return;
  const z=st540();z.n=fin540(z.n)+1;
  z.run={el,cc:s.country,city:C,lv,h:L.h,cost:S,p:odds540(lv),ok:!!ok,t0:t540(),again:!!(z.seat&&z.seat.cc===s.country)};
  made=true;
  rec540(fill540(X540.recRun[0],{C}),fill540(X540.recRun[1],{D:dateP540(el)}));
  try{save();}catch(e){}
 };
 if(typeof gate276==='function'&&!gate276({label:fill540(X540.gate,{C}),hours:L.h,area:'plans',go,after:()=>{}}))return false;
 go();
 return made;
}
window.startRun540=startRun540;
function trim540(z){if(z&&Array.isArray(z.hist)&&z.hist.length>20)z.hist.splice(0,z.hist.length-20);}
function withdraw540(){
 const z=rd540();if(!z?.run)return;
 rec540(fill540(X540.recWithdraw[0],{C:z.run.city}),X540.recWithdraw[1]);
 z.hist.push({k:'withdraw',el:z.run.el,t:t540()});z.run=null;trim540(z);
}
function resign540(){
 const z=rd540();if(!z?.seat)return;
 rec540(fill540(X540.recResign[0],{C:z.seat.city}),X540.recResign[1]);
 z.hist.push({k:'resign',t:t540()});z.seat=null;trim540(z);
}
// Варианты «Выдвинуться» — один ключ на выборы: число на кнопке = исход, больший шанс включает меньший.
function runOpts540(){
 const w=why540(),z=rd540(),again=!!(z?.seat&&z.seat.cc===s.country),el=nextEl540(),out=[];
 for(let lv=0;lv<C540.lv.length;lv++){
  const S=cost540(lv),lab=fill540((again?X540.lvAgain:X540.lv)[lv],{S:money540(S)});
  const why=w||(fin540(s.cash)<S?fill540(X540.no.money,{S:money540(S)}):'');
  const hint=fill540(X540.lvHint[lv],{H:C540.lv[lv].h});
  if(typeof chanceOpt436==='function'){
   const o=chanceOpt436(lab,key540(el),odds540(lv),ok=>startRun540(lv,ok),{word:X540.word});
   o.hint=why||hint+' · '+o.hint;
   if(why){o.disabled=true;o.why=why;}
   out.push(o);
  }else out.push({label:lab,hint:why||hint,disabled:!!why,why:why||undefined,noTry351:true,fn:()=>startRun540(lv,h540('win|'+el)<odds540(lv))});
 }
 return out;
}
function standWord540(v=stand540()){return X540.stand[v<8?0:v<20?1:v<35?2:3];}
function gapWord540(g=gap540()){return X540.gap[g<.2?0:g<.4?1:2];}
function repWord540(r){return X540.rep[r<40?0:r<65?1:2];}
function card540(kind,title,sub,rows,opts,nMain){
 // 540 (проверка): строки карточки 273 — объекты {label,value} (topRows273 читает r.value); массивы [подпись, значение] не показывались.
 rows=(rows||[]).map(r=>Array.isArray(r)?{label:r[0],value:r[1]}:r);
 if(typeof nextCard273!=='undefined'){
  // 540 (проверка): остальные доступные варианты — внизу (foot), а не в закрытом «Подробнее» (правило 275.99):
  // «Воздержаться», «Отказать», «Не в этот раз», «Закрыть» были спрятаны.
  const on=opts.filter(o=>!o.disabled).map(o=>o.label),main=on.slice(0,nMain),foot=on.slice(nMain);
  nextCard273={kind,area:X540.tag,build:()=>({rows,need:[],more:[],main,foot,text:false,sub,mainSecondary:true,moreHint:''})};
  try{return show(title,'',opts);}finally{nextCard273=null;}
 }
 return show(title,sub+'\n'+rows.map(r=>r.label+': '+r.value).join('\n'),opts);
}
function polMenu540(){
 if(!s||s.dead)return;
 const z=rd540(),C=city540()||'',ym=ym540(),el=nextEl540(s.country,ym),rows=[];
 rows.push([X540.standRow,standWord540()]);
 rows.push([X540.gapRow,gapWord540()]);
 if(z?.run)rows.push([X540.runRow,fill540(X540.runVal,{D:dateP540(z.run.el),H:z.run.h})]);
 if(z?.seat){rows.push([X540.seatRow,fill540(X540.seatVal,{D:dateG540(z.seat.until),H:C540.seat.h})]);rows.push([X540.repRow,repWord540(fin540(z.seat.rep,50))]);}
 const opts=[];
 if(!z?.run&&law540().free)opts.push(...runOpts540());
 if(z?.run)opts.push({label:X540.withdraw,hint:X540.withdrawHint,noTry351:true,fn:()=>{withdraw540();try{save();}catch(e){}}});
 if(z?.seat)opts.push({label:X540.resign,hint:X540.resignHint,noTry351:true,fn:()=>{resign540();try{save();}catch(e){}}});
 opts.push({label:X540.close,noTry351:true,fn:()=>{}});
 const w=why540(),sub=X540.text+' '+(law540().free?fill540(X540.next,{D:dateP540(el)})+(w&&w.trim()&&!z?.run?' '+w:''):X540.no.free);
 return card540('pol540',fill540(X540.title,{C}),sub,rows,opts,2);
}
window.polMenu540=polMenu540;

// ======================= 2. Месяц =======================
function queued540(){
 if(!s)return false;
 return (s.pending||[]).some(q=>q?.type==='pol540')||(s.director277?.g?.held||[]).some(h=>(h?.q||h)?.type==='pol540');
}
function famBusy540(){
 try{
  const fam=q=>{const t=String(q?.type||'');return !!t&&typeof cfg478==='object'&&cfg478.fam instanceof RegExp&&cfg478.fam.test(t);};
  return (s.pending||[]).some(fam)||(s.director277?.g?.held||[]).some(h=>fam(h?.q||h));
 }catch(e){return false;}
}
function result540(z,T){
 const r=z.run,again=!!r.again;
 if(r.ok){
  const prev=z.seat;
  z.seat={t0:T,el0:r.el,until:r.el+law540(r.cc).term*12,cc:r.cc,city:r.city,rep:prev&&prev.cc===r.cc?fin540(prev.rep,C540.seat.rep):C540.seat.rep,n:fin540(prev?.n)+1,sc:T,y0:prev&&prev.cc===r.cc?fin540(prev.y0,T):T};
  mood540(C540.mood.win);
  rec540(fill540((again?X540.recWinAgain:X540.recWin)[0],{C:r.city}),again?X540.recWinAgain[1]:pick540(X540.recWin[1],'win|'+r.el));
 }else{
  if(again&&z.seat){z.hist.push({k:'seat',t0:z.seat.t0,t:T});z.seat=null;}
  mood540(C540.mood.lose);
  rec540(fill540((again?X540.recLoseAgain:X540.recLose)[0],{C:r.city}),again?X540.recLoseAgain[1]:pick540(X540.recLose[1],'lose|'+r.el));
 }
 z.hist.push({k:r.ok?'win':'lose',el:r.el,t:T,lv:r.lv});
 if(z.hist.length>20)z.hist.splice(0,z.hist.length-20);
 z.run=null;
}
function press540(z,T){
 const P=typeof currentPartner==='function'?currentPartner():null;if(!P||P.alive===false)return;
 let lives=false;try{lives=typeof livesWith75==='function'?!!livesWith75(P):!!P.cohabit;}catch(e){}
 if(!lives)return;
 const Pr=C540.press,h=hours540();if(!h)return;
 let wh=0;try{wh=fin540(B540.schedule23?B540.schedule23()?.work:(s.job?s.workHours:0));}catch(e){wh=0;}
 if(h+wh<Pr.hours)return;
 if(fin540(P.inner?.strain)>=Pr.stop)return;
 if(T-fin540(z.pt,-1e9)<Pr.gap)return;
 z.ps=(z.ps||[]).filter(x=>T-x[0]<12);
 const sum=z.ps.reduce((a,x)=>a+x[1],0);if(sum>=Pr.cap)return;
 z.pt=T;z.ps.push([T,Pr.step]);
 const go=()=>rel540(P,{strain:Pr.step});
 try{typeof withCause27547==='function'?withCause27547('pol540',go,null,[]):go();}catch(e){go();}
}
function invite540(z,T){
 if(why540())return false;
 const el=nextEl540(),ym=ym540();
 if(el-ym>C540.win.open||z.ask[el])return false;
 if(stand540()<C540.inv.min&&!(z.seat&&z.seat.cc===s.country))return false;
 if((s.pending||[]).length||queued540()||famBusy540())return false;
 z.ask[el]=T;
 for(const k of Object.keys(z.ask))if(+k<ym-24)delete z.ask[k];
 if(h540('inv|'+el)>=C540.inv.p*freq540())return false;
 s.pending.push({type:'pol540',k:'inv',el,t:T});
 return true;
}
function scene540(z,T){
 const S=z.seat;if(!S||S.cc!==s.country||away540())return false;
 const Sc=C540.scene,gap=Sc.gap[0]+Math.floor(h540('gap|'+fin540(S.n)+'|'+fin540(z.ns))*(Sc.gap[1]-Sc.gap[0]+1));
 if(T-fin540(S.sc,T)<gap)return false;
 if((s.pending||[]).length||queued540()||famBusy540())return false;
 S.sc=T;
 if(h540('sc|'+T)>=Sc.p*freq540())return false;
 const k=h540('k|'+T)<Sc.scandalP?'scandal':h540('k2|'+T)<.55?'vote':'ask';
 const q={type:'pol540',k,t:T};
 if(k==='vote'){const L=Object.keys(C540.votes);q.v=L[Math.floor(h540('v|'+T)*L.length)%L.length];}
 s.pending.push(q);
 return true;
}
function month540(){
 if(!live540())return;
 const T=t540(),z0=rd540();
 if(!z0&&(fin540(s.age)<C540.age))return;
 if(z0&&z0.mt===T)return;
 const z=st540();z.mt=T;
 const ym=ym540(),C=city540();
 // Переехали — кампания и место в совете остаются в прежнем городе.
 for(const k of ['run','seat']){
  const x=z[k];if(!x)continue;
  if(x.cc!==s.country||(x.city&&C&&x.city!==C)){
   if(k==='seat')rec540(fill540(X540.recMoved[0],{C:x.city}),X540.recMoved[1]);
   else if(x.city)rec540(fill540(X540.recMovedRun[0],{C:x.city}),X540.recMovedRun[1]); /* 540 (проверка): кампания при переезде — тоже запись */
   z.hist.push({k:'moved',w:k,t:T});z[k]=null;
  }
 }
 // 540 (проверка): под стражей (срок 513, приговор 94) — кандидатуру снимают, из совета выводят.
 if(jail540(T)){
  if(z.run){rec540(fill540(X540.recJailRun[0],{C:z.run.city}),X540.recJailRun[1]);z.hist.push({k:'jail',w:'run',el:z.run.el,t:T});z.run=null;}
  if(z.seat){rec540(fill540(X540.recJailSeat[0],{C:z.seat.city}),X540.recJailSeat[1]);z.hist.push({k:'jail',w:'seat',t0:z.seat.t0,t:T});z.seat=null;}
  trim540(z);
 }
 if(z.run&&ym>=z.run.el)result540(z,T);
 if(z.seat&&ym>=z.seat.until&&!z.run){
  rec540(fill540(X540.recEnd[0],{C:z.seat.city}),X540.recEnd[1]);
  z.hist.push({k:'seat',t0:z.seat.t0,t:T});z.seat=null;
 }
 trim540(z);
 press540(z,T);
 if(invite540(z,T))return;
 if(scene540(z,T))z.ns=fin540(z.ns)+1;
}
if(B540.autonomousMonth)autonomousMonth=function(...a){
 const out=B540.autonomousMonth.apply(this,a);
 try{month540();}catch(e){window.__err540=String(e&&e.stack||e);console.error(e);}
 return out;
};

// ======================= Окно =======================
function skip540(){
 s.pending.shift();try{save();}catch(e){}
 if(s.pending.length)return resolvePending();
 if(!$('#modal').open&&typeof settleChoice==='function'){window.__gateRestore277=1;try{settleChoice();}finally{window.__gateRestore277=0;}return;}
 try{render();}catch(e){}
}
function done540(q,fn){return (...x)=>{if(s.pending[0]!==q)return;s.pending.shift();try{fn(...x);}catch(e){console.error(e);}try{save();}catch(e){}};}
function support540(vec,ax){
 if(!vec||!ax)return 0;let n=0,w=0;
 for(const [a,x] of Object.entries(vec)){n+=x*fin540(ax[a]);w+=Math.abs(x);}
 return w?Math.round(n/w*1000)/1000:0;
}
function hero540(){try{return typeof heroAxes383==='function'?heroAxes383():null;}catch(e){return null;}}
function cityAx540(){try{return typeof normAll383==='function'?normAll383(s.country,s.year):null;}catch(e){return null;}}
function partnerAx540(){
 const P=typeof currentPartner==='function'?currentPartner():null;
 try{return P&&typeof personAxes383==='function'?{P,ax:personAxes383(P)}:null;}catch(e){return null;}
}
function rep540(d){const S=rd540()?.seat;if(S)S.rep=cl540(fin540(S.rep,50)+d,0,100);}
function openWin540(q){
 if(!live540())return skip540();
 const z=st540(),T=t540(),C=city540()||'';
 if(q.k==='inv'){
  if(why540()||q.el!==nextEl540())return skip540();
  const again=!!(z.seat&&z.seat.cc===s.country),opts=runOpts540();
  opts.push({label:X540.inv.no,hint:X540.inv.noHint,noTry351:true,fn:()=>{}});
  const wrap=opts.map(o=>({...o,fn:done540(q,o.fn)}));
  return card540('pol540',fill540(X540.inv.title,{C}),fill540(again?X540.inv.textAgain:X540.inv.text,{D:dateP540(q.el)}),[[X540.standRow,standWord540()],[X540.gapRow,gapWord540()]],wrap,2);
 }
 const S=z.seat;if(!S||S.cc!==s.country)return skip540();
 if(q.k==='vote'){
  const vec=C540.votes[q.v];if(!vec)return skip540();
  const V=X540.vote,topic=V.topics[q.v]||'',mine=support540(vec,hero540()),city=support540(vec,cityAx540());
  const cityPro=city>=0,X=(mine>.15?V.pro:mine<-.15?V.con:V.mid)+fill540(V.city,{W:cityPro?V.cityPro:V.cityCon});
  const title=fill540(V.title,{T:topic.charAt(0).toUpperCase()+topic.slice(1)});
  const fin=(how)=>()=>{
   const pro=how==='for',con=how==='against';
   let text=pro?V.rFor:con?V.rAgainst:V.rAbstain;
   if(how==='abstain'){rep540(C540.rep.abstain);text+=V.rCityAbs;}
   else{const withCity=pro===cityPro;rep540(withCity?C540.rep.agree:C540.rep.against);text+=withCity?V.rCity:V.rCityNo;
    const own=(mine>=0)===pro;mood540(own?C540.mood.own:C540.mood.betray);
    const pa=partnerAx540();
    if(pa&&pa.ax){const ps=support540(vec,pa.ax);if((ps>=0)!==pro&&Math.abs(ps-(pro?1:-1))>1){let lives=false;try{lives=typeof livesWith75==='function'?!!livesWith75(pa.P):!!pa.P.cohabit;}catch(e){}
     if(lives){const go=()=>rel540(pa.P,{strain:2});try{typeof withCause27547==='function'?withCause27547('views',go,null,[]):go();}catch(e){go();}text+=fill540(V.partner,{P:typeof given27536==='function'?given27536(pa.P):pa.P.name});}}}
   }
   rec540(fill540(V.rec,{T:topic}),text);
  };
  return card540('pol540',title,fill540(V.text,{T:topic,X}),[],[
   {label:V.for,hint:mine>=0?V.forHint:(cityPro?V.hintCity:''),noTry351:true,fn:done540(q,fin('for'))},
   {label:V.against,hint:mine<0?V.forHint:(!cityPro?V.hintCity:''),noTry351:true,fn:done540(q,fin('against'))},
   {label:V.abstain,noTry351:true,fn:done540(q,fin('abstain'))}
  ],2);
 }
 if(q.k==='ask'){
  const A=X540.ask,text=pick540(A.text,'ask|'+q.t);
  return card540('pol540',A.title,text,[],[
   {label:A.help,hint:A.helpHint,noTry351:true,fn:done540(q,()=>{rep540(C540.rep.help);mood540(C540.mood.help);if(s.clock)s.clock.fatigue=cl540(fin540(s.clock.fatigue)+3,0,100);rec540(A.rec,A.rHelp);})},
   {label:A.pass,hint:A.passHint,noTry351:true,fn:done540(q,()=>rec540(A.rec,A.rPass))},
   {label:A.refuse,hint:A.refuseHint,noTry351:true,fn:done540(q,()=>{rep540(C540.rep.refuse);rec540(A.rec,A.rRefuse);})}
  ],2);
 }
 if(q.k==='scandal'){
  const K=X540.scandal,text=pick540(K.text,'sc|'+q.t),p=Math.round(cl540(.25+fin540(S.rep,50)*.006,.15,.8)*100)/100;
  const ex=typeof chanceOpt436==='function'?chanceOpt436(K.explain,'540|scandal|'+q.t,p,ok=>done540(q,()=>{rep540(ok?C540.rep.cleared:C540.rep.blamed);rec540(K.rec,ok?K.rOk:K.rNo);})(),{word:K.explainWord})
   :{label:K.explain,noTry351:true,fn:done540(q,()=>{const ok=h540('scx|'+q.t)<p;rep540(ok?C540.rep.cleared:C540.rep.blamed);rec540(K.rec,ok?K.rOk:K.rNo);})};
  return card540('pol540',K.title,text,[],[ex,{label:K.silent,hint:K.silentHint,noTry351:true,fn:done540(q,()=>{rep540(C540.rep.silent);rec540(K.rec,K.rSilent);})}],2);
 }
 return skip540();
}
window.openWin540=openWin540;

// ======================= Неделя, известность, действие =======================
function tick540(){try{return typeof shownTick284==='function'?shownTick284():t540()+1;}catch(e){return t540()+1;}}
if(B540.schedule23)schedule23=function(...a){
 const q=B540.schedule23.apply(this,a);
 try{const h=q&&s?hours540():0;if(h>0){q.pol540=h;if(Number.isFinite(q.total))q.total+=h;}}catch(e){console.error(e);}
 return q;
};
if(B540.week276)week276=function(...a){
 const w=B540.week276.apply(this,a);
 try{
  const z=rd540(),h=s?hours540():0;
  if(w&&Array.isArray(w.lines)&&h>0&&z){
   const i=w.lines.findIndex(l=>l.key==='other');
   if(i>=0){const rest=fin540(w.lines[i].hours)-h;if(Math.abs(rest)<.05)w.lines.splice(i,1);else w.lines[i].hours=rest;}
   const C=(z.seat||z.run)?.city||'';
   const j=w.lines.findIndex(l=>l.kind==='commitment'&&l.key!=='work'&&l.key!=='study');
   w.lines.splice(j<0?w.lines.length:j,0,{key:'pol540',label:fill540(z.seat?X540.weekSeat:X540.weekRun,{C}),hours:h,kind:'commitment',lighten:'',area:'plans'});
  }
 }catch(e){console.error(e);}
 return w;
};
function famePart540(){
 const z=rd540();if(!z||!on540())return 0;
 const F=C540.fame;
 if(z.seat&&z.seat.cc===s.country)return Math.min(F.cap,F.seat+Math.max(0,Math.floor((t540()-fin540(z.seat.y0,t540()))/12))*F.year);
 if(z.run)return F.run;
 return 0;
}
window.famePart540=famePart540;
try{if(typeof T443==='object'&&T443&&T443.src)T443.src.pol540??=X540.fameSrc;}catch(e){}
if(B540.fame443)fame443=function(t,...a){
 const F=B540.fame443.call(this,t,...a);
 try{
  if(!Z540.noFame&&F&&typeof s!=='undefined'&&s){
   const v=famePart540();
   if(v>0&&typeof fameAdd509==='function')fameAdd509(F,'pol540',v,1);
  }
 }catch(e){console.error(e);}
 return F;
};
if(B540.actionCatalog24)actionCatalog24=function(...a){
 const list=B540.actionCatalog24.apply(this,a);
 try{
  if(on540()&&s&&!s.dead&&Array.isArray(list)&&fin540(s.age)>=18){
   const z=rd540(),w=z?.run||z?.seat?'':(law540().free?'':X540.no.free);
   list.push({id:'pol540',group:'Жизнь',label:X540.action,keywords:X540.actionKw,reason:w,fn:()=>polMenu540()});
  }
 }catch(e){console.error(e);}
 return list;
};
if(B540.transformLife274)transformLife274=function(F,O,...r){
 try{return B540.transformLife274.call(this,F,O,...r);}
 finally{try{if(F&&F!==O&&typeof F==='object')delete F.pol540;}catch(e){}}
};
// Причина напряжения партнёра 275.47 «работа в совете».
try{
 if(on540()){
  if(typeof order27547!=='undefined'&&Array.isArray(order27547)&&!order27547.includes('pol540')){const i=order27547.indexOf('work');order27547.splice(i>=0?i+1:order27547.length,0,'pol540');}
  if(typeof partnerWhy27547==='object'&&partnerWhy27547)partnerWhy27547.pol540??=X540.why;
  if(typeof cfg27584==='object'&&cfg27584?.back?.cause)cfg27584.back.cause.pol540??=-.03;
  if(typeof cfg478==='object'&&cfg478&&Array.isArray(cfg478.key)&&!cfg478.key.includes('pol540'))cfg478.key.push('pol540');
 }
}catch(e){console.error(e);}

// ======================= 3. Кухня по вере 277m =======================
function faithOf540(who){
 if(!who)return null;
 const O=DI540.origins;
 for(const o of who.origins||[])for(const g of Object.keys(O))if(O[g].includes(o))return g;
 return null;
}
function faithAx540(who){
 try{
  if(who===s)return typeof heroAxes383==='function'?fin540(heroAxes383()?.faith):0;
  return typeof personAxes383==='function'?fin540(personAxes383(who)?.faith):0;
 }catch(e){return 0;}
}
function lent540(){
 try{
  if(typeof easter178!=='function')return false;
  const E=easter178(s.year);if(!E)return false;
  const e=new Date(E),st=new Date(e.getTime()-46*864e5),m=fin540(s.clock?.month);
  return m>=st.getUTCMonth()&&m<=e.getUTCMonth();
 }catch(e){return false;}
}
// Что человек не ест по вере: список ключей правил diet540.rules.
function banned540(who){
 if(!who)return [];
 const g=faithOf540(who);if(!g)return [];
 const G=DI540.groups[g],f=faithAx540(who);if(!G||f<DI540.faith.on)return [];
 const out=[...G.rules];
 if(f>=DI540.faith.strict){out.push(...(G.strict||[]));if(G.lent&&lent540())out.push(...G.lent);}
 return [...new Set(out)];
}
window.banned540=banned540;
function dishBad540(r,key,bans){
 const txt=String(r[1]||'')+' '+String(r[2]||''),R=DI540.rules;
 for(const b of bans){
  if(b==='sausage'&&DI540.halal.includes(key))continue;
  // 540 (проверка): «к пиву», «к вину» — что подают рядом, а не что в блюде.
  const x=b==='alcohol'?txt.replace(/(^|[^а-яё])к (пиву|вину)(?![а-яё])/gi,'$1'):txt;
  if(R[b]&&R[b].test(x))return true;
 }
 return false;
}
window.dishBad540=dishBad540;
// На время вызова — кухни без запретного (индекс блюд заводится до подмены: хранимые id находятся всегда).
function withDiet540(who,fn){
 if(!live540()||Z540.swap)return fn();
 const bans=[...new Set(who.flatMap(w=>banned540(w)))];
 if(!bans.length)return fn();
 const D=typeof data277m==='function'?data277m():null;if(!D||!D.cuisines)return fn();
 try{if(typeof dishById277m==='function')dishById277m('__540');}catch(e){}
 const orig=D.cuisines,cut={};
 for(const [k,c] of Object.entries(orig)){const rows=(c[2]||[]).filter(r=>!dishBad540(r,k,bans));cut[k]=rows.length===(c[2]||[]).length?c:[c[0],c[1],rows,...c.slice(3)];}
 Z540.swap++;D.cuisines=cut;
 try{return fn();}finally{D.cuisines=orig;Z540.swap--;}
}
window.withDiet540=withDiet540;
if(B540.dishesFor277m)dishesFor277m=function(p,...a){
 try{if(live540())return withDiet540([s,p].filter(Boolean),()=>B540.dishesFor277m.call(this,p,...a));}catch(e){console.error(e);}
 return B540.dishesFor277m.call(this,p,...a);
};
if(B540.dish527){
 dish527=function(...a){
  try{if(live540())return withDiet540([s],()=>B540.dish527.apply(this,a));}catch(e){console.error(e);}
  return B540.dish527.apply(this,a);
 };
 window.dish527=dish527;
}
