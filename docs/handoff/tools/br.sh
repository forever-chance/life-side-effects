#!/bin/bash
# semaphore: max 2 browsers
L=${TMPDIR:-/tmp}/br-locks; mkdir -p "$L"
while true; do
  for i in 1 2; do
    exec 9>"$L/slot$i.lock"
    if flock -n 9; then "$@"; rc=$?; exit $rc; fi
  done
  sleep 2
done
