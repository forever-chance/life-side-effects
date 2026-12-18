'use strict';
// 275.86 «Отношения II: ссоры и уговоры» (пункт 20 бэклога 05.12). Числа и тексты — fixes27586-data.js, копия текстов
// для владелицы — docs/plans/quarrels/texts-quarrels.md. Окна очереди открывает fixes27586-win.js (до шлюза 277b).
//  1. Нити ссор: у ссоры есть тема — причина, по которой росло напряжение (записи 275.47 p.why27547), — и история
//     (P.q27586.th[тема]: сколько раз, когда, чем кончилось). Окно «Ссора · Имя» (первая о том, что отдалились, —
//     прежнее «Мы вообще видимся?», которое раньше не приходило): договориться, извиниться, настоять, отложить.
//  2. Слово проверяется: договорённость в ссоре и «Согласиться сократить» / «Попросить помочь бросить» в разговоре о
//     привычке — проверка через 3 месяца по тому, что игра хранит (встречи, сверхурочные, режим привычки, образ жизни,
//     доля домашних дел); нарушенное всплывает в следующей ссоре («Ты обещал в марте…»), второе подряд — дороже и
//     трещина: потолок доверия ниже.
//  3. Ссоры не слово в слово: пьяная ссора habits261, разговор о привычке — реплики по номеру разговора, без повтора.
//  4. «Уговорить» — одна функция persuade27586 (шанс по образцу 316, число на кнопке = бросок h2752): цена — память и
//     скрытая обида человека, который уступил (всплывёт в ссоре), кредит уступок, повтор раньше трёх месяцев — доверие.
//  5. Отговорить от ухода: «… уходит» раз в год (chapter.js annualLife) — теперь окно «… хочет уйти»: уговорить
//     (пауза — компромисс), семейный психолог 275.85, отпустить.
//  6. Переезд партнёра за границу (окно npcMove): уговорить остаться, отложить на год, выбрать страну вместе.
// Отрисовка ничего не пишет; случайные числа игры не тратятся (h2752; rel — под своим генератором).
const B27586={};
for(const k of ['autonomousMonth','annualLife','finishTask','rel','resolvePending','concern261','drinkEvent261'])
 B27586[k]=typeof window[k]==='function'?window[k]:null;
const C86=cfg27586,T86=T27586;
function t86(){return s?.clock?.ticks??0;}
function h86(k){return typeof h2752==='function'?h2752('27586|'+k):.5;}
function cl86(x,a,b){return Math.max(a,Math.min(b,x));}
function r486(x){return Math.round(x*1e4)/1e4;}
function fin86(v){v=Number(v);return Number.isFinite(v)?v:0;}
function calm86(key,fn){
 const keep=Math.random;let a=(Math.floor(h86('calm|'+key)*4294967296))>>>0;
 Math.random=function(){a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return((t^(t>>>14))>>>0)/4294967296;};
 try{return fn();}finally{Math.random=keep;}
}
function rel86(p,d,why){
 if(!p||p.alive===false)return;
 calm86('rel|'+p.id+'|'+t86()+'|'+Object.keys(d).join(','),()=>{
  if(why&&typeof withCause27547==='function')withCause27547(why,rel,null,[p,d]);else rel(p,d);
 });
}
// Разметка: [м|ж] — герой, <м|ж> — человек N; подстановки {N} {X} {M} {F} {D} {C} {Q} {P} {Y} {W} {Z}.
function tx86(str,v={}){
 const N=v.N&&typeof v.N==='object'?v.N:null;
 return String(str??'')
  .replace(/\[([^\[\]|]*)\|([^\[\]|]*)\]/g,(m,a,b)=>s?.gender==='f'?b:a)
  .replace(/<([^<>|]*)\|([^<>|]*)>/g,(m,a,b)=>N?.gender==='f'?b:a)
  .replace(/\{([A-Z]{1,2})\}/g,(m,k)=>{const x=v[k];if(x&&typeof x==='object')return x.name||'';return x??'';});
}
function partner86(){try{return currentPartner()||null;}catch(e){return null;}}
function person86(id){return (s?.people||[]).find(p=>p&&p.id===id)||null;}
function inM86(t){try{if(typeof inMonth273==='function')return inMonth273(t);}catch(e){}return 'в '+(s?.year??'')+' году';}
function money86(x){return typeof money==='function'?money(Math.round(fin86(x))):String(Math.round(fin86(x)));}
function pct86(x){return String(Math.round(x*100));}
// Запись дела, которое вы сами затеяли (проверка слова, итог паузы), — как итог запланированного: без «раз в полгода».
function rec86(title,text,tag='Отношения',own=false){
 if(own&&typeof ctx277!=='undefined'&&Array.isArray(ctx277)){ctx277.push('finishTask');try{return log(title,text,tag,true);}finally{ctx277.pop();}}
 return log(title,text,tag,true);
}
function remember86(p,t){try{if(typeof remember==='function')remember(p,t);}catch(e){}}
// Черты 277.2 (ключи — fixes27586-data.js, по одному знаку на ключ).
(function traits86(){
 if(typeof traitKeys2772!=='object'||typeof traitFx2772!=='object')return;
 for(const [k,m] of Object.entries(quarrels27586Traits)){
  traitKeys2772[k]??={type:'add',lim:k==='quarrel.often'||k==='quarrel.rare'?[0,.5]:k==='quarrel.grudge'?[0,.6]:[0,.15]};
  for(const [id,v] of Object.entries(m))(traitFx2772[id]??={})[k]=v;
 }
})();
function tr86(p,key){if(!p||!p.character43||typeof trait2772!=='function')return 0;try{return fin86(trait2772(p,key));}catch(e){return 0;}}
function freq86(){try{return typeof freq277==='function'?freq277('quarrel27586'):1;}catch(e){return 1;}}

// ---------- Состояние человека ----------
// P.q27586 заводит только месяц или кнопка; отрисовка и окна читают q86r.
function q86(P){
 const x=P.q27586??={th:{},pr:[],gr:[],per:{},cr:0};
 if(!x.th||typeof x.th!=='object')x.th={};
 for(const k of ['pr','gr'])if(!Array.isArray(x[k]))x[k]=[];
 if(!x.per||typeof x.per!=='object')x.per={};
 x.cr=fin86(x.cr);
 return x;
}
function q86r(P){
 const x=P?.q27586;
 if(!x||typeof x!=='object')return {th:{},pr:[],gr:[],per:{},cr:0};
 return {...x,th:x.th||{},pr:Array.isArray(x.pr)?x.pr:[],gr:Array.isArray(x.gr)?x.gr:[],per:x.per||{},cr:fin86(x.cr)};
}
function credit86(P,d){const x=q86(P),m=C86.credit.max;x.cr=Math.round(cl86(x.cr+d,-m,m)*100)/100;}
function grudge86(P,what,extra){const x=q86(P);x.gr.push({t:t86(),what,x:extra??null});if(x.gr.length>6)x.gr.splice(0,x.gr.length-6);}
function grudgeLive86(P){
 const x=q86r(P),t=t86(),m=C86.quarrel.grudgeMonths*(1+tr86(P,'quarrel.grudge'));
 for(let i=x.gr.length-1;i>=0;i--){const g=x.gr[i];if(!g.u&&t-g.t>=1&&t-g.t<=m)return g;}
 return null;
}
// Трещина: потолок доверия ниже (rel ниже его не пустит), со временем поднимается.
function crack86(P){
 const x=q86(P),C=C86.crack;
 x.cap=Math.max(C.min,(Number.isFinite(x.cap)?x.cap:100)-C.step);x.ck=t86();
 capTrust86(P);
}
function capTrust86(P){
 const cap=P?.q27586?.cap;
 if(!Number.isFinite(cap)||!P.inner||!(P.inner.trust>cap))return;
 P.inner.trust=cap;P.bond=Math.round(fin86(P.inner.affection)*.6+cap*.4);P.lastBond=P.bond;
}

// ---------- 4. «Уговорить» ----------
// Чистая: шанс и исход (бросок h2752 по ключу попытки). what — quarrel, stay, move, delay, country.
function persuade27586(p,what,o={}){
 const P=C86.persuade,I=p?.inner||{},x=q86r(p),t=t86();
 const per=x.per[what]||{t:-99,n:0};
 let imp=(P.imp[what]??.1)+fin86(o.imp);
 if(what==='stay')imp+=P.stayStep*fin86(per.n);
 let y=P.base+fin86(I.trust??50)/200+fin86(I.affection??50)/250-fin86(I.strain)/150-imp
  +cl86(x.cr,-C86.credit.max,C86.credit.max)*P.credit+(P.shift[what]||0)+fin86(o.shift);
 y=cl86(y,P.min,P.max);
 y=cl86(y*(1+tr86(p,'persuade.yield')-tr86(p,'persuade.firm')),P.min,P.max);
 const comp=(1-y)*(o.comp??P.comp[what]??0);
 const r=h86('per|'+what+'|'+(o.key??'')+'|'+(p?.id||'')+'|'+t+'|'+fin86(per.n));
 return {what,yes:r486(y),comp:r486(comp),no:r486(Math.max(0,1-y-comp)),r,out:r<y?'yes':r<y+comp?'comp':'no',again:t-fin86(per.t)<P.again,n:fin86(per.n)};
}
function split86(res){const y=Math.round(res.yes*100),w=Math.round(res.comp*100);return {Y:String(y),W:String(Math.max(0,w)),Z:String(Math.max(0,100-y-w))};}
// Попытка состоялась: счётчик, цена повтора, обида уступившего, кредит уступок.
function commitPersuade86(p,res,extra){
 const x=q86(p);
 x.per[res.what]={t:t86(),n:res.n+1};
 if(res.again)rel86(p,{trust:-C86.persuade.againTrust});
 if(res.out==='yes'){credit86(p,-C86.credit.yes);grudge86(p,res.what,extra);}
 else if(res.out==='comp')credit86(p,-C86.credit.comp);
}
window.persuade27586=persuade27586;
window.commitPersuade27586=commitPersuade86;

// ---------- 2. Слово ----------
function heroHabit86(){
 const H=s?.habits78;if(!H)return null;
 let best=null,bv=0;
 for(const k of ['drink','smoke']){const v=fin86(H[k]?.strength);if(v>bv){best=k;bv=v;}}
 return bv>=1?best:null;
}
function dealKind86(topic){
 if(topic==='work'&&s.job)return 'work';
 if(topic==='habit'&&heroHabit86())return 'habit';
 if(topic==='money')return 'money';
 if(topic==='home'){try{if(typeof householdDeal54==='function'&&householdDeal54())return 'home';}catch(e){}}
 return 'time';
}
function addPromise86(P,o){
 const x=q86(P),t=t86();
 const pr={t,due:t+C86.promise.due,st:'open',k:o.k,topic:o.topic||o.k,by:o.by||'quarrel'};
 if(o.hk)pr.hk=o.hk;
 if(o.k==='work')pr.w0=fin86(s.workHours);
 if(o.partner)pr.pt=1;
 x.pr.push(pr);
 if(x.pr.length>C86.promise.keep)x.pr.splice(0,x.pr.length-C86.promise.keep);
 return pr;
}
function lastBroken86(P,k){
 const x=q86r(P),t=t86();
 for(let i=x.pr.length-1;i>=0;i--){const p=x.pr[i];if(p.st==='broken'&&t-p.t<=24&&(!k||p.k===k))return p;}
 return null;
}
function keptPr86(P,pr){
 switch(pr.k){
  case 'time':return !!pr.met;
  case 'work':return !pr.ot&&(!s.job||fin86(s.workHours)<=fin86(pr.w0)+.5);
  case 'habit':{const h=s.habits78?.[pr.hk];return !h||fin86(h.strength)<1||h.mode==='limit'||h.mode==='pause';}
  case 'money':return (s.lifestyle282?.level||'usual')==='modest';
  case 'home':{let a=null;try{a=householdDeal54();}catch(e){}return a?fin86(a.chores)>=.5:null;}
 }
 return true;
}
function promiseMonth86(){
 const t=t86();
 for(const P of s.people||[]){
  const prs=P?.q27586?.pr;if(!Array.isArray(prs)||!prs.some(p=>p.st==='open'))continue;
  for(const pr of prs){
   if(pr.st!=='open'||t<pr.due)continue;
   if(P.alive===false||pr.pt&&partner86()?.id!==P.id){pr.st='void';continue;}
   const k=keptPr86(P,pr);
   if(k===null){pr.st='void';continue;}
   const F=pr.hk?T86.habitWord[pr.hk]:'';
   if(k){
    pr.st='kept';pr.ct=t;
    rel86(P,{trust:C86.promise.kept.trust,strain:-C86.promise.kept.strain});
    remember86(P,'вы сдержали слово');
    rec86(tx86(T86.kept.title,{N:P}),tx86(T86.kept.text[pr.k]||T86.kept.text.time,{N:P,M:inM86(pr.t),F}),'Отношения',true);
   }else{
    const prev=prs.filter(p=>p!==pr&&p.st==='broken'&&t-p.ct<=24).length;
    pr.st='broken';pr.ct=t;
    const mul=prev?C86.promise.again:1;
    rel86(P,{trust:-Math.round(C86.promise.broken.trust*mul)},null);
    rel86(P,{strain:Math.round(C86.promise.broken.strain*mul)},pr.topic==='other'?null:pr.topic);
    remember86(P,'слово не сдержано');
    let text=tx86(T86.broken.text[pr.k]||T86.broken.text.time,{N:P,M:inM86(pr.t),F});
    if(prev){crack86(P);text+=' '+tx86(T86.broken.again,{N:P});}
    rec86(tx86(T86.broken.title,{N:P}),text,'Отношения',true);
   }
  }
 }
}

// ---------- 1. Нити ссор ----------
const TOPICS86=['kids','money','habit','work','apart','home','traits','cold','other'];
function topic86(P){
 const t=t86(),C=C86.quarrel,sums={};
 for(const r of Array.isArray(P?.why27547)?P.why27547:[])if(t-r[0]<C.look&&t-r[0]>=0)sums[r[1]]=(sums[r[1]]||0)+fin86(r[2]);
 let best=null,bv=0;
 const order=(typeof order27547!=='undefined'?order27547:TOPICS86).concat('other');
 for(const k of order)if(TOPICS86.includes(k)&&(sums[k]||0)>bv+1e-9){best=k;bv=sums[k];}
 if(best&&bv>=C.min)return best;
 if(fin86(P?.inner?.strain)>=C.hi){
  let m='other';try{if(typeof mainWhy27547==='function')m=mainWhy27547(P);}catch(e){}
  return TOPICS86.includes(m)?m:null;
 }
 return null;
}
function stayOn86(P){const x=q86r(P).stay;return !!(x&&x.until!=null&&!x.done&&t86()<x.until);}
function busy86(P){
 if((s.pending||[]).some(q=>q&&typeof q.type==='string'&&(/27586$/.test(q.type)||/27585$/.test(q.type)||q.type==='concern261'||q.type==='npcMove')))return true;
 if((s.director277?.g?.held||[]).some(h=>/27586$/.test(String(h?.q?.type||''))))return true;
 if((s.initiatives68?.offers||[]).some(o=>o&&o.status==='offered'&&o.person===P.id&&(o.kind==='divorce'||o.kind==='breakup')))return true;
 return stayOn86(P);
}
function quarrelMonth86(){
 if(!s||s.dead||(s.age??0)<18)return;
 const P=partner86();if(!P||P.alive===false||(P.age??0)<18)return;
 const C=C86.quarrel,I=P.inner||{},t=t86();
 if(fin86(I.strain)<C.strain)return;
 const x=q86r(P),gap=x.soon?C.soon:C.gap;
 if(x.qt!=null&&t-x.qt<gap)return;
 if(busy86(P))return;
 const topic=topic86(P);if(!topic)return;
 if(x.pr.some(p=>p.st==='open'&&p.topic===topic))return;
 const ch=C.rate*cl86(fin86(I.strain)/50,.5,1.6)*Math.max(.2,1+tr86(P,'quarrel.often')-tr86(P,'quarrel.rare'))*freq86();
 if(h86('qm|'+P.id+'|'+t)>=ch)return;
 const w=q86(P);w.qt=t;delete w.soon;
 s.pending.push({type:'quarrel27586',id:P.id,topic,t});
}
// Окно ссоры — то, что увидит игрок (числа = бросок, реплика — по номеру разговора, без повтора подряд).
function quarrelView86(q,P){
 const x=q86r(P),th=x.th[q.topic]||{n:0},n=fin86(th.n)+1,stage=n===1?'first':n===2?'again':'often',key=P.id+'|'+q.t;
 const list=(T86.open[q.topic]||T86.open.other)[stage];
 let i=Math.floor(h86('qo|'+key)*list.length)%list.length;
 if(th.k===stage+':'+i&&list.length>1)i=(i+1)%list.length;
 const opener=P.name+': '+tx86(list[i],{N:P,X:n});
 const lines=[opener];
 const br=lastBroken86(P);
 if(br&&T86.back.broken[br.k])lines.push(P.name+': '+tx86(T86.back.broken[br.k],{N:P,M:inM86(br.t)}));
 else if(x.pr.some(p=>p.st==='kept'&&p.topic===q.topic))lines.push(P.name+': '+tx86(T86.back.kept,{N:P}));
 const gr=grudgeLive86(P);
 if(gr)lines.push(P.name+': '+tx86(T86.back.grudge[gr.what]||T86.back.grudge.quarrel,{N:P}));
 if(n>=3)lines.push(tx86(T86.history,{X:n}));
 const title=q.topic==='cold'&&n===1?tx86(T86.coldTitle,{N:P}):tx86(T86.title,{N:P});
 const dk=dealKind86(q.topic),hk=dk==='habit'?heroHabit86():null,F=hk?T86.habitWord[hk]:'';
 const sorryAgain=th.how==='sorry'&&t86()-fin86(th.t)<C86.quarrel.sorryGap;
 const firm=persuade27586(P,'quarrel',{key:q.topic});
 const crackRisk=n>=C86.crack.from;
 return {n,stage,i,opener,lines,title,dk,hk,F,gr,sorryAgain,firm,crackRisk,key};
}
function quarrelMenu86(q,P){
 const V=quarrelView86(q,P),C=C86.quarrel,topic=q.topic;
 const thread=how=>{const x=q86(P);x.th[topic]={n:V.n,t:t86(),k:V.stage+':'+V.i,how};};
 const grudgeHit=()=>{if(!V.gr)return;V.gr.u=t86();const g=q86(P).gr.find(g=>g.t===V.gr.t&&g.what===V.gr.what);if(g)g.u=t86();rel86(P,{strain:C.grudge},topic==='other'?null:topic);};
 const outRec=(arr,v)=>{const a=Array.isArray(arr)?arr:[arr];return tx86(a[Math.floor(h86('qr|'+V.key+'|'+a.length)*a.length)%a.length],{N:P,...v});};
 const done=(how,text)=>{thread(how);rec86(tx86(T86.title,{N:P}),V.opener+' '+text,'Отношения');if(typeof save==='function')save();};
 const dealHint=V.dk==='money'?T86.hint.dealMoney:V.dk==='home'?T86.hint.dealHome:V.dk==='habit'?T86.hint.dealHabit:tx86(T86.hint.deal,{Y:String(C.deal)});
 const deal=T86.deal[V.dk];
 const sp=split86(V.firm);
 const opts=[
  {label:tx86(deal.label,{F:V.F}),hint:dealHint,fn:()=>{
   grudgeHit();
   rel86(P,{strain:-C.deal,trust:1});
   if(V.dk==='money'){try{if(typeof setLifestyle282==='function')setLifestyle282('modest');}catch(e){}}
   if(V.dk==='home'){try{const a=householdDeal54();if(a&&fin86(a.chores)<.5)a.chores=.5;}catch(e){}}
   if(V.dk==='habit'){const h=s.habits78?.[V.hk];if(h&&!h.mode)h.mode='limit';}
   addPromise86(P,{k:V.dk,topic,hk:V.hk,partner:true});
   credit86(P,C86.credit.deal);
   remember86(P,'договорились: '+tx86(deal.what,{F:V.F}));
   done('deal',outRec(T86.out.deal,{D:tx86(deal.what,{F:V.F})}));
  }},
  {label:T86.btn.sorry,hint:tx86(V.sorryAgain?T86.hint.sorryAgain:T86.hint.sorry,{Y:String(V.sorryAgain?C.sorryAgain:C.sorry)}),fn:()=>{
   rel86(P,{strain:-(V.sorryAgain?C.sorryAgain:C.sorry),trust:V.sorryAgain?0:1});
   credit86(P,C86.credit.sorry);
   done('sorry',outRec(V.sorryAgain?T86.out.sorryAgain:T86.out.sorry));
  }},
  {label:T86.btn.firm,hint:tx86(V.crackRisk?T86.hint.firmCrack:T86.hint.firm,{Y:sp.Y,W:String(100-+sp.Y)})+(V.firm.again?' · '+T86.hint.again:''),fn:()=>{
   grudgeHit();
   commitPersuade86(P,V.firm,topic);
   if(V.firm.out==='yes'){rel86(P,{strain:-C.won});done('won',outRec(T86.out.won));return;}
   let mul=1;try{if(typeof trait2772==='function'&&P.character43)mul=fin86(trait2772(P,'strain.quarrel'))||1;}catch(e){}
   rel86(P,{strain:Math.round(C.lost*mul)},topic==='other'?null:topic);
   let text=outRec(T86.out.lost);
   if(V.crackRisk){crack86(P);text+=' '+T86.out.crack;}
   done('lost',text);
  }},
  {label:T86.btn.later,hint:tx86(T86.hint.later,{Y:String(C.later)}),fn:()=>{
   rel86(P,{strain:C.later},topic==='other'?null:topic);
   q86(P).soon=1;
   done('later',outRec(T86.out.later));
  }}
 ];
 return show(V.title,V.lines.join('\n'),wrapQ86(q,opts));
}

// ---------- 5. «… хочет уйти» ----------
function therapy86(){
 const C=typeof cfg27585==='object'?cfg27585.therapy:null;
 if(!C||typeof therapyFee85!=='function'||typeof st85!=='function')return null;
 return {fee:therapyFee85(),months:C.months,agree:C.agree};
}
function therapyAgree86(P){
 const C=therapy86();if(!C)return 0;
 const has=id=>Array.isArray(P?.character43?.ids)&&typeof traitsOn2772==='function'&&traitsOn2772()&&P.character43.ids.includes(id);
 return r486(cl86(C.agree+(fin86(P.inner?.trust??50)-50)/200-(has('trait-04')||has('trait-12')?.2:0)+(has('trait-20')||has('trait-09')?.15:0),.05,.95));
}
function reply86(P,key){
 try{if(typeof quote27547==='function'&&typeof replyWhy27547==='function'&&typeof mainWhy27547==='function')return quote27547(replyWhy27547(mainWhy27547(P),P.id+'|'+key),P);}catch(e){}
 return P.name+': «Я так больше не могу».';
}
// Партнёр уходит: роль, «… уходит» с репликой, конец пары 275.79 (брак, жильё) — сразу, без наблюдателя.
function leave86(P,text){
 P.role='Бывший партнер';P.cohabit=false;
 remember86(P,'решение закончить отношения после накопившихся конфликтов');
 let pl=null;try{if(typeof endPair27579==='function')pl=endPair27579(P,'partner');}catch(e){console.error(e);}
 let tail='';try{if(pl&&typeof tail27579==='function')tail=tail27579(P,pl);}catch(e){}
 rec86(P.name+' уходит',text+(tail?' '+tail:''),'Расставание',true);
 try{if(pl?.wed&&typeof queueOnce==='function'&&typeof pendingLabels24==='object'&&pendingLabels24.divorceName271)queueOnce({type:'divorceName271',id:P.id});}catch(e){}
}
function stayMenu86(q,P){
 const T=T86.stay,key=P.id+'|'+q.t,res=persuade27586(P,'stay',{key:q.t}),sp=split86(res);
 const th=therapy86(),agree=therapyAgree86(P);
 const tot=th?th.fee*th.months:0,going=!!(typeof st85r==='function'&&st85r().th&&t86()<st85r().th.until);
 const thWhy=!th?T.hint.money:going?T.hint.going:fin86(s.cash)<tot?T.hint.money:'';
 const Q=reply86(P,'stay|'+q.t);
 const opts=[
  {label:T.btn.stay,hint:tx86(T.hint.stay,sp)+(res.again?' · '+T86.hint.again:''),fn:()=>{
   commitPersuade86(P,res,null);
   const x=q86(P);
   if(res.out==='yes'){
    const st=fin86(P.inner?.strain);
    if(st>C86.stay.stayStrain)rel86(P,{strain:-(st-C86.stay.stayStrain)});
    rel86(P,{trust:C86.stay.stayTrust});
    x.stay={t:t86(),how:'yes'};
    remember86(P,(P.gender==='f'?'осталась':'остался')+' в отношениях после разговора');
    rec86(tx86(T.rec.stay[0],{N:P}),tx86(T.rec.stay[1],{N:P}));
   }else if(res.out==='comp'){
    x.stay={t:t86(),how:'pause',until:t86()+C86.stay.pause};
    rel86(P,{strain:-C86.stay.pauseStrain});
    rec86(tx86(T.rec.pause[0],{N:P}),tx86(T.rec.pause[1],{N:P}));
   }else leave86(P,Q+' '+tx86(T.rec.leave,{N:P}));
   if(typeof save==='function')save();
  }},
  {label:T.btn.therapy,disabled:!!thWhy,why:thWhy||undefined,hint:thWhy||tx86(T.hint.therapy,{P:money86(th?.fee),Y:pct86(agree)}),fn:()=>{
   if(h86('th|'+key)<agree&&th&&spend231(tot,'therapy27585')){
    st85().th={pid:P.id,t0:t86(),until:t86()+th.months,fee:th.fee};
    q86(P).stay={t:t86(),how:'therapy',until:t86()+th.months};
    rec86(tx86(T.rec.therapy[0],{N:P}),tx86(T.rec.therapy[1],{N:P}));
   }else leave86(P,Q+' '+tx86(T.rec.noTherapy,{N:P}));
   if(typeof save==='function')save();
  }},
  {label:T.btn.letGo,hint:T.hint.letGo,fn:()=>{
   rel86(P,{strain:-C86.stay.letGo});
   leave86(P,Q+' '+tx86(T.rec.letGo,{N:P}));
   if(typeof save==='function')save();
  }}
 ];
 return show(tx86(T.title,{N:P}),tx86(T.text,{N:P,Q}),wrapQ86(q,opts));
}
// Пауза и психолог кончились: остаётся или уходит.
function stayMonth86(){
 const P=partner86();if(!P||!P.q27586?.stay)return;
 const x=P.q27586.stay,t=t86();
 if(x.done||x.until==null||t<x.until)return;
 x.done=t;
 const I=P.inner||{},S=C86.stay;
 if(fin86(I.strain)<S.pauseOk||fin86(I.trust)>=S.pauseTrust)rec86(tx86(T86.stay.rec.afterOk[0],{N:P}),tx86(T86.stay.rec.afterOk[1],{N:P}),'Отношения',true);
 else leave86(P,reply86(P,'after|'+t)+' '+tx86(T86.stay.rec.afterLeave,{N:P}));
}
function capMonth86(){
 const t=t86(),C=C86.crack;
 for(const P of s.people||[]){
  const x=P?.q27586;if(!x||!Number.isFinite(x.cap))continue;
  if(t-fin86(x.ck)>=C.heal){x.cap+=C.step;x.ck=t;if(x.cap>=100)delete x.cap;}
 }
}

// ---------- 6. Переезд партнёра за границу ----------
function moveCountries86(q,P){
 const all=liveCountries357(Object.keys(typeof countries==='object'?countries:{})).filter(k=>k!==s.country&&k!==q.destination&&k!==P.country);
 const mine=(s.citizenships||[]).filter(k=>all.includes(k));
 const rest=all.filter(k=>!mine.includes(k)).map(k=>[k,h86('cc|'+P.id+'|'+q.destination+'|'+k)]).sort((a,b)=>a[1]-b[1]).map(x=>x[0]);
 return [...new Set([...mine,...rest])].slice(0,C86.persuade.country.list);
}
function ccImp86(P,cc){let x=0;if((s.citizenships||[]).includes(cc))x+=C86.persuade.country.cc;if(P.origin===cc||(Array.isArray(P.citizenships)&&P.citizenships.includes(cc)))x+=C86.persuade.country.home;return x;}
function movePatch86(q,P,opts){
 const T=T86.move,tried=Array.isArray(q.tried86)?q.tried86:[];
 const cc=q.destination;
 const st=persuade27586(P,'move',{key:cc}),sp=split86(st);
 const dl=persuade27586(P,'delay',{key:cc}),sd=split86(dl);
 const shift=()=>{if(s.pending[0]===q)s.pending.shift();};
 const delayMove=()=>{P.npcMove={due:s.year+C86.move.delay,country:cc};};
 const mine=[];
 if(!tried.includes('stay'))mine.push({label:T.btn.stay,hint:tx86(T.hint.stay,sp)+(st.again?' · '+T.hint.again:''),fn:()=>{
  commitPersuade86(P,st,cc);
  if(st.out==='yes'){shift();rel86(P,{trust:2});remember86(P,(P.gender==='f'?'отказалась':'отказался')+' от переезда ради вас');rec86(tx86(T.rec.stay[0],{N:P}),tx86(T.rec.stay[1],{N:P}));}
  else if(st.out==='comp'){shift();delayMove();grudge86(P,'delay',cc);rec86(tx86(T.rec.delay[0],{N:P}),tx86(T.rec.delay[1],{N:P}));}
  else{q.tried86=[...tried,'stay'];q.say86=tx86(T.no.stay,{N:P});}
  if(typeof save==='function')save();
 }});
 if(!tried.includes('delay'))mine.push({label:T.btn.delay,hint:tx86(T.hint.delay,{Y:sd.Y,W:String(100-+sd.Y)})+(dl.again?' · '+T.hint.again:''),fn:()=>{
  commitPersuade86(P,dl,cc);
  if(dl.out==='yes'){shift();delayMove();rec86(tx86(T.rec.delay[0],{N:P}),tx86(T.rec.delay[1],{N:P}));}
  else{q.tried86=[...tried,'delay'];q.say86=tx86(T.no.delay,{N:P});}
  if(typeof save==='function')save();
 }});
 if(!tried.includes('country'))mine.push({label:T.btn.country,hint:T.hint.country,fn:()=>countryMenu86(q,P)});
 const out=[...opts];
 out.splice(Math.min(2,out.length),0,...mine);
 // «Начать готовить свой переезд следом» — уступили вы.
 return out.map(o=>o&&o.label==='Начать готовить свой переезд следом'&&typeof o.fn==='function'?{...o,fn:(...a)=>{const r=o.fn(...a);try{credit86(P,C86.credit.follow);}catch(e){}return r;}}:o);
}
function countryMenu86(q,P){
 const T=T86.move,tried=Array.isArray(q.tried86)?q.tried86:[];
 const goalsFull=(()=>{try{return availableGoals().length>=2||availableGoals().some(g=>g.type==='move');}catch(e){return false;}})();
 const opts=moveCountries86(q,P).map(cc=>{
  const res=persuade27586(P,'country',{key:cc,imp:ccImp86(P,cc)}),sp=split86(res);
  const name=countries[cc]?.name||cc;
  return {label:name,hint:tx86(T.hint.cc,{Y:sp.Y,W:String(100-+sp.Y)})+(goalsFull?' · '+T.hint.noGoal:'')+(res.again?' · '+T.hint.again:''),fn:()=>{
   commitPersuade86(P,res,cc);
   if(res.out==='yes'){
    if(s.pending[0]===q)s.pending.shift();
    P.npcMove={due:s.year+C86.move.country,country:cc};
    rel86(P,{trust:3});
    if(!goalsFull)try{createGoal('move',{destination:cc,detail:name});}catch(e){}
    rec86(tx86(T.rec.country[0],{N:P}),tx86(T.rec.country[1],{N:P,C:name}));
   }else{q.tried86=[...tried,'country'];q.say86=tx86(T.no.country,{N:P});}
   if(typeof save==='function')save();
  }};
 });
 opts.push({label:T.back,fn:()=>{}});
 show(T.countryTitle,tx86(T.countryText,{N:P}),opts);
}
// Подмена show на один вызов окна npcMove / npcProject (chapter.js): свои кнопки и кредит уступок.
function withShow86(match,patch,fn){
 const sh=show;let used=false;
 show=function(title,text,opts=[],...r){
  if(!used&&match(title)){used=true;try{const x=patch(text,opts);text=x.text;opts=x.opts;}catch(e){console.error(e);}}
  return sh.call(this,title,text,opts,...r);
 };
 try{return fn();}finally{show=sh;}
}

// ---------- 3. Ссоры не слово в слово ----------
function pickNew86(list,key,last){
 let i=Math.floor(h86(key)*list.length)%list.length;
 if(last===i&&list.length>1)i=(i+1)%list.length;
 return i;
}
function concernText86(q,p){
 const kind=q.kind==='smoke'?'smoke':'drink',T=T86.concern[kind],x=q86r(p),th=x.th.habit||{n:0},n=fin86(th.n)+1;
 const br=lastBroken86(p,'habit');
 if(br)return {text:tx86(T.promise,{N:p,M:inM86(br.t)}),n,k:'p'};
 const list=n===1?T.first:T.again,last=th.k&&String(th.k).startsWith(n===1?'f:':'a:')?+String(th.k).slice(2):-1;
 const i=pickNew86(list,'cn|'+p.id+'|'+t86(),last);
 return {text:tx86(list[i],{N:p}),n,k:(n===1?'f:':'a:')+i};
}

// ---------- Обёртки ----------
if(B27586.rel)rel=function(p,d,...r){
 const out=B27586.rel.call(this,p,d,...r);
 try{if(p?.q27586&&Number.isFinite(p.q27586.cap))capTrust86(p);}catch(e){}
 return out;
};
// Слово «время вдвоём» — любая законченная встреча или разговор с человеком; «без сверхурочных» — сверхурочные.
if(B27586.finishTask)finishTask=function(t,...a){
 const out=B27586.finishTask.call(this,t,...a);
 try{
  if(t&&t.state==='completed'&&s&&Array.isArray(s.people)){ // состояние «до» не читается: его чтение — уже часть дела (тест 277b)
   const tk=t86();
   if(t.kind==='overtime'){const P=partner86();for(const pr of P?.q27586?.pr||[])if(pr.st==='open'&&pr.k==='work')pr.ot=tk;}
   const id=t.person53||t.targetId;
   const p=id?person86(id):null;
   for(const pr of p?.q27586?.pr||[])if(pr.st==='open'&&pr.k==='time')pr.met=tk;
  }
 }catch(e){console.error(e);}
 return out;
};
if(B27586.autonomousMonth)autonomousMonth=function(...a){
 const out=B27586.autonomousMonth.apply(this,a);
 try{
  if(s&&!s.dead&&Array.isArray(s.people)){
   promiseMonth86();
   stayMonth86();
   capMonth86();
   quarrelMonth86();
  }
 }catch(e){console.error(e);}
 return out;
};
// «… уходит» раз в год (chapter.js): вместо факта — окно «… хочет уйти». Пока идёт пауза или психолог — не уходит.
// Условие прежнее (напряжение от 80 и доверие ниже 30 в момент проверки), только вместо записи «… уходит» роль
// возвращается, запись не пишется, и в очередь встаёт окно. Пока идёт пауза или психолог — не уходит вовсе.
if(B27586.annualLife)annualLife=function(...a){
 let P=null,co=null,held=false;
 try{P=s&&!s.dead&&(s.age??0)>=18&&s.lastAnnual!==s.year?partner86():null;co=P?!!P.cohabit:null;}catch(e){P=null;}
 const lg=log;
 log=function(title,text,...r){
  try{
   if(P&&title===P.name+' уходит'&&P.role==='Бывший партнер'&&P.alive!==false){
    P.role='Партнер';P.cohabit=co;
    const m=P.memories;if(Array.isArray(m)&&/решение закончить отношения после накопившихся конфликтов$/.test(String(m[m.length-1]||'')))m.pop();
    held=true;return;
   }
   // Прежнее обещание найти время (chapter.js p.promise) — в историю слова человека.
   const kept=title==='В этот раз получилось',bad=title==='Обещание осталось в календаре';
   if(kept||bad){const p=(s.people||[]).find(x=>x&&x.alive!==false&&String(text||'').startsWith(x.name+':'));
    if(p){const x=q86(p),tk=t86(),prev=x.pr.filter(v=>v.st==='broken'&&tk-v.ct<=24).length;
     x.pr.push({t:tk,due:tk,st:kept?'kept':'broken',ct:tk,k:'time',topic:'cold',by:'year'});
     if(x.pr.length>C86.promise.keep)x.pr.splice(0,x.pr.length-C86.promise.keep);
     if(bad&&prev)crack86(p);}}
  }catch(e){console.error(e);}
  return lg.call(this,title,text,...r);
 };
 let out;
 try{out=B27586.annualLife.apply(this,a);}finally{log=lg;}
 try{
  if(held&&P&&P.alive!==false&&P.role==='Партнер'&&!stayOn86(P)&&!(s.pending||[]).some(q=>q?.type==='stay27586'))
   s.pending.push({type:'stay27586',id:P.id,t:t86()});
 }catch(e){console.error(e);}
 return out;
};
// Разговор о привычке (habits261): реплика по номеру разговора, «Ты обещал…»; согласие — слово с проверкой.
if(B27586.concern261)concern261=function(q,...a){
 const p=typeof living==='function'?living(q?.personId):null;
 if(!p)return B27586.concern261.call(this,q,...a);
 let V=null;try{V=concernText86(q,p);}catch(e){console.error(e);}
 if(!V)return B27586.concern261.call(this,q,...a);
 const hk=q.kind==='smoke'?'smoke':'drink',partner=partner86()?.id===p.id;
 const thread=how=>{const x=q86(p);x.th.habit={n:V.n,t:t86(),k:V.k,how};};
 return withShow86(t=>String(t).startsWith('Разговор · '),(text,opts)=>({text:V.text,opts:opts.map(o=>{
  if(!o||typeof o.fn!=='function')return o;
  const L=o.label;
  return {...o,fn:(...x)=>{
   const r=o.fn(...x);
   try{
    if(L==='Попросить помочь бросить'||L==='Согласиться сократить'){addPromise86(p,{k:'habit',topic:'habit',hk,by:'concern',partner});credit86(p,C86.credit.deal);thread('deal');}
    else thread('away');
   }catch(e){console.error(e);}
   return r;
  }};
 })}),()=>B27586.concern261.call(this,q,...a));
};
// Пьяная ссора (habits261): «Ты опять…» — только со второго раза, дальше — другие слова.
if(B27586.drinkEvent261)drinkEvent261=function(h,...a){
 const P=partner86(),top=s?.log?.[0];
 const out=B27586.drinkEvent261.call(this,h,...a);
 try{
  const e=s.log?.[0];
  if(P&&e&&e!==top&&e.title==='Ссора'&&String(e.text||'').startsWith(P.name+': ')&&String(e.text||'').includes('в два ночи')){
   const x=q86(P),th=x.th.habit||{n:0},n=fin86(th.n)+1,stage=n===1?'first':n===2?'again':'often';
   const list=T86.drink[stage],last=th.k&&String(th.k).startsWith('d'+stage+':')?+String(th.k).split(':')[1]:-1;
   const i=pickNew86(list,'dr|'+P.id+'|'+t86(),last);
   let text=tx86(list[i],{N:P});
   const br=lastBroken86(P,'habit');if(br)text+=' '+tx86(T86.drink.promise,{N:P,M:inM86(br.t)});
   e.text=text;
   x.th.habit={n,t:t86(),k:'d'+stage+':'+i,how:'drink'};
  }
 }catch(err){console.error(err);}
 return out;
};
// Окна chapter.js: npcMove — свои кнопки; npcProject — кредит уступок.
if(B27586.resolvePending)resolvePending=function(...a){
 const q=s?.pending?.[0];
 try{
  if(q&&q.type==='npcMove'&&!s.dead){
   const P=typeof living==='function'?living(q.id):null;
   if(P&&P.role==='Партнер')return withShow86(t=>String(t).startsWith(P.name)&&/предложение/.test(String(t)),(text,opts)=>({
    text:text+(q.say86?'\n'+q.say86:''),opts:movePatch86(q,P,opts)}),()=>B27586.resolvePending.apply(this,a));
  }
  if(q&&q.type==='npcProject'&&!s.dead){
   const P=typeof living==='function'?living(q.id):null;
   if(P)return withShow86(()=>true,(text,opts)=>({text,opts:opts.map(o=>o&&o.label==='Поддержать и перестроить общий график'&&typeof o.fn==='function'?{...o,fn:(...x)=>{const r=o.fn(...x);try{credit86(P,C86.credit.project);}catch(e){}return r;}}:o)}),()=>B27586.resolvePending.apply(this,a));
  }
 }catch(e){console.error(e);}
 return B27586.resolvePending.apply(this,a);
};

// ---------- Окна очереди (их открывает fixes27586-win.js) ----------
function wrapQ86(q,opts){
 return opts.map(o=>o&&typeof o.fn==='function'&&!o.disabled?{...o,fn:(...x)=>{if(q&&s.pending[0]===q)s.pending.shift();return o.fn(...x);}}:o);
}
function skip86(){
 s.pending.shift();if(typeof save==='function')save();
 if(s.pending.length)return resolvePending();
 if(!$('#modal').open&&typeof settleChoice==='function'){window.__gateRestore277=1;try{settleChoice();}finally{window.__gateRestore277=0;}return;}
 if(typeof render==='function')render();
}
// Человек берётся в момент показа: окно, отложенное шлюзом, могло устареть.
function openWin27586(q){
 if(!s||s.dead)return skip86();
 const P=person86(q.id);
 try{
  if(q.type==='quarrel27586'){
   const ok=P&&P.alive!==false&&partner86()?.id===P.id&&q86r(P).qt===q.t&&!stayOn86(P)&&T86.open[q.topic];
   return ok?quarrelMenu86(q,P):skip86();
  }
  if(q.type==='stay27586'){
   const ok=P&&P.alive!==false&&partner86()?.id===P.id&&!stayOn86(P);
   return ok?stayMenu86(q,P):skip86();
  }
 }catch(e){console.error(e);}
 return skip86();
}
