'use strict';
// Сборка 258.1 «Ранняя смерть» (просьба владелицы: «изредка можно умереть хоть в 40, хоть в 15»).
//
// Раньше риск смерти был один — «здоровье и возраст» (health259.js: 3,8% в 80 лет при здоровье 65, +7% за год,
// +11% за очко сглаженного здоровья ниже 65) и до 16 лет — ноль. У здорового сорокалетнего это около 0,03% в год:
// до 60 умирали 1–3% жизней в любой стране, на сотне жизней сверки — ни одной смерти до 50. В жизни из тех, кто
// дожил до 15, до 60 не доживают 4–6% в Японии и Норвегии, около 8–10% мужчин в Германии и Нидерландах, четверть
// мужчин в России, 15–20% в Египте и Индии (45q15, WHO); дети после года умирают в доли процента.
//
// Теперь у риска две составляющие:
//  • прежняя — «здоровье и возраст» (deathChance258 из health259.js, формула не тронута);
//  • новая — «внешнее и внезапное»: дорога, вода, насилие, падение, отравление, внезапная остановка сердца,
//    инсульт и рак в молодости. Годовой риск = 1 − e^(−k · форма(возраст, пол) · поведение), где
//    – форма — горб молодости (аварии; у мужчин выше) + рост с возрастом (сердце, рак), после 60 сходит к нулю
//      к 70 (cfg.hold, cfg.fade): дальше смерть решает здоровье;
//    – k — по стране и полу из таблицы 45q15 (mortality2581-data.js): внешняя составляющая достраивает то, чего не
//      даёт здоровье у обычного игрока (cfg.health), но не меньше cfg.minShare цели;
//    – дети: с 1 года (бросок в день рождения 2 лет), по 15q1 страны, малыши и подростки чуть чаще;
//    – поведение (×0,7…×2): за рулём и на велосипеде чаще, пешком реже; выпивка (сила привычки), курение с 35 лет;
//      опасная работа; кражи в районе; черты «Осторожный» ×0,8, «Авантюрный» ×1,25, «Импульсивный» ×1,2 —
//      ключ 'death.external' в trait2772. Пол — в самой таблице.
//  Итог года = 1 − (1 − здоровье)(1 − внешнее). Бросок смерти тот же самый — один Math.random в mortality258:
//  меняется только порог (обёртка deathChance258), поток случайных чисел игры не сдвигается.
//
// Не посреди очевидного (внешней составляющей нет): первые cfg.guard месяцев жизни и продолжения за близкого,
// пока героиня вынашивает ребёнка (не усыновление, не суррогатная мать, не беременность партнёрши) и два месяца после
// рождения своего ребёнка (месяц рождения и следующий).
//
// Причина (fixes2758: s.deathCause2758): у каждой смерти выбирается составляющая — по их долям в риске этого года
// (h2752, не Math.random); внешняя — причина по возрасту, полу и тому, как вы жили (mortality2581Causes): в 8 —
// вода, двор, инфекция; в 19 — дорога, вода, изредка передозировка или нападение; в 45 — инфаркт, инсульт, рак.
// Тяжёлая болезнь в момент смерти по-прежнему называется сама (fixes2758). Ребёнку — «Жизнь оборвалась слишком рано.»
//
// Подключается после fixes27574.js, fixes27310.js и fixes27576.js, сразу перед forks306.js: внешняя обёртка deathChance258 и mortality258 (fixes2758
// оборачивает mortality258 раньше — причина здоровья считается там, внешняя переписывает её здесь). Тесты, которые
// ставят deathChance258 = () => 0, выключают и внешнюю составляющую.

const mortality2581Base={deathChance258,mortality258,log,start,
 finalizePlayerEstate58:typeof finalizePlayerEstate58==='function'?finalizePlayerEstate58:null,
 continueAs274:typeof continueAs274==='function'?continueAs274:null};

// Ключ 'death.external' в характере (277.2) — в traits2772-data.js (traitKeys2772, traitFx2772, карточки черт).
// Бросок причины — по зерну жизни; у наследника 274 — свой (ключ без тика и id).
if(typeof heroKeys27568!=='undefined'&&Array.isArray(heroKeys27568)&&!heroKeys27568.includes('2752|2581|'))heroKeys27568.push('2752|2581|');

function row2581(cc){return mortality2581Country[cc]||{m:120,f:60,k:3};}
function hash2581(key){return typeof h2752==='function'?h2752('2581|'+key):(typeof visualHash49==='function'?visualHash49('2581|'+key):.5);}

// Форма по возрасту (16+), без нормировки.
function shape2581(age,g){
 const C=mortality2581Cfg,S=C.shape[g==='f'?'f':'m'];
 const at=a=>{const [h,pk,w]=S.hump;return h*Math.exp(-(((a-pk)/w)**2))+S.base+Math.exp(S.rise*(a-S.at));};
 if(age<=60)return at(age);
 if(age<=C.hold)return at(60);
 return age>=C.fade?0:at(60)*(C.fade-age)/(C.fade-C.hold);
}
// k страны и пола: внешняя часть «накопленного риска» 16–60 на сумму формы и среднее поведение.
const scale2581Memo={};
function scale2581(cc,g){
 const key=cc+'|'+g;if(key in scale2581Memo)return scale2581Memo[key];
 const C=mortality2581Cfg,T=(g==='f'?row2581(cc).f:row2581(cc).m)/1000,H=-Math.log(1-T);
 const ext=Math.max(C.minShare*H,H-C.health);
 let sum=0;for(let a=16;a<=60;a++)sum+=shape2581(a,g);
 return scale2581Memo[key]=ext/(sum*C.mulMean);
}
function kidWeight2581(age){for(const [to,w] of mortality2581Cfg.kidW)if(age<=to)return w;return 1;}
function kidScale2581(cc){
 const key='kid|'+cc;if(key in scale2581Memo)return scale2581Memo[key];
 const H=-Math.log(1-row2581(cc).k/1000);let sum=0;
 for(let a=mortality2581Cfg.kidFrom;a<=15;a++)sum+=kidWeight2581(a);
 return scale2581Memo[key]=H/sum;
}

// Как вы живёте: машина, привычки, работа, район, черты. Только чтение; до 16 — 1.
function dangerJob2581(){
 const j=s.job,id=j?.professionId;if(!id)return 0;
 if(mortality2581Jobs.includes(id))return mortality2581Mul.job;
 const k=typeof injury315Profs==='object'?injury315Profs[id]?.k:null;
 return ['heavy','stunt','circus','sport'].includes(k)?mortality2581Mul.heavy:0;
}
// Только чтение: состояние привычек, транспорта и характера не заводится (его заводят их месяцы) — иначе бросок
// года менял бы, когда они появятся, и ход жизни.
function habit2581(kind){return +(s.habits78?.[kind]?.strength||0)||0;}
function travel2581(){try{return s.transport56&&typeof travel2758==='function'?travel2758():'walk';}catch(e){return 'walk';}}
function crime2581(){
 try{const a=typeof homeArea288==='function'?homeArea288():null;if(!a||typeof crimeMul288!=='function')return 1;return 1+(crimeMul288(a.crime)-1)*mortality2581Mul.crime;}
 catch(e){return 1;}
}
function mult2581(){
 if(!s||s.age<16)return 1;
 const M=mortality2581Mul;let m=M.veh[travel2581()]||1;
 m*=1+M.drink*habit2581('drink');
 if(s.age>=M.smokeFrom)m*=1+M.smoke*habit2581('smoke');
 m*=dangerJob2581()||1;
 m*=crime2581();
 if(typeof trait2772==='function'&&s.character43)m*=trait2772(s,'death.external')||1;
 const [lo,hi]=mortality2581Cfg.mul;
 return Math.max(lo,Math.min(hi,m));
}

// Ребёнка вынашиваете вы: беременность (не усыновление и не суррогатная мать), вынашивающая — героиня (275.19 —
// carrier27519 'player'; без поля — по полу героя: у мужчины беременна партнёрша, это не пауза).
function carrying2581(){
 const b=s.familyLife?.birth;
 if(!b||b.method!=='birth')return false;
 return b.carrier27519?b.carrier27519==='player':s.gender==='f';
}
// Машина или велосипед в семье героя-ребёнка (свой или родителей) — для детских причин на дороге. Только чтение.
function familyVehicle2581(kind){
 const par=new Set((s.people||[]).filter(p=>p.alive&&['Мать','Отец'].includes(p.role)).map(p=>p.id));
 return (s.transport56?.vehicles||[]).some(v=>v&&v.kind===kind&&v.status==='owned'&&(v.owner==='player'||par.has(v.owner)));
}
// Почему сейчас внешней смерти нет (пустая строка — может быть).
function guard2581(){
 const t=s.clock?.ticks??0,t0=s.mort2581?.t0;
 if(Number.isFinite(t0)&&t-t0<mortality2581Cfg.guard)return 'начало жизни';
 if(carrying2581())return 'ждёте ребёнка';
 if((s.people||[]).some(p=>p.alive&&Number.isFinite(p.bio27?.born)&&t-p.bio27.born<2&&(p.bio27.parents||[]).includes('player')))return 'родился ребёнок';
 return '';
}
// Годовой риск внешней составляющей на возрасте age (бросок в день рождения).
function extChance2581(age=s?.age){
 if(!s||!Number.isFinite(age)||guard2581())return 0;
 const cc=s.country;
 if(age<16){
  if(age<mortality2581Cfg.kidFrom)return 0;
  return 1-Math.exp(-kidScale2581(cc)*kidWeight2581(age));
 }
 return 1-Math.exp(-scale2581(cc,s.gender)*shape2581(age,s.gender)*mult2581());
}

// Последний расчёт года (память страницы, не s): по нему выбирается составляющая, если бросок выпал.
let last2581=null;
deathChance258=function(age,trend){
 const h=mortality2581Base.deathChance258.apply(this,arguments);
 let e=0;
 try{e=extChance2581(age);}catch(err){console.error(err);e=0;}
 last2581={age,h,e};
 return Math.min(.9,1-(1-h)*(1-e));
};

// Внешняя причина: по возрасту, полу, дороге, привычкам, работе, району; выбор — по зерну жизни и возрасту.
function causeCtx2581(){
 const row=row2581(s.country);
 return {age:s.age,g:s.gender,travel:travel2581(),drink:s.age>=16?habit2581('drink'):0,smoke:s.age>=16?habit2581('smoke'):0,
  job:s.age>=16&&dangerJob2581()>0,
  crime:crime2581(),violent:mortality2581Violent[s.country]??.4,poor:row.k>=5,
  famCar:s.age<16&&familyVehicle2581('car'),famBike:s.age<16&&familyVehicle2581('bike')};
}
function externalCause2581(natural=false){
 const x=causeCtx2581(),w=[];
 for(const c of mortality2581Causes){if(natural&&!c.nat)continue;const v=+c.w(x)||0;if(v>0)w.push([c.t,v]);}
 if(!w.length)return natural?'внезапная остановка сердца':'несчастный случай';
 const total=w.reduce((a,[,v])=>a+v,0);let r=hash2581((natural?'nat|':'cause|')+s.age)*total;
 for(const [t,v] of w)if((r-=v)<0)return t;
 return w[w.length-1][0];
}

mortality258=function(...args){
 const out=mortality2581Base.mortality258.apply(this,args);
 try{
  if(out&&s&&!s.dead&&s.age<100){
   // Нет расчёта этого года (deathChance258 подменён — тесты) — составляющая «здоровье», причина — как у fixes2758.
   const known=!!(last2581&&last2581.age===s.age),L=known?last2581:{h:1,e:0};
   const share=L.e>0?L.e/(L.e+L.h):0;
   const comp=share>0&&hash2581('comp|'+s.age)<share?'ext':'health';
   s.mort2581={...(s.mort2581||{}),comp,age:s.age,h:+L.h.toFixed(5),e:+L.e.toFixed(5)};
   if(comp==='ext'&&!(s.illness?.name&&s.illness.severity==='тяжёлая'))s.deathCause2758=externalCause2581();
   // Смерть от здоровья, которую fixes2758 назвал несчастным случаем («здоровье обычное для своих лет»): несчастные
   // случаи теперь — внешняя часть, здесь — болезнь, найденная поздно, или внезапное (только «естественные»).
   else if(known&&comp==='health'&&typeof externalCause2758==='function'&&s.deathCause2758&&s.deathCause2758===externalCause2758(s.age))
    s.deathCause2758=externalCause2581(true);
  }
 }catch(e){console.error(e);}
 last2581=null;
 return out;
};

// Ребёнку — не «посреди начатого».
log=function(title,text,tag='',major=false,...rest){
 if(title==='Последняя запись'&&tag==='Конец'&&s?.dead&&s.age<16&&/^Жизнь оборвалась рано, посреди начатого\./.test(String(text||''))){
  text=String(text).replace(/^Жизнь оборвалась рано, посреди начатого\./,mortality2581Ending);
  if(s.ending==='Жизнь оборвалась рано, посреди начатого.')s.ending=mortality2581Ending;
 }
 return mortality2581Base.log.call(this,title,text,tag,major,...rest);
};

// Начало жизни и продолжения — отсчёт «не в первый год».
start=function(...args){
 const out=mortality2581Base.start.apply(this,args);
 try{if(s&&!s.dead)s.mort2581={t0:s.clock?.ticks??0};}catch(e){}
 return out;
};
if(mortality2581Base.continueAs274)continueAs274=function(...args){
 const out=mortality2581Base.continueAs274.apply(this,args);
 try{if(s&&!s.dead)s.mort2581={t0:s.clock?.ticks??0};}catch(e){}
 return out;
};

// Ребёнок до 16: не «Имущество распределено между живыми наследниками» (estates58). Мелочь (меньше месяца расходов
// страны, без жилья и своего дела) — без дела о наследстве: деньги молча у мамы или папы, питомцы — как раньше;
// в «Последней записи» — «Вещи остались семье.». Больше — прежнее наследство, только та же строка вместо «Имущество…».
const estateLine2581=' Имущество распределено между живыми наследниками, для питомцев организован уход.';
if(mortality2581Base.finalizePlayerEstate58)finalizePlayerEstate58=function(...args){
 if(!(s?.dead&&s.age<16))return mortality2581Base.finalizePlayerEstate58.apply(this,args);
 const z=typeof estates58==='function'?estates58():null;
 if(!z||z.finalized)return;
 const cash=Math.max(0,+s.cash||0),biz=typeof ownedEnterprises168==='function'?ownedEnterprises168().length:0;
 if(cash<c().cost/12&&!(s.properties||[]).length&&!biz){
  z.finalized=true;
  const par=(s.people||[]).find(p=>p.alive&&['Мать','Отец'].includes(p.role));
  if(par&&cash>0)par.privateCash=(+par.privateCash||0)+cash;
  for(const offer of (z.petOffers||[]).filter(q=>q.status==='offered'))try{defaultPetHome58(offer);}catch(e){console.error(e);}
  s.ending=(s.ending||'Жизнь завершилась.')+' Вещи остались семье. История этой жизни завершена.';
  return;
 }
 const out=mortality2581Base.finalizePlayerEstate58.apply(this,args);
 if(typeof s.ending==='string')s.ending=s.ending.replace(estateLine2581,' Вещи остались семье.');
 return out;
};
