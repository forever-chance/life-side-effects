'use strict';
// Сборка 277.2 «Характер» (проект docs/plans/2772/traits.md, решения владелицы — раздел 8; просьбы 76, 77).
// Подключается после thoughts2771.js, lifestyle282.js и fixes27536.js, последним перед prefs2772.js и bootstrap61.js:
// оборачивает поверх всех прежних обёрток. Окна сцен открывает звено traits2772-win.js (до gate277b.js), таблицы и
// тексты — traits2772-data.js, классы окон и записей — director277-data.js.
//
// 1. Черты (p.character43.ids, 46 из character-catalog43 + «Любит животных» новым людям) меняют числа героя: одна
//    функция trait2772(p,key) по таблице traitFx2772 (итог ×0,5…×1,5 и ±3); подсказки на кнопках считаются из неё же.
// 2. Сцены от черт близких — свои виды окон с personId через шлюз 277b (класс — строкой в director277-data.js), не
//    раньше полугода после первой загрузки сборки, у героя не больше 4 в год, на одного человека — раз в полгода.
// 3. Мысли от черт — источники 277.1 (candidateList2771), тексты — traits2772-data.js.
// 4. Новые пары противоположностей и новая черта — только при выдаче черт новым людям: у тех, кто уже есть, черты
//    хранятся и не меняются.
// 5. Ценности (поле без шкалы, у людей первая — их желание personalWants), открытие черт со временем, pairFit2772
//    (только напряжение), заготовки норм страны (normPull2772, norm2772 — никто не зовёт, кроме теста).
// 6. «Помощь» → «Настройки» → «Характер: влияет / только подписи» (s.traits2772.on, по умолчанию «влияет»; переходит
//    при продолжении жизни). При старте новой жизни — необязательный выбор черт героя.
// Случайные числа игры модуль не тратит: шансы и выбор — h2752 (зерно жизни + вид + месяц + id).

const traitsBase2772={start,intro,finishTask,nextYear,rollYear,autonomousMonth,travelEndMonth52,localChoice99,openDecision24,
 careerChance18,monthWeek276,taskPace276,compatibleTraits43,
 autoHabit2771:typeof autoHabit2771==='function'?autoHabit2771:null,hard2771:typeof hard2771==='function'?hard2771:null,
 candidateList2771:typeof candidateList2771==='function'?candidateList2771:null,acts2771:typeof acts2771==='function'?acts2771:null,
 still2771:typeof still2771==='function'?still2771:null,
 characterLabels43,characterHTML43,profile05,decisionItems24,decisionRecord24,decisionActive24,openDecision24b:null,
 bookTravel52,planMeeting53,socialRespond49,
 incidentMonth56:typeof incidentMonth56==='function'?incidentMonth56:null,createIncident56:typeof createIncident56==='function'?createIncident56:null,
 elderHelpers58:typeof elderHelpers58==='function'?elderHelpers58:null,
 transformLife274:typeof transformLife274==='function'?transformLife274:null,
 personBuild2731:typeof personBuild2731==='function'?personBuild2731:null,
 settings277:typeof settings277==='function'?settings277:null};

// ---------- Общее ----------
function tick2772(){return s?.clock?.ticks??0;}
function h2772(key){return typeof h2752==='function'?h2752('2772|'+key):.5;}
function pickH2772(list,key){return list?.length?list[Math.floor(h2772(key)*list.length)%list.length]:undefined;}
function she2772(){return s?.gender==='f';}
function lc2772(x){return String(x||'').charAt(0).toLowerCase()+String(x||'').slice(1);}
// Шаблон: [он|она] — герой, <он|она> — человек; {N} имя, {R} роль («Мама»), {R2} роль строчной, {X}, {Y}.
function fill2772(text,o={}){
 const p=o.p||null,fem=p?p.gender==='f':false;
 return String(text)
  .replace(/\[([^|\]]*)\|([^\]]*)\]/g,(_,m,f)=>she2772()?f:m)
  .replace(/<([^|>]*)\|([^>]*)>/g,(_,m,f)=>fem?f:m)
  .replace(/\{N\}/g,p?(typeof given27536==='function'?given27536(p):p.name)||p.name||'':'') /* 275.44: личное имя, как в мыслях 275.36 («Никита ждёт на кухне») */.replace(/\{R2\}/g,lc2772(o.R)).replace(/\{R\}/g,o.R??'')
  .replace(/\{X\}/g,o.X??'').replace(/\{Y\}/g,o.Y??'');
}
function txt2772(kind,field,o){return fill2772(sceneText2772[kind]?.[field]??'',o);}
function clampN2772(v,a,b){return Math.max(a,Math.min(b,v));}

// Состояние. Старое сохранение и новая жизнь: черты всех, кто уже есть, считаются показанными (открыты), питомцы — уже
// замеченными (бонус «завели любимое животное» им не начисляется).
function traits2772(){
 if(!s)return null;
 if(!s.traits2772||typeof s.traits2772!=='object'){
  const t=tick2772();
  for(const p of s.people||[])if(p&&p.traitsOpen2772==null)p.traitsOpen2772=1;
  for(const pet of s.pets||[])if(pet&&pet.seen2772==null)pet.seen2772=1;
  s.traits2772={v:1,on:true,since:t,scenes:[],last:{},kinds:{},jealous:[],refused:{},out:t,loans:[],nLoan:0,
   alive:null,bg:{},city:null,st:{scenes:0,thoughts:0}};
  if(window.__traits2772Force==='off')s.traits2772.on=false;
 }
 const st=s.traits2772;
 st.scenes??=[];st.last??={};st.kinds??={};st.jealous??=[];st.refused??={};st.loans??=[];st.bg??={};st.st??={scenes:0,thoughts:0};
 return st;
}
// Только чтение (его зовут и экраны): состояние не заводит — до первой загрузки сборки характер «влияет».
function traitsOn2772(){return !!s&&!s.dead&&s.traits2772?.on!==false;}
function traitIds2772(p){
 if(!p||!s||!traitsOn2772())return [];
 if(!p.character43&&typeof characterData43==='function')characterData43(p);
 return p.character43?.ids||[];
}
function has2772(p,id){return traitIds2772(p).includes(id);}
// Одна функция для чисел: множитель (mul, по умолчанию 1) или прибавка (add, по умолчанию 0) по чертам человека.
function trait2772(p,key){
 const k=traitKeys2772[key];if(!k)return 0;
 const mul=k.type==='mul';let v=mul?1:0;
 for(const id of traitIds2772(p)){const x=traitFx2772[id]?.[key];if(x==null)continue;v=mul?v*x:v+x;}
 const lim=k.lim||(mul?[.5,1.5]:[-3,3]);
 return clampN2772(v,lim[0],lim[1]);
}
// Причина для подсказки: первая черта, которая двигает это число.
function traitWhyOf2772(p,key,alt){
 for(const id of traitIds2772(p)){if(traitFx2772[id]?.[key]==null)continue;const w=traitWhy2772[alt?id+alt:id]||traitWhy2772[id];if(w)return w;}
 return '';
}
// Итог по чертам от фактического прироста: база дала (с обрезкой 0…100) nominal; черта хочет want. Всё, что база
// сделала сверх номинала (другие обёртки), остаётся; итог не ниже того, с чего начали, если want ≥ 0.
function settle2772(m0,f0,want,nominal,wantF,nominalF){
 if(Number.isFinite(m0)&&want!==nominal){const other=s.mood-clamp(m0+nominal);s.mood=clamp(m0+want+other);}
 if(s.clock&&Number.isFinite(f0)&&Number.isFinite(wantF)&&wantF!==nominalF){const other=s.clock.fatigue-clamp(f0+nominalF);s.clock.fatigue=clamp(f0+wantF+other);}
}
function sign2772(n){return n>0?'+'+n:n<0?'−'+Math.abs(n):'0';}
function addMood2772(d){if(d)s.mood=clamp(s.mood+d);}
function addFatigue2772(d){if(d&&s.clock)s.clock.fatigue=clamp((s.clock.fatigue||0)+d);}
// Напряжение от ссоры в сценах: конфликтный герой ×1,25, дипломатичный ×0,75 (только рост напряжения).
function quarrel2772(p,delta){
 const d={...delta};
 if(d.strain>0)d.strain=Math.round(d.strain*trait2772(s,'strain.quarrel'));
 rel(p,d);
}

// ---------- Каталог: новая черта и пары — только новым людям ----------
for(const r of traitNew2772)if(!characterCatalog43.some(x=>x.id===r.id))characterCatalog43.push(r);
compatibleTraits43=function(ids,id){
 return traitsBase2772.compatibleTraits43(ids,id)&&!opposedNew2772.some(pair=>pair.includes(id)&&pair.some(o=>o!==id&&ids.includes(o)));
};
function compatibleAll2772(ids,id){return compatibleTraits43(ids,id);}

// ---------- Открытие черт со временем (как вкусы 275.22) ----------
// Родня и партнёр — сразу; новый знакомый — одна черта, остальные с близостью 40 или после трёх встреч. В старых
// сохранениях все уже показанные черты открыты (traits2772 ставит traitsOpen2772 при первой загрузке).
// Только чтение: отметку «открыто навсегда» ставит месяц (openMonth2772), отрисовка сохранение не меняет. Пока
// сборка не загружалась (s.traits2772 нет) — всё открыто, как было.
function traitsOpenNow2772(p){
 const kin=typeof kin27==='function'&&kin27(p);
 return !!(kin||['Партнер','Бывший партнер'].includes(p.role)||p.married||(p.bond||0)>=40||(p.meet2772||0)>=3);
}
function traitsOpen2772(p){
 const ids=p?.character43?.ids||[];
 if(!p||p===s||p.id==='player'||p.traitsOpen2772===1||!s?.traits2772||traitsOpenNow2772(p))return ids;
 return ids.slice(0,1);
}
function openMonth2772(){for(const p of s.people||[])if(p&&p.traitsOpen2772!==1&&traitsOpenNow2772(p))p.traitsOpen2772=1;}
characterLabels43=function(p,...a){
 const all=traitsBase2772.characterLabels43(p,...a);
 if(!s||!p||p===s||p.traitsOpen2772===1)return all;
 const ids=p.character43?.ids||[],open=new Set(traitsOpen2772(p));
 if(open.size>=ids.length)return all;
 return all.filter((_,i)=>open.has(ids[i]));
};
characterHTML43=function(p,...a){
 let html=traitsBase2772.characterHTML43(p,...a);
 try{
  const ids=p?.character43?.ids||[],n=ids.length-traitsOpen2772(p).length;
  if(p&&p!==s&&n>0)html=html.replace('</div><blockquote>','<span class="trait-more2772" title="'+esc(traitHidden2772)+'">…</span></div><blockquote>');
 }catch(e){}
 return html;
};

// ---------- Ценности (6.2): без шкалы, 1–2; у людей первая — желание ----------
function values2772(p){
 if(!p||!s)return [];
 if(p===s){
  if(Array.isArray(s.values2772))return s.values2772;
  const seed=s.visualSeed33||'x',keys=Object.keys(valueNames2772),w={};
  for(const k of keys)w[k]=1;
  for(const id of s.character43?.ids||[])if(traitValue2772[id])w[traitValue2772[id]]+=1;
  const first=wpick2772(keys.map(k=>[k,w[k]]),'val1|'+seed),rest=keys.filter(k=>k!==first);
  return h2772('val2n|'+seed)<.55?[first,wpick2772(rest.map(k=>[k,w[k]]),'val2|'+seed)]:[first];
 }
 const out=[];
 if(wantValue2772[p.want])out.push(wantValue2772[p.want]);
 // Вторая ценность — по зерну (чтение, без записи); хранится, только если её задали (p.values2772).
 let more=p.values2772;
 if(!Array.isArray(more)){const keys=Object.keys(valueNames2772).filter(k=>!out.includes(k));more=h2772('pval|'+p.id)<.5?[pickH2772(keys,'pv|'+p.id)]:[];}
 for(const v of more)if(!out.includes(v)&&valueNames2772[v])out.push(v);
 return out.slice(0,2);
}
function wpick2772(list,key){let sum=0;for(const x of list)sum+=x[1];let r=h2772(key)*sum;for(const x of list){r-=x[1];if(r<0)return x[0];}return list.at(-1)?.[0];}
function valuesText2772(p){return values2772(p).map(v=>valueNames2772[v]).join(', ');}

// Совместимость пары (6.2, п. 4): только напряжение — общая ценность −1 в квартал, противоположные черты +1 в квартал.
// compatible() не трогается: он про ориентацию.
function pairFit2772(a,b){
 if(!a||!b)return {strain:0,same:[],opposed:[]};
 const va=values2772(a),vb=values2772(b),same=va.filter(v=>vb.includes(v));
 const ia=traitIds2772(a),ib=traitIds2772(b),pairs=[...opposedTraits43,...opposedNew2772];
 const opposed=pairs.filter(([x,y])=>ia.includes(x)&&ib.includes(y)||ia.includes(y)&&ib.includes(x));
 return {strain:(opposed.length?1:0)-(same.length?1:0),same,opposed};
}

// ---------- Нормы страны (6.3): заготовки, позже — таблица «год → значение» ----------
function norm2772(cc,axis,year){return 0;}
function normPull2772(p,axis){
 if(!p||!normAxes2772.includes(axis))return 0;
 let v=0;
 for(const id of p.character43?.ids||[])v+=normTraitPull2772[id]||0;
 for(const val of values2772(p))v+=normValuePull2772[val]?.[axis]||0;
 return clampN2772(Math.round(v*100)/100,-1,1);
}
function normDriftOf2772(p){let m=1;for(const id of p?.character43?.ids||[])m*=normDrift2772[id]||1;return m;}

// ---------- Поездка ----------
// Отдых и настроение от поездки — одна функция для итога и записи. Командировка: усталость сверху.
function tripRecovery2772(t,base){
 if(t.stayHome86)return {rec:base,why:''}; // «Отпуск дома» — не поездка
 if(t.business54)return {rec:base-trait2772(s,'trip.business'),why:trait2772(s,'trip.business')?traitWhyOf2772(s,'trip.business'):''};
 const c=travelComfort52[t.comfort]||travelComfort52.standard,r0=c.recovery;
 let r=r0+(t.comfort==='simple'?trait2772(s,'trip.simple'):0);
 r*=trait2772(s,'trip.rest');if(t.comfort==='comfortable')r*=trait2772(s,'trip.restComfort');
 const ratio=r/r0,road=trait2772(s,'trip.road');
 const rec=Math.round(base*ratio)-road;
 const why=traitWhyOf2772(s,'trip.road')||traitWhyOf2772(s,'trip.rest')||(t.comfort==='simple'?traitWhyOf2772(s,'trip.simple'):'')||(t.comfort==='comfortable'?traitWhyOf2772(s,'trip.restComfort'):'');
 return {rec,why};
}
function newCountry2772(t){
 if(!t||t.country===s.birthCountry||t.country===t.home)return false;
 return !travel52().trips.some(x=>x!==t&&x.status==='completed'&&x.country===t.country);
}
travelEndMonth52=function(...args){
 const x=travel52(),t=x.lastEnd<tick2772()?x.trips.find(q=>q.status==='away'&&q.departed===tick2772()):null;
 const m0=s.mood,f0=s.clock?.fatigue??0,n0=s.log?.[0];
 const out=traitsBase2772.travelEndMonth52.apply(this,args);
 try{if(t&&t.status==='completed')tripEnd2772(t,m0,n0,f0);}catch(e){window.__err2772=String(e&&e.stack||e);console.error(e);}
 return out;
};
function tripEnd2772(t,m0,n0,f0){
 const st=traits2772(),tk=tick2772();
 if(t.stayHome86)return; // «Отпуск дома» (travel86) — не поездка: ни дороги домоседа, ни «Наконец-то дома», ни ревности
 st.out=tk;
 if(!traitsOn2772())return;
 const R0=t.recovery,{rec,why}=tripRecovery2772(t,R0);
 // Усталость — от той, что была до возвращения (база уже вычла R0 с обрезкой у нуля: при усталости 2 домосед без
 // этого получал +6, а трудоголик не отдыхал вовсе).
 if(rec!==R0){if(s.clock)s.clock.fatigue=clamp((f0??s.clock.fatigue)-rec);t.recovery=rec;t.rec2772={base:R0,why};}
 // Настроение: прибавка поездки × черты (домосед ×0,6, невозмутимый ×0,8) + сверху (авантюрный +2, новая страна у
 // любознательного +2, тёплая страна зимой у любителя жары — prefs2772.js). Не больше ±4 от прежнего.
 let dm=0;
 if(!t.business54){
  const got=s.mood-m0,mood=Math.round(got*trait2772(s,'trip.mood'))+trait2772(s,'trip.moodAdd')
   +(has2772(s,'trait-30')&&newCountry2772(t)?2:0)+(typeof tripClimate2772==='function'?tripClimate2772(t):0);
  dm=clampN2772(mood-got,-4,4);
  addMood2772(dm);
 }
 if(rec!==R0&&s.log?.[0]&&s.log[0]!==n0){
  const e=s.log[0],old='Усталость снизилась на '+R0+'.';
  if(typeof e.text==='string'&&e.text.includes(old)){
   const L=traitLines2772,now=rec>0?fill2772(L.tripLess,{X:rec}):rec<0?fill2772(L.tripMore,{X:-rec}):L.tripSame;
   e.text=e.text.replace(old,now+(why?' — '+why:'')+'.');
  }
 }
 // Домосед после поездки — зарисовка (решение 2), не чаще раза в год.
 if(!t.business54&&has2772(s,'trait-45')&&t.days>=3&&tk-(st.kinds.homeAgain??-99)>=12){
  st.kinds.homeAgain=tk;
  log(txt2772('homeAgain','title'),txt2772('homeAgain','text'),'Характер');
 }
 jealousTripTry2772(t);
}

// ---------- Праздник в районе ----------
// Подсказки и итог — из одной функции (правило 273).
function localDelta2772(choice,q){
 if(choice==='rest')return {fatigue:-4+trait2772(s,'local.rest'),mood:0,base:{fatigue:-4,mood:0}};
 if(!['free','paid','family'].includes(choice))return {fatigue:0,mood:0,base:{fatigue:0,mood:0}};
 const bm=choice==='paid'?5:3,bf=q?.holiday130?2:0;
 const extra=clampN2772(trait2772(s,'local.attend')+(choice==='paid'?trait2772(s,'local.paid'):0),-3,3);
 return {mood:Math.max(0,bm+extra),fatigue:bf+trait2772(s,'local.tired'),base:{mood:bm,fatigue:bf}};
}
localChoice99=function(id,choice,...args){
 const q=s?.localEvent99,m0=s?.mood,f0=s?.clock?.fatigue;
 const out=traitsBase2772.localChoice99.call(this,id,choice,...args);
 try{
  if(out&&q&&!q.neighborhood104&&traitsOn2772()){
   const d=localDelta2772(choice,q);
   // От фактического прироста базы (у настроения 98–100 прибавка обрезана): прочее, что сделала база, сохраняется.
   settle2772(m0,f0,d.mood,d.base.mood,d.fatigue,d.base.fatigue);
   if(choice==='family'||choice==='free'||choice==='paid')traits2772().out=tick2772();
   if(choice==='family'&&trait2772(s,'meet.bond')&&living(q.family178))living(q.family178).bond=clamp((living(q.family178).bond||0)+trait2772(s,'meet.bond'));
   save();
  }
 }catch(e){console.error(e);}
 return out;
};
function localHint2772(hint,choice,q){
 const d=localDelta2772(choice,q);
 if(d.mood===d.base.mood&&d.fatigue===d.base.fatigue)return hint;
 const why=choice==='rest'?traitWhyOf2772(s,'local.rest',choice==='rest'&&has2772(s,'trait-12')&&!has2772(s,'trait-45')?'rest':''):
  traitWhyOf2772(s,'local.attend')||traitWhyOf2772(s,'local.paid')||traitWhyOf2772(s,'local.tired');
 if(choice==='rest')return 'Усталость '+sign2772(d.fatigue)+(why?' · '+why:'');
 const parts=['Настроение '+sign2772(d.mood)];
 const rest=String(hint||'').split(' · ').filter(x=>!/^Настроение/.test(x)&&!/^усталость/.test(x));
 parts.push(...rest);
 if(d.fatigue)parts.push('усталость '+sign2772(d.fatigue));
 if(why)parts.push(why);
 return parts.join(' · ');
}
openDecision24=function(kind,id,...args){
 const q=s?.localEvent99;
 if(kind!=='local99'||!q||q.neighborhood104||!traitsOn2772())return traitsBase2772.openDecision24.call(this,kind,id,...args);
 const sh=show;
 show=function(title,text,opts,...rest){
  show=sh;
  if(Array.isArray(opts))opts=opts.map(o=>{
   const L=String(o?.label||'');
   const choice=L==='Заглянуть ненадолго'?'free':/^Провести праздник вместе · /.test(L)?'family':/^Зайти и взять угощение · /.test(L)?'paid':L==='Отдохнуть дома'?'rest':null;
   return choice?{...o,hint:localHint2772(o.hint,choice,q)}:o;
  });
  return sh.call(this,title,text,opts,...rest);
 };
 try{return traitsBase2772.openDecision24.call(this,kind,id,...args);}finally{show=sh;}
};

// ---------- Встречи, компании, отдых (дела из расписания) ----------
const homeMeet2772=new Set(['home','benefits','cook','board']);
finishTask=function(t,...args){
 // Состояние читаем только у своих видов: обёртка снаружи шлюза, его «итог вашего плана» начинается внутри базы.
 const st0=t&&(t.kind==='meeting53'||t.kind==='socialVisit49')?t.state:undefined,m0=s?.mood,f0=s?.clock?.fatigue;
 const out=traitsBase2772.finishTask.call(this,t,...args);
 try{if(s&&t&&!s.dead)taskTraits2772(t,st0,m0,f0);}catch(e){window.__err2772=String(e&&e.stack||e);console.error(e);}
 return out;
};
function taskTraits2772(t,st0,m0,f0){
 const st=traits2772(),tk=tick2772(),on=traitsOn2772();
 const done=st0!=='completed'&&t.state==='completed';
 if(t.kind==='rest'&&on){
  const m=trait2772(s,'rest.task');
  if(m!==1)addFatigue2772(-Math.round(25*(m-1)));
  return;
 }
 if(t.kind==='meeting53'&&done){
  const p=living(t.person53),kind=t.meeting53;
  if(p)p.meet2772=(p.meet2772||0)+1;
  if(!homeMeet2772.has(kind))st.out=tk;
  if(kind==='restaurant')st.kinds.restaurant=tk;
  if(!on)return;
  let extra=trait2772(s,'meet.mood')+(homeMeet2772.has(kind)?trait2772(s,'meet.home'):trait2772(s,'meet.out'))
   +(kind==='restaurant'?trait2772(s,'meet.paid'):0)+(kind==='exhibition'?trait2772(s,'meet.art'):0);
  const base=3,mood=Math.max(0,Math.round((base+clampN2772(extra,-3,3))*trait2772(s,'people.mood')));
  settle2772(m0,null,base+clampN2772(mood-base,-3,3),base);
  if(p&&trait2772(s,'meet.bond'))p.bond=clamp((p.bond||0)+trait2772(s,'meet.bond'));
  if(p&&!kinOrPartner2772(p))jealousTry2772('meet:'+t.id,[p]);
  return;
 }
 if(t.kind==='socialVisit49'&&done&&typeof social49==='function'){
  const q=social49().invitations.find(x=>x.id===t.socialInvite49);
  const met=(q?.attended||[]).map(id=>living(id)).filter(Boolean);
  for(const p of met)p.meet2772=(p.meet2772||0)+1;
  const call=q?.kind==='call';
  if(!call)st.out=tk;
  if(!on)return;
  const base=2,extra=call?0:trait2772(s,'social.mood');
  const mood=Math.max(0,Math.round((base+clampN2772(extra,-3,3))*trait2772(s,'people.mood')));
  settle2772(m0,null,base+clampN2772(mood-base,-3,3),base);
  if(!call)addFatigue2772(trait2772(s,'social.tired'));
  if(!call)jealousTry2772('social:'+t.id,met);
 }
}
function kinOrPartner2772(p){return (typeof kin27==='function'&&kin27(p))||['Партнер','Бывший партнер'].includes(p?.role);}

// ---------- Настроение «тянется к 60» (раз в год, game.js nextYear) ----------
// Ход времени зовёт прежний nextYear из clock.js напрямую (timeBase.nextYear) — поправка в обёртке rollYear; кнопка
// «Следующий год →» старого экрана зовёт nextYear — там та же поправка (не дважды).
let year2772=0;
function moodTarget2772(age0,m0){
 if(!s||s.dead||s.age===age0||!traitsOn2772())return;
 const T=60+trait2772(s,'mood.target');
 if(T!==60){const b=m0>60?-2:1,w=m0>T?-2:1;if(w!==b)addMood2772(w-b);}
}
nextYear=function(...args){
 const age0=s?.age,m0=s?.mood;
 const out=traitsBase2772.nextYear.apply(this,args);
 try{if(!year2772)moodTarget2772(age0,m0);}catch(e){console.error(e);}
 return out;
};
rollYear=function(...args){
 const age0=s?.age,m0=s?.mood;
 year2772++;
 let out;
 try{out=traitsBase2772.rollYear.apply(this,args);}finally{year2772--;}
 try{moodTarget2772(age0,m0);}catch(e){console.error(e);}
 return out;
};

// ---------- Неделя 276: переработка и свободная неделя ----------
monthWeek276=function(...args){
 const r=traitsBase2772.monthWeek276.apply(this,args);
 try{
  if(r&&traitsOn2772()){
   const m=s.time276?.month,paid=m?.paid||0,over=paid>45?Math.min(2,.05*(paid-45)):0;
   const mo=trait2772(s,'work.over'),wf=trait2772(s,'week.free');
   let f=r.fatigue;
   if(over&&mo!==1)f-=over*(1-mo);
   if(wf&&m&&!m.short&&Math.abs(r.fatigue-over+3)<1e-6)f+=wf;
   // F1 — усталость после прироста месяца: по ней strainMonth276 держит границу и долю перегрузки — та же, что спишет месяц.
   if(f!==r.fatigue){r.fatigue=f;if(m){m.fatigue=+f.toFixed(2);m.F1=clamp((s.clock.fatigue||0)+f);m.traits2772=1;}}
  }
 }catch(e){console.error(e);}
 return r;
};
// Учёба и своя работа: темп по чертам (любознательный ×1,1, перфекционист и ленивый ×0,9).
const studyKinds2772=new Set(['pathLanguage','pathSkill','course195','careerTraining18','learn','pathResearch']);
const makeKinds2772=new Set(['creativeWork47','profilePractice46','showcase198']);
taskPace276=function(t,...args){
 const v=traitsBase2772.taskPace276.call(this,t,...args);
 try{
  if(v>0&&t&&traitsOn2772()){
   if(studyKinds2772.has(t.kind))return v*trait2772(s,'study.pace');
   if(makeKinds2772.has(t.kind))return v*trait2772(s,'make.pace');
  }
 }catch(e){}
 return v;
};

// ---------- Работа: шансы разговора ----------
careerChance18=function(kind,v,...args){
 const e=traitsBase2772.careerChance18.call(this,kind,v,...args);
 try{
  const key='career.'+kind;
  if(e&&!e.why?.length&&traitKeys2772[key]&&traitsOn2772()){
   const add=trait2772(s,key);
   if(add){e.probability=clampN2772((e.probability||0)+add,0,.95);e.factors=[e.factors,'характер '+(add>0?'+':'−')+Math.round(Math.abs(add)*100)+' п. п.'].filter(Boolean).join(' · ');}
  }
 }catch(err){}
 return e;
};

// ---------- 277.1: привычка сама и тяжёлый период ----------
if(traitsBase2772.autoHabit2771){
autoHabit2771=function(why,...args){
 const m=traitsOn2772()?trait2772(s,'habit.auto'):1;
 if(m===1)return traitsBase2772.autoHabit2771.call(this,why,...args);
 const A=thought277.auto,b=A.base;
 A.base=b*m;
 try{return traitsBase2772.autoHabit2771.call(this,why,...args);}finally{A.base=b;}
};
}
if(traitsBase2772.hard2771){
hard2771=function(...args){
 let why=traitsBase2772.hard2771.apply(this,args);
 try{
  if(!traitsOn2772()||!Array.isArray(why))return why;
  const drop=trait2772(s,'hard.drop');
  if(drop<0&&!why.includes('mood')){
   const moods=s.thoughts2771?.moods||[];
   if(s.mood<40&&moods.length&&Math.max(...moods)-s.mood>=25+drop)why=[...why,'mood'];
  }
  if(trait2772(s,'hard.min')>0&&why.length<2)return [];
 }catch(e){}
 return why;
};
}

// ---------- Происшествия ----------
let inIncident2772=0;
if(traitsBase2772.incidentMonth56){
 incidentMonth56=function(...args){
  const z=typeof incidents56==='function'?incidents56():null,n0=z?.events?.length??0,last0=z?.lastMonth;
  inIncident2772++;
  let out;
  try{out=traitsBase2772.incidentMonth56.apply(this,args);}finally{inIncident2772--;}
  try{
   // Авантюрный: происшествия ×1,3 — добавка по зерну, когда обычный бросок не выпал.
   const m=traitsOn2772()?trait2772(s,'incident'):1;
   if(z&&m>1&&last0!==tick2772()&&z.lastMonth===tick2772()&&(z.events?.length??0)===n0&&tick2772()-z.lastEvent>=6&&!z.events.some(q=>q.status==='offered')
    &&h2772('inc+|'+tick2772())<.015*(m-1)){
    /* 275.44: лишнее происшествие — на своём генераторе (calm282): случайные числа игры не тратятся */
    /* 275.44 (по проверке): генератор calm282 зависит только от тика — без поправки лишнее происшествие на одном тике
       было бы одинаковым у всех жизней; сдвиг потока по зерну жизни (h2772), случайные числа игры по-прежнему не тратятся. */
    const q=typeof calm282==='function'?calm282(()=>{for(let i=Math.floor(h2772('incx|'+tick2772())*64);i>0;i--)Math.random();return traitsBase2772.createIncident56();}):traitsBase2772.createIncident56();
    if(q&&!$('#modal').open&&!s.pending.length)incidentMenu56(q.id);
   }
  }catch(e){console.error(e);}
  return out;
 };
}
/* 275.44: происшествие, которого у осторожного не случилось, тратит те же случайные числа, что и случившееся (pick вида
   и 18 бросков q.rolls, если до них дошло бы — те же проверки, что в начале createIncident56): поток игры как без черты. */
function skipDraws2772(args){
 try{
  const z=incidents56(),pool=incidentPool56();let kind=args?.[0]??null;
  if(kind==null)kind=pick(pool);
  if(!pool.includes(kind)||z.events.some(q=>q.status==='offered')||kind==='petEscape'&&z.missing.some(m=>['searching','found'].includes(m.status))||s.clock.ticks-z.lastEvent<6)return;
  for(let i=0;i<18;i++)Math.random();
 }catch(e){}
}
if(traitsBase2772.createIncident56){
 createIncident56=function(...args){
  // Осторожный ×0,7, подозрительный ×0,6: часть происшествий месяца не случается.
  if(inIncident2772&&traitsOn2772()){const m=trait2772(s,'incident');if(m<1&&h2772('inc-|'+tick2772())>=m){skipDraws2772(args);return null;}}
  return traitsBase2772.createIncident56.apply(this,args);
 };
}

// ---------- Фон месяца ----------
// Не больше ±1 настроения в месяц на всё вместе (трудоголик без работы — −2, всего не больше −10, как в таблице).
function bgMonth2772(){
 const st=traits2772(),t=tick2772(),B=traitBg2772,bg=st.bg;
 if(bg.t===t)return;bg.t=t;
 if(!Array.isArray(s.values2772))s.values2772=values2772(s);
 openMonth2772();
 // Переезд в другой город — сентиментальному −2 разом (событие, не фон).
 const city=(typeof residenceCity==='function'?residenceCity():'')+'|'+s.country;
 const moved=st.city!=null&&st.city!==city;st.city=city;
 // Нормы страны (6.3): «откуда нормы» — заводится при первом переезде в другую страну, не при загрузке.
 if(st.cc!=null&&st.cc!==s.country&&!s.norms2772)s.norms2772={cc:st.cc,since:t,drift:{}};
 st.cc=s.country;
 // Ступень на работе: с какого месяца не меняется.
 const jk=s.job?(s.job.title||'')+'|'+(s.job.rank27524||''):null;
 if(st.rank?.k!==jk)st.rank={k:jk,t};
 // Смерть близкого: невозмутимый −8 вместо −12, чувствительный −15 (одна поправка на человека).
 const alive=new Set((s.people||[]).filter(p=>p?.alive).map(p=>p.id));
 if(Array.isArray(st.alive)&&traitsOn2772()){
  const m=trait2772(s,'death.mood');
  for(const id of st.alive){
   if(alive.has(id))continue;
   const p=s.people.find(x=>x.id===id);
   if(!p||p.alive||p.grief2772)continue;
   p.grief2772=1;
   if(m!==1&&!(typeof deathQuiet277==='function'&&deathQuiet277(p))&&(typeof close2771!=='function'||close2771(p)||(p.bond||0)>=45))addMood2772(-Math.round(12*(m-1)));
  }
 }
 st.alive=[...alive];
 if(!traitsOn2772()||s.age<14)return;
 if(moved&&has2772(s,'trait-28'))addMood2772(B.move.mood);
 // Верный: давние друзья без касаний теряют близость (social17: −2 в год после трёх лет) вдвое медленнее — та же
 // проверка, что у social17, в тот же месяц; возвращается доля (1 − множитель).
 if(t%12===0){const f=trait2772(s,'friend.fade');if(f<1)for(const p of s.people||[])if(p?.alive&&p.social17?.inactive&&t-(p.social17.last??t)>36)p.bond=clamp((p.bond||0)+Math.round(2*(1-f)));}
 const co=typeof company18==='function'?company18():null,perf=trait2772(s,'work.perf');
 if(co&&perf&&Number.isFinite(co.performance))co.performance=clamp(co.performance+perf);
 let d=0;
 const has=id=>has2772(s,id),T=s.thoughts2771;
 if(has(B.stuck.trait)&&s.job&&st.rank&&t-st.rank.t>=B.stuck.years*12&&t%B.stuck.every===0)d+=B.stuck.mood;
 if(has(B.bored.trait)&&s.age>=20&&typeof travel52==='function'){const last=Math.max(/* 275.75: конец настоящей поездки, а не lastEnd, который ставит каждый месяц */typeof tripEnd2771==='function'?tripEnd2771():(travel52().lastEnd??-1),st.since);if(t-last>=B.bored.months&&t%B.bored.every===0)d+=B.bored.mood;}
 if(has(B.lonely.trait)&&s.age>=16&&t-Math.max(st.out??t,st.since)>=B.lonely.months)d+=B.lonely.mood;
 if(has(B.parents.trait)&&s.age>B.parents.age&&s.housing?.mode==='parents')d+=B.parents.mood;
 if(has(B.waiting.trait)&&waiting2772())d+=B.waiting.mood;
 if(has(B.business.trait)&&typeof ownedEnterprises168==='function'&&ownedEnterprises168().length&&t%B.business.every===0)d+=B.business.mood;
 let care=0;try{care=typeof elderSelfHours58==='function'?elderSelfHours58():0;}catch(e){care=0;}
 if(care>0&&has(B.careSelf.trait)){d+=B.careSelf.mood;addFatigue2772(B.careSelf.fatigue);}
 if(care>0&&has(B.careEgo.trait))d+=B.careEgo.mood;
 if(has(B.novelty.trait)){
  const ms=(s.clubs19?.memberships||[]).filter(m=>m.status==='active'&&Number.isFinite(m.joined));
  if(ms.some(m=>t-m.joined<B.novelty.fresh))d+=1;else if(ms.some(m=>t-m.joined>=B.novelty.stale))d-=1;
 }
 if(typeof petHome2772==='function')d+=petHome2772();
 if(typeof climateMonth2772==='function')d+=climateMonth2772();
 d=clampN2772(d,-1,1);
 // Фон черт окрашивает настроение, но не топит его: ниже traitBg2772.floor (35) минус фона нет (одиночество, скука,
 // ожидание, надоевший клуб годами не опускают настроение до нуля). Трудоголик без работы — свой предел (−10).
 if(d<0&&s.mood<=(B.floor??35))d=0;
 // Трудоголик без работы.
 if(has(B.jobless.trait)&&T?.jobless!=null&&t-T.jobless>=B.jobless.from){
  if(st.joblessFrom!==T.jobless){st.joblessFrom=T.jobless;st.joblessSum=0;}
  if((st.joblessSum||0)<B.jobless.max){d+=B.jobless.mood;st.joblessSum=(st.joblessSum||0)-B.jobless.mood;}
 }
 addMood2772(d);
 // Домосед: месяц без поездок и выходов — усталость ещё −1.
 if(has(B.homebody.trait)&&st.out<t-0&&!(typeof travelActive52==='function'&&travelActive52()?.status==='away'))addFatigue2772(B.homebody.fatigue);
 // Дипломатичный: напряжение в паре выше 20 уходит быстрее.
 const P=currentPartner();
 if(P&&has(B.calmPair.trait)&&(P.inner?.strain||0)>B.calmPair.over)rel(P,{strain:B.calmPair.strain});
 // Совместимость пары: раз в квартал (с месяца знакомства по зерну).
 if(P&&t%3===Math.floor(h2772('fit|'+P.id)*3)%3){const f=pairFit2772(s,P);if(f.strain)rel(P,{strain:f.strain});}
 // Тревожная мама, с которой договорились созваниваться: созвон по воскресеньям — это контакт.
 for(const p of s.people||[])if(p?.alive&&p.calls2772)p.contactTick05=t;
 // Злопамятный герой: обида на человека (напряжение от 10) — с какого месяца.
 if(has('trait-24'))for(const p of s.people||[]){if(!p?.alive||!p.inner)continue;if((p.inner.strain||0)>=10)p.grudge2772??=t;else delete p.grudge2772;}
}
function waiting2772(){
 const kinds=new Set(['pathJob','pathInterview','pathAdmission','pathPermit','pathLicense','naturalize45']);
 return (s.clock?.tasks||[]).some(q=>kinds.has(q.kind)&&!['completed','cancelled'].includes(q.state))||!!(s.illness&&s.illness.left>0);
}
autonomousMonth=function(...args){
 const out=traitsBase2772.autonomousMonth.apply(this,args);
 try{if(s&&!s.dead){bgMonth2772();sceneMonth2772();}}catch(e){window.__err2772=String(e&&e.stack||e);console.error(e);}
 return out;
};

// ---------- Сцены ----------
function sceneOpen2772(){
 const st=traits2772(),t=tick2772();
 st.scenes=st.scenes.filter(x=>t-x<12);
 return traitsOn2772()&&s.age>=18&&t-st.since>=traitScene2772.soft&&st.scenes.length<traitScene2772.perYear;
}
function canScene2772(kind,p){
 if(!p||!p.alive||!sceneOpen2772())return false;
 const st=traits2772(),t=tick2772();
 if(t-(st.last[p.id]??-99)<traitScene2772.perPerson)return false;
 if((s.pending||[]).some(q=>q?.type===kind+'2772'))return false;
 if((s.director277?.g?.held||[]).some(h=>h?.q?.type===kind+'2772'))return false;
 return true;
}
function pushScene2772(kind,p,extra={},now=false){
 const st=traits2772(),t=tick2772();
 const q={type:kind+'2772',personId:p.id,t,...extra};
 st.scenes.push(t);st.last[p.id]=t;st.kinds[kind]=t;st.st.scenes++;
 s.pending.push(q);
 // Сцена в ответ на ваш клик (зовёте друга, планируете поездку) — сразу, поверх открытого окна.
 if(now)setTimeout(()=>{try{if(s?.pending?.[0]===q)resolvePending();}catch(e){console.error(e);}},0);
 return q;
}
// Темп и тихий год (freqTable277.traits2772): шанс сцен, у которых он есть, × темп («спокойно» реже, «насыщенно» чаще).
function sceneFreq2772(){try{return typeof freq277==='function'?freq277('traits2772'):1;}catch(e){return 1;}}
function parentWord2772(p){return p?.role==='Отец'?'Папа':'Мама';}
function sceneMonth2772(){
 if(!sceneOpen2772())return;
 const t=tick2772(),st=traits2772(),P=currentPartner(),S=traitScene2772;
 const people=(s.people||[]).filter(p=>p?.alive&&p.id!=='player');
 const cityOf=p=>p.city18||null,local=p=>p.country===s.country&&(!cityOf(p)||cityOf(p)===residenceCity());
 // 4. Тревожная мама: давно не звонили.
 for(const p of people){
  if(!['Мать','Отец'].includes(p.role)||!has2772(p,'trait-21')||p.calls2772)continue;
  if(['parents','host'].includes(s.housing?.mode)||(typeof home2771==='function'&&home2771(p)))continue;
  const gap=t-(typeof contact2771==='function'?contact2771(p):(p.contactTick05??-99)),need=p.country!==s.country?S.worry.abroad:S.worry.months;
  if(gap>=need&&t>=(p.worryAgain2772??-1)&&canScene2772('worry',p)){pushScene2772('worry',p);return;}
 }
 // 7. Щедрый родственник: рождение, свадьба, потеря работы, денег меньше чем на два месяца.
 {
  const T=s.thoughts2771,cost=c().cost/12;
  const kid=people.find(p=>['Сын','Дочь','Ребенок'].includes(p.role)&&p.age===0&&!st.kinds['birth:'+p.id]);
  if(kid)st.kinds['birth:'+kid.id]=t;
  // Свадьба — только замеченная сейчас (брак, который уже был до первой загрузки, поводом не считается).
  const wed=!!(P?.married)&&st.wed!==undefined&&st.wed!==P.id;st.wed=P?.married?P.id:null;
  const why=kid?'birth':wed?'wedding':T?.jobless!=null&&t-T.jobless<=1?'jobless':s.cash<2*cost?'cash':null;
  // От всей щедрой родни вместе — не чаще раза в год; по безденежью (оно бывает годами) — один конверт за 4 года на
  // всех; рождение, свадьба, потеря работы — от одного человека не чаще раза в 2 года.
  if(why&&t-(st.kinds.gift??-99)>=12&&(why!=='cash'||t-(st.kinds.giftCash??-999)>=S.gift.gapCash)){
   const givers=people.filter(p=>has2772(p,'trait-41')&&(typeof kin27==='function'&&kin27(p))&&p.age>=25&&t-(p.gift2772??-99)>=S.gift.gap);
   const g=pickH2772(givers,'giftWho|'+t);
   if(g&&h2772('gift|'+t)<(why==='birth'||why==='wedding'?.5:.25)*sceneFreq2772()&&canScene2772('gift',g)){
    g.gift2772=t;if(why==='cash')st.kinds.giftCash=t;pushScene2772('gift',g,{why,amount:Math.round(c().cost*S.gift.months/12)});return;
   }
  }
 }
 // 8. Конфликтный коллега.
 if(s.job&&(s.job.tenure||0)>=.5&&t-(st.kinds.rival??-99)>=S.rival.gap){
  const cs=people.filter(p=>p.role==='Коллега'&&has2772(p,'trait-19')&&local(p));
  const p=pickH2772(cs,'rivalWho|'+t);
  if(p&&h2772('rival|'+t)<.06*sceneFreq2772()&&canScene2772('rival',p)){pushScene2772('rival',p);return;}
 }
 // 9. Брат или сестра-эгоист и просьба о помощи пожилому родителю.
 if(typeof generations58==='function'){
  for(const r of generations58().requests||[]){
   if(r.status!=='offered'||st.kinds['ego:'+r.id])continue;
   const par=living(r.person);if(!par||!['Мать','Отец'].includes(par.role))continue;
   const sib=people.find(p=>['Брат','Сестра'].includes(p.role)&&has2772(p,'trait-42')&&p.country===par.country&&(!p.city18||!par.city18||p.city18===par.city18));
   st.kinds['ego:'+r.id]=t;
   if(sib&&canScene2772('egoSibling',sib)){pushScene2772('egoSibling',sib,{parentId:par.id});return;}
  }
 }
 // 10. Заботливый близкий, когда вы болеете (зарисовка).
 if(s.illness&&s.illness.left>0){
  const key=s.illness.name+'|'+(s.lastIllnessTick??'');
  if(st.illKey!==key){st.illKey=key;st.illT=t;}
  else if(t-st.illT>=1&&st.careFor!==key&&t-(st.kinds.care??-99)>=S.care.gap){
   const mom=people.find(p=>p.role==='Мать'&&local(p)&&has2772(p,'trait-43'));
   const who=P&&P.cohabit&&has2772(P,'trait-43')?P:mom;
   if(who){st.careFor=key;st.kinds.care=t;addMood2772(3);addFatigue2772(-3);log(txt2772('care','title'),txt2772('care','text',{p:who}),'Характер');return;}
  }
 }
 if(P&&P.alive){
  // 11. Партнёр-трудоголик.
  if(P.cohabit&&has2772(P,'trait-31')&&!has2772(s,'trait-31')&&!P.workLess2772&&t-(st.kinds.workaholic??-99)>=S.workaholic.gap
   &&h2772('wh|'+t)<.08*sceneFreq2772()&&canScene2772('workaholic',P)){pushScene2772('workaholic',P);return;}
  // 12. Импульсивный партнёр: покупка из общего бюджета.
  if(P.cohabit&&has2772(P,'trait-05')&&t-(st.kinds.impulse??-99)>=S.impulse.gap&&t>=(st.impulseCalm??-1)
   &&h2772('imp|'+t)<.05*sceneFreq2772()&&canScene2772('impulse',P)){pushScene2772('impulse',P,{amount:Math.round(c().cost*S.impulse.months/12)});return;}
  // 13. Консервативный родитель и ваш новый партнёр.
  if(!st.kinds['cons:'+P.id]&&s.year-(P.partnerSince??s.year)<=1){
   const other=P.gender===s.gender||(P.birthCountry||P.country)!==(s.birthCountry||s.country);
   const par=other&&people.find(p=>['Мать','Отец'].includes(p.role)&&has2772(p,'trait-37'));
   if(par){st.kinds['cons:'+P.id]=t;if(canScene2772('conservative',par)){pushScene2772('conservative',par,{partnerId:P.id});return;}}
  }
  // 15. Оптимист рядом в ваш тяжёлый месяц (зарисовка).
  if(has2772(P,'trait-25')&&!has2772(P,'trait-22')&&t-(st.kinds.optimist??-99)>=S.optimist.gap&&typeof hard2771==='function'&&hard2771().length){
   st.kinds.optimist=t;addMood2772(3);addFatigue2772(-2);
   log(txt2772('optimist','title'),txt2772('optimist','text',{p:P}),'Характер');return;
  }
 }
 // 14. Непостоянный друг передумал ехать вместе.
 if(typeof travel52==='function'){
  for(const trip of travel52().trips){
   if(!['planned','requested','approved'].includes(trip.status)||trip.fickle2772||!trip.companion||trip.departure<=t)continue;
   const p=living(trip.companion);trip.fickle2772=1;
   if(p&&p.id!==P?.id&&has2772(p,'trait-46')&&h2772('fickle|'+trip.id)<S.fickle.chance*sceneFreq2772()&&canScene2772('fickle',p)){pushScene2772('fickle',p,{tripId:trip.id});return;}
  }
 }
 // Консервативный родитель через год — может принять (зарисовка).
 if(st.consCheck&&t>=st.consCheck.t){
  const c0=st.consCheck;st.consCheck=null;
  const par=living(c0.parentId),pp=living(c0.partnerId);
  if(par&&pp&&h2772('consOk|'+c0.parentId)<.5){const o={p:par,R:parentWord2772(par),X:pp.name};rel(par,{strain:-6});log(txt2772('conservative','acceptTitle',o),txt2772('conservative','accept',o),'Характер');}
 }
 if(typeof prefsScene2772==='function')prefsScene2772();
}

// 1. Ревнивый партнёр после встречи без него (зовут из taskTraits2772).
function affair2772(P){
 const f=s.familyLife;if(!f)return null;
 if(f.affair?.partnerId===P.id)return {otherId:f.affair.otherId,raw:true};
 try{const l=savedSideRelationships63(f).find(x=>x.partnerId===P.id&&!x.discovered);if(l)return {otherId:l.otherId};}catch(e){}
 return null;
}
function jealousTry2772(src,met){
 const P=currentPartner();
 if(!P||!P.cohabit||!has2772(P,'trait-15')||met.some(x=>x.id===P.id))return;
 if(!met.some(x=>x&&x.id!==P.id&&x.age>=18&&typeof compatible==='function'&&compatible(x)))return;
 const st=traits2772(),t=tick2772(),J=traitScene2772.jealous;
 st.jealous=st.jealous.filter(x=>t-x<12);
 if(st.jealous.length>=J.year||t-(st.jealous.at(-1)??-99)<J.gap)return;
 if(!canScene2772('jealous',P))return;
 let ch=J.chance;const tr=P.inner?.trust??50;
 if(tr>=J.trustHi)ch*=J.hiMul;else if(tr<J.trustLo)ch*=J.loMul;
 if(affair2772(P))ch+=J.affair;
 ch*=sceneFreq2772();
 if(h2772('jealous|'+t+'|'+src)>=ch)return;
 st.jealous.push(t);
 pushScene2772('jealous',P);
}
// 2. Ревнивый партнёр после поездки без него (раз в год).
function jealousTripTry2772(t){
 const P=currentPartner(),st=traits2772(),tk=tick2772();
 if(!P||!P.cohabit||t.stayHome86||(Array.isArray(t.party53)&&t.party53.includes(P.id))||t.business54||t.solo2772||t.days<traitScene2772.jealousTrip.days||t.companion===P.id||!has2772(P,'trait-15'))return;
 if(tk-(st.kinds.jealousTrip??-99)<traitScene2772.jealousTrip.gap||!canScene2772('jealousTrip',P))return;
 st.jealous.push(tk);
 pushScene2772('jealousTrip',P);
}
// 6. Злопамятный друг: вы отказали, а через 2–6 месяцев зовёте сами.
socialRespond49=function(id,accept,...args){
 const q=typeof social49==='function'?social49().invitations.find(x=>x.id===id):null;
 const out=traitsBase2772.socialRespond49.call(this,id,accept,...args);
 try{if(out&&!accept&&q?.host&&s)traits2772().refused[q.host]=tick2772();}catch(e){}
 return out;
};
planMeeting53=function(id,kind,...args){
 const n0=(s?.clock?.tasks||[]).length;
 const out=traitsBase2772.planMeeting53.call(this,id,kind,...args);
 try{
  const p=living(id),st=traits2772(),r=st.refused[id],t=tick2772();
  if(p&&r!=null&&(s.clock.tasks||[]).length>n0&&has2772(p,'trait-24')&&t-r>=traitScene2772.grudge.from&&t-r<=traitScene2772.grudge.to&&canScene2772('grudge',p)){
   delete st.refused[id];
   pushScene2772('grudge',p,{month:((s.clock.month??0)-(t-r)%12+12)%12},true);
  }
 }catch(e){console.error(e);}
 return out;
};
// 16. Партнёр-домосед и поездка вдвоём.
bookTravel52=function(d,...args){
 const n0=typeof travel52==='function'?travel52().trips.length:0;
 const out=traitsBase2772.bookTravel52.call(this,d,...args);
 try{
  if(out&&travel52().trips.length>n0){
   const trip=travel52().trips.at(-1),P=currentPartner();
   if(P&&trip.companion===P.id&&has2772(P,'trait-45')&&canScene2772('homebody',P))pushScene2772('homebody',P,{tripId:trip.id},true);
  }
 }catch(e){console.error(e);}
 return out;
};
// 9. Эгоист не берёт уход за родителем на себя, пока не согласился в сцене.
if(traitsBase2772.elderHelpers58){
 elderHelpers58=function(p,...args){
  const list=traitsBase2772.elderHelpers58.call(this,p,...args);
  try{if(Array.isArray(list)&&traitsOn2772())return list.filter(q=>!(['Брат','Сестра'].includes(q.role)&&has2772(q,'trait-42')&&!q.egoAgreed2772));}catch(e){}
  return list;
 };
}

// ---------- Окна сцен ----------
function sceneDone2772(q){
 if(s.pending[0]!==q)return false;
 s.pending.shift();
 return true;
}
function sceneNext2772(){save();if(s.pending.length)resolvePending();else render();}
function sceneOpt2772(q,label,hint,fn,extra={}){
 return {label,hint,...extra,fn:()=>{if(!sceneDone2772(q))return;try{fn();}catch(e){console.error(e);}sceneNext2772();}};
}
function money2772(n){return typeof money==='function'?money(n):String(Math.round(n));}
function openScene2772(q){
 const kind=String(q.type).replace(/2772$/,''),p=q.personId!=null?living(q.personId):null;
 /* 275.44: сцена устарела, а очередь пуста — время идёт, как после выбора (settleChoice), а не стоит без окна */
 const skip=()=>{s.pending.shift();save();if(s.pending.length)return resolvePending();if(!$('#modal').open&&typeof settleChoice==='function'){window.__gateRestore277=1;try{settleChoice();}finally{window.__gateRestore277=0;}return;}render();};
 if(!s||!p||s.dead)return skip();
 const T=sceneText2772[kind];
 const build=scenes2772[kind];
 if(!T||!build)return skip();
 const v=build(q,p,T);
 if(!v)return skip();
 const opts=v.opts.map(o=>sceneOpt2772(q,o.label,o.hint,o.fn,o.extra||{}));
 return show(v.title,v.text,opts);
}
const scenes2772={
 jealous(q,p,T){
  if(!currentPartner()||currentPartner().id!==p.id)return null;
  const indep=has2772(s,'trait-17'),o=T.opts.map(x=>fill2772(x,{p}));
  return {title:fill2772(T.title,{p}),text:fill2772(T.text,{p}),opts:[
   {label:o[0],hint:'Напряжение +2 · доверие +2',fn:()=>{
    const a=affair2772(p);
    if(a&&h2772('affairOut|'+q.t)<.4){
     const f=s.familyLife;f.sideDiscoveries63=[...(f.sideDiscoveries63||[]),{partnerId:p.id,otherId:a.otherId,due:tick2772()}];
     remember(p,fill2772(traitLines2772.memToldMore,{p}));
    }else{quarrel2772(p,{strain:2,trust:2});remember(p,fill2772(traitLines2772.memTold,{p}));}
   }},
   {label:o[1],hint:'Напряжение −1',fn:()=>{rel(p,{strain:-1});remember(p,fill2772(traitLines2772.memTogether,{p}));}},
   {label:o[2],hint:'Напряжение +6 · доверие −3 · настроение '+(indep?'+1':'−2'),fn:()=>{quarrel2772(p,{strain:6,trust:-3});addMood2772(indep?1:-2);}}
  ]};
 },
 jealousTrip(q,p,T){
  if(!currentPartner()||currentPartner().id!==p.id)return null;
  return {title:fill2772(T.title,{p}),text:fill2772(T.text,{p}),opts:[
   {label:T.opts[0],hint:'Напряжение +1 · доверие +2',fn:()=>{quarrel2772(p,{strain:1,trust:2});}},
   {label:T.opts[1],hint:'Напряжение −2 · откроются поездки',fn:()=>{rel(p,{strain:-2});if(typeof travelMenu52==='function')setTimeout(travelMenu52,0);}},
   {label:T.opts[2],hint:'Напряжение +3',fn:()=>{quarrel2772(p,{strain:3});}}
  ]};
 },
 worry(q,p,T){
  const R=parentWord2772(p),o={p,R};
  return {title:fill2772(T.title,o),text:fill2772(T.text,o),opts:[
   {label:T.opts[0],hint:'Близость +3 · настроение −1',fn:()=>{rel(p,{affection:3});p.bond=clamp((p.bond||0)+3);p.contactTick05=tick2772();addMood2772(-1);}},
   {label:T.opts[1],hint:'Близость +2 · такие звонки больше не придут',fn:()=>{rel(p,{affection:2});p.calls2772=true;p.contactTick05=tick2772();remember(p,fill2772(traitLines2772.memCalls,{p}));}},
   {label:fill2772(T.opts[2],o),hint:'Близость −2',fn:()=>{p.bond=clamp((p.bond||0)-2);p.worryAgain2772=tick2772()+traitScene2772.worry.again;}}
  ]};
 },
 grudge(q,p,T){
  const months=typeof monthIn2752!=='undefined'?monthIn2752:['январе','феврале','марте','апреле','мае','июне','июле','августе','сентябре','октябре','ноябре','декабре'];
  const o={p,X:months[q.month??0]},hard=has2772(s,'trait-19');
  return {title:fill2772(T.title,o),text:fill2772(T.text,o),opts:[
   {label:T.opts[0],hint:'Напряжение −4 · близость +2',fn:()=>{rel(p,{strain:-4});p.bond=clamp((p.bond||0)+2);remember(p,fill2772(traitLines2772.memSorry,{p}));}},
   {label:fill2772(T.opts[1],o),hint:'Напряжение +'+(hard?5:3),fn:()=>{rel(p,{strain:hard?5:3});}},
   {label:fill2772(T.opts[2],o),hint:'Встречи не будет · близость −2',fn:()=>{
    for(const x of s.clock.tasks||[])if(x.kind==='meeting53'&&x.person53===p.id&&!['completed','cancelled'].includes(x.state))archiveTask05(x,'cancelled');
    p.bond=clamp((p.bond||0)-2);
   }}
  ]};
 },
 gift(q,p,T){
  const X=money2772(q.amount),indep=has2772(s,'trait-17'),o={p,X};
  return {title:fill2772(T.title,o),text:fill2772(T.text,o),opts:[
   {label:T.opts[0],hint:'+'+X+' · близость +3'+(indep?' · настроение −2':''),fn:()=>{
    s.cash+=q.amount;rel(p,{affection:3});if(indep)addMood2772(-2);
    log(fill2772(T.record,o),fill2772(T.recordText,o),'Семья');
   }},
   {label:T.opts[1],hint:'+'+X+' · вернуть через год',fn:()=>{
    s.cash+=q.amount;const st=traits2772();st.nLoan=(st.nLoan||0)+1;
    st.loans.push({id:'loan'+st.nLoan,pid:p.id,amount:q.amount,cc:s.country,t:tick2772(),due:tick2772()+12,status:'open'});
    remember(p,fill2772(traitLines2772.memLoan,{p}));
   }},
   {label:T.opts[2],hint:'Напряжение +2'+(indep?' · настроение +1':''),fn:()=>{rel(p,{strain:2});if(indep)addMood2772(1);}}
  ]};
 },
 rival(q,p,T){
  const dip=has2772(s,'trait-20');
  return {title:fill2772(T.title,{p}),text:fill2772(T.text,{p}),opts:[
   {label:T.opts[0],hint:'Результаты на работе +1 · напряжение с коллегой +'+(dip?4:8),fn:()=>{
    const co=typeof company18==='function'?company18():null;if(co&&Number.isFinite(co.performance))co.performance=clamp(co.performance+1);
    rel(p,{strain:dip?4:Math.round(8*trait2772(s,'strain.quarrel'))});
   }},
   {label:T.opts[1],hint:'Напряжение +2 · может признать',fn:()=>{
    rel(p,{strain:2});
    const ok=h2772('admit|'+p.id+'|'+q.t)<.5;
    if(ok)rel(p,{strain:-2,trust:2});
    remember(p,fill2772(ok?traitLines2772.memAdmit:traitLines2772.memDeny,{p}));
    setTimeout(()=>toast(p.name+': '+fill2772(ok?T.admit:T.deny,{p})),0);
   }},
   {label:T.opts[2],hint:'Настроение −2',fn:()=>{addMood2772(-2);if(has2772(s,'trait-24'))p.grudge2772??=tick2772();}}
  ]};
 },
 egoSibling(q,p,T){
  const par=living(q.parentId);if(!par)return null;
  const X=par.role==='Отец'?'папе':'маме',o={p,X};
  const req=typeof generations58==='function'?(generations58().requests||[]).find(r=>r.person===par.id&&r.status==='offered'):null;
  if(!req)return null;
  return {title:fill2772(T.title,o),text:fill2772(T.text,o),opts:[
   {label:T.opts[0],hint:'Откроется просьба · помогать самому',fn:()=>{setTimeout(()=>elderMenu58(par.id),0);}},
   {label:T.opts[1],hint:'Напряжение +6 · может согласиться',fn:()=>{
    rel(p,{strain:Math.round(6*trait2772(s,'strain.quarrel'))});
    const ok=h2772('ego|'+p.id+'|'+q.t)<.5;
    if(ok)p.egoAgreed2772=true;
    remember(p,fill2772(ok?traitLines2772.memEgoYes:traitLines2772.memEgoNo,{p}));
    setTimeout(()=>{toast(fill2772(ok?T.yes:T.no,o));elderMenu58(par.id);},0);
   }},
   {label:T.opts[2],hint:'Откроется просьба · помощник за ваш счёт',fn:()=>{setTimeout(()=>elderMenu58(par.id),0);}}
  ]};
 },
 workaholic(q,p,T){
  if(currentPartner()?.id!==p.id)return null;
  const why=typeof meetingWhy53==='function'?meetingWhy53(p,'weekend'):['—'];
  return {title:fill2772(T.title,{p}),text:fill2772(T.text,{p}),opts:[
   {label:T.opts[0],hint:'Напряжение −2'+(why.length?'':' · «День вдвоём без домашних дел» в расписании'),fn:()=>{rel(p,{strain:-2});if(!why.length)planMeeting53(p.id,'weekend');}},
   {label:T.opts[1],hint:'Напряжение +4',fn:()=>{
    quarrel2772(p,{strain:4});
    if(h2772('whBetter|'+p.id+'|'+q.t)<.3){p.workLess2772=true;remember(p,fill2772(traitLines2772.memWorkLess,{p}));setTimeout(()=>toast(fill2772(T.better,{p})),0);}
   }},
   {label:T.opts[2],hint:'Настроение −2',fn:()=>{addMood2772(-2);}}
  ]};
 },
 impulse(q,p,T){
  if(currentPartner()?.id!==p.id)return null;
  const X=money2772(q.amount),o={p,X},can=typeof expenseAvailable231==='function'?expenseAvailable231()>=q.amount:s.cash>=q.amount;
  return {title:fill2772(T.title,o),text:fill2772(T.text,o),opts:[
   {label:T.opts[0],hint:'−'+X+' · настроение +1 · близость +2',disabled:!can,extra:{disabled:!can},fn:()=>{
    if(!spend231(q.amount,'Покупка · '+p.name,'impulse2772:'+q.t))return;
    addMood2772(1);rel(p,{affection:2});log(fill2772(T.record,o),fill2772(T.recordText,o),'Семья');
   }},
   {label:T.opts[1],hint:'Деньги на месте · напряжение +4',fn:()=>{quarrel2772(p,{strain:4});}},
   {label:T.opts[2],hint:'Деньги на месте · напряжение +1 · больше не повторится',fn:()=>{rel(p,{strain:1});traits2772().impulseCalm=tick2772()+traitScene2772.impulse.calm;remember(p,fill2772(traitLines2772.memCalm,{p}));}}
  ]};
 },
 conservative(q,p,T){
  const pp=living(q.partnerId);if(!pp||currentPartner()?.id!==pp.id)return null;
  const R=parentWord2772(p),o={p:pp,R};
  return {title:fill2772(T.title,o),text:fill2772(T.text,o),opts:[
   {label:T.opts[0],hint:'Напряжение с родителем +3 · через год может принять',fn:()=>{rel(p,{strain:3});traits2772().consCheck={parentId:p.id,partnerId:pp.id,t:tick2772()+12};}},
   {label:T.opts[1],hint:'Напряжение с родителем +8 · с партнёром −4',fn:()=>{rel(p,{strain:8});rel(pp,{strain:-4});}},
   {label:T.opts[2],hint:'Напряжение с партнёром +5',fn:()=>{rel(pp,{strain:5});}}
  ]};
 },
 fickle(q,p,T){
  const trip=travel52().trips.find(x=>x.id===q.tripId);
  if(!trip||!['planned','requested','approved'].includes(trip.status)||trip.companion!==p.id)return null;
  const o={p,X:trip.city};
  return {title:fill2772(T.title,o)+' · '+trip.city,text:fill2772(T.text,o),opts:[
   {label:fill2772(T.opts[0],o),hint:'Настроение −1',fn:()=>{solo2772(trip);addMood2772(-1);}},
   {label:T.opts[1],hint:'Может остаться · иначе напряжение +2',fn:()=>{
    const ok=h2772('stay|'+trip.id)<.5;
    if(!ok){rel(p,{strain:2});solo2772(trip);}
    setTimeout(()=>toast(p.name+': '+fill2772(ok?T.stay:T.go,{p})),0);
   }},
   {label:T.opts[2],hint:'Поездка отменится без расходов',fn:()=>{cancelTravel52(trip.id,traitLines2772.tripFickle);}}
  ]};
 },
 homebody(q,p,T){
  const trip=travel52().trips.find(x=>x.id===q.tripId);
  if(!trip||!['planned','requested','approved'].includes(trip.status)||trip.companion!==p.id)return null;
  const X=trip.days>=14?T.days[1]:trip.days>=7?T.days[0]:T.days[2];
  // Короче — ближайшая допустимая длительность от трёх дней (travelDays52: дома 3, в соседней стране 3, далеко — 7).
  let short=null;try{short=travelDays52(trip.country).filter(d=>d>=3&&d<trip.days).sort((a,b)=>a-b)[0]??null;}catch(e){short=null;}
  const canShort=short!=null&&trip.status==='planned';
  return {title:fill2772(T.title,{p}),text:fill2772(T.text,{p,X}),opts:[
   {label:T.opts[0],hint:canShort?fill2772(T.short,{X:short}):trip.status!=='planned'?'Отпуск уже запрошен':'Поездка и так короткая',disabled:!canShort,extra:{disabled:!canShort},fn:()=>{
    if(!canShort)return;trip.days=short;tripQuote2772(trip);
   }},
   {label:fill2772(T.opts[1]),hint:'Без попутчика',fn:()=>{solo2772(trip);trip.solo2772=1;}},
   {label:T.opts[2],hint:'Поездка отменится · напряжение −1 · настроение −1',fn:()=>{cancelTravel52(trip.id,traitLines2772.tripHome);rel(p,{strain:-1});addMood2772(-1);}}
  ]};
 }
};
function tripQuote2772(trip){
 try{trip.fee=travelQuote52({country:trip.country,city:trip.city,days:trip.days,comfort:trip.comfort,companion:trip.companion});}catch(e){}
}
function solo2772(trip){trip.companion=null;trip.people=1;tripQuote2772(trip);}

// ---------- Долг щедрому родственнику («Ожидают ответа») ----------
function loans2772(){
 const st=s?.traits2772;if(!st?.loans)return [];
 // Только чтение (зовёт отрисовка «Ожидают ответа»): «прощён» после смерти человека ставит месяц (prefsMonth2772).
 return st.loans.filter(l=>l.status==='open'&&tick2772()>=l.due&&living(l.pid));
}
function loanAmount2772(l){return typeof localAmount16==='function'&&l.cc&&l.cc!==s.country?localAmount16(l.amount,l.cc):l.amount;}
function loanAgo2772(l){
 const m=Math.max(0,tick2772()-(Number.isFinite(l.t)?l.t:tick2772()-12)),y=Math.floor(m/12);
 if(m<12)return 'Недавно';
 if(y===1)return m>=18?'Полтора года назад':'Год назад';
 return (typeof yearsWord2771==='function'?yearsWord2771(y):years(y))+' назад';
}
function loanItem2772(l){
 const p=living(l.pid);if(!p)return null;
 return {ref:{kind:'loan2772',id:l.id},q:l,title:fill2772(sceneText2772.gift.loanTitle,{p}),note:sceneText2772.gift.loanNote,expires:Infinity};
}
function loanMenu2772(id){
 const l=(s.traits2772?.loans||[]).find(x=>x.id===id&&x.status==='open'),p=l&&living(l.pid);
 if(!l||!p)return toast(traitLines2772.loanClosed);
 const T=sceneText2772.gift,a=loanAmount2772(l),X=money2772(a),o={p,X,Y:loanAgo2772(l)}; /* 275.44: «Год назад» — по месяцу займа */
 const can=typeof expenseAvailable231==='function'?expenseAvailable231()>=a:s.cash>=a;
 show(fill2772(T.loanTitle,o),fill2772(T.loanText,o),[
  {label:T.loanOpts[0]+' · '+X,disabled:!can,hint:can?'':traitLines2772.loanShort,fn:()=>{
   if(l.status!=='open'||!spend231(a,'Долг · '+p.name,'loan2772:'+l.id))return;
   l.status='paid';rel(p,{trust:2});log(fill2772(T.loanRecord,o),fill2772(T.loanRecordText,o),'Семья');save();render();
  }},
  /* 275.44 (по проверке): «Попросить подождать» — только когда срок подошёл (в этот или следующий месяц) или вышел;
     раньше каждый клик до срока прибавлял полгода без предела. */
  ...(l.due<=tick2772()+1?[{label:T.loanOpts[1],hint:traitLines2772.loanWait,fn:()=>{if(l.status!=='open'||l.due>tick2772()+1)return;l.due=Math.max(l.due,tick2772())+6/* 275.44: до срока — срок не раньше прежнего */;rel(p,{strain:2});save();render();}}]:[])
 ]);
}
decisionItems24=function(...args){
 const list=traitsBase2772.decisionItems24.apply(this,args);
 try{if(Array.isArray(list)&&s&&!s.dead){const add=loans2772().map(loanItem2772).filter(Boolean);if(add.length){const i=list.findIndex(x=>x?.ref?.kind==='thought2771');return i>=0?[...list.slice(0,i),...add,...list.slice(i)]:[...list,...add];}}}catch(e){console.error(e);}
 return list;
};
decisionRecord24=function(ref,...a){return ref?.kind==='loan2772'?(s.traits2772?.loans||[]).find(l=>l.id===ref.id&&l.status==='open')||null:traitsBase2772.decisionRecord24.call(this,ref,...a);};
decisionActive24=function(ref,...a){return ref?.kind==='loan2772'?loans2772().some(l=>l.id===ref.id):traitsBase2772.decisionActive24.call(this,ref,...a);};
traitsBase2772.openDecision24b=openDecision24;
openDecision24=function(kind,id,...a){return kind==='loan2772'?loanMenu2772(id):traitsBase2772.openDecision24b.call(this,kind,id,...a);};

// ---------- Мысли от черт (277.1) ----------
if(typeof thought277!=='undefined')Object.assign(thought277.own,Object.fromEntries(Object.entries(traitThoughtOwn2772).map(([k,v])=>[k+'2772',v])));
if(traitsBase2772.candidateList2771){
candidateList2771=function(...args){
 const out=traitsBase2772.candidateList2771.apply(this,args);
 try{
  if(!Array.isArray(out)||!s)return out;
  if(traitsOn2772()){
   // Сентиментальный — годовщины и питомцы вдвое чаще; предприимчивый — своё дело; замкнутый — одиночество вдвое реже.
   for(const c of out){
    if(has2772(s,'trait-28')&&(c.src==='anniversary'||c.src==='pet'))c.w*=2;
    if(has2772(s,'trait-34')&&c.src==='business')c.w*=2;
    if(has2772(s,'trait-12')&&c.src==='lonely')c.w*=.5;
   }
   traitCandidates2772(out);
  }
  if(typeof prefCandidates2772==='function')prefCandidates2772(out);
 }catch(e){window.__err2772=String(e&&e.stack||e);console.error(e);}
 return out;
};
}
function tthText2772(k,key,o){return fill2772(pickH2772(traitThoughts2772[k]||[''],'th|'+k+'|'+key),o);}
function traitCandidates2772(out){
 const t=tick2772(),st=traits2772(),adult=s.age>=18,T=s.thoughts2771||{},P=currentPartner();
 const add=(k,key,w,make)=>out.push({src:k+'2772',key:k+'2772:'+key,w,make});
 const has=id=>has2772(s,id),why=id=>typeof why2771==='function'?why2771(id):'';
 if(adult&&has('trait-01')&&s.job&&st.rank&&t-st.rank.t>=60&&!why('vacancies58'))
  add('ambition','',1,()=>({text:tthText2772('ambition',t,{Y:yearsWord2771(Math.min(40,Math.floor((t-st.rank.t)/12)))}),rk:st.rank.k}));
 if(adult&&has('trait-02')){
  let mort=false;try{mort=(typeof activeDebts==='function'?activeDebts():[]).some(d=>/mortgage|ипотек/i.test(String(d.type||d.title||'')));}catch(e){}
  const biz=typeof ownedEnterprises168==='function'&&ownedEnterprises168().length>0;
  if((mort||biz)&&s.cash<c().cost/4&&!why('finance32'))add('cautious','',1,()=>({text:tthText2772('cautious',t)}));
 }
 if(adult&&has('trait-03')&&typeof travel52==='function'&&t-Math.max(typeof tripEnd2771==='function'?tripEnd2771():travel52().lastEnd??-1/* 296 */,st.since)>=12&&!(typeof travelActive52==='function'&&travelActive52())&&!why('travel52'))
  add('adventure','',1,()=>({text:tthText2772('adventure',t),since:typeof tripEnd2771==='function'?tripEnd2771():travel52().lastEnd??-1/* 296 */}));
 if(adult&&has('trait-05')&&s.job&&(s.job.tenure||0)>=2&&(s.clock.fatigue||0)>=60&&!why('career'))
  add('impulse','',1,()=>({text:tthText2772('impulse',t),job:s.job.title}));
 if(s.age>=16&&has('trait-11')&&t-Math.max(st.out??t,st.since)>=2&&!why('people'))
  add('sociable','',1,()=>({text:tthText2772('sociable',t),out:st.out}));
 if(adult&&has('trait-15')&&P&&P.alive)
  add('jealous',P.id,.6,()=>({text:tthText2772('jealous',t,{p:P}),pid:P.id}));
 if(has('trait-21')&&s.illness&&s.illness.left>=2&&!why('health'))
  add('anxious','',1,()=>({text:tthText2772('anxious',t),ill:s.illness.name}));
 if(s.age>=16&&has('trait-24')){
  const p=(s.people||[]).find(x=>x?.alive&&Number.isFinite(x.grudge2772)&&t-x.grudge2772>=36&&(x.inner?.strain||0)>=10);
  if(p)add('grudge',p.id,1,()=>({text:tthText2772('grudge',t,{p}),pid:p.id}));
 }
 if(s.age>=16&&has('trait-28')){
  const p=(s.people||[]).find(x=>x?.alive&&x.role==='Друг'&&(x.bond||0)>=40&&t-(typeof contact2771==='function'?contact2771(x):-99)>=24&&!(typeof archived27527==='function'&&archived27527(x)));
  if(p)add('sentimental',p.id,1,()=>({text:tthText2772('sentimental',t,{p}),pid:p.id,c0:contact2771(p)}));
 }
 if(s.age>=14&&has('trait-30')&&!(s.clubs19?.memberships||[]).some(m=>m.status==='active')&&!why('clubs'))
  add('curious','',1,()=>({text:tthText2772('curious',t)}));
 if(adult&&has('trait-31')&&T.jobless!=null&&t-T.jobless>=6&&!why('vacancies58'))
  add('workaholic','',2,()=>({text:tthText2772('workaholic',t,{Y:yearsWord2771Months2772(t-T.jobless)})}));
 if(adult&&has('trait-44')&&s.cash>=c().cost/12){
  const who=P&&P.alive&&!meetingWhyOk2772(P)?P:null;
  if(who&&t-(st.kinds.restaurant??st.since)>=12)add('hedonist',who.id,1,()=>({text:tthText2772('hedonist',t),pid:who.id}));
 }
 if(s.age>=14&&has('trait-46')){
  const m=(s.clubs19?.memberships||[]).find(x=>x.status==='active'&&Number.isFinite(x.joined)&&t-x.joined>=6);
  const name=m&&typeof clubsCatalog19!=='undefined'?clubsCatalog19[m.type]?.name:null;
  if(m&&name&&!why('clubs'))add('fickle',m.type,1,()=>({text:tthText2772('fickle',t,{X:name}),club:m.type}));
 }
}
function yearsWord2771Months2772(m){
 if(m<12)return ['','Месяц','Два месяца','Три месяца','Четыре месяца','Пять месяцев','Полгода','Семь месяцев','Восемь месяцев','Девять месяцев','Десять месяцев','Одиннадцать месяцев'][m]||'Полгода';
 return yearsWord2771(Math.floor(m/12));
}
function meetingWhyOk2772(p){try{return (meetingWhy53(p,'restaurant')||[]).length>0;}catch(e){return true;}}
if(traitsBase2772.still2771){
still2771=function(cur,...args){
 if(!cur||!String(cur.src||'').endsWith('2772'))return traitsBase2772.still2771.call(this,cur,...args);
 const k=cur.src.replace(/2772$/,''),t=tick2772(),st=traits2772();
 const p=cur.pid!=null?living(cur.pid):null;
 try{
  if(['ambition','cautious','adventure','impulse','sociable','jealous','anxious','grudge','sentimental','curious','workaholic','hedonist','fickle'].includes(k)&&!traitsOn2772())return false;
  switch(k){
   case 'ambition':return !!s.job&&st.rank?.k===cur.rk;
   case 'adventure':return !((typeof tripEnd2771==='function'?tripEnd2771():travel52().lastEnd??-1/* 296 */)>cur.since||travelActive52());
   case 'impulse':return !!s.job&&s.job.title===cur.job;
   case 'sociable':return (st.out??-99)===cur.out;
   case 'jealous':return !!p&&currentPartner()?.id===p.id;
   case 'anxious':return !!s.illness&&s.illness.name===cur.ill;
   case 'grudge':return !!p&&(p.inner?.strain||0)>=10;
   case 'sentimental':return !!p&&!(typeof contactAfter2771==='function'&&contactAfter2771(p,cur));
   case 'curious':return !(s.clubs19?.memberships||[]).some(m=>m.status==='active');
   case 'workaholic':return !s.job;
   case 'hedonist':return !!p;
   case 'fickle':return (s.clubs19?.memberships||[]).some(m=>m.status==='active'&&m.type===cur.club);
  }
  if(typeof prefStill2772==='function')return prefStill2772(k,cur);
 }catch(e){return true;}
 return true;
};
}
if(traitsBase2772.acts2771){
acts2771=function(cur,...args){
 if(!cur||!String(cur.src||'').endsWith('2772'))return traitsBase2772.acts2771.call(this,cur,...args);
 const k=cur.src.replace(/2772$/,''),L=traitThoughtLabels2772,p=cur.pid!=null?living(cur.pid):null;
 const go=(id,label)=>{const w=typeof why2771==='function'?why2771(id):'';return {label,hint:w||undefined,disabled:!!w,fn:()=>launch2771(id)};};
 switch(k){
  case 'ambition':return [go('career',L.transfer),go('vacancies58',L.vacancies)];
  case 'cautious':return [go('finance32',L.finance)];
  case 'adventure':return [go('travel52',L.travel)];
  case 'impulse':return [go('career',L.quit)];
  case 'sociable':return [go('people',L.meet)];
  case 'jealous':return p?[{label:L.jealousAsk,hint:'Напряжение +'+Math.round(4*trait2772(s,'strain.quarrel'))+' · доверие −2',fn:()=>{
   quarrel2772(p,{strain:4,trust:-2});remember(p,fill2772(traitLines2772.memAsked,{p}));
   setTimeout(()=>toast(fill2772(jealousAsk2772.no,{p})),0);save();
  }}]:[];
  case 'anxious':return [go('health',L.health)];
  case 'grudge':case 'sentimental':return p?[{label:L.contact,hint:'Общение и встречи',fn:()=>meetingsMenu53(p.id)}]:[];
  case 'curious':return [go('clubs',L.clubs),go('languages',L.study)];
  case 'workaholic':return [go('vacancies58',L.vacancies)];
  case 'hedonist':return p?[{label:L.restaurant,hint:p.name,fn:()=>meetingsMenu53(p.id)}]:[];
  case 'fickle':return [go('clubs',L.clubs)];
 }
 return typeof prefActs2772==='function'?prefActs2772(k,cur):[];
};
}
// «Отмахнуться» от ревнивой мысли — настроение −1 (таблица, черта 15).
if(typeof wave2771==='function'){
 const base=wave2771;
 wave2771=function(id,mute,...a){
  const cur=typeof current2771==='function'?current2771(id):null;
  const ok=base.call(this,id,mute,...a);
  try{if(ok&&cur?.src==='jealous2772'&&!mute)addMood2772(-1);}catch(e){}
  return ok;
 };
}

// ---------- Подсказки «Восстановить силы» (ленивый −30) ----------
{
 const sh=show;
 show=function(title,text,opts,...rest){
  try{
   if(s&&Array.isArray(opts)&&traitsOn2772()&&trait2772(s,'rest.task')!==1){
    const v=Math.round(25*trait2772(s,'rest.task')),why=traitWhyOf2772(s,'rest.task');
    opts=opts.map(o=>o&&['Сон и восстановление','Запланировать отдых'].includes(o.label)&&/усталость −25/.test(o.hint||'')?{...o,hint:o.hint.replace('усталость −25','усталость −'+v+(why?' ('+why+')':''))}:o);
   }
  }catch(e){}
  return sh.call(this,title,text,opts,...rest);
 };
}

// ---------- Карточки ----------
// Герой: у каждой черты — что она меняет; ценности.
profile05=function(...args){
 let html=traitsBase2772.profile05.apply(this,args);
 try{if(s)html+=heroTraitsHTML2772();}catch(e){console.error(e);}
 return html;
};
function heroTraitsHTML2772(){
 const ids=s.character43?.ids||[],on=traitsOn2772();
 const rows=ids.map(id=>{const name=characterCatalog43.find(r=>r.id===id)?.name||'';const lab=characterLabels43(s)[ids.indexOf(id)]||name;
  return '<li><b>'+esc(lab)+'</b>: '+esc(on?traitCard2772[id]||'':traitLines2772.offCard)+'</li>';}).join('');
 const vals=valuesText2772(s);
 const prefs=typeof prefsHTML2772==='function'?prefsHTML2772(s):'';
 return '<div class="traits2772"><ul>'+rows+'</ul>'+(vals?'<p><b>'+esc(traitLines2772.values)+'</b>: '+esc(vals)+'</p>':'')+prefs+'</div>';
}
// Человек: ценности и предпочтения (при доверии от 50) — в полной карточке («Вся карточка»), не наверху: верх
// карточки 273.1 на маленьком телефоне не растёт.
if(typeof personSections42==='function'){
 const base=personSections42;
 personSections42=function(p,...a){
  const sections=base.call(this,p,...a);
  try{
   if(Array.isArray(sections)&&p&&p!==s&&p.alive&&p.age>=16&&(p.inner?.trust??0)>=50&&typeof section20==='function'){
    const rows=[],v=valuesText2772(p);
    if(v)rows.push(fact20(traitLines2772.values,v.charAt(0).toUpperCase()+v.slice(1)));
    if(typeof prefsRows2772==='function')for(const r of prefsRows2772(p))rows.push(fact20(r.label,r.value));
    if(rows.length)sections.push(section20(traitLines2772.valuesTitle,rows));
   }
  }catch(e){console.error(e);}
  return sections;
 };
}

// ---------- Настройка «Характер» ----------
function traitsMenu2772(){
 const on=traits2772().on!==false,S=traitSettings2772;
 show(S.title,S.text,[
  {label:(on?'✓ ':'')+S.onLabel,hint:S.onHint,fn:()=>{traits2772().on=true;save();setTimeout(settings277,0);}},
  {label:(on?'':'✓ ')+S.offLabel,hint:S.offHint,fn:()=>{traits2772().on=false;save();setTimeout(settings277,0);}}
 ]);
}
if(traitsBase2772.settings277){
 settings277=function(...a){
  const sh=show;
  show=function(title,text,opts,...rest){
   if(title==='Настройки'&&Array.isArray(opts)&&s){
    const i=opts.findIndex(o=>o?.label==='Закрыть'),S=traitSettings2772;
    const o={label:S.label+' · '+(s.traits2772?.on!==false?S.on:S.off),fn:()=>setTimeout(traitsMenu2772,0)};
    opts=i>=0?[...opts.slice(0,i),o,...opts.slice(i)]:[...opts,o];
   }
   return sh.call(this,title,text,opts,...rest);
  };
  try{return traitsBase2772.settings277.apply(this,a);}finally{show=sh;}
 };
}

// ---------- Новая жизнь: выбор черт (решение 6), стенд, «Скромно» у аскетичного ----------
intro=function(...args){
 const out=traitsBase2772.intro.apply(this,args);
 try{pickerHTML2772();}catch(e){console.error(e);}
 return out;
};
function pickerHTML2772(){
 const box=document.querySelector('#app .formbox .fields');
 if(!box||box.querySelector('.traits-pick2772'))return;
 const P=traitPick2772;
 const el=document.createElement('details');
 el.className='field wide traits-pick2772';
 el.innerHTML='<summary>'+esc(P.field)+' · <span class="tp-state2772">'+esc(P.random)+'</span></summary><p class="sub">'+esc(P.hint)+'</p><div class="tp-grid2772">'
  +characterCatalog43.map(r=>'<label><input type="checkbox" value="'+esc(r.id)+'"> '+esc(r.name)+'</label>').join('')+'</div>';
 box.appendChild(el);
 if(!document.getElementById('traits-style2772')){
  const css=document.createElement('style');css.id='traits-style2772';
  css.textContent='.traits-pick2772 summary{cursor:pointer}.tp-grid2772{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:4px 10px;max-height:260px;overflow:auto}.tp-grid2772 label{display:flex;gap:6px;align-items:center;font-size:14px}.traits2772 ul{margin:.4em 0;padding-left:1.1em}.traits2772 li{margin:.2em 0}.trait-more2772{opacity:.6}';
  document.head.appendChild(css);
 }
 el.addEventListener('change',()=>{
  const ch=[...el.querySelectorAll('input:checked')].map(x=>x.value);
  for(const x of el.querySelectorAll('input'))x.disabled=!x.checked&&(ch.length>=P.max||!compatibleAll2772(ch,x.value));
  el.querySelector('.tp-state2772').textContent=ch.length?ch.map(id=>characterCatalog43.find(r=>r.id===id)?.name).join(', '):P.random;
 });
}
// Экран «Кто-то совершенно новый» мог открыться до загрузки модуля (game.js зовёт intro при старте страницы).
try{if(!s)pickerHTML2772();}catch(e){}
start=function(...args){
 let picks=[];
 try{picks=[...document.querySelectorAll('.traits-pick2772 input:checked')].map(x=>x.value);}catch(e){picks=[];}
 const out=traitsBase2772.start.apply(this,args);
 try{
  if(s){
   delete s.traits2772;traits2772();
   const force=window.__traits2772Force;
   if(Array.isArray(force)&&force.length)picks=force;else if(typeof force==='string'&&force&&force!=='off')picks=force.split(',');
   const ids=[];for(const id of picks)if(characterCatalog43.some(r=>r.id===id)&&ids.length<3&&compatibleAll2772(ids,id))ids.push(id);
   if(ids.length){if(typeof characterData43==='function')characterData43(s);s.character43.ids=ids;s.character43.quote=null;s.character43.picked2772=true;if(typeof rotateCharacterQuote43==='function')rotateCharacterQuote43(s);delete s.values2772;}
   if(typeof prefsOwn2772==='function'){delete s.prefs2772;delete s.habitBent2772;prefsOwn2772(s);bentOwn2772(s);}
   if(has2772(s,'trait-40')&&typeof life282==='function'){const L=life282();if(L&&L.level==='usual')L.level='modest';}
   save();
  }
 }catch(e){console.error(e);}
 return out;
};
// Продолжение жизни: настройка переходит (как темп); перенесённые люди уже знакомы — их черты открыты.
if(traitsBase2772.transformLife274){
 transformLife274=function(F,O,...rest){
  // Снимок выбранного человека — до базы (она переписывает его id и поля).
  let snap=null;
  try{
   const R=rest[0],cp=v=>v==null?v:JSON.parse(JSON.stringify(v));
   // Зерно (h2752 → visualHash49) — у прежней жизни: считаем при s = O, как это видели в его карточке.
   if(R&&typeof R==='object'&&s&&O){const sv=s;s=O;try{snap={prefs:typeof prefs2772==='function'?cp(prefs2772(R)):null,bent:typeof habitBent2772==='function'?cp(habitBent2772(R)):null,values:values2772(R).slice()};}finally{s=sv;}}
  }catch(e){snap=null;}
  const out=traitsBase2772.transformLife274.call(this,F,O,...rest);
  try{
   if(F&&F===s){
    const st=traits2772(),t=tick2772();
    if(O?.traits2772?.on===false)s.traits2772.on=false;
    for(const p of s.people||[])if(p&&p.traitsOpen2772==null)p.traitsOpen2772=1;
    // Мягкий вход — от месяца продолжения (start() завёл состояние на тике новой жизни, а часы теперь прежние).
    st.since=t;st.out=t;st.scenes=[];st.last={};st.kinds={};st.jealous=[];st.bg={};st.alive=null;st.city=null;st.cc=null;delete st.prefs;
    // Предпочтения, склонность и ценности — выбранного человека (какими их видели в его карточке), а не по зерну героя.
    if(snap){
     if(snap.prefs){delete snap.prefs.kidsDone;delete snap.prefs.kidsRegret;s.prefs2772=snap.prefs;}
     if(snap.bent)s.habitBent2772=snap.bent;
     if(snap.values?.length)s.values2772=snap.values;
    }
    // «Аскетичный → Скромно» — по чертам выбранного человека (start() решал по чертам случайной новой жизни).
    if(typeof life282==='function'){const L=life282();if(L&&['usual','modest'].includes(L.level))L.level=has2772(s,'trait-40')?'modest':'usual';}
   }
  }catch(e){console.error(e);}
  return out;
 };
}
