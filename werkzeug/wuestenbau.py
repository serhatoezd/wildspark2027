"""Wüstensachen: schneidet monster/welt/wueste.webp aus und verkleinert sie auf die Punkte der Welt. Schreibt welt/pixel/wueste.webp und 'wueste' in welt/teile.js."""
import numpy as np, json
from PIL import Image
from scipy import ndimage as nd
a=np.asarray(Image.open('monster/welt/wueste.webp').convert('RGB')).astype(int)
r,g,b=a[...,0],a[...,1],a[...,2]
voll=~((r>g+70)&(b>g+70)&(abs(r-b)<90)&(b>110))
lab,n=nd.label(nd.binary_dilation(voll,iterations=3))
def klein(x0,y0,x1,y1,breite,mitte=None,spiegel=False,farben=32):
    """Alles, was mit dem größten Stück im Kasten zusammenhängt oder ganz darin liegt. mitte: Spalte, die in der Bildmitte stehen soll"""
    m=np.zeros_like(voll);m[y0:y1,x0:x1]=voll[y0:y1,x0:x1]
    ys,xs=np.where(m);y0,y1,x0,x1=ys.min(),ys.max()+1,xs.min(),xs.max()+1;f=(x1-x0)/breite
    if mitte:h=max(mitte-x0,x1-mitte);x0,x1=mitte-h,mitte+h
    w,h=round((x1-x0)/f),round((y1-y0)/f);C=np.zeros((y1-y0,x1-x0,4))
    for y in range(y0,y1):
        for x in range(max(0,x0),min(1024,x1)):
            if m[y,x]:C[y-y0,x-x0]=(*a[y,x],255)
    s=np.stack([np.asarray(Image.fromarray(C[...,i].astype('uint8')).resize((w,h),Image.BOX),float) for i in range(4)],2)
    k=s[...,3]/255;d=k>.5;c=np.where(k[...,None]>0,s[...,:3]/np.maximum(k[...,None],.01),0).clip(0,255)
    c=(c+(c-nd.uniform_filter(c,(3,3,1)))*.7).clip(0,255)
    if spiegel:c,d=c[:,::-1],d[:,::-1]
    q=np.asarray(Image.fromarray(c.astype('uint8')).quantize(farben,dither=0).convert('RGB')).astype(float)
    o=d&~nd.binary_erosion(d,border_value=0);q[o]=np.array([24,34,40])*.6+q[o]*.22
    return np.dstack([q.clip(0,255),d*255]).astype('uint8')
T={'tempel':klein(10,30,432,400,128,224),'lehmhaus':klein(436,130,726,405,103,549,True),'zelt':klein(735,100,1010,405,88,870),
 'palme':klein(15,415,290,752,48,152),'palme2':klein(318,525,535,752,38,415),'kaktus':klein(578,480,752,752,28),'kugelkaktus':klein(822,595,965,742,20),
 'saeule':klein(20,775,133,995,26,farben=20),'saeulen':klein(20,775,212,995,44,farben=20),'knochen':klein(248,845,545,985,58,farben=20),'kruege':klein(592,825,790,985,30),'feuer':klein(862,780,972,992,20)}
f=T['feuer'].copy();h=len(f);f[round(h*.42):]=0;f[(f[...,0]<180)]=0;T['feuer~']=f
B=np.zeros((300,320,4),'uint8');x=y=hz=0;J={}
for k,t in sorted(T.items(),key=lambda q:-q[1].shape[0]):
    h,w=t.shape[:2]
    if x+w>320:x=0;y+=hz+1;hz=0
    B[y:y+h,x:x+w]=t;J[k]=[x,y,w,h];x+=w+1;hz=max(hz,h)
Image.fromarray(B[:y+hz]).save('welt/pixel/wueste.webp',lossless=True,exact=True);print(y+hz,J)
s=open('welt/teile.js').read();i,j=s.index('{'),s.rindex('}')+1;D=json.loads(s[i:j]);D['wueste']=J;open('welt/teile.js','w').write(s[:i]+json.dumps(D)+s[j:])
