'use strict';
// 425 «События: хвосты». Числа и тексты — fixes425-data.js. Что сделано и что нет — CHANGES-425.txt.
// Под navigator.webdriver ход жизни меняется только с window.__fix425On (без флага — s побайтово прежний).
// 1. Почти мёртвые события каталога.
//    E0040 «Совместная работа с другом» — не только фотография: садоводство, кулинария, музыка, литература (то, что можно
//    показать людям). Готовая работа — та же «выставка» 249 (s.hobbies[увлечение].exhibitions249): за ней приходят конкурс
//    E0036 и первый заказ E0039 — со своими текстами по увлечению. Фотография — как была.
//    E0020 «Конкурирующий оффер» — оффер той же профессии или того же направления (не из-за границы 402, не стажировка 320,
//    не программа возвращения 337); пока он висит, событие предлагается с шансом cfg425.e0020.p в месяц.
// 2. «В гости приедет · Имя» и «Гости подождут · Имя» — рутина (визит записывается при приезде «Гости · Имя»);
//    свидание с партнёром, с которым живёте, — запись не чаще раза в cfg425.dateGap мес.
// 3. «Вы решили сами»: восемь приписок вместо трёх и начало короткой записи по-разному; одна и та же — не подряд.
// 4. Учёба на паузе: выезд прежней сборки в академическом отпуске при возвращении отпуск не кончает; срок после
//    возвращения в отпуск — не короче показанного в отъезде; выезды подряд — месяцы прошлого выезда засчитываются.
// Отрисовка не пишет в s, Math.random не тратится (выборы — h2752), верхних let/var нет.
const B425={};
for(const k of ['practiceEligible248','exhibitionWorks249','workshopBinding249','workshopLabel249','catalogValid245','catalogResolve245',
 'catalogMonth245','binding246','extraText27522','selfNote408','write382','log','studyMonth97','frozenEnd97','frozenFrom97'])
 B425[k]=typeof window[k]==='function'?window[k]:null;
const Z425={key:null};
function on425(){try{return !(typeof navigator!=='undefined'&&navigator.webdriver)||!!window.__fix425On;}catch(e){return false;}}
function t425(){return s?.clock?.ticks??0;}
function h425(k){try{return typeof h2752==='function'?h2752('425|'+k):.5;}catch(e){return .5;}}
function st425(){return s.fix425??={v:425};}
function fill425(t,o={}){let r=String(t??'');for(const [k,v] of Object.entries(o))if(v!=null)r=r.split('{'+k+'}').join(String(v));return r;}
// Выбор из списка по зерну; тот же номер, что в прошлый раз (поле last в s.fix425), — следующий.
function pickNo425(list,key,slot){
 if(!list?.length)return '';
 let i=Math.floor(h425(key)*list.length)%list.length;
 const z=st425();z.last??={};
 if(list.length>1&&z.last[slot]===i)i=(i+1+Math.floor(h425(key+'|2')*(list.length-1)))%list.length;
 z.last[slot]=i;
 return list[i];
}
function ex425(key){return key&&key!=='photo'&&cfg425.hobbies.includes(key);}
function catEv425(q){return q&&['E0036','E0039','E0040'].includes(q.event)&&ex425(q.hobby);}

// ---------- 1. E0040 и цепочка выставки по увлечениям ----------
if(B425.practiceEligible248)practiceEligible248=function(event,key){
 if(!on425()||event!=='E0040')return B425.practiceEligible248.call(this,event,key);
 const h=s.hobbies?.[key];
 if(typeof hobbies==='undefined'||!hobbies[key]||!(h?.sessions>=3))return false;
 return cfg425.hobbies.includes(key);
};
// Готовые совместные работы по увлечению (как 249 для фото: итог E0040 «Согласиться» с первым исходом).
function works425(key){
 const h=s.hobbies?.[key];if(!h)return [];
 const works=h.exhibitions249??=[];
 const prim=typeof data246==='function'?data246('E0040')?.choices?.[0]?.outcomes?.[0]?.id:null;
 for(const q of catalogState245().events){
  if(q.event==='E0040'&&q.status==='resolved'&&q.finished!==undefined&&q.choice==='E0040_C01'&&q.outcome===prim&&
     (q.hobby||'photo')===key&&!works.some(w=>w.id===q.id))
   works.push({id:q.id,tick:q.finished,partner:q.person,city:q.city,country:q.country});
 }
 return works;
}
if(B425.exhibitionWorks249)exhibitionWorks249=function(key){
 if(!on425())return B425.exhibitionWorks249.call(this);
 return works425(key||Z425.key||'photo');
};
if(B425.workshopBinding249)workshopBinding249=function(event){
 if(!on425()||!['E0036','E0039'].includes(event))return B425.workshopBinding249.call(this,event);
 const cand=[];
 for(const k of cfg425.hobbies){
  const h=s.hobbies?.[k];if(!h||(event==='E0039'&&h.firstCommission249))continue;
  const works=works425(k).filter(w=>w.country===s.country&&w.city===residenceCity()&&!(event==='E0036'&&w.contest));
  if(works.length)cand.push({hobby:k,work:works.at(-1).id});
 }
 if(!cand.length)return null;
 return cand.length===1?cand[0]:pick(cand);
};
if(B425.workshopLabel249)workshopLabel249=function(q){
 if(!on425()||!catEv425(q)||!q.work)return B425.workshopLabel249.call(this,q);
 const work=works425(q.hobby).find(w=>w.id===q.work);
 const partner=work&&s.people.find(p=>p.id===work.partner);
 return T425.label[q.hobby]+(work?' · '+work.city:'')+(partner?' · '+partner.name:'');
};
if(B425.catalogValid245)catalogValid245=function(q,...a){
 if(!on425()||!q||!['E0036','E0039'].includes(q.event)||!ex425(q.hobby))return B425.catalogValid245.call(this,q,...a);
 if(!catalogAvailable245()||s.age<18||q.country!==s.country||q.city!==residenceCity())return false;
 const work=works425(q.hobby).find(w=>w.id===q.work);
 if(!work||work.country!==q.country||work.city!==q.city)return false;
 return q.event==='E0036'?!work.contest:!s.hobbies[q.hobby]?.firstCommission249;
};
// Итоги — тексты фотовыставки заменяются словами увлечения (записи «Истории» и память друга этого хода).
const PHOTO425=[
 [/Готова совместная серия для фотовыставки/g,q=>T425.done[q.hobby]],
 [/Жюри включило фотосерию в число финалистов\./g,q=>T425.jury[q.hobby][0]],
 [/Жюри рассмотрело серию\. В финал она не прошла\./g,q=>T425.jury[q.hobby][1]],
 [/ предлагает вернуться к фотопроекту\./g,q=>T425.revisit[q.hobby]]
];
function fixText425(q,txt){let r=String(txt??'');for(const [re,f] of PHOTO425)r=r.replace(re,()=>f(q));return r;}
if(B425.catalogResolve245)catalogResolve245=function(q,...a){
 if(!on425()||!q||!(q.event in T425.resTitle||catEv425(q)))return B425.catalogResolve245.call(this,q,...a);
 const ex=catEv425(q),h0=s.log?.[0],fr=ex&&q.person?living(q.person):null,m0=fr?.memories?.length??0,k0=Z425.key,r0=Z425.res;
 if(ex)Z425.key=q.hobby;
 Z425.res=q;
 try{return B425.catalogResolve245.call(this,q,...a);}
 finally{
  Z425.key=k0;Z425.res=r0;
  if(ex)try{
   const i=h0?s.log.indexOf(h0):s.log.length;
   for(const e of (i>0?s.log.slice(0,i):[])){
    if(e.title==='Пора решить насчёт выставки')e.title=T425.revisitTitle;
    for(const f of ['title','text'])if(typeof e[f]==='string')e[f]=fixText425(q,e[f]);
   }
   if(fr&&Array.isArray(fr.memories))for(let j=m0;j<fr.memories.length;j++){
    const m=fr.memories[j];
    if(typeof m==='string')fr.memories[j]=fixText425(q,m);else if(m&&typeof m.text==='string')m.text=fixText425(q,m.text);
   }
  }catch(e){console.error(e);}
 }
};
// Тексты окон E0040/E0036/E0039 для нефотографических увлечений (как catText2739, кэш q.d27522).
function catText425(q){
 const key='cat425|'+q.event+'|'+q.id,pk=(l,n)=>l[Math.floor(h425(key+'|'+n)*l.length)%l.length];
 if(q.event==='E0040'){const p=q.person?living(q.person):null,D=T425.e0040[q.hobby];return p&&D?fill425(D.t,{N:p.name,place:pk(D.place,'p')}):null;}
 if(q.event==='E0036'){const D=T425.e0036[q.hobby];return D?fill425(D.t,{name:pk(D.name,'n')}):null;}
 if(q.event==='E0039'){const L=T425.e0039[q.hobby];return L?pk(L,'w')+T425.e0039tail:null;}
 return null;
}
if(B425.extraText27522)extraText27522=function(q,...a){
 if(!on425()||!catEv425(q)||q.phase)return B425.extraText27522.call(this,q,...a);
 if(q.d27522)return q.d27522;
 const t=catText425(q);
 if(t){q.d27522=t;return t;}
 return B425.extraText27522.call(this,q,...a);
};

// ---------- 1. E0020 «Конкурирующий оффер» ----------
function field425(pid){try{return profession16(pid)?.field||null;}catch(e){return null;}}
if(B425.binding246)binding246=function(id,...a){
 if(!on425()||id!=='E0020')return B425.binding246.call(this,id,...a);
 if(s.age<18)return null;
 const co=employer246(),j=s.job;if(!co||!j)return null;
 const f=field425(j.professionId),tk=t425();
 const a2=path16().jobApplications.find(a=>a.status==='offered'&&a.expires>=tk&&a.vacancy&&a.vacancy.salary>j.salary&&
  (a.vacancy.profession===j.professionId||(f&&field425(a.vacancy.profession)===f))&&!a.vacancy.entry45&&a.vacancy.employer!==co.name&&
  !a.vacancy.abroad402&&!a.intern320&&!a.ret337&&!a.vacancy.trainee305&&!jobEligibility16(a.vacancy).why.length);
 return a2?{employer:co.id,offer:a2.id}:null;
};
if(B425.catalogMonth245)catalogMonth245=function(...a){
 if(!on425())return B425.catalogMonth245.apply(this,a);
 const e=typeof data246==='function'?data246('E0020'):null,p0=e?.p;
 if(e)e.p=Math.max(Number(p0)||0,cfg425.e0020.p);
 try{return B425.catalogMonth245.apply(this,a);}finally{if(e)e.p=p0;}
};

// ---------- 2. Повторяющиеся записи ----------
function datePartner425(title,text){
 // Итог встречи meeting53: заголовок — вид свидания, текст начинается с имени («Нина: провели время вместе.»).
 if(!/^Свидание( |:)/.test(String(title)))return null;
 const P=typeof currentPartner==='function'?currentPartner():null;
 if(!P||!P.name)return null;
 const t=String(text||''),tl=String(title);
 if(!(t.startsWith(P.name+':')||t.startsWith(P.name+' ')||tl.endsWith(' · '+P.name)))return null;
 const home=P.cohabit||P.married||(typeof livesWith75==='function'&&livesWith75(P));
 return home?P:null;
}
if(B425.log)log=function(title,...a){
 if(!on425())return B425.log.call(this,title,...a);
 // Итог мастер-класса, конкурса и заказа писался под заголовком самого события — режиссёр 277 не пускал его в «Историю»
 // как повтор того же заголовка в том же полугодии. Теперь у итога свой заголовок; слова — по увлечению.
 const R=Z425.res;
 if(R){
  try{
   const e=typeof data246==='function'?data246(R.event):null;
   if(e&&title===e.title&&T425.resTitle[R.event])title=R.status==='resolved'?T425.resTitle[R.event]:T425.resCancel;
   if(catEv425(R)){title=fixText425(R,title);if(typeof a[0]==='string')a[0]=fixText425(R,a[0]);}
  }catch(err){console.error(err);}
 }
 let quiet=/^(В гости приедет|Гости подождут) · /.test(String(title)),P=null;
 if(!quiet&&(P=datePartner425(title,a[0]))){
  const z=st425();z.dt??={};
  if(z.dt[P.id]!=null&&t425()-z.dt[P.id]<cfg425.dateGap)quiet=true;
 }
 if(!quiet){
  const h0=s?.log?.[0],r=B425.log.call(this,title,...a);
  if(P&&s.log[0]!==h0&&s.log[0]?.title===title)st425().dt[P.id]=t425();
  return r;
 }
 if(typeof ctx277==='undefined')return B425.log.call(this,title,...a);
 ctx277.push('quiet425');
 try{return B425.log.call(this,title,...a);}finally{const i=ctx277.lastIndexOf('quiet425');if(i>=0)ctx277.splice(i,1);}
};
try{if(typeof recordRules277!=='undefined'&&Array.isArray(recordRules277))recordRules277.unshift(['routine',{fn:'quiet425',re:/^(В гости приедет|Гости подождут) · |^Свидание( |:)/}]);}catch(e){console.error(e);}

// ---------- 3. «Вы решили сами» ----------
if(B425.selfNote408)selfNote408=function(w,key,...a){
 if(!on425())return B425.selfNote408.call(this,w,key,...a);
 const k='self|'+key+'|'+t425();
 if(!w)return pickNo425(T425.selfNoWhy,k,'nw');
 return fill425(pickNo425(T425.self,k,'sn'),{W:w});
};
if(B425.write382)write382=function(title,text,tag,...a){
 if(!on425())return B425.write382.call(this,title,text,tag,...a);
 const h0=s?.log?.[0],r=B425.write382.call(this,title,text,tag,...a);
 try{
  const e=s.log?.[0];
  if(e&&e!==h0&&/^Вы решили сами · /.test(String(e.title))&&/^Вы /.test(String(e.text||''))){
   const L=pickNo425(T425.lead,'lead|'+e.title+'|'+t425(),'ld');
   if(L)e.text=L+'в'+String(e.text).slice(1);
  }
 }catch(err){console.error(err);}
 return r;
};

// ---------- 4. Учёба на паузе ----------
if(B425.frozenFrom97)frozenFrom97=function(t,k,...a){
 const from=B425.frozenFrom97.call(this,t,k,...a);
 if(!on425()||k!=='away'||!t?.away425||!t.away97)return from;
 const A=t.away425,start=Number(t.away97.t);
 if(Number.isFinite(start)&&Number.isFinite(A.e)&&start-A.e<cfg425.awayGap&&start>=A.e)return from-Math.max(0,Number(A.u)||0);
 return from;
};
if(B425.frozenEnd97)frozenEnd97=function(t,k,...a){
 const end=B425.frozenEnd97.call(this,t,k,...a);
 if(!on425()||k!=='leave'||!Number.isFinite(t?.end425))return end;
 return Math.max(end,t.end425);
};
if(B425.studyMonth97)studyMonth97=function(...a){
 if(!on425()||!s||s.dead||!s.clock)return B425.studyMonth97.apply(this,a);
 let t=null,pre=null;
 try{
  t=path16().study;
  if(t&&t.status==='paused'&&t.away97){
   const A=t.away97,L=t.leave29;
   // Выезд прежней сборки (до 395.2): поля leave нет — отпуск был, если он начался раньше выезда.
   if(A.leave===undefined&&L&&Number(L.started)<Number(A.t))A.leave=true;
   const back=typeof inProg97==='function'&&inProg97(t);
   if(back&&A.leave)t.end425=frozenEnd97(t,'away'); // вернулись в отпуск — срок не короче показанного в отъезде
   pre={from:frozenFrom97(t,'away')};
  }
 }catch(e){console.error(e);}
 const r=B425.studyMonth97.apply(this,a);
 try{
  if(t&&path16().study===t){
   if(pre&&t.status==='active'&&!t.away97)t.away425={u:Math.max(0,t425()-pre.from),e:t425()};
   if(t.status!=='paused')delete t.end425;
  }
 }catch(e){console.error(e);}
 return r;
};
