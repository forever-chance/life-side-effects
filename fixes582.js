'use strict';
// Сборка 582 «Нигерия, Д2 и Д3: культура и открытие»: дописывает книги и пьесы из fixes582-data.js в каталог 245 при загрузке (как fixes355.js).
// Новые id — с запасом (B1520…, P0760…); повторный вызов и уже существующий id ничего не дублируют.
// Пьесам — строки playMeta286 (жанр, известность, классика); ролям — пол (roleSex2752 ошибается у нигерийских имён).
// В сохранение ничего не пишется, случайные числа игры не тратятся.
if (typeof catalog245 !== 'undefined' && typeof books582 !== 'undefined') {
  const addNew582 = (list, add) => {
    if (!Array.isArray(list)) return;
    const have = new Set(list.map(x => x.id));
    for (const x of add) if (!have.has(x.id)) list.push(x);
  };
  addNew582(catalog245.books, books582);
  addNew582(catalog245.plays, plays582);
  if (typeof playMeta286 !== 'undefined') for (const id of Object.keys(playMeta582)) if (!(id in playMeta286)) playMeta286[id] = playMeta582[id];
  if (typeof roleSex582 !== 'undefined') {
    if (typeof roleFemale2752 !== 'undefined') for (const r of roleSex582.f) roleFemale2752.add(r);
    if (typeof roleMale2752 !== 'undefined') for (const r of roleSex582.m) roleMale2752.add(r);
  }
}

// ---------- 582 по проверке: «Случайная семья» в Нигерии (cfg582, fixes582-data.js) ----------
// Действует только при рождении (start), только в Нигерии и только когда выбрано «Случайная семья»: ручные режимы,
// другие страны, люди мира и старые сохранения не меняются.
if (typeof cfg582 !== 'undefined') {
  if (typeof names271 === 'object' && names271.origins) for (const [o, d] of Object.entries(names582)) {
    names271.origins[o] = { f: d.f.split(' '), m: d.m.split(' '), surnames: d.s.split(' ') };
    if (typeof originCulture271 === 'object') originCulture271[o] = 'ng';
    if (typeof familyNameCountries166 === 'object') familyNameCountries166[o] = 'ng';
    if (typeof portraitRegion27540 !== 'undefined') portraitRegion27540[o] = 'af';
  }
  const weighted582 = table => {
    const list = Object.entries(table);
    let r = Math.random() * list.reduce((n, [, w]) => n + w, 0);
    for (const [k, w] of list) if ((r -= w) < 0) return k;
    return list[list.length - 1][0];
  };
  // Вероятность, что два независимых жребия народа в этом городе совпадут.
  const chanceSame582 = city => {
    const w = { ...demography165.ng.base };
    for (const [g, v] of Object.entries(demography165.ng.cities[city] || {})) w[g] = (w[g] || 0) + v;
    const sum = Object.values(w).reduce((n, v) => n + v, 0);
    return Object.values(w).reduce((n, v) => n + (v / sum) ** 2, 0);
  };
  let random582 = false;
  if (typeof start === 'function') {
    const base = start;
    start = function (...a) {
      random582 = document.getElementById('familyOrigin17')?.value === 'random';
      try { return base.apply(this, a); } finally { random582 = false; }
    };
  }
  if (typeof initializeIdentity17 === 'function') {
    const base = initializeIdentity17;
    initializeIdentity17 = function (mode, ...rest) {
      if (!random582 || (s.birthCountry || s.country) !== 'ng' || typeof demographicOrigin165 !== 'function')
        return base.call(this, mode, ...rest);
      const plan = weighted582(cfg582.modes), count = s.people.filter(p => ['Мать', 'Отец'].includes(p.role)).length;
      // west: каким по счёту родителям достаётся западноафриканское происхождение.
      const west = plan === 'west' ? weighted582(cfg582.west) : null;
      const westAt = !west ? [] : count < 2 || Math.random() < cfg582.both ? [0, 1] : [Math.random() < .5 ? 0 : 1];
      const draw = demographicOrigin165, keep = migrantOrigins17.ng;
      let i = 0, first = null;
      demographicOrigin165 = function (country, city, ...args) {
        if (country !== 'ng' || !city) return draw.call(this, country, city, ...args);
        if (westAt.includes(i++)) return west;
        if (first) {
          const p = chanceSame582(city);
          if (Math.random() < Math.max(0, (cfg582.same - p) / (1 - p))) return first;
        }
        const origin = draw.call(this, country, city, ...args);
        first ??= origin;
        return origin;
      };
      if (['mixed', 'migrant', 'settled'].includes(plan)) migrantOrigins17.ng = weighted582(cfg582.foreign);
      let out;
      try { out = base.call(this, west ? 'local' : plan, ...rest); }
      finally { demographicOrigin165 = draw; migrantOrigins17.ng = keep; }
      // Гражданство: получивший нигерийское натурализацией от прежнего отказывается (Конституция, ст. 28); Индия и Китай
      // двух гражданств не допускают.
      const parents = s.people.filter(p => ['Мать', 'Отец'].includes(p.role));
      if (plan === 'settled') {
        for (const p of parents) p.citizenships = ['ng'];
        s.citizenships = ['ng'];
        s.identity17.citizenshipClaims166 = birthCitizenshipClaims166('ng', parents, s.birthYear ?? s.year, s.birthMonth);
      } else if (s.citizenships.includes('ng')) s.citizenships = s.citizenships.filter(c => c !== 'in' && c !== 'cn');
      return out;
    };
  }
}
