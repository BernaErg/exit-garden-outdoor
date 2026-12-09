#!/bin/bash
# EXIT Garden - tüm güncellemeleri uygular. Proje klasöründe çalıştır: bash apply-updates.sh
set -e
rm -f .git/index.lock
for f in *_v2.html koleksiyon_v6.html; do
  t="${f/_v2/}"; t="${t/_v6/}"
  mv -f "$f" "$t"
done
[ -f admin/index_new.html ] && mv -f admin/index_new.html admin/index.html
git rm -f --ignore-unmatch urun-nirvana-takim.html urun-bianca-takim-oturma-grubu.html urun-sofa-story.html urun-lounger-ahsap.html urun-lounger-tekli.html urun-daisy.html urun-perla-ikili.html urun-comfort.html urun-enzo-dogo.html urun-enzo-bar-masasi.html urun-jupiter-sehpa-antrasit.html urun-barbeku-kapak-acik.html urun-donna-masa-takimi-seramik-krem.html kategori-bar-bistro.html
git add -A
git commit -m "Yeni urunler (Tenedos, Nirvana, Nero, Comfi, Pandora), kategori sayfalari, Oturma kapagi, Bar-Barbeku kategorisi"
git push origin main
