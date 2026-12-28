"""Checks that one press of an arrow key, or one tap, makes a choice without a camera. Run: python3 tests/keys_and_taps.py"""
import functools,http.server,pathlib,threading
from playwright.sync_api import sync_playwright
class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a):pass
root=pathlib.Path(__file__).resolve().parent.parent
s=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Quiet,directory=root));threading.Thread(target=s.serve_forever,daemon=True).start()
with sync_playwright() as p:
    b=p.chromium.launch()
    for name,size,touch in(('keys',(1280,800),False),('taps',(390,800),True)):
        g=b.new_context(viewport={'width':size[0],'height':size[1]},has_touch=touch,is_mobile=touch).new_page();errs=[];g.on('pageerror',lambda e:errs.append(str(e)))
        g.goto(f'http://127.0.0.1:{s.server_port}/eyes.html');g.wait_for_selector('#keys');g.wait_for_timeout(500);(g.tap if touch else g.click)('#keys');g.wait_for_timeout(300)
        go=lambda d:(g.tap('#'+d) if touch else g.keyboard.press('Arrow'+d.capitalize()),g.wait_for_timeout(500))
        said=lambda:g.inner_text('#said')
        tiles=lambda:[g.inner_text('#'+d) for d in('left','up','right','down')]
        print(name,said(),tiles());before=tiles()
        go('up');assert said()=='drink',said();assert tiles()!=before;print(' ',said(),tiles())
        go('left');print(' ',said(),tiles());go('left');print(' ',said());assert said().endswith(('?','.')),said()
        for i in range(8):
            if g.inner_text('#said')=='Menu':break
            go('down')
        assert said()=='Menu',said();go('down');go('down');go('right');assert said()=='Paused',said();go('down');assert said()!='Paused'
        assert not errs,errs;print(' ',name,'ok')
