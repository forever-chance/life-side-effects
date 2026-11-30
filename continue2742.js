'use strict';
// Сборка 274.2: своя родня у того, за кого продолжили.
//
// Было (сверка, решение владелицы): если продолжить за вдову или вдовца умершего (вообще за взрослого не из кровной
// родни умершего), у нового героя в древе не было своих родителей, братьев и сестёр: игра их никогда не создавала.
// После его смерти — «Живых родных… нет», продолжать не за кого, род обрывался.
// Стало (обёртка finishTransform274 — до того, как решается, где герой живёт, и пишется первая запись): если у героя
// в древе нет ни одного родителя, у него появляется своя семья.
// 1. Родители — по стране и году рождения героя: мать родила его в 20–32 года (старше, если есть старшие дети), отец
//    на 2 года младше — на 7 лет старше её. Живы ли они сейчас — год за годом по тем же годовым рискам, что у всех
//    людей игры (mortalityAnnual54). Умершие остаются в древе с годом смерти. Вместе, в разводе (те же доли разводов
//    по стране, что у родителей игрока, familyRates133) или вдовство.
// 2. Братья и сёстры — размер семьи по стране и году рождения (familySizeRoll274), место героя среди детей случайное,
//    промежутки — как у братьев и сестёр игрока (siblingGap274), у матери все дети в 18–44 года. Создаются тем же
//    путём, что брат или сестра игрока (makeSibling274): имя по году рождения, фамилия от родителей.
// 3. У взрослых братьев и сестёр — партнёр или супруг (с 22 лет, чаще с возрастом) и дети по возрасту матери, как у
//    пар родни (союз generation58: дальше у них могут родиться ещё дети по обычным правилам).
// Фамилии — по правилам names271: фамилия героя при рождении (до брака) идёт по линии отца (в es/mx — обе линии, в
// br — обе в своём порядке, в Египте — цепочка имён отца), мать — со своей фамилией и по обычаю страны берёт фамилию
// мужа (coupleName271). Полных тёзок нет (names270). Город: часть родни в городе героя, часть — в других городах
// страны; у героя, живущего за границей, — в стране его рождения.
// Близость — как у родни при продолжении (kinCloseness274), роли — по древу (kinRelation274); это своя родня, а не
// круг умершего: пометки inherited274 нет, знакомы с рождения (ownKin2742.since). Записи в «Истории» нет.
// Старые продолжения (сделанные до 274.2) не меняются: родня появляется только в момент нового продолжения.
const continueBase2742={finishTransform274};
finishTransform274=function(F,O,R,D,rels,city,pref=null){
 // Культура фамилии и стиль имени — только из записи человека: у рождения-заготовки start() они свои (была 'rs' у
 // героя из России, а egChain271 мог прочитать чужую цепочку). transformLife274 переносит их, только если они есть у R.
 for(const k of ['surnameCulture271','nameStyle271'])if(R[k]===undefined)delete F[k];
 const keep=s;s=F;
 try{ownKin2742(F,R,city);}catch(e){console.error(e);}finally{s=keep;}
 return continueBase2742.finishTransform274.apply(this,arguments);
};
// Список продолжения: у несовершеннолетнего без родителей в древе при продолжении появятся свои родители (живы, в его
// городе), поэтому не «приёмная семья или детский дом», а «Будет жить с родителями».
continueBase2742.minorHome274=minorHome274;
minorHome274=function(st,g,p,...rest){
 const r=continueBase2742.minorHome274.call(this,st,g,p,...rest);
 if(r?.kind==='foster'&&p?.id!=='player'&&!g?.parents?.get(p?.id)?.size)return {id:null,kind:'own2742',text:'Будет жить с родителями'};
 return r;
};

function kinDeathAge2742(from,to){
 // Год смерти между from и to (не включая to) или null — жив. Риски — годовые, как у людей игры.
 for(let a=Math.max(0,from);a<to;a++){
  if(a>=105)return a;
  const rate=typeof mortalityAnnual54==='function'?mortalityAnnual54({age:a,bio27:{health:80}}):(a>=70?Math.min(.45,(a-67)*.008):0);
  if(Math.random()<rate)return a;
 }
 return null;
}
// Фамилия героя при рождении: до брака (marriageName271.prior), иначе записанная при рождении, иначе нынешняя.
function heroBirthName2742(F,R){
 const prior=R.marriageName271?.prior;
 if(prior?.parts?.length)return {parts:[...prior.parts],joiner:prior.joiner||' ',culture:prior.culture||null};
 const b=R.birthSurname271;
 if(b?.parts?.length)return {parts:[...b.parts],joiner:b.joiner||' ',culture:b.culture||null};
 const c=cultureOf271({...R,surnameCulture271:undefined});
 if(R.birthSurname256&&R.birthSurname256!==R.surname&&typeof parseParts256==='function')
  return {parts:parseParts256(R.birthSurname256,country271(R),R.gender),joiner:' ',culture:c};
 const parts=F.surnameParts256?.length?[...F.surnameParts256]:(F.surname?[F.surname]:[]);
 return {parts,joiner:F.surnameJoiner256||' ',culture:R.surnameCulture271||c};
}
// Фамилия родителя по линии героя — как у бабушек и дедушек игрока (grandLine271), только «ребёнок» здесь — герой.
function parentLine2742(par,birth,bc){
 const bp=birth.parts||[];if(!bp.length)return;
 const culture=birth.culture&&countries[birth.culture]?birth.culture:bc,rule=customDefault271[bc]||'father';
 par.surnameCulture271=culture;
 const g=x=>genderSurname256(x,par.gender,culture);
 const own=parts271(par);
 if(egChain271(s)||bc==='eg'&&egOrigin271(s)){
  if(par.gender==='m'){setPersonName256(par,bp[0]||egMale271(),[bp[1]||egMale271(),egMale271()],' ');par.nameStyle271='chain';}
 }else if((rule==='es'||rule==='br')&&bp.length>=2){
  const mine=rule==='es'?(par.gender==='m'?bp[0]:bp[1]):(par.gender==='m'?bp.at(-1):bp[0]);
  const rest=own.filter(x=>x!==mine);
  const parts=rule==='es'?[mine,rest[0]||identitySurname(culture,par.gender)]:[rest[0]||identitySurname(culture,par.gender),mine];
  setPersonName256(par,par.givenName166,parts.map(g),' ');
 }else if(par.gender==='m'){
  setPersonName256(par,par.givenName166,bp.map(g),birth.joiner||' ');
 }
 par.birthSurname256=par.surname;
 par.birthSurname271={surname:par.surname,parts:parts271(par),joiner:joiner271(par),culture:cultureOf271(par)};
}
function kinCity2742(bc,heroCity,sameShare,prefer=null){
 const list=cities[bc]||[];
 if(!list.length)return heroCity;
 if(s.country===bc&&heroCity&&list.includes(heroCity)&&Math.random()<sameShare)return heroCity;
 if(prefer&&list.includes(prefer)&&Math.random()<.5)return prefer;
 const other=list.filter(c=>c!==heroCity);
 return pick(other.length?other:list);
}
function kinDie2742(p,deathAge,nowAge){
 const ago=nowAge-deathAge;
 p.alive=false;p.age=deathAge;
 p.died54={tick:s.clock.ticks-ago*12-rnd(0,11),year:s.year-ago,age:deathAge};
 p.cohabit=false;
 if(p.bio27){p.bio27.job=null;p.bio27.study=null;}
 if(deathAge>=67)p.occupation='Пенсия';
 if(s.events54?.known)s.events54.known[p.id]=false;
 if(s.generations58?.known)s.generations58.known[p.id]=false;
}
function kinRetire2742(p){
 if(!p.alive||p.age<67)return;
 p.occupation='Пенсия';
 if(p.bio27){p.bio27.job=null;p.bio27.pension=.3;}
}
function ownKin2742(F,R,city){
 if(F.ownKin2742||!F.people||!F.family27)return null;
 const g0=kinGraph274(F);
 if(g0.parents.get('player')?.size)return null;
 const made=[],unions=[],ticks=F.clock.ticks;
 const bc=countries[F.birthCountry]?F.birthCountry:F.country;
 // Несовершеннолетний живёт с родителями: их дом — в его городе и стране (иначе careAdult274 отдал бы его в приёмную
 // семью, а переезд к ним оборвал бы школу и секции 274.1). Взрослый: родня — в стране его рождения.
 const minor=F.age<18,live=minor?F.country:bc;
 const heroYear=Number.isFinite(F.birthYear)?F.birthYear:F.year-F.age;
 const heroCity=city||F.housing?.city||cities[F.country]?.[0];
 const origin=F.origins?.length===1?F.origins[0]:null;
 const track=p=>{if(p&&!made.includes(p))made.push(p);return p;};
 try{
  // Братья и сёстры: сколько детей, место героя, промежутки (в месяцах).
  const N=familySizeRoll274(bc,heroYear),order=rnd(1,N);
  const olderGaps=Array.from({length:Math.min(6,order-1)},siblingGap274).map((g,i)=>i===0?Math.max(10,g):g);
  const youngerGaps=Array.from({length:N-order},()=>Math.max(10,siblingGap274()));
  // Старшие: на сколько лет старше героя.
  const olderAges=[];let acc=0;
  for(const g of olderGaps){acc+=g;olderAges.push(Math.round(acc/12));}
  // Возраст матери при рождении героя: 20–32, а со старшими детьми — так, чтобы первому она родила не раньше 18.
  let mAt=rnd(20,32);
  const needM=()=>olderAges.length?olderAges.at(-1)+18+rnd(0,2):0;
  mAt=Math.max(mAt,needM());
  while(mAt>40&&olderAges.length){olderAges.pop();mAt=Math.max(rnd(20,32),needM());}
  const youngerAges=[];acc=0;
  for(const g of youngerGaps){acc+=g;const y=Math.round(acc/12);if(mAt+y>44||F.age-y<0)break;youngerAges.push(F.age-y);}
  const fAt=Math.min(60,Math.max(18+(olderAges.at(-1)||0),mAt+rnd(-2,7)));
  // Родители.
  const mkParent=(role,gender,at)=>{
   const age=F.age+at;
   const p=person(role,age,gender,live);
   p.role=role;p.birthCountry=bc;p.birthYear=F.year-age;
   if(typeof assignFamilyName166==='function')withYear271fSafe2742(p.birthYear,()=>assignFamilyName166(p,bc,origin));
   p.origins=[...(F.origins||[])];p.citizenships=[...new Set([bc,live])];
   enrichPerson(p);
   p.privateCash=countries[live].cost*(.25+Math.random()*.75);
   s.people.push(track(p));
   return p;
  };
  const birth=heroBirthName2742(F,R);
  const father=mkParent('Отец','m',fAt),mother=mkParent('Мать','f',mAt);
  for(const p of [father,mother]){
   p.birthSurname256=p.surname;
   parentLine2742(p,birth,bc);
  }
  // Мать по обычаю своего поколения берёт фамилию мужа (кроме es/br, где у детей обе фамилии, и Египта).
  const rule=customDefault271[bc]||'father';
  if(typeof coupleName271==='function'&&!((rule==='es'||rule==='br')&&(birth.parts||[]).length>=2))coupleName271(mother,father,bc,true);
  familyState27();
  for(const p of [father,mother])p.bio27.born=ticks-p.age*12;
  // Город: вместе — один город; после развода у отца может быть свой.
  const home=minor?heroCity:kinCity2742(live,heroCity,.5,F.birthCity);
  mother.city18=father.city18=home;
  // Кто из родителей жив: риски с рождения младшего ребёнка (раньше никто не умирает). У несовершеннолетнего героя
  // родители живы: он будет жить с ними (так и сказано в списке продолжения).
  const lastChild=Math.max(0,...youngerAges.map(a=>F.age-a));
  const mDeath=minor?null:kinDeathAge2742(mAt+lastChild,mother.age),fDeath=minor?null:kinDeathAge2742(fAt+Math.max(0,lastChild-1),father.age);
  // Союз родителей: развод — с той же частотой по стране, что у родителей игрока, за годы, пока росли дети.
  const rate=familyRates133?.[bc]?.separationPerThousand??12;
  const years=Math.min(25,F.age+lastChild);
  const split=Math.random()<1-Math.pow(1-rate/1000,years);
  const since=ticks-(F.age+(olderAges.at(-1)||0))*12-rnd(12,48);
  const u={id:'union2742-'+father.id,a:mother.id,b:father.id,status:'together',since,legacy:true,targetChildren142:N};
  if(split){
   u.status='separated';u.changed55=ticks-Math.max(1,rnd(1,years))*12;
   if(Math.random()<.5)father.city18=kinCity2742(live,minor?null:heroCity,.3,null);
   if(mother.marriageName271&&typeof restoreName271==='function'&&Math.random()<.7)restoreName271(mother);
  }
  // Несовершеннолетние братья и сёстры живут с родителем: с матерью, если она жива, иначе с отцом.
  const carerCity=(mDeath===null?mother:fDeath===null?father:null)?.city18||home;
  // Братья и сёстры — от этих родителей, как брат или сестра игрока.
  const sibs=[];
  for(const age of [...olderAges.map(y=>F.age+y),...youngerAges]){
   const p=track(makeSibling274([mother,father],age,pick(['f','m']),{country:live,city:age<18?carerCity:kinCity2742(live,heroCity,.4,home)}));
   sibs.push(p);
  }
  if(mDeath!==null)kinDie2742(mother,mDeath,mother.age);
  if(fDeath!==null)kinDie2742(father,fDeath,father.age);
  if(!split&&(mDeath!==null||fDeath!==null))u.status='widowed';
  if(u.status==='together'){mother.npcMarried54=father.npcMarried54=true;}
  F.family27.unions.push(u);unions.push(u);
  for(const p of [mother,father])kinRetire2742(p);
  // Братья и сёстры: жизнь, пары, дети.
  for(const sib of sibs){
   sib.privateCash=countries[sib.country].cost*(sib.age>=18?.15+Math.random()*.5:0);
   const dies=kinDeathAge2742(0,sib.age);
   if(dies!==null){kinDie2742(sib,dies,sib.age);continue;}
   kinRetire2742(sib);
   kinCouple2742(sib,track,unions);
  }
  // Роли и близость — по древу, как у родни при продолжении; знакомы с рождения.
  const g=kinGraph274(F);
  for(const p of made){
   const rel=kinRelation274(g,'player',p.id);
   delete p.kin274;delete p.inherited274;
   if(rel){
    p.role=rel.role;
    if(rel.label&&rel.label!==rel.role)p.kin274=rel.label;
    const close=kinCloseness274(rel);
    p.bond=Math.round(Math.max(10,Math.min(95,close+rnd(-8,8))));
    p.inner={...(p.inner||{}),trust:Math.max(10,Math.min(95,close+rnd(-10,6))),affection:Math.max(10,Math.min(95,close+rnd(-6,8))),desire:0,strain:rnd(2,12)};
   }
   p.lastBond=p.bond;p.lastVisit=F.year;
   const met=Math.max(heroYear,Number.isFinite(p.birthYear)?p.birthYear:heroYear,p.since2742??heroYear);
   p.metYear=met;p.joinedYear=met;
   p.ownKin2742={since:met};delete p.since2742;
   if(p.alive&&!(p.nameStyle271==='chain'&&p.gender==='m'&&p.role==='Отец')){
    if(typeof dedupeFamily271==='function')dedupeFamily271(p);
    if(typeof dedupeGiven270==='function')dedupeGiven270(p);
   }
  }
  for(const p of made.filter(p=>p.alive)){
   if(s.events54?.known)s.events54.known[p.id]=true;
   if(s.generations58?.known)s.generations58.known[p.id]=true;
  }
  F.siblings274={version:1,plan:[],born:[],target:N,started:ticks,own2742:true,...(F.age>=18?{adult:true}:{})};
  F.ownKin2742={version:1,year:F.year,ids:made.map(p=>p.id)};
  return made;
 }catch(e){
  // Не вышло — никого из новых не остаётся, продолжение идёт как раньше.
  const ids=new Set(made.map(p=>p.id));
  F.people=F.people.filter(p=>!ids.has(p.id));
  for(const p of F.people)if(p.bio27?.children)p.bio27.children=p.bio27.children.filter(id=>!ids.has(id));
  F.family27.unions=F.family27.unions.filter(u=>!unions.includes(u));
  for(const z of [F.events54?.known,F.generations58?.known])if(z)for(const id of ids)delete z[id];
  delete F.ownKin2742;
  throw e;
 }
}
function withYear271fSafe2742(year,fn){return typeof withYear271f==='function'?withYear271f(year,fn):fn();}
// Пара брата или сестры и их дети. Как у пар родни в игре: партнёр — «Партнёр близкого», союз generation58.
function kinCouple2742(sib,track,unions){
 const age=sib.age;
 if(age<22)return;
 const share=age<26?.35:age<30?.55:age<45?.72:.75;
 if(Math.random()>=share)return;
 const same=sib.orientation==='gay'||sib.orientation==='bi'&&Math.random()<.2;
 const gender=same?sib.gender:sib.gender==='f'?'m':'f';
 const partner=person('Партнёр близкого',Math.max(20,age+rnd(-4,4)),gender,sib.country);
 partner.orientation=same?'gay':'hetero';partner.background55=true;partner.city18=sib.city18;
 partner.birthYear=s.year-partner.age;
 s.people.push(track(partner));enrichPerson(partner);
 partner.privateCash=countries[sib.country].cost*(.15+Math.random()*.5);
 const together=Math.max(1,Math.min(age-20,rnd(1,Math.max(2,age-21))));
 const since=s.clock.ticks-together*12-rnd(0,11);
 const married=Math.random()<(age>=27?.75:.4);
 partner.since2742=s.year-together;
 const a=adultState55(sib),b=adultState55(partner);
 a.partner=partner.id;a.pairedAt=since;b.partner=sib.id;b.pairedAt=since;
 sib.unavailable18=partner.unavailable18=true;
 partner.bio27??={parents:[],children:[],history:[],education:[],study:null,job:b.job||null,skill:35,ambition:.5,educationWish:.3,
  childrenWish:partner.childrenWish==='no'?0:visualHash49(partner.id+':family'),last:s.clock.ticks,born:s.clock.ticks-partner.age*12,health:90};
 kinRetire2742(partner);
 const u={id:'union2742-'+sib.id,a:sib.id,b:partner.id,status:'together',since,nextChild:s.clock.ticks+12,generation58:true};
 if(married){
  u.married270=since||1;
  sib.npcMarried54=partner.npcMarried54=true;
  sib.marriage270={spouse:partner.id,since,via:null};partner.marriage270={spouse:sib.id,since,via:sib.id};
  if(typeof coupleName271==='function')coupleName271(sib,partner,sib.country);
 }
 s.family27.unions.push(u);unions.push(u);
 // Дети: только у пары мужчины и женщины, по возрасту матери (18–44), размер семьи — по стране и поколению.
 if(same)return;
 const mother=sib.gender==='f'?sib:partner,father=mother===sib?partner:sib;
 const childless=mother.age<26?.6:mother.age<31?.4:.18;
 if(Math.random()<childless){u.targetChildren142=rnd(0,2);return;}
 const k=familySizeRoll274(sib.country,sib.birthYear+28,true);
 u.targetChildren142=k;
 let at=rnd(22,32);
 for(let i=0;i<k;i++){
  if(i)at+=Math.max(10,siblingGap274())/12;
  const childAge=Math.round(mother.age-at);
  if(at>44||childAge<0)break;
  const kid=track(makeSibling274([mother,father],childAge,pick(['f','m']),{country:sib.country,city:sib.city18}));
  kid.privateCash=childAge>=18?countries[sib.country].cost*(.1+Math.random()*.3):0;
 }
 u.nextChild=s.clock.ticks+12;
}
