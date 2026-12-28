"""Runs the page with simulated eyes in every language. Needs: pip install playwright. Run: python3 tests/simulated_eyes.py
This proves the page works. It does not prove it reads real eyes well."""
import functools, http.server, pathlib, threading
from playwright.sync_api import sync_playwright
root = pathlib.Path(__file__).parent.parent
class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Quiet, directory=str(root)))
threading.Thread(target=srv.serve_forever, daemon=True).start()
EYES = '''()=>{const E={left:{eyeLookOutLeft:.6,eyeLookInRight:.6},right:{eyeLookInLeft:.6,eyeLookOutRight:.6},up:{eyeLookUpLeft:.4,eyeLookUpRight:.4},down:{eyeBlinkLeft:.7,eyeBlinkRight:.7}};
setInterval(()=>{const t=document.querySelector('.tile.target');eye.sample(window.force||E[t&&t.id]||{})},33);eye.startCal()}'''
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream'])
    for f in sorted(f for f in (root / 'languages').glob('*.json') if f.stem != 'index'):
        g = b.new_page(viewport={'width': 390, 'height': 760}); errs = []
        g.on('pageerror', lambda e: errs.append(str(e)))
        g.goto(f'http://127.0.0.1:{srv.server_port}/eyes.html?lang={f.stem}#selftest')
        g.click('#start:enabled')
        g.wait_for_function('eye.state().mode=="cal"', timeout=60000)      # software and camera started
        g.evaluate(EYES); g.wait_for_function('eye.state().mode=="words"', timeout=60000)
        g.screenshot(path=f'/tmp/words-{f.stem}.png')
        g.wait_for_timeout(400); assert g.inner_text('#hint').split(' ')[0] == '1', g.inner_text('#hint'); g.evaluate("window.force={eyeBlinkLeft:.7,eyeBlinkRight:.7}"); g.wait_for_function('eye.state().menu==1', timeout=9000); g.evaluate('window.force=null'); g.screenshot(path=f'/tmp/menu-{f.stem}.png'); look = lambda d, ms: (g.evaluate('d=>window.force=d', d), g.wait_for_timeout(ms))
        L, U, M = {'eyeLookOutLeft': .6, 'eyeLookInRight': .6}, {'eyeLookUpLeft': .4, 'eyeLookUpRight': .4}, {}
        till = lambda x: g.wait_for_function('x=>document.querySelector("#said").innerText==x', arg=x, timeout=12000)
        look(M, 1500); look(L, 10); g.wait_for_function('eye.state().menu==0', timeout=9000); look(M, 1500)                          # leave the menu
        first = g.inner_text('#up'); look(U, 10); till(first); second = g.inner_text('#left'); look(L, 10); till(first + ' ' + second)   # straight from one box to another, no rest
        assert g.inner_text('#said') == first + ' ' + second, (first, second, g.inner_text('#said'))
        held = g.inner_text('#said'); look(L, 4000); assert g.inner_text('#said') == held and g.inner_text('#hint'), 'looking too long must not choose twice'
        # menu by keeping the eyes closed, then straight to a box with no rest in the middle
        look(M, 1500); g.evaluate("window.force={eyeBlinkLeft:.7,eyeBlinkRight:.7}"); g.wait_for_function('eye.state().menu==1', timeout=12000); g.wait_for_timeout(2500)
        look(L, 10); g.wait_for_function('eye.state().menu==0', timeout=9000)
        g.evaluate('window.force=null'); g.evaluate('eye.startTest()'); g.wait_for_function('eye.state().mode=="result"', timeout=150000)
        g.screenshot(path=f'/tmp/result-{f.stem}.png')
        ok = g.inner_text('#rOk'); wide = g.evaluate('document.documentElement.scrollWidth')
        print(f.stem, ok, 'width', wide, 'errors', errs)
        assert ok == '12/12' and wide <= 390 and not errs
