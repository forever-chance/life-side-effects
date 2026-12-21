// 275.75: общая проверка порядка файлов в index.html — одна на все тесты.
// Раньше каждый тест держал свою регулярку «что может стоять после меня до bootstrap61.js» и падал
// с каждой новой сборкой. Правило одно: после файла X допустимы точечные сборки (fixes*.js — их
// всегда дописывают в конец) и файлы сборок не младше X (первые три цифры номера: hours302 → 302,
// pensions2831 → 283, fixes27565 → 275, twins287 → 287), а также storage304.js и forks306.js,
// которые по договорённости стоят последними перед bootstrap61.js.
//   const ORD = require('./order_check');
//   ORD.scripts(html)            → список файлов по порядку (без ?v=)
//   ORD.tail(order, i, end)      → true, если всё между order[i] и order[end] (не включая) допустимо
//   ORD.bad(order, i, end)       → что недопустимо (для сообщения)
const LAST = new Set(['storage304.js', 'forks306.js']);
// Сборки, которые вышли позже своего номера (параллельные и отложенные): номер по времени выхода.
const LATE = { learn403: 403 /* 403: обучение — после 395, перед fixes27590*.js и oil393*.js */ , fixes395: 395 /* 395: чистка мёртвых окон — после 394 */ , fixes394: 394 /* 394: сверка №25 — после 386, 391 */ , auto386: 386 /* 386: «Личная жизнь сама» — после 385 */ , plans385: 385 /* 385: «Свои планы» — после 383, перед 390 */ , country391: 391 /* 391: «Жизнь в стране» */ , nk390: 390 /* 390: «Семьи с Севера» — после 389 */ , view383: 383 /* 383: «Мировоззрение» — после 381 и 382 */ , fixes381: 381 /* 381: «Фон III» */ , char382: 382 /* 382: «Характер решает» */ , turn379: 379 /* 379: «Возрастные переломы» */ , invest378: 378 /* 378: «Вложения и траты» */ , move377: 377 /* 377: «Переехать к партнёру» */ , fixes375: 376 /* 375: «Фон II» — вышла после 376 */ , fixes373: 373 /* 373: сверка №22 — после 372 */ , prof371: 371 /* 371: после 369 (370 — параллельно) */ , prof368: 368 /* 368: после 367 */ , idol367: 367 /* 367: после 364 (366 — параллельно) */ , fixes364: 364 /* 364: после 363 */ , step363: 363 /* 363: после 361 и 362 */ , birthday361: 361 /* 361: после 359 (360 — параллельно) */ , wedding359: 359 /* 359: после 357 (358 — параллельно) */ , fixes27599: 354 /* 275.99: после 350–354 */ , idol354: 354 /* 354: после 351 (353 — параллельно) */ , followups352: 352 /* 352: после 350 */ , volunteer348: 348 /* 348: после 343–347 */ , circles347: 347 /* 347: после 346 */, prof346: 346 /* 346: после 343, 344, 345 и 275.96 */ , practice343: 343 /* 343: после 340–342 */ , money344: 344 /* 344: после 342 и 343 */, jobs299: 300, pensions2831: 296, districts288: 293, emigr310: 313, biz312: 314, romance316: 317, childhood289: 292, pets291: 292, mortality2581: 317 /* 275.77: точечная 258.1 — поздний файл */, where278: 323 /* 278: вышла после 322 */, where2781: 323 /* 278.1: вышла после 278 */, illness281: 330 /* 281: вышла после 330 */, habits2811: 330 /* 281.1: после 281 */, news333: 333 /* 333: после 332 и 275.93 */ , fate334: 334 /* 334: после 333 и 275.93 */ , remote336: 336 /* 336: после 335 */ , career337: 337 /* 337: после 336 и 335 */ , elder338: 338 /* 338: после 336 и 337 */ , kin339: 339 /* 339: после 337 и 338 */ , family340: 340 /* 340: после 339 и 275.95 */ , admission345: 345 /* 345: после 344 и 275.96 */, divorce341: 341 /* 341: после 340 */ , mirror342: 342 /* 342: после 341 */ };
function scripts(html){ return [...String(html).matchAll(/<script src="([^"?]+)/g)].map(m => m[1]); }
function major(name){
  const stem = String(name).replace(/\.js$/, '').replace(/-(data|win|hints|freq-data|freq|circle-data|q)$/, ''); // 395.1: и -q (fixes27590-q.js — номер 275, а не «нет номера»)
  if(LATE[stem]) return LATE[stem];
  const m = stem.match(/(\d+)$/);
  if(!m) return null;
  return Number(m[1].slice(0, 3));
}
function allowed(x, f){
  if(LAST.has(f) || /^fixes\d+(-[a-z]+)?\.js$/.test(f)) return true;
  const a = major(x), b = major(f);
  if(a == null || b == null) return false;
  return b >= a;
}
function bad(order, i, end){
  if(typeof i === 'string') i = order.indexOf(i);
  if(typeof end === 'string') end = order.indexOf(end);
  if(i < 0 || end < 0 || end <= i) return ['(нет файла или порядок обратный)'];
  return order.slice(i + 1, end).filter(f => !allowed(order[i], f));
}
function tail(order, i, end){ return bad(order, i, end).length === 0; }
module.exports = { scripts, major, allowed, bad, tail };
