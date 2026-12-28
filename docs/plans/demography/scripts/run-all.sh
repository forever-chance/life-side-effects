#!/bin/sh
# Все прогоны по очереди, на каждую страну отдельный процесс (память не копится). Готовые пропускаются.
cd "$(dirname "$0")" || exit 1
for cc in nl rs ru us br jp fr es de uk ca kr cn mx it au tr za th no in id eg ma pl kz ke ar ae ph pe ng jm mn nz sg; do
  [ -f "../raw/main-$cc.json.gz" ] || nice -n 15 node run.js main "$cc"
done
for v in ng582:ng tz581:tz np583:np; do
  [ -f "../raw/${v%:*}-${v#*:}.json.gz" ] || nice -n 15 node run.js "${v%:*}" "${v#*:}"
done
echo "ВСЁ"
