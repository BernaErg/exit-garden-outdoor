#!/bin/bash
# Proje klasöründe çalıştır: bash apply-updates.sh
rm -f .git/index.lock
for f in *_v2.html; do mv -f "$f" "${f/_v2/}"; done
git add -A
git commit -m "Urun sayfalari: yatay galeri, daha genis gorsel alani"
git push origin main
