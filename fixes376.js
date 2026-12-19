'use strict';
// Сборка 376 «Аргентина, Д3: культура и открытие»: дописывает книги и пьесы из fixes376-data.js в каталог 245 при загрузке (как fixes355.js).
// Новые id — после последних (B1312…, P0664…); повторный вызов и уже существующий id ничего не дублируют.
// Пьесам — строки playMeta286 (жанр, известность, классика); ролям — пол (roleSex2752 ошибается у аргентинских имён).
// В сохранение ничего не пишется, случайные числа игры не тратятся.
if (typeof catalog245 !== 'undefined' && typeof books376 !== 'undefined') {
  const addNew376 = (list, add) => {
    if (!Array.isArray(list)) return;
    const have = new Set(list.map(x => x.id));
    for (const x of add) if (!have.has(x.id)) list.push(x);
  };
  addNew376(catalog245.books, books376);
  addNew376(catalog245.plays, plays376);
  if (typeof playMeta286 !== 'undefined') for (const id of Object.keys(playMeta376)) if (!(id in playMeta286)) playMeta286[id] = playMeta376[id];
  if (typeof roleSex376 !== 'undefined') {
    if (typeof roleFemale2752 !== 'undefined') for (const r of roleSex376.f) roleFemale2752.add(r);
    if (typeof roleMale2752 !== 'undefined') for (const r of roleSex376.m) roleMale2752.add(r);
  }
}
