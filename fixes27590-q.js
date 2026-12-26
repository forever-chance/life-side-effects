// 275.90 «Сверка №13»: окно очереди, которое никто не открыл, не останавливает жизнь.
// Новый вид окна (q.type) прежняя сборка не знает: pendingValid05 его пропускает, resolvePending ничего не открывает,
// а advanceMonth при непустой очереди месяц не начинает — жизнь стоит навсегда (откат сайта, офлайн-копия прежней
// сборки, импорт копии из новой). Здесь — последняя обёртка resolvePending: после всей цепочки (и после того, как
// синхронный вызов закончился, — микрозадачей) окно не открылось, а то же окно всё ещё первое в очереди — оно снимается
// (console.warn), очередь идёт дальше. Обёртки, которые открывают окно, или сами снимают устаревшее, — не задеты.
// Этот файл самостоятельный: сервис-воркер (offline-worker.js, inject27590) подставляет его в index.html прежних сборок
// из офлайн-кэша перед bootstrap61.js. Поэтому — только то, что есть во всех сборках с 61: s, $, resolvePending.
(function () {
 'use strict';
 if (typeof window === 'undefined' || window.__q27590 || typeof resolvePending !== 'function') return;
 window.__q27590 = 1;
 var base = resolvePending, depth = 0, shown = 0;
 // 574: окно, которое за этот вызов показалось (show), — известное: его закрыли сразу (стенд, тест отвечают в том же
 // синхронном куске), а не «не открыли». Такое окно не снимается — оно придёт снова (так терялось «Ребёнок принёс животное»).
 if (typeof show === 'function') { var showBase = show; show = function () { shown++; return showBase.apply(this, arguments); }; }
 function modalOpen() { try { var d = document.getElementById('modal'); return !!(d && d.open); } catch (e) { return true; } }
 function later(f) { if (typeof queueMicrotask === 'function') queueMicrotask(f); else Promise.resolve().then(f); }
 function held(q) {
  try { var g = s.director277 && s.director277.g, h = g && g.held; if (!h || !h.length) return false; for (var i = 0; i < h.length; i++) if (h[i] === q || h[i] && h[i].q === q) return true; } catch (e) {}
  return false;
 }
 function drop(q, t0) {
  try {
   if (typeof s === 'undefined' || !s || s.dead || !Array.isArray(s.pending) || s.pending[0] !== q || modalOpen()) return;
   // 275.92: за это время прошёл месяц (синхронный прогон: стенд, тест) или окно побывало у шлюза — его вернули, а не забыли.
   if (s.clock && t0 != null && s.clock.ticks !== t0 || held(q)) return;
   console.warn('275.90: окно очереди «' + String(q && q.type) + '» не открылось — снято');
   try { if (navigator.webdriver) (window.__drop27590 = window.__drop27590 || []).push(String(q && q.type)); } catch (e) {}
   s.pending.shift();
   try { if (typeof save === 'function') save(); } catch (e) {}
   if (s.pending.length) return resolvePending();
   // Очередь пуста: ход, который ждал ответа, возвращается (как у устаревших окон 298/300/303/311).
   if (!modalOpen() && typeof settleChoice === 'function') { window.__gateRestore277 = 1; try { settleChoice(); } finally { window.__gateRestore277 = 0; } return; }
   if (typeof render === 'function') render();
  } catch (e) { console.error(e); }
 }
 resolvePending = function () {
  var q = null, open0 = true, t0 = null, sh0 = shown;
  try { q = typeof s !== 'undefined' && s && Array.isArray(s.pending) ? s.pending[0] || null : null; open0 = modalOpen(); t0 = s && s.clock ? s.clock.ticks : null; } catch (e) { q = null; }
  depth++;
  try { return base.apply(this, arguments); }
  finally {
   depth--;
   // Только внешний вызов: вложенные (окно сняло устаревшее и позвало следующее) проверяет он же.
   if (!depth && q && !open0 && shown === sh0) later(function () { drop(q, t0); });
  }
 };
})();
// 330: событие дела, которого сборка не знает (откат после 330: дело с id события 330 в b.cases254). Прежний код читает
// businessIndex254[q.event].title (пункты «Ожидают ответа», отрисовка, «Дела предприятия») и падал. Незнакомый id —
// общая запись «Событие дела» без вариантов; дело с таким id, которое ждёт ответа или в работе, в начале месяца тихо
// закрывается (без денег и последствий).
(function () {
 'use strict';
 if (typeof window === 'undefined' || window.__q330 || typeof businessIndex254 === 'undefined' || !businessIndex254) return;
 window.__q330 = 1;
 var own = Object.prototype.hasOwnProperty;
 function stub(id) { return { id: id, title: 'Событие дела', text: '', kind: 'unknown330', businesses: [], p: 0, cooldown: 0, choices: [], stub330: true }; }
 function known(id) { return own.call(businessIndex254, id); }
 try {
  var proto = Object.getPrototypeOf(businessIndex254);
  if (typeof Proxy === 'function') Object.setPrototypeOf(businessIndex254, new Proxy(proto || Object.prototype, {
   get: function (target, key, recv) { if (typeof key === 'string' && /^E\d{4,}$/.test(key)) return stub(key); return Reflect.get(target, key, recv); }
  }));
 } catch (e) {}
 function sweep() {
  try {
   if (typeof s === 'undefined' || !s || typeof ownedEnterprises168 !== 'function') return;
   var list = ownedEnterprises168();
   for (var i = 0; i < list.length; i++) {
    var cs = list[i] && list[i].cases254 && list[i].cases254.cases;
    if (!cs) continue;
    for (var j = 0; j < cs.length; j++) {
     var q = cs[j];
     if (!q || known(q.event) || ['offered', 'proposal', 'saleProposal', 'scheduled'].indexOf(q.status) < 0) continue;
     q.status = 'cancelled'; if (q.entity) q.entity.status = 'cancelled'; q.result = 'Дело закрыто без последствий.';
    }
   }
  } catch (e) {}
 }
 if (typeof businessMonth254 === 'function') {
  var bm = businessMonth254;
  businessMonth254 = function () { sweep(); return bm.apply(this, arguments); };
 }
})();

// 346: работа с профессией пачек шага 4 («Стоматолог», «Санитар»…) в сохранении, открытом прежней сборкой (офлайн-кэш):
// прежняя сборка этих профессий не знает, и profession16(id) у неё — undefined. Здесь profession16 находит их по id
// (название, направление, ставка) — только поиск по id: в списке professions16 их нет, поэтому прежняя сборка их не
// предлагает (доска, выбор работы людей, работодатели городов, ворота — как были). В новой сборке профессии уже
// в списке (prof346.js) — тогда ничего не делается.
(function () {
 'use strict';
 try {
  if (typeof professions16 === 'undefined' || !professions16 || typeof profession16 !== 'function') return;
  var rows = [['pediatrician','Педиатр','medicine','bachelor',2,0.8,35,5],['obgyn','Акушер-гинеколог','medicine','bachelor',2.2,0.8,35,5],['anesthesiologist','Анестезиолог-реаниматолог','medicine','bachelor',2.4,0.8,35,5],['psychiatrist','Психиатр','medicine','bachelor',2,0.75,35,5],['radiologist','Рентгенолог','medicine','bachelor',2.3,0.8,35,5],['dentist','Стоматолог','medicine','bachelor',2,0.75,35,5],['pharmacist','Фармацевт','medicine','bachelor',1.5,0.55,35,4],['vet','Ветеринарный врач','medicine','bachelor',1.3,0.7,35,4],['publichealth','Специалист общественного здравоохранения','medicine','bachelor',1.25,0.6,35,4],['orderly','Санитар','care',null,0.75,0.2,15,3],['midwife','Акушерка','care','vocational',1.15,0.45,35,4],['paramedic','Фельдшер скорой помощи','care','vocational',1.1,0.45,35,4],['physio','Физиотерапевт','care','bachelor',1.1,0.5,35,4],['masseur','Массажист','care','vocational',0.85,0.4,30,3],['psychologist','Психолог','care','bachelor',1.05,0.65,35,5],['clinpsych','Клинический психолог','care','master',1.35,0.7,40,5],['dentaltech','Зубной техник','care','vocational',0.95,0.4,30,3],['vetassistant','Ассистент ветеринара','care',null,0.75,0.45,15,3],['radiographer','Рентгенолаборант','care','vocational',1.1,0.4,35,4]];
  for (var j = 0; j < professions16.length; j++) if (professions16[j] && professions16[j].id === rows[0][0]) return;
  var known = {};
  for (var i = 0; i < rows.length; i++) { var r = rows[i]; known[r[0]] = { id: r[0], title: r[1], field: r[2], required: r[3], salary: r[4], competition: r[5], remote: false, license: false, minSkill: r[6], language: r[7], growth: r[5] > .6 ? 1.8 : 1.4, experience45: 0 }; }
  var base = profession16;
  profession16 = function (id) { var p = base.apply(this, arguments); return p || (id && Object.prototype.hasOwnProperty.call(known, id) ? known[id] : p); };
  // 275.97: ординатура этих профессий кончается экзаменом (346: путь «+ допуск»). Прежняя сборка видит license:false и
  // делала место самостоятельным без экзамена — здесь при lic 'after' нужен допуск, как в новой сборке.
  if (typeof licOk305 === 'function' && typeof hasLic305 === 'function') {
   var lb = licOk305;
   licOk305 = function (j, T) {
    var ok = lb.apply(this, arguments);
    try {
     if (ok && T && T.lic === 'after' && j && Object.prototype.hasOwnProperty.call(known, j.professionId)) {
      var cc = T.cc || (j.workplace && j.workplace.country) || s.country;
      return hasLic305(j.professionId, cc);
     }
    } catch (e) {}
    return ok;
   };
  }
 } catch (e) {}
})();

// 368: то же для второй пачки шага 4 (педагогика: «Учитель начальных классов», «Логопед»…) — profession16 находит их по id
// в прежней сборке; в новой профессии уже в списке (prof368.js).
(function () {
 'use strict';
 try {
  if (typeof professions16 === 'undefined' || !professions16 || typeof profession16 !== 'function') return;
  var rows = [['primaryteacher','Учитель начальных классов','education','vocational',0.95,0.4,30,4],['speechtherapist','Логопед','education','bachelor',1,0.5,35,5],['coach','Тренер спортивной секции','education','vocational',0.85,0.45,30,3],['langteacher','Преподаватель иностранного языка','education','vocational',0.95,0.55,30,4],['extracurricular','Педагог дополнительного образования','education','vocational',0.8,0.35,30,4],['principal','Директор школы','education','bachelor',1.7,0.75,45,5],['teachingassistant','Ассистент учителя','education',null,0.65,0.3,15,4]];
  for (var j = 0; j < professions16.length; j++) if (professions16[j] && professions16[j].id === rows[0][0]) return;
  var known = {};
  for (var i = 0; i < rows.length; i++) { var r = rows[i]; known[r[0]] = { id: r[0], title: r[1], field: r[2], required: r[3], salary: r[4], competition: r[5], remote: r[0] === 'langteacher', license: false, minSkill: r[6], language: r[7], growth: r[5] > .6 ? 1.8 : 1.4, experience45: 0 }; }
  var base = profession16;
  profession16 = function (id) { var p = base.apply(this, arguments); return p || (id && Object.prototype.hasOwnProperty.call(known, id) ? known[id] : p); };
 } catch (e) {}
})();

// 371: то же для третьей пачки шага 4 (тьютор, школьный психолог, социальный педагог, специалист опеки).
(function () {
 'use strict';
 try {
  if (typeof professions16 === 'undefined' || !professions16 || typeof profession16 !== 'function') return;
  var rows = [['inclusiontutor','Тьютор','education','vocational',0.7,0.35,25,4],['schoolpsych','Школьный психолог','education','master',1.05,0.55,40,5],['socialpedagogue','Социальный педагог','education','bachelor',0.9,0.45,35,5],['guardianship','Специалист опеки','care','bachelor',0.95,0.4,35,5]];
  for (var j = 0; j < professions16.length; j++) if (professions16[j] && professions16[j].id === rows[0][0]) return;
  var known = {};
  for (var i = 0; i < rows.length; i++) { var r = rows[i]; known[r[0]] = { id: r[0], title: r[1], field: r[2], required: r[3], salary: r[4], competition: r[5], remote: false, license: false, minSkill: r[6], language: r[7], growth: r[5] > .6 ? 1.8 : 1.4, experience45: 0 }; }
  var base = profession16;
  profession16 = function (id) { var p = base.apply(this, arguments); return p || (id && Object.prototype.hasOwnProperty.call(known, id) ? known[id] : p); };
 } catch (e) {}
})();

// 441: то же для пачки рабочих профессий шага 4 (швея, сантехник, рабочий-строитель, плотник-столяр, шахтёр…).
(function () {
 'use strict';
 try {
  if (typeof professions16 === 'undefined' || !professions16 || typeof profession16 !== 'function') return;
  var rows = [['seamstress','Швея','trade',null,0.65,0.25,10,2],['patternmaker','Конструктор-модельер одежды','trade','vocational',0.95,0.45,30,3],['garmenttech','Технолог швейного производства','trade','vocational',1.05,0.4,30,3],['plumber','Сантехник','trade','vocational',1,0.3,20,2],['hvac','Монтажник климатических систем','trade','vocational',1.1,0.3,30,3],['builder','Рабочий-строитель','trade',null,0.85,0.2,10,2],['finisher','Мастер отделочных работ','trade',null,0.9,0.3,15,2],['carpenter','Плотник-столяр','trade','vocational',0.9,0.3,20,2],['assembler','Сборщик на производстве','trade',null,0.8,0.25,10,2],['jeweler','Ювелир','trade','vocational',0.95,0.5,25,3],['tractor','Тракторист-механизатор','trade','vocational',0.85,0.25,15,2],['farmhand','Работник фермы','trade',null,0.65,0.15,10,2],['fisher','Рыбак','trade',null,0.8,0.3,10,2],['foodtech','Технолог пищевого производства','trade','vocational',1,0.4,30,3],['oilop','Оператор нефтедобычи','trade','vocational',1.35,0.45,20,3],['miner','Шахтёр','trade','vocational',1.15,0.3,15,2]];
  for (var j = 0; j < professions16.length; j++) if (professions16[j] && professions16[j].id === rows[0][0]) return;
  var known = {};
  for (var i = 0; i < rows.length; i++) { var r = rows[i]; known[r[0]] = { id: r[0], title: r[1], field: r[2], required: r[3], salary: r[4], competition: r[5], remote: false, license: false, minSkill: r[6], language: r[7], growth: r[5] > .6 ? 1.8 : 1.4, experience45: 0 }; }
  var base = profession16;
  profession16 = function (id) { var p = base.apply(this, arguments); return p || (id && Object.prototype.hasOwnProperty.call(known, id) ? known[id] : p); };
 } catch (e) {}
})();

// 488: то же для пачки силовых профессий (полицейский, военный, пожарный, спасатель, охранник…).
(function () {
 'use strict';
 try {
  if (typeof professions16 === 'undefined' || !professions16 || typeof profession16 !== 'function') return;
  var rows = [['police','Полицейский','law',null,1,0.35,15,3],['investigator','Следователь','law','bachelor',1.2,0.5,40,3],['customs','Таможенный инспектор','law','bachelor',1.05,0.45,30,3],['borderguard','Пограничник','law',null,1,0.3,15,3],['soldier','Военнослужащий по контракту','service',null,0.95,0.25,10,2],['firefighter','Пожарный','service',null,0.95,0.4,15,2],['rescuer','Спасатель','service',null,1,0.4,20,2],['securityguard','Охранник','service','vocational',0.7,0.2,10,2]];
  for (var j = 0; j < professions16.length; j++) if (professions16[j] && professions16[j].id === rows[0][0]) return;
  var known = {};
  for (var i = 0; i < rows.length; i++) { var r = rows[i]; known[r[0]] = { id: r[0], title: r[1], field: r[2], required: r[3], salary: r[4], competition: r[5], remote: false, license: false, minSkill: r[6], language: r[7], growth: r[5] > .6 ? 1.8 : 1.4, experience45: 0 }; }
  var base = profession16;
  profession16 = function (id) { var p = base.apply(this, arguments); return p || (id && Object.prototype.hasOwnProperty.call(known, id) ? known[id] : p); };
 } catch (e) {}
})();

// 489: то же для пачки шага 4 «Транспорт» (пилот, авиадиспетчер, машинист, моряк, водители, бортпроводник…). Направления
// «Транспорт» в прежней сборке нет — заводится здесь, чтобы подписи направления не падали.
(function () {
 'use strict';
 try {
  if (typeof professions16 === 'undefined' || !professions16 || typeof profession16 !== 'function') return;
  if (typeof fields16 === 'object' && fields16 && !fields16.transport) fields16.transport = { name: 'Транспорт', related: ['engineering', 'service'], legacy: [] };
  var rows = [['pilot','Пилот','transport','vocational',2.2,0.6,40,3],['atc','Авиадиспетчер','transport',null,1.8,0.75,40,3],['aviationtech','Авиатехник','transport','vocational',1.15,0.4,30,3],['traindriver','Машинист','transport','vocational',1.2,0.4,25,2],['seafarer','Моряк торгового флота','transport','vocational',1.3,0.35,20,2],['busdriver','Водитель автобуса','transport','vocational',0.9,0.2,10,2],['truckdriver','Водитель грузовика','transport','vocational',1,0.2,10,2],['drivinginstructor','Инструктор по вождению','transport','vocational',0.9,0.3,20,2],['flightattendant','Бортпроводник','transport',null,0.95,0.55,15,3],['taxidriver','Водитель такси','transport','vocational',0.75,0.15,5,2]];
  for (var j = 0; j < professions16.length; j++) if (professions16[j] && professions16[j].id === rows[0][0]) return;
  var known = {};
  for (var i = 0; i < rows.length; i++) { var r = rows[i]; known[r[0]] = { id: r[0], title: r[1], field: r[2], required: r[3], salary: r[4], competition: r[5], remote: false, license: false, minSkill: r[6], language: r[7], growth: r[5] > .6 ? 1.8 : 1.4, experience45: 0 }; }
  var base = profession16;
  profession16 = function (id) { var p = base.apply(this, arguments); return p || (id && Object.prototype.hasOwnProperty.call(known, id) ? known[id] : p); };
 } catch (e) {}
})();

// 491: то же для пачки шага 4 «Инженерия и наука» (инженер-строитель, прораб, архитектор, геодезист, геолог, археолог…).
(function () {
 'use strict';
 try {
  if (typeof professions16 === 'undefined' || !professions16 || typeof profession16 !== 'function') return;
  var rows = [['civilengineer','Инженер-строитель','engineering','bachelor',1.4,0.5,35,3],['foreman','Прораб','engineering',null,1.35,0.4,30,3],['architect','Архитектор','engineering','bachelor',1.45,0.65,40,3],['electronicseng','Инженер-электроник','engineering','bachelor',1.45,0.55,40,3],['automationeng','Инженер по автоматизации','engineering','bachelor',1.5,0.55,40,3],['petroleumeng','Инженер-нефтяник','engineering','bachelor',1.8,0.6,40,3],['miningeng','Горный инженер','engineering','bachelor',1.6,0.5,40,3],['processeng','Инженер-технолог','engineering','bachelor',1.35,0.5,35,3],['surveyor','Геодезист','engineering','vocational',1.05,0.35,25,3],['chemtech','Химик-технолог','science','bachelor',1.25,0.5,35,3],['biotech','Биотехнолог','science','bachelor',1.35,0.65,40,3],['geologist','Геолог','science','bachelor',1.4,0.55,35,3],['ecologist','Эколог','science','bachelor',1.1,0.55,30,3],['agronomist','Агроном','science','vocational',1,0.35,25,3],['archaeologist','Археолог','science','bachelor',0.95,0.8,35,3]];
  for (var j = 0; j < professions16.length; j++) if (professions16[j] && professions16[j].id === rows[0][0]) return;
  var known = {};
  for (var i = 0; i < rows.length; i++) { var r = rows[i]; known[r[0]] = { id: r[0], title: r[1], field: r[2], required: r[3], salary: r[4], competition: r[5], remote: false, license: false, minSkill: r[6], language: r[7], growth: r[5] > .6 ? 1.8 : 1.4, experience45: 0 }; }
  var base = profession16;
  profession16 = function (id) { var p = base.apply(this, arguments); return p || (id && Object.prototype.hasOwnProperty.call(known, id) ? known[id] : p); };
  // 491 (рецензия): стажировка архитектора кончается регистрацией (путь «+ допуск» 295). Прежняя сборка видит
  // license:false и сделала бы место стажёра самостоятельным без экзамена — как у пачки 346, при lic 'after' нужен допуск.
  if (typeof licOk305 === 'function' && typeof hasLic305 === 'function') {
   var lb = licOk305;
   licOk305 = function (j, T) {
    var ok = lb.apply(this, arguments);
    try {
     if (ok && T && T.lic === 'after' && j && Object.prototype.hasOwnProperty.call(known, j.professionId)) {
      var cc = T.cc || (j.workplace && j.workplace.country) || s.country;
      return hasLic305(j.professionId, cc);
     }
    } catch (e) {}
    return ok;
   };
  }
 } catch (e) {}
})();

// 492: то же для пачки «Профессии: искусство, ИТ, медиа» (веб-разработчик, татуировщик, переводчики, менеджер проектов…).
(function () {
 'use strict';
 try {
  if (typeof professions16 === 'undefined' || !professions16 || typeof profession16 !== 'function') return;
  var rows = [['mlengineer','Инженер машинного обучения','computing','bachelor',2,0.8,true,50,3],['webdev','Веб-разработчик','computing',null,1.4,0.6,true,25,3],['devops','DevOps-инженер','computing',null,1.9,0.6,true,45,3],['cybersec','Специалист по кибербезопасности','computing','bachelor',1.8,0.65,true,45,3],['repairtech','Мастер по ремонту компьютеров и телефонов','computing',null,0.8,0.3,false,15,2],['tattoo','Татуировщик','arts',null,0.95,0.6,false,25,2],['motion','Моушн-дизайнер','arts',null,1.2,0.65,true,30,3],['interiordesigner','Дизайнер интерьера','arts',null,1.15,0.6,true,30,3],['industrialdesigner','Промышленный дизайнер','arts','bachelor',1.3,0.7,true,40,3],['fashiondesigner','Дизайнер одежды','arts','bachelor',1.15,0.85,false,40,3],['filmproducer','Кинопродюсер','arts',null,1.8,0.9,false,55,4],['stagemakeup','Гримёр','arts','vocational',0.85,0.5,false,25,2],['choreographer','Хореограф','arts',null,1.05,0.75,false,45,2],['vocalist','Вокалист','arts',null,0.95,0.85,false,30,3],['presenter','Ведущий теле- и радиопрограмм','media',null,1.4,0.9,false,50,5],['translator','Письменный переводчик','media','bachelor',1,0.55,true,40,5],['interpreter','Устный переводчик','media','bachelor',1.3,0.7,false,45,5],['prmanager','PR-менеджер','media',null,1.3,0.65,true,35,4],['officemanager','Офис-менеджер','business',null,0.85,0.4,false,10,3],['projectmanager','Менеджер проектов','business',null,1.6,0.65,true,40,4],['banker','Сотрудник банка','business',null,1,0.4,false,20,3],['insurance','Страховой агент','business','vocational',0.95,0.35,false,15,3],['taxconsultant','Налоговый консультант','business',null,1.4,0.5,true,40,4],['salesmanager','Менеджер по продажам','business',null,1.15,0.4,true,15,3],['buyer','Байер','business',null,1.25,0.55,false,35,3],['corplawyer','Юрист компании','law','bachelor',1.7,0.7,true,45,5]];
  for (var j = 0; j < professions16.length; j++) if (professions16[j] && professions16[j].id === rows[0][0]) return;
  var known = {};
  for (var i = 0; i < rows.length; i++) { var r = rows[i]; known[r[0]] = { id: r[0], title: r[1], field: r[2], required: r[3], salary: r[4], competition: r[5], remote: r[6], license: false, minSkill: r[7], language: r[8], growth: r[5] > .6 ? 1.8 : 1.4, experience45: 0 }; }
  var base = profession16;
  profession16 = function (id) { var p = base.apply(this, arguments); return p || (id && Object.prototype.hasOwnProperty.call(known, id) ? known[id] : p); };
 } catch (e) {}
})();

// 474: то же для профессии «Профессиональный спортсмен» (контракт после спортшколы).
(function () {
 'use strict';
 try {
  if (typeof professions16 === 'undefined' || !professions16 || typeof profession16 !== 'function') return;
  for (var j = 0; j < professions16.length; j++) if (professions16[j] && professions16[j].id === 'athlete') return;
  var known = { athlete: { id: 'athlete', title: 'Профессиональный спортсмен', field: 'education', required: null, salary: 1, competition: 0.85, remote: false, license: false, minSkill: 0, language: 2, growth: 1.6, experience45: 0 } };
  var base = profession16;
  profession16 = function (id) { var p = base.apply(this, arguments); return p || (id && Object.prototype.hasOwnProperty.call(known, id) ? known[id] : p); };
 } catch (e) {}
})();

// 490: то же для пачки «Право и бизнес» (судья, прокурор, нотариус, финансовый аналитик, аудитор, HR-менеджер, риелтор, дипломат).
(function () {
 'use strict';
 try {
  if (typeof professions16 === 'undefined' || !professions16 || typeof profession16 !== 'function') return;
  var rows = [['judge','Судья','law','bachelor',2.3,0.9,false,60,5],['prosecutor','Прокурор','law','bachelor',1.8,0.85,false,55,5],['notary','Нотариус','law','bachelor',2.4,0.9,false,55,5],['finanalyst','Финансовый аналитик','business','bachelor',1.5,0.65,true,45,3],['auditor','Аудитор','business','bachelor',1.4,0.6,false,45,4],['hrmanager','HR-менеджер','business',null,1.35,0.55,true,35,3],['realtor','Риелтор','business','vocational',1.15,0.4,false,15,3],['diplomat','Дипломат','business','bachelor',1.7,0.9,false,55,5]];
  for (var j = 0; j < professions16.length; j++) if (professions16[j] && professions16[j].id === rows[0][0]) return;
  var known = {};
  for (var i = 0; i < rows.length; i++) { var r = rows[i]; known[r[0]] = { id: r[0], title: r[1], field: r[2], required: r[3], salary: r[4], competition: r[5], remote: r[6], license: false, minSkill: r[7], language: r[8], growth: r[5] > .6 ? 1.8 : 1.4, experience45: 0 }; }
  var base = profession16;
  profession16 = function (id) { var p = base.apply(this, arguments); return p || (id && Object.prototype.hasOwnProperty.call(known, id) ? known[id] : p); };
 } catch (e) {}
})();

// 440: то же для пачки шага 4 «Сервис» (шестнадцать профессий: шеф-повар, официант, бармен, косметолог, флорист…).
(function () {
 'use strict';
 try {
  if (typeof professions16 === 'undefined' || !professions16 || typeof profession16 !== 'function') return;
  var rows = [['chef','Шеф-повар','service',null,1.5,0.65,false,45,3],['fastfood','Сотрудник кафе быстрого питания','service',null,0.6,0.15,false,0,2],['pastrychef','Кондитер','service','vocational',0.9,0.35,false,25,2],['waiter','Официант','service',null,0.65,0.25,false,5,3],['bartender','Бармен','service',null,0.7,0.3,false,10,3],['restmanager','Управляющий рестораном','service',null,1.3,0.55,false,35,4],['travelmanager','Менеджер по туризму','service',null,0.85,0.4,true,25,4],['guide','Гид-экскурсовод','service','vocational',0.8,0.4,false,25,4],['cosmetologist','Косметолог','service','vocational',0.9,0.4,false,25,3],['manicurist','Мастер маникюра','service','vocational',0.7,0.3,false,15,2],['makeupartist','Визажист','service','vocational',0.8,0.45,false,20,2],['stylist','Стилист по одежде','service','vocational',0.9,0.5,false,25,3],['florist','Флорист','service','vocational',0.7,0.3,false,15,2],['eventplanner','Организатор мероприятий','service',null,1,0.5,false,25,4],['callcenter','Оператор колл-центра','service',null,0.65,0.2,true,5,4],['fitness','Фитнес-тренер','service','vocational',0.85,0.4,false,20,3]];
  for (var j = 0; j < professions16.length; j++) if (professions16[j] && professions16[j].id === rows[0][0]) return;
  var known = {};
  for (var i = 0; i < rows.length; i++) { var r = rows[i]; known[r[0]] = { id: r[0], title: r[1], field: r[2], required: r[3], salary: r[4], competition: r[5], remote: r[6], license: false, minSkill: r[7], language: r[8], growth: r[5] > .6 ? 1.8 : 1.4, experience45: 0 }; }
  var base = profession16;
  profession16 = function (id) { var p = base.apply(this, arguments); return p || (id && Object.prototype.hasOwnProperty.call(known, id) ? known[id] : p); };
 } catch (e) {}
})();

// 275.97: лист ожидания 345 в прежней сборке — словами, а не «waitlist» / «undefined».
(function () {
 'use strict';
 try { if (typeof status16 === 'object' && status16 && !status16.waitlist) status16.waitlist = 'Лист ожидания'; } catch (e) {}
})();

// 369: японский путь айдола (367) в прежней сборке (офлайн-кэш, откат до 367). Прежний idol354.js видит s.idol с cc 'jp'
// и вёл бы его по корейским правилам: долг за зал, 22 ч в неделю, корейская группа и доход. Здесь при cc 'jp' месяцы
// этапов ничего не делают, доход, платёж по долгу и часы — 0 (прежняя сборка о японском пути ничего не знает — путь
// просто стоит до возвращения новой сборки). В новой сборке (есть idol367Cfg) блок сразу выходит.
(function () {
 'use strict';
 try {
  if (typeof window === 'undefined' || window.__q369idol || typeof idol367Cfg !== 'undefined' || typeof trainMonth354 !== 'function') return;
  window.__q369idol = 1;
  var jp = function (z) { try { if (!z || typeof z !== 'object') z = typeof s !== 'undefined' && s ? s.idol : null; return !!(z && z.cc === 'jp'); } catch (e) { return false; } };
  var wrap = function (name, zArg, val) {
   var b = window[name];
   if (typeof b !== 'function') return;
   window[name] = function () { if (jp(zArg >= 0 ? arguments[zArg] : null)) return val; return b.apply(this, arguments); };
  };
  wrap('trainMonth354', 0, undefined); wrap('debutMonth354', 0, undefined); wrap('artistMonth354', 0, undefined);
  wrap('inc354', 1, 0); wrap('pay354', 1, 0); wrap('hours354', -1, 0);
  // 369 (проверка): и весь месяц пути — иначе прежний month354 съедает цепочку окон 367 (z.next/z.wait уходят
  // в «ответ по умолчанию», которого прежняя сборка не знает: прослушивание потом стоит и в новой), переводит 'carry'
  // в 'ex' и ставит корейские сцены бывшего трейни.
  wrap('month354', -1, undefined);
 } catch (e) {}
})();

// 448: шоу-путь (США, Великобритания, Канада, Австралия) в прежней сборке (офлайн-кэш, откат до 448). Прежний
// idol354.js видел бы артиста лейбла как корейскую группу (доход по чужой формуле, долг, часы), а этапы шоу — не знает.
// Здесь при cc шоу-стран месяцы этапов и весь месяц пути ничего не делают, доход, платёж и часы — 0. Страны агентств
// (cn, th, id, ph) прежняя сборка ведёт по правилам Кореи — как и новая. В новой сборке (есть idol448Cfg) блок выходит.
(function () {
 'use strict';
 try {
  if (typeof window === 'undefined' || window.__q448idol || typeof idol448Cfg !== 'undefined' || typeof trainMonth354 !== 'function') return;
  window.__q448idol = 1;
  var shows = { us: 1, uk: 1, ca: 1, au: 1 };
  var sh = function (z) { try { if (!z || typeof z !== 'object') z = typeof s !== 'undefined' && s ? s.idol : null; return !!(z && shows[z.cc]); } catch (e) { return false; } };
  var wrap = function (name, zArg, val) {
   var b = window[name];
   if (typeof b !== 'function') return;
   window[name] = function () { if (sh(zArg >= 0 ? arguments[zArg] : null)) return val; return b.apply(this, arguments); };
  };
  wrap('trainMonth354', 0, undefined); wrap('debutMonth354', 0, undefined); wrap('artistMonth354', 0, undefined); wrap('exMonth354', 0, undefined);
  wrap('inc354', 1, 0); wrap('pay354', 1, 0); wrap('hours354', -1, 0); wrap('month354', -1, undefined);
 } catch (e) {}
})();

// 502: «Айдол III» в прежней сборке (офлайн-кэш, откат до 502). Сольный договор после группы (z.solo.k502) прежний
// idol354.js принял бы за группу: доход по её популярности, распад и лишние записи. Переезд трейни-иностранца (стадия
// 'fmove') прежняя сборка не знает. Здесь при таком состоянии месяц артиста ничего не делает, доход, платёж и часы — 0
// (путь просто стоит до возвращения новой сборки). В новой сборке (есть idol502Cfg) блок сразу выходит.
(function () {
 'use strict';
 try {
  if (typeof window === 'undefined' || window.__q502idol || typeof idol502Cfg !== 'undefined' || typeof artistMonth354 !== 'function') return;
  window.__q502idol = 1;
  var mine = function (z) { try { if (!z || typeof z !== 'object') z = typeof s !== 'undefined' && s ? s.idol : null; return !!(z && (z.solo && z.solo.k502 || z.stage === 'fmove')); } catch (e) { return false; } };
  var wrap = function (name, zArg, val) {
   var b = window[name];
   if (typeof b !== 'function') return;
   window[name] = function () { if (mine(zArg >= 0 ? arguments[zArg] : null)) return val; return b.apply(this, arguments); };
  };
  wrap('artistMonth354', 0, undefined); wrap('inc354', 1, 0); wrap('pay354', 1, 0); wrap('hours354', -1, 0);
 } catch (e) {}
})();

// 377: уведомление о выезде «к партнёру» (s.lease27576.to 'partner377') в прежней сборке (офлайн-кэш, откат до 377).
// Прежний dest27576 знает только «к родителям» — на 'partner377' он отдаёт «без жилья», и в месяц выезда герой терял бы
// адрес (loseAddress42). Здесь такое уведомление прежняя сборка не видит (active27576 — null, прогноз и окна как без
// него), а в месяц выезда тихо снимает его: переезда нет, аренда продолжается. В новой сборке (есть destPartner377)
// блок сразу выходит.
(function () {
 'use strict';
 try {
  if (typeof window === 'undefined' || window.__q377lease || typeof destPartner377 !== 'undefined' || typeof leaseMonth27576 !== 'function') return;
  window.__q377lease = 1;
  var mine = function () { try { var n = typeof s !== 'undefined' && s ? s.lease27576 : null; return !!(n && n.to === 'partner377'); } catch (e) { return false; } };
  var bm = window.leaseMonth27576;
  window.leaseMonth27576 = function () {
   if (mine()) { try { if (s.clock && s.clock.ticks >= s.lease27576.at) delete s.lease27576; } catch (e) {} return; }
   return bm.apply(this, arguments);
  };
  if (typeof active27576 === 'function') {
   var ba = window.active27576;
   window.active27576 = function () { if (mine()) return null; return ba.apply(this, arguments); };
  }
 } catch (e) {}
})();

// 378: вложения (s.invest378) в прежней сборке (офлайн-кэш, откат до 378). Прежняя сборка о вложениях не знает: деньги в
// них лежали бы мёртвым грузом, а прогноз не видел бы ни пополнений, ни выводов. Здесь при открытии жизни (обёртка
// loadCharacter) и перед первым месяцем вложения продаются по последней чистой стоимости, которую новая сборка
// записала (s.invest378.val — после налога с прибыли, в деньгах страны val.cc): деньги — на счёт, автопополнение и
// заявки снимаются, запись «Вложения проданы». Повторный откат (после того как в новой сборке снова вложили) продаёт снова:
// отметка z.gone выход не запрещает, новая сборка её снимает. В новой сборке (есть invest378Cfg) блок сразу выходит.
(function () {
 'use strict';
 try {
  if (typeof window === 'undefined' || window.__q378inv || typeof invest378Cfg !== 'undefined') return;
  window.__q378inv = 1;
  var sell = function () {
   try {
    if (typeof s === 'undefined' || !s || s.dead) return 0;
    var z = s.invest378; if (!z || typeof z !== 'object') return 0;
    if (!z.val && !(z.w && z.w.length) && !z.auto && !(z.h && Object.keys(z.h).length)) return 0;
    var val = z.val, v = val && isFinite(val.v) ? +val.v : 0;
    if (v > 0 && val.cc && val.cc !== s.country && typeof fxRate86 === 'function') { var k = +fxRate86(val.cc, s.country); if (isFinite(k) && k > 0) v *= k; }
    z.h = {}; z.w = []; z.auto = null; delete z.val; z.gone = { t: s.clock ? s.clock.ticks : 0, v: v };
    if (v > 0) {
     s.cash = (isFinite(s.cash) ? s.cash : 0) + v;
     if (typeof log === 'function') { try { log('Вложения проданы', 'Вложения проданы по последней цене: ' + (typeof money === 'function' ? money(v) : Math.round(v)) + ' — на счёте.', 'Деньги', true); } catch (e) {} }
    }
    return v;
   } catch (e) { return 0; }
  };
  window.__q378sell = sell;
  if (typeof loadCharacter === 'function') {
   var bl = window.loadCharacter;
   window.loadCharacter = function () { var out = bl.apply(this, arguments); sell(); return out; };
  }
  if (typeof advanceMonth === 'function') {
   var ba = window.advanceMonth;
   window.advanceMonth = function () { sell(); return ba.apply(this, arguments); };
  }
  if (typeof s !== 'undefined' && s) sell();
 } catch (e) {}
})();

// 397.1: брак без развода (s.div3971.sep — супруг, с которым живёте порознь там, где развода нет) в прежней сборке
// (офлайн-кэш, откат до 397.1). Починки 275.79 и 275.83 (repair27579, wedFix27583) при открытии снимают брак у любого
// «Бывшего партнёра» — здесь брак таких супругов на время починки прячется, как делает новая сборка (keepSep3971).
// В новой сборке (есть divorce3971Cfg) блок сразу выходит.
(function () {
 try {
  if (typeof window === 'undefined' || window.__q3971 || typeof divorce3971Cfg !== 'undefined') return;
  window.__q3971 = 1;
  var keep = function (fn) {
   return function () {
    var list = [], z = (typeof s !== 'undefined' && s && s.div3971 && s.div3971.sep) || null, i, p;
    if (z && s.people) for (i = 0; i < s.people.length; i++) { p = s.people[i]; if (p && p.married && z[p.id]) { list.push(p); p.married = false; } }
    try { return fn.apply(this, arguments); } finally { for (i = 0; i < list.length; i++) list[i].married = true; }
   };
  };
  if (typeof wedFix27583 === 'function') wedFix27583 = keep(wedFix27583);
  if (typeof repair27579 === 'function') repair27579 = keep(repair27579);
 } catch (e) {}
})();

// 400: статусы заявок новых сборок в прежней сборке (офлайн-кэш, откат) — словами, а не «withdrawn402» / «lapsed388»:
// предложение работы из другой страны, отозванное работодателем (402), и принятое место, на которое так и не вышли (388).
(function () {
 'use strict';
 try {
  if (typeof status16 !== 'object' || !status16) return;
  if (!status16.withdrawn402) status16.withdrawn402 = 'Предложение отозвано';
  if (!status16.lapsed388) status16.lapsed388 = 'Место не дождалось начала';
 } catch (e) {}
})();

// 415: деньги переезда семьи, отложенные из кошельков родителей (s.fix415.mv), в прежней сборке (офлайн-кэш, откат до
// 415). Прежняя сборка об отложенном не знает: деньги лежали бы мёртвым грузом. Здесь при открытии жизни и перед месяцем
// они возвращаются в кошельки (по курсу страны родителя); умершему — в его кошелёк, если дело о наследстве ещё не открыто,
// иначе первому живому из тех, кто откладывал. В новой сборке (есть cfg415) блок сразу выходит.
(function () {
 try {
  if (typeof window === 'undefined' || window.__q415mv || typeof cfg415 !== 'undefined') return;
  window.__q415mv = 1;
  var give = function () {
   try {
    if (typeof s === 'undefined' || !s || !s.fix415 || !s.fix415.mv) return;
    var z = s.fix415.mv, h = z.h || [], P = s.people || [], cases = (s.estates58 && s.estates58.cases) || [], i, j, e, p, alt, k, v;
    var find = function (id) { for (var n = 0; n < P.length; n++) if (P[n] && P[n].id === id) return P[n]; return null; };
    var opened = function (id) { for (var n = 0; n < cases.length; n++) if (cases[n] && cases[n].person === id) return true; return false; };
    for (i = 0; i < h.length; i++) {
     e = h[i]; v = isFinite(e && e.v) ? +e.v : 0; if (!(v > 0)) continue;
     p = find(e.id);
     if (!p || (p.alive === false && opened(e.id))) {
      alt = null;
      for (j = 0; j < h.length && !alt; j++) { var q = find(h[j].id); if (q && q.alive !== false) alt = q; }
      p = alt;
     }
     if (!p) continue;
     k = typeof fxRate86 === 'function' ? +fxRate86(e.cc, p.country) : 1; if (!isFinite(k) || !(k > 0)) k = 1;
     p.privateCash = (isFinite(p.privateCash) ? +p.privateCash : 0) + v * k;
    }
    delete s.fix415.mv;
   } catch (e2) {}
  };
  if (typeof loadCharacter === 'function') {
   var bl = window.loadCharacter;
   window.loadCharacter = function () { var out = bl.apply(this, arguments); give(); return out; };
  }
  if (typeof advanceMonth === 'function') {
   var ba = window.advanceMonth;
   window.advanceMonth = function () { give(); return ba.apply(this, arguments); };
  }
  if (typeof s !== 'undefined' && s) give();
 } catch (e) {}
})();

// 417: дела расписания, которые новая сборка поставила на паузу на время службы 333 (t.svc417 — прежнее состояние), в
// прежней сборке (офлайн-кэш, откат до 417) сами бы не продолжились. Здесь при открытии жизни и перед месяцем они снова
// идут (как после службы), отметка снимается. В новой сборке (есть cfg417) блок сразу выходит.
(function () {
 'use strict';
 try {
  if (typeof window === 'undefined' || window.__q417 || typeof cfg417 !== 'undefined') return;
  window.__q417 = 1;
  var back = function () {
   try {
    if (typeof s === 'undefined' || !s || !s.clock || !s.clock.tasks) return 0;
    var n = 0, L = s.clock.tasks;
    for (var i = 0; i < L.length; i++) {
     var t = L[i]; if (!t || !t.svc417) continue;
     if (t.state === 'paused') t.state = t.progress > 0 ? 'running' : (t.svc417 === 'running' ? 'running' : 'planned');
     delete t.svc417; n++;
    }
    return n;
   } catch (e) { return 0; }
  };
  window.__q417back = back;
  if (typeof loadCharacter === 'function') {
   var bl = window.loadCharacter;
   window.loadCharacter = function () { var out = bl.apply(this, arguments); back(); return out; };
  }
  if (typeof advanceMonth === 'function') {
   var ba = window.advanceMonth;
   window.advanceMonth = function () { back(); return ba.apply(this, arguments); };
  }
  if (typeof s !== 'undefined' && s) back();
 } catch (e) {}
})();

// 420: перевод родни 410, отложенный человеком на заработках к следующему месяцу (s.ofw410.c[id].hold, в деньгах страны
// c.o), в прежней сборке (офлайн-кэш, откат до 410) никто бы не зачислил. Здесь при открытии жизни и перед месяцем он
// возвращается в кошелёк того, кто откладывал (по курсу), и обнуляется. В новой сборке (есть ofw410Cfg) блок сразу выходит.
(function () {
 try {
  if (typeof window === 'undefined' || window.__q410 || typeof ofw410Cfg !== 'undefined') return;
  window.__q410 = 1;
  var give = function () {
   try {
    if (typeof s === 'undefined' || !s || !s.ofw410 || !s.ofw410.c) return;
    var C = s.ofw410.c, P = s.people || [], id, c, v, p, k, n;
    for (id in C) {
     if (!Object.prototype.hasOwnProperty.call(C, id)) continue;
     c = C[id]; v = c && isFinite(c.hold) ? +c.hold : 0; if (!(v > 0)) continue;
     p = null; for (n = 0; n < P.length; n++) if (P[n] && P[n].id === c.id) { p = P[n]; break; }
     if (p && p.alive !== false) {
      k = typeof fxRate86 === 'function' ? +fxRate86(c.o, p.country) : 1; if (!isFinite(k) || !(k > 0)) k = 1;
      p.privateCash = (isFinite(p.privateCash) ? +p.privateCash : 0) + v * k;
     }
     c.hold = 0;
    }
   } catch (e2) {}
  };
  window.__q410give = give;
  if (typeof loadCharacter === 'function') {
   var bl = window.loadCharacter;
   window.loadCharacter = function () { var out = bl.apply(this, arguments); give(); return out; };
  }
  if (typeof advanceMonth === 'function') {
   var ba = window.advanceMonth;
   window.advanceMonth = function () { give(); return ba.apply(this, arguments); };
  }
  if (typeof s !== 'undefined' && s) give();
 } catch (e) {}
})();

// 455: срочные вклады (s.money455.dep) в прежней сборке (офлайн-кэш, откат до 455). Прежняя сборка о вкладах не знает:
// деньги, положенные на срок, пропали бы со счёта. Здесь при открытии жизни (обёртка loadCharacter) и перед первым
// месяцем вклады закрываются: положенное (без процентов) — на счёт по курсу, запись «Срочный вклад закрыт». В новой
// сборке (есть cfg455) блок сразу выходит.
(function () {
 'use strict';
 try {
  if (typeof window === 'undefined' || window.__q455 || typeof cfg455 !== 'undefined') return;
  window.__q455 = 1;
  var give = function () {
   try {
    if (typeof s === 'undefined' || !s || s.dead) return 0;
    var z = s.money455; if (!z || typeof z !== 'object' || !z.dep || !z.dep.length) return 0;
    var v = 0, i, d, k;
    for (i = 0; i < z.dep.length; i++) {
     d = z.dep[i]; if (!d) continue;
     k = 1; if (d.cc && d.cc !== s.country && typeof fxRate86 === 'function') { k = +fxRate86(d.cc, s.country); if (!isFinite(k) || !(k > 0)) k = 1; }
     if (isFinite(d.amt)) v += +d.amt * k;
    }
    z.dep = [];
    if (v > 0) {
     s.cash = (isFinite(s.cash) ? s.cash : 0) + v;
     if (typeof log === 'function') { try { log('Срочный вклад закрыт', 'Вклад закрыт: ' + (typeof money === 'function' ? money(v) : Math.round(v)) + ' — снова на счёте.', 'Деньги', true); } catch (e) {} }
    }
    return v;
   } catch (e) { return 0; }
  };
  window.__q455give = give;
  if (typeof loadCharacter === 'function') {
   var bl = window.loadCharacter;
   window.loadCharacter = function () { var out = bl.apply(this, arguments); give(); return out; };
  }
  if (typeof advanceMonth === 'function') {
   var ba = window.advanceMonth;
   window.advanceMonth = function () { give(); return ba.apply(this, arguments); };
  }
  if (typeof s !== 'undefined' && s) give();
 } catch (e) {}
})();

// 456: залог за место (s.path16.study.dep456, a.dep456 'credit'), который новая сборка засчитала бы в первую плату, в
// прежней сборке (офлайн-кэш, откат до 456) не зачёлся бы. Здесь при открытии жизни и перед месяцем он возвращается тем,
// кто платил (герою или взрослым по долям, по курсу). В новой сборке (есть cfg456) блок сразу выходит.
(function () {
 try {
  if (typeof window === 'undefined' || window.__q456 || typeof cfg456 !== 'undefined') return;
  window.__q456 = 1;
  var give = function () {
   try {
    if (typeof s === 'undefined' || !s || !s.path16) return;
    var t = s.path16.study, d = t && t.dep456, P = s.people || [], i, j, k, v, L, x, p;
    if (!d || d.done) return;
    v = isFinite(d.v) ? +d.v : 0; d.done = true;
    var apps = s.path16.applications || [];
    for (i = 0; i < apps.length; i++) if (apps[i] && apps[i].dep456 && apps[i].id === (d.app || t.application)) apps[i].dep456.st = 'used';
    if (!(v > 0)) return;
    L = d.by === 'parents' && d.pay && d.pay.length ? d.pay : [{ id: 'player', f: 1 }];
    for (i = 0; i < L.length; i++) {
     x = L[i]; p = null;
     if (x.id !== 'player') for (j = 0; j < P.length; j++) if (P[j] && P[j].id === x.id && P[j].alive !== false) p = P[j];
     var part = v * (isFinite(x.f) ? +x.f : 1);
     k = typeof fxRate86 === 'function' ? +fxRate86(d.cc, p ? (p.country || s.country) : s.country) : 1; if (!isFinite(k) || !(k > 0)) k = 1;
     if (p) p.privateCash = (isFinite(p.privateCash) ? +p.privateCash : 0) + part * k; else s.cash += part * k;
    }
   } catch (e2) {}
  };
  if (typeof loadCharacter === 'function') {
   var bl = window.loadCharacter;
   window.loadCharacter = function () { var out = bl.apply(this, arguments); give(); return out; };
  }
  if (typeof advanceMonth === 'function') {
   var ba = window.advanceMonth;
   window.advanceMonth = function () { give(); return ba.apply(this, arguments); };
  }
  if (typeof s !== 'undefined' && s) give();
 } catch (e) {}
})();

// 477: курс вождения 477 (t.p477) у героя 16–17 лет в прежней сборке (офлайн-кэш, откат до 477): прежний finishTask
// vehicles56 при возрасте до 18 пишет «Обучение вождению прервано» — деньги семьи пропали бы. Здесь на время его вызова
// возраст не ниже 18: курс заканчивается допуском, как у взрослого. В новой сборке (есть cfg477) блок сразу выходит.
(function () {
 try {
  if (typeof window === 'undefined' || window.__q477 || typeof cfg477 !== 'undefined' || typeof finishTask !== 'function') return;
  window.__q477 = 1;
  var bf = window.finishTask;
  window.finishTask = function (t) {
   if (!t || t.kind !== 'driving56' || t.p477 == null || typeof s === 'undefined' || !s || !(s.age < 18)) return bf.apply(this, arguments);
   var a = s.age; s.age = 18;
   try { return bf.apply(this, arguments); } finally { s.age = a; }
  };
 } catch (e) {}
})();

// 479: работа партнёра после переезда 438 (P.job27578 с full438) в прежней сборке (офлайн-кэш, откат до 438): прежний
// jobBack27578 видит работу «не по профессии» как найденную самим и стирает запись — профессия не возвращается; в
// стадии ожидания возвращает работу по сроку at, раньше допуска 438. Здесь на время месяца такие записи спрятаны, а в
// месяц full438 работа по профессии возвращается сама (как stage438 'full'). В новой сборке (есть cfg438) блок выходит.
(function () {
 try {
  if (typeof window === 'undefined' || window.__q479 || typeof cfg438 !== 'undefined' || typeof advanceMonth !== 'function') return;
  window.__q479 = 1;
  var ba = window.advanceMonth;
  window.advanceMonth = function () {
   var keep = [], i, k, P, j, sl, T;
   try {
    if (typeof s !== 'undefined' && s && s.people && s.clock) {
     T = (+s.clock.ticks || 0) + 1;
     for (i = 0; i < s.people.length; i++) {
      P = s.people[i]; j = P && P.job27578;
      if (!j || j.full438 == null) continue;
      sl = j.slots && j.slots.length ? j.slots : (P.agency55 ? ['agency55'] : []);
      var cur = (P.bio27 && P.bio27.job) || (P.agency55 && P.agency55.job);
      if (P.alive === false || cur && !cur.side438) { delete P.job27578; continue; }
      if (T >= j.full438) {
       for (k = 0; k < sl.length; k++) if (P[sl[k]]) P[sl[k]].job = JSON.parse(JSON.stringify(j.job || null));
       if (j.job && j.job.title) P.occupation = j.job.title;
       delete P.job27578; continue;
      }
      keep.push([P, j]); delete P.job27578;
     }
    }
   } catch (e) {}
   try { return ba.apply(this, arguments); } finally { for (i = 0; i < keep.length; i++) keep[i][0].job27578 = keep[i][1]; }
  };
 } catch (e) {}
})();

// 513: дела «серого заработка» (s.justice91.cases94: ключ grey512_<вид>, статус g513 на время следствия и суда) в
// прежней сборке (офлайн-кэш, откат до 513): прежние courtList94 и courtMenu94 читают justiceActs91[q.key].name — без
// строки «Расследования и суд» падали бы. Здесь имена дел и статус «Следствие»; само дело в прежней сборке стоит (суда
// нет), в новой — продолжится. В новой сборке (есть cfg513) блок сразу выходит.
(function () {
 try {
  if (typeof window === 'undefined' || window.__q513 || typeof cfg513 !== 'undefined' || typeof justiceActs91 === 'undefined') return;
  window.__q513 = 1;
  var N = { env: 'Работа без договора', resale: 'Перепродажа', papers: 'Бумаги', cash: 'Чужие деньги', steal: 'С работы', bribe: 'Конверт' }, k;
  for (k in N) if (Object.prototype.hasOwnProperty.call(N, k) && !justiceActs91['grey512_' + k]) justiceActs91['grey512_' + k] = { name: N[k], criminal: true, fine: 0 };
  if (typeof courtStatuses94 !== 'undefined' && courtStatuses94 && !courtStatuses94.g513) courtStatuses94.g513 = 'Следствие';
 } catch (e) {}
})();

// 505: откат — программы колледжей 505 (id cc-c505-…, profession68-cc-c505-…) в прежней сборке находятся как такая же
// программа ступени «профессиональное» того же направления той же страны (подготовка к профессии — та же профессия,
// иначе — любая этой ступени): учёба, заявки и дипломы не теряются. Страна и город — колледжа 505 (номер в id — место
// города в cities[cc]): иначе прежняя сборка считала, что учёба не в вашем городе, и ставила её на паузу (275.97 через год
// отчисляет). Своей программы ступени в стране нет (Филиппины, ОАЭ) — программа другой страны с её сроком, платой и
// языком, пересчитанными на страну колледжа. Заведение — то же, что в новой сборке (cc-c505-N): uni16 отдаёт за него
// заведение страны в том же городе с простым названием «Колледж». Плата — по правилам колледжа, которые помнит заявка
// (a.c505.fee: в России, Германии, на Филиппинах — бесплатно). В новой сборке (есть cfg505) блок выходит.
(function () {
 try {
  if (typeof window === 'undefined' || window.__q505 || typeof cfg505 !== 'undefined' || typeof window.prog16 !== 'function' || typeof programs16 === 'undefined') return;
  window.__q505 = 1;
  var bp = window.prog16, re = /^(?:profession68-)?([a-z]{2})-c505-(\d+)(?:-([a-z]+)-vocational|-([A-Za-z0-9]+))?/, reLang = /-vocational-([a-z]{2,3})$/, reUni = /^([a-z]{2})-c505-(\d+)$/;
  var cityOf = function (cc, n) { return typeof cities !== 'undefined' && cities[cc] && cities[cc][n - 1] || null; };
  var copy = function (q, id, cc, n) {
   var o = {}, k, city = cityOf(cc, n), lm = reLang.exec(id), cfg = typeof country16 !== 'undefined' && country16[cc];
   for (k in q) o[k] = q[k];
   o.id = id; o.q505 = 1; o.university = cc + '-c505-' + n;
   if (city) o.city = city;
   if (q.country !== cc) {
    o.country = cc;
    if (cfg && cfg[6]) o.months = cfg[6];
    if (lm) o.language = lm[1]; else if (cfg && cfg[0]) o.language = cfg[0];
    try { var t0 = countries[q.country].tuition, t1 = countries[cc].tuition; if (t0 > 0 && t1 > 0 && isFinite(q.fee)) o.fee = Math.round(q.fee * t1 / t0); } catch (e) {}
   }
   return o;
  };
  window.prog16 = function (id) {
   var p = bp.apply(this, arguments); if (p || typeof id !== 'string') return p;
   var m = re.exec(id); if (!m) return p;
   var cc = m[1], n = +m[2], field = m[3], role = m[4], i, q, pass;
   if (!field && role && typeof profession16 === 'function') { var r = profession16(role); field = r && r.field; }
   for (pass = 0; pass < 4; pass++) for (i = 0; i < programs16.length; i++) {
    q = programs16[i];
    if (q.level !== 'vocational') continue;
    if (pass === 0) { if (!role || q.occupation68 !== role || q.country !== cc) continue; }
    else if (q.occupation68) continue;
    if (pass === 1 && (q.country !== cc || q.field !== field)) continue;
    if (pass === 2 && q.country !== cc) continue;
    if (pass === 3 && field && q.field !== field) continue;
    return copy(q, id, cc, n);
   }
   return p;
  };
  if (typeof window.uni16 === 'function') {
   var bu = window.uni16;
   window.uni16 = function (p) {
    var u = bu.apply(this, arguments); if (u || !p || typeof p.university !== 'string') return u;
    var m = reUni.exec(p.university); if (!m || typeof universities16 === 'undefined') return u;
    var cc = m[1], n = +m[2], city = cityOf(cc, n), i, b = null, c = null, o = {}, k;
    for (i = 0; i < universities16.length; i++) { var x = universities16[i]; if (!x || x.country !== cc || x.retired2791) continue; if (!c) c = x; if (x.city === city) { b = x; break; } }
    b = b || c; if (!b) return u;
    for (k in b) o[k] = b[k];
    o.id = p.university; o.name = 'Колледж'; o.kind = 'college'; o.levels2791 = ['vocational']; o.q505 = 1; if (city) o.city = city;
    return o;
   };
  }
  if (typeof window.tuition16 === 'function') {
   var bt = window.tuition16;
   window.tuition16 = function (p, a) {
    var v = bt.apply(this, arguments);
    try { if (p && p.level === 'vocational' && a && a.c505 && typeof a.c505.fee === 'number' && isFinite(a.c505.fee) && isFinite(v)) return v * a.c505.fee; } catch (e) {}
    return v;
   };
  }
 } catch (e) {}
})();

// 534: цель «Помочь · Имя» (вид help534 целей 296) в прежней сборке (офлайн-кэш, откат до 534) — без своих текстов:
// имя пустое, в окне «Цели» строка без подписи, в срок — запись «Цель не сбылась · » без слов. Здесь — её тексты, чтобы
// цель читалась («Помочь близким») и уходила с понятной записью. Отданные деньги уже у человека — возвращать нечего.
// Цель «На пенсию» (вид save 314) прежняя сборка ведёт как запас 314 — ничего не нужно. В новой сборке (есть cfg534)
// блок сразу выходит.
(function () {
 try {
  if (typeof window === 'undefined' || window.__q534 || typeof cfg534 !== 'undefined') return;
  if (typeof goalTexts296 !== 'object' || !goalTexts296 || goalTexts296.help534) return;
  window.__q534 = 1;
  goalTexts296.help534 = {
   name: 'Помочь близким', about: 'о том, чтобы помочь близким', goal: 'Отдать деньги близкому', step: '',
   done: ['Вы помогли, как обещали себе.'],
   fail: ['Отдать задуманное так и не вышло. Немного горько: хотелось помочь по-настоящему.'],
   gone: ['Помочь так, как задумывали, уже не выйдет. Цель пришлось оставить.']
  };
 } catch (e) {}
})();
