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
