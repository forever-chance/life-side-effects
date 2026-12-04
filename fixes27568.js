'use strict';
// Сборка 275.68 «Бесшовный наследник» — после fixes27567.js, перед storage304.js и bootstrap61.js.
// Просьба владелицы (#107): при продолжении жизни (continueAs274) у наследника не должно меняться то, что игрок видел у
// человека, — любимый фильм, музыка, увлечения, — и то, что игра знает о его прошлом, должно оставаться доступным.
//
// Было (аудит tools/verify27568_heir.js — сын, жена, дочь 15 лет, брат; nl, ru, jp, br):
//  1. Зерно жизни (visualSeed33 → h2752) у новой жизни своё, от Date.now. Всё, что игра у людей считает по зерну без
//     записи, у ВСЕХ людей мира менялось в момент продолжения: любимый фильм, книга и музыка (personFav292,
//     personMusic292), вторая ценность (values2772), вымышленные премьеры и артисты после 2028.
//  2. «Любимое» героя (heroFav292) собирается только из прожитого героем — у наследника пусто; любимое человека пропадало.
//  3. Музыкальные вкусы героя (tastes27522, из них heroMusic292) — по зерну новой жизни, не те, что у человека.
//  4. Увлечения человека («Увлечения» в карточке: agency55.interests) у героя (s.hobbies) — пусто.
//  5. Реплика ребёнка 6–15 лет (275.41) — по characterSeed43 героя ('player' и личное имя), не человека.
//  6. Отношения с умершим (близость, доверие, напряжение из карточки) — заново по родству со случайным разбросом.
//  7. Прошлое человека — биография (bio27.history), новости (agency55.history), история с родителем (child55.history),
//     образование, работа, пара, дети, желание («Давно хочет …»), план, общая история с умершим и записи прошлой жизни о
//     нём — у героя нигде не видно.
// Стало (обёртка transformLife274 — внешняя, вызывается при s===F; старые продолжения не трогаются — всё только при новом
// продолжении, отметка s.heir27568):
//  1. Новая жизнь берёт зерно прежней (F.visualSeed33 = O.visualSeed33): у всех людей мира всё, что считается по зерну,
//     остаётся тем же. То, что у героя своё и уже записано при рождении новой жизни, не пересчитывается; вкусы героя
//     (кроме музыки) — по зерну новой жизни, как было, до смены зерна.
//  2. Любимое человека (фильм, книга, артист — каким его показывала карточка) — любимое героя «из прошлой жизни»: в
//     heroItems292 оно лежит как просмотренное/прочитанное/услышанное 3 раза в месяц продолжения (а фильм ещё и
//     любимым фильмом «Кино» — s.films269.fav, его вытесняет новый фильм по обычному правилу filmSeen269). Дальше — общие
//     правила 292: новое вытесняет, подростковое после 22 лет тускнеет, 10 лет без повтора — тоже.
//  3. Музыка вкусов героя — любимые и нелюбимые жанры человека (personMusic292): heroMusic292 даёт те же жанры.
//  4. Увлечения человека — увлечения героя (s.hobbies, интерес по h2752, занятий 0; подсказка «Увлечение с прежних лет»).
//  4б. Языки из школы (schoolLanguages73 человека) — языки героя (у ребёнка до 275.68 оставался только родной).
//  5. Реплика ребёнка — по зерну человека (characterSeed43 героя = как было у человека).
//  6. Отношения с умершим — те, что были в карточке человека (близость, доверие, напряжение).
//  7. «Предыстория» — свёрнутый раздел в профиле героя под «Характер и предпочтения» (факты из сохранения прежней жизни,
//     снимок при продолжении, без выдумок) и запись «Предыстория» в «Истории» сразу под «История семьи продолжается».
// Случайные числа игры не тратятся (h2752), отрисовка не пишет в s.

const B27568={
 transformLife274:typeof transformLife274==='function'?transformLife274:null,
 heroItems292:typeof heroItems292==='function'?heroItems292:null,
 characterSeed43:typeof characterSeed43==='function'?characterSeed43:null,
 hobbyMenu:typeof hobbyMenu==='function'?hobbyMenu:null,
 heroTraitsHTML2772:typeof heroTraitsHTML2772==='function'?heroTraitsHTML2772:null
};
const heir27568={
 n:3,           // любимое из прошлой жизни — как увиденное/прочитанное/услышанное 3 раза (heroItems292)
 bonus:25,      // и с тем же весом, что любимый фильм «Кино» (heroItems292: f269.fav)
 favScore:[60,30], // любимый фильм «Кино»: оценка 60…90 — новый фильм вытесняет его по правилу filmSeen269
 interest:[60,30], // интерес к увлечению 60…90
 bio:10,mem:8,log:10
};
const openKey27568='life27568-open';
function h27568(key){return typeof h2752==='function'?h2752('27568|'+key):.5;}
function cap27568(t){t=String(t??'');return t.charAt(0).toUpperCase()+t.slice(1);}
function low27568(t){t=String(t??'');return t.charAt(0).toLowerCase()+t.slice(1);}
function clean27568(t){t=String(t??'').trim();try{if(typeof cleanText2731==='function')t=cleanText2731(t);}catch(e){}return t.replace(/\s+/g,' ');}
function date27568(tick){try{if(typeof dateLabel86==='function'&&Number.isFinite(+tick))return dateLabel86(+tick);}catch(e){}return '';}

// ---------- Снимок человека — при s = прежней жизни (так, как его показывала карточка) ----------
function pastRows27568(O,R){
 const rows=[],add=(a,b)=>{if(a&&b&&(!Array.isArray(b)||b.length))rows.push([a,b]);};
 const g=typeof kinGraph274==='function'?kinGraph274(O):null;
 const nameOf=id=>id==='player'?(typeof playerFullName274==='function'?playerFullName274(O):O.name):(O.people||[]).find(p=>p.id===id)?.name||'';
 const C=countries[R.birthCountry||R.country];
 const born=Number.isFinite(+R.birthYear)?+R.birthYear:O.year-(+R.age||0);
 add('Родились',[String(born),R.birthCity||'',C?.name||''].filter(Boolean).join(', '));
 if(g){
  const par=[...(g.parents.get(R.id)||[])].filter(id=>!String(id).startsWith('virtual:')).map(nameOf).filter(Boolean);
  add('Родители',par.join(', '));
 }
 // Где и с кем жили — как карточка (where2731): «живёте вместе», «живёт с вами» или город.
 let where='';try{where=typeof where2731==='function'?where2731(R):'';}catch(e){}
 const D=typeof playerFullName274==='function'?playerFullName274(O):O.name;
 const rel=g&&typeof kinRelation274==='function'?kinRelation274(g,R.id,'player'):null,dLabel=rel?.label||'';
 const together=/^живёт с вами$|^живёте вместе$/.test(where)||O.housing?.occupant===R.id;
 const city=R.city18||'';
 add('Где жили',[city,R.country&&R.country!==O.country?countries[R.country]?.name:''].filter(Boolean).join(', ')||(together?O.housing?.city||'':''));
 if(together)add('Жили вместе',D+(dLabel?' — '+low27568(dLabel):''));
 // Образование и учёба.
 const edu=(R.bio27?.education?.length?R.bio27.education:R.agency55?.education||[]).filter(d=>d&&d.field&&d.level);
 add('Образование',edu.map(d=>(fields16?.[d.field]?.name||d.field)+' · '+low27568(levels16?.[d.level]||d.level)+(d.year?', '+d.year:'')).join('; '));
 const st=R.bio27?.study||(R.agency55?.plan?.kind==='study'&&R.agency55.plan.program?R.agency55.plan:null);
 if(st?.program){let n='';try{n=programName26(prog16(st.program))||'';}catch(e){}if(n)add('Учились',n+' · '+Math.floor(+st.progress||0)+' мес.');}
 if(R.age<18&&R.school){let n='';try{n=schools?.[R.school.type]?.name||'';}catch(e){}add('Школа',[n,Number.isFinite(+R.school.grades)?'успеваемость '+Math.round(R.school.grades)+'/100':''].filter(Boolean).join(' · '));}
 const clubs=(R.child55?.clubs||[]).filter(m=>m&&m.status==='active'&&clubsCatalog19?.[m.type]).map(m=>clubsCatalog19[m.type].name);
 add('Кружки и секции',clubs.join(', '));
 const likes=(R.child55?.interests||[]).map(k=>clubsCatalog19?.[k]?.name).filter(Boolean).filter(n=>!clubs.includes(n));
 if(R.age<18)add('Интересы',likes.join(', '));
 // Работа: запись о работе, иначе занятие из карточки.
 const job=R.bio27?.job||R.agency55?.job||null;
 const occ=String(R.occupation||'').trim();
 if(job?.title){const m=+job.months||0;add('Работа',String(job.title).split(' · ')[0]+(m>=12?', с '+(O.year-Math.floor(m/12))+' года':''));}
 else if(occ&&R.age>=18&&!/^Не записано$/.test(occ))add('Занятие',occ);
 // Пара и дети.
 if(g){
  const pairs=[...(g.partners.get(R.id)||[])].map(([y,l])=>{const nm=nameOf(y);if(!nm)return '';
   const her=(y==='player'?O.gender:(O.people||[]).find(p=>p.id===y)?.gender)==='f';
   const since=y==='player'&&Number.isFinite(+(R.partnerSince??R.metYear))?' с '+(R.partnerSince??R.metYear)+' года':'';
   const what=l.status==='current'?(l.married?'в браке':'в паре')+since:l.status==='widowed'?(l.married?'в браке':'вместе')+since+' до '+(her?'её':'его')+' смерти':l.married?'брак в прошлом':'в прошлом';
   return nm+' · '+what;}).filter(Boolean);
  add('Пара',pairs.join('; '));
  const kids=[...g.parents.entries()].filter(([id,set])=>set.has(R.id)&&!String(id).startsWith('virtual:')).map(([id])=>{
   const P=id==='player'?O:(O.people||[]).find(p=>p.id===id);if(!P)return '';
   const by=Number.isFinite(+P.birthYear)?+P.birthYear:O.year-(+P.age||0);
   return nameOf(id)+' ('+by+')';}).filter(Boolean);
  add('Дети',kids.join(', '));
 }
 // Желание и план — как в карточке («Сейчас»: давно хочет / с недавних пор хочет).
 if(R.want&&typeof personalWants==='object'&&personalWants[R.want]&&R.age>=14){
  const fresh=Number.isFinite(+R.wantSince2771)&&(O.clock?.ticks??0)-R.wantSince2771<36;
  add('Желание',(fresh?'С недавних пор хотелось ':'Давно хотелось ')+personalWants[R.want]);
 }
 const plan=R.agency55?.plan;
 if(R.age>=18&&plan?.kind&&typeof adultPlanNames55==='object'&&adultPlanNames55[plan.kind])add('Собирались',adultPlanNames55[plan.kind]);
 // Отношения с умершим — те же числа, что в карточке.
 if(R.inner&&dLabel)add(dLabel+' — '+D,'Близость '+Math.round(R.inner.affection??R.bond??0)+' · доверие '+Math.round(R.inner.trust||0)+' · напряжение '+Math.round(R.inner.strain||0));
 // Биография, новости и история с родителем — по месяцам.
 const seen=new Set(),bio=[];
 for(const h of [...(R.bio27?.history||[]),...(R.agency55?.history||[]),...(R.child55?.history||[])]){
  if(!h||!h.text)continue;const t=clean27568(h.text),k=t.split('. ')[0];if(seen.has(k))continue;seen.add(k);bio.push([+h.tick||0,t]);
 }
 bio.sort((a,b)=>a[0]-b[0]);
 const bioRows=bio.slice(-heir27568.bio).map(([t,x])=>[date27568(t)||'Раньше',x]);
 // Общая история (память из карточки) — без того, что уже есть в биографии («2049: Новая работа…»).
 const inBio=new Set(bio.map(([,x])=>x.split('. ')[0]));
 const mem=(R.memories||[]).filter(m=>typeof m==='string'&&m.trim()).map(clean27568)
  .filter(m=>!inBio.has(m.replace(/^\d{4}: /,'').split('. ')[0])).slice(-heir27568.mem);
 add('Общая история',mem);
 const notes=(R.lifeNotes||[]).filter(m=>typeof m==='string'&&m.trim()).slice(-4).map(clean27568);
 add('Своя жизнь',notes);
 // Записи прежней «Истории», где человек назван (полным или личным именем), — что было с умершим.
 const names=[R.name,R.givenName166].filter(x=>x&&String(x).length>=3).map(x=>String(x));
 const esc=x=>x.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
 const re=names.length?new RegExp('(^|[^А-Яа-яЁёA-Za-z])('+names.map(esc).join('|')+')($|[^А-Яа-яЁёA-Za-z])'):null;
 // Заголовок без имени — с фразой записи, где человек назван.
 const line=e=>{
  const title=clean27568(e.title);if(re.test(title))return title;
  const part=(String(e.text||'').match(/[^.!?]+[.!?]*/g)||[]).find(x=>re.test(x))||'';
  const cut=clean27568(part).slice(0,180);
  return title+(cut?': '+cut:'');
 };
 const logRows=re?(O.log||[]).filter(e=>e&&e.title&&!e.continued274&&!/^(Последняя запись|История семьи продолжается|Предыстория|Итоги прожитого года)$/.test(e.title)&&re.test(String(e.title)+' '+String(e.text||'')))
  .slice(0,heir27568.log).reverse().map(e=>[String(e.year||''),line(e)]):[];
 return {rows,bio:bioRows,log:logRows};
}
function snap27568(O,R){
 const out={v:1,rid:R.id,name:R.name,t:O.clock?.ticks??0,year:O.year,from:O.saveId||null};
 const prev=s;s=O;
 try{
  try{if(typeof personFav292==='function'){const pf=personFav292(R)||{};out.fav={films:pf.film?.id||null,books:pf.book?.id||null,artists:pf.artist?.id||null};}}catch(e){console.error(e);}
  try{if(typeof personMusic292==='function'){const m=personMusic292(R);out.music={like:[...(m.like||[])],no:[...(m.no||[])]};}}catch(e){console.error(e);}
  try{if(typeof characterSeed43==='function')out.seed43=characterSeed43(R);}catch(e){}
  try{out.hobbies=[...new Set([...(R.agency55?.interests||[]),...(R.interests18||[])])].filter(id=>typeof hobbies==='object'&&hobbies[id]);}catch(e){out.hobbies=[];}
  try{out.past=pastRows27568(O,R);}catch(e){console.error(e);out.past={rows:[],bio:[],log:[]};}
  try{out.favText=typeof personFavText292==='function'&&R.age>=12?personFavText292(R):'';}catch(e){out.favText='';}
 }finally{s=prev;}
 return out;
}

// ---------- Продолжение ----------
if(B27568.transformLife274)transformLife274=function(F,O,R,deceasedId,...rest){
 let snap=null;
 try{if(F&&O&&R&&typeof R==='object')snap=snap27568(O,R);}catch(e){console.error(e);snap=null;}
 const out=B27568.transformLife274.call(this,F,O,R,deceasedId,...rest);
 if(!snap||!F)return out;
 const prev=s;s=F;
 try{
  // 3. Вкусы: всё, кроме музыки, — как дала новая жизнь (по её зерну, до смены); музыка — человека.
  try{
   // Музыка — и вкусы 292, и прежние музыкальные вкусы 275.22 (опера, электроника…): всё, что даёт жанр (tasteGenre).
   const mus=new Set([...(typeof musicIds27553==='function'?musicIds27553():[]),...Object.keys(typeof C292==='object'&&C292?.tasteGenre||{})]);
   const base=Array.isArray(F.tastes27522)?F.tastes27522:(typeof tastesPure27553==='function'?tastesPure27553():[]);
   if(snap.music&&(snap.music.like.length||snap.music.no.length)&&typeof C292==='object'&&C292?.tasteGenre&&typeof tastes27522!=='undefined'){
    const ids=new Set(tastes27522.map(x=>x.id)),byGenre={};
    for(const [id,gn] of Object.entries(C292.tasteGenre))if(ids.has(id)&&!(gn in byGenre))byGenre[gn]=id;
    if(byGenre.classical&&ids.has('classical'))byGenre.classical='classical';
    const music=[];
    for(const gn of snap.music.like)if(byGenre[gn]&&!music.some(x=>x.id===byGenre[gn]))music.push({id:byGenre[gn],like:true});
    for(const gn of snap.music.no)if(byGenre[gn]&&!music.some(x=>x.id===byGenre[gn]))music.push({id:byGenre[gn],like:false});
    F.tastes27522=[...base.filter(x=>x&&!mus.has(x.id)),...music];
   }else if(Array.isArray(base))F.tastes27522=base;
  }catch(e){console.error(e);}
  // 1. Зерно прежней жизни: у людей мира всё по зерну — как было.
  if(O.visualSeed33)F.visualSeed33=O.visualSeed33;
  // 2. Любимое — из прошлой жизни; фильм — ещё и любимый фильм «Кино».
  const t=F.clock?.ticks??0;
  const x={v:1,rid:snap.rid,t,year:F.year,fav:snap.fav||{},music:snap.music||null,seed43:snap.seed43||null,hobbies:snap.hobbies||[],past:snap.past,favText:snap.favText||''};
  F.heir27568=x;
  try{
   const fid=x.fav.films;
   if(fid&&typeof filmById269==='function'&&filmById269(fid)){
    const f=F.films269??={seen:{},recent:[],fav:null,favScore:-1};
    if(!f.fav){f.fav=fid;f.favScore=heir27568.favScore[0]+Math.round(h27568('fs|'+fid)*heir27568.favScore[1]);}
   }
  }catch(e){console.error(e);}
  // 4. Увлечения.
  try{
   if(x.hobbies.length){F.hobbies??={};for(const id of x.hobbies)if(!F.hobbies[id])F.hobbies[id]={interest:heir27568.interest[0]+Math.round(h27568('hi|'+id)*heir27568.interest[1]),sessions:0,past27568:true};}
  }catch(e){console.error(e);}
  // 4б. Языки из школы (school-languages73: у ребёнка — в его записи) — языки героя, школа их больше не «оценивает» заново.
  try{
   const z=R.schoolLanguages73,L=z?.languages,map=F.path16?.languages;
   if(L&&map&&typeof L==='object'){
    for(const [l,n] of Object.entries(L))if(+n>0)map[l]=Math.max(+map[l]||0,Math.min(6,+n));
    F.schoolLanguages73={...(F.schoolLanguages73||{}),initialized:true,last:F.clock?.ticks??0,history:[...(F.schoolLanguages73?.history||[]),...(Array.isArray(z.history)?z.history:[])].slice(-24)};
    x.langs=Object.keys(L);
   }
  }catch(e){console.error(e);}
  // 6. Отношения с умершим — как были у человека.
  try{
   const D=F.people.find(p=>p.id===deceasedId);
   if(D&&R.inner){
    D.bond=Math.round(Math.max(0,Math.min(100,+R.bond||+R.inner.affection||D.bond||0)));D.lastBond=D.bond;
    D.inner={trust:+R.inner.trust||0,affection:+R.inner.affection||D.bond,desire:0,strain:+R.inner.strain||0};
   }
  }catch(e){console.error(e);}
  // 7. Запись «Предыстория» — сразу под первой записью новой жизни.
  try{
   const text=past27568Summary(x);
   if(text){
    log('Предыстория',text,'Начало',true);
    const i=s.log.findIndex(e=>e.title==='Предыстория'&&e.text===text);
    if(i>=0){
     const e=s.log.splice(i,1)[0];e.past27568=true;
     const j=s.log.findIndex(e=>e.continued274);
     s.log.splice(j>=0?j+1:0,0,e);
    }
   }
  }catch(e){console.error(e);}
 }finally{s=prev;}
 return out;
};
// Короткая запись в «Историю»: откуда вы, учёба, работа, пара, желание, любимое.
function past27568Summary(x){
 const r=new Map((x?.past?.rows||[]).map(([a,b])=>[a,b])),out=[];
 const born=r.get('Родились');if(born)out.push('Родились: '+born+'.');
 if(r.get('Образование'))out.push('Образование: '+r.get('Образование')+'.');
 if(r.get('Учились'))out.push('Учились: '+r.get('Учились')+'.');
 if(r.get('Школа'))out.push('Школа: '+r.get('Школа')+'.');
 if(r.get('Работа'))out.push('Работа: '+r.get('Работа')+'.');
 else if(r.get('Занятие'))out.push('Занятие: '+r.get('Занятие')+'.');
 if(r.get('Пара'))out.push('Пара: '+r.get('Пара')+'.');
 if(r.get('Дети'))out.push('Дети: '+r.get('Дети')+'.');
 if(r.get('Желание'))out.push(r.get('Желание')+'.');
 if(x?.favText)out.push('Любимое: '+low27568(x.favText).replace(/\.$/,'')+'.');
 return out.join(' ');
}

// ---------- «Любимое» героя: любимое из прошлой жизни ----------
if(B27568.heroItems292)heroItems292=function(kind,...rest){
 const items=B27568.heroItems292.call(this,kind,...rest);
 try{
  const x=s?.heir27568,id=x?.fav?.[kind];
  if(id&&Array.isArray(items)){
   const ok=kind==='films'?typeof filmById269==='function'&&!!filmById269(id):kind==='books'?!!catalog245?.books?.some(b=>b.id===id):typeof artist292==='function'&&!!artist292(id);
   if(ok){
    let it=items.find(i=>i.id===id);
    if(!it){it={id,f:x.t,l:x.t,n:0,bonus:0};items.push(it);}
    it.n=Math.max(+it.n||0,heir27568.n);
    if(!Number.isFinite(it.f))it.f=x.t;
    if(!Number.isFinite(it.l))it.l=x.t;
    // Фильм: вес любимого — пока он любимый фильм «Кино» (как у прожитого, heroItems292); книга и музыка — всегда.
    if(kind!=='films')it.bonus=Math.max(+it.bonus||0,heir27568.bonus);
    it.past27568=true;
   }
  }
 }catch(e){(window.__errors27568??=[]).push(String(e?.stack||e));}
 return items;
};

// ---------- Реплика ребёнка: зерно человека ----------
if(B27568.characterSeed43)characterSeed43=function(p,...rest){
 if(p&&typeof s!=='undefined'&&s&&p===s&&typeof s.heir27568?.seed43==='string')return s.heir27568.seed43;
 return B27568.characterSeed43.call(this,p,...rest);
};

// ---------- Увлечения: подсказка «с прежних лет» ----------
// Список «Чем хочется заняться?» — прежний hobbyMenu (everyday.js); clubs19 зовёт его из «Хобби и общение» →
// «Разовое занятие» через clubBase19, поэтому обёрнут и он.
function hobbyWrap27568(base){
 return function(...a){
  const sh=show;
  show=function(title,text,opts,...rest){
   try{
    if(title==='Чем хочется заняться?'&&Array.isArray(opts)&&s?.hobbies&&typeof hobbies==='object')opts=opts.map(o=>{
     const id=o&&Object.keys(hobbies).find(k=>hobbies[k][0]===o.label);
     const h=id&&s.hobbies[id];
     return h&&h.past27568&&!(h.sessions>0)?{...o,hint:'Увлечение с прежних лет'}:o;
    });
   }catch(e){}
   return sh.call(this,title,text,opts,...rest);
  };
  try{return base.apply(this,a);}finally{show=sh;}
 };
}
if(B27568.hobbyMenu)hobbyMenu=hobbyWrap27568(B27568.hobbyMenu);
if(typeof clubBase19==='object'&&clubBase19&&typeof clubBase19.hobbyMenu==='function')clubBase19.hobbyMenu=hobbyWrap27568(clubBase19.hobbyMenu);

// ---------- Профиль: «Предыстория» ----------
function past27568Open(){try{return localStorage.getItem(openKey27568)==='1';}catch(e){return false;}}
function past27568HTML(){
 const x=s?.heir27568;if(!x?.past)return '';
 const e=t=>typeof esc==='function'?esc(String(t)):String(t);
 const val=v=>Array.isArray(v)?v.map(e).join('<br>'):e(v);
 const rows=[...(x.past.rows||[])];
 const dl=rows.map(([a,b])=>'<div><dt>'+e(a)+'</dt><dd>'+val(b)+'</dd></div>').join('');
 const bio=(x.past.bio||[]).map(([a,b])=>'<div><dt>'+e(a)+'</dt><dd>'+e(b)+'</dd></div>').join('');
 const lg=(x.past.log||[]).map(([a,b])=>'<div><dt>'+e(a)+'</dt><dd>'+e(b)+'</dd></div>').join('');
 if(!dl&&!bio&&!lg)return '';
 return '<div class="traits2772 traits27542 past27568"><details class="past27568-box"'+(past27568Open()?' open':'')+'><summary>Предыстория</summary>'
  +(dl?'<dl class="biography traits-rows27542">'+dl+'</dl>':'')
  +(bio?'<p class="sub past27568-h">Биография</p><dl class="biography traits-rows27542">'+bio+'</dl>':'')
  +(lg?'<p class="sub past27568-h">В истории семьи</p><dl class="biography traits-rows27542">'+lg+'</dl>':'')
  +'</details></div>';
}
if(B27568.heroTraitsHTML2772)heroTraitsHTML2772=function(...a){
 const html=B27568.heroTraitsHTML2772.apply(this,a);
 let past='';try{past=past27568HTML();}catch(e){(window.__errors27568??=[]).push(String(e?.stack||e));}
 return (html||'')+past;
};
(function style27568(){
 if(typeof document==='undefined')return;
 if(!document.getElementById('fixes27568-style')){
  const st=document.createElement('style');st.id='fixes27568-style';
  st.textContent='.past27568 .past27568-h{margin:10px 0 0;font-size:12px}.past27568 dd{overflow-wrap:anywhere}';
  (document.head||document.documentElement).appendChild(st);
 }
 document.addEventListener('toggle',ev=>{const d=ev.target;if(d&&d.classList&&d.classList.contains('past27568-box'))try{localStorage.setItem(openKey27568,d.open?'1':'0');}catch(e){}},true);
})();
