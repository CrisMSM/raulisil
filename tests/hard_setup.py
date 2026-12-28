"""The setup must finish when a look is small, cannot be seen, or the middle was read wrongly. Run: python3 tests/hard_setup.py"""
import functools, os, http.server, pathlib, sys, threading
from playwright.sync_api import sync_playwright
root = pathlib.Path(__file__).parent.parent
class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Quiet, directory=str(root)))
threading.Thread(target=srv.serve_forever, daemon=True).start()
X = lambda n: {'eyeLookOutLeft': n, 'eyeLookInRight': n} if n > 0 else {'eyeLookInLeft': -n, 'eyeLookOutRight': -n}
UP, SHUT = {'eyeLookUpLeft': .3, 'eyeLookUpRight': .3}, {'eyeBlinkLeft': .7, 'eyeBlinkRight': .7}
CASES = {'small left': dict(left=X(.055), right=X(-.3)), 'left never seen': dict(left={}, right=X(-.3)), 'right never seen': dict(left=X(.3), right={}),
         'middle read wrongly': dict(left=X(.3), right=X(-.3), first=X(.3)), 'slow camera': dict(left=X(.3), right=X(-.3), every=250)}
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream'])
    for name, c in ((n, c) for n, c in CASES.items() if not sys.argv[1:] or n in sys.argv[1:]):
        g = b.new_page(viewport={'width': 390, 'height': 760}); errs = []; g.on('pageerror', lambda e: errs.append(str(e)))
        g.goto(f'http://127.0.0.1:{srv.server_port}/{os.environ.get("PAGE","eyes.html")}?lang=en#selftest'); g.click('#start:enabled')
        g.wait_for_function('eye.state().mode=="cal"', timeout=200000)
        g.evaluate('''([E,first,every])=>{let seen=false;setInterval(()=>{const t=document.querySelector('.tile.target');if(t)seen=true;
          eye.sample(window.force||(t?E[t.id]:!seen&&first?first:{}))},every);eye.startCal()}''', [dict(left=c['left'], right=c['right'], up=UP, down=SHUT), c.get('first'), c.get('every', 33)])
        g.wait_for_function('eye.state().mode=="words"', timeout=200000)
        for d, look in (('left', X(.3) if not c['left'] else c['left']), ('right', c['right'] or X(-.3))):
            g.evaluate('window.force={}'); g.wait_for_function('eye.state().armed', timeout=60000); w = g.inner_text('#' + d)
            g.evaluate('l=>window.force=l', look); g.wait_for_function('w=>document.querySelector("#said").innerText==w', arg=w, timeout=60000)
            g.evaluate('eye.startCal()'); g.evaluate('window.force=null'); g.wait_for_function('eye.state().mode=="words"', timeout=200000)
        print("ok", name, errs, flush=True); assert not errs; g.close()
