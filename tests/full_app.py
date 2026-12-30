"""Checks the full app with no AI, then with a pretend one. Needs: pip install playwright. Run: python3 tests/full_app.py"""
import functools, http.server, json, pathlib, threading
from playwright.sync_api import sync_playwright
root = pathlib.Path(__file__).parent.parent
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
    def do_GET(self):
        if self.path != '/v1/models': return super().do_GET()
        ok = self.headers.get('authorization') == 'Bearer good'; self.send_response(200 if ok else 401); self.end_headers(); self.wfile.write(b'{"data":[{"id":"pretend"}]}' if ok else b'{}')
    def do_POST(self):
        q = json.loads(self.rfile.read(int(self.headers['content-length'])))['messages'][-1]['content']
        if self.headers.get('authorization') != 'Bearer good': self.send_response(401); self.end_headers(); return
        a = '["Could I have a cold drink?","Is there a drink?","No drink, thank you."]' if 'say something aloud' in q else '{"unclear":[],"whole":["cold drink"],"next":["please"],"add":[],"places":[]}' if '"whole"' in q else 'yes'
        self.send_response(200); self.send_header('content-type', 'application/json'); self.end_headers()
        self.wfile.write(json.dumps({'choices': [{'message': {'content': 'Here you go: ' + a}}]}).encode())
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(H, directory=str(root)))
threading.Thread(target=srv.serve_forever, daemon=True).start()
base = f'http://127.0.0.1:{srv.server_port}/'
with sync_playwright() as p:
    g = p.chromium.launch().new_page(viewport={'width': 390, 'height': 760}); errs = []; out = []
    g.on('pageerror', lambda e: errs.append(str(e)))
    g.on('request', lambda r: out.append(r.url) if not r.url.startswith(base) else None)
    g.goto(base); g.click('#setup [data-how=tap]')
    g.click('#board >> text=drink'); g.click('#board >> text=please'); g.click('#ask')
    assert g.inner_text('.pick strong') == 'Could I have a drink, please?'
    g.click('.pick'); assert g.inner_text('#said') == 'Could I have a drink, please?'; print('no AI: ok')
    g.click('#navSet'); g.click('#aiBox summary'); g.select_option('#aiWho', 'other'); g.fill('#aiUrl', base + 'v1'); g.fill('#aiModel', 'pretend'); g.fill('#aiKey', 'bad'); g.click('#aiSave')
    g.wait_for_function("document.querySelector('#aiMsg').textContent.includes('refused')"); print('wrong key refused: ok')
    g.fill('#aiKey', 'good'); g.click('#aiSave'); g.wait_for_function("document.querySelector('#aiMsg').textContent.includes('Connected')")
    g.fill('#words', 'drnk cld'); g.click('#ask'); g.wait_for_function("document.querySelectorAll('.pick').length==3&&!document.querySelector('#picks').classList.contains('stale')&&!document.querySelector('#ask').disabled&&document.querySelector('.pick strong').textContent.includes('cold')")
    assert g.inner_text('.pick strong') == 'Could I have a cold drink?'; print('connected AI: ok')
    g.click('#how'); g.click('#setup [data-how=eyes]'); g.wait_for_selector('#start:enabled'); print('eye control opens: ok')
    assert g.evaluate('document.documentElement.scrollWidth') <= 390 and not errs and not out, (errs, out)
