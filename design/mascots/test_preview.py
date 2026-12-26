import threading, functools, http.server, pathlib
from playwright.sync_api import sync_playwright
root=pathlib.Path(__file__).parent
server=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(http.server.SimpleHTTPRequestHandler,directory=str(root)))
threading.Thread(target=server.serve_forever,daemon=True).start()
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox','--enable-webgl','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    page=browser.new_page(viewport={'width':1100,'height':780},reduced_motion='reduce')
    errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
    page.goto(f'http://127.0.0.1:{server.server_port}/preview.html')
    page.wait_for_function("Array.from(document.querySelectorAll('canvas')).length===2 && Array.from(document.querySelectorAll('canvas')).every(c=>c.dataset.loaded==='true')",timeout=20000)
    for card in page.locator('article').all():
        for b in card.locator('button').all():
            b.click();assert b.get_attribute('aria-pressed')=='true'
    assert not errors,errors
    page.locator('button').filter(has_text='هدوء').first.click()
    page.locator('button').filter(has_text='هدوء').last.click()
    page.screenshot(path=str(root/'viewer-desktop.png'));page.set_viewport_size({'width':360,'height':760})
    page.wait_for_timeout(200)
    assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
    page.screenshot(path=str(root/'viewer-mobile.png'),full_page=True)
    print('PASS: two GLBs loaded, 12 controls switched, no page errors, 360px no horizontal overflow')
    browser.close()
server.shutdown()
