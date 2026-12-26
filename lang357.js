'use strict';
// 357 «Казахстан, К0»: язык новой страны (казахский, ключ 'kk') и правило родного языка по семье — по образцу
// каталанского 279.1.3 (langs27913.js) и Монреаля 279.1.2 (unis2791.js). Данные — country357-data.js (langs357, native357).
// Всё включается, только когда у страны есть данные (country16[cc] и lang16[язык] — Д1 через expansion95); пока данных
// нет, файл ничего не делает: жизни 25 стран — побайтово прежние (verify357_kz).
// • Родной язык (новая жизнь, наследник 274): родился в стране правила, семья не мигранты — по происхождению родителей:
//   казахское — казахский (как обычно), русское и другие из altOrigins — русский вместо казахского, оба — оба родных.
//   Взрослая жизнь с 18 лет: у кого родной русский — казахский на школьном уровне (A2), у кого казахский — русский B2.
// • Школа: ребёнок с родным русским (и без родного казахского) учится в школе на русском, казахский — первый предмет с
//   6 лет (обёртка schoolProgram73). Строка школы страны (казахская школа: русский с первого класса) — данные Д1.
// • Работа: язык вакансий — язык страны, во всех городах его требование закрывает и русский (unis2791.js,
//   workCities27912.kz = '*', workAlt27912.kz = 'ru').
// • «Языки», курсы, практика и клубы казахского — только тому, кто знает его, учит или живёт в Казахстане (как местные
//   языки 279.1.3): для героев 25 стран ничего не появляется.
// Только обёртки; в сохранение нового поля не пишется (уровни — в path16().languages). Случайных чисел не тратит.

function rule357(cc){ return cc && native357[cc] && typeof country16 !== 'undefined' && country16[cc] ? native357[cc] : null; }
function langOn357(l){ return !!(langs357[l] && typeof lang16 !== 'undefined' && lang16[l]); }
// Родные языки по семье: массив или null — как обычно (язык страны).
function nativeFor357(cc, origins, migrant){
 const r = rule357(cc);
 if (!r || migrant) return null;
 const o = Array.isArray(origins) ? origins : [];
 const alt = o.some(x => r.altOrigins.includes(x)), own = o.some(x => r.ownOrigins.includes(x));
 if (alt && own) return [r.lang, r.alt];
 if (alt) return [r.alt];
 return null;
}
// x — path16 жизни; cc — страна рождения; age — возраст в начале жизни.
function applyNative357(x, cc, origins, migrant, age){
 const r = rule357(cc);
 if (!r || !x || !x.languages || !Array.isArray(x.native) || migrant) return;
 if (!x.native.includes(r.lang)) return; // родной уже другой (мигранты, прежние правила) — не трогаем
 const langs = nativeFor357(cc, origins, false), adult = Number(age) >= 18;
 if (langs) {
  for (const l of langs) { x.languages[l] = 6; if (!x.native.includes(l)) x.native.push(l); }
  if (!langs.includes(r.lang)) {
   x.native = x.native.filter(l => l !== r.lang);
   if (adult) x.languages[r.lang] = r.altSchool; else delete x.languages[r.lang];
  }
 } else if (adult && r.ownAltLevel) x.languages[r.alt] = Math.max(Number(x.languages[r.alt]) || 0, r.ownAltLevel); /* 573: ownAltLevel 0 — второй язык семьям страны не даётся (Монголия: казахский) */ /* 580: у Сингапура второй язык только у китайских семей — ownAltLevel null */
}
// Родные языки ученика для школы (только чтение): герой — path16().native, ребёнок — по происхождению.
function schoolNative357(identity, country){
 const r = rule357(country);
 if (!r || typeof s === 'undefined' || !s) return null;
 if (identity && (identity === s.saveId || identity === s.name)) return (s.path16 && s.path16.native) || null;
 const p = (s.people || []).find(q => q && q.id === identity);
 if (!p) return null;
 return nativeFor357(p.birthCountry || p.country, p.origins, false) || [r.lang];
}
// Язык не страны жизни показывается тому, кто его знает, учит или живёт в его стране.
function langShown357(l){
 const r = langs357[l];
 if (!r || typeof s === 'undefined' || !s) return true;
 const x = s.path16 || {}, lv = (x.languages || {})[l] || 0;
 return (x.native || []).includes(l) || lv > 0 || s.country === r.country ||
  ((s.clock && s.clock.tasks) || []).some(t => t.kind === 'pathLanguage' && t.language === l && !['completed', 'cancelled'].includes(t.state));
}

// ---------- клубы по языкам: заводятся вместе с языком (как 279.1.3) ----------
if (typeof clubsCatalog19 !== 'undefined' && typeof lang16 !== 'undefined')
 for (const l of Object.keys(langs357)) if (lang16[l]) for (const kind of ['speaking53_', 'reading53_']) {
  const tpl = clubsCatalog19[kind + 'ru'];
  if (tpl && !clubsCatalog19[kind + l]) clubsCatalog19[kind + l] = { ...tpl, name: String(tpl.name).replace(lang16.ru, lang16[l]), language53: l, topics: [...(tpl.topics || [])] };
 }

// ---------- обёртки ----------
const base357 = { start: typeof start === 'function' ? start : null, transformLife274: typeof transformLife274 === 'function' ? transformLife274 : null,
 schoolProgram73: typeof schoolProgram73 === 'function' ? schoolProgram73 : null, languageTask16: typeof languageTask16 === 'function' ? languageTask16 : null,
 languagesView16: typeof languagesView16 === 'function' ? languagesView16 : null, languageClubsMenu53: typeof languageClubsMenu53 === 'function' ? languageClubsMenu53 : null };

if (base357.start) start = function(...args){
 const out = base357.start.apply(this, args);
 try {
  if (typeof s !== 'undefined' && s && rule357(s.birthCountry || s.country))
   applyNative357(path16(), s.birthCountry || s.country, s.origins, s.identity17 && s.identity17.familyMode === 'migrant', s.age);
 } catch (e) { console.error(e); }
 return out;
};
if (base357.transformLife274) transformLife274 = function(F, O, R, ...rest){
 const out = base357.transformLife274.call(this, F, O, R, ...rest);
 try { if (F && R && rule357(R.birthCountry || R.country)) applyNative357(F.path16, R.birthCountry || R.country, R.origins, false, F.age != null ? F.age : R.age); } catch (e) { console.error(e); }
 return out;
};
if (base357.schoolProgram73) schoolProgram73 = function(country, type, identity, city, ...rest){
 const p = base357.schoolProgram73.call(this, country, type, identity, city, ...rest);
 try {
  const r = p && rule357(country);
  if (r && r.school && p.medium === r.lang) return { ...p, medium: r.school, primary: r.lang, start: Math.min(p.start, 6) }; /* 366.1: Кения — школа на английском для всех, суахили — предмет с первого класса */
  if (r && p.medium === r.lang) {
   const nat = schoolNative357(identity, country);
   if (nat && nat.includes(r.alt) && !nat.includes(r.lang)) return { ...p, medium: r.alt, primary: r.lang, start: Math.min(p.start, r.altStart) };
  }
 } catch (e) { console.error(e); }
 return p;
};
// Курсы и практика казахского — только в Казахстане.
if (base357.languageTask16) languageTask16 = function(language, mode, ...rest){
 if (langOn357(language) && typeof s !== 'undefined' && s && s.country !== langs357[language].country) {
  if (typeof toast === 'function') toast('Курсы и практика ' + (langs357[language].phr || langs357[language].gen + ' языка') + ' — только ' + langs357[language].where + '.'); /* 366.1: phr */
  return;
 }
 return base357.languageTask16.call(this, language, mode, ...rest);
};
// «Языки»: карточка казахского — тому, кто его знает, учит или живёт в Казахстане.
if (base357.languagesView16) languagesView16 = function(...args){
 const html = base357.languagesView16.apply(this, args);
 try {
  const hide = Object.keys(langs357).filter(l => langOn357(l) && !langShown357(l));
  if (!hide.length || typeof document === 'undefined') return html;
  const box = document.createElement('div'); box.innerHTML = html; let changed = false;
  for (const card of [...box.querySelectorAll('.path-card')]) {
   const calls = [...card.querySelectorAll('button')].map(b => b.getAttribute('onclick') || '').join(' ');
   const m = /(?:languageTask16|declareNative16)\('(\w+)'/.exec(calls);
   if (m && hide.includes(m[1])) { card.remove(); changed = true; }
  }
  return changed ? box.innerHTML : html;
 } catch (e) { console.error(e); return html; }
};
// Клубы казахского — только в Казахстане.
if (base357.languageClubsMenu53) languageClubsMenu53 = function(...args){
 const hide = Object.keys(langs357).filter(l => langOn357(l) && typeof s !== 'undefined' && s && s.country !== langs357[l].country).map(l => lang16[l] + ' · ');
 if (!hide.length) return base357.languageClubsMenu53.apply(this, args);
 const old = show; let done = false;
 show = function(title, text, opts = [], ...more){
  if (done) return old.call(this, title, text, opts, ...more);
  done = true;
  const list = Array.isArray(opts) ? opts.filter(o => !hide.some(h => String((o && o.label) || '').startsWith(h))) : opts;
  return old.call(this, title, text, list, ...more);
 };
 try { return base357.languageClubsMenu53.apply(this, args); } finally { show = old; }
};
