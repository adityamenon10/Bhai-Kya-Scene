import sys
from PIL import Image, ImageDraw, ImageFont
FONT=sys.argv[2] if len(sys.argv)>2 else 'PlusJakartaSans-ExtraBold.ttf'  # Plus Jakarta Sans ExtraBold, OFL, from Google Fonts
BG=(234,88,12); INK=(28,25,23); PAPER=(255,255,255)
def art(S=1024, safe=1.0):
    im=Image.new('RGB',(S,S),BG); d=ImageDraw.Draw(im); c=S/2; k=safe
    bw,bh=S*0.70*k,S*0.46*k; bx,by=c-bw/2,c-bh/2-S*0.04*k
    d.rounded_rectangle([bx,by,bx+bw,by+bh],radius=bh*0.32,fill=PAPER)
    d.polygon([(c-bw*0.22,by+bh-2),(c-bw*0.30,by+bh+S*0.12*k),(c-bw*0.02,by+bh-2)],fill=PAPER)
    f=ImageFont.truetype(FONT,int(S*0.20*k))
    d.text((c,by+bh/2),'Bhai?',font=f,fill=INK,anchor='mm')
    return im
out=sys.argv[1]
for name,size,safe in [('icon-512',512,1),('icon-192',192,1),('apple-touch-icon',180,1),('icon-maskable-512',512,.78),('icon-maskable-192',192,.78),('favicon-32',32,1.08),('favicon-16',16,1.1)]:
    art(1024,safe).resize((size,size),Image.LANCZOS).save(f'{out}/{name}.png',optimize=True)
print('ok')
