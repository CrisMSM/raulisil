"""Checks nothing is cut off on phones, tablets and laptops. Needs: pip install playwright. Run: python3 tests/screen_sizes.py"""
import functools, http.server, json, pathlib, threading
from playwright.sync_api import sync_playwright
root = pathlib.Path(__file__).parent.parent
class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Quiet, directory=str(root)))
threading.Thread(target=srv.serve_forever, daemon=True).start(); base = f'http://127.0.0.1:{srv.server_port}/'
SIZES = {'small phone': (360, 640), 'phone': (390, 760), 'phone sideways': (844, 390), 'small tablet': (744, 1133), 'tablet': (820, 1180), 'tablet sideways': (1180, 820), 'laptop': (1440, 900)}
CHECK = '''(say)=>{const bad=[];const L=['left','up','right'].map(i=>document.getElementById(i));
for(const s of say){L.forEach(t=>t.querySelector('span').textContent=s);for(const t of L)if(t.scrollHeight>t.clientHeight+1||t.scrollWidth>t.clientWidth+1)bad.push(s)}
const f=document.getElementById('foot').getBoundingClientRect();return{bad:[...new Set(bad)],foot:f.bottom<=innerHeight+1,wide:document.documentElement.scrollWidth<=innerWidth}}'''
fails = 0
with sync_playwright() as p:
    b = p.chromium.launch()
    for name, (w, h) in SIZES.items():
        for f in sorted(x for x in (root / 'languages').glob('*.json') if x.stem != 'index'):
            words = json.loads(f.read_text(encoding='utf8'))['words']
            say = [s.replace('{p}', max(v.get('next', {'': ''}).values(), key=len)) for v in words.values() for s in v['say']]
            g = b.new_page(viewport={'width': w, 'height': h}); g.goto(base + f'eyes.html?lang={f.stem}'); g.click('#keys:enabled'); g.wait_for_timeout(200)
            r = g.evaluate(CHECK, say); g.screenshot(path=f'/tmp/size-{w}-{f.stem}.png')
            ok = not r['bad'] and r['foot'] and r['wide']; fails += not ok; print(name, f.stem, 'ok' if ok else r); g.close()
        g = b.new_page(viewport={'width': w, 'height': h}); g.goto(base); g.wait_for_timeout(200)
        ok = g.evaluate('document.documentElement.scrollWidth<=innerWidth'); fails += not ok; print(name, 'full app', 'ok' if ok else 'too wide'); g.close()
raise SystemExit(bool(fails))
