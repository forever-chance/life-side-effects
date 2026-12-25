'use strict';
// 522 «Кино и книги вместе».
//   1. Вкус спутника при выборе фильма: в афише 269 «Сходить в кино» / «Свидание в кино» из «Встреч · Имя» — у фильма
//      «Нина любит драмы» / «Нина такое не любит» / «смотрели вместе в 2031» (жанры человека — по зерну и его любимому
//      фильму 292; видны, если вы его знаете: доверие от 50 или живёте вместе). Только чтение.
//   2. «Смотрели вместе» и «наш» фильм: законченный поход в кино с человеком помнится (s.int522.wt); фильм любимого
//      жанра — тепло, нелюбимого — напряжение; первый фильм с партнёром или на свидании становится «нашим»
//      (s.int522.our) и возвращается в годовщину, в ссоре и при расставании, в карточке и в финале 309.
//   3. Полка прочитанного в профиле («Прочитано»: книги клубов 245, последние первыми) и строка «Наш фильм».
//   4. Подарки взрослым по вкусу (401): любимый фильм человека — подарком, если увлечения нет; подарок по любимому
//      (книга, фильм, артист) — ещё тепло и «Попали точно».
//   5. Своё кино не совпадает названием с премьерой 269: usedTitles2752 и сюжет полного метра 327 обходят названия
//      каталога и вымышленных премьер на 5 лет назад и 20 вперёд.
// Под navigator.webdriver ход жизни меняется только с window.__int522On. Отрисовка не пишет в s, Math.random не тратится,
// верхних let/var нет.

const B522 = {};
for (const k of ['finishTask', 'log', 'show', 'meetingList255', 'filmPicker269', 'heroRows27542', 'personBuild2731', 'items401', 'giftPick401',
 'usedTitles2752', 'storyFull327', 'facts309', 'transformLife274'])
 B522[k] = typeof window[k] === 'function' ? window[k] : null;
const C522 = cfg522, X522 = T522;
const Z522 = { comp: null, prem: null };

function on522() { try { return !(typeof navigator !== 'undefined' && navigator.webdriver) || !!window.__int522On; } catch (e) { return true; } }
function live522() { return typeof s !== 'undefined' && !!s && !s.dead && !!s.clock && on522(); }
function t522() { return s?.clock?.ticks ?? 0; }
function h522(k) { return typeof h2752 === 'function' ? h2752('522|' + k) : .5; }
function fin522(v, d = 0) { v = Number(v); return Number.isFinite(v) ? v : d; }
function pick522(list, key) { return list[Math.floor(h522(key) * list.length) % list.length]; }
function fill522(text, p, o = {}) {
 return String(text ?? '')
  .replace(/<([^<>|]*)\|([^<>|]*)>/g, (_, m, f) => p?.gender === 'f' ? f : m)
  .replace(/\{([A-Z])\}/g, (m, k) => o[k] == null ? m : String(o[k]));
}
function rel522(p, d) { const f = () => { try { rel(p, d); } catch (e) {} }; return typeof calm282 === 'function' ? calm282(f) : f(); }
function who522(id) { return (s?.people || []).find(p => p && p.id === id && p.alive !== false) || null; }
function film522(id) { try { if (/^G/.test(String(id)) && s?.films269?.seed == null) return null; return typeof filmById269 === 'function' ? filmById269(id) : null; } catch (e) { return null; } }
function fq522(f) { return f ? '«' + f.title + '»' : ''; }
function gw522(g) { return (typeof filmGenrePlural269 === 'object' && filmGenrePlural269[g]) || String(g || '').toLowerCase(); }
function amend522(e, add) {
 if (!e || !add) return;
 const old = String(e.text ?? ''); e.text = old + add;
 const cp = e.timeline88Id != null ? s.timeline88?.events?.[e.timeline88Id] : null; if (cp && cp.text === old) cp.text = e.text;
}

// ---------- Жанры человека (только чтение) ----------
function personGenres522(p) {
 const G = typeof filmGenrePlural269 === 'object' ? Object.keys(filmGenrePlural269) : [], like = [], no = [];
 if (!p || !G.length) return { like, no };
 try { const f = typeof personFav292 === 'function' ? personFav292(p).film : null; if (f?.genre && G.includes(f.genre)) like.push(f.genre); } catch (e) {}
 const pool = fin522(p.age, 30) < 12 ? ['Анимация', 'Приключения', 'Комедия', 'Фэнтези'] : G;
 const ord = pool.map(g => [h522('g|' + p.id + '|' + g), g]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
 for (const g of ord) { if (like.length >= 2) break; if (!like.includes(g)) like.push(g); }
 const rest = G.map(g => [h522('n|' + p.id + '|' + g), g]).sort((a, b) => a[0] - b[0]).map(x => x[1]).filter(g => !like.includes(g) && g !== 'Анимация');
 if (rest.length) no.push(rest[0]);
 return { like, no };
}
function knows522(p) {
 if (!p || p.alive === false) return false;
 if (fin522(p.inner?.trust) >= C522.know) return true;
 try { return typeof livesWith75 === 'function' ? !!livesWith75(p) : !!p.cohabit; } catch (e) { return false; }
}
function taste522(p, genre) { const G = personGenres522(p); return G.like.includes(genre) ? 'like' : G.no.includes(genre) ? 'no' : null; }
function wt522(pid) { return Array.isArray(s?.int522?.wt?.[pid]) ? s.int522.wt[pid] : []; }

// ---------- 1. Спутник в афише ----------
if (B522.show) show = function (title, ...r) {
 try { if (Z522.comp && !window.__filmPicking269 && title !== 'Дружеские встречи' && title !== 'Свидания') Z522.comp = null; } catch (e) {}
 return B522.show.call(this, title, ...r);
};
if (B522.meetingList255) meetingList255 = function (id, ...r) {
 Z522.comp = id;
 try { return B522.meetingList255.call(this, id, ...r); } finally { Z522.comp = id; }
};
function comp522(o) {
 if (!on522() || !s || !Z522.comp || !o || !['Сходить в кино', 'Свидание в кино'].includes(o.title)) return null;
 return who522(Z522.comp);
}
if (B522.filmPicker269) filmPicker269 = function (o, done, ...a) {
 const p = comp522(o);
 if (!p) return B522.filmPicker269.call(this, o, done, ...a);
 const known = knows522(p), seen = wt522(p.id).map(([id, t]) => [film522(id), t]).filter(x => x[0]);
 const real = show;
 show = function (title, text, opts, ...x) {
  show = real;
  try {
   if (Array.isArray(opts)) for (const op of opts) {
    if (!op || typeof op.label !== 'string') continue;
    const m = /^«(.+)» \((\d+)\)$/.exec(op.label); if (!m) continue;
    const add = [], genre = String(op.hint || '').split(' · ')[0];
    const w = seen.find(([f]) => f.title === m[1] && String(f.year) === m[2]);
    if (w) add.push(fill522(X522.seen, p, { Y: typeof cal278 === 'function' ? (cal278(w[1])?.year ?? s.year) : s.year }));
    if (known) { const k = taste522(p, genre); if (k === 'like') add.push(fill522(X522.likes, p, { N: p.name, G: gw522(genre) })); else if (k === 'no') add.push(fill522(X522.noLike, p, { N: p.name })); }
    if (add.length) op.hint = add.join(' · ') + ' · ' + (op.hint || '');
   }
  } catch (e) { console.error(e); }
  return real.call(this, title, text, opts, ...x);
 };
 try { return B522.filmPicker269.call(this, o, done, ...a); } finally { show = real; }
};

// ---------- 2. Смотрели вместе, «наш» фильм ----------
function st522() { return s.int522 && s.int522.v === 522 ? s.int522 : (s.int522 = { v: 522, wt: {}, our: {} }); }
function cinema522(t) { return t && (t.kind === 'meeting53' && ['cinema', 'dateCinema255'].includes(t.meeting53) || t.kind === 'teenDate54' && t.teenKind54 === 'cinema'); }
if (B522.finishTask) finishTask = function (t, ...a) {
 if (!t || !s || s.dead || !on522() || !cinema522(t) || t.state === 'completed' || t.state === 'cancelled') return B522.finishTask.call(this, t, ...a);
 const x = s.films269, r0 = x?.recent?.[0] ?? null, n0 = x?.seen ? Object.values(x.seen).reduce((n, v) => n + fin522(v), 0) : 0, head = s.log?.[0];
 const out = B522.finishTask.call(this, t, ...a);
 try {
  if (t.state !== 'completed' || s.dead) return out;
  const y = s.films269, n1 = y?.seen ? Object.values(y.seen).reduce((n, v) => n + fin522(v), 0) : 0;
  if (!y || !(n1 > n0 || y.recent?.[0] !== r0)) return out;
  const f = film522(y.recent[0]), p = who522(t.person53 || t.person54);
  if (!f || !p) return out;
  const z = st522(), tk = t522(), L = (z.wt[p.id] ??= []);
  L.push([f.id, tk]); while (L.length > C522.keep) L.shift();
  let e = null; for (const q of s.log || []) { if (q === head) break; if (String(q.text || '').includes(fq522(f))) { e = q; break; } }
  let add = '';
  const k = taste522(p, f.genre);
  if (k === 'like') { rel522(p, { affection: C522.like.aff }); add += fill522(pick522(X522.likeAdd, 'l|' + t.id), p, { N: p.name }); }
  else if (k === 'no') { rel522(p, { strain: C522.no.strain }); add += fill522(pick522(X522.noAdd, 'n|' + t.id), p, { N: p.name }); }
  const P = typeof currentPartner === 'function' ? currentPartner() : null;
  if (!z.our[p.id] && (P && P.id === p.id || t.meeting53 === 'dateCinema255')) { z.our[p.id] = { f: f.id, t: tk }; add += fill522(X522.ourAdd, p); }
  if (e && add && !e.v522) { e.v522 = 1; amend522(e, add); }
 } catch (e) { console.error(e); }
 return out;
};
function ourBy522(name) {
 const z = s?.int522; if (!z?.our) return null;
 for (const [pid, o] of Object.entries(z.our)) { const p = (s.people || []).find(q => q && q.id === pid); if (p && p.name === name) { const f = film522(o.f); if (f) return { p, f }; } }
 return null;
}
if (B522.log) log = function (title, text, ...r) {
 const head = s?.log?.[0], out = B522.log.call(this, title, text, ...r);
 try {
  if (!on522() || !s?.int522?.our) return out;
  const e = s.log?.[0]; if (!e || e === head || e.our522) return out;
  const T = String(e.title || '');
  let m = /^Годовщина(?: свадьбы)? · (.+?) · /.exec(T), kind = 'anniv';
  if (!m) { m = /^Ссора · (.+)$/.exec(T); kind = 'quarrel'; }
  if (!m) { m = /^Расставание · (.+)$/.exec(T); kind = 'breakup'; }
  if (!m) return out;
  const o = ourBy522(m[1]); if (!o) return out;
  const key = kind + '|' + o.p.id + '|' + t522();
  if (kind === 'anniv' && h522(key) >= C522.our.anniv) return out;
  if (kind === 'quarrel' && h522(key) >= C522.our.quarrel) return out;
  const tx = kind === 'breakup' ? X522.breakup : pick522(X522[kind], key + '|t');
  e.our522 = 1; amend522(e, fill522(tx, o.p, { F: fq522(o.f) }));
 } catch (err) { console.error(err); }
 return out;
};

// ---------- 3. Профиль: полка прочитанного, «наш» фильм ----------
function shelf522() {
 try {
  if (typeof heroItems292 !== 'function') return null;
  const L = heroItems292('books').slice().sort((a, b) => fin522(b.l, -1) - fin522(a.l, -1));
  if (!L.length) return null;
  const names = L.slice(0, C522.shelf).map(x => typeof favShort292 === 'function' ? favShort292('books', x.id) : '').filter(Boolean);
  const n = L.length, w = n % 10 === 1 && n % 100 !== 11 ? 'книга' : [2, 3, 4].includes(n % 10) && ![12, 13, 14].includes(n % 100) ? 'книги' : 'книг';
  return n + ' ' + w + ': ' + names.join(', ') + (n > names.length ? fill522(X522.shelfMore, null, { X: n - names.length }) : '');
 } catch (e) { return null; }
}
if (B522.heroRows27542) heroRows27542 = function (...a) {
 const rows = B522.heroRows27542.apply(this, a);
 try {
  if (on522() && Array.isArray(rows) && fin522(s?.age) >= 6) {
   const sh = shelf522(); if (sh) rows.push([esc(X522.rows.shelf), esc(sh)]);
   const P = typeof currentPartner === 'function' ? currentPartner() : null, o = P ? s.int522?.our?.[P.id] : null, f = o ? film522(o.f) : null;
   if (f) rows.push([esc(X522.rows.our), esc(fq522(f) + ' (' + f.year + ') · ' + P.name)]);
  }
 } catch (e) { console.error(e); }
 return rows;
};
if (B522.personBuild2731) personBuild2731 = function (p, ...a) {
 const card = B522.personBuild2731.call(this, p, ...a);
 try {
  if (on522() && card && p && p.alive !== false && Array.isArray(card.more)) {
   const parts = [], seen = [...new Set(wt522(p.id).map(([id]) => id))].map(film522).filter(Boolean).slice(-4).reverse();
   if (seen.length) parts.push(fill522(X522.card.seen, p, { X: seen.map(fq522).join(', ') }));
   const o = s.int522?.our?.[p.id], f = o ? film522(o.f) : null; if (f) parts.push(fill522(X522.card.our, p, { F: fq522(f) }));
   if (knows522(p) && (p.age ?? 0) >= 6) { const G = personGenres522(p); if (G.like.length) parts.push(fill522(X522.card.likes, p, { G: G.like.map(gw522).join(', ') })); if (G.no.length) parts.push(fill522(X522.card.no, p, { G: G.no.map(gw522).join(', ') })); }
   if (parts.length) card.more.push({ title: X522.card.title, text: parts.join(' ') });
  }
 } catch (e) { console.error(e); }
 return card;
};

// ---------- 4. Подарки по вкусу (401) ----------
function favFilm522(p) { try { if (fin522(p?.age) < 12 || fin522(p?.inner?.trust) < 50 || typeof personFav292 !== 'function') return ''; const f = personFav292(p).film; return f ? fq522(f) : ''; } catch (e) { return ''; } }
function favTags522(p) {
 const out = [];
 try {
  if (fin522(p?.age) < 12 || fin522(p?.inner?.trust) < 50 || typeof personFav292 !== 'function') return out;
  const F = personFav292(p);
  if (F.film) out.push(fq522(F.film));
  if (F.book && typeof favShort292 === 'function') out.push(favShort292('books', F.book.id));
  if (F.artist && typeof favShort292 === 'function') out.push(favShort292('artists', F.artist.id));
 } catch (e) {}
 return out.filter(Boolean);
}
if (B522.items401) items401 = function (e, m, far, ...a) {
 const out = B522.items401.call(this, e, m, far, ...a);
 try {
  if (on522() && out && e?.p && typeof band401 === 'function' && band401(e, m) === 'adult' && out.hobby && out.hobby.gen) {
   const F = favFilm522(e.p);
   if (F && typeof fill361 === 'function') out.hobby = { item: fill361(X522.giftFilm, e.p, { F }), gen: false };
  }
 } catch (err) { console.error(err); }
 return out;
};
if (B522.giftPick401) giftPick401 = function (c, kind, ...a) {
 if (!on522() || !s) return B522.giftPick401.call(this, c, kind, ...a);
 let p = null, item = '', head = s.log?.[0];
 try { const e = typeof find401 === 'function' ? find401(c) : null; p = e?.p || null; if (e) item = (opts401(e, c.m, far401(e, c)).find(o => o.kind === kind) || {}).item || ''; } catch (err) { p = null; }
 const out = B522.giftPick401.call(this, c, kind, ...a);
 try {
  if (out === true && p && item && c.m !== 'kid') {
   const tags = favTags522(p);
   if (tags.some(x => item.includes(x))) {
    rel522(p, { affection: C522.gift.aff });
    let e = null; for (const q of s.log || []) { if (q === head) break; if (String(q.text || '').includes(p.name)) { e = q; break; } }
    if (e && !e.gift522) { e.gift522 = 1; amend522(e, fill522(X522.giftHit, p, { N: p.name })); }
   }
  }
 } catch (err) { console.error(err); }
 return out;
};

// ---------- 5. Своё кино — не названием премьеры ----------
function premTitles522() {
 const now = typeof filmNow269 === 'function' ? filmNow269() : 0, seed = s?.films269?.seed;
 const key = (seed ?? '-') + '|' + now;
 if (Z522.prem && Z522.prem.key === key) return Z522.prem.set;
 const set = new Set();
 try { if (typeof filmCatalog269 !== 'undefined') for (const f of filmCatalog269) set.add(f.title); } catch (e) {}
 try {
  if (seed != null && typeof futureSlot269 === 'function' && typeof futureTitle269 === 'function' && typeof filmStories269 !== 'undefined' && filmStories269.length) {
   const a = futureSlot269(Math.max(FUTURE_FROM269, now - C522.titles.back)), b = futureSlot269(Math.max(FUTURE_FROM269, now + C522.titles.ahead));
   for (let n = a; n < b; n++) set.add(futureTitle269(n));
  }
 } catch (e) { console.error(e); }
 Z522.prem = { key, set };
 return set;
}
if (B522.usedTitles2752) usedTitles2752 = function (...a) {
 const used = B522.usedTitles2752.apply(this, a);
 try { if (on522() && s && used instanceof Set) for (const x of premTitles522()) used.add(x); } catch (e) { console.error(e); }
 return used;
};
if (B522.storyFull327) storyFull327 = function (key, ...a) {
 const r = B522.storyFull327.call(this, key, ...a);
 try {
  if (!on522() || !r || !r.title) return r;
  const P = premTitles522(); if (!P.has(r.title)) return r;
  const row = typeof storyEntries189 !== 'undefined' ? storyEntries189.find(x => x[0] === r.id) : null;
  const titles = row ? (typeof storyTitles269 === 'function' ? storyTitles269(row) : row[5]) : [];
  const alt = [...titles, ...(row ? row[5] : [])].find(x => x && !P.has(x));
  if (alt) return { ...r, title: alt };
  // Все названия сюжета заняты премьерами — другой сюжет полного метра со свободным названием.
  const used = new Set(s.films269?.projects || []);
  const rows = typeof storyEntries189 !== 'undefined' ? storyEntries189.filter(x => x[1] === 'film' && x[3] === 'full' && !used.has(x[0]) && x[0] !== r.id) : [];
  for (const x of rows.map(x => [h522('st|' + key + '|' + x[0]), x]).sort((a, b) => a[0] - b[0]).map(y => y[1])) {
   const tt = (x[5] || []).find(v => v && !P.has(v));
   if (tt) return { id: x[0], title: tt, synopsis: x[4] };
  }
 } catch (e) { console.error(e); }
 return r;
};

// ---------- Финал 309, наследник ----------
if (B522.facts309) facts309 = function (L, ...rest) {
 const out = B522.facts309.call(this, L, ...rest);
 try {
  const our = L?.H?.int522?.our;
  if (!L?.child && Array.isArray(out) && our) {
   const best = Object.entries(our).sort((a, b) => fin522(b[1].t) - fin522(a[1].t))[0];
   const p = best ? (L.H.people || []).find(q => q && q.id === best[0]) : null;
   let f = null; try { f = best && typeof filmById269 === 'function' && !/^G/.test(best[1].f) ? filmById269(best[1].f) : null; } catch (e) { f = null; }
   if (p && f) {
    const text = fill522(X522.fact, p, { N: p.name, F: fq522(f) });
    out.push({ k: 'our522', v: 1, score: .85, text: typeof f309cap === 'function' ? f309cap(text) : text });
    out.sort((x, q) => q.score - x.score || String(x.k).localeCompare(String(q.k)));
   }
  }
 } catch (e) { console.error(e); }
 return out;
};
if (B522.transformLife274) transformLife274 = function (F, O, ...r) {
 const out = B522.transformLife274.call(this, F, O, ...r);
 try { if (F && F !== O && F.int522) delete F.int522; } catch (e) {}
 return out;
};
