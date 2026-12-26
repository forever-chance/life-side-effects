'use strict';
// 550 «События и люди II» — остатки 542 и 543.
//   1. Голос персонажа в окнах: в окнах встреч («Встречи · Имя»), ссор 275.86, просьб и приглашений — реплика человека
//      в «ёлочках» голосом его первой черты и возраста (те же голоса, что у записей встреч 542). Только текст окна:
//      заголовок, подписи кнопок, порядок вариантов и choose(i) не меняются. Окно, где реплика уже есть, — не трогаем.
//   2. Сцена отдельно, правило отдельно (3.22): в окне события (из очереди и «Ожидают ответа») предложения с суммами и
//      сроками уходят из текста сцены в отдельную строку «Условия: …» под текстом.
//   3. Переломы на машинерии 379: «Родина зовёт» (живёте не в стране, где выросли, 15 лет и больше) и «Год после беды»
//      (через год после арки удара судьбы 334).
//   4. Прадеды — строками в древе 90 и досье по зерну, без новых людей в s.people; черты 438 человека — в ответе на ваше
//      приглашение встретиться 53 (не свидание: свидания ведёт 316), число на кнопке 27310 = исход.
// Под navigator.webdriver всё — только с window.__story550On. Отрисовка и окна не пишут в s, Math.random игры не тратится
// (кроме прежнего броска ответа на приглашение — его вероятность меняется, бросок тот же), верхних let/var нет.

const B550 = {};
for (const k of ['show', 'resolvePending', 'openDecision24', 'cond379', 'vars379', 'tok379', 'outcome379', 'dossierBirthStory87', 'treeView90', 'planMeeting53', 'meetAccept27310'])
 B550[k] = typeof window[k] === 'function' ? window[k] : null;
const C550 = cfg550, X550 = T550;
const Z550 = { q: 0 };

function on550() { try { return !(typeof navigator !== 'undefined' && navigator.webdriver) || !!window.__story550On; } catch (e) { return true; } }
function live550() { return typeof s !== 'undefined' && !!s && !s.dead && !!s.clock && on550(); }
function t550() { return s?.clock?.ticks ?? 0; }
function h550(k) { return typeof h2752 === 'function' ? h2752('550|' + k) : .5; }
function fin550(v, d = 0) { v = Number(v); return Number.isFinite(v) ? v : d; }
function pick550(list, key) { return Array.isArray(list) && list.length ? list[Math.floor(h550(key) * list.length) % list.length] : ''; }
function fill550(text, g, o = {}) {
 return String(text ?? '')
  .replace(/<([^<>|]*)\|([^<>|]*)>/g, (_, m, f) => g === 'f' ? f : m)
  .replace(/\[([^\[\]|]*)\|([^\[\]|]*)\]/g, (_, m, f) => s?.gender === 'f' ? f : m)
  .replace(/\{([A-Z])\}/g, (m, k) => o[k] == null ? m : String(o[k]));
}
function quiet550() {
 try { if (typeof quiet403 === 'function' && quiet403()) return true; } catch (e) {}
 try { if (typeof dry351 !== 'undefined' && dry351) return true; } catch (e) {}
 return false;
}
function given550(p) {
 try { const n = typeof given27536 === 'function' ? given27536(p) : ''; if (n) return n; } catch (e) {}
 return String(p?.name || '').split(' ')[0];
}

// ---------- 1. Голос в окнах ----------
function voiceKey550(p) {
 const A = C550.voice.age, age = fin550(p?.age, 30);
 if (age < A.kid) return 'kid';
 if (age < A.teen) return 'teen';
 if (age >= A.old) return 'old';
 const map = typeof cfg542 === 'object' && cfg542.voice ? cfg542.voice : {};
 for (const id of p?.character43?.ids || []) if (map[id] && X550.v[map[id]]) return map[id];
 return 'calm';
}
function kind550(title) {
 for (const [k, re] of C550.voice.kinds) if (re.test(title)) return k;
 return null;
}
// Человек по заголовку: самое длинное полное имя живого человека, которое стоит в заголовке; тёзки — никого.
function personOf550(title) {
 let best = null, len = 0, dup = false;
 for (const p of s.people || []) {
  if (!p || p.alive === false || !p.name || p.id === 'player') continue;
  if (!title.includes(p.name)) continue;
  if (p.name.length > len) { best = p; len = p.name.length; dup = false; }
  else if (p.name.length === len && best && best.name === p.name) dup = true;
 }
 return dup ? null : best;
}
function voiceLine550(title, text) {
 const k = kind550(title); if (!k) return null;
 if (/[«»]/.test(String(text || ''))) return null;
 const p = personOf550(title); if (!p) return null;
 const V = X550.v[voiceKey550(p)] || X550.v.calm;
 const line = fill550(pick550(V[k] || V.meet, 'v|' + title + '|' + t550()), p.gender);
 return line ? fill550(X550.say, p.gender, { N: given550(p), L: line }) : null;
}
window.voiceLine550 = voiceLine550;

// ---------- 2. Сцена отдельно, правило отдельно ----------
// Предложения вне «ёлочек»; точка внутри предложения (сокращение, после которого строчная буква) — не конец.
function sents550(t) {
 const out = []; let cur = '', d = 0;
 for (let i = 0; i < t.length; i++) {
  const ch = t[i]; cur += ch;
  if (ch === '«') d++; else if (ch === '»') d = Math.max(0, d - 1);
  if (d === 0 && /[.!?…]/.test(ch)) {
   while (i + 1 < t.length && /[.!?…»")]/.test(t[i + 1])) cur += t[++i];
   const rest = t.slice(i + 1), m = rest.match(/^\s+(\S)/);
   if (!rest.trim()) continue;
   if (m && !/[a-zа-яё]/.test(m[1])) { out.push(cur.trim()); cur = ''; }
  }
 }
 if (cur.trim()) out.push(cur.trim());
 return out;
}
function sym550() {
 try { return String(money(1)).replace(/[\d\s\u00a0.,−-]/g, ''); } catch (e) { return ''; }
}
function isRule550(x) {
 if (/[«»]/.test(x) || !/\d/.test(x)) return false;
 if (C550.rule.tale && C550.rule.tale.test(x)) return false;
 const sym = sym550();
 if (sym && x.includes(sym)) return true;
 return C550.rule.term.test(x);
}
function split550(title, text) {
 text = String(text ?? '');
 if (!text || /\n/.test(text) || C550.rule.skip.test(String(title || ''))) return null;
 const all = sents550(text); if (all.length < 2) return null;
 const scene = [], rules = [];
 for (const x of all) (isRule550(x) ? rules : scene).push(x);
 if (!rules.length || !scene.length) return null;
 return { scene: scene.join(' '), rules: rules.join(' ') };
}
window.split550 = split550;
function putRule550(title, rules) {
 const put = () => {
  try {
   const d = document.querySelector('#modal'); if (!d || !d.open) return;
   const h = d.querySelector('h2'); if (!h || !String(h.textContent || '').includes(String(title).split(' · ')[0])) return;
   if (d.querySelector('.rule550')) return;
   const el = document.createElement('p');
   el.className = 'rule550'; el.setAttribute('data-card273', '1');
   el.style.cssText = 'font-size:.9em;opacity:.85;margin:.4em 0';
   const b = document.createElement('b'); b.textContent = X550.rule + ' ';
   el.appendChild(b); el.appendChild(document.createTextNode(rules));
   const opt = d.querySelector('.options');
   if (opt && opt.parentNode) opt.parentNode.insertBefore(el, opt); else d.appendChild(el);
  } catch (e) { console.error(e); }
 };
 Promise.resolve().then(() => Promise.resolve().then(put));
}
if (B550.show) show = function (title, text, opts, ...m) {
 if (!live550() || quiet550()) return B550.show.call(this, title, text, opts, ...m);
 let t = text, rules = null;
 try {
  if (Z550.q > 0) {
   // 550 (проверка): рамку частого окна 515 меняем до разбора — иначе 515 (внутренняя обёртка) не узнаёт прежнюю рамку
   // в тексте без перенесённых предложений. swap515 повторно ничего не меняет: прежней рамки в тексте уже нет.
   let src = text;
   try { if (typeof swap515 === 'function' && typeof on515 === 'function' && on515() && typeof text === 'string') src = swap515(text); } catch (e) { src = text; }
   const sp = split550(title, src); if (sp) { t = sp.scene; rules = sp.rules; }
  }
  const v = voiceLine550(String(title || ''), t);
  if (v) t = String(t || '').trim() ? String(t).replace(/\s*$/, '') + ' ' + v : v;
 } catch (e) { console.error(e); t = text; rules = null; }
 const out = B550.show.call(this, title, t, opts, ...m);
 if (rules) putRule550(String(title || ''), rules);
 return out;
};
if (B550.resolvePending) resolvePending = function (...a) { Z550.q++; try { return B550.resolvePending.apply(this, a); } finally { Z550.q--; } };
if (B550.openDecision24) openDecision24 = function (...a) { Z550.q++; try { return B550.openDecision24.apply(this, a); } finally { Z550.q--; } };

// ---------- 3. Переломы на машинерии 379 ----------
const MINE550 = new Set(['home550', 'fate550']);
if (typeof turn379Cfg === 'object' && typeof turn379T === 'object' && B550.cond379 && B550.vars379) {
 const C = turn379Cfg, T = turn379T, X = X550.turn;
 for (const k of MINE550) { C.kinds[k] ??= C550.turn.kinds[k]; C.p[k] ??= C550.turn.p[k]; }
 for (const k of MINE550) if (!C.order.includes(k)) C.order.push(k);
 for (const f of ['rec', 'head', 'text', 'opt', 'out', 'short', 'th', 'echo', 'echoKind', 'year']) if (T[f] && X[f]) for (const k of Object.keys(X[f])) T[f][k] ??= X[f][k];
}
function done550(k) { return !!(s?.turn379?.done?.[k] || []).length; }
function grew550() {
 try { if (typeof growCountry383 === 'function') return growCountry383(); } catch (e) {}
 return s.birthCountry || s.country;
}
function yearsHere550() {
 try {
  const a = typeof arrival332 === 'function' ? arrival332() : null;
  if (a && Number.isFinite(a.t)) return (t550() - a.t) / 12;
 } catch (e) {}
 return 0;
}
function homeKin550(cc) {
 return (s.people || []).filter(p => p && p.alive !== false && p.country === cc && fin550(p.age) >= 14 &&
  (typeof relative2757 === 'function' ? relative2757(p) : false)).sort((a, b) => fin550(b.bond) - fin550(a.bond))[0] || null;
}
function lastArc550() {
 const d = s?.fate334?.done; if (!Array.isArray(d) || !d.length) return null;
 return [...d].filter(e => e && Number.isFinite(Number(e.t))).sort((a, b) => b.t - a.t)[0] || null;
}
function helper550() {
 return (s.people || []).filter(p => p && p.alive !== false && fin550(p.stood334) > 0).sort((a, b) => fin550(b.bond) - fin550(a.bond))[0] || null;
}
function cond550(k) {
 if (typeof adult379 !== 'function' || !adult379()) return null;
 if (typeof inAge379 === 'function' && !inAge379(k)) return null;
 if (done550(k)) return null;
 if (k === 'home550') {
  const cc = grew550(); if (!cc || cc === s.country || !countries[cc]) return null;
  if (typeof countryReady357 === 'function' && !countryReady357(cc)) return null;
  const y = yearsHere550(); if (y < C550.turn.kinds.home550.years) return null;
  return { why: [], cc, y, p: homeKin550(cc) };
 }
 if (k === 'fate550') {
  const e = lastArc550(); if (!e) return null;
  const dt = t550() - fin550(e.t), K = C550.turn.kinds.fate550;
  if (dt < K.from || dt > K.to) return null;
  return { why: [], what: String(e.what || X550.turn.why.what), p: helper550() };
 }
 return null;
}
window.cond550 = cond550;
if (B550.cond379) cond379 = function (k, ...a) {
 if (!MINE550.has(k)) return B550.cond379.call(this, k, ...a);
 if (!on550()) return null;
 try { return cond550(k); } catch (e) { console.error(e); return null; }
};
if (B550.tok379) tok379 = function (k, d, ...a) {
 const o = B550.tok379.call(this, k, d, ...a);
 try {
  if (MINE550.has(k)) {
   if (d?.p) o.N = typeof given379 === 'function' ? given379(d.p) : given550(d.p);
   if (k === 'home550') { o.C = countries[d.cc]?.name || ''; o.Y = typeof yrs379 === 'function' ? yrs379(Math.floor(d.y || 15)) : Math.floor(d.y || 15); }
   if (k === 'fate550') o.W = d.what || X550.turn.why.what;
  }
 } catch (e) {}
 return o;
};
if (B550.vars379) vars379 = function (k, d, ...a) {
 if (!MINE550.has(k)) return B550.vars379.call(this, k, d, ...a);
 const out = [], add = (id, go, o = {}) => out.push({ id, go, ...o });
 const goal = (key, kind, ctx) => { try { return typeof goal379 === 'function' ? goal379(key, kind, ctx) : false; } catch (e) { return false; } };
 const go = id => { try { if (typeof launch379 === 'function') launch379(id); } catch (e) {} };
 const fn = n => typeof window[n] === 'function';
 const p = d?.p || null;
 const see = () => {
  if (typeof mirror342Cfg !== 'undefined') goal('see342:' + p.id, 'see342', { pid: p.id, name: p.name, n: 0, need: mirror342Cfg.see.need });
  if (fn('meetingsMenu53')) meetingsMenu53(p.id);
 };
 if (k === 'home550') {
  add('back', () => go('mobility65'));
  add('trip', () => { goal('travel', 'travel'); go('travel52'); }, { goal: 1 });
  if (p) add('call', see, { goal: 1 });
 } else {
  if (p) add('people', see, { goal: 1 });
  if (fn('insMenu529')) add('safe', () => insMenu529());
  else if (fn('investMenu378')) add('safe', () => investMenu378());
  add('rest', () => { goal('travel', 'travel'); go('travel52'); }, { goal: 1 });
 }
 add('keep', null, { keep: 1 });
 return out;
};
if (B550.outcome379) outcome379 = function (e, ...a) {
 if (!e || !MINE550.has(e.k) || e.c === 'keep' || e.g) return B550.outcome379.call(this, e, ...a);
 try {
  if (e.c === 'back') return s.country === grew550() ? 'yes' : 'no';
  if (e.c === 'safe') {
   const ins = s.ins529?.p && Object.values(s.ins529.p).some(x => x && x.st === 'on');
   const inv = typeof value378 === 'function' && fin550(value378()) > 0;
   return ins || inv ? 'yes' : 'no';
  }
 } catch (er) {}
 return B550.outcome379.call(this, e, ...a);
};

// ---------- 4а. Прадеды ----------
function birthYear550(p) {
 const age = fin550(p?.age, 0);
 let dy = 0;
 if (p?.alive === false) {
  const d = typeof p.died54 === 'number' ? p.died54 : p.died54?.tick;
  // 550 (проверка): год смерти — по календарю (yearOfTick294), а не дробью: иначе год рождения прадеда «прыгал» от месяца к месяцу.
  if (Number.isFinite(d)) dy = typeof yearOfTick294 === 'function' ? fin550(yearOfTick294(Math.min(d, t550()))) : fin550(s.year) - Math.floor(Math.max(0, t550() - d) / 12);
 }
 return Math.round((dy || fin550(s.year)) - age);
}
function grands550() {
 const out = [], seen = new Set();
 const parents = (s.people || []).filter(p => p && (p.role === 'Мать' || p.role === 'Отец'));
 const add = g => { if (g && !seen.has(g.id)) { seen.add(g.id); out.push(g); } };
 for (const P of parents) for (const id of P.bio27?.parents || []) add((s.people || []).find(q => q && q.id === id));
 for (const p of s.people || []) if (p && (p.role === 'Бабушка' || p.role === 'Дедушка')) add(p);
 return out.slice(0, 4);
}
function gg550() {
 const res = [], me = fin550(s.year) - fin550(s.age), G = C550.gg;
 for (const g of grands550()) {
  const by = birthYear550(g), cc = g.country || s.birthCountry || s.country;
  const pool = typeof names271Data === 'object' ? names271Data.countries?.[cc] : null;
  const two = [];
  for (const sex of ['m', 'f']) {
   const k = 'gg|' + g.id + '|' + sex + '|' + (s.visualSeed33 || '');
   const list = pool?.[sex] || [];
   const N = list.length ? list[Math.floor(h550(k + '|n') * list.length) % list.length] : '';
   if (!N) continue;
   const y = by - Math.round(G.gap[0] + h550(k + '|g') * (G.gap[1] - G.gap[0]));
   let dyr = y + Math.round(G.life[0] + h550(k + '|l') * (G.life[1] - G.life[0]));
   const now = fin550(s.year);
   // 550 (проверка): прадед не может быть жив «сейчас» — людей мира таких нет; год смерти — не позже прошлого года.
   if (dyr > now - 1 && now - 1 > me + 4) dyr = now - 1 - Math.floor(h550(k + '|c') * Math.min(5, now - 6 - me));
   const D = dyr < me ? (h550(k + '|d') < .5 ? fill550(X550.gg.died, sex, { Y: dyr }) : fill550(X550.gg.diedBefore, sex)) :
    dyr > me + 4 && dyr <= now ? fill550(X550.gg.died, sex, { Y: dyr }) : fill550(X550.gg.saw, sex);
   const line = fill550(X550.gg.line, sex, { T: X550.gg.role[sex], N, Y: y, D });
   two.push(line + ' ' + fill550(pick550(X550.gg.memo, k + '|m'), sex));
  }
  if (two.length) {
   let R = g.role; try { if (typeof kinLabel2757 === 'function') R = kinLabel2757(g) || R; } catch (e) {}
   res.push({ head: fill550(X550.gg.head, null, { R, N: g.name }), lines: two });
  }
 }
 return res;
}
window.gg550 = gg550;
function ggHTML550() {
 const L = gg550(); if (!L.length) return '';
 const e = typeof esc === 'function' ? esc : x => String(x);
 const n = L.reduce((a, x) => a + x.lines.length, 0);
 return '<details class="gg550"><summary>' + e(fill550(X550.gg.sum, null, { X: n })) + '</summary><p>' + e(X550.gg.intro) + '</p>' +
  L.map(x => '<p><b>' + e(x.head) + '</b><br>' + x.lines.map(e).join('<br>') + '</p>').join('') + '</details>';
}
if (B550.dossierBirthStory87) dossierBirthStory87 = function (...a) {
 const html = B550.dossierBirthStory87.apply(this, a);
 try { if (live550()) { const g = ggHTML550(); if (g) return html + g; } } catch (e) { console.error(e); }
 return html;
};
if (B550.treeView90) treeView90 = function (...a) {
 const html = B550.treeView90.apply(this, a);
 try {
  if (live550() && typeof html === 'string') { const g = ggHTML550(); const i = html.lastIndexOf('</article>'); if (g && i >= 0) return html.slice(0, i) + g + html.slice(i); }
 } catch (e) { console.error(e); }
 return html;
};

// ---------- 4б. Черты 438 в ответе на приглашение 53 ----------
function accMul550(p) {
 const A = C550.acc; let m = 1;
 for (const id of p?.character43?.ids || []) if (A.traits[id]) m *= A.traits[id];
 return Math.max(A.min, Math.min(A.max, m));
}
function date550(p, cfg) { try { return typeof dateFor316 === 'function' && typeof accept316 === 'function' && dateFor316(p, cfg); } catch (e) { return false; } }
function baseAcc550(p, cfg) {
 if (B550.meetAccept27310) return B550.meetAccept27310(p, cfg);
 return cfg.intimate ? Math.max(.1, Math.min(.92, .15 + (p.inner?.affection || 0) / 150 + (p.inner?.trust || 0) / 400)) : Math.max(.3, Math.min(.95, .3 + (p.bond || 0) / 180));
}
function acc550(p, cfg) {
 const b = baseAcc550(p, cfg); if (b == null) return b;
 if (!live550() || !p || !cfg || date550(p, cfg)) return b;
 return Math.max(.02, Math.min(C550.acc.top, b * accMul550(p)));
}
window.acc550 = acc550;
if (B550.meetAccept27310) meetAccept27310 = function (p, cfg, ...a) {
 const b = B550.meetAccept27310.call(this, p, cfg, ...a);
 try { if (b != null && live550() && p && cfg && !date550(p, cfg)) return acc550(p, cfg); } catch (e) {}
 return b;
};
if (B550.planMeeting53) planMeeting53 = function (id, kind, ...a) {
 let p = null, cfg = null;
 try { p = typeof living === 'function' ? living(id) : null; cfg = typeof meetingKinds53 === 'object' ? meetingKinds53[kind] : null; } catch (e) {}
 if (!live550() || !p || !cfg || date550(p, cfg)) return B550.planMeeting53.call(this, id, kind, ...a);
 const b = baseAcc550(p, cfg), b2 = acc550(p, cfg);
 if (!(b > 0 && b < 1) || !(b2 > 0 && b2 < 1) || Math.abs(b2 - b) < 1e-9) return B550.planMeeting53.call(this, id, kind, ...a);
 // Тот же один бросок: равномерное r переводится так, что «r < b» в прежней формуле ⇔ «r < b2» по новой вероятности.
 const R = Math.random;
 Math.random = function () { Math.random = R; const r = R(); return r < b2 ? r * b / b2 : b + (r - b2) * (1 - b) / (1 - b2); };
 try { return B550.planMeeting53.call(this, id, kind, ...a); } finally { Math.random = R; }
};
