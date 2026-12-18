'use strict';
// Сборка 362 «Казахстан, Д3: культура»: дописывает книги и пьесы из fixes362-data.js в каталог 245 при загрузке (как fixes355.js).
// Новые id — после последних (B1276…, P0654…); повторный вызов и уже существующий id ничего не дублируют.
// Пьесам — строки playMeta286 (жанр, известность, классика); ролям — пол (roleSex2752 ошибается у казахских женских имён).
// В сохранение ничего не пишется, случайные числа игры не тратятся.
if (typeof catalog245 !== 'undefined' && typeof books362 !== 'undefined') {
  const addNew362 = (list, add) => {
    if (!Array.isArray(list)) return;
    const have = new Set(list.map(x => x.id));
    for (const x of add) if (!have.has(x.id)) list.push(x);
  };
  addNew362(catalog245.books, books362);
  addNew362(catalog245.plays, plays362);
  if (typeof playMeta286 !== 'undefined') for (const id of Object.keys(playMeta362)) if (!(id in playMeta286)) playMeta286[id] = playMeta362[id];
  if (typeof roleSex362 !== 'undefined') {
    if (typeof roleFemale2752 !== 'undefined') for (const r of roleSex362.f) roleFemale2752.add(r);
    if (typeof roleMale2752 !== 'undefined') for (const r of roleSex362.m) roleMale2752.add(r);
  }
}
