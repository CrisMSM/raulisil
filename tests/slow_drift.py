"""Eyes and phone slowly move up or down while choosing. Counts right, wrong and missed picks with small phone sized looks.
Run: python3 tests/slow_drift.py"""
import functools, http.server, os, pathlib, sys, threading
from playwright.sync_api import sync_playwright
root = pathlib.Path(__file__).parent.parent
class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Quiet, directory=str(root)))
threading.Thread(target=srv.serve_forever, daemon=True).start(); bad = 0
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream'])
    for step in (.022, -.022):
        g = b.new_page(viewport={'width': 390, 'height': 760})
        g.goto(f'http://127.0.0.1:{srv.server_port}/{os.environ.get("PAGE", "eyes.html")}?lang=en#selftest'); g.click('#start:enabled')
        g.wait_for_function('eye.state().mode=="cal"', timeout=120000); g.evaluate('document.querySelector("#cam").srcObject=null')
        g.evaluate('''()=>{window.drift=0;const P={mid:[0,0],left:[-.12,-.03],right:[.12,-.03],up:[0,.07]},z=()=>(Math.random()-.5)*.03;
          setInterval(()=>{const t=document.querySelector('.tile.target'),k=window.at||(t&&t.id)||'mid',s=k==='down'?1:0,[x,y]=P[k]||[0,0],X=x+z(),Y=y+drift+z(),q=n=>Math.max(0,n);
          eye.sample({eyeLookInLeft:q(X),eyeLookOutRight:q(X),eyeLookOutLeft:q(-X),eyeLookInRight:q(-X),eyeLookUpLeft:q(Y),eyeLookUpRight:q(Y),eyeLookDownLeft:q(-Y),eyeLookDownRight:q(-Y),eyeBlinkLeft:.1+s*.6,eyeBlinkRight:.1+s*.6})},33);eye.startCal()}''')
        g.wait_for_function('eye.state().mode=="words"', timeout=90000); right = wrong = none = 0
        for d in ('left', 'right', 'left', 'up', 'left', 'right', 'up', 'left', 'left', 'right'):
            g.evaluate('window.at="mid"')
            try: g.wait_for_function('eye.state().armed', timeout=20000)
            except Exception: none += 1; continue
            w = g.inner_text('#' + d); g.evaluate('([d,s])=>{window.at=d;drift+=s}', [d, step])
            try: g.wait_for_function('document.querySelector("#left").innerText==""', timeout=9000)
            except Exception: none += 1; continue
            ok = g.inner_text('#said') == w; right += ok; wrong += not ok; g.evaluate('window.at="mid"')
            if ok: g.wait_for_timeout(300); g.evaluate('window.at="down"'); g.wait_for_timeout(420); g.evaluate('window.at="mid"')
            else:
                for _ in range(2): g.evaluate('window.at="down"'); g.wait_for_timeout(180); g.evaluate('window.at="mid"'); g.wait_for_timeout(250)
            g.wait_for_function('document.querySelector("#left").innerText!=""', timeout=15000)
        print('drifting', 'up' if step > 0 else 'down', 'right', right, 'wrong', wrong, 'missed', none, flush=True); bad |= right < 9; g.close()
if '--strict' in sys.argv: assert not bad
