'use strict';
// 335: «Рождаемость людей». Дети у взрослой родни (family27: ваши взрослые дети, братья и сёстры, племянники, их пары)
// рождались слишком редко и поздно: ребёнок у пары был возможен, только если у обоих случайное «желание» (bio27.childrenWish,
// Math.random) не ниже 0,45, а у обоих же p.childrenWish не «нет» (выдавался поровну «да / позже / нет»), — у 13% пар;
// дальше 12% в год, раз в 4 года, пока у пары есть деньги. Пара появлялась только «планом» autonomy55 (1 из 5, не больше
// трёх новых планов в месяц на весь мир), так что многие оставались одни до 40. Отсюда «дочери 42, один наследник, бездетный».
// Теперь:
//  • пара: свободный взрослый родственник (bio27) начинает отношения с месячным шансом по возрасту и стране
//    (fert335Cfg.pair × fert335Fit[cc].pm) — прежним путём adultSocial55; семья (союз family27) — fert335Unite через
//    fert335Cfg.union месяцев (4 там, где первый ребёнок раньше 24), не раньше max(18, first − 6) лет; союз — не брак:
//    свадьба по-прежнему 270 (weddingEligible132), npcMarried54 не ставится;
//  • только кровная родня героя не дальше трёх шагов (fert335Steps: дети, внуки, правнуки, братья и сёстры, племянники,
//    двоюродные, тёти и дяди — да; их дети — нет), живой кровной родни больше fert335Cfg.cap — пары и дети только у ваших
//    детей; после продолжения 274 шаги — от нового героя;
//  • дети у пары мужчины и женщины: число детей пары решается один раз (u.f335.t) по стране — доля пар без детей z и
//    сколько хотят остальные (1 + Пуассон(lam)); первый ребёнок — к желаемому возрасту матери (first страны ± firstSd),
//    следующие через gap; удача зачатия по возрасту матери (ok); рождение — прежний birthKin27 (u.due), деньги — 308;
//  • «позже» решается: с 30 лет раз в год с шансом late (как 275.45 — kidsLaterPick27545);
//  • желание детей у взрослых 18–44, которое «нет» или «позже» досталось от прежней раздачи поровну, пересчитывается один
//    раз (p.f335w) честно — долями kidsShare2772 страны, как у новых людей 277.2. Решённое игрой (разговор, дрейф 277.2,
//    партнёр героя, бывший) не трогается.
// Не тронуто: ваши собственные дети (их рождает ваш выбор), ваши родители, бабушки и дедушки и их пары (план младших 274;
// пересчёт желания их не касается — fert335Elder), пары одного пола (усыновление прежнее), уже родившиеся люди и
// записанное. Числа пар подобраны tools/fertility335_fit.js (fert335Fit), проверены стендом tools/fertility335_bench.js.
// Случайные числа игры не тратятся (h2752, calm335; роды пары 335 прежним birthKin27 — под calm335), отрисовка ничего не пишет.

// ---------- Чистые функции (их же гоняет tools/fertility335_fit.js) ----------
function fert335Row(cc){return (typeof fert335Country!=='undefined'&&fert335Country[cc])||{less:.15,cfr:1.8,first:28,ever:.88,c:'C'};}
function fert335Fitted(cc){return (typeof fert335Fit!=='undefined'&&fert335Fit[cc])||{pm:1,z:.1,lam:.8,fa:0};}
function fert335Step(list,x){let v=list[0][1];for(const [a,b] of list)if(x>=a)v=b;return v;}
function fert335Ok(age){return fert335Step(fert335Cfg.ok,age);}
// Месячный шанс начать отношения у свободного взрослого: форма по возрасту относительно first страны × поправка страны.
function fert335PairHaz(cc,age,pm,fit){
 const P=fert335Cfg.pair,F=fit||fert335Fitted(cc);if(age<P.minAge||age>=P.maxAge)return 0;
 const d=age-fert335Row(cc).first;let m=0;
 for(const [a,b,k] of P.shape)if(d>=a&&d<b)m=k;
 if(!m&&d>=P.shape[P.shape.length-1][1])m=P.shape[P.shape.length-1][2]*.5;
 return Math.min(.25,P.k*(pm??F.pm)*m);
}
// Сколько детей решила пара: r1 — есть ли дети вообще, r2 — сколько (1 + Пуассон(lam)), не больше 6.
function fert335Target(cc,r1,r2,fit){
 const F=fit||fert335Fitted(cc);
 if(r1<F.z)return 0;
 let k=0,p=Math.exp(-F.lam),c=p;
 while(r2>c&&k<5){k++;p=p*F.lam/k;c+=p;}
 return 1+k;
}
// Желаемый возраст матери при первом ребёнке: нормальное распределение вокруг first (два равномерных числа).
function fert335FirstAge(cc,r1,r2,fit){
 const z=Math.sqrt(-2*Math.log(Math.max(1e-9,r1)))*Math.cos(2*Math.PI*r2),F=fit||fert335Fitted(cc);
 return Math.max(18,Math.min(fert335Cfg.maxAge-.5,fert335Row(cc).first+(F.fa||0)+fert335Cfg.firstSd*Math.max(-2.5,Math.min(2.5,z))));
}
function fert335Gap(r){const [a,b]=fert335Cfg.gap;return Math.round(a+(b-a)*r);}
// Через сколько месяцев пары появляется семья и с какого возраста: там, где первый ребёнок рано, — быстрее и раньше.
function fert335UnionM(cc){const C=fert335Cfg;return fert335Row(cc).first<C.fastFirst?C.unionFast:C.union;}
function fert335UnionAge(cc){return Math.max(fert335Cfg.unionAge,fert335Row(cc).first-fert335Cfg.unionBefore);}

// ---------- Игра ----------
function fert335Hash(key){return typeof h2752==='function'?h2752('335|'+key):.5;}
// Случайные числа прежних функций (person, rnd, pick) — по своему зерну на время вызова: поток игры не сдвигается.
function calm335(key,fn){
 const keep=Math.random;let a=Math.floor(fert335Hash('calm|'+key)*4294967296)>>>0;
 Math.random=function(){a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return((t^(t>>>14))>>>0)/4294967296;};
 try{return fn();}finally{Math.random=keep;}
}
const fert335Old=['Мать','Отец','Бабушка','Дедушка','Приёмный опекун'];
const fert335NoPair=[...fert335Old,'Партнер','Бывший партнер','Ребёнок героя-партнёра']; /* 373: ё — роли с таким значением игра не хранит (yo_fix) */
// Стенд (только под navigator.webdriver): window.__fert335Hold = возраст героини, до которого 335 молчит (старое сохранение).
function fert335Hold(){try{return !!window.__fert335Hold&&typeof navigator!=='undefined'&&navigator.webdriver&&s.age<+window.__fert335Hold;}catch(e){return false;}}
function fert335State(){if(!s)return null;return s.fert335??={v:1,t0:s.clock.ticks};}
function fert335Mother(u){
 const a=living(u.a),b=living(u.b);
 if(!a||!b||a.gender===b.gender)return null;
 return a.gender==='f'?{m:a,f:b}:{m:b,f:a};
}
// Союз, у которого дети решаются здесь: двое живых разного пола, вместе, не ваши родители, бабушки и дедушки.
function fert335Managed(u){
 if(!u||u.status!=='together'||u.grand27570)return null;
 if(typeof originalParents132==='function'&&originalParents132(u))return null;
 if([u.a,u.b].includes('player'))return null;
 const x=fert335Mother(u);if(!x)return null;
 if(fert335Old.includes(x.m.role)||fert335Old.includes(x.f.role))return null;
 if(!x.m.bio27||!x.f.bio27)return null;
 return x;
}
function fert335BornTick(p){return Number.isFinite(p?.bio27?.born)?p.bio27.born:s.clock.ticks-(p?.age||0)*12;}
// Решённое игрой желание (разговор, дрейф 277.2, 275.45, наш пересчёт) — не переписывается.
function fert335Decided(p){return !!(p.prefs2772&&typeof p.prefs2772==='object'&&Number.isFinite(p.prefs2772.kidsSince));}
function fert335Wish(p){
 try{if(typeof prefs2772==='function'){const k=prefs2772(p)?.kids;return k===undefined?null:k;}}catch(e){}
 return p.childrenWish==='no'?0:p.childrenWish==='later'?null:1;
}
function fert335SetWish(p,k){
 p.childrenWish=k===0?'no':k==null?'later':'yes';
 if(p.bio27)p.bio27.childrenWish=k===0?0:Math.max(Number(p.bio27.childrenWish)||0,.5+.4*fert335Hash('bw|'+p.id));
 if(fert335Decided(p)||p.prefs2772&&typeof p.prefs2772==='object'){p.prefs2772.kids=k;p.prefs2772.kidsSince=s.clock.ticks;}
}
// Честное желание детей по стране (доли kidsShare2772, как у новых людей 277.2): 0 / «позже» / число.
function fert335Draw(p){
 const cc=p.birthCountry||p.country||s.country,M=(typeof familyMean274!=='undefined'&&familyMean274[cc])||2;
 const Z=typeof kidsShare2772!=='undefined'?kidsShare2772:{zero:{lo:.18,hi:.06},unsure:.2,unsureOld:.08};
 const zero=Math.max(Z.zero.hi,Math.min(Z.zero.lo,Z.zero.lo-(Z.zero.lo-Z.zero.hi)*(M-1.55)/1.65));
 const r=fert335Hash('w|'+p.id);
 if(r<zero)return 0;
 if(r<zero+((p.age??30)<30?Z.unsure:Z.unsureOld))return null;
 return typeof kidsNumber2772==='function'?kidsNumber2772(M,'p|'+p.id+'|335'):2;
}
function fert335Kin(p){return !!(p&&p.alive&&p.bio27&&(typeof kin27!=='function'||kin27(p)));}
function fert335HeroSide(p){const P=typeof currentPartner==='function'?currentPartner():null;return !!(P&&P.id===p.id)||['Партнер','Бывший партнер'].includes(p.role);}
// Ваши родители, бабушки, дедушки, опекун и их пары (союз или пара autonomy55) — их желание и дети не наши: младших ведёт план 274.
function fert335Elder(p){
 if(!p)return false;if(fert335Old.includes(p.role))return true;
 for(const u of s.family27?.unions||[]){if(u.status!=='together'||(u.a!==p.id&&u.b!==p.id))continue;const o=s.people.find(q=>q.id===(u.a===p.id?u.b:u.a));if(o&&fert335Old.includes(o.role))return true;}
 const P=typeof npcPartner55==='function'&&p.agency55?npcPartner55(p):null;
 return !!(P&&fert335Old.includes(P.role));
}
// Шаги от героя по кровному родству (kinBlood274): потомки — поколения вниз, остальные — max(вниз + 1, вверх + 1):
// брат и сестра 2, племянник, двоюродный, тётя 3; правнук 3; дети племянников и двоюродных, праправнуки — 4.
function fert335StepOf(r){return !r?Infinity:r.u===0?r.d:Math.max(r.d+1,r.u+1);}
// Круг на месяц: шаги живой кровной родни и сколько её. Без древа 274 — все в кругу (как до 335.1).
function fert335Ring(){
 const ring={steps:new Map(),n:0,ok:false};
 if(!s||typeof kinGraph274!=='function'||typeof kinBlood274!=='function')return ring;
 try{
  const g=kinGraph274(s);
  for(const p of s.people){if(!p||!p.alive)continue;const r=kinBlood274(g,'player',p.id);if(!r)continue;const k=fert335StepOf(r);ring.steps.set(p.id,k);if(k>0)ring.n++;}
  ring.ok=true;
 }catch(e){console.error(e);}
 return ring;
}
// Наибольший шаг, на котором ещё заводятся пары и дети: 3, при большой живой родне — только ваши дети.
function fert335Reach(ring){return ring.n>fert335Cfg.cap?fert335Cfg.capReach:fert335Cfg.reach;}
function fert335Near(p,ring,cap){
 if(!ring||!ring.ok)return true;
 const k=ring.steps.get(p.id);
 return k!=null&&k<=(cap?fert335Reach(ring):fert335Cfg.reach);
}

// Пересчёт желания один раз (p.f335w): «нет» и «позже» от прежней раздачи — честно по стране; «да» остаётся.
function fert335Recount(p){
 if(p.f335w)return;
 const [lo,hi]=fert335Cfg.recount;
 if(p.age<lo)return;
 p.f335w=1;
 if(p.age>hi||fert335HeroSide(p)||fert335Elder(p)||fert335Decided(p)||p.wishKnown)return;
 // bio27.childrenWish (Math.random, «не ниже 0,45») — та же ошибка: у тех, кто хочет детей, он не ниже 0,5.
 if(p.childrenWish!=='no'&&p.bio27&&(Number(p.bio27.childrenWish)||0)<.45)p.bio27.childrenWish=.5+.4*fert335Hash('bw|'+p.id);
 if(p.kidsNew2772)return; // с 277.2 новым людям желание уже выдано честно (kidsDraw2772)
 if(p.childrenWish!=='no'&&p.childrenWish!=='later')return;
 const k=fert335Draw(p);
 fert335SetWish(p,k);
}
// «Позже» решается: с 30 лет, раз в год в свой месяц, с шансом late — доля «нет» и число, как 275.45.
function fert335Later(p,t){
 if(p.childrenWish!=='later'||fert335HeroSide(p)||fert335Elder(p)||p.age<30||p.age>fert335Cfg.recount[1])return;
 if(fert335Decided(p)&&typeof traitsOn2772==='function'&&traitsOn2772()&&typeof wantsOn2771==='function'&&wantsOn2771())return; // решает дрейф 275.45
 if(t%12!==Math.floor(fert335Hash('lm|'+p.id)*12)%12)return;
 if(fert335Hash('l|'+p.id+'|'+t)>=fert335Cfg.late)return;
 let k;
 if(typeof kidsLaterPick27545==='function')k=kidsLaterPick27545(p,p.id,t);
 else k=fert335Hash('l0|'+p.id+'|'+t)<.15?0:2;
 fert335SetWish(p,k);
}
// Пара: свободный взрослый родственник начинает отношения прежним путём adultSocial55 (под своим зерном).
function fert335PairOk(p){
 if(!fert335Kin(p)||p.age<fert335Cfg.pair.minAge||p.age>=fert335Cfg.pair.maxAge)return false;
 if(fert335NoPair.includes(p.role)||p.background55||p.orientation==='ace'||fert335HeroSide(p))return false;
 if(p.npcMove)return false;
 if(typeof custodyActive145==='function'&&custodyActive145(p))return false;
 if(typeof npcPartner55==='function'&&npcPartner55(p))return false;
 if((s.family27?.unions||[]).some(u=>u.status==='together'&&(u.a===p.id||u.b===p.id)))return false;
 return typeof adultSocial55==='function'&&typeof adultState55==='function';
}
function fert335Pair(p,t,ring){
 if(!fert335PairOk(p)||!fert335Near(p,ring||fert335Ring(),true))return false;
 const cc=p.country||s.country;
 if(fert335Hash('p|'+p.id+'|'+t)>=fert335PairHaz(cc,p.age))return false;
 const a=adultState55(p),keepPlan=a.plan;
 calm335('pair|'+p.id+'|'+t,()=>adultSocial55(p));
 if(a.plan!==keepPlan)a.plan=keepPlan;
 if(a.partner){a.pair335=t;return true;}
 return false;
}
// Семья у пары: как generationPairs58 (aging58), но раньше — через fert335Cfg.union месяцев и с unionAge лет (там 24 мес.
// и 22 года: там, где детей рожают в 20–22, первый ребёнок иначе выходил на 3–4 года позже, чем в жизни).
function fert335Unite(p,t,ring){
 if(!fert335Kin(p)||fert335HeroSide(p)||fert335Elder(p)||typeof npcPartner55!=='function'||!p.agency55)return false;
 if(!fert335Near(p,ring||fert335Ring(),false))return false;
 const a=adultState55(p),P=npcPartner55(p),cc=p.country||s.country,ua=fert335UnionAge(cc);
 if(!P||P.id==='player'||fert335HeroSide(P)||fert335Old.includes(P.role)||p.age<ua||P.age<fert335Cfg.unionAge||p.age>55||P.age>60||P.country!==p.country)return false;
 if(t-(a.pairedAt??t)<fert335UnionM(cc))return false;
 if((s.family27.unions||[]).some(u=>u.status==='together'&&[u.a,u.b].some(id=>id===p.id||id===P.id)))return false;
 P.bio27??={parents:[],children:[],history:[],education:[],study:null,job:adultState55(P).job,skill:35,ambition:.5,educationWish:.3,childrenWish:P.childrenWish==='no'?0:(typeof visualHash49==='function'?visualHash49(P.id+':family'):.5),last:t,born:t-P.age*12,health:90};
 s.family27.unions.push({id:'union335-'+p.id+'-'+P.id+'-'+t,a:p.id,b:P.id,status:'together',since:a.pairedAt??t,nextChild:t+12,generation58:true,f335u:1});
 // 335.1: союз — не брак: npcMarried54 не ставим, иначе 270 (weddingEligible132) не видит пару, и свадеб родни нет.
 if(typeof ageNote58==='function')ageNote58(p,'Теперь живут одной семьёй: '+p.name+' и '+P.name+'.');
 return true;
}
// Решение пары о детях (один раз) и план первого ребёнка.
function fert335Plan(u,x,t){
 if(u.f335)return u.f335;
 const cc=x.m.country||s.country,fit=fert335Fitted(cc);
 let T=fert335Target(cc,fert335Hash('z|'+u.id),fert335Hash('n|'+u.id),fit);
 const wa=fert335Wish(x.m),wb=fert335Wish(x.f);
 if(wa===0&&wb===0&&(fert335Decided(x.m)||fert335Decided(x.f)))T=0; // оба уже решили не заводить детей
 const have=unionChildCount142(x.m,x.f),mb=fert335BornTick(x.m);
 let next;
 if(have>0){
  const last=Math.max(...[...new Set([...(x.m.bio27.children||[]),...(x.f.bio27.children||[])])].map(id=>s.people.find(p=>p.id===id)).filter(Boolean).map(fert335BornTick));
  next=Math.max(t+Math.floor(fert335Hash('n0|'+u.id)*12),(Number.isFinite(last)?last:t)+fert335Gap(fert335Hash('g0|'+u.id))-9);
 }else{
  const A=fert335FirstAge(cc,fert335Hash('a1|'+u.id),fert335Hash('a2|'+u.id));
  next=Math.round(mb+12*(A-.75));
  // Уже позже желаемого: у новой семьи — сразу, у давней (старое сохранение) — в ближайший год, не всем в один месяц.
  if(next<t)next=t+(t-(u.since??t)>fert335UnionM(cc)+1?Math.floor(fert335Hash('n0|'+u.id)*12):0);
 }
 u.f335={v:1,t:T,next,tries:0,since:t};
 // Решённое игрой (kidsSince) «нет» не переписывается на «да»; решённое «да» — на «нет» тоже.
 for(const p of [x.m,x.f]){if(fert335HeroSide(p))continue;if(fert335Decided(p)&&(T>0?fert335Wish(p)===0:fert335Wish(p)!==0))continue;fert335SetWish(p,T>0?Math.max(1,fert335Wish(p)||0):0);}
 return u.f335;
}
function fert335Union(u,t,ring){
 const x=fert335Managed(u);if(!x)return;
 ring=ring||fert335Ring();
 if(!fert335Near(x.m,ring,true)&&!fert335Near(x.f,ring,true))return; // дальняя родня: дети — не наши (и после 274)
 const f=fert335Plan(u,x,t);
 if(u.due||f.stop||t<f.next)return;
 // Под стражей или в разных странах — в этот месяц не выйдет, план ждёт.
 if(x.m.country!==x.f.country||typeof custodyActive145==='function'&&(custodyActive145(x.m)||custodyActive145(x.f)))return;
 const age=(t-fert335BornTick(x.m))/12,have=unionChildCount142(x.m,x.f);
 if(have>=f.t||age>=fert335Cfg.maxAge+1){f.stop=1;return;}
 if(fert335Hash('b|'+u.id+'|'+f.tries)<fert335Ok(age)){
  u.due=t+9;u.adopt=fert335Hash('ad|'+u.id+'|'+f.tries)<fert335Cfg.adopt;u.nextChild=t+9+48;
  f.next=t+9+fert335Gap(fert335Hash('g|'+u.id+'|'+f.tries));f.tries++;
 }else{
  f.tries++;f.next=t+fert335Cfg.retry;
  if(age>=fert335Cfg.noRetry&&fert335Hash('q|'+u.id+'|'+f.tries)<.5)f.stop=1;
 }
}
function fert335Month(){
 if(!s||s.dead||!s.family27||fert335Hold())return;
 const st=fert335State(),t=s.clock.ticks;
 if(st.last===t)return;st.last=t;
 fert335Newborns();
 const ring=fert335Ring();
 for(const p of s.people.slice())if(fert335Kin(p)&&fert335Near(p,ring,false)){fert335Recount(p);fert335Later(p,t);}
 for(const p of s.people.slice())if(fert335Kin(p)){if(!fert335Pair(p,t,ring))fert335Unite(p,t,ring);}
 for(const u of s.family27.unions.slice())fert335Union(u,t,ring);
}

// Ориентация. person() раздаёт её «гетеро / гетеро / би / гей» — у четверти людей пара только своего пола, у ещё четверти —
// наугад, и прежние пары родни (adultSocial55, ensureChildPartner55) были своего пола в каждом третьем случае (в жизни —
// 2–4%): детей у такой пары почти не бывает. Записанная ориентация не меняется; новорождённым (родня, ваши дети) — доли
// fert335Cfg.orient; у «би» и без записи выбор пола новой пары — решение сейчас: другого пола с долей biOpp.
function fert335OrientNew(p){
 const r=fert335Hash('or|'+p.id),O=fert335Cfg.orient;
 return r<O.gay?'gay':r<O.gay+O.bi?'bi':r<O.gay+O.bi+O.ace?'ace':'hetero';
}
function fert335Newborns(){
 for(const p of s.people)if(p&&!p.or335&&p.alive&&(p.age||0)<1&&(p.bio27||p.role==='Ребенок')){p.or335=1;p.orientation=fert335OrientNew(p);}
}
function fert335WithOrient(p,fn){
 const o=p&&p.orientation;
 if(!p||o==='gay'||o==='hetero'||o==='ace')return fn();
 const opp=o==='bi'?fert335Hash('bo|'+p.id+'|'+(s?.clock?.ticks||0))<fert335Cfg.orient.biOpp:true;
 if(!opp)return fn();
 Math.random(); // прежняя ветка тратила одно число на пол — поток игры прежний
 const had=Object.prototype.hasOwnProperty.call(p,'orientation');
 p.orientation='hetero';
 try{return fn();}finally{if(p.orientation==='hetero'){if(had)p.orientation=o;else delete p.orientation;}}
}
if(typeof adultSocial55==='function'){
 const fert335BaseS={adultSocial55};
 adultSocial55=function(p,...rest){
  if(!p||npcPartner55(p)||(s?.family27?.unions||[]).some(u=>u.status==='together'&&(u.a===p.id||u.b===p.id)))return fert335BaseS.adultSocial55.call(this,p,...rest);
  return fert335WithOrient(p,()=>fert335BaseS.adultSocial55.call(this,p,...rest));
 };
}
if(typeof ensureChildPartner55==='function'){
 const fert335BaseC={ensureChildPartner55};
 ensureChildPartner55=function(p,...rest){
  if(!p||p.age<15||p.age>=18||(typeof childPartner55==='function'&&childPartner55(p)))return fert335BaseC.ensureChildPartner55.call(this,p,...rest);
  return fert335WithOrient(p,()=>fert335BaseC.ensureChildPartner55.call(this,p,...rest));
 };
}
if(typeof familyMonth27==='function'){
 const fert335Base={familyMonth27};
 // Прежняя проверка «раз в год 12%» у союзов, которые ведёт 335, на время прежнего месяца не срабатывает
 // (nextChild — только на время вызова); роды в срок (u.due) прежний месяц исполняет сам.
 familyMonth27=function(...args){
  const held=[];
  if(s?.family27&&!fert335Hold())for(const u of s.family27.unions)if(!u.due&&fert335Managed(u)){held.push([u,Object.prototype.hasOwnProperty.call(u,'nextChild'),u.nextChild]);u.nextChild=Infinity;}
  let out;
  try{out=fert335Base.familyMonth27.apply(this,args);}
  finally{for(const [u,had,v] of held){if(u.nextChild!==Infinity)continue;if(had)u.nextChild=v;else delete u.nextChild;}}
  try{fert335Month();}catch(e){console.error(e);}
  return out;
 };
}
// Роды пары 335 — прежний birthKin27 (person, имя, enrichPerson, 287, 308) под своим зерном: поток игры не сдвигается.
if(typeof birthKin27==='function'){
 const fert335BaseB={birthKin27};
 birthKin27=function(u,...rest){
  if(u&&u.f335)return calm335('birth|'+u.id+'|'+(s?.clock?.ticks??0),()=>fert335BaseB.birthKin27.call(this,u,...rest));
  return fert335BaseB.birthKin27.call(this,u,...rest);
 };
}
// Продолжение 274: решения пар (u.f335) едут с союзами, отметки людей (f335w) — с людьми; состояние — заново.
// Ребёнок, которого ждал выбранный человек (u.due союза 335 с ним), не пропадает: союзы с новым героем продолжение
// убирает (пара — в записи героя), поэтому ожидание становится вашим — s.familyLife.birth с тем же сроком, и строка
// в «История семьи продолжается».
function fert335Carry(F,O,R){
 if(!F||!O||!R||!O.family27)return;
 const t=O.clock?.ticks??0;
 const u=(O.family27.unions||[]).find(u=>u.f335&&u.status==='together'&&(u.a===R.id||u.b===R.id)&&Number.isFinite(u.due)&&u.due>t);
 if(!u)return;
 const oid=u.a===R.id?u.b:u.a,P=(F.people||[]).find(p=>p.id===oid);
 F.familyLife??={lastContact:t,contactIndex:0,contraception:true,birth:null,affair:null};
 if(F.familyLife.birth)return;
 F.familyLife.birth={parentId:oid,method:u.adopt?'adoption':'birth',due:u.due,from335:1};
 const m=Math.max(1,u.due-t),who=P&&P.alive!==false?'Вы и '+P.name+' ждёте ':'Вы ждёте ';
 const line=who+(u.adopt?'ребёнка из приёмной семьи':'ребёнка')+': срок — через '+m+' мес.';
 const e=(F.log||[]).find(e=>e.title==='История семьи продолжается');
 if(e)e.text=(e.text?e.text+' ':'')+line;
}
if(typeof transformLife274==='function'){
 const fert335Base274={transformLife274};
 transformLife274=function(F,O,R,...rest){
  try{const out=fert335Base274.transformLife274.call(this,F,O,R,...rest);try{fert335Carry(F,O,R);}catch(e){console.error(e);}return out;}
  finally{try{if(F&&typeof F==='object')delete F.fert335;}catch(e){}}
 };
}
