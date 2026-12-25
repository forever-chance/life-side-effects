'use strict';
// Сборка 494 «Госэкзамен как судьба» (числа и тексты — exam494-data.js, окно очереди — exam494-win.js).
// Страны — Корея, Китай, Япония, Индия (cfg494.cc): один экзамен решает поступление и путь.
//
// 1. Последний год перед школьным экзаменом (выпускные 320: месяц — student320Exam, балл — s.school.final320).
//    За cfg494.phase месяцев до экзамена (examAt494 — тик, когда examMonth320 его проведёт) — давление: усталость
//    каждый месяц, иногда настроение ниже. Платный курс подготовки (хагвон, коучинг, юку) — окно examMenu494
//    («Найти действие» → «Экзамен через год»): цена = c().cost × fee × месяцев до экзамена, списание сразу
//    payExpense23 (герою до 18 лет платят родители — их деньги и прогноз дальше идут от того, что осталось),
//    часы — через gate276 и строка недели 276 «Подготовка к экзамену». Сцены родителей и сверстников — окно
//    'exam494' (k 'sc') через шлюз; ждут семейных окон, семейные окна (cfg478.fam) ждут их.
// 2. День экзамена — прежний examMonth320 и его запись; обёртка examScore320 добавляет к баллу курс (до +bonus, по
//    доле пройденных месяцев), обещания из сцен и год пересдачи. Обёртка examMonth320 дописывает к записи, как это
//    ощущается.
// 3. Провал (балл ниже pass страны) — настроение ниже сразу и окно k 'fail': «Готовиться ещё год и пересдать»
//    (часы через gate276, по желанию — курсы для пересдающих, оплата сразу), «Поступать с тем, что есть» или «другой
//    путь». Пересдача — через год в тот же месяц: новый final320 (его читают поступление 320, проходной балл 456 и
//    «Год подготовки» 299), запись; не больше cfg494.re.max раз.
// 4. Экзамен на госслужбу во взрослой жизни (s.exam494.cv): подготовка годами (часы в неделю через gate276, курсы
//    на год — оплата сразу), раз в год в месяц страны — окно k 'civ' «Сдавать · пройдёте — N%» (chanceOpt436, число
//    на кнопке = исход; шанс растёт с годами подготовки). Сдали — допуск 'civil:страна' и предложение места
//    «Специалист госслужбы» в «Ожидают ответа». Прежний путь допуска 295 к госслужбе в этих странах ведёт сюда.
// s пишут только ход месяца и кнопки; отрисовка не пишет; Math.random игры не тратится (h2752, chanceOpt436; rel — под
// calm282); верхних let/var нет. Продолжение 274 снимает s.exam494. Под navigator.webdriver — только с
// window.__exam494On (без флага s побайтово как без файлов).
const B494={};
for(const k of ['autonomousMonth','examScore320','examMonth320','schedule23','week276','licenseMenu295','license295',
 'actionCatalog24','transformLife274','start','items27576','prepWhy299'])
 if(typeof window[k]==='function')B494[k]=window[k];
const C494=cfg494,X494=T494;
// Семейные окна других сборок (cfg478.fam) ждут окна 494.
try{if(typeof cfg478==='object'&&cfg478.fam instanceof RegExp&&!/exam494/.test(cfg478.fam.source))cfg478.fam=new RegExp(cfg478.fam.source.replace(/\)\$$/,'|exam494)$'));}catch(e){}

function on494(){try{return !(typeof navigator!=='undefined'&&navigator.webdriver)||!!window.__exam494On;}catch(e){return true;}}
function live494(){return typeof s!=='undefined'&&!!s&&!s.dead&&!!s.clock&&on494();}
function t494(){return s?.clock?.ticks??0;}
function h494(k){return typeof h2752==='function'?h2752('494|'+k):.5;}
function fin494(v,d=0){v=Number(v);return Number.isFinite(v)?v:d;}
function cl494(v,a,b){return Math.max(a,Math.min(b,v));}
function money494(v){return typeof money==='function'?money(v):String(Math.round(v));}
function fill494(t,o={}){
 const f=s?.gender==='f';
 return String(t||'').replace(/\[([^\]|]*)\|([^\]]*)\]/g,(m,a,b)=>f?b:a).replace(/\{([A-Z])\}/g,(m,k)=>o[k]!=null?String(o[k]):m);
}
function cost494(){try{return fin494(c().cost);}catch(e){return 0;}}
function z494(){return s?.exam494||null;}
function zw494(){return s.exam494??={v:494};}
function rec494(title,text,tag='Учёба'){
 const head=s.log?.[0],on=typeof ctx277!=='undefined'&&Array.isArray(ctx277);
 if(on)ctx277.push('exam494');
 try{log(title,text,tag,false);}catch(e){console.error(e);}
 finally{if(on){const i=ctx277.lastIndexOf('exam494');if(i>=0)ctx277.splice(i,1);}}
 return !!s.log?.length&&s.log[0]!==head;
}
function mood494(d){s.mood=cl494(fin494(s.mood,50)+d,0,100);}
function fat494(d){if(s.clock)s.clock.fatigue=cl494(fin494(s.clock.fatigue)+d,0,100);}
function freq494(){try{return typeof freq277==='function'?fin494(freq277('exam494'),1):1;}catch(e){return 1;}}
function yrs494(m){const y=Math.floor(fin494(m)/12);return X494.years[y]||(typeof years==='function'?years(y):y+' лет');}
function yrsG494(m){const y=Math.floor(fin494(m)/12);return X494.yearsGen[y]||(typeof years==='function'?years(y):y+' лет');}
function when494(t){try{return typeof when278==='function'?when278(t):'';}catch(e){return '';}}
function cal494(t){try{return typeof cal278==='function'?cal278(t):{month:(s.clock.month+t-t494()+120)%12,year:s.year};}catch(e){return {month:0,year:s.year};}}
function inMonth494(){try{return typeof phaseNow278==='function'&&phaseNow278()>0;}catch(e){return false;}}
function row494(cc){try{return typeof examRow320==='function'?examRow320(cc):(student320Exam[cc]||student320Exam.default);}catch(e){return ['экзамен',5];}}
function bm494(){return Number.isInteger(s.birthMonth)?s.birthMonth:0;}
function name494(cc){return X494.cc[cc]||X494.cc.kr;}
function pct494(p){return typeof pct436==='function'?pct436(p,{fine:true}):Math.round(p*100)+'%';}
// 494 по проверке: взрослый платит сам — хватает ли на счёте (expenseParts23 у взрослого не смотрит на деньги).
function canPay494(v){try{return fin494(s.age)>=18?fin494(s.cash)+1e-6>=v:!!(typeof expenseParts23==='function'&&expenseParts23(v));}catch(e){return false;}}
// Где герой: служба, стража, лечение 281, языковая программа — подготовка не идёт, часов нет, экзамен ждёт.
const away494Why=['service','jail','hospital','lang'];
function away494(t=t494()){try{const A=typeof heroAway416==='function'?heroAway416(t):null;return A&&away494Why.includes(A.why)?A:null;}catch(e){return null;}}
function fx494(a,b){try{if(!a||a===b)return 1;const r=typeof fxRate86==='function'?fxRate86(a,b):1;return Number.isFinite(r)&&r>0?r:1;}catch(e){return 1;}}
// Предоплата (как 27573): курс, который ещё не начался (бросили в тот же месяц, что оплатили), — оплату вернут тем,
// кто платил (по журналу семьи payExpense23), запись журнала уходит; начался — не вернут.
function led494(key){const L=s?.family17?.ledger;return key&&Array.isArray(L)?L.find(e=>e&&e.key==='expense23:'+key)||null:null;}
function backInfo494(key){
 const e=led494(key);if(!e||!Array.isArray(e.parts))return null;
 const cc=e.country||s.country,sum=e.parts.reduce((n,a)=>n+fin494(a.amount)*fx494(cc,s.country),0);
 return sum>0?{e,parts:e.parts,cc,sum}:null;
}
function backWho494(I){try{return typeof backTo27573==='function'?backTo27573(I):'';}catch(e){return '';}}
function refund494(I){
 if(!I)return '';
 if(typeof refund27573==='function')refund27573(I);
 else for(const a of I.parts){const amt=fin494(a.amount);const p=a.payer!=='player'&&typeof living==='function'?living(a.payer):null;if(p)p.privateCash=fin494(p.privateCash)+amt*fx494(I.cc,p.country);else s.cash=fin494(s.cash)+amt*fx494(I.cc,s.country);}
 const f=s.family17;if(f&&Array.isArray(f.ledger))f.ledger=f.ledger.filter(x=>x!==I.e);
 const T=typeof prepaid27573T==='object'?prepaid27573T:null;
 return fill494(T?.logBack||' Оплату — {M} — вернули{W}.',{M:money494(I.sum),W:backWho494(I)});
}

// ---------- 1. Последний год перед экзаменом ----------
function schoolCc494(){const cc=s?.school?.country||s?.country;return C494.cc[cc]?cc:null;}
// Тик, в который examMonth320 проведёт экзамен: месяц страны и возраст 17 (день рождения в этом месяце уже прошёл).
function examAt494(){
 if(!s||typeof heroSchool320!=='function'||!heroSchool320()||s.school.final320)return null;
 const cc=schoolCc494();if(!cc)return null;
 const M=row494(cc)[1],A=fin494(student320Cfg?.exam?.age,17),T=t494(),k0=inMonth494()?0:1,bm=bm494();
 let age=fin494(s.age);
 for(let k=k0;k<=48;k++){
  const m=cal494(T+k).month;
  if(m===bm)age++;
  if(m===M&&age===A)return T+k;
  if(age>A)return null;
 }
 return null;
}
function phase494(){const e=examAt494();return e!=null&&e-t494()<=C494.phase?e:null;}
function cramOn494(T=t494()){const c=z494()?.cram;return !!c&&T>=c.from&&T<=c.until&&!s.school?.final320;}
function cramQuote494(){
 const cc=schoolCc494(),e=examAt494();if(!cc||e==null)return null;
 const C=C494.cc[cc].cram,months=Math.max(1,e-t494());
 const v=Math.round(cost494()*C.fee*months);
 let ok=false;try{ok=fin494(s.age)>=18?s.cash>=v:!!(typeof expenseParts23==='function'&&expenseParts23(v));}catch(e){ok=false;}
 return {cc,C,months,v,e,ok};
}
function cramWhy494(q){
 if(!q)return '';
 if(z494()?.cram&&z494().cram.until>=t494())return X494.menu.done;
 if(!q.ok)return fill494(X494.menu.noMoney,{C:name494(q.cc).cram});
 return '';
}
function buyCram494(){
 const q=cramQuote494();if(!q)return false;
 const why=cramWhy494(q);if(why){if(typeof toast==='function')toast(why+'.');return false;}
 const N=name494(q.cc);
 const go=()=>{
  const r=cramQuote494();if(!r||cramWhy494(r))return;
  const key='exam494:cram:'+t494();
  if(typeof payExpense23!=='function'||!payExpense23(r.v,cap494(N.cram),key))return toast&&toast(fill494(X494.menu.noMoney,{C:N.cram})+'.');
  zw494().cram={cc:r.cc,from:t494(),until:r.e,paid:r.v,t:t494(),key};
  rec494(fill494(X494.menu.recCram,{C:cap494(N.cram)}),fill494(X494.menu.recCramText,{H:r.C.hours,X:money494(r.v)}));
 };
 if(typeof gate276==='function'&&!gate276({label:X494.menu.week,hours:q.C.hours,area:'study',go,back:examMenu494}))return false;
 go();save();render();return true;
}
function cap494(x){x=String(x||'');return x.charAt(0).toUpperCase()+x.slice(1);}
// Бросить курс: часы освобождаются, прибавка к баллу — за пройденные месяцы (until — прошлый месяц); не начался — возврат.
function cramQuit494(){
 const c=z494()?.cram;if(!c||!cramOn494())return null;
 return {c,back:t494()===c.from?backInfo494(c.key||'exam494:cram:'+c.from):null};
}
function quitCram494(){
 const I=cramQuit494();if(!I)return false;
 let add='';
 if(I.back){add=refund494(I.back);delete s.exam494.cram;}
 else{I.c.until=t494()-1;I.c.quit=t494();}
 rec494(X494.menu.recQuit,X494.menu.recQuitText+add);
 save();render();return true;
}
function examMenu494(){
 const e=examAt494(),cc=schoolCc494();if(e==null||!cc)return;
 const N=name494(cc),q=cramQuote494(),why=cramWhy494(q),C=C494.cc[cc].cram;
 const left=e-t494(),M=typeof years==='function'&&left>=12?years(Math.floor(left/12)):left+' мес.';
 const z=z494(),opts=[];
 if(z?.cram&&z.cram.until>=t494()){
  opts.push({label:fill494(X494.menu.cramOn,{C:cap494(N.cram),D:typeof sinceMonth273==='function'?sinceMonth273(z.cram.from):''}),disabled:true,why:X494.menu.done,fn:()=>{}});
  const I=cramQuit494();
  if(I)opts.push({label:X494.menu.quit,hint:I.back?fill494(X494.menu.quitHintBack,{M:money494(I.back.sum),W:backWho494(I.back)}):X494.menu.quitHint,noTry351:true,fn:quitCram494});
 }
 else opts.push({label:fill494(X494.menu.cram,{C:cap494(N.cram),X:q?money494(q.v):''}),hint:fill494(X494.menu.cramHint,{H:C.hours,M:q?q.months+' мес.':'',B:C.bonus}),disabled:!!why,why,fn:buyCram494});
 if(typeof schoolHub320==='function')opts.push({label:X494.menu.prep,fn:schoolHub320});
 opts.push({label:X494.menu.back,fn:()=>{}});
 show(fill494(X494.menu.title,{E:cap494(N.exam)}),fill494(X494.menu.text,{M}),opts);
}

// Часы недели: курс, год пересдачи, подготовка к госслужбе.
// 494 по проверке: часы складываются (курс, пересдача и госслужба могут идти вместе); пересдача и госслужба — не на
// службе, не под стражей, не в больнице и не на языковой программе (подготовка там не идёт, как и месяцы госслужбы).
function hours494(){
 if(!on494()||!s)return {h:0};
 const z=z494();if(!z)return {h:0};
 const T=t494(),parts=[];
 if(cramOn494(T))parts.push({k:'cram',h:C494.cc[z.cram.cc].cram.hours,label:X494.menu.week,area:'study',lighten:X494.menu.lighten});
 const re=z.re?.st==='on',cv=z.cv?.st==='prep'&&z.cv.cc===s.country&&!!C494.cc[z.cv.cc];
 if((re||cv)&&!away494(T)){
  if(re)parts.push({k:'re',h:C494.re.hours,label:X494.menu.week,area:'study',lighten:X494.fail.reLighten});
  if(cv)parts.push({k:'civ',h:C494.cc[z.cv.cc].civ.hours,label:X494.civ.week,area:'plans',lighten:X494.civ.lighten});
 }
 if(!parts.length)return {h:0};
 return {h:parts.reduce((n,p)=>n+p.h,0),label:parts[0].label,area:parts[0].area,lighten:parts[0].lighten,parts};
}
if(B494.schedule23)schedule23=function(...a){
 const q=B494.schedule23.apply(this,a);
 try{const H=q?hours494():null;if(H&&H.h>0){q.exam494=H.h;if(Number.isFinite(q.total))q.total+=H.h;}}catch(e){console.error(e);}
 return q;
};
if(B494.week276)week276=function(...a){
 const w=B494.week276.apply(this,a);
 try{
  const H=hours494();
  if(w&&Array.isArray(w.lines)&&H.h>0&&!w.lines.some(l=>l.key==='exam494')){
   const i=w.lines.findIndex(l=>l.key==='other');
   if(i>=0){const rest=fin494(w.lines[i].hours)-H.h;if(Math.abs(rest)<.05)w.lines.splice(i,1);else w.lines[i].hours=rest;}
   const j=w.lines.findIndex(l=>l.kind==='commitment'&&l.key!=='work'&&l.key!=='study');
   w.lines.splice(j<0?w.lines.length:j,0,{key:'exam494',label:H.label,hours:H.h,kind:'commitment',lighten:H.lighten||'',area:H.area||'plans'});
  }
 }catch(e){console.error(e);}
 return w;
};

// ---------- 2. День экзамена ----------
function bonus494(cc){
 const z=z494();if(!z)return 0;
 const T=t494();let b=0;
 const reOn=z.re?.st==='on'&&z.re.cc===cc;
 if(z.cram&&z.cram.cc===cc&&!fin494(z.reN)){ /* 494 по проверке: курс — к первому экзамену, и брошенный — за пройденные месяцы */
  const C=C494.cc[cc].cram,m=Math.max(0,Math.min(T,z.cram.until)-z.cram.from+1);
  b+=C.bonus*Math.min(1,m/C.full);
 }
 if(!reOn&&!z.reN)b+=Math.min(3,fin494(z.bonus));
 if(reOn)b+=C494.re.bonus+(z.re.course?C494.re.course:0);
 return Math.round(b*10)/10;
}
if(B494.examScore320)examScore320=function(p,hero,...r){
 const out=B494.examScore320.call(this,p,hero,...r);
 try{
  if(!hero||!out||!on494()||!z494())return out;
  const cc=s.school?.country||s.country;if(!C494.cc[cc])return out;
  const b=bonus494(cc);if(!(b>0))return out;
  out.score=Math.round(cl494(fin494(out.score)+b,0,100));
  if(out.s&&typeof out.s==='object')for(const k of Object.keys(out.s))out.s[k]=Math.round(cl494(fin494(out.s[k])+b,0,100));
  out.b494=b;
 }catch(e){console.error(e);}
 return out;
};
function waits494(){
 const re=/^exam494$/;
 return (s?.pending||[]).some(q=>re.test(String(q?.type||'')))||(s?.director277?.g?.held||[]).some(h=>re.test(String(h?.q?.type||'')));
}
const famRe494=/(289|291|298|300|303|307|311|324|338|339|363|410|445|446|447|452)$|^(kid|move)2781$|^(ask|board)342$/;
function famWaits494(){return (s?.pending||[]).some(q=>famRe494.test(String(q?.type||'')))||(s?.director277?.g?.held||[]).some(h=>famRe494.test(String(h?.q?.type||'')));}
// 494 по проверке: окно «После экзамена» не теряется из-за сцены последнего года, которая ещё ждёт в очереди или у
// шлюза (устаревшая сцена при показе снимается сама); второе такое же окно — нет.
// Поле node — чтобы шлюз 277b различал окна 494 (same277 сравнивает node, а не k): иначе любое окно 494 в очереди
// снимало бы отложенное у шлюза как «то же событие».
function push494(q){
 const same=x=>!!x&&x.type==='exam494'&&(q.k!=='fail'||x.k==='fail');
 if((s?.pending||[]).some(same)||(s?.director277?.g?.held||[]).some(h=>same(h?.q)))return false;
 q.node=q.node||[q.k,q.sc??q.n??q.y??'',fin494(q.t)].join('|');
 s.pending.push(q);return true;
}
function addTo494(head,text){
 const e=s.log?.[0];if(!e||e===head||!text)return;
 e.text=String(e.text||'').trim()+' '+text;
}
function afterExam494(f,head){
 const z=zw494(),cc=f.cc,P=C494.cc[cc].pass;
 z.res=f.t;
 if(f.score<P){
  mood494(-C494.fail.mood);
  addTo494(head,X494.fail.mood);
  push494({type:'exam494',k:'fail',t:t494(),n:1,cc});
 }else{
  mood494(2);
  addTo494(head,X494.fail.passText);
 }
}
// Пересдача — в месяц экзамена через год.
function retake494(){
 const z=z494(),R=z?.re;if(!R||R.st!=='on'||!s.school)return;
 if(t494()<R.at||s.clock.month!==row494(R.cc)[1])return;
 // 494 по проверке: на службе 333, под стражей, в больнице, на языковой программе — пересдача на год позже.
 const A=away494();
 if(A){R.at=nextExam494(R.cc);R.post=fin494(R.post)+1;rec494(X494.fail.recPost,fill494(X494.fail.recPostText,{W:A.text||'не дома',D:when494(R.at)}));return;}
 const old=s.school.final320,r=examScore320(s,true);
 s.school.final320={score:r.score,s:r.s,t:t494(),cc:R.cc,y:s.year,re494:R.n,prev:old?.score??null};
 R.st='done';z.res=t494();
 const N=name494(R.cc),y=fin494(old?.score),L=X494.fail.lines;
 rec494(fill494(X494.fail.recRetake,{E:cap494(N.exam)}),fill494(X494.fail.recRetakeText,{E:cap494(N.exam),X:r.score,Y:old?Math.round(y):'—',L:r.score>y+2?L.up:r.score<y-2?L.down:L.same}));
 if(r.score<C494.cc[R.cc].pass){mood494(-C494.fail.again);push494({type:'exam494',k:'fail',t:t494(),n:R.n+1,cc:R.cc});}
 else mood494(3);
}
if(B494.examMonth320)examMonth320=function(...a){
 const before=s?.school?.final320,head=s?.log?.[0];
 const out=B494.examMonth320.apply(this,a);
 try{
  if(live494()&&z494()){
   const f=s.school?.final320;
   if(f&&f!==before&&C494.cc[f.cc])afterExam494(f,head);
   else retake494();
  }
 }catch(e){window.__err494=String(e&&e.stack||e);console.error(e);}
 return out;
};
function nextExam494(cc){const M=row494(cc)[1],T=t494();for(let k=1;k<=13;k++)if(cal494(T+k).month===M)return T+k;return T+12;}
// 494 по проверке: «Год подготовки» 299 — та же пересдача; вместе с годом 494 не идёт (бонусы не складываются).
function prepBusy494(){
 try{const x=s?.path16,pr=x?.prep299;
  return (s?.clock?.tasks||[]).some(t=>t&&t.kind==='prep299'&&!['cancelled','completed'].includes(t.state))||!!(pr&&t494()<fin494(pr.until));}catch(e){return false;}
}
if(B494.prepWhy299)prepWhy299=function(p,...r){
 const w=B494.prepWhy299.call(this,p,...r);
 try{if(w===''&&on494()&&s&&z494()?.re?.st==='on')return X494.fail.prepBusy;}catch(e){}
 return w;
};
// Подготовку к пересдаче можно бросить (меню, «Обязательства»): пересдачи не будет; не начавшийся год — оплату курсов
// вернут, и попытка не считается.
function reQuit494(){
 const R=z494()?.re;if(!R||R.st!=='on')return null;
 const fresh=t494()===R.t0;
 return {R,fresh,back:fresh&&R.key?backInfo494(R.key):null};
}
function quitRe494(){
 const I=reQuit494();if(!I)return false;
 const z=s.exam494,R=I.R;
 R.st='quit';R.tq=t494();
 let add='';
 if(I.fresh){z.reN=Math.max(0,fin494(z.reN)-1);if(I.back)add=refund494(I.back);}
 rec494(X494.fail.recReQuit,X494.fail.recReQuitText+add);
 save();render();return true;
}
function reMenu494(){
 const I=reQuit494();if(!I)return;
 const R=I.R,N=name494(R.cc);
 const opts=[{label:X494.fail.reQuit,hint:I.back?fill494(X494.menu.quitHintBack,{M:money494(I.back.sum),W:backWho494(I.back)}):X494.fail.reQuitHint,noTry351:true,fn:quitRe494},
  {label:X494.menu.back,fn:()=>{}}];
 show(X494.fail.reFind,fill494(X494.fail.reMenuText,{E:cap494(N.exam),D:when494(R.at),H:C494.re.hours}),opts);
}

// ---------- 4. Экзамен на госслужбу ----------
function civCc494(){const cc=s?.country;return C494.cc[cc]?cc:null;}
function civDip494(cc){
 try{const p=typeof profession16==='function'?profession16('civil'):null;if(!p||typeof route295!=='function')return false;const R=route295(p,cc);return !!(R&&R.ok);}catch(e){return false;}
}
function civP494(cc){
 const C=C494.cc[cc].civ,cv=z494()?.cv;
 const yrs=cv&&cv.cc===cc?fin494(cv.m)/12:0;
 let p=Math.min(C.cap,C.base+C.step*yrs);
 if(cv&&cv.cc===cc&&fin494(cv.course,-1)>=t494())p+=C.course;
 return Math.round(cl494(p,.001,.9)*1000)/1000;
}
// 494 по проверке: допуск к госслужбе уже есть (прежний путь 295) — второй раз не сдают; прежняя заявка на допуск
// ещё идёт — окно 295 показывает её; экзамен сдают на языке страны (тот же порог, что у места потом); диплом другой
// страны сначала признают (310) — иначе место, которое дадут по экзамену, не взять.
function hasLic494(cc){return !!s?.path16?.licenses?.includes('civil:'+cc);}
function liveLic494(cc){return (s?.clock?.tasks||[]).some(t=>t&&t.kind==='pathLicense'&&t.profession==='civil'&&t.country===cc&&!['completed','cancelled'].includes(t.state));}
function civLang494(cc){
 try{const p=typeof profession16==='function'?profession16('civil'):null,l=(typeof country16!=='undefined'&&country16[cc]||[])[0];
  if(!p||!l||typeof level16!=='function'||level16(l)>=p.language)return '';
  const nm=String((typeof lang16!=='undefined'&&lang16[l])||l);
  return fill494(X494.civ.noLang,{L:nm.charAt(0).toLowerCase()+nm.slice(1)+(typeof cefr16!=='undefined'&&cefr16[p.language]?' '+cefr16[p.language]:'')});}catch(e){return '';}
}
function civRecog494(cc){try{const p=typeof profession16==='function'?profession16('civil'):null;return p&&typeof dipNeed310==='function'&&dipNeed310(p,cc)?X494.civ.noRecog:'';}catch(e){return '';}}
function civWhy494(cc){
 const C=C494.cc[cc].civ,cv=z494()?.cv,a=fin494(s.age);
 if(cv&&cv.cc===cc&&cv.st==='done')return X494.civ.passed;
 if(hasLic494(cc))return X494.civ.hasLic;
 if(a<C.age[0]||a>C.age[1])return fill494(X494.civ.noAge,{A:C.age[0],B:C.age[1]});
 if(C.tries&&cv&&cv.cc===cc&&fin494(cv.n)>=C.tries)return X494.civ.noTries;
 if(!civDip494(cc))return X494.civ.noDip;
 return civLang494(cc)||civRecog494(cc);
}
function civRedirect494(id,cc){return id==='civil'&&on494()&&!!s&&cc===s.country&&!!C494.cc[cc]&&!hasLic494(cc)&&!liveLic494(cc);}
function startCiv494(){
 const cc=civCc494();if(!cc)return false;
 const C=C494.cc[cc].civ,a=fin494(s.age);
 if(a<18||a>C.age[1]){toast&&toast(fill494(X494.civ.noAge,{A:C.age[0],B:C.age[1]})+'.');return false;}
 const go=()=>{
  const z=zw494(),old=z.cv&&z.cv.cc===cc?z.cv:null;
  z.cv={cc,t0:t494(),m:fin494(old?.m),n:fin494(old?.n),st:'prep',course:fin494(old?.course,-1),lastY:old?.lastY??null};
  rec494(X494.civ.recStart,fill494(X494.civ.recStartText,{H:C.hours}),'Работа');
 };
 if(typeof gate276==='function'&&!gate276({label:X494.civ.week,hours:C.hours,area:'plans',go,back:civMenu494}))return false;
 go();save();render();return true;
}
function civCourseQuote494(cc){
 const C=C494.cc[cc].civ,v=Math.round(cost494()*C.fee);
 return {v,ok:canPay494(v),C};
}
function buyCivCourse494(){
 const cc=civCc494(),cv=z494()?.cv;if(!cc||!cv||cv.st!=='prep'||cv.cc!==cc)return false;
 const q=civCourseQuote494(cc);
 if(fin494(cv.course,-1)>=t494()||!q.ok)return false;
 const key='exam494:civc:'+t494();
 if(typeof payExpense23!=='function'||!payExpense23(q.v,X494.civ.recCourse,key)){toast&&toast(fill494(X494.menu.noMoney,{C:X494.civ.recCourse.toLowerCase()})+'.');return false;}
 cv.course=t494()+12;cv.ck=key;cv.cq=t494();
 rec494(X494.civ.recCourse,fill494(X494.civ.recCourseText,{X:money494(q.v)}),'Работа');
 save();render();return true;
}
function quitCiv494(){
 const cv=z494()?.cv;if(!cv||cv.st!=='prep')return false;
 cv.st='quit';cv.tq=t494();
 // Курсы, оплаченные в этом же месяце, ещё не начались — оплату вернут (как 27573).
 let add='';if(cv.ck&&cv.cq===t494()){const I=backInfo494(cv.ck);if(I){add=refund494(I);cv.course=-1;}}
 rec494(X494.civ.recQuit,fill494(X494.civ.recQuitText,{N:yrsG494(cv.m)})+add,'Работа');
 save();render();return true;
}
function civMenu494(){
 const cc=civCc494();if(!cc)return;
 const C=C494.cc[cc].civ,N=name494(cc),cv=z494()?.cv,mine=cv&&cv.cc===cc?cv:null;
 const p=civP494(cc),why=civWhy494(cc),opts=[];
 const mon=typeof monthIn273!=='undefined'&&typeof months!=='undefined'?monthIn273[months[C.month]]||String(months[C.month]).toLowerCase():'';
 const st=mine&&mine.st==='prep'?fill494(X494.civ.prepNow,{N:yrs494(mine.m),P:pct494(p)}):fill494(X494.civ.prepNot,{P:pct494(p)});
 if(!mine||mine.st!=='prep'){
  const no=mine?.st==='done'?X494.civ.passed:hasLic494(cc)?X494.civ.hasLic:(fin494(s.age)<18||fin494(s.age)>C.age[1])?fill494(X494.civ.noAge,{A:C.age[0],B:C.age[1]}):(C.tries&&mine&&fin494(mine.n)>=C.tries)?X494.civ.noTries:'';
  opts.push({label:fill494(X494.civ.start,{H:C.hours}),hint:fill494(X494.civ.startHint,{M:mon}),disabled:!!no,why:no,fn:startCiv494});
 }else{
  const q=civCourseQuote494(cc),on=fin494(mine.course,-1)>=t494();
  opts.push({label:on?fill494(X494.civ.courseOn,{D:typeof untilMonth273==='function'?untilMonth273(mine.course):''}):fill494(X494.civ.course,{X:money494(q.v)}),hint:fill494(X494.civ.courseHint,{B:Math.round(C.course*1000)/10,P:pct494(Math.min(.9,p+(on?0:C.course)))}),disabled:on||!q.ok,why:on?'':q.ok?'':fill494(X494.menu.noMoney,{C:'курсы'}),fn:buyCivCourse494});
  opts.push({label:X494.civ.quit,fn:quitCiv494});
 }
 opts.push({label:X494.civ.back,fn:()=>{}});
 show(cap494(N.civ),fill494(X494.civ.text,{X:st+(why&&why!==X494.civ.passed?' '+why+'.':'')}),opts);
}
// Прежний путь допуска 295 к госслужбе в этих странах — сюда.
if(B494.licenseMenu295)licenseMenu295=function(id,cc,...r){
 if(civRedirect494(id,cc))return civMenu494();
 return B494.licenseMenu295.call(this,id,cc,...r);
};
if(B494.license295)license295=function(id,cc,...r){
 if(civRedirect494(id,cc)){civMenu494();return false;}
 return B494.license295.call(this,id,cc,...r);
};
function civOffer494(cc){
 const P=typeof profession16==='function'?profession16('civil'):null;if(!P||typeof path16!=='function')return null;
 const x=path16(),city=typeof residenceCity==='function'?residenceCity():'',T=t494();
 if(!x.licenses.includes('civil:'+cc))x.licenses.push('civil:'+cc);
 let w=0;try{w=fin494(vacancyWage97(cc,city));}catch(e){w=0;}
 if(!(w>0))w=fin494(countries[cc]?.wage); /* 494 по проверке: зарплата вакансии — в год, как vacancyWage97 */
 const salary=Math.max(1,Math.round(w*fin494(P.salary,1)*C494.civPay));
 const v={id:'vac-exam494-'+T,profession:'civil',title:name494(cc).vac,employer:X494.civ.employer,country:cc,city,area:s.housing?.area,
  format:'near',language:(typeof country16!=='undefined'&&country16[cc]||[])[0],allowedCountries:[cc],salary,salaryFull28:salary,fraction28:1,
  hours28:40,fullHours28:40,source:X494.civ.source,contract45:'permanent',experience45:0,exam494:1,
  minSkill23:0}; /* 494 по проверке: сданный экзамен и есть подготовка — место не требует навыка направления */
 x.jobApplications.push({id:'exam494-'+T,vacancy:v,status:'offered',expires:T+3,exam494:1});
 return v;
}

// ---------- Ход месяца ----------
function scene494(T){
 const z=zw494();z.ph??={seen:[],n:0,last:-99};
 const S=C494.scene;
 if(z.ph.n>=S.max||T-fin494(z.ph.last,-99)<S.gap)return;
 if((s.pending||[]).length||waits494()||famWaits494())return;
 if(h494('sc|'+T)>=S.p*freq494())return;
 let par=null;try{par=typeof homeParents298==='function'?homeParents298()[0]:null;}catch(e){par=null;}
 const key=X494.sceneOrder.find(k=>!z.ph.seen.includes(k)&&(par||!X494.parentScenes.includes(k)));
 if(!key)return;
 push494({type:'exam494',k:'sc',sc:key,t:T});
}
function month494(){
 if(!live494())return;
 const T=t494();
 if(!s.exam494||!Number.isFinite(s.exam494.t0)){s.exam494={...(s.exam494||{}),v:494,t0:T};return;}
 const z=s.exam494;
 // 1. Давление последнего года.
 const e=phase494();
 if(e!=null){
  const P=C494.cc[schoolCc494()].press;
  fat494(P.fat+(cramOn494(T)?1:0));
  if(h494('mood|'+T)<P.p)mood494(-1);
  if(e>T)scene494(T); /* 494 по проверке: в месяц экзамена сцен нет — его окно «После экзамена» */
 }
 // 4. Подготовка к госслужбе.
 const cv=z.cv;
 if(cv&&cv.st==='prep'&&cv.cc===s.country){
  let away=null;try{away=typeof heroAway416==='function'?heroAway416(T):null;}catch(x){away=null;}
  if(!away){cv.m=fin494(cv.m)+1;fat494(C494.civFat);}
  const C=C494.cc[cv.cc].civ,d=cal494(T);
  if(fin494(s.age)>C.age[1]){cv.st='end';rec494(X494.civ.recEnd,fill494(X494.civ.recEndText,{C:name494(cv.cc).civ}),'Работа');return;}
  if(d.month===C.month&&cv.lastY!==d.year&&cv.m>=C494.civMin&&!away&&!civWhy494(cv.cc)&&!waits494())push494({type:'exam494',k:'civ',t:T,y:d.year,cc:cv.cc});
 }
}
if(B494.autonomousMonth)autonomousMonth=function(...a){
 const out=B494.autonomousMonth.apply(this,a);
 // Внутри хода месяца тик уже новый, а s.clock.month прежний: календарь 278 — как у её обёртки (phase278 = 1).
 let ph=null;try{if(typeof phase278!=='undefined'){ph=phase278;phase278=1;}}catch(e){ph=null;}
 try{month494();}catch(e){window.__err494=String(e&&e.stack||e);console.error(e);}
 finally{try{if(ph!==null)phase278=ph;}catch(e){}}
 return out;
};
if(B494.start)start=function(...a){
 const out=B494.start.apply(this,a);
 try{if(on494()&&s&&!s.exam494)s.exam494={v:494,fresh:1};}catch(e){console.error(e);}
 return out;
};
if(B494.transformLife274)transformLife274=function(F,O,...r){
 const out=B494.transformLife274.call(this,F,O,...r);
 try{if(F)delete F.exam494;}catch(e){}
 return out;
};
if(B494.actionCatalog24)actionCatalog24=function(...a){
 const list=B494.actionCatalog24.apply(this,a);
 try{
  if(on494()&&s&&!s.dead&&Array.isArray(list)){
   if(examAt494()!=null)list.push({id:'exam494',group:'Учёба',label:X494.menu.find,keywords:'экзамен сунын гаокао хагвон коучинг подготовка',reason:'',fn:()=>examMenu494()});
   if(z494()?.re?.st==='on')list.push({id:'re494',group:'Учёба',label:X494.fail.reFind,keywords:'пересдача экзамен подготовка сунын гаокао ронин',reason:'',fn:()=>reMenu494()});
   const cc=civCc494();
   if(cc&&fin494(s.age)>=18)list.push({id:'civ494',group:'Работа',label:X494.civ.find,keywords:'госслужба экзамен чиновник upsc',reason:'',fn:()=>civMenu494()});
  }
 }catch(e){console.error(e);}
 return list;
};

// «Обязательства» 275.76: курс, год пересдачи и подготовка к госслужбе — строками с выходом (часы — те же, что в неделе).
if(B494.items27576)items27576=function(...a){
 const out=B494.items27576.apply(this,a);
 try{
  if(!Array.isArray(out)||!on494()||!s||out.some(it=>it&&String(it.key).startsWith('exam494')))return out;
  const H=hours494();if(!(H.h>0))return out;
  const z=z494();
  for(const P of H.parts||[]){
   const parts=[typeof commit27576T!=='undefined'&&commit27576T.hours?commit27576T.hours.replace('{H}',String(Math.round(P.h))):P.h+' ч/нед.'];
   let it=null;
   if(P.k==='cram'){const cc=z.cram.cc;it={label:X494.menu.week,gives:fill494(X494.menu.gives,{B:C494.cc[cc].cram.bonus}),lost:[X494.menu.lost],exit:{label:X494.menu.quit,fn:quitCram494}};}
   else if(P.k==='re'){it={label:X494.fail.reFind,gives:fill494(X494.fail.reGives,{D:when494(z.re.at),B:C494.re.bonus+(z.re.course?C494.re.course:0)}),lost:[X494.fail.reLost],exit:{label:X494.fail.reQuit,fn:quitRe494}};}
   else if(P.k==='civ'){it={label:X494.civ.week,gives:X494.civ.gives,lost:[X494.civ.lost],exit:{label:X494.civ.quit,fn:quitCiv494}};}
   if(!it)continue;
   Object.assign(it,{key:'exam494'+P.k,hours:P.h,inc:0,out:0,parts});
   it.hint=[...parts,'выход: '+it.exit.label.toLowerCase()].join(' · ');
   out.push(it);
  }
 }catch(e){console.error(e);}
 return out;
};

// ---------- Окна ----------
function skip494(q){
 if(s.pending[0]===q)s.pending.shift();
 save();
 if(s.pending.length)return resolvePending();
 if(!$('#modal').open&&typeof settleChoice==='function'){window.__gateRestore277=1;try{settleChoice();}finally{window.__gateRestore277=0;}return;}
 render();
}
function wrap494(q,fn){return (...a)=>{if(s.pending[0]!==q)return;s.pending.shift();try{fn(...a);}catch(e){window.__err494=String(e&&e.stack||e);console.error(e);}};}
function show494(title,text,opts,area='Учёба'){
 const vis=opts.filter(o=>o&&!o.hidden).map(o=>String(o.label).replace(/\s+/g,' ').trim());
 if(typeof nextCard273!=='undefined'){
  nextCard273={kind:'exam494',area,build:()=>({rows:[],need:[],more:[],main:vis.slice(0,2),foot:vis.slice(2),text:false,sub:text,mainSecondary:true,moreHint:''})};
  try{return show(title,'',opts);}finally{nextCard273=null;}
 }
 return show(title,text,opts);
}
function sceneWin494(q){
 const z=z494(),S=X494.sc[q.sc];
 if(!S||phase494()==null||z.ph?.seen?.includes(q.sc)||t494()-fin494(q.t)>C494.scene.wait)return skip494(q);
 let par=null;try{par=typeof homeParents298==='function'?homeParents298()[0]:null;}catch(e){par=null;}
 if(X494.parentScenes.includes(q.sc)&&!par)return skip494(q);
 z.ph??={seen:[],n:0,last:-99};z.ph.seen.push(q.sc);z.ph.n++;z.ph.last=t494();
 const opts=S.o.map(o=>({label:o.label,noTry351:true,fn:wrap494(q,()=>{
  if(o.mood)mood494(o.mood);if(o.fat)fat494(o.fat);
  if(o.bonus)z.bonus=Math.min(3,fin494(z.bonus)+o.bonus);
  if(par&&(o.aff||o.strain)){const d={};if(o.aff)d.affection=o.aff;if(o.strain)d.strain=o.strain;try{const f=()=>rel(par,d);typeof calm282==='function'?calm282(f):f();}catch(e){}}
  rec494(S.title,o.out,'Учёба');
 })}));
 return show494(S.title,fill494(S.text),opts);
}
function failWin494(q){
 const f=s.school?.final320,z=z494();
 if(!f||!C494.cc[q.cc]||t494()-fin494(q.t)>C494.fail.wait||z.re?.st==='on')return skip494(q);
 const N=name494(q.cc),C=C494.cc[q.cc],R=C494.re,at=nextExam494(q.cc),D=when494(at),n=fin494(z.reN);
 const noRe=n>=R.max?X494.fail.reNo:prepBusy494()?X494.fail.reBusy:'';
 const price=Math.round(cost494()*C.cram.fee*R.months);
 const can=canPay494(price);
 const startRe=course=>wrap494(q,()=>{
  const go=()=>{
   const key='exam494:re:'+t494();
   if(course&&(typeof payExpense23!=='function'||!payExpense23(price,fill494(X494.fail.rePurpose,{W:N.reWho}),key)))return toast&&toast(fill494(X494.fail.reMoney,{X:money494(price)})+'.');
   const zz=zw494();zz.reN=fin494(zz.reN)+1;
   zz.re={cc:q.cc,at,n:zz.reN,st:'on',course:!!course,t0:t494(),...(course?{key}:{})};
   rec494(X494.fail.recRe,fill494(X494.fail.recReText,{W:N.re,D}));
  };
  if(typeof gate276==='function'&&!gate276({label:X494.menu.week,hours:R.hours,area:'study',go}))return;
  go();
 });
 const opts=[
  {label:X494.fail.re,hint:fill494(X494.fail.reHint,{H:R.hours,D,B:R.bonus}),disabled:!!noRe,why:noRe,noTry351:true,fn:startRe(false)},
  {label:fill494(X494.fail.reCourse,{W:N.reWho,X:money494(price)}),hint:fill494(X494.fail.reCourseHint,{H:R.hours,X:money494(price),D,B:R.bonus+R.course}),disabled:!!noRe||!can,why:noRe||fill494(X494.fail.reMoney,{X:money494(price)}),noTry351:true,fn:startRe(true)},
  {label:X494.fail.keep,noTry351:true,fn:wrap494(q,()=>rec494(X494.fail.recKeep,X494.fail.recKeepText))},
  {label:X494.fail.other,noTry351:true,fn:wrap494(q,()=>rec494(X494.fail.recOther,X494.fail.recOtherText))}
 ];
 const text=fill494(q.n>1?X494.fail.textAgain:X494.fail.text,{E:cap494(N.exam),X:Math.round(fin494(f.score)),P:C.pass});
 return show494(X494.fail.title,text,opts);
}
function civWin494(q){
 const cv=z494()?.cv;
 if(!cv||cv.st!=='prep'||cv.cc!==q.cc||cv.cc!==s.country||civWhy494(q.cc)||t494()-fin494(q.t)>C494.civWait||cv.lastY===q.y)return skip494(q);
 const N=name494(q.cc),C=C494.cc[q.cc].civ,p=civP494(q.cc),n=fin494(cv.n);
 const key='494|civ|'+q.cc+'|'+n+'|'+fin494(cv.t0);
 const sit=wrap494(q,ok=>{
  cv.lastY=q.y;cv.n=n+1;
  if(ok){
   cv.st='done';cv.tp=t494();
   const v=civOffer494(q.cc);
   rec494(X494.civ.recPass,fill494(X494.civ.recPassText,{N:yrsG494(cv.m),C:N.civ,J:v?v.title:'',M:v?money494(v.salary/12):''}),'Работа');
   mood494(4);
  }else{
   const L=X494.civ.failLines;
   rec494(X494.civ.recFail,fill494(X494.civ.recFailText,{C:cap494(N.civ),L:L[Math.floor(h494('fl|'+key)*L.length)%L.length]}),'Работа');
   mood494(-2);
   if(C.tries&&cv.n>=C.tries){cv.st='end';rec494(X494.civ.recEnd,fill494(X494.civ.recEndText,{C:N.civ}),'Работа');}
  }
 });
 const yes=typeof chanceOpt436==='function'?chanceOpt436(X494.civ.sit,key,p,sit,{word:X494.civ.sitWord}):{label:X494.civ.sit,noTry351:true,fn:()=>sit(h494(key)<p)};
 const skip={label:X494.civ.skip,noTry351:true,fn:wrap494(q,()=>{cv.lastY=q.y;rec494(X494.civ.recSkip,fill494(X494.civ.recSkipText,{C:N.civ}),'Работа');})};
 const quit={label:X494.civ.quitNow,noTry351:true,fn:wrap494(q,()=>{cv.lastY=q.y;cv.st='quit';cv.tq=t494();rec494(X494.civ.recQuit,fill494(X494.civ.recQuitText,{N:yrsG494(cv.m)}),'Работа');})};
 return show494(fill494(X494.civ.examTitle,{C:cap494(N.civShort),Y:q.y}),fill494(X494.civ.examText,{C:N.civ,N:yrs494(cv.m)}),[yes,skip,quit],'Работа');
}
function openWin494(q){
 try{
  if(!live494()||!z494())return skip494(q);
  if(q.k==='sc')return sceneWin494(q);
  if(q.k==='fail')return failWin494(q);
  if(q.k==='civ')return civWin494(q);
 }catch(e){window.__err494=String(e&&e.stack||e);console.error(e);}
 return skip494(q);
}
