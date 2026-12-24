'use strict';
// 354 «Айдол: Корея» (просьба владелицы №89; решения 12.12 и 17.12 — docs/handoff/owner-requests-2511.md #89). Тексты —
// idol354-data.js (приняты владелицей 17.12, копия — docs/plans/idol/texts-354.md). Первая пачка — только Корея: в
// таблице idol354Country у всех 25 стран явно сказано, есть ли путь ('yes' — kr, 'later' — следующие пачки, 'no').
//
// Одно состояние s.idol {v, stage: audition/trainee/debut/artist/ex (и 'carry' — до первого месяца после продолжения
// 274), cc, sk — ключ карьеры для зерна, agency, rank, debt, contract, g — группа, pause, tr, au, seen, end}. Без сцены
// (окна или месяца) не меняется; отрисовка не пишет; случайные числа игры не тратятся (h2752; новые люди — calm354).
//
// 1. Прослушивание: подростку 11–16 в Корее, который живёт с родителями и тянется к музыке или сцене, раз в месяц
//    приходит визитка (au-01). Дальше цепочка окон au-02…au-06 и tr-01 (контракт трейни); шанс на кнопке = исход.
// 2. Трейни: обязательство недели 276 (зал поверх школы, строка «Зал · Агентство»), «общежитие» — только режим в карточке:
//    жильё героя не меняется (живёт «у родителей» для денег 301 и опеки), долг за обучение копит агентство, не вы.
//    Место в списке — чистый шаг trStep354 (тот же у месяца и у стенда sim354): ранг, отбор в группу (db-01), продление
//    контракта (tr-09), предел 19 лет. Около 12% подписавших дебютируют (стенд — verify354_idol.js).
// 3. Дебют и артист: группа — маленький список людей мира (calm354), популярность — чистая pop354(t), доход и долг —
//    inc354(t)/pay354(t): строки «Гонорары» и «Долг агентству» (внутренние строки 282), monthlyBudget, зачисление в начале
//    расчёта месяца — прогноз = факт. Долг гасится из дохода (доля take), остаток при конце пути списывается.
// 4. Служба 333: парню-артисту в Корее окно «Повестка» 333 открывается как ct-06 (идти в срок, отсрочка — только пока группа
//    выступает, «сначала альбом», поговорить с группой); пока служит — группа на паузе, срок контракта заморожен
//    (until сдвигается, долг не растёт и не гасится); после службы — ct-07. Служит другой участник — только запись.
// 5. Скандалы — свои, редкие (не удары 334): sc-01…sc-06, фото — только с 16 лет и при партнёре.
// 6. «Бывший трейни» — сцены ex взрослому; сторона родителя pa — ребёнку героя 11–16 в Корее (его путь — p.idol354).
// Под navigator.webdriver без window.__idol354On всё выключено. Продолжение 274 — s.idol снимается, наследник, который сам
// был трейни (p.idol354), получает своё состояние в первом месяце.

const B354={};
for(const k of ['autonomousMonth','monthlyBudget','monthlyFinance','schedule23','week276','healthCeiling259','idleNow305','gapMonths299',
 'overNow2811','working2811','transformLife274','actionCatalog24','candidateList2771','still2771','acts2771','facts309','studying333','drWin333',
 'owner283','items27576'])
 B354[k]=typeof window[k]==='function'?window[k]:null;
const C354=idol354Cfg,T354=idol354T,SC354=idol354T.sc,U354=idol354T.ui,A354=idol354T.add;

// ---------- Общее ----------
function on354(){try{return !(typeof navigator!=='undefined'&&navigator.webdriver)||!!window.__idol354On;}catch(e){return true;}}
function t354(){return s?.clock?.ticks??0;}
function fin354(x,d=0){x=Number(x);return Number.isFinite(x)?x:d;}
function cl354(x,a,b){return Math.max(a,Math.min(b,x));}
function h354(k){return typeof h2752==='function'?h2752('354|'+k):.5;}
function r2_354(x){return Math.round(cl354(fin354(x),0,1)*100)/100;}
function pct354(p){return String(Math.round(r2_354(p)*100));}
function pick354(list,k){return Array.isArray(list)&&list.length?list[Math.floor(h354(k)*list.length)%list.length]:list;}
function span354(lo,hi,k){return lo+Math.floor(h354(k)*(hi-lo+1));}
// Свой генератор на время вызова (новые люди, rel): ход жизни тот же, что без 354.
function calm354(key,fn){
 const keep=Math.random;let a=Math.floor(h354('calm|'+key)*4294967296)>>>0;
 Math.random=function(){a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return((t^(t>>>14))>>>0)/4294967296;};
 try{return fn();}finally{Math.random=keep;}
}
function z354(){return s?.idol&&s.idol.v===354?s.idol:null;}
function given354(p){if(!p)return '';try{if(typeof given27536==='function'){const g=given27536(p);if(g)return g;}}catch(e){}return String(p.name||'').split(' ')[0]||'';}
function role354(p){const R=U354.roles[p?.role];return R||{R:given354(p),r:given354(p)};}
function plural354(n,f){n=Math.abs(Math.round(n));const a=n%10,b=n%100;return n+' '+(a===1&&b!==11?f[0]:a>=2&&a<=4&&(b<12||b>14)?f[1]:f[2]);}
function date354(t){try{if(typeof month273==='function'&&typeof monthOf273!=='undefined')return month273(t,monthOf273);return typeof dateLabel86==='function'?String(dateLabel86(t)).toLowerCase():String(t);}catch(e){return String(t);}}
function money354(v){return typeof money==='function'?money(v):String(Math.round(v));}
function wd354(){try{return !!navigator.webdriver;}catch(e){return false;}}
// [м|ж] — герой; <м|ж> — человек окна (o.P, или пол o.pf); {N} {K} {A} {B} {X} {Z} {V} {D}; {R}/{r}, {R2}/{r2} — роли.
function fill354(text,o={}){
 const P=o.P||null,pf=o.pf!=null?!!o.pf:P?.gender==='f',R=o.R?role354(o.R):null,R2=o.R2?role354(o.R2):null,z=z354();
 const tok={A:o.A??z?.agency??'',B:o.B??z?.g?.name??'',N:o.N??(P?given354(P):''),K:o.K??'',X:o.X??'',Z:o.Z??'',V:o.V??'',D:o.D??'',
  R:R?R.R:'',r:R?R.r:'',R2:R2?R2.R:'',r2:R2?R2.r:''};
 return String(text??'')
  .replace(/\[([^\[\]|]*)\|([^\[\]|]*)\]/g,(m,a,b)=>s?.gender==='f'?b:a)
  .replace(/<([^<>|]*)\|([^<>|]*)>/g,(m,a,b)=>pf?b:a)
  .replace(/\{([A-Za-z]\d?)\}/g,(m,k)=>tok[k]==null?m:String(tok[k]));
}
// Класс записи — по зерну данных, через контекст режиссёра 277 (правила fn:'idol354…' в director277-data.js).
const cls354={must:'idol354m',answer:'idol354a',important:'idol354i',ordinary:'idol354o',sketch:'idol354s'};
function rec354(r,o={}){
 if(!r)return false;
 const [c,title,text]=r,tok=cls354[c]||'idol354o',head=s.log?.[0],on=typeof ctx277!=='undefined'&&Array.isArray(ctx277);
 if(on)ctx277.push(tok);
 try{log(fill354(title,o),fill354(text,o),'Агентство',c==='must'||c==='important');}catch(e){console.error(e);}
 finally{if(on){const i=ctx277.lastIndexOf(tok);if(i>=0)ctx277.splice(i,1);}}
 return !!s.log?.length&&s.log[0]!==head;
}
function mood354(d){if(typeof s.mood==='number')s.mood=cl354(s.mood+d,0,100);}
function fat354(d){if(s.clock&&typeof s.clock.fatigue==='number')s.clock.fatigue=cl354(s.clock.fatigue+d,0,100);}
function rel354(p,d,key){if(!p||p.alive===false||typeof rel!=='function')return;calm354('rel|'+key+'|'+p.id+'|'+t354(),()=>{try{rel(p,d);}catch(e){console.error(e);}});}
function freq354(){try{return typeof freq277==='function'?freq277('idol354'):1;}catch(e){return 1;}}
function costY354(cc){try{return fin354(countries[cc]?.cost);}catch(e){return 0;}}
function wageM354(cc){try{return fin354(countries[cc]?.wage)/12;}catch(e){return 0;}}
// Зарплата страны в год тика t (индекс 294 — по s.year): доход месяца t не зависит от того, откуда его считают
// (месяц, строка, прогноз at27514 и прошлые месяцы внутри pay354).
function wageAt354(cc,t){
 if(!s?.clock)return wageM354(cc);
 const Y=fin354(s.year)+Math.floor((fin354(s.clock.month)+t-fin354(s.clock.ticks))/12),keep=s.year;
 if(Y===keep)return wageM354(cc);
 try{s.year=Y;return wageM354(cc);}finally{s.year=keep;}
}
function country354(cc){return idol354Country[cc]||{path:'no'};}
// 448: страна пути (у Кореи и старых сохранений без z.cc — 'kr'); движок 354 ведёт и агентские страны 448, когда они включены.
function cc354(z){return z&&z.cc&&idol354Country[z.cc]?z.cc:'kr';}
function eng354ok(C){return !C.engine||C.engine===354||(C.engine===448&&C.kind==='agency'&&typeof agencyOn448==='function'&&agencyOn448());}
function parents354(){try{return typeof homeParents298==='function'?homeParents298():[];}catch(e){return [];}}
function traits354(p){try{return typeof traitIds289==='function'?traitIds289(p):p?.character43?.ids||[];}catch(e){return [];}}
function members354(z=z354()){return (z?.g?.m||[]).map(id=>s.people.find(p=>p.id===id)).filter(p=>p&&p.alive!==false);}
function person354(id){return id?s.people.find(p=>p.id===id&&p.alive!==false)||null:null;}

// ---------- Окна очереди ----------
// Цепочка (прослушивание, контракты, дебют, служба, суд, сторона родителя) — класс «ответ» (тип idol354), зарисовки и
// мелкие сцены — «обычное» (idolx354: шлюз может не пропустить). Поле сцены — q.kind (same277 различает), человек — q.n.
const chain354=new Set(['au01','au02','au04','au06','tr01','tr09','tr10','db03','db05','ct01','ct04','ct05','ct07','sc01','sc02','sc03','sc04','sc05','sc06','pa01','pa02','pa03']);
function type354(k){return chain354.has(k)?'idol354':'idolx354';}
function isQ354(q){return /^idolx?354$/.test(String(q?.type||''));}
function waiting354(k){
 const m=q=>isQ354(q)&&(k==null||q.kind===k);
 return (s.pending||[]).some(m)||(s.director277?.g?.held||[]).some(h=>m(h?.q));
}
function push354(k,o={}){
 if(waiting354(k))return false;
 s.pending.push({type:type354(k),kind:k,t:t354(),...o});
 // Когда окно ставили (не когда показали): обычное окно шлюз может не пропустить — повтор по своей паузе, а не каждый месяц.
 try{const z=z354();if(z)(z.tried??={})[k]=t354();}catch(e){}
 return true;
}
// Ждём ответа (z.wait) и что дальше (z.next): сцена не открылась за C354.next месяцев — ответ по умолчанию.
function wait354(z,k,o={}){z.wait={k,t:t354(),n:o.n??null};}
function next354(z,k,at,o={}){
 // Уже ждёт другое окно (суд, извинение) — встаёт в очередь, а не затирает его.
 if(z.next&&z.next.k!==k){const q=(z.nq??=[]);if(!q.some(x=>x.k===k))q.push({k,at,...o});return;}
 z.next={k,at,...o};
}

// ---------- Таланты и шансы ----------
function interest354(){
 let v=0;const H=s.hobbies||{};
 for(const k of ['music','theatre'])if(H[k])v=Math.max(v,.6+Math.min(.4,fin354(H[k].sessions)/20));
 try{for(const m of (s.clubs19?.memberships||[]))if(m&&m.status==='active'&&/^(theatre|stage67|puppets67|rhythm67)$/.test(m.type))v=Math.max(v,.7);}catch(e){}
 return v;
}
function talent354(z){
 const C=C354.talent,H=s.hobbies||{},ids=traits354(s);
 let v=C.base+C.seed*h354('tau|'+z.sk);
 const mus=H.music||H.theatre;
 if(mus)v+=C.hobby*Math.min(1,(fin354(mus.sessions)+fin354(mus.interest)/20)/12);
 try{if((s.clubs19?.memberships||[]).some(m=>m&&m.status==='active'&&/^(theatre|stage67|puppets67|rhythm67)$/.test(m.type)))v+=C.club;}catch(e){}
 if(ids.includes('trait-13'))v+=C.trait;
 if(ids.includes('trait-35')||ids.includes('trait-31'))v+=C.trait*.6;
 if(ids.includes('trait-32'))v-=C.trait;
 if(z.au?.prep!=null)v+=fin354(C.prep[z.au.prep]);
 return Math.round(cl354(v,0,1)*1000)/1000;
}
// Как родитель смотрит на агентство (au-02): по чертам; «строгий» тип 289 — «против».
function stance354(p){
 const ids=traits354(p);
 if(['trait-01','trait-41','trait-03'].some(x=>ids.includes(x)))return 'for';
 if(['trait-02','trait-37'].some(x=>ids.includes(x)))return 'against';
 try{if(typeof parentType289==='function'&&parentType289(p)==='strict')return 'against';}catch(e){}
 if(['trait-43','trait-39'].some(x=>ids.includes(x)))return 'care';
 if(['trait-06','trait-10'].some(x=>ids.includes(x)))return 'money';
 return '_';
}
function allow354(z,P1,P2){
 const A=C354.au.allow,one=p=>{const k=stance354(p);return fin354(A[k],A._)+(k==='money'&&z.au?.asked?C354.au.asked:0);};
 const ps=[P1,P2].filter(Boolean);
 return ps.length?ps.reduce((n,p)=>n+one(p),0)/ps.length:A._;
}

// ---------- Трейни: чистый шаг месяца (тот же у стенда sim354) ----------
// z — состояние (у стенда — копия), t — тик месяца, ctx {age, fat}. Возвращает события {lu: sel/out/res, ren: ok/no/age}.
function trStep354(z,t,ctx){
 const C=C354.tr,T=z.tr,ev={};
 const tgt=C.target[0]+C.target[1]*fin354(z.tau,.5)+(fin354(T.extra,-1)>=t?C.extra:0)+(T.diet&&fin354(T.diet.until,-1)>=t?C.diet*fin354(T.diet.lvl):0)-(fin354(ctx.fat)>=80?C.tired:0);
 z.rank=Math.round(cl354(fin354(z.rank,40)+C.k*(tgt-fin354(z.rank,40))+(h354(z.sk+'|r|'+t)-.5)*C.noise,0,100)*10)/10;
 if(t===T.lu){
  if(fin354(ctx.age)>=C.debAge){
   const x=Math.max(0,(z.rank-C.cut)/(100-C.cut)),p=Math.min(.9,C.pa+C.pb*Math.pow(x,C.pe)+(T.res?C.res:0)),u=h354(z.sk+'|lu|'+t);
   ev.lu=u<p?'sel':u<p+C.pres?'res':'out';T.res=ev.lu==='res'?1:0;ev.p=p;
  }
  T.lu=t+span354(C.lu[0],C.lu[1],z.sk+'|lu2|'+t);
 }
 if(t===T.ren&&ev.lu!=='sel'){
  let ok;
  if(fin354(ctx.age)>=C.age+(T.res?1:0)){ok=false;ev.why='age';}
  else ok=h354(z.sk+'|ren|'+t)<(T.dec&&T.dec.t===t?T.dec.p:renewP354(z.rank));
  ev.ren=ok?'ok':'no';T.dec=null;T.ren=t+12;
 }
 return ev;
}
function renewP354(r){for(const [lim,p] of C354.tr.drop)if(r<lim)return 1-p;return 1;}
// Стенд: одна карьера трейни без окон (ответы по умолчанию). Для калибровки доли дебюта и теста.
function sim354(key,o={}){
 const tau=o.tau??(.3+.45*h354('simtau|'+key)+.1*h354('simtau2|'+key));
 let age=o.age??(12+Math.floor(h354('simage|'+key)*5)+h354('simage2|'+key)),t=1000;
 const z={sk:'sim|'+key,tau,rank:C354.tr.r0[0]+C354.tr.r0[1]*tau+(h354('simr|'+key)-.5)*C354.tr.r0[2],tr:{sign:t,lu:t+span354(C354.tr.lu0[0],C354.tr.lu0[1],'simlu|'+key),ren:t+12,res:0}};
 for(let m=1;m<=180;m++){
  t++;age+=1/12;
  const ev=trStep354(z,t,{age,fat:0});
  if(ev.lu==='sel')return {deb:1,m,age:Math.round(age*10)/10};
  if(ev.ren==='no')return {deb:0,m,age:Math.round(age*10)/10,why:ev.why||'ren'};
 }
 return {deb:0,m:180};
}

// ---------- Группа: популярность, доход, долг ----------
function pop354(t,z=z354()){
 const g=z?.g;if(!g||!(fin354(g.t0,-1)>=0)||t<=g.t0)return 0;
 const m=t-g.t0,P=C354.pop;let v=fin354(g.p0);
 if(g.p0>=.6)v*=1+P.grow*Math.min(1,m/18)-Math.max(0,m-P.late[0])/P.late[1];
 else v*=Math.max(.35,1-m/P.fall);
 for(const x of (g.mx||[]))if(t>x.t&&t<=x.u)v*=x.k;
 return Math.max(0,Math.round(v*1000)/1000);
}
function svcAt354(t){try{return typeof full333svc==='function'&&!!full333svc(t);}catch(e){return false;}}
function paused354(t,z=z354()){
 if(!z)return false;
 if(svcAt354(t))return true;
 const P=z.pause;return !!P&&(P.until==null||t<=P.until);
}
// Конец контракта по умолчанию: ушли (ct-04 «Уйти») или срок вышел, решения нет и группа уже не на подъёме.
function endAt354(z){
 const c=z?.contract;if(!c||c.kind!=='artist')return null;
 if(c.dec==='leave')return c.until;
 if(c.dec==null&&pop354(c.until,z)<.6)return c.until;
 return null;
}
function dead354(t,z){return !!z?.g&&t-z.g.t0>=12&&pop354(t,z)<C354.pop.disband;}
function inc354(t,z=z354()){
 if(!z||z.stage!=='artist'||!on354()||!z.g)return 0;
 if(s.country!==z.cc||t<=z.g.t0)return 0;
 const e=endAt354(z);if(e!=null&&t>e)return 0;
 if(paused354(t,z)||dead354(t,z))return 0;
 const [a,b]=C354.money.inc;
 return Math.round((a+b*pop354(t,z))*wageAt354(z.cc,t)*100)/100;
}
// Платёж в счёт долга в месяц t: долг, каким он будет к этому месяцу (без новых решений), — та же функция у строки,
// прогноза и зачисления.
function pay354(t,z=z354()){
 if(!z||!(fin354(z.debt)>0)||z.stage!=='artist')return 0;
 const take=fin354(z.take,C354.money.take);let d=fin354(z.debt);
 for(let k=fin354(z.dt,t-1)+1;k<t;k++){d-=Math.min(d,take*inc354(k,z));if(d<=.005)return 0;}
 return Math.round(Math.min(d,take*inc354(t,z))*100)/100;
}
function credit354(){
 const z=z354();if(!z||!on354()||z.stage!=='artist'||s.dead)return;
 const T=t354();if(z.got===T)return;
 const v=inc354(T,z),p=pay354(T,z);
 z.got=T;z.dt=T;
 if(v>0){const net=v-p;s.cash+=net;s.clock.income=fin354(s.clock.income)+net;z.earn=Math.round((fin354(z.earn)+v)*100)/100;}
 if(p>0){z.debt=Math.max(0,Math.round((fin354(z.debt)-p)*100)/100);z.paid=Math.round((fin354(z.paid)+p)*100)/100;}
}
if(typeof lifestyleBase282==='object'&&lifestyleBase282&&typeof lifestyleBase282.monthlyFinance==='function'){
 const b=lifestyleBase282.monthlyFinance;
 lifestyleBase282.monthlyFinance=function(...a){try{credit354();}catch(e){window.__err354=String(e&&e.stack||e);console.error(e);}return b.apply(this,a);};
}
if(B354.monthlyFinance)monthlyFinance=function(...a){
 const out=B354.monthlyFinance.apply(this,a);
 try{credit354();}catch(e){console.error(e);} // без 282 (или если внутри не дошло) — z.got не даст зачислить дважды
 return out;
};
function lines354(L){
 try{
  const z=z354();if(!L||!z||z.stage!=='artist'||!on354())return L;
  const T=t354(),v=inc354(T,z),p=pay354(T,z);
  if(v>=.5)L.inc.push({id:'idol354',label:fill354(U354.inc),v,note:U354.incNote});
  if(p>=.5)L.out.push({id:'idol354d',label:fill354(U354.out),v:p,note:''});
 }catch(e){console.error(e);}
 return L;
}
if(typeof lifestyleBase282==='object'&&lifestyleBase282&&typeof lifestyleBase282.lines27514==='function'){
 const b=lifestyleBase282.lines27514;lifestyleBase282.lines27514=function(...a){return lines354(b.apply(this,a));};
}else if(typeof lines27514==='function'){const b=lines27514;lines27514=function(...a){return lines354(b.apply(this,a));};}
if(B354.monthlyBudget)monthlyBudget=function(...a){
 const b=B354.monthlyBudget.apply(this,a);
 try{
  const z=z354();
  if(b&&z&&z.stage==='artist'&&on354()&&typeof at27514==='function'){
   const v=at27514(1,()=>inc354(t354(),z)),p=at27514(1,()=>pay354(t354(),z));
   if(v>0){b.income=fin354(b.income)+v;b.debt=fin354(b.debt)+p;b.free=fin354(b.free)+v-p;b.idol354=v-p;}
  }
 }catch(e){console.error(e);}
 return b;
};

// ---------- Неделя 276: зал и группа ----------
function hours354(t){
 const z=z354();if(!z||!on354()||s.dead)return 0;
 if(z.stage==='trainee'||z.stage==='debut')return C354.tr.hours+(fin354(z.tr?.extra,-1)>=t?C354.tr.extraH:0);
 if(z.stage==='artist'&&s.country===z.cc&&!paused354(t,z))return C354.artist.hours;
 return 0;
}
function shown354(){return typeof shownTick284==='function'?shownTick284():t354()+1;}
if(B354.schedule23)schedule23=function(...a){
 const q=B354.schedule23.apply(this,a);
 try{const h=q&&s?hours354(shown354()):0;if(h>0){q.idol354=h;if(Number.isFinite(q.total))q.total+=h;}}catch(e){console.error(e);}
 return q;
};
if(B354.week276)week276=function(...a){
 const w=B354.week276.apply(this,a);
 try{
  const h=s?hours354(shown354()):0,z=z354();
  if(w&&Array.isArray(w.lines)&&h>0&&z){
   const i=w.lines.findIndex(l=>l.key==='other');
   if(i>=0){const rest=fin354(w.lines[i].hours)-h;if(Math.abs(rest)<.05)w.lines.splice(i,1);else w.lines[i].hours=rest;}
   const j=w.lines.findIndex(l=>l.kind==='commitment'&&l.key!=='work'&&l.key!=='study');
   w.lines.splice(j<0?w.lines.length:j,0,{key:'idol354',label:fill354(z.stage==='artist'?U354.week.artist:U354.week.trainee),hours:h,kind:'commitment',lighten:'',area:'work'});
  }
 }catch(e){console.error(e);}
 return w;
};
// Диета (tr-04, «строго») — потолок здоровья 259 ниже, пока держите.
if(B354.healthCeiling259)healthCeiling259=function(...a){
 const v=B354.healthCeiling259.apply(this,a);
 try{const z=z354(),D=z?.tr?.diet;if(on354()&&z&&z.stage==='trainee'&&D&&fin354(D.lvl)>=2&&fin354(D.until,-1)>=t354())return v-C354.tr.dietCap;}catch(e){}
 return v;
};
// Артист и трейни — занятость: «первую работу» сами не ищем (305); перерыв 299 — с конца пути; выгорание 281.1 — у
// взрослого артиста неделя группы тоже перегрузка.
function busyNow354(){const z=z354();return !!z&&on354()&&['trainee','debut','artist'].includes(z.stage);}
if(B354.idleNow305)idleNow305=function(...a){try{if(busyNow354())return false;}catch(e){}return B354.idleNow305.apply(this,a);};
if(B354.gapMonths299)gapMonths299=function(...a){
 const m=B354.gapMonths299.apply(this,a);
 try{const z=z354();if(on354()&&z){if(z.stage==='artist')return 0;if(z.stage==='ex'&&z.end?.stage==='artist'&&Number.isFinite(m))return Math.min(m,Math.max(0,t354()-z.end.t));}}catch(e){}
 return m;
};
if(B354.working2811)working2811=function(...a){try{const z=z354();if(z&&on354()&&z.stage==='artist'&&s.age>=16)return true;}catch(e){}return B354.working2811.apply(this,a);};
if(B354.overNow2811)overNow2811=function(...a){try{const z=z354();if(z&&on354()&&z.stage==='artist'&&hours354(t354())>=C354.artist.hours&&fin354(s.clock?.fatigue)>=70)return true;}catch(e){}return B354.overNow2811.apply(this,a);};

// Взрослый артист с доходом этого месяца — занят «своим делом» для 283 (без пособия и социальной помощи), как практика
// 343; тик — тот же, что у строки и прогноза (at27514 сдвигает s.clock.ticks).
if(B354.owner283)owner283=function(...a){
 try{if(B354.owner283.apply(this,a))return true;}catch(e){}
 try{const z=z354();return !!z&&on354()&&z.stage==='artist'&&inc354(t354(),z)>0;}catch(e){return false;}
};
// «Обязательства» 275.76: зал трейни и группа артиста — строкой (часы — те же, что в неделе 276).
if(B354.items27576)items27576=function(...a){
 const out=B354.items27576.apply(this,a);
 try{
  const z=z354(),h=hours354(shown354());
  if(z&&on354()&&h>0&&Array.isArray(out)){
   const art=z.stage==='artist',C=U354.commit,T=shown354();
   const parts=[typeof commit27576T!=='undefined'&&commit27576T.hours?commit27576T.hours.replace('{H}',String(Math.round(h))):h+' ч/нед.'];
   const it={key:'idol354',label:fill354(art?U354.week.artist:U354.week.trainee),hours:h,inc:art?inc354(T,z):0,out:art?pay354(T,z):0,
    gives:fill354(art?C.giveArt:C.giveTr),lost:[fill354(art?C.lostArt:C.lostTr)],parts,
    exit:art?{label:U354.court,fn:()=>{if(push354('ct05'))wait354(z,'ct05');try{save();resolvePending();}catch(e){}}}:{label:U354.leave,fn:()=>{endTrainee354(z,'self',SC354.tr09.r[2]);try{save();render();}catch(e){}}}};
   it.hint=[...parts,'выход: '+it.exit.label.toLowerCase()].join(' · ');
   out.push(it);
  }
 }catch(e){console.error(e);}
 return out;
};

// ---------- Служба 333: ct-06 вместо окна «Повестка», отсрочка, пауза ----------
function idolSvc354(){const z=z354();return !!z&&on354()&&z.stage==='artist'&&s.gender==='m'&&z.cc==='kr'&&s.country==='kr';}
function alive354(z=z354()){const t=Math.max(t354(),fin354(z?.g?.t0)+1);return !!z?.g&&!dead354(t,z)&&pop354(t,z)>=C354.svc.alive;}
if(B354.studying333)studying333=function(...a){
 try{const z=z354(),d=z?.defer;if(d&&on354()&&t354()<fin354(d.until)&&alive354(z))return true;}catch(e){}
 return B354.studying333.apply(this,a);
};
if(B354.drWin333)drWin333=function(...a){
 try{if(idolSvc354()){const v=ct06view354();if(v)return v;}}catch(e){console.error(e);}
 return B354.drWin333.apply(this,a);
};
// «Идти служить» и «Сначала альбом»: срок службы сдвигается ДО записи 333 (её дата — верная), а запись одна — наша
// «Повестка · «Группа»» с датой начала службы (запись 333 «Повестка» на этот вызов молчит).
function serve354(z,shift){
 const st=st333r(),P=st?.dr?.plan;if(!P)return;
 if(shift>0)P.t0+=shift;
 const keep=typeof rec333==='function'?rec333:null;
 if(keep)rec333=function(){};
 try{drPick333('serve');}finally{if(keep)rec333=keep;}
 let D='';try{D=ymLabel333(tickYM333(P.t0),'in');}catch(e){}
 rec354(['must',SC354.ct06.r[0][1],SC354.ct06.r[0][2]+' '+fill354(U354.svcFrom,{X:P.m,D})]);
 z.svc={k:shift>0?'album':'serve',t:t354()};z.seen.ct06??=t354();
}
function ct06view354(){
 const z=z354(),st=typeof st333r==='function'?st333r():null,P=st?.dr?.plan;if(!z||!P||P.ok)return null;
 const S=SC354.ct06,o={},alive=alive354(z)&&!z.defer?.used,members=members354(z);
 const opts=[
  {label:fill354(S.b[0][0],o),hint:fill354(S.b[0][1],o),fn:()=>{serve354(z,0);put354('ct06','serve',S.b[0][0],[S.b[1][0],S.b[2][0]]);save();}},
  {label:fill354(S.b[1][0],o),hint:alive?fill354(S.b[1][1],o):undefined,disabled:!alive,why:alive?undefined:z.defer?.used?U354.deferUsed:U354.noDefer,fn:()=>{
   if(!alive354(z))return;const dr=st333r().dr;dr.plan=null;dr.defer={t:t354(),idol354:1};
   try{dropQ333('draft333');}catch(e){}
   z.defer={t:t354(),until:t354()+C354.svc.defer,used:1};z.seen.ct06??=t354();rec354(S.r[1],o);put354('ct06','defer',S.b[1][0],[S.b[0][0]]);save();}},
  {label:fill354(S.b[2][0],o),hint:fill354(S.b[2][1],o),fn:()=>{serve354(z,C354.svc.album);fat354(10);put354('ct06','album',S.b[2][0],[S.b[0][0]]);save();}},
  {label:fill354(S.b[3][0],o),hint:fill354(S.b[3][1],o),fn:()=>{for(const p of members)rel354(p,{affection:2,trust:1},'ct06');try{toast(A354.talk);}catch(e){}}}];
 const card={kind:'idol354',area:U354.area,title:S.t,h2:'hide',build:()=>({rows:[],need:[],more:[],main:[opts[0].label,opts[2].label],settings:[],foot:[opts[1].label,opts[3].label].concat(typeof foot273!=='undefined'?[foot273]:[])/* 275.99: остальные — видимым рядом внизу */,text:false,sub:fill354(S.x,o)})};
 return {title:S.t,text:fill354(S.x,o),opts,card};
}

// ---------- Развилки 306 ----------
function put354(k,pick,label,alt){
 try{if(typeof put306==='function')put306('idol354',{k:'idol354|'+k+'|'+t354(),pick:{a:pick,l:label},alt:(alt||[]).map(l=>({l})),w:3});}catch(e){console.error(e);}
}

// ---------- Начало пути: прослушивание ----------
function newZ354(t){
 const cc=s.country,C=country354(cc),sk='c'+t+'|'+(s.birthYear??'');
 return {v:354,stage:'audition',cc,sk,agency:pick354(C.agencies,'ag|'+sk),au:{n:0},seen:{},hist:[],scouts:0,last:-999,debt:0,rank:0};
}
function scoutMonth354(t){
 const cc=s.country,C=country354(cc);
 if(C.path!=='yes'||!eng354ok(C)||s.age<C.age[0]||s.age>C.age[1])return; /* 367: страны своего движка (jp) ведёт свой файл; 448: агентские страны — по правилам Кореи, если включены */
 if(!parents354().length)return;
 const z0=z354();
 if(z0&&(z0.scouts>=C354.scout.max||t-fin354(z0.last,-999)<C354.scout.gap))return;
 const w=interest354();if(!(w>0)||waiting354())return;
 if(h354('scout|'+t)>=C354.scout.p*w*freq354())return;
 const z=z0&&z0.stage==='none'?Object.assign(z0,newZ354(t),{scouts:z0.scouts,hist:z0.hist||[]}):newZ354(t);
 z.scouts=fin354(z.scouts)+1;z.last=t;s.idol=z;
 z.au={n:0,pf:h354('scoutg|'+z.sk)<.5?1:0};
 push354('au01');wait354(z,'au01');
}
function endAu354(z){z.stage='none';z.wait=null;z.next=null;}

// ---------- Трейни ----------
function startTrainee354(z,t,lawyer){
 z.stage='trainee';z.tau=talent354(z);
 const C=C354.tr;
 z.rank=Math.round(cl354(C.r0[0]+C.r0[1]*z.tau+(h354(z.sk+'|r0')-.5)*C.r0[2],0,100)*10)/10;
 z.Z=span354(C.z[0],C.z[1],z.sk+'|Z');z.place0=place354(z);
 z.tr={sign:t,lu:t+span354(C.lu0[0],C.lu0[1],z.sk+'|lu0'),ren:t+12,res:0,call:t+span354(C.scenes.tr08[0],C.scenes.tr08[1],z.sk+'|call0'),lawyer:lawyer?1:0};
 z.contract={kind:'trainee',from:t};z.debt=0;z.trM=0;
 // Сосед по комнате: человек мира, тот же пол и возраст ±1; дебютирует ли сам — по зерну (для сцены ex-02).
 const p=mkPerson354('room|'+z.sk,s.age+span354(-1,1,z.sk+'|ra'),45,{idol354:{room:1,a:z.agency,deb:h354(z.sk+'|rdeb')<.15?t+span354(18,48,z.sk+'|rdebt'):null,B:pick354(idol354Groups,z.sk+'|rB')}});
 z.room=p.id;
 z.mgr={name:calm354('mgr|'+z.sk,()=>{try{return name(cc354(z),h354(z.sk+'|mg')<.5?'f':'m');}catch(e){return 'Ким';}}),f:h354(z.sk+'|mg')<.5?1:0};
 z.list=[calm354('l1|'+z.sk,()=>{try{return name(cc354(z),s.gender);}catch(e){return 'Пак';}}),calm354('l2|'+z.sk,()=>{try{return name(cc354(z),s.gender);}catch(e){return 'Ли';}})];
}
// Соперник (tr-06) — человек мира; заводит месяц, когда ставит окно (окна не пишут).
function rival354(z){
 if(person354(z.rival))return;
 const p=mkPerson354('rival|'+z.sk,Math.max(12,s.age+span354(-1,2,z.sk+'|rva')),30,{idol354:{rival:1,a:z.agency}});z.rival=p.id;
}
// Новый человек мира (сосед, соперник, участник группы): всё заводится сразу — отрисовка потом ничего не дописывает.
function mkPerson354(key,age,bond,extra){
 return calm354(key,()=>{
  const cc=cc354(z354());const p=person('Знакомый',Math.max(11,Math.round(age)),s.gender==='f'?'f':'m',cc); /* 448: страна пути */
  try{enrichPerson(p);}catch(e){}
  p.role='Знакомый';p.country=cc;p.city18=typeof residenceCity==='function'?residenceCity():null;
  p.bond=bond;p.lastBond=bond;if(p.inner)p.inner.affection=bond;Object.assign(p,extra||{});
  try{if(typeof assignPortrait33==='function')assignPortrait33(p);}catch(e){}
  s.people.push(p);return p;
 });
}
// Подпись контракта трейни — новое обязательство недели: не помещается — окно «Неделя не сходится» (276). Отказ там —
// контракт ждёт ещё месяц (окно придёт снова).
function gateTr354(z,go){
 if(typeof gate276!=='function'||gate276({label:fill354(U354.week.trainee),hours:C354.tr.hours,area:'plans',go,back:()=>{next354(z,'tr01',t354()+1);}}))go();
}
function place354(z){const Z=fin354(z.Z,20);return Math.max(1,Math.min(Z,Z-Math.round(fin354(z.rank)/100*(Z-1))));}
function endTrainee354(z,why,r,o={}){
 if(r)rec354(r,o);
 z.end={why,t:t354(),age:s.age,stage:'trainee'};z.stage='ex';z.wait=null;z.next=null;z.pause=null;
 (z.hist??=[]).push({k:'tr',why,t:t354()});
}
function trainMonth354(z,t){
 const C=C354.tr,T=z.tr;
 if(s.country!==z.cc)return endTrainee354(z,'moved',A354.moved);
 try{const dr=typeof st333r==='function'?st333r()?.dr:null;if(dr?.serve&&svcAt354(t))return endTrainee354(z,'service',A354.svcTr);}catch(e){}
 z.debt=Math.round((fin354(z.debt)+C354.money.tr*(T.lawyer?.85:1)*costY354(z.cc)/12)*100)/100;
 z.trM=fin354(z.trM)+1;
 const was=z.rank,p0=place354(z),ev=trStep354(z,t,{age:s.age,fat:s.clock?.fatigue});
 z.place0=p0;
 if(was>=C.line&&z.rank<C.line)rec354(SC354.tr03.r[1]);
 if(s.school&&Number.isFinite(s.school.grades)&&(t-T.sign)%3===0)s.school.grades=cl354(s.school.grades-1,0,100);
 const rp=person354(z.room);if(rp)rp.bond=Math.min(100,fin354(rp.bond)+1);
 if(ev.lu){
  const B=pick354(idol354Groups.filter(n=>n!==person354(z.room)?.idol354?.B),z.sk+'|B|'+t);
  if(ev.lu==='sel'){rec354(SC354.db01.r[0],{B});startDebut354(z,t,B);}
  else rec354(SC354.db01.r[ev.lu==='res'?2:1],{B});
  push354('db01',{res:ev.lu,B});
  if(ev.lu==='sel')return;
 }
 if(ev.ren==='ok')rec354(SC354.tr09.r[0]);
 else if(ev.ren==='no')return endTrainee354(z,ev.why==='age'?'age':'ren',SC354.tr09.r[1]);
 // «Вас могут убрать»: за месяц до годовщины контракта при низком месте — окно с шансом продления.
 if(t===T.ren-1&&z.rank<C.renewAsk&&s.age<C.age)push354('tr09',{r:T.ren,p:renewP354(z.rank)});
 if(waiting354())return;
 const seen=z.seen,tried=z.tried??={},S=C.scenes,ago=k=>t-fin354(tried[k],-999);
 if(tried.tr02==null&&t>T.sign){push354('tr02');return;}
 if(fin354(s.clock?.fatigue)>=C.burnFat&&ago('tr10')>=S.tr10){push354('tr10');return;}
 if(t>=T.call){T.call=t+span354(S.tr08[0],S.tr08[1],z.sk+'|call|'+t);if(parents354().length){push354('tr08');return;}}
 if((t-T.sign)%S.tr03===0&&ago('tr03')>=S.tr03){push354('tr03',{x:place354(z),d:Math.sign(p0-place354(z))});return;}
 if(tried.tr06==null&&t-T.sign>=4&&t-T.sign<=24&&h354(z.sk+'|tr06|'+t)<.08){rival354(z);push354('tr06');return;}
 if(tried.tr07==null&&seen.tr02!=null&&fin354(rp?.bond)>=50&&h354(z.sk+'|tr07|'+t)<.15){push354('tr07');return;}
 if(s.age>=12&&ago('tr04')>=S.tr04&&h354(z.sk+'|tr04|'+t)<.25){push354('tr04');return;}
 if(s.age<18&&s.school&&ago('tr05')>=S.tr05&&h354(z.sk+'|tr05|'+t)<.2){push354('tr05');return;}
}

// ---------- Дебют ----------
function startDebut354(z,t,B){
 const C=C354.deb;
 z.stage='debut';z.deb={sel:t,at:t+span354(C.prep[0],C.prep[1],z.sk+'|prep')};
 const g={name:B,t0:null,m:[],mx:[]};z.g=g;
 const n=4,ages=[];
 for(let i=0;i<n;i++){
  const p=mkPerson354('mem|'+z.sk+'|'+i,Math.max(13,s.age+span354(-2,2,z.sk+'|ma|'+i)),40+span354(0,20,z.sk+'|mb|'+i),{});
  p.idol354={g:B,svc:p.gender==='m'?span354(C354.svc.other[0],C354.svc.other[1],z.sk+'|ms|'+i):null};
  g.m.push(p.id);ages.push(p.age);
 }
 z.trMdeb=z.trM;
 (z.hist??=[]).push({k:'sel',t,B});
 put354('db01','sel',B,[]);
}
function debut354(z,t,i){
 const C=C354.deb,[sh,fl]=C.btn[i]||C.btn[3],u=h354(z.sk+'|db03|'+i),res=u<sh?0:u>1-fl?2:1;
 const q=h354(z.sk+'|p0');let p0=q<.5?.2+.6*q:q<.85?.5+(q-.5)*1.4:.99+(q-.85)*6;
 p0+=res===0?.15:res===2?-.1:0;p0+=(fin354(z.tau,.5)-.5)*.2;
 z.g.p0=Math.round(cl354(p0,.12,2)*1000)/1000;z.g.t0=t;z.g.res=res;
 z.stage='artist';z.dt=t;z.got=t;z.take=C354.money.take;
 z.debt=Math.round((fin354(z.debt)+C354.money.debut*costY354(z.cc))*100)/100;
 z.contract={kind:'artist',from:t,until:t+C354.artist.years*12,dec:null,frz:0};
 z.debRes=res;
 if(z.g.p0<C354.pop.flop)z.flopAt=t+span354(6,12,z.sk+'|flop');
 rec354(SC354.db03.r[0],{V:SC354.db03.V[res]});
 fat354(i===0?8:3);mood354(res===0?5:res===2?-3:2);
 next354(z,'ct01',t+1);
 (z.hist??=[]).push({k:'deb',t,res});
}
function debutMonth354(z,t){
 if(s.country!==z.cc){endTrainee354(z,'moved',A354.moved);return;}
 try{const dr=typeof st333r==='function'?st333r()?.dr:null;if(dr?.serve&&svcAt354(t)){endTrainee354(z,'service',A354.svcTr);return;}}catch(e){}
 if(t>=z.deb.at&&!waiting354('db03')&&!z.wait&&!z.next){push354('db03');wait354(z,'db03');return;}
 if((z.tried??={}).db02==null&&t>=z.deb.sel+1&&!waiting354())push354('db02');
}

// ---------- Артист ----------
function endArtist354(z,why,r,o={}){
 if(r)rec354(r,o);
 if(fin354(z.debt)>.5&&why!=='buyout')rec354(A354.debtOff);
 z.end={why,t:t354(),age:s.age,stage:'artist',B:z.g?.name};z.stage='ex';z.wait=null;z.next=null;z.pause=null;z.debt=0;z.defer=null;
 (z.hist??=[]).push({k:'art',why,t:t354()});
}
function artistMonth354(z,t){
 const c=z.contract,g=z.g;
 if(s.country!==z.cc){z.abroad=fin354(z.abroad)+1;if(z.abroad>=2)return endArtist354(z,'moved',A354.movedArt);}else z.abroad=0;
 // Служба: пауза группы, срок контракта заморожен.
 let svcOn=false;try{const dr=typeof st333r==='function'?st333r()?.dr:null;svcOn=!!dr?.serve&&svcAt354(t);}catch(e){}
 if(svcOn){
  if(z.pause?.why!=='service'){z.pause={why:'service',from:t};rec354(SC354.ct06.r[2]);}
  if(c){c.until+=1;c.frz=fin354(c.frz)+1;}
  return;
 }
 if(z.pause?.why==='service'&&!z.pause.end){z.pause.end=t;next354(z,'ct07',t+span354(C354.svc.back[0],C354.svc.back[1],z.sk+'|back|'+t));}
 if(z.pause?.why==='scandal'&&z.pause.until!=null&&t>z.pause.until){const soft=z.pause.soft;z.pause=null;if(!soft&&!z.next)next354(z,'sc06',t);}
 if(fin354(z.debt)<=.5&&fin354(z.paid)>0&&!z.debtRec){z.debtRec=t;rec354(SC354.ct02.r[1]);}
 if(dead354(t,z))return endArtist354(z,'disband',A354.disband);
 if(c&&t>=c.until){
  const e=endAt354(z);
  if(e!=null&&t>=e)return endArtist354(z,c.dec==='leave'?'left':'end',c.dec==='leave'?null:SC354.ct04.r[1]);
  const X=pick354(C354.artist.renew,z.sk+'|renew|'+t);c.until+=X*12;c.dec=null;rec354(SC354.ct04.r[0],{X:plural354(X,U354.years)});/* 275.99 */
 }
 if(c&&t===c.until-6&&c.dec==null)push354('ct04');
 if(z.flopAt!=null&&t>=z.flopAt&&z.seen.db05==null&&!z.flopRec){z.flopRec=t;rec354(SC354.db05.r[0]);push354('db05');}
 // Другой участник уходит на службу — только запись.
 for(const p of members354(z)){const v=p.idol354;if(v&&v.svc!=null&&!v.svcDone&&p.age>=v.svc){v.svcDone=t;rec354(A354.other,{P:p});}}
 if(paused354(t,z)||waiting354())return;
 // Скандал (свой, редкий): фото — только с 16 и при партнёре или тайном свидании; старые посты — с 14.
 const S=C354.sc;
 if(t-fin354(z.scLast,-999)>=S.gap&&t-g.t0>=6&&h354(z.sk+'|sc|'+t)<S.rate/12*(.5+pop354(t,z))*freq354()){
  const partner=s.age>=16&&typeof currentPartner==='function'&&!!currentPartner()&&h354(z.sk+'|scp|'+t)<(z.flags?.secret?.8:.4);
  const list=[partner?'sc01':null,s.age>=14?'sc02':null,'sc03'].filter(Boolean),k=pick354(list,z.sk+'|sck|'+t);
  z.scLast=t;z.sc={k,t};push354(k);wait354(z,k);return;
 }
 const tried=z.tried??={};
 if(tried.db04==null&&t>=g.t0+2){push354('db04');return;}
 if(fin354(z.debt)>.5&&t>g.t0&&(t-g.t0)%C354.artist.ct02===0&&t-fin354(tried.ct02,-999)>=6){push354('ct02');return;}
 if(tried.ct03==null&&s.age>=16&&h354(z.sk+'|ct03|'+t)<C354.artist.ct03){push354('ct03');return;}
}

// ---------- Бывший трейни (с 18 лет) ----------
function exMonth354(z,t){
 if(s.age<18||!z.end||waiting354())return;
 if(t-fin354(z.exLast,-999)<C354.ex.gap)return;
 if(h354(z.sk+'|ex|'+t)>=C354.ex.p*freq354())return;
 const yrs=(t-z.end.t)/12,seen=z.seen,list=[];
 if(seen.ex01==null&&(s.age<=22||yrs>=1&&yrs<=3))list.push('ex01');
 const rp=person354(z.room);
 if(rp&&rp.idol354?.deb!=null&&t>=rp.idol354.deb&&fin354(seen.ex02n)<2&&t-fin354(seen.ex02,-999)>=36)list.push('ex02');
 if(seen.ex03==null&&meetCand354(z))list.push('ex03');
 if(s.age>=25&&fin354(seen.ex04n)<2)list.push('ex04');
 if(seen.ex05==null&&s.job)list.push('ex05');
 if(seen.ex06==null&&typeof currentPartner==='function'&&currentPartner())list.push('ex06');
 if(seen.ex07==null&&s.age>=28&&fin354(s.health,100)<70&&fin354(z.trM)>=24)list.push('ex07');
 if(!list.length)return;
 z.exLast=t;push354(pick354(list,z.sk+'|exk|'+t));
}
function meetCand354(z){return [...members354(z),person354(z.room)].filter(p=>p&&p.alive!==false&&p.country===s.country)[0]||null;}

// ---------- Сторона родителя ----------
function kids354(){
 if(!s||s.age<25||country354(s.country).path!=='yes'||!eng354ok(country354(s.country)))return []; /* 367; 448 */
 return (s.people||[]).filter(p=>p&&p.alive!==false&&p.role==='Ребенок'&&p.age>=11&&p.age<=16&&p.country===s.country&&(typeof childLocal55!=='function'||childLocal55(p)));
}
function kidOf354(p){return !!p&&(p.role==='Ребенок'||(p.bio27?.parents||[]).includes('player'));} /* 275.99 */
function kidWants354(p){const I=p?.child55?.interests;return Array.isArray(I)&&I.slice(0,2).some(x=>/^kids(Art|Sport)23$/.test(String(x)));}
function paMonth354(t){
 for(const p of (s.people||[])){
  const v=p?.idol354;if(!v||v.st!=='trainee')continue;
  if(p.alive===false||p.country!==s.country||!kidOf354(p)){v.st='done';continue;} /* 275.99: сторона родителя — только о вашем ребёнке (после продолжения 274 трейни бывает братом или сестрой) */
  if(v.call!=null&&t>=v.call&&!v.called){v.called=t;if(h354('pacall|'+p.id)<C354.pa.callP&&!waiting354()){push354('pa03',{n:p.id});}}
  if(t>=v.end){v.st='done';v.endT=t;rec354(v.deb?A354.kidDeb:A354.kidHome,{P:p,B:v.B});}
 }
 if(waiting354())return;
 for(const p of kids354()){
  if(p.idol354||!kidWants354(p))continue;
  if(h354('pa|'+p.id+'|'+t)<C354.pa.p*freq354()){p.idol354={st:'ask',t0:t,a:pick354(country354(s.country).agencies||idol354Country.kr.agencies,'paag|'+p.id)};if(s.country!=='kr')p.idol354.cc=s.country; /* 448 */push354('pa01',{n:p.id});return;}
 }
}
function kidSign354(p,t){
 const v=p.idol354;v.st='trainee';v.t0=t;v.end=t+span354(C354.pa.trainee[0],C354.pa.trainee[1],'paend|'+p.id);
 v.deb=h354('padeb|'+p.id)<C354.pa.deb?1:0;v.B=pick354(idol354Groups,'paB|'+p.id);v.call=t+span354(C354.pa.call[0],C354.pa.call[1],'pac|'+p.id);
}

// ---------- Месяц ----------
const mt354={s:null,t:null}; // память страницы — по объекту s и тику (копия прошлого месяца — другой объект; не let: проба 351)
function month354(){
 if(!s||s.dead||!s.clock||!on354())return;
 const t=t354();
 if(mt354.s===s&&mt354.t===t)return;mt354.s=s;mt354.t=t;
 let z=z354();
 if(z&&z.stage==='carry'){carryInit354(z,t);z=z354();}
 if(!z||z.stage==='none')scoutMonth354(t);
 else{
  // Сцена цепочки, которая так и не открылась (шлюз, очистка очереди), — ответ по умолчанию.
  if(z.wait&&!waiting354(z.wait.k)&&t-z.wait.t>=(type354(z.wait.k)==='idolx354'?1:C354.next)){const k=z.wait.k;z.wait=null;try{def354(z,k);}catch(e){console.error(e);}}
  if(!z.next&&z.nq?.length)z.next=z.nq.shift();
  if(z.next&&t>=z.next.at&&!z.wait&&!waiting354()){const nx=z.next;z.next=null;if(push354(nx.k,nx.o||{}))wait354(z,nx.k);}
  if(z.stage==='audition'&&z.au?.wait!=null&&t>=z.au.wait&&!z.wait&&!z.next){z.au.wait=null;if(push354('au04'))wait354(z,'au04');}
  if(z.stage==='trainee')trainMonth354(z,t);
  else if(z.stage==='debut')debutMonth354(z,t);
  else if(z.stage==='artist')artistMonth354(z,t);
  else if(z.stage==='ex')exMonth354(z,t);
 }
 paMonth354(t);
}
if(B354.autonomousMonth)autonomousMonth=function(...a){
 const out=B354.autonomousMonth.apply(this,a);
 try{month354();}catch(e){window.__err354=String(e&&e.stack||e);console.error(e);}
 return out;
};
function carryInit354(z,t){
 const f=z.from||{};
 if(f.st==='trainee'&&s.age<C354.tr.age&&s.country===(f.cc||'kr')&&eng354ok(country354(f.cc||'kr'))){ /* 448 */
  const n=newZ354(t);Object.assign(z,n,{agency:f.a||n.agency});z.au={n:0};startTrainee354(z,t,false);z.carry=1;
  /* 275.99: продолжение за саму трейни — контракт тот же: месяцы в зале, долг за них, подпись и годовщины — с прежнего начала */
  const t0=fin354(f.t0,t);
  if(t0<t){
   const m=Math.max(0,t-t0-1);z.trM=m;z.debt=Math.round(m*C354.money.tr*costY354(z.cc)/12*100)/100; /* месяц t добавит trainMonth354 в том же month354 */
   z.contract={kind:'trainee',from:t0};z.tr.sign=t0;
   let ren=t0+12;while(ren<t)ren+=12;z.tr.ren=ren; /* годовщина ровно в месяц t — её проверит ход */
  }
  return;
 }
 z.stage='ex';z.end={why:'carry',t:fin354(f.endT,t),age:s.age,stage:'trainee'};z.seen??={};z.sk??='carry|'+t;z.agency=f.a||'';z.trM=Math.max(0,fin354(f.endT,t)-fin354(f.t0,t));
 if(f.deb)z.end.stage='artist',z.g={name:f.B,t0:null,m:[],mx:[]};
}

// ---------- Ответ по умолчанию (сцена не открылась) ----------
function def354(z,k){
 const W=W354[k];
 if(k==='au01'||k==='au02')return endAu354(z);
 if(k==='au03'){z.au.prep=3;return next354(z,'au04',t354());}
 if(k==='au04'){au04pick354(z,3);return;}
 if(k==='au05'){const r=z.au.res;if(r==='pass')return next354(z,'au06',t354());if(r==='call'){z.au.wait=t354()+span354(C354.au.callWait[0],C354.au.callWait[1],z.sk+'|cw');return;}return endAu354(z);}
 if(k==='au06')return au06pick354(z,3);
 if(k==='tr01')return startTrainee354(z,t354(),false),rec354(SC354.tr01.r[0]);
 if(k==='db03')return debut354(z,t354(),3);
 if(k==='ct01')return ct01sign354(z,0);
 if(k==='ct07'){if(z.pause?.why==='service')z.pause=null;return;}
 if(/^sc0[1-3]$/.test(k))return next354(z,'sc04',t354());
 return W;
}

// ---------- Окна ----------
function o354(k,i,o,fn,more={}){
 const b=SC354[k].b[i]||['',''];
 const label=fill354(more.label??b[0],o)+(more.sfx?' · '+more.sfx:'');
 const hint=more.hint!==undefined?more.hint:(b[1]?fill354(b[1],o):undefined);
 // 351: вариант с броском (число на кнопке или скрытый бросок h2752) пробой не проигрывается — иначе проба покажет исход.
 return {label,hint,fn,disabled:!!more.disabled,why:more.why,hidden:!!more.hidden,noTry351:!!(more.roll||more.sfx&&/%/.test(more.sfx))};
}
function sfx354(key,p){return fill354(U354[key],{X:pct354(p)});}
const W354={
 // ---- прослушивание ----
 au01:(q,z)=>{const o={pf:z.au?.pf};return {o,opts:[
  o354('au01',0,o,()=>{z.au.step='card';rec354(SC354.au01.r[0],o);next354(z,'au02',t354()+1);put354('au01','take',SC354.au01.b[0][0],[SC354.au01.b[1][0]]);}),
  o354('au01',1,o,()=>{rec354(SC354.au01.r[1],o);endAu354(z);put354('au01','no',SC354.au01.b[1][0],[SC354.au01.b[0][0]]);}),
  o354('au01',2,o,()=>{z.au.step='card';z.au.asked=1;rec354(SC354.au01.r[0],o);next354(z,'au02',t354()+1);})]};},
 au02:(q,z)=>{
  const ps=parents354(),P1=ps[0],P2=ps[1];if(!P1)return null;
  const o={P:P1,R:P1,R2:P2},p=allow354(z,P1,P2),mus=fin354((s.hobbies?.music||s.hobbies?.theatre)?.sessions);
  const pv=Math.min(.95,p+(mus>=3?C354.au.video:C354.au.video/3)),pf=Math.min(.9,C354.au.force+p/3);
  const go=(pp,i,strain)=>()=>{
   const ok=h354(z.sk+'|au02|'+i)<r2_354(pp);
   if(strain)for(const P of [P1,P2].filter(Boolean))rel354(P,{strain:ok?4:8},'au02');
   if(ok){rec354(SC354.au02.r[0],o);next354(z,'au03',t354()+1);}else{rec354(SC354.au02.r[1],o);endAu354(z);mood354(-3);}
  };
  return {o,text:P2?null:A354.au02one,opts:[
   o354('au02',0,o,go(p,0),{sfx:sfx354('allow',p)}),
   o354('au02',1,o,go(pv,1),{sfx:sfx354('allow',pv)}),
   o354('au02',2,o,go(pf,2,true),{sfx:sfx354('allow',pf)}),
   o354('au02',3,o,()=>{rec354(SC354.au02.r[2],o);endAu354(z);})]};},
 au03:(q,z)=>{
  const o={},price=C354.au.teacher*costY354(z.cc),can=typeof expenseAvailable231==='function'?expenseAvailable231()>=price:true;
  const go=i=>()=>{if(i===2&&!(typeof spend231==='function'&&spend231(price,'Педагог по вокалу')))return;z.au.prep=i;if(i===1){fat354(8);if(s.school&&Number.isFinite(s.school.grades))s.school.grades=cl354(s.school.grades-2,0,100);}
   rec354(SC354.au03.r[0],{X:plural354(span354(2,6,z.sk+'|wk'),U354.weeks)});/* 275.99 */next354(z,'au04',t354()+1);};
  return {o,opts:[o354('au03',0,o,go(0)),o354('au03',1,o,go(1)),o354('au03',2,o,go(2),{sfx:money354(price),disabled:!can,why:can?undefined:U354.noMoney.teacher}),o354('au03',3,o,go(3))]};},
 au04:(q,z)=>{const o={},opts=[0,1,2,3].map(i=>{const p=au04p354(z,i);return o354('au04',i,o,()=>au04pick354(z,i),{sfx:sfx354('pass',p)});});return {o,opts};},
 au05:(q,z)=>{
  const r=z.au.res,S=SC354.au05,o={},i=r==='pass'?0:r==='call'?1:2,text=fill354(S.x,o)+' «'+S.out[i]+'»';
  const opts=[];
  if(r==='pass'){
   opts.push(o354('au05',0,o,()=>{rec354(S.r[0],o);next354(z,'au06',t354()+1);}),o354('au05',1,o,()=>{rec354(S.r[0],o);next354(z,'au06',t354()+1);}));
  }else if(r==='call'){
   opts.push({label:A354.au05wait[0],hint:A354.au05wait[1],fn:()=>{rec354(S.r[1],o);z.au.wait=t354()+span354(C354.au.callWait[0],C354.au.callWait[1],z.sk+'|cw');}});
  }else opts.push(o354('au05',2,o,()=>{rec354(S.r[2],o);endAu354(z);mood354(-2);}));
  opts.push(o354('au05',3,o,()=>{if(r==='pass'||r==='call')mood354(-1);else{rec354(S.r[2],o);mood354(-2);}endAu354(z);}));
  return {o,text,opts};},
 au06:(q,z)=>{const o={},opts=[0,1,2,3].map(i=>{const p=au06p354(z,i);return o354('au06',i,o,()=>au06pick354(z,i),{sfx:sfx354('take',p)});});return {o,opts};},
 // ---- трейни ----
 tr01:(q,z)=>{
  const ps=parents354(),o={R:ps[0],P:ps[0]},S=SC354.tr01,pk=C354.tr.lawyer;
  return {o,opts:[
   o354('tr01',0,o,()=>gateTr354(z,()=>{startTrainee354(z,t354(),false);rec354(S.r[0],o);put354('tr01','sign',S.b[0][0],[S.b[2][0]]);})),
   o354('tr01',1,o,()=>{if(h354(z.sk+'|tr01')<r2_354(pk)){startTrainee354(z,t354(),true);rec354(S.r[0],o);}else{rec354(A354.lost,o);endAu354(z);}},{sfx:sfx354('keep',pk)}),
   o354('tr01',2,o,()=>{rec354(S.r[1],o);endAu354(z);put354('tr01','no',S.b[2][0],[S.b[0][0]]);})]};},
 tr02:(q,z)=>{const p=person354(z.room);if(!p)return null;const o={P:p};return {o,opts:[
  o354('tr02',0,o,()=>{rel354(p,{affection:6,trust:2},'tr02');rec354(SC354.tr02.r[0],{...o,V:''});}),
  o354('tr02',1,o,()=>{rel354(p,{trust:4},'tr02');}),
  o354('tr02',2,o,()=>{rel354(p,{strain:3},'tr02');rec354(['sketch',SC354.tr02.r[0][1],SC354.tr02.recAlt],o);}),
  o354('tr02',3,o,()=>{mood354(2);for(const P of parents354())rel354(P,{affection:1},'tr02');})]};},
 tr03:(q,z)=>{
  const o={N:z.list?.[0]||'',K:z.list?.[1]||''},d=q.d>0?0:q.d<0?2:1,X=place354(z),Z=z.Z,S=SC354.tr03;
  const text=fill354(S.x,o)+' '+S.out[d]+'.';const R=()=>rec354(S.r[0],{X,Z,V:S.V[d]});
  return {o,text,opts:[
   o354('tr03',0,o,()=>{const go=()=>{z.tr.extra=t354()+3;R();};if(typeof gate276!=='function'||gate276({label:U354.extraLabel,hours:C354.tr.extraH,area:'plans',go,back:R}))go();}),
   o354('tr03',1,o,()=>{z.rank=cl354(fin354(z.rank)+2,0,100);mood354(-2);R();}),
   o354('tr03',2,o,()=>R()),
   o354('tr03',3,o,()=>{for(const P of parents354())rel354(P,{trust:-1},'tr03');R();})]};},
 tr04:(q,z)=>{
  const ps=parents354(),rp=person354(z.room),o={N:rp?given354(rp):'',R:ps[0],P:ps[0]},S=SC354.tr04,T=z.tr;
  const strict=n=>{T.diet={lvl:n,until:t354()+6};T.dietN=fin354(T.dietN)+(n>=2?1:0);};
  return {o,opts:[
   o354('tr04',0,o,()=>{strict(2);mood354(-2);rec354(S.r[0],o);if(T.dietN>=2){rec354(S.r[1],o);s.health=cl354(fin354(s.health)-3,0,100);mood354(-2);}}),
   o354('tr04',1,o,()=>{if(h354(z.sk+'|tr04p|'+t354())<.3){z.rank=cl354(fin354(z.rank)-6,0,100);mood354(-2);}else z.rank=cl354(fin354(z.rank)+2,0,100);rec354(S.r[0],o);},{roll:1}),
   o354('tr04',2,o,()=>{strict(1);z.rank=cl354(fin354(z.rank)-2,0,100);}),
   o354('tr04',3,o,()=>{T.diet=null;z.rank=cl354(fin354(z.rank)-3,0,100);for(const P of ps)rel354(P,{trust:3,affection:2},'tr04');})]};},
 tr05:(q,z)=>{
  const o={},S=SC354.tr05,G=d=>{if(s.school&&Number.isFinite(s.school.grades))s.school.grades=cl354(s.school.grades+d,0,100);};
  return {o,opts:[
   o354('tr05',0,o,()=>{G(4);z.rank=cl354(fin354(z.rank)-3,0,100);}),
   o354('tr05',1,o,()=>{G(-3);rec354(S.r[0],o);}),
   o354('tr05',2,o,()=>{z.tr.dist=1;G(-1);rec354(S.r[1],o);}),
   o354('tr05',3,o,()=>{if(h354(z.sk+'|tr05|'+t354())<.4)G(2);},{roll:1})]};},
 tr06:(q,z)=>{
  const p=person354(z.rival);if(!p)return null;
  const o={P:p},S=SC354.tr06,R=d=>{z.rank=cl354(fin354(z.rank)+d,0,100);};
  return {o,opts:[
   o354('tr06',0,o,()=>{R(3);rel354(p,{affection:6,trust:4},'tr06');rec354(S.r[0],o);}),
   o354('tr06',1,o,()=>{}),
   o354('tr06',2,o,()=>{R(2);rel354(p,{trust:5},'tr06');rec354(S.r[0],o);}),
   o354('tr06',3,o,()=>{R(6);(z.flags??={}).frame=1;rel354(p,{strain:30,trust:-20},'tr06');rec354(S.r[1],o);})]};},
 tr07:(q,z)=>{const p=person354(z.room);if(!p)return null;const o={P:p},S=SC354.tr07;return {o,opts:[
  o354('tr07',0,o,()=>{rel354(p,{affection:10,trust:6},'tr07');rec354(S.r[0],o);}),
  o354('tr07',1,o,()=>{rel354(p,{affection:2},'tr07');}),
  o354('tr07',2,o,()=>{})]};},
 tr08:(q,z)=>{
  const ps=parents354(),P1=ps[0];if(!P1)return null;const o={R:P1,P:P1},S=SC354.tr08;
  return {o,opts:[
   o354('tr08',0,o,()=>{for(const P of ps)rel354(P,{trust:4,affection:2},'tr08');mood354(1);rec354(S.r[0],o);}),
   o354('tr08',1,o,()=>{rec354(S.r[0],o);}),
   o354('tr08',2,o,()=>{endTrainee354(z,'home',S.r[1],o);put354('tr08','home',S.b[2][0],[S.b[1][0]]);}),
   o354('tr08',3,o,()=>{mood354(2);rec354(S.r[0],o);})]};},
 tr09:(q,z)=>{
  if(t354()>=fin354(q.r)||z.stage!=='trainee')return null;
  const K=z.mgr||{name:'',f:0},o={K:K.name,pf:K.f},S=SC354.tr09,p0=fin354(q.p,renewP354(z.rank));
  const dec=(p,f)=>()=>{z.tr.dec={t:q.r,p:r2_354(p)};f&&f();};
  return {o,opts:[
   o354('tr09',0,o,dec(Math.min(.95,p0+.15),()=>{z.tr.extra=t354()+3;}),{sfx:sfx354('renew',Math.min(.95,p0+.15))}),
   o354('tr09',1,o,dec(Math.min(.95,p0+.1),()=>fat354(10)),{sfx:sfx354('renew',Math.min(.95,p0+.1))}),
   o354('tr09',2,o,()=>{endTrainee354(z,'self',S.r[2],o);put354('tr09','self',S.b[2][0],[S.b[0][0]]);}),
   o354('tr09',3,o,dec(p0),{sfx:sfx354('renew',p0)})]};},
 tr10:(q,z)=>{
  const o={},S=SC354.tr10;
  return {o,opts:[
   o354('tr10',0,o,()=>{fat354(-20);z.rank=cl354(fin354(z.rank)-2,0,100);rec354(S.r[0],o);}),
   o354('tr10',1,o,()=>{if(h354(z.sk+'|tr10|'+t354())<.5){fat354(-30);rec354(S.r[0],o);}else fat354(-5);},{roll:1}),
   o354('tr10',2,o,()=>{fat354(-10);mood354(3);}),
   o354('tr10',3,o,()=>{fat354(5);z.rank=cl354(fin354(z.rank)+1,0,100);})]};},
 // ---- дебют ----
 db01:(q,z)=>{
  const K=z.mgr||{f:0},o={pf:K.f,B:q.B},S=SC354.db01,res=q.res||'out',text=fill354(S.x,o)+' '+A354.lu[res];
  const ms=members354(z);
  const opts=[o354('db01',0,o,()=>{for(const p of ms)rel354(p,{affection:3},'db01');}),o354('db01',1,o,()=>mood354(-1))];
  if(res!=='sel')opts.push(o354('db01',2,o,()=>mood354(-1)));
  opts.push(o354('db01',3,o,()=>{}));
  return {o,text,opts};},
 db02:(q,z)=>{const o={},S=SC354.db02;const R=()=>rec354(S.r[0],o);return {o,opts:[
  o354('db02',0,o,R),o354('db02',1,o,()=>{if(h354(z.sk+'|db02')<.3)mood354(2);R();},{roll:1}),
  o354('db02',2,o,()=>{(z.flags??={}).quiet=1;R();}),o354('db02',3,o,()=>{mood354(-1);R();})]};},
 db03:(q,z)=>{
  if(z.stage!=='debut')return null;
  const N=members354(z)[0],o={P:N},C=C354.deb;
  return {o,opts:[0,1,2,3].map(i=>o354('db03',i,o,()=>debut354(z,t354(),i),{sfx:sfx354('shine',(C.btn[i]||C.btn[3])[0])}))};},
 db04:(q,z)=>{const N=members354(z)[0],o={P:N},S=SC354.db04,R=()=>rec354(S.r[0],o);return {o,opts:[
  o354('db04',0,o,()=>{mood354(1);R();}),o354('db04',1,o,()=>{mood354(-1);R();}),
  o354('db04',2,o,()=>{mx354(z,1.03,6);R();}),o354('db04',3,o,()=>{for(const P of parents354())rel354(P,{affection:2},'db04');R();})]};},
 db05:(q,z)=>{
  if(z.stage!=='artist')return null;
  const N=members354(z)[0],o={P:N},S=SC354.db05;
  return {o,opts:[
   o354('db05',0,o,()=>{}),
   o354('db05',1,o,()=>{if(h354(z.sk+'|solo')<.35){mx354(z,1.4,24);rec354(S.r[1],o);}},{sfx:sfx354('ok',.35)}),
   o354('db05',2,o,()=>{next354(z,'ct05',t354()+1);}),
   o354('db05',3,o,()=>{})]};},
 // ---- контракт ----
 ct01:(q,z)=>{
  const ps=parents354(),S=SC354.ct01,o={R:ps[0],P:ps[0]},law=C354.money.lawyer*costY354(z.cc),buy=fin354(z.debt);
  const canLaw=typeof expenseAvailable231==='function'?expenseAvailable231()>=law:true,canBuy=typeof expenseAvailable231==='function'?expenseAvailable231()>=buy:false;
  return {o,opts:[
   o354('ct01',0,o,()=>ct01sign354(z,0)),
   o354('ct01',1,o,()=>{if(typeof spend231==='function'&&!spend231(law,'Юрист'))return;rec354(S.r[1],o);ct01sign354(z,1);},{sfx:money354(law),disabled:!canLaw,why:canLaw?undefined:U354.noMoney.lawyer}),
   o354('ct01',2,o,()=>ct01sign354(z,h354(z.sk+'|short')<C354.artist.short?2:0),{sfx:sfx354('yes',C354.artist.short)}),
   o354('ct01',3,o,()=>{if(typeof spend231==='function'&&!spend231(buy,'Выкуп контракта'))return;rec354(A354.buyout,o);endArtist354(z,'buyout');put354('ct01','buyout',S.b[3][0],[S.b[0][0]]);},
    {label:fill354(U354.buyout,{X:money354(buy)}),hint:fill354(S.b[3][1],o),disabled:!canBuy,why:canBuy?undefined:U354.noBuy})]};},
 ct02:(q,z)=>{const o={},S=SC354.ct02,R=()=>rec354(S.r[0],o);return {o,opts:[
  o354('ct02',0,o,R),o354('ct02',1,o,()=>{if(h354(z.sk+'|ct02|'+t354())<.25)z.debt=Math.round(fin354(z.debt)*.9*100)/100;R();},{roll:1}),
  o354('ct02',2,o,()=>{for(const P of parents354())rel354(P,{trust:2},'ct02');R();}),o354('ct02',3,o,R)]};},
 ct03:(q,z)=>{
  if(s.age<C354.tr.age-3)return null; // с 16
  const K=z.mgr||{f:0},N=members354(z)[0],o={pf:K.f,N:N?given354(N):'',K:calm354('ct03k|'+z.sk,()=>{try{return name(cc354(z),s.gender==='f'?'m':'f').split(' ')[0];}catch(e){return 'Чон';}})},S=SC354.ct03;
  return {o,opts:[
   o354('ct03',0,o,()=>rec354(S.r[0],o)),o354('ct03',1,o,()=>{(z.flags??={}).secret=1;}),
   o354('ct03',2,o,()=>rec354(S.r[1],o)),o354('ct03',3,o,()=>{for(const p of members354(z))rel354(p,{trust:3},'ct03');rec354(S.r[0],o);})]};},
 ct04:(q,z)=>{
  const c=z.contract;if(!c||c.dec!=null||z.stage!=='artist')return null;
  const o={},S=SC354.ct04,X=pick354(C354.artist.renew,z.sk+'|rnw|'+c.until),pd=Math.min(.9,C354.artist.demand*pop354(t354(),z));
  return {o,opts:[
   o354('ct04',0,o,()=>{c.until+=X*12;c.dec=null;rec354(S.r[0],{X:plural354(X,U354.years)});put354('ct04','renew',S.b[0][0],[S.b[2][0]]);}),
   o354('ct04',1,o,()=>{if(h354(z.sk+'|dem|'+c.until)<r2_354(pd))z.take=Math.max(.4,fin354(z.take,C354.money.take)-.15);c.until+=X*12;c.dec=null;rec354(S.r[0],{X:plural354(X,U354.years)});},{sfx:sfx354('yes',pd)}),
   o354('ct04',2,o,()=>{c.dec='leave';rec354(S.r[1],o);put354('ct04','leave',S.b[2][0],[S.b[0][0]]);}),
   o354('ct04',3,o,()=>{})]};},
 ct05:(q,z)=>{
  if(z.stage!=='artist')return null;
  const N=members354(z)[0],o={P:N},S=SC354.ct05;
  const go=(win,settle,i)=>()=>{const u=h354(z.sk+'|ct05|'+i+'|'+t354());
   if(u<win){rec354(S.r[0],{X:plural354(span354(C354.artist.court[0],C354.artist.court[1],z.sk+'|crt'),U354.months)});endArtist354(z,'court');}
   else if(u<win+settle){rec354(S.r[2],o);endArtist354(z,'settle');}
   else{rec354(S.r[1],o);mood354(-4);mx354(z,.9,12);}
   put354('ct05',u<win?'win':u<win+settle?'settle':'lose',S.b[i][0],[S.b[1][0]]);};
  return {o,opts:[
   o354('ct05',0,o,go(.45,.25,0),{sfx:sfx354('win',.45)}),
   o354('ct05',1,o,()=>{}),
   o354('ct05',2,o,go(0,1,2),{roll:1}),
   o354('ct05',3,o,go(.4,.15,3),{sfx:sfx354('win',.4)})]};},
 ct07:(q,z)=>{
  if(z.stage!=='artist')return null;
  const o={},S=SC354.ct07,back=()=>{z.pause=null;rec354(S.r[0],o);};
  return {o,opts:[
   o354('ct07',0,o,back),
   o354('ct07',1,o,()=>{z.pause={why:'scandal',from:t354(),until:t354()+2,soft:1};rec354(S.r[0],o);}),
   o354('ct07',2,o,()=>{if(h354(z.sk+'|ct07')<.5)mx354(z,1.1,24);back();},{sfx:sfx354('ok',.5)}),
   o354('ct07',3,o,()=>{rec354(S.r[1],o);endArtist354(z,'after');put354('ct07','leave',S.b[3][0],[S.b[0][0]]);})]};},
 // ---- скандал ----
 sc01:(q,z)=>{
  if(s.age<16)return null;
  const P=typeof currentPartner==='function'?currentPartner():null,o={P,N:P?given354(P):''},S=SC354.sc01;
  return {o,opts:[
   o354('sc01',0,o,()=>{mx354(z,.85,12);if(P)rel354(P,{trust:5,affection:3},'sc01');rec354(S.r[0],o);}),
   o354('sc01',1,o,()=>{mx354(z,h354(z.sk+'|sc01')<.6?.95:.8,12);if(P)rel354(P,{strain:8},'sc01');rec354(S.r[0],o);},{roll:1}),
   o354('sc01',2,o,()=>{mx354(z,.9,12);rec354(S.r[0],o);}),
   o354('sc01',3,o,()=>{mx354(z,.92,12);if(P)rel354(P,{strain:3},'sc01');rec354(S.r[1],o);})],after:()=>next354(z,'sc04',t354()+1)};},
 sc02:(q,z)=>{const o={},S=SC354.sc02;return {o,opts:[
  o354('sc02',0,o,()=>{mx354(z,.92,8);rec354(S.r[0],o);}),o354('sc02',1,o,()=>{mx354(z,.88,8);rec354(S.r[1],o);}),
  o354('sc02',2,o,()=>mx354(z,h354(z.sk+'|sc02')<.5?.97:.85,8),{roll:1}),o354('sc02',3,o,()=>mx354(z,.85,8))],after:()=>next354(z,'sc04',t354()+1)};},
 sc03:(q,z)=>{const N=members354(z)[0],o={P:N},S=SC354.sc03,pause=()=>{z.pause={why:'scandal',from:t354(),until:t354()+span354(C354.sc.pause[0],C354.sc.pause[1],z.sk+'|scp')};rec354(S.r[1],o);};
  return {o,opts:[
   o354('sc03',0,o,()=>{if(h354(z.sk+'|sc03a')<.5)mx354(z,.9,10);else{mx354(z,.75,12);pause();}},{roll:1}),
   o354('sc03',1,o,()=>{mx354(z,.9,10);rec354(S.r[0],o);}),
   o354('sc03',2,o,()=>{if(h354(z.sk+'|sc03b')>=.4){mx354(z,.7,12);pause();}},{roll:1}),
   o354('sc03',3,o,()=>mx354(z,.85,10))],after:()=>{if(!z.pause)next354(z,'sc04',t354()+1);}};},
 sc04:(q,z)=>{const o={},S=SC354.sc04,R=()=>rec354(S.r[0],o),boy=()=>{if(h354(z.sk+'|boy|'+t354())<C354.sc.boycott&&!z.pause)next354(z,'sc05',t354()+span354(1,2,z.sk+'|boyt'));};
  return {o,opts:[
   o354('sc04',0,o,()=>{R();boy();},{roll:1}),o354('sc04',1,o,()=>{mx354(z,h354(z.sk+'|sc04')<.5?1.05:.95,8);R();boy();},{roll:1}),
   o354('sc04',2,o,()=>{mx354(z,.8,12);next354(z,'sc05',t354()+1);}),o354('sc04',3,o,()=>{mood354(1);rec354(S.r[1],o);boy();},{roll:1})]};},
 sc05:(q,z)=>{const o={},S=SC354.sc05;return {o,opts:[
  o354('sc05',0,o,()=>{mood354(-3);rec354(S.r[0],o);}),
  o354('sc05',1,o,()=>{mx354(z,h354(z.sk+'|sc05')<.5?1.08:.92,8);rec354(S.r[0],o);},{sfx:sfx354('ok',.5)}),
  o354('sc05',2,o,()=>{z.pause={why:'scandal',from:t354(),until:t354()+span354(C354.sc.pause[0],C354.sc.pause[1],z.sk+'|scp5')};rec354(S.r[1],o);}),
  o354('sc05',3,o,()=>{mx354(z,.9,8);mood354(-2);rec354(S.r[0],o);})]};},
 sc06:(q,z)=>{const o={},S=SC354.sc06,R=()=>rec354(S.r[0],o);return {o,opts:[
  o354('sc06',0,o,R),o354('sc06',1,o,()=>{mood354(1);R();}),o354('sc06',2,o,()=>{mx354(z,1.05,12);R();}),o354('sc06',3,o,()=>{(z.flags??={}).image=1;R();})]};},
 // ---- бывший трейни ----
 ex01:(q,z)=>{const o={},S=SC354.ex01,R=()=>rec354(S.r[0],o);return {o,opts:[
  o354('ex01',0,o,()=>{try{s.hobbies??={};s.hobbies.sport??={interest:60,sessions:0};}catch(e){}rec354(S.r[1],o);}),
  o354('ex01',1,o,()=>{mood354(1);R();}),o354('ex01',2,o,()=>{}),
  o354('ex01',3,o,()=>{const p=person354(z.room);if(p){rel354(p,{affection:3},'ex01');try{if(typeof touchContact27527==='function')touchContact27527(p,true);}catch(e){}}R();})]};},
 ex02:(q,z)=>{const p=person354(z.room);if(!p)return null;const o={P:p},S=SC354.ex02,P=typeof currentPartner==='function'?currentPartner():null;
  const seen=()=>{z.seen.ex02n=fin354(z.seen.ex02n)+1;};
  return {o,opts:[
   o354('ex02',0,o,()=>{seen();if(h354(z.sk+'|ex02|'+t354())<.6){rel354(p,{affection:5,trust:2},'ex02');rec354(S.r[1],o);try{if(typeof touchContact27527==='function')touchContact27527(p,true);}catch(e){}}else rec354(S.r[0],o);},{sfx:sfx354('ok',.6)}),
   o354('ex02',1,o,()=>{seen();rec354(S.r[0],o);}),o354('ex02',2,o,()=>seen()),
   o354('ex02',3,o,()=>{seen();if(P)rel354(P,{affection:2},'ex02');rec354(S.r[0],o);},{hidden:!P})]};},
 ex03:(q,z)=>{const p=meetCand354(z);if(!p)return null;const o={P:p,X:plural354(Math.max(1,Math.round((t354()-fin354(z.end?.t,t354()))/12)),U354.years)},S=SC354.ex03,R=()=>rec354(S.r[0],o);
  return {o,opts:[o354('ex03',0,o,()=>{rel354(p,{affection:8,trust:4},'ex03');mood354(2);R();}),o354('ex03',1,o,()=>{rel354(p,{affection:1},'ex03');R();}),
   o354('ex03',2,o,()=>{mood354(-1);R();}),o354('ex03',3,o,()=>{rel354(p,{affection:5,trust:3},'ex03');R();})]};},
 ex04:(q,z)=>{const o={},S=SC354.ex04,P=typeof currentPartner==='function'?currentPartner():null,R=()=>{z.seen.ex04n=fin354(z.seen.ex04n)+1;rec354(S.r[0],o);};
  return {o,opts:[o354('ex04',0,o,()=>{mood354(1);R();}),o354('ex04',1,o,()=>{if(P)rel354(P,{trust:2},'ex04');R();},{hidden:!P}),o354('ex04',2,o,R),o354('ex04',3,o,R)]};},
 ex05:(q,z)=>{const o={},S=SC354.ex05,R=()=>rec354(S.r[0],o);return {o,opts:[o354('ex05',0,o,()=>{mood354(1);R();}),o354('ex05',1,o,()=>{}),o354('ex05',2,o,()=>{mood354(1);R();}),o354('ex05',3,o,R)]};},
 ex06:(q,z)=>{const P=typeof currentPartner==='function'?currentPartner():null;if(!P)return null;const o={P},S=SC354.ex06;return {o,opts:[
  o354('ex06',0,o,()=>{rel354(P,{trust:8,affection:3},'ex06');rec354(S.r[0],o);}),o354('ex06',1,o,()=>{rel354(P,{trust:2},'ex06');rec354(S.r[1],o);}),
  o354('ex06',2,o,()=>rec354(S.r[1],o)),o354('ex06',3,o,()=>{rel354(P,{affection:3},'ex06');rec354(S.r[0],o);})]};},
 ex07:(q,z)=>{const o={},S=SC354.ex07,price=.02*costY354(s.country),can=fin354(s.cash)>=price,kids=(s.people||[]).filter(p=>p&&p.alive!==false&&p.role==='Ребенок'),R=()=>rec354(S.r[0],o);
  return {o,opts:[
   o354('ex07',0,o,()=>{if(typeof spend231==='function'&&!spend231(price,'Лечение колена'))return;s.health=cl354(fin354(s.health)+3,0,100);R();},{sfx:money354(price),disabled:!can,why:can?undefined:U354.noMoney.knee}),
   o354('ex07',1,o,R),o354('ex07',2,o,()=>{s.health=cl354(fin354(s.health)+2,0,100);R();}),
   o354('ex07',3,o,()=>{for(const p of kids)rel354(p,{affection:2},'ex07');R();},{hidden:!kids.length})]};},
 // ---- сторона родителя ----
 pa01:(q,z)=>{const p=person354(q.n);if(!p||p.idol354?.st!=='ask'||!kidOf354(p))return null;/* 275.99 */const o={P:p},S=SC354.pa01,v=p.idol354;
  return {o,opts:[
   o354('pa01',0,o,()=>{rec354(S.r[0],o);v.st='contract';push354('pa02',{n:p.id});}),
   o354('pa01',1,o,()=>{rec354(S.r[0],o);v.st='contract';v.cond=1;push354('pa02',{n:p.id});}),
   o354('pa01',2,o,()=>{rec354(S.r[1],o);v.st='no';rel354(p,{affection:-5,strain:5},'pa01');put354('pa01','no',S.b[2][0],[S.b[0][0]]);}),
   o354('pa01',3,o,()=>{v.st='contract';rel354(p,{strain:2},'pa01');push354('pa02',{n:p.id});})]};},
 pa02:(q,z)=>{const p=person354(q.n);if(!p||p.idol354?.st!=='contract'||!kidOf354(p))return null;/* 275.99 */const o={P:p},S=SC354.pa02,v=p.idol354,law=C354.pa.lawyer*costY354(s.country),can=typeof expenseAvailable231==='function'?expenseAvailable231()>=law:fin354(s.cash)>=law;/* 369: как ct01 */
  const sign=()=>{kidSign354(p,t354());rec354(S.r[0],o);put354('pa02','sign',S.b[0][0],[S.b[2][0]]);};
  return {o,opts:[
   o354('pa02',0,o,sign),
   o354('pa02',1,o,()=>{if(typeof spend231==='function'&&!spend231(law,'Юрист')){push354('pa02',{n:p.id});return;}/* 369: не списалось — окно вернётся */rec354(S.r[1],o);sign();},{sfx:money354(law),disabled:!can,why:can?undefined:U354.noMoney.lawyer}),
   o354('pa02',2,o,()=>{v.st='no';rel354(p,{affection:-5,strain:5},'pa02');put354('pa02','no',S.b[2][0],[S.b[0][0]]);}),
   o354('pa02',3,o,()=>{sign();v.cond=1;})]};},
 pa03:(q,z)=>{const p=person354(q.n);if(!p||p.idol354?.st!=='trainee'||!kidOf354(p))return null;/* 275.99 */const o={P:p},S=SC354.pa03,v=p.idol354;
  return {o,opts:[
   o354('pa03',0,o,()=>{rel354(p,{affection:5,trust:3},'pa03');}),
   o354('pa03',1,o,()=>{v.st='done';v.endT=t354();v.deb=0;rel354(p,{affection:3},'pa03');rec354(S.r[0],o);put354('pa03','home',S.b[1][0],[S.b[3][0]]);}),
   o354('pa03',2,o,()=>{}),
   o354('pa03',3,o,()=>{rel354(p,{strain:2},'pa03');rec354(S.r[1],o);})]};}
};
function mx354(z,k,months){if(!z?.g)return;(z.g.mx??=[]).push({t:t354(),u:t354()+months,k});}
function au04p354(z,i){
 const C=C354.au,tau=talent354(z),mus=!!(s.hobbies?.music);
 let p=(C.pass[0]+C.pass[1]*Math.max(0,tau-.3))*C.btn[i];if(i===1)p*=mus?1.1:.9;
 return r2_354(Math.min(.9,p));
}
function au04pick354(z,i){
 const p=au04p354(z,i),n=fin354(z.au.n)+1,u=h354(z.sk+'|au04|'+n+'|'+i);
 z.au.n=n;z.au.res=u<p?'pass':(!z.au.called&&u<p+C354.au.call)?'call':'fail';
 if(z.au.res==='call')z.au.called=1;
 z.au.p=p;z.au.btn=i;next354(z,'au05',t354()+1);
}
function au06p354(z,i){const C=C354.au;return r2_354(cl354((C.second[0]+C.second[1]*talent354(z))*C.btn2[i],.05,.95));}
function au06pick354(z,i){
 const p=au06p354(z,i),u=h354(z.sk+'|au06|'+i);
 if(u<p){rec354(SC354.au06.r[0]);next354(z,'tr01',t354()+1);}
 else{rec354(SC354.au06.r[1]);endAu354(z);mood354(-2);}
}
function ct01sign354(z,how){
 const c=z.contract,ps=parents354(),minor=s.age<18&&ps.length,S=SC354.ct01;
 if(how===1)z.take=C354.money.lawyerTake;
 if(how===2)c.until-=24;
 const X=Math.round((c.until-c.from)/12);
 rec354(minor?S.r[0]:['must',S.r[0][1],S.recAdult],{X:plural354(X,U354.years),R:ps[0],P:ps[0]});/* 275.99 */
 put354('ct01','sign',S.b[0][0],[S.b[3][0]]);
}
function view354(q,z){
 const k=q.kind,S=SC354[k],W=W354[k];if(!S||!W)return null;
 const v=W(q,z);if(!v)return null;
 const o=v.o||{};
 return {title:fill354(S.t,o),text:v.text!=null?fill354(v.text,o):fill354(S.x,o),opts:v.opts,after:v.after};
}
function skip354(){
 s.pending.shift();save();
 if(s.pending.length)return resolvePending();
 if(!$('#modal').open&&typeof settleChoice==='function'){window.__gateRestore277=1;try{settleChoice();}finally{window.__gateRestore277=0;}return;}
 render();
}
function openWin354(q){
 if(!s||s.dead||!on354())return skip354();
 const z=z354();
 if(!z&&!/^pa0/.test(q.kind))return skip354();
 let v=null;
 try{v=view354(q,z);}catch(e){window.__err354=String(e&&e.stack||e);console.error(e);v=null;}
 if(!v||!v.opts?.length)return skip354();
 try{if(q.shown354==null){q.shown354=t354();if(z){z.seen[q.kind]=t354();z.lastSc={k:q.kind,t:t354()};}}}catch(e){console.error(e);}
 const opts=v.opts.map(o=>({...o,fn:()=>{
  if(s.pending[0]!==q)return;s.pending.shift();
  try{if(z&&z.wait?.k===q.kind)z.wait=null;o.fn?.();v.after?.();}catch(e){window.__err354=String(e&&e.stack||e);console.error(e);}
  try{save();}catch(e){}
 }}));
 const vis=opts.filter(o=>!o.hidden).map(o=>o.label),main=opts.filter(o=>!o.hidden&&!o.disabled).map(o=>o.label).slice(0,2);
 if(typeof nextCard273!=='undefined'&&vis.length){
  const foot=vis.filter(l=>!main.includes(l)); /* 275.99: остальные варианты — видимым рядом внизу, как в 353, а не в «Подробнее» */
  if(typeof foot273!=='undefined')foot.push(foot273);
  nextCard273={kind:'idol354',area:U354.area,build:()=>({rows:[],need:[],more:[],main,foot,text:false,sub:v.text,mainSecondary:true,moreHint:''})};
  try{return show(v.title,'',opts);}finally{nextCard273=null;}
 }
 return show(v.title,v.text,opts);
}

// ---------- Карточка «Агентство и сцена», «Найти действие» ----------
function idolRows354(z){
 const R=U354.rows,t=t354(),rows=[];
 if(!z)return rows;
 const st=z.stage==='ex'?(z.end?.stage==='artist'&&z.end?.B?fill354(U354.stage.exArt,{B:z.end.B}):fill354(U354.stage.ex,{})):fill354(U354.stage[z.stage]||'',{});
 rows.push({label:R.now,value:st});
 if(z.agency)rows.push({label:R.agency,value:z.agency});
 if(z.stage==='trainee'){rows.push({label:R.place,value:fill354(U354.place,{X:place354(z),Z:z.Z})});rows.push({label:R.dorm,value:U354.dorm});}
 if(z.g?.name&&['debut','artist'].includes(z.stage))rows.push({label:R.group,value:'«'+z.g.name+'»'});
 if(['trainee','debut','artist'].includes(z.stage))rows.push({label:R.debt,value:fin354(z.debt)>.5?money354(z.debt):fin354(z.paid)>0?U354.debt0:U354.debtNone});/* 275.99: у нового трейни — «пока нет» */
 if(z.contract?.kind==='artist'&&z.stage==='artist')rows.push({label:R.contract,value:fill354(U354.contract,{D:date354(z.contract.until)})});
 if(z.stage==='artist'&&paused354(t,z))rows.push({label:R.pause,value:z.pause?.why==='scandal'?fill354(U354.pause.scandal,{D:date354(z.pause.until)}):U354.pause.service});
 const h=hours354(shown354());if(h>0)rows.push({label:R.week,value:h+' ч'});/* 275.99: «В неделю: 22 ч» */
 return rows;
}
function idolMenu354(){
 const z=z354();if(!z||!on354())return;
 const t=t354(),opts=[];
 if(z.stage==='trainee')opts.push({label:U354.leave,hint:U354.leaveHint,fn:()=>leaveAsk354()});/* 275.99: через подтверждение */
 if(z.stage==='artist'&&!waiting354('ct05'))opts.push({label:U354.court,hint:U354.courtHint,fn:()=>{if(push354('ct05'))wait354(z,'ct05');save();resolvePending();}});
 opts.push({label:U354.close,fn:()=>{}});
 const rows=idolRows354(z);
 if(typeof nextCard273!=='undefined'){
  nextCard273={kind:'idol354',area:U354.area,title:U354.title,h2:'hide',build:()=>({rows,need:[],more:[],main:opts.filter(o=>o.label!==U354.close).map(o=>o.label).slice(0,2),foot:[U354.close],text:false,sub:''})};
  try{return show(U354.title,'',opts);}finally{nextCard273=null;}
 }
 return show(U354.title,rows.map(r=>r.label+': '+r.value).join('\n'),opts);
}
window.idolMenu354=idolMenu354;
/* 275.99: «Уйти из трейни?» — что потеряется, прежде чем уйти */
function leaveAsk354(){
 const z=z354();if(!z||z.stage!=='trainee')return;
 const L=U354.leaveAsk,rows=[
  {label:L.lost,value:fill354(L.lostV,{X:plural354(fin354(z.trM),U354.months),A:z.agency})},
  {label:L.place,value:fill354(U354.place,{X:place354(z),Z:z.Z})},
  {label:L.debt,value:fin354(z.debt)>.5?fill354(L.debtV,{X:money354(z.debt)}):L.debtNone},
  {label:L.free,value:fill354(L.freeV,{X:C354.tr.hours})}];
 const opts=[{label:L.yes,fn:()=>{const zz=z354();if(!zz||zz.stage!=='trainee')return;endTrainee354(zz,'self',SC354.tr09.r[2]);put354('card','self',U354.leave,[]);save();render();}},
  {label:L.no,fn:()=>idolMenu354()}];
 if(typeof nextCard273!=='undefined'){
  nextCard273={kind:'idol354',area:U354.area,title:L.title,h2:'hide',build:()=>({rows,need:[],more:[],main:[L.yes,L.no],foot:[],text:false,sub:L.sub})};
  try{return show(L.title,'',opts);}finally{nextCard273=null;}
 }
 return show(L.title,rows.map(r=>r.label+': '+r.value).join('\n'),opts);
}
if(B354.actionCatalog24)actionCatalog24=function(...a){
 const list=B354.actionCatalog24.apply(this,a);
 try{const z=z354();if(on354()&&z&&z.stage!=='none'&&Array.isArray(list))list.push({id:'idol354',group:'Работа',label:U354.find,keywords:U354.findKw,reason:'',fn:idolMenu354});}catch(e){console.error(e);}
 return list;
};

// ---------- Мысли 277.1 ----------
function thoughtCands354(){
 const out=[],z=z354();
 if(!z||!on354()||s.age<14||!['trainee','debut','artist','ex'].includes(z.stage))return out;
 const t=t354(),L=z.lastSc,ps=parents354(),rp=person354(z.room);
 // Только сцены, которые правда были (z.seen): диета — после диеты, суд — после суда, служба — у тех, кого призвали.
 // Люди мыслей — родитель (tr-01, tr-04) и сосед (tr-07); нет человека — мысли о нём нет.
 const who=k=>k==='tr01'||k==='tr04'?(ps[0]?{R:ps[0],P:ps[0]}:null):k==='tr07'?(rp?{P:rp}:null):/^pa/.test(k)?null:{};
 const ok=k=>z.seen?.[k]!=null&&SC354[k]?.th?.length&&!!who(k);
 const k0=L&&t-L.t<=6&&ok(L.k)?L.k:null;
 const pool=k0?[k0]:Object.keys(z.seen||{}).filter(ok);
 if(!pool.length)return out;
 const sk=pick354(pool,'thk|'+t),txt=pick354(SC354[sk].th,'tht|'+sk+'|'+t),o=who(sk);
 out.push({src:'idol354',key:'idol354:'+z.stage+':'+sk,w:1,make:()=>({text:fill354(txt,o),stage354:z.stage})});
 return out;
}
if(B354.candidateList2771)candidateList2771=function(...a){
 const out=B354.candidateList2771.apply(this,a);
 try{if(Array.isArray(out))out.push(...thoughtCands354());}catch(e){console.error(e);}
 return out;
};
if(B354.still2771)still2771=function(cur,...a){
 if(cur?.src!=='idol354')return B354.still2771.call(this,cur,...a);
 try{return on354()&&z354()?.stage===cur.stage354;}catch(e){return false;}
};
if(B354.acts2771)acts2771=function(cur,...a){
 if(cur?.src!=='idol354')return B354.acts2771.call(this,cur,...a);
 return [{label:U354.openCard,fn:(...x)=>{try{if(typeof answered27536==='function')answered27536(cur);}catch(e){}return idolMenu354(...x);}}];
};

// ---------- Финал 309 ----------
if(B354.facts309)facts309=function(L,...a){
 const out=B354.facts309.call(this,L,...a);
 try{
  const Z=L?.H?.idol;if(!Z||Z.v!==354||L.child||!Array.isArray(out))return out;
  const mk=(k,v,text,score)=>({k,v,score:Math.round(score*100)/100,text:typeof f309cap==='function'?f309cap(text):text});
  const m=fin354(Z.trM);
  if(m>=6)out.push(mk(L.H.gender==='f'?'idol354f':'idol354',m,fill354(U354.fact.tr,{X:m>=12?plural354(Math.round(m/12),U354.years):plural354(m,U354.months),A:Z.agency}),1.2+Math.min(1.2,m/48)));
  const B=Z.g?.name||Z.end?.B;
  if(B&&(Z.stage==='artist'||Z.end?.stage==='artist'))out.push(mk('idolDeb354',1,fill354(U354.fact.deb,{B}),2.6));
  out.sort((x,y)=>y.score-x.score||String(x.k).localeCompare(String(y.k)));
 }catch(e){console.error(e);}
 return out;
};
try{if(typeof finaleTitles309!=='undefined'&&Array.isArray(finaleTitles309))for(const x of U354.titles)if(!finaleTitles309.some(y=>y.f===x.f&&y.t===x.t))finaleTitles309.push(x);}catch(e){console.error(e);}

// ---------- Продолжение 274 ----------
function carry354(F,O,R){
 if(!F||F===O)return;
 delete F.idol;
 const v=R?.idol354;
 if(v&&(v.st==='trainee'||v.st==='done')){F.idol={v:354,stage:'carry',from:{st:v.st,a:v.a,t0:v.t0,endT:v.endT??v.end,deb:v.deb,B:v.B}};if(v.cc&&v.cc!=='kr')F.idol.from.cc=v.cc;} /* 448 */
}
if(B354.transformLife274)transformLife274=function(F,O,R,...rest){
 const out=B354.transformLife274.call(this,F,O,R,...rest);
 try{carry354(F,O,R);}catch(e){console.error(e);}
 return out;
};
