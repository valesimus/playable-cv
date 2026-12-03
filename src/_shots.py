from playwright.sync_api import sync_playwright
SP="C:/Users/pc/AppData/Local/Temp/claude/c0015b605fd0bf56/63d088ec-c6cf-4c36-8e80-95f7414764af/scratchpad/"
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=r'C:/Users/pc/AppData/Local/ms-playwright/chromium-1255/chrome-win64/chrome.exe')
    # Job Swipe (mobile)
    pg=b.new_page(viewport={'width':420,'height':860},device_scale_factor=1.5)
    pg.goto('file:///C:/Users/pc/Desktop/джоб/app/static/index.html');pg.wait_for_timeout(1500)
    pg.screenshot(path=SP+'js_feed.png')
    try:
        pg.click('#b-queue');pg.wait_for_timeout(400);pg.click('[data-tab="queued"]');pg.wait_for_timeout(600)
        pg.screenshot(path=SP+'js_queue.png')
    except Exception as e: print('queue fail',e)
    pg.close()
    # Rental site
    pg=b.new_page(viewport={'width':1280,'height':800})
    pg.goto('file:///C:/Users/pc/Desktop/кв/site_ru1/index.html');pg.wait_for_timeout(2500)
    pg.screenshot(path=SP+'rent_top.png')
    pg.mouse.wheel(0,1500);pg.wait_for_timeout(1200);pg.screenshot(path=SP+'rent_mid.png')
    pg.close()
    pg=b.new_page(viewport={'width':400,'height':820},device_scale_factor=1.5)
    pg.goto('file:///C:/Users/pc/Desktop/кв/site_ru1/index.html');pg.wait_for_timeout(2500)
    pg.screenshot(path=SP+'rent_m.png')
    b.close()
print('done')
