'use strict';
// 434 «Языки: хвосты» (бэклог 3.15; числа и тексты — fixes434-data.js).
//  1. Забывание: у каждого языка героя — последняя практика и пик (s.lang434.L[язык] {t, pk}). Практика месяца —
//     язык вырос за ход месяца (любой источник) или он в ходу: use434 — родной, вы младше 18, язык среды, работы,
//     учёбы, занятия в расписании, языковой клуб, партнёр, с которым живёте. Не в ходу cfg434.forget.idle месяцев —
//     сползает rate в месяц до floor434 (от пика). Старое сохранение и новая жизнь — снимок в первом месяце:
//     все языки как недавние, задним числом ничего. В «Языках» — «в ходу» / «спит с …».
//  2. Язык среды — одна чистая envLang434(ctx, cc, city): 'life' (быт; город с двумя языками — оба, Барселона —
//     каталанский и испанский), 'work' (как cityWorkLanguages27912), 'docs' (язык ведомств страны и второй, если
//     документы принимают и на нём), 'study' (язык вашей программы). Её читают забывание, бюрократия и круг.
//  3. Порог в быту: язык документов ниже B1 — новое разрешение (cfg434.docs.kinds: pathPermit, familyAdult68; не
//     продление и не учебная виза) дольше; запись, карточка переезда и «Работа здесь: что мешает» называют правдивый срок; язык быта ниже B1 — новый знакомый в вашем городе чаще приезжий из вашей
//     страны (обёртка socialOrigin129: прежние броски те же, ответ подменяется по h2752). Цены лечения не тронуты.
//  4. Семейный язык детей за границей: ваш ребёнок до 18, который живёт с вами, держит ваш родной язык (p.lang434,
//     растёт до B2); живёт не с вами — теряет. kidLangs422 читает и его (продолжение 274 видит).
// Под navigator.webdriver — только с window.__fix434On. Отрисовка не пишет в s, Math.random не тратится.
const B434 = {};
for (const k of ['advanceMonth', 'task16', 'log', 'relocationCard68', 'emigrSteps310', 'socialOrigin129', 'kidLangs422', 'languagesView16']) B434[k] = typeof window[k] === 'function' ? window[k] : null;
const Z434 = { doc: null };
function on434() { try { return !(typeof navigator !== 'undefined' && navigator.webdriver) || !!window.__fix434On; } catch (e) { return true; } }
function num434(x, d = 0) { x = Number(x); return Number.isFinite(x) ? x : d; }
function st434() { s.lang434 ??= { v: 434, t0: null, L: {} }; s.lang434.L ??= {}; return s.lang434; }
function lv434(l) { const x = s && s.path16; return Math.min(6, Math.floor(num434(x && x.languages && x.languages[l]))); }
function months434(n) { const f = T434.months, a = Math.abs(n) % 100, b = a % 10; return n + ' ' + (a > 10 && a < 20 ? f[2] : b === 1 ? f[0] : b > 1 && b < 5 ? f[1] : f[2]); }
function since434(t) { try { return typeof sinceMonth273 === 'function' ? sinceMonth273(t) : 'с ' + dateLabel86(t); } catch (e) { return ''; } }

// ---------- 2. Язык среды ----------
function city434(cc) { try { return cc === s.country ? residenceCity() : null; } catch (e) { return null; } }
function envLang434(ctx = 'life', cc, city) {
 if (!s) return [];
 const c0 = cc || s.country, main = (typeof country16 !== 'undefined' && country16[c0] || [])[0];
 if (!main) return [];
 const ci = city === undefined ? city434(c0) : city, out = [main];
 const add = l => { if (l && !out.includes(l)) out.push(l); };
 if (ctx === 'study') {
  try { const st = s.path16 && s.path16.study, p = st && st.status !== 'paused' && typeof prog16 === 'function' ? prog16(st.program) : null; return p && p.language ? [p.language] : []; } catch (e) { return []; }
 }
 if (ctx === 'docs') { for (const l of (cfg434.docsAlt[c0] || [])) add(l); return out; }
 let list = null;
 try { list = typeof cityWorkLanguages27912 === 'function' && ci ? cityWorkLanguages27912(c0, ci) : null; } catch (e) {}
 if (list) { out.length = 0; for (const l of list) add(l); if (c0 === 'ca' && ci && /^(Монреаль|Квебек)$/.test(ci)) out.sort((a, b) => (a === 'fr' ? -1 : b === 'fr' ? 1 : 0)); }
 if (ctx === 'life') { try { const r = typeof cityLanguage27913 === 'function' && ci ? cityLanguage27913(c0, ci) : null; if (r) out.unshift(r); } catch (e) {} }
 return [...new Set(out)];
}
// Лучший уровень героя среди языков контекста (level16 без записи).
function envLevel434(ctx, cc, city) { let b = 0; for (const l of envLang434(ctx, cc, city)) b = Math.max(b, lv434(l)); return b; }

// ---------- 1. Забывание ----------
function partnerLang434() {
 try {
  const P = typeof currentPartner === 'function' ? currentPartner() : null;
  if (!P || !(typeof livesWith75 === 'function' ? livesWith75(P) : P.cohabit)) return null;
  const cc = P.birthCountry || P.country; return (typeof country16 !== 'undefined' && country16[cc] || [])[0] || null;
 } catch (e) { return null; }
}
// Партнёр, с которым встречаетесь (не живёте вместе): общий язык пары romance63 — p.language18.
function datingLang434(l) { try { const P = typeof currentPartner === 'function' ? currentPartner() : null; return !!P && P.language18 === l; } catch (e) { return false; } }
// Почему язык в ходу ('' — не в ходу). Только чтение.
function use434(l) {
 const x = s && s.path16; if (!x) return '';
 if ((x.native || []).includes(l)) return 'native';
 if (num434(s.age) < cfg434.forget.adult) return 'young';
 if (envLang434('life').includes(l)) return 'env';
 const j = s.job;
 if (j && (j.language === l || (j.en310 && l === 'en'))) return 'work';
 try { if (j && j.subject26 && typeof teachingSubjects26 !== 'undefined' && teachingSubjects26[j.subject26] && teachingSubjects26[j.subject26].language === l) return 'work'; } catch (e) {}
 // Принятое место (учёба, работа) — язык требования держат, готовясь к нему.
 try { if ((x.applications || []).some(a => a && a.status === 'accepted' && typeof prog16 === 'function' && (prog16(a.program) || {}).language === l)) return 'study'; } catch (e) {}
 if ((x.jobApplications || []).some(a => a && a.status === 'accepted' && a.vacancy && a.vacancy.language === l)) return 'work';
 if (envLang434('study').includes(l)) return 'study';
 if ((s.clock && s.clock.tasks || []).some(t => t && t.language === l && t.state !== 'done')) return 'course';
 if ((s.clubs19 && s.clubs19.memberships || []).some(m => m && m.status === 'active' && m.language === l)) return 'club';
 if (partnerLang434() === l) return 'home';
 if (datingLang434(l)) return 'home';
 return '';
}
function floor434(pk) { const F = cfg434.forget; return Math.max(Math.min(pk, F.floor), pk * F.keep); }
function month434(before) {
 if (!on434() || !s || s.dead) return;
 const x = path16(); if (!x || !x.languages) return;
 const z = st434(), T = num434(s.clock.ticks), L = x.languages, F = cfg434.forget;
 if (z.t0 == null) { z.t0 = T; z.mt = T; for (const [l, v] of Object.entries(L)) if (num434(v) > 0) z.L[l] = { t: T, pk: num434(v) }; kids434(T, true); return; }
 if (z.mt === T) return; z.mt = T;
 for (const [l, v0] of Object.entries(L)) {
  const v = num434(v0); if (v <= 0) continue;
  const r = z.L[l] ??= { t: T, pk: v };
  if (v > num434(before && before[l]) + 1e-9 || use434(l)) r.t = T;
  r.pk = Math.max(num434(r.pk), v);
  if (T - num434(r.t, T) > F.idle && num434(s.age) >= F.adult && r.pk >= F.min) {
   const fl = floor434(r.pk);
   if (v > fl) L[l] = Math.round(Math.max(fl, v - F.rate) * 1e6) / 1e6;
  }
 }
 kids434(T, false);
}
if (B434.advanceMonth) advanceMonth = function (...args) {
 let before = null;
 try { if (on434() && s && s.path16 && s.path16.languages) before = { ...s.path16.languages }; } catch (e) {}
 const r = B434.advanceMonth.apply(this, args);
 try { if (before) month434(before); } catch (e) { console.error(e); }
 return r;
};

// ---------- 4. Семейный язык детей ----------
function famLang434() {
 const x = s && s.path16; if (!x) return null;
 const env = envLang434('life');
 return (x.native || []).find(l => !env.includes(l)) || null;
}
function kidHome434(p) {
 try {
  if (p.country !== s.country) return false;
  if (p.city18 && p.city18 !== residenceCity()) return false;
  if (typeof with27581 === 'function' && with27581(p)) return false;
  if (typeof awayLong289 === 'function' && awayLong289(p)) return false;
  return true;
 } catch (e) { return false; }
}
// Семейный язык — язык быта там, где живёт ребёнок: не уходит.
function kidEnv434(p, l) { try { return envLang434('life', p.country || s.country, p.city18 || null).includes(l); } catch (e) { return false; } }
function myKid434(p) { return !!p && p.alive !== false && p.id !== 'player' && (typeof ownChild53 === 'function' ? ownChild53(p) : p.role === 'Ребенок') && num434(p.age) < 18; }
function kids434(T, first) {
 const fam = famLang434(), K = cfg434.kid;
 for (const p of (s.people || [])) {
  if (!myKid434(p)) continue;
  const home = kidHome434(p);
  if (home && fam && num434(p.age) >= K.from) {
   p.lang434 ??= {};
   const v = num434(p.lang434[fam]);
   if (!first && v < K.cap) p.lang434[fam] = Math.round(Math.min(K.cap, v + K.rate) * 1e6) / 1e6;
   else if (first && !(v > 0)) p.lang434[fam] = Math.min(K.cap, num434(p.age) * .4);
  } else if (!first && p.lang434) {
   for (const [l, v] of Object.entries(p.lang434)) if (num434(v) > K.floor && !(home && l === fam) && !kidEnv434(p, l)) p.lang434[l] = Math.round(Math.max(K.floor, num434(v) - K.loss) * 1e6) / 1e6;
  }
 }
}
if (B434.kidLangs422) kidLangs422 = function (p) {
 const out = B434.kidLangs422.call(this, p);
 if (!on434() || !p || !p.lang434 || typeof p.lang434 !== 'object') return out;
 const r = { ...(out || {}) };
 for (const [l, v] of Object.entries(p.lang434)) { const n = num434(v); if (n > num434(r[l])) r[l] = n; }
 return r;
};

// ---------- 3. Бюрократия ----------
// Сколько месяцев добавится к новому разрешению вида pk в страну cc (как docExtra434 у pathPermit).
function permitExtra434(cc, pk) {
 const D = cfg434.docs;
 if (!on434() || !s || num434(s.age) < D.age || D.skipKinds.includes(pk)) return 0;
 const lv = envLevel434('docs', cc, null);
 return lv >= D.b1 ? 0 : num434(D.extra[lv], 1);
}
function about434(n) { return T434.aboutGen[n] || months434(n); }
function docExtra434(kind, payload) {
 const D = cfg434.docs;
 if (!on434() || !s || !D.kinds.includes(kind) || num434(s.age) < D.age) return 0;
 let cc = (payload && payload.country) || s.country;
 try {
  const id = payload && payload.application;
  const a = id && s.path16 && (s.path16.permitApplications || []).find(a => a && a.id === id);
  if (a && (a.sponsor402 || a.kind === 'graduate322' || D.skipKinds.includes(a.kind))) return 0;
  if (a && a.country) cc = a.country;
 } catch (e) {}
 const lv = envLevel434('docs', cc, null);
 return lv >= D.b1 ? 0 : num434(D.extra[lv], 1);
}
if (B434.task16) task16 = function (kind, label, duration, ...rest) {
 const ex = docExtra434(kind, rest[0]);
 const t = B434.task16.call(this, kind, label, ex ? num434(duration) + ex : duration, ...rest);
 if (ex && t) { t.lang434 = ex; Z434.doc = { ex, t: s.clock.ticks }; try { queueMicrotask(() => { Z434.doc = null; }); } catch (e) {} }
 return t;
};
if (B434.log) log = function (title, text, ...rest) {
 const d = Z434.doc;
 if (d && s && d.t === s.clock.ticks && typeof text === 'string') { Z434.doc = null; if (/три календарных месяца/.test(text) && T434.calWords[3 + d.ex]) text = text.replace('три календарных месяца', T434.calWords[3 + d.ex]); else text += T434.docLog.replace('{M}', about434(d.ex)); }
 return B434.log.call(this, title, text, ...rest);
};
// Карточка переезда: срок разрешения — правдивый (relocationCard68 пишет «три календарных месяца»).
if (B434.relocationCard68) relocationCard68 = function (r, ...rest) {
 const html = B434.relocationCard68.call(this, r, ...rest);
 try { const ex = r ? permitExtra434(r.country, r.kind) : 0; if (ex && typeof html === 'string' && T434.calWords[3 + ex]) return html.replace('три календарных месяца', T434.calWords[3 + ex]); } catch (e) {}
 return html;
};
// «Работа здесь: что мешает» 310: семейное разрешение и разрешение по офферу — «· N мес.» по правде.
if (B434.emigrSteps310) emigrSteps310 = function (...args) {
 const out = B434.emigrSteps310.apply(this, args);
 try {
  if (Array.isArray(out)) for (const st of out) {
   if (!st || !/^(family|offer)$/.test(st.key) || typeof st.hint !== 'string') continue;
   const ex = permitExtra434(s.country, st.key === 'offer' ? 'work' : 'family');
   if (ex) st.hint = st.hint.replace(/· 3 мес\.$/, '· ' + (3 + ex) + ' мес.');
  }
 } catch (e) {}
 return out;
};

// ---------- 3. Круг: приезжие ----------
if (B434.socialOrigin129) socialOrigin129 = function (country, city, context) {
 const r = B434.socialOrigin129.apply(this, arguments);
 try {
  const C = cfg434.circle;
  if (!on434() || !s || num434(s.age) < C.age || country !== s.country || C.skip.includes(context)) return r;
  if (r && !r.bornLocally) return r;
  const hc = s.birthCountry;
  if (!hc || hc === country || typeof countries === 'undefined' || !countries[hc]) return r;
  if (envLevel434('life', country, city) >= C.b1) return r;
  const h = typeof h2752 === 'function' ? h2752('434|circle|' + s.clock.ticks + '|' + (s.people || []).length + '|' + city) : 1;
  return h < C.p ? { origin: hc, bornLocally: false } : r;
 } catch (e) { return r; }
};

// ---------- 1. «Языки»: в ходу или спит ----------
function rows434() {
 const x = s && s.path16; if (!x || !x.languages || typeof lang16 === 'undefined') return [];
 const z = s.lang434, F = cfg434.forget, T = num434(s.clock && s.clock.ticks), out = [];
 for (const [l, v0] of Object.entries(x.languages)) {
  const v = num434(v0); if (v < 1 || !lang16[l]) continue;
  const name = lang16[l], lvl = cefr16[Math.min(6, Math.floor(v))];
  const u = use434(l);
  if (u === 'native') { out.push({ name, val: lvl + ' · ' + T434.native }); continue; }
  const r = z && z.L && z.L[l];
  if (u) { out.push({ name, val: lvl + ' · ' + T434.use[u] }); continue; }
  if (!r) { out.push({ name, val: lvl + ' · ' + T434.use.fresh }); continue; }
  const idle = T - num434(r.t, T);
  if (idle <= F.idle) { out.push({ name, val: lvl, note: T434.soon.replace('{S}', since434(num434(r.t) + F.idle + 1)) }); continue; }
  const fl = floor434(num434(r.pk, v)), flv = cefr16[Math.min(6, Math.floor(fl))];
  out.push({ name, val: lvl + ' · ' + T434.sleep.replace('{S}', since434(r.t)), note: (v <= fl + 1e-6 ? T434.sleepFloor : T434.sleepNote).replace('{F}', flv) });
 }
 const fam = famLang434();
 for (const p of (s.people || [])) {
  if (!myKid434(p) || !p.lang434) continue;
  for (const [l, v] of Object.entries(p.lang434)) {
   if (num434(v) < 1 || !lang16[l]) continue;
   const nm = typeof given27536 === 'function' ? given27536(p) : String(p.name || '').split(' ')[0];
   const home = (kidHome434(p) && l === fam) || kidEnv434(p, l);
   out.push({ kid: true, name: T434.kids, val: (home ? T434.kidHome : T434.kidAway).replace('{N}', nm).replace('{L}', String(lang16[l]).toLowerCase()).replace('{V}', cefr16[Math.min(6, Math.floor(num434(v)))]) });
  }
 }
 return out;
}
function block434() {
 if (!on434() || !s || !s.lang434 || s.lang434.t0 == null) return '';
 const rows = rows434(); if (!rows.some(r => !r.kid && !/· родной$/.test(r.val)) && !rows.some(r => r.kid)) return '';
 const esc = v => typeof escapeHtml === 'function' ? escapeHtml(String(v)) : String(v).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
 return '<section class="lang434"><h3>' + esc(T434.title) + '</h3><p class="sub2733">' + esc(T434.lead) + '</p><dl class="rows2733">' +
  rows.map(r => '<div><dt>' + esc(r.name) + '</dt><dd>' + esc(r.val) + (r.note ? '<small>' + esc(r.note) + '</small>' : '') + '</dd></div>').join('') + '</dl></section>';
}
if (B434.languagesView16) languagesView16 = function (...args) {
 const html = B434.languagesView16.apply(this, args);
 try { const b = block434(); return b ? html + b : html; } catch (e) { console.error(e); return html; }
};
