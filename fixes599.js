'use strict';
// Сборка 599 «Монголия, Д2 и Д3: культура и открытие»: дописывает книги и пьесы из fixes599-data.js в каталог 245 при загрузке (как fixes355.js).
// Новые id — с запасом (B1640…, P0820…); повторный вызов и уже существующий id ничего не дублируют.
// Пьесам — строки playMeta286 (жанр, известность, классика); ролям — пол (roleSex2752 ошибается у монгольских имён).
// В сохранение ничего не пишется, случайные числа игры не тратятся.
if (typeof catalog245 !== 'undefined' && typeof books599 !== 'undefined') {
  const addNew599 = (list, add) => {
    if (!Array.isArray(list)) return;
    const have = new Set(list.map(x => x.id));
    for (const x of add) if (!have.has(x.id)) list.push(x);
  };
  addNew599(catalog245.books, books599);
  addNew599(catalog245.plays, plays599);
  if (typeof playMeta286 !== 'undefined') for (const id of Object.keys(playMeta599)) if (!(id in playMeta286)) playMeta286[id] = playMeta599[id];
  if (typeof roleSex599 !== 'undefined') {
    if (typeof roleFemale2752 !== 'undefined') for (const r of roleSex599.f) roleFemale2752.add(r);
    if (typeof roleMale2752 !== 'undefined') for (const r of roleSex599.m) roleMale2752.add(r);
  }
}
