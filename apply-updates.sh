#!/bin/bash
cd "$(dirname "$0")"
rm -f .git/index.lock
for f in *_v2.html; do [ -e "$f" ] && mv -f "$f" "${f/_v2/}"; done
[ -e admin/index_v2.html ] && mv -f admin/index_v2.html admin/index.html
[ -e mobile_v2.js ] && mv -f mobile_v2.js mobile.js
[ -e mobile_v2.css ] && mv -f mobile_v2.css mobile.css
# eski oturma grubu gorselleri
rm -f sd-hector-c2.jpg sd-hector-c3.jpg sd-enzo-1.jpg sd-enzo-2.jpg sd-enzo-3.jpg sd-enzo-4.jpg sd-hera-1.jpg sd-hera-2.jpg sd-hera-3.jpg sd-hera-5.jpg sd-hera-6.jpg sd-poseidon-bar-1.jpg sd-hector-1.jpg sd-hector-2.jpg sd-hector-3.jpg sd-hector-4.jpg hector-sandalye-1.png artemis-bar-sandalye-yeni-1.png artemis-bar-sandalye-yeni-2.png artemis-bar-sandalye-kapak.jpg hector-sandalye-2.png concept-masa.png enzo-masa-new-1.png enzo-masa-new-2.png enzo-masa-yeni-1.png enzo-masa-yeni-2.png donna-masa-yeni.png donna-masa-gri-krem.png donna-masa-krem-yeni.png urun-artemis-bar-masasi.html bistro-bar-masa-1.png bistro-bar-masa-2.png renk-secenekleri.jpg hero-enzo.mp4 hero-nirvana.mp4 hero-tenedos.mp4 athena-oturma-grubu-1.png athena-oturma-grubu-2.png athena-oturma-grubu-3.png athena-takim-new-1.png athena-takim-new-2.png \
 burce-oturma-grubu-yeni-1.png burce-oturma-grubu-yeni-2.png burce-oturma-new-1.png burce-oturma-new-2.png comfi-1.png \
 enzo-oturma-grubu-yeni-1.png enzo-oturma-grubu-yeni-2.png enzo-oturma-new-1.png hector-takim-new-1.png hector-takim-new-2.png hector-takim.png \
 nero-1.png nero-2.png nero-3.png nero-4.png nirvana-1.png pandora-1.png pandora-2.png pandora-3.png pandora-4.png tenedos-1.png
# audit temizligi: kullanilmayan dosyalar, eski buyuk gorsel orijinalleri (yerine -o.jpg), dahili/test dosyalar
rm -f .DS_Store 'C Sehpa_ Ireca Renkler.png' Concept_Masa.png 'ENZO- Oturma Grubu 1.webp' 'ENZO-Oturma Grubu 2.png' aqua-sezlong-1.png aqua-sezlong-2.png armada-sezlong-cabana.png armada-yeni-1.png armada-yeni-2.png armchair.jpg artemis-bar-sandalyesi.png athena-foto-1.png athena-foto-2.png athena-foto-3.png athena-specs.png barbeku-kapak-acik.png barbeku-yeni-1.png barbeku-yeni-2.png beach_chair.jpg bianca-takim-oturma-grubu.png bistro-bar-masa-artemis-1.png bistro-bar-masa-artemis-2.png bistro-bar-masa-artemis-3.png bract-sehpa-1.png bract-sehpa-2.png burce-bank-new-1.png burce-bank-new-2.png burce-bank.png burce-oturma-grubu-2.png c-sehpa-compact.png c-sehpa-yeni-1.png c-sehpa-yeni-2.png comfort-sandalye-siyah-iskelet-bej-minder.png daisy-sezlong-mint-iskelet-krem-kumas.png dido-sehpa-yeni-3.jpg dido-sehpa.png diko-sehpa-1.png diko-sehpa-2.png dogo-bank-1.png dogo-bank-2.png donna-bar-masa.png donna-masa-takimi-antrasit.png donna-masa-takimi-seramik-krem.png donna-video-poster.jpg enzo-bar-masasi.png enzo-masa-dogo-bank-iroco.png enzo-oturma-grubu.png enzo-video-1-poster.jpg enzo-video-1.mp4 enzo-video-poster.jpg enzo2.png fuar-foto-1.webp fuar-foto-2.webp fuar-foto-3.webp fuar-foto-4.webp fuar-foto-5.webp fuar-foto-6.webp fuar-foto-7.webp fuar-foto-8.webp fuar-gorsel.png hero-animasyon.html hero-enzo.jpg hero-nirvana.jpg hero-tenedos.jpg houston-sezlong.png iletisim-sayfasi-gorsel.png jupiter-sehpa-antrasit.png koleksiyon_test123.html logo_full_trans.png lounger_ahsap.jpg lounger_tekli.jpg mz-donna-2.jpg mz-qubic-4.jpg mz-qubic-5.jpg mz-qubic-6.jpg mz-qubic-7.jpg nirvana-2.png nirvana-hero-banner-3-poster.jpg nirvana-hero-banner-3.mp4 nirvana-takim.png os-athena-1.jpg os-hector-9.jpg panel.html perla-ikili-sezlong.png perla_ikili_2.jpg proje-1.jpg proje-2.jpg proje-3.jpg proje-4.jpg proje-5.jpg proje-6.jpg proje-7.jpg proje-8.jpg proje-9.jpg renk-secenekleri-tr.jpg sd-nero-2.jpg sd-pele-bar-5.jpg showroom-disgorunum.png sofa-story-video-poster.jpg sofa-story-video.mp4 sofa_group.jpg sofa_story.jpg sss-sayfasi-gorsel.png supabase-fix.sql supabase-fuarlar.sql supabase-katalog.sql sz-armada-1.jpg test_rw.txt uretim_tesisi.jpg
# urun fotograf guncellemesi: degistirilen eski gorseller
rm -f os-nirvana-3.jpg os-comfi-1.jpg os-comfi-1-t.jpg sz-perla-ikili-1.jpg sz-perla-ikili-2.jpg sz-perla-ikili-3.jpg sz-perla-ikili-4.jpg sz-perla-ikili-2-t.jpg sz-daisy-3.jpg mz-qubic-1.jpg mz-qubic-2.jpg mz-qubic-1-t.jpg mz-donna-1.jpg mz-donna-3.jpg mz-donna-1-t.jpg sd-tim-1.jpg sd-tim-2.jpg sd-tim-1-t.jpg sd-riva-1.jpg sd-riva-2.jpg sd-riva-3.jpg sd-riva-4.jpg sd-riva-1-t.jpg sd-vera-1.jpg sd-vera-2.jpg sd-vera-3.jpg sd-vera-2-t.jpg sd-reina-1.jpg sd-reina-2.jpg sd-reina-3.jpg sd-reina-1-t.jpg dido-sehpa-yeni-3-o.jpg donna-bar-masa-o.jpg donna-bar-masa-t.jpg
# muzik kaldirildi
rm -f audio/zen-ambient.mp3
# push sirasinda olusan eski kopya dosyalar (ornek: "urun-x 2.html")
rm -f *\ [0-9].html admin/*\ [0-9].html
# Ingilizce sayfalar (en/) ve sitemap: bekleyen _v2 dosyalarini yerine koy, sonra Turkce sayfalardan yeniden uret
for f in en/*_v2.html; do [ -e "$f" ] && mv -f "$f" "${f/_v2/}"; done
[ -e sitemap_v2.xml ] && mv -f sitemap_v2.xml sitemap.xml
if command -v python3 >/dev/null 2>&1; then python3 tools/en-uret.py; else echo "UYARI: python3 bulunamadi, Ingilizce sayfalar yeniden uretilmedi"; fi
git add -A
git commit -m "Urun fotograflari guncellendi: Nirvana, Comfi, Aqua, Perla, Daisy, Qubic, Donna masa/bar, Tim, Riva, Vera, Reina, Dido; ana sayfa cumle yer degisimi"
git push origin main
