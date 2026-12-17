#!/usr/bin/env python3
"""Add the reading add-on (engage.css and engage.js, next to this file) to a
Bhai Kya Scene page. make_pwa.py calls this on every build, so each daily
edition keeps it. Run it alone to make a plain preview page:

    python3 -I tools/engage.py PAGE.html OUT.html
"""
import sys, pathlib
HERE = pathlib.Path(__file__).resolve().parent
ANCHOR = '\nfunction start(d){'

def add_engage(s):
    if '@@ENGAGE-JS@@' in s:
        return s, 'reading add-on already in the page'
    if s.count(ANCHOR) != 1:
        sys.exit('could not find the start() function to add the reading add-on')
    css = (HERE / 'engage.css').read_text(encoding='utf-8')
    js = (HERE / 'engage.js').read_text(encoding='utf-8')
    font = '<link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;600;700;800&display=swap" rel="stylesheet" crossorigin="anonymous">\n'
    i = s.index('</head>'); s = s[:i] + font + '<style id="engage-css">\n' + css + '</style>\n' + s[i:]
    i = s.index(ANCHOR); s = s[:i] + '\n' + js + s[i:]
    return s, 'added reading add-on'

if __name__ == '__main__':
    if len(sys.argv) != 3: sys.exit(__doc__)
    s, note = add_engage(pathlib.Path(sys.argv[1]).read_text(encoding='utf-8'))
    pathlib.Path(sys.argv[2]).write_text(s, encoding='utf-8'); print(note)
