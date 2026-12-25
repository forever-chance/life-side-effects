// Проверки сборки 526 «События каталога IV: люди и отношения» (events526.js — набор движка 525).
//   node tools/verify526_events.js            — с индексом цен 294
//   INF=off node tools/verify526_events.js    — без индекса
//   BASE=1 — index.html без events526*.js: проверки нового поведения падают.
//   DOCS=1 — без браузера: копия текстов для владелицы docs/plans/events/texts-526.md.
// Общий стенд — tools/verify525_events.js (run). Под navigator.webdriver события включает window.__ev526On.
const V = require('./verify525_events.js');
// Человек окна для каждого события — заготовка в странице (только для проверки).
const FRIEND = "const p=__person('Друг',70,s.age,'m');";
const O526 = {
  num: '526', self: 'verify526_events.js', data: 'events526-data.js', js: 'events526.js', T: 'T526', cfg: 'cfg526', cache: 388,
  flags: ['ev526', 'view383'], mdTitle: 'События каталога IV: люди и отношения с 526',
  strip: /<script src="events526(-data)?\.js[^"]*"><\/script>/g,
  ids: ['E0145', 'E0146', 'E0147', 'E0148', 'E0149', 'E0150', 'E0151', 'E0152', 'E0153', 'E0154', 'E0155'],
  setups: {
    E0145: "()=>{" + FRIEND + "const z=socialFix270();z.weddings.push({id:'w526-'+p.id,host:p.id,partner:'x',planned:s.clock.ticks,due:s.clock.ticks+3,status:'planned'});}",
    E0146: "()=>{" + FRIEND + "}",
    E0147: "()=>{const p=__person('Мать',60,62,'f');p.health=30;}",
    E0148: "()=>{}",
    E0149: "()=>{const p=__person('Бывший партнер',40,s.age,'m');s.birthMonth=cal278(s.clock.ticks).month;}",
    E0150: "()=>{" + FRIEND + "}",
    E0151: "()=>{" + FRIEND + "cfg526.who.views=0;}",
    E0152: "()=>{const p=__person('Знакомый',40,s.age,'m');p.since27527=s.clock.ticks-200;p.contexts48={};}",
    E0153: "()=>{const p=__person('Знакомый',50,s.age,'f');p.contexts48={['work:'+s.job.company18.id]:cfg485.colleague};}",
    E0154: "()=>{" + FRIEND + "}",
    E0155: "()=>{" + FRIEND + "const P=__person('Знакомый',30,s.age,'f');p.agency55=p.agency55||{};p.agency55.partner=P.id;}"
  },
  nos: {
    E0145: "()=>{" + FRIEND + "}",
    E0147: "()=>{const p=__person('Мать',60,62,'f');p.health=90;}",
    E0149: "()=>{const p=__person('Бывший партнер',40,s.age,'m');s.birthMonth=(cal278(s.clock.ticks).month+3)%12;}",
    E0151: "()=>{" + FRIEND + "cfg526.who.views=2;}",
    E0155: "()=>{" + FRIEND + "}",
    E0153: '()=>{s.job=null;}'
  },
  all: "()=>{" + FRIEND + "const m=__person('Мать',60,62,'f');m.health=30;const k=__person('Знакомый',50,s.age,'f');k.contexts48={['work:'+s.job.company18.id]:cfg485.colleague};cfg526.who.views=.3;}",
  rate: [3, 60]
};
if (process.env.DOCS === '1') { V.docs(O526); process.exit(0); }
V.run(O526).then(f => process.exit(f ? 1 : 0));
