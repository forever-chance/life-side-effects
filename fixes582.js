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
