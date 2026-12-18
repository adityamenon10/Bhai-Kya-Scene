"""Record read aloud audio for Bhai Kya Scene stories.

Makes one MP3 per story per language with free, open-source voices that run
offline (Piper, and a Coqui VITS voice for Bengali), so read aloud sounds the
same on every phone and plays with the iPhone's silent switch on.

    python3 -I tools/voice.py PAGE.html OUT_DIR [--ids w1,w2] [--limit N] [--models DIR]

Writes OUT_DIR/audio/<lang>/<id>.mp3 and OUT_DIR/audio/index.json (which files
exist). Files that already exist are kept, so a daily run only records new
stories. Languages without a voice here keep using the phone's voice.

Needs: pip install piper-tts sherpa-onnx soundfile, and ffmpeg.
"""
import argparse, json, os, re, subprocess, sys, tarfile, tempfile, urllib.request, wave
from pathlib import Path

REL = 'https://github.com/k2-fsa/sherpa-onnx/releases/download/tts-models/'
# Voices picked by Aditya on 17 Dec 2026: Scottish woman (crisper) for English,
# the male Hindi voice, and the sampled Bengali and Malayalam voices.
VOICES = {
    'en': dict(kind='piper', pkg='vits-piper-en_GB-alba-medium', model='en_GB-alba-medium',
               syn=dict(noise_scale=0.45, noise_w_scale=0.6, length_scale=0.97), gap=0.15,
               af='highpass=f=80,equalizer=f=250:t=q:w=1:g=-2,equalizer=f=3200:t=q:w=1.2:g=3,'
                  'highshelf=f=6000:g=3,acompressor=threshold=-20dB:ratio=2.5:attack=5:release=80,'
                  'loudnorm=I=-16:TP=-1.5:LRA=7'),
    'hi': dict(kind='piper', pkg='vits-piper-hi_IN-pratham-medium', model='hi_IN-pratham-medium',
               syn={}, gap=0.15, af='highpass=f=70,loudnorm=I=-16:TP=-1.5:LRA=7'),
    'ml': dict(kind='piper', pkg='vits-piper-ml_IN-meera-medium', model='ml_IN-meera-medium',
               syn={}, gap=0.15, af='highpass=f=70,loudnorm=I=-16:TP=-1.5:LRA=7'),
    'bn': dict(kind='coqui', pkg='vits-coqui-bn-custom_female', gap=0.15,
               af='highpass=f=70,loudnorm=I=-16:TP=-1.5:LRA=7'),
}
BITRATE = '64k'

def fetch(models, pkg):
    d = models / pkg
    if not d.exists():
        models.mkdir(parents=True, exist_ok=True)
        tmp = models / (pkg + '.tar.bz2')
        print('downloading', pkg, file=sys.stderr)
        urllib.request.urlretrieve(REL + pkg + '.tar.bz2', tmp)
        with tarfile.open(tmp) as t: t.extractall(models, filter='data')
        tmp.unlink()
    return d

# Bengali: the voice skips digits, so numbers are written out in words.
BN = ('শূন্য এক দুই তিন চার পাঁচ ছয় সাত আট নয় দশ এগারো বারো তেরো চোদ্দো পনেরো ষোলো সতেরো আঠারো উনিশ '
      'কুড়ি একুশ বাইশ তেইশ চব্বিশ পঁচিশ ছাব্বিশ সাতাশ আঠাশ উনত্রিশ তিরিশ একত্রিশ বত্রিশ তেত্রিশ চৌত্রিশ '
      'পঁয়ত্রিশ ছত্রিশ সাঁইত্রিশ আটত্রিশ উনচল্লিশ চল্লিশ একচল্লিশ বিয়াল্লিশ তেতাল্লিশ চুয়াল্লিশ পঁয়তাল্লিশ '
      'ছেচল্লিশ সাতচল্লিশ আটচল্লিশ উনপঞ্চাশ পঞ্চাশ একান্ন বাহান্ন তিপ্পান্ন চুয়ান্ন পঞ্চান্ন ছাপ্পান্ন সাতান্ন '
      'আটান্ন উনষাট ষাট একষট্টি বাষট্টি তেষট্টি চৌষট্টি পঁয়ষট্টি ছেষট্টি সাতষট্টি আটষট্টি উনসত্তর সত্তর '
      'একাত্তর বাহাত্তর তিয়াত্তর চুয়াত্তর পঁচাত্তর ছিয়াত্তর সাতাত্তর আটাত্তর উনআশি আশি একাশি বিরাশি তিরাশি '
      'চুরাশি পঁচাশি ছিয়াশি সাতাশি আটাশি উননব্বই নব্বই একানব্বই বিরানব্বই তিরানব্বই চুরানব্বই পঁচানব্বই '
      'ছিয়ানব্বই সাতানব্বই আটানব্বই নিরানব্বই').split()
BN_DIG = BN[:10]

def bn_int(n):
    if n < 100: return BN[n]
    if 1100 <= n < 2000 and n % 100:           # years like 1984: উনিশশো চুরাশি
        return BN[n // 100] + 'শো ' + BN[n % 100]
    out = []
    for val, word in ((10**7, 'কোটি'), (10**5, 'লাখ'), (1000, 'হাজার')):
        if n >= val: out.append(bn_int(n // val) + ' ' + word); n %= val
    if n >= 100: out.append(BN[n // 100] + 'শো'); n %= 100
    if n: out.append(BN[n])
    return ' '.join(out)

BN_LET = 'এ বি সি ডি ই এফ জি এইচ আই জে কে এল এম এন ও পি কিউ আর এস টি ইউ ভি ডাবলিউ এক্স ওয়াই জেড'.split()
BN_WORDS = {'six': 'সিক্স', 'wifi': 'ওয়াইফাই'}

def bn_english(text):
    """The Bengali voice skips Latin letters, so money signs and English words are written in Bengali."""
    unit = r'(\s+(?:হাজার|লাখ|লক্ষ|কোটি|মিলিয়ন|বিলিয়ন))?'
    text = re.sub(r'(?:₹|Rs\.?)\s*(\d[\d,]*(?:\.\d+)?)' + unit, r'\1\2 টাকা', text)
    text = re.sub(r'\$\s*(\d[\d,]*(?:\.\d+)?)' + unit, r'\1\2 ডলার', text)
    def one(m):
        w = m.group(0)
        if w.lower() in BN_WORDS: return BN_WORDS[w.lower()]
        if w.isupper() and len(w) <= 5: return ' '.join(BN_LET[ord(c) - 65] for c in w)
        return w
    return re.sub(r'[A-Za-z]+', one, text)

def bn_numbers(text):
    text = bn_english(text)
    text = text.translate(str.maketrans('০১২৩৪৫৬৭৮৯', '0123456789'))
    text = re.sub(r'(?<=\d),(?=\d)', '', text)
    def one(m):
        a, b = m.group(1), m.group(2)
        s = bn_int(int(a)) if len(a) < 10 else ' '.join(BN_DIG[int(c)] for c in a)
        if b: s += ' দশমিক ' + ' '.join(BN_DIG[int(c)] for c in b)
        return ' ' + s + ' '
    text = re.sub(r'(\d+)(?:\.(\d+))?', one, text)
    return re.sub(r'\s*%', ' শতাংশ', re.sub(r'  +', ' ', text))

WORDS = json.loads((Path(__file__).with_name('latin_words.json')).read_text(encoding='utf-8'))
LETTERS = dict(
    hi='ए बी सी डी ई एफ़ जी एच आई जे के एल एम एन ओ पी क्यू आर एस टी यू वी डब्ल्यू एक्स वाई ज़ेड'.split(),
    ml='എ ബി സി ഡി ഇ എഫ് ജി എച്ച് ഐ ജെ കെ എൽ എം എൻ ഒ പി ക്യു ആർ എസ് ടി യു വി ഡബ്ല്യു എക്സ് വൈ സെഡ്'.split())
def latin_words(text, lang):
    """English words in a translated story, spelt in the language's own script; short capital
    abbreviations are read letter by letter. Rs before a number is left for the number reader."""
    t = WORDS.get(lang)
    if not t: return text
    def one(m):
        w = m.group(1)
        if w.lower() == 'rs' and m.group(2): return w if lang == 'bn' else '₹'
        if w.lower() in t: return t[w.lower()]
        if lang in LETTERS and w.isupper() and len(w) <= 5: return ' '.join(LETTERS[lang][ord(c) - 65] for c in w)
        return w
    return re.sub(r'([A-Za-z]+)(?=(\.?\s*\d)?)', one, text)

def story_text(d, lang):
    t = d if lang == 'en' else (d.get('t') or {}).get(lang)
    if not t: return ''
    parts = []
    for key in ('h', 'k', 'm'):
        p = (t.get(key) or '').strip()
        if not p: continue
        if not re.search(r'[.!?।॥…"”’)]$', p): p += '।' if lang in ('hi', 'bn') else '.'
        parts.append(p)
    return ' '.join(parts)

def stories(page):
    s = page.read_text(encoding='utf-8')
    dec, seen, out = json.JSONDecoder(), set(), []
    for m in re.finditer(r'\{"id":"([a-z]+\d+)"', s):
        if m.group(1) in seen: continue
        try: d = dec.raw_decode(s[m.start():])[0]
        except ValueError: continue
        if d.get('h'): seen.add(m.group(1)); out.append(d)
    # the built site keeps translations in lang/<code>.json next to the page
    for f in sorted((page.parent / 'lang').glob('*.json')):
        tr = json.loads(f.read_text(encoding='utf-8'))
        for d in out:
            if d['id'] in tr: d.setdefault('t', {})[f.stem] = tr[d['id']]
    return out

def pick(S, n=10):
    """Which stories get read aloud (Aditya, 18 Dec): only the newest day's stories ("keep the old
    ones but remove their read aloud"), and of those the n newest in each category: Feed
    (everything that isn't Tea or Finance), Tea and Finance, in the order the app lists them."""
    D = max((x.get('d') or '') for x in S)
    pos = {x['id']: i for i, x in enumerate(S)}
    S = [x for x in S if (x.get('d') or '') == D]
    out = []
    for cat in ('feed', 'tea', 'fin'):
        c = [x for x in S if (x.get('s') if x.get('s') in ('tea', 'fin') else 'feed') == cat]
        c.sort(key=lambda x: pos[x['id']]); c.sort(key=lambda x: x.get('d') or '', reverse=True)
        out += [x['id'] for x in c[:n]]
    return out

class Engine:
    def __init__(self, lang, models):
        self.v = VOICES[lang]; d = fetch(models, self.v['pkg'])
        if self.v['kind'] == 'piper':
            from piper import PiperVoice, SynthesisConfig
            self.voice = PiperVoice.load(str(d / (self.v['model'] + '.onnx')), config_path=str(d / (self.v['model'] + '.onnx.json')))
            self.cfg = SynthesisConfig(**self.v['syn'])
        else:
            import sherpa_onnx as so
            self.tts = so.OfflineTts(so.OfflineTtsConfig(model=so.OfflineTtsModelConfig(
                vits=so.OfflineTtsVitsModelConfig(model=str(d / 'model.onnx'), tokens=str(d / 'tokens.txt')), num_threads=4)))
        self.lang = lang

    def wav(self, text, path):
        import numpy as np, soundfile as sf
        if self.v['kind'] == 'piper':
            chunks = list(self.voice.synthesize(text, syn_config=self.cfg))
            sr = chunks[0].sample_rate
            gap = np.zeros(int(sr * self.v['gap']), dtype=np.float32)
            audio = np.concatenate([x for c in chunks for x in (c.audio_float_array.astype(np.float32), gap)][:-1])
        else:
            text = latin_words(text, self.lang)
            if self.lang == 'bn': text = bn_numbers(text)
            # one sentence at a time keeps this voice steady on long stories
            sents = [x.strip() for x in re.split(r'(?<=[।!?])\s+', text) if x.strip()]
            pieces = [self.tts.generate(x) for x in sents]
            sr = pieces[0].sample_rate
            gap = np.zeros(int(sr * self.v['gap']), dtype=np.float32)
            audio = np.concatenate([x for p in pieces for x in (np.array(p.samples, dtype=np.float32), gap)][:-1])
        sf.write(path, audio, sr)

    def mp3(self, text, out):
        with tempfile.TemporaryDirectory() as tmp:
            w = os.path.join(tmp, 'a.wav'); self.wav(text, w)
            subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', w, '-af', self.v['af'], '-ar', '22050',
                            '-ac', '1', '-b:a', BITRATE, str(out)], check=True)

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('page'); ap.add_argument('out')
    ap.add_argument('--ids', default=''); ap.add_argument('--limit', type=int, default=0)
    ap.add_argument('--langs', default=','.join(VOICES))
    ap.add_argument('--models', default=os.environ.get('BKS_VOICES', '/tmp/bks-voices'))
    a = ap.parse_args()
    out = Path(a.out) / 'audio'; models = Path(a.models)
    todo = stories(Path(a.page))
    if a.ids: want = a.ids.split(','); todo = [d for d in todo if d['id'] in want]
    if a.limit: todo = todo[:a.limit]
    for lang in a.langs.split(','):
        (out / lang).mkdir(parents=True, exist_ok=True)
        eng = None
        for d in todo:
            f = out / lang / (d['id'] + '.mp3')
            if f.exists(): continue
            text = story_text(d, lang)
            if not text: continue
            eng = eng or Engine(lang, models)
            eng.mp3(text, f); print(lang, d['id'], file=sys.stderr)
    idx = {p.name: sorted(x.stem for x in p.glob('*.mp3')) for p in sorted(out.iterdir()) if p.is_dir()}
    (out / 'index.json').write_text(json.dumps(idx, separators=(',', ':')))

if __name__ == '__main__':
    main()
