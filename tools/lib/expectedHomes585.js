'use strict';
// Пары цен из прогона фиксированных жизней до и после 585.
// Только эталон до 585 получает точечную замену. Каталог и формулы
// отдельно проверяются verify585_houses и verify585_mutations.
const cases = {
  // seed: старая цена, аренда, новая цена, аренда, где хранилась запись
  3573: [127866, 666, 549822, 2866, 'both'],
  3607: [107681, 569, 1640552, 8667, 'parent'],
  3609: [145992, 774, 627765, 3327, 'parent'],
  5698: [79911, 423, 10356516, 54834, 'birth'],
  5718: [349720, 1819, 594523, 3093, 'both'],
  5719: [211696, 1145, 359882, 1946, 'parent'],
  5808: [47058, 256, 2743469, 14918, 'both'],
  5818: [102477, 534, 13280942, 69131, 'both'],
  5838: [45008, 244, 4500762, 24352, 'both']
};
module.exports = function expectedHomes585(snaps, seed, git) {
  if (!cases[seed] || git('CHANGES-585.txt')) return snaps;
  const [oldPrice, oldRent, purchase, rent, where] = cases[seed];
  return snaps.map(raw => {
    const s = JSON.parse(raw);
    function update(row) {
      if (row?.purchase === oldPrice && row.rent === oldRent) {
        row.purchase = purchase;
        row.rent = rent;
      }
    }
    if (where !== 'birth') update(s.people?.[0]?.home59?.listing);
    if (where !== 'parent') update(s.dossier87?.birth?.home?.listing);
    return JSON.stringify(s);
  });
};
