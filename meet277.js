'use strict';
// Сборка 277m «Встречи: что выбрать и как прошло» (решения владелицы 30.11, owner-requests-2511 п. 24 и 62).
// Подключается после director277.js, перед bootstrap61.js; данные — meet277-data.js (tools/meet277_build.py из docs/meet).
//
// 1. Выбор, как у кино (films269): «Сходить на выставку» / «Свидание на выставке» — 3–4 музея города с выставками
//    этого сезона (● настоящий музей, ○ придуманный; выставка — по темам музея, году и кварталу, по зерну жизни);
//    «Приготовить ужин вместе» / «Свидание: готовить вместе» — 3–4 блюда: кухня героя, кухня человека (по
//    происхождению), что обычно готовят дома в стране, интернациональное. Кнопки ловятся по точной подписи, как
//    cinemaOptions269; выбор попадает в задачу встречи (t.meet277m) через task16 — как __filmChoice269.
// 2. Итог встречи — настоящий текст по уже посчитанному исходу: отношения (близость, доверие, напряжение, недавняя
//    ссора), состояние героя и человека (неделя не помещается, болезнь), что у человека в жизни (работа, учёба, дети,
//    переезд), выбор (блюдо × умение готовить, выставка × интересы, фильм). Детали — по зерну жизни (h2752), случайные
//    числа игры не тратятся. «Пошло не так» — со следствием: напряжение +4 и строка в памяти человека («тот вечер,
//    когда…»); ни денег, ни здоровья. Иногда мелкий подарок — строка в памяти человека. Запись одна: текст той же
//    записи, которую пишет встреча (класс и лимиты 277a не меняются).
// 3. Тёплая деталь года («Даниэла научила готовить блюдо из своей кухни — моле») — для «Итогов года» (director277.js).

const meet277mBase={finishTask,task16,show};
const meetLabels277m={'Сходить на выставку':'museum','Свидание на выставке':'museum','Приготовить ужин вместе':'cook','Свидание: готовить вместе':'cook'};
// Вид встречи → сцена текста.
const meetScene277m={restaurant:'restaurant',dateWalk:'walk',home:'home',cinema:'cinema',dateCinema255:'cinema',
 exhibition:'museum',dateMuseum255:'museum',board:'board',dateBoard255:'board',cook:'cook',dateCook255:'cook',
 talk:'talk',weekend:'weekend',datePicnic255:'picnic',dateConcert255:'concert',
 play255:'play',park255:'park',draw255:'draw',study255:'study'};

function h277m(key){return typeof h2752==='function'?h2752('277m|'+key):((typeof visualHash49==='function'?visualHash49('277m|'+key):.5));}
function pick277m(list,key){return list?.length?list[Math.floor(h277m(key)*list.length)%list.length]:undefined;}
function lc277m(t){t=String(t||'');return t.charAt(0).toLowerCase()+t.slice(1);}
function cap277m(t){t=String(t||'');return t.charAt(0).toUpperCase()+t.slice(1);}
function qt277m(t){return '«'+String(t??'').replace(/«/g,'„').replace(/»/g,'“')+'»';}
function g277m(p,m,f){return p?.gender==='f'?f:m;}
// Второе упоминание в той же записи — личным именем (если оно есть в полном), без склонения.
function short277m(p){const g=String(p?.givenName166||'').trim();return g&&String(p.name).split(' ').includes(g.split(' ')[0])?g:p.name;}
function meet277m(){const x=s.meet277m??={v:1,bad:{},warm:[]};x.bad??={};x.warm??=[];return x;}
function data277m(){return typeof meet277mData==='object'?meet277mData:typeof meet277Data==='object'?meet277Data:null;}

// ---------- Музеи и выставки ----------
let museumIndex277m=null;
function museumRow277m(r,cc,city){
 const cands=String(r[6]||'').split(' ').filter(Boolean).map(x=>{const [w,i]=x.split(':');return [+w,+i];});
 return {id:r[0],real:!!r[1],name:r[2],type:r[3],what:r[4],topics:String(r[5]||'').split(' ').filter(Boolean),cands,master:r[7]||'',hl:r[8]||[],cc,city};
}
function museumById277m(id){
 const D=data277m();if(!D||!id)return null;
 if(!museumIndex277m){museumIndex277m=new Map();for(const [cc,cs] of Object.entries(D.museums))for(const [city,rows] of Object.entries(cs))for(const r of rows)museumIndex277m.set(r[0],[r,cc,city]);}
 const x=museumIndex277m.get(id);return x?museumRow277m(...x):null;
}
function museumsHere277m(){
 const D=data277m();if(!D||!s)return [];
 const cc=s.country,cs=D.museums[cc]||{};
 let city=null;try{city=residenceCity();}catch(e){}
 // Город без своих музеев в данных — ближайший по списку страны (столица или первый город).
 if(!cs[city])city=(countries[cc]?.cities||[]).find(x=>cs[x])||Object.keys(cs)[0];
 return (cs[city]||[]).map(r=>museumRow277m(r,cc,city));
}
function season277m(month=s.clock.month){return Math.floor(((month??0)%12)/3);}
function decWord277m(year,k){return ((Math.floor(year/10)*10)+10*k)+'-х';}
// Выставка музея на квартал: шаблоны тем музея с весами (первая тема тяжелее), мастер — сам человек музея или мастер
// страны; зерно — жизнь + музей + год + квартал (выставка идёт три месяца). Как build_exhibits.gen.
function exhibit277m(m,year,q,avoid=[]){
 const D=data277m();if(!D||!m)return '';
 const country=String(D.country[m.cc]||'').split('|'),masters=D.masters[m.cc]||[];
 const master=String(m.master||pick277m(masters,'master|'+m.id+'|'+year+'|'+q)||'|').split('|');
 const fill=t=>{
  const out=String(t).replace(/\{([^{}]+)\}/g,(all,k)=>{
   if(k==='мастер')return master[0]||'';if(k==='мастер.р')return master[1]||master[0]||'';
   if(k==='город')return m.city;if(k==='страна')return country[0]||'';if(k==='страна.р')return country[1]||country[0]||'';
   let x=/^dec([+-]\d+)?$/.exec(k);if(x)return decWord277m(year,+(x[1]||0));
   x=/^y([+-]\d+)$/.exec(k);if(x)return String(year+(+x[1]));
   return '';
  });
  return cap277m(out);
 };
 const pool=m.cands.slice();
 for(let tries=0;pool.length&&tries<40;tries++){
  const tot=pool.reduce((a,[w])=>a+w,0);let r=h277m('ex|'+m.id+'|'+year+'|'+q+'|'+tries)*tot,j=0;
  for(;j<pool.length-1;j++){r-=pool[j][0];if(r<0)break;}
  const t=fill(D.tpl[pool[j][1]]);pool.splice(j,1);
  if(t&&!avoid.includes(t))return t;
 }
 return '';
}
// 3–4 музея города с выставками этого сезона: до двух настоящих и придуманные; одна выставка — один раз.
function exhibitsNow277m(n=4){
 const year=s.year,q=season277m(),all=museumsHere277m();
 if(!all.length)return [];
 const key='now|'+(all[0]?.city||'')+'|'+year+'|'+q;
 const order=list=>list.map((m,i)=>[h277m(key+'|'+m.id),m]).sort((a,b)=>a[0]-b[0]).map(x=>x[1]);
 const real=order(all.filter(m=>m.real)),fic=order(all.filter(m=>!m.real));
 const take=[...real.slice(0,2),...fic.slice(0,n-Math.min(2,real.length))];
 for(const m of [...real.slice(2),...fic])if(take.length<Math.min(n,all.length)&&!take.includes(m))take.push(m);
 const out=[],used=[];
 for(const m of take.slice(0,n)){const ex=exhibit277m(m,year,q,used);if(!ex)continue;used.push(ex);out.push({m,ex,y:year,q});}
 return out;
}
const museumTypeWord277m={'искусство':'Искусство','история':'История','наука':'Наука','природа':'Природа','техника':'Техника',
 'город':'Город','дом-музей':'Дом-музей','фото':'Фотография','современное':'Современное искусство','детский':'Для детей','ремесло':'Ремёсла'};
const seasonEnd277m=['до конца марта','до конца июня','до конца сентября','до конца декабря'];

// ---------- Кухни и блюда ----------
let dishIndex277m=null;
function dishRow277m(r,key,c){return {id:r[0],name:r[1],what:r[2],diff:+r[3]||2,occ:String(r[4]||'').split(' ').filter(Boolean),pop:String(r[5]||'').split(' ').filter(Boolean),key,cuisine:c[0]};}
function dishById277m(id){
 const D=data277m();if(!D||!id)return null;
 if(!dishIndex277m){dishIndex277m=new Map();for(const [k,c] of Object.entries(D.cuisines))for(const r of c[2])dishIndex277m.set(r[0],[r,k,c]);}
 /* 357: казахская кухня — ключ kz (был kk, как язык): блюда «kk-N» прежних сохранений — те же блюда «kz-N» */
 const x=dishIndex277m.get(id)||(typeof id==='string'&&/^kk-\d+$/.test(id)?dishIndex277m.get('kz-'+id.slice(3)):null);return x?dishRow277m(...x):null;
}
// Кухни человека: по происхождению (для «коренное» — по стране рождения) и своя кухня страны рождения.
function cuisinesOf277m(who){
 const D=data277m();if(!D||!who)return [];
 const birth=who.birthCountry||who.country||s.country,out=[];
 for(const o of who.origins||[]){
  const v=D.origins[o];if(!v)continue;
  const k=typeof v==='string'?v:(v[birth]||v[who.country]||v.default);
  if(k&&D.cuisines[k]&&!out.includes(k))out.push(k);
 }
 for(const [k,c] of Object.entries(D.cuisines))if(String(c[1]).split(' ').includes(birth)&&!out.includes(k))out.push(k);
 return out;
}
const south277m=countriesOf('south'); /* 356: реестр стран */
function summer277m(){const m=s.clock.month??0,q=south277m.includes(s.country)?(m+6)%12:m;return q>=5&&q<=7;}
// 3–4 блюда: ваша кухня, кухня человека, что дома готовят в стране, интернациональное (без повторов).
function dishesFor277m(p){
 const D=data277m();if(!D||!s)return [];
 const key='dish|'+(p?.id||'-')+'|'+s.clock.ticks,ok=d=>!d.occ.includes('летом')||summer277m()||d.occ.length>1;
 const all=k=>(D.cuisines[k]?.[2]||[]).map(r=>dishRow277m(r,k,D.cuisines[k])).filter(ok);
 const mine=cuisinesOf277m(s),theirs=p?cuisinesOf277m(p):[],out=[],used=new Set();
 const add=(list,why,k)=>{const l=list.filter(d=>!used.has(d.id)&&!out.some(x=>x.name===d.name));const d=pick277m(l,key+'|'+k);if(d){used.add(d.id);out.push({...d,why});}};
 add(mine.flatMap(all),'mine','a');
 const other=theirs.filter(k=>!mine.includes(k));
 if(p)add((other.length?other:theirs).flatMap(all),other.length?'theirs':'both','b');
 const intl=all('intl').filter(d=>d.pop.includes(s.country));
 add(Object.keys(D.cuisines).filter(k=>k!=='intl').flatMap(all).filter(d=>d.pop.includes(s.country)&&!mine.includes(d.key)&&!other.includes(d.key)),'home','c');
 add(intl,'intl','d');
 if(out.length<3)add(Object.keys(D.cuisines).filter(k=>k!=='intl').flatMap(all).filter(d=>d.pop.includes(s.country)),'home','e');
 if(out.length<3)add(intl,'intl','f');
 return out.slice(0,4);
}
function where277m(){const D=data277m();return String(D?.country?.[s.country]||'').split('|')[2]||'здесь';}
function dishWhy277m(d,p){
 if(d.why==='mine')return 'Вы знаете это блюдо с детства';
 if(d.why==='theirs')return p?p.name+' '+g277m(p,'знает','знает')+' это блюдо с детства':'Блюдо из другой кухни';
 if(d.why==='both')return 'Это блюдо знаете вы оба';
 if(d.why==='home')return 'Его часто готовят дома '+where277m();
 return 'Его готовят дома по всему миру';
}
const diffWord277m=['','Просто','Нужно немного умения','Сложно: нужны время и умение'];

// ---------- Выбор в окне (как афиша кино) ----------
let who277m=null;
function meetPerson277m(id){return id?(typeof candidate18==='function'?candidate18(id):null)||(typeof living==='function'?living(id):null):null;}
function museumPicker277m(title,done){
 const list=exhibitsNow277m(4),q=season277m();
 window.__meetPicking277m=true;
 try{
  show(title,'Что идёт в музеях · '+(list[0]?.m.city||'')+'. ● — музей, который есть на самом деле, ○ — придуманный. Можно выбрать заранее или решить на месте.',[
   ...list.map(x=>({label:(x.m.real?'● ':'○ ')+x.m.name+': '+qt277m(x.ex),hint:(museumTypeWord277m[x.m.type]||cap277m(x.m.type))+' · '+x.m.what+'. Выставка идёт '+seasonEnd277m[q]+'.',
    fn:()=>done({k:'museum',mus:x.m.id,ex:x.ex,y:x.y,q:x.q})})),
   {label:'Решить на месте',hint:'Музей выберете в тот день',fn:()=>done({k:'museum'})}
  ]);
 }finally{window.__meetPicking277m=false;}
}
function dishPicker277m(title,p,done){
 const list=dishesFor277m(p);
 window.__meetPicking277m=true;
 try{
  show(title,'Что готовим? В списке — '+(p?'ваша кухня и кухня, которую знает '+p.name:'ваша кухня')+', то, что обычно готовят дома '+where277m()+', и блюда, которые готовят по всему миру.',[
   ...list.map(d=>({label:d.name,hint:d.cuisine+' · '+d.what+'. '+dishWhy277m(d,p)+'. '+diffWord277m[d.diff]+'.',fn:()=>done({k:'cook',dish:d.id})})),
   {label:'Решить у плиты',hint:'Блюдо выберете в тот день',fn:()=>done({k:'cook'})}
  ]);
 }finally{window.__meetPicking277m=false;}
}
function withMeetChoice277m(kind,label,p,run){
 const go=x=>{window.__meetChoice277m=x;try{return run();}finally{window.__meetChoice277m=null;}};
 return kind==='museum'?museumPicker277m(label,go):dishPicker277m(label,p,go);
}
show=function(title,text,opts=[],...rest){
 if(s&&!s.dead&&Array.isArray(opts)&&!window.__meetPicking277m&&data277m()){
  // Человек встречи: меню, которое открыло окно (who277m), иначе имя в заголовке «… · Имя».
  let p=meetPerson277m(who277m);
  if(!p){const name=String(title||'').split(' · ')[1];if(name)p=(s.people||[]).find(x=>x.alive&&x.name===name)||(typeof romanceState18==='function'?(/* 427: только чтение — окно с « · » в заголовке не заводит s.romance18 */typeof on427==='function'&&on427()?s.romance18:romanceState18())?.pool?.find(x=>x.name===name):null)||null;}
  opts=opts.map(o=>{
   const kind=meetLabels277m[o?.label];
   if(!kind||o.disabled||o.meet277m||typeof o.fn!=='function')return o;
   return {...o,meet277m:true,fn:()=>withMeetChoice277m(kind,o.label,p,()=>o.fn())};
  });
 }
 return meet277mBase.show.call(this,title,text,opts,...rest);
};
// Меню, из которых зовут на встречу: запоминают человека, пока рисуют окно.
for(const [name,arg] of [['meetingList255',a=>a[0]],['meetingsMenu53',a=>a[0]],['dateMenu53',a=>a[0]],['otherDates2755',a=>a[0]?.id]]){
 const base=window[name];if(typeof base!=='function')continue;
 window[name]=function(...a){const prev=who277m;who277m=arg(a)||null;try{return base.apply(this,a);}finally{who277m=prev;}};
}
// Приглашение от человека («Согласиться» на выставку или готовку) — тоже через выбор, как кино (withFilm2755).
// Чьё приглашение открыто — запоминает окно приглашения (initiativeMenu68).
let lastInvite277m=null;
if(typeof initiativeMenu68==='function'){
 const base=initiativeMenu68;
 initiativeMenu68=function(id,...rest){try{lastInvite277m=initiatives68().offers.find(q=>q.id===id)?.person||null;}catch(e){}return base.call(this,id,...rest);};
}
if(typeof withFilm2755==='function'){
 const base=withFilm2755;
 withFilm2755=function(k,title,run){
  const kind=k==='dateMuseum255'||k==='exhibition'?'museum':k==='dateCook255'||k==='cook'?'cook':null;
  if(!kind||!data277m())return base.call(this,k,title,run);
  // Человек — из заголовка окна приглашения («Нина зовёт …»), иначе из последнего открытого приглашения.
  let p=null;
  try{const h=String($('#modal h2')?.textContent||'');if(h.includes(' зовёт ')){const name=h.split(' зовёт ')[0];p=(s.people||[]).find(x=>x.alive&&x.name===name)||null;}}catch(e){}
  if(!p)p=meetPerson277m(lastInvite277m);
  return withMeetChoice277m(kind,meetingKinds53[k]?.name||title,p,run);
 };
}
task16=function(...args){
 const before=s?.clock?.tasks?.length??0,out=meet277mBase.task16.apply(this,args);
 if(window.__meetChoice277m&&s.clock.tasks.length>before)s.clock.tasks.at(-1).meet277m={...window.__meetChoice277m};
 return out;
};

// ---------- Как прошло ----------
const quarrelRe277m=/ссор|спор(?!т)|ревн|подозрен|обид|расстро|скандал/i;
function quarrel277m(p){
 const y=s.year,recent=(p.memories||[]).slice(-6).filter(m=>{const n=parseInt(m,10);return Number.isFinite(n)&&n>=y-1;});
 if(recent.some(m=>quarrelRe277m.test(m)))return true;
 if(Number.isFinite(p.jealousyTick255)&&s.clock.ticks-p.jealousyTick255<6)return true;
 return false;
}
function tired277m(){try{return typeof week276==='function'&&typeof shortH276==='function'&&shortH276(week276())>0;}catch(e){return false;}}
function heroIll277m(){return !!(s.illness&&s.illness.left>0);}
function personIll277m(p){return !!(p.illness||p.child55?.illness?.status==='active'||(p.bio27?.health??90)<45);}
function interests277m(p){
 const out=new Set([...(p.agency55?.interests||[]),...(p.interests18||[])]);
 const occ=String(p.occupation||'')+' '+String(p.bio27?.job?.title||'');
 if(/худож|дизайн|куратор|реставрат|иллюстр|галере|музе|архитект/i.test(occ))out.add('art');
 if(/фотограф/i.test(occ))out.add('photo');
 if(/повар|кондитер|пекар|шеф/i.test(occ))out.add('cooking');
 if(/музык|певиц|певец|вокал|композит/i.test(occ))out.add('music');
 if(/актёр|актер|актрис|режисс|сценар|кино/i.test(occ)){out.add('film');out.add('theatre');}
 if(/историк|учител|преподав|библиотек|писател|журналист|редактор/i.test(occ))out.add('literature');
 if(/инженер|учён|учен|исследоват|физик|химик|биолог|программ/i.test(occ))out.add('science');
 if(/садов|агроном|флорист|ветеринар|эколог/i.test(occ))out.add('garden');
 if(/тренер|спорт/i.test(occ))out.add('sport');
 return out;
}
const topicHobby277m={'живопись':'art','уличное':'art','фотография':'photo','музыка':'music','сцена':'theatre','еда':'cooking',
 'напитки':'cooking','рынок':'cooking','растения':'garden','животные':'garden','спорт':'sport','горы':'sport','книги':'literature',
 'персона':'literature','дом':'literature','легенды':'literature','наука':'science','небо':'science','звёзды':'science',
 'промышленность':'science','транспорт':'science','палеонтология':'science','медицина':'science','мода':'art','ткани':'art','ремесло':'art'};
// Выставка × интересы человека: 1 — зашла, −1 — не его, 0 — ровно.
function museumFit277m(m,p){
 if(!m||!p)return 0;
 const want=interests277m(p),has=m.topics.map(t=>topicHobby277m[t]).filter(Boolean);
 if(has.some(h=>want.has(h)))return 1;
 if(!want.size)return 0;
 return h277m('fit|'+m.id+'|'+p.id)<.45?-1:0;
}
// Блюдо × умение: ваше увлечение «Кулинария» и умение человека (повар, интерес к готовке). 1 — вышло, 0 — почти, −1 — нет.
function dishResult277m(d,p,key){
 if(!d)return 0;
 const mine=s.hobbies?.cooking,skill=Math.max(mine?Math.min(1,(mine.sessions||0)/10)*.6+(mine.interest||50)/250:.15,p&&interests277m(p).has('cooking')?.75:.2);
 const x=skill+h277m('dish|'+key)*.9-d.diff*.3;
 return x>=.35?1:x>=.05?0:-1;
}
function filmLiked277m(film,p,key){
 const fan=p&&interests277m(p).has('film')?.15:0,top=film?.top250?.15:0;
 return h277m('film|'+key)+fan+top>.42;
}
// Исход: число по отношениям и состоянию + выбор + деталь по зерну. great / good / meh / bad.
function outcome277m(t,p,scene,ctx){
 const inner=ctx.inner||p.inner||{},bond=ctx.bond??p.bond??50;
 const f={tired:tired277m(),ill:heroIll277m(),pill:personIll277m(p),quarrel:quarrel277m(p),strain:inner.strain??10};
 let q=.62+(bond-50)/400+((inner.trust??50)-50)/600-Math.max(0,f.strain-20)/220;
 if(f.tired)q-=.15;if(f.ill)q-=.15;if(f.pill)q-=.1;if(f.quarrel)q-=.18;if(s.mood<30)q-=.06;
 if(ctx.partner)q+=.03;
 if(scene==='museum')q+=ctx.fit*.1;
 if(scene==='cook')q+=ctx.dish===1?.05:ctx.dish===0?-.04:-.2;
 if(scene==='cinema'&&ctx.film)q+=ctx.liked?.06:-.08;
 q+=(h277m('q|'+ctx.key)-.5)*.6;
 // Изредка не задаётся и у самых близких — мелочь, усталость, день не тот.
 const luck=h277m('luck|'+ctx.key)<.04;
 const tier=luck?'bad':q>=.85?'great':q>=.55?'good':q>=.4?'meh':'bad';
 // Что больше всего потянуло вниз — причина, если не задалось.
 const why=[['dish',scene==='cook'&&ctx.dish===-1?.2:0],['quarrel',f.quarrel?.18:0],['strain',Math.max(0,f.strain-20)/220],
  ['tired',f.tired?.15:0],['ill',f.ill?.15:0],['pill',f.pill?.1:0],['museum',scene==='museum'&&ctx.fit<0?.1:0],
  ['film',scene==='cinema'&&ctx.film&&!ctx.liked?.08:0]].sort((a,b)=>b[1]-a[1]);
 return {tier,q,why:!luck&&why[0][1]>0?why[0][0]:'none',f};
}

// ---------- Тексты ----------
const seasons277m=[
 ['Шли быстро, грея руки о стаканы с чаем.','На улице подморозило, зато было светло и пусто.','Ветер гнал прохожих по домам, а вы всё не расходились.'],
 ['Первое тёплое солнце — даже куртки сняли.','Всё вокруг только начинало зеленеть.','Под ногами ещё лужи, но пахло весной.'],
 ['Вечер был тёплый, светло до самой ночи.','Жара спала только к вечеру — самое время пройтись.','Ели мороженое на ходу, оно таяло быстрее, чем вы успевали.'],
 ['Под ногами шуршали листья.','Небо было низкое, но дождь так и не начался.','Пахло мокрыми листьями и чьим-то костром.']
];
const tropic277m=['Жара спала только к вечеру — самое время пройтись.','Короткий ливень загнал под навес, потом снова вышло солнце.','Вечер был душный, зато улицы ожили.'];
function seasonLine277m(key){
 const tropic=inGroup(s.country,'tropic'); /* 356 */
 const sea=south277m.includes(s.country)?(season277m()+2)%4:season277m();
 return pick277m(tropic?tropic277m:seasons277m[sea],key+'|sea');
}
// Что обсуждали: из жизни человека (переезд, дети, учёба, работа, планы) — чаще, или из вашей, или просто так.
const talkPlain277m=['Перемывали кости общим знакомым.','Строили планы на ближайшие выходные.','Спорили о книге, которую оба так и не дочитали.',
 'Вспоминали смешные истории из прошлого.','Говорили обо всём подряд и ни о чём важном — и так тоже хорошо.','Обсуждали новости и цены — куда же без них.'];
function talkLine277m(p,key){
 const N=short277m(p),v=(m,f)=>g277m(p,m,f),own=[],more=[];
 if(p.lastMove&&p.lastMove.year>=s.year-1&&p.lastMove.to)own.push(N+' '+v('рассказывал','рассказывала')+' о переезде: на новом месте ещё не всё своё.');
 const kids=(p.bio27?.children||[]).map(id=>s.people.find(x=>x.id===id&&x.alive)).filter(k=>k&&k.age<18&&k.id!=='player');
 if(kids.length){
  const k=pick277m(kids,key+'|kid'),kv=(m,f)=>g277m(k,m,f);
  const line=k.age<2?kv('совсем малыш','совсем малышка')+' и не даёт спать':k.age<7?'ходит в садик и каждый день приносит новое слово':k.age<12?'учится в начальной школе':k.age<16?kv('стал','стала')+' подростком — со всеми вытекающими':'заканчивает школу и думает, куда дальше';
  own.push(N+' '+v('рассказывал','рассказывала')+', что '+k.name+' '+line+'.');
 }
 if(p.bio27?.study&&p.age<40)own.push(N+' '+v('рассказывал','рассказывала')+' об учёбе — сессия, долги, преподаватели.');
 const job=String(p.bio27?.job?.title||p.occupation||'').trim();
 if(job&&!/безработ|пенси|учащ|студент|ребён|ребен|школьн/i.test(job)){
  const now=pick277m(['аврал','затишье перед большими переменами','новый начальник','всё по-старому, но устало'],key+'|job');
  own.push(pick277m(['Разговор то и дело сворачивал на работу: '+N+' — '+lc277m(job)+', и там сейчас '+now+'.',
   N+' '+v('рассказывал','рассказывала')+' о работе: там сейчас '+now+'.'],key+'|jobv'));
 }
 if(p.want==='travel')own.push(N+' снова '+v('звал','звала')+' куда-нибудь съездить вместе.');
 if(p.want==='roots')own.push(N+' '+v('вспоминал','вспоминала')+' детство и бабушкин дом.');
 if(typeof currentPartner==='function'&&currentPartner()?.id===p.id)more.push('Говорили о планах: где жить через пять лет и куда поехать летом.','Вспоминали, как познакомились.');
 if(s.job&&s.age>=18)more.push('Вы рассказывали о работе — '+pick277m(['слушали внимательно.','в ответ кивали и задавали правильные вопросы.','получили неожиданно дельный совет.'],key+'|me'));
 more.push(...talkPlain277m);
 // Своё у человека — вдвое чаще, чем общее.
 return h277m(key+'|own')<(own.length?.6:0)?pick277m(own,key+'|talk'):pick277m(more,key+'|talk2');
}
// Почему не задалось: строка итога и строка памяти человека («тот вечер, когда…»).
function badLine277m(cause,p,c){
 const N=short277m(p),v=(m,f)=>g277m(p,m,f);
 const T={
  dish:['Блюдо не получилось: вы начали спорить, кто виноват, — и ужин закончился, толком не начавшись.','тот вечер, когда не получилось блюдо'+(c.dish?' — '+lc277m(c.dish.name):'')],
  quarrel:['Недавняя ссора никуда не делась: каждое слово выходило с подтекстом, разошлись раньше.','тот вечер, когда так и не помирились'],
  strain:['Старый спор вспыхнул снова — домой шли молча.','тот вечер, когда старый спор вспыхнул снова'],
  tired:['Вы слишком устали: к середине вечера клевали носом, и '+N+' это '+v('заметил','заметила')+'.','тот вечер, когда вы клевали носом от усталости'],
  ill:['Вы ещё не оправились после болезни — пришлось уйти раньше, вечер скомкался.','тот вечер, когда вы ушли раньше — болели'],
  pill:[N+' ещё не до конца '+v('поправился','поправилась')+', и вечер скомкался.','тот вечер, когда было не до встречи'],
  museum:[N+' откровенно '+v('скучал','скучала')+' у витрин, вы обиделись — и разошлись раньше.','тот вечер на выставке, когда стало скучно и обидно'],
  film:['Фильм не понравился обоим, а спор о нём вышел злее, чем стоило.','тот вечер, когда поспорили из-за фильма'],
  none:pick277m([['Разговор не клеился: каждый думал о своём, и вечер вышел натянутым.','тот вечер, когда разговор не клеился'],
   ['Опоздали, повздорили из-за мелочи — и настроение так и не вернулось.','тот вечер, когда повздорили из-за мелочи']],c.key+'|bad')
 };
 return T[cause]||T.none;
}
function giftLine277m(scene,p,c){
 const N=short277m(p),v=(m,f)=>g277m(p,m,f);
 if(scene==='museum'&&c.ex)return ['В лавке музея вы купили открытку с выставки — '+N+' '+v('забрал','забрала')+' её себе.','открытка с выставки '+qt277m(c.ex)+' — подарок от вас'];
 if(scene==='cook')return [N+' '+v('унёс','унесла')+' домой рецепт, переписанный от руки.','рецепт, переписанный от руки после ужина вместе'];
 if(scene==='cinema')return ['Билеты '+N+' '+v('оставил','оставила')+' себе на память.','билеты из кино на память'];
 return pick277m([['На прощание '+N+' '+v('подарил','подарила')+' вам брелок — просто так.','брелок, подаренный вам просто так'],
  ['По дороге вы купили маленький букет — '+N+' '+v('был','была')+' '+v('тронут','тронута')+'.','маленький букет от вас без повода']],c.key+'|gift');
}
// Сцена: что делали (выбор, сезон). Имя — только в именительном: «Вы и Нина…».
function sceneLine277m(scene,p,c){
 const N=p.name,v=(m,f)=>g277m(p,m,f),k=c.key,W='Вы и '+N;
 switch(scene){
  case 'museum':return c.m?W+' — на выставке '+qt277m(c.ex)+': '+c.m.name+'.':W+' сходили на выставку.';
  case 'cook':return W+' готовили вместе.'+(c.dish?' На ужин — '+lc277m(c.dish.name)+': '+c.dish.what+'.':'');
  case 'cinema':return W+' — в кино.'+(c.film?' Смотрели '+c.filmLabel+'.':'');
  case 'restaurant':return W+' ужинали в ресторане'+(c.dish?': '+lc277m(c.dish.name)+' и долгий разговор.':'.');
  case 'walk':return W+' гуляли. '+seasonLine277m(k);
  case 'park':return W+' гуляли в парке: качели, горка и мороженое.';
  case 'picnic':return W+' устроили пикник: '+pick277m(['плед, бутерброды и чай из термоса.','нашли место на траве и разложили всё, что принесли.'],k+'|sc');
  case 'concert':return W+' — на концерте: '+pick277m(['стояли у самой сцены.','музыка была громкой, разговаривать пришлось уже после.'],k+'|sc');
  case 'board':return W+' разложили настольную игру. '+(h277m(k+'|win')<.5?'Выиграли вы.':'Выиграл'+(p.gender==='f'?'а ':' ')+short277m(p)+'.');
  case 'home':return (p.cohabit?W+' провели вечер дома: ':N+' '+v('пришёл','пришла')+' в гости: ')+pick277m(['чай, домашний ужин и разговоры до ночи.','плед, чай и старые фотографии.'],k+'|sc');
  case 'talk':return W+' наконец поговорили о вас двоих — без телефонов и спешки.';
  case 'weekend':return W+' провели день без домашних дел: '+pick277m(['долгий завтрак, прогулка и кино.','отключили будильник и никуда не спешили.'],k+'|sc');
  case 'play':return W+' '+pick277m(['строили крепость из подушек.','играли в прятки, пока не стемнело.','собрали железную дорогу через всю комнату.'],k+'|sc');
  case 'draw':return W+' '+pick277m(['рисовали вместе: красками, мелками и немного по столу.','нарисовали целый город — с домами, машинами и котами.'],k+'|sc');
  case 'study':return W+' '+pick277m(['разобрали домашнее задание.','готовились к контрольной — вдвоём не так страшно.'],k+'|sc');
  case 'coffee':return W+' '+pick277m(['пили кофе в маленьком кафе за углом.','взяли кофе с собой и сели на лавочке.'],k+'|sc');
  case 'group':return 'Собрались небольшой компанией: вы, '+[N,...(c.others||[])].join(', ').replace(/, ([^,]*)$/,' и $1')+'.';
  case 'call':return W+' '+pick277m(['созвонились по видео — связь то и дело замирала.','проговорили по телефону дольше, чем собирались.'],k+'|sc');
 }
 return W+' провели время вместе.';
}
// Как прошло: строка по исходу и выбору.
function tierLine277m(scene,tier,p,c){
 const N=g277m(p,'Он','Она'),v=(m,f)=>g277m(p,m,f),k=c.key;
 if(scene==='museum'&&c.m){
  if(c.fit>0)return tier==='great'?N+' '+v('застревал','застревала')+' у каждой витрины и потом ещё долго '+v('пересказывал','пересказывала')+' увиденное.':'Выставка '+v('ему','ей')+' явно зашла: обошли все залы.';
  if(c.fit<0)return N+' '+v('заскучал','заскучала')+' во втором зале, но честно '+v('дошёл','дошла')+' до конца.';
  const hl=c.m.hl?.length&&tier!=='meh'?' Дольше всего стояли у '+qt277m(pick277m(c.m.hl,k+'|hl'))+'.':'';
  return (tier==='meh'?'Выставка как выставка: прошли быстро и пошли пить кофе.':'Обошли все залы, не торопясь.')+hl;
 }
 if(scene==='cook'&&c.dish){
  const teach=c.dish.why==='theirs'||c.teach;
  if(c.dishRes===1)return (teach?N+' '+v('показывал','показывала')+', как это делают дома, и ':'')+(teach?'вышло с первого раза.':pick277m(['Вышло с первого раза.','Получилось не хуже, чем в кафе.'],k+'|ok'));
  if(c.dishRes===0)return 'Не всё вышло как в рецепте, но съели до крошки.';
  return pick277m(['Блюдо не удалось — спасали тем, что нашлось в холодильнике, и смеялись до слёз.','С блюдом не вышло, зато вышел вечер: доедали бутерброды и смеялись.'],k+'|fail');
 }
 if(scene==='cinema'&&c.film)return c.liked?(tier==='great'?'После сеанса ещё долго спорили о финале.':'Фильм понравился обоим.'):'Фильм не зашёл — зато было что обсудить по дороге.';
 const out=['walk','park','picnic'].includes(scene);
 const G={
  great:['Вечер вышел из тех, что потом вспоминают.','Давно так не смеялись.','Договорились почаще так выбираться.'],
  good:out?['Шли без цели и проговорили два часа.','Время пролетело незаметно.','Было спокойно и тепло.']:['Хорошо посидели.','Время пролетело незаметно.','Было спокойно и тепло.'],
  meh:['Вышло коротко: оба торопились.','Было неплохо, но без искры.','Разговор шёл вяло — устали оба.']
 };
 if(scene==='talk'||scene==='weekend')G.meh=['Разговор вышел тяжёлым, но нужным.','Не обо всём договорились, но начали.'];
 if(['play','draw','study','park'].includes(scene))G.great=['Расставаться не хотелось — договорились повторить.'];
 return pick277m(G[tier]||G.good,k+'|tier');
}
// Итог встречи целиком. scene — что делали; kind — откуда (meeting53, social49, first, teen); outcomeTier — уже
// посчитанный исход у знакомства и подростков (не пересчитывается).
function meetText277m(scene,p,c,tier,cause){
 const out=[sceneLine277m(scene,p,c)];
 if(c.bare)return out[0];
 if(tier==='bad'){
  const [line]=badLine277m(cause,p,c);
  if(scene==='cinema'&&c.film&&cause!=='film')out.push(c.liked?'Фильм понравился.':'Фильм не зашёл.');
  out.push(line);
 }else{
  out.push(tierLine277m(scene,tier,p,c));
  if(c.talk!==false&&!['play','draw','study'].includes(scene)&&p.age>=14)out.push(talkLine277m(p,c.key));
  if(c.recall)out.push('Про тот неудачный вечер не вспоминали.');
  if(c.gift)out.push(c.gift[0]);
 }
 return out.filter(Boolean).join(' ');
}

// ---------- Встреча закончилась ----------
function newEntries277m(head){const added=[];for(const e of s?.log||[]){if(e===head)break;added.push(e);}return added;}
function choiceCtx277m(t,p,scene,key){
 const c={key};
 const x=t.meet277m||{};
 if(scene==='museum'){
  let m=museumById277m(x.mus),ex=x.ex;
  if(!m||!ex){const now=exhibitsNow277m(4);const y=pick277m(now,key+'|mus');if(y){m=y.m;ex=y.ex;}}
  c.m=m;c.ex=ex;c.fit=museumFit277m(m,p);
 }
 if(scene==='cook'||scene==='restaurant'){
  let d=dishById277m(x.dish);
  if(d){const mine=cuisinesOf277m(s),theirs=cuisinesOf277m(p);d.why=mine.includes(d.key)?(theirs.includes(d.key)?'both':'mine'):theirs.includes(d.key)?'theirs':d.pop.includes(s.country)?'home':'intl';}
  if(!d){
   // В ресторане — не десерт к чаю, а ужин.
   const list=scene==='restaurant'?dishesFor277m(null).filter(z=>z.why!=='mine'&&!z.occ.includes('к чаю')):dishesFor277m(p);
   d=pick277m(list.length?list:dishesFor277m(p),key+'|dish')||null;
  }
  c.dish=d;
  if(scene==='cook'){c.dishRes=dishResult277m(d,p,key);c.teach=d?.why==='theirs';}
 }
 return c;
}
function filmCapture277m(fn){
 let film=null;const base=typeof filmSeen269==='function'?filmSeen269:null;
 if(base)filmSeen269=function(f,...r){if(f)film=f;return base.call(this,f,...r);};
 try{return {out:fn(),film:()=>film};}finally{if(base)filmSeen269=base;}
}
// Итог: исход, следствие (напряжение и память при «не задалось»), подарок, тёплая деталь года; текст записи.
function settle277m(t,p,scene,ctx,entry){
 const x=meet277m(),key=(t.id||'')+'|'+p.id+'|'+s.clock.ticks;
 const c={...choiceCtx277m(t,p,scene,key),...(ctx.c||{})};c.key=key;
 if(ctx.film){c.film=ctx.film;c.filmLabel=typeof filmLabel269==='function'?filmLabel269(ctx.film):qt277m(ctx.film.title);c.liked=filmLiked277m(ctx.film,p,key);}
 let o;
 if(ctx.tier)o={tier:ctx.tier,why:'none'};
 else o=outcome277m(t,p,scene,{...ctx,...c,dish:c.dishRes,key});
 if(o.tier==='bad'&&ctx.consequence!==false){
  const [,mem]=badLine277m(o.why,p,c);
  try{rel(p,{strain:3});}catch(e){}
  try{remember(p,cap277m(mem));}catch(e){}
  x.bad[p.id]=s.clock.ticks;
 }else if(o.tier!=='bad'){
  if(x.bad[p.id]!=null&&s.clock.ticks-x.bad[p.id]<=18&&o.tier!=='meh'){c.recall=true;delete x.bad[p.id];}
  if((o.tier==='great'||o.tier==='good')&&h277m(key+'|giftyes')<(o.tier==='great'?.35:.15)&&ctx.gift!==false){
   c.gift=giftLine277m(scene,p,c);try{remember(p,cap277m(c.gift[1]));}catch(e){}
  }
  if(o.tier==='great'||o.tier==='good'&&scene==='cook'&&c.teach&&c.dishRes===1)warm277m(scene,p,c,o.tier);
 }
 const text=meetText277m(scene,p,c,o.tier,o.why);
 if(entry&&text)entry.text=text;
 window.__meet277mLast={tier:o.tier,why:o.why,text,scene,pid:p.id,choice:{mus:c.m?.id||null,ex:c.ex||null,dish:c.dish?.id||null,film:c.film?.id||null}}; // для проверок
 return {tier:o.tier,why:o.why,text};
}
// Тёплая деталь для «Итогов года»: одна на год, лучшая по виду (научили готовить > выставка > фильм > прочее).
function warm277m(scene,p,c,tier){
 const x=meet277m(),v=(m,f)=>g277m(p,m,f);
 let text='',w=1;
 if(scene==='cook'&&c.dish&&c.teach&&c.dishRes===1){text=p.name+' '+v('научил','научила')+' готовить блюдо из своей кухни — '+lc277m(c.dish.name);w=4;}
 else if(scene==='museum'&&c.ex&&c.fit>0){text=p.name+' '+v('водил','водила')+' на выставку '+qt277m(c.ex);w=3;}
 else if(scene==='cinema'&&c.film&&c.liked){text='вы и '+p.name+' посмотрели '+c.filmLabel+' — и долго спорили о финале';w=2;}
 else if(tier==='great'&&['walk','restaurant','home','weekend','talk','picnic','concert'].includes(scene)){text=pick277m(['был вечер, который хочется помнить: вы и '+p.name,'вы и '+p.name+' провели вечер, который хочется помнить'],c.key+'|warm');w=1;}
 if(!text)return;
 x.warm=x.warm.filter(z=>z.age>=s.age-1);
 x.warm.push({age:s.age,text,who:p.id,w});
 x.warm.sort((a,b)=>b.w-a.w);x.warm.length=Math.min(x.warm.length,8);
}
// Для director277.yearSummary277: тёплая деталь прошедшего года (возраст age), человек не из уже названных.
function meetWarm277m(age,usedIds){
 const x=s?.meet277m;if(!x?.warm?.length)return null;
 const r=x.warm.filter(z=>z.age===age&&!(usedIds&&usedIds.has(z.who))&&s.people.some(p=>p.id===z.who&&p.alive)).sort((a,b)=>b.w-a.w)[0];
 return r?{text:r.text,who:r.who}:null;
}

const meetScene277mOf=t=>{
 if(t.kind==='meeting53')return meetScene277m[t.meeting53]||null;
 if(t.kind==='socialVisit49'){const q=typeof social49==='function'?social49().invitations.find(q=>q.id===t.socialInvite49):null;return q?({walk:'walk',coffee:'coffee',group:'group',call:'call'})[q.kind]||'walk':null;}
 if(t.kind==='romanceDate18'||t.kind==='date')return meetScene277m[t.dateStyle53]||'walk';
 if(t.kind==='teenDate54')return ({walk:'walk',cinema:'cinema',study:'study'})[t.teenKind54]||'walk';
 return null;
};
finishTask=function(t,...args){
 const scene=t&&s&&!s.dead&&data277m()?meetScene277mOf(t):null;
 if(!scene||['cancelled','completed','paused'].includes(t.state))return meet277mBase.finishTask.call(this,t,...args);
 const pid=t.person53||t.candidateId||t.targetId||t.person54||(t.kind==='socialVisit49'?social49().invitations.find(q=>q.id===t.socialInvite49)?.host:null);
 const p0=pid?(typeof candidate18==='function'&&(t.kind==='romanceDate18'||t.kind==='date')?candidate18(pid):living(pid))||(t.kind==='teenDate54'&&typeof teenPerson54==='function'?teenPerson54(pid):null):null;
 const pre=p0?{inner:{...(p0.inner||{})},bond:p0.bond}:{};
 const head=s.log[0];
 let r;
 try{r=filmCapture277m(()=>meet277mBase.finishTask.call(this,t,...args));}
 catch(e){throw e;}
 if(t.state!=='completed')return r.out;
 try{
  const p=pid?(living(pid)||p0):null;
  if(!p)return r.out;
  const added=newEntries277m(head);
  const film=r.film();
  if(t.kind==='meeting53'){
   const cfg=meetingKinds53[t.meeting53];
   if(!cfg||cfg.intimate)return r.out;
   const entry=added.find(e=>e.title===cfg.name&&String(e.text).includes(p.name));
   settle277m(t,p,scene,{...pre,partner:currentPartner()?.id===p.id,film},entry);
  }else if(t.kind==='socialVisit49'){
   const q=social49().invitations.find(q=>q.id===t.socialInvite49);
   const entry=q&&added.find(e=>e.title===q.title);
   const others=q?(q.attended||[]).filter(id=>id!==p.id).map(id=>living(id)).filter(Boolean):[];
   settle277m(t,p,scene,{...pre,c:{others:others.map(x=>x.name)}},entry);
  }else if(t.kind==='romanceDate18'||t.kind==='date'){
   // Знакомство: исход уже посчитан (finishDate18) — текст следует за ним; переписка без встречи остаётся как была.
   const entry=added.find(e=>['Взаимная симпатия','Остаться знакомыми','Не захотелось продолжать'].includes(e.title));
   if(!entry)return r.out;
   const tier=entry.title==='Взаимная симпатия'?(h277m('first|'+t.id)<.45?'great':'good'):entry.title==='Остаться знакомыми'?'good':'meh';
   const tail={'Взаимная симпатия':'Вы хотите увидеться ещё. Пока это знакомство, а не пара.','Остаться знакомыми':'Романтической искры нет, но общаться интересно.','Не захотелось продолжать':'Разговор не клеился — интерес не совпал.'}[entry.title];
   const flat=entry.title==='Не захотелось продолжать';
   const res=settle277m(t,p,scene,{...pre,tier,consequence:false,gift:false,film,c:{talk:!flat,bare:flat}},null);
   entry.text=res.text+' '+tail;
  }else if(t.kind==='teenDate54'){
   const entry=added.find(e=>['Хочется увидеться снова','Пока дружеское общение'].includes(e.title));
   if(!entry)return r.out;
   const mutual=entry.title==='Хочется увидеться снова';
   const res=settle277m(t,p,scene,{...pre,tier:mutual?'good':'meh',consequence:false,gift:false,film,c:{talk:false}},null);
   entry.text=res.text+' '+(mutual?'Симпатия взаимна.':'Встреча не стала обещанием отношений.');
  }
 }catch(e){(window.__errors277m??=[]).push(String(e?.stack||e));}
 return r.out;
};
