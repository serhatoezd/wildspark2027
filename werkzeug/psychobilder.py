"""Bilder für die Psycho-Attacken: Ring und Treffer aus vorhandenen Effekten umgefärbt, das Auge gezeichnet. Aufruf im Hauptordner."""
import numpy as np
from PIL import Image
Z='welt/pixel/'
STUFEN=np.array([[42,20,70],[92,38,150],[150,66,214],[214,104,236],[246,170,250],[255,236,255]],float)
def farbe(quelle,ziel):
    a=np.asarray(Image.open(f'{Z}fx-{quelle}.webp').convert('RGBA')).copy();h=(a[...,:3]@np.array([.3,.59,.11]))/255*5
    i=np.clip(np.round(h),0,5).astype(int);a[...,:3]=STUFEN[i];Image.fromarray(a).save(f'{Z}fx-{ziel}.webp',lossless=True)
def auge():
    B=Image.new('RGBA',(216,72));P=B.load()
    for f,offen in enumerate((.12,.55,1)):
        for y in range(72):
            for x in range(72):
                u,v=(x-35.5)/30,(y-35.5)/18;rand=(1-u*u)*offen if abs(u)<1 else -1
                if rand<0 or abs(v)>rand+.09:continue
                c=(42,20,70)
                if abs(v)<rand-.06:
                    r=((x-35.5)**2+(y-35.5)**2)**.5;c=(255,236,255)
                    if r<14:c=(92,38,150)
                    if r<12.4:c=(214,104,236)
                    if r<9:c=(150,66,214)
                    if abs(x-35.5)<2.6*(1-((y-35.5)/11)**2) and abs(y-35.5)<11:c=(42,20,70)
                    if (x-31)**2+(y-30)**2<6:c=(255,255,255)
                P[f*72+x,y]=(*c,255)
    B.save(Z+'fx-auge.webp',lossless=True)
farbe('wellenring','psiring');farbe('feuerT','psiT');auge()
