#!/usr/bin/env python3
"""Add the Shorts-style reading add-on (reel.css and reel.js, next to this file) to a
Bhai Kya Scene page that already has the reading and accounts add-ons. make_pwa.py calls
this on every build, right after auth.py, so each daily edition keeps it.

    python3 -I tools/reel.py PAGE.html OUT.html
"""
import sys, pathlib
HERE = pathlib.Path(__file__).resolve().parent
ANCHOR = '\nfunction start(d){'

def add_reel(s):
    if '@@REEL-JS@@' in s:
        return s, 'swipe add-on already in the page'
    if s.count(ANCHOR) != 1:
        sys.exit('could not find the start() function to add the swipe add-on')
    css = (HERE / 'reel.css').read_text(encoding='utf-8')
    js = (HERE / 'reel.js').read_text(encoding='utf-8')
    i = s.index('</head>'); s = s[:i] + '<style id="reel-css">\n' + css + '</style>\n' + s[i:]
    i = s.index(ANCHOR); s = s[:i] + '\n' + js + s[i:]
    return s, 'added swipe add-on'

if __name__ == '__main__':
    if len(sys.argv) != 3: sys.exit(__doc__)
    s, note = add_reel(pathlib.Path(sys.argv[1]).read_text(encoding='utf-8'))
    pathlib.Path(sys.argv[2]).write_text(s, encoding='utf-8'); print(note)
