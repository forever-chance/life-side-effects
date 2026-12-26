'use strict';
// Сборка 294 «Инфляция, цены и содержание» и 294.1 «Вклад» (проект — docs/plans/inflation/design-294.md, данные —
// inflation294-data.js; CHANGES-294.txt).
// • Таблицы игры остаются в деньгах 31.12.2021 (= 1.1.2022). Индекс страны умножает их в момент использования:
//   idx294(cc,'p') — цены, 'w' — зарплаты, 'h' — рыночное жильё (= зарплаты, решение ведущего 3); курс — fx294(cc).
//   Индекс меняется ступенькой в январе (решение 2): ключ — s.year, его подменяет at27514, поэтому прогноз видит январь.
// • Геттеры на countries[cc].cost/.move (цены) и .wage/.tuition (зарплаты), economy97.countries[cc].salary (зарплаты) и
//   .fx (курс), fxRates86[cc] (курс): ≈400 мест, считающих деньги долями, идут через индекс без правки. Абсолютные
//   суммы, посчитанные при загрузке страницы (геттер их не видит): плата программ учёбы programs16 (и 279.1),
//   marketBaselines98 (машины без строки 275.9, щенки), travelDailyLocal100 (поездки), carNew2759 (новые машины) — свои
//   геттеры или обёртки здесь. Поэтому файл стоит ПОСЛЕДНИМ перед bootstrap61.js: всё, что кэширует суммы при загрузке
//   (catalog16, unis2791, markets98, travel-budget100, fixes2759), уже посчитало их в деньгах 2021 года, а геттеры
//   ставятся после — двойного счёта нет. Новый кэш денег при загрузке — геттером или amt294 здесь же.
// • Деньги из таблиц в евро (перелёты, туры, клиники 275.19, машины «из-за границы») переводятся по fxRates86/economy97:
//   геттер курса несёт ещё и рост цен еврозоны (eur294), поэтому они дорожают вместе с ценами; fxRate86 — чистый курс
//   (fx294(to)/fx294(from)), рост цен в нём сокращается.
// • Номинальное в сохранении не пересчитывается: договор аренды — в годовщину по ценам с потолком страны
//   (inflation294RentCap), зарплата героя — в годовщину найма по ценам и 0,8 реального роста средней (дважды в год при
//   инфляции выше 20%),
//   пенсия — от средней зарплаты года назначения и дальше по правилу страны (pen в data), пособие — от средней на
//   начало, своё жильё — по индексу жилья от года покупки; долги, ипотека, залоги, вакансии, объявления, цены в
//   задачах, база налога за год — как были.
// • Старое сохранение — якорь на год открытия (индекс 1, скачка нет), новая жизнь — от 2022, продолжение жизни
//   переносит s.inf294 целиком. Сценарий после 2025 — по зерну жизни s.inf294.seed (хеш, без Math.random игры),
//   шоки — тем же зерном; запись «Цены за год выросли на N%» — только в заметный год.
// • 294.1: проценты по вкладу на деньги сверх запаса на 3 месяца обязательных расходов — строка «Проценты по вкладу»
//   (lines27514, прогноз, monthlyBudget; банк и «по карману» её не видят), зачисляются в начале месяца; налог —
//   по ставке 266 с дня рождения (база tax266().interest294; что не хватило денег — interestDue294, первым же месяцем);
//   переключатель «Проценты на сбережения · …» в «Финансах».
// Отрисовка ничего не пишет в сохранение: отметки договоров, работ и жилья ставятся только в ходе месяца и при открытии.
// Стенды: window.__inf294Off (INF=off) и window.__inf294Mul — только при navigator.webdriver.

const inf294Base={start,monthlyFinance,advanceMonth,rollYear,fxRate86,economyCity97,economyLocal97,
 cityExpenseFactor126,
 loadCharacter:typeof loadCharacter==='function'?loadCharacter:null,
 continueAs274:typeof continueAs274==='function'?continueAs274:null,
 transformLife274:typeof transformLife274==='function'?transformLife274:null,
 lines27514:typeof lines27514==='function'?lines27514:null,
 at27514:typeof at27514==='function'?at27514:null,
 forecast27514:typeof forecast27514==='function'?forecast27514:null,
 monthlyBudget:typeof monthlyBudget==='function'?monthlyBudget:null,
 financeOpts2734:typeof financeOpts2734==='function'?financeOpts2734:null,
 financeBuild2734:typeof financeBuild2734==='function'?financeBuild2734:null,
 pensionCalc283:typeof pensionCalc283==='function'?pensionCalc283:null,
 wage283:typeof wage283==='function'?wage283:null,
 legacy283:typeof legacy283==='function'?legacy283:null,
 widow283:typeof widow283==='function'?widow283:null,
 ubAmt283:typeof ubAmt283==='function'?ubAmt283:null,
 propertyValue:typeof propertyValue==='function'?propertyValue:null,
 propertyRental41:typeof propertyRental41==='function'?propertyRental41:null,
 carNewPrice2759:typeof carNewPrice2759==='function'?carNewPrice2759:null,
 dogCareFactor98:typeof dogCareFactor98==='function'?dogCareFactor98:null,
 salaryEur27529:typeof salaryEur27529==='function'?salaryEur27529:null};
const fin294=v=>Number.isFinite(v)?v:0;

// ---------- хеш и зерно ----------

function u294(key){
 let h=2166136261;key=String(key);
 for(let i=0;i<key.length;i++)h=Math.imul(h^key.charCodeAt(i),16777619);
 h^=h>>>16;h=Math.imul(h,0x85ebca6b);h^=h>>>13;h=Math.imul(h,0xc2b2ae35);h^=h>>>16;
 return ((h>>>0)+.5)/4294967296;
}
// z ~ N(0,1) (Бокс — Мюллер из двух хешей), обрезка ±2,5.
function z294(key){
 const a=u294(key+'|a'),b=u294(key+'|b'),z=Math.sqrt(-2*Math.log(a))*Math.cos(2*Math.PI*b);
 return Math.max(-2.5,Math.min(2.5,fin294(z)));
}
// Зерно — из того, кто вы (страна, личное имя, пол, год и месяц рождения): не Date.now и не visualSeed33, чтобы перезагрузка
// и продолжение жизни (оно переносит s.inf294 целиком) давали тот же сценарий. Фамилии нет: её уточняют имена 271 по
// происхождению родителей, а происхождение берётся из visualHash49 (Date.now) — зерно поплыло бы между запусками.
function seed294(){
 if(!s)return '294';
 const id=[s.birthCountry||s.country,s.name,s.gender,s.birthYear??((s.year||0)-(s.age||0)),s.birthMonth??''].join('|');
 return String((u294('inf294|'+id)*4294967296)>>>0);
}

// ---------- ряды: таблица 2022–2025 + сценарий ----------

const Y0_294=2022;
const eurTable294={2022:8.4,2023:5.4,2024:2.4,2025:2.1}; // ИПЦ еврозоны (HICP), С
let cacheSeed294=null,cache294={},eurCache294=null;
function yi294(Y){return Math.max(0,Math.min(inflation294Scenario.last-Y0_294+1,Math.round(Y)-Y0_294));}
function euro294Series(seed){
 if(eurCache294&&eurCache294.seed===seed)return eurCache294;
 const sc=inflation294Scenario,N=sc.last-Y0_294+2,pi=new Float64Array(N),P=new Float64Array(N);
 let prev=eurTable294[2025];
 for(let i=0;i<N;i++){
  const Y=Y0_294+i;
  if(eurTable294[Y]!=null)pi[i]=eurTable294[Y];
  else{const p=sc.eurMu+sc.phi*(prev-sc.eurMu)+sc.eurSd*z294(seed+'|EUR|'+Y);pi[i]=Math.max(sc.min,Math.min(sc.max,p));}
  prev=pi[i];
 }
 P[0]=1;for(let i=1;i<N;i++)P[i]=P[i-1]*(1+pi[i-1]/100);
 eurCache294={seed,pi,P};
 return eurCache294;
}
function fxSpot294(cc){
 const b=fxBase294[cc];if(Number.isFinite(b)&&b>0)return b;
 return 1;
}
function penGrowth294(d,p,w){
 const r=d.pen||{k:'none'},c=fin294(r.c),k=fin294(r.w);
 switch(r.k){
  case 'lin':return c*p+k*w;
  case 'wage-':return w-.75;
  case 'jp':return Math.min(p,w)-.3;
  case 'triple':return Math.max(p,w,2.5);
  case 'max':return Math.max(p,w);
  case 'plus':return p+.2*Math.max(0,w-p);
  default:return 0;
 }
}
// Якорь инфляции страны на год Y (после 2025 страны выше 3% сходятся к 3%).
function muAt294(d,Y){
 const sc=inflation294Scenario,n=Math.max(0,Y-2025);
 return d.mu>sc.muLong?sc.muLong+(d.mu-sc.muLong)*Math.pow(sc.conv,n):d.mu;
}
// Ряды страны для зерна: π, w (% за год Y), P, W (на 1 января Y, 2022 = 1), F (курс к 2022), I (индексация пенсий).
// 294.2: b — год, с которого действуют правила 294.2 (st.b2942: новая жизнь — 2022, старое сохранение — год первого
// открытия, b = Infinity — всё по правилам 294). Годы до b — ровно как в 294 (те же ключи хеша, те же параметры —
// у Сербии прежние o294), поэтому уровни на 1 января года b и раньше не меняются: скачка нет. С года b:
// • курс страны со своей валютой следует за относительной инфляцией (полный ППС) и возвращается к реальному уровню 2021
//   года: F_{Y+1} = F_Y · (P_{Y+1}/P_Y) / (E_{Y+1}/E_Y) · g · (q_Y)^rho, q = P/(E·F) — реальный курс (2022 = 1);
//   девальвация — скачок курса f при скачке цен x: сверх роста цен курс падает ещё в g = max(1, f/(1+x)) раз;
//   колебание — exp(sd·z) в год (хеш зерна, страны и года);
// • страна евро (и Сербия — деньги игры в евро) курса не имеет: её инфляцию тянет к уровню цен еврозоны
//   (якорь anchor2942: μ − 100·pull·ln q, сдвиг не больше cap п. п., вниз не ниже floor), чтобы реальный курс держался
//   около 2021 года.
// Сдвиг якоря инфляции страны евро, п. п.: −100·pull·ln q, q = P/E на 1 января года, не больше cap.
function pull2942(q){
 const X=typeof inflation2942!=='undefined'?inflation2942:null;
 if(!X||!(X.pull>0)||!(q>0)||!Number.isFinite(q))return 0;
 return Math.max(-X.cap,Math.min(X.cap,-100*X.pull*Math.log(q)));
}
// Якорь страны евро с тягой: вниз — не ниже floor (иначе там, где цены уже ушли от еврозоны, — дефляция годами).
function anchor2942(mu,q){
 const X=typeof inflation2942!=='undefined'?inflation2942:null,v=mu+pull2942(q);
 return X&&Number.isFinite(X.floor)?Math.max(Math.min(mu,X.floor),v):v;
}
function b2942Of294(st){return Number.isFinite(st?.b2942)?st.b2942:Infinity;}
/* 294.3: b2943 — год, с которого действует долгий рост 294.3 (догоняющий рост бедных стран, без обгона богатых); новая
   жизнь — 2022, старое сохранение — год открытия, без поля — ∞ (всё по-старому). */
function b2943Of294(st){return Number.isFinite(st?.b2943)?st.b2943:Infinity;}
function b429Of294(st){return Number.isFinite(st?.b429)?st.b429:Infinity;} /* 429: привязка валюты (cfg429.peg) — с года b429 */
/* 566: b5 — год, с которого страна со своей валютой перешла на евро (557) и её цены идут за еврозоной (euroFrom566 в fixes566.js); без 566 — ∞ */
function b566Of294(st,cc){try{return typeof euroFrom566==='function'?euroFrom566(st,cc):Infinity;}catch(e){return Infinity;}}
function ser294(st,cc){return st?series294(st.seed,cc,b2942Of294(st),b2943Of294(st),b429Of294(st),b566Of294(st,cc)):null;}
function series294(seed,cc,b,b3,b4,b5){
 b=b===Infinity?Infinity:Number.isFinite(b)?Math.max(Y0_294,Math.round(b)):Y0_294;
 b3=b3===Infinity?Infinity:Number.isFinite(b3)?Math.max(Y0_294,Math.round(b3)):b; /* 294.3: без b3 — как b (тесты: правила с 2022) */
 if(cacheSeed294!==seed){cacheSeed294=seed;cache294={};}
 b4=Number.isFinite(b4)?Math.max(Y0_294,Math.round(b4)):Infinity; /* 429 */
 b5=Number.isFinite(b5)?Math.max(Y0_294+1,Math.round(b5)):Infinity; /* 566 */
 const key=cc+'|'+b+'|'+b3+(b4===Infinity?'':'|'+b4)+(b5===Infinity?'':'|e'+b5);
 if(cache294[key])return cache294[key];
 const d0=typeof inflation294Data!=='undefined'?inflation294Data[cc]:null;if(!d0)return null;
 const dOld=d0.o294?{...d0,...d0.o294}:d0; // 294.2: параметры сценария 294 (у Сербии — прежние)
 const sc=inflation294Scenario,N=sc.last-Y0_294+2,E=euro294Series(seed);
 const X=typeof inflation2942!=='undefined'?inflation2942:{rho:0,pull:0,cap:0};
 const pi=new Float64Array(N),w=new Float64Array(N),fxShock=new Float64Array(N).fill(1),dvPi=new Float64Array(N),shocks=[];
 const P=new Float64Array(N),W=new Float64Array(N),F=new Float64Array(N),I=new Float64Array(N);
 P[0]=W[0]=F[0]=I[0]=1;
 const euro=sc.euro.includes(cc),spot=fxSpot294(cc),j5=b5===Infinity?-1:yi294(b5); /* 566 */
 let prev=d0.y[2025]?.[0]??d0.mu;
 for(let i=0;i<N;i++){
  const Y=Y0_294+i,row=d0.y[Y],nw=Y>=b,d=nw?d0:dOld,eu5=j5>=0&&i>=j5; /* 566: после перехода на евро */
  if(row){pi[i]=row[0];w[i]=row[2];prev=row[0];}
  else{
   const n=Y-2025,hi=d.g==='hi',mu=eu5?sc.eurMu:muAt294(d,Y); /* 566: после перехода — цель еврозоны */
   // После проверки 294: разброс сходится в той же доле, что якорь (σ·μ(Y)/μ), реальный рост зарплат выше wrLong — к нему.
   const sd=eu5?Math.min(d.sd,sc.eurSd):d.mu>sc.muLong?d.sd*mu/d.mu:d.sd;
   let wr=d.wr>sc.wrLong?sc.wrLong+(d.wr-sc.wrLong)*Math.pow(sc.conv,n):d.wr;
   /* 294.3: с года b3 — рост «границы» wrLong и догоняющий рост стран ниже уровня Германии (уровень L — таблица 294.3 ×
      реальная зарплата W/P страны к «границе», растущей на wrLong в год с 2026): 100·beta·ln(1/L) п. п. */
   const X3=typeof inflation2943!=='undefined'?inflation2943:null,T3=X3?.rows?.[cc]?.T;
   if(Y>=b3&&T3>0&&X3.beta>0){
    const L=T3*(W[i]/P[i])/Math.pow(1+sc.wrLong/100,Math.max(0,Y-2025));
    wr=sc.wrLong+(L>0&&L<1?100*X3.beta*Math.log(1/L):0);
   }
   // 294.2: евро — тяга к уровню цен еврозоны прибавляется к якорю (не к π: через phi она копилась бы до cap/(1−phi)).
   /* 566: страна, перешедшая на евро, — тот же якорь, но уровень цен к еврозоне считается от января перехода (скачка нет) */
   const muE=eu5?anchor2942(mu,(P[i]/E.P[i])/(P[j5]/E.P[j5])):nw&&euro?anchor2942(mu,P[i]/E.P[i]):mu;
   let p=muE+sc.phi*(prev-muE)+sd*z294(seed+'|'+cc+'|'+Y),wAdj=0;
   const chance=hi?sc.shock.oecd+((sc.shock[d.g]||0)-sc.shock.oecd)*Math.pow(sc.conv,n):(sc.shock[d.g]||0);
   if(u294(seed+'|'+cc+'|shock|'+Y)<chance){
    let kind=u294(seed+'|'+cc+'|kind|'+Y)<(sc.devalShare[d.g]||0)?'deval':'recession';
    if(kind==='deval'&&Y>=b4&&typeof cfg429!=='undefined'&&cfg429.peg?.[cc])kind='recession'; /* 429: валюта привязана — вместо девальвации спад */
    if(kind==='deval'&&eu5)kind='recession'; /* 566: в евро своей валюты нет */
    if(kind==='deval'){
     const a=u294(seed+'|'+cc+'|dv|'+Y),bb=u294(seed+'|'+cc+'|df|'+Y),x=sc.deval.pi[0]+(sc.deval.pi[1]-sc.deval.pi[0])*a;
     p+=x;dvPi[i]=x;
     if(!euro)fxShock[i]=sc.deval.fx[0]+(sc.deval.fx[1]-sc.deval.fx[0])*bb;
    }else{p+=sc.recession.pi;wAdj=sc.recession.w;}
    shocks.push({y:Y,kind});
   }
   p=Math.max(sc.min,Math.min(sc.max,p));
   pi[i]=p;w[i]=p+wr+sc.lag*(prev-p)+wAdj;prev=p;
  }
  if(i+1>=N)break;
  P[i+1]=P[i]*(1+pi[i]/100);
  W[i+1]=W[i]*(1+w[i]/100);
  I[i+1]=I[i]*Math.max(.9,1+penGrowth294(d,pi[i],w[i])/100);
  if(euro)F[i+1]=1;
  else if(eu5)F[i+1]=F[i]; /* 566: курс закреплён на курсе перехода */
  else if(row&&Y>=2022)F[i+1]=row[1]/spot;
  else if(nw){
   // 294.2: курс следует за относительной инфляцией и возвращается к реальному уровню 2021 года.
   const q=P[i]/(E.P[i]*F[i]),g=Math.max(1,fxShock[i]/(1+dvPi[i]/100));
   const nz=X.sd>0?Math.exp(X.sd*z294(seed+'|'+cc+'|fx2942|'+Y)):1; // колебание курса (хеш, без Math.random)
   F[i+1]=F[i]*(P[i+1]/P[i])/(E.P[i+1]/E.P[i])*g*nz*(q>0&&Number.isFinite(q)?Math.pow(q,X.rho):1);
  }
  else F[i+1]=F[i]*Math.max(.5,1+sc.fxK*(pi[i]-E.pi[i])/100)*fxShock[i];
  if(!(F[i+1]>0)||!Number.isFinite(F[i+1]))F[i+1]=F[i];
 }
 cache294[key]={pi,w,P,W,F,I,shocks};
 return cache294[key];
}
// Сырые уровни (для тестов и дефлятора машин): уровень на 1 января Y, 2022 = 1.
// 294.2: без зерна — ряды открытой жизни с её годом правил b2942; с зерном (тесты) — правила 294.2 с 2022 года.
function rawSer294(seed,cc){return seed!=null?series294(seed,cc):s?.inf294?.seed!=null?ser294(s.inf294,cc):series294('294',cc);}
function rawP294(cc,Y,seed){const S=rawSer294(seed,cc);return S?S.P[yi294(Y)]:1;}
function rawW294(cc,Y,seed){const S=rawSer294(seed,cc);return S?S.W[yi294(Y)]:1;}
function rawFX294(cc,Y,seed){const S=rawSer294(seed,cc);return S?S.F[yi294(Y)]:1;}
function shocks294(cc,Y,seed){const S=rawSer294(seed,cc);return S?S.shocks.filter(x=>Y==null||x.y===Y):[];}

// ---------- индекс ----------

let raw294=0,starting294=0,carry294=null,rest294=null,fc294=null;
function off294(){
 if(raw294>0)return true;
 try{return !!(window.__inf294Off&&navigator.webdriver);}catch(e){return false;}
}
function mul294(){try{const m=window.__inf294Mul;return navigator.webdriver&&Number.isFinite(m)&&m>0?m:1;}catch(e){return 1;}}
// Как без индекса (уровень 2021 года): для формул, которым нужен уровень цен страны в евро (уход за собакой, бедность
// страны 275.29, городской множитель еды), а не сумма.
function rawCall294(fn,self,args){raw294++;try{return fn.apply(self,args);}finally{raw294--;}}
function create294(mode){
 const st={v:1,seed:seed294(),a:mode==='new'?Y0_294:(Number.isFinite(s.year)?s.year:Y0_294),dep:true};
 // car — поправка цен машин 275.9 к деньгам 2021 (carDeflate294): только жизнь, начатая с 294.
 if(mode==='new')st.car=1;
 // 294.2: год, с которого курс следует за ценами (b2942Of294): новая жизнь — с начала, старое сохранение — с года открытия.
 st.b2942=mode==='new'?Y0_294:st.a;
 st.b2943=st.b2942; /* 294.3: уровни стран и долгий рост — новая жизнь с начала, старое сохранение — с года открытия */
 if(carry294&&carry294.seed!=null){st.seed=carry294.seed;st.a=carry294.a;st.dep=carry294.dep!==false;if(carry294.car)st.car=1;else delete st.car;
  st.b2942=Number.isFinite(carry294.b2942)?carry294.b2942:(Number.isFinite(s.year)?s.year:st.a);
  st.b2943=Number.isFinite(carry294.b2943)?carry294.b2943:(Number.isFinite(s.year)?s.year:st.a);
  if(Number.isFinite(carry294.b429))st.b429=carry294.b429; /* 429: продолжение переносит год правил 429 */}
 else if(mode==='new'&&typeof on429==='function'&&on429())st.b429=st.a; /* 429: новая жизнь — правила 429 с начала рядов, до первого расчёта цен (стартовые деньги) */
 /* 566: год правил 566 — продолжение переносит, новая жизнь — с начала рядов (до первого расчёта цен) */
 if(carry294&&carry294.seed!=null){if(Number.isFinite(carry294.b566))st.b566=carry294.b566;}
 else if(mode==='new'&&typeof flag566==='function'&&flag566())st.b566=st.a;
 return st;
}
function state294(){
 if(typeof s==='undefined'||!s)return null;
 const st=s.inf294;
 if(st&&st.v===1&&st.seed!=null&&Number.isFinite(st.a))return st;
 if(starting294&&s.country){s.inf294=create294('new');return s.inf294;}
 return null; // нет состояния (стенд, путь мимо обёрток) — якорь на этот год: индекс 1
}
function anchor294(){const st=state294();return st?st.a:(s?.year??Y0_294);}
function lvl294(cc,kind,Y){
 const st=state294();if(!st)return 1;
 const S=ser294(st,cc);if(!S)return 1;
 const a=st.a,y=Math.max(Number.isFinite(Y)?Y:s.year,a),arr=kind==='p'?S.P:S.W;
 const v=arr[yi294(y)]/arr[yi294(a)];
 return Number.isFinite(v)&&v>0?v:1;
}
function idx294(cc,kind='p',Y){
 if(typeof s==='undefined'||!s||off294())return 1;
 return lvl294(cc,kind,Y)*mul294();
}
function amt294(base,cc,kind='p',Y){return fin294(base)*idx294(cc,kind,Y);}
// Цены еврозоны (для таблиц в евро).
function eur294(Y){
 if(typeof s==='undefined'||!s||off294())return 1;
 const st=state294();if(!st)return 1;
 const E=euro294Series(st.seed),a=st.a,y=Math.max(Number.isFinite(Y)?Y:s.year,a);
 const v=E.P[yi294(y)]/E.P[yi294(a)];
 return (Number.isFinite(v)&&v>0?v:1)*mul294();
}
function fxIdx294(cc,Y){
 if(typeof s==='undefined'||!s||off294())return 1;
 const st=state294();if(!st)return 1;
 const S=ser294(st,cc);if(!S)return 1;
 const a=st.a,y=Math.max(Number.isFinite(Y)?Y:s.year,a),v=S.F[yi294(y)]/S.F[yi294(a)];
 return Number.isFinite(v)&&v>0?v:1;
}
// Курс игры: единиц валюты cc за евро в год Y (чистый курс, без роста цен).
function fx294(cc,Y){return (fxBase294[cc]||1)*fxIdx294(cc,Y);}
// Инфляция цен за год Y−1 (то, что выросло к 1 января Y), %.
function piLast294(cc,Y){
 const st=state294(),S=ser294(st,cc);if(!S)return 0;
 return S.pi[yi294((Number.isFinite(Y)?Y:s.year)-1)];
}
function wLast294(cc,Y){
 const st=state294(),S=ser294(st,cc);if(!S)return 0;
 return S.w[yi294((Number.isFinite(Y)?Y:s.year)-1)];
}
// Пенсия: индекс правила страны от года назначения Yg до последнего пересчёта — без роста до якоря. Рост за год делится
// поровну (в долях) между месяцами пересчёта pen.m: у nl — половина в январе, половина в июле, у ca — по четверти.
function penIdx294(cc,Yg){
 if(typeof s==='undefined'||!s||off294())return 1;
 const st=state294(),d=inflation294Data[cc],S=ser294(st,cc);
 if(!S||!d?.pen||!d.pen.m?.length||d.pen.k==='none')return 1;
 const Y=s.year,M=s.clock?.month??0,ms=d.pen.m,j=ms.filter(m=>m-1<=M).length;
 const from=Math.max(Number.isFinite(Yg)?Yg:st.a,st.a);
 if(Y<=from)return 1;
 const a=S.I[yi294(Y-1)],b=S.I[yi294(Y)],v=a*Math.pow(b/a,j/ms.length)/S.I[yi294(from)];
 return Number.isFinite(v)&&v>0?v:1;
}

// ---------- даты: тик → месяц и год ----------

// Покой (тик T, месяц m0, год y0) — это месяц, который спишет тик T+1. Внутри at27514 — исходный покой (rest294).
function rest294Now(){
 if(rest294)return rest294;
 const x=s.clock;return {T:x.ticks,m:x.month,y:s.year,inMonth:false};
}
// Месяц и год, которые списывает тик t (как at27514: month = m0+k−1 на тике T+k).
function dateAt294(t){
 const r=rest294Now(),n=r.m+(t-r.T)-1;
 return {y:r.y+Math.floor(n/12),m:((n%12)+12)%12};
}
// В ходе месяца (тик уже прибавлен, месяц ещё прежний) — тот же месяц, что на тике x.ticks.
let month294=0;
function yearAt294(t){
 if(month294&&!rest294)return s.year+Math.floor((s.clock.month+(t-s.clock.ticks))/12);
 return dateAt294(t).y;
}
function monthLabel294(t){
 let y,m;
 if(month294&&!rest294){const n=s.clock.month+(t-s.clock.ticks);y=s.year+Math.floor(n/12);m=((n%12)+12)%12;}
 else({y,m}=dateAt294(t));
 const names=['январе','феврале','марте','апреле','мае','июне','июле','августе','сентябре','октябре','ноябре','декабре'];
 return {y,m,prep:names[m]+' '+y,nom:(typeof months!=='undefined'?months[m]:String(m+1)).toLowerCase()+' '+y};
}
// Год, к которому относится не помеченная ещё запись (договор, пенсия, покупка): год месяца, который её отметит, —
// год в покое (внутри прогноза — исходный покой).
function yearNow294(){return rest294?rest294.y:s.year;}

// ---------- зарплата героя ----------

function jobCc294(j){return s.country;}
function nextStep294(cc,tt){
 const y6=yearAt294(tt+6);
 return piLast294(cc,y6)>inflation294Salary.twiceAbove?tt+6:tt+12;
}
// После проверки 294: цены целиком и k реального роста средней зарплаты (было 1 + k·номинальный рост).
function salFactor294(Wn,w,Pn,p){const f=(Pn/p)*(1+inflation294Salary.k*((Wn/Pn)/(w/p)-1));return Number.isFinite(f)&&f>1?f:1;}
// Уровень цен прошлой ступени. Отметка без p (сборка 294 до проверки) — уровень года её тика: то же, что записала бы
// сейчас (уровень — чистая функция года), скачка нет.
function tagP294(cc,tag){return Number.isFinite(tag?.p)&&tag.p>0?tag.p:lvl294(cc,'p',yearAt294(tag.t));}
// Зарплата работы j на тике t (чистая функция; та же, что поставит ступень месяца).
function salaryAt294(j,t){return salarySim294(j,t).sal;}
// Зарплата и отметка ступени на тике t — то же, что поставит salaryStep294.
function salarySim294(j,t){
 if(!j||!Number.isFinite(j.salary)||off294())return {sal:j?.salary,tag:j?.idx294};
 const cc=jobCc294(j),r=rest294Now();
 let tag=j.idx294&&j.idx294.cc===cc?j.idx294:null;
 let tt=tag?tag.t:r.T+1,w=tag?tag.w:lvl294(cc,'w',yearAt294(r.T+1)),p=tag?tagP294(cc,tag):lvl294(cc,'p',yearAt294(r.T+1)),sal=j.salary;
 let last=tag?.last;
 for(let g=0;g<6;g++){
  const ts=nextStep294(cc,tt);if(ts>t)break;
  const Wn=lvl294(cc,'w',yearAt294(ts)),Pn=lvl294(cc,'p',yearAt294(ts)),before=sal;sal=Math.round(sal*salFactor294(Wn,w,Pn,p));w=Wn;p=Pn;tt=ts;
  last={t:ts,pct:before>0?(sal/before-1)*100:0};
 }
 return {sal,tag:{t:tt,w,p,cc,...(last?{last}:{})}};
}
// Ступень месяца (в ходе месяца, тик уже прибавлен).
function salaryStep294(){
 const j=s.job;if(!j||!Number.isFinite(j.salary))return;
 const cc=jobCc294(j),t=s.clock.ticks;
 if(!j.idx294||j.idx294.cc!==cc){j.idx294={t,w:lvl294(cc,'w',s.year),p:lvl294(cc,'p',s.year),cc};return;}
 const ts=nextStep294(cc,j.idx294.t);
 if(t<ts)return;
 const Wn=lvl294(cc,'w',s.year),Pn=lvl294(cc,'p',s.year),f=salFactor294(Wn,j.idx294.w,Pn,tagP294(cc,j.idx294)),before=j.salary;
 if(!off294())j.salary=Math.round(j.salary*f);
 j.idx294={t,w:Wn,p:Pn,cc,last:{t,pct:before>0?(j.salary/before-1)*100:0}};
}

// ---------- аренда по договору ----------

function lease294(){try{return typeof housingListing41==='function'?housingListing41():null;}catch(e){return null;}}
function rentCap294(cc){return inflation294RentCap[cc]??Infinity;}
function rentFactor294(cc,Pn,p){const f=Math.min(1+rentCap294(cc),Pn/p);return Number.isFinite(f)&&f>1?f:1;}
function rentAt294(q,t){return rentSim294(q,t).rent;}
function rentSim294(q,t){
 if(!q||!Number.isFinite(q.rent)||off294())return {rent:q?.rent,tag:q?.idx294};
 const cc=q.country||s.country,r=rest294Now(),tag=q.idx294&&q.idx294.cc===cc?q.idx294:null;
 let tt=tag?tag.t:r.T+1,p=tag?tag.p:lvl294(cc,'p',yearAt294(r.T+1)),rent=q.rent;
 let last=tag?.last;
 for(let g=0;g<4;g++){
  const ts=tt+12;if(ts>t)break;
  const Pn=lvl294(cc,'p',yearAt294(ts)),before=rent;rent=Math.round(rent*rentFactor294(cc,Pn,p));p=Pn;tt=ts;
  last={t:ts,pct:before>0?(rent/before-1)*100:0};
 }
 return {rent,tag:{t:tt,p,cc,...(last?{last}:{})}};
}
// На время fn: зарплата и аренда — как на тике t (с отметками ступеней, чтобы вложенный расчёт не поставил их второй раз).
function withSteps294(t,fn){
 const j=s.job,q=lease294(),keepJ=j?[j.salary,j.idx294]:null,keepQ=q?[q.rent,q.idx294]:null;
 try{
  if(j&&Number.isFinite(j.salary)){const x=salarySim294(j,t);j.salary=x.sal;j.idx294=x.tag;}
  if(q&&Number.isFinite(q.rent)){const x=rentSim294(q,t);q.rent=x.rent;q.idx294=x.tag;}
  return fn();
 }finally{
  if(keepJ){j.salary=keepJ[0];if(keepJ[1]===undefined)delete j.idx294;else j.idx294=keepJ[1];}
  if(keepQ){q.rent=keepQ[0];if(keepQ[1]===undefined)delete q.idx294;else q.idx294=keepQ[1];}
 }
}
function rentStep294(){
 const q=lease294();if(!q||!Number.isFinite(q.rent))return;
 const cc=q.country||s.country,t=s.clock.ticks;
 if(!q.idx294||q.idx294.cc!==cc){q.idx294={t,p:lvl294(cc,'p',s.year),cc};return;}
 if(t<q.idx294.t+12)return;
 const Pn=lvl294(cc,'p',s.year),f=rentFactor294(cc,Pn,q.idx294.p),before=q.rent;
 if(!off294())q.rent=Math.round(q.rent*f);
 q.idx294={t,p:Pn,cc,last:{t,pct:before>0?(q.rent/before-1)*100:0}};
}

// ---------- отметки (только в ходе месяца и при открытии) ----------

// Год тика t в ходе месяца (тик уже прибавлен, месяц ещё прежний) и при открытии — с точностью до месяца.
function yearOfTick294(t){return s.year+Math.floor(((s.clock?.month??0)+(t-(s.clock?.ticks??t)))/12);}
function tagAll294(year){
 for(const p of s.properties||[])if(p&&p.y294==null)p.y294=year;
 // Жильё близких и общее (estates58): цена — объявления года покупки. Без отметки (старое сохранение) — год создания
 // записи, не раньше якоря: всё, что было до открытия, — в деньгах года якоря.
 try{
  if(s.estates58&&typeof estates58==='function'){
   const a0=state294()?.a??year;
   for(const a of estates58().assets||[])if(a?.type==='property'&&a.property&&a.property.y294==null)
    a.property.y294=Math.max(a0,Math.min(year,Number.isFinite(a.created)?yearOfTick294(a.created):year));
  }
 }catch(e){console.error(e);}
 const st=typeof s.pension283==='object'&&s.pension283?s.pension283:null;
 if(st){
  if(st.ret&&st.ret.y294==null)st.ret.y294=year;
  if(st.widow&&st.widow.y294==null)st.widow.y294=year;
  if(st.claim&&st.claim.y294==null)st.claim.y294=year;
 }
}
function ensure294(mode){
 if(!s||!s.country)return null;
 if(!(s.inf294&&s.inf294.v===1&&s.inf294.seed!=null&&Number.isFinite(s.inf294.a))){
  s.inf294=create294(mode);
  // Старое сохранение: всё, что уже есть, — в деньгах года открытия (якорь), индекс от него.
  if(mode!=='new')tagAll294(s.inf294.a);
 }
 // 294.2: сохранение сборки 294 — правила курса 294.2 с года открытия (до него ряды прежние, скачка нет).
 if(!Number.isFinite(s.inf294.b2942))s.inf294.b2942=Number.isFinite(s.year)?s.year:s.inf294.a;
 // 294.3: сохранение до 294.3 — уровни стран входят ступенями с года открытия, долгий рост 294.3 — с него же.
 if(!Number.isFinite(s.inf294.b2943))s.inf294.b2943=Number.isFinite(s.year)?s.year:s.inf294.a;
 return s.inf294;
}
start=function(...args){
 starting294++;
 try{return inf294Base.start.apply(this,args);}
 finally{starting294--;try{if(s&&!s.dead)ensure294('new');}catch(e){console.error(e);}}
};
if(inf294Base.loadCharacter)loadCharacter=function(...args){
 const out=inf294Base.loadCharacter.apply(this,args);
 try{if(s)ensure294('open');}catch(e){console.error(e);}
 return out;
};
if(inf294Base.continueAs274)continueAs274=function(...args){
 const keep=carry294;
 carry294=s?.inf294?JSON.parse(JSON.stringify(s.inf294)):null;
 try{return inf294Base.continueAs274.apply(this,args);}finally{carry294=keep;}
};
// Продолжение жизни: цены, курс и вклад — те же, что были (s.inf294 целиком), иначе цены прыгнут.
if(inf294Base.transformLife274)transformLife274=function(F,O,...rest){
 const out=inf294Base.transformLife274.call(this,F,O,...rest);
 try{if(s&&O?.inf294&&O.inf294.v===1)s.inf294=JSON.parse(JSON.stringify(O.inf294));}catch(e){console.error(e);}
 return out;
};
try{if(typeof s!=='undefined'&&s&&s.country)ensure294('open');}catch(e){}

// ---------- геттеры ----------

const countryBase294={};
for(const [cc,k] of Object.entries(countries)){
 const b=countryBase294[cc]={};
 for(const [prop,kind] of [['cost','p'],['move','p'],['wage','w'],['tuition','w']]){
  if(!Number.isFinite(k[prop]))continue;
  b[prop]=k[prop];
  Object.defineProperty(k,prop,{configurable:true,enumerable:true,get(){return b[prop]*idx294(cc,kind);},set(v){b[prop]=v;}});
 }
}
// Курс: база — fxRates86 (у economy97 — его курс) на конец 2021 года.
const fxBase294={...fxRates86};
const ecoBase294={};
for(const [cc,e] of Object.entries(economy97.countries)){
 const b=ecoBase294[cc]={salary:e.salary,fx:e.fx};
 Object.defineProperty(e,'salary',{configurable:true,enumerable:true,get(){return b.salary*idx294(cc,'w');},set(v){b.salary=v;}});
 Object.defineProperty(e,'fx',{configurable:true,enumerable:true,get(){return b.fx*fxIdx294(cc)*eur294();},set(v){b.fx=v;}});
}
for(const cc of Object.keys(fxRates86)){
 Object.defineProperty(fxRates86,cc,{configurable:true,enumerable:true,get(){return (fxBase294[cc]||1)*fxIdx294(cc)*eur294();},set(v){fxBase294[cc]=v;}});
}
fxRate86=function(from,to=s.country){return fx294(to)/fx294(from);};
// Сербия хранит деньги в евро: динары города переводятся по прежнему курсу (рост цен — уже в индексе страны).
economyLocal97=function(value,country){return country==='rs'?value/ecoBase294.rs.fx:value;};
// Город: зарплата — по зарплатам, аренда и цена м² — по жилью (= зарплаты).
economyCity97=function(country,city){
 const r=inf294Base.economyCity97.call(this,country,city);
 if(!r)return r;
 const w=idx294(country,'w'),h=idx294(country,'h');
 return {...r,wage:r.wage*w,rent:r.rent*h,purchaseM2:r.purchaseM2*h};
};
cityExpenseFactor126=function(...args){return rawCall294(inf294Base.cityExpenseFactor126,this,args);};
if(inf294Base.dogCareFactor98)dogCareFactor98=function(...args){return rawCall294(inf294Base.dogCareFactor98,this,args);};
if(inf294Base.salaryEur27529)salaryEur27529=function(...args){return rawCall294(inf294Base.salaryEur27529,this,args);};
// Суммы, посчитанные при загрузке страницы.
if(typeof marketBaselines98==='object')for(const [cc,row] of Object.entries(marketBaselines98)){
 if(!Array.isArray(row))continue;
 const b=[...row];
 for(let i=0;i<b.length;i++)Object.defineProperty(row,i,{configurable:true,enumerable:true,get(){return b[i]*idx294(cc,'p');},set(v){b[i]=v;}});
}
if(typeof travelDailyLocal100==='object')for(const cc of Object.keys(travelDailyLocal100)){
 let b=travelDailyLocal100[cc];
 Object.defineProperty(travelDailyLocal100,cc,{configurable:true,enumerable:true,get(){return b*idx294(cc,'p');},set(v){b=v;}});
}
// Плата за программу учёбы (catalog16, 279.1) — как countries.tuition: по зарплатам страны программы.
function feeGetter294(p){
 if(!p||typeof p!=='object'||!Number.isFinite(p.fee))return;
 const d=Object.getOwnPropertyDescriptor(p,'fee');if(!d||d.get)return;
 let b=p.fee;
 Object.defineProperty(p,'fee',{configurable:true,enumerable:true,get(){return b*idx294(p.country,'w');},set(v){b=v;}});
}
for(const list of [typeof programs16!=='undefined'?programs16:null,typeof retiredPrograms2791!=='undefined'?retiredPrograms2791:null,typeof aliasPrograms27914!=='undefined'?aliasPrograms27914:null])
 if(Array.isArray(list))for(const p of list)feeGetter294(p);
// Новые машины (275.9): цены 2024–25 → деньги 2021 точным дефлятором (у ru, tr, eg, pl), дальше — по ценам страны.
// Таблица 275.9 не меняется (с INF=off цены — как до 294): поправка — множителем в обёртке, цена линейна по ней.
const carDeflate294={};
if(typeof carCountry2759==='object')for(const cc of inflation294CarDeflate){
 const row=carCountry2759[cc];if(!Array.isArray(row)||!(row[1]>0))continue;
 const P=series294('294',cc)?.P[yi294(2026)];if(P>0)carDeflate294[cc]=(Math.round(1e4/P)/1e4)/row[1];
}
if(inf294Base.carNewPrice2759)carNewPrice2759=function(model,country,...rest){
 const n=inf294Base.carNewPrice2759.call(this,model,country,...rest);
 if(!(n>0)||off294())return n;
 const k=idx294(country,'p')*(state294()?.car?carDeflate294[country]||1:1);
 if(k===1)return n;
 const v=n*k;return typeof round3_2759==='function'?round3_2759(v):Math.round(v/100)*100||n;
};

// Своё дело: рынок вида (businessMarket165 — суммы в евро 2021 года, посчитанные при загрузке) — без индекса (и курса, и
// зарплат 263 в отношении стран), потом аренда — по жилью, реклама, расходы и вложения — по ценам, зарплата сотрудника —
// по зарплатам страны дела. Иначе выручка (от средней зарплаты) росла бы, а постоянные расходы стояли на месте.
if(typeof enterpriseMarket165==='function'){
 const base=enterpriseMarket165;
 enterpriseMarket165=function(b,...args){
  if(!b||off294())return base.call(this,b,...args);
  const m=rawCall294(base,this,[b,...args]);
  if(!m||!countries[b.country])return m;
  const p=idx294(b.country,'p'),h=idx294(b.country,'h'),w=idx294(b.country,'w');
  const out={...m};
  for(const [k,f] of [['rent',h],['advertising',p],['overhead',p],['startup',p],['wage',w]])if(Number.isFinite(out[k]))out[k]=Math.round(out[k]*f);
  return out;
 };
}

// ---------- пенсии и пособия (pensions283) ----------

// Средняя зарплата для пенсии: на год назначения, дальше — по правилу страны (не по нынешним зарплатам).
let pen294=null;
function grantYear294(o){return Number.isFinite(o?.y294)?o.y294:yearNow294();}
if(inf294Base.wage283)wage283=function(cc,...rest){
 const v=inf294Base.wage283.call(this,cc,...rest);
 if(!pen294||off294())return v;
 const now=idx294(cc,'w');if(!(now>0))return v;
 if(pen294.ub)return v/now*idx294(cc,'w',pen294.Y);
 return v/now*idx294(cc,'w',pen294.Y)*penIdx294(cc,pen294.Y);
};
if(inf294Base.pensionCalc283)pensionCalc283=function(...args){
 const st=typeof st283==='function'?st283():null,ret=st?.ret;
 if(pen294)return inf294Base.pensionCalc283.apply(this,args);
 let Y=null;
 if(ret)Y=grantYear294(ret);
 // Прогноз: пенсию назначат в одном из ближайших месяцев (begin283) — дальше она по правилу страны от года того месяца.
 else if(fc294&&typeof retired283==='function'&&retired283()){fc294.retY??=s.year;Y=fc294.retY;}
 if(Y==null)return inf294Base.pensionCalc283.apply(this,args);
 const keep=pen294;pen294={Y};
 try{return inf294Base.pensionCalc283.apply(this,args);}finally{pen294=keep;}
};
// Прежняя сумма (старое сохранение) — по правилу страны с года назначения (не раньше якоря).
if(inf294Base.legacy283)legacy283=function(st,...rest){
 const v=inf294Base.legacy283.call(this,st,...rest);
 const l=st?.ret?.legacy;if(!(v>0)||!l)return v;
 return v*penIdx294(l.cc||s.country,grantYear294(st.ret));
};
if(inf294Base.widow283)widow283=function(...args){
 const v=inf294Base.widow283.apply(this,args);
 if(!(v>0))return v;
 try{const w=typeof widowInfo283==='function'&&typeof st283==='function'?widowInfo283(st283()):null;return w?v*penIdx294(w.cc||s.country,grantYear294(w)):v;}catch(e){return v;}
};
// Пособие — от средней зарплаты на начало и до конца срока не меняется.
if(inf294Base.ubAmt283)ubAmt283=function(c,...rest){
 if(!c||pen294)return inf294Base.ubAmt283.call(this,c,...rest);
 const keep=pen294;pen294={Y:grantYear294(c),ub:true};
 try{return inf294Base.ubAmt283.call(this,c,...rest);}finally{pen294=keep;}
};

// ---------- своё жильё ----------

function hRatio294(p){
 if(!p||off294())return 1;
 const cc=countries[p.country]?p.country:s.country,Yp=Number.isFinite(p.y294)?p.y294:yearNow294();
 const v=idx294(cc,'h')/idx294(cc,'h',Yp);
 return Number.isFinite(v)&&v>0?v:1;
}
if(inf294Base.propertyValue)propertyValue=function(p,...rest){return inf294Base.propertyValue.call(this,p,...rest)*hRatio294(p);};
// Сдача своего жилья по объявлению — по рынку жилья, как стоимость.
if(inf294Base.propertyRental41)propertyRental41=function(p,...rest){
 const v=inf294Base.propertyRental41.call(this,p,...rest);
 return p?.listing41?v*hRatio294(p):v;
};

// Жильё близких, общие доли и наследство (estates58): цена записи — объявление года покупки; отметка y294 ставится при
// создании записи (копия в s.properties при наследстве и обратно — copyJourney57 — её сохраняет), стоимость — тем же
// множителем жилья, что своё жильё. Без этого наследство оставалось в цене года покупки (tr: 62 млн против рынка 278).
if(typeof addNPCProperty58==='function'){
 const base=addNPCProperty58;
 addNPCProperty58=function(...args){
  const a=base.apply(this,args);
  try{if(a?.property&&a.property.y294==null&&state294())a.property.y294=yearNow294();}catch(e){console.error(e);}
  return a;
 };
}
if(typeof assetValue58==='function'){
 const base=assetValue58;
 assetValue58=function(a,...rest){
  const v=base.call(this,a,...rest);
  return a?.type==='property'&&a.property?v*hRatio294(a.property):v;
 };
}

// ---------- 294.1: вклад ----------

function dep294(cc,Y){
 const d=inflation294Data[cc];if(!d)return 0;
 Y=Number.isFinite(Y)?Y:s.year;
 if(Y<=2025){let r=d.dep[0]?.[1]||0;for(const [y,v] of d.dep)if(y<=Y)r=v;return Math.max(0,r);}
 const st=state294(),S=ser294(st,cc);if(!S)return 0;
 // 294.2: ожидание инфляции — по правилам того года, что делает ряд: до года после b2942 — параметры 294 (o294 у Сербии;
 // ставка в год открытия старого сохранения не прыгает), дальше — новые и у стран евро якорь с тягой к еврозоне.
 const nw=Y>b2942Of294(st),dd=!nw&&d.o294?{...d,...d.o294}:d;
 const sc=inflation294Scenario,n=Y-2025;
 let mu=muAt294(dd,Y);
 if(nw&&sc.euro.includes(cc)){const E=euro294Series(st.seed);mu=anchor2942(mu,S.P[yi294(Y)]/E.P[yi294(Y)]);}
 else{const b5=b566Of294(st,cc);if(Y>=b5){const E=euro294Series(st.seed),j=yi294(b5);mu=anchor2942(sc.eurMu,(S.P[yi294(Y)]/E.P[yi294(Y)])/(S.P[j]/E.P[j]));}} /* 566 */
 // Спред выше depReal294 сходится к нему, отрицательный — к 0 к 2040, от 0 до depReal294 — как есть (data).
 const R=typeof depReal294==='number'?depReal294:1;
 const sp=d.spread>R?R+(d.spread-R)*Math.pow(sc.conv,n):d.spread<0?d.spread*Math.max(0,1-n/15):d.spread;
 const exp=mu+sc.phi*(S.pi[yi294(Y-1)]-mu);
 return Math.max(0,Math.round((exp+sp)*100)/100);
}
function depOn294(){const st=state294();return !!st&&st.dep!==false&&!off294();}
const depBuffer294=3;
// Проценты месяца по строкам L (без образа жизни) и деньгам на счёте к началу месяца.
function depMonth294(L,cash){
 if(!depOn294()||!L||L.minor||!s||s.dead||s.age<18)return null;
 const out=(L.out||[]).filter(l=>l.id!=='lifestyle'&&l.id!=='deposit294').reduce((n,l)=>n+fin294(l.v),0);
 const buffer=depBuffer294*out,base=Math.max(0,fin294(cash)-buffer),rate=dep294(s.country);
 const v=base*rate/100/12;
 return {v:v>=.5?v:0,rate,base,buffer};
}
let depCashFix294=null;
function depCash294(){
 if(Number.isFinite(depCashFix294))return depCashFix294;
 return typeof at27514Cash!=='undefined'&&Number.isFinite(at27514Cash)?at27514Cash:s.cash;
}
function pctText294(x){return String(Math.round(x*10)/10).replace('.',',');}
function depLine294(L){
 try{
  const r=depMonth294(L,depCash294());
  if(r&&r.v>=.5){
   L.inc.push({id:'deposit294',label:'Проценты по вкладу',v:r.v,note:pctText294(r.rate)+'% годовых на деньги сверх запаса на 3 месяца расходов'});
   if(fc294)fc294.dep[s.clock.ticks]=r.v;
  }
 }catch(e){console.error(e);}
 return L;
}
// Строка — в «Финансах», прогнозе и monthlyBudget, но не в строках, по которым считает образ жизни 282
// (lifestyleBase282.lines27514): проценты не тратятся «на жизнь» и привычный заработок не поднимают — иначе при доле
// «Как все» 0,78 тратилась бы и большая часть процентов, и сбережения таяли бы в реальном выражении.
if(inf294Base.lines27514)lines27514=function(...args){return depLine294(inf294Base.lines27514.apply(this,args));};
// Налог с процентов в прогнозе к дню рождения F.bd: база года + проценты месяцев прогноза до него.
function depTaxDue294(F){
 const t=typeof tax266==='function'?tax266():null,rate=typeof taxRate266==='function'?taxRate266():0;
 let acc=fin294(t?.interest294)*(t?.icc294&&t.icc294!==s.country?fin294(fxRate86(t.icc294,s.country))||1:1);
 for(const [tk,v] of Object.entries(F.dep))if(+tk<=F.bd)acc+=fin294(v);
 return Math.round(acc*rate);
}
// Налог 266 с процентов: база — tax266().interest294 и неоплаченный налог interestDue294 — в валюте страны icc294.
function itax294(){
 const t=typeof tax266==='function'?tax266():null;if(!t)return null;
 if(!Number.isFinite(t.interest294))t.interest294=0;
 if(t.icc294&&t.icc294!==s.country&&countries[t.icc294]){
  const k=fin294(fxRate86(t.icc294,s.country))||1;t.interest294*=k;
  if(t.interestDue294>0)t.interestDue294=Math.round(t.interestDue294*k);
 }
 t.icc294=s.country;
 return t;
}
// Неоплаченный налог с процентов (в валюте страны сейчас), только чтение.
function owedNow294(){
 const t=typeof tax266==='function'?tax266():null,v=fin294(t?.interestDue294);
 if(!(v>0))return 0;
 return Math.round(v*(t.icc294&&t.icc294!==s.country?fin294(fxRate86(t.icc294,s.country))||1:1));
}
// Платёж по налогу с процентов: не больше, чем на счёте; остаток — t.interestDue294, его спишет первый же месяц, когда
// деньги появятся (после проверки 294: раньше остаток прощался — лазейка). Недоимки и пени 266 нет, в «Итоги года» не
// пишется.
function payTax294(t,key){
 const due=Math.round(fin294(t.interestDue294));
 if(!(due>0)){t.interestDue294=0;return 0;}
 let pay=Math.min(due,Math.max(0,Math.floor(fin294(s.cash))));
 if(pay>0&&!(typeof payExpense23==='function'&&payExpense23(pay,'Налог с процентов по вкладу',key)))pay=0;
 t.interestDue294=due-pay;
 return pay;
}

// ---------- месяц ----------

let cash294=null;
advanceMonth=function(...args){
 cash294=s&&!s.dead?{T:s.clock?.ticks,cash:s.cash}:null;
 try{return inf294Base.advanceMonth.apply(this,args);}finally{cash294=null;}
};
function calm294(fn){return typeof calm282==='function'?calm282(fn):fn();}
function baseLines294(){return calm294(()=>typeof lifestyleBase282==='object'&&lifestyleBase282.lines27514?lifestyleBase282.lines27514():inf294Base.lines27514());}
// Зачисление процентов — после месяца (stories.js считает движение денег месяца внутри него), по деньгам к началу месяца.
function depositCredit294(v){
 s.cash+=v;s.clock.income=fin294(s.clock.income)+v;
 if(Number.isFinite(s.clock.receiptFinance))s.clock.receiptFinance+=v;
 try{const t=itax294();if(t)t.interest294+=v;}catch(e){console.error(e);}
 s.inf294.paid=fin294(s.inf294.paid)+v;
}
monthlyFinance=function(...args){
 let dep=null,keepCash=depCashFix294;
 if(s&&!s.dead&&s.clock){
  month294++;
  try{
   ensure294('open');
   salaryStep294();rentStep294();
   // Проценты — на деньги к началу месяца (до семейных и дорожных списаний начала месяца), как строка «Финансов».
   depCashFix294=cash294&&cash294.T===s.clock.ticks-1?cash294.cash:s.cash;
   if(s.age>=18&&depOn294())dep=depMonth294(baseLines294(),depCashFix294);
  }catch(e){console.error(e);dep=null;}
  finally{month294--;}
 }
 let out;
 try{out=inf294Base.monthlyFinance.apply(this,args);}finally{depCashFix294=keepCash;}
 try{
  if(s&&!s.dead&&s.clock){
   if(dep&&dep.v>=.5)depositCredit294(dep.v);
   // Неоплаченный налог с процентов — первым же месяцем, когда есть деньги (после образа жизни 282: он внутри).
   {const t=typeof tax266==='function'?tax266():null;if(t&&t.interestDue294>0){itax294();payTax294(t,'tax294d:'+s.clock.ticks);}}
   tagAll294(s.year);
   record294();
  }
 }catch(e){console.error(e);}
 return out;
};
// Запись в январе — только в заметный год (решение ведущего 4): π ≥ max(10%, 2 нормы страны на тот год) или π ≤ −1%.
function record294(){
 const st=state294(),cc=s.country;
 if(!st||off294()||s.clock.month!==0||s.age<16||s.year<=st.a||st.rec===s.year)return;
 const d=inflation294Data[cc];if(!d)return;
 const pi=piLast294(cc,s.year),R=inflation294Record;
 st.rec=s.year;
 const where=typeof inCountry27536==='function'?inCountry27536(cc):'';
 if(pi<=R.drop+1e-9){
  const n=pctText294(Math.abs(pi));
  log('Цены за год снизились на '+n+'%','За '+(s.year-1)+' год цены '+where+' немного снизились. Покупки стали дешевле, но и зарплаты почти не растут.','Деньги');
  return;
 }
 if(pi<Math.max(R.min,R.mult*muAt294(d,s.year-1)))return;
 // У стран с евро (и Сербии — деньги игры в евро) курса нет: девальвация там — только скачок цен, без слов о валюте.
 const deval=!inflation294Scenario.euro.includes(cc)&&shocks294(cc,s.year-1).some(x=>x.kind==='deval');
 log('Цены за год выросли на '+Math.round(pi)+'%','За '+(s.year-1)+' год цены '+where+' заметно выросли: продукты, аренда и проезд подорожали. '+(deval?'Местная валюта резко подешевела. ':'')+'Зарплаты и пенсии догоняют не сразу.','Деньги');
}
// Налог с процентов за год — в день рождения, вместе с налогом 266. В «Итоги прожитого года» сумма не пишется (277a: итоги
// — словами, одно число — остаток): налог виден в «Финансах» (прогноз — «налог за год») и в журнале платежей.
rollYear=function(...args){
 const out=inf294Base.rollYear.apply(this,args);
 try{
  if(s&&!s.dead){
   const t=itax294();
   if(t&&(t.interest294>0||t.interestDue294>0)){
    const rate=typeof taxRate266==='function'?taxRate266():0,due=Math.round(t.interest294*rate);
    t.interest294=0;
    // Не больше, чем есть на счёте; остаток ждёт денег (payTax294) — без недоимки и пени 266 (иначе налог 266 следующего
    // года писал бы сумму недоимки в «Итоги года» — правило 277a).
    t.interestDue294=Math.round(fin294(t.interestDue294))+due;
    payTax294(t,'tax294:'+s.year);
   }
  }
 }catch(e){console.error(e);}
 return out;
};

// ---------- прогноз = факт ----------

// На время месяца k: зарплата и аренда — с ступенями, которые наступят к тику T+k (те же функции, что ставят ступень).
if(inf294Base.at27514)at27514=function(k,fn,...rest){
 if(!s||!s.clock)return inf294Base.at27514.call(this,k,fn,...rest);
 const outer=!rest294,x=s.clock;
 if(outer)rest294={T:x.ticks,m:x.month,y:s.year};
 try{
  const t=rest294.T+k;
  if(fc294&&fc294.bd!=null&&t>fc294.bd&&Number.isFinite(rest[0])){
   // Налог с процентов уходит в день рождения: остаток после месяца дня рождения — без него (первый такой вызов).
   // Налог целиком (остаток прогноза здесь — ещё без урезания образа жизни 282); если на счёте меньше налога, вклада нет и так.
   fc294.taxPaid??=depTaxDue294(fc294);
   rest[0]-=fc294.taxPaid;
  }
  // Неоплаченный налог с процентов уходит в конце первого месяца: остаток к началу следующих — без него.
  if(fc294&&fc294.owed>0&&t>fc294.T+1&&Number.isFinite(rest[0]))rest[0]-=fc294.owed;
  // Вложенный at27514 (pensions283 считает месяцы работы) — от того же покоя, поэтому ступени — от сохранённых отметок.
  if(!outer)return inf294Base.at27514.call(this,k,fn,...rest);
  return withSteps294(t,()=>inf294Base.at27514.call(this,k,fn,...rest));
 }finally{
  if(outer)rest294=null;
 }
};
// Налог с процентов в день рождения — как rollYear выше: строка дня рождения (tax, «налог за год») и остаток дальше.
function taxRows294(out,F){
 if(!F||F.taxDone||!Array.isArray(out))return;
 F.taxDone=true;
 const t=typeof tax266==='function'?tax266():null,rate=typeof taxRate266==='function'?taxRate266():0;
 let acc=fin294(t?.interest294)*(t?.icc294&&t.icc294!==s.country?fin294(fxRate86(t.icc294,s.country))||1:1),shift=0;
 for(const row of out){
  acc+=fin294(F.dep[row.tick]);
  if((F.m0+row.k)%12===F.bm){
   // Остаток здесь — ещё без урезания образа жизни 282 (оно после): налог целиком, предел по счёту — capTax294.
   const due=Math.round(acc*rate);acc=0;
   if(due>0){
    shift+=due;row.tax=fin294(row.tax)+due;row.tax294=due;
    const i=row.notes.findIndex(x=>/^налог за год /.test(x));
    if(i>=0)row.notes[i]='налог за год '+money(row.tax);else row.notes.push('налог за год '+money(due));
   }
  }
  row.cash-=shift;
 }
}
// Как rollYear и payTax294: не больше, чем на счёте к концу месяца (после образа жизни 282); остаток — долгом на следующие
// месяцы (owed — и неоплаченный на сегодня).
function capTax294(out,owed=0){
 let back=0;
 for(const row of out){
  if(back)row.cash+=back;
  const due=fin294(row.tax294);if(!(due>0)&&!(owed>0))continue;
  const want=owed+due,pay=Math.min(want,Math.max(0,Math.floor(row.cash+due))),d=due-pay;
  owed=want-pay;
  if(!d)continue;
  back+=d;row.cash+=d;row.tax=fin294(row.tax)-d;row.tax294=pay;
  const i=row.notes.findIndex(x=>/^налог за год /.test(x));
  if(due>0){if(i>=0){if(row.tax>=.5)row.notes[i]='налог за год '+money(row.tax);else row.notes.splice(i,1);}}
  else if(pay>0)row.notes.push('налог с процентов '+money(pay));
 }
}
// Образ жизни 282 после прогноза урезает свой расход по остатку (не ниже запаса на два месяца): налог с процентов должен
// быть в строках раньше этого шага — поэтому он ставится внутри обёртки 282, на её базе (lifestyleBase282 — общий const).
if(typeof lifestyleBase282==='object'&&lifestyleBase282&&typeof lifestyleBase282.forecast27514==='function'){
 const inner=lifestyleBase282.forecast27514;
 lifestyleBase282.forecast27514=function(...args){
  const out=inner.apply(this,args);
  try{if(fc294)taxRows294(out,fc294);}catch(e){console.error(e);}
  return out;
 };
}
if(inf294Base.forecast27514)forecast27514=function(n=6,...rest){
 if(!s||s.dead||fc294)return inf294Base.forecast27514.call(this,n,...rest);
 const T=s.clock.ticks,m0=s.clock.month,bm=s.birthMonth??0;
 const F={T,dep:{},bd:null,m0,bm,taxDone:false,owed:owedNow294()};fc294=F;
 for(let k=1;k<=n;k++)if((m0+k)%12===bm){F.bd=T+k;break;}
 let out;
 try{out=inf294Base.forecast27514.call(this,n,...rest);}finally{fc294=null;}
 try{
  taxRows294(out,F);capTax294(out,F.owed);
  // Ступени: индексация зарплаты, аренда по договору, пенсия.
  const j=s.job,q=lease294();
  rest294={T,m:m0,y:s.year};
  try{
   for(const row of out){
    const t=row.tick;
    if(j&&Number.isFinite(j.salary)){const a=salaryAt294(j,t-1),b=salaryAt294(j,t);if(b>a&&a>0)row.notes.push('индексация зарплаты +'+pctText294((b/a-1)*100)+'%');}
    if(q&&Number.isFinite(q.rent)){const a=rentAt294(q,t-1),b=rentAt294(q,t);if(b>a&&a>0)row.notes.push('аренда +'+pctText294((b/a-1)*100)+'%');}
   }
  }finally{rest294=null;}
  const st=s.pension283;
  if(st?.ret&&typeof retired283==='function'&&retired283()){
   const g=grantYear294(st.ret),cc=s.country;
   let prev=penIdx294(cc,g);
   for(const row of out){const v=at27514(row.k,()=>penIdx294(cc,g));if(v>prev*1.0005)row.notes.push('индексация пенсии +'+pctText294((v/prev-1)*100)+'%');prev=v;}
  }
 }catch(e){console.error(e);}
 return out;
};
// monthlyBudget: проценты по вкладу (банк и «по карману» — без них, как образ жизни 282).
// Ступени зарплаты и аренды, которые наступят в ближайший месяц, — во всём расчёте (жильё, доля партнёра), как в месяце.
if(inf294Base.monthlyBudget)monthlyBudget=function(...args){
 const b=s&&s.clock&&!s.dead&&!rest294?withSteps294(s.clock.ticks+1,()=>inf294Base.monthlyBudget.apply(this,args)):inf294Base.monthlyBudget.apply(this,args);
 try{
  if(b&&s&&!s.dead&&s.age>=18&&depOn294()&&!(typeof quiet282!=='undefined'&&quiet282>0)&&typeof at27514==='function'){
   const v=at27514(1,()=>depMonth294(baseLines294(),s.cash)?.v||0);
   if(v>=.5){b.income+=v;b.free+=v;b.deposit294=v;}
  }
 }catch(e){console.error(e);}
 return b;
};

// ---------- «Финансы» ----------

// Подпись кнопки — одна константа (решение ведущего после проверки 294; было «Сбережения на счёте · включены/выключены»).
const depLabels294={name:'Проценты на сбережения',on:'начисляются',off:'не начисляются'};
function depLabel294(){return depLabels294.name+' · '+(state294()?.dep===false?depLabels294.off:depLabels294.on);}
function depHint294(){
 if(state294()?.dep===false)return 'Проценты на сбережения не начисляются. Нажмите, чтобы включить.';
 return 'Деньги сверх запаса на 3 месяца расходов лежат на вкладе: сейчас '+pctText294(dep294(s.country))+'% годовых. Нажмите, чтобы выключить.';
}
function depToggle294(){
 const st=ensure294('open');if(!st)return;
 st.dep=st.dep===false;
 if(typeof save==='function')save();
 if(typeof financeMenu==='function')financeMenu();
}
function pricesText294(){
 const cc=s.country,Y=s.year,a=anchor294();
 const parts=[];
 if(Y>a&&!off294())parts.push('За '+(Y-1)+' год цены '+(piLast294(cc,Y)>=0?'+':'−')+pctText294(Math.abs(piLast294(cc,Y)))+'%, средняя зарплата '+(wLast294(cc,Y)>=0?'+':'−')+pctText294(Math.abs(wLast294(cc,Y)))+'%.');
 else parts.push('Цены и зарплаты меняются раз в год, в январе.');
 const j=s.job;
 if(j&&Number.isFinite(j.salary)&&!off294()){
  const cc2=jobCc294(j),r={T:s.clock.ticks,m:s.clock.month,y:s.year},keep=rest294;rest294=r;
  try{
   const tt=j.idx294&&j.idx294.cc===cc2?j.idx294.t:r.T+1,next=nextStep294(cc2,tt),last=j.idx294?.last;
   const lastText=last&&last.pct>.05?'индексация +'+pctText294(last.pct)+'% в '+monthLabel294(last.t).prep+', ':'';
   parts.push('Ваша зарплата: '+lastText+'следующая индексация — '+monthLabel294(next).nom+': вслед за ценами и ещё примерно на '+Math.round(inflation294Salary.k*100)+'% того, насколько средняя зарплата их обогнала.');
  }finally{rest294=keep;}
 }
 const q=lease294();
 if(q&&Number.isFinite(q.rent)&&!off294()){
  const cap=rentCap294(q.country||cc);
  parts.push('Аренда по договору растёт раз в год по ценам'+(Number.isFinite(cap)?', не больше чем на '+pctText294(cap*100)+'% по закону':'')+'.');
 }
 const st=s.pension283,pr=inflation294Data[cc]?.pen;
 if(st?.ret&&pr){
  const mm=['январе','феврале','марте','апреле','мае','июне','июле','августе','сентябре','октябре','ноябре','декабре'];
  const how={lin:pr.w>0&&pr.c>0?'по ценам и зарплатам':pr.w>0?'по зарплатам':'по ценам','wage-':'по зарплатам, чуть медленнее',jp:'по ценам или зарплатам — что меньше',triple:'по наибольшему из цен, зарплат и 2,5%',max:'по ценам или зарплатам — что больше',plus:'по ценам и части роста зарплат'}[pr.k];
  const ms=pr.m?.map(m=>mm[m-1])||[],when=ms.length>1?ms.slice(0,-1).join(', ')+' и '+ms[ms.length-1]:ms[0];
  parts.push(pr.k==='none'||!pr.m?.length?'Пенсию '+inCountry27536(cc)+' не пересчитывают: с годами она стоит меньше.':'Пенсию пересчитывают '+(ms.length>1?'в '+when+' — '+how+', рост за год делится между ними поровну':'каждый год в '+when+' — '+how)+'.');
 }
 if(depOn294())parts.push('Проценты по вкладу — '+pctText294(dep294(cc))+'% годовых на деньги сверх запаса на 3 месяца расходов'+((typeof taxRate266==='function'?taxRate266():0)>0?'; налог с них — '+Math.round(taxRate266()*100)+'% в конце года.':'; налога на них нет.') /* 388: «налог 0%» не пишется */);
 {const o=owedNow294();if(o>0)parts.push('Налог с процентов ещё не оплачен: '+money(o)+'. Его спишут, как только на счёте появятся деньги.');}
 return parts.join(' ');
}
if(inf294Base.financeOpts2734)financeOpts2734=function(opts,...rest){
 const list=inf294Base.financeOpts2734.call(this,opts,...rest);
 if(!s||s.age<18||s.dead||!Array.isArray(list)||off294())return list;
 try{
  const o={label:depLabel294(),hint:depHint294(),fn:depToggle294},out=[...list];
  const i=out.findIndex(x=>x&&x.label==='Автоплатежи: приоритеты и лимиты');
  if(i>=0)out.splice(i,0,o);else out.push(o);
  return out;
 }catch(e){console.error(e);return list;}
};
if(inf294Base.financeBuild2734)financeBuild2734=function(ctx,...rest){
 const card=inf294Base.financeBuild2734.call(this,ctx,...rest);
 if(!s||s.age<18||s.dead||!card||off294())return card;
 try{
  card.settings=[...(card.settings||[]),new RegExp('^'+depLabels294.name.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+' · ')];
  card.more=card.more||[];
  card.more.push({title:'Цены и зарплаты',text:pricesText294()});
 }catch(e){console.error(e);}
 return card;
};
