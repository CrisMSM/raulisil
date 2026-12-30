"""The Speak button opens the microphone and turns what it heard into sentences. The browser's own listening is replaced by a pretend one,
so this does not prove that a real microphone or voice works. Run: python3 tests/speak_button.py"""
import functools, http.server, pathlib, threading
from playwright.sync_api import sync_playwright
root = pathlib.Path(__file__).resolve().parent.parent
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=str(root))); threading.Thread(target=srv.serve_forever, daemon=True).start()
FAKE = '''window.said=[];if(window.speechSynthesis)speechSynthesis.speak=u=>{if(u.text)said.push(u.text)};
class R{start(){window.rec=this}stop(){this.onend()}abort(){this.onerror({error:'aborted'});this.onend()}}
delete window.SpeechRecognition;window.SpeechRecognition=undefined;window.webkitSpeechRecognition=R;
window.hear=(t,final=true)=>rec.onresult({results:[Object.assign([{transcript:t}],{isFinal:final})]});'''
NONE = 'window.SpeechRecognition=undefined;window.webkitSpeechRecognition=undefined'
with sync_playwright() as p:
    b = p.chromium.launch()
    def page(lang, script=FAKE):
        g = b.new_page(viewport={'width': 390, 'height': 760}); g.errs = []; g.on('pageerror', lambda e: g.errs.append(str(e))); g.add_init_script(script)
        g.goto(f'http://127.0.0.1:{srv.server_port}/index.html?lang={lang}'); return g
    for lang, heard, want in [('en', 'Drink cold please.', 'Could I have a cold drink, please?'), ('en', 'Pain back', 'My back hurts.'), ('en', 'call mum', 'Can you call Mum, please?'), ('pt', 'Tenho fome.', 'Tenho fome.'), ('pt', 'Ligar mãe', 'Podes ligar à minha mãe, por favor?')]:
        g = page(lang); assert g.is_visible('.micNote'); g.click('#setup [data-how=speak]')
        assert g.evaluate('rec.lang') == ('pt-PT' if lang == 'pt' else 'en-US'), g.evaluate('rec.lang')
        g.evaluate('t=>hear(t,false)', heard[:4]); g.evaluate('t=>hear(t)', heard); g.evaluate('rec.onend()'); g.wait_for_timeout(400)
        got = g.inner_text('.pick strong >> nth=0'); assert got == want, (heard, got); g.click('.pick >> nth=0'); g.wait_for_timeout(500)
        assert g.evaluate('said').count(want) == 1 and not g.errs, (g.evaluate('said'), g.errs); print('ok', lang, heard, '=>', want); g.close()
    for lang in ('en', 'pt'):
        for err in ('not-allowed', 'no-speech', 'network', 'audio-capture'):
            g = page(lang); g.click('#setup [data-how=speak]'); g.evaluate('e=>{rec.onerror({error:e});rec.onend()}', err); g.wait_for_timeout(150)
            m = g.inner_text('#msg'); assert m and (lang == 'en' or 'icrofone' in m or 'uvi' in m), m; assert g.inner_text('#mic') == ('Speak' if lang == 'en' else 'Falar'); print('ok', lang, err, m); g.close()
    g = page('en', NONE); assert not g.is_visible('.micNote'); g.click('#setup [data-how=speak]'); assert not g.is_visible('#mic') and g.input_value('#words') == '' and 'keyboard' in g.inner_text('#msg'); print('ok no listening in this browser')
