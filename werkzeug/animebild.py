"""Schneidet die scharfen Kampfbilder im Anime-Stil aus: oben die Ansicht von hinten, unten die von vorn.
Aufruf im Hauptordner: python3 werkzeug/animebild.py
  liest monster/kampf/anime/<id>.png, schreibt welt/anime/<id>.webp und <id>-hinten.webp
Jedes Bild hat FEIN Bildpunkte je Kampfpunkt (gleiche Zahl wie FEIN in welt/effekte.js)."""
import os
import numpy as np
from PIL import Image
from scipy import ndimage as nd
FEIN=5
# Breite im Kampf in Kampfpunkten: hinten, vorn
BREIT={'tidrake':(123,121),'chompetal':(125,134),'lunignis':(130,128)}
os.makedirs('welt/anime',exist_ok=True)
for n,br in BREIT.items():
    a=np.array(Image.open(f'monster/kampf/anime/{n}.png').convert('RGBA')).astype(float)
    if (a[...,3]>200).mean()>.95: # einfarbiger Hintergrund: weich freistellen, Magenta nur am Rand herausrechnen
        c=a[...,:3];bg=np.median(c[:8].reshape(-1,3),0);hart=np.abs(c-bg).sum(2)<110;nah=nd.binary_dilation(hart,iterations=2)
        k=np.minimum(c[...,0],c[...,2])-c[...,1];al=np.ones(k.shape);al[nah]=np.clip(1-k[nah]/(min(bg[0],bg[2])-bg[1]),0,1);al[hart]=0
        s=np.maximum(al,.05)[...,None];a[...,:3]=np.clip((c-bg*(1-s))/s,0,255);a[...,3]=al*255
    l,z=nd.label(a[...,3]>128,np.ones((3,3)));g=nd.sum(l>0,l,range(1,z+1));o=nd.find_objects(l)
    gross=sorted(1+np.where(g>20000)[0],key=lambda i:o[i-1][0].start);assert len(gross)==2,(n,sorted(g)[-4:])
    for i,su,b in zip(gross,('-hinten',''),br):
        q=a.copy();q[~nd.binary_dilation(l==i,iterations=2)]=0;y,x=o[i-1];q=q[y,x]
        # beim Verkleinern oder Vergrößern keine Farbe aus dem Durchsichtigen einmischen
        q[...,:3]*=q[...,3:]/255;w=b*FEIN;h=round(q.shape[0]*b/q.shape[1])*FEIN
        r=np.stack([np.array(Image.fromarray(q[...,j].astype('float32')).resize((w,h),Image.LANCZOS)) for j in range(4)],-1)
        al=np.clip(r[...,3:],0,255);r[...,:3]=np.where(al>0,r[...,:3]*255/np.maximum(al,1),0);r[...,3:]=al
        Image.fromarray(np.clip(r,0,255).round().astype('uint8')).save(f'welt/anime/{n}{su}.webp',quality=92,method=6);print(n+su,(w,h),os.path.getsize(f'welt/anime/{n}{su}.webp')//1024,'KB')
