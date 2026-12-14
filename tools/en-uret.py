#!/usr/bin/env python3
"""EXIT Garden: Turkce sayfalardan Ingilizce sayfalari (en/ klasoru) uretir.

Kullanim (proje kokunden):   python3 tools/en-uret.py
- Sadece Python 3 standart kutuphanesi gerekir (ek kurulum yok).
- Her Turkce sayfadaki T sozlugunun 'en' bolumunu (data-t anahtarlari) HTML'e yazar, en/<sayfa>.html olusturur.
- Turkce sayfalara hreflang ve dil yonlendirme kodunu ekler (tekrar calistirmak zararsizdir).
- sitemap.xml dosyasini iki dili ve hreflang karsiliklarini iceren sekilde yeniden yazar.
Bir Turkce sayfayi veya mobile.js footer metnini degistirdikten sonra bu komutu tekrar calistirin
(apply-updates.sh bunu otomatik yapar).
Ek secenek: --sandbox  (dosyalari ezmek yerine *_v2 adiyla yazar; sadece gelistirme ortami icin)
"""
import re, os, sys, glob, html as H

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BASE = 'https://www.exitgarden.com'
SANDBOX = '--sandbox' in sys.argv
SKIP = {'404.html', 'panel.html', 'hero-animasyon.html', 'koleksiyon_test123.html'}
NOSITEMAP = {'urun.html', 'koleksiyon-detay.html'}  # panelden beslenen dinamik sayfalar: sitemap'e girmez (noindex)
MARK = '<!-- i18n-alt -->'

def p(*a): return os.path.join(ROOT, *a)

def list_pages():
    out = []
    for f in sorted(os.listdir(ROOT)):
        if not f.endswith('.html') or f.endswith('_v2.html') or f in SKIP or re.search(r' \d\.html$', f): continue
        out.append(f)
    # sandbox: henuz yalnizca *_v2.html olarak bekleyen yeni sayfalar
    for f in sorted(os.listdir(ROOT)):
        if f.endswith('_v2.html') and SANDBOX:
            b = f[:-8] + '.html'
            if b not in out and b not in SKIP and not os.path.exists(p(b)): out.append(b)
    return sorted(out)

def read_src(f):
    v = p(f[:-5] + '_v2.html')
    path = v if (SANDBOX and os.path.exists(v)) else p(f)
    return open(path, encoding='utf-8').read()

def write_tr(f, s):
    open(p(f[:-5] + '_v2.html') if SANDBOX else p(f), 'w', encoding='utf-8').write(s)

def write_en(f, s):
    os.makedirs(p('en'), exist_ok=True)
    dst = p('en', f)
    if SANDBOX and os.path.exists(dst): dst = p('en', f[:-5] + '_v2.html')
    open(dst, 'w', encoding='utf-8').write(s)

# ---------------------------------------------------------------- JS metin ayristirma
STR = r"""'(?:[^'\\]|\\.)*'|"(?:[^"\\]|\\.)*\""""
def unq(lit):
    q = lit[0]; body = lit[1:-1]; out = []; i = 0
    while i < len(body):
        c = body[i]
        if c == '\\' and i + 1 < len(body):
            n = body[i + 1]; i += 2
            if n == 'n': out.append('\n')
            elif n == 't': out.append('\t')
            elif n == 'u' and re.match(r'[0-9a-fA-F]{4}', body[i:i + 4]): out.append(chr(int(body[i:i + 4], 16))); i += 4
            else: out.append(n)
        else: out.append(c); i += 1
    return ''.join(out)

def match_brace(s, start):
    """s[start]=='{' ise eslesen '}' konumu (string icindekileri atlar)"""
    d = 0; i = start; q = None
    while i < len(s):
        c = s[i]
        if q:
            if c == '\\': i += 2; continue
            if c == q: q = None
        else:
            if c in '\'"`': q = c
            elif c == '{': d += 1
            elif c == '}':
                d -= 1
                if d == 0: return i
        i += 1
    return -1

def parse_T(s):
    m = re.search(r'(?:const|var|let)\s+T\s*=\s*\{', s)
    if not m: return None, None
    a = s.index('{', m.start()); b = match_brace(s, a)
    body = s[a:b + 1]
    res = {}
    for lang in ('tr', 'en'):
        mm = re.search(r'(?<![\w"\'])["\']?' + lang + r'["\']?\s*:\s*\{', body)
        if not mm: continue
        a2 = body.index('{', mm.start()); b2 = match_brace(body, a2)
        blk = body[a2 + 1:b2]; d = {}
        for kv in re.finditer(r'(?:(\w+)|"([^"]+)"|\'([^\']+)\')\s*:\s*(' + STR + r')', blk):
            k = kv.group(1) or kv.group(2) or kv.group(3)
            d[k] = unq(kv.group(4))
        res[lang] = d
    return res.get('tr'), res.get('en')

# ---------------------------------------------------------------- mobile.js'ten ortak footer verisi
def footer_data():
    js = open(p('mobile.js'), encoding='utf-8').read()
    d = {}
    mm = re.search(r'\ben:\s*\{(.*?)\n    \}\n  \};', js, re.S)
    blk = mm.group(1); en = {}
    for kv in re.finditer(r"(\w+):\s*'((?:[^'\\]|\\.)*)'", blk): en[kv.group(1)] = unq("'" + kv.group(2) + "'")
    for kv in re.finditer(r"(\w+):\s*\[(.*?)\]", blk, re.S): en[kv.group(1)] = [unq(x) for x in re.findall(r"'(?:[^'\\]|\\.)*'", kv.group(2))]
    d['en'] = en
    d['col_url'] = re.findall(r"'([^']+)'", re.search(r'COL_URL = \[(.*?)\]', js, re.S).group(1))
    d['co_url'] = re.findall(r"'([^']+)'", re.search(r'CO_URL = \[(.*?)\]', js, re.S).group(1))
    soc = re.search(r"SOCIAL = \{ instagram: '([^']*)', linkedin: '([^']*)' \}", js)
    d['ig'], d['li'] = soc.group(1), soc.group(2)
    d['ICON_IG'] = re.search(r"ICON_IG = '(.*?)';\n", js).group(1)
    d['ICON_LI'] = re.search(r"ICON_LI = '(.*?)';\n", js).group(1)
    return d

def en_footer(fd):
    t = fd['en']
    lst = lambda urls, names: ''.join('<li><a href="en/%s">%s</a></li>' % (u, n) for u, n in zip(urls, names))
    soc = ''
    if fd['ig'] or fd['li']:
        soc = '<div class="eg-f-social">' + ('<a href="%s" title="Instagram" target="_blank" rel="noopener">%s</a>' % (fd['ig'], fd['ICON_IG']) if fd['ig'] else '') + \
              ('<a href="%s" title="LinkedIn" target="_blank" rel="noopener">%s</a>' % (fd['li'], fd['ICON_LI']) if fd['li'] else '') + '</div>'
    return ('<footer class="eg-footer"><div class="eg-f-top"><div><img class="eg-f-logo" src="exit-garden-logo.png" alt="EXIT Garden" onerror="this.style.display=\'none\'">'
            '<p class="eg-f-tag">%s</p>%s</div>'
            '<div><div class="eg-f-title">%s</div><ul class="eg-f-links">%s</ul></div>'
            '<div><div class="eg-f-title">%s</div><ul class="eg-f-links">%s</ul></div>'
            '<div><div class="eg-f-title">%s</div><ul class="eg-f-links"><li><a href="mailto:info@exitgarden.com.tr">info@exitgarden.com.tr</a></li><li><a href="mailto:info@bngint.com">info@bngint.com</a></li><li><a href="mailto:export@bngint.com">export@bngint.com</a></li><li><a href="tel:02244110724">0 224 411 07 24</a></li><li><a href="https://wa.me/905547784570" target="_blank" rel="noopener">WhatsApp: +90 554 778 45 70</a></li><li class="eg-f-addr">%s</li></ul></div></div>'
            '<div class="eg-f-bottom"><span>%s</span><span>%s</span></div></footer>') % (
            t['tag'], soc, t['c1'], lst(fd['col_url'], t['col']), t['c2'], lst(fd['co_url'], t['co']), t['c3'], t['addr'], t['copy'], t['motto'])

# ---------------------------------------------------------------- Ingilizce meta aciklamalar
DESC_EN = {
 'index.html': "EXIT Garden: outdoor furniture made in Bursa, Turkey. Seating groups, sun loungers, tables, chairs, bar and barbecue. Projects in Turkey and worldwide.",
 'about.html': "About EXIT Garden: production capacity, vision and working principles of an outdoor furniture brand from Turkey.",
 'bakim-kilavuzu.html': "Care and use instructions for EXIT Garden outdoor furniture: aluminium, fabric and cushions, mesh, wood and protection tips.",
 'etkinlikler-fuarlar.html': "Fairs and events EXIT Garden takes part in: upcoming fair calendar and fair photos.",
 'iletisim.html': "Contact EXIT Garden: contact form, e-mail, phone, WhatsApp and address.",
 'koleksiyon.html': "The EXIT Garden collection: seating groups, sun loungers, tables, chairs, side tables, benches, bar and barbecue products.",
 'projeler.html': "Outdoor projects EXIT Garden has delivered for hotels, restaurants and homes in Turkey and worldwide.",
 'sss.html': "Frequently asked questions about EXIT Garden outdoor furniture.",
 'surdurulebilirlik.html': "EXIT Garden's approach to sustainability: environment, production and social responsibility.",
 'uretim.html': "EXIT Garden production process: how our outdoor furniture is made in Bursa, from design to manufacturing.",
 'ziyaret-edin.html': "EXIT Garden showroom and factory address: Üçevler Mh. 82. Sk. No:1, Nilüfer / Bursa, Turkey. Map and contact details.",
}
# data-t anahtari olmayan sabit metinler / basliklar (gerekirse buraya ekleyin)
STATIC_EN = {"Türkiye'nin Lider Açık Hava Mobilyası Markası — 2007'den Bu Yana": "Turkey's Leading Outdoor Furniture Brand — Since 2007"}
TITLE_EN = {'about.html': 'EXIT Garden — About Us', 'uretim.html': 'EXIT Garden | Production'}
CAT_EN = {'kategori-bar-barbeku': 'bar, bistro and barbecue products', 'kategori-masalar': 'tables', 'kategori-oturma-grubu': 'seating groups',
          'kategori-sandalyeler': 'chairs', 'kategori-sehpalar': 'side tables and benches', 'kategori-sezlonglar': 'sun loungers'}

# ---------------------------------------------------------------- donusumler
def inner_mode(s):
    return 'html' if re.search(r'\.innerHTML\s*=\s*T\[', s) or re.search(r'\.innerHTML\s*=\s*[A-Za-z_]*\[?lang', s) else 'text'

def apply_T(s, en):
    mode = inner_mode(s); miss = set(); n = 0
    def rep(m):
        nonlocal n
        key = m.group('key')
        if key not in en: miss.add(key); return m.group(0)
        inner = m.group('inner')
        if '<' + m.group('tag') in inner: miss.add(key); return m.group(0)
        v = en[key]
        if mode == 'text': v = H.escape(v, quote=False)
        n += 1
        return '<%s%s>%s</%s>' % (m.group('tag'), m.group('attrs'), v, m.group('tag'))
    s = re.sub(r'<(?P<tag>[a-zA-Z][a-zA-Z0-9]*)(?P<attrs>[^<>]*?\bdata-t="(?P<key>[^"]+)"[^<>]*?)>(?P<inner>.*?)</(?P=tag)>', rep, s, flags=re.S)
    return s, miss, n

def page_urls(f):
    if f == 'index.html': return BASE + '/', BASE + '/en/'
    return BASE + '/' + f, BASE + '/en/' + f

def alt_links(f):
    tr, en = page_urls(f)
    return ('\n  <link rel="alternate" hreflang="tr" href="%s">\n  <link rel="alternate" hreflang="en" href="%s">\n  <link rel="alternate" hreflang="x-default" href="%s">\n  ' % (tr, en, tr)) + MARK

REDIRECT = ("<script>try{if(localStorage.getItem('eg-lang')==='en'&&!/^\\/en(\\/|$)/.test(location.pathname)){location.replace('/en'+(location.pathname==='/'?'/':location.pathname)+location.search+location.hash)}}catch(e){}</script>")

def patch_tr(f, s):
    if MARK in s: return s
    s = s.replace('</head>', alt_links(f) + '\n' + REDIRECT + '\n</head>', 1)
    return s

def make_en(f, s, fd):
    tr, en = parse_T(s)
    out = s.replace(MARK, '')
    out = re.sub(r'\n?\s*<link rel="alternate" hreflang="[^"]*" href="[^"]*">', '', out)
    out = out.replace(REDIRECT, '')
    out = re.sub(r'<html lang="tr"', '<html lang="en"', out, count=1)
    miss = set(); n = 0
    if en:
        out, miss, n = apply_T(out, en)
        if 'pageTitle' in en:
            out = re.sub(r'(<title[^>]*>)[^<]*(</title>)', lambda m: m.group(1) + H.escape(en['pageTitle'], quote=False) + m.group(2), out, count=1)
    for a, b in STATIC_EN.items(): out = out.replace(a, b)
    if f in TITLE_EN: out = re.sub(r'(<title[^>]*>)[^<]*(</title>)', lambda m: m.group(1) + TITLE_EN[f] + m.group(2), out, count=1)
    # dil dugmesi
    out = re.sub(r'<span class="on" (data-lang="tr")', r'<span \1', out)
    out = re.sub(r'<span (data-lang="en")', r'<span class="on" \1', out)
    # ic baglantilar: sayfa baglantilari en/ altina, sayfa ici #baglantilar kendi sayfasina
    out = re.sub(r'(href=")([A-Za-z0-9_\-]+\.html)((?:#[^"]*)?")', r'\1en/\2\3', out)
    out = re.sub(r'href="#([^"]+)"', lambda m: 'href="en/%s#%s"' % (f, m.group(1)), out)
    # footer
    out = re.sub(r'<footer\b[^>]*>.*?</footer>', lambda m: en_footer(fd), out, count=1, flags=re.S)
    # baslik: base + dil + meta
    title = re.search(r'<title[^>]*>([^<]*)</title>', out); ttl = H.unescape(title.group(1)).strip() if title else 'EXIT Garden'
    tt = re.sub(r'^EXIT Garden\s*[—|,\-]\s*', '', ttl); tt = re.sub(r'\s*[—|\-]\s*EXIT Garden$', '', tt).strip()
    if f.startswith('urun-'):
        m = re.search(r'class="product-desc"[^>]*>(.*?)</p>', out, re.S)
        d = re.sub(r'\s+', ' ', re.sub(r'<[^>]+>', '', m.group(1))).strip() if m else ''
        d = ('EXIT Garden %s: %s' % (tt, d)) if tt.lower() not in d.lower() else d
    elif f.startswith('kategori-'): d = 'EXIT Garden %s: outdoor furniture made in Bursa, Turkey. Explore models, dimensions and details.' % CAT_EN.get(f[:-5], 'products')
    else: d = DESC_EN.get(f, 'EXIT Garden outdoor furniture made in Bursa, Turkey.')
    d = d[:300]
    tr_url, en_url = page_urls(f)
    e = lambda x: H.escape(x, quote=True)
    out = re.sub(r'<meta name="description" content="[^"]*">', '<meta name="description" content="%s">' % e(d), out, count=1)
    out = re.sub(r'<meta property="og:description" content="[^"]*">', '<meta property="og:description" content="%s">' % e(d), out, count=1)
    out = re.sub(r'<meta property="og:title" content="[^"]*">', '<meta property="og:title" content="%s">' % e(ttl), out, count=1)
    out = re.sub(r'<meta property="og:url" content="[^"]*">', '<meta property="og:url" content="%s"><meta property="og:locale" content="en_GB">' % en_url, out, count=1)
    out = re.sub(r'<link rel="canonical" href="[^"]*">', '<link rel="canonical" href="%s">' % en_url, out, count=1)
    head_add = ('\n  <base href="/">\n  <script>try{localStorage.setItem(\'eg-lang\',\'en\')}catch(e){}</script>')
    out = out.replace('<head>', '<head>' + head_add, 1)
    out = out.replace('</head>', alt_links(f) + '\n</head>', 1)
    return out, miss, n

def sitemap(pages):
    L = ['<?xml version="1.0" encoding="UTF-8"?>', '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">']
    for f in pages:
        tr, en = page_urls(f)
        for u in (tr, en):
            L.append('  <url><loc>%s</loc><xhtml:link rel="alternate" hreflang="tr" href="%s"/><xhtml:link rel="alternate" hreflang="en" href="%s"/><xhtml:link rel="alternate" hreflang="x-default" href="%s"/></url>' % (u, tr, en, tr))
    L.append('</urlset>')
    return '\n'.join(L) + '\n'

def main():
    fd = footer_data(); pages = list_pages(); report = {}
    for f in pages:
        s = read_src(f); orig = s
        s = re.sub(r'<li><a href="iletisim\.html">İletişim Formu</a></li>', '', s)  # footer'daki "Iletisim Formu" kaldirildi (sayfada form yok)
        s_tr = patch_tr(f, s)
        if s_tr != orig: write_tr(f, s_tr)
        en_html, miss, n = make_en(f, s_tr, fd)
        write_en(f, en_html)
        report[f] = (n, sorted(miss))
    sm = sitemap([f for f in pages if f not in NOSITEMAP])
    try: open(p('sitemap.xml'), 'w', encoding='utf-8').write(sm)
    except OSError: open(p('sitemap_v2.xml'), 'w', encoding='utf-8').write(sm)
    tot = sum(v[0] for v in report.values())
    print('%d sayfa, %d metin alani cevrildi.' % (len(pages), tot))
    for f, (n, miss) in report.items():
        if miss: print('  Ceviri bulunamayan anahtarlar (%s): %s' % (f, ', '.join(miss)))

if __name__ == '__main__': main()
