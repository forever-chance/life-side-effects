// Игра без браузера: все скрипты index.html по порядку в node:vm с заглушкой DOM — для проверок денег и времени.
//   const { chromium } = require('./lib/vm578');   — тот же набор вызовов, что тест берёт у Playwright (newContext,
//   addInitScript, route, newPage, evaluate, waitForFunction, on('pageerror')); картинки, вёрстка и клики не проверяются.
// Хранилище (localStorage) — настоящее в памяти: ctx.storage можно передать другой странице (сохранение и загрузка).
// Каждая страница — свой контекст: свои встроенные объекты, своё состояние. Скрипты компилируются один раз.
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const ROOT = path.resolve(__dirname, '..', '..');
const compiled = new Map();
function script(file) {
  if (!compiled.has(file)) compiled.set(file, new vm.Script(fs.readFileSync(path.join(ROOT, file), 'utf8'), { filename: file }));
  return compiled.get(file);
}
// Заглушка DOM пишется внутри контекста, чтобы массивы и функции были «своими» для игры.
const DOM = `(function(G){
 const ids=new Map();
 function classes(){const S=new Set();return {add(...a){a.forEach(x=>S.add(x))},remove(...a){a.forEach(x=>S.delete(x))},toggle(x,f){const on=f===undefined?!S.has(x):!!f;on?S.add(x):S.delete(x);return on},contains:x=>S.has(x),replace(){},get length(){return S.size},[Symbol.iterator]:()=>S[Symbol.iterator]()};}
 class Node2{}
 class Element2 extends Node2{
  constructor(tag){super();this.tagName=String(tag||'div').toUpperCase();this.nodeName=this.tagName;this.nodeType=1;this.children=[];this.childNodes=this.children;this.dataset={};this.attrs={};this.classList=classes();
   this.style=new Proxy({},{get:(o,k)=>k in o?o[k]:k==='setProperty'?(a,b)=>{o[a]=b}:k==='removeProperty'?a=>{delete o[a]}:k==='getPropertyValue'?a=>o[a]||'':'',set:(o,k,v)=>{o[k]=v;return true}});
   this.value='';this.checked=false;this.hidden=false;this.disabled=false;this.open=false;this.textContent='';this._html='';this.scrollTop=0;this.scrollHeight=0;this.clientHeight=0;this.clientWidth=1280;this.offsetWidth=0;this.offsetHeight=0;this.offsetParent=null;this.parentNode=null;this.parentElement=null;this.className='';this.id='';this.options=[];this.files=[];this.selectedIndex=0;this.isConnected=true;}
  // Разметка не разбирается: из неё берутся только поля формы (id и начальное значение) и элементы с id.
  get innerHTML(){return this._html}
  set innerHTML(v){this._html=String(v);const T=this._html;
   for(const m of T.matchAll(/<(input|textarea|select)\\b([^>]*)>/g)){const id=/\\bid="?([\\w-]+)/.exec(m[2]);if(!id)continue;const e=new Element2(m[1]);e.id=id[1];ids.set(e.id,e);
    if(m[1]==='select'){const body=T.slice(m.index,T.indexOf('</select>',m.index)),o=/<option[^>]*value="([^"]*)"[^>]*selected/.exec(body)||/<option[^>]*value="([^"]*)"/.exec(body);e.value=o?o[1]:'';}
    else{e.value=(/\\bvalue="([^"]*)"/.exec(m[2])||[,''])[1];e.checked=/\\bchecked/.test(m[2]);}}}
  get innerText(){return this.textContent} set innerText(v){this.textContent=v}
  get firstChild(){return this.children[0]||null} get lastChild(){return this.children.at(-1)||null} get firstElementChild(){return this.children[0]||null} get lastElementChild(){return this.children.at(-1)||null} get childElementCount(){return this.children.length}
  get nextSibling(){return null} get previousSibling(){return null} get nextElementSibling(){return null} get previousElementSibling(){return null} get outerHTML(){return ''} get ownerDocument(){return document}
  append(...a){for(const x of a)if(x&&typeof x==='object'){x.parentNode=x.parentElement=this;this.children.push(x);if(x.id)ids.set(x.id,x);}} appendChild(x){this.append(x);return x} prepend(...a){this.append(...a)} before(...a){} after(...a){} replaceWith(){} replaceChildren(...a){this.children.length=0;this.append(...a)} insertBefore(x){this.append(x);return x} insertAdjacentHTML(){} insertAdjacentElement(p,x){return x} removeChild(x){return x}
  remove(){if(this.id&&ids.get(this.id)===this)ids.delete(this.id)}
  setAttribute(k,v){this.attrs[k]=String(v)} getAttribute(k){return k in this.attrs?this.attrs[k]:null} removeAttribute(k){delete this.attrs[k]} hasAttribute(k){return k in this.attrs} toggleAttribute(){}
  addEventListener(){} removeEventListener(){} dispatchEvent(){return true} click(){} focus(){} blur(){} select(){} scrollIntoView(){} scrollTo(){} scrollBy(){} animate(){return {cancel(){},finished:Promise.resolve()}} setPointerCapture(){} 
  getBoundingClientRect(){return {left:0,top:0,right:0,bottom:0,width:0,height:0,x:0,y:0}} getClientRects(){return []} getContext(){return null} cloneNode(){return new Element2(this.tagName)}
  showModal(){this.open=true} show(){this.open=true} close(){this.open=false}
  querySelector(q){return q==='.tutorial-tip180'?new Element2('div'):null} querySelectorAll(){return []} closest(){return null} matches(){return false} contains(){return false} getElementsByTagName(){return []} getElementsByClassName(){return []}
 }
 function byId(id){let e=ids.get(id);if(!e){if(/style|css|tip|toast\\d|boot/i.test(id)||!KEEP.has(id))return null;e=new Element2(id==='modal'?'dialog':'div');e.id=id;ids.set(id,e);}return e;}
 const KEEP=new Set(['app','modal','toast','country','startAge','gender','name','familyOrigin17','save','birthMonth']);
 const document={nodeType:9,hidden:false,visibilityState:'visible',readyState:'complete',title:'',cookie:'',activeElement:null,
  getElementById:byId,createElement:t=>new Element2(t),createElementNS:(n,t)=>new Element2(t),createTextNode:t=>{const e=new Element2('#text');e.textContent=t;return e},createDocumentFragment:()=>new Element2('fragment'),
  querySelector:q=>{const m=/^#([\\w-]+)$/.exec(q);return m?byId(m[1]):q==='body'?document.body:q==='head'?document.head:null},querySelectorAll:()=>[],getElementsByTagName:()=>[],getElementsByClassName:()=>[],
  addEventListener(){},removeEventListener(){},dispatchEvent(){return true},execCommand(){return false},fonts:{ready:Promise.resolve(),load:()=>Promise.resolve([])}};
 document.documentElement=new Element2('html');document.body=new Element2('body');document.head=new Element2('head');document.currentScript=null;
 const store=G.__store;
 const localStorage={getItem:k=>store.has(String(k))?store.get(String(k)):null,setItem:(k,v)=>{store.set(String(k),String(v))},removeItem:k=>{store.delete(String(k))},clear:()=>store.clear(),key:i=>[...store.keys()][i]??null,get length(){return store.size}};
 const mem=new Map(),sessionStorage={getItem:k=>mem.has(k)?mem.get(k):null,setItem:(k,v)=>{mem.set(k,String(v))},removeItem:k=>{mem.delete(k)},clear:()=>mem.clear()};
 Object.assign(G,{document,localStorage,sessionStorage,Element:Element2,HTMLElement:Element2,HTMLDialogElement:Element2,Node:Node2,Event:class{constructor(t){this.type=t}},CustomEvent:class{constructor(t,o){this.type=t;Object.assign(this,o)}},
  MutationObserver:class{observe(){}disconnect(){}takeRecords(){return []}},ResizeObserver:class{observe(){}unobserve(){}disconnect(){}},IntersectionObserver:class{observe(){}unobserve(){}disconnect(){}},
  navigator:{webdriver:true,userAgent:'node',language:'ru',languages:['ru'],onLine:true,platform:'node',maxTouchPoints:0},location:{href:'http://game.local/index.html',origin:'http://game.local',protocol:'http:',host:'game.local',hostname:'game.local',pathname:'/index.html',search:'',hash:'',reload(){},replace(){},assign(){}},history:{pushState(){},replaceState(){},back(){}},
  screen:{width:1280,height:900},innerWidth:1280,innerHeight:900,devicePixelRatio:1,scrollX:0,scrollY:0,pageYOffset:0,
  matchMedia:q=>({matches:false,media:q,addEventListener(){},removeEventListener(){},addListener(){},removeListener(){}}),getComputedStyle:()=>new Proxy({},{get:(o,k)=>k==='getPropertyValue'?()=>'':''}),
  addEventListener(){},removeEventListener(){},dispatchEvent(){return true},scrollTo(){},scroll(){},open(){return null},alert(){},confirm(){return true},prompt(){return null},getSelection:()=>({removeAllRanges(){},toString:()=>''}),
  requestAnimationFrame:()=>0,cancelAnimationFrame(){},setTimeout:()=>0,clearTimeout(){},setInterval:()=>0,clearInterval(){},requestIdleCallback:()=>0,queueMicrotask:()=>{},
  fetch:()=>Promise.reject(new Error('нет сети')),performance:{now:()=>0,mark(){},measure(){},getEntriesByType:()=>[]},Image:Element2,Audio:Element2,caches:undefined,indexedDB:undefined});
})(globalThis)`;
const domScript = new vm.Script(DOM, { filename: 'vm578-dom.js' });

class Page {
  constructor(ctx) { this.ctx = ctx; this.handlers = []; this.warnings = []; }
  on(ev, fn) { if (ev === 'pageerror') this.handlers.push(fn); }
  async goto() {
    const errs = this.warnings;
    const con = {}; for (const k of ['log', 'info', 'warn', 'debug', 'table', 'group', 'groupEnd', 'time', 'timeEnd']) con[k] = () => {};
    con.error = (...a) => { const e = a.find(x => x && x.stack); errs.push(String(e ? e.stack : a.join(' ')).slice(0, 500)); };
    const g = { console: con, __store: this.ctx.storage, URL, URLSearchParams, TextEncoder, TextDecoder, structuredClone, atob, btoa, Blob, crypto: globalThis.crypto, AbortController, CompressionStream, DecompressionStream, Response };
    this.g = vm.createContext(g);
    vm.runInContext('globalThis.window=globalThis.self=globalThis.top=globalThis.parent=globalThis;', this.g);
    domScript.runInContext(this.g);
    for (const [fn, arg] of this.ctx.inits) this.call(fn, arg);
    const html = await this.ctx.html();
    const re = /<script([^>]*)>([\s\S]*?)<\/script>/g;
    for (let m; (m = re.exec(html));) {
      const src = /src="([^"?]+)/.exec(m[1]);
      try {
        if (src) { if (src[1] !== 'offline-game.js') script(src[1]).runInContext(this.g); }
        else if (m[2].trim()) vm.runInContext(m[2], this.g, { filename: 'inline' });
      } catch (e) { for (const h of this.handlers) h(new Error((src ? src[1] : 'inline') + ': ' + e.message)); }
    }
  }
  call(fn, arg) {
    const a = arg === undefined ? 'undefined' : JSON.stringify(arg);
    return vm.runInContext(typeof fn === 'string' ? fn : '(' + fn.toString() + ')(' + a + ')', this.g);
  }
  async evaluate(fn, arg) {
    const r = await this.call(fn, arg);
    return r === undefined ? undefined : JSON.parse(JSON.stringify(r));
  }
  async waitForFunction(fn) { if (!this.call(fn)) throw new Error('waitForFunction: ' + fn); }
}
class Context {
  constructor(o = {}) { this.inits = []; this.storage = o.storage || new Map(); }
  async addInitScript(fn, arg) { this.inits.push([fn, arg]); }
  async route(pat, fn) { this.router = fn; }
  // index.html отдаёт обработчик route теста (там же — вариант без файлов 578).
  async html() {
    if (!this.router) return fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
    let body = null;
    await this.router({ request: () => ({ url: () => 'http://game.local/index.html' }), fulfill: r => { body = r.body; }, abort: () => {} });
    return String(body);
  }
  async newPage() { return new Page(this); }
  async close() {}
}
module.exports = { chromium: { launch: async () => ({ newContext: async o => new Context(o), close: async () => {} }) } };
