'use strict';
// 496 «Творчество II» (просьбы владелицы #11, #12, #65). Числа и тексты — books496-data.js.
//   1. Продолжение книги (#12): у изданной книги 326 с хорошей судьбой — «Написать продолжение» в её карточке (новая
//      рукопись того же жанра и масштаба «Название. Книга вторая», часы — через «Неделя не сходится»). Серия: книга
//      помнит p.series496 {root, prev, n}, первая — p.series496 {root, n:1}, у предыдущей — p.seq496 (id продолжения).
//      В месяц, когда продолжение выходит (обёртка creativeMonth27 до 326), интерес читателей к нему (p.marketRoll,
//      из которого creative27 считает аудиторию) тянется к интересу к предыдущей книге серии — растёт за удачной,
//      падает за слабой, с третьей книги серия устаёт, слабая критика разочаровывает; издатель охотнее берёт
//      продолжение удачной книги (p.roll ×ease). Договор, тираж, переводы, экранизация — прежней 326 от новой
//      аудитории. Вышло — запись «Серия · «…»», первую книгу покупают заново: отрезок авторских seg326 'series'
//      (строка «Авторские», прогноз и выплаты — функциями 326, прогноз = факт с месяца выхода).
//   2. Встречи с читателями (#11): автору книги, которая вышла в вашей стране или переведена на её язык, — приглашение
//      библиотеки или книжного (окно очереди readers496 через шлюз 277b, books496-win.js) или своя встреча кнопкой в
//      карточке книги (раз в год). Пришло людей — h2752 от интереса к книге и известности 443; настроение, немного
//      репутации 262 «литература», после вопросов — знакомство (человек мира в вашем городе). Денег нет.
//   3. Работы, которые можно показать (#65, маленький шаг): каждый полный год своего дела и своей практики 343 с
//      клиентами — строка в path16().experience.projects (тот же учёт, что у проектов 32: jobEligibility16 даёт за них
//      прибавку отклику своего направления); в «Моей работе» — карточка «Что можно показать» и окно со списком.
// Под navigator.webdriver ход жизни меняется только с window.__books496On (без флага s побайтово). Отрисовка и окна
// не пишут в s, Math.random игры не тратится (h2752, calm496 — свой генератор на время вызова), верхних let/var нет.

const B496 = {};
for (const k of ['creativeMonth27', 'bookMenu27', 'autonomousMonth', 'workOverview58', 'transformLife274'])
 B496[k] = typeof window[k] === 'function' ? window[k] : null;
const C496 = cfg496, X496 = T496;
const OK496 = typeof book326 === 'function' && typeof C326 !== 'undefined';
try { if (typeof src351 !== 'undefined' && Array.isArray(src351)) src351.unshift(['books496', 'Книги']); } catch (e) {}
try { if (typeof T326 === 'object' && T326?.eds) T326.eds.series = X496.seriesEd; } catch (e) {}
try { if (typeof pendingLabels24 !== 'undefined') pendingLabels24.readers496 = 'Встреча с читателями'; } catch (e) {}

function on496() { try { return !(typeof navigator !== 'undefined' && navigator.webdriver) || !!window.__books496On; } catch (e) { return true; } }
function live496() { return OK496 && typeof s !== 'undefined' && !!s && !s.dead && !!s.clock && on496(); }
function t496() { return s?.clock?.ticks ?? 0; }
function h496(k) { return typeof h2752 === 'function' ? h2752('496|' + k) : .5; }
function fin496(v, d = 0) { v = Number(v); return Number.isFinite(v) ? v : d; }
function cl496(v, a, b) { return Math.max(a, Math.min(b, v)); }
function fill496(t, o = {}, p = null) {
 const hf = s?.gender === 'f', pf = p?.gender === 'f';
 return String(t ?? '').replace(/\[([^\[\]|]*)\|([^\[\]]*)\]/g, (m, a, b) => hf ? b : a)
  .replace(/\{([^{}|]*)\|([^{}]*)\}/g, (m, a, b) => pf ? b : a)
  .replace(/\{([A-Za-z]+)\}/g, (m, k) => o[k] ?? '');
}
// 496 по проверке: свой генератор по h2752 (как calm325/calm348) — calm282 берёт зерно только от тика: новый знакомый на
// встрече был бы одним и тем же человеком в разных жизнях в тот же месяц, а id (Math.random) совпадал с другим человеком,
// заведённым под calm282 в тот же тик.
function calm496(key, fn) {
 const keep = Math.random; let a = (Math.floor(h496('calm|' + key) * 4294967296) ^ 0x496) >>> 0;
 Math.random = function () { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
 try { return fn(); } finally { Math.random = keep; }
}
function pick496(list, key) { return Array.isArray(list) ? list[Math.floor(h496(key) * list.length) % list.length] : list; }
function st496() { return s.books496 ??= { v: 496, t0: t496(), mt: -1, inv: -999, meetT: -999, n: 0, show: {} }; }
function city496() { return s?.housing?.city || (typeof c === 'function' ? c()?.city : '') || ''; }
function rec496(title, text) {
 const head = s.log?.[0], on = typeof ctx277 !== 'undefined' && Array.isArray(ctx277);
 if (on) ctx277.push('books496');
 try { log(title, text, X496.tag); } catch (e) { console.error(e); }
 finally { if (on) { const i = ctx277.lastIndexOf('books496'); if (i >= 0) ctx277.splice(i, 1); } }
 return !!s.log?.length && s.log[0] !== head;
}
function fameLv496(t) {
 try { return typeof fame443 === 'function' && typeof cfg443 === 'object' ? fin496(fame443(t)?.lv) : 0; } catch (e) { return 0; }
}

// ---------- 1. Продолжение ----------
function root496(p) { return (p?.series496?.root && book326(p.series496.root)) || p; }
function good496(p) { const S = C496.seq; return fin496(p.audience) >= S.aud || fin496(p.critics) >= S.crit || !!p.fate326?.re; }
function seqWhy496(p) {
 const W = X496.seqWhy;
 if (!p || p.status !== 'published') return W.weak;
 if (s.age < 16) return W.age;
 const sq = p.seq496 && book326(p.seq496);
 // 496 по проверке: вышедшее продолжение — не «уже пишется»: следующая книга серии — из его карточки.
 if (sq && sq.status === 'published') return fill496(W.out || W.have, { T: sq.title });
 if (sq && sq.status !== 'abandoned') return fill496(W.have, { T: sq.title });
 if (fin496(p.series496?.n, 1) >= C496.seq.max) return W.max;
 if (!good496(p)) return W.weak;
 if (typeof unfinished326 === 'function' && unfinished326() >= C326.limit) return W.full;
 return '';
}
function seqTitle496(p) {
 const n = fin496(p.series496?.n, 1) + 1, base = String(root496(p).title || '').replace(/[«»]/g, '');
 return (base.slice(0, 80 - X496.ord[n].length - 2) + '. ' + X496.ord[n]).trim();
}
function seqOpt496(p) {
 const why = seqWhy496(p), n = fin496(p.series496?.n, 1) + 1, H = C496.seq.hours;
 let m = p.scale;
 try { if (typeof pace326 === 'function') m = Math.ceil(p.scale / Math.max(.15, pace326() * (typeof pri326 === 'function' ? pri326(H).v : 1)) - 1e-9); } catch (e) {}
 const M = typeof span326 === 'function' ? span326(m) : m + ' мес.';
 return { label: X496.seqBtn, disabled: !!why, why, hint: why || fill496(X496.seqHint, { W: X496.ord[n], M, H }), fn: () => startSeq496(p.id) };
}
function startSeq496(id) {
 const p = book326(id);
 if (!live496() || !p || seqWhy496(p)) return false;
 const root = root496(p), n = fin496(p.series496?.n, 1) + 1, title = seqTitle496(p);
 const genre = typeof genres27 !== 'undefined' && genres27.includes(p.genre) ? p.genre : (typeof genres27 !== 'undefined' ? genres27[0] : p.genre);
 const scale = [6, 12, 24].includes(p.scale) ? p.scale : 12;
 let made = null;
 const go = () => {
  if (made || seqWhy496(p)) return;
  // 496 по проверке: прежнее продолжение, убранное в архив, отвязывается от серии — иначе, достав его из архива, получили
  // бы две «Книги вторые» одной серии (обе тянулись бы к первой книге). Достанете — это просто рукопись: с тем же
  // названием она стала бы «Книга вторая. Книга вторая» у нового (275.75) — поэтому у неё пометка «черновик».
  const old = p.seq496 && book326(p.seq496);
  const drop = !!old && old.status === 'abandoned' && old.series496?.prev === p.id;
  const was = drop && old.title === title ? old.title : null;
  if (was != null) old.title = fill496(X496.oldDraft || '{T}', { T: was }).slice(0, 80);
  made = createBook27(title, genre, scale);
  if (!made) { if (was != null) old.title = was; return; }
  root.series496 ??= { root: root.id, n: 1 };
  if (drop && old !== made) delete old.series496;
  made.series496 = { root: root.id, prev: p.id, n };
  p.seq496 = made.id;
  made.history.push({ tick: t496(), text: 'Продолжение «' + String(p.title).replace(/[«»]/g, '') + '»' });
  rec496(fill496(X496.seqRec[0], { R: root.title }), fill496(X496.seqRec[1], { R: root.title, T: made.title }));
  save();
 };
 if (typeof gate276 === 'function' && !gate276({ label: fill496(X496.seqGate, { T: p.title }), hours: C496.seq.hours, area: 'plans', go, after: () => { if (made) bookMenu27(made.id); } })) return false;
 go();
 if (made) bookMenu27(made.id);
 return !!made;
}
// Продолжение серии — то, на которое указывает предыдущая книга (p.seq496); рукопись, отвязанная от серии или осиротевшая
// (откат, архив до 496 по проверке), — обычная книга.
function seqOf496(p) { const prev = p?.series496 && book326(p.series496.prev); return !!prev && prev.seq496 === p.id; }
// Месяц выхода продолжения: интерес читателей тянется к интересу к предыдущей книге серии (до выхода — creative27).
function adjust496(p, T) {
 const S = C496.seq, sr = p.series496, prev = book326(sr.prev);
 if (!prev || prev.status !== 'published') return;
 const q = fin496(p.quality), rep = typeof rep27View326 === 'function' ? rep27View326() : fin496(s.creative27?.reputation);
 const mr0 = fin496(p.marketRoll), own = mr0 * 80 + rep * .1 + q * .1;
 const critics = cl496(q * .65 + fin496(p.criticsRoll) * 35, 0, 100), prevA = fin496(prev.audience);
 let target = own * (1 - S.pull) + (prevA + S.boost - S.tired * Math.max(0, sr.n - 2)) * S.pull;
 if (critics < S.letdown) target -= (S.letdown - critics) * S.letK;
 const mr = cl496((target - rep * .1 - q * .1) / 80, 0, 1);
 sr.adj = { own: Math.round(own), prevA, mr0, t: T };
 p.marketRoll = mr;
 if (p.route !== 'self' && prevA >= S.easeAud) { sr.adj.r0 = p.roll; p.roll = fin496(p.roll) * S.ease; }
}
function after496(p, T) {
 const sr = p.series496, adj = sr.adj, root = root496(p), a = fin496(p.audience), B = C496.back;
 const up = a >= adj.own, R = up ? X496.seriesUp : X496.seriesDown;
 let text = fill496(pick496(R[1], 'ser|' + p.id), { R: root.title, A: Math.round(a), B: adj.own });
 // 496 по проверке: книга своего издательства (house272, даже закрытого) — без отрезка, как у изданий 326 (eventsBook326).
 if (root && root !== p && root.status === 'published' && root.contract && !root.house272 &&
  a >= B.aud && !(root.seg326 || []).some(g => g.k === 'series' && g.n === sr.n)) {
  const total = Math.round(fin496(root.contract.total) * B.share * cl496(a / 100, 0, 1));
  if (total > 0) {
   (root.seg326 ??= []).push({ k: 'series', n: sr.n, t0: T + 1, m: B.months, total, cc: root.contract.country, paid: 0, last: T });
   text += fill496(X496.seriesBack, { R: root.title });
  }
 }
 sr.done = T;
 (p.history ??= []).push({ tick: T, text: fill496(X496.seriesLine, { N: sr.n, R: String(root.title).replace(/[«»]/g, '') }) });
 rec496(fill496(R[0], { T: p.title }), text);
}
if (B496.creativeMonth27) creativeMonth27 = function (...a) {
 const x = s?.creative27;
 if (!live496() || !x || !Array.isArray(x.projects) || !(x.last < s.clock.ticks)) return B496.creativeMonth27.apply(this, a);
 const T = s.clock.ticks, pre = [];
 for (const p of x.projects) {
  if (p.status === 'review' && T >= fin496(p.due) && fin496(p.series496?.n) >= 2 && !p.series496.adj && seqOf496(p)) {
   try { adjust496(p, T); if (p.series496.adj) pre.push(p); } catch (e) { console.error(e); }
  }
 }
 const out = B496.creativeMonth27.apply(this, a);
 for (const p of pre) {
  try {
   if (p.status === 'published' && p.released === T) after496(p, T);
   else delete p.series496.adj; // отказ издателя: при новой подаче бросок новый — интерес посчитаем заново
  } catch (e) { console.error(e); }
 }
 return out;
};

// ---------- 2. Встречи с читателями ----------
function here496(p) {
 const cc = s.country;
 return p?.contract?.country === cc || (p?.seg326 || []).some(g => g.k === 'tr' && g.tc === cc);
}
function meetBook496(t) {
 const M = C496.meet, lv = fameLv496(t);
 let best = null;
 for (const p of (typeof projects326 === 'function' ? projects326() : [])) {
  if (p.status !== 'published' || !here496(p)) continue;
  if (fin496(p.audience) < M.aud && lv < 1) continue;
  if (!best || fin496(p.audience) > fin496(best.audience)) best = p;
 }
 return best;
}
function meetWhy496(p, t = t496()) {
 const W = X496.meetWhy, M = C496.meet;
 if (!p || p.status !== 'published' || s.age < M.age) return W.weak;
 if (typeof heroAway416 === 'function' && heroAway416(t)) return W.away;
 if (typeof sickNow92 === 'function' && sickNow92()) return W.sick;
 if (!here496(p)) return W.where;
 if (fin496(p.audience) < M.aud && fameLv496(t) < 1) return W.weak;
 const last = fin496(s.books496?.meetT, -999);
 if (t - last < M.self) return fill496(W.gap, { D: typeof since436 === 'function' ? 'Снова можно ' + since436(last + M.self) : '' }).trim();
 return '';
}
function meetOpt496(p) {
 const why = meetWhy496(p);
 return { label: X496.meetBtn, disabled: !!why, why, hint: why || X496.meetBtnHint, fn: () => meetMenu496(p.id, null) };
}
function people496(n) { const f = typeof plural273 === 'function' ? plural273 : (n, a, b, c) => c; return n + ' ' + f(n, 'человек', 'человека', 'человек'); }
function meetKnown496() {
 return (s.people || []).filter(p => p.alive !== false && p.country === s.country && ['Знакомый', 'Знакомство', 'Друг'].includes(p.role)).length;
}
function meet496(id, kind, key) {
 const p = book326(id);
 if (!live496() || !p) return;
 const M = C496.meet, T = t496(), z = st496();
 z.meetT = T; z.n = fin496(z.n) + 1;
 const lv = fameLv496(T), aud = fin496(p.audience), u = h496('pp|' + key);
 const n = Math.max(2, Math.round((M.base + aud * M.k + lv * M.lv) * (.55 + .9 * u)));
 const grade = n >= M.good ? (kind === 'qa' ? 'qa' : 'good') : n <= M.few ? 'few' : 'small';
 const d = grade === 'qa' ? M.mood.qa : grade === 'good' ? M.mood.good : grade === 'small' ? M.mood.small : 0;
 s.mood = cl496(fin496(s.mood) + d, 0, 100);
 s.clock.fatigue = cl496(fin496(s.clock.fatigue) + M.fat, 0, 100);
 let text = fill496(pick496(X496.meetRec[grade], 'tx|' + key), { P: people496(n), T: String(p.title).replace(/[«»]/g, '') });
 if (grade === 'good' || grade === 'qa') {
  try { if (typeof reputation262 === 'function') { const R = reputation262('literature'); R.value = Math.min(3, fin496(R.value, 1) + M.rep * (3 - fin496(R.value, 1)) / 2); } } catch (e) { console.error(e); }
  if (h496('rp|' + key) < .5) text += ' ' + X496.meetRep;
 }
 const F = M.friend;
 if (kind === 'qa' && grade !== 'few' && h496('fr|' + key) < F.p && meetKnown496() < F.max) {
  const age = Math.round(cl496(s.age + (h496('fa|' + key) - .5) * 30, F.ageMin, F.ageMax));
  const city = city496();
  const q = calm496('fr|' + key, () => {
   const q = typeof socialPerson115 === 'function' ? socialPerson115('Знакомство', age, s.country, city) : person('Знакомство', age);
   s.people.push(q);
   try { enrichPerson(q); } catch (e) { console.error(e); }
   q.role = 'Знакомство'; q.country = s.country; q.city18 = city; q.read496 = { book: p.id, t: T };
   return q;
  });
  if (q) text += fill496(X496.meetFriend, { N: q.name }, q);
 }
 rec496(fill496(X496.meetTitle, { T: String(p.title).replace(/[«»]/g, '') }), text);
 save();
}
function meetView496(p, q) {
 const T = t496(), key = q ? 'inv|' + q.t : 'self|' + T, C = city496();
 const text = q ? fill496(pick496(X496.meetInvite, 'ix|' + q.t), { C, T: String(p.title).replace(/[«»]/g, '') })
  : fill496(X496.meetSelf, { C, T: String(p.title).replace(/[«»]/g, '') });
 const wrap = fn => () => { if (q) { if (s.pending[0] !== q) return; s.pending.shift(); } fn(); };
 const opts = [
  { label: X496.meetRead, noTry351: true, fn: wrap(() => meet496(p.id, 'read', key)) },
  { label: X496.meetQa, noTry351: true, fn: wrap(() => meet496(p.id, 'qa', key)) },
  { label: q ? X496.meetNo : X496.meetNoSelf, noTry351: true, fn: wrap(() => { save(); }) }
 ];
 return { title: fill496(X496.meetTitle, { T: String(p.title).replace(/[«»]/g, '') }), text, opts };
}
function show496(v) {
 if (typeof nextCard273 !== 'undefined') {
  nextCard273 = { kind: 'readers496', area: 'Книги', build: () => ({ rows: [], need: [], more: [], main: v.opts.slice(0, 2).map(o => o.label), foot: v.opts.slice(2).map(o => o.label), text: false, sub: v.text, mainSecondary: true, moreHint: '' }) };
  try { return show(v.title, '', v.opts); } finally { nextCard273 = null; }
 }
 return show(v.title, v.text, v.opts);
}
function meetMenu496(id, q) {
 const p = book326(id);
 if (!p || (!q && meetWhy496(p))) return false;
 return show496(meetView496(p, q));
}
function queued496() {
 const is = q => q?.type === 'readers496';
 return (s.pending || []).some(is) || (s.director277?.g?.held || []).some(h => is(h?.q));
}
function openWin496(q) {
 const skip = () => {
  s.pending.shift(); save();
  if (s.pending.length) return resolvePending();
  if (!$('#modal').open && typeof settleChoice === 'function') { window.__gateRestore277 = 1; try { settleChoice(); } finally { window.__gateRestore277 = 0; } return; }
  render();
 };
 const T = t496(), p = q && book326(q.book);
 if (!live496() || !p || p.status !== 'published' || T - fin496(q.t) > 3 || s.age < C496.meet.age ||
  (typeof heroAway416 === 'function' && heroAway416(T)) || (typeof sickNow92 === 'function' && sickNow92()) || !here496(p)) return skip();
 // 496 по проверке: лимит приглашений — при показе (правило 275.53): окно, которое шлюз отложил и которое устарело, не
 // считается. Пока окно в очереди или у шлюза, нового приглашения нет (queued496).
 if (q.shown496 == null) { q.shown496 = T; st496().inv = T; }
 return meetMenu496(p.id, q);
}
window.openWin496 = openWin496;
function invite496(z, T) {
 const M = C496.meet;
 if (s.age < M.age || T - fin496(z.inv, -999) < M.gap || T - fin496(z.meetT, -999) < M.gap) return;
 if (Array.isArray(s.pending) && s.pending.length || queued496()) return;
 if ((typeof heroAway416 === 'function' && heroAway416(T)) || (typeof sickNow92 === 'function' && sickNow92())) return;
 const p = meetBook496(T); if (!p) return;
 const lv = fameLv496(T);
 let pr = M.p + M.pAud * Math.max(0, fin496(p.audience) - M.aud) / 60 + M.pFame * lv;
 try { if (typeof freq277 === 'function') pr *= fin496(freq277('books496'), 1); } catch (e) {}
 if (!(h496('inv|' + T) < pr)) return;
 s.pending.push({ type: 'readers496', book: p.id, t: T });
}

// ---------- 3. Работы, которые можно показать ----------
function bizField496(b) {
 try { const k = typeof bzKind272 === 'function' ? bzKind272(b) : ''; return cfg421?.biz?.kind?.[k]?.[0] || 'business'; } catch (e) { return 'business'; }
}
function portfolio496(z, T) {
 const x = typeof path16 === 'function' ? path16() : null; if (!x?.experience) return;
 const P = x.experience.projects ??= [], S = z.show ??= {}, Y = C496.show.years;
 for (const b of [s.enterprise152, ...(Array.isArray(s.otherEnterprises168) ? s.otherEnterprises168 : [])]) {
  if (!b || b.status !== 'active' || b.opened159 == null) continue;
  const yrs = Math.floor((T - fin496(b.opened159, T)) / 12), key = 'b|' + (b.id || b.name) + '|' + yrs;
  if (yrs < 1 || yrs > Y || S[key] != null) continue;
  S[key] = T;
  // 496 по проверке: у дела название — b.title (b.name нет: строка выходила ««»: 2-й год»).
  P.push({ field: bizField496(b), title: fill496(X496.showBiz, { B: String(b.title || b.name || ''), N: yrs }), year: s.year, k496: 'biz' });
 }
 const c0 = s.practice343?.cur;
 if (c0 && fin496(c0.n) > 0 && c0.t0 != null) {
  const yrs = Math.floor((T - fin496(c0.t0, T)) / 12), key = 'p|' + c0.pid + '|' + c0.t0 + '|' + yrs;
  if (yrs >= 1 && yrs <= Y && S[key] == null) {
   const pr = typeof profession16 === 'function' ? profession16(c0.pid) : null;
   if (pr?.field) { S[key] = T; P.push({ field: pr.field, title: fill496(X496.showPrac, { B: pr.name || '', N: yrs }), year: s.year, k496: 'prac' }); }
  }
 }
}
function showRows496() { return (s?.path16?.experience?.projects || []).slice(-C496.show.max).reverse(); }
function showcase496() {
 const rows = showRows496(), F = typeof fields16 === 'object' ? fields16 : {};
 const own = rows.filter(r => r.k496), work = rows.filter(r => !r.k496);
 const fact = r => typeof fact20 === 'function' ? fact20(String(r.year || ''), r.title + (F[r.field]?.name ? ' · ' + F[r.field].name : '')) : null;
 if (typeof section20 === 'function') nextDetail20 = { sections: [...(work.length ? [section20(X496.showSec, work.map(fact))] : []), ...(own.length ? [section20(X496.showOwn, own.map(fact))] : [])] };
 return show(X496.showTitle, rows.length ? X496.showText : X496.showNone, [{ label: X496.showClose, fn: () => {} }]);
}
window.showcase496 = showcase496;
if (B496.workOverview58) workOverview58 = function (...a) {
 const h = B496.workOverview58.apply(this, a);
 try {
  if (typeof h !== 'string' || !s || s.dead || !on496()) return h;
  const n = (s.path16?.experience?.projects || []).length; if (!n) return h;
  return h + '<section class="card show496" data-card273><h3>' + X496.showTitle + '</h3><p>' + fill496(X496.showCard, { N: n }) + '</p>' +
   (typeof button16 === 'function' ? button16(X496.showBtn, 'showcase496()') : '') + '</section>';
 } catch (e) { console.error(e); return h; }
};

// ---------- карточка книги: продолжение, встреча, серия ----------
if (B496.bookMenu27) bookMenu27 = function (id, ...a) {
 const p = typeof book326 === 'function' ? book326(id) : null;
 if (!p || !live496()) return B496.bookMenu27.call(this, id, ...a);
 const showBase = show;
 show = function (title, text, opts = [], ...rest) {
  show = showBase;
  try {
   opts = (opts || []).slice();
   if (p.status === 'published') {
    const back = opts.findIndex(o => o?.label === 'Все проекты'), at = back >= 0 ? back : opts.length;
    opts.splice(at, 0, seqOpt496(p), meetOpt496(p));
   }
   const sec = nextDetail20?.sections, sr = p.series496;
   if (Array.isArray(sec) && sr && typeof section20 === 'function' && typeof fact20 === 'function' && (sr.n > 1 || p.seq496)) {
    const root = root496(p);
    sec.splice(Math.min(2, sec.length), 0, section20(X496.seriesRow, [fact20(X496.seriesRow, fill496(X496.seriesLine, { N: sr.n || 1, R: String(root.title).replace(/[«»]/g, '') }))]));
   }
  } catch (e) { console.error(e); }
  return showBase.call(this, title, text, opts, ...rest);
 };
 try { return B496.bookMenu27.call(this, id, ...a); } finally { show = showBase; }
};

// ---------- месяц ----------
function month496() {
 if (!live496()) return;
 const T = t496(), z = st496();
 if (z.mt === T) return;
 const first = z.mt < 0 && z.t0 === T;
 z.mt = T;
 portfolio496(z, T);
 if (!first) invite496(z, T);
}
if (B496.autonomousMonth) autonomousMonth = function (...a) {
 const out = B496.autonomousMonth.apply(this, a);
 try { month496(); } catch (e) { window.__err496 = String(e && e.stack || e); console.error(e); }
 return out;
};
if (B496.transformLife274) transformLife274 = function (F, O, ...r) {
 const out = B496.transformLife274.call(this, F, O, ...r);
 try { if (F && F !== O && F.books496) delete F.books496; } catch (e) {}
 return out;
};
