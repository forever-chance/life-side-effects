#!/bin/bash
# semaphore: max 2 browsers. Без flock (на macOS его нет); чужие прогоны считаются по процессам.
L=${TMPDIR:-/tmp}/br-locks2; mkdir -p "$L"
running() { ps -axo command | grep -- '--disable-field-trial-config' | grep -v -- '--type=' | grep -vc grep; }
while true; do
  for i in 1 2; do
    d="$L/slot$i"
    if mkdir "$d" 2>/dev/null; then
      echo $$ > "$d/pid"
      if [ "$(running)" -lt 2 ]; then
        trap 'rm -rf "$d"' EXIT
        "$@"; exit $?
      fi
      rm -rf "$d"
    else
      p=$(cat "$d/pid" 2>/dev/null)
      [ -n "$p" ] && ! kill -0 "$p" 2>/dev/null && rm -rf "$d"
    fi
  done
  sleep 5
done
