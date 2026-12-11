#!/bin/bash
cd "$(dirname "$0")"
rm -f .git/index.lock
for f in *_v2.html; do [ -e "$f" ] && mv -f "$f" "${f/_v2/}"; done
[ -e admin/index_v2.html ] && mv -f admin/index_v2.html admin/index.html
# eski oturma grubu gorselleri
rm -f sd-poseidon-bar-1.jpg sd-hector-1.jpg sd-hector-2.jpg sd-hector-3.jpg sd-hector-4.jpg hector-sandalye-1.png artemis-bar-sandalye-yeni-1.png artemis-bar-sandalye-yeni-2.png artemis-bar-sandalye-kapak.jpg hector-sandalye-2.png concept-masa.png enzo-masa-new-1.png enzo-masa-new-2.png enzo-masa-yeni-1.png enzo-masa-yeni-2.png donna-masa-yeni.png donna-masa-gri-krem.png donna-masa-krem-yeni.png urun-artemis-bar-masasi.html bistro-bar-masa-1.png bistro-bar-masa-2.png renk-secenekleri.jpg hero-enzo.mp4 hero-nirvana.mp4 hero-tenedos.mp4 athena-oturma-grubu-1.png athena-oturma-grubu-2.png athena-oturma-grubu-3.png athena-takim-new-1.png athena-takim-new-2.png \
 burce-oturma-grubu-yeni-1.png burce-oturma-grubu-yeni-2.png burce-oturma-new-1.png burce-oturma-new-2.png comfi-1.png \
 enzo-oturma-grubu-yeni-1.png enzo-oturma-grubu-yeni-2.png enzo-oturma-new-1.png hector-takim-new-1.png hector-takim-new-2.png hector-takim.png \
 nero-1.png nero-2.png nero-3.png nero-4.png nirvana-1.png pandora-1.png pandora-2.png pandora-3.png pandora-4.png tenedos-1.png
git add -A
git commit -m "Kategori urun adlari Ingilizce; kapak foto ve galeri siralari (Next, Nona, Vera, Hector, Poseidon Bar, Sandalyeler kapagi)"
git push origin main
