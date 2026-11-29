"""Собирает всю игру в один файл dist/VancouverBidGame.html:  python3 tools/build.py"""
import base64, pathlib, re
root = pathlib.Path(__file__).resolve().parent.parent
www = root / 'www'
html = (www / 'index.html').read_text(encoding='utf-8')
css = (www / 'style.css').read_text(encoding='utf-8')
html = html.replace('<link rel="stylesheet" href="style.css">', f'<style>\n{css}</style>')
html = html.replace('<link rel="manifest" href="manifest.json">\n', '')
icon = base64.b64encode((www / 'icons/icon-192.png').read_bytes()).decode()
html = html.replace('href="icons/icon-192.png"', f'href="data:image/png;base64,{icon}"')
html = re.sub(r'<script src="(js/\w+\.js)"></script>', lambda m: '<script>\n' + (www / m[1]).read_text(encoding='utf-8') + '</script>', html)
html = re.sub(r"<script>if\('serviceWorker'.*?</script>\n", '', html)
photo = base64.b64encode((www / 'img/splash.jpg').read_bytes()).decode()
html = html.replace('src="img/splash.jpg"', f'src="data:image/jpeg;base64,{photo}"')
(root / 'dist').mkdir(exist_ok=True)
(root / 'dist/VancouverBidGame.html').write_text(html, encoding='utf-8')
print('OK: dist/VancouverBidGame.html')
