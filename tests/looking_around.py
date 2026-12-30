"""Looking around to find a word must not choose it, staying on it must, and the speed is remembered. Uses simulated eyes.
Run: python3 tests/looking_around.py"""
import functools, http.server, json, os, pathlib, threading
from playwright.sync_api import sync_playwright
root = pathlib.Path(os.environ.get('ROOT') or pathlib.Path(__file__).resolve().parent.parent)
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=str(root))); threading.Thread(target=srv.serve_forever, daemon=True).start()
EYES = '''()=>{const E={left:{eyeLookOutLeft:.6,eyeLookInRight:.6},right:{eyeLookInLeft:.6,eyeLookOutRight:.6},up:{eyeLookUpLeft:.4,eyeLookUpRight:.4},down:{eyeBlinkLeft:.7,eyeBlinkRight:.7}};
setInterval(()=>{const t=document.querySelector('.tile.target');eye.sample(window.force||E[t&&t.id]||{})},33);eye.startCal()}'''
LOOK = {'left': {'eyeLookOutLeft': .6, 'eyeLookInRight': .6}, 'right': {'eyeLookInLeft': .6, 'eyeLookOutRight': .6}, 'up': {'eyeLookUpLeft': .4, 'eyeLookUpRight': .4}}
bad = 0
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream'])
    for lang in ('en', 'pt'):
        tr = json.loads((root / f'languages/{lang}.json').read_text(encoding='utf8'))['text']; g = b.new_page(viewport={'width': 390, 'height': 760})
        url = f'http://127.0.0.1:{srv.server_port}/eyes.html?lang={lang}#selftest'; g.goto(url); g.click('#start:enabled'); g.wait_for_function('eye.state().mode=="cal"', timeout=120000)
        g.evaluate(EYES); g.wait_for_function('eye.state().mode=="words"', timeout=180000)
        chosen = lambda: tr['is_right'] in g.inner_text('#hint')
        look = lambda d, ms: (g.evaluate('d=>window.force=d', LOOK.get(d, {})), g.wait_for_timeout(ms))
        g.evaluate('window.force={}'); g.wait_for_function('eye.state().armed', timeout=60000); start = g.inner_text('#said'); wrong = None
        # first time round: nearly two seconds on each card, to read it. Second time round: a quick glance at each.
        for ms in (1900, 1100):
            for d in ('left', 'up', 'right'):
                look(d, ms)
                if chosen() and not wrong: wrong = (d, ms)
        if wrong: bad += 1; print(lang, 'CHOSE while only looking', wrong); g.close(); continue
        look('none', 900); word = g.inner_text('#left'); g.evaluate('d=>window.force=d', LOOK['left']); t = g.evaluate('performance.now()')
        g.wait_for_function('x=>document.querySelector("#hint").innerText.includes(x)', arg=tr['is_right'], timeout=20000); s = (g.evaluate('performance.now()') - t) / 1000
        assert g.inner_text('#said') == word; print(lang, f'ok: looked around twice, nothing chosen. Then stayed on "{word}": chosen after {s:.1f} s')
        g.evaluate("localStorage.setItem('raulisil-hold','2.2')"); g.goto(url.split('#')[0]); g.wait_for_selector('#start:enabled'); assert g.input_value('#dwell') == '2.2'; print(lang, 'ok: speed remembered'); g.close()
raise SystemExit(bool(bad))
