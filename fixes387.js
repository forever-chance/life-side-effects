'use strict';
// Сборка 387 «ОАЭ, Д2 и Д3: культура и открытие»: дописывает книги и пьесы из fixes387-data.js в каталог 245 при загрузке (как fixes355.js).
// Новые id — после последних (B1329…, P0669…); повторный вызов и уже существующий id ничего не дублируют.
// Пьесам — строки playMeta286 (жанр, известность, классика); ролям — пол (roleSex2752 ошибается у арабских имён).
// В сохранение ничего не пишется, случайные числа игры не тратятся.
if (typeof catalog245 !== 'undefined' && typeof books387 !== 'undefined') {
  const addNew387 = (list, add) => {
    if (!Array.isArray(list)) return;
    const have = new Set(list.map(x => x.id));
    for (const x of add) if (!have.has(x.id)) list.push(x);
  };
  addNew387(catalog245.books, books387);
  addNew387(catalog245.plays, plays387);
  if (typeof playMeta286 !== 'undefined') for (const id of Object.keys(playMeta387)) if (!(id in playMeta286)) playMeta286[id] = playMeta387[id];
  if (typeof roleSex387 !== 'undefined') {
    if (typeof roleFemale2752 !== 'undefined') for (const r of roleSex387.f) roleFemale2752.add(r);
    if (typeof roleMale2752 !== 'undefined') for (const r of roleSex387.m) roleMale2752.add(r);
  }
}
