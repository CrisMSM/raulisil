"""Checks every language file has the same text keys, slots and layout as English. Run: python3 tests/check_languages.py"""
import json, pathlib, re, sys
root = pathlib.Path(__file__).parent.parent / 'languages'
en = json.loads((root / 'en.json').read_text(encoding='utf8'))
slots = lambda s: sorted(re.findall(r'\{\w+\}', s))
bad = 0
listed = json.loads((root / 'index.json').read_text(encoding='utf8'))
files = [f for f in sorted(root.glob('*.json')) if f.stem != 'index']
if set(listed) != {f.stem for f in files}: print('languages/index.json does not match the files'); bad += 1
for f in files:
    d = json.loads(f.read_text(encoding='utf8')); errs = []
    errs += [f'missing or extra text: {k}' for k in en['text'].keys() ^ d['text'].keys()]
    errs += [f'slots differ in: {k}' for k in en['text'].keys() & d['text'].keys() if slots(en['text'][k]) != slots(d['text'][k])]
    if d['direction'] not in ('ltr', 'rtl'): errs.append('direction must be ltr or rtl')
    for w, v in d['words'].items():
        if len(v['say']) != 3: errs.append(f'{w} needs exactly 3 sentences')
        for s in v['say']:
            if ('{p}' in s) != ('next' in v): errs.append(f'{w}: use {{p}} only when it has next words')
    print(f.name, 'ok' if not errs else errs); bad += len(errs)
sys.exit(bool(bad))
