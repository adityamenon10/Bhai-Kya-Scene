#!/usr/bin/env python3
"""Add the accounts add-on (auth.css, auth.js and firebase-config.json, next to this
file) to a Bhai Kya Scene page that already has the reading add-on. make_pwa.py should
call this on every build, right after engage.py, so each daily edition keeps it.
With no firebase-config.json (or an empty one) the page runs as a preview with
pretend accounts. Run it alone to make a preview page:

    python3 -I tools/auth.py PAGE.html OUT.html
"""
import sys, json, re, pathlib
HERE = pathlib.Path(__file__).resolve().parent
ANCHOR = '\nfunction start(d){'
KEYS = ('apiKey', 'authDomain', 'projectId', 'appId')
SAFE = re.compile(r'^[A-Za-z0-9._:-]{1,200}$')

def config():
    f = HERE / 'firebase-config.json'
    if not f.exists():
        return None
    c = json.loads(f.read_text(encoding='utf-8') or '{}')
    if not c.get('apiKey'):
        return None
    c = {k: c[k] for k in KEYS + ('messagingSenderId', 'storageBucket') if c.get(k)}
    for k in KEYS:
        if k not in c:
            sys.exit('firebase-config.json is missing ' + k)
    for k, v in c.items():
        if not isinstance(v, str) or not SAFE.match(v):
            sys.exit('firebase-config.json has an unexpected value for ' + k)
    return c

def add_auth(s, live=False):
    """live=True (the site build) stops if the Firebase settings are missing, so the
    public site never gets pretend accounts."""
    if '@@AUTH-JS@@' in s:
        return s, 'accounts add-on already in the page'
    if s.count(ANCHOR) != 1:
        sys.exit('could not find the start() function to add the accounts add-on')
    css = (HERE / 'auth.css').read_text(encoding='utf-8')
    js = (HERE / 'auth.js').read_text(encoding='utf-8')
    c = config()
    if live and not c:
        sys.exit('tools/firebase-config.json is missing or empty: the public build needs the Firebase settings')
    js = re.sub(r'/\*@@AUTH-CONFIG@@\*/.*?/\*@@AUTH-CONFIG-END@@\*/',
                lambda m: '/*@@AUTH-CONFIG@@*/' + (json.dumps(c) if c else 'null') + '/*@@AUTH-CONFIG-END@@*/', js, count=1)
    i = s.index('</head>'); s = s[:i] + '<style id="auth-css">\n' + css + '</style>\n' + s[i:]
    i = s.index(ANCHOR); s = s[:i] + '\n' + js + s[i:]
    return s, 'added accounts add-on (' + ('Firebase project ' + c['projectId'] if c else 'preview, no Firebase settings') + ')'

if __name__ == '__main__':
    if len(sys.argv) != 3: sys.exit(__doc__)
    s, note = add_auth(pathlib.Path(sys.argv[1]).read_text(encoding='utf-8'))
    pathlib.Path(sys.argv[2]).write_text(s, encoding='utf-8'); print(note)
