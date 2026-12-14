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
  var SOCIAL = { instagram: '#', linkedin: '#' }; // gercek profil adreslerini buraya yazin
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
  var CSS = 'footer.eg-footer{background:#4a4a35!important;color:#F5F0E8!important;padding:88px 80px 40px!important;font-family:"Montserrat",sans-serif}' +
    'footer.eg-footer a{text-decoration:none;color:inherit}' +
    '.eg-f-top{display:grid;grid-template-columns:1.6fr 1fr 1fr 1.2fr;gap:56px;padding-bottom:64px;border-bottom:1px solid rgba(255,255,255,.09);margin-bottom:36px}' +
    '.eg-f-logo{height:60px;width:auto;filter:brightness(0) invert(1);margin-bottom:24px;display:block}' +
    '.eg-f-tag{font-size:12px;line-height:1.85;color:rgba(245,240,232,.4);margin-bottom:28px}' +
    '.eg-f-social{display:flex;gap:14px}' +
    '.eg-f-social a{width:34px;height:34px;border:1px solid rgba(255,255,255,.18);border-radius:50%;display:flex;align-items:center;justify-content:center;color:rgba(245,240,232,.5);transition:border-color .2s,color .2s}' +
    '.eg-f-social a:hover{border-color:#ADA796;color:#ADA796}' +
    '.eg-f-title{font-size:9px;letter-spacing:.35em;text-transform:uppercase;color:#ADA796;margin-bottom:24px}' +
    '.eg-f-links{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:10px}' +
    '.eg-f-links a{font-size:12px;color:rgba(245,240,232,.48);transition:color .2s}' +
    '.eg-f-links a:hover{color:#F5F0E8}' +
    '.eg-f-addr{margin-top:8px;font-size:11px;line-height:1.7;color:rgba(245,240,232,.35)}' +
    '.eg-f-bottom{display:flex;justify-content:space-between;align-items:center;font-size:10px;color:rgba(245,240,232,.25);gap:12px}' +
    '@media(max-width:1024px){footer.eg-footer{padding:56px 32px 32px!important}.eg-f-top{grid-template-columns:1fr 1fr;gap:36px}}' +
    '@media(max-width:600px){footer.eg-footer{padding:48px 20px 28px!important}.eg-f-top{grid-template-columns:1fr}.eg-f-bottom{flex-direction:column;text-align:center}}';
  var ICON_IG = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none"><rect x="2" y="2" width="20" height="20" rx="5" stroke="currentColor" stroke-width="1.5"/><circle cx="12" cy="12" r="5" stroke="currentColor" stroke-width="1.5"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor"/></svg>';
  var ICON_LI = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none"><rect x="2" y="2" width="20" height="20" rx="3" stroke="currentColor" stroke-width="1.5"/><path d="M7 10v7M7 7v.5M11 17v-4c0-1.5 1-3 3-3s3 1 3 3v4" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>';
  function list(urls, names) { return names.map(function (n, i) { return '<li><a href="' + urls[i] + '">' + n + '</a></li>'; }).join(''); }
  function render() {
    var f = document.querySelector('footer');
    if (!f) return;
    var t = L[document.documentElement.lang === 'en' ? 'en' : 'tr'];
    if (!document.getElementById('eg-footer-css')) {
      var st = document.createElement('style'); st.id = 'eg-footer-css'; st.textContent = CSS; document.head.appendChild(st);
    }
    f.className = (f.className.replace(/\beg-footer\b/, '') + ' eg-footer').trim();
    f.innerHTML =
      '<div class="eg-f-top">' +
        '<div><img class="eg-f-logo" src="exit-garden-logo.png" alt="EXIT Garden" onerror="this.style.display=\'none\'">' +
          '<p class="eg-f-tag">' + t.tag + '</p>' +
          '<div class="eg-f-social"><a href="' + SOCIAL.instagram + '" title="Instagram">' + ICON_IG + '</a><a href="' + SOCIAL.linkedin + '" title="LinkedIn">' + ICON_LI + '</a></div></div>' +
        '<div><div class="eg-f-title">' + t.c1 + '</div><ul class="eg-f-links">' + list(COL_URL, t.col) + '</ul></div>' +
        '<div><div class="eg-f-title">' + t.c2 + '</div><ul class="eg-f-links">' + list(CO_URL, t.co) + '</ul></div>' +
        '<div><div class="eg-f-title">' + t.c3 + '</div><ul class="eg-f-links">' +
          '<li><a href="mailto:info@exitgarden.com.tr">info@exitgarden.com.tr</a></li>' +
          '<li><a href="mailto:info@bngint.com">info@bngint.com</a></li>' +
          '<li><a href="mailto:export@bngint.com">export@bngint.com</a></li>' +
          '<li><a href="tel:02244110724">0 224 411 07 24</a></li>' +
          '<li><a href="https://wa.me/905547784570" target="_blank" rel="noopener">WhatsApp: +90 554 778 45 70</a></li>' +
          '<li><a href="iletisim.html">' + t.contact + '</a></li>' +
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

/* SSS ana menuden kaldirildi (footer'da) */
(function () {
  function hideFaq() {
    document.querySelectorAll('nav a[href="sss.html"]').forEach(function (a) { var li = a.closest('li') || a; li.style.display = 'none'; });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', hideFaq); else hideFaq();
})();
