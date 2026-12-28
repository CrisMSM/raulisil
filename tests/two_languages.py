"""Portuguese typed while the app is in English is understood and spoken in Portuguese. Run: python3 tests/two_languages.py"""
import functools, http.server, pathlib, threading
from playwright.sync_api import sync_playwright
root = pathlib.Path(__file__).resolve().parent.parent
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=str(root))); threading.Thread(target=s.serve_forever, daemon=True).start()
with sync_playwright() as p:
    g = p.chromium.launch().new_context(viewport={'width': 390, 'height': 844}, locale='en-GB').new_page(); errs = []; g.on('pageerror', lambda e: errs.append(str(e)))
    g.add_init_script("window.spoke=[];const o=speechSynthesis.speak.bind(speechSynthesis);speechSynthesis.speak=u=>{spoke.push([u.lang,u.text]);o(u)}")
    g.goto(f'http://127.0.0.1:{s.server_port}/index.html?lang=en'); g.click('#setup [data-how=type]')
    for typed, want, tongue in (('tnh fm', 'Tenho fome.', 'pt'), ('i m hgry', 'I am hungry.', 'en'), ('qr ir cs bhn', 'Preciso de ir à casa de banho, por favor.', 'pt')):
        g.fill('#words', typed); g.click('#ask'); assert g.inner_text('.pick strong') == want, g.inner_text('.pick strong')
        g.evaluate('spoke.length=0'); g.click('.pick'); g.wait_for_timeout(400); assert g.evaluate('spoke[0]')[0].startswith(tongue), g.evaluate('spoke'); g.click('#sayBack'); print('ok', typed)
    assert not errs, errs
