"""Turning the head must work like moving the eyes, and a head that moves while the eyes stay on one spot must change nothing.
Run: python3 tests/head_turns.py"""
import functools, http.server, os, pathlib, threading
from playwright.sync_api import sync_playwright
root = pathlib.Path(__file__).parent.parent
class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Quiet, directory=str(root)))
threading.Thread(target=srv.serve_forever, daemon=True).start()
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream'])
    for name, eyes, head in (('head only', 0, .14), ('eyes and head', .07, .07), ('eyes only', .14, 0)):
        g = b.new_page(viewport={'width': 390, 'height': 760}); errs = []; g.on('pageerror', lambda e: errs.append(str(e)))
        g.goto(f'http://127.0.0.1:{srv.server_port}/{os.environ.get("PAGE", "eyes.html")}?lang=en#selftest'); g.click('#start:enabled')
        g.wait_for_function('eye.state().mode=="cal"', timeout=120000); g.evaluate('document.querySelector("#cam").srcObject=null')
        g.evaluate('''([e,h])=>{const L=(x,y)=>[{eyeLookInLeft:Math.max(0,x*e),eyeLookOutRight:Math.max(0,x*e),eyeLookOutLeft:Math.max(0,-x*e),eyeLookInRight:Math.max(0,-x*e),eyeLookUpLeft:y*e,eyeLookUpRight:y*e},{x:.05+x*h,y:-.8+y*h}];
          window.D={left:L(-1,0),right:L(1,0),up:L(0,.9),mid:L(0,0),down:[{eyeBlinkLeft:.7,eyeBlinkRight:.7},{x:.05,y:-.8}],moved:[{eyeLookOutLeft:.12,eyeLookInRight:.12},{x:.17,y:-.8}]};
          setInterval(()=>{const t=document.querySelector('.tile.target');eye.sample(...D[window.at||(t&&t.id)||'mid'])},33);eye.startCal()}''', [eyes, head])
        g.wait_for_function('eye.state().mode=="words"', timeout=90000)
        for d in ('right', 'left', 'up', 'right'):
            g.evaluate('window.at="mid"'); g.wait_for_function('eye.state().armed', timeout=30000); w = g.inner_text('#' + d); g.evaluate('d=>window.at=d', d)
            g.wait_for_function('w=>document.querySelector("#said").innerText==w&&document.querySelector("#left").innerText==""', arg=w, timeout=10000)
            g.evaluate('window.at="mid"'); g.wait_for_function('document.querySelector("#left").innerText!=""', timeout=15000)
        g.wait_for_function('eye.state().armed', timeout=30000); g.evaluate('window.at="moved"'); g.wait_for_timeout(6000); assert g.inner_text('#left') != '', 'a head that moved chose something'
        g.screenshot(path='/tmp/nums.png'); print('ok', name, g.inner_text('#nums') if g.query_selector('#nums') else '', errs, flush=True); assert not errs; g.close()
