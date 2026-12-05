'use strict';
// 313 «Отзывы на ваши работы» (просьба владелицы 98, вторая часть: «и на них тоже пусть что-то приходит из фидбека»;
// пункт 63 — оценки критиков и публики не «от балды», большой разрыв — редкость и с объяснением). Движок — как у рецензий
// своего театра 286.1 (business2861.js): план при выходе, через 1–2 мес. 1–3 отзыва, тон по зерну и по работе, цитата по
// тону, запись класса «ответ». Таблицы и тексты — reviews313-data.js.
//
// 1. Что получает отзывы. Работа, вышедшая после этой сборки: заказ в портфолио (creative47 works, kind 'paid' — роль,
//    фильм, спектакль, альбом, иллюстрации, выставочная серия, перевод, редактура, статья) и опубликованная книга
//    (creative27). При выходе — план w.rev313 / p.rev313 {v:313, at, rep}: через сколько месяцев выйдут отзывы (h2752) и
//    репутация 262 направления на день выхода. Старые работы плана не получают — отзывов у них нет и задним числом не
//    будет. Своя работа для портфолио (sample) не вышла к публике — отзывов нет.
// 2. В месяц at (обёртка autonomousMonth, после хода месяца) отзывы считаются один раз (reviewsFor313 — от работы и плана,
//    случайных чисел игры не тратит) и ложатся в тот же объект {done, n, items:[{k, who, q, t}], tone, c, a, gap}:
//    число — по уровню проекта и репутации (книга — по пути издания), источники — критик (имя по стране, издание по
//    направлению), издание или городская газета, публика (k: 'c' | 'o' | 'a'); тон стороны — из качества работы, жанра
//    (авторское ближе критикам, жанровое — публике), уровня проекта (реклама и размах), репутации (критики к известному имени
//    строже, публику оно приводит); общий шум у сторон один — разрыв «одни в восторге, другие разгромно» редок, и тогда к
//    записи — объяснение (reviewGap313). У книги тон сторон — её «критика / аудитория» из карточки (те же числа, что
//    считает creative27).
// 3. Репутация 262: общий восторг — +up·(3−v)/2, разгромно — −down (не ниже 0,8), сдержанно — ничего; гонорары и шансы
//    своих формул не меняют — они уже читают репутацию.
// 4. Видно: запись «Отзывы · «…»» / «Отзыв · «…»» (класс «ответ», строка в director277-data.js; лимиты режиссёра как у
//    всех), в карточке работы — строка «Отзывы: критики — …, зрители — …» и раздел «Отзывы» с полными цитатами, то же
//    в карточке книги (bookMenu27) и строкой в списке работ. Отрисовка только читает сохранённое.
// Подключение: после finale309.js (и elder311.js), перед forks306.js.

const rev313Base={finishTask,autonomousMonth,workDetail60,completedWorks60,bookMenu27,
 creativeMonth27:typeof creativeMonth27==='function'?creativeMonth27:null};
function safe313(fn,fallback=null){
 try{return fn();}
 catch(e){(window.__errors313??=[]).push(String(e?.stack||e));return fallback;}
}
function h313(key){return h2752('313|'+key);}
function pick313(list,key){return list?.length?list[Math.floor(h313(key)*list.length)%list.length]:undefined;}
function inq313(t){return '„'+String(t??'').replace(/[«»„“]/g,'')+'“';}
function cap313(t){t=String(t||'');return t.charAt(0).toUpperCase()+t.slice(1);}
function sex313(t){return String(t).replace(/\[([^\[\]|]*)\|([^\[\]|]*)\]/g,(m,a,b)=>s.gender==='f'?b:a);}
const toneVal313={rave:1,mixed:0,pan:-1};
function toneOf313(v){const t=reviews313.tone;return v>=t.rave?'rave':v<t.pan?'pan':'mixed';}

// ---------- план при выходе ----------
function repNow313(track){return Number(s.reputation262?.[track]?.value)||1;}
function plan313(id,tick,track){
 const d=reviews313.delay;
 return {v:313,at:tick+d[0]+Math.floor(h313(id+'|delay')*(d[1]-d[0]+1)),rep:+repNow313(track).toFixed(3)};
}
finishTask=function(t,...args){
 const n=s.creative47?.works?.length??0;
 const out=rev313Base.finishTask.call(this,t,...args);
 safe313(()=>{
  for(const w of (s.creative47?.works||[]).slice(n))
   if(w.kind==='paid'&&!w.rev313&&!s.dead)w.rev313=plan313(w.id,s.clock.ticks,w.track);
 });
 return out;
};
if(rev313Base.creativeMonth27){
 creativeMonth27=function(...args){
  const was=new Map((s.creative27?.projects||[]).map(p=>[p.id,p.status]));
  const out=rev313Base.creativeMonth27.apply(this,args);
  safe313(()=>{
   for(const p of s.creative27?.projects||[])
    if(p.status==='published'&&was.has(p.id)&&was.get(p.id)!=='published'&&!p.rev313&&p.released===s.clock.ticks)
     p.rev313=plan313('book:'+p.id,p.released,'literature');
  });
  return out;
 };
}

// ---------- что известно о работе ----------
const books313=new Set(['cover','pictures','comic']);
function medium313(track,nk){
 return track==='journalism'?'news':track==='theatre'?'stage':track==='cinema'?'watch':track==='music'?'listen':
  track==='finearts'?(books313.has(nk)?'read':'look'):'read';
}
function genreKind313(text){const t=String(text||'');return genreRe313.art.test(t)?'art':genreRe313.pop.test(t)?'pop':'mid';}
function bookOf313(w){return w?.kind==='book'?(s.creative27?.projects||[]).find(p=>p.id===w.source)||null:null;}
function info313(w,p){
 if(p){
  const genre=p.story189?.genre||p.genre||'';
  return {id:'book:'+p.id,track:'literature',book:true,self:p.route==='self',nk:typeof bookNoun2752==='function'?bookNoun2752(p):'book',
   title:p.title,genre,cc:p.contract?.country||s.country,L:p.route==='self'?1:3,q:Math.round(p.quality||0),
   c:(Number(p.critics)||0)/100,a:(Number(p.audience)||0)/100,acting:false};
 }
 const I=typeof info2752==='function'?info2752(w):null,m=workMeta60(w);
 const x=typeof workX293==='function'?safe313(()=>workX293(w)):null;
 const key=I?.key||w.specialty184||null,nk=I?.nk||'book',track=w.track;
 const genre=[x?.genre,x?.kind,w.story189?.genre,I?.genre,m?.genre].filter(Boolean).join(' ');
 return {id:w.id,track,book:false,nk,title:I?.title||m?.title||w.title,genre,cc:w.country||s.country,L:Math.max(1,Math.min(6,Number(w.level184)||1)),
  q:Math.round(Number(w.quality)||0),key,acting:(track==='cinema'||track==='theatre')&&(key==='acting'||track==='theatre'&&!key&&!!I?.role)};
}

// ---------- тон сторон ----------
function sides313(I,plan){
 if(I.book)return {c:I.c,a:I.a};
 const T=reviews313.tone,G=reviews313.genre[genreKind313(I.genre)],q=I.q/100,rep=plan?.rep??1,k=I.id;
 const n0=h313(k+'|base')-.5;
 return {
  c:T.c0+T.cq*q+T.common*n0+T.own*(h313(k+'|c')-.5)+G.c+T.cl*(I.L-1)-T.crep*(rep-1),
  a:T.a0+T.aq*q+T.common*n0+T.own*(h313(k+'|a')-.5)+G.a+T.al*(I.L-1)+T.arep*(rep-1)
 };
}
function count313(I,plan){
 const rep=plan?.rep??1,C=reviews313.count;
 if(I.book)return I.self?1:rep>=1.6?3:2;
 const pts=(I.L-1)*.5+(rep-1)*1.5;
 return pts<C.one?1:pts<C.two?2:3;
}
// Источники: один — публика или издание, два — издание и публика, три — критик, издание, публика.
function kinds313(n,I){return n===1?[h313(I.id+'|one')<.55?'a':'o']:n===2?['o','a']:['c','o','a'];}

// ---------- кто говорит ----------
function country313(cc){return typeof reviewOutlets2861!=='undefined'?reviewOutlets2861[cc]||reviewOutlets2861.default:null;}
function mags313(I){
 if(I.track==='theatre'){const o=country313(I.cc);if(o?.critic?.length)return o.critic;}
 return outlets313[I.track]||outlets313.literature;
}
function who313(I,kind,key){
 const med=medium313(I.track,I.nk),o=country313(I.cc);
 if(kind==='a'){
  const list=[...(audience313[med]||audience313.read),...(med==='stage'&&o?.blog?.length?o.blog.map(b=>'Блог '+b):[])];
  return pick313(list,key+'|aud');
 }
 const mag=pick313(mags313(I),key+'|mag');
 if(kind==='c')return (pick313(o?.names,key+'|name')||'Анна Веретенникова')+', '+mag;
 // Издание: в своей стране иногда — городская газета.
 if(I.cc===s.country&&o?.paper?.length&&I.track!=='journalism'&&h313(key+'|paper')<.35){
  const city=typeof residenceCity==='function'?residenceCity():'';
  if(city)return 'Газета '+String(pick313(o.paper,key+'|pp')).replace('{city}',city);
 }
 return cap313(mag);
}
function quote313(I,kind,tone,key,used){
 const Q=reviewQuotes313[I.track==='finearts'&&books313.has(I.nk)?'fineartsBook':I.track]||reviewQuotes313.literature;
 const side=kind==='a'?'a':'c';
 const all=[...(Q[side]?.[tone]||[]),...(side==='c'&&I.acting?Q.act?.[tone]||[]:[])];
 const free=all.filter(q=>!used.has(q));
 const q=pick313(free.length?free:all,key+'|q')||'Работа стоит внимания';
 used.add(q);
 return sex313(q).replace(/\{T\}/g,inq313(I.title));
}
function line313(it){return it.who+': «'+it.q+'»'+(/[.!?…]$/.test(it.q)?'':'.');}

// ---------- отзывы: чистая функция от работы и плана ----------
function reviewsFor313(I,plan){
 const S=sides313(I,plan),T=reviews313.tone,used=new Set();
 const items=kinds313(count313(I,plan),I).map((k,i)=>{
  const key=I.id+'|'+i,base=k==='a'?S.a:S.c;
  const t=toneOf313(base+(h313(key+'|v')-.5)*T.spread);
  return {k,t,who:who313(I,k,key),q:quote313(I,k,t,key,used)};
 });
 const avg=list=>list.length?list.reduce((n,it)=>n+toneVal313[it.t],0)/list.length:null;
 const mean=avg(items),tone=mean>1/3?'rave':mean<-1/3?'pan':'mixed';
 const cv=avg(items.filter(it=>it.k!=='a')),av=avg(items.filter(it=>it.k==='a'));
 const word=v=>v==null?null:v>1/3?'rave':v<-1/3?'pan':'mixed';
 const r={n:items.length,items,tone,c:word(cv),a:word(av),gap:null,sc:+S.c.toFixed(3),sa:+S.a.toFixed(3)};
 // Большой разрыв: одна сторона в восторге, другая разгромно — с объяснением.
 if(r.c&&r.a&&Math.abs(toneVal313[r.c]-toneVal313[r.a])===2){
  const up=r.c==='rave'?'c':'a',g=genreKind313(I.genre),rep=plan?.rep??1;
  const why=up==='c'?(g==='art'?'art':rep>=1.6?'fame':'any'):(g==='pop'?'pop':I.L>=4||I.book&&!I.self?'promo':rep>=1.6?'fame':'any');
  const W=audWords313[medium313(I.track,I.nk)]||audWords313.read;
  r.gap=String(pick313(reviewGap313[up][why]||reviewGap313[up].any,I.id+'|gap')).replace(/\{audD\}/g,W[0]).replace(/\{audG\}/g,W[1]);
 }
 return r;
}
function title313(I,r){return (r.n>1?'Отзывы':'Отзыв')+' · '+qt2752(I.title);}
function text313(I,r){
 const what=typeof phrase2752==='function'?cap313(phrase2752(I.nk,I.title,'n')):qt2752(I.title);
 return what+'. '+r.items.map(line313).join(' ')+' '+(r.gap||pick313(reviewEnds313[r.tone],I.id+'|end'));
}
// «Отзывы: критики — сдержанно, зрители — в восторге» (только чтение).
function label313(r,I){const v=value313(r,I);return v?(r.n>1?'Отзывы: ':'Отзыв: ')+v:'';}
function value313(r,I){
 if(!r?.done||!r.items?.length)return '';
 const med=medium313(I?.track||r.track,I?.nk||r.nk),parts=[];
 if(r.c)parts.push('критики — '+toneWords313.c[r.c]);
 if(r.a)parts.push((audNames313[med]||'публика')+' — '+toneWords313.a[r.a]);
 return parts.join(', ');
}

// ---------- месяц: отзывы выходят ----------
function settle313(w,p){
 const plan=(p||w).rev313,I=info313(w,p),r=reviewsFor313(I,plan);
 Object.assign(plan,r,{done:true,track:I.track,nk:I.nk});
 // Репутация 262 — чуть-чуть, в её пределах.
 if(typeof reputation262==='function'&&r.tone!=='mixed'){
  const R=reputation262(I.track),before=R.value,P=reviews313.rep;
  R.value=r.tone==='rave'?Math.min(3,R.value+P.up*(3-R.value)/2):Math.max(.8,R.value-P.down);
  plan.repShift=+(R.value-before).toFixed(4);
 }
 log(title313(I,r),text313(I,r),'Творчество');
}
function reviewsMonth313(){
 if(s.dead)return;
 const T=s.clock.ticks;
 for(const w of s.creative47?.works||[])if(w.rev313&&!w.rev313.done&&T>=w.rev313.at)safe313(()=>settle313(w,null));
 for(const p of s.creative27?.projects||[])if(p.rev313&&!p.rev313.done&&T>=p.rev313.at&&p.status==='published')safe313(()=>settle313(null,p));
}
autonomousMonth=function(...args){
 const out=rev313Base.autonomousMonth.apply(this,args);
 reviewsMonth313();
 return out;
};

// ---------- экран: только чтение ----------
function revOf313(w){return w?.rev313?.done?w.rev313:bookOf313(w)?.rev313?.done?bookOf313(w).rev313:null;}
function sections313(r,I){
 return section20('Отзывы',r.items.map(it=>fact20(it.who,'«'+it.q+'»'+(/[.!?…]$/.test(it.q)?'':'.'))),r.gap||'');
}
function withDetail313(r,I,anchor,fn){
 const showBase=show;
 show=function(...a){
  show=showBase;
  safe313(()=>{
   const sec=nextDetail20?.sections;
   if(!Array.isArray(sec)||!sec.length)return;
   const rows=sec[0].rows,val=value313(r,I),at=rows.findIndex(f=>f?.label===anchor);
   if(val)rows.splice(at>=0?at+1:rows.length,0,fact20(r.n>1?'Отзывы':'Отзыв',val));
   sec.splice(1,0,sections313(r,I));
  });
  return showBase.apply(this,a);
 };
 try{return fn();}finally{show=showBase;}
}
workDetail60=function(id,...rest){
 const w=s.creative47?.works?.find(w=>w.id===id),r=revOf313(w);
 if(!r)return rev313Base.workDetail60.call(this,id,...rest);
 return withDetail313(r,{track:r.track,nk:r.nk},'Качество',()=>rev313Base.workDetail60.call(this,id,...rest));
};
bookMenu27=function(id,...rest){
 const p=(s.creative27?.projects||[]).find(p=>p.id===id),r=p?.rev313?.done?p.rev313:null;
 if(!r)return rev313Base.bookMenu27.call(this,id,...rest);
 return withDetail313(r,{track:'literature',nk:r.nk},'Критика / аудитория',()=>rev313Base.bookMenu27.call(this,id,...rest));
};
completedWorks60=function(...args){
 const out=rev313Base.completedWorks60.apply(this,args);
 safe313(()=>{
  for(const b of document.querySelectorAll('#modal .completed-work60')){
   const m=/workDetail60\('([^']+)'\)/.exec(b.getAttribute('onclick')||''),w=m&&s.creative47?.works?.find(w=>w.id===m[1]);
   const r=revOf313(w),lab=r&&label313(r,{track:r.track,nk:r.nk});
   if(lab){const e=document.createElement('small');e.className='rev313';e.textContent=lab;b.append(e);}
  }
 });
 return out;
};
