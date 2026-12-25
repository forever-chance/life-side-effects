/* 536 «Частые записи II» (тексты — fixes536-data.js; перемер 26.12 — docs/plans/diversity/report-2612.md). Тот же приём,
   что 514: запись проходит весь прежний путь (режиссёр, лента, продолжения, обёртки прежних сборок видят прежний текст),
   потом текст новой записи s.log[0] заменяется вариантом: заголовок, тег, класс, деньги и отношения не меняются, приписки
   после прежней части остаются, копия в «Траектории» (timeline88) — тем же текстом. Выбор — h2752 (ключ, заголовок, тик),
   подряд не тот же (s.fix536.l). Под navigator.webdriver — только с window.__fix536On (без флага s побайтово). */
const B536={log:log};
function on536(){try{return !(typeof navigator!=='undefined'&&navigator.webdriver)||!!window.__fix536On;}catch(e){return false;}}
function h536(k){try{return h2752('536|'+k);}catch(e){return .5;}}
// Разметка: [м|ж] — герой, {м|ж} — человек (who), <м|ж> — питомец (pet); затем подстановка {N}, {K}, {X}.
function fill536(t,o={},g={}){
 return String(t??'')
  .replace(/\[([^\[\]|]*)\|([^\[\]|]*)\]/g,(m,a,b)=>s?.gender==='f'?b:a)
  .replace(/<([^<>|]*)\|([^<>|]*)>/g,(m,a,b)=>g.pet==='f'?b:a)
  .replace(/\{([^{}|]*)\|([^{}|]*)\}/g,(m,a,b)=>g.who==='f'?b:a)
  .replace(/\{([NKX])\}/g,(m,k)=>o[k]==null?m:String(o[k]));
}
function person536(name){try{const L=(s.people||[]).filter(p=>p&&p.name===name);return L.find(p=>p.alive!==false)||L[0]||null;}catch(e){return null;}}
function who536(name){const p=person536(name);return p&&(p.gender==='f'||p.gender==='m')?p.gender:null;}
function pick536(key,title,n){
 const z=s.fix536??={l:{}};
 let i=Math.floor(h536(key+'|'+title+'|'+(s.clock?.ticks??0))*n)%n;
 if(i===z.l[key])i=(i+1)%n;
 z.l[key]=i;
 return i;
}
// Правило: из заголовка и прежнего текста — {key, was: прежняя часть (начало текста), list: варианты, o, g} или null.
function rule536(title,text){
 const starts=t=>text.startsWith(t);
 let m;
 if((m=/^Весточка · (.+)$/.exec(title))){
  const K=m[1],src=typeof T475==='object'&&T475.news?.owner?.[1];
  if(!src)return null;
  for(const pet of ['m','f']){
   const was=fill536(src,{K},{pet});
   if(!starts(was))continue;
   /* «Кошка со двора», «Собака со двора» — слова женского рода: местоимение по слову, а не по полу животного */
   const g=/^(Кошка|Собака) со двора$/.test(K)?{pet:'f'}:{pet};
   return {key:'owner',was,list:T536.owner,o:{K},g};
  }
  return null;
 }
 if(title===(typeof T486==='object'?T486.street.title:'Узнали в городе')){
  for(const [kind,list] of Object.entries(T536.city)){
   for(const src of T486.street[kind]||[]){
    const re=new RegExp('^'+fill536(src,{X:'\u0001'}).replace(/[.*+?^${}()|[\]\\]/g,'\\$&').replace('\u0001','(.+?)'));
    const x=re.exec(text);
    if(x)return {key:'city_'+kind,was:x[0],list,o:{X:x[1]},g:{}};
   }
  }
  return null;
 }
 if((m=/^Вы решили сами · Свидание · (.+)$/.exec(title))&&typeof T386==='object'){
  const N=m[1];
  for(const key of ['date','dateNo']){
   const was=fill386(T386.text[key],{N,W:fill386(T386.why.date)});
   if(!starts(was))continue;
   const who=who536(N);
   /* пол неизвестен — только варианты без разметки по человеку */
   const list=who?T536[key]:T536[key].filter(x=>!/\{[^{}|]*\|[^{}|]*\}/.test(x));
   return {key,was,list,o:{N},g:{who}};
  }
  return null;
 }
 if((m=/^Письмо · (.+)$/.exec(title))&&typeof T480==='object'){
  const N=m[1],p=person536(N);
  if(!p)return null;
  const P={name:N,gender:p.gender},all=[...T480.contact,...T536.letter];
  const was=T480.contact.map(x=>fill480(x,P)).find(starts);
  if(!was)return null;
  return {key:'letter',was,list:all.map(x=>fill480(x,P)),done:true};
 }
 if(/^Вы решили сами · Просит в долг · /.test(title)&&typeof T382==='object'){
  const why=T382.why['x.money'],was=why.charAt(0).toUpperCase()+why.slice(1)+'.';
  const i=text.indexOf(was);
  if(i<0||!/отказали\. $/.test(text.slice(0,i)))return null;
  return {key:'loan',at:i,was,list:T536.loan,o:{},g:{}};
 }
 if((m=/^(.+): стало трудно по хозяйству$/.exec(title))){
  const was=T536.house[0],i=text.indexOf(was),who=who536(m[1]);
  if(i<0||!who)return null;
  return {key:'house',at:i,was,list:T536.house,o:{},g:{who}};
 }
 if((title==='Прайд закончился'||title==='Вечер в гей-баре')&&typeof T381==='object'){
  const was=T381.pride.find(starts);
  return was?{key:'pride',was,list:[...T381.pride,...T536.pride],o:{},g:{}}:null;
 }
 return null;
}
function swap536(e){
 const title=String(e.title??''),text=String(e.text??''),r=rule536(title,text);
 if(!r||!r.list.length)return false;
 const at=r.at||0,i=pick536(r.key,title,r.list.length);
 /* первый вариант открытки — прежний текст (с местоимением по слову «Кошка», «Собака») */
 const next=r.done?r.list[i]:fill536(r.list[i],r.o,r.g);
 e.v536=r.key;
 e.text=text.slice(0,at)+next+text.slice(at+r.was.length);
 const copy=e.timeline88Id!=null?s.timeline88?.events?.[e.timeline88Id]:null;
 if(copy&&copy.text===text)copy.text=e.text;
 return true;
}
log=function(title,text,...rest){
 const head=s?.log?.[0],out=B536.log.call(this,title,text,...rest);
 if(on536()&&s)try{const e=s.log?.[0];if(e&&e!==head&&!e.v536)swap536(e);}catch(e){console.error(e);}
 return out;
};
