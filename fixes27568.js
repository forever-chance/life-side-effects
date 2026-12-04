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
// Аббревиатуры («PhD», «MBA») не понижаются: в первом слове после первой буквы есть заглавная.
function low27568(t){t=String(t??'');const w=t.split(/\s/)[0]||'';if(/^.[^\s]*[A-ZА-ЯЁ]/.test(w))return t;return t.charAt(0).toLowerCase()+t.slice(1);}
// Точка в конце — одна («мес.» не даёт «мес..»).
function dot27568(t){t=String(t??'').trim();return /[.!?…]$/.test(t)?t:t+'.';}
// Творительный падеж роли («С матерью (Имя)»): слова роли по таблице, прилагательные — по окончанию.
const instrWords27568={мать:'матерью',мама:'мамой',отец:'отцом',папа:'папой',брат:'братом',сестра:'сестрой',муж:'мужем',жена:'женой',
 сын:'сыном',дочь:'дочерью',бабушка:'бабушкой',дедушка:'дедушкой',прабабушка:'прабабушкой',прадедушка:'прадедушкой',внук:'внуком',
 внучка:'внучкой',правнук:'правнуком',правнучка:'правнучкой',партнёр:'партнёром',партнёрша:'партнёршей',дядя:'дядей',тётя:'тётей',
 племянник:'племянником',племянница:'племянницей',свёкор:'свёкром',свекровь:'свекровью',тесть:'тестем',тёща:'тёщей',зять:'зятем',
 невестка:'невесткой',пасынок:'пасынком',падчерица:'падчерицей',отчим:'отчимом',мачеха:'мачехой',бывший:'бывшим',бывшая:'бывшей'};
function instr27568(label){
 const words=String(label||'').toLowerCase().split(/\s+/).filter(Boolean);if(!words.length)return '';
 const out=[];
 for(const w of words){
  if(instrWords27568[w]){out.push(instrWords27568[w]);continue;}
  if(/ый$|ой$/.test(w)){out.push(w.replace(/(ый|ой)$/,'ым'));continue;}
  if(/ий$/.test(w)){out.push(w.replace(/ий$/,'им'));continue;}
  if(/ая$/.test(w)){out.push(w.replace(/ая$/,'ой'));continue;}
  return '';
 }
 return out.join(' ');
}
// Запись прежней жизни — в третьем лице: «вы» там — умерший. «Вы помогли …» → «помогла …» (sub — без подлежащего,
// иначе «мать помогла …»), «вас/вам/ваш» → «её/ей/её»; имя самого героя из текста убирается (он и есть «вы» теперь).
const verbs27568={нашли:['нашёл','нашла'],пришли:['пришёл','пришла'],ушли:['ушёл','ушла'],зашли:['зашёл','зашла'],вышли:['вышел','вышла'],
 пошли:['пошёл','пошла'],перешли:['перешёл','перешла'],дошли:['дошёл','дошла'],сошли:['сошёл','сошла'],вошли:['вошёл','вошла'],
 принесли:['принёс','принесла'],привезли:['привёз','привезла'],отвезли:['отвёз','отвезла'],увезли:['увёз','увезла'],смогли:['смог','смогла'],
 помогли:['помог','помогла'],легли:['лёг','легла'],могли:['мог','могла']};
function verb27568(v,f){
 const lo=v.toLowerCase();let out;
 if(verbs27568[lo])out=verbs27568[lo][f?1:0];
 else if(/лись$/.test(lo))out=lo.slice(0,-4)+(f?'лась':'лся');
 else if(/ли$/.test(lo)){const b=lo.slice(0,-2);out=/[аеёиоуыэюя]$/.test(b)?b+(f?'ла':'л'):b+(f?'ла':'');}
 else out=lo;
 return v.charAt(0)!==lo.charAt(0)?out.charAt(0).toUpperCase()+out.slice(1):out;
}
const mutual27568='поженились|познакомились|встретились|помирились|расстались|договорились|поссорились|созвонились|переписывались|виделись|стали семь[ёе]й|решили жить вместе';
const preps27568='за|у|с|со|к|ко|от|для|без|о|об|обо|про|при|на|в|во|перед|над|под|после|до|из|через|между';
function third27568(text,o){
 let t=String(text??'');const f=o.g==='f',L='[А-Яа-яЁё]';
 const m=/^(\d{4}: )/.exec(t),pre=m?m[1]:'';if(pre)t=t.slice(pre.length);
 for(const n of (o.names||[]).filter(Boolean).sort((a,b)=>b.length-a.length)){
  const e=n.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
  t=t.replace(new RegExp('(^|[^А-Яа-яЁёA-Za-z])(с |у |к |для |о |про )?'+e+'(?=$|[^А-Яа-яЁёA-Za-z])','g'),'$1');
 }
 // «Вы вместе …», «вы поженились», «вы стали семьёй» — оба: подлежащее уходит, глагол остаётся во множественном числе.
 t=t.replace(new RegExp('(^|[^А-Яа-яЁё])([Вв]ы)\\s+(вместе|вдвоём|'+mutual27568+')(?=[^А-Яа-яЁё]|$)','g'),(_,a,vy,w)=>a+(vy==='Вы'?w.charAt(0).toUpperCase()+w.slice(1):w));
 t=t.replace(new RegExp('(^|[^А-Яа-яЁё])([Вв]ы)\\s+('+L+'+(?:лись|ли))(?='+'[^А-Яа-яЁё]|$)','g'),(_,a,vy,v)=>a+(o.subj?(vy==='Вы'?o.subj.charAt(0).toUpperCase()+o.subj.slice(1):o.subj)+' ':'')+verb27568(vy==='Вы'&&!o.subj?v.charAt(0).toUpperCase()+v.slice(1):v,f));
 const pron={вас:f?'её':'его',вам:f?'ей':'ему',вами:f?'ей':'им',вы:f?'она':'он'},npron={вас:f?'неё':'него',вам:f?'ней':'нему',вами:f?'ней':'ним'};
 t=t.replace(new RegExp('(^|[^А-Яа-яЁё])(?:('+preps27568+')\\s+)?(вас|вам|вами|вы|ваш'+L+'*)(?=[^А-Яа-яЁё]|$)','gi'),(all,a,pr,w)=>{
  const lw=w.toLowerCase();let r=/^ваш/.test(lw)?(f?'её':'его'):pr&&npron[lw]?npron[lw]:pron[lw];
  if(!r)return all;
  if(!pr&&w.charAt(0)!==lw.charAt(0))r=r.charAt(0).toUpperCase()+r.slice(1);
  return a+(pr?pr+' ':'')+r;
 });
 t=t.replace(/\s+([,.;:!?])/g,'$1').replace(/\s{2,}/g,' ').replace(/^[\s,;:]+/,'').trim();
 if(t)t=t.charAt(0).toUpperCase()+t.slice(1);
 return pre+t;
}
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
 if(job?.title){
  // Год — из записи «Новая работа: <название>» (bio27/agency55.history); months family27 растут годом (+12) — по ним
  // год выходил на год раньше. Записи нет — без года.
  const title=String(job.title).split(' · ')[0];
  const hit=[...(R.bio27?.history||[]),...(R.agency55?.history||[])].filter(h=>h&&typeof h.text==='string'&&h.text.startsWith('Новая работа: '+title)).sort((a,b)=>(+b.tick||0)-(+a.tick||0))[0];
  let y='';if(hit){const d=date27568(+hit.tick);const yy=/(\d{4})$/.exec(d);if(yy&&+yy[1]<O.year)y=', с '+yy[1]+' года';}
  add('Работа',title+y);
 }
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
 // Общая история (память из карточки) — без того, что уже есть в биографии («2049: Новая работа…»), в третьем лице:
 // «вы» в ней — умерший. Подпись — «С матерью (Имя)», строки без подлежащего; роль без падежа — «Общая история».
 const inBio=new Set(bio.map(([,x])=>x.split('. ')[0]));
 const heirNames=[R.name,R.givenName166].filter(x=>x&&String(x).length>=2).map(String);
 const ins=instr27568(dLabel),memLabel=ins?'С '+ins+' ('+D+')':'Общая история';
 const mem=(R.memories||[]).filter(m=>typeof m==='string'&&m.trim()).map(clean27568)
  .filter(m=>!inBio.has(m.replace(/^\d{4}: /,'').split('. ')[0])).slice(-heir27568.mem)
  .map(m=>third27568(m,{g:O.gender,subj:ins?'':low27568(dLabel||''),names:heirNames})).filter(m=>m.replace(/^\d{4}: /,'').length>2);
 add(memLabel,mem);
 const notes=(R.lifeNotes||[]).filter(m=>typeof m==='string'&&m.trim()).slice(-4).map(clean27568);
 add('Своя жизнь',notes);
 // Записи прежней «Истории», где человек назван, — что было с умершим. Личное имя — только если оно в прежней жизни
 // ни у кого больше не было (ни у людей, ни у прежнего героя), иначе только полное: иначе ловятся тёзки.
 const given=R.givenName166||String(R.name||'').split(' ')[0];
 const twin=given&&(String(O.name||'')===given||(O.people||[]).some(p=>p.id!==R.id&&(p.givenName166||String(p.name||'').split(' ')[0])===given));
 const names=[R.name,twin?'':given].filter(x=>x&&String(x).length>=3).map(x=>String(x));
 const esc=x=>x.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
 const re=names.length?new RegExp('(^|[^А-Яа-яЁёA-Za-z])('+names.map(esc).join('|')+')($|[^А-Яа-яЁёA-Za-z])'):null;
 // Заголовок без имени — с фразой записи, где человек назван.
 const line=e=>{
  const title=clean27568(e.title);if(re.test(title))return title;
  const part=(String(e.text||'').match(/[^.!?]+[.!?]*/g)||[]).find(x=>re.test(x))||'';
  const cut=clean27568(part).slice(0,180);
  return third27568(title+(cut?': '+cut:''),{g:O.gender,subj:low27568(dLabel||''),names:[]});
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
   // Кино: зерно вымышленных премьер (seed) и месяц, с которого премьеры из сюжетов 271 (from271), — прежней жизни;
   // иначе обёртка films269 (stories271.js) сочла бы жизнь сохранением 269–270 и пустила премьеры G… вместо H…
   const fid=x.fav.films,of=O.films269,favOk=fid&&typeof filmById269==='function'&&filmById269(fid);
   if(favOk||of){
    const f=F.films269??={seen:{},recent:[],fav:null,favScore:-1};
    if(of&&of.seed!=null)f.seed=of.seed;else f.seed??=Math.floor(h27568('films|'+(O.saveId||''))*2147483648);
    if(of&&of.from271!=null)f.from271=of.from271;else f.from271??=(typeof FUTURE_FROM269==='number'?FUTURE_FROM269:2028*12);
    if(favOk&&!f.fav){f.fav=fid;f.favScore=heir27568.favScore[0]+Math.round(h27568('fs|'+fid)*heir27568.favScore[1]);}
   }
  }catch(e){console.error(e);}
  // 7. Концерты, на которые люди ходили с умершим (s.concerts292.seen, w — кто был): их любимый артист (personFav292)
  //    учитывает эти концерты. Новая жизнь их не видела — записи с другими людьми лежат в s.heir27568.seen и подмешиваются
  //    к чтению personFav292 (обёртка ниже); «Любимое» героя (heroItems292) их не видит.
  try{
   const seen=O.concerts292?.seen||{},keep={},drop=new Set([R.id,'player',deceasedId]);
   for(const [aid,r] of Object.entries(seen)){const w=(r?.w||[]).filter(id=>!drop.has(id));if(w.length)keep[aid]={b:r.b||0,w,f:r.f,l:r.l,n:r.n||1};}
   if(Object.keys(keep).length)x.seen=keep;
  }catch(e){console.error(e);}
  // 8. Школа: программа языков школы героя считается по «личности» (schoolIdentity73: у героя — saveId), у человека —
  //    по его id. Наследнику остаётся программа человека (тот же второй язык).
  // 10. Потребности в быту (family54 personalNeeds54) — человека.
  try{if(R.needs54&&typeof R.needs54==='object')F.needs54={...R.needs54};}catch(e){}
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
 const born=r.get('Родились');if(born)out.push(dot27568('Родились: '+born));
 if(r.get('Образование'))out.push(dot27568('Образование: '+r.get('Образование')));
 if(r.get('Учились'))out.push(dot27568('Учились: '+r.get('Учились')));
 if(r.get('Школа'))out.push(dot27568('Школа: '+r.get('Школа')));
 if(r.get('Работа'))out.push(dot27568('Работа: '+r.get('Работа')));
 else if(r.get('Занятие'))out.push(dot27568('Занятие: '+r.get('Занятие')));
 if(r.get('Пара'))out.push(dot27568('Пара: '+r.get('Пара')));
 if(r.get('Дети'))out.push(dot27568('Дети: '+r.get('Дети')));
 if(r.get('Желание'))out.push(dot27568(r.get('Желание')));
 if(x?.favText)out.push(dot27568('Любимое: '+low27568(x.favText).replace(/\.$/,'')));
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

// ---------- Любимое людей, ходивших на концерты с умершим ----------
if(typeof personFav292==='function'){
 const pfBase27568=personFav292;
 personFav292=function(p,...rest){
  const past=typeof s!=='undefined'&&s?.heir27568?.seen;
  if(!past)return pfBase27568.call(this,p,...rest);
  // Только на время вызова: чтение видит и прежние концерты; s.concerts292 возвращается как было (отрисовка не пишет).
  const had=Object.prototype.hasOwnProperty.call(s,'concerts292'),c0=s.concerts292,seen={...past};
  for(const [aid,r] of Object.entries(c0?.seen||{})){const q=seen[aid];seen[aid]=q?{...r,b:Math.max(r.b||0,q.b||0),w:[...new Set([...(q.w||[]),...(r.w||[])])]}:r;}
  s.concerts292={...(c0||{}),seen};
  try{return pfBase27568.call(this,p,...rest);}
  finally{if(had)s.concerts292=c0;else delete s.concerts292;}
 };
}
// ---------- Школа: программа языков человека ----------
if(typeof schoolIdentity73==='function'){
 const siBase27568=schoolIdentity73;
 schoolIdentity73=function(person,...rest){
  if(!person&&typeof s!=='undefined'&&s?.heir27568?.rid)return s.heir27568.rid;
  return siBase27568.call(this,person,...rest);
 };
}
// ---------- Судьба героя — своя: ключи хеша героя без его личности ----------
// Зерно жизни общее с прежней жизнью, а некоторые броски героя зависят только от него (причина смерти 275.8 —
// 'death2758:…', вид питомца подростка 291 — 'heroKind|…'): наследник получил бы ту же судьбу, что умерший. У наследника
// (отметка s.heir27568) к таким ключам добавляется id человека; у остальных людей и в старых жизнях — как было.
const heroKeys27568=['death2758:','2752|291|heroKind|'];
if(typeof visualHash49==='function'){
 const vhBase27568=visualHash49;
 visualHash49=function(value,...rest){
  const x=typeof s!=='undefined'&&s?s.heir27568:null;
  if(x&&x.rid&&typeof value==='string'&&heroKeys27568.some(k=>value.startsWith(k)))value=value+'|heir27568:'+x.rid;
  return vhBase27568.call(this,value,...rest);
 };
}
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
