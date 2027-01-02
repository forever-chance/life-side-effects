'use strict';
// Сборка 598 «Сингапур, Д2 и Д3: культура и открытие»: дописывает книги и пьесы из fixes598-data.js в каталог 245 при загрузке (как fixes355.js).
// Новые id — с запасом (B1620…, P0810…); повторный вызов и уже существующий id ничего не дублируют.
// Пьесам — строки playMeta286 (жанр, известность, классика); ролям — пол (roleSex2752 ошибается у сингапурских имён).
// В сохранение ничего не пишется, случайные числа игры не тратятся.
if (typeof catalog245 !== 'undefined' && typeof books598 !== 'undefined') {
  const addNew598 = (list, add) => {
    if (!Array.isArray(list)) return;
    const have = new Set(list.map(x => x.id));
    for (const x of add) if (!have.has(x.id)) list.push(x);
  };
  addNew598(catalog245.books, books598);
  addNew598(catalog245.plays, plays598);
  if (typeof playMeta286 !== 'undefined') for (const id of Object.keys(playMeta598)) if (!(id in playMeta286)) playMeta286[id] = playMeta598[id];
  if (typeof roleSex598 !== 'undefined') {
    if (typeof roleFemale2752 !== 'undefined') for (const r of roleSex598.f) roleFemale2752.add(r);
    if (typeof roleMale2752 !== 'undefined') for (const r of roleSex598.m) roleMale2752.add(r);
  }
}
