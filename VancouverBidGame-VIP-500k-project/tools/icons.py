"""Рендерит иконки и обложку из js/cover.js (нужен playwright):  python3 tools/icons.py"""
import pathlib
from playwright.sync_api import sync_playwright
root = pathlib.Path(__file__).resolve().parent.parent
www = root / 'www'
with sync_playwright() as p:
    b = p.chromium.launch()
    def shot(html, w, h, out):
        pg = b.new_page(viewport={'width': w, 'height': h}); pg.set_content(html); pg.screenshot(path=str(out)); pg.close()
    cover_js = (www / 'js/cover.js').read_text(encoding='utf-8')
    ICON = f'<body style="margin:0;background:#0b1c3d"><div id="c" style="height:100vh;display:flex;align-items:center;justify-content:center"></div><script>{cover_js};c.innerHTML=Cover.logo();c.firstChild.style.width="82vw"</script>'
    shot(ICON, 192, 192, www / 'icons/icon-192.png')
    shot(ICON, 512, 512, www / 'icons/icon-512.png')
    shot(ICON, 192, 192, root / 'android/app/src/main/res/mipmap-xxxhdpi/ic_launcher.png')
    cover = (www / 'js/cover.js').read_text(encoding='utf-8')
    shot(f'<body style="margin:0;background:#07112b"><div id="c" style="height:900px;display:flex;justify-content:center"></div><script>{cover};c.innerHTML=Cover.svg();c.firstChild.style.height="900px"</script>', 1200, 900, root / 'cover.png')
    b.close()
print('OK')
