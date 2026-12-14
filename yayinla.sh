#!/bin/bash
# Siteyi yayina alir: Ingilizce sayfalari ve sitemap'i yeniden uretir, degisiklikleri commit'ler ve push eder.
# Kullanim (proje klasorunden):  bash yayinla.sh "Degisiklik aciklamasi"
# Netlify, GitHub'a gelen push'u otomatik yayinlar.
set -e
cd "$(dirname "$0")"
MSG="${1:-Site guncellemesi}"
if command -v python3 >/dev/null 2>&1; then
  python3 tools/en-uret.py
else
  echo "UYARI: python3 bulunamadi; Ingilizce sayfalar ve sitemap yeniden uretilmedi."
fi
git add -A
git commit -m "$MSG" || echo "Commit edilecek degisiklik yok."
git push origin main
