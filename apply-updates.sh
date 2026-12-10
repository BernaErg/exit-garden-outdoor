#!/bin/bash
cd "$(dirname "$0")"
rm -f .git/index.lock
for f in *_v2.html; do [ -e "$f" ] && mv -f "$f" "${f/_v2/}"; done
git add -A
git commit -m "Hakkimizda/uretim/surdurulebilirlik duzeltmeleri, harita filtresi kaldirildi, kataloglar eklendi"
git push origin main
