'use strict';
// 316: «Романтика: шансы и отказы» (план docs/plans/jobs/plan-0212.md, раздел G и строка 17 аудита).
// Было: свидание со знакомым всегда давало взаимную симпатию (romance63 finishTask), «Предложить встречаться» и
// предложение брака — без броска (только условия), отказ ничего не стоил.
// Стало (числа и тексты — romance316-data.js):
//  • Свидание с тем, кто ещё не пара (meeting53 романтических видов и знакомство romanceDate18 из поиска), — шанс
//    взаимной симпатии `spark316` (готовность человека, общительность героя, общие увлечения и любимое 292, черты
//    277.2, совпадение ценностей, разница в возрасте, возраст героя, привязанность, прошлые свидания, позвали ли вас
//    сами, страна). Шанс, что человек согласится прийти, — прежняя формула planMeeting53 (`accept316`, позвали сами — 1).
//    Оба числа — в окне приглашения и на кнопках; бросок — h2752 при планировании (t.rom316 у задачи, t.roll у
//    romanceDate18): число на экране = бросок. Старые Math.random этих мест не тратятся.
//  • «Предложить встречаться» — `pairOdds316`: «да» / «давай не торопиться» (пауза 3–6 мес., потом пункт «Ожидают
//    ответа» `rom316`) / «давай останемся друзьями» (человек остаётся в круге друзей — роль «Друг», близость прежняя;
//    свидания с ним — через 24 мес.).
//  • Предложение брака (marriageDialog) — `marryOdds316`: стадия, жильё, доверие, напряжение, привязанность, возраст
//    против нормы страны, желания человека (дети и жильё prefs2772, желание, ценности), черты, страна. Ответы: «да» /
//    «давай не торопиться» (6–12 мес., потом пункт) / «нет» (12 мес., напряжение +4).
//  • След отказа — настроение −1…−3 один раз (по привязанности) и пауза; накопления за попытки нет.
//  • Журнал 306: отказ — развилка 'ask316' (who, alt с шансом «да»); финал 309 показывает её с судьбой человека.
// Отрисовка ничего не пишет; случайные числа игры не тратятся (h2752).
const R316={};
for(const k of ['planMeeting53','startDate18','task16','finishTask','meetingsMenu53','dateMenu53','romanceSearch18','relationshipMenu63',
 'relationshipReasons63','relationshipAction63','proposeRelationship18','romanceEligible18','meetingWhy53','marriageDialog','resolvePending',
 'respondInitiative68','initiativeWhy68','decisionItems24','decisionRecord24','decisionActive24','openDecision24','topic270','forkView309',
 'transformLife274','dismissKind59','advanceMonth'])R316[k]=typeof window[k]==='function'?window[k]:null;
// Кто сам позвал на свидание (окно romance — по типу очереди, инициатива 'date'): {id, t} — живёт до задачи в тот же месяц
// (между окном и задачей бывает выбор выставки или блюда 277m). Только память страницы, в сохранение не пишется.
let inv316=null;
function invited316(p){return !!(inv316&&p&&inv316.id===p.id&&inv316.t===t316());}

// Черты: ключи trait2772 (по одному знаку на ключ — см. romance316Traits).
(function traits316(){
 if(typeof traitKeys2772!=='object'||typeof traitFx2772!=='object')return;
 for(const [k,m] of Object.entries(romance316Traits)){
  traitKeys2772[k]??={type:'add',lim:[0,.15]};
  for(const [id,v] of Object.entries(m))(traitFx2772[id]??={})[k]=v;
 }
})();

// ---------- Помощники ----------
const T316=romance316Texts,C316=romance316Cfg;
function t316(){return s?.clock?.ticks??0;}
function h316(key){return typeof h2752==='function'?h2752('316|'+key):.5;}
function cl316(x,a,b){return Math.max(a,Math.min(b,x));}
function r4_316(x){return Math.round(x*1e4)/1e4;}
function pct316(x){return String(Math.round(x*100));}
function cc316(){return romance316Country[s?.country]||romance316Country.nl;}
function g316(p,t){return String(t??'').replace(/<([^|<>]*)\|([^<>]*)>/g,(_,a,b)=>p?.gender==='f'?b:a);}
function fill316(t,v){return String(t??'').replace(/\{([A-Z])\}/g,(_,k)=>v?.[k]??'');}
function pick316(list,key){return list?.length?list[Math.floor(h316(key)*list.length)%list.length]:'';}
function since316(t){return typeof sinceMonth273==='function'?sinceMonth273(t):'через '+Math.max(1,t-t316())+' мес.';}
function on316(){return typeof traitsOn2772!=='function'||traitsOn2772();}
// Черта: у человека без заведённого характера — 0 (traitIds2772 заводит его, а отрисовка не пишет).
function tr316(p,key){if(!p||!p.character43||typeof trait2772!=='function')return 0;try{return trait2772(p,key)||0;}catch(e){return 0;}}
function ready316(p){return Number.isFinite(p?.ready18)?p.ready18:40+Math.floor(h316('ready|'+(p?.id||''))*51);}
function hob316(p){const L=p?.interests18||p?.agency55?.interests||[];return (Array.isArray(L)?L:[]).filter(h=>s.hobbies?.[h]).length;}
function fav316(p){try{return typeof shared292==='function'&&p?.alive?shared292(p).length:0;}catch(e){return 0;}}
// Совместимость 277.2 без записи: общая ценность +1, противоположные черты −1 (как pairFit2772).
function fit316(p){
 if(!p||!on316()||typeof values2772!=='function')return 0;
 try{
  const va=values2772(s),vb=values2772(p),same=va.some(v=>vb.includes(v));
  const ia=s.character43?.ids||[],ib=p.character43?.ids||[];
  const pairs=[...(typeof opposedTraits43!=='undefined'?opposedTraits43:[]),...(typeof opposedNew2772!=='undefined'?opposedNew2772:[])];
  const opp=pairs.some(([x,y])=>ia.includes(x)&&ib.includes(y)||ia.includes(y)&&ib.includes(x));
  return (same?1:0)-(opp?1:0);
 }catch(e){return 0;}
}
function sum316(f){return f.reduce((a,[,v])=>a+v,0);}
// Свидание, у которого есть шанс симпатии: романтический вид, взрослые, человек ещё не ваш партнёр, роль знакомства.
function dateFor316(p,cfg){
 if(!p||!p.alive||!cfg||!(cfg.romantic)||s.dead||s.age<18||!(p.age>=18))return false;
 if(currentPartner()?.id===p.id)return false;
 if(typeof sideRelationship63==='function'&&sideRelationship63(p.id))return false; // тайная связь — уже пара
 const roles=typeof relationshipRoles63!=='undefined'?relationshipRoles63:['Друг','Знакомый','Знакомство'];
 return roles.includes(p.role)&&compatible(p);
}
// Живая инициатива человека ('pair' / 'marry'): ваше такое же предложение — «да».
function ini316(p,kind){
 try{
  if(!p||typeof initiatives68!=='function')return null;
  // Без initiativeValid68: она зовёт initiativeWhy68, а та (обёртка ниже) — marryOdds316 → сюда.
  return initiatives68().offers.find(q=>q&&q.status==='offered'&&q.person===p.id&&q.kind===kind&&p.alive&&!(q.expires<t316()))||null;
 }catch(e){return null;}
}
function iniClose316(q){if(q&&q.status==='offered'){q.status='accepted';q.by316=1;}}
// Шанс знакомства из поиска (romanceDate18) — прежняя формула startDate18 (до 316), только бросок h2752.
function date18Chance316(p){
 const shared=(p?.interests18||[]).filter(h=>s.hobbies?.[h]).length;
 const x=.2+(p?.ready18||55)/250+(s.social??50)/500+shared*.08+(p?.introducer18?.05:0);
 return Math.round(cl316(x,.15,.85)*100)/100;
}
function pause316(p,kind){const st=p?.rom316?.[kind];return st&&t316()<st.until?st:null;}
function friends316(p){return pause316(p,'pair')?.ans==='friends';}
function why316(p,kind){
 const st=pause316(p,kind);if(!st)return '';
 const key=kind==='pair'?(st.ans==='wait'?'pairWait':'pairFriends'):(st.ans==='wait'?'marryWait':'marryNo');
 return g316(p,fill316(T316.why[key],{N:p.name,D:since316(st.until)}));
}
// Math.random на один вызов: первые вызовы (бывшие броски этого места) получают свои значения, остальные — настоящие.
function once316(vals,fn){
 const R=Math.random,q=[].concat(vals);
 Math.random=function(){return q.length?q.shift():R();};
 try{return fn();}finally{Math.random=R;}
}

// ---------- Шансы (чистые функции) ----------
function accept316(p){return invited316(p)?1:cl316(.3+(p?.bond||0)/180,.3,.95);}
function spark316(p,o={}){
 const C=C316.spark,f=[],add=(k,v)=>{if(v)f.push([k,v]);};
 add('ready',(ready316(p)-60)/C.ready);
 add('social',Math.max(0,((s.social??50)-50)/C.social));
 add('hobby',Math.min(2,hob316(p))*C.hobby);
 add('fav',Math.min(2,fav316(p))*C.fav);
 add('traits',tr316(s,'love.date'));
 const fit=fit316(p);add('fit',fit>0?C.fit:fit<0?-C.clash:0);
 const gap=Math.abs((p.age??s.age)-s.age);add('gap',-Math.min(C.gapMax,Math.max(0,gap-C.gapFrom)*C.gapStep));
 add('ageHero',-Math.min(C.ageMax,Math.max(0,s.age-C.ageFrom)*C.ageStep));
 if(p.inner)add('aff',((p.inner.affection??30)-30)/C.aff);
 const r=p.romance18;
 if(r?.dates>0)r.mutual?add('dates',Math.min(3,r.dates)*C.dates):add('miss',-C.miss);
 if(o.invited)add('invited',C.invited);
 if(p.introducer18)add('intro',C.intro);
 add('mood',((s.mood??50)-50)/C.mood);
 const raw=(C.base+sum316(f))*cc316().date;
 return {p:r4_316(cl316(raw,C.min,C.max)),f};
}
function pairOdds316(p){
 const C=C316.pair,f=[],I=p.inner||{},add=(k,v)=>{if(v)f.push([k,v]);};
 const d=p.romance18?.dates||0,ready=ready316(p),st=p.rom316?.pair;
 add('dates',Math.min(3,Math.max(0,d-2))*C.dates);
 add('aff',((I.affection??40)-40)/C.aff);
 add('trust',((I.trust??50)-50)/C.trust);
 add('strain',-Math.max(0,(I.strain??0)-C.strainFrom)/C.strain);
 add('ready',(ready-60)/C.ready);
 add('traits',tr316(p,'love.pair')-tr316(p,'love.slow'));
 add('fit',fit316(p)*C.fit);
 add('fav',Math.min(2,fav316(p))*C.fav);
 if((p.age??30)<C.young)add('young',-C.youngCut);
 if(Math.abs((p.age??s.age)-s.age)>C.gap)add('gap',-C.gapCut);
 if((I.strain??0)<=C316.waitedStrain)add('waited',Math.min(2,st?.w||0)*C.waited);
 add('country',cc316().pair);
 if(ini316(p,'pair')){f.unshift(['asked',1]);return {yes:1,wait:0,f,ini:1};}
 const yes=r4_316(cl316(C.base+sum316(f),C.min,C.max));
 let w=cl316(C.wait.base+((I.affection??40)-40)/C.wait.aff+(ready-60)/C.wait.ready,C.wait.min,C.wait.max);
 if((st?.w||0)>=2)w*=C.wait.again;
 return {yes,wait:r4_316(w),f};
}
function homeGap316(P){
 if(!on316()||typeof prefs2772!=='function')return 0;
 try{
  const a=prefs2772(s)?.home,b=prefs2772(P)?.home;if(!a||!b)return 0;
  let v=0;const C=C316.marry;
  for(const k of ['area','kind','city']){const x=a[k],y=b[k];if(x&&y&&x!=='any'&&y!=='any'&&x!==y)v+=k==='city'?C.homeCity:C.home;}
  return Math.max(C.homeMax,v);
 }catch(e){return 0;}
}
function kids316(P){
 if(!on316()||typeof kidsMismatch2772!=='function')return null;
 try{return kidsMismatch2772(P);}catch(e){return null;}
}
function marryOdds316(P){
 const C=C316.marry,f=[],I=P.inner||{},add=(k,v)=>{if(v)f.push([k,v]);},st=P.rom316?.marry;
 const yrs=Math.max(0,s.year-(P.partnerSince??s.year));
 add('stage',C.stage[Math.min(C.stage.length-1,yrs)]);
 add('cohab',P.cohabit?C.cohab:C.apart);
 add('trust',((I.trust??50)-60)/C.trust);
 add('strain',-Math.max(0,(I.strain??0)-C.strainFrom)/C.strain);
 add('aff',((I.affection??50)-50)/C.aff);
 const wed=cc316().wed[P.gender==='f'?1:0],diff=(P.age??s.age)-wed;
 add('age',diff<C.early[0]?C.early[1]:diff<C.early[2]?C.early[3]:diff>C.late[0]?C.late[1]:0);
 const km=kids316(P);
 add('kids',km?(km.hard?C.kidsHard:C.kidsSoft):0);
 add('home',homeGap316(P));
 if(on316())add('want',C.want[P.want]||0);
 if(on316()&&typeof values2772==='function'){try{const v=values2772(P);add('values',(v.includes('family')?C.values.family:0)+(v.includes('freedom')?C.values.freedom:0));}catch(e){}}
 add('marryTraits',tr316(P,'love.marry')-tr316(P,'love.free'));
 if((I.strain??0)<=C316.waitedStrain)add('waited',Math.min(2,st?.w||0)*C.waited);
 add('country',cc316().marry);
 if(ini316(P,'marry')){f.unshift(['asked',1]);return {yes:1,wait:0,f,km,ini:1};}
 const yes=r4_316(cl316(C.base+sum316(f),C.min,C.max));
 const w=cl316(C.wait.base+((I.trust??50)-60)/C.wait.trust-(I.strain??0)/C.wait.strain+(km?.hard?C.wait.kids:0),C.wait.min,C.wait.max);
 return {yes,wait:r4_316(w),f,km};
}
// Три числа ответа — целые проценты, в сумме 100 (бросок — по точным долям).
function split316(o){const y=Math.round(o.yes*100),w=Math.round((1-o.yes)*o.wait*100);return {Y:String(y),W:String(Math.max(0,w)),X:String(Math.max(0,100-y-w))};}
// Слагаемые одного смысла (черта и готовность, черта и ценность) — одной строкой: берётся более заметное.
const group316={traits:'ready',marryTraits:'values'};
function top316(f,sign){
 const used=new Set(),out=[];
 for(const [k] of f.filter(([,v])=>sign>0?v>.019:v<-.019).sort((a,b)=>sign>0?b[1]-a[1]:a[1]-b[1])){
  const g=group316[k]||k,txt=T316.factor[k]?.[sign>0?0:1];
  if(!txt||used.has(g)||out.includes(txt))continue;
  used.add(g);out.push(txt);if(out.length>=2)break;
 }
 return out;
}
function factors316(p,f){
 const pos=top316(f,1).map(x=>fill316(x,{N:p?.name||''})),neg=top316(f,-1);
 const out=[];
 if(pos.length)out.push(fill316(T316.odds.helps,{L:pos.join(', ')}));
 if(neg.length)out.push(fill316(T316.odds.hurts,{L:neg.join(', ')}));
 return g316(p,out.join(' '));
}
function oddsLine316(kind,o){return fill316(T316.odds[kind],split316(o));}

// ---------- Ответы ----------
function mood316(rows,aff){for(const [from,d] of rows)if((aff??0)>=from)return d;return rows.at(-1)?.[1]||1;}
function moodHit316(d){
 if(!d)return;
 let m=1;try{m=typeof trait2772==='function'&&s.character43?trait2772(s,'people.mood')||1:1;}catch(e){}
 s.mood=Math.max(0,Math.min(100,(s.mood??50)-Math.max(1,Math.round(d*m))));
}
function rec316(key,p,q,until){
 const [title,text]=T316.rec[key];
 log(fill316(title,{N:p.name}),fill316(text,{N:p.name,Q:q,D:since316(until)}),'Отношения',false);
}
function answer316(p,q,extra){
 show(fill316(T316.answerTitle,{N:p.name}),q+(extra?'\n'+extra:''),[{label:T316.ok,fn:()=>{}}]);
}
function fork316(kind,p,ans,o){
 try{
  if(typeof put306!=='function')return;
  put306('ask316',{k:'ask316|'+kind+'|'+p.id+'|'+t316(),by:'player',pick:{ask:kind,ans},alt:[{ans:'yes',pr:Math.round(o.yes*100)}],who:[p.id],w:C316.forks[kind]});
 }catch(e){console.error(e);}
}
function askPair316(id){
 const p=living(id);
 if(!p||s.dead||(typeof relationshipReasons63==='function'&&relationshipReasons63(p).length))return false;
 const o=pairOdds316(p),st=(p.rom316??={}).pair||{},n=st.n||0,r=h316('pair|'+p.id+'|'+t316()+'|'+n);
 if(r<o.yes){delete p.rom316.pair;iniClose316(ini316(p,'pair'));return acceptRelationship63(id);}
 const t=t316(),aff=p.inner?.affection;
 if(r<o.yes+(1-o.yes)*o.wait){
  const P=C316.pause.pairWait,until=t+P[0]+Math.floor(h316('pw|'+p.id+'|'+t)*(P[1]-P[0]+1));
  p.rom316.pair={ans:'wait',t,until,n:n+1,w:(st.w||0)+1,pr:o.yes};
  const q=g316(p,pick316(T316.pairWait,'pwq|'+p.id+'|'+t));
  try{remember(p,'попросил'+(p.gender==='f'?'а':'')+' не торопиться с отношениями');}catch(e){}
  rec316('pairWait',p,q,until);save();answer316(p,q);return true;
 }
 const until=t+C316.pause.pairFriends;
 p.rom316.pair={ans:'friends',t,until,n:n+1,w:st.w||0,pr:o.yes};
 // Как «Остаться друзьями» в прежних окнах: источники «первого шага» (clock.js, everyday.js) его не берут. Снимается в
 // конце паузы (advanceMonth), если поставили его мы.
 if(!p.rejected){p.rejected=true;p.rom316.pair.rej=1;}
 if(p.romance18){p.romance18.mutual=false;p.romance18.dates=0;}
 if(['Знакомый','Знакомство'].includes(p.role))p.role='Друг';
 const q=g316(p,pick316(T316.pairFriends,'pfq|'+p.id+'|'+t));
 moodHit316(mood316(C316.mood.friends,aff));
 try{remember(p,'решили остаться друзьями');}catch(e){}
 rec316('pairFriends',p,q,until);fork316('pair',p,'friends',o);save();answer316(p,q);return true;
}
function marryWhy316(P){return why316(P,'marry');}
function askMarry316(id,baseFn){
 const P=living(id);
 if(!P||s.dead||currentPartner()?.id!==P.id||P.married)return false;
 const w=marryWhy316(P);if(w)return toast(w);
 const o=marryOdds316(P),st=(P.rom316??={}).marry||{},n=st.n||0,r=h316('marry|'+P.id+'|'+t316()+'|'+n);
 if(r<o.yes){
  // «Да»: прежний путь (фамилия, «Теперь в браке») без прежнего порога доверия и напряжения — он теперь внутри шанса.
  const I=P.inner||(P.inner={}),t0=I.trust,s0=I.strain;
  if(!(I.trust>=60))I.trust=60;if(I.strain>45)I.strain=45;
  const q=ini316(P,'marry');
  try{baseFn?.();}finally{I.trust=t0;I.strain=s0;}
  iniClose316(q); // брак оформит окно фамилии после этого вызова
  return true;
 }
 const t=t316(),aff=P.inner?.affection;
 // Главная причина — самое тяжёлое из «дети / жильё / ссоры / недолго вместе».
 const top=o.f.filter(([k,v])=>['kids','home','strain','stage'].includes(k)&&v<-.04).sort((a,b)=>a[1]-b[1])[0]?.[0];
 if(r<o.yes+(1-o.yes)*o.wait){
  const M=C316.pause.marryWait,until=t+M[0]+Math.floor(h316('mw|'+P.id+'|'+t)*(M[1]-M[0]+1));
  P.rom316.marry={ans:'wait',t,until,n:n+1,w:(st.w||0)+1,pr:o.yes};
  const q=g316(P,top&&T316.marryWaitWhy[top]&&h316('mwy|'+P.id+'|'+t)<.7?T316.marryWaitWhy[top]:pick316(T316.marryWait,'mwq|'+P.id+'|'+t));
  moodHit316(C316.mood.marryWait);
  rec316('marryWait',P,q,until);save();answer316(P,q);return true;
 }
 const until=t+C316.pause.marryNo;
 P.rom316.marry={ans:'no',t,until,n:n+1,w:st.w||0,pr:o.yes};
 const q=g316(P,top&&T316.marryNoWhy[top]&&h316('mny|'+P.id+'|'+t)<.7?T316.marryNoWhy[top]:pick316(T316.marryNo,'mnq|'+P.id+'|'+t));
 moodHit316(mood316(C316.mood.marryNo,aff));
 const cause=top==='kids'?'kids':top==='home'?'home':'other';
 try{if(typeof withCause27547==='function')withCause27547(cause,rel,this,[P,{strain:C316.strain.marryNo}]);else rel(P,{strain:C316.strain.marryNo});}catch(e){}
 try{remember(P,'вы сделали предложение — ответ был «нет»');}catch(e){}
 rec316('marryNo',P,q,until);fork316('marry',P,'no',o);save();answer316(P,q);return true;
}

// ---------- Свидания: бросок при планировании ----------
if(R316.planMeeting53)planMeeting53=function(id,kind,...a){
 const p=living(id),cfg=typeof meetingKinds53==='object'?meetingKinds53[kind]:null;
 if(!dateFor316(p,cfg)||meetingWhy53(p,kind).length)return R316.planMeeting53.call(this,id,kind,...a);
 // Согласие прийти: прежняя формула, бросок h2752 (позвали сами — всегда да).
 const acc=accept316(p),r=h316('acc|'+p.id+'|'+t316());
 if(r>=acc){p.meetingAfter53=t316()+2;log('В этот раз не получилось',p.name+' не принимает приглашение. Расходов нет.','Общение');save();return false;}
 return once316([0],()=>R316.planMeeting53.call(this,id,kind,...a));
};
if(R316.task16)task16=function(kind){
 const t=R316.task16.apply(this,arguments);
 try{
  const T=t&&t.kind===kind?t:s?.clock?.tasks?.at(-1);
  if(T&&T.kind==='romanceDate18'&&!T.rom316){
   const p=typeof candidate18==='function'?candidate18(T.candidateId):null;
   if(p&&!living(p.id)){
    // Шанс — прежний (формула startDate18), бросок — h2752 вместо Math.random.
    const pr=Number.isFinite(T.probability)?T.probability:date18Chance316(p),roll=r4_316(h316('spark|'+p.id+'|'+t316()));
    T.probability=pr;T.roll=roll;T.outcomeRoll=r4_316(h316('out|'+p.id+'|'+t316()));T.rom316={pr,roll,ok:roll<pr};
   }
  }
  if(T&&T.kind==='meeting53'&&!T.rom316){
   const p=living(T.person53),cfg=typeof meetingKinds53==='object'?meetingKinds53[T.meeting53]:null;
   if(dateFor316(p,cfg)){
    const inv=invited316(p),o=spark316(p,{invited:inv}),roll=r4_316(h316('spark|'+p.id+'|'+t316()+'|'+(p.romance18?.dates||0)));
    T.rom316={pr:o.p,roll,ok:roll<o.p};
    if(inv){T.rom316.inv=1;inv316=null;}
   }
  }
 }catch(e){console.error(e);}
 return t;
};
// Знакомство из поиска (romanceDate18): прежние броски Math.random не тратятся, шанс и бросок ставит обёртка task16
// (и когда задачу откладывает окно «Неделя не сходится» — она создаётся потом тем же task16).
if(R316.startDate18)startDate18=function(id,style,...a){
 if(living(id))return R316.startDate18.call(this,id,style,...a);
 return once316([.5,.5],()=>R316.startDate18.call(this,id,style,...a));
};
// Итог свидания со знакомым: взаимность — по броску (romance63 ставил всегда «да»), хвост к записи о встрече.
if(R316.finishTask)finishTask=function(t,...a){
 const go=!!(t&&t.kind==='meeting53'&&t.rom316&&!['cancelled','completed','paused'].includes(t.state));
 const head=s?.log?.[0];
 if(go)window.__meet277mLast=null;
 const out=R316.finishTask.call(this,t,...a);
 if(!go||t.state!=='completed')return out;
 try{
  const p=living(t.person53);
  if(!p||currentPartner()?.id===p.id)return out;
  p.romance18??={dates:0,mutual:false,after:0};
  p.romance18.mutual=!!t.rom316.ok;
  const cfg=meetingKinds53[t.meeting53],i=head?s.log.indexOf(head):s.log.length,added=s.log.slice(0,i<0?0:i);
  const e=added.find(x=>x&&x.title===cfg?.name&&String(x.text||'').includes(p.name));
  // Хвост — по паре «исход встречи 277m × искра»: после плохого вечера — без «было приятно» и «симпатия взаимна».
  const L=window.__meet277mLast,tier=L&&L.pid===p.id?L.tier:'good',ok=!!t.rom316.ok;
  const list=ok?(tier==='bad'?T316.sparkYesBad:tier==='meh'?T316.sparkYesMeh:T316.sparkYes):(tier==='bad'||tier==='meh'?T316.sparkNoFlat:T316.sparkNo);
  if(e)e.text=String(e.text||'').trim()+' '+pick316(list,'tail|'+t.id);
  save();
 }catch(e){console.error(e);}
 return out;
};

// ---------- Паузы и причины ----------
if(R316.relationshipReasons63)relationshipReasons63=function(p,...a){
 const why=R316.relationshipReasons63.call(this,p,...a);
  try{if(p&&p.alive&&s.age>=18&&p.age>=18){
  const w=why316(p,'pair'),L=Array.isArray(why)&&p.rom316?.pair?.rej?why.filter(x=>!/выбрал остаться знакомыми/.test(x)):why;
  if(w&&Array.isArray(L)&&!L.includes(w))return [...L,w];
  return L;
 }}catch(e){}
 return why;
};
if(R316.romanceEligible18)romanceEligible18=function(p,...a){return R316.romanceEligible18.call(this,p,...a)&&!friends316(p);};
if(R316.meetingWhy53)meetingWhy53=function(p,kind,...a){
 const why=R316.meetingWhy53.call(this,p,kind,...a);
 try{const cfg=meetingKinds53[kind];if(p&&(cfg?.romantic||cfg?.intimate)&&friends316(p)){const w=why316(p,'pair');if(w&&!why.includes(w))return [...why,w];}}catch(e){}
 return why;
};
// Инициатива брака от партнёра — тот же шанс, что «да» на ваше предложение (marryOdds316), вместо жёсткого порога
// «доверие ≥ 60, напряжение ≤ 45»: бросок h2752 на месяц, чистое чтение.
if(R316.initiativeWhy68)initiativeWhy68=function(p,kind,...a){
 const w=R316.initiativeWhy68.call(this,p,kind,...a);
 if(kind!=='marry')return w;
 if(w&&w!=='Нет готовности к браку')return w;
 try{
  if(!p||p.married||s.people.some(x=>x.married&&x.alive!==false)/* 275.80 */)return w;
  if(pause316(p,'marry'))return 'Нет готовности к браку';
  const o=marryOdds316(p);
  return h316('ini|marry|'+p.id+'|'+t316())<o.yes?'':'Нет готовности к браку';
 }catch(e){return w;}
};

// ---------- Окна: числа на кнопках ----------
function patch316(re,sp){
 // Подсказки кнопок свиданий — после всех обёрток show (концерт, кино, выставка переписывают подсказку): дописываем в DOM.
 try{
  const d=document.querySelector('#modal');if(!d?.open||!re.test(d.querySelector('h2')?.textContent||''))return;
  const names=new Set(Object.values(meetingKinds53).filter(c=>c.romantic).map(c=>c.name));
  const tail=' · '+fill316(T316.odds.hintDate,{S:pct316(sp)});
  for(const b of d.querySelectorAll('.options button:not([disabled])')){
   const label=(b.firstChild?.textContent||'').trim();if(!names.has(label))continue;
   let sm=b.querySelector('small');if(!sm){sm=document.createElement('small');b.appendChild(sm);}
   if(!sm.textContent.includes(tail.trim()))sm.textContent=(sm.textContent||'').replace(/\s+$/,'')+(sm.textContent?tail:tail.slice(3));
  }
 }catch(e){}
}
function withShow316(match,edit,fn){
 const old=show;let done=false;
 show=function(title,text,opts,...r){
  if(!done&&match(String(title||''))){done=true;try{const x=edit(String(title||''),text,opts||[]);if(x){text=x.text;opts=x.opts;}}catch(e){console.error(e);}}
  return old.call(this,title,text,opts,...r);
 };
 try{return fn();}finally{show=old;}
}
// Окно «Встречи · Имя» (social255): у пункта «Свидания» — оба числа; список свиданий (meetingList255) — строка в тексте и
// «симпатия N%» на кнопках. Прежнее окно «Пригласить · Имя» (meetings53, если social255 нет) — так же.
function dateLine316(p){return fill316(T316.odds.date,{A:pct316(accept316(p)),S:pct316(spark316(p,{invited:invited316(p)}).p)});}
function dateOn316(p){return dateFor316(p,{romantic:true})&&!friends316(p)&&!(typeof meetingWhy53==='function'&&meetingWhy53(p,'dateWalk').length);}
if(R316.meetingsMenu53)meetingsMenu53=function(id,...a){
 const p=living(id);
 if(!dateOn316(p))return R316.meetingsMenu53.call(this,id,...a);
 const line=dateLine316(p),sp=spark316(p,{invited:invited316(p)}).p;
 const out=withShow316(t=>/^(Пригласить|Встречи) · /.test(t),(t,text,opts)=>/^Пригласить · /.test(t)?{text:(text?text+'\n':'')+line,opts}:{text,opts:opts.map(o=>o&&o.label==='Свидания'&&!o.disabled?{...o,hint:(o.hint?o.hint+' · ':'')+line.replace(/^Свидание: /,'').replace(/\.$/,'')}:o)},()=>R316.meetingsMenu53.call(this,id,...a));
 patch316(/^Пригласить · /,sp);
 return out;
};
R316.meetingList255=typeof meetingList255==='function'?meetingList255:null;
if(R316.meetingList255)meetingList255=function(id,romantic,...a){
 const p=living(id);
 if(!romantic||!dateOn316(p))return R316.meetingList255.call(this,id,romantic,...a);
 const line=dateLine316(p),sp=spark316(p,{invited:invited316(p)}).p;
 const out=withShow316(t=>t==='Свидания',(t,text,opts)=>({text:(text?text+'\n':'')+line,opts}),()=>R316.meetingList255.call(this,id,romantic,...a));
 patch316(/^Свидания$/,sp);
 return out;
};
if(R316.dateMenu53)dateMenu53=function(id,...a){
 const q=living(id);
 if(q){
  if(!dateOn316(q))return R316.dateMenu53.call(this,id,...a);
  const line=dateLine316(q),sp=spark316(q,{invited:invited316(q)}).p;
  const out=withShow316(t=>/^Свидание · /.test(t),(t,text,opts)=>({text:(text?text+'\n':'')+line,opts}),()=>R316.dateMenu53.call(this,id,...a));
  patch316(/^Свидание · /,sp);
  return out;
 }
 const p=typeof candidate18==='function'?candidate18(id):null;
 if(!p||s.age<18)return R316.dateMenu53.call(this,id,...a);
 const sp=date18Chance316(p),line=fill316(T316.odds.dateNew,{S:pct316(sp)});
 const out=withShow316(t=>/^Свидание · /.test(t),(t,text,opts)=>({text:(text?text+'\n':'')+line,opts}),()=>R316.dateMenu53.call(this,id,...a));
 patch316(/^Свидание · /,sp);
 return out;
};
// Окно «Уже знакомы» (из поиска → «Продолжить с человеком из контактов»): у «Встретиться · Имя» — оба числа, «Обсудить
// отношения · Имя» в паузе — серая с причиной, иначе — три числа ответа.
function contacts316(t,text,opts){
 return {text,opts:opts.map(o=>{
  if(!o||o.disabled)return o;
  const m=/^(Встретиться|Обсудить отношения) · (.+)$/.exec(o.label||'');if(!m)return o;
  const p=(s.people||[]).find(x=>x&&x.alive&&x.name===m[2]);if(!p)return o;
  if(m[1]==='Встретиться')return dateOn316(p)?{...o,hint:(o.hint?o.hint+' · ':'')+dateLine316(p).replace(/^Свидание: /,'').replace(/\.$/,'')}:o;
  const why=typeof relationshipReasons63==='function'?relationshipReasons63(p):[];
  return why.length?{...o,disabled:true,hint:why[0]}:{...o,hint:oddsLine316('pair',pairOdds316(p))};
 })};
}
if(R316.romanceSearch18)romanceSearch18=function(...a){
 const pool=s?.romance18?.pool||[];
 if(s.age<18)return R316.romanceSearch18.apply(this,a);
 return withShow316(t=>t==='Романтический поиск'||t==='Знакомства на стороне',(t,text,opts)=>({text,opts:opts.map(o=>{
  if(o&&/^Продолжить с человеком из контактов/.test(o.label||'')&&typeof o.fn==='function'){const fn=o.fn;return {...o,fn:(...x)=>withShow316(t=>t==='Уже знакомы',contacts316,()=>fn(...x))};}
  const p=pool.find(c=>o&&o.label===c.name+' · '+years(c.age));
  return p&&!o.disabled?{...o,hint:(o.hint?o.hint+' · ':'')+fill316(T316.odds.hintDate,{S:pct316(date18Chance316(p))})}:o;
 })}),()=>R316.romanceSearch18.apply(this,a));
};
function pairOpt316(p,o){
 const odds=pairOdds316(p);
 return {...o,hint:oddsLine316('pair',odds)};
}
if(R316.relationshipMenu63)relationshipMenu63=function(id,...a){
 const p=living(id);
 if(!p||s.age<18||!(p.age>=18)||currentPartner())return R316.relationshipMenu63.call(this,id,...a);
 return withShow316(t=>/^Предложить встречаться · /.test(t),(t,text,opts)=>{
  const why=relationshipReasons63(p);if(why.length)return null;
  const odds=pairOdds316(p),fx=factors316(p,odds.f);
  return {text:(text||'')+(fx?'\n'+fx:''),opts:opts.map(o=>o&&o.label==='Предложить встречаться'&&!o.disabled?{...o,hint:oddsLine316('pair',odds)}:o)};
 },()=>R316.relationshipMenu63.call(this,id,...a));
};
if(R316.proposeRelationship18)proposeRelationship18=function(id,...a){
 const p=living(id);
 if(!p||s.age<18||!(p.age>=18)||currentPartner())return R316.proposeRelationship18.call(this,id,...a);
 return withShow316(t=>/^Обсудить отношения · /.test(t),(t,text,opts)=>{
  const odds=pairOdds316(p),fx=factors316(p,odds.f);
  return {text:(text||'')+(fx?'\n'+fx:''),opts:opts.map(o=>o&&o.label==='Предложить встречаться'?{...o,hint:oddsLine316('pair',odds),fn:()=>askPair316(id)}:o)};
 },()=>R316.proposeRelationship18.call(this,id,...a));
};
if(R316.relationshipAction63)relationshipAction63=function(p,...a){
 const r=R316.relationshipAction63.call(this,p,...a);
 try{if(r&&r.label==='Предложить встречаться'&&p&&s.age>=18&&p.age>=18&&!currentPartner()&&!relationshipReasons63(p).length)return {...r,hint:oddsLine316('pair',pairOdds316(p))};}catch(e){}
 return r;
};
if(R316.marriageDialog)marriageDialog=function(id,...a){
 const P=living(id);
 if(!P||P.married||currentPartner()?.id!==P.id)return R316.marriageDialog.call(this,id,...a);
 return withShow316(t=>/^Предложить брак · /.test(t),(t,text,opts)=>{
  const why=marryWhy316(P),odds=marryOdds316(P),fx=why?'':factors316(P,odds.f);
  return {text:(text||'')+(fx?'\n'+fx:''),opts:opts.map(o=>{
   if(!o||o.label!=='Сделать предложение'||o.disabled)return o;
   if(why)return {...o,disabled:true,hint:why};
   const base=o.fn;
   return {...o,hint:oddsLine316('marry',odds),fn:()=>askMarry316(id,base)};
  })};
 },()=>R316.marriageDialog.call(this,id,...a));
};

// ---------- «Позвали сами»: окно приглашения и инициатива ----------
if(R316.resolvePending)resolvePending=function(...a){
 const q=s?.pending?.[0];
 if(q?.type!=='romance')return R316.resolvePending.apply(this,a);
 // Окно приглашения узнаётся по типу очереди ('romance'), а не по заголовку (fixes2755 переименовывает: «Имя зовёт на выставку»).
 return withShow316(()=>true,(t,text,opts)=>opts.some(o=>o&&o.label==='Запланировать встречу')?{text,opts:opts.map(o=>o&&o.label==='Запланировать встречу'&&typeof o.fn==='function'?{...o,fn:(...x)=>{inv316={id:q.id,t:t316()};return o.fn(...x);}}:o)}:null,()=>R316.resolvePending.apply(this,a));
};
if(R316.respondInitiative68)respondInitiative68=function(id,accept,...a){
 const q=accept&&typeof initiatives68==='function'?initiatives68().offers.find(x=>x.id===id):null;
 if(q?.kind!=='date')return R316.respondInitiative68.call(this,id,accept,...a);
 inv316={id:q.person,t:t316()};
 return R316.respondInitiative68.call(this,id,accept,...a);
};

// ---------- «Ожидают ответа»: вернуться к разговору ----------
function items316(){
 const out=[];
 if(!s||s.dead||!Array.isArray(s.people))return out;
 const t=t316(),life=C316.pause.item,P=currentPartner();
 for(const p of s.people){
  if(!p?.alive||!p.rom316)continue;
  for(const kind of ['pair','marry']){
   const st=p.rom316[kind];
   if(!st||st.ans!=='wait'||t<st.until||t>=st.until+life)continue;
   if(kind==='pair'&&(P||!(p.age>=18)||s.age<18||!(typeof relationshipContact63!=='function'||relationshipContact63(p))))continue;
   if(kind==='marry'&&(P?.id!==p.id||p.married))continue;
   const [title,note]=T316.item[kind];
   const it={ref:{kind:'rom316',id:kind+':'+p.id},q:{person:p.id,kind,status:'offered'},title:fill316(title,{N:p.name}),note,expires:st.until+life};
   if(typeof snoozed270==='function'&&snoozed270(it.ref,it.q))continue;
   out.push(it);
  }
 }
 return out;
}
if(R316.decisionItems24)decisionItems24=function(...a){
 const list=R316.decisionItems24.apply(this,a);
 try{
  const add=items316();
  if(!Array.isArray(list)||!add.length)return list;
  const i=list.findIndex(x=>x?.ref?.kind==='thought2771');
  return i>=0?[...list.slice(0,i),...add,...list.slice(i)]:[...list,...add];
 }catch(e){console.error(e);return list;}
};
if(R316.decisionRecord24)decisionRecord24=function(ref,...a){
 if(ref?.kind!=='rom316')return R316.decisionRecord24.call(this,ref,...a);
 const [kind,person]=String(ref.id).split(':');return {person,kind,status:'offered'};
};
if(R316.decisionActive24)decisionActive24=function(ref,...a){return ref?.kind==='rom316'?items316().some(i=>i.ref.id===ref.id):R316.decisionActive24.call(this,ref,...a);};
if(R316.openDecision24)openDecision24=function(kind,id,...a){
 if(kind!=='rom316')return R316.openDecision24.call(this,kind,id,...a);
 const [k,pid]=String(id).split(':');
 return k==='marry'?marriageDialog(pid):relationshipMenu63(pid);
};
if(R316.dismissKind59)dismissKind59=function(ref,...a){return ref?.kind==='rom316'?(decisionActive24(ref)?'snooze':null):R316.dismissKind59.call(this,ref,...a);};
if(R316.topic270)topic270=function(ref,q,...a){return ref?.kind==='rom316'?'rom316:'+String(ref.id).split(':')[1]:R316.topic270.call(this,ref,q,...a);};

// ---------- Конец паузы «останемся друзьями»: снять p.rejected, если его ставили мы ----------
if(R316.advanceMonth)advanceMonth=function(...a){
 const out=R316.advanceMonth.apply(this,a);
 try{for(const p of s?.people||[]){const st=p?.rom316?.pair;if(st?.rej&&t316()>=st.until){p.rejected=false;delete st.rej;}}}catch(e){console.error(e);}
 return out;
};

// ---------- Продолжение 274: ответы прежнему герою новому не мешают ----------
if(R316.transformLife274)transformLife274=function(F,O,...rest){
 const out=R316.transformLife274.call(this,F,O,...rest);
 try{if(F&&F!==O)for(const p of F.people||[])if(p&&p.rom316)delete p.rom316;}catch(e){console.error(e);}
 return out;
};

// ---------- Финал 309: отказ — развилка с судьбой человека ----------
if(typeof finaleForkTexts309==='object')finaleForkTexts309.ask316=T316.fork;
if(R316.forkView309)forkView309=function(L,r,...a){
 if(r?.kind!=='ask316')return R316.forkView309.call(this,L,r,...a);
 const ask=r.pick?.ask==='marry'?'marry':'pair';
 // Судьба человека — как у отказа от его предложения ('ini'): та же строка «что было бы».
 const v=R316.forkView309.call(this,L,{...r,kind:'ini',pick:{no:ask}},...a);
 if(!v)return null;
 try{
  const id=r.who?.[0],q=typeof inW309==='function'?inW309(L,id):null,P=L.byId?.get?.(id);
  const N=q?.hero?q.hero.name:q?.name||P?.name||'';if(!N)return null;
  const pm=(q?.gender||P?.gender)==='m';
  v.pick=typeof f309sex==='function'?f309sex(fill316(T316.fork[ask],{N}),L.male,pm):fill316(T316.fork[ask],{N});
 }catch(e){return null;}
 return v;
};
