'use strict';
// 523 «Отношения: без обязательств, привязанность, к семье партнёра» (числа и слова — rel523-data.js, окна очереди —
// rel523-win.js, тест — tools/verify523_rel.js). Бэклог 3.6 и 3.7: «без обязательств» как статус, привязанность,
// переезд к родителям партнёра.
//  1. «Без обязательств» — s.rel523.c[id] {t0, st on|pair|end, n, last, love p|h|null}: влечение есть, желания пары нет.
//     Начало: кнопка «Предложить без обязательств» в окне «Предложить встречаться · Имя» (nsaWhy523, шанс nsaOdds523 —
//     число на кнопке = исход h2752), две встречи «с привилегиями» за год с тем, кого к вам тянет (запись дописывается),
//     или человек предлагает сам (окно 'offer'). Пока статус идёт — человек не зовёт «встречаться» (initiativeWhy68),
//     «Предложить встречаться» — шанс с поправкой; кто влюбится сильнее — окно 'loveP' или 'loveH'; свидания с другими
//     задевают только влюблённого; кончается — пара, вы с кем-то другим, он с кем-то другим, давно не виделись, кнопкой.
//  2. Привязанность att523(P) — годы вместе, дети, общий дом, брак, своё жильё, общий питомец (только чтение):
//     порог разговора о расставании 275.47 выше (divorceAt27547), уход раз в год (annualLife, окно 275.86) — с долей
//     остаётся, уговор «остаться» и «ещё год» 275.86/275.87 — «да» выше; после расставания — тоска (слагаемое
//     обычного уровня настроения, строка «Почему настроение такое»). В карточке — раздел «Чувства».
//  3. К родителям партнёра: где так принято (inlaw523Country — на все страны реестра), а партнёр живёт с родителями
//     (atParents377) — прежний путь 377 (toPartnerWhy377 / toPartnerAsk377: жилец 'host', доля быта homeCost, уведомление
//     275.76, переезд «Близкий» в другой город — прогноз = факт тем же расчётом) на время вызова без запрета «живёт с
//     родителями», с комнатой родителей и обычаем страны в шансе; s.housing.inlaw523 — живёте у его родителей; сцены
//     «Под одной крышей» с родителями партнёра (339).
// Под navigator.webdriver без window.__rel523On всё новое выключено. Отрисовка не пишет; случайные числа игры не
// тратятся (h2752, calm282); верхних let/var нет.
const B523={};
for(const k of ['relationshipMenu63','meetingWhy53','finishTask','autonomousMonth','initiativeWhy68','pairOdds316','divorceAt27547','persuade27586',
 'annualLife','endPair27579','moodBase27545','moodParts351','personSections42','opt377','settle377','wait377','leaseMonth27576',
 'finishMove16','pfCity339','lines27514','actionCatalog24','transformLife274'])
 B523[k]=typeof window[k]==='function'?window[k]:null;
const C523=cfg523,X523=T523,Z523={on:null,mute:false};

function wd523(){try{return typeof navigator!=='undefined'&&!!navigator.webdriver;}catch(e){return false;}}
function on523(){return !wd523()||!!window.__rel523On;}
function live523(){return typeof s!=='undefined'&&!!s&&!s.dead&&!!s.clock&&on523();}
function t523(){return s?.clock?.ticks??0;}
function h523(k){return typeof h2752==='function'?h2752('523|'+k):.5;}
function fin523(v,d=0){v=Number(v);return Number.isFinite(v)?v:d;}
function cl523(v,a,b){return Math.max(a,Math.min(b,v));}
function r523(v){return Math.round(v*1000)/1000;}
function pct523(p){return Math.round(cl523(fin523(p),0,1)*100)+'%';}
function pick523(L,k){return Array.isArray(L)?L[Math.floor(h523(k)*L.length)%L.length]:L;}
function fill523(text,o={}){
 const g=o.g!==undefined?o.g:(o.N&&typeof o.N==='object'?o.N.gender:null),g2=o.g2!==undefined?o.g2:null;
 return String(text??'').replace(/\{([A-Z]|r)\}/g,(m,k)=>o[k]==null?m:typeof o[k]==='object'?(o[k].name||''):String(o[k]))
  .replace(/\{([^{}|]*)\|([^{}|]*)\}/g,(m,a,b)=>g==='f'?b:a)
  .replace(/<([^<>|]*)\|([^<>|]*)>/g,(m,a,b)=>g2==='f'?b:a)
  .replace(/\[([^\[\]|]*)\|([^\[\]|]*)\]/g,(m,a,b)=>s?.gender==='f'?b:a);
}
function month523(t){try{return typeof month273==='function'?month273(t,monthOf273):String(t);}catch(e){return '';}}
function since523(t){try{return typeof sinceMonth273==='function'?sinceMonth273(t):'с '+month523(t);}catch(e){return '';}}
function rd523(){return s?.rel523||null;}
function st523(){const z=s.rel523??={v:523};z.c??={};z.retry??={};z.off??={};z.ben??={};return z;}
function liv523(id){try{return typeof living==='function'?living(id):null;}catch(e){return null;}}
function partner523(){try{return typeof currentPartner==='function'?currentPartner():null;}catch(e){return null;}}
function calm523(fn){return typeof calm282==='function'?calm282(fn):fn();}
function rel523(p,d,why){
 if(!p||p.alive===false||typeof rel!=='function')return;
 calm523(()=>{if(why&&partner523()?.id===p.id&&typeof withCause27547==='function')withCause27547(why,rel,null,[p,d]);else rel(p,d);});
}
function mood523(d){if(d&&s)s.mood=cl523(fin523(s.mood,50)+d,0,100);}
function rec523(title,text,src='rel523'){
 if(!s)return false;
 const head=s.log?.[0],on=typeof ctx277!=='undefined'&&Array.isArray(ctx277);
 if(on)ctx277.push(src);
 try{log(title,text,X523.tag,false);}catch(e){console.error(e);}
 finally{if(on){const i=ctx277.lastIndexOf(src);if(i>=0)ctx277.splice(i,1);}}
 return !!s.log?.length&&s.log[0]!==head;
}
function remember523(p,t){try{if(typeof remember==='function')remember(p,t);}catch(e){}}
function has523(p,id){try{return typeof has2772==='function'&&has2772(p,id);}catch(e){return false;}}
function traits523(){try{return typeof traitsOn2772!=='function'||traitsOn2772();}catch(e){return true;}}
function want523(p){try{return typeof want87==='function'?fin523(want87(p)):fin523(p?.inner?.desire,50);}catch(e){return 0;}}
function sameCity523(p){return !!p&&p.country===s.country&&(!p.city18||p.city18===residenceCity());}
function taken523(p){
 if(!p)return false;
 if(p.married||p.npcMarried54||p.unavailable18)return true;
 try{return typeof taken27584==='function'&&taken27584(p);}catch(e){return false;}
}
function kinOf523(p){
 if(!p)return true;
 if(['Мать','Отец','Брат','Сестра','Ребенок','Сын','Дочь'].includes(p.role))return true;
 try{return typeof relative2757==='function'&&relative2757(p);}catch(e){return false;}
}
function queued523(){
 if(!s)return false;
 return (s.pending||[]).some(q=>q?.type==='rel523')||(s.director277?.g?.held||[]).some(h=>h?.q?.type==='rel523');
}
// Семейные окна (свои у каждой сборки) — 523 ждёт их в очереди и у шлюза, как они ждут окна 523 (cfg478.fam и обёртки ниже).
const famRe523=/(289|291|298|300|303|307|311|324|334|337|338|339|342|359|361|363|379|390|410|445|446|447|452|459|461|477|494|495|497|498)$|2781$|^dx281$|^adopt499$/;
function famWait523(){
 if(!s)return false;
 const fam=q=>{const t=String(q?.type||'');if(!t||t==='rel523')return false;if(famRe523.test(t))return true;try{return typeof cfg478==='object'&&cfg478.fam instanceof RegExp&&cfg478.fam.test(t);}catch(e){return false;}};
 return (s.pending||[]).some(fam)||(s.director277?.g?.held||[]).some(h=>fam(h?.q||h));
}
function freq523(){try{return typeof freq277==='function'?freq277('rel523'):1;}catch(e){return 1;}}
// Подмена show на один вызов: test(title, opts) — то окно; fn(title, text, opts) → {opts?, text?}.
function once523(test,fn,run){
 const old=show;let done=false;
 show=function(title,text,opts,...more){
  if(!done&&test(title,opts||[])){done=true;show=old;try{const r=fn(title,text,opts||[]);if(r){if(r.opts)opts=r.opts;if(r.text!=null)text=r.text;}}catch(e){console.error(e);}}
  return old.call(this,title,text,opts,...more);
 };
 try{return run();}finally{if(!done)show=old;}
}

// ======================= 1. Без обязательств =======================
function nsaOf523(id){const c=rd523()?.c?.[id];return c&&c.st==='on'?c:null;}
window.nsaOf523=nsaOf523;
function nsaWhy523(P){
 const W=X523.nsa.why;
 if(!P||P.alive===false||!s||s.dead)return W.taken;
 if(fin523(s.age)<C523.age||fin523(P.age)<C523.age)return W.minor;
 if(partner523())return W.partner;
 if(kinOf523(P))return W.kin;
 try{if(typeof compatible==='function'&&!compatible(P))return W.compat;}catch(e){}
 if(P.orientation==='ace'||s.orientation==='ace')return W.ace;
 if(taken523(P))return fill523(W.taken,{N:P});
 if(!sameCity523(P))return W.city;
 if(nsaOf523(P.id))return W.already;
 const r=fin523(rd523()?.retry?.[P.id]);
 if(r>t523())return fill523(W.retry,{N:P,D:since523(r)});
 if(want523(P)<C523.nsa.want)return W.spark;
 return '';
}
function nsaOdds523(P){
 const A=C523.nsa.odds,F=X523.nsa.f,help=[],hurt=[];
 const add=(v,t)=>{if(v>=.02)help.push(t);else if(v<=-.02)hurt.push(t);return v;};
 const w=want523(P);
 let p=A.base;
 p+=add((w-50)*A.want,fill523(w>=50?F.want:F.cold,{N:P}));
 if(P.format18==='casual')p+=add(A.casual,fill523(F.casual,{N:P}));
 if(P.rom316?.pair?.ans==='friends'||P.rejected)p+=add(A.friends,fill523(F.friends,{N:P}));
 if(fin523(P.romance18?.dates)>0)p+=add(A.dates,F.dates);
 if(traits523()){
  if(has523(P,'trait-50'))p+=add(A.rom,fill523(F.rom,{N:P}));
  if(has523(P,'trait-16'))p+=add(A.loyal,fill523(F.loyal,{N:P}));
  if(has523(P,'trait-17'))p+=add(A.indep,fill523(F.indep,{N:P}));
 }
 return {p:r523(cl523(p,A.lo,A.hi)),help,hurt};
}
window.nsaWhy523=nsaWhy523;window.nsaOdds523=nsaOdds523;
function nsaStart523(P,how){
 const z=st523(),T=t523();
 z.c[P.id]={t0:T,st:'on',n:0,last:T,love:null,how};
 delete z.retry[P.id];
 remember523(P,'договорились видеться без обязательств');
}
function nsaEnd523(P,why){
 const c=rd523()?.c?.[P?.id];if(!c)return;
 c.st='end';c.end=t523();c.why=why;
}
function nsaAsk523(id){
 const P=liv523(id);if(!P||!live523())return false;
 const why=nsaWhy523(P);
 if(why){if(typeof toast==='function')toast(why);return false;}
 const z=st523(),T=t523(),n=fin523(z.n?.[P.id]),x=nsaOdds523(P);
 (z.n??={})[P.id]=n+1;
 if(h523('nsa|'+P.id+'|'+T+'|'+n)<x.p){
  nsaStart523(P,'ask');
  rec523(fill523(X523.nsa.yesTitle,{N:P}),fill523(pick523(X523.nsa.yes,'yes|'+P.id+'|'+T),{N:P}));
 }else{
  const at=T+C523.nsa.retry;z.retry[P.id]=at;
  rec523(fill523(X523.nsa.noTitle,{N:P}),fill523(pick523(X523.nsa.no,'no|'+P.id+'|'+T),{N:P,D:since523(at)}));
  rel523(P,{affection:-2});
 }
 try{save();render();}catch(e){}
 return true;
}
function nsaStop523(id){
 const P=liv523(id),c=nsaOf523(id);if(!P||!c)return false;
 const hurt=c.love==='p';
 nsaEnd523(P,'you');
 rel523(P,{strain:hurt?C523.nsa.hurt.strain:C523.nsa.endStrain,affection:hurt?C523.nsa.hurt.aff:-2});
 rec523(fill523(X523.nsa.endTitle,{N:P}),fill523(hurt?X523.nsa.endHurt:X523.nsa.endBy,{N:P}));
 try{save();render();}catch(e){}
 return true;
}
window.nsaAsk523=nsaAsk523;window.nsaStop523=nsaStop523;
// Стать парой из «без обязательств»: человек сам этого хочет — прежнее «встречаться» (acceptRelationship63) без
// условий «два свидания и взаимная симпатия» (они уже есть); остальные причины — честно. '' — получилось.
function makePair523(P){
 P.romance18??={dates:0,mutual:false,after:0};
 P.romance18.mutual=true;P.romance18.dates=Math.max(2,fin523(P.romance18.dates));
 if(P.format18==='casual')delete P.format18;
 if(P.rom316?.pair?.rej){delete P.rejected;}
 if(P.rom316)delete P.rom316.pair;
 let why=[];try{why=typeof relationshipReasons63==='function'?relationshipReasons63(P):[];}catch(e){why=[];}
 if(why.length)return why.join('; ');
 try{acceptRelationship63(P.id);}catch(e){console.error(e);return 'не получилось';}
 const c=rd523()?.c?.[P.id];if(c)c.st='pair';
 return '';
}
// «Предложить встречаться · Имя»: кнопка «без обязательств» или «Закончить «без обязательств»».
if(B523.relationshipMenu63)relationshipMenu63=function(id,...r){
 const P=liv523(id);
 if(!live523()||!P||partner523()||fin523(s.age)<C523.age||fin523(P.age)<C523.age)return B523.relationshipMenu63.call(this,id,...r);
 return once523(t=>t==='Предложить встречаться · '+P.name,(t,text,opts)=>{
  const N=X523.nsa,c=nsaOf523(id),add=[];
  if(c)add.push({label:N.end,hint:N.endHint,fn:()=>nsaStop523(id)});
  else{
   const why=nsaWhy523(P),x=why?null:nsaOdds523(P);
   const hint=why||fill523(N.btnHint,{P:pct523(x.p)})+(x.help.length?' · '+N.help+': '+x.help.join(', '):'')+(x.hurt.length?' · '+N.hurt+': '+x.hurt.join(', '):'');
   add.push({label:N.btn,hint,disabled:!!why,why:why||undefined,noTry351:true,fn:()=>nsaAsk523(id)});
  }
  return {opts:[...opts,...add]};
 },()=>B523.relationshipMenu63.call(this,id,...r));
};
// Пока «без обязательств» — человек не зовёт «встречаться» (кроме влюблённого).
if(B523.initiativeWhy68)initiativeWhy68=function(p,kind,...r){
 const w=B523.initiativeWhy68.call(this,p,kind,...r);
 try{if(!w&&kind==='pair'&&live523()&&p){const c=nsaOf523(p.id);if(c&&c.love!=='p')return X523.nsa.why.already;}}catch(e){}
 return w;
};
// «Встречаться» из «без обязательств»: влюблённый — охотнее, нет — реже.
try{if(typeof romance316Texts==='object'&&romance316Texts.factor)romance316Texts.factor.nsa523=X523.nsa.factor;}catch(e){}
if(B523.pairOdds316)pairOdds316=function(p,...r){
 const out=B523.pairOdds316.call(this,p,...r);
 try{
  if(!out||out.ini||!p||!Number.isFinite(out.yes)||!live523()||typeof romance316Cfg!=='object')return out;
  const c=nsaOf523(p.id);if(!c)return out;
  const d=c.love==='p'?C523.nsa.pair.love:C523.nsa.pair.plain,S=romance316Cfg.pair;
  return {...out,yes:r523(cl523(out.yes+d,S.min,S.max)),f:[...(out.f||[]),['nsa523',d]]};
 }catch(e){console.error(e);return out;}
};
// Пауза 316 «останемся друзьями» закрывает свидания и близость (meetingWhy53). Договорились «без обязательств» — это и
// есть встречи наедине: без этого статус с тем, кто сказал «давай дружить», не жил бы ни дня и сходил на нет.
if(B523.meetingWhy53)meetingWhy53=function(p,kind,...r){
 const why=B523.meetingWhy53.call(this,p,kind,...r);
 try{
  if(Array.isArray(why)&&why.length&&p&&live523()&&nsaOf523(p.id)&&typeof why316==='function'){
   const cfg=typeof meetingKinds53==='object'?meetingKinds53[kind]:null,w=(cfg?.romantic||cfg?.intimate)?why316(p,'pair'):'';
   if(w&&why.includes(w))return why.filter(x=>x!==w);
  }
 }catch(e){console.error(e);}
 return why;
};
// Встречи: «без обязательств» живёт встречами; две встречи «с привилегиями» за год — уже статус; свидания с другими.
if(B523.finishTask)finishTask=function(t,...r){
 const meet=t&&t.kind==='meeting53',was=meet&&!['completed','cancelled','paused'].includes(t.state);
 const head=s?.log?.[0];
 const out=B523.finishTask.call(this,t,...r);
 try{if(meet&&was&&t.state==='completed'&&live523())meetDone523(t,head);}catch(e){console.error(e);}
 return out;
};
function meetDone523(t,head){
 const cfg=typeof meetingKinds53==='object'?meetingKinds53[t.meeting53]:null,P=liv523(t.person53);
 if(!cfg||!P||!(cfg.intimate||cfg.romantic))return;
 const z=rd523(),T=t523();
 const c=nsaOf523(P.id);
 if(c){c.last=T;c.n=fin523(c.n)+1;}
 else if(t.meeting53==='benefits'&&!partner523()&&!nsaWhy523(P)){
  // Только «с привилегиями» (ONS — одна ночь, не договорённость). Запись встречи режиссёр мог не пустить (лимит года,
  // «6 за 10 лет») или за ней легла другая — тогда своя запись: статус без записи не начинается.
  const Z=st523(),L=(Z.ben[P.id]||[]).filter(x=>T-x<=C523.nsa.auto.win);L.push(T);Z.ben[P.id]=L;
  if(L.length>=C523.nsa.auto.n){
   delete Z.ben[P.id];nsaStart523(P,'auto');
   const e=s.log?.[0];
   if(e&&e!==head&&e.title===cfg.name&&String(e.text||'').includes(P.name))e.text=String(e.text||'')+X523.nsa.auto;
   else rec523(fill523(X523.nsa.yesTitle,{N:P}),fill523(X523.nsa.autoRec,{N:P}));
  }
 }
 // Свидания с другими: задевает только того, кто влюблён.
 for(const [id,x] of Object.entries(z?.c||{})){
  if(x.st!=='on'||id===P.id||x.love!=='p')continue;
  const X=liv523(id);if(!X)continue;
  rel523(X,{strain:C523.nsa.jealous});
  if(T-fin523(x.jt,-99)>=12){x.jt=T;rec523(fill523(X523.nsa.yesTitle,{N:X}),fill523(X523.nsa.jealous,{N:X}),'rel523o');}
 }
}
// Месяц: конец статуса (каждый месяц, даже если окна ждут), потом окна — кто влюбится сильнее, предложение человека.
function nsaEnds523(z,T){
 const cp=partner523();
 for(const [id,c] of Object.entries(z.c||{})){
  if(c.st!=='on')continue;
  const P=liv523(id);
  if(!P||P.alive===false){c.st='end';c.end=T;c.why='gone';continue;}
  if(cp&&cp.id===id){c.st='pair';c.end=T;continue;}
  if(cp){nsaEnd523(P,'partner');rec523(fill523(X523.nsa.endTitle,{N:P}),fill523(c.love==='p'?X523.nsa.partnerHurt:X523.nsa.partner,{N:P}));if(c.love==='p')rel523(P,{strain:C523.nsa.hurt.strain,affection:C523.nsa.hurt.aff});continue;}
  if(taken523(P)){nsaEnd523(P,'taken');rec523(fill523(X523.nsa.endTitle,{N:P}),fill523(X523.nsa.taken,{N:P}),'rel523o');if(c.love==='h')mood523(-1);continue;}
  if(!sameCity523(P)){nsaEnd523(P,'far');continue;}
  if(T-fin523(c.last,c.t0)>C523.nsa.fade){nsaEnd523(P,'fade');rec523(fill523(X523.nsa.endTitle,{N:P}),fill523(X523.nsa.fade,{N:P}),'rel523o');continue;}
 }
}
function nsaWins523(z,T){
 const cp=partner523();
 if(cp||queued523()||(s.pending||[]).length)return false;
 const L=C523.nsa.love;
 for(const [id,c] of Object.entries(z.c||{})){
  // Окно, которое так и не открылось (шлюз, страховка 275.90), не держит «влюбился» навсегда: через love.gap — снова.
  if(c.st==='on'&&c.lw!=null&&!c.love&&T-fin523(c.lw)>=L.gap)c.lw=null;
  if(c.st!=='on'||c.love||c.lw!=null||T-fin523(c.t0)<L.after)continue;
  const P=liv523(id);if(!P)continue;
  const aff=fin523(P.inner?.affection,50),f=freq523();
  const pP=(L.p+(aff-50)*L.aff+(traits523()&&has523(P,'trait-50')?L.rom:0))*f;
  if(h523('lp|'+id+'|'+T)<pP){c.lw=T;s.pending.push({type:'rel523',k:'loveP',n:id,t:T});return true;}
  const fh=fin523(s.feel27587?.h?.[id]?.v);
  const pH=(L.hero+(traits523()&&has523(s,'trait-50')?L.heroRom:0)+(fh>=50?L.feel:0))*f;
  if(h523('lh|'+id+'|'+T)<pH){c.lw=T;s.pending.push({type:'rel523',k:'loveH',n:id,t:T});return true;}
 }
 // Человек предлагает сам: к вам тянет, а пары не хочет. Не тот, кому вы сами недавно сказали «только дружба» (275.84
 // no27584), и не бывший, которому ещё рано звать (exCall27584). Сначала дешёвые проверки — людей в мире сотни.
 if(fin523(s.age)<C523.age||Object.values(z.c||{}).some(c=>c.st==='on'))return false;
 const O=C523.nsa.offer;
 const declined=p=>{try{return typeof declined27584==='function'&&declined27584(p);}catch(e){return false;}};
 const exOk=p=>{try{return typeof exCall27584!=='function'||exCall27584(p);}catch(e){return true;}};
 const cands=(s.people||[]).filter(p=>p&&p.alive!==false&&p.id!=='player'
  &&(p.format18==='casual'||p.rom316?.pair?.ans==='friends'||fin523(p.romance18?.dates)>0)&&T-fin523(z.off[p.id],-999)>=O.again
  &&!declined(p)&&want523(p)>=O.want&&!nsaWhy523(p)&&exOk(p));
 if(!cands.length)return false;
 cands.sort((a,b)=>want523(b)-want523(a));
 const P=cands[0];
 if(h523('off|'+P.id+'|'+T)>=O.p*freq523())return false;
 z.off[P.id]=T;s.pending.push({type:'rel523',k:'offer',n:P.id,t:T});
 return true;
}

// ======================= 2. Привязанность =======================
function att523(P){
 const A=C523.att,parts=[];
 if(!P||!s)return {v:0,parts};
 const add=(k,v)=>{if(v>0)parts.push([k,v]);};
 const y=Number.isFinite(P.partnerSince)?Math.max(0,fin523(s.year)-P.partnerSince):0;
 add('years',Math.min(A.yearMax,y*A.year));
 let kids=0;try{for(const k of (typeof kidsOf27547==='function'?kidsOf27547(P):[]))kids+=fin523(k.age)<18?A.kid:A.kidAdult;}catch(e){}
 add('kids',Math.min(A.kidMax,kids));
 let home=false;try{home=typeof livesWith75==='function'?livesWith75(P):!!P.cohabit;}catch(e){home=!!P.cohabit;}
 if(P.cohabit||home)add('home',A.home);
 if(P.married)add('wed',A.wed);
 if((P.cohabit||home)&&s.housing?.active&&s.housing.mode==='own')add('own',A.own);
 if((s.pets||[]).some(p=>p&&p.alive!==false&&p.household183?.owner==='shared'&&p.household183?.with291===P.id))add('pet',A.pet);
 parts.sort((a,b)=>b[1]-a[1]);
 return {v:Math.round(Math.min(A.cap,parts.reduce((n,x)=>n+x[1],0))),parts};
}
window.att523=att523;
function attWord523(v){const W=X523.att.w;return W[v<15?0:v<35?1:v<55?2:v<80?3:4];}
function attParts523(a){return a.parts.slice(0,3).map(([k])=>X523.att.parts[k]).filter(Boolean).join(', ');}
// Порог разговора о расставании 275.47 — выше на привязанность.
if(B523.divorceAt27547)divorceAt27547=function(P,...r){
 const v=B523.divorceAt27547.call(this,P,...r);
 try{if(live523()&&P){const a=att523(P).v;return Math.min(90,v+Math.round(a/100*C523.att.div));}}catch(e){console.error(e);}
 return v;
};
// Уговор «остаться» (275.86) и «ещё год» на расстоянии (275.87) — привязанность в шансе (число на кнопке — та же функция).
if(B523.persuade27586)persuade27586=function(p,what,o={},...r){
 try{
  if(live523()&&p&&(what==='stay'||what==='apart87')&&partner523()?.id===p.id){
   const S=C523.att.stay,d=r523(Math.min(S.max,att523(p).v*S.k));
   if(d)o={...o,shift:fin523(o?.shift)+d};
  }
 }catch(e){console.error(e);}
 return B523.persuade27586.call(this,p,what,o,...r);
};
try{window.persuade27586=persuade27586;}catch(e){}
// Уход раз в год (chapter.js, окно 275.86): с долей по привязанности партнёр остаётся — окно не приходит, запись.
if(B523.annualLife)annualLife=function(...a){
 let P=null,before=0;
 try{if(live523()){P=partner523();before=(s.pending||[]).filter(q=>q?.type==='stay27586'&&q.id===P?.id).length;}}catch(e){P=null;}
 const out=B523.annualLife.apply(this,a);
 try{
  if(P&&P.alive!==false&&P.role==='Партнер'){
   const i=(s.pending||[]).findIndex(q=>q?.type==='stay27586'&&q.id===P.id);
   const now=(s.pending||[]).filter(q=>q?.type==='stay27586'&&q.id===P.id).length;
   if(i>=0&&now>before){
    const A=att523(P),H=C523.att.hold,p=Math.min(H.max,A.v*H.k);
    if(h523('hold|'+P.id+'|'+s.year)<p){
     s.pending.splice(i,1);
     (st523().hold??={})[P.id]=t523();
     rec523(fill523(X523.att.holdTitle,{N:P}),fill523(pick523(X523.att.hold,'hold|'+P.id+'|'+s.year),{N:P,W:attParts523(A)||X523.att.parts.years}));
    }
   }
  }
 }catch(e){console.error(e);}
 return out;
};
// Расставание: тоска по привязанности.
if(B523.endPair27579)endPair27579=function(P,...r){
 let a=0;try{if(live523()&&P)a=att523(P).v;}catch(e){a=0;}
 const out=B523.endPair27579.call(this,P,...r);
 try{
  if(a>=C523.att.miss.min&&live523()){
   const M=C523.att.miss.months,T=t523(),m=Math.round(M[0]+(M[1]-M[0])*Math.min(1,a/100));
   st523().miss={id:P.id,t:T,v:a,until:T+m};
   const c=rd523()?.c?.[P.id];if(c&&c.st==='on')c.st='end';
  }
 }catch(e){console.error(e);}
 return out;
};
function missPart523(){
 if(Z523.mute||!live523()||fin523(s.age)<16)return 0;
 const m=rd523()?.miss;if(!m)return 0;
 const T=t523(),L=fin523(m.until)-fin523(m.t);
 if(T>=m.until||L<=0)return 0;
 if(partner523()&&partner523().id!==m.id&&T-fin523(m.t)>2)return r523(-Math.min(C523.att.miss.max,m.v/25)*(m.until-T)/L/2);
 return r523(-Math.min(C523.att.miss.max,m.v/25)*(m.until-T)/L);
}
window.missPart523=missPart523;
if(B523.moodBase27545)moodBase27545=function(...a){
 const T=B523.moodBase27545.apply(this,a);
 try{return T+missPart523();}catch(e){console.error(e);return T;}
};
if(B523.moodParts351)moodParts351=function(...a){
 const R1=B523.moodParts351.apply(this,a);
 try{
  if(!R1||!Array.isArray(R1.rows))return R1;
  const v=missPart523();if(!v)return R1;
  Z523.mute=true;let R0;try{R0=B523.moodParts351.apply(this,a);}finally{Z523.mute=false;}
  if(!R0||!Array.isArray(R0.rows))return R1;
  const rows=R0.rows.filter(r=>r.k!=='rest');
  rows.push({k:'miss523',label:X523.att.mood,v});
  const rest=fin523(R1.T)-rows.reduce((n,r)=>n+r.v,0);
  if(Math.abs(rest)>1e-9)rows.push({k:'rest',label:(R0.rows.find(r=>r.k==='rest')||{}).label||'Прочее',v:rest});
  return {T:R1.T,rows};
 }catch(e){console.error(e);return R1;}
};

// ======================= Карточка: «Чувства» =======================
function cardRows523(p){
 const rows=[];if(!p||!s||typeof fact20!=='function')return rows;
 const c=nsaOf523(p.id);
 if(c){
  const N=X523.nsa;
  rows.push(fact20(N.card,fill523(N.cardV,{D:since523(c.t0)})+(c.love==='p'?fill523(N.cardLoveP,{N:p}):c.love==='h'?N.cardLoveH:'')));
 }
 if(partner523()?.id===p.id){
  const a=att523(p),W=attParts523(a);
  rows.push(fact20(X523.att.card,attWord523(a.v)+(W?' — '+W:'')));
 }
 const m=rd523()?.miss;
 if(m&&m.id===p.id&&t523()<m.until)rows.push(fact20(X523.att.missCard,fill523(X523.att.missV,{D:month523(m.until)})));
 return rows;
}
if(B523.personSections42)personSections42=function(p,...r){
 const sections=B523.personSections42.call(this,p,...r);
 try{
  if(live523()&&Array.isArray(sections)&&p&&p.alive!==false&&fin523(s.age)>=16){
   const rows=cardRows523(p);
   if(rows.length){
    const title=typeof T87==='object'&&T87.card?.title||'Чувства';
    const sec=sections.find(x=>x&&x.title===title);
    if(sec&&Array.isArray(sec.rows))sec.rows.push(...rows);
    else if(typeof section20==='function')sections.push(section20(title,rows));
   }
  }
 }catch(e){console.error(e);}
 return sections;
};

// ======================= 3. К родителям партнёра =======================
function custom523(P){
 const row=(typeof inlaw523Country==='object'&&inlaw523Country[P?.country])||inlaw523Def;
 return {share:fin523(P?.gender==='f'?row.f:row.m),c:row.c};
}
window.custom523=custom523;
function atPar523(P){try{return typeof atParents377==='function'&&atParents377(P);}catch(e){return false;}}
// Можно ли предложить переезд к родителям партнёра (кнопка вообще): нынешний партнёр, живёт с родителями, здесь так живут.
function inlawShown523(P){
 if(!live523()||!P||P.cohabit||partner523()?.id!==P.id||fin523(s.age)<C523.age)return false;
 return custom523(P).share>=C523.inlaw.gate&&atPar523(P);
}
// Прежняя машинерия 377 на время вызова: «живёт с родителями» — не запрет, нужна ещё комната родителей, шанс — с обычаем,
// слова — свои. Z523.on — чей это переезд (для settle377: s.housing.inlaw523).
function withInlaw523(P,fn){
 const A=typeof atParents377==='function'?atParents377:null,N=typeof need377==='function'?need377:null,O=typeof toPartnerOdds377==='function'?toPartnerOdds377:null;
 const T=typeof move377T==='object'?move377T:null,keep={},sw=X523.inlaw.t377,prev=Z523.on;
 if(A)atParents377=function(q,...r){return q&&q.id===P.id?false:A.call(this,q,...r);};
 if(N)need377=function(q,...r){return N.call(this,q,...r)+(q&&q.id===P.id?C523.inlaw.rooms:0);};
 if(O)toPartnerOdds377=function(q,o,...r){const x=O.call(this,q,o,...r);return q&&q.id===P.id?inlawOdds523(q,x):x;};
 // Подпись кнопки согласия 377 берёт T.ask как есть (без fill377) — род партнёра подставляем сразу, иначе на кнопке
 // «{его|её}», а inlawMenu523 не узнаёт кнопку и согласие уходит прежним путём (запрет «живёт с родителями»).
 if(T)for(const k of Object.keys(sw)){keep[k]=T[k];T[k]=k==='ask'?fill523(sw[k],{N:P}):sw[k];}
 Z523.on={pid:P.id};
 try{return fn();}
 finally{
  if(A)atParents377=A;if(N)need377=N;if(O)toPartnerOdds377=O;
  if(T)for(const k of Object.keys(keep))T[k]=keep[k];
  Z523.on=prev;
 }
}
function inlawOdds523(P,x){
 const I=C523.inlaw,cs=custom523(P),help=[...(x.help||[])],hurt=[...(x.hurt||[])];
 if(cs.share>=.3)help.push(X523.inlaw.help);else if(cs.share<.2)hurt.push(X523.inlaw.hurt);
 const p=cl523(x.p*(I.mul+I.share*cs.share),typeof move377Cfg==='object'?move377Cfg.odds.lo:.05,typeof move377Cfg==='object'?move377Cfg.odds.hi:.95);
 return {p:r523(p),help,hurt};
}
function inlawWhy523(P){
 const W=X523.inlaw.why;
 if(!P)return W.noPartner;
 if(custom523(P).share<C523.inlaw.gate)return W.custom;
 if(!atPar523(P))return fill523(W.notParents,{N:P});
 if(typeof toPartnerWhy377!=='function')return W.custom;
 return withInlaw523(P,()=>toPartnerWhy377(P));
}
window.inlawWhy523=inlawWhy523;
function inlawP523(P){return withInlaw523(P,()=>toPartnerOdds377(P).p);}
window.inlawP523=inlawP523;
function inlawLabel523(P){return fill523(X523.inlaw.btn,{N:P});}
// Окно — прежнее окно 377 («Переехать к партнёру · Имя») со своими словами; кнопка согласия — наш вызов.
function inlawMenu523(id,back){
 const P=liv523(id);if(!P||typeof toPartnerMenu377!=='function')return;
 const ask=fill523(X523.inlaw.t377.ask,{N:P});
 return withInlaw523(P,()=>once523(t=>String(t).startsWith(fill523(X523.inlaw.t377.title,{N:P})),(t,text,opts)=>({opts:opts.map(o=>o&&String(o.label||'')===ask?{...o,fn:()=>inlawAsk523(id)}:o)}),
  ()=>toPartnerMenu377(id,back)));
}
function inlawAsk523(id){
 const P=liv523(id);if(!P||typeof toPartnerAsk377!=='function')return false;
 const T=t523();
 const out=withInlaw523(P,()=>toPartnerAsk377(id,{}));
 try{
  const n=s.lease27576;if(n&&n.to==='partner377'&&n.pid===P.id&&n.t0===T)n.inlaw523=1;
  const z=s.move377;
  if(z?.far?.pid===P.id&&z.far.t===T)z.far.inlaw523=1;
  if(z?.wait?.pid===P.id)z.wait.inlaw523=1;
  save();
 }catch(e){console.error(e);}
 return out;
}
window.inlawMenu523=inlawMenu523;window.inlawAsk523=inlawAsk523;
// Кнопка 377 (разговор, быт, «Обсудить совместную жизнь»): партнёр живёт с родителями, а здесь так принято — наша.
if(B523.opt377)opt377=function(P,label,...r){
 try{
  if(inlawShown523(P)&&!(typeof farOk377==='function'&&farOk377(P))){
   const why=inlawWhy523(P),hint=why||(typeof move377T==='object'?fill523(move377T.askHint,{X:pct523(inlawP523(P))}):'');
   const o={label:inlawLabel523(P),hint,fn:()=>inlawMenu523(P.id)};
   if(why){o.disabled=true;o.why=why;}
   return o;
  }
 }catch(e){console.error(e);}
 return B523.opt377.call(this,P,label,...r);
};
// Переехали: живёте у родителей партнёра — отметка, родители — в вашем городе.
if(B523.settle377)settle377=function(P,...r){
 const out=B523.settle377.call(this,P,...r);
 try{
  if(Z523.on&&P&&Z523.on.pid===P.id&&s.housing?.mode==='host'&&s.housing.occupant===P.id){
   s.housing.inlaw523={pid:P.id,t:t523(),cc:s.country};
   const city=residenceCity();
   try{for(const q of (typeof inlawParents339==='function'?inlawParents339(P):[]))if(q.alive!==false&&q.country===s.country)q.city18=city;}catch(e){}
  }
 }catch(e){console.error(e);}
 return out;
};
if(B523.wait377)wait377=function(...a){
 const w=s?.move377?.wait;
 if(w?.inlaw523){const P=liv523(w.pid);if(P)return withInlaw523(P,()=>B523.wait377.apply(this,a));}
 return B523.wait377.apply(this,a);
};
if(B523.leaseMonth27576)leaseMonth27576=function(...a){
 const n=s?.lease27576;
 if(n&&n.to==='partner377'&&n.inlaw523){const P=liv523(n.pid);if(P)return withInlaw523(P,()=>B523.leaseMonth27576.apply(this,a));}
 return B523.leaseMonth27576.apply(this,a);
};
if(B523.finishMove16)finishMove16=function(t,...r){
 const f=s?.move377?.far;
 if(f?.inlaw523&&t&&t.basis==='family'&&t.source===f.pid){const P=liv523(f.pid);if(P)return withInlaw523(P,()=>B523.finishMove16.call(this,t,...r));}
 return B523.finishMove16.call(this,t,...r);
};
// Родителей партнёра 339 заводит, когда вы живёте вместе: живёте у них — они в вашем городе.
if(B523.pfCity339)pfCity339=function(P,cc,...r){
 // Только в вашей стране: родители, которых 339 заводит в стране рождения партнёра, живут там (город — той страны).
 try{if(P&&cc===s?.country&&s.housing?.inlaw523?.pid===P.id&&s.housing.mode==='host'&&s.housing.occupant===P.id)return residenceCity();}catch(e){}
 return B523.pfCity339.call(this,P,cc,...r);
};
function inlawHome523(){
 const h=s?.housing,m=h?.inlaw523;
 if(!m||!h.active||h.mode!=='host'||h.occupant!==m.pid)return null;
 const P=liv523(m.pid);return P&&partner523()?.id===P.id?P:null;
}
window.inlawHome523=inlawHome523;
if(B523.lines27514)lines27514=function(...a){
 const L=B523.lines27514.apply(this,a);
 try{const P=on523()?inlawHome523():null;if(P){const r=(L.out||[]).find(l=>l.id==='rent');if(r)r.label=fill523(X523.inlaw.rentLabel,{N:P});}}catch(e){console.error(e);}
 return L;
};
// Сцены под одной крышей.
function pars523(P){
 let L=[];try{L=typeof inlawParents339==='function'?inlawParents339(P):[];}catch(e){L=[];}
 return L.filter(q=>q&&q.alive!==false&&q.country===s.country).sort((a,b)=>(a.gender==='f'?0:1)-(b.gender==='f'?0:1));
}
function kidsHome523(){try{return (s.people||[]).some(p=>p&&p.alive!==false&&fin523(p.age)<18&&typeof ownChild53==='function'&&ownChild53(p)&&(typeof childLocal55!=='function'||childLocal55(p)));}catch(e){return false;}}
function inlawMonth523(z,T){
 const m=s.housing?.inlaw523;
 const P=inlawHome523();if(!P||!m)return false;
 const S=C523.inlaw.scene,sc=z.sc??={n:0,seen:{}};
 if(fin523(sc.n)>=S.max||T-fin523(m.t)<S.after||queued523()||(s.pending||[]).length)return false;
 const gap=S.gap[0]+Math.floor(h523('scg|'+fin523(sc.n))*(S.gap[1]-S.gap[0]+1));
 if(sc.last!=null&&T-sc.last<gap)return false;
 const par=pars523(P)[0];if(!par)return false;
 const keys=Object.keys(X523.inlaw.sc).filter(k=>!sc.seen[k]&&(X523.inlaw.sc[k].need!=='kids'||kidsHome523()));
 if(!keys.length)return false;
 if(h523('sc|'+T)>=S.p*freq523())return false;
 keys.sort((a,b)=>h523('so|'+a)-h523('so|'+b));
 s.pending.push({type:'rel523',k:'mil',sc:keys[0],n:par.id,pid:P.id,t:T});
 return true;
}

// ======================= Окна очереди =======================
function skip523(){
 s.pending.shift();try{save();}catch(e){}
 if(s.pending.length)return resolvePending();
 if(!$('#modal').open&&typeof settleChoice==='function'){window.__gateRestore277=1;try{settleChoice();}finally{window.__gateRestore277=0;}return;}
 try{render();}catch(e){}
}
function done523(q,fn){return (...x)=>{if(s.pending[0]!==q)return;s.pending.shift();try{fn(...x);}catch(e){console.error(e);}try{save();}catch(e){}};}
function card523(title,sub,opts,nMain){
 if(typeof nextCard273!=='undefined'){
  nextCard273={kind:'rel523',area:X523.tag,build:()=>({rows:[],need:[],more:[],main:opts.slice(0,nMain).map(o=>o.label),foot:opts.slice(nMain).map(o=>o.label),text:false,sub,mainSecondary:true,moreHint:''})};
  try{return show(title,'',opts);}finally{nextCard273=null;}
 }
 return show(title,sub,opts);
}
function openWin523(q){
 if(!s||s.dead||!live523())return skip523();
 const z=st523(),T=t523();
 if(q.k==='mil')return milWin523(q,z,T);
 const P=liv523(q.n);
 if(!P)return skip523();
 const N=X523.nsa;
 if(q.k==='offer'){
  if(nsaWhy523(P))return skip523();
  let pw='';try{pw=typeof relationshipReasons63==='function'?relationshipReasons63(P).join('; '):'';}catch(e){}
  const opts=[
   {label:N.offerYes,noTry351:true,fn:done523(q,()=>{nsaStart523(P,'offer');rec523(fill523(N.yesTitle,{N:P}),fill523(pick523(N.yes,'yes|'+P.id+'|'+T),{N:P}));})},
   {label:N.offerPair,disabled:!!pw,why:pw||undefined,hint:pw||undefined,noTry351:true,fn:done523(q,()=>{if(typeof askPair316==='function')askPair316(P.id);})},
   {label:N.offerNo,noTry351:true,fn:done523(q,()=>{z.retry[P.id]=T+C523.nsa.retry;rel523(P,{affection:-2});rec523(fill523(N.noTitle,{N:P}),fill523(N.offerNoText,{N:P}),'rel523o');})}
  ];
  return card523(fill523(N.offerTitle,{N:P}),fill523(N.offerText,{N:P}),opts,2);
 }
 const c=nsaOf523(P.id);
 if(!c||partner523())return skip523();
 if(q.k==='loveP'){
  c.love='p';c.lw=null;
  const stay=h523('keep|'+P.id+'|'+q.t)<C523.nsa.stay;
  const opts=[
   {label:N.loveYes,noTry351:true,fn:done523(q,()=>{const w=makePair523(P);if(w)rec523(fill523(N.yesTitle,{N:P}),fill523(N.pairFail,{N:P,Y:w}),'rel523o');})},
   {label:N.loveKeep,noTry351:true,fn:done523(q,()=>{
    rel523(P,{strain:C523.nsa.hurt.strain,affection:C523.nsa.hurt.aff});
    if(stay)rec523(fill523(N.yesTitle,{N:P}),fill523(N.keepStay,{N:P}));
    else{nsaEnd523(P,'keep');rec523(fill523(N.endTitle,{N:P}),fill523(N.keepGo,{N:P}));}
   })},
   {label:N.loveEnd,noTry351:true,fn:done523(q,()=>{nsaEnd523(P,'you');rel523(P,{strain:C523.nsa.hurt.strain,affection:C523.nsa.hurt.aff});rec523(fill523(N.endTitle,{N:P}),fill523(N.endHurt,{N:P}));})}
  ];
  return card523(fill523(N.loveP,{N:P}),fill523(N.loveText,{N:P}),opts,2);
 }
 if(q.k==='loveH'){
  c.lw=null;
  const p=sayOdds523(P),ok=h523('say|'+P.id+'|'+q.t)<p,quit=h523('sayq|'+P.id+'|'+q.t)<.3;
  const opts=[
   {label:N.sayBtn,hint:fill523(N.sayHint,{P:pct523(p)}),noTry351:true,fn:done523(q,()=>{
    if(ok){const w=makePair523(P);rec523(fill523(N.yesTitle,{N:P}),w?fill523(N.pairFail,{N:P,Y:w}):fill523(N.pairText,{N:P}));return;}
    c.love='h';mood523(-C523.nsa.hurt.mood);
    if(quit){nsaEnd523(P,'say');rec523(fill523(N.endTitle,{N:P}),fill523(N.sayNoEnd,{N:P}));}
    else rec523(fill523(N.yesTitle,{N:P}),fill523(N.sayNo,{N:P}));
   })},
   {label:N.silent,noTry351:true,fn:done523(q,()=>{c.love='h';mood523(-1);rec523(fill523(N.yesTitle,{N:P}),fill523(N.silentText,{N:P}),'rel523o');})},
   {label:N.stop,noTry351:true,fn:done523(q,()=>{nsaEnd523(P,'stop');mood523(-1);rec523(fill523(N.endTitle,{N:P}),fill523(N.stopText,{N:P}));})}
  ];
  return card523(fill523(N.loveH,{N:P}),fill523(N.loveHText,{N:P}),opts,2);
 }
 return skip523();
}
window.openWin523=openWin523;
function sayOdds523(P){
 const S=C523.nsa.say;
 return r523(cl523(S.base+(fin523(P.inner?.affection,50)-50)*S.aff+(want523(P)-50)*S.want,S.lo,S.hi));
}
window.sayOdds523=sayOdds523;
function roleLabel523(par){try{return typeof kinLabel2757==='function'?kinLabel2757(par):par.role;}catch(e){return par.role||'';}}
function milWin523(q,z,T){
 const P=inlawHome523(),par=liv523(q.n),S=X523.inlaw.sc[q.sc];
 if(!P||!par||!S||P.id!==q.pid)return skip523();
 const sc=z.sc??={n:0,seen:{}};
 if(!q.shown523){q.shown523=T;sc.seen[q.sc]=T;sc.n=fin523(sc.n)+1;sc.last=T;}
 const R=roleLabel523(par),o0={N:P,R,r:R?R.charAt(0).toLowerCase()+R.slice(1):R,M:par.name,g:par.gender,g2:P.gender};
 const opts=S.o.map((O,i)=>{
  const pp=Number.isFinite(O.p)?O.p:null,key='mil|'+q.sc+'|'+q.t+'|'+i;
  return {label:fill523(O.l,{...o0,P:pp!=null?pct523(pp):''}),noTry351:true,fn:done523(q,()=>{
   const X=pp!=null?(h523(key)<pp?O.ok:O.no):O;
   if(X.par)rel523(par,X.par);
   if(X.pt)rel523(P,X.pt,'home');
   if(X.mood)mood523(X.mood);
   rec523(fill523(X523.inlaw.scTitle,o0),fill523(X.r,o0),'rel523o');
  })};
 });
 return card523(fill523(X523.inlaw.scTitle,o0),fill523(S.text,o0),opts,2);
}

// ======================= Месяц, «Найти действие», продолжение =======================
function monthAll523(){
 if(!live523())return;
 const T=t523();
 const z=rd523();
 if(z&&z.mt===T)return;
 const zz=st523();zz.mt=T;
 if(zz.miss&&T>=fin523(zz.miss.until))delete zz.miss;
 const h=s.housing,m=h?.inlaw523;
 if(m&&(!h.active||h.mode!=='host'||h.occupant!==m.pid))delete h.inlaw523;
 nsaEnds523(zz,T);
 // Окна 523 ждут чужих семейных окон (в очереди и у шлюза), как те ждут окна 523.
 if(queued523()||(s.pending||[]).length||famWait523())return;
 if(inlawMonth523(zz,T))return;
 nsaWins523(zz,T);
}
if(B523.autonomousMonth)autonomousMonth=function(...a){
 const out=B523.autonomousMonth.apply(this,a);
 try{monthAll523();}catch(e){window.__err523=String(e&&e.stack||e);console.error(e);}
 return out;
};
if(B523.actionCatalog24)actionCatalog24=function(...args){
 const list=B523.actionCatalog24.apply(this,args);
 try{
  if(on523()&&Array.isArray(list)&&s&&!s.dead){
   const P=partner523(),I=X523.inlaw;
   const why=!P?I.why.noPartner:inlawShown523(P)?inlawWhy523(P):custom523(P).share<C523.inlaw.gate?I.why.custom:P.cohabit?(typeof move377T==='object'?move377T.why.together:I.why.noPartner):fill523(I.why.notParents,{N:P});
   list.push({id:'inlaw523',group:'Жильё',label:I.find,keywords:I.findWords,reason:why,fn:()=>{const Q=partner523();if(Q)inlawMenu523(Q.id);}});
  }
 }catch(e){console.error(e);}
 return list;
};
if(B523.transformLife274)transformLife274=function(F,O,...r){
 const out=B523.transformLife274.call(this,F,O,...r);
 try{if(F&&F!==O&&typeof F==='object'){delete F.rel523;if(F.housing?.inlaw523)delete F.housing.inlaw523;}}catch(e){}
 return out;
};
// Окно 523 — семейное для 445–452 (cfg478.fam), ключ записей 523 — весь заголовок (cfg478.key).
try{
 if(typeof cfg478==='object'&&cfg478){
  if(cfg478.fam instanceof RegExp&&!/rel523/.test(cfg478.fam.source))cfg478.fam=new RegExp(cfg478.fam.source.replace(/\)\$$/,'|rel523)$'));
  if(Array.isArray(cfg478.key))for(const k of ['rel523','rel523o'])if(!cfg478.key.includes(k))cfg478.key.push(k);
 }
}catch(e){console.error(e);}
// Сборки со своим списком семейных окон (не через cfg478.fam) тоже ждут окна 523 — как 497 и 498 сделали для своих.
function famHas523(){try{return on523()&&queued523();}catch(e){return false;}}
try{
 const reAdd=re=>{try{return on523()&&re instanceof RegExp&&!/rel523/.test(re.source)?new RegExp(re.source.replace(/\)\$$/,'|rel523)$')):re;}catch(e){return re;}};
 if(typeof busyRe363==='function'){const b=busyRe363;busyRe363=function(...a){return reAdd(b.apply(this,a));};}
 if(typeof busyRe446==='function'){const b=busyRe446;busyRe446=function(...a){return reAdd(b.apply(this,a));};}
 if(typeof busyRe498==='function'){const b=busyRe498;busyRe498=function(...a){return reAdd(b.apply(this,a));};}
 if(typeof famWaits390==='function'){const b=famWaits390;famWaits390=function(...a){return b.apply(this,a)||famHas523();};}
 if(typeof famWaits410==='function'){const b=famWaits410;famWaits410=function(...a){return b.apply(this,a)||famHas523();};}
 if(typeof famWaits459==='function'){const b=famWaits459;famWaits459=function(...a){return b.apply(this,a)||famHas523();};}
 if(typeof famWaits494==='function'){const b=famWaits494;famWaits494=function(...a){return b.apply(this,a)||famHas523();};}
 if(typeof famWaits495==='function'){const b=famWaits495;famWaits495=function(...a){return b.apply(this,a)||famHas523();};}
 if(typeof waitsRe342==='function'&&typeof famRe342!=='undefined'){const b=waitsRe342;waitsRe342=function(re,...a){return b.call(this,re,...a)||(re===famRe342&&famHas523());};}
 if(typeof waitsRe379==='function'&&typeof famRe379!=='undefined'){const b=waitsRe379;waitsRe379=function(re,...a){return b.call(this,re,...a)||(re===famRe379&&famHas523());};}
 if(typeof waitsRe477==='function'&&typeof famRe477!=='undefined'){const b=waitsRe477;waitsRe477=function(re,...a){return b.call(this,re,...a)||(re===famRe477&&famHas523());};}
 if(typeof waits499a==='function'&&typeof famRe499a!=='undefined'){const b=waits499a;waits499a=function(re,...a){return b.call(this,re,...a)||(re===famRe499a&&famHas523());};}
}catch(e){console.error(e);}
