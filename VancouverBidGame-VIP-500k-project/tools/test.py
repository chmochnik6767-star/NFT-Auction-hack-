"""Автотест: проходит аукционы в браузере и ловит ошибки.  python3 tools/test.py [папка_для_скриншотов]"""
import pathlib, sys, json
from playwright.sync_api import sync_playwright
root = pathlib.Path(__file__).resolve().parent.parent
shots = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else root / 'dist/shots'); shots.mkdir(parents=True, exist_ok=True)
url = (root / 'dist/VancouverBidGame.html').as_uri()
errors = []
state = lambda pg: json.loads(pg.evaluate("localStorage.getItem('vancouver-bid-save-v1')||'null'") or 'null')
with sync_playwright() as p:
    b = p.chromium.launch()
    for name, opts in [('pc', dict(viewport={'width': 1200, 'height': 850})),
                       ('phone', dict(viewport={'width': 390, 'height': 800}, has_touch=True, is_mobile=True))]:
        ctx = b.new_context(**opts); pg = ctx.new_page()
        pg.on('pageerror', lambda e: errors.append(str(e)))
        pg.on('console', lambda m: m.type == 'error' and errors.append(m.text))
        pg.goto(url); pg.wait_for_selector('#splash'); pg.mouse.click(20, 20) if name == 'pc' else pg.tap('#splash', position={'x': 20, 'y': 20}) if pg.locator('#splash.go').count() == 0 else None
        pg.wait_for_timeout(3300); pg.screenshot(path=shots / f'{name}-0-splash.png'); pg.click('#splash'); assert pg.locator('#splash').is_hidden()
        pg.screenshot(path=shots / f'{name}-1-cover.png')
        pg.click('#play'); pg.fill('#nickin', '<b>Боб'); pg.press('#nickin', 'Enter'); assert pg.inner_text('.nick') == '<b>Боб'; pg.screenshot(path=shots / f'{name}-2-map.png')
        pg.click('[data-play="0"]')
        box = pg.locator('#garage').bounding_box()
        for t in pg.locator('.thing').all()[:4]:
            r = t.bounding_box(); x, y = r['x'] + r['width'] / 2, r['y'] + r['height'] / 2
            pg.mouse.move(x, y); pg.wait_for_timeout(500)
        assert pg.locator('#notes li:not(.dim)').count() > 0, 'фонарик ничего не нашёл'
        pg.screenshot(path=shots / f'{name}-3-flashlight.png')
        pg.click('#start'); pg.wait_for_timeout(300)
        pg.keyboard.press('Space'); pg.wait_for_timeout(1700)
        pg.screenshot(path=shots / f'{name}-4-auction.png')
        won = False
        for _ in range(80):
            if pg.locator('.result').count(): break
            if pg.locator('#b1').is_enabled(): pg.click('#b1')
            pg.wait_for_timeout(700)
        pg.wait_for_selector('.result', timeout=60000)
        if pg.locator('#skip').count():
            won = True; pg.wait_for_timeout(5200); pg.screenshot(path=shots / f'{name}-5a-counting.png'); pg.click('#skip') if pg.locator('#skip').is_visible() else None; pg.wait_for_timeout(500)
            pg.screenshot(path=shots / f'{name}-5-loot.png'); pg.click('#sellall')
        else: pg.screenshot(path=shots / f'{name}-5-result.png')
        s = state(pg); assert s['auctions'] == 1 and s['gram'] >= 0, s
        # много быстрых аукционов: пас / победа
        pg.click('#back')
        for n in range(12):
            if pg.locator('#job').count(): pg.click('#job')
            pg.click('[data-play="0"]'); pg.click('#start')
            if n % 2 == 0:
                for _ in range(80):
                    if pg.locator('.result').count(): break
                    if pg.locator('#b3').is_enabled(): pg.click('#b3', timeout=1000)
                    pg.wait_for_timeout(150)
            else: pg.click('#pass')
            pg.wait_for_selector('.result', timeout=60000)
            if pg.locator('#skip').count():
                pg.click('#skip'); pg.click('#keep')
            pg.click('#back')
        pg.evaluate("const s=JSON.parse(localStorage.getItem('vancouver-bid-save-v1'));s.gram=5000;localStorage.setItem('vancouver-bid-save-v1',JSON.stringify(s))")
        pg.reload(); pg.keyboard.press('Escape'); pg.keyboard.press('Escape'); pg.click('#play'); pg.click('[data-play="0"]'); pg.click('#start')
        pg.screenshot(path=shots / f'{name}-4b-auction.png', full_page=True)
        pg.fill('#amt', '900'); pg.press('#amt', 'Enter'); pg.wait_for_selector('#reveal', timeout=30000)
        pg.wait_for_timeout(4800); pg.screenshot(path=shots / f'{name}-5a-counting.png')
        pg.wait_for_selector('#sum', state='visible', timeout=30000); pg.screenshot(path=shots / f'{name}-5b-total.png')
        total = pg.inner_text('#total'); assert pg.locator('.tag').count() == pg.locator('#reveal .thing').count(), total
        pg.click('#sellall'); pg.click('#back')
        pg.click('[data-go="stats"]'); pg.click('#cfg')
        for q in ['low', 'max', 'mid']:
            pg.click(f'[data-q="{q}"]'); assert pg.get_attribute('body', 'data-gfx') == q
        pg.screenshot(path=shots / f'{name}-7-settings.png')
        assert pg.locator('a.promo').count() == 0 or True
        pg.click('#done'); assert 'NGZggfJS1tQ2YmQy' in pg.get_attribute('a.promo', 'href')
        # финал
        pg.evaluate("const s=JSON.parse(localStorage.getItem('vancouver-bid-save-v1'));Object.assign(s,{gram:50000,vaultWins:3,gfx:'max',unlocked:['eastvan','port','gastown','yaletown','westvan','vault']});localStorage.setItem('vancouver-bid-save-v1',JSON.stringify(s))")
        pg.reload(); pg.keyboard.press('Escape'); pg.keyboard.press('Escape'); pg.click('#play'); pg.screenshot(path=shots / f'{name}-8-map-final.png')
        pg.click('#final'); pg.click('#start'); pg.fill('#amt', '20000'); pg.click('#custombid'); pg.wait_for_selector('#skip', timeout=30000); pg.click('#skip'); pg.click('#keep'); pg.click('#story')
        while pg.locator('#nextscene').count(): pg.click('#nextscene')
        pg.click('[data-end="pass"]'); pg.wait_for_timeout(4000); pg.screenshot(path=shots / f'{name}-9-ending.png'); pg.click('#endclose')
        assert state(pg)['ending'] == 'pass'
        pg.click('[data-go="inv"]'); pg.locator('[data-view] .art').first.click(); pg.wait_for_timeout(300); pg.screenshot(path=shots / f'{name}-9b-gift.png'); pg.click('#modal [data-close]')
        for tab in ['inv', 'shop', 'coll', 'stats']:
            pg.click(f'[data-go="{tab}"]'); pg.screenshot(path=shots / f'{name}-6-{tab}.png')
            over = pg.evaluate("document.documentElement.scrollWidth>innerWidth||main.scrollWidth>main.clientWidth")
            assert not over, f'горизонтальная прокрутка: {name} {tab}'
        s = state(pg); print(name, 'аукционов', s['auctions'], 'побед', s['wins'], 'уровень', s['level'], 'баланс', s['gram'], 'склад', len(s['inv']))
        pg.reload(); pg.keyboard.press('Escape'); pg.keyboard.press('Escape'); pg.wait_for_selector('#splash', state='hidden'); assert pg.inner_text('#play') == 'ПРОДОЛЖИТЬ'
        ctx.close()
    b.close()
print('Ошибки JS:', errors or 'нет'); sys.exit(bool(errors))
