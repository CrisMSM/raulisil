"""People look at the word, not past the edge as in the setup. Looks a third as big must still choose, and resting in the middle must not.
Run: python3 tests/small_looks.py"""
import functools, http.server, os, pathlib, threading
from playwright.sync_api import sync_playwright
root = pathlib.Path(__file__).parent.parent
class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Quiet, directory=str(root)))
threading.Thread(target=srv.serve_forever, daemon=True).start()
X = lambda n: {'eyeLookOutLeft': n, 'eyeLookInRight': n} if n > 0 else {'eyeLookInLeft': -n, 'eyeLookOutRight': -n}
Y = lambda n: {'eyeLookUpLeft': n, 'eyeLookUpRight': n}
E = dict(left=X(.6), right=X(-.6), up=Y(.4), down={'eyeBlinkLeft': .7, 'eyeBlinkRight': .7}); bad = 0
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream'])
    for size in (.6, .45, .33):
        g = b.new_page(viewport={'width': 390, 'height': 760})
        g.goto(f'http://127.0.0.1:{srv.server_port}/{os.environ.get("PAGE", "eyes.html")}?lang=pt#selftest'); g.click('#start:enabled')
        g.wait_for_function('eye.state().mode=="cal"', timeout=120000); g.evaluate('document.querySelector("#cam").srcObject=null')
        # real eyes are never perfectly still
        g.evaluate('''E=>{setInterval(()=>{const t=document.querySelector(".tile.target"),f={...(window.force||E[t&&t.id]||{})};for(const k of ["eyeLookOutLeft","eyeLookInLeft","eyeLookUpLeft"])f[k]=Math.max(0,(f[k]||0)+(Math.random()-.5)*.04);eye.sample(f)},33);eye.startCal()}''', E)
        g.wait_for_function('eye.state().mode=="words"', timeout=60000); got = []
        # right, then left, then up and so on: as in "dor", "costas"
        for d in ('right', 'left', 'up', 'right', 'left', 'up', 'left', 'right'):
            g.evaluate('window.force={}'); g.wait_for_function('eye.state().armed', timeout=30000); before = g.inner_text('#said'); w = g.inner_text('#' + d)
            g.evaluate('f=>window.force=f', {'left': X(.6 * size), 'right': X(-.6 * size), 'up': Y(.4 * size)}[d])
            try: g.wait_for_function('w=>document.querySelector("#said").innerText==w&&document.querySelector("#left").innerText==""', arg=w, timeout=9000); got.append('ok')
            except Exception: got.append('NOTHING ' + d); bad = 1; continue
            g.evaluate('window.force={}'); g.wait_for_function('document.querySelector("#left").innerText!=""', timeout=15000)
        g.evaluate('window.force={}'); g.wait_for_function('eye.state().armed', timeout=30000); g.wait_for_timeout(8000); rest = g.inner_text('#left') != ''
        print('look', int(size * 100), '% of the setup:', got.count('ok'), 'of 8', [x for x in got if x != 'ok'], 'rest is quiet' if rest else 'CHOSE WHILE RESTING', flush=True); bad |= not rest; g.close()
assert not bad
