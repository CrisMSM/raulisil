"""Reading a box must not wear out that direction. Run: python3 tests/reading_drift.py"""
import functools, http.server, os, pathlib, threading
from playwright.sync_api import sync_playwright
root = pathlib.Path(__file__).parent.parent
class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Quiet, directory=str(root)))
threading.Thread(target=srv.serve_forever, daemon=True).start()
X = lambda n: {'eyeLookOutLeft': n, 'eyeLookInRight': n} if n > 0 else {'eyeLookInLeft': -n, 'eyeLookOutRight': -n}
E = dict(left=X(.6), right=X(-.6), up={'eyeLookUpLeft': .4, 'eyeLookUpRight': .4}, down={'eyeBlinkLeft': .7, 'eyeBlinkRight': .7})
bad = 0
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream'])
    for low in (0, .15):
     for side, sign in (('left', 1), ('right', -1)):
        g = b.new_page(viewport={'width': 390, 'height': 760})
        g.goto(f'http://127.0.0.1:{srv.server_port}/{os.environ.get("PAGE", "eyes.html")}?lang=en#selftest'); g.click('#start:enabled')
        g.wait_for_function('eye.state().mode=="cal"', timeout=120000)
        # stop the real camera reading, so the page runs as fast as it does on a phone
        g.evaluate('document.querySelector("#cam").srcObject=null'); g.wait_for_timeout(500)
        g.evaluate('E=>{setInterval(()=>{const t=document.querySelector(".tile.target");eye.sample(window.force||E[t&&t.id]||{})},33);eye.startCal()}', E)
        g.wait_for_function('eye.state().mode=="words"', timeout=120000)
        fps = g.evaluate('new Promise(r=>{let n=0,t=performance.now();(function f(){n++;performance.now()-t>1000?r(n):requestAnimationFrame(f)})()})')
        L = {'eyeLookDownLeft': low, 'eyeLookDownRight': low}
        # reads the box in small glances, a little further each time, then looks at it properly
        for n, ms in ((.13, 6000), (.24, 6000)): g.evaluate('f=>window.force=f', {**X(sign * n), **L}); g.wait_for_timeout(ms)
        w = g.inner_text('#' + side); g.evaluate('f=>window.force=f', X(sign * .36))
        try: g.wait_for_function('w=>document.querySelector("#said").innerText==w', arg=w, timeout=15000); print('ok', 'reading low' if low else '', side, 'frames a second', fps, flush=True)
        except Exception: bad = 1; print('STOPPED WORKING', 'reading low' if low else '', side, 'frames a second', fps, g.evaluate('JSON.stringify(eye.state().calib.mid)'), flush=True)
        # keeps looking at the box just chosen for a long time, rests, then chooses the same side again
        g.wait_for_timeout(16000); g.evaluate('window.force={}'); g.wait_for_timeout(3000); g.wait_for_function('eye.state().armed', timeout=20000)
        w = g.inner_text('#' + side); g.evaluate('f=>window.force=f', X(sign * .36))
        try: g.wait_for_function('w=>document.querySelector("#said").innerText.includes(w)', arg=w, timeout=15000); print('ok again', side, flush=True)
        except Exception: bad = 1; print('STOPPED after a long look', side, w, '/', g.inner_text('#said'), flush=True)
        g.close()
assert not bad
