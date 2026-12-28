'use strict';
// Загрузка игры в Node без браузера: настоящие скрипты index.html в одном vm-контексте, DOM заменён заглушками.
// Репозиторий только читается.
const fs = require('fs'), path = require('path'), vm = require('vm');

function mulberry32(a) {
  return function () {
    a |= 0; a = a + 0x6D2B79F5 | 0;
    let t = Math.imul(a ^ a >>> 15, 1 | a);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}
const hash = str => { let h = 2166136261; for (const c of str) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; };

function stub() {
  const f = function () { return P; };
  const P = new Proxy(f, {
    get(t, k) { if (k === Symbol.toPrimitive) return () => ''; if (k === 'then') return undefined; if (k === 'length') return 0; return P; },
    set() { return true; }, apply() { return P; }, construct() { return P; }, has() { return true; }
  });
  return P;
}

function loadGame(root, { openPending = true } = {}) {
  const form = {};
  const asked = new Set();
  const rng = { f: mulberry32(1) };
  const M = Object.create(null);
  for (const k of Object.getOwnPropertyNames(Math)) M[k] = Math[k];
  M.random = () => rng.f();
  let loading = true;
  const el = id => {
    if (loading || id === 'app' || id === 'modal') return stub();
    asked.add(id);
    return id in form ? { value: form[id], checked: false, dataset: {}, classList: { add() {}, remove() {}, contains: () => false, toggle() {} } } : null;
  };
  const doc = new Proxy({
    getElementById: el,
    querySelector: q => /^#[\w-]+$/.test(q) ? el(q.slice(1)) : null,
    querySelectorAll: () => [],
    createElement: () => stub(), addEventListener() {}, removeEventListener() {}
  }, { get(t, k) { return k in t ? t[k] : stub(); }, set() { return true; } });

  const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  const files = [...html.matchAll(/<script src="([^"?]+)/g)].map(m => m[1]);
  const ls = new Map();
  const lsObj = { getItem: k => ls.has(k) ? ls.get(k) : null, setItem: (k, v) => ls.set(k, String(v)), removeItem: k => ls.delete(k), key: i => [...ls.keys()][i] ?? null, get length() { return ls.size; }, clear: () => ls.clear() };
  const quiet = { log() {}, warn() {}, error() {}, info() {}, debug() {} };
  const errors = [];
  // Часы внутри игры фиксированы: прогон повторяется по зерну (портреты берут Date.now()).
  let tick = Date.UTC(2026, 11, 28);
  class D extends Date { constructor(...a) { if (a.length) super(...a); else super(tick); } static now() { return tick++; } }
  const g = {
    console: Object.assign({}, quiet, { error: e => errors.push(String(e && e.stack || e).slice(0, 300)) }),
    setTimeout: () => 0, clearTimeout() {}, setInterval: () => 0, clearInterval() {}, requestAnimationFrame: () => 0, queueMicrotask() {},
    Math: M, Date: D, JSON, Intl, TextEncoder, TextDecoder, structuredClone, document: doc,
    navigator: { userAgent: 'node', language: 'ru', storage: {} },
    location: { href: 'http://x/', search: '', hash: '', reload() {} }, localStorage: lsObj, sessionStorage: lsObj,
    addEventListener() {}, removeEventListener() {},
    matchMedia: () => ({ matches: false, addEventListener() {}, addListener() {} }), getComputedStyle: () => stub(),
    innerWidth: 1200, innerHeight: 800, Image: function () {}, fetch: () => Promise.reject(new Error('offline')),
    performance: { now: () => 0 }, alert() {}, confirm: () => false, prompt: () => null, CSS: { escape: x => x },
    Event: function () {}, CustomEvent: function () {},
    MutationObserver: function () { this.observe = () => {}; this.disconnect = () => {}; },
    ResizeObserver: function () { this.observe = () => {}; this.disconnect = () => {}; },
    HTMLElement: function () {}, Element: function () {}, Node: function () {},
    history: { pushState() {}, replaceState() {} }, screen: { width: 1200, height: 800 },
    atob: x => Buffer.from(x, 'base64').toString('binary'), btoa: x => Buffer.from(x, 'binary').toString('base64'),
    crypto: { getRandomValues: a => { for (let i = 0; i < a.length; i++) a[i] = Math.floor(rng.f() * 4294967296); return a; }, randomUUID: () => 'u' + Math.floor(rng.f() * 1e15).toString(36) }
  };
  g.window = g; g.self = g; g.globalThis = g;
  const ctx = vm.createContext(g);
  const loadErrors = [];
  const opened = [];
  for (const f of files) {
    let text;
    try { text = fs.readFileSync(path.join(root, f), 'utf8'); } catch (e) { loadErrors.push([f, 'нет файла']); continue; }
    if (openPending && f === 'countries-registry.js') {
      // Только в памяти: неготовые страны участвуют в симуляции так, как будто открыты.
      for (const m of text.matchAll(/^\s*(\w\w):\{[^}]*ready:false/gm)) opened.push(m[1]);
      text = text.replace(/,ready:false/g, '');
    }
    try { vm.runInContext(text, ctx, { filename: f, timeout: 30000 }); } catch (e) { loadErrors.push([f, String(e.message).slice(0, 160)]); }
  }
  loading = false;
  const ev = x => vm.runInContext(x, ctx);
  ev('save=function(){};render=function(){};');
  return {
    ev, form, asked, errors, loadErrors, opened, ls,
    seed(key) { rng.f = mulberry32(hash(key)); tick = Date.UTC(2026, 11, 28) + hash(key) % 1000000000; },
    // Новая жизнь через настоящий start() игры.
    newLife(cc, over = {}) {
      ls.clear();
      Object.assign(form, { startAge: '0', name: '', country: cc, background: 'random', gender: 'random', orientation: 'random', familyOrigin17: 'random', familyHousehold131: 'random' }, over);
      ev('s=null');
      ev('start()');
      ev("if(typeof enrichLife==='function')enrichLife()");
      return ev('s');
    }
  };
}
module.exports = { loadGame, mulberry32 };
