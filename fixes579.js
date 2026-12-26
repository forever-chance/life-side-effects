'use strict';
// Сборка 579 «Перу, Д2 и Д3: культура и открытие»: дописывает книги и пьесы из fixes579-data.js в каталог 245 при загрузке (как fixes355.js).
// Новые id — после последних (B1500…, P0750…); повторный вызов и уже существующий id ничего не дублируют.
// Пьесам — строки playMeta286 (жанр, известность, классика); ролям — пол (roleSex2752 ошибается у перуанских имён).
// В сохранение ничего не пишется, случайные числа игры не тратятся.
if (typeof catalog245 !== 'undefined' && typeof books579 !== 'undefined') {
  const addNew579 = (list, add) => {
    if (!Array.isArray(list)) return;
    const have = new Set(list.map(x => x.id));
    for (const x of add) if (!have.has(x.id)) list.push(x);
  };
  addNew579(catalog245.books, books579);
  addNew579(catalog245.plays, plays579);
  if (typeof playMeta286 !== 'undefined') for (const id of Object.keys(playMeta579)) if (!(id in playMeta286)) playMeta286[id] = playMeta579[id];
  if (typeof roleSex579 !== 'undefined') {
    if (typeof roleFemale2752 !== 'undefined') for (const r of roleSex579.f) roleFemale2752.add(r);
    if (typeof roleMale2752 !== 'undefined') for (const r of roleSex579.m) roleMale2752.add(r);
  }
}
