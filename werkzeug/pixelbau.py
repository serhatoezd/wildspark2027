"""Macht aus den gemalten Vorlagen in welt/bilder die Pixelbilder in welt/pixel und dazu welt/teile.js.
Aufruf: python3 werkzeug/pixelbau.py   (braucht numpy, scipy und Pillow)
In der Welt ist ein Bildpunkt 1/16 Feld groß."""
import glob,os,re,json,sys
from concurrent.futures import ProcessPoolExecutor
import numpy as np
from PIL import Image
from pixel import pixel
import pixelhaus as ph, pixelwelt as pw, pixelfigur as pf
W=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','welt');V=W+'/bilder/';Z=W+'/pixel/';F=16
auf=lambda n:Image.open(V+n+'.webp').convert('RGBA')
def ab(im,n):im.save(Z+n+'.webp','WEBP',lossless=True,quality=90,method=5,exact=False)
def bogen(im,sp,ze,cw,ch,farben):
    """Bogen mit gleich großen Zellen: jede Zelle genau aufs Raster, eine Palette für alle"""
    return pixel(im,ch*ze,farben,breite=cw*sp)
def lauf(a):
    id,fak=a;im=auf(id+'-lauf');q=1.42/236*fak*F;cw,ch=round(im.width/3*q),round(im.height/3*q);b=bogen(im,3,3,cw,ch,20);B=Image.new('RGBA',b.size)
    for s in range(3):
        for z in range(3):B.paste(pf.kontur([b.crop((s*cw,z*ch,(s+1)*cw,(z+1)*ch))])[0],(s*cw,z*ch))
    ab(B,id+'-lauf')
def gross(n):
    im=auf(n);im=im.crop(im.getbbox());q=106/(im.width*im.height)**.5;ab(pixel(im,round(im.height*q),40,schaerfe=.7),n)
def wirkung(n):
    im=auf(n);ab(pixel(im,72,40,False,.5,0,stufen=4),n)
# Ausschnitte der gemalten Blätter: x, y, Breite, Höhe und dazu die Breite in Feldern
GRUEN=dict(tor=([378,605,306,166],3.3),rose=([1010,605,135,136],.8))
SCHNEE=dict(hoehle=([2,358,432,352],6.3),schneemann=([797,713,192,185],1.4),laterne=([154,901,129,189],1.0))
ORTE=dict(muehle=([435,2,375,445],5.5),leuchtturm=([482,450,227,578],2.6),brunnen=([2,1031,209,208],2.5),stand=([214,1031,230,199],2.4),laterne2=([447,1031,82,222],.8),bank=([532,1031,224,147],1.8),eiche=([759,1031,255,240],2.7),birke=([1017,1031,173,231],1.95),stumpf=([2,1274,216,158],1.4),pilze=([221,1274,182,168],1.15),boot=([406,1274,260,185],2.1),faesser=([669,1274,219,181],1.9),anker=([891,1274,181,180],1.35),schilf=([2,1462,205,197],1.25))
def leucht(im,n):
    """Was abends leuchtet: Fensterglas und Lampen gemalter Teile"""
    a=np.asarray(im).astype(int);r,g,b,al=[a[...,i] for i in range(4)];o=np.zeros_like(np.asarray(im));h=im.height
    y=np.arange(h)[:,None]
    m=(al>0)&(r>200)&(g>150)&(b<200)&(r>b+45) if n!='muehle' else (al>0)&(b>r+50)&(y>h*.6)
    if n=='hoehle':m=(al>0)&(b>200)&(r>120)&(r<215)&(y>h*.45)
    if n=='leuchtturm':m&=(y<h*.6)
    o[m]=np.asarray(im)[m] if n!='muehle' else (255,196,92,255);return Image.fromarray(o)
def teile():
    s=auf('sparkball');q=s.width//4;k=s.crop((0,0,q,s.height));ball=pixel(k.crop(k.getbbox()),20,14);st={'herz':ph.herz(),'ball':ball}
    erg={}
    for name,plan in (('gruen',[('teile',GRUEN),('orte',ORTE)]),('schnee',[('schnee',SCHNEE)])):
        alle=pw.alles(name)
        for n in (('zuhause','labor','heil','ball','strohhaus','fischerhaus') if name=='gruen' else ('huette','heilSchnee')):alle[n],alle[n+'~']=ph.haus(n,st).fertig()
        for bl,t in plan:
            b=auf(bl)
            for n,([x,y,w,h],feld) in t.items():
                i=b.crop((x,y,x+w,y+h));i=i.crop(i.getbbox());br=round(feld*F);alle[n]=pixel(i,round(i.height*br/i.width),18,breite=br,schaerfe=.8)
                if n in('laterne','laterne2','leuchtturm','muehle','hoehle'):alle[n+'~']=leucht(alle[n],n)
        x=y=1;reihe=0;pos={};Br=512
        for n in sorted(alle,key=lambda n:-alle[n].height):
            i=alle[n]
            if x+i.width+1>Br:x=1;y+=reihe+1;reihe=0
            pos[n]=[x,y,i.width,i.height];x+=i.width+1;reihe=max(reihe,i.height)
        B=Image.new('RGBA',(Br,y+reihe+1))
        for n,(x,y,_,_) in pos.items():B.paste(alle[n],(x,y))
        ab(B,name);erg[name]=pos
    g=erg['gruen'];g['heilhaus']=g['heil'];s=erg['schnee'];s['heilhaus']=s['heilSchnee'];s['zuhause']=s['huette']
    open(W+'/teile.js','w').write('// Erzeugt von werkzeug/pixelbau.py: Lage der Teile in pixel/gruen.webp und pixel/schnee.webp (x, y, Breite, Höhe). Ein ~ am Namen: was davon abends leuchtet.\nconst PIXELTEILE = '+json.dumps(erg)+';\n')
def boden():
    """Kacheln für den Kampfplatz: Wiese, Weg, Wasser. Wiederholen sich nahtlos."""
    N=96;rng=np.random.default_rng(4);r1=lambda k:np.kron(rng.random((N//k,N//k)),np.ones((k,k)))
    for name,(w,p,q) in {'boden':(['#66b558','#6fbd5c','#8ed06c','#3f8f4b'],['#e6cd98','#e0c48c','#f2dfae','#cfac76'],['#4aa3e4','#6cc0f2','#a9e2ff','#3f93d6']),'schneeboden':(['#e6effa','#eef5ff','#ffffff','#b9cfea'],['#cbd9ec','#bccde4','#dde8f6','#a9bfdc'],['#a6def0','#bfeaf7','#e6fbff','#8fcfe6'])}.items():
        B=np.zeros((N,3*N,3),'uint8')
        for i,(a,b,c,d) in enumerate((w,p,q)):
            A=np.zeros((N,N,3),'uint8');A[:]=ph.f(a);A[r1(8 if i==0 else 4)>(.62 if i==0 else .93)]=ph.f(b)
            if i<2:A[rng.random((N,N))>.96]=ph.f(c)
            for _ in range(34 if i==0 else 9):
                x,y=rng.integers(0,N,2)
                for dx,dy,h,t in (((0,0,3,d),(2,-1,4,d),(4,0,3,d),(1,0,2,c),(3,0,2,c)) if i==0 else ((0,0,1,d),(1,0,1,d),(2,0,1,d),(3,0,1,d),(4,1,1,d),(5,1,1,d)) if i==1 else ()):
                    for k in range(h):A[(y+dy+k)%N,(x+dx)%N]=ph.f(t)
            if i==2:
                X,Y=np.meshgrid(np.arange(N),np.arange(N));t=2*np.pi/N;v=np.sin(X*5*t+np.sin(Y*3*t)*2.2)+np.sin(Y*8*t+np.sin(X*2*t)*1.6);A[v>1.1]=ph.f(b);A[v>1.38]=ph.f(c)
            B[:,i*N:(i+1)*N]=A
        ab(Image.fromarray(B),name)
def rest():
    def zelle(im,sp,s,z):w,h=im.width/sp,im.height/3;return im.crop((round(s*w),round(z*h),round((s+1)*w),round((z+1)*h)))
    for i,q in enumerate(((120,60,30),(40,120,210),(50,140,60),(130,80,170),(190,90,30),(70,120,220)),1):
        im=auf(f'held{i}');B=Image.new('RGBA',(96,96))
        for s in range(3):
            for z,b in enumerate(pf.person([zelle(im,3,s,z) for z in range(3)],s,augen=q)):B.paste(b,(s*32,z*32))
        ab(B,f'held{i}')
    for n in ('leute','leute2','leute3'):
        im=auf(n);B=Image.new('RGBA',(128,96))
        for p in range(4):
            for s in range(3):B.paste(pf.person([zelle(im,4,p,s)],s)[0],(p*32,s*32))
        ab(B,n)
    im=auf('sparkball');ab(bogen(im,4,1,40,50,32),'sparkball')
    im=Image.open(V+'region.webp').convert('RGB').resize((500,350),Image.LANCZOS);ab(im.quantize(72,Image.MEDIANCUT,dither=0).convert('RGB'),'region')
    teile();boden()
if __name__=='__main__':
    os.makedirs(Z,exist_ok=True);g=re.search(r'const GROESSE = \{(.*?)\};',open(W+'/partner.js').read(),re.S)[1];fak=re.findall(r'(\w+): \[[\d.]+, ([\d.]+)\]',g)
    alle=[os.path.basename(p)[:-5] for p in glob.glob(V+'*.webp')];ids=[i for i,_ in fak]
    with ProcessPoolExecutor() as e:
        j=[e.submit(rest)]+[e.submit(lauf,(i,float(k))) for i,k in fak]+[e.submit(gross,n) for i in ids for n in (i,i+'-hinten') if n in alle]+[e.submit(wirkung,n) for n in alle if n.startswith('fx-')]
        [x.result() for x in j]
    fehlt=[n for n in alle if not os.path.exists(Z+n+'.webp')];print('ohne Pixelbild:',fehlt)
