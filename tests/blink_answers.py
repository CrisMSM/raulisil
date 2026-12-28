"""One slow blink is yes, two are no, one quick natural blink is ignored. Run: python3 tests/blink_answers.py"""
import functools, http.server, os, pathlib, threading
from playwright.sync_api import sync_playwright
root = pathlib.Path(__file__).parent.parent
class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Quiet, directory=str(root)))
threading.Thread(target=srv.serve_forever, daemon=True).start()
E = dict(left={'eyeLookOutLeft': .6, 'eyeLookInRight': .6}, right={'eyeLookInLeft': .6, 'eyeLookOutRight': .6}, up={'eyeLookUpLeft': .4, 'eyeLookUpRight': .4}, down={'eyeBlinkLeft': .7, 'eyeBlinkRight': .7})
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream'])
    for lang in ('en', 'pt'):
        g = b.new_page(viewport={'width': 390, 'height': 760}); errs = []; g.on('pageerror', lambda e: errs.append(str(e)))
        g.goto(f'http://127.0.0.1:{srv.server_port}/{os.environ.get("PAGE", "eyes.html")}?lang={lang}#selftest'); g.click('#start:enabled')
        g.wait_for_function('eye.state().mode=="cal"', timeout=120000); g.evaluate('document.querySelector("#cam").srcObject=null')
        g.evaluate('E=>{window.E=E;setInterval(()=>{const t=document.querySelector(".tile.target");eye.sample(window.force||E[t&&t.id]||{})},33);eye.startCal()}', E)
        g.wait_for_function('eye.state().mode=="words"', timeout=120000)
        blink = lambda *ms: g.evaluate('async ms=>{for(const m of ms){force=E.down;await new Promise(r=>setTimeout(r,m));force={};await new Promise(r=>setTimeout(r,250))}}', list(ms))
        def ask():
            g.evaluate('window.force={}'); g.wait_for_function('eye.state().armed', timeout=30000); g.wait_for_timeout(300)
            w = g.inner_text('#left'); g.evaluate('force=E.left'); g.wait_for_function('w=>document.querySelector("#said").innerText==w&&document.querySelector("#left").innerText==""', arg=w, timeout=15000); g.evaluate('force={}'); g.wait_for_timeout(400); return w
        w = ask(); g.screenshot(path=f'/tmp/ask-{lang}.png'); blink(130); g.wait_for_timeout(1500); assert g.inner_text('#left') == '', 'a natural blink must not answer'
        blink(150, 150); g.wait_for_timeout(500); assert g.inner_text('#left') == w, 'two blinks must mean no'
        w = ask(); blink(400); g.wait_for_timeout(1500); assert eval("g.evaluate('eye.state().title')") == w, 'one slow blink must mean yes'
        x = ask(); g.wait_for_timeout(7000); assert g.inner_text('#left') != '', 'waiting must mean yes'
        # the phone tilts, so everything now reads as up: two wrong choices, one look at the middle, and left works again
        TILT = {'eyeLookUpLeft': .2, 'eyeLookUpRight': .2}
        g.evaluate('window.force={}'); g.evaluate('eye.startCal()'); g.evaluate('window.force=null'); g.wait_for_function('eye.state().mode=="words"', timeout=60000)
        for _ in range(2):
            g.evaluate('f=>force=f', TILT); g.wait_for_function('document.querySelector("#left").innerText==""', timeout=40000); g.wait_for_timeout(400)
            g.evaluate('async f=>{for(let i=0;i<2;i++){force=E.down;await new Promise(r=>setTimeout(r,150));force=f;await new Promise(r=>setTimeout(r,250))}}', TILT); g.wait_for_timeout(400)
        g.wait_for_function('document.querySelector("#left").innerText!=""', timeout=20000); w = g.inner_text('#left'); g.wait_for_function('eye.state().armed', timeout=30000)
        g.evaluate('f=>force=f', {**E['left'], **TILT}); g.wait_for_function('w=>document.querySelector("#said").innerText==w', arg=w, timeout=15000)
        print('ok', lang, errs, flush=True); assert not errs; g.close()
