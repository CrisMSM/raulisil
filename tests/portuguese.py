"""Checks the full app in Portuguese: no English left on screen, sentences, eye control and the language switch. Run: python3 tests/portuguese.py"""
import functools, http.server, pathlib, re, threading
from playwright.sync_api import sync_playwright
root = pathlib.Path(__file__).resolve().parent.parent
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=str(root))); threading.Thread(target=s.serve_forever, daemon=True).start()
ENGLISH = re.compile(r"\b(the|your|you|with|what|which|again|words|say|press|this|and|of|to|it)\b", re.I)
SEEN = '''()=>{const o=[],w=document.createTreeWalker(document.body,4);while(w.nextNode()){const n=w.currentNode,e=n.parentElement;if(e.closest('script,style,#langs')||e.closest('[hidden]'))continue;const t=n.nodeValue.trim();if(/[a-z]/i.test(t))o.push(t)}return o}'''
with sync_playwright() as p:
    g = p.chromium.launch().new_context(viewport={'width': 390, 'height': 844}, locale='pt-PT').new_page(); errs = []; left = set()
    g.on('pageerror', lambda e: errs.append(str(e)))
    look = lambda: (g.wait_for_timeout(250), left.update(t for t in g.evaluate(SEEN) if ENGLISH.search(t)))
    g.goto(f'http://127.0.0.1:{s.server_port}/index.html'); look(); assert g.evaluate('document.documentElement.lang') == 'pt-PT'
    g.click('#setup [data-how=tap]'); g.click('#board >> text=água'); look(); g.click('#ask'); look()
    assert g.inner_text('.pick strong') == 'Quero água, por favor.'; g.click('.pick'); look(); assert g.inner_text('#said') == 'Quero água, por favor.'
    g.click('#sayNew'); g.fill('#words', ''); g.click('#ask'); look(); g.click('#navSet'); look(); g.evaluate("document.querySelectorAll('details').forEach(d=>d.open=true)"); look(); g.click('#navHome')
    g.click('#how'); g.click('#setup [data-how=switch]'); look(); g.click('#swOff'); look(); print('no English left:', not left)
    g.evaluate('localStorage.clear()'); g.reload(); g.click('#setup [data-how=eyes]'); g.wait_for_selector('#start:enabled'); g.click('#keys'); g.wait_for_timeout(300)
    assert g.inner_text('#left') == 'Pessoas', g.inner_text('#left'); g.click('#left'); g.wait_for_timeout(500); assert g.inner_text('#left') == 'mãe'; g.click('#left'); g.wait_for_timeout(500)
    assert g.inner_text('#left') == 'Escolher uma frase'; g.click('#left'); g.wait_for_timeout(500); assert g.inner_text('#left') == 'Quero ver a minha mãe, por favor.'; print('eye control words: ok')
    g.reload(); g.click('#langs [data-l=en]'); g.wait_for_load_state(); assert g.inner_text('#ask') == 'Find my sentence' and 'lang=en' in g.url
    g.goto(f'http://127.0.0.1:{s.server_port}/index.html'); assert g.inner_text('#ask') == 'Find my sentence'; print('language switch remembered: ok')
    assert not left and not errs, (left, errs)
