'use strict';
// Сборка 399 «Филиппины, Д3: культура и открытие»: дописывает книги и пьесы из fixes399-data.js в каталог 245 при загрузке (как fixes355.js).
// Новые id — после последних (B1342…, P0673…); повторный вызов и уже существующий id ничего не дублируют.
// Пьесам — строки playMeta286 (жанр, известность, классика); ролям — пол (roleSex2752 ошибается у филиппинских имён).
// В сохранение ничего не пишется, случайные числа игры не тратятся.
if (typeof catalog245 !== 'undefined' && typeof books399 !== 'undefined') {
  const addNew399 = (list, add) => {
    if (!Array.isArray(list)) return;
    const have = new Set(list.map(x => x.id));
    for (const x of add) if (!have.has(x.id)) list.push(x);
  };
  addNew399(catalog245.books, books399);
  addNew399(catalog245.plays, plays399);
  if (typeof playMeta286 !== 'undefined') for (const id of Object.keys(playMeta399)) if (!(id in playMeta286)) playMeta286[id] = playMeta399[id];
  if (typeof roleSex399 !== 'undefined') {
    if (typeof roleFemale2752 !== 'undefined') for (const r of roleSex399.f) roleFemale2752.add(r);
    if (typeof roleMale2752 !== 'undefined') for (const r of roleSex399.m) roleMale2752.add(r);
  }
}
