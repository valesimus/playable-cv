from playwright.sync_api import sync_playwright
SP="C:/Users/pc/AppData/Local/Temp/claude/c0015b605fd0bf56/63d088ec-c6cf-4c36-8e80-95f7414764af/scratchpad/"
URL='file:///C:/Users/pc/Desktop/бот трансфер (4)/бот трансфер/portfolio/cv-site.html'
errs=[]
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=r'C:/Users/pc/AppData/Local/ms-playwright/chromium-1255/chrome-win64/chrome.exe')
    pg=b.new_page(viewport={'width':1280,'height':800})
    pg.on('pageerror',lambda e:errs.append(str(e)));pg.on('console',lambda m:errs.append(m.text) if m.type=='error' else None)
    pg.goto(URL);pg.wait_for_timeout(2500);pg.screenshot(path=SP+'s_top.png')
    # games
    for g in ['rush','coast','swipe','price']:
        pg.click(f'.cart[data-game="{g}"]');pg.wait_for_timeout(500)
        if g=='coast':
            pg.click('.stage:not([hidden]) .yes');pg.wait_for_timeout(2500)
        pg.screenshot(path=SP+f's_{g}.png',clip=None)
        pg.click('.stage:not([hidden]) .x')
    # jsd demo
    pg.click('#jsd .q');pg.click('#jsd [data-t="queue"]');pg.wait_for_timeout(300)
    pg.locator('#jsd').screenshot(path=SP+'s_jsd.png')
    # guide
    pg.evaluate("document.querySelector('.lvl.coast').scrollIntoView({block:'center'})");pg.wait_for_timeout(3500)
    pg.screenshot(path=SP+'s_guide.png')
    b.close()
print('ERRORS',errs[:8])
