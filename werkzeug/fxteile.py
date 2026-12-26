"""Schneidet kleine Einzelteile (Tropfen, Flamme, Blatt ...) aus den gemalten fx-Bildern und legt sie in welt/pixel/teile.webp.
Es wird nur ausgeschnitten, nichts verkleinert oder gemalt: ein gemalter Punkt bleibt ein Punkt. Gibt die Tabelle TEIL für effekte.js aus."""
import json,re
import numpy as np
from PIL import Image
from scipy import ndimage as nd
Z='welt/pixel/'
# Name: Liste von (Bild, Nummer des zusammenhängenden Stücks) oder (Bild, 'feld', Nummer) für ein ganzes Feld
W={'tropfen':[('wasserT',26),('wasserT',5),('wasserT',8)],'schwall':[('wasserT',2),('wasserT',15)],'tropf':[('wasserT',3),('wasserT',23)],'flamme':[('glutstaub',44),('glutstaub',10)],'glut':[('glutstaub',6),('glutstaub',45)],'lohe':[('aura',14),('aura',16)],'blatt':[('heil',24),('heil',38)],'blaettchen':[('blattT',7),('heil',13)],
'stern':[('sterne',2),('sterne',5)],'schlag':[('hauT',8)],'punkt':[('stups',2)],'funke':[('glutstaub',21),('glutstaub',13)],'plus':[('heil',17),('heil',21),('heil',34)],'staub':[('staub',7),('staub',10)],
'kralle':[('kralle','feld',0),('kralle','feld',1),('kralle','feld',2)],'maul':[('maul','feld',0),('maul','feld',1),('maul','feld',2)],'welle':[('welle','feld',0),('welle','feld',1),('welle','feld',2)],'sonne':[('sonne',3)],
'bolz':[('bolz','feld',0),('bolz','feld',1),('bolz','feld',2)],'zack':[('blitzT',3),('blitzT',11)],'knall':[('blitzT',4),('blitzT',1)],'sichel':[('wind',3),('wind',2)],'boe':[('boe',3),('boe',2)],'wirbel':[('windT',6)],'boechen':[('windT',3),('windT',14)]}
def hol(bild,nr,feld=None):
    a=np.array(Image.open(f'{Z}fx-{bild}.webp').convert('RGBA'));m=a[...,3]>120
    if nr=='feld':b=a.shape[1]//3;a=a[:,feld*b:(feld+1)*b if feld<2 else a.shape[1]].copy();a[a[...,3]<=120]=0
    else:l,_=nd.label(m,np.ones((3,3)));a=a.copy();a[l!=nr]=0
    a[a[...,3]>0,3]=255
    if nr!='feld':a=a[a[...,3].any(1)][:,a[...,3].any(0)]
    return Image.fromarray(a)
o=Image.new('RGBA',(360,400));x=y=h=0;T={}
for n,l in W.items():
    T[n]=[]
    for q in l:
        i=hol(*q)
        if x+i.width>360:x=0;y+=h+1;h=0
        o.paste(i,(x,y));T[n].append([x,y,i.width,i.height]);x+=i.width+1;h=max(h,i.height)
T['strahl']=[[a,b,72,54] for a,b,_,_ in T['bolz']]  # der Blitz ohne Einschlag, zum Verlängern nach oben
o.crop((0,0,360,y+h)).save(Z+'teile.webp',lossless=True)
s=open('welt/effekte.js').read();s=re.sub(r'const TEIL = \{.*?\};','const TEIL = '+json.dumps(T).replace('"','')+';',s);open('welt/effekte.js','w').write(s);print(o.size,y+h)
