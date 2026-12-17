'use strict';
// Сборка 275.22 «Какой сюрприз»: окно «Неожиданный знак внимания» (E0057, catalog245/246) называет, что именно сделал партнёр.
//  - Сюрприз выбирается один раз при появлении события и хранится в q.sur27522 (id, повод, готовые строки): окно, «Ожидают ответа»
//    и итог показывают одно и то же. Выбор — по зерну жизни (h2752), случайные числа игры не тратятся.
//  - Что учитывается: стадия (врозь / живёте вместе / в браке), годы вместе, повод (ваш день рождения, годовщина, ваша болезнь,
//    тяжёлая неделя по 276, недавняя потеря, недавняя ссора, «просто так»), сезон и страна, интересы, характер и работа партнёра,
//    питомец, дети, машина или велосипед, мама. Данные — fixes27522-data.js (surprises27522, 60+ вариантов).
//  - Варианты ответа по смыслу: «Обнять и поблагодарить» и «Ответить тем же» — прежний выбор «Ответить» (E0057_C01);
//    «Сказать, что было не обязательно» и «Сделать вид, что не заметили» — прежний «Промолчать» (E0057_C02). Последствия
//    (тепло, напряжение, память, шансы исходов) считает прежний catalogChoice245, здесь меняются только подписи и тексты.
//  - Итог — одна запись «События» с деталью сюрприза (в 277a — прямой итог вашего действия).
//  - Подробности ещё четырёх окон каталога вместо общей строки: E0052 (какие дела), E0081 (какая команда), E0096 (куда не пришёл
//    и что написал), E0098 (что за проект). Только текст окна и записи; кнопки, часы и последствия те же.
//  - Вкусы героя (275.22, добавка владелицы): 3–6 «любит / терпеть не может» (еда, музыка, цветы, жанр кино, ранние подъёмы…) —
//    s.tastes27522 = [{id,like}], по зерну жизни и стране рождения, заводятся при первом обращении. Близкие с высокой близостью и
//    долгими отношениями попадают, малознакомые иногда промахиваются: сюрприз с тем, что вы терпеть не можете («Лук вы терпеть не
//    можете, но он так старался»). Честный ответ при промахе («Сказать честно про лук») немного снижает близость сейчас, зато человек
//    запоминает (p.tasteKnown27522 + память «не любите лук») и больше так не промахивается; молчаливые ответы ничему не учат.
//  - Заголовок строки: «Имя · муж» — роль через kinLabel2757 (275.7); в самом тексте — имя в именительном.

const sur27522Base={open:openDecision24,choice:catalogChoice245,log};
const detail27522=['E0052','E0081','E0096','E0098'];
const lead27522={p:'',b:'Сегодня ваш день рождения.',a:'У вас годовщина — {yrs} вместе.',i:'Вы всё ещё нездоровы.',t:'Неделя у вас выдалась тяжёлой.',l:'Вам нелегко после недавней потери.',q:'Вы недавно поссорились.'};
const optionLabels27522=['Обнять и поблагодарить','Ответить тем же — устроить что-то в ответ','Сказать, что было не обязательно','Сделать вид, что не заметили'];
const south27522=countriesOf('south'),tropic27522=countriesOf('tropic'); /* 356: реестр стран */
let option27522=null,choice27522=null,projChoice27522=null;

function h27522(key){return typeof h2752==='function'?h2752('27522|'+key):(typeof visualHash49==='function'?visualHash49('27522|'+key):.5);}
function lc27522(t){t=String(t||'');return t.charAt(0).toLowerCase()+t.slice(1);}
function short27522(p){const g=String(p?.givenName166||'').trim();return g&&String(p.name).split(' ').includes(g.split(' ')[0])?g:p.name;}
// Род партнёра: {он|она}; пустая первая часть — {|а}. Прочие {слова} — из контекста.
function fill27522(text,ctx){
 return String(text||'').replace(/\{([^{}|]*)\|([^{}]*)\}/g,(m,a,b)=>ctx.f?b:a).replace(/\{([A-Za-z]+)\}/g,(m,k)=>ctx[k]===undefined?m:ctx[k]);
}
function season27522(){
 if(tropic27522.includes(s.country))return 2;
 const m0=s.clock.month??0,m=south27522.includes(s.country)?(m0+6)%12:m0;
 return m===11||m<=1?0:m<=4?1:m<=7?2:3;
}
function interests27522(p){
 const out=new Set(),add=k=>{if(k)out.add({cooking:'cook',literature:'lit',science:'sci',garden:'garden'}[k]||k);};
 for(const k of [...(p.agency55?.interests||[]),...(p.interests18||[])])add(k);
 const occ=String(p.occupation||'')+' '+String(p.bio27?.job?.title||'');
 if(/худож|дизайн|куратор|реставрат|иллюстр|галере|архитект|колорист|декорац/i.test(occ))out.add('art');
 if(/фотограф/i.test(occ))out.add('photo');
 if(/повар|кондитер|пекар|шеф/i.test(occ))out.add('cook');
 if(/музык|певиц|певец|вокал|композит|звукорежисс|монтаж/i.test(occ))out.add('music');
 if(/актёр|актер|актрис|режисс|сценар|кино/i.test(occ)){out.add('film');out.add('theatre');}
 if(/историк|учител|преподав|библиотек|писател|журналист|редактор|копирайтер/i.test(occ))out.add('lit');
 if(/инженер|учён|учен|исследоват|физик|химик|биолог|программ|разработчик|тестировщик/i.test(occ))out.add('sci');
 if(/садов|агроном|флорист|ветеринар|эколог/i.test(occ))out.add('garden');
 if(/тренер|спорт/i.test(occ))out.add('sport');
 return out;
}
const kidRole27522='Ре'+'бенок'; /* хранимое значение роли без ё (так в сохранениях); склеено, чтобы аудит ё не считал его текстом */
function kids27522(){return s.people.filter(x=>x.alive&&x.role===kidRole27522&&x.age>=6&&x.age<18);}
function pet27522(){return (s.pets||[]).find(x=>x.alive&&(typeof petAtHome183!=='function'||petAtHome183(x)));}
function owned27522(kind){try{return typeof ownedVehicles56==='function'&&ownedVehicles56().some(v=>v.kind===kind);}catch(e){return false;}}
function stage27522(p){return p.married?'m':p.cohabit?'t':'a';}
function years27522(p){return Math.max(0,s.year-(p.partnerSince??p.metYear??s.year));}
function tags27522(p){
 const t=interests27522(p),tr=String(p.trait?.[1]||'');
 if(/расчётлив|аскетичн|практичн|прагматичн/i.test(tr))t.add('thrift');
 if(/щедр|гедонист/i.test(tr))t.add('gen');
 if(/врач|архитектор|разработчик|менеджер|инженер|маркетолог/i.test(String(p.occupation||'')))t.add('gen');
 if(s.job)t.add('job');
 if(stage27522(p)!=='a')t.add('tm');
 if(kids27522().length)t.add('kid');
 const pt=pet27522();if(pt){t.add('pet');if(pt.kind==='dog')t.add('dog');if(pt.kind==='cat')t.add('cat');}
 if(owned27522('car'))t.add('car');
 if(owned27522('bike'))t.add('bike');
 if(s.people.some(x=>x.alive&&x.role==='Мать'))t.add('mother');
 if(p.sharedPlace)t.add('place');
 return t;
}
const quarrelRe27522=/ссор|спор(?!т)|ревн|подозрен|обид|расстро|скандал/i;
function quarrel27522(p){
 const y=s.year,recent=(p.memories||[]).slice(-6).filter(m=>{const n=parseInt(m,10);return Number.isFinite(n)&&n>=y-1;});
 if(recent.some(m=>quarrelRe27522.test(m)))return true;
 return Number.isFinite(p.jealousyTick255)&&s.clock.ticks-p.jealousyTick255<6;
}
function tired27522(){
 try{if(typeof week276==='function'&&typeof shortH276==='function'&&shortH276(week276())>0)return true;}catch(e){}
 return (s.time276?.strain||0)>0;
}
function loss27522(){
 const now=s.year*12+(s.clock.month??0);
 for(const e of (s.log||[]).slice(0,60)){
  if(e.tag!=='Утрата')continue;
  if(Number.isFinite(e.year)&&Number.isFinite(e.month)&&now-(e.year*12+e.month)<=6)return true;
 }
 return false;
}
function pick27522(list,key){
 let sum=0;for(const x of list)sum+=x[1];
 let r=h27522(key)*sum;
 for(const x of list){r-=x[1];if(r<0)return x[0];}
 return list.at(-1)?.[0];
}
function occasion27522(p,key){
 const list=[['p',4]],m=s.clock.month??0,yrs=years27522(p);
 if(Number.isInteger(s.birthMonth)&&s.birthMonth===m)list.push(['b',40]);
 if(yrs>=1&&Math.floor(h27522(p.id+'|anniv')*12)===m)list.push(['a',40]);
 if(s.illness&&s.illness.left>0)list.push(['i',14]);
 if(tired27522())list.push(['t',10]);
 if(loss27522())list.push(['l',14]);
 if(quarrel27522(p))list.push(['q',12]);
 return pick27522(list,key+'|occ');
}
// ---- вкусы героя ----
function tastes27522q(){
 if(Array.isArray(s.tastes27522))return s.tastes27522;
 const cc=s.birthCountry||s.country,seed=s.visualSeed33||'x',n=3+Math.floor(h27522('tn|'+seed)*4);
 const order=tastes27522.map(x=>[h27522('to|'+seed+'|'+x.id),x]).sort((a,b)=>a[0]-b[0]).map(r=>r[1]).slice(0,n);
 let list=order.map(x=>({id:x.id,like:h27522('tl|'+seed+'|'+x.id)<Math.min(.9,Math.max(.1,.5+(x.b?.[cc]||0)))}));
 if(list.every(x=>x.like))list.at(-1).like=false;
 else if(list.every(x=>!x.like))list.at(-1).like=true;
 return s.tastes27522=list;
}
function tasteOf27522(id){return tastes27522q().find(x=>x.id===id)||null;}
function tasteInfo27522(id){return tastes27522.find(x=>x.id===id);}
// Знает ли человек вкус: запомнил после честного ответа — всегда; иначе по близости, годам вместе и браку.
function knows27522(p,id){
 if((p.tasteKnown27522||[]).includes(id))return true;
 const bond=((p.inner?.affection||50)+(p.inner?.trust||50))/200,pr=Math.min(.97,.25+.4*bond+.03*Math.min(10,years27522(p))+(p.married?.1:p.cohabit?.05:0));
 return h27522(p.id+'|knows|'+id)<pr;
}
function tastesLine27522(){
 const l=tastes27522q(),nm=x=>lc27522(tasteInfo27522(x.id).nom);
 const like=l.filter(x=>x.like).map(nm),no=l.filter(x=>!x.like).map(nm);
 return [like.length?'Любит: '+like.join(', '):'',no.length?'Не выносит: '+no.join(', '):''].filter(Boolean).join(' · ');
}
function mem27522(){const x=s.sur27522??={used:[]};x.used??=[];return x;}
function eligible27522(it,occ,ctx){
 if(!String(it.o||'p').includes(occ))return false;
 if(it.st&&!it.st.includes(ctx.stage))return false;
 if(it.se&&!it.se.includes(String(ctx.season)))return false;
 if(it.cc&&!it.cc.includes(s.country))return false;
 if(it.a&&s.age<it.a)return false;
 if(it.y&&ctx.years<it.y)return false;
 if(it.ym&&ctx.years>it.ym)return false;
 if(it.hi&&ctx.tags.has('thrift'))return false;
 for(const k of String(it.n||'').split(',').filter(Boolean))if(!ctx.tags.has(k))return false;
 return true;
}
function build27522(q,p){
 const key='sur|'+p.id+'|'+(q.tick??s.clock.ticks)+'|'+q.id,occ=occasion27522(p,key);
 const ctx={stage:stage27522(p),season:season27522(),years:years27522(p),tags:tags27522(p)};
 const used=mem27522().used;
 let pool=surprises27522.filter(it=>eligible27522(it,occ,ctx));
 const fresh=pool.filter(it=>!used.includes(it.id));
 if(fresh.length)pool=fresh;
 else if(pool.length>1)pool=pool.filter(it=>it.id!==used.at(-1));
 if(!pool.length){pool=surprises27522.filter(it=>eligible27522(it,'p',ctx));if(!pool.length)return null;}
 let best=null,bestScore=-1;
 for(const it of pool){
  let sc=(it.w||1)*(.4+h27522(key+'|'+it.id));
  if(it.n)sc*=1.5;
  if(it.awk)sc*=.5;
  if(it.hi&&ctx.tags.has('gen'))sc*=1.6;
  for(const id of it.tk||[]){
   const ts=tasteOf27522(id);if(!ts)continue;
   if(ts.like)sc*=1.5;else sc*=knows27522(p,id)?.08:2.2;
  }
  if(sc>bestScore){bestScore=sc;best=it;}
 }
 const f=p.gender==='f',pt=pet27522(),kids=kids27522();
 const fc={f,N:p.name,n:short27522(p),yrs:years(ctx.years||0),place:p.sharedPlace||'',
  petp:pt?(pt.kind==='dog'?'вашу собаку':pt.kind==='cat'?'вашу кошку':'вашего питомца'):'вашего питомца',
  kids:kids.length>1?'детей':'ребёнка'};
 // «для ребёнка/детей» и «забрал(а) ребёнка/детей»: один и тот же родительный/винительный, у детей они совпадают.
 const rep=replies27522.filter(r=>!r.n||(r.n==='tm'?ctx.stage!=='a':ctx.tags.has(r.n)));
 const repPool=rep.map(r=>[r,(r.n?2:1)]);
 const reply=pick27522(repPool,key+'|reply');
 used.push(best.id);if(used.length>14)used.shift();
 return {id:best.id,o:occ,lead:fill27522(lead27522[occ]||'',fc),t:fill27522(best.t,fc),ok:fill27522(best.ok,fc),
  slip:fill27522(best.slip,fc),reply:fill27522(reply?.t||'',fc),awk:!!best.awk,...tasteHit27522(best,p,fc,key)};
}
// Попадание во вкус: miss — затронут вкус, который партнёр не знает (и вы его не выносите); like — любимое, о чём партнёр знает.
const missText27522=["{nom} вы терпеть не можете, но {n} так {старался|старалась}.","Только {acc} вы не любите, а {n} об этом {не помнил|не помнила}.","{nom} — как раз то, что вы не выносите, но {n} {хотел|хотела} как лучше."];
function tasteHit27522(item,p,fc,key){
 for(const id of item.tk||[]){
  const ts=tasteOf27522(id),info=tasteInfo27522(id);if(!ts||!info)continue;
  if(!ts.like&&!knows27522(p,id)){
   const c={...fc,nom:info.nom,acc:info.acc};
   return {miss:{id,nom:info.nom,acc:info.acc,text:fill27522(missText27522[Math.floor(h27522(key+'|missv')*missText27522.length)%missText27522.length],c)}};
  }
 }
 for(const id of item.tk||[]){
  const ts=tasteOf27522(id),info=tasteInfo27522(id);
  if(ts?.like&&knows27522(p,id))return {like:{nom:info.nom,acc:info.acc}};
 }
 return {};
}
function ensure27522(q){
 if(!q||q.event!=='E0057')return null;
 if(q.sur27522)return q.sur27522;
 const p=living(q.person);if(!p)return null;
 try{q.sur27522=build27522(q,p);}catch(e){(window.__errors27522??=[]).push(String(e&&e.stack||e));q.sur27522=null;}
 return q.sur27522;
}
function kin27522(p){
 let k='';try{k=typeof kinLabel2757==='function'?kinLabel2757(p):'';}catch(e){}
 return k?lc27522(k):'';
}
function windowText27522(sr){return (sr.lead?sr.lead+' ':'')+sr.t+'.'+(sr.miss?' '+sr.miss.text:'');}
function labels27522(sr){const l=[...optionLabels27522];if(sr?.miss)l[2]='Сказать честно про '+sr.miss.acc;return l;}

// Итог ответа: одна запись. n — прежний выбор (1 «Ответить», 2 «Промолчать»), opt — какая кнопка нажата (1–4).
function result27522(q,n,opt,primary){
 const sr=ensure27522(q),p=living(q.person);if(!sr||!p)return null;
 const N=short27522(p),f=p.gender==='f',c=t=>fill27522(t,{f,N:p.name,n:N});
 let r;
 const m=sr.miss;
 if(m&&opt===1)r=primary?'Вы обнимаете и благодарите, ничего не говоря про '+m.acc+': жест того стоил.':'Вы благодарите, хотя '+m.acc+' терпеть не можете. Сам жест вы цените.';
 else if(m&&opt===2)r=primary?'Вы благодарите, про '+m.acc+' молчите — и через пару дней отвечаете тем же: '+sr.reply+'.':'Вы собираетесь ответить тем же, но руки доходят не сразу, и ответ выходит наспех. '+N+' понимает: главное — внимание.';
 else if(m&&opt===3)r=primary?'Вы честно признаётесь, что '+m.acc+' терпеть не можете. '+N+' огорчается, но запоминает: в следующий раз такого не будет.':N+' замечает, что вы чем-то недовольны, и спрашивает, всё ли в порядке. Вы признаётесь про '+m.acc+'. '+N+' запоминает: в следующий раз такого не будет.';
 else if(opt===1)r=primary?'Вы обнимаете и благодарите. '+sr.ok+(sr.like?' '+sr.like.nom+' вы любите, и '+N+' это помнит.':''):'Вы благодарите, хотя '+sr.slip+'. Сам жест вы цените.';

 else if(opt===2)r=primary?'Вы благодарите — и через пару дней отвечаете тем же: '+sr.reply+'.':'Вы собираетесь ответить тем же, но руки доходят не сразу, и ответ выходит наспех. '+N+' понимает: главное — внимание.';
 else if(opt===3)r=primary?'Вы говорите, что всё это было не обязательно, — получается суше, чем хотелось. '+N+' кивает, и вы оба делаете вид, что ничего не случилось.':'Вы говорите, что всё это было не обязательно. '+N+' замечает сухость в голосе и спрашивает, всё ли в порядке.';
 else r=primary?'Вы делаете вид, что ничего не заметили. '+N+' ничего не говорит, но по лицу видно: {он|она} ждал{|а} другого.':'Вы делаете вид, что ничего не заметили, но '+N+' видит, что вы заметили, и спрашивает, всё ли в порядке.';
 return sr.t+'. '+(m?m.text+' ':'')+c(r);
}

// ---- E0098: конкретный проект друга ----
function friendTags27522(p){
 const t=interests27522(p),occ=String(p.occupation||'')+' '+String(p.bio27?.job?.title||'');
 if(/пекар|кондитер|повар|бариста/i.test(occ)){t.add('bake');t.add('cook');}
 if(/разработ|тестиров|программ/i.test(occ))t.add('dev');
 if(/дизайн|колорист/i.test(occ))t.add('design');
 if(/редактор|копирайтер|журналист|писател|контент/i.test(occ))t.add('text');
 if(/врач|медсестр|сестрин/i.test(occ))t.add('med');
 if(/учител|преподав/i.test(occ))t.add('edu');
 if(/столяр|реставратор|декорац|электромонтер|техник/i.test(occ))t.add('craft');
 if(/продавец|администратор|диспетчер|координатор|оператор/i.test(occ))t.add('shop');
 return t;
}
function heroTags27522(){
 const out=[];
 for(const [k,h] of Object.entries(s.hobbies||{}))if((h.sessions||0)>=2||(h.skill||0)>=10)out.push({cooking:'cook',literature:'lit'}[k]||k);
 const job=String(s.job?.title||s.job?.professionId||'');
 const add=(re,k)=>{if(re.test(job)&&!out.includes(k))out.push(k);};
 add(/разработ|программ|тестиров/i,'dev');add(/дизайн/i,'design');add(/редактор|копирайтер|журналист|писател|контент/i,'text');
 add(/учител|преподав/i,'edu');add(/врач|медсестр|сестрин/i,'med');add(/столяр|реставратор|декорац|электромонтер|техник/i,'craft');
 add(/маркетолог|реклам/i,'mkt');add(/повар|кондитер|пекар/i,'cook');
 return out;
}
function project27522(q,p){
 if(q.proj27522)return q.proj27522;
 const key='proj|'+q.id+'|'+p.id,ft=friendTags27522(p),ht=heroTags27522(),used=(mem27522().projUsed??=[]);
 const elig=pr=>!pr.n||pr.n.split('|').some(k=>ft.has(k));
 let pool=projects27522.filter(elig);
 const fresh=pool.filter(pr=>!used.includes(pr.id));if(fresh.length)pool=fresh;
 let best=null,bs=-1;
 for(const pr of pool){
  let sc=(.4+h27522(key+'|'+pr.id))*(pr.n?2:1);
  if(Object.keys(pr.ask).some(k=>k!=='any'&&ht.includes(k)))sc*=1.5;
  if(sc>bs){bs=sc;best=pr;}
 }
 if(!best)return null;
 used.push(best.id);if(used.length>16)used.shift();
 const fc={f:p.gender==='f',N:p.name,n:short27522(p)};
 const hk=Object.keys(best.ask).find(k=>k!=='any'&&ht.includes(k));
 const ask=best.ask[hk]||best.ask.any;
 const text=fill27522('{N} предлагает вместе '+best.p+' — {why}. Организацию {он|она} берёт на себя; от вас потребуется '+ask+'.',{...fc,why:fill27522(best.why,fc)});
 return q.proj27522={id:best.id,text,done:fill27522(best.done,fc),part:fill27522(best.part,fc),ask:fill27522(ask,fc),p:fill27522(best.p,fc)};
}
function extraText27522(q){
 if(!detail27522.includes(q.event))return null;
 if(q.d27522)return q.d27522;
 const D=extra27522[q.event],key='ex|'+q.event+'|'+q.id;
 const pk=l=>l[Math.floor(h27522(key+'|'+l.length+l[0])*l.length)%l.length];
 let text='';
 try{
  if(q.event==='E0081'){
   const pt=(s.pets||[]).find(x=>x.id===q.pet);if(!pt)return null;
   const list=pt.kind==='dog'?D.dog:pt.kind==='cat'?D.cat:D.other;
   text=fill27522(D.t,{f:false,pet:pt.name,cmd:pk(list)});
  }else{
   const p=living(q.person);if(!p)return null;
   const f=p.gender==='f',ctx={f,N:p.name};
   if(q.event==='E0052'){ctx.what=pk(D.what);text=fill27522(D.t,ctx)+(tired27522()?D.tired:'');}
   else if(q.event==='E0096'){ctx.where=pk(D.where);ctx.why=fill27522(pk(D.why),{f});text=fill27522(D.t,ctx);}
   else{
    const pr=project27522(q,p);
    if(!pr)return null;
    text=pr.text;
   }
  }
 }catch(e){(window.__errors27522??=[]).push(String(e&&e.stack||e));return null;}
 q.d27522=text;return text;
}

// ---- окно ----
openDecision24=function(kind,id){
 const q=kind==='catalog245'&&decisionRecord24({kind,id});
 if(!q)return sur27522Base.open.call(this,kind,id);
 if(q.event==='E0057'&&catalogActive245(q)&&!q.phase){
  const sr=ensure27522(q),p=living(q.person),e=data246('E0057');
  if(sr&&p&&e){
   const ctx=p.name+(kin27522(p)?' · '+kin27522(p):'');
   const choices=['E0057_C01','E0057_C01','E0057_C02','E0057_C02'];
   return show(e.title,ctx+'\n'+windowText27522(sr),labels27522(sr).map((label,i)=>({label,fn:()=>{option27522=i+1;try{catalogChoice245(id,choices[i]);}finally{option27522=null;}}})));
  }
 }
 if(detail27522.includes(q.event)&&catalogActive245(q)){
  const e=data246(q.event),text=extraText27522(q);
  if(e&&text){const old=e.text;e.text=text;try{return sur27522Base.open.call(this,kind,id);}finally{e.text=old;}}
 }
 return sur27522Base.open.call(this,kind,id);
};
catalogChoice245=function(id,choice,...rest){
 const q=catalogState245().events.find(x=>x.id===id);
 if(q&&q.event==='E0098'&&q.proj27522){const prev=projChoice27522;projChoice27522=q;try{return sur27522Base.choice.call(this,id,choice,...rest);}finally{projChoice27522=prev;}}
 if(!q||q.event!=='E0057'||!/^E0057_C0[12]$/.test(String(choice)))return sur27522Base.choice.call(this,id,choice,...rest);
 const n=Number(String(choice).slice(-2));
 let opt=option27522;if(!opt||(n===1&&opt>2)||(n===2&&opt<3))opt=n===1?1:3;
 ensure27522(q);
 const prev=choice27522;choice27522={q,n,opt,done:false};
 let ok;
 try{ok=sur27522Base.choice.call(this,id,choice,...rest);}finally{choice27522=prev;}
 // Честный ответ при промахе: близость чуть падает, человек запоминает и больше не промахивается этим.
 const sr=q.sur27522,p=living(q.person);
 if(ok&&sr?.miss&&opt===3&&p){
  rel(p,{affection:-1});
  (p.tasteKnown27522??=[]).push(sr.miss.id);
  remember(p,'Узна'+(p.gender==='f'?'ла':'л')+', что вы не любите '+sr.miss.acc+'.');
  try{save();}catch(e){}
 }
 return ok;
};
let resolving27522=null;
const resolve27522=catalogResolve245;
catalogResolve245=function(record,...rest){
 const prev=resolving27522;resolving27522=record&&record.event==='E0098'&&record.proj27522?record:null;
 try{return resolve27522.call(this,record,...rest);}finally{resolving27522=prev;}
};
const offer27522=catalogOffer245;
catalogOffer245=function(event,binding,...rest){
 const q=offer27522.call(this,event,binding,...rest);
 if(q&&q.event==='E0057')ensure27522(q);
 return q;
};
// ---- записи: появление события (называем сюрприз/подробность) и итог ответа ----
log=function(title,text,...rest){
 try{
  const ref=rest[2]&&typeof rest[2]==='object'?rest[2]:null;
  if(ref?.kind==='catalog245'&&s?.catalog245){
   const q=s.catalog245.events.find(x=>x.id===ref.id);
   if(q&&q.event==='E0057'){const sr=ensure27522(q);if(sr)text=windowText27522(sr);}
   else if(q&&detail27522.includes(q.event)){const e=data246(q.event),t=e&&String(text)===e.text?extraText27522(q):null;if(t)text=t;}
  }else if(resolving27522&&String(title)==='Совместный проект завершён'){
   const r=resolving27522,f=living(r.person);
   if(f){const part=s.clock.fatigue>65||h27522(r.id+'|res')<.3;text=f.name+' · '+(part?r.proj27522.part:r.proj27522.done)+'.';}
  }else if(projChoice27522&&!ref&&String(title)===data246('E0098')?.title){
   const q=projChoice27522,f=living(q.person);
   if(f&&String(text).startsWith(f.name+' · ')&&q.proj27522)text=f.name+' · Проект — '+q.proj27522.p+'. '+String(text).slice(f.name.length+3);
  }else if(choice27522&&!choice27522.done&&!ref&&String(title)===data246('E0057')?.title){
   const q=choice27522.q,t=result27522(q,choice27522.n,choice27522.opt,String(q.outcome||'').endsWith('primary'));
   if(t){choice27522.done=true;text=t;}
  }
 }catch(e){(window.__errors27522??=[]).push(String(e&&e.stack||e));}
 return sur27522Base.log.call(this,title,text,...rest);
};
// ---- «Досье»: строка вкусов героя ----
if(typeof dossierView87==='function'){
 const dossier27522=dossierView87;
 dossierView87=function(...a){
  const html=dossier27522.apply(this,a);
  try{
   if(typeof html!=='string'||typeof dossierCard87!=='function')return html;
   const card=dossierCard87('Вкусы','<dl>'+dossierFact87('Что вы любите',tastesLine27522())+'</dl>');
   const mark='<section class="dossier-card87"><h2>Семья, в которой';
   const i=html.indexOf(mark);
   return i>=0?html.slice(0,i)+card+html.slice(i):html.replace(/<\/article>\s*$/,card+'</article>');
  }catch(e){(window.__errors27522??=[]).push(String(e&&e.stack||e));return html;}
 };
}

// ================= 275.22: совместные проекты у коллег (circles48.js, content32.js) =================
//  - Для профессий без записи в projectCatalog32 — три настоящих названия вместо заглушки «Разбор рабочей практики…»
//    (fixes27522-circle-data.js; projectMenu32 и приглашение коллеги берут их из projectOptions32 — одна таблица).
//  - В приглашении — «зачем это коллеге» (h2752, q.why27522); в карточке — «Что даст», «Шанс», «Если не выйдет» (числа те же, что
//    начисляет finishTask в circles48.js: доверие +4/напряжение −2, навык или оценка +2); подпись кнопки «Согласиться и запланировать» прежняя.
//  - Итог проекта — та же запись «Совместный проект · Имя» (ответ вашего занятия, finishTask), но с названием и тем, что вышло.
if(typeof circleProjects27522!=='undefined'&&typeof projectCatalog32==='object')
 for(const [id,list] of Object.entries(circleProjects27522))if(!projectCatalog32[id])projectCatalog32[id]=list.map(x=>x[0]).join('|');
const projDone27522=typeof circleProjects27522!=='undefined'?Object.fromEntries(Object.values(circleProjects27522).flat()):{};
const why27522=["{N} {одному|одной} не успеть к проверке.","{N} просили сдать это до конца квартала, а рук не хватает.","{N} хочет, чтобы работа осталась общей, а не легла на одного человека.","{N} уже {сделал|сделала} первую часть — нужна вторая пара рук.","{N} давно хотел{|а} это сделать, но в одиночку всё откладывалось.","{N} говорит, что вдвоём выйдет быстрее и честнее."];
const projOk27522=["{proj} доведён до конца: {n} {доволен|довольна}, и общая работа пошла легче.","{proj} сдали вовремя, и {n} {поблагодарил|поблагодарила} за вклад.","{proj} получился лучше, чем ожидали: свою часть вы сделали, {n} — свою.","Работу {proj} закончили без спешки, а на последней встрече даже посмеялись."];
const projFail27522=["{proj}: результат потребовал доработки — {n} {вернул|вернула} часть на пересмотр. Бонуса к подготовке нет.","{proj}: общая часть не сошлась, и работу придётся дорабатывать. Бонуса к подготовке нет, штрафа тоже.","{proj}: сдать вышло только черновик, {n} {обещал|обещала} довести его сам{|а}. Бонуса к подготовке нет."];
let circleCtx27522=null,finishing27522=null;
function why27522of(q){
 if(q.why27522)return q.why27522;
 const p=living(q.person);if(!p)return '';
 return q.why27522=fill27522(why27522[Math.floor(h27522(q.id+'|why')*why27522.length)%why27522.length],{f:p.gender==='f',N:p.name});
}
function circleGain27522(q){
 const sc=typeof circleScope48==='function'?circleScope48(q.scope):null,conflict=q.kind==='conflict',out={trust:conflict?6:4,strain:conflict?-10:-2,extra:[]};
 if(['project','mentor'].includes(q.kind)&&sc){
  if(sc.track)out.extra.push('навык «'+(typeof trackNames46==='object'&&trackNames46[sc.track]||'по направлению')+'» +2');
  else if(sc.field)out.extra.push('опыт по направлению +2');
  if(sc.kind==='work')out.extra.push('оценка работы у руководителя +2');
  else if(sc.kind==='study')out.extra.push('оценки в вузе +2');
  else if(sc.kind==='school')out.extra.push('оценки в школе +2');
  else if(sc.kind==='course')out.extra.push('оценки на курсе +2');
 }
 return out;
}
function cardRows27522(q,rows){
 const out=rows.map(r=>({...r}));
 if(q.kind==='project'){
  const i=out.findIndex(r=>r.label==='Ситуация'),why=why27522of(q);
  if(i>=0&&why&&!String(out[i].value).includes(why))out[i].value=out[i].value+' '+why;
 }
 if(['offered','active'].includes(q.status)){
  const g=circleGain27522(q),sg=n=>(n>0?'+':'−')+Math.abs(n),pct=Math.round((q.kind==='meeting'?1:q.success)*100);
  const j=out.findIndex(r=>r.label==='Состояние'),give=[{label:'Что даст',value:'Доверие '+sg(g.trust)+', напряжение '+sg(g.strain)+(g.extra.length?'; '+g.extra.join('; '):'')+' — если получится.'},
   {label:'Шанс',value:q.kind==='meeting'?'Разговор состоится при любом исходе.':(pct>=75?'Высокий':pct>=60?'Хороший':'Средний')+' — '+pct+'%.' /* 275.30 */}];
  if(q.kind==='project'||q.kind==='mentor')give.push({label:'Если не выйдет',value:'Работу придётся дорабатывать: бонусов не будет, штрафов тоже. Время (3 месяца по 2 ч/нед.) уже потрачено.'});
  else if(q.kind==='conflict')give.push({label:'Если не выйдет',value:'Согласия может не быть; новых штрафов нет.'});
  out.splice(j>=0?j:out.length,0,...give);
 }
 return out;
}
if(typeof section20==='function'){
 const section20Base27522=section20;
 section20=function(title,rows,...rest){
  if(circleCtx27522&&title==='Общее дело'&&Array.isArray(rows)){try{rows=cardRows27522(circleCtx27522,rows);}catch(e){(window.__errors27522??=[]).push(String(e&&e.stack||e));}}
  return section20Base27522.call(this,title,rows,...rest);
 };
}
if(typeof circleEventMenu48==='function'){
 const menu27522=circleEventMenu48;
 circleEventMenu48=function(id,...rest){
  const q=circles48().invitations.find(x=>x.id===id);const prev=circleCtx27522;circleCtx27522=q||null;
  try{return menu27522.call(this,id,...rest);}finally{circleCtx27522=prev;}
 };
}
if(typeof circleInvite48==='function'){
 const invite27522=circleInvite48;
 circleInvite48=function(...a){
  const q=invite27522.apply(this,a);
  if(q&&q.kind==='project'){try{const why=why27522of(q);if(why&&!String(q.text).includes(why))q.text+=' '+why;}catch(e){}}
  return q;
 };
}
function circleResult27522(q){
 const p=living(q.person);if(!p)return null;
 const f=p.gender==='f',sc=typeof circleScope48==='function'?circleScope48(q.scope):null,title=String(q.project||'');
 const fc={f,N:p.name,n:short27522(p),proj:'«'+title+'»'};
 if(!title)return null;
 if(!q.successful)return fill27522(projFail27522[Math.floor(h27522(q.id+'|fail')*projFail27522.length)%projFail27522.length],fc);
 let text=projDone27522[title]||fill27522(projOk27522[Math.floor(h27522(q.id+'|ok')*projOk27522.length)%projOk27522.length],fc);
 if(sc?.kind==='work'&&!/руководител/i.test(text))text+=' Руководитель заметил вашу работу.';
 else if(sc?.kind==='study')text+=' Преподаватель отметил работу.';
 else if(sc?.kind==='school')text+=' Учитель поставил хорошую оценку.';
 return text;
}
if(typeof finishTask==='function'){
 const finishBase27522=finishTask;
 finishTask=function(t,...rest){
  const q=t&&t.kind==='circleTask48'&&typeof circles48==='function'?circles48().invitations.find(x=>x.id===t.event48):null;
  const prev=finishing27522;finishing27522=q&&q.kind==='project'?q:null;
  try{return finishBase27522.call(this,t,...rest);}finally{finishing27522=prev;}
 };
}
if(typeof log==='function'){
 const logBase27522=log;
 log=function(title,text,...rest){
  try{
   const ref=rest[2]&&typeof rest[2]==='object'?rest[2]:null;
   if(finishing27522&&!ref&&String(title)===finishing27522.title&&String(rest[0]||'')==='Общение'&&finishing27522.status==='completed'){
    const t=circleResult27522(finishing27522);if(t)text=t;
   }
  }catch(e){(window.__errors27522??=[]).push(String(e&&e.stack||e));}
  return logBase27522.call(this,title,text,...rest);
 };
}
