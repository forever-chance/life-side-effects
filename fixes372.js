'use strict';
// Сборка 372 «Кения, Д3: культура и открытие»: дописывает книги и пьесы из fixes372-data.js в каталог 245 при загрузке (как fixes355.js).
// Новые id — после последних (B1295…, P0659…); повторный вызов и уже существующий id ничего не дублируют.
// Пьесам — строки playMeta286 (жанр, известность, классика); ролям — пол (roleSex2752 ошибается у кенийских имён).
// В сохранение ничего не пишется, случайные числа игры не тратятся.
if (typeof catalog245 !== 'undefined' && typeof books372 !== 'undefined') {
  const addNew372 = (list, add) => {
    if (!Array.isArray(list)) return;
    const have = new Set(list.map(x => x.id));
    for (const x of add) if (!have.has(x.id)) list.push(x);
  };
  addNew372(catalog245.books, books372);
  addNew372(catalog245.plays, plays372);
  if (typeof playMeta286 !== 'undefined') for (const id of Object.keys(playMeta372)) if (!(id in playMeta286)) playMeta286[id] = playMeta372[id];
  if (typeof roleSex372 !== 'undefined') {
    if (typeof roleFemale2752 !== 'undefined') for (const r of roleSex372.f) roleFemale2752.add(r);
    if (typeof roleMale2752 !== 'undefined') for (const r of roleSex372.m) roleMale2752.add(r);
  }
}
