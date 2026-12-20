'use strict';
// Сборка 292 «Концерты и любимое» (просьба владелицы 90, owner-requests-2511.md; данные — concerts292-data.js,
// tools/concerts292_build.py из docs/plans/concerts). Подключается после twins287.js, последним перед bootstrap61.js.
//
// 1. Концерты месяца в городе героя: настоящие артисты по своим гастролям (ярус города, масштаб, сезон, годы
//    активности; мировые звёзды — 1–2 даты в год в городах A и B) и вымышленные до квоты яруса (A 5, B 3, C 2–3).
//    Вымышленный артист — только id (X<страна><номер>): имя, жанр и годы считаются по зерну жизни (h2752), как
//    вымышленные премьеры 269, в сохранение имя не пишется. Про настоящих людей — только факт концерта.
// 2. «Сходить на концерт» (новая дружеская встреча, с 14 лет), «Свидание на концерте», приглашение «… зовёт на
//    концерт» и «Сходить на концерт» в увлечении «Музыка» — выбор концерта, как афиша кино 269 и выставки 277m:
//    точная подпись → окно выбора → выбор в задаче (t.concert292); без выбора — концерт по зерну в день встречи.
//    Билет — по масштабу и стране (ticket292), его же и списывает startTask05 (startCostRatio задачи).
// 3. Итог встречи — по вкусу героя и спутника (музыкальные вкусы дописаны в tastes27522) через settle277m:
//    исход outcome277m, строки сцены и итога, «не задалось» из-за музыки, подарок, тёплая деталь года.
// 4. «Любимое»: в профиле героя — до 3 фильмов, 3 книг, 3 артистов из прожитого (просмотры, книжный клуб,
//    концерты), подростковое со временем уходит, одно «со школы» может остаться; у людей — своё (по зерну, вкусам,
//    возрасту), видно с доверия 50; совпадение — примечание в карточке, повод для разговора и чуть лучший итог встречи.
// Случайные числа игры не тратятся; отрисовка ничего не пишет в сохранение.

const C292 = typeof concert292Data === 'object' ? concert292Data : null;
const concertBase292 = {
  show, task16, finishTask,
  startTask05: typeof startTask05 === 'function' ? startTask05 : null,
  filmSeen269: typeof filmSeen269 === 'function' ? filmSeen269 : null,
  withFilm2755: typeof withFilm2755 === 'function' ? withFilm2755 : null,
  kindShort2755: typeof kindShort2755 === 'function' ? kindShort2755 : null,
  dateLine2755: typeof dateLine2755 === 'function' ? dateLine2755 : null,
  choiceCtx277m: typeof choiceCtx277m === 'function' ? choiceCtx277m : null,
  outcome277m: typeof outcome277m === 'function' ? outcome277m : null,
  sceneLine277m: typeof sceneLine277m === 'function' ? sceneLine277m : null,
  tierLine277m: typeof tierLine277m === 'function' ? tierLine277m : null,
  badLine277m: typeof badLine277m === 'function' ? badLine277m : null,
  giftLine277m: typeof giftLine277m === 'function' ? giftLine277m : null,
  talkLine277m: typeof talkLine277m === 'function' ? talkLine277m : null,
  warm277m: typeof warm277m === 'function' ? warm277m : null,
  heroRows27542: typeof heroRows27542 === 'function' ? heroRows27542 : null,
  personBuild2731: typeof personBuild2731 === 'function' ? personBuild2731 : null,
};

// ---------- общие помощники ----------
function h292(key) { return typeof h2752 === 'function' ? h2752('292|' + key) : 0.5; }
function int292(key) { return Math.floor(h292(key) * 4294967296) >>> 0; }
function pick292(list, key) { return list && list.length ? list[int292(key) % list.length] : undefined; }
function wpick292(pairs, key) {
  const tot = pairs.reduce((a, [, w]) => a + w, 0); if (!(tot > 0)) return pairs.length ? pairs[pairs.length - 1][0] : undefined;
  let r = h292(key) * tot;
  for (const [k, w] of pairs) { r -= w; if (r < 0) return k; }
  return pairs[pairs.length - 1][0];
}
function g292(p, m, f) { return p && p.gender === 'f' ? f : m; }
function seed292() { return (typeof s !== 'undefined' && s && s.visualSeed33) || '-'; }
function ym292() { return s.year * 12 + (s.clock?.month ?? 0); }
function genre292(g, i = 1) { return C292?.genres?.[g]?.[i] || ''; }
function venue292(sc, i = 1) { return C292?.venues?.[sc]?.[i] || ''; }
function given292(p) { return typeof given27536 === 'function' ? given27536(p) : (p?.givenName166 || String(p?.name || '').split(' ')[0]); }
function ageAt292(tick) { return Number.isFinite(tick) && Number.isFinite(s.clock?.ticks) ? s.age - (s.clock.ticks - tick) / 12 : 99; }

// ---------- города и ярусы ----------
function tier292(cc, city) {
  const t = C292?.tiers?.[cc]?.[city];
  if (t) return t;
  return 'C';  // город без яруса в данных — малый
}
function gameCities292(cc) { return typeof cities === 'object' && cities && Array.isArray(cities[cc]) ? cities[cc] : []; }
function cities292(cc) {
  const out = [...Object.keys(C292?.tiers?.[cc] || {})];
  for (const c of gameCities292(cc)) if (!out.includes(c)) out.push(c);
  return out;
}
function near292(a, b) { return (C292.tour.regions || []).some(r => r.includes(a) && r.includes(b)); }
function season292(key, ok = () => true) {
  const w = C292.tour.season.map((x, m) => [m, ok(m) ? x : 0]);
  return w.some(([, x]) => x > 0) ? wpick292(w, key) : null;
}

// ---------- артисты ----------
const artists292 = (C292?.artists || []).map(r => ({ id: r[0], name: r[1], cc: r[2], origin: r[3], world: !!r[4], genre: r[5], start: r[6], last: r[7], scale: r[8], intl: !!r[9], real: true }));
const artistById292 = new Map(artists292.map(a => [a.id, a]));
const black292 = new Set(C292?.black || []);

// Вымышленный артист: тот же алгоритм, что docs/plans/concerts/gen.py, на h2752 (зерно жизни).
function fictRoots292() { return C292?.roots; }
function fictLang292(cc, k) { return wpick292((fictRoots292().country_lang[cc] || [['en', 1]]).map(x => [x[0], x[1]]), k + 'L'); }
function fictGenre292(cc, n) {
  const R = fictRoots292(), mix = { ...R.genre_base };
  for (const [g, w] of Object.entries(R.genre_extra[cc] || {})) mix[g] = (mix[g] || 0) + w;
  return wpick292(Object.entries(mix), 'fx|' + cc + '|' + n + '|G');
}
function fictNoun292(g, key) { const x = pick292(g.nouns, key); return String(x).includes(':') ? String(x).split(':') : [x, null]; }
function fictAdj292(g, gender, key) {
  const f = String(pick292(g.adjs, key)).split('/');
  if (!g.gendered || f.length === 1) return f[0];
  const i = { m: 0, f: 1, n: 2 }[gender] ?? 0;
  return f[Math.min(i, f.length - 1)];
}
function fictName292(cc, n, genre) {
  const R = fictRoots292(), k = 'fx|' + cc + '|' + n, lg = fictLang292(cc, k), g = R.groups[lg] || R.groups.en;
  let pat = wpick292(Object.entries(R.genre_patterns[genre] || { solo: 1 }), k + 'P');
  if (pat === 'the' && (!g.the || (lg !== 'en' && lg !== 'za'))) pat = 'band2';
  const [n1, g1] = fictNoun292(g, k + 'n1'), [n2] = fictNoun292(g, k + 'n2');
  const first = pick292(g.firsts, k + 'f'), last = pick292(g.lasts, k + 'l'), first2 = pick292(g.firsts, k + 'f2');
  let out;
  if (pat === 'solo') out = first + ' ' + last;
  else if (pat === 'stage') out = first + ' ' + n1;
  else if (pat === 'duo') out = first !== first2 ? first + ' ' + g.and + ' ' + first2 : first + ' ' + g.and + ' ' + pick292(g.firsts, k + 'f3');
  else if (pat === 'band2') { const a = fictAdj292(g, g1, k + 'a'); out = g.adj_after ? n1 + ' ' + a : a + ' ' + n1; }
  else if (pat === 'band3') out = n1 !== n2 ? (int292(k + 'b') % 2 ? n1 + ' ' + g.and + ' ' + n2 : n1 + ' ' + n2) : n1 + ' ' + g.and + ' ' + String(pick292(g.nouns, k + 'n3')).split(':')[0];
  else if (pat === 'the') { const pl = /(s|sh|ch|x)$/.test(n1) ? n1 + 'es' : n1 + 's'; out = String(g.the).replace('{n}s', pl).replace('{n}', n1); }
  else if (pat === 'ens') out = String(g.ens).replace('{last}', last).replace('{noun}', n1);
  else if (pat === 'dj') { const t = pick292(g.dj, k + 'dj'); out = String(t).replace('{n}', n1).replace('{d}', String(10 + int292(k + 'd') % 90)).replace('{first}', first); }
  else if (pat === 'idol') { const w = pick292(g.idol, k + 'i'); out = int292(k + 'i2') % 2 ? w : w + ' ' + (1 + int292(k + 'i3') % 9); }
  else out = first + ' ' + last;
  return out;
}
// Годы и «уровень» вымышленного: начало 2005…2114, 10–30 лет на сцене; уровень — где он на шкале масштаба яруса.
function fict292(cc, n) {
  if (!C292 || !countries[cc]) return null;
  const genre = fictGenre292(cc, n), start = 2005 + Math.floor(h292('fx|' + cc + '|' + n + '|st') * 110);
  return { id: 'X' + cc + n, cc, n, genre, name: fictName292(cc, n, genre), start, last: start + 10 + Math.floor(h292('fx|' + cc + '|' + n + '|ln') * 21),
    lvl: h292('fx|' + cc + '|' + n + '|lv'), real: false, world: false, origin: '' };
}
// Пул страны: 240 номеров с разными именами, без имён настоящих артистов. Кэш — на зерно жизни.
const fictPools292 = new Map();
function fictPool292(cc) {
  const key = seed292() + '|' + cc;
  if (fictPools292.has(key)) return fictPools292.get(key);
  const seen = new Set(), out = [];
  for (let n = 0; n < 1500 && out.length < 240; n++) {
    const a = fict292(cc, n); if (!a) break;
    const low = a.name.toLowerCase();
    if (seen.has(low) || black292.has(low)) continue;
    seen.add(low); out.push(a);
  }
  fictPools292.set(key, out);
  return out;
}
function artist292(id) {
  if (!id) return null;
  if (artistById292.has(id)) return artistById292.get(id);
  const m = /^X([a-z]{2})(\d+)$/.exec(String(id));
  return m ? fict292(m[1], +m[2]) : null;
}
function fictScale292(a, tier) {
  const tab = fictRoots292().scale_by_tier[tier] || { club: 1 }, tot = Object.values(tab).reduce((x, y) => x + y, 0);
  let r = a.lvl * tot, sc = 'club';
  for (const [k, w] of Object.entries(tab)) { sc = k; r -= w; if (r < 0) break; }
  return a.genre === 'idol' && sc === 'club' ? 'hall' : sc;
}

// ---------- гастроли ----------
// Месяцы выступлений настоящего артиста в городе за год (без учёта прошлого года): 0–2 даты, не ближе 6 месяцев.
function realRaw292(a, cc, city, tier, Y) {
  if (Y < a.start || Y > a.last) return [];
  const T = C292.tour;
  let E;
  if (a.cc === cc) E = T.home[a.scale]?.[tier] || 0;  // мировой артист в своей стране — как местный
  else if (a.world) return [];
  else {
    if (tier === 'C' || !['arena', 'stadium'].includes(a.scale)) return [];
    // соседи по языку и региону — ×0,12; далёкая страна — ×0,03 и только тем, кого там могут знать (поют по-английски,
    // электроника, джаз, классика): сертанежу в Москве и тайский рок в Сеуле не гастролируют
    const near = near292(a.cc, cc);
    if (!near && !a.intl) return [];
    E = (T.home[a.scale]?.[tier] || 0) * (near ? T.near : T.far);
  }
  if (!(E > 0)) return [];
  const gate = T.gate[a.scale] ?? 1;
  if (h292('tour|' + a.id + '|' + Y) >= gate) return [];  // год без тура (у артиста целиком, во всех городах)
  const e = E / gate;
  const n = Math.min(2, Math.floor(e) + (h292('n|' + a.id + '|' + city + '|' + Y) < e % 1 ? 1 : 0));
  if (!n) return [];
  const m1 = season292('m1|' + a.id + '|' + city + '|' + Y), out = [m1];
  if (n > 1) { const m2 = season292('m2|' + a.id + '|' + city + '|' + Y, m => Math.abs(m - m1) >= T.gap); if (m2 != null) out.push(m2); }
  return out.sort((x, y) => x - y);
}
// Мировой гастролёр в чужой стране: заезжает с вероятностью по масштабу, 1–2 даты только в A и B (B — с весом 0,35).
const worldCache292 = new Map();
function worldRaw292(a, cc, Y) {
  if (!a.world || a.cc === cc || Y < a.start || Y > a.last) return [];
  const key = seed292() + '|' + a.id + '|' + cc + '|' + Y;
  if (worldCache292.has(key)) return worldCache292.get(key);
  const T = C292.tour, out = [];
  if (h292('wv|' + a.id + '|' + cc + '|' + Y) < (T.world[a.scale] ?? 0.5)) {
    const pool = cities292(cc).map(c => [c, tier292(cc, c)]).filter(([, t]) => t === 'A' || t === 'B').map(([c, t]) => [c, t === 'A' ? 1 : T.worldB]);
    if (pool.length) {
      const c1 = wpick292(pool, 'wc1|' + a.id + '|' + cc + '|' + Y), m1 = season292('wm1|' + a.id + '|' + cc + '|' + Y);
      out.push({ city: c1, m: m1 });
      if (h292('wn|' + a.id + '|' + cc + '|' + Y) < 0.5) {
        const rest = pool.filter(([c]) => c !== c1);
        if (rest.length) out.push({ city: wpick292(rest, 'wc2|' + a.id + '|' + cc + '|' + Y), m: season292('wm2|' + a.id + '|' + cc + '|' + Y) });
        else { const m2 = season292('wm2|' + a.id + '|' + cc + '|' + Y, m => Math.abs(m - m1) >= T.gap); if (m2 != null) out.push({ city: c1, m: m2 }); }
      }
    }
  }
  if (worldCache292.size > 4000) worldCache292.clear();
  worldCache292.set(key, out);
  return out;
}
function rawMonths292(a, cc, city, tier, Y) {
  return a.world && a.cc !== cc ? worldRaw292(a, cc, Y).filter(d => d.city === city).map(d => d.m).sort((x, y) => x - y) : realRaw292(a, cc, city, tier, Y);
}
// Выступления настоящих артистов в городе за год: первая дата года выпадает, если до последней прошлогодней меньше 6 месяцев.
const yearCache292 = new Map();
function realYear292(cc, city, Y) {
  const key = seed292() + '|' + cc + '|' + city + '|' + Y;
  if (yearCache292.has(key)) return yearCache292.get(key);
  const tier = tier292(cc, city), gap = C292.tour.gap, out = [];
  for (const a of artists292) {
    if (Y < a.start || Y > a.last) continue;
    const ms = rawMonths292(a, cc, city, tier, Y);
    if (!ms.length) continue;
    const prev = rawMonths292(a, cc, city, tier, Y - 1), lastPrev = prev.length ? prev[prev.length - 1] - 12 : -99;
    for (const m of ms) if (m - lastPrev >= gap) out.push({ a, m });
  }
  if (yearCache292.size > 400) yearCache292.clear();
  yearCache292.set(key, out);
  return out;
}
// Концерт: артист + город + месяц. Масштаб настоящего — его собственный, вымышленного — по ярусу города.
function concertOf292(a, cc, city, ym) {
  if (!a) return null;
  const tier = tier292(cc, city), scale = a.real ? a.scale : fictScale292(a, tier);
  const foreign = a.real && a.cc !== cc;
  return { aid: a.id, real: a.real, name: a.name, genre: a.genre, scale, world: a.world, foreign, origin: a.origin || (foreign && countries[a.cc] ? countries[a.cc].name : ''),
    cc, city, ym, r: ticket292(scale, foreign) };
}
// Концерты месяца в городе: настоящие (не больше 6) и вымышленные до квоты яруса (A 4–6, B 2–4, C 2–3).
function concertsMonth292(cc, city, ym) {
  if (!C292 || !countries[cc] || !city) return [];
  const Y = Math.floor(ym / 12), M = ym % 12, tier = tier292(cc, city), T = C292.tour;
  const real = realYear292(cc, city, Y).filter(x => x.m === M).map(x => x.a)
    .sort((a, b) => h292('ord|' + a.id + '|' + city + '|' + ym) - h292('ord|' + b.id + '|' + city + '|' + ym)).slice(0, T.maxReal);
  const q = T.quota[tier] || [2], target = q[Math.floor(h292('q|' + cc + '|' + city + '|' + ym) * q.length) % q.length];
  const out = real.map(a => concertOf292(a, cc, city, ym));
  const need = Math.max(0, target - out.length);
  if (need) {
    // Вымышленный артист играет в городе в «свои» месяцы: (месяц + сдвиг) кратно 6 — не чаще раза в полгода.
    const fx = fictPool292(cc).filter(a => a.start <= Y && Y <= a.last && (ym + Math.floor(h292('off|' + a.id + '|' + city) * T.gap)) % T.gap === 0)
      .sort((a, b) => h292('fo|' + city + '|' + ym + '|' + a.id) - h292('fo|' + city + '|' + ym + '|' + b.id));
    for (const a of fx.slice(0, need)) out.push(concertOf292(a, cc, city, ym));
  }
  return out;
}
function cityNow292() { try { return residenceCity(); } catch (e) { return gameCities292(s.country)[0] || ''; } }
function concertsNow292() { return concertsMonth292(s.country, cityNow292(), ym292()); }
function concertById292(aid, cc, city, ym) { const a = artist292(aid); return a ? concertOf292(a, cc || s.country, city || cityNow292(), Number.isFinite(ym) ? ym : ym292()) : null; }

// ---------- билет ----------
// Доля годовых расходов страны (c().cost — та же база, что у всех встреч); гастролёр из другой страны дороже.
function ticket292(scale, foreign) { const T = C292?.ticket || {}; return (T[scale] || T.hall || 0.0025) * (foreign ? (T.tour || 1) : 1); }
function price292(con) { return c().cost * (con?.r || 0); }
function priceRange292(list = concertsNow292()) {
  if (!list.length) return '';
  const xs = list.map(price292), lo = Math.min(...xs), hi = Math.max(...xs);
  return Math.round(lo) === Math.round(hi) ? money(lo) : 'от ' + money(lo) + ' до ' + money(hi);
}
// Не хватает даже на самый дешёвый билет афиши — встречу на концерт не начинают (та же сумма, что спишет startTask05,
// и те же деньги, что проверяет оплата: expenseAvailable231).
function ticketWhy292(list = concertsNow292()) {
  if (!list.length || typeof expenseAvailable231 !== 'function') return '';
  return expenseAvailable231() < Math.min(...list.map(price292)) ? 'На билет не хватает денег' : '';
}

// ---------- вкусы ----------
// Музыкальные вкусы героя — в общем списке tastes27522 (те же «Любит» / «Не выносит», «Сказать честно про …»).
if (C292 && typeof tastes27522 !== 'undefined' && Array.isArray(tastes27522))
  for (const t of C292.tastes) if (!tastes27522.some(x => x.id === t.id)) tastes27522.push(t);
function genreWeights292(cc) {
  const R = fictRoots292(), mix = { ...R.genre_base };
  for (const [g, w] of Object.entries(R.genre_extra[cc] || {})) mix[g] = (mix[g] || 0) + w;
  return mix;
}
// Что слушает герой: музыкальные вкусы из tastes27522 (только чтение); если их нет (сохранение до 292, или в списке
// не выпало ни одного) — две любимые по зерну жизни и стране рождения, без «не выносит».
// Тот же список вкусов, что даст tastes27522q (fixes27522.js), но без записи в сохранение: пока «Досье → Вкусы» или
// E0057 его не завели, вкус героя к музыке не должен меняться, когда список появится.
function tastesPure292() {
  if (Array.isArray(s.tastes27522)) return s.tastes27522;
  if (typeof tastes27522 === 'undefined' || typeof h27522 !== 'function') return [];
  const cc = s.birthCountry || s.country, seed = s.visualSeed33 || 'x', n = 3 + Math.floor(h27522('tn|' + seed) * 4);
  const order = tastes27522.map(x => [h27522('to|' + seed + '|' + x.id), x]).sort((a, b) => a[0] - b[0]).map(r => r[1]).slice(0, n);
  const list = order.map(x => ({ id: x.id, like: h27522('tl|' + seed + '|' + x.id) < Math.min(.9, Math.max(.1, .5 + (x.b?.[cc] || 0))) }));
  if (list.length && list.every(x => x.like)) list[list.length - 1].like = false;
  else if (list.length && list.every(x => !x.like)) list[list.length - 1].like = true;
  return list;
}
function heroMusic292() {
  const like = new Set(), no = new Set();
  for (const x of tastesPure292()) {
    const g = C292.tasteGenre[x.id]; if (!g) continue;
    (x.like ? like : no).add(g);
  }
  if (!like.size && !no.size) {
    const w = Object.entries(genreWeights292(s.birthCountry || s.country));
    for (let i = 0; i < 6 && like.size < 2; i++) like.add(wpick292(w.filter(([g]) => !like.has(g)), 'hm|' + i));
  }
  return { like, no };
}
// Что слушает человек: две любимые и одна нелюбимая — по стране, возрасту и интересам, по зерну (только чтение).
const personMusicCache292 = new Map();
function personMusic292(p) {
  const key = seed292() + '|' + p.id + '|' + Math.floor((p.age || 0) / 10);
  if (personMusicCache292.has(key)) return personMusicCache292.get(key);
  const w = genreWeights292(p.birthCountry || p.country || s.country), age = +p.age || 30;
  const mul = age < 30 ? { hiphop: 1.6, idol: 1.5, electronic: 1.3, rnb: 1.3, estrada: .6, classical: .6, jazz: .7 }
    : age >= 50 ? { estrada: 1.8, rock: 1.3, classical: 1.5, jazz: 1.4, hiphop: .3, idol: .2, electronic: .5 } : {};
  let music = false;
  try { music = typeof interests277m === 'function' && interests277m(p).has('music'); } catch (e) { }
  if (music) Object.assign(mul, { indie: 1.6, jazz: 1.8, classical: 1.6 });
  const list = Object.entries(w).map(([g, x]) => [g, x * (mul[g] || 1)]);
  const like = new Set();
  for (let i = 0; i < 6 && like.size < 2; i++) like.add(wpick292(list.filter(([g]) => !like.has(g)), 'pm|' + p.id + '|' + i));
  const no = new Set([wpick292(Object.entries(genreWeights292(p.country || s.country)).filter(([g]) => !like.has(g)), 'pn|' + p.id)]);
  const out = { like, no };
  if (personMusicCache292.size > 2000) personMusicCache292.clear();
  personMusicCache292.set(key, out);
  return out;
}
// Вкус × концерт: +1 — любимое, −1 — не выносит; любимый артист — тоже +1.
function musicFit292(con, p) {
  const hm = heroMusic292(), fav = heroFav292('artists').some(x => x.id === con.aid);
  const hero = hm.like.has(con.genre) || fav ? 1 : hm.no.has(con.genre) ? -1 : 0;
  let them = 0;
  if (p) { const pm = personMusic292(p), pf = personFav292(p); them = pm.like.has(con.genre) || pf.artist?.id === con.aid ? 1 : pm.no.has(con.genre) ? -1 : 0; }
  return { hero, them, sum: hero + them };
}
// Знает ли герой вкусы человека: доверие от 50 или это партнёр.
function knowsMusic292(p) { return !!p && ((p.inner?.trust ?? 0) >= 50 || (typeof currentPartner === 'function' && currentPartner()?.id === p.id)); }

// ---------- выбор концерта (как афиша кино 269 и выставки 277m) ----------
const concertLabels292 = { 'Сходить на концерт': 'meet', 'Свидание на концерте': 'date' };
const concertKinds292 = ['concert292', 'dateConcert255'];
// Причина серой кнопки встречи на концерт (меню встреч, приглашение «Согласиться»): не хватает на самый дешёвый билет.
if (typeof meetingWhy53 === 'function') {
  const meetingWhyBase292 = meetingWhy53;
  meetingWhy53 = function (p, kind, ...rest) {
    const why = meetingWhyBase292.call(this, p, kind, ...rest);
    try {
      if (!concertKinds292.includes(kind) || !C292 || !Array.isArray(why)) return why;
      const t = ticketWhy292();
      if (!t) return why;
      return [...why.filter(x => !/^Не хватает (на вашу часть|средств)$/.test(x)), t];
    } catch (e) { return why; }
  };
}
// «Любит: R&B» — у сокращений заглавные остаются (lc27522 строчит первую букву вкуса).
if (typeof lc27522 === 'function') {
  const lcBase292 = lc27522;
  lc27522 = function (x, ...rest) { const t = String(x || ''); return /^[A-Z0-9]{1,3}([&\-\s]|$)/.test(t) ? t : lcBase292.call(this, x, ...rest); };
}
if (typeof meetingKinds53 === 'object' && meetingKinds53 && !meetingKinds53.concert292)
  meetingKinds53.concert292 = { name: 'Сходить на концерт', fee: C292?.ticket?.club || 0.0012, hours: 3, minAge: 14 };
if (typeof meetScene277m === 'object' && meetScene277m) meetScene277m.concert292 = 'concert';
function concertMonthWord292() { const m = typeof months !== 'undefined' && months[s.clock?.month ?? 0]; return m ? String(m).toLowerCase() + ' ' + s.year : String(s.year); }
function concertNote292(con, p) {
  const out = [], hm = heroMusic292();
  if (hm.like.has(con.genre)) out.push('вам по душе');
  else if (hm.no.has(con.genre)) out.push('не ваша музыка');
  if (p && knowsMusic292(p)) {
    const pm = personMusic292(p), n = given292(p);
    if (pm.like.has(con.genre)) out.push(n + ' такое любит');
    else if (pm.no.has(con.genre)) out.push(n + ' такое не слушает');
  }
  return out.join(', ');
}
function concertHint292(con, p) {
  const where = [venue292(con.scale, 0), con.origin].filter(Boolean).join(' · ');
  const price = price292(con), poor = typeof expenseAvailable231 === 'function' && expenseAvailable231() < price;
  const note = concertNote292(con, p);
  return [where, 'билет — ' + money(price) + (poor ? ', не хватает средств' : '')].filter(Boolean).join(' · ') + (note ? '. ' + note.charAt(0).toUpperCase() + note.slice(1) + '.' : '.');
}
function choice292(con) { return { a: con.aid, cc: con.cc, city: con.city, ym: con.ym, sc: con.scale, r: con.r }; }
function concertPicker292(title, p, done) {
  const list = concertsNow292();
  window.__concertPicking292 = true;
  try {
    show(title, 'Афиша · ' + cityNow292() + ', ' + concertMonthWord292() + '. ● — артисты, которые есть на самом деле, ○ — придуманные. Можно выбрать заранее или решить на месте.', [
      ...list.map(con => ({
        label: (con.real ? '● ' : '○ ') + con.name + ' · ' + genre292(con.genre, 1), hint: concertHint292(con, p),
        disabled: typeof expenseAvailable231 === 'function' && expenseAvailable231() < price292(con), fn: () => done(choice292(con))
      })),
      { label: 'Решить на месте', hint: ticketWhy292(list) || 'Концерт выберете в тот день' + (list.length ? ' · билет ' + priceRange292(list) : ''), disabled: !!ticketWhy292(list), fn: () => done({ auto: 1 }) }
    ]);
  } finally { window.__concertPicking292 = false; }
}
function withConcert292(title, p, run) {
  return concertPicker292(title, p, x => { window.__concertChoice292 = x; try { return run(); } finally { window.__concertChoice292 = null; } });
}
function meetPerson292(title) {
  let p = null;
  try { if (typeof who277m !== 'undefined' && who277m && typeof meetPerson277m === 'function') p = meetPerson277m(who277m); } catch (e) { }
  if (!p) { const name = String(title || '').split(' · ')[1]; if (name) p = (s.people || []).find(x => x.alive && x.name === name) || null; }
  return p;
}
function concertHours292(label) { const k = Object.values(meetingKinds53 || {}).find(x => x && x.name === label); return k?.hours || 3; }

show = function (title, text, opts = [], ...rest) {
  if (typeof s !== 'undefined' && s && !s.dead && C292 && Array.isArray(opts) && !window.__concertPicking292) {
    let p;
    opts = opts.map(o => {
      if (!o || !concertLabels292[o.label] || o.disabled || o.concert292 || typeof o.fn !== 'function') return o;
      if (p === undefined) p = meetPerson292(title);
      const range = priceRange292(), why = ticketWhy292();
      if (why) return { ...o, concert292: true, disabled: true, hint: why };
      return { ...o, concert292: true, hint: concertHours292(o.label) + ' ч/нед. · ' + (range ? 'билет ' + range : 'концерт по выбору'), fn: () => withConcert292(o.label, p, () => o.fn()) };
    });
    // Увлечение «Музыка»: сходить на концерт одному, как «Сходить в кино» у «Кино».
    if (typeof hobbies === 'object' && hobbies?.music && title === hobbies.music[0] && opts.some(o => o?.label === hobbies.music[1]) && !opts.some(o => o?.concert292)) {
      const range = priceRange292();
      opts = [...opts, { label: 'Сходить на концерт', concert292: true, disabled: !!ticketWhy292(), hint: ticketWhy292() || 'Концерт по выбору · 3 ч/нед.' + (range ? ' · билет ' + range : ''), fn: () => concertPicker292('Концерт', null, concertHobbyStart292) }];
    }
  }
  return concertBase292.show.call(this, title, text, opts, ...rest);
};
// Приглашение «… зовёт на концерт» (social68, очередь romance) — через тот же выбор.
if (concertBase292.withFilm2755) withFilm2755 = function (k, title, run) {
  if (!concertKinds292.includes(k) || !C292) return concertBase292.withFilm2755.call(this, k, title, run);
  let p = null;
  try { const h = String($('#modal h2')?.textContent || ''); if (h.includes(' зовёт ')) { const name = h.split(' зовёт ')[0]; p = (s.people || []).find(x => x.alive && x.name === name) || null; } } catch (e) { }
  try { if (!p && typeof lastInvite277m !== 'undefined' && lastInvite277m && typeof meetPerson277m === 'function') p = meetPerson277m(lastInvite277m); } catch (e) { }
  return withConcert292(meetingKinds53[k]?.name || title, p, run);
};
// Строка приглашения и подсказка «Согласиться»: билет по афише, а не прежняя «ваша часть».
if (concertBase292.kindShort2755) kindShort2755 = function (k, teen, ...rest) {
  if (teen || !concertKinds292.includes(k) || !C292) return concertBase292.kindShort2755.call(this, k, teen, ...rest);
  const range = priceRange292();
  return (meetingKinds53[k]?.hours || 3) + ' ч/нед. · ' + (range ? 'билет ' + range : 'концерт по выбору');
};
if (concertBase292.dateLine2755) dateLine2755 = function (p, k, ...rest) {
  if (!concertKinds292.includes(k) || !C292 || (typeof teenDate2755 === 'function' && teenDate2755(p))) return concertBase292.dateLine2755.call(this, p, k, ...rest);
  const range = priceRange292();
  return (meetingKinds53[k]?.name || 'Концерт') + ': ' + (meetingKinds53[k]?.hours || 3) + ' ч/нед. на месяц, ' + (range ? 'билет ' + range : 'концерт по выбору') + '.';
};
task16 = function (...args) {
  const before = s?.clock?.tasks?.length ?? 0, out = concertBase292.task16.apply(this, args);
  if (window.__concertChoice292 && s.clock.tasks.length > before) s.clock.tasks.at(-1).concert292 = { ...window.__concertChoice292 };
  return out;
};
// Концерт «на месте»: выбирается в день встречи по зерну — из тех, на которые хватает денег.
function autoConcert292(t) {
  const list = concertsNow292(); if (!list.length) return null;
  const cash = typeof expenseAvailable231 === 'function' ? expenseAvailable231() : Infinity;
  const ok = list.filter(con => price292(con) <= cash);
  const pool = (ok.length ? ok : list.slice().sort((a, b) => a.r - b.r).slice(0, 1));
  return pick292(pool.slice().sort((a, b) => h292('ap|' + a.aid) - h292('ap|' + b.aid)), 'auto|' + (t.id || '') + '|' + s.clock.ticks);
}
// Билет списывается тем же startTask05, что у всех занятий: доля задачи — доля выбранного концерта.
if (concertBase292.startTask05) startTask05 = function (t, ...rest) {
  try {
    if (t && t.state === 'planned' && t.concert292 && t.startCostRatio && C292) {
      if (!t.concert292.a) { const con = autoConcert292(t); if (con) Object.assign(t.concert292, choice292(con)); }
      if (t.concert292.r > 0) t.startCostRatio = t.concert292.r;
      /* 387: гастролёр — билет по ценам без корзины nu (294.3, обёртка price292); списание — та же сумма, что на карточке */
      if (t.concert292.r > 0 && t.concert292.a && typeof concertById292 === 'function') { const con = concertById292(t.concert292.a, t.concert292.cc, t.concert292.city, t.concert292.ym); const cost = c().cost; if (con && con.foreign && cost > 0) t.startCostRatio = price292(con) / cost; }
    }
  } catch (e) { (window.__errors292 ??= []).push(String(e?.stack || e)); }
  return concertBase292.startTask05.call(this, t, ...rest);
};
// Концерт одному (увлечение «Музыка»).
function concertHobbyStart292(x) {
  const con = x?.a ? concertById292(x.a, x.cc, x.city, x.ym) : null;
  const ratio = x?.r || Math.min(...concertsNow292().map(c => c.r), ticket292('club', false));
  /* 388: гастролёр — проверка той же суммой, что спишут (price292 без корзины nu) */
  if (typeof canPay23 === 'function' && !canPay23(con ? price292(con) : c().cost * ratio)) return toast('На билет пока не хватает денег.');
  if (s.clock.tasks.some(t => t.kind === 'hobby')) return toast('Одно занятие уже запланировано.');
  const label = con ? 'На концерте · ' + con.name : 'Сходить на концерт';
  s.clock.tasks.push({ startCostRatio: ratio, id: 'hobby-' + s.clock.ticks, kind: 'hobby', hobby: 'music', label, duration: 1, progress: 0, hours: 3, concert292: { ...(x || { auto: 1 }) } });
  log('План на свободный вечер', label + '.', 'Хобби'); save(); render();
}

// ---------- итог встречи (277m) ----------
function concertOfTask292(t, key) {
  const x = t?.concert292;
  if (x?.a) return concertById292(x.a, x.cc, x.city, x.ym);
  const con = pick292(concertsNow292(), 'day|' + key);
  if (con && t) t.concert292 = { ...(x || {}), ...choice292(con), auto: 1 };
  return con || null;
}
if (concertBase292.choiceCtx277m) choiceCtx277m = function (t, p, scene, key, ...rest) {
  const c = concertBase292.choiceCtx277m.call(this, t, p, scene, key, ...rest);
  try { if (scene === 'concert' && C292) { const con = concertOfTask292(t, key); if (con) { c.con = con; c.mfit = musicFit292(con, p); } } } catch (e) { (window.__errors292 ??= []).push(String(e?.stack || e)); }
  return c;
};
// Исход: вкус к музыке концерта (+−0,07 за каждого) и общее любимое (+0,04 к любой встрече).
if (concertBase292.outcome277m) outcome277m = function (t, p, scene, ctx, ...rest) {
  const o = concertBase292.outcome277m.call(this, t, p, scene, ctx, ...rest);
  try {
    let d = 0, neg = 0;
    if (scene === 'concert' && ctx.con && ctx.mfit) { d += 0.07 * ctx.mfit.hero + 0.07 * ctx.mfit.them; neg = 0.07 * (Math.max(0, -ctx.mfit.hero) + Math.max(0, -ctx.mfit.them)); }
    if (p && shared292(p).length) d += 0.04;
    if (!d || h277m('luck|' + ctx.key) < 0.04) return o;
    const q = o.q + d, tier = q >= 0.85 ? 'great' : q >= 0.55 ? 'good' : q >= 0.4 ? 'meh' : 'bad';
    const why = tier !== 'bad' ? o.why : neg >= 0.14 || (neg > 0 && o.why === 'none') ? 'music' : o.why;
    return { ...o, q, tier, why };
  } catch (e) { (window.__errors292 ??= []).push(String(e?.stack || e)); return o; }
};
function concertWhat292(con) { return con.name + ' (' + [genre292(con.genre), venue292(con.scale)].filter(Boolean).join(', ') + ')'; }
if (concertBase292.sceneLine277m) sceneLine277m = function (scene, p, c, ...rest) {
  if (scene === 'concert' && c?.con) return 'Вы и ' + p.name + ' — на концерте: ' + concertWhat292(c.con) + '.';
  return concertBase292.sceneLine277m.call(this, scene, p, c, ...rest);
};
// Как прошло — только о вас двоих: про самих артистов ничего не выдумываем.
if (concertBase292.tierLine277m) tierLine277m = function (scene, tier, p, c, ...rest) {
  if (scene !== 'concert' || !c?.con || !c.mfit) return concertBase292.tierLine277m.call(this, scene, tier, p, c, ...rest);
  const N = g292(p, 'Он', 'Она'), v = (m, f) => g292(p, m, f), f = c.mfit, k = c.key;
  if (f.hero > 0 && f.them > 0) return tier === 'great' ? 'Подпевали оба, до хрипоты, — домой шли пешком, чтобы вечер не кончался.' : 'Музыка зашла обоим: стояли до последней песни.';
  if (f.them < 0) return N + ' честно ' + v('выстоял', 'выстояла') + ' до конца, хотя такая музыка — не ' + v('его', 'её') + '.';
  if (f.hero < 0) return 'Такая музыка — не ваша, но вы держались ради компании.';
  if (f.hero > 0) return N + ' ' + v('пошёл', 'пошла') + ' ради вас, но к середине уже ' + v('притопывал', 'притопывала') + ' в такт.';
  if (f.them > 0) return 'Это скорее ' + v('его', 'её') + ' музыка, чем ваша, — но смотреть, как ' + lc292(N) + ' подпевает, было отдельным удовольствием.';
  const G = {
    great: ['Вечер вышел из тех, что потом вспоминают: громко, тесно и весело.', 'Давно так не прыгали — на следующий день гудели ноги.'],
    good: ['Хороший вечер: громко, тесно и весело.', 'Стояли далеко от сцены, зато нашли место, где хорошо слышно.'],
    meh: ['Стояли далеко, видно было плохо, зато поговорили по дороге.', 'После концерта долго выбирались из толпы и устали оба.']
  };
  return pick292(G[tier] || G.good, 'tier|' + k);
};
function lc292(t) { t = String(t || ''); return t.charAt(0).toLowerCase() + t.slice(1); }
if (concertBase292.badLine277m) badLine277m = function (cause, p, c, ...rest) {
  if (cause === 'music') return ['Музыка оказалась совсем не по душе — ушли после третьей песни, и вечер скомкался.', 'тот вечер, когда ушли с концерта раньше'];
  return concertBase292.badLine277m.call(this, cause, p, c, ...rest);
};
if (concertBase292.giftLine277m) giftLine277m = function (scene, p, c, ...rest) {
  const N = short277m(p), v = (m, f) => g292(p, m, f);
  if (scene === 'concert' && c?.con) return ['На выходе купили футболку с концерта — ' + N + ' тут же её ' + v('надел', 'надела') + '.', 'футболка с концерта — подарок от вас'];
  const sh = shared292(p)[0];
  if (sh && h292('giftsh|' + c?.key) < 0.5) return ['Вспомнили, что любимое у вас общее — ' + sh.short + ', — и договорились ' + sh.verb + ' вместе.', 'договорились вместе ' + sh.verb + ' любимое'];
  return concertBase292.giftLine277m.call(this, scene, p, c, ...rest);
};
// Общее любимое — повод для разговора.
if (concertBase292.talkLine277m) talkLine277m = function (p, key, ...rest) {
  const sh = shared292(p);
  if (sh.length && h292('talk|' + key) < 0.5) {
    const x = pick292(sh, 'talkx|' + key);
    return x.kind === 'films' ? 'Оказалось, вы оба любите фильм ' + x.short + ', — проговорили о нём полвечера.'
      : x.kind === 'books' ? 'Заговорили о книге ' + x.short + ' — оказалось, она любимая у обоих.'
        : 'Выяснилось, что любимый артист у вас общий — ' + x.short + ', — теперь есть что поставить в дороге.';
  }
  return concertBase292.talkLine277m.call(this, p, key, ...rest);
};
// Тёплая деталь года: концерт, который понравился обоим.
if (concertBase292.warm277m) warm277m = function (scene, p, c, tier, ...rest) {
  if (scene === 'concert' && c?.con && c.mfit && c.mfit.sum > 0 && (tier === 'great' || tier === 'good')) {
    const x = meet277m();
    x.warm = x.warm.filter(z => z.age >= s.age - 1);
    x.warm.push({ age: s.age, text: 'вы и ' + p.name + ' сходили на концерт: ' + c.con.name, who: p.id, w: 2 });
    x.warm.sort((a, b) => b.w - a.w); x.warm.length = Math.min(x.warm.length, 8);
    return;
  }
  return concertBase292.warm277m.call(this, scene, p, c, tier, ...rest);
};

// ---------- что прожито: концерты, фильмы ----------
function concerts292s() { const x = s.concerts292 ??= { v: 1, seen: {} }; x.seen ??= {}; return x; }
const tierRank292 = { bad: 0, meh: 1, good: 2, great: 3 };
function concertSeen292(aid, tier, pid) {
  if (!aid) return;
  const x = concerts292s(), r = x.seen[aid] ??= { f: s.clock.ticks, l: s.clock.ticks, n: 0, b: 0, w: [] };
  r.l = s.clock.ticks; r.n++; r.b = Math.max(r.b || 0, tierRank292[tier] ?? 2);
  if (pid && !r.w.includes(pid)) { r.w.push(pid); if (r.w.length > 4) r.w.shift(); }
  const ids = Object.keys(x.seen);
  if (ids.length > 80) { ids.sort((a, b) => x.seen[a].l - x.seen[b].l); delete x.seen[ids[0]]; }
}
// Фильмы: когда смотрели (для «со школы») — к прежнему filmSeen269 (он по-прежнему ведёт любимый фильм «Кино»).
if (concertBase292.filmSeen269) filmSeen269 = function (f, ...rest) {
  const out = concertBase292.filmSeen269.call(this, f, ...rest);
  try {
    if (f && s && !s.dead) {
      const x = s.loves292 ??= { films: {} }; x.films ??= {};
      const r = x.films[f.id] ??= [s.clock.ticks, s.clock.ticks, 0];
      r[1] = s.clock.ticks; r[2]++;
      const ids = Object.keys(x.films);
      if (ids.length > 80) { ids.sort((a, b) => x.films[a][1] - x.films[b][1]); delete x.films[ids[0]]; }
    }
  } catch (e) { (window.__errors292 ??= []).push(String(e?.stack || e)); }
  return out;
};
finishTask = function (t, ...args) {
  const concert = t && typeof s !== 'undefined' && s && !s.dead && C292 && (t.kind === 'meeting53' && concertKinds292.includes(t.meeting53) || (t.kind === 'romanceDate18' || t.kind === 'date') && t.dateStyle53 === 'dateConcert255');
  const solo = t && s && !s.dead && C292 && t.kind === 'hobby' && t.hobby === 'music' && t.concert292;
  if ((!concert && !solo) || ['cancelled', 'completed', 'paused'].includes(t.state)) return concertBase292.finishTask.call(this, t, ...args);
  if (solo) return soloFinish292(t, args);
  const pid = t.person53 || t.candidateId || t.targetId;
  window.__meet277mLast = null;
  const out = concertBase292.finishTask.call(this, t, ...args);
  try {
    if (t.state === 'completed') {
      const last = window.__meet277mLast;
      if (!t.concert292?.a) concertOfTask292(t, 'fin|' + (t.id || '') + '|' + s.clock.ticks);
      concertSeen292(t.concert292?.a, last?.tier, last?.pid || pid);
    }
  } catch (e) { (window.__errors292 ??= []).push(String(e?.stack || e)); }
  return out;
};
// Концерт одному: запись увлечения называет концерт; итог — по вашему вкусу.
function soloFinish292(t, args) {
  const con = concertOfTask292(t, 'solo|' + (t.id || '') + '|' + s.clock.ticks);
  const logBase = log;
  let tier = 'good';
  if (con) {
    const f = musicFit292(con, null).hero, k = 'solo|' + t.id + '|' + s.clock.ticks;
    tier = f > 0 ? (h292(k) < 0.5 ? 'great' : 'good') : f < 0 ? 'meh' : (h292(k) < 0.3 ? 'meh' : 'good');
    const line = f > 0 ? pick292(['Вы подпевали весь вечер и ушли с сорванным голосом.', 'Отстояли весь концерт у самой сцены — ноги гудели до утра.'], k + '|l')
      : f < 0 ? 'Музыка оказалась не совсем вашей, но выбраться из дома было приятно.'
        : tier === 'meh' ? 'Стояли в середине зала и слушали, не думая ни о чём.' : 'Пришли без особых ожиданий, а ушли в хорошем настроении.';
    // «Решить на месте» — запись всё равно называет концерт
    const title292 = 'На концерте · ' + con.name;
    log = function (title, body, ...rest) { if (title === t.label) { log = logBase; return logBase.call(this, title292, concertWhat292(con) + '. ' + line, ...rest); } return logBase.call(this, title, body, ...rest); };
  }
  try { return concertBase292.finishTask.call(this, t, ...args); }
  finally {
    log = logBase;
    try { if (con && t.state === 'completed') concertSeen292(con.aid, tier, null); } catch (e) { (window.__errors292 ??= []).push(String(e?.stack || e)); }
  }
}

// ---------- «Любимое» героя ----------
// Только чтение: из того, что прожито. Подростковое со временем уходит (с 22 лет — ×0,3), одно «со школы» может
// остаться; давно не пересматривали и не слушали (10+ лет) — немного тускнеет.
function heroItems292(kind) {
  const out = [];
  if (kind === 'films') {
    const x = s.loves292?.films || {}, f269 = s.films269;
    for (const [id, r] of Object.entries(x)) out.push({ id, f: r[0], l: r[1], n: r[2], bonus: f269?.fav === id ? 25 : 0 });
    if (f269?.fav && !x[f269.fav]) out.push({ id: f269.fav, f: null, l: null, n: f269.seen?.[f269.fav] || 1, bonus: 25 });
    for (const id of f269?.recent || []) if (!x[id] && id !== f269.fav) out.push({ id, f: null, l: null, n: f269.seen?.[id] || 1, bonus: 0 });
  } else if (kind === 'books') {
    const seen = new Map();
    for (const m of s.clubs19?.memberships || []) {
      try { if (typeof clubKind245 === 'function' && clubKind245(m) !== 'book') continue; } catch (e) { continue; }
      for (const p of [...(m.programHistory245 || []), ...(m.status === 'active' && m.program245?.work && (m.program245.progress || 0) > 0 ? [{ ...m.program245, finished: s.clock.ticks }] : [])]) {
        const id = typeof workId27515 === 'function' ? workId27515(p.work) : p.work;
        if (!id || !catalog245?.books?.some(b => b.id === id)) continue;
        const r = seen.get(id) || { id, f: p.finished, l: p.finished, n: 0, bonus: 0 };
        r.n++; r.l = Math.max(r.l ?? 0, p.finished ?? 0); r.f = Math.min(r.f ?? Infinity, p.finished ?? Infinity);
        seen.set(id, r);
      }
    }
    out.push(...seen.values());
  } else {
    const hm = heroMusic292();
    for (const [id, r] of Object.entries(s.concerts292?.seen || {})) {
      const a = artist292(id); if (!a) continue;
      out.push({ id, f: r.f, l: r.l, n: r.n, bonus: (r.b || 0) * 8 + (hm.like.has(a.genre) ? 15 : hm.no.has(a.genre) ? -20 : 0) + (r.w?.length || 0) * 3 });
    }
  }
  return out;
}
function heroFav292(kind) {
  if (!s || !C292) return [];
  const items = heroItems292(kind).map(x => {
    const top = kind === 'films' && typeof filmById269 === 'function' ? (filmById269(x.id)?.top250 ? 8 : 0) : 0;
    return { ...x, score: h292('fav|' + kind + '|' + x.id) * 50 + Math.min(3, x.n || 1) * 12 + x.bonus + top, teen: ageAt292(x.l) < 18 };
  });
  if (s.age >= 22) {
    const teens = items.filter(x => x.teen).sort((a, b) => b.score - a.score);
    const keep = teens[0] && h292('school|' + kind + '|' + teens[0].id) < 0.5 ? teens[0] : null;
    for (const x of teens) if (x === keep) x.school = true; else x.score *= 0.3;
  }
  for (const x of items) if (Number.isFinite(x.l) && (s.clock.ticks - x.l) / 12 > 10 && !x.school) x.score *= 0.8;
  return items.sort((a, b) => b.score - a.score).slice(0, 3);
}
function favLabel292(kind, id) {
  if (kind === 'films') { const f = typeof filmById269 === 'function' ? filmById269(id) : null; return f ? (typeof filmLabel269 === 'function' ? filmLabel269(f) : '«' + f.title + '»') : ''; }
  if (kind === 'books') { const b = catalog245?.books?.find(x => x.id === id); return b ? '«' + b.title + '»' + (b.author ? ', ' + (typeof author2752 === 'function' ? author2752(b.author) : b.author) : '') : ''; }
  const a = artist292(id); return a ? a.name + ' (' + genre292(a.genre) + ')' : '';
}
// Строки профиля героя: «Любимые фильмы», «Любимые книги», «Любимая музыка».
const favRows292 = [['films', 'Любимые фильмы'], ['books', 'Любимые книги'], ['artists', 'Любимая музыка']];
function heroFavRows292() {
  if (!s || s.age < 6 || !C292) return [];
  const out = [];
  for (const [kind, label] of favRows292) {
    const list = heroFav292(kind).map(x => { const t = favLabel292(kind, x.id); return t ? t + (x.school ? ' — со школы' : '') : ''; }).filter(Boolean);
    if (list.length) out.push([label, list.join('; ')]);
  }
  return out;
}
if (concertBase292.heroRows27542) heroRows27542 = function (...a) {
  const rows = concertBase292.heroRows27542.apply(this, a);
  try { for (const [l, v] of heroFavRows292()) rows.push([esc(l), esc(v)]); } catch (e) { (window.__errors292 ??= []).push(String(e?.stack || e)); }
  return rows;
};

// ---------- «Любимое» человека ----------
// По зерну, вкусам и возрасту: фильм и книга из каталогов (что было, когда человеку было 12–35), артист — его страны
// или мировой, на сцене в его 14–30 лет, по любимым жанрам; концерт, где вы были вместе, перевешивает. Только чтение.
const personFavCache292 = new Map();
function personFav292(p) {
  if (!p || !C292 || !(p.age >= 12)) return {};
  const key = seed292() + '|' + p.id + '|' + s.year + '|' + Object.keys(s.concerts292?.seen || {}).length;
  if (personFavCache292.has(key)) return personFavCache292.get(key);
  const born = s.year - p.age, cname = countries[p.country]?.name, out = {};
  try {
    if (typeof filmCatalog269 !== 'undefined') {
      const pool = filmCatalog269.filter(f => f.year <= s.year && f.minAge <= p.age && (f.country === 'Любая' || f.country === cname))
        .map(f => [f, (f.top250 ? 3 : 1) * (f.year >= born + 12 && f.year <= born + 35 ? 3 : 1)]);
      if (pool.length) out.film = wpick292(pool, 'pff|' + p.id);
    }
    if (typeof catalog245 !== 'undefined' && catalog245?.books) {
      const pool = catalog245.books.filter(b => b.minAge <= p.age && (b.country === 'Любая' || b.country === cname) && (p.age < 14 || !b.children)).map(b => [b, 1]);
      if (pool.length) out.book = wpick292(pool, 'pfb|' + p.id);
    }
    const pm = personMusic292(p), pc = p.country || s.country, seen = s.concerts292?.seen || {};
    const w = a => (pm.like.has(a.genre) ? 4 : pm.no.has(a.genre) ? 0 : 1) * (seen[a.id]?.w?.includes(p.id) && (seen[a.id].b || 0) >= 2 ? 8 : 1);
    let pool = artists292.filter(a => (a.cc === pc || a.world) && a.start <= s.year && a.start <= born + 30 && a.last >= born + 14).map(a => [a, w(a)]).filter(([, x]) => x > 0);
    for (const id of Object.keys(seen)) if (/^X/.test(id) && seen[id].w?.includes(p.id) && (seen[id].b || 0) >= 2) { const a = artist292(id); if (a) pool.push([a, 8]); }
    if (!pool.length) pool = fictPool292(pc).filter(a => a.start <= s.year && a.start <= born + 30 && a.last >= born + 14).map(a => [a, w(a)]).filter(([, x]) => x > 0);
    if (pool.length) out.artist = wpick292(pool, 'pfa|' + p.id);
  } catch (e) { (window.__errors292 ??= []).push(String(e?.stack || e)); }
  if (personFavCache292.size > 2000) personFavCache292.clear();
  personFavCache292.set(key, out);
  return out;
}
// Общее любимое героя и человека: [{kind, id, label, name, verb}].
function shared292(p) {
  if (!p || !p.alive || !(p.age >= 12) || !C292) return [];
  const pf = personFav292(p), out = [];
  const add = (kind, id, verb) => { if (id && heroFav292(kind).some(x => x.id === id)) out.push({ kind, id, label: favLabel292(kind, id), short: favShort292(kind, id), verb }); };
  add('films', pf.film?.id, 'пересмотреть'); add('books', pf.book?.id, 'перечитать'); add('artists', pf.artist?.id, 'переслушать');
  return out;
}
// Коротко, для предложения: «Название» или имя артиста.
function favShort292(kind, id) {
  if (kind === 'films') { const f = typeof filmById269 === 'function' ? filmById269(id) : null; return f ? '«' + f.title + '»' : ''; }
  if (kind === 'books') { const b = catalog245?.books?.find(x => x.id === id); return b ? '«' + b.title + '»' : ''; }
  return artist292(id)?.name || '';
}
function personFavText292(p) {
  const pf = personFav292(p), parts = [];
  if (pf.film) parts.push('фильм — ' + favLabel292('films', pf.film.id));
  if (pf.book) parts.push('книга — ' + favLabel292('books', pf.book.id));
  if (pf.artist) parts.push('музыка — ' + favLabel292('artists', pf.artist.id));
  return parts.length ? parts.join('; ').replace(/^./, x => x.toUpperCase()) + '.' : '';
}
if (concertBase292.personBuild2731) personBuild2731 = function (p, ctx, ...a) {
  const card = concertBase292.personBuild2731.call(this, p, ctx, ...a);
  try {
    if (card && p?.alive && p.age >= 12 && (p.inner?.trust ?? 0) >= 50) {
      const text = personFavText292(p);
      if (text && Array.isArray(card.more)) card.more.push({ title: 'Любимое', text });
      const sh = shared292(p);
      if (sh.length && Array.isArray(card.rows)) {
        const note = 'общее любимое: ' + sh.map(x => x.short).join(', ');
        const now = card.rows.find(r => r.label === 'Сейчас');
        if (now) now.note = [now.note, note].filter(Boolean).join(' · ');
        else card.rows.push({ label: 'Общее', value: note.charAt(0).toUpperCase() + note.slice(1) });
      }
    }
  } catch (e) { (window.__errors292 ??= []).push(String(e?.stack || e)); }
  return card;
};
