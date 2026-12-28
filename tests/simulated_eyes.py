"""Runs the page with simulated eyes in every language. Needs: pip install playwright. Run: python3 tests/simulated_eyes.py
This proves the page works. It does not prove it reads real eyes well."""
import functools, os, http.server, json, pathlib, sys, threading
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
    for f in sorted(f for f in (root / 'languages').glob('*.json') if f.stem != 'index' and (not sys.argv[1:] or f.stem in sys.argv[1:])):
        g = b.new_page(viewport={'width': 390, 'height': 760}); errs = []
        g.on('pageerror', lambda e: errs.append(str(e)))
        g.goto(f'http://127.0.0.1:{srv.server_port}/{os.environ.get("PAGE","eyes.html")}?lang={f.stem}#selftest')
        g.click('#start:enabled')
        g.wait_for_function('eye.state().mode=="cal"', timeout=120000)      # software and camera started
        # a person who is slow to look right: the setup must wait and ask again, not give up or start over
        g.evaluate(EYES); g.wait_for_function('document.querySelector("#right.target")', timeout=60000); g.evaluate('window.force={}')
        missed = json.load(open(f))['text']['missed']; g.wait_for_function('m=>document.querySelector("#hint").innerText.includes(m)', arg=missed, timeout=90000)
        g.evaluate('window.force=null'); g.wait_for_function('eye.state().mode=="words"', timeout=120000)
        look = lambda d, ms: (g.evaluate('d=>window.force=d', d), g.wait_for_timeout(ms))
        said = lambda: g.inner_text('#said')
        till = lambda x: g.wait_for_function('x=>document.querySelector("#said").innerText==x[0]&&!document.querySelector("#hint").innerText.includes(x[1])', arg=[x, json.load(open(f))['text']['is_right']], timeout=60000)
        tile = lambda d: g.inner_text('#' + d)
        # looking right also drifts up a little, as real eyes do
        L, R, U = {'eyeLookOutLeft': .6, 'eyeLookInRight': .6}, {'eyeLookInLeft': .6, 'eyeLookOutRight': .6, 'eyeLookUpLeft': .15, 'eyeLookUpRight': .15}, {'eyeLookUpLeft': .4, 'eyeLookUpRight': .4}
        SHUT = {'eyeBlinkLeft': .7, 'eyeBlinkRight': .7}
        g.screenshot(path=f'/tmp/words-{f.stem}.png')
        # three choices in a row, straight from box to box, never looking at the middle
        a = tile('up')
        # a real look up on a phone is small and drifts to the left: it must still be up, not left
        look({'eyeLookOutLeft': .27, 'eyeLookInRight': .27, 'eyeLookUpLeft': .26, 'eyeLookUpRight': .26}, 10); g.wait_for_function('x=>document.querySelector("#hint").innerText.includes(x)', arg=json.load(open(f))['text']['is_right'], timeout=60000)
        assert said() == a, ('up was read as', said())
        # closed eyes mean no: the same words come back and nothing was chosen
        look(SHUT, 10); g.wait_for_function('x=>document.querySelector("#up").innerText==x', arg=a, timeout=60000); assert said() != a and g.evaluate('eye.state().menu') == 0, 'closed eyes must undo'
        # doing nothing means yes
        look({}, 1500); look(U, 10); till(a)
        b = tile('left'); tr = json.load(open(f))['text']; assert g.inner_text('#hint') == tr['read_time'], g.inner_text('#hint')
        # looking around to read, even staying on a box for 2 seconds, must not choose
        look(R, 2000); look(U, 300); look(L, 300); assert said() == a, 'reading must not choose'
        look({}, 10); g.wait_for_function('x=>document.querySelector("#hint").innerText==x', arg=tr['choose_now'], timeout=60000)
        look(L, 10); till(a + ' ' + b)
        c = tile('right'); look(R, 10); till(c)
        # looking on at the same box must not choose again, but says what to do
        look(R, 6000); assert said() == c, 'looking too long must not choose twice'
        # menu by keeping the eyes closed, then straight to a box
        look(SHUT, 10); g.wait_for_function('eye.state().menu==1', timeout=60000); g.wait_for_timeout(1000)
        look(L, 10); g.wait_for_function('eye.state().menu==0', timeout=60000)
        # the head moves, so the middle now reads as left: it must recover, not freeze
        D = {'eyeLookOutLeft': .33, 'eyeLookInRight': .33}; look(D, 500); g.wait_for_function('eye.state().armed', timeout=90000); g.wait_for_timeout(3000)
        a = tile('up'); look(U, 10); g.wait_for_function('b=>document.querySelector("#up").innerText!=b', arg=a, timeout=60000)
        g.evaluate('eye.startCal()'); g.evaluate('window.force=null'); g.wait_for_function('eye.state().mode=="words"', timeout=120000)
        g.evaluate('eye.startTest()'); g.wait_for_function('eye.state().mode=="result"', timeout=300000)
        g.screenshot(path=f'/tmp/result-{f.stem}.png')
        ok = g.inner_text('#rOk'); wide = g.evaluate('document.documentElement.scrollWidth')
        print(f.stem, ok, 'width', wide, 'errors', errs)
        assert ok == '12/12' and wide <= 390 and not errs
