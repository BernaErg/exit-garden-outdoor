/* Panelden (Supabase) eklenen koleksiyon / urun / projeleri siteye yansitir.
   Sabit (HTML) icerik her zaman oldugu gibi kalir; veritabani bos veya erisilemezse hicbir sey degismez. */
(function () {
  var SB = 'https://aatlnmineevzakxhpgkf.supabase.co';
  var KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImFhdGxubWluZWV2emFreGhwZ2tmIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTUxNTc3NDMsImV4cCI6MjExMDczMzc0M30.Iz8PyncVpCcN_qL2smJOdbkWdWRTm3pgkLrYjHXkZOQ';
  var EN = /^\/en(\/|$)/.test(location.pathname);
  var PRE = EN ? 'en/' : '';
  var TXT = EN
    ? { prods: 'Products', specs: 'Specifications', contact: 'Get in Touch →', empty: 'There are no products in this collection yet.', coll: 'Collection', items: 'Products', sub: 'Collection' }
    : { prods: 'Ürünler', specs: 'Ürün Özellikleri', contact: 'İletişime Geç →', empty: 'Bu koleksiyonda henüz ürün yok.', coll: 'Koleksiyon', items: 'Ürün', sub: 'Koleksiyon' };
  var script = document.currentScript || document.querySelector('script[data-page]');
  var PAGE = script && script.getAttribute('data-page');
  var CAT = script && script.getAttribute('data-cat');

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function pick(tr, en) { return (EN && en) ? en : tr; }
  function img(bucket, path) { return SB + '/storage/v1/object/public/' + bucket + '/' + path.split('/').map(encodeURIComponent).join('/'); }
  function get(q) {
    return fetch(SB + '/rest/v1/' + q, { headers: { apikey: KEY, Authorization: 'Bearer ' + KEY } })
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); });
  }
  function sorted(a, f) { return (a || []).slice().sort(function (x, y) { return (x[f] || 0) - (y[f] || 0); }); }
  function ready(fn) { if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', fn); else fn(); }
  function firstImg(p) { var im = sorted(p.product_images, 'display_order')[0]; return im ? img('product-images', im.storage_path) : ''; }

  function pCard(p, typeLabel) {
    return '<a class="p-card" href="' + PRE + 'urun.html?id=' + encodeURIComponent(p.id) + '"><div class="p-img">' +
      (firstImg(p) ? '<img src="' + esc(firstImg(p)) + '" alt="' + esc(pick(p.name, p.name_en)) + '" loading="lazy">' : '') +
      '</div><div class="p-name">' + esc(pick(p.name, p.name_en)) + '</div><div class="p-type">' + esc(typeLabel) + '</div></a>';
  }

  /* ---- hazir kategori sayfalari ---- */
  function kategori() {
    get('collections?select=id,name,name_en&category=eq.' + encodeURIComponent(CAT)).then(function (cols) {
      if (!cols.length) return;
      var ids = cols.map(function (c) { return c.id; }).join(',');
      var cname = {}; cols.forEach(function (c) { cname[c.id] = pick(c.name, c.name_en); });
      return get('products?select=*,product_images(*)&collection_id=in.(' + ids + ')&order=display_order,created_at').then(function (ps) {
        if (!ps.length) return;
        var grid = document.querySelector('.p-grid');
        if (!grid) return;
        var ex = grid.querySelector('.p-type'); // sayfadaki mevcut kartlarin etiketi (ornek: "Seating Set"), yoksa kategori adi
        var lbl = ex ? ex.textContent.trim() : '';
        grid.insertAdjacentHTML('beforeend', ps.map(function (p) { return pCard(p, lbl || cname[p.collection_id] || ''); }).join(''));
      });
    }).catch(function () {});
  }

  /* ---- koleksiyon.html: yeni (ozel) koleksiyon kartlari ---- */
  function koleksiyon() {
    get('collections?select=*&category=eq.ozel&order=display_order,created_at').then(function (cols) {
      if (!cols.length) return;
      return get('products?select=id,collection_id,display_order,product_images(storage_path,display_order)&collection_id=in.(' + cols.map(function (c) { return c.id; }).join(',') + ')').then(function (ps) {
        var grid = document.querySelector('.cat-grid');
        if (!grid) return;
        var html = '';
        cols.forEach(function (c) {
          var mine = ps.filter(function (p) { return p.collection_id === c.id; });
          if (!mine.length) return; // urunsuz koleksiyon sitede gosterilmez
          var cover = c.cover_path ? img('product-images', c.cover_path) : '';
          for (var i = 0; i < mine.length && !cover; i++) cover = firstImg(mine[i]);
          html += '<a href="' + PRE + 'koleksiyon-detay.html?c=' + encodeURIComponent(c.slug || c.id) + '" class="cat-card"><div class="cat-img-wrap">' +
            (cover ? '<img class="cat-img" src="' + esc(cover) + '" alt="' + esc(pick(c.name, c.name_en)) + '" loading="lazy">' : '') +
            '</div><div class="cat-overlay"><div><div class="cat-name">' + esc(pick(c.name, c.name_en)) + '</div><div class="cat-count">' +
            mine.length + ' ' + TXT.items + '</div></div><div class="cat-arrow">&#8594;</div></div></a>';
        });
        if (html) grid.insertAdjacentHTML('beforeend', html);
      });
    }).catch(function () {});
  }

  /* ---- koleksiyon-detay.html ---- */
  function detay() {
    var q = new URLSearchParams(location.search).get('c');
    var title = document.getElementById('dTitle'), grid = document.getElementById('dGrid');
    if (!q || !grid) return;
    get('collections?select=*&category=eq.ozel' + (/^[0-9a-f-]{36}$/i.test(q) ? '&or=(slug.eq.' + q + ',id.eq.' + q + ')' : '&slug=eq.' + encodeURIComponent(q))).then(function (cols) {
      var c = cols[0];
      if (!c) { grid.innerHTML = '<p class="d-empty">' + TXT.empty + '</p>'; return; }
      var nm = pick(c.name, c.name_en);
      title.textContent = nm; document.title = 'EXIT Garden — ' + nm;
      var cr = document.getElementById('dCrumb'); if (cr) cr.textContent = nm;
      return get('products?select=*,product_images(*)&collection_id=eq.' + c.id + '&order=display_order,created_at').then(function (ps) {
        grid.innerHTML = ps.length ? ps.map(function (p) { return pCard(p, nm); }).join('') : '<p class="d-empty">' + TXT.empty + '</p>';
      });
    }).catch(function () { grid.innerHTML = '<p class="d-empty">' + TXT.empty + '</p>'; });
  }

  /* ---- urun.html ---- */
  function urun() {
    var id = new URLSearchParams(location.search).get('id');
    var info = document.getElementById('uInfo');
    if (!id || !info) return;
    get('products?select=*,product_images(*),collections(name,name_en,slug,category)&id=eq.' + encodeURIComponent(id)).then(function (rows) {
      var p = rows[0];
      if (!p) { info.innerHTML = '<p>' + (EN ? 'Product not found.' : 'Ürün bulunamadı.') + '</p>'; return; }
      var nm = pick(p.name, p.name_en), ds = pick(p.description, p.description_en) || '';
      var sp = pick(p.specs_tr, p.specs_en) || p.specs_tr || '';
      var col = p.collections || {}, cn = pick(col.name, col.name_en) || '';
      var catHref = (col.category && col.category !== 'ozel') ? ('kategori-' + col.category + '.html') : ('koleksiyon-detay.html?c=' + encodeURIComponent(col.slug || ''));
      document.title = 'EXIT Garden — ' + nm;
      var md = document.querySelector('meta[name="description"]'); if (md && ds) md.setAttribute('content', ds.slice(0, 160));
      var cr = document.getElementById('uCrumbCat'); if (cr) { cr.textContent = cn; cr.setAttribute('href', PRE + catHref); }
      var cp = document.getElementById('uCrumbProd'); if (cp) cp.textContent = nm;
      var rows2 = '';
      sp.split(/\r?\n/).forEach(function (ln) {
        ln = ln.trim(); if (!ln) return;
        var k = ln.indexOf(':'), l = k > 0 ? ln.slice(0, k).trim() : '', v = k > 0 ? ln.slice(k + 1).trim() : ln;
        rows2 += '<tr><td class="spec-label">' + esc(l) + '</td><td class="spec-val">' + esc(v) + '</td></tr>';
      });
      info.innerHTML = '<div class="product-cat">' + esc(cn) + '</div><h1 class="product-name">' + esc(nm) + '</h1>' +
        (ds ? '<p class="product-desc">' + esc(ds).replace(/\n/g, '<br>') + '</p>' : '') +
        (rows2 ? '<div class="specs"><div class="specs-title">' + TXT.specs + '</div><table class="specs-table">' + rows2 + '</table></div>' : '') +
        '<a href="' + PRE + 'iletisim.html" class="btn-contact">' + TXT.contact.replace('→', '&nbsp;→') + '</a>';
      var imgs = sorted(p.product_images, 'display_order').map(function (i) { return img('product-images', i.storage_path); });
      var main = document.getElementById('mainImg'), th = document.getElementById('uThumbs');
      if (imgs.length) {
        main.src = imgs[0]; main.alt = nm;
        if (imgs.length > 1) th.innerHTML = imgs.map(function (u, i) { return '<div class="thumb' + (i ? '' : ' active') + '" data-src="' + esc(u) + '" style="background-image:url(\'' + esc(u) + '\')"></div>'; }).join('');
        th.addEventListener('click', function (e) {
          var t = e.target.closest('.thumb'); if (!t) return;
          th.querySelectorAll('.thumb').forEach(function (x) { x.classList.remove('active'); });
          t.classList.add('active'); main.src = t.getAttribute('data-src');
        });
      }
      var box = document.querySelector('.gallery-main');
      box.addEventListener('mouseenter', function () { box.classList.add('zoomed'); });
      box.addEventListener('mousemove', function (e) { var r = box.getBoundingClientRect(); main.style.transformOrigin = ((e.clientX - r.left) / r.width * 100) + '% ' + ((e.clientY - r.top) / r.height * 100) + '%'; });
      box.addEventListener('mouseleave', function () { box.classList.remove('zoomed'); main.style.transformOrigin = '50% 50%'; });
    }).catch(function () { info.innerHTML = '<p>' + (EN ? 'Product could not be loaded.' : 'Ürün yüklenemedi.') + '</p>'; });
  }

  /* ---- projeler.html ---- */
  function projeler() {
    get('projects?select=*,project_images(*)&order=display_order,created_at').then(function (ps) {
      var grid = document.getElementById('galleryGrid');
      if (!grid || !ps.length) return;
      var html = '', n = grid.querySelectorAll('.gallery-item').length;
      ps.forEach(function (p) {
        var t = pick(p.title, p.title_en);
        sorted(p.project_images, 'display_order').forEach(function (im) {
          html += '<div class="gallery-item" data-idx="' + (n++) + '"><img src="' + esc(img('project-images', im.storage_path)) + '" alt="' + esc(t) + '" loading="lazy">' +
            '<div class="gallery-caption">' + esc(t) + '</div><div class="gallery-zoom">⤢</div></div>';
        });
      });
      if (!html) return;
      grid.insertAdjacentHTML('beforeend', html);
      if (window.egGalleryRefresh) window.egGalleryRefresh();
    }).catch(function () {});
  }

  ready(function () {
    if (PAGE === 'kategori') kategori();
    else if (PAGE === 'koleksiyon') koleksiyon();
    else if (PAGE === 'detay') detay();
    else if (PAGE === 'urun') urun();
    else if (PAGE === 'projeler') projeler();
  });
})();
