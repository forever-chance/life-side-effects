'use strict';
// Сборка 597 «Новая Зеландия, Д2 и Д3: культура и открытие»: дописывает книги и пьесы из fixes597-data.js в каталог 245 при загрузке (как fixes355.js).
// Новые id — с запасом (B1600…, P0800…); повторный вызов и уже существующий id ничего не дублируют.
// Пьесам — строки playMeta286 (жанр, известность, классика); ролям — пол (roleSex2752 ошибается у новозеландских имён).
// В сохранение ничего не пишется, случайные числа игры не тратятся.
if (typeof catalog245 !== 'undefined' && typeof books597 !== 'undefined') {
  const addNew597 = (list, add) => {
    if (!Array.isArray(list)) return;
    const have = new Set(list.map(x => x.id));
    for (const x of add) if (!have.has(x.id)) list.push(x);
  };
  addNew597(catalog245.books, books597);
  addNew597(catalog245.plays, plays597);
  if (typeof playMeta286 !== 'undefined') for (const id of Object.keys(playMeta597)) if (!(id in playMeta286)) playMeta286[id] = playMeta597[id];
  if (typeof roleSex597 !== 'undefined') {
    if (typeof roleFemale2752 !== 'undefined') for (const r of roleSex597.f) roleFemale2752.add(r);
    if (typeof roleMale2752 !== 'undefined') for (const r of roleSex597.m) roleMale2752.add(r);
  }
}
