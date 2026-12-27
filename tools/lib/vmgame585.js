// 585: вся игра в node (vm) без браузера — скрипты index.html по порядку и пустышка вместо страницы. Для проверок денег
// и состояния s; разметку, стили и клики этим не проверить. Зерно, часы и crypto закреплены: два прогона одного кода
// дают одинаковое s.
//   const g = load({ 'house-catalog41.js': текст }); g.born('za', 585); g.run('s.cash')
//   g.errors — скрипты, упавшие при загрузке; g.logged — всё, что игра написала в console.error; g.warned — в console.warn.
//   const c = split(прежний каталог, новый) — общие, новые и пропавшие страны (только данные, без игры).
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const ROOT = path.resolve(__dirname, '../..');
function rng(seed) { let a = seed >>> 0; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function element() {
  const st = { options: [], files: [], elements: [], children: [], childNodes: [], innerHTML: '', textContent: '', value: '', open: false, style: {}, dataset: {} };
  const classList = { add() {}, remove() {}, toggle() {}, contains: () => false };
  const none = ['parentElement', 'parentNode', 'firstChild', 'firstElementChild', 'nextSibling', 'lastElementChild'];
  return new Proxy(function () {}, {
    get(_, k) {
      if (k in st) return st[k];
      if (k === 'classList') return classList;
      if (k === Symbol.toPrimitive) return () => '';
      if (typeof k === 'symbol') return undefined;
      if (k === 'querySelectorAll' || k === 'getElementsByTagName') return () => [];
      if (k === 'querySelector' || k === 'closest') return () => element();
      if (k === 'getAttribute') return () => null;
      if (k === 'hasAttribute' || k === 'contains' || k === 'matches') return () => false;
      if (k === 'getBoundingClientRect') return () => ({ top: 0, left: 0, width: 0, height: 0, bottom: 0, right: 0 });
      if (none.includes(k)) return null;
      if (k === 'length') return 0;
      if (k === 'showModal' || k === 'show') return () => { st.open = true; };
      if (k === 'close') return () => { st.open = false; };
      return st[k] = () => element();
    },
    set(_, k, v) { st[k] = v; return true; },
  });
}
// Каталог домов и страновые таблицы без игры.
function data(catalog) {
  const ctx = { console, Math, JSON, Object, Array }; ctx.window = ctx; vm.createContext(ctx);
  const read = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
  const run = (t, f) => vm.runInContext(t.replace(/^(const|let) (\w+)\s*=/mg, 'var $2='), ctx, { filename: f });
  for (const f of ['countries-registry.js', 'expansion95.js', 'economy97.js']) run(read(f), f);
  const g = read('game.js');
  run(g.slice(g.indexOf('const countries={'), g.indexOf('const traits=')), 'game.js');
  run(catalog, 'house-catalog41.js');
  const get = code => vm.runInContext(code, ctx);
  return { cat: get('houseCatalog41'), eco: get('economy97'), C: get('countries'), E: get('expansion95'), art: get('typeof homeArt95==="undefined"?[]:homeArt95'), known: get('countryRegistry356.known') };
}
// Прежний каталог против нового. Стран, заведённых позже, в прежнем нет: их строки дописаны в old из нового, чтобы игра
// с прежним каталогом не обрывалась на них. Сравнивать каталоги можно только по common; gone — страны, которые пропали.
function split(before, now) {
  const by = text => { const o = {}; for (const r of data(text).cat) (o[r.country] ??= []).push(r); return o; };
  const a = by(before), b = by(now), prices = l => JSON.stringify(l.map(r => [r.id, r.purchase, r.rent, r.roomRent]));
  const common = Object.keys(a).filter(cc => b[cc]).sort(), fresh = Object.keys(b).filter(cc => !a[cc]).sort(), gone = Object.keys(a).filter(cc => !b[cc]).sort();
  const old = before + (fresh.length ? '\n;houseCatalog41.push(...' + JSON.stringify(fresh.flatMap(cc => b[cc])) + ');\n' : '');
  return { common, fresh, gone, old, changed: common.filter(cc => prices(a[cc]) !== prices(b[cc])) };
}
function load(over = {}) {
  const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  const files = [...html.matchAll(/<script[^>]*src="([^"?]+)[^"]*"/g)].map(m => m[1]);
  // Опечатка в имени или пустой текст иначе молча дали бы обычную игру — и сравнение её с самой собой.
  for (const [f, text] of Object.entries(over)) {
    if (!files.includes(f)) throw new Error('vmgame585: подменяемого файла «' + f + '» нет среди скриптов index.html');
    if (typeof text !== 'string' || !text.trim()) throw new Error('vmgame585: пустой текст для «' + f + '»');
  }
  const byId = new Map(), get = id => { if (!byId.has(id)) byId.set(id, element()); return byId.get(id); };
  const listen = { addEventListener() {}, removeEventListener() {}, dispatchEvent() {} };
  const document = { ...listen, body: element(), head: element(), documentElement: element(), readyState: 'complete', hidden: false, visibilityState: 'visible', activeElement: null, title: '', cookie: '',
    querySelector: q => get(String(q).replace(/^#/, '')), getElementById: get, querySelectorAll: () => [], getElementsByTagName: () => [], getElementsByClassName: () => [],
    createElement: element, createElementNS: element, createTextNode: element, createDocumentFragment: element };
  const store = new Map();
  const localStorage = { getItem: k => store.has(k) ? store.get(k) : null, setItem: (k, v) => store.set(k, String(v)), removeItem: k => store.delete(k), clear: () => store.clear(), key: i => [...store.keys()][i] ?? null, get length() { return store.size; } };
  const observer = class { observe() {} disconnect() {} takeRecords() { return []; } };
  const zero = () => 0, noop = () => {};
  const logged = [], warned = [], text = a => a.map(x => String(x && x.stack || x).split('\n').slice(0, 3).join(' ')).join(' ');
  const ctx = { ...listen, document, localStorage, sessionStorage: localStorage,
    console: { ...console, error: (...a) => { logged.push(text(a)); }, warn: (...a) => { warned.push(text(a)); } },
    navigator: { userAgent: 'node', language: 'ru', webdriver: false, onLine: true },
    location: { href: 'http://game.local/', search: '', hash: '', protocol: 'http:', hostname: 'game.local', pathname: '/' },
    history: { pushState: noop, replaceState: noop },
    setTimeout: zero, setInterval: zero, clearTimeout: noop, clearInterval: noop, requestAnimationFrame: zero, cancelAnimationFrame: noop, requestIdleCallback: zero, queueMicrotask,
    matchMedia: () => ({ matches: false, addEventListener: noop, addListener: noop }), getComputedStyle: () => ({ getPropertyValue: () => '' }),
    MutationObserver: observer, ResizeObserver: observer, IntersectionObserver: observer,
    Image: function () { return element(); }, Event: class { constructor(t) { this.type = t; } }, CustomEvent: class { constructor(t) { this.type = t; } },
    HTMLElement: class {}, Element: class {}, Node: class {}, Blob, URL, URLSearchParams, TextEncoder, TextDecoder, structuredClone,
    crypto: { getRandomValues: a => { a.fill(7); return a; }, randomUUID: () => '00000000-0000-4000-8000-000000000000' }, performance: { now: zero },
    scrollTo: noop, alert: noop, confirm: () => true, innerWidth: 1280, innerHeight: 900, devicePixelRatio: 1, fetch: () => Promise.reject(new Error('без сети')) };
  ctx.window = ctx.self = ctx.globalThis = ctx;
  ctx.__countries357All = true;
  vm.createContext(ctx);
  const run = (code, file) => vm.runInContext(code, ctx, file ? { filename: file } : undefined);
  const seed = n => { ctx.__rng585 = rng(n); run('Math.random=__rng585'); };
  run('{const D=Date,T=Date.UTC(2026,0,1);Date=class extends D{constructor(...a){super(...(a.length?a:[T]))}static now(){return T}}}');
  seed(585);
  const errors = [];
  for (const f of files) {
    try { run(over[f] ?? fs.readFileSync(path.join(ROOT, f), 'utf8'), f); } catch (e) { errors.push(f + ': ' + e.message); }
  }
  // Новая жизнь: женщина 18 лет, средний достаток; окна закрыты, часы стоят.
  const born = (cc, n = 585, background = 'mid') => {
    seed(n);
    ctx.__born585 = { country: cc, startAge: '18', gender: 'f', orientation: 'hetero', background, name: '' };
    run(`(()=>{localStorage.clear();s=null;intro();for(const [i,v] of Object.entries(__born585))document.getElementById(i).value=v;start();
      if(typeof startupNotice180==='function'&&startupNotice180())finishStartup180(false);
      if(typeof tutorialActive180==='function'&&tutorialActive180())endTutorial180('skipped');
      if($('#modal').open)closeModal();s.pending=[];s.clock.running=false})()`);
  };
  return { run, born, errors, logged, warned, store };
}
module.exports = { load, data, split };
