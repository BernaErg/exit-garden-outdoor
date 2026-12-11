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
