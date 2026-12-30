"""The home screen button: the right steps on each kind of device, in both languages and both apps. Browsers here only pretend to be phones,
so this does not prove that a real iPhone or Android adds the icon. Run: python3 tests/home_screen.py"""
import functools, http.server, json, pathlib, threading
from playwright.sync_api import sync_playwright
root = pathlib.Path(__file__).resolve().parent.parent
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=str(root))); threading.Thread(target=srv.serve_forever, daemon=True).start(); base = f'http://127.0.0.1:{srv.server_port}/'
IOS = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.5 Mobile/15E148 Safari/604.1'
AND = 'Mozilla/5.0 (Linux; Android 15; Pixel 9) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Mobile Safari/537.36'
MUST = {'en': {'ios': 'Add to Home Screen', 'android': 'Add to home screen', 'inapp': 'another app'}, 'pt': {'ios': 'Adicionar ao ecrã principal', 'android': 'Adicionar ao ecrã principal', 'inapp': 'outra aplicação'}}
with sync_playwright() as p:
    b = p.chromium.launch()
    for page, app in (('index.html', 'raulisil'), ('eyes.html', 'eyes')):
        for lang in ('en', 'pt'):
            for kind, ua in (('ios', IOS), ('android', AND), ('inapp', IOS + ' [LinkedInApp]')):
                g = b.new_page(user_agent=ua, viewport={'width': 390, 'height': 760}); errs = []; g.on('pageerror', lambda e: errs.append(str(e)))
                g.goto(base + f'{page}?lang={lang}'); g.wait_for_selector('#install:visible'); g.wait_for_timeout(500)
                assert g.inner_text('#install') == ('Put it on my home screen' if lang == 'en' else 'Pôr no meu ecrã principal'), g.inner_text('#install')
                m = g.evaluate("fetch(document.querySelector('link[rel=manifest]').href).then(r=>r.json())"); u = g.evaluate("([m,s])=>new URL(s,document.querySelector('link[rel=manifest]').href).href", [m, m['start_url']])
                assert u == base + f'{page}?lang={lang}', u
                for i in m['icons']: assert g.evaluate("s=>fetch(new URL(s,document.querySelector('link[rel=manifest]').href)).then(r=>r.ok)", i['src'])
                g.click('#install'); t = g.inner_text('#installSteps'); assert MUST[lang][kind] in t, t; assert g.evaluate('document.documentElement.scrollWidth<=innerWidth')
                if kind == 'ios': g.screenshot(path=f'/tmp/install-{app}-{lang}.png')
                g.click('#installSteps button:last-child'); assert not g.query_selector('#installSteps') and not errs, errs; g.close()
            # Android that offers it straight away: one press opens the phone's own question
            g = b.new_page(user_agent=AND); g.goto(base + f'{page}?lang={lang}'); g.wait_for_selector('#install:visible')
            g.evaluate("()=>{const e=new Event('beforeinstallprompt',{cancelable:true});e.prompt=()=>{window.asked=1};dispatchEvent(e)}"); g.click('#install'); assert g.evaluate('window.asked') == 1 and not g.query_selector('#installSteps')
            g.evaluate("dispatchEvent(new Event('appinstalled'))"); assert g.is_disabled('#install'); g.close(); print('ok', page, lang)
    g = b.new_page(user_agent=IOS); g.add_init_script("Object.defineProperty(navigator,'standalone',{value:true})"); g.goto(base + 'eyes.html'); g.wait_for_timeout(800); assert not g.is_visible('#install'); print('ok hidden once opened from the home screen')
