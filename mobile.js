/* mobile.js: hamburger menu */
(function () {
  function init() {
    var nav = document.querySelector('nav');
    if (!nav || nav.querySelector('.nav-burger')) return;
    var b = document.createElement('button');
    b.className = 'nav-burger'; b.type = 'button'; b.setAttribute('aria-label', 'Menu');
    b.innerHTML = '<span></span><span></span><span></span>';
    nav.appendChild(b);
    b.addEventListener('click', function (e) { e.stopPropagation(); nav.classList.toggle('nav-open'); });
    document.addEventListener('click', function (e) { if (!nav.contains(e.target)) nav.classList.remove('nav-open'); });
    nav.querySelectorAll('.nav-links a').forEach(function (a) { a.addEventListener('click', function () { nav.classList.remove('nav-open'); }); });
    window.addEventListener('resize', function () { if (window.innerWidth > 1024) nav.classList.remove('nav-open'); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();

/* galeri: gorsel 16:9 degilse yan bosluklari bulanik buyutulmus arka planla doldur */
(function () {
  function blurFill() {
    var box = document.querySelector('.gallery-main');
    var img = document.getElementById('mainImg');
    if (!box || !img || box.querySelector('.gm-blur')) return;
    var st = document.createElement('style');
    st.textContent = '.gallery-main{background:#EDE5D6;position:relative;overflow:hidden}' +
      '.gm-blur{position:absolute;top:-40px;right:-40px;bottom:-40px;left:-40px;background-size:cover;background-position:center;filter:blur(28px);z-index:0;pointer-events:none}' +
      '.gallery-main img{position:relative;z-index:1}';
    document.head.appendChild(st);
    var d = document.createElement('div'); d.className = 'gm-blur';
    box.insertBefore(d, box.firstChild);
    function set() { d.style.backgroundImage = 'url("' + img.getAttribute('src') + '")'; }
    set();
    new MutationObserver(set).observe(img, { attributes: true, attributeFilter: ['src'] });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', blurFill); else blurFill();
})();

/* ortak footer: tum sayfalarda ayni (TR/EN). Duzenlemek icin sadece burayi degistirin. */
(function () {
  var SOCIAL = { instagram: 'https://www.instagram.com/exitgardenfurniture/', linkedin: 'https://www.linkedin.com/showcase/exit.garden/' }; // gercek profil adreslerini buraya yazin (bos birakilirsa ikonlar gorunmez)
  var L = {
    tr: {
      tag: 'Zamansız dış mekânlar için tasarlandı.<br>Türkiye ve Dünya Geneli Projeler<br>www.exitgarden.com',
      c1: 'Koleksiyonlar', c2: 'Şirket', c3: 'İletişim',
      col: ['Oturma Grupları', 'Şezlonglar', 'Masalar', 'Sandalyeler', 'Sehpalar &amp; Banklar', 'Bar, Bistro &amp; Barbekü'],
      co: ['Hakkımızda', 'Projeler', 'Etkinlik ve Fuarlar', 'Üretim', 'Sürdürülebilirlik', 'Bakım ve Kullanım', 'SSS'],
      contact: 'İletişim Formu',
      addr: 'Üçevler Mh. 82. Sk. No:1<br>Nilüfer / Bursa, Türkiye',
      copy: '© 2026 EXIT Garden. Tüm hakları saklıdır.', motto: 'Tasarım · Kalite · Deneyim'
    },
    en: {
      tag: 'Crafted for timeless outdoor spaces.<br>Turkey and Worldwide Projects<br>www.exitgarden.com',
      c1: 'Collections', c2: 'Company', c3: 'Contact',
      col: ['Seating Groups', 'Sun Loungers', 'Tables', 'Chairs', 'Side Tables &amp; Benches', 'Bar, Bistro &amp; Barbecue'],
      co: ['About Us', 'Projects', 'Events &amp; Fairs', 'Production', 'Sustainability', 'Care &amp; Use', 'FAQ'],
      contact: 'Contact Form',
      addr: 'Üçevler Mh. 82. Sk. No:1<br>Nilüfer / Bursa, Turkey',
      copy: '© 2026 EXIT Garden. All rights reserved.', motto: 'Design · Quality · Experience'
    }
  };
  var COL_URL = ['kategori-oturma-grubu.html', 'kategori-sezlonglar.html', 'kategori-masalar.html', 'kategori-sandalyeler.html', 'kategori-sehpalar.html', 'kategori-bar-barbeku.html'];
  var CO_URL = ['about.html', 'projeler.html', 'etkinlikler-fuarlar.html', 'uretim.html', 'surdurulebilirlik.html', 'bakim-kilavuzu.html', 'sss.html'];
  var ICON_IG = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none"><rect x="2" y="2" width="20" height="20" rx="5" stroke="currentColor" stroke-width="1.5"/><circle cx="12" cy="12" r="5" stroke="currentColor" stroke-width="1.5"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor"/></svg>';
  var ICON_LI = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none"><rect x="2" y="2" width="20" height="20" rx="3" stroke="currentColor" stroke-width="1.5"/><path d="M7 10v7M7 7v.5M11 17v-4c0-1.5 1-3 3-3s3 1 3 3v4" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>';
  var PRE = ''; // Ingilizce sayfalarda baglantilar en/ altina gider
  function list(urls, names) { return names.map(function (n, i) { return '<li><a href="' + PRE + urls[i] + '">' + n + '</a></li>'; }).join(''); }
  function render() {
    var f = document.querySelector('footer');
    if (!f) return;
    var t = L[document.documentElement.lang === 'en' ? 'en' : 'tr'];
    PRE = document.documentElement.lang === 'en' ? 'en/' : '';
    f.className = (f.className.replace(/\beg-footer\b/, '') + ' eg-footer').trim();
    f.innerHTML =
      '<div class="eg-f-top">' +
        '<div><img class="eg-f-logo" src="exit-garden-logo.png" alt="EXIT Garden" onerror="this.style.display=\'none\'">' +
          '<p class="eg-f-tag">' + t.tag + '</p>' +
          (SOCIAL.instagram || SOCIAL.linkedin ? '<div class="eg-f-social">' + (SOCIAL.instagram ? '<a href="' + SOCIAL.instagram + '" title="Instagram" target="_blank" rel="noopener">' + ICON_IG + '</a>' : '') + (SOCIAL.linkedin ? '<a href="' + SOCIAL.linkedin + '" title="LinkedIn" target="_blank" rel="noopener">' + ICON_LI + '</a>' : '') + '</div>' : '') + '</div>' +
        '<div><div class="eg-f-title">' + t.c1 + '</div><ul class="eg-f-links">' + list(COL_URL, t.col) + '</ul></div>' +
        '<div><div class="eg-f-title">' + t.c2 + '</div><ul class="eg-f-links">' + list(CO_URL, t.co) + '</ul></div>' +
        '<div><div class="eg-f-title">' + t.c3 + '</div><ul class="eg-f-links">' +
          '<li><a href="mailto:info@exitgarden.com.tr">info@exitgarden.com.tr</a></li>' +
          '<li><a href="mailto:info@bngint.com">info@bngint.com</a></li>' +
          '<li><a href="mailto:export@bngint.com">export@bngint.com</a></li>' +
          '<li><a href="tel:02244110724">0 224 411 07 24</a></li>' +
          '<li><a href="https://wa.me/905547784570" target="_blank" rel="noopener">WhatsApp: +90 554 778 45 70</a></li>' +
          '<li><a href="' + PRE + 'iletisim.html">' + t.contact + '</a></li>' +
          '<li class="eg-f-addr">' + t.addr + '</li></ul></div>' +
      '</div>' +
      '<div class="eg-f-bottom"><span>' + t.copy + '</span><span>' + t.motto + '</span></div>';
  }
  function start() {
    render();
    new MutationObserver(render).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();

/* dil dugmesi: TR/EN artik ayri adreslere gider (Turkce: /sayfa, Ingilizce: /en/sayfa) */
document.addEventListener('click', function (e) {
  var el = e.target.closest ? e.target.closest('.nav-lang [data-lang]') : null;
  if (!el) return;
  var want = el.getAttribute('data-lang');
  var isEn = /^\/en(\/|$)/.test(location.pathname);
  if ((want === 'en') === isEn) return;
  e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation();
  try { localStorage.setItem('eg-lang', want); } catch (_) {}
  var path = location.pathname;
  path = isEn ? (path.replace(/^\/en/, '') || '/') : '/en' + (path === '/' ? '/' : path);
  location.href = path + location.search + location.hash;
}, true);
