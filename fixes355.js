'use strict';
// Сборка 355 «Кино, театр, книги поздних стран»: дописывает книги и пьесы из fixes355-data.js в каталог 245 при загрузке.
// Новые id — после последних (B1263…, P0621…); повторный вызов и уже существующий id ничего не дублируют.
// Пьесам — строки playMeta286 (жанр, известность, классика), иначе репертуар 286 принял бы их за малоизвестную драму.
// В сохранение ничего не пишется, случайные числа игры не тратятся.
if (typeof catalog245 !== 'undefined' && typeof books355 !== 'undefined') {
  const addNew355 = (list, add) => {
    if (!Array.isArray(list)) return;
    const have = new Set(list.map(x => x.id));
    for (const x of add) if (!have.has(x.id)) list.push(x);
  };
  addNew355(catalog245.books, books355);
  addNew355(catalog245.plays, plays355);
  if (typeof playMeta286 !== 'undefined') for (const id of Object.keys(playMeta355)) if (!(id in playMeta286)) playMeta286[id] = playMeta355[id];
  // Пол ролей: roleSex2752 решает по окончанию имени и ошибается у «Мэри Тайрон», «Кэтлин», «Кришна» — такие имена дописываются в его списки.
  if (typeof roleSex355 !== 'undefined') {
    if (typeof roleFemale2752 !== 'undefined') for (const r of roleSex355.f) roleFemale2752.add(r);
    if (typeof roleMale2752 !== 'undefined') for (const r of roleSex355.m) roleMale2752.add(r);
  }
}
