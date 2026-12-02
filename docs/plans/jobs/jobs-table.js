'use strict';
// Сборка «Поиск работы и шансы» (71 + 78 + 79) — ориентиры из жизни по 25 странам и расчёт калибровки.
// Это ПРЕДЛОЖЕНИЕ данных для будущего jobs284-data.js, не код игры. Цифры — по памяти, порядок величины;
// уверенность: [В] высокая, [С] средняя, [Н] низкая (проверить по первоисточникам до выкладки).
// Запуск: node jobs-table.js          — проверка покрытия 25 стран, сводные таблицы, калибровка
//         node jobs-table.js --json   — таблица как JSON (для переноса в data-файл)
//
// Поля страны (все деньги и доли — безразмерные, без валюты):
//  seek   — медиана месяцев поиска работы у безработного со средней квалификацией в обычный год [conf]
//  apps   — [мин, макс] откликов на одно предложение (все отклики, нормальный рынок) [conf]; доля откликов, доходящих
//           до собеседования, выводится: int = 1/(apps*intOffer) (intOffer глобально 0.30: 3–4 собеседования на найм)
//  net    — [мин, макс] доля найма «через знакомых/рекомендацию» [conf]
//  promo  — [мин, макс] доля работников, повышаемых в должности за год (средний работник) [conf]
//  raise  — [мин, макс] % типичной ежегодной индексации/прибавки в обычные годы (номинально); real = raise − инфляция
//  surv   — [1 год, 3 года, 5 лет] доля новых фирм, доживающих до срока [conf]
//  uni    — {broad: доля принятых на «обычные» программы, top: на самые конкурсные (элита/медицина) от подавших,
//            exam: поступление решает один национальный экзамен, retry: культура «пересдачи/года подготовки»} [conf]
//  pt     — доля неполной занятости среди работающих (OECD, порядок) [conf]
//  flex   — право на изменение часов: right 'law' (закон даёт право просить и работодатель обязан обосновать отказ),
//            'req' (право просить / обязанность рассмотреть), 'none' (по усмотрению); since — месяцев стажа до права;
//            size — с какого размера организации (число, 0 — любой); ans — месяцев на ответ; ok — доля одобрения просьб [conf]
//  hunt   — множитель частоты входящих предложений от рекрутеров (1 = рынок, где хедхантинг обычен) [conf]
const CC = ['nl','rs','ru','us','br','jp','fr','es','de','uk','ca','kr','cn','mx','it','au','tr','za','th','no','in','id','eg','ma','pl'];

const jobsRef = {
  nl:{seek:[4,'С'],   apps:[12,30,'Н'], net:[.25,.35,'С'], promo:[.06,.10,'Н'], raise:[2,4,'С'],   surv:[.88,.70,.60,'С'], uni:{broad:.90,top:.30,exam:false,retry:false,conf:'С',note:'почти всё открыто; медицина — жеребьёвка/отбор, ≈1 из 3'}, pt:[.36,'В'], flex:{right:'law',since:6,size:10,ans:1,ok:.80,conf:'В',note:'Wet flexibel werken: вправе просить, работодатель отказывает только по серьёзным делам; организации от 10 человек; после 26 недель'}, hunt:[1,'С']},
  rs:{seek:[10,'С'],  apps:[25,60,'Н'], net:[.50,.65,'Н'], promo:[.04,.07,'Н'], raise:[6,9,'Н'],   surv:[.80,.55,.40,'Н'], uni:{broad:.80,top:.25,exam:false,retry:false,conf:'Н',note:'вступительные на факультет; бюджетные места по баллам'}, pt:[.08,'Н'], flex:{right:'none',since:0,size:0,ans:1,ok:.40,conf:'Н',note:'неполное время по соглашению'}, hunt:[.5,'Н']},
  ru:{seek:[4,'С'],   apps:[20,50,'Н'], net:[.45,.60,'С'], promo:[.06,.09,'Н'], raise:[6,9,'С'],   surv:[.70,.45,.35,'Н'], uni:{broad:.80,top:.12,exam:true,retry:false,conf:'С',note:'ЕГЭ; бюджетные места по баллам; МГУ/МФТИ/ВШЭ ≈ 10–20% подавших, медицина 5–10%'}, pt:[.06,'С'], flex:{right:'law',since:0,size:0,ans:1,ok:.70,conf:'В',note:'ТК РФ ст. 93: работодатель обязан установить неполный день по просьбе беременной, родителя ребёнка до 14 лет, ухаживающего за больным'}, hunt:[.6,'Н']},
  us:{seek:[2.5,'В'], apps:[30,100,'Н'],net:[.30,.50,'С'], promo:[.08,.12,'С'], raise:[3,4,'В'],   surv:[.80,.62,.49,'В'], uni:{broad:.67,top:.05,exam:false,retry:false,conf:'В',note:'в среднем принимают ≈2/3 подавших; элитные 3–8%; MD ≈ 40% подавших'}, pt:[.13,'В'], flex:{right:'none',since:0,size:0,ans:1,ok:.45,conf:'С',note:'нет общего права; FMLA 12 недель без оплаты (от 50 сотрудников, 12 месяцев стажа); остальное — по усмотрению'}, hunt:[1,'В']},
  br:{seek:[7,'С'],   apps:[40,100,'Н'],net:[.45,.60,'С'], promo:[.06,.10,'Н'], raise:[5,7,'С'],   surv:[.80,.62,.50,'Н'], uni:{broad:.90,top:.01,exam:true,retry:true,conf:'С',note:'частные открыты; публичные ≈ 8–12 на место, медицина USP/Unicamp 100+ на место; ENEM/SISU'}, pt:[.20,'Н'], flex:{right:'none',since:0,size:0,ans:1,ok:.40,conf:'С',note:'CLT: частичная занятость 26/30 ч по договору, права требовать нет'}, hunt:[.7,'Н']},
  jp:{seek:[4,'С'],   apps:[15,40,'Н'], net:[.20,.35,'Н'], promo:[.04,.07,'Н'], raise:[1.5,2.5,'С'],surv:[.93,.82,.70,'Н'], uni:{broad:.90,top:.12,exam:true,retry:true,conf:'С',note:'принимают почти всех, но топ — Токио ≈ 1 из 3 допущенных, Васэда/Кэйо 10–15%; ронин ≈ 10–15%'}, pt:[.25,'С'], flex:{right:'law',since:0,size:0,ans:1,ok:.60,conf:'С',note:'закон о детях и уходе: сокращённый день до 3 лет ребёнка (с 2025 шире); в остальном — по усмотрению, на практике редко'}, hunt:[.6,'Н']},
  fr:{seek:[7,'С'],   apps:[25,60,'Н'], net:[.30,.40,'С'], promo:[.05,.08,'Н'], raise:[2,3,'С'],   surv:[.90,.72,.58,'С'], uni:{broad:.90,top:.12,exam:false,retry:false,conf:'С',note:'Parcoursup: ≥1 предложение у ≈90%; гранд-экколь через prépa ≈ 10–15%; медицина 15–25%'}, pt:[.17,'В'], flex:{right:'req',since:0,size:0,ans:2,ok:.60,conf:'С',note:'право просить неполное время и обязанность ответить в срок; родительский part-time — по закону'}, hunt:[.8,'С']},
  es:{seek:[8,'С'],   apps:[40,90,'Н'], net:[.40,.55,'С'], promo:[.04,.07,'Н'], raise:[1.5,3,'С'],surv:[.80,.60,.45,'С'], uni:{broad:.90,top:.08,exam:true,retry:false,conf:'С',note:'PAU сдают ≈90%; «нота де корте»: медицина и двойные степени ≈ 5–10%'}, pt:[.13,'В'], flex:{right:'law',since:0,size:0,ans:1,ok:.75,conf:'В',note:'ст. 37.6 ET: сокращение 1/8–1/2 по уходу за ребёнком до 12 лет и за родственником — право с пропорциональным урезанием зарплаты; ст. 34.8 — право просить адаптацию'}, hunt:[.7,'Н']},
  de:{seek:[5,'С'],   apps:[15,35,'Н'], net:[.30,.40,'С'], promo:[.05,.08,'Н'], raise:[2.5,4,'С'],surv:[.85,.65,.50,'С'], uni:{broad:.90,top:.20,exam:false,retry:false,conf:'С',note:'много направлений без отбора; медицина — Abitur ≈ 1,0, ≈ 1 из 5 подавших'}, pt:[.28,'В'], flex:{right:'law',since:6,size:15,ans:1,ok:.65,conf:'В',note:'TzBfG §8: право на сокращение часов в организациях от 16 человек после 6 месяцев, просьба за 3 месяца; Brückenteilzeit 1–5 лет (от 46 человек)'}, hunt:[.9,'С']},
  uk:{seek:[3,'С'],   apps:[25,60,'Н'], net:[.25,.35,'С'], promo:[.08,.12,'Н'], raise:[3,4,'С'],   surv:[.92,.60,.38,'С'], uni:{broad:.72,top:.15,exam:false,retry:false,conf:'В',note:'UCAS: ≈70–75% подавших получают место; Оксбридж ≈ 15–17%; медицина ≈ 10–15%'}, pt:[.22,'В'], flex:{right:'law',since:0,size:0,ans:2,ok:.65,conf:'В',note:'Закон 2023 (с апреля 2024): просить гибкий режим с первого дня, 2 просьбы в год, ответ за 2 месяца, 8 законных оснований отказа'}, hunt:[1,'С']},
  ca:{seek:[3,'С'],   apps:[25,70,'Н'], net:[.30,.45,'С'], promo:[.08,.10,'Н'], raise:[3,3.5,'С'], surv:[.82,.62,.50,'Н'], uni:{broad:.75,top:.30,exam:false,retry:false,conf:'Н',note:'по оценкам; топ-программы ≈ 30%, медицина ≈ 10%'}, pt:[.18,'С'], flex:{right:'req',since:0,size:0,ans:1,ok:.50,conf:'Н',note:'федерально — просьбы о гибком графике (с 2024), по провинциям по-разному'}, hunt:[1,'С']},
  kr:{seek:[4,'С'],   apps:[30,100,'Н'],net:[.25,.40,'Н'], promo:[.06,.09,'Н'], raise:[3,4.5,'С'], surv:[.65,.45,.33,'С'], uni:{broad:.95,top:.03,exam:true,retry:true,conf:'С',note:'Сунын: места ≈ числу выпускников, но «SKY» ≈ 2–3% сдавших; пересдающих ≈ 25–30%'}, pt:[.15,'С'], flex:{right:'law',since:6,size:0,ans:1,ok:.55,conf:'С',note:'сокращение часов на период ухода за ребёнком — право (до 12 лет); на практике не принято'}, hunt:[.7,'Н']},
  cn:{seek:[4,'Н'],   apps:[30,100,'Н'],net:[.35,.50,'Н'], promo:[.10,.15,'Н'], raise:[5,8,'С'],   surv:[.70,.40,.25,'Н'], uni:{broad:.45,top:.025,exam:true,retry:true,conf:'С',note:'гаокао: бакалавриат ≈ 45–50% сдавших, «985» ≈ 2–3%; повторная подготовка'}, pt:[.10,'Н'], flex:{right:'none',since:0,size:0,ans:1,ok:.30,conf:'Н',note:'нет общего права; «нерегулярная» занятость до 24 ч/нед. по договору'}, hunt:[.7,'Н']},
  mx:{seek:[3,'Н'],   apps:[25,70,'Н'], net:[.50,.65,'Н'], promo:[.06,.09,'Н'], raise:[4.5,6,'С'],  surv:[.65,.45,.35,'С'], uni:{broad:.40,top:.10,exam:true,retry:false,conf:'С',note:'UNAM ≈ 8–12% подавших; IPN ≈ 20–30%; частные открыты'}, pt:[.25,'Н'], flex:{right:'none',since:0,size:0,ans:1,ok:.40,conf:'Н',note:'по усмотрению; половина занятых — неформальный сектор'}, hunt:[.6,'Н']},
  it:{seek:[10,'С'],  apps:[40,100,'Н'],net:[.45,.60,'С'], promo:[.03,.06,'Н'], raise:[1,2,'С'],     surv:[.85,.65,.52,'Н'], uni:{broad:.90,top:.18,exam:false,retry:false,conf:'С',note:'открытый доступ; медицина — тест, ≈ 1 из 4–5 подавших'}, pt:[.18,'В'], flex:{right:'law',since:0,size:0,ans:1,ok:.60,conf:'С',note:'part-time по закону для родителей и при тяжёлой болезни; «умная работа» для родителей детей до 12'}, hunt:[.6,'Н']},
  au:{seek:[3,'С'],   apps:[25,60,'Н'], net:[.30,.40,'С'], promo:[.08,.12,'Н'], raise:[3,4,'С'],    surv:[.85,.65,.55,'Н'], uni:{broad:.85,top:.50,exam:false,retry:false,conf:'Н',note:'ATAR; топ-8 по профилям; медицина ≈ 5–10%'}, pt:[.31,'С'], flex:{right:'law',since:12,size:0,ans:1,ok:.70,conf:'В',note:'Fair Work Act: просить гибкий режим (родители, опекуны, 55+, инвалидность) после 12 месяцев; ответ за 21 день; отказ — по разумным деловым причинам'}, hunt:[1,'С']},
  tr:{seek:[6,'С'],   apps:[40,100,'Н'],net:[.50,.65,'Н'], promo:[.06,.10,'Н'], raise:[20,50,'В'], surv:[.80,.55,.40,'Н'], uni:{broad:.70,top:.03,exam:true,retry:true,conf:'С',note:'YKS: ≈ 70% распределяют (включая заочное); топ и медицина 1–5%; ≈ 40% — повторно'}, pt:[.10,'Н'], flex:{right:'req',since:0,size:0,ans:1,ok:.45,conf:'С',note:'после декрета — неполное время по закону; в остальном по договору'}, hunt:[.5,'Н']},
  za:{seek:[18,'С'],  apps:[80,250,'Н'],net:[.50,.65,'Н'], promo:[.05,.08,'Н'], raise:[5,6.5,'С'],  surv:[.65,.40,.25,'Н'], uni:{broad:.20,top:.03,exam:true,retry:true,conf:'С',note:'аттестат: ≈ 40% сдавших — на уровень бакалавра; вуз ≈ 15–20% школьников; медицина 2–5%'}, pt:[.12,'Н'], flex:{right:'none',since:0,size:0,ans:1,ok:.35,conf:'Н',note:'по соглашению'}, hunt:[.5,'Н']},
  th:{seek:[3,'Н'],   apps:[20,50,'Н'], net:[.50,.65,'Н'], promo:[.06,.10,'Н'], raise:[4,5,'С'],    surv:[.75,.50,.35,'Н'], uni:{broad:.70,top:.10,exam:true,retry:false,conf:'Н',note:'TCAS в несколько туров; Чулалонгкорн/Махидол ≈ 10%, медицина ≈ 2%'}, pt:[.10,'Н'], flex:{right:'none',since:0,size:0,ans:1,ok:.35,conf:'Н',note:'по усмотрению'}, hunt:[.4,'Н']},
  no:{seek:[3.5,'С'], apps:[10,25,'Н'], net:[.30,.40,'Н'], promo:[.06,.09,'Н'], raise:[3,4,'С'],    surv:[.88,.70,.58,'Н'], uni:{broad:.75,top:.10,exam:false,retry:false,conf:'С',note:'≈ 70–80% получают место; медицина ≈ 10%'}, pt:[.17,'С'], flex:{right:'law',since:0,size:0,ans:1,ok:.60,conf:'С',note:'AML §10-2: просить сокращение по «заботе о благополучии»; работодатель отказывает при существенных неудобствах'}, hunt:[.9,'С']},
  in:{seek:[6,'Н'],   apps:[80,250,'Н'],net:[.55,.70,'Н'], promo:[.10,.15,'Н'], raise:[8,10,'С'],    surv:[.75,.50,.35,'Н'], uni:{broad:.60,top:.013,exam:true,retry:true,conf:'В',note:'JEE Advanced: ≈ 1–1,5% сдававших Main; NEET ≈ 5%; «дропперов» много; остальные вузы — по баллам'}, pt:[.10,'Н'], flex:{right:'none',since:0,size:0,ans:1,ok:.35,conf:'Н',note:'по усмотрению'}, hunt:[.5,'Н']},
  id:{seek:[5,'Н'],   apps:[40,100,'Н'],net:[.55,.70,'Н'], promo:[.06,.10,'Н'], raise:[6,8,'С'],     surv:[.75,.50,.35,'Н'], uni:{broad:.60,top:.07,exam:true,retry:false,conf:'Н',note:'SNBT: государственные ≈ 15–20% подавших; UI/ITB ≈ 5–10%; медицина ≈ 3%'}, pt:[.30,'Н'], flex:{right:'none',since:0,size:0,ans:1,ok:.35,conf:'Н',note:'неполное время признано, права требовать нет'}, hunt:[.4,'Н']},
  eg:{seek:[12,'Н'], apps:[60,150,'Н'],net:[.65,.80,'Н'], promo:[.04,.07,'Н'], raise:[10,20,'С'],  surv:[.70,.45,.30,'Н'], uni:{broad:.80,top:.05,exam:true,retry:true,conf:'С',note:'«танзик»: распределение по баллам аттестата; медицина — 95%+'}, pt:[.10,'Н'], flex:{right:'none',since:0,size:0,ans:1,ok:.30,conf:'Н',note:'по усмотрению; женщинам — перерывы на кормление'}, hunt:[.4,'Н']},
  ma:{seek:[12,'Н'], apps:[60,150,'Н'],net:[.60,.75,'Н'], promo:[.03,.06,'Н'], raise:[3,5,'С'],     surv:[.70,.45,.30,'Н'], uni:{broad:.95,top:.10,exam:true,retry:false,conf:'С',note:'факультеты открытого доступа (право, гуманитарные) — все; ENSA/медицина — отбор ≈ 5–15%'}, pt:[.10,'Н'], flex:{right:'none',since:0,size:0,ans:1,ok:.30,conf:'Н',note:'по усмотрению'}, hunt:[.4,'Н']},
  pl:{seek:[4,'Н'],   apps:[20,50,'Н'], net:[.40,.55,'Н'], promo:[.06,.09,'Н'], raise:[5,8,'С'],     surv:[.80,.55,.42,'Н'], uni:{broad:.85,top:.18,exam:true,retry:false,conf:'Н',note:'матура; места на конкурсных направлениях по баллам; медицина ≈ 15–25%'}, pt:[.06,'С'], flex:{right:'req',since:0,size:0,ans:1,ok:.55,conf:'С',note:'родители детей до 8 лет — право просить гибкую организацию (директива 2019/1158)'}, hunt:[.7,'Н']}
};

// Хедхантинг по уровню (в год, рынок с hunt=1), порядок величины [Н]: сколько раз в год работающему напишет рекрутер/
// знакомый с конкретной вакансией; доля, которая оказывается по деньгам не ниже текущей — ≈ 80% (рекрутёр отбирает по бюджету);
// надбавка при переходе между работодателями ≈ +10…+20% (на низком уровне +5…+10%). [С]
const huntLevel = {
  rank1:{perYear:[0,1],   uplift:[.05,.15], note:'начинающий: чаще объявления, чем охота'},
  rank2:{perYear:[1,3],   uplift:[.08,.20], note:'специалист'},
  rank3:{perYear:[2,6],   uplift:[.10,.25], note:'ведущий/старший'},
  rank4:{perYear:[3,10],  uplift:[.10,.30], note:'руководитель направления'}
};
const huntField = { computing:1.4, engineering:1.0, business:1.0, science:.7, medicine:1.0, law:.8, trade:.7, media:.5, arts:.4, education:.3, care:.4, service:.3 };

// Травмы с долгим следом (71): классы работы, шанс тяжёлой травмы в год и исходы [Н/С]
const injuryTrail = {
  classes: {
    pro:   {ex:'спорт, танец, балет, цирк, кино-каскад', severePerYear:[.10,.25], note:'вынужденный перерыв — норма, «конец карьеры» ≈ 5–10% в год'},
    heavy: {ex:'стройка, склад, курьер, сварщик, механик, уход за больными (подъём), повар', severePerYear:[.008,.02], note:'травма с днями потери трудоспособности ≈ 2–4 на 100 работников в год; перелом/связки ≈ 0,5–1%'},
    fine:  {ex:'хирург, музыкант, иллюстратор, оператор (кисть, рука)', severePerYear:[.003,.008], note:'редко, но последствия — по профессии'},
    desk:  {ex:'прочее', severePerYear:[.002,.005], note:'бытовые (лёд, велосипед, спорт на выходных)'}
  },
  // после основной болезни (как illRules2753.Перелом): вилка решений и доли исходов, зависящие от возраста и лечения
  outcome: { full:[.55,.85], partial:[.15,.30], chronic:[.10,.25], fear:[.10,.20], note:'полное возвращение к прежнему уровню — 55–85% (младше 35 и с лечением — выше)' },
  careerEnd: { pro:[.25,.45], heavy:[.05,.12], fine:[.05,.15], desk:[0,.02], note:'доля травм, после которых прежняя работа закрыта (после возвращения/переобучения)' },
  trailYears:[2,10]
};

// ---------- Проверка покрытия ----------
function check() {
  const miss = [], bad = [];
  const need = ['seek','apps','net','promo','raise','surv','uni','pt','flex','hunt'];
  for (const cc of CC) {
    const r = jobsRef[cc];
    if (!r) { miss.push(cc); continue; }
    for (const f of need) if (r[f] === undefined) bad.push(cc + '.' + f);
    const num = (v, lo, hi, name) => { if (!(typeof v === 'number' && v >= lo && v <= hi)) bad.push(cc + '.' + name + '=' + v); };
    num(r.seek[0], .5, 36, 'seek');
    if (!/^[ВСН]$/.test(r.seek[1])) bad.push(cc + '.seek.conf');
    num(r.apps[0], 3, 400, 'apps0'); num(r.apps[1], r.apps[0], 400, 'apps1');
    num(r.net[0], 0, 1, 'net0'); num(r.net[1], r.net[0], 1, 'net1');
    num(r.promo[0], 0, .5, 'promo0'); num(r.promo[1], r.promo[0], .5, 'promo1');
    num(r.raise[0], 0, 100, 'raise0'); num(r.raise[1], r.raise[0], 100, 'raise1');
    if (r.surv.length !== 4) bad.push(cc + '.surv.len'); else { num(r.surv[0], 0, 1, 'surv1'); num(r.surv[1], 0, r.surv[0], 'surv3'); num(r.surv[2], 0, r.surv[1], 'surv5'); }
    num(r.uni.broad, 0, 1, 'uni.broad'); num(r.uni.top, 0, r.uni.broad, 'uni.top');
    num(r.pt[0], 0, .6, 'pt');
    if (!['law','req','none'].includes(r.flex.right)) bad.push(cc + '.flex.right');
    num(r.flex.ok, 0, 1, 'flex.ok');
    num(r.hunt[0], 0, 1.5, 'hunt');
  }
  const extra = Object.keys(jobsRef).filter(k => !CC.includes(k));
  return { miss, bad, extra, n: Object.keys(jobsRef).length };
}

// ---------- Что в игре сейчас (формулы из кода, см. plan.md) ----------
const bounded = (n, a, b) => Math.round(Math.max(a, Math.min(b, n)) * 100) / 100;
// trajectory16.js:31 jobEligibility16 + 94: резюме → p; собеседование → min(.95, p+.15)
function curResume({skill, relevantMonths = 0, diploma = false, grad = 0, competition, ref = false, projects = 0}) {
  return bounded(.35 + skill * .004 + Math.min(.25, relevantMonths / 240) + (diploma ? .1 : 0) + grad + (ref ? .1 : 0) + Math.min(.08, projects * .02) - competition * .3, .05, .9);
}
const curInterview = p => Math.min(.95, p + .15);
// Время до первого предложения: фоновый поиск — один отклик раз в 3 месяца (backgroundJobSearch78), резюме 1 мес., собеседование 1 мес.
function monthsToOffer(p, k, rnd) {
  let t = 0;
  for (let guard = 0; guard < 400; guard++) {
    let ok = false;
    for (let i = 0; i < k; i++) { if (rnd() < p.r && rnd() < p.i) { ok = true; break; } }
    if (ok) return t + 2;
    t += 3;
  }
  return t;
}
function mulberry(seed) { return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function median(a) { const b = [...a].sort((x, y) => x - y); return b[Math.floor(b.length / 2)]; }
function mc(p, k, n = 4000) { const r = mulberry(7), xs = []; for (let i = 0; i < n; i++) xs.push(monthsToOffer(p, k, r)); return {median: median(xs), mean: Math.round(xs.reduce((a, b) => a + b, 0) / n * 10) / 10, p90: [...xs].sort((a, b) => a - b)[Math.floor(n * .9)]}; }

// ---------- Предлагаемая калибровка ----------
// Цель: медиана месяцев до предложения у «средней» квалификации (fit=0.6, как в текущей формуле) = seek страны.
// Цикл 2 месяца (резюме 1 + собеседование 1), до k=3 откликов за цикл.
const CYCLE = 2, K = 3, INT_BASE = .30;
function proposedBase(cc) {
  const M = jobsRef[cc].seek[0];
  const h = 1 - Math.pow(2, -CYCLE / M);               // шанс предложения за цикл
  const pApp = 1 - Math.pow(1 - h, 1 / K);             // на один отклик
  const pr = Math.min(.6, pApp / INT_BASE);            // резюме → собеседование
  const pi = Math.min(.8, pApp / pr);                  // собеседование → предложение
  return { h: Math.round(h * 1000) / 1000, pApp: Math.round(pApp * 1000) / 1000, pr: Math.round(pr * 100) / 100, pi: Math.round(pi * 100) / 100 };
}
// Новый шанс = страна × (fit/0.6) × разрыв × возраст × рекомендация; fit — прежнее значение jobEligibility16().probability
function proposedResume(cc, fit, {gapMonths = 0, age = 30, ref = false} = {}) {
  const b = proposedBase(cc).pr, gap = gapMonths <= 3 ? 1 : Math.max(.55, 1 - (gapMonths - 3) * .03), ag = age <= 45 ? 1 : Math.max(.6, 1 - (age - 45) * .02);
  return bounded(b * (fit / .6) * gap * ag * (ref ? 2 : 1), .02, .85);
}
// Приём в вуз: линейная вилка между «обычной» и «топ» долей, выпуклая по отбору (35…83 в игре)
function proposedAdmission(cc, sel, grades = 65, skill = 50) {
  const u = jobsRef[cc].uni, t = Math.max(0, Math.min(1, (sel - 35) / 48));
  const base = u.broad - (u.broad - u.top) * Math.pow(t, 1.5);
  const fit = Math.max(.5, Math.min(1.5, .55 + (grades - 40) / 80 + (skill - 40) / 400));
  return bounded(base * fit, .01, .95);
}
const curAdmission = (sel, grades = 65, skill = 50, langGap = 2) => bounded(.55 + grades * .004 + skill * .002 + langGap * .04 - sel * .006, .05, .95);
// Закрытие дела: множитель к частоте событий-ударов и медленному разгону, чтобы за 5 лет закрывалось как в стране.
const GAME_S5 = .73;
function bizMult(cc) { const s5 = jobsRef[cc].surv[2]; return Math.round(Math.log(s5) / Math.log(GAME_S5) * 100) / 100; }

function main() {
  const c = check();
  console.log('Страны в таблице:', c.n, '· нет:', c.miss.join(' ') || '—', '· лишние:', c.extra.join(' ') || '—', '· ошибки значений:', c.bad.join(' ') || '—');
  if (c.miss.length || c.bad.length || c.extra.length || c.n !== 25) { console.log('ПОКРЫТИЕ: ОШИБКА'); process.exitCode = 1; } else console.log('ПОКРЫТИЕ: все 25 стран, все поля — ОК');

  console.log('\n== Сейчас в игре: вероятность по профилям (trajectory16.js:31 и :94) ==');
  const prof = [
    ['начинающий, диплом, без опыта, конк. .5',  {skill: 50, relevantMonths: 0,   diploma: true, competition: .5}],
    ['средний: навык 60, опыт 24 мес., диплом, .6', {skill: 60, relevantMonths: 24,  diploma: true, competition: .6}],
    ['опытный: навык 70, опыт 5 лет, диплом, .6',  {skill: 70, relevantMonths: 60,  diploma: true, competition: .6}],
    ['опытный на низкоконкурентной (.3)',          {skill: 70, relevantMonths: 60,  diploma: false, competition: .3}],
    ['без диплома, навык 40, без опыта, .25 (склад, продавец)', {skill: 40, relevantMonths: 0, diploma: false, competition: .25}]
  ];
  console.log('профиль | резюме | собес. | на отклик | мес. до предложения (медиана/среднее/P90): k=1 фон, k=3 вручную');
  for (const [name, a] of prof) {
    const r = curResume(a), i = curInterview(r), m1 = mc({r, i}, 1), m3 = mc({r, i}, 3);
    console.log(`${name} | ${r} | ${i} | ${Math.round(r * i * 100) / 100} | k1: ${m1.median}/${m1.mean}/${m1.p90} · k3: ${m3.median}/${m3.mean}/${m3.p90}`);
  }
  console.log('Из жизни: apps/offer 10–250, на отклик 1–10%, поиск — медианы по странам ниже.');

  console.log('\n== Предлагаемая калибровка (CYCLE=' + CYCLE + ', K=' + K + ', intOffer база ' + INT_BASE + ') ==');
  console.log('cc | seek мес. | шанс предложения за цикл | на отклик | резюме (fit .6) | собес. | резюме (fit .9) | резюме с пробелом 9 мес., 50 лет');
  for (const cc of CC) {
    const b = proposedBase(cc);
    console.log([cc, jobsRef[cc].seek[0] + jobsRef[cc].seek[1], b.h, b.pApp, b.pr, b.pi, proposedResume(cc, .9), proposedResume(cc, .6, {gapMonths: 9, age: 50})].join(' | '));
  }
  console.log('\n== Проверка калибровки (Монте-Карло): медиана месяцев до предложения при fit .6 ==');
  const rr = mulberry(11);
  for (const cc of ['us','uk','nl','de','fr','it','za','eg','kr','jp']) {
    const b = proposedBase(cc); const xs = [];
    for (let n = 0; n < 3000; n++) { let t = 0; for (let g = 0; g < 400; g++) { let ok = false; for (let i = 0; i < K; i++) if (rr() < b.pr && rr() < b.pi) { ok = true; break; } if (ok) { xs.push(t + CYCLE); break; } t += CYCLE; } }
    console.log(cc, 'цель', jobsRef[cc].seek[0], 'получилось', median(xs));
  }

  console.log('\n== Вуз: сейчас / предложено (навык 50, оценки 65; язык родной на 2 ступени выше) ==');
  console.log('cc | отбор 35: сейчас/нов. | 59: сейчас/нов. | 83: сейчас/нов. | 83, оценки 90 и навык 80: сейчас/нов.');
  for (const cc of CC) {
    const row = [35, 59, 83].map(s => curAdmission(s) + '/' + proposedAdmission(cc, s));
    row.push(curAdmission(83, 90, 80) + '/' + proposedAdmission(cc, 83, 90, 80));
    console.log(cc + ' | ' + row.join(' | '));
  }

  console.log('\n== Своё дело: выживаемость и множитель к «ударам» (в игре за 5 лет живёт 73%) ==');
  console.log('cc | 1/3/5 лет | множитель к частоте ударов (ln S5 / ln .73)');
  for (const cc of CC) console.log(cc + ' | ' + jobsRef[cc].surv.slice(0, 3).join('/') + ' | ×' + bizMult(cc));
  const mean5 = CC.reduce((a, cc) => a + jobsRef[cc].surv[2], 0) / CC.length;
  console.log('среднее S5 по 25 странам (без весов):', Math.round(mean5 * 100) / 100);

  console.log('\n== Смена часов (79): стартовый шанс одобрения по странам ==');
  console.log('cc | право | с какого мес. | от размера | ответ, мес. | одобрено (всего)');
  for (const cc of CC) { const f = jobsRef[cc].flex; console.log([cc, f.right, f.since, f.size, f.ans, f.ok + f.conf].join(' | ')); }
}

if (require.main === module) {
  if (process.argv.includes('--json')) console.log(JSON.stringify({CC, jobsRef, huntLevel, huntField, injuryTrail}, null, 1));
  else main();
}
module.exports = {CC, jobsRef, huntLevel, huntField, injuryTrail, check, proposedBase, proposedResume, proposedAdmission, curResume, curInterview, bizMult};
